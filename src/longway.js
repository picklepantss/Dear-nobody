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
  if (y > H - 85 - SAFE.b) {
    G.night.pool = null;
    return;
  }
  if (y > H * 0.34) poolNote(clamp(Math.floor(1.5 + (x - W / 2) / poolGap()), 0, 2));
}
function poolGap() {
  return Math.min(175, W * 0.287);
}
function renderPool() {
  const p = G.night.pool,
    sz = clamp(W * 0.07, 23, 38),
    gap = poolGap();
  const y = H * 0.61;
  const g = ctx.createLinearGradient(0, H * 0.15, 0, H);
  g.addColorStop(0, '#23304400');
  g.addColorStop(0.55, '#284051');
  g.addColorStop(1, '#1c222c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) {
    const x = hf(i + 144) * W + 6 * Math.sin(RT * 1.7 + i),
      dy = H * (0.34 + hf(i) * 0.58);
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
  const prompt = p.free ? 'our song.' : p.ready ? 'your turn' : p.again && p.echo === 0 ? 'once more...' : "jess's turn";
  label(prompt, W / 2, H * 0.16, sz * 1.34, p.ready ? COL.green : COL.blue);
  label(p.free ? 'play anything you like' : 'copy her splashes', W / 2, H * 0.16 + sz * 1.35, sz, COL.chalk);
  for (let i = 0; i < p.seq.length; i++) Pen.dot(W / 2 + (i - (p.seq.length - 1) / 2) * 18, H * 0.35, 4, i < p.played ? COL.green : COL.pencil);
  linkWord('shoes on', W / 2, H - 44 - SAFE.b, sz, LIT);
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
