'use strict';
// the street layout and its props: gaps, kowalski's yard, princess the dog, gnome, puddles, the bus
// v17: the street is stretched by cutting quiet gaps into it. GAPS = [old x where the gap opens, how wide]. SX(old x) gives the new x.
// everything left of 700 is where it always was. new scenery and new triggers further down are written in NEW coordinates.
const GAPS = [[700, 320], [1185, 260], [1300, 280], [1480, 300], [1760, 260], [1900, 300], [2300, 200]];
const SX = x => { let d = 0; for (const [c, g] of GAPS) if (x >= c) d += g; return x + d; };
function itemL(x0, x1, draw, cover) { const dx = SX(x0) - x0; return item(x0 + dx, x1 + dx, (p, c, a) => { ctx.save(); ctx.translate(dx, 0); draw(p, c, a); ctx.restore(); }, cover); } // an item drawn with old literal coordinates, moved whole
const BRADX = SX(2050), SIGN = SX(2092), STOPV = SX(2092) - 58, BRADH = SX(2092) + 50, SCHOOL = SX(2620), SCHOOLDOOR = SX(2725), WIND = 15, PUD = [SX(1200), SX(1262)], WIN = [SX(796), 346, 60, 50], BIRDS = [440, 300, 100, 50];
// mrs. kowalski's side of the street: her door, her mailbox, her yard (laundry line, princess), her gnome. then the long stretch, with a hedge to hide behind.
const KDOOR = SX(768), KWIN = SX(826), MBX = SX(905), YARD = [SX(930), SX(1150)], LINEY = 418, GNOMEX = SX(1172), HEDGE = [SX(1560), SX(1700)], BENCH = [SIGN - 36, SIGN + 42];
const COVERS = [[MBX - 14, MBX + 14, 'mailbox'], [YARD[0], YARD[1], 'fence'], [HEDGE[0], HEDGE[1], 'hedge'], [BENCH[0], BENCH[1], 'bench']];
const inYard = x => x > YARD[0] + 8 && x < YARD[1] - 8;
// a bush the way a kid draws one: one lumpy cloud, flat on the bottom, a few curls inside
function blobPts(cx, cy, r, n, seed) {
  const p = [], rr = mulberry32(seed), amp = []; for (let i = 0; i < n; i++) amp.push(.7 + rr() * .6);
  for (let j = 0; j < 72; j++) { const t = j / 72 * TAU, u = j / 72 * n, b = Math.floor(u) % n, f = u % 1, sc = 1 + .17 * Math.sin(f * Math.PI) * amp[b]; p.push(cx + Math.cos(t) * r * 1.15 * sc, Math.min(cy + Math.sin(t) * r * .85 * sc, cy + r * .78)); }
  return p;
}
function scribTree(x, y, r, seed) { Pen.begin(seed, .9).poly(blobPts(x, y, r, 7, seed), true); for (let i = 0; i < 3; i++) { const g = seed * .7 + i * 2.1; Pen.circ(x + Math.cos(g) * r * .45, y + Math.sin(g) * r * .3, r * .18, r * .13, 0, Math.PI * 1.4); } }
function lab2(s, x, y, al) { boil('text'); Hand.write(ctx, s, x, y, 15, null, { col: DIM, seed: strHash(s), wob: .8, alpha: al == null ? 1 : al }); }
function buildStreet() {
  const P = (seed, w) => Pen.begin(seed, w);
  item(10, 150, (p, c, a) => { if (a === 1) fillPoly([18, 384, 138, 384, 138, 500, 18, 500], PAPER); P(4003, 1).rect(18, 384, 120, 116).poly([8, 386, 78, 322, 148, 386]).rect(90, 442, 28, 58).rect(30, 404, 36, 30).line(48, 404, 48, 434, 0); Pen.draw(p, c, 1.8, a); });
  item(280, 380, (p, c, a) => { P(4004, .8).line(330, 500, 328, 412, 0).line(338, 500, 336, 414, 0); Pen.draw(p, c, 1.7, a); scribTree(332, 382, 46, 4005); Pen.draw(p, c, 1.5, a); });
  item(360, 620, (p, c, a) => { P(4006, .6).line(600, 500, 600, 326, 0).circ(612, 328, 12, 8, Math.PI, TAU).line(370, 330, 600, 336, 6); Pen.draw(p, c, 1.7, a); });
  { const K = SX(730) - 730; item(730 + K, 900 + K, (p, c, a) => { ctx.save(); ctx.translate(K, 0); if (a === 1) fillPoly([740, 330, 890, 330, 890, 500, 740, 500], PAPER); P(4020, 1).rect(740, 330, 150, 170).poly([730, 332, 815, 270, 900, 332]).line(740, 416, 890, 416, 0).rect(WIN[0] - K, WIN[1], WIN[2], WIN[3]).rect(756, 456, 24, 44); Pen.draw(p, c, 1.8, a); ctx.restore(); if (a === 1 && p >= 1) { drawWindow(); drawKowDoor(); } }); }
  item(MBX - 24, MBX + 30, (p, c, a) => { // her mailbox (nobody can be it: its flag waves, its door spits her letters)
    const m = MBX; if (a === 1 && p >= 1) fillPoly([m - 14, 462, m + 14, 462, m + 14, 448, m, 443, m - 14, 448], PAPER);
    P(4022, .8).line(m, 500, m, 463, 0); Pen.draw(p, c, 1.6, a);
    const B = MB || { flag: 0, door: 0, rock: 0, wig: -9 }; ctx.save(); ctx.translate(m, 463); ctx.rotate(B.rock + wq(B) * .07); ctx.translate(-m, -463);
    P(4061, .7).line(m - 14, 462, m + 14, 462, 0).line(m + 14, 462, m + 14, 450, 0).circ(m, 450, 14, 7, Math.PI, TAU); Pen.draw(p, c, 1.6, a);
    P(4062, .4).line(m - 14, 462, m - 14 - Math.sin(B.door) * 14, 462 - Math.cos(B.door) * 14, 0); Pen.draw(p, c, 1.6, a);
    const fa = B.flag, ex = m + 14 + Math.cos(fa) * 13, ey = 456 - Math.sin(fa) * 13, nx = -Math.sin(fa), ny = -Math.cos(fa);
    P(4063, .3).line(m + 14, 456, ex, ey, 0).poly([ex, ey, ex + nx * 6 - Math.cos(fa) * 4, ey + ny * 6 + Math.sin(fa) * 4, ex - Math.cos(fa) * 5, ey + Math.sin(fa) * 5]); Pen.draw(p, a === 1 && p >= 1 ? RED : c, 1.5, a);
    ctx.restore();
  }, COVERS[0]);
  // her yard: a laundry line, then a picket fence in front (princess lives behind it)
  item(YARD[0], YARD[1], (p, c, a) => { const x0 = YARD[0] + 14, x1 = YARD[1] - 14; P(4072, .7).line(x0, 500, x0, LINEY - 6, 0).line(x1, 500, x1, LINEY - 6, 0).line(x0 - 8, LINEY - 4, x0 + 8, LINEY - 4, 0).line(x1 - 8, LINEY - 4, x1 + 8, LINEY - 4, 0); const L = []; for (let x = x0; x <= x1; x += 22) L.push(x, lineY(x)); Pen.poly(L); Pen.draw(p, c, 1.3, a * .85); });
  S.fenceIt = item(YARD[0], YARD[1], (p, c, a) => { P(4023, .6); for (let x = YARD[0] + 6; x < YARD[1]; x += 13) Pen.line(x, 500, x, 457, 0).poly([x - 3, 459, x, 452, x + 3, 459]); Pen.line(YARD[0], 470, YARD[1], 469, 0).line(YARD[0], 488, YARD[1], 487, 0); Pen.draw(p, c, 1.4, a * .9); }, COVERS[1]);
  itemL(1360, 1400, (p, c, a) => { P(4070, .7).line(1380, 500, 1380, 330, 0).line(1380, 332, 1398, 336, 0).circ(1400, 340, 5, 4); Pen.draw(p, c, 1.6, a); });
  // a hedge on the long stretch: good for crouching behind
  item(HEDGE[0], HEDGE[1], (p, c, a) => { for (let i = 0; i < 5; i++) { const cx = HEDGE[0] + 16 + i * 27, r = 19 + (i % 2) * 4, cy = 500 - r * .78 - 4, pts = blobPts(cx, cy, r, 5, 4200 + i); if (a === 1 && p >= 1) fillPoly(pts, PAPER); P(4200 + i, .8).poly(pts, true).circ(cx - 4, cy - 2, r * .2, r * .14, 0, Math.PI * 1.3); Pen.draw(p, c, 1.5, a); } }, COVERS[2]);
  itemL(1800, 1840, (p, c, a) => { P(4071, .7).line(1820, 500, 1820, 330, 0).line(1820, 332, 1802, 336, 0).circ(1800, 340, 5, 4); Pen.draw(p, c, 1.6, a); });
  // v17: things to walk past in the quiet stretches. backdrop only: nothing here can be hopped into yet.
  const tree = (x, r, seed) => item(x - r - 6, x + r + 6, (p, c, a) => { P(seed, .8).line(x - 3, 500, x - 5, 414, 0).line(x + 5, 500, x + 3, 416, 0); Pen.draw(p, c, 1.7, a); scribTree(x, 384, r, seed + 1); Pen.draw(p, c, 1.5, a); });
  const hydrant = (x, seed) => item(x - 14, x + 14, (p, c, a) => { P(seed, .5).rect(x - 5, 479, 10, 21).circ(x, 477, 6, 4, Math.PI, TAU).line(x - 10, 487, x - 5, 487, 0).line(x + 5, 487, x + 10, 487, 0); Pen.draw(p, c, 1.5, a); });
  const bins = (x, seed) => item(x - 6, x + 46, (p, c, a) => { P(seed, .6).rect(x, 468, 17, 32).line(x - 2, 466, x + 19, 465, 0).rect(x + 24, 472, 16, 28).line(x + 22, 470, x + 42, 471, 0); Pen.draw(p, c, 1.5, a); });
  const car = (x, seed) => item(x - 6, x + 132, (p, c, a) => { if (a === 1) fillPoly([x, 490, x + 2, 468, x + 26, 464, x + 40, 444, x + 86, 444, x + 102, 464, x + 124, 469, x + 126, 490], PAPER); P(seed, .8).poly([x, 490, x + 2, 468, x + 26, 464, x + 40, 444, x + 86, 444, x + 102, 464, x + 124, 469, x + 126, 490], true).line(x + 62, 446, x + 62, 464, 0).line(x + 30, 464, x + 100, 464, 0).circ(x + 28, 491, 9).circ(x + 98, 491, 9); Pen.draw(p, c, 1.6, a); });
  tree(815, 42, 4301); hydrant(948, 4310); tree(1625, 38, 4320); car(1950, 4330); tree(2440, 46, 4340); hydrant(2590, 4350); tree(3040, 40, 4360); bins(3420, 4370); tree(3600, 44, 4380); tree(4060, 40, 4390); bins(4250, 4400); tree(4400, 36, 4410);
  // the bus stop: a sign and a bench with a back (you can crouch behind it)
  item(SIGN - 90, SIGN + 50, (p, c, a) => { P(4024, .8).line(SIGN, 500, SIGN, 360, 0).rect(SIGN - 20, 348, 40, 26).rect(SIGN - 34, 472, 74, 6).line(SIGN - 28, 478, SIGN - 28, 500, 0).line(SIGN + 34, 478, SIGN + 34, 500, 0).rect(SIGN - 34, 450, 74, 9).line(SIGN - 30, 459, SIGN - 30, 472, 0).line(SIGN + 36, 459, SIGN + 36, 472, 0); Pen.draw(p, c, 1.7, a); if (p >= 1) Hand.write(ctx, 'BUS', SIGN, 368, 16, null, { align: 'center', face: FACE.scrawl, seed: 9, col: c, alpha: a }); }, COVERS[3]);
  item(SCHOOL, SCHOOL + 210, (p, c, a) => { const o = SCHOOL - 2060; if (a === 1) fillPoly([2070 + o, 364, 2260 + o, 364, 2260 + o, 500, 2070 + o, 500], PAPER); P(4025, 1).rect(2070 + o, 364, 190, 136).rect(2142 + o, 440, 46, 60).line(2165 + o, 440, 2165 + o, 500, 0).rect(2090 + o, 390, 30, 26).rect(2210 + o, 390, 30, 26).line(2250 + o, 364, 2250 + o, 310, 0).poly([2250 + o, 312, 2272 + o, 320, 2250 + o, 328]); Pen.draw(p, c, 1.8, a); if (p >= 1) { Hand.write(ctx, 'SCHOOL', 2165 + o, 384, 18, null, { align: 'center', face: FACE.scrawl, seed: 10, col: c, alpha: a }); lab2('(prison)', 2132 + o, 352, a); } });
}
// when vi crouches behind something low, it's drawn again in front of her
function drawCoverFront() {
  const v = vi(); if (!v || !v.crouch || v.erasedT != null) return;
  for (const it of items) if (it.cover && it.born != null && v.x > it.cover[0] && v.x < it.cover[1]) { Pen.wmul = .78; boil('env'); it.draw(1, ENVINK, 1); Pen.wmul = 1; }
}
// a word said where nobody's drawn: mrs. kowalski at her window, the bus driver
function floatSay(s, x, y, dur, pri) { return speak('float', s, { float: { x, y }, pri: pri == null ? 4 : pri, bab: 'mom' }); } // goes through the speech director like everyone else
function drawFloats() { }
// mrs. kowalski: curlers, cat-eye glasses, lips pressed into a line. at the window she follows vi with her whole head.
function drawWindow() {
  if (S.curtained) {
    const k = clamp((RT - S.curtained) / .6, 0, 1), peek = RT - S.curtained > 2.2 && RT - S.curtained < 5 ? 5 : 0;
    fillPoly([WIN[0] + 1, WIN[1] + 1, WIN[0] + WIN[2] / 2 * k - peek, WIN[1] + 1, WIN[0] + WIN[2] / 2 * k - peek, WIN[1] + WIN[3] - 1, WIN[0] + 1, WIN[1] + WIN[3] - 1], PAPER); fillPoly([WIN[0] + WIN[2] - WIN[2] / 2 * k + peek, WIN[1] + 1, WIN[0] + WIN[2] - 1, WIN[1] + 1, WIN[0] + WIN[2] - 1, WIN[1] + WIN[3] - 1, WIN[0] + WIN[2] - WIN[2] / 2 * k + peek, WIN[1] + WIN[3] - 1], PAPER);
    Pen.begin(4030, .3); for (let x = WIN[0] + 4; x < WIN[0] + WIN[2]; x += 6) if (x < WIN[0] + WIN[2] / 2 * k - peek || x > WIN[0] + WIN[2] - WIN[2] / 2 * k + peek) Pen.line(x, WIN[1] + 2, x, WIN[1] + WIN[3] - 2, 0); Pen.draw(1, ACC.lav, 1.1, .8);
    if (peek) { const cx = WIN[0] + WIN[2] / 2; fillCirc(cx - 2, WIN[1] + 20, 1.3, INK); fillCirc(cx + 2, WIN[1] + 20, 1.3, INK); Pen.begin(4031, .3).line(cx - 5, WIN[1] + 12, cx - 5, WIN[1] + 30, 0).line(cx + 5, WIN[1] + 12, cx + 5, WIN[1] + 30, 0); Pen.draw(1, INK, 1, .7); }
  }
  else { const k = A.kow; if (k && k.erasedT == null && (k.mode === 'window' || k.mode === 'phone')) drawKowalski(k); }
}
function drawKowDoor() { // she opened her front door: a dark gap
  const k = A.kow; if (!k) return; const q = RT - (k.doorT || -9); if (q > 1.5) return;
  const o = clamp(Math.min(q / .25, (1.5 - q) / .35), 0, 1), w = 17 * o;
  const dx0 = KDOOR - 11; fillPoly([dx0, 457, dx0 + w, 457, dx0 + w, 499, dx0, 499], SOLID); Pen.begin(4032, .3).line(dx0 + w, 457, dx0 + w, 499, 0); Pen.draw(1, INK, 1.2);
}
function drawKowalski(k) {
  const v = vi(), cx = WIN[0] + WIN[2] / 2, look = clamp((v.x - cx) / 160, -1, 1), nosy = S.curtain > 0 && RT - S.curtain < 5 || RT - (S.knockT || -9) < 2, mad = !!sget(k, 'mad'), ph = k.mode === 'phone';
  const bob = Math.sin(RT * 1.7) * .8, hx = cx + look * 9 + (nosy ? Math.sin(RT * 9) * 1.2 : 0), hy = WIN[1] + 25 + bob - (nosy ? 3 : 0);
  ctx.save(); ctx.beginPath(); ctx.rect(WIN[0] + 1, WIN[1] + 1, WIN[2] - 2, WIN[3] - 2); ctx.clip(); ctx.translate(hx, hy); ctx.scale(1.25, 1.25); ctx.translate(-hx, -hy);
  fillPoly([hx - 19, WIN[1] + WIN[3], hx - 15, hy + 14, hx + 15, hy + 14, hx + 19, WIN[1] + WIN[3]], SOLID);
  fillCirc(hx, hy, 13, SOLID, 1);
  Pen.begin(4021, .35).circ(hx, hy, 13).line(hx - 19, WIN[1] + WIN[3], hx - 15, hy + 14, 0).line(hx - 15, hy + 14, hx + 15, hy + 14, 1).line(hx + 15, hy + 14, hx + 19, WIN[1] + WIN[3], 0); Pen.draw(1, INK, 1.5, .95);
  Pen.begin(4026, .3); for (let i = -1; i <= 1; i++) Pen.circ(hx + i * 8, hy - 13 + Math.abs(i) * 2, 3.6); Pen.draw(1, ACC.lav, 1.4, .95);
  const ex = look * 1.6, ey = nosy ? -.5 : .3;
  Pen.begin(4027, .25).circ(hx - 5.5, hy - 1, 4).circ(hx + 5.5, hy - 1, 4).line(hx - 1.5, hy - 1.5, hx + 1.5, hy - 1.5, 0).line(hx - 9.5, hy - 2, hx - 12, hy - 5, 0).line(hx + 9.5, hy - 2, hx + 12, hy - 5, 0);
  if (mad) Pen.line(hx - 9, hy - 8, hx - 3, hy - 6, 0).line(hx + 9, hy - 8, hx + 3, hy - 6, 0);
  Pen.draw(1, INK, 1.2, .95);
  fillCirc(hx - 5.5 + ex, hy - 1 + ey, nosy ? 1.6 : 1.2, INK, 1); fillCirc(hx + 5.5 + ex, hy - 1 + ey, nosy ? 1.6 : 1.2, INK, 1);
  Pen.begin(4028, .3); if (nosy || ph) Pen.circ(hx + look * 1.5, hy + 7, 1.8); else Pen.line(hx - 3 + look, hy + 7, hx + 3 + look, hy + 6.5, 0); Pen.draw(1, ACC.pink, 1.3, .9);
  if (ph) { Pen.begin(4033, .3).rect(hx + 11, hy - 6, 4, 13).poly([hx + 13, hy + 7, hx + 16, hy + 14, hx + 12, hy + 20]); Pen.draw(1, INK, 1.3); }
  ctx.restore();
  Pen.begin(4029, .25); for (let y = WIN[1] + 5; y < WIN[1] + 13; y += 4) Pen.line(WIN[0] + 3, y, WIN[0] + WIN[2] - 3, y, 0); Pen.draw(1, DIM, 1, .8);
}
// jess's flip phone: open in her hand, snapped shut, buzzing in her pocket
function buzzJess() { S.jbuzz = RT; if (Snd.a && Snd.on) for (let i = 0; i < 2; i++) Snd.tone(95, .18, 'sawtooth', .025, 90, Snd.a.currentTime + i * .32); }
function jessPhonePos() { const j = A.jess, h = charH(j); return [j.x + j.f * 9, j.y - (j.hy || 0) - h * .52]; }
function drawJessPhone() {
  const j = A.jess; if (!j || !j.born || !present(j)) return;
  if (S.jph === 'open' && PHONE && PHONE.by === j) { const [x, y] = jessPhonePos(); boil('fx'); Pen.begin(4080, .3).rect(x - 3, y - 6, 6, 9).rect(x - 3, y - 13, 6, 7); Pen.draw(1, INK, 1.2); fillPoly([x - 2, y - 12, x + 2, y - 12, x + 2, y - 8, x - 2, y - 8], ACC.cyan, .8); }
  if (S.jbuzz && RT - S.jbuzz < 1.3) { const h = charH(j), x = j.x - j.f * 10, y = j.y - h * .4, q = Math.sin(RT * 40) * 1.5; boil('fx'); Pen.begin(4081, .3).line(x - 4 + q, y - 4, x - 7 + q, y + 2, 0).line(x - 8 + q, y - 6, x - 11 + q, y + 4, 0); Pen.draw(1, ACC.cyan, 1.3, .9); }
}
// princess: a small fluffy dog with a bow. she sleeps, patrols the fence, and barks at everyone.
const DOGS = 1.35; // princess, a bit bigger than life
function drawDog() {
  const d = DOG; if (!d || d.erasedT != null || !fenceBorn()) return;
  const asleep = !!sget(d, 'asleep'), fallen = !!sget(d, 'fallen'), mv = d.spd > 20, f = d.f || 1, run = mv ? Math.sin(d.ph) : 0;
  const x = d.x, y = GROUND - 1 - (d.hy || 0) - (mv ? Math.abs(Math.sin(d.ph)) * 2 : 0), c = ctx; boil('char');
  c.save(); c.translate(x, y); if (fallen) { c.translate(0, -11); c.rotate(Math.PI * .92); c.translate(0, 11); } c.scale(f * DOGS, DOGS);
  if (RT - (d.shakeT || -9) < .6) c.translate(Math.sin(RT * 60) * 1.6, 0);
  const by = asleep ? -6 : -11;
  if (!asleep) { Pen.begin(4092, .3); for (const [lx, s] of [[-7, run], [-3, -run], [5, -run], [9, run]]) Pen.line(lx, by + 4, lx + s * 3.5, -Math.max(0, s) * 2.5, 0); Pen.draw(1, INK, 1.7); }
  solidE(0, by, 11.5, 6.5);
  Pen.begin(4090, .5).circ(0, by, 11.5, 6.5); for (let i = 0; i < 5; i++) Pen.circ(-8 + i * 4, by - 5.2, 2.6, 2, Math.PI, TAU); Pen.draw(1, INK, 1.5);
  const wag = asleep ? 0 : Math.sin(RT * (mv ? 18 : 9)) * 3.5;
  Pen.begin(4093, .3).poly([-11, by - 2, -15, by - 7 + wag * .5, -14, by - 11 + wag]).circ(-14, by - 13 + wag, 2.6); Pen.draw(1, INK, 1.5);
  const hx = asleep ? 12 : 11, hy = asleep ? by - 1 : by - 7;
  solidE(hx, hy, 6.8, 6.2); Pen.begin(4094, .4).circ(hx, hy, 6.8, 6.2).poly([hx - 3, hy - 5, hx - 7, hy + 1, hx - 4, hy + 6]).circ(hx + 6, hy + 2, 2.8, 2.1); Pen.draw(1, INK, 1.5);
  fillCirc(hx + 8.6, hy + 1.4, 1.2, INK);
  if (asleep || fallen) { Pen.begin(4095, .2).line(hx + 1, hy - 1, hx + 4, hy - 1, 0); Pen.draw(1, INK, 1.2); } else fillCirc(hx + 2.5, hy - 1.2, 1.3, INK);
  Pen.begin(4096, .3).poly([hx, hy - 7, hx - 3.5, hy - 10.5, hx - 3.5, hy - 5, hx, hy - 7, hx + 3.5, hy - 10.5, hx + 3.5, hy - 5, hx, hy - 7]); Pen.draw(1, ACC.pink, 1.6);
  c.restore();
  if (asleep) { boil('fx'); Hand.write(ctx, 'z', x + 16 * f, y - 20 - (RT * 6 % 8), 14, null, { col: DIM, seed: 3 }); }
  if (RT - d.barkT < .45 && !asleep) { boil('fx'); Hand.write(ctx, 'YAP', x + f * 24, y - 32, 13, null, { align: 'center', face: FACE.scrawl, seed: Math.floor(d.barkT * 10), col: INK }); }
  if (sget(d, 'wet') && RT - (d.wetT || 0) < 6) { const q = (RT * 1.5) % 1; fillCirc(x - 4, y - 8 + q * 8, 1.4, ACC.cyan, 1 - q); }
}
// her gnome: red hat, white beard, a little smug
function drawGnome() {
  const g = GNOME; if (!g || g.erasedT != null || !fenceBorn()) return;
  const c = ctx; boil('char'); c.save(); c.translate(g.x, GROUND); if (sget(g, 'fallen')) { c.translate(-6, -2); c.rotate(-Math.PI / 2); }
  fillPoly([-6, 0, 6, 0, 5, -10, -5, -10], SOLID); Pen.begin(4130, .3).poly([-6, 0, 6, 0, 5, -10, -5, -10], true); Pen.draw(1, INK, 1.3);
  Pen.begin(4131, .3).poly([-5, -10, 0, -6, 5, -10, 3, -14, -3, -14, -5, -10]); Pen.draw(1, INK, 1.2);
  Pen.begin(4132, .3).poly([-5, -14, 0, -26, 5, -14], true); Pen.draw(1, RED, 1.5);
  fillCirc(-1.5, -15.5, .9, INK); fillCirc(1.8, -15.5, .9, INK);
  c.restore();
  if (sget(g, 'smitten') || A.brad && sget(A.brad, 'smitten') && sget(A.brad, 'smitten').tgt === g) { if (Math.random() < .05) crumbs.push({ x: g.x, y: GROUND - 28, vx: 0, vy: -25, t: 0, col: ACC.pink }); }
}
// all the puddles: the first one, and any new ones the rain made. they stay all day.
function drawPuddles() {
  boil('env');
  for (const pd of PUDS) {
    if (pd.erasedT != null || pd.x1 < cam - 20 || pd.x0 > cam + VIEWW + 20) continue;
    const k = clamp((RT - pd.t0) / 1.2, 0, 1), w = (pd.x1 - pd.x0) / 2 * (pd.orig ? 1 : k);
    Pen.begin(4026 + pd.id * 7, .8).circ(pd.cx, GROUND + 7, w, 6); Pen.draw(1, INK, 1.5);
    Pen.begin(4027 + pd.id * 7, .4).line(pd.cx - w * .45, GROUND + 6, pd.cx - w * .1, GROUND + 6, 0).line(pd.cx + w * .1, GROUND + 9, pd.cx + w * .4, GROUND + 8, 0); Pen.draw(1, ACC.cyan, 1.2, .7);
    if (pd.bridge) { boil('char'); polyPts(pd.bridge, 0, 0, 4040 + pd.id, .4, INK, 2.2); Pen.begin(4041 + pd.id, .4); for (let x = pd.x0 - 2; x < pd.x1 + 4; x += 9) Pen.line(x, GROUND - 1, x + 2, GROUND + 6, 0); Pen.draw(1, INK, 1.3, .8); boil('env'); }
  }
}
// the bus: a dot down the road at first, getting bigger. kids' faces in the windows react to whatever's going on.
function busX(B) { return B.ph === 'leave' ? BRADX - 30 - (RT - B.leaveT) * (RT - B.leaveT) * 60 : lerp(cam + VIEWW + 30, BRADX - 30, Math.pow(busP(), 1.6)); }
function busP() { const B = S.bus; if (!B) return 0; if (B.ph === 'far') return Math.min(.55, (RT - B.t0) / Math.max(1, B.at - 3.5 - B.t0) * .55); if (B.ph === 'come') return Math.min(1, .55 + (RT - B.comeT) / 3.5 * .45); return 1; }
function drawBus() {
  const B = S.bus; if (!B || B.ph === 'gone') return; const p = busP(), x = busX(B);
  if (x < cam - 260) return;
  const s = .22 + .78 * p * p, w = 200 * s, h = 92 * s, y0 = GROUND - (1 - p) * 70;
  boil('env'); if (p > .9) fillPoly([x, y0 - h, x + w, y0 - h, x + w, y0, x, y0], SOLID);
  Pen.begin(4100, .7).rect(x, y0 - h, w, h - 6 * s).circ(x + w * .2, y0 - 4 * s, 9 * s).circ(x + w * .8, y0 - 4 * s, 9 * s);
  for (let i = 0; i < 4; i++) Pen.rect(x + w * (.32 + i * .16), y0 - h + 12 * s, w * .12, h * .3);
  Pen.rect(x + 12 * s, y0 - h + 12 * s, 22 * s, h - 24 * s); Pen.draw(1, p < .5 ? DIM : INK, 1.7, clamp(.35 + p, 0, 1));
  if (p > .4) Hand.write(ctx, '14', x + w * .5, y0 - h - 4, 14 * s + 4, null, { align: 'center', face: FACE.scrawl, seed: 14, col: p < .5 ? DIM : INK });
  if (p > .85) { // faces in the windows
    const fun = RT - (S.lastEvT || -9) < 4 || people().some(a => sget(a, 'fallen') || sget(a, 'mad')) || (DOG && sget(DOG, 'loose'));
    boil('char');
    for (let i = 0; i < 4; i++) {
      if ((i + (B.seed || 0)) % 4 === 3 && !fun) continue;
      const fx = x + w * (.38 + i * .16), fy = y0 - h + 12 * s + h * .2 + (fun ? Math.abs(Math.sin(RT * 9 + i)) * -2 : 0), r = 6.5 * s;
      Pen.begin(4140 + i, .3).circ(fx, fy, r); Pen.draw(1, INK, 1.2);
      if (fun) { Pen.begin(4150 + i, .2).circ(fx - r * .35, fy - r * .1, r * .22, r * .15, Math.PI * 1.1, Math.PI * 1.9).circ(fx + r * .35, fy - r * .1, r * .22, r * .15, Math.PI * 1.1, Math.PI * 1.9).circ(fx, fy + r * .35, r * .3, r * .25); Pen.draw(1, INK, 1.1); if (i === 1 && Math.floor(RT * 2) % 2) Hand.write(ctx, 'ha', fx + r, fy - r, 10, null, { col: DIM, seed: 4160 }); }
      else { fillCirc(fx - r * .35, fy - r * .1, .9, INK); fillCirc(fx + r * .35, fy - r * .1, .9, INK); Pen.begin(4150 + i, .2).line(fx - r * .3, fy + r * .4, fx + r * .3, fy + r * .4, 0); Pen.draw(1, INK, 1); }
    }
  }
}
function stepBus(dt) {
  const B = S.bus; if (!B) return; const v = vi(), b = A.brad;
  if (B.ph === 'far' && v.x > SIGN + 40) B.at = Math.min(B.at, RT + 4.5); // walk on past the stop and it shows up anyway
  if (B.ph === 'far' && RT > B.at - 3.5) { B.ph = 'come'; B.comeT = RT; }
  if (B.ph === 'come' && RT > B.at) { B.ph = 'stop'; B.stopT = RT; B.seed = rnd9(); if (Snd.a && Snd.on) { Snd.noise(.6, .07, 2400, .5); Snd.noise(.3, .05, 600, .8); } ev('bus', 'the bus', 'pulled up', null); }
  if (B.ph === 'stop') {
    // brad gets on if he can. if he's busy chasing someone, or lying on the ground, he misses it.
    if (b && out(b) && !B.boarding && !busy(b) && Math.abs(b.x - BRADX) < 160) { B.boarding = b; }
    if (b && b.inside && !B.aboard) { B.aboard = 1; floatSay('you getting on or what?', BRADX + 40, GROUND - 100, 2.4, 2); }
    if (RT - B.stopT > 6 && (RT - B.stopT > 12 || !(B.boarding && !b.inside && out(b) && !busy(b)))) {
      B.ph = 'leave'; B.leaveT = RT; if (Snd.a && Snd.on) Snd.noise(1.8, .05, 300, .5);
      if (b && !b.inside && present(b)) { const m = sget(b, 'mad'), f = sget(b, 'fallen'); const id = ev('missbus', b, 'missed the bus', (m && m.why) || b.why || null); note(b, '(missed the bus)', { dur: 6 }); mem('brad_missed'); later(.8, () => sayNow('brad', '...WAIT.')); later(2.6, () => sayNow('brad', "you've GOT to be kidding me.")); B.missed = id; }
      if (B.boarding && !b.inside) B.boarding = null;
    }
  }
  if (B.ph === 'leave' && RT - B.leaveT > 2 && busX(B) < Math.min(cam, vi().x - 300) - 250) { B.ph = 'gone'; if (b && b.inside) delete A.brad; S.curbReady = 1; }
}
