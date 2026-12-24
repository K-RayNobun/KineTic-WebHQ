"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { onFrame, pinProgress } from "@/lib/scroll-engine";
import { usePrefs, maquetteOpacity } from "@/lib/prefs";
import { CONTENT, type Section } from "@/lib/content";

/* =====================================================================
   KIND — LE SIÈGE, la scène épinglée de la page d'accueil.

   Le bâtiment 3D ne quitte jamais l'écran :
   • pendant le hero, il se tient à droite (moitié texte / moitié
     maquette), en pleine opacité ;
   • une fois la portion de scroll du hero consommée, il glisse vers
     le centre-bas du fond, translucide au niveau choisi dans le dock
     (défaut 75 %) — et y reste jusqu'au bout de la page ;
   • pendant ce temps, le scroll fait passer la journée (07:40 →
     21:20) : soleil, couchant, nuit, fenêtres allumées ;
   • le contenu change par CUT NET : chaque section a sa propre
     structure (stats, split, grille, timeline, citation, tableau,
     FAQ, CTA plein) et le bâtiment prend un léger kick de parallaxe
     à chaque changement de chapitre.
   ===================================================================== */

/* Courbe jour→nuit : 9 sections égales, du matin à la nuit. */
const DAY_CURVE: Array<[number, number]> = [
  [0.0, 0.0],
  [0.125, 0.05],
  [0.25, 0.16],
  [0.375, 0.3],
  [0.5, 0.48],
  [0.625, 0.66],
  [0.75, 0.82],
  [0.875, 0.95],
  [1.0, 1.0],
];

function dayCurve(p: number): number {
  for (let i = 0; i < DAY_CURVE.length - 1; i++) {
    const [p0, d0] = DAY_CURVE[i];
    const [p1, d1] = DAY_CURVE[i + 1];
    if (p >= p0 && p <= p1) {
      const u = (p - p0) / Math.max(1e-6, p1 - p0);
      return d0 + (d1 - d0) * u;
    }
  }
  return p <= 0 ? 0 : 1;
}

/* Neuf chapitres équidistants — un écran de scroll chacun. */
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

export function HomeStage() {
  const { lang } = usePrefs();
  const sections = CONTENT[lang].landing.chapters;
  const trackRef = useRef<HTMLElement>(null);
  const clockRef = useRef<HTMLSpanElement>(null);
  const clockHintRef = useRef<HTMLParagraphElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const sunRef = useRef<HTMLDivElement>(null);
  const sunIconRef = useRef<SVGSVGElement>(null);
  const endFadeRef = useRef<HTMLDivElement>(null);
  const [chapter, setChapter] = useState(0);
  const [faqOpen, setFaqOpen] = useState(0);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let disposed = false;
    let cleanup: (() => void) | undefined;

    Promise.all([
      import("three"),
      import("three/examples/jsm/environments/RoomEnvironment.js"),
      import("@/lib/building"),
    ])
      .then(([THREE, { RoomEnvironment }, { createMaquette }]) => {
        if (disposed) return;
        const mount = track.querySelector<HTMLDivElement>("[data-canvas]");
        const stageBg = track.querySelector<HTMLDivElement>("[data-stage]");
        if (!mount) return;

        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        /* Récupère l'opacité posée par le script d'amorçage, puis la
           lit à chaque image (le dock peut la changer à tout moment). */
        const w = window as unknown as { __kindOpacity?: number };
        if (typeof w.__kindOpacity === "number") maquetteOpacity.value = w.__kindOpacity;

        /* ---------- Renderer ---------- */
        const width = mount.clientWidth || innerWidth;
        const height = mount.clientHeight || innerHeight;
        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
        renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
        renderer.setSize(width, height);
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.02;
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        mount.appendChild(renderer.domElement);

        /* ---------- Scène & caméra (focale longue : rendu quasi
           isométrique, comme la maquette de référence) ---------- */
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(27, width / height, 0.1, 120);

        const pmrem = new THREE.PMREMGenerator(renderer);
        const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        scene.environment = envTex;

        /* ---------- La maquette ---------- */
        const maquette = createMaquette({ cutaway: null });
        maquette.group.rotation.y = -Math.PI / 4;
        scene.add(maquette.group);
        const maq = maquette.group;

        /* ---------- Souris : parallaxe douce ---------- */
        let tx = 0;
        let ty = 0;
        let cx = 0;
        let cy = 0;
        const onPointer = (e: PointerEvent) => {
          tx = (e.clientX / innerWidth - 0.5) * 2;
          ty = (e.clientY / innerHeight - 0.5) * 2;
        };
        if (!reduced) window.addEventListener("pointermove", onPointer, { passive: true });

        const onResize = () => {
          const w2 = mount.clientWidth || width;
          const h2 = mount.clientHeight || height;
          renderer.setSize(w2, h2);
          camera.aspect = w2 / h2;
          camera.updateProjectionMatrix();
        };
        window.addEventListener("resize", onResize);

        /* ---------- Boucle : scroll → journée → mise en scène ---------- */
        const clock = new THREE.Clock();
        let dayT = 0;
        let az = -0.42;
        let rad = 15.4;
        let elev = 0.44;
        let maqX = 2.2; // position du bâtiment : à droite pendant le hero
        let kick = 0; // impulsion de parallaxe au cut de section
        let lastIdx = 0;
        let lastClockText = "";
        let lastClockLight: boolean | null = null;
        let firstFrame = true;

        const unsub = onFrame(() => {
          const { p, rect, vh } = pinProgress(track);
          if (rect.bottom < 0 || rect.top > vh) return;

          const progress = reduced ? 0.3 : Math.min(1, Math.max(0, p));
          dayT = dayCurve(progress);

          /* Le cut net : changement de chapitre → kick de parallaxe. */
          const idx = chapterIndex(progress);
          if (idx !== lastIdx) {
            lastIdx = idx;
            if (!reduced) kick = 1;
            setChapter((prev) => (prev === idx ? prev : idx));
          }
          kick *= 0.9;

          // Horloge (DOM direct, sans re-render)
          const label = clockLabel(progress);
          if (label !== lastClockText && clockRef.current) {
            clockRef.current.textContent = label;
            lastClockText = label;
          }
          const clockLight = dayT > 0.62;
          if (clockLight !== lastClockLight) {
            lastClockLight = clockLight;
            if (clockRef.current) {
              clockRef.current.style.color = clockLight ? "#f4f6fb" : "#101a30";
              clockRef.current.classList.toggle("mix-blend-multiply", !clockLight);
            }
            if (clockHintRef.current) {
              clockHintRef.current.style.color = clockLight ? "#c6cede" : "#3c4a66";
              clockHintRef.current.classList.toggle("mix-blend-multiply", !clockLight);
            }
          }

          // Barre de journée + soleil/lune qui avance
          if (fillRef.current) {
            fillRef.current.style.transform = `scaleX(${progress})`;
          }
          if (sunRef.current) {
            sunRef.current.style.left = `${progress * 100}%`;
          }
          if (sunIconRef.current) {
            const isMoon = dayT > 0.62;
            sunIconRef.current.style.opacity = isMoon ? "1" : "1";
            sunIconRef.current.style.transform = isMoon ? "rotate(-30deg) scale(0.85)" : "none";
            sunIconRef.current.style.color = isMoon ? "#c6cede" : "#ffb35c";
          }

          // Fondu de fin : la nuit s'efface doucement vers le footer
          if (endFadeRef.current) {
            const f = Math.min(1, Math.max(0, (progress - 0.945) / 0.05));
            endFadeRef.current.style.opacity = String(f);
          }

          const small = (mount.clientWidth || 800) < 768;

          /* Le bâtiment : à droite pendant le hero, puis au centre-bas
             du fond. Sa coque devient translucide au niveau choisi
             dans le dock (défaut 75 %) — les intérieurs chauds
             restent allumés : effet lanterne. */
          const heroShare = 1 / SECTION_COUNT;
          const toCenter = Math.min(1, Math.max(0, (progress - heroShare) / 0.1));
          const xTarget = (small ? 0.55 : 2.2) * (1 - toCenter);
          maqX += (xTarget - maqX) * (reduced ? 1 : 0.06);
          maq.position.x = maqX;
          const op = maquetteOpacity.value;
          maquette.setGhost(1 - (1 - op) * toCenter);

          /* Caméra : lente orbite + kick au cut. Le bâtiment, lui,
             ne bouge plus. Après le hero, la visée remonte : le
             siège descend vers le centre-bas du cadre. */
          const azTarget = -0.42 + progress * 0.75 + (reduced ? 0 : cx * 0.06);
          const elevTarget =
            (small ? 0.55 : 0.52) - progress * 0.05 - (reduced ? 0 : cy * 0.04);
          const radTarget = (small ? 19.5 : 16.2 + toCenter * 1.6) + progress * 0.6 - kick * 0.45;
          az += (azTarget - az) * 0.05;
          elev += (elevTarget - elev) * 0.05;
          rad += (radTarget - rad) * (reduced ? 1 : 0.08);
          if (!reduced) {
            cx += (tx - cx) * 0.04;
            cy += (ty - cy) * 0.04;
          }
          const focusY = small ? 2.2 : 1.95 + toCenter * 0.75;
          /* Sur mobile, la caméra suit le bâtiment : la tour reste
             entière et centrée. Sur grand écran, l'orbite reste
             centrée sur l'écran : le bâtiment se tient à droite
             pendant le hero, puis descend au centre-bas. */
          const lookX = small ? maqX : 0;
          camera.position.set(
            lookX + Math.sin(az) * rad,
            focusY + Math.sin(elev) * rad,
            Math.cos(az) * rad
          );
          camera.lookAt(lookX, focusY, 0);

          maquette.update(clock.getElapsedTime(), dayT);
          scene.background = maquette.sky;
          renderer.render(scene, camera);
          if (stageBg) stageBg.style.backgroundColor = `#${maquette.sky.getHexString()}`;

          if (firstFrame) {
            firstFrame = false;
            setReady(true);
          }
        });

        cleanup = () => {
          unsub();
          window.removeEventListener("pointermove", onPointer);
          window.removeEventListener("resize", onResize);
          maquette.dispose();
          pmrem.dispose();
          renderer.dispose();
          if (renderer.domElement.parentNode === mount) {
            mount.removeChild(renderer.domElement);
          }
        };
      })
      .catch(() => {
        if (!disposed) setFailed(true);
      });

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, []);

  /* Le soir, le texte passe en clair. */
  const isNight = (i: number) => i >= 5;

  const dayVeil = (wide = false) =>
    `absolute -inset-x-6 -inset-y-6 rounded-3xl bg-gradient-to-r ${
      wide ? "from-[#eef1f6]/92 via-[#eef1f6]/72 to-[#eef1f6]/30" : "from-[#eef1f6]/88 via-[#eef1f6]/55 to-transparent"
    } -z-10 backdrop-blur-[2px]`;
  const nightVeil = (wide = false) =>
    `absolute -inset-x-6 -inset-y-6 rounded-3xl bg-gradient-to-r ${
      wide ? "from-[#0c1226]/95 via-[#0c1226]/80 to-[#0c1226]/40" : "from-[#0c1226]/95 via-[#0c1226]/75 to-transparent"
    } -z-10 backdrop-blur-[2px]`;

  const kickerCls = (i: number) =>
    `mono-xs font-semibold ${isNight(i) ? "text-[#ffb35c]" : "text-[#b34a10]"}`;
  const titleCls = (i: number) =>
    `mt-3 font-display text-2xl font-extrabold leading-[1.08] sm:text-4xl ${
      isNight(i) ? "text-[#f4f6fb]" : "text-[#0d1526]"
    }`;
  const bodyCls = (i: number) =>
    `mt-4 max-w-md leading-relaxed ${isNight(i) ? "text-[#c6cede]" : "text-[#33415e]"}`;

  const ctaCls = (i: number) =>
    `pointer-events-auto inline-flex items-center gap-2 rounded-full px-7 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.12em] transition-transform hover:-translate-y-0.5 ${
      isNight(i) ? "bg-[#ffb35c] text-[#1c1206]" : "bg-[#0d1526] text-white"
    }`;

  /* Rendu d'une section selon sa structure — chaque kind a sa
     propre mise en page, rien ne se répète. */
  function renderSection(s: Section, i: number) {
    const active = chapter === i;
    const cut = active ? "" : "hidden"; // cut net : visible ou pas, pas de fondu

    switch (s.kind) {
      case "hero":
        return (
          <div key="hero" className={`absolute inset-x-0 bottom-0 pb-28 pt-28 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 sm:pb-0 sm:left-10 sm:max-w-xl lg:left-20 lg:max-w-2xl ${cut}`}>
            <div className={dayVeil()} aria-hidden="true" />
            <div className="px-5 sm:px-0">
              <p className={kickerCls(i)}>{s.clock} — {s.kicker}</p>
              <h2 className="mt-3 font-display text-3xl font-extrabold leading-[1.05] sm:text-5xl text-[#0d1526]">
                {s.title}
              </h2>
              <p className="mt-4 max-w-md leading-relaxed text-[#33415e]">{s.text}</p>
              <div className="mt-6">
                <Link href={s.cta.href} className={`pointer-events-auto inline-flex items-center gap-2 rounded-full bg-[#0d1526] px-7 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.12em] text-white transition-transform hover:-translate-y-0.5`}>
                  {s.cta.label}
                </Link>
                {s.micro && <p className="mono-xs mt-2.5 text-[#5b6577]">{s.micro}</p>}
              </div>
            </div>
          </div>
        );

      case "stats":
        return (
          <div key="stats" className={`absolute inset-0 flex flex-col ${cut}`}>
            <div className="absolute inset-0 bg-gradient-to-b from-[#eef1f6]/85 via-transparent to-[#eef1f6]/70" aria-hidden="true" />
            <div className="relative px-5 pt-32 sm:px-10 sm:pt-20 lg:px-16">
              <p className={kickerCls(i)}>{s.clock} — {s.kicker}</p>
              <h2 className={`${titleCls(i)} max-w-2xl`}>{s.title}</h2>
              <p className="mono-xs mt-2 text-[#3c4a66]">{s.note}</p>
            </div>
            <div className="relative mt-auto px-5 pb-14 sm:px-10 lg:px-16">
              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                {s.items.map((it) => (
                  <div key={it.value} className="pointer-events-auto rounded-2xl border border-[#0d1526]/10 bg-[#eef1f6]/92 p-4 backdrop-blur-sm sm:p-5">
                    <p className="font-display text-2xl font-extrabold tabnums leading-none text-[#0d1526] sm:text-4xl">
                      {it.value}
                    </p>
                    <p className="mt-2 text-xs leading-snug text-[#33415e] sm:text-sm">{it.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case "split":
        return (
          <div key="split" className={`absolute inset-0 ${cut}`}>
            <div className="absolute inset-0 bg-gradient-to-r from-[#eef1f6]/90 via-[#eef1f6]/45 to-transparent" aria-hidden="true" />
            <div className="relative flex h-full flex-col px-5 pt-32 sm:px-10 sm:pt-20 lg:px-16">
              <div className="max-w-md">
                <p className={kickerCls(i)}>{s.clock} — {s.kicker}</p>
                <h2 className={titleCls(i)}>{s.title}</h2>
                <p className={bodyCls(i)}>{s.text}</p>
                <div className="mt-5">
                  <Link href={s.cta.href} className={ctaCls(i)}>{s.cta.label}</Link>
                </div>
              </div>
              <div className="mt-auto mb-14 hidden max-w-lg gap-2 self-end lg:flex lg:flex-col">
                {s.bullets.map((b, k) => (
                  <div key={b} className="pointer-events-auto flex items-start gap-3 rounded-xl border border-[#0d1526]/10 bg-[#eef1f6]/92 px-4 py-3 backdrop-blur-sm">
                    <span className="font-mono text-[10px] font-bold tabnums text-[#b34a10]">0{k + 1}</span>
                    <p className="text-sm leading-snug text-[#33415e]">{b}</p>
                  </div>
                ))}
              </div>
              <ul className="mt-6 mb-10 space-y-2 text-sm text-[#33415e] lg:hidden">
                {s.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-2.5">
                    <svg viewBox="0 0 20 20" className="mt-0.5 size-4 shrink-0 text-[#b34a10]" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
                      <path d="M4 10.5 8 14.5 16 5.5" />
                    </svg>
                    {b}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        );

      case "grid":
        return (
          <div key="grid" className={`absolute inset-0 flex flex-col ${cut}`}>
            <div className="absolute inset-0 bg-gradient-to-b from-[#eef1f6]/85 via-transparent to-[#eef1f6]/70" aria-hidden="true" />
            <div className="relative flex flex-wrap items-end justify-between gap-3 px-5 pt-32 sm:px-10 sm:pt-20 lg:px-16">
              <div className="max-w-xl">
                <p className={kickerCls(i)}>{s.clock} — {s.kicker}</p>
                <h2 className={titleCls(i)}>{s.title}</h2>
              </div>
              <Link href={s.cta.href} className={ctaCls(i)}>{s.cta.label}</Link>
            </div>
            <div className="relative mt-auto px-5 pb-14 sm:px-10 lg:px-16">
              <div className="grid gap-3 sm:gap-4 lg:grid-cols-3">
                {s.cards.map((card) => (
                  <Link
                    key={card.tag}
                    href={card.href}
                    className="pointer-events-auto group rounded-2xl border border-[#0d1526]/10 bg-[#eef1f6]/92 p-5 backdrop-blur-sm"
                  >
                    <p className="mono-xs text-[#b34a10]">{card.tag}</p>
                    <p className="mt-2 font-heading text-xl font-bold text-[#0d1526] group-hover:text-[#b34a10]">
                      {card.title}
                    </p>
                    <p className="mt-2 text-sm leading-snug text-[#33415e]">{card.text}</p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        );

      case "timeline":
        return (
          <div key="timeline" className={`absolute inset-0 flex flex-col ${cut}`}>
            <div className="absolute inset-0 bg-gradient-to-b from-[#eef1f6]/88 via-[#eef1f6]/35 to-[#eef1f6]/92" aria-hidden="true" />
            <div className="relative px-5 pt-32 sm:px-10 sm:pt-20 lg:px-16">
              <p className={kickerCls(i)}>{s.clock} — {s.kicker}</p>
              <h2 className={titleCls(i)}>{s.title}</h2>
            </div>
            <div className="no-scrollbar relative mt-auto mb-14 overflow-x-auto px-5 pb-4 sm:px-10 lg:px-16">
              <div className="min-w-max rounded-2xl bg-[#eef1f6]/85 p-5 backdrop-blur-[3px] lg:min-w-0">
              <div className="grid min-w-[860px] grid-cols-5 gap-4 lg:min-w-0">
                {s.steps.map((st, k) => (
                  <div key={st.title} className="pointer-events-auto">
                    <div className="flex items-center gap-2" aria-hidden="true">
                      <span className="flex size-7 items-center justify-center rounded-full bg-[#0d1526] font-mono text-[10px] font-bold text-white">
                        {String(k + 1).padStart(2, "0")}
                      </span>
                      <span className={`h-px flex-1 ${k < s.steps.length - 1 ? "bg-[#0d1526]/25" : "bg-transparent"}`} />
                    </div>
                    <p className="mt-3 font-heading text-[1rem] font-bold text-[#0d1526]">{st.title}</p>
                    <p className="mt-1.5 text-xs font-medium leading-snug text-[#26304e] sm:text-sm">{st.text}</p>
                  </div>
                ))}
              </div>
              </div>
            </div>
          </div>
        );

      case "quote":
        return (
          <div key="quote" className={`absolute inset-0 flex flex-col items-center justify-start ${cut}`}>
            <div className="absolute inset-0 bg-gradient-to-b from-[#0c1226]/78 via-[#0c1226]/40 to-[#0c1226]/60" aria-hidden="true" />
            <figure className="relative mt-20 max-w-3xl rounded-3xl bg-[#0c1226]/78 px-8 py-8 text-center backdrop-blur-[3px] sm:mt-24 sm:px-12">
              <p className="mono-xs font-semibold text-[#ffb35c]">{s.clock} — {s.kicker}</p>
              <blockquote className="mt-5 font-display text-xl font-bold leading-snug text-[#f4f6fb] sm:text-3xl">
                «&nbsp;{s.quote}&nbsp;»
              </blockquote>
              <figcaption className="mt-5">
                <p className="font-heading text-sm font-bold text-[#f4f6fb]">{s.author}</p>
                <p className="mono-xs mt-1 text-[#c6cede]">{s.role}</p>
              </figcaption>
              <Link href={s.cta.href} className={`mt-7 ${ctaCls(i)}`}>{s.cta.label}</Link>
            </figure>
          </div>
        );

      case "table":
        return (
          <div key="table" className={`absolute inset-0 flex flex-col items-center ${cut}`}>
            <div className="absolute inset-0 bg-gradient-to-b from-[#0c1226]/80 via-[#0c1226]/35 to-[#0c1226]/60" aria-hidden="true" />
            <div className="relative mt-28 w-full max-w-4xl px-5 sm:mt-24">
              <p className={kickerCls(i)}>{s.clock} — {s.kicker}</p>
              <h2 className={`${titleCls(i)} text-center sm:text-3xl`}>{s.title}</h2>
              <div className="no-scrollbar mt-8 overflow-x-auto rounded-2xl border border-white/15 bg-[#0c1226]/70 backdrop-blur-sm">
                <table className="w-full min-w-[560px] text-left">
                  <thead>
                    <tr className="border-b border-white/15">
                      {s.columns.map((col, k) => (
                        <th key={k} className={`px-3 py-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] sm:px-4 sm:text-xs ${k === 3 ? "text-[#ffb35c]" : "text-[#c6cede]"}`}>
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {s.rows.map((row) => (
                      <tr key={row[0]} className="border-b border-white/8 last:border-0">
                        <th scope="row" className="px-3 py-2.5 text-xs font-semibold text-[#c6cede] sm:px-4 sm:text-sm">{row[0]}</th>
                        <td className="px-3 py-2.5 text-xs text-[#93a0b8] sm:px-4 sm:text-sm">{row[1]}</td>
                        <td className="px-3 py-2.5 text-xs text-[#93a0b8] sm:px-4 sm:text-sm">{row[2]}</td>
                        <td className="px-3 py-2.5 text-xs font-semibold text-[#f4f6fb] sm:px-4 sm:text-sm">{row[3]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );

      case "faq":
        return (
          <div key="faq" className={`absolute inset-0 ${cut}`}>
            <div className="absolute inset-0 bg-gradient-to-r from-[#0c1226]/92 via-[#0c1226]/70 to-transparent" aria-hidden="true" />
            <div className="relative h-full px-5 pt-32 sm:px-10 sm:pt-20 lg:px-16">
              <div className="max-w-xl">
                <p className={kickerCls(i)}>{s.clock} — {s.kicker}</p>
                <h2 className={titleCls(i)}>{s.title}</h2>
                <div className="mt-6 space-y-2">
                  {s.items.map((item, k) => (
                    <div
                      key={item.q}
                      className={`pointer-events-auto rounded-xl border transition-colors ${
                        faqOpen === k ? "border-[#ffb35c]/60 bg-[#0c1226]/80" : "border-white/15 bg-[#0c1226]/60"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setFaqOpen(faqOpen === k ? -1 : k)}
                        aria-expanded={faqOpen === k}
                        className="flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left"
                      >
                        <span className="text-sm font-semibold text-[#f4f6fb] sm:text-[1rem]">{item.q}</span>
                        <svg
                          viewBox="0 0 20 20"
                          className={`size-4 shrink-0 text-[#ffb35c] transition-transform duration-300 ${faqOpen === k ? "rotate-45" : ""}`}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          aria-hidden="true"
                        >
                          <path d="M10 4v12M4 10h12" strokeLinecap="round" />
                        </svg>
                      </button>
                      {faqOpen === k && (
                        <p className="px-4 pb-4 text-sm leading-relaxed text-[#c6cede]">{item.a}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      case "cta":
        return (
          <div key="cta" className={`absolute inset-0 flex flex-col items-center justify-center ${cut}`}>
            <div
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse 62% 55% at 50% 52%, rgba(10,16,32,0.92), rgba(10,16,32,0.66))",
              }}
              aria-hidden="true"
            />
            <div className="relative max-w-2xl px-6 text-center">
              <p className="mono-xs font-semibold text-[#ffb35c]">{s.clock} — {s.kicker}</p>
              <h2 className="mt-4 font-display text-3xl font-extrabold leading-[1.05] text-[#f4f6fb] sm:text-6xl">
                {s.title}
              </h2>
              <p className="mx-auto mt-5 max-w-md leading-relaxed text-[#c6cede]">{s.text}</p>
              <div className="mt-8">
                <Link
                  href={s.cta.href}
                  className="pointer-events-auto inline-flex items-center gap-3 rounded-full bg-[#ffb35c] px-9 py-4.5 font-mono text-sm font-bold uppercase tracking-[0.12em] text-[#1c1206] transition-transform hover:-translate-y-1"
                >
                  {s.cta.label}
                </Link>
              </div>
            </div>
          </div>
        );
    }
  }

  return (
    <section
      id="journee"
      ref={trackRef}
      className="relative h-[900vh]"
      data-ready={ready ? "1" : "0"}
    >
      <div data-stage className="stage__pin bg-[#b8cfe9]">
        {/* Dégradé de secours si WebGL échoue : la journée reste racontée */}
        <div
          className={`absolute inset-0 bg-gradient-to-b from-[#c3d6ec] via-[#e8cdb0] to-[#1a2138] transition-opacity duration-700 ${ready && !failed ? "opacity-0" : "opacity-100"}`}
          aria-hidden="true"
        />
        <div data-canvas className="absolute inset-0" aria-hidden="true" />

        {/* L'horloge de la journée — à gauche sur mobile, en haut à
            droite sur grand écran */}
        <div className={`absolute left-4 top-20 z-20 text-left transition-opacity duration-700 sm:left-auto sm:right-8 sm:text-right ${ready || failed ? "opacity-100" : "opacity-0"}`}>
          <span ref={clockRef} className="font-mono text-2xl font-bold tabnums tracking-tight text-[#101a30] mix-blend-multiply">
            07:40
          </span>
          <p ref={clockHintRef} className="mono-xs mt-0.5 text-[#3c4a66] mix-blend-multiply">
            {CONTENT[lang].landing.clockHint}
          </p>
        </div>

        {/* Les sections : le contenu change par cut net, le bâtiment reste */}
        <div className="pointer-events-none absolute inset-0 z-10">
          {sections.map((s, i) => renderSection(s, i))}
        </div>

        {/* Indication de scroll (hero uniquement) */}
        <div
          className={`absolute bottom-6 left-1/2 z-10 -translate-x-1/2 transition-opacity duration-500 ${
            chapter === 0 ? "opacity-100" : "opacity-0"
          }`}
          aria-hidden="true"
        >
          <div className="flex flex-col items-center gap-1.5">
            <span className="mono-xs text-[#33415e]">{CONTENT[lang].landing.scrollHint}</span>
            <svg viewBox="0 0 24 24" className="size-4 animate-bounce text-[#33415e]" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M12 5v14m0 0 6-6m-6 6-6-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>

        {/* La barre de journée : le soleil (puis la lune) glisse de
            gauche à droite pendant que la page défile */}
        <div
          className="absolute bottom-0 left-0 z-20 h-1 w-full overflow-visible bg-[#101a30]/15"
          role="progressbar"
          aria-label={CONTENT[lang].landing.clockHint}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div ref={fillRef} className="h-full w-full origin-left scale-x-0 bg-[#101a30]/50" />
          <div
            ref={sunRef}
            className="absolute bottom-[-8px] left-0 flex size-5 -translate-x-1/2 items-center justify-center"
            aria-hidden="true"
          >
            <svg
              ref={sunIconRef}
              viewBox="0 0 24 24"
              className="size-4 drop-shadow transition-all duration-300"
              fill="currentColor"
            >
              <path d="M12 4.5a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15Zm0 2.6a4.9 4.9 0 1 1 0 9.8 4.9 4.9 0 0 1 0-9.8Z" />
              <path d="M12 1.2a.9.9 0 0 1 .9.9v1.3a.9.9 0 1 1-1.8 0V2.1a.9.9 0 0 1 .9-.9Zm0 18.5a.9.9 0 0 1 .9.9v1.3a.9.9 0 1 1-1.8 0v-1.3a.9.9 0 0 1 .9-.9ZM22.8 12a.9.9 0 0 1-.9.9h-1.3a.9.9 0 1 1 0-1.8H22a.9.9 0 0 1 .8.9Zm-18.5 0a.9.9 0 0 1-.9.9H2.1a.9.9 0 1 1 0-1.8h1.3a.9.9 0 0 1 .9.9ZM19 5a.9.9 0 0 1 0 1.3l-.9.9a.9.9 0 1 1-1.3-1.3l.9-.9A.9.9 0 0 1 19 5ZM7.2 16.8a.9.9 0 0 1 0 1.3l-.9.9A.9.9 0 1 1 5 17.7l.9-.9a.9.9 0 0 1 1.3 0Zm11.8 0a.9.9 0 0 1 0 1.3l-.9.9a.9.9 0 1 1-1.3-1.3l.9-.9a.9.9 0 0 1 1.3 0ZM7.2 7.2a.9.9 0 0 1-1.3 0L5 6.3A.9.9 0 1 1 6.3 5l.9.9a.9.9 0 0 1 0 1.3Z" />
            </svg>
          </div>
        </div>

        {/* Fondu de fin : la scène nocturne rejoint le footer sans coupure */}
        <div
          ref={endFadeRef}
          className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-44 bg-gradient-to-b from-transparent to-base opacity-0"
          aria-hidden="true"
        />
      </div>
    </section>
  );
}
