import Link from "next/link";
import { BrowserFrame } from "@/components/frames";
import { TiltCard } from "@/components/tilt-card";
import { Hero3D } from "@/components/hero-3d";
import { categories, getSite } from "@/lib/sites";

const STATS = [
  { value: "6", label: "démos complètes à cliquer" },
  { value: "4", label: "pages par site démo" },
  { value: "3", label: "métiers réunis, un contrat" },
  { value: "2", label: "thèmes : métal ou argent" },
];

const CAT_ART: Record<string, { img: string; ref: string }> = {
  commerce: { img: "/art/cat-commerce.png", ref: "CAT-01" },
  creatifs: { img: "/art/cat-creatifs.png", ref: "CAT-02" },
  business: { img: "/art/cat-business.png", ref: "CAT-03" },
};

const METHOD = [
  {
    num: "01",
    kicker: "Création de sites web",
    title: "Le site part du métier, pas du template",
    text: "On commence par ce que vous vendez, vos prix, vos horaires, vos quartiers. Le design suit. Résultat : une vitrine, une boutique ou un portfolio qui ressemble à votre activité et se charge vite sur une connexion 3G.",
    points: ["Design sur mesure, douzaine de pages", "Testé sur téléphone d'entrée de gamme", "Formulaires, réservations, paniers"],
  },
  {
    num: "02",
    kicker: "Génération de contenu",
    title: "Chaque semaine, quelque chose de neuf",
    text: "Photos, textes, vidéos courtes, mises à jour des tarifs. Un site figé fait fuir ; un site vivant ramène. On produit le contenu, on le publie, vous n'avez qu'à valider.",
    points: ["Reportages photo et vidéo courts", "Pages actualisées au fil des saisons", "Calendrier éditorial validé avec vous"],
  },
  {
    num: "03",
    kicker: "Community management",
    title: "Vos réseaux répondent pendant que vous travaillez",
    text: "Publications régulières, réponses aux messages, modération. Vos abonnés reçoivent une réponse le jour même, pas trois semaines plus tard.",
    points: ["Publications planifiées chaque semaine", "Réponses et modération quotidiennes", "Rapport clair en fin de mois"],
  },
];

const STEPS = [
  {
    num: "1",
    title: "Semaine 1 — mise en ligne",
    text: "Diagnostic, construction, publication. Votre adresse existe et fonctionne sur mobile.",
  },
  {
    num: "2",
    title: "Semaine 2 — contenu",
    text: "Première vague de photos, textes et pages à jour. Le site a de la matière.",
  },
  {
    num: "3",
    title: "Semaine 3 — réseaux",
    text: "Les comptes publient, répondent, fédèrent. La communauté commence à bouger.",
  },
  {
    num: "4",
    title: "Chaque mois — croissance",
    text: "Maintenance, nouveautés, nouvelles publications. Le mois d'après est déjà préparé.",
  },
];

export default function HomePage() {
  const featured = getSite("kmer-sneakers")!;

  return (
    <>
      {/* ============ HERO ============ */}
      <section className="grain relative overflow-hidden border-b border-line">
        <div className="bg-grid absolute inset-0" aria-hidden="true" />
        <div
          className="absolute -top-32 right-[12%] h-[420px] w-[420px] rounded-full bg-accent/10 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-16 sm:px-6 md:pt-20 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <p className="animate-fade-up inline-flex items-center gap-3 border border-line bg-surface px-4 py-2 font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
                <span className="size-1.5 animate-pulse-dot rounded-full bg-accent" />
                Atelier web · Douala, Cameroun
              </p>
              <h1 className="animate-fade-up mt-7 font-display text-[2.6rem] font-extrabold leading-[0.98] tracking-tight sm:text-6xl md:text-7xl [animation-delay:120ms]">
                On construit
                <br />
                votre site.
                <br />
                <span className="metal-text">On le fait vivre.</span>
              </h1>
              <p className="animate-fade-up mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg [animation-delay:240ms]">
                KINETIC réunit trois métiers sous un seul contrat : la création
                du site, le contenu qui l&apos;alimente, les réseaux qui
                ramènent les clients. Vous parlez à une seule personne, vous
                voyez le résultat chaque semaine.
              </p>
              <div className="animate-fade-up mt-9 flex flex-col gap-3 sm:flex-row [animation-delay:360ms]">
                <Link
                  href="/portfolio"
                  className="group inline-flex items-center justify-center gap-2 bg-accent px-8 py-4 font-mono text-sm font-semibold uppercase tracking-[0.12em] text-accent-ink transition-transform hover:-translate-y-0.5"
                >
                  Tester les démos
                  <svg viewBox="0 0 20 20" className="size-4 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                    <path d="M4 10h12M11 5l5 5-5 5" />
                  </svg>
                </Link>
                <Link
                  href="/services"
                  className="inline-flex items-center justify-center border border-line bg-surface px-8 py-4 font-mono text-sm font-semibold uppercase tracking-[0.12em] text-fog transition-colors hover:border-accent"
                >
                  Voir les formules
                </Link>
              </div>
            </div>

            {/* Scène 3D + plaque d'art surréaliste */}
            <div className="relative mx-auto w-full max-w-[520px]">
              <div className="animate-float-y">
                <Hero3D className="aspect-square w-full" />
              </div>
              <TiltCard className="animate-fade-up absolute -bottom-6 -left-4 w-32 rotate-[-6deg] border border-line bg-surface p-1.5 shadow-2xl shadow-black/40 [animation-delay:520ms] sm:w-40">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/art/hero.png"
                  alt="Composition surréaliste : formes chromées en lévitation"
                  className="w-full"
                  loading="lazy"
                />
                <p className="px-1 pb-0.5 pt-1.5 font-mono text-[9px] uppercase tracking-[0.2em] text-muted">
                  Plaque 01 — surréalisme
                </p>
              </TiltCard>
            </div>
          </div>

          {/* STATS */}
          <div className="animate-fade-up mt-16 grid grid-cols-2 gap-px border border-line bg-line md:grid-cols-4 [animation-delay:480ms]">
            {STATS.map((stat) => (
              <div key={stat.label} className="bg-surface px-6 py-5">
                <p className="font-display text-3xl font-extrabold text-accent">{stat.value}</p>
                <p className="mt-1 font-mono text-[11px] leading-snug uppercase tracking-[0.1em] text-muted">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ MARQUEE ============ */}
      <div className="overflow-hidden border-b border-line bg-surface py-3.5" aria-hidden="true">
        <div className="animate-marquee flex w-max gap-10">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0 items-center gap-10 font-mono text-xs uppercase tracking-[0.3em] text-muted">
              <span>Sites vitrines</span>
              <span className="text-accent">/</span>
              <span>Boutiques</span>
              <span className="text-accent">/</span>
              <span>Portfolios</span>
              <span className="text-accent">/</span>
              <span>Sites de services</span>
              <span className="text-accent">/</span>
              <span>Contenu hebdomadaire</span>
              <span className="text-accent">/</span>
              <span>Réseaux animés</span>
              <span className="text-accent">/</span>
              <span>Maintenance incluse</span>
              <span className="text-accent">/</span>
            </div>
          ))}
        </div>
      </div>

      {/* ============ MÉTHODE (lignes éditoriales) ============ */}
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.3em] text-accent">
              Section 01 — La méthode
            </p>
            <h2 className="mt-4 max-w-xl font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
              Trois métiers qui se passent le relais
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-muted">
            Un site livré et abandonné meurt en trois mois. Le contenu sans
            réseaux reste invisible. Les trois ensemble, ça travaille.
          </p>
        </div>

        <div className="mt-14 border-t border-line">
          {METHOD.map((m, i) => (
            <article key={m.num} className="reveal grid gap-6 border-b border-line py-10 md:grid-cols-[90px_1fr_1.2fr] md:gap-10" style={{ textAlign: "left" }}>
              <p className="font-display text-4xl font-extrabold text-line md:text-5xl" aria-hidden="true">
                {m.num}
              </p>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent">
                  {m.kicker}
                </p>
                <h3 className="mt-3 font-display text-2xl font-bold leading-tight tracking-tight">
                  {m.title}
                </h3>
              </div>
              <div>
                <p className="leading-relaxed text-muted">{m.text}</p>
                <ul className="mt-5 grid gap-2 text-sm sm:grid-cols-2">
                  {m.points.map((point) => (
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

      {/* ============ CATÉGORIES — planches surréalistes ============ */}
      <section className="grain relative border-y border-line bg-surface/40">
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.3em] text-accent">
                Section 02 — Le portfolio
              </p>
              <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
                Trois familles de sites, six démos
              </h2>
            </div>
            <Link
              href="/portfolio"
              className="group inline-flex shrink-0 items-center gap-2 border border-line bg-surface px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.14em] transition-colors hover:border-accent"
            >
              Ouvrir le portfolio
              <svg viewBox="0 0 20 20" className="size-4 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                <path d="M4 10h12M11 5l5 5-5 5" />
              </svg>
            </Link>
          </div>

          <div className="mt-12 space-y-14">
            {categories.map((cat, i) => {
              const art = CAT_ART[cat.id];
              const flip = i % 2 === 1;
              return (
                <article
                  key={cat.id}
                  className={`reveal grid items-center gap-8 lg:grid-cols-[0.9fr_1.1fr] ${
                    flip ? "lg:[&>*:first-child]:order-2" : ""
                  }`}
                >
                  <TiltCard className="edge">
                    <div className="relative overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={art.img}
                        alt={`Œuvre surréaliste — ${cat.title}`}
                        className="w-full object-cover"
                        loading="lazy"
                      />
                      <p className="absolute bottom-0 left-0 border-r border-t border-line bg-base/90 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                        {art.ref} / {cat.sites.length} démos
                      </p>
                    </div>
                  </TiltCard>
                  <div className={flip ? "lg:pr-6" : "lg:pl-6"}>
                    <h3 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
                      {cat.title}
                    </h3>
                    <p className="mt-4 leading-relaxed text-muted">{cat.description}</p>
                    <div className="mt-6 flex flex-wrap gap-2">
                      {cat.sites.map((s) => (
                        <Link
                          key={s.slug}
                          href={`/portfolio/${s.slug}`}
                          className="border border-line bg-surface px-4 py-2 font-mono text-xs uppercase tracking-[0.1em] text-fog transition-colors hover:border-accent hover:text-accent"
                        >
                          {s.name}
                        </Link>
                      ))}
                    </div>
                    <Link
                      href={`/portfolio#${cat.id}`}
                      className="group mt-7 inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-accent"
                    >
                      Voir les démos {cat.short.toLowerCase()}
                      <svg viewBox="0 0 20 20" className="size-4 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                        <path d="M4 10h12M11 5l5 5-5 5" />
                      </svg>
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============ DÉMO EN DIRECT ============ */}
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.4fr]">
          <div className="reveal">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.3em] text-accent">
              Section 03 — Échantillon
            </p>
            <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Cliquez dedans, c&apos;est un vrai site
            </h2>
            <p className="mt-4 leading-relaxed text-muted">
              Filtrez la boutique, remplissez le panier, suivez une commande.
              Les six démos du portfolio fonctionnent comme celles que nous
              livrons : navigation, formulaires, validations, confirmation.
            </p>
            <ul className="mt-6 space-y-3 text-sm">
              {[
                "Écrans ordinateur et téléphone côte à côte",
                "Plein écran dans un onglet, comme un client",
                "Prix en FCFA, adresses de Douala et Yaoundé",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-fog/85">
                  <svg viewBox="0 0 20 20" className="mt-0.5 size-4 shrink-0 text-accent" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
                    <path d="M4 10.5 8 14.5 16 5.5" />
                  </svg>
                  {item}
                </li>
              ))}
            </ul>
            <Link
              href={`/portfolio/${featured.slug}`}
              className="mt-8 inline-flex items-center gap-2 bg-accent px-7 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.12em] text-accent-ink transition-transform hover:-translate-y-0.5"
            >
              Ouvrir {featured.name}
            </Link>
          </div>

          <div className="reveal">
            <BrowserFrame site={featured} />
            <p className="mt-3 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
              Kmer Sneakers — boutique en ligne, 4 pages
            </p>
          </div>
        </div>
      </section>

      {/* ============ CROISSANCE ============ */}
      <section className="border-y border-line bg-surface/40">
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.3em] text-accent">
              Section 04 — Le rythme
            </p>
            <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
              Les quatre premières semaines
            </h2>
            <p className="mt-4 text-muted">
              Puis le même mouvement, chaque mois. C&apos;est écrit dans le
              contrat.
            </p>
          </div>

          <ol className="relative mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <span className="absolute left-0 right-0 top-5 hidden h-px bg-line lg:block" aria-hidden="true" />
            {STEPS.map((step) => (
              <li key={step.num} className="reveal relative">
                <div className="flex size-10 items-center justify-center border border-accent bg-base font-mono text-sm font-bold text-accent">
                  {step.num}
                </div>
                <div className="edge mt-5 h-full p-6">
                  <h3 className="font-display text-lg font-bold tracking-tight">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {step.text}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ============ CTA FINAL — bande surréaliste ============ */}
      <section className="relative overflow-hidden border-b border-line">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/art/cta.png"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-30"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-base via-base/80 to-base/40" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl px-4 py-28 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.3em] text-accent">
              Dernière étape
            </p>
            <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
              Dites-nous ce que vous vendez.
              <br />
              <span className="metal-text">On s&apos;occupe du reste.</span>
            </h2>
            <p className="mt-5 max-w-lg leading-relaxed text-muted">
              Un devis clair en 48 heures, une première version en ligne en
              deux semaines. Écrivez-nous, même sans projet précis.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center bg-accent px-8 py-4 font-mono text-sm font-bold uppercase tracking-[0.12em] text-accent-ink transition-transform hover:-translate-y-0.5"
              >
                Démarrer un projet
              </Link>
              <Link
                href="/portfolio"
                className="inline-flex items-center justify-center border border-fog/25 bg-base/60 px-8 py-4 font-mono text-sm font-semibold uppercase tracking-[0.12em] text-fog backdrop-blur-sm transition-colors hover:border-accent"
              >
                Revoir les démos
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
