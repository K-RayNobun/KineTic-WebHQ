"use client";

import Link from "next/link";
import { usePrefs } from "@/lib/prefs";
import { DEPARTMENTS, SERVICES_UI } from "@/lib/services";
import { DepartmentCanvas } from "@/components/department-stage";
import { ChapterBar, GhostNum, Marquee, Words, d } from "@/components/k-parts";

/* =====================================================================
   VUE DÉPARTEMENT — la maquette de l'étage en très grand.

   Le plan « busy » de la référence : salle de réunion vitrée, studio,
   cuisine, salon, terrasse en porte-à-faux… L'étage déborde du cadre,
   on ne le voit jamais en entier. Autour, la page est composée comme
   la page d'accueil : des affiches pleine largeur, chapitrées,
   numérotées, avec le même langage typographique.
   ===================================================================== */

const SECTION_TOTAL = "05";

export function DepartmentView({ id }: { id: string }) {
  const { lang } = usePrefs();
  const list = DEPARTMENTS[lang];
  const ui = SERVICES_UI[lang];
  const idx = list.findIndex((dp) => dp.id === id);
  if (idx < 0) return null;
  const dept = list[idx];
  const next = list[(idx + 1) % list.length];
  const nextFloor = next.floorLabel.split(" — ")[0].toLowerCase();

  return (
    <>
      {/* ============ 01 · LA COUPE OUVERTE, PLEIN ÉCRAN ============ */}
      <section className="relative h-[100svh] min-h-[620px] overflow-hidden">
        {/* Le décor derrière la maquette */}
        <div
          className="absolute inset-0 bg-surface2"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 90% 75% at 62% 34%, var(--c-glow), transparent 70%)",
          }}
          aria-hidden="true"
        />
        {/* L'étage, en grand : la dalle et la terrasse débordent du cadre */}
        <div className="absolute inset-0">
          <DepartmentCanvas floor={dept.floor} className="h-full w-full" />
        </div>

        {/* Voile gauche : le texte reste lisible sur la maquette */}
        <div
          className="absolute inset-0 bg-gradient-to-t from-base/97 via-base/75 to-base/20 backdrop-blur-[2px] lg:bg-gradient-to-r lg:from-base/97 lg:via-base/75 lg:to-transparent"
          aria-hidden="true"
        />
        <div
          className="giant-num giant-num--faint"
          style={{ right: "-4%", top: "-12%", fontSize: "clamp(7rem,22vw,20rem)" }}
          aria-hidden="true"
        >
          {dept.num}
        </div>

        {/* L'affiche */}
        <div className="relative flex h-full flex-col justify-end px-5 pb-28 pt-28 sm:px-10 lg:justify-center lg:px-16 lg:pb-16">
          <div className="max-w-[44rem]">
            <p className="mono-xs ch-rise font-semibold text-accent" style={d(0)}>
              {dept.num} · {dept.floorLabel}
            </p>
            <h1 className="mt-4 font-display text-[clamp(2.2rem,5.2vw,4.8rem)] font-extrabold leading-[0.98] tracking-[-0.03em] text-fog">
              <Words text={dept.title} base={90} step={55} />
            </h1>
            <p
              className="mt-5 max-w-lg ch-rise text-[0.98rem] leading-relaxed text-muted sm:text-[1.05rem]"
              style={d(520)}
            >
              {dept.lead}
            </p>
            <div className="mt-8 ch-rise" style={d(660)}>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/contact"
                  className="group inline-flex items-center gap-3 rounded-full bg-fog px-7 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.14em] text-base transition-transform hover:-translate-y-0.5"
                >
                  {ui.ctaProject}
                  <svg
                    viewBox="0 0 20 20"
                    className="size-4 transition-transform group-hover:translate-x-1"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    aria-hidden="true"
                  >
                    <path d="M3 10h13m0 0-5-5m5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Link>
                <Link
                  href="/services"
                  className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-7 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.14em] text-fog transition-colors hover:border-accent"
                >
                  {ui.ctaAll}
                </Link>
              </div>
              <p className="mono-xs mt-4 inline-block rounded-full bg-base/70 px-3 py-1.5 text-fog/80 backdrop-blur-sm">
                {ui.canvasHint}
              </p>
            </div>
          </div>
        </div>

        {/* Indication de scroll */}
        <div
          className="absolute bottom-16 left-1/2 z-10 hidden -translate-x-1/2 sm:block"
          aria-hidden="true"
        >
          <div className="flex flex-col items-center gap-1.5">
            <span className="mono-xs text-fog/70">
              {lang === "fr" ? "Descendre dans l'étage" : "Go down into the floor"}
            </span>
            <svg viewBox="0 0 24 24" className="size-4 animate-bounce text-muted" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M12 5v14m0 0 6-6m-6 6-6-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-0 border-t border-fog/10 bg-base/80 py-3 backdrop-blur-[2px]">
          <Marquee
            items={
              lang === "fr"
                ? [dept.kicker, `Niveau ${dept.floor}`, "Douala · Cameroun", "KIND HQ"]
                : [dept.kicker, `Level ${dept.floor}`, "Douala · Cameroon", "KIND HQ"]
            }
          />
        </div>
      </section>

      {/* ============ 02 · CE QUI SE PASSE À CET ÉTAGE ============ */}
      <section className="relative overflow-hidden border-t border-line">
        <div className="bg-grid absolute inset-0" aria-hidden="true" />
        <GhostNum
          faint
          style={{ left: "-5%", top: "6%", fontSize: "clamp(7rem,20vw,18rem)" }}
        >
          {dept.num}
        </GhostNum>
        <div className="relative mx-auto max-w-7xl px-5 py-16 sm:px-10 sm:py-24 lg:px-16">
          <ChapterBar num="02" total={SECTION_TOTAL} kicker={dept.kicker} />
          <h2 className="mt-6 max-w-3xl font-display text-[clamp(1.9rem,4.4vw,4.4rem)] font-extrabold leading-[0.98] tracking-[-0.03em]">
            <Words text={ui.itemsTitle} base={100} step={50} io />
          </h2>
          <p className="io-rise mono-xs mt-4" style={d(480)}>
            {ui.itemsHint}
          </p>
          <ul className="mt-10 border-t border-fog/15">
            {dept.items.map((item, k) => (
              <li
                key={item}
                className="io-rise flex items-start gap-4 border-b border-fog/15 py-4 sm:gap-6 sm:py-6"
                style={d(120 + k * 90)}
              >
                <span className="mt-1 font-mono text-[10px] font-bold tabnums text-accent">
                  0{k + 1}
                </span>
                <p className="font-heading text-[clamp(1.05rem,2vw,1.9rem)] font-bold leading-tight text-fog">
                  {item}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ============ 03 · LE CALENDRIER — BANDEAU SOMBRE ============ */}
      <section className="relative overflow-hidden bg-[#0d1526] text-[#f4f6fb]">
        <GhostNum light faint style={{ right: "0%", top: "16%", fontSize: "clamp(5rem,13vw,11rem)" }}>
          {dept.floor.toString().padStart(2, "0")}
        </GhostNum>
        <div className="relative mx-auto max-w-7xl px-5 py-16 sm:px-10 sm:py-24 lg:px-16">
          <ChapterBar num="03" total={SECTION_TOTAL} kicker={ui.calendarKicker} light />
          <h2 className="mt-6 max-w-3xl font-display text-[clamp(1.9rem,4.4vw,4.4rem)] font-extrabold leading-[0.98] tracking-[-0.03em]">
            <Words text={ui.calendarTitle} base={110} step={55} io />
          </h2>
          <div className="io-rise mt-8 border-y border-white/10 py-3">
            <Marquee light items={dept.weeks.map((w) => w.title)} />
          </div>
          <div className="relative mt-10">
            <div className="reveal h-px w-full bg-gradient-to-r from-accent via-white/45 to-transparent" aria-hidden="true" />
            <ol className="mt-8 grid gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
              {dept.weeks.map((w, k) => (
                <li key={w.num} className="io-rise relative pt-4" style={d(160 + k * 110)}>
                  <span className="absolute left-0 top-[-3px] size-1.5 rounded-full bg-accent" aria-hidden="true" />
                  <span className="font-display text-[clamp(1.7rem,3.6vw,3.1rem)] font-extrabold leading-none text-accent">
                    {w.num}
                  </span>
                  <p className="mt-2 font-heading text-[1rem] font-bold leading-tight">{w.title}</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#a7b2c7] sm:text-sm">{w.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ============ 04 · SORTIES DE L'ATELIER ============ */}
      <section className="relative overflow-hidden border-t border-line">
        <div className="relative mx-auto max-w-7xl px-5 py-16 sm:px-10 sm:py-24 lg:px-16">
          <ChapterBar num="04" total={SECTION_TOTAL} kicker={ui.demosKicker} />
          <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
            <h2 className="max-w-2xl font-display text-[clamp(1.85rem,4vw,4rem)] font-extrabold leading-[0.98] tracking-[-0.03em]">
              <Words text={ui.demosTitle} base={100} step={55} io />
            </h2>
            <Link
              href="/portfolio"
              className="reveal inline-flex items-center gap-2 rounded-full border border-fog/20 px-5 py-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-fog transition-colors hover:border-accent hover:text-accent"
            >
              {ui.demosAll}
              <svg viewBox="0 0 20 20" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                <path d="M4 10h12m0 0-5-5m5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {dept.demos.map((demo, k) => (
              <Link
                key={demo.slug}
                href={`/portfolio/${demo.slug}`}
                className="group edge io-rise relative flex min-h-[220px] flex-col justify-between overflow-hidden rounded-xl p-6 transition-transform hover:-translate-y-1"
                style={d(140 + k * 120)}
              >
                <div className="flex items-start justify-between">
                  <span className="font-display text-[clamp(3rem,6vw,6rem)] font-extrabold leading-none text-fog/12 transition-colors group-hover:text-accent">
                    0{k + 1}
                  </span>
                  <span className="mono-xs text-accent">{dept.kicker}</span>
                </div>
                <div>
                  <h3 className="font-display text-[clamp(1.4rem,2.6vw,2.4rem)] font-extrabold leading-none tracking-[-0.02em]">
                    {demo.name}
                  </h3>
                  <span className="mt-4 inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-fog/55 transition-colors group-hover:text-accent">
                    {lang === "fr" ? "Visiter" : "Visit"}
                    <svg viewBox="0 0 20 20" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                      <path d="M3 10h13m0 0-5-5m5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ============ 05 · ÉTAGE SUIVANT + PROJET ============ */}
      <section className="relative overflow-hidden border-t border-line">
        <div className="mx-auto grid max-w-7xl lg:grid-cols-2">
          {/* Monter d'un étage */}
          <div className="relative px-5 py-14 sm:px-10 lg:px-16 lg:py-24">
            <p className="mono-xs font-semibold text-accent">{ui.nextKicker}</p>
            <Link href={`/services/${next.id}`} className="group mt-4 block">
              <h2 className="max-w-md font-display text-[clamp(1.8rem,3.8vw,3.6rem)] font-extrabold leading-[1.02] tracking-[-0.03em] transition-colors group-hover:text-accent">
                {next.title}
              </h2>
              <p className="mt-4 max-w-md leading-relaxed text-muted">{next.lead}</p>
              <p className="mt-6 inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-muted transition-colors group-hover:text-accent">
                {ui.nextCta(nextFloor)}
                <svg viewBox="0 0 20 20" className="size-3.5 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                  <path d="M4 10h12m0 0-5-5m5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </p>
            </Link>
          </div>
          {/* Parler du projet */}
          <div className="relative overflow-hidden bg-[#070c16] px-5 py-14 text-[#f4f6fb] sm:px-10 lg:px-16 lg:py-24">
            <div
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse 58% 55% at 50% 46%, rgba(255,179,92,0.24), transparent 72%)",
              }}
              aria-hidden="true"
            />
            <div
              className="ch-spin absolute left-1/2 top-1/2 size-[64vmin] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/8"
              aria-hidden="true"
            />
            <div className="relative flex h-full flex-col items-center justify-center text-center">
              <p className="mono-xs font-semibold text-accent">{dept.num} · {dept.kicker}</p>
              <h2 className="mt-4 max-w-md font-display text-[clamp(1.7rem,3.6vw,3.4rem)] font-extrabold leading-[0.98] tracking-[-0.03em]">
                <Words text={lang === "fr" ? "Votre projet a déjà son étage" : "Your project already has its floor"} base={110} step={55} io />
              </h2>
              <Link
                href="/contact"
                className="group mt-8 inline-flex items-center gap-3 rounded-full bg-accent px-8 py-4 font-mono text-xs font-bold uppercase tracking-[0.16em] text-accent-ink transition-transform hover:-translate-y-1 sm:text-sm"
              >
                {ui.ctaProject}
                <svg viewBox="0 0 20 20" className="size-4 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                  <path d="M3 10h13m0 0-5-5m5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
        <div className="border-t border-fog/10 bg-base/80 py-3 backdrop-blur-[2px]">
          <Marquee />
        </div>
      </section>
    </>
  );
}
