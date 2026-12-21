"use client";

import { useEffect, useRef } from "react";

/**
 * Scène 3D « Métal Surréaliste » :
 * nœud torique en chrome flottant, sphère incandescente orange,
 * anneau violet — parallaxe à la souris, rotation lente.
 */
export function Hero3D({ className = "" }: { className?: string }) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let disposed = false;
    let cleanup: (() => void) | undefined;

    Promise.all([
      import("three"),
      import("three/examples/jsm/environments/RoomEnvironment.js"),
    ]).then(([THREE, { RoomEnvironment }]) => {
      if (disposed || !mountRef.current) return;

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const width = mount.clientWidth || 600;
      const height = mount.clientHeight || 600;

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      mount.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
      camera.position.set(0, 0, 9.2);

      /* Environnement réfléchissant pour un vrai rendu métal */
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;

      const group = new THREE.Group();
      scene.add(group);

      /* Nœud torique en chrome */
      const knot = new THREE.Mesh(
        new THREE.TorusKnotGeometry(1.5, 0.42, 220, 36),
        new THREE.MeshStandardMaterial({
          color: 0xc9ced6,
          metalness: 1,
          roughness: 0.14,
          envMapIntensity: 1.25,
        })
      );
      knot.rotation.set(0.6, -0.4, 0);
      group.add(knot);

      /* Sphère en fusion — orange incandescent */
      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.42, 48, 48),
        new THREE.MeshStandardMaterial({
          color: 0xff5c1a,
          emissive: 0xff3d00,
          emissiveIntensity: 1.6,
          roughness: 0.5,
          metalness: 0.1,
        })
      );
      orb.position.set(2.9, 1.5, -0.6);
      group.add(orb);

      const orbGlow = new THREE.PointLight(0xff5c1a, 26, 14);
      orbGlow.position.copy(orb.position);
      group.add(orbGlow);

      /* Anneau violet */
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.75, 0.05, 20, 90),
        new THREE.MeshStandardMaterial({
          color: 0x7433e8,
          emissive: 0x7433e8,
          emissiveIntensity: 0.9,
          metalness: 0.6,
          roughness: 0.3,
        })
      );
      ring.position.set(-3.1, -1.4, 0.4);
      ring.rotation.set(1.1, 0.4, 0);
      group.add(ring);

      const ringGlow = new THREE.PointLight(0x7433e8, 18, 12);
      ringGlow.position.copy(ring.position);
      group.add(ringGlow);

      /* Lumières de studio */
      const key = new THREE.DirectionalLight(0xffffff, 1.4);
      key.position.set(4, 6, 6);
      scene.add(key);
      const fill = new THREE.DirectionalLight(0x8b95a6, 0.6);
      fill.position.set(-6, -2, 4);
      scene.add(fill);

      /* Parallaxe souris */
      let tx = 0;
      let ty = 0;
      let cx = 0;
      let cy = 0;
      const onPointer = (e: PointerEvent) => {
        const rect = mount.getBoundingClientRect();
        tx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        ty = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      };
      window.addEventListener("pointermove", onPointer, { passive: true });

      const onResize = () => {
        const w = mount.clientWidth || width;
        const h = mount.clientHeight || height;
        renderer.setSize(w, h);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      window.addEventListener("resize", onResize);

      const clock = new THREE.Clock();
      let raf = 0;
      const animate = () => {
        raf = requestAnimationFrame(animate);
        const t = clock.getElapsedTime();
        if (!reduced) {
          knot.rotation.y = t * 0.16;
          knot.rotation.x = 0.6 + Math.sin(t * 0.24) * 0.12;
          orb.position.y = 1.5 + Math.sin(t * 0.8) * 0.22;
          orbGlow.position.copy(orb.position);
          ring.rotation.z = t * 0.35;
          ring.position.y = -1.4 + Math.cos(t * 0.7) * 0.18;
          ringGlow.position.copy(ring.position);
          cx += (tx - cx) * 0.04;
          cy += (ty - cy) * 0.04;
          group.rotation.y = cx * 0.22;
          group.rotation.x = cy * 0.16;
        }
        renderer.render(scene, camera);
      };
      animate();

      cleanup = () => {
        cancelAnimationFrame(raf);
        window.removeEventListener("pointermove", onPointer);
        window.removeEventListener("resize", onResize);
        renderer.dispose();
        pmrem.dispose();
        if (renderer.domElement.parentNode === mount) {
          mount.removeChild(renderer.domElement);
        }
      };
    });

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, []);

  return <div ref={mountRef} className={className} aria-hidden="true" />;
}
