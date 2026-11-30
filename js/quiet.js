'use strict';
// v44 experiment: the quiet page. ideas taken from a diary prototype musab made in gemini (not its characters, just its restraint):
//  - the world is drawn with fewer, softer lines, so vi and the people are clearly the brightest thing on the page
//  - a pen line that swells and thins along its length, with a faint second pass beside it, like a gel pen gone over twice
//  - the far town is dark shapes standing against a low glow, not hatched boxes. depth comes from light, not detail
//  - a few warm windows with soft light around them
//  - the corner doodles and the counter whisper instead of talking
// v45 style pass (musab: suburban, not urban; warmer colour; clearer silhouettes and faces):
//  - the far city is gone. behind the street: a low line of trees and hills, then a row of suburban houses,
//    round trees, picket fences and telephone poles with sagging wires, all dark shapes against a warm morning glow
//  - the page is a warmer charcoal black instead of blue-black, and the low haze is peach instead of lavender
//  - people get a thicker paper edge so each one reads as one shape against the street, and eyes, brows and
//    mouths are a bit bigger and bolder so moods survive a phone screen
// only the morning street. the wishes and every rule are untouched.
// on by default now. the "quiet: on/off" button (or Q) switches back to the v43 look to compare. #loud starts with it off.
const QUIET = { on: !/loud/.test(location.hash + location.search), env: false, dim: false, mouth: false, lw: .82, envA: .8, dimA: .6 };
addEventListener('keydown', e => { if (e.code === 'KeyQ' && !e.repeat) QUIET.on = !QUIET.on; });
const qOn = () => QUIET.on && typeof S !== 'undefined' && S && !S.indoor;

// ---------- the pen, quieter: same wobbly points as Pen.draw, but the width swells and tapers, plus a faint second pass ----------
const _penDraw44 = Pen.draw;
Pen.draw = function (p, col, lw, al) {
  if (QUIET.mouth) lw = (lw || 2) * 1.4;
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
const _skyline44 = drawSkyline, QLINE = '#6f6873'; let QFILL = '#0b0a0c';
function qBlob(c, pts) { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); c.fill(); }
// far back: a warm glow low in the sky, and a soft line of hills and treetops. the school's bell tower still pokes up
drawSkyline = function () {
  if (!qOn()) return _skyline44();
  const par = .15, c = atmWorld(par), B = GROUND - 30, x0 = cam * par - 40, x1 = x0 + VIEWW + 80; boil('env');
  const hz = c.createLinearGradient(0, B - 220, 0, B + 30); const G = qGlow(); hz.addColorStop(0, 'rgba(' + G.h + ',0)'); hz.addColorStop(.72, 'rgba(' + G.h + ',.13)'); hz.addColorStop(1, 'rgba(' + G.h + ',.05)');
  c.fillStyle = hz; c.fillRect(x0 - 40, B - 220, x1 - x0 + 80, 250);
  const ridge = [], step = 18;
  for (let x = Math.floor(x0 / step) * step - step; x <= x1 + step; x += step) {
    const i = Math.round(x / step), r = mulberry32(hash(i * 3301 + 9)), hill = 22 * Math.sin(x * .004) + 12 * Math.sin(x * .011 + 1.3);
    ridge.push(x, B - 34 - hill - (r() < .55 ? 6 + r() * 12 : r() * 3)); // treetops bump the hill line
  }
  c.fillStyle = QFILL; c.globalAlpha = .92; qBlob(c, ridge.concat([x1 + step, B + 4, x0 - step, B + 4])); c.globalAlpha = 1;
  QUIET.env = true; Pen.begin(6610, .6).poly(ridge, false); Pen.draw(1, '#5e5862', 1.3, .8); QUIET.env = false;
  const sx = 820; if (sx > x0 - 40 && sx < x1 + 40) {
    const h = 150; c.fillStyle = QFILL; c.fillRect(sx - 14, B - h, 28, h);
    QUIET.env = true; Pen.begin(6999, .5).rect(sx - 14, B - h, 28, h).poly([sx - 18, B - h, sx, B - h - 28, sx + 18, B - h]).circ(sx, B - h + 20, 5, 5); Pen.draw(1, '#77707c', 1.3, .85); QUIET.env = false;
    boil('text'); Hand.write(c, '(school. unfortunately.)', sx + 20, B - h + 24, 12, null, { col: '#6e6872', seed: 7001 });
  }
  c.restore();
};
// nearer: the suburb. drawn instead of the old faint pencil town (engine.js drawFar hands over to this)
function quietSuburb() {
  const par = .35, c = atmWorld(par), B = GROUND - 34, x0 = cam * par - 60, x1 = x0 + VIEWW + 120; boil('env');
  const lit = [], TW = 120, PG = 260;
  // telephone poles first, so houses and trees stand in front of them, with two sagging wires between each pair
  QUIET.env = true;
  for (let i = Math.floor(x0 / PG) - 1; i <= Math.ceil(x1 / PG); i++) {
    const px = i * PG + 40, nx = px + PG, top = B - 98;
    Pen.begin(6620 + (i & 255), .5).line(px, B, px - 1, top, 0).line(px - 11, top + 6, px + 11, top + 5, 0); Pen.draw(1, QLINE, 1.4, .85);
    Pen.begin(6640 + (i & 255), .3); for (const k of [0, 1]) { const y0 = top + 6 + k * 0, a = [], dx = k ? 9 : -9; for (let t = 0; t <= 1.001; t += .1) a.push(px + dx + t * PG, y0 + Math.sin(t * Math.PI) * 13 + (t > .5 ? -1 : 0)); Pen.poly(a, false); } Pen.draw(1, '#5a5460', 1, .7);
  }
  QUIET.env = false;
  for (let i = Math.floor(x0 / TW) - 1; i <= Math.ceil(x1 / TW); i++) {
    const r = mulberry32(hash(i * 7919 + 13)), kind = r(), bx = i * TW + r() * 24;
    if (kind < .58) { // a house: low walls, a pitched roof, a window or two
      const w = 54 + r() * 28, h = 26 + r() * 14, rh = 18 + r() * 12, ov = 5;
      c.fillStyle = QFILL; qBlob(c, [bx, B, bx, B - h, bx - ov, B - h, bx + w / 2, B - h - rh, bx + w + ov, B - h, bx + w, B - h, bx + w, B]);
      QUIET.env = true; Pen.begin(6700 + (i & 511), .5).line(bx, B, bx, B - h, 0).line(bx + w, B, bx + w, B - h, 0).poly([bx - ov, B - h, bx + w / 2, B - h - rh, bx + w + ov, B - h], false).line(bx - ov, B - h, bx + w + ov, B - h, 0);
      if (r() < .5) { const cx = bx + w * .72; Pen.line(cx, B - h - rh * .38, cx, B - h - rh * .38 - 11, 0).line(cx + 6, B - h - rh * .3, cx + 6, B - h - rh * .3 - 11, 0).line(cx, B - h - rh * .38 - 11, cx + 6, B - h - rh * .3 - 11, 0); }
      const dw = bx + w * (.2 + r() * .1); Pen.rect(dw, B - 15, 8, 15);
      const nw = 1 + (r() < .5 ? 1 : 0); for (let k = 0; k < nw; k++) { const wx = bx + w * (k ? .66 : .42) - 4, wy = B - h + 7; Pen.rect(wx, wy, 9, 8); if (r() < .45) lit.push(wx, wy, 9, 8); }
      Pen.draw(1, QLINE, 1.3, .9); QUIET.env = false;
      if (r() < .45) { QUIET.env = true; Pen.begin(6760 + (i & 511), .4); for (let x = bx + w + 6; x < bx + w + 40; x += 6) Pen.line(x, B, x, B - 9, 0); Pen.line(bx + w + 4, B - 6, bx + w + 40, B - 6, 0); Pen.draw(1, '#5e5862', 1, .75); QUIET.env = false; } // a little picket fence
    } else if (kind < .9) { // a round tree
      const tx = bx + 20, rr = 14 + r() * 10, ty = B - 22 - rr * .8, pts = blobPts(tx, ty, rr, 7, 6800 + (i & 511));
      c.fillStyle = QFILL; qBlob(c, pts);
      QUIET.env = true; Pen.begin(6800 + (i & 511), .6).poly(pts, true).line(tx - 2, B, tx - 2, ty + rr * .6, 0).line(tx + 3, B, tx + 2, ty + rr * .6, 0); Pen.draw(1, QLINE, 1.2, .85); QUIET.env = false;
    }
  }
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let k = 0; k < lit.length; k += 4) {
    const x = lit[k], y = lit[k + 1], w = lit[k + 2], h = lit[k + 3], cx = x + w / 2, cy = y + h / 2, g = c.createRadialGradient(cx, cy, 1, cx, cy, 16);
    g.addColorStop(0, 'rgba(238,200,140,.16)'); g.addColorStop(1, 'rgba(238,200,140,0)'); c.fillStyle = g; c.fillRect(cx - 16, cy - 16, 32, 32);
    c.fillStyle = 'rgba(238,200,140,.22)'; c.fillRect(x + 1, y + 1, w - 2, h - 2);
  }
  c.restore(); c.restore();
}

// ---------- the page: a warmer charcoal black. v46: or another paper colour, just to see (the "paper" button) ----------
const PAPERS = { black: { col: null, fill: '#0b0a0c' }, green: { col: '#0d7a3e', fill: '#06451f' }, gray: { col: '#2c2c31', fill: '#161619' }, 'purple gray': { col: '#322b3c', fill: '#19151e' } }; // purple gray: same lightness, a slight violet tint // gray: a soft pencil-lead gray, dark enough for white ink // green: a fizzy-drink green, darkened a touch so the white ink still reads
QUIET.paper = /green/.test(location.hash) ? 'green' : /purple/.test(location.hash) ? 'purple gray' : /black/.test(location.hash) ? 'black' : 'gray'; // v46: gray by default (musab liked it best)
// v46: the glow low in the sky and around the sun. musab: cool, a purplish-blue gray, not the yellowish warm one. lit windows stay warm
const GLOWS = { cool: { h: '150,150,196', s0: '196,194,230', s1: '160,156,204', s2: '140,140,190' }, warm: { h: '226,178,150', s0: '246,200,170', s1: '226,160,160', s2: '200,140,170' } };
QUIET.glow = /warm/.test(location.hash) ? 'warm' : 'cool';
function qGlow() { return GLOWS[QUIET.glow]; }
const _screenPaper45 = screenPaper;
screenPaper = function () {
  _screenPaper45(); QFILL = PAPERS[QUIET.paper].fill;
  if (QUIET.paper !== 'black') { ctx.globalAlpha = .86; ctx.fillStyle = PAPERS[QUIET.paper].col; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; return; } // the paper's grain still shows through
  if (!qOn()) return; ctx.fillStyle = 'rgba(30,24,18,.38)'; ctx.fillRect(0, 0, W, H);
};

// ---------- faces: bigger eyes, bolder brows and mouths, so a mood reads on a phone ----------
const _render45 = render, _cMouth45 = cMouth;
render = function () {
  if (!qOn()) return _render45();
  const e0 = FACEK.eye, b0 = FACEK.brow; FACEK.eye = e0 * 1.12; FACEK.brow = b0 * 1.25;
  try { return _render45(); } finally { FACEK.eye = e0; FACEK.brow = b0; }
};
cMouth = function () { if (!qOn() || QUIET.env) return _cMouth45.apply(this, arguments); QUIET.mouth = true; try { return _cMouth45.apply(this, arguments); } finally { QUIET.mouth = false; } };

// ---------- the sun: a wider, softer glow, like a light left on in the sky ----------
const _sun44 = drawSun;
drawSun = function () {
  if (qOn()) { const par = .05, c = atmWorld(par), x = cam * par + VIEWW * .72, y = GROUND - 172, g = c.createRadialGradient(x, y, 18, x, y, 240);
    const G = qGlow(); g.addColorStop(0, 'rgba(' + G.s0 + ',0.10)'); g.addColorStop(.4, 'rgba(' + G.s1 + ',0.035)'); g.addColorStop(1, 'rgba(' + G.s2 + ',0)');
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
  const show = () => { b.textContent = QUIET.on ? 'look: new' : 'look: old'; b.setAttribute('aria-pressed', QUIET.on); };
  b.addEventListener('click', () => { QUIET.on = !QUIET.on; show(); cvs.focus({ preventScroll: true }); });
  addEventListener('keydown', e => { if (e.code === 'KeyQ') setTimeout(show); });
  const top = document.getElementById('top'); top.style.display = 'flex'; top.style.gap = '6px'; top.appendChild(b); show();
  const p = document.createElement('button'); p.className = 'btn'; p.id = 'bPaper'; p.setAttribute('aria-label', 'Paper colour'); p.style.cssText = b.style.cssText;
  const showP = () => { p.textContent = 'paper: ' + QUIET.paper; };
  p.addEventListener('click', () => { const k = Object.keys(PAPERS); QUIET.paper = k[(k.indexOf(QUIET.paper) + 1) % k.length]; showP(); cvs.focus({ preventScroll: true }); });
  top.appendChild(p); showP();
  const gb = document.createElement('button'); gb.className = 'btn'; gb.id = 'bGlow'; gb.setAttribute('aria-label', 'Sky glow colour'); gb.style.cssText = b.style.cssText;
  const showG = () => { gb.textContent = 'glow: ' + QUIET.glow; };
  gb.addEventListener('click', () => { QUIET.glow = QUIET.glow === 'cool' ? 'warm' : 'cool'; showG(); cvs.focus({ preventScroll: true }); });
  top.appendChild(gb); showG(); }
