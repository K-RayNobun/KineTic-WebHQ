import Link from "next/link";
import { categories } from "@/lib/sites";

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-surface/60">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="font-display text-2xl font-extrabold tracking-tight">
              <span className="metal-text">KINETIC</span>
              <span className="ml-1 inline-block size-2 bg-accent" />
            </p>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
              Création de sites, contenu hebdomadaire, réseaux animés.
              Un seul contrat, un seul interlocuteur, à Douala.
            </p>
            <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.25em] text-muted">
              4.05°N · 9.70°E — Douala
            </p>
          </div>

          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.25em] text-muted">
              Catégories de sites
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/portfolio#${cat.id}`}
                    className="text-fog/80 transition-colors hover:text-accent"
                  >
                    {cat.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.25em] text-muted">
              Services
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/services#creation" className="text-fog/80 transition-colors hover:text-accent">
                  Création de sites web
                </Link>
              </li>
              <li>
                <Link href="/services#contenu" className="text-fog/80 transition-colors hover:text-accent">
                  Génération de contenu
                </Link>
              </li>
              <li>
                <Link href="/services#community" className="text-fog/80 transition-colors hover:text-accent">
                  Community management
                </Link>
              </li>
              <li>
                <Link href="/services#croissance" className="text-fog/80 transition-colors hover:text-accent">
                  Maintenance &amp; croissance
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.25em] text-muted">
              Contact
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-fog/80">
              <li>Douala, Cameroun</li>
              <li>
                <a href="mailto:contact@kinetic.cm" className="transition-colors hover:text-accent">
                  contact@kinetic.cm
                </a>
              </li>
              <li>
                <a href="tel:+237690000000" className="transition-colors hover:text-accent">
                  +237 690 00 00 00
                </a>
              </li>
              <li className="pt-2">
                <Link
                  href="/contact"
                  className="inline-block bg-accent px-5 py-2 font-mono text-xs font-bold uppercase tracking-[0.12em] text-accent-ink"
                >
                  Démarrer un projet
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-line pt-6 font-mono text-[11px] uppercase tracking-[0.18em] text-muted sm:flex-row">
          <p>© 2026 KINETIC — Douala, Cameroun</p>
          <p>Sites · Contenu · Réseaux</p>
        </div>
      </div>
    </footer>
  );
}
