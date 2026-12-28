import type { Lang } from "@/lib/prefs";

/* =====================================================================
   KIND — tout le texte du site, bilingue FR / EN.
   Ton : professionnel, réaliste, direct. Vouvoiement.
   Marché : Cameroun (Douala / Yaoundé).
   ===================================================================== */

/* Les sections de la journée — chaque section a sa propre structure,
   rien ne se répète : split, stats, grille, timeline, citation, tableau,
   FAQ, CTA plein écran. */
export type Section =
  | {
      kind: "hero";
      clock: string;
      kicker: string;
      title: string;
      text: string;
      cta: { label: string; href: string };
      micro?: string;
    }
  | {
      kind: "stats";
      clock: string;
      kicker: string;
      title: string;
      note: string;
      items: Array<{ value: string; label: string }>;
    }
  | {
      kind: "split";
      clock: string;
      kicker: string;
      title: string;
      text: string;
      bullets: string[];
      cta: { label: string; href: string };
    }
  | {
      kind: "grid";
      clock: string;
      kicker: string;
      title: string;
      cards: Array<{ tag: string; title: string; text: string; href: string }>;
      cta: { label: string; href: string };
    }
  | {
      kind: "timeline";
      clock: string;
      kicker: string;
      title: string;
      steps: Array<{ title: string; text: string }>;
    }
  | {
      kind: "quote";
      clock: string;
      kicker: string;
      quote: string;
      author: string;
      role: string;
      cta: { label: string; href: string };
    }
  | {
      kind: "table";
      clock: string;
      kicker: string;
      title: string;
      columns: string[];
      rows: Array<[string, string, string, string]>;
    }
  | {
      kind: "faq";
      clock: string;
      kicker: string;
      title: string;
      items: Array<{ q: string; a: string }>;
    }
  | {
      kind: "cta";
      clock: string;
      kicker: string;
      title: string;
      text: string;
      cta: { label: string; href: string };
      micro?: string;
    };

export type ServiceContent = {
  id: string;
  floorLabel: string;
  floor: number;
  kicker: string;
  title: string;
  text: string;
  points: string[];
  workers: string;
};

const fr = {
  brand: "KIND",
  tagline: "Le siège digital de votre entreprise",
  location: "Douala · Cameroun",
  nav: [
    { href: "/", label: "Accueil" },
    { href: "/services", label: "Services" },
    { href: "/portfolio", label: "Maquettes" },
    { href: "/motion", label: "Motion" },
    { href: "/contact", label: "Contact" },
  ],
  navCta: "Démarrer le projet",
  langSwitch: "EN",
  prefsOpen: "Personnaliser le style",
  prefsTitle: "Votre KIND, à votre goût",
  prefsPalette: "Palette",
  prefsTypography: "Typographie",
  landing: {
    clockHint: "Douala — journée de travail",
    scrollHint: "Faites défiler la journée",
    chapters: [
      {
        kind: "hero",
        clock: "07:40",
        kicker: "Le matin, votre entreprise ouvre",
        title: "Votre entreprise travaille dur. On ne la voit simplement pas.",
        text: "Vous livrez, vous servez, vous enchaînez les journées. Mais les nouveaux clients vont vers ceux qu'ils trouvent en ligne. KIND construit le siège digital qui vous rend visible — et le fait vivre, jour et nuit.",
        cta: { label: "Diagnostiquer mon entreprise", href: "/quiz" },
        micro: "3 minutes · 100 % gratuit · résultat immédiat",
      },
      {
        kind: "stats",
        clock: "09:10",
        kicker: "Avant d’appeler, ils cherchent",
        title: "Votre réputation se joue avant votre première parole",
        note: "Des repères concrets — pas des promesses de brochure.",
        items: [
          { value: "83 %", label: "des clients se renseignent en ligne avant d’acheter" },
          { value: "3 mois", label: "durée de vie d’un site livré puis abandonné" },
          { value: "48 h", label: "pour qu’un prospect devienne un client — ou cherche ailleurs" },
          { value: "24/7", label: "votre siège répond pendant que vous dormez" },
        ],
      },
      {
        kind: "split",
        clock: "10:50",
        kicker: "Le diagnostic mesure quatre étages",
        title: "Quatre questions directes, zéro blabla",
        text: "Pas un quiz de diversion : un vrai diagnostic. Vous savez exactement où votre entreprise tient debout — et où elle fuit.",
        bullets: [
          "Finances — un vrai marché, une marge qui finance la croissance ?",
          "Ventes — ça se vend facilement, ou c'est un casse-tête pour convertir ?",
          "Réseaux — votre présence actuelle, mesurée sans complaisance",
          "Identité — démarquée de la concurrence, ou généraliste de plus ?",
        ],
        cta: { label: "Voir les quatre étages", href: "/quiz" },
      },
      {
        kind: "grid",
        clock: "13:20",
        kicker: "Le chantier avance",
        title: "Trois départements sous le même toit",
        cards: [
          {
            tag: "Étage 1",
            title: "Création",
            text: "Votre site construit sur mesure — navigation directe, formulaires et réservations qui marchent, testé sur le téléphone de vos clients.",
            href: "/services/creation",
          },
          {
            tag: "Étage 2",
            title: "Contenu",
            text: "Photos, textes, vidéos courtes : chaque semaine, quelque chose de neuf sur votre siège. Un site figé fait fuir ; un site vivant ramène.",
            href: "/services/contenu",
          },
          {
            tag: "Étage 3",
            title: "Community",
            text: "Publications planifiées, réponses le jour même, une communauté qui se reconnaît chez vous — et vous recommande.",
            href: "/services/community",
          },
        ],
        cta: { label: "Visiter les départements", href: "/services" },
      },
      {
        kind: "timeline",
        clock: "15:00",
        kicker: "La méthode",
        title: "Cinq étapes, aucune case noire",
        steps: [
          { title: "Diagnostic", text: "Votre scorecard en 3 minutes — on regarde vos quatre étages en face." },
          { title: "Plan", text: "On choisit l’étage prioritaire : ce qui rapporte d’abord, pas ce qui brille d’abord." },
          { title: "Construction", text: "Site, contenus, réseaux — livrés en dix jours ouvrés, testés sur un téléphone d’entrée de gamme." },
          { title: "Vie", text: "Chaque semaine, du neuf : pages à jour, publications, réponses le jour même." },
          { title: "Croissance", text: "Un rapport par mois sur une page : ce qui a marché, ce qu’on corrige." },
        ],
      },
      {
        kind: "quote",
        clock: "17:10",
        kicker: "Ils ont allumé leur étage",
        quote: "Mes clientes arrivent en connaissant déjà mes prix et mes disponibilités. La page fait le tri, je fais les cheveux.",
        author: "Mireille N.",
        role: "Salon de coiffure, Douala",
        cta: { label: "Visiter les maquettes", href: "/portfolio" },
      },
      {
        kind: "table",
        clock: "18:40",
        kicker: "Le comparatif, sans détour",
        title: "Trois chemins — un seul qui reste debout",
        columns: ["", "Faire seul", "Cabinet classique", "KIND"],
        rows: [
          ["Délai de lancement", "Des mois", "4–8 semaines", "10 jours ouvrés"],
          ["Site vivant", "Non", "Sur devis", "Inclus"],
          ["Contenus réguliers", "Quand vous avez le temps", "Facturés au détail", "Chaque semaine"],
          ["Réseaux animés", "En bonus, rarement", "Rarement", "Chaque jour"],
          ["Interlocuteur", "Vous, seul", "Chef de projet", "Une seule équipe"],
          ["Prix", "Votre temps", "Élevé, opaque", "Annoncé avant de commencer"],
        ],
      },
      {
        kind: "faq",
        clock: "20:00",
        kicker: "Les questions directes",
        title: "Ce qu’on nous demande le soir",
        items: [
          {
            q: "Combien coûte un siège digital ?",
            a: "Le diagnostic est gratuit. Ensuite, le prix dépend de vos étages prioritaires : vous recevez un montant en FCFA, annoncé avant de commencer, sans frais cachés.",
          },
          {
            q: "En combien de temps mon site est-il en ligne ?",
            a: "Un siège complet est livré en dix jours ouvrés. Pour un événement, la version express prend une semaine.",
          },
          {
            q: "Je n'ai ni photos ni logo. C'est grave ?",
            a: "Non. Le département Contenu réalise le reportage photo, les textes et votre identité à partir de votre métier.",
          },
          {
            q: "Et après la livraison ?",
            a: "Le bâtiment vit : contenus chaque semaine, réseaux animés, rapport mensuel. Vous validez tout avant publication.",
          },
        ],
      },
      {
        kind: "cta",
        clock: "21:20",
        kicker: "La nuit tombe sur Douala",
        title: "Votre vitrine, elle, ne dort jamais",
        text: "Devis, réservations, messages : pendant que la ville s'éteint, votre siège continue de recevoir. Demain matin, tout vous attend. Allumez votre étage.",
        cta: { label: "Allumer mon étage", href: "/contact" },
      },
    ] satisfies Section[],
  },
  services: {
    heroKicker: "Le bâtiment, étage par étage",
    heroTitle: "Trois départements sous le même toit",
    heroText:
      "Un site livré puis abandonné meurt en trois mois. Le contenu sans réseaux reste invisible. Les trois ensemble, ça travaille jour et nuit — ouvrez chaque étage pour voir comment.",
    openCutaway: "Ouvrir la vue écorchée",
    closedLabel: "Bâtiment fermé",
    back: "Retour aux départements",
    list: [
      {
        id: "creation",
        floorLabel: "1ᵉʳ étage",
        floor: 1,
        kicker: "Département Création",
        title: "On construit votre siège digital",
        text: "Vitrine, boutique, portfolio ou site de services : on part de votre métier, vos prix, vos horaires. Design monté pièce par pièce, navigation directe, formulaires et réservations intégrés — testés sur un téléphone d'entrée de gamme, parce que c'est celui de vos clients.",
        points: [
          "Design sur mesure, jamais un thème acheté",
          "Formulaires, réservations, paniers qui marchent",
          "Livraison accompagnée, formation incluse",
        ],
        workers: "L'équipe Création au travail",
      },
      {
        id: "contenu",
        floorLabel: "2ᵉ étage",
        floor: 2,
        kicker: "Département Contenu",
        title: "Chaque semaine, quelque chose de neuf",
        text: "Un site figé fait fuir ; un site vivant ramène. Photos, textes, vidéos courtes : on produit, on publie aux heures qui travaillent, vous validez avant mise en ligne. Les tarifs restent à jour, les saisons sont suivies.",
        points: [
          "Reportages photo et vidéos courtes",
          "Pages actualisées au fil des saisons",
          "Calendrier éditorial validé avec vous",
        ],
        workers: "L'équipe Contenu au studio",
      },
      {
        id: "community",
        floorLabel: "3ᵉ étage",
        floor: 3,
        kicker: "Département Community",
        title: "Vos comptes répondent pendant que vous travaillez",
        text: "Publications planifiées, réponses le jour même, modération des commentaires. Et surtout : votre communauté grandit avec votre identité — des gens qui se reconnaissent chez vous, reviennent et vous recommandent.",
        points: [
          "Publications planifiées chaque semaine",
          "Réponses et modération quotidiennes",
          "Rapport mensuel sur une page",
        ],
        workers: "L'équipe Community en poste",
      },
    ] satisfies ServiceContent[],
  },
  quiz: {
    breadcrumb: "Diagnostic",
    step: "Question",
    of: "sur",
    startTitle: "Le diagnostic KIND",
    startText:
      "Dix questions sur vos bonnes pratiques, cinq sur votre situation. À la fin : votre score, vos points faibles exacts et la prochaine étape qui vous correspond.",
    startCta: "Commencer — 3 minutes",
    startPoints: ["100 % gratuit", "Aucune donnée revendue", "Résultat immédiat"],
    aboutYou: "D'abord, qui êtes-vous ?",
    aboutYouHint: "Pour recevoir votre rapport — c'est tout.",
    name: "Nom et prénom",
    email: "Adresse e-mail",
    phone: "Téléphone (WhatsApp, optionnel)",
    practices: "Vos bonnes pratiques",
    practicesHint: "Répondez franchement : c'est pour vous.",
    yes: "Oui",
    no: "Non",
    qualification: "Votre situation",
    qualificationHint: "Cinq questions rapides pour orienter la suite.",
    openQuestion: "Y a-t-il autre chose à partager sur votre situation ou vos objectifs ?",
    openHint: "Optionnel — une phrase suffit.",
    next: "Continuer",
    back: "Retour",
    submit: "Voir mon résultat",
    submitting: "Calcul…",
    resultsTitle: "Rapport",
  },
  results: {
    title: "Votre diagnostic",
    scoreOf: "sur 10",
    pillTitle: "Vos quatre étages",
    insightsTitle: "Trois choses à retenir",
    insightLabels: { priority: "Priorité n°1", watch: "Deuxième front", asset: "Votre atout" },
    nextTitle: "Votre prochaine étape",
    retake: "Refaire le diagnostic",
    contactCta: "Réserver un appel découverte",
    whatsappCta: "Discuter sur WhatsApp",
    resourceCta: "Visiter les maquettes",
    tiers: {
      high: {
        kicker: "Profil : prêt à construire",
        text: "Vos bases tiennent debout et vous cherchez une solution complète. Le moment est bon pour bâtir votre siège digital d'un coup — réservons un appel de 20 minutes, sans engagement, pour définir l'étage prioritaire.",
      },
      mid: {
        kicker: "Profil : des murs, des fuites",
        text: "Votre activité vit, mais des étages fuient : c'est là que part votre croissance. Voyons ensemble lesquels corriger en premier — un échange rapide suffit pour trancher.",
      },
      low: {
        kicker: "Profil : à structurer d'abord",
        text: "Pas de panique : chaque siège commence par un plan. Commencez par visiter les maquettes pour voir ce qu'un bâtiment bien construit change à votre quotidien — le diagnostic restera là quand vous serez prêt.",
      },
    },
    pillars: {
      fin: "Finances",
      ven: "Ventes",
      res: "Réseaux",
      ide: "Identité",
    },
    insights: {
      fin: {
        low: "Finances : vous ne pilotez pas encore à la marge. Sans marge connue, chaque croissance coûte plus qu'elle ne rapporte — c'est le premier étage à consolider.",
        mid: "Finances : votre marge existe mais n'est pas encore un outil de pilotage. Chaque franc investi doit se suivre : c'est ce qui financera votre expansion.",
        high: "Finances : solides. Votre marge peut financer la croissance — le frein est ailleurs, et on le voit dans les autres étages.",
      },
      ven: {
        low: "Ventes : votre produit se vend, mais à la force du poignet. Sans flux régulier de demandes entrantes, chaque semaine repart de zéro.",
        mid: "Ventes : vous convertissez quand on vous trouve — le problème est en amont, dans la visibilité et la clarté de votre offre.",
        high: "Ventes : votre offre convertit. Le levier n°1 est d'en faire arriver plus : c'est exactement le rôle du siège digital.",
      },
      res: {
        low: "Réseaux : présence irrégulière ou silencieuse. Vos clients y sont déjà — c'est là que se construit la communauté qui revient et recommande.",
        mid: "Réseaux : vous publiez, mais sans rythme ni réponse rapide. La régularité et la réactivité font la différence entre être vu et être choisi.",
        high: "Réseaux : actifs et réactifs. Il manque souvent la cohérence d'identité pour transformer des abonnés en communauté.",
      },
      ide: {
        low: "Identité : sur votre marché, on vous remplace facilement. Une identité nette — visuelle et éditoriale — est ce qui fait dire « c'est eux qu'il me faut ».",
        mid: "Identité : vous vous différenciez parfois, sans le maîtriser. Le travail est de nommer ce qui vous rend unique et de l'afficher partout pareil.",
        high: "Identité : différenciée et recommandée. Le siège digital doit maintenant être à la hauteur de cette réputation.",
      },
    },
  },
  contact: {
    kicker: "Le dernier étage",
    title: "Parlons de votre bâtiment",
    text: "Un appel de 20 minutes, sans engagement : votre activité, vos objectifs à 90 jours, et ce que KIND peut construire. Réponse sous 24 h ouvrées.",
    name: "Nom et prénom",
    email: "Adresse e-mail",
    phone: "Téléphone / WhatsApp",
    message: "Votre projet en quelques lignes",
    send: "Envoyer la demande",
    sent: "Demande envoyée — réponse sous 24 h ouvrées.",
    whatsapp: "WhatsApp direct",
    prefilled: "Votre diagnostic est joint à la demande.",
  },
  footer: {
    baseline: "KIND construit le siège digital de votre entreprise : site, contenus, communauté. Basé à Douala, on répond sous 24 h ouvrées.",
    sections: {
      site: "Le bâtiment",
      contact: "Contact",
    },
    links: {
      home: "Accueil",
      services: "Départements",
      portfolio: "Maquettes",
      quiz: "Diagnostic gratuit",
      contact: "Démarrer un projet",
    },
    rights: "Tous droits réservés.",
    demoNote: "Maquettes de démonstration — coordonnées et prix fictifs.",
  },
  ui: {
    orContinue: "ou",
  },
};

const en: typeof fr = {
  brand: "KIND",
  tagline: "Your company's digital headquarters",
  location: "Douala · Cameroon",
  nav: [
    { href: "/", label: "Home" },
    { href: "/services", label: "Services" },
    { href: "/portfolio", label: "Demos" },
    { href: "/motion", label: "Motion" },
    { href: "/contact", label: "Contact" },
  ],
  navCta: "Start the project",
  langSwitch: "FR",
  prefsOpen: "Customize the style",
  prefsTitle: "Your KIND, your taste",
  prefsPalette: "Palette",
  prefsTypography: "Typography",
  landing: {
    clockHint: "Douala — a working day",
    scrollHint: "Scroll through the day",
    chapters: [
      {
        kind: "hero",
        clock: "07:40",
        kicker: "Morning — your business opens",
        title: "Your business works hard. Nobody simply sees it.",
        text: "You deliver, you serve, you put in the hours. But new customers go to whoever they find online. KIND builds the digital headquarters that makes you visible — and keeps it alive, day and night.",
        cta: { label: "Diagnose my business", href: "/quiz" },
        micro: "3 minutes · 100% free · instant result",
      },
      {
        kind: "stats",
        clock: "09:10",
        kicker: "Before they call, they search",
        title: "Your reputation is decided before your first word",
        note: "Concrete markers — not brochure promises.",
        items: [
          { value: "83%", label: "of customers research online before buying" },
          { value: "3 months", label: "is how long a site survives once abandoned" },
          { value: "48 h", label: "for a prospect to become a customer — or look elsewhere" },
          { value: "24/7", label: "your headquarters answers while you sleep" },
        ],
      },
      {
        kind: "split",
        clock: "10:50",
        kicker: "The diagnostic measures four floors",
        title: "Four direct questions, zero fluff",
        text: "Not a distraction quiz — a real diagnostic. You'll know exactly where your business stands, and where it leaks.",
        bullets: [
          "Finance — a real market, a margin that funds growth?",
          "Sales — does it sell easily, or is converting a struggle?",
          "Social — your current presence, measured without flattery",
          "Identity — set apart from competitors, or one more generic?",
        ],
        cta: { label: "See the four floors", href: "/quiz" },
      },
      {
        kind: "grid",
        clock: "13:20",
        kicker: "The site takes shape",
        title: "Three departments under one roof",
        cards: [
          {
            tag: "Floor 1",
            title: "Build",
            text: "Your site built to measure — direct navigation, forms and bookings that work, tested on your customers' phone.",
            href: "/services/creation",
          },
          {
            tag: "Floor 2",
            title: "Content",
            text: "Photos, copy, short videos: something new on your HQ every week. A frozen site drives people away; a living one brings them back.",
            href: "/services/contenu",
          },
          {
            tag: "Floor 3",
            title: "Community",
            text: "Scheduled posts, same-day replies, a community that sees itself in you — and recommends you.",
            href: "/services/community",
          },
        ],
        cta: { label: "Visit the departments", href: "/services" },
      },
      {
        kind: "timeline",
        clock: "15:00",
        kicker: "The method",
        title: "Five steps, no black boxes",
        steps: [
          { title: "Diagnostic", text: "Your scorecard in 3 minutes — we face your four floors head-on." },
          { title: "Plan", text: "We pick the priority floor: what pays off first, not what shines first." },
          { title: "Construction", text: "Site, content, social — delivered in ten working days, tested on an entry-level phone." },
          { title: "Life", text: "Every week, something new: fresh pages, posts, same-day replies." },
          { title: "Growth", text: "A one-page report each month: what worked, what we fix next." },
        ],
      },
      {
        kind: "quote",
        clock: "17:10",
        kicker: "They switched on their floor",
        quote: "My clients walk in already knowing my prices and availability. The page does the sorting, I do the hair.",
        author: "Mireille N.",
        role: "Hair salon, Douala",
        cta: { label: "Visit the demos", href: "/portfolio" },
      },
      {
        kind: "table",
        clock: "18:40",
        kicker: "The comparison, straight",
        title: "Three paths — one that still stands",
        columns: ["", "Do it alone", "Classic agency", "KIND"],
        rows: [
          ["Time to launch", "Months", "4–8 weeks", "10 working days"],
          ["Living site", "No", "Quoted extra", "Included"],
          ["Regular content", "When you find time", "Billed per item", "Every week"],
          ["Social media run", "As a bonus, rarely", "Rarely", "Every day"],
          ["Point of contact", "You, alone", "A project manager", "One team"],
          ["Price", "Your time", "High, opaque", "Announced before we start"],
        ],
      },
      {
        kind: "faq",
        clock: "20:00",
        kicker: "The direct questions",
        title: "What we get asked in the evening",
        items: [
          {
            q: "How much does a digital headquarters cost?",
            a: "The diagnostic is free. Then the price depends on your priority floors: you get an amount in FCFA, announced before we start, no hidden fees.",
          },
          {
            q: "How fast is my site online?",
            a: "A full headquarters ships in ten working days. For an event, the express version takes a week.",
          },
          {
            q: "I have no photos and no logo. Is that a problem?",
            a: "No. The Content department handles the photo report, the copy and your identity, starting from your trade.",
          },
          {
            q: "What happens after delivery?",
            a: "The building lives: weekly content, daily social, a monthly report. You approve everything before it goes live.",
          },
        ],
      },
      {
        kind: "cta",
        clock: "21:20",
        kicker: "Night falls on Douala",
        title: "Your storefront never sleeps",
        text: "Quotes, bookings, messages: while the city switches off, your headquarters keeps receiving. Tomorrow morning, it all waits for you. Switch on your floor.",
        cta: { label: "Switch on my floor", href: "/contact" },
      },
    ] satisfies Section[],
  },
  services: {
    heroKicker: "The building, floor by floor",
    heroTitle: "Three departments under one roof",
    heroText:
      "A website delivered then abandoned dies within three months. Content without social media stays invisible. All three together, they work around the clock — open each floor to see how.",
    openCutaway: "Open the cutaway view",
    closedLabel: "Building closed",
    back: "Back to departments",
    list: [
      {
        id: "creation",
        floorLabel: "1st floor",
        floor: 1,
        kicker: "Design & Build Department",
        title: "We build your digital headquarters",
        text: "Storefront, shop, portfolio or service site: we start from your trade, your prices, your hours. Design assembled piece by piece, direct navigation, forms and bookings built in — tested on an entry-level phone, because that's your customers' phone.",
        points: [
          "Bespoke design, never a bought theme",
          "Forms, bookings and carts that work",
          "Guided handover, training included",
        ],
        workers: "The Build team at work",
      },
      {
        id: "contenu",
        floorLabel: "2nd floor",
        floor: 2,
        kicker: "Content Department",
        title: "Something new, every week",
        text: "A frozen website drives people away; a living one brings them back. Photos, copy, short videos: we produce, we publish at the hours that work, you approve before it goes live. Prices stay current, seasons are tracked.",
        points: [
          "Photo reports and short videos",
          "Pages refreshed with the seasons",
          "Editorial calendar approved with you",
        ],
        workers: "The Content team in the studio",
      },
      {
        id: "community",
        floorLabel: "3rd floor",
        floor: 3,
        kicker: "Community Department",
        title: "Your accounts reply while you work",
        text: "Scheduled posts, same-day replies, comment moderation. And above all: your community grows around your identity — people who recognize themselves in you, come back and recommend you.",
        points: [
          "Scheduled posts every week",
          "Daily replies and moderation",
          "A one-page monthly report",
        ],
        workers: "The Community team on shift",
      },
    ],
  },
  quiz: {
    breadcrumb: "Diagnostic",
    step: "Question",
    of: "of",
    startTitle: "The KIND diagnostic",
    startText:
      "Ten questions on your best practices, five on your situation. At the end: your score, your exact weak points, and the next step that fits you.",
    startCta: "Start — 3 minutes",
    startPoints: ["100% free", "No data resold", "Instant result"],
    aboutYou: "First, who are you?",
    aboutYouHint: "To receive your report — that's all.",
    name: "Full name",
    email: "Email address",
    phone: "Phone (WhatsApp, optional)",
    practices: "Your best practices",
    practicesHint: "Answer honestly — it's for you.",
    yes: "Yes",
    no: "No",
    qualification: "Your situation",
    qualificationHint: "Five quick questions to guide what comes next.",
    openQuestion: "Anything else to share about your situation or goals?",
    openHint: "Optional — one sentence is enough.",
    next: "Continue",
    back: "Back",
    submit: "See my result",
    submitting: "Computing…",
    resultsTitle: "Report",
  },
  results: {
    title: "Your diagnostic",
    scoreOf: "out of 10",
    pillTitle: "Your four floors",
    insightsTitle: "Three things to remember",
    insightLabels: { priority: "Priority #1", watch: "Second front", asset: "Your asset" },
    nextTitle: "Your next step",
    retake: "Retake the diagnostic",
    contactCta: "Book a discovery call",
    whatsappCta: "Chat on WhatsApp",
    resourceCta: "Visit the demos",
    tiers: {
      high: {
        kicker: "Profile: ready to build",
        text: "Your foundations hold and you're looking for a complete solution. The timing is right to build your digital headquarters in one go — let's book a 20-minute call, no strings, to define the priority floor.",
      },
      mid: {
        kicker: "Profile: walls, and leaks",
        text: "Your business is alive, but some floors are leaking — that's where your growth is going. Let's look together at which ones to fix first; a quick exchange is enough to decide.",
      },
      low: {
        kicker: "Profile: structure first",
        text: "No panic: every headquarters starts with a plan. Start by visiting the demos to see what a well-built building changes to your daily life — the diagnostic will be here when you're ready.",
      },
    },
    pillars: {
      fin: "Finance",
      ven: "Sales",
      res: "Social",
      ide: "Identity",
    },
    insights: {
      fin: {
        low: "Finance: you're not flying by margin yet. Without a known margin, growth costs more than it brings — that's the first floor to consolidate.",
        mid: "Finance: your margin exists but isn't a steering tool yet. Every franc invested must be tracked — that's what will fund your expansion.",
        high: "Finance: solid. Your margin can fund growth — the brake is elsewhere, and it shows in the other floors.",
      },
      ven: {
        low: "Sales: your product sells, but by brute force. Without a steady flow of inbound enquiries, every week starts from zero.",
        mid: "Sales: you convert when people find you — the problem is upstream, in visibility and clarity of your offer.",
        high: "Sales: your offer converts. Lever #1 is bringing more people in — exactly the job of a digital headquarters.",
      },
      res: {
        low: "Social: irregular or silent presence. Your customers are already there — that's where the community that returns and recommends is built.",
        mid: "Social: you post, but without rhythm or fast replies. Consistency and responsiveness make the difference between being seen and being chosen.",
        high: "Social: active and responsive. What's often missing is identity consistency to turn followers into a community.",
      },
      ide: {
        low: "Identity: on your market, you're easily replaced. A sharp identity — visual and editorial — is what makes people say “that's the one I need”.",
        mid: "Identity: you sometimes stand out, without mastering it. The work is naming what makes you unique and showing it the same way everywhere.",
        high: "Identity: differentiated and recommended. The digital headquarters must now match that reputation.",
      },
    },
  },
  contact: {
    kicker: "The top floor",
    title: "Let's talk about your building",
    text: "A 20-minute call, no strings: your business, your 90-day goals, and what KIND can build. Reply within 24 business hours.",
    name: "Full name",
    email: "Email address",
    phone: "Phone / WhatsApp",
    message: "Your project in a few lines",
    send: "Send the request",
    sent: "Request sent — reply within 24 business hours.",
    whatsapp: "Direct WhatsApp",
    prefilled: "Your diagnostic is attached to the request.",
  },
  footer: {
    baseline: "KIND builds your company's digital headquarters: website, content, community. Based in Douala, we reply within 24 business hours.",
    sections: {
      site: "The building",
      contact: "Contact",
    },
    links: {
      home: "Home",
      services: "Departments",
      portfolio: "Demos",
      quiz: "Free diagnostic",
      contact: "Start a project",
    },
    rights: "All rights reserved.",
    demoNote: "Demo maquettes — contact details and prices are fictional.",
  },
  ui: {
    orContinue: "or",
  },
};

export const CONTENT: Record<Lang, typeof fr> = { fr, en };
