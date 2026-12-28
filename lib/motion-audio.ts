/* =====================================================================
   /MOTION — moteur sonore.

   Tout est synthétisé localement avec la Web Audio API : aucun fichier
   à télécharger, aucun tiers. Deux étages :

   • musique de fond « éducative » : nappe d'accords chaleureuse
     (Fmaj7 → Em7 → Dm7 → Cmaj7, ~76 BPM), arpèges façon boîte à
     musique sur une pentatonique, texture vinyle très discrète ;
   • SFX : whoosh au changement de plan, tic de machine à écrire
     pendant la saisie, pop sur les contrôles.

   Le son n'est jamais auto-démarré : il faut un geste utilisateur
   (bouton SON du HUD). La préférence est persistée. Le contexte est
   suspendu quand l'onglet passe en arrière-plan.
   ===================================================================== */

type SfxName = "cut" | "tick" | "pop";

const STORAGE_KEY = "kind-motion-sound";

/* midi → fréquence (Hz) */
const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

/* Progression lo-fi d'étude : 4 accords, 2 mesures chacun. */
const CHORDS: number[][] = [
  [41, 48, 52, 57], // Fmaj7
  [40, 47, 50, 55], // Em7
  [38, 45, 48, 53], // Dm7
  [36, 43, 47, 52], // Cmaj7
];
const ARP_NOTES: number[][] = CHORDS.map((c) =>
  [c[1], c[2], c[3], c[1] + 12, c[2] + 12, c[3] + 12].map((m) => m + 12),
);
const CHORD_EIGHTHS = 16; // 2 mesures à 4 temps
const BPM = 76;
const EIGHTH = 60 / BPM / 2;

class MotionAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private musicFilter: BiquadFilterNode | null = null;
  private delay: DelayNode | null = null;
  private vinylNodes: AudioNode[] = [];
  private timer: ReturnType<typeof setInterval> | null = null;
  private nextNoteTime = 0;
  private step = 0;
  private arpPos = 2;
  private dark = false;
  enabled = false;

  constructor() {
    if (typeof window !== "undefined") {
      try {
        this.enabled = localStorage.getItem(STORAGE_KEY) === "1";
      } catch {
        /* stockage indisponible : son coupé par défaut */
      }
      document.addEventListener("visibilitychange", () => {
        if (!this.ctx) return;
        if (document.hidden) void this.ctx.suspend();
        else if (this.enabled) void this.ctx.resume();
      });
    }
  }

  /* ---------- Chaîne principale ---------- */

  private ensureCtx(): AudioContext {
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.85;
      this.master.connect(this.ctx.destination);

      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = 0.55;
      this.sfxBus.connect(this.master);

      this.musicFilter = this.ctx.createBiquadFilter();
      this.musicFilter.type = "lowpass";
      this.musicFilter.frequency.value = 1400;
      this.musicFilter.Q.value = 0.6;

      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = 0;
      this.musicFilter.connect(this.musicBus);
      this.musicBus.connect(this.master);

      /* Écho discret pour les arpèges (boîte à musique) */
      this.delay = this.ctx.createDelay(1);
      this.delay.delayTime.value = EIGHTH * 1.5;
      const fb = this.ctx.createGain();
      fb.gain.value = 0.26;
      this.delay.connect(fb);
      fb.connect(this.delay);
      const wet = this.ctx.createGain();
      wet.gain.value = 0.3;
      this.delay.connect(wet);
      wet.connect(this.musicFilter);
    }
    return this.ctx;
  }

  /* ---------- Musique ---------- */

  private schedulePad(time: number, chordIdx: number) {
    const ctx = this.ctx!;
    const chord = CHORDS[chordIdx % CHORDS.length];
    const dur = CHORD_EIGHTHS * EIGHTH;
    for (const note of chord) {
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.value = mtof(note);
      osc.detune.value = (Math.random() - 0.5) * 7;
      const g = ctx.createGain();
      const peak = 0.05;
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(peak, time + dur * 0.35);
      g.gain.setValueAtTime(peak, time + dur * 0.72);
      g.gain.linearRampToValueAtTime(0.0001, time + dur + 1.6);
      osc.connect(g);
      g.connect(this.musicFilter!);
      osc.start(time);
      osc.stop(time + dur + 1.8);
    }
  }

  private schedulePluck(time: number, chordIdx: number) {
    const ctx = this.ctx!;
    const notes = ARP_NOTES[chordIdx % ARP_NOTES.length];
    /* Marche aléatoire contrainte : contour mélodique doux */
    this.arpPos += Math.random() < 0.5 ? -1 : 1;
    if (this.arpPos < 0) this.arpPos = 1;
    if (this.arpPos >= notes.length) this.arpPos = notes.length - 2;
    const note = notes[this.arpPos];

    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = mtof(note);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(0.085, time + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 1.25);
    const pan = ctx.createStereoPanner();
    pan.pan.value = (Math.random() - 0.5) * 0.8;
    osc.connect(g);
    g.connect(pan);
    pan.connect(this.musicFilter!);
    pan.connect(this.delay!);
    osc.start(time);
    osc.stop(time + 1.4);
  }

  private scheduleVinyl() {
    const ctx = this.ctx!;
    const len = 2 * ctx.sampleRate;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * 0.35;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = 900;
    const g = ctx.createGain();
    g.gain.value = 0.016;
    src.connect(f);
    f.connect(g);
    g.connect(this.musicBus!);
    src.start();
    this.vinylNodes = [src, f, g];
  }

  private scheduleLoop = () => {
    const ctx = this.ctx!;
    while (this.nextNoteTime < ctx.currentTime + 0.65) {
      const chordIdx = Math.floor(this.step / CHORD_EIGHTHS);
      const inChord = this.step % CHORD_EIGHTHS;
      if (inChord === 0) this.schedulePad(this.nextNoteTime, chordIdx);
      /* L'arpège respire : environ 6 notes sur 10, jamais sur le
         premier temps d'un accord — la nappe s'installe d'abord. */
      if (inChord !== 0 && (this.step % 2 === 0 || Math.random() < 0.34)) {
        if (Math.random() < 0.72) this.schedulePluck(this.nextNoteTime, chordIdx);
      }
      this.step++;
      this.nextNoteTime += EIGHTH;
    }
  };

  private startMusic() {
    const ctx = this.ensureCtx();
    void ctx.resume();
    if (this.timer) return;
    this.step = 0;
    this.nextNoteTime = ctx.currentTime + 0.12;
    if (this.vinylNodes.length === 0) this.scheduleVinyl();
    this.musicBus!.gain.cancelScheduledValues(ctx.currentTime);
    this.musicBus!.gain.setTargetAtTime(this.dark ? 0.3 : 0.38, ctx.currentTime, 0.9);
    this.timer = setInterval(this.scheduleLoop, 220);
    this.scheduleLoop();
  }

  private stopMusic() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    if (this.ctx && this.musicBus) {
      this.musicBus.gain.setTargetAtTime(0, this.ctx.currentTime, 0.25);
    }
    const vinyl = this.vinylNodes;
    this.vinylNodes = [];
    if (this.ctx) {
      const t = this.ctx;
      setTimeout(() => {
        vinyl.forEach((n) => {
          try {
            (n as AudioBufferSourceNode).stop?.();
          } catch {
            /* déjà arrêté */
          }
          n.disconnect();
        });
      }, 900);
    }
  }

  /* ---------- API publique ---------- */

  /** Demande explicite de démarrage ou d'arrêt (geste utilisateur). */
  setEnabled(on: boolean) {
    this.enabled = on;
    try {
      localStorage.setItem(STORAGE_KEY, on ? "1" : "0");
    } catch {
      /* stockage indisponible */
    }
    if (on) this.startMusic();
    else this.stopMusic();
  }

  /** À l'apparition de la page : relance la musique si le son est actif. */
  attach() {
    if (this.enabled) this.startMusic();
  }

  /** À la disparition de la page : coupe tout proprement. */
  detach() {
    this.stopMusic();
  }

  /** Ambiance : les plans sombres assombrissent aussi la musique. */
  setScene(dark: boolean) {
    this.dark = dark;
    if (this.ctx && this.musicFilter && this.enabled) {
      const now = this.ctx.currentTime;
      this.musicFilter.frequency.setTargetAtTime(dark ? 850 : 1400, now, 0.8);
      this.musicBus?.gain.setTargetAtTime(dark ? 0.3 : 0.38, now, 0.8);
    }
  }

  sfx(name: SfxName) {
    if (!this.enabled || !this.ctx || document.hidden) return;
    const ctx = this.ctx;
    const t = ctx.currentTime + 0.01;
    if (name === "cut") {
      /* Whoosh : souffle filtré qui balaye les fréquences + thump grave */
      const len = 0.5;
      const buf = ctx.createBuffer(1, Math.ceil(len * ctx.sampleRate), ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.Q.value = 1.1;
      bp.frequency.setValueAtTime(1500, t);
      bp.frequency.exponentialRampToValueAtTime(170, t + 0.42);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.34, t + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.sfxBus!);
      src.start(t);
      src.stop(t + 0.55);

      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(105, t);
      osc.frequency.exponentialRampToValueAtTime(48, t + 0.28);
      const og = ctx.createGain();
      og.gain.setValueAtTime(0.22, t);
      og.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      osc.connect(og);
      og.connect(this.sfxBus!);
      osc.start(t);
      osc.stop(t + 0.35);
    } else if (name === "tick") {
      /* Tic de machine à écrire : blip très court, discret */
      const osc = ctx.createOscillator();
      osc.type = "square";
      osc.frequency.value = 1750 + Math.random() * 550;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.028, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 1200;
      osc.connect(g);
      g.connect(hp);
      hp.connect(this.sfxBus!);
      osc.start(t);
      osc.stop(t + 0.06);
    } else if (name === "pop") {
      /* Pop de contrôle : sinus qui descend, bref */
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(540, t);
      osc.frequency.exponentialRampToValueAtTime(215, t + 0.09);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.13, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
      osc.connect(g);
      g.connect(this.sfxBus!);
      osc.start(t);
      osc.stop(t + 0.13);
    }
  }
}

export const motionAudio = new MotionAudio();
