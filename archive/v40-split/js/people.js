'use strict';
// the diary screen, one procedural body for everyone, held things, speech bubbles, little effects
// ---------- Dear Nobody · "tuesday morning" diary test: core ----------
// the diary is the whole screen. vi writes the morning as it happens; you play inside her scribbles.
const ACC = { pink: cv('--pink') || '#e8a0ae', lav: cv('--lav') || '#ad9fe3', cyan: cv('--cyan') || '#86bccb', yel: cv('--yel') || '#eedc8f', lime: cv('--lime') || '#b5d86a' }; // v39: leo gets lime, so he never melts into vi's violet
const cvs = document.getElementById('game'), ctxMain = cvs.getContext('2d'); let ctx = ctxMain; Pen.c = ctx;
const inkC = document.createElement('canvas'), inkX = inkC.getContext('2d');
const PW = 400, PH = 680, TOP = 86, BOT = 668, LX = 54, RX = 390;
let W = 0, H = 0, DPR = 1, SAFE = { t: 0, r: 0, b: 0, l: 0 }, touchMode = matchMedia('(pointer: coarse)').matches;
let state = 'title', RT = 0, T = 0, turn = null, snapC = null, fontsReady = false, LAY = null, endT = 0, fx = [];
let FREEZE = null; // when set, everything drawn uses this wobble frame: a finished scribble stops moving
const BOIL = { env: 1.2, char: 4, text: 2, fx: 7 };
const ENVINK = '#c2bdb3'; // v14: backdrop ink, about a fifth dimmer than people
function boil(kind) { Pen.boil = FREEZE != null ? FREEZE : Math.floor(RT * (RM ? 1 : BOIL[kind])); }
const depth = () => 1;
function mkActor(id, x, y, o) {
  return Object.assign({ id, x, y, f: 1, ph: 0, moving: false, mood: 'fine', anim: null, animT: 0, animDur: 0, pose: null,
    blinkT: 1 + Math.random() * 3, fidT: 2 + Math.random() * 4, fid: 0, sit: null, bubble: null, held: null, hop: 0, seed: strHash(id) % 997, scale: .8 }, o || {});
}
function anim(a, name, dur) { if (!a) return; a.anim = name; a.animT = 0; a.animDur = dur || 1.6; const k = SQK[name]; if (k) kick(a, k); }
// v28: every body is a little rubbery. a kick stretches (+) or squashes (-) it, and a spring brings it back with a wobble.
const SQK = { startle: .3, o: .16, wink: .05, cheer: .2, jump: .2, laugh: -.12, embar: -.12, annoyed: -.1, cross: -.06, sad: -.14, sigh: -.16, flex: .14, stretch: .2, scold: .08, drama: .1, shrug: .1, hair: .06, nod: .05, guitar: .08, wave: .06, photo: .05 };
function kick(a, v) { if (a) a.sqv = (a.sqv || 0) + v * 9; }
function stepActor(a, dt) {
  a.blinkT -= dt * (a.id === 'vi' && !a.moving ? .75 : 1); // v31: vi blinks slow when she's bored
  if (a.blinkT < -.13) a.blinkT = Math.random() < .22 ? .16 : 1.8 + Math.random() * 3.8; // sometimes a double blink
  if (a.turnT && a.turnT !== a.tbT && RT - a.turnT < .05) { a.tbT = a.turnT; if (a.blinkT > 0) a.blinkT = 0; } // a blink on every head turn
  a.fidT -= dt; if (a.fidT < 0) { a.fid = 1.7; a.fidT = 5 + Math.random() * 6; } if (a.fid > 0) a.fid -= dt;
  if (a.anim) { a.animT += dt; if (a.animT > a.animDur) a.anim = null; }
  if (a.hop > 0) a.hop = Math.max(0, a.hop - dt * 40);
  // v29: where the eyes go. a target in front: look ahead (+1); behind: side-eye back (-1). sometimes they just glance.
  let tl = 0, tu = 0;
  if (a.lookAt && RT < a.lookAt.until) { const d = Math.sign(a.lookAt.x - a.x) * (a.f || 1); tl = d || 0; }
  else { if (RT > (a.glT || 0)) { a.glT = RT + 1.8 + Math.random() * 3.5; a.glV = Math.random() < .5 ? 0 : (Math.random() * 2 - 1) * .8; a.glE = RT + .5 + Math.random() * .8; } if (RT < (a.glE || 0)) tl = a.glV || 0; }
  if (a.anim === 'annoyed' && (a.id === 'vi' || a.id === 'jess')) { tu = -1; tl = .3; } // the eye roll
  if (a.anim === 'sigh' || a.anim === 'embar' || a.anim === 'sad') tu = .8;
  a.lookL = approach(a.lookL || 0, tl, dt * 9); a.lookU = approach(a.lookU || 0, tu, dt * 7);
  // v28: the spring. laughing keeps bouncing, a nod keeps nodding, landing squashes, starting to walk leans in.
  const air = (a.hy || 0) > 2; if (a.wasAir && !air) kick(a, -.22); a.wasAir = air;
  if (a.moving && !a.wasMoving) kick(a, -.06); a.wasMoving = a.moving;
  if (a.anim === 'laugh' && Math.floor(a.animT * 7) !== a.lb) { a.lb = Math.floor(a.animT * 7); kick(a, -.06); }
  if ((a.anim === 'nod' || a.anim === 'guitar') && Math.floor(a.animT * 4.4) !== a.lb) { a.lb = Math.floor(a.animT * 4.4); kick(a, a.anim === 'guitar' ? -.07 : -.045); }
  a.sqv = (a.sqv || 0) + (-(a.sq || 0) * 190 - (a.sqv || 0) * 11) * dt; a.sq = clamp((a.sq || 0) + a.sqv * dt, -.3, .35);
}
// ---------- people: one procedural body, six silhouettes ----------
// every character is the same rig (legs, torso, arms, head) with its own proportions, hair, clothes, accent and fidget.
const CH = 1.62;
const LOOK = {
  vi:   { leg: 22, tor: 21, head: 10.5, sh: 7, hip: 8, hair: 'vi', top: 'hoodie', acc: 'pink' },
  jess: { leg: 22, tor: 20, head: 10, sh: 6.5, hip: 7, hair: 'curly', top: 'cardi', acc: 'cyan' },
  leo:  { leg: 29, tor: 25, head: 10, sh: 7.5, hip: 7, hair: 'beanie', top: 'hoodie', acc: 'lime' },
  dana: { leg: 24, tor: 20, head: 9.5, sh: 6.5, hip: 7, hair: 'pony', top: 'tee' },
  theo: { leg: 13, tor: 14, head: 10, sh: 5.5, hip: 5.5, hair: 'spiky', top: 'tee', acc: 'yel' },
  mom:  { leg: 25, tor: 24, head: 10, sh: 7, hip: 8.5, hair: 'bun', top: 'cardi', glasses: 1 },
  x:    { leg: 22, tor: 21, head: 10, sh: 6.5, hip: 7, hair: 'plain', top: 'tee' },
  xtall:{ leg: 27, tor: 23, head: 10, sh: 7.5, hip: 7, hair: 'plain', top: 'hoodie' },
  lady: { leg: 24, tor: 25, head: 10, sh: 8, hip: 10, hair: 'net', top: 'cardi' }
};
const NAME = { vi: 'vi', jess: 'jess', leo: 'leo', dana: 'dana', theo: 'theo', mom: 'mom', cat: 'socks' };
const tinyK = a => { const k = a.animT / a.animDur; return k < .1 ? lerp(1, .6, k / .1) : k > .86 ? lerp(.6, 1, (k - .86) / .14) : .6; };
const lookOf = a => LOOK[a.look || a.id] || LOOK.x;
function scaleOf(a) { return depth(a.y) * CH * (a.scale || 1) * (a.anim === 'tiny' ? tinyK(a) : 1); }
function charH(a) { if (a.id === 'cat') return 26 * scaleOf(a); const L = lookOf(a); return ((a.sit ? 0 : L.leg) + L.tor + L.head * 2 + 2) * scaleOf(a) * (1 - .44 * ckOf(a)); }
const talking = a => a.bubble && RT - a.bubble.t0 < .3 + a.bubble.len / 30;

function drawChar(a) {
  if (a.id === 'cat') return drawCat(a);
  if (typeof CAST2 !== 'undefined' && CAST2[a.id] && a.sit !== 'floor') return CAST2[a.id](a); // v20: the cast, take two
  if (MAIN4[a.id] && a.sit !== 'floor') return drawChar2(a);
  const L = lookOf(a), s = scaleOf(a), col = a.faint ? DIM : INK, al = a.faint ? .55 : 1, an = a.anim, sd = a.seed, c = ctx;
  boil(a.faint ? 'env' : 'char');
  c.save(); c.translate(a.x, a.y - a.hop); c.scale(s * a.f, s);
  let lean = 0;
  if (an === 'drama') lean = -.24 * Math.min(1, a.animT * 5);
  if (an === 'laugh') { c.translate(Math.sin(a.animT * 40) * 1.1, 0); lean = -.07; }
  if (an === 'dead') { c.rotate(-Math.PI / 2 * Math.min(1, a.animT * 4)); c.translate(0, -L.sh); }
  if (an === 'sad' || a.mood === 'sad' && !an) lean = .06;
  c.rotate(lean);
  const sit = a.sit, mv = a.moving, ph = a.ph, sw = mv ? Math.sin(ph) : 0, br = Math.sin(T * 2.1 + sd) * .55;
  const hipY = sit ? 0 : -L.leg, shY = hipY - L.tor + br, r = L.head;
  let hx = .8, hy = shY - r - 1.5;
  // ---- legs ----
  Pen.begin(sd * 7 + 1, .5);
  const legs = [];
  if (sit === 'floor') { legs.push([-3, 0, 6, -2, L.leg * .9, 0], [3, 0, 10, -1, L.leg * .95 + 2, 1]); }
  else if (sit) { legs.push([-2.5, 0, L.leg * .45, 1, L.leg * .45 - 1, L.leg * .5], [2.5, 0, L.leg * .5, 2, L.leg * .5, L.leg * .5]); }
  else {
    const l1 = mv ? Math.max(0, Math.cos(ph)) * 3 : 0, l2 = mv ? Math.max(0, -Math.cos(ph)) * 3 : 0, fx1 = -2.5 + sw * L.leg * .33, fx2 = 2.5 - sw * L.leg * .33;
    legs.push([-2.5, hipY, (fx1 - 2.5) / 2 + .8, hipY + L.leg * .5, fx1, -l1], [2.5, hipY, (fx2 + 2.5) / 2 + .8, hipY + L.leg * .5, fx2, -l2]);
  }
  for (const g of legs) Pen.poly(g);
  Pen.draw(1, col, 1.65, al);
  legs.forEach((g, i) => { // shoes
    const fx = g[4], fy = g[5];
    if (a.noShoe && i === 1) { Pen.begin(sd + 40, .3).circ(fx + 2, fy - 1, 2.6, 1.6); Pen.draw(1, col, 1.5, al); return; }
    Pen.begin(sd + 41 + i, .3).line(fx - 1, fy, fx + 6, fy, 0).line(fx + 6, fy, fx + 5, fy - 2.5, 0); Pen.draw(1, col, 1.9, al);
    if (a.id === 'vi') { fillPoly([fx, fy - 2.5, fx + 2, fy - 2.5, fx + 2, fy - .5, fx, fy - .5], col, al * .9); fillPoly([fx + 3, fy - 2.5, fx + 5, fy - 2.5, fx + 5, fy - .5, fx + 3, fy - .5], col, al * .9); }
  });
  // ---- torso ----
  const top = L.top, sh = an === 'sad' || a.mood === 'sad' ? L.sh * .88 : L.sh;
  const tor = top === 'hoodie' ? [-sh, shY, sh, shY, L.hip + 2.5, hipY + 3, -L.hip - 2.5, hipY + 3]
    : top === 'cardi' ? [-sh, shY, sh, shY, L.hip + 1, hipY + 4, -L.hip - 1, hipY + 4] : [-sh, shY, sh, shY, L.hip, hipY + 1, -L.hip, hipY + 1];
  fillPoly(tor, PAPER, al);
  Pen.begin(sd * 7 + 2, .5).poly(tor, true);
  if (top === 'hoodie') { Pen.line(-4, hipY - 3, 4, hipY - 3, 0).line(-4, hipY - 3, -5, hipY + 2, 0).line(4, hipY - 3, 5, hipY + 2, 0).circ(-3, shY + 1, 6.5, 3.8, Math.PI * .95, Math.PI * 1.9); if (!a.headphones) Pen.line(-1.5, shY + 1, -2, shY + 7, 0).line(1.5, shY + 1, 2, shY + 7, 0); }
  else if (top === 'cardi') { Pen.line(1.2, shY + 1, 2.5, hipY + 4, 0).line(-1.2, shY + 1, -2.5, hipY + 4, 0); }
  else Pen.circ(.5, shY, 3, 2, .2, Math.PI - .2);
  Pen.draw(1, col, 1.65, al);
  if (a.id === 'theo') { Pen.begin(sd + 50, .4).circ(1, shY + L.tor * .55, 3.2, 2).line(3, shY + L.tor * .4, 4.5, shY + L.tor * .25, 0).line(-2, shY + L.tor * .6, -4.5, shY + L.tor * .5, 0); Pen.draw(1, ACC.yel, 1.5, al); }
  if (a.fry) { Pen.begin(sd + 51, .3).line(-6, shY + 1, -9, shY - 7, 0); Pen.draw(1, ACC.yel, 2.4, al); }
  // ---- arms ----
  const A = armPose(a, L, hipY, shY, sh, hx, hy, r, sw);
  Pen.begin(sd * 7 + 3, .5);
  for (const g of A) Pen.poly([g[0], g[1], g[2], g[3], g[4], g[5]]);
  Pen.draw(1, col, 1.65, al);
  if (top === 'hoodie' || top === 'cardi') for (const g of A) { Pen.begin(sd + 60 + g[0] | 0, .3).circ(g[4], g[5], 1.6); Pen.draw(1, col, 1.4, al); }
  if (an === 'roar') for (const g of A) { Pen.begin(sd + 70, .3).line(g[4], g[5], g[4] + 2, g[5] - 3, 0).line(g[4], g[5], g[4] + 3, g[5] - 1, 0); Pen.draw(1, col, 1.3, al); }
  if (a.held) drawItem(a.held, A[1][4] + 2, A[1][5] - 1, al);
  // ---- head ----
  let hdx = 0, hdy = 0, rot = 0;
  if (an === 'sad' || a.mood === 'sad' && !an) { hdx = 1.5; hdy = 2.5; rot = .28; }
  if (an === 'laugh') rot = -.3; if (an === 'drama') rot = -.4; if (an === 'listen' || a.listening) rot = .16;
  if (an === 'startle') hdy = -1.5;
  if (a.lean) { rot = .5; hdx = 3.5; hdy = 3; }
  if (an === 'nod') rot = Math.sin(a.animT * 9) * .12;
  if (an === 'shake') rot = 0, hdx = Math.sin(a.animT * 14) * 1.4;
  c.save(); c.translate(hx + hdx, hy + hdy); c.rotate(rot);
  drawHead(a, L, r, col, al);
  c.restore();
  if (a.headphones) { Pen.begin(sd + 80, .3).circ(.5, shY - 1.5, 7, 3.2, .15, Math.PI - .15).rect(-8, shY - 5, 3, 5).rect(6, shY - 5, 3, 5); Pen.draw(1, col, 1.6, al); }
  if (a.id === 'jess') { Pen.begin(sd + 81, .4).poly([hx - 2, hy + 5, hx - 4, shY + 4, -3, shY + L.tor * .6, L.hip - 1, hipY - 3]); Pen.draw(1, ACC.cyan, 1.3, al); }
  c.restore();
  // effects that should not be mirrored
  const top0 = a.y - a.hop - charH(a);
  if (an === 'laugh' && !a.faint) { boil('fx'); Hand.write(c, 'ha', a.x + 14 * s, top0 + 6 - (a.animT * 8 % 8), 14 * s, null, { col: DIM, seed: sd + Math.floor(a.animT * 3) }); }
  if (an === 'tiny') { boil('fx'); Pen.begin(sd + 90, .5).heart(a.x + 10 * s * a.f, top0 + 2, 3); Pen.draw(1, ACC.cyan, 1.3); Pen.begin(sd + 91, 1.4).scribble(a.x, top0 - 10, 9, 14); Pen.draw(1, RED, 1.6, .9); }
  if (an === 'startle' && !a.faint) { boil('fx'); Hand.write(c, '!', a.x + 6 * a.f, top0 - 4, 26, null, { face: FACE.scrawl, seed: sd }); }
  if (an === 'annoyed' && !a.faint) { boil('fx'); Pen.begin(sd + 92, 1).scribble(a.x, top0 - 6, 7, 10); Pen.draw(1, DIM, 1.4); }
}
function armPose(a, L, hipY, shY, sh, hx, hy, r, sw) {
  const an = a.anim, sit = a.sit, B = [-sh + 1, shY + 2], F = [sh - 1, shY + 2];
  const mk = (s, e, h) => [s[0], s[1], e[0], e[1], h[0], h[1]];
  const hang = (side, dx) => mk(side < 0 ? B : F, [side * (sh + 2) + dx * .5, shY + L.tor * .5], [side * (sh + 1) + dx, hipY - 1 - (sit ? 2 : 0)]);
  let back = hang(-1, -sw * 4), front = hang(1, sw * 4);
  if (sit && sit !== 'floor') { back = mk(B, [-sh - 1, shY + L.tor * .6], [-2, -3]); front = mk(F, [sh + 3, shY + L.tor * .6], [sh + 4, -3]); }
  if (sit === 'floor') { back = mk(B, [-sh - 2, shY + L.tor * .6], [-sh, -2]); front = mk(F, [sh + 3, shY + L.tor * .5], [sh + 6, -3]); }
  const fid = a.fid > 0 && !a.moving && !an;
  if (a.held && !an) front = mk(F, [sh + 4, shY + L.tor * .45], [sh + 8, shY + L.tor * .62]);
  if (an === 'cross' || an === 'annoyed' || (!an && !a.held && a.pose === 'cross')) { back = mk(B, [-sh - 2, shY + L.tor * .55], [3, shY + L.tor * .42]); front = mk(F, [sh + 2, shY + L.tor * .5], [-3, shY + L.tor * .48]); }
  if (an === 'listen' || a.listening || (!an && a.pose === 'pockets')) { back = mk(B, [-sh - 3, shY + L.tor * .55], [-L.hip + 1, hipY - 3]); front = mk(F, [sh + 3, shY + L.tor * .55], [L.hip - 1, hipY - 3]); }
  if (an === 'drama') { front = mk(F, [sh + 9, shY - 3], [hx + r * .5, hy - r * .35]); back = mk(B, [-sh - 7, shY + 4], [-sh - 13, shY + 9]); }
  if (an === 'laugh') { back = mk(B, [-sh - 3, shY + L.tor * .5], [-2, hipY - 5]); front = mk(F, [sh + 3, shY + L.tor * .5], [2, hipY - 5]); }
  if (an === 'embar') front = mk(F, [sh + 6, shY - 5], [hx - 2, hy + r * .9]);
  if (an === 'startle' || an === 'roar' || an === 'cheer') { const w = an === 'cheer' ? Math.sin(a.animT * 14) * 2 : 0; back = mk(B, [-sh - 5, shY - 3], [-sh - 6 + w, shY - 11]); front = mk(F, [sh + 5, shY - 3], [sh + 6 - w, shY - 11]); }
  if (an === 'eat') { const up = Math.sin(a.animT * 6) > 0; front = up ? mk(F, [sh + 6, shY + 2], [hx + r * .45, hy + r * .55]) : mk(F, [sh + 4, shY + L.tor * .45], [sh + 7, shY + L.tor * .62]); }
  if (an === 'wave') { const w = Math.sin(a.animT * 12) * 3; front = mk(F, [sh + 6, shY - 3], [sh + 8 + w, shY - 13]); }
  if (an === 'throw') { const k = Math.min(1, a.animT * 4); front = mk(F, [sh + 6, shY - 4 * k], [sh + 6 + 8 * k, shY - 10 + 6 * k]); }
  if (an === 'give') front = mk(F, [sh + 6, shY + L.tor * .35], [sh + 13, shY + L.tor * .4]);
  if (an === 'scold') { const w = Math.sin(a.animT * 14) * 2.5; front = mk(F, [sh + 6, shY - 2], [sh + 9 + w, shY - 13]); back = mk(B, [-sh - 3, shY + L.tor * .5], [-L.hip, hipY - 2]); }
  if (an === 'comb') front = mk(F, [sh + 6, shY - 5], [r * .3 + Math.sin(a.animT * 7) * 3, shY - r * 2.1]);
  if (an === 'phone') front = mk(F, [sh + 4, shY + L.tor * .45], [sh + 4, shY + 2]);
  if (an === 'photo') { front = mk(F, [sh + 6, shY + 1], [sh + 10, shY - 6]); back = mk(B, [-sh + 2, shY + 4], [sh + 7, shY - 5]); }
  if (an === 'fix') front = mk(F, [sh + 7, shY - 3], [sh + 14, shY - 12]);
  if (an === 'noogie') { const w = Math.sin(a.animT * 24) * 1.5; front = mk(F, [sh + 8, shY + 1], [sh + 15 + w, shY + 4]); back = mk(B, [-sh + 3, shY + 3], [sh + 10, shY + 7]); }
  if (an === 'jump') { back = mk(B, [-sh - 5, shY - 2], [-sh - 7, shY - 9]); front = mk(F, [sh + 5, shY - 2], [sh + 7, shY - 9]); }
  if (a.running && a.moving && !an) { const q = Math.sin(a.ph) * 6; back = mk(B, [-sh - 2 - q * .4, shY + L.tor * .4], [-sh + 2 - q, shY + L.tor * .3]); front = mk(F, [sh + 2 + q * .4, shY + L.tor * .4], [sh + 5 + q, shY + L.tor * .3]); }
  if (an === 'poke') { const k = Math.sin(a.animT * 16) * 2; front = mk(F, [sh + 6, shY + L.tor * .3], [sh + 14 + k, shY + L.tor * .3]); }
  if (an === 'drum' || (fid && a.id === 'leo')) { const b1 = Math.abs(Math.sin(T * 14)) * 3, b2 = Math.abs(Math.cos(T * 14)) * 3; back = mk(B, [-sh - 1, shY + L.tor * .6], [-1, (sit ? -3 : hipY - 6) - b1]); front = mk(F, [sh + 3, shY + L.tor * .6], [sh + 5, (sit ? -3 : hipY - 6) - b2]); }
  // v28: new bits of business
  if (an === 'flex') { const p = Math.sin(a.animT * 10) * 1.2; back = mk(B, [-sh - 8, shY + 2], [-sh - 6, shY - 8 - p]); front = mk(F, [sh + 8, shY + 2], [sh + 6, shY - 8 + p]); }
  if (an === 'guitar') { const st = Math.sin(a.animT * 22) * 3; back = mk(B, [-sh + 2, shY + L.tor * .5], [3 + st * .4, hipY - 5 + st]); front = mk(F, [sh + 5, shY + 3], [sh + 13, shY + 1]); }
  if (an === 'shrug') { back = mk(B, [-sh - 4, shY + L.tor * .45], [-sh - 10, shY + L.tor * .25]); front = mk(F, [sh + 4, shY + L.tor * .45], [sh + 10, shY + L.tor * .25]); }
  if (an === 'hair') back = mk(B, [-sh - 5, shY - 3], [hx - r * .5 + Math.sin(a.animT * 8) * 1.5, hy - r * .7]);
  if (an === 'stretch') { back = mk(B, [-sh - 3, shY - 9], [-sh + 1, shY - 19]); front = mk(F, [sh + 3, shY - 9], [sh - 1, shY - 19]); }
  if (an === 'sigh') { back = mk(B, [-sh - 1, shY + L.tor * .6 + 2], [-sh, hipY + 1]); front = mk(F, [sh + 1, shY + L.tor * .6 + 2], [sh, hipY + 1]); }
  if (fid && !a.held) {
    if (a.id === 'vi') front = mk(F, [sh + 6, shY - 3], [hx + r * .55, hy - r * .4]);
    if (a.id === 'jess') back = mk(B, [-sh - 4, shY - 2], [hx - r * .3, hy + r * .2]);
    if (a.id === 'mom') { const b = Math.sin(T * 10) > 0 ? 1 : 0; back = mk(B, [-sh - 3, shY + L.tor * .5], [-L.hip - 1, hipY - 1 - b * 3]); front = mk(F, [sh + 3, shY + L.tor * .5], [L.hip + 1, hipY - 1 - (1 - b) * 3]); }
    if (a.id === 'dana') back = mk(B, [-sh - 4, shY - 4], [-r * .7, hy - r * .4]);
  }
  return [back, front];
}
function drawHead(a, L, r, col, al) {
  const c = ctx, an = a.anim, sd = a.seed, hair = L.hair, k = r / 10.5;
  // hair behind the head
  if (hair === 'curly') {
    Pen.begin(sd + 100, .5);
    for (let i = 0; i < 11; i++) { const g = Math.PI * (.55 + i * .13), rr = r * (1.05 + (i % 3) * .1); fillCirc(Math.cos(g) * rr, Math.sin(g) * rr, r * .42, PAPER, al); Pen.circ(Math.cos(g) * rr, Math.sin(g) * rr, r * .42); }
    Pen.draw(1, col, 1.6, al);
  }
  if (hair === 'pony') {
    const swg = Math.sin(T * 3 + sd) * 1.5 + (a.fid > 0 ? Math.sin(a.fid * 9) * 5 : 0);
    Pen.begin(sd + 101, .5).poly([-r * .4, -r * .95, -r * 1.3, -r * 1.25, -r * 1.75 + swg, -r * .2, -r * 1.55 + swg, r * .9]).poly([-r * .5, -r * .9, -r * 1.15, -r * .7, -r * 1.35 + swg, r * .6]);
    Pen.draw(1, col, 1.45, al);
  }
  if (hair === 'bun') { fillCirc(-r * .55, -r * 1.05, r * .48, PAPER, al); Pen.begin(sd + 102, .4).circ(-r * .55, -r * 1.05, r * .48); Pen.draw(1, col, 1.6, al); }
  // the head itself
  fillCirc(0, 0, r, PAPER, al);
  Pen.begin(sd + 103, .45).circ(0, 0, r); Pen.draw(1, col, 1.5, al);
  // face
  const blink = a.blinkT < 0, happy = an === 'laugh' || an === 'cheer', e1 = [r * .05, -r * .02], e2 = [r * .5, -r * .04];
  const eyes = hair === 'vi' ? [e1] : [e1, e2];
  Pen.begin(sd + 104 + (blink ? 1 : 0), .3);
  for (const e of eyes) {
    if (happy) Pen.circ(e[0], e[1] + 1, 1.8, 1.4, Math.PI * 1.1, Math.PI * 1.9);
    else if (blink || an === 'dead' || a.lean) Pen.line(e[0] - 1.6, e[1] + .4, e[0] + 1.6, e[1] + .4, 0);
  }
  if (an === 'annoyed' || an === 'cross' && a.id !== 'dana') for (const e of eyes) Pen.line(e[0] - 2, e[1] - 4, e[0] + 2, e[1] - 2.6, 0);
  if (an === 'sad' || a.mood === 'sad') for (const e of eyes) Pen.line(e[0] - 2, e[1] - 2.8, e[0] + 2, e[1] - 4, 0);
  // mouth
  const mx = r * .32, my = r * .5, open = talking(a) && Math.floor(RT * 9) % 2 === 0;
  if (an === 'laugh' || an === 'roar' || an === 'cheer' || open) { Pen.circ(mx, my, 2.3, open ? 1.6 : 2.4, 0, TAU); }
  else if (an === 'startle' || an === 'o') Pen.circ(mx, my, 1.5, 1.6, 0, TAU);
  else if (an === 'sad' || a.mood === 'sad' || an === 'tiny') Pen.circ(mx, my + 1.8, 2.6, 1.6, Math.PI * 1.15, Math.PI * 1.85);
  else if (a.mood === 'happy' || an === 'smile' || a.lean) Pen.circ(mx, my - 1.4, 2.8, 2, Math.PI * .15, Math.PI * .85);
  else if (an === 'eat') Pen.circ(mx, my, 1.8, 1.2 + Math.abs(Math.sin(a.animT * 12)), 0, TAU);
  else Pen.line(mx - 2, my, mx + 2.2, my - .3, 0);
  Pen.draw(1, col, 1.5, al);
  if (!happy && !blink && an !== 'dead' && !a.lean) for (const e of eyes) fillCirc(e[0], e[1] + .3, 1.3, col, al);
  if (L.glasses) { Pen.begin(sd + 106, .25).circ(e1[0], e1[1], 2.7).circ(e2[0], e2[1], 2.7).line(e1[0] + 2.6, e1[1], e2[0] - 2.6, e2[1], 0).line(e1[0] - 2.7, e1[1], -r * .7, e1[1] - 1, 0); Pen.draw(1, col, 1.2, al); }
  if (an === 'embar' || a.blush) { Pen.begin(sd + 107, .3).line(r * .35, r * .25, r * .55, r * .18, 0).line(r * .5, r * .3, r * .7, r * .23, 0).line(r * .65, r * .32, r * .85, r * .26, 0); Pen.draw(1, ACC.pink, 1.3, al); }
  // hair in front
  if (hair === 'vi') {
    const P = [-11.5, 19, -12.6, 5, -12, -2, -9, -9, -2, -12.5, 6, -11.2, 10.5, -5, 11.6, 4, 11, 15, 8.4, 15.5, 8, 3, 5.5, 1.5, 3, -1.5, 0, -4, -4, -3.5, -6.5, 1, -7.6, 9, -7.2, 20]; // v18: long and straight, past her shoulders, fringe over one eye
    const hp = P.map(v => v * k);
    fillPoly(hp, PAPER, al);
    c.save(); c.beginPath(); c.moveTo(hp[0], hp[1]); for (let i = 2; i < hp.length; i += 2) c.lineTo(hp[i], hp[i + 1]); c.closePath(); c.clip();
    Pen.begin(sd + 108, .35).hatch(-r * 1.3, -r * 1.3, r * 2.6, r * 2.4, 2.5); Pen.draw(1, col, 1, al * .85);
    c.restore();
    Pen.begin(sd + 109, .4).poly(hp, true); Pen.draw(1, col, 1.45, al);
    Pen.begin(sd + 110, .3).star(-r * .45, -r * .68, 2.7); Pen.draw(1, ACC.pink, 1.6, al);
  } else if (hair === 'beanie') {
    const dome = [-r * 1.08, -r * .05]; for (let i = 0; i <= 10; i++) { const g = Math.PI * (1 + i / 10); dome.push(Math.cos(g) * r * 1.08, -r * .05 + Math.sin(g) * r * 1.15); } dome.push(-r * 1.25, -r * .55);
    fillPoly(dome, PAPER, al);
    c.save(); c.beginPath(); c.moveTo(dome[0], dome[1]); for (let i = 2; i < dome.length; i += 2) c.lineTo(dome[i], dome[i + 1]); c.closePath(); c.clip();
    Pen.begin(sd + 111, .3).hatch(-r * 1.3, -r * 1.4, r * 2.6, r * 1.4, 3.2); Pen.draw(1, col, 1, al * .55); c.restore();
    Pen.begin(sd + 112, .45).poly(dome, false).line(-r * 1.1, -r * .05, r * 1.1, -r * .05, 0); Pen.draw(1, col, 1.5, al);
    Pen.begin(sd + 113, .3).line(-r * 1.08, -r * .38, r * 1.08, -r * .38, 0); Pen.draw(1, ACC.lime, 2.2, al);
    Pen.begin(sd + 114, .3).line(-r * .95, 0, -r * 1.12, r * .5, 0).line(-r * .78, 0, -r * .9, r * .55, 0); Pen.draw(1, col, 1.4, al);
  } else if (hair === 'spiky') {
    const p = []; for (let i = 0; i <= 8; i++) { const g = Math.PI * (1.02 + i * .11), rr = r * (i % 2 ? 1.5 : 1.02); p.push(Math.cos(g) * rr, Math.sin(g) * rr - r * .1); }
    Pen.begin(sd + 115, .4).poly(p); Pen.draw(1, col, 1.45, al);
  } else if (hair === 'pony' || hair === 'bun' || hair === 'plain' || hair === 'net') {
    const p = [r * .75, -r * .55]; for (let i = 0; i <= 8; i++) { const g = Math.PI * (1.8 - i * .12); p.push(Math.cos(g) * r * 1.07, Math.sin(g) * r * 1.07); } p.push(-r * .95, r * .35, -r * .55, -r * .15, 0, -r * .5, r * .75, -r * .55);
    fillPoly(p, PAPER, al);
    if (hair === 'bun') { c.save(); c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.clip(); Pen.begin(sd + 116, .3).hatch(-r * 1.2, -r * 1.2, r * 2.4, r * 1.6, 4); Pen.draw(1, col, 1, al * .4); c.restore(); }
    Pen.begin(sd + 117, .45).poly(p); Pen.draw(1, col, 1.45, al);
    if (hair === 'pony') { Pen.begin(sd + 118, .3).circ(-r * .12, r * .62, 2.3); Pen.draw(1, col, 1.2, al); }
    if (hair === 'net') { Pen.begin(sd + 119, .3).hatch(-r, -r * 1.1, r * 2, r * .7, 3); Pen.draw(1, col, .8, al * .6); }
  }
}
function drawCat(a) {
  const s = scaleOf(a), x = a.x, y = a.y, b = Math.sin(T * 1.5) * 1, sw = a.anim === 'swat' ? Math.sin(a.animT * 20) * 4 : 0, st = a.anim === 'startle' ? -6 : 0;
  boil('char'); const c = ctx; c.save(); c.translate(x, y + st); c.scale(s * a.f, s);
  fillPoly([-20, -2, -20, -12, 0, -19, 20, -10, 20, -2], PAPER);
  Pen.begin(a.seed, .5).circ(0, -9 - b, 20, 10 + b, Math.PI, TAU + .2).circ(20, -12 - b, 8)
    .poly([14, -17 - b, 15, -26 - b, 20, -20 - b]).poly([21, -20 - b, 26, -26 - b, 27, -15 - b])
    .poly([-20, -2, -30, -4 - (a.anim ? 6 : Math.sin(T * 2) * 3), -32, -14, -26, -18]);
  if (a.blinkT < 0 || a.anim === 'purr') Pen.line(17, -12 - b, 20, -11 - b, 0).line(23, -12 - b, 26, -11 - b, 0);
  if (sw) Pen.line(24, -6, 32 + sw, -10, 0).line(32 + sw, -10, 34 + sw, -8, 0);
  Pen.draw(1, INK, 1.8);
  if (a.blinkT >= 0 && a.anim !== 'purr') { fillCirc(18.5, -12 - b, 1.2, INK); fillCirc(24.5, -12 - b, 1.2, INK); }
  c.restore();
  if (a.anim === 'purr') { boil('fx'); for (let i = 0; i < 2; i++) Hand.write(c, '~', x + 26 * s * a.f + i * 8, y - 30 * s - i * 6 - (a.animT * 6 % 6), 18, null, { col: DIM, seed: i }); }
}

// ---------- things you can hold ----------
const ITEMS = {
  toast: { name: 'toast', food: 1 }, keys: { name: 'keys' }, shoe: { name: "theo's shoe" }, dino: { name: 'tiny dinosaur' },
  fry: { name: 'a fry', food: 1 }, roll: { name: 'the last roll', food: 1 }, bean: { name: 'a green bean', food: 1 }
};
function drawItem(k, x, y, al) {
  const c = ctx; boil('char'); Pen.begin(strHash(k), .35);
  if (k === 'toast') { fillPoly([x - 4, y + 3, x - 4, y - 3, x - 2, y - 5, x + 2, y - 5, x + 4, y - 3, x + 4, y + 3], PAPER, al); Pen.poly([x - 4, y + 3, x - 4, y - 3, x - 2, y - 5, x + 2, y - 5, x + 4, y - 3, x + 4, y + 3], true).line(x - 2, y - 1, x + 2, y + 1, 0); Pen.draw(1, INK, 1.4, al); }
  else if (k === 'keys') { Pen.circ(x, y - 2, 2.3).line(x + 1, y, x + 4, y + 5, 0).line(x - 1, y, x - 2, y + 6, 0).line(x + 3, y + 3, x + 5, y + 2, 0); Pen.draw(1, INK, 1.3, al); }
  else if (k === 'shoe') { Pen.poly([x - 4, y + 2, x - 4, y - 3, x, y - 3, x + 1, y, x + 5, y + 1, x + 5, y + 2], true); Pen.draw(1, INK, 1.4, al); }
  else if (k === 'dino') { Pen.circ(x, y, 3.2, 2.2).line(x + 2, y - 1, x + 4, y - 5, 0).line(x + 4, y - 5, x + 6, y - 5, 0).line(x - 3, y, x - 6, y + 1, 0).line(x - 1, y + 2, x - 1, y + 4, 0).line(x + 1, y + 2, x + 1.5, y + 4, 0); Pen.draw(1, ACC.yel, 1.4, al); }
  else if (k === 'fry') { Pen.line(x - 1, y + 4, x + 2, y - 5, 0); Pen.draw(1, ACC.yel, 2.2, al); }
  else if (k === 'roll') { fillCirc(x, y, 4, PAPER, al); Pen.circ(x, y, 4.5, 3.4).line(x - 2, y - 1, x + 1, y - 2, 0); Pen.draw(1, INK, 1.4, al); }
  else if (k === 'bean') { Pen.circ(x, y + 3, 4, 3, Math.PI * 1.1, Math.PI * 1.9); Pen.draw(1, INK, 1.8, al); }
}

// ---------- speech bubbles, drawn last so they sit on top ----------
function drawBubbles() {
  const placed = [], list = Object.values(sc.A).filter(a => a.bubble).sort((p, q) => p.bubble.t0 - q.bubble.t0);
  boil('text');
  for (const a of list) {
    const b = a.bubble, sz = b.sz, lh = sz + 2, lw = Math.max(...b.lines.map(l => Hand.width(ctx, l, sz))), w = lw + 20, h = b.lines.length * lh + 13;
    const ax = a.x, ay = a.y - a.hop - charH(a) - 5;
    let x = clamp(ax - w / 2, 50, PW - 6 - w), y = ay - 12 - h;
    for (let it = 0; it < 6; it++) { const hit = placed.find(p => x < p.x + p.w && x + w > p.x && y < p.y + p.h + 4 && y + h + 4 > p.y); if (!hit) break; y = hit.y - h - 6; }
    y = Math.max(ROOM_T - 6, y); placed.push({ x, y, w, h });
    const age = RT - b.t0, fade = clamp((b.dur - age) / .35, 0, 1), al = clamp(age / .12, 0, 1) * fade * (a.faint ? .7 : 1);
    const box = [x, y + 3, x + 3, y, x + w - 3, y, x + w, y + 3, x + w, y + h - 3, x + w - 3, y + h, x, y + h];
    const tx = clamp(ax, x + 12, x + w - 12), tail = [tx - 6, y + h - 1, tx + 1 + (ax - tx) * .3, ay - 2, tx + 5, y + h - 1];
    fillPoly(box, PAPER, al * .94); fillPoly(tail, PAPER, al * .94);
    Pen.begin(a.seed + 300, .55).poly([tx + 5, y + h, x + w - 3, y + h, x + w, y + h - 3, x + w, y + 3, x + w - 3, y, x + 3, y, x, y + 3, x, y + h - 3, x + 3, y + h, tx - 6, y + h]).poly(tail);
    Pen.draw(1, a.faint ? DIM : INK, 1.6, al);
    const acc = lookOf(a).acc; if (acc && !a.faint) fillCirc(x + w - 7, y + 7, 2.2, ACC[acc], al);
    let n = age * 36;
    b.lines.forEach((l, i) => { if (n > 0) Hand.write(ctx, l, x + 10, y + sz + 3 + i * lh, sz, Math.floor(n), { col: a.faint ? DIM : INK, alpha: al, seed: a.seed + i * 13 + strHash(b.s) % 97, wob: .7 }); n -= l.length; });
  }
}

// ---------- little effects ----------
function drawFx() {
  boil('fx');
  for (const p of fx) {
    if (p.t < 0) continue;
    const k = p.t / p.max;
    if (p.kind === 'txt') Hand.write(ctx, p.s, p.x, p.y - k * 18, 22, null, { align: 'center', alpha: 1 - k * k, col: p.col, seed: 9 });
    else if (p.kind === 'heart') { Pen.begin(77, .4).heart(p.x, p.y - k * 26, 6 + k * 3); Pen.draw(1, ACC.pink, 2, 1 - k * k); }
    else if (p.kind === 'scrib') { Pen.begin(78, 1.2).scribble(p.x, p.y, 10, 14); Pen.draw(1, RED, 1.7, 1 - k); }
    else if (p.kind === 'note') { Hand.write(ctx, p.s || '♪', p.x + Math.sin(p.t * 3) * 6, p.y - k * 40, 20, null, { alpha: 1 - k, col: ACC.pink, seed: 3 }); }
    else if (p.kind === 'fly') { const x = lerp(p.x0, p.x1, k), y = lerp(p.y0, p.y1, k) - Math.sin(k * Math.PI) * 50, g = p.t * 14; Pen.begin(79, .2).line(x - Math.cos(g) * 4, y - Math.sin(g) * 4, x + Math.cos(g) * 4, y + Math.sin(g) * 4, 0); Pen.draw(1, p.col || ACC.yel, 2.2); }
    else if (p.kind === 'drop') { Pen.begin(80, .3).circ(p.x + p.dx * k * 30, p.y - Math.sin(k * Math.PI) * 18 + k * 10, 1.6); Pen.draw(1, ACC.cyan, 1.4, 1 - k); }
  }
}
function fly(x0, y0, x1, y1, col, dur) { fx.push({ kind: 'fly', x0, y0, x1, y1, col, t: 0, max: dur || .55 }); }
function notes(x, y, n) { for (let i = 0; i < (n || 3); i++) fx.push({ kind: 'note', x: x + i * 9 - 9, y, s: i % 2 ? '♫' : '♪', t: -i * .45, max: 2.2 }); }
