'use strict';
// v37: moods on every line, held poses, listener reactions, jess's tell
// ---------- v37: faces you can read from across the street ----------
// every spoken or narrated line sets a mood on whoever says it, held for the whole line: face, arms and head.
// listeners get a quieter mood of their own. reactions hold longer and push the brows and eyes further.
// jess's tell: when vi can't see her, her shoulders drop, her head goes down, and the phone in her pocket glows.
// the mood tables (DEF_MOOD, LINE_MOOD) live in data/moods.js
// face for each mood (only fills in what the mood cares about)
const MOOD_FACE = {
  deadpan: { eyes: 'lid', brows: 'low', mouth: 'flat' }, snark: { eyes: 'lid', brows: 'raise', mouth: 'smirk' },
  sad: { eyes: 'down', brows: 'sad', mouth: 'frown' }, hollow: { eyes: 'open', brows: 'sad', mouth: 'smile' },
  worried: { eyes: 'open', brows: 'sad', mouth: 'flat' }, bright: { eyes: 'happy', brows: 'up', mouth: 'smile' },
  excited: { eyes: 'wide', brows: 'up', mouth: 'grin' }, smug: { eyes: 'lid', brows: 'low', mouth: 'smirk' },
  mad: { eyes: 'open', brows: 'mad', mouth: 'frown' }, surprised: { eyes: 'wide', brows: 'up', mouth: 'o' },
  nosy: { eyes: 'squint', brows: 'raise', mouth: 'flat' }, warm: { eyes: 'happy', brows: 0, mouth: 'smile' },
  soft: { eyes: 'open', brows: 0, mouth: 'smirk' }
};
// arms for each mood, borrowed from poses the body already knows
const MOOD_ARMS = { deadpan: 'cross', snark: 'cross', mad: 'cross', smug: 'cross', sad: 'sigh', hollow: 'sigh', worried: 'embar', nosy: 'pockets', excited: 'shrug' };
const MOOD_HEAD = { sad: [1.6, .14], hollow: [1.2, .1], worried: [.6, .1], snark: [0, -.12], smug: [-.4, -.16], surprised: [-1.4, 0], excited: [-.6, -.06], mad: [.4, .06], soft: [0, .08] };
const STRONG = { mad: 1, surprised: 1, excited: 1, sad: 1, hollow: 1, snark: 1 };
const cleanLine = s => String(s || '').toLowerCase().trim();
function moodOf(id, s) {
  const t = cleanLine(s); if (LINE_MOOD[t]) return LINE_MOOD[t];
  if (/\?\s*$/.test(t)) return id === 'vi' ? 'snark' : id === 'brad' ? 'smug' : 'worried';
  if (/!\s*$/.test(t)) return id === 'vi' ? 'surprised' : id === 'brad' ? 'smug' : 'excited';
  if (/^\.\.\./.test(t) || /\.\.\.\s*$/.test(t)) return 'sad';
  return DEF_MOOD[id] || null;
}
function setMood(a, m, dur, quiet) { if (!a || !m) return; if (quiet && a.lm && RT < a.lm.until && !a.lm.quiet) return; a.lm = { m, until: RT + Math.max(1.2, dur || 2), t0: RT, quiet: !!quiet }; }
const moodNow = a => a && a.lm && RT < a.lm.until ? a.lm.m : null;
const jessHiding = a => a && a.id === 'jess' && a.priv && RT < a.priv;
// faces
const _faceOf37 = faceOf;
faceOf = function (a) {
  const F = _faceOf37(a), m = moodNow(a);
  if (!m || jessHiding(a) || a.blinkT < 0) return F;
  const BIGA = { startle: 1, o: 1, laugh: 1, annoyed: 1, embar: 1, dead: 1, cheer: 1, wink: 1 };
  if (a.anim && BIGA[a.anim]) return F; // a real reaction wins
  const M = MOOD_FACE[m]; if (!M) return F;
  if (M.eyes) F.eyes = M.eyes; if (M.brows !== undefined) F.brows = M.brows; if (M.mouth) F.mouth = M.mouth;
  if (m === 'mad' && a.id === 'kow') F.mouth = 'o';
  return F;
};
// arms: hold a pose for the length of the line (not while walking, carrying or sitting)
function moodArms(a) {
  if (!a || a.moving || a.anim || a.held || a.sit || ckOf(a) > .5) return null;
  if (jessHiding(a)) return 'sigh';
  const m = moodNow(a); if (m) return MOOD_ARMS[m] || null;
  if (a.id === 'vi' && !(a.fid > 0) && !a.pose) return 'pockets'; // vi's resting slouch: hands in the hoodie
  return null;
}
const _armPose37 = armPose;
armPose = function (a, L, hipY, shY, sh, hx, hy, r, sw) {
  const P = moodArms(a); if (!P) return _armPose37(a, L, hipY, shY, sh, hx, hy, r, sw);
  const o = Object.create(a);
  if (P === 'cross' || P === 'pockets') { o.pose = P; o.anim = null; } else { o.anim = P; o.animT = .5; }
  return _armPose37(o, L, hipY, shY, sh, hx, hy, r, sw);
};
const _cSig37 = cSig;
cSig = function (a) { return _cSig37(a) && !moodArms(a) && !moodNow(a); };
// heads: droop, tilt, chin up
const _cHeadMove37 = cHeadMove;
cHeadMove = function (a) {
  const h = _cHeadMove37(a); if (a.anim) return h;
  const m = jessHiding(a) ? 'sad' : moodNow(a), k = MOOD_HEAD[m]; if (!k) return h;
  const e = Math.min(1, (RT - ((a.lm && a.lm.t0) || 0)) / .25);
  return [h[0] + k[0] * (jessHiding(a) ? 1.3 : e), h[1] + k[1] * (jessHiding(a) ? 1.3 : e)];
};
// strong feelings draw bigger brows and eyes
const _cFaceEyes37 = cFaceEyes;
cFaceEyes = function (a, F, es, er, st, col, al, sd) {
  const big = (a.anim && /startle|o|annoyed|laugh|embar|cheer/.test(a.anim)) || STRONG[moodNow(a)] || jessHiding(a);
  if (!big) return _cFaceEyes37(a, F, es, er, st, col, al, sd);
  const e0 = FACEK.eye, b0 = FACEK.brow; FACEK.eye = e0 * 1.14; FACEK.brow = b0 * 1.4;
  try { return _cFaceEyes37(a, F, es, er, st, col, al, sd); } finally { FACEK.eye = e0; FACEK.brow = b0; }
};
// reactions last long enough to see, and land with a bigger squash
const _anim37 = anim;
anim = function (a, name, dur) {
  const EMO = { startle: 1.35, o: 1.35, laugh: 1.25, annoyed: 1.5, embar: 1.4, cross: 1.4, sad: 1.5, sigh: 1.4, shrug: 1.3, cheer: 1.2 };
  _anim37(a, name, (dur || 1.6) * (EMO[name] || 1));
  if (a && EMO[name]) kick(a, (SQK[name] || 0) * .5);
};
// LISTEN (how listeners take each speaker) lives in data/moods.js
const _showLine37 = showLine;
showLine = function (r) {
  const d = _showLine37(r);
  if (S && r && r.a && !r.float) {
    const m = moodOf(r.id, r.s); setMood(r.a, m, (r.dur || d || 2) + .3);
    const L = LISTEN[r.id] || {};
    for (const id in L) { const o = A[id]; if (!o || o === r.a || !o.born || Math.abs(o.x - r.a.x) > 240) continue;
      let lm = L[id]; if (r.id === 'jess' && id === 'vi' && (m === 'hollow' || m === 'sad')) lm = 'worried';
      later(.35, () => setMood(o, lm, (r.dur || 2) + .6, true)); }
  }
  return d;
};
const _placeLine37 = placeLine;
placeLine = function (it) {
  _placeLine37(it);
  const v = vi(); if (v && it && it.s) { const m = moodOf('vi', it.s); if (m) setMood(v, m, 1.6 + Hand.len(it.s) / 16); }
};
// jess's phone, glowing through her pocket when she thinks nobody's looking
const _drawActing37 = drawActing;
drawActing = function (a) {
  _drawActing37(a);
  if (!jessHiding(a) || a.faint || a.erasedT != null) return;
  const s = scaleOf(a), k = .5 + .5 * Math.sin(RT * 7), px = a.x + a.f * 5 * s, py = a.y - (a.hy || 0) - charH(a) * .42, c = ctx;
  c.save(); c.globalAlpha = .45 + .5 * k; c.fillStyle = ACC.cyan; c.shadowColor = ACC.cyan; c.shadowBlur = 10 * s; c.beginPath(); c.ellipse(px, py, 3.4 * s, 4.4 * s, 0, 0, TAU); c.fill(); c.restore();
  boil('fx'); Pen.begin(a.seed + 777, .3);
  for (let i = 0; i < 2; i++) { const rr = (4 + i * 3 + k * 2) * s; Pen.circ(px, py, rr, rr * 1.1, -.6, .6); }
  Pen.draw(1, ACC.cyan, 1.4, .5 + .45 * k);
};

