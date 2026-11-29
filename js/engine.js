'use strict';
// walking, voice playback, narration, the speech director, how people think, drawing recognition, the toybox (you are nobody), the pad
// ---------- the walk, v2: engine ----------
// one long diary page. hold the bottom margin to walk, draw anywhere else with your other thumb.
// her narration is written (and spoken) into the sky, one thought at a time; other people talk in quick handwriting + little babble sounds.
const Z = 1.65, GY = 598, VIEWW = 400 / Z; // the camera sits closer: world units are drawn 1.32x, the ground sits at y 598 on the page
let WORLD = SX(2840); const GROUND = 500, ROWS = [149, 181, 213, 245, 277], RULE0 = 58, RULEH = 32, WALKY = 612, MUSIC_BASE = .55;
let cam = 0, A = {}, lines = [], said = [], things = [], kept = [], phrases = [], crumbs = [], items = [];
let SAIDBOX = [], nq = [], npen = null, nwait = 0, cur = null, S = null, endInfo = null, holdKeys = {}, timers = [], ptrs = {}, walkDir = 0, flash = 0;
const vi = () => A.vi;
const storyBusy = () => !!(npen || nq.length || nwait > .15 || VOICE.cur);
const mem = k => S.mem.add(k), has = k => S.mem.has(k), once = k => { if (S.mem.has('_' + k)) return false; S.mem.add('_' + k); return true; };
function later(t, fn) { timers.push({ at: RT + t, fn }); }
// the story's own clock: these wait their turn in the same line as her voice and everyone's dialogue
function wait(t) { nq.push({ fn: () => { nwait = Math.max(nwait, t); } }); }
function until(cond) { nq.push({ until: cond }); } // hold the story here until something is true (like: the puddle is on screen)
function interrupt() { nq = []; nwait = 0; } // a moment that can't wait (getting caught): drop whatever she was about to say

// ---------- voice: vi's lines are recorded; everyone else babbles ----------
// vi's voice clips are published next to the page (vo/<key>.mp3); they're decoded once into the same audio graph as everything else
const VOICE = { buf: {}, cur: null, loading: false };
function voKey(s) { return 'v' + (strHash(s.toLowerCase().replace(/[^a-z0-9]/g, '')) >>> 0).toString(36); }
function voLoad() {
  if (VOICE.loading || typeof VO_DUR === 'undefined' || !Snd.a || typeof fetch === 'undefined') return; VOICE.loading = true;
  for (const k in VO_DUR) fetch('vo3/' + k + '.mp3').then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => Snd.a.decodeAudioData(b, ok, no))).then(buf => { VOICE.buf[k] = buf; }).catch(() => { });
}
function voStop() { if (VOICE.cur) { try { VOICE.cur.stop(); } catch (e) { } VOICE.cur = null; Music.duck = MUSIC_BASE; } }
// v26: the cast has voices too. their clips are keyed by who says it (voKey('jess:' + line)) and play on their own channel, so they never cut vi off.
// v31: the mouth follows the sound. one analyser per voice channel; level() is the loudness right now (0..1)
function voAn(src, g) { try { const an = Snd.a.createAnalyser(); an.fftSize = 512; g.connect(an); return { an, buf: new Uint8Array(512) }; } catch (e) { return null; } }
function level(A) { if (!A) return 0; A.an.getByteTimeDomainData(A.buf); let m = 0; for (let i = 0; i < A.buf.length; i += 4) { const v = (A.buf[i] - 128) / 128; m += v * v; } return Math.min(1, Math.sqrt(m / (A.buf.length / 4)) * 4.2); }
function castPlay(id, s) {
  const k = voKey(id + ':' + s), buf = VOICE.buf[k]; if (!buf || !Snd.on || !Snd.a) return 0;
  if (VOICE.cast) { try { VOICE.cast.stop(); } catch (e) { } }
  const src = Snd.a.createBufferSource(), g = Snd.a.createGain(); src.buffer = buf; g.gain.value = .95; src.connect(g); g.connect(Snd.m); src.start();
  VOICE.cast = src; VOICE.castId = id; VOICE.cAn = voAn(src, g); Music.duck = Math.min(Music.duck == null ? 1 : Music.duck, .3); src.onended = () => { if (VOICE.cast === src) { VOICE.cast = null; if (!VOICE.cur) Music.duck = S && S.sitMusic ? 1 : MUSIC_BASE; } };
  return buf.duration;
}
function voPlay(s) {
  const k = voKey(s), buf = VOICE.buf[k]; if (!buf || !Snd.on || !Snd.a) return 0;
  voStop(); const src = Snd.a.createBufferSource(), g = Snd.a.createGain(); src.buffer = buf; g.gain.value = 1; src.connect(g); g.connect(Snd.m); src.start();
  VOICE.cur = src; VOICE.vAn = voAn(src, g); Music.duck = .2; src.onended = () => { if (VOICE.cur === src) { VOICE.cur = null; Music.duck = S && S.sitMusic ? 1 : MUSIC_BASE; } };
  return buf.duration;
}
// the air: a soft wind bed under everything, breathing slowly
const AMB = { g: null };
function ambStart() {
  if (AMB.g || !Snd.a) return; const a = Snd.a, len = a.sampleRate * 4, b = a.createBuffer(1, len, a.sampleRate), d = b.getChannelData(0);
  let p = 0; for (let i = 0; i < len; i++) { p = p * .97 + (Math.random() * 2 - 1) * .03; d[i] = p * 4; }
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; s.loop = true; f.type = 'lowpass'; f.frequency.value = 700; g.gain.value = 0;
  s.connect(f); f.connect(g); g.connect(Snd.m); s.start(); AMB.g = g;
}
function ambLevel(v) { if (AMB.g) AMB.g.gain.setTargetAtTime(v, Snd.a.currentTime, .8); }
const _mnote = Music.note.bind(Music);
Music.note = function (s, t) { const c = this.cfg, v0 = c.vol; c.vol = (v0 || .1) * (this.duck == null ? 1 : this.duck); _mnote(s, t); c.vol = v0; };
// v24: songs can rest, and can carry a melody
const _mnote24 = Music.note.bind(Music);
Music.note = function (s, t) {
  const c = this.cfg, i = s % 8; if (!(c.rest && c.rest.includes(i))) _mnote24(s, t);
  if (c.mel) { const m = c.mel[s % c.mel.length]; if (m) Snd.pluck(440 * Math.pow(2, (m - 69) / 12), t + .01, (c.mvol || .1) * (this.duck == null ? 1 : this.duck), 2.4); }
};
function song(cfg) { if (Music.cfg !== cfg) Music.set(cfg); }
const BAB = { lady: [360, .85], jess: [560, 1.05], leo: [300, .9], brad: [230, .85], mom: [420, 1], vi: [520, 1] };
function babble(id, s) {
  if (!Snd.a || !Snd.on) return; const [f, sp] = BAB[id] || [500, 1], t0 = Snd.a.currentTime, n = Math.min(12, Math.ceil(Hand.len(s) / 4));
  for (let i = 0; i < n; i++) Snd.tone(f * (.85 + ((strHash(s) >> i) & 7) / 20), .05, 'triangle', .022, 0, t0 + i * .075 / sp);
}

// ---------- narration ----------
// v15: a line can name the place it is about (at: a world x, or a function giving one). it is only said while that place is on screen;
// a newer place-thought replaces older ones still waiting; and if she runs off mid-line, the line is struck out instead of finished.
const atX = q => q.at == null ? null : typeof q.at === 'function' ? q.at() : q.at;
const seenX = (x, pad) => x != null && x > cam - (pad || 30) && x < cam + VIEWW + (pad || 30);
const placePending = () => nq.some(q => q.s && q.at != null && seenX(atX(q)));
function narrate(s, o) { o = o || {}; if (o.at != null) nq = nq.filter(q => !(q.s && q.at != null && q.at !== o.at && !q.hold)); nq.push(Object.assign({ s }, o)); }
// v16: held(() => { narrate(...); say(...); }) marks a beat that matters. while it is waiting or being said she ambles (never stops), unless she's being chased.
function held(fn) { const i = nq.length; fn(); for (let k = i; k < nq.length; k++) nq[k].hold = 1; }
const storyHold = () => RT < (S.holdT || 0) || nq.some((q, i) => i < 4 && q.hold && (q.s || q.say) && (q.hq = q.hq || RT, RT - q.hq < 10));
const WAITUP = ['wait up.', 'vi. legs. slower.', 'these are not running shoes.', "don't leave me with leo."];
function cutLine() { // she moved on mid-thought
  const g = npen.grp || [npen]; for (const L of g) { if (L.n < 1) { L.fade = RT; L.fq = .01; } else { L.strike = 1; L.doneT = RT - .15; L.cutT = RT; } }
  if (VOICE.cur && VOICE.src === 'narr') voStop();
  npen = null; nwait = 1.3; S.cuts = (S.cuts || 0) + 1; if (Snd.a && Snd.on) Snd.noise(.12, .05, 3200, 1.5);
}
function then(fn) { nq.push({ fn }); }
function freshRows() { nq.push({ fn: () => { for (const L of lines) if (!L.fade) L.fade = RT; S.row = -1; } }); }
function wrapW(str, sz, maxW) { const words = str.split(' '), out = []; let c = ''; for (const w of words) { const t = c ? c + ' ' + w : w; if (c && Hand.width(ctx, t, sz) > maxW) { out.push(c); c = w; } else c = t; } if (c) out.push(c); return out; }
// one thought at a time: when she starts a new one, the last one fades away
function placeLine(it) {
  const sz = it.big ? 30 : 23, chunks = wrapW(it.s, sz, 292), x0 = 54;
  const busy = lines.some(L => !L.fade || RT - L.fade < .3);
  let held = false; for (const L of lines) if (!L.fade) { if (L.keep) { L.keep = false; held = true; } else { L.fade = RT; L.fq = L.strike && !L.cutT ? 2.2 : .35; } } if (!held) S.row = -1; // a heading ("dear nobody.") stays for the line under it
  const dur = voPlay(it.s); if (dur) VOICE.src = 'narr'; const total = chunks.reduce((a, c) => a + Hand.len(c), 0), cps = dur ? Math.max(12, total / (dur * .88)) : 26;
  const made = chunks.map(c => { const r = Math.min(ROWS.length - 1, ++S.row), L = { s: c, x: x0, y: ROWS[r], r, sz, n: busy ? -cps * .4 : 0, len: Hand.len(c), cps, col: INK, seed: strHash(c), t0: RT }; lines.push(L); return L; });
  for (let j = 0; j < made.length - 1; j++) made[j].next = made[j + 1];
  if (it.keep) for (const L of made) L.keep = true;
  if (it.strike) for (const L of made) L.strike = 1;
  if (it.at != null) for (const L of made) { L.at = it.at; L.grp = made; }
  attachWords(it, made, sz);
  npen = made[0]; nwait = dur ? Math.max(0, dur - total / cps) + .45 : 0;
  if (it.hold) S.holdT = RT + (dur || total / cps) + .5;
}
function nstep(dt) {
  if (npen && npen.at != null && (npen.next || npen.n < npen.len * .7)) { const ax = atX(npen); if (ax != null && !seenX(ax, 70) && vi() && (vi().spd || 0) > 95) { cutLine(); return; } } // only when she runs off: at a stroll she finishes the thought
  if (npen) { npen.n += dt * npen.cps; if (Math.random() < dt * 6) Snd.noise(.02, .008, 4200, 2); if (npen.n >= npen.len) { npen.n = npen.len; npen.doneT = RT; if (npen.next) { npen = npen.next; return; } nwait = Math.max(nwait, .4 + Math.min(.6, npen.len / 80)); npen = null; } return; }
  if (nwait > 0) { nwait -= dt; return; }
  const it = nq[0]; if (!it) return;
  if (it.until) { if (it.until()) nq.shift(); return; }
  if (it.say) { // a scripted line waits for the floor, then gets its full time before the story moves on
    if (SPK.cur || SPK.q.some(r => r.pri >= 3)) return;
    nq.shift(); const d = sayNow(it.say[0], it.say[1], it.say[2], false, 3); nwait = Math.max(nwait, d ? d * .9 : 0); if (it.hold) S.holdT = RT + (d || 2); return;
  }
  if (!it.fn && speechHolds()) return;
  if (it.s && it.at != null) { const ax = atX(it); if (ax != null && ax >= cam + VIEWW + 30 && ax < cam + VIEWW + 280) { it.heldT = it.heldT || RT; if (RT - it.heldT < 6) return; } } // its subject is just ahead: wait for it to come into view
  nq.shift();
  if (it.fn) { it.fn(); return; }
  if (it.if && !it.if()) return; // no longer true: it's dropped, not said late
  if (it.maxX && vi() && vi().x > it.maxX) return; // she's walked on far past where it happened: let it go
  if (it.at != null) { const ax = atX(it); if (ax != null && !seenX(ax)) { S.dropped = (S.dropped || 0) + 1; return; } } // v15: what it's about isn't on screen: it's never said late
  placeLine(it);
}
// what people say: quick handwriting over heads, fading. vi's spoken lines are voiced too.
// scripted lines take turns with her narration; everything spoken goes through the director below.
function say(id, s, extra) { nq.push({ say: [id, s, extra] }); }
// a passing remark after something you drew: in the sky if she isn't mid-thought, otherwise over her head
function quip(s) { if (!npen && !nq.length && !VOICE.cur) narrate(s); else sayNow('vi', s, 0, true, 5); }
// ---------- the speech director: one spoken line on screen at a time ----------
// priority: 5 vi reacting to what you did, 4 whoever it happened to, 3 the story's own dialogue, 2 banter and idle chatter.
// every line gets its whole reading time. a new line only cuts in on a less important one (a cut story line comes back after);
// anything that can't be said within a few seconds of when it happened is dropped, not saved up.
const SPK = { cur: null, q: [], endT: -9 };
const readDur = (s, voice) => Math.max(voice ? voice + .7 : 0, 1.7 + Hand.len(s) / 12); // v26: long enough to read
function sayNow(id, s, extra, mute, pri) { return speak(id, s, { extra, mute, pri }); }
function chat(id, s) { return speak(id, s, { pri: 3, ttl: 10 }); } // a scene's dialogue: said in order, as soon as the floor is free, while everyone keeps walking
const voiceWait = r => !r.float && r.id === 'vi' && !r.mute && r.pri <= 3 && VOICE.cur && RT - r.t < r.ttl - 1.5; // her recorded line waits for her narration to finish, rather than being said silently
function speak(id, s, o) {
  o = o || {}; const a = o.float ? null : A[id];
  if (!o.float && (!a || a.erasedT != null || a.inside)) return 0;
  const pri = o.pri != null ? o.pri : id === 'vi' ? 5 : 4;
  const r = { id, a, s, pri, extra: o.extra || 0, mute: !!o.mute, float: o.float || null, bab: o.bab || id, ban: o.ban || null, t: RT, ttl: o.ttl != null ? o.ttl : pri >= 3 ? 3.4 : 2.8 };
  const c = SPK.cur;
  if (c && c.s === s && c.a === a) return Math.max(0, c.dur - (RT - c.t0));
  if (SPK.q.some(q => q.s === s && q.a === a)) return readDur(s);
  if (!c && !voiceWait(r)) return showLine(r);
  if (c && pri > c.pri) { // cut in on something less important
    if (c.pri >= 3 && RT - c.t0 < c.dur * .6 && !c.again) { SPK.q.push(Object.assign(c, { ttl: RT - c.t + 7, again: 1 })); SPK.q.sort((x, y) => y.pri - x.pri || x.t - y.t); } // keeps its place in line
    endLine(c, .2); return showLine(r);
  }
  SPK.q.push(r); SPK.q.sort((x, y) => y.pri - x.pri || x.t - y.t);
  return readDur(s);
}
function showLine(r) {
  let voice = 0;
  if (!r.float && r.id === 'vi' && !VOICE.cur) { voice = voPlay(r.s); if (voice) VOICE.src = 'say'; } // v26: her short lines are voiced now too
  else if (r.id !== 'vi') voice = castPlay(r.float ? 'kow' : r.id, r.s);
  if (!voice && !r.mute) babble(r.bab, r.s);
  r.t0 = RT; r.dur = readDur(r.s, voice) + r.extra; r.px = null; SPK.cur = r; reactTo(r);
  said = said.filter(q => RT - q.t0 < q.dur); said.push(r);
  return r.dur;
}
function endLine(c, fade) { c.dur = Math.min(c.dur, RT - c.t0 + (fade || 0)); if (SPK.cur === c) { SPK.cur = null; SPK.endT = RT + (fade || 0); } }
function hush(a) { if (SPK.cur && SPK.cur.a === a) endLine(SPK.cur, .15); SPK.q = SPK.q.filter(r => r.a !== a); } // something happened to them mid-sentence
function stepSpeech() {
  const c = SPK.cur;
  if (c && (RT - c.t0 >= c.dur || (c.a && (c.a.erasedT != null || c.a.inside)))) endLine(c, 0);
  SPK.q = SPK.q.filter(r => RT - r.t < r.ttl && (r.float || (r.a && r.a.erasedT == null && !r.a.inside && A[r.id] === r.a)));
  if (!SPK.cur && SPK.q.length && RT - SPK.endT > .2) { const i = SPK.q.findIndex(r => !voiceWait(r)); if (i >= 0) showLine(SPK.q.splice(i, 1)[0]); }
}
// her narration and the dialogue run side by side (one line each); a narration line just doesn't start on top of a fresh spoken one
const speechHolds = () => !!((SPK.cur && SPK.cur.pri >= 3 && RT - SPK.cur.t0 < Math.min(1.4, SPK.cur.dur * .45)) || (VOICE.cur && VOICE.src === 'say'));
const calm = () => RT > (S.calmUntil || 0); // after a chain of trouble the street settles a few seconds before it starts anything on its own

// ---------- people ----------
// everyone runs on the same states. what they do with them is who they are.
// who moves whom: a person's feet belong to exactly one plan at a time (think(): down/held > sitting > mad > in love >
// a scripted walk > their own idle life, which is where following vi lives). vi's feet belong to you (the pad), except at
// the very start (mom's goodbye) and at the school gate. everything moves with eased speed: nobody starts or stops dead.
function walkTo(a, x) { a.goalX = clamp(x, 30, WORLD - 30); }
const approach = (v, t, d) => v < t ? Math.min(t, v + d) : Math.max(t, v - d);
const ckOf = a => a.ck != null ? a.ck : a.crouch ? 1 : 0;
// v28: business. when nothing is happening to them, people do their thing, every few seconds, each in their own way.
const BIZ = {
  vi: [['nod', 2.6], ['nod', 2.2], ['sigh', 1.6], ['cross', 2.4]],
  jess: [['phone', 2.2], ['hair', 1.4], ['photo', 1.5], ['laugh', 1.2], ['shrug', 1.1]],
  leo: [['guitar', 2.2], ['drum', 1.8], ['stretch', 1.6], ['cheer', 1], ['nod', 1.8]],
  brad: [['comb', 2.4], ['flex', 1.6], ['laugh', 1.3], ['phone', 2], ['wink', 1]],
  kow: [['scold', 1.4], ['cross', 2.2]]
};
function secrets() { // v31: jess, when vi isn't looking
  const j = A.jess, v = vi(); if (!j || !v || !out(j) || !j.born) return;
  const seen = Math.sign(j.x - v.x) === v.f && Math.abs(j.x - v.x) < 280;
  if (seen) { j.unseen = RT; if (j.priv && RT < j.priv) { j.priv = 0; j.blinkT = 0; kick(j, .05); } return; } // caught: the smile snaps back
  if (RT - (j.unseen || 0) > 1.2 && RT > (j.privNext || 0) && !j.anim && !speaking(j)) { j.priv = RT + 3.8; j.privNext = RT + 5.5 + Math.random() * 4.5; }
}
function bizStep() {
  if (!S || S.done) return; const v = vi(); secrets();
  for (const id in BIZ) {
    const a = A[id]; if (a && a.sit && S.sitMusic && (id === 'vi' || id === 'jess') && !a.anim && RT > (a.bizT || 0)) { anim(a, 'nod', 3); a.bizT = RT + 3.5 + Math.random() * 3; continue; } // on the curb, sharing the earbud
    if (!a || !out(a) || !a.born || a.moving || a.anim || busy(a) || speaking(a) || a.trick || a.texting > RT) continue;
    if (a === v && (RT - NB.lastInput < 2.5 || a.crouch || v.lock)) continue; // vi only fidgets when you leave her be
    if (a.bizT == null) { a.bizT = RT + 2 + Math.random() * 4; continue; } if (RT < a.bizT) continue;
    const L = BIZ[id], b = L[Math.floor(Math.random() * L.length)]; a.bizT = RT + 4.5 + Math.random() * 5;
    if (b[0] === 'photo' && (!PHONE || PHONE.by !== a)) continue;
    anim(a, b[0], b[1]); if (id === 'leo' && b[0] === 'cheer') { a.vy = 150; a.hy = .1; }
  }
}
const GEST = { leo: ['drama', 'cheer', 'shrug'], brad: ['drama', 'wink', 'scold'], jess: ['drama', 'shrug', null], kow: ['scold', 'scold', null], vi: [null] };
function reactTo(r) { // v28: when someone speaks, the speaker moves and the others look and react
  if (!S || r.float || !r.a || r.id === 'float') return; const sp = r.a;
  { let near = null, nd = 1e9; for (const id of ['vi', 'jess', 'leo', 'brad']) { const o = A[id]; if (o && o !== sp && out(o) && Math.abs(o.x - sp.x) < nd) { nd = Math.abs(o.x - sp.x); near = o; } } if (near && nd < 220) sp.lookAt = { x: near.x, until: RT + 2.4 }; } // v29: the speaker looks at someone
  kick(sp, .07); if (!sp.anim && !busy(sp) && Math.random() < .55) { const g = (GEST[sp.id] || [null])[Math.floor(Math.random() * 3) % (GEST[sp.id] || [null]).length]; if (g) anim(sp, g, 1.1); }
  for (const id of ['vi', 'jess', 'leo', 'brad']) {
    const o = A[id]; if (!o || o === sp || !out(o) || !o.born || Math.abs(o.x - sp.x) > 220 || busy(o) && !o.sit) continue;
    o.lookAt = { x: sp.x, until: RT + 2.6 }; // v29
    if (id !== 'brad' && !o.moving && Math.sign(sp.x - o.x) && o.f !== Math.sign(sp.x - o.x) && !o.sit) later(.3, () => { if (!o.moving && !o.sit && !busy(o)) { o.f = Math.sign(sp.x - o.x) || o.f; o.turnT = RT; } }); // v31: the eyes get there first, the head follows
    let re = null, p = Math.random();
    if (sp.id === 'brad') re = id === 'vi' ? (p < .5 ? 'annoyed' : null) : id === 'jess' ? (p < .4 ? 'cross' : null) : id === 'leo' ? (p < .3 ? 'laugh' : null) : null;
    else if (sp.id === 'leo') re = id === 'jess' ? (p < .45 ? 'laugh' : p < .6 ? 'shrug' : null) : id === 'vi' ? (p < .25 ? 'sigh' : null) : null;
    else if (sp.id === 'jess') re = id === 'leo' ? (p < .35 ? 'o' : null) : null;
    else if (sp.id === 'vi') re = id === 'jess' ? (p < .3 ? 'laugh' : null) : id === 'leo' ? (p < .3 ? 'laugh' : null) : null;
    if (!re && id === 'vi' && (sp.id === 'leo' || sp.id === 'jess') && Math.random() < .35) later(.7, () => { o.hide = RT + 1.3; }); // v31: a smile she doesn't let anyone see
    if (re) later(.5 + Math.random() * .6, () => { if (!o.anim && !busy(o)) { anim(o, re, re === 'laugh' ? 1.2 : 1.3); if (re === 'annoyed' && id === 'vi' && Math.random() < .5) closeup(o, 1.8); } });
  }
}
function stepPeople(dt) {
  const v = vi();
  for (const k in A) {
    const a = A[k]; stepActor(a, dt);
    if (a.hy > 0 || a.vy > 0) { a.vy = (a.vy || 0) - GRAV * dt; a.hy = Math.max(0, (a.hy || 0) + a.vy * dt); if (!a.hy) a.vy = 0; }
    a.ck = approach(a.ck == null ? 0 : a.ck, a.crouch ? 1 : 0, dt * 9);
    if (a === v || a.erasedT != null || a.inside) { if (a !== v) { a.spd = 0; a.moving = false; a.vx = 0; } continue; }
    const ox = a.x, plan = think(a, dt), pinned = a.sit || (a.id === 'kow' && a.mode !== 'out');
    const acc = a.board ? 300 : 520, dec = a.board ? 420 : 760; let vx = pinned ? 0 : a.vx || 0;
    if (plan && plan.tx != null && !pinned) {
      const d = plan.tx - a.x, ad = Math.abs(d);
      if (ad < .4 && Math.abs(vx) < 22) { a.x = plan.tx; vx = 0; if (plan.arrive) plan.arrive(); }
      else {
        const want = Math.sign(d) * Math.min(plan.sp, Math.sqrt(2 * 360 * ad) + 2.5); // ease in, and slow down gently to arrive
        vx = approach(vx, want, (Math.sign(want) !== Math.sign(vx) || Math.abs(want) < Math.abs(vx) ? dec : acc) * dt);
        const step = vx * dt;
        if (Math.sign(step) === Math.sign(d) && Math.abs(step) >= ad) { a.x = plan.tx; vx = 0; if (plan.arrive) plan.arrive(); } else a.x += step;
      }
    } else if (!pinned) { vx = approach(vx, 0, dec * dt); a.x += vx * dt; }
    a.vx = vx; a.moving = Math.abs(vx) > 4;
    if (Math.abs(vx) > 10 && !(plan && plan.face)) a.f = Math.sign(vx);
    a.ph += Math.abs(vx) * dt * (Math.abs(vx) > 140 ? .1 : .13); // the legs keep time with the feet
    a.spd = Math.abs(a.x - ox) / Math.max(dt, 1e-4); a.running = a.spd > 135;
    a.behind = a.id === 'kow' && a.mode === 'out' && inYard(a.x) && !sget(a, 'mad');
    // friends look at her when they're standing around (not every time she wobbles past them)
    if (!a.moving && !(plan && plan.face) && a.born && a.id !== 'brad' && a.id !== 'kow' && !a.noFace && a.anim !== 'dead' && !busy(a) && Math.abs(v.x - a.x) > 18 && Math.abs(v.x - a.x) < 260 && RT - (a.turnT || -9) > .7) a.f = Math.sign(v.x - a.x);
  }
  // vi: her legs are yours. the doodled pad in the margin (or the arrow keys): push to walk, further to run, up to jump, hold down to crouch.
  const vx0 = v.x, ph0 = v.ph, inp = padIn();
  if (v.sit && !v.lock && Math.abs(inp.x) > .3) STORY.standUp(); // up off the curb
  const free = !v.lock && !sget(v, 'fallen') && !(v.hold && RT < v.hold) && !v.sit;
  const down = free && (inp.y > .45 || !!v.duck) && (v.hy || 0) < 1; // v22: tap her to duck
  if (!v.lock && down !== !!v.crouch) v.crouch = down;
  if (inp.y < -.55) { if (PAD.armed) { PAD.armed = false; if (free) viJump(); } } else if (inp.y > -.3) PAD.armed = true;
  const chased = chasers(v) > 0;
  let target = 0;
  if (v.goalX != null) { // the school gate: she walks herself in
    const d = v.goalX - v.x;
    if (Math.abs(d) < 1.5) { v.x = v.goalX; v.goalX = null; v.vx = 0; if (v.then) { const f = v.then; v.then = null; f(); } }
    else target = Math.sign(d) * Math.min(v.speed || 100, Math.sqrt(2 * 260 * Math.abs(d)) + 6);
  } else if (free) {
    const m = Math.abs(inp.x); // inside the circle: a stroll up to a walk. pushed past the rim: running.
    let sp = m < PAD_DZ ? 0 : m <= 1 ? 30 + (m - PAD_DZ) / (1 - PAD_DZ) * (86 - 30) : 86 + Math.min(1, (m - 1) / .45) * (148 - 86);
    const musing = !!(npen || (VOICE.cur && VOICE.src === 'narr') || placePending()); // v14: mid-thought she ambles, so her voice keeps up with her feet. push past the rim and she still runs.
    if (musing && !chased && m <= 1) sp = Math.min(sp, (npen && npen.at != null) || placePending() ? 44 : 58); // slower still when the thought is about something right here
    if (chased) sp *= 1.16; if (v.crouch) sp = Math.min(sp, 54);
    if (!chased && m <= 1 && (S.mood || 0) > .3) sp = Math.min(sp, 68); // v24: near the stop she ambles
    // v16: get too far ahead of jess and she calls out; vi slows until she's caught up
    const jl = A.jess; let leash = false;
    if (jl && jl.follow && out(jl) && !busy(jl) && !chased && !S.done) {
      const ahead = Math.abs(v.x - jl.x), away = m >= PAD_DZ ? Math.sign(inp.x) === Math.sign(v.x - jl.x) : v.tapX != null && Math.sign(v.tapX - v.x) === Math.sign(v.x - jl.x);
      if (ahead > 165) S.leash = 1; else if (ahead < 115) S.leash = 0;
      leash = !!S.leash && away;
      if (leash && RT > (S.waitUpT || 0)) { S.waitUpT = RT + 9; S.waitUpN = (S.waitUpN || 0) + 1; chat('jess', WAITUP[(S.waitUpN - 1) % WAITUP.length]); if (S.waitUpN === 2) later(2.5, () => quipOnce('slowjess', "jess walks slow today. like she's counting the cracks.")); }
    } else S.leash = 0;
    const soft = !chased && (leash || storyHold());
    if (soft) sp = Math.min(sp, leash ? 40 : 46);
    target = Math.sign(inp.x) * sp;
    { const st = STORY.stopNow(); if (st && v.x >= st.gate() - 2) { // v23: a stop holds her
      if (target > 0) { S.pushT = (S.pushT || 0) + dt; if (STORY.stopPatient(st) && S.pushT > 1.4) { STORY.stopLeave(st); S.pushT = 0; } else { target = 0; if (RT - (S.notPastT || -9) > 4) { S.notPastT = RT; note(v, STORY.stopPatient(st) ? "(keep pushing and i'll go.)" : STORY.firstAsk(st), { dur: 2.4 }); } } }
      else S.pushT = 0;
      if (v.tapX != null && v.tapX > st.gate()) v.tapX = st.gate(); } }
    if (m >= PAD_DZ) v.tapX = null;
    else if (v.tapX != null) { const d = v.tapX - v.x; if (Math.abs(d) < 3) { v.tapX = null; v.runTo = false; } else target = Math.sign(d) * Math.min(v.runTo ? (chased ? 172 : 148) : soft ? 42 : musing && !chased ? 58 : (S.mood || 0) > .3 && !chased ? 68 : 86, Math.sqrt(2 * 260 * Math.abs(d)) + 6); }
  }
  const vv = v.vx || 0, up = target !== 0 && Math.sign(target) === Math.sign(vv) && Math.abs(target) > Math.abs(vv);
  v.vx = approach(vv, target, (up ? (Math.abs(vv) < 40 ? 260 : 340) : free || v.goalX != null ? 520 : 900) * dt);
  v.x += v.vx * dt; if (v.x < 30 || v.x > WORLD - 40) { v.x = clamp(v.x, 30, WORLD - 40); v.vx = 0; }
  v.moving = Math.abs(v.vx) > 4; v.running = Math.abs(v.vx) > 135;
  if (Math.abs(v.vx) > 6 && Math.sign(v.vx) !== v.f) v.f = Math.sign(v.vx);
  v.ph += Math.abs(v.vx) * dt * (v.running ? .1 : .13); if (v.moving) S.walked = (S.walked || 0) + dt;
  v.spd = Math.abs(v.x - vx0) / Math.max(dt, 1e-4); if (v.moving) v.stillT = RT; else if (v.stillT == null) v.stillT = RT;
  // which side the friends trail on: only swaps when she has really turned around
  const dir = Math.abs(v.vx) > 30 ? Math.sign(v.vx) : 0; if (dir && dir !== (S.side || 1)) { S.sideT = (S.sideT || 0) + dt; if (S.sideT > 1.1) { S.side = dir; S.sideT = 0; } } else S.sideT = 0;
  v.z = v.crouch ? .5 : 3;
  const hid = viHidden(); if (hid && !v.wasHid) note(v, '(hiding)', { dur: 2.4 }); v.wasHid = hid;
  if (v.moving && (v.hy || 0) < 1 && Math.floor(v.ph / Math.PI) !== Math.floor(ph0 / Math.PI)) { S.foot = !S.foot; Snd.noise(.05, v.running ? .035 : .03, S.foot ? 900 : 700, 1.2); } // a footstep on every stride
  for (const k in A) { // turning around is a quick squash, not a pop; and nobody flips back and forth (unless they're really moving that way)
    const a = A[k]; if (a.f === a.pf) continue;
    if (a.pf != null && a !== v && RT - (a.turnT || -9) < .3 && Math.abs(a.vx || 0) < 40) { a.f = a.pf; continue; }
    if (a.pf != null) a.turnT = RT; a.pf = a.f;
  }
}
function chasers(v) { let n = 0; for (const k in A) { const a = A[k], m = sget(a, 'mad'); if (m && m.tgt === v && m.chasing && !m.search && out(a)) n++; } return n; }
function viJump() { const v = vi(); if (!v || v.lock || (v.hy || 0) > 1 || sget(v, 'fallen') || (v.hold && RT < v.hold) || v.sit) return; v.crouch = false; v.vy = 330; v.hy = .1; anim(v, 'jump', .7); Snd.sfx('jump'); }
// what someone does next: being down or held beats everything, then love, then anger, then the story, then their own little life
function think(a, dt) {
  if (a.why && !sget(a, 'mad') && !sget(a, 'smitten')) a.why = null;
  if (sget(a, 'fallen') || (a.hold && RT < a.hold) || a.sit) return null;
  if (a.id === 'kow' && a.mode !== 'out') { kowInside(a, dt); return null; }
  if (a.id === 'mom') return null;
  const md = sget(a, 'mad'); if (md) { const p = madPlan(a, md, dt); if (p !== undefined) return p; }
  const sm = sget(a, 'smitten'); if (sm && present(sm.tgt)) { const t = sm.tgt, tx = ex(t) - 17 * (Math.sign(ex(t) - a.x) || 1); if (Math.random() < dt * 1.5) fawn(a); if (Math.random() < dt * .12) sayNow(a.id, pick(LOVE[a.id] || ['...']), 0, false, 2); return { tx, sp: Math.abs(tx - a.x) > 80 ? 150 : 80, face: 1 }; }
  if (a.goalX != null) return { tx: a.goalX, sp: a.speed || 120, arrive: () => { a.goalX = null; if (a.then) { const f = a.then; a.then = null; f(); } } };
  const f = IDLE[a.id]; return f ? f(a, dt) : null;
}
// following: friends trail behind her (behind = the way she's been walking), and catch up at her pace
function followPlan(a, back) {
  const v = vi(); if (!a.follow) return null;
  if (S.stopT && !S.bus && !S.curb && chasers(v) === 0 && Math.abs(v.x - STOPV) < 34 && !v.moving) { // v22: at the stop everyone has a place
    const m = STOPV - (a.id === 'jess' ? 66 : 128); a.trail = false; // v29: wider places for the bigger heads
    if (Math.abs(a.x - m) > 5) return { tx: m, sp: clamp(Math.abs(a.x - m) * 2.4, 30, 98) };
    return null;
  }
  const side = S.side || 1, want = v.x - side * (back || 60 * a.follow), gap = Math.abs(want - a.x);
  if ((a.x - v.x) * side > 0 && Math.abs(a.x - v.x) < 150) { a.trail = false; return null; } // ahead of her: wait for her to come by, don't walk back through her
  if ((v.vx || 0) * side < -10 || ((a.x - want) * side > 0 && (v.vx || 0) * side > 20)) { a.trail = false; return null; } // she's coming back, or the spot behind her is coming to them: hold still, don't back off
  if (!a.trail && gap > 26) a.trail = true; else if (a.trail && gap < 4 && Math.abs(v.vx || 0) < 20) a.trail = false;
  if (!a.trail) return null;
  if (a.id === 'jess' && chasers(v) === 0) return { tx: want, sp: clamp(gap * 2.4, 40, 98) }; // v16: jess walks. she only runs when vi is running from someone.
  return { tx: want, sp: clamp(gap * 2.4, 40, Math.max(150, Math.abs(v.vx || 0) + 34)) };
}
// ---- anger: brad chases. mrs. kowalski comes out in her slippers. jess glares. leo doesn't do anger.
function madPlan(a, md, dt) {
  if (a.id === 'leo') return undefined;
  if (a.id === 'jess') return null;
  if (a.id !== 'brad' && a.id !== 'kow') return null;
  const t = md.tgt, seen = canSee(a, t);
  if (seen) { md.lastX = ex(t); md.lastSeen = RT; if (md.search) { md.search = 0; note(a, '(THERE.)', { dur: 1.6 }); } }
  const sp = a.id === 'brad' ? 158 : 74;
  if (a.id === 'kow' && (Math.abs(a.x - KDOOR) > 560 || (seen && Math.abs(ex(t) - KDOOR) > 640))) { giveUp(a, md, 'too far from home'); return null; }
  if (RT < (md.go || 0)) { if (seen) a.f = Math.sign(ex(t) - a.x) || a.f; return null; } // a beat to wind up (and for her to run)
  if (seen) {
    if (!md.chasing) { md.chasing = 1; if (t === vi()) { S.chaseT = RT; if (once('chasehint')) S.chaseHintT = RT; } ev('chase', a, 'went after ' + nm(t), md.why); }
    if (Math.abs(ex(t) - a.x) < 13 && (t.hy || 0) < 8) { caught(a, t, md); return null; }
    return { tx: ex(t), sp };
  }
  if (md.lastX != null && Math.abs(a.x - md.lastX) > 6 && RT - md.lastSeen < 3) return { tx: md.lastX, sp };
  if (!md.search) { md.search = RT; note(a, t === vi() ? "(where'd she go?)" : '(lost them)', { dur: 2.6 }); ev('lose', a, 'lost sight of ' + nm(t), md.why); }
  a.f = Math.sin((RT - md.search) * 4.5) > 0 ? 1 : -1; // looking around
  if (RT - md.search > 2.7) reblame(a, md);
  return null;
}
function giveUp(a, md, why) {
  sclr(a, 'mad'); note(a, '(gave up)', { dur: 2.6 }); ev('giveup', a, 'gave up' + (why ? ' (' + why + ')' : ''), md.why);
  if (md.tgt === vi() && md.chasing) S.escapedT = RT;
  talk(a, a.id === 'brad' ? 'ugh. whatever.' : 'hmph.');
}
function reblame(a, md) { // lost her: maybe it was someone else
  let best = null, bd = 230; for (const id of KIDS) { const k = A[id]; if (!k || k === a || k === md.tgt || !canSee(a, k)) continue; const d = Math.abs(k.x - a.x); if (d < bd) { bd = d; best = k; } }
  if (best && Math.random() < .7) { if (md.tgt === vi()) S.escapedT = RT; sclr(a, 'mad'); blame(a, best, md.why, 'lost'); } else giveUp(a, md);
}
function caught(a, t, md) {
  const id = ev('catch', a, 'caught ' + nm(t), md.why);
  sclr(a, 'mad'); a.hold = RT + 2.2; a.f = Math.sign(ex(t) - a.x) || a.f;
  if (t.kind === 'dog') {
    if (a.id === 'kow') { t.led = a; t.bolt = null; talk(a, 'GOTCHA. bad girl.'); if (t.carry && t.carry.owner === 'kow') { const it = t.carry; t.carry = null; it.by = a; a.carry = it; ev('take', a, 'took back ' + nm(it), id); } }
    else { talk(a, 'COME HERE—'); later(.3, () => startle(t, a.x, id, a)); }
    return;
  }
  if (t.kind !== 'person') return;
  if (a.id === 'brad') {
    anim(a, 'noogie', 1.9); t.hold = RT + 1.9; anim(t, 'tiny', 1.9); mem('caught_' + t.id); note(t, '(noogie)', { dur: 2.6 });
    sayNow('brad', t === vi() ? "that's for the— whatever that was." : 'gotcha.');
    later(.7, () => sayNow(t.id, t === vi() ? 'OW. ow. ow.' : t.id === 'leo' ? 'worth it.' : 'BRAD.', 0, t === vi()));
    const l = A.leo, j = A.jess;
    if (t === vi() && l && out(l) && !busy(l) && Math.abs(l.x - t.x) < 150) later(1, () => { sayNow('leo', present(DOG) && sget(DOG, 'loose') ? 'BRAD. is that a DOG?' : 'BRAD. your HAIR.'); a.f = -a.f; a.hold = RT + .7; t.hold = RT + .2; ev('intervene', l, 'distracted brad', id); });
    else if (t === vi() && j && out(j) && !busy(j) && Math.abs(j.x - t.x) < 150) later(1, () => { sayNow('jess', 'touch her again. i dare you.'); later(1.3, () => sayNow('brad', '...whatever.')); ev('intervene', j, 'stared brad down', id); });
  } else {
    anim(a, 'scold', 2.4); t.hold = RT + 1.9; mem('scolded_' + t.id); note(t, '(scolded)', { dur: 2.8 });
    talk(a, t === vi() ? 'I KNOW it was you, young lady.' : 'in MY day, we walked to school QUIETLY.');
    if (t === vi()) later(1.6, () => sayNow('vi', "...it wasn't.", 0, true));
  }
}
// ---- mrs. kowalski ----
function kowOut(k) { if (k.mode === 'out') return; k.mode = 'out'; k.x = KDOOR; k.doorT = RT; k.f = 1; k.wantT = 0; if (Snd.a && Snd.on) Snd.noise(.3, .03, 500, .8); note(k, '(in slippers)', { dur: 3 }); }
function kowCall(k, cause) {
  if (S.kowCalled) return; S.kowCalled = RT; sclr(k, 'mad'); k.callWhy = cause;
  if (k.mode === 'out') { k.goalX = KDOOR; k.speed = 84; k.then = () => kowPhone(k); } else kowPhone(k);
}
function kowPhone(k) {
  k.mode = 'phone'; k.doorT = RT; k.x = KWIN; k.phoneUntil = RT + 7; k.goalX = null;
  ev('call', k, "called vi's mom", k.callWhy); mem('kow_called');
  later(.8, () => floatSay("hello? is this vi's mother?", KWIN, WIN[1] - 10, 3)); later(4, () => floatSay('yes. AGAIN.', KWIN, WIN[1] - 10, 2.6));
  note(k, '(calling my MOM)', { dur: 6 }); later(5.4, () => quip('great. perfect. love that.'));
}
function kowWants(k) { // what needs her outside: her dog loose, her things on the ground, her gnome down
  const D = DOG, see = x => x > SX(700) - 140 && x < SX(1290);
  if (D && present(D) && sget(D, 'loose') && D.led !== k && see(D.x)) return { k: 'dog', x: D.x };
  if (D && D.led === k) return { k: 'lead' };
  for (const b of bods) if (b.owner === 'kow' && present(b) && !b.by && !b.line && b.hy < 3 && b.x > MBX - 60 && b.x < YARD[1] + 40) return { k: 'pick', b, x: b.x }; // what ends up down the street stays there
  if (GNOME && present(GNOME) && sget(GNOME, 'fallen')) return { k: 'gnome', x: GNOME.x };
  return null;
}
function kowInside(k, dt) {
  k.x = KWIN;
  if (k.mode === 'phone') { if (RT > k.phoneUntil) k.mode = 'window'; return; }
  if (S.curtained && !(RT - S.curtained > 2.2 && RT - S.curtained < 5)) { if (RT - (k.errT || 0) > 70 && calm()) { k.errT = RT; kowOut(k); k.errand = 'check'; } return; }
  const w = kowWants(k);
  if (w) { k.wantT = k.wantT || RT; if (RT - k.wantT > 1.3) kowOut(k); } else k.wantT = 0;
  // now and then she checks on her laundry, when nobody's around to see
  const v = vi(); if (!w && RT - (k.errT || 0) > 60 && v && Math.abs(v.x - KDOOR) > 420 && calm()) { k.errT = RT; kowOut(k); k.errand = 'check'; }
}
const IDLE = {
  kow(k, dt) {
    const w = kowWants(k);
    if (k.carry && k.carry.kind === 'laundry') { const it = k.carry; return { tx: it.hx, sp: 72, arrive: () => { k.carry = null; it.by = null; it.line = true; it.x = it.hx; ev('rehang', k, 'hung ' + nm(it) + ' back up', it.why); note(it, sget(it, 'wet') ? '(still wet)' : '(back up)', { dur: 2.6 }); } }; }
    if (k.carry) { const it = k.carry; return { tx: KDOOR, sp: 72, arrive: () => { k.carry = null; it.by = null; it.gone = true; } }; } // mail goes inside
    if (w && w.k === 'dog') { if (Math.abs(DOG.x - k.x) < 14 && DOG.hy < 4) { DOG.led = k; DOG.bolt = null; talk(k, 'PRINCESS. inside. NOW.'); ev('lead', k, 'caught princess', DOG.why); return null; } if (once('kowdog')) talk(k, 'PRINCESS. come HERE.'); return { tx: DOG.x, sp: 80 }; }
    if (w && w.k === 'lead') return { tx: SX(1040), sp: 64 };
    if (w && w.k === 'pick') return { tx: w.x, sp: 72, arrive: () => { if (w.b.by || !present(w.b)) return; k.carry = w.b; w.b.by = k; ev('pickup', k, 'picked up ' + nm(w.b), w.b.why); } };
    if (w && w.k === 'gnome') return { tx: GNOME.x - 10, sp: 72, arrive: () => { if (!sget(GNOME, 'fallen')) return; sclr(GNOME, 'fallen'); anim(k, 'give', .8); ev('fix', k, 'stood her gnome back up', null); note(GNOME, '(fixed)', { dur: 2.4 }); } };
    const v = vi();
    if (k.errand === 'hang' && v && v.x < 470) { if (Math.random() < dt * .4) k.f = -k.f; return { tx: SX(1040) + Math.sin(RT * .4) * 30, sp: 30 }; } // the morning laundry
    if (k.errand === 'check') { if (!k.checkT) k.checkT = RT; if (RT - k.checkT < 6) return { tx: SX(1040), sp: 60 }; k.checkT = 0; k.errand = null; }
    return { tx: KDOOR, sp: 72, arrive: () => { k.mode = 'window'; k.doorT = RT; k.x = KWIN; k.errand = null; } };
  },
  brad(b, dt) {
    const B = S.bus;
    if (B && B.ph === 'stop' && B.boarding === b) return { tx: BRADX - 8, sp: 110, arrive: () => { b.inside = true; ev('board', b, 'got on the bus', null); if (COMB.by === b) COMB.pocket = true; } };
    if (Math.abs(b.x - b.home) > 6) return { tx: b.home, sp: 100 };
    b.f = -1;
    if (RT > (b.nextBit || 0) && b.born) {
      const v = vi(), group = out(v) && Math.abs(v.x - b.x) < 250 && canSee(b, v);
      if (group && RT - (b.heckT || -99) > 12 && !storyBusy() && (b.heckN || 0) < 6 && calm() && !SPK.cur) {
        const i = (b.heckN || 0) % HECKLE.length; b.heckN = (b.heckN || 0) + 1; b.heckT = RT; b.nextBit = RT + 5;
        const m = b.memo || [], grudge = (b.grudge || {}).vi || 0;
        sayNow('brad', grudge && !b.saidGrudge ? (b.saidGrudge = 1, "i KNOW that was you, morticia.") : S.bradFlat && !b.saidHair ? (b.saidHair = 1, 'nobody. talk about. my hair.') : HECKLE[i], 0, false, 2.5); anim(b, i ? 'laugh' : 'o', 1.3); // what happened to him today comes up
        const R = [null, ['leo', '...wow. original.'], ['jess', 'okay, that one was mean.'], ['vi', '...sometimes.']][i];
        const t0 = b.heckT; if (R) later(2.4, () => { const a = A[R[0]]; if (b.heckT === t0 && a && out(a) && !busy(a) && !busy(b)) sayNow(R[0], R[1], 0, R[0] === 'vi', 2); });
      } else {
        const kd = Math.random() < .55 ? 'comb' : 'phone'; anim(b, kd, 2.4); b.nextBit = RT + 4 + Math.random() * 4;
        if (kd === 'comb' && COMB.by === b) { COMB.pocket = false; later(2.4, () => { if (COMB.by === b) COMB.pocket = true; }); }
      }
    }
    return null;
  },
  leo(l, dt) {
    if (l.arriving) { // rolling in: toward vi, but if she's still short of the puddle he stops on her side of it
      const v = vi(); let tx = v.x + 40 * (Math.sign(l.x - v.x) || 1); if (v.x < PUD[0] - 60) tx = Math.max(tx, PUD[0] - 48);
      if (Math.abs(l.x - tx) < 10) { STORY.leoJoin(true); return null; }
      return { tx, sp: 150 };
    }
    if (!l.follow) return null;
    const v = vi(), T0 = l.trick;
    if (T0) {
      if (RT > T0.until || busy(l)) { l.trick = null; return followPlan(l); }
      if (T0.k === 'ride') {
        if (!T0.back && Math.abs(l.x - T0.tx) < 4) { T0.back = 1; T0.tx = v.x - 60; if (Math.random() < .7) sayNow('leo', pick(['kickflip.', '...that was a kickflip.', 'nobody saw that. good.', "that was a 360. you missed it."]), 0, false, 2); }
        if (T0.back) T0.tx = v.x - 60;
        if (T0.back && Math.abs(l.x - T0.tx) < 4) { l.trick = null; return followPlan(l); }
        return { tx: T0.tx, sp: 175 };
      }
      if (T0.k === 'ollie') {
        const c = CAN; if (!present(c) || c.by || c.hy > 2 || c.held) { l.trick = null; return null; }
        if (!T0.jumped) {
          if (Math.abs(c.x - l.x) < 22 && Math.sign(c.x - l.x) === T0.dir) {
            T0.jumped = 1; l.vy = 300; l.hy = .1; const id = ev('trick', l, 'tried to ollie the can', null);
            if (!CAN.why || Math.random() < .6) later(.5, () => sayNow('leo', pick(['ollie.', 'clean.', 'did you SEE that.']), 0, false, 2));
            else later(.32, () => { fall(l, id, null, 'ate it on an ollie', true); CAN.vx = T0.dir * 220; CAN.vy = 140; CAN.kicker = l; CAN.kickT = RT; CAN.why = ev('kick', l, 'kicked the can by accident', id); bodSnd(CAN, 1); noise(l.x, id, 1.6, l); later(.8, () => sayNow('leo', 'i meant to do that.')); jessLate(); });
          }
          return { tx: c.x + T0.dir * 40, sp: 170 };
        }
        return { tx: c.x + T0.dir * 40, sp: 170, arrive: () => { l.trick = null; } };
      }
    }
    if (!storyBusy() && RT > (l.trickT || 0) && !busy(l) && Math.abs(l.x - v.x) < 170 && !S.curb && calm() && !SPK.cur) {
      l.trickT = RT + 9 + Math.random() * 9;
      const canNear = CAN && present(CAN) && !CAN.by && CAN.hy < 2 && !CAN.held && Math.abs(CAN.x - l.x) < 240 && Math.abs(CAN.x - v.x) < 260;
      if (canNear) l.trick = { k: 'ollie', dir: Math.sign(CAN.x - l.x) || 1, until: RT + 6 };
      else l.trick = { k: 'ride', tx: clamp(v.x + 110 + Math.random() * 60, 40, WORLD - 60), until: RT + 7 };
      return null;
    }
    return followPlan(l);
  },
  jess(j, dt) {
    if (!j.follow) {
      if (j.waiting && j.born) { const v = vi(); if (v.x > j.x - 46) { j.waiting = 0; j.pose = null; S.jph = 'closed'; PHONE.pocket = true; if (Snd.a && Snd.on) Snd.tone(1400, .04, 'square', .03, 600); j.follow = 1; mem('jess'); S.jessT = RT; chat('jess', 'you look like a sad lamp.'); chat('vi', 'thank you.'); S.holdT = RT + 4.5; } }
      return null;
    }
    const v = vi(), near = Math.abs(j.x - v.x);
    // her phone: out when she's hanging back, gone the second vi comes close
    if (RT > (j.buzzNext || (S.jessT || RT) + 20)) { j.buzzNext = RT + 22 + Math.random() * 12; if (PHONE.by === j) { buzzJess(); if (near > 70 && !j.texting && !busy(j)) { j.texting = RT + 6; S.jph = 'open'; PHONE.pocket = false; } } }
    if (j.texting) {
      if (near < 52 || RT > j.texting || busy(j) || PHONE.by !== j) { j.texting = 0; j.textNext = RT + 16 + Math.random() * 12; if (S.jph === 'open') { S.jph = 'closed'; PHONE.pocket = true; if (near < 52) { note(j, '(hid it. fast.)', { dur: 2.4 }); ev('pocket', j, 'hid her phone from vi', null); } } }
      else return followPlan(j, 100);
    } else if (RT > (j.textNext || (S.jessT || RT) + 10) && !busy(j) && PHONE.by === j && !S.curb) { j.texting = RT + 7 + Math.random() * 4; S.jph = 'open'; PHONE.pocket = false; return followPlan(j, 100); }
    // she fixes vi's hair clip when vi stands still
    if (j.clip && (v.moving || busy(v))) j.clip = 0;
    if (j.clip && RT < j.clip) return { tx: v.x - 14 * (v.f || 1), sp: 90, face: 1, arrive: () => { if (j.anim !== 'fix') { j.f = Math.sign(v.x - j.x) || 1; anim(j, 'fix', 1.4); later(.8, () => sayNow('vi', '...thanks.', 0, true, 2)); if (once('clip1')) later(1.9, () => sayNow('jess', 'it was crooked. it was hurting me.', 0, false, 2)); } } };
    if (!v.moving && RT - (v.stillT || RT) > 2.5 && near < 100 && RT > (j.clipNext || (S.jessT || 0) + 30) && !busy(j) && !busy(v) && !v.crouch && !v.sit && calm()) { j.clipNext = RT + 45 + Math.random() * 30; j.clip = RT + 3; return null; }
    // something dumb on the street: she takes a photo
    if (RT > (j.photoNext || (S.jessT || 0) + 8) && !busy(j) && !S.curb && !SPK.cur) {
      const d = dumbThing(j);
      if (d) { j.photoNext = RT + 16; (j.shot = j.shot || new Set()).add(d); anim(j, 'photo', 1.5); j.f = Math.sign(ex(d) - j.x) || j.f; sayNow('jess', pick(['for the archive.', 'this is going in the yearbook.', 'documenting.']), 0, false, 2); later(.8, () => { flash = RT - .12; if (Snd.a && Snd.on) Snd.noise(.05, .05, 4000, 2); ev('photo', j, 'took a photo of ' + nm(d), d.why || null); mem('photo'); }); return null; }
    }
    return followPlan(j);
  }
};
function dumbThing(j) {
  const sh = j.shot || new Set(), ok = e => present(e) && !sh.has(e) && Math.abs(ex(e) - j.x) < 230;
  for (const a of people()) if (a !== j && a !== vi() && sget(a, 'fallen') && ok(a)) return a;
  if (S.bradFlat && A.brad && ok(A.brad)) return A.brad;
  if (DOG && sget(DOG, 'loose') && DOG.carry && ok(DOG)) return DOG;
  if (GNOME && sget(GNOME, 'fallen') && ok(GNOME)) return GNOME;
  for (const b of LAUN) if (!b.line && !b.by && ok(b)) return b;
  return null;
}
function jessLate() { const j = A.jess; if (j && out(j) && !busy(j) && j.follow) later(.9, () => { if (!busy(j)) anim(j, 'laugh', 1.4); }); } // jess laughs a beat late
function personRect(a) { const s = scaleOf(a), h = charH(a), w = (lookOf(a).sh + 9) * s, y = a.y - (a.hy || 0); return [a.x - w, y - h - 8, w * 2, h + 12]; }
function inRect(P, r) { let n = 0; for (let i = 0; i < P.length; i += 2) if (P[i] > r[0] && P[i] < r[0] + r[2] && P[i + 1] > r[1] && P[i + 1] < r[1] + r[3]) n++; return n / (P.length / 2); }
function personAt(P) { let best = null, bs = .4; for (const k in A) { const a = A[k]; if (!out(a)) continue; const sc = inRect(P, personRect(a)); if (sc > bs) { bs = sc; best = a; } } return best; }

// ---------- reading what you drew: a tiny $1 recognizer (heart, star, circle, zigzag) ----------
const RN = 48;
function resample(P, n) {
  const pts = []; for (let i = 0; i < P.length; i += 2) pts.push([P[i], P[i + 1]]);
  let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  const I = L / (n - 1), out = [pts[0]]; let D = 0;
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (D + d >= I && d > 0) { const t = (I - D) / d, q = [pts[i - 1][0] + t * (pts[i][0] - pts[i - 1][0]), pts[i - 1][1] + t * (pts[i][1] - pts[i - 1][1])]; out.push(q); pts.splice(i, 0, q); D = 0; }
    else D += d;
  }
  while (out.length < n) out.push(pts[pts.length - 1]); return out.slice(0, n);
}
function normalize(pts) {
  let cx = 0, cy = 0; for (const p of pts) { cx += p[0]; cy += p[1]; } cx /= pts.length; cy /= pts.length;
  const th = Math.atan2(cy - pts[0][1], cx - pts[0][0]), c = Math.cos(-th), s = Math.sin(-th);
  let r = pts.map(p => [(p[0] - cx) * c - (p[1] - cy) * s, (p[0] - cx) * s + (p[1] - cy) * c]);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of r) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
  return r.map(p => [p[0] * 250 / w, p[1] * 250 / h]);
}
function pathD(a, b, th) { const c = Math.cos(th), s = Math.sin(th); let d = 0; for (let i = 0; i < a.length; i++) { const x = a[i][0] * c - a[i][1] * s, y = a[i][0] * s + a[i][1] * c; d += Math.hypot(x - b[i][0], y - b[i][1]); } return d / a.length; }
function bestD(a, b) { let lo = -Math.PI / 4, hi = Math.PI / 4; const phi = .618; let x1 = phi * lo + (1 - phi) * hi, x2 = (1 - phi) * lo + phi * hi, f1 = pathD(a, b, x1), f2 = pathD(a, b, x2); while (hi - lo > .035) { if (f1 < f2) { hi = x2; x2 = x1; f2 = f1; x1 = phi * lo + (1 - phi) * hi; f1 = pathD(a, b, x1); } else { lo = x1; x1 = x2; f1 = f2; x2 = (1 - phi) * lo + phi * hi; f2 = pathD(a, b, x2); } } return Math.min(f1, f2); }
const TPL = (() => {
  const T = [], add = (name, P) => { T.push({ name, p: normalize(resample(P, RN)) }); const R = []; for (let i = P.length - 2; i >= 0; i -= 2) R.push(P[i], P[i + 1]); T.push({ name, p: normalize(resample(R, RN)) }); };
  const circ = [], heart = [], star = []; for (let i = 0; i <= 40; i++) { const g = -Math.PI / 2 + i / 40 * TAU; circ.push(Math.cos(g) * 50, Math.sin(g) * 50); }
  for (let i = 0; i <= 40; i++) { const t = Math.PI + i / 40 * TAU; heart.push(16 * Math.pow(Math.sin(t), 3) * 3, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 3); }
  for (let i = 0; i <= 5; i++) { const g = -Math.PI / 2 + i * TAU * 2 / 5; star.push(Math.cos(g) * 50, Math.sin(g) * 50); }
  add('circle', circ); add('heart', heart); add('star', star);
  const star2 = []; for (let i = 0; i <= 5; i++) { const g = Math.PI * .7 + i * TAU * 2 / 5; star2.push(Math.cos(g) * 50, Math.sin(g) * 50); } add('star', star2);
  add('zigzag', [0, 0, 30, 40, 10, 40, 40, 90]); add('zigzag', [0, 0, 20, 40, 0, 40, 20, 90, 0, 90]); add('zigzag', [0, 0, 25, 30, 50, 0, 75, 30, 100, 0]); add('zigzag', [0, 0, 20, 30, 40, 0, 60, 30]);
  return T;
})();
function recognize(P) {
  if (P.length < 16) return null;
  const I = strokeInfo(P); if (I.w + I.h < 34) return null;
  const pts = normalize(resample(P, RN)); let best = null, bd = 1e9;
  for (const t of TPL) { const d = bestD(pts, t.p); if (d < bd) { bd = d; best = t.name; } }
  const score = 1 - bd / (.5 * Math.hypot(250, 250)), closed = Math.hypot(P[0] - P[P.length - 2], P[1] - P[P.length - 1]) < .45 * Math.hypot(I.w, I.h);
  if ((best === 'circle' || best === 'heart') && !closed) return null;
  return score > .8 ? best : null;
}

// ---------- your pen: six doodles ----------
// a round thing in the sky is a sun. anything else closed or wide in the sky is a cloud. a zigzag anywhere is lightning.
// a heart on or next to a creature makes it fall for whatever's nearest. a round thing near the ground is a ball.
// a dense scribble over something erases it for five seconds. and an unclear drawing is never nothing: vi names it.
const SKYY = 352;
function strokeInfo(P) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, L = 0, cx = 0, cy = 0; const n = P.length / 2;
  for (let i = 0; i < P.length; i += 2) { x0 = Math.min(x0, P[i]); x1 = Math.max(x1, P[i]); y0 = Math.min(y0, P[i + 1]); y1 = Math.max(y1, P[i + 1]); cx += P[i]; cy += P[i + 1]; if (i) L += Math.hypot(P[i] - P[i - 2], P[i + 1] - P[i - 1]); }
  return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0, L, cx: cx / n, cy: cy / n };
}
const rel = (P, ox, oy) => P.map((v, i) => i % 2 ? v - oy : v - ox);
// how many times the line doubles back on itself (with a little hysteresis, so a shaky line isn't a zigzag)
function turns(vals, amp) {
  let n = 0, dir = 0, ext = vals[0];
  for (const v of vals) {
    if (dir === 0) { if (v - ext > amp) { dir = 1; ext = v; } else if (ext - v > amp) { dir = -1; ext = v; } }
    else if (dir === 1) { if (v > ext) ext = v; else if (ext - v > amp) { n++; dir = -1; ext = v; } }
    else { if (v < ext) ext = v; else if (v - ext > amp) { n++; dir = 1; ext = v; } }
  }
  return n;
}
function zigness(P) { const q = resample(P, 40), I = strokeInfo(P); return Math.max(turns(q.map(p => p[0]), Math.max(5, I.w * .25)), turns(q.map(p => p[1]), Math.max(5, I.h * .25))); }
// round-ish: closed, and about as wide as it is tall, and the points sit at a similar distance from the middle
function roundish(P, I) {
  if (I.w < 10 || I.h < 10 || I.w / I.h > 1.9 || I.h / I.w > 1.9) return false;
  const cx = (I.x0 + I.x1) / 2, cy = (I.y0 + I.y1) / 2; let m = 0, s = 0, n = 0;
  for (let i = 0; i < P.length; i += 2) { const d = Math.hypot((P[i] - cx) / I.w, (P[i + 1] - cy) / I.h); m += d; s += d * d; n++; }
  m /= n; return Math.sqrt(Math.max(0, s / n - m * m)) / m < .28;
}
function entUnder(P) { // what a scribble is mostly on top of
  let best = null, bs = .3;
  for (const e of allEnts()) { if (e === vi() && personAt(P) !== vi()) continue; const sc = inRect(P, rectOf(e, e.kind === 'bird' ? 10 : 4)); if (sc > bs) { bs = sc; best = e; } }
  return best;
}
function creatureNear(I, pad) { // the creature whose body is closest to the middle of the drawing
  let best = null, bd = pad; const cx = (I.x0 + I.x1) / 2, cy = (I.y0 + I.y1) / 2;
  for (const e of creatures()) { const r = rectOf(e, 0), dx = Math.max(r[0] - cx, 0, cx - r[0] - r[2]), dy = Math.max(r[1] - cy, 0, cy - r[1] - r[3]), d = Math.hypot(dx, dy); if (d < bd) { bd = d; best = e; } }
  return best;
}
const GUESS = { cloud: "that's... a cloud? sure.", sun: "that's... a sun? fine.", ball: "that's... a ball? okay.", bolt: 'lightning? i guess.', heart: 'is that... a heart? for who.' };
function interpret(P) {
  if (P.length < 8) return;
  const I = strokeInfo(P); if (I.L < 18 || I.w + I.h < 14) return;
  const shape = recognize(P), closed = Math.hypot(P[0] - P[P.length - 2], P[1] - P[P.length - 1]) < .45 * Math.hypot(I.w, I.h) + 6;
  const scrib = I.L > 2.6 * (I.w + I.h) && I.w + I.h > 22, zigStrict = !scrib && !closed && zigness(P) >= 3, zig = zigStrict || (!scrib && !closed && shape === 'zigzag'), round = (shape === 'circle' || (closed && roundish(P, I))) && !scrib && !zig && I.w < I.h * 1.6 && I.h < I.w * 1.6; // the recognizer squashes everything square, so check it's actually round
  if (!scrib && STORY.special(P, I, zigStrict)) return; // the birds, the window, a puddle: drawing on them means something
  let k = null, tgt = null;
  if (scrib && (tgt = entUnder(P))) k = 'erase';
  else if (zig) k = 'bolt';
  else if (shape === 'heart' && (tgt = creatureNear(I, 46))) k = 'heart';
  else if (I.cy < SKYY) { if (round) k = 'sun'; else if (closed || I.w > I.h * 1.25) k = 'cloud'; }
  else if (round && I.w < 110) k = 'ball'; // round, near the ground (or dropped on someone's head)
  let guess = false;
  if (!k) {
    guess = true;
    if (shape === 'heart' && (tgt = creatureNear(I, 150))) k = 'heart';
    else if (I.cy < SKYY) k = I.h > I.w * 1.8 ? 'bolt' : I.w < 46 && I.h < 46 ? 'sun' : 'cloud';
    else if ((tgt = creatureNear(I, 8)) && !scrib) k = 'heart';
    else if (I.h > I.w * 2.2 && I.cy < GROUND - 60) k = 'bolt';
    else k = 'ball';
    if (k !== 'heart') tgt = null;
  }
  const id = act(k === 'erase' ? 'scribbled out ' + nm(tgt) : 'drew ' + (k === 'heart' ? 'a heart on ' + nm(tgt) : k === 'bolt' ? 'lightning' : 'a ' + k), { x: Math.round(I.cx), y: Math.round(I.cy), guess: guess || undefined });
  if (guess) sayNow('vi', GUESS[k], 0, true);
  doodle(k, P, I, tgt, id, guess);
}
function doodle(k, P, I, tgt, id, guess) {
  const quiet = guess;
  if (k === 'erase') { eraseEnt(tgt, id); return; }
  if (k === 'bolt') {
    things.push({ kind: 'bolt', p: rel(P, I.cx, I.cy), x: I.cx, y: I.cy, t0: RT, seed: rnd9(), w: I.w, h: I.h });
    flash = RT; Snd.noise(.9, .09, 200, .6); Snd.noise(.3, .06, 3000, 1); later(.25, () => Snd.noise(1.6, .07, 120, .5));
    for (const e of creatures()) if (Math.abs(ex(e) - I.cx) < 150) startle(e, I.cx, id, null);
    noise(I.cx, id, 3, null); mem('bolt');
    if (!quiet && once('bolt')) later(1.2, () => quip('lightning. dramatic. like me.'));
    return;
  }
  if (k === 'heart') {
    things.push({ kind: 'heartfx', x: I.cx, y: I.cy, t0: RT, seed: rnd9() });
    smite(tgt, id); return;
  }
  if (k === 'sun') {
    things.push({ kind: 'sun', name: 'a sun', p: rel(P, I.cx, I.cy), x: I.cx, y: I.cy, t0: RT, seed: rnd9(), w: I.w, h: I.h, why: id, life: 22, st: {} });
    if (Snd.a) [523, 659, 784].forEach((f, i) => Snd.pluck(f, Snd.a.currentTime + i * .05, .06, 2));
    if (S.skyAsk && !has('sky') && RT - S.skyAsk < 60) mem('sky');
    if (!quiet && once('sun')) quip("ugh. it's too happy.");
    return;
  }
  if (k === 'cloud') {
    things.push({ kind: 'cloud', name: 'a cloud', p: rel(P, I.cx, I.cy), x: I.cx, y: Math.min(I.cy, SKYY - 20), t0: RT, seed: rnd9(), w: clamp(I.w, 40, 200), h: clamp(I.h, 20, 110), why: id, life: 18, wetS: new Set(), acc: 0, st: {} });
    jingle(.6); Snd.noise(1.5, .02, 2500, .4);
    if (S.skyAsk && !has('sky') && RT - S.skyAsk < 60) mem('sky');
    if (!quiet && once('lc')) quip('a cloud. it has places to be.');
    return;
  }
  if (k === 'ball') {
    if (things.filter(t => t.kind === 'ball').length >= 3) { const old = things.find(t => t.kind === 'ball'); old.gone = true; }
    const sz = clamp(Math.max(I.w, I.h), 12, 44), s = sz / Math.max(I.w, I.h, 1);
    things.push({ kind: 'ball', name: 'the ball', p: rel(P, I.cx, I.cy).map(v => v * s), x: I.cx, hy: Math.max(0, GROUND - I.cy - sz / 2), vy: 0, vx: 0, t0: RT, seed: rnd9(), w: sz, h: sz, why: id, life: 50, st: {} });
    Snd.tone(660, .1, 'triangle', .04, 990);
    if (!quiet && once('ball')) quip('a ball. obviously someone is going to kick it.');
  }
}
const rnd9 = () => Math.floor(Math.random() * 999);
function jingle(k) { if (!Snd.a || !Snd.on) return; const t = Snd.a.currentTime, N = [784, 988, 1175, 1568]; N.forEach((f, i) => Snd.pluck(f, t + i * .07, .05 * (k || 1), 1.2)); }
function polyPts(P, ox, oy, seed, w, col, lw, al) { Pen.begin(seed, w); const a = []; for (let i = 0; i < P.length; i += 2) a.push(P[i] + ox + Pen.j() * .5, P[i + 1] + oy + Pen.j() * .5); Pen.S.push(a); Pen.draw(1, col || INK, lw || 2.2, al == null ? 1 : al); }

// ---------- choices: words written into her sentence ----------
function choose(list) {
  const made = [], x0 = 70; let x = x0; // her "and i said..." stays on the page until you pick (see drawLines)
  let r = Math.min(ROWS.length - 1, (S.row == null ? -1 : S.row) + 1); S.row = r; let y = ROWS[r];
  for (const [s, fn] of list) {
    const w = Hand.width(ctx, s, 23); if (made.length && x + w > PW - 12) { x = x0; r++; S.row = r; y = r < ROWS.length ? ROWS[r] : ROWS[ROWS.length - 1] + 32; }
    const p = { s, x, y, w, t0: RT + made.length * .4, done: false, pick: () => { if (made.some(m => m.done)) return; p.done = true; p.chosen = RT; Snd.sfx('check'); made.forEach(m => m.done = true); fn(); } };
    made.push(p); phrases.push(p); x += w + 46;
  }
}

// ---------- the street draws itself: pencil ahead, ink when vi gets close ----------
function item(x0, x1, draw, cover) { const it = { x0, x1, draw, born: null, cover }; items.push(it); return it; }
function drawItems() {
  const v = vi(); Pen.wmul = .78;
  for (const it of items) {
    if (it.x1 < cam - 20 || it.x0 > cam + VIEWW + 20) continue;
    if (it.born == null && it.x0 < v.x + 140) { it.born = RT; Snd.noise(.4, .02, 3800, 2); }
    const wb = it.wobT && RT - it.wobT < .45; if (wb) { const k = (RT - it.wobT) / .45, cx = (it.x0 + it.x1) / 2; ctx.save(); ctx.translate(cx, GROUND); ctx.rotate(Math.sin(k * 26) * .03 * (1 - k)); ctx.translate(-cx, -GROUND); }
    if (it.born == null || RT - it.born < .9) { Pen.boil = 3; it.draw(1, DIM, .3); }
    if (it.born != null) { boil('env'); it.draw(clamp((RT - it.born) / .8, 0, 1), ENVINK, 1); }
    if (wb) ctx.restore();
  }
  Pen.wmul = 1;
}
function drawPerson(a) {
  if (a.inside || a.erasedT != null) return; // went in through a door, or got erased
  if (a.id === 'kow' && a.mode !== 'out') return; // at her window
  const q = a.sq || 0;
  if (Math.abs(q) > .004) { const c = ctx, fy = a.y - (a.hy || 0); c.save(); c.translate(a.x, fy); c.scale(1 - q * .55, 1 + q); c.translate(-a.x, -fy); drawPerson2(a, a.y); c.restore(); } // v28
  else drawPerson2(a, a.y);
  drawActing(a);
}
function drawPerson2(a, y0) {
  const tk = a.turnT == null ? 1 : (RT - a.turnT) / .17;
  if (tk < 1 && a.born) { const c = ctx; c.save(); c.translate(a.x, 0); c.scale(.35 + .65 * (1 - (1 - tk) * (1 - tk)), 1); c.translate(-a.x, 0); drawPerson3(a, y0); c.restore(); return; }
  drawPerson3(a, y0);
}
function drawPerson3(a, y0) {
  if (!a.born) { const f = a.faint; a.faint = true; drawChar(a); a.faint = f; a.y = y0; return; }
  const k = clamp((RT - a.born) / .8, 0, 1);
  if (k < 1) {
    const h = charH(a), top = a.y - h - 6;
    const f = a.faint; a.faint = true; drawChar(a); a.faint = f;
    ctx.save(); ctx.beginPath(); ctx.rect(a.x - 60, top - 20, 120, (h + 30) * k); ctx.clip(); drawChar(a); ctx.restore();
    boil('fx'); Pen.begin(5101, 1.4).scribble(a.x + Math.sin(RT * 30) * 14, top + (h + 10) * k, 5, 5); Pen.draw(1, INK, 1.4, .8);
  } else drawChar(a);
  if (a.board) { boil('env'); const by = a.y - (a.hy || 0), sp = a.anim === 'dead' ? 14 : 0; Pen.begin(5001, .5).line(a.x - 18 + sp, by + 2, a.x + 18 + sp, by + 2, 0).circ(a.x - 12 + sp, by + 6, 3).circ(a.x + 12 + sp, by + 6, 3); Pen.draw(1, INK, 1.6); }
  if (a.doodles && !a.crouch && a.anim !== 'dead') { boil('char'); for (const d of a.doodles) polyPts(d.p, a.x, a.y - a.hop - (a.hy || 0), d.seed, .5, d.halo ? ACC.yel : d.col || INK, 2.2); }
  a.y = y0;
}
// a bit of page cleared behind words, so they read over whatever's drawn under them (feathered: two soft layers)
function backing(x, y, w, h, al) {
  if (al <= .01) return; const c = ctx; c.save(); c.fillStyle = SOLID;
  for (const [g, a] of [[3, .45], [0, .75]]) { c.globalAlpha = al * a; c.beginPath(); if (c.roundRect) c.roundRect(x - g, y - g, w + g * 2, h + g * 2, (h + g * 2) / 2); else c.rect(x - g, y - g, w + g * 2, h + g * 2); c.fill(); }
  c.restore();
}
// v39: where the top of someone's hair really is (charH stops at the skull; hair and hats go higher)
const HAIRUP = { jess: 1.05, leo: 1, vi: .55, kow: .55, brad: .4, mom: .45 };
function headTop(p) { return p.y - (p.hop || 0) - (p.hy || 0) * .35 - charH(p) - lookOf(p).head * (HAIRUP[p.id] || .5) * scaleOf(p); }
function headsUnder(x0, x1, a) { let t = a ? headTop(a) : 1e9; for (const k in A) { const p = A[k]; if (!p || p === a || p.kind !== 'person' || p.erasedT != null || p.inside || (p.id === 'kow' && p.mode !== 'out')) continue; if (p.x + 7 > x0 && p.x - 7 < x1) t = Math.min(t, headTop(p)); } return t; }
function drawSaid() {
  boil('text'); said = said.filter(q => RT - q.t0 < q.dur);
  const placed = SAIDBOX = [];
  for (const q of said.slice().sort((x, y) => (x === SPK.cur) - (y === SPK.cur))) { // the line being said is placed last, so it wins the space
    const a = q.a; if (a && (a.erasedT != null || a.inside || (a.id === 'kow' && a.mode !== 'out'))) continue;
    const k = RT - q.t0, al = clamp(Math.min(k * 6, (q.dur - k) * 2.2), 0, 1), lw = q.lw || (q.lw = wrapW(q.s, 16, 160)), w = q.w || (q.w = Math.max(...lw.map(l => Hand.width(ctx, l, 16)))), nl = lw.length;
    let x, y;
    if (q.float) { x = q.float.x - w / 2; y = q.float.y - (nl - 1) * 18; }
    else { x = a.x - w / 2; y = headTop(a) - 13 - (nl - 1) * 18; } // a hop barely moves the words
    x = clamp(x, cam + 6, cam + VIEWW - 6 - w);
    { const top = headsUnder(x - 4, x + w + 4, q.float ? null : a); y = Math.min(y, top - 13 - (nl - 1) * 18); } // v39: words never sit on anyone's face (asides too)
    y = Math.max(96, y);
    for (let it = 0; it < 6; it++) { const p = placed.find(p => x < p.x + p.w + 6 && x + w + 6 > p.x && y - 15 < p.b && y + (nl - 1) * 18 + 5 > p.t); if (!p) break; y = p.t - 5 - (nl - 1) * 18 - 4; }
    if (q.px == null) { q.px = x; q.py = y; } else { const e = Math.min(1, (RT - q.pt) * 9); q.px += (x - q.px) * e; q.py += (y - q.py) * e; } q.pt = RT; // the words drift with the speaker, they don't jump
    x = q.px; y = q.py;
    placed.push({ x, w, t: y - 15, b: y + (nl - 1) * 18 + 5 });
    if (!q.float && a && al > .05) { const yb = y + (nl - 1) * 18 + 5, tx = clamp(a.x, x + 8, x + w - 8), ty = Math.min(headTop(a) - 1, yb + 10); if (ty > yb + 3) { Pen.begin(strHash(q.s) + 7, .25).line(tx - 2, yb, tx + (a.x - tx) * .5, ty, 0).line(tx + 3, yb, tx + (a.x - tx) * .5, ty, 0); Pen.draw(1, a === vi() ? VIRED : INK, 1.6, al * .9); } } // v39: a little tail, so you know who's talking
    let n = k * 40; lw.forEach((l, i) => { if (n > 0) { const lwd = q.lws ? q.lws[i] : (q.lws = lw.map(t => Hand.width(ctx, t, 16)))[i]; backing(x - 5, y + i * 18 - 14, lwd * Math.min(1, n / l.length) + 10, 19, al * .8); Hand.write(ctx, l, x, y + i * 18, 16, Math.floor(n), { alpha: al, seed: strHash(l), col: a === vi() ? VIRED : INK }); } n -= l.length; });
  }
}
function drawThings() {
  things = things.filter(t => !t.gone);
  for (const t of things) {
    if (t.erasedT != null) continue;
    const k = RT - t.t0; boil('fx');
    if (t.kind === 'sun' || t.kind === 'bolt') {
      const life = t.kind === 'sun' ? t.life : 1.3, al = clamp((life - k) / 1.2, 0, 1), fy = Math.sin(k * 1.6 + t.seed) * 4;
      ctx.save(); ctx.translate(t.x, t.y + fy);
      polyPts(t.p, 0, 0, t.seed, .6, t.kind === 'bolt' ? ACC.yel : INK, t.kind === 'bolt' ? 3 : 2.2, al);
      if (t.kind === 'sun') { const r = Math.max(t.w, t.h) / 2 + 8; for (let i = 0; i < 10; i++) { const g = i / 10 * TAU + k * .4; Pen.begin(t.seed + i, .4).line(Math.cos(g) * r, Math.sin(g) * r, Math.cos(g) * (r + 10 + Math.sin(k * 3 + i) * 3), Math.sin(g) * (r + 10 + Math.sin(k * 3 + i) * 3), 0); Pen.draw(1, ACC.yel, 1.8, al); }
        const gy = GROUND - t.y - fy; ctx.globalAlpha = .05 * al; ctx.fillStyle = ACC.yel; ctx.beginPath(); ctx.moveTo(-r * .6, r * .6); ctx.lineTo(r * .6, r * .6); ctx.lineTo(95, gy); ctx.lineTo(-95, gy); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; }
      ctx.restore();
    } else if (t.kind === 'cloud') {
      const al = clamp((t.life - k) / 1.4, 0, 1), bob = Math.sin(k * 1.4 + t.seed) * 3; ctx.save(); ctx.translate(t.x, t.y + bob); polyPts(t.p, 0, 0, t.seed, .5, INK, 2.2, al); ctx.restore();
      const rb = t.y + bob + t.h / 2; for (let i = 0; i < 14; i++) { const q = (k * 1.8 + i * .37) % 1, rx = t.x - t.w * .4 + (i % 7) * t.w * .8 / 6 + (i > 6 ? 3 : 0); Pen.begin(t.seed + 10 + i, .2).line(rx, rb + 4 + q * (GROUND - rb - 8), rx - 2, rb + 14 + q * (GROUND - rb - 8), 0); Pen.draw(1, ACC.cyan, 1.8, al * (1 - q * .4) * clamp(k * 2, 0, 1)); }
    } else if (t.kind === 'heartfx') {
      if (k > 1.6) { t.gone = true; continue; } Pen.begin(77, .4).heart(t.x, t.y - k * 30, 9 + k * 4); Pen.draw(1, ACC.pink, 2.2, 1 - k / 1.6);
    } else if (t.kind === 'ball') {
      const al = clamp((t.life - k) / 1.2, 0, 1), p = t.by ? bodPos(t) : [t.x, GROUND - (t.hy || 0)];
      ctx.save(); ctx.translate(p[0], p[1] - t.h / 2 + (t.by ? 4 : 0)); ctx.rotate(t.x / 20); if (t.by) ctx.scale(.7, .7); polyPts(t.p, 0, 0, t.seed, .4, INK, 2.2, al); ctx.restore();
    }
  }
  crumbs = crumbs.filter(c => (c.t += 1 / 60) < .9);
  for (const c of crumbs) { c.x += c.vx / 60; c.y += c.vy / 60; c.vy += 3; fillCirc(c.x, c.y, 1.6, c.col || INK, 1 - c.t / .9); }
}
// the doodles live by the same rules as everything else
function stepThings(dt) {
  for (const t of things) {
    if (t.gone || t.erasedT != null) continue;
    const k = RT - t.t0;
    if (t.kind === 'bolt' && k > 1.3) t.gone = true;
    if ((t.kind === 'sun' || t.kind === 'cloud' || t.kind === 'ball') && k > t.life) { t.gone = true; if (t.by) { t.by.carry = null; t.by = null; } continue; }
    if (t.kind === 'cloud') {
      t.x += WIND * dt; if (k < .6 || k > t.life - 1) continue;
      // rain makes whatever is under it wet
      const x0 = t.x - t.w * .42, x1 = t.x + t.w * .42;
      for (const e of wettables()) { if (t.wetS.has(e)) continue; const x = ex(e); if (x > x0 && x < x1) { t.wetS.add(e); wet(e, t.why, null, 'got rained on'); } }
      // rain on bare ground for a couple of seconds leaves a puddle, and it stays
      t.acc += dt; if (t.acc > 2.4) { t.acc = 0; const cx = t.x, hw = clamp(t.w * .3, 20, 40); if (cx > 220 && cx < SCHOOL - 40 && !puddleAt(cx, hw + 30) && !inYard(cx) && PUDS.length < 9) { const pd = mkPuddle(cx - hw, cx + hw, false); pd.why = ev('puddle', pd, 'formed in the rain', t.why, { x: Math.round(cx) }); note(pd, '(new puddle)', { x: cx, y: GROUND - 6, dur: 4 }); } }
      continue;
    }
    if (t.kind === 'sun') { // sun dries wet things under it and wakes sleeping things
      for (const e of wettables()) { if (Math.abs(ex(e) - t.x) > 95) continue; e.sunT = (e.sunT || 0) + dt; if (e.sunT > 1.3 && sget(e, 'wet')) { e.sunT = 0; dry(e, t.why); } }
      if (DOG && present(DOG) && sget(DOG, 'asleep') && Math.abs(DOG.x - t.x) < 95) { sclr(DOG, 'asleep'); ev('wake', DOG, 'woke up in the sun', t.why); note(DOG, '(awake)'); }
      continue;
    }
    if (t.kind === 'ball') stepBall(t, dt);
  }
}
function stepBall(t, dt) {
  if (t.by) return; // in the dog's mouth
  if (t.held) { const k = Math.min(1, dt * 14), nx = t.x + (t.tx - t.x) * k, h0 = t.hy || 0, nh = h0 + (Math.max(0, GROUND - t.ty) - h0) * k; t.dvx = lerp(t.dvx || 0, (nx - t.x) / dt, .5); t.dvy = lerp(t.dvy || 0, (nh - h0) / dt, .5); t.x = nx; t.hy = nh; return; }
  t.vy = (t.vy || 0) - 600 * dt; t.hy = Math.max(0, (t.hy || 0) + t.vy * dt);
  if (t.hy === 0) { if (t.vy < -60 && Snd.a && Snd.on) Snd.noise(.05, .03, 700, 1); t.vy = Math.abs(t.vy) * .6 > 60 ? Math.abs(t.vy) * .6 : 0; t.vx = (t.vx || 0) * (1 - dt * .8); }
  t.x = clamp(t.x + (t.vx || 0) * dt, 10, WORLD - 10); if (t.x <= 10 || t.x >= WORLD - 10) t.vx = -t.vx;
  // leo and brad kick it when it comes to them
  for (const id of ['leo', 'brad']) {
    const a = A[id]; if (!a || !out(a) || busy(a) || a.sit || RT - (t.kickT || -9) < .9 || (t.kicker === a && RT - t.kickT < 3) || (a.hy || 0) > 4) continue;
    if (Math.abs(a.x - t.x) < 14 && t.hy < 12 && Math.abs(t.vx || 0) < 100) kickBall(a, t);
  }
  // a fast ball hits whoever it meets. low, it trips them (unless they jump).
  if (Math.abs(t.vx || 0) > 120 || t.vy < -160) for (const p of people()) {
    if (p === t.kicker && RT - t.kickT < .6) continue; if (RT - (t.hitT || -9) < .5) continue;
    if (Math.abs(p.x - t.x) > 10 + t.w * .3) continue;
    const bot = p.y - (p.hy || 0), h = charH(p); if (GROUND - t.hy - t.h > bot || GROUND - t.hy < bot - h) continue;
    t.hitT = RT; const low = t.hy < 10 && Math.abs(t.vx) > 120;
    if (low && p.moving) fall(p, t.why, t, 'tripped over a ball'); else hit(p, t.why, t, 'got hit by a ball');
    t.vx = -(t.vx || 0) * .4; t.vy = Math.max(t.vy, 120); break;
  }
  if (present(GNOME) && !sget(GNOME, 'fallen') && Math.abs(t.vx || 0) > 100 && Math.abs(GNOME.x - t.x) < 10 && t.hy < 20) { hit(GNOME, t.why, t, 'got hit by a ball'); t.vx = -t.vx * .5; }
  if (present(DOG) && Math.abs(t.vx || 0) > 160 && Math.abs(DOG.x - t.x) < 10 && t.hy < 16 && DOG.hy < 4 && sget(DOG, 'loose') && RT - (t.hitT || -9) > .5) { t.hitT = RT; hit(DOG, t.why, t, 'got hit by a ball'); t.vx = -t.vx * .4; }
}
function kickBall(a, t) {
  let dir = a.f || 1;
  if (a.id === 'brad') { let best = null, bd = 260; for (const id of ['vi', 'jess', 'leo']) { const k = A[id]; if (k && out(k) && Math.abs(k.x - a.x) < bd && canSee(a, k)) { bd = Math.abs(k.x - a.x); best = k; } } if (best) dir = Math.sign(best.x - a.x) || dir; }
  t.vx = dir * (240 + Math.random() * 80); t.vy = 200 + Math.random() * 80; t.kicker = a; t.kickT = RT; t.why = ev('kick', a, 'kicked the ball', t.why);
  anim(a, 'cheer', .6); if (Snd.a && Snd.on) Snd.noise(.08, .08, 800, 1);
  if (a.id === 'leo' && RT - (a.rT || -9) > 3) { a.rT = RT; sayNow('leo', pick(['GOAL.', 'header. no wait. foot.', 'pelé.']), 0, false, 3); }
  if (a.id === 'brad' && RT - (a.rT || -9) > 3) { a.rT = RT; sayNow('brad', 'heads UP.', 0, false, 3); }
}
// ---- the diary's pencil notes, next to whatever changed ----
function noteAnchor(n) {
  if (n.x != null) return [n.x, n.y];
  const e = n.e; if (!e) return null;
  if (e.erasedT != null) return e.erasedAt || null;
  if (e.kind === 'person') { if (e.inside) return null; if (e.id === 'kow' && e.mode !== 'out') return [KWIN + 16, WIN[1] + 6]; return [e.x + 4, e.y - (e.hy || 0) - charH(e) + 8]; }
  const g = geom(e); return [g[0], g[1] - g[2]];
}
function drawNotes() {
  NOTES = NOTES.filter(n => n.shown != null ? RT - n.shown < n.dur : RT - n.t0 < 3); // never shown in time: dropped
  const vis = NOTES.filter(n => n.shown != null && !n.out);
  for (const n of NOTES) {
    if (n.shown != null) continue;
    const a = noteAnchor(n); if (!a || a[0] < cam + 4 || a[0] > cam + VIEWW - 4) continue;
    if (vis.length >= 2) { const old = n.mine && vis.find(m => !m.mine && RT - m.shown > .8); if (!old) continue; old.out = 1; old.dur = Math.min(old.dur, RT - old.shown + .35); vis.splice(vis.indexOf(old), 1); } // her own notes can nudge out an older one
    n.shown = RT; vis.push(n);
  }
  boil('text'); const placed = [];
  for (const n of NOTES) {
    if (n.shown == null) continue;
    const a = noteAnchor(n); if (!a || a[0] < cam - 60 || a[0] > cam + VIEWW + 60) continue;
    const k = RT - n.shown, al = clamp(Math.min(k * 5, (n.dur - k) / .5), 0, 1), sz = 15, w = Hand.width(ctx, n.s.replace(/[~^_]/g, ''), sz);
    let x = a[0] + 15, y = a[1] + 9; if (x + w > cam + VIEWW - 4) x = a[0] - 15 - w; if (x < cam + 4) x = cam + 4;
    for (const k2 in A) { const p = A[k2]; if (!p || p.kind !== 'person' || p.inside || p.erasedT != null || (p.id === 'kow' && p.mode !== 'out')) continue; const hw = lookOf(p).head * 1.5 * scaleOf(p), chin = p.y - (p.hy || 0) - charH(p) + lookOf(p).head * 2.6 * scaleOf(p); if (x < p.x + hw && x + w > p.x - hw && y > headTop(p) - 2 && y - 12 < chin) y = chin + 13; } // v39: pencil asides slide under faces, never across them
    for (let it = 0; it < 6; it++) { const p = placed.find(p => x < p.x + p.w + 4 && x + w + 4 > p.x && Math.abs(y - p.y) < 15) || SAIDBOX.find(p => x < p.x + p.w + 4 && x + w + 4 > p.x && y - 12 < p.b && y + 3 > p.t); if (!p) break; y = (p.b != null ? p.b + 14 : p.y + 16); } // below whatever's in the way, beside the body
    y = Math.max(y, 120); placed.push({ x, y, w }); n.lx = x; n.ly = y;
    backing(x - 4, y - 12, w * Math.min(1, k * 46 / Math.max(1, n.s.length)) + 8, 16, al * .7);
    Hand.write(ctx, n.s, x, y, sz, Math.floor(k * 46), { col: '#c9c3da', alpha: al, seed: strHash(n.s) + 3, wob: .8 });
    const left = x > a[0], sx = left ? x - 2 : x + w + 2, sy = y - 4, tx = a[0] + (left ? 2 : -2), ty = a[1] - 1, mx = (sx + tx) / 2, my = Math.min(sy, ty) - 4;
    Pen.begin(strHash(n.s) + 9, .3).poly([sx, sy, mx, my, tx, ty]).line(tx, ty, tx + (left ? 3 : -3), ty - 4, 0).line(tx, ty, tx + (left ? 4.5 : -4.5), ty + 1, 0); Pen.draw(clamp(k * 3, 0, 1), DIM, 1.1, al * .8);
  }
}
// ---- the end: vi's list, written from what actually happened ----
function endList() {
  const L = LOG, first = f => { const e = L.find(f); return e ? e.t : null; }, count = f => L.filter(f).length, items = [];
  const add = (t, s) => { if (t != null) items.push([t, s]); };
  add(first(e => e.rule === 'mess' && e.who === 'brad'), "brad's hair.");
  const dogT = first(e => e.rule === 'loose'), laund = first(e => e.rule === 'grab' && e.who === 'princess' && /^grabbed her (sheet|bloomers|sock)/.test(e.what)),
    laundPud = first(e => e.rule === 'wet' && /^her (sheet|bloomers|sock)$/.test(e.who) && e.what === 'landed in a puddle'), laundRain = first(e => e.rule === 'wet' && /^her (sheet|bloomers|sock)$/.test(e.who) && e.what === 'got rained on');
  if (dogT != null || laund != null) add(Math.min(dogT == null ? 1e9 : dogT, laund == null ? 1e9 : laund), 'the dog.' + (laund != null ? ' and the laundry.' : '') + (laundPud != null ? ' and where the laundry ended up.' : ''));
  else add(laundRain, "mrs. kowalski's laundry. it was dry. then it wasn't.");
  const call = first(e => e.rule === 'call'), kowOut = first(e => e.rule === 'blame' && e.who === 'kow');
  if (call != null) add(call, 'mrs. kowalski calling my mom.'); else add(kowOut, 'mrs. kowalski. outside. in slippers.');
  const lp = count(e => e.rule === 'slip' && e.who === 'leo'); add(first(e => e.rule === 'slip' && e.who === 'leo'), lp > 2 ? 'leo. in the puddle. (a lot.)' : lp > 1 ? 'leo. in the puddle. (twice.)' : 'leo. in the puddle.');
  add(first(e => e.rule === 'missbus'), 'brad missing the bus.');
  add(first(e => e.rule === 'catch' && e.who === 'brad' && e.what === 'caught vi'), 'the noogie.');
  add(first(e => e.rule === 'fall' && e.who === 'brad'), 'brad. horizontal.');
  add(first(e => e.rule === 'fall' && e.who === 'her gnome'), 'the gnome.');
  add(first(e => e.rule === 'wet' && e.who === 'jess'), "jess's cardigan.");
  const np = count(e => e.rule === 'puddle'); add(first(e => e.rule === 'puddle'), np > 1 ? 'the puddles. plural.' : 'the new puddle.');
  add(first(e => e.rule === 'act' && e.what === 'drew lightning'), 'the lightning. at eight a.m.');
  add(first(e => e.rule === 'startle' && e.who === 'a bird'), 'the birds.');
  const er = L.find(e => e.rule === 'erase'); if (er) add(er.t, (er.who === 'princess' ? 'the dog' : er.who === 'kow' ? 'mrs. kowalski' : /puddle/.test(er.who) ? 'a puddle' : er.who) + ' disappearing for five seconds.');
  const sm = L.find(e => e.rule === 'smitten' && e.who !== 'vi'); if (sm) add(sm.t, sm.who === 'brad' && sm.tgt === 'her gnome' ? "brad and the gnome. i don't want to talk about it." : (sm.who === 'princess' ? 'the dog' : sm.who === 'kow' ? 'mrs. kowalski' : sm.who) + ' falling in love with ' + (sm.tgt === 'vi' ? 'me. gross.' : sm.tgt === 'princess' ? 'a dog.' : sm.tgt + '.'));
  add(first(e => e.rule === 'grab' && e.what === "grabbed brad's comb"), "brad's comb.");
  add(first(e => e.rule === 'drop' && e.who === "jess's phone"), "jess's phone. (i didn't look.)");
  items.sort((a, b) => a[0] - b[0]);
  const out0 = items.slice(0, 7).map((it, i) => (i + 1) + '. ' + it[1]);
  const did = L.some(e => e.rule === 'act' || e.rule === 'draw');
  if (!out0.length) out0.push(S.kindN ? '1. nothing. today was... nice? suspicious.' : '1. nothing. nothing happened. i was there.');
  const n = out0.length, blanks = Math.max(1, Math.min(3, 9 - n));
  for (let i = 0; i < blanks; i++) out0.push((n + i + 1) + '. ________');
  if (!did && items.length) out0.push("(and i didn't even do anything.)");
  out0.push('(to be continued.)');
  return out0;
}
function drawLines() {
  const open = phrases.some(p => !p.done);
  for (const L of lines) if (!L.fade && L.doneT && !open && RT - L.doneT > (L.lwKeep && L.lwKeep.state === 'line' ? 9 : 4.5) && !(L.lwKeep && NB && NB.in === L.lwKeep.hop) && !(L.sz > 23 && lines.some(M => M !== L && !M.fade && M.t0 > L.t0))) L.fade = RT; // ink sinks back into the page
  for (const L of lines) if (L.cutT && !L.fade && RT - L.cutT > 1.1) { L.fade = RT; L.fq = .8; }
  lines = lines.filter(L => !L.fade || RT - L.fade < (L.fq || 1.2));
  for (const L of lines) { if (L.n < 1) continue; boil('text'); const al = L.fade ? 1 - (RT - L.fade) / (L.fq || 1.2) : 1; if (L.lw) writeLW(L, al); else Hand.write(ctx, L.s, L.x, L.y, L.sz, Math.floor(L.n), { col: L.col, seed: L.seed, alpha: al });
    if (L.strike && L.doneT) { const k = clamp((RT - L.doneT - .15) / .3, 0, 1); if (k > 0) { const w = Hand.width(ctx, L.s, L.sz) * clamp(L.n / Math.max(1, L.len), 0, 1); Pen.begin(5200 + (L.seed % 97), .8).line(L.x - 4, L.y - L.sz * .28 + 1, L.x + w + 6, L.y - L.sz * .28 - 2, 2); Pen.draw(k, RED, 2.2, al); } } }
  phrases = phrases.filter(p => !(p.done && RT - (p.chosen || p.doneT || RT) > 4));
  for (const p of phrases) {
    if (RT < p.t0) continue; if (p.done && !p.doneT) p.doneT = RT;
    const al = p.done && !p.chosen ? clamp(.3 - (RT - p.doneT) * .3, 0, 1) : p.chosen ? clamp(1 - (RT - p.chosen - 3), 0, 1) : 1;
    boil('text'); Hand.write(ctx, p.s, p.x, p.y, 23, Math.floor((RT - p.t0) * 40), { seed: strHash(p.s), alpha: al });
    if (p.chosen) { Pen.begin(strHash(p.s) + 2, .8).circ(p.x + p.w / 2, p.y - 7, p.w / 2 + 14, 17); Pen.draw(clamp((RT - p.chosen) / .35, 0, 1), VIRED, 2, al); } // v19: her red
    else if (!p.done) { Pen.begin(strHash(p.s) + 3, .6).line(p.x, p.y + 6, p.x + p.w, p.y + 5, 2); Pen.draw(1, VIRED, 1.4, .5 + .4 * Math.sin(RT * 3)); }
  }
}
// where she's headed: a small pencil tick on the ground. and until you've walked her once, one quiet pencil note.
function drawWalkHint() { // v22: no pad. her pencil tells you once; and when someone's after her
  drawWish(); if (!S || state !== 'play') return; const v = vi(); if (!v) return;
  const px = (v.x - cam) * Z, fy = (v.y - GROUND) * Z + GY;
  if (!S.tapUsed && S.introDone && RT - S.introDone > 1.2) { const a = clamp((RT - S.introDone - 1.2) / 1, 0, 1) * (.6 + .2 * Math.sin(RT * 2.4)), hx = clamp(px + 60, 40, 190), hy = fy + 12;
    boil('text'); Hand.write(ctx, "(tap the street. i'll walk there.)", hx - 40, hy + 26, 19, null, { col: '#d4cee2', seed: 6450, alpha: a }); // v40: bigger, brighter
    Pen.begin(6451, .6).circ(hx + 50, hy, 10, 4.5); Pen.draw(1, '#d4cee2', 1.6, a); }
  if (S.chaseHintT && RT - S.chaseHintT < 7) { const k = RT - S.chaseHintT, ha = clamp(Math.min(k * 2, 7 - k), 0, 1) * .9, top = fy - charH(v) * scaleOf(v) * Z - 26;
    boil('text'); Hand.write(ctx, '(tap me: hide. flick up: jump.)', clamp(px - 100, 8, 170), top, 18, null, { col: VIRED, seed: 6452, alpha: ha }); }
}
function drawWish() { // v22: the wish sits at the top of the page in pencil until it's answered
  const W = S && S.wish; if (!W || W.quiet || state !== 'play') return;
  const s = WISHES[W.id].s, fade = (W.tick || W.skipT) ? clamp(1 - (RT - (W.tick || W.skipT) - 4) / 1.5, 0, 1) : 1;
  const WB = S.wishes.bus; if (WB && WB.tick) { const W = WB, lab = 'days brad has not spoken to me: ', bx = 170 + Hand.width(ctx, lab, 17), u = clamp((RT - W.tick - .5) / .4, 0, 1); boil('text');
    if (u > 0) { Pen.begin(8804, .6).line(bx - 2, 668, bx + 10, 664, 1); Pen.draw(u, RED, 1.8, 1); Hand.write(ctx, '1/2', bx - 6, 652, 16, Math.floor(u * 6), { col: RED, seed: 8805 }); } } // v40: corrections are always gel red. // the count at the bottom of the page gets corrected, and stays corrected
  if (fade <= 0) return;
  const x = 54, y = 106, sz = 20, n = Math.floor((RT - W.t0) * 24), col = '#b9b3c9'; boil('text');
  Hand.write(ctx, s, x, y, sz, n, { col, seed: 8801, alpha: .95 * fade });
  const w = Hand.width(ctx, s, sz), k = clamp((RT - W.t0 - s.length / 24) / .6, 0, 1);
  if (k > 0) { Pen.begin(8802, .9).line(x - 2, y + 8, x + w + 4, y + 6, 3); Pen.draw(k, col, 1.1, .6 * fade); }
  if (W.skipT) { const t = clamp((RT - W.skipT) / .3, 0, 1); Pen.begin(8806, .8).line(x - 4, y - 6, x + w + 6, y - 8, 2); Pen.draw(t, RED, 2.2, fade); }
  if (W.tick) { const t = clamp((RT - W.tick) / .35, 0, 1); Pen.begin(8803, .4).line(x + w + 10, y - 7, x + w + 15, y, 0).line(x + w + 15, y, x + w + 28, y - 17, 0); Pen.draw(t, VIRED, 2.3, fade);
  }
}
// a drawing invitation: no words, just a faint pencil ring breathing around something that wants your pen
function glint(o) { S.glints = [Object.assign({ t0: RT, life: 16 }, o)]; } // a new invitation replaces the old one
function drawGlints() {
  if (!S.glints) return;
  S.glints = S.glints.filter(g => !(g.done && g.done()) && RT - g.t0 < g.life);
  boil('fx');
  for (const g of S.glints) {
    const k = RT - g.t0, al = clamp(k / 1.2, 0, 1) * clamp((g.life - k) / 2, 0, 1) * (.3 + .22 * Math.sin(k * 2.6)), ox = g.screen ? cam : 0;
    if (g.spark) { for (let i = 0; i < 3; i++) { const q = .5 + .5 * Math.sin(k * 2.2 + i * 2.1), x = ox + g.x + i * 64 + Math.sin(i * 7) * 20, y = g.y + Math.cos(i * 5) * 26, r = 3 + q * 3; Pen.begin(6100 + i, .3).line(x - r, y, x + r, y, 0).line(x, y - r, x, y + r, 0); Pen.draw(1, ACC.yel, 1.3, al * (.4 + .6 * q)); } continue; }
    const cx = ox + g.x + g.w / 2, cy = g.y + g.h / 2, rx = g.w / 2 + 10, ry = g.h / 2 + 8, n = 22;
    Pen.begin(6200, .3); for (let i = 0; i < n; i++) { if (i % 2) continue; const a0 = i / n * TAU + k * .25, a1 = (i + 1) / n * TAU + k * .25; Pen.line(cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry, cx + Math.cos(a1) * rx, cy + Math.sin(a1) * ry, 0); }
    Pen.draw(1, ACC.pink, 1.3, al);
  }
}
// the page itself: dust in the air, a little light where she is, darker at the edges
const MOTES = Array.from({ length: 16 }, (_, i) => ({ x: (i * 97) % PW, y: 70 + (i * 131) % 380, s: .6 + (i % 4) * .35, p: i * 1.7 }));
// v18: the page is her diary: a margin line, the date in her hand, tape, the things she drew when she was bored
function drawDress(c) {
  boil('env');
  c.save(); c.globalAlpha = .38; c.strokeStyle = RED; c.lineWidth = 1.3; c.beginPath(); c.moveTo(40, 0); for (let y = 40; y <= PH; y += 40) c.lineTo(40 + Math.sin(y * .7) * .8, y); c.stroke(); c.restore();
  const HD = '#a49fb4'; // v40: the header doodles were so dim they read as noise
  Hand.write(c, 'tues.', 318, 44, 24, null, { col: HD, seed: 7002, wob: .8 });
  Pen.begin(7003, .6).line(314, 51, 372, 49, 2); Pen.draw(1, HD, 1.2, .7);
  c.save(); c.translate(356, 10); c.rotate(-.5); c.fillStyle = 'rgba(239,232,218,.07)'; c.fillRect(-26, -7, 52, 14); c.strokeStyle = 'rgba(239,232,218,.16)'; c.lineWidth = .8; c.strokeRect(-26, -7, 52, 14); c.restore();
  Pen.begin(7010, .6).star(72, 46, 17); Pen.draw(1, HD, 1.9, .9);
  Pen.begin(7011, .4).rect(100, 32, 44, 22); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2 === 0) { const x = 100 + i * 11, y = 32 + j * 11; Pen.line(x, y, x + 11, y + 11, 0).line(x + 11, y, x, y + 11, 0).line(x + 5.5, y, x, y + 5.5, 0).line(x + 11, y + 5.5, x + 5.5, y + 11, 0); } Pen.draw(1, HD, 1.4, .85);
  Pen.begin(7013, 1).zig(158, 36, 72, 14, 6).zig(160, 40, 70, 10, 7); Pen.draw(1, HD, 1.8, .85); // a name, scribbled out
  Pen.begin(7014, .5).circ(268, 44, 15, 8).circ(268, 44, 4, 4).line(254, 37, 250, 30, 0).line(262, 35, 260, 27, 0).line(272, 35, 273, 27, 0).line(281, 38, 285, 31, 0); Pen.draw(1, HD, 1.6, .85);
  Hand.write(c, 'days brad has not spoken to me: 0', 170, 672, 17, null, { col: '#b3aec4', seed: 7020, wob: .7, alpha: 1 });
  c.strokeStyle = 'rgba(239,232,218,.05)'; c.lineWidth = 2.2; c.beginPath(); c.arc(340, 612, 22, .3, TAU - .5); c.stroke();
}
// v18: the far side of town in faint pencil, sliding by slower than the street. it is only there for depth.
function drawFar() {
  const c = ctx, par = .35, B = GROUND - 34, x0 = cam * par - 30, x1 = x0 + VIEWW + 60; boil('env');
  c.save(); c.translate(0, GY); c.scale(Z, Z); c.translate(-cam * par, -GROUND);
  Pen.begin(6000, .5).line(x0, B, x1, B + 1, 0); Pen.draw(1, '#3c394a', 1, .8);
  for (let i = Math.floor(x0 / 84) - 1; i <= Math.ceil(x1 / 84); i++) {
    const r = mulberry32(hash(i * 7919 + 13)), bx = i * 84 + r() * 26, w = 34 + r() * 30, h = 24 + r() * 44, kind = r();
    Pen.begin(6001 + (i & 1023), .5);
    if (kind < .6) { Pen.rect(bx, B - h, w, h); if (r() < .65) Pen.poly([bx - 4, B - h, bx + w / 2, B - h - 10 - r() * 12, bx + w + 4, B - h]); if (r() < .6) Pen.rect(bx + w * .28, B - h * .72, 7, 8); }
    else if (kind < .84) { const tx = bx + 18, rr = 12 + r() * 9; Pen.line(tx, B, tx, B - h - 6, 0).circ(tx, B - h - 6 - rr * .7, rr, rr * .85); }
    else { const tx = bx + 14; Pen.line(tx, B, tx, B - 104, 0).line(tx - 9, B - 97, tx + 9, B - 97, 0).line(tx - 9, B - 97, tx - 60, B - 90, 4).line(tx + 9, B - 97, tx + 60, B - 91, 4); }
    Pen.draw(1, '#5a566c', 1.2, .9);
  }
  c.restore();
}
function drawAir() {
  for (const m of MOTES) { const x = ((m.x + RT * 5 * m.s - cam * .15) % PW + PW) % PW, y = m.y + Math.sin(RT * .5 + m.p) * 12; fillCirc(x, y, .9 + m.s * .5, INK, (.06 + .07 * (.5 + .5 * Math.sin(RT * .8 + m.p))) * (1 + 1.4 * ((S && S.mood) || 0))); }
}
// a little light where she is, darker at the edges of the screen. drawn in screen space.
function drawVignette() {
  const c = ctx, v = vi(), L = LAY;
  c.setTransform(DPR, 0, 0, DPR, 0, 0);
  if (v) { const sx = L.x + ((v.x - cam) * Z) * L.s, sy = L.y + (GY - 60 * Z) * L.s, R = 240 * L.s, g = c.createRadialGradient(sx, sy, 10, sx, sy, R); g.addColorStop(0, 'rgba(239,232,218,0.05)'); g.addColorStop(1, 'rgba(239,232,218,0)'); c.fillStyle = g; c.fillRect(sx - R, sy - R, R * 2, R * 2); }
  const cx = W / 2, cy = L.y + 360 * L.s, g = c.createRadialGradient(cx, cy, 150 * L.s, cx, cy, Math.max(W, H) * .78);
  g.addColorStop(0, 'rgba(4,4,7,0)'); g.addColorStop(1, 'rgba(4,4,7,0.66)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
}
function render() {
  if (state === 'title') return renderTitle(), turn && drawTurn();
  if (state === 'end') return renderEnd(), turn && drawTurn();
  screenPaper(); const L = LAY = layout();
  ctx.setTransform(DPR * L.s, 0, 0, DPR * L.s, DPR * L.x, DPR * L.y);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, PW, PH); ctx.clip();
  let c = ctx;
  c.globalAlpha = .4; c.strokeStyle = RULE; c.lineWidth = 1; c.beginPath(); for (let y = RULE0; y < PH; y += RULEH) { c.moveTo(0, y); c.lineTo(PW, y); } c.stroke(); c.globalAlpha = 1;
  drawAir(); drawLight(c);
  { const g = c.createLinearGradient(0, GY - 200, 0, GY + 6); g.addColorStop(0, 'rgba(173,159,227,0)'); g.addColorStop(1, 'rgba(173,159,227,.09)'); c.fillStyle = g; c.fillRect(0, GY - 200, PW, 206); } // v18: morning haze low over the street
  c.globalAlpha = .6; for (let y = 40; y < 640; y += 74) { c.fillStyle = '#050507'; c.beginPath(); c.arc(16, y, 5.5, 0, TAU); c.fill(); c.strokeStyle = RULE; c.stroke(); } c.globalAlpha = 1;
  c.restore();
  // the street, the people, your pen: one ink layer, so the gel pen skips the same everywhere and travels with the page
  inkBegin(); c = ctx;
  drawFar();
  c.save(); c.translate(0, GY); c.scale(Z, Z); c.translate(-cam, -GROUND);
  STORY.drawBack(); drawItems(); drawGlints();
  const P = Object.values(A).sort((a, b) => (a.z || 0) - (b.z || 0)); for (const a of P) if (!a.behind) drawPerson(a);
  drawCoverFront(); STORY.drawFront(); drawThings(); drawToybox(); drawSaid(); drawNotes(); drawPops();
  if (cur) { boil('fx'); polyPts(cur, 0, 0, 7, .3, INK, 2.4, 1); }
  c.restore();
  inkSkip(cam * Z * L.s * DPR);
  inkX.restore(); drawVignette(); // over the whole screen, so the page has no edge
  inkX.setTransform(DPR * L.s, 0, 0, DPR * L.s, DPR * L.x, DPR * L.y);
  // her words: written over the vignette so they stay bright, with their own skips in the sky rows
  drawDress(ctx); // v18: over the vignette, like her words, so the header isn't lost in the dark
  drawLines(); inkSkip(0, DPR * (L.y + 100 * L.s), DPR * (L.y + 330 * L.s)); drawCloseup(); drawNobodyPage(); drawWalkHint();
  inkEnd(true); c = ctx;
  if (flash && RT - flash < .25) { c.setTransform(DPR, 0, 0, DPR, 0, 0); c.fillStyle = INK; c.globalAlpha = .25 * (1 - (RT - flash) / .25); c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
  if (turn) drawTurn();
}
function update(dt) {
  T += dt;
  if (state !== 'play') return;
  const due = timers.filter(t => t.at <= RT); timers = timers.filter(t => t.at > RT); for (const t of due) t.fn();
  stepPad(dt); stepPeople(dt); bizStep(); stepThings(dt); stepToybox(dt); stepRules(dt); nstep(dt); stepSpeech(); STORY.update(dt);
  const v = vi(); let want = camWant(); // the camera follows whatever nobody is; otherwise vi
  if (want == null && S.camAt && RT < S.camAt.until) want = S.camAt.x - VIEWW * .5; // a moment that happens just off to the side: look at it
  if (want == null) {
    const lw = Math.abs(v.vx || 0) > 25 ? Math.sign(v.vx) : RT - (v.stillT || RT) > 1.6 ? 0 : S.lead == null ? 1 : S.lead;
    S.lead = lerp(S.lead == null ? 1 : S.lead, lw, Math.min(1, dt * 1.1)); // a little more room the way she's walking; standing a while, she drifts to the middle
    want = v.x - VIEWW * (.5 - .12 * S.lead);
    const ch = Object.values(A).find(a => { const m = sget(a, 'mad'); return m && m.tgt === v && m.chasing && out(a); }); if (ch && Math.abs(ch.x - v.x) < VIEWW * .9) want = clamp(want, ch.x - VIEWW + 40, ch.x - 40); // a chase: keep whoever's after her in the frame
  }
  want = clamp(want, 0, WORLD - VIEWW);
  const K = 3.4; S.camV = (S.camV || 0) + ((want - cam) * K * K - 2 * K * (S.camV || 0)) * dt; S.camV = clamp(S.camV, -420, 420); cam += S.camV * dt; // a soft spring: no jumps, no jitter
  if (S.shakeT && RT - S.shakeT < .4) cam += Math.sin(RT * 85) * 2.6 * (1 - (RT - S.shakeT) / .4); // v24: a loud answer shakes the page a little
  // street sounds: the wind breathing, far-off cars, a bird now and then
  if (S.indoor) return; // v41: indoors there's no wind and no birds (lunch.js makes its own room sounds)
  S.ambT = (S.ambT || 0) - dt; if (S.ambT < 0) { S.ambT = 1; ambStart(); ambLevel(.035 + .02 * Math.sin(RT * .23)); }
  S.amb = (S.amb || 3) - dt; if (S.amb < 0) { S.amb = 5 + Math.random() * 7; if (Math.random() < .4) Snd.noise(2.6, .01, 450, .4); else if (Snd.a) { const t0 = Snd.a.currentTime, f = 2200 + Math.random() * 800; Snd.tone(f, .07, 'sine', .011, f + 800, t0); Snd.tone(f + 200, .07, 'sine', .009, f + 1000, t0 + .12); if (Math.random() < .5) Snd.tone(f + 100, .06, 'sine', .008, f + 900, t0 + .3); } }
}
// ---------- the living block: a few states on everything, a handful of rules that move them ----------
// the core idea: you make the trouble, vi gets the blame. nobody can see nobody, so when something happens to someone,
// they look for who did it, and it's usually the weird girl with the diary.
// states live on e.st (wet, startled, asleep, smitten{tgt}, mad{tgt}, fallen, loose). carrying is e.carry, erased is e.erasedT.
// every rule firing goes in LOG with the event that caused it, so a chain can be read back afterwards.
const VI_SPEED = 118, GRAV = 900;
let DOG = null, NB = null, HOPS = [], bods = [], marks = [], CAN = null, MB = null, FLY = null, BOARD = null, HP = null, PUDH = null;
let LOG = [], EVM = new Map(), EVN = 0, PUDS = [], GNOME = null, NOTES = [], LAUN = [], COMB = null, PHONE = null;
const KIDS = ['vi', 'jess', 'leo', 'brad'];
const pick = L => L[Math.floor(Math.random() * L.length)];
function nm(e) { if (!e) return 'nothing'; if (typeof e === 'string') return e; if (e.kind === 'person') return e.id; return e.name || e.kind; }
function present(e) { if (!e || e.erasedT != null || e.gone || e.inside) return false; return e.kind === 'person' ? !!e.born : true; }
function out(e) { return present(e) && !(e.id === 'kow' && e.mode !== 'out'); } // physically on the street (mrs. kowalski at her window isn't)
const lineY = x => LINEY + 9 * Math.sin(Math.PI * clamp((x - YARD[0] - 14) / (YARD[1] - YARD[0] - 28), 0, 1));
function bodPos(b) {
  if (b.line) return [b.hx, lineY(b.hx) + b.h + 2];
  const c = b.by;
  if (c && c.kind === 'dog') return [c.x + c.f * 23, GROUND - (c.hy || 0) - 12];
  if (c && c.kind === 'person') { const s = scaleOf(c), L = lookOf(c); return [c.x + c.f * (L.sh + 7) * s, c.y - (c.hy || 0) - (c.crouch ? .3 : .42) * charH(c) + 4]; }
  return [b.x, GROUND - b.hy];
}
// [x, bottom, height, width] in world units, for anything that can have a state
function geom(e) {
  switch (e.kind) {
    case 'person': return [e.x, e.y - (e.hy || 0), charH(e), (lookOf(e).sh + 9) * scaleOf(e) * 2];
    case 'dog': return [e.x + (e.f || 1) * 4, GROUND - (e.hy || 0), sget(e, 'asleep') ? 20 : 31, 44];
    case 'bird': return [e.x, e.y + 3, 9, 16];
    case 'gnome': return sget(e, 'fallen') ? [e.x, GROUND, 9, 24] : [e.x, GROUND, 22, 14];
    case 'board': return [e.x, GROUND - (e.hy || 0) + 6, 9, 38];
    case 'puddle': return [e.cx, GROUND + 9, 12, e.x1 - e.x0];
    case 'cloud': case 'sun': return [e.x, e.y + e.h / 2, e.h, e.w];
    case 'ball': return [e.x, GROUND - (e.hy || 0), e.h, e.w];
    default: { const p = bodPos(e); return [p[0], p[1], e.h, e.w]; }
  }
}
const ex = e => geom(e)[0];
function rectOf(e, pad) { const g = geom(e), p = pad || 0; return [g[0] - g[3] / 2 - p, g[1] - g[2] - p, g[3] + p * 2, g[2] + p * 2]; }
function people() { const o = []; for (const k in A) if (out(A[k])) o.push(A[k]); return o; }
function wettables() { const o = people(); if (present(DOG)) o.push(DOG); for (const b of bods) if (b.wets && present(b) && !b.pocket) o.push(b); return o; }
function creatures() { const o = people(); if (present(DOG)) o.push(DOG); for (const b of S.bird) if (b.mode !== 'gone' && b.erasedT == null) o.push(b); return o; }
// every thing in the world that can be erased or have a state
function allEnts(raw) {
  const o = []; for (const k in A) o.push(A[k]);
  if (DOG) o.push(DOG); if (GNOME) o.push(GNOME); if (BOARD && A.leo && S.leoIn) o.push(BOARD);
  for (const b of S.bird) o.push(b); for (const b of bods) if (b.kind !== 'blob') o.push(b);
  for (const t of things) if (t.kind === 'ball' || t.kind === 'cloud' || t.kind === 'sun') o.push(t);
  for (const p of PUDS) o.push(p);
  return raw ? o : o.filter(present);
}
// ---- states ----
function sget(e, k) { const s = e && e.st && e.st[k]; return s && (s.until == null || RT < s.until) ? s : null; }
function sset(e, k, dur, o) { e.st = e.st || {}; const old = sget(e, k), s = Object.assign({ until: dur == null ? null : RT + dur, since: old ? old.since : RT }, o || {}); e.st[k] = s; return s; }
function sclr(e, k) { if (e && e.st) delete e.st[k]; }
const busy = a => !!(sget(a, 'fallen') || sget(a, 'mad') || sget(a, 'smitten') || sget(a, 'startled') || (a.hold && RT < a.hold) || a.sit);
// ---- the log: every rule firing, and what caused it ----
const CUTS = { wet: 1, startle: 1, fall: 1, hit: 1, blame: 1, slip: 1, erase: 1, smitten: 1, loose: 1, chase: 1 };
function ev(rule, who, what, cause, o) {
  const e = Object.assign({ id: ++EVN, t: +RT.toFixed(2), rule, who: nm(who), what, cause: cause || null }, o || {});
  LOG.push(e); EVM.set(e.id, e); if (window.RULELOG) window.RULELOG.push(e);
  if (rule !== 'act' && rule !== 'draw') S.lastEvT = RT;
  if (who === A.brad && CUTS[rule]) hush(A.brad); // anything happening to brad interrupts him
  if (CUTS[rule]) { S.calmUntil = RT + 5; S.ban = null; } // banter stops when something happens; the street settles before starting anything new
  if (STORY.onEv) STORY.onEv(e);
  return e.id;
}
function act(what, o) { return ev('act', 'nobody', what, null, o); } // nobody did something: the root of a chain
function causedBy(id, who) { for (let n = 0, e = EVM.get(id); e && n < 30; n++, e = EVM.get(e.cause)) { if (e.agent === who || (e.rule === 'kick' && e.who === who)) return true; } return false; }
// ---- the diary annotates the world: small pencil notes in vi's hand, next to whatever just changed ----
function note(e, s, o) { o = o || {}; if (!o.stack) NOTES = NOTES.filter(n => n.e !== e || n.x != null); NOTES.push({ e, s, t0: RT, dur: o.dur || 3.6, x: o.x, y: o.y, shown: null, mine: e === vi() }); if (NOTES.length > 12) NOTES.shift(); }
// who talks where: mrs. kowalski at her window talks through the glass
function talk(a, s, extra) { if (!a) return 0; if (a.id === 'kow' && a.mode !== 'out') { floatSay(s, KWIN, WIN[1] - 8, 2.8); return 2.8; } return sayNow(a.id, s, extra); }

// ---- who can see whom ----
function coverAt(x) { for (const c of COVERS) if (x > c[0] && x < c[1]) return c[2]; return null; }
function hiddenFrom(v, p) {
  if (!v.crouch || (v.hy || 0) > 3) return false;
  if (coverAt(v.x)) return true;
  for (const id of ['jess', 'leo']) { const f = A[id]; if (f && f !== p && out(f) && !f.crouch && !sget(f, 'fallen') && Math.abs(f.x - v.x) < 22) return true; }
  return false;
}
const viHidden = () => { const v = vi(); return !!v && v.crouch && hiddenFrom(v, null); };
function canSee(p, t) {
  if (!present(t) || !present(p) || p === t) return false;
  if (p.id === 'kow' && p.mode !== 'out') { if (S.curtained && !(RT - S.curtained > 2.2 && RT - S.curtained < 5)) return false; const x = ex(t); return x > SX(700) - 140 && x < SX(1290); }
  if (Math.abs(ex(t) - p.x) > 330) return false;
  if (t === vi() && hiddenFrom(t, p)) return false;
  return true;
}
// who's "visibly responsible" for a thing: whoever is holding or riding it, or just kicked it, or owns it and is standing right there
function resolveAgent(x, d) {
  if (!x || (d = d || 0) > 3) return null;
  if (x.kind === 'person' || x.kind === 'dog') return x;
  if (x.by) return resolveAgent(x.by, d + 1);
  if (x.kicker && RT - (x.kickT || -9) < 5) return x.kicker;
  if (x === BOARD && A.leo && Math.abs(A.leo.x - BOARD.x) < 160) return A.leo;
  return null;
}
function pickCulprit(p, agent) {
  agent = resolveAgent(agent);
  if (agent && agent !== p && canSee(p, agent)) return agent;
  let best = null, bd = 1e9; const px = p.id === 'kow' && p.mode !== 'out' ? KWIN : p.x;
  for (const id of KIDS) {
    const k = A[id]; if (!k || k === p || !canSee(p, k)) continue;
    let d = Math.abs(k.x - px); if (d > 260 && !(p.id === 'kow' && p.mode !== 'out')) continue;
    if (id === 'vi') d = d * .55 - 25; // the weird girl with the diary
    if (d < bd) { bd = d; best = k; }
  }
  return best;
}

// ---------- the rules ----------
// wet: rain, puddles, splashes. wet people get upset. a wet dog shakes it off onto whoever's close.
function wet(e, cause, agent, how) {
  if (!out(e) || e.kind === 'bird') return 0;
  const s = sget(e, 'wet'); if (s) { s.until = RT + 45; return 0; }
  sset(e, 'wet', 45, { why: cause });
  const id = ev('wet', e, how || 'got wet', cause, { agent: agent ? nm(agent) : undefined });
  if (e.kind === 'person') {
    e.wetT = RT;
    if (e.id === 'brad' && !S.bradFlat) { S.bradFlat = RT; note(e, '(his hair. rip.)', { dur: 5 }); ev('mess', e, 'hair went flat', id); } else note(e, '(wet)');
    if (e === vi()) viHurt(id, 'wet'); else upset(e, id, agent, 'wet');
  } else if (e.kind === 'dog') {
    note(e, '(wet dog)'); e.wetT = RT;
    later(.8, () => { if (!out(e)) return; const sid = ev('shake', e, 'shook itself off', id); e.shakeT = RT; for (let i = 0; i < 10; i++) crumbs.push({ x: e.x, y: GROUND - 14, vx: (Math.random() - .5) * 160, vy: -40 - Math.random() * 60, t: 0, col: ACC.cyan }); for (const o of wettables()) if (o !== e && o.kind !== 'laundry' && Math.abs(ex(o) - e.x) < 30) wet(o, sid, e, 'got shaken on by a wet dog'); });
  } else { note(e, '(wet)'); if (e.owner) ownerUpset(e, id, agent, 'wet'); }
  return id;
}
function dry(e, cause) { if (!sget(e, 'wet')) return 0; sclr(e, 'wet'); e.wetT = null; const id = ev('dry', e, 'dried off in the sun', cause); note(e, '~wet~ dry.'); if (e.kind === 'person' && e !== vi()) kindTo(e, id, 'dried'); return id; }
// startled: jump, drop what you're holding. a dog bolts. birds scatter. sleepers wake.
function startle(e, sx, cause, agent) {
  if (!out(e) || sget(e, 'startled')) return 0;
  if (e.kind === 'bird' && (e.mode === 'gone' || e.mode === 'pal')) return 0;
  sset(e, 'startled', 1);
  const id = ev('startle', e, e.kind === 'bird' ? 'scattered' : 'jumped', cause, { agent: agent ? nm(agent) : undefined });
  if (sget(e, 'asleep')) { sclr(e, 'asleep'); ev('wake', e, 'woke up', id); }
  drop(e, id);
  if (e.kind === 'person') { anim(e, 'startle', .9); e.vy = Math.max(e.vy || 0, 150); note(e, '(!!)', { dur: 1.6 }); if (e === vi()) viHurt(id, 'startled'); else upset(e, id, agent, 'startled'); }
  else if (e.kind === 'dog') dogBolt(e, sx, id);
  else if (e.kind === 'bird') birdScatter(e, sx, id);
  return id;
}
// fallen: down for a moment, drops what it carries
function fall(e, cause, agent, how, self) {
  if (!out(e) || sget(e, 'fallen')) return 0;
  sset(e, 'fallen', e.kind === 'person' ? 1.9 : e === GNOME ? null : 1.3);
  const id = ev('fall', e, how || 'fell over', cause, { agent: agent ? nm(agent) : undefined });
  drop(e, id);
  if (e.kind === 'person') { anim(e, 'dead', 1.9); e.goalX = null; e.vy = 0; note(e, e.id === 'leo' && e.slipMem ? '(again)' : '(ow)'); if (e === vi()) viHurt(id, 'fell'); else if (!self) upset(e, id, agent, 'fell'); }
  else if (e.kind === 'dog') note(e, '(oof)');
  else if (e === GNOME) { note(e, '(knocked over)', { dur: 5 }); ownerUpset(e, id, agent, 'knocked'); noise(e.x, id, 1.5, agent); }
  return id;
}
// hit: by a can, a ball, a word, a bird's present
function hit(e, cause, agent, how, hard) {
  if (!out(e)) return 0;
  const id = ev('hit', e, how || 'got hit', cause, { agent: agent ? nm(resolveAgent(agent) || agent) : undefined });
  if (e.kind === 'person') { anim(e, hard ? 'tiny' : 'startle', hard ? 1.6 : .8); e.vy = Math.max(e.vy || 0, 90); note(e, hard ? '(bonk)' : '(ow)'); if (hard) drop(e, id); if (e === vi()) viHurt(id, 'hit'); else upset(e, id, agent, 'hit', e.id === 'brad' && /bird|sock/.test(how || '') ? 'my JACKET.' : null); }
  else if (e.kind === 'dog' || e.kind === 'bird') startle(e, agent ? ex(agent) : e.x - 10, id, agent);
  else if (e === GNOME) fall(e, id, agent, 'got knocked over');
  return id;
}
// dropping whatever you carry. a thing that lands in a puddle gets wet.
function drop(e, cause) {
  const it = e.carry; if (!it || it.pocket) return 0;
  e.carry = null; it.by = null; if (e.kind === 'person') e.held = null;
  if (it.kind === 'ball') { it.hy = 10; it.vy = 140; it.vx = (Math.random() - .5) * 200; it.dropT = RT; return ev('drop', it, 'got dropped', cause); }
  const p = [e.x + (e.f || 1) * 10, Math.max(4, GROUND - (geom(e)[1] - geom(e)[2] * .5))]; it.x = p[0]; it.hy = Math.min(40, p[1]); it.vx = (e.f || 1) * (30 + Math.random() * 50); it.vy = 90; it.dropT = RT;
  it.why = ev('drop', it, 'got dropped', cause);
  return it.why;
}
function puddleAt(x, pad) { pad = pad || 0; for (const p of PUDS) if (p.erasedT == null && x > p.x0 - pad && x < p.x1 + pad) return p; return null; }
// a thing lying on the ground in a puddle gets wet (laundry, mail, a phone)
function landed(b, cause) { if (b.wets && !b.by && !b.line && puddleAt(b.x)) wet(b, cause || b.why, null, 'landed in a puddle'); }

// ---- upset people blame someone ----
const UPSET = {
  brad: { wet: 'my HAIR.', hit: 'OW. WHO—', startled: 'WHOA—', fell: 'WHO PUT THAT THERE.', robbed: 'HEY. my COMB.', noise: 'WHAT.' },
  kow: { wet: 'oh! OH.', hit: 'oh!', startled: 'good LORD.', fell: 'my HIP.', noise: 'do you MIND.' },
  jess: { wet: 'my CARDIGAN.', hit: 'OW.', startled: 'oh my GOD.', fell: 'who—', robbed: 'my PHONE.', noise: 'what was that.' },
  leo: { wet: 'refreshing.', hit: 'ow! nice shot though.', startled: 'WHOA.', fell: 'i meant to do that.', robbed: 'hey!', noise: 'cool.' }
};
function upset(p, cause, agent, kind, line) {
  if (!p || p.kind !== 'person' || p === vi() || p.id === 'mom' || !present(p)) return;
  (p.memo = p.memo || []).push({ t: RT, kind, cause });
  if (sget(p, 'smitten') && kind !== 'robbed') return; // in love. can't be bothered.
  if (RT - (p.upT || -9) < 1.4) return; p.upT = RT;
  line = line || (UPSET[p.id] || {})[kind];
  if (p.id === 'leo') { anim(p, 'laugh', 1.6); if (line) sayNow('leo', line); ev('laugh', p, 'laughed it off', cause); jessLate(); return; } // leo laughs everything off
  const c = pickCulprit(p, agent);
  if (line) talk(p, line);
  if (!c) { // nobody to blame. it was nobody.
    if (p.id === 'kow') { if (p.mode !== 'out') later(1, () => floatSay("who's there?", KDOOR, 446, 2.4)); else later(1, () => talk(p, 'HELLO?')); const v = vi(); if (v && Math.abs(v.x - KDOOR) < 300 && !viHidden()) later(2.6, () => sayNow('vi', 'nobody.')); }
    else if (p.id === 'brad') later(1.1, () => sayNow('brad', '...who did that.'));
    note(p, '(looking for someone to blame)', { dur: 3 });
    return;
  }
  later(line ? .9 : 0, () => blame(p, c, cause, kind));
}
const BLAME = {
  brad: { vi: 'MORTICIA.', leo: 'LEO. really?', jess: 'was that YOU?', princess: 'STUPID DOG.', _: 'HEY.' },
  kow: { vi: 'YOU. young lady.', leo: 'YOU. skateboard boy.', brad: 'YOU. with the hair.', jess: 'YOU. with the phone.', princess: 'PRINCESS.', _: 'YOU.' },
  jess: { vi: 'VI.', leo: 'LEO.', brad: 'grow UP, brad.', princess: 'bad dog.', _: 'seriously?' }
};
const BLAMED = { leo: "wasn't me! ...probably.", jess: 'excuse me?', brad: 'what?? i didn\'t—' };
function blame(p, c, cause, kind) {
  if (!present(p) || !present(c) || sget(p, 'fallen') || sget(p, 'smitten')) return;
  p.grudge = p.grudge || {}; const key = nm(c), n = p.grudge[key] = (p.grudge[key] || 0) + 1;
  const id = ev('blame', p, 'blamed ' + key, cause, { tgt: key });
  if (p.id === 'kow' && c === vi() && n >= 3 && !S.kowCalled) { talk(p, 'THAT. IS. IT.'); note(p, '(livid)'); kowCall(p, id); viBlamed(p, id, cause); return; } // third offence: she phones vi's mom
  const dur = { brad: 13, kow: 18, jess: 2.6 }[p.id] || 3;
  sset(p, 'mad', dur, { tgt: c, why: id, n, lastX: ex(c), lastSeen: RT, go: RT + (p.id === 'brad' ? .8 : .3) });
  p.why = id;
  const again = n >= 2 && { brad: { vi: 'AGAIN, MORTICIA?', leo: 'LEO. AGAIN?' }, jess: { vi: 'VI. seriously. AGAIN?' } }[p.id]; // they remember
  talk(p, (again && again[key]) || (BLAME[p.id] || {})[key] || (BLAME[p.id] || {})._ || 'HEY.');
  note(p, p.id === 'kow' ? '(livid)' : p.id === 'jess' ? '(annoyed)' : '(furious)');
  anim(p, 'annoyed', 1);
  if (p.id === 'kow' && p.mode !== 'out') later(.8, () => { if (sget(p, 'mad')) kowOut(p); });
  if (c === vi()) viBlamed(p, id, cause);
  else { note(c, '(blamed)', { dur: 3 }); if (BLAMED[c.id] && c.kind === 'person') later(1.4, () => sayNow(c.id, BLAMED[c.id])); }
  // jess covers for vi
  const j = A.jess;
  if (c === vi() && p !== j && j && j.follow && out(j) && Math.abs(j.x - vi().x) < 160 && !sget(j, 'mad') && RT - (S.coverT || -99) > 12) {
    S.coverT = RT;
    later(2.1, () => { const m = sget(p, 'mad'); if (!m || m.tgt !== vi()) return; sayNow('jess', pick(['she was with me the whole time.', 'it was literally not her.', 'back OFF.'])); m.until = RT + Math.max(1.5, (m.until - RT) * .45); ev('cover', j, 'covered for vi', id); note(j, '(lying for me)'); });
  }
  S.style.menace++;
}
const VI_BACK = ["that wasn't ME.", 'that was NOT me.', 'i was standing RIGHT HERE.', 'why is it always me.', 'i literally did nothing.'];
function viBlamed(p, id, cause) {
  const did = causedBy(cause, 'vi');
  note(vi(), did ? '(fair)' : S.unfair ? '(blamed. again.)' : '(blamed)', { dur: 3.4 });
  later(1.5, () => sayNow('vi', did ? '...okay that one was me.' : VI_BACK[Math.min(S.unfair - 1, VI_BACK.length - 1)] || VI_BACK[0], 0, true));
  if (did) return;
  S.unfair++; S.blamedT = RT; mem('blamed');
  const step = { 2: "that's twice today i got blamed for something i didn't do.", 4: "things keep happening around me. and i keep getting blamed. it's like something's following me.", 6: 'dear nobody. is this you?' }[S.unfair];
  if (step) later(3.4, () => narrate(step));
}
// vi doesn't blame anyone. she just writes it down.
const VI_OW = { wet: ['the most tuesday thing ever.', 'great. wet.', 'i am a sponge now.'], hit: ['...ow.', 'a normal tuesday.'], fell: ['ow. OW.', 'the ground is my friend now.'], startled: ['what was THAT.', '...my heart.'] };
function viHurt(id, kind) { const v = vi(); v.memo = v.memo || []; v.memo.push({ t: RT, kind, cause: id }); if (RT - (v.owT || -9) > 4) { v.owT = RT; later(.6, () => sayNow('vi', pick(VI_OW[kind] || VI_OW.hit), 0, true)); } }
function ownerUpset(item, cause, agent, kind) {
  const o = A[item.owner]; if (!o || !present(o)) return;
  const x = ex(item); if (o.id === 'kow' && o.mode !== 'out') { if (S.curtained || x < SX(700) - 140 || x > SX(1290)) return; } else if (Math.abs(x - o.x) > 330) return;
  const line = kind === 'robbed' ? (o.id === 'kow' ? 'HEY. those are MINE.' : null) : kind === 'knocked' ? 'my GNOME.' : kind === 'wet' ? (item.kind === 'laundry' ? 'my LAUNDRY.' : item.kind === 'letter' ? 'my MAIL.' : item.kind === 'phone' ? 'my PHONE. it\'s WET.' : null) : null;
  upset(o, cause, agent, kind === 'robbed' ? 'robbed' : 'hit', line);
}
function kindTo(p, cause, how) {
  S.style.kind++; S.kindN = (S.kindN || 0) + 1; (p.memo = p.memo || []).push({ t: RT, kind: 'kind', how });
  const m = sget(p, 'mad'); if (m) { sclr(p, 'mad'); note(p, '~' + (p.id === 'kow' ? 'livid' : 'furious') + '~ fine.'); ev('calm', p, 'calmed down', cause); }
  if (p.grudge && p.grudge.vi) p.grudge.vi = Math.max(0, p.grudge.vi - 1);
}
// noise: mrs. kowalski hates it. it wakes the dog.
function noise(x, cause, lvl, agent) {
  const d = DOG; if (d && present(d) && sget(d, 'asleep') && lvl >= 1.5 && Math.abs(x - d.x) < 240) { sclr(d, 'asleep'); ev('wake', d, 'woke up', cause); note(d, '(awake)'); }
  const k = A.kow; if (!k || !present(k) || Math.abs(x - KWIN) > 470) return;
  k.noise = Math.max(0, (k.noise || 0) - (RT - (k.noiseT || RT)) * .2) + lvl; k.noiseT = RT; S.knockT = RT;
  if (k.noise >= 3 && !sget(k, 'mad') && k.mode !== 'phone') { k.noise = 0; upset(k, cause, agent, 'noise'); }
}
// a heart: smitten with the nearest other creature or cherished thing
const LOVE = { brad: ['...hello, beautiful.', 'have you always been... like that?'], jess: ['...hi.', 'oh no.'], leo: ['hi. hello. hi.', 'i would die for you.'], kow: ['oh my.', 'well, HELLO.'], vi: ['...is it hot out here.', 'gross. i feel things.'] };
function lovables(e) { const o = creatures().filter(c => c.kind !== 'bird'); if (present(GNOME)) o.push(GNOME); if (BOARD && S.leoIn && present(BOARD)) o.push(BOARD); return o.filter(c => c !== e && (c !== BOARD || e !== A.leo)); }
function smite(e, cause) {
  if (!out(e) && !(e.kind === 'bird' && present(e))) return 0;
  let best = null, bd = 1e9; for (const o of lovables(e)) { const d = Math.abs(ex(o) - ex(e)); if (d < bd) { bd = d; best = o; } }
  if (!best || bd > 700) return 0;
  if (sget(e, 'asleep')) { sclr(e, 'asleep'); ev('wake', e, 'woke up', cause); } // love wakes you up
  const was = sget(e, 'mad'); if (was) { sclr(e, 'mad'); ev('calm', e, 'forgot to be mad', cause); }
  sset(e, 'smitten', 20, { tgt: best, why: cause });
  const id = ev('smitten', e, 'fell for ' + nm(best), cause, { tgt: nm(best) });
  e.why = id; note(e, was ? '~' + (e.id === 'kow' ? 'livid' : 'furious') + '~ (in love??)' : '(in love??)', { dur: 5 });
  Snd.sfx('heart'); S.style.kind++;
  if (e.kind === 'person') { anim(e, 'embar', 2.2); later(.6, () => sayNow(e.id, best === GNOME && e.id === 'brad' ? '...hello, beautiful.' : pick(LOVE[e.id] || ['oh.']), 0, e === vi())); }
  if (e.kind === 'bird') { e.mode = 'fly'; e.love = best; }
  return id;
}
function fawn(a) { if (Math.random() < .5) for (let i = 0; i < 2; i++) crumbs.push({ x: a.x + (Math.random() - .5) * 10, y: a.y - charH(a), vx: (Math.random() - .5) * 20, vy: -30, t: 0, col: ACC.pink }); }
// erased: gone from the world for five seconds. can't be seen, hit, or blamed.
function eraseEnt(e, cause) {
  if (e === vi()) { quip("you can't erase the main character. i checked."); return 0; }
  if (e.erasedT != null) return 0;
  const g = geom(e); drop(e, cause);
  if (e.by && e.by.carry === e) { e.by.carry = null; if (e.by.kind === 'person') e.by.held = null; e.by = null; }
  e.erasedT = RT; e.erasedAt = [g[0], g[1] - g[2]];
  if (NB.in && (NB.in.body === e || NB.in.thing === e || NB.in.bird === e || (e === DOG && NB.in.id === 'dog'))) NB.in = null;
  const id = ev('erase', e, 'got erased', cause);
  note(e, '(erased)', { x: g[0], y: g[1] - g[2], dur: 3 });
  for (let i = 0; i < 16; i++) crumbs.push({ x: g[0] + (Math.random() - .5) * 30, y: g[1] - g[2] * Math.random(), vx: (Math.random() - .5) * 60, vy: -40 - Math.random() * 60, t: 0 });
  for (let i = 0; i < 5; i++) Snd.noise(.06, .05, 2400 + i * 300, 1.4, Snd.a ? Snd.a.currentTime + i * .07 : 0);
  S.n.erase = (S.n.erase || 0) + 1; S.style.menace++; if (STORY.onErase) STORY.onErase(e);
  return id;
}
function unerase(e) {
  e.erasedT = null; const id = ev('return', e, 'came back', null); Snd.sfx('boing');
  if (e.kind === 'person') { e.born = RT; anim(e, 'startle', 1); if (sget(e, 'mad')) { sclr(e, 'mad'); note(e, '~furious~ confused'); } if (STORY.onReturn) STORY.onReturn(e); }
  return id;
}
// ---- the dog ("princess"): sleeps, patrols the fence, barks at strangers. chases balls first, then anything that runs,
// grabs loose things it reaches and carries them off. if it's in love, it follows its beloved.
function mkDog() { return { kind: 'dog', name: 'princess', x: SX(1070), hy: 0, vy: 0, f: 1, ph: 0, spd: 0, st: { asleep: { until: null, since: 0 } }, barkT: -9, nextBark: 0, ctl: null, ctlT: -9, why: null, quietT: 0 }; }
function dogBolt(d, sx, cause) {
  const dir = Math.sign(d.x - sx) || (Math.random() < .5 ? -1 : 1); d.bolt = { dir, until: RT + 1.5 }; d.why = cause;
  if (Snd.a && Snd.on) Snd.tone(900, .12, 'square', .03, 1400);
  if (!sget(d, 'loose')) jumpFence(d, cause, 'bolted over the fence');
}
function jumpFence(d, cause, how) {
  if (sget(d, 'loose')) return; d.vy = 270; d.hy = Math.max(d.hy, 1); sset(d, 'loose', null);
  const id = ev('loose', d, how || 'jumped the fence', cause); d.why = id; note(d, '(loose)', { dur: 5 }); mem('dog_loose');
  if (d.carry) d.carry.dropAt = RT + 6 + Math.random() * 4; // out in the world with a prize: she's keeping it a while
  return id;
}
function bark(d, loud) {
  d.barkT = RT; if (Snd.a && Snd.on) { Snd.tone(520, .07, 'square', .03, 380); Snd.noise(.06, .03, 1400, 1.6); }
  if (loud) { const id = d.why || act('barked as the dog'); for (const p of people()) if (Math.abs(p.x - d.x) < 34 && p !== vi()) startle(p, d.x, id, d); }
}
function stepDog(dt) {
  const d = DOG; if (!d) return; const ox = d.x;
  if (d.erasedT != null) { d.spd = 0; return; }
  if (d.hy > 0 || d.vy > 0) { d.vy -= GRAV * dt; d.hy = Math.max(0, d.hy + d.vy * dt); if (!d.hy) d.vy = 0; }
  const loose = !!sget(d, 'loose'), lo = loose ? 30 : YARD[0] + 10, hi = loose ? SCHOOL + 120 : YARD[1] - 10, v = vi();
  if (!fenceBorn()) return;
  if (sget(d, 'fallen')) { d.spd = 0; return; }
  if (sget(d, 'asleep')) { // a kid walking past might wake her
    d.spd = 0; if (v && Math.abs(v.x - d.x) < 70 && !d.passWake) { d.passWake = 1; if (Math.random() < .55 && calm()) later(.8 + Math.random(), () => { if (!sget(d, 'asleep')) return; sclr(d, 'asleep'); ev('wake', d, 'woke up', null); note(d, '(awake)'); bark(d); }); }
    if (v && Math.abs(v.x - d.x) > 160) d.passWake = 0;
    return;
  }
  let tx = null, sp = 0, want = null, excited = false;
  const sm = sget(d, 'smitten');
  if (d.led && (!loose || !out(d.led))) d.led = null; // only a loose dog gets walked home, and only by someone outside
  if (d.ctl != null && RT - d.ctlT < 1.1) { tx = d.ctl; sp = 210; if (!loose && (tx < YARD[0] - 16 || tx > YARD[1] + 16)) jumpFence(d, d.why, 'jumped the fence'); }
  else if (d.bolt && RT < d.bolt.until) { tx = d.x + d.bolt.dir * 90; sp = 240; }
  else if (d.led && present(d.led)) { const k = d.led; tx = k.x - 18 * (k.f || 1); sp = 110; if (loose && inYard(k.x) && Math.abs(k.x - d.x) < 40) { sclr(d, 'loose'); d.led = null; d.vy = 220; d.homeT = RT; ev('home', d, 'went back in the yard', d.why); note(d, '~loose~ home.'); } }
  else if (sm && present(sm.tgt)) { const t = sm.tgt; tx = ex(t) - 15 * (Math.sign(ex(t) - d.x) || 1); sp = Math.abs(ex(t) - d.x) > 50 ? 200 : 95; d.why = sm.why; if (!loose && !inYard(ex(t))) jumpFence(d, sm.why, 'jumped the fence to be with ' + nm(t)); if (Math.random() < dt * 1.2) for (let i = 0; i < 2; i++) crumbs.push({ x: d.x, y: GROUND - 26, vx: (Math.random() - .5) * 20, vy: -30, t: 0, col: ACC.pink }); }
  else {
    let ball = null, bb = 250; for (const t of things) if (t.kind === 'ball' && present(t) && !t.bored && t.by !== d && !t.held && Math.abs(t.x - d.x) < bb) { bb = Math.abs(t.x - d.x); ball = t; }
    let run = null, rb = 190; for (const p of people()) if (p.spd > 135 && (p.hy || 0) < 8 && p !== d.led && RT > ((d.shy || {})[p.id] || 0) && Math.abs(p.x - d.x) < rb) { rb = Math.abs(p.x - d.x); run = p; }
    let loot = null, lb = 170; if (!d.carry) for (const b of bods) if (present(b) && !b.by && !b.pocket && !b.heavy && b.kind !== 'blob' && RT - (b.dogT || -99) > 14 && (b.line ? (b.low && !loose && d.barkT > RT - 2.5 && !!d.why) : b.hy < 4) && Math.abs(bodPos(b)[0] - d.x) < lb && (loose || inYard(bodPos(b)[0]))) { lb = Math.abs(bodPos(b)[0] - d.x); loot = b; }
    if (ball) { tx = ball.x; sp = 220; d.why = ball.why; want = 'ball'; if (!loose && !inYard(ball.x) && Math.abs(ball.x - d.x) < 60 && RT - (d.homeT || -99) > 14) jumpFence(d, ball.why, 'jumped the fence after the ball'); /* just walked home: she sulks in the yard a while */ if (Math.abs(ball.x - d.x) < 10 && ball.hy < 8 && !d.carry) { d.carry = ball; ball.by = d; ball.dropAt = RT + 2.2 + Math.random() * 1.5; ball.dogN = (ball.dogN || 0) + 1; if (ball.dogN >= 3) ball.bored = 1; ev('grab', d, 'caught the ball', ball.why); } }
    else if (run) { tx = run.x - 8 * (run.f || 1); sp = 225; excited = true; if (loose) d.why = run.why || d.why; want = 'run'; }
    else if (loot) { const lx = bodPos(loot)[0]; tx = lx; sp = 150; want = 'loot'; if (Math.abs(lx - d.x) < 9) { if (loot.line) { d.vy = 200; d.hy = Math.max(d.hy, 1); } grab(d, loot); } }
    else { // patrol, or bark at strangers walking past
      let kid = null, kb = 110; for (const id of KIDS) { const p = A[id]; if (out(p) && Math.abs(p.x - d.x) < kb) { kb = Math.abs(p.x - d.x); kid = p; } }
      if (kid && !loose) { tx = kid.x; sp = 130; excited = true; d.quietT = 0; d.why = null; }
      else if (loose) { const t = v && out(v) ? v : null; if (t && Math.abs(t.x - d.x) > 70) { tx = t.x - 40; sp = 120; } }
      else { d.why = null; d.quietT += dt; if (Math.random() < dt * .3) d.pat = YARD[0] + 30 + Math.random() * (YARD[1] - YARD[0] - 60); tx = d.pat; sp = 50; if (d.quietT > 22) { sset(d, 'asleep', null); ev('sleep', d, 'fell asleep', null); note(d, '(asleep)'); d.quietT = 0; } }
    }
  }
  if (d.carry && d.carry.kind !== 'ball' && RT > (d.carry.dropAt || 1e9) && !(NB.in && NB.in.id === 'dog')) drop(d, d.why); // you, being the dog, don't let go
  if (d.carry && d.carry.kind === 'ball' && RT > d.carry.dropAt) { const b = d.carry; d.carry = null; b.by = null; b.hy = 6; b.vy = 150; b.vx = (Math.random() < .5 ? -1 : 1) * (150 + Math.random() * 120); b.kicker = null; }
  if ((excited || (want === 'run')) && RT > d.nextBark) { d.nextBark = RT + .7 + Math.random() * .8; bark(d); }
  if (tx != null) { tx = clamp(tx, lo, hi); const dd = tx - d.x, s = sp * dt; if (Math.abs(dd) > s) { d.x += Math.sign(dd) * s; d.f = Math.sign(dd); } else d.x = tx; }
  d.spd = Math.abs(d.x - ox) / Math.max(dt, 1e-4); if (d.spd > 5) d.ph += dt * (6 + d.spd * .07);
}
function grab(d, b) {
  if (d.carry || b.by) return;
  b.line = false; b.by = d; d.carry = b; b.dropAt = RT + 5 + Math.random() * 5; b.dogT = RT;
  const id = ev('grab', d, 'grabbed ' + nm(b), d.why); b.why = id; note(b.kind === 'laundry' || b.owner ? d : b, b.owner ? '(stolen)' : '(has the ' + b.kind + ')');
  if (Snd.a && Snd.on) Snd.noise(.1, .04, 1200, 1.2);
  if (b.owner) ownerUpset(b, id, d, 'robbed');
}
const fenceBorn = () => !!(S.fenceIt && S.fenceIt.born != null);
// ---- puddles: the first one is on the street already; rain on bare ground makes new ones, and they stay all day ----
let PUDN = 0;
function mkPuddle(x0, x1, orig) { const p = { kind: 'puddle', id: ++PUDN, name: orig ? 'the puddle' : 'a new puddle', x0, x1, cx: (x0 + x1) / 2, orig, t0: RT, bridge: null, why: null }; PUDS.push(p); return p; }
function splashAt(pd, x, cause, agent, r) {
  for (const o of wettables()) if (o !== agent && !(o.kind === 'laundry' && o.line) && Math.abs(ex(o) - x) < r) wet(o, cause, agent, 'got splashed');
  if (Snd.a && Snd.on) { Snd.noise(.5, .11, 1300, .6); Snd.noise(.2, .05, 3800, 1); }
  for (let i = 0; i < 18; i++) crumbs.push({ x: x + (Math.random() - .5) * 40, y: GROUND + 2, vx: (Math.random() - .5) * 200, vy: -100 - Math.random() * 150, t: 0, col: ACC.cyan });
  marks.push({ kind: 'crown', x, t0: RT });
}
// anything moving fast, or on wheels, through a puddle slips. something that slipped once jumps that puddle next time.
// what just happened to someone (so a slip it led to is logged as part of that chain)
function recentAbout(e, sec) { const n = nm(e); for (let i = LOG.length - 1; i >= 0 && RT - LOG[i].t < sec; i--) { const x = LOG[i]; if (x.who === n && /^(wet|startle|hit|fall|smitten|blame|chase|loose|catch)$/.test(x.rule)) return x.id; } return null; }
function slip(e, pd) {
  const c = e.why || pd.why || (pd.orig && PUDH && (NB.in === PUDH || RT - (PUDH.splT || -9) < 4) ? PUDH.why : null) || recentAbout(e, 4);
  const id = ev('slip', e, 'slipped in ' + pd.name, c, { pd: pd.id });
  (e.slipMem = e.slipMem || new Set()).add(pd.id);
  wet(e, id, null, 'landed in a puddle'); fall(e, id, null, 'slipped in a puddle');
  splashAt(pd, e.x, id, e, e === A.leo || e.spd > 160 ? 70 : 42);
  noise(pd.cx, id, 2, e);
  if (e.kind === 'person' && e.board) { BOARD.spin = RT; }
}
function leoRattled(l) { return !!(sget(l, 'startled') || sget(l, 'smitten') || sget(l, 'wet') || chasers(l) || !l.board || NB.in === PUDH || RT - ((PUDH && PUDH.splT) || -9) < 4 || RT - (l.upT || -9) < 3); }
function slipCheck() {
  const movers = people(); if (present(DOG)) movers.push(DOG); if (BOARD && BOARD.free) movers.push(BOARD);
  for (const t of things) if (t.kind === 'ball' && present(t) && !t.by && !t.held) movers.push(t);
  for (const e of movers) {
    const x = ex(e), pd = puddleAt(x);
    if (!pd) { e.inP = null; continue; } if (e.inP === pd || (e.hy || 0) >= 3) continue; e.inP = pd; // in the air over it doesn't count
    if (pd.bridge || (pd.orig && puddleFlat())) continue;
    const spd = e.kind === 'board' ? Math.abs(BOARD.vx) : e.kind === 'ball' ? Math.abs(e.vx || 0) : e.spd || 0;
    if (e.kind === 'ball' || e.kind === 'board') { if (spd > 40) { const id = ev('splash', e, 'splashed through ' + pd.name, e.why || pd.why); splashAt(pd, x, id, resolveAgent(e) || e, 34); noise(pd.cx, id, 1, resolveAgent(e)); } continue; }
    const wheels = e === A.leo && e.board;
    if (!(spd > 150 || (wheels && spd > 30))) { if (e === vi() && !has('_ws' + pd.id)) { once('ws' + pd.id); note(e, '(wet socks)', { dur: 2.6 }); if (Snd.a && Snd.on) Snd.noise(.2, .04, 1100, 1); } continue; }
    if (sget(e, 'fallen')) continue;
    if (e === A.leo && pd.orig && !leoRattled(e)) { e.vy = 240; if (once('leohop')) later(.3, () => sayNow('leo', 'we have history.', 0, false, 2)); continue; }
    if (e.slipMem && e.slipMem.has(pd.id) && e !== vi()) { e.vy = 240; e.avoided = e.avoided || new Set(); if (!e.avoided.has(pd.id)) { e.avoided.add(pd.id); ev('avoid', e, 'jumped ' + pd.name + ' this time', e.why || pd.why); note(e, '(learned)', { dur: 2.4 }); if (e === A.leo) later(.3, () => sayNow('leo', pick(['ollie.', 'not today, puddle.', 'we have history.']), 0, false, 2)); } continue; } // it remembers
    slip(e, pd);
  }
}
// running over a small creature trips you (unless you jump). the creature gets a fright.
function underfoot() {
  const d = DOG; if (!present(d) || !sget(d, 'loose') || d.hy > 4 || sget(d, 'asleep')) return;
  for (const r of people()) {
    if ((r.spd || 0) < 135 || (r.hy || 0) > 7 || sget(r, 'fallen') || RT - (r.tripT || -9) < 4) continue;
    if (Math.abs(d.x - r.x) > 9) continue;
    r.tripT = RT; (d.shy = d.shy || {})[r.id] = RT + 8; // after that, she keeps away from that one for a bit
    const id = fall(r, r.why || d.why, d, 'tripped over the dog');
    if (id) later(.1, () => startle(d, r.x, id, r));
  }
}
// vi picks up things that belong to someone by walking over them, and gives them back when she's close to the owner
const GIVE = { kow: '...oh. thank you, dear.', brad: '...thanks. morticia.', jess: "THANKS. don't— thanks." };
function pickups() {
  const v = vi(); if (!out(v) || sget(v, 'fallen') || (v.hy || 0) > 3) return;
  if (!v.carry) for (const b of bods) if (b.owner && !b.by && !b.line && present(b) && b.hy < 3 && Math.abs(b.x - v.x) < 11 && RT - (b.dropT || -9) > .8) {
    v.carry = b; b.by = v; v.held = 'bod'; b.pocket = false; ev('pickup', v, 'picked up ' + nm(b), b.why); note(v, '(returning this)', { dur: 3 }); if (Snd.a && Snd.on) Snd.tone(700, .08, 'triangle', .03, 900); break;
  }
  const it = v.carry; if (!it) return;
  const o = A[it.owner]; if (!o || !present(o) || sget(o, 'fallen')) return;
  const ox = o.id === 'kow' && o.mode !== 'out' ? KDOOR : o.x; if (Math.abs(ox - v.x) > 34) return;
  v.carry = null; v.held = null; anim(v, 'give', .8);
  const id = ev('give', v, 'gave ' + nm(it) + ' back to ' + o.id, it.why); kindTo(o, id, 'returned'); mem('gave_' + o.id);
  if (o.id === 'kow' && o.mode !== 'out') { o.doorT = RT; floatSay(GIVE.kow, KDOOR, 446, 2.6); if (it.kind === 'laundry') { it.line = true; it.by = null; } else it.gone = true; }
  else { talk(o, GIVE[o.id] || 'oh. thanks.'); it.by = o; o.carry = it; if (o.id === 'jess') { it.pocket = true; S.jph = 'closed'; } if (o.id === 'brad') it.pocket = true; }
  note(o, '(nice??)', { dur: 3 });
}
// ---- the sweep: states run out, erased things come back ----
function sweep() {
  for (const e of allEnts(true)) {
    if (e.erasedT != null && RT - e.erasedT > 5) unerase(e);
    if (!e.st) continue;
    for (const k in e.st) { const s = e.st[k]; if (s.until != null && RT >= s.until) { delete e.st[k]; if (k === 'mad' && e.kind === 'person') { if (s.tgt === vi() && s.chasing) S.escapedT = RT; } if ((k === 'mad' || k === 'smitten') && !sget(e, 'mad') && !sget(e, 'smitten')) e.why = null; } } // a motive that's over stops being the reason for things
  }
}
function stepRules(dt) {
  if (!S || state !== 'play') return;
  sweep(); slipCheck(); underfoot(); pickups(); banter(dt);
  for (const b of S.bird) if (b.love && !sget(b, 'smitten')) b.love = null;
}

// ---------- banter: two- or three-line exchanges that come from what's going on ----------
const BANTER = [
  { k: 'blamed', when: c => c.blamed && c.jess, lines: [['jess', "it wasn't you, right?"], ['vi', 'it was never me.'], ['jess', "...that's what a criminal would say."]] },
  { k: 'escaped', when: c => c.escaped && c.leo, lines: [['leo', 'you run like a cartoon.'], ['vi', 'i run like someone who wants to live.']] },
  { k: 'dogloose', when: c => c.dogLoose && c.jess, lines: [['jess', 'is that dog... out?'], ['leo', 'PRINCESS IS FREE.'], ['vi', 'run, princess.']] },
  { k: 'bradflat', when: c => c.bradFlat && c.leo && c.nearStop, lines: [['leo', 'brad looks... different.'], ['jess', 'he looks HUMBLE.']] },
  { k: 'jesswet', when: c => c.jessWet, lines: [['leo', "you're dripping."], ['jess', "i'm AWARE, leo."]] },
  { k: 'viwet', when: c => c.viWet && c.jess, lines: [['jess', 'you look like a drowned bat.'], ['vi', 'thank you.']] },
  { k: 'cloud', when: c => c.raining && c.leo, lines: [['leo', 'is that cloud following us?'], ['vi', "it's following ME. it's my cloud."]] },
  { k: 'sun', when: c => c.sunny && c.jess, lines: [['jess', 'ugh. who ordered sun.'], ['vi', "not me. i'm allergic."]] },
  { k: 'called', when: c => c.called && c.jess, lines: [['jess', 'did she just call your MOM?'], ['vi', "she has her on speed dial. it's fine."]] },
  { k: 'kow', when: c => c.nearKow && c.jess && c.quiet > 4, lines: [['jess', "she's still watching."], ['vi', 'she was born watching.']] },
  { k: 'dogsleep', when: c => c.dogAsleep && c.leo && c.quiet > 4, lines: [['leo', 'shh. princess is sleeping.'], ['jess', "you know the dog's NAME?"], ['leo', 'we have an understanding.']] },
  { k: 'bus', when: c => c.nearStop && c.waited > 30 && c.leo, lines: [['leo', 'the bus is never coming.'], ['jess', 'the bus is a myth.']] },
  { k: 'quiet1', when: c => c.quiet > 14 && c.jess && !c.leo, lines: [['jess', 'so. are we talking today or'], ['vi', 'no.'], ['jess', 'cool. me neither.']] },
  { k: 'quiet2', when: c => c.quiet > 14 && c.leo, lines: [['leo', 'if you could be any sandwich—'], ['jess', 'no.'], ['leo', "...i'd be a club. for the record."]] },
  { k: 'quiet3', when: c => c.quiet > 18 && c.leo, lines: [['leo', "do you think birds know they're birds"], ['vi', 'yes.'], ['leo', 'lucky.']] },
  { k: 'quiet4', when: c => c.quiet > 22 && c.jess, lines: [['jess', 'your eyeliner. is that new?'], ['vi', "it's the same. i'm just sadder."]] },
  { k: 'quiet5', when: c => c.quiet > 26 && c.leo, lines: [['leo', "i've decided to become mysterious."], ['jess', 'starting when.'], ['leo', '...you will never know.']] }
];
function friendNear(id) { const a = A[id], v = vi(); return !!(a && a.follow && out(a) && !busy(a) && Math.abs(a.x - v.x) < 150); }
function banter(dt) {
  const B = S.ban;
  if (B) { // one line at a time, each read in full. if something else takes the floor for more than a few seconds, the rest is dropped
    const other = (SPK.cur && SPK.cur.ban !== B) || npen || SPK.q.length;
    if (other) { B.pause = B.pause || RT; if (RT - B.pause > 3) S.ban = null; return; }
    B.pause = 0;
    if (SPK.cur || RT - SPK.endT < .3) return;
    const L = B.lines[B.i++]; if (!L) { S.ban = null; return; }
    if (!present(A[L[0]]) || (L[0] !== 'vi' && busy(A[L[0]]))) { S.ban = null; return; }
    speak(L[0], L[1], { mute: L[0] === 'vi', pri: 2, ban: B }); return;
  }
  if (S.done || S.curb || storyBusy() || RT < (S.banT || 0) || SPK.cur || SPK.q.length || !calm()) return;
  const v = vi(); if (!v || v.lock) return;
  const c = { quiet: RT - (S.lastEvT || 0), jess: friendNear('jess'), leo: friendNear('leo'), blamed: RT - (S.blamedT || -99) < 14, escaped: RT - (S.escapedT || -99) < 10,
    dogLoose: DOG && sget(DOG, 'loose') && present(DOG) && Math.abs(DOG.x - v.x) < 260, bradFlat: !!S.bradFlat, jessWet: A.jess && !!sget(A.jess, 'wet') && friendNear('leo'), viWet: !!sget(v, 'wet'),
    raining: things.some(t => t.kind === 'cloud' && present(t) && Math.abs(t.x - v.x) < 200), sunny: things.some(t => t.kind === 'sun' && present(t)), called: !!S.kowCalled && RT - (S.kowCalled || 0) < 40,
    nearKow: v.x > SX(700) && v.x < SX(960), dogAsleep: DOG && sget(DOG, 'asleep') && Math.abs(DOG.x - v.x) < 160, nearStop: v.x > BRADX - 320 && v.x < SIGN + 200, waited: S.stopT && !S.bus ? RT - S.stopT : 0 };
  if (!c.jess && !c.leo) return;
  const b = BANTER.find(b => !has('_ban' + b.k) && b.when(c)); if (!b) { S.banT = RT + 2; return; }
  once('ban' + b.k); S.ban = { lines: b.lines, i: 0, next: RT }; S.banT = RT + 10 + Math.random() * 8;
}
// ---------- the toybox street: you are nobody ----------
// the player is nobody, the one her diary is addressed to: a bit of glitter gel ink. nobody can't talk and can't make
// anyone do anything. nobody has two verbs: tap any drawn thing to hop inside it and BE it (drag to move it, tap for its
// trick), or drag on empty page to draw. the thing you're inside sparkles; each hop leaves a short glitter trail.
const pgX = x => (x - cam) * Z, pgY = y => (y - GROUND) * Z + GY;
const viSeen = () => { const v = vi(); return !!v && v.x > cam + 6 && v.x < cam + VIEWW - 6; };
const wq = o => { const k = RT - (o.wig == null ? -9 : o.wig); return k < .5 ? Math.sin(k * 34) * (1 - k / .5) : 0; }; // a little wiggle after a poke
const GLIT = ['#f8f6ff', ACC.pink, '#f8f6ff', ACC.lav, '#e4e1f0', ACC.cyan, '#f8f6ff', ACC.yel, '#f8f6ff'];
// glitter gel pen: twinkling four-point stars and dust around whatever nobody is inside (drawn in the current transform; u = one page px)
function sparkleRing(cx, cy, rx, ry, u, seed, al) {
  const c = ctx; c.lineCap = 'round'; c.lineWidth = 1.4 * u;
  for (let i = 0; i < 9; i++) {
    const g = i / 9 * TAU + RT * .55 + seed, tw = .5 + .5 * Math.sin(RT * 5.1 + i * 2.39 + seed), wob = 1 + .1 * Math.sin(RT * 2.3 + i * 1.7);
    const x = cx + Math.cos(g) * (rx + 4 * u) * wob, y = cy + Math.sin(g) * (ry + 4 * u) * wob, s = (2.2 + 4.4 * tw) * u;
    c.globalAlpha = al * (.35 + .65 * tw); c.strokeStyle = GLIT[i];
    c.beginPath(); c.moveTo(x - s, y); c.lineTo(x + s, y); c.moveTo(x, y - s); c.lineTo(x, y + s);
    if (tw > .7) { const d = s * .42; c.moveTo(x - d, y - d); c.lineTo(x + d, y + d); c.moveTo(x - d, y + d); c.lineTo(x + d, y - d); }
    c.stroke();
    const h = hash(i * 7 + (seed | 0)) / 4294967296, g2 = g + .35 + h * .3, q = .5 + .5 * Math.sin(RT * 7.7 + i * 4.1), rr = (2 + h * 6) * u;
    c.globalAlpha = al * q * .9; c.fillStyle = GLIT[(i + 3) % 9]; c.beginPath(); c.arc(cx + Math.cos(g2) * (rx + rr), cy + Math.sin(g2) * (ry + rr), (.6 + q * .9) * u, 0, TAU); c.fill();
  }
  c.globalAlpha = 1;
}
function trail(a, b) { // page coords: a little arc of glitter from where nobody was to where nobody is
  const mx = (a.x + b.x) / 2, my = Math.min(a.y, b.y) - 24 - Math.min(80, Math.abs(a.x - b.x) * .15);
  for (let i = 0; i <= 14; i++) { const t = i / 14, u = 1 - t; NB.trail.push({ x: u * u * a.x + 2 * u * t * mx + t * t * b.x, y: u * u * a.y + 2 * u * t * my + t * t * b.y, t0: RT + t * .22, c: GLIT[i % 9], s: 2 + Math.random() * 2.6 }); }
}
function puff(x, y, n) { for (let i = 0; i < n; i++) { const g = Math.random() * TAU, r = 4 + Math.random() * 14; NB.trail.push({ x: x + Math.cos(g) * r, y: y + Math.sin(g) * r, t0: RT + i * .025, c: GLIT[i % 9], s: 1.6 + Math.random() * 2.4 }); } }
function drawTrail() {
  NB.trail = NB.trail.filter(p => RT - p.t0 < .7); const c = ctx; c.lineCap = 'round'; c.lineWidth = 1.3;
  for (const p of NB.trail) { const k = RT - p.t0; if (k < 0) continue; const s = p.s * (1 - k * .7); c.globalAlpha = 1 - k / .7; c.strokeStyle = p.c; c.beginPath(); c.moveTo(p.x - s, p.y); c.lineTo(p.x + s, p.y); c.moveTo(p.x, p.y - s); c.lineTo(p.x, p.y + s); c.stroke(); }
  c.globalAlpha = 1;
}
// ---- the registry of things you can be ----
function Hop(o) { return Object.assign({ space: 'world', pad: 14, wig: -9, alive: () => true }, o); }
function hopCenter(h) { const e = h.ell(); return h.space === 'page' ? { x: e[0], y: e[1] } : { x: pgX(e[0]), y: pgY(e[1]) }; }
function hitN(h, sp) { // <= 1 means the page point is on it (generous: an ellipse plus a finger's worth of padding)
  const e = h.ell(), p = h.pad; let cx = e[0], cy = e[1], rx = e[2], ry = e[3];
  if (h.space !== 'page') { cx = pgX(cx); cy = pgY(cy); rx *= Z; ry *= Z; }
  if (cx < -30 || cx > PW + 30) return 9;
  return ((sp.x - cx) / (rx + p)) ** 2 + ((sp.y - cy) / (ry + p)) ** 2;
}
function allHops() {
  const out = HOPS.filter(h => h.alive());
  for (const t of things) if (t.kind === 'ball' && !t.gone && t.erasedT == null && !t.by) out.push(t._hop || (t._hop = thingHop(t)));
  for (const b of bods) if (b.hop && b.hop.alive()) out.push(b.hop);
  return out;
}
function hopAt(sp) { let best = null, bd = 1; for (const h of allHops()) { const d = hitN(h, sp); if (d < bd) { bd = d; best = h; } } return best; }
function hopTo(h, o) {
  o = o || {}; const old = NB.in; if (old === h) return;
  if (old && old.leave) old.leave();
  const b = hopCenter(h), a = o.from || (old && old.alive() ? hopCenter(old) : { x: b.x - 26, y: b.y - 64 });
  NB.in = h; NB.touched = true; h.wig = RT;
  if (!o.quiet) { trail(a, b); if (Snd.a && Snd.on) { const t = Snd.a.currentTime; [1568, 2093, 2637, 3136].forEach((f, i) => Snd.pluck(f, t + i * .035, .028, .8)); } }
  if (h.enter) h.enter();
}
// vi notices things nobody does near her: she stops, turns to look, maybe says something short, then carries on
function notice(x, line, dur) {
  const v = vi(); if (!v || Math.abs(x - v.x) > 240) return false;
  S.weird = (S.weird || 0) + 1;
  if (!v.lock && v.goalX == null && RT - (S.noticeT || -9) > 3) { S.noticeT = RT; if (Math.abs(x - v.x) > 6 && !v.moving) v.f = Math.sign(x - v.x); }
  if (line) quip(line);
  return true;
}
function noticeOnce(k, x, line) { if (has('_' + k)) return false; const v = vi(); if (!v || Math.abs(x - v.x) > 240) return false; once(k); return notice(x, line); }
function quipOnce(k, s) { if (has('_' + k) || npen || nq.length || VOICE.cur) return; once(k); narrate(s); }

// ---- physical bodies: the can, fallen words, bird blobs, letters, laundry, brad's comb, jess's phone ----
function mkBod(o) { const b = Object.assign({ x: 0, hy: 0, vx: 0, vy: 0, rot: 0, w: 10, h: 10, bounce: .3, fr: 1.5, ease: 12, g: 1, hits: {}, seed: rnd9(), t0: RT, wig: -9, st: {} }, o); if (!b.name) b.name = 'the ' + b.kind; if (o.hoppable) b.hop = bodHop(b); bods.push(b); return b; }
function bodHop(b) {
  return Hop({ id: b.kind, body: b, pad: 16, alive: () => present(b) && !b.away && !b.by && !b.line, ell: () => [b.x, GROUND - b.hy - b.h / 2, b.w / 2 + 2, b.h / 2 + 2], camX: () => b.x,
    enter() { b.why = act('became ' + nm(b)); bodSnd(b, .6); },
    grab(w) { b.held = true; b.on = null; b.tx = w.x; b.ty = w.y; b.kicker = null; },
    drag(d) { b.tx = d.w.x; b.ty = d.w.y; },
    release() { b.held = false; b.vx = clamp(b.vx, -700, 700); b.vy = clamp(b.vy, -500, 600); if (b.onRelease) b.onRelease(b); },
    tap() { b.on = null; if (b.hy < 2) { b.vy = b.heavy ? 120 : 230; b.vx += (Math.random() - .5) * 70; } bodSnd(b, 1); }
  });
}
function bodSnd(b, k) {
  if (!Snd.a || !Snd.on) return; k = k == null ? 1 : k;
  if (b.kind === 'can') { Snd.noise(.07, .02 + .06 * k, 3000 + Math.random() * 2000, 4); Snd.tone(1200 + Math.random() * 700, .05, 'square', .004 + .012 * k); }
  else if (b.heavy) { Snd.tone(85, .22, 'sine', .04 + .12 * k, 45); Snd.noise(.16, .03 + .07 * k, 320, .8); }
  else if (b.word === 'sock' || b.kind === 'laundry') Snd.noise(.14, .02 + .06 * k, 900, 1.1);
  else if (b.kind === 'blob') Snd.noise(.07, .05, 1500, 1);
  else Snd.noise(.06, .015 + .04 * k, b.kind === 'letter' ? 2600 : 700, 1.5);
}
function stepBods(dt) {
  for (const b of bods) {
    if (b.gone || b.erasedT != null) continue;
    if (b.line) { b.x = b.hx; b.hy = 0; continue; }
    if (b.by) { const p = bodPos(b); b.x = p[0]; b.hy = Math.max(0, GROUND - p[1]); b.vx = b.vy = 0; if (b.by.erasedT != null || (b.by.kind === 'person' && b.by.inside && b.pocket !== true)) { b.by.carry = null; b.by = null; } continue; }
    if (b.on) { const a = b.on; if (a.erasedT != null || RT > b.onUntil) { b.on = null; b.vx = (Math.random() < .5 ? -1 : 1) * 70; b.vy = 90; } else { b.x = a.x + (b.onDx || 0); b.hy = charH(a) - 1 + (a.hy || 0); b.rot = Math.sin(RT * 2) * .08; continue; } }
    if (b.held) {
      const ty = Math.max(0, GROUND - b.ty - b.h / 2), k = Math.min(1, dt * b.ease), nx = b.x + (b.tx - b.x) * k, nh = b.hy + (ty - b.hy) * k;
      b.vx = lerp(b.vx, (nx - b.x) / dt, .5); b.vy = lerp(b.vy, (nh - b.hy) / dt, .5); b.x = clamp(nx, 8, WORLD - 8); b.hy = nh;
      b.rot = b.kind === 'can' ? b.rot + b.vx * dt / 10 : lerp(b.rot, clamp(b.vx * .002, -.5, .5), .2);
      bodHits(b); continue;
    }
    if (b.hy > 0 || b.vy > 0) { b.vy -= GRAV * b.g * dt; if (b.flutter) { b.vy = Math.max(b.vy, -70); b.x += Math.sin(RT * 5 + b.seed) * 30 * dt; } }
    b.x += b.vx * dt; b.hy += b.vy * dt;
    if (!b.away && (b.x < 8 || b.x > WORLD - 8)) { b.x = clamp(b.x, 8, WORLD - 8); b.vx = -b.vx * .5; }
    if (b.hy <= 0) {
      b.hy = 0;
      if (b.vy < -40) { const imp = -b.vy; if (b.land) b.land(b, imp); landed(b); b.vy = b.bounce && imp > 90 ? imp * b.bounce : 0; bodSnd(b, Math.min(1, imp / 400)); b.sq = RT; } else b.vy = 0;
      b.vx *= Math.max(0, 1 - dt * b.fr); if (Math.abs(b.vx) < 3) b.vx = 0;
    }
    if (b.kind === 'can') { b.rot += b.vx * dt / (b.hy <= 0 ? 6 : 14); if (b.hy <= 0 && !b.vx) { const r = Math.round(b.rot / (Math.PI / 2)) * (Math.PI / 2); b.rot = lerp(b.rot, r, Math.min(1, dt * 8)); } }
    else if (b.kind !== 'blob') b.rot = b.hy <= 0 ? lerp(b.rot, 0, Math.min(1, dt * 6)) : b.rot + b.vx * dt * .003;
    if (b.life && RT - b.t0 > b.life) b.gone = true;
    if (b.away && (b.x < cam - 70 || b.x > cam + VIEWW + 70)) { b.gone = true; if (b.onGone) b.onGone(b); }
    if (!b.gone && !b.away) bodHits(b);
  }
  bods = bods.filter(b => !b.gone);
}
// the can, words, letters and bird blobs bump into people. cloth and combs don't hurt anyone.
function bodHits(b) {
  if (b.kind !== 'can' && b.kind !== 'word' && b.kind !== 'blob' && b.kind !== 'letter') return;
  const py = GROUND - b.hy - b.h / 2, ground = b.hy < 2;
  for (const a of people()) {
    const k = a.id; if (b.hits[k] && RT - b.hits[k] < .9) continue;
    if (Math.abs(a.x - b.x) > 10 * scaleOf(a) + b.w / 2) continue;
    const h = charH(a), bot = a.y - (a.hy || 0), top = bot - h;
    if (b.kind === 'blob') { if (b.vy < 0 && py > top - 4 && py < bot - 4) { b.hits[k] = RT; b.gone = true; blobHit(a, b); return; } continue; }
    if (!b.held && !ground && b.vy < -40 && py > top - 6 && py < top + h * .45) { b.hits[k] = RT; headHit(b, a); return; }
    if (Math.abs(b.vx) > 110 && py > top && py < bot) { b.hits[k] = RT; if (b.held) { b.held = false; b.vy = 60; } bodyHit(b, a); return; }
    if (!b.held && ground && Math.abs(b.vx) < 40 && a.moving && Math.abs(a.x - b.x) < 9) { b.hits[k] = RT; kick(b, a); return; }
  }
}
function blobHit(a, b) {
  for (let i = 0; i < 6; i++) crumbs.push({ x: b.x, y: GROUND - b.hy, vx: (Math.random() - .5) * 90, vy: -40 - Math.random() * 50, t: 0 });
  Snd.noise(.12, .09, 1100, 1.2); marks.push({ kind: 'splat', x: a.x + (b.x - a.x), t0: RT });
  (a.doodles = a.doodles || []).push({ p: ellPts(b.x - a.x, -charH(a) * .72, 3.4, 2.4, 9), seed: rnd9(), splat: 1 }); if (a.doodles.length > 3) a.doodles.shift();
  hit(a, b.why, null, 'got pooped on by a bird');
}
function headHit(b, a) {
  if (b.kind === 'can') { b.vy = 150; b.vx = (b.x < a.x ? -1 : 1) * 90; hit(a, b.why, b, 'got hit on the head by the can'); return; }
  if (b.kind === 'letter') { b.vy = 50; note(a, '(mail?)', { dur: 2 }); return; }
  if (b.kind !== 'word') return;
  if (b.word === 'morticia') { b.vy = 140; b.vx = (b.x < a.x ? -1 : 1) * 70; bodSnd(b, 1); for (let i = 0; i < 8; i++) crumbs.push({ x: a.x, y: a.y - charH(a), vx: (Math.random() - .5) * 120, vy: -50 - Math.random() * 60, t: 0 }); hit(a, b.why, b, 'got hit by the word "morticia"', true); return; }
  b.on = a; b.onUntil = RT + (b.word === 'sock' ? 7 : 3.5); b.onDx = clamp(b.x - a.x, -6, 6); bodSnd(b, 1);
  if (b.word === 'sock') { wet(a, b.why, null, 'got a wet sock on the head'); return; }
  note(a, '(alone)', { dur: 3 }); startle(a, b.x, b.why, null);
}
function bodyHit(b, a) {
  b.vx = -b.vx * .35; bodSnd(b, 1);
  if (b.kind === 'letter') { note(a, '(mail?)', { dur: 2 }); return; } // mail doesn't hurt
  if (b.heavy) { fall(a, b.why, b, 'got knocked over by a word'); return; }
  if (b.word === 'sock') { b.on = a; b.onUntil = RT + 7; wet(a, b.why, null, 'got hit by a wet sock'); return; }
  hit(a, b.why, b, b.kind === 'can' ? 'got hit by the can' : 'got hit by a word');
}
function kick(b, a) { // people who walk into things on the sidewalk kick them
  if (b.held || b.kind === 'letter') return; const f = a.f || 1; b.kn = b.kn || {}; const n = b.kn[a.id] = (b.kn[a.id] || 0) + 1;
  if (a.id === 'leo') { b.vx = 330 * f; b.vy = b.heavy ? 60 : 230; anim(a, 'cheer', .7); if (RT - (a.rT || -9) > 3) { a.rT = RT; sayNow('leo', b.heavy ? 'ow. heavy word.' : ['GOAL.', 'kickflip. sort of.', 'nailed it.'][n % 3], 0, false, 2); } }
  else if (a.id === 'brad') { if (n > 3 || busy(a)) return; b.vx = 260 * f; b.vy = 160; }
  else if (a.id === 'vi') {
    if (n > 2) return;
    if (b.heavy) { b.vx = 25 * f; quipOnce('stub', 'ow. words hurt.'); }
    else { b.vx = 150 * f; b.vy = b.kind === 'can' ? 120 : 50; if (b.word === 'alone') quipOnce('kickalone', 'i kicked a word down the street. it was asking for it.'); else if (b.kind === 'can') quipOnce('kickcan', 'kicked a can. very cinematic.'); }
  }
  else if (a.id === 'jess') { if (n > 1) return; b.vx = 90 * f; b.vy = 50; if (b.kind === 'can' && RT - (a.rT || -9) > 3) { a.rT = RT; sayNow('jess', 'who litters.', 0, false, 2); } }
  else return;
  b.kicker = a; b.kickT = RT; b.why = ev('kick', a, 'kicked ' + nm(b), b.why);
  b.sq = RT; bodSnd(b, .8);
}

// ---- birds: three on the wire; any of them can be you ----
const PERCH = [[450, 330], [478, 330], [506, 330], [SX(1380), 326], [SIGN + 2, 345], [SX(1820), 326], [78, 321]];
function birdHop(b) {
  return Hop({ id: 'bird', bird: b, pad: 18,
    alive: () => b.erasedT == null && b.mode !== 'gone',
    ell: () => [b.x, b.y - 1, 8, 5], camX: () => b.x,
    enter() { b.why = act('became a bird'); if (b.mode !== 'fly') { b.mode = 'fly'; b.tx = b.x; b.ty = b.y - 18; Snd.noise(.25, .05, 2200, .8); } mem('bird'); },
    leave() {
      if ((!S.pal || S.pal === b) && !S.bus && Math.abs(b.x - vi().x) < 320) { if (!S.pal) { S.pal = b; mem('pal'); later(.8, () => quip("one of them followed me. we're friends now. i didn't ask.")); } b.mode = 'pal'; return; }
      homeBird(b);
    },
    grab(w) { b.tx = clamp(w.x, 10, WORLD - 10); b.ty = clamp(w.y, 60, GROUND - 12); },
    drag(d) { b.tx = clamp(d.w.x, 10, WORLD - 10); b.ty = clamp(d.w.y, 60, GROUND - 12); },
    tap() { if (b.mode !== 'fly') { b.mode = 'fly'; b.tx = b.x; b.ty = b.y - 18; } dropBlob(b); },
    tapElse() { dropBlob(b); }
  });
}
function homeBird(b) {
  b.mode = 'home'; const taken = p => S.bird.some(o => o !== b && o.mode !== 'gone' && o.mode !== 'fly' && (o.px === p[0] || Math.abs(o.x - p[0]) < 3));
  let best = PERCH[3], bd = 1e9; for (const p of PERCH) { if (taken(p)) continue; const d = Math.abs(p[0] - b.x) + Math.abs(p[1] - b.y) * .5; if (d < bd) { bd = d; best = p; } }
  b.px = best[0]; b.tx = best[0]; b.ty = best[1];
}
function birdScatter(b, sx, cause) { if (NB.in && NB.in.bird === b) return; b.mode = 'fly'; const dir = Math.sign(b.x - sx) || 1; b.tx = clamp(b.x + dir * (150 + Math.random() * 90), 20, WORLD - 20); b.ty = 110 + Math.random() * 70; b.flee = RT + 1.6 + Math.random(); Snd.noise(.4, .04, 2500, .8); if (once('scatter')) mem('birds_scatter'); }
function dropBlob(b) {
  if (RT - (b.blobT || -9) < .28) return; b.blobT = RT; S.n.blob = (S.n.blob || 0) + 1;
  mkBod({ kind: 'blob', x: b.x, hy: GROUND - b.y - 3, vx: (b.vx || 0) * .3, vy: -30, w: 4, h: 4, bounce: 0, why: b.why || act('dropped a present as a bird'),
    land: o => { o.gone = true; marks.push({ kind: 'splat', x: o.x, t0: RT }); noticeOnce('birdhas', o.x, 'that bird has it out for someone.'); } });
  if (Snd.a && Snd.on) Snd.tone(1200, .07, 'sine', .025, 500);
}
function stepBirds(dt) {
  const v = vi();
  for (const b of S.bird) {
    if (b.erasedT != null || b.mode === 'gone') continue;
    if (b.mode === 'pal') { b.tx = v.x - 24 + Math.sin(RT * .9) * 20; b.ty = 300 + Math.sin(RT * 1.7) * 14; if (S.bus) homeBird(b); }
    if (b.love && present(b.love)) { const t = b.love; b.mode = 'fly'; b.tx = ex(t) + Math.sin(RT * 2) * 18; b.ty = geom(t)[1] - geom(t)[2] - 16 + Math.sin(RT * 3) * 5; }
    if (b.flee && RT > b.flee) { b.flee = 0; if (!(NB.in && NB.in.bird === b)) homeBird(b); }
    if (b.mode !== 'fly' && b.mode !== 'home' && b.mode !== 'pal') continue;
    const k = Math.min(1, dt * (b.mode === 'home' ? 2.2 : b.mode === 'pal' ? 1.6 : 4.5)); let dx = (b.tx - b.x) * k, dy = (b.ty - b.y) * k; const m = Math.hypot(dx, dy), cap = 460 * dt; if (m > cap) { dx *= cap / m; dy *= cap / m; }
    b.vx = dx / dt; b.vy = dy / dt; b.x += dx; b.y += dy + Math.sin(RT * 7 + b.i) * .25; if (Math.abs(b.vx) > 8) b.f = Math.sign(b.vx);
    const sp = Math.hypot(b.vx, b.vy); b.ph += dt * (9 + Math.min(14, sp * .05));
    if (b.mode === 'home' && Math.hypot(b.tx - b.x, b.ty - b.y) < 2) { b.mode = 'perch'; b.x = b.tx; b.y = b.ty; }
    if (Snd.a && Snd.on && Math.random() < dt * (1.5 + sp * .012)) Snd.noise(.06, .015, 1800, 1.5);
    if (b.mode === 'fly' && sp > 60 && Math.abs(b.x - v.x) < 140 && NB.in && NB.in.bird === b) noticeOnce('birdfan', b.x, 'that bird is following me. finally, a fan.');
  }
}

// ---- brad's fly: it likes him. you can be it. ----
function stepFly(dt) {
  const b = A.brad; if (!b || !FLY) return;
  const s = scaleOf(b), top = b.y - (b.hy || 0) - charH(b), hx = b.x + Math.cos(T * 4.3) * 20 * s, hy = top + 8 + Math.sin(T * 6.1) * 6;
  if (!FLY.mine) { const k = Math.min(1, dt * 3); FLY.x += (hx - FLY.x) * k; FLY.y += (hy - FLY.y) * k; FLY.near = 0; return; }
  const k = Math.min(1, dt * 7), ox = FLY.x, oy = FLY.y;
  FLY.x += (FLY.tx - FLY.x) * k + Math.sin(RT * 31) * .9; FLY.y += (FLY.ty - FLY.y) * k + Math.cos(RT * 27) * .9;
  const sp = Math.hypot(FLY.x - ox, FLY.y - oy) / dt;
  FLY.bz -= dt; if (FLY.bz < 0 && Snd.a && Snd.on) { FLY.bz = .085; Snd.tone(175 + Math.random() * 45, .085, 'sawtooth', .004 + Math.min(.01, sp * .00005)); }
  const fx = b.x + 3 * b.f, fy = top + 18; // his face
  if (out(b) && !sget(b, 'fallen') && Math.hypot(FLY.x - fx, FLY.y - fy) < 16) { FLY.near += dt; if (FLY.near > .35 && RT - FLY.swatT > 1.3) swat(fx, fy); }
  else FLY.near = Math.max(0, FLY.near - dt);
}
function swat(fx, fy) { // he slaps himself. then he looks for whoever did it.
  const b = A.brad; FLY.swatT = RT; FLY.near = 0;
  if (Snd.a && Snd.on) { Snd.noise(.09, .16, 1400, .9); Snd.tone(220, .08, 'square', .03, 110); }
  marks.push({ kind: 'smack', x: fx, y: fy, t0: RT });
  FLY.x += (Math.random() < .5 ? -1 : 1) * 26; FLY.y -= 22; FLY.tx = FLY.x; FLY.ty = FLY.y; // it always gets away
  if (!has('swatted')) { mem('swatted'); const p = []; for (let i = 0; i <= 10; i++) { const g = i / 10 * TAU; p.push(fx - b.x + Math.cos(g) * 4.5, fy - b.y + 3 + Math.sin(g) * 3.5); } (b.doodles = b.doodles || []).push({ p, seed: rnd9(), col: RED }); }
  hit(b, FLY.why, b, 'slapped himself in the face');
}

// ---- leo's skateboard: ride it away. he will chase it. ----
function stealBoard() {
  const l = A.leo; if (BOARD.free || !l) return;
  BOARD.free = true; BOARD.x = l.x; BOARD.vx = 200 * (l.f || 1); BOARD.hy = 0; BOARD.stun = RT + 1.1; l.board = false; if (l.follow) l.follow0 = l.follow; l.follow = 0; l.then = null; l.trick = null; // it shoots out from under him
  BOARD.why = act("became leo's board"); fall(l, BOARD.why, null, 'had his board shoot out from under him');
  BOARD.yell = RT + 1.6; mem('board'); S.style.menace++;
  if (Snd.a && Snd.on) Snd.tone(300, .15, 'triangle', .04, 600);
}
function stepBoard(dt) {
  const l = A.leo; if (!l || !S.leoIn || !BOARD) return;
  if (!BOARD.free) { BOARD.x = l.x; BOARD.hy = l.hy || 0; if (l.anim !== 'dead' && !l.sit) l.board = true; return; }
  if (BOARD.erasedT != null) return;
  if (BOARD.tx != null) BOARD.vx += clamp((BOARD.tx - BOARD.x) * 7 - BOARD.vx * 1.2, -1100, 1100) * dt; else BOARD.vx *= Math.max(0, 1 - dt * .7);
  BOARD.vx = clamp(BOARD.vx, -330, 330); BOARD.x = clamp(BOARD.x + BOARD.vx * dt, 20, WORLD - 20);
  if (BOARD.hy > 0 || BOARD.vy > 0) { BOARD.vy -= GRAV * dt; BOARD.hy += BOARD.vy * dt; if (BOARD.hy <= 0) { BOARD.hy = 0; BOARD.vy = 0; if (Snd.a && Snd.on) Snd.noise(.06, .07, 700, 1.2); } }
  if (Snd.a && Snd.on && Math.abs(BOARD.vx) > 30 && Math.random() < dt * 14) Snd.noise(.05, .012, 300, .6);
  // a loose board takes people's feet out from under them
  if (Math.abs(BOARD.vx) > 120 && BOARD.hy < 4) for (const p of people()) if (p !== l && (p.hy || 0) < 6 && Math.abs(p.x - BOARD.x) < 10 && RT - (p.tripT || -9) > 1.5) { p.tripT = RT; fall(p, BOARD.why, BOARD, 'tripped on a runaway skateboard'); BOARD.vx *= -.4; }
  if (present(DOG) && sget(DOG, 'loose') && Math.abs(BOARD.vx) > 120 && Math.abs(DOG.x - BOARD.x) < 12) startle(DOG, BOARD.x, BOARD.why, BOARD);
  if (!sget(l, 'fallen') && !busy(l)) { l.speed = 175; if (RT > BOARD.stun - .5) l.goalX = BOARD.x; else l.goalX = null; }
  if (RT > BOARD.yell) { BOARD.yell = RT + 2.4; sayNow('leo', ['MY BOARD.', 'BOARD. COME BACK. I RAISED YOU.', 'it has never done this before!', 'BOARD. HEEL.'][BOARD.n++ % 4]); }
  if (Math.abs(BOARD.vx) > 80 && Math.abs(BOARD.x - vi().x) < 200) noticeOnce('boardrun', BOARD.x, "leo's skateboard ran away from him. relatable.");
  if (RT > BOARD.stun && Math.abs(l.x - BOARD.x) < 12 && Math.abs(BOARD.vx) < 150 && BOARD.hy < 2 && !sget(l, 'fallen')) {
    BOARD.free = false; l.board = true; l.speed = 120; l.goalX = null; sayNow('leo', 'gotcha. we talked about this.');
    l.follow = l.follow0 || (A.jess.follow ? 2 : 1);
  }
}

// ---- the mailbox: wave its flag, it spits out a letter (mrs. kowalski's mail) ----
function stepMailbox(dt) {
  MB.fv += ((MB.ft - MB.flag) * 90 - MB.fv * 9) * dt; MB.flag += MB.fv * dt;
  if (!MB.held && RT > MB.relT + .3) MB.ft = 0;
  MB.rock *= Math.max(0, 1 - dt * 5); MB.door = Math.max(0, MB.door - dt * 2.2);
  if (MB.flag > 1.3 && MB.armed) { MB.armed = false; mailWave(); } if (MB.flag < .5) MB.armed = true;
}
function mailWave() {
  MB.door = 1.3; mem('mbwave'); if (Snd.a && Snd.on) Snd.tone(700, .12, 'triangle', .035, 1100);
  const id = MB.why || act('became the mailbox');
  if (RT - MB.letT > .7) {
    MB.letT = RT; MB.n++;
    mkBod({ kind: 'letter', name: 'her mail', owner: 'kow', wets: 1, x: MBX - 16, hy: GROUND - 452, vx: -70 - Math.random() * 90, vy: 150 + Math.random() * 70, w: 12, h: 8, g: .55, flutter: true, bounce: 0, fr: 4, why: id });
    if (Snd.a && Snd.on) Snd.noise(.12, .04, 2600, 1.4);
  }
  noise(MBX, id, 1.6, null);
  if (MB.n >= 3) noticeOnce('mbl', MBX, 'mail for nobody. same, honestly.'); else noticeOnce('mbw', MBX, 'the mailbox just waved at me. i need more sleep.');
}

// ---- the puddle: drag up to splash; hold it still and it goes flat ----
const puddleFlat = () => !!PUDH && NB.in === PUDH && PUDH.held && RT - (PUDH.splT || -9) > .8;
function splash() {
  if (RT - (PUDH.splT || -9) < .6) return; PUDH.splT = RT; const pd = PUDS[0]; if (!pd || pd.erasedT != null) return;
  const id = ev('splash', pd, 'jumped up out of itself', PUDH.why);
  splashAt(pd, pd.cx, id, null, 110); noise(pd.cx, id, 2, null);
}

// ---- vi's headphones: hop in and it skips her track ----
const TRACK_LINES = ['back to the walking song.', 'shuffle. it knows me.', 'who put this on my mp3 player.', 'the sad one. finally. my people.'];
const VIBOB = [[4.2, .4, .03, 0], [6.6, .6, .04, 0], [9.5, .7, .02, 0], [1.6, .3, .08, 1]]; // v18: she barely nods. // nod speed, nod depth, tilt, sway
function skipTrack() {
  const TR = [SONGS.gHome, SONGS.gLoud, SONGS.show, SONGS.room];
  S.track = (S.track + 1) % TR.length; S.n.skip = (S.n.skip || 0) + 1; Music.set(TR[S.track]); Music.duck = VOICE.cur ? .2 : MUSIC_BASE;
  if (Snd.a && Snd.on) { Snd.noise(.16, .05, 2500, .6); Snd.tone(900, .09, 'square', .015, 300); }
  notice(vi().x, null, 1.8); quipOnce('trk' + S.track, TRACK_LINES[S.track]);
}

// ---- loose words: three words in her narration are physical ----
const WORDKEY = { alone: 'walking to school', sock: 'wet sock', morticia: 'calls me' };
const WORDCFG = {
  alone: { bounce: .25, fr: 1.8, ease: 12,
    onRelease: b => { if (Math.abs(b.vx) > 190) { b.away = true; b.vx = Math.sign(b.vx) * Math.max(460, Math.abs(b.vx) * 1.4); b.vy = 170; if (NB.in === b.hop) NB.in = null; if (Snd.a && Snd.on) Snd.noise(.4, .05, 1800, .5, 0, 'highpass'); } },
    onGone: () => { mem('alone_gone'); S.style.kind++; quip("i lost a word somewhere. i don't miss it."); } },
  sock: { bounce: 0, fr: 4, g: .8, ease: 10, land: o => { marks.push({ kind: 'splat', x: o.x, t0: RT, col: ACC.cyan }); noticeOnce('sockland', o.x, 'the sky dropped its sock.'); } },
  morticia: { heavy: 1, bounce: 0, fr: 5, g: 1.5, ease: 3.2, land: o => { for (let i = 0; i < 8; i++) crumbs.push({ x: o.x + (Math.random() - .5) * o.w, y: GROUND, vx: (Math.random() - .5) * 80, vy: -30 - Math.random() * 40, t: 0, col: DIM }); } }
};
function mkLW(word) {
  const lw = { word, state: 'wait', L: null, i0: 0, off: 0, ww: 0, ox: 0, oy: 0, en: 0, wig: -9 };
  lw.hop = Hop({ id: 'word', space: 'page', pad: 12, lw,
    alive: () => lw.state === 'line' && !!lw.L && !lw.L.fade && lines.includes(lw.L) && lw.L.n >= lw.i0 + word.length,
    ell: () => { const L = lw.L; return [L.x + lw.off + lw.ww / 2 + lw.ox, L.y - L.sz * .32 + lw.oy, lw.ww / 2 + 2, L.sz * .42]; },
    enter() { lw.touched = true; lw.wig = RT; if (Snd.a && Snd.on) Snd.noise(.05, .03, 3000, 2); },
    grab() { lw.touched = true; },
    drag(d) {
      lw.ox = clamp(lw.ox + d.dx * .7, -18, 18); lw.oy = clamp(lw.oy + d.dy * .7, -14, 14); const m = Math.hypot(d.dx, d.dy); lw.en += m; lw.dv = { x: d.dx, y: d.dy };
      if (m > 4 && Snd.a && Snd.on && Math.random() < .5) Snd.noise(.03, .025, 2400 + Math.random() * 2000, 3);
      if (lw.en > 300) dropWord(lw);
    },
    tap() { lw.wig = RT; lw.en += 45; if (Snd.a && Snd.on) Snd.noise(.04, .03, 2800, 2); if (lw.en > 300) dropWord(lw); }
  });
  HOPS.push(lw.hop); return lw;
}
function attachWords(it, made, sz) { // called by placeLine: find the physical words in a fresh line of narration
  for (const k in S.lw) {
    const lw = S.lw[k]; if (lw.state !== 'wait' || !it.s.includes(WORDKEY[k])) continue;
    for (const L of made) {
      const m = new RegExp('\\b' + lw.word + '\\b').exec(L.s); if (!m) continue;
      lw.state = 'line'; lw.L = L; L.lw = lw; lw.i0 = m.index; lw.off = Hand.width(ctx, L.s.slice(0, m.index), sz); lw.ww = Hand.width(ctx, lw.word, sz);
      if (k === 'alone') lw.invite = RT; // the only tutorial: a breathing pencil ring around the word, and a hint of glitter
      for (const M of made) M.lwKeep = lw; // the whole sentence lives as long as its loose word does
      break;
    }
  }
}
function dropWord(lw) {
  if (lw.state !== 'line') return; const L = lw.L; lw.state = 'off';
  const w = toWorld({ x: L.x + lw.off + lw.ox + lw.ww / 2, y: L.y - L.sz * .3 + lw.oy }), sz = 17;
  const b = mkBod(Object.assign({ kind: 'word', word: lw.word, name: '"' + lw.word + '"', x: w.x, hy: Math.max(0, GROUND - w.y), vx: clamp(((lw.dv && lw.dv.x) || 0) * 2, -110, 110), vy: 80, w: Hand.width(ctx, lw.word, sz), h: 13, sz, hoppable: 1, why: act('shook "' + lw.word + '" out of her sentence') }, WORDCFG[lw.word]));
  if (Snd.a && Snd.on) { Snd.noise(.15, .06, 1800, .8); Snd.tone(500, .15, 'triangle', .04, 200); }
  if (NB.in === lw.hop) hopTo(b.hop, { quiet: 1 });
  if (lw.word === 'alone') { mem('alone_off'); S.style.kind++; if (once('skipped')) { wait(1.6); narrate('...my pen skipped.'); wait(.6); narrate("or didn't."); } } // let the gap sit there a moment first
  else if (lw.word === 'sock') quipOnce('sockoff', 'a word fell out of my sentence. it was the wet one.');
  else quipOnce('mortoff', 'my nickname fell out of my sentence. good riddance.');
}
function writeLW(L, al) { // a line with a loose word in it: before, the word (shakeable), after. a fallen word leaves a scribble.
  const w = L.lw, n = Math.floor(L.n), i1 = w.i0 + w.word.length;
  if (w.i0) Hand.write(ctx, L.s.slice(0, w.i0), L.x, L.y, L.sz, n, { col: L.col, seed: L.seed, alpha: al });
  if (n > w.i0) {
    if (w.state === 'line') Hand.write(ctx, w.word, L.x + w.off + w.ox + wq(w) * 3, L.y + w.oy, L.sz, n - w.i0, { col: L.col, seed: L.seed + 1, alpha: al });
    else { Pen.begin(L.seed + 5, .9).scribble(L.x + w.off + w.ww / 2, L.y - L.sz * .28, Math.min(9, w.ww * .3), 9); Pen.draw(1, '#9a95aa', 1.4, Math.max(.5, al * .9)); }
  }
  if (n > i1) Hand.write(ctx, L.s.slice(i1), L.x + w.off + w.ww, L.y, L.sz, n - i1, { col: L.col, seed: L.seed + 2, alpha: al });
}

// ---- drawn balls you can be ----
function thingHop(t) {
  return Hop({ id: 'ball', thing: t, pad: 14, alive: () => !t.gone && things.includes(t) && t.erasedT == null && !t.by,
    ell: () => [t.x, GROUND - (t.hy || 0) - t.h / 2, Math.max(9, t.w / 2), Math.max(9, t.h / 2)], camX: () => t.x,
    enter() { t.why = act('became the ball'); t.kicker = null; if (Snd.a && Snd.on) Snd.tone(520, .1, 'triangle', .04, 300); },
    grab(w) { t.held = true; t.tx = w.x; t.ty = w.y; t.kicker = null; },
    drag(d) { t.tx = d.w.x; t.ty = d.w.y; },
    release() { t.held = false; t.vx = clamp(t.dvx || 0, -600, 600); t.vy = clamp(t.dvy || 0, -300, 600); },
    tap() { t.wig = RT; t.vy = 320; t.vx = (t.vx || 0) + (Math.random() - .5) * 120; if (Snd.a) Snd.noise(.06, .06, 700, 1); }
  });
}

// ---- setup, step, draw ----
function initToybox() {
  NB = { in: null, trail: [], touched: false, lastInput: RT, arrow: null };
  HOPS = []; bods = []; marks = []; LOG = []; EVM = new Map(); EVN = 0; NOTES = []; PUDS = []; PUDN = 0;
  S.style = { menace: 0, kind: 0, watch: 0 }; S.track = 0;
  S.bird = [0, 1, 2].map(i => ({ kind: 'bird', name: 'a bird', i, x: 450 + i * 28, y: 330, mode: 'wire', tx: 0, ty: 0, vx: 0, vy: 0, ph: i, f: 1, wig: -9, st: {} }));
  for (const b of S.bird) HOPS.push(birdHop(b));
  CAN = mkBod({ kind: 'can', name: 'the can', x: 352, w: 9, h: 13, bounce: .45, fr: 1.3, ease: 14, hoppable: 1 });
  MB = { flag: 0, fv: 0, ft: 0, door: 0, armed: true, rock: 0, wig: -9, letT: -9, relT: -9, held: false, n: 0 };
  FLY = { x: BRADH, y: 380, mine: false, tx: 0, ty: 0, near: 0, swatT: -9, bz: 0, n: 0, wig: -9 };
  BOARD = { kind: 'board', name: "leo's board", owner: 'leo', free: false, x: 0, vx: 0, tx: null, hy: 0, vy: 0, yell: 0, n: 0, wig: -9, st: {} };
  HP = Hop({ id: 'headphones', pad: 10, alive: () => !!vi(),
    ell: () => { const v = vi(), s = scaleOf(v), top = v.y - (v.hy || 0) - charH(v) - v.hop; return [v.x + 1.5 * s * v.f, top + 10 * s, 13 * s, 11 * s]; },
    enter() { skipTrack(); }, tap() { skipTrack(); } });
  PUDH = Hop({ id: 'puddle', pad: 16, alive: () => !!PUDS[0] && PUDS[0].erasedT == null, ell: () => [(PUD[0] + PUD[1]) / 2, GROUND + 7, 31, 7], camX: () => (PUD[0] + PUD[1]) / 2,
    enter() { PUDH.why = act('became the puddle'); PUDH.rip = RT; if (Snd.a && Snd.on) Snd.tone(1500, .08, 'sine', .03, 700); },
    press() { PUDH.held = true; PUDH.acc = 0; }, unpress() { PUDH.held = false; },
    grab() { PUDH.held = true; }, drag(d) { PUDH.acc = Math.min(0, (PUDH.acc || 0) + d.dy); if (PUDH.acc < -24) { PUDH.acc = 0; splash(); } },
    release() { PUDH.held = false; }, tap() { PUDH.rip = RT; if (Snd.a && Snd.on) Snd.tone(1700, .06, 'sine', .03, 900); } });
  const MBH = Hop({ id: 'mailbox', pad: 14, ell: () => [MBX, 452, 17, 14], camX: () => MBX,
    enter() { MB.why = act('became the mailbox'); if (Snd.a && Snd.on) Snd.tone(420, .1, 'triangle', .04, 300); },
    grab() { MB.held = true; }, drag(d) { MB.ft = clamp(MB.ft - d.dy * .045, -.2, 1.9); MB.rock = clamp(MB.rock + d.dx * .004, -.12, .12); }, release() { MB.held = false; MB.relT = RT; },
    tap() { MB.ft = 1.8; MB.relT = RT + .35; } });
  const FH = Hop({ id: 'fly', pad: 20, alive: () => !!(A.brad && out(A.brad) && !S.done), ell: () => [FLY.x, FLY.y, 3, 3], camX: () => FLY.x,
    enter() { FLY.mine = true; FLY.tx = FLY.x; FLY.ty = FLY.y; FLY.why = act("became brad's fly"); mem('fly'); }, leave() { FLY.mine = false; },
    grab(w) { FLY.tx = w.x; FLY.ty = w.y; }, drag(d) { FLY.tx = clamp(d.w.x, 10, WORLD - 10); FLY.ty = clamp(d.w.y, 60, GROUND - 4); },
    tap() { FLY.ty -= 16; FLY.tx += 10 * (Math.random() < .5 ? -1 : 1); } });
  const BH = Hop({ id: 'board', pad: 14, alive: () => !!(A.leo && S.leoIn && out(A.leo) && BOARD.erasedT == null && !A.leo.sit),
    ell: () => BOARD.free ? [BOARD.x, GROUND - BOARD.hy + 3, 19, 6] : [A.leo.x, GROUND - (A.leo.hy || 0) + 3, 19, 6], camX: () => BOARD.free ? BOARD.x : A.leo.x,
    enter() { stealBoard(); }, grab(w) { stealBoard(); BOARD.tx = w.x; }, drag(d) { BOARD.tx = d.w.x; }, release() { BOARD.tx = null; },
    tap() { stealBoard(); if (BOARD.hy <= 0) { BOARD.vy = 190; if (Snd.a && Snd.on) Snd.noise(.06, .08, 900, 1.2); } } });
  const DH = Hop({ id: 'dog', pad: 14, alive: () => present(DOG) && fenceBorn(), ell: () => [DOG.x + DOG.f * 5, GROUND - 15 - DOG.hy, 21, 14], camX: () => DOG.x,
    enter() { DOG.why = act('became the dog'); mem('dog'); if (sget(DOG, 'asleep')) { sclr(DOG, 'asleep'); ev('wake', DOG, 'woke up', DOG.why); note(DOG, '(awake)'); } bark(DOG); },
    grab(w) { DOG.ctl = w.x; DOG.ctlT = RT; }, drag(d) { DOG.ctl = d.w.x; DOG.ctlT = RT; }, release() { DOG.ctlT = RT - .8; },
    tap() { if (sget(DOG, 'asleep')) sclr(DOG, 'asleep'); bark(DOG, true); } });
  // jess's phone: readable while you're in it
  const PH = Hop({ id: 'phone', pad: 12, alive: () => !!PHONE && present(PHONE) && !PHONE.pocket && (PHONE.by === A.jess ? out(A.jess) && S.jph === 'open' : !PHONE.by),
    ell: () => { const p = PHONE.by === A.jess ? jessPhonePos() : [PHONE.x, GROUND - PHONE.hy - 4]; return [p[0], p[1] - 3, 5, 7]; }, camX: () => PHONE.x,
    enter() { mem('phone_seen'); S.phoneSeen = RT; ev('act', 'nobody', "read jess's phone"); buzzJess(); }, tap() { buzzJess(); } });
  HOPS.push(HP, PUDH, MBH, FH, BH, DH, PH);
  S.lw = { alone: mkLW('alone'), sock: mkLW('sock'), morticia: mkLW('morticia') };
}
function stepToybox(dt) {
  if (!NB) return;
  for (const k in S.lw) { const w = S.lw[k], d = Math.max(0, 1 - dt * 9); w.ox *= d; w.oy *= d; if (w.state === 'line' && NB.in === w.hop && w.L && (w.L.fade || !lines.includes(w.L))) dropWord(w); } // the sentence goes; the word you're holding falls
  if (NB.in && !NB.in.alive()) { if (NB.in.leave) NB.in.leave(); NB.in = null; }
  if (NB.in && NB.in.thing) NB.in.thing.t0 += dt; // a doodle lives as long as you're in it
  stepBirds(dt); stepFly(dt); stepBoard(dt); stepMailbox(dt); stepBods(dt); stepDog(dt);
  for (const id in ptrs) if (!ptrs[id].pad) { NB.lastInput = RT; break; } // a finger resting on the page counts as playing (a thumb on the pad is just walking)
  if (RT - Math.max(NB.lastInput, NB.watchT || 0) > 10) { NB.watchT = RT; S.style.watch++; } // nobody, just watching
}
// ---------- the pad: vi's legs, doodled in the bottom margin ----------
// a scribbled circle with little arrows, like she drew it in class. put a thumb on it: drag sideways to walk (further = faster),
// up to jump, down to crouch (held). a touch that starts on the pad never draws; a touch that starts anywhere else never walks.
const PAD = { x: 78, y: 664, r: 32, rc: 46, id: null, ox: 0, oy: 0, dx: 0, dy: 0, kx: 0, ky: 0, armed: true, virt: null, downT: -9, upT: -9 };
const PAD_DZ = .14;
function padIn() {
  if (PAD.id != null) return { x: clamp(PAD.dx / PAD.rc, -1.5, 1.5), y: clamp(PAD.dy / PAD.rc, -1.5, 1.5), on: 1 };
  if (PAD.virt) return PAD.virt; // (tests drive her through here)
  const kx = (holdKeys.ArrowRight || holdKeys.KeyD ? 1 : 0) - (holdKeys.ArrowLeft || holdKeys.KeyA ? 1 : 0), run = holdKeys.ShiftLeft || holdKeys.ShiftRight;
  return { x: kx * (run ? 1.5 : .85), y: holdKeys.ArrowDown || holdKeys.KeyS ? 1 : 0 };
}
const inPad = p => false; // v22: no pad. the pen is the only controller (PAD.virt and the keys still drive her in tests)
function padPress(id, p) {
  PAD.id = id; const near = Math.hypot(p.x - PAD.x, p.y - PAD.y) < PAD.r * 1.15; // on the circle: the press itself counts; beside it: wherever you land is the middle
  PAD.ox = near ? PAD.x : p.x; PAD.oy = near ? PAD.y : p.y; PAD.dx = p.x - PAD.ox; PAD.dy = p.y - PAD.oy; PAD.downT = RT; if (S && S.padUsed == null) S.padUsed = RT;
}
function padMove(p) {
  PAD.dx = p.x - PAD.ox; PAD.dy = p.y - PAD.oy; const m = Math.hypot(PAD.dx, PAD.dy), lim = PAD.rc * 1.5;
  if (m > lim) { PAD.ox += PAD.dx * (1 - lim / m); PAD.oy += PAD.dy * (1 - lim / m); PAD.dx = p.x - PAD.ox; PAD.dy = p.y - PAD.oy; } // a thumb that wanders off drags the middle along
}
function padRelease() { PAD.id = null; PAD.dx = PAD.dy = 0; PAD.upT = RT; }
function holdWalk(q) { // v22
  const tv = vi(); q.walk = true; if (!tv || tv.lock || tv.goalX != null) return;
  if (tv.sit) STORY.standUp(); tv.duck = false; tv.runTo = false; tv.tapX = STORY.clampGo(clamp(q.wx, 40, WORLD - 50)); S.tapUsed = (S.tapUsed || 0) + 1;
}
function viSwipe(q) { // v22: a quick flick up on her = jump; down = duck
  const v = vi(), P = q.pts; if (!v || !P || P.length < 4 || RT - q.t0 > .6) return false;
  const n = P.length, dx = P[n - 2] - P[0], dy = P[n - 1] - P[1], r = personRect(v);
  if (!(P[0] > r[0] - 14 && P[0] < r[0] + r[2] + 14 && P[1] > r[1] - 10 && P[1] < r[1] + r[3] + 12)) return false;
  if (Math.abs(dy) < 28 || Math.abs(dx) > Math.abs(dy) * .7) return false;
  if (dy < 0) viJump(); else v.duck = true; return true;
}
function stepPad(dt) {
  for (const id in ptrs) { const q = ptrs[id]; if (q && q.ground && !q.drawing && !q.walk && state === 'play' && RT - q.t0 > .3) holdWalk(q); } // a press held still on the street // the inked knob follows the thumb closely and springs home when you let go
  const i = padIn(), m = Math.hypot(i.x, i.y), k = m > 1 ? 1 / m : 1, tx = i.x * k * (PAD.r - 7), ty = i.y * k * (PAD.r - 7), e = Math.min(1, dt * (PAD.id != null ? 28 : 11));
  PAD.kx += (tx - PAD.kx) * e; PAD.ky += (ty - PAD.ky) * e;
}
function drawPad() {
  if (!S || state !== 'play') return;
  const c = ctx, cx = PAD.x, cy = PAD.y, r = PAD.r, i = padIn(), on = PAD.id != null || Math.hypot(i.x, i.y) > PAD_DZ, v = vi();
  const pk = clamp(on ? (RT - PAD.downT) / .12 : 1 - (RT - PAD.upT) / .35, 0, 1), dimmed = v && v.lock;
  const al = dimmed ? .3 : .78 + .22 * pk, col = pk > .5 ? INK : '#b3aec4';
  boil(on ? 'fx' : 'text');
  fillCirc(cx, cy, r + 12, SOLID, .6); // the margin under it, so the street's lines don't run through the doodle
  Pen.begin(6400, .9 + pk * .4).circ(cx, cy, r, r * .95); Pen.draw(1, col, 1.7 + pk * .5, al);
  if (pk > .02) { Pen.begin(6401, .7).circ(cx + .8, cy - .6, r + 2.5, r * .95 + 2, .3, 2.2); Pen.draw(1, col, 1.1, al * .55 * pk); } // went over it twice when pressed
  // the arrows: the one you're pushing gets scribbled in
  const act = Math.abs(i.x) > PAD_DZ && Math.abs(i.x) >= Math.abs(i.y) * .8 ? (i.x > 0 ? 'r' : 'l') : i.y < -.5 ? 'u' : i.y > .45 ? 'd' : null;
  const hint = S.chaseHintT && RT - S.chaseHintT < 7 ? .5 + .5 * Math.sin(RT * 6) : 0;
  const AR = { r: [1, 0, 9.5], l: [-1, 0, 9.5], u: [0, -1, 8], d: [0, 1, 8] };
  for (const key in AR) {
    const [ux, uy, s] = AR[key], ax = cx + ux * (r + 9), ay = cy + uy * (r + 8), px = -uy, py = ux, hot = act === key, glow = (key === 'u' || key === 'd') ? hint : 0;
    const P = [ax + ux * s * .6, ay + uy * s * .6, ax - ux * s * .5 + px * s * .62, ay - uy * s * .5 + py * s * .62, ax - ux * s * .5 - px * s * .62, ay - uy * s * .5 - py * s * .62];
    if (hot) { fillPoly(P, ACC.pink, .35); Pen.begin(6410 + key.charCodeAt(0), .5).scribble(ax - ux * .5, ay - uy * .5, s * .45, 7); Pen.draw(1, ACC.pink, 1.3, .9); }
    Pen.begin(6420 + key.charCodeAt(0), .45).poly(P, true); Pen.draw(1, hot || glow > .5 ? ACC.pink : col, 1.4, hot ? 1 : Math.max(al * .85, glow));
  }
  // the knob: a little inked blob that follows your thumb, with a pencil line back to the middle
  const kx = cx + PAD.kx, ky = cy + PAD.ky, kr = 7 + pk * 1.5;
  if (pk > .05 && Math.hypot(PAD.kx, PAD.ky) > 3) { Pen.begin(6430, .4).line(cx, cy, kx, ky, 0); Pen.draw(1, DIM, 1.1, .6 * pk); }
  fillCirc(kx, ky, kr, SOLID, dimmed ? .3 : .9);
  Pen.begin(6431, .5).scribble(kx, ky, kr * .8, 9); Pen.draw(1, ACC.pink, 1.3, (dimmed ? .2 : .6 + .4 * pk));
  Pen.begin(6432, .6).circ(kx, ky, kr, kr * .92); Pen.draw(1, INK, 1.6, dimmed ? .3 : .85 + .15 * pk);
  // her note beside it until you've used it: "walk" with a little arrow. later, while someone's after her: up/down
  const used = S.padUsed != null ? clamp(1 - (RT - S.padUsed - 1.2) / 1.5, 0, 1) : 1, intro = S.introDone ? clamp((RT - S.introDone - .5) / 1.2, 0, 1) : 0;
  const la = used * intro * (.6 + .15 * Math.sin(RT * 2.4)); boil('text');
  const lx = cx + r + 24;
  if (la > .01) { Hand.write(c, 'walk', lx, cy + 6, 19, null, { col: '#a7a2b8', seed: 6440, alpha: la }); Pen.begin(6441, .5).line(lx + 36, cy + 1, lx + 56, cy - 1, 0).line(lx + 56, cy - 1, lx + 49, cy - 6, 0).line(lx + 56, cy - 1, lx + 49, cy + 4, 0); Pen.draw(1, '#a7a2b8', 1.4, la); }
  else if (hint > 0 || (S.chaseHintT && RT - S.chaseHintT < 7)) { const k = RT - S.chaseHintT, ha = clamp(Math.min(k * 2, 7 - k), 0, 1) * .9; Hand.write(c, 'up: jump   down: hide', lx, cy + 6, 17, null, { col: ACC.pink, seed: 6442, alpha: ha }); }
}
function camWant() {
  const v = vi(), h = NB && NB.in && NB.in.alive() && NB.in.camX ? NB.in : null;
  if (!h || RT - NB.lastInput > 6) return null; // leave it alone for a while and the camera drifts back to her (you're still in it)
  if (Math.abs(padIn().x) > .25) return null; // walking her: the camera is hers
  const tx = h.camX(), m = 46; let want = tx - VIEWW * .5;
  const lo = Math.max(tx - VIEWW + m, v.x - VIEWW + m), hi = Math.min(tx - m, v.x - m); // keep vi in the frame too, if she fits
  if (lo <= hi) want = clamp(want, lo, hi);
  return want;
}
function drawBod(b) {
  const c = ctx, p = bodPos(b), x = p[0], y = p[1], w = wq(b), s = b.sq && RT - b.sq < .22 ? Math.sin((RT - b.sq) / .22 * Math.PI) * .22 : 0, wetk = sget(b, 'wet');
  c.save(); c.translate(x, y);
  if (b.kind === 'can') { c.translate(0, -6); c.rotate(b.rot + w * .3); c.scale(1 + s, 1 - s); Pen.begin(b.seed, .3).rect(-4, -6, 8, 12).circ(0, -6, 4, 1.4); Pen.draw(1, INK, 1.3); Pen.begin(b.seed + 1, .2).line(-4, -1, 4, -1, 0).line(-4, 1.5, 4, 1.5, 0); Pen.draw(1, RED, 1.1); }
  else if (b.kind === 'word') { c.rotate(b.rot + w * .2); c.scale(1 + s, 1 - s); Hand.write(c, b.word, -b.w / 2, -2, b.sz, null, { seed: b.seed, col: INK }); if (b.heavy) Hand.write(c, b.word, -b.w / 2 + .8, -2.5, b.sz, null, { seed: b.seed + 1, col: INK, alpha: .55 }); if (b.word === 'sock') { const q = (RT * 1.3 + b.seed) % 1; fillCirc(-3 + (b.seed % 7), 2 + q * 12, 1.3, ACC.cyan, 1 - q); } }
  else if (b.kind === 'blob') fillCirc(0, -2, 2.4, INK);
  else if (b.kind === 'letter') { c.rotate(b.hy > 0 && !b.by ? Math.sin(RT * 5 + b.seed) * .5 : .2); Pen.begin(b.seed, .2).rect(-6, -8, 12, 8).poly([-6, -8, 0, -3.5, 6, -8]); Pen.draw(1, INK, 1.1); }
  else if (b.kind === 'comb') { c.rotate(b.by ? -.6 : 0); Pen.begin(b.seed, .2).line(-5, -2, 5, -2, 0); for (let i = -4; i <= 4; i += 2) Pen.line(i, -2, i, 0, 0); Pen.draw(1, INK, 1.1); }
  else if (b.kind === 'phone') { Pen.begin(b.seed, .2).rect(-3, -8, 6, 8); Pen.draw(1, INK, 1.2); fillPoly([-2, -7, 2, -7, 2, -3, -2, -3], ACC.cyan, .6); }
  else if (b.kind === 'laundry') drawCloth(b, b.line || b.by ? 0 : 1);
  c.restore();
  if (wetk && !b.line) { const q = (RT * 1.4 + b.seed) % 1; fillCirc(x + (b.seed % 5) - 2, y + 2 + q * 6, 1.2, ACC.cyan, .8 * (1 - q)); }
}
// mrs. kowalski's laundry: a sheet, her bloomers, one sock. hanging, it's pegged to the line; on the ground it's a heap.
function drawCloth(b, heap) {
  const k = b.cloth, col = k === 'bloomers' ? ACC.pink : k === 'sock' ? ACC.lav : INK, sw = heap ? 0 : Math.sin(RT * 1.6 + b.seed) * 2;
  if (heap) { Pen.begin(b.seed, .6).scribble(0, -3, k === 'sheet' ? 10 : 6, 9); Pen.draw(1, col, 1.3); return; }
  if (b.by) { const f = b.by.f || 1, L = k === 'sheet' ? 22 : 12, w = Math.sin(RT * 14) * 2, P = [0, -3, -f * L * .5, 2 + w, -f * L, 9 - w, -f * L * .8, 13, -f * L * .3, 8 + w, 0, 4]; fillPoly(P, SOLID); colorIn(P, col, .45, b.seed + 3, 2.4); Pen.begin(b.seed, .5).poly(P, true); Pen.draw(1, col, 1.4); return; } // trailing from her mouth
  const h = b.h, w = b.w;
  let P;
  if (k === 'sheet') P = [-w / 2, -h, w / 2, -h, w / 2 + sw, -h * .3, w / 2 - 3 + sw, 0, w / 6 + sw, -3, -w / 6 + sw, 0, -w / 2 + sw, -4];
  else if (k === 'bloomers') P = [-w / 2, -h, w / 2, -h, w / 2 + sw, -2, 2 + sw, -2, 0 + sw, -h * .45, -2 + sw, -2, -w / 2 + sw, -2];
  else P = [-3, -h, 3, -h, 3 + sw, -5, 8 + sw, -3, 8 + sw, 0, -3 + sw, 0];
  fillPoly(P, SOLID); colorIn(P, col, k === 'sheet' ? .3 : .45, b.seed + 3, 2.6);
  Pen.begin(b.seed, .4).poly(P, true); Pen.draw(1, col, 1.3);
  if (k === 'sheet') { Pen.begin(b.seed + 1, .3); for (let i = 1; i < 3; i++) Pen.line(-w / 2 + i * w / 3 + sw * .5, -h + 3, -w / 2 + i * w / 3 + sw, -6, 0); Pen.draw(1, DIM, 1, .6); }
  Pen.begin(b.seed + 2, .2).line(-w / 2 + 3, -h - 3, -w / 2 + 3, -h + 3, 0).line(w / 2 - 3, -h - 3, w / 2 - 3, -h + 3, 0); Pen.draw(1, INK, 1.3); // clothespins
  if (sget(b, 'wet')) { const q = (RT * 1.4 + b.seed) % 1; fillCirc(sw, 2 + q * 10, 1.2, ACC.cyan, .8 * (1 - q)); }
}
function drawToybox() {
  if (!NB) return; const c = ctx; boil('fx'); c.lineCap = 'round';
  marks = marks.filter(m => RT - m.t0 < (m.kind === 'splat' ? 9 : .6));
  for (const m of marks) {
    const k = RT - m.t0;
    if (m.kind === 'splat') { const al = clamp((9 - k) / 2, 0, 1) * .85, col = m.col || INK; c.save(); c.translate(m.x, GROUND + 1); c.scale(1, .32); fillCirc(0, 0, 5.5, col, al); fillCirc(4, 2, 2.5, col, al); fillCirc(-5, -1, 2, col, al); c.restore(); }
    else if (m.kind === 'crown') { const q = k / .6; c.strokeStyle = ACC.cyan; c.lineWidth = 1.6; c.globalAlpha = 1 - q; c.beginPath(); for (let i = 0; i < 7; i++) { const g = Math.PI + (i + .5) / 7 * Math.PI, r = 10 + q * 30; c.moveTo(m.x + Math.cos(g) * r * .6, GROUND + 4 + Math.sin(g) * r * .3); c.lineTo(m.x + Math.cos(g) * r, GROUND + 4 + Math.sin(g) * r); } c.stroke(); c.globalAlpha = 1; }
    else if (m.kind === 'smack') { const q = k / .6; c.strokeStyle = ACC.yel; c.lineWidth = 1.8; c.globalAlpha = 1 - q; c.beginPath(); for (let i = 0; i < 8; i++) { const g = i / 8 * TAU, r0 = 6 + q * 6, r1 = 12 + q * 10; c.moveTo(m.x + Math.cos(g) * r0, m.y + Math.sin(g) * r0); c.lineTo(m.x + Math.cos(g) * r1, m.y + Math.sin(g) * r1); } c.stroke(); c.globalAlpha = 1; }
  }
  // the puddle: rings while you're in it, glassy while you hold it still
  const pc = (PUD[0] + PUD[1]) / 2;
  if (NB.in === PUDH) { const k = ((RT - (PUDH.rip || 0)) % 1.4) / 1.4; c.strokeStyle = ACC.cyan; c.lineWidth = 1.1; c.globalAlpha = (1 - k) * .7; c.beginPath(); c.ellipse(pc, GROUND + 7, 6 + k * 24, 1.5 + k * 5, 0, 0, TAU); c.stroke(); c.globalAlpha = 1; }
  if (puddleFlat()) { c.strokeStyle = '#f8f6ff'; c.globalAlpha = .65 + .25 * Math.sin(RT * 6); c.lineWidth = 1.3; c.beginPath(); c.moveTo(pc - 20, GROUND + 6); c.lineTo(pc - 6, GROUND + 6); c.moveTo(pc + 2, GROUND + 8); c.lineTo(pc + 18, GROUND + 8); c.stroke(); c.globalAlpha = 1; }
  // birds off the wire
  for (const b of S.bird) {
    if (b.mode === 'wire' || b.mode === 'gone' || b.erasedT != null || b.x < cam - 20 || b.x > cam + VIEWW + 20) continue;
    const fl = b.mode === 'perch' ? 1 : Math.sin(b.ph) * 5.5, y = b.y + wq(b) * 3, x = b.x, sz = b.mode === 'perch' ? 6 : 7.5;
    Pen.begin(4010 + b.i, .3).poly([x - sz, y - fl, x, y + 2, x + sz, y - fl]); Pen.draw(1, sget(b, 'smitten') ? ACC.pink : INK, 1.6);
    if (S.birdCool && b.i === 1) drawShades(b);
  }
  // brad's fly
  const br = A.brad; if (br && out(br)) { const fx = FLY.x, fy = FLY.y; fillCirc(fx, fy, 1.5, INK, .85); Pen.begin(97, .2).circ(fx - 1, fy - 2, 1.6, 1, Math.PI, TAU).circ(fx + 1.5, fy - 2, 1.6, 1, Math.PI, TAU); Pen.draw(1, INK, .8, .5); }
  // the board, loose
  if (BOARD && BOARD.free && BOARD.erasedT == null) { const x = BOARD.x, y = GROUND - BOARD.hy; Pen.begin(5001, .5).line(x - 18, y + 2, x + 18, y + 2, 0).circ(x - 12, y + 6, 3).circ(x + 12, y + 6, 3); Pen.draw(1, INK, 1.6); }
  // bodies (laundry on the line is drawn behind the fence, in drawBack)
  for (const b of bods) { if (b.line || b.pocket || b.erasedT != null || b.x < cam - 40 || b.x > cam + VIEWW + 40) continue; if (b.kind === 'phone' && b.by === A.jess) continue; drawBod(b); }
  // wet things drip
  for (const k in A) { const a = A[k]; if (!sget(a, 'wet') || !out(a)) continue; const t = RT - (a.wetT || RT), al = t < 5 ? 1 - t / 7 : .3, h = charH(a), n = t < 5 ? 4 : 1; for (let i = 0; i < n; i++) { const q = (t * 1.6 + i * .27) % 1; fillCirc(a.x - 9 + i * 6 + (n === 1 ? 6 : 0), a.y - (a.hy || 0) - h * .75 + q * h * .7, 1.6, ACC.cyan, al * (1 - q)); } }
  // and the glitter on whatever nobody is
  if (NB.in && NB.in.space !== 'page' && NB.in.alive()) { const e = NB.in.ell(); sparkleRing(e[0], e[1], e[2] + 2, e[3] + 2, 1 / Z, 3, 1); }
}
function drawShades(b) { const P = S.birdCool, ox = b.x - 478, oy = b.y - 330; boil('char'); polyPts(P, ox, oy, 4015, .4, INK, 2); }
// when vi's off the edge of the page, a little pencil arrow points to her. tap it to go back.
function drawArrow() {
  NB.arrow = null; const v = vi(); if (!v || state !== 'play') return; const sx = pgX(v.x); if (sx > -4 && sx < PW + 4) return;
  const dir = sx < 0 ? -1 : 1, x = dir < 0 ? 30 : PW - 30, y = GY - 70 + Math.sin(RT * 2.6) * 3, n = Math.sin(RT * 4) * 3 * dir;
  boil('text'); Pen.begin(6300 + dir, .6).line(x - 14 * dir + n, y, x + 14 * dir + n, y, 0).line(x + 14 * dir + n, y, x + 4 * dir + n, y - 9, 0).line(x + 14 * dir + n, y, x + 4 * dir + n, y + 9, 0); Pen.draw(1, '#b8b3c8', 2.6, .9);
  fillCirc(x - 18 * dir + n, y, 2.6, ACC.pink, .9);
  NB.arrow = { x, y };
}
function drawInvite() {
  const w = S.lw && S.lw.alone; if (!w || !w.invite || w.touched || !w.hop.alive()) return;
  const k = RT - w.invite, e = w.hop.ell(), al = clamp((k - .6) / 1, 0, 1) * (.55 + .3 * Math.sin(k * 2.6)), n = 22, rx = e[2] + 12, ry = e[3] + 9;
  boil('fx'); Pen.begin(6200, .4); for (let i = 0; i < n; i++) { if (i % 2) continue; const a0 = i / n * TAU + k * .3, a1 = (i + 1) / n * TAU + k * .3; Pen.line(e[0] + Math.cos(a0) * rx, e[1] + Math.sin(a0) * ry, e[0] + Math.cos(a1) * rx, e[1] + Math.sin(a1) * ry, 0); }
  Pen.draw(1, ACC.pink, 1.8, Math.max(.5, al));
  const c = ctx; c.lineCap = 'round'; c.lineWidth = 1.3; for (let i = 0; i < 3; i++) { const q = Math.max(0, Math.sin(k * 2.1 + i * 2.1)), g = i * 2.3 + k * .4, x = e[0] + Math.cos(g) * (rx + 4), y = e[1] + Math.sin(g) * (ry + 3), s = 1 + q * 3.5; c.globalAlpha = q * clamp(k - .6, 0, 1); c.strokeStyle = GLIT[i * 3]; c.beginPath(); c.moveTo(x - s, y); c.lineTo(x + s, y); c.moveTo(x, y - s); c.lineTo(x, y + s); c.stroke(); }
  c.globalAlpha = 1;
}
// being jess's phone: its little screen, close up, readable
function drawPhoneScreen() {
  if (!NB.in || NB.in.id !== 'phone' || !NB.in.alive()) return;
  const e = NB.in.ell(), px = clamp(pgX(e[0]), 70, PW - 70), py = clamp(pgY(e[1]) - 92, 120, GY - 120), w = 128, h = 66, c = ctx;
  boil('fx'); fillPoly([px - w / 2, py - h / 2, px + w / 2, py - h / 2, px + w / 2, py + h / 2, px - w / 2, py + h / 2], SOLID, .96);
  Pen.begin(4120, .5).rect(px - w / 2, py - h / 2, w, h).line(px - 8, py + h / 2 + 2, pgX(e[0]), pgY(e[1]) - 8, 0); Pen.draw(1, ACC.cyan, 1.6);
  const k = RT - (S.phoneSeen || RT);
  Hand.write(c, '1 new message', px - w / 2 + 8, py - h / 2 + 15, 13, null, { col: DIM, seed: 4121 });
  Hand.write(c, 'mom:', px - w / 2 + 8, py - 2, 17, Math.floor(k * 30), { col: ACC.cyan, seed: 4122 });
  Hand.write(c, 'did you tell her yet?', px - w / 2 + 8, py + 20, 17, Math.floor(k * 30 - 4), { col: INK, seed: 4123 });
}
function drawNobodyPage() {
  if (!NB || state !== 'play') return;
  drawInvite();
  if (NB.in && NB.in.space === 'page' && NB.in.alive()) { const e = NB.in.ell(); sparkleRing(e[0], e[1], e[2] + 2, e[3] + 2, 1, 7, 1); }
  drawPhoneScreen(); drawTrail(); drawArrow();
}
// a tap: pick a choice, follow the arrow, hop into something, poke a person, or at least make the scenery wobble
function sceneryTap(x, y, sp) {
  let hit = null; for (const it of items) if (it.born != null && x > it.x0 && x < it.x1 && y > 300 && y < GROUND + 10) hit = it;
  if (hit) { hit.wobT = RT; if (Snd.a && Snd.on) { Snd.tone(190 + Math.random() * 90, .1, 'triangle', .05, 120); Snd.noise(.05, .04, 1100, 1.5); } }
  else if (Snd.a && Snd.on) Snd.pluck(1760 + Math.floor(Math.random() * 3) * 330, Snd.a.currentTime, .03, .8);
  puff(sp.x, sp.y, hit ? 5 : 8);
}
function tapAt(x, y, sp) {
  for (const p of phrases) if (!p.done && RT >= p.t0 && sp.x > p.x - 10 && sp.x < p.x + p.w + 10 && sp.y > p.y - 26 && sp.y < p.y + 10) { p.pick(); return true; }
  if (NB.arrow && Math.abs(sp.x - NB.arrow.x) < 34 && Math.abs(sp.y - NB.arrow.y) < 34) { hopTo(HP, { from: { x: NB.arrow.x, y: NB.arrow.y } }); return true; }
  // v14: the bus has no clock. tap its sign and it comes.
  if (S.stopT && !S.bus && !S.done && Math.abs(x - SIGN) < 30 && y > 338 && y < 386) { S.busCall = RT; puff(sp.x, sp.y, 10); if (Snd.a && Snd.on) { Snd.tone(660, .12, 'triangle', .05); Snd.tone(880, .16, 'triangle', .05, 0, Snd.a.currentTime + .13); } quip('okay. bus. any time now.'); return true; }
  { const vd = vi(); if (vd && vd.duck && (!NB.in || NB.in === HP)) { const r = personRect(vd); if (x > r[0] - 6 && x < r[0] + r[2] + 6 && y > r[1] - 16 && y < r[1] + r[3]) { vd.duck = false; note(vd, '(fine. standing.)', { dur: 1.6 }); return true; } } } // v22: a tap on her while she's ducking stands her up, even on the headphones
  if (S.sitReady && !S.curb && x > BENCH[0] - 12 && x < BENCH[1] + 12 && y > 432 && y < GROUND + 8) { const tv = vi(); if (tv && !tv.lock) { tv.duck = false; tv.runTo = false; S.sitAsk = BENCH[0] + 12; tv.tapX = S.sitAsk; puff(sp.x, sp.y, 6); if (Snd.a && Snd.on) Snd.pluck(659, Snd.a.currentTime, .05, 1.4); return true; } } // v24: the sit spot
  const h = hopAt(sp);
  if (h) { if (h === NB.in) { h.wig = RT; if (h.tap) h.tap(); } else hopTo(h); return true; }
  for (const k in A) {
    const a = A[k]; if (!out(a)) continue; const r = personRect(a);
    if (x > r[0] && x < r[0] + r[2] && y > r[1] && y < r[1] + r[3]) { if (a === vi()) { if (NB.in && NB.in !== HP) hopTo(HP); else { if (a.sit) STORY.standUp(); a.duck = !a.duck; if (!a.duck) note(a, '(fine. standing.)', { dur: 1.6 }); } return true; } /* v22: tap her: she ducks. again: she stands */ a.hop = 5; STORY.onTap(a); if (Snd.a && Snd.on) Snd.tone(520, .06, 'triangle', .03, 700); return true; }
  }
  if (NB.in && NB.in.tapElse && NB.in.alive()) { NB.in.tapElse(x, y); return true; }
  // v14: point to walk. a tap on the pavement and she strolls there.
  const tv = vi(); if (tv && y > GROUND - 3 && !tv.lock && tv.goalX == null) { if (tv.sit) STORY.standUp(); const dbl = RT - (S.gTapT || -9) < .4 && Math.abs(x - (S.gTapX || -999)) < 80; S.gTapT = RT; S.gTapX = x; tv.duck = false; tv.runTo = dbl; tv.tapX = STORY.clampGo(clamp(x, 40, WORLD - 50)); /* v22: double tap: she runs */ S.tapUsed = (S.tapUsed || 0) + 1; puff(sp.x, sp.y, 4); if (Snd.a && Snd.on) Snd.noise(.04, .03, 2600, 2); return true; }
  sceneryTap(x, y, sp); return true;
}


