'use strict';
// A cassette she made waiting for songs to come on the radio.
function setTape(track) {
  if (!track && !G.night.listening) return;
  G.night.listening = track;
  Music.bpm = [60, 76, 104][track];
  Music.step = 0;
  Snd.sfx('clunk');
}
function flipTape() {
  const n = G.night;
  n.track = 3 - n.listening;
  setTape(n.track);
}
function drawEarphones() {
  const a = headAt(G.jess),
    b = headAt(G.cleo),
    x = G.jess.x - 3,
    y = -45 - G.jess.hop;
  for (const h of [a, b]) {
    const ex = h.x + (h === a ? -10 : 9);
    PL([ex, h.y, ex + 5, h.y + 35, lerp(ex, x, 0.4), -26, x, y], 1, { w: 1.35, j: 0.23, seed: 671 });
    Pen.dot(ex, h.y, 2, COL.chalk);
  }
  Pen.shape(boxPath(x - 7, y - 5, 14, 12), { w: 1.5, col: LIT });
  PL([x - 4, y - 2, x + 4, y - 2], 1, { w: 1.8, seed: 9, col: LIT });
}
function drawTapeLabel() {
  const x = W / 2,
    y = H - SAFE.b - 47;
  Pen.shape(boxPath(x - 67, y - 22, 134, 44), { w: 2, seed: 44 });
  for (const dx of [-45, 45]) {
    const a = RT * 3;
    Pen.line(Pen.oval(x + dx, y, 11, 11, 12, 25, 0.1), { close: true, w: 1.8, col: COL.pencil });
    PL([x + dx - 7 * Math.cos(a), y - 7 * Math.sin(a), x + dx + 7 * Math.cos(a), y + 7 * Math.sin(a)], 1, { w: 2, col: COL.blue });
  }
  label(G.night.listening === 1 ? 'side A' : 'side B', x, y, 23, LIT);
}
// Their old pool, after hours.
function drawSwimClub(p) {
  const c = Pen.c;
  c.save();
  c.translate(4200, 0);
  Pen.fill([-304, 0, -247, -62, 242, -62, 303, 0], '#293942', p);
  for (let i = 0; i < 52; i++) {
    const x = hf(57 + i) * 469 - 228 + Math.sin(RT * 2 + i) * 4,
      y = -hf(i) * 54;
    PL([x, y, x + 12, y - 0.6, x + 22, y + 0.2], p, { al: 0.54, w: 1.2, col: COL.blue, seed: i });
  }
  for (let dx of [-182, 157]) {
    PL([dx, -28, dx, -81, dx + 6, -88, dx + 14, -83, dx + 14, -60], p, { seed: 18, w: 3 });
    PL([dx + 26, -28, dx + 26, -81, dx + 32, -88, dx + 40, -83, dx + 40, -60], p, { seed: 19, w: 3 });
    for (let i = 0; i < 3; i++) PL([dx, -40 - i * 12, dx + 26, -40 - i * 12], p, { seed: 35 + i, w: 2 });
  }
  for (let x = -280; x <= 280; x += 70) PL([x, 0, x, -113], p, { w: 2, seed: x });
  PL([-282, -111, 282, -111], p, { w: 2, seed: 125 });
  PL([-282, -3, 282, -3], p, { w: 2, seed: 126 });
  Pen.shape(boxPath(-74, -157, 148, 63), { w: 2, p, seed: 74 });
  Hand.write(c, 'SWIM CLUB', 0, -128, 30, null, { align: 'center', col: COL.blue, al: p });
  Hand.write(c, 'closed', 0, -104, 25, null, { align: 'center', col: LIT, al: p });
  c.restore();
}
function* poolStop() {
  const n = G.night,
    track = n.listening;
  setTape(0);
  yield* stopTogether();
  yield* line(G.jess, "the gate's still open.", 'grin', 'tease');
  const enter = yield* choose('after hours', ['feet in', 'keep walking']);
  if (!enter) {
    n.swam = true;
    n.pool = { seq: [0, 2, 1], echo: 0, at: RT + 1, notes: [], played: 0 };
    Music.duck = 0.16;
    yield until(() => !n.pool);
    Music.duck = 1;
    yield* line(G.cleo, 'my socks were finally dry.', 'smile', 'laugh');
  }
  if (track) setTape(track);
  walkOn();
}
function ripple(i, blue) {
  const pool = G.night.pool;
  pool.notes.push({ at: RT, i, blue });
  if (Snd.on && Snd.a) {
    Snd.pluck([329.63, 392, 493.88][i], Snd.a.currentTime, 0.13);
    Snd.noise(0.18, 0.05, 1300, 0.55);
  }
}
function stepPool() {
  const p = G.night.pool;
  p.notes = p.notes.filter(a => RT - a.at < 1.45);
  if (!p.ready && RT > p.at) {
    if (p.echo < p.seq.length) {
      ripple(p.seq[p.echo++], true);
      p.at = RT + 0.76;
    } else p.ready = true;
  }
}
function poolNote(i) {
  const p = G.night.pool;
  if (!p.ready) return;
  ripple(i, false);
  if (p.free) return;
  if (i === p.seq[p.played]) {
    p.played++;
    if (p.played < p.seq.length) return;
    if (p.seq.length === 5) {
      p.free = true;
      G.night.song = true;
      return;
    }
    p.seq.push(p.seq.length === 3 ? 2 : 0);
    p.again = false;
  } else p.again = true;
  p.at = RT + 1.15;
  p.played = p.echo = 0;
  p.ready = false;
}
function poolDown(x, y) {
  if (y > H - 72 - SAFE.b && Math.abs(x - W / 2) < 86) {
    G.night.pool = null;
    return;
  }
  const i = Math.round((x - W / 2) / poolGap());
  if (Math.abs(i) <= 1 && Math.abs(y - H * 0.56) < Math.max(46, H * 0.133)) poolNote(i + 1);
}
function poolGap() {
  return Math.min(170, H * 0.25, W * 0.285);
}
function renderPool() {
  const p = G.night.pool,
    sz = clamp(Math.min(W * 0.073, H * 0.064), 20, 36),
    gap = poolGap();
  const y = H * 0.56;
  const g = ctx.createLinearGradient(0, H * 0.15, 0, H);
  g.addColorStop(0, '#23304400');
  g.addColorStop(0.55, '#284051');
  g.addColorStop(1, '#1c222c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  poolBackdrop(gap);
  for (let i = 0; i < 90; i++) {
    const x = hf(i + 144) * W + 6 * Math.sin(RT * 1.7 + i),
      dy = H * (0.31 + hf(i) * 0.48);
    PL([x, dy, x + 8, dy + 1, x + 28, dy], 1, { w: 1.3, seed: i, col: COOL, al: 0.32 });
  }
  for (let i = 0; i < 3; i++) {
    const x = W / 2 + (i - 1) * gap;
    Pen.glow(x, y, gap * 0.66, gap * 0.46, 0.23, '152,209,244');
    const beat = p.notes.filter(a => a.i === i).at(-1);
    for (const a of p.notes.filter(a => a.i === i)) {
      const k = (RT - a.at) / 1.45;
      Pen.line(Pen.oval(x, y, gap * 0.83 * k, gap * 0.39 * k, 24, i, 0.04), {
        w: 3,
        seed: i,
        al: 1 - k,
        col: a.blue ? COL.blue : COL.green,
        close: true
      });
    }
    const lit = beat && RT - beat.at < 0.46;
    const r = gap * (lit ? 0.36 : 0.245);
    Pen.shape(Pen.oval(x, y, r, r * 0.86, 22, i, 0.06), { w: 2.4, seed: 55 + i, fill: lit ? (beat.blue ? COL.blue : COL.green) : '#203040' });
    label(['1', '2', '3'][i], x, y, sz, lit ? COL.dark : COL.chalk);
  }
  for (const note of p.notes) {
    const age = RT - note.at;
    if (age > 0.58) continue;
    for (let i = 0; i < 15; i++) {
      const dx = age * gap * (hf(i + 36) - 0.5) * 2.8;
      const dy = gap * age * (3.7 * age - 2.1 * hf(i + 412) - 0.4);
      if (dy > 0) continue;
      Pen.dot(W / 2 + (note.i - 1) * gap + dx, y + dy, 1 + hf(i) * 1.8, note.blue ? COL.blue : COL.green, 0.85);
    }
  }
  poolEdge(p, gap);
  const prompt = p.free ? 'our song.' : p.ready ? 'your turn' : p.again && p.echo === 0 ? 'once more...' : "jess's turn";
  label(prompt, W / 2, SAFE.t + (H - SAFE.t) * 0.115, sz * 1.23, p.ready ? COL.green : COL.blue);
  label(p.free ? 'play anything you like' : 'copy her splashes', W / 2, SAFE.t + (H - SAFE.t) * 0.115 + sz * 1.19, sz * 0.86, COL.chalk);
  for (let i = 0; i < p.seq.length; i++) Pen.dot(W / 2 + (i - (p.seq.length - 1) / 2) * 18, H * 0.35, 4, i < p.played ? COL.green : COL.pencil);
  linkWord('shoes on', W / 2, H - 32 - SAFE.b, sz, LIT);
}
// Jess waits for the first tap. Both girls coast to the finish between taps.
function sprint() {
  const r = G.night.race;
  if (!r.start) r.start = RT;
  if (RT - r.last < 0.135) return;
  r.last = RT;
  r.boost = 1;
  kick(G.cleo, 0.06);
  Snd.sfx('step');
}
function stepRace(dt) {
  const n = G.night,
    r = n.race,
    v = G.cleo,
    j = G.jess;
  if (!r.start) return;
  r.boost = Math.max(0, r.boost - dt * 1.75);
  const held = KEYS.ArrowRight || KEYS.KeyD;
  v.vx = 98 + r.boost * 60 + (held ? 8 : 0);
  j.vx = 123 + 9 * Math.sin((RT - r.start) * 2);
  j.z = approach(j.z, 42, dt * 80);
  v.moving = j.moving = true;
  v.x += dt * v.vx;
  j.x = Math.min(5500, j.x + j.vx * dt);
  if (j.x >= 5500) j.moving = false;
  if (!r.first && (j.x >= 5500 || v.x >= 5500)) {
    r.first = true;
    n.won = v.x >= 5500;
  }
  G.view.at = (v.x + j.x) / 2 + 14;
  for (const a of [v, j]) {
    if (PUDDLES.some(x => x > 4930 && Math.abs(a.x - x) < a.vx * dt * 0.5)) {
      splash(a.x, false);
      jump(a, 105);
    }
  }
}

// Down by the water the girls are on the near edge of the pool, looking away from us.
function poolBackdrop(gap) {
  const horizon = H * 0.3;
  ctx.save();
  ctx.translate(W / 2, horizon);
  Pen.line([-W / 2, 0, W / 2, 0], { w: 2.5, col: COOL, seed: 81 });
  for (let i = -5; i <= 5; i++) {
    const x = (i * gap) / 2;
    PL([x, 0, x, -H * 0.068], 1, { w: 1.3, seed: i + 60, al: 0.4 });
    PL([x, -H * 0.066, x + gap / 2, -H * 0.066], 1, { w: 1.5, seed: i + 32, al: 0.35 });
  }
  for (const x of [-gap * 1.32, gap * 1.12]) {
    const s = gap * 0.22;
    Pen.glow(x, 0, gap * 0.48, gap * 0.22, 0.16, '149,214,250');
    for (const dx of [0, s]) {
      PL([x + dx, 0, x + dx, -s * 0.6, x + dx + s * 0.25, -s, x + dx + s * 0.5, -s * 0.84, x + dx + s * 0.6, s * 1.35], 1, {
        w: 2.6,
        seed: 345,
        col: COOL
      });
    }
    for (let i = 1; i < 4; i++) PL([x + s * 0.6, i * s * 0.4, x + s * 1.6, i * s * 0.4], 1, { w: 2, seed: i + 78, col: COOL });
  }
  for (const i of [-1, 1]) {
    for (let j = 0; j < 12; j++) {
      const x = i * gap * (0.22 + j * 0.043),
        y = H * 0.038 * j;
      PL([x, y, x + i * gap * 0.03, y + H * 0.027], 1, { w: 3, col: j % 3 ? COL.blue : WL, al: 0.31, seed: j + 212 });
    }
  }
  ctx.restore();
}
function poolEdge(p, gap) {
  const edge = H * 0.78;
  Pen.fill(boxPath(0, edge, W, H - edge), COL.paper, 1);
  PL([0, edge, W, edge], 1, { w: 3.2, col: COOL });
  for (let i = -9; i < 10; i++) PL([W / 2 + i * gap * 0.68, edge, W / 2 + i * gap, edge + H * 0.22], 1, { w: 1.45, seed: i + 12, al: 0.35 });
  for (const side of [-1, 1]) {
    const blue = side === 1,
      colour = blue ? COL.blue : COL.green;
    const beat = p.notes.filter(a => a.blue === blue).at(-1);
    const t = beat ? clamp((RT - beat.at) / 0.41, 0, 1) : 1;
    const kick = Math.sin(t * Math.PI);
    ctx.save();
    ctx.translate(W / 2 + side * gap * 0.91, edge);
    const scale = Math.min(gap / 100, H / 505);
    ctx.scale(scale, scale);
    for (const i of [-1, 1]) {
      ctx.save();
      ctx.translate(i * 13, 4);
      ctx.rotate(0.15 * i + 0.07 * Math.sin(RT * 3 + i) + (i === 1 ? kick * 0.27 : 0));
      const dy = i === 1 ? -kick * 17 : 0;
      Pen.shape([-8, -2, -7, -24 + dy, 0, -30 + dy, 6, -23 + dy, 8, 3], { w: 2.3, seed: 81 });
      Pen.shape([-8, -17 + dy, -8, -32 + dy, -3, -36 + dy, 6, -31 + dy, 5, -20 + dy, 1, -14 + dy], { w: 2, seed: 29 });
      PL([-8, -21 + dy, 5, -21 + dy], 1, { col: colour, w: 2.7 });
      if (kick > 0.24 && i === 1) {
        Pen.line(Pen.oval(0, -31, 27 * t, 10 * t, 18, 35, 0.12), { w: 2.3, seed: 98, al: kick, close: true, col: colour });
      }
      ctx.restore();
    }
    const body = [-31, 42, -25, 10, -12, 2, 12, 2, 24, 10, 30, 42];
    Pen.shape(body, { w: 2.4, seed: 84 });
    Pen.hatch(body, { col: colour, w: 2.2, gap: 4, slant: 0.54, seed: 201 });
    for (const i of [-1, 1]) {
      PL([i * 22, 14, i * 32, 30, i * 36, 40], 1, { col: colour, w: 5, seed: 189 });
      Pen.shape(Pen.oval(i * 36, 42, 6, 3, 9, 32, 0.1), { w: 1.6, seed: 101 });
    }
    ctx.rotate(side * (Math.sin(RT * 1.4) * 0.04 - 0.08 - kick * 0.1));
    const hair = blue
      ? [-25, 20, -25, -4, -17, -18, 0, -24, 22, -17, 27, -3, 22, 21, 15, 15, 11, 25, 5, 18, -12, 24, -16, 18]
      : [-25, 35, -23, -7, -14, -19, 1, -23, 19, -17, 23, -4, 24, 35, 10, 38, 1, 33, -6, 38];
    Pen.shape(hair, { w: 2.8, seed: 121 });
    Pen.hatch(hair, { col: blue ? '#d1ba83' : '#a97758', gap: 4, w: 1.9, slant: 0.14, seed: 84, al: 0.8 });
    PL([-18, -7, -8, -17, 5, -18], 1, { w: 1.6, seed: 68, al: 0.6 });
    ctx.restore();
  }
}
