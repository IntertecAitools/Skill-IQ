/* Round 2 shared kit: platform colours, big brain, Leaflet map, chat, charts, plans.
   Load after mock.js. Needs Leaflet (unpkg) for M.leaflet. */
(function () {
  const M = window.MOCK;

  /* ---------- platform brand colours (the only colour in a black & white UI) ---------- */
  const IG = 'linear-gradient(45deg,#FEDA75 0%,#FA7E1E 22%,#D62976 50%,#962FBF 76%,#4F5BD5 100%)';
  M.brand = {
    instagram: { name: 'Instagram', c: '#E1306C', bg: IG, icon: 'instagram' },
    youtube: { name: 'YouTube', c: '#FF0033', bg: '#FF0033', icon: 'youtube' },
    tiktok: { name: 'TikTok', c: '#111', bg: '#111', icon: 'tiktok', ring: '#25F4EE' },
    x: { name: 'X', c: '#111', bg: '#111', icon: 'x' },
    linkedin: { name: 'LinkedIn', c: '#0A66C2', bg: '#0A66C2', icon: 'linkedin' },
    facebook: { name: 'Facebook', c: '#0866FF', bg: '#0866FF', icon: 'facebook' },
    gmail: { name: 'Gmail', c: '#EA4335', bg: '#EA4335', icon: 'mail' },
    places: { name: 'Google Places', c: '#34A853', bg: '#34A853', icon: 'pin' },
    globe: { name: 'Website', c: '#10B981', bg: '#10B981', icon: 'globe' },
    folder: { name: 'Folder', c: '#F59E0B', bg: '#F59E0B', icon: 'folder' },
    zip: { name: 'ZIP', c: '#8B5CF6', bg: '#8B5CF6', icon: 'zip' },
    pdf: { name: 'PDF', c: '#E5322D', bg: '#E5322D', icon: 'file' },
    sheet: { name: 'Sheet', c: '#16A34A', bg: '#16A34A', icon: 'list' },
    brain: { name: 'Brain', c: '#962FBF', bg: 'linear-gradient(135deg,#962FBF,#4F5BD5)', icon: 'brain' },
    ai: { name: 'AI', c: '#D62976', bg: 'linear-gradient(135deg,#D62976,#FA7E1E)', icon: 'sparkle' },
  };
  const extra = {
    facebook: '<path d="M14.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.6 1.6-1.6h1.5V4.3A20 20 0 0 0 15.4 4C13.2 4 11.5 5.4 11.5 7.9v2.6H9v3h2.5V21"/>',
    sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.7 1.8 1.8.7-1.8.7L19 20l-.7-1.8-1.8-.7 1.8-.7z"/>',
    dots: '<circle cx="5" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="19" cy="12" r="1" fill="currentColor"/>',
    grip: '<circle cx="9" cy="6" r="1" fill="currentColor"/><circle cx="15" cy="6" r="1" fill="currentColor"/><circle cx="9" cy="12" r="1" fill="currentColor"/><circle cx="15" cy="12" r="1" fill="currentColor"/><circle cx="9" cy="18" r="1" fill="currentColor"/><circle cx="15" cy="18" r="1" fill="currentColor"/>',
    chevdown: '<path d="m6 9 6 6 6-6"/>',
    collapse: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M15 10l-2 2 2 2"/>',
    zoomin: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M11 8v6M8 11h6"/>',
    zoomout: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M8 11h6"/>',
    expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    bookmark: '<path d="M6 3h12v18l-6-4-6 4z"/>',
    share: '<path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16"/>',
    board: '<rect x="3" y="4" width="5" height="16" rx="1.5"/><rect x="10" y="4" width="5" height="11" rx="1.5"/><rect x="17" y="4" width="4" height="7" rx="1.5"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
    tag: '<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    dollar: '<circle cx="12" cy="12" r="9"/><path d="M15 9a3 3 0 0 0-3-1.5c-1.7 0-3 .9-3 2.2 0 3 6 1.6 6 4.6 0 1.3-1.3 2.2-3 2.2A3.2 3.2 0 0 1 9 15M12 6v1.5M12 16.5V18"/>',
  };
  const baseIcon = M.icon;
  M.icon = (name, cls = 'w-4 h-4', sw = 1.6) =>
    extra[name]
      ? `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${extra[name]}</svg>`
      : baseIcon(name, cls, sw);
  /** A filled brand tile with a white glyph. */
  M.badge = (type, size = 28, radius = 8) => {
    const b = M.brand[type] || M.brand.globe, ic = Math.round(size * 0.56);
    const glyph = M.icon(b.icon, '', 2).replace('<svg class=""', `<svg width="${ic}" height="${ic}"`);
    return `<span style="width:${size}px;height:${size}px;border-radius:${radius}px;background:${b.bg};display:inline-grid;place-items:center;color:#fff;flex-shrink:0${b.ring ? `;box-shadow:inset -2px -2px 0 ${b.ring}66` : ''}">${glyph}</span>`;
  };
  M.srcType = (s) => ({ zip: 'zip', folder: 'folder' }[s.type] || s.type);

  /* ---------- context folder + charts data ---------- */
  M.folders = [
    { name: 'Context folder', n: '48 files', t: 'folder' },
    { name: 'Project folder', n: '112 files', t: 'folder' },
    { name: 'Media kit 2026', n: '16 files', t: 'zip' },
    { name: 'Brand deals', n: '24 files', t: 'folder' },
    { name: 'Transcripts', n: '58 videos', t: 'youtube' },
    { name: 'Rate cards', n: '2 sheets', t: 'sheet' },
    { name: 'Exports', n: '6 CSVs', t: 'sheet' },
  ];
  M.trend = { labels: ['Oct 6', '13', '20', '27', 'Nov 3', '10', '17', '24', 'Dec 1', '8', '15', '18'], views: [12, 15, 13, 18, 22, 19, 27, 31, 26, 29, 34, 38], saves: [5, 6, 7, 6, 9, 11, 10, 13, 15, 14, 17, 19] };
  M.platformStats = [
    { t: 'instagram', followers: '24.8K', delta: '+3.1%' },
    { t: 'tiktok', followers: '11.2K', delta: '+6.4%' },
    { t: 'youtube', followers: '3.9K', delta: '+1.2%' },
    { t: 'x', followers: '—', delta: 'not connected' },
  ];
  M.sessions = [
    { t: 'Brunch spots in Temescal', view: 'leads', when: 'Today' },
    { t: 'Reply to Bluebird with rates', view: 'outreach', when: 'Today' },
    { t: 'What does my audience save?', view: 'brain', when: 'Yesterday' },
    { t: 'Gyms with no video content', view: 'leads', when: 'Mon' },
  ];

  /* ---------- leads: real coordinates around Temescal, Oakland + context ---------- */
  const C0 = [37.8337, -122.2633];
  const streets = ['4920 Telegraph Ave', '5000 Shattuck Ave', '310 40th St', '4400 Market St', '3301 Lakeshore Ave', '2120 Broadway', '4100 Piedmont Ave', '586 Claremont Ave', '5900 College Ave', '3800 San Pablo Ave'];
  const byCat = { Café: ['Latte art', 'Café tours', 'Oat milk'], Brunch: ['Weekend brunch', 'Sweet potato pancakes', 'Brunch spots ranked'], Bakery: ['Bakery collabs', 'Small business', 'Coffee & pastry'], Fitness: ['Morning routine', 'Pilates', 'Run club'], Restaurant: ['Hidden gems', 'Foodies', 'Weekend guide'], Beauty: ['Morning routine', 'Women 25–34', 'Weekend guide'] };
  M.leads.forEach((l, i) => {
    l.lat = C0[0] - (l.py - 270) * 0.00012;
    l.lng = C0[1] + (l.px - 470) * 0.00015;
    l.address = streets[i % streets.length] + ', Oakland';
    l.matches = byCat[l.cat] || ['Foodies'];
    l.recent = [`Posted about ${l.hook} · 4 days ago`, l.reasons[0]];
    l.hours = i % 3 ? 'Open · closes 6 pm' : 'Open · closes 3 pm';
  });
  M.center = C0;

  /* ---------- Leaflet map ---------- */
  M.leaflet = function (el, o = {}) {
    const map = L.map(el, { zoomControl: false, scrollWheelZoom: true, attributionControl: true, zoomSnap: 0.25 }).setView(o.center || C0, o.zoom || 13.5);
    if (o.zoomControl !== false) L.control.zoom({ position: o.zoomPos || 'bottomright' }).addTo(map);
    if (!document.getElementById('lf-mono')) { const st = document.createElement('style'); st.id = 'lf-mono'; st.textContent = '.leaflet-tile-pane{filter:grayscale(1) contrast(.92) brightness(1.06)}.lf-dark .leaflet-tile-pane{filter:grayscale(1) invert(1) contrast(.85) brightness(.9)}'; document.head.appendChild(st); }
    if (o.dark) el.classList.add('lf-dark');
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap contributors', maxZoom: 19 }).addTo(map);
    L.circle(C0, { radius: 3000, color: o.circle || '#111', weight: 1.2, dashArray: '5 6', fillColor: o.circle || '#111', fillOpacity: 0.035 }).addTo(map);
    const me = o.me || '#0866FF';
    L.marker(C0, { interactive: false, icon: L.divIcon({ className: '', html: `<div style="width:16px;height:16px;border-radius:50%;background:${me};border:3px solid #fff;box-shadow:0 0 0 7px ${me}33"></div>`, iconSize: [16, 16], iconAnchor: [8, 8] }) }).addTo(map);
    const pin = o.pinHtml || ((l, on) => `<div style="width:${on ? 40 : 32}px;height:${on ? 40 : 32}px;border-radius:50%;display:grid;place-items:center;font:600 ${on ? 13 : 11.5}px/1 system-ui;background:${on ? 'linear-gradient(45deg,#FA7E1E,#D62976,#962FBF)' : l.score >= 80 ? '#111' : '#fff'};color:${on || l.score >= 80 ? '#fff' : '#111'};border:2px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.25)">${l.score}</div>`);
    const ico = (l, on) => L.divIcon({ className: '', html: pin(l, on), iconSize: [40, 40], iconAnchor: [20, 20] });
    const marks = {};
    M.leads.forEach((l) => {
      const m = L.marker([l.lat, l.lng], { icon: ico(l, false), riseOnHover: true }).addTo(map);
      m.on('click', () => o.onSelect && o.onSelect(l));
      if (o.tooltip !== false) m.bindTooltip(`<b>${l.name}</b><br>${l.cat} · ${l.dist}`, { direction: 'top', offset: [0, -16] });
      marks[l.id] = m;
    });
    return {
      map,
      setActive(id, fly) {
        M.leads.forEach((l) => { marks[l.id].setIcon(ico(l, l.id === id)); marks[l.id].setZIndexOffset(l.id === id ? 1000 : 0); });
        if (fly) { const l = M.leads.find((x) => x.id === id), z = Math.max(map.getZoom(), 15); let ll = L.latLng(l.lat, l.lng); if (o.offsetX) ll = map.unproject(map.project(ll, z).add([o.offsetX, 0]), z); map.flyTo(ll, z, { duration: 0.6 }); }
      },
      refresh() { setTimeout(() => map.invalidateSize(), 30); },
      fit() { map.flyTo(C0, o.zoom || 13.5, { duration: 0.5 }); },
    };
  };

  /* ---------- big brain (fully populated) ---------- */
  const G = [
    ['Coffee & cafés', ['Latte art', 'Espresso', 'Oat milk', 'Pour-over', 'Café tours', 'Cold brew', 'Bakery collabs', 'Cortado', 'Matcha latte', 'Barista interviews', 'Coffee gear', 'Single origin', 'Iced coffee', 'Café aesthetics', 'Home brewing', 'Roasters', 'Coffee & pastry']],
    ['Brunch', ['Weekend brunch', 'Sweet potato pancakes', 'Shakshuka', 'Mimosa bar', 'Brunch spots ranked', 'Avocado toast', 'French toast', 'Eggs benedict', 'Brunch on a budget', 'Bottomless brunch', 'Waffles', 'Breakfast burritos', 'Granola bowls', 'Bagels', 'Hash browns']],
    ['Oakland local', ['Temescal', 'Lake Merritt', 'Rockridge', 'Uptown', 'Farmers market', 'Small business', 'Jack London', 'Piedmont Ave', 'Grand Lake', 'First Fridays', 'Chinatown eats', 'Fruitvale', 'Hidden gems', 'Weekend guide']],
    ['Wellness', ['Morning routine', 'Pilates', 'Matcha', 'Meal prep', 'Run club', 'Yoga', 'Gut health', 'Protein breakfast', 'Sleep routine', 'Journaling', 'Reformer class', 'Smoothies']],
    ['Short-form craft', ['15s reels', 'Trending audio', 'Voiceover', 'B-roll', 'Hooks', 'Captions', 'Transitions', 'Color grading', 'Lighting', 'iPhone setup', 'CapCut edits', 'Posting time', 'Carousels', 'Stories']],
    ['Audience', ['Audience', 'Women 25–34', 'Oakland & SF', 'Foodies', 'Saves over likes', 'Asks “where is this?”', 'Weekend viewers', 'Students', 'Remote workers', 'New in town']],
    ['Brand deals', ['Brand deals', 'Rate card', 'Gifted vs paid', 'Local cafés', 'Media kit', 'Usage rights', 'Contracts', 'Invoices', 'Retainers', 'Repeat clients', 'Fern & Fig', 'Bluebird']],
  ];
  M.palette = ['#E1306C', '#FA7E1E', '#0866FF', '#16A34A', '#962FBF', '#00A3B4', '#111111'];
  M.bigGroups = G.map(([name, items], i) => ({ name, count: items.length, share: [27, 19, 16, 12, 12, 7, 7][i] }));
  (function build() {
    let seed = 42; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const nodes = [], links = [];
    G.forEach(([, items], g) => items.forEach((id, j) => nodes.push({ id, g, god: j === 0 })));
    G.forEach(([, items]) => {
      items.forEach((id, j) => {
        if (j === 0) return;
        if (j < 7 || rnd() < 0.55) links.push([items[0], id]);
        const k = 1 + Math.floor(rnd() * (items.length - 1));
        if (k !== j) links.push([id, items[k]]);
        if (rnd() < 0.35) { const k2 = 1 + Math.floor(rnd() * (items.length - 1)); if (k2 !== j) links.push([id, items[k2]]); }
      });
    });
    const cross = [['Latte art', '15s reels'], ['Café tours', 'Temescal'], ['Bakery collabs', 'Small business'], ['Weekend brunch', 'Lake Merritt'], ['Matcha', 'Matcha latte'], ['Morning routine', 'Espresso'], ['Brunch spots ranked', 'Rockridge'], ['Farmers market', 'Meal prep'], ['Trending audio', 'Latte art'], ['Hooks', 'Brunch spots ranked'], ['Run club', 'Lake Merritt'], ['Cold brew', 'Morning routine'], ['Mimosa bar', 'Uptown'], ['Sweet potato pancakes', '15s reels'], ['Audience', 'Foodies'], ['Foodies', 'Hidden gems'], ['Saves over likes', 'Sweet potato pancakes'], ['Asks “where is this?”', 'Café tours'], ['Women 25–34', 'Pilates'], ['Oakland & SF', 'Temescal'], ['Brand deals', 'Local cafés'], ['Local cafés', 'Café tours'], ['Fern & Fig', 'Bakery collabs'], ['Bluebird', 'Oat milk'], ['Media kit', '15s reels'], ['Rate card', 'Gifted vs paid'], ['Retainers', 'Small business'], ['Weekend viewers', 'Weekend brunch'], ['Posting time', 'Weekend viewers'], ['Coffee & pastry', 'Bakery collabs'], ['Bagels', 'Coffee & pastry'], ['Protein breakfast', 'Granola bowls'], ['Smoothies', 'Gut health'], ['Weekend guide', 'Brunch spots ranked'], ['New in town', 'Weekend guide'], ['Remote workers', 'Café aesthetics'], ['Students', 'Brunch on a budget'], ['Lighting', 'Café aesthetics'], ['Carousels', 'Brunch spots ranked'], ['Usage rights', 'Contracts'], ['Repeat clients', 'Retainers'], ['Hidden gems', 'Chinatown eats']];
    M.bigBrain = { nodes, links: links.concat(cross), groups: M.bigGroups };
  })();

  /* ---------- graph renderer with zoom, pan, labels for important nodes ---------- */
  M.drawGraph = function (svg, o) {
    const data = o.data || M.bigBrain, W = o.w || 1000, H = o.h || 700, NS = 'http://www.w3.org/2000/svg';
    const colors = o.colors || M.palette;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.innerHTML = '';
    const nodes = data.nodes.map((n) => ({ ...n }));
    const idx = Object.fromEntries(nodes.map((n) => [n.id, n]));
    const seen = new Set();
    const links = data.links.filter(([a, b]) => { const k = [a, b].sort().join('|'); if (seen.has(k) || !idx[a] || !idx[b]) return false; seen.add(k); return true; }).map(([a, b]) => ({ s: idx[a], t: idx[b] }));
    nodes.forEach((n) => (n.deg = 0));
    links.forEach((l) => { l.s.deg++; l.t.deg++; });
    const Gn = Math.max(...nodes.map((n) => n.g)) + 1;
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const centers = [...Array(Gn)].map((_, g) => { const a = (g / Gn) * Math.PI * 2 - Math.PI / 2; return [W / 2 + Math.cos(a) * W * 0.3, H / 2 + Math.sin(a) * H * 0.32]; });
    nodes.forEach((n) => { const c = centers[n.g]; n.x = c[0] + (rnd() - 0.5) * 120; n.y = c[1] + (rnd() - 0.5) * 120; n.vx = 0; n.vy = 0; });
    const IT = 300;
    for (let it = 0; it < IT; it++) {
      const alpha = 1 - it / IT;
      for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j]; let dx = a.x - b.x, dy = a.y - b.y; const d2 = Math.max(dx * dx + dy * dy, 60), d = Math.sqrt(d2), f = 1500 / d2;
        dx /= d; dy /= d; a.vx += dx * f; a.vy += dy * f; b.vx -= dx * f; b.vy -= dy * f;
      }
      links.forEach((l) => { const dx = l.t.x - l.s.x, dy = l.t.y - l.s.y, d = Math.sqrt(dx * dx + dy * dy) || 1, k = (0.04 * (d - (l.s.g === l.t.g ? 48 : 120))) / d; l.s.vx += dx * k; l.s.vy += dy * k; l.t.vx -= dx * k; l.t.vy -= dy * k; });
      nodes.forEach((n) => { const c = centers[n.g]; n.vx += (c[0] - n.x) * 0.01 + (W / 2 - n.x) * 0.003; n.vy += (c[1] - n.y) * 0.01 + (H / 2 - n.y) * 0.003; n.x += n.vx * 0.5 * alpha; n.y += n.vy * 0.5 * alpha; n.vx *= 0.55; n.vy *= 0.55; });
    }
    const pad = o.pad || 60, xs = nodes.map((n) => n.x), ys = nodes.map((n) => n.y);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const s = Math.min((W - pad * 2) / (x1 - x0), (H - pad * 2) / (y1 - y0));
    nodes.forEach((n) => { n.x = W / 2 + (n.x - (x0 + x1) / 2) * s; n.y = H / 2 + (n.y - (y0 + y1) / 2) * s; });

    const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.appendChild(e); return e; };
    const bg = el('rect', { x: -5000, y: -5000, width: 10000, height: 10000, fill: 'transparent' }, svg);
    const vp = el('g', {}, svg), gl = el('g', {}, vp), gn = el('g', {}, vp), gt = el('g', { 'pointer-events': 'none' }, vp);
    const labelDeg = o.labelDeg || 6;
    links.forEach((l) => { l.el = el('line', { x1: l.s.x, y1: l.s.y, x2: l.t.x, y2: l.t.y, stroke: l.s.g === l.t.g ? colors[l.s.g] : (o.edge || '#D4D4D4'), 'stroke-opacity': l.s.g === l.t.g ? 0.28 : 0.5, 'stroke-width': 1 }, gl); });
    nodes.forEach((n) => {
      n.r = n.god ? 13 : 3.5 + Math.min(n.deg, 8) * 0.75;
      n.imp = n.god || n.deg >= labelDeg;
      n.el = el('circle', { cx: n.x, cy: n.y, r: n.r, fill: colors[n.g], stroke: '#fff', 'stroke-width': n.god ? 3 : 1.5, style: 'cursor:pointer;transition:opacity .2s' }, gn);
      const t = el('text', { x: n.x, y: n.y + n.r + 12, 'text-anchor': 'middle', fill: o.label || '#111', 'font-size': n.god ? 13 : 10.5, 'font-weight': n.god ? 700 : 500, 'font-family': 'inherit', 'paint-order': 'stroke', stroke: o.halo || '#fff', 'stroke-width': 3.5, 'stroke-linejoin': 'round', style: 'transition:opacity .2s' }, gt);
      t.textContent = n.id; n.tl = t; t.style.opacity = n.imp ? 1 : 0;
      n.el.addEventListener('mouseenter', () => { t.style.opacity = 1; });
      n.el.addEventListener('mouseleave', () => { if (!n.imp && !(api.sel && api.nb.has(n))) t.style.opacity = 0; });
      n.el.addEventListener('click', (e) => { e.stopPropagation(); api.select(n.id); });
    });
    // zoom & pan
    let k = 1, tx = 0, ty = 0;
    const apply = () => vp.setAttribute('transform', `translate(${tx},${ty}) scale(${k})`);
    const pt = (e) => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };
    const zoomAt = (px, py, nk) => { nk = Math.max(0.5, Math.min(5, nk)); tx = px - (px - tx) * (nk / k); ty = py - (py - ty) * (nk / k); k = nk; apply(); };
    svg.addEventListener('wheel', (e) => { e.preventDefault(); const p = pt(e); zoomAt(p.x, p.y, k * Math.exp(-e.deltaY * 0.0015)); }, { passive: false });
    let drag = null;
    svg.addEventListener('pointerdown', (e) => { if (e.target.tagName === 'circle') return; drag = { p: pt(e), tx, ty, moved: false }; svg.setPointerCapture(e.pointerId); svg.style.cursor = 'grabbing'; });
    svg.addEventListener('pointermove', (e) => { if (!drag) return; const p = pt(e); tx = drag.tx + (p.x - drag.p.x); ty = drag.ty + (p.y - drag.p.y); if (Math.abs(p.x - drag.p.x) + Math.abs(p.y - drag.p.y) > 3) drag.moved = true; apply(); });
    svg.addEventListener('pointerup', () => { if (drag && !drag.moved) api.clear(); drag = null; svg.style.cursor = 'grab'; });
    svg.style.cursor = 'grab';
    const animate = (nk, ntx, nty) => { const [k0, x0, y0] = [k, tx, ty], t0 = performance.now(); const step = (t) => { const p = Math.min(1, (t - t0) / 350), e = 1 - Math.pow(1 - p, 3); k = k0 + (nk - k0) * e; tx = x0 + (ntx - x0) * e; ty = y0 + (nty - y0) * e; apply(); if (p < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); };
    const api = {
      nodes, links, sel: null, nb: new Set(),
      select(id) {
        const n = idx[id]; if (!n) return;
        const nb = new Set([n]); links.forEach((l) => { if (l.s === n) nb.add(l.t); if (l.t === n) nb.add(l.s); });
        api.sel = n; api.nb = nb;
        nodes.forEach((m) => { m.el.style.opacity = nb.has(m) ? 1 : 0.12; m.tl.style.opacity = nb.has(m) ? 1 : 0; });
        links.forEach((l) => { l.el.style.opacity = l.s === n || l.t === n ? 1 : 0.05; });
        if (o.onSelect) o.onSelect(n, [...nb].filter((m) => m !== n));
      },
      clear() { api.sel = null; api.nb = new Set(); nodes.forEach((m) => { m.el.style.opacity = 1; m.tl.style.opacity = m.imp ? 1 : 0; }); links.forEach((l) => (l.el.style.opacity = 1)); if (o.onClear) o.onClear(); },
      focus(id) { const n = idx[id]; if (!n) return; api.select(id); const nk = 1.9; animate(nk, W / 2 - n.x * nk, H / 2 - n.y * nk); },
      highlightGroup(g) { api.sel = null; nodes.forEach((m) => { m.el.style.opacity = m.g === g ? 1 : 0.12; m.tl.style.opacity = m.g === g && (m.imp || m.deg >= 3) ? 1 : 0; }); links.forEach((l) => (l.el.style.opacity = l.s.g === g && l.t.g === g ? 1 : 0.05)); },
      zoom(f) { zoomAt(W / 2, H / 2, k * f); },
      reset() { animate(1, 0, 0); api.clear(); },
      important() { return nodes.filter((n) => n.imp).sort((a, b) => (b.god - a.god) || (b.deg - a.deg)); },
    };
    return api;
  };

  /* ---------- small charts ---------- */
  M.lineChart = function (o) {
    const W = o.w || 600, H = o.h || 220, p = 28, d = o.data, d2 = o.data2, max = Math.max(...d, ...(d2 || [])) * 1.15;
    const X = (i) => p + (i * (W - p * 2)) / (d.length - 1), Y = (v) => H - p - (v / max) * (H - p * 2);
    const path = (arr) => arr.map((v, i) => { if (!i) return `M${X(i)},${Y(v)}`; const xp = X(i - 1), xc = X(i), yp = Y(arr[i - 1]), yc = Y(v), m = (xc - xp) / 2; return `C${xp + m},${yp} ${xc - m},${yc} ${xc},${yc}`; }).join(' ');
    let s = `<svg viewBox="0 0 ${W} ${H}" class="${o.cls || 'w-full'}" preserveAspectRatio="none">`;
    s += `<defs><linearGradient id="lg${o.id || 0}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${o.color}" stop-opacity=".16"/><stop offset="1" stop-color="${o.color}" stop-opacity="0"/></linearGradient></defs>`;
    d.forEach((v, i) => (s += `<line x1="${X(i)}" x2="${X(i)}" y1="${Y(v)}" y2="${H - p}" stroke="#E7E7E5" stroke-width="1"/>`));
    if (d2) s += `<path d="${path(d2)}" fill="none" stroke="${o.color2 || '#BDBDBD'}" stroke-width="1.5" stroke-dasharray="3 4"/>`;
    s += `<path d="${path(d)} L${X(d.length - 1)},${H - p} L${X(0)},${H - p} Z" fill="url(#lg${o.id || 0})"/>`;
    s += `<path d="${path(d)}" fill="none" stroke="${o.color}" stroke-width="2.2"/>`;
    if (o.dots !== false) d.forEach((v, i) => (s += `<circle cx="${X(i)}" cy="${Y(v)}" r="4.5" fill="#fff" stroke="${o.dot || o.color}" stroke-width="2.4"/>`));
    return s + '</svg>';
  };
  M.donut = (v, color, track = '#ECECEC', size = 140, sw = 18) => {
    const r = (size - sw) / 2, c = 2 * Math.PI * r;
    return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" class="-rotate-90"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${track}" stroke-width="${sw}"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - v)}"/></svg>`;
  };

  /* ---------- chat ---------- */
  M.reply = function (q) {
    const s = q.toLowerCase();
    if (/lead|place|find|pitch|spot|gym|café|cafe|brunch|near/.test(s))
      return `I found <b>64 places</b> within 3 km of Temescal. The best three fits are <b>Bluebird Coffee Co.</b> (94), <b>Juniper Brunch House</b> (91) and <b>Fern &amp; Fig Bakery</b> (88). Bluebird already replied, so I'd start with Juniper. Its pitch draft is ready.`;
    if (/brain|learn|niche|audience|about me/.test(s))
      return `Your brain has <b>214 ideas</b> in 7 themes. You're mainly a <b>coffee and brunch creator rooted in Oakland</b>. Your audience saves more than it likes, and they keep asking “where is this?”, so local guides work best for you.`;
    if (/reply|email|outreach|follow/.test(s))
      return `<b>Bluebird Coffee Co.</b> asked for your rates two hours ago. Two follow-ups are due today: Lakeshore Bagel Works and Juniper Brunch House. Want me to draft all three?`;
    if (/upload|context|folder|file/.test(s))
      return `You have <b>6 sources</b> connected and <b>487 files</b> read. YouTube transcripts are 72% done. X still needs you to sign in.`;
    return `Got it. I can find places to pitch, write and send pitches from your Gmail, track replies, or tell you what your brain has learned. What should we start with?`;
  };

  /* ---------- plans (placeholder prices: the BRD leaves pricing open) ---------- */
  M.plans = [
    { name: 'Free', who: 'Try it on your own content', m: 0, y: 0, cta: 'Start for free', unit: '5 lead searches a month', feats: ['1 connected profile', 'Brain up to 100 files', '20 pitch drafts', 'Send from your Gmail', 'Community support'] },
    { name: 'Creator', who: 'For creators pitching every week', m: 19, y: 15, cta: 'Try 14 days free', unit: '50 lead searches a month', feats: ['5 connected profiles', 'Brain up to 2,000 files', '40 emails a day', 'Follow-ups & reply tracking', 'Email support'], ai: true },
    { name: 'Pro', who: 'For full-time creators', m: 39, y: 29, cta: 'Try 14 days free', unit: '200 lead searches a month', feats: ['Unlimited profiles', 'Unlimited brain', '2 sending inboxes', 'Rate guidance & deal tracking', 'Priority support'], ai: true, pop: true },
    { name: 'Studio', who: 'For agencies and teams', m: 99, y: 69, cta: 'Get started', unit: '1,000 lead searches a month', feats: ['5 seats', 'Shared leads & brains', '5 sending inboxes', 'Team inbox & assignments', 'Priority support'], ai: true },
  ];
})();
