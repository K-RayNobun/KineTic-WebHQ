"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { onFrame, pinProgress } from "@/lib/scroll-engine";
import { usePrefs, sceneAnim } from "@/lib/prefs";
import type { Department } from "@/lib/services";
import { SERVICES_UI } from "@/lib/services";
import { getSite } from "@/lib/sites";
import { ChapterBar, GhostNum, Marquee, Words, d } from "@/components/k-parts";

/* =====================================================================
   VUE D'ÉTAGE — LE DÉPARTEMENT EN SCÈNE ÉPINGLÉE, comme l'accueil.

   La page ne défile pas : l'étage reste épinglé plein écran et le
   contenu change chapitre par chapitre pendant que le visiteur
   défile. Cinq chapitres, un écran de scroll chacun :

     01 · l'étage en très grand (il déborde du cadre) ;
     02 · ce qui se passe à cet étage ;
     03 · le calendrier (bandeau sombre) ;
     04 · les sorties de l'atelier ;
     05 · l'étage suivant + le projet.

   Pendant ce temps la maquette tourne lentement : chaque chapitre
   la photographie d'un autre côté de l'atelier, et le cut de
   chapitre donne une impulsion de parallaxe à la caméra.
   ===================================================================== */

const CHAPTER_COUNT = 5;
const CHAPTER_BOUNDS = Array.from({ length: CHAPTER_COUNT + 1 }, (_, i) => i / CHAPTER_COUNT);

function chapterIndex(p: number): number {
  for (let i = CHAPTER_BOUNDS.length - 2; i >= 0; i--) {
    if (p >= CHAPTER_BOUNDS[i]) return i;
  }
  return 0;
}

/* Un angle de départ différent par étage : chaque département a
   « sa » maquette, comme photographiée d'un autre côté de l'atelier. */
const FLOOR_YAW: Record<number, number> = {
  1: -Math.PI / 4 - 0.1,
  2: -Math.PI / 4 - 0.62,
  3: -Math.PI / 4 - 1.18,
};

/* Voiles translucides : l'étage reste visible derrière chaque
   chapitre, le texte reste lisible (mêmes recettes que l'accueil). */
const LIGHT_BG: CSSProperties = {
  background:
    "linear-gradient(to bottom, color-mix(in srgb, var(--c-base) 86%, transparent) 0%, color-mix(in srgb, var(--c-base) 74%, transparent) 74%, color-mix(in srgb, var(--c-base) 60%, transparent) 100%)",
};
const DARK_BG: CSSProperties = {
  background:
    "linear-gradient(to bottom, rgba(11, 17, 32, 0.86) 0%, rgba(11, 17, 32, 0.72) 74%, rgba(11, 17, 32, 0.6) 100%)",
};

const ARROW = (
  <svg viewBox="0 0 20 20" className="size-4 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
    <path d="M3 10h13m0 0-5-5m5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export function DepartmentStage({
  dept,
  next,
}: {
  dept: Department;
  next: Department;
}) {
  const { lang } = usePrefs();
  const ui = SERVICES_UI[lang];
  const trackRef = useRef<HTMLElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [chapter, setChapter] = useState(0);
  const [wipe, setWipe] = useState(0);
  const [ready, setReady] = useState(false);
  const floor = dept.floor;

  /* Peau du header : le bandeau clair ne claque plus sur le chapitre
     sombre (calendrier) — le header s'assombrit avec lui. */
  useEffect(() => {
    const root = document.documentElement;
    if (chapter === 2) root.dataset.headerSkin = "dark";
    else root.dataset.headerSkin = "light";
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
      .then(([THREE, { RoomEnvironment }, { createFloorStage }]) => {
        if (disposed || !trackRef.current) return;
        const mount = track.querySelector<HTMLDivElement>("[data-canvas]");

        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const width = mount?.clientWidth || 600;
        const height = mount?.clientHeight || 600;

        /* Fond transparent : la page fournit le décor derrière. */
        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setSize(width, height);
        renderer.setClearColor(0x000000, 0);
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.04;
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFShadowMap; /* PCFSoftShadowMap retiré en r188 */
        mount?.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(30, width / height, 0.1, 60);

        const pmrem = new THREE.PMREMGenerator(renderer);
        scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

        const stage = createFloorStage(floor);
        const yaw0 = FLOOR_YAW[floor] ?? -Math.PI / 4;
        stage.group.rotation.y = yaw0;
        scene.add(stage.group);

        /* Souris : parallaxe douce, écoutée au niveau fenêtre pour
           que les textes posés dessus ne gênent pas. */
        let tx = 0;
        let ty = 0;
        let cx = 0;
        let cy = 0;
        const onPointer = (e: PointerEvent) => {
          const el = track.getBoundingClientRect();
          tx = ((e.clientX - el.left) / Math.max(1, el.width) - 0.5) * 2;
          ty = ((e.clientY - el.top) / Math.max(1, el.height) - 0.5) * 2;
        };
        if (!reduced) window.addEventListener("pointermove", onPointer, { passive: true });

        const onResize = () => {
          const w2 = mount?.clientWidth || width;
          const h2 = mount?.clientHeight || height;
          renderer.setSize(w2, h2);
          camera.aspect = w2 / h2;
          camera.updateProjectionMatrix();
        };
        window.addEventListener("resize", onResize);

        const clock = new THREE.Timer(); /* Clock déprécié en r188 */
        let az = yaw0;
        let kick = 0;
        /* 0 dès le départ : la première frame n'est pas un changement
           de chapitre — pas de store navy au chargement de la page. */
        let lastIdx = 0;
        let firstFrame = true;

        const unsub = onFrame(() => {
          clock.update();
          const { p, rect, vh } = pinProgress(track);
          if (rect.bottom < 0 || rect.top > vh) return;
          const progress = Math.min(1, Math.max(0, p));

          /* Cut net : changement de chapitre → store + kick. */
          const idx = chapterIndex(progress);
          if (idx !== lastIdx) {
            lastIdx = idx;
            if (!reduced) kick = 1;
            setChapter((prev) => (prev === idx ? prev : idx));
            setWipe((w) => w + 1);
          }
          kick *= 0.9;

          /* Progression interne au chapitre, pour la parallaxe CSS. */
          const b0 = CHAPTER_BOUNDS[idx];
          const b1 = CHAPTER_BOUNDS[idx + 1];
          const u = b1 > b0 ? Math.min(1, Math.max(0, (progress - b0) / (b1 - b0))) : 0;
          const sectionEl = sectionRefs.current[idx];
          if (sectionEl) sectionEl.style.setProperty("--u", u.toFixed(4));

          if (fillRef.current) fillRef.current.style.transform = `scaleX(${progress})`;

          const anim = reduced ? 0 : sceneAnim.value;

          /* Le cadrage « déborde » : la dalle et la terrasse sont plus
             larges que le cadre — on rogne les rives, l'étage n'est
             jamais montré en entier. Sur mobile on recule assez pour
             lire le plan, mais les rives restent hors champ. */
          const halfTan = Math.tan((30 / 2) * (Math.PI / 180));
          const extent = 6.7; // envergure dalle + terrasse tournées
          const radW = (extent * 0.88) / (2 * halfTan * camera.aspect);
          let rad = Math.max(radW, 3.4 / (2 * halfTan));
          rad = Math.min(rad, 6.9);
          if (camera.aspect < 0.95) rad = Math.max(rad, 9.2);

          /* La maquette tourne lentement pendant la page : chaque
             chapitre la voit d'un autre côté. + impulsion au cut. */
          const drift = reduced ? 0 : Math.sin(clock.getElapsed() * 0.09) * 0.1;
          const azTarget = yaw0 + progress * 1.5 + drift + cx * 0.16 * anim;
          az += (azTarget - az) * 0.06;
          const elev = 0.42 + Math.sin(progress * Math.PI) * 0.07 - cy * 0.06 * anim;
          camera.position.set(
            Math.sin(az) * (rad - kick * 0.28 * anim),
            0.3 + Math.sin(elev) * rad,
            Math.cos(az) * (rad - kick * 0.28 * anim)
          );
          /* Visée décentrée : le plan respire, la terrasse mord
             sur le bord droit. */
          camera.lookAt(0.42 - progress * 0.35, 0.52, 0.08);

          if (!reduced) {
            cx += (tx - cx) * 0.05;
            cy += (ty - cy) * 0.05;
          }

          stage.update(clock.getElapsed());
          renderer.render(scene, camera);
          if (firstFrame) {
            firstFrame = false;
            setReady(true);
          }
        });

        cleanup = () => {
          unsub();
          window.removeEventListener("resize", onResize);
          window.removeEventListener("pointermove", onPointer);
          stage.dispose();
          pmrem.dispose();
          renderer.dispose();
          if (renderer.domElement.parentNode === mount) {
            mount?.removeChild(renderer.domElement);
          }
        };
      })
      .catch(() => {
        /* WebGL indisponible : le repli décoratif reste derrière. */
      });

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, [floor]);

  /* ---------- Les cinq affiches ---------- */
  const active = (i: number) => (chapter === i ? "" : "hidden");
  const nextFloor = next.floorLabel.split(" — ")[0].toLowerCase();

  return (
    <section ref={trackRef} className="relative h-[500vh]" data-ready={ready ? "1" : "0"}>
      <div className="stage__pin">
        {/* Le décor derrière la maquette */}
        <div
          className="absolute inset-0 bg-surface2"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 90% 75% at 62% 34%, var(--c-glow), transparent 70%)",
          }}
          aria-hidden="true"
        />

        {/* Repli CSS : la silhouette d'une dalle en perspective */}
        <div
          className={`absolute inset-0 transition-opacity duration-700 ${ready ? "opacity-0" : "opacity-100"}`}
          aria-hidden="true"
        >
          <div className="absolute left-1/2 top-1/2 h-[42%] w-[62%] -translate-x-1/2 -translate-y-1/2 rotate-[8deg] skew-y-[-6deg] rounded-md border border-line bg-surface shadow-[0_30px_60px_-30px_rgba(13,21,38,0.35)]" />
        </div>

        {/* L'étage, en grand : la dalle et la terrasse débordent du cadre */}
        <div data-canvas className="absolute inset-0" aria-hidden="true" />

        {/* Les cinq affiches : le contenu change par cut net, l'étage reste */}
        <div className="absolute inset-0 z-10">
          {/* ============ 01 · L'ÉTAGE EN TRÈS GRAND ============ */}
          <div
            ref={(el) => { sectionRefs.current[0] = el; }}
            className={`absolute inset-0 overflow-hidden ${active(0)}`}
          >
            <div
              className="giant-num giant-num--faint"
              style={{ right: "-4%", top: "-12%", fontSize: "clamp(7rem,22vw,20rem)" }}
              aria-hidden="true"
            >
              {dept.num}
            </div>
            {/* Voile : le texte reste lisible à gauche, la maquette
                respire à droite — l'étage reste le héros du chapitre. */}
            <div
              className="absolute inset-0 bg-gradient-to-t from-base/97 via-base/55 to-base/5 backdrop-blur-[2px] sm:bg-gradient-to-r sm:from-base/95 sm:via-base/48 sm:to-transparent"
              aria-hidden="true"
            />
            <div className="relative flex h-full flex-col justify-end px-5 pb-28 pt-24 sm:px-10 lg:justify-center lg:px-16 lg:pb-16">
              <div className="max-w-[44rem]">
                <p className="mono-xs ch-rise font-semibold text-accent" style={d(0)}>
                  {dept.num} · {dept.floorLabel}
                </p>
                <h1 className="mt-4 font-display text-[clamp(2.2rem,5.2vw,4.8rem)] font-extrabold leading-[0.98] tracking-[-0.03em] text-fog">
                  <Words text={dept.title} base={90} step={55} />
                </h1>
                <p className="mt-5 max-w-lg ch-rise text-[0.98rem] leading-relaxed text-muted sm:text-[1.05rem]" style={d(520)}>
                  {dept.lead}
                </p>
                <div className="mt-8 ch-rise" style={d(660)}>
                  <div className="flex flex-wrap gap-3">
                    <Link
                      href="/contact"
                      className="group inline-flex items-center gap-3 rounded-full bg-fog px-7 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.14em] text-base transition-transform hover:-translate-y-0.5"
                    >
                      {ui.ctaProject}
                      {ARROW}
                    </Link>
                    <Link
                      href="/services"
                      className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-7 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.14em] text-fog transition-colors hover:border-accent"
                    >
                      {ui.ctaAll}
                    </Link>
                  </div>
                  <p className="mono-xs mt-4 inline-block max-w-md rounded-full bg-base/70 px-3 py-1.5 text-fog/80 backdrop-blur-sm">
                    {ui.canvasHint}
                  </p>
                </div>
              </div>
            </div>
            {/* Indication de scroll */}
            <div className="absolute bottom-24 left-1/2 z-10 hidden -translate-x-1/2 sm:block" aria-hidden="true">
              <div className="flex flex-col items-center gap-1.5">
                <span className="mono-xs text-fog/70">
                  {lang === "fr" ? "Faites défiler — l'étage tourne" : "Scroll — the floor rotates"}
                </span>
                <svg viewBox="0 0 24 24" className="size-4 animate-bounce text-muted" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M12 5v14m0 0 6-6m-6 6-6-6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>
            <div className="absolute inset-x-0 bottom-0 border-t border-fog/10 bg-base/80 py-3 backdrop-blur-[2px]">
              <Marquee
                items={
                  lang === "fr"
                    ? [dept.kicker, `Niveau ${dept.floor}`, "Douala · Cameroun", "KIND HQ"]
                    : [dept.kicker, `Level ${dept.floor}`, "Douala · Cameroon", "KIND HQ"]
                }
              />
            </div>
          </div>

          {/* ============ 02 · CE QUI SE PASSE À CET ÉTAGE ============ */}
          <div
            ref={(el) => { sectionRefs.current[1] = el; }}
            className={`absolute inset-0 overflow-hidden text-fog backdrop-blur-[2px] ${active(1)}`}
            style={LIGHT_BG}
          >
            <GhostNum faint style={{ left: "-5%", top: "6%", fontSize: "clamp(7rem,20vw,18rem)" }}>
              {dept.num}
            </GhostNum>
            <div className="relative flex h-full flex-col px-5 pb-16 pt-24 sm:px-10 sm:pt-20 lg:px-16">
              <ChapterBar num="02" total="05" kicker={dept.kicker} />
              <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
                <h2 className="ch-parallax max-w-2xl font-display text-[clamp(1.9rem,4.4vw,4.2rem)] font-extrabold leading-[0.98] tracking-[-0.03em]">
                  <Words text={ui.itemsTitle} base={100} step={50} />
                </h2>
                <p className="mono-xs ch-rise max-w-xs" style={d(520)}>
                  {ui.itemsHint}
                </p>
              </div>
              <ul className="mt-auto border-t border-fog/15">
                {dept.items.map((item, k) => (
                  <li
                    key={item}
                    className="ch-rise flex items-start gap-4 border-b border-fog/15 py-3 sm:gap-6 sm:py-4 lg:py-5"
                    style={d(340 + k * 90)}
                  >
                    <span className="mt-1 font-mono text-[10px] font-bold tabnums text-accent">
                      0{k + 1}
                    </span>
                    <p className="font-heading text-[clamp(1.05rem,2vw,1.9rem)] font-bold leading-tight text-fog">
                      {item}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* ============ 03 · LE CALENDRIER — BANDEAU SOMBRE ============ */}
          <div
            ref={(el) => { sectionRefs.current[2] = el; }}
            className={`absolute inset-0 overflow-hidden text-[#f4f6fb] backdrop-blur-[2px] ${active(2)}`}
            style={DARK_BG}
          >
            <GhostNum light faint style={{ right: "0%", top: "14%", fontSize: "clamp(5rem,13vw,11rem)" }}>
              {String(floor).padStart(2, "0")}
            </GhostNum>
            <div className="relative flex h-full flex-col px-5 pb-16 pt-24 sm:px-10 sm:pt-20 lg:px-16">
              <ChapterBar num="03" total="05" kicker={ui.calendarKicker} light />
              <h2 className="ch-parallax mt-6 max-w-3xl font-display text-[clamp(1.9rem,4.4vw,4.2rem)] font-extrabold leading-[0.98] tracking-[-0.03em]">
                <Words text={ui.calendarTitle} base={110} step={55} />
              </h2>
              <div className="ch-rise mt-6 border-y border-white/10 py-3" style={d(300)}>
                <Marquee light items={dept.weeks.map((w) => w.title)} />
              </div>
              <div className="relative mt-auto">
                <div className="ch-draw h-px w-full bg-gradient-to-r from-accent via-white/45 to-transparent" style={d(420)} aria-hidden="true" />
                <ol className="grid grid-cols-2 gap-x-4 gap-y-6 sm:gap-4 lg:grid-cols-4">
                  {dept.weeks.map((w, k) => (
                    <li key={w.num} className="ch-rise relative pt-4" style={d(480 + k * 110)}>
                      <span className="absolute left-0 top-[-3px] size-1.5 rounded-full bg-accent" aria-hidden="true" />
                      <span className="font-display text-[clamp(1.5rem,3.2vw,2.8rem)] font-extrabold leading-none text-accent">
                        {w.num}
                      </span>
                      <p className="mt-2 font-heading text-[0.95rem] font-bold leading-tight">{w.title}</p>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#a7b2c7] sm:text-sm">{w.text}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>

          {/* ============ 04 · SORTIES DE L'ATELIER ============ */}
          <div
            ref={(el) => { sectionRefs.current[3] = el; }}
            className={`absolute inset-0 overflow-hidden text-fog backdrop-blur-[2px] ${active(3)}`}
            style={LIGHT_BG}
          >
            <div className="relative flex h-full flex-col px-5 pb-14 pt-24 sm:px-10 sm:pt-20 lg:px-16">
              <ChapterBar num="04" total="05" kicker={ui.demosKicker} />
              <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
                <h2 className="ch-parallax max-w-2xl font-display text-[clamp(1.85rem,4vw,4rem)] font-extrabold leading-[0.98] tracking-[-0.03em]">
                  <Words text={ui.demosTitle} base={100} step={55} />
                </h2>
                <Link
                  href="/portfolio"
                  className="ch-rise inline-flex items-center gap-2 rounded-full border border-fog/20 px-5 py-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-fog transition-colors hover:border-accent hover:text-accent"
                  style={d(480)}
                >
                  {ui.demosAll}
                  <svg viewBox="0 0 20 20" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                    <path d="M4 10h12m0 0-5-5m5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Link>
              </div>
              <div className="no-scrollbar relative mt-8 flex flex-1 snap-x snap-mandatory gap-0 overflow-x-auto border-t border-fog/15 pb-4 md:grid md:grid-cols-3 md:overflow-visible">
                {dept.demos.map((demo, k) => {
                  const site = getSite(demo.slug);
                  return (
                    <Link
                      key={demo.slug}
                      href={`/portfolio/${demo.slug}`}
                      className="group ch-clip relative flex min-w-[78vw] snap-start flex-col justify-between border-b border-fog/15 px-5 py-6 last:border-b-0 md:min-w-0 md:border-b-0 md:border-r md:px-8 md:py-9 md:last:border-r-0"
                      style={d(360 + k * 130)}
                    >
                      <div className="flex items-start justify-between">
                        <span className="font-display text-[clamp(3rem,6vw,6rem)] font-extrabold leading-none text-fog/12 transition-colors group-hover:text-accent">
                          0{k + 1}
                        </span>
                        {site && (
                          <span className="mono-xs rounded-full border border-line bg-surface px-2.5 py-1 text-fog/70">
                            {site.domain}
                          </span>
                        )}
                      </div>
                      <div>
                        <h3 className="font-display text-[clamp(1.4rem,2.6vw,2.4rem)] font-extrabold leading-none tracking-[-0.02em]">
                          {demo.name}
                        </h3>
                        {site && (
                          <p className="mt-2 max-w-xs text-xs leading-relaxed text-muted sm:text-sm">
                            {site.tagline}
                          </p>
                        )}
                        <span className="mt-4 inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-fog/55 transition-colors group-hover:text-accent">
                          {lang === "fr" ? "Visiter" : "Visit"}
                          <svg viewBox="0 0 20 20" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                            <path d="M3 10h13m0 0-5-5m5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>

          {/* ============ 05 · ÉTAGE SUIVANT + PROJET ============ */}
          <div
            ref={(el) => { sectionRefs.current[4] = el; }}
            className={`absolute inset-0 flex flex-col overflow-hidden lg:flex-row ${active(4)}`}
          >
            {/* Monter d'un étage — voile dégradé : la maquette reste
                lisible côté cœur d'écran, le texte reste net à gauche. */}
            <div className="relative flex flex-1 flex-col justify-center overflow-hidden bg-gradient-to-r from-base/92 via-base/80 to-base/50 px-5 py-14 backdrop-blur-[2px] sm:px-10 lg:px-16">
              <GhostNum faint style={{ left: "-8%", bottom: "-14%", fontSize: "clamp(7rem,17vw,15rem)" }}>
                {next.num}
              </GhostNum>
              <div className="relative">
                <p className="mono-xs ch-rise font-semibold text-accent" style={d(0)}>
                  {ui.nextKicker}
                </p>
                <Link href={`/services/${next.id}`} className="group mt-4 block">
                  <h2 className="max-w-lg font-display text-[clamp(1.65rem,3.5vw,3.2rem)] font-extrabold leading-[1.02] tracking-[-0.03em] [text-wrap:balance] transition-colors group-hover:text-accent">
                    <Words text={next.title} base={140} step={60} />
                  </h2>
                  <p className="ch-rise mt-4 max-w-md leading-relaxed text-muted" style={d(420)}>
                    {next.lead}
                  </p>
                  <p className="ch-rise mt-6 inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-fog/80 transition-colors group-hover:text-accent" style={d(560)}>
                    {ui.nextCta(nextFloor)}
                    <svg viewBox="0 0 20 20" className="size-3.5 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                      <path d="M4 10h12m0 0-5-5m5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </p>
                </Link>
              </div>
            </div>
            {/* Parler du projet */}
            <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden bg-[#070c16] px-5 py-14 text-center text-[#f4f6fb] sm:px-10 lg:px-16">
              {/* Fondu de raccord avec le header clair au-dessus. */}
              <div
                className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#0d1526] to-transparent opacity-60"
                aria-hidden="true"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "radial-gradient(ellipse 58% 55% at 50% 46%, rgba(255,179,92,0.24), transparent 72%)",
                }}
                aria-hidden="true"
              />
              <div className="ch-spin absolute left-1/2 top-1/2 size-[64vmin] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/8" aria-hidden="true" />
              <div className="relative flex h-full flex-col items-center justify-center text-center">
                <p className="mono-xs ch-rise font-semibold text-accent" style={d(0)}>
                  {dept.num} · {dept.kicker}
                </p>
                <h2 className="mt-4 max-w-md font-display text-[clamp(1.7rem,3.6vw,3.4rem)] font-extrabold leading-[0.98] tracking-[-0.03em]">
                  <Words text={lang === "fr" ? "Votre projet a déjà son étage" : "Your project already has its floor"} base={120} step={55} />
                </h2>
                <Link
                  href="/contact"
                  className="group ch-rise mt-8 inline-flex items-center gap-3 rounded-full bg-accent px-8 py-4 font-mono text-xs font-bold uppercase tracking-[0.16em] text-accent-ink transition-transform hover:-translate-y-1 sm:text-sm"
                  style={d(640)}
                >
                  {ui.ctaProject}
                  {ARROW}
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Rail des chapitres */}
        <div
          className="absolute right-3 top-1/2 z-20 hidden -translate-y-1/2 flex-col items-center gap-1.5 lg:flex"
          aria-hidden="true"
        >
          {Array.from({ length: CHAPTER_COUNT }).map((_, k) => (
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

        {/* Jauge de descente dans l'étage */}
        <div
          className="absolute bottom-0 left-0 z-20 h-1 w-full overflow-visible bg-fog/15"
          role="progressbar"
          aria-label={lang === "fr" ? "Progression dans l'étage" : "Progress through the floor"}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div ref={fillRef} className="h-full w-full origin-left scale-x-0 bg-fog/45" />
        </div>

        {/* Transition de chapitre : store qui se lève */}
        {wipe > 0 && (
          <div key={`wipe-${wipe}`} className="ch-wipe" aria-hidden="true">
            {Array.from({ length: 6 }).map((_, k) => (
              <span key={k} style={{ "--i": k } as CSSProperties} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
