"use client";

import { useEffect, useRef, useState } from "react";

/* =====================================================================
   VUE D'ÉTAGE — le département seul, en maquette monumentale.

   Conformément à la référence (coupe dense) et à la demande : l'étage
   est montré EN GRAND, au point de déborder du cadre — la dalle et la
   terrasse en porte-à-faux sont rognées par les bords de l'écran, on
   devine que le plan continue. Chaque étage a son angle de vue.
   La caméra l'oriente doucement à la souris (écouté au niveau de la
   fenêtre : les textes posés par-dessus ne gênent pas).
   ===================================================================== */

/* Un angle de vue différent par étage : chaque département a « sa »
   maquette, comme photographiée d'un autre côté de l'atelier. */
const FLOOR_YAW: Record<number, number> = {
  1: -Math.PI / 4 - 0.1,
  2: -Math.PI / 4 - 0.62,
  3: -Math.PI / 4 - 1.18,
};

export function DepartmentCanvas({
  floor,
  className = "",
  label,
}: {
  /** Étage exposé : 1 = création, 2 = contenu, 3 = community. */
  floor: number;
  className?: string;
  /** Étiquette flottante de l'étage, ex. « 1er étage — Création ». */
  label?: string;
}) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let disposed = false;
    let cleanup: (() => void) | undefined;

    Promise.all([
      import("three"),
      import("three/examples/jsm/environments/RoomEnvironment.js"),
      import("@/lib/building"),
    ])
      .then(([THREE, { RoomEnvironment }, { createFloorStage }]) => {
        if (disposed || !mountRef.current) return;

        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const width = mount.clientWidth || 600;
        const height = mount.clientHeight || 600;

        /* Fond transparent : c'est la page qui fournit le décor. */
        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setSize(width, height);
        renderer.setClearColor(0x000000, 0);
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.04;
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        mount.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(30, width / height, 0.1, 60);

        const pmrem = new THREE.PMREMGenerator(renderer);
        scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

        const stage = createFloorStage(floor);
        stage.group.rotation.y = FLOOR_YAW[floor] ?? -Math.PI / 4;
        scene.add(stage.group);

        /* Parallaxe douce à la souris — écoutée au niveau de la
           fenêtre : le texte posé sur la maquette ne bloque pas. */
        let tx = 0;
        let ty = 0;
        let cx = 0;
        let cy = 0;
        const onPointer = (e: PointerEvent) => {
          const rect = mount.getBoundingClientRect();
          tx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
          ty = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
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

        const clock = new THREE.Clock();
        const yaw0 = FLOOR_YAW[floor] ?? -Math.PI / 4;
        let az = yaw0;
        let firstFrame = true;

        const loop = () => {
          raf = requestAnimationFrame(loop);
          const rect = mount.getBoundingClientRect();
          if (rect.bottom < 0 || rect.top > window.innerHeight) return;

          const t = clock.getElapsedTime();
          if (!reduced) {
            cx += (tx - cx) * 0.05;
            cy += (ty - cy) * 0.05;
          }
          /* Le cadrage « déborde » : la dalle + la terrasse en
             porte-à-faux sont plus larges que le cadre — on rogne
             les rives, l'étage n'est jamais montré en entier.
             Sur mobile (portrait), on recule assez pour lire le
             plan, mais les rives restent hors champ. */
          const halfTan = Math.tan((30 / 2) * (Math.PI / 180));
          const extent = 6.7; // envergure dalle + terrasse tournées
          const radW = (extent * 0.88) / (2 * halfTan * camera.aspect);
          let rad = Math.max(radW, 3.4 / (2 * halfTan));
          rad = Math.min(rad, 6.9);
          if (camera.aspect < 0.95) rad = Math.max(rad, 9.2);

          const drift = reduced ? 0 : Math.sin(t * 0.09) * 0.12;
          const azTarget = yaw0 + drift + cx * 0.16;
          az += (azTarget - az) * 0.055;
          const elev = 0.44 - cy * 0.06;
          camera.position.set(
            Math.sin(az) * rad,
            0.28 + Math.sin(elev) * rad,
            Math.cos(az) * rad
          );
          /* Visée décentrée : le plan respire, la terrasse
             mord sur le bord droit. */
          camera.lookAt(0.42, 0.52, 0.08);

          stage.update(t);
          renderer.render(scene, camera);

          if (firstFrame) {
            firstFrame = false;
            setReady(true);
          }
        };
        let raf = requestAnimationFrame(loop);

        cleanup = () => {
          cancelAnimationFrame(raf);
          window.removeEventListener("resize", onResize);
          window.removeEventListener("pointermove", onPointer);
          stage.dispose();
          pmrem.dispose();
          renderer.dispose();
          if (renderer.domElement.parentNode === mount) {
            mount.removeChild(renderer.domElement);
          }
        };
      })
      .catch(() => {
        /* WebGL indisponible : le repli décoratif reste derrière */
      });

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, [floor]);

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {/* Repli CSS : la silhouette d'une dalle en perspective */}
      <div
        className={`absolute inset-0 transition-opacity duration-700 ${ready ? "opacity-0" : "opacity-100"}`}
        aria-hidden="true"
      >
        <div className="absolute left-1/2 top-1/2 h-[42%] w-[62%] -translate-x-1/2 -translate-y-1/2 rotate-[8deg] skew-y-[-6deg] rounded-md border border-line bg-surface shadow-[0_30px_60px_-30px_rgba(13,21,38,0.35)]" />
      </div>
      <div ref={mountRef} className="absolute inset-0" aria-hidden="true" />
      {label && (
        <p className="mono-xs absolute bottom-4 left-5 z-10 rounded-full border border-line/70 bg-surface/85 px-3.5 py-1.5 text-fog backdrop-blur-sm">
          {label}
        </p>
      )}
    </div>
  );
}
