"use client";

import { useEffect, useRef } from "react";
import { drive, easeOutCubic, range, clamp } from "@/lib/scroll-engine";

/*
 * Le chemin des quatre semaines — 380svh épinglés.
 * Le tracé s'encre au fil du scroll, un curseur chevauche la ligne,
 * le compteur de jours avance. Fenêtres : 0.06–0.92.
 */

const STEPS = [
  {
    label: "Semaine 1",
    title: "Mise en ligne",
    body: "Diagnostic, construction, publication. L'adresse existe le vendredi, elle tourne sur un téléphone d'entrée de gamme.",
    days: 7,
  },
  {
    label: "Semaine 2",
    title: "Contenu",
    body: "Première vague de photos et de textes. Les prix affichés sont les vôtres, en FCFA, à jour.",
    days: 14,
  },
  {
    label: "Semaine 3",
    title: "Réseaux",
    body: "Les comptes publient et répondent le jour même. Le calendrier du mois est validé avec vous.",
    days: 21,
  },
  {
    label: "Chaque mois",
    title: "Croissance",
    body: "Maintenance, nouveautés, contenus. Le mois d'après est déjà préparé — c'est écrit dans le contrat.",
    days: 30,
  },
];

/* Quatre jambes, dessinées l'une après l'autre. */
const LEGS = [
  "M 60 430 C 220 430, 300 320, 380 320",
  "M 380 320 C 470 320, 520 240, 610 240",
  "M 610 240 C 700 240, 760 170, 860 170",
  "M 860 170 C 950 170, 1030 120, 1140 110",
];

export function RouteStage() {
  const stageRef = useRef<HTMLElement>(null);
  const legsRef = useRef<(SVGPathElement | null)[]>([]);
  const ghostRef = useRef<SVGGElement>(null);
  const riderRef = useRef<SVGGElement>(null);
  const daysRef = useRef<HTMLSpanElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const bodyRef = useRef<HTMLParagraphElement>(null);
  const barsRef = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const legs = legsRef.current.filter(Boolean) as SVGPathElement[];
    const rider = riderRef.current;
    const days = daysRef.current;
    const label = labelRef.current;
    const title = titleRef.current;
    const body = bodyRef.current;
    const bars = barsRef.current.filter(Boolean) as HTMLSpanElement[];
    let current = -1;

    const WINDOW: [number, number] = [0.06, 0.92];

    return drive(stage, (p) => {
      const u = range(p, WINDOW[0], WINDOW[1]) * legs.length;
      const active = clamp(Math.floor(u), 0, legs.length - 1);

      legs.forEach((path, i) => {
        const k = easeOutCubic(clamp(u - i, 0, 1));
        path.style.strokeDashoffset = String(1 - k);
        if (i === active && rider) {
          const pt = path.getPointAtLength(path.getTotalLength() * k);
          rider.setAttribute("transform", `translate(${pt.x} ${pt.y})`);
        }
      });

      if (days)
        days.textContent = `J+${String(
          Math.round(easeOutCubic(clamp(u / legs.length, 0, 1)) * 30),
        ).padStart(2, "0")}`;

      bars.forEach((b, i) => {
        b.style.transform = `scaleX(${clamp(u - i, 0, 1)})`;
      });

      if (active !== current) {
        current = active;
        if (label) label.textContent = STEPS[active].label;
        if (title) title.textContent = STEPS[active].title;
        if (body) body.textContent = STEPS[active].body;
      }
    });
  }, []);

  return (
    <section
      ref={stageRef}
      id="rythme"
      className="stage relative border-y border-line bg-surface/40"
      style={{ height: "380svh" }}
      aria-labelledby="rythme-titre"
    >
      <div className="stage__pin">
        <div className="mx-auto flex h-full max-w-7xl flex-col px-4 pb-4 pt-20 sm:px-6 sm:pt-24 lg:px-8">
          <div className="flex items-start justify-between">
            <div>
              <p className="mono-xs text-accent">Le rythme — écrit dans le contrat</p>
              <h2 id="rythme-titre" className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
                Les quatre premières semaines
              </h2>
            </div>
            <p className="mono-xs hidden text-right text-muted sm:block" aria-hidden="true">
              DÉLAI ÉCOULÉ <span ref={daysRef} className="text-fog tabnums">J+00</span>
            </p>
          </div>

          {/* La carte du parcours */}
          <div className="relative mt-4 h-[36svh] md:mt-6 md:h-auto md:flex-1">
            <svg
              viewBox="0 0 1200 600"
              className="h-full w-full"
              role="img"
              aria-label="Le parcours des quatre premières semaines, dessiné en quatre jambes."
              preserveAspectRatio="xMidYMid meet"
            >
              <g ref={ghostRef} fill="none" stroke="var(--c-fog)" strokeOpacity="0.1" strokeWidth="1.5" strokeDasharray="3 6">
                {LEGS.map((d) => (
                  <path key={d} d={d} />
                ))}
              </g>
              <g fill="var(--c-fog)" fillOpacity="0.25">
                {[
                  [380, 320],
                  [610, 240],
                  [860, 170],
                  [1140, 110],
                ].map(([x, y]) => (
                  <circle key={`${x}-${y}`} cx={x} cy={y} r="3" />
                ))}
              </g>
              <g className="legs" fill="none" strokeWidth="2.5" strokeLinecap="round">
                {LEGS.map((d, i) => (
                  <path
                    key={d}
                    ref={(el) => {
                      legsRef.current[i] = el;
                    }}
                    pathLength={1}
                    strokeDasharray="1 1"
                    strokeDashoffset={1}
                    stroke={i === LEGS.length - 1 ? "var(--c-accent)" : "var(--c-fog)"}
                    opacity={0.9}
                    d={d}
                  />
                ))}
              </g>
              <g ref={riderRef} aria-hidden="true">
                <circle r="11" fill="var(--c-accent)" opacity="0.25" />
                <circle r="4.5" fill="var(--c-fog)" />
              </g>
              {/* Étiquettes des jalons — S1 à S4, reliées à leur nœud */}
              <g
                fill="var(--c-muted)"
                fontSize="15"
                fontFamily="var(--font-plex), monospace"
                letterSpacing="2"
                aria-hidden="true"
              >
                {[
                  [352, 356, "S1"],
                  [582, 276, "S2"],
                  [832, 206, "S3"],
                  [1102, 96, "S4"],
                ].map(([x, y, label]) => (
                  <text key={String(label)} x={x} y={y}>
                    {label}
                  </text>
                ))}
              </g>
            </svg>
          </div>

          {/* La légende vivante */}
          <div className="pb-12">
            <div className="flex items-end justify-between gap-8">
              <div className="max-w-md">
                <p className="mono-xs text-accent">
                  <span ref={labelRef}>Semaine 1</span>
                </p>
                <h3 ref={titleRef} className="mt-2 font-display text-2xl font-bold tracking-tight">
                  Mise en ligne
                </h3>
                <p ref={bodyRef} className="mt-2 text-sm leading-relaxed text-muted">
                  {"Diagnostic, construction, publication. L'adresse existe le vendredi, elle tourne sur un téléphone d'entrée de gamme."}
                </p>
              </div>
              {/* Jauge d'étapes */}
              <div className="hidden shrink-0 gap-1.5 sm:flex" aria-hidden="true">
                {STEPS.map((s, i) => (
                  <span key={s.label} className="relative block h-1 w-10 overflow-hidden bg-line">
                    <span
                      ref={(el) => {
                        barsRef.current[i] = el;
                      }}
                      className="absolute inset-0 origin-left bg-accent"
                      style={{ transform: "scaleX(0)" }}
                    />
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
