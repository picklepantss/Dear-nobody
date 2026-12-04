'use strict';
// your line. drag in the air and it stays, in gold: only you are gold, and only cleo notices you. nobody else ever reacts to it.
// what it becomes is decided by where you drew it, never by its shape. first match wins:
//   on somebody's head: they wear it. they don't know. she does
//   in the sky over somebody: weather. it rains from whatever you drew. nobody gets wet
//   anywhere else: it gets two eyes, wakes up and follows cleo. she names it. badly
// your points are kept as you drew them, only thinned a little. Pen.line gives them the same wobble as everything else.
// once it's something, a big one shrinks to fit (your points stay; it just gets smaller). scrub back and forth over one of yours and it rubs out.

// her lines about your drawings. handwriting only. she guesses what it is, gets it wrong, and takes the credit
const DOODLE = {
  names: [ // [what it's called, how she says so]
    ['gerald', "(it's a dog. probably. i'm calling it gerald.)"], ['soup', "(that one's soup.)"], ['mr. business', '(mr. business. he has a meeting.)'],
    ['linda', '(a horse. obviously. her name is linda.)'], ['kevin', "(it's a worm with plans. kevin.)"], ['the tax return', '(cat or tax return. tax return.)'],
    ['carol', '(a lamp that walks. carol.)'], ['spoon', "(that's a duck. it's called spoon. don't ask.)"],
    ['steve', '(no idea what that is. steve.)'], ['doug', '(a cloud that gave up. doug.)'], ['mistake', "(it's a mistake. its name is also mistake.)"]
  ],
  bye: n => `(bye, ${n}.)`,
  worn: { vi: "(something's on my head. it's a look. i chose it.)", jess: "(jess is wearing a hat. she doesn't know. i won't tell her.)", dad: "(mr. pickett's wearing a crown. he'd be so into it.)" },
  rain: { vi: '(personal rain. love that for me.)', jess: '(i drew jess a raincloud. she has no idea. it suits her.)', dad: "(it's raining on mr. pickett. he hasn't noticed. he never notices.)" }
};
const PENTA = [76, 79, 81, 83, 86, 88]; // e g a b d e: the guitar's key, so a squeak never clashes
const INK = { col: COL.gold, w: 2.6, j: .7 };
const FIT = { crit: 46, worn: 44, rain: 130 }; // the most a drawing can be once it's something: pets are pet-sized, hats hat-sized. rain is only capped across

const dd = () => G.dd || (G.dd = { all: [], pen: null, made: 0, named: 0, said: -9 });
const cast = () => [G.vi, G.jess, G.dad].filter(a => a.born && a.p >= 1 && !a.inside); // who's out on the street
// the page is busy: her writing still going, somebody talking, or the scene closing
const hush = () => state !== 'play' || !!G.endT || !!G.S.quiet || !!VOICE.cur || G.said.some(s => RT - s.t0 < s.dur) || D.rows.some(r => r.fade == null && RT - r.t0 < r.dur + .3);
function note(text) { const S = dd(); if (hush() || RT - S.said < 3) return; S.said = RT; pencil(text); } // one quiet line, never queued
// one quiet line once the page is quiet: never in the middle of somebody talking, given up on after a while
function later(text, wait, ok) { const S = dd(), g0 = G; side(function* () { const t0 = RT; yield until(() => G !== g0 || (!hush() && RT - S.said > 1.5) || RT - t0 > (wait || 12)); if (G !== g0 || hush() || (ok && !ok())) return; S.said = RT; pencil(text); }); }
// shrinking to fit. your points stay exactly as drawn; the whole drawing just gets smaller about its own middle, over .4s, with a little pop
function fitK(d) { if (d.ks >= 1) return 1; const t = clamp((RT - d.kT) / .4, 0, 1); return lerp(1, d.ks, ease(t)) * (1 - .1 * Math.sin(t * Math.PI)); }
function fitPts(d) { const k = fitK(d); d.kNow = k; if (d.pts && d.kc === k) return d.pts; d.kc = k; d.pts = []; for (let i = 0; i < d.src.length; i += 2) d.pts.push(d.ox + (d.src[i] - d.ox) * k, d.oy + (d.src[i + 1] - d.oy) * k); return d.pts; }
function fitted(d, src, max, across) { const B = bounds(src), w = B[2] - B[0], h = B[3] - B[1]; return Object.assign(d, { src, ox: (B[0] + B[2]) / 2, oy: (B[1] + B[3]) / 2, ks: Math.min(1, max / Math.max(1, across ? w : Math.max(w, h))), kT: d.kT || RT }); }
function bounds(pts) { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let i = 0; i < pts.length; i += 2) { x0 = Math.min(x0, pts[i]); x1 = Math.max(x1, pts[i]); y0 = Math.min(y0, pts[i + 1]); y1 = Math.max(y1, pts[i + 1]); } return [x0, y0, x1, y1]; }

// ---------- while you draw ----------
function penStart(sx0, sy0) { const S = dd(), w = toWorld(sx0, sy0); S.pen = { pts: [w[0], w[1]], len: 0, seed: 7001 + (S.made++ % 97) * 13, ssx: sx0, ssy: sy0, acc: 0, lt: RT, tip: w }; }
function penMove(px, py) {
  const P = dd().pen; if (!P) return; const w = toWorld(px, py), n = P.pts.length, d = Math.hypot(w[0] - P.pts[n - 2], w[1] - P.pts[n - 1]); P.tip = w;
  if (d >= 2.5) { P.pts.push(w[0], w[1]); P.len += d; } // light thinning, nothing more
  // the scratch: one tiny noise every few pixels, so faster is more often, and a little higher
  const ds = Math.hypot(px - P.ssx, py - P.ssy), sp = ds / Math.max(.008, RT - P.lt); P.acc += ds; P.ssx = px; P.ssy = py; P.lt = RT;
  if (P.acc > 15) { P.acc = 0; if (Snd.a && Snd.on) Snd.noise(.045, .02, clamp(2200 + sp * 2.4, 2200, 6600), 2.4);
    if (Math.random() < .55) { const g = Math.random() * TAU, v = 20 + Math.random() * 50; G.sparks.push({ x: px, y: py, vx: Math.cos(g) * v, vy: Math.sin(g) * v - 20, t: RT, life: .35 + Math.random() * .3, c: 4, s: 1.6 + Math.random() * 2.2 }); } } // GLIT[4] is gold
  G.vi.gaze = { sx: px, sy: py, until: RT + .7 }; // she watches the tip. nobody else does
}

// ---------- when you let go: what did you draw? ----------
function penEnd() {
  const S = dd(), P = S.pen; S.pen = null; if (!P) return; const pts = P.pts;
  if (P.len < 25) { S.all.push({ kind: 'fade', pts, seed: P.seed, t1: RT }); return; } // too small to be anything
  const B = bounds(pts), cx = (B[0] + B[2]) / 2, cy = (B[1] + B[3]) / 2;
  // 1. worn: it's on somebody's head
  let best = null, bd = 1e9; // the nearest head it's on. further back, a smaller head
  for (const a of cast()) { const h = headAt(a), k = a.pj ? a.pj.s : 1, d = Math.abs(cx - h.x); if (d < 24 * k + 4 && cy > h.y - 34 * k - 4 && cy < h.y + 14 * k && d < bd) { best = a; bd = d; } }
  if (best) return wear(best, pts, P.seed);
  // 2. weather: up in the sky, over somebody
  if (cy < -240) { const under = cast().filter(a => ax(a) > B[0] - 4 && ax(a) < B[2] + 4); if (under.length) return weather(pts, P.seed); }
  // 3. anything else wakes up
  creature(pts, P.seed, B);
}

// ---------- worn ----------
// kept in the wearer's own head space (a.headM, from the last time they were drawn), so it turns, leans, hops and squashes with them
function wear(a, pts, seed) {
  const S = dd(), inv = a.headM.inverse(), loc = [];
  for (let i = 0; i < pts.length; i += 2) { const q = inv.transformPoint(new DOMPoint(pts[i], pts[i + 1])); loc.push(q.x, q.y); }
  const mine = S.all.filter(d => d.kind === 'worn' && d.a === a && !d.t1); if (mine.length >= 3) mine[0].t1 = RT; // three hats is plenty
  S.all.push(fitted({ kind: 'worn', a, seed, t0: RT }, loc, FIT.worn));
  Snd.sfx('tick'); if (a.id === 'vi') { kick(a, .15); jump(a, 60); note(DOODLE.worn.vi); return; } // she can see it on herself
  if (!hush()) { const h = headAt(a); G.vi.gaze = { x: h.x, y: h.y - 20, until: RT + 1.6 }; } note(DOODLE.worn[a.id]); // they have no idea. she glances
}

// ---------- weather ----------
function weather(raw, seed) {
  const w = fitted({ kind: 'rain', seed, t0: RT, hit: new Set(), snd: RT }, raw, FIT.rain, true), pts = []; // where it rains: from where it ends up, once it's small enough
  for (let i = 0; i < raw.length; i += 2) pts.push(w.ox + (raw[i] - w.ox) * w.ks, w.oy + (raw[i + 1] - w.oy) * w.ks); const B = bounds(pts);
  const cols = {}; for (let i = 0; i < pts.length; i += 2) { const k = Math.round(pts[i] / 7); if (!cols[k] || pts[i + 1] > cols[k][1]) cols[k] = [pts[i], pts[i + 1]]; } // it drips from its lowest points
  Object.assign(w, { drops: Object.keys(cols).sort((a, b) => a - b).map(k => cols[k]), x0: B[0], x1: B[2] });
  const S = dd(), old = S.all.filter(d => d.kind === 'rain'); if (old.length >= 6) S.all.splice(S.all.indexOf(old[0]), 1);
  S.all.push(w); Snd.sfx('rain');
}
function rainSeen(a) { // ink rain wets nobody. she sees it, and that's all
  if (hush()) return; if (a.id === 'vi') { const v = a; side(function* () { v.face = 'annoyed'; yield secs(2.6); if (v.face === 'annoyed') v.face = 'flat'; }); note(DOODLE.rain.vi); return; } // not amused
  G.vi.gaze = { x: ax(a), y: -250, until: RT + 1.6 }; note(DOODLE.rain[a.id]);
}

// ---------- creatures ----------
// it lives around its own middle (x, y). it shrinks to pet size as it wakes, so its size is always asked fresh: box() and eyes()
function creature(pts, seed, B) {
  const S = dd(), ax = (B[0] + B[2]) / 2, ay = (B[1] + B[3]) / 2, floaty = ay < -150, loc = [];
  for (let i = 0; i < pts.length; i += 2) loc.push(pts[i] - ax, pts[i + 1] - ay);
  const live = S.all.filter(d => d.kind === 'crit' && !d.t1);
  if (live.length >= 3) { const o = live[0]; o.t1 = RT + .5; o.jump = 14; squeak(o); if (o.name) note(DOODLE.bye(o.name)); } // the oldest waves, and goes
  const wake = RT + .8, c = fitted({ kind: 'crit', seed, x: ax, y: ay, vy: 0, t0: RT, wakeT: wake, kT: wake, awake: false, floaty, restY: clamp(ay, -205, -160),
    jump: 0, ph: 0, moving: false, blinkT: 1.5 + Math.random() * 2, note: PENTA[S.made % PENTA.length] }, loc, FIT.crit);
  c.hw = (B[2] - B[0]) / 2; c.hh = (B[3] - B[1]) / 2; S.all.push(c); return c;
}
const box = c => { const k = c.kNow || 1; return [c.hw * k, c.hh * k]; }; // half its width and height, as it is now
function eyes(c) { const b = box(c), w = b[0] * 2, h = b[1] * 2, gap = clamp(w * .15, 3, 7), ey = h < 12 ? -b[1] - 5 : -b[1] + h * .32; return [-gap, ey, gap, ey]; } // inside the box, near the top
function squeak(c) {
  c.jump = Math.max(c.jump, 9); const a = Snd.a; if (!a || !Snd.on) return; const t = a.currentTime, f = 440 * Math.pow(2, (c.note - 69) / 12);
  Snd.tone(f * .94, .05, 'sine', .035, f, t); Snd.tone(f, .14, 'triangle', .045, 0, t + .045);
}
function nameIt(c) { // the first time it wakes, she names it, in pencil, when the page is quiet. she jumps the first time
  const S = dd(), n = DOODLE.names[S.named++ % DOODLE.names.length]; c.name = n[0];
  if (S.named === 1 && !hush()) { const v = G.vi; v.face = 'wide'; kick(v, .2); jump(v, 80); v.gaze = { x: c.x, y: c.y, until: RT + 1.5 }; side(function* () { yield secs(1.1); if (v.face === 'wide') v.face = 'flat'; }); }
  later(n[1], 12, () => !c.t1);
}
function stepCritter(c, i, dt) {
  const v = G.vi; c.jump = Math.max(0, c.jump - dt * 34); c.blinkT -= dt; if (c.blinkT < -.13) c.blinkT = 1.8 + Math.random() * 3.5;
  fitPts(c); // shrinking, as it wakes
  if (!c.awake) { if (RT >= c.wakeT) { c.awake = true; c.jump = 7; squeak(c); for (let q = 0; q < 6; q++) G.sparks.push({ x: sx(c.x), y: sy(c.y - box(c)[1] * .4), vx: (Math.random() - .5) * 120, vy: -40 - Math.random() * 60, t: RT, life: .5, c: 4, s: 2.4 }); nameIt(c); } return; }
  if (c.t1 || c.rubbing) return; // waving goodbye, or being rubbed out
  // its resting height: on the ground, or a little below where it was drawn if it was drawn high
  if (c.floaty) c.y = approach(c.y, c.restY, dt * 45);
  else { const gy = -box(c)[1]; c.vy += 700 * dt; c.y += c.vy * dt; if (c.y >= gy) { c.y = gy; if (c.vy > 160) { c.vy = -c.vy * .28; Snd.sfx('tick'); } else c.vy = 0; } }
  const wn = windX(); if (Math.abs(wn) > .3 && !c.floaty) { c.x += wn * 190 * dt; c.moving = false; c.jump = Math.max(c.jump, 3 + Math.abs(Math.sin(RT * 26)) * 6); c.blown = true; return; } // the wind takes it. after, it scrambles back
  if (c.blown) { c.blown = false; c.jump = 10; squeak(c); }
  // close to her, where you can see it: the first trots just ahead like a dog, the next just behind, the third further ahead
  const o = [30, -28, 56][i % 3], want = v.x + v.f * (o + Math.sign(o) * Math.max(0, box(c)[0] - 12)) * (c.floaty ? .8 : 1), dx = want - c.x; // a wide one stands a little further off, so it's beside her, not on her
  if (Math.abs(dx) > (c.moving ? 3 : 16)) { c.moving = true; c.x += Math.sign(dx) * clamp(Math.abs(dx) * 1.6, 40, 135) * dt; c.ph += dt * 11; } else { c.moving = false; c.ph = 0; }
  c.x = clamp(c.x, -200, X.edge);
}

// space or enter: the ink draws a small wobbly loop for you, next to her. never a neat circle
function autoLoop() {
  const S = dd(); if (S.pen || G.ptr) return; const v = G.vi, cx = v.x + 44 * (v.f || 1), cy = -30, ph = Math.random() * TAU, n = 24, pts = [];
  for (let i = 0; i <= n; i++) { const t = ph + i / n * TAU * 1.15, r = 13 * (1 + .2 * Math.sin(t * 2.3 + ph) + (Math.random() - .5) * .14); pts.push([sx(cx + Math.cos(t) * r * 1.15), sy(cy + Math.sin(t) * r * .85 + i * .3)]); }
  G.ptr = { id: -2, mode: 'auto' }; penStart(pts[0][0], pts[0][1]);
  side(function* () { for (const q of pts.slice(1)) { penMove(q[0], q[1]); yield secs(.022); } if (G.ptr && G.ptr.mode === 'auto') G.ptr = null; penEnd(); });
}

// ---------- rubbing your own drawing out ----------
// a drag that starts on one of your drawings and scrubs back and forth over it, staying on it, rubs it away.
// one that leaves it is just a new drawing. a tap is what it always was: a creature squeaks, a hat pokes whoever wears it
function ownBox(d) { // where it is on the street now
  if (d.kind === 'crit') { const b = box(d), y = d.y - d.jump; return [d.x - b[0], y - b[1], d.x + b[0], y + b[1]]; }
  const P = fitPts(d); if (d.kind === 'rain') return bounds(P);
  const m = d.a.headM, q = []; for (let i = 0; i < P.length; i += 2) { const w = m.transformPoint(new DOMPoint(P[i], P[i + 1])); q.push(w.x, w.y); } return bounds(q);
}
const wornGone = d => d.kind === 'worn' && (!d.a.born || d.a.p <= 0 || d.a.inside || !d.a.headM);
function ownAt(wx, wy) {
  const S = G.dd; if (!S) return null;
  for (let i = S.all.length - 1; i >= 0; i--) { const d = S.all[i]; if (d.t1 || d.kind === 'fade' || wornGone(d)) continue; const B = ownBox(d); if (wx > B[0] - 8 && wx < B[2] + 8 && wy > B[1] - 8 && wy < B[3] + 8) return d; }
  return null;
}
function ownStart(d, p) { Object.assign(p, { mode: 'own', d, path: [p.sx, p.sy], len: 0, inLen: 0, turns: 0, dir: 0, ex: p.sx }); d.rubbing = true; if (d.kind === 'crit') squeak(d); }
function ownMove(p, px, py) {
  const d = p.d, w = toWorld(px, py), l = Math.hypot(px - p.sx, py - p.sy) / K, B = ownBox(d), m = 12; p.path.push(px, py); p.len += l; p.sx = px; p.sy = py; if (d.t1) return;
  const dx = px - p.ex; if (Math.abs(dx) > 6) { const s = Math.sign(dx); if (p.dir && s !== p.dir) p.turns++; p.dir = s; p.ex = px; } // back and forth is rubbing; round and round is drawing
  if (w[0] > B[0] - m && w[0] < B[2] + m && w[1] > B[1] - m && w[1] < B[3] + m) p.inLen += l;
  if (p.len > 18 && p.inLen / p.len < .75) { d.rubbing = false; p.mode = 'draw'; replay(p); return; } // it left: that was a drawing after all
  const k = p.len / (2.5 * Math.hypot(B[2] - B[0] + m * 2, B[3] - B[1] + m * 2)); // scrubbed over two and a half times its size: gone
  d.rub = Math.max(d.rub || 0, clamp((k - .12) / .88, 0, 1)); if (d.rub > 0 && Math.random() < .3) Snd.sfx('rub');
  if (k >= 1) rubOut(d);
}
function ownUp(p) {
  const d = p.d; d.rubbing = false; if (d.t1) return;
  if (p.moved < 12) { if (d.kind === 'worn') poke(d.a); else if (d.kind === 'rain' && !G.lock) G.target = toWorld(p.sx, p.sy)[0]; return; } // a tap
  if ((d.rub || 0) > .25 && p.turns >= 4) return; // you rubbed, then stopped: it comes back
  replay(p); penEnd(); // a little drag that stayed on it: a drawing on top
}
function replay(p) { penStart(p.path[0], p.path[1]); for (let i = 2; i < p.path.length; i += 2) penMove(p.path[i], p.path[i + 1]); }
function rubOut(d) { d.t1 = RT; d.rubbed = true; d.rub = 1; d.rubbing = false; Snd.sfx('erase'); if (d.kind === 'crit' && d.name) later(DOODLE.bye(d.name), 8); }
// the smudge it leaves while you rub: a grey smear, and the line dragged a little sideways
function smudge(d) {
  const r = d.rub || 0; if (!r || d.t1) return; const P = fitPts(d), o = []; for (let i = 0; i < P.length; i += 2) o.push(P[i] + r * 3.5, P[i + 1] + r * 1.5);
  Pen.glow(d.ox, d.oy, 24 + r * 12, 15 + r * 6, .1 * r, '210,208,225'); Pen.line(o, Object.assign({}, INK, { seed: d.seed + 3, al: .3 * r, w: INK.w * (1 + r * .8) }));
}

// ---------- one step ----------
function stepDoodles(dt) {
  const S = G.dd; if (!S) return; let n = 0;
  for (const d of S.all) {
    if (d.rub && !d.rubbing && !d.t1) d.rub = Math.max(0, d.rub - dt * 1.5); // let go halfway: it comes back
    if (d.kind === 'crit') stepCritter(d, d.t1 ? 0 : n++, dt);
    else if (d.kind === 'rain' && RT - d.t0 < 6) { // rains for a while, over whoever is under it. ink rain: nobody gets wet
      if (RT - d.snd > 2) { d.snd = RT; Snd.sfx('rain'); }
      for (const a of cast()) if (ax(a) > d.x0 - 6 && ax(a) < d.x1 + 6 && !d.hit.has(a.id)) { d.hit.add(a.id); rainSeen(a); }
    }
  }
  S.all = S.all.filter(d => !(d.t1 && RT - d.t1 > (d.kind === 'fade' ? .7 : d.rubbed ? .4 : 1.2)));
}

// ---------- drawing them (street units) ----------
function drawDoodles() {
  const S = G.dd; if (!S) return; const c = Pen.c, v = G.vi, tip = S.pen && S.pen.tip; Pen.boil = Math.floor(RT * 6);
  for (const d of S.all) {
    const fade = (d.t1 ? 1 - clamp((RT - d.t1) / (d.kind === 'fade' ? .7 : d.rubbed ? .4 : 1.2), 0, 1) : 1) * (1 - .8 * (d.rub || 0)); // rubbing it out: it goes as you rub
    if (d.kind === 'fade') { Pen.line(d.pts, Object.assign({ seed: d.seed, al: fade }, INK)); continue; }
    if (d.kind === 'rain') {
      const t = RT - d.t0, wet = t < 6 ? clamp((6 - t) / .6, 0, 1) : 0; smudge(d); Pen.line(fitPts(d), Object.assign({ seed: d.seed, al: (.78 + .22 * wet) * fade }, INK)); // after the rain, a quiet doodle in the sky
      if (wet > 0) d.drops.forEach((p, i) => { for (let q = 0; q < 2; q++) { const k = (RT * 1.1 + i * .29 + q * .5) % 1, ry = p[1] + 4 + k * Math.max(30, -p[1] - 4); Pen.line([p[0], ry, p[0] - 2.5, ry + 9], { w: 1.8, col: COL.blue, seed: 520 + i, j: .2, al: (1 - k * .7) * wet * fade }); } });
      continue;
    }
    if (d.kind === 'worn') {
      if (wornGone(d)) continue; const m = d.a.headM;
      c.save(); c.transform(m.a, m.b, m.c, m.d, m.e, m.f); smudge(d); Pen.line(fitPts(d), Object.assign({ seed: d.seed, al: fade }, INK)); c.restore(); continue;
    }
    if (d.kind === 'crit') {
      const hop = d.jump + (d.moving && !d.floaty ? Math.abs(Math.sin(d.ph)) * 7 : 0), bob = d.floaty && d.awake ? Math.sin(RT * 2 + d.seed) * 4 : 0;
      c.save(); c.translate(d.x, d.y - hop + bob); smudge(d); Pen.line(fitPts(d), Object.assign({ seed: d.seed, al: fade }, INK));
      if (d.awake) { // two dot eyes, looking at your pen, or at her. they open once it's done shrinking
        const pop = clamp((RT - d.wakeT - (d.ks < 1 ? .4 : 0)) / .15, 0, 1), lx = (tip ? tip[0] : v.x) - d.x, ly = (tip ? tip[1] : v.y - 80) - (d.y - hop + bob), ll = Math.hypot(lx, ly) || 1, E = eyes(d);
        for (let e = 0; e < 4; e += 2) { const ex = E[e], ey = E[e + 1];
          if (d.blinkT < 0) Pen.line([ex - 2.4, ey + .3, ex + 2.4, ey + .5], { w: 1.6, seed: d.seed + e, j: .2, al: fade });
          else { Pen.dot(ex, ey, 2.5 * pop, COL.chalk, fade); c.globalAlpha = fade; c.fillStyle = COL.dark; c.beginPath(); c.arc(ex + lx / ll * 1.1, ey + ly / ll * 1.1, 1.15 * pop, 0, TAU); c.fill(); c.globalAlpha = 1; } }
      }
      c.restore();
    }
  }
  if (S.pen && S.pen.pts.length >= 4) { const P = S.pen; Pen.line(P.pts, Object.assign({ seed: P.seed }, INK)); Pen.glow(P.tip[0], P.tip[1], 12, 12, .22, '236,210,124'); } // the line you're drawing right now
}
