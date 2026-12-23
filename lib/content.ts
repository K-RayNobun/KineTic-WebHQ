import type { Lang } from "@/lib/prefs";

/* =====================================================================
   KIND — tout le texte du site, bilingue FR / EN.
   Ton : professionnel, réaliste, direct. Vouvoiement.
   Marché : Cameroun (Douala / Yaoundé).
   ===================================================================== */

export type Chapter = {
  clock: string;
  kicker: string;
  title: string;
  text: string;
  cta: { label: string; href: string };
  micro?: string;
  bullets?: string[];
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
        clock: "07:40",
        kicker: "Le matin, votre entreprise ouvre",
        title: "Votre entreprise travaille dur. On ne la voit simplement pas.",
        text: "Vous livrez, vous servez, vous enchaînez les journées. Mais les nouveaux clients vont vers ceux qu'ils trouvent en ligne. KIND construit le siège digital qui vous rend visible — et le fait vivre, jour et nuit.",
        cta: { label: "Diagnostiquer mon entreprise", href: "/quiz" },
        micro: "3 minutes · 100 % gratuit · résultat immédiat",
      },
      {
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
        clock: "13:20",
        kicker: "Le chantier avance",
        title: "Un bâtiment complet, pas un site livré à l'abandon",
        text: "Un étage construit votre site, un autre produit vos contenus, un troisième anime vos réseaux et fait grandir votre communauté. Une seule équipe, un seul interlocuteur, un siège qui travaille.",
        cta: { label: "Visiter les départements", href: "/services" },
      },
      {
        clock: "16:30",
        kicker: "Les preuves, pas les promesses",
        title: "Ne croyez rien sur parole. Visitez.",
        text: "Six maquettes complètes, toutes fonctionnelles : boutique avec panier et commande, clinique avec rendez-vous, agence avec devis en direct. Prix en FCFA, testées sur des téléphones d'entrée de gamme — parce que c'est celui de vos clients.",
        cta: { label: "Visiter les maquettes", href: "/portfolio" },
      },
      {
        clock: "19:00",
        kicker: "La lumière reste allumée",
        title: "Votre score, avant la nuit",
        text: "Répondez à quelques questions rapides sur votre activité : votre rapport vous dit ce qui freine votre croissance aujourd'hui, et ce qu'on corrige en premier.",
        cta: { label: "Démarrer le diagnostic", href: "/quiz" },
        micro: "3 minutes · 100 % gratuit · recommandations immédiates",
      },
      {
        clock: "21:20",
        kicker: "La nuit tombe sur Douala",
        title: "Votre vitrine, elle, ne dort jamais",
        text: "Devis, réservations, messages : pendant que la ville s'éteint, votre siège continue de recevoir. Demain matin, tout vous attend. Allumez votre étage.",
        cta: { label: "Allumer mon étage", href: "/contact" },
      },
    ] satisfies Chapter[],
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
    demoNote: "Démos front-end 100 % — données fictives.",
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
        clock: "07:40",
        kicker: "Morning — your business opens",
        title: "Your business works hard. Nobody simply sees it.",
        text: "You deliver, you serve, you put in the hours. But new customers go to whoever they find online. KIND builds the digital headquarters that makes you visible — and keeps it alive, day and night.",
        cta: { label: "Diagnose my business", href: "/quiz" },
        micro: "3 minutes · 100% free · instant result",
      },
      {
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
        clock: "13:20",
        kicker: "The site takes shape",
        title: "A complete building, not a site left to die",
        text: "One floor builds your website, another produces your content, a third runs your social media and grows your community. One team, one contact, a headquarters that works.",
        cta: { label: "Visit the departments", href: "/services" },
      },
      {
        clock: "16:30",
        kicker: "Proof, not promises",
        title: "Take nothing on faith. Visit.",
        text: "Six full demos, all functional: a shop with cart and checkout, a clinic with bookings, an agency with live quotes. Prices in FCFA, tested on entry-level phones — because that's your customers' phone.",
        cta: { label: "Visit the demos", href: "/portfolio" },
      },
      {
        clock: "19:00",
        kicker: "The lights stay on",
        title: "Your score, before nightfall",
        text: "Answer a few quick questions about your business: your report tells you what's holding back your growth today, and what we fix first.",
        cta: { label: "Start the diagnostic", href: "/quiz" },
        micro: "3 minutes · 100% free · instant recommendations",
      },
      {
        clock: "21:20",
        kicker: "Night falls on Douala",
        title: "Your storefront never sleeps",
        text: "Quotes, bookings, messages: while the city switches off, your headquarters keeps receiving. Tomorrow morning, it all waits for you. Switch on your floor.",
        cta: { label: "Switch on my floor", href: "/contact" },
      },
    ],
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
    demoNote: "100% front-end demos — fictional data.",
  },
  ui: {
    orContinue: "or",
  },
};

export const CONTENT: Record<Lang, typeof fr> = { fr, en };
