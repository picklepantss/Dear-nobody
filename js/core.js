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
// ---------- background doodles that draw themselves in as they scroll on-page ----------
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
