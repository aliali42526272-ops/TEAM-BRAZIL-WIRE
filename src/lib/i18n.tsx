import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { DICT, EN, LANGS, type Lang } from "../i18n-data";

export { LANGS };
export type { Lang };

const KEY = "tbw_lang";

function initial(): Lang {
  try {
    const v = localStorage.getItem(KEY);
    if (v && LANGS.some((l) => l.code === v)) return v as Lang;
  } catch {
    /* ignore */
  }
  return "en";
}

interface Ctx {
  lang: Lang;
  dir: string;
  setLang: (l: Lang) => void;
  t: (k: string) => string;
}

const I18nContext = createContext<Ctx | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initial);
  const dir = LANGS.find((l) => l.code === lang)!.dir;

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);

  function setLang(l: Lang) {
    setLangState(l);
    try {
      localStorage.setItem(KEY, l);
    } catch {
      /* ignore */
    }
  }

  const t = (k: string) => (lang === "en" ? undefined : DICT[lang]?.[k]) ?? EN[k] ?? k;

  return <I18nContext.Provider value={{ lang, dir, setLang, t }}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const c = useContext(I18nContext);
  if (!c) throw new Error("useI18n must be used inside <I18nProvider>");
  return c;
}

export function useT() {
  return useI18n().t;
}
