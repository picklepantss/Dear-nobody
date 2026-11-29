'use strict';
// pen, handwriting, input, synth sound, doodles, platforms, background doodles
// ---------- basics ----------
const TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const CSSV = getComputedStyle(document.documentElement), cv = n => CSSV.getPropertyValue(n).trim();
const INK = cv('--ink') || '#f2efff', DIM = cv('--ink-dim') || '#77738c', RED = cv('--gel-red') || '#ef4d6b';
const PAPER = cv('--paper') || '#0b0b0f', RULE = cv('--rule') || '#171b27';
const FACE = { hand: cv('--hand') || 'cursive', scrawl: cv('--scrawl') || 'cursive' };
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const now = () => performance.now() / 1000;
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hash(n) { n = (n ^ 61) ^ (n >>> 16); n = n + (n << 3) | 0; n ^= n >>> 4; n = Math.imul(n, 0x27d4eb2d); n ^= n >>> 15; return n >>> 0; }
function strHash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

// ---------- the pen: every line is re-drawn with fresh wobble 8x a second ("line boil") ----------
const Pen = {
  c: null, boil: 0, r: Math.random, w: 1.2, S: [], wmul: 1,
  begin(seed, w) { this.seed(seed); this.w = w == null ? 1.2 : w; this.S = []; return this; },
  seed(seed) { this.r = mulberry32(hash(((seed | 0) * 31 + this.boil * 977) | 0)); return this; },
  j() { return (this.r() - .5) * 2 * this.w; },
  pts(a) { const s = new Array(a.length); for (let i = 0; i < a.length; i += 2) { s[i] = a[i] + this.j(); s[i + 1] = a[i + 1] + this.j(); } this.S.push(s); return this; },
  line(x1, y1, x2, y2, o) {
    o = o == null ? 2.5 : o;
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    const a0 = o * this.r(), a1 = o * this.r();
    x1 -= ux * a0; y1 -= uy * a0; x2 += ux * a1; y2 += uy * a1;
    const n = Math.max(1, Math.ceil(L / 14)), bow = (this.r() - .5) * Math.min(5, L * .03), a = [];
    for (let i = 0; i <= n; i++) { const t = i / n, b = Math.sin(t * Math.PI) * bow; a.push(lerp(x1, x2, t) - uy * b, lerp(y1, y2, t) + ux * b); }
    return this.pts(a);
  },
  poly(p, closed) {
    const a = [], N = p.length / 2, segs = closed ? N : N - 1;
    for (let i = 0; i < segs; i++) {
      const x1 = p[i * 2], y1 = p[i * 2 + 1], k = ((i + 1) % N) * 2, x2 = p[k], y2 = p[k + 1];
      const n = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 14));
      for (let s = i ? 1 : 0; s <= n; s++) { const t = s / n; a.push(lerp(x1, x2, t), lerp(y1, y2, t)); }
    }
    if (closed) a.push(a[2], a[3]);
    return this.pts(a);
  },
  rect(x, y, w, h) { this.line(x, y, x + w, y); this.line(x + w, y, x + w, y + h); this.line(x + w, y + h, x, y + h); return this.line(x, y + h, x, y); },
  circ(cx, cy, rx, ry, a0, a1) {
    ry = ry || rx; a0 = a0 || 0; if (a1 == null) a1 = TAU + .4;
    const n = Math.max(8, Math.ceil((rx + ry) * Math.abs(a1 - a0) / 10)), off = a1 - a0 > TAU ? this.r() * TAU : 0, a = [];
    for (let i = 0; i <= n; i++) { const t = off + a0 + (a1 - a0) * i / n, k = 1 + (this.r() - .5) * .07; a.push(cx + Math.cos(t) * rx * k, cy + Math.sin(t) * ry * k); }
    return this.pts(a);
  },
  heart(cx, cy, s) {
    const a = [];
    for (let i = 0; i <= 28; i++) { const t = i / 28 * TAU, x = 16 * Math.pow(Math.sin(t), 3), y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t); a.push(cx + x * s / 16, cy - y * s / 16); }
    return this.pts(a);
  },
  star(cx, cy, r) { const a = []; for (let i = 0; i <= 5; i++) { const t = -Math.PI / 2 + i * TAU * 2 / 5; a.push(cx + Math.cos(t) * r, cy + Math.sin(t) * r); } return this.poly(a, false); },
  zig(x, y, w, h, step) { const a = []; let up = 1; for (let xx = x; xx <= x + w + .1; xx += step) { a.push(xx, up ? y : y + h); up ^= 1; } return this.poly(a, false); },
  // diagonal hatching anchored to the world grid so it doesn't crawl while the camera moves
  hatch(x, y, w, h, gap) {
    gap = gap || 8;
    for (let s = Math.floor((x - h) / gap) * gap; s < x + w; s += gap) {
      let x1 = s, y1 = y + h, x2 = s + h, y2 = y;
      if (x1 < x) { y1 -= x - x1; x1 = x; }
      if (x2 > x + w) { y2 += x2 - (x + w); x2 = x + w; }
      if (x2 - x1 > 2) { this.seed(s * 7 + y); this.line(x1, y1, x2, y2, 0); }
    }
    return this;
  },
  scribble(cx, cy, r, n) { const a = []; let g = this.r() * TAU; for (let i = 0; i < n; i++) { g += .6 + this.r() * 1.8; const q = r * (.3 + this.r() * .7); a.push(cx + Math.cos(g) * q, cy + Math.sin(g) * q * .92); } this.S.push(a); return this; },
  draw(p, col, lw, al) {
    const c = this.c, S = this.S;
    if (p == null) p = 1;
    if (!S.length || p <= 0) { this.S = []; return; }
    let tot = 0; for (const s of S) tot += s.length / 2;
    let lim = p >= 1 ? 1e9 : Math.floor(tot * p);
    c.strokeStyle = col || INK; c.lineWidth = lw || 2; c.globalAlpha = al == null ? 1 : al;
    c.beginPath();
    for (const s of S) {
      if (lim < 2) break;
      const n = s.length / 2, m = Math.min(n, lim); lim -= m;
      c.moveTo(s[0], s[1]);
      for (let i = 1; i < m - 1; i++) { const x = s[i * 2], y = s[i * 2 + 1]; c.quadraticCurveTo(x, y, (x + s[i * 2 + 2]) / 2, (y + s[i * 2 + 3]) / 2); }
      c.lineTo(s[(m - 1) * 2], s[(m - 1) * 2 + 1]);
    }
    c.stroke(); c.globalAlpha = 1; this.S = [];
  }
};
// on the ink layer, "paper" fills erase the ink behind them, so the real paper (and its lines) shows through
function fillPoly(p, col, al) { const c = Pen.c, er = col === PAPER && typeof ctxMain !== 'undefined' && c !== ctxMain; c.globalAlpha = al == null ? 1 : al; c.fillStyle = col; if (er) c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fill(); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; }
function fillCirc(x, y, r, col, al) { const c = Pen.c, er = col === PAPER && typeof ctxMain !== 'undefined' && c !== ctxMain; c.globalAlpha = al == null ? 1 : al; c.fillStyle = col; if (er) c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; }

// ---------- handwriting: per-letter wobble, reveal by character count ----------
// markup: ~struck out~  _underlined_  ^red gel pen^
const Hand = {
  wc: new Map(), pc: new Map(),
  parse(str) {
    let r = this.pc.get(str); if (r) return r;
    r = []; let st = 0, ul = 0, red = 0;
    for (const ch of str) { if (ch === '~') { st ^= 1; continue; } if (ch === '_') { ul ^= 1; continue; } if (ch === '^') { red ^= 1; continue; } r.push({ ch, st, ul, red }); }
    this.pc.set(str, r); return r;
  },
  cw(c, font, ch) { const k = font + ch; let w = this.wc.get(k); if (w == null) { c.font = font; w = c.measureText(ch).width; this.wc.set(k, w); } return w; },
  len(str) { return this.parse(str).length; },
  width(c, str, sz, face) { const font = sz + 'px ' + (face || FACE.hand); let w = 0; for (const g of this.parse(str)) w += this.cw(c, font, g.ch); return w; },
  write(c, str, x, y, sz, n, o) {
    o = o || {};
    const face = o.face || FACE.hand, font = sz + 'px ' + face, gl = this.parse(str), col = o.col || INK, al = o.alpha == null ? 1 : o.alpha;
    if (n == null) n = 1e9;
    if (o.align && o.align !== 'left') { let w = 0; for (const g of gl) w += this.cw(c, font, g.ch); x -= o.align === 'center' ? w / 2 : w; }
    const rng = mulberry32(hash((o.seed || strHash(str)) + Pen.boil * 7)), wob = o.wob == null ? 1 : o.wob;
    c.font = font; c.textBaseline = 'alphabetic'; c.globalAlpha = al;
    let cx = x, run = null; const marks = [];
    for (let i = 0; i < gl.length && i < n; i++) {
      const g = gl[i], w = this.cw(c, font, g.ch), r1 = rng(), r2 = rng();
      if (g.ch !== ' ') {
        c.save(); c.translate(cx + w / 2, y + (r2 - .5) * sz * .06 * wob); c.rotate((r1 - .5) * .1 * wob);
        c.fillStyle = g.red ? RED : col; c.fillText(g.ch, -w / 2, 0); c.restore();
      }
      if (g.st || g.ul) {
        const key = g.st + '' + g.ul + g.red;
        if (run && run.key === key && run.end === cx) run.end = cx + w; else { run = { key, st: g.st, ul: g.ul, red: g.red, a: cx, end: cx + w }; marks.push(run); }
      }
      cx += w;
    }
    c.globalAlpha = 1;
    for (const m of marks) {
      Pen.begin(hash(m.a | 0), .7);
      if (m.st) { Pen.line(m.a - 2, y - sz * .26, m.end + 2, y - sz * .31, 1); Pen.line(m.end + 1, y - sz * .36, m.a - 1, y - sz * .2, 1); }
      if (m.ul) Pen.line(m.a, y + sz * .12, m.end, y + sz * .1, 2);
      Pen.draw(1, m.red ? RED : col, Math.max(1.4, sz * .055), al);
    }
    return cx - x;
  }
};

// ---------- input ----------
const Input = {
  l: 0, r: 0, jHeld: 0, jAt: -9, tapAt: -9,
  set(k, down) {
    if (k === 'l') this.l = down; else if (k === 'r') this.r = down;
    else if (k === 'j') { if (down && !this.jHeld) this.jAt = now(); this.jHeld = down; }
  },
  clear() { this.l = this.r = this.jHeld = 0; this.jAt = -9; }
};

// ---------- sound: tiny synths, nothing loaded ----------
const Snd = {
  a: null, m: null, on: true, nb: null, rain: null, wantRain: false,
  init() {
    if (this.a) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      this.a = new AC(); this.m = this.a.createGain(); this.m.gain.value = this.on ? .8 : 0; this.m.connect(this.a.destination);
      const n = this.a.sampleRate; this.nb = this.a.createBuffer(1, n, n); const d = this.nb.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) { this.a = null; }
  },
  wake() { // v26: iphones only unlock web audio from a finished tap, and only keep it if something plays right then
    try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch (e) { } // plays even with the ringer off
    this.init(); if (!this.a) return; if (this.a.state !== 'running') this.a.resume();
    if (!this.unlocked) { try { const b = this.a.createBuffer(1, 1, 22050), s = this.a.createBufferSource(); s.buffer = b; s.connect(this.a.destination); s.start(0); this.unlocked = true; } catch (e) { } }
    this.rainOn(this.wantRain);
  },
  setOn(v) { this.on = v; if (this.m) this.m.gain.setTargetAtTime(v ? .8 : 0, this.a.currentTime, .05); },
  tone(f, d, type, vol, f2, t) {
    const a = this.a; if (!a) return; t = t || a.currentTime;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(this.m); o.start(t); o.stop(t + d + .05);
  },
  noise(d, vol, freq, q, t, type) {
    const a = this.a; if (!a) return; t = t || a.currentTime;
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = this.nb; f.type = type || 'bandpass'; f.frequency.value = freq; f.Q.value = q || 1;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    s.connect(f); f.connect(g); g.connect(this.m); s.start(t, Math.random() * .5); s.stop(t + d + .05);
  },
  sfx(n) {
    if (!this.a || !this.on) return; const t = this.a.currentTime;
    switch (n) {
      case 'jump': this.noise(.08, .1, 2600, 1.5); this.tone(330, .12, 'triangle', .05, 520); break;
      case 'heart': this.tone(659, .18, 'sine', .08); this.tone(988, .32, 'sine', .06, 0, t + .08); break;
      case 'stomp': this.tone(150, .18, 'square', .05, 60); this.noise(.12, .1, 500, .8); break;
      case 'die': this.noise(.45, .16, 1800, .6); this.tone(300, .45, 'sawtooth', .04, 80); break;
      case 'boing': this.tone(170, .28, 'triangle', .1, 560); break;
      case 'page': this.noise(.55, .1, 2800, .4, 0, 'highpass'); break;
      case 'scratch': this.noise(.03, .02, 4200, 2); break;
      case 'check': this.tone(523, .15, 'triangle', .06); this.tone(784, .28, 'triangle', .05, 0, t + .1); break;
    }
  },
  rainOn(v) {
    this.wantRain = v; const a = this.a; if (!a) return;
    if (v && !this.rain) {
      const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      s.buffer = this.nb; s.loop = true; f.type = 'lowpass'; f.frequency.value = 1500;
      g.gain.value = 0; g.gain.setTargetAtTime(.07, a.currentTime, .8);
      s.connect(f); f.connect(g); g.connect(this.m); s.start(); this.rain = { s, g };
    } else if (!v && this.rain) {
      const r = this.rain; r.g.gain.setTargetAtTime(0, a.currentTime, .3);
      setTimeout(() => { try { r.s.stop(); } catch (e) { } }, 1500); this.rain = null;
    }
  }
};

// little chord loops; each diary entry gets its own mood
const Music = {
  cfg: null, step: 0, next: 0, iv: 0,
  set(cfg) { this.cfg = cfg; this.step = 0; if (!this.iv) this.iv = setInterval(() => this.tick(), 50); },
  tick() {
    const a = Snd.a; if (!a || !this.cfg || !Snd.on || a.state !== 'running') return;
    const sp = 60 / this.cfg.bpm / 2;
    if (this.next < a.currentTime) this.next = a.currentTime + .05;
    while (this.next < a.currentTime + .2) { this.note(this.step, this.next); this.next += sp; this.step++; }
  },
  note(s, t) {
    const c = this.cfg, ch = c.prog[Math.floor(s / 8) % c.prog.length], i = s % 8, hz = m => 440 * Math.pow(2, (m - 69) / 12);
    const pat = c.pat || [0, 1, 2, 1, 0, 2, 1, 2], o = c.oct || 0, v = c.vol || .03;
    Snd.tone(hz(ch[pat[i]] + o + (i === 5 && !c.drums ? 12 : 0)), c.len || .55, c.wave || 'triangle', v, 0, t);
    if (i === 0) Snd.tone(hz(ch[0] - 12 + Math.min(o, 0)), 1.5, 'sine', v * 1.4, 0, t);
    if (c.drums) {
      if (i === 0 || i === 4 || (c.drums > 1 && i === 7)) Snd.tone(120, .16, 'sine', .13, 40, t);
      if (i === 2 || i === 6) Snd.noise(.13, .06, 1800, .7, t);
      Snd.noise(.03, .018, 7000, 1, t);
    }
  }
};
const SONGS = {
  title: { bpm: 70, prog: [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]], oct: 12, vol: .028, wave: 'sine' },
  school: { bpm: 92, prog: [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]], oct: 12, vol: .026 },
  room: { bpm: 76, prog: [[52, 55, 59], [48, 52, 55], [55, 59, 62], [50, 54, 57]], oct: 12, vol: .03, wave: 'sine' },
  rain: { bpm: 84, prog: [[50, 53, 57], [46, 50, 53], [53, 57, 60], [48, 52, 55]], oct: 12, vol: .026 },
  show: { bpm: 152, prog: [[52, 59, 64], [48, 55, 60], [55, 62, 67], [50, 57, 62]], wave: 'sawtooth', vol: .014, drums: 2, len: .16, pat: [0, 1, 2, 1, 0, 1, 2, 1] },
  loud: { bpm: 144, prog: [[57, 60, 64], [55, 59, 62], [53, 57, 60], [52, 56, 59]], wave: 'square', vol: .011, drums: 1, len: .14, oct: 12 },
  end: { bpm: 80, prog: [[48, 52, 55], [55, 59, 62], [57, 60, 64], [53, 57, 60]], oct: 12, vol: .03, wave: 'sine' }
};
// ---------- doodles ----------
// the kid: feet at (x,y). poses: stand run jump fall sit wave
function drawKid(K) {
  const f = K.f || 1, x = K.x, y = K.y, pose = K.pose || 'stand', ph = K.ph || 0, id = K.id || 7, al = K.al == null ? 1 : K.al;
  const hipY = pose === 'sit' ? y : y - 15, shY = hipY - 14, hx = x + f, hy = shY - 10;
  let L1, L2, A1, A2;
  if (pose === 'run') {
    const a = Math.sin(ph), b = Math.cos(ph);
    L1 = [x - 2, hipY, x + a * 5 + f * 2, hipY + 8 - Math.max(0, b) * 3, x + a * 9, y - Math.max(0, b) * 5];
    L2 = [x + 2, hipY, x - a * 5 + f * 2, hipY + 8 - Math.max(0, -b) * 3, x - a * 9, y - Math.max(0, -b) * 5];
    A1 = [x - 5, shY + 2, x - 5 - a * 5, shY + 8, x - 4 - a * 9, shY + 12];
    A2 = [x + 5, shY + 2, x + 5 + a * 5, shY + 8, x + 4 + a * 9, shY + 12];
  } else if (pose === 'jump' || pose === 'fall') {
    if (pose === 'jump') { L1 = [x - 2, hipY, x + f * 5, hipY + 6, x - f, y - 3]; L2 = [x + 2, hipY, x + f * 7, hipY + 9, x + f * 3, y - 1]; }
    else { L1 = [x - 2, hipY, x - 4, hipY + 8, x - 6, y]; L2 = [x + 2, hipY, x + 5, hipY + 7, x + 7, y - 2]; }
    A1 = [x - 5, shY + 2, x - 11, shY - 3, x - 14, shY - 9]; A2 = [x + 5, shY + 2, x + 11, shY - 3, x + 14, shY - 9];
  } else if (pose === 'sit') {
    const sw = Math.sin(ph) * 3;
    L1 = [x - 3, hipY, x - 4, hipY + 6, x - 4 + sw, hipY + 15]; L2 = [x + 3, hipY, x + 4, hipY + 6, x + 4 - sw, hipY + 15];
    A1 = [x - 5, shY + 2, x - 8, shY + 9, x - 9, hipY]; A2 = [x + 5, shY + 2, x + 8, shY + 9, x + 9, hipY];
  } else {
    L1 = [x - 2, hipY, x - 3, hipY + 8, x - 4, y]; L2 = [x + 2, hipY, x + 3, hipY + 8, x + 4, y];
    if (pose === 'wave') { const w = Math.sin((K.t || 0) * 9) * 4; A1 = [x - 5, shY + 2, x - 6, shY + 8, x - 5, shY + 13]; A2 = [x + 5 * f, shY + 2, x + 11 * f, shY - 4, x + (12 + w) * f, shY - 12]; }
    else { A1 = [x - 5, shY + 2, x - 6, shY + 8, x - 3, hipY - 4]; A2 = [x + 5, shY + 2, x + 6, shY + 8, x + 3, hipY - 4]; }
  }
  // legs + sneakers
  Pen.begin(id, .6).poly(L1).poly(L2);
  Pen.line(L1[4], L1[5], L1[4] + f * 5, L1[5], 0).line(L2[4], L2[5], L2[4] + f * 5, L2[5], 0);
  Pen.draw(1, INK, 2, al);
  // hoodie (or band tee for wren)
  const tor = [x - 6, shY, x + 6, shY, x + 8, hipY + 1, x - 8, hipY + 1];
  fillPoly(tor, PAPER, al);
  Pen.begin(id + 1, .6).poly(tor, true);
  if (K.tee) Pen.star(x + f, shY + 7, 3.4);
  else { Pen.line(x - 4, hipY - 4, x + 4, hipY - 4, 0).line(x - 1.5, shY + 1, x - 2, shY + 6, 0).line(x + 1.5, shY + 1, x + 2, shY + 6, 0); Pen.circ(x - f * 5, shY - 1, 4, 3, Math.PI * .9, Math.PI * 1.95); }
  Pen.poly(A1).poly(A2);
  if (K.stripes) for (const A of [A1, A2]) for (let k = 1; k <= 3; k++) { const t = .45 + k * .17, mx = lerp(A[2], A[4], t), my = lerp(A[3], A[5], t); Pen.line(mx - 2.5, my - 1, mx + 2.5, my + 1, 0); }
  Pen.draw(1, INK, 2, al);
  // head + face
  fillCirc(hx, hy, 8.5, PAPER, al);
  Pen.begin(id + 2, .5).circ(hx, hy, 8.5);
  const ex = hx + f * 3.2, ey = hy + 1;
  Pen.line(ex - 1.8, ey, ex + 1.8, ey + .3, 0).line(ex + f * 1.8, ey, ex + f * 3.8, ey - 1.8, 0);
  Pen.line(hx + f * 1.2, hy + 5.2, hx + f * 3.6, hy + 5, 0);
  Pen.draw(1, INK, 1.7, al);
  fillCirc(ex, ey + 1, 1.2, INK, al);
  // hair: side fringe for the kid, blunt bob + clip for wren. hatched so it reads as black hair
  const H = K.wren
    ? [-10, 6, -10.5, -4, -7, -10.5, 0, -12.5, 7, -10.5, 10.5, -4, 10, 6, 7, 6, 7, -3, -6.5, -3, -7, 6]
    : [7, -4, 5, -9, 0, -11.5, -5, -12.5, -9, -9.5, -12, -5, -14, -1, -11, 0, -12, 5, -8, 5, -6.5, 7.5, -3.5, 2, 0, -1, 4, -3];
  const hp = []; for (let i = 0; i < H.length; i += 2) hp.push(hx + H[i] * f, hy + H[i + 1]);
  const c = Pen.c;
  fillPoly(hp, PAPER, al);
  c.save(); c.beginPath(); c.moveTo(hp[0], hp[1]); for (let i = 2; i < hp.length; i += 2) c.lineTo(hp[i], hp[i + 1]); c.closePath(); c.clip();
  Pen.begin(id + 3, .4).hatch(hx - 15, hy - 14, 30, 22, 2.6); Pen.draw(1, INK, 1, al * .8);
  c.restore();
  Pen.begin(id + 4, .45).poly(hp, true);
  if (K.wren) Pen.line(hx + 3 * f, hy - 9, hx + 7 * f, hy - 6, 0).line(hx + 7 * f, hy - 9, hx + 3 * f, hy - 6, 0);
  Pen.draw(1, INK, 1.8, al);
}

function drawScrib(e) {
  const cy = e.y - 15, d = e.dir || 1, ph = e.ph || 0;
  Pen.begin(e.id, .3).scribble(e.x, cy, 15, 16); Pen.draw(1, INK, 1.5);
  Pen.begin(e.id + 3, .5).line(e.x - 5, cy + 11, e.x - 6 + Math.sin(ph) * 3, e.y, 0).line(e.x + 5, cy + 11, e.x + 6 - Math.sin(ph) * 3, e.y, 0);
  fillCirc(e.x - 4 + d * 2, cy, 4, PAPER); fillCirc(e.x + 4 + d * 2, cy, 4, PAPER);
  Pen.line(e.x - 9 + d * 2, cy - 6, e.x - 2 + d * 2, cy - 3, 0).line(e.x + 9 + d * 2, cy - 6, e.x + 2 + d * 2, cy - 3, 0);
  Pen.draw(1, INK, 2);
  fillCirc(e.x - 4 + d * 2, cy, 1.8, INK); fillCirc(e.x + 4 + d * 2, cy, 1.8, INK);
}
function drawUnravel(e, k) { // foe being erased, k 0..1
  Pen.begin(e.id, .3 + k * 3);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + k; Pen.line(e.x + Math.cos(a) * 8 * (1 + k * 3), e.y - 15 + Math.sin(a) * 8 * (1 + k * 3), e.x + Math.cos(a) * 16 * (1 + k * 3), e.y - 15 + Math.sin(a) * 16 * (1 + k * 3), 0); }
  Pen.draw(1, INK, 1.5, 1 - k);
}
function drawWord(e, c) {
  const sz = e.sz || 30;
  Hand.write(c, e.txt, e.x, e.y, sz, null, { wob: 2.4, align: 'center', seed: e.id });
  Pen.begin(e.id + 9, 1.4);
  const w = e.w || 60;
  Pen.line(e.x - w / 2 - 12, e.y - sz * .6, e.x - w / 2 - 4, e.y - sz * .45, 0).line(e.x - w / 2 - 13, e.y - sz * .25, e.x - w / 2 - 5, e.y - sz * .25, 0);
  Pen.line(e.x + w / 2 + 12, e.y - sz * .6, e.x + w / 2 + 4, e.y - sz * .45, 0).line(e.x + w / 2 + 13, e.y - sz * .25, e.x + w / 2 + 5, e.y - sz * .25, 0);
  Pen.draw(1, INK, 1.6, .8);
}
function drawHeart(h, t) {
  const y = h.y + Math.sin(t * 2.4 + h.x * .01) * 4;
  Pen.begin(h.id, .6).heart(h.x, y, 10);
  Pen.line(h.x, y - 6, h.x - 2.5, y - 1, 0).line(h.x - 2.5, y - 1, h.x + 2, y + 2, 0).line(h.x + 2, y + 2, h.x - 1, y + 7, 0);
  Pen.draw(1, RED, 2);
}
function drawCandle(k, t) {
  const x = k.x, y = k.y;
  Pen.begin(k.id, .5).rect(x - 4, y - 20, 8, 20).line(x, y - 20, x, y - 25, 0).line(x - 4, y - 16, x - 4, y - 11, 0);
  Pen.line(x - 9, y, x + 9, y, 1);
  Pen.draw(1, INK, 1.8);
  if (k.lit) {
    const fl = Math.sin(t * 13) * 1.2 + Math.sin(t * 7.3);
    Pen.begin(k.id + 1, .5).poly([x - 3.5, y - 28, x + fl, y - 39, x + 3.5, y - 28, x, y - 24, x - 3.5, y - 28], false); Pen.draw(1, RED, 1.8);
    Pen.begin(k.id + 2, .8).circ(x, y - 31, 11, 11, 0, TAU).circ(x, y - 31, 17, 17, 0, TAU); Pen.draw(1, INK, 1, .14);
  } else {
    Pen.begin(k.id + 1, .6).poly([x, y - 26, x + 3, y - 31, x - 2, y - 36, x + 2, y - 42], false); Pen.draw(1, DIM, 1.4, .7);
  }
}
function drawSpikes(z) {
  Pen.begin(z.id, .7).zig(z.x, z.y - 14, z.w, 14, 10).zig(z.x + 3, z.y - 11, z.w - 6, 11, 10).line(z.x, z.y, z.x + z.w, z.y, 0);
  Pen.draw(1, INK, 1.8);
}
function drawGoal(g, c, t) {
  const x = g.x, y = g.y;
  Pen.begin(901, .8).line(x, y, x, y - 92, 1);
  Pen.poly([x - 6, y - 104, x + 70, y - 104, x + 88, y - 87, x + 70, y - 70, x - 6, y - 70], true);
  Pen.draw(1, INK, 2.2);
  Hand.write(c, 'next page', x + 6, y - 79, 24, null, { seed: 77 });
  const b = Math.sin(t * 4) * 3;
  Pen.begin(902, .6).line(x + 100 + b, y - 87, x + 124 + b, y - 87, 0).line(x + 116 + b, y - 95, x + 125 + b, y - 87, 0).line(x + 116 + b, y - 79, x + 125 + b, y - 87, 0);
  Pen.draw(1, INK, 2);
}

// ---------- platforms ----------
function drawPlat(q, p, view, c) {
  const st = q.st || '';
  if (q.t === 'g') {
    const a = Math.max(q.x, view.x0), b = Math.min(q.x + q.w, view.x1); if (b <= a) return;
    Pen.begin(q.id, 1);
    for (let cx = Math.floor(a / 140) * 140; cx < b; cx += 140) { Pen.seed(q.id * 977 + cx); Pen.line(Math.max(cx, q.x), q.y, Math.min(cx + 143, q.x + q.w), q.y, 0); }
    if (q.x >= view.x0 - 5) Pen.line(q.x, q.y - 1, q.x - 2, q.y + 70, 1);
    if (q.x + q.w <= view.x1 + 5) Pen.line(q.x + q.w, q.y - 1, q.x + q.w + 2, q.y + 70, 1);
    Pen.draw(p, INK, 2.6);
    Pen.begin(q.id + 1, .8).hatch(a, q.y + 6, b - a, 34, 9); Pen.draw(p, DIM, 1.4);
    Pen.begin(q.id + 2, .8).hatch(a, q.y + 44, b - a, 22, 18); Pen.draw(p, DIM, 1.2, .5);
    return;
  }
  const x = q.x, y = q.y, w = q.w, h = q.h;
  if (q.t === 's') { // speaker = spring
    const sq = (q.sq || 0) * 8, yy = y + sq, hh = h - sq;
    fillPoly([x, yy, x + w, yy, x + w, y + h, x, y + h], PAPER);
    Pen.begin(q.id, .7).rect(x, yy, w, hh).circ(x + w / 2, yy + hh * .55, hh * .32).circ(x + w / 2, yy + hh * .55, hh * .1).line(x + 5, yy + 5, x + w - 5, yy + 5, 0);
    Pen.draw(p, INK, 2);
    return;
  }
  if (q.t === 'b') {
    fillPoly([x, y, x + w, y, x + w, y + h, x, y + h], PAPER);
    Pen.begin(q.id, .9).rect(x, y, w, h);
    if (st === 'books') { for (let yy = y + 13; yy < y + h - 3; yy += 13) Pen.line(x + 2, yy, x + w - 2, yy, 0); for (let yy = y; yy < y + h - 6; yy += 13) Pen.line(x + w * .7, yy + 3, x + w * .7, yy + 10, 0); }
    else if (st === 'locker') { for (let k = 0; k < 3; k++) Pen.line(x + 10, y + 10 + k * 6, x + w - 10, y + 10 + k * 6, 0); Pen.line(x + w - 10, y + h * .45, x + w - 10, y + h * .45 + 14, 0); }
    else if (st === 'mailbox') { Pen.circ(x + w / 2, y + 2, w / 2, 9, Math.PI, TAU); Pen.line(x + w, y + 6, x + w + 9, y - 6, 0).line(x + w + 9, y - 6, x + w + 16, y - 6, 0); }
    else if (st === 'bench') { Pen.line(x - 6, y, x + w + 6, y, 0); Pen.line(x + 5, y + 6, x + w - 5, y + 6, 0); }
    else if (st === 'stage') { Pen.hatch(x, y + 8, w, h - 8, 12); }
    else if (st === 'building') {
      const r = mulberry32(q.id);
      for (let yy = y + 26; yy < 400; yy += 46) for (let xx = x + 30; xx < x + w - 30; xx += 52) { if (r() < .7) Pen.rect(xx, yy, 22, 28); }
      Pen.line(x - 4, y, x + w, y, 0);
      Pen.line(x + w * .7, y, x + w * .7, y - 60, 0).line(x + w * .7 - 14, y - 46, x + w * .7 + 14, y - 46, 0).line(x + w * .7 - 9, y - 34, x + w * .7 + 9, y - 34, 0);
    }
    else if (st === 'step') { Pen.hatch(x, y + 6, w, Math.min(h, 40) - 6, 10); }
    else { Pen.line(x, y, x + w, y + h, 0).line(x + w, y, x, y + h, 0); }
    Pen.draw(p, INK, 2.2);
    return;
  }
  // one-way + moving: top surface only
  Pen.begin(q.id, .9);
  if (st === 'cd') { fillPoly([x, y, x + w, y, x + w, y + 10, x, y + 10], PAPER); Pen.circ(x + w / 2, y + 5, w / 2, 7).circ(x + w / 2, y + 5, w * .12, 2.5); Pen.circ(x + w / 2, y + 5, w * .34, 5, Math.PI * 1.1, Math.PI * 1.6); }
  else if (st === 'umbrella') { Pen.circ(x + w / 2, y + 4, w / 2, 16, Math.PI, TAU); Pen.line(x, y + 4, x + w, y + 4, 0); Pen.line(x + w / 2, y + 4, x + w / 2, y + 32, 0); Pen.circ(x + w / 2 - 4, y + 32, 4, 4, 0, Math.PI); }
  else if (st === 'hands') {
    Pen.line(x, y, x + w, y, 0);
    for (let xx = x + 8; xx < x + w - 4; xx += 18) { Pen.line(xx, y + 2, xx - 3, y + 30, 0); Pen.line(xx - 3, y - 2, xx - 4, y + 3, 0).line(xx + 2, y - 3, xx + 2, y + 3, 0); }
  }
  else if (st === 'fence') { Pen.line(x, y, x + w, y, 1); for (let xx = x + 6; xx < x + w; xx += 18) Pen.poly([xx - 5, 400, xx - 5, y - 6, xx, y - 13, xx + 5, y - 6, xx + 5, 400], false); }
  else if (st === 'bed') { Pen.rect(x, y, w, 22); Pen.circ(x + 28, y - 4, 20, 8); Pen.poly([x + 54, y + 2, x + 100, y - 6, x + 150, y + 3, x + w - 6, y - 2], false); Pen.line(x - 2, y - 40, x - 2, 400, 0).line(x + 6, y + 22, x + 6, 400, 0).line(x + w - 6, y + 22, x + w - 6, 400, 0); }
  else if (st === 'desk') { Pen.line(x, y, x + w, y, 1).line(x, y + 6, x + w, y + 6, 0).line(x + 8, y + 6, x + 8, 400, 0).line(x + w - 8, y + 6, x + w - 8, 400, 0).rect(x + w - 52, y + 10, 40, 22); }
  else if (st === 'roof') { Pen.line(x - 8, y, x + w + 8, y, 1).line(x, y + 7, x + w, y + 7, 0).line(x + 8, y + 7, x + 8, 400, 0).line(x + w - 8, y + 7, x + w - 8, 400, 0).rect(x + 22, y + 26, w - 44, 50); }
  else if (st === 'landing') { Pen.line(x, y, x + w, y, 1); for (let xx = x + 6; xx < x + w; xx += 12) Pen.line(xx, y, xx, y - 18, 0); Pen.line(x, y - 18, x + w, y - 18, 0); }
  else if (st === 'book') { Pen.poly([x, y + 2, x + w / 2, y - 4, x + w, y + 2], false).line(x, y + 2, x, y + 12, 0).line(x + w, y + 2, x + w, y + 12, 0).line(x, y + 12, x + w, y + 12, 0).line(x + w / 2, y - 4, x + w / 2, y + 10, 0); }
  else { // shelf / crate / generic plank with brackets
    Pen.line(x, y, x + w, y, 1).line(x, y + 7, x + w, y + 7, 0);
    Pen.poly([x + 10, y + 7, x + 10, y + 20, x + 22, y + 7], false).poly([x + w - 10, y + 7, x + w - 10, y + 20, x + w - 22, y + 7], false);
  }
  Pen.draw(p, INK, 2.1);
}
// ---------- background doodles that draw themselves in as they scroll on-page ----------
const DEC = {
  lockers(o, p, c) {
    const n = Math.floor(o.w / 46); Pen.begin(o.id, .8);
    for (let i = 0; i < n; i++) { const x = o.x + i * 46; Pen.rect(x, 250, 44, 150); for (let k = 0; k < 3; k++) Pen.line(x + 12, 264 + k * 7, x + 32, 264 + k * 7, 0); Pen.line(x + 36, 318, x + 36, 334, 0); }
    Pen.draw(p, DIM, 1.6);
    if (p >= 1 && o.num) Hand.write(c, o.num, o.x + 46 * 2 + 10, 305, 20, null, { col: DIM });
  },
  sign(o, p, c) {
    Pen.begin(o.id, .8).rect(o.x, o.y, o.w, 34).line(o.x + 12, o.y, o.x + 20, o.y - 30, 0).line(o.x + o.w - 12, o.y, o.x + o.w - 20, o.y - 30, 0); Pen.draw(p, DIM, 1.6);
    if (p >= 1) Hand.write(c, o.txt, o.x + o.w / 2, o.y + 25, 22, null, { col: DIM, align: 'center' });
  },
  clock(o, p, c, t) {
    Pen.begin(o.id, .6).circ(o.x, o.y, 24);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; Pen.line(o.x + Math.cos(a) * 18, o.y + Math.sin(a) * 18, o.x + Math.cos(a) * 22, o.y + Math.sin(a) * 22, 0); }
    const m = t * .6 - 1.6, h = t * .05 + 1;
    Pen.line(o.x, o.y, o.x + Math.cos(m) * 17, o.y + Math.sin(m) * 17, 0).line(o.x, o.y, o.x + Math.cos(h) * 11, o.y + Math.sin(h) * 11, 0);
    Pen.draw(p, DIM, 1.8);
  },
  poster(o, p, c) {
    const { x, y, w, h } = o;
    Pen.begin(o.id, .8).rect(x, y, w, h);
    for (const [tx, ty] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) Pen.line(tx - 5, ty - 5, tx + 5, ty + 5, 0).line(tx + 5, ty - 5, tx - 5, ty + 5, 0);
    const cx = x + w / 2, cy = y + h * .62;
    if (o.k === 'bolt') Pen.poly([cx + 6, cy - 22, cx - 8, cy + 2, cx + 2, cy + 2, cx - 6, cy + 24, cx + 10, cy - 4, cx, cy - 4, cx + 6, cy - 22], false);
    else if (o.k === 'skull') { Pen.circ(cx, cy - 4, 13, 12).circ(cx - 5, cy - 4, 3).circ(cx + 5, cy - 4, 3); Pen.line(cx - 6, cy + 8, cx - 6, cy + 15, 0).line(cx, cy + 8, cx, cy + 15, 0).line(cx + 6, cy + 8, cx + 6, cy + 15, 0); }
    else if (o.k === 'heart') { Pen.heart(cx, cy, 16); Pen.line(cx, cy - 10, cx - 4, cy, 0).line(cx - 4, cy, cx + 3, cy + 5, 0); }
    else Pen.star(cx, cy, 16);
    Pen.draw(p, DIM, 1.6);
    if (p >= 1) { const lines = o.txt.split('|'); lines.forEach((s, i) => Hand.write(c, s, cx, y + 22 + i * 15, 13, null, { col: DIM, face: FACE.scrawl, align: 'center', wob: .5 })); }
  },
  stereo(o, p, c, t) {
    const x = o.x, y = o.y - 50, pulse = Math.abs(Math.sin(t * 8)) * 2;
    Pen.begin(o.id, .7).rect(x, y, 110, 50).circ(x + 22, y + 26, 13 + pulse).circ(x + 22, y + 26, 4).circ(x + 88, y + 26, 13 + pulse).circ(x + 88, y + 26, 4).rect(x + 42, y + 14, 26, 18).line(x + 30, y, x + 22, y - 18, 0);
    Pen.draw(p, DIM, 1.7);
    if (p >= 1) for (let i = 0; i < 3; i++) { const k = (t * .4 + i / 3) % 1, nx = x + 40 + i * 18 + Math.sin(k * 9 + i) * 8, ny = y - 10 - k * 90; Pen.begin(o.id + 10 + i, .5).circ(nx, ny, 4, 3).line(nx + 4, ny, nx + 4, ny - 14, 0).line(nx + 4, ny - 14, nx + 10, ny - 10, 0); Pen.draw(1, INK, 1.6, 1 - k); }
  },
  lamp(o, p) {
    const x = o.x, y = o.y;
    Pen.begin(o.id, .7).line(x - 12, y, x + 12, y, 0).line(x, y, x - 8, y - 30, 0).line(x - 8, y - 30, x + 10, y - 48, 0).poly([x + 2, y - 54, x + 26, y - 50, x + 22, y - 36, x + 2, y - 54], false);
    Pen.draw(p, DIM, 1.7);
    Pen.begin(o.id + 1, 1).line(x + 18, y - 36, x + 20, y - 8, 0).line(x + 24, y - 38, x + 34, y - 10, 0); Pen.draw(p, DIM, 1, .4);
  },
  clothes(o, p) { Pen.begin(o.id, .4).scribble(o.x, o.y - 10, 26, 12).line(o.x + 14, o.y - 12, o.x + 40, o.y - 2, 0).line(o.x + 40, o.y - 2, o.x + 34, o.y + 1, 0); Pen.draw(p, DIM, 1.5); },
  window(o, p, c, t) {
    const { x, y, w, h } = o;
    Pen.begin(o.id, .7).rect(x, y, w, h).line(x + w / 2, y, x + w / 2, y + h, 0).line(x, y + h / 2, x + w, y + h / 2, 0).line(x - 8, y + h, x + w + 8, y + h, 0);
    Pen.circ(x + w * .7, y + h * .3, 12, 12, Math.PI * .4, Math.PI * 1.6).circ(x + w * .74, y + h * .3, 9, 10, Math.PI * .55, Math.PI * 1.45);
    Pen.draw(p, DIM, 1.7);
    twinkles(o.id, x + 6, y + 6, w - 12, h - 12, 5, t, p);
  },
  cat(o, p, c, t) {
    const x = o.x, y = o.y, b = Math.sin(t * 1.5) * 1;
    Pen.begin(o.id, .6).circ(x, y - 9 - b, 20, 10 + b, Math.PI, TAU + .2).circ(x + 20, y - 12 - b, 8)
      .poly([x + 14, y - 17 - b, x + 15, y - 26 - b, x + 20, y - 20 - b], false).poly([x + 21, y - 20 - b, x + 26, y - 26 - b, x + 27, y - 15 - b], false)
      .poly([x - 20, y - 2, x - 30, y - 4, x - 32, y - 14, x - 26, y - 18], false).line(x + 17, y - 12 - b, x + 20, y - 11 - b, 0).line(x + 23, y - 12 - b, x + 26, y - 11 - b, 0);
    Pen.draw(p, INK, 1.8);
    if (p >= 1) for (let i = 0; i < 3; i++) { const k = (t * .3 + i / 3) % 1; Hand.write(c, 'z', x + 30 + k * 26, y - 28 - k * 40, 16 + k * 12, null, { alpha: 1 - k, seed: i + 5 }); }
  },
  house(o, p) {
    const { x, w, h } = o, y = 400 - h;
    Pen.begin(o.id, .9).rect(x, y, w, h).poly([x - 10, y, x + w / 2, y - h * .5, x + w + 10, y], false).rect(x + w * .2, y + h * .2, w * .22, h * .24).rect(x + w * .6, y + h * .45, w * .2, h * .55);
    Pen.hatch(x + w * .2, y + h * .2, w * .22, h * .24, 5);
    Pen.draw(p, DIM, 1.5, .8);
  },
  streetlight(o, p, c, t) {
    const x = o.x, fl = (Math.sin(t * 23 + o.x) > .97) ? .2 : 1;
    Pen.begin(o.id, .7).line(x, 400, x, 190, 0).circ(x + 14, 190, 14, 14, Math.PI, TAU).poly([x + 22, 188, x + 40, 190, x + 36, 198, x + 22, 196], false);
    Pen.draw(p, DIM, 1.8);
    Pen.begin(o.id + 1, 1.2).line(x + 30, 200, x - 10, 396, 0).line(x + 32, 200, x + 80, 396, 0); Pen.draw(p, INK, 1, .18 * fl);
  },
  pole(o, p, c) {
    const x = o.x;
    Pen.begin(o.id, .7).line(x, 400, x, 120, 0).line(x - 30, 140, x + 30, 140, 0).line(x - 30, 140, x - 300, 160, 0).line(x + 30, 140, x + 300, 155, 0).rect(x - 26, 260, 52, 62);
    Pen.draw(p, DIM, 1.7);
    if (p >= 1) { Hand.write(c, 'SHOW', x, 280, 15, null, { col: INK, align: 'center', face: FACE.scrawl, wob: .4 }); Hand.write(c, 'fri', x, 298, 18, null, { align: 'center' }); Hand.write(c, 'all ages', x, 314, 16, null, { align: 'center' }); }
  },
  busstop(o, p, c) {
    const x = o.x;
    Pen.begin(o.id, .7).line(x, 400, x, 230, 0).circ(x, 216, 16); Pen.draw(p, DIM, 1.7);
    if (p >= 1) Hand.write(c, 'BUS', x, 222, 15, null, { col: DIM, align: 'center', face: FACE.scrawl, wob: .4 });
  },
  car(o, p, c, t) {
    const span = o.x1 - o.x0, x = o.x0 + ((t * o.sp + o.ph) % span + span) % span, y = o.y;
    Pen.begin(o.id, .7).poly([x, y - 8, x + 4, y - 26, x + 24, y - 28, x + 38, y - 44, x + 80, y - 44, x + 98, y - 28, x + 122, y - 24, x + 124, y - 8, x, y - 8], false)
      .circ(x + 28, y - 6, 9).circ(x + 96, y - 6, 9).line(x + 62, y - 44, x + 62, y - 28, 0);
    Pen.draw(p, DIM, 1.6, .85);
    Pen.begin(o.id + 1, 1).line(x + 124, y - 22, x + 190, y - 34, 0).line(x + 124, y - 18, x + 190, y - 8, 0); Pen.draw(p, INK, 1, .2);
  },
  puddle(o, p, c, t) {
    Pen.begin(o.id, .6).circ(o.x, 398, o.w / 2, 5, 0, TAU);
    for (let i = 0; i < 2; i++) { const k = (t * .7 + i * .5) % 1; Pen.circ(o.x + (i ? 14 : -10), 398, 4 + k * 14, 1 + k * 3, 0, TAU); }
    Pen.draw(p, DIM, 1.3, .8);
  },
  crowd(o, p, c, t) {
    const r = mulberry32(o.id), y0 = o.y || 400; Pen.begin(o.id, .6);
    for (let x = o.x; x < o.x + o.w; x += 26) {
      const ph = r() * 9, jump = Math.max(0, Math.sin(t * 6.5 + ph)) * 7, up = r() < .45, y = y0 - jump, s = .8 + r() * .35;
      Pen.circ(x, y - 54 * s, 7 * s).line(x, y - 47 * s, x, y - 24 * s, 0).line(x, y - 24 * s, x - 5, y, 0).line(x, y - 24 * s, x + 5, y, 0);
      if (up) Pen.line(x, y - 42 * s, x - 9, y - 66 * s, 0).line(x, y - 42 * s, x + 8, y - 64 * s, 0); else Pen.line(x, y - 42 * s, x - 8, y - 30 * s, 0).line(x, y - 42 * s, x + 8, y - 30 * s, 0);
    }
    Pen.draw(p, DIM, 1.6, .8);
  },
  band(o, p, c, t) {
    const y = o.y, bang = Math.abs(Math.sin(t * 6)) * 4, x = o.x;
    Pen.begin(o.id, .6);
    // singer + mic stand
    Pen.circ(x + 100, y - 52 + bang, 8).line(x + 100, y - 44, x + 100, y - 20, 0).line(x + 100, y - 20, x + 94, y, 0).line(x + 100, y - 20, x + 106, y, 0).line(x + 100, y - 40, x + 112, y - 46, 0).line(x + 116, y, x + 116, y - 48, 0).circ(x + 116, y - 50, 3);
    // guitarist
    Pen.circ(x + 20, y - 52 + bang, 8).line(x + 20, y - 44, x + 20, y - 20, 0).line(x + 20, y - 20, x + 13, y, 0).line(x + 20, y - 20, x + 27, y, 0).circ(x + 22, y - 26, 8, 6).line(x + 26, y - 30, x + 48, y - 46, 0).line(x + 20, y - 40, x + 30, y - 30, 0);
    // drums
    Pen.circ(x + 200, y - 18, 18, 16).circ(x + 172, y - 34, 10, 4).circ(x + 228, y - 40, 12, 3).circ(x + 200, y - 66 + bang * .5, 8).line(x + 200, y - 58, x + 200, y - 40, 0).line(x + 200, y - 52, x + 178 + bang, y - 40, 0);
    Pen.draw(p, INK, 1.8);
    Pen.begin(o.id + 1, 1); for (let i = 0; i < 3; i++) Pen.circ(x + 116, y - 52, 14 + i * 9 + bang * 2, 14 + i * 9 + bang * 2, -.6, .6); Pen.draw(p, INK, 1.2, .5);
  },
  lights(o, p, c, t) {
    const n = Math.floor(o.w / 34), y = o.y; Pen.begin(o.id, .8); const pts = [];
    for (let i = 0; i <= n; i++) { const x = o.x + i * 34, sag = Math.sin((i % 6) / 6 * Math.PI) * 18; pts.push(x, y + sag); }
    Pen.poly(pts, false); Pen.draw(p, DIM, 1.4);
    if (p >= 1) for (let i = 1; i < n; i++) { const on = Math.sin(t * 3 + i * 1.7) > -.3; Pen.begin(o.id + i, .5).circ(pts[i * 2], pts[i * 2 + 1] + 7, 3.5, 4.5); Pen.draw(1, on ? INK : DIM, 1.4); if (on) fillCirc(pts[i * 2], pts[i * 2 + 1] + 7, 2, INK, .7); }
  },
  skyline(o, p) {
    const r = mulberry32(o.id); Pen.begin(o.id, .9);
    for (let x = o.x; x < o.x + o.w;) {
      const w = 50 + r() * 70, h = 90 + r() * 170, y = 400 - h; Pen.rect(x, y, w, h);
      for (let yy = y + 14; yy < 390; yy += 22) for (let xx = x + 10; xx < x + w - 10; xx += 16) if (r() < .22) Pen.line(xx, yy, xx + 5, yy, 0);
      x += w + 6 + r() * 20;
    }
    Pen.draw(p, DIM, 1.4, .7);
  },
  stars(o, p, c, t) { twinkles(o.id, o.x, o.y, o.w, o.h, o.n || 20, t, p); },
  moon(o, p) { Pen.begin(o.id, .6).circ(o.x, o.y, 34, 34, Math.PI * .35, Math.PI * 1.65).circ(o.x + 12, o.y, 26, 30, Math.PI * .55, Math.PI * 1.45); Pen.circ(o.x - 14, o.y - 8, 4).circ(o.x - 6, o.y + 14, 3); Pen.draw(p, INK, 2); },
  ladder(o, p) { Pen.begin(o.id, .7); for (let y = o.y0; y > o.y1; y -= 80) { Pen.line(o.x, y, o.x + 70, y - 80, 0).line(o.x + 10, y, o.x + 80, y - 80, 0); } Pen.line(o.x - 4, o.y0, o.x - 4, o.y1, 0).line(o.x + 124, o.y0, o.x + 124, o.y1, 0); Pen.draw(p, DIM, 1.4, .8); },
  misc(o, p, c, t) {
    const { x, y } = o; Pen.begin(o.id, .6);
    switch (o.k) {
      case 'star': Pen.star(x, y, 13); break;
      case 'heart': Pen.heart(x, y, 14); break;
      case 'skull': Pen.circ(x, y, 12, 11).circ(x - 5, y, 3).circ(x + 5, y, 3).line(x - 5, y + 10, x - 5, y + 16, 0).line(x, y + 10, x, y + 16, 0).line(x + 5, y + 10, x + 5, y + 16, 0); break;
      case 'spiral': { const a = []; for (let i = 0; i < 40; i++) { const g = i * .45, r = i * .45; a.push(x + Math.cos(g) * r, y + Math.sin(g) * r); } Pen.S.push(a); break; }
      case 'arrow': Pen.poly([x - 26, y - 34, x - 10, y - 40, x + 2, y - 24, x + 1, y], false).line(x - 7, y - 9, x + 1, y, 0).line(x + 9, y - 8, x + 1, y, 0); break;
      case 'note': Pen.circ(x, y, 5, 4).line(x + 5, y, x + 5, y - 18, 0).line(x + 5, y - 18, x + 13, y - 13, 0); break;
      case 'cloud': Pen.circ(x, y, 18, 12, Math.PI * .8, TAU + .2).circ(x + 24, y - 6, 16, 14, Math.PI, TAU).circ(x + 46, y, 14, 11, Math.PI * 1.1, TAU + .9).line(x - 16, y + 6, x + 58, y + 6, 0); for (let i = 0; i < 4; i++) { const k = (t * 1.6 + i / 4) % 1; Pen.line(x + i * 14, y + 12 + k * 30, x + i * 14 - 3, y + 20 + k * 30, 0); } break;
    }
    Pen.draw(p, o.red ? RED : DIM, 1.7);
    if (o.txt && p >= 1) Hand.write(c, o.txt, x, y, o.sz || 22, null, { col: o.red ? RED : DIM, align: 'center' });
  }
};
function twinkles(id, x, y, w, h, n, t, p) {
  const r = mulberry32(id * 13); Pen.begin(id + 50, .3);
  for (let i = 0; i < n; i++) { const sx = x + r() * w, sy = y + r() * h, s = 2 + 2.5 * (.5 + .5 * Math.sin(t * (1 + r() * 2) + i)); Pen.line(sx - s, sy, sx + s, sy, 0).line(sx, sy - s, sx, sy + s, 0); }
  Pen.draw(p, INK, 1.2, .8);
}
// ---------- v2 engine upgrades: rougher pen, plucked guitar, Wren's handwriting ----------
FACE.wren = '"Gochi Hand","Marker Felt","Comic Sans MS",cursive';
Pen.rough = true;
// v5: every line is a pressure ribbon, not a stroke. it starts thin, swells, wavers, and flicks off at the end,
// like a kid pressing a gel pen into the page. faint lines (pencil ghosts) are filled with graphite grain instead of flat ink.
const PENCIL = (() => {
  const g = document.createElement('canvas'); g.width = g.height = 48; const x = g.getContext('2d'), r = mulberry32(77);
  for (let i = 0; i < 520; i++) { x.globalAlpha = .25 + r() * .75; x.fillStyle = r() < .7 ? '#a7a3b4' : '#6f6b7e'; x.fillRect(r() * 48, r() * 48, .5 + r() * 1.1, .4 + r() * .7); }
  return g;
})();
function smoothPts(s, m) { // one Chaikin pass: rounder curves without the old quadratic stroke
  if (m < 3) return s.slice(0, m * 2);
  const o = [s[0], s[1]];
  for (let i = 0; i < m - 1; i++) { const x0 = s[i * 2], y0 = s[i * 2 + 1], x1 = s[i * 2 + 2], y1 = s[i * 2 + 3]; o.push(x0 * .75 + x1 * .25, y0 * .75 + y1 * .25, x0 * .25 + x1 * .75, y0 * .25 + y1 * .75); }
  o.push(s[(m - 1) * 2], s[(m - 1) * 2 + 1]); return o;
}
Pen.draw = function (p, col, lw, al) {
  const c = this.c, S = this.S, r = this.r;
  if (p == null) p = 1;
  if (!S.length || p <= 0) { this.S = []; return; }
  col = col || INK; lw = lw || 2; al = al == null ? 1 : al;
  const pencil = col === DIM || al < .5;
  if (pencil && !c.__pp) c.__pp = c.createPattern(PENCIL, 'repeat');
  let tot = 0; for (const s of S) tot += s.length / 2;
  let lim = p >= 1 ? 1e9 : Math.floor(tot * p);
  c.fillStyle = pencil ? c.__pp : col; c.globalAlpha = pencil ? Math.min(1, al * 1.5) : al;
  const base = lw * (pencil ? .9 : 1.22) * (this.wmul || 1);
  c.beginPath();
  for (const s0 of S) {
    if (lim < 2) break;
    const n = s0.length / 2, m = Math.min(n, lim); lim -= m;
    const full = smoothPts(s0, n), q = smoothPts(s0, m), k = q.length / 2; if (k < 2) continue;
    let L = 0; for (let i = 2; i < full.length; i += 2) L += Math.hypot(full[i] - full[i - 2], full[i + 1] - full[i - 1]);
    const tin = Math.min(7, L * .22), tout = Math.min(16, L * .35), ph = r() * 9, ph2 = r() * 9, press = .85 + r() * .3;
    const lx = new Array(k), ly = new Array(k), rx = new Array(k), ry = new Array(k);
    let d = 0;
    for (let i = 0; i < k; i++) {
      const x = q[i * 2], y = q[i * 2 + 1];
      if (i) d += Math.hypot(x - q[i * 2 - 2], y - q[i * 2 - 1]);
      const a = Math.max(0, i - 1), b = Math.min(k - 1, i + 1);
      let nx = -(q[b * 2 + 1] - q[a * 2 + 1]), ny = q[b * 2] - q[a * 2]; const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
      const tIn = tin > 0 ? Math.min(1, d / tin) : 1, tOut = tout > 0 ? Math.min(1, (L - d) / tout) : 1;
      const taper = Math.pow(tIn, .45) * Math.pow(Math.max(0, tOut), .8);
      const pool = pencil ? 0 : .55 * Math.max(0, 1 - d / 5) * Math.min(1, L / 20); // ink pools a little where the pen lands
      const wav = .78 + .3 * Math.sin(d * .045 + ph) + .18 * Math.sin(d * .16 + ph2) + .08 * Math.sin(d * .6 + ph);
      const h = base * press * ((.22 + .78 * taper) * wav + pool) * .5;
      const tr = (Math.sin(d * .23 + ph2 * 3) * .45 + Math.sin(d * .71 + ph) * .25) * Math.min(1, lw / 1.6); // a kid's hand isn't steady
      const cx = x + nx * tr, cy = y + ny * tr;
      lx[i] = cx + nx * h; ly[i] = cy + ny * h; rx[i] = cx - nx * h; ry[i] = cy - ny * h;
    }
    // all ribbons go in one path; each is wound the same way so overlaps add up instead of cancelling
    let ar = 0; for (let i = 1; i < k; i++) ar += (lx[i] - lx[i - 1]) * (ly[i] + ly[i - 1]) + (rx[i - 1] - rx[i]) * (ry[i - 1] + ry[i]);
    if (ar >= 0) { c.moveTo(lx[0], ly[0]); for (let i = 1; i < k; i++) c.lineTo(lx[i], ly[i]); for (let i = k - 1; i >= 0; i--) c.lineTo(rx[i], ry[i]); }
    else { c.moveTo(rx[0], ry[0]); for (let i = 1; i < k; i++) c.lineTo(rx[i], ry[i]); for (let i = k - 1; i >= 0; i--) c.lineTo(lx[i], ly[i]); }
    c.closePath();
  }
  c.fill();
  if (this.rough && !pencil) { // a faint second pass, a bit off: the "went over it twice" look
    c.strokeStyle = col; c.globalAlpha = al * .22; c.lineWidth = lw * .4; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); lim = p >= 1 ? 1e9 : Math.floor(tot * p);
    for (const s of S) {
      if (lim < 2) break; const n = s.length / 2, m = Math.min(n, lim); lim -= m;
      c.moveTo(s[0] + (r() - .5) * 2.2, s[1] + (r() - .5) * 2.2);
      for (let i = 1; i < m; i++) c.lineTo(s[i * 2] + (r() - .5) * 2.2, s[i * 2 + 1] + (r() - .5) * 2.2);
    }
    c.stroke();
  }
  c.globalAlpha = 1; this.S = [];
};
// Karplus-Strong plucked string: a burst of noise fed through a tiny averaging delay line
Snd.ks = new Map();
Snd.pluck = function (freq, t, vol, dur) {
  const a = this.a; if (!a) return;
  const key = Math.round(freq * 4); let buf = this.ks.get(key);
  if (!buf) {
    const sr = a.sampleRate, len = Math.floor(sr * (dur || 1.9)), N = Math.max(2, Math.round(sr / freq));
    buf = a.createBuffer(1, len, sr); const d = buf.getChannelData(0), ring = new Float32Array(N);
    for (let i = 0; i < N; i++) ring[i] = Math.random() * 2 - 1;
    let idx = 0; for (let i = 0; i < len; i++) { const nx = idx + 1 === N ? 0 : idx + 1, v = ring[idx]; d[i] = v; ring[idx] = .4985 * (v + ring[nx]); idx = nx; }
    this.ks.set(key, buf);
  }
  const s = a.createBufferSource(), g = a.createGain(), f = a.createBiquadFilter();
  f.type = 'lowpass'; f.frequency.value = 2600; s.buffer = buf; g.gain.value = vol;
  s.connect(f); f.connect(g); g.connect(this.m); s.start(t);
};
const _note = Music.note.bind(Music);
Music.note = function (s, t) {
  const c = this.cfg; if (!c.guitar) return _note(s, t);
  const ch = c.prog[Math.floor(s / 8) % c.prog.length], i = s % 8, hz = m => 440 * Math.pow(2, (m - 69) / 12);
  const pat = c.pat || [0, 1, 2, 1, 0, 2, 1, 2], o = c.oct || 0, v = c.vol || .12;
  Snd.pluck(hz(ch[pat[i]] + o + (i === 5 ? 12 : 0)), t + Math.random() * .012, v * (i % 2 ? .75 : 1));
  if (i === 0) Snd.pluck(hz(ch[0] - 12 + o), t, v * 1.1, 2.6);
  if (c.drums) { if (i === 0 || i === 4) Snd.tone(110, .16, 'sine', .1, 42, t); if (i === 2 || i === 6) Snd.noise(.12, .045, 1800, .7, t); Snd.noise(.025, .012, 7000, 1, t); }
};
Object.assign(SONGS, {
  gTitle: { guitar: 1, bpm: 64, prog: [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]], vol: .1 },
  gHall: { guitar: 1, bpm: 84, prog: [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]], vol: .085 },
  gLoud: { guitar: 1, bpm: 100, prog: [[57, 64, 69], [53, 60, 65], [48, 55, 60], [55, 62, 67]], vol: .14, drums: 1, pat: [0, 2, 1, 2, 0, 2, 1, 2] },
  gHome: { guitar: 1, bpm: 70, prog: [[52, 55, 59], [48, 52, 55], [55, 59, 62], [50, 54, 57]], vol: .1 },
  gEnd: { guitar: 1, bpm: 76, prog: [[48, 52, 55], [55, 59, 62], [57, 60, 64], [53, 57, 60]], vol: .1 },
  // v24: the bus stop: slow, room between the notes. the curb: the same chords, and a tune on top (the earbud she gives jess)
  gStop: { guitar: 1, bpm: 58, prog: [[52, 55, 59], [48, 52, 55], [55, 59, 62], [50, 54, 57]], vol: .075, rest: [1, 3, 7] },
  gCurb: { guitar: 1, bpm: 64, prog: [[52, 55, 59], [48, 52, 55], [55, 59, 62], [50, 54, 57]], vol: .08, rest: [3, 7], mvol: .11,
    mel: [71, 0, 0, 69, 67, 0, 0, 0, 67, 0, 0, 64, 0, 0, 0, 0, 74, 0, 71, 0, 69, 0, 0, 0, 69, 0, 0, 66, 0, 67, 0, 0] }
});
