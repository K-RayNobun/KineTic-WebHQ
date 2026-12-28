"use client";

import { useEffect, useState } from "react";
import { usePrefs } from "@/lib/prefs";
import { CONTENT } from "@/lib/content";
import { loadAnswers, PRACTICES, PILLAR_ORDER, PILLAR_MAX } from "@/lib/quiz";

/* =====================================================================
   CONTACT — bilingue. Si un diagnostic vient d'être complété, ses
   coordonnées préremplissent le formulaire et un résumé du score est
   joint au message : le lead arrive déjà qualifié (playbook, étape 3).
   ===================================================================== */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const WHATSAPP_URL = "https://wa.me/237690000000";
const WHATSAPP_DISPLAY = "+237 690 00 00 00";
const EMAIL_DISPLAY = "contact@kind.cm";

export function ContactSection() {
  const { lang } = usePrefs();
  const c = CONTENT[lang].contact;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [hasQuiz, setHasQuiz] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  useEffect(() => {
    const a = loadAnswers();
    if (!a) return;
    setHasQuiz(true);
    setName(a.identity.name);
    setEmail(a.identity.email);
    setPhone(a.identity.phone);
    const per: Record<string, number> = { fin: 0, ven: 0, res: 0, ide: 0 };
    a.practices.forEach((yes, i) => {
      if (yes && PRACTICES[i]) per[PRACTICES[i].pillar] += 1;
    });
    const total = a.practices.filter(Boolean).length;
    const detail = PILLAR_ORDER.map(
      (p) => `${p} ${per[p]}/${PILLAR_MAX[p]}`
    ).join(" · ");
    const summary =
      (lang === "fr" ? "[Diagnostic KIND — " : "[KIND diagnostic — ") +
      `score ${total}/10 · ${detail}]\n\n`;
    setMessage(summary);
  }, [lang]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError(lang === "fr" ? "Votre nom, s'il vous plaît." : "Your name, please.");
    if (!EMAIL_RE.test(email)) return setError(lang === "fr" ? "E-mail incomplet." : "Incomplete email.");
    setError("");
    setSent(true);
  };

  return (
    <section className="relative overflow-hidden border-b border-line">
      <div className="bg-grid absolute inset-0" aria-hidden="true" />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:px-8">
        <div>
          <p className="mono-xs font-semibold text-accent">{c.kicker}</p>
          <h1 className="mt-4 max-w-xl font-display text-4xl font-extrabold leading-[1.02] tracking-tight sm:text-5xl">
            {c.title}
          </h1>
          <p className="mt-5 max-w-lg leading-relaxed text-muted">{c.text}</p>

          <div className="mt-10 space-y-4">
            <a
              href={`mailto:${EMAIL_DISPLAY}`}
              className="edge flex items-center gap-4 rounded-2xl p-5 transition-colors"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent-dim text-accent">
                <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <rect x="2" y="4" width="16" height="12" rx="2" />
                  <path d="m3 6 7 5 7-5" />
                </svg>
              </span>
              <span>
                <span className="block font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-fog/80">E-mail</span>
                <span className="font-semibold text-fog">{EMAIL_DISPLAY}</span>
              </span>
            </a>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="edge flex items-center gap-4 rounded-2xl p-5 transition-colors"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent-dim text-accent">
                <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M4 3h4l2 5-2.5 1.5a11 11 0 0 0 5 5L14 12l5 2v4a12 12 0 0 1-4-1A13 13 0 0 1 4 3Z" />
                </svg>
              </span>
              <span>
                <span className="block font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-fog/80">{c.whatsapp}</span>
                <span className="font-semibold text-fog tabnums">{WHATSAPP_DISPLAY}</span>
              </span>
            </a>
            {/* Troisième carte : disponibilité — équilibre la colonne. */}
            <div className="edge flex items-center gap-4 rounded-2xl p-5">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent-dim text-accent">
                <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <circle cx="10" cy="10" r="7.5" />
                  <path d="M10 5.5V10l3 2" />
                </svg>
              </span>
              <span>
                <span className="block font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-fog/80">
                  {lang === "fr" ? "Atelier" : "Studio"}
                </span>
                <span className="font-semibold text-fog">
                  {lang === "fr" ? "Douala · Lun – Sam · 8 h – 18 h" : "Douala · Mon – Sat · 8 am – 6 pm"}
                </span>
              </span>
            </div>
          </div>
        </div>

        <form onSubmit={submit} className="lamp-glow edge rounded-3xl p-7 sm:p-9" noValidate>
          {hasQuiz && (
            <p className="mono-xs mb-5 rounded-full bg-accent-dim px-4 py-2 text-accent">
              {c.prefilled}
            </p>
          )}
          <div className="space-y-5">
            {(
              [
                ["name", c.name, "text", "name", name, setName],
                ["email", c.email, "email", "email", email, setEmail],
                ["phone", c.phone, "tel", "tel", phone, setPhone],
              ] as const
            ).map(([k, label, type, ac, val, set]) => (
              <label key={k} className="block">
                <span className="block font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-fog/80">{label}</span>
                <input
                  type={type}
                  value={val}
                  autoComplete={ac}
                  onChange={(e) => {
                    set(e.target.value);
                    setError("");
                  }}
                  className="mt-2 w-full border border-line bg-surface px-4 py-3.5 text-fog outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/20"
                />
              </label>
            ))}
            <label className="block">
              <span className="block font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-fog/80">{c.message}</span>
              <textarea
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="mt-2 w-full resize-none border border-line bg-surface px-4 py-3.5 text-fog outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/20"
              />
            </label>
          </div>

          {error && (
            <p className="mt-4 font-mono text-xs uppercase tracking-[0.12em] text-accent" role="alert">
              {error}
            </p>
          )}

          {sent ? (
            <p
              className="mt-6 rounded-full bg-accent-dim px-6 py-4 text-center font-mono text-xs font-bold uppercase tracking-[0.12em] text-accent"
              role="status"
            >
              {c.sent}
            </p>
          ) : (
            <button
              type="submit"
              className="mt-6 w-full rounded-full bg-accent px-8 py-4 font-mono text-xs font-bold uppercase tracking-[0.12em] text-accent-ink transition-transform hover:-translate-y-0.5"
            >
              {c.send}
            </button>
          )}
          {/* Note de confidentialité, contrepoint de confiance. */}
          <p className="mt-4 text-center text-xs leading-relaxed text-muted">
            {lang === "fr"
              ? "Vos coordonnées servent uniquement à vous répondre — jamais revendues, jamais partagées."
              : "Your details are only used to reply to you — never sold, never shared."}
          </p>
        </form>
      </div>
    </section>
  );
}
