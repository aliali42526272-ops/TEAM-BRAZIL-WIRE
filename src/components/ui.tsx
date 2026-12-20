import { useEffect, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useT } from "../lib/i18n";

export function Frame({
  children,
  className = "",
  border,
  bg,
  cut,
  style,
}: {
  children?: ReactNode;
  className?: string;
  border?: string;
  bg?: string;
  cut?: number;
  style?: CSSProperties;
}) {
  const s: Record<string, string | number | undefined> = { ...(style as object) };
  if (border) s["--frame-line"] = border;
  if (bg) s["--frame-bg"] = bg;
  if (cut != null) s["--cut"] = `${cut}px`;
  return (
    <div className={`frame cut ${className}`} style={s as CSSProperties}>
      {children}
    </div>
  );
}

export function useModalLock(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", h);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", h);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);
}

export function Sheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  useModalLock(open, onClose);
  return createPortal(
    <div className={`sheet-root${open ? " open" : ""}`} role="dialog" aria-modal="true" aria-label={title}>
      <div className="sheet-backdrop" onClick={onClose} />
      <div className="sheet">
        <span className="sheet-grip" />
        <div className="sheet-title">{title}</div>
        <div className="sheet-body">{children}</div>
      </div>
    </div>,
    document.body,
  );
}

export function ErrorSlot({ show, text, dismissing = false }: { show: boolean; text: string; dismissing?: boolean }) {
  return (
    <div className={`error-slot${show && !dismissing ? " visible" : ""}${dismissing ? " dismissing" : ""}`}>
      <div className="error-inner">
        <Frame className="form-error" border="rgba(239, 68, 68, .25)" bg="rgba(239, 68, 68, .08)" cut={8}>
          <svg className="err-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
          </svg>
          <span className="err-text">{text || " "}</span>
        </Frame>
      </div>
    </div>
  );
}

export function Feature({
  name,
  description,
  risk,
  isNew,
  on,
  onToggle,
  children,
}: {
  name: string;
  description: string;
  risk?: boolean | string;
  isNew?: boolean;
  on: boolean;
  onToggle: () => void;
  children?: ReactNode;
}) {
  const t = useT();
  const riskLabel = risk === true ? t("feature.risk") : risk || null;
  return (
    <Frame className={`feat${on ? " is-on" : ""}`} bg="#0e1310" border="#203026" cut={14}>
      <div className="feat-main">
        <div className="feat-text">
          <div className="feat-title">
            <h3>{name}</h3>
            {riskLabel && <span className="badge badge-risk">{riskLabel}</span>}
            {isNew && <span className="badge badge-new">{t("feature.new")}</span>}
          </div>
          <p>{description}</p>
        </div>
        <button type="button" className={`toggle${on ? " on" : ""}`} role="switch" aria-checked={on} aria-label={name} onClick={onToggle} />
      </div>
      {children != null && (
        <div className={`feat-opts${on ? "" : " inert"}`}>
          {!on && (
            <div className="opt-label">
              <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
                <rect x="5" y="11" width="14" height="9" rx="1" />
                <path d="M8 11V8a4 4 0 0 1 8 0v3" />
              </svg>
              {t("feature.turn_on_change")}
            </div>
          )}
          {children}
        </div>
      )}
    </Frame>
  );
}
