'use strict';
// recorded voices. a clip is vo/<key>.mp3, where key = voKey(who + ':' + the words). VO_DUR (vo-durations.js) holds each clip's length.
// with a clip, the writing keeps time with the voice. with no clip (or sound off) everything falls back to reading speed, as before.
// who: 'narr' birdie to us, 'vi' birdie out loud, 'hand' grown-up birdie, then tater, gus, penny, tg, d1, d2.
const RV = { raw: {}, ch: {}, an: {}, n: 0, decoded: false };
// how loud a voice channel is right now, 0..1. null when nothing is playing on it
function rvLevel(ch) { const A = RV.an[ch]; if (!A || RV.ch[ch] !== A.src) return null; A.an.getByteTimeDomainData(A.buf); let m = 0; for (let i = 0; i < A.buf.length; i += 4) { const v = (A.buf[i] - 128) / 128; m += v * v; } return Math.min(1, Math.sqrt(m / (A.buf.length / 4)) * 4.6); }
// a single-file build can carry the clips inside the page as RV_INLINE = { key: base64 }
if (typeof RV_INLINE !== 'undefined') { for (const k in RV_INLINE) { const b = atob(RV_INLINE[k]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); RV.raw[k] = u.buffer; } }
else if (typeof fetch !== 'undefined') for (const k in VO_DUR) fetch('vo/' + k + '.mp3').then(r => r.ok ? r.arrayBuffer() : null).then(b => { if (!b) return; RV.raw[k] = b; if (RV.decoded) rvDecode(k); }).catch(() => { });
function rvDecode(k) { const b = RV.raw[k]; if (!b || !Snd.a) return; delete RV.raw[k]; try { Snd.a.decodeAudioData(b, buf => { VOICE.buf[k] = buf; }, () => { }); } catch (e) { } }
function rvWake() { if (RV.decoded || !Snd.a) return; RV.decoded = true; for (const k of Object.keys(RV.raw)) rvDecode(k); }
const rvLen = (who, text) => { const b = Snd.on && Snd.a && SPEED === 1 && VOICE.buf[voKey(who + ':' + text)]; return b ? b.duration : 0; };
function rvStop(ch) { const s = RV.ch[ch]; if (s) { try { s.stop(); } catch (e) { } } }
function rvStopAll() { for (const ch in RV.ch) rvStop(ch); }
function rvPlay(who, text, ch, delay) {
  const buf = VOICE.buf[voKey(who + ':' + text)]; if (!buf || !Snd.on || !Snd.a || SPEED !== 1) return 0; rvStop(ch);
  const src = Snd.a.createBufferSource(), g = Snd.a.createGain(); src.buffer = buf; g.gain.value = who === 'hand' ? .9 : 1; src.connect(g); g.connect(Snd.m); src.start(Snd.a.currentTime + Math.max(0, delay || 0));
  try { const an = Snd.a.createAnalyser(); an.fftSize = 512; g.connect(an); RV.an[ch] = { an, buf: new Uint8Array(512), src, t0: Snd.a.currentTime + Math.max(0, delay || 0) }; } catch (e) { }
  if (!RV.n++) { RV.duck = Music.duck; Music.duck = Math.min(Music.duck, .35); } RV.ch[ch] = src;
  src.onended = () => { if (RV.ch[ch] === src) RV.ch[ch] = null; if (!--RV.n) Music.duck = Math.max(Music.duck, Math.min(RV.duck, Music.duck < .3 ? Music.duck : 1)); };
  return buf.duration;
}
{ // the three ways of talking, now with sound
  const narr0 = narr, hand0 = hand, say0 = say, wake0 = Snd.wake.bind(Snd); Snd.wake = () => { wake0(); rvWake(); };
  narr = function (text, o) { const d = rvLen('narr', text); if (!d) return narr0(text, o); const r = addRow(text, Object.assign({ dur: d * .93 }, o || {})); rvPlay('narr', text, 'birdie', r.t0 - RT); const t1 = r.t0 + d + (o && o.gap != null ? o.gap : .35); return () => RT >= t1; };
  hand = function (text, o) { const d = rvLen('hand', text); if (!d) return hand0(text, o); const r = addRow(text, Object.assign({ kind: 'pencil', dur: d * .93 }, o || {})); G.lastPen = r; rvPlay('hand', text, 'hand', r.t0 - RT); const t1 = r.t0 + d + (o && o.gap != null ? o.gap : .3); return () => RT >= t1; };
  say = function (a, text, o) {
    const who = a.id || 'x', d = rvLen(who, text); if (!d) return say0(a, text, o);
    a.talkT = RT; a.talkDur = d; if (a.x != null && a.ph != null) kick(a, .08);
    G.said = G.said.filter(s => s.a !== a); G.said.push(Object.assign({ a, text, t0: RT, dur: d + .5 }, o || {})); rvPlay(who, text, who === 'vi' ? 'birdie' : who);
    const t1 = RT + d + .25; return () => RT >= t1;
  };
  // tater's endless goodbye to the gnome: each new line of it is spoken as it appears. rub the words out and she stops
  const speech0 = drawSpeech; drawSpeech = function () { const S = G.S; if (S.speech && er('words') < 1) { const n = Math.min(SPEECH.length, Math.floor((RT - S.speech) / 2.1) + 1); if (S.spN !== n) { S.spN = n; rvPlay('tater', SPEECH[n - 1], 'tater'); } } else if (S.spN) { S.spN = 0; if (!G.said.some(s => s.a === G.tater)) rvStop('tater'); } speech0(); };
}
