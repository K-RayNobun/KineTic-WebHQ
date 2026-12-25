"use client";

import Link from "next/link";
import { usePrefs } from "@/lib/prefs";
import { CONTENT } from "@/lib/content";
import { ChapterBar, GhostNum, Marquee, Words, d } from "@/components/k-parts";

/* =====================================================================
   L'INDEX DES DÉPARTEMENTS — trois étages, une page chacun.

   Composée comme la page d'accueil : affiche d'entrée avec numéro
   fantôme, puis une grande bande par étage — numéro géant, titre en
   très grand, points et lien « ouvrir la coupe ». Le tout révélé au
   scroll, mot par mot pour les titres.
   ===================================================================== */

export function ServicesIndex() {
  const { lang } = usePrefs();
  const c = CONTENT[lang].services;

  return (
    <>
      {/* ============ L'AFFICHE D'ENTRÉE ============ */}
      <section className="relative overflow-hidden border-b border-line">
        <div className="bg-grid absolute inset-0" aria-hidden="true" />
        <GhostNum
          faint
          style={{ right: "-3%", bottom: "-26%", fontSize: "clamp(9rem,26vw,24rem)" }}
        >
          {String(c.list.length).padStart(2, "0")}
        </GhostNum>
        <div className="relative mx-auto max-w-7xl px-5 pb-16 pt-14 sm:px-10 sm:pb-20 sm:pt-20 lg:px-16">
          <ChapterBar num="01" total={String(c.list.length).padStart(2, "0")} kicker={c.heroKicker} />
          <h1 className="mt-6 max-w-3xl font-display text-[clamp(2.1rem,5.2vw,5rem)] font-extrabold leading-[0.98] tracking-[-0.03em]">
            <Words text={c.heroTitle} base={90} step={60} />
          </h1>
          <p className="mt-5 max-w-2xl ch-rise text-[0.98rem] leading-relaxed text-muted sm:text-[1.05rem]" style={d(520)}>
            {c.heroText}
          </p>
        </div>
        <div className="relative border-t border-fog/10 bg-base/80 py-3 backdrop-blur-[2px]">
          <Marquee
            items={
              lang === "fr"
                ? ["Création", "Contenu", "Community", "Un toit — trois étages"]
                : ["Design & build", "Content", "Community", "One roof — three floors"]
            }
          />
        </div>
      </section>

      {/* ============ UNE BANDE PAR ÉTAGE ============ */}
      <section className="relative">
        {c.list.map((f, k) => (
          <article
            key={f.id}
            className="group relative overflow-hidden border-b border-line"
          >
            {/* Le numéro fantôme qui s'allume au survol */}
            <GhostNum
              faint
              className="!text-fog/8 transition-colors duration-500 group-hover:!text-accent/25"
              style={{ left: "-2%", top: k % 2 === 0 ? "-6%" : "auto", bottom: k % 2 === 0 ? "auto" : "-10%", fontSize: "clamp(8rem,22vw,20rem)" }}
            >
              {String(f.floor).padStart(2, "0")}
            </GhostNum>
            <div className="relative mx-auto grid max-w-7xl gap-8 px-5 py-14 sm:px-10 sm:py-20 lg:grid-cols-[1fr_1.25fr_1fr] lg:items-center lg:gap-14 lg:px-16">
              {/* Le numéro de l'étage */}
              <div className="io-rise flex items-baseline gap-4 lg:flex-col lg:items-start" style={d(60)}>
                <span className="font-display text-[clamp(3.4rem,8vw,7.5rem)] font-extrabold leading-none tracking-[-0.04em] text-fog/15 transition-colors duration-500 group-hover:text-accent">
                  {String(f.floor).padStart(2, "0")}
                </span>
                <span className="mono-xs font-semibold text-accent">{f.floorLabel}</span>
              </div>
              {/* Le titre et le texte */}
              <div>
                <h2 className="font-display text-[clamp(1.5rem,3.4vw,3.2rem)] font-extrabold leading-[1.0] tracking-[-0.02em]">
                  <Words text={f.title} base={80} step={40} io />
                </h2>
                <p className="io-rise mt-4 text-sm leading-relaxed text-muted sm:text-[0.95rem]" style={d(300)}>
                  {f.text}
                </p>
                <Link
                  href={`/services/${f.id}`}
                  className="group/link mt-6 inline-flex items-center gap-3 rounded-full bg-fog px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.14em] text-base transition-transform hover:-translate-y-0.5"
                >
                  {c.openCutaway}
                  <svg
                    viewBox="0 0 20 20"
                    className="size-4 transition-transform group-hover/link:translate-x-1"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    aria-hidden="true"
                  >
                    <path d="M3 10h13m0 0-5-5m5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Link>
              </div>
              {/* Les livrables */}
              <ul className="io-rise grid gap-2.5 border-t border-fog/15 pt-6 lg:border-t-0 lg:border-l lg:pl-10 lg:pt-0" style={d(420)}>
                {f.points.map((point) => (
                  <li key={point} className="flex items-start gap-2.5 text-sm leading-snug text-fog/85">
                    <svg viewBox="0 0 20 20" className="mt-0.5 size-4 shrink-0 text-accent" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
                      <path d="M4 10.5 8 14.5 16 5.5" />
                    </svg>
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </section>
    </>
  );
}
