import type { IconType } from "react-icons";
import {
  SiInstagram, SiYoutube, SiTiktok, SiX, SiFacebook, SiGmail, SiGooglemaps, SiThreads, SiPinterest,
  SiWhatsapp, SiReddit, SiGoogledrive, SiDropbox, SiNotion, SiAnthropic, SiResend, SiPostgresql,
  SiGooglesheets, SiGoogledocs, SiGithub, SiShopify, SiStripe, SiSupabase, SiMapbox, SiHubspot, SiMeta, SiGoogle,
} from "react-icons/si";
import { FaLinkedinIn } from "react-icons/fa";
import { PiMicrosoftOutlookLogoFill } from "react-icons/pi";
import { Folder, FileArchive, FileText, Globe, BrainCircuit, Sparkles, Mail, Search, Mic } from "lucide-react";
import type { LucideIcon } from "lucide-react";

/** Every colour in the product comes from here. The UI itself is black on white. */
export type BrandKey =
  | "instagram" | "youtube" | "tiktok" | "x" | "facebook" | "linkedin" | "threads" | "pinterest" | "whatsapp" | "reddit"
  | "gmail" | "outlook" | "places" | "drive" | "dropbox" | "notion" | "sheets" | "docs" | "github" | "shopify" | "stripe"
  | "anthropic" | "resend" | "postgres" | "supabase" | "mapbox" | "hubspot" | "meta" | "google" | "hunter" | "zerobounce"
  | "agentreach" | "ytdlp" | "graphify"
  | "folder" | "zip" | "pdf" | "file" | "web" | "brain" | "ai" | "mail" | "voice";

type Brand = { name: string; color: string; bg: string; icon: IconType | LucideIcon; fg?: string };

const IG = "linear-gradient(45deg,#FEDA75 0%,#FA7E1E 22%,#D62976 50%,#962FBF 76%,#4F5BD5 100%)";

export const BRANDS: Record<BrandKey, Brand> = {
  instagram: { name: "Instagram", color: "#E1306C", bg: IG, icon: SiInstagram },
  youtube: { name: "YouTube", color: "#FF0033", bg: "#FF0033", icon: SiYoutube },
  tiktok: { name: "TikTok", color: "#111111", bg: "#111111", icon: SiTiktok },
  x: { name: "X", color: "#111111", bg: "#111111", icon: SiX },
  facebook: { name: "Facebook", color: "#0866FF", bg: "#0866FF", icon: SiFacebook },
  linkedin: { name: "LinkedIn", color: "#0A66C2", bg: "#0A66C2", icon: FaLinkedinIn },
  threads: { name: "Threads", color: "#111111", bg: "#111111", icon: SiThreads },
  pinterest: { name: "Pinterest", color: "#E60023", bg: "#E60023", icon: SiPinterest },
  whatsapp: { name: "WhatsApp", color: "#25D366", bg: "#25D366", icon: SiWhatsapp },
  reddit: { name: "Reddit", color: "#FF4500", bg: "#FF4500", icon: SiReddit },
  gmail: { name: "Gmail", color: "#EA4335", bg: "#EA4335", icon: SiGmail },
  outlook: { name: "Outlook", color: "#0F6CBD", bg: "#0F6CBD", icon: PiMicrosoftOutlookLogoFill },
  places: { name: "Google Places", color: "#34A853", bg: "#34A853", icon: SiGooglemaps },
  drive: { name: "Google Drive", color: "#1FA463", bg: "#1FA463", icon: SiGoogledrive },
  dropbox: { name: "Dropbox", color: "#0061FF", bg: "#0061FF", icon: SiDropbox },
  notion: { name: "Notion", color: "#111111", bg: "#111111", icon: SiNotion },
  sheets: { name: "Sheets", color: "#16A34A", bg: "#16A34A", icon: SiGooglesheets },
  docs: { name: "Docs", color: "#4285F4", bg: "#4285F4", icon: SiGoogledocs },
  github: { name: "GitHub", color: "#111111", bg: "#111111", icon: SiGithub },
  shopify: { name: "Shopify", color: "#5E8E3E", bg: "#5E8E3E", icon: SiShopify },
  stripe: { name: "Stripe", color: "#635BFF", bg: "#635BFF", icon: SiStripe },
  anthropic: { name: "Anthropic", color: "#D97757", bg: "#D97757", icon: SiAnthropic },
  resend: { name: "Resend", color: "#111111", bg: "#111111", icon: SiResend },
  postgres: { name: "PostgreSQL", color: "#336791", bg: "#336791", icon: SiPostgresql },
  supabase: { name: "Supabase", color: "#3ECF8E", bg: "#1C1C1C", icon: SiSupabase },
  mapbox: { name: "Mapbox", color: "#111111", bg: "#111111", icon: SiMapbox },
  hubspot: { name: "HubSpot", color: "#FF7A59", bg: "#FF7A59", icon: SiHubspot },
  meta: { name: "Meta", color: "#0866FF", bg: "#0866FF", icon: SiMeta },
  google: { name: "Google", color: "#4285F4", bg: "#4285F4", icon: SiGoogle },
  hunter: { name: "Hunter", color: "#FA5320", bg: "#FA5320", icon: Search },
  zerobounce: { name: "ZeroBounce", color: "#0EA5E9", bg: "#0EA5E9", icon: Mail },
  agentreach: { name: "Agent Reach", color: "#111111", bg: "linear-gradient(135deg,#141414,#3a3a3a)", icon: Globe },
  ytdlp: { name: "yt-dlp", color: "#FF0033", bg: "#B80024", icon: SiYoutube },
  graphify: { name: "Graphify", color: "#962FBF", bg: "linear-gradient(135deg,#962FBF,#4F5BD5)", icon: BrainCircuit },
  folder: { name: "Folder", color: "#F59E0B", bg: "#F59E0B", icon: Folder },
  zip: { name: "ZIP", color: "#8B5CF6", bg: "#8B5CF6", icon: FileArchive },
  pdf: { name: "PDF", color: "#E5322D", bg: "#E5322D", icon: FileText },
  file: { name: "File", color: "#6B6B68", bg: "#6B6B68", icon: FileText },
  web: { name: "Website", color: "#10B981", bg: "#10B981", icon: Globe },
  brain: { name: "Brain", color: "#962FBF", bg: "linear-gradient(135deg,#962FBF,#4F5BD5)", icon: BrainCircuit },
  ai: { name: "SkillIQ AI", color: "#D62976", bg: "linear-gradient(135deg,#D62976,#FA7E1E)", icon: Sparkles },
  mail: { name: "Email", color: "#EA4335", bg: "#EA4335", icon: Mail },
  voice: { name: "Voice", color: "#D62976", bg: "linear-gradient(135deg,#962FBF,#D62976)", icon: Mic },
};

/**
 * Platform logo.
 * - variant "glyph" (default): the plain vector logo in its brand colour, no background, crisp at any size.
 * - variant "tile": filled brand tile with a white glyph (used in the sidebar).
 * size is the box in px, so layouts stay aligned whichever variant is used.
 */
export function BrandIcon({ brand, size = 28, radius, className = "", title, variant = "glyph" }: { brand: BrandKey; size?: number; radius?: number; className?: string; title?: string; variant?: "glyph" | "tile" }) {
  const b = BRANDS[brand];
  const Icon = b.icon as IconType;
  const Lucide = b.icon as LucideIcon;
  const isLucide = typeof b.icon !== "function";
  if (variant === "glyph") {
    const g = Math.round(size * (isLucide ? 0.74 : 0.7));
    return (
      <span title={title ?? b.name} className={`inline-grid shrink-0 place-items-center ${className}`} style={{ width: size, height: size, color: b.color }}>
        {isLucide ? <Lucide size={g} strokeWidth={2} /> : <Icon size={g} style={{ display: "block" }} />}
      </span>
    );
  }
  const r = radius ?? Math.round(size * 0.3);
  return (
    <span
      title={title ?? b.name}
      className={`inline-grid shrink-0 place-items-center text-white ${className}`}
      style={{ width: size, height: size, borderRadius: r, background: b.bg, boxShadow: "inset 0 0 0 1px rgb(255 255 255 / 0.12)" }}
    >
      {/* react-icons are plain functions (filled glyphs); lucide icons are forwardRef objects (stroked) */}
      {isLucide ? <Lucide size={Math.round(size * 0.52)} strokeWidth={2} /> : <Icon size={Math.round(size * 0.5)} style={{ display: "block" }} />}
    </span>
  );
}

/** Just the glyph in its brand colour (no tile). */
export function BrandGlyph({ brand, size = 16, className = "" }: { brand: BrandKey; size?: number; className?: string }) {
  const b = BRANDS[brand];
  const Icon = b.icon;
  return <Icon size={size} className={className} style={{ color: b.color }} />;
}
