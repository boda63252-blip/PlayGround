// Procedural WebAudio soundscape — no audio files required.

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.ambient = null;
    this.lastGrowl = 0;
    this.noise = null;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.55;
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 18;
      comp.ratio.value = 5;
      comp.attack.value = 0.003;
      comp.release.value = 0.18;
      this.master.connect(comp);
      comp.connect(this.ctx.destination);

      // white noise buffer shared by all effects
      const len = this.ctx.sampleRate * 1.2;
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      this.noise = buf;
      this.startAmbient();
    } catch (err) {
      this.ctx = null;
    }
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) {
      const t = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(t);
      this.master.gain.linearRampToValueAtTime(this.muted ? 0 : 0.55, t + 0.08);
    }
    return this.muted;
  }

  startAmbient() {
    const c = this.ctx;
    const out = c.createGain();
    out.gain.value = 0.0001;
    out.connect(this.master);
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 300;
    filter.Q.value = 1.2;
    filter.connect(out);

    const o1 = c.createOscillator(); o1.type = 'sawtooth'; o1.frequency.value = 43.65;
    const g1 = c.createGain(); g1.gain.value = 0.16;
    o1.connect(g1); g1.connect(filter); o1.start();

    const o2 = c.createOscillator(); o2.type = 'triangle'; o2.frequency.value = 65.2;
    const g2 = c.createGain(); g2.gain.value = 0.12;
    o2.connect(g2); g2.connect(filter); o2.start();

    const wind = c.createBufferSource();
    wind.buffer = this.noise; wind.loop = true;
    const wf = c.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 520; wf.Q.value = 0.6;
    const wg = c.createGain(); wg.gain.value = 0.5;
    wind.connect(wf); wf.connect(wg); wg.connect(filter); wind.start();

    const lfo = c.createOscillator(); lfo.frequency.value = 0.09;
    const lg = c.createGain(); lg.gain.value = 0.12;
    lfo.connect(lg); lg.connect(out.gain); lfo.start();

    out.gain.exponentialRampToValueAtTime(0.15, c.currentTime + 2.5);
    this.ambient = { out, filter, wf };
  }

  setZone(id) {
    if (!this.ambient || !this.ctx) return;
    const t = this.ctx.currentTime;
    const map = {
      hub: { f: 340, w: 520, g: 0.13 },
      harbor: { f: 420, w: 380, g: 0.16 },
      pines: { f: 280, w: 760, g: 0.14 },
      neon: { f: 560, w: 1400, g: 0.15 },
      hive: { f: 180, w: 240, g: 0.2 },
    };
    const m = map[id] || map.hub;
    this.ambient.filter.frequency.setTargetAtTime(m.f, t, 1.2);
    this.ambient.wf.frequency.setTargetAtTime(m.w, t, 1.2);
    this.ambient.out.gain.setTargetAtTime(m.g, t, 1.2);
  }

  tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
    if (!this.ctx || this.muted) return;
    const c = this.ctx;
    const t = c.currentTime + delay;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + dur + 0.03);
  }

  noiseBurst(dur, vol, filterType, freq, q = 1, freqEnd = null, delay = 0) {
    if (!this.ctx || this.muted) return;
    const c = this.ctx;
    const t = c.currentTime + delay;
    const src = c.createBufferSource();
    src.buffer = this.noise;
    src.playbackRate.value = 0.8 + Math.random() * 0.4;
    const f = c.createBiquadFilter();
    f.type = filterType; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
    if (freqEnd) f.frequency.exponentialRampToValueAtTime(freqEnd, t + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(this.master);
    src.start(t, Math.random() * 0.3); src.stop(t + dur + 0.02);
  }

  shot(type) {
    if (!this.ctx) return;
    if (type === 'shotgun') {
      this.noiseBurst(0.32, 0.65, 'lowpass', 2600, 0.8, 280);
      this.tone(95, 0.24, 'triangle', 0.42, 38);
    } else if (type === 'pulse') {
      this.tone(860, 0.13, 'sawtooth', 0.16, 180);
      this.tone(210, 0.18, 'square', 0.12, 60);
      this.noiseBurst(0.1, 0.2, 'highpass', 1600, 0.7);
    } else if (type === 'lmg') {
      this.noiseBurst(0.14, 0.46, 'lowpass', 2400, 0.9, 400);
      this.tone(120, 0.16, 'triangle', 0.34, 42);
    } else if (type === 'smg') {
      this.noiseBurst(0.09, 0.3, 'bandpass', 1900, 0.7, 700);
      this.tone(165, 0.09, 'square', 0.16, 62);
    } else if (type === 'revolver') {
      this.noiseBurst(0.3, 0.6, 'lowpass', 3200, 0.8, 320);
      this.tone(110, 0.22, 'triangle', 0.44, 40);
    } else if (type === 'rifle') {
      this.noiseBurst(0.16, 0.44, 'bandpass', 1600, 0.6, 500);
      this.tone(150, 0.14, 'triangle', 0.3, 50);
    } else {
      this.noiseBurst(0.11, 0.36, 'bandpass', 1700, 0.7, 600);
      this.tone(190, 0.1, 'triangle', 0.26, 70);
    }
  }

  empty() { this.tone(880, 0.035, 'square', 0.07, 420); }
  reload() { this.tone(420, 0.06, 'square', 0.07, 280); this.noiseBurst(0.06, 0.1, 'highpass', 2200, 1, null, 0.12); this.tone(620, 0.05, 'square', 0.07, 500, 0.32); }
  hit(head = false) {
    this.tone(head ? 1180 : 760, 0.055, 'square', 0.09, head ? 700 : 480);
    this.noiseBurst(0.045, 0.12, 'highpass', 2400, 1);
  }
  kill() { this.tone(220, 0.22, 'sawtooth', 0.14, 70); this.noiseBurst(0.2, 0.2, 'lowpass', 700, 1, 180); }
  hurt() { this.tone(160, 0.2, 'sawtooth', 0.22, 55); this.noiseBurst(0.16, 0.22, 'lowpass', 500, 1, 160); }
  bite() {
    this.tone(90, 0.42, 'sawtooth', 0.28, 45);
    this.noiseBurst(0.1, 0.36, 'bandpass', 900, 1.2, 260);
    this.noiseBurst(0.16, 0.26, 'lowpass', 420, 1, 140, 0.07);
  }
  immune() {
    this.tone(520, 0.18, 'sine', 0.12, 880);
    this.tone(880, 0.25, 'sine', 0.08, 1320, 0.08);
  }
  melee() { this.noiseBurst(0.14, 0.26, 'bandpass', 640, 1.3, 240); }
  burst() {
    this.tone(70, 0.65, 'sawtooth', 0.42, 32);
    this.noiseBurst(0.55, 0.5, 'lowpass', 1100, 1, 120);
    this.tone(320, 0.38, 'sine', 0.14, 980);
  }
  thunder() {
    this.noiseBurst(0.35, 0.46, 'highpass', 900, 0.6, 240);
    this.tone(1400, 0.12, 'sawtooth', 0.12, 180);
  }
  explosion() {
    this.noiseBurst(0.9, 0.65, 'lowpass', 900, 0.8, 70);
    this.tone(75, 0.8, 'sine', 0.5, 28);
  }
  growl(vol = 0.14, pitch = 1) {
    if (!this.ctx || this.muted) return;
    const now = performance.now();
    if (now - this.lastGrowl < 900) return;
    this.lastGrowl = now;
    this.tone(78 * pitch, 0.55, 'sawtooth', vol, 48 * pitch);
    this.noiseBurst(0.45, vol * 0.8, 'bandpass', 240 * pitch, 2.4, 160 * pitch);
  }
  bossRoar() {
    this.tone(62, 1.2, 'sawtooth', 0.4, 32);
    this.tone(93, 1.0, 'square', 0.16, 48);
    this.noiseBurst(1.1, 0.4, 'bandpass', 260, 1.8, 120);
  }
  levelUp() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, 0.3, 'triangle', 0.16, null, i * 0.085));
    this.tone(261.6, 0.7, 'sine', 0.1);
  }
  loot(rare = false) {
    const notes = rare ? [440, 587, 740, 988, 1175] : [520, 660, 880];
    notes.forEach((f, i) => this.tone(f, 0.24, 'triangle', 0.12, null, i * 0.06));
  }
  biteGain() {
    [330, 440, 660, 880].forEach((f, i) => this.tone(f, 0.3, 'sine', 0.16, null, i * 0.055));
    this.tone(110, 0.5, 'sawtooth', 0.16, 60);
    this.noiseBurst(0.22, 0.2, 'bandpass', 1200, 1, 500);
  }
  alarm() {
    for (let i = 0; i < 4; i++) {
      this.tone(660, 0.16, 'square', 0.1, 880, i * 0.32);
      this.tone(880, 0.14, 'square', 0.08, 660, i * 0.32 + 0.16);
    }
  }
  victory() {
    [261.6, 329.6, 392, 523.3, 659.3, 784, 1046.5].forEach((f, i) => this.tone(f, 0.8, 'triangle', 0.16, null, i * 0.11));
    this.tone(130.8, 2.2, 'sine', 0.2);
  }
  click() { this.tone(540, 0.045, 'triangle', 0.07, 760); }
}
