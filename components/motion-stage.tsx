"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { onFrame, pinProgress, scrollToY } from "@/lib/scroll-engine";
import { usePrefs } from "@/lib/prefs";
import { motionAudio } from "@/lib/motion-audio";
import { useMotionConfig } from "@/lib/motion-config";
import { CONTENT, type Section } from "@/lib/content";
import { MotionLab } from "@/components/motion-lab";
import { CHAPTER_FLOOR, MotionBuilding, motionLink } from "@/components/motion-building";

/* =====================================================================
   /MOTION — l'accueil de KIND, coupé au montage — v2 « laboratoire ».

   Trois modes de présentation (Book / Motion Less / Motion Full) et
   des fonctionnalités activables une à une dans le labo :
   • entrées chorégraphiées de chaque composant interactif (dominos,
     claps, balayages), boutons vivants, micro-scènes de survol ;
   • orchestration de l'attention : un acteur à la fois, pointeur du
     réalisateur, spotlight, visite guidée ;
   • mémoire des plans vus, décor de fond à étages ;
   • le bâtiment 3D en personnage : étage allumé par plan, journée du
     siège, coupe ouverte, plongée au cut, lien UI ↔ maquette, PiP.

   Plus de HUD : l'écran ne garde que le contenu, la barre de
   progression et les deux contrôles (son, labo).
   ===================================================================== */

const SECTION_COUNT = 9;
const CHAPTER_BOUNDS = Array.from({ length: SECTION_COUNT + 1 }, (_, i) => i / SECTION_COUNT);

function chapterIndex(p: number): number {
  for (let i = CHAPTER_BOUNDS.length - 2; i >= 0; i--) {
    if (p >= CHAPTER_BOUNDS[i]) return i;
  }
  return 0;
}

/* Délai d'entrée échelonné */
const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;
const pad = (n: number) => String(n).padStart(2, "0");

/* Chapitres sombres : peau du header */
const DARK_CHAPTERS = [0, 4, 5, 6, 7, 8];

/* Remplissage des jauges du chapitre statistiques */
const GAUGES = [0.83, 0.28, 0.55, 1];

/* Étapes de la séquence d'attention : l'ordre de lecture d'un plan. */
const STEP_HEAD = { "data-step": "0" };
const STEP_TITLE = { "data-step": "1" };
const STEP_TEXT = { "data-step": "2" };
const STEP_BODY = { "data-step": "3" };
const STEP_CTA = { "data-step": "4" };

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
    dessous pendant la saisie. Repart de zéro à chaque plan ; en mode
    Book, le texte s'affiche immédiatement. */
function TypedText({
  text,
  active,
  delay = 0,
  speed = 1,
  className = "",
  caret = true,
  instant = false,
}: {
  text: string;
  active: boolean;
  delay?: number;
  speed?: number;
  className?: string;
  caret?: boolean;
  instant?: boolean;
}) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!active) {
      setN(0);
      return;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const frozen = document.documentElement.getAttribute("data-anim") === "0";
    if (instant || reduced || frozen) {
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
  }, [active, text, delay, speed, instant]);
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
function MotionHead({ i, s }: { i: number; s: Section }) {
  return (
    <div className="flex items-center gap-3">
      <span className="mt-bar h-3 w-10 shrink-0 bg-accent" style={d(60)} aria-hidden="true" />
      <p className="mono-xs min-w-0 max-w-[50vw] font-semibold text-accent sm:max-w-none">
        <span className="text-fog/40">{pad(i + 1)} / 09</span>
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

/** Fond d'écran de motion design : grille technique qui dérive + vignette.
    La racine déborde (mt-backdrop) pour que la parallaxe du « décor à
    étages » ne découvre jamais un bord. */
function Backdrop({ tone }: { tone: "dark" | "light" }) {
  return (
    <div className="mt-backdrop pointer-events-none absolute -inset-12 overflow-hidden" aria-hidden="true">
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

/** Bouton SON : démarre / coupe musique et SFX. Le son n'est jamais
    auto-démarré — un geste explicite est requis (et la préférence est
    retenue). */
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
      className={`fixed bottom-5 left-5 z-50 inline-flex items-center gap-2.5 rounded-full border px-3.5 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] backdrop-blur-md transition-colors ${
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

/* ---------- Mémoire des plans vus ---------- */
const SEEN_KEY = "kind-motion-seen";
function readSeen(): Set<number> {
  try {
    const raw = localStorage.getItem(SEEN_KEY);
    const arr = raw ? (JSON.parse(raw) as number[]) : [];
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}
function writeSeen(set: Set<number>) {
  try {
    localStorage.setItem(SEEN_KEY, JSON.stringify([...set]));
  } catch {
    /* stockage indisponible */
  }
}

/* ===================================================================== */

export function MotionStage() {
  const { lang } = usePrefs();
  const { mode, features, any3D, setFeature } = useMotionConfig();
  const sections = CONTENT[lang].landing.chapters;
  const book = mode === "book";

  const rootRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const directorRef = useRef<HTMLSpanElement>(null);
  const spotRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<Array<HTMLDivElement | null>>([]);
  const spot = useRef({ x: 0, y: 0, tx: 0, ty: 0 });

  const [chapter, setChapter] = useState(0);
  const [wipe, setWipe] = useState(0);
  const [faqOpen, setFaqOpen] = useState(0);
  const [express, setExpress] = useState<Set<number>>(() => new Set());

  /* Valeurs lues dans la boucle sans se réabonner. */
  const bookRef = useRef(book);
  bookRef.current = book;

  /* Attributs du labo sur la racine (lus par le CSS). */
  const labAttrs = {
    "data-mode": mode,
    "data-f-dimming": features.dimming ? "1" : "0",
    "data-f-seen": features.seenMemory ? "1" : "0",
    "data-f-depth": features.depthDecor ? "1" : "0",
  };

  /* Peau du header : charbon sur les plans sombres. */
  useEffect(() => {
    const root = document.documentElement;
    const dark = DARK_CHAPTERS.includes(chapter);
    root.dataset.headerSkin = dark ? "dark" : "light";
    return () => {
      root.dataset.headerSkin = "light";
    };
  }, [chapter]);

  /* ---------- Boucle de scroll : plan actif, --u, barre, spotlight ---------- */
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let lastIdx = -1;
    let first = true;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const unsub = onFrame(() => {
      /* Le spotlight glisse vers sa cible, à chaque image. */
      const s = spot.current;
      if (spotRef.current) {
        s.x += (s.tx - s.x) * 0.12;
        s.y += (s.ty - s.y) * 0.12;
        spotRef.current.style.setProperty("--sx", `${s.x}px`);
        spotRef.current.style.setProperty("--sy", `${s.y}px`);
      }

      if (bookRef.current) return;
      const { p, rect, vh } = pinProgress(track);
      if (rect.bottom < 0 || rect.top > vh) return;

      const progress = reduced ? 0.3 : Math.min(1, Math.max(0, p));
      const idx = chapterIndex(progress);
      if (idx !== lastIdx) {
        lastIdx = idx;
        if (!first) {
          motionAudio.sfx("cut");
          motionAudio.setScene(DARK_CHAPTERS.includes(idx));
          setWipe((w) => w + 1);
        }
        first = false;
        setChapter((prev) => (prev === idx ? prev : idx));
      }

      const b0 = CHAPTER_BOUNDS[idx];
      const b1 = CHAPTER_BOUNDS[idx + 1];
      const u = b1 > b0 ? Math.min(1, Math.max(0, (progress - b0) / (b1 - b0))) : 0;
      const el = sectionRefs.current[idx];
      if (el) el.style.setProperty("--u", u.toFixed(4));
      if (fillRef.current) fillRef.current.style.transform = `scaleX(${progress})`;
    });

    return unsub;
  }, []);

  /* ---------- À l'entrée d'un plan : mémoire + séquence d'attention ---------- */
  useEffect(() => {
    const el = sectionRefs.current[chapter];
    if (!el || book) return;

    /* Mémoire des plans vus : rejeu en version express. */
    if (features.seenMemory) {
      const seen = readSeen();
      const already = seen.has(chapter);
      setExpress((prev) => {
        const next = new Set(prev);
        if (already) next.add(chapter);
        else next.delete(chapter);
        return next;
      });
      seen.add(chapter);
      writeSeen(seen);
    } else {
      setExpress(new Set());
    }

    /* Séquence d'attention : une étape toutes les 620 ms. */
    const seqOn = features.dimming || features.director || features.spotlight;
    const director = directorRef.current;
    const spotEl = spotRef.current;
    if (!seqOn) {
      el.removeAttribute("data-now");
      director?.classList.remove("is-on");
      spotEl?.classList.remove("is-on");
      return;
    }

    const steps = Array.from(el.querySelectorAll<HTMLElement>("[data-step]"));
    const timers: number[] = [];
    let cancelled = false;

    const show = (k: number) => {
      if (cancelled) return;
      el.setAttribute("data-now", String(k));
      const target = steps.find((s) => s.dataset.step === String(k));
      if (target) {
        const pin = el.parentElement;
        if (pin) {
          const r = target.getBoundingClientRect();
          const pr = pin.getBoundingClientRect();
          const cx = r.left - pr.left + Math.min(r.width * 0.5, 320);
          const cy = r.top - pr.top + Math.min(r.height * 0.5, 60);
          if (features.director && director) {
            director.style.transform = `translate(${Math.max(28, r.left - pr.left - 34)}px, ${cy}px)`;
            director.classList.add("is-on");
          }
          if (features.spotlight && spotEl) {
            spot.current.tx = Math.min(pr.width - 200, Math.max(200, cx));
            spot.current.ty = cy;
            spotEl.classList.add("is-on");
          }
        }
        motionAudio.sfx("tick");
      }
      if (k < 4) {
        timers.push(window.setTimeout(() => show(k + 1), 620));
      } else {
        timers.push(
          window.setTimeout(() => {
            el.removeAttribute("data-now");
            director?.classList.remove("is-on");
            spotEl?.classList.remove("is-on");
          }, 1500)
        );
      }
    };
    timers.push(window.setTimeout(() => show(0), 140));

    return () => {
      cancelled = true;
      timers.forEach((t) => clearTimeout(t));
      el.removeAttribute("data-now");
      director?.classList.remove("is-on");
      spotEl?.classList.remove("is-on");
    };
  }, [chapter, book, features.dimming, features.director, features.spotlight, features.seenMemory]);

  /* ---------- Interactions : magnétisme, onde de clic, survols ---------- */
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const onMove = (e: PointerEvent) => {
      if (reduced) return;
      const cta = (e.target as HTMLElement).closest?.<HTMLElement>(".mt-cta");
      if (!cta) return;
      const r = cta.getBoundingClientRect();
      const mx = ((e.clientX - r.left) / r.width - 0.5) * 12;
      const my = ((e.clientY - r.top) / r.height - 0.5) * 10;
      cta.style.setProperty("--mx", `${mx.toFixed(1)}px`);
      cta.style.setProperty("--my", `${my.toFixed(1)}px`);
    };
    const onOut = (e: PointerEvent) => {
      const cta = (e.target as HTMLElement).closest?.<HTMLElement>(".mt-cta");
      if (!cta) return;
      if (e.relatedTarget instanceof Node && cta.contains(e.relatedTarget)) return;
      cta.style.setProperty("--mx", "0px");
      cta.style.setProperty("--my", "0px");
    };
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest?.<HTMLElement>(".mt-cta, .mt-card, .mt-faqs button");
      if (!el) return;
      const rip = document.createElement("span");
      rip.className = "mt-ripple";
      rip.style.left = `${e.clientX}px`;
      rip.style.top = `${e.clientY}px`;
      document.body.appendChild(rip);
      window.setTimeout(() => rip.remove(), 750);
      motionAudio.sfx("pop");
    };
    let lastHover = 0;
    const onOver = (e: PointerEvent) => {
      const el = (e.target as HTMLElement).closest?.<HTMLElement>(".mt-card, .mt-row, .mt-faqs button, .mt-cta");
      if (!el) return;
      if (e.relatedTarget instanceof Node && el.contains(e.relatedTarget)) return;
      const now = performance.now();
      if (now - lastHover < 160) return;
      lastHover = now;
      motionAudio.sfx("tick");
    };

    root.addEventListener("pointermove", onMove, { passive: true });
    root.addEventListener("pointerout", onOut);
    root.addEventListener("click", onClick);
    root.addEventListener("pointerover", onOver, { passive: true });
    return () => {
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerout", onOut);
      root.removeEventListener("click", onClick);
      root.removeEventListener("pointerover", onOver);
    };
  }, []);

  /* ---------- Décor à étages : parallaxe souris sur le fond technique ---------- */
  useEffect(() => {
    if (!features.depthDecor) return;
    const root = rootRef.current;
    if (!root) return;
    const onMove = (e: PointerEvent) => {
      root.style.setProperty("--px", ((e.clientX / window.innerWidth - 0.5) * 2).toFixed(3));
      root.style.setProperty("--py", ((e.clientY / window.innerHeight - 0.5) * 2).toFixed(3));
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [features.depthDecor]);

  /* ---------- Visite guidée : la page se joue toute seule ---------- */
  useEffect(() => {
    if (!features.guided || book) return;
    const track = trackRef.current;
    if (!track) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let raf = 0;
    let last = performance.now();
    let stopped = false;
    const stop = () => {
      if (stopped) return;
      stopped = true;
      cancelAnimationFrame(raf);
      setFeature("guided", false);
    };
    const onInput = (e: Event) => {
      if (e instanceof KeyboardEvent && (e.key === "Shift" || e.key === "Control" || e.key === "Alt" || e.key === "Meta")) return;
      stop();
    };
    window.addEventListener("wheel", onInput, { passive: true });
    window.addEventListener("touchstart", onInput, { passive: true });
    window.addEventListener("keydown", onInput);
    window.addEventListener("pointerdown", onInput);

    /* Démarre au début du plan courant, un plan toutes les ~7 s. */
    const max = track.offsetHeight - window.innerHeight;
    const startY = Math.min(max, window.scrollY);
    const startTime = performance.now();
    const secondsPerPlan = reduced ? 2.5 : 7;
    const tick = (t: number) => {
      const target = Math.min(max, startY + ((t - startTime) / 1000) * (max / (SECTION_COUNT * secondsPerPlan)));
      scrollToY(target);
      if (target < max) raf = requestAnimationFrame(tick);
      else stop();
    };
    raf = requestAnimationFrame(tick);

    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("wheel", onInput);
      window.removeEventListener("touchstart", onInput);
      window.removeEventListener("keydown", onInput);
      window.removeEventListener("pointerdown", onInput);
    };
  }, [features.guided, book, setFeature]);

  /* ---------- Rendu d'un plan ---------- */
  function renderSection(s: Section, i: number) {
    const active = book ? true : chapter === i;
    const cut = book ? "" : active ? "" : "hidden";
    const layout = book ? "relative min-h-[100svh]" : "absolute inset-0";
    const expressCls = express.has(i) ? "mt-express" : "";
    const seq = book ? "" : "mt-seq";
    const typeSpeed = express.has(i) ? 2 : 1;
    const sectionProps = {
      ref: (el: HTMLDivElement | null) => {
        sectionRefs.current[i] = el;
      },
      "data-active": active ? "1" : "0",
      "data-chapter": i,
    };

    switch (s.kind) {
      case "hero":
        return (
          <div key="hero" {...sectionProps} className={`${layout} overflow-hidden bg-[#0a0e18] text-[#f4f6fb] ${cut} ${seq} ${expressCls}`}>
            <Backdrop tone="dark" />
            <div
              className="mt-breathe absolute inset-0"
              style={{ background: "radial-gradient(ellipse 58% 48% at 74% 28%, rgba(240,125,30,0.15), transparent 70%)" }}
              aria-hidden="true"
            />
            <span className="mt-cross absolute left-[12%] top-[34%] hidden text-white sm:block" aria-hidden="true" />
            <span className="mt-cross absolute right-[16%] top-[64%] hidden text-white sm:block" aria-hidden="true" />
            <div
              className="giant-num giant-num--light giant-num--faint font-mono"
              style={{ right: "-4%", bottom: "-10%", fontSize: "clamp(7rem,21vw,19rem)" }}
              aria-hidden="true"
            >
              07:40
            </div>
            <div className="relative flex h-full flex-col justify-end px-5 pb-36 pt-28 sm:justify-center sm:px-12 sm:pb-28 lg:px-20">
              <div className="max-w-[46rem]">
                <div {...STEP_HEAD}>
                  <p className="mono-xs font-semibold text-accent">
                    <span className="mt-type">
                      {s.clock} — {s.kicker}
                    </span>
                    <span className="mt-cursor" aria-hidden="true" />
                  </p>
                </div>
                <h1 {...STEP_TITLE} className="mt-4 font-display text-[clamp(2.3rem,5.6vw,5rem)] font-extrabold leading-[0.98] tracking-[-0.035em]">
                  <FlipWords text={s.title} base={140} step={65} />
                </h1>
                <div {...STEP_TEXT}>
                  <TypedText
                    className="mt-6 max-w-lg text-[0.98rem] leading-relaxed text-[#a7b2c7] sm:text-[1.05rem]"
                    text={s.text}
                    active={active}
                    delay={760}
                    speed={typeSpeed}
                    instant={book}
                  />
                </div>
                <div {...STEP_CTA} className="mt-8 ch-rise" style={d(840)}>
                  <Link
                    href={s.cta.href}
                    className="mt-cta group inline-flex items-center gap-3 rounded-full bg-accent px-7 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.14em] text-accent-ink"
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
            <div
              className="absolute bottom-24 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2.5 sm:flex"
              aria-hidden="true"
            >
              <span className="mono-xs text-[#8b96ab]">{CONTENT[lang].landing.scrollHint}</span>
              <span className="mt-dropline block h-10 w-px bg-accent" />
            </div>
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
          <div key="stats" {...sectionProps} className={`${layout} overflow-hidden bg-base text-fog ${cut} ${seq} ${expressCls}`}>
            <Backdrop tone="light" />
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
              <div {...STEP_HEAD}>
                <MotionHead i={i} s={s} />
              </div>
              <h2 {...STEP_TITLE} className="mt-6 max-w-4xl font-display text-[clamp(2rem,5vw,5rem)] font-extrabold leading-[0.98] tracking-[-0.03em]">
                <FlipWords text={s.title} base={140} step={55} />
              </h2>
              <div {...STEP_TEXT}>
                <TypedText className="mono-xs mt-4 text-muted" text={s.note} active={active} delay={680} speed={typeSpeed} instant={book} />
              </div>
              <div {...STEP_BODY} className="mt-auto grid grid-cols-2 gap-x-5 gap-y-6 border-t border-fog/15 pt-5 lg:grid-cols-4 lg:gap-x-8">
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
          <div key="split" {...sectionProps} className={`${layout} flex flex-col overflow-hidden lg:flex-row ${cut} ${seq} ${expressCls}`}>
            <div className="mt-clip relative flex flex-col justify-between overflow-hidden bg-[#0a0e18] px-5 pb-8 pt-28 text-[#f4f6fb] sm:px-10 sm:pt-24 lg:w-[44%] lg:px-12">
              <div
                className="giant-num giant-num--light giant-num--faint"
                style={{ right: "-10%", bottom: "-16%", fontSize: "clamp(6rem,15vw,13rem)" }}
                aria-hidden="true"
              >
                03
              </div>
              <div className="relative">
                <div {...STEP_HEAD}>
                  <MotionHead i={i} s={s} />
                </div>
                <h2 {...STEP_TITLE} className="mt-5 font-display text-[clamp(1.9rem,4vw,4rem)] font-extrabold leading-[0.98] tracking-[-0.03em]">
                  <FlipWords text={s.title} base={180} step={65} />
                </h2>
                <div {...STEP_TEXT}>
                  <TypedText
                    className="mt-5 hidden max-w-md text-[0.95rem] leading-relaxed text-[#a7b2c7] sm:block"
                    text={s.text}
                    active={active}
                    delay={620}
                    speed={typeSpeed}
                    instant={book}
                  />
                </div>
                <dl {...STEP_BODY} className="mt-8 hidden gap-6 sm:flex">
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
              <div {...STEP_CTA} className="ch-rise mt-8" style={d(900)}>
                <Link
                  href={s.cta.href}
                  className="mt-cta inline-flex w-fit items-center gap-2 rounded-full bg-accent px-6 py-3 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-accent-ink"
                >
                  {s.cta.label}
                </Link>
              </div>
            </div>
            <div className="relative flex flex-1 flex-col justify-center bg-base px-5 py-6 sm:px-10 lg:px-12">
              <span className="mt-cross absolute right-10 top-1/3 hidden text-fog lg:block" aria-hidden="true" />
              <ul className="mt-rows" {...STEP_BODY}>
                {s.bullets.map((b, k) => {
                  const [label, ...rest] = b.split(" — ");
                  return (
                    <li
                      key={b}
                      className="mt-row mt-slide-r relative flex items-start gap-4 border-t border-fog/15 py-3.5 last:border-b sm:gap-5 sm:py-5"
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
              <span
                className="absolute right-2 top-1/2 hidden -translate-y-1/2 font-mono text-[10px] uppercase tracking-[0.3em] text-fog/30 [writing-mode:vertical-rl] xl:block"
                aria-hidden="true"
              >
                {lang === "fr" ? "Mesurer · 10:50" : "Measure · 10:50"}
              </span>
            </div>
          </div>
        );

      case "grid":
        return (
          <div key="grid" {...sectionProps} className={`${layout} flex flex-col overflow-hidden bg-base text-fog ${cut} ${seq} ${expressCls}`}>
            <Backdrop tone="light" />
            <div
              className="giant-num giant-num--faint"
              style={{ left: "-6%", bottom: "-10%", fontSize: "clamp(7rem,19vw,17rem)" }}
              aria-hidden="true"
            >
              04
            </div>
            <div className="relative px-5 pt-28 sm:px-12 sm:pt-24 lg:px-20">
              <div {...STEP_HEAD}>
                <MotionHead i={i} s={s} />
              </div>
              <div {...STEP_TITLE} className="mt-5 flex flex-wrap items-end justify-between gap-4">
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
            <div {...STEP_BODY} className="mt-cards no-scrollbar relative mt-6 flex flex-1 snap-x snap-mandatory gap-0 overflow-x-auto border-t border-fog/15 pb-6 md:grid md:grid-cols-3 md:overflow-visible">
              {s.cards.map((card, k) => (
                <Link
                  key={card.tag}
                  href={card.href}
                  onMouseEnter={() => {
                    motionLink.floor = k + 1;
                  }}
                  onMouseLeave={() => {
                    motionLink.floor = null;
                  }}
                  className="mt-card mt-clap group relative flex min-w-[78vw] snap-start flex-col justify-between border-b border-fog/15 px-5 py-6 last:border-b-0 md:min-w-0 md:border-b-0 md:border-r md:px-8 md:py-9 md:last:border-r-0"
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
          <div key="timeline" {...sectionProps} className={`${layout} overflow-hidden bg-[#0a0e18] text-[#f4f6fb] ${cut} ${seq} ${expressCls}`}>
            <Backdrop tone="dark" />
            <span className="mt-cross absolute left-[22%] top-[20%] hidden text-white sm:block" aria-hidden="true" />
            <span className="mt-cross absolute right-[10%] top-[68%] hidden text-white sm:block" aria-hidden="true" />
            <div className="relative flex h-full flex-col px-5 pb-28 pt-28 sm:px-12 sm:pt-24 lg:px-20">
              <div {...STEP_HEAD}>
                <MotionHead i={i} s={s} />
              </div>
              <h2 {...STEP_TITLE} className="mt-6 max-w-4xl font-display text-[clamp(1.9rem,4.6vw,4.6rem)] font-extrabold leading-[0.98] tracking-[-0.03em]">
                <FlipWords text={s.title} base={150} step={60} />
              </h2>
              <div {...STEP_BODY} className="relative my-auto">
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
          <div key="quote" {...sectionProps} className={`${layout} overflow-hidden bg-[#191009] text-[#f4f6fb] ${cut} ${seq} ${expressCls}`}>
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
              <div {...STEP_HEAD}>
                <p className="mono-xs ch-rise font-semibold text-accent" style={d(0)}>
                  {s.clock} — {s.kicker}
                </p>
              </div>
              <blockquote {...STEP_TITLE} className="mt-6 max-w-5xl font-display text-[clamp(1.5rem,4.2vw,4.2rem)] font-bold leading-[1.06] tracking-[-0.025em]">
                <BlurWords text={`« ${s.quote} »`} base={180} step={44} />
              </blockquote>
              <figcaption {...STEP_TEXT} className="mt-pop mt-8" style={d(960)}>
                <p className="font-heading text-[1rem] font-bold">{s.author}</p>
                <p className="mono-xs mt-1 text-[#c6cede]">{s.role}</p>
              </figcaption>
              <div {...STEP_CTA} className="mt-8">
                <Link
                  href={s.cta.href}
                  className="mt-cta inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/5 px-6 py-3 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#f4f6fb]"
                >
                  {s.cta.label}
                </Link>
              </div>
            </div>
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
          <div key="table" {...sectionProps} className={`${layout} flex flex-col overflow-hidden bg-[#0a0e18] text-[#f4f6fb] ${cut} ${seq} ${expressCls}`}>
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
              <div {...STEP_HEAD}>
                <MotionHead i={i} s={s} />
              </div>
              <h2 {...STEP_TITLE} className="mt-6 max-w-4xl font-display text-[clamp(1.8rem,4.2vw,4.2rem)] font-extrabold leading-[0.98] tracking-[-0.03em]">
                <FlipWords text={s.title} base={150} step={55} />
              </h2>
            </div>
            <div {...STEP_BODY} className="relative my-auto px-5 pb-8 sm:px-12 lg:px-20">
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
                    <tbody className="mt-rows">
                      {s.rows.map((row, k) => (
                        <tr
                          key={row[0]}
                          className="mt-row mt-rowwipe border-b border-white/10 last:border-0"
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
          <div key="faq" {...sectionProps} className={`${layout} overflow-hidden bg-[#0a0e18] text-[#f4f6fb] ${cut} ${seq} ${expressCls}`}>
            <Backdrop tone="dark" />
            <div className="grid h-full grid-cols-1 lg:grid-cols-[44%_56%]">
              <div className="relative flex flex-col justify-between overflow-hidden px-5 pb-5 pt-28 sm:px-10 sm:pt-24 lg:px-12">
                <div className="relative">
                  <div {...STEP_HEAD}>
                    <MotionHead i={i} s={s} />
                  </div>
                  <h2 {...STEP_TITLE} className="mt-5 font-display text-[clamp(1.9rem,4.2vw,4.2rem)] font-extrabold leading-[0.98] tracking-[-0.03em]">
                    <FlipWords text={s.title} base={150} step={60} />
                  </h2>
                </div>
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
              <div {...STEP_BODY} className="relative flex flex-col justify-center px-5 py-7 sm:px-10 lg:px-12">
                <div className="mt-faqs">
                  {s.items.map((item, k) => {
                    const open = faqOpen === k;
                    return (
                      <div
                        key={item.q}
                        className="mt-faq mt-domino border-t border-white/15 last:border-b"
                        style={d(420 + k * 100)}
                      >
                        <button
                          type="button"
                          onClick={() => setFaqOpen(open ? -1 : k)}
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
                              speed={1.7 * typeSpeed}
                              instant={book}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        );

      case "cta":
        return (
          <div key="cta" {...sectionProps} className={`${layout} overflow-hidden bg-[#070c16] text-[#f4f6fb] ${cut} ${seq} ${expressCls}`}>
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
              <div {...STEP_HEAD}>
                <p className="mono-xs ch-rise font-semibold text-accent" style={d(0)}>
                  {s.clock} — {s.kicker}
                </p>
              </div>
              <h2 {...STEP_TITLE} className="mt-5 max-w-5xl font-display text-[clamp(2.2rem,6.4vw,6.4rem)] font-extrabold leading-[0.92] tracking-[-0.04em] [text-wrap:balance]">
                <PopWords text={s.title} base={180} step={75} />
              </h2>
              <div {...STEP_TEXT}>
                <TypedText
                  className="mx-auto mt-6 max-w-xl text-[0.98rem] leading-relaxed text-[#c6cede] sm:text-[1.05rem]"
                  text={s.text}
                  active={active}
                  delay={980}
                  speed={typeSpeed}
                  instant={book}
                />
              </div>
              <div {...STEP_CTA} className="mt-pop mt-9" style={d(1080)}>
                <Link
                  href={s.cta.href}
                  className="mt-cta group inline-flex items-center gap-3 rounded-full bg-accent px-9 py-4 font-mono text-xs font-bold uppercase tracking-[0.16em] text-accent-ink sm:text-sm"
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

  return (
    <section
      id="motion"
      ref={(el) => {
        rootRef.current = el;
        trackRef.current = el;
      }}
      {...labAttrs}
      className={`relative bg-[#0a0e18] ${book ? "" : "h-[900vh]"}`}
      aria-label={lang === "fr" ? "KIND — l'accueil en motion design" : "KIND — the homepage in motion design"}
    >
      <div data-stage className="stage__pin bg-[#0a0e18]">
        {/* Les plans : contenu changé par cut, écran fixe */}
        <div className={book ? "relative z-10" : "absolute inset-0 z-10"}>
          {sections.map((s, i) => renderSection(s, i))}
        </div>

        {/* Orchestration de l'attention : pénombre + pointeur */}
        {!book && <div ref={spotRef} className="mt-spot" aria-hidden="true" />}
        {!book && <span ref={directorRef} className="mt-director" aria-hidden="true" />}

        {/* Le bâtiment 3D (encoignure ou fenêtre flottante) */}
        {any3D && (
          <MotionBuilding trackRef={trackRef} chapter={chapter} book={book} features={features} />
        )}

        {/* Barre de progression de la journée */}
        {!book && (
          <div className="absolute bottom-0 left-0 z-30 h-[3px] w-full bg-white/15">
            <div ref={fillRef} className="h-full w-full origin-left scale-x-0 bg-accent" />
          </div>
        )}

        {/* Cut de transition : lattes diagonales */}
        {!book && wipe > 0 && (
          <div key={`mtw-${wipe}`} className="mt-wipe" aria-hidden="true">
            {Array.from({ length: 7 }).map((_, k) => (
              <span key={k} style={{ "--i": k } as CSSProperties} />
            ))}
          </div>
        )}
      </div>

      <SoundToggle />
      <MotionLab />
    </section>
  );
}
