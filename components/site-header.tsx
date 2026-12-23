"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { usePrefs } from "@/lib/prefs";
import { CONTENT } from "@/lib/content";
import { PrefsWidget } from "@/components/prefs-widget";

export function Logo({ className = "" }: { className?: string }) {
  const { lang } = usePrefs();
  return (
    <Link
      href="/"
      className={`group inline-flex items-baseline gap-1.5 font-display font-extrabold tracking-tight ${className}`}
      aria-label="KIND — Accueil"
    >
      <span className="text-xl tracking-[0.02em] text-fog md:text-2xl">
        KIND
      </span>
      <span
        className="inline-block size-2 translate-y-[-3px] rounded-[2px] bg-accent transition-transform duration-300 group-hover:rotate-45"
        aria-hidden="true"
      />
    </Link>
  );
}

export function SiteHeader() {
  const { lang, setLang } = usePrefs();
  const c = CONTENT[lang];
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [prefsOpen, setPrefsOpen] = useState(false);

  const close = () => setOpen(false);
  const closeAll = () => {
    setOpen(false);
    setPrefsOpen(false);
  };

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-50 border-b border-line/80 bg-base/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-5">
          <Logo />
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.25em] text-muted lg:inline" aria-hidden="true">
            {c.location}
          </span>
        </div>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Navigation principale">
          {c.nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={closeAll}
              className={`px-4 py-2 font-mono text-xs uppercase tracking-[0.14em] transition-colors ${
                isActive(item.href)
                  ? "text-accent"
                  : "text-muted hover:text-fog"
              }`}
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/quiz"
            className="ml-2 bg-accent px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-accent-ink transition-transform hover:-translate-y-0.5"
          >
            {c.footer.links.quiz}
          </Link>

          {/* Bascule de langue */}
          <button
            type="button"
            onClick={() => setLang(lang === "fr" ? "en" : "fr")}
            className="ml-2 border border-line px-3 py-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-muted transition-colors hover:border-accent hover:text-accent"
            aria-label={lang === "fr" ? "Switch to English" : "Passer en français"}
          >
            {c.langSwitch}
          </button>

          <div className="ml-1">
            <PrefsWidget onNavigate={() => setPrefsOpen(false)} />
          </div>
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <PrefsWidget />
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
          {c.nav.map((item) => (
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
            href="/quiz"
            onClick={close}
            className="mt-3 block bg-accent px-5 py-3 text-center font-mono text-sm font-semibold uppercase tracking-[0.12em] text-accent-ink"
          >
            {c.footer.links.quiz}
          </Link>
          <button
            type="button"
            onClick={() => {
              setLang(lang === "fr" ? "en" : "fr");
              close();
            }}
            className="mt-2 block w-full border border-line px-5 py-3 font-mono text-sm uppercase tracking-[0.12em] text-muted"
          >
            {lang === "fr" ? "Switch to English" : "Passer en français"}
          </button>
        </nav>
      )}
    </header>
  );
}
