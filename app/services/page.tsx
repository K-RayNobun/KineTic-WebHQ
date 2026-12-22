import type { Metadata } from "next";
import Link from "next/link";
import { DepartmentCanvas } from "@/components/department-stage";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Création de sites web, contenu hebdomadaire, community management et maintenance : un seul contrat KINETIC, un seul interlocuteur à Douala.",
};

/* Chaque service occupe son étage du bâtiment. */
const FLOOR_LABEL: Record<string, string> = {
  creation: "1er étage",
  contenu: "2e étage",
  community: "3e étage",
};

const SERVICES = [
  {
    id: "creation",
    num: "01",
    title: "Création de sites web",
    lead: "Un site rapide, pensé pour vendre dès la première visite.",
    text: "Vitrine, boutique, portfolio ou site de services : on part de votre métier, vos prix, vos horaires. Design sur mesure, navigation directe, formulaires et réservations intégrés — testés sur un téléphone d'entrée de gamme, parce que c'est celui de vos clients.",
    items: [
      "Design sur mesure, aligné à votre identité",
      "Responsive : ordinateur, tablette, téléphone",
      "Formulaires, réservations et devis en ligne",
      "Référencement de base et performances",
      "Mise en ligne accompagnée",
    ],
  },
  {
    id: "contenu",
    num: "02",
    title: "Génération de contenu",
    lead: "Chaque semaine, quelque chose de neuf à lire ou voir.",
    text: "Photos, textes, vidéos courtes, tarifs à jour. Un site figé fait fuir les visiteurs ; un site vivant les ramène. On produit le contenu, on le publie aux heures qui marchent, vous validez avant mise en ligne.",
    items: [
      "Rédaction de pages et d'articles",
      "Visuels, photos et vidéos courtes",
      "Calendrier éditorial mensuel",
      "Mise à jour continue des contenus",
      "Ton et style adaptés à votre audience",
    ],
  },
  {
    id: "community",
    num: "03",
    title: "Community management",
    lead: "Vos réseaux répondent pendant que vous travaillez.",
    text: "Publications régulières, réponses aux messages, modération. Vos abonnés reçoivent une réponse le jour même, pas trois semaines plus tard. En fin de mois, un rapport clair : ce qui a marché, ce qui n'a pas marché, ce qu'on tente ensuite.",
    items: [
      "Publications régulières sur vos réseaux",
      "Réponses à la communauté et modération",
      "Lancement et animation de campagnes",
      "Reporting mensuel clair et lisible",
      "Croissance progressive de l'audience",
    ],
  },
];

const FORMULES = [
  {
    name: "Site seul",
    tagline: "La base solide",
    items: [
      "Création de votre site web",
      "Design sur mesure",
      "Mise en ligne complète",
      "Formation à la prise en main",
    ],
    highlight: false,
  },
  {
    name: "Site + Contenu",
    tagline: "Le site qui vit",
    items: [
      "Création de votre site web",
      "Contenu produit et publié",
      "Calendrier éditorial",
      "Mises à jour régulières",
    ],
    highlight: false,
  },
  {
    name: "Firme complète",
    tagline: "La croissance continue",
    items: [
      "Création de votre site web",
      "Génération de contenu",
      "Community management",
      "Maintenance et suivi",
    ],
    highlight: true,
  },
];

const PROCESS = [
  {
    num: "1",
    title: "Écoute & diagnostic",
    text: "On comprend votre activité, vos clients et vos objectifs, puis on identifie la catégorie de site qui vous correspond dans notre portfolio.",
  },
  {
    num: "2",
    title: "Création",
    text: "Conception et réalisation de votre site : structure, design, contenus et fonctionnalités. Vous validez chaque étape.",
  },
  {
    num: "3",
    title: "Contenu & réseaux",
    text: "Selon votre formule, nous produisons le contenu et animons vos réseaux sociaux pour installer une présence régulière.",
  },
  {
    num: "4",
    title: "Croissance continue",
    text: "Le site est maintenu, le contenu se renouvelle, la présence en ligne se développe mois après mois. C'est le cœur du nouveau style de service.",
  },
];

export default function ServicesPage() {
  return (
    <>
      {/* EN-TETE — la maquette du siège, bâtiment fermé */}
      <section className="relative overflow-hidden border-b border-line">
        <div className="bg-grid absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 pb-14 pt-16 sm:px-6 md:pt-20 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:px-8">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.3em] text-accent">
              Services — le contrat
            </p>
            <h1 className="mt-4 max-w-3xl font-display text-4xl font-extrabold leading-[1.02] tracking-tight sm:text-6xl">
              Le site, le contenu,
              <br />
              <span className="metal-text">les réseaux — un contrat</span>
            </h1>
            <p className="mt-5 max-w-xl leading-relaxed text-muted">
              Un prestataire livre un site et disparaît. KINETIC enchaîne :
              création, contenu, animation, maintenance. Vous n&apos;avez qu&apos;un
              interlocuteur, et quelque chose de neuf chaque semaine. Chaque
              métier a son étage — ouvrez la vue écorchée qui vous intéresse.
            </p>
          </div>
          <div className="relative">
            <DepartmentCanvas
              floor={null}
              label="Le siège KINETIC — vue d'ensemble"
              className="h-[340px] rounded-2xl sm:h-[440px]"
            />
          </div>
        </div>
      </section>

      {/* SERVICES DETAILLES */}
      <section className="mx-auto max-w-7xl space-y-16 px-4 py-20 sm:px-6 lg:px-8">
        {SERVICES.map((service) => (
          <article
            key={service.id}
            id={service.id}
            className="reveal edge scroll-mt-24 grid gap-8 p-8 sm:p-12 lg:grid-cols-[1fr_1.2fr] lg:gap-14"
          >
            <div>
              <p className="font-mono text-xs font-bold tracking-[0.2em] text-accent">{service.num}</p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                {service.title}
              </h2>
              <p className="mt-4 text-lg font-medium text-fog/90">{service.lead}</p>
              <Link
                href={`/services/${service.id}`}
                className="group mt-6 inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-muted transition-colors hover:text-accent"
              >
                {FLOOR_LABEL[service.id]} — ouvrir la vue écorchée
                <svg viewBox="0 0 20 20" className="size-3.5 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                  <path d="M4 10h12m0 0-5-5m5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            </div>
            <div>
              <p className="leading-relaxed text-muted">{service.text}</p>
              <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
                {service.items.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-fog/85">
                    <svg viewBox="0 0 20 20" className="mt-0.5 size-4 shrink-0 text-accent" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
                      <path d="M4 10.5 8 14.5 16 5.5" />
                    </svg>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}

        {/* MAINTENANCE / CROISSANCE */}
        <article
          id="croissance"
          className="reveal scroll-mt-24 overflow-hidden border border-accent/40 bg-gradient-to-br from-surface to-surface2 p-8 sm:p-12"
        >
          <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr] lg:gap-14">
            <div>
              <p className="font-mono text-xs font-bold tracking-[0.2em] text-accent">+</p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                Maintenance & croissance continue
              </h2>
              <p className="mt-4 text-lg font-medium text-fog/90">
                Ce qui change vraiment tout.
              </p>
            </div>
            <div>
              <p className="leading-relaxed text-muted">
                Croissance, chez KINETIC, veut dire une chose simple : au fur
                et à mesure, le site est maintenu, et la présence sur les
                réseaux sociaux se développe pour ceux qui ont souscrit au
                community management. Chaque mois, votre firme en ligne est un
                peu plus active, un peu plus visible, un peu plus crédible
                qu&apos;au mois dernier.
              </p>
              <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
                {[
                  "Maintenance technique du site",
                  "Sécurité et mises à jour",
                  "Suivi des performances",
                  "Évolutions et améliorations",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-fog/85">
                    <svg viewBox="0 0 20 20" className="mt-0.5 size-4 shrink-0 text-accent" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
                      <path d="M4 10.5 8 14.5 16 5.5" />
                    </svg>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </article>
      </section>

      {/* FORMULES */}
      <section className="border-y border-line bg-surface/40">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.3em] text-accent">
              Formules
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-5xl">
              Composez votre firme en ligne
            </h2>
            <p className="mt-4 text-muted">
              Chaque formule s&apos;adapte à votre situation. Le détail et les
              tarifs se définissent ensemble, selon votre activité et vos
              ambitions.
            </p>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {FORMULES.map((formule) => (
              <div
                key={formule.name}
                className={`flex flex-col border p-8 ${
                  formule.highlight
                    ? "border-accent bg-accent/10"
                    : "border-line bg-surface"
                }`}
              >
                {formule.highlight && (
                  <p className="mb-3 inline-block self-start bg-accent px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-accent-ink">
                    Recommandé
                  </p>
                )}
                <h3 className="font-display text-2xl font-bold tracking-tight">
                  {formule.name}
                </h3>
                <p className="mt-1 text-sm text-muted">{formule.tagline}</p>
                <ul className="mt-6 flex-1 space-y-3">
                  {formule.items.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-fog/85">
                      <svg viewBox="0 0 20 20" className="mt-0.5 size-4 shrink-0 text-accent" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
                        <path d="M4 10.5 8 14.5 16 5.5" />
                      </svg>
                      {item}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/contact"
                  className={`mt-8 block py-3 text-center font-mono text-xs font-bold uppercase tracking-[0.1em] transition-transform hover:-translate-y-0.5 ${
                    formule.highlight
                      ? "bg-accent text-accent-ink"
                      : "border border-line text-fog hover:border-accent"
                  }`}
                >
                  Discuter de cette formule
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PROCESS */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.3em] text-accent">
            Déroulement
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-5xl">
            Comment ça se passe
          </h2>
        </div>
        <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PROCESS.map((step) => (
            <li key={step.num} className="reveal edge p-7">
              <div className="flex size-11 items-center justify-center border border-accent bg-accent font-mono text-lg font-bold text-accent-ink">
                {step.num}
              </div>
              <h3 className="mt-5 font-display text-xl font-bold tracking-tight">{step.title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-muted">{step.text}</p>
            </li>
          ))}
        </ol>

        <div className="mt-14 text-center">
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 bg-accent px-8 py-4 font-mono text-sm font-bold uppercase tracking-[0.12em] text-accent-ink transition-transform hover:-translate-y-0.5"
          >
            Démarrer un projet
            <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
              <path d="M4 10h12M11 5l5 5-5 5" />
            </svg>
          </Link>
        </div>
      </section>
    </>
  );
}
