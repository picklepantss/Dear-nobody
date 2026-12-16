'use strict';
// A two-pen game. Cleo supplies a shape. Jess sees something in it.
// Store the hand's path, not an image, so the exact marks work at every scale.
function skyPages(n = G.night) {
  return n.leaves.flatMap(p => p.figures || []);
}
function lastFigure() {
  return skyPages().at(-1);
}
function figureFrom(xy, ink, no) {
  let l = Infinity,
    t = Infinity,
    r = -Infinity,
    b = -Infinity;
  const dist = [0];
  for (let i = 0; i < xy.length; i += 2) {
    const x = xy[i],
      y = xy[i + 1];
    l = Math.min(l, x);
    r = Math.max(r, x);
    t = Math.min(t, y);
    b = Math.max(b, y);
    if (i) dist.push(dist.at(-1) + Math.hypot(x - xy[i - 2], y - xy[i - 1]));
  }
  const d = Math.max(r - l, b - t, 14);
  const path = xy.map((v, i) => Math.round(((v - (i % 2 ? (t + b) / 2 : (l + r) / 2)) * 1000) / d) / 10);
  const close = Math.hypot(xy[0] - xy.at(-2), xy[1] - xy.at(-1)) < d * 0.34;
  const ratio = (r - l) / Math.max(1, b - t);
  const kind =
    dist.at(-1) > 4.6 * d ? 'storm' : ratio > 2.35 ? 'whale' : ratio < 0.63 ? 'ghost' : close ? (no % 2 ? 'planet' : 'cat') : no % 2 ? 'bird' : 'bug';
  // Read the contour at equal distances, independent of drag speed.
  const tune = [];
  for (let k = 0; k < 8; k++) {
    const target = (dist.at(-1) * k) / 7;
    let i = 1;
    while (i < dist.length - 1 && dist[i] < target) i++;
    const y = lerp(path[2 * i - 1], path[2 * i + 1], (target - dist[i - 1]) / (dist[i] - dist[i - 1] || 1));
    tune.push(clamp(Math.round(3 - y * 0.064), 0, 6));
  }
  return { path, kind, ink, tune, w: Math.max(10, ((r - l) * 50) / d), h: Math.max(5, ((b - t) * 50) / d), no };
}
function strokeNote(note, dur = 0.45, vol = 0.048, delay = 0) {
  if (!Snd.on || !Snd.a) return;
  const hz = [294, 330, 392, 440, 494, 587, 659][note];
  const t = Snd.a.currentTime + delay;
  Snd.tone(hz, dur, 'sine', vol, hz * 0.994, t);
  Snd.tone(hz * 2, dur * 0.6, 'sine', vol * 0.2, hz * 2.01, t);
}
function playFigure(f, reply = false) {
  if (!f) return;
  for (let i = 0; i < 4; i++) strokeNote(f.tune[i * 2 + (reply ? 1 : 0)], 0.52, reply ? 0.033 : 0.045, i * 0.125);
}
function drawFigure(c, f, x, y, sz, clock, progress = 1, onPaper = false) {
  const { path, kind, w, h, no } = f;
  const sideInk = onPaper ? PENS[1] : CHALK_INK[1];
  const own = onPaper ? PENS[f.ink] : CHALK_INK[f.ink];
  const wiggle = Math.sin(clock * 4 + no) * 4;
  const blink = Math.cos(clock * 2.2 + no * 1.4) > 0.986;
  c.save();
  c.translate(x, y);
  c.scale(sz / 100, sz / 100);
  const reply = [];
  function add(...a) {
    reply.push(a);
  }
  function eye(px, py) {
    if (blink) add(px - 4, py, px + 4, py);
    else add(px, py - 4, px - 1, py + 2, px + 1, py + 4, px + 2, py - 3, px, py);
  }
  function face(x, y) {
    eye(x - 9, y);
    eye(x + 9, y);
    add(x - 6, y + 10, x - 2, y + 13, x + 3, y + 13, x + 6, y + 10);
  }
  function feet() {
    for (const a of [-1, 1]) add(a * 12, h - 3, a * 13 + wiggle * a, h + 12, a * 13 + wiggle * a + 7, h + 12);
  }
  switch (kind) {
    case 'cat':
      for (const a of [-1, 1]) {
        add(a * w * 0.95, -h * 0.5, a * w, -h - 13, a * w * 0.43, -h * 0.82);
        for (const s of [-1, 1]) add(a * w * 0.57, 6 + s * 3, a * (w + 14), 6 + s * 10 + wiggle);
      }
      face(0, 1);
      add(-w * 0.74, h * 0.61, -w - 21, h * 0.38, -w - 25, 0, -w - 16, -8 + wiggle, -w - 12, -3 + wiggle);
      feet();
      break;
    case 'planet':
      add(-w, -5, -w - 18, 5, -w - 24, 14, -w - 10, 19, -15, 14, 20, 4, w + 17, -10, w + 22, -18, w + 12, -20, w - 3, -17);
      face(-3, -14);
      add(w + 8, -h + wiggle, w + 14, -h + 6 + wiggle, w + 20, -h + wiggle, w + 13, -h - 6 + wiggle, w + 8, -h + wiggle);
      break;
    case 'ghost':
      add(-w, -h * 0.72, -w * 0.7, -52, 0, -56, w * 0.76, -50, w, -h * 0.72);
      add(-w, h * 0.74, -w - 3, h + 3, -w * 0.42, h - 5, 0, h + 4, w * 0.43, h - 6, w + 3, h + 1, w, h * 0.73);
      face(0, -24);
      for (const a of [-1, 1]) add(a * w, 1, a * (w + 16), -6 + wiggle, a * (w + 14), -2 + wiggle, a * w, 9);
      break;
    case 'whale':
      add(-50, 0, -44, h + 12, -29, h + 19, 1, h + 17, 36, h + 6, 50, 1, 62, 7 + wiggle, 68, 2 + wiggle, 57, -3, 63, -15 + wiggle, 52, -10, 49, 0);
      eye(-32, h + 4);
      add(-16, h + 8, -9, h + 25, 2, h + 16);
      add(-17, -h, -17, -h - 18, -27, -h - 25, -34, -h - 20);
      add(-16, -h - 9, -9, -h - 26 - wiggle, -3, -h - 28 - wiggle, 4, -h - 22 - wiggle);
      break;
    case 'storm':
      add(-9, h - 2, -26, h + 23, -12, h + 21, -19, h + 40, 7, h + 12, -5, h + 15, 5, h - 4);
      for (const a of [-1, 1]) {
        eye(a * 15, 0);
        add(a * 7, -5, a * 21, -12);
        add(a * 32, h + 6 + wiggle, a * 29, h + 14 + wiggle);
      }
      break;
    case 'bird':
      add(w * 0.47, -h * 0.28, w, -h * 0.55, w + 11, -h * 0.34, w + 9, 0, w + 23, 6, w + 4, 12, w * 0.64, h * 0.7, 0, h, -w, h * 0.24);
      eye(w, -h * 0.2);
      add(-w, 0, -w - 19, -15 + wiggle, -w - 15, -1, -w - 22, 7 + wiggle, -w, h * 0.24);
      add(8, 1, -16, -15 - wiggle, -23, -9 - wiggle, -14, 2, 7, 10);
      feet();
      break;
    default:
      face(w * 0.42, -h * 0.4);
      for (const a of [-1, 1]) {
        const x = w * 0.42 + a * 8;
        add(x, -h * 0.4 - 8, x + a * 10, -h - 10 + wiggle, x + a * 15, -h - 12 + wiggle, x + a * 14, -h - 6 + wiggle);
        for (let j = -1; j <= 1; j++) add(w * 0.6 * j, h * 0.69, w * 0.7 * j + wiggle, h + 13 + a * 4, w * 0.7 * j + 6 + wiggle, h + 13 + a * 4);
      }
  }
  const line = (pts, col, width, frac = 1) => {
    if (!onPaper) inkLine(c, pts, '#16173199', width + 3, frac);
    inkLine(c, pts, col, width, frac);
  };
  line(path, own, 3.3);
  reply.forEach((pts, i) => line(pts, sideInk, 3.2, clamp(progress * reply.length - i, 0, 1)));
  c.restore();
}
function chalkTop() {
  return SAFE.t + 51;
}
function chalkBottom() {
  return Math.min(GY - 116 * K, H * 0.51);
}
function figurePos() {
  const q = G.sketch;
  const minY = chalkTop(),
    maxY = Math.max(minY + 40, chalkBottom());
  const small = Math.min(95, W * 0.21, H * 0.19);
  const age = RT - q.at;
  const shrink = ease(clamp((age - 2.9) / 1.25, 0, 1));
  const destination = state === 'title' ? 0.25 : LAY.tall ? 0.39 : 0.59;
  return {
    x: lerp(q.x * W, W * destination + Math.sin(age * 1.2) * 12, shrink),
    y: lerp(q.y * H, lerp(minY, maxY, state === 'title' ? 0.83 : 0.49) + Math.sin(3 * age) * 4, shrink),
    size: lerp(q.size * Math.min(W, H), small, shrink)
  };
}
function newFigure(xy) {
  const n = G.night,
    all = skyPages(),
    p = turnTo(n.chapter);
  const f = figureFrom(xy, book.ink === 1 ? 0 : book.ink, all.length);
  p.figures ??= [];
  if (p.figures.length === 8) p.figures.shift();
  p.figures.push(f);
  const xs = xy.filter((_, i) => i % 2 === 0),
    ys = xy.filter((_, i) => i % 2);
  const l = Math.min(...xs),
    r = Math.max(...xs),
    t = Math.min(...ys),
    b = Math.max(...ys);
  const size = Math.max(14, r - l, b - t);
  G.sketch = { f, at: RT, x: (l + r) / 2 / W, y: (t + b) / 2 / H, size: size / Math.min(W, H) };
  if (!G.lock) {
    G.cleo.gaze = { sx: (l + r) / 2, sy: (t + b) / 2, until: RT + 2.6 };
    G.cleo.face = 'wide';
    G.night.relax = RT + 2.8;
    if (G.jess.born) {
      G.jess.gaze = { sx: (l + r) / 2, sy: (t + b) / 2, until: RT + 2.6 };
      G.jess.face = 'grin';
      kick(G.jess, 0.1);
    }
  }
  playFigure(f);
  saveWalk();
}
function drawSkyInk() {
  const q = G.sketch;
  if (!q) return;
  const age = RT - q.at;
  if (age > 9 || (G.night.lookout && age > 2.95)) {
    G.sketch = null;
    return;
  }
  if (age > 0.53 && !q.played) {
    q.played = true;
    playFigure(q.f, true);
  }
  const { x, y, size } = figurePos();
  ctx.save();
  ctx.globalAlpha = clamp(9 - age, 0, 1);
  const progress = clamp((age - 0.36) / 1.08, 0, 1);
  if (progress > 0 && progress < 1) penSound(7, false);
  drawFigure(ctx, q.f, x, y, lerp(size, Math.max(size, 54), progress), age, progress);
  ctx.restore();
}
// A press becomes a line only when the finger actually moves. A tap still
// calls someone, brings down the flyer or makes a little hop.
function inkTarget(x, y) {
  for (const actor of [G.jess, G.cleo]) {
    if (!actor.born || actor.inside || !actor.headM) continue;
    const h = headAt(actor),
      scale = K * Math.hypot(actor.headM.a, actor.headM.b);
    if (Math.abs(sx(h.x) - x) < Math.max(25, 32 * scale) && y > sy(h.y) - 52 * scale && y < sy(h.y) + 22 * scale) return actor;
  }
  return null;
}
function penDown(x, y, id) {
  const q = G.curfew;
  if (q?.box && !q.at && ((Math.abs(x - q.box.x) < q.box.w * 0.5 + 39 && Math.abs(y - q.box.y) < 38) || Math.abs(y - (H - SAFE.b - 37)) < 32)) {
    G.pen = { xy: [x, y], id, rule: true };
    return true;
  }
  const actor = inkTarget(x, y);
  if (!actor && (y < chalkTop() || y > chalkBottom())) return false;
  const tug = actor === G.cleo && G.cleo.paper?.stuck;
  G.pen = { xy: [x, y], id, actor, tug };
  return true;
}
function penMove(x, y, id) {
  const d = G.pen;
  if (!d || id !== d.id || d.xy.length > 1800) return;
  const dist = Math.hypot(x - d.xy.at(-2), y - d.xy.at(-1));
  if (dist < 2) return;
  d.xy.push(x, y);
  if (d.tug) {
    const pull = clamp(Math.hypot(x - d.xy[0], y - d.xy[1]) / (33 * K), 0, 1);
    G.cleo.paper.peel = clamp(pull * 2, 0, 1);
    G.cleo.paper.off = pull * 0.87;
    penSound(dist, true);
  } else penSound(dist, false);
}
function penUp(id) {
  const d = G.pen;
  if (!d || d.id !== id) return;
  G.pen = null;
  const xy = d.xy;
  const [x, y] = xy;
  if (d.rule) return rewriteRule(xy);
  if (d.tug) {
    const paper = G.cleo.paper;
    if (paper.off > 0.38) paper.pulled = true;
    else {
      tween(paper, 'off', 0, 0.17);
      tween(paper, 'peel', 0, 0.17);
    }
    if (G.cue) activateCue();
    return;
  }
  const drag = xy.some((v, i) => Math.abs(v - xy[i % 2]) > 7);
  if (!drag) {
    if (playSpot(x, y)) return;
    if (G.cue) return activateCue();
    if (d.actor) {
      if (state === 'title' || G.lock) kick(d.actor, 0.12);
      else if (!playStreet(...toWorld(x, y))) poke(d.actor);
    } else if (state === 'title') enterFromCover();
    else if (!G.lock) {
      G.night.cruise = false;
      G.target = toWorld(x, y)[0];
    }
    return;
  }
  if (G.cue) {
    activateCue(xy);
    return;
  }
  if (G.night.earbuds && connectStreet(xy)) return;
  if (d.actor && signPortrait(d.actor, xy)) return;
  newFigure(xy);
}
function signPortrait(a, xy) {
  const h = headAt(a),
    s = K * Math.hypot(a.headM.a, a.headM.b);
  const angle = Math.atan2(a.headM.b * a.f, a.headM.a * a.f);
  const mark = [];
  for (let i = 0; i < xy.length; i += 2) {
    const x = (xy[i] - sx(h.x)) / s,
      y = (xy[i + 1] - sy(h.y)) / s;
    if (Math.hypot(x, y) > 64) return false;
    mark.push(Math.round((x * Math.cos(angle) + y * Math.sin(angle)) * 10) / 10, Math.round((y * Math.cos(angle) - x * Math.sin(angle)) * 10) / 10);
  }
  const n = G.night,
    p = turnTo(n.chapter),
    i = a === G.cleo ? 0 : 1;
  if (!p.portraits) p.portraits = {};
  const lines = (p.portraits[a.id] ??= []);
  if (lines.length >= 12) lines.shift();
  lines.push({ xy: mark, ink: book.ink });
  n.marks[a.id] = { key: p.key, lines };
  const high = mark.some((v, k) => k % 2 && v < -20);
  const other = i ? G.cleo : G.jess;
  if (!p.portraits[other.id]?.some(l => !l.counter)) {
    const paths = high
      ? [
          [-16, -17, -23, -34, -6, -23],
          [5, -23, 20, -35, 17, -17]
        ]
      : [[-18, 5, -11, 9, -4, 3, 0, 6, 5, 3, 11, 9, 18, 4, 15, 10, 7, 12, 0, 8, -8, 12, -15, 10, -18, 5]];
    const lines = paths.map(path => ({ xy: path, ink: 1, counter: true }));
    p.portraits[other.id] = lines;
    n.marks[other.id] = { key: p.key, lines };
    G.counter = { id: other.id, at: RT + 0.3 };
  }
  p.reply = i ? (high ? 'if i get horns, so do you.  - j' : 'hold still. my turn.  - j') : MEMORIES[p.key][5];
  if (!G.lock || state === 'title') {
    a.face = 'wide';
    other.face = 'laugh';
    kick(a, 0.16);
    n.relax = RT + 1.6;
  }
  saveWalk();
  return true;
}
function drawLivePen() {
  if (G.pen && !G.pen.tug) {
    const path = G.pen.xy;
    inkLine(ctx, path, '#16162c', 5);
    inkLine(ctx, path, CHALK_INK[book.ink], 3);
  }
  if (G.cueTrail) {
    const { at, xy } = G.cueTrail;
    const age = RT - at;
    if (age > 2) {
      G.cueTrail = null;
      return;
    }
    ctx.save();
    ctx.globalAlpha = clamp((2 - age) * 2, 0, 1);
    inkLine(ctx, xy, COL.green, 3);
    inkLine(
      ctx,
      xy
        .slice()
        .reverse()
        .map((_, i) => xy[xy.length - 2 - i + 2 * (i % 2)] + (i % 2 ? -6 : 0)),
      COL.blue,
      2,
      clamp(age - 0.45, 0, 1)
    );
    ctx.restore();
  }
}
// At the shelter they have one tape and one pair of earphones.
function budPoint(a) {
  const q = headAt(a);
  return [sx(q.x - 11 * a.f), sy(q.y + 2)];
}
function defaultWire() {
  const [x, y] = budPoint(G.jess),
    [u, v] = budPoint(G.cleo);
  const path = [];
  for (let i = 0; i <= 22; i++) {
    const f = i / 22;
    path.push(lerp(x, u, f), lerp(y, v, f) + Math.sin(Math.PI * f) * 49 * K);
  }
  return path;
}
function drawBuds() {
  const t = RT - G.night.earbuds;
  for (const a of [G.cleo, G.jess]) {
    const [x, y] = budPoint(a);
    Pen.glow(x, y, 22 * K, 22 * K, 0.49, COL.warm);
    Pen.line(Pen.oval(x, y, 14 * K + Math.sin(t * 4) * 3, 15 * K, 17, 43, 0.06), { col: LIT, w: 2, al: 0.8, close: true });
    inkLine(ctx, [x, y, x, y + 7 * K], '#fff9d8', 3 * K);
    Pen.dot(x, y, 4 * K, '#fff9d8');
  }
  if (t > 2 && !G.pen) {
    const path = defaultWire();
    for (let i = 0; i < path.length - 2; i += 4) inkLine(ctx, path.slice(i, i + 4), '#fff2d380', 2);
  }
  label('draw a cord from ear to ear', W / 2, SAFE.t + Math.min(88, H * 0.21), clamp(W * 0.079, 22, 36), LIT);
  linkWord('walk on', W / 2, H - SAFE.b - 31, 26, COL.green);
}
function connectStreet(xy) {
  const left = budPoint(G.jess),
    right = budPoint(G.cleo);
  const hit = pt => grazes(xy, ...pt, Math.max(29, K * 25));
  if (!hit(left) || !hit(right)) return false;
  const p = turnTo('bus');
  // The girls face each other on the opposite sides in the photograph.
  const mapped = [];
  for (let i = 0; i < xy.length; i += 2) {
    const f = clamp((xy[i] - left[0]) / (right[0] - left[0] || 1), -0.15, 1.15);
    mapped.push(
      Math.round(lerp(370, 119, f)),
      Math.round(clamp(lerp(322, 331, f) + ((xy[i + 1] - lerp(left[1], right[1], f)) * 1.58) / K, 202, 444))
    );
  }
  if (xy[0] < xy.at(-2)) {
    mapped.unshift(370, 322);
    mapped.push(119, 331);
  } else {
    mapped.unshift(119, 331);
    mapped.push(370, 322);
  }
  p.strokes.push({ cord: true, ink: book.ink, xy: mapped });
  p.reply = 'okay ONE more time.  - j';
  syncSong(p);
  Snd.sfx('flick');
  return true;
}

// Jess objects to Cleo's estimate. Her furious pen briefly censors the witness.
function drawObjection() {
  const age = RT - G.scribbled;
  if (age > 2.6) {
    G.scribbled = null;
    return;
  }
  const h = headAt(G.cleo),
    xy = [];
  for (let i = 0; i < 17; i++) xy.push(h.x + (i % 2 ? 1 : -1) * (14 + hf(i + 1) * 13), h.y - 20 + i * 2.4 + Math.sin(i) * 3);
  const path = xy.slice(Math.floor(clamp((age - 1.8) / 0.7, 0, 1) * 16) * 2);
  const f = clamp(age / 0.53, 0, 1);
  if (age < 0.6 || age > 1.8) penSound(11, age > 1.8);
  ctx.save();
  ctx.setTransform(Pen.world);
  inkLine(ctx, path, '#1d2851', 5.2, f);
  inkLine(ctx, path, COL.blue, 2.8, f);
  ctx.restore();
}

// The same pen can interrupt Dad. His answer is about a dropped wrench.
function drawRule(last, cx, y, sz) {
  const q = G.curfew;
  const w = Hand.width(ctx, 'nine.', sz),
    x = cx + Hand.width(ctx, last, sz) / 2 - w / 2;
  q.box = { x, y: y - sz * 0.26, w };
  if (q.at == null) {
    inkLine(ctx, [x - w / 2, y + 5, x + w / 2, y + 3], COL.blue, 2.1);
    label('cross out nine. quick.  – j', W / 2, H - SAFE.b - 37, clamp(W * 0.073, 23, 32), COL.blue);
    return;
  }
  const age = RT - q.at;
  inkLine(
    ctx,
    q.path.map((v, i) => (i % 2 ? q.box.y + v * sz : x + v * w)),
    CHALK_INK[0],
    3
  );
  const word = 'ten.';
  ctx.save();
  ctx.translate(Math.min(W - 40, x + 4), y + sz * 0.86);
  ctx.rotate(-0.13);
  ctx.shadowColor = '#161634';
  ctx.shadowBlur = 7;
  Hand.write(ctx, word, 0, 0, sz * 1.16, Math.max(0, age - 0.14) * 13, { col: COL.blue, align: 'center' });
  if (age < 0.5) penSound(10, false);
  ctx.restore();
}
function rewriteRule(xy) {
  const q = G.curfew;
  if (!q || q.at != null || !q.box) return;
  const { x, y, w } = q.box;
  const sz = Math.round(LAY.sz * 0.88);
  const path =
    xy?.length >= 4 && grazes(xy, x, y, w * 0.54 + 12)
      ? xy.map((v, i) => (i % 2 ? clamp((v - y) / sz, -0.51, 0.51) : clamp((v - x) / w, -0.8, 0.8)))
      : [-0.55, 0.12, 0.61, -0.16, -0.45, -0.1, 0.55, 0.13];
  q.path = [-0.56, 0.08, ...path, 0.54, -0.13];
  q.at = RT;
  q.speech.dur = Math.max(q.speech.dur, RT - q.speech.t0 + 1);
  q.p.strokes.push({ ink: 0, strike: true, xy: q.path.map((v, i) => (i % 2 ? 140 + v * 39 : 82 + v * 64)) });
  q.p.cross = true;
  q.p.reply = MEMORIES.curfew[4];
  G.jess.face = 'smug';
  G.cleo.face = 'wide';
  kick(G.jess, 0.16);
  Snd.sfx('flick');
}
function cancelPen() {
  if (G.pen?.tug && G.cleo.paper) Object.assign(G.cleo.paper, { off: 0, peel: 0 });
  G.pen = null;
}
