import { useState } from "react";
import { Frame } from "../components/ui";
import { useT } from "../lib/i18n";

const SLOTS = 5;
const MAX_PRESETS = 10;
const uid = () => Math.random().toString(36).slice(2, 9);

export default function Items() {
  const t = useT();
  const [presets, setPresets] = useState<string[]>([uid()]);

  const add = () => setPresets((p) => (p.length >= MAX_PRESETS ? p : [...p, uid()]));
  const remove = (id: string) => setPresets((p) => p.filter((x) => x !== id));

  return (
    <>
      <div className="items is-maint" aria-hidden="true">
        <div className="feat-head-row">
          <h1 className="page-title">{t("items.title")}</h1>
          <span className="feat-count">
            {presets.length} {presets.length === 1 ? t("items.preset") : t("items.presets")}
          </span>
        </div>
        <p className="items-sub">{t("items.subtitle")}</p>
        <Frame className="ip-quick" bg="#0e1410" border="#203026" cut={12}>
          <div className="ip-quick-text">
            <b>{t("items.individual")}</b>
            <small>{t("items.individual_hint")}</small>
          </div>
          <button type="button" className="ip-fire" tabIndex={-1}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m13 2-9 12h7l-2 8 9-12h-7z" />
            </svg>
            {t("items.individual_btn")}
          </button>
        </Frame>
        <div className="ip-presets">
          {presets.map((id, n) => (
            <Frame className="ip-preset" bg="#0e1410" border="#203026" cut={12} key={id}>
              <div className="ip-preset-top">
                <span className="ip-name">PRESET #{n + 1}</span>
                <span className="ip-badge">0/{SLOTS}</span>
                <button type="button" className="ip-del" tabIndex={-1} onClick={() => remove(id)} aria-label={t("items.remove")}>
                  <svg viewBox="0 0 24 24">
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="ip-slots">
                {Array.from({ length: SLOTS }, (_, i) => (
                  <button type="button" className="ip-slot" tabIndex={-1} key={i}>
                    <span className="slot-art">
                      <svg viewBox="0 0 24 24" className="slot-plus">
                        <path d="M12 5v14M5 12h14" />
                      </svg>
                    </span>
                    <span className="ip-slot-name" />
                  </button>
                ))}
              </div>
              <button type="button" className="ip-spawn" tabIndex={-1} disabled>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="m13 2-9 12h7l-2 8 9-12h-7z" />
                </svg>
                {t("items.spawn")}
              </button>
            </Frame>
          ))}
          <button type="button" className="ip-add" tabIndex={-1} onClick={add} disabled={presets.length >= MAX_PRESETS}>
            <svg viewBox="0 0 24 24">
              <path d="M12 5v14M5 12h14" />
            </svg>
            {presets.length >= MAX_PRESETS ? `${t("items.add_preset")} (${MAX_PRESETS}/${MAX_PRESETS})` : t("items.add_preset")}
          </button>
        </div>
      </div>
      <div className="ip-maint-overlay" role="status">
        <Frame className="ip-maint-card" bg="#0e1410" border="#203026" cut={14}>
          <span className="ip-maint-lock" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <rect x="4.5" y="10.5" width="15" height="10" rx="2.2" />
              <path d="M8 10.5V7a4 4 0 0 1 8 0v3.5" />
              <circle cx="12" cy="15.3" r="1.5" />
              <path d="M12 16.8v1.9" />
            </svg>
          </span>
          <b>{t("items.maint_title")}</b>
          <small>{t("items.maint_sub")}</small>
        </Frame>
      </div>
    </>
  );
}
