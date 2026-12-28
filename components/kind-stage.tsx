"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { onFrame, pinProgress } from "@/lib/scroll-engine";
import { usePrefs, maquetteOpacity, maquetteScale, maquetteX, sceneAnim } from "@/lib/prefs";
import { CONTENT, type Section } from "@/lib/content";

/* =====================================================================
   KIND — LE SIÈGE, la scène épinglée de la page d'accueil.

   Le bâtiment 3D ne quitte jamais l'écran, mais après le hero il
   n'est plus la pièce centrale : les chapitres sont de vraies affiches
   plein écran qui le recouvrent, avec une fenêtre en bas où la scène
   continue de vivre.

   • hero : le siège à droite, en pleine opacité ;
   • 8 chapitres : une structure différente à chaque fois (chiffres,
     split, colonnes, frise, citation, comparatif, FAQ, CTA), chacune
     occupant tout l'écran ;
   • le scroll fait passer la journée (07:40 → 21:20) ;
   • transitions : store vertical + entrées échelonnées + parallaxe
     interne, avec une intensité réglable dans le dock.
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

/* Délai d'entrée échelonné. */
const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/* Voiles translucides : après le hero, le bâtiment reste visible
   derrière chaque chapitre (même à 100 % d'opacité) — le texte
   reste lisible grâce au voile + au léger flou d'arrière-plan.
   Les chapitres sombres gardent un fond plus dense en bas, là où
   le bâtiment éclairé passe derrière les lignes de texte. */
const LIGHT_BG: CSSProperties = {
  background:
    "linear-gradient(to bottom, color-mix(in srgb, var(--c-base) 88%, transparent) 0%, color-mix(in srgb, var(--c-base) 78%, transparent) 74%, color-mix(in srgb, var(--c-base) 68%, transparent) 100%)",
};
const DARK_BG: CSSProperties = {
  background:
    "linear-gradient(to bottom, rgba(11, 17, 32, 0.90) 0%, rgba(11, 17, 32, 0.84) 70%, rgba(11, 17, 32, 0.78) 100%)",
};

/* ---------- Petits composants de chapitre ---------- */

function MaskedWords({
  text,
  base = 80,
  step = 45,
  className = "",
}: {
  text: string;
  base?: number;
  step?: number;
  className?: string;
}) {
  return (
    <span className={className}>
      {text.split(" ").map((w, i) => (
        <span key={`${w}-${i}`} className="ch-word" style={{ marginRight: "0.24em" }}>
          <span style={d(base + i * step)}>{w}</span>
        </span>
      ))}
    </span>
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

/** Valeur de statistique : le nombre en très grand, l'unité plus petite
    sur la même ligne — jamais de retour à la ligne au milieu. */
function StatValue({ value, active }: { value: string; active: boolean }) {
  const m = value.match(/^(\d+)\s*(.*)$/);
  if (!m) return <>{value}</>;
  return (
    <span className="whitespace-nowrap">
      <CountUp value={value} active={active} />
      {m[2] && (
        <span className="ml-1 text-[0.34em] font-extrabold tracking-[-0.01em]">
          {m[2]}
        </span>
      )}
    </span>
  );
}

function Marquee({
  light = false,
  items,
}: {
  light?: boolean;
  items?: string[];
}) {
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

function ChapterHead({ i, s, light = false }: { i: number; s: Section; light?: boolean }) {
  return (
    <div
      className={`flex items-start justify-between gap-6 border-b pb-4 ${
        light ? "border-white/15" : "border-fog/15"
      }`}
    >
      <p className="mono-xs font-semibold text-accent">
        <span className={light ? "text-white/35" : "text-fog/35"}>
          {String(i + 1).padStart(2, "0")} / 09
        </span>
        <span className="mx-2">·</span>
        {s.clock} — {s.kicker}
      </p>
    </div>
  );
}

/* ===================================================================== */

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
  const sectionRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [chapter, setChapter] = useState(0);
  const [wipe, setWipe] = useState(0);
  const [faqOpen, setFaqOpen] = useState(0);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  /* Peau du header : les chapitres sombres (méthode, citation,
     tableau, FAQ, CTA) entraînent le bandeau au charbon — plus de
     bande blanc qui claque sur les scènes de nuit. */
  useEffect(() => {
    const root = document.documentElement;
    const dark = chapter >= 4;
    root.dataset.headerSkin = dark ? "dark" : "light";
    return () => {
      root.dataset.headerSkin = "light";
    };
  }, [chapter]);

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

        /* Récupère les réglages posés par le script d'amorçage, puis les
           lit à chaque image (le dock peut les changer à tout moment). */
        const w = window as unknown as {
          __kindOpacity?: number;
          __kindScale?: number;
          __kindX?: number;
          __kindAnim?: number;
        };
        if (typeof w.__kindOpacity === "number") maquetteOpacity.value = w.__kindOpacity;
        if (typeof w.__kindScale === "number") maquetteScale.value = w.__kindScale;
        if (typeof w.__kindX === "number") maquetteX.value = w.__kindX;
        if (typeof w.__kindAnim === "number") sceneAnim.value = w.__kindAnim;

        /* ---------- Renderer ---------- */
        const width = mount.clientWidth || innerWidth;
        const height = mount.clientHeight || innerHeight;
        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
        renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
        renderer.setSize(width, height);
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.02;
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFShadowMap; /* PCFSoftShadowMap retiré en r188 */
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
        maq.scale.setScalar(maquetteScale.value);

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
        const clock = new THREE.Timer(); /* Clock déprécié en r188 */
        let dayT = 0;
        let az = -0.42;
        let rad = 15.8;
        let elev = 0.46;
        let maqX = 2.45; // position du bâtiment : à droite pendant le hero
        let kick = 0; // impulsion de parallaxe au cut de section
        let lastIdx = 0;
        let lastClockText = "";
        let lastClockLight: boolean | null = null;
        let firstFrame = true;

        const unsub = onFrame(() => {
          clock.update();
          const { p, rect, vh } = pinProgress(track);
          if (rect.bottom < 0 || rect.top > vh) return;

          const progress = reduced ? 0.3 : Math.min(1, Math.max(0, p));
          dayT = dayCurve(progress);

          /* Le cut net : changement de chapitre → store + kick. */
          const idx = chapterIndex(progress);
          if (idx !== lastIdx) {
            lastIdx = idx;
            if (!reduced) kick = 1;
            setChapter((prev) => (prev === idx ? prev : idx));
            setWipe((w) => w + 1);
          }
          kick *= 0.9;

          const anim = reduced ? 0 : sceneAnim.value;

          // Progression interne au chapitre, pour la parallaxe CSS.
          const b0 = CHAPTER_BOUNDS[idx];
          const b1 = CHAPTER_BOUNDS[idx + 1];
          const u = b1 > b0 ? Math.min(1, Math.max(0, (progress - b0) / (b1 - b0))) : 0;
          const sectionEl = sectionRefs.current[idx];
          if (sectionEl) sectionEl.style.setProperty("--u", u.toFixed(4));

          // Horloge (DOM direct, sans re-render)
          const label = clockLabel(progress);
          if (label !== lastClockText && clockRef.current) {
            clockRef.current.textContent = label;
            lastClockText = label;
          }
          const clockLight = dayT > 0.45;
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
            sunIconRef.current.style.transform = isMoon ? "rotate(-30deg) scale(0.85)" : "none";
            sunIconRef.current.style.color = isMoon ? "#c6cede" : "#ffb35c";
          }

          // Fondu de fin : la nuit s'efface doucement vers le footer
          if (endFadeRef.current) {
            const f = Math.min(1, Math.max(0, (progress - 0.962) / 0.038));
            endFadeRef.current.style.opacity = String(f);
          }

          const small = (mount.clientWidth || 800) < 768;

          /* Le bâtiment : à droite pendant le hero, puis au centre-bas
             du fond. Sa coque devient translucide au niveau choisi
             dans le dock (défaut 75 %) — les intérieurs chauds
             restent allumés : effet lanterne. */
          const heroShare = 1 / SECTION_COUNT;
          const toCenter = Math.min(1, Math.max(0, (progress - heroShare) / 0.1));
          const xTarget = (small ? 0.5 : 2.45) * (1 - toCenter);
          maqX += (xTarget - maqX) * (reduced ? 1 : 0.06);
          maq.position.x = maqX + maquetteX.value * 1.7;
          const op = maquetteOpacity.value;
          maquette.setGhost(1 - (1 - op) * toCenter);
          maq.scale.setScalar(maquetteScale.value);

          /* Caméra : lente orbite + kick au cut. Le bâtiment, lui,
             ne bouge plus. Après le hero, la visée remonte : le
             siège descend vers le centre-bas du cadre. */
          const azTarget = -0.42 + progress * 0.75 + cx * 0.06 * anim;
          const elevTarget = (small ? 0.56 : 0.5) - progress * 0.05 - cy * 0.04 * anim;
          const radTarget =
            (small ? 20.0 : 15.8 + toCenter * 1.0 + progress * 0.4) -
            kick * 0.35 * anim;
          az += (azTarget - az) * 0.05;
          elev += (elevTarget - elev) * 0.05;
          rad += (radTarget - rad) * (reduced ? 1 : 0.08);
          if (!reduced) {
            cx += (tx - cx) * 0.04;
            cy += (ty - cy) * 0.04;
          }
          const focusY = small ? 1.75 : 1.55 + toCenter * 0.55;
          /* Sur mobile, la caméra suit le bâtiment : la tour reste
             entière et centrée. Sur grand écran, l'orbite reste
             centrée sur l'écran : le bâtiment se tient à droite
             pendant le hero, puis descend au centre-bas. */
          const lookX = small ? maqX + maquetteX.value * 1.7 : 0;
          camera.position.set(
            lookX + Math.sin(az) * rad,
            focusY + Math.sin(elev) * rad,
            Math.cos(az) * rad
          );
          camera.lookAt(lookX, focusY, 0);

          maq.rotation.y = -Math.PI / 4 + Math.sin(clock.getElapsed() * 0.07) * 0.02 * anim;
          maquette.update(clock.getElapsed(), dayT);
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

  /* ---------- Rendu d'une section ---------- */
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
          <div key="hero" {...sectionProps} className={`absolute inset-0 overflow-hidden ${cut}`}>
            <div className="giant-num" style={{ right: "-5%", bottom: "-9%" }} aria-hidden="true">
              KIND
            </div>
            <div className="relative flex h-full flex-col justify-end px-5 pb-40 pt-28 sm:justify-center sm:px-10 sm:pb-16 lg:px-16">
              {/* Voile clair : le texte reste lisible sur la place sombre.
                  Sur mobile le bâtiment est vif — le voile bas est dense. */}
              <div
                className="absolute inset-x-0 bottom-0 h-[74%] bg-gradient-to-t from-surface/97 via-surface/88 to-surface/20 sm:inset-y-0 sm:left-0 sm:w-[54%] sm:bg-gradient-to-r"
                aria-hidden="true"
              />
              <div className="relative max-w-[46rem]">
                <p className="mono-xs ch-rise font-semibold text-accent" style={d(0)}>
                  {s.clock} — {s.kicker}
                </p>
                <h1 className="mt-4 font-display text-[clamp(2.35rem,5.6vw,5rem)] font-extrabold leading-[0.98] tracking-[-0.035em] text-fog">
                  <MaskedWords text={s.title} base={90} step={55} />
                </h1>
                <p
                  className="mt-6 max-w-lg ch-rise text-[0.98rem] leading-relaxed text-muted sm:text-[1.05rem]"
                  style={d(520)}
                >
                  {s.text}
                </p>
                <div className="mt-8 ch-rise" style={d(660)}>
                  <Link
                    href={s.cta.href}
                    className="group inline-flex items-center gap-3 rounded-full bg-fog px-7 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.14em] text-base transition-transform hover:-translate-y-0.5"
                  >
                    {s.cta.label}
                    <svg
                      viewBox="0 0 20 20"
                      className="size-4 transition-transform group-hover:translate-x-1"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      aria-hidden="true"
                    >
                      <path d="M3 10h13m0 0-5-5m5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </Link>
                  {s.micro && <p className="mono-xs mt-3 text-muted">{s.micro}</p>}
                </div>
              </div>
            </div>
            <div className="absolute inset-x-0 bottom-0 border-t border-fog/10 bg-base/75 py-3 backdrop-blur-[2px]">
              <Marquee />
            </div>
          </div>
        );

      case "stats":
        return (
          <div
            key="stats"
            {...sectionProps}
            className={`absolute inset-0 overflow-hidden text-fog backdrop-blur-[2px] ${cut}`}
            style={LIGHT_BG}
          >
            <div className="giant-num giant-num--faint" style={{ right: "0%", top: "42%", fontSize: "clamp(6rem,17vw,15rem)" }} aria-hidden="true">
              83%
            </div>
            <div className="relative flex flex-col px-5 pb-12 pt-32 sm:px-10 sm:pt-20 lg:px-16">
              <ChapterHead i={i} s={s} />
              <h2 className="ch-parallax mt-8 max-w-4xl font-display text-[clamp(2.2rem,5.4vw,5.4rem)] font-extrabold leading-[0.98] tracking-[-0.03em]">
                <MaskedWords text={s.title} base={120} step={50} />
              </h2>
              <p className="mono-xs mt-4 ch-rise" style={d(620)}>
                {s.note}
              </p>
              <div className="mt-auto grid grid-cols-2 gap-x-5 gap-y-5 border-t border-fog/15 pt-5 lg:grid-cols-4 lg:gap-x-8">
                {s.items.map((it, k) => (
                  <div key={it.value} className="ch-rise" style={d(700 + k * 90)}>
                    <span className="mono-xs text-accent">0{k + 1}</span>
                    <p className="mt-1 font-display text-[clamp(2rem,4.6vw,4.6rem)] font-extrabold leading-none tracking-[-0.04em]">
                      <StatValue value={it.value} active={active} />
                    </p>
                    <p className="mt-2 max-w-[16rem] text-xs leading-snug text-muted sm:text-sm">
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
            <div className="relative flex flex-col justify-between overflow-hidden bg-[#0d1526]/85 px-5 pb-7 pt-32 text-[#f4f6fb] backdrop-blur-[2px] sm:px-10 sm:pt-20 lg:w-[43%] lg:px-12">
              <div
                className="giant-num giant-num--light giant-num--faint"
                style={{ right: "-8%", bottom: "-18%", fontSize: "clamp(6rem,16vw,14rem)" }}
                aria-hidden="true"
              >
                03
              </div>
              <div className="relative">
                <ChapterHead i={i} s={s} light />
                <h2 className="mt-5 font-display text-[clamp(1.9rem,4.1vw,4.3rem)] font-extrabold leading-[0.98] tracking-[-0.03em]">
                  <MaskedWords text={s.title} base={110} step={55} />
                </h2>
                <p
                  className="mt-5 hidden max-w-md ch-rise text-[0.95rem] leading-relaxed text-[#c6cede] sm:block"
                  style={d(520)}
                >
                  {s.text}
                </p>
                {/* Trois repères de mesure : comblent le ventre du panneau
                    sans le surcharger. */}
                <dl className="mt-8 hidden gap-6 sm:flex" style={d(640)}>
                  {s.bullets.map((b, k) => {
                    const [label] = b.split(" — ");
                    return (
                      <div key={b} className="ch-rise border-t border-white/15 pt-2" style={d(640 + k * 90)}>
                        <dt className="mono-xs text-white/40">0{k + 1}</dt>
                        <dd className="mt-0.5 font-heading text-sm font-semibold text-[#e6eaf2]">
                          {label}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              </div>
              <Link
                href={s.cta.href}
                className="ch-rise mt-8 inline-flex w-fit items-center gap-2 rounded-full bg-accent px-6 py-3 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-accent-ink transition-transform hover:-translate-y-0.5"
                style={d(640)}
              >
                {s.cta.label}
              </Link>
            </div>
            <div className="relative flex flex-1 flex-col justify-center bg-gradient-to-b from-base/95 via-base/92 to-base/85 px-5 py-6 backdrop-blur-[2px] sm:px-10 lg:px-12">
              <ul>
                {s.bullets.map((b, k) => {
                  const [label, ...rest] = b.split(" — ");
                  return (
                    <li
                      key={b}
                      className="ch-rise flex items-start gap-4 border-t border-fog/15 py-3.5 last:border-b sm:gap-5 sm:py-5"
                      style={d(300 + k * 90)}
                    >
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
              {/* Légende de mesure : ancre le bas de la colonne claire. */}
              <p className="mono-xs mt-7 border-t border-fog/15 pt-3 text-muted">
                {lang === "fr"
                  ? "Chaque étage est noté sur sa clarté — le diagnostic montre où commencer."
                  : "Each floor is scored for clarity — the diagnostic shows where to start."}
              </p>
            </div>
          </div>
        );

      case "grid":
        return (
          <div
            key="grid"
            {...sectionProps}
            className={`absolute inset-0 flex flex-col overflow-hidden text-fog backdrop-blur-[2px] ${cut}`}
            style={LIGHT_BG}
          >
            <div className="giant-num giant-num--faint" style={{ left: "-5%", top: "10%", fontSize: "clamp(7rem,20vw,18rem)" }} aria-hidden="true">
              04
            </div>
            <div className="relative px-5 pt-32 sm:px-10 sm:pt-20 lg:px-16">
              <ChapterHead i={i} s={s} />
              <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
                <h2 className="max-w-2xl font-display text-[clamp(1.85rem,4.1vw,4.1rem)] font-extrabold leading-[0.98] tracking-[-0.03em]">
                  <MaskedWords text={s.title} base={100} step={50} />
                </h2>
                <Link
                  href={s.cta.href}
                  className="ch-rise inline-flex items-center gap-2 rounded-full border border-fog/20 px-5 py-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-fog transition-colors hover:border-accent hover:text-accent"
                  style={d(520)}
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
                  className="group relative flex min-w-[78vw] snap-start flex-col justify-between border-b border-fog/15 px-5 py-6 last:border-b-0 ch-clip md:min-w-0 md:border-b-0 md:border-r md:px-8 md:py-9 md:last:border-r-0"
                  style={d(360 + k * 120)}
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
          <div
            key="timeline"
            {...sectionProps}
            className={`absolute inset-0 overflow-hidden text-[#f4f6fb] backdrop-blur-[2px] ${cut}`}
            style={DARK_BG}
          >
            <div className="relative flex h-full flex-col px-5 pb-12 pt-32 sm:px-10 sm:pt-20 lg:px-16">
              <ChapterHead i={i} s={s} light />
              <h2 className="ch-parallax mt-6 max-w-4xl font-display text-[clamp(1.95rem,4.8vw,4.8rem)] font-extrabold leading-[0.98] tracking-[-0.03em]">
                <MaskedWords text={s.title} base={110} step={55} />
              </h2>
              <div className="relative my-auto">
                <div
                  className="ch-draw h-px w-full bg-gradient-to-r from-accent via-white/45 to-transparent"
                  style={d(400)}
                  aria-hidden="true"
                />
                <ol className="grid grid-cols-2 gap-x-4 gap-y-7 pt-6 sm:grid-cols-5 sm:gap-4">
                  {s.steps.map((st, k) => (
                    <li key={st.title} className="relative ch-rise" style={d(460 + k * 110)}>
                      <span
                        className="absolute left-0 top-[-24px] size-1.5 rounded-full bg-accent"
                        aria-hidden="true"
                      />
                      <span className="font-display text-[clamp(1.9rem,4.1vw,3.5rem)] font-extrabold leading-none text-accent">
                        {String(k + 1).padStart(2, "0")}
                      </span>
                      <p className="mt-2 font-heading text-[1rem] font-bold leading-tight">{st.title}</p>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#a7b2c7] sm:text-sm">{st.text}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
            {/* Bandeau en bas de chapitre, comme le hero et le CTA final. */}
            <div className="absolute inset-x-0 bottom-0 border-t border-white/10 bg-black/20 py-3">
              <Marquee light items={["Diagnostic", "Plan", "Construction", "Vie", "Croissance"]} />
            </div>
          </div>
        );

      case "quote":
        return (
          <div
            key="quote"
            {...sectionProps}
            className={`absolute inset-0 overflow-hidden bg-[#191009]/85 text-[#f4f6fb] backdrop-blur-[2px] ${cut}`}
          >
            <div
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse 72% 62% at 50% 38%, rgba(255,138,42,0.30), transparent 72%)",
              }}
              aria-hidden="true"
            />
            <div className="giant-num giant-num--light" style={{ left: "-4%", top: "-10%" }} aria-hidden="true">
              «
            </div>
            <div className="relative flex h-full flex-col items-center justify-center px-5 py-24 text-center sm:px-10">
              <p className="mono-xs ch-rise font-semibold text-accent" style={d(0)}>
                {s.clock} — {s.kicker}
              </p>
              <blockquote className="mt-6 max-w-5xl font-display text-[clamp(1.5rem,4.3vw,4.3rem)] font-bold leading-[1.06] tracking-[-0.025em]">
                <MaskedWords text={`« ${s.quote} »`} base={120} step={32} />
              </blockquote>
              <figcaption className="mt-8 ch-rise" style={d(820)}>
                <p className="font-heading text-[1rem] font-bold">{s.author}</p>
                <p className="mono-xs mt-1 text-[#c6cede]">{s.role}</p>
              </figcaption>
              <Link
                href={s.cta.href}
                className="mt-8 inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#f4f6fb] transition-colors hover:border-accent hover:text-accent"
                style={d(920)}
              >
                {s.cta.label}
              </Link>
            </div>
          </div>
        );

      case "table":
        return (
          <div
            key="table"
            {...sectionProps}
            className={`absolute inset-0 flex flex-col overflow-hidden text-[#f4f6fb] backdrop-blur-[2px] ${cut}`}
            style={DARK_BG}
          >
            <div
              className="giant-num giant-num--light giant-num--faint"
              style={{ right: "-3%", bottom: "-12%", fontSize: "clamp(6rem,14vw,13rem)" }}
              aria-hidden="true"
            >
              07
            </div>
            <div className="relative px-5 pt-32 sm:px-10 sm:pt-20 lg:px-16">
              <ChapterHead i={i} s={s} light />
              <h2 className="ch-parallax mt-6 max-w-4xl font-display text-[clamp(1.85rem,4.3vw,4.3rem)] font-extrabold leading-[0.98] tracking-[-0.03em]">
                <MaskedWords text={s.title} base={110} step={50} />
              </h2>
            </div>
            <div className="relative my-auto px-5 pb-8 sm:px-10 lg:px-16">
              {/* Mobile : le tableau défile à l'horizontale — indice de
                  scroll + fondu à droite pour le faire comprendre. */}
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
                          className={`px-3 py-4 font-mono text-[10px] font-bold uppercase tracking-[0.16em] sm:px-4 sm:text-xs ${
                            k === 3 ? "text-accent" : "text-[#a7b2c7]"
                          }`}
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
                        className="ch-rise border-b border-white/10 last:border-0"
                        style={d(320 + k * 75)}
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
                {/* Fondu latéral mobile : la suite du tableau existe. */}
                <div
                  className="pointer-events-none absolute inset-y-0 right-0 w-10 rounded-r-2xl bg-gradient-to-l from-[#0b1120]/85 to-transparent md:hidden"
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>
        );

      case "faq":
        return (
          <div
            key="faq"
            {...sectionProps}
            className={`absolute inset-0 overflow-hidden text-[#f4f6fb] backdrop-blur-[2px] ${cut}`}
            style={DARK_BG}
          >
            <div className="grid h-full grid-cols-1 lg:grid-cols-[43%_57%]">
              <div className="relative flex flex-col justify-between overflow-hidden px-5 pb-5 pt-32 sm:px-10 sm:pt-20 lg:px-12">
                <div className="relative">
                  <ChapterHead i={i} s={s} light />
                  <h2 className="mt-5 font-display text-[clamp(1.95rem,4.3vw,4.3rem)] font-extrabold leading-[0.98] tracking-[-0.03em]">
                    <MaskedWords text={s.title} base={110} step={55} />
                  </h2>
                </div>
                <span
                  className="giant-num giant-num--light giant-num--faint"
                  style={{ right: "-8%", bottom: "-20%", fontSize: "clamp(8rem,22vw,20rem)" }}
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
                      className="ch-rise border-t border-white/15 last:border-b"
                      style={d(300 + k * 90)}
                    >
                      <button
                        type="button"
                        onClick={() => setFaqOpen(open ? -1 : k)}
                        aria-expanded={open}
                        className="flex w-full items-center justify-between gap-5 py-4 text-left sm:py-5"
                      >
                        <span className="font-heading text-[clamp(0.95rem,1.45vw,1.28rem)] font-semibold leading-snug">
                          {item.q}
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
                          <p className="max-w-xl pb-5 text-sm leading-relaxed text-[#a7b2c7]">{item.a}</p>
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
          <div
            key="cta"
            {...sectionProps}
            className={`absolute inset-0 overflow-hidden bg-[#070c16]/85 text-[#f4f6fb] backdrop-blur-[2px] ${cut}`}
          >
            <div
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse 58% 55% at 50% 46%, rgba(255,179,92,0.26), transparent 72%)",
              }}
              aria-hidden="true"
            />
            <div
              className="ch-spin absolute left-1/2 top-1/2 size-[80vmin] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/8"
              aria-hidden="true"
            />
            <div
              className="absolute left-1/2 top-1/2 size-[58vmin] -translate-x-1/2 -translate-y-1/2 rounded-full border border-accent/15"
              aria-hidden="true"
            />
            <div
              className="giant-num giant-num--light giant-num--faint"
              style={{ left: "-6%", bottom: "-18%", fontSize: "clamp(6rem,16vw,14rem)" }}
              aria-hidden="true"
            >
              21:20
            </div>
            <div className="relative flex h-full flex-col items-center justify-center px-5 py-24 text-center">
              <p className="mono-xs ch-rise font-semibold text-accent" style={d(0)}>
                {s.clock} — {s.kicker}
              </p>
              <h2
                className="mt-5 max-w-5xl font-display text-[clamp(2.3rem,6.8vw,6.8rem)] font-extrabold leading-[0.92] tracking-[-0.04em] [text-wrap:balance]"
              >
                <MaskedWords text={s.title} base={120} step={65} />
              </h2>
              <p
                className="mx-auto mt-6 max-w-xl ch-rise text-[0.98rem] leading-relaxed text-[#c6cede] sm:text-[1.05rem]"
                style={d(760)}
              >
                {s.text}
              </p>
              <div className="mt-9 ch-rise" style={d(900)}>
                <Link
                  href={s.cta.href}
                  className="group inline-flex items-center gap-3 rounded-full bg-accent px-9 py-4 font-mono text-xs font-bold uppercase tracking-[0.16em] text-accent-ink transition-transform hover:-translate-y-1 sm:text-sm"
                >
                  {s.cta.label}
                  <svg
                    viewBox="0 0 20 20"
                    className="size-4 transition-transform group-hover:translate-x-1"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    aria-hidden="true"
                  >
                    <path d="M3 10h13m0 0-5-5m5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Link>
                {s.micro && <p className="mono-xs mt-4 text-[#a7b2c7]">{s.micro}</p>}
              </div>
            </div>
            <div className="absolute inset-x-0 bottom-0 border-t border-white/10 bg-black/20 py-3">
              <Marquee light />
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
            droite sur grand écran. Masquée sur le dernier chapitre :
            le kicker y affiche déjà l'heure (pas de doublon). */}
        <div
          className={`absolute left-4 top-24 z-20 text-left transition-opacity duration-700 sm:left-auto sm:right-8 sm:top-20 sm:text-right ${
            ready && !failed && chapter < SECTION_COUNT - 1 ? "opacity-100" : "opacity-0"
          }`}
        >
          <span
            ref={clockRef}
            className="font-mono text-2xl font-bold tabnums tracking-tight text-[#101a30] mix-blend-multiply"
          >
            07:40
          </span>
          <p ref={clockHintRef} className="mono-xs mt-0.5 hidden text-[#3c4a66] mix-blend-multiply sm:block">
            {CONTENT[lang].landing.clockHint}
          </p>
        </div>

        {/* Les sections : le contenu change par cut net, le bâtiment reste */}
        <div className="absolute inset-0 z-10">
          {sections.map((s, i) => renderSection(s, i))}
        </div>

        {/* Rail des chapitres */}
        <div
          className="absolute right-3 top-1/2 z-20 hidden -translate-y-1/2 flex-col items-center gap-1.5 lg:flex"
          aria-hidden="true"
        >
          {sections.map((_, k) => (
            <span
              key={k}
              className={`h-1.5 w-6 rounded-full transition-all duration-500 ${
                chapter === k
                  ? "w-9 bg-accent"
                  : "bg-white/40 mix-blend-difference"
              }`}
            />
          ))}
        </div>

        {/* Indication de scroll (hero uniquement) */}
        <div
          className={`absolute bottom-20 left-1/2 z-10 -translate-x-1/2 transition-opacity duration-500 ${
            chapter === 0 ? "opacity-100" : "opacity-0"
          }`}
          aria-hidden="true"
        >
          <div className="flex flex-col items-center gap-1.5">
            <span className="mono-xs text-muted">{CONTENT[lang].landing.scrollHint}</span>
            <svg viewBox="0 0 24 24" className="size-4 animate-bounce text-muted" fill="none" stroke="currentColor" strokeWidth="2.5">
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

        {/* Transition de chapitre : store qui se lève */}
        {wipe > 0 && (
          <div key={`wipe-${wipe}`} className="ch-wipe" aria-hidden="true">
            {Array.from({ length: 6 }).map((_, k) => (
              <span key={k} style={{ "--i": k } as CSSProperties} />
            ))}
          </div>
        )}

        {/* Fondu de fin : la scène nocturne rejoint le footer sans coupure */}
        <div
          ref={endFadeRef}
          className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-28 bg-gradient-to-b from-transparent to-base opacity-0"
          aria-hidden="true"
        />
      </div>
    </section>
  );
}
