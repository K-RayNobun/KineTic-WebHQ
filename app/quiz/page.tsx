"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { usePrefs } from "@/lib/prefs";
import { CONTENT } from "@/lib/content";
import { PRACTICES, QUALIFS, saveAnswers, type QuizAnswers } from "@/lib/quiz";

/* =====================================================================
   LE DIAGNOSTIC KIND — le questionnaire du funnel.

   Étape 0 : intro (la valeur du diagnostic, 3 leviers du CTA).
   Étape 1 : capture d'identité (nom, e-mail, téléphone optionnel).
   Étapes 2–11 : les 10 bonnes pratiques, Oui / Non.
   Étapes 12–16 : les 5 questions de qualification.
   Puis : enregistrement + redirection vers la page de résultats.
   ===================================================================== */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const EMPTY: QuizAnswers = {
  identity: { name: "", email: "", phone: "" },
  practices: Array<boolean>(PRACTICES.length).fill(false),
  qualif: {},
};

export default function QuizPage() {
  const { lang } = usePrefs();
  const c = CONTENT[lang].quiz;
  const router = useRouter();

  const [step, setStep] = useState(0);
  const [a, setA] = useState<QuizAnswers>(EMPTY);
  const [error, setError] = useState("");
  /** Question en cours déjà répondue (sinon Continuer reste bloqué). */
  const [answered, setAnswered] = useState(false);

  const totalSteps = 1 + PRACTICES.length + QUALIFS.length; // 16
  const progress = step === 0 ? 0 : step / totalSteps;

  const practiceIndex = step - 2; // 0..9 pour step 2..11
  const qualifIndex = step - 2 - PRACTICES.length; // 0..4 pour step 12..16
  const currentQualif = qualifIndex >= 0 ? QUALIFS[qualifIndex] : null;

  const setIdentity = (k: "name" | "email" | "phone", v: string) => {
    setA((p) => ({ ...p, identity: { ...p.identity, [k]: v } }));
    setError("");
  };

  const setPractice = (i: number, yes: boolean) => {
    setA((p) => {
      const practices = [...p.practices];
      practices[i] = yes;
      return { ...p, practices };
    });
    setAnswered(true);
  };

  const setQualif = (k: string, v: string) => {
    setA((p) => ({ ...p, qualif: { ...p.qualif, [k]: v } }));
    setAnswered(true);
    setError("");
  };

  const next = () => {
    if (step === 1) {
      if (!a.identity.name.trim())
        return setError(lang === "fr" ? "Votre nom, s'il vous plaît." : "Your name, please.");
      if (!EMAIL_RE.test(a.identity.email))
        return setError(
          lang === "fr" ? "Cette adresse e-mail semble incomplète." : "This email address looks incomplete."
        );
    }
    if (step >= 2 && step <= 1 + PRACTICES.length && !answered)
      return setError(lang === "fr" ? "Choisissez Oui ou Non pour continuer." : "Pick Yes or No to continue.");
    if (currentQualif && currentQualif.kind === "single" && !a.qualif[currentQualif.id])
      return setError(lang === "fr" ? "Choisissez une option pour continuer." : "Pick an option to continue.");
    setAnswered(false);
    setError("");
    setStep((s) => Math.min(totalSteps, s + 1));
  };

  const submit = () => {
    if (step === 1) {
      if (!a.identity.name.trim() || !EMAIL_RE.test(a.identity.email)) return next();
    }
    saveAnswers(a);
    router.push("/quiz/resultats");
  };

  const progressLabel = useMemo(
    () => `${c.step} ${step} ${c.of} ${totalSteps}`,
    [step, totalSteps, c]
  );

  const isLast = step === totalSteps;

  return (
    <div className="lamp-glow relative min-h-[calc(100svh-4rem)] border-b border-line">
      <div className="bg-grid absolute inset-0" aria-hidden="true" />
      <div className="relative mx-auto max-w-4xl px-4 py-10 pb-24 sm:px-6 lg:px-8">

        {/* Rail de progression */}
        <div className="mb-8">
          <div className="h-1 overflow-hidden rounded-full bg-line">
            <div
              className="h-full rounded-full bg-accent transition-[width] duration-500"
              style={{ width: `${progress * 100}%` }}
            />
          </div>
          {step > 0 && <p className="mono-xs mt-2 text-muted">{progressLabel}</p>}
        </div>

        {/* ---------- Étape 0 : l'intro ---------- */}
        {step === 0 && (
          <div className="animate-fade-up lg:grid lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
            <div>
              <p className="mono-xs font-semibold text-accent">{c.breadcrumb}</p>
              <h1 className="mt-3 font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl">
                {c.startTitle}
              </h1>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">{c.startText}</p>
              <ul className="mt-6 space-y-2.5">
                {c.startPoints.map((p) => (
                  <li key={p} className="flex items-center gap-3 text-sm text-fog/90">
                    <span className="flex size-5 items-center justify-center rounded-full bg-accent-dim text-accent">
                      <svg viewBox="0 0 20 20" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
                        <path d="M4 10.5 8 14.5 16 5.5" />
                      </svg>
                    </span>
                    {p}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="mt-9 inline-flex items-center gap-2 rounded-full bg-accent px-8 py-4 font-mono text-xs font-bold uppercase tracking-[0.12em] text-accent-ink transition-transform hover:-translate-y-0.5"
              >
                {c.startCta}
              </button>
            </div>
            {/* Panneau de confiance : comble la colonne droite et
                rassure avant les 16 questions. */}
            <aside className="edge mt-10 self-start rounded-3xl p-7 lg:mt-0">
              <p className="mono-xs font-semibold text-accent">
                {lang === "fr" ? "Ce que vous recevez" : "What you get"}
              </p>
              <ul className="mt-5 space-y-4">
                {(lang === "fr"
                  ? [
                      ["16", "questions — 10 bonnes pratiques + 5 de situation"],
                      ["04", "piliers notés : finances, ventes, réseaux, identité"],
                      ["03", "priorités personnalisées, classées par impact"],
                      ["01", "prochaine étape adaptée à votre profil"],
                    ]
                  : [
                      ["16", "questions — 10 best practices + 5 situational"],
                      ["04", "scored pillars: finance, sales, social, identity"],
                      ["03", "personal priorities, ranked by impact"],
                      ["01", "next step tailored to your profile"],
                    ]
                ).map(([num, label]) => (
                  <li key={num} className="flex items-baseline gap-4 border-t border-line pt-4 first:border-t-0 first:pt-0">
                    <span className="font-display text-2xl font-extrabold tabnums text-accent">{num}</span>
                    <span className="text-sm leading-snug text-muted">{label}</span>
                  </li>
                ))}
              </ul>
              <p className="mono-xs mt-6 text-muted">
                {lang === "fr"
                  ? "Réponses confidentielles — rien n'est publié."
                  : "Confidential answers — nothing is published."}
              </p>
            </aside>
          </div>
        )}

        {/* ---------- Étape 1 : identité ---------- */}
        {step === 1 && (
          <div className="animate-fade-up">
            <p className="mono-xs font-semibold text-accent">{c.aboutYou}</p>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{c.aboutYou}</h2>
            <p className="mt-3 text-sm text-muted">{c.aboutYouHint}</p>

            <div className="mt-8 space-y-5">
              {(
                [
                  ["name", c.name, "text", "name"],
                  ["email", c.email, "email", "email"],
                  ["phone", c.phone, "tel", "tel"],
                ] as const
              ).map(([k, label, type, ac]) => (
                <label key={k} className="block">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-fog/80">{label}</span>
                  <input
                    type={type}
                    value={a.identity[k]}
                    onChange={(e) => setIdentity(k, e.target.value)}
                    autoComplete={ac}
                    className="mt-2 w-full border border-line bg-surface px-4 py-3.5 text-fog outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/20"
                  />
                </label>
              ))}
            </div>
          </div>
        )}

        {/* ---------- Étapes 2–11 : les 10 bonnes pratiques ---------- */}
        {step >= 2 && step <= 1 + PRACTICES.length && (
          <div key={step} className="animate-fade-up">
            <p className="mono-xs font-semibold text-accent">{c.practices}</p>
            <p className="mt-1 text-xs text-muted">{c.practicesHint}</p>
            <h2 className="mt-6 font-display text-2xl font-bold leading-snug tracking-tight sm:text-3xl">
              {PRACTICES[practiceIndex][lang]}
            </h2>
            <div className="mt-8 grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setPractice(practiceIndex, true)}
                aria-pressed={a.practices[practiceIndex] === true}
                className={`flex items-center justify-center rounded-2xl border px-6 py-5 font-mono text-sm font-bold uppercase tracking-[0.12em] transition-all ${
                  a.practices[practiceIndex] === true
                    ? "border-accent bg-accent text-accent-ink"
                    : "border-line bg-surface text-muted hover:border-accent hover:text-accent"
                }`}
              >
                {c.yes}
              </button>
              <button
                type="button"
                onClick={() => setPractice(practiceIndex, false)}
                aria-pressed={a.practices[practiceIndex] === false}
                className={`flex items-center justify-center rounded-2xl border px-6 py-5 font-mono text-sm font-bold uppercase tracking-[0.12em] transition-all ${
                  a.practices[practiceIndex] === false
                    ? "border-fog bg-fog text-surface"
                    : "border-line bg-surface text-muted hover:border-fog hover:text-fog"
                }`}
              >
                {c.no}
              </button>
            </div>
          </div>
        )}

        {/* ---------- Étapes 12–16 : qualification ---------- */}
        {currentQualif && (
          <div key={step} className="animate-fade-up">
            <p className="mono-xs font-semibold text-accent">{c.qualification}</p>
            <p className="mt-1 text-xs text-muted">{c.qualificationHint}</p>
            <h2 className="mt-6 font-display text-2xl font-bold leading-snug tracking-tight sm:text-3xl">
              {currentQualif[lang]}
            </h2>

            {currentQualif.kind === "single" ? (
              <div className="mt-8 space-y-3">
                {currentQualif.options?.map((o) => {
                  const selected = a.qualif[currentQualif.id] === o.value;
                  return (
                    <button
                      key={o.value}
                      type="button"
                      onClick={() => setQualif(currentQualif.id, o.value)}
                      aria-pressed={selected}
                      className={`flex w-full items-center gap-4 rounded-2xl border px-5 py-4 text-left transition-all ${
                        selected
                          ? "border-accent bg-accent-dim text-fog"
                          : "border-line bg-surface text-muted hover:border-accent"
                      }`}
                    >
                      <span
                        className={`flex size-5 shrink-0 items-center justify-center rounded-full border-2 ${
                          selected ? "border-accent" : "border-line"
                        }`}
                      >
                        {selected && <span className="size-2 rounded-full bg-accent" />}
                      </span>
                      <span className="text-sm leading-snug">{o[lang]}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <label className="mt-8 block">
                <span className="mono-xs text-muted">{c.openHint}</span>
                <textarea
                  rows={4}
                  value={a.qualif.open ?? ""}
                  onChange={(e) => setQualif("open", e.target.value)}
                  className="mt-2 w-full resize-none border border-line bg-surface px-4 py-3.5 text-fog outline-none transition-colors focus:border-accent"
                />
              </label>
            )}
          </div>
        )}

        {error && (
          <p className="mt-5 font-mono text-xs uppercase tracking-[0.12em] text-accent" role="alert">
            {error}
          </p>
        )}

        {/* ---------- Navigation ---------- */}
        {step > 0 && (
          <div className="mt-10 flex items-center gap-4">
            <button
              type="button"
              onClick={() => {
                setAnswered(false);
                setError("");
                setStep((s) => Math.max(0, s - 1));
              }}
              className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-muted transition-colors hover:text-fog"
            >
              ← {c.back}
            </button>
            <button
              type="button"
              onClick={isLast ? submit : next}
              className="ml-auto rounded-full bg-fog px-7 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.12em] text-surface transition-transform hover:-translate-y-0.5"
            >
              {isLast ? c.submit : c.next}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
