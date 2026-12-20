import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { ErrorSlot, Feature, Frame, Sheet } from "../components/ui";
import { useFeatures } from "../lib/features";
import { RECOMMENDED_LOADOUT, loadActivity, pushActivity, type ActivityEntry } from "../lib/store";
import { useT } from "../lib/i18n";

const AIM_LABELS: Record<string, string> = {
  Head: "aim.head",
  Neck: "aim.neck",
  Shoulder: "aim.shoulder",
  "Upper Chest": "aim.upper_chest",
  "Lower Chest": "aim.lower_chest",
  Pelvis: "aim.pelvis",
};

const PRESETS = [
  { v: 100, name: "Head", my: 120, hb: 115 },
  { v: 90, name: "Neck", my: 180, hb: 161 },
  { v: 73, name: "Shoulder", my: 212, hb: 185 },
  { v: 50, name: "Upper Chest", my: 250, hb: 214 },
  { v: 30, name: "Lower Chest", my: 300, hb: 252 },
  { v: 0, name: "Pelvis", my: 348, hb: 288 },
];
const CUSTOM_MIN = 40;
const CUSTOM_MAX = 90;
const MARKERS = [
  { v: 1, name: "Moco" },
  { v: 3, name: "Shirou" },
  { v: 2, name: "Clu" },
  { v: 5, name: "Iris" },
  { v: 7, name: "Dreki" },
  { v: 9, name: "Phantom" },
  { v: 11, name: "Ice Wall" },
  { v: 14, name: "Dreamland" },
];
const AWM_ROWS = [
  { key: "awm_fast_switch", name: "AWM Fast Switch", desc: "features.awm_fast_desc" },
  { key: "awm_scope_boost", name: "AWM Scope Boost", desc: "features.awm_scope_desc" },
  { key: "awm_crosshair", name: "AWM FOV", desc: "features.awm_fov_desc" },
] as const;
const AWM_AIM = [
  { v: 50, label: "aim.upper_chest" },
  { v: 100, label: "aim.head" },
];

const FIG_H = 348;

const nearest = (v: number) => PRESETS.reduce((a, b) => (Math.abs(b.v - v) < Math.abs(a.v - v) ? b : a)).v;
const nameOf = (v: number) => PRESETS.find((p) => p.v === nearest(v))?.name ?? "";
const clampCustom = (v: number) => Math.max(CUSTOM_MIN, Math.min(CUSTOM_MAX, v));

function figure(v: number) {
  const p = PRESETS;
  if (v >= p[0].v) return { my: p[0].my, hb: p[0].hb };
  const last = p[p.length - 1];
  if (v <= last.v) return { my: last.my, hb: last.hb };
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i];
    const b = p[i + 1];
    if (v <= a.v && v >= b.v) {
      const t = (v - b.v) / (a.v - b.v);
      return { my: Math.round(b.my + (a.my - b.my) * t), hb: Math.round(b.hb + (a.hb - b.hb) * t) };
    }
  }
  return { my: p[0].my, hb: p[0].hb };
}
const toPct = (v: number) => ((404 - figure(v).my) / FIG_H) * 100;
function fromFrac(f: number) {
  const y = 404 - f * FIG_H;
  const p = PRESETS;
  if (y <= p[0].my) return p[0].v;
  if (y >= p[p.length - 1].my) return p[p.length - 1].v;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i];
    const b = p[i + 1];
    if (y >= a.my && y <= b.my) return Math.round(a.v + (b.v - a.v) * ((y - a.my) / (b.my - a.my)));
  }
  return p[p.length - 1].v;
}

const FIG_PATH =
  "M554 83 C569 83 579 96 579 115 C579 136 572 151 563 161 C561 167 560 171 560 177 C560 189 571 194 585 199 C603 206 619 223 621 249 L621 300 C621 330 616 351 609 361 C606 367 601 370 594 370 L514 370 C507 370 502 367 499 361 C492 351 487 330 487 300 L487 249 C489 223 505 206 523 199 C537 194 548 189 548 177 C548 171 547 167 545 161 C536 151 529 136 529 115 C529 96 539 83 554 83 Z";

const num = (n: number) => n as unknown as string;

function AwmCard() {
  const t = useT();
  const { cfg, patch } = useFeatures();
  return (
    <Frame className="feat awm-card" bg="#0e1310" border="#203026" cut={14}>
      <div className="awm-head">
        <div className="awm-head-text">
          <div className="awm-title">
            <h3>AWM</h3>
            <span className="badge badge-new">{t("feature.new")}</span>
          </div>
          <p>{t("features.awm_desc")}</p>
        </div>
        <span className="awm-weapon" style={awmSprite(105)} aria-hidden="true" />
      </div>
      {AWM_ROWS.map((r) => {
        const on = cfg[r.key] > 0;
        return (
          <div className="awm-row" key={r.key}>
            <div className="awm-row-text">
              <h4 className="awm-row-name">{r.name}</h4>
              <p>{t(r.desc)}</p>
            </div>
            <button
              type="button"
              className={`toggle${on ? " on" : ""}`}
              role="switch"
              aria-checked={on}
              aria-label={r.name}
              onClick={() => patch({ [r.key]: +!on })}
            />
          </div>
        );
      })}
      {cfg.awm_crosshair > 0 && (
        <div className="awm-sub">
          <div className="awm-seg" role="group" aria-label="AWM FOV aim point">
            {AWM_AIM.map((r) => (
              <button
                key={r.v}
                type="button"
                className={`awm-seg-btn${cfg.awm_fov_aim === r.v ? " sel" : ""}`}
                aria-pressed={cfg.awm_fov_aim === r.v}
                onClick={() => patch({ awm_fov_aim: r.v })}
              >
                {t(r.label)}
              </button>
            ))}
          </div>
        </div>
      )}
    </Frame>
  );
}

const SPRITE = { atlas: "UI_weapon_HUD", x: 150, y: 252, w: 131, h: 28, aw: 512, ah: 512 };
function awmSprite(width: number): CSSProperties {
  const k = width / SPRITE.w;
  const size = `${Math.round(SPRITE.aw * k)}px ${Math.round(SPRITE.ah * k)}px`;
  const pos = `-${Math.round(SPRITE.x * k)}px -${Math.round(SPRITE.y * k)}px`;
  const img = `url(./item-data/atlas/${SPRITE.atlas}.png)`;
  return {
    width: Math.round(SPRITE.w * k),
    height: Math.round(SPRITE.h * k),
    WebkitMaskImage: img,
    maskImage: img,
    WebkitMaskSize: size,
    maskSize: size,
    WebkitMaskPosition: pos,
    maskPosition: pos,
    WebkitMaskRepeat: "no-repeat",
    maskRepeat: "no-repeat",
  };
}

export default function Features() {
  const t = useT();
  const tr = (k: string) => t(AIM_LABELS[k] ?? k);
  const { cfg, patch } = useFeatures();
  const aimOn = cfg.aimbot > 0;
  const height = cfg.aim_height;
  const mocoOn = cfg.moco > 0;
  const bloodOn = cfg.blood_line > 0;
  const marker = cfg.marker;

  const [custom, setCustom] = useState(() => !PRESETS.some((p) => p.v === cfg.aim_height));
  const [toast, setToast] = useState("");
  const [activity, setActivity] = useState<ActivityEntry[]>(loadActivity);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const extraOn = [cfg.icewall, cfg.no_recoil, cfg.freeze_fire, cfg.freeze_scope, cfg.auto_revive, cfg.fast_revive, cfg.esp_box, cfg.esp_health, cfg.fast_switch].filter(Boolean).length;

  useEffect(() => {
    const onActivity = (event: Event) => setActivity((event as CustomEvent<ActivityEntry[]>).detail);
    window.addEventListener("tbw:activity", onActivity);
    return () => {
      window.removeEventListener("tbw:activity", onActivity);
      clearTimeout(toastTimer.current);
    };
  }, []);

  function flip(key: keyof typeof cfg, label: string) {
    const next = cfg[key] > 0 ? 0 : 1;
    patch({ [key]: next });
    const entries = pushActivity(`${label} ${next ? "enabled" : "disabled"}`);
    setActivity(entries);
    setToast(`${label} ${next ? "ON" : "OFF"}`);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 1500);
  }

  function applyRecommended() {
    patch(RECOMMENDED_LOADOUT);
    const entries = pushActivity("Recommended loadout applied");
    setActivity(entries);
    setToast("Recommended loadout applied");
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 1800);
  }

  function resetAll() {
    patch({
      aimbot: 0, aim_height: 90, moco: 0, blood_line: 0, marker: 3,
      esp_box: 0, esp_health: 0, esp_distance: 80, icewall: 0, freeze_fire: 0,
      freeze_scope: 0, auto_revive: 0, fast_revive: 0, no_recoil: 0, fast_switch: 0,
      awm_fast_switch: 0, awm_scope_boost: 0, awm_crosshair: 0,
    });
    const entries = pushActivity("All features reset");
    setActivity(entries);
    setToast("All features reset");
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 1800);
  }
  const [markerOpen, setMarkerOpen] = useState(false);
  const cur = MARKERS.find((m) => m.v === marker) ?? MARKERS[0];
  const sliderRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const lastPreset = useRef(height);
  const { my, hb } = figure(height);

  const zoneName = custom ? "Custom" : (PRESETS.find((p) => p.v === height)?.name ?? "Custom");
  const stops = custom
    ? [
        { v: CUSTOM_MAX, name: nameOf(CUSTOM_MAX) },
        { v: CUSTOM_MIN, name: nameOf(CUSTOM_MIN) },
      ]
    : PRESETS;
  const flags = [aimOn, mocoOn, bloodOn];
  const activeCount = flags.filter(Boolean).length + extraOn;
  const topPct = toPct(custom ? CUSTOM_MAX : 100);
  const botPct = toPct(custom ? CUSTOM_MIN : 0);
  const pos = toPct(height);
  const fill = ((pos - botPct) / (topPct - botPct)) * 100;

  const setHeight = (v: number) => patch({ aim_height: Math.round(v) });

  function apply(pct: number) {
    const v = Math.max(0, Math.min(100, pct));
    setHeight(custom ? clampCustom(v) : nearest(v));
  }
  function fromY(y: number) {
    const el = sliderRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    apply(fromFrac(1 - (y - r.top) / r.height));
  }
  function down(e: PointerEvent<HTMLDivElement>) {
    if (!aimOn) return;
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    fromY(e.clientY);
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    if (dragging.current) fromY(e.clientY);
  }
  function up() {
    dragging.current = false;
  }
  function setMode(c: boolean) {
    if (!aimOn || c === custom) return;
    if (c) {
      const v = nearest(lastPreset.current) === height ? lastPreset.current : height;
      setHeight(clampCustom(v));
    } else {
      lastPreset.current = height;
      setHeight(nearest(height));
    }
    setCustom(c);
  }

  return (
    <div className="features">
      <div className="feat-head-row">
        <h1 className="page-title">{t("features.title")}</h1>
        <span className="feat-count">
          {activeCount}
          {" / "}
          {flags.length + 9}
          {" "}
          {t("features.active")}
        </span>
      </div>

      <div className="feat-toolbar">
        <button type="button" className="tbw-action" onClick={applyRecommended}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m13 2-9 12h7l-2 8 9-12h-7z" /></svg>
          RECOMMENDED
        </button>
        <button type="button" className="tbw-action ghost" onClick={resetAll}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3v6h6" /><path d="M3.5 9a9 9 0 1 1 .5 7" /></svg>
          RESET
        </button>
        <span className={`tbw-live${extraOn > 0 ? " on" : ""}`}>
          <i /> {extraOn > 0 ? "LIVE" : "IDLE"}
        </span>
      </div>

      <Feature
        name={t("features.aimbot")}
        description={t("features.aimbot_desc")}
        on={aimOn}
        onToggle={() => patch({ aimbot: +!aimOn })}
      >
        <div className={`aim${custom ? " is-custom" : ""}`}>
          <div className="aim-seg" role="group" aria-label={t("features.aim_mode")}>
            <button type="button" className={`aim-seg-btn${custom ? "" : " sel"}`} aria-pressed={!custom} onClick={() => setMode(false)}>
              {t("features.presets")}
            </button>
            <button type="button" className={`aim-seg-btn${custom ? " sel" : ""}`} aria-pressed={custom} onClick={() => setMode(true)}>
              {t("features.custom")}
              <i dir="ltr">
                {CUSTOM_MIN}–{CUSTOM_MAX}%
              </i>
            </button>
          </div>
          <div className="aim-top">
            <b className="aim-pct" dir="ltr">
              {height}%
            </b>
            <span className="aim-zone">{custom ? t("features.custom") : tr(zoneName)}</span>
            <span className="aim-cap">{t("features.aim_height")}</span>
          </div>
          <div className="aim-row" style={{ "--my": num(my), "--hb": num(hb) } as CSSProperties}>
            <ul className="aim-stops">
              {stops.map((s) => (
                <li key={s.v} style={{ bottom: `${toPct(s.v)}%` }}>
                  <button
                    type="button"
                    className={`aim-stop${!custom && height === s.v ? " sel" : ""}`}
                    disabled={custom}
                    onClick={() => !custom && setHeight(s.v)}
                  >
                    <i className="pc" dir="ltr">
                      {s.v}%
                    </i>
                    <span className="nm">{tr(s.name)}</span>
                    <i className="tk" />
                  </button>
                </li>
              ))}
            </ul>
            <div
              className="aim-slider"
              ref={sliderRef}
              style={
                {
                  "--pos": `${pos}%`,
                  "--fill": `${fill}%`,
                  "--t-top": `${100 - topPct}%`,
                  "--t-bot": `${botPct}%`,
                } as CSSProperties
              }
              role="slider"
              aria-valuenow={height}
              aria-valuemin={custom ? CUSTOM_MIN : 0}
              aria-valuemax={custom ? CUSTOM_MAX : 100}
              aria-label={t("features.aim_height")}
              tabIndex={0}
              onPointerDown={down}
              onPointerMove={move}
              onPointerUp={up}
            >
              <div className="aim-track">
                <b className="aim-fill" />
              </div>
              <span className="aim-thumb" />
            </div>
            <svg className="aim-fig" viewBox="476 56 156 348" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
              <defs>
                <clipPath id="aimclip">
                  <path d={FIG_PATH} />
                </clipPath>
                <pattern id="aimhatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <line x1="0" y1="0" x2="0" y2="8" stroke="var(--ap)" strokeWidth="2.6" opacity=".55" />
                </pattern>
                <linearGradient id="aimfade" gradientUnits="userSpaceOnUse" x1="0" y1="326" x2="0" y2="371">
                  <stop offset="0" stopColor="#fff" />
                  <stop offset="1" stopColor="#fff" stopOpacity="0" />
                </linearGradient>
                <mask id="aimmask">
                  <rect x="476" y="56" width="156" height="348" fill="url(#aimfade)" />
                </mask>
                <radialGradient id="aimglow">
                  <stop offset="0" stopColor="var(--ap)" stopOpacity=".17" />
                  <stop offset=".55" stopColor="var(--ap)" stopOpacity=".06" />
                  <stop offset="1" stopColor="var(--ap)" stopOpacity="0" />
                </radialGradient>
              </defs>
              <g mask="url(#aimmask)">
                <path d={FIG_PATH} fill="#141319" stroke="#3a3747" strokeWidth="1.8" strokeLinejoin="round" />
                <g clipPath="url(#aimclip)">
                  <rect className="aim-hatch" x="476" y="84" width="156" fill="url(#aimhatch)" />
                </g>
              </g>
              <g className="aim-marker">
                <circle className="aim-glow" cx="554" cy="0" r="40" fill="url(#aimglow)" />
                <line className="aim-line" x1="484" x2="624" y1="0" y2="0" />
                <rect className="aim-box" x="542.5" y="-11.5" width="23" height="23" />
                <rect className="aim-dot" x="550" y="-4" width="8" height="8" />
              </g>
            </svg>
          </div>
          <ErrorSlot show={height >= 100} text={t("features.aim_warning")} />
        </div>
      </Feature>

      <AwmCard />

      <div className="feat-group-maker">COMBAT & VISION</div>

      <Feature
        name="ESP Box"
        description="Draws a clean box around every visible opponent, with a distance read-out."
        isNew
        on={cfg.esp_box > 0}
        onToggle={() => flip("esp_box", "ESP Box")}
      />

      <Feature
        name="ESP Health"
        description="Shows the remaining health of tagged enemies so you pick the right fight."
        on={cfg.esp_health > 0}
        onToggle={() => flip("esp_health", "ESP Health")}
      >
        <div className="opt-label">DRAW DISTANCE</div>
        <div className="range-head">
          <span className="range-lab">Enemy marker range</span>
          <b className="range-val" dir="ltr">{cfg.esp_distance}M</b>
        </div>
        <input
          className="tbw-range"
          type="range"
          min={20}
          max={150}
          step={5}
          value={cfg.esp_distance}
          onChange={(e) => patch({ esp_distance: Number(e.target.value) })}
          aria-label="ESP draw distance"
        />
        <div className="range-scale"><span>20M</span><span>85M</span><span>150M</span></div>
      </Feature>

      <Feature
        name="Ice Wall Inverted"
        description="Inverts ice wall placement so the wall covers the direction you are aiming."
        isNew
        on={cfg.icewall > 0}
        onToggle={() => flip("icewall", "Ice Wall")}
      />

      <Feature
        name="No Recoil"
        description="Keeps the crosshair stable while spraying — works with every weapon class."
        isNew
        on={cfg.no_recoil > 0}
        onToggle={() => flip("no_recoil", "No Recoil")}
      />

      <Feature
        name="Instant Fast Switch"
        description="Swaps between primary and secondary weapon without the equip delay."
        on={cfg.fast_switch > 0}
        onToggle={() => flip("fast_switch", "Fast Switch")}
      />

      <div className="feat-group-maker risk-maker">FREEZE · HIGH RISK</div>

      <Feature
        name="Freeze on Fire"
        description="Freezes opponents in place while you hold the fire button."
        risk
        on={cfg.freeze_fire > 0}
        onToggle={() => flip("freeze_fire", "Freeze on Fire")}
      />

      <Feature
        name="Freeze on Scope"
        description="Freezes only the target inside your scope — quieter than freeze on fire."
        risk
        on={cfg.freeze_scope > 0}
        onToggle={() => flip("freeze_scope", "Freeze on Scope")}
      />

      <div className="feat-group-maker">REVIVE & SUPPORT</div>

      <Feature
        name="Auto Revive"
        description="Automatically revives nearby knocked teammates the moment it is safe."
        on={cfg.auto_revive > 0}
        onToggle={() => flip("auto_revive", "Auto Revive")}
      />

      <Feature
        name="Fast Revive"
        description="Speeds up manual revival while you hold the revive button."
        on={cfg.fast_revive > 0}
        onToggle={() => flip("fast_revive", "Fast Revive")}
      />

      <Feature
        name="ESP Bloodline"
        description={t("features.blood_line_desc")}
        isNew
        on={bloodOn}
        onToggle={() => patch({ blood_line: +!bloodOn })}
      />

      <Feature name="ESP Moco" description={t("features.esp_desc")} risk on={mocoOn} onToggle={() => patch({ moco: +!mocoOn })}>
        <div className="opt-label">{t("marker.title")}</div>
        <button
          type="button"
          className={`mk-trigger${markerOpen ? " open" : ""}`}
          aria-haspopup="dialog"
          aria-expanded={markerOpen}
          onClick={() => setMarkerOpen(true)}
        >
          <span className="mk-dot" />
          <span className="mk-cur">{cur.name}</span>
          <svg className="mk-chev" viewBox="0 0 24 24" aria-hidden="true">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>
      </Feature>

      <div className="activity-card">
        <div className="activity-head">
          <span>RECENT ACTIVITY</span>
          <b>{activity.length}</b>
        </div>
        {activity.length === 0 ? (
          <p className="activity-empty">No changes yet — toggle a feature to see it here.</p>
        ) : (
          <ul className="activity-list">
            {activity.slice(0, 4).map((row) => (
              <li key={row.id}>
                <i />
                <span>{row.label}</span>
                <time>{new Date(row.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</time>
              </li>
            ))}
          </ul>
        )}
      </div>

      {toast && <div className="feat-toast" role="status">{toast}</div>}

      <Sheet open={markerOpen} onClose={() => setMarkerOpen(false)} title={t("marker.title")}>
        {MARKERS.map((m) => (
          <button
            key={m.v}
            type="button"
            className={`mk-row${m.v === marker ? " sel" : ""}`}
            onClick={() => {
              patch({ marker: m.v });
              setMarkerOpen(false);
            }}
          >
            <span className="mk-row-dot" />
            <span className="mk-row-name">{m.name}</span>
            {m.v === marker && (
              <svg className="mk-row-check" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m5 12.5 4.5 4.5L19 7.5" />
              </svg>
            )}
          </button>
        ))}
      </Sheet>
    </div>
  );
}
