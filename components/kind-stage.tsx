"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { onFrame, pinProgress } from "@/lib/scroll-engine";
import { usePrefs } from "@/lib/prefs";
import { CONTENT } from "@/lib/content";

/* =====================================================================
   KIND — LE SIÈGE, la scène épinglée de la page d'accueil.

   Le bâtiment 3D ne quitte jamais l'écran :
   • pendant le hero, il se tient à droite (moitié texte / moitié
     maquette), en pleine opacité ;
   • une fois la portion de scroll du hero consommée, il glisse vers
     le centre du fond et devient plus transparent — et y reste
     jusqu'au bout de la page ;
   • pendant ce temps, le scroll fait passer la journée (07:40 →
     21:20) : le soleil traverse, la lumière vire du matin doré à la
     nuit bleue, les intérieurs s'allument ;
   • le contenu, lui, change par chapitres — titres, messages et
     boutons — comme une séquence de motion design. Le site ne
     défile pas : c'est l'écran qui change.
   ===================================================================== */

/** Courbe jour→nuit avec paliers : chaque chapitre garde sa lumière. */
const DAY_CURVE: Array<[number, number]> = [
  [0.0, 0.0],
  [0.16, 0.05],
  [0.38, 0.3],
  [0.52, 0.32],
  [0.68, 0.58],
  [0.8, 0.6],
  [0.93, 1.0],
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

/** Bornes des chapitres — le hero garde ~20 % du scroll. */
const CHAPTER_BOUNDS = [0, 0.19, 0.38, 0.57, 0.74, 0.88, 1];

/** Heure affichée au début de chaque chapitre — l'horloge du HUD
    avance par tranches de chapitre : elle tombe toujours juste sur
    l'heure du kicker, puis glisse jusqu'au suivant. */
const CHAPTER_TIMES = [7 + 40 / 60, 10 + 50 / 60, 13 + 20 / 60, 16 + 30 / 60, 19, 21 + 20 / 60];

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
  const chapters = CONTENT[lang].landing.chapters;
  const trackRef = useRef<HTMLElement>(null);
  const clockRef = useRef<HTMLSpanElement>(null);
  const clockHintRef = useRef<HTMLParagraphElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const [chapter, setChapter] = useState(0);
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
          const w = mount.clientWidth || width;
          const h = mount.clientHeight || height;
          renderer.setSize(w, h);
          camera.aspect = w / h;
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
        let lastClockText = "";
        let lastClockLight: boolean | null = null;
        let firstFrame = true;

        const unsub = onFrame(() => {
          const { p, rect, vh } = pinProgress(track);
          if (rect.bottom < 0 || rect.top > vh) return;

          const progress = reduced ? 0.32 : Math.min(1, Math.max(0, p));
          dayT = dayCurve(progress);

          // Horloge + rail (DOM direct, sans re-render)
          const label = clockLabel(progress);
          if (label !== lastClockText && clockRef.current) {
            clockRef.current.textContent = label;
            lastClockText = label;
          }
          // L'horloge passe en clair dès que le ciel s'assombrit.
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
          if (fillRef.current) {
            fillRef.current.style.transform = `scaleY(${progress})`;
          }
          const idx = chapterIndex(progress);
          setChapter((prev) => (prev === idx ? prev : idx));

          const small = (mount.clientWidth || 800) < 768;

          /* Le bâtiment : à droite pendant le hero, puis au centre
             du fond — et il y reste, quel que soit le scroll. Sa coque
             devient translucide (les intérieurs chauds restent allumés :
             effet lanterne) pendant que le ciel reste plein. */
          const heroShare = 0.19;
          const toCenter = Math.min(1, Math.max(0, (progress - heroShare) / 0.14));
          const xTarget = (small ? 0.55 : 2.2) * (1 - toCenter);
          maqX += (xTarget - maqX) * (reduced ? 1 : 0.06);
          maq.position.x = maqX;
          maquette.setGhost(1 - 0.45 * toCenter);

          /* Caméra : lente orbite, le soleil passe au fil de la
             journée. Le bâtiment, lui, ne bouge plus. */
          const azTarget = -0.42 + progress * 0.75 + (reduced ? 0 : cx * 0.06);
          const elevTarget = (small ? 0.55 : 0.52) - progress * 0.05 - (reduced ? 0 : cy * 0.04);
          const radTarget = (small ? 19.5 : 16.2) + progress * 1.0;
          az += (azTarget - az) * 0.05;
          elev += (elevTarget - elev) * 0.05;
          rad += (radTarget - rad) * 0.05;
          if (!reduced) {
            cx += (tx - cx) * 0.04;
            cy += (ty - cy) * 0.04;
          }
          const focusY = small ? 2.2 : 1.95;
          /* Sur mobile, la caméra suit le bâtiment : la tour reste
             entière et centrée, seuls sol et arbres débordent (effet
             maquette). Sur grand écran, l'orbite reste centrée sur
             l'écran : le bâtiment se tient à droite pendant le hero. */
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

  /* Texte sombre le jour, clair à partir du soir. */
  const isNight = (i: number) => i >= 4;

  return (
    <section id="journee" ref={trackRef} className="relative h-[680vh]" data-ready={ready ? "1" : "0"}>
      <div data-stage className="sticky top-0 h-screen overflow-hidden bg-[#b8cfe9]">
        {/* Dégradé de secours si WebGL échoue : la journée reste racontée */}
        <div
          className={`absolute inset-0 bg-gradient-to-b from-[#c3d6ec] via-[#e8cdb0] to-[#1a2138] transition-opacity duration-700 ${ready && !failed ? "opacity-0" : "opacity-100"}`}
          aria-hidden="true"
        />
        <div data-canvas className="absolute inset-0" aria-hidden="true" />

        {/* L'horloge de la journée — à gauche sur mobile (le bâtiment
            occupe la droite), en haut à droite sur grand écran */}
        <div className={`absolute left-4 top-20 z-20 text-left transition-opacity duration-700 sm:left-auto sm:right-8 sm:text-right ${ready || failed ? "opacity-100" : "opacity-0"}`}>
          <span ref={clockRef} className="font-mono text-2xl font-bold tabular-nums tracking-tight text-[#101a30] mix-blend-multiply">
            07:40
          </span>
          <p ref={clockHintRef} className="mono-xs mt-0.5 text-[#3c4a66] mix-blend-multiply">
            {CONTENT[lang].landing.clockHint}
          </p>
        </div>

        {/* Rail de progression de la journée */}
        <div className="absolute left-4 top-1/2 z-20 h-28 w-1 -translate-y-1/2 overflow-hidden rounded-full bg-[#101a30]/15 sm:left-auto sm:right-8 sm:h-36" aria-hidden="true">
          <div ref={fillRef} className="h-full w-full origin-top scale-y-0 rounded-full bg-[#101a30]/60" />
        </div>

        {/* Les chapitres : le contenu change, le bâtiment reste */}
        <div className="pointer-events-none absolute inset-0 z-10">
          {chapters.map((c, i) => (
            <div
              key={c.clock}
              className={`absolute inset-x-0 bottom-0 pb-20 pt-28 transition-all duration-700 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 sm:pb-0 sm:left-10 lg:left-20 ${
                i === 0
                  ? "sm:max-w-xl lg:max-w-2xl" /* hero : moitié gauche */
                  : "sm:max-w-md lg:max-w-lg" /* suite : panneau à gauche */
              } ${
                chapter === i
                  ? "translate-y-0 opacity-100"
                  : "pointer-events-none translate-y-6 opacity-0"
              }`}
            >
              {/* Voile de lisibilité : clair le jour, nuit profonde le soir */}
              <div
                className={`absolute -inset-x-6 -inset-y-6 rounded-3xl bg-gradient-to-r ${
                  isNight(i)
                    ? "from-[#0c1226]/95 via-[#0c1226]/75 to-transparent"
                    : "from-[#eef1f6]/88 via-[#eef1f6]/55 to-transparent"
                } -z-10 backdrop-blur-[2px]`}
                aria-hidden="true"
              />
              <div className="px-5 sm:px-0">
                <p
                  className={`mono-xs font-semibold ${isNight(i) ? "text-[#ffb35c]" : "text-[#b34a10]"}`}
                >
                  {c.clock} — {c.kicker}
                </p>
                <h2
                  className={`mt-3 font-display text-3xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl ${
                    isNight(i) ? "text-[#f4f6fb]" : "text-[#0d1526]"
                  }`}
                >
                  {c.title}
                </h2>
                <p className={`mt-4 max-w-md leading-relaxed ${isNight(i) ? "text-[#c6cede]" : "text-[#33415e]"}`}>
                  {c.text}
                </p>

                {c.bullets && (
                  <ul className={`mt-4 max-w-md space-y-2 text-sm ${isNight(i) ? "text-[#c6cede]" : "text-[#33415e]"}`}>
                    {c.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2.5">
                        <svg viewBox="0 0 20 20" className={`mt-0.5 size-4 shrink-0 ${isNight(i) ? "text-[#ffb35c]" : "text-[#b34a10]"}`} fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
                          <path d="M4 10.5 8 14.5 16 5.5" />
                        </svg>
                        {b}
                      </li>
                    ))}
                  </ul>
                )}

                <div className={`mt-6 transition-opacity ${chapter === i ? "opacity-100" : "opacity-0"}`}>
                  <Link
                    href={c.cta.href}
                    className={`pointer-events-auto inline-flex items-center gap-2 rounded-full px-7 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.12em] transition-transform hover:-translate-y-0.5 ${
                      isNight(i)
                        ? "bg-[#ffb35c] text-[#1c1206]"
                        : "bg-[#0d1526] text-white"
                    }`}
                  >
                    {c.cta.label}
                  </Link>
                  {c.micro && (
                    <p className={`mono-xs mt-2.5 ${isNight(i) ? "text-[#c6cede]" : "text-[#5b6577]"}`}>
                      {c.micro}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Indication de scroll (hero uniquement) */}
        <div
          className={`absolute bottom-8 left-1/2 z-10 -translate-x-1/2 transition-opacity duration-500 ${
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
      </div>
    </section>
  );
}
