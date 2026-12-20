import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Frame } from "../components/ui";
import { useT } from "../lib/i18n";
import { describeAgent, getSession, logout, timeAgo } from "../lib/store";
import { SupportLinks } from "../components/Support";

function deviceModel() {
  const ua = navigator.userAgent;
  if (/iPhone/i.test(ua)) return "iPhone";
  if (/iPad/i.test(ua)) return "iPad";
  const m = ua.match(/Android[^;]*;\s*([^;)]+)/i);
  if (m) return m[1].trim();
  return describeAgent(ua);
}

export default function Account() {
  const t = useT();
  const nav = useNavigate();
  const [busy, setBusy] = useState(false);
  const session = getSession();

  async function out() {
    if (busy) return;
    setBusy(true);
    await logout();
    nav("/", { replace: true });
  }

  return (
    <div className="account">
      <div className="acct-head">
        <h1 className="page-title">{t("account.title")}</h1>
      </div>

      <div className="acct-section-count">
        <span>{t("account.device")}</span>
      </div>
      <Frame className="acct-device" bg="#080f0a">
        <div className="sess-row">
          <span className="sess-icon">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="6" y="2" width="12" height="20" rx="2" />
              <line x1="10" y1="18.5" x2="14" y2="18.5" />
            </svg>
          </span>
          <div className="sess-text">
            <span className="sess-device">{deviceModel()}</span>
            <span className="sess-meta">{[navigator.platform, session ? timeAgo(session.created_at) : ""].filter(Boolean).join(" · ")}</span>
          </div>
        </div>
      </Frame>

      <div className="acct-section-count">
        <span>{t("account.sessions")}</span>
        <b>{session ? 1 : 0}</b>
      </div>
      <Frame className="acct-sessions" bg="#080f0a">
        <div className="acct-scroll">
          {!session ? (
            <span className="acct-empty">{t("account.no_sessions")}</span>
          ) : (
            <div className="sess-row">
              <span className="sess-icon">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="3" y="4" width="18" height="12" rx="2" />
                  <path d="M8 20h8M12 16v4" />
                </svg>
              </span>
              <div className="sess-text">
                <span className="sess-device">{describeAgent(session.user_agent)}</span>
                <span className="sess-meta">— · {timeAgo(session.created_at)}</span>
              </div>
              <span className="sess-current cut">{t("account.this_device")}</span>
            </div>
          )}
        </div>
      </Frame>

      <div className="acct-section-count">
        <span>SUPPORT</span>
        <b>24/7</b>
      </div>
      <Frame className="acct-support" bg="#080f0a">
        <p className="acct-support-lead">Need help with activation or a feature? Join the official channels.</p>
        <SupportLinks />
      </Frame>

      <button type="button" className="acct-logout cut" onClick={out} disabled={busy}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
        {t(busy ? "account.signing_out" : "account.logout")}
      </button>
    </div>
  );
}
