'use strict';
// Looking down the railway cut after the rain. Distant windows and slow
// moving train lights sit behind a simple chalk railing on the near plane.
function valley(c, x, y, w, h, clock, cam, al = 1) {
  c.save();
  c.translate(x, y);
  c.beginPath();
  c.rect(0, 0, w, h);
  c.clip();
  c.globalAlpha = al;
  const r = mulberry(2811);
  const glow = c.createLinearGradient(0, 0, 0, h);
  for (const [t, color] of [
    [0, '#743e7400'],
    [0.28, '#934c8077'],
    [0.46, '#f9947888'],
    [0.64, '#66446a'],
    [1, '#191b32']
  ])
    glow.addColorStop(t, color);
  c.fillStyle = glow;
  c.fillRect(0, 0, w, h);
  const scale = Math.max(0.58, h / 320);
  for (let k = 0; k < 3; k++) {
    const b = h * (0.48 + k * 0.17),
      s = scale * (0.56 + k * 0.28);
    const offset = cam * (0.014 + k * 0.022);
    const city = ['#544062', '#352f52', '#21223e'][k];
    for (let j = -2; j < w / (30 * s) + 4; j++) {
      const dx = (j * 30 - offset) * s;
      const ht = (r() ** 2 * 68 + 13) * s;
      const roof = b - ht;
      c.fillStyle = city;
      c.fillRect(dx, roof, 32 * s, h - roof);
      if (j % 8 === 0) {
        c.fillRect(dx + 12 * s, roof - 15 * s, 1.4 * s, 16 * s);
        c.fillStyle = Math.sin(clock * 3 + j) > 0.45 ? '#ffac92' : '#aa727c';
        c.fillRect(dx + 11 * s, roof - 16 * s, 3 * s, 3 * s);
      }
      c.fillStyle = '#fae2ad30';
      c.fillRect(dx, roof, 29 * s, 0.8 * s);
      for (let l = 0; l < 5; l++)
        for (let i = 0; i < 4; i++) {
          const n = r();
          if (n < 0.57 || roof + (5 + l * 9) * s > b + 2) continue;
          c.fillStyle = n > 0.91 ? '#fae5a8' : n > 0.83 ? '#ffd692b0' : n > 0.67 ? '#ffb78977' : '#b3d4ff55';
          c.fillRect(dx + (i * 7 + 3) * s, roof + (5 + l * 9) * s, 3.4 * s, 4 * s);
        }
    }
    if (k === 1) {
      const tx = ((clock * 39 * scale) % (w + 262 * scale)) - 20 * scale;
      inkLine(c, [0, b + 6 * s, w, b + 6 * s], '#161931', 2 * s);
      for (let i = 0; i < 6; i++) {
        const left = tx - i * 39 * s;
        c.fillStyle = '#1a1c38';
        c.fillRect(left - 37 * s, b - 3 * s, 37 * s, 9 * s);
        c.fillStyle = '#ffdc9a';
        for (let j = 0; j < 6; j++) c.fillRect(left - (4 + j * 5) * s, b - s, 3.5 * s, 3 * s);
      }
      c.fillStyle = '#fff6cb';
      c.fillRect(tx, b, 4 * s, 4 * s);
    }
  }
  // A line of street lamps bends down the hill.
  for (let i = 0; i < 48; i++) {
    const f = i / 48;
    const px = w * (0.57 + Math.sin(6 * f) * 0.18) + f * w * 0.15 - cam * 0.12;
    const py = h * (0.75 + 0.24 * f);
    const size = scale * (0.6 + 2.3 * f);
    c.fillStyle = '#ffbd6e35';
    c.beginPath();
    c.arc(px, py, size * 2.7, 0, TAU);
    c.fill();
    c.fillStyle = '#ffda95';
    c.fillRect(px - size, py - size, size * 1.7, size * 1.6);
  }
  c.restore();
}
function townLight() {
  if (!G.night.active || G.cleo.x < 4800) return;
  const amount = ease(clamp((G.cleo.x - 4800) / 470, 0, 1));
  ctx.save();
  screenT();
  valley(ctx, 0, GY - H * 0.46, W, H * 0.46, RT, G.cam - 5270, amount);
  ctx.restore();
}
function rail(p) {
  for (let x = 5170; x <= 6120; x += 76) {
    PL([x, -53, x + 1, 1], p, { col: '#15172e', seed: x, w: 6 });
    PL([x + 3, -51, x + 4, -2], p, { col: COOL, al: 0.54, seed: x, w: 1.3 });
    for (let i = 1; i < 5; i++) {
      const u = x + i * 15;
      PL([u, -48, u, 0], p, { col: '#181932', w: 2.5, seed: x + i });
    }
  }
  PL([5165, -51, 6140, -51], p, { col: '#151932', w: 7 });
  PL([5164, -54, 6141, -54], p, { col: '#ffd9ac', w: 1.9, al: 0.83 });
  PL([5168, -13, 6140, -13], p, { col: '#191933', w: 4 });
}
function paradeSpots() {
  const fs = skyPages()
    .filter(f => f !== G.sketch?.f || RT - G.sketch.at >= 2.95)
    .slice(-7);
  const n = fs.length;
  const top = SAFE.t + 78,
    bottom = Math.min(H * 0.4, GY - 145 * K);
  const radius = Math.min(W / (n + 1.25), H * 0.135, 114);
  return fs.map((f, i) => {
    const at = RT - G.night.lookout;
    const phase = at * 0.71 + i * 2.6;
    return {
      f,
      x: W * (0.5 + (i - (n - 1) * 0.5) * Math.min(0.24, 0.86 / n)) + Math.sin(phase * 0.55) * 5,
      y: lerp(top, Math.max(top + 24, bottom), 0.49 + 0.32 * Math.cos(phase * 0.73)) + Math.sin(phase) * 4,
      size: radius * (G.played?.f === f ? 1 + Math.max(0, 1 - (RT - G.played.at) * 1.8) * 0.5 : 1)
    };
  });
}
function drawParade() {
  const age = RT - G.night.lookout;
  const spots = paradeSpots();
  let prev = null;
  for (const pt of spots) {
    const { x, y, f, size } = pt;
    const enter = clamp(age * 1.45 - spots.indexOf(pt) * 0.33, 0, 1);
    ctx.save();
    ctx.globalAlpha = enter;
    if (prev) inkLine(ctx, [prev.x, prev.y, x, y], '#fff1ac44', 1.7);
    ctx.restore();
    prev = pt;
  }
  for (const [i, { x, y, size, f }] of spots.entries()) {
    const enter = clamp(age * 1.45 - i * 0.33, 0, 1);
    if (enter <= 0) continue;
    ctx.save();
    ctx.globalAlpha = enter;
    drawFigure(ctx, f, x, y, size * 0.78 * ease(enter), RT);
    ctx.restore();
  }
  if (!spots.length && !G.sketch) label('draw something for me?   – j', W / 2, H * 0.21, clamp(W * 0.077, 22, 35), COL.blue);
}
function playSpot(x, y) {
  if (!G.night.lookout) return false;
  const hit = paradeSpots().find(q => Math.hypot(x - q.x, y - q.y) < Math.max(q.size * 0.65, 27));
  if (!hit) return false;
  G.played = { f: hit.f, at: RT };
  playFigure(hit.f);
  G.cleo.gaze = G.jess.gaze = { sx: x, sy: y, until: RT + 2 };
  kick(G.jess, 0.1);
  return true;
}
