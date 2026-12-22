import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BrowserFrame, PhoneFrame } from "@/components/frames";
import { allSites, demoUrl, getSite } from "@/lib/sites";

type Props = { params: Promise<{ slug: string }> };

// Route rendue à la demande : la page lit les params de l'URL
// (voir https://nextjs.org/docs/messages/blocking-prerender-runtime).
export const instant = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const site = getSite(slug);
  if (!site) return { title: "Site introuvable" };
  return {
    title: `${site.name} — ${site.category.title}`,
    description: site.intro,
  };
}

export default async function SitePresentationPage({ params }: Props) {
  const { slug } = await params;
  const site = getSite(slug);
  if (!site) notFound();

  const idx = allSites.findIndex((s) => s.slug === site.slug);
  const prev = allSites[(idx - 1 + allSites.length) % allSites.length];
  const next = allSites[(idx + 1) % allSites.length];
  const siblings = site.category.sites.filter((s) => s.slug !== site.slug);

  return (
    <>
      {/* FIL D'ARIANE */}
      <div className="border-b border-line bg-surface/40">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 py-4 text-sm text-muted sm:px-6 lg:px-8">
        <Link href="/" className="transition-colors hover:text-accent">Accueil</Link>
        <span aria-hidden="true">/</span>
        <Link href="/portfolio" className="transition-colors hover:text-accent">Portfolio</Link>
        <span aria-hidden="true">/</span>
        <Link
          href={`/portfolio#${site.category.id}`}
          className="transition-colors hover:text-accent"
        >
          {site.category.title}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-fog">{site.name}</span>
        </div>
      </div>

      {/* BANDEAU PHOTO — photographie réelle, cadrée large */}
      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="edge relative overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={site.photo}
            alt={`${site.name} — ${site.tagline}`}
            className="aspect-[21/9] w-full object-cover"
            loading="eager"
          />
          <p
            className="absolute bottom-0 left-0 border-r border-t border-line bg-base/90 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-muted backdrop-blur-sm"
          >
            {site.domain} · {site.location}
          </p>
        </div>
      </div>

      {/* LES DEUX ECRANS */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 border border-line bg-surface px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
            <span
              className="size-2 rounded-full"
              style={{ backgroundColor: site.accent }}
              aria-hidden="true"
            />
            {site.domain} · {site.location}
          </div>
          <h1 className="mt-4 font-display text-4xl font-bold tracking-tight sm:text-6xl">
            {site.name}
          </h1>
          <p className="mt-3 text-muted">{site.tagline}</p>
        </div>

        <p className="mx-auto mt-8 max-w-3xl text-center text-sm leading-relaxed text-muted">
          Cliquez dans les écrans : les deux ci-dessous sont de vrais sites
          interactifs. <span className="font-semibold text-fog">Plein écran</span> ouvre
          la version de votre choix dans un autre onglet.
        </p>

        <div className="mt-12 grid items-start gap-10 lg:grid-cols-[1.7fr_1fr] lg:gap-12">
          <div>
            <p className="mb-3 flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
              <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <rect x="2" y="3.5" width="16" height="11" rx="1.5" />
                <path d="M7 17.5h6M10 14.5v3" />
              </svg>
              Écran ordinateur
            </p>
            <BrowserFrame site={site} />
          </div>
          <div>
            <p className="mb-3 flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
              <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <rect x="6" y="2" width="8" height="16" rx="2" />
                <path d="M9 16.5h2" />
              </svg>
              Écran mobile
            </p>
            <PhoneFrame site={site} />
          </div>
        </div>
      </section>

      {/* GRAND TITRE = CATEGORIE + DESCRIPTION */}
      <section className="border-t border-line bg-surface/40 mt-20">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.3em] text-accent">
              Catégorie de site — {String(idx + 1).padStart(2, "0")} / 06
            </p>
            <h2 className="mt-3 font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
              {site.category.title}
            </h2>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-fog/90">
              {site.intro}
            </p>
          </div>

          {/* TROIS BLOCS DESCRIPTIFS */}
          <div className="mt-14 grid gap-px border border-line bg-line md:grid-cols-3">
            <article className="bg-surface p-7">
              <div className="flex size-11 items-center justify-center border border-accent/40 bg-accent/10 text-accent">
                <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M3 6.5 10 3l7 3.5M3 6.5v7L10 17l7-3.5v-7M3 6.5 10 10m0 0 7-3.5M10 10v7" />
                </svg>
              </div>
              <h3 className="mt-4 font-display text-lg font-bold tracking-tight">
                Pour quel type d&apos;entreprise ?
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-muted">{site.audience}</p>
            </article>

            <article className="bg-surface p-7">
              <div className="flex size-11 items-center justify-center border border-accent/40 bg-accent/10 text-accent">
                <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <circle cx="10" cy="6" r="3" />
                  <path d="M4 17c0-3 2.5-4.5 6-4.5S16 14 16 17" />
                </svg>
              </div>
              <h3 className="mt-4 font-display text-lg font-bold tracking-tight">
                Ce qui s&apos;y passe
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-muted">{site.activity}</p>
            </article>

            <article className="bg-surface p-7">
              <div className="flex size-11 items-center justify-center border border-accent/40 bg-accent/10 text-accent">
                <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M2.5 10S6 4 10 4s7.5 6 7.5 6-3.5 6-7.5 6-7.5-6-7.5-6Z" />
                  <circle cx="10" cy="10" r="2.5" />
                </svg>
              </div>
              <h3 className="mt-4 font-display text-lg font-bold tracking-tight">
                Ce que les visiteurs attendent
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-muted">{site.expect}</p>
            </article>
          </div>

          {/* PAGES + FONCTIONNALITES */}
          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            <div className="edge p-8">
              <h3 className="font-display text-xl font-bold tracking-tight">
                Les 4 pages de la démo
              </h3>
              <p className="mt-2 text-sm text-muted">
                Une page d&apos;accueil, puis les pages clés spécifiques à ce
                métier — toutes navigables dans les écrans ci-dessus.
              </p>
              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {site.pages.map((page, i) => (
                  <li key={page.file}>
                    <a
                      href={demoUrl(site.slug, page.file)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center gap-3 border border-line bg-base px-4 py-3.5 transition-colors hover:border-accent"
                    >
                      <span className="flex size-8 shrink-0 items-center justify-center border border-accent/40 bg-accent/10 font-mono text-sm font-bold text-accent">
                        {i + 1}
                      </span>
                      <span className="flex-1 text-sm font-semibold">{page.label}</span>
                      <svg viewBox="0 0 20 20" className="size-4 text-muted transition-colors group-hover:text-accent" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <path d="M8 4H4v12h12v-4" />
                        <path d="M11 4h5v5M16 4 9 11" />
                      </svg>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="edge p-8">
              <h3 className="font-display text-xl font-bold tracking-tight">
                Fonctionnalités mises en avant
              </h3>
              <p className="mt-2 text-sm text-muted">
                Ce que KINETIC intègre naturellement à ce type de site.
              </p>
              <ul className="mt-6 space-y-3.5">
                {site.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3 text-sm leading-relaxed">
                    <svg viewBox="0 0 20 20" className="mt-0.5 size-4 shrink-0 text-accent" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
                      <path d="M4 10.5 8 14.5 16 5.5" />
                    </svg>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* CTA */}
          <div className="mt-10 flex flex-col items-center justify-between gap-6 border border-accent/40 bg-gradient-to-br from-surface to-surface2 p-8 text-center sm:flex-row sm:text-left">
            <div>
              <h3 className="font-display text-2xl font-bold tracking-tight">
                Ce type de site vous correspond ?
              </h3>
              <p className="mt-2 max-w-lg text-sm text-muted">
                Nous construisons le vôtre, sur mesure pour votre activité,
                puis nous le faisons grandir avec du contenu et des réseaux
                animés.
              </p>
            </div>
            <Link
              href="/contact"
              className="shrink-0 bg-accent px-7 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.12em] text-accent-ink transition-transform hover:-translate-y-0.5"
            >
              Commander un site comme {site.name}
            </Link>
          </div>
        </div>
      </section>

      {/* NAVIGATION ENTRE DEMOS */}
      <section className="border-t border-line">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid gap-4 sm:grid-cols-2">
            <Link
              href={`/portfolio/${prev.slug}`}
              className="group flex items-center gap-4 border border-line bg-surface p-5 transition-colors hover:border-accent/60"
            >
              <svg viewBox="0 0 20 20" className="size-5 shrink-0 text-muted transition-colors group-hover:text-accent" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                <path d="M16 10H4M9 5l-5 5 5 5" />
              </svg>
              <div className="min-w-0">
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">Démo précédente</p>
                <p className="mt-1 truncate font-display font-bold">{prev.name}</p>
                <p className="truncate text-xs text-muted">{prev.category.title}</p>
              </div>
            </Link>
            <Link
              href={`/portfolio/${next.slug}`}
              className="group flex items-center justify-end gap-4 border border-line bg-surface p-5 text-right transition-colors hover:border-accent/60"
            >
              <div className="min-w-0">
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">Démo suivante</p>
                <p className="mt-1 truncate font-display font-bold">{next.name}</p>
                <p className="truncate text-xs text-muted">{next.category.title}</p>
              </div>
              <svg viewBox="0 0 20 20" className="size-5 shrink-0 text-muted transition-colors group-hover:text-accent" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                <path d="M4 10h12M11 5l5 5-5 5" />
              </svg>
            </Link>
          </div>

          {siblings.length > 0 && (
            <p className="mt-8 text-center text-sm text-muted">
              Dans la même catégorie :{" "}
              {siblings.map((s, i) => (
                <span key={s.slug}>
                  {i > 0 && " · "}
                  <Link
                    href={`/portfolio/${s.slug}`}
                    className="font-semibold text-fog transition-colors hover:text-accent"
                  >
                    {s.name}
                  </Link>
                </span>
              ))}
            </p>
          )}
        </div>
      </section>
    </>
  );
}
