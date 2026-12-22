import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DepartmentCanvas } from "@/components/department-stage";

/* =====================================================================
   Pages départements — chaque service de KINETIC occupe un étage du
   bâtiment. La maquette s'ouvre sur l'étage concerné : toiture effacée,
   verre limpide, collaborateurs au travail, reste du bâtiment fantôme.
   ===================================================================== */

type Department = {
  id: string;
  floor: number;
  floorLabel: string;
  num: string;
  kicker: string;
  title: string;
  lead: string;
  text: string;
  items: string[];
  weeks: { num: string; title: string; text: string }[];
  demos: { slug: string; name: string }[];
};

const DEPARTMENTS: Department[] = [
  {
    id: "creation",
    floor: 1,
    floorLabel: "1er étage — Département Création",
    num: "01",
    kicker: "Département Création",
    title: "L'étage où votre site se construit pièce par pièce",
    lead: "Un site rapide, pensé pour vendre dès la première visite.",
    text: "Vitrine, boutique, portfolio ou site de services : on part de votre métier, vos prix, vos horaires. Design sur mesure, navigation directe, formulaires et réservations intégrés — testés sur un téléphone d'entrée de gamme, parce que c'est celui de vos clients.",
    items: [
      "Design sur mesure, aligné à votre identité",
      "Responsive : ordinateur, tablette, téléphone",
      "Formulaires, réservations et devis en ligne",
      "Référencement de base et performances",
      "Mise en ligne accompagnée",
    ],
    weeks: [
      { num: "S1", title: "Écoute & diagnostic", text: "Votre activité, vos clients, vos objectifs. On identifie la catégorie de site qui vous correspond dans le portfolio." },
      { num: "S2", title: "Structure & design", text: "Maquettes des pages clés, navigation au cordeau, identité visuelle appliquée du logo au bouton." },
      { num: "S3", title: "Contenus & fonctionnalités", text: "Textes, photos, formulaires, paniers ou réservations : tout est branché et testé." },
      { num: "S4", title: "Mise en ligne & formation", text: "Nom de domaine, hébergement, mise en ligne, puis une heure de formation pour être autonome." },
    ],
    demos: [
      { slug: "kmer-sneakers", name: "Kmer Sneakers" },
      { slug: "lens-douala", name: "Lens Douala" },
      { slug: "immoplus", name: "ImmoPlus" },
    ],
  },
  {
    id: "contenu",
    floor: 2,
    floorLabel: "2e étage — Département Contenu",
    num: "02",
    kicker: "Département Contenu",
    title: "L'étage qui produit quelque chose de neuf chaque semaine",
    lead: "Un site figé fait fuir ; un site vivant ramène.",
    text: "Photos, textes, vidéos courtes, tarifs à jour : on produit le contenu, on le publie aux heures qui marchent, vous validez avant mise en ligne. Le studio photo de l'étage tourne pendant que vous gérez votre entreprise.",
    items: [
      "Rédaction de pages et d'articles",
      "Visuels, photos et vidéos courtes",
      "Calendrier éditorial mensuel",
      "Mise à jour continue des contenus",
      "Ton et style adaptés à votre audience",
    ],
    weeks: [
      { num: "M1", title: "Le ton et la matière", text: "On capture votre matière première : produits, locaux, équipe, clients. Premier reportage photo." },
      { num: "M2", title: "Le calendrier", text: "Plan mensuel validé ensemble : quoi publier, quand, sur quelle page ou quel réseau." },
      { num: "Chaque semaine", title: "Production & publication", text: "Photos, textes, mises à jour de tarifs — publiés aux heures de forte audience." },
      { num: "En continu", title: "Suivi des saisons", text: "Fêtes, promotions, nouveautés : la vitrine suit le rythme de votre métier." },
    ],
    demos: [
      { slug: "marche-frais", name: "MarchéFrais" },
      { slug: "studio-ini", name: "Studio Ini" },
    ],
  },
  {
    id: "community",
    floor: 3,
    floorLabel: "3e étage — Département Community",
    num: "03",
    kicker: "Département Community",
    title: "L'étage d'où vos comptes répondent jour et nuit",
    lead: "Vos réseaux répondent pendant que vous travaillez.",
    text: "Publications régulières, réponses aux messages, modération. Vos abonnés reçoivent une réponse le jour même, pas trois semaines plus tard. En fin de mois, un rapport clair : ce qui a marché, ce qu'on tente ensuite.",
    items: [
      "Publications régulières sur vos réseaux",
      "Réponses à la communauté et modération",
      "Lancement et animation de campagnes",
      "Reporting mensuel clair et lisible",
      "Croissance progressive de l'audience",
    ],
    weeks: [
      { num: "M1", title: "L'état des lieux", text: "Audit de vos comptes : ce qui existe, ce qui marche, ce qui freine. Objectifs chiffrés." },
      { num: "M2", title: "Le rythme de croisière", text: "Calendrier de publications, première campagne, réponses le jour même." },
      { num: "Chaque mois", title: "Le rapport d'une page", text: "Publié, répondu, gagné, perdu — et ce qu'on tente le mois suivant." },
      { num: "En continu", title: "La communauté grandit", text: "Les abonnés deviennent des clients, les clients deviennent des ambassadeurs." },
    ],
    demos: [
      { slug: "santea", name: "Santéa" },
    ],
  },
];

export function generateStaticParams() {
  return DEPARTMENTS.map((d) => ({ id: d.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const dept = DEPARTMENTS.find((d) => d.id === id);
  if (!dept) return {};
  return {
    title: dept.kicker,
    description: dept.lead,
  };
}

export default async function DepartmentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const dept = DEPARTMENTS.find((d) => d.id === id);
  if (!dept) notFound();
  const next = DEPARTMENTS[(DEPARTMENTS.indexOf(dept) + 1) % DEPARTMENTS.length];

  return (
    <>
      {/* ============ LA VUE ÉCORCHÉE DU DÉPARTEMENT ============ */}
      <section className="relative">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 pb-16 pt-10 sm:px-6 lg:grid-cols-[1fr_1.15fr] lg:gap-14 lg:px-8">
          <div>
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
                Discuter de votre projet
              </Link>
              <Link
                href="/services"
                className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-7 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.12em] text-fog transition-colors hover:border-accent"
              >
                Tous les départements
              </Link>
            </div>
          </div>

          <div className="relative">
            <DepartmentCanvas
              floor={dept.floor}
              label={`Vue écorchée — ${dept.floorLabel}`}
              className="h-[420px] rounded-2xl sm:h-[520px] lg:h-[600px]"
            />
            <p className="mono-xs mt-3 text-center text-muted">
              Le bâtiment s&apos;ouvre sur l&apos;étage du département —
              déplacez la souris pour l&apos;orienter.
            </p>
          </div>
        </div>
      </section>

      {/* ============ CE QUI SE PASSE À CET ÉTAGE ============ */}
      <section className="border-t border-line bg-surface2/60">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="reveal flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <h2 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              Ce qui se passe à cet étage
            </h2>
            <p className="max-w-sm text-sm leading-relaxed text-muted">
              Les livrables concrets du département, tels qu&apos;ils
              apparaissent dans le contrat.
            </p>
          </div>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {dept.items.map((item) => (
              <li
                key={item}
                className="reveal edge tilt-plate rounded-xl p-5 text-sm leading-relaxed"
              >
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
            <p className="mono-xs font-medium text-accent">Le calendrier</p>
            <h2 className="mt-4 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              Comment l&apos;étage se met en route
            </h2>
          </div>
          <div className="mt-10 grid gap-6 border-t border-line pt-8 md:grid-cols-4">
            {dept.weeks.map((w) => (
              <div key={w.num} className="reveal">
                <p className="font-display text-3xl font-extrabold text-line" aria-hidden="true">
                  {w.num}
                </p>
                <h3 className="mt-2 font-display text-base font-bold leading-snug">{w.title}</h3>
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
            <p className="mono-xs font-medium text-accent">Sorties de l&apos;atelier</p>
            <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight">
              Des sites déjà construits à cet étage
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
                Tout le portfolio
              </Link>
            </div>
          </div>

          <div className="reveal edge rounded-xl p-7">
            <p className="mono-xs text-accent">Étage suivant</p>
            <Link href={`/services/${next.id}`} className="group mt-3 block">
              <h3 className="font-display text-xl font-bold leading-tight tracking-tight transition-colors group-hover:text-accent">
                {next.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{next.lead}</p>
              <p className="mt-4 inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-muted transition-colors group-hover:text-accent">
                Monter au {next.floorLabel.split(" — ")[0].toLowerCase()}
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
