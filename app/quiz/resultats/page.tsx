"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { usePrefs } from "@/lib/prefs";
import { CONTENT } from "@/lib/content";
import { loadAnswers, clearAnswers, computeResult, type QuizAnswers, type QuizResult } from "@/lib/quiz";

/* =====================================================================
   LES RÉSULTATS DYNAMIQUES — la conversion du funnel.

   • le score global, en jauge ;
   • les 4 piliers détaillés (Finances, Ventes, Réseaux, Identité) ;
   • 3 insights personnalisés : la priorité n°1, le deuxième front,
     et l'atout ;
   • la prochaine étape, routée selon le score + la solution préférée :
     haut → appel découverte, moyen → échange + maquettes,
     faible → contenu gratuit d'abord.
   ===================================================================== */

const WHATSAPP = "https://wa.me/237690000000";

const R = 64;
const CIRC = 2 * Math.PI * R;

export default function QuizResultsPage() {
  const { lang } = usePrefs();
  const c = CONTENT[lang].results;
  const router = useRouter();
  const [result, setResult] = useState<QuizResult | null>(null);
  const [answers, setAnswers] = useState<QuizAnswers | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const a = loadAnswers();
    if (a) {
      setAnswers(a);
      setResult(computeResult(a));
    }
    setLoaded(true);
  }, []);

  if (!loaded) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="mono-xs text-muted">{CONTENT[lang].quiz.submitting}</p>
      </div>
    );
  }

  if (!result || !answers) {
    return (
      <div className="lamp-glow flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
        <p className="mono-xs font-semibold text-accent">{c.title}</p>
        <h1 className="mt-4 max-w-lg font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          {lang === "fr"
            ? "Aucun diagnostic en cours."
            : "No diagnostic in progress."}
        </h1>
        <p className="mt-4 max-w-md text-muted">
          {lang === "fr"
            ? "Répondez au questionnaire pour recevoir votre score et vos recommandations."
            : "Answer the questionnaire to get your score and recommendations."}
        </p>
        <Link
          href="/quiz"
          className="mt-8 rounded-full bg-accent px-8 py-4 font-mono text-xs font-bold uppercase tracking-[0.12em] text-accent-ink transition-transform hover:-translate-y-0.5"
        >
          {CONTENT[lang].quiz.startCta}
        </Link>
      </div>
    );
  }

  const ratio = result.score / result.max;
  const tier = c.tiers[result.tiers];
  const insightLabels = [c.insightLabels.priority, c.insightLabels.watch, c.insightLabels.asset];

  const retake = () => {
    clearAnswers();
    router.push("/quiz");
  };

  return (
    <div className="relative min-h-[calc(100svh-4rem)] border-b border-line">
      <div className="bg-grid absolute inset-0" aria-hidden="true" />

      <div className="relative mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        {/* ---------- Le score ---------- */}
        <p className="mono-xs font-semibold text-accent">{c.title}</p>
        <div className="mt-6 flex flex-col items-center gap-8 sm:flex-row sm:gap-12">
          <div className="relative shrink-0">
            <svg width="176" height="176" viewBox="0 0 176 176" className="score-ring" aria-hidden="true">
              <circle cx="88" cy="88" r={R} fill="none" stroke="var(--c-line)" strokeWidth="10" />
              <circle
                cx="88"
                cy="88"
                r={R}
                fill="none"
                stroke="var(--c-accent)"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={CIRC}
                strokeDashoffset={CIRC * (1 - ratio)}
                style={{ transition: "stroke-dashoffset 1.2s cubic-bezier(0.22, 1, 0.36, 1)" }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-5xl font-extrabold tabnums tracking-tight">
                {result.score}
              </span>
              <span className="mono-xs text-muted">{Math.round(ratio * 100)} %</span>
            </div>
          </div>
          <div>
            <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
              {tier.kicker}
            </h1>
            <p className="mono-xs mt-2 text-muted">
              {result.score} / {result.max}{" "}
              {lang === "fr" ? "bonnes pratiques cochées" : "best practices in place"}
            </p>
            <p className="mt-4 max-w-xl leading-relaxed text-muted">
              {answers.identity.name
                ? (lang === "fr" ? "Merci, " : "Thank you, ") + answers.identity.name.split(" ")[0] + ". "
                : ""}
              {tier.text}
            </p>
            {/* CTA immédiat : la conversion ne doit pas attendre le scroll. */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              {result.tiers === "low" ? (
                <Link
                  href="/portfolio"
                  className="rounded-full bg-accent px-7 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.12em] text-accent-ink transition-transform hover:-translate-y-0.5"
                >
                  {c.resourceCta}
                </Link>
              ) : result.tiers === "mid" ? (
                <a
                  href={WHATSAPP}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full bg-accent px-7 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.12em] text-accent-ink transition-transform hover:-translate-y-0.5"
                >
                  {c.whatsappCta}
                </a>
              ) : (
                <Link
                  href="/contact"
                  className="rounded-full bg-accent px-7 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.12em] text-accent-ink transition-transform hover:-translate-y-0.5"
                >
                  {c.contactCta}
                </Link>
              )}
              <a
                href={WHATSAPP}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-line bg-surface px-7 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.12em] text-fog transition-colors hover:border-accent hover:text-accent"
              >
                {c.whatsappCta}
              </a>
            </div>
          </div>
        </div>

        {/* ---------- Les 4 piliers ---------- */}
        <h2 className="mt-14 font-display text-2xl font-bold tracking-tight">{c.pillTitle}</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          {result.pillars.map((p) => {
            const frac = p.score / p.max;
            return (
              <div key={p.pillar} className="edge rounded-2xl p-5">
                <div className="flex items-baseline justify-between">
                  <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-fog">
                    {c.pillars[p.pillar]}
                  </p>
                  <p className="mono-xs tabnums text-muted">
                    {p.score} / {p.max}
                  </p>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-line">
                  <div
                    className={`h-full rounded-full transition-[width] duration-1000 ${
                      p.level === "low" ? "bg-accent" : "bg-fog"
                    }`}
                    style={{ width: `${frac * 100}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* ---------- Les 3 insights ---------- */}
        <h2 className="mt-14 font-display text-2xl font-bold tracking-tight">{c.insightsTitle}</h2>
        <ol className="mt-6 space-y-4">
          {result.insightOrder.map((p, i) => (
            <li key={`${p.pillar}-${i}`} className="edge rounded-2xl p-5">
              <p className="mono-xs font-semibold text-accent">{insightLabels[i]}</p>
              <p className="mt-2 leading-relaxed text-fog/90">
                {c.insights[p.pillar][p.level]}
              </p>
            </li>
          ))}
        </ol>

        {/* ---------- La prochaine étape (routage dynamique) ---------- */}
        <div className="lamp-glow mt-14 rounded-3xl border border-line p-8">
          <p className="mono-xs font-semibold text-accent">{c.nextTitle}</p>
          <div className="mt-5 flex flex-wrap items-center gap-4">
            {result.tiers === "high" && (
              <>
                <Link
                  href="/contact"
                  className="rounded-full bg-accent px-8 py-4 font-mono text-xs font-bold uppercase tracking-[0.12em] text-accent-ink transition-transform hover:-translate-y-0.5"
                >
                  {c.contactCta}
                </Link>
                <a
                  href={WHATSAPP}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-line px-8 py-4 font-mono text-xs font-bold uppercase tracking-[0.12em] text-muted transition-colors hover:border-accent hover:text-accent"
                >
                  {c.whatsappCta}
                </a>
              </>
            )}
            {result.tiers === "mid" && (
              <>
                <a
                  href={WHATSAPP}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full bg-accent px-8 py-4 font-mono text-xs font-bold uppercase tracking-[0.12em] text-accent-ink transition-transform hover:-translate-y-0.5"
                >
                  {c.whatsappCta}
                </a>
                <Link
                  href="/contact"
                  className="rounded-full border border-line px-8 py-4 font-mono text-xs font-bold uppercase tracking-[0.12em] text-muted transition-colors hover:border-accent hover:text-accent"
                >
                  {c.contactCta}
                </Link>
              </>
            )}
            {result.tiers === "low" && (
              <>
                <Link
                  href="/portfolio"
                  className="rounded-full bg-accent px-8 py-4 font-mono text-xs font-bold uppercase tracking-[0.12em] text-accent-ink transition-transform hover:-translate-y-0.5"
                >
                  {c.resourceCta}
                </Link>
                <Link
                  href="/contact"
                  className="rounded-full border border-line px-8 py-4 font-mono text-xs font-bold uppercase tracking-[0.12em] text-muted transition-colors hover:border-accent hover:text-accent"
                >
                  {c.contactCta}
                </Link>
              </>
            )}
            <button
              type="button"
              onClick={retake}
              className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-muted transition-colors hover:text-fog"
            >
              ↺ {c.retake}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
