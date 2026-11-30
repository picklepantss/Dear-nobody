'use strict';
// v40: the look pass. loaded after atmosphere.js. everything here wraps or tunes what the other files already draw,
// so each idea can be switched off on its own (set LOOK40.<name> = false).
const LOOK40 = { keyline: true, walks: true, bodies: true, faces: true, skyline: true, sun: true, spread: true };

// ---------- bodies: brad looms, leo is lanky, jess is small and round ----------
if (LOOK40.bodies) {
  Object.assign(LK2.brad, { leg: 26, tor: 31, r: 13, sh: 13, hip: 11.5 }); // the bully takes up space in the frame the way he does in her day
  Object.assign(LOOK.brad, { leg: 25, tor: 31, head: 13.5, sh: 13, hip: 11.5 });
  Object.assign(LK2.leo, { leg: 37, sh: 6.2, hip: 5 }); LOOK.leo.leg = 34; // all legs
  Object.assign(LK2.jess, { leg: 26, r: 10.2 }); LOOK.jess.leg = 19; // shorter, a bigger face to read her tell on
}

// ---------- faces: bigger eyes and brows, so moods survive a phone screen ----------
if (LOOK40.faces) { FACEK.eye = 1.55; FACEK.brow = 1.8; }

// ---------- walks: everyone used to walk the same. now each has a gait ----------
// stride (how far the feet swing), lift (how high), knee (how much the knee leads), tempo (steps per distance), bob, sway
const GAIT = {
  vi:   { stride: .34, lift: 2.6, knee: 1.2, tempo: 1, bob: .9, sway: 0 },       // a trudge
  jess: { stride: .3, lift: 2.4, knee: 1, tempo: 1.12, bob: 1.1, sway: .05 },    // quick, a little hip
  leo:  { stride: .48, lift: 5.2, knee: 2, tempo: .9, bob: 2.4, sway: .03 },     // bouncy, all legs
  brad: { stride: .26, lift: 1.4, knee: .6, tempo: .8, bob: .7, sway: .075 },    // a slow swagger
  kow:  { stride: .2, lift: 1, knee: .5, tempo: 1.35, bob: .5, sway: .03 },      // little slipper steps
  mom:  { stride: .32, lift: 2, knee: 1, tempo: 1.3, bob: 1, sway: 0 }           // late, always
};
const gaitOf = a => (LOOK40.walks && GAIT[a.id]) || GAIT.vi;
if (LOOK40.walks) {
  legPair = function (a, L, hipY, spread, stance) {
    const g = gaitOf(a), mv = a.moving, ph = (a.ph || 0) * g.tempo, sw = mv ? Math.sin(ph) : 0;
    if (!mv && stance) return stance;
    const run = a.running ? 1.25 : 1, l1 = mv ? Math.max(0, Math.cos(ph)) * g.lift * run : 0, l2 = mv ? Math.max(0, -Math.cos(ph)) * g.lift * run : 0;
    const f1 = -spread + sw * L.leg * g.stride * run, f2 = spread - sw * L.leg * g.stride * run;
    return [[-spread * .8, hipY, (f1 - spread) / 2 + 1.4 + l1 * g.knee * .5, hipY + L.leg * .5 - l1 * .3, f1, -l1], [spread * .8, hipY, (f2 + spread) / 2 + 1.4 + l2 * g.knee * .5, hipY + L.leg * .5 - l2 * .3, f2, -l2]];
  };
  cBegin = function (a) {
    const c = ctx, s = a.sc || scaleOf(a), mv = a.moving, an = a.anim, g = gaitOf(a), ph = (a.ph || 0) * g.tempo; boil(a.faint ? 'env' : 'char');
    let bob = mv ? -Math.abs(Math.sin(ph)) * g.bob : 0; if (a.running && mv) bob *= 1.8;
    c.save(); c.translate(a.x, a.y - (a.hop || 0) - (a.hy || 0) + bob * s); c.scale(s * a.f, s);
    let lean = mv ? Math.sin(ph) * g.sway : 0; if (a.running && mv) lean += .16; lean += .22 * ckOf(a);
    if (an === 'laugh') { c.translate(Math.sin(a.animT * 40) * 1, 0); lean = -.08; }
    if (an === 'dead') { c.rotate(-Math.PI / 2 * Math.min(1, a.animT * 4)); c.translate(0, -8); }
    if (an === 'startle') lean = -.08; if (an === 'scold') lean = -.06; if (an === 'noogie') lean = .12;
    c.rotate(lean); return c;
  };
}

// ---------- the keyline: a thin edge of paper around each person, so a crowd reads as people, not a tangle ----------
const KEYC = { p: document.createElement('canvas'), s: document.createElement('canvas') };
const _drawPerson39 = drawPerson;
drawPerson = function (a) {
  if (!LOOK40.keyline || ctx !== inkX || a.inside || a.erasedT != null || (a.id === 'kow' && a.mode !== 'out') || a.faint || !LAY) return _drawPerson39(a);
  const m = ctx.getTransform(); if (Math.abs(m.b) > 1e-6 || Math.abs(m.c) > 1e-6) return _drawPerson39(a);
  const h = charH(a) * 1.5 + 30, x0 = m.a * (a.x - 48) + m.e, x1 = m.a * (a.x + 48) + m.e, y0 = m.d * (a.y - (a.hop || 0) - (a.hy || 0) - h) + m.f, y1 = m.d * (a.y + 14) + m.f;
  const R = Math.max(1.5, 1.9 * LAY.s * DPR) * (typeof QUIET === 'object' && qOn() ? 1.6 : 1), pad = Math.ceil(R) + 2, w = Math.ceil(x1 - x0) + pad * 2, hh = Math.ceil(y1 - y0) + pad * 2;
  if (w <= 0 || hh <= 0 || w > 4096 || hh > 4096) return _drawPerson39(a);
  const P = KEYC.p, Sl = KEYC.s; if (P.width < w || P.height < hh) { P.width = Sl.width = Math.max(P.width, w); P.height = Sl.height = Math.max(P.height, hh); }
  const px = P.getContext('2d'), sx = Sl.getContext('2d');
  px.setTransform(1, 0, 0, 1, 0, 0); px.clearRect(0, 0, w, hh);
  px.setTransform(m.a, 0, 0, m.d, m.e - x0 + pad, m.f - y0 + pad);
  const oc = ctx, op = Pen.c; ctx = px; Pen.c = px;
  try { _drawPerson39(a); } finally { ctx = oc; Pen.c = op; }
  sx.setTransform(1, 0, 0, 1, 0, 0); sx.clearRect(0, 0, w, hh); sx.globalCompositeOperation = 'source-over'; sx.drawImage(P, 0, 0, w, hh, 0, 0, w, hh);
  sx.globalCompositeOperation = 'source-in'; sx.fillStyle = PAPER; sx.fillRect(0, 0, w, hh); sx.globalCompositeOperation = 'source-over';
  const c = ctx; c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  const dx = x0 - pad, dy = y0 - pad;
  for (let i = 0; i < 12; i++) { const g = i / 12 * TAU; c.drawImage(Sl, 0, 0, w, hh, dx + Math.cos(g) * R, dy + Math.sin(g) * R, w, hh); }
  c.drawImage(P, 0, 0, w, hh, dx, dy, w, hh);
  c.restore();
};

// ---------- the far town: pencil hatching instead of flat dark blocks, so it matches everything else on the page ----------
if (LOOK40.skyline) drawSkyline = function () {
  const par = .15, c = atmWorld(par), B = GROUND - 30, x0 = cam * par - 40, x1 = x0 + VIEWW + 80; boil('env');
  for (let i = Math.floor(x0 / 70) - 1; i <= Math.ceil(x1 / 70); i++) {
    const r = mulberry32(hash(i * 104729 + 31)), bx = i * 70 + r() * 20, w = 30 + r() * 34, h = 60 + r() * 110, kind = r();
    if (kind < .12) {
      const tx = bx + w / 2, th = h * .8; c.fillStyle = 'rgba(14,15,22,.9)'; c.fillRect(tx - 14, B - th - 22, 28, 22);
      Pen.begin(6970 + (i & 511), .5).rect(tx - 14, B - th - 22, 28, 22).poly([tx - 16, B - th - 22, tx, B - th - 34, tx + 16, B - th - 22]).line(tx - 10, B - th, tx - 14, B, 0).line(tx + 10, B - th, tx + 14, B, 0).line(tx - 12, B - th * .5, tx + 12, B - th * .5, 0);
      Pen.draw(1, ATM.far, 1.1, .9); continue;
    }
    c.fillStyle = 'rgba(14,15,22,.9)'; c.fillRect(bx, B - h, w, h); // still hides the sky behind it, but it's paper now, not a slab
    c.save(); c.beginPath(); c.rect(bx, B - h, w, h); c.clip();
    Pen.begin(6600 + (i & 511), .6).hatch(bx - 4, B - h - 4, w + 8, h + 8, 6 + (i & 3)); Pen.draw(1, ATM.far, .9, .55);
    c.restore();
    Pen.begin(6980 + (i & 511), .5).rect(bx, B - h, w, h);
    if (r() < .4) Pen.rect(bx + w * .6, B - h - 10, 5, 10);
    if (r() < .3) Pen.line(bx + w * .3, B - h, bx + w * .3, B - h - 16, 0).line(bx + w * .3 - 5, B - h - 12, bx + w * .3 + 5, B - h - 12, 0);
    Pen.draw(1, '#3a3648', 1.2, .95);
    for (let wy = B - h + 10; wy < B - 10; wy += 14) for (let wx = bx + 6; wx < bx + w - 8; wx += 11) {
      const q = hash((i * 131 + wx * 7 + wy * 13) | 0) % 100; if (q > 10) continue;
      const on = q > 1 || Math.sin(RT * .3 + wx) > -.6; if (on) { c.fillStyle = '#0e0f16'; c.fillRect(wx, wy, 5, 6); fillCirc(wx + 2.5, wy + 3, 1.9, ATM.lit, .34); }
    }
  }
  const sx = 820; if (sx > x0 - 40 && sx < x1 + 40) {
    const h = 190; c.fillStyle = 'rgba(14,15,22,.92)'; c.fillRect(sx - 16, B - h, 32, h);
    c.save(); c.beginPath(); c.rect(sx - 16, B - h, 32, h); c.clip(); Pen.begin(6599, .6).hatch(sx - 20, B - h - 4, 40, h + 8, 5); Pen.draw(1, ATM.far, .9, .6); c.restore();
    Pen.begin(6999, .5).rect(sx - 16, B - h, 32, h).poly([sx - 20, B - h, sx, B - h - 30, sx + 20, B - h]).rect(sx - 8, B - h + 14, 16, 16).circ(sx, B - h + 22, 4, 4); Pen.draw(1, '#4a4660', 1.3, .95);
    boil('text'); Hand.write(c, '(school. unfortunately.)', sx + 22, B - h + 26, 12, null, { col: '#6a6680', seed: 7001 });
  }
  c.restore();
};

// ---------- the sun: the yellow haze went olive on black paper. a peachier, softer morning ----------
if (LOOK40.sun) drawSun = function () {
  const par = .05, c = atmWorld(par), x = cam * par + VIEWW * .72, y = GROUND - 172;
  const g = c.createRadialGradient(x, y, 4, x, y, 160); const G = typeof qGlow === 'function' && qOn() ? qGlow() : { s0: '246,190,160', s1: '226,150,150', s2: '200,140,170' }; g.addColorStop(0, 'rgba(' + G.s0 + ',0.15)'); g.addColorStop(.45, 'rgba(' + G.s1 + ',0.05)'); g.addColorStop(1, 'rgba(' + G.s2 + ',0)');
  c.fillStyle = g; c.fillRect(x - 160, y - 160, 320, 320);
  boil('env'); Pen.begin(6900, .6).circ(x, y, 22, 22); Pen.draw(1, '#8a7a84', 1.3, .85);
  Pen.begin(6901, .5); for (let i = 0; i < 9; i++) { const g2 = i / 9 * TAU + RT * .02, r0 = 28, r1 = 34 + (i % 2) * 5; Pen.line(x + Math.cos(g2) * r0, y + Math.sin(g2) * r0, x + Math.cos(g2) * r1, y + Math.sin(g2) * r1, 0); } Pen.draw(1, '#6e6676', 1, .6); // she drew rays on it, bored
  c.restore();
};

// ---------- laptops: the empty side of the screen becomes the facing page. her cast list, filled in as you meet them ----------
const CASTPG = { ids: ['vi', 'jess', 'leo', 'brad', 'kow'], who: null, seen: new Set(['vi']) };
const CASTLAB = {
  vi: ['me.', '(main character. sadly.)'], jess: ['jess.', '(drawn with care.)'], leo: ['leo.', '(kickflip.)'],
  brad: ['brad.', '(drawn accurately.)'], kow: ['mrs. kowalski.', '(watching.)']
};
const _layout39 = layout;
layout = function () {
  const L = _layout39(); if (!LOOK40.spread) return L;
  const pw = PW * L.s, gap = 26 * L.s;
  if (W - 16 >= pw * 2 + gap && W / H > 1.05) { L.spread = true; L.lx = W / 2 - gap / 2 - pw; L.x = W / 2 + gap / 2; }
  return L;
};
function castActors() {
  if (CASTPG.who) return CASTPG.who;
  const pos = { vi: [80, 320], jess: [200, 320], leo: [320, 320], brad: [140, 570], kow: [262, 570] };
  CASTPG.who = {}; for (const id of CASTPG.ids) CASTPG.who[id] = Object.assign(mkActor(id, pos[id][0], pos[id][1], { scale: 1.3, f: 1, born: -9, mode: 'out' }), { kind: 'person', castPage: true });
  CASTPG.who.vi.headphones = true; return CASTPG.who;
}
function drawCastPage() {
  const L = LAY; if (!L || !L.spread) return;
  if (S && A) for (const id of CASTPG.ids) { const p = A[id]; if (p && (p.born || id === 'kow') && seenX(p.x, 0)) CASTPG.seen.add(id); }
  const c = ctxMain, oc = ctx, op = Pen.c; ctx = c; Pen.c = c;
  c.save(); c.setTransform(DPR * L.s, 0, 0, DPR * L.s, DPR * L.lx, DPR * L.y);
  c.beginPath(); c.rect(0, 0, PW, PH); c.clip();
  c.globalAlpha = .35; c.strokeStyle = RULE; c.lineWidth = 1; c.beginPath(); for (let y = RULE0; y < PH; y += RULEH) { c.moveTo(0, y); c.lineTo(PW, y); } c.stroke(); c.globalAlpha = 1;
  const gg = c.createLinearGradient(PW - 40, 0, PW, 0); gg.addColorStop(0, 'rgba(0,0,0,0)'); gg.addColorStop(1, 'rgba(0,0,0,.45)'); c.fillStyle = gg; c.fillRect(PW - 40, 0, 40, PH); // the spine
  boil('text');
  Hand.write(c, 'the cast', 34, 96, 34, null, { face: FACE.scrawl, seed: 9101, wob: .7 });
  Hand.write(c, '(as i see them.)', 40, 128, 19, null, { col: DIM, seed: 9102 });
  Pen.begin(9103, .8).line(30, 106, 210, 103, 2); Pen.draw(1, RED, 1.8, .9);
  const who = castActors();
  for (const id of CASTPG.ids) {
    const a = who[id], seen = CASTPG.seen.has(id);
    a.blinkT = ((RT + a.seed * .37) % 4.1) < .13 ? -1 : 1; a.f = 1;
    if (seen) { a.faint = false; drawChar(a); } else { boil('env'); Pen.begin(9130 + a.seed, 1).scribble(a.x, a.y - 50, 20, 16).line(a.x - 6, a.y, a.x - 4, a.y - 28, 1).line(a.x + 6, a.y, a.x + 4, a.y - 28, 1); Pen.draw(1, DIM, 1.4, .45); } // not met yet: a scribble
    boil('text'); const lab = seen ? CASTLAB[id] : ['???', '(not yet.)'];
    Hand.write(c, lab[0], a.x, a.y + 30, 20, null, { align: 'center', col: seen ? INK : DIM, seed: 9110 + a.seed });
    Hand.write(c, lab[1], a.x, a.y + 50, 14, null, { align: 'center', col: seen ? '#b3aec4' : DIM, seed: 9120 + a.seed });
  }
  c.restore(); ctx = oc; Pen.c = op;
}
const _render39 = render;
render = function () {
  _render39();
  if (state === 'play' && !turn && LAY && LAY.spread) drawCastPage();
};
