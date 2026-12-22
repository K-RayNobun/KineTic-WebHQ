"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Hero3D } from "@/components/hero-3d";
import { drive, easeOutCubic, range } from "@/lib/scroll-engine";

/*
 * Le stage d'ouverture — 420svh épinglés.
 * Le moment : « le scroll recule la caméra du nœud de chrome, la
 * scène s'ouvre, la barre des chiffres monte. »
 * Fenêtres de progression :
 *   0.00–0.10  rien ne bouge — on lit, la scène tourne doucement
 *   0.06–0.55  la caméra recule et s'abaisse (dans Hero3D)
 *   0.42–0.60  le sous-titre se retire, le compteur d'ouverture entre
 *   0.50–0.80  la barre des chiffres monte, les compteurs défilent
 *   0.82–1.00  l'ensemble se soulève, le tableau laisse la place
 */

const STATS = [
  { value: 6, suffix: "", label: "démos complètes à cliquer" },
  { value: 4, suffix: "", label: "pages par site démo" },
  { value: 2, suffix: "", label: "thèmes — graphite ou argent" },
  { value: 48, suffix: "h", label: "pour recevoir un devis" },
];

export function HomeStage() {
  const stageRef = useRef<HTMLElement>(null);
  const subRef = useRef<HTMLParagraphElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const statNumsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const readCamRef = useRef<HTMLSpanElement>(null);
  const readAzRef = useRef<HTMLSpanElement>(null);
  const readTxRef = useRef<HTMLSpanElement>(null);
  const liftRef = useRef<HTMLDivElement>(null);
  const progress = useRef(0);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const sub = subRef.current;
    const stats = statsRef.current;
    const nums = statNumsRef.current;
    const readCam = readCamRef.current;
    const readAz = readAzRef.current;
    const readTx = readTxRef.current;
    const lift = liftRef.current;

    // 0.42–0.60 le sous-titre se retire
    // 0.50–0.80 les chiffres montent et défilent
    // 0.82–1.00 tout se soulève
    return drive(stage, (p) => {
      progress.current = p;

      if (sub) {
        const out = easeOutCubic(range(p, 0.42, 0.6));
        sub.style.opacity = String(1 - out);
        sub.style.transform = `translate3d(0, ${out * -14}px, 0)`;
      }

      if (stats) {
        const inStats = easeOutCubic(range(p, 0.5, 0.72));
        stats.style.opacity = String(inStats);
        stats.style.transform = `translate3d(0, ${(1 - inStats) * 36}px, 0)`;
        nums.forEach((el, i) => {
          if (!el) return;
          const k = easeOutCubic(range(p, 0.55 + i * 0.04, 0.78 + i * 0.04));
          el.textContent = String(Math.round(STATS[i].value * k));
        });
      }

      if (lift) {
        const up = easeOutCubic(range(p, 0.82, 1));
        lift.style.transform = `translate3d(0, ${-up * 4}vh, 0)`;
        lift.style.opacity = String(1 - up * 0.25);
      }

      /* Readouts — la caméra, l'azimut, la position. Texture d'instrument. */
      if (readCam)
        readCam.textContent = `${(9.2 + easeOutCubic(range(p, 0.06, 0.55)) * 5.6).toFixed(1)} M`;
      if (readAz)
        readAz.textContent = `${String(
          Math.round(20 + easeOutCubic(range(p, 0.06, 0.55)) * 196),
        ).padStart(3, "0")}°`;
      if (readTx)
        readTx.textContent = `${String(Math.round(p * 100)).padStart(3, "0")}%`;
    });
  }, []);

  return (
    <section
      ref={stageRef}
      id="ouverture"
      className="stage relative"
      style={{ height: "420svh" }}
      aria-labelledby="ouverture-titre"
    >
      <div className="stage__pin">
        <div ref={liftRef} className="absolute inset-0 will-change-transform">
          <Hero3D className="absolute inset-0 h-full w-full opacity-40 sm:opacity-90 lg:opacity-100" progress={progress} />
          <div className="bg-grid absolute inset-0 opacity-60" aria-hidden="true" />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to top, color-mix(in srgb, var(--c-base) 92%, transparent) 0%, color-mix(in srgb, var(--c-base) 45%, transparent) 34%, transparent 58%), radial-gradient(130% 95% at 24% 82%, transparent 42%, var(--c-base) 94%)",
            }}
            aria-hidden="true"
          />

          {/* Readouts — coin haut droit */}
          <div
            className="hud absolute right-4 top-20 hidden text-right sm:right-6 lg:right-8 lg:block"
            aria-hidden="true"
          >
            <p className="mono-xs">DOUALA · 04.03°N 09.70°E</p>
            <p className="mono-xs mt-2">
              CAM <span ref={readCamRef} className="text-fog tabnums">9.2 M</span>
            </p>
            <p className="mono-xs mt-1">
              AZ <span ref={readAzRef} className="text-fog tabnums">020°</span>
            </p>
            <p className="mono-xs mt-1">
              TX <span ref={readTxRef} className="text-accent tabnums">000%</span>
            </p>
          </div>

          {/* Contenu ancré en bas à gauche */}
          <div className="absolute inset-x-0 bottom-0">
            <div className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8">
              <p className="animate-fade-up inline-flex items-center gap-3 rounded-full border border-line bg-surface/80 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.22em] text-muted backdrop-blur-sm">
                <span className="size-1.5 animate-pulse-dot rounded-full bg-accent" />
                Atelier web · Douala, Cameroun
              </p>
              <h1
                id="ouverture-titre"
                className="animate-fade-up mt-6 max-w-3xl font-display text-[2.7rem] font-extrabold leading-[0.95] tracking-[-0.03em] [animation-delay:120ms] sm:text-6xl lg:text-[5.4rem]"
              >
                Cliquez avant
                <br />
                de <span className="metal-text">payer</span>.
              </h1>
              <p
                ref={subRef}
                className="animate-fade-up mt-6 max-w-xl text-base leading-relaxed text-muted [animation-delay:240ms] sm:text-lg"
              >
                Six sites de démonstration complets — boutique, studio, cabinet —
                à ouvrir, filtrer, remplir. Votre site suivra la même filière :
                diagnostic, construction, mise en ligne en deux semaines.
              </p>
              <div className="animate-fade-up mt-8 flex flex-col gap-3 [animation-delay:360ms] sm:flex-row">
                <Link
                  href="/portfolio"
                  className="group inline-flex items-center justify-center gap-2 rounded-full bg-accent px-8 py-4 font-mono text-sm font-semibold uppercase tracking-[0.12em] text-accent-ink transition-transform hover:-translate-y-0.5"
                >
                  Tester les démos
                  <svg viewBox="0 0 20 20" className="size-4 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                    <path d="M4 10h12M11 5l5 5-5 5" />
                  </svg>
                </Link>
                <a
                  href="#methode"
                  className="inline-flex items-center justify-center rounded-full border border-line bg-surface/80 px-8 py-4 font-mono text-sm font-semibold uppercase tracking-[0.12em] text-fog backdrop-blur-sm transition-colors hover:border-accent"
                >
                  Comment on travaille
                </a>
              </div>

              {/* Barre des chiffres — monte entre 0.50 et 0.80 */}
              <div
                ref={statsRef}
                className="stats-enter mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line will-change-transform md:grid-cols-4"
              >
                {STATS.map((stat, i) => (
                  <div key={stat.label} className="bg-surface/95 px-6 py-5 backdrop-blur-sm">
                    <p className="font-display text-3xl font-extrabold text-accent">
                      <span
                        ref={(el) => {
                          statNumsRef.current[i] = el;
                        }}
                      >
                        0
                      </span>
                      {stat.suffix}
                    </p>
                    <p className="mt-1 font-mono text-[11px] leading-snug uppercase tracking-[0.1em] text-muted">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
