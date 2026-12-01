'use strict';
// chapter two: afternoon. the road out of town, the big tree with the tire swing, and the starlite drive-in.
// everything here can be rubbed out. `er(id)` is how gone a thing is (0 = all there, 1 = gone).

const X2 = { start: 6000, gnome: 6092, tree: 6520, pond: 6625, gate: 7250, booth: 7480, stopEnd: 7740, scr0: 7792, scr1: 7952, edge: 8300 };
const er = id => { const e = G.er && G.er[id]; return e ? (e.state === 'gone' ? 1 : e.k) : 0; };

function buildWorld2() {
  ITEMS.length = 0;
  for (let x = 5760; x < X2.edge; x += 110) item(x, x + 110, p => Pen.line([x, 0, x + 110, 0], { w: 2.5, seed: x | 0, j: .9, p, al: .92 }), .5);
  // tater's house, where the afternoon starts
  item(5800, 5990, p => { house(5800, 180, 124, 56, p, { door: 130, win: [[30, 102, 52, 40, 1]] }); }, .6);
  item(6190, 6330, p => { fence(6200, 6320, p, 6200); tree(6260, 120, 46, p, 6260); });
  // the big tree. one long branch, made for a tire swing
  item(X2.tree - 90, X2.tree + 150, p => {
    PL([X2.tree - 7, 0, X2.tree - 5, -205], p, { w: 1.5, seed: 6521 }); PL([X2.tree + 9, 0, X2.tree + 6, -195], p, { w: 1.5, seed: 6522 });
    const cp = Pen.oval(X2.tree - 6, -262, 86, 58, 26, 6523, .12); Pen.fill(cp, COL.shade, p); PL(cp, p, { close: true, w: 1.4, seed: 6524, j: 1.4 });
    for (let i = 0; i < 5; i++) { const g = i * 1.4 + 2, cx = X2.tree - 6 + Math.cos(g) * 40, cy = -262 + Math.sin(g) * 24; PL(Pen.arc(cx, cy, 22, 14, Math.PI * 1.05, Math.PI * 1.9, 7), p, { w: 1, seed: 6530 + i, al: .5 }); }
    PL([X2.tree + 6, -205, X2.tree + 60, -220, X2.tree + 126, -215], p, { w: 2, seed: 6540 }); PL([X2.tree + 6, -195, X2.tree + 60, -212], p, { w: 1.1, seed: 6541, al: .6 });
  }, 1.2, 'bigtree');
  item(6900, 7040, p => tree(6970, 140, 54, p, 6970));
  // the starlite: a chain fence, a gate, a sign
  item(X2.gate - 110, X2.gate + 180, p => {
    for (const fx of [X2.gate - 100, X2.gate - 18, X2.gate + 38, X2.gate + 170]) PL([fx, 0, fx, -118], p, { w: 1.6, seed: fx | 0 });
    for (const seg of [[X2.gate - 100, X2.gate - 18], [X2.gate + 38, X2.gate + 170]]) { PL([seg[0], -112, seg[1], -113], p, { w: 1.2, seed: seg[0] | 0 }); const r = [seg[0], 0, seg[0], -112, seg[1], -112, seg[1], 0]; Pen.hatch(r, { kind: 'pencil', gap: 9, w: .8, seed: 7300, al: .34 * p, slant: .8, still: true }); Pen.hatch(r, { kind: 'pencil', gap: 9, w: .8, seed: 7340, al: .34 * p, slant: -.8, still: true }); }
  }, 1.2, 'gate');
  // the snack booth, shut since forever
  item(X2.booth - 10, X2.booth + 120, p => { house(X2.booth, 100, 74, 22, p, {}); PL([X2.booth + 18, -30, X2.booth + 82, -30, X2.booth + 82, -56, X2.booth + 18, -56], p, { close: true, w: 1.1, seed: 7481 }); if (p > .7) { Pen.k = Pen.k; Hand.write(Pen.c, 'SNACKS', X2.booth + 50, -60, 12, null, { align: 'center', kind: 'pencil', al: (p - .7) / .3 * .8 }); } }, 1);
  for (const sxp of [7610, 7675]) item(sxp, sxp + 10, p => { PL([sxp, 0, sxp, -46], p, { w: 1.4, seed: sxp }); Pen.shape([sxp - 6, -46, sxp + 6, -46, sxp + 6, -60, sxp - 6, -60], { kind: 'pencil', w: 1.2, seed: sxp + 1, p, fill: COL.shade }); PL([sxp + 6, -50, sxp + 14, -40, sxp + 12, -20], p, { w: .8, seed: sxp + 2, al: .6 }); }, .8);
  item(X2.scr0 - 20, X2.scr1 + 20, p => { }, 1.4, 'screen');
}

// ---------- the gnome. sir reginald. ----------
function drawGnome() {
  const x = X2.gnome, hat = 1 - er('hat');
  Pen.shape([x - 7, 0, x - 8, -12, x - 5, -19, x + 5, -19, x + 8, -12, x + 7, 0], { w: 2, seed: 6100, j: .3 });
  Pen.dot(x - 2.5, -14, 1.1); Pen.dot(x + 2.5, -14, 1.1);
  Pen.hatch([x - 6, -11, x + 6, -11, x + 3, -2, x - 3, -2], { gap: 1.8, w: 1.2, seed: 6101, slant: .2 }); // the beard
  if (hat > 0) { const h = [x - 8, -18, x + 1, -40, x + 8, -18]; Pen.fill(h, COL.dark, hat); Pen.hatch(h, { gap: 2.2, w: 1.3, col: COL.red, seed: 6102, al: hat }); Pen.line(h, { close: true, w: 2, col: COL.red, seed: 6103, j: .3, al: hat }); }
  else Pen.line(Pen.arc(x, -19, 5, 4, Math.PI, TAU, 6), { w: 1.4, seed: 6104, j: .2 }); // bald. dignified. cold.
}

// ---------- the pond and the tire swing ----------
const swingAt = () => { const S = G.S, a = Math.sin(RT * 1.5) * (S.brave ? .34 : .13); return [X2.tree + 104 + Math.sin(a) * 150, -216 + Math.cos(a) * 150, a]; };
function drawPond() {
  const p = NAMED.bigtree.r * (1 - er('pond')); if (p <= 0) return; const x = X2.pond, pts = Pen.oval(x, 4, 78, 8, 20, 6600, .1);
  Pen.fill(pts, '#1b1e26', p); Pen.line(pts, { close: true, w: 2, seed: 6601, j: .5, p });
  for (let i = 0; i < 4; i++) Pen.line([x - 50 + i * 28, 3 + (i % 2) * 3, x - 32 + i * 28, 2.6 + (i % 2) * 3], { w: 1.4, col: COL.blue, seed: 6602 + i, j: .3, al: .8 * p });
}
function drawSwing() {
  const S = G.S, r = NAMED.bigtree.r; if (r <= 0) return; const rope = 1 - er('rope'), P = swingAt(), top = [X2.tree + 104, -216];
  if (S.gus2 !== 'swing') { // an empty tire, or a rope that isn't there
    if (rope > 0) { const a = Math.sin(RT * 1.1) * .05, bx = top[0] + Math.sin(a) * 150, by = top[1] + Math.cos(a) * 150; Pen.line([top[0], top[1], bx, by - 9], { w: 1.8, seed: 6610, j: .3, p: r }); Pen.shape(Pen.oval(bx, by, 9, 11, 12, 6611, .05), { w: 3, seed: 6612, fill: null, p: r }); }
    return;
  }
  if (rope > 0) Pen.line([top[0], top[1], P[0], P[1] - 14], { w: 1.8, seed: 6610, j: .3, al: rope });
  // the wobbles: how scared he is, drawn where everyone can see
  const wob = 1 - er('wob'); if (wob > 0 && !S.brave) for (let i = 0; i < 4; i++) { const wx = P[0] + (i < 2 ? -1 : 1) * (27 + (i % 2) * 8), wy = P[1] - 58 - (i % 2) * 15; Pen.line([wx - 6, wy, wx - 2, wy - 5, wx + 2, wy, wx + 6, wy - 5], { w: 1.9, col: COL.gold, seed: 6620 + i + Pen.boil, j: .4, al: wob }); }
}
function drawTire() { const S = G.S; if (S.gus2 !== 'swing' && S.gus2 !== 'drop') return; const g = G.gus; Pen.shape(Pen.oval(g.x, g.y - 42, 19, 8, 14, 6630, .05), { w: 3.2, seed: 6631, fill: null }); Pen.line(Pen.arc(g.x, g.y - 42, 19, 8, .1, Math.PI - .1, 8), { w: 3.4, seed: 6632 }); }

// ---------- the gate ----------
function drawGate() {
  const r = NAMED.gate.r; if (r <= 0) return; const c = Pen.c, S = G.S, x = X2.gate, open = S.gateOpen || 0;
  // the sign
  const bx = x - 92, b = [bx, -146, bx + 70, -148, bx + 70, -102, bx, -100]; Pen.shape(b, { kind: 'pencil', w: 1.5, seed: 7260, p: r, fill: COL.shade });
  if (r > .7) { const a = (r - .7) / .3; Hand.write(c, 'NO', bx + 35, -127, 17, null, { align: 'center', al: a * (1 - er('no')) }); Hand.write(c, er('no') >= 1 ? 'TRESPASSING!' : 'TRESPASSING', bx + 35, -110, 11.5, null, { align: 'center', al: a }); }
  // the gate itself. it swings away from you
  c.save(); c.translate(x - 18, 0); c.scale(1 - open * .82, 1); const g = [0, 0, 0, -106, 56, -106, 56, 0];
  PL(g, r, { close: true, w: 1.7, seed: 7270 }); PL([0, -106, 56, 0], r, { w: 1, seed: 7271, al: .6 }); PL([0, -54, 56, -54], r, { w: 1, seed: 7272, al: .6 });
  c.restore();
  const lk = 1 - er('lock'); if (lk > 0 && r > .8) { const lx = x + 34, ly = -50; Pen.line([x + 26, -58, x + 44, -56], { w: 1.6, seed: 7280, j: .3, al: lk }); Pen.line(Pen.arc(lx, ly - 4, 4.5, 6, Math.PI, TAU, 7), { w: 2, seed: 7281, j: .2, al: lk }); Pen.fill([lx - 6.5, ly - 4, lx + 6.5, ly - 4, lx + 6.5, ly + 7, lx - 6.5, ly + 7], COL.dark, lk); Pen.line([lx - 6.5, ly - 4, lx + 6.5, ly - 4, lx + 6.5, ly + 7, lx - 6.5, ly + 7], { close: true, w: 2.2, seed: 7282, j: .25, al: lk }); Pen.dot(lx, ly + 1.5, 1.2, COL.chalk, lk); }
}

// ---------- the screen, and what is on the tape ----------
const TV2 = mkActor('vi', 0, { born: true });
function drawScreen() {
  const r = NAMED.screen.r; if (r <= 0) return; const c = Pen.c, S = G.S, x0 = X2.scr0, x1 = X2.scr1, y0 = -218, y1 = -118, cx = (x0 + x1) / 2;
  PL([x0 + 18, 0, x0 + 20, y1], r, { w: 1.8, seed: 7901 }); PL([x1 - 18, 0, x1 - 20, y1], r, { w: 1.8, seed: 7902 }); PL([x0 + 20, -40, x1 - 20, y1], r, { w: 1, seed: 7903, al: .5 }); PL([x1 - 20, -40, x0 + 20, y1], r, { w: 1, seed: 7904, al: .5 });
  const on = S.film ? clamp((RT - S.film) / .8, 0, 1) : 0, fl = on ? .86 + .14 * Math.sin(RT * 31) * Math.sin(RT * 7.3) : 0;
  Pen.fill([x0, y1, x0, y0, x1, y0, x1, y1], on ? '#3b3b44' : '#26262b', r);
  if (on) Pen.glow(cx, (y0 + y1) / 2, 150, 100, .2 * on * fl, '226,224,240');
  PL([x0, y1, x0, y0, x1, y0, x1, y1], r, { close: true, w: 1.8, seed: 7905 });
  if (on) {
    const t = RT - S.film - .8, shot = S.shot || 0; c.save(); c.beginPath(); c.rect(x0 + 2, y0 + 2, x1 - x0 - 4, y1 - y0 - 4); c.clip();
    const a = on * fl;
    if (shot === 1) { // this morning, as it was. no sun. nobody trying
      c.save(); c.translate(cx - 40, y1 - 14); c.scale(.4, .4); const k0 = Pen.k; Pen.k = k0 * .4;
      Pen.line([-120, 0, 320, 0], { w: 3, seed: 7911, al: a }); house(60, 150, 110, 50, a, { door: 100, win: [[24, 86, 40, 32, 0]] }); lamp(250, a * .79);
      TV2.x = ((RT - S.shotT) * 16) % 60 - 20; TV2.moving = true; TV2.ph = RT * 7; TV2.face = 'sad'; TV2.p = 1; drawVi(TV2); Pen.k = k0; c.restore();
      Hand.write(c, 'REC  8:02 AM', x0 + 10, y0 + 15, 9, null, { al: a * .9 });
    } else if (shot === 2) { // mrs. pennywhistle, once
      const wx = cx - 22, wy = y0 + 30, w = 44, h = 40; c.globalAlpha = .5 * a; c.fillStyle = '#d9d2c0'; c.fillRect(wx, wy, w, h); c.globalAlpha = 1;
      Pen.line([wx, wy, wx + w, wy, wx + w, wy + h, wx, wy + h], { close: true, w: 1.6, seed: 7921, al: a });
      const hx = wx + w / 2, hy = wy + h - 12; Pen.shape(Pen.oval(hx, hy, 10, 11, 12, 71, .05), { w: 2, seed: 72, al: a }); for (let i = 0; i < 5; i++) Pen.line(Pen.arc(hx - 9 + i * 4.5, hy - 11.5, 2.5, 2.3, 0, TAU, 7), { w: 1.5, col: COL.lav, seed: 80 + i, j: .25, al: a });
      Pen.dot(hx - 4, hy, 1.4, COL.chalk, a); Pen.dot(hx + 4, hy, 1.4, COL.chalk, a); Pen.line([hx - 3, hy + 6, hx + 3, hy + 6], { w: 1.5, seed: 95, j: .2, al: a });
      Hand.write(c, 'oh. morning, birdie.', cx, y1 - 12, 11, (RT - S.shotT - .6) * 14, { align: 'center', col: COL.lav, al: a });
      Hand.write(c, 'REC  8:06 AM', x0 + 10, y0 + 15, 9, null, { al: a * .9 });
    } else if (shot === 3) { // snow
      for (let i = 0; i < 40; i++) { const rr = mulberry(hashN(Math.floor(RT * 14) * 53 + i)); Pen.line([x0 + rr() * 160, y0 + rr() * 100, x0 + rr() * 160, y0 + rr() * 100 + 2], { w: 1.4, seed: i, still: true, al: .5 * a }); }
    } else if (shot === 4) { // tonight. which has not happened yet
      Pen.line([x0 + 6, y1 - 44, x1 - 6, y1 - 45], { w: 1.4, seed: 7931, al: a }); for (let i = 0; i < 3; i++) Pen.line([x0 + 24 + i * 10, y1 - 38 + i * 5, x1 - 30 - i * 12, y1 - 37 + i * 5], { w: 1, col: COL.blue, seed: 7932 + i, al: a * .6 });
      for (let i = 0; i < 7; i++) { const lx = x0 + 18 + i * 21 + (i % 2) * 5, ly = y0 + 30 + (i % 3) * 8 - Math.sin(RT * .9 + i) * 2 - (RT - S.shotT) * .8; Pen.glow(lx, ly, 9, 9, .3 * a, '246,238,214'); Pen.line(Pen.oval(lx, ly, 3.4, 4.2, 8, 7940 + i, .1), { close: true, w: 1.4, col: COL.gold, seed: 7940 + i, al: a }); }
      Hand.write(c, 'REC  9:47 PM', x0 + 10, y0 + 15, 9, null, { col: COL.red, al: a * .95 });
      if (S.tapeLine) Hand.write(c, S.tapeLine, cx, y1 - 9, 12.5, (RT - S.tapeLineT) * 13, { align: 'center', col: COL.blue, al: a });
    }
    c.restore();
  }
  // the scribble. somebody does not want you to watch
  const sc = S.scribOn ? clamp((RT - S.scribOn) / 1.6, 0, 1) * (1 - er('scrib')) : 0;
  if (sc > 0) for (let k = 0; k < 5; k++) { const pts = [], n = 10; for (let i = 0; i <= n; i++) pts.push(lerp(x0 - 4, x1 + 4, i / n) + k * 3, i % 2 ? y0 - 6 + k * 7 : y1 + 6 - k * 5); Pen.line(pts, { kind: 'pencil', w: 2.6, seed: 7950 + k * 7, j: 1.4, p: clamp(sc * 5 - k, 0, 1), al: Math.min(1, (1 - er('scrib')) * 1.4) }); }
}

// tater's goodbye to the gnome. it does not end on its own
const SPEECH = ['sir reginald.', 'you have been a loyal gnome.', 'when i first saw you, in that yard,', 'surrounded by lesser gnomes,', 'i knew you were meant for more.', 'remember the car wash? i do.', 'you never judged me. not once.', 'and ANOTHER thing—'];
function drawSpeech() {
  const S = G.S; if (!S.speech) return; const c = ctx, t = RT - S.speech, al = 1 - er('words'); if (al <= 0) return;
  const sz = Math.round(LAY.sz * .8), n = Math.min(SPEECH.length, Math.floor(t / 2.1) + 1), from = Math.max(0, n - 4), cx = clamp(sx(G.tater.x), 130, W - 130), y1 = sy(-HEADTOP.tater - 8);
  c.save(); c.shadowColor = 'rgba(20,20,24,1)'; c.shadowBlur = 12; Pen.boil = Math.floor(RT * 3);
  for (let i = from; i < n; i++) { const y = y1 - (n - 1 - i) * sz * .98, jig = er('words') * 5; Hand.write(c, SPEECH[i], cx + (Math.random() - .5) * jig, y, sz, i === n - 1 ? (t - i * 2.1) * 20 : null, { align: 'center', col: COL.blue, al: al * (i === n - 1 ? 1 : .8) }); }
  c.restore();
}

function drawCh2() { // everything that isn't a plain street item
  if (NAMED.bigtree.r > 0) { drawPond(); drawSwing(); }
  drawGnome(); drawGate(); drawScreen();
}
