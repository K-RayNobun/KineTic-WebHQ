"use client";

import { useState } from "react";
import { usePrefs } from "@/lib/prefs";
import { useMotionConfig, type MotionMode, type MotionFeatures } from "@/lib/motion-config";

/* =====================================================================
   /MOTION — le laboratoire du testeur.

   Un panneau flottant (bas droite) pour basculer :
   • le mode de présentation : Book (statique) · Motion Less · Motion Full ;
   • chaque fonctionnalité d'attention, de présentation et de bâtiment 3D,
     une à une, pour comparer le rendu avec ou sans.
   ===================================================================== */

const MODES: Array<{ id: MotionMode; fr: string; en: string; hint: string }> = [
  { id: "book", fr: "Book", en: "Book", hint: "Vue statique, tout se lit" },
  { id: "motion-less", fr: "Motion Less", en: "Motion Less", hint: "Motion design, fond épuré" },
  { id: "motion-full", fr: "Motion Full", en: "Motion Full", hint: "Motion + matériel technique" },
];

type Group = {
  title: { fr: string; en: string };
  items: Array<{ key: keyof MotionFeatures; fr: string; en: string; hint: { fr: string; en: string } }>;
};

const GROUPS: Group[] = [
  {
    title: { fr: "Orchestration de l'attention", en: "Attention orchestration" },
    items: [
      { key: "dimming", fr: "Un acteur à la fois", en: "One actor at a time", hint: { fr: "Les autres éléments s'estompent pendant l'entrée", en: "Other elements dim during the entrance" } },
      { key: "director", fr: "Pointeur du réalisateur", en: "Director's pointer", hint: { fr: "Un marqueur guide l'œil d'élément en élément", en: "A marker guides the eye from element to element" } },
      { key: "spotlight", fr: "Spotlight", en: "Spotlight", hint: { fr: "Un cône de lumière suit l'élément actif", en: "A light cone follows the active element" } },
      { key: "guided", fr: "Visite guidée", en: "Guided tour", hint: { fr: "La page se joue toute seule — bougez pour reprendre la main", en: "The page plays itself — move to take over" } },
    ],
  },
  {
    title: { fr: "Présentation", en: "Presentation" },
    items: [
      { key: "seenMemory", fr: "Mémoire des plans vus", en: "Seen-chapter memory", hint: { fr: "Un plan déjà vu se rejoue en version express", en: "A seen chapter replays in express version" } },
      { key: "depthDecor", fr: "Décor à étages", en: "Layered backdrop", hint: { fr: "Le fond technique prend de la profondeur au mouvement de la souris", en: "The technical backdrop gains depth on mouse move" } },
    ],
  },
  {
    title: { fr: "Bâtiment 3D", en: "3D building" },
    items: [
      { key: "building", fr: "Bâtiment-personnage", en: "Building as a character", hint: { fr: "Chaque plan allume l'étage concerné", en: "Each chapter lights up its floor" } },
      { key: "day", fr: "La journée du siège", en: "A day at HQ", hint: { fr: "Le soleil tourne, les équipes entrent et sortent", en: "The sun turns, teams come and go" } },
      { key: "cutaway", fr: "Coupe ouverte", en: "Open cut", hint: { fr: "Le bâtiment s'ouvre sur l'étage du plan", en: "The building opens on the chapter's floor" } },
      { key: "immersion", fr: "Transition immersive", en: "Immersive transition", hint: { fr: "La caméra plonge vers le bâtiment à chaque cut", en: "The camera dives toward the building at each cut" } },
      { key: "link", fr: "Lien UI ↔ bâtiment", en: "UI ↔ building link", hint: { fr: "Survoler une carte allume son étage ; cliquer un étage navigue", en: "Hover a card to light its floor; click a floor to navigate" } },
      { key: "pip", fr: "Fenêtre flottante", en: "Floating window", hint: { fr: "Le bâtiment dans une vignette déplaçable, double-clic = plein écran", en: "The building in a draggable widget, double-click = fullscreen" } },
    ],
  },
];

function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative h-5 w-9 shrink-0 rounded-full transition-colors duration-200 ${
        on ? "bg-accent" : "bg-white/20"
      }`}
    >
      <span
        className={`absolute top-0.5 size-4 rounded-full bg-white shadow transition-transform duration-200 ${
          on ? "translate-x-4" : "translate-x-0.5"
        }`}
      />
    </button>
  );
}

export function MotionLab() {
  const { lang } = usePrefs();
  const { mode, features, setMode, setFeature } = useMotionConfig();
  const [open, setOpen] = useState(false);
  const fr = lang === "fr";
  const activeCount = Object.values(features).filter(Boolean).length;

  return (
    <div className="fixed bottom-4 right-20 z-50 flex flex-col items-end gap-2 font-mono">
      {open && (
        <div className="w-[min(20rem,88vw)] max-h-[min(34rem,70svh)] overflow-y-auto rounded-2xl border border-white/15 bg-[#0b1120]/92 p-4 text-[#e6eaf2] shadow-2xl shadow-black/40 backdrop-blur-xl">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-accent">
              {fr ? "Laboratoire /motion" : "/motion lab"}
            </p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={fr ? "Fermer le laboratoire" : "Close the lab"}
              className="text-white/50 transition-colors hover:text-white"
            >
              <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="m5 5 10 10M15 5 5 15" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          {/* Mode de présentation */}
          <p className="mono-xs mb-1.5 text-white/45">{fr ? "Mode de présentation" : "Presentation mode"}</p>
          <div className="mb-1 grid grid-cols-3 gap-1 rounded-xl bg-white/5 p-1">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                aria-pressed={mode === m.id}
                className={`rounded-lg px-1.5 py-2 text-[9.5px] font-bold uppercase tracking-[0.08em] transition-colors ${
                  mode === m.id ? "bg-accent text-accent-ink" : "text-white/65 hover:bg-white/10 hover:text-white"
                }`}
              >
                {fr ? m.fr : m.en}
              </button>
            ))}
          </div>
          <p className="mb-3 text-[10px] leading-snug text-white/40">
            {fr ? MODES.find((m) => m.id === mode)?.hint : MODES.find((m) => m.id === mode)?.hint}
          </p>

          {/* Groupes de fonctionnalités */}
          {GROUPS.map((g) => (
            <div key={g.title.fr} className="mb-3 border-t border-white/10 pt-3">
              <p className="mono-xs mb-2 text-white/45">{fr ? g.title.fr : g.title.en}</p>
              <ul className="flex flex-col gap-2">
                {g.items.map((it) => (
                  <li key={it.key} className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold leading-tight">{fr ? it.fr : it.en}</p>
                      <p className="mt-0.5 text-[9.5px] leading-snug text-white/40">{fr ? it.hint.fr : it.hint.en}</p>
                    </div>
                    <Switch
                      on={features[it.key]}
                      onChange={(v) => setFeature(it.key, v)}
                      label={fr ? it.fr : it.en}
                    />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#0b1120]/85 px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#e6eaf2] backdrop-blur-md transition-colors hover:border-accent/70 hover:text-accent"
      >
        <span className="inline-flex gap-1" aria-hidden="true">
          <span className="mt-blinkdot size-1.5 rounded-full bg-accent" />
        </span>
        {fr ? "Labo" : "Lab"}
        {activeCount > 0 && (
          <span className="rounded-full bg-accent/20 px-1.5 py-0.5 text-[9px] text-accent">{activeCount}</span>
        )}
      </button>
    </div>
  );
}
