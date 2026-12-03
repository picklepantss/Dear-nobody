'use strict';
// acting, directed. the default is stillness: breathing, a look toward whoever is talking, a small nod with the voice, now and then a glance or a hand to her hair.
// - lip sync: a mouth is as open as that person's recorded voice is loud, right now (a.lv, read by drawMouth)
// - a gesture only happens where STAGING says so: one chosen move for one chosen line. nothing is picked automatically from the words.
// - feelings the story already sets (a.face) sit quietly in the body: sad leans in, worry lifts the shoulders, smug crosses arms
// - quiet scenes (the frozen street, the lake through the camcorder) are quieter still
// it only ever sets small numbers on the actor (lean, nod, headDy, armF, armB, shrug, browUp, lidAdd, lv). the drawings read them.

// the director's notes: who, the exact line, the one gesture it earns. everything not listed is played still.
const STAGING = {
  tater: { 'THE LAST DAY LIST. item one: say goodbye to sir reginald.': 'up', 'HEY. i was MID-SENTENCE.': 'up', 'where ARE we?': 'shrug', 'did you just DRAW that?': 'point', 'birdie. the floor behind us is disappearing.': 'point', 'why am i on my own? where are you?': 'chest' },
  gus: { 'IS THAT THE ICE CREAM TRUCK?': 'point', 'why is he TALLER than me.': 'point', 'i am regular sized.': 'chest', 'you can just DRAW doors now?': 'shrug' },
  vi: { 'apparently i can do that now.': 'shrug', 'why? what did you two do wrong?': 'shrug', '...late. i must just be late.': 'chest', 'YOU.': 'point' },
  d1: { 'nothing. we just never get to the lake.': 'shrug' }
};
const ACT = { // shoulder (front x, y), arm reach, where a hanging hand rests, how big they act (birdie keeps it small. tater does not)
  vi: { sx: 10, sy: -59, R: 22, rest: [0, 21.5], amp: .8 }, tater: { sx: 9, sy: -64, R: 22, rest: [3, 22], amp: 1.1 }, leo: { sx: 10, sy: -78, R: 28, rest: [3, 28], amp: 1 }
};
const ACT_KIND = { vi: 'vi', d1: 'vi', d2: 'vi', tater: 'tater', gus: 'leo', tg: 'leo' };
const actCast = () => { const S = G.S, L = [G.vi, G.tater, G.gus]; if (G.ch === 3) L.push(S.tg, S.d1, S.d2); return L.filter(a => a && a.born && a.p > .5); };

// someone starts a line: work out how they'll play it, and turn everyone else toward them
function actLine(a, text, d, delay, toUs) {
  if (!a || !ACT_KIND[a.id]) return; const A = actState(a), caps = (text.match(/\b[A-Z]{3,}\b/g) || []).length;
  A.line = { t0: RT + (delay || 0), d, g: !toUs && STAGING[a.id] && STAGING[a.id][text] || null, loud: caps > 0, toUs: !!toUs };
  if (toUs) return;
  let near = null, nd = 260; for (const o of actCast()) { if (o === a) continue; const dd = Math.abs(o.x - a.x); if (dd > 300) continue;
    if (o !== G.vi || !o.gaze) o.gaze = { x: a.x, y: a.y - 84, until: RT + (delay || 0) + d + .4 };
    if (A.line.loud && caps > 1) actState(o).startle = RT + (delay || 0) + .15; if (dd < nd) { nd = dd; near = o; } }
  if (near && a === G.vi && !a.gaze) a.gaze = { x: near.x, y: near.y - 84, until: RT + d + .3 };
}
function actState(a) { return a.A || (a.A = { lv: 0, prev: 0, beat: 0, gk: 0, nodP: 0, nodV: 0, face: a.face, faceT: -9, idle: RT + 6 + Math.random() * 8, bit: null, bitT: 0, F: null, B: null, lean: 0, startle: -9 }); }

function act(a, dt) {
  const kind = ACT_KIND[a.id]; if (!kind) return; const K = ACT[kind], A = actState(a), R = K.R, amp = K.amp, tk = talking(a);
  // --- the voice
  const raw = tk ? rvLevel(a.id === 'vi' ? 'birdie' : a.id) : null;
  if (raw == null) { a.lv = null; A.lv = tk ? .35 + .35 * Math.sin(RT * 11 + a.seed) : 0; } else { A.lv = lerp(A.lv, raw, raw > A.lv ? .75 : .3); a.lv = A.lv; }
  const quiet = G.frozen || G.S.lens || (G.ch === 2 && G.S.duskT) ? .4 : 1, sp = tk ? A.lv : 0, L = A.line && RT < A.line.t0 + A.line.d + .25 ? A.line : null, u = L ? (RT - L.t0) / L.d : 0;
  if (sp > .4 && A.prev <= .4 && RT - A.beat > .17) { A.beat = RT; A.nodV += (.5 + sp * .5) * amp * quiet; A.gk = 1; } // a beat of the voice
  A.prev = sp; A.gk = Math.max(0, A.gk - dt * 4.5);
  A.nodV += (-A.nodP * 110 - A.nodV * 12) * dt; A.nodP += A.nodV * dt;
  // --- the face changing is an event: a blink, and a little pop
  if (a.face !== A.face) { A.face = a.face; A.faceT = RT; a.blinkT = -.02; if (!a.moving) a.sqv += a.face === 'wide' ? .7 : .2; }
  const fresh = RT - A.faceT < .7, st = RT - A.startle, startled = st > 0 && st < .6;
  if (st > 0 && st < dt * 1.5) { a.sqv += .4; }
  // --- something small to do when nothing is happening
  if (!tk && !a.moving && RT > A.idle) { A.idle = RT + (7 + Math.random() * 9) / quiet; const r = Math.random(); A.bit = r < .5 ? 'shift' : r < .88 ? 'glance' : kind === 'vi' && quiet === 1 && !actCast().some(talking) && !storyBusy() ? 'hair' : 'shift'; A.bitT = RT; if (A.bit === 'shift') A.side = -(A.side || 1); }
  const bt = RT - A.bitT, bit = A.bit && bt < 1.3 && !tk && !a.moving ? A.bit : null;
  if (bit === 'glance' && a !== G.vi) a.lookX = approach(a.lookX, -.8, dt * 5);
  // --- where the hands want to be (relative to the shoulder), by what's being said and felt
  let F = null, B = null, shrug = 0; const f = a.face, wob = Math.sin(RT * 9 + a.seed) * 1.5;
  const g = tk && !a.moving && L && L.g && u > .05 && u < 1 ? L.g : null;
  if (g === 'up') { F = [.5 * R, -.9 * R + wob * .5]; B = [-.5 * R, -.9 * R - wob * .5]; }
  else if (g === 'shrug') { if (u > .35) { F = [.84 * R, .06 * R]; B = [-.84 * R, .06 * R]; shrug = 2.4; } }
  else if (g === 'point') { if (u < .7) F = [1.0 * R, -.1 * R]; }
  else if (g === 'chest') F = [-.32 * R, .38 * R];
  else if (!tk && !a.moving) {
    if (f === 'wide' && fresh) { F = [.5 * R, -.3 * R]; }
    else if (f === 'worry') { F = [-.15 * R, .22 * R]; shrug = 1.4; }
    else if (f === 'smug') { F = [-.5 * R, .52 * R]; B = [.42 * R, .58 * R]; }
    else if (bit === 'hair') F = [.22 * R, -.92 * R + Math.sin(bt * 9) * 1.2];
  }
  if (kind === 'tater' && a.pose === 'cam' && F && !B) { B = [-F[0], F[1]]; } // one hand is busy filming. the other one does the talking
  A.F = actArm(A.F, F, K.rest, dt); A.B = actArm(A.B, B, [-K.rest[0], K.rest[1]], dt);
  a.armF = A.F ? [K.sx + A.F[0], K.sy + A.F[1]] : null; a.armB = A.B ? [-K.sx + A.B[0], K.sy + A.B[1]] : null; a.shrug = approach(a.shrug || 0, shrug, dt * 14);
  // --- the body and the head
  const lean = (f === 'sad' ? .05 : f === 'worry' ? -.03 : f === 'smug' ? -.045 : 0) + (f === 'wide' && fresh ? -.05 : 0) + (startled ? -.03 : 0) + (tk ? .02 : 0) + (a.moving ? 0 : (A.side || 1) * .012 + Math.sin(RT * .6 + a.seed) * .006);
  A.lean = approach(A.lean, a.onBoard || a.tilt ? 0 : lean, dt * .3); a.lean = A.lean;
  const gTilt = g === 'shrug' && u > .35 ? -.14 : 0, feel = f === 'smug' ? -.09 : f === 'annoyed' ? .05 : f === 'worry' ? .05 : 0;
  a.nod = clamp(A.nodP * .05 + approachTo(A, 'tl', gTilt + feel + (bit === 'hair' ? .06 : 0), dt * .8), -.25, .25);
  a.headDy = -sp * .9 * quiet + (f === 'sad' ? 1 : 0);
  a.browUp = approach(a.browUp || 0, (g === 'shrug' && u > .35 ? 2.2 : 0) + (L && L.loud && sp > .6 ? 1.4 : 0) + (startled || (f === 'wide' && fresh) ? 2 : 0), dt * 16);
  a.lidAdd = approach(a.lidAdd || 0, startled ? -.2 : 0, dt * 3);
  if (L && L.toUs && !a.moving && !a.gaze) { a.lookX = approach(a.lookX, .15, dt * 6); a.lookY = approach(a.lookY, .05, dt * 6); } // she looks at you when she's talking to you
}
function approachTo(A, k, v, r) { A[k] = approach(A[k] || 0, v, r); return A[k]; }
function actArm(cur, want, rest, dt) { // hands ease to where they're going, and drop back to hanging when there's nowhere to be
  if (!want && !cur) return null; const to = want || rest; if (!cur) cur = [rest[0], rest[1]]; const k = Math.min(1, dt * (want ? 11 : 7));
  cur[0] += (to[0] - cur[0]) * k; cur[1] += (to[1] - cur[1]) * k; return !want && Math.hypot(cur[0] - rest[0], cur[1] - rest[1]) < 1.2 ? null : cur;
}

{ // plug it in: every step of a person also acts, and every line tells its speaker (and the room) it's starting
  const step0 = stepActor; stepActor = function (a, dt) { step0(a, dt); act(a, dt); };
  const say1 = say, narr1 = narr, up3 = update3;
  say = function (a, text, o) { const r = say1(a, text, o); actLine(a, text, a.talkDur || 1.5, 0); return r; };
  narr = function (text, o) { const d = rvLen('narr', text), r = narr1(text, o), v = G.vi; if (d && v.born && v.p >= 1 && !G.frozen) { const row = D.rows[D.rows.length - 1], dl = Math.max(0, row.t0 - RT); v.talkT = RT + dl; v.talkDur = d; actLine(v, text, d, dl, true); } return r; };
  update3 = function (dt) { const S = G.S; for (const a of [S.tg, S.d1, S.d2]) if (a) { if (!a.gaze) a.gaze = { x: G.vi.x, y: -80 }; if (a.gaze.until && RT > a.gaze.until) a.gaze = null; stepActor(a, dt); } up3(dt); };
}
