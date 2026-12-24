import type { Lang } from "@/lib/prefs";

/* =====================================================================
   KIND — le contenu détaillé des départements (pages services),
   bilingue. Chaque département occupe un étage du bâtiment.
   ===================================================================== */

export type Department = {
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

const fr: Department[] = [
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
    text: "Photos, textes, vidéos courtes, tarifs à jour : on produit le contenu, on le publie aux heures qui travaillent, vous validez avant mise en ligne. Le studio photo de l'étage tourne pendant que vous gérez votre entreprise.",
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
    text: "Publications régulières, réponses aux messages, modération. Vos abonnés reçoivent une réponse le jour même, pas trois semaines plus tard. Et surtout : votre communauté grandit autour de votre identité — des gens qui reviennent et vous recommandent. En fin de mois, un rapport clair : ce qui a marché, ce qu'on tente ensuite.",
    items: [
      "Publications régulières sur vos réseaux",
      "Réponses à la communauté et modération",
      "Lancement et animation de campagnes",
      "Reporting mensuel clair et lisible",
      "Croissance de la communauté et de l'identité",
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

const en: Department[] = [
  {
    id: "creation",
    floor: 1,
    floorLabel: "1st floor — Design & Build",
    num: "01",
    kicker: "Design & Build Department",
    title: "The floor where your site is assembled piece by piece",
    lead: "A fast website, built to sell from the very first visit.",
    text: "Storefront, shop, portfolio or service site: we start from your trade, your prices, your hours. Bespoke design, direct navigation, forms and bookings built in — tested on an entry-level phone, because that's your customers' phone.",
    items: [
      "Bespoke design, aligned with your identity",
      "Responsive: desktop, tablet, phone",
      "Online forms, bookings and quotes",
      "Baseline SEO and performance",
      "Guided launch",
    ],
    weeks: [
      { num: "W1", title: "Listen & diagnose", text: "Your business, your customers, your goals. We identify the site category that fits you in the portfolio." },
      { num: "W2", title: "Structure & design", text: "Key-page mockups, crisp navigation, visual identity applied from logo to button." },
      { num: "W3", title: "Content & features", text: "Copy, photos, forms, carts or bookings: everything wired and tested." },
      { num: "W4", title: "Launch & training", text: "Domain, hosting, go-live, then one hour of training so you're autonomous." },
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
    floorLabel: "2nd floor — Content",
    num: "02",
    kicker: "Content Department",
    title: "The floor that ships something new every week",
    lead: "A frozen website drives people away; a living one brings them back.",
    text: "Photos, copy, short videos, up-to-date prices: we produce the content, publish it at the hours that work, you approve before it goes live. The photo studio on this floor runs while you run your business.",
    items: [
      "Pages and article writing",
      "Visuals, photos and short videos",
      "Monthly editorial calendar",
      "Continuous content updates",
      "Tone and style fit to your audience",
    ],
    weeks: [
      { num: "M1", title: "Tone and raw material", text: "We capture your raw material: products, premises, team, customers. First photo report." },
      { num: "M2", title: "The calendar", text: "Monthly plan approved together: what to publish, when, on which page or account." },
      { num: "Weekly", title: "Production & publishing", text: "Photos, copy, price updates — published at peak-audience hours." },
      { num: "Ongoing", title: "Seasons tracked", text: "Holidays, promotions, new arrivals: your storefront follows the rhythm of your trade." },
    ],
    demos: [
      { slug: "marche-frais", name: "MarchéFrais" },
      { slug: "studio-ini", name: "Studio Ini" },
    ],
  },
  {
    id: "community",
    floor: 3,
    floorLabel: "3rd floor — Community",
    num: "03",
    kicker: "Community Department",
    title: "The floor your accounts answer from, day and night",
    lead: "Your social accounts reply while you work.",
    text: "Regular posts, replies to messages, moderation. Your followers get an answer the same day, not three weeks later. And above all: your community grows around your identity — people who come back and recommend you. At month's end, a clear report: what worked, what we try next.",
    items: [
      "Regular posts on your accounts",
      "Community replies and moderation",
      "Campaign launch and management",
      "A clear, readable monthly report",
      "Community and identity growth",
    ],
    weeks: [
      { num: "M1", title: "State of play", text: "Audit of your accounts: what exists, what works, what's in the way. Numbered goals." },
      { num: "M2", title: "Cruise rhythm", text: "Publishing calendar, first campaign, same-day replies." },
      { num: "Monthly", title: "The one-page report", text: "Published, answered, won, lost — and what we try next month." },
      { num: "Ongoing", title: "The community grows", text: "Followers become customers, customers become ambassadors." },
    ],
    demos: [
      { slug: "santea", name: "Santéa" },
    ],
  },
];

export const DEPARTMENTS: Record<Lang, Department[]> = { fr, en };

export const DEPARTMENT_IDS = fr.map((d) => d.id);

/* Libellés d'interface communs aux pages services. */
export const SERVICES_UI = {
  fr: {
    ctaProject: "Discuter de votre projet",
    ctaAll: "Tous les départements",
    canvasHint: "L'étage du département, seul, posé comme une maquette flottante — déplacez la souris pour l'orienter.",
    itemsTitle: "Ce qui se passe à cet étage",
    itemsHint: "Les livrables concrets du département, tels qu'ils apparaissent dans le contrat.",
    calendarKicker: "Le calendrier",
    calendarTitle: "Comment l'étage se met en route",
    demosKicker: "Sorties de l'atelier",
    demosTitle: "Des sites déjà construits à cet étage",
    demosAll: "Tout le portfolio",
    nextKicker: "Étage suivant",
    nextCta: (label: string) => `Monter au ${label}`,
  },
  en: {
    ctaProject: "Discuss your project",
    ctaAll: "All departments",
    canvasHint: "The department's floor on its own, as a floating model — move the mouse to look around.",
    itemsTitle: "What happens on this floor",
    itemsHint: "The department's concrete deliverables, as they appear in the contract.",
    calendarKicker: "The calendar",
    calendarTitle: "How the floor gets started",
    demosKicker: "Out of the workshop",
    demosTitle: "Sites already built on this floor",
    demosAll: "Full portfolio",
    nextKicker: "Next floor up",
    nextCta: (label: string) => `Go up to the ${label}`,
  },
} as const;
