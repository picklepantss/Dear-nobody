'use strict';
// how each person is drawn: vi, jess, leo, brad, mrs. kowalski, mom; faces, mouths, brows, heads
// ---------- the walk to school, v2: tuesday, 7:58 am ----------
LOOK.brad = { leg: 28, tor: 25, head: 10, sh: 8.5, hip: 7.5, hair: 'plain', top: 'tee' };
// ---------- v6: the people vi knows, drawn the way she feels about them ----------
// jess is drawn with care. leo is a cartoon because he's a goof. brad is drawn badly on purpose.
// vi draws herself small and scribbly, with way too much eyeliner.
LOOK.vi = { leg: 30, tor: 21, head: 11.4, sh: 6.2, hip: 6, hair: 'vi', top: 'hoodie', acc: 'red' }; // v19: taller, narrower
LOOK.jess = { leg: 22, tor: 20, head: 10.5, sh: 6.5, hip: 7.5, hair: 'curly', top: 'cardi', acc: 'cyan' };
LOOK.leo = { leg: 31, tor: 24, head: 11, sh: 7, hip: 6.5, hair: 'beanie', top: 'hoodie', acc: 'lime' };
LOOK.brad = { leg: 21, tor: 27, head: 13, sh: 11, hip: 10, hair: 'plain', top: 'tee' };
LOOK.kow = { leg: 19, tor: 25, head: 11.5, sh: 8.5, hip: 10.5, hair: 'net', top: 'cardi' };
const CHALKW = 1.3; // v43: how thick people's chalk outlines are (was 1.1)
const SOLID = '#0c0d14'; // bodies are filled solid, so they read as people and not windows onto the paper
function pathOf(p) { const c = Pen.c; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); }
function solid(p, al) { const c = Pen.c; c.globalAlpha = al == null ? 1 : al; c.fillStyle = SOLID; pathOf(p); c.fill(); c.globalAlpha = 1; }
function solidE(x, y, rx, ry, al) { const c = Pen.c; c.globalAlpha = al == null ? 1 : al; c.fillStyle = SOLID; c.beginPath(); c.ellipse(x, y, rx, ry || rx, 0, 0, TAU); c.fill(); c.globalAlpha = 1; }
function ellPts(cx, cy, rx, ry, n) { const p = []; n = n || 18; for (let i = 0; i < n; i++) { const g = i / n * TAU; p.push(cx + Math.cos(g) * rx, cy + Math.sin(g) * ry); } return p; }
// colouring in: one back-and-forth scribble across the shape, like a kid filling it with a gel pen
function colorIn(p, col, al, seed, gap, ang) {
  gap = gap || 2.6; ang = ang == null ? -1.1 : ang;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let i = 0; i < p.length; i += 2) { x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]); y0 = Math.min(y0, p[i + 1]); y1 = Math.max(y1, p[i + 1]); }
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.hypot(x1 - x0, y1 - y0) / 2 + 1, ux = Math.cos(ang), uy = Math.sin(ang), vx = -uy, vy = ux;
  const c = Pen.c; c.save(); pathOf(p); c.clip();
  Pen.begin(seed, .45); const a = []; let s = 1;
  for (let t = -R; t <= R; t += gap) { a.push(cx + vx * t - ux * R * s, cy + vy * t - uy * R * s); s = -s; }
  Pen.pts(a); Pen.draw(1, col, gap * .8, al); c.restore();
}
const speaking = a => said.some(q => q.a === a && RT - q.t0 < .3 + Hand.len(q.s) / 26);
const MAIN4 = { vi: 1, jess: 1, leo: 1, brad: 1, kow: 1 };
function faceOf(a) {
  const an = a.anim, F = { eyes: 'open', brows: 0, mouth: 'flat', blush: an === 'embar' || a.blush };
  if (a.id === 'jess') { F.brows = 'raise'; F.mouth = 'smile'; }
  if (a.id === 'leo') { F.eyes = 'wide'; F.mouth = 'grin'; }
  if (a.id === 'brad') F.mouth = 'smirk';
  if (a.id === 'vi') F.eyes = 'lid';
  if (a.id === 'kow') { F.brows = 'raise'; F.mouth = 'flat'; }
  if (S && a.st) { if (sget(a, 'wet')) { F.brows = 'sad'; F.mouth = 'frown'; } if (sget(a, 'mad') && a.id !== 'leo') { F.brows = 'mad'; F.mouth = a.id === 'kow' ? 'o' : 'frown'; } if (sget(a, 'smitten')) { F.eyes = 'happy'; F.mouth = 'smile'; F.blush = true; } }
  if (a.mood === 'happy') F.mouth = 'smile';
  if (an === 'laugh' || an === 'cheer') { F.eyes = 'happy'; F.mouth = 'open'; }
  if (an === 'startle') { F.eyes = 'wide'; F.brows = 'up'; F.mouth = 'o'; }
  if (an === 'o') { F.brows = 'up'; F.mouth = 'o'; }
  if (an === 'embar') { F.eyes = 'down'; F.mouth = 'smile'; }
  if (an === 'annoyed' || an === 'cross') { F.brows = 'mad'; F.mouth = 'frown'; }
  if (an === 'sad' || a.mood === 'sad') { F.brows = 'sad'; F.mouth = 'frown'; }
  if (an === 'dead') { F.eyes = 'x'; F.mouth = 'o'; }
  if (an === 'flex' || an === 'hair') { F.mouth = 'smile'; if (an === 'flex') F.brows = 'raise'; }
  if (an === 'guitar') { F.eyes = 'shut'; F.mouth = 'open'; }
  if (an === 'shrug') { F.brows = 'up'; F.mouth = 'flat'; }
  if (an === 'sigh' || an === 'nod') { F.eyes = 'shut'; if (an === 'sigh') F.mouth = 'o'; }
  if (an === 'stretch') { F.eyes = 'shut'; F.mouth = 'o'; }
  if (an === 'wink') { F.wink = 1; F.mouth = 'smirk'; F.brows = 'raise'; } // v31
  if (a.blinkT < 0 && F.eyes !== 'x' && F.eyes !== 'happy') F.eyes = 'shut';
  if (speaking(a) && an !== 'dead') {
    const A_ = a.id === 'vi' ? (VOICE.cur && VOICE.src === 'say' ? VOICE.vAn : null) : (VOICE.cast && (VOICE.castId === a.id || (VOICE.castId === 'kow' && a.id === 'kow')) ? VOICE.cAn : null);
    const L = A_ ? (a.lvl = (a.lvl || 0) * .45 + level(A_) * .55) : 0; a.pk = Math.max((a.pk || 0) * .99, L); // if the analyser hears nothing at all, fall back to the old mouth
    if (A_ && a.pk > .05) { F.talk = L < .06 ? null : L < .16 ? 'o' : L < .34 ? 'open' : 'wide'; if (L > .45) F.brows = F.brows === 'mad' ? 'mad' : 'up'; } // v31: real lip sync, and a loud word lifts the brows
    else F.talk = ['open', 'o', 'open', null, 'wide'][Math.floor(RT * 9 + a.seed) % 5];
  }
  // v31: a reaction lands in steps: a blank beat, a small take, then the full face, then it eases off
  const BIG = { startle: 1, o: 1, laugh: 1, annoyed: 1, embar: 1 };
  if (BIG[an] && a.animT < .16) { F.eyes = an === 'annoyed' ? 'lid' : 'open'; F.brows = 0; F.mouth = 'flat'; F.talk = null; }
  else if ((an === 'startle' || an === 'o') && a.animT < .32) { F.eyes = 'open'; F.brows = 'raise'; F.mouth = 'flat'; } // the double take
  else if (BIG[an] && a.animDur - a.animT < .28) { F.brows = F.brows === 'mad' ? 'raise' : F.brows === 'up' ? 'raise' : F.brows; if (F.mouth === 'open') F.mouth = 'smile'; if (F.mouth === 'o') F.mouth = 'flat'; }
  // v31: faces that keep secrets. jess drops her smile when she thinks nobody's looking. vi hides a smile.
  if (a.id === 'jess' && !an && !speaking(a) && a.priv && RT < a.priv) { F.brows = 'sad'; F.mouth = 'flat'; if (F.eyes === 'open') F.eyes = 'down'; }
  if (a.id === 'vi' && !an && !speaking(a) && a.hide && RT < a.hide) F.mouth = 'smirk';
  if (a.wink && RT < a.wink) F.wink = 1;
  return F;
}
function legPair(a, L, hipY, spread, stance) {
  const mv = a.moving, ph = a.ph, sw = mv ? Math.sin(ph) : 0;
  if (!mv && stance) return stance;
  const l1 = mv ? Math.max(0, Math.cos(ph)) * 3 : 0, l2 = mv ? Math.max(0, -Math.cos(ph)) * 3 : 0, f1 = -spread + sw * L.leg * .36, f2 = spread - sw * L.leg * .36;
  return [[-spread * .8, hipY, (f1 - spread) / 2 + 1.4, hipY + L.leg * .5, f1, -l1], [spread * .8, hipY, (f2 + spread) / 2 + 1.4, hipY + L.leg * .5, f2, -l2]];
}
// ---------- v19: vi, take two. emo. black, white, and the red she crosses things out with ----------
// v43: which vi to draw. 'old' = the round one with the pink clip and the heart (drawn by drawChar2 + HEADS.vi), 'new' = the tall one (drawVi).
// add #vi-new or #vi-old to the url to switch while playing.
const VI_LOOK = /vi-new/.test(location.hash) ? 'new' : /vi-old/.test(location.hash) ? 'old' : 'old';
const VIRED = '#a65cf2', BRADC = '#c99a5b'; ACC.red = VIRED; // v36: vi's colour is violet
function drawVi(a) {
  const L = lookOf(a), s = scaleOf(a), faint = a.faint, col = faint ? DIM : INK, al = faint ? .55 : 1, an = a.anim, sd = a.seed, c = ctx, F = faceOf(a), wob = .5, r = L.head;
  boil(faint ? 'env' : 'char'); const pw = Pen.wmul; Pen.wmul = faint ? 1.1 : CHALKW; // v43: thicker chalk line
  const mv = a.moving, ck = ckOf(a), idle = !mv && !an, fwd = 2.2;
  let bob = mv ? -Math.abs(Math.sin(a.ph)) * .9 : 0; if (a.running && mv) bob *= 1.8; // a heavy walk, not a bounce
  c.save(); c.translate(a.x, a.y - a.hop - (a.hy || 0) + bob * s); c.scale(s * a.f, s);
  let lean = .04; if (a.running && mv) lean += .16; lean += .22 * ck;
  if (an === 'laugh') { c.translate(Math.sin(a.animT * 40) * .8, 0); lean = -.05; }
  if (an === 'dead') { c.rotate(-Math.PI / 2 * Math.min(1, a.animT * 4)); c.translate(0, -L.sh); }
  if (an === 'startle') lean = -.08;
  c.rotate(lean);
  const br = Math.sin(T * 1.7 + sd) * .45 * (a.sit ? 2 : 1), hipY = a.sit ? -2 : -L.leg * (1 - .58 * ck), shY = hipY - L.tor + br;
  const hx = fwd + 1.2, hy = shY - r - 2.2, hk = r;
  if (!faint && an !== 'dead') { const hh = (a.hy || 0) / s; Pen.begin(sd + 5, .4).line(-9, 1.5 + hh, 11, 1.2 + hh, 0).line(-5, 3 + hh, 7, 2.8 + hh, 0); Pen.draw(1, DIM, 1.1, .45 / (1 + hh * .05)); }
  // ---- long razor-cut hair down her back ----
  if (!a.hood) {
    const bh = [hx - .2 * hk, hy - 1.02 * hk, hx - .98 * hk, hy - .62 * hk, hx - 1.12 * hk, hy + .3 * hk, hx - 1.08 * hk, hy + 1.4 * hk, hx - 1.02 * hk, hy + 2.5 * hk, hx - .85 * hk, hy + 2.1 * hk, hx - .7 * hk, hy + 2.6 * hk, hx - .5 * hk, hy + 2.05 * hk, hx - .32 * hk, hy + 2.45 * hk, hx - .1 * hk, hy + 2.1 * hk, hx + .15 * hk, hy + 1.2 * hk, hx + .3 * hk, hy + .2 * hk];
    solid(bh, al); if (!faint) { c.save(); pathOf(bh); c.clip(); Pen.begin(sd + 120, .3); for (let k = -12; k <= 10; k += 1.7) Pen.line(hx + k, hy - hk * 1.1, hx + k - 1.5, hy + hk * 2.6, 0); Pen.draw(1, col, .8, al * .6); c.restore(); }
    Pen.begin(sd + 121, .45).poly(bh, true); Pen.draw(1, col, 1.1, al);
  }
  // ---- legs: skinny jeans, weight on one hip ----
  const stance = [[-1.8, hipY, -2.4, hipY + L.leg * .5, -2.8, 0], [1.8, hipY, 4.4, hipY + L.leg * .52, 3.4, 0]];
  let legs = legPair(a, L, hipY, 1.9, stance);
  if (a.sit) legs = [[-2, hipY, 9, hipY - 3, 10, 12], [2, hipY, 12, hipY - 2, 13.5, 12]]; // on the curb, feet in the gutter
  else if (ck > .5) legs = [[-2.5, hipY, 7, hipY - 5, 1, 0], [2.5, hipY, 10, hipY - 3, 5, 0]];
  else if ((a.hy || 0) > 3) legs = [[-2, hipY, 4, hipY + L.leg * .4, -2, -L.leg * .22], [2, hipY, 7, hipY + L.leg * .45, 3.5, -L.leg * .12]];
  Pen.begin(sd * 7 + 1, .45); for (const g of legs) Pen.poly(g); Pen.draw(1, col, 2.5, al);
  legs.forEach((g, i) => { // checkerboard high-tops
    const fx = g[4], fy = g[5];
    if (a.noShoe && i === 1) { Pen.begin(sd + 40, .3).circ(fx + 2, fy - 1, 2.6, 1.6); Pen.draw(1, col, 1.5, al); return; }
    const b = [fx - 3, fy + .4, fx + 7.5, fy + .4, fx + 7, fy - 3, fx + 3, fy - 4, fx + 1.5, fy - 7.5, fx - 2.6, fy - 7.5];
    solid(b, al);
    if (!faint) { c.save(); pathOf(b); c.clip(); for (let qx = 0; qx < 6; qx++) for (let qy = 0; qy < 4; qy++) if ((qx + qy) % 2) fillPoly([fx - 3 + qx * 1.9, fy - 7.5 + qy * 1.9, fx - 1.1 + qx * 1.9, fy - 7.5 + qy * 1.9, fx - 1.1 + qx * 1.9, fy - 5.6 + qy * 1.9, fx - 3 + qx * 1.9, fy - 5.6 + qy * 1.9], col, al * .85); c.restore(); }
    Pen.begin(sd + 41 + i, .3).poly(b, true).line(fx - 3, fy - .6, fx + 7.4, fy - .6, 0); Pen.draw(1, col, 1.6, al);
  });
  if (!faint) { const g = legs[1]; Pen.begin(sd + 49, .3).zig(g[2] - 1.4, g[3] - .5, 2.8, 1.6, 1); Pen.draw(1, col, 1, al); } // a rip at the knee
  const sh = L.sh;
  if (!a.hood) { const hood = ellPts(-2.5 + fwd, shY + 1.5, 5.6, 3.4); solid(hood, al); Pen.begin(sd + 9, wob).poly(hood, true); Pen.draw(1, col, 1.5, al); } // hood down, bunched
  // ---- the bag on her back hip: badges, a safety pin ----
  const bag = [-L.hip - 5.5, hipY + 1, -L.hip + 1.5, hipY + .6, -L.hip + 1.8, hipY + 7.5, -L.hip - 5.2, hipY + 7.8];
  solid(bag, al); Pen.begin(sd + 30, .35).poly(bag, true).line(-L.hip - 5.4, hipY + 3.4, -L.hip + 1.6, hipY + 3, 0); Pen.draw(1, col, 1.4, al);
  if (!faint) { Pen.begin(sd + 31, .3).circ(-L.hip - 3.2, hipY + 5.6, 1.3).circ(-L.hip - .4, hipY + 5.2, 1.1).line(-L.hip - 4.6, hipY + 1.8, -L.hip - 2, hipY + 2.6, 0); Pen.draw(1, col, .9, al);
    Pen.begin(sd + 34, .2).line(-L.hip - 3.9, hipY + 4.9, -L.hip - 2.5, hipY + 6.3, 0).line(-L.hip - 2.5, hipY + 4.9, -L.hip - 3.9, hipY + 6.3, 0); Pen.draw(1, VIRED, 1, al); }
  // ---- open hoodie over a striped tee, studded belt ----
  const tor = [-sh - 1.5 + fwd, shY, sh + .5 + fwd, shY, L.hip + 2.4, hipY + 1.5, -L.hip - 2.4, hipY + 1.5];
  solid(tor, al); if (!faint) colorIn(tor, INK, .18, sd + 13, 2.2);
  const tee = [1 + fwd, shY + 1, 4.6 + fwd, shY + 1, 4.4, hipY + 1.3, .6, hipY + 1.3]; solid(tee, al);
  if (!faint) { c.save(); pathOf(tee); c.clip(); for (let y = shY + 2; y < hipY + 1.5; y += 2.6) fillPoly([-2, y, 9, y, 9, y + 1.2, -2, y + 1.2], col, al * .85); c.restore(); }
  Pen.begin(sd * 7 + 2, wob).poly(tor, true).line(1 + fwd, shY + 1, .6, hipY + 1.3, 0).line(4.6 + fwd, shY + 1, 4.4, hipY + 1.3, 0).line(-L.hip - 2, hipY - .4, L.hip + 2.1, hipY - .4, 0);
  Pen.draw(1, col, 1.65, al);
  if (!a.sit && !faint) { const by0 = hipY + 3; Pen.begin(sd + 119, .3).pts([L.hip - 1, by0, L.hip + 2.5, by0 + 4.5, L.hip + 1, by0 + 8, -L.hip + 2, by0 + 6.5, -L.hip - 1, by0 + 1]); Pen.draw(1, '#a9a3b0', 1.1, al); } // v36: a wallet chain
  if (!a.sit) { const by = hipY + 2.6; solid([-L.hip - 1.2, by - 1.1, L.hip + 1.4, by - 1.1, L.hip + 1.4, by + 1.1, -L.hip - 1.2, by + 1.1], al); Pen.begin(sd + 35, .2).line(-L.hip - 1.2, by - 1.1, L.hip + 1.4, by - 1.1, 0).line(-L.hip - 1.2, by + 1.1, L.hip + 1.4, by + 1.1, 0); Pen.draw(1, col, .8, al);
    if (!faint) for (let x = -L.hip; x <= L.hip + 1; x += 2.1) fillCirc(x, by, .55, col, al); }
  Pen.begin(sd + 33, .3).line(sh - .5 + fwd, shY + .5, -L.hip - 3, hipY + 1, 0); Pen.draw(1, col, 2.2, al); // the strap, across her
  // ---- arms: hands in the pocket. unless something is actually happening ----
  const fid = a.fid > 0 && !mv && !an;
  let A;
  if (an || a.held || (a.running && mv) || ck > .5 || a.sit || fid) {
    A = armPose(a, L, hipY, shY, sh, hx, hy, r, mv ? Math.sin(a.ph) : 0);
    if (ck > .5) { A[0] = [-sh + 1, shY + 2, 1, shY + L.tor * .6, 6, hipY - 3]; A[1] = [sh - 1, shY + 2, 6, shY + L.tor * .62, 9, hipY - 2.5]; } // hugging her knees
    if (a.sit && !an) { A[0] = [-sh + 1, shY + 2, -sh, shY + L.tor * .6, 4, hipY - 4]; A[1] = [sh - 1, shY + 2, sh + 3, shY + L.tor * .6, 9, hipY - 3.5]; }
  } else { const sw = mv ? Math.sin(a.ph) * .8 : 0; A = [[-sh + 1 + fwd, shY + 2, -sh - .5, shY + L.tor * .52 + sw, -3.5, hipY - 2], [sh - 1 + fwd, shY + 2, sh + 1.4, shY + L.tor * .52 - sw, 6.2, hipY - 2]]; }
  for (const g of A) { Pen.begin(sd * 7 + 3 + g[0] | 0, wob).poly(g); Pen.draw(1, col, 2.6, al); }
  if (!faint) for (const g of A) { Pen.begin(sd + 118 + (g[0] | 0), .15); for (let k = .25; k < .95; k += .22) { const x = g[2] + (g[4] - g[2]) * k, y = g[3] + (g[5] - g[3]) * k; Pen.line(x - 1.5, y - .6, x + 1.5, y + .6, 0); } Pen.draw(1, VIRED, 1.5, al); } // v36: striped arm warmers
  if (a.held && a.held !== 'bod') drawItem(a.held, A[1][4] + 2, A[1][5] - 1, al);
  if (an === 'phone' || an === 'photo') { const x2 = A[1][4], y2 = A[1][5]; solid([x2 - 2, y2 - 7, x2 + 2, y2 - 7, x2 + 2, y2 + 1, x2 - 2, y2 + 1], al); Pen.begin(sd + 71, .2).rect(x2 - 2, y2 - 7, 4, 8); Pen.draw(1, col, 1.1, al); }
  // ---- head: narrow, chin down, looking at you sideways ----
  let hdy = 0, rot = .07;
  if (a.sit) hdy = Math.sin(T * 4.6 + sd) * .5;
  if (a.headphones && idle) { const q = VIBOB[(S && S.track) || 0], b = Math.abs(Math.sin(T * q[0])); hdy = b * q[1]; rot += q[3] ? Math.sin(T * q[0]) * q[2] : b * q[2]; }
  if (an === 'laugh') rot = -.2; if (an === 'startle') hdy = -1.5; if (an === 'embar') { rot = .22; hdy = 1; }
  Pen.begin(sd + 8, .3).line(fwd + .5, shY, hx - .5, hy + r * .9, 0); Pen.draw(1, col, 2, al); // neck
  if (!faint) { const ny = (shY + hy + r * .9) / 2 + .6, nx = (fwd + .5 + hx - .5) / 2; Pen.begin(sd + 116, .2).line(nx - 2.6, ny, nx + 2.6, ny - .3, 0); Pen.draw(1, col, 2.2, al); Pen.begin(sd + 117, .2).circ(nx + .6, ny + 1.6, 1.1, 1.1); Pen.draw(1, VIRED, 1, al); } // v36: a choker with a ring
  c.save(); c.translate(hx, hy + hdy + (mv ? 0 : br * .4)); c.rotate(rot);
  const rx = r * .84;
  if (a.hood) {
    const shell = ellPts(-r * .2, -r * .08, r * 1.24, r * 1.26, 22); solid(shell, al); if (!faint) colorIn(shell, INK, .2, sd + 140, 2.2); Pen.begin(sd + 141, .45).poly(shell, true); Pen.draw(1, col, 1.6, al);
    const spill = [r * .15, r * .55, r * .5, r * 1.2, r * .2, r * 1.6, -r * .15, r * 1.15]; solid(spill, al); Pen.begin(sd + 142, .35).poly(spill, true); Pen.draw(1, col, 1.2, al);
  }
  solidE(r * .06, 0, rx, r, al); Pen.begin(sd + 103, .45).circ(r * .06, 0, rx, r); Pen.draw(1, col, 1.5, al);
  if (a.headphones && !a.hood) { Pen.begin(sd + 80, .3).circ(-r * .1, -r * .1, r * 1.02, r * 1.08, Math.PI * 1.08, Math.PI * 1.9); Pen.draw(1, col, 1.5, al); }
  if (a.headphones) { const cup = ellPts(-r * .42, r * .12, r * .26, r * .34, 10); solid(cup, al); Pen.begin(sd + 81, .3).poly(cup, true); Pen.draw(1, col, 1.6, al); }
  // the fringe: long, choppy, over the other eye. one red streak she did with a kit in the bathroom
  const P = [-1.04, -.4, -.9, -.95, -.72, -1.32, -.5, -1.08, -.3, -1.42, -.1, -1.16, .1, -1.38, .26, -1.1, .58, -1.02, .96, -.62, 1.02, -.42, .86, -.52, .74, -.44, .6, -.58, .44, -.5, .3, -.62, .14, -.46, .02, -.2, -.14, .2, -.12, .5, -.3, .38, -.36, .78, -.52, .52, -.7, .7, -.84, .34], hp = P.map(v => v * r); // v32: it covers the far eye, never the near one
  if (a.hood) { c.save(); pathOf(ellPts(r * .06, 0, rx, r, 20)); c.clip(); }
  solid(hp, al);
  if (!faint) { c.save(); pathOf(hp); c.clip(); Pen.begin(sd + 110, .3); for (let k = -12; k <= 12; k += 1.8) Pen.line(k + 6, -r * 1.2, k - 4, r * .9, 0); Pen.draw(1, col, .9, al * .7); c.restore();
    const st = [.42, -1.04, .66, -.92, .34, -.56, .18, -.5].map(v => v * r); fillPoly(st, VIRED, al * .9); Pen.begin(sd + 113, .25).poly(st, true); Pen.draw(1, VIRED, 1, al);
    const st2 = [-.38, -.9, -.18, -1.02, -.36, .1, -.5, .5, -.6, .2].map(v => v * r); fillPoly(st2, VIRED, al * .75); Pen.begin(sd + 114, .25).poly(st2, true); Pen.draw(1, VIRED, 1, al); } // v36: a second streak, down the long side
  Pen.begin(sd + 111, .4).poly(hp, true); Pen.draw(1, col, 1.45, al);
  // v32: the one eye you can see, big enough to act: white, a heavy liner and a flick, the pupil that rolls
  const er = r * .27, e = [r * .42, r * .08], E = F.eyes; probeFace(a, e[0] - r * .1, e[1] + r * .25);
  const lx = (a.lookL || 0), ly = (a.lookU || 0);
  if (E === 'open' || E === 'lid' || E === 'wide') {
    const ry = E === 'wide' ? er * 1.15 : E === 'lid' ? er * .62 : er * .9, rx2 = E === 'wide' ? er * 1.1 : er;
    c.save(); c.globalAlpha = al; c.fillStyle = INK; c.beginPath(); c.ellipse(e[0], e[1] + (E === 'lid' ? er * .28 : 0), rx2, ry, 0, 0, TAU); c.fill(); c.globalAlpha = 1; c.restore();
    c.save(); c.beginPath(); c.ellipse(e[0], e[1] + (E === 'lid' ? er * .28 : 0), rx2, ry, 0, 0, TAU); c.clip();
    fillCirc(e[0] + er * .15 + lx * er * .5, e[1] + er * (E === 'lid' ? .4 : .1) + ly * er * .55, er * (E === 'wide' ? .38 : .58), PAPER, al); c.restore();
    Pen.begin(sd + 104, .2).circ(e[0], e[1] + (E === 'lid' ? er * .28 : 0), rx2, ry, Math.PI * .02, Math.PI * .98); Pen.draw(1, col, 1.1, al);
    // the liner: a thick lid line and a flick past the corner
    const ty = e[1] + (E === 'lid' ? er * .28 - ry : -ry);
    Pen.begin(sd + 105, .2).line(e[0] - rx2 * 1.1, ty + er * .35, e[0], ty - er * .05, 0).line(e[0], ty - er * .05, e[0] + rx2 * 1.05, ty + er * .15, 0).line(e[0] + rx2 * 1.0, ty + er * .18, e[0] + rx2 * 2.1, ty - er * .75, 0); Pen.draw(1, col, 2.8, al);
    if (!faint) { Pen.begin(sd + 115, .3).circ(e[0], e[1] + er * .35, rx2 * 1.2, ry * 1.2, Math.PI * .15, Math.PI * .85); Pen.draw(1, VIRED, 1.1, al * .45); } // v36: smudged liner underneath
  } else {
    Pen.begin(sd + 104, .2);
    if (E === 'shut' || E === 'down') Pen.circ(e[0], e[1] - er * .1, er * 1.05, er * .6, Math.PI * .1, Math.PI * .9).line(e[0] + er, e[1] + er * .1, e[0] + er * 1.8, e[1] - er * .5, 0);
    else if (E === 'happy') Pen.circ(e[0], e[1] + er * .5, er, er * .7, Math.PI * 1.1, Math.PI * 1.9).line(e[0] + er, e[1] + er * .2, e[0] + er * 1.8, e[1] - er * .4, 0);
    else Pen.line(e[0] - er, e[1] - er, e[0] + er, e[1] + er, 0).line(e[0] - er, e[1] + er, e[0] + er, e[1] - er, 0);
    Pen.draw(1, col, 2.3, al);
  }
  if (!faint) { Pen.begin(sd + 107, .3).line(e[0] - er * .9, e[1] + er * 1.65, e[0] + er * .9, e[1] + er * 1.55, 0).line(e[0] - er * .5, e[1] + er * 1.95, e[0] + er * .6, e[1] + er * 1.85, 0); Pen.draw(1, VIRED, 1, al * .45); } // tired, a violet shadow
  // her brow does the talking: flat and unimpressed by default
  { const by = e[1] - er * 1.55, B = F.brows, bw = er * 1.15; Pen.begin(sd + 106, .2);
    if (B === 'mad') Pen.line(e[0] - bw, by - er * .45, e[0] + bw, by + er * .4, 0);
    else if (B === 'sad') Pen.line(e[0] - bw, by + er * .35, e[0] + bw, by - er * .45, 0);
    else if (B === 'up') Pen.circ(e[0], by - er * .2, bw, er * .7, Math.PI * 1.1, Math.PI * 1.9);
    else Pen.line(e[0] - bw, by + er * .05, e[0] + bw, by - er * .1, 0);
    Pen.draw(1, col, 1.9, al); }
  Pen.begin(sd + 108, .25);
  const mk_ = r / 9.4;
  if (F.talk || (F.mouth !== 'flat' && F.mouth !== 'smile')) mouth(F, r * .48, r * .64, 3.8 * mk_, col, al);
  else if (F.mouth === 'smile') Pen.line(r * .32, r * .62, r * .58, r * .6, 0).line(r * .58, r * .6, r * .68, r * .52, 0); // the smallest smile she's legally allowed
  else Pen.line(r * .32, r * .63, r * .58, r * .63, 0).line(r * .58, r * .63, r * .66, r * .69, 0);
  Pen.draw(1, faint ? col : VIRED, 1.7, al); // v36: dark violet lipstick
  if (F.blush && !faint) { Pen.begin(sd + 109, .3).line(r * .2, r * .36, r * .38, r * .3, 0).line(r * .32, r * .42, r * .5, r * .36, 0); Pen.draw(1, VIRED, 1.1, al * .8); }
  if (a.hood) { c.restore(); Pen.begin(sd + 143, .35).circ(-r * .2, -r * .08, r * 1.24, r * 1.26, -Math.PI * .45, Math.PI * .42); Pen.draw(1, col, 1.8, al); }
  c.restore();
  if (a.headphones && !faint) { const ex = hx - r * .1, ey = hy + r * .98; Pen.begin(sd + 82, .25).pts([ex, ey, ex + .5, shY + 1, fwd + 2.5, shY + 7, 1.5, shY + 13, 1.5, hipY - 4]); Pen.draw(1, VIRED, 1.2, al); } // the cord, into the pocket
  c.restore(); Pen.wmul = pw;
  // little things around her (not mirrored)
  const top0 = a.y - a.hop - charH(a);
  if (an === 'laugh' && !faint) { boil('fx'); Hand.write(c, 'ha', a.x + 14 * s, top0 + 6 - (a.animT * 8 % 8), 14 * s, null, { col: DIM, seed: sd + Math.floor(a.animT * 3) }); }
  if (an === 'startle' && !faint) { boil('fx'); Hand.write(c, '!', a.x + 6 * a.f, top0 - 4, 26, null, { face: FACE.scrawl, seed: sd }); }
  if (an === 'annoyed' && !faint) { boil('fx'); Pen.begin(sd + 92, 1).scribble(a.x, top0 - 6, 7, 10); Pen.draw(1, DIM, 1.4); }
  if (a.running && mv && !faint) { boil('fx'); const h = charH(a), bx = a.x - a.f * 14 * s; Pen.begin(sd + 93, .6); for (let k = 0; k < 3; k++) { const y = a.y - (a.hy || 0) - h * (.3 + k * .2), l = 8 + (k % 2) * 6; Pen.line(bx - a.f * 2, y, bx - a.f * (2 + l), y + .5, 0); } Pen.draw(1, INK, 1.2, .55); }
}

// ---------- v20: the cast, take two ----------
// same language as the new vi: taller, readable as shapes, each drawn the way she feels about them.
// jess: with care (clean, steady line). leo: a cartoon, because he's a goof. brad: badly, on purpose.
// mrs. kowalski: round and suspicious. mom: a little faded, like a photo from a few years ago.
const LK2 = {
  jess: { leg: 29, tor: 21, r: 9.6, sh: 6, hip: 6.2 },
  leo:  { leg: 34, tor: 24, r: 10, sh: 6.6, hip: 5.4 },
  brad: { leg: 22, tor: 27, r: 12.5, sh: 11, hip: 10 },
  kow:  { leg: 19, tor: 27, r: 10.4, sh: 8, hip: 11.5 },
  mom:  { leg: 32, tor: 24, r: 9, sh: 6.6, hip: 6.5 }
};
function cBegin(a) {
  const c = ctx, s = a.sc || scaleOf(a), mv = a.moving, an = a.anim; boil(a.faint ? 'env' : 'char');
  let bob = mv ? -Math.abs(Math.sin(a.ph)) * 1.3 : 0; if (a.running && mv) bob *= 1.8;
  c.save(); c.translate(a.x, a.y - (a.hop || 0) - (a.hy || 0) + bob * s); c.scale(s * a.f, s);
  let lean = 0; if (a.running && mv) lean += .16; lean += .22 * ckOf(a);
  if (an === 'laugh') { c.translate(Math.sin(a.animT * 40) * 1, 0); lean = -.08; }
  if (an === 'dead') { c.rotate(-Math.PI / 2 * Math.min(1, a.animT * 4)); c.translate(0, -8); }
  if (an === 'startle') lean = -.08; if (an === 'scold') lean = -.06; if (an === 'noogie') lean = .12;
  c.rotate(lean); return c;
}
function cInk(a, col) { return a.faint ? [DIM, .55] : [col, a.faint ? .55 : 1]; }
function cSig(a) { return !a.moving && !a.anim && !a.held && !a.sit && !a.pose && ckOf(a) < .5 && !(a.fid > 0); } // standing still in their own pose
function cLegs(a, Lg, hipY, spread, stance) {
  if (a.sit) return [[-2.5, hipY, 7, hipY - 3, 9, 12], [2.5, hipY, 10, hipY - 2, 12.5, 12]];
  if (ckOf(a) > .5) return [[-2.5, hipY, 6, hipY - 4, 1, 0], [2.5, hipY, 9, hipY - 2, 5, 0]];
  if ((a.hy || 0) > 3) return [[-2.5, hipY, 4, hipY + Lg.leg * .4, -2, -Lg.leg * .22], [2.5, hipY, 7, hipY + Lg.leg * .45, 3.5, -Lg.leg * .12]];
  return legPair(a, { leg: Lg.leg }, hipY, spread, stance);
}
function cHipY(a, Lg) { return a.sit ? -2 : -Lg.leg * (1 - .58 * ckOf(a)); }
function cArms(a, Lg, hipY, shY, hx, hy, r) {
  const A = armPose(a, { leg: Lg.leg, tor: Lg.tor, hip: Lg.hip, sh: Lg.sh }, hipY, shY, Lg.sh, hx, hy, r, a.moving ? Math.sin(a.ph) : 0);
  if (ckOf(a) > .5) { A[0] = [-Lg.sh + 1, shY + 2, 1, shY + Lg.tor * .6, 6, hipY - 3]; A[1] = [Lg.sh - 1, shY + 2, 6, shY + Lg.tor * .62, 9, hipY - 2.5]; }
  return A;
}
function cHeld(a, A, al) { if (a.held && a.held !== 'bod') drawItem(a.held, A[1][4] + 2, A[1][5] - 1, al);
  if (a.anim === 'phone' || a.anim === 'photo') { const x2 = A[1][4], y2 = A[1][5]; solid([x2 - 2, y2 - 7, x2 + 2, y2 - 7, x2 + 2, y2 + 1, x2 - 2, y2 + 1], al); Pen.begin(a.seed + 71, .2).rect(x2 - 2, y2 - 7, 4, 8); Pen.draw(1, a.faint ? DIM : INK, 1.1, al); fillPoly([x2 - 1.2, y2 - 6, x2 + 1.2, y2 - 6, x2 + 1.2, y2 - 2, x2 - 1.2, y2 - 2], ACC.cyan, .7 * al); } }
function cHeadMove(a) { let hdy = 0, rot = 0; const an = a.anim; if (an === 'nod') rot = Math.sin(a.animT * 9) * .14; if (an === 'guitar') rot = Math.sin(a.animT * 11) * .22; if (an === 'sigh') { hdy = 1.6; rot = .12; } if (an === 'flex') rot = -.12; if (an === 'shrug') rot = .18; if (an === 'stretch') hdy = -1; if (a.sit) hdy = Math.sin(T * 4.6 + a.seed) * .6; if (an === 'laugh') rot = -.3; if (an === 'startle') hdy = -1.5; if (an === 'embar') { rot = .15; hdy = 1; } return [hdy, rot]; }
function cMouth(a, F, x, y, w, col, al, sig) { w *= HEADK; if (F.talk || a.anim || (F.mouth !== 'flat' && F.mouth !== sig)) { Pen.begin(a.seed + 108, .25); mouth(F, x, y, w, col, al); Pen.draw(1, col, 1.7, al); return true; } return false; }
function cMarks(a) {
  const s = a.sc || scaleOf(a), an = a.anim, sd = a.seed, c = ctx, top0 = a.y - (a.hop || 0) - charH(a);
  if (a.faint) return;
  if (an === 'laugh') { boil('fx'); Hand.write(c, 'ha', a.x + 14 * s, top0 + 6 - (a.animT * 8 % 8), 14 * s, null, { col: DIM, seed: sd + Math.floor(a.animT * 3) }); }
  if (an === 'startle') { boil('fx'); Hand.write(c, '!', a.x + 6 * a.f, top0 - 4, 26, null, { face: FACE.scrawl, seed: sd }); }
  if (an === 'annoyed') { boil('fx'); Pen.begin(sd + 92, 1).scribble(a.x, top0 - 6, 7, 10); Pen.draw(1, DIM, 1.4); }
  if (a.running && a.moving) { boil('fx'); const h = charH(a), bx = a.x - a.f * 14 * s; Pen.begin(sd + 93, .6); for (let k = 0; k < 3; k++) { const y = a.y - (a.hy || 0) - h * (.3 + k * .2), l = 8 + (k % 2) * 6; Pen.line(bx - a.f * 2, y, bx - a.f * (2 + l), y + .5, 0); } Pen.draw(1, INK, 1.2, .55); }
}
// v28: what a body is doing, said in pencil around it: music notes, a sigh, sparkles, a sweat drop, a heart
// v30: close-ups. when someone has a big reaction, she draws their face big in a box on the page, like a comic panel.
function closeup(a, dur) { if (!a || !S || !out(a) || (S.cu && RT < S.cu.until && S.cu.a !== a && RT - S.cu.t0 < 1.2)) return; S.cu = { a, t0: RT, until: RT + (dur || 2.2) }; }
function drawCloseup() {
  const C = S && S.cu; if (!C || RT > C.until || !C.a || !out(C.a)) return; const a = C.a, k = RT - C.t0, out_ = C.until - RT;
  const pop = Math.min(1, k / .18) * Math.min(1, out_ / .25), w = 150, h = 126, sc = 2.7 * (.8 + .2 * pop);
  if (C.left == null) C.left = a.x - cam > VIEWW * .5; const cx = C.left ? 34 : PW - 34 - w, cy = 300, c = ctx; // v31: the panel picks a side once
  c.save(); c.globalAlpha = pop; c.translate(cx + w / 2, cy + h / 2); c.rotate(cx < 100 ? -.03 : .03); c.translate(-(cx + w / 2), -(cy + h / 2));
  c.fillStyle = PAPER; c.fillRect(cx, cy, w, h); boil('fx'); Pen.begin(7400 + a.seed, .8).rect(cx, cy, w, h); Pen.draw(1, INK, 2.2, pop);
  c.beginPath(); c.rect(cx + 2, cy + 2, w - 4, h - 4); c.clip();
  const hy = a.y - (a.hy || 0) - charH(a) + lookOf(a).head * scaleOf(a) * (a.id === 'vi' ? 1.2 : HEADK * 1.05);
  c.translate(cx + w / 2, cy + h * .5); c.scale(sc, sc); c.translate(-a.x - a.f * 3 + (C.ox || 0), -hy + (C.oy || 0)); CUP = { a }; drawPerson2(a, a.y); const P = CUP; CUP = null;
  c.restore(); c.globalAlpha = 1;
  if (P.got) { const L = LAY, tx = DPR * (L.x + (cx + w / 2) * L.s), ty = DPR * (L.y + (cy + h * .5) * L.s), u = DPR * L.s * sc; C.ox = (C.ox || 0) + (tx - P.x) / u * (C.fix ? .5 : 1); C.oy = (C.oy || 0) + (ty - P.y) / u * (C.fix ? .5 : 1); C.fix = 1; }
}
function drawActing(a) {
  if (a.faint || !a.born || a.erasedT != null) return; const an = a.anim, k = a.animT || 0, top = a.y - (a.hy || 0) - (a.hop || 0) - charH(a), x = a.x, c = ctx, sd = a.seed;
  boil('fx');
  if (an === 'nod' || an === 'guitar') for (let i = 0; i < 2; i++) { const t = (k * .9 + i * .5) % 1; Hand.write(c, i ? '♫' : '♪', x + a.f * (12 + i * 8) + Math.sin(t * 6) * 3, top - 4 - t * 22, 13, null, { col: an === 'nod' ? VIRED : ACC.lime, alpha: 1 - t, seed: sd + i }); }
  if (an === 'sigh' && k < 1.6) Hand.write(c, 'sigh.', x + a.f * 16, top - 2 - k * 6, 12, null, { col: DIM, alpha: 1 - k / 1.6, seed: sd });
  if ((an === 'flex' || an === 'hair') && k < 1.4) for (let i = 0; i < 3; i++) { const g = i * 2.1 + k * 3, rr = 14 + i * 3, px = x + Math.cos(g) * rr, py = top + 4 + Math.sin(g) * rr * .6, sz = 2 + Math.sin(k * 9 + i) * 1.2; Pen.begin(sd + 400 + i, .2).line(px - sz, py, px + sz, py, 0).line(px, py - sz, px, py + sz, 0); Pen.draw(1, an === 'flex' ? BRADC : ACC.cyan, 1.2, 1 - k / 1.4); }
  if (an === 'embar' || an === 'shrug' || (S && sget(a, 'wet') && Math.floor(RT * .5 + sd) % 3 === 0)) { const dy = (k * 14) % 10; Pen.begin(sd + 410, .2).poly([x - a.f * 8, top + 6 + dy, x - a.f * 10, top + 10 + dy, x - a.f * 8, top + 12 + dy, x - a.f * 6, top + 10 + dy], true); Pen.draw(1, ACC.cyan, 1.1, .8); }
  if (S && sget(a, 'smitten')) { const t = (RT * .7 + sd * .1) % 1; Pen.begin(sd + 420, .3).heart(x + Math.sin(t * 7) * 6, top - 6 - t * 18, 4 + t * 2); Pen.draw(1, ACC.pink, 1.4, 1 - t); }
  if (an === 'stretch' && k > .3 && k < 1.5) Hand.write(c, 'yawn', x + a.f * 14, top - 2, 11, null, { col: DIM, alpha: .8, seed: sd });
}
function cShadow(sd, a) { if (a && (a.faint || a.anim === 'dead')) return; Pen.begin(sd + 5, .4).line(-10, 1.5, 12, 1.2, 0).line(-6, 3, 8, 2.8, 0); Pen.draw(1, DIM, 1.1, .45); }
function cStroke(pts, sd, wob, col, w, al) { Pen.begin(sd, wob).poly(pts); Pen.draw(1, col, w, al); }
function cShape(pts, sd, wob, col, w, al, fill, fillA, gap) { solid(pts, al); if (fill) colorIn(pts, fill, fillA, sd + 500, gap || 2.4); Pen.begin(sd, wob).poly(pts, true); Pen.draw(1, col, w, al); }
// v29: faces that move. brows say most of it; eyes look at whoever is talking, roll, squint, go wide.
const HEADK = 1.25, FACEK = { eye: 1.35, brow: 1.5, white: true }; // v30
let CUP = null; function probeFace(a, x, y) { if (CUP && CUP.a === a) { const m = Pen.c.getTransform(); CUP.x = m.a * x + m.c * y + m.e; CUP.y = m.b * x + m.d * y + m.f; CUP.got = 1; } } // v30: where the face landed, so a close-up can centre on it
function cFaceEyes(a, F, es, er, st, col, al, sd) {
  probeFace(a, (es[0][0] + es[es.length - 1][0]) / 2, es[0][1] + er * .8);
  let E = F.eyes; if (E === 'open' || E === 'lid') E = st === 'brad' ? 'beady' : st === 'kow' ? (F.brows === 'up' || F.brows === 'mad' ? 'open' : 'squint') : E;
  const lx = clamp(a.lookL || 0, -1, 1), ly = clamp(a.lookU || 0, -1, 1);
  let B = F.brows; if (!B || B === 'raise') B = st === 'brad' ? 'low' : st === 'kow' ? 'raise' : st === 'leo' ? 'up' : st === 'jess' ? 'soft' : 'soft';
  er *= FACEK.eye; const bw = (st === 'brad' ? 2.6 : 1.6) * FACEK.brow;
  Pen.begin(sd + 1, .22);
  es.forEach((e, i) => {
    const x = e[0], hw = er * 1.2, inn = i === 0 ? 1 : -1, y = e[1] - er * (B === 'up' ? 2.3 : B === 'low' ? 1.25 : 1.75);
    if (B === 'mad') Pen.line(x - hw * inn, y - er * .55, x + hw * inn, y + er * .55, 0);
    else if (B === 'sad') Pen.line(x - hw * inn, y + er * .5, x + hw * inn, y - er * .55, 0);
    else if (B === 'low') Pen.line(x - hw, y + er * .1 * inn, x + hw, y - er * .1 * inn, 0);
    else if (B === 'raise' && i === es.length - 1) Pen.circ(x, y - er * .6, hw, er * .7, Math.PI * 1.1, Math.PI * 1.9);
    else if (B === 'raise') Pen.line(x - hw, y + er * .2, x + hw, y, 0);
    else Pen.circ(x, y + (B === 'up' ? 0 : er * .35), hw, er * (B === 'up' ? .9 : .6), Math.PI * 1.12, Math.PI * 1.88);
  });
  Pen.draw(1, col, bw, al);
  Pen.begin(sd + 2, .2);
  for (const e of es) {
    const x = e[0], y = e[1], E0 = E; if (F.wink && e === es[es.length - 1]) E = 'shut';
    if (E === 'shut' || E === 'down') Pen.circ(x, y - er * .3, er * 1.05, er * .7, Math.PI * .1, Math.PI * .9);
    else if (E === 'happy') Pen.circ(x, y + er * .5, er * 1.05, er * .8, Math.PI * 1.1, Math.PI * 1.9);
    else if (E === 'x') Pen.line(x - er, y - er, x + er, y + er, 0).line(x - er, y + er, x + er, y - er, 0);
    else if (E === 'squint') Pen.line(x - er, y, x + er, y - er * .12, 0);
    else if (E === 'wide') Pen.circ(x, y, er * 1.3, er * 1.4);
    else if (E === 'lid') Pen.circ(x, y + er * .25, er, er * .85, Math.PI * .02, Math.PI * .98).line(x - er * 1.1, y - er * .15, x + er * 1.1, y - er * .25, 0);
    else if (E !== 'beady') Pen.circ(x, y, er, er * 1.12);
    E = E0;
  }
  if (FACEK.white && !/shut|down|happy|x|squint|beady/.test(E)) for (const e of es) { if (F.wink && e === es[es.length - 1]) continue; const c = Pen.c; c.globalAlpha = al; c.fillStyle = INK; c.beginPath(); c.ellipse(e[0], e[1] + (E === 'lid' ? er * .25 : 0), er * (E === 'wide' ? 1.3 : 1), er * (E === 'wide' ? 1.4 : E === 'lid' ? .85 : 1.12), 0, 0, TAU); c.fill(); c.globalAlpha = 1; } // v30: the whites of the eyes
  Pen.draw(1, col, 1.3, al);
  if (!/shut|down|happy|x|squint/.test(E)) for (const e of es) { if (F.wink && e === es[es.length - 1]) continue;
    const pr = E === 'beady' ? er * .75 : E === 'wide' ? er * .42 : er * .55, k = E === 'beady' ? .25 : E === 'wide' ? .75 : .45;
    fillCirc(e[0] + lx * er * k + (E === 'beady' ? 0 : er * .12), e[1] + ly * er * k + (E === 'lid' ? er * .3 : 0), pr, FACEK.white && E !== 'beady' ? PAPER : col, al);
  }
  if (F.blush) { Pen.begin(sd + 3, .3); for (const e of es) for (let j = 0; j < 3; j++) Pen.line(e[0] - er * .9 + j * er * .7, e[1] + er * 1.6, e[0] - er * .5 + j * er * .7, e[1] + er * 1.1, 0); Pen.draw(1, ACC.pink, 1.1, al * .9); }
}
function cEyes(es, sd, col, al, kind, F) {
  if (F && F.eyes !== 'open' && F.eyes !== 'lid') kind = F.eyes;
  Pen.begin(sd, .2);
  for (const e of es) {
    if (kind === 'shut' || kind === 'down') Pen.circ(e[0], e[1] - .4, 2.2, 1.3, Math.PI * .1, Math.PI * .9);
    else if (kind === 'happy') Pen.circ(e[0], e[1] + 1, 2.2, 1.4, Math.PI * 1.1, Math.PI * 1.9);
    else if (kind === 'x') Pen.line(e[0] - 2, e[1] - 2, e[0] + 2, e[1] + 2, 0).line(e[0] - 2, e[1] + 2, e[0] + 2, e[1] - 2, 0);
    else if (kind === 'wide') Pen.circ(e[0], e[1], 2.6, 2.8);
    else if (kind === 'squint') Pen.line(e[0] - 2, e[1], e[0] + 2, e[1] - .2, 0);
    else if (kind === 'beady') { }
    else Pen.circ(e[0], e[1], 2.1, 2.3);
  }
  Pen.draw(1, col, 1.4, al);
  if (!/shut|down|happy|x/.test(kind || '')) for (const e of es) fillCirc(e[0] + .5, e[1] + .3, kind === 'beady' ? 1.1 : kind === 'wide' ? 1.2 : 1.1, col, al);
}

// ---------- jess: drawn with care ----------
function drawJess2(a) {
  const L = LK2.jess, sd = a.seed, [col, al] = cInk(a, INK), F = faceOf(a), sig = cSig(a), w = .22, r = L.r * HEADK, cy = ACC.cyan;
  const c = cBegin(a); cShadow(sd, a);
  const br = Math.sin(T * 1.9 + sd) * .45, hipY = cHipY(a, L), shY = hipY - L.tor + br, hx = .6, hy = shY - r - 1.6;
  // the hair: a big soft cloud, every curl drawn on purpose
  const ring = []; for (let i = 0; i < 15; i++) { const g = Math.PI * (.5 + i * .118), rr = r * (1.12 + (i % 2) * .1); ring.push([hx + Math.cos(g) * rr - r * .1, hy + Math.sin(g) * rr * 1.02 - r * .05, r * (.46 + (i % 3) * .05)]); }
  ring.push([hx - r * .9, hy + r * 1.3, r * .5], [hx - r * .4, hy + r * 1.6, r * .42], [hx - r * 1.2, hy + r * .7, r * .5]);
  for (const q of ring) solidE(q[0], q[1], q[2], q[2], al);
  Pen.begin(sd + 10, w); for (const q of ring) Pen.circ(q[0], q[1], q[2], q[2], Math.PI * .9, Math.PI * 2.1); Pen.draw(1, col, 1.35, al);
  // legs: flared jeans, hip cocked
  const legs = cLegs(a, L, hipY, 2.4, [[-2.6, hipY, -2.8, hipY + L.leg * .5, -3.4, 0], [2.4, hipY, 5.6, hipY + L.leg * .52, 3, -.4]]);
  for (const g of legs) { const f = [g[4] - 2.4, g[5] - 1, g[4] + 2.6, g[5] - 1, g[4] + 1, g[5] - 6, g[4] - 1, g[5] - 6]; solid(f, al); Pen.begin(sd + 20 + g[0] | 0, w).poly(f, true); Pen.draw(1, col, 1.2, al); }
  cStroke(legs[0], sd + 21, w, col, 2.1, al); cStroke(legs[1], sd + 22, w, col, 2.1, al);
  legs.forEach((g, i) => { const fx = g[4], fy = g[5], b = [fx - 2.4, fy + .3, fx + 6.2, fy + .3, fx + 5.6, fy - 2, fx - 1.6, fy - 2.2]; solid(b, al); Pen.begin(sd + 25 + i, w).poly(b, true); Pen.draw(1, col, 1.4, al); });
  // a fitted tee with a little star, and a long cardigan over it, open
  const tee = [-L.sh + 1, shY + .5, L.sh, shY + .5, L.hip - .5, hipY + 1, -L.hip + .5, hipY + 1]; solid(tee, al);
  Pen.begin(sd + 30, w).star(1.5, shY + 7, 2.2); Pen.draw(1, cy, 1.2, al);
  const cB = [-L.sh - .5, shY, -1, shY + 1, -1.6, hipY + 6, -L.hip - 2.6, hipY + 6.4], cF = [3.4, shY + 1, L.sh + .6, shY, L.hip + 2.6, hipY + 6.4, 4, hipY + 6];
  cShape(cB, sd + 31, w, col, 1.5, al, cy, .5); cShape(cF, sd + 32, w, col, 1.5, al, cy, .5);
  Pen.begin(sd + 33, w).line(-L.hip + .5, hipY + 1, L.hip - .5, hipY + 1, 0); Pen.draw(1, col, 1.2, al);
  if (sig) {
  // arms: back hand on her hip, front hand holding the disposable camera up, about to take a picture of you
  cStroke([-L.sh + .5, shY + 2, -L.sh - 4, shY + L.tor * .5, -L.hip - .5, hipY - 2], sd + 34, w, col, 2, al);
  const hnd = [L.sh + 7, shY + 2];
  cStroke([L.sh - .5, shY + 2, L.sh + 3, shY + L.tor * .45, hnd[0], hnd[1]], sd + 35, w, col, 2, al);
  const cam = [hnd[0] - 2, hnd[1] - 4, hnd[0] + 4.5, hnd[1] - 4, hnd[0] + 4.5, hnd[1] + .5, hnd[0] - 2, hnd[1] + .5]; solid(cam, al);
  Pen.begin(sd + 36, w).poly(cam, true).circ(hnd[0] + 2.6, hnd[1] - 1.8, 1.2); Pen.draw(1, col, 1.2, al); fillPoly([hnd[0] - 1.2, hnd[1] - 3.6, hnd[0] + .4, hnd[1] - 3.6, hnd[0] + .4, hnd[1] - 2.6, hnd[0] - 1.2, hnd[1] - 2.6], cy, al);
  Pen.begin(sd + 37, w).line(hnd[0] - 2, hnd[1] + .3, hnd[0] - 3.5, hnd[1] + 3, 0); Pen.draw(1, col, .9, al); // wrist strap
  }
  else { const A = cArms(a, L, hipY, shY, typeof hx === 'number' ? hx : 0, hy, r); for (const g of A) cStroke(g, sd + 60 + (g[0] | 0), .4, col, 2, al); cHeld(a, A, al); }
  // head: chin up, both eyes, freckles, a real smile
  const HM = cHeadMove(a); c.save(); c.translate(hx, hy + HM[0]); c.rotate(-.07 + HM[1]);
  solidE(0, 0, r * .86, r, al); Pen.begin(sd + 40, w).circ(0, 0, r * .86, r); Pen.draw(1, col, 1.5, al);
  cFaceEyes(a, F, [[r * .05, r * .02], [r * .52, r * .02]], r * .17, 'jess', col, al, sd + 41); // v29
  if (!cMouth(a, F, r * .32, r * .45, 4.2, col, al, 'smile')) { Pen.begin(sd + 43, w).circ(r * .32, r * .38, 2.8, 2.2, Math.PI * .15, Math.PI * .85); Pen.draw(1, col, 1.6, al); }
  for (const q of [[-.2, .4], [-.08, .48], [.72, .4], [.82, .48]]) fillCirc(q[0] * r, q[1] * r, .45, col, al * .8); // freckles
  // front curls and a cyan clip
  const fc = [[-r * .55, -r * .88, r * .34], [-r * .05, -r * 1.02, r * .32], [r * .42, -r * .98, r * .28], [-r * .92, -r * .3, r * .3]];
  for (const q of fc) solidE(q[0], q[1], q[2], q[2], al); Pen.begin(sd + 44, w); for (const q of fc) Pen.circ(q[0], q[1], q[2], q[2], Math.PI * .7, Math.PI * 2.2); Pen.draw(1, col, 1.3, al);
  fillPoly([r * .55, -r * .62, r * .95, -r * .72, r * .98, -r * .58, r * .58, -r * .48], cy, al);
  c.restore();
  c.restore();
  cMarks(a);
}

// ---------- leo: a cartoon, because he's a goof ----------
function drawLeo2(a) {
  const L = LK2.leo, sd = a.seed, [col, al] = cInk(a, INK), F = faceOf(a), sig = cSig(a), w = .45, r = L.r * HEADK, lv = ACC.lime;
  const c = cBegin(a); cShadow(sd, a);
  if (!a.moving) c.translate(0, -Math.abs(Math.sin(T * 5.2)) * 1.2); c.rotate(.08); // he can't stand still
  const hipY = cHipY(a, L), shY = hipY - L.tor, fwd = 3, hx = fwd + 1, hy = shY - r - 4.5;
  // the board, under his back arm, standing on its tail
  if (!a.board) {
  const bd = [-L.sh - 6, shY + 4, -L.sh - 2, shY + 3, -L.sh + 1, hipY + 15, -L.sh - 3, hipY + 16];
  cShape(bd, sd + 9, .3, col, 1.6, al, lv, .55, 2); Pen.begin(sd + 8, .3).circ(-L.sh - 4.5, shY + 7, 1.4).circ(-L.sh - .8, hipY + 12, 1.4); Pen.draw(1, col, 1.2, al);
  }
  // long legs, baggy cargo shorts, enormous shoes, laces untied obviously
  const legs = cLegs(a, L, hipY, 2.3, [[-2.4, hipY, -1.4, hipY + L.leg * .5, -3.4, 0], [2.2, hipY, 5.2, hipY + L.leg * .48, 4, 0]]);
  cStroke(legs[0], sd + 21, w, col, 1.8, al); cStroke(legs[1], sd + 22, w, col, 1.8, al);
  const sh = [-L.hip - 1.5, hipY - 2, L.hip + 2, hipY - 2, L.hip + 3.6, hipY + 13, 1, hipY + 13.5, 0, hipY + 9, -1, hipY + 13.5, -L.hip - 3, hipY + 13];
  cShape(sh, sd + 23, w, col, 1.6, al); Pen.begin(sd + 24, w).rect(L.hip - .5, hipY + 4, 3.4, 3.4); Pen.draw(1, col, 1, al);
  legs.forEach((g, i) => { const fx = g[4], fy = g[5], b = [fx - 3, fy + .4, fx + 9.5, fy + .4, fx + 9, fy - 3.4, fx + 1, fy - 4.4, fx - 2.4, fy - 3]; solid(b, al); Pen.begin(sd + 25 + i, w).poly(b, true).line(fx - 3, fy - .8, fx + 9.3, fy - .8, 0); Pen.draw(1, col, 1.6, al);
    Pen.begin(sd + 27 + i, .5).poly([fx + 3, fy - 3.6, fx - 1, fy - 1.5, fx - 4.5, fy + .4]).poly([fx + 4, fy - 3.6, fx + 2, fy + .6, fx + 4.5, fy + 1.4]); Pen.draw(1, col, .9, al * .8); });
  // a big tee over a striped long sleeve
  const tee = [-L.sh - 2 + fwd, shY, L.sh + 1 + fwd, shY, L.hip + 3.5, hipY + 1, -L.hip - 3.5, hipY + 1];
  cShape(tee, sd + 30, w, col, 1.65, al, lv, .7, 2.6);
  Pen.begin(sd + 31, .4).scribble(1 + fwd * .5, shY + 9, 3, 7); Pen.draw(1, col, 1, al); // a smudged skull he drew himself
  if (sig) {
  // arms: back arm hooked over the board, front arm waving at nothing
  cStroke([-L.sh + 1 + fwd, shY + 2, -L.sh - 3, shY + L.tor * .4, -L.sh - 2, shY + L.tor * .62], sd + 32, w, col, 1.8, al);
  const wv = Math.sin(T * 9) * 2.5;
  cStroke([L.sh - 1 + fwd, shY + 2, L.sh + 6 + fwd, shY - 3, L.sh + 7 + fwd + wv, shY - 12], sd + 33, w, col, 1.8, al);
  Pen.begin(sd + 34, .4); for (let k = 0; k < 4; k++) Pen.line(L.sh + 2 + fwd + k * 1.4, shY + 1 - k * 3.6, L.sh + 3 + fwd + k * 1.4, shY - .6 - k * 3.6, 0); Pen.draw(1, lv, 1.1, al); // stripes on the sleeve
  }
  else { const A = cArms(a, L, hipY, shY, typeof hx === 'number' ? hx : 0, hy, r); for (const g of A) cStroke(g, sd + 60 + (g[0] | 0), .4, col, 2, al); cHeld(a, A, al); }
  // long neck, then the head: beanie, wide eyes, the grin
  cStroke([fwd, shY, hx, hy + r * .9], sd + 35, .3, col, 1.7, al);
  const HM = cHeadMove(a); c.save(); c.translate(hx, hy + HM[0]); c.rotate(.05 + HM[1]);
  solidE(0, 0, r * .9, r, al); Pen.begin(sd + 40, w).circ(0, 0, r * .9, r); Pen.draw(1, col, 1.5, al);
  const tufts = [-r * .95, -r * .1, -r * 1.35, r * .25, -r * .8, r * .15, -r * 1.2, r * .6, -r * .6, r * .35]; Pen.begin(sd + 41, .5).poly(tufts); Pen.draw(1, col, 1.3, al);
  const bn = [-r * 1.02, -r * .2, -r * .9, -r * 1.05, r * .2, -r * 1.42, r * .95, -r * .95, r * 1, -r * .2]; cShape(bn, sd + 42, w, col, 1.6, al);
  Pen.begin(sd + 43, .3).line(-r * 1.02, -r * .38, r * 1, -r * .38, 0).line(-r * 1, -r * .52, r * 1, -r * .52, 0); Pen.draw(1, lv, 2, al);
  fillCirc(r * .1, -r * 1.48, 2.1, INK, al);
  { const F2 = Object.assign({}, F); if (F2.eyes === 'open') F2.eyes = 'wide'; cFaceEyes(a, F2, [[r * .1, r * .12], [r * .62, r * .1]], r * .16, 'leo', col, al, sd + 44); } // v29
  if (!cMouth(a, F, r * .48, r * .5, 5, col, al, 'grin')) {
  Pen.begin(sd + 45, w).line(r * .05, r * .5, r * .9, r * .44, 0).circ(r * .48, r * .48, r * .42, r * .36, 0, Math.PI); Pen.draw(1, col, 1.5, al);
  fillPoly([r * .42, r * .5, r * .58, r * .5, r * .58, r * .66, r * .42, r * .66], col, al); // the gap
  }
  c.restore();
  c.restore();
  cMarks(a);
}

// ---------- brad: drawn badly on purpose ----------
function drawBrad2(a) {
  const L = LK2.brad, sd = a.seed, [col, al] = cInk(a, INK), F = faceOf(a), sig = cSig(a), w = 1.15, r = L.r * HEADK, mu = BRADC;
  const c = cBegin(a); cShadow(sd, a);
  const hipY = cHipY(a, L), shY = hipY - L.tor, hx = 0, hy = shY - r * .75;
  // legs: planted. takes up space
  const legs = cLegs(a, L, hipY, 5, [[-5, hipY, -6.5, hipY + L.leg * .5, -7, 0], [5, hipY, 6.5, hipY + L.leg * .5, 7, 0]]);
  cStroke(legs[0], sd + 21, w, col, 2.6, al); cStroke(legs[1], sd + 22, w, col, 2.6, al);
  legs.forEach((g, i) => { const fx = g[4], fy = g[5], b = [fx - 3.5, fy, fx + 8, fy, fx + 7, fy - 4.6, fx - 2.5, fy - 4.6]; solid(b, al); Pen.begin(sd + 25 + i, w).poly(b, true); Pen.draw(1, col, 2.2, al); });
  // a fridge in a letterman jacket. mustard. the sleeves are white because she ran out of patience
  const tor = [-L.sh - 2, shY + 1, L.sh + 1, shY, L.hip + 2, hipY + 3, -L.hip - 2.5, hipY + 3];
  cShape(tor, sd + 30, w, col, 2.4, al, mu, .55, 2.8);
  Pen.begin(sd + 31, .8).line(-L.hip - 2.3, hipY, L.hip + 1.8, hipY, 0).line(-L.hip - 2.2, hipY + 1.6, L.hip + 1.8, hipY + 1.6, 0); Pen.draw(1, INK, 1.4, al);
  // the B. backwards when he faces left. that's on him.
  const bx = -1, by = shY + 6; Pen.begin(sd + 32, .9).line(bx, by, bx, by + 11, 0).circ(bx + .2, by + 2.7, 3.9, 2.7, -Math.PI / 2, Math.PI / 2).circ(bx + .2, by + 8.2, 4.7, 2.8, -Math.PI / 2, Math.PI / 2); Pen.draw(1, INK, 2, al);
  if (sig) {
  // tiny arms, trying to cross. they don't reach
  cStroke([-L.sh, shY + 3, -L.sh - 2.5, shY + 10, -L.sh + 3, shY + 13], sd + 33, w, col, 3, al);
  cStroke([L.sh - 1, shY + 3, L.sh + 2, shY + 10, L.sh - 3.5, shY + 13], sd + 34, w, col, 3, al);
  solidE(-L.sh + 3.5, shY + 13, 2.6, 2.2, al); solidE(L.sh - 4, shY + 13, 2.6, 2.2, al); Pen.begin(sd + 35, w).circ(-L.sh + 3.5, shY + 13, 2.6, 2.2).circ(L.sh - 4, shY + 13, 2.6, 2.2); Pen.draw(1, col, 1.8, al);
  }
  else { const A = cArms(a, L, hipY, shY, typeof hx === 'number' ? hx : 0, hy, r); A[0] = A[0].map((v, q) => q < 2 ? v : lerp(A[0][q & 1], v, .72)); A[1] = A[1].map((v, q) => q < 2 ? v : lerp(A[1][q & 1], v, .72)); for (const g of A) cStroke(g, sd + 60 + (g[0] | 0), 1.1, col, 3, al); cHeld(a, A, al); }
  // no neck. the head just sits there. a potato.
  const pot = [-r * .95, -r * .3, -r * .7, -r * 1, r * .1, -r * 1.12, r * .85, -r * .82, r * 1.05, -r * .05, r * .8, r * .75, -r * .1, r * .95, -r * .85, r * .6];
  const HM = cHeadMove(a); c.save(); c.translate(hx, hy + HM[0]); c.rotate(HM[1]);
  cShape(pot, sd + 40, w, col, 2.2, al);
  Pen.begin(sd + 41, .6); for (let k = 0; k < 9; k++) Pen.line(-r * .7 + k * r * .18, -r * .95 + Math.abs(k - 4) * .5, -r * .68 + k * r * .18, -r * .78 + Math.abs(k - 4) * .5, 0); Pen.draw(1, col, 1, al * .8); // buzz cut
  cFaceEyes(a, F, [[r * .3, -r * .12], [r * .58, -r * .1]], r * .11, 'brad', col, al, sd + 60); // v29: tiny eyes, close together, under one heavy brow
  if (!cMouth(a, F, r * .45, r * .42, 5, col, al, 'smirk')) { Pen.begin(sd + 42, w).line(r * .1, r * .42, r * .55, r * .45, 0).line(r * .55, r * .45, r * .78, r * .25, 0); Pen.draw(1, col, 2, al); } // the smirk (cMouth draws its own)
  fillCirc(r * .98, r * .32, 3.6, mu, al * .85); Pen.begin(sd + 43, .3).circ(r * .98, r * .32, 3.6, 3.6); Pen.draw(1, INK, 1.2, al); fillCirc(r * .9, r * .18, .8, INK, al); // gum bubble, mid-blow
  c.restore();
  c.restore();
  cMarks(a);
}

// ---------- mrs. kowalski: round, curlers, always watching ----------
function drawKow2(a) {
  const L = LK2.kow, sd = a.seed, [col, al] = cInk(a, INK), F = faceOf(a), sig = cSig(a), w = .4, r = L.r * HEADK, lv = ACC.lav;
  const c = cBegin(a); cShadow(sd, a);
  const br = Math.sin(T * 1.5 + sd) * .5, hipY = cHipY(a, L), shY = hipY - L.tor + br, hx = 1, hy = shY - r * .95;
  const legs = cLegs(a, L, hipY, 3, [[-3, hipY, -3, hipY + L.leg * .5, -3.5, 0], [3, hipY, 3.5, hipY + L.leg * .5, 3.5, 0]]);
  cStroke(legs[0], sd + 21, w, col, 2, al); cStroke(legs[1], sd + 22, w, col, 2, al);
  legs.forEach((g, i) => { solidE(g[4] + 2.5, g[5] - 1.8, 5.2, 2.6, al); Pen.begin(sd + 25 + i, .6).circ(g[4] + 2.5, g[5] - 1.8, 5.2, 2.6).scribble(g[4] + 4, g[5] - 2.6, 2.4, 6); Pen.draw(1, lv, 1.4, al); }); // fuzzy slippers
  // a housecoat to the knees, covered in little flowers
  const hc = [-L.sh, shY + 1, L.sh, shY + 1, L.hip + 4, hipY + L.leg * .55, -L.hip - 4, hipY + L.leg * .55];
  cShape(hc, sd + 30, w, col, 1.7, al);
  Pen.begin(sd + 31, .3); for (let k = 0; k < 9; k++) { const fx = -L.hip + (k % 3) * L.hip * .9 + (k > 2 ? 2 : 0), fy = shY + 6 + Math.floor(k / 3) * 9; Pen.circ(fx, fy, 1.4, 1.4); } Pen.draw(1, lv, 1.1, al);
  for (let k = 0; k < 3; k++) fillCirc(1, shY + 5 + k * 7, .9, col, al);
  if (sig) {
  // arms: one on her hip, one holding the cordless phone. she will call your mother
  cStroke([-L.sh + 1, shY + 2, -L.sh - 4, shY + L.tor * .45, -L.hip + 1, hipY - 3], sd + 33, w, col, 2.2, al);
  const ph = [L.sh + 5, shY - 5];
  cStroke([L.sh - 1, shY + 2, L.sh + 5, shY + L.tor * .3, ph[0], ph[1]], sd + 34, w, col, 2.2, al);
  const pp = [ph[0] - 1.6, ph[1] - 7, ph[0] + 1.6, ph[1] - 7, ph[0] + 1.8, ph[1] + 2, ph[0] - 1.8, ph[1] + 2]; solid(pp, al); Pen.begin(sd + 35, .3).poly(pp, true).line(ph[0] - 1, ph[1] - 7, ph[0] - 1.2, ph[1] - 10, 0); Pen.draw(1, col, 1.3, al);
  }
  else { const A = cArms(a, L, hipY, shY, typeof hx === 'number' ? hx : 0, hy, r); for (const g of A) cStroke(g, sd + 60 + (g[0] | 0), .4, col, 2, al); cHeld(a, A, al); }
  // head: round, glasses on a chain, curlers, a net, the "hm"
  const HM = cHeadMove(a); c.save(); c.translate(hx, hy + HM[0]); c.rotate(HM[1]);
  solidE(0, 0, r, r * .95, al); Pen.begin(sd + 40, w).circ(0, 0, r, r * .95); Pen.draw(1, col, 1.6, al);
  for (let k = 0; k < 5; k++) { const gx = -r * .75 + k * r * .38, gy = -r * .9 + Math.abs(k - 2) * r * .14, cu = [gx - 2, gy - 2.8, gx + 2, gy - 2.8, gx + 2, gy + 1.8, gx - 2, gy + 1.8]; solid(cu, al); fillPoly(cu, lv, .55 * al); Pen.begin(sd + 41 + k, .3).poly(cu, true); Pen.draw(1, col, 1.2, al); }
  Pen.begin(sd + 47, .3).circ(0, -r * .35, r * 1.1, r * .8, Math.PI * 1.05, Math.PI * 1.95); Pen.draw(1, col, .8, al * .6); // the net
  Pen.begin(sd + 48, .25).circ(r * .15, r * .05, 2.5, 2.3).circ(r * .68, r * .05, 2.5, 2.3).line(r * .37, r * .05, r * .44, r * .05, 0).line(-r * .1, r * .1, -r * .6, r * 1.2, 0); Pen.draw(1, col, 1.2, al);
  cFaceEyes(a, F, [[r * .15, r * .05], [r * .68, r * .05]], r * .13, 'kow', col, al, sd + 49); // v29: narrowed and suspicious, until something happens
  if (!cMouth(a, F, r * .45, r * .55, 3.6, col, al, 'flat')) { Pen.begin(sd + 51, .2).circ(r * .45, r * .55, 1.2, 1.1); Pen.draw(1, ACC.pink, 1.6, al); } // pursed. "hm."
  c.restore();
  c.restore();
  cMarks(a);
}

// ---------- mom: a little faded, a little out of date ----------
function drawMom2(a) {
  const L = LK2.mom, sd = a.seed, [col, al] = a.faint ? [DIM, .5] : ['#cfc8bb', .9], F = faceOf(a), sig = cSig(a), w = .35, r = L.r;
  const c = cBegin(a); cShadow(sd, a);
  const br = Math.sin(T * 2.3 + sd) * .5, hipY = cHipY(a, L), shY = hipY - L.tor + br, hx = 1, hy = shY - r - 1.4;
  // slacks, sensible shoes, mid-stride, she is always leaving
  const legs = cLegs(a, L, hipY, 2.2, [[-2, hipY, -3.5, hipY + L.leg * .5, -5, 0], [2, hipY, 4.5, hipY + L.leg * .5, 5.5, 0]]);
  cStroke(legs[0], sd + 21, w, col, 2.2, al); cStroke(legs[1], sd + 22, w, col, 2.2, al);
  legs.forEach((g, i) => { const fx = g[4], fy = g[5], b = [fx - 2, fy, fx + 6, fy, fx + 5, fy - 2.4, fx - 1.5, fy - 2.6]; solid(b, al); Pen.begin(sd + 25 + i, w).poly(b, true); Pen.draw(1, col, 1.4, al); });
  // a work blazer, a lanyard with a badge
  const bz = [-L.sh - 1, shY, L.sh + 1, shY, L.hip + 2, hipY + 3, -L.hip - 2, hipY + 3];
  cShape(bz, sd + 30, w, col, 1.6, al);
  Pen.begin(sd + 31, w).line(-1, shY + .5, 1.5, shY + 9, 0).line(3, shY + .5, 1.5, shY + 9, 0).line(1.5, shY + 9, 1.5, shY + 13, 0); Pen.draw(1, col, 1, al);
  Pen.begin(sd + 32, .2).rect(-.3, shY + 13, 3.6, 4.4); Pen.draw(1, col, 1, al);
  if (sig) {
  // back hand: a travel mug. front hand: the brown paper lunch bag, held out at you
  const mg = [-L.sh - 5, hipY - 7];
  cStroke([-L.sh + 1, shY + 2, -L.sh - 3, shY + L.tor * .5, mg[0], mg[1]], sd + 33, w, col, 2, al);
  const mug = [mg[0] - 2.4, mg[1] - 6, mg[0] + 2, mg[1] - 6, mg[0] + 1.6, mg[1] + 2, mg[0] - 2, mg[1] + 2]; solid(mug, al); Pen.begin(sd + 34, w).poly(mug, true).line(mg[0] - 2.8, mg[1] - 6, mg[0] + 2.4, mg[1] - 6, 0); Pen.draw(1, col, 1.3, al);
  const lb = [L.sh + 12, shY + 6];
  cStroke([L.sh - 1, shY + 2, L.sh + 5, shY + L.tor * .3, lb[0], lb[1]], sd + 35, w, col, 2, al);
  const bag = [lb[0] - 3, lb[1] + 1, lb[0] + 3.5, lb[1] + 1, lb[0] + 4, lb[1] + 10, lb[0] - 3.5, lb[1] + 10]; solid(bag, al); Pen.begin(sd + 36, .3).poly(bag, true).zig(lb[0] - 3, lb[1] - .2, 6.5, 1.2, 1.3); Pen.draw(1, col, 1.3, al);
  }
  else { const A = cArms(a, L, hipY, shY, typeof hx === 'number' ? hx : 0, hy, r); for (const g of A) cStroke(g, sd + 60 + (g[0] | 0), .4, col, 2, al); cHeld(a, A, al); }
  // head: hair tucked behind one ear, glasses pushed up, keys in her teeth
  const HM = cHeadMove(a); c.save(); c.translate(hx, hy + HM[0]); c.rotate(HM[1]);
  const hair = [-r * .2, -r * 1.05, -r * 1.05, -r * .55, -r * 1.12, r * .55, -r * .7, r * 1.02, -r * .3, r * .3, r * .3, -r * .5, r * .9, -r * .7, r * .5, -r * 1.05];
  solid(hair, al); Pen.begin(sd + 40, w).poly(hair, true); Pen.draw(1, col, 1.4, al);
  solidE(r * .08, 0, r * .84, r, al); Pen.begin(sd + 41, w).circ(r * .08, 0, r * .84, r); Pen.draw(1, col, 1.4, al);
  Pen.begin(sd + 42, w).circ(r * .08, -r * .1, r * .9, r * 1.02, Math.PI * 1.05, Math.PI * 1.75).line(-r * .2, -r * .98, r * .7, -r * .55, 0); Pen.draw(1, col, 1.4, al); // a neat part, from 2003
  Pen.begin(sd + 43, .25).circ(r * .1, -r * .78, 2.2, 1.4).circ(r * .62, -r * .78, 2.2, 1.4); Pen.draw(1, col, 1.1, al); // glasses on her head, forgotten
  cEyes([[r * .18, r * .08], [r * .62, r * .08]], sd + 44, col, al, 'beady', F); Pen.begin(sd + 47, .2).line(r * .05, -r * .2, r * .3, -r * .24, 0).line(r * .5, -r * .24, r * .75, -r * .2, 0); Pen.draw(1, col, 1.1, al);
  if (!cMouth(a, F, r * .48, r * .58, 4, col, al, 'flat')) { Pen.begin(sd + 45, .2).line(r * .2, r * .58, r * .78, r * .56, 0); Pen.draw(1, col, 1.4, al); }
  // the keys
  Pen.begin(sd + 46, .2).circ(r * .95, r * .62, 1.8, 1.8).line(r * .55, r * .6, r * 1.05, r * .55, 0).line(r * 1.1, r * .7, r * 1.35, r * 1.1, 0).line(r * 1.2, r * .66, r * 1.55, r * .9, 0); Pen.draw(1, ACC.yel, 1.2, al);
  c.restore();
  c.restore();
  cMarks(a);
}


const CAST2 = { jess: drawJess2, leo: drawLeo2, brad: drawBrad2, kow: drawKow2, mom: drawMom2 };
for (const k in LK2) Object.assign(LOOK[k], { leg: LK2[k].leg, tor: LK2[k].tor, head: LK2[k].r, sh: LK2[k].sh, hip: LK2[k].hip }); // charH and bubbles follow the new bodies
function drawChar2(a) {
  if (a.id === 'vi' && VI_LOOK !== 'old') return drawVi(a); // v19: the tall vi. v43: the older, rounder vi (below) is back, see VI_LOOK
  const L = lookOf(a), s = scaleOf(a), faint = a.faint, col = faint ? DIM : INK, al = faint ? .55 : 1, an = a.anim, sd = a.seed, c = ctx, id = a.id;
  const acc = id === 'jess' ? ACC.cyan : id === 'leo' ? ACC.lime : id === 'brad' ? BRADC : id === 'kow' ? ACC.lav : ACC.pink;
  const F = faceOf(a), wob = id === 'brad' ? 1.05 : id === 'jess' ? .3 : id === 'vi' ? .6 : .45;
  boil(faint ? 'env' : 'char'); const pw = Pen.wmul; Pen.wmul = faint ? 1.1 : CHALKW; // v43: thicker chalk line
  const idle = !a.moving && !an;
  let bob = a.moving ? -Math.abs(Math.sin(a.ph)) * 1.4 : 0;
  if (id === 'leo' && idle) bob = -Math.abs(Math.sin(T * 5.2)) * 1.3; // leo can't stand still
  if (a.running && a.moving) bob *= 1.8;
  c.save(); c.translate(a.x, a.y - a.hop - (a.hy || 0) + bob * s); c.scale(s * a.f, s);
  let lean = id === 'vi' ? .05 : id === 'leo' ? .07 : 0;
  if (a.running && a.moving) lean += .16; lean += .22 * ckOf(a); if (an === 'scold') lean = -.06; if (an === 'noogie') lean = .12;
  if (an === 'laugh') { c.translate(Math.sin(a.animT * 40) * 1.1, 0); lean = -.08; }
  if (an === 'dead') { c.rotate(-Math.PI / 2 * Math.min(1, a.animT * 4)); c.translate(0, -L.sh); }
  if (an === 'startle') lean = -.08;
  c.rotate(lean);
  const br = Math.sin(T * 2.1 + sd) * .5 * (a.sit ? 2.4 : 1), hipY = a.sit ? -2 : -L.leg * (1 - .58 * ckOf(a)), shY = hipY - L.tor + br, r = L.head;
  const fwd = id === 'leo' ? 2.5 : id === 'vi' ? 1.5 : 0; // slouch: shoulders and head forward
  // a scribbled shadow to stand on
  if (!faint && an !== 'dead') { const hh = (a.hy || 0) / s; Pen.begin(sd + 5, .4).line(-10, 1.5 + hh, 12, 1.2 + hh, 0).line(-6, 3 + hh, 8, 2.8 + hh, 0); Pen.draw(1, DIM, 1.1, .45 / (1 + hh * .05)); }
  // ---- legs ----
  let stance = null;
  if (id === 'jess') stance = [[-3, hipY, -3.5, hipY + L.leg * .5, -4, 0], [3, hipY, 6.5, hipY + L.leg * .5, 3, -.5]]; // hip cocked, one knee out
  if (id === 'brad') stance = [[-5, hipY, -6.5, hipY + L.leg * .5, -7, 0], [5, hipY, 6.5, hipY + L.leg * .5, 7, 0]]; // takes up space
  if (id === 'kow') stance = [[-3, hipY, -3, hipY + L.leg * .5, -3.5, 0], [3, hipY, 3.5, hipY + L.leg * .5, 3.5, 0]];
  let legs = legPair(a, L, hipY, id === 'brad' ? 5 : id === 'leo' ? 2.4 : id === 'kow' ? 3 : 2.6, stance);
  if (a.sit) legs = [[-2.5, hipY, 7, hipY - 3, 9, 12], [2.5, hipY, 10, hipY - 2, 12.5, 12]]; // on the curb, feet in the gutter
  else if (ckOf(a) > .5) legs = [[-2.5, hipY, 6, hipY - 4, 1, 0], [2.5, hipY, 9, hipY - 2, 5, 0]];
  else if ((a.hy || 0) > 3) legs = [[-2.5, hipY, 4, hipY + L.leg * .4, -2, -L.leg * .22], [2.5, hipY, 7, hipY + L.leg * .45, 3.5, -L.leg * .12]]; // tucked mid-jump
  Pen.begin(sd * 7 + 1, wob);
  for (const g of legs) { if (id === 'leo') Pen.poly([g[0], g[1], g[2] + 2.5, g[3], g[4], g[5]]); else Pen.poly(g); }
  Pen.draw(1, col, id === 'brad' ? 2.4 : 1.7, al);
  legs.forEach((g, i) => {
    const fx = g[4], fy = g[5];
    if (a.noShoe && i === 1) { Pen.begin(sd + 40, .3).circ(fx + 2, fy - 1, 2.6, 1.6); Pen.draw(1, col, 1.5, al); return; }
    if (id === 'vi') { // chunky checkered shoes, striped socks
      const sh = [fx - 1.5, fy, fx + 6.5, fy, fx + 6, fy - 3, fx - 1, fy - 3.5]; solid(sh, al); Pen.begin(sd + 41 + i, .3).poly(sh, true); Pen.draw(1, col, 1.6, al);
      if (!faint) { fillPoly([fx, fy - 3.2, fx + 2, fy - 3.2, fx + 2, fy - 1.6, fx, fy - 1.6], col, al * .9); fillPoly([fx + 2, fy - 1.6, fx + 4, fy - 1.6, fx + 4, fy, fx + 2, fy], col, al * .9);
        Pen.begin(sd + 43 + i, .25).line(g[4] - 1.8, fy - 5, g[4] + 1.8, fy - 5.5, 0).line(g[4] - 1.6, fy - 7.5, g[4] + 2, fy - 8, 0); Pen.draw(1, ACC.pink, 1.5, al); }
    } else if (id === 'leo') { // big flat shoes, laces untied, obviously
      Pen.begin(sd + 41 + i, .4).poly([fx - 2, fy, fx + 8, fy, fx + 7, fy - 3, fx + 1, fy - 3.5], false); Pen.draw(1, col, 1.8, al);
      Pen.begin(sd + 45 + i, .5).poly([fx + 2, fy - 3, fx - 2, fy - 1, fx - 5, fy + .5]).poly([fx + 3, fy - 3, fx + 1, fy + .5, fx + 3, fy + 1.2]); Pen.draw(1, col, 1, al * .8);
    } else if (id === 'brad') { Pen.begin(sd + 41 + i, 1).poly([fx - 3, fy, fx + 7, fy, fx + 6, fy - 4, fx - 2, fy - 4], true); Pen.draw(1, col, 2.2, al); }
    else if (id === 'kow') { solidE(fx + 2.5, fy - 1.6, 5, 2.4, al); Pen.begin(sd + 41 + i, .5).circ(fx + 2.5, fy - 1.6, 5, 2.4).scribble(fx + 4, fy - 2.5, 2.4, 6); Pen.draw(1, ACC.pink, 1.4, al); } // fuzzy slippers
    else { Pen.begin(sd + 41 + i, .3).line(fx - 1, fy, fx + 6, fy, 0).line(fx + 6, fy, fx + 4.5, fy - 2.5, 0); Pen.draw(1, col, 1.8, al); }
  });
  // ---- torso ----
  const sh = L.sh, hx = fwd + .8, hy = shY - r - (id === 'leo' ? 3 : id === 'brad' ? .5 : 1.5);
  let tor;
  if (id === 'vi') tor = [-sh - 1.5 + fwd, shY, sh + fwd, shY, L.hip + 1.5, hipY + 3, -L.hip - 1.5, hipY + 3]; // a hoodie two sizes too big
  else if (id === 'jess') tor = [-sh + .5, shY, sh + .5, shY + .5, L.hip - 1, hipY - 3, -L.hip + 1, hipY - 3];
  else if (id === 'leo') tor = [-sh + fwd, shY, sh + fwd, shY, L.hip + 1, hipY + 1.5, -L.hip - 1, hipY + 1.5];
  else if (id === 'kow') tor = [-sh, shY + 1, sh, shY + 1, L.hip + 3, hipY + L.leg * (a.sit ? .1 : .55), -L.hip - 3, hipY + L.leg * (a.sit ? .1 : .55)]; // a housecoat to the knees
  else tor = [-sh - 2, shY + 1, sh + 1, shY, L.hip + 2, hipY + 2, -L.hip - 2.5, hipY + 2]; // brad: a fridge in a jacket
  if (id === 'vi') { const hood = ellPts(-3 + fwd, shY + 1, 6, 3.6); solid(hood, al); Pen.begin(sd + 9, wob).poly(hood, true); Pen.draw(1, col, 1.5, al); }
  if (id === 'jess') { // a little skirt
    const sk = [-L.hip, hipY - 3.5, L.hip, hipY - 3.5, L.hip + 3, hipY + 6, -L.hip - 3, hipY + 6]; solid(sk, al);
    if (!faint) { const c2 = Pen.c; c2.save(); pathOf(sk); c2.clip(); Pen.begin(sd + 11, .3).hatch(-14, hipY - 4, 28, 11, 3.2); Pen.draw(1, col, .8, al * .45); c2.restore(); }
    Pen.begin(sd + 12, wob).poly(sk, true); Pen.draw(1, col, 1.5, al);
  }
  solid(tor, al);
  if (!faint) colorIn(tor, id === 'vi' ? INK : acc, id === 'vi' ? .24 : id === 'brad' ? .5 : id === 'kow' ? .3 : .55, sd + 13, id === 'vi' ? 2.2 : 2.6);
  if (id === 'kow' && !faint) { for (let k = 0; k < 3; k++) fillCirc(1, shY + 6 + k * 7, .9, col, al); }
  if (id === 'jess') { const shirt = [-1.4, shY + .5, 2.2, shY + .5, 2.6, hipY - 3, -1.6, hipY - 3]; solid(shirt, al); Pen.begin(sd + 14, .3).line(-1.4, shY + .5, -1.6, hipY - 3, 0).line(2.2, shY + .5, 2.6, hipY - 3, 0); Pen.draw(1, col, 1.2, al); }
  Pen.begin(sd * 7 + 2, wob).poly(tor, true);
  if (id === 'vi') Pen.line(-4, hipY - 4, 5, hipY - 4, 0).line(-4, hipY - 4, -5, hipY + 1, 0).line(5, hipY - 4, 6, hipY + 1, 0);
  if (id === 'leo') Pen.line(-4 + fwd * .5, hipY - 5, 5 + fwd * .5, hipY - 5, 0).circ(fwd - 1.5, shY + 1.5, 5.5, 3, Math.PI * .95, Math.PI * 1.9);
  Pen.draw(1, col, id === 'brad' ? 2.3 : 1.65, al);
  if (id === 'vi' && !faint) { Pen.begin(sd + 15, .3).heart(2.5 + fwd, shY + 7, 3.4); Pen.zig(1.2 + fwd, shY + 5.5, 2.4, 2.5, 1.2); Pen.draw(1, ACC.pink, 1.3, al); } // a broken heart pin
  if (id === 'brad' && !faint) { // a big "B" for brad. it's backwards when he faces left. that's on him.
    const bx = 0, by = shY + 6; Pen.begin(sd + 16, .8).line(bx, by, bx, by + 10, 0).circ(bx + .2, by + 2.5, 3.6, 2.5, -Math.PI / 2, Math.PI / 2).circ(bx + .2, by + 7.5, 4.4, 2.6, -Math.PI / 2, Math.PI / 2); Pen.draw(1, INK, 1.8, al);
    Pen.begin(sd + 17, .6).line(-sh - 1, hipY + .5, sh, hipY, 0); Pen.draw(1, INK, 2.6, al); }
  // ---- arms ----
  const Ls = Object.assign({}, L, { sh: sh + (id === 'brad' ? -1 : 0) });
  let A = armPose(a, Ls, hipY, shY, Ls.sh, hx, hy, r, a.moving ? Math.sin(a.ph) : 0);
  if (id === 'jess' && idle && !a.pose) A[1] = [sh - .5, shY + 2, sh + 6, shY + L.tor * .45, L.hip - .5, hipY - 4]; // hand on hip
  if (id === 'vi' && idle && !a.fid && !a.held && !a.crouch && !a.sit) { A[0] = [-sh + 1, shY + 2, -sh - 1, shY + L.tor * .55, -3, hipY - 2]; A[1] = [sh - 1 + fwd, shY + 2, sh + 1.5, shY + L.tor * .55, 3.5, hipY - 2]; } // hands in the hoodie pocket
  if (ckOf(a) > .5) { A[0] = [-sh + 1, shY + 2, 1, shY + L.tor * .6, 6, hipY - 3]; A[1] = [sh - 1, shY + 2, 6, shY + L.tor * .62, 9, hipY - 2.5]; } // hugging her knees
  if (a.sit && !an) { A[0] = [-sh + 1, shY + 2, -sh, shY + L.tor * .6, 4, hipY - 4]; A[1] = [sh - 1, shY + 2, sh + 3, shY + L.tor * .6, 9, hipY - 3.5]; }
  if (id === 'brad') A = A.map(g => [g[0], g[1], lerp(g[0], g[2], .75), lerp(g[1], g[3], .75), lerp(g[0], g[4], .7), lerp(g[1], g[5], .7)]); // tiny arms
  for (const g of A) {
    Pen.begin(sd * 7 + 3 + g[0] | 0, wob);
    if (id === 'leo') Pen.poly([g[0], g[1], g[2] + 1.5, g[3] + 1, g[4], g[5]]); else Pen.poly(g);
    Pen.draw(1, col, id === 'vi' ? 2.3 : id === 'brad' ? 2.6 : 1.65, al);
    if (id === 'vi') { Pen.begin(sd + 60 + g[0] | 0, .3).circ(g[4], g[5], 1.9, 1.5); Pen.draw(1, col, 1.4, al); } // sleeves over her hands
    else if (id === 'leo') { solidE(g[4], g[5], 2.3, 2.1, al); Pen.begin(sd + 61 + g[0] | 0, .4).circ(g[4], g[5], 2.3, 2.1); Pen.draw(1, col, 1.5, al); }
    else if (id === 'brad') { solidE(g[4], g[5], 2.6, 2.2, al); Pen.begin(sd + 62 + g[0] | 0, .9).circ(g[4], g[5], 2.6, 2.2); Pen.draw(1, col, 1.9, al); }
    else { Pen.begin(sd + 63 + g[0] | 0, .3).circ(g[4], g[5], 1.5); Pen.draw(1, col, 1.3, al); }
  }
  if (a.held && a.held !== 'bod') drawItem(a.held, A[1][4] + 2, A[1][5] - 1, al);
  if (an === 'comb') { const hx2 = A[1][4], hy2 = A[1][5]; Pen.begin(sd + 70, .2).line(hx2 - 1, hy2 - 4, hx2 + 6, hy2 - 6, 0); for (let k = 0; k < 4; k++) Pen.line(hx2 + k * 1.8, hy2 - 4.6 - k * .5, hx2 + k * 1.8 + .4, hy2 - 2.6 - k * .5, 0); Pen.draw(1, col, 1.1, al); }
  if (an === 'phone' || an === 'photo') { const hx2 = A[1][4], hy2 = A[1][5]; solid([hx2 - 2, hy2 - 7, hx2 + 2, hy2 - 7, hx2 + 2, hy2 + 1, hx2 - 2, hy2 + 1], al); Pen.begin(sd + 71, .2).rect(hx2 - 2, hy2 - 7, 4, 8); Pen.draw(1, col, 1.1, al); fillPoly([hx2 - 1.2, hy2 - 6, hx2 + 1.2, hy2 - 6, hx2 + 1.2, hy2 - 2, hx2 - 1.2, hy2 - 2], ACC.cyan, .7 * al); }
  // ---- head ----
  let hdx = 0, hdy = 0, rot = 0;
  if (a.sit && a.id !== 'leo') { hdy = Math.sin(T * 4.6 + sd) * .6; } // out of breath
  if (id === 'vi' && a.headphones && idle) { const q = VIBOB[(S && S.track) || 0], b = Math.abs(Math.sin(T * q[0])); hdy = b * q[1]; rot = q[3] ? Math.sin(T * q[0]) * q[2] : b * q[2]; } // nodding along to whatever's in her headphones
  if (id === 'jess' && idle) rot = -.08; // chin up
  if (an === 'laugh') rot = -.3; if (an === 'startle') hdy = -1.5;
  if (an === 'embar') { rot = .15; hdy = 1; }
  if (id === 'brad' && (an === 'o' || an === 'annoyed')) rot = Math.sin(a.animT * 20) * .04;
  if (id === 'leo' && (L.tor)) { Pen.begin(sd + 8, .3).line(fwd, shY, hx + 1, hy + r * .9, 0); Pen.draw(1, col, 1.6, al); } // his long neck
  if (id === 'brad') { const nk = [-4.5, shY + 1, 4.5, shY + 1, 5.5, hy + r * .6, -5, hy + r * .6]; solid(nk, al); Pen.begin(sd + 7, .9).line(-4.5, shY + 1, -5, hy + r * .6, 0).line(4.5, shY + 1, 5.5, hy + r * .6, 0); Pen.draw(1, col, 2, al); }
  c.save(); c.translate(hx + hdx, hy + hdy); c.rotate(rot);
  HEADS[id](a, r, col, al, F, sd, faint);
  c.restore();
  c.restore();
  Pen.wmul = pw;
  // little things around them (not mirrored)
  const top0 = a.y - a.hop - charH(a);
  if (!faint && a.born && !an) {
    if (false && id === 'vi' && a.headphones && !a.moving && (T % 6) < 2.2) { boil('fx'); // v18: no floating notes. she isn't that girl.
 const k = (T % 6) / 2.2; Hand.write(c, '♪', a.x + (10 + k * 6) * s * a.f, top0 + 8 - k * 14, 13 * s, null, { col: ACC.pink, alpha: Math.sin(k * Math.PI) * .7, seed: 3 }); }
    if (id === 'jess' && ((T + 1.3) % 4.5) < 1) { boil('fx'); const k = ((T + 1.3) % 4.5), q = Math.sin(k * Math.PI), x = a.x + 12 * s * a.f, y = top0 + 4; Pen.begin(sd + 95, .2).line(x - 3 * q, y, x + 3 * q, y, 0).line(x, y - 3 * q, x, y + 3 * q, 0); Pen.draw(1, ACC.yel, 1.3, q); } // vi drew her a sparkle
  }
  if (an === 'laugh' && !faint) { boil('fx'); Hand.write(c, 'ha', a.x + 14 * s, top0 + 6 - (a.animT * 8 % 8), 14 * s, null, { col: DIM, seed: sd + Math.floor(a.animT * 3) }); }
  if (an === 'startle' && !faint) { boil('fx'); Hand.write(c, '!', a.x + 6 * a.f, top0 - 4, 26, null, { face: FACE.scrawl, seed: sd }); }
  if (an === 'annoyed' && !faint) { boil('fx'); Pen.begin(sd + 92, 1).scribble(a.x, top0 - 6, 7, 10); Pen.draw(1, DIM, 1.4); }
  if (a.running && a.moving && !faint) { boil('fx'); const h = charH(a), bx = a.x - a.f * 14 * s; Pen.begin(sd + 93, .6); for (let k = 0; k < 3; k++) { const y = a.y - (a.hy || 0) - h * (.3 + k * .2), l = 8 + (k % 2) * 6; Pen.line(bx - a.f * 2, y, bx - a.f * (2 + l), y + .5, 0); } Pen.draw(1, INK, 1.2, .55); } // speed lines
}
// mouths and eyes, shared
function mouth(F, x, y, w, col, al) {
  const m = F.talk === 'wide' ? (F.mouth === 'frown' ? 'frown' : 'grin') : F.talk ? F.talk : F.mouth;
  if (m === 'open') { solidE(x, y + .6, w * .5, w * .38, al); Pen.circ(x, y + .6, w * .5, w * .38); }
  else if (m === 'o') { solidE(x, y, w * .26, w * .3, al); Pen.circ(x, y, w * .26, w * .3); }
  else if (m === 'smile') Pen.circ(x, y - w * .3, w * .55, w * .45, Math.PI * .2, Math.PI * .8);
  else if (m === 'grin') { Pen.line(x - w * .6, y - .5, x + w * .6, y - 1, 0).circ(x, y - .8, w * .6, w * .55, 0, Math.PI); }
  else if (m === 'frown') Pen.circ(x, y + w * .35, w * .5, w * .35, Math.PI * 1.2, Math.PI * 1.8);
  else if (m === 'smirk') Pen.line(x - w * .45, y, x + w * .2, y + .2, 0).line(x + w * .2, y + .2, x + w * .55, y - w * .3, 0);
  else Pen.line(x - w * .4, y, x + w * .4, y - .3, 0);
}
function brows(F, eyes, dy, col, al, w) {
  if (!F.brows) return;
  Pen.begin(331, .25);
  eyes.forEach((e, i) => {
    const x = e[0], y = e[1] - dy;
    if (F.brows === 'up') Pen.circ(x, y, 2.2, 1.2, Math.PI * 1.15, Math.PI * 1.85);
    else if (F.brows === 'mad') Pen.line(x - 2.2, y - 1.2, x + 2.2, y + .6, 0);
    else if (F.brows === 'sad') Pen.line(x - 2.2, y + .6, x + 2.2, y - 1.2, 0);
    else if (F.brows === 'raise') { if (i === eyes.length - 1) Pen.circ(x, y - 1.3, 2.2, 1.3, Math.PI * 1.1, Math.PI * 1.9); else Pen.line(x - 2, y, x + 2, y - .3, 0); }
  });
  Pen.draw(1, col, w || 1.7, al);
}
const HEADS = {
  vi(a, r, col, al, F, sd, faint) {
    const k = r / 10.5, c = ctx;
    // long straight hair behind, black as her soul (her words)
    const back = [-r * .2, -r * 1.05, -r * 1.05, -r * .55, -r * 1.2, r * .4, -r * 1.05, r * 1.45, -r * .3, r * 1.25, -r * .45, r * .3];
    solid(back, al); if (!faint) { c.save(); pathOf(back); c.clip(); Pen.begin(sd + 120, .3).hatch(-r * 1.4, -r * 1.2, r * 1.4, r * 2.8, 2.1); Pen.draw(1, col, 1, al * .8); c.restore(); }
    Pen.begin(sd + 121, .5).poly(back, true); Pen.draw(1, col, 1.4, al);
    solidE(0, 0, r, r, al); Pen.begin(sd + 103, .5).circ(0, 0, r); Pen.draw(1, col, 1.5, al);
    // headphones on her ears
    if (a.headphones) { Pen.begin(sd + 80, .3).circ(-r * .2, -r * .15, r * 1.08, r * 1.12, Math.PI * 1.05, Math.PI * 1.98); Pen.draw(1, col, 1.9, al); const cup = [-r * .55, -r * .25, -r * .1, -r * .25, -r * .1, r * .45, -r * .55, r * .45]; solid(cup, al); Pen.begin(sd + 81, .3).poly(cup, true); Pen.draw(1, col, 1.7, al); if (!faint) { Pen.begin(sd + 82, .2).line(-r * .45, r * .05, -r * .2, r * .05, 0); Pen.draw(1, ACC.pink, 1.6, al); } }
    // one eye. way too much eyeliner.
    const e = [r * .22, r * .02];
    Pen.begin(sd + 104 + (F.eyes === 'shut' ? 1 : 0), .25);
    if (F.eyes === 'happy') Pen.circ(e[0], e[1] + 1, 2.4, 1.6, Math.PI * 1.1, Math.PI * 1.9);
    else if (F.eyes === 'shut' || F.eyes === 'down') Pen.circ(e[0], e[1] - .6, 2.6, 1.8, Math.PI * .1, Math.PI * .9);
    else if (F.eyes === 'x') Pen.line(e[0] - 2, e[1] - 2, e[0] + 2, e[1] + 2, 0).line(e[0] - 2, e[1] + 2, e[0] + 2, e[1] - 2, 0);
    else { const big = (F.eyes === 'wide' ? 1.2 : 1) * (VI_LOOK === 'old' ? 1.15 : 1); Pen.circ(e[0], e[1], 4 * big, 3.3 * big); } // v43: a touch bigger, so it reads on a phone
    Pen.line(e[0] + 3.4, e[1] - 1, e[0] + 7, e[1] - 3.6, 0).line(e[0] + 3.6, e[1] - .2, e[0] + 6.4, e[1] - 1.8, 0); // the wing, done twice
    Pen.draw(1, col, 1.9, al);
    if (F.eyes === 'open' || F.eyes === 'lid' || F.eyes === 'wide') {
      fillCirc(e[0] + .8, e[1] + .6, F.eyes === 'wide' ? 1.1 : 1.25, col, al);
      if (F.eyes === 'lid') { Pen.begin(sd + 106, .2).line(e[0] - 3.8, e[1] - 1.1, e[0] + 3.8, e[1] - 1.3, 0); Pen.draw(1, col, 1.9, al); } // half-lidded. bored. always.
      Pen.begin(sd + 107, .3).line(e[0] - 2, e[1] + 4.4, e[0] + 2.6, e[1] + 4.1, 0); Pen.draw(1, col, 1.2, al * .45); // smudge
    }
    brows(F, [[e[0], e[1] - 1]], 3.2, col, al);
    Pen.begin(sd + 108, .3); mouth(F, r * .5, r * .58, 4.4, col, al); Pen.draw(1, col, 2.1, al);
    if (F.blush) { Pen.begin(sd + 109, .3).line(r * .35, r * .25, r * .55, r * .18, 0).line(r * .5, r * .3, r * .7, r * .23, 0); Pen.draw(1, ACC.pink, 1.3, al); }
    // the fringe, over the other eye, obviously
    const P = [-11, 8, -12, -2, -9, -9, -2, -12.5, 6, -11.2, 10.5, -5, 11.5, 4, 9, 3.5, 7, 1, 5, -2, 2, -4.5, -1.5, -4, -4.5, 1, -7, 9], hp = P.map(v => v * k);
    solid(hp, al); if (!faint) { c.save(); pathOf(hp); c.clip(); Pen.begin(sd + 110, .35).hatch(-r * 1.3, -r * 1.3, r * 2.6, r * 2.4, 2.2); Pen.draw(1, col, 1, al * .9); c.restore(); }
    Pen.begin(sd + 111, .45).poly(hp, true); Pen.draw(1, col, 1.45, al);
    if (!faint && VI_LOOK === 'old' && F.eyes !== 'shut' && F.eyes !== 'down' && F.eyes !== 'x') { // v43: the other eye, just showing through the fringe
      const e2 = [-r * .3, r * .08]; solidE(e2[0], e2[1], 4, 3.2, al); Pen.begin(sd + 113, .25).circ(e2[0], e2[1], 3.3, 2.7); Pen.draw(1, col, 1.6, al * .85); fillCirc(e2[0] + .7, e2[1] + .5, 1.1, col, al); }
    Pen.begin(sd + 112, .3).star(-r * .45, -r * .68, 2.7); Pen.draw(1, ACC.pink, 1.6, al);
  },
  jess(a, r, col, al, F, sd, faint) {
    // big curls, drawn one by one, carefully
    const curls = [];
    for (let i = 0; i < 12; i++) { const g = Math.PI * (.55 + i * .115), rr = r * (1.05 + (i % 2) * .12); curls.push([Math.cos(g) * rr, Math.sin(g) * rr - r * .05, r * (.4 + (i % 3) * .05)]); }
    for (const q of curls) solidE(q[0], q[1], q[2], q[2], al);
    Pen.begin(sd + 100, .25); for (const q of curls) Pen.circ(q[0], q[1], q[2], q[2] * .95, 0, TAU + .3); Pen.draw(1, col, 1.4, al);
    solidE(0, 0, r, r, al); Pen.begin(sd + 103, .25).circ(0, 0, r); Pen.draw(1, col, 1.5, al);
    // hoops
    const sw = Math.sin(T * 2.4 + 1) * .12;
    Pen.begin(sd + 130, .2).circ(-r * .32 + Math.sin(sw) * 1.5, r * .55, 2.1, 2.6); Pen.draw(1, ACC.yel, 1.4, al);
    const eyes = [[r * .02, -r * .04], [r * .6, -r * .06]];
    Pen.begin(sd + 104 + (F.eyes === 'shut' ? 1 : 0), .2);
    for (const e of eyes) {
      if (F.eyes === 'happy') Pen.circ(e[0], e[1] + 1, 1.9, 1.4, Math.PI * 1.1, Math.PI * 1.9);
      else if (F.eyes === 'shut' || F.eyes === 'down') Pen.circ(e[0], e[1] - .3, 2, 1.3, Math.PI * .1, Math.PI * .9);
      else if (F.eyes === 'x') Pen.line(e[0] - 1.6, e[1] - 1.6, e[0] + 1.6, e[1] + 1.6, 0).line(e[0] - 1.6, e[1] + 1.6, e[0] + 1.6, e[1] - 1.6, 0);
      else Pen.circ(e[0], e[1], 2.7, F.eyes === 'wide' ? 2.8 : 2.3);
      Pen.line(e[0] + 2.2, e[1] - 1.2, e[0] + 3.6, e[1] - 2.6, 0).line(e[0] + 1.2, e[1] - 1.9, e[0] + 1.9, e[1] - 3.5, 0); // lashes
    }
    Pen.draw(1, col, 1.25, al);
    if (F.eyes === 'open' || F.eyes === 'wide') for (const e of eyes) fillCirc(e[0] + .5, e[1] + .3, 1.05, col, al);
    brows(F, eyes, 3.6, col, al, 1.6);
    Pen.begin(sd + 108, .2); mouth(F, r * .42, r * .55, 4, col, al); Pen.draw(1, F.talk || F.mouth === 'o' ? col : ACC.pink, 2.2, al); // lip gloss. of course.
    if (!faint) { fillCirc(r * .72, r * .2, .5, col, al * .7); fillCirc(r * .85, r * .3, .5, col, al * .7); fillCirc(r * .66, r * .34, .5, col, al * .7); } // freckles
    if (F.blush) { Pen.begin(sd + 109, .3).line(r * .4, r * .25, r * .6, r * .18, 0).line(r * .55, r * .3, r * .75, r * .23, 0); Pen.draw(1, ACC.pink, 1.3, al); }
    // a few curls over her forehead
    const fr = [[-r * .45, -r * .9, r * .36], [r * .05, -r * 1.02, r * .34], [r * .55, -r * .82, r * .3]];
    for (const q of fr) solidE(q[0], q[1], q[2], q[2], al);
    Pen.begin(sd + 131, .25); for (const q of fr) Pen.circ(q[0], q[1], q[2], q[2], 0, TAU + .3); Pen.draw(1, col, 1.4, al);
  },
  leo(a, r, col, al, F, sd, faint) {
    // ears that stick out
    solidE(-r * .85, r * .15, r * .32, r * .4, al); Pen.begin(sd + 140, .4).circ(-r * .85, r * .15, r * .32, r * .4); Pen.draw(1, col, 1.5, al);
    solidE(0, 0, r, r * 1.04, al); Pen.begin(sd + 103, .45).circ(0, 0, r, r * 1.04); Pen.draw(1, col, 1.6, al);
    // big eyes that never look at the same thing
    const look = (hash(Math.floor(T / 2.3) + sd) % 5) / 4 - .5, eyes = [[r * .05, r * .1], [r * .62, r * .08]];
    Pen.begin(sd + 104 + (F.eyes === 'shut' ? 1 : 0), .3);
    for (const e of eyes) {
      if (F.eyes === 'happy') Pen.circ(e[0], e[1] + 1, 2.6, 2, Math.PI * 1.1, Math.PI * 1.9);
      else if (F.eyes === 'shut' || F.eyes === 'down') Pen.line(e[0] - 2.6, e[1] + .5, e[0] + 2.6, e[1] + .5, 0);
      else if (F.eyes === 'x') Pen.line(e[0] - 2, e[1] - 2, e[0] + 2, e[1] + 2, 0).line(e[0] - 2, e[1] + 2, e[0] + 2, e[1] - 2, 0);
      else { solidE(e[0], e[1], 3.4, 3.8, al); Pen.circ(e[0], e[1], 3.4, 3.8); }
    }
    Pen.draw(1, col, 1.4, al);
    if (F.eyes === 'open' || F.eyes === 'wide') for (const e of eyes) fillCirc(e[0] + look * 2.4, e[1] + .6, 1.2, col, al);
    brows(F, eyes, 4.6, col, al, 1.8);
    Pen.begin(sd + 141, .3).circ(r * .9, r * .4, 2.2, 1.9, -Math.PI * .6, Math.PI * .7); Pen.draw(1, col, 1.9, al); // a big nose
    Pen.begin(sd + 108, .3); mouth(F, r * .38, r * .72, 6.5, col, al); Pen.draw(1, col, 2.2, al);
    if (F.mouth === 'grin' && !F.talk) { Pen.begin(sd + 142, .2).rect(r * .3, r * .7, 1.6, 1.8); Pen.draw(1, col, 1, al); } // one big tooth
    if (F.blush) { Pen.begin(sd + 109, .3).line(r * .4, r * .32, r * .6, r * .25, 0).line(r * .55, r * .36, r * .75, r * .3, 0); Pen.draw(1, ACC.pink, 1.3, al); }
    // the beanie, with a pompom
    const BB = -r * .3, dome = [-r * 1.08, BB]; for (let i = 0; i <= 10; i++) { const g = Math.PI * (1 + i / 10); dome.push(Math.cos(g) * r * 1.08, BB + Math.sin(g) * r * 1.05); }
    const pp = Math.sin(T * 5.2) * .6;
    solidE(-r * .1, -r * 1.42 + pp, r * .34, r * .32, al); Pen.begin(sd + 143, .5).scribble(-r * .1, -r * 1.42 + pp, r * .3, 10).circ(-r * .1, -r * 1.42 + pp, r * .34, r * .32); Pen.draw(1, col, 1.2, al);
    solid(dome, al); if (!faint) colorIn(dome, ACC.lime, .35, sd + 144, 2.4, -.2);
    Pen.begin(sd + 112, .45).poly(dome, false).line(-r * 1.12, BB, r * 1.12, BB, 0); Pen.draw(1, col, 1.6, al);
    Pen.begin(sd + 113, .3).line(-r * 1.04, BB - r * .32, r * 1.04, BB - r * .32, 0); Pen.draw(1, ACC.lime, 2.2, al);
    Pen.begin(sd + 114, .3).line(-r * .95, BB, -r * 1.12, BB + r * .5, 0).line(-r * .78, BB, -r * .9, BB + r * .55, 0).line(r * .9, BB, r * 1.05, BB + r * .35, 0); Pen.draw(1, col, 1.4, al);
  },
  kow(a, r, col, al, F, sd, faint) {
    solidE(0, 0, r, r * 1.02, al); Pen.begin(sd + 103, .4).circ(0, 0, r, r * 1.02); Pen.draw(1, col, 1.5, al);
    // hair set in curlers under a net
    const top = []; for (let i = 0; i <= 8; i++) { const g = Math.PI * (1.02 + i * .12); top.push(Math.cos(g) * r * 1.08, Math.sin(g) * r * 1.08 - r * .05); } solid(top.concat([r * .9, -r * .2, -r * .95, -r * .1]), al);
    Pen.begin(sd + 160, .3); for (let i = 0; i < 5; i++) { const g = Math.PI * (1.1 + i * .2); Pen.circ(Math.cos(g) * r * .95, Math.sin(g) * r * .95 - r * .1, r * .28, r * .24); } Pen.draw(1, ACC.lav, 1.4, al);
    if (!faint) { Pen.begin(sd + 161, .3).hatch(-r, -r * 1.2, r * 2, r * .7, 3); Pen.draw(1, col, .7, al * .45); }
    // cat-eye glasses
    const eyes = [[r * .05, -r * .02], [r * .6, -r * .04]];
    Pen.begin(sd + 162, .2); for (const e of eyes) Pen.poly([e[0] - 3, e[1] + 1.6, e[0] - 3, e[1] - 1.5, e[0] + 3.4, e[1] - 3.4, e[0] + 3, e[1] + 2, e[0] - 3, e[1] + 1.6], true); Pen.line(eyes[0][0] + 3, eyes[0][1] - 1, eyes[1][0] - 3, eyes[1][1] - 1, 0); Pen.draw(1, col, 1.3, al);
    if (F.eyes !== 'shut' && F.eyes !== 'happy') for (const e of eyes) fillCirc(e[0] + .5, e[1], 1.05, col, al); else { Pen.begin(sd + 163, .2); for (const e of eyes) Pen.line(e[0] - 1.5, e[1], e[0] + 1.5, e[1], 0); Pen.draw(1, col, 1.1, al); }
    brows(F, eyes, 4.4, col, al, 1.5);
    Pen.begin(sd + 164, .3).circ(r * .88, r * .3, 1.8, 1.6, -Math.PI * .6, Math.PI * .7); Pen.draw(1, col, 1.4, al);
    Pen.begin(sd + 108, .2); mouth(F, r * .42, r * .62, 3.6, col, al); Pen.draw(1, ACC.pink, 1.9, al); // lipstick, pressed into a line
  },
  brad(a, r, col, al, F, sd, faint) {
    // a lumpy potato with a chin. vi did not try her best here.
    const R = [1, 1.1, .9, 1.14, .94, 1.06, .86, 1.12, .97, 1.04], p = [];
    for (let i = 0; i < R.length; i++) { const g = Math.PI * (1.05 + i * .11); p.push(Math.cos(g) * r * R[i], Math.sin(g) * r * R[i] * .95); }
    p.push(r * 1.02, r * .1, r * 1.05, r * .75, r * .78, r * 1.18, r * .05, r * 1.12, -r * .5, r * .75, -r * .95, r * .3);
    solid(p, al); Pen.begin(sd + 150, 1.1).poly(p, true); Pen.draw(1, col, 2.1, al);
    if (S && S.bradFlat) { Pen.begin(sd + 151, .6).line(-r * .5, -r * .85, -r * 1.05, r * .1, 0).line(-r * .1, -r * .98, -r * .55, r * .2, 0).line(r * .3, -r * .95, r * .1, -r * .2, 0).line(r * .6, -r * .8, r * .7, -r * .3, 0); Pen.draw(1, col, 1.8, al); } // flat. wet. ruined.
    else { Pen.begin(sd + 151, .7).line(-r * .2, -r * .85, -r * .35, -r * 1.35, 0).line(r * .1, -r * .95, r * .05, -r * 1.45, 0).line(r * .4, -r * .9, r * .55, -r * 1.35, 0).line(-r * .5, -r * .7, -r * .75, -r * 1.1, 0); Pen.draw(1, col, 1.8, al); } // gelled spikes
    // tiny eyes, too close together
    const eyes = [[r * .3, -r * .12], [r * .5, -r * .12]];
    if (F.eyes === 'shut' || F.eyes === 'happy' || F.eyes === 'down') { Pen.begin(sd + 152, .4); for (const e of eyes) Pen.line(e[0] - 1, e[1], e[0] + 1, e[1], 0); Pen.draw(1, col, 1.3, al); }
    else if (F.eyes === 'x') { Pen.begin(sd + 152, .4); for (const e of eyes) Pen.line(e[0] - 1, e[1] - 1, e[0] + 1, e[1] + 1, 0); Pen.draw(1, col, 1.3, al); }
    else for (const e of eyes) fillCirc(e[0], e[1], F.eyes === 'wide' || F.brows === 'up' ? 1.9 : 1.4, col, al);
    // one eyebrow for both eyes
    const by = F.brows === 'up' ? -r * .55 : F.brows === 'mad' ? -r * .3 : -r * .4;
    Pen.begin(sd + 153, .7).zig(r * .12, by - .8, r * .55, 1.6, 2); Pen.draw(1, col, 2.9, al);
    fillCirc(r * .62, r * .15, .9, col, al); // nose
    Pen.begin(sd + 108, .8); mouth(F, r * .5, r * .6, 5.5, col, al); Pen.draw(1, col, 2.4, al);
    if (!faint) for (let i = 0; i < 7; i++) fillCirc(r * (.2 + (i * 37 % 10) / 15), r * (.82 + (i * 53 % 7) / 25), .45, col, al * .6); // stubble. he's sixteen.
  }
};
