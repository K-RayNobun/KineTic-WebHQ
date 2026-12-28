"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";

/*
 * La bande de fermeture — mesh-gradient WebGL2 (pattern Scrolltide
 * « Drop a Line ») : des bassins de lumière orange et violet qui
 * dérivent sur un fond graphite, adoucis par un flou CSS. La bande
 * reste sombre dans les deux thèmes — c'est la nuit de l'atelier.
 */

const VERT = `#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform float uHover;
uniform float uIntro;
out vec4 outColor;

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

vec2 toP(vec2 q, float asp) { return (q - 0.5) * vec2(asp, 1.0); }

/* Un bassin de couleur : son centre erre autour de c (uv) avec l'amplitude a et les vitesses f. */
void pool(vec2 p, float asp, float t, vec2 c, vec2 a, vec2 f, float ph, float r, vec3 col, float gain, inout vec3 acc, inout float wsum) {
  vec2 ctr = toP(c + a * vec2(sin(t * f.x + ph), cos(t * f.y + ph * 1.3)), asp);
  vec2 d = p - ctr;
  float w = exp(-dot(d, d) / (r * r)) * gain;
  acc += col * w;
  wsum += w;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float asp = uRes.x / uRes.y;
  vec2 p = toP(uv, asp);
  vec2 m = toP(uMouse, asp);
  float t = uTime * 0.16;

  /* Une distorsion lente, et une traîne douce derrière le pointeur. */
  vec2 warp = vec2(noise(p * 0.9 + vec2(t * 0.3, 0.0)), noise(p * 0.9 + vec2(4.3, -t * 0.25))) - 0.5;
  p += warp * 0.5;

  /* Fond graphite, puis les bassins. */
  vec3 acc = vec3(0.05, 0.052, 0.06) * 0.9;
  float wsum = 0.9;
  pool(p, asp, t, vec2(0.26, 0.78), vec2(0.10, 0.06), vec2(0.50, 0.70), 0.0, 0.38, vec3(0.85, 0.36, 0.14), 1.05, acc, wsum);  /* orange en fusion */
  pool(p, asp, t, vec2(0.85, 0.80), vec2(0.06, 0.08), vec2(0.60, 0.40), 2.1, 0.30, vec3(0.55, 0.24, 0.10), 0.8, acc, wsum);   /* braise */
  pool(p, asp, t, vec2(0.80, 0.20), vec2(0.08, 0.07), vec2(0.45, 0.65), 4.0, 0.34, vec3(0.40, 0.17, 0.80), 1.2, acc, wsum);   /* violet */
  pool(p, asp, t, vec2(0.50, 0.16), vec2(0.12, 0.06), vec2(0.35, 0.50), 1.2, 0.36, vec3(0.62, 0.65, 0.72), 0.55, acc, wsum);  /* acier */
  pool(p, asp, t, vec2(0.06, 0.12), vec2(0.06, 0.06), vec2(0.40, 0.30), 3.3, 0.40, vec3(0.02, 0.02, 0.05), 2.6, acc, wsum);  /* nuit */
  pool(p, asp, t, vec2(0.05, 0.60), vec2(0.03, 0.08), vec2(0.30, 0.40), 5.0, 0.28, vec3(0.28, 0.24, 0.30), 0.5, acc, wsum);   /* gris chaud */
  vec3 col = acc / wsum;

  /* Le bassin de lumière du pointeur. */
  vec2 dp = p - m;
  col = mix(col, vec3(0.95, 0.86, 0.82), exp(-dot(dp, dp) / 0.04) * uHover * 0.35);
  /* Les bords retombent dans l'obscurité. */
  col *= mix(0.6, 1.0, 1.0 - smoothstep(0.3, 1.05, length((uv - vec2(0.55, 0.5)) * vec2(1.0, 1.2))));
  /* Les lumières se lèvent à la première vue. */
  col = mix(vec3(0.02, 0.018, 0.025), col, uIntro);
  /* Tramage : les longs dégradés ne bandent jamais. */
  col += (hash(gl_FragCoord.xy + floor(uTime * 24.0) * 7.0) - 0.5) * (3.0 / 255.0);
  outColor = vec4(col, 1.0);
}
`;

class Mist {
  private gl: WebGL2RenderingContext | null;
  private program: WebGLProgram | null = null;
  private uniforms: Record<string, WebGLUniformLocation | null> = {};
  private raf = 0;
  private visible = false;
  private started = -1;
  private last = 0;
  private time = Math.random() * 60;
  private mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, hover: 0, thover: 0 };
  private io: IntersectionObserver;
  private ro: ResizeObserver;

  constructor(
    private canvas: HTMLCanvasElement,
    private reduced: boolean,
  ) {
    /* Un contexte perdu rend la zone blanche : on retire le canvas
       pour laisser la couleur de repli CSS (panneau sombre). */
    const giveUp = () => {
      canvas.style.display = "none";
      this.gl = null;
    };
    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      giveUp();
    });

    this.gl = canvas.getContext("webgl2", {
      antialias: false,
      alpha: false,
      depth: false,
      stencil: false,
    });
    if (this.gl) {
      if (this.gl.isContextLost() || this.gl.drawingBufferWidth === 0) giveUp();
      else this.setup(this.gl);
    }
    this.io = new IntersectionObserver(([e]) => {
      this.visible = e.isIntersecting;
      if (this.visible && !this.raf) this.loop();
    });
    this.io.observe(canvas);
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(canvas);
  }

  private setup(gl: WebGL2RenderingContext) {
    /* Efface d'abord le buffer vers la couleur de repli : même si
       le shader échoue (contexte perdu, GPU logiciel), le panneau
       reste sombre et le texte lisible — jamais de buffer brut blanc. */
    gl.clearColor(0.059, 0.063, 0.078, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT);

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        return null;
      }
      return s;
    };
    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.bindAttribLocation(prog, 0, "aPos");
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    this.program = prog;
    for (const n of ["uRes", "uTime", "uMouse", "uHover", "uIntro"])
      this.uniforms[n] = gl.getUniformLocation(prog, n);
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  }

  private resize() {
    /* Ce n'est que de la lumière douce sous un flou : un petit buffer suffit. */
    const scale = Math.min(window.devicePixelRatio || 1, 2) * 0.4;
    const w = Math.max(1, Math.round(this.canvas.clientWidth * scale));
    const h = Math.max(1, Math.round(this.canvas.clientHeight * scale));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    if (this.visible && !this.raf) this.loop();
  }

  private loop = () => {
    this.raf = 0;
    if (!this.visible || !this.program) return;
    this.draw();
    const settling = this.mouse.hover > 0.001;
    if (!this.reduced || settling || this.intro() < 1)
      this.raf = requestAnimationFrame(this.loop);
  };

  private intro() {
    if (this.started < 0) return 0;
    const k = Math.min(1, (performance.now() - this.started) / 1800);
    return 1 - (1 - k) ** 3;
  }

  setPointer(clientX: number, clientY: number, inside: boolean) {
    const r = this.canvas.getBoundingClientRect();
    const x = r.width ? (clientX - r.left) / r.width : 0.5;
    const y = r.height ? 1 - (clientY - r.top) / r.height : 0.5;
    this.mouse.tx = x;
    this.mouse.ty = y;
    this.mouse.thover = inside ? 1 : 0;
    if (this.visible && !this.raf) this.loop();
  }

  private draw() {
    const gl = this.gl;
    if (!gl || !this.program) return;
    const now = performance.now();
    if (this.started < 0) this.started = now;
    const dt = this.last ? Math.min(0.05, (now - this.last) / 1000) : 0.016;
    this.last = now;
    if (!this.reduced) this.time += dt;
    const m = this.mouse;
    m.x += (m.tx - m.x) * (1 - Math.exp(-dt * 4));
    m.y += (m.ty - m.y) * (1 - Math.exp(-dt * 4));
    m.hover += (m.thover - m.hover) * (1 - Math.exp(-dt * 2.5));

    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.useProgram(this.program);
    const u = this.uniforms;
    gl.uniform2f(u.uRes, this.canvas.width, this.canvas.height);
    gl.uniform1f(u.uTime, this.time);
    gl.uniform2f(u.uMouse, m.x, m.y);
    gl.uniform1f(u.uHover, m.hover);
    gl.uniform1f(u.uIntro, this.intro());
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    this.io.disconnect();
    this.ro.disconnect();
    this.gl?.getExtension("WEBGL_lose_context")?.loseContext();
  }
}

export function MistBand() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wordmarkRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    const wordmark = wordmarkRef.current;
    if (!canvas || !section || !wordmark) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mist = new Mist(canvas, reduced);

    const onPointer = (e: PointerEvent) => {
      const r = section.getBoundingClientRect();
      mist.setPointer(e.clientX, e.clientY, e.clientY >= r.top && e.clientY <= r.bottom);
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    /* Le mot-symbole court d'un bord à l'autre — mesuré, pas deviné. */
    const fit = () => {
      const parent = wordmark.parentElement!;
      const PROBE = 100;
      wordmark.style.fontSize = `${PROBE}px`;
      const cs = getComputedStyle(parent);
      const available = parent.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const natural = wordmark.offsetWidth;
      if (natural > 0) wordmark.style.fontSize = `${(PROBE * available) / natural}px`;
    };
    fit();
    document.fonts?.ready.then(fit);
    const ro = new ResizeObserver(fit);
    ro.observe(wordmark.parentElement!);

    return () => {
      window.removeEventListener("pointermove", onPointer);
      ro.disconnect();
      mist.dispose();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="contact-final"
      className="relative overflow-hidden"
      aria-labelledby="contact-final-titre"
    >
      {/* Le canvas déborde du panneau de 48px de chaque côté : le flou
          CSS n'attire jamais de liseré sombre depuis le bord. */}
      <div className="mist-panel relative">
        <canvas
          ref={canvasRef}
          className="absolute -inset-12 h-[calc(100%+96px)] w-[calc(100%+96px)]"
          aria-hidden="true"
        />
        <div
          className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 lg:py-32"
          style={{ color: "#f2f3f5" }}
        >
          <div className="max-w-2xl">
            <p className="mono-xs" style={{ color: "rgba(242,243,245,0.65)" }}>
              Dernière étape — la nuit tombe sur l&apos;atelier
            </p>
            <h2
              id="contact-final-titre"
              className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-5xl"
            >
              Dites-nous ce que vous vendez.
              <br />
              On s&apos;occupe du reste.
            </h2>
            <p className="mt-5 max-w-lg leading-relaxed" style={{ color: "rgba(242,243,245,0.72)" }}>
              Un devis en 48 heures, une première version en ligne en deux
              semaines. Écrivez même sans projet précis — le diagnostic est
              gratuit.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center rounded-full bg-accent px-8 py-4 font-mono text-sm font-bold uppercase tracking-[0.12em] text-accent-ink transition-transform hover:-translate-y-0.5"
              >
                Démarrer un projet
              </Link>
              <Link
                href="/portfolio"
                className="inline-flex items-center justify-center rounded-full border px-8 py-4 font-mono text-sm font-semibold uppercase tracking-[0.12em] transition-colors hover:border-accent"
                style={{ borderColor: "rgba(242,243,245,0.28)", color: "#f2f3f5" }}
              >
                Revoir les démos
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Le mot-symbole, ajusté au millimètre */}
      <div className="wordmark-wrap px-2 pb-6">
        <span
          ref={wordmarkRef}
          className="wordmark select-none font-display font-extrabold"
          style={{
            color: "rgba(242,243,245,0.9)",
            letterSpacing: "0.02em",
            textShadow: "0 0 60px rgba(255,92,26,0.35)",
          }}
          aria-hidden="true"
        >
          KINETIC
        </span>
      </div>
    </section>
  );
}
