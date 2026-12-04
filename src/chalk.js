'use strict';
// Dear Nobody. the drawing tools.
// three materials only:
//   CHALK  thick, dry, bright. people and anything you can touch.
//   PENCIL thin, gray, quiet. the world, and cleo's asides.
//   LIGHT  soft smudges. depth and mood come from where the light is, not from more lines.
// every line is rebuilt a few times a second with a slightly different wobble, so nothing ever sits dead still.

const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const approach = (v, t, d) => v < t ? Math.min(t, v + d) : Math.max(t, v - d);
function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hashN(n) { n = (n ^ 61) ^ (n >>> 16); n = n + (n << 3) | 0; n ^= n >>> 4; n = Math.imul(n, 0x27d4eb2d); n ^= n >>> 15; return n >>> 0; }
function strHash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

const COL = {
  paper: '#2b2b30',   // soft pencil gray, not black
  dark: '#151517',    // the inside of a person: darker than the page, so people read as solid shapes
  shade: '#1f1f23',   // houses and trees: quiet dark shapes
  chalk: '#efeadf',
  pencil: '#b4b2c2',
  pink: '#a3cf8e', blue: '#8fc4dc', gold: '#ecd27c', dad: '#d9606a',
  warm: '255,204,140' // evening light: lamps, lit windows, the garage. used with Pen.glow
};
// one colour per person: COL.pink is cleo's, sage green (the key is still called pink from the first build). jess blue, her dad red flannel. gold is only ever you
const HAND = '"Nanum Pen Script","Bradley Hand","Segoe Print","Comic Sans MS",cursive';

// ---------- textures ----------
function grainTile(base, holes, size, seed, soft) {
  const g = document.createElement('canvas'); g.width = g.height = size; const x = g.getContext('2d'), r = mulberry(seed);
  x.fillStyle = base; x.fillRect(0, 0, size, size);
  x.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < holes; i++) { x.globalAlpha = soft + r() * (1 - soft); const s = .5 + r() * r() * 2.6; x.fillRect(r() * size, r() * size, s, s * (.5 + r())); }
  for (let i = 0; i < holes / 60; i++) { x.globalAlpha = .5; x.lineWidth = .6; x.beginPath(); const a = r() * size, b = r() * size; x.moveTo(a, b); x.lineTo(a + (r() - .5) * 26, b + (r() - .5) * 26); x.stroke(); }
  return g;
}
const TILES = {};
function tile(col, kind) {
  const k = col + kind; if (TILES[k]) return TILES[k];
  return TILES[k] = kind === 'pencil' ? grainTile(col, 1900, 96, 11, .3) : grainTile(col, 1050, 96, 7, .25);
}
// tone: a surface coloured in by hand. real strokes with the same chalk grain as every other line, one main direction per surface.
// diag: walls, like the hatching on a hoodie. hatch: roofs, the other way, tighter. flat: sideways (clouds, the sky). on the ground,
// persp: strokes running back along the perspective (paths, the drive). grass: flicks up, in bands, more of them near you
const TONE = {
  diag: { ang: -.5, gap: 3.6, w: 5.2, len: 16, lv: 30, j: 1.4, a: .95, cross: .3, xa: .45 },
  hatch: { ang: -2.3, gap: 3.4, w: 3.6, len: 26, lv: 40, j: 1.1, a: .95, cross: .14, xa: -.3 },
  flat: { ang: -.05, gap: 3.6, w: 4.6, len: 22, lv: 40, j: 1.3, a: 1, cross: .12, xa: .2 },
  persp: { ground: 1, gap: 7.5, w: 4.6, len: 14, lv: 30, j: 1.8, a: 1, cross: .45 },
  rub: { ground: 1, gap: 6, w: 4.6, len: 20, lv: 44, j: 1.3, a: 1, cross: 0, rows: 1 },
  grass: { ground: 1, flick: 1, gap: 6, w: 3, len: 22, lv: 40, j: 1.4, a: 1.25, cross: 0 }
};
// ---------- the pen ----------
const Pen = {
  c: null, boil: 0, k: 1, fade: 1, // k: device pixels per drawing unit, so the grain stays the size of real chalk dust whatever the zoom. fade: further back is fainter
  pats: new Map(),
  pat(col, kind, still) {
    const key = col + kind; let p = this.pats.get(key);
    if (!p) { p = this.c.createPattern(tile(col, kind), 'repeat'); this.pats.set(key, p); }
    const s = 1.15 / this.k, b = still ? 0 : this.boil; p.setTransform(new DOMMatrix([s, 0, 0, s, (b % 5) * 13.7, (b % 3) * 9.1]));
    return p;
  },
  // one hand-drawn line through the points [x,y,x,y...]
  // o: w width, col, kind 'chalk'|'pencil', seed, j wobble, p how much of it is drawn yet (0..1), al alpha, still: no boil, close
  line(pts, o) {
    o = o || {}; const c = this.c, p = o.p == null ? 1 : o.p; if (p <= 0 || pts.length < 4) return;
    const kind = o.kind || 'chalk', w = o.w || (kind === 'pencil' ? 1.1 : 3), j = o.j == null ? (kind === 'pencil' ? .5 : .7) : o.j;
    const r = mulberry(hashN((o.seed || 1) * 131 + (o.still ? 0 : this.boil * 7919)));
    // walk the line in small steps
    const P = []; let total = 0; const n0 = pts.length / 2, segs = o.close ? n0 : n0 - 1;
    for (let i = 0; i < segs; i++) {
      const x1 = pts[i * 2], y1 = pts[i * 2 + 1], k2 = ((i + 1) % n0) * 2, x2 = pts[k2], y2 = pts[k2 + 1], L = Math.hypot(x2 - x1, y2 - y1), n = Math.max(1, Math.ceil(L / 4));
      for (let s = i ? 1 : 0; s <= n; s++) { const t = s / n; P.push(lerp(x1, x2, t), lerp(y1, y2, t)); }
      total += L;
    }
    // round the corners a little (a hand doesn't make perfect corners)
    let Q = P; for (let pass = 0; pass < 2; pass++) { const m = Q.length / 2, R = [Q[0], Q[1]]; for (let i = 1; i < m - 1; i++) R.push((Q[i * 2 - 2] + Q[i * 2] * 2 + Q[i * 2 + 2]) / 4, (Q[i * 2 - 1] + Q[i * 2 + 1] * 2 + Q[i * 2 + 3]) / 4); R.push(Q[m * 2 - 2], Q[m * 2 - 1]); Q = R; }
    const m = Math.max(2, Math.floor(Q.length / 2 * Math.min(1, p)));
    const ph1 = r() * 9, ph2 = r() * 9, ph3 = r() * 9, press = .88 + r() * .24, over = o.close ? 0 : 1;
    const lx = [], ly = [], rx = [], ry = []; let d = 0;
    for (let i = 0; i < m; i++) {
      const x = Q[i * 2], y = Q[i * 2 + 1]; if (i) d += Math.hypot(x - Q[i * 2 - 2], y - Q[i * 2 - 1]);
      const a = Math.max(0, i - 1), b = Math.min(Q.length / 2 - 1, i + 1); let nx = -(Q[b * 2 + 1] - Q[a * 2 + 1]), ny = Q[b * 2] - Q[a * 2]; const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
      const wander = (Math.sin(d * .11 + ph1) * .6 + Math.sin(d * .31 + ph2) * .3 + (r() - .5) * .5) * j;
      const endIn = over ? Math.min(1, d / 5) : 1, endOut = over ? Math.min(1, (total * Math.min(1, p) - d) / 6) : 1;
      const tp = .5 + .5 * Math.sqrt(Math.max(0, Math.min(endIn, endOut)));
      const h = w * press * tp * (.82 + .2 * Math.sin(d * .07 + ph3) + .1 * Math.sin(d * .9 + ph1)) * .5;
      const cx = x + nx * wander, cy = y + ny * wander;
      lx.push(cx + nx * h); ly.push(cy + ny * h); rx.push(cx - nx * h); ry.push(cy - ny * h);
    }
    c.globalAlpha = (o.al == null ? 1 : o.al) * this.fade; c.fillStyle = this.pat(o.col || (kind === 'pencil' ? COL.pencil : COL.chalk), kind);
    c.beginPath(); c.moveTo(lx[0], ly[0]); for (let i = 1; i < m; i++) c.lineTo(lx[i], ly[i]); for (let i = m - 1; i >= 0; i--) c.lineTo(rx[i], ry[i]); c.closePath(); c.fill();
    if (kind === 'chalk' && w > 1.6) { // went over it twice: a thin second pass, a little off
      c.globalAlpha *= .5; c.lineWidth = w * .28; c.strokeStyle = c.fillStyle; c.lineJoin = c.lineCap = 'round'; c.beginPath(); const ox = (r() - .5) * w * .9, oy = (r() - .5) * w * .9;
      c.moveTo(Q[0] + ox, Q[1] + oy); for (let i = 2; i < m; i += 2) c.lineTo(Q[i * 2] + ox + (r() - .5) * .8, Q[i * 2 + 1] + oy + (r() - .5) * .8); c.stroke();
    }
    c.globalAlpha = 1;
  },
  path(c, pts) { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); },
  // a surface coloured in by hand (see TONE). seeded from where the surface is, so the strokes stay put and never boil.
  // drawn once onto its own little canvas, then laid down each frame. when the camera moves, a surface only slides or shears
  // (the ground) or drifts (clouds), so the same picture is laid down bent to fit: a fresh one only when its shape really changes
  tone(pts, col, al, kind, seed) {
    if (!(al > 0) || pts.length < 6) return; kind = kind || 'diag'; seed = seed || 0;
    const c = this.c, n = pts.length / 2, kq = Math.min(2.5, Math.pow(2, Math.ceil(Math.log2(Math.max(.2, this.k)) * 3) / 3));
    let ar = 0; for (let i = 0; i < n; i++) { const j = (i + 1) % n; ar += pts[i * 2] * pts[j * 2 + 1] - pts[j * 2] * pts[i * 2 + 1]; }
    const key = kind + col + seed + '|' + n + '|' + Math.round(Math.hypot(pts[2] - pts[0], pts[3] - pts[1]) / 3) + '|' + Math.round(Math.abs(ar) / 300) + '|' + kq;
    let T = TONES.get(key), M = T && fitAffine(T.pts, pts, false);
    if (TONES.rt !== RT) { TONES.rt = RT; TONES.ms = 0; }
    if (T && !M && TONES.ms > 2.5) M = fitAffine(T.pts, pts, true); // a few ms of fresh drawing a frame: anything else waits, a little bent, till the next
    if (!M) { const t0 = performance.now(); if (T) TONES.px -= T.cv.width * T.cv.height; T = toneBitmap(pts, col, kind, seed, kq); TONES.ms += performance.now() - t0; M = [1, 0, 0, 1, 0, 0]; TONES.px += T.cv.width * T.cv.height; }
    TONES.delete(key); TONES.set(key, T); // most recently used goes to the back
    for (const [k, v] of TONES) { if (TONES.px < 14e6) break; TONES.px -= v.cv.width * v.cv.height; TONES.delete(k); }
    c.save(); c.transform(M[0], M[1], M[2], M[3], M[4], M[5]); c.globalAlpha = Math.min(1, al * 1.6) * this.fade; c.drawImage(T.cv, T.x, T.y, T.w, T.h); c.restore();
  },
  // a flat shape with no outline. al fades it (depth doesn't: solid things stay solid however far back)
  fill(pts, col, al) { const c = this.c; c.globalAlpha = al == null ? 1 : al; c.fillStyle = col || COL.dark; this.path(c, pts); c.fill(); c.globalAlpha = 1; },
  // a filled shape with a hand-drawn edge
  shape(pts, o) { o = o || {}; if (o.fill !== null) this.fill(pts, o.fill || COL.dark, o.fal == null ? Math.min(1, (o.p == null ? 1 : o.p) * 1.6) * (o.al == null ? 1 : o.al) : o.fal); this.line(pts, Object.assign({ close: true }, o)); },
  // scribbled shading inside a shape: slanted strokes, like filling in with the side of the chalk
  hatch(pts, o) {
    o = o || {}; const c = this.c, gap = o.gap || 3.2, slant = o.slant == null ? .9 : o.slant;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let i = 0; i < pts.length; i += 2) { x0 = Math.min(x0, pts[i]); x1 = Math.max(x1, pts[i]); y0 = Math.min(y0, pts[i + 1]); y1 = Math.max(y1, pts[i + 1]); }
    c.save(); this.path(c, pts); c.clip(); const h = y1 - y0; let n = 0;
    for (let x = x0 - h * slant; x < x1 + 2; x += gap) this.line([x, y1 + 1, x + h * slant, y0 - 1], { w: o.w || 1.5, col: o.col, kind: o.kind, seed: (o.seed || 5) + (n++) * 3, j: .8, al: o.al, p: o.p, still: o.still });
    c.restore();
  },
  // points around a wobbly oval (for heads, blobs, bushes)
  oval(cx, cy, rx, ry, n, seed, lump) { const r = mulberry(seed || 3), a = []; n = n || 14; for (let i = 0; i < n; i++) { const t = i / n * TAU, k = 1 + (r() - .5) * (lump || .06); a.push(cx + Math.cos(t) * rx * k, cy + Math.sin(t) * ry * k); } return a; },
  arc(cx, cy, rx, ry, a0, a1, n) { const a = []; n = n || 10; for (let i = 0; i <= n; i++) { const t = lerp(a0, a1, i / n); a.push(cx + Math.cos(t) * rx, cy + Math.sin(t) * ry); } return a; },
  dot(x, y, r, col, al) { const c = this.c; c.globalAlpha = (al == null ? 1 : al) * this.fade; c.fillStyle = this.pat(col || COL.chalk, 'chalk'); c.beginPath(); c.ellipse(x, y, r, r * .92, 0, 0, TAU); c.fill(); c.globalAlpha = 1; },
  heart(cx, cy, s) { const a = []; for (let i = 0; i < 18; i++) { const t = i / 18 * TAU, x = 16 * Math.pow(Math.sin(t), 3), y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t); a.push(cx + x * s / 16, cy - y * s / 16); } return a; },
  // a soft smudge of light, as if rubbed in with a finger
  glow(x, y, rx, ry, al, col) { const c = this.c; c.save(); c.translate(x, y); c.scale(1, ry / rx); const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); col = col || '236,233,246'; al *= this.fade; g.addColorStop(0, `rgba(${col},${al})`); g.addColorStop(.5, `rgba(${col},${al * .42})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(-rx, -rx, rx * 2, rx * 2); c.restore(); }
};

// ---------- tone strokes ----------
const TONES = new Map(); TONES.px = 0;
// the strokes for one surface, drawn onto their own canvas at kq device pixels per unit, a little bigger than the shape (strokes overshoot)
function toneBitmap(pts, col, kind, seed, kq) {
  const K = TONE[kind] || TONE.diag, B = [[], [], [], []]; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let i = 0; i < pts.length; i += 2) { x0 = Math.min(x0, pts[i]); x1 = Math.max(x1, pts[i]); y0 = Math.min(y0, pts[i + 1]); y1 = Math.max(y1, pts[i + 1]); }
  x0 -= 12; y0 -= 14; x1 += 12; y1 += 12; const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.ceil((x1 - x0) * kq)); cv.height = Math.max(1, Math.ceil((y1 - y0) * kq));
  const c = cv.getContext('2d'), pc = Pen.c, pk = Pen.k, pf = Pen.fade; Pen.c = c; Pen.k = kq; Pen.fade = 1; c.setTransform(kq, 0, 0, kq, -x0 * kq, -y0 * kq);
  if (K.ground && pts.length === 8) groundStrokes(pts, K, seed + 7, B); else planeStrokes(pts, K, seed + 7, B);
  if (!K.ground && pts.length > 8) { Pen.path(c, pts); c.clip(); }
  c.fillStyle = Pen.pat(col, 'chalk', true); const A = [.45, .7, .95, 1.25];
  for (let i = 0; i < 4; i++) { if (!B[i].length) continue; c.globalAlpha = Math.min(1, K.a * A[i] / 1.6); c.beginPath(); for (const r of B[i]) ribbon(c, r); c.fill(); }
  Pen.c = pc; Pen.k = pk; Pen.fade = pf; return { cv, pts: pts.slice(), x: x0, y: y0, w: cv.width / kq, h: cv.height / kq };
}
// the affine map taking one set of corners to another, if there is one that fits them all (else null: draw it again)
function fitAffine(A, P, loose) {
  if (A.length !== P.length) return null; const n = A.length / 2; let k = 2, best = 0;
  for (let i = 2; i < n; i++) { const cr = Math.abs((A[2] - A[0]) * (A[i * 2 + 1] - A[1]) - (A[3] - A[1]) * (A[i * 2] - A[0])); if (cr > best) { best = cr; k = i; } }
  if (best < 1) return null;
  const ax = A[2] - A[0], ay = A[3] - A[1], bx = A[k * 2] - A[0], by = A[k * 2 + 1] - A[1], det = ax * by - ay * bx;
  const px = P[2] - P[0], py = P[3] - P[1], qx = P[k * 2] - P[0], qy = P[k * 2 + 1] - P[1];
  const a = (px * by - qx * ay) / det, cc = (qx * ax - px * bx) / det, b = (py * by - qy * ay) / det, d = (qy * ax - py * bx) / det, e = P[0] - a * A[0] - cc * A[1], f = P[1] - b * A[0] - d * A[1];
  for (let i = 0; i < n; i++) { const x = A[i * 2], y = A[i * 2 + 1]; if (Math.abs(a * x + cc * y + e - P[i * 2]) + Math.abs(b * x + d * y + f - P[i * 2 + 1]) > (loose ? 6 : .8)) return null; }
  if (loose) return Math.abs(cc) < .5 ? [a, b, cc, d, e, f] : null;
  if (Math.abs(a * d - b * cc - 1) > .04) return null; // grown or shrunk: draw it again at the new size
  if (Math.abs(cc) > .12 || Math.abs(b) > .05) return null; // leaning too far (the ground, when the camera's moved on): grass that stood up would lie down
  return [a, b, cc, d, e, f];
}
// a stroke is [x,y, x,y, ...; w]: a few points and a width. ribbon() adds it to the path, tapered at both ends
function ribbon(c, r) {
  if (r.length === 5) { const w = r[4] / 2; c.moveTo(r[0] - w, r[1]); c.lineTo(r[2], r[3]); c.lineTo(r[0] + w, r[1]); c.closePath(); return; } // a flick: just a sliver
  const n = (r.length - 1) / 2, w = r[r.length - 1] / 2; if (n < 2) return; const L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1); let nx = -(r[b * 2 + 1] - r[a * 2 + 1]), ny = r[b * 2] - r[a * 2]; const l = Math.hypot(nx, ny) || 1;
    const t = i / (n - 1), h = w * (.35 + .65 * Math.sin(Math.PI * Math.min(1, .15 + t * .85))); nx *= h / l; ny *= h / l;
    L.push(r[i * 2] + nx, r[i * 2 + 1] + ny); R.push(r[i * 2] - nx, r[i * 2 + 1] - ny);
  }
  c.moveTo(L[0], L[1]); for (let i = 2; i < L.length; i += 2) c.lineTo(L[i], L[i + 1]); for (let i = R.length - 2; i >= 0; i -= 2) c.lineTo(R[i], R[i + 1]); c.closePath();
}
// which of the four pressures a stroke went down with: mostly middling, some light, the odd hard one
const press = r => { const q = r(); return q < .22 ? 0 : q < .62 ? 1 : q < .93 ? 2 : 3; };
// one pass of strokes along a line from a to b (in any space, mapped by f): broken into lengths, gaps where the paper shows,
// ends that overshoot or stop short. f(t, off) gives the point at t along the line, off across it
function strokeRun(f, len, K, r, B, w, hard) {
  let t = (r() - .62) * 7;
  while (t < len - 2) {
    const L = K.len + r() * K.lv, e = Math.min(t + L, len + (r() - .55) * 8), n = Math.max(2, Math.ceil((e - t) / 22)) + 1, bow = (r() - .5) * K.j * 2, ph = r() * 6, o = [];
    for (let i = 0; i < n; i++) { const u = i / (n - 1), q = f(lerp(t, e, u), Math.sin(u * Math.PI) * bow + Math.sin(u * 5 + ph) * K.j * .4); o.push(q[0], q[1]); }
    o.push(w * (.7 + r() * .6)); B[hard ? 3 : press(r)].push(o);
    t = e + 1 + r() * 5 + (r() < .14 ? 10 + r() * 22 : 0);
  }
}
// strokes on an upright surface: parallel lines at the surface's slant, anchored to its first corner so they go where it goes
function planeStrokes(pts, K, seed, B) {
  const ox = pts[0], oy = pts[1];
  for (let layer = 0; layer < 2; layer++) {
    if (layer && !K.cross) break; const a = K.ang + (layer ? K.xa : 0), dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx, gap = K.gap * (layer ? 1.6 : 1);
    let o0 = 1e9, o1 = -1e9; for (let i = 0; i < pts.length; i += 2) { const o = (pts[i] - ox) * nx + (pts[i + 1] - oy) * ny; o0 = Math.min(o0, o); o1 = Math.max(o1, o); }
    for (let k = Math.floor(o0 / gap) - 1; k <= o1 / gap + 1; k++) {
      const r = mulberry(hashN(seed * 7919 + k * 131 + layer * 77)); if (layer && r() > K.cross) continue;
      const o = (k + (r() - .5) * .5) * gap, ax = ox + nx * o, ay = oy + ny * o, sa = a + (r() - .5) * .07, ex = Math.cos(sa), ey = Math.sin(sa);
      // where this line crosses the shape
      let t0 = 1e9, t1 = -1e9; const m = pts.length / 2;
      for (let i = 0; i < m; i++) {
        const x1 = pts[i * 2] - ax, y1 = pts[i * 2 + 1] - ay, j2 = (i + 1) % m, x2 = pts[j2 * 2] - ax, y2 = pts[j2 * 2 + 1] - ay;
        const s1 = x1 * -ey + y1 * ex, s2 = x2 * -ey + y2 * ex; if ((s1 > 0) === (s2 > 0) || s1 === s2) continue;
        const u = s1 / (s1 - s2), t = (x1 + (x2 - x1) * u) * ex + (y1 + (y2 - y1) * u) * ey; t0 = Math.min(t0, t); t1 = Math.max(t1, t);
      }
      if (t1 - t0 < 3) continue;
      if (layer) { const c0 = lerp(t0, t1, r() * .7), c1 = Math.min(t1, c0 + 20 + r() * 50); t0 = c0; t1 = c1; } // the second layer: a patch where she pressed harder
      strokeRun((t, q) => [ax + ex * (t0 + t) - ey * q, ay + ey * (t0 + t) + ex * q], t1 - t0, K, r, B, K.w, layer && r() < .5);
    }
  }
}
// strokes on the ground (a four-cornered patch): its far edge and near edge found, and the strokes laid along the perspective
function groundStrokes(pts, K, seed, B) {
  let e = 0, ey = 1e9; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, y = pts[i * 2 + 1] + pts[j * 2 + 1]; if (y < ey) { ey = y; e = i; } }
  const P = i => [pts[((e + i) % 4) * 2], pts[((e + i) % 4) * 2 + 1]]; let a = P(0), b = P(1), d = P(2), cc = P(3); // a-b far, cc-d near
  if (a[0] > b[0]) { const t = a; a = b; b = t; const u = cc; cc = d; d = u; }
  const at = (u, v) => [lerp(lerp(a[0], b[0], u), lerp(cc[0], d[0], u), v), lerp(lerp(a[1], b[1], u), lerp(cc[1], d[1], u), v)];
  const nearW = Math.hypot(d[0] - cc[0], d[1] - cc[1]), farW = Math.hypot(b[0] - a[0], b[1] - a[1]), sc = v => lerp(farW, nearW, v) / Math.max(1, nearW);
  if (K === TONE.persp) {
    const n = Math.max(2, Math.round(nearW / K.gap));
    for (let k = 0; k < n; k++) {
      const r = mulberry(hashN(seed * 7919 + k * 131)), u = (k + .5 + (r() - .5) * .6) / n, p0 = at(u, 0), p1 = at(u, 1), len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
      strokeRun((t, q) => { const v = t / len, p = at(u + q / nearW / Math.max(.3, sc(v)), v); return p; }, len, K, r, B, K.w);
    }
    // and a few across, where the kid went back over it
    const m = Math.round(Math.hypot(cc[0] - a[0], cc[1] - a[1]) / 14);
    for (let k = 0; k < m; k++) { const r = mulberry(hashN(seed * 31 + k * 977 + 5)); if (r() > K.cross) continue; const v = (k + r()) / m, p0 = at(0, v), p1 = at(1, v), len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), u0 = r() * .6;
      strokeRun((t, q) => { const p = at(u0 + t / len, v); return [p[0], p[1] + q * .5]; }, len * (.2 + r() * .4), K, r, B, K.w * sc(v), true); }
    return;
  }
  // rub: sideways strokes in bands, like the pavement. grass: a few of those, then lots of flicks up, in clumps, more and bigger near you
  const rows = Math.max(3, Math.round(Math.hypot(cc[0] - a[0], cc[1] - a[1]) / (K.flick ? 6 : 4)));
  for (let k = 0; k < rows; k++) {
    const r = mulberry(hashN(seed * 7919 + k * 131)), v = 1 - Math.pow((k + r() * .8) / rows, 1.3), s = sc(v), p0 = at(0, v), p1 = at(1, v), len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), tilt = (r() - .5) * .1;
    if (!K.flick || r() < .3 + .3 * v) strokeRun((t, q) => { const p = at(t / len, v); return [p[0], p[1] + (q * .5 + (t - len / 2) * tilt) * s]; }, len, K, r, B, K.w * 1.5 * s);
    if (!K.flick) continue; const nc = Math.round(len / (20 + 26 * (1 - v)) * (.5 + r() * .5));
    for (let i = 0; i < nc; i++) { // a clump: three to six flicks fanned out
      const u = r(), m = 3 + (r() * 4 | 0), h0 = (5 + r() * 6) * s, pr = press(r);
      for (let f = 0; f < m; f++) { const p = at(u + (f - m / 2) * 2.6 * s / Math.max(1, len), v + (r() - .5) * .02), h = h0 * (.6 + r() * .6), lean = ((f - m / 2) * .5 + (r() - .5)) * 2.2 * s; B[f ? press(r) : pr].push([p[0], p[1], p[0] + lean, p[1] - h, (1.6 + r() * 1.3) * s]); }
    }
  }
}

// ---------- handwriting ----------
// markup: ~struck out~
const Hand = {
  wc: new Map(), pc: new Map(),
  parse(str) { let r = this.pc.get(str); if (r) return r; r = []; let st = 0; for (const ch of str) { if (ch === '~') { st ^= 1; continue; } r.push({ ch, st }); } this.pc.set(str, r); return r; },
  cw(c, font, ch) { const k = font + ch; let w = this.wc.get(k); if (w == null) { c.font = font; w = c.measureText(ch).width; this.wc.set(k, w); } return w; },
  len(str) { return this.parse(str).length; },
  width(c, str, sz) { const font = sz + 'px ' + HAND; let w = 0; for (const g of this.parse(str)) w += this.cw(c, font, g.ch); return w; },
  wrap(c, str, sz, maxW) { const words = str.split(' '), out = []; let cur = ''; for (const w of words) { const t = cur ? cur + ' ' + w : w; if (cur && this.width(c, t, sz) > maxW) { out.push(cur); cur = w; } else cur = t; } if (cur) out.push(cur); return out; },
  // n: how many letters are written so far. o: col, kind, al, align, seed, strike (0..1 how far a cross-out has got)
  write(c, str, x, y, sz, n, o) {
    o = o || {}; const font = sz + 'px ' + HAND, gl = this.parse(str); if (n == null) n = 1e9;
    let tw = 0; for (const g of gl) tw += this.cw(c, font, g.ch);
    if (o.align === 'center') x -= tw / 2; else if (o.align === 'right') x -= tw;
    const rng = mulberry(hashN((o.seed || strHash(str)) + Pen.boil * 7));
    c.font = font; c.textBaseline = 'alphabetic'; c.globalAlpha = o.al == null ? 1 : o.al;
    const pat = Pen.pat(o.col || (o.kind === 'pencil' ? COL.pencil : COL.chalk), o.kind || 'chalk');
    let cx = x, sa = null, sb = null;
    for (let i = 0; i < gl.length && i < n; i++) {
      const g = gl[i], w = this.cw(c, font, g.ch), r1 = rng(), r2 = rng();
      if (g.ch !== ' ') { c.save(); c.translate(cx + w / 2, y + (r2 - .5) * sz * .05); c.rotate((r1 - .5) * .07); c.fillStyle = pat; c.fillText(g.ch, -w / 2, 0); c.restore(); }
      if (g.st) { if (sa == null) sa = cx; sb = cx + w; }
      cx += w;
    }
    c.globalAlpha = 1;
    const st = o.strike == null ? 1 : o.strike;
    if (sa != null && st > 0) { const k0 = Pen.k; Pen.line([sa - 3, y - sz * .24, sb + 4, y - sz * .3], { w: Math.max(2, sz * .09), col: COL.pink, seed: 77, p: st, j: 1, al: o.al }); Pen.line([sb + 2, y - sz * .34, sa - 1, y - sz * .2], { w: Math.max(1.6, sz * .07), col: COL.pink, seed: 78, p: clamp(st * 2 - 1, 0, 1), j: 1, al: o.al }); Pen.k = k0; }
    return tw;
  }
};

// ---------- the page: gray paper with real tooth ----------
function makePaper(w, h, dpr) {
  const g = document.createElement('canvas'); g.width = Math.ceil(w * dpr); g.height = Math.ceil(h * dpr); const x = g.getContext('2d'), r = mulberry(4242);
  x.fillStyle = COL.paper; x.fillRect(0, 0, g.width, g.height);
  // tooth
  const T = 192, t = document.createElement('canvas'); t.width = t.height = T; const tx = t.getContext('2d'), im = tx.createImageData(T, T);
  for (let i = 0; i < T * T; i++) { const v = r(), l = v < .5 ? 255 : 0, a = Math.pow(Math.abs(v - .5) * 2, 2.2) * 30; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = l; im.data[i * 4 + 3] = a; }
  tx.putImageData(im, 0, 0); x.fillStyle = x.createPattern(t, 'repeat'); x.fillRect(0, 0, g.width, g.height);
  // old smudges: places where a hand rested, where something was rubbed out
  for (let i = 0; i < 26; i++) { const cx = r() * g.width, cy = r() * g.height, rad = (60 + r() * 260) * dpr, lightS = r() < .55, gr = x.createRadialGradient(cx, cy, 0, cx, cy, rad); gr.addColorStop(0, lightS ? 'rgba(210,208,225,.035)' : 'rgba(10,10,14,.09)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.save(); x.translate(cx, cy); x.rotate(r() * 3); x.scale(1, .35 + r() * .5); x.translate(-cx, -cy); x.fillRect(cx - rad, cy - rad, rad * 2, rad * 2); x.restore(); }
  // a few stray fibres
  x.strokeStyle = 'rgba(225,222,238,.05)'; x.lineWidth = dpr * .6; for (let i = 0; i < 70; i++) { const a = r() * g.width, b = r() * g.height, an = r() * TAU, L = (4 + r() * 16) * dpr; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + Math.cos(an) * L * .5 + (r() - .5) * 6, b + Math.sin(an) * L * .5 + (r() - .5) * 6, a + Math.cos(an) * L, b + Math.sin(an) * L); x.stroke(); }
  // the edges of the page fall away
  const v = x.createRadialGradient(g.width / 2, g.height * .5, Math.min(g.width, g.height) * .35, g.width / 2, g.height * .5, Math.hypot(g.width, g.height) * .62); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(8,8,11,.5)'); x.fillStyle = v; x.fillRect(0, 0, g.width, g.height);
  return g;
}
