'use strict';
// your line. drag in the air and it stays, in gold: only you are gold.
// what it becomes is decided by where you drew it, never by its shape. first match wins:
//   over a pencil wish: you traced it, so it rubs the wish in
//   on somebody's head: they wear it. over brad's mouth while vi wants him quiet, that's the wish
//   in the sky over somebody: weather. it rains from whatever you drew
//   anywhere else: it gets two eyes, wakes up and follows vi. she names it. badly
// your points are kept as you drew them, only thinned a little. Pen.line gives them the same wobble as everything else.

// her lines about your drawings. handwriting only, no voice yet. she guesses what it is, gets it wrong, and takes the credit
const DOODLE = {
  names: [ // [what it's called, how she says so]
    ['gerald', "(it's a dog. probably. i'm calling it gerald.)"], ['soup', "(that one's soup.)"], ['mr. business', '(mr. business. he has a meeting.)'],
    ['linda', '(a horse. obviously. her name is linda.)'], ['kevin', "(it's a worm with plans. kevin.)"], ['the tax return', '(cat or tax return. tax return.)'],
    ['brad two', "(it's small and loud. brad two.)"], ['carol', '(a lamp that walks. carol.)'], ['spoon', "(that's a duck. it's called spoon. don't ask.)"],
    ['steve', '(no idea what that is. steve.)'], ['doug', '(a cloud that gave up. doug.)'], ['mistake', "(it's a mistake. its name is also mistake.)"]
  ],
  did: [n => `adopted ${n}. did not ask to.`, n => `adopted ${n}. it followed me. i let it.`, n => `adopted ${n}. that's three. i'm not a zoo.`], // the end page
  bye: n => `(bye, ${n}.)`,
  worn: { vi: "(something's on my face. it's a look. i chose it.)", jess: '(i gave jess a hat. with my mind. it suits her.)', leo: "(leo has a halo now. he didn't earn it.)", brad: "(brad's wearing a crown. i did that. ironically.)" },
  wet: { vi: '(personal rain. love that for me.)', jess: "(it's raining on jess. only jess. that wasn't me.)", leo: '(a duck is raining on leo. i allowed it.)', brad: '(a sock is raining on brad. good.)' }
};
const WORN_SAY = { jess: 'jwhat', leo: 'meant', brad: 'bhey' }; // what they say about wearing it (lines they already have)
const WET_SAY = { jess: 'jwho', leo: 'meant', brad: 'hair' };
const PENTA = [76, 79, 81, 83, 86, 88]; // e g a b d e: the guitar's key, so a squeak never clashes
const HEADC = { vi: -80, jess: -88, leo: -97, brad: -102 }; // the middle of each head, from cast.js
const BRADMOUTH = [11, -93]; // his mouth, in his own facing space, from drawBrad
const INK = { col: COL.gold, w: 2.6, j: .7 };

const dd = () => G.dd || (G.dd = { all: [], pen: null, made: 0, named: 0, adopted: 0, said: -9 });
const cast = () => [G.vi, G.jess, G.leo, G.brad];
// a story moment that should stay quiet: a beat running, her voice, the rubbed-out line, the ending
const hush = () => state !== 'play' || storyBusy() || !!VOICE.cur || !!G.endT || !!G.ask || (G.ptr && G.ptr.mode === 'erase') || (G.erased && G.erased.foundAt && RT - G.erased.foundAt < 7) || G.triggers.some(t => t.run === ending && t.fired);
const talkOk = () => !(VOICE.cur || VOICE.cast || G.said.some(s => RT - s.t0 < s.dur) || storyBusy()); // same rule as a poke
function note(text) { const S = dd(); if (hush() || RT - S.said < 3) return; S.said = RT; pencil(text); } // one quiet line, never queued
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
  for (const a of cast()) if (a.born) a.gaze = { sx: px, sy: py, until: RT + .7 }; // everybody watches the tip
}

// ---------- when you let go: what did you draw? ----------
function penEnd() {
  const S = dd(), P = S.pen; S.pen = null; if (!P) return; const pts = P.pts, scr = [sx(P.tip[0]), sy(P.tip[1])];
  if (P.len < 25) { S.all.push({ kind: 'fade', pts, seed: P.seed, t1: RT }); return; } // too small to be anything
  const B = bounds(pts), cx = (B[0] + B[2]) / 2, cy = (B[1] + B[3]) / 2;
  // 1. traced: most of it lies over a pencil wish. that's rubbing it in, as much as you drew
  for (const id in G.ghosts) {
    const g = G.ghosts[id]; if (g.state !== 'offer' || !g.r) continue; const Q = g.pos(); let inside = 0;
    for (let i = 2; i < pts.length; i += 2) { const mx = (pts[i] + pts[i - 2]) / 2, my = (pts[i + 1] + pts[i - 1]) / 2; if (Math.hypot(mx - Q[0], (my - Q[1]) * 1.3) < g.r * 1.1) inside += Math.hypot(pts[i] - pts[i - 2], pts[i + 1] - pts[i - 1]); }
    if (inside / P.len < .55) continue;
    for (let i = 2; i < pts.length && g.state === 'offer'; i += 2) rubWish(id, 'move', [pts[i], pts[i + 1]], Math.hypot(pts[i] - pts[i - 2], pts[i + 1] - pts[i - 1]), [sx(pts[i]), sy(pts[i + 1])]);
    Snd.sfx('scratch'); S.all.push({ kind: 'fade', pts, seed: P.seed, t1: RT + .3 }); return;
  }
  // 2. worn: it's on somebody's head
  for (const a of cast()) {
    if (!a.born || a.p < 1) continue; const lift = a.id === 'leo' && a.onBoard ? 7 : 0;
    if (Math.abs(cx - a.x) < 22 && cy > a.y - HEADTOP[a.id] - lift - 8 && cy < a.y + HEADC[a.id] - lift + 18) return wear(a, pts, P.seed, scr);
  }
  // 3. weather: up in the sky, over somebody
  if (cy < -150) { const under = cast().filter(a => a.born && a.p >= 1 && a.x > B[0] - 4 && a.x < B[2] + 4); if (under.length) return weather(pts, P.seed, B, under); }
  // 4. anything else wakes up
  creature(pts, P.seed, B);
}

// ---------- worn ----------
function headOff(a) { // where the head is, relative to where it'd be standing still: the walk bob, and the look
  const s = Math.abs(Math.sin(a.ph)), mv = a.moving, bob = a.id === 'vi' ? (mv ? s * 1.6 : Math.sin(RT * 1.7) * .5) : a.id === 'jess' ? (mv ? s * 1.5 : Math.sin(RT * 1.5 + 2) * .5)
    : a.id === 'leo' ? (a.onBoard ? 7 : 0) + (!a.onBoard && mv ? s * 2 : Math.sin(RT * 1.4 + 1) * .5) : (mv ? s * 1.5 : Math.sin(RT * 1.2 + 4) * .6);
  return [a.lookX, -bob];
}
function wear(a, pts, seed, scr) {
  const S = dd(), o = headOff(a), loc = [];
  for (let i = 0; i < pts.length; i += 2) loc.push((pts[i] - a.x) * a.f - o[0], pts[i + 1] - a.y + a.hop - o[1]); // in their own facing space, so it turns when they turn
  const mine = S.all.filter(d => d.kind === 'worn' && d.a === a && !d.t1); if (mine.length >= 3) mine[0].t1 = RT; // three hats is plenty
  S.all.push({ kind: 'worn', a, pts: loc, seed, t0: RT });
  // over brad's mouth while she's wishing he'd stop: that's the wish
  if (a.id === 'brad' && G.ghosts.scrib && G.ghosts.scrib.state === 'offer') { for (let i = 0; i < loc.length; i += 2) if (Math.hypot(loc[i] - BRADMOUTH[0], loc[i + 1] - BRADMOUTH[1]) < 10) { grant('scrib', [sx(a.x + BRADMOUTH[0] * a.f), sy(BRADMOUTH[1])]); return; } }
  kick(a, .25); a.hop = 8; Snd.sfx('boing');
  if (a.id === 'vi') { note(DOODLE.worn.vi); return; }
  if (talkOk()) say(a, WORN_SAY[a.id]); note(DOODLE.worn[a.id]);
}

// ---------- weather ----------
function weather(pts, seed, B, under) {
  const cols = {}; for (let i = 0; i < pts.length; i += 2) { const k = Math.round(pts[i] / 7); if (!cols[k] || pts[i + 1] > cols[k][1]) cols[k] = [pts[i], pts[i + 1]]; } // it drips from its lowest points
  const w = { kind: 'rain', pts, seed, t0: RT, drops: Object.keys(cols).sort((a, b) => a - b).map(k => cols[k]), x0: B[0], x1: B[2], hit: new Set(), snd: RT };
  const S = dd(), old = S.all.filter(d => d.kind === 'rain'); if (old.length >= 6) S.all.splice(S.all.indexOf(old[0]), 1);
  S.all.push(w); Snd.sfx('rain');
  // over brad while she wishes he'd stop: it's the rain cloud wish, with your cloud instead of hers
  const b = G.brad; if (under.includes(b) && G.ghosts.cloud.state === 'offer') { w.hit.add('brad'); G.S.cloudGone = true; grant('cloud', [sx(b.x), sy(B[3])]); }
}
function wetReact(a) {
  a.wet = 1; kick(a, -.2); a.hop = 4;
  if (a.id === 'vi') { const v = a; side(function* () { v.face = 'annoyed'; yield secs(2.6); if (v.face === 'annoyed') v.face = 'flat'; }); note(DOODLE.wet.vi); return; } // not amused
  if (a.id === 'brad' && (G.S.bradDone || storyBusy())) return;
  if (talkOk()) say(a, WET_SAY[a.id]); note(DOODLE.wet[a.id]);
}

// ---------- creatures ----------
function creature(pts, seed, B) {
  const S = dd(), floaty = (B[1] + B[3]) / 2 < -150, ax = (B[0] + B[2]) / 2, ay = floaty ? (B[1] + B[3]) / 2 : B[3], loc = [];
  for (let i = 0; i < pts.length; i += 2) loc.push(pts[i] - ax, pts[i + 1] - ay);
  const bx0 = B[0] - ax, bx1 = B[2] - ax, by0 = B[1] - ay, by1 = B[3] - ay, w = bx1 - bx0, h = by1 - by0, gap = clamp(w * .15, 3, 7), ey = h < 12 ? by0 - 5 : by0 + h * .32; // the eyes: inside the box, near the top
  const live = S.all.filter(d => d.kind === 'crit' && !d.t1);
  if (live.length >= 3) { const o = live[0]; o.t1 = RT + .5; o.jump = 14; squeak(o); if (o.name) note(DOODLE.bye(o.name)); } // the oldest waves, and goes
  S.all.push({ kind: 'crit', pts: loc, seed, bx0, bx1, by0, by1, eyes: [-gap, ey, gap, ey], x: ax, y: ay, vy: 0, t0: RT, wakeT: RT + .8, awake: false, floaty, restY: clamp(ay, -205, -160),
    jump: 0, ph: 0, moving: false, blinkT: 1.5 + Math.random() * 2, note: PENTA[S.made % PENTA.length] });
}
function squeak(c) {
  c.jump = Math.max(c.jump, 9); const a = Snd.a; if (!a || !Snd.on) return; const t = a.currentTime, f = 440 * Math.pow(2, (c.note - 69) / 12);
  Snd.tone(f * .94, .05, 'sine', .035, f, t); Snd.tone(f, .14, 'triangle', .045, 0, t + .045);
}
function critterAt(wx, wy) {
  const S = G.dd; if (!S) return null;
  for (let i = S.all.length - 1; i >= 0; i--) { const c = S.all[i]; if (c.kind !== 'crit' || c.t1) continue; const y = c.y - c.jump; if (wx > c.x + c.bx0 - 8 && wx < c.x + c.bx1 + 8 && wy > y + c.by0 - 8 && wy < y + c.by1 + 8) return c; }
  return null;
}
function nameIt(c) { // the first time it wakes, she names it. in pencil, when the page is quiet
  const S = dd(), n = DOODLE.names[S.named++ % DOODLE.names.length], g0 = G; c.name = n[0];
  if (S.adopted < DOODLE.did.length) G.did.push(DOODLE.did[S.adopted](n[0])); S.adopted++;
  side(function* () { const t0 = RT; yield until(() => G !== g0 || (!hush() && RT - S.said > 1.5) || RT - t0 > 12); if (G !== g0 || hush() || c.t1) return; S.said = RT; pencil(n[1]); });
}
function stepCritter(c, i, dt) {
  const v = G.vi; c.jump = Math.max(0, c.jump - dt * 34); c.blinkT -= dt; if (c.blinkT < -.13) c.blinkT = 1.8 + Math.random() * 3.5;
  if (!c.awake) { if (RT >= c.wakeT) { c.awake = true; c.jump = 7; squeak(c); for (let q = 0; q < 6; q++) G.sparks.push({ x: sx(c.x), y: sy(c.y + c.eyes[1]), vx: (Math.random() - .5) * 120, vy: -40 - Math.random() * 60, t: RT, life: .5, c: 4, s: 2.4 }); nameIt(c); } return; }
  if (c.t1) return; // waving goodbye
  // its resting height: on the ground, or a little below where it was drawn if it was drawn high
  if (c.floaty) c.y = approach(c.y, c.restY, dt * 45);
  else { const gy = groundAt(c.x); c.vy += 700 * dt; c.y += c.vy * dt; if (c.y >= gy) { c.y = gy; if (c.vy > 160) { c.vy = -c.vy * .28; Snd.sfx('tick'); } else c.vy = 0; } }
  // close to her, where you can see it: the first trots just ahead like a dog, the next just behind, the third further ahead
  const want = v.x + v.f * [30, -28, 56][i % 3] * (c.floaty ? .8 : 1), dx = want - c.x;
  if (Math.abs(dx) > (c.moving ? 3 : 16)) { c.moving = true; c.x += Math.sign(dx) * clamp(Math.abs(dx) * 1.6, 40, 135) * dt; c.ph += dt * 11; } else { c.moving = false; c.ph = 0; }
  c.x = clamp(c.x, -200, X.edge);
}

// ---------- one step ----------
function stepDoodles(dt) {
  const S = G.dd; if (!S) return; let n = 0;
  for (const d of S.all) {
    if (d.kind === 'crit') stepCritter(d, d.t1 ? 0 : n++, dt);
    else if (d.kind === 'rain' && RT - d.t0 < 6) { // rains for a while, on whoever is under it
      if (RT - d.snd > 2) { d.snd = RT; Snd.sfx('rain'); }
      for (const a of cast()) if (a.born && a.p >= 1 && a.x > d.x0 - 6 && a.x < d.x1 + 6) { if (!d.hit.has(a.id)) { d.hit.add(a.id); wetReact(a); } else a.wet = 1; }
    }
  }
  S.all = S.all.filter(d => !(d.t1 && RT - d.t1 > (d.kind === 'fade' ? .7 : 1.2)));
}

// ---------- drawing them (world units) ----------
function drawDoodles() {
  const S = G.dd; if (!S) return; const c = Pen.c, v = G.vi, tip = S.pen && S.pen.tip; Pen.boil = Math.floor(RT * 6);
  for (const d of S.all) {
    const fade = d.t1 ? 1 - clamp((RT - d.t1) / (d.kind === 'fade' ? .7 : 1.2), 0, 1) : 1;
    if (d.kind === 'fade') { Pen.line(d.pts, Object.assign({ seed: d.seed, al: fade }, INK)); continue; }
    if (d.kind === 'rain') {
      const t = RT - d.t0, wet = t < 6 ? clamp((6 - t) / .6, 0, 1) : 0; Pen.line(d.pts, Object.assign({ seed: d.seed, al: .78 + .22 * wet }, INK)); // after the rain, a quiet doodle in the sky
      if (wet > 0) d.drops.forEach((p, i) => { for (let q = 0; q < 2; q++) { const k = (RT * 1.1 + i * .29 + q * .5) % 1, ry = p[1] + 4 + k * Math.max(30, -p[1] - 4); Pen.line([p[0], ry, p[0] - 2.5, ry + 9], { w: 1.8, col: COL.blue, seed: 520 + i, j: .2, al: (1 - k * .7) * wet }); } });
      continue;
    }
    if (d.kind === 'worn') {
      const a = d.a; if (!a.born || a.p <= 0) continue; const o = headOff(a);
      c.save(); c.translate(a.x, a.y - a.hop); c.scale(a.f * (1 - a.sq * .5), 1 + a.sq); if (a.tilt) c.rotate(a.tilt); c.translate(o[0], o[1]);
      Pen.line(d.pts, Object.assign({ seed: d.seed, al: fade }, INK)); c.restore(); continue;
    }
    if (d.kind === 'crit') {
      const hop = d.jump + (d.moving && !d.floaty ? Math.abs(Math.sin(d.ph)) * 7 : 0), bob = d.floaty && d.awake ? Math.sin(RT * 2 + d.seed) * 4 : 0;
      c.save(); c.translate(d.x, d.y - hop + bob); Pen.line(d.pts, Object.assign({ seed: d.seed, al: fade }, INK));
      if (d.awake) { // two dot eyes, looking at your pen, or at her
        const pop = clamp((RT - d.wakeT) / .15, 0, 1), lx = (tip ? tip[0] : v.x) - d.x, ly = (tip ? tip[1] : v.y - 80) - (d.y - hop + bob), ll = Math.hypot(lx, ly) || 1;
        for (let e = 0; e < 4; e += 2) { const ex = d.eyes[e], ey = d.eyes[e + 1];
          if (d.blinkT < 0) Pen.line([ex - 2.4, ey + .3, ex + 2.4, ey + .5], { w: 1.6, seed: d.seed + e, j: .2, al: fade });
          else { Pen.dot(ex, ey, 2.5 * pop, COL.chalk, fade); c.globalAlpha = fade; c.fillStyle = COL.dark; c.beginPath(); c.arc(ex + lx / ll * 1.1, ey + ly / ll * 1.1, 1.15 * pop, 0, TAU); c.fill(); c.globalAlpha = 1; } }
      }
      c.restore();
    }
  }
  if (S.pen && S.pen.pts.length >= 4) { const P = S.pen; Pen.line(P.pts, Object.assign({ seed: P.seed }, INK)); Pen.glow(P.tip[0], P.tip[1], 12, 12, .22, '236,210,124'); } // the line you're drawing right now
}
