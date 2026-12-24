"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

/* =====================================================================
   KIND — préférences du visiteur.

   Une seule source de vérité pour :
   • la langue     (fr | en)
   • la palette    (1..4) — data-palette sur <html>
   • la typographie (1..4) — data-typography sur <html>

   Persistées dans localStorage ("kind-prefs"), restaurées avant
   peinture par le script d'amorçage du layout.
   ===================================================================== */

export type Lang = "fr" | "en";

/* Partagé avec la scène 3D : lu à chaque image, sans re-render.
   Amoré avant la première peinture par le script du layout. */
export const maquetteOpacity = { value: 0.75 };

const clampOpacity = (v: unknown) =>
  typeof v === "number" && v >= 0.3 && v <= 1 ? v : 0.75;

type Prefs = {
  lang: Lang;
  palette: number;
  typography: number;
  opacity: number;
};

type PrefsContextValue = Prefs & {
  setLang: (l: Lang) => void;
  setPalette: (p: number) => void;
  setTypography: (t: number) => void;
  setOpacity: (o: number) => void;
};

const PrefsContext = createContext<PrefsContextValue | null>(null);

const DEFAULTS: Prefs = { lang: "fr", palette: 1, typography: 1, opacity: 0.75 };

function readStored(): Prefs {
  try {
    const raw = localStorage.getItem("kind-prefs");
    if (!raw) return DEFAULTS;
    const p = JSON.parse(raw) as Partial<Prefs>;
    return {
      lang: p.lang === "en" ? "en" : "fr",
      palette: typeof p.palette === "number" && p.palette >= 1 && p.palette <= 4 ? p.palette : 1,
      typography:
        typeof p.typography === "number" && p.typography >= 1 && p.typography <= 4 ? p.typography : 1,
      opacity: clampOpacity(p.opacity),
    };
  } catch {
    return DEFAULTS;
  }
}

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<Prefs>(DEFAULTS);

  /* Lecture au montage uniquement (le script d'amorçage a déjà posé
     les attributs : aucun flash, aucune divergence visible). */
  useEffect(() => {
    const stored = readStored();
    setPrefs(stored);
    maquetteOpacity.value = stored.opacity;
  }, []);

  /* Toute modification : état + attributs <html> + persistance. */
  const apply = useCallback((next: Prefs) => {
    const root = document.documentElement;
    root.setAttribute("data-palette", String(next.palette));
    root.setAttribute("data-typography", String(next.typography));
    root.setAttribute("lang", next.lang);
    maquetteOpacity.value = next.opacity;
    try {
      localStorage.setItem("kind-prefs", JSON.stringify(next));
    } catch {
      /* stockage indisponible : on continue en mémoire */
    }
  }, []);

  const value = useMemo<PrefsContextValue>(
    () => ({
      ...prefs,
      setLang: (lang) => {
        setPrefs((p) => {
          const next = { ...p, lang };
          apply(next);
          return next;
        });
      },
      setPalette: (palette) => {
        setPrefs((p) => {
          const next = { ...p, palette };
          apply(next);
          return next;
        });
      },
      setTypography: (typography) => {
        setPrefs((p) => {
          const next = { ...p, typography };
          apply(next);
          return next;
        });
      },
      setOpacity: (opacity) => {
        setPrefs((p) => {
          const next = { ...p, opacity: clampOpacity(opacity) };
          apply(next);
          return next;
        });
      },
    }),
    [prefs, apply]
  );

  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}

export function usePrefs(): PrefsContextValue {
  const ctx = useContext(PrefsContext);
  if (!ctx) throw new Error("usePrefs must be used within PrefsProvider");
  return ctx;
}

/* ---------- Libellés du widget, bilingues ---------- */

export const PALETTE_LABELS: Record<Lang, string[]> = {
  fr: ["Bureau", "Bleu nuit", "Vert forêt", "Jaune signal"],
  en: ["Office", "Midnight blue", "Forest green", "Signal yellow"],
};

export const TYPOGRAPHY_LABELS: Record<Lang, string[]> = {
  fr: ["Orbite", "Syne", "Chrome", "Signal"],
  en: ["Orbit", "Syne", "Chrome", "Signal"],
};

export const TYPOGRAPHY_SAMPLES = ["Aa", "Aa", "Aa", "Aa"];

/* Libellés du curseur d'opacité du bâtiment. */
export const OPACITY_LABELS = {
  fr: { title: "Bâtiment — opacité", hint: "Plus le curseur est haut, plus le siège est opaque" },
  en: { title: "Building — opacity", hint: "The higher, the more solid the headquarters" },
} as const;
