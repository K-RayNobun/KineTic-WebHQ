"use client";

/**
 * Moteur de scroll — pattern Scrolltide « engine ».
 * Une seule boucle requestAnimationFrame pour toute la page :
 * Lenis avance d'abord, puis chaque section épinglée lit sa propre
 * progression et écrit les styles directement sur ses éléments.
 * Rien ne passe par l'état React pendant le défilement.
 */

export const clamp = (v: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Position de v entre a et b, ramenée à 0–1. L'unité de chaque temps. */
export const range = (v: number, a: number, b: number) =>
  clamp((v - a) / (b - a));
export const smoothstep = (t: number) => t * t * (3 - 2 * t);
export const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

/** Progression dans une section haute dont l'enfant est sticky. */
export function pinProgress(el: HTMLElement) {
  const rect = el.getBoundingClientRect();
  const vh = window.innerHeight;
  return { p: clamp(-rect.top / Math.max(1, rect.height - vh)), rect, vh };
}

type FrameFn = (time: number) => void;

let started = false;
const subscribers = new Set<FrameFn>();
let lenis: { raf: (t: number) => void; destroy: () => void; scrollTo: (t: Element | number, o?: object) => void } | null = null;

/** À appeler une seule fois, dans un composant client racine. */
export function startScroll() {
  if (started) return () => {};
  started = true;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!reduced) {
    // Import dynamique : Lenis ne charge que côté client, et seulement si le mouvement est accepté.
    import("lenis").then(({ default: Lenis }) => {
      if (!started) return;
      lenis = new Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 0.9 });
    });
  }

  let raf = 0;
  const loop = (time: number) => {
    lenis?.raf(time);
    subscribers.forEach((fn) => fn(time));
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);

  return () => {
    started = false;
    cancelAnimationFrame(raf);
    lenis?.destroy();
    lenis = null;
    subscribers.clear();
  };
}

export function onFrame(fn: FrameFn) {
  subscribers.add(fn);
  return () => {
    subscribers.delete(fn);
  };
}

/**
 * Exécute render(p) pour une section épinglée, seulement quand elle est
 * à l'écran et que sa progression a bougé. C'est ce garde-fou qui garde
 * une longue page légère.
 */
export function drive(section: HTMLElement, render: (p: number) => void) {
  let last = -1;
  return onFrame(() => {
    const { p, rect, vh } = pinProgress(section);
    if (rect.bottom < 0 || rect.top > vh) return;
    if (Math.abs(p - last) < 0.00005) return;
    last = p;
    render(p);
  });
}

/** Les liens internes passent par Lenis pour planer au lieu de sauter. */
export function scrollToTarget(hashOrY: string | number) {
  const target =
    typeof hashOrY === "number"
      ? hashOrY
      : document.querySelector(hashOrY);
  if (target == null) return;
  if (lenis && typeof target !== "number")
    lenis.scrollTo(target as Element, { duration: 1.6 });
  else if (typeof target === "number")
    window.scrollTo({ top: target });
  else (target as Element).scrollIntoView();
}

/** Scroll piloté image par image (visite guidée) : passe par Lenis
    quand il est actif pour ne pas se faire contrer par son lissage. */
export function scrollToY(y: number) {
  if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
  else window.scrollTo(0, y);
}
