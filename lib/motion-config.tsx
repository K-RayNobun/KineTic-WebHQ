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
   /MOTION — laboratoire du testeur.

   Une seule source de vérité pour la page /motion :
   • le mode de présentation : book | motion-less | motion-full ;
   • les fonctionnalités activables une à une (attention, présentation,
     bâtiment 3D) pour comparer le rendu avec ou sans.

   Persisté dans localStorage ("kind-motion-lab").
   ===================================================================== */

export type MotionMode = "book" | "motion-less" | "motion-full";

export type MotionFeatures = {
  /* Axe 2 — orchestration de l'attention */
  dimming: boolean; // un seul acteur à la fois
  director: boolean; // pointeur du réalisateur
  spotlight: boolean; // cône de lumière sur l'élément actif
  guided: boolean; // visite guidée (lecture automatique)
  /* Axe 3 — présentation */
  seenMemory: boolean; // plans déjà vus → version express
  depthDecor: boolean; // décor de fond à étages (parallaxe souris)
  /* Axe 4 — bâtiment 3D */
  building: boolean; // bâtiment-personnage : chaque plan allume son étage
  day: boolean; // la journée du siège (soleil, arrivées, départs)
  cutaway: boolean; // coupe ouverte sur l'étage du plan
  immersion: boolean; // transition par plongée dans le bâtiment
  link: boolean; // lien UI ↔ bâtiment (survol / clic d'étage)
  pip: boolean; // fenêtre 3D flottante (draggable, plein écran)
};

export const FEATURE_KEYS = [
  "dimming",
  "director",
  "spotlight",
  "guided",
  "seenMemory",
  "depthDecor",
  "building",
  "day",
  "cutaway",
  "immersion",
  "link",
  "pip",
] as const satisfies readonly (keyof MotionFeatures)[];

const DEFAULT_FEATURES: MotionFeatures = {
  dimming: false,
  director: false,
  spotlight: false,
  guided: false,
  seenMemory: false,
  depthDecor: false,
  building: false,
  day: false,
  cutaway: false,
  immersion: false,
  link: false,
  pip: false,
};

const STORAGE_KEY = "kind-motion-lab";

type Stored = { mode: MotionMode; features: Partial<MotionFeatures> } | null;

type MotionConfigValue = {
  mode: MotionMode;
  features: MotionFeatures;
  any3D: boolean;
  setMode: (m: MotionMode) => void;
  setFeature: (k: keyof MotionFeatures, v: boolean) => void;
  toggleFeature: (k: keyof MotionFeatures) => void;
};

const MotionConfigContext = createContext<MotionConfigValue | null>(null);

function readStored(): Stored {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Stored) : null;
  } catch {
    return null;
  }
}

function persist(mode: MotionMode, features: MotionFeatures) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ mode, features }));
  } catch {
    /* stockage indisponible */
  }
}

export function MotionConfigProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<MotionMode>("motion-full");
  const [features, setFeatures] = useState<MotionFeatures>(DEFAULT_FEATURES);

  useEffect(() => {
    const stored = readStored();
    if (!stored) return;
    if (stored.mode === "book" || stored.mode === "motion-less" || stored.mode === "motion-full") {
      setModeState(stored.mode);
    }
    setFeatures((f) => {
      const next = { ...f };
      for (const k of FEATURE_KEYS) {
        if (typeof stored.features?.[k] === "boolean") next[k] = stored.features[k] as boolean;
      }
      return next;
    });
  }, []);

  const setMode = useCallback((m: MotionMode) => {
    setModeState(m);
    setFeatures((f) => {
      persist(m, f);
      return f;
    });
  }, []);

  const setFeature = useCallback((k: keyof MotionFeatures, v: boolean) => {
    setFeatures((f) => {
      const next = { ...f, [k]: v };
      setModeState((m) => {
        persist(m, next);
        return m;
      });
      return next;
    });
  }, []);

  const any3D =
    features.building || features.day || features.cutaway || features.immersion || features.link || features.pip;

  const value = useMemo<MotionConfigValue>(
    () => ({
      mode,
      features,
      any3D,
      setMode,
      setFeature,
      toggleFeature: (k) => setFeature(k, !features[k]),
    }),
    [mode, features, any3D, setMode, setFeature]
  );

  return <MotionConfigContext.Provider value={value}>{children}</MotionConfigContext.Provider>;
}

export function useMotionConfig(): MotionConfigValue {
  const ctx = useContext(MotionConfigContext);
  if (!ctx) throw new Error("useMotionConfig must be used within MotionConfigProvider");
  return ctx;
}
