import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { ErrorSlot, Frame } from "../components/ui";
import { useT } from "../lib/i18n";
import { WHATSAPP_URL, YOUTUBE_URL } from "../lib/store";
import { WhatsAppIcon, YouTubeIcon } from "../components/Support";
import { BRAND, RegionBlockedError, STORE_URL, TELEGRAM_URL, login } from "../lib/store";
const logo = "./brand-logo.png";

const TG_PATH = "M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42z";

export default function Login() {
  const t = useT();
  const nav = useNavigate();
  const [key, setKey] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [shake, setShake] = useState(false);
  const [dismissing, setDismissing] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  function clearTimers() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }
  function clearErr() {
    clearTimers();
    setErr("");
    setDismissing(false);
  }
  function showErr(msg: string) {
    clearTimers();
    setDismissing(false);
    setErr(msg);
    setShake(true);
    timers.current.push(setTimeout(() => setShake(false), 400));
    timers.current.push(
      setTimeout(() => {
        setDismissing(true);
        timers.current.push(
          setTimeout(() => {
            setErr("");
            setDismissing(false);
          }, 400),
        );
      }, 2000),
    );
  }
  useEffect(() => () => clearTimers(), []);

  async function paste() {
    try {
      const v = await navigator.clipboard.readText();
      if (v.trim()) {
        setKey(v.trim());
        clearErr();
        input.current?.focus();
      }
    } catch {
      showErr(t("login.err_clipboard"));
    }
  }
  function clear() {
    setKey("");
    clearErr();
    input.current?.focus();
  }
  async function submit(e: FormEvent) {
    e.preventDefault();
    const k = key.trim();
    if (!k || loading) return;
    clearErr();
    setLoading(true);
    try {
      await login(k);
      nav("/home", { replace: true });
    } catch (x) {
      if (x instanceof RegionBlockedError) setBlocked(true);
      else showErr(x instanceof Error ? x.message : t("login.err_unavailable"));
      setLoading(false);
    }
  }

  return (
    <div className="login">
      <div className="login-inner">
        <span className="login-badge">
          <i /> BRASIL • OFC <i />
        </span>
        <img src={logo} alt={BRAND} className="login-logo" translate="no" />
        <h1 className="login-title notranslate" translate="no">
          TEAM BRAZIL <span className="gold">WIRE</span>
        </h1>
        <p className="login-subtitle">{t("login.subtitle")}</p>
        <div className="login-divider" aria-hidden="true">
          <span />
          <b />
          <span />
        </div>
        <form className="login-form" onSubmit={submit}>
        <div className={`field-wrap${shake ? " shake" : ""}`}>
          <span className="field-label">{t("login.key_label")}</span>
          <Frame className={`key-field${err ? " has-error" : ""}`} bg="#080f0a">
            <input
              ref={input}
              type="text"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              placeholder="XXXX-XXXX-XXXX-XXXX"
              autoComplete="off"
              disabled={loading}
            />
            {key.trim() ? (
              <button type="button" className="btn-paste cut" onClick={clear} tabIndex={-1}>
                <svg viewBox="0 0 24 24">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
                {t("login.clear")}
              </button>
            ) : (
              <button type="button" className="btn-paste cut" onClick={paste} tabIndex={-1}>
                <svg viewBox="0 0 24 24">
                  <rect x="9" y="9" width="13" height="13" rx="2" />
                  <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
                </svg>
                {t("login.paste")}
              </button>
            )}
          </Frame>
          <ErrorSlot show={!!err} dismissing={dismissing} text={err} />
        </div>
        <button type="submit" className={`btn-submit cut${loading ? " loading" : ""}`} disabled={loading || !key.trim()}>
          <svg className="spin" viewBox="0 0 24 24">
            <circle className="spin-track" cx="12" cy="12" r="10" />
            <circle className="spin-arc" cx="12" cy="12" r="10" />
          </svg>
          {t(loading ? "login.verifying" : "login.continue")}
          </button>
        </form>

        <div className="login-perks">
          <span className="login-perk"><b>01</b> Aimbot</span>
          <span className="login-perk"><b>02</b> ESP</span>
          <span className="login-perk"><b>03</b> Skins</span>
          <span className="login-perk"><b>04</b> Happ</span>
        </div>

        <div className="login-foot">
          <span>
            <b>TEAM BRAZIL WIRE</b> © 2026
          </span>
          <span className="login-support-row">
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon /> WHATSAPP
            </a>
            <a href={YOUTUBE_URL} target="_blank" rel="noopener noreferrer">
              <YouTubeIcon /> YOUTUBE
            </a>
          </span>
        </div>
      </div>

      {blocked && (
        <div className="blk-overlay" onClick={() => setBlocked(false)}>
          <div className="blk-modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="blk-close" aria-label="Close" onClick={() => setBlocked(false)}>
              <svg viewBox="0 0 24 24">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
            <span className="blk-icon">
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d={TG_PATH} />
              </svg>
            </span>
            <h2 className="blk-title">{t("login.blocked_title")}</h2>
            <p className="blk-body">{t("login.blocked_body")}</p>
            <a className="blk-tg cut" href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer">
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d={TG_PATH} />
              </svg>
              {t("login.blocked_btn")}
            </a>
            <a className="blk-web cut" href={STORE_URL} target="_blank" rel="noopener noreferrer">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
              {t("login.blocked_web")}
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
