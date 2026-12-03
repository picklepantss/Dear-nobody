'use strict';
// acting. nobody on this page just stands there and flaps a mouth.
// - lip sync: a mouth is as open as that person's recorded voice is loud, right now (a.lv, read by drawMouth)
// - speaking: the head nods on the beats of the voice, a hand talks, questions shrug, LOUD words throw arms up, quiet ones go to the chest
// - listening: everyone looks at whoever is speaking, and flinches a little at a shout
// - feelings sit in the whole body: sad leans in and drops, worry pulls the shoulders up, smug crosses arms, shock throws hands out
// - and when nothing is happening, they still shift their weight, glance around, fix their hair
// it only ever sets small numbers on the actor (lean, nod, headDy, armF, armB, shrug, browUp, lidAdd, lv). the drawings read them.

const ACT = { // shoulder (front x, y), arm reach, where a hanging hand rests, how big they act (birdie keeps it small. tater does not)
  vi: { sx: 10, sy: -59, R: 22, rest: [0, 21.5], amp: .95 }, tater: { sx: 9, sy: -64, R: 22, rest: [3, 22], amp: 1.25 }, leo: { sx: 10, sy: -78, R: 28, rest: [3, 28], amp: 1 }
};
const ACT_KIND = { vi: 'vi', d1: 'vi', d2: 'vi', tater: 'tater', gus: 'leo', tg: 'leo' };
const SOFT_WORDS = /\.\.\.|sorry|miss|goodbye|alone|waiting|friend|never|please|scared|late\b/;
const actCast = () => { const S = G.S, L = [G.vi, G.tater, G.gus]; if (G.ch === 3) L.push(S.tg, S.d1, S.d2); return L.filter(a => a && a.born && a.p > .5); };

// someone starts a line: work out how they'll play it, and turn everyone else toward them
function actLine(a, text, d, delay, toUs) {
  if (!a || !ACT_KIND[a.id]) return; const A = actState(a), caps = (text.match(/\b[A-Z]{3,}\b/g) || []).length;
  A.line = { t0: RT + (delay || 0), d, q: /\?\s*$/.test(text), loud: caps > 0 || /!/.test(text), soft: SOFT_WORDS.test(text.toLowerCase()) && !caps, you: /\byou\b/i.test(text) && !toUs, toUs: !!toUs };
  if (toUs) return;
  let near = null, nd = 260; for (const o of actCast()) { if (o === a) continue; const dd = Math.abs(o.x - a.x); if (dd > 300) continue;
    if (o !== G.vi || !o.gaze) o.gaze = { x: a.x, y: a.y - 84, until: RT + (delay || 0) + d + .4 };
    if (A.line.loud) actState(o).startle = RT + (delay || 0) + .15; if (dd < nd) { nd = dd; near = o; } }
  if (near && a === G.vi && !a.gaze) a.gaze = { x: near.x, y: near.y - 84, until: RT + d + .3 };
}
function actState(a) { return a.A || (a.A = { lv: 0, prev: 0, beat: 0, gk: 0, nodP: 0, nodV: 0, face: a.face, faceT: -9, idle: RT + 2 + Math.random() * 4, bit: null, bitT: 0, F: null, B: null, lean: 0, startle: -9 }); }

function act(a, dt) {
  const kind = ACT_KIND[a.id]; if (!kind) return; const K = ACT[kind], A = actState(a), R = K.R, amp = K.amp, tk = talking(a);
  // --- the voice
  const raw = tk ? rvLevel(a.id === 'vi' ? 'birdie' : a.id) : null;
  if (raw == null) { a.lv = null; A.lv = tk ? .35 + .35 * Math.sin(RT * 11 + a.seed) : 0; } else { A.lv = lerp(A.lv, raw, raw > A.lv ? .75 : .3); a.lv = A.lv; }
  const sp = tk ? A.lv : 0, L = A.line && RT < A.line.t0 + A.line.d + .25 ? A.line : null, u = L ? (RT - L.t0) / L.d : 0;
  if (sp > .4 && A.prev <= .4 && RT - A.beat > .17) { A.beat = RT; A.nodV += (1.3 + sp) * amp; A.gk = 1; if (!a.moving) a.sqv += .42 * amp; } // a beat of the voice
  A.prev = sp; A.gk = Math.max(0, A.gk - dt * 4.5);
  A.nodV += (-A.nodP * 110 - A.nodV * 12) * dt; A.nodP += A.nodV * dt;
  // --- the face changing is an event: a blink, and a little pop
  if (a.face !== A.face) { A.face = a.face; A.faceT = RT; a.blinkT = -.02; if (!a.moving) a.sqv += a.face === 'wide' ? 1.3 : .5; }
  const fresh = RT - A.faceT < .7, st = RT - A.startle, startled = st > 0 && st < .6;
  if (st > 0 && st < dt * 1.5) { a.sqv += .9; a.blinkT = Math.max(a.blinkT, .3); }
  // --- something small to do when nothing is happening
  if (!tk && !a.moving && RT > A.idle) { A.idle = RT + 4 + Math.random() * 5; const r = Math.random(); A.bit = r < .4 ? 'shift' : r < .7 ? 'glance' : kind === 'vi' ? 'hair' : kind === 'leo' ? 'scratch' : 'bounce'; A.bitT = RT; if (A.bit === 'shift') { A.side = -(A.side || 1); a.sqv += .25; } if (A.bit === 'bounce') a.sqv += .9; }
  const bt = RT - A.bitT, bit = A.bit && bt < 1.3 && !tk && !a.moving ? A.bit : null;
  if (bit === 'glance' && a !== G.vi) a.lookX = approach(a.lookX, -.8, dt * 5);
  if (bit === 'bounce' && bt > .28 && bt < .28 + dt * 1.5) a.sqv += .8;
  // --- where the hands want to be (relative to the shoulder), by what's being said and felt
  let F = null, B = null, shrug = 0; const f = a.face, wob = Math.sin(RT * 9 + a.seed) * 1.5;
  if (tk && !a.moving) {
    const lift = (A.gk * .34 + sp * .2) * R * amp;
    if (L && L.loud && u < .5) { F = [.5 * R, -.92 * R + wob]; B = [-.5 * R, -.92 * R - wob]; }
    else if (L && L.q && u > .5) { F = [.86 * R, .02 * R - lift * .4]; B = [-.86 * R, .02 * R - lift * .4]; shrug = 2.6; }
    else if (L && L.soft) F = [-.34 * R, .36 * R - lift * .3];
    else if (L && L.you && u < .55) F = [1.02 * R, -.1 * R - lift * .3];
    else { F = [.88 * R, .2 * R - lift]; if (amp > 1 && sp > .45) B = [-.8 * R, .3 * R - lift * .7]; }
    if (L && L.toUs && !(L.loud || (L.q && u > .5))) { F = [.8 * R, .36 * R - lift]; B = null; } // talking to you, birdie mostly keeps her hands to herself
  } else if (!a.moving) {
    if (f === 'wide' && fresh) { F = [.62 * R, -.5 * R]; B = [-.62 * R, -.5 * R]; }
    else if (startled) { F = [.5 * R, -.2 * R]; }
    else if (f === 'worry') { F = [-.15 * R, .22 * R + Math.sin(RT * 3) * .6]; shrug = 1.6; }
    else if (f === 'smug') { F = [-.5 * R, .52 * R]; B = [.42 * R, .58 * R]; }
    else if (f === 'annoyed') F = [.38 * R, .72 * R];
    else if (bit === 'hair') F = [.22 * R, -.92 * R + Math.sin(bt * 9) * 1.5];
    else if (bit === 'scratch') F = [.1 * R, -1.02 * R + Math.sin(bt * 16) * 1.2];
  }
  if (kind === 'tater' && a.pose === 'cam' && F && !B) { B = [-F[0], F[1]]; } // one hand is busy filming. the other one does the talking
  A.F = actArm(A.F, F, K.rest, dt); A.B = actArm(A.B, B, [-K.rest[0], K.rest[1]], dt);
  a.armF = A.F ? [K.sx + A.F[0], K.sy + A.F[1]] : null; a.armB = A.B ? [-K.sx + A.B[0], K.sy + A.B[1]] : null; a.shrug = approach(a.shrug || 0, shrug, dt * 14);
  // --- the body and the head
  const lean = (f === 'sad' ? .07 : f === 'worry' ? -.045 : f === 'smug' ? -.065 : f === 'grin' ? .03 : f === 'annoyed' ? -.03 : 0) + (f === 'wide' && fresh ? -.1 : 0) + (startled ? -.08 : 0) + (tk ? .035 + sp * .05 : 0) * amp + (a.moving ? 0 : (A.side || 1) * .02 + Math.sin(RT * .6 + a.seed) * .01);
  A.lean = approach(A.lean, a.onBoard || a.tilt ? 0 : lean, dt * .5); a.lean = A.lean;
  const qTilt = L && L.q && u > .5 ? -.2 : 0, feel = f === 'smug' ? -.13 : f === 'annoyed' ? .09 : f === 'worry' ? .07 : f === 'grin' ? -.05 : 0;
  a.nod = clamp(A.nodP * .1 + approachTo(A, 'tl', qTilt + feel + (bit === 'hair' ? .08 : 0), dt * .9), -.3, .3);
  a.headDy = -sp * 2.4 * amp + (f === 'sad' ? 1 : 0) + (startled ? -1.5 : 0);
  a.browUp = approach(a.browUp || 0, (L && L.q && u > .45 ? 2.4 : 0) + (sp > .55 ? 1.6 : 0) + (startled || (f === 'wide' && fresh) ? 2.5 : 0), dt * 22);
  a.lidAdd = approach(a.lidAdd || 0, startled ? -.3 : tk && sp > .5 ? -.14 : L && L.soft && tk ? .1 : 0, dt * 3);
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
