import { createContext, useContext, useState, type ReactNode } from "react";
import { loadFeatures, saveFeatures, type Features } from "./store";

interface Ctx {
  cfg: Features;
  loaded: boolean;
  patch: (p: Partial<Features>) => void;
  save: (p?: Partial<Features>) => Promise<void>;
}

const FeaturesContext = createContext<Ctx | null>(null);

export function FeaturesProvider({ children }: { children: ReactNode }) {
  const [cfg, setCfg] = useState<Features>(loadFeatures);

  function patch(p: Partial<Features>) {
    setCfg((prev) => {
      const next = { ...prev, ...p };
      saveFeatures(next);
      return next;
    });
  }

  async function save(p: Partial<Features> = {}) {
    patch(p);
  }

  return <FeaturesContext.Provider value={{ cfg, loaded: true, patch, save }}>{children}</FeaturesContext.Provider>;
}

export function useFeatures() {
  const c = useContext(FeaturesContext);
  if (!c) throw new Error("useFeatures must be used inside <FeaturesProvider>");
  return c;
}
