import { demoUrl, type DemoSite } from "@/lib/sites";

type FrameProps = {
  site: DemoSite;
  className?: string;
};

/**
 * Écran d'ordinateur portable : barre de navigateur + iframe interactive.
 * Le bouton "Plein écran" ouvre le site démo dans un autre onglet.
 */
export function BrowserFrame({ site, className = "" }: FrameProps) {
  return (
    <div
      className={`overflow-hidden border border-line bg-surface shadow-[0_24px_80px_-24px_rgba(0,0,0,0.8)] ${className}`}
    >
      <div className="flex items-center gap-3 border-b border-line bg-surface2 px-4 py-3">
        <div className="flex shrink-0 gap-1.5" aria-hidden="true">
          <span className="size-3 rounded-full bg-[#ff5f57]" />
          <span className="size-3 rounded-full bg-[#febc2e]" />
          <span className="size-3 rounded-full bg-[#28c840]" />
        </div>
        <div className="flex min-w-0 flex-1 items-center gap-2 rounded-md bg-base px-3 py-1.5 text-xs text-muted">
          <svg
            viewBox="0 0 16 16"
            className="size-3.5 shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            <rect x="3" y="7" width="10" height="6" rx="1" />
            <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
          </svg>
          <span className="truncate font-mono">{site.domain}</span>
        </div>
        <a
          href={demoUrl(site.slug)}
          target="_blank"
          rel="noopener noreferrer"
          className="hidden shrink-0 items-center gap-1.5 bg-accent px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-accent-ink transition-transform hover:-translate-y-0.5 sm:inline-flex"
        >
          <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M6.5 3H3v10h10V9.5" />
            <path d="M9 3h4v4M13 3 7.5 8.5" />
          </svg>
          Plein écran
        </a>
      </div>
      <iframe
        src={demoUrl(site.slug)}
        title={`Version ordinateur de ${site.name}`}
        className="block h-[480px] w-full bg-white md:h-[560px]"
        loading="lazy"
      />
    </div>
  );
}

/**
 * Écran de téléphone : coque avec encoche + iframe interactive.
 * Le bouton "Plein écran" ouvre le site démo dans un autre onglet.
 */
export function PhoneFrame({ site, className = "" }: FrameProps) {
  return (
    <div className={className}>
      <div className="mx-auto w-full max-w-[390px] rounded-[2.6rem] border border-line bg-surface2 p-2.5 shadow-[0_24px_80px_-24px_rgba(0,0,0,0.8)]">
        <div className="relative overflow-hidden rounded-[2rem] bg-white">
          <div
            className="absolute left-1/2 top-2 z-10 h-5 w-24 -translate-x-1/2 rounded-full bg-[#0d0d10]"
            aria-hidden="true"
          />
          <iframe
            src={demoUrl(site.slug)}
            title={`Version mobile de ${site.name}`}
            className="block h-[620px] w-full bg-white md:h-[660px]"
            loading="lazy"
          />
        </div>
      </div>
      <div className="mt-4 text-center">
        <a
          href={demoUrl(site.slug)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 border border-line bg-surface px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-fog transition-colors hover:border-accent hover:text-accent"
        >
          <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M6.5 3H3v10h10V9.5" />
            <path d="M9 3h4v4M13 3 7.5 8.5" />
          </svg>
          Ouvrir la version mobile en plein écran
        </a>
      </div>
    </div>
  );
}

/**
 * Vignette de carte portfolio : aperçu réel du site démo, réduit et non cliquable
 * (le clic mène vers la page de présentation).
 */
export function SitePreview({ site }: { site: DemoSite }) {
  return (
    <div className="relative h-56 overflow-hidden border-b border-line bg-white">
      <iframe
        src={demoUrl(site.slug)}
        title={`Aperçu de ${site.name}`}
        aria-hidden="true"
        tabIndex={-1}
        className="pointer-events-none absolute left-0 top-0 h-[720px] w-[200%] origin-top-left scale-50 border-0"
        loading="lazy"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-base/25 to-transparent" />
    </div>
  );
}
