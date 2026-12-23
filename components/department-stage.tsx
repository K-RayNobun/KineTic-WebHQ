"use client";

import { useEffect, useRef, useState } from "react";

/* =====================================================================
   VUE ÉCORCHÉE — la maquette ouverte sur un département.

   Même bâtiment que le hero, mais la toiture s'efface, le verre de
   l'étage actif devient limpide et les collaborateurs apparaissent au
   travail. Le reste du bâtiment devient fantôme pour délimiter la
   section. Lumière fixe de fin d'après-midi ; la caméra tourne
   lentement autour de la maquette.
   ===================================================================== */

export function DepartmentCanvas({
  floor,
  className = "",
  dayT = 0.55,
  label,
}: {
  /** Étage exposé : 0 = hall, 1 = création, 2 = contenu, 3 = community, 4 = direction. null = bâtiment fermé. */
  floor: number | null;
  className?: string;
  /** Moment de la journée (0 = matin, 1 = nuit). Défaut : après-midi dorée. */
  dayT?: number;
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
      .then(([THREE, { RoomEnvironment }, { createMaquette }]) => {
        if (disposed || !mountRef.current) return;

        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const width = mount.clientWidth || 600;
        const height = mount.clientHeight || 600;

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setSize(width, height);
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.02;
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        mount.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(30, width / height, 0.1, 120);

        const pmrem = new THREE.PMREMGenerator(renderer);
        scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

        const maquette = createMaquette({ cutaway: floor });
        maquette.group.rotation.y = -Math.PI / 4;
        scene.add(maquette.group);

        /* Parallaxe douce à la souris */
        let tx = 0;
        let ty = 0;
        let cx = 0;
        let cy = 0;
        const onPointer = (e: PointerEvent) => {
          const rect = mount.getBoundingClientRect();
          tx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
          ty = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        };
        if (!reduced) mount.addEventListener("pointermove", onPointer, { passive: true });

        const onResize = () => {
          const w = mount.clientWidth || width;
          const h = mount.clientHeight || height;
          renderer.setSize(w, h);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
        };
        window.addEventListener("resize", onResize);

        /* La caméra tourne lentement autour de la maquette */
        const clock = new THREE.Clock();
        let az = -0.42;
        let firstFrame = true;

        const loop = () => {
          raf = requestAnimationFrame(loop);
          const rect = mount.getBoundingClientRect();
          if (rect.bottom < 0 || rect.top > window.innerHeight) return;

          const t = clock.getElapsedTime();
          const small = (mount.clientWidth || 800) < 640;
          const drift = reduced ? 0 : Math.sin(t * 0.11) * 0.22;
          const azTarget = -0.42 + drift + (reduced ? 0 : cx * 0.05);
          az += (azTarget - az) * 0.04;
          if (!reduced) {
            cx += (tx - cx) * 0.04;
            cy += (ty - cy) * 0.04;
          }
          // Vue écorchée : on regarde un peu plus depuis le dessus,
          // cadré sur l'étage exposé (hauteurs réelles du bâtiment)
          const FLOOR_FOCUS = [1.05, 2.0, 2.78, 3.56, 4.34];
          const focusY = floor == null ? 1.9 : (FLOOR_FOCUS[floor] ?? 2.0);
          const elev = (floor == null ? 0.44 : 0.55) - cy * 0.03;
          const rad = small ? 13.5 : floor == null ? 12.6 : 10.8;
          camera.position.set(Math.sin(az) * rad, focusY + Math.sin(elev) * rad, Math.cos(az) * rad);
          camera.lookAt(0, focusY, 0);

          maquette.update(t, dayT);
          scene.background = maquette.sky;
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
          mount.removeEventListener("pointermove", onPointer);
          maquette.dispose();
          pmrem.dispose();
          renderer.dispose();
          if (renderer.domElement.parentNode === mount) {
            mount.removeChild(renderer.domElement);
          }
        };
      })
      .catch(() => {
        /* WebGL indisponible : le repli CSS reste derrière */
      });

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, [floor, dayT]);

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {/* Repli CSS : dégradé de fin d'après-midi */}
      <div
        className={`absolute inset-0 bg-gradient-to-b from-[#e3c9a8] via-[#e9d3bd] to-[#c9b8d4] transition-opacity duration-700 ${ready ? "opacity-0" : "opacity-100"}`}
        aria-hidden="true"
      />
      <div ref={mountRef} className="absolute inset-0" aria-hidden="true" />
      {label && (
        <p className="mono-xs absolute bottom-4 left-5 z-10 rounded-full bg-[#101a30]/80 px-3.5 py-1.5 text-[#f4f6fb] backdrop-blur-sm">
          {label}
        </p>
      )}
    </div>
  );
}

