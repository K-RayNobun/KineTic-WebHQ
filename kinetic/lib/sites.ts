export type DemoPage = {
  label: string;
  file: string;
};

export type DemoSite = {
  slug: string;
  name: string;
  domain: string;
  tagline: string;
  location: string;
  accent: string;
  photo: string;
  pages: DemoPage[];
  intro: string;
  audience: string;
  activity: string;
  expect: string;
  features: string[];
};

export type SiteCategory = {
  id: string;
  title: string;
  short: string;
  description: string;
  sites: DemoSite[];
};

export const categories: SiteCategory[] = [
  {
    id: "commerce",
    title: "Commerce & Boutique en ligne",
    short: "Catalogues, paniers et commandes simulées",
    description:
      "Des vitrines qui vendent : catalogues filtrables, fiches produits, panier interactif et parcours de commande complet, sans la lourdeur d'un e-commerce industriel. Idéal pour les boutiques physiques qui passent au digital.",
    sites: [
      {
        slug: "kmer-sneakers",
        name: "Kmer Sneakers",
        domain: "kmersneakers.cm",
        tagline: "Streetwear et sneakers, livrés en 24h à Douala",
        location: "Akwa, Douala",
        accent: "#FF6B00",
        photo: "/art/reel-kmer-sneakers.jpg",
        pages: [
          { label: "Accueil", file: "index.html" },
          { label: "Boutique", file: "boutique.html" },
          { label: "Livraison", file: "livraison.html" },
          { label: "Contact", file: "contact.html" },
        ],
        intro:
          "Une boutique urbaine et énergique avec catalogue filtrable (marque, pointure, prix), panier en drawer, commande complète et suivi de colis simulé. Le style streetwear jusque dans les moindres détails.",
        audience:
          "Boutiques de mode, sneakers, cosmétiques, accessoires et tout commerce de détail qui veut vendre en ligne avec paiement à la livraison, tout en gardant sa clientèle de proximité.",
        activity:
          "Mise en avant des drops et nouveautés, catalogue de 12 produits avec filtres croisés, panier avec quantités et total, suivi de commande par numéro, zones et tarifs de livraison.",
        expect:
          "On arrive pour un drop précis, on filtre par pointure, on ajoute au panier, on commande avec paiement à la livraison, puis on suit sa commande jusqu'à la remise du colis.",
        features: [
          "Catalogue avec filtres marque / pointure / prix et tri",
          "Panier en drawer avec quantités et total en FCFA",
          "Commande simulée avec numéro de suivi (ex. KMR-58231)",
          "Suivi de commande en timeline animée et FAQ accordéon",
        ],
      },
      {
        slug: "marche-frais",
        name: "MarchéFrais",
        domain: "marchefrais.cm",
        tagline: "Du marché à votre porte, produits frais livrés",
        location: "Bonamoussadi, Douala",
        accent: "#2E7D32",
        photo: "/art/reel-marche-frais.jpg",
        pages: [
          { label: "Accueil", file: "index.html" },
          { label: "Produits", file: "produits.html" },
          { label: "Abonnements", file: "abonnements.html" },
          { label: "Contact", file: "contact.html" },
        ],
        intro:
          "Une épicerie en ligne fraîche et amicale : catalogue par rayons, liste de courses persistante, et formules d'abonnement de paniers hebdomadaires. La promesse du frais local, livré à domicile.",
        audience:
          "Épiceries de quartier, marchés livrés, agriculteurs et coopératives qui veulent vendre leurs produits locaux en ligne et fidéliser leurs clients avec des abonnements récurrents.",
        activity:
          "Catalogue par rayons avec recherche, liste de courses alimentée en un clic, abonnements de paniers comparés (petit, famille, grand) avec fréquence au choix et commande livrée à domicile.",
        expect:
          "On refait ses courses du marché depuis son canapé : on remplit sa liste, on choisit un créneau de livraison, ou on souscrit à un panier hebdomadaire pour ne plus y penser.",
        features: [
          "Catalogue par rayons avec recherche et filtres",
          "Liste de courses avec compteur dans le header et total",
          "3 formules d'abonnement avec bascule de fréquence en direct",
          "Commande et souscription simulées avec confirmation",
        ],
      },
    ],
  },
  {
    id: "creatifs",
    title: "Créatifs & Portfolios",
    short: "Galeries qui vendent vos prestations",
    description:
      "Des portfolios qui ne se contentent pas de montrer : ils filtrent vos travaux, détaillent vos formules et tarifs, et transforment l'admiration en réservation. Faits pour les indépendants et studios créatifs.",
    sites: [
      {
        slug: "lens-douala",
        name: "Lens Douala",
        domain: "lensdouala.cm",
        tagline: "Photographe : portraits, mariages, urbain",
        location: "Bonapriso, Douala",
        accent: "#D9A441",
        photo: "/art/reel-lens-douala.jpg",
        pages: [
          { label: "Accueil", file: "index.html" },
          { label: "Portfolio", file: "portfolio.html" },
          { label: "Prestations", file: "prestations.html" },
          { label: "Contact", file: "contact.html" },
        ],
        intro:
          "Un portfolio minimal et élégant, façon galerie d'art. Les clichés se filtrent par série, s'ouvrent en lightbox, et les formules tarifées mènent directement à un formulaire de réservation de shooting.",
        audience:
          "Photographes, vidéastes, illustrateurs et tout créatif dont le métier se vend par l'image, qui a besoin d'une vitrine sobre qui laisse la place au travail et convertit les visiteurs en clients.",
        activity:
          "Présentation du parcours et du matériel, galerie filtrable (portraits, mariages, urbain, événements) avec lightbox complète, trois formules tarifées en FCFA et réservation de shooting.",
        expect:
          "On évalue le niveau en scrollant la galerie, on vérifie les styles et les tarifs, puis on réserve un shooting portrait ou on demande un devis pour un mariage.",
        features: [
          "Galerie filtrable par série avec lightbox clavier complète",
          "3 formules tarifées (portrait, mariage, événementiel)",
          "Réservation de shooting avec validation et référence",
          "Chiffres clés et parcours présentés avec sobriété",
        ],
      },
      {
        slug: "studio-ini",
        name: "Studio Ini",
        domain: "studioini.cm",
        tagline: "Design graphique : logos, identités, affiches",
        location: "Bastos, Yaoundé",
        accent: "#6C4DF6",
        photo: "/art/reel-studio-ini.jpg",
        pages: [
          { label: "Accueil", file: "index.html" },
          { label: "Projets", file: "projets.html" },
          { label: "Services", file: "services.html" },
          { label: "Contact", file: "contact.html" },
        ],
        intro:
          "Un site audacieux et coloré pour un studio de design : études de cas en fiches détaillées, services tarifés et surtout un simulateur de devis qui calcule le prix du projet en temps réel.",
        audience:
          "Studios de design, agences créatives, freelances en branding et communication qui veulent se démarquer par un site à leur image et qualifier leurs prospects avec un devis estimé avant le premier contact.",
        activity:
          "Présentation percutante du studio, études de cas filtrables par type (logo, identité, affiche, web), grille tarifaire et simulateur de devis interactif avec options et urgence.",
        expect:
          "On juge le talent du studio sur ses réalisations, on estime le prix de son projet en 30 secondes avec le simulateur, puis on envoie une demande de devis qualifiée.",
        features: [
          "Études de cas filtrables avec fiches détaillées en modale",
          "Simulateur de devis avec calcul du prix en direct (options, urgence)",
          "Grille de services avec prix indicatifs en FCFA",
          "Process créatif expliqué en 4 étapes",
        ],
      },
    ],
  },
  {
    id: "business",
    title: "Services & Business",
    short: "Confiance, rendez-vous et outils métier",
    description:
      "Des sites corporate qui inspirent confiance et travaillent pour l'entreprise : catalogues de biens, prises de rendez-vous médicales, estimations en ligne. Le site devient un premier employé qui ne dort jamais.",
    sites: [
      {
        slug: "immoplus",
        name: "ImmoPlus",
        domain: "immoplus.cm",
        tagline: "Agence immobilière : vente, location, gestion",
        location: "Bonanjo, Douala",
        accent: "#C9A24B",
        photo: "/art/reel-immoplus.jpg",
        pages: [
          { label: "Accueil", file: "index.html" },
          { label: "Biens", file: "biens.html" },
          { label: "Estimation", file: "estimation.html" },
          { label: "Contact", file: "contact.html" },
        ],
        intro:
          "Un site corporate haut de gamme pour une agence immobilière : recherche rapide depuis l'accueil, catalogue de 12 biens filtrable, fiches détaillées avec visite planifiable et estimateur de valeur en ligne.",
        audience:
          "Agences immobilières, promoteurs, gestionnaires de biens et syndics qui veulent exposer leur portefeuille en ligne, qualifier les acheteurs et recevoir des mandats d'estimation.",
        activity:
          "Recherche par type, ville et budget, catalogue de biens avec fiches détaillées et planification de visite, estimateur de valeur au m2 par quartier avec fourchette, présentation des 4 agences.",
        expect:
          "On cherche une villa à Bonanjo dans son budget, on compare les surfaces et les prix, on planifie une visite, ou on estime son propre bien avant de le confier à l'agence.",
        features: [
          "Recherche rapide depuis l'accueil vers le catalogue filtré",
          "12 biens avec fiches détaillées et planification de visite",
          "Estimateur de valeur animé basé sur les prix au m2 par quartier",
          "4 agences présentées avec horaires et formulaire complet",
        ],
      },
      {
        slug: "santea",
        name: "Santéa",
        domain: "cliniquesantea.cm",
        tagline: "Clinique privée : consultations et rendez-vous",
        location: "Bonapriso, Douala",
        accent: "#0E7C7B",
        photo: "/art/reel-santea.jpg",
        pages: [
          { label: "Accueil", file: "index.html" },
          { label: "Spécialités", file: "specialites.html" },
          { label: "Rendez-vous", file: "rendez-vous.html" },
          { label: "Contact", file: "contact.html" },
        ],
        intro:
          "Un site médical clair et rassurant : spécialités présentées avec leurs médecins et plannings, et un parcours de prise de rendez-vous en 3 étapes avec mini-calendrier et confirmation avec numéro de dossier.",
        audience:
          "Cliniques privées, cabinets de groupe, laboratoires et centres de santé qui veulent désengorger leur accueil téléphonique en laissant les patients prendre rendez-vous en ligne à toute heure.",
        activity:
          "Présentation des 6 départements et de leurs médecins, plannings hebdomadaires et tarifs de consultation par spécialité, prise de rendez-vous guidée avec calendrier des créneaux disponibles.",
        expect:
          "On vérifie si la spécialité existe et le prix de la consultation, on choisit son médecin, on prend un rendez-vous pour un créneau libre et on repart avec un numéro de confirmation.",
        features: [
          "Prise de rendez-vous en 3 étapes avec barre de progression",
          "Mini-calendrier des 14 prochains jours avec créneaux",
          "6 spécialités avec médecins, plannings et tarifs en FCFA",
          "Confirmation avec numéro de dossier et récapitulatif",
        ],
      },
    ],
  },
];

export type FlatSite = DemoSite & { category: SiteCategory };

export const allSites: FlatSite[] = categories.flatMap((category) =>
  category.sites.map((site) => ({ ...site, category }))
);

export function getSite(slug: string): FlatSite | undefined {
  return allSites.find((s) => s.slug === slug);
}

export function demoUrl(slug: string, file = "index.html"): string {
  return `/demos/${slug}/${file}`;
}

export function siteIndex(site: DemoSite): number {
  return allSites.findIndex((s) => s.slug === site.slug);
}
