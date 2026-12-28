"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { onFrame, pinProgress } from "@/lib/scroll-engine";

/* =====================================================================
   LE SIÈGE DIGITAL — hero épinglé de la page d'accueil.

   La maquette 3D du bâtiment reste fixe à l'écran pendant que le
   scroll fait passer la journée : soleil qui traverse le ciel,
   lumière qui vire du matin doré au bleu profond de la nuit, et
   intérieurs qui s'allument. Le contenu, lui, change par chapitres —
   titre, messages et boutons — comme une séquence de motion design.
   ===================================================================== */

type Chapter = {
  clock: string;
  kicker: string;
  title: string;
  text: string;
  cta: { label: string; href: string };
  dark: boolean; // texte sombre (jour) ou clair (nuit)
};

const CHAPTERS: Chapter[] = [
  {
    clock: "07:40",
    kicker: "Le matin, la ville s'éveille",
    title: "Le siège digital de votre entreprise",
    text: "KINETIC conçoit, construit et fait vivre le bâtiment digital de votre activité : site web, contenus, réseaux. Le chantier ouvre, vos clients arrivent.",
    cta: { label: "Vivre la journée", href: "#journee" },
    dark: true,
  },
  {
    clock: "12:15",
    kicker: "À midi, tout est en marche",
    title: "Chaque étage a son métier",
    text: "Un étage construit les sites, un autre produit les contenus, un troisième anime vos réseaux. Une seule équipe, un seul interlocuteur, un bâtiment complet.",
    cta: { label: "Visiter les départements", href: "/services" },
    dark: true,
  },
  {
    clock: "17:40",
    kicker: "Fin de journée, résultats au tableau",
    title: "Des maquettes qui fonctionnent vraiment",
    text: "Boutiques avec paniers et commandes, portfolios avec devis en direct, cliniques avec rendez-vous. Six maquettes complètes à visiter, toutes en 100 % front-end.",
    cta: { label: "Visiter les maquettes", href: "/portfolio" },
    dark: true,
  },
  {
    clock: "21:20",
    kicker: "La nuit, tout reste allumé",
    title: "Votre vitrine ne dort jamais",
    text: "Pendant que la ville s'éteint, votre siège digital continue de recevoir : devis, réservations et messages, prêts pour le lendemain matin.",
    cta: { label: "Allumer la vôtre", href: "/contact" },
    dark: false,
  },
];

/** Jour de 07:40 à 21:20 — la journée défile avec le scroll. */
const START_H = 7 + 40 / 60;
const END_H = 21 + 20 / 60;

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

function chapterIndex(p: number): number {
  if (p < 0.22) return 0;
  if (p < 0.47) return 1;
  if (p < 0.72) return 2;
  return 3;
}

function clockLabel(p: number): string {
  const h = START_H + (END_H - START_H) * p;
  const hh = Math.floor(h);
  const mm = Math.floor((h - hh) * 60);
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

export function HomeEnterprise() {
  const trackRef = useRef<HTMLElement>(null);
  const clockRef = useRef<HTMLSpanElement>(null);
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

        /* ---------- Scène & caméra ---------- */
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 120);

        const pmrem = new THREE.PMREMGenerator(renderer);
        const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        scene.environment = envTex;

        /* ---------- La maquette ---------- */
        const maquette = createMaquette({ cutaway: null });
        // Le coin de la tour fait face à la caméra, comme sur la maquette de référence.
        maquette.group.rotation.y = -Math.PI / 4;
        scene.add(maquette.group);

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

        /* ---------- Boucle : scroll → journée ---------- */
        const clock = new THREE.Clock();
        let dayT = 0;
        let az = -0.42;
        let rad = 11.2;
        let elev = 0.44;
        let lastClockText = "";
        let firstFrame = true;

        const unsub = onFrame(() => {
          const { p, rect, vh } = pinProgress(track);
          if (rect.bottom < 0 || rect.top > vh) return;

          const progress = Math.min(1, Math.max(0, p));
          dayT = dayCurve(progress);

          // L'horloge et le rail suivent le scroll (DOM direct, sans re-render)
          const label = clockLabel(progress);
          if (label !== lastClockText && clockRef.current) {
            clockRef.current.textContent = label;
            lastClockText = label;
          }
          if (fillRef.current) {
            fillRef.current.style.transform = `scaleY(${progress})`;
          }
          const idx = chapterIndex(progress);
          setChapter((prev) => (prev === idx ? prev : idx));

          /* Caméra : lente orbite autour du bâtiment pendant que le
             soleil passe. Le bâtiment, lui, ne bouge pas. */
          const small = (mount.clientWidth || 800) < 640;
          const azTarget = -0.42 + progress * 0.75 + (reduced ? 0 : cx * 0.06);
          const elevTarget = (small ? 0.66 : 0.62) - progress * 0.05 - (reduced ? 0 : cy * 0.04);
          const radTarget = (small ? 15.6 : 13.6) + progress * 1.1;
          az += (azTarget - az) * 0.05;
          elev += (elevTarget - elev) * 0.05;
          rad += (radTarget - rad) * 0.05;
          if (!reduced) {
            cx += (tx - cx) * 0.04;
            cy += (ty - cy) * 0.04;
          }
          const focusY = small ? 1.5 : 1.75;
          camera.position.set(
            Math.sin(az) * rad,
            focusY + Math.sin(elev) * rad,
            Math.cos(az) * rad
          );
          camera.lookAt(0, focusY, 0);

          maquette.update(clock.getElapsedTime(), dayT);
          scene.background = maquette.sky;
          renderer.render(scene, camera);

          if (firstFrame) {
            firstFrame = false;
            setReady(true);
          }
        });

        cleanup = () => {
          unsub();
          cancelAnimationFrame(0);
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

  return (
    <section id="journee" ref={trackRef} className="relative h-[560vh]" data-ready={ready ? "1" : "0"}>
      <div className="sticky top-0 h-screen overflow-hidden bg-[#b8cfe9]">
        {/* Dégradé de secours si WebGL échoue : la journée reste racontée */}
        <div
          className={`absolute inset-0 bg-gradient-to-b from-[#c3d6ec] via-[#e8cdb0] to-[#1a2138] transition-opacity duration-700 ${ready && !failed ? "opacity-0" : "opacity-100"}`}
          aria-hidden="true"
        />
        <div data-canvas className="absolute inset-0" aria-hidden="true" />

        {/* L'horloge de la journée */}
        <div className={`absolute right-4 top-20 z-20 text-right transition-opacity duration-700 sm:right-8 ${ready || failed ? "opacity-100" : "opacity-0"}`}>
          <span ref={clockRef} className="font-mono text-2xl font-bold tabular-nums tracking-tight text-[#101a30]">
            07:40
          </span>
          <p className="mono-xs mt-0.5 text-[#3c4a66]">Douala — jour de travail</p>
        </div>

        {/* Rail de progression de la journée */}
        <div className="absolute right-4 top-1/2 z-20 h-36 w-1 -translate-y-1/2 overflow-hidden rounded-full bg-[#101a30]/15 sm:right-8" aria-hidden="true">
          <div ref={fillRef} className="h-full w-full origin-top scale-y-0 rounded-full bg-[#101a30]/60" />
        </div>

        {/* Les chapitres : le contenu change, le bâtiment reste */}
        <div className="pointer-events-none absolute inset-0 z-10">
          {CHAPTERS.map((c, i) => (
            <div
              key={c.clock}
              className={`absolute inset-x-0 bottom-0 pb-24 pt-32 transition-all duration-700 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 sm:pb-0 sm:left-10 sm:max-w-md lg:left-20 ${
                chapter === i
                  ? "translate-y-0 opacity-100"
                  : "pointer-events-none translate-y-6 opacity-0"
              }`}
            >
              {/* Voile de lisibilité : clair le jour, nuit profonde le soir */}
              <div
                className={`absolute -inset-x-6 -inset-y-6 rounded-3xl bg-gradient-to-r ${
                  c.dark
                    ? "from-[#eef1f6]/85 via-[#eef1f6]/55 to-transparent"
                    : "from-[#0c1226]/88 via-[#0c1226]/55 to-transparent"
                } -z-10 backdrop-blur-[2px]`}
                aria-hidden="true"
              />
              <div className="px-5 sm:px-0">
                <p
                  className={`mono-xs font-semibold ${
                    c.dark ? "text-[#b34a10]" : "text-[#ffb35c]"
                  }`}
                >
                  {c.clock} — {c.kicker}
                </p>
                <h2
                  className={`mt-3 font-display text-3xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl ${
                    c.dark ? "text-[#0d1526]" : "text-[#f4f6fb]"
                  }`}
                >
                  {c.title}
                </h2>
                <p className={`mt-4 max-w-md leading-relaxed ${c.dark ? "text-[#33415e]" : "text-[#c6cede]"}`}>
                  {c.text}
                </p>
                <div className={`mt-6 transition-opacity ${chapter === i ? "opacity-100" : "opacity-0"}`}>
                  <Link
                    href={c.cta.href}
                    className={`pointer-events-auto inline-flex items-center gap-2 rounded-full px-7 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.12em] transition-transform hover:-translate-y-0.5 ${
                      c.dark
                        ? "bg-[#0d1526] text-white"
                        : "bg-[#ffb35c] text-[#1c1206]"
                    }`}
                  >
                    {c.cta.label}
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Indication de scroll (chapitre 1 uniquement) */}
        <div
          className={`absolute bottom-6 left-1/2 z-10 -translate-x-1/2 transition-opacity duration-500 ${
            chapter === 0 ? "opacity-100" : "opacity-0"
          }`}
          aria-hidden="true"
        >
          <div className="flex flex-col items-center gap-1.5">
            <span className="mono-xs text-[#33415e]">Faites défiler la journée</span>
            <svg viewBox="0 0 24 24" className="size-4 animate-bounce text-[#33415e]" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M12 5v14m0 0 6-6m-6 6-6-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
