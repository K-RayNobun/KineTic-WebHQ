"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent, type RefObject } from "react";
import { onFrame, pinProgress, scrollToY } from "@/lib/scroll-engine";
import type { MotionFeatures } from "@/lib/motion-config";

/* =====================================================================
   /MOTION — le bâtiment 3D, personnage de la page.

   Un seul canvas (Three.js, monté comme sur l'accueil) qui vit dans une
   fenêtre : encoignure de l'écran par défaut, vignette flottante
   déplaçable et redimensionnable quand le mode PiP est actif (toujours
   en mode Book, qui n'a pas de scène épinglée).

   Chaque fonctionnalité du labo se lit à chaque image :
   • building   : le plan allume l'étage qui lui correspond (coupe) ;
   • day        : le scroll fait passer la journée 07:40 → 21:20 ;
   • cutaway    : la coque passe en fantôme, l'étage ouvert se détaille ;
   • immersion  : à chaque cut, la caméra plonge vers le bâtiment ;
   • link       : survoler une carte allume son étage (motionLink),
                  cliquer un étage dans la maquette navigue vers son plan ;
   • pip        : la fenêtre devient déplaçable, double-clic = plein écran.
   ===================================================================== */

/* Étage allumé par plan (null = bâtiment fermé). */
export const CHAPTER_FLOOR: Array<number | null> = [null, 0, 1, 1, 0, 4, 2, 3, null];
/* Plan de destination quand on clique un étage dans la maquette. */
const FLOOR_CHAPTER: Record<number, number> = { 0: 1, 1: 2, 2: 6, 3: 7, 4: 5 };
/* Survol d'une carte service → étage à allumer (partagé avec la page). */
export const motionLink = { floor: null as number | null };

/* Cycle jour → nuit, 9 plans égaux (même courbe que l'accueil). */
const DAY_CURVE: Array<[number, number]> = [
  [0.0, 0.0], [0.125, 0.05], [0.25, 0.16], [0.375, 0.3], [0.5, 0.48],
  [0.625, 0.66], [0.75, 0.82], [0.875, 0.95], [1.0, 1.0],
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

/* Hauteures cumulées des étages (RDC à double hauteur), en coordonnées
   locales de la maquette — pour retrouver l'étage cliqué. */
const FLOOR_Y = [0.5, 1.64, 2.42, 3.2, 3.98, 4.76];
const floorAt = (y: number) => {
  for (let f = 0; f < 5; f++) if (y >= FLOOR_Y[f] && y < FLOOR_Y[f + 1]) return f;
  return null;
};

type Props = {
  trackRef: RefObject<HTMLElement | null>;
  chapter: number;
  book: boolean;
  features: MotionFeatures;
};

export function MotionBuilding({ trackRef, chapter, book, features }: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const latest = useRef({ chapter, book, features });
  latest.current = { chapter, book, features };

  const isPip = features.pip || book;
  const [expanded, setExpanded] = useState(false);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const [size, setSize] = useState({ w: 340, h: 240 });
  const drag = useRef<{ sx: number; sy: number; ox: number; oy: number; ow: number; oh: number; mode: "move" | "resize" } | null>(null);

  /* ---------- Scène ---------- */
  useEffect(() => {
    let disposed = false;
    let cleanup: (() => void) | undefined;
    const mount = mountRef.current;
    if (!mount) return;

    Promise.all([
      import("three"),
      import("three/examples/jsm/environments/RoomEnvironment.js"),
      import("@/lib/building"),
    ])
      .then(([THREE, { RoomEnvironment }, { createMaquette }]) => {
        if (disposed || !mountRef.current) return;
        const host = mountRef.current;

        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
        renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.02;
        renderer.shadowMap.enabled = true;
        host.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(27, 1, 0.1, 120);
        const pmrem = new THREE.PMREMGenerator(renderer);
        scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

        const maquette = createMaquette({ cutaway: null });
        maquette.group.rotation.y = -Math.PI / 4;
        maquette.group.scale.setScalar(0.9);
        scene.add(maquette.group);

        /* Boîte invisible autour de la tour : cible de raycast pour
           « cliquer un étage » (lien UI ↔ bâtiment). */
        const pick = new THREE.Mesh(
          new THREE.BoxGeometry(3.7, FLOOR_Y[5] - FLOOR_Y[0] + 0.2, 3.7),
          new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
        );
        pick.position.y = (FLOOR_Y[0] + FLOOR_Y[5]) / 2;
        maquette.group.add(pick);

        const fit = () => {
          const w = host.clientWidth || 320;
          const h = host.clientHeight || 220;
          renderer.setSize(w, h);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
        };
        fit();
        const ro = new ResizeObserver(fit);
        ro.observe(host);

        /* Clic sur un étage → naviguer vers son plan. */
        const ray = new THREE.Raycaster();
        const ndc = new THREE.Vector2();
        const onClick = (e: MouseEvent) => {
          if (!latest.current.features.link) return;
          const r = renderer.domElement.getBoundingClientRect();
          ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
          ray.setFromCamera(ndc, camera);
          const hit = ray.intersectObject(pick, false)[0];
          if (!hit) return;
          const local = maquette.group.worldToLocal(hit.point.clone());
          const floor = floorAt(local.y);
          if (floor == null) return;
          const target = FLOOR_CHAPTER[floor];
          const track = trackRef.current;
          if (latest.current.book) {
            document.querySelector(`#motion [data-chapter="${target}"]`)?.scrollIntoView({ behavior: "smooth" });
          } else if (track) {
            const max = track.offsetHeight - window.innerHeight;
            scrollToY(((target + 0.3) / 9) * max);
          }
        };
        renderer.domElement.addEventListener("click", onClick);

        /* ---------- Boucle ---------- */
        const clock = new THREE.Timer();
        let az = -0.42;
        let rad = 15.5;
        let dive = 0;
        let lastChapter = -1;
        let lastFloor: number | null = -1;
        let lastGhost = -1;

        const unsub = onFrame(() => {
          clock.update();
          const { chapter: ch, book: bk, features: f } = latest.current;

          /* Progression : section épinglée, ou page entière en Book. */
          let p = 0.3;
          const track = trackRef.current;
          if (bk) {
            const max = document.documentElement.scrollHeight - window.innerHeight;
            p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0.3;
          } else if (track) {
            p = pinProgress(track).p;
          }

          if (ch !== lastChapter) {
            if (lastChapter !== -1 && f.immersion && !reduced) dive = 1;
            lastChapter = ch;
          }
          dive *= 0.95;

          /* Étage allumé : celui du plan, ou celui de la carte survolée. */
          const floor = motionLink.floor ?? (f.building || f.cutaway ? CHAPTER_FLOOR[ch] : null);
          if (floor !== lastFloor) {
            maquette.setCutaway(floor);
            lastFloor = floor;
          }
          const ghost = f.cutaway && floor != null ? 0.6 : 1;
          if (ghost !== lastGhost) {
            maquette.setGhost(ghost);
            lastGhost = ghost;
          }

          const dayT = f.day ? dayCurve(p) : 0.3;
          const anim = reduced ? 0 : 1;
          const t = clock.getElapsed();
          az += (-0.42 + p * 0.6 + Math.sin(t * 0.12) * 0.05 * anim - az) * 0.04;
          const radTarget = 15.5 - dive * 5.5 - (f.cutaway ? 1.2 : 0);
          rad += (radTarget - rad) * 0.06;
          camera.position.set(Math.sin(az) * rad, 1.9 + Math.sin(0.46) * rad, Math.cos(az) * rad);
          camera.lookAt(0, 1.9, 0);

          maquette.update(t, dayT);
          scene.background = maquette.sky;
          renderer.render(scene, camera);
        });

        cleanup = () => {
          unsub();
          ro.disconnect();
          renderer.domElement.removeEventListener("click", onClick);
          renderer.dispose();
          pmrem.dispose();
          maquette.dispose();
          renderer.domElement.remove();
        };
      })
      .catch(() => {
        /* WebGL indisponible : la fenêtre reste vide, la page marche. */
      });

    return () => {
      disposed = true;
      cleanup?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------- Fenêtre : déplacement et redimensionnement ---------- */
  const onPointerDown = (mode: "move" | "resize") => (e: RPointerEvent<HTMLDivElement>) => {
    if (!isPip) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = {
      sx: e.clientX,
      sy: e.clientY,
      ox: pos?.x ?? window.innerWidth - size.w - 16,
      oy: pos?.y ?? window.innerHeight - size.h - 80,
      ow: size.w,
      oh: size.h,
      mode,
    };
  };
  const onPointerMove = (e: RPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    if (d.mode === "move") {
      const x = Math.min(window.innerWidth - 80, Math.max(0, d.ox + e.clientX - d.sx));
      const y = Math.min(window.innerHeight - 60, Math.max(0, d.oy + e.clientY - d.sy));
      setPos({ x, y });
    } else {
      setSize({
        w: Math.min(window.innerWidth - 40, Math.max(220, d.ow + e.clientX - d.sx)),
        h: Math.min(window.innerHeight - 40, Math.max(160, d.oh + e.clientY - d.sy)),
      });
    }
  };
  const onPointerUp = () => {
    drag.current = null;
  };

  /* Style de la fenêtre selon le mode. */
  let style: CSSProperties = {};
  let frameClass = "absolute right-6 bottom-12 w-[min(34vw,420px)] h-[min(32vh,300px)]";
  if (isPip) {
    if (expanded) {
      style = { left: "15vw", top: "15vh", width: "70vw", height: "70vh" };
    } else if (pos) {
      style = { left: pos.x, top: pos.y, width: size.w, height: size.h };
    } else {
      frameClass = "fixed right-4 bottom-20";
      style = { width: size.w, height: size.h };
    }
  }
  const interactive = features.link || isPip;

  return (
    <div
      ref={boxRef}
      className={`${isPip ? "fixed z-40" : "absolute z-20"} ${frameClass} overflow-hidden rounded-2xl border shadow-2xl shadow-black/30 ${
        isPip ? "border-white/20 bg-[#0b1120]" : "border-white/10 bg-[#0b1120]/70 backdrop-blur-sm"
      }`}
      style={style}
      aria-label="Maquette 3D du siège KIND"
    >
      {/* Barre de titre : déplacer, agrandir */}
      <div
        className={`flex h-8 items-center justify-between border-b border-white/10 bg-black/35 px-3 ${
          isPip ? "cursor-move touch-none select-none" : "cursor-default"
        }`}
        onPointerDown={isPip ? onPointerDown("move") : undefined}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onDoubleClick={isPip ? () => setExpanded((v) => !v) : undefined}
      >
        <p className="mono-xs truncate text-white/60">KIND · siège — maquette</p>
        {isPip && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-label={expanded ? "Réduire la fenêtre" : "Agrandir la fenêtre"}
            className="ml-2 shrink-0 text-white/55 transition-colors hover:text-accent"
          >
            <svg viewBox="0 0 20 20" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              {expanded ? (
                <path d="M7 3v4H3m10 10v-4h4" strokeLinecap="round" />
              ) : (
                <path d="M3 7V3h4m10 10v4h-4" strokeLinecap="round" />
              )}
            </svg>
          </button>
        )}
      </div>
      <div
        ref={mountRef}
        className={`h-[calc(100%-2rem)] w-full ${interactive ? "cursor-pointer" : "pointer-events-none"}`}
      />
      {isPip && !expanded && (
        <div
          onPointerDown={onPointerDown("resize")}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          className="absolute bottom-0 right-0 h-4 w-4 cursor-nwse-resize touch-none"
          aria-hidden="true"
        >
          <svg viewBox="0 0 16 16" className="size-3 text-white/40">
            <path d="M14 14 6 6m8 8V9m0 5H9" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          </svg>
        </div>
      )}
    </div>
  );
}
