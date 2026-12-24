"use client";

import { useEffect, useRef, useState } from "react";

/* =====================================================================
   VUE D'ÉTAGE — le département seul, en maquette flottante.

   Conformément à l'esquisse : on ne voit QUE l'étage concerné (dalle
   blanche, piédroits coupés, verre azur au fond, meubles, équipe au
   travail, visiteur qui traverse), posé comme une maquette d'architecte
   sur le décor de la page. La caméra l'oriente doucement à la souris.
   ===================================================================== */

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
        const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 60);

        const pmrem = new THREE.PMREMGenerator(renderer);
        scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

        const stage = createFloorStage(floor);
        stage.group.rotation.y = -Math.PI / 4;
        scene.add(stage.group);

        /* Parallaxe douce à la souris : on oriente la maquette */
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

        const clock = new THREE.Clock();
        let az = -Math.PI / 4;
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
          /* Vue « établi » : légèrement plongée, l'étage entier dans
             le cadre. Dérive lente + orientation à la souris. */
          const drift = reduced ? 0 : Math.sin(t * 0.1) * 0.14;
          const azTarget = -Math.PI / 4 + drift + cx * 0.22;
          az += (azTarget - az) * 0.06;
          const elev = 0.5 - cy * 0.08;
          /* Rayon adapté à l'aspect : la diagonale de la dalle tournée
             doit tenir dans le cadre, quelle que soit la largeur. */
          const rad = Math.max(
            7.0,
            6.1 / (2 * Math.tan((16 * Math.PI) / 180) * camera.aspect)
          );
          camera.position.set(
            Math.sin(az) * rad,
            0.35 + Math.sin(elev) * rad,
            Math.cos(az) * rad
          );
          camera.lookAt(0, 0.22, 0);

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
          mount.removeEventListener("pointermove", onPointer);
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
    <div
      className={`relative overflow-hidden bg-surface2 ${className}`}
      style={{
        backgroundImage:
          "radial-gradient(ellipse 85% 70% at 50% 30%, var(--c-glow), transparent 75%)",
      }}
    >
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
