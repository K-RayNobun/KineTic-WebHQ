"use client";

import Link from "next/link";
import { usePrefs } from "@/lib/prefs";
import { DEPARTMENTS, SERVICES_UI } from "@/lib/services";
import { DepartmentCanvas } from "@/components/department-stage";

/* =====================================================================
   VUE DÉPARTEMENT — bilingue, pilotée par les préférences.
   La maquette s'ouvre sur l'étage concerné (vue de référence n° 2) :
   toiture effacée, verre limpide, collaborateurs au travail, reste
   du bâtiment fantôme pour délimiter la section.
   ===================================================================== */

export function DepartmentView({ id }: { id: string }) {
  const { lang } = usePrefs();
  const list = DEPARTMENTS[lang];
  const ui = SERVICES_UI[lang];
  const idx = list.findIndex((d) => d.id === id);
  if (idx < 0) return null;
  const dept = list[idx];
  const next = list[(idx + 1) % list.length];

  return (
    <>
      {/* ============ LA VUE EN COUPE DE L'ÉTAGE ============
          Esquisse de référence : la maquette de l'étage à gauche,
          le titre, les lignes et les deux boutons à droite. */}
      <section className="relative">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 pb-16 pt-10 sm:px-6 lg:grid-cols-[1.15fr_1fr] lg:gap-14 lg:px-8">
          {/* La maquette de l'étage — à gauche, comme sur l'esquisse */}
          <div className="order-2 lg:order-1">
            <DepartmentCanvas
              floor={dept.floor}
              label={dept.floorLabel}
              className="h-[420px] rounded-2xl border border-line sm:h-[520px] lg:h-[600px]"
            />
            <p className="mono-xs mt-3 text-center text-muted">{ui.canvasHint}</p>
          </div>

          {/* Le texte et les deux boutons — à droite */}
          <div className="order-1 lg:order-2">
            <p className="mono-xs font-medium text-accent">
              {dept.num} · {dept.floorLabel}
            </p>
            <h1 className="mt-4 font-display text-4xl font-extrabold leading-[1.02] tracking-tight sm:text-5xl">
              {dept.title}
            </h1>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-muted">
              {dept.lead}
            </p>
            <p className="mt-3 max-w-md leading-relaxed text-muted">{dept.text}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-accent px-7 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.12em] text-accent-ink transition-transform hover:-translate-y-0.5"
              >
                {ui.ctaProject}
              </Link>
              <Link
                href="/services"
                className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-7 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.12em] text-fog transition-colors hover:border-accent"
              >
                {ui.ctaAll}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ============ CE QUI SE PASSE À CET ÉTAGE ============ */}
      <section className="border-t border-line bg-surface2/60">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="reveal flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <h2 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              {ui.itemsTitle}
            </h2>
            <p className="max-w-sm text-sm leading-relaxed text-muted">{ui.itemsHint}</p>
          </div>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {dept.items.map((item) => (
              <li key={item} className="reveal edge tilt-plate rounded-xl p-5 text-sm leading-relaxed">
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ============ LE CALENDRIER DE L'ÉTAGE ============ */}
      <section className="border-t border-line">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="reveal">
            <p className="mono-xs font-medium text-accent">{ui.calendarKicker}</p>
            <h2 className="mt-4 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              {ui.calendarTitle}
            </h2>
          </div>
          <div className="mt-10 grid gap-6 border-t border-line pt-8 md:grid-cols-4">
            {dept.weeks.map((w) => (
              <div key={w.num} className="reveal">
                <p className="font-display text-3xl font-extrabold text-line" aria-hidden="true">
                  {w.num}
                </p>
                <h3 className="mt-2 font-display text-[1rem] font-bold leading-snug">{w.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{w.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ LES MAQUETTES LIÉES + ÉTAGE SUIVANT ============ */}
      <section className="border-t border-line bg-surface2/60">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.2fr_1fr] lg:px-8">
          <div className="reveal">
            <p className="mono-xs font-medium text-accent">{ui.demosKicker}</p>
            <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight">
              {ui.demosTitle}
            </h2>
            <div className="mt-6 flex flex-wrap gap-3">
              {dept.demos.map((demo) => (
                <Link
                  key={demo.slug}
                  href={`/portfolio/${demo.slug}`}
                  className="edge tilt-plate rounded-full px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.1em]"
                >
                  {demo.name}
                </Link>
              ))}
              <Link
                href="/portfolio"
                className="rounded-full border border-dashed border-line px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-muted transition-colors hover:border-accent hover:text-accent"
              >
                {ui.demosAll}
              </Link>
            </div>
          </div>

          <div className="reveal edge rounded-xl p-7">
            <p className="mono-xs text-accent">{ui.nextKicker}</p>
            <Link href={`/services/${next.id}`} className="group mt-3 block">
              <h3 className="font-display text-xl font-bold leading-tight tracking-tight transition-colors group-hover:text-accent">
                {next.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{next.lead}</p>
              <p className="mt-4 inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-muted transition-colors group-hover:text-accent">
                {ui.nextCta(next.floorLabel.split(" — ")[0].toLowerCase())}
                <svg viewBox="0 0 20 20" className="size-3.5 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                  <path d="M4 10h12m0 0-5-5m5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </p>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
