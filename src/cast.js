'use strict';
// the people. each one is a dark solid shape with a thick chalk edge, so they read from across the room.
// faces are big and simple: a round chalk eye with a pupil that looks at things, one heavy brow, one mouth.
// drawn in "units": vi is about 100 tall. feet at (0,0), up is negative.

function mkActor(id, x, o) {
  return Object.assign({ id, x, y: 0, f: 1, ph: 0, moving: false, vx: 0, face: 'flat', talkT: -9, talkDur: 0, blinkT: 1 + Math.random() * 3, lookX: 0, lookY: 0, tx: null,
    sq: 0, sqv: 0, p: 1, seed: strHash(id) % 997, hop: 0, pose: 'idle', wet: 0, born: false, speed: 62, tilt: 0 }, o || {});
}
const talking = a => RT - a.talkT < a.talkDur;
function kick(a, v) { a.sqv += v * 9; }
function stepActor(a, dt) {
  a.blinkT -= dt; if (a.blinkT < -.12) a.blinkT = Math.random() < .2 ? .18 : 2 + Math.random() * 3.5;
  a.sqv += (-a.sq * 170 - a.sqv * 12) * dt; a.sq = clamp(a.sq + a.sqv * dt, -.25, .3);
  if (a.moving) a.ph += dt * (a.id === 'leo' ? 0 : 7.2 * Math.abs(a.vx) / 62 + 1.5);
  else a.ph = approach(a.ph % TAU, a.ph % TAU > Math.PI ? TAU : Math.PI * Math.round((a.ph % TAU) / Math.PI), dt * 9);
  let lx = 0, ly = 0;
  if (a.gaze) { const dx = (a.gaze.x - a.x) * a.f, dy = a.gaze.y - (a.y - 80); const d = Math.hypot(dx, dy) || 1; lx = clamp(dx / Math.max(40, d), -1, 1); ly = clamp(dy / Math.max(60, d), -1, 1); }
  a.lookX = approach(a.lookX, lx, dt * 7); a.lookY = approach(a.lookY, ly, dt * 7);
  if (a.wet > 0) a.wet = Math.max(0, a.wet - dt * .04);
}

// ----- face parts -----
// a round chalk eye. lid 0 (wide open) .. 1 (shut). brow: tilt in radians (+ = angry toward the nose), null = none
function drawEye(a, x, y, r, lid, brow, o) {
  o = o || {}; const blink = a.blinkT < 0 || lid >= 1, sd = a.seed + (o.sd || 0), ep = clamp(a.p * 4 - 3, 0, 1); if (ep <= 0) return; // the eyes go in last
  if (blink) Pen.line([x - r, y + .5, x + r, y + .8], { w: 2, seed: sd + 1, j: .3, p: a.p });
  else {
    Pen.dot(x, y, r, COL.chalk, ep);
    const c = Pen.c; c.fillStyle = COL.dark; c.globalAlpha = ep;
    c.beginPath(); const pr = r * (o.pupil || .46), px = x + a.lookX * (r - pr) * .8, py = y + a.lookY * (r - pr) * .7 + lid * r * .3;
    c.beginPath(); c.arc(px, py, pr, 0, TAU); c.fill();
    if (o.shine) { c.fillStyle = COL.chalk; c.beginPath(); c.arc(px + pr * .4, py - pr * .25, pr * .26, 0, TAU); c.fill(); c.fillStyle = COL.dark; }
    if (lid > 0) { c.beginPath(); c.rect(x - r - 1, y - r - 1, r * 2 + 2, r * 2 * lid * .62 + 1); c.fill(); Pen.line([x - r - .6, y - r + r * 2 * lid * .62, x + r + .8, y - r + r * 2 * lid * .62 + (o.droop || 0)], { w: 2.1, seed: sd + 2, j: .25, p: a.p }); }
    c.globalAlpha = 1;
  }
  if (brow != null) { const bw = r * (o.browW || 1.5), by = y - r - 3.2 + (o.browY || 0), s = Math.sin(brow) * bw; Pen.line([x - bw, by + s * -1, x + bw, by + s], { w: o.browT || 2.6, seed: sd + 3, j: .3, p: a.p }); }
}
// mouths: flat, smile, frown, o, grin, smirk, wavy. opens and shuts while talking
function drawMouth(a, x, y, w, kind) {
  const t = talking(a), open = t && Math.floor((RT - a.talkT) * 9 + a.seed) % 3 !== 0, sd = a.seed + 40, c = Pen.c;
  if (open || kind === 'o') { const rr = kind === 'o' ? w * .42 : w * .5, ry = kind === 'o' ? w * .5 : w * (.28 + .16 * Math.abs(Math.sin(RT * 13))); const pts = Pen.oval(x, y + 1, rr, ry, 9, sd, .1); Pen.fill(pts, '#0c0c0e', a.p); Pen.line(pts, { close: true, w: 1.9, seed: sd, j: .25, p: a.p }); return; }
  if (kind === 'smile') Pen.line(Pen.arc(x, y - w * .3, w * .7, w * .6, .25, Math.PI - .25, 6), { w: 2.2, seed: sd, j: .25, p: a.p });
  else if (kind === 'frown') Pen.line(Pen.arc(x, y + w * .55, w * .7, w * .55, Math.PI + .3, TAU - .3, 6), { w: 2.2, seed: sd, j: .25, p: a.p });
  else if (kind === 'grin') { const pts = [x - w, y - 1.5, x + w, y - 2.5, x + w * .7, y + w * .55, x - w * .6, y + w * .6]; Pen.fill(pts, COL.chalk, a.p * .9); Pen.line(pts, { close: true, w: 1.6, seed: sd, j: .3, p: a.p }); }
  else if (kind === 'smirk') Pen.line([x - w * .7, y + .6, x + w * .2, y + .4, x + w * .9, y - w * .5], { w: 2.2, seed: sd, j: .25, p: a.p });
  else if (kind === 'wavy') Pen.line([x - w * .8, y, x - w * .3, y - 1.6, x + w * .2, y + 1.2, x + w * .8, y - .6], { w: 2, seed: sd, j: .3, p: a.p });
  else Pen.line([x - w * .7, y, x + w * .7, y - .5], { w: 2.2, seed: sd, j: .25, p: a.p });
}
const FACES = { // lid, brow tilt, mouth
  flat: [.42, .05, 'flat'], annoyed: [.5, .38, 'flat'], wide: [0, -.25, 'o'], smile: [.2, -.12, 'smile'], sad: [.35, -.4, 'frown'], smug: [.45, .3, 'smirk'], grin: [.15, -.1, 'grin'], soft: [.3, -.2, 'smile'], worry: [.1, -.42, 'wavy'], shut: [1, 0, 'flat'], tight: [.05, -.38, 'flat']
};

// ----- legs and shoes, shared -----
function legs(a, hipW, hipY, len, o) {
  o = o || {}; const mv = a.moving && !o.still, sw = mv ? Math.sin(a.ph) : 0, cw = mv ? Math.cos(a.ph) : 0, stride = o.stride || len * .32;
  const out = [];
  for (let i = 0; i < 2; i++) {
    const s = i ? 1 : -1, fx = s * hipW + sw * stride * -s, lift = Math.max(0, cw * -s) * (len * .16), kx = (s * hipW + fx) / 2 + (mv ? 2.2 : 0) + (lift > 0 ? 2 : 0);
    out.push({ hx: s * hipW, fx, fy: -lift, kx, ky: hipY + (len - lift) * .52 });
  }
  for (const L of out) Pen.line([L.hx, hipY, L.kx, L.ky, L.fx, L.fy - (o.shoeH || 5)], { w: o.w || 3.2, seed: a.seed + 11 + (L.hx > 0 ? 3 : 0), j: .5, p: a.p });
  return out;
}
function shoe(a, L, w, h, o) {
  o = o || {}; const x = L.fx - w * .32, y = L.fy, pts = [x, y, x + .5, y - h, x + w * .5, y - h - .6, x + w * .86, y - h * .62, x + w, y - h * .2, x + w, y];
  Pen.shape(pts, { w: 2.6, seed: a.seed + 20 + (L.hx > 0 ? 5 : 0), j: .35, p: a.p, fill: o.fill });
  if (o.toe) Pen.hatch([x + w * .5, y, x + w * .5, y - h, x + w, y - h * .5, x + w, y], { gap: 2, w: 1.3, seed: a.seed + 30, p: a.p, al: .9 });
  if (o.lace) { Pen.line([x + 1.5, y - h - 1.6, x + w * .55, y - h - 2.2], { w: 1.7, col: o.lace, seed: a.seed + 31, j: .3, p: a.p }); Pen.line([x + 1.5, y - h - 4.6, x + w * .5, y - h - 5.2], { w: 1.7, col: o.lace, seed: a.seed + 32, j: .3, p: a.p }); }
}
function begin(a) { const c = Pen.c; c.save(); c.translate(a.x, a.y - a.hop); c.scale(a.f * (1 - a.sq * .5), 1 + a.sq); if (a.tilt) c.rotate(a.tilt); }
function wetDrips(a, x0, x1, y) { if (a.wet <= 0) return; for (let i = 0; i < 4; i++) { const x = lerp(x0, x1, (i + .5) / 4), k = (RT * .9 + i * .37) % 1; Pen.line([x, y + k * 14, x, y + k * 14 + 4], { w: 1.6, col: COL.blue, seed: 900 + i, j: .2, al: a.wet * (1 - k) }); } }

// ---------- VI: an ordinary kid. a green hoodie a size too big, sleeves over her hands, a backpack on one strap, a low ponytail. both eyes, a bit tired ----------
function drawVi(a) {
  const F = FACES[a.face] || FACES.flat, mv = a.moving, bob = mv ? Math.abs(Math.sin(a.ph)) * 1.6 : Math.sin(RT * 1.7) * .5, sd = a.seed, p = a.p;
  begin(a);
  // straight jeans, a bit long at the ankle, and plain sneakers with pink laces
  const L = legs(a, 5.5, -30, 30, { stride: 9, w: 2.6 });
  for (const l of L) { const s = l.hx > 0 ? 1 : -1; Pen.shape([l.hx - 4.2, -31, l.hx + 4.2, -31, l.kx + 4, l.ky, l.fx + 4.4, l.fy - 5.5, l.fx - 4.4, l.fy - 5.5, l.kx - 4, l.ky], { w: 2.5, seed: sd + 40 + s, p, j: .45 }); Pen.line([l.fx - 4, l.fy - 8.5, l.fx + 4, l.fy - 8.2], { w: 1.2, seed: sd + 42 + s, p, al: .55 }); } // the rolled hem
  shoe(a, L[0], 14, 6, { lace: COL.pink }); shoe(a, L[1], 14, 6, { lace: COL.pink });
  const c = Pen.c; c.translate(0, -bob);
  const sway = mv ? Math.sin(a.ph) * 1.2 : 0, sl = a.face === 'sad' ? 2 : 0;
  // the hood, bunched up behind her neck
  Pen.shape([-14, -58 + sl, -17, -66 + sl, -10, -71 + sl, -2, -68 + sl, -4, -61 + sl], { w: 2.6, seed: sd + 22, p, j: .4 });
  // back arm: hangs, sleeve over the hand
  Pen.line([-10, -60 + sl, -15 - sway, -48, -12 - sway, -37], { w: 3.4, seed: sd + 3, p }); Pen.shape(Pen.oval(-12 - sway, -35.5, 3.2, 2.6, 7, sd + 23, .1), { w: 2, seed: sd + 24, p });
  // the hoodie: boxy, sage green (her colour), a front pocket, a ribbed hem
  const body = [-13, -64 + sl, 12, -64 + sl, 15, -27, -15.5, -27];
  Pen.shape(body, { w: 3.1, seed: sd + 4, p });
  Pen.hatch(body, { gap: 3.2, w: 1.4, col: COL.pink, seed: sd + 5, p, al: .8 });
  Pen.line([-15, -30.5, 14.6, -30.8], { w: 1.4, seed: sd + 25, p, al: .7 }); Pen.line([-8, -38, -6, -46, 7, -46, 9, -38], { w: 1.6, seed: sd + 26, p, j: .3 });
  Pen.line([1.5, -63 + sl, 1, -53], { w: 1.5, seed: sd + 27, j: .3, p }); Pen.line([5, -63 + sl, 5.8, -54.5], { w: 1.5, seed: sd + 28, j: .3, p }); // the drawstrings, chewed
  // front arm: hand in the pocket, unless she's doing something
  if (a.pose === 'cross') { Pen.line([10, -59, 15, -48, 2, -44], { w: 3.4, seed: sd + 7, p }); Pen.line([-10, -59, -14, -46, 0, -41], { w: 3.4, seed: sd + 8, p }); }
  else if (a.pose === 'up') { Pen.line([10, -59, 18, -66, 21, -78], { w: 3.4, seed: sd + 7, p }); Pen.shape(Pen.oval(21.5, -80.5, 3, 3.2, 7, sd + 30, .1), { w: 2, seed: sd + 31, p }); }
  else Pen.line([10, -60 + sl, 14.5 + sway * .4, -50, 6, -42], { w: 3.4, seed: sd + 7, p });
  // head
  const hx = 3 + (a.lookX * 1), hy = -79 + (a.face === 'sad' ? 2 : 0), tiltH = .02 + (a.face === 'sad' ? .1 : 0) + (mv ? Math.sin(a.ph) * .025 : 0) + a.lookY * .05;
  c.save(); c.translate(hx, hy); c.rotate(tiltH);
  const lag = mv ? -1.5 + Math.sin(a.ph * 2) * 2 : Math.sin(RT * 1.3) * .6, up = mv ? Math.abs(Math.cos(a.ph)) * 2.2 : 0;
  // a short, stubby ponytail that sticks out the back and bounces. it was done in four seconds
  const pony = [-15, -7, -21 + lag * .5, -11 - up, -27 + lag, -9 - up, -29.5 + lag * 1.3, -2 - up * .5, -26 + lag * 1.4, 6 - up * .3, -24.5 + lag * 1.2, 2, -22 + lag, 5, -20 + lag * .6, -1, -15, 1];
  Pen.fill(pony, COL.dark, Math.min(1, p * 1.6)); Pen.fill(pony, COL.chalk, .2 * Math.min(1, p * 1.6)); Pen.hatch(pony, { gap: 3, w: 1.4, seed: sd + 32, p, slant: .8, al: .55 }); Pen.line(pony, { close: true, w: 2.5, seed: sd + 33, p });
  Pen.line([-17.6, -8, -17.2, 1.5], { w: 2.8, col: COL.pink, seed: sd + 34, j: .2, p });
  const head = Pen.oval(0, .5, 18.5, 17.5, 16, sd + 9, .04);
  Pen.shape(head, { w: 3, seed: sd + 10, p });
  // her hair: parted at the back, the fringe swept across her forehead to one side, ending in a point. a tuft that never lies flat
  const sw = mv ? Math.sin(a.ph * 2 + .6) * .7 : Math.sin(RT * 1.1) * .25;
  const hair = [-12.5, 11.5, -18.5, 4, -19.6, -4, -17, -12.5, -9, -18.6, 2, -19.6, 11, -17, 17, -11.5, 20 + sw * .4, -7, 19.8 + sw, -.4, 15, -6, 10.6, -8.2, 9.2 + sw * .5, -4.8, 5.5, -8.4, 0, -9.8, -6, -8.6, -7.8, 1, -8.8, 8];
  Pen.fill(hair, COL.dark, Math.min(1, p * 1.6)); Pen.fill(hair, COL.chalk, .2 * Math.min(1, p * 1.6)); Pen.hatch(hair, { gap: 2.6, w: 1.4, seed: sd + 14, p, slant: -.6, al: .6 }); Pen.line(hair, { close: true, w: 2.3, seed: sd + 15, p });
  Pen.line([-3.5, -19, -1.5 + sw * 1.5, -24.5 - up * .4, 2.5 + sw * 2, -22], { w: 2.3, seed: sd + 36, p, j: .35 }); // the tuft
  // her eyes sit low and big, a little apart; thin short brows; a small mouth; cheeks that are always a bit pink
  const ly = F[0] >= 1 ? 1 : F[0] * .5, bt = F[1] == null ? null : F[1] * .8;
  drawEye(a, 2.6, 4.2, 4.7, ly, bt, { sd: 1, pupil: .7, shine: 1, browW: 1.05, browT: 1.9, browY: .4 }); drawEye(a, 12.6, 4.4, 4.3, ly, bt == null ? null : -bt, { sd: 5, pupil: .7, shine: 1, browW: 1.05, browT: 1.9, browY: .4 });
  if (a.face === 'flat' || !a.face) drawMouth(a, 8.4, 12.4, 2.3, 'smile'); else drawMouth(a, 8.2, 12.2, 3, F[2]); // her resting face is a small almost-smile
  { const ba = a.blush ? .95 : .5, bc = '#e79a94'; for (let i = 0; i < 3; i++) { Pen.line([-3.6 + i * 1.9, 10.6, -2.4 + i * 1.9, 8.6], { w: 1.2, col: bc, seed: sd + 60 + i, j: .2, al: ba, p }); if (i < 2) Pen.line([15 + i * 1.7, 10.4, 16 + i * 1.7, 8.6], { w: 1.2, col: bc, seed: sd + 64 + i, j: .2, al: ba, p }); } }
  c.restore();
  wetDrips(a, -12, 12, -28);
  c.restore();
}

// ---------- JESS: drawn with care. a backwards cap, a big jacket, hands in her pockets. leans back like the whole street is her living room ----------
function drawJess(a) {
  const F = FACES[a.face] || FACES.soft, mv = a.moving, bob = mv ? Math.abs(Math.sin(a.ph)) * 1.5 : Math.sin(RT * 1.5 + 2) * .5, sd = a.seed, p = a.p;
  const ph = a.pose === 'phone', sad = a.face === 'sad' || a.face === 'worry';
  begin(a);
  // baggy jeans: each leg a wide tube that flares at the cuff, over a loose stance
  const L = legs(a, mv ? 5 : 7, -38, 38, { stride: 11, w: 3 });
  for (const l of L) {
    const s = l.hx > 0 ? 1 : -1, top = [l.hx - 5, -40, l.hx + 5, -40], kn = [l.kx + 5.5, l.ky, l.fx + 7, l.fy - 6, l.fx - 6, l.fy - 6, l.kx - 5.5, l.ky];
    Pen.shape([top[0], top[1], top[2], top[3]].concat(kn), { w: 2.6, seed: sd + 40 + s, p, j: .5 });
    Pen.line([l.kx - 3 * s, l.ky - 4, l.kx + 2 * s, l.ky + 3], { w: 1.2, seed: sd + 42 + s, p, al: .55 }); // a crease
  }
  shoe(a, L[0], 14, 6, { toe: true }); shoe(a, L[1], 14, 6, { toe: true });
  const c = Pen.c; c.translate(0, -bob - 38);
  // she leans back from the hips, easy. when she's sad she stops leaning
  const lean = mv ? -.03 : (sad ? .03 : -.11 + Math.sin(RT * 1.1) * .015); c.rotate(lean); c.translate(mv || sad ? 0 : 2, 38);
  const sway = mv ? Math.sin(a.ph) * 2.5 : 0;
  // a big jacket, open over a tee. dropped shoulders, sleeves too long
  const body = [-14, -72, 14, -72, 16, -36, -16, -36];
  Pen.shape(body, { w: 2.8, seed: sd + 5, p });
  Pen.hatch([-14, -72, -3, -72, -4, -36, -16, -36], { gap: 3.4, w: 1.5, col: COL.blue, seed: sd + 6, p, al: .8 }); Pen.hatch([4, -72, 14, -72, 16, -36, 5, -36], { gap: 3.4, w: 1.5, col: COL.blue, seed: sd + 7, p, al: .8 });
  Pen.line([-5, -71, 0, -64, 5, -71], { w: 1.6, seed: sd + 11, p, j: .3, al: .8 }); // the tee's collar
  // back arm: hand in her pocket
  Pen.line(mv ? [-12, -68, -17 - sway, -56, -15 - sway, -45] : [-14, -70, -23, -57, -16, -44], { w: 3.2, seed: sd + 3, p });
  // front arm: in the other pocket, or holding the phone she isn't looking at
  if (ph) Pen.line([12, -68, 18, -58, 15, -63], { w: 3.2, seed: sd + 8, p });
  else Pen.line(mv ? [12, -68, 16 + sway, -56, 14 + sway, -45] : [14, -70, 23, -57, 16, -44], { w: 3.2, seed: sd + 8, p });
  if (ph) {
    const px = 15, py = -66, bz = a.buzz && RT < a.buzz ? Math.sin(RT * 70) * .8 : 0;
    Pen.shape([px - 2.5 + bz, py - 5, px + 2.5 + bz, py - 5, px + 2.5 + bz, py + 3, px - 2.5 + bz, py + 3], { w: 1.6, seed: sd + 9, j: .2, p, still: true });
  }
  if (a.buzz && RT < a.buzz) { const px = ph ? 15 : 13, py = ph ? -66 : -44, bz = Math.sin(RT * 70) * .8; Pen.line([px + 6 + bz, py - 6, px + 9, py - 3, px + 6, py, px + 9, py + 3], { w: 1.5, col: COL.blue, seed: sd + 50 + Pen.boil, j: .3 }); Pen.line([px - 6, py - 6, px - 9, py - 3, px - 6, py, px - 9, py + 3], { w: 1.5, col: COL.blue, seed: sd + 51 + Pen.boil, j: .3 }); }
  // head: tipped a little, chin up, like she's about to say hi to someone across the street
  const hy = -88 + (a.face === 'sad' ? 2 : 0);
  c.save(); c.translate(2 + a.lookX, hy); c.rotate((a.face === 'sad' ? .12 : sad ? 0 : -.06) + a.lookY * .05);
  // hair: loose to her shoulders, flicking out at the ends
  const hs = mv ? Math.sin(a.ph) * 1.2 : Math.sin(RT * 1.3) * .3;
  const hair = [-15, -10, -19, 0, -19 + hs, 12, -23 + hs, 19, -16 + hs, 18, -9, 15, 6, 16, 14, 17, 20 + hs, 20, 17, 10, 17, -4, 12, -12];
  Pen.shape(hair, { w: 2.6, seed: sd + 60, p, j: .6 });
  for (let i = 0; i < 2; i++) Pen.line([-14 + i * 3, 2, -17 + i * 3 + hs, 15], { w: 1.3, seed: sd + 61 + i, p, j: .5, al: .6 });
  Pen.shape(Pen.oval(0, 0, 16, 15.5, 14, sd + 9, .04), { w: 2.8, seed: sd + 10, p });
  // the cap, on backwards: a dome, the peak sticking out the back, and the strap gap at the front with hair poking through
  const dome = [-15, -6, -15, -15, -9, -21.5, 1, -23.5, 10, -21, 16, -14, 17, -6, 13, -5.5, 12, -9, 7, -10, 6, -5.6, -3, -5, -10, -5.4];
  Pen.shape(dome, { w: 2.8, seed: sd + 65, p, j: .5 });
  Pen.hatch(dome, { gap: 2.6, w: 1.4, col: COL.blue, seed: sd + 67, p, al: .85 });
  Pen.line([1, -23, 0, -26], { w: 2.6, seed: sd + 69, p, j: .2 }); // the button on top
  const peak = [-13, -8.5, -27, -9.5, -32, -7, -29, -4.5, -13, -3.5];
  Pen.shape(peak, { w: 2.8, seed: sd + 68, p, j: .5 });
  Pen.line([7.5, -9, 9, -7, 10.5, -9.5, 12, -7], { w: 1.6, seed: sd + 66, p, j: .4 }); // hair through the gap
  drawEye(a, 2.5, 1, 3.9, F[0], F[1], { sd: 1 }); drawEye(a, 11.5, 1.2, 3.6, F[0], F[1] == null ? null : -F[1], { sd: 5 });
  drawMouth(a, 7.5, 9.5, 3.8, F[2]);
  c.restore();
  wetDrips(a, -14, 14, -32);
  c.restore();
}

// ---------- LEO: all legs, a beanie, a skateboard he can't stop ----------
function drawLeo(a) {
  const F = FACES[a.face] || FACES.grin, sd = a.seed, p = a.p, roll = a.onBoard, wob = roll ? Math.sin(RT * 5) * .05 * (a.moving ? 1 : .3) : 0;
  begin(a); const c = Pen.c;
  if (roll) { // the board
    Pen.line([-17, -5, 17, -5, 21, -8], { w: 3, seed: sd + 1, j: .3, p });
    Pen.shape(Pen.oval(-11, -2, 2.6, 2.6, 7, sd + 2), { w: 1.8, seed: sd + 2, j: .2, p }); Pen.shape(Pen.oval(11, -2, 2.6, 2.6, 7, sd + 3), { w: 1.8, seed: sd + 3, j: .2, p });
    c.translate(0, -7); c.rotate(wob);
  }
  const L = legs(a, 6, -46, 46, { stride: 13, still: roll, w: 3.1 });
  if (roll) { L[0].fx = -8; L[1].fx = 8; }
  shoe(a, L[0], 14, 5.5, { toe: 1 }); shoe(a, L[1], 14, 5.5, { toe: 1 });
  const bob = !roll && a.moving ? Math.abs(Math.sin(a.ph)) * 2 : Math.sin(RT * 1.4 + 1) * .5; c.translate(0, -bob);
  const fl = a.pose === 'flail' ? Math.sin(RT * 16) * 8 : roll ? Math.sin(RT * 2.4) * 3 : 0;
  Pen.line([-10, -78, roll ? -22 : -14, roll ? -74 + fl : -64, roll ? -30 : -12, roll ? -80 - fl : -50], { w: 3.1, seed: sd + 4, p });
  const body = [-11, -82, 11, -82, 12.5, -44, -12.5, -44];
  Pen.shape(body, { w: 3, seed: sd + 5, p });
  Pen.hatch([-12, -62, 12, -62, 12.3, -54, -12.3, -54], { gap: 2.4, w: 1.6, col: COL.leo, seed: sd + 6, p });
  Pen.line([-4, -80, 0, -74, 4, -80], { w: 1.8, seed: sd + 7, j: .3, p });
  Pen.line([10, -78, roll ? 22 : 14, roll ? -76 - fl : -64, roll ? 31 : 13, roll ? -72 + fl : -50], { w: 3.1, seed: sd + 8, p });
  c.save(); c.translate(1 + a.lookX, -97); c.rotate(-wob * 2 + a.lookY * .05);
  Pen.shape(Pen.oval(0, 0, 14.5, 15, 14, sd + 9, .05), { w: 2.9, seed: sd + 10, p });
  drawEye(a, .5, 0, 3.6, F[0], null, { sd: 1 }); drawEye(a, 10.5, .3, 3.6, F[0], null, { sd: 5 });
  drawMouth(a, 6, 8.5, 5, F[2]);
  const bean = [-15.5, -3, -14.5, -12, -8, -18.5, 1, -20.5, 9, -18, 14.5, -11, 15.5, -4];
  Pen.fill(bean, COL.dark, Math.min(1, p * 1.6)); Pen.hatch(bean, { gap: 3, w: 1.5, seed: sd + 11, p, al: .8 }); Pen.line(bean, { close: true, w: 2.8, seed: sd + 12, p });
  Pen.line([-15.5, -6, 0, -7.5, 15.5, -6.5], { w: 3, col: COL.leo, seed: sd + 13, j: .3, p });
  Pen.line([-14, -1, -16, 6], { w: 2, seed: sd + 14, j: .3, p }); Pen.line([-11, -1, -12.5, 7], { w: 2, seed: sd + 15, j: .3, p });
  c.restore();
  wetDrips(a, -12, 12, -40);
  c.restore();
}

// ---------- BRAD: a fridge in a letter jacket. small eyes, big opinion of his hair ----------
function drawBrad(a) {
  const F = FACES[a.face] || FACES.smug, sd = a.seed, p = a.p, mv = a.moving, bob = mv ? Math.abs(Math.sin(a.ph)) * 1.5 : Math.sin(RT * 1.2 + 4) * .6;
  begin(a); const c = Pen.c;
  const L = legs(a, 9, -30, 30, { stride: 8, w: 4 });
  shoe(a, L[0], 17, 7, {}); shoe(a, L[1], 17, 7, {});
  c.translate(0, -bob);
  const droop = a.wet > .2 ? 1 : 0;
  Pen.line([-21, -78, -27, -58, -24, -40], { w: 4.2, seed: sd + 3, p });
  const body = [-22, -84, 22, -84, 24, -28, -24, -28];
  Pen.shape(body, { w: 3.4, seed: sd + 4, p });
  Pen.hatch([-22, -84, -8, -84, -9, -28, -24, -28], { gap: 3.4, w: 2, col: COL.brad, seed: sd + 5, p }); Pen.hatch([9, -84, 22, -84, 24, -28, 10, -28], { gap: 3.4, w: 2, col: COL.brad, seed: sd + 6, p });
  c.save(); c.scale(a.f, 1); Pen.line([-3, -70, -3, -50], { w: 2.6, seed: sd + 7, j: .3, p }); Pen.line([-3, -70, 3, -68, 4, -62, -2, -60, 5, -58, 5, -52, -3, -50], { w: 2.4, seed: sd + 8, j: .3, p }); c.restore(); // the B always reads the right way round
  if (a.pose === 'comb') { const k = Math.sin(RT * 6) * 3; Pen.line([21, -78, 30, -92, 16 + k, -122], { w: 4.2, seed: sd + 9, p }); Pen.line([13 + k, -124, 21 + k, -122], { w: 2, col: COL.gold, seed: sd + 16, j: .2, p }); }
  else if (a.pose === 'point') Pen.line([21, -78, 32, -74, 44, -78], { w: 4.2, seed: sd + 9, p });
  else if (a.pose === 'swat') { const k = Math.sin(RT * 11) * 8; Pen.line([21, -78, 33, -98, 20 + k, -120], { w: 4.2, seed: sd + 9, p }); }
  else Pen.line([21, -78, 27, -58, 24, -40], { w: 4.2, seed: sd + 9, p });
  c.save(); c.translate(2 + a.lookX, -102); c.rotate(a.lookY * .04 + (droop ? .08 : 0) + (a.nod ? Math.sin(RT * 4.2) * .06 : 0));
  const head = [-15, 16, -17, 0, -15, -13, -6, -19, 8, -19, 16, -12, 18, 2, 15, 16, 2, 20];
  Pen.shape(head, { w: 3.3, seed: sd + 10, p });
  // the hair. his whole personality
  if (droop) for (let i = 0; i < 5; i++) Pen.line([-11 + i * 6, -18, -12 + i * 6, -9 + (i % 2) * 3], { w: 2.4, seed: sd + 20 + i, j: .4 });
  else for (let i = 0; i < 6; i++) Pen.line([-11 + i * 5, -18, -10 + i * 5 + 2, -30 - (i % 2) * 3 - (i === 3 ? 3 : 0)], { w: 2.4, seed: sd + 20 + i, j: .4, p });
  drawEye(a, 5, -2, 2.9, F[0], null, { sd: 1 }); drawEye(a, 12.5, -1.8, 2.9, F[0], null, { sd: 5 });
  const bt = F[1] || 0; Pen.line([0, -8.5 - bt * 3, 16.5, -7.5 + bt * 2.5], { w: 3.2, seed: sd + 11, j: .3, p });
  drawMouth(a, 9, 9, 5, F[2]);
  c.restore();
  wetDrips(a, -22, 22, -26);
  c.restore();
}

const DRAW = { vi: drawVi, jess: drawJess, leo: drawLeo, brad: drawBrad };
const HEADTOP = { vi: 106, jess: 116, leo: 126, brad: 136 };
function drawActor(a) { if (a.born && a.p > 0) DRAW[a.id](a); }
