"use client";

import Link from "next/link";
import { usePrefs } from "@/lib/prefs";
import { CONTENT } from "@/lib/content";

/* L'index des départements : trois étages, une page chacun. */

export function ServicesIndex() {
  const { lang } = usePrefs();
  const c = CONTENT[lang].services;

  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <div className="bg-grid absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl px-4 pb-14 pt-16 sm:px-6 md:pt-20 lg:px-8">
          <p className="mono-xs font-semibold text-accent">{c.heroKicker}</p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-extrabold leading-[1.02] tracking-tight sm:text-6xl">
            {c.heroTitle}
          </h1>
          <p className="mt-5 max-w-2xl leading-relaxed text-muted">{c.heroText}</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="border-t border-line">
          {c.list.map((f) => (
            <article
              key={f.id}
              className="reveal group grid gap-6 border-b border-line py-10 transition-colors md:grid-cols-[90px_1fr_1.2fr] md:gap-10"
            >
              <p
                className="font-display text-4xl font-extrabold text-line transition-colors group-hover:text-accent md:text-5xl"
                aria-hidden="true"
              >
                {f.floorLabel.split(" ")[0]}
              </p>
              <div>
                <p className="mono-xs text-accent">{f.kicker}</p>
                <h2 className="mt-3 font-display text-2xl font-bold leading-tight tracking-tight">
                  {f.title}
                </h2>
                <Link
                  href={`/services/${f.id}`}
                  className="mt-4 inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-muted transition-colors hover:text-accent"
                >
                  {c.openCutaway}
                  <svg viewBox="0 0 20 20" className="size-3.5 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                    <path d="M4 10h12m0 0-5-5m5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Link>
              </div>
              <div>
                <p className="leading-relaxed text-muted">{f.text}</p>
                <ul className="mt-5 grid gap-2 text-sm sm:grid-cols-2">
                  {f.points.map((point) => (
                    <li key={point} className="flex items-start gap-2.5 text-fog/85">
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
        </div>
      </section>
    </>
  );
}
