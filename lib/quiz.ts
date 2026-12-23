import type { Lang } from "@/lib/prefs";

/* =====================================================================
   KIND — le questionnaire du diagnostic (Méthode « $1M Landing Page »).

   3 blocs, exactement comme le playbook :
   1. Capture (identité)
   2. 10 questions fermées Oui/Non — bonnes pratiques, réparties sur
      les 4 piliers : Finances (3), Ventes (3), Réseaux (2), Identité (2)
   3. 5 questions de qualification commerciale

   Le score global = somme des Oui. Chaque pilier a son sous-score.
   Le routage dynamique dépend du score + de la solution préférée.
   ===================================================================== */

export type Pillar = "fin" | "ven" | "res" | "ide";

export const PILLAR_ORDER: Pillar[] = ["fin", "ven", "res", "ide"];
export const PILLAR_MAX: Record<Pillar, number> = { fin: 3, ven: 3, res: 2, ide: 2 };

export type BestPractice = {
  pillar: Pillar;
  fr: string;
  en: string;
};

/** Les 10 meilleures pratiques, dans l'ordre du questionnaire. */
export const PRACTICES: BestPractice[] = [
  {
    pillar: "fin",
    fr: "Connaissez-vous votre marge exacte par produit ou service — ce qu'il vous reste après tous les coûts ?",
    en: "Do you know your exact margin per product or service — what's left after all costs?",
  },
  {
    pillar: "fin",
    fr: "Votre marché est-il assez large pour financer votre croissance sans aide extérieure ?",
    en: "Is your market large enough to fund your growth without outside help?",
  },
  {
    pillar: "fin",
    fr: "Votre prix tient-il la comparaison avec ceux de vos concurrents directs ?",
    en: "Does your price stand comparison with your direct competitors'?",
  },
  {
    pillar: "ven",
    fr: "Recevez-vous des demandes entrantes (appels, messages, visites) chaque semaine, sans les courir ?",
    en: "Do you receive inbound enquiries (calls, messages, walk-ins) every week, without chasing them?",
  },
  {
    pillar: "ven",
    fr: "Quand un prospect vous contacte, le convertissez-vous la plupart du temps ?",
    en: "When a prospect contacts you, do you convert them most of the time?",
  },
  {
    pillar: "ven",
    fr: "Un client peut-il vous trouver et comprendre votre offre en moins de cinq minutes sur son téléphone ?",
    en: "Can a customer find you and understand your offer in under five minutes on their phone?",
  },
  {
    pillar: "res",
    fr: "Publiez-vous du contenu sur vos réseaux au moins une fois par semaine, de façon régulière ?",
    en: "Do you post content on your social accounts at least once a week, consistently?",
  },
  {
    pillar: "res",
    fr: "Répondez-vous aux messages et commentaires de vos clients le jour même ?",
    en: "Do you reply to customer messages and comments the same day?",
  },
  {
    pillar: "ide",
    fr: "Si on masquait votre nom, un client saurait-il distinguer votre offre de celle de vos concurrents ?",
    en: "If your name were hidden, could a customer tell your offer apart from competitors'?",
  },
  {
    pillar: "ide",
    fr: "Vos clients reviennent-ils, ou vous recommandent-ils spontanément autour d'eux ?",
    en: "Do your customers come back, or spontaneously recommend you to others?",
  },
];

export type QualifOption = { value: string; fr: string; en: string };

export type QualifQuestion = {
  id: "situation" | "goal90" | "obstacle" | "solution" | "open";
  kind: "single" | "open";
  fr: string;
  en: string;
  options?: QualifOption[];
};

/** Les 5 questions de qualification commerciale (playbook, étape 2). */
export const QUALIFS: QualifQuestion[] = [
  {
    id: "situation",
    kind: "single",
    fr: "Quelle option décrit le mieux votre situation actuelle ?",
    en: "Which option best describes your current situation?",
    options: [
      { value: "launching", fr: "Je lance mon activité", en: "I'm launching my business" },
      { value: "running", fr: "J'ai une activité qui tourne", en: "I have a running business" },
      { value: "team", fr: "Je gère une équipe / une structure établie", en: "I run a team / an established company" },
      { value: "freelance", fr: "Je freelance / je consulte", en: "I freelance / consult" },
    ],
  },
  {
    id: "goal90",
    kind: "single",
    fr: "Quel est le résultat n°1 que vous voulez atteindre dans les 90 prochains jours ?",
    en: "What's the #1 result you want within the next 90 days?",
    options: [
      { value: "visible", fr: "Être visible en ligne", en: "Be visible online" },
      { value: "leads", fr: "Générer plus de demandes", en: "Generate more enquiries" },
      { value: "loyalty", fr: "Mieux fidéliser mes clients", en: "Retain my customers better" },
      { value: "structure", fr: "Structurer et professionnaliser mon activité", en: "Structure and professionalize my business" },
    ],
  },
  {
    id: "obstacle",
    kind: "single",
    fr: "Qu'est-ce qui vous freine aujourd'hui ?",
    en: "What's holding you back right now?",
    options: [
      { value: "time", fr: "Le temps", en: "Time" },
      { value: "budget", fr: "Le budget", en: "Budget" },
      { value: "start", fr: "Je ne sais pas par où commencer", en: "I don't know where to start" },
      { value: "tried", fr: "J'ai déjà essayé, sans résultat", en: "I've tried before, without results" },
    ],
  },
  {
    id: "solution",
    kind: "single",
    fr: "Quel type de solution vous conviendrait le mieux ?",
    en: "Which type of solution would suit you best?",
    options: [
      { value: "turnkey", fr: "Un accompagnement clé en main", en: "A turnkey engagement" },
      { value: "coaching", fr: "Un accompagnement avec suivi régulier", en: "An engagement with regular follow-up" },
      { value: "self", fr: "Un outil que j'opère moi-même", en: "A tool I operate myself" },
      { value: "free", fr: "D'abord du contenu gratuit pour me former", en: "Free content first, to learn" },
    ],
  },
  {
    id: "open",
    kind: "open",
    fr: "Y a-t-il autre chose que vous aimeriez partager sur votre situation ou vos objectifs ?",
    en: "Anything else you'd like to share about your situation or goals?",
  },
];

/* ---------- Réponses persistées (sessionStorage) ---------- */

export type QuizAnswers = {
  identity: { name: string; email: string; phone: string };
  /** 10 booléens, dans l'ordre de PRACTICES. */
  practices: boolean[];
  /** 4 réponses à choix unique + 1 texte libre. */
  qualif: {
    situation?: string;
    goal90?: string;
    obstacle?: string;
    solution?: string;
    open?: string;
  };
};

const KEY = "kind-quiz";

export function saveAnswers(a: QuizAnswers) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(a));
  } catch {
    /* sans stockage, le funnel fonctionne quand même en mémoire de page */
  }
}

export function loadAnswers(): QuizAnswers | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as QuizAnswers) : null;
  } catch {
    return null;
  }
}

export function clearAnswers() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* rien */
  }
}

/* ---------- Scoring & routage ---------- */

export type PillarScore = { pillar: Pillar; score: number; max: number; level: "low" | "mid" | "high" };

export type QuizResult = {
  score: number;
  max: number;
  tiers: "high" | "mid" | "low";
  pillars: PillarScore[];
  /** Les 3 insights : plus faible d'abord (priorité), puis deuxième faiblesse, puis le point fort. */
  insightOrder: PillarScore[];
};

export function computeResult(a: QuizAnswers): QuizResult {
  const per: Record<Pillar, number> = { fin: 0, ven: 0, res: 0, ide: 0 };
  a.practices.forEach((yes, i) => {
    if (yes && PRACTICES[i]) per[PRACTICES[i].pillar] += 1;
  });
  const pillars: PillarScore[] = PILLAR_ORDER.map((p) => {
    const score = per[p];
    const max = PILLAR_MAX[p];
    const ratio = score / max;
    const level: PillarScore["level"] = ratio <= 0.34 ? "low" : ratio <= 0.67 ? "mid" : "high";
    return { pillar: p, score, max, level };
  });

  const score = pillars.reduce((s, p) => s + p.score, 0);
  const hot = a.qualif.solution === "turnkey" || a.qualif.solution === "coaching";
  const tiers: QuizResult["tiers"] = score >= 7 && hot ? "high" : score >= 4 ? "mid" : "low";

  /* Insights : les deux étages les plus faibles en priorité, puis le plus fort. */
  const sorted = [...pillars].sort((x, y) => x.score / x.max - y.score / y.max);
  const insightOrder = [sorted[0], sorted[1], sorted[sorted.length - 1]];

  return { score, max: 10, tiers, pillars, insightOrder };
}
