"use client";

import Link from "next/link";
import { usePrefs } from "@/lib/prefs";

/* 404 sur-mesure — même papier, même grille que le reste du siège. */

export default function NotFound() {
  const { lang } = usePrefs();
  const fr = lang === "fr";

  return (
    <section className="relative flex min-h-[calc(100svh-4rem)] items-center overflow-hidden">
      <div className="bg-grid absolute inset-0" aria-hidden="true" />
      {/* Numéro géant, comme les chapitres de l'accueil */}
      <p
        className="giant-num giant-num--faint pointer-events-none absolute -right-4 top-1/2 -translate-y-1/2 select-none"
        style={{ fontSize: "clamp(12rem, 34vw, 30rem)" }}
        aria-hidden="true"
      >
        404
      </p>

      <div className="relative mx-auto w-full max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="max-w-xl">
          <p className="mono-xs font-semibold text-accent">
            {fr ? "ÉTAGE INTROUVABLE" : "FLOOR NOT FOUND"}
          </p>
          <h1 className="mt-4 font-display text-4xl font-extrabold leading-[1.02] tracking-[-0.02em] sm:text-5xl">
            {fr
              ? "Cette porte ne mène nulle part."
              : "This door leads nowhere."}
          </h1>
          <p className="mt-5 max-w-md leading-relaxed text-muted">
            {fr
              ? "L'adresse a peut-être changé d'étage, ou le couloir a été déplacé. Le siège, lui, est toujours debout."
              : "The address may have moved to another floor, or the corridor was redrawn. The headquarters still stands."}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/"
              className="rounded-full bg-fog px-7 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.14em] text-base transition-transform hover:-translate-y-0.5"
            >
              {fr ? "Revenir à l'accueil" : "Back to home"}
            </Link>
            <Link
              href="/services"
              className="rounded-full border border-line bg-surface px-7 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.14em] text-fog transition-colors hover:border-accent"
            >
              {fr ? "Voir les départements" : "Browse departments"}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
