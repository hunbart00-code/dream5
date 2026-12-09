// =============================================================
//  sound.js — 효과음 (Web Audio로 직접 합성) + 배경음악 (assets/music/*.mp3)
// =============================================================
export const Sound = {
  ctx: null, out: null, on: true, noiseBuf: null,
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.out = this.ctx.createGain();
    this.out.gain.value = 0.55;
    this.out.connect(this.ctx.destination);
    const len = this.ctx.sampleRate;
    this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  },
  tone({ f = 440, f2 = 0, d = 0.2, type = 'sine', v = 0.2, at = 0, vib = 0, vibF = 8, lp = 0 }) {
    if (!this.ctx || !this.on) return;
    const c = this.ctx, t0 = c.currentTime + at;
    const o = c.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f, t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + d);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(v, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    let node = o;
    if (lp) { const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; o.connect(fl); node = fl; }
    node.connect(g);
    g.connect(this.out);
    if (vib) {
      const l = c.createOscillator(), lg = c.createGain();
      l.frequency.value = vibF; lg.gain.value = vib;
      l.connect(lg); lg.connect(o.frequency);
      l.start(t0); l.stop(t0 + d + 0.05);
    }
    o.start(t0);
    o.stop(t0 + d + 0.05);
  },
  noise({ d = 0.3, v = 0.15, at = 0, f = 1200, f2 = 0 }) {
    if (!this.ctx || !this.on) return;
    const c = this.ctx, t0 = c.currentTime + at;
    const s = c.createBufferSource();
    s.buffer = this.noiseBuf;
    const fl = c.createBiquadFilter();
    fl.type = 'bandpass';
    fl.Q.value = 1.2;
    fl.frequency.setValueAtTime(f, t0);
    if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t0 + d);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(v, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    s.connect(fl); fl.connect(g); g.connect(this.out);
    s.start(t0);
    s.stop(t0 + d + 0.05);
  },
  jump() { this.tone({ f: 380, f2: 760, d: 0.14, type: 'square', v: 0.07, lp: 2200 }); },
  boing() { this.tone({ f: 140, f2: 620, d: 0.45, type: 'sine', v: 0.32, vib: 35, vibF: 16 }); this.tone({ f: 280, f2: 900, d: 0.3, type: 'triangle', v: 0.08 }); },
  correct() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone({ f, d: 0.22, type: 'triangle', v: 0.2, at: i * 0.08 }));
    this.tone({ f: 1318.5, d: 0.55, type: 'sine', v: 0.14, at: 0.34 });
  },
  wrong() {
    this.tone({ f: 520, f2: 130, d: 0.8, type: 'sawtooth', v: 0.14, vib: 50, vibF: 11, lp: 1400 });
    this.tone({ f: 260, f2: 85, d: 0.75, type: 'sine', v: 0.22, vib: 25, vibF: 11 });
  },
  key() { [1318.5, 1567.98, 2093, 2637].forEach((f, i) => this.tone({ f, d: 0.4, type: 'triangle', v: 0.13, at: i * 0.07 })); },
  star() { [880, 1174.66, 1396.91, 1760, 2349.32].forEach((f, i) => this.tone({ f, d: 0.32, type: 'sine', v: 0.13, at: i * 0.05 })); },
  gate() {
    this.tone({ f: 110, f2: 70, d: 1.1, type: 'sawtooth', v: 0.1, lp: 420 });
    this.noise({ d: 1.0, v: 0.06, f: 300 });
    [659.25, 783.99, 987.77].forEach((f, i) => this.tone({ f, d: 0.4, type: 'triangle', v: 0.1, at: 0.5 + i * 0.1 }));
  },
  boost() { this.noise({ d: 0.45, v: 0.16, f: 500, f2: 3200 }); this.tone({ f: 300, f2: 1200, d: 0.35, type: 'square', v: 0.04, lp: 1800 }); },
  cider() { for (let i = 0; i < 5; i++) this.tone({ f: 900 + Math.random() * 900, d: 0.08, type: 'sine', v: 0.08, at: i * 0.04 }); },
  poof() { this.noise({ d: 0.35, v: 0.14, f: 900, f2: 200 }); },
  check() { this.tone({ f: 783.99, d: 0.12, type: 'triangle', v: 0.14 }); this.tone({ f: 1174.66, d: 0.28, type: 'triangle', v: 0.14, at: 0.1 }); },
  click() { this.tone({ f: 660, d: 0.06, type: 'triangle', v: 0.08 }); },
  vanish() { this.tone({ f: 1400, f2: 300, d: 0.28, type: 'sine', v: 0.06 }); },
  hint() { [1046.5, 1318.5, 1567.98].forEach((f, i) => this.tone({ f, d: 0.25, type: 'sine', v: 0.1, at: i * 0.05 })); },
  bossHit() { this.tone({ f: 220, f2: 70, d: 0.35, type: 'square', v: 0.1, lp: 900 }); this.noise({ d: 0.25, v: 0.1, f: 600, f2: 150 }); },
  yawn() { this.tone({ f: 330, f2: 120, d: 1.0, type: 'sawtooth', v: 0.08, vib: 12, vibF: 5, lp: 700 }); },
  portal() { this.noise({ d: 0.9, v: 0.1, f: 300, f2: 2500 }); [523.25, 783.99, 1046.5, 1567.98].forEach((f, i) => this.tone({ f, d: 0.35, type: 'sine', v: 0.1, at: 0.2 + i * 0.09 })); },
  fanfare() {
    const n = [523.25, 523.25, 783.99, 1046.5, 987.77, 1046.5, 1318.5];
    const tt = [0, 0.14, 0.28, 0.5, 0.78, 0.92, 1.1];
    n.forEach((f, i) => { this.tone({ f, d: i === 6 ? 1.0 : 0.22, type: 'triangle', v: 0.16, at: tt[i] }); this.tone({ f: f / 2, d: 0.3, type: 'sine', v: 0.08, at: tt[i] }); });
  },
  // ---- 방 물건 효과음 ----
  paper() { this.noise({ d: 0.22, v: 0.09, f: 3000, f2: 1400 }); this.noise({ d: 0.15, v: 0.06, f: 2200, at: 0.12 }); },
  step() { [0, 0.18].forEach((t) => { this.tone({ f: 150, f2: 90, d: 0.1, type: 'sine', v: 0.16, at: t }); this.noise({ d: 0.06, v: 0.05, f: 500, at: t }); }); },
  drawer() { this.noise({ d: 0.35, v: 0.1, f: 700, f2: 380 }); this.tone({ f: 200, d: 0.08, type: 'square', v: 0.05, lp: 800, at: 0.32 }); },
  creak() { this.tone({ f: 420, f2: 260, d: 0.6, type: 'sawtooth', v: 0.05, vib: 40, vibF: 18, lp: 1200 }); },
  ding() { [1568, 2093].forEach((f, i) => this.tone({ f, d: 1.1, type: 'sine', v: 0.12, at: i * 0.02 })); this.tone({ f: 3136, d: 0.6, type: 'sine', v: 0.04 }); },
  coin() { this.tone({ f: 988, d: 0.08, type: 'square', v: 0.06, lp: 4000 }); this.tone({ f: 1319, d: 0.35, type: 'square', v: 0.06, lp: 4000, at: 0.08 }); },
  register() { this.tone({ f: 2093, d: 0.5, type: 'sine', v: 0.1 }); this.tone({ f: 2637, d: 0.5, type: 'sine', v: 0.08, at: 0.05 }); this.noise({ d: 0.25, v: 0.08, f: 900, at: 0.05 }); },
  gumball() { for (let i = 0; i < 7; i++) this.tone({ f: 500 + i * 60, d: 0.05, type: 'square', v: 0.04, lp: 2500, at: i * 0.07 }); this.tone({ f: 300, f2: 180, d: 0.2, type: 'sine', v: 0.12, at: 0.55 }); },
  clunk() { this.tone({ f: 120, f2: 60, d: 0.3, type: 'square', v: 0.1, lp: 500 }); this.noise({ d: 0.2, v: 0.12, f: 400 }); },
  machine() { this.clunk(); for (let i = 0; i < 8; i++) this.tone({ f: 180, d: 0.06, type: 'square', v: 0.05, lp: 900, at: 0.3 + i * 0.12 }); this.tone({ f: 55, f2: 110, d: 1.2, type: 'sawtooth', v: 0.06, lp: 400, at: 0.3 }); },
  power() { this.tone({ f: 60, f2: 240, d: 0.9, type: 'sawtooth', v: 0.07, lp: 700 }); this.noise({ d: 0.5, v: 0.05, f: 4000, at: 0.1 }); [880, 1320].forEach((f, i) => this.tone({ f, d: 0.4, type: 'sine', v: 0.08, at: 0.6 + i * 0.1 })); },
  tick() { this.tone({ f: 2400, d: 0.03, type: 'square', v: 0.05, lp: 5000 }); this.tone({ f: 1800, d: 0.03, type: 'square', v: 0.04, lp: 5000, at: 0.25 }); },
  bong() { [0, 0.7, 1.4].forEach((t) => { this.tone({ f: 196, d: 1.3, type: 'sine', v: 0.16, at: t }); this.tone({ f: 392, d: 0.9, type: 'triangle', v: 0.05, at: t }); }); },
  shimmer() { for (let i = 0; i < 10; i++) this.tone({ f: 1200 + Math.random() * 1800, d: 0.3, type: 'sine', v: 0.05, at: i * 0.05 }); },
  rainbow() { [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5].forEach((f, i) => this.tone({ f, d: 0.5, type: 'triangle', v: 0.1, at: i * 0.07 })); this.shimmer(); },
  lamp() { this.tone({ f: 1800, d: 0.04, type: 'square', v: 0.06, lp: 4000 }); this.tone({ f: 440, f2: 880, d: 0.4, type: 'sine', v: 0.07, at: 0.05 }); },
  pop() { this.tone({ f: 600, f2: 1400, d: 0.09, type: 'sine', v: 0.12 }); },
  snore() { this.noise({ d: 0.9, v: 0.07, f: 220, f2: 140 }); this.tone({ f: 90, f2: 70, d: 0.9, type: 'sawtooth', v: 0.05, vib: 20, vibF: 22, lp: 300 }); this.noise({ d: 0.7, v: 0.04, f: 1800, f2: 900, at: 1.0 }); },
  alarm() { for (let i = 0; i < 16; i++) { this.tone({ f: 2093, d: 0.06, type: 'square', v: 0.05, lp: 5000, at: i * 0.07 }); this.tone({ f: 2637, d: 0.06, type: 'square', v: 0.04, lp: 5000, at: i * 0.07 + 0.035 }); } },
  oven() { this.tone({ f: 70, d: 1.0, type: 'sawtooth', v: 0.05, lp: 300 }); this.noise({ d: 1.0, v: 0.05, f: 500 }); setTimeout(() => this.ding(), 900); },
  globe() { for (let i = 0; i < 6; i++) this.tone({ f: 300 + i * 40, d: 0.07, type: 'triangle', v: 0.06, at: i * 0.06 }); this.tone({ f: 1319, d: 0.4, type: 'sine', v: 0.1, at: 0.45 }); },
  ladder() { [0, 0.15, 0.3].forEach((t) => this.tone({ f: 260, f2: 200, d: 0.09, type: 'square', v: 0.05, lp: 1000, at: t })); },
  combine() { this.tone({ f: 400, f2: 1200, d: 0.3, type: 'sine', v: 0.1 }); this.shimmer(); },
  search() { this.tone({ f: 520, f2: 880, d: 0.12, type: 'triangle', v: 0.1 }); },
  item() { [784, 1046.5, 1318.5].forEach((f, i) => this.tone({ f, d: 0.25, type: 'triangle', v: 0.12, at: i * 0.06 })); },
  locked() { this.tone({ f: 160, f2: 120, d: 0.18, type: 'square', v: 0.08, lp: 700 }); this.tone({ f: 140, d: 0.12, type: 'square', v: 0.06, lp: 600, at: 0.1 }); },
  dial() { this.tone({ f: 1200, d: 0.04, type: 'square', v: 0.04, lp: 3000 }); },
  unlock() { this.noise({ d: 0.12, v: 0.12, f: 2500 }); [659.25, 987.77].forEach((f, i) => this.tone({ f, d: 0.3, type: 'triangle', v: 0.14, at: 0.08 + i * 0.08 })); },
  fart() { this.tone({ f: 95, f2: 62, d: 0.75, type: 'sawtooth', v: 0.13, vib: 18, vibF: 28, lp: 420 }); this.noise({ d: 0.6, v: 0.07, f: 260, f2: 120 }); this.tone({ f: 70, f2: 150, d: 0.18, type: 'square', v: 0.05, lp: 500, at: 0.62 }); },
  stamp() { this.tone({ f: 170, f2: 70, d: 0.16, type: 'square', v: 0.13, lp: 700 }); this.noise({ d: 0.1, v: 0.12, f: 1600 }); },
  stampMiss() { this.tone({ f: 220, f2: 180, d: 0.12, type: 'triangle', v: 0.06 }); },
  combo(n) { const k = Math.min(n, 9); [0, 4, 7, 12].forEach((st, i) => this.tone({ f: 523.25 * Math.pow(2, (k + st) / 12), d: 0.18, type: 'square', v: 0.06, lp: 3500, at: 0.12 + i * 0.06 })); },
  zap() { this.tone({ f: 1800, f2: 300, d: 0.25, type: 'sawtooth', v: 0.06, lp: 4000 }); this.noise({ d: 0.15, v: 0.06, f: 5000 }); },
  door() { this.tone({ f: 90, f2: 60, d: 0.9, type: 'sawtooth', v: 0.08, lp: 380 }); this.noise({ d: 0.8, v: 0.05, f: 260 }); },
};

// =============================================================
//  배경음악: 마을마다 다른 곡을 겹쳐 이어 붙이며 반복 재생
//  파일: assets/music/<이름>.mp3  (없으면 조용히 넘어감)
// =============================================================
export const Music = {
  vol: 0.34, xf: 2.2, cur: null, bufs: {}, loads: {}, gain: null, live: null, timer: null,
  url: (k) => `assets/music/${k}.mp3`,
  ready() {
    const c = Sound.ctx;
    if (!c) return false;
    if (!this.gain) { this.gain = c.createGain(); this.gain.gain.value = Sound.on ? 1 : 0; this.gain.connect(c.destination); }
    return true;
  },
  load(k) {
    if (this.bufs[k]) return Promise.resolve(this.bufs[k]);
    if (!this.loads[k]) {
      this.loads[k] = fetch(this.url(k)).then((r) => { if (!r.ok) throw new Error(k); return r.arrayBuffer(); })
        .then((a) => new Promise((res, rej) => Sound.ctx.decodeAudioData(a, res, rej)))
        .then((b) => { this.bufs[k] = b; return b; })
        .catch(() => { this.loads[k] = null; return null; });
    }
    return this.loads[k];
  },
  preload(keys) { if (this.ready()) keys.forEach((k) => this.load(k)); },
  play(k) {
    if (k === this.cur) return;
    this.cur = k;
    this.fadeOut();
    if (!k || !this.ready()) return;
    this.load(k).then((b) => { if (b && this.cur === k) this.loop(k, b, Sound.ctx.currentTime + 0.05, true); });
  },
  loop(k, b, t, first) {
    const c = Sound.ctx;
    const src = c.createBufferSource();
    src.buffer = b;
    const g = c.createGain();
    const v = this.vol, xf = Math.min(this.xf, b.duration / 4);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + (first ? 1.2 : xf));
    g.gain.setValueAtTime(v, t + b.duration - xf);
    g.gain.linearRampToValueAtTime(0.0001, t + b.duration);
    src.connect(g); g.connect(this.gain);
    src.start(t);
    src.stop(t + b.duration + 0.05);
    this.live = { src, g };
    const next = t + b.duration - xf;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => { if (this.cur === k) this.loop(k, b, next, false); }, Math.max(0, (next - c.currentTime - 0.6) * 1000));
  },
  fadeOut() {
    clearTimeout(this.timer);
    const L = this.live;
    this.live = null;
    if (!L || !Sound.ctx) return;
    const t = Sound.ctx.currentTime;
    try {
      L.g.gain.cancelScheduledValues(t);
      L.g.gain.setValueAtTime(L.g.gain.value, t);
      L.g.gain.linearRampToValueAtTime(0.0001, t + 0.8);
      L.src.stop(t + 0.9);
    } catch (e) { /* 이미 멈춤 */ }
  },
  // 팝업(퀴즈 등)이 열려 있을 때 조금 작게
  duck(on) { if (this.gain && Sound.ctx) this.gain.gain.setTargetAtTime(Sound.on ? (on ? 0.55 : 1) : 0, Sound.ctx.currentTime, 0.2); },
  mute() { if (this.gain && Sound.ctx) this.gain.gain.setTargetAtTime(Sound.on ? 1 : 0, Sound.ctx.currentTime, 0.05); },
};
