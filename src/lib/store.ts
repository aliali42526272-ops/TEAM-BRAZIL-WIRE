// Local, self-contained data layer for the TEAM BRAZIL WIRE panel.
// Everything is stored in the browser (localStorage) — no external API.

export const BRAND = "TEAM BRAZIL WIRE";
export const TELEGRAM_URL = "https://t.me/teambrazilwire";
export const STORE_URL = "https://teambrazilwire.com/";
export const WHATSAPP_URL = "https://whatsapp.com/channel/0029VbBnLG6DTkK1U1sZIt3p";
export const YOUTUBE_URL = "https://youtube.com/@teambrazilff?si=2MVPE9Craj7qEG-B";
export const ACTIVITY_KEY = "tbw_activity";

const SESSION_KEY = "tbw_session";
const FEATURES_KEY = "tbw_features";
const SERVER_KEY = "tbw_server";

export class RegionBlockedError extends Error {
  constructor() {
    super("region_blocked");
    this.name = "RegionBlockedError";
  }
}

export interface Session {
  token_key: string;
  activated_at: string;
  expires_at: string;
  device_bound: boolean;
  created_at: string;
  user_agent: string;
}

export function getSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

export function isLoggedIn() {
  return !!getSession();
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function login(key: string): Promise<Session> {
  await wait(700);
  const k = key.trim();
  if (k.toUpperCase() === "BLOCKED") throw new RegionBlockedError();
  if (k.length < 4) throw new Error("Invalid key");
  const now = Date.now();
  const s: Session = {
    token_key: k,
    activated_at: new Date(now).toISOString(),
    expires_at: new Date(now + 30 * 864e5).toISOString(),
    device_bound: true,
    created_at: new Date(now).toISOString(),
    user_agent: navigator.userAgent,
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(s));
  return s;
}

export async function logout() {
  await wait(300);
  localStorage.removeItem(SESSION_KEY);
}

/* ---------------- features ---------------- */

export const DEFAULT_FEATURES = {
  aimbot: 0,
  aim_height: 90,
  awm_fast_switch: 0,
  awm_scope_boost: 0,
  awm_crosshair: 0,
  awm_fov_aim: 50,
  moco: 0,
  blood_line: 0,
  marker: 3,
  esp_box: 0,
  esp_health: 0,
  esp_distance: 80,
  icewall: 0,
  freeze_fire: 0,
  freeze_scope: 0,
  auto_revive: 0,
  fast_revive: 0,
  no_recoil: 0,
  fast_switch: 0,
  clothchanger: 0,
  cloth_hair: 0,
  cloth_mask: 0,
  cloth_face: 0,
  cloth_top: 0,
  cloth_bottom: 0,
  cloth_shoes: 0,
};
export type Features = typeof DEFAULT_FEATURES;

export function loadFeatures(): Features {
  try {
    const raw = localStorage.getItem(FEATURES_KEY);
    return { ...DEFAULT_FEATURES, ...(raw ? JSON.parse(raw) : {}) };
  } catch {
    return { ...DEFAULT_FEATURES };
  }
}

export function saveFeatures(f: Features) {
  try {
    localStorage.setItem(FEATURES_KEY, JSON.stringify(f));
  } catch {
    /* ignore */
  }
}

/* ---------------- activity ---------------- */

export interface ActivityEntry {
  id: string;
  label: string;
  at: number;
}

export function loadActivity(): ActivityEntry[] {
  try {
    const raw = localStorage.getItem(ACTIVITY_KEY);
    const list = raw ? (JSON.parse(raw) as ActivityEntry[]) : [];
    return Array.isArray(list) ? list.slice(0, 12) : [];
  } catch {
    return [];
  }
}

export function pushActivity(label: string): ActivityEntry[] {
  const entry: ActivityEntry = { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, label, at: Date.now() };
  const next = [entry, ...loadActivity()].slice(0, 12);
  try {
    localStorage.setItem(ACTIVITY_KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new CustomEvent("tbw:activity", { detail: next }));
  return next;
}

export const RECOMMENDED_LOADOUT: Partial<Features> = {
  aimbot: 1,
  aim_height: 90,
  esp_box: 1,
  esp_health: 1,
  esp_distance: 95,
  no_recoil: 1,
  fast_switch: 1,
  moco: 0,
  blood_line: 0,
};

/* ---------------- servers ---------------- */

export interface Server {
  id: string;
  name: string;
  country: string;
}

export const SERVERS: Server[] = [
  { id: "br-sp", name: "Brazil · São Paulo", country: "br" },
  { id: "br-rj", name: "Brazil · Rio de Janeiro", country: "br" },
  { id: "us-mia", name: "USA · Miami", country: "us" },
  { id: "pt-lis", name: "Portugal · Lisbon", country: "pt" },
  { id: "de-fra", name: "Germany · Frankfurt", country: "de" },
];

export function getServer(): string {
  return localStorage.getItem(SERVER_KEY) || SERVERS[0].id;
}
export function setServer(id: string) {
  localStorage.setItem(SERVER_KEY, id);
}

/* ---------------- device helpers ---------------- */

export function describeAgent(e?: string): string {
  if (!e) return "Unknown device";
  if (/curl|wget|python|Go-http|okhttp|PostmanRuntime|insomnia|HTTPie|axios|node-fetch/i.test(e)) return "API client";
  const browser = /Edg/i.test(e)
    ? "Edge"
    : /OPR|OPiOS|Opera/i.test(e)
      ? "Opera"
      : /SamsungBrowser/i.test(e)
        ? "Samsung Internet"
        : /Vivaldi/i.test(e)
          ? "Vivaldi"
          : /YaBrowser/i.test(e)
            ? "Yandex"
            : /DuckDuckGo|DdgiOS/i.test(e)
              ? "DuckDuckGo"
              : /Firefox|FxiOS/i.test(e)
                ? "Firefox"
                : /Chrome|Chromium|CriOS/i.test(e)
                  ? "Chrome"
                  : /Safari/i.test(e)
                    ? "Safari"
                    : "";
  const os = /Windows/i.test(e)
    ? "Windows"
    : /Android/i.test(e)
      ? "Android"
      : /iPhone|iPad|iPod|CriOS|FxiOS|EdgiOS|OPiOS/i.test(e)
        ? "iOS"
        : /CrOS/i.test(e)
          ? "ChromeOS"
          : /Macintosh|Mac OS X/i.test(e)
            ? "macOS"
            : /Linux/i.test(e)
              ? "Linux"
              : "";
  return [browser, os].filter(Boolean).join(" · ") || "Unknown device";
}

export function timeAgo(iso: string): string {
  const t = new Date(iso).getTime();
  if (!Number.isFinite(t)) return "";
  const n = Math.max(0, (Date.now() - t) / 1000);
  if (n < 60) return "just now";
  const m = Math.floor(n / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  return h < 24 ? `${h}h ago` : `${Math.floor(h / 24)}d ago`;
}
