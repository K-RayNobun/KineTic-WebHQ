"use client";

import type { CSSProperties } from "react";
import { usePrefs } from "@/lib/prefs";

/* =====================================================================
   Le kit d'affiche — les briques visuelles de la page d'accueil,
   réutilisées par les pages intérieures (services, départements).
   Chapitrage, mots masqués, bandeau défilant, numéro fantôme.
   ===================================================================== */

/* Délai d'entrée échelonné. */
export const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/** Barre de chapitre : numéro, horloge/kicker, filet bas. */
export function ChapterBar({
  num,
  total,
  kicker,
  light = false,
}: {
  num: string;
  total: string;
  kicker: string;
  light?: boolean;
}) {
  return (
    <div
      className={`flex items-start justify-between gap-6 border-b pb-4 ${
        light ? "border-white/15" : "border-fog/15"
      }`}
    >
      <p className="mono-xs font-semibold text-accent">
        <span className={light ? "text-white/35" : "text-fog/35"}>
          {num} / {total}
        </span>
        <span className="mx-2">·</span>
        {kicker}
      </p>
    </div>
  );
}

/** Titres découpés mot à mot.
 *  `io` : déclenché à l'arrivée dans le viewport (pages qui
 *  défilent) ; sinon au montage (premier écran). */
export function Words({
  text,
  base = 80,
  step = 45,
  className = "",
  io = false,
}: {
  text: string;
  base?: number;
  step?: number;
  className?: string;
  io?: boolean;
}) {
  if (io) {
    return (
      <span className={`io-words ${className}`}>
        {text.split(" ").map((w, i) => (
          <span key={`${w}-${i}`} className="ch-word" style={{ marginRight: "0.24em" }}>
            <span style={d(base + i * step)}>{w}</span>
          </span>
        ))}
      </span>
    );
  }
  return (
    <span className={className}>
      {text.split(" ").map((w, i) => (
        <span key={`${w}-${i}`} className="ch-word" style={{ marginRight: "0.24em" }}>
          <span style={d(base + i * step)}>{w}</span>
        </span>
      ))}
    </span>
  );
}

/** Bandeau défilant. */
export function Marquee({
  light = false,
  items,
}: {
  light?: boolean;
  items?: string[];
}) {
  const { lang } = usePrefs();
  const row =
    (items ??
      (lang === "fr"
        ? ["Sites sur mesure", "Contenu chaque semaine", "Réseaux animés", "Diagnostic gratuit", "Douala · Cameroun"]
        : ["Custom websites", "Weekly content", "Social media", "Free diagnostic", "Douala · Cameroon"])
    ).join("   ·   ");
  return (
    <div
      className={`ch-marquee overflow-hidden whitespace-nowrap ${
        light ? "text-white/60" : "text-muted"
      }`}
      aria-hidden="true"
    >
      <div className="animate-marquee inline-flex w-max font-mono text-[10px] uppercase tracking-[0.22em]">
        {/* Deux spans strictement identiques : le séparateur final
            fait partie du rythme — la boucle est parfaitement
            régulière, sans sur-largeur au raccord. */}
        <span>{row}   ·   </span>
        <span>{row}   ·   </span>
      </div>
    </div>
  );
}

/** Grand numéro / mot de fond. */
export function GhostNum({
  children,
  style,
  className = "",
  light = false,
  faint = false,
}: {
  children: string;
  style?: CSSProperties;
  className?: string;
  light?: boolean;
  faint?: boolean;
}) {
  const cls = [
    "giant-num",
    light ? "giant-num--light" : "",
    faint ? (light ? "giant-num--faint" : "giant-num--faint") : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <div className={cls} style={style} aria-hidden="true">
      {children}
    </div>
  );
}
