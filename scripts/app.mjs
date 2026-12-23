// Runs the whole app in one terminal. Ctrl+C stops everything.
//
//   npm run app         front end + API with in-memory demo data (no Docker)
//   npm run app:full    front end + API + Postgres + Redis + job worker (Docker)
import { spawn, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import net from "node:net";
import path from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
import { parseEnv } from "node:util";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const WORKER = path.join(ROOT, "worker");
const WIN = process.platform === "win32";
const PYTHON = path.join(WORKER, ".venv", WIN ? "Scripts/python.exe" : "bin/python");
const FULL = process.argv.includes("--full");
const WEB_PORT = 3000;
const API_PORT = 8000;

const COLORS = { app: 32, web: 36, api: 35, docker: 34 };
const log = (name, line) => console.log(`\x1b[${COLORS[name]}m${name.padEnd(6)}\x1b[0m | ${line}`);

function fail(message) {
  console.error(`\x1b[31m${message}\x1b[0m`);
  process.exit(1);
}

// ───────────── first-run setup ─────────────

function run(cmd, args, options = {}) {
  const { status } = spawnSync(cmd, args, { cwd: ROOT, stdio: "inherit", ...options });
  if (status !== 0) fail(`Setup failed: ${cmd} ${args.join(" ")}`);
}

const succeeds = (cmd, args) => spawnSync(cmd, args, { stdio: "ignore" }).status === 0;

function setupWeb() {
  if (existsSync(path.join(ROOT, "node_modules", "next"))) return;
  log("app", "Installing front-end packages (first run only)");
  run("npm install", [], { shell: true }); // npm is a .cmd file on Windows, which needs a shell
}

function setupApi() {
  if (succeeds(PYTHON, ["-c", "import fastapi, uvicorn"])) return;
  if (!existsSync(PYTHON)) {
    const is312 = "import sys; sys.exit(sys.version_info[:2] != (3, 12))";
    const candidates = [["py", "-3.12"], ["python3.12"], ["python3"], ["python"]];
    const found = candidates.find(([cmd, ...args]) => succeeds(cmd, [...args, "-c", is312]));
    if (!found) fail("The API needs Python 3.12. Install it from https://www.python.org/downloads/ and try again.");
    log("app", "Creating the Python environment (first run only)");
    run(found[0], [...found.slice(1), "-m", "venv", path.join(WORKER, ".venv")]);
  }
  log("app", "Installing API packages (first run only)");
  run(PYTHON, ["-m", "pip", "install", "-e", ".[dev]"], { cwd: WORKER });
}

// ───────────── checks ─────────────

function portInUse(port, host) {
  return new Promise((resolve) => {
    const socket = net.connect({ port, host });
    socket.once("connect", () => { socket.destroy(); resolve(true); });
    socket.once("error", () => resolve(false));
  });
}

async function checkPort(port, name) {
  const used = await Promise.all(["127.0.0.1", "::1"].map((host) => portInUse(port, host)));
  if (used.includes(true)) fail(`Port ${port} (${name}) is already in use. Stop whatever is running there and try again.`);
}

function warnAboutQueue() {
  const file = path.join(ROOT, ".env");
  const env = { ...(existsSync(file) ? parseEnv(readFileSync(file, "utf8")) : {}), ...process.env };
  if (env.DATABASE_URL && env.REDIS_URL) {
    log("app", "DATABASE_URL and REDIS_URL are set, so jobs go to Redis and need an rq-worker, which this command does not start.");
    log("app", "Use `npm run app:full`, or leave REDIS_URL blank to run jobs inside the API.");
  }
}

// ───────────── processes ─────────────

const children = [];
let stopping = false;

function start(name, cmd, args, cwd = ROOT) {
  const child = spawn(cmd, args, {
    cwd,
    env: { ...process.env, PYTHONUNBUFFERED: "1", FORCE_COLOR: "1" },
    stdio: ["ignore", "pipe", "pipe"],
    detached: !WIN, // own process group, so the whole tree can be signalled
  });
  children.push(child);
  for (const stream of [child.stdout, child.stderr]) {
    createInterface({ input: stream }).on("line", (line) => log(name, line));
  }
  child.on("error", (error) => { log(name, error.message); stop(1); });
  child.on("exit", (code) => {
    if (stopping) return;
    log(name, `exited with code ${code}; stopping the rest`);
    stop(code || 1);
  });
}

function stop(code) {
  if (stopping) return;
  stopping = true;
  log("app", "Stopping");
  for (const { pid } of children) {
    if (!pid) continue;
    if (WIN) spawnSync("taskkill", ["/pid", String(pid), "/T", "/F"], { stdio: "ignore" });
    else try { process.kill(-pid, "SIGTERM"); } catch { /* already gone */ }
  }
  if (FULL) spawnSync("docker", ["compose", "stop"], { cwd: ROOT, stdio: "inherit" });
  process.exit(code);
}

for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(signal, () => stop(0));

async function waitFor(url) {
  while (!stopping) {
    try {
      if ((await fetch(url)).ok) return;
    } catch { /* not up yet */ }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
}

// ───────────── main ─────────────

if (FULL && !succeeds("docker", ["info"])) {
  fail("Docker is not running. Start Docker Desktop and try again, or use `npm run app` (no Docker needed).");
}
await checkPort(WEB_PORT, "front end");
await checkPort(API_PORT, "API");
setupWeb();
if (!FULL) {
  setupApi();
  warnAboutQueue();
}

if (FULL) start("docker", "docker", ["compose", "up", "--build"]);
else start("api", PYTHON, ["-m", "uvicorn", "app.main:app", "--reload", "--reload-dir", "app", "--port", String(API_PORT)], WORKER);
start("web", process.execPath, [path.join(ROOT, "node_modules/next/dist/bin/next"), "dev", "-p", String(WEB_PORT)]);

await Promise.all([waitFor(`http://localhost:${WEB_PORT}`), waitFor(`http://127.0.0.1:${API_PORT}/health`)]);
log("app", "Everything is running. Press Ctrl+C to stop.");
log("app", `Front end  http://localhost:${WEB_PORT}`);
log("app", `API        http://localhost:${API_PORT}`);
log("app", `API docs   http://localhost:${API_PORT}/docs`);
