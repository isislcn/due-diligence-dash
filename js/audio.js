/* Sound effects + layered generative music (Web Audio, no files needed). */
(function () {
  const A = { ctx: null, master: null, musicBus: null, sfxBus: null };
  DD.audio = A;

  A.init = () => {
    if (A.ctx) { if (A.ctx.state === 'suspended') A.ctx.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    A.ctx = new C();
    A.master = A.ctx.createGain(); A.master.gain.value = 0.8; A.master.connect(A.ctx.destination);
    A.musicBus = A.ctx.createGain(); A.musicBus.connect(A.master);
    A.sfxBus = A.ctx.createGain(); A.sfxBus.connect(A.master);
    const len = A.ctx.sampleRate;
    A.noise = A.ctx.createBuffer(1, len, A.ctx.sampleRate);
    const d = A.noise.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    A.applySettings();
  };
  A.applySettings = () => {
    if (!A.ctx) return;
    A.musicBus.gain.value = DD.settings.music ? 0.22 : 0;
    A.sfxBus.gain.value = DD.settings.sfx ? 0.5 : 0;
  };

  function tone(freq, dur, type, vol, when, bus, slideTo) {
    if (!A.ctx) return;
    const t = when || A.ctx.currentTime;
    const o = A.ctx.createOscillator(), g = A.ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.3, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(bus || A.sfxBus);
    o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(dur, vol, when, filterFreq, bus, type) {
    if (!A.ctx) return;
    const t = when || A.ctx.currentTime;
    const s = A.ctx.createBufferSource(); s.buffer = A.noise;
    const f = A.ctx.createBiquadFilter(); f.type = type || 'bandpass'; f.frequency.value = filterFreq || 1200;
    const g = A.ctx.createGain();
    g.gain.setValueAtTime(vol || 0.2, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(bus || A.sfxBus);
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  }

  const CAP = { good: '[bright chime]', bad: '[low buzz]', slice: '[zap]', stamp: '[heavy stamp thud]', clear: '[stage clear fanfare]', coin: '[coin]', boss: '[breaking-news sting]' };
  A.sfx = (name) => {
    if (!A.ctx) return;
    const t = A.ctx.currentTime;
    switch (name) {
      case 'click': tone(880, 0.06, 'square', 0.08); break;
      case 'tick': tone(1200, 0.05, 'sine', 0.12); break;
      case 'good': tone(660, 0.12, 'triangle', 0.25, t); tone(990, 0.16, 'triangle', 0.22, t + 0.08); break;
      case 'bad': tone(140, 0.28, 'sawtooth', 0.18, t, null, 90); break;
      case 'slice': noise(0.18, 0.35, t, 2600, null, 'highpass'); tone(1600, 0.1, 'sine', 0.1, t, null, 400); break;
      case 'stamp': tone(90, 0.3, 'sine', 0.6, t, null, 40); noise(0.12, 0.4, t, 300, null, 'lowpass'); break;
      case 'coin': tone(1320, 0.07, 'square', 0.08, t); tone(1760, 0.1, 'square', 0.07, t + 0.06); break;
      case 'neon': noise(0.25, 0.06, t, 120, null, 'lowpass'); tone(120, 0.25, 'sawtooth', 0.03); break;
      case 'clear': [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.2, t + i * 0.09)); break;
      case 'boss': [220, 220, 330].forEach((f, i) => tone(f, 0.18, 'square', 0.15, t + i * 0.16)); break;
      default: break;
    }
    if (CAP[name]) DD.caption(CAP[name]);
  };

  /* ---------- music: shared synth base + pack layer + stage tempo ---------- */
  const M = { timer: null, step: 0, next: 0, mode: 'menu', paused: false };
  A.music = M;
  const TEMPO = { menu: 92, s1: 92, s2: 120, s3: 108, s4: 128, boss: 140, results: 96 };
  const SCALE = [0, 3, 5, 7, 10, 12, 15]; // minor pentatonic-ish
  const ROOT = 110; // A2
  const PACKVOICE = {
    cocoa: { type: 'triangle', dec: 0.12, pattern: [0, 2, 4, 2, 5, 4, 2, 1], perc: 'djembe' },
    cotton: { type: 'square', dec: 0.06, pattern: [0, 0, 3, 0, 0, 3, 4, 3], perc: 'loom' },
    battery: { type: 'sawtooth', dec: 0.08, pattern: [0, 3, 5, 6, 5, 3, 2, 3], perc: 'metal' },
    seafood: { type: 'sine', dec: 0.35, pattern: [0, -1, 4, -1, 2, -1, 5, -1], perc: 'waves' },
    palm: { type: 'sine', dec: 0.5, pattern: [5, -1, 3, 4, -1, 2, 1, -1], perc: 'bell' },
    cattle: { type: 'triangle', dec: 0.18, pattern: [0, 2, -1, 3, 4, -1, 2, 0], perc: 'surdo' }
  };
  function schedule() {
    if (!A.ctx || M.paused || !DD.settings.music) return;
    const bpm = TEMPO[M.mode] || 100;
    const spb = 60 / bpm / 2; // eighth notes
    while (M.next < A.ctx.currentTime + 0.12) {
      const s = M.step % 16; const t = M.next;
      const v = PACKVOICE[DD.state.packId] || PACKVOICE.cocoa;
      if (s % 4 === 0) tone(ROOT * (s === 8 ? Math.pow(2, 5 / 12) : 1), spb * 3, 'sine', 0.35, t, A.musicBus);
      if (s % 8 === 0) tone(ROOT * 2, spb * 7, 'sawtooth', 0.025, t, A.musicBus);
      const n = v.pattern[s % 8];
      if (n >= 0 && M.mode !== 'menu' || (M.mode === 'menu' && s % 2 === 0 && n >= 0)) tone(ROOT * 4 * Math.pow(2, SCALE[n % SCALE.length] / 12), v.dec, v.type, 0.06, t, A.musicBus);
      if (v.perc === 'djembe' && (s === 0 || s === 6 || s === 10)) noise(0.08, 0.25, t, 400, A.musicBus, 'lowpass');
      if (v.perc === 'loom' && s % 2 === 0) noise(0.03, 0.12, t, 3000, A.musicBus, 'highpass');
      if (v.perc === 'metal' && s % 4 === 2) noise(0.06, 0.15, t, 5000, A.musicBus, 'bandpass');
      if (v.perc === 'waves' && s === 0) noise(spb * 14, 0.12, t, 500, A.musicBus, 'lowpass');
      if (v.perc === 'bell' && s % 8 === 4) tone(ROOT * 8, 0.6, 'sine', 0.04, t, A.musicBus);
      if (v.perc === 'surdo' && (s === 0 || s === 8)) tone(70, 0.25, 'sine', 0.4, t, A.musicBus, 45);
      if (M.mode === 'boss' && s % 2 === 1) noise(0.04, 0.1, t, 6000, A.musicBus, 'highpass');
      M.step++; M.next += spb;
    }
  }
  M.play = (mode) => {
    M.mode = mode;
    if (!A.ctx) return;
    if (!M.timer) { M.next = A.ctx.currentTime + 0.05; M.timer = setInterval(schedule, 25); }
  };
  M.pause = (p) => { M.paused = p; if (!p && A.ctx) M.next = A.ctx.currentTime + 0.05; };
})();
