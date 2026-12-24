"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { usePrefs, PALETTE_LABELS, TYPOGRAPHY_LABELS, OPACITY_LABELS } from "@/lib/prefs";
import { CONTENT } from "@/lib/content";

/* =====================================================================
   Le dock de personnalisation — bouton flottant coin bas-droite.
   4 palettes × 4 typographies × curseur d'opacité du bâtiment,
   le tout commutable en direct et persisté dans localStorage.
   ===================================================================== */

const SWATCHES: Array<{ base: string; accent: string }> = [
  { base: "#f1f2f4", accent: "#f07d1e" }, // 1 Bureau
  { base: "#0f1522", accent: "#ffb35c" }, // 2 Bleu nuit
  { base: "#101d15", accent: "#d3a95c" }, // 3 Vert forêt
  { base: "#111113", accent: "#ffd400" }, // 4 Jaune signal
];

export function PrefsDock() {
  const { lang, palette, typography, opacity, setPalette, setTypography, setOpacity } = usePrefs();
  const c = CONTENT[lang];
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  /* Ferme le panneau au clic extérieur ou à Échap. */
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const fillPct = `${Math.round(((opacity - 0.3) / 0.7) * 100)}%`;

  return (
    <div ref={rootRef} className="prefs-dock">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={c.prefsOpen}
        title={c.prefsOpen}
        className="flex size-12 items-center justify-center rounded-full border border-line bg-surface/95 text-fog shadow-lg backdrop-blur transition-all hover:border-accent hover:text-accent"
      >
        {open ? (
          <svg viewBox="0 0 24 24" className="size-4.5" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M4 7 7 4m0 0 3 3M7 4v16m13-3-3 3m0 0-3-3m3 3V4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </button>

      {open && (
        <div
          className="prefs-panel absolute bottom-14 right-0 z-[70] w-[19rem] rounded-2xl p-5"
          role="dialog"
          aria-label={c.prefsTitle}
        >
          <p className="mono-xs text-muted">{c.prefsTitle}</p>

          {/* Palettes */}
          <p className="mt-4 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">
            {c.prefsPalette}
          </p>
          <div className="mt-2 grid grid-cols-4 gap-2">
            {SWATCHES.map((s, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setPalette(i + 1)}
                aria-pressed={palette === i + 1}
                aria-label={PALETTE_LABELS[lang][i]}
                title={PALETTE_LABELS[lang][i]}
                className="prefs-swatch flex h-12 flex-col overflow-hidden rounded-lg"
              >
                <span className="flex-1" style={{ background: s.base }} />
                <span className="h-2.5" style={{ background: s.accent }} />
              </button>
            ))}
          </div>
          <p className="mono-xs mt-1.5 text-muted">{PALETTE_LABELS[lang][palette - 1]}</p>

          {/* Typographies */}
          <p className="mt-5 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">
            {c.prefsTypography}
          </p>
          <div className="mt-2 grid grid-cols-4 gap-2">
            {TYPOGRAPHY_LABELS[lang].map((label, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setTypography(i + 1)}
                aria-pressed={typography === i + 1}
                title={label}
                className="prefs-type flex h-12 items-center justify-center rounded-lg bg-surface2 font-display text-lg font-bold text-fog"
              >
                Aa
              </button>
            ))}
          </div>
          <p className="mono-xs mt-1.5 text-muted">{TYPOGRAPHY_LABELS[lang][typography - 1]}</p>

          {/* Opacité du bâtiment */}
          <p className="mt-5 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">
            {OPACITY_LABELS[lang].title}
          </p>
          <div className="mt-3 flex items-center gap-3">
            <input
              type="range"
              min={30}
              max={100}
              step={5}
              value={Math.round(opacity * 100)}
              onChange={(e) => setOpacity(Number(e.target.value) / 100)}
              className="prefs-slider"
              style={{ "--fill": fillPct } as React.CSSProperties}
              aria-label={OPACITY_LABELS[lang].title}
              aria-valuemin={30}
              aria-valuemax={100}
              aria-valuenow={Math.round(opacity * 100)}
              aria-valuetext={`${Math.round(opacity * 100)}%`}
            />
            <span className="w-12 text-right font-mono text-xs tabnums text-fog">
              {Math.round(opacity * 100)}%
            </span>
          </div>
          <p className="mono-xs mt-1.5 text-muted">{OPACITY_LABELS[lang].hint}</p>
        </div>
      )}
    </div>
  );
}
