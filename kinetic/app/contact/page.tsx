import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Parlez de votre projet à KINETIC : création de site web, génération de contenu, community management. Réponse sous 24h ouvrées.",
};

const CARDS = [
  {
    title: "Par e-mail",
    value: "contact@kinetic.cm",
    href: "mailto:contact@kinetic.cm",
    icon: (
      <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <rect x="2" y="4" width="16" height="12" rx="2" />
        <path d="m3 6 7 5 7-5" />
      </svg>
    ),
  },
  {
    title: "Par téléphone / WhatsApp",
    value: "+237 690 00 00 00",
    href: "tel:+237690000000",
    icon: (
      <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M4 3h4l2 5-2.5 1.5a11 11 0 0 0 5 5L14 12l5 2v4a12 12 0 0 1-4-1A13 13 0 0 1 4 3Z" />
      </svg>
    ),
  },
  {
    title: "Basés à",
    value: "Douala, Cameroun",
    icon: (
      <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M10 18s6-5.5 6-10a6 6 0 1 0-12 0c0 4.5 6 10 6 10Z" />
        <circle cx="10" cy="8" r="2.2" />
      </svg>
    ),
  },
];

export default function ContactPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <div className="bg-grid absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl px-4 pb-14 pt-16 sm:px-6 md:pt-20 lg:px-8">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.3em] text-accent">
            Contact — réponse sous 24 h ouvrées
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-extrabold leading-[1.02] tracking-tight sm:text-6xl">
            Dites-nous ce que
            <br />
            <span className="metal-text">vous vendez.</span>
          </h1>
          <p className="mt-5 max-w-2xl leading-relaxed text-muted">
            Un site à créer, du contenu à produire, des réseaux à animer — ou
            tout à la fois. Écrivez quelques lignes, on répond sous 24 h
            ouvrées.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr] lg:gap-14">
          <ContactForm />

          <aside className="space-y-5">
            {CARDS.map((card) => {
              const inner = (
                <>
                  <span className="flex size-11 shrink-0 items-center justify-center border border-accent/40 bg-accent/10 text-accent">
                    {card.icon}
                  </span>
                  <span>
                    <span className="block font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
                      {card.title}
                    </span>
                    <span className="mt-1 block font-display text-lg font-bold text-fog">
                      {card.value}
                    </span>
                  </span>
                </>
              );
              return card.href ? (
                <a
                  key={card.title}
                  href={card.href}
                  className="flex items-center gap-4 border border-line bg-surface p-5 transition-colors hover:border-accent/60"
                >
                  {inner}
                </a>
              ) : (
                <div key={card.title} className="flex items-center gap-4 border border-line bg-surface p-5">
                  {inner}
                </div>
              );
            })}

            <div className="edge p-7">
              <h2 className="font-display text-xl font-bold tracking-tight">
                Ce qui se passe ensuite
              </h2>
              <ol className="mt-5 space-y-4">
                {[
                  "Nous lisons votre message et regardons votre secteur.",
                  "Nous vous proposons un échange (téléphone ou rencontre).",
                  "Vous recevez une proposition claire : site, contenu, réseaux.",
                  "Si elle vous convient, on lance la création.",
                ].map((step, i) => (
                  <li key={step} className="flex gap-3.5 text-sm leading-relaxed text-muted">
                    <span className="flex size-6 shrink-0 items-center justify-center bg-accent font-mono text-xs font-bold text-accent-ink">
                      {i + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>

            <div className="border border-accent/40 bg-accent/5 p-7">
              <p className="font-display text-lg font-bold tracking-tight">
                Envie de voir avant de parler ?
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Les 6 démos du portfolio sont de vrais sites : testez-les
                comme un client, puis revenez nous dire laquelle ressemble à
                votre activité.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
