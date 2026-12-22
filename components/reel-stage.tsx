"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { drive, range, clamp } from "@/lib/scroll-engine";
import type { DemoSite } from "@/lib/sites";

/*
 * La bobine des six démos — 400svh épinglés.
 * Le scroll vertical fait glisser la rangée de cadres vers la gauche ;
 * le cadre le plus proche de la ligne de mise au point est net et plein,
 * les autres s'atténuent. Chaque cadre est un lien vers une vraie démo.
 */

const FOCUS = 0.62; /* ligne de mise au point, en fraction de la largeur d'écran */

export function ReelStage({ sites }: { sites: DemoSite[] }) {
  const stageRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLOListElement>(null);
  const cardsRef = useRef<(HTMLLIElement | null)[]>([]);
  const imgsRef = useRef<(HTMLImageElement | null)[]>([]);
  const barRef = useRef<HTMLSpanElement>(null);
  const nowRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const track = trackRef.current;
    if (!stage || !track) return;

    const cards = cardsRef.current.filter(Boolean) as HTMLLIElement[];
    const imgs = imgsRef.current.filter(Boolean) as HTMLImageElement[];
    const bar = barRef.current;
    const now = nowRef.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    return drive(stage, (p) => {
      const vw = window.innerWidth;
      const k = range(p, 0.04, 0.96);
      const travel = Math.max(0, track.offsetLeft + track.scrollWidth - vw * 0.94);
      track.style.transform = `translate3d(${-k * travel}px, 0, 0)`;

      let nearest = 0;
      let best = Infinity;

      /* Tout lire d'abord, puis tout écrire, dans la même frame. */
      const rects = cards.map((c) => c.getBoundingClientRect());
      rects.forEach((r, i) => {
        const off = (r.left + r.width / 2 - vw * FOCUS) / vw;
        const a = clamp(Math.abs(off) * 1.6, 0, 1);
        cards[i].style.opacity = String(1 - a * 0.55);
        cards[i].style.transform = `scale(${1 - a * 0.07})`;
        if (!reduced && imgs[i])
          imgs[i].style.transform = `translate3d(${off * -60}px, 0, 0) scale(1.15)`;
        if (Math.abs(off) < best) {
          best = Math.abs(off);
          nearest = i;
        }
      });

      if (bar) bar.style.transform = `scaleX(${k})`;
      if (now) now.textContent = String(nearest + 1).padStart(2, "0");
    });
  }, []);

  return (
    <section
      ref={stageRef}
      id="bobine"
      className="stage relative"
      style={{ height: "400svh" }}
      aria-labelledby="bobine-titre"
    >
      <div className="stage__pin reel flex flex-col justify-center md:flex-row md:items-center">
        <div className="reel__intro relative z-10 w-full shrink-0 bg-base px-4 pb-6 pt-4 md:w-[36vw] md:bg-base/95 md:pl-6 md:pr-10 lg:w-[32vw] lg:pl-8">
          <p className="mono-xs text-accent">La bobine — six vrais sites</p>
          <h2 id="bobine-titre" className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
            Faites défiler.
            <br />
            Cliquez dedans.
          </h2>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
            Chaque cadre ouvre une démo complète : filtrez la boutique,
            remplissez le panier, envoyez le formulaire. Rien n&apos;est une image.
          </p>
          <p className="mono-xs mt-8 text-muted" aria-hidden="true">
            <span ref={nowRef} className="text-fog tabnums">01</span> /{" "}
            {String(sites.length).padStart(2, "0")}{" "}
            <span className="relative ml-2 inline-block h-px w-24 align-middle bg-line">
              <span
                ref={barRef}
                className="absolute inset-0 origin-left bg-accent"
                style={{ transform: "scaleX(0)" }}
              />
            </span>
          </p>
        </div>

        <ol
          ref={trackRef}
          className="reel__track flex list-none gap-5 p-0 md:gap-7"
          style={{ willChange: "transform" }}
        >
          {sites.map((site, i) => (
            <li
              key={site.slug}
              ref={(el) => {
                cardsRef.current[i] = el;
              }}
              className="w-[58vw] shrink-0 origin-bottom sm:w-[26vw] lg:w-[23vw]"
            >
              <Link
                href={`/portfolio/${site.slug}`}
                className="group block"
                aria-label={`Ouvrir la démo ${site.name} — ${site.tagline}`}
              >
                <div className="reel__frame relative aspect-[3/4] overflow-hidden rounded-[6px] border border-line">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    ref={(el) => {
                      imgsRef.current[i] = el;
                    }}
                    src={site.photo}
                    alt={`${site.name} — ${site.tagline}`}
                    width={840}
                    height={1120}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                  <span
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(to top, rgba(8,9,12,0.82) 0%, rgba(8,9,12,0.1) 45%, transparent 70%)",
                    }}
                    aria-hidden="true"
                  />
                  <span
                    className="absolute left-0 top-0 h-1 w-full origin-left scale-x-0 transition-transform duration-300 group-hover:scale-x-100"
                    style={{ background: site.accent }}
                    aria-hidden="true"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em]" style={{ color: site.accent }}>
                      {site.location}
                    </p>
                    <p className="mt-1 font-display text-xl font-bold tracking-tight text-white">
                      {site.name}
                    </p>
                    <p className="mt-1 line-clamp-2 text-xs leading-snug text-white/70">
                      {site.tagline}
                    </p>
                  </div>
                </div>
                <p className="mono-xs mt-3 flex items-center justify-between text-muted">
                  <span>{site.domain}</span>
                  <span aria-hidden="true">↗</span>
                </p>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
