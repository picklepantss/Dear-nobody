'use strict';
// v44 experiment: the quiet page. ideas taken from a diary prototype musab made in gemini (not its characters, just its restraint):
//  - the world is drawn with fewer, softer lines, so vi and the people are clearly the brightest thing on the page
//  - a pen line that swells and thins along its length, with a faint second pass beside it, like a gel pen gone over twice
//  - the far town is dark shapes standing against a low glow, not hatched boxes. depth comes from light, not detail
//  - a few warm windows with soft light around them
//  - the corner doodles and the counter whisper instead of talking
// only the morning street. people, faces, the wishes and every rule are untouched.
// on with #quiet in the url. Q switches it on and off while playing, so it's easy to compare.
const QUIET = { on: /quiet/.test(location.hash + location.search), env: false, dim: false, lw: .82, envA: .8, dimA: .6 };
addEventListener('keydown', e => { if (e.code === 'KeyQ' && !e.repeat) QUIET.on = !QUIET.on; });
const qOn = () => QUIET.on && typeof S !== 'undefined' && S && !S.indoor;

// ---------- the pen, quieter: same wobbly points as Pen.draw, but the width swells and tapers, plus a faint second pass ----------
const _penDraw44 = Pen.draw;
Pen.draw = function (p, col, lw, al) {
  if (!QUIET.dim && !(QUIET.env && qOn())) return _penDraw44.call(this, p, col, lw, al);
  if (QUIET.dim && !QUIET.env) return _penDraw44.call(this, p, col, lw, (al == null ? 1 : al) * QUIET.dimA);
  const c = this.c, S0 = this.S; this.S = [];
  if (p == null) p = 1; if (!S0.length || p <= 0) return;
  let tot = 0; for (const s of S0) tot += s.length / 2;
  let lim = p >= 1 ? 1e9 : Math.floor(tot * p);
  const w0 = (lw || 2) * QUIET.lw, a0 = (al == null ? 1 : al) * QUIET.envA;
  c.save(); c.strokeStyle = col || INK; c.lineCap = 'round'; c.lineJoin = 'round';
  for (const s of S0) {
    if (lim < 2) break;
    const m = Math.min(s.length / 2, lim); lim -= m;
    const ph = (s[0] * .37 + s[1] * .61) % TAU, ox = Math.sin(ph * 3.1) * 1.1, oy = Math.cos(ph * 2.3) * .9;
    for (let pass = 0; pass < 2; pass++) {
      const dx = pass ? ox : 0, dy = pass ? oy : 0;
      c.globalAlpha = a0 * (pass ? .28 : 1);
      let px = s[0] + dx, py = s[1] + dy;
      for (let i = 1; i < m; i++) {
        const x = s[i * 2] + dx, y = s[i * 2 + 1] + dy, last = i === m - 1;
        const ex = last ? x : (x + s[i * 2 + 2] + dx) / 2, ey = last ? y : (y + s[i * 2 + 3] + dy) / 2;
        const t = (i - .5) / Math.max(1, m - 1);
        const taper = .3 + .7 * Math.sin(Math.min(1, t * 3.5) * Math.PI / 2) * Math.sin(Math.min(1, (1 - t) * 3.5) * Math.PI / 2);
        const swell = .78 + .3 * Math.sin(t * 7.9 + ph) + .1 * Math.cos(t * 16 + ph * 2);
        c.lineWidth = Math.max(.5, w0 * (pass ? .5 : 1) * taper * swell);
        c.beginPath(); c.moveTo(px, py);
        if (last) c.lineTo(x, y); else c.quadraticCurveTo(x, y, ex, ey);
        c.stroke(); px = ex; py = ey;
      }
    }
  }
  c.restore(); c.globalAlpha = 1;
};
function quietly(fn, key) { return function () { const o = QUIET[key]; QUIET[key] = true; try { return fn.apply(this, arguments); } finally { QUIET[key] = o; } }; }

// ---------- the world layers go through the quiet pen. people stay on the normal one ----------
const _drawItems44 = drawItems, _drawCover44 = drawCoverFront, _drawKow44 = drawKowalski;
drawItems = function () {
  if (!qOn()) return _drawItems44();
  quietly(_drawItems44, 'env')();
  quietWindows();
};
drawCoverFront = function () { return qOn() ? quietly(_drawCover44, 'env')() : _drawCover44(); };
drawKowalski = function (k) { const o = QUIET.env; QUIET.env = false; try { return _drawKow44(k); } finally { QUIET.env = o; } }; // she's a person, not scenery
const envOnly = f => function () { return qOn() ? quietly(f, 'env')() : f(); };
drawSun = envOnly(drawSun); drawClouds = envOnly(drawClouds); drawPlane = envOnly(drawPlane);

// ---------- warm windows: a little light left on in the houses she walks past ----------
function quietWindows() {
  const c = ctx; c.save(); c.globalCompositeOperation = 'lighter';
  const glow = (x, y, w, h, k) => {
    const cx = x + w / 2, cy = y + h / 2, R = Math.max(w, h) * 1.5, g = c.createRadialGradient(cx, cy, 2, cx, cy, R), fl = 1 + .06 * Math.sin(RT * 1.3 + x);
    g.addColorStop(0, 'rgba(238,200,140,' + (.09 * k * fl).toFixed(3) + ')'); g.addColorStop(1, 'rgba(238,200,140,0)');
    c.fillStyle = g; c.fillRect(cx - R, cy - R, R * 2, R * 2);
    c.fillStyle = 'rgba(238,206,150,' + (.07 * k).toFixed(3) + ')'; c.fillRect(x + 2, y + 2, w - 4, h - 4);
  };
  if (cam < 200) glow(30, 404, 36, 30, 1); // her house
  if (!S.curtained && WIN[0] > cam - 120 && WIN[0] < cam + VIEWW + 120) glow(WIN[0], WIN[1], WIN[2], WIN[3], 1.2); // mrs. kowalski is always up
  c.restore();
}

// ---------- the far town: dark shapes against a low glow, a few lit windows. no hatching ----------
const _skyline44 = drawSkyline;
drawSkyline = function () {
  if (!qOn()) return _skyline44();
  const par = .15, c = atmWorld(par), B = GROUND - 30, x0 = cam * par - 40, x1 = x0 + VIEWW + 80; boil('env');
  const hz = c.createLinearGradient(0, B - 210, 0, B + 30); hz.addColorStop(0, 'rgba(200,170,190,0)'); hz.addColorStop(.7, 'rgba(214,176,170,.12)'); hz.addColorStop(1, 'rgba(214,176,170,.05)');
  c.fillStyle = hz; c.fillRect(x0 - 40, B - 210, x1 - x0 + 80, 240); // the morning sitting low behind the town
  QUIET.env = true;
  const lit = [];
  for (let i = Math.floor(x0 / 70) - 1; i <= Math.ceil(x1 / 70); i++) {
    const r = mulberry32(hash(i * 104729 + 31)), bx = i * 70 + r() * 20, w = 30 + r() * 34, h = 60 + r() * 110, kind = r();
    if (kind < .12) { // a water tower, just its outline
      const tx = bx + w / 2, th = h * .8; c.fillStyle = '#08090d'; c.fillRect(tx - 14, B - th - 22, 28, 22);
      Pen.begin(6970 + (i & 511), .5).rect(tx - 14, B - th - 22, 28, 22).poly([tx - 16, B - th - 22, tx, B - th - 34, tx + 16, B - th - 22]).line(tx - 10, B - th, tx - 14, B, 0).line(tx + 10, B - th, tx + 14, B, 0);
      Pen.draw(1, '#8a84a0', 1.7, 1); continue;
    }
    { const q = mulberry32(i * 77 + 5), j = () => (q() - .5) * 3; c.fillStyle = '#08090c'; c.beginPath(); c.moveTo(bx + j(), B - h + j()); c.lineTo(bx + w + j(), B - h + j()); c.lineTo(bx + w + j(), B + 2); c.lineTo(bx + j(), B + 2); c.closePath(); c.fill(); } // darker than the paper: a shape, not a box
    c.save(); c.beginPath(); c.rect(bx, B - h, w, h); c.clip(); Pen.begin(6600 + (i & 511), .7).hatch(bx - 4, B - h - 4, w + 8, h + 8, 15 + (i & 3) * 2); Pen.draw(1, '#3a3648', 1, .7); c.restore(); // a few loose strokes inside, the pencil still shows
    Pen.begin(6980 + (i & 511), .5).rect(bx, B - h, w, h);
    if (r() < .4) Pen.rect(bx + w * .6, B - h - 10, 5, 10);
    if (r() < .3) Pen.line(bx + w * .3, B - h, bx + w * .3, B - h - 16, 0).line(bx + w * .3 - 5, B - h - 12, bx + w * .3 + 5, B - h - 12, 0);
    Pen.draw(1, '#8a84a0', 1.7, 1);
    for (let wy = B - h + 10; wy < B - 10; wy += 14) for (let wx = bx + 6; wx < bx + w - 8; wx += 11) {
      const q = hash((i * 131 + wx * 7 + wy * 13) | 0) % 100; if (q > 6) continue; // fewer windows than before, but they glow
      if (q > 1 || Math.sin(RT * .3 + wx) > -.6) lit.push(wx + 2.5, wy + 3);
    }
  }
  QUIET.env = false;
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let k = 0; k < lit.length; k += 2) {
    const x = lit[k], y = lit[k + 1], g = c.createRadialGradient(x, y, .5, x, y, 9); g.addColorStop(0, 'rgba(238,210,150,.16)'); g.addColorStop(1, 'rgba(238,210,150,0)');
    c.fillStyle = g; c.fillRect(x - 9, y - 9, 18, 18); fillCirc(x, y, 1.5, ATM.lit, .45);
  }
  c.restore();
  const sx = 820; if (sx > x0 - 40 && sx < x1 + 40) {
    const h = 190; c.fillStyle = '#08090d'; c.fillRect(sx - 16, B - h, 32, h);
    QUIET.env = true; Pen.begin(6999, .5).rect(sx - 16, B - h, 32, h).poly([sx - 20, B - h, sx, B - h - 30, sx + 20, B - h]).circ(sx, B - h + 22, 5, 5); Pen.draw(1, '#5a5570', 1.3, .85); QUIET.env = false;
    boil('text'); Hand.write(c, '(school. unfortunately.)', sx + 22, B - h + 26, 12, null, { col: '#6a6680', seed: 7001 });
  }
  c.restore();
};

// ---------- the sun: a wider, softer glow, like a light left on in the sky ----------
const _sun44 = drawSun;
drawSun = function () {
  if (qOn()) { const par = .05, c = atmWorld(par), x = cam * par + VIEWW * .72, y = GROUND - 172, g = c.createRadialGradient(x, y, 18, x, y, 240);
    g.addColorStop(0, 'rgba(246,200,170,0.10)'); g.addColorStop(.4, 'rgba(226,160,160,0.035)'); g.addColorStop(1, 'rgba(200,140,170,0)');
    c.fillStyle = g; c.fillRect(x - 240, y - 240, 480, 480); c.restore(); }
  return _sun44();
};

// ---------- the corner doodles and the counter whisper ----------
const _dress44 = drawDress, _write44 = Hand.write;
Hand.write = function (c, str, x, y, sz, n, o) { if (QUIET.dim) o = Object.assign({}, o, { alpha: (o && o.alpha != null ? o.alpha : 1) * QUIET.dimA }); return _write44.call(this, c, str, x, y, sz, n, o); };
drawDress = function (c) { return qOn() ? quietly(_dress44, 'dim')(c) : _dress44(c); };

// ---------- a little switch next to the sound button, so it can be compared on a phone or ipad (no Q key there) ----------
{ const b = document.createElement('button'); b.className = 'btn'; b.id = 'bQuiet'; b.setAttribute('aria-label', 'Quiet page look on or off');
  b.style.cssText = 'background:none;border:none;color:var(--ink-dim);font-size:17px;width:auto;padding:0 8px;opacity:.75';
  const show = () => { b.textContent = QUIET.on ? 'quiet: on' : 'quiet: off'; b.setAttribute('aria-pressed', QUIET.on); };
  b.addEventListener('click', () => { QUIET.on = !QUIET.on; show(); cvs.focus({ preventScroll: true }); });
  addEventListener('keydown', e => { if (e.code === 'KeyQ') setTimeout(show); });
  const top = document.getElementById('top'); top.style.display = 'flex'; top.style.gap = '6px'; top.appendChild(b); show(); }
