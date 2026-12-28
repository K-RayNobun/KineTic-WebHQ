"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { onFrame, pinProgress } from "@/lib/scroll-engine";
import { usePrefs } from "@/lib/prefs";
import { motionAudio } from "@/lib/motion-audio";
import { CONTENT, type Section } from "@/lib/content";

/* =====================================================================
   /MOTION — l'accueil de KIND, coupée au montage.

   Même contenu, même funnel que la page d'accueil, mais chaque
   chapitre devient un écran de motion design à lui seul :
   • typo cinétique : mots qui basculent en 3D, sortent du flou,
     tombent du ciel ou jaillissent avec dépassement ;
   • instrumentation : timecode scrubé par le scroll, compteur de
     plans, croix de repérage, grilles qui dérivent, scanlines ;
   • cut de transition : lattes diagonales qui se lèvent.

   Pas de 3D ici : la scène est purement graphique, pour laisser
   le mouvement porter la lecture.
   ===================================================================== */

const SECTION_COUNT = 9;
const CHAPTER_BOUNDS = Array.from({ length: SECTION_COUNT + 1 }, (_, i) => i / SECTION_COUNT);

const CHAPTER_TIMES = [
  7 + 40 / 60,
  9 + 10 / 60,
  10 + 50 / 60,
  13 + 20 / 60,
  15,
  17 + 10 / 60,
  18 + 40 / 60,
  20,
  21 + 20 / 60,
];

function chapterIndex(p: number): number {
  for (let i = CHAPTER_BOUNDS.length - 2; i >= 0; i--) {
    if (p >= CHAPTER_BOUNDS[i]) return i;
  }
  return 0;
}

function clockLabel(p: number): string {
  let i = 0;
  for (let k = CHAPTER_BOUNDS.length - 2; k >= 0; k--) {
    if (p >= CHAPTER_BOUNDS[k]) {
      i = k;
      break;
    }
  }
  const b0 = CHAPTER_BOUNDS[i];
  const b1 = CHAPTER_BOUNDS[i + 1];
  const t0 = CHAPTER_TIMES[i];
  const t1 = CHAPTER_TIMES[Math.min(i + 1, CHAPTER_TIMES.length - 1)];
  const u = b1 > b0 ? (p - b0) / (b1 - b0) : 0;
  const h = t0 + (t1 - t0) * u;
  const hh = Math.floor(h);
  const mm = Math.floor((h - hh) * 60);
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

/* Délai d'entrée échelonné */
const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;
const pad = (n: number) => String(n).padStart(2, "0");

/* Chapitres sombres : peau du header + couleurs du rail */
const DARK_CHAPTERS = [0, 4, 5, 6, 7, 8];

/* Remplissage des jauges du chapitre statistiques */
const GAUGES = [0.83, 0.28, 0.55, 1];

/* ---------- Petits composants de motion ---------- */

/** Mots qui basculent autour de l'axe X, l'un après l'autre. */
function FlipWords({
  text,
  base = 120,
  step = 60,
  className = "",
}: {
  text: string;
  base?: number;
  step?: number;
  className?: string;
}) {
  return (
    <span className={`mt-persp ${className}`}>
      {text.split(" ").map((w, i) => (
        <span
          key={`${w}-${i}`}
          className="mt-flip"
          style={{ ...d(base + i * step), marginRight: "0.24em" }}
        >
          {w}
        </span>
      ))}
    </span>
  );
}

/** Mots qui jaillissent avec un léger dépassement élastique. */
function PopWords({ text, base = 160, step = 70 }: { text: string; base?: number; step?: number }) {
  return (
    <span className="mt-persp">
      {text.split(" ").map((w, i) => (
        <span
          key={`${w}-${i}`}
          className="mt-pop"
          style={{ ...d(base + i * step), marginRight: "0.24em" }}
        >
          {w}
        </span>
      ))}
    </span>
  );
}

/** Mots qui sortent du flou, comme une image qui fait la mise au point. */
function BlurWords({ text, base = 160, step = 42 }: { text: string; base?: number; step?: number }) {
  return (
    <span>
      {text.split(" ").map((w, i) => (
        <span
          key={`${w}-${i}`}
          className="mt-blur"
          style={{ ...d(base + i * step), marginRight: "0.26em" }}
        >
          {w}
        </span>
      ))}
    </span>
  );
}

/** Texte saisi au clavier, caractère par caractère — assez vite pour
    suivre une lecture fluide, jamais au point de la devancer. La place
    du paragraphe est réservée (copie invisible) : rien ne bouge en
    dessous pendant la saisie. Repart de zéro à chaque plan. */
function TypedText({
  text,
  active,
  delay = 0,
  speed = 1,
  className = "",
  caret = true,
}: {
  text: string;
  active: boolean;
  delay?: number;
  speed?: number;
  className?: string;
  caret?: boolean;
}) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!active) {
      setN(0);
      return;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const frozen = document.documentElement.getAttribute("data-anim") === "0";
    if (reduced || frozen) {
      setN(text.length);
      return;
    }
    let i = 0;
    let t: ReturnType<typeof setTimeout>;
    const step = () => {
      i += 1;
      setN(i);
      if (i % 3 === 0) motionAudio.sfx("tick");
      if (i >= text.length) return;
      const ch = text[i - 1];
      let ms = (24 + Math.random() * 14) / speed;
      if (",;:".includes(ch)) ms += 130 / speed;
      else if (".!?…".includes(ch)) ms += 240 / speed;
      else if (ch === "—" || ch === "»") ms += 160 / speed;
      t = setTimeout(step, ms);
    };
    t = setTimeout(step, delay);
    return () => clearTimeout(t);
  }, [active, text, delay, speed]);
  const done = n >= text.length;
  return (
    <p className={`relative ${className}`} aria-label={text}>
      <span aria-hidden="true" className="invisible">
        {text}
      </span>
      <span aria-hidden="true" className="absolute inset-0">
        {text.slice(0, n)}
        {caret && active && !done && <span className="mt-cursor" />}
      </span>
    </p>
  );
}

function CountUp({ value, active }: { value: string; active: boolean }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!active) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const m = value.match(/^(\d+)/);
    const target = m ? Number(m[1]) : 0;
    if (reduced) {
      setN(target);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const dur = 1000;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / dur);
      setN(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, value]);
  return <>{n}</>;
}

/** Valeur de statistique : nombre géant + unité minuscule, sans couper. */
function StatValue({ value, active }: { value: string; active: boolean }) {
  const m = value.match(/^(\d+)\s*(.*)$/);
  if (!m) return <>{value}</>;
  return (
    <span className="whitespace-nowrap">
      <CountUp value={value} active={active} />
      {m[2] && (
        <span className="ml-1 text-[0.34em] font-extrabold tracking-[-0.01em]">{m[2]}</span>
      )}
    </span>
  );
}

/** Jauge instrumentée sous chaque statistique. */
function Gauge({ pct, delay }: { pct: number; delay: number }) {
  return (
    <div className="mt-2.5 h-[3px] w-full overflow-hidden bg-fog/10" aria-hidden="true">
      <div className="mt-bar h-full bg-accent" style={{ ...d(delay), width: `${pct * 100}%` }} />
    </div>
  );
}

/** En-tête de chapitre façon « lower third » : tiret accent qui se
    dessine, puis timecode + kicker. */
function MotionHead({ i, s, light = false }: { i: number; s: Section; light?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <span className="mt-bar h-3 w-10 shrink-0 bg-accent" style={d(60)} aria-hidden="true" />
      <p className={`mono-xs min-w-0 max-w-[50vw] font-semibold sm:max-w-none ${light ? "text-accent" : "text-accent"}`}>
        <span className={light ? "text-white/40" : "text-fog/40"}>
          {pad(i + 1)} / 09
        </span>
        <span className="mx-2">·</span>
        {s.clock} — {s.kicker}
      </p>
    </div>
  );
}

function MarqueeBand({ light = false, items }: { light?: boolean; items?: string[] }) {
  const { lang } = usePrefs();
  const row =
    (items ??
      (lang === "fr"
        ? ["Sites sur mesure", "Contenu chaque semaine", "Réseaux animés", "Diagnostic gratuit", "Douala · Cameroun"]
        : ["Custom websites", "Weekly content", "Social media", "Free diagnostic", "Douala · Cameroon"])
    ).join("   ·   ");
  return (
    <div
      className={`ch-marquee overflow-hidden whitespace-nowrap ${
        light ? "text-white/45" : "text-muted"
      }`}
      aria-hidden="true"
    >
      <div className="animate-marquee inline-flex w-max font-mono text-[10px] uppercase tracking-[0.22em]">
        <span className="pr-10">{row}   ·   </span>
        <span className="pr-10">{row}   ·   </span>
      </div>
    </div>
  );
}

/** Fond d'écran de motion design : grille technique qui dérive + vignette. */
function Backdrop({ tone }: { tone: "dark" | "light" }) {
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className={`mt-grid ${tone === "dark" ? "mt-grid--dark" : "mt-grid--light"}`} />
      <div
        className="absolute inset-0"
        style={{
          background:
            tone === "dark"
              ? "radial-gradient(ellipse 120% 90% at 50% 15%, transparent 55%, rgba(0,0,0,0.5) 100%)"
              : "radial-gradient(ellipse 120% 90% at 50% 10%, transparent 60%, color-mix(in srgb, var(--c-fog) 7%, transparent) 100%)",
        }}
      />
    </div>
  );
}

/* ===================================================================== */

/** Bouton SON du HUD : démarre / coupe musique et SFX. Le son n'est
    jamais auto-démarré — un geste explicite est requis (et la
    préférence est retenue). */
function SoundToggle() {
  const { lang } = usePrefs();
  const [on, setOn] = useState(false);
  useEffect(() => {
    setOn(motionAudio.enabled);
    motionAudio.attach();
    return () => motionAudio.detach();
  }, []);
  return (
    <button
      type="button"
      onClick={() => {
        const next = !on;
        setOn(next);
        motionAudio.setEnabled(next);
        if (next) motionAudio.sfx("pop");
      }}
      aria-pressed={on}
      title={
        on
          ? lang === "fr"
            ? "Couper le son de la page"
            : "Mute the page"
          : lang === "fr"
            ? "Activer musique et effets sonores"
            : "Play background music and sound effects"
      }
      className={`absolute bottom-5 left-5 z-40 inline-flex items-center gap-2.5 rounded-full border px-3.5 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] backdrop-blur-md transition-colors ${
        on
          ? "border-accent bg-accent/12 text-accent hover:bg-accent/20"
          : "border-white/25 bg-black/35 text-[#c6cede] hover:border-accent/60 hover:text-accent"
      }`}
    >
      {on ? (
        <span className="mt-eq" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
      ) : (
        <svg viewBox="0 0 20 20" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M3 8v4h3l4 3.5v-11L6 8H3z" strokeLinejoin="round" />
          <path d="m13.5 8 4 4m0-4-4 4" strokeLinecap="round" />
        </svg>
      )}
      {on ? (lang === "fr" ? "Son on" : "Sound on") : lang === "fr" ? "Son off" : "Sound off"}
    </button>
  );
}

export function MotionStage() {
  const { lang } = usePrefs();
  const sections = CONTENT[lang].landing.chapters;
  const trackRef = useRef<HTMLElement>(null);
  const tcRef = useRef<HTMLSpanElement>(null);
  const cutRef = useRef<HTMLSpanElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [chapter, setChapter] = useState(0);
  const [wipe, setWipe] = useState(0);
  const [faqOpen, setFaqOpen] = useState(0);

  /* Peau du header : charbon sur les plans sombres. */
  useEffect(() => {
    const root = document.documentElement;
    const dark = DARK_CHAPTERS.includes(chapter);
    root.dataset.headerSkin = dark ? "dark" : "light";
    return () => {
      root.dataset.headerSkin = "light";
    };
  }, [chapter]);

  /* Boucle de scroll : progression → plan actif, --u, timecode. */
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let lastIdx = -1;
    let lastTc = "";
    let lastCut = "";
    let first = true;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const unsub = onFrame(() => {
      const { p, rect, vh } = pinProgress(track);
      if (rect.bottom < 0 || rect.top > vh) return;

      const progress = reduced ? 0.3 : Math.min(1, Math.max(0, p));
      const idx = chapterIndex(progress);
      if (idx !== lastIdx) {
        lastIdx = idx;
        if (!first) motionAudio.sfx("cut");
        first = false;
        motionAudio.setScene(DARK_CHAPTERS.includes(idx));
        setChapter((prev) => (prev === idx ? prev : idx));
        setWipe((w) => w + 1);
      }

      const b0 = CHAPTER_BOUNDS[idx];
      const b1 = CHAPTER_BOUNDS[idx + 1];
      const u = b1 > b0 ? Math.min(1, Math.max(0, (progress - b0) / (b1 - b0))) : 0;
      const el = sectionRefs.current[idx];
      if (el) el.style.setProperty("--u", u.toFixed(4));

      if (fillRef.current) fillRef.current.style.transform = `scaleX(${progress})`;

      /* Timecode : l'heure du plan + les secondes scrubées au scroll */
      const sec = Math.floor(u * 59);
      const tc = `${clockLabel(progress)}:${String(sec).padStart(2, "0")}`;
      if (tc !== lastTc && tcRef.current) {
        tcRef.current.textContent = tc;
        lastTc = tc;
      }
      const cut = `CUT ${pad(idx + 1)} / 09`;
      if (cut !== lastCut && cutRef.current) {
        cutRef.current.textContent = cut;
        lastCut = cut;
      }
    });

    return unsub;
  }, []);

  /* ---------- Rendu d'un plan ---------- */
  function renderSection(s: Section, i: number) {
    const active = chapter === i;
    const cut = active ? "" : "hidden";
    const sectionProps = {
      ref: (el: HTMLDivElement | null) => {
        sectionRefs.current[i] = el;
      },
      "data-active": active ? "1" : "0",
    };

    switch (s.kind) {
      case "hero":
        return (
          <div key="hero" {...sectionProps} className={`absolute inset-0 overflow-hidden bg-[#0a0e18] text-[#f4f6fb] ${cut}`}>
            <Backdrop tone="dark" />
            {/* Halo lampe qui respire */}
            <div
              className="mt-breathe absolute inset-0"
              style={{ background: "radial-gradient(ellipse 58% 48% at 74% 28%, rgba(240,125,30,0.15), transparent 70%)" }}
              aria-hidden="true"
            />
            <span className="mt-cross absolute left-[12%] top-[34%] hidden text-white sm:block" aria-hidden="true" />
            <span className="mt-cross absolute right-[16%] top-[64%] hidden text-white sm:block" aria-hidden="true" />
            {/* Timecode géant en fond, astre au découpage */}
            <div
              className="giant-num giant-num--light giant-num--faint font-mono"
              style={{ right: "-4%", bottom: "-10%", fontSize: "clamp(7rem,21vw,19rem)" }}
              aria-hidden="true"
            >
              07:40
            </div>
            <div className="relative flex h-full flex-col justify-end px-5 pb-36 pt-28 sm:justify-center sm:px-12 sm:pb-28 lg:px-20">
              <div className="max-w-[46rem]">
                <p className="mono-xs font-semibold text-accent">
                  <span className="mt-type">
                    {s.clock} — {s.kicker}
                  </span>
                  <span className="mt-cursor" aria-hidden="true" />
                </p>
                <h1 className="mt-4 font-display text-[clamp(2.3rem,5.6vw,5rem)] font-extrabold leading-[0.98] tracking-[-0.035em]">
                  <FlipWords text={s.title} base={140} step={65} />
                </h1>
                <TypedText
                  className="mt-6 max-w-lg text-[0.98rem] leading-relaxed text-[#a7b2c7] sm:text-[1.05rem]"
                  text={s.text}
                  active={active}
                  delay={760}
                />
                <div className="mt-8 ch-rise" style={d(840)}>
                  <Link
                    href={s.cta.href}
                    className="group inline-flex items-center gap-3 rounded-full bg-accent px-7 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.14em] text-accent-ink transition-transform hover:-translate-y-0.5"
                  >
                    {s.cta.label}
                    <svg viewBox="0 0 20 20" className="mt-nudge size-4" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                      <path d="M3 10h13m0 0-5-5m5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </Link>
                  {s.micro && <p className="mono-xs mt-3 text-[#8b96ab]">{s.micro}</p>}
                </div>
              </div>
            </div>
            {/* Indice de scroll : ligne qui tombe puis se résorbe */}
            <div
              className="absolute bottom-24 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2.5 sm:flex"
              aria-hidden="true"
            >
              <span className="mono-xs text-[#8b96ab]">{CONTENT[lang].landing.scrollHint}</span>
              <span className="mt-dropline block h-10 w-px bg-accent" />
            </div>
            {/* Générique : hachures + bandeau défilant */}
            <div className="absolute inset-x-0 bottom-0">
              <div className="mt-stripes h-1.5" aria-hidden="true" />
              <div className="border-t border-white/10 bg-black/25 py-3">
                <MarqueeBand light />
              </div>
            </div>
          </div>
        );

      case "stats":
        return (
          <div key="stats" {...sectionProps} className={`absolute inset-0 overflow-hidden bg-base text-fog ${cut}`}>
            <Backdrop tone="light" />
            {/* Balayage lumineux au changement de plan */}
            <span className="mt-scan" aria-hidden="true" />
            <span className="mt-cross absolute left-[8%] top-[22%] hidden text-fog sm:block" aria-hidden="true" />
            <div
              className="giant-num giant-num--faint"
              style={{ right: "4%", top: "34%", fontSize: "clamp(6rem,16vw,14rem)" }}
              aria-hidden="true"
            >
              83%
            </div>
            <div className="relative flex h-full flex-col px-5 pb-20 pt-28 sm:px-12 sm:pb-10 sm:pt-24 lg:px-20">
              <MotionHead i={i} s={s} />
              <h2 className="mt-6 max-w-4xl font-display text-[clamp(2rem,5vw,5rem)] font-extrabold leading-[0.98] tracking-[-0.03em]">
                <FlipWords text={s.title} base={140} step={55} />
              </h2>
              <TypedText className="mono-xs mt-4 text-muted" text={s.note} active={active} delay={680} />
              <div className="mt-auto grid grid-cols-2 gap-x-5 gap-y-6 border-t border-fog/15 pt-5 lg:grid-cols-4 lg:gap-x-8">
                {s.items.map((it, k) => (
                  <div key={it.value} className="ch-rise" style={d(760 + k * 110)}>
                    <p className="mono-xs text-accent">S.{pad(k + 1)}</p>
                    <p className="mt-1 font-display text-[clamp(1.85rem,4.4vw,4.4rem)] font-extrabold leading-none tracking-[-0.04em]">
                      <StatValue value={it.value} active={active} />
                    </p>
                    <Gauge pct={GAUGES[k]} delay={940 + k * 170} />
                    <p className="mt-2.5 max-w-[15rem] text-xs leading-snug text-muted sm:text-sm">
                      {it.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case "split":
        return (
          <div key="split" {...sectionProps} className={`absolute inset-0 flex flex-col overflow-hidden lg:flex-row ${cut}`}>
            {/* Panneau gauche : révélé par rideau */}
            <div className="mt-clip relative flex flex-col justify-between overflow-hidden bg-[#0a0e18] px-5 pb-8 pt-28 text-[#f4f6fb] sm:px-10 sm:pt-24 lg:w-[44%] lg:px-12">
              <div
                className="giant-num giant-num--light giant-num--faint"
                style={{ right: "-10%", bottom: "-16%", fontSize: "clamp(6rem,15vw,13rem)" }}
                aria-hidden="true"
              >
                03
              </div>
              <div className="relative">
                <MotionHead i={i} s={s} light />
                <h2 className="mt-5 font-display text-[clamp(1.9rem,4vw,4rem)] font-extrabold leading-[0.98] tracking-[-0.03em]">
                  <FlipWords text={s.title} base={180} step={65} />
                </h2>
                <TypedText
                  className="mt-5 hidden max-w-md text-[0.95rem] leading-relaxed text-[#a7b2c7] sm:block"
                  text={s.text}
                  active={active}
                  delay={620}
                />
                <dl className="mt-8 hidden gap-6 sm:flex">
                  {s.bullets.map((b, k) => {
                    const [label] = b.split(" — ");
                    return (
                      <div key={b} className="ch-rise" style={d(760 + k * 100)}>
                        <div className="mt-bar mb-2 h-[2px] w-8 bg-accent" style={d(840 + k * 100)} aria-hidden="true" />
                        <dt className="mono-xs text-white/40">0{k + 1}</dt>
                        <dd className="mt-0.5 font-heading text-sm font-semibold text-[#e6eaf2]">{label}</dd>
                      </div>
                    );
                  })}
                </dl>
              </div>
              <Link
                href={s.cta.href}
                className="ch-rise mt-8 inline-flex w-fit items-center gap-2 rounded-full bg-accent px-6 py-3 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-accent-ink transition-transform hover:-translate-y-0.5"
                style={d(900)}
              >
                {s.cta.label}
              </Link>
            </div>
            {/* Colonne droite : lignes qui glissent depuis la droite, soulignées au trait */}
            <div className="relative flex flex-1 flex-col justify-center bg-base px-5 py-6 sm:px-10 lg:px-12">
              <span className="mt-cross absolute right-10 top-1/3 hidden text-fog lg:block" aria-hidden="true" />
              <ul>
                {s.bullets.map((b, k) => {
                  const [label, ...rest] = b.split(" — ");
                  return (
                    <li
                      key={b}
                      className="mt-slide-r relative flex items-start gap-4 border-t border-fog/15 py-3.5 last:border-b sm:gap-5 sm:py-5"
                      style={d(480 + k * 130)}
                    >
                      <span
                        className="mt-bar absolute left-0 top-[-1px] h-[2px] w-12 bg-accent"
                        style={d(600 + k * 130)}
                        aria-hidden="true"
                      />
                      <span className="mt-1 font-mono text-[10px] font-bold tabnums text-accent">0{k + 1}</span>
                      <div>
                        <p className="font-heading text-[clamp(1.15rem,2.2vw,2.1rem)] font-bold leading-tight text-fog">
                          {label}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-muted sm:text-sm">
                          {rest.join(" — ")}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <p className="mono-xs mt-7 border-t border-fog/15 pt-3 text-muted">
                {lang === "fr"
                  ? "Chaque étage est noté sur sa clarté — le diagnostic montre où commencer."
                  : "Each floor is scored for clarity — the diagnostic shows where to start."}
              </p>
            </div>
            {/* Rail vertical : le geste de motion du plan */}
            <span
              className="absolute right-2 top-1/2 hidden -translate-y-1/2 font-mono text-[10px] uppercase tracking-[0.3em] text-fog/30 [writing-mode:vertical-rl] xl:block"
              aria-hidden="true"
            >
              {lang === "fr" ? "Mesurer · 10:50" : "Measure · 10:50"}
            </span>
          </div>
        );

      case "grid":
        return (
          <div key="grid" {...sectionProps} className={`absolute inset-0 flex flex-col overflow-hidden bg-base text-fog ${cut}`}>
            <Backdrop tone="light" />
            <div
              className="giant-num giant-num--faint"
              style={{ left: "-6%", bottom: "-10%", fontSize: "clamp(7rem,19vw,17rem)" }}
              aria-hidden="true"
            >
              04
            </div>
            <div className="relative px-5 pt-28 sm:px-12 sm:pt-24 lg:px-20">
              <MotionHead i={i} s={s} />
              <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
                <h2 className="max-w-2xl font-display text-[clamp(1.8rem,4vw,4rem)] font-extrabold leading-[0.98] tracking-[-0.03em]">
                  <FlipWords text={s.title} base={150} step={55} />
                </h2>
                <Link
                  href={s.cta.href}
                  className="mt-slide-r inline-flex items-center gap-2 rounded-full border border-fog/20 px-5 py-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-fog transition-colors hover:border-accent hover:text-accent"
                  style={d(620)}
                >
                  {s.cta.label}
                </Link>
              </div>
            </div>
            <div className="no-scrollbar relative mt-6 flex flex-1 snap-x snap-mandatory gap-0 overflow-x-auto border-t border-fog/15 pb-6 md:grid md:grid-cols-3 md:overflow-visible">
              {s.cards.map((card, k) => (
                <Link
                  key={card.tag}
                  href={card.href}
                  className="mt-flipy group relative flex min-w-[78vw] snap-start flex-col justify-between border-b border-fog/15 px-5 py-6 last:border-b-0 md:min-w-0 md:border-b-0 md:border-r md:px-8 md:py-9 md:last:border-r-0"
                  style={d(440 + k * 150)}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="font-display text-[clamp(3rem,7vw,7.5rem)] font-extrabold leading-none text-fog/12 transition-colors group-hover:text-accent">
                        0{k + 1}
                      </span>
                      <span className="mono-xs text-accent">{card.tag}</span>
                    </div>
                    <h3 className="mt-5 font-display text-[clamp(1.9rem,3.6vw,3.6rem)] font-extrabold leading-none tracking-[-0.02em]">
                      {card.title}
                    </h3>
                  </div>
                  <div className="mt-8">
                    <p className="max-w-sm text-sm leading-relaxed text-muted">{card.text}</p>
                    <span className="mt-5 inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-fog/55 transition-colors group-hover:text-accent">
                      {lang === "fr" ? "Découvrir" : "Explore"}
                      <svg viewBox="0 0 20 20" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                        <path d="M3 10h13m0 0-5-5m5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        );

      case "timeline":
        return (
          <div key="timeline" {...sectionProps} className={`absolute inset-0 overflow-hidden bg-[#0a0e18] text-[#f4f6fb] ${cut}`}>
            <Backdrop tone="dark" />
            <span className="mt-cross absolute left-[22%] top-[20%] hidden text-white sm:block" aria-hidden="true" />
            <span className="mt-cross absolute right-[10%] top-[68%] hidden text-white sm:block" aria-hidden="true" />
            <div className="relative flex h-full flex-col px-5 pb-28 pt-28 sm:px-12 sm:pt-24 lg:px-20">
              <MotionHead i={i} s={s} light />
              <h2 className="mt-6 max-w-4xl font-display text-[clamp(1.9rem,4.6vw,4.6rem)] font-extrabold leading-[0.98] tracking-[-0.03em]">
                <FlipWords text={s.title} base={150} step={60} />
              </h2>
              <div className="relative my-auto">
                <div
                  className="ch-draw h-px w-full bg-gradient-to-r from-accent via-white/40 to-transparent"
                  style={d(480)}
                  aria-hidden="true"
                />
                <ol className="grid grid-cols-2 gap-x-4 gap-y-7 pt-6 sm:grid-cols-5 sm:gap-4">
                  {s.steps.map((st, k) => (
                    <li key={st.title} className="mt-pop relative" style={d(580 + k * 130)}>
                      <span
                        className="mt-blinkdot absolute left-0 top-[-23px] size-1.5 rounded-full bg-accent"
                        aria-hidden="true"
                      />
                      <span className="font-display text-[clamp(1.8rem,4vw,3.4rem)] font-extrabold leading-none text-accent">
                        {pad(k + 1)}
                      </span>
                      <p className="mt-2 font-heading text-[1rem] font-bold leading-tight">{st.title}</p>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#a7b2c7] sm:text-sm">{st.text}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
            <div className="absolute inset-x-0 bottom-0">
              <div className="mt-stripes h-1.5 opacity-70" aria-hidden="true" />
              <div className="border-t border-white/10 bg-black/25 py-3">
                <MarqueeBand
                  light
                  items={
                    lang === "fr"
                      ? ["Diagnostic", "Plan", "Construction", "Vie", "Croissance"]
                      : ["Diagnosis", "Plan", "Construction", "Life", "Growth"]
                  }
                />
              </div>
            </div>
          </div>
        );

      case "quote":
        return (
          <div key="quote" {...sectionProps} className={`absolute inset-0 overflow-hidden bg-[#191009] text-[#f4f6fb] ${cut}`}>
            <div
              className="mt-breathe absolute inset-0"
              style={{ background: "radial-gradient(ellipse 72% 60% at 50% 40%, rgba(255,138,42,0.30), transparent 72%)" }}
              aria-hidden="true"
            />
            <Backdrop tone="dark" />
            <div className="giant-num giant-num--light" style={{ left: "-4%", top: "-8%" }} aria-hidden="true">
              <span className="mt-spinin inline-block" style={d(80)}>
                «
              </span>
            </div>
            <span className="mt-cross absolute right-[14%] top-[24%] hidden text-white sm:block" aria-hidden="true" />
            <div className="relative flex h-full flex-col items-center justify-center px-5 py-24 text-center sm:px-10">
              <p className="mono-xs ch-rise font-semibold text-accent" style={d(0)}>
                {s.clock} — {s.kicker}
              </p>
              <blockquote className="mt-6 max-w-5xl font-display text-[clamp(1.5rem,4.2vw,4.2rem)] font-bold leading-[1.06] tracking-[-0.025em]">
                <BlurWords text={`« ${s.quote} »`} base={180} step={44} />
              </blockquote>
              <figcaption className="mt-pop mt-8" style={d(960)}>
                <p className="font-heading text-[1rem] font-bold">{s.author}</p>
                <p className="mono-xs mt-1 text-[#c6cede]">{s.role}</p>
              </figcaption>
              <Link
                href={s.cta.href}
                className="mt-8 inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#f4f6fb] transition-colors hover:border-accent hover:text-accent"
                style={d(1080)}
              >
                {s.cta.label}
              </Link>
            </div>
            {/* Générique : le plan de citation se referme sur un bandeau */}
            <div className="absolute inset-x-0 bottom-0">
              <div className="mt-stripes h-1.5 opacity-50" aria-hidden="true" />
              <div className="border-t border-white/10 bg-black/25 py-3">
                <MarqueeBand
                  light
                  items={
                    lang === "fr"
                      ? ["« La clarté attire »", "Un siège vivant", "Chaque semaine", "Douala · Cameroun"]
                      : ["\u201cClarity attracts\u201d", "A living headquarters", "Every week", "Douala · Cameroon"]
                  }
                />
              </div>
            </div>
          </div>
        );

      case "table":
        return (
          <div key="table" {...sectionProps} className={`absolute inset-0 flex flex-col overflow-hidden bg-[#0a0e18] text-[#f4f6fb] ${cut}`}>
            <Backdrop tone="dark" />
            <span className="mt-scan" aria-hidden="true" />
            <div
              className="giant-num giant-num--light giant-num--faint"
              style={{ right: "-3%", bottom: "-10%", fontSize: "clamp(6rem,13vw,12rem)" }}
              aria-hidden="true"
            >
              07
            </div>
            <div className="relative px-5 pt-28 sm:px-12 sm:pt-24 lg:px-20">
              <MotionHead i={i} s={s} light />
              <h2 className="mt-6 max-w-4xl font-display text-[clamp(1.8rem,4.2vw,4.2rem)] font-extrabold leading-[0.98] tracking-[-0.03em]">
                <FlipWords text={s.title} base={150} step={55} />
              </h2>
            </div>
            <div className="relative my-auto px-5 pb-8 sm:px-12 lg:px-20">
              <p className="mono-xs mb-2 text-[#8b96ab] md:hidden">
                {lang === "fr" ? "Faites glisser le tableau →" : "Swipe the table →"}
              </p>
              <div className="relative md:static">
                <div className="overflow-x-auto rounded-2xl bg-black/15 py-1 ring-1 ring-white/10">
                  <table className="w-full min-w-[640px] border-collapse text-left">
                    <thead>
                      <tr className="border-b border-white/20">
                        {s.columns.map((col, k) => (
                          <th
                            key={k}
                            className={`mt-drop px-3 py-4 font-mono text-[10px] font-bold uppercase tracking-[0.16em] sm:px-4 sm:text-xs ${
                              k === 3 ? "text-accent" : "text-[#a7b2c7]"
                            }`}
                            style={d(360 + k * 90)}
                          >
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {s.rows.map((row, k) => (
                        <tr
                          key={row[0]}
                          className="mt-slide-l border-b border-white/10 last:border-0"
                          style={d(520 + k * 100)}
                        >
                          <th scope="row" className="px-3 py-5 text-xs font-semibold text-[#f4f6fb] sm:px-4 sm:text-sm">
                            {row[0]}
                          </th>
                          <td className="px-3 py-5 text-xs text-[#b6c0d2] sm:px-4 sm:text-sm">{row[1]}</td>
                          <td className="px-3 py-5 text-xs text-[#b6c0d2] sm:px-4 sm:text-sm">{row[2]}</td>
                          <td className="bg-accent/10 px-3 py-5 text-xs font-semibold text-accent sm:px-4 sm:text-sm">
                            {row[3]}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div
                  className="pointer-events-none absolute inset-y-0 right-0 w-10 rounded-r-2xl bg-gradient-to-l from-[#0a0e18]/90 to-transparent md:hidden"
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>
        );

      case "faq":
        return (
          <div key="faq" {...sectionProps} className={`absolute inset-0 overflow-hidden bg-[#0a0e18] text-[#f4f6fb] ${cut}`}>
            <Backdrop tone="dark" />
            <div className="grid h-full grid-cols-1 lg:grid-cols-[44%_56%]">
              <div className="relative flex flex-col justify-between overflow-hidden px-5 pb-5 pt-28 sm:px-10 sm:pt-24 lg:px-12">
                <div className="relative">
                  <MotionHead i={i} s={s} light />
                  <h2 className="mt-5 font-display text-[clamp(1.9rem,4.2vw,4.2rem)] font-extrabold leading-[0.98] tracking-[-0.03em]">
                    <FlipWords text={s.title} base={150} step={60} />
                  </h2>
                </div>
                {/* L'astérisque du montage : anneau pointillé qui tourne
                    derrière le point d'interrogation géant */}
                <div className="pointer-events-none absolute bottom-[-26vmin] right-[-16vmin] hidden lg:block" aria-hidden="true">
                  <div className="mt-rotate size-[52vmin] rounded-full border border-dashed border-accent/25" />
                </div>
                <span
                  className="giant-num giant-num--light giant-num--faint"
                  style={{ right: "-8%", bottom: "-18%", fontSize: "clamp(8rem,21vw,19rem)" }}
                  aria-hidden="true"
                >
                  ?
                </span>
              </div>
              <div className="relative flex flex-col justify-center px-5 py-7 sm:px-10 lg:px-12">
                {s.items.map((item, k) => {
                  const open = faqOpen === k;
                  return (
                    <div
                      key={item.q}
                      className="mt-slide-r border-t border-white/15 last:border-b"
                      style={d(420 + k * 100)}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setFaqOpen(open ? -1 : k);
                          motionAudio.sfx("pop");
                        }}
                        aria-expanded={open}
                        className="flex w-full items-center justify-between gap-5 py-4 text-left sm:py-5"
                      >
                        <span className="flex items-baseline gap-4">
                          <span className="shrink-0 font-mono text-[10px] font-bold tabnums text-accent">
                            Q.{pad(k + 1)}
                          </span>
                          <span className="font-heading text-[clamp(0.95rem,1.45vw,1.28rem)] font-semibold leading-snug">
                            {item.q}
                          </span>
                        </span>
                        <span
                          className={`relative flex size-8 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
                            open ? "rotate-45 border-accent bg-accent text-accent-ink" : "border-white/25 text-accent"
                          }`}
                          aria-hidden="true"
                        >
                          <svg viewBox="0 0 20 20" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <path d="M10 4v12M4 10h12" strokeLinecap="round" />
                          </svg>
                        </span>
                      </button>
                      <div
                        className="grid transition-[grid-template-rows] duration-500 ease-out"
                        style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
                      >
                        <div className="overflow-hidden">
                          <TypedText
                            className="max-w-xl pb-5 text-sm leading-relaxed text-[#a7b2c7]"
                            text={item.a}
                            active={open && active}
                            speed={1.7}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );

      case "cta":
        return (
          <div key="cta" {...sectionProps} className={`absolute inset-0 overflow-hidden bg-[#070c16] text-[#f4f6fb] ${cut}`}>
            <div
              className="mt-breathe absolute inset-0"
              style={{ background: "radial-gradient(ellipse 58% 52% at 50% 46%, rgba(255,179,92,0.24), transparent 72%)" }}
              aria-hidden="true"
            />
            <Backdrop tone="dark" />
            <div
              className="mt-rotate absolute left-1/2 top-1/2 size-[84vmin] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/8"
              aria-hidden="true"
            />
            <div className="absolute left-1/2 top-1/2 size-[58vmin] -translate-x-1/2 -translate-y-1/2" aria-hidden="true">
              <div className="mt-dashring size-full" />
            </div>
            <div
              className="giant-num giant-num--light giant-num--faint font-mono"
              style={{ left: "-6%", bottom: "-16%", fontSize: "clamp(6rem,16vw,14rem)" }}
              aria-hidden="true"
            >
              21:20
            </div>
            <div className="relative flex h-full flex-col items-center justify-center px-5 pb-24 pt-20 text-center">
              <p className="mono-xs ch-rise font-semibold text-accent" style={d(0)}>
                {s.clock} — {s.kicker}
              </p>
              <h2 className="mt-5 max-w-5xl font-display text-[clamp(2.2rem,6.4vw,6.4rem)] font-extrabold leading-[0.92] tracking-[-0.04em] [text-wrap:balance]">
                <PopWords text={s.title} base={180} step={75} />
              </h2>
              <TypedText
                className="mx-auto mt-6 max-w-xl text-[0.98rem] leading-relaxed text-[#c6cede] sm:text-[1.05rem]"
                text={s.text}
                active={active}
                delay={980}
              />
              <div className="mt-pop mt-9" style={d(1080)}>
                <Link
                  href={s.cta.href}
                  className="group inline-flex items-center gap-3 rounded-full bg-accent px-9 py-4 font-mono text-xs font-bold uppercase tracking-[0.16em] text-accent-ink transition-transform hover:-translate-y-1 sm:text-sm"
                >
                  {s.cta.label}
                  <svg viewBox="0 0 20 20" className="mt-nudge size-4" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                    <path d="M3 10h13m0 0-5-5m5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Link>
                {s.micro && <p className="mono-xs mt-4 text-[#a7b2c7]">{s.micro}</p>}
              </div>
            </div>
            <div className="absolute inset-x-0 bottom-0">
              <div className="mt-stripes h-1.5" aria-hidden="true" />
              <div className="border-t border-white/10 bg-black/25 py-3">
                <MarqueeBand light />
              </div>
            </div>
          </div>
        );
    }
  }

  const railDark = DARK_CHAPTERS.includes(chapter);

  return (
    <section
      id="motion"
      ref={trackRef}
      className="relative h-[900vh] bg-[#0a0e18]"
      aria-label={lang === "fr" ? "KIND — l'accueil en motion design" : "KIND — the homepage in motion design"}
    >
      <div data-stage className="stage__pin bg-[#0a0e18]">
        {/* Les plans : contenu changé par cut, écran fixe */}
        <div className="absolute inset-0 z-10">
          {sections.map((s, i) => renderSection(s, i))}
        </div>

        {/* HUD de cadrage : viseur, REC, timecode, compteur de plans.
            En différence : lisible sur les plans clairs comme sombres. */}
        <div
          className="pointer-events-none absolute inset-0 z-30 text-[#f4f6fb] mix-blend-difference"
          aria-hidden="true"
        >
          <span className="absolute left-3 top-20 size-5 border-l border-t opacity-60" />
          <span className="absolute right-3 top-20 size-5 border-r border-t opacity-60" />
          <span className="absolute bottom-16 left-3 size-5 border-b border-l opacity-60" />
          <span className="absolute bottom-16 right-3 size-5 border-b border-r opacity-60" />
          <div className="absolute right-6 top-[4.75rem] text-right sm:top-24">
            <span ref={tcRef} className="font-mono text-sm font-bold tabnums tracking-[0.14em]">
              07:40:00
            </span>
            <p className="mono-xs mt-1 flex items-center justify-end gap-2">
              <span className="mt-blinkdot inline-block size-1.5 rounded-full bg-current" aria-hidden="true" />
              <span>REC</span>
              <span className="mx-0.5">·</span>
              <span ref={cutRef}>CUT 01 / 09</span>
            </p>
            <p className="mono-xs mt-0.5 hidden sm:block">KIND /MOTION</p>
          </div>
        </div>

        <SoundToggle />

        {/* Rail des plans : numéroté, façon feuille de montage */}
        <div
          className="absolute right-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-2.5 lg:flex"
          aria-hidden="true"
        >
          {sections.map((_, k) => (
            <span
              key={k}
              className={`font-mono text-[10px] font-bold tabnums tracking-[0.14em] transition-colors duration-500 ${
                chapter === k ? "text-accent" : railDark ? "text-white/35" : "text-fog/35"
              }`}
            >
              {pad(k + 1)}
            </span>
          ))}
        </div>

        {/* Barre de progression de la journée */}
        <div className="absolute bottom-0 left-0 z-30 h-[3px] w-full bg-white/15">
          <div ref={fillRef} className="h-full w-full origin-left scale-x-0 bg-accent" />
        </div>

        {/* Cut de transition : lattes diagonales */}
        {wipe > 0 && (
          <div key={`mtw-${wipe}`} className="mt-wipe" aria-hidden="true">
            {Array.from({ length: 7 }).map((_, k) => (
              <span key={k} style={{ "--i": k } as CSSProperties} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
