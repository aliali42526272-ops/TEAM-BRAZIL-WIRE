import { useEffect, useRef, useState } from "react";
import { Frame } from "../components/ui";
import { SupportLinks } from "../components/Support";
import { useT } from "../lib/i18n";
import { getSession, type Session } from "../lib/store";
import happIcon from "../happ.webp";

const SEGMENTS = 34;
const ANDROID_URL = "https://github.com/Happ-proxy/happ-android/releases/download/4.10.1/Happ.apk";
const IOS_URL = "https://apps.apple.com/us/app/happ-proxy-utility/id6504287215";

function fmtDate(e?: string) {
  return e ? new Date(e).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—";
}

export default function Home() {
  const t = useT();
  const [me, setMe] = useState<Session | null>(getSession());
  const [copied, setCopied] = useState(false);
  const [shown, setShown] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [mins, setMins] = useState(0);
  const t1 = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const t2 = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    const iv = setInterval(() => setMins((m) => m + 1), 60000);
    return () => {
      clearInterval(iv);
      clearTimeout(t1.current);
      clearTimeout(t2.current);
    };
  }, []);

  function refresh() {
    if (refreshing) return;
    setRefreshing(true);
    setMe(getSession());
    t1.current = setTimeout(() => {
      setRefreshing(false);
      setMins(0);
    }, 700);
  }

  const label = refreshing ? t("home.refreshing") : mins === 0 ? t("home.just_now") : `${mins}M ${t("home.ago")}`;

  const now = Date.now();
  const exp = me?.expires_at ? new Date(me.expires_at).getTime() : 0;
  const act = me?.activated_at ? new Date(me.activated_at).getTime() : 0;
  const left = Math.max(0, exp - now);
  const total = exp > act ? exp - act : 0;
  const days = Math.floor(left / 864e5);
  const hours = Math.floor((left % 864e5) / 36e5);
  const lit = Math.ceil((total > 0 ? left / total : 0) * SEGMENTS);
  const key = me?.token_key ?? "";
  const device = me ? `${+!!me.device_bound}/1` : "—";
  const deepLink = me ? `happ://add/${window.location.origin}/sub/${encodeURIComponent(key)}` : "";

  async function copy() {
    if (!key) return;
    try {
      await navigator.clipboard.writeText(key);
      setCopied(true);
      t2.current = setTimeout(() => setCopied(false), 1500);
    } catch {
      /* ignore */
    }
  }

  return (
    <div className="home">
      <Frame className="wire-panel" bg="#0a120c">
        <div className="wire-head">
          <span className="wire-label">{t("home.time_left")}</span>
          <button className="refresh-btn" onClick={refresh} type="button" aria-label={t("home.refresh")} aria-busy={refreshing}>
            <span className="refresh-text">
              {t("home.last_refresh")} {label}
            </span>
            <svg className={`refresh-ic${refreshing ? " spin" : ""}`} viewBox="0 0 24 24">
              <polyline points="23 4 23 10 17 10" />
              <polyline points="1 20 1 14 7 14" />
              <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15" />
            </svg>
          </button>
        </div>
        <span className="wire-time">
          {me ? (
            <>
              {days}
              <em>D</em> {hours}
              <em>H</em>
            </>
          ) : (
            "—"
          )}
        </span>
        <div className="wire-bar">
          {Array.from({ length: SEGMENTS }, (_, i) => (
            <span key={i} className={`seg${i < lit ? " lit" : ""}`} />
          ))}
        </div>
      </Frame>

      <div className="labeled-frame">
        <span className="frame-label">{t("home.key")}</span>
        <Frame className="key-card" bg="#080f0a">
          <span className="kc-value">{shown ? key || "—" : "*".repeat(key.length || 10)}</span>
          <button
            className="btn-eye cut"
            onClick={() => setShown((s) => !s)}
            type="button"
            aria-label={t(shown ? "home.hide_key" : "home.show_key")}
          >
            <svg viewBox="0 0 24 24">
              {shown ? (
                <>
                  <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </>
              ) : (
                <>
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </>
              )}
            </svg>
          </button>
          <button className="btn-copy cut" onClick={copy} type="button">
            <svg viewBox="0 0 24 24">
              {copied ? (
                <polyline points="20 6 9 17 4 12" />
              ) : (
                <>
                  <rect x="9" y="9" width="13" height="13" rx="2" />
                  <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
                </>
              )}
            </svg>
            {t(copied ? "home.done" : "home.copy")}
          </button>
        </Frame>
      </div>

      <div className="info-row">
        {[
          ["home.activated", fmtDate(me?.activated_at)],
          ["home.expires", fmtDate(me?.expires_at)],
          ["home.device", device],
        ].map(([k, v]) => (
          <div className="labeled-frame" key={k}>
            <span className="frame-label">{t(k)}</span>
            <Frame className="info-card" bg="#080f0a" cut={8}>
              <span className="ic-value">{v}</span>
            </Frame>
          </div>
        ))}
      </div>

      <Frame className="vpn-card" bg="#0a1210">
        <div className="vpn-card-header">
          <div className="vpn-card-icon">
            <img src={happIcon} alt="HappProxy" className="happ-icon" />
          </div>
          <div className="vpn-card-info">
            <span className="vpn-card-name">HappProxy</span>
            <span className="vpn-card-hint">{t("happ.required")}</span>
          </div>
        </div>
        <button
          className="btn-install cut"
          type="button"
          disabled={!deepLink}
          onClick={() => {
            if (deepLink) window.location.href = deepLink;
          }}
        >
          {t("happ.install")}
        </button>
        <span className="vpn-card-desc">{t("happ.desc")}</span>
      </Frame>

      <Frame className="home-support" bg="#0a1210">
        <div className="home-support-head">
          <span className="home-support-title">NEED HELP?</span>
          <span className="home-support-live">● ONLINE</span>
        </div>
        <p>Setup guides, updates and the fastest support — follow the official channels.</p>
        <SupportLinks />
      </Frame>

      <div className="store-section">
        <span className="store-heading">{t("happ.no_happ")}</span>
        <div className="store-row">
          <a className="store-badge cut" href={ANDROID_URL} target="_blank" rel="noopener noreferrer">
            <svg viewBox="0 0 24 24" className="store-icon">
              <path d="M17.6 9.48l1.84-3.18c.16-.31.04-.69-.26-.85a.616.616 0 0 0-.83.22l-1.88 3.24a11.43 11.43 0 0 0-8.94 0L5.65 5.67a.616.616 0 0 0-.83-.22c-.3.16-.42.54-.26.85L6.4 9.48A10.78 10.78 0 0 0 1 18h22a10.78 10.78 0 0 0-5.4-8.52M7 15.25a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5m10 0a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5" />
            </svg>
            <span>{t("happ.android_direct")}</span>
          </a>
          <a className="store-badge cut" href={IOS_URL} target="_blank" rel="noopener noreferrer">
            <svg viewBox="0 0 24 24" className="store-icon">
              <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
            </svg>
            <span>App Store</span>
          </a>
        </div>
      </div>
    </div>
  );
}
