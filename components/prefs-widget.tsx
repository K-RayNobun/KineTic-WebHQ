"use client";

import { useState } from "react";
import { usePrefs, PALETTE_LABELS, TYPOGRAPHY_LABELS } from "@/lib/prefs";
import { CONTENT } from "@/lib/content";

/* =====================================================================
   Le widget de personnalisation : 4 palettes × 4 typographies,
   commutables en direct. Persisté dans localStorage.
   ===================================================================== */

const SWATCHES: Array<{ base: string; accent: string }> = [
  { base: "#f1f2f4", accent: "#f07d1e" }, // 1 Bureau
  { base: "#191b1f", accent: "#ffb43e" }, // 2 Lampe de nuit
  { base: "#f4f0e9", accent: "#e08a1e" }, // 3 Papier chaud
  { base: "#1a1c22", accent: "#ffd166" }, // 4 Acier
];

export function PrefsWidget({ onNavigate }: { onNavigate?: () => void }) {
  const { lang, palette, typography, setPalette, setTypography } = usePrefs();
  const c = CONTENT[lang];
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v);
          onNavigate?.();
        }}
        aria-expanded={open}
        aria-label={c.prefsOpen}
        title={c.prefsOpen}
        className="flex size-10 items-center justify-center border border-line bg-surface text-fog transition-colors hover:border-accent hover:text-accent"
      >
        <svg viewBox="0 0 24 24" className="size-4.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M4 7 7 4m0 0 3 3M7 4v16m13-3-3 3m0 0-3-3m3 3V4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <div
          className="prefs-panel absolute right-0 top-12 z-50 w-72 rounded-2xl p-5"
          role="dialog"
          aria-label={c.prefsTitle}
        >
          <p className="mono-xs text-muted">{c.prefsTitle}</p>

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
        </div>
      )}
    </div>
  );
}
