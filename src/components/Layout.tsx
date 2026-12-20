import { Component, useState, type ReactNode } from "react";
import { NavLink, Navigate, Route, Routes } from "react-router-dom";
import { Frame, Sheet } from "./ui";
import { FeaturesProvider } from "../lib/features";
import { LANGS, useI18n, useT } from "../lib/i18n";
import { BRAND, SERVERS, getServer, setServer } from "../lib/store";
import Home from "../pages/Home";
import Features from "../pages/Features";
import Skin from "../pages/Skin";
import Items from "../pages/Items";
import Account from "../pages/Account";
import { SupportFab, SupportSheet } from "./Support";
const logo = "./brand-logo.png";

const Check = () => (
  <svg className="srv-row-check" viewBox="0 0 24 24" aria-hidden="true">
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
);
const Chev = () => (
  <svg className="srv-chev" viewBox="0 0 24 24" aria-hidden="true">
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

function Flag({ country, className }: { country: string; className: string }) {
  return (
    <span className={className}>
      <img src={`./flags/${country.toLowerCase()}.svg`} alt="" loading="lazy" />
    </span>
  );
}

function SupportBtn({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="support-pill-btn" onClick={onClick} aria-label="Support center" aria-haspopup="dialog">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
        <rect x="2.5" y="13" width="4.5" height="7" rx="2" />
        <rect x="17" y="13" width="4.5" height="7" rx="2" />
        <path d="M19 20a3 3 0 0 1-3 3h-2" />
      </svg>
      <i />
    </button>
  );
}

function TopNav({ onSupport }: { onSupport: () => void }) {
  const { t, lang, setLang } = useI18n();
  const [selected, setSelected] = useState(getServer);
  const [srvOpen, setSrvOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const cur = SERVERS.find((s) => s.id === selected);

  function pick(id: string) {
    setServer(id);
    setSelected(id);
    setSrvOpen(false);
  }

  return (
    <header className="topnav">
      <div className="brand">
        <img src={logo} alt={BRAND} className="brand-logo" />
        <div className="brand-wrap notranslate" translate="no">
          <span className="brand-name">
            TEAM BRAZIL <span className="gold">WIRE</span>
          </span>
          <span className="brand-tag">
            OFFICIAL PANEL <b>• OFC</b>
          </span>
        </div>
      </div>
      <div className="nav-actions">
        <SupportBtn onClick={onSupport} />
        <button type="button" className="server-pill-btn" onClick={() => setSrvOpen(true)} disabled={!cur} aria-haspopup="dialog">
          <Frame className="server-pill" bg="#080f0a" cut={9}>
            {cur ? <Flag country={cur.country} className="srv-flag" /> : <span className="srv-flag srv-flag-empty" />}
            <span className="srv-name">{cur?.name ?? "—"}</span>
            <Chev />
          </Frame>
        </button>
        <button type="button" className="lang-pill-btn" onClick={() => setLangOpen(true)} aria-haspopup="dialog" aria-label={t("lang.title")}>
          <Frame className="lang-pill" bg="#080f0a" cut={9}>
            <svg className="lang-globe" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" />
            </svg>
            <span className="lang-code">{lang.toUpperCase()}</span>
            <Chev />
          </Frame>
        </button>
      </div>

      <Sheet open={srvOpen} onClose={() => setSrvOpen(false)} title={t("nav.region")}>
        {SERVERS.map((s) => (
          <button key={s.id} type="button" className={`srv-row${s.id === selected ? " sel" : ""}`} onClick={() => pick(s.id)}>
            <Flag country={s.country} className="srv-row-flag" />
            <span className="srv-row-name">{s.name}</span>
            {s.id === selected && <Check />}
          </button>
        ))}
      </Sheet>

      <Sheet open={langOpen} onClose={() => setLangOpen(false)} title={t("lang.title")}>
        {LANGS.map((l) => (
          <button
            key={l.code}
            type="button"
            className={`srv-row${l.code === lang ? " sel" : ""}`}
            onClick={() => {
              setLang(l.code);
              setLangOpen(false);
            }}
          >
            <span className="srv-row-name">
              {l.name}
              {l.en !== l.name && <i className="lang-en"> ({l.en})</i>}
            </span>
            {l.code === lang && <Check />}
          </button>
        ))}
      </Sheet>
    </header>
  );
}

class Boundary extends Component<{ label: string; retry: string; children: ReactNode }, { crashed: boolean }> {
  state = { crashed: false };
  static getDerivedStateFromError() {
    return { crashed: true };
  }
  render() {
    return this.state.crashed ? (
      <div className="crash">
        <p>{this.props.label}</p>
        <button type="button" onClick={() => window.location.reload()}>
          {this.props.retry}
        </button>
      </div>
    ) : (
      this.props.children
    );
  }
}

const TABS = [
  {
    id: "home",
    label: "nav.home",
    icon: (
      <svg viewBox="0 0 24 24">
        <path d="M3 10a2 2 0 0 1 .7-1.53l7-6a2 2 0 0 1 2.6 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <path d="M9.5 21v-6a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v6" />
      </svg>
    ),
  },
  {
    id: "features",
    label: "nav.features",
    icon: (
      <svg viewBox="0 0 24 24">
        <rect x="3" y="3" width="7.5" height="7.5" rx="1.6" />
        <rect x="13.5" y="3" width="7.5" height="7.5" rx="1.6" />
        <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.6" />
        <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.6" />
      </svg>
    ),
  },
  {
    id: "skin",
    label: "nav.skin",
    icon: (
      <svg viewBox="0 0 24 24">
        <path d="M20.4 3.5 16 2a4 4 0 0 1-8 0L3.6 3.5a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V10h2.17a1 1 0 0 0 .99-.84l.58-3.47A2 2 0 0 0 20.4 3.5z" />
      </svg>
    ),
  },
  {
    id: "items",
    label: "nav.items",
    icon: (
      <svg viewBox="0 0 24 24">
        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
        <path d="m3.3 7 8.7 5 8.7-5" />
        <path d="M12 22V12" />
      </svg>
    ),
  },
  {
    id: "account",
    label: "nav.account",
    icon: (
      <svg viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="9.5" />
        <circle cx="12" cy="10" r="3.4" />
        <path d="M6.2 19.2a6 6 0 0 1 11.6 0" />
      </svg>
    ),
  },
];

export default function Layout() {
  const t = useT();
  const [supportOpen, setSupportOpen] = useState(false);
  return (
    <FeaturesProvider>
      <div className="layout">
        <TopNav onSupport={() => setSupportOpen(true)} />
        <main className="layout-body">
          <Boundary label={t("error.body")} retry={t("error.retry")}>
            <Routes>
              <Route path="/home" element={<Home />} />
              <Route path="/features" element={<Features />} />
              <Route path="/skin" element={<Skin />} />
              <Route path="/items" element={<Items />} />
              <Route path="/account" element={<Account />} />
              <Route path="*" element={<Navigate to="/home" replace />} />
            </Routes>
          </Boundary>
        </main>
        <SupportFab onClick={() => setSupportOpen(true)} />
        <SupportSheet open={supportOpen} onClose={() => setSupportOpen(false)} />
        <nav className="tab-bar">
          {TABS.map((tab) => (
            <NavLink key={tab.id} to={`/${tab.id}`} className={({ isActive }) => `tab-btn${isActive ? " active" : ""}`}>
              {tab.icon}
              <span>{t(tab.label)}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </FeaturesProvider>
  );
}
