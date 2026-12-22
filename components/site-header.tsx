"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const NAV = [
  { href: "/", label: "Accueil" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/services", label: "Services" },
  { href: "/contact", label: "Contact" },
];

/* Bascule sombre (gris métal + orange) / clair (argent + violet) */
export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const [light, setLight] = useState(false);

  // Garde-fou d'hydratation : le thème est peint avant le premier rendu
  // par un script inline ; on synchronise l'icône après le montage.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLight(document.documentElement.getAttribute("data-theme") === "light");
  }, []);

  const toggle = () => {
    const next = !light;
    setLight(next);
    if (next) {
      document.documentElement.setAttribute("data-theme", "light");
      try {
        localStorage.setItem("kinetic-theme", "light");
      } catch {}
    } else {
      document.documentElement.removeAttribute("data-theme");
      try {
        localStorage.removeItem("kinetic-theme");
      } catch {}
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={light ? "Passer au thème sombre" : "Passer au thème clair"}
      title={light ? "Thème sombre — graphite + orange" : "Thème clair — argent + violet"}
      className={`group inline-flex items-center justify-center gap-2 border border-line bg-surface text-muted transition-colors hover:border-accent hover:text-fog ${
        compact ? "size-10" : "size-10"
      }`}
    >
      {light ? (
        /* Lune : thème sombre */
        <svg viewBox="0 0 20 20" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <path d="M16.5 12.4A7 7 0 0 1 7.6 3.5a7 7 0 1 0 8.9 8.9Z" />
        </svg>
      ) : (
        /* Soleil : thème clair */
        <svg viewBox="0 0 20 20" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <circle cx="10" cy="10" r="3.6" />
          <path d="M10 1.8v2.1M10 16.1v2.1M1.8 10h2.1M16.1 10h2.1M4.2 4.2l1.5 1.5M14.3 14.3l1.5 1.5M15.8 4.2l-1.5 1.5M5.7 14.3l-1.5 1.5" />
        </svg>
      )}
    </button>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/"
      className={`group inline-flex items-baseline gap-1 font-display font-extrabold tracking-tight ${className}`}
      aria-label="KINETIC — Accueil"
    >
      <span className="metal-text text-xl md:text-2xl">
        KINETIC
      </span>
      <span className="inline-block size-2 translate-y-[-3px] bg-accent transition-transform duration-300 group-hover:rotate-45" />
    </Link>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-50 border-b border-line/80 bg-base/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-5">
          <Logo />
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.25em] text-muted lg:inline" aria-hidden="true">
            Douala · 4.05°N
          </span>
        </div>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Navigation principale">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={close}
              className={`px-4 py-2 font-mono text-xs uppercase tracking-[0.14em] transition-colors ${
                isActive(item.href)
                  ? "text-accent"
                  : "text-muted hover:text-fog"
              }`}
            >
              {item.label}
            </Link>
          ))}
          <ThemeToggle />
          <Link
            href="/contact"
            className="ml-3 bg-accent px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-accent-ink transition-transform hover:-translate-y-0.5"
          >
            Démarrer un projet
          </Link>
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="flex size-10 items-center justify-center border border-line text-fog"
            aria-expanded={open}
            aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
          >
            <span className="relative block h-4 w-5">
              <span
                className={`absolute left-0 top-0 h-0.5 w-5 bg-fog transition-all duration-300 ${
                  open ? "top-1.5 rotate-45" : ""
                }`}
              />
              <span
                className={`absolute left-0 top-1.5 h-0.5 w-5 bg-fog transition-all duration-300 ${
                  open ? "opacity-0" : ""
                }`}
              />
              <span
                className={`absolute left-0 top-3 h-0.5 w-5 bg-fog transition-all duration-300 ${
                  open ? "top-1.5 -rotate-45" : ""
                }`}
              />
            </span>
          </button>
        </div>
      </div>

      {open && (
        <nav
          className="border-t border-line bg-base px-4 pb-6 pt-3 md:hidden"
          aria-label="Navigation mobile"
        >
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={close}
              className={`block px-4 py-3 font-mono text-sm uppercase tracking-[0.12em] ${
                isActive(item.href)
                  ? "text-accent"
                  : "text-muted hover:text-fog"
              }`}
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/contact"
            onClick={close}
            className="mt-3 block bg-accent px-5 py-3 text-center font-mono text-sm font-semibold uppercase tracking-[0.12em] text-accent-ink"
          >
            Démarrer un projet
          </Link>
        </nav>
      )}
    </header>
  );
}
