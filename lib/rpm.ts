// The rate table the calculator runs on: the same figures the homepage's RPM
// table states (long-form, USD per 1,000 views) and the Shorts pool the Shorts
// section states. Niche detection reads only the video's own title — no other
// signal is fetched.

export type NicheRate = {
  key: string;
  name: string;
  /** USD per 1,000 views, long-form. */
  low: number;
  high: number;
  keywords: string[];
};

export const NICHES: NicheRate[] = [
  {
    key: "finance",
    name: "Finance",
    low: 12,
    high: 35,
    keywords: ["money", "finance", "financial", "invest", "investing", "investment", "stock", "stocks", "crypto", "cryptocurrency", "trading", "trader", "bank", "banking", "credit", "mortgage", "insurance", "tax", "taxes", "wealth", "retirement", "budget", "millionaire", "income", "economy"],
  },
  {
    key: "automotive",
    name: "Automotive",
    low: 4,
    high: 10,
    keywords: ["car", "cars", "auto", "automotive", "truck", "vehicle", "driving", "engine", "ev", "tesla", "racing", "mechanic", "garage", "supercar"],
  },
  {
    key: "travel",
    name: "Travel",
    low: 4,
    high: 10,
    keywords: ["travel", "traveling", "travelling", "trip", "tour", "tours", "vacation", "flight", "flights", "hotel", "hostel", "backpacking", "itinerary", "city guide"],
  },
  {
    key: "health",
    name: "Health & fitness",
    low: 5,
    high: 12,
    keywords: ["fitness", "workout", "gym", "health", "diet", "nutrition", "yoga", "running", "weight", "muscle", "exercise", "wellness", "training"],
  },
  {
    key: "technology",
    name: "Technology",
    low: 6,
    high: 18,
    keywords: ["tech", "technology", "gadget", "gadgets", "iphone", "android", "smartphone", "laptop", "computer", "software", "coding", "programming", "developer", "unboxing", "camera", "headphones", "pc build", "setup tour", "hands-on"],
  },
  {
    key: "beauty",
    name: "Beauty & fashion",
    low: 3,
    high: 9,
    keywords: ["beauty", "makeup", "fashion", "skincare", "skin care", "hair", "hairstyle", "outfit", "cosmetics", "grwm", "nails", "wardrobe", "styling"],
  },
];

// A video whose niche the title cannot name sits in the lowest general band,
// so the estimate stays conservative rather than flattering.
export const GENERAL: NicheRate = { key: "general", name: "General", low: 3, high: 9, keywords: [] };

// The Shorts creator pool, USD per 1,000 engaged views — the homepage's
// Shorts section states the same bounds.
export const SHORTS_RATE = { low: 0.04, high: 0.15 };

const escapeRe = (k: string) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const MATCHERS: { niche: NicheRate; re: RegExp }[] = NICHES.flatMap((niche) =>
  niche.keywords.map((k) => ({ niche, re: new RegExp(`\\b${escapeRe(k)}\\b`) })),
);

export function detectNiche(title: string): NicheRate {
  const t = (title ?? "").toLowerCase();
  const hit = MATCHERS.find(({ re }) => re.test(t));
  return hit ? hit.niche : GENERAL;
}

export function money(v: number): number {
  return v >= 20 ? Math.round(v) : Math.round(v * 100) / 100;
}

export function estimateRange(views: number, niche: NicheRate, isShort: boolean) {
  const rate = isShort ? SHORTS_RATE : { low: niche.low, high: niche.high };
  return {
    low: money((views / 1000) * rate.low),
    high: money((views / 1000) * rate.high),
    perThousand: { low: rate.low, high: rate.high },
  };
}

export function formatUsd(v: number): string {
  const decimals = Math.abs(v) >= 20 || Number.isInteger(v) ? 0 : 2;
  return v.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0, maximumFractionDigits: decimals });
}

export function formatRate(v: number): string {
  return v.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** The bar's right end sits well past the high figure, so the range reads inside a scale. */
export function scaleMax(high: number): number {
  const steps = [10, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10000, 25000, 50000, 100000, 250000, 500000, 1000000];
  const target = high * 2.5;
  const step = steps.find((s) => s >= target);
  return step ?? Math.ceil(target / 100000) * 100000;
}

export function formatViews(v: number): string {
  return v.toLocaleString("en-US");
}

export function formatLength(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  const ss = String(r).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}

const ID_RE = /^[A-Za-z0-9_-]{11}$/;
const LINK_RE = /(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|live\/|embed\/|v\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/;

/** Accepts full links, share links, Shorts and live links, or a bare video id. */
export function extractVideoId(input: string): string | null {
  const raw = input.trim();
  if (!raw) return null;
  if (ID_RE.test(raw)) return raw;
  const m = LINK_RE.exec(raw);
  return m ? m[1] : null;
}
