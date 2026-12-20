import { useDeferredValue, useEffect, useMemo, useRef, useState, type SyntheticEvent } from "react";
import { createPortal } from "react-dom";
import { useFeatures } from "../lib/features";
import { useT } from "../lib/i18n";
import { useModalLock } from "../components/ui";
import character from "../character.webp";

type Entry = [number, string, number];
interface Catalog {
  slots: Record<string, Entry[]>;
}

const SLOTS = [
  { key: "head", side: "l", top: 8, bx: 50, by: 12 },
  { key: "face", side: "l", top: 36, bx: 47, by: 19 },
  { key: "shoes", side: "l", top: 64, bx: 46, by: 87 },
  { key: "mask", side: "r", top: 2, bx: 55, by: 14 },
  { key: "tshirt", side: "r", top: 50, bx: 51, by: 41 },
  { key: "underwear", side: "r", top: 74, bx: 50, by: 57 },
];
const CFG_KEY = {
  head: "cloth_hair",
  face: "cloth_face",
  shoes: "cloth_shoes",
  mask: "cloth_mask",
  suit: "cloth_top",
  tshirt: "cloth_top",
  underwear: "cloth_bottom",
} as const;
const EXCLUSIVE = ["suit", "tshirt"];
const PAGE = 48;
const FALLBACK = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%235a5a6e' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='3' y='5' width='18' height='14' rx='2'/%3E%3Ccircle cx='8.5' cy='10' r='1.5'/%3E%3Cpath d='m21 15-5-5L5 21'/%3E%3C/svg%3E`;
const iconUrl = (id: number) => `./skins/icons/${id}.webp`;

function onImgError(e: SyntheticEvent<HTMLImageElement>) {
  const el = e.currentTarget;
  el.onerror = null;
  el.src = FALLBACK;
  el.classList.add("is-fallback");
}

type Picked = Record<string, Entry | null>;

export default function Skin() {
  const t = useT();
  const { cfg, save } = useFeatures();
  const [on, setOn] = useState(cfg.clothchanger > 0);
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [picked, setPicked] = useState<Picked>({});
  const [open, setOpen] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const [saved, setSaved] = useState(false);
  const grid = useRef<HTMLDivElement>(null);
  const init = useRef(false);

  useEffect(() => {
    fetch("./skins/catalog.json")
      .then((r) => (r.ok ? r.json() : null))
      .then((c) => {
        if (c && typeof c.slots === "object") setCatalog(c);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!catalog || init.current) return;
    init.current = true;
    const p: Picked = {};
    for (const s of SLOTS) {
      if (EXCLUSIVE.includes(s.key)) {
        p[s.key] = null;
        continue;
      }
      const id = cfg[CFG_KEY[s.key as keyof typeof CFG_KEY]];
      p[s.key] = id > 0 ? (catalog.slots[s.key]?.find((e) => e[0] === id) ?? [id, "", 0]) : null;
    }
    if (cfg.cloth_top > 0) {
      p.tshirt = catalog.slots.tshirt?.find((e) => e[0] === cfg.cloth_top) ?? [cfg.cloth_top, "", 0];
    }
    setPicked(p);
  }, [catalog, cfg]);

  function toggle() {
    const v = !on;
    setOn(v);
    void save({ clothchanger: +v });
  }

  async function saveLoadout() {
    const id = (k: string) => picked[k]?.[0] ?? 0;
    await save({
      clothchanger: +on,
      cloth_hair: id("head"),
      cloth_face: id("face"),
      cloth_shoes: id("shoes"),
      cloth_mask: id("mask"),
      cloth_top: id("suit") || id("tshirt"),
      cloth_bottom: id("underwear"),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 1600);
  }

  useModalLock(!!open, () => setOpen(null));

  const q = useDeferredValue(query);
  const list = useMemo(() => {
    const all = open && catalog ? (catalog.slots[open] ?? []) : [];
    const s = q.trim().toLowerCase();
    return s ? all.filter((e) => e[1].toLowerCase().includes(s) || String(e[0]).includes(s)) : all;
  }, [open, catalog, q]);
  const pages = Math.max(1, Math.ceil(list.length / PAGE));
  const visible = list.slice(page * PAGE, page * PAGE + PAGE);

  function openSlot(k: string) {
    if (!on) return;
    setOpen(k);
    setQuery("");
    setPage(0);
  }
  function choose(k: string, e: Entry | null) {
    setPicked((prev) => {
      const next = { ...prev, [k]: e };
      if (e && EXCLUSIVE.includes(k)) for (const o of EXCLUSIVE) if (o !== k) next[o] = null;
      return next;
    });
    setOpen(null);
  }
  function go(n: number) {
    setPage(Math.max(0, Math.min(pages - 1, n)));
    grid.current?.scrollTo({ top: 0 });
  }

  const sheetTitle = open ? t(`slot.${open}`) : "";

  return (
    <div className={`skin${on ? "" : " is-off"}`}>
      <div className="skin-master">
        <div className="skin-master-text">
          <b>{t("skin.title")}</b>
          <small>{t("skin.subtitle")}</small>
        </div>
        <button type="button" className={`toggle${on ? " on" : ""}`} role="switch" aria-checked={on} aria-label="Skin changer" onClick={toggle} />
      </div>

      <div className="skin-stage">
        <svg className="skin-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {SLOTS.map((s) => {
            const x = s.side === "l" ? 17 : 83;
            const y = s.top + 6;
            return <line key={s.key} x1={x} y1={y} x2={s.bx} y2={s.by} />;
          })}
        </svg>
        <img src={character} alt="" className="skin-char" />
        {SLOTS.map((s) => {
          const p = picked[s.key];
          return (
            <button
              key={s.key}
              type="button"
              className={`skin-slot ${s.side === "l" ? "is-left" : "is-right"}${p ? " set" : ""}`}
              style={{ top: `${s.top}%` }}
              disabled={!on}
              onClick={() => openSlot(s.key)}
            >
              <span className={`slot-art r${p ? p[2] : 0}`}>
                {p ? (
                  <img src={iconUrl(p[0])} alt="" loading="lazy" onError={onImgError} />
                ) : (
                  <svg viewBox="0 0 24 24" className="slot-plus">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                )}
              </span>
              <span className="slot-label">{t(`slot.${s.key}`)}</span>
            </button>
          );
        })}
      </div>

      <button type="button" className={`skin-save cut${saved ? " is-saved" : ""}`} onClick={saveLoadout}>
        {saved ? (
          <>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m5 12.5 4.5 4.5L19 7.5" />
            </svg>
            {t("skin.saved")}
          </>
        ) : (
          <>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
              <polyline points="17 21 17 13 7 13 7 21" />
              <polyline points="7 3 7 8 15 8" />
            </svg>
            {t("skin.save")}
          </>
        )}
      </button>

      {createPortal(
        <div className={`sheet-root skin-sheet-root${open ? " open" : ""}`} role="dialog" aria-modal="true">
          <div className="sheet-backdrop" onClick={() => setOpen(null)} />
          <div className="sheet skin-sheet">
            <span className="sheet-grip" />
            <div className="sheet-title">
              {t("skin.choose")} {sheetTitle}
            </div>
            <div className="skin-search">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(0);
                }}
                placeholder={t("skin.search")}
                inputMode="search"
              />
              <span className="skin-count">{list.length}</span>
            </div>
            <div className="skin-grid" ref={grid}>
              <button type="button" className="skin-card is-empty" onClick={() => open && choose(open, null)}>
                <span className="slot-art r0">
                  <svg viewBox="0 0 24 24" className="slot-plus">
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </span>
                <span className="card-name">{t("skin.empty")}</span>
              </button>
              {visible.map((e) => (
                <button key={e[0]} type="button" className="skin-card" onClick={() => open && choose(open, e)}>
                  <span className={`slot-art r${e[2]}`}>
                    <img src={iconUrl(e[0])} alt="" loading="lazy" onError={onImgError} />
                  </span>
                  <span className="card-name">{e[1] || t("skin.unknown")}</span>
                  <span className="card-id">ID {e[0]}</span>
                </button>
              ))}
            </div>
            <div className="skin-pager">
              <button type="button" onClick={() => go(page - 1)} disabled={page === 0} aria-label={t("skin.prev")}>
                <svg viewBox="0 0 24 24">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
              <span>
                {page + 1} / {pages}
              </span>
              <button type="button" onClick={() => go(page + 1)} disabled={page >= pages - 1} aria-label={t("skin.next")}>
                <svg viewBox="0 0 24 24">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </div>
            <button type="button" className="skin-close" onClick={() => setOpen(null)}>
              {t("skin.close")}
            </button>
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
}
