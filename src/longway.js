'use strict';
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
    const beat = p.notes.filter(a => a.blue === blue && a.at <= RT).at(-1);
    const t = beat ? clamp((RT - beat.at) / 0.41, 0, 1) : 1;
    const kick = Math.sin(t * Math.PI);
    ctx.save();
    ctx.translate(W / 2 + side * gap * 0.91, edge);
    const scale = Math.min(gap / 89, H / 435);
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
// What Cleo draws in the water, Jess copies from the opposite side.
function waterDown(x, y, id) {
  const w = G.night.water;
  if (y > H - SAFE.b - 68) {
    G.night.water = null;
    return;
  }
  w.pointer = id;
  waterMove(x, y, id);
}
function waterMove(x, y, id) {
  const w = G.night.water;
  if (w.pointer !== id || y < H * 0.28 || y > H * 0.79 || RT - w.last < 0.044) return;
  w.last = RT;
  const p = turnTo('water');
  p.ripples ??= [];
  if (p.ripples.length < 600) p.ripples.push([x / W, y / H]);
  w.notes.push({ x: x / W, y: y / H, at: RT, blue: false }, { x: 1 - x / W, y: y / H, at: RT + 0.46, blue: true });
}
function stepWater() {
  const p = G.night.water;
  p.notes = p.notes.filter(m => RT - m.at < 1.46);
  for (const n of p.notes)
    if (!n.heard && n.at <= RT) {
      n.heard = true;
      if (Snd.a && Snd.on) {
        Snd.pluck([220, 247, 294, 330, 392, 440][Math.min(5, Math.floor(n.x * 6))] * (n.blue ? 1.5 : 1), Snd.a.currentTime, 0.048);
        Snd.noise(0.12, 0.02, 1500, 0.8);
      }
    }
}
function renderWater(forPrint) {
  const p = G.night.water,
    gap = Math.min(178, W * 0.265, H * 0.25);
  Pen.boil = Math.floor(RT * 3);
  const g = ctx.createLinearGradient(0, H * 0.16, 0, H);
  g.addColorStop(0, '#21345700');
  g.addColorStop(0.58, '#22506b');
  g.addColorStop(1, '#102339');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  poolBackdrop(gap);
  for (let i = 0; i < 90; i++) {
    const x = hf(i + 144) * W + 7 * Math.sin(RT * 2 + i),
      y = H * (0.31 + hf(i) * 0.48);
    PL([x, y, x + 8, y + 0.5, x + 24, y], 1, { w: 1.3, seed: i, col: COOL, al: 0.33 });
  }
  for (const a of p.notes) {
    const t = (RT - a.at) / 1.46;
    if (t < 0) continue;
    Pen.line(Pen.oval(a.x * W, a.y * H, 2 + t * 57, 1 + t * 21, 18, 9, 0.08), {
      w: 2.8,
      seed: 22,
      col: a.blue ? COL.blue : COL.green,
      al: 1 - t,
      close: true
    });
  }
  poolEdge(p, gap);
  if (forPrint) return;
  cameraTab();
  label('drag a finger through the water', W / 2, SAFE.t + Math.max(65, H * 0.16), Math.min(35, W * 0.07), COL.chalk);
  linkWord('shoes on', W / 2, H - SAFE.b - 32, 29, LIT);
  diaryTab();
  pauseMark();
}
