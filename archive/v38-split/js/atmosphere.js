'use strict';
// v38: atmosphere. the top of the page was empty black. now there's depth behind the street:
// a low morning sun, a far skyline of filled-in blocks with a few lit windows, slow clouds, and now and then a plane
// drawing a line across the sky. the school's bell tower shows up on the horizon as she gets close.
// everything here is dim and slow, so her words and the people stay the brightest things on the page.
const ATM = { far: '#2f2c3b', fill: '#111219', lit: '#eedc8f', sky: '#3a3748' };
function atmWorld(par) { const c = ctx; c.save(); c.translate(0, GY); c.scale(Z, Z); c.translate(-cam * par, -GROUND); return c; }
function drawSun() {
  const par = .05, c = atmWorld(par), x = cam * par + VIEWW * .72, y = GROUND - 172;
  const g = c.createRadialGradient(x, y, 4, x, y, 150); g.addColorStop(0, 'rgba(238,220,143,0.14)'); g.addColorStop(1, 'rgba(238,220,143,0)');
  c.fillStyle = g; c.fillRect(x - 150, y - 150, 300, 300);
  boil('env'); Pen.begin(6900, .6).circ(x, y, 22, 22); Pen.draw(1, '#6e6676', 1.2, .8);
  c.restore();
}
function drawClouds() {
  const par = .08, c = atmWorld(par), drift = RT * 2.2; boil('env');
  for (let i = -1; i < 9; i++) {
    const r = mulberry32(hash(i * 3571 + 7)), x0 = i * 150 + r() * 60, y = GROUND - 190 - r() * 40, s = .7 + r() * .6;
    const cx = (x0 + drift) % 1350 - 150 + cam * par; // they wrap, so the sky never runs out
    Pen.begin(6910 + i, .7).circ(cx, y, 18 * s, 10 * s, Math.PI * .85, TAU + .25).circ(cx + 22 * s, y - 6 * s, 15 * s, 12 * s, Math.PI, TAU).circ(cx + 42 * s, y, 13 * s, 9 * s, Math.PI * 1.1, TAU + .8).line(cx - 15 * s, y + 6 * s, cx + 54 * s, y + 6 * s, 0);
    Pen.draw(1, ATM.sky, 1, .75);
  }
  c.restore();
}
function drawPlane() {
  const P = 46, k = (RT % P) / 30; if (k > 1) return; // one crossing every 46 seconds, 30 seconds long
  const par = .03, c = atmWorld(par), x0 = cam * par - 40, x = x0 + k * (VIEWW + 80), y = GROUND - 222 + k * 14; boil('env');
  Pen.begin(6950, .2).line(x - 6, y, x + 6, y - .6, 0).line(x - 1, y - .3, x - 4, y - 4, 0).line(x - 1, y - .3, x - 4, y + 3.5, 0); Pen.draw(1, '#6a6578', 1.1, .8);
  const n = Math.floor(k * 40); Pen.begin(6951, .3); // the contrail, a dashed line it leaves behind
  for (let i = 0; i < n; i++) { const t = i / 40, tx = x0 + t * (VIEWW + 80), ty = GROUND - 222 + t * 14; if (i % 2 === 0) Pen.line(tx - 6, ty, tx, ty, 0); }
  Pen.draw(1, ATM.sky, 1, .6 * (1 - Math.max(0, k - .7) / .3));
  c.restore();
}
function drawSkyline() {
  const par = .15, c = atmWorld(par), B = GROUND - 30, x0 = cam * par - 40, x1 = x0 + VIEWW + 80; boil('env');
  for (let i = Math.floor(x0 / 70) - 1; i <= Math.ceil(x1 / 70); i++) {
    const r = mulberry32(hash(i * 104729 + 31)), bx = i * 70 + r() * 20, w = 30 + r() * 34, h = 60 + r() * 110, kind = r();
    if (kind < .12) { // a water tower
      const tx = bx + w / 2, th = h * .8; c.fillStyle = ATM.fill; c.fillRect(tx - 14, B - th - 22, 28, 22);
      Pen.begin(6970 + (i & 511), .5).rect(tx - 14, B - th - 22, 28, 22).poly([tx - 16, B - th - 22, tx, B - th - 34, tx + 16, B - th - 22]).line(tx - 10, B - th, tx - 14, B, 0).line(tx + 10, B - th, tx + 14, B, 0).line(tx - 12, B - th * .5, tx + 12, B - th * .5, 0);
      Pen.draw(1, ATM.far, 1.1, .9); continue;
    }
    c.fillStyle = ATM.fill; c.fillRect(bx, B - h, w, h);
    Pen.begin(6980 + (i & 511), .5).rect(bx, B - h, w, h);
    if (r() < .4) Pen.rect(bx + w * .6, B - h - 10, 5, 10); // a chimney or a vent
    if (r() < .3) Pen.line(bx + w * .3, B - h, bx + w * .3, B - h - 16, 0).line(bx + w * .3 - 5, B - h - 12, bx + w * .3 + 5, B - h - 12, 0); // an antenna
    Pen.draw(1, ATM.far, 1.1, .9);
    for (let wy = B - h + 10; wy < B - 10; wy += 14) for (let wx = bx + 6; wx < bx + w - 8; wx += 11) {
      const q = hash((i * 131 + wx * 7 + wy * 13) | 0) % 100; if (q > 10) continue; // a few windows already on
      const on = q > 1 || Math.sin(RT * .3 + wx) > -.6; if (on) fillCirc(wx + 2, wy + 2.5, 1.6, ATM.lit, .28);
    }
  }
  // the school's bell tower, far off, closer every step (it sits near the end of this layer)
  const sx = 820; if (sx > x0 - 40 && sx < x1 + 40) {
    const h = 190; c.fillStyle = ATM.fill; c.fillRect(sx - 16, B - h, 32, h);
    Pen.begin(6999, .5).rect(sx - 16, B - h, 32, h).poly([sx - 20, B - h, sx, B - h - 30, sx + 20, B - h]).rect(sx - 8, B - h + 14, 16, 16).circ(sx, B - h + 22, 4, 4); Pen.draw(1, '#3d394b', 1.2, .95);
    boil('text'); Hand.write(c, '(school. unfortunately.)', sx + 22, B - h + 26, 11, null, { col: '#5a5668', seed: 7001 });
  }
  c.restore();
}
const _drawFar38 = drawFar;
drawFar = function () { drawSun(); drawClouds(); drawPlane(); drawSkyline(); _drawFar38(); };
