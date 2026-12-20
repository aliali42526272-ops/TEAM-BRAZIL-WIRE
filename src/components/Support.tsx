import { useEffect, useRef, useState } from "react";
import { Sheet } from "./ui";
import { WHATSAPP_URL, YOUTUBE_URL } from "../lib/store";

export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.05-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.01-1.04 2.46s1.06 2.86 1.21 3.06c.15.2 2.09 3.2 5.07 4.49.71.3 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.69.25-1.28.17-1.41-.07-.12-.27-.2-.57-.35ZM12.05 21.8h-.02a9.78 9.78 0 0 1-4.98-1.36l-.36-.22-3.7.97.99-3.61-.23-.37a9.77 9.77 0 0 1-1.5-5.21c0-5.4 4.4-9.79 9.8-9.79a9.73 9.73 0 0 1 6.93 2.87 9.73 9.73 0 0 1 2.87 6.93c0 5.4-4.4 9.79-9.8 9.79Zm8.34-18.13A11.72 11.72 0 0 0 12.05.24C5.58.24.33 5.49.33 11.95c0 2.07.54 4.08 1.57 5.86L.24 23.76l6.09-1.6a11.7 11.7 0 0 0 5.71 1.46h.01c6.46 0 11.72-5.25 11.72-11.71 0-3.13-1.22-6.07-3.38-8.24Z" />
    </svg>
  );
}

export function YouTubeIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.3 31.3 0 0 0 0 12a31.3 31.3 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.3 31.3 0 0 0 24 12a31.3 31.3 0 0 0-.5-5.8ZM9.6 15.6V8.4L15.8 12l-6.2 3.6Z" />
    </svg>
  );
}

const FAQ = [
  {
    q: "How do I activate my key?",
    a: "Open the panel home, copy your product key, install HappProxy, then import the configuration. The key activates automatically once the profile loads.",
  },
  {
    q: "My key is blocked, what now?",
    a: "Blocked keys are usually device locked or shared with another person. Send your key to the support channel and the team will check the record for you.",
  },
  {
    q: "Which features are safe to use?",
    a: "Features marked RISK can increase detection. Start with one feature at a time, test in a lobby, and avoid extreme aim values.",
  },
  {
    q: "Updates and new features",
    a: "New builds and tutorials are posted on the WhatsApp channel first, and on the YouTube channel with video setup guides.",
  },
];

export function SupportLinks({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="support-links">
      <a
        className="support-link wa"
        href={WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onNavigate}
      >
        <span className="support-link-icon">
          <WhatsAppIcon />
        </span>
        <span className="support-link-text">
          <b>WhatsApp channel</b>
          <small>Updates, restocks &amp; live support</small>
        </span>
        <span className="support-link-go">↗</span>
      </a>
      <a
        className="support-link yt"
        href={YOUTUBE_URL}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onNavigate}
      >
        <span className="support-link-icon">
          <YouTubeIcon />
        </span>
        <span className="support-link-text">
          <b>YouTube support</b>
          <small>Setup tutorials &amp; feature demos</small>
        </span>
        <span className="support-link-go">↗</span>
      </a>
    </div>
  );
}

export function SupportSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [copied, setCopied] = useState<"wa" | "yt" | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy(target: "wa" | "yt") {
    const url = target === "wa" ? WHATSAPP_URL : YOUTUBE_URL;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(target);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(null), 1700);
    } catch {
      /* clipboard unavailable */
    }
  }

  return (
    <Sheet open={open} onClose={onClose} title="SUPPORT CENTER">
      <div className="support-hero">
        <span className="support-badge">● TEAM BRAZIL • ONLINE</span>
        <h2>قناة الدعم الرسمية</h2>
        <p>تابع القنوات الرسمية لأي مشكلة في التفعيل، تحديثات النسخة الجديدة، وشرح المزايا بالفيديو.</p>
      </div>

      <SupportLinks onNavigate={onClose} />

      <div className="support-copy-row">
        <button type="button" className="support-copy cut" onClick={() => copy("wa")}>
          {copied === "wa" ? "WhatsApp link copied ✓" : "Copy WhatsApp link"}
        </button>
        <button type="button" className="support-copy cut" onClick={() => copy("yt")}>
          {copied === "yt" ? "YouTube link copied ✓" : "Copy YouTube link"}
        </button>
      </div>

      <div className="support-note">
        <b>⚠ Never share your product key</b>
        <span>The team will never ask for your key in DM. Support is public, through the channels above.</span>
      </div>

      <div className="support-faq">
        <span className="opt-label">QUICK FAQ</span>
        {FAQ.map((item) => (
          <details key={item.q} className="faq-item">
            <summary>{item.q}<i>+</i></summary>
            <p>{item.a}</p>
          </details>
        ))}
      </div>

      <div className="support-foot">Replies usually within 1–6 hours · TEAM BRAZIL WIRE</div>
    </Sheet>
  );
}

export function SupportFab({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="support-fab" onClick={onClick} aria-label="Open support center">
      <span className="support-fab-ring" />
      <WhatsAppIcon className="support-fab-ic" />
    </button>
  );
}
