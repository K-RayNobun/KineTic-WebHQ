"use client";

import Link from "next/link";
import { useState } from "react";
import { SitePreview } from "@/components/frames";
import { categories, demoUrl } from "@/lib/sites";

export default function PortfolioPage() {
  const [active, setActive] = useState<string>("all");

  const visible =
    active === "all"
      ? categories
      : categories.filter((c) => c.id === active);

  return (
    <>
      {/* EN-TETE */}
      <section className="relative overflow-hidden border-b border-line">
        <div className="bg-grid absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl px-4 pb-14 pt-16 sm:px-6 md:pt-20 lg:px-8">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.3em] text-accent">
            Portfolio · six démos réelles
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-extrabold leading-[1.02] tracking-tight sm:text-6xl">
            Six sites complets,
            <br />
            <span className="metal-text">cliquez dedans</span>
          </h1>
          <p className="mt-5 max-w-2xl leading-relaxed text-muted">
            Chaque démo est une version allégée mais complète : 4 pages,
            navigation, formulaires validés, prix en FCFA. Ouvrez une
            présentation pour voir les écrans ordinateur et téléphone côte à
            côte.
          </p>
        </div>
      </section>

      {/* FILTRES */}
      <div className="sticky top-16 z-40 border-b border-line bg-base/90 backdrop-blur-md">
        <div className="no-scrollbar mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 py-3 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setActive("all")}
            className={`shrink-0 px-5 py-2 font-mono text-xs font-semibold uppercase tracking-[0.1em] transition-colors ${
              active === "all"
                ? "bg-accent text-accent-ink"
                : "border border-line bg-surface text-muted hover:text-fog"
            }`}
          >
            Tout voir
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActive(cat.id)}
              className={`shrink-0 px-5 py-2 font-mono text-xs font-semibold uppercase tracking-[0.1em] transition-colors ${
                active === cat.id
                  ? "bg-accent text-accent-ink"
                  : "border border-line bg-surface text-muted hover:text-fog"
              }`}
            >
              {cat.title}
            </button>
          ))}
        </div>
      </div>

      {/* CATEGORIES */}
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {visible.map((cat) => (
          <section key={cat.id} id={cat.id} className="scroll-mt-36 pt-10 first:pt-0 [&+section]:mt-10">
            <div className="flex flex-col gap-4 border-b border-line pb-8 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl">
                <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
                  {cat.title}
                </h2>
                <p className="mt-3 leading-relaxed text-muted">{cat.description}</p>
              </div>
              <p className="shrink-0 rounded-full border border-line bg-surface px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                {cat.sites.length} {cat.sites.length > 1 ? "sites" : "site"}
              </p>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-2">
              {cat.sites.map((site) => (
                <article
                  key={site.slug}
                  className="group edge overflow-hidden transition-all hover:-translate-y-1"
                >
                  <SitePreview site={site} />
                  <div className="p-6">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <span
                          className="size-2.5 rounded-full"
                          style={{ backgroundColor: site.accent }}
                          aria-hidden="true"
                        />
                        <p className="font-mono text-xs text-muted">{site.domain}</p>
                      </div>
                      <p className="text-xs text-muted">{site.location}</p>
                    </div>
                    <h3 className="mt-3 font-display text-2xl font-bold tracking-tight">
                      {site.name}
                    </h3>
                    <p className="mt-1.5 text-sm text-muted">{site.tagline}</p>

                    <div className="mt-5 flex flex-wrap gap-1.5">
                      {site.pages.map((page) => (
                        <span
                          key={page.file}
                          className="border border-line bg-base px-3 py-1 font-mono text-[11px] text-muted"
                        >
                          {page.label}
                        </span>
                      ))}
                    </div>

                    <div className="mt-6 flex items-center gap-3">
                      <Link
                        href={`/portfolio/${site.slug}`}
                        className="inline-flex flex-1 items-center justify-center gap-2 bg-accent px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.1em] text-accent-ink transition-transform hover:-translate-y-0.5"
                      >
                        Voir la présentation
                        <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                          <path d="M4 10h12M11 5l5 5-5 5" />
                        </svg>
                      </Link>
                      <a
                        href={demoUrl(site.slug)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex size-11 shrink-0 items-center justify-center border border-line text-muted transition-colors hover:border-accent hover:text-accent"
                        title={`Ouvrir ${site.name} dans un autre onglet`}
                        aria-label={`Ouvrir ${site.name} dans un autre onglet`}
                      >
                        <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                          <path d="M8 4H4v12h12v-4" />
                          <path d="M11 4h5v5M16 4 9 11" />
                        </svg>
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
