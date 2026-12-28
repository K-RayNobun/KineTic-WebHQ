"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePrefs } from "@/lib/prefs";
import { CONTENT } from "@/lib/content";

const WHATSAPP_URL = "https://wa.me/237690000000";
const EMAIL_DISPLAY = "contact@kind.cm";

export function SiteFooter() {
  const { lang } = usePrefs();
  const c = CONTENT[lang];
  const [year, setYear] = useState<number | null>(null);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <footer className="border-t border-line bg-surface2">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.5fr_1fr_1.2fr] lg:px-8">
        <div>
          <p className="font-display text-2xl font-extrabold tracking-tight">
            KIND<span className="ml-1.5 inline-block size-2 translate-y-[-2px] rounded-[2px] bg-accent" aria-hidden="true" />
          </p>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">{c.footer.baseline}</p>
          <p className="mono-xs mt-4 text-muted">{c.location}</p>
        </div>

        <nav aria-label={c.footer.sections.site}>
          <p className="mono-xs font-semibold text-accent">{c.footer.sections.site}</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link className="text-muted transition-colors hover:text-fog" href="/">{c.footer.links.home}</Link></li>
            <li><Link className="text-muted transition-colors hover:text-fog" href="/services">{c.footer.links.services}</Link></li>
            <li><Link className="text-muted transition-colors hover:text-fog" href="/portfolio">{c.footer.links.portfolio}</Link></li>
          </ul>
        </nav>

        <nav aria-label={c.footer.sections.contact}>
          <p className="mono-xs font-semibold text-accent">{c.footer.sections.contact}</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link className="text-muted transition-colors hover:text-fog" href="/contact">{c.footer.links.contact}</Link></li>
            <li><Link className="text-muted transition-colors hover:text-fog" href="/quiz">{c.footer.links.quiz}</Link></li>
            <li>
              <a href={`mailto:${EMAIL_DISPLAY}`} className="text-muted transition-colors hover:text-fog">
                {EMAIL_DISPLAY}
              </a>
            </li>
            <li>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted transition-colors hover:text-fog"
              >
                {lang === "fr" ? "WhatsApp — réponse sous 24 h" : "WhatsApp — replies within 24h"}
              </a>
            </li>
          </ul>
        </nav>
      </div>

      <div className="border-t border-line/60">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© {year ?? 2026} KIND. {c.footer.rights}</p>
          <p className="mono-xs">{c.footer.demoNote}</p>
        </div>
      </div>
    </footer>
  );
}
