import Link from "next/link";
import { BrowserFrame } from "@/components/frames";
import { HomeEnterprise } from "@/components/enterprise-stage";
import { RouteStage } from "@/components/route-stage";
import { ReelStage } from "@/components/reel-stage";
import { MistBand } from "@/components/mist-band";
import { categories, getSite } from "@/lib/sites";

/* Les trois métiers de KINETIC, présentés comme les étages
   du bâtiment : chacun son département, sa page, sa vue écorchée. */
const FLOORS = [
  {
    floor: "1ᵉʳ étage",
    href: "/services/creation",
    kicker: "Département Création",
    title: "On construit votre siège digital",
    text: "Vitrine, boutique, portfolio ou site de services : on part de votre métier, vos prix, vos horaires. Design sur mesure, navigation directe, formulaires et réservations intégrés — testés sur un téléphone d'entrée de gamme, parce que c'est celui de vos clients.",
    points: [
      "Design monté pièce par pièce, jamais un thème acheté",
      "Formulaires, réservations, paniers qui marchent",
      "Livraison accompagnée, formation incluse",
    ],
  },
  {
    floor: "2ᵉ étage",
    href: "/services/contenu",
    kicker: "Département Contenu",
    title: "Chaque semaine, quelque chose de neuf",
    text: "Un site figé fait fuir ; un site vivant ramène. Photos, textes, vidéos courtes : on produit, on publie aux heures qui marchent, vous validez avant mise en ligne. Les tarifs restent à jour, les saisons sont suivies.",
    points: [
      "Reportages photo et vidéos courtes",
      "Pages actualisées au fil des saisons",
      "Calendrier éditorial validé avec vous",
    ],
  },
  {
    floor: "3ᵉ étage",
    href: "/services/community",
    kicker: "Département Community",
    title: "Vos comptes répondent pendant que vous travaillez",
    text: "Publications planifiées, réponses le jour même, modération des commentaires. Le rapport du mois tient sur une page : ce qui a été publié, ce qui a marché, ce qu'on tente ensuite.",
    points: [
      "Publications planifiées chaque semaine",
      "Réponses et modération quotidiennes",
      "Rapport mensuel sur une page",
    ],
  },
];

export default function HomePage() {
  const featured = getSite("kmer-sneakers")!;
  const sites = categories.flatMap((c) => c.sites);

  return (
    <>
      {/* ============ LA JOURNÉE — le bâtiment reste, le jour passe ============ */}
      <HomeEnterprise />

      {/* ============ LES ÉTAGES — chaque métier a son département ============ */}
      <section id="etages" className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="reveal">
            <p className="mono-xs font-medium text-accent">Le bâtiment, étage par étage</p>
            <h2 className="mt-4 max-w-xl font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
              Trois départements sous le même toit
            </h2>
          </div>
          <p className="reveal max-w-sm text-sm leading-relaxed text-muted">
            Un site livré puis abandonné meurt en trois mois. Le contenu sans
            réseaux reste invisible. Les trois ensemble, ça travaille jour et
            nuit — visitez chaque étage pour voir comment.
          </p>
        </div>

        <div className="mt-14 border-t border-line">
          {FLOORS.map((f) => (
            <article
              key={f.floor}
              className="reveal group grid gap-6 border-b border-line py-10 transition-colors md:grid-cols-[90px_1fr_1.2fr] md:gap-10"
            >
              <p className="font-display text-4xl font-extrabold text-line transition-colors group-hover:text-accent md:text-5xl" aria-hidden="true">
                {f.floor.split(" ")[0]}
              </p>
              <div>
                <p className="mono-xs text-accent">{f.kicker}</p>
                <h3 className="mt-3 font-display text-2xl font-bold leading-tight tracking-tight">
                  {f.title}
                </h3>
                <Link
                  href={f.href}
                  className="mt-4 inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-muted transition-colors hover:text-accent"
                >
                  Ouvrir la vue écorchée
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

      {/* ============ LES QUATRE SEMAINES — le chemin qui s'encre ============ */}
      <RouteStage />

      {/* ============ LA BOBINE — six démos, photo par photo ============ */}
      <ReelStage sites={sites} />

      {/* ============ ÉCHANTILLON — une démo en direct ============ */}
      <section className="border-t border-line">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-24 sm:px-6 lg:grid-cols-[1fr_1.4fr] lg:px-8">
          <div className="reveal">
            <p className="mono-xs font-medium text-accent">L&apos;échantillon</p>
            <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Celui-ci n&apos;attend que votre clic
            </h2>
            <p className="mt-4 leading-relaxed text-muted">
              La vitrine ci-contre tourne comme un vrai site : filtrez la
              boutique par pointure, remplissez le panier, suivez la commande
              jusqu&apos;à la remise du colis. Les cinq autres vous attendent
              dans le portfolio.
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
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-accent px-7 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.12em] text-accent-ink transition-transform hover:-translate-y-0.5"
            >
              Ouvrir {featured.name}
            </Link>
          </div>

          <div className="reveal">
            <BrowserFrame site={featured} />
            <p className="mono-xs mt-3 text-center">
              Kmer Sneakers — boutique en ligne, 4 pages
            </p>
          </div>
        </div>
      </section>

      {/* ============ FERMETURE — la nuit de l'atelier ============ */}
      <MistBand />
    </>
  );
}
