"use client";

import { useState } from "react";

type Fields = {
  name: string;
  email: string;
  phone: string;
  projectType: string;
  services: string[];
  budget: string;
  message: string;
};

const EMPTY: Fields = {
  name: "",
  email: "",
  phone: "",
  projectType: "",
  services: [],
  budget: "",
  message: "",
};

const PROJECT_TYPES = [
  "Site vitrine (entreprise / association)",
  "Boutique en ligne (e-commerce)",
  "Portfolio / site créatif",
  "Site de services (rendez-vous, catalogue)",
  "Autre / je ne sais pas encore",
];

const SERVICE_OPTIONS = [
  "Création de site web",
  "Génération de contenu",
  "Community management",
  "Maintenance & croissance",
];

const BUDGETS = [
  "Moins de 300 000 FCFA",
  "300 000 – 800 000 FCFA",
  "800 000 – 2 000 000 FCFA",
  "Plus de 2 000 000 FCFA",
  "À définir ensemble",
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^(?:\+237\s?)?6\d{2}[\s.]?(\d{2}[\s.]?){2}\d{2}$/;

export function ContactForm() {
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const set = <K extends keyof Fields>(key: K, value: Fields[K]) => {
    setFields((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const toggleService = (service: string) => {
    set("services",
      fields.services.includes(service)
        ? fields.services.filter((s) => s !== service)
        : [...fields.services, service]
    );
  };

  const validate = (): boolean => {
    const next: Partial<Record<keyof Fields, string>> = {};
    if (fields.name.trim().length < 2) next.name = "Indiquez votre nom ou celui de votre entreprise.";
    if (!EMAIL_RE.test(fields.email.trim())) next.email = "Adresse e-mail invalide (ex. nom@entreprise.cm).";
    if (!PHONE_RE.test(fields.phone.trim())) next.phone = "Numéro invalide (ex. +237 6 90 00 00 00).";
    if (!fields.projectType) next.projectType = "Choisissez le type de site qui vous intéresse.";
    if (fields.services.length === 0) next.services = "Sélectionnez au moins un service.";
    if (fields.message.trim().length < 15) next.message = "Décrivez votre projet en quelques mots (15 caractères minimum).";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      const firstError = document.querySelector<HTMLElement>("[data-error='true']");
      firstError?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setSending(true);
    // Simulation 100 % front-end de l'envoi vers le backend.
    window.setTimeout(() => {
      setSending(false);
      setSent(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 1200);
  };

  if (sent) {
    return (
      <div className="border border-accent/40 bg-surface p-10 text-center sm:p-14">
        <div className="mx-auto flex size-16 items-center justify-center border border-accent/40 bg-accent/10">
          <svg viewBox="0 0 24 24" className="size-8 text-accent" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
            <path d="M4 12.5 9.5 18 20 6.5" />
          </svg>
        </div>
        <h2 className="mt-6 font-display text-3xl font-bold tracking-tight">
          Message envoyé, {fields.name.split(" ")[0]} !
        </h2>
        <p className="mx-auto mt-4 max-w-md leading-relaxed text-muted">
          Merci pour votre intérêt. Un membre de l&apos;équipe KINETIC vous
          répond sous 24h ouvrées à l&apos;adresse{" "}
          <span className="font-semibold text-fog">{fields.email}</span> pour
          échanger sur votre projet.
        </p>
        <div className="mx-auto mt-8 max-w-md border border-line bg-base p-6 text-left">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted">
            Récapitulatif
          </p>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Type de projet</dt>
              <dd className="text-right font-medium">{fields.projectType}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Services</dt>
              <dd className="text-right font-medium">{fields.services.join(", ")}</dd>
            </div>
            {fields.budget && (
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Budget</dt>
                <dd className="text-right font-medium">{fields.budget}</dd>
              </div>
            )}
          </dl>
        </div>
        <button
          type="button"
          onClick={() => {
            setFields(EMPTY);
            setSent(false);
          }}
          className="mt-8 border border-line px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.1em] text-fog transition-colors hover:border-accent"
        >
          Envoyer un autre message
        </button>
      </div>
    );
  }

  const inputClass = (hasError: boolean) =>
    `w-full border border-line bg-base px-4 py-3.5 text-sm text-fog outline-none transition-colors placeholder:text-muted/60 focus:border-accent ${
      hasError ? "border-[#ff6b6b]" : "border-line"
    }`;

  return (
    <form onSubmit={handleSubmit} noValidate className="edge p-7 sm:p-10">
      <div className="grid gap-5 sm:grid-cols-2">
        <div data-error={!!errors.name}>
          <label htmlFor="name" className="mb-2 block text-sm font-semibold">
            Nom ou entreprise <span className="text-accent">*</span>
          </label>
          <input
            id="name"
            type="text"
            value={fields.name}
            onChange={(e) => set("name", e.target.value)}
            placeholder="Ex. Nadège Mbarga, Institut Kariba"
            className={inputClass(!!errors.name)}
          />
          {errors.name && <p className="mt-1.5 text-xs text-[#ff8f8f]">{errors.name}</p>}
        </div>

        <div data-error={!!errors.email}>
          <label htmlFor="email" className="mb-2 block text-sm font-semibold">
            E-mail <span className="text-accent">*</span>
          </label>
          <input
            id="email"
            type="email"
            value={fields.email}
            onChange={(e) => set("email", e.target.value)}
            placeholder="nom@entreprise.cm"
            className={inputClass(!!errors.email)}
          />
          {errors.email && <p className="mt-1.5 text-xs text-[#ff8f8f]">{errors.email}</p>}
        </div>

        <div data-error={!!errors.phone}>
          <label htmlFor="phone" className="mb-2 block text-sm font-semibold">
            Téléphone / WhatsApp <span className="text-accent">*</span>
          </label>
          <input
            id="phone"
            type="tel"
            value={fields.phone}
            onChange={(e) => set("phone", e.target.value)}
            placeholder="+237 6 90 00 00 00"
            className={inputClass(!!errors.phone)}
          />
          {errors.phone && <p className="mt-1.5 text-xs text-[#ff8f8f]">{errors.phone}</p>}
        </div>

        <div data-error={!!errors.projectType}>
          <label htmlFor="projectType" className="mb-2 block text-sm font-semibold">
            Type de site <span className="text-accent">*</span>
          </label>
          <select
            id="projectType"
            value={fields.projectType}
            onChange={(e) => set("projectType", e.target.value)}
            className={`${inputClass(!!errors.projectType)} appearance-none ${fields.projectType ? "" : "text-muted/60"}`}
          >
            <option value="" disabled>
              Choisissez dans la liste…
            </option>
            {PROJECT_TYPES.map((type) => (
              <option key={type} value={type} className="bg-surface text-fog">
                {type}
              </option>
            ))}
          </select>
          {errors.projectType && <p className="mt-1.5 text-xs text-[#ff8f8f]">{errors.projectType}</p>}
        </div>
      </div>

      <div className="mt-5" data-error={!!errors.services}>
        <p className="mb-2 text-sm font-semibold">
          Services souhaités <span className="text-accent">*</span>
        </p>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {SERVICE_OPTIONS.map((service) => {
            const checked = fields.services.includes(service);
            return (
              <button
                key={service}
                type="button"
                onClick={() => toggleService(service)}
                aria-pressed={checked}
                className={`flex items-center gap-3 border px-4 py-3 text-left text-sm transition-colors ${
                  checked
                    ? "border-accent bg-accent/10 font-semibold"
                    : "border-line bg-base text-muted hover:text-fog"
                }`}
              >
                <span
                  className={`flex size-5 shrink-0 items-center justify-center rounded-md border ${
                    checked ? "border-accent bg-accent" : "border-line"
                  }`}
                  aria-hidden="true"
                >
                  {checked && (
                    <svg viewBox="0 0 20 20" className="size-3 text-accent-ink" fill="none" stroke="currentColor" strokeWidth="4">
                      <path d="M4 10.5 8 14.5 16 5.5" />
                    </svg>
                  )}
                </span>
                {service}
              </button>
            );
          })}
        </div>
        {errors.services && <p className="mt-1.5 text-xs text-[#ff8f8f]">{errors.services}</p>}
      </div>

      <div className="mt-5">
        <label htmlFor="budget" className="mb-2 block text-sm font-semibold">
          Budget estimé <span className="font-normal text-muted">(facultatif)</span>
        </label>
        <select
          id="budget"
          value={fields.budget}
          onChange={(e) => set("budget", e.target.value)}
          className={`${inputClass(false)} appearance-none ${fields.budget ? "" : "text-muted/60"}`}
        >
          <option value="" disabled>
            Choisissez une fourchette…
          </option>
          {BUDGETS.map((budget) => (
            <option key={budget} value={budget} className="bg-surface text-fog">
              {budget}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-5" data-error={!!errors.message}>
        <label htmlFor="message" className="mb-2 block text-sm font-semibold">
          Votre projet <span className="text-accent">*</span>
        </label>
        <textarea
          id="message"
          rows={5}
          value={fields.message}
          onChange={(e) => set("message", e.target.value)}
          placeholder="Parlez-nous de votre activité, de ce que vous vendez, de vos envies…"
          className={`${inputClass(!!errors.message)} resize-y`}
        />
        {errors.message && <p className="mt-1.5 text-xs text-[#ff8f8f]">{errors.message}</p>}
      </div>

      <button
        type="submit"
        disabled={sending}
        className="mt-7 w-full bg-accent py-4 font-mono text-sm font-bold uppercase tracking-[0.12em] text-accent-ink transition-transform hover:-translate-y-0.5 disabled:cursor-wait disabled:opacity-70 disabled:hover:translate-y-0 sm:w-auto sm:px-12"
      >
        {sending ? "Envoi en cours…" : "Envoyer ma demande"}
      </button>
      <p className="mt-4 text-xs text-muted">
        Formulaire de démonstration : l&apos;envoi est simulé côté navigateur,
        aucune donnée ne quitte cette page.
      </p>
    </form>
  );
}
