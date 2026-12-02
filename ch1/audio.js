'use strict';
// the score, the town's breathing, and the sounds of things. all made here, nothing loaded.
// music is a small fingerpicked guitar with a soft pad under it. one cue per mood; cues crossfade.

const Score = {
  g: null, muff: null, cue: null, next: 0, step: 0, iv: 0, duck: 1, fadeT: 0, vol: .9,
  CUES: {
    night: { bpm: 54, ch: [[40, 52, 55, 59, 62, 66], [36, 48, 52, 55, 59, 64], [43, 55, 59, 62, 66, 69], [38, 50, 54, 57, 62, 64]], pat: [0, 2, 3, 4, 5, 4, 3, 2], rest: [1, 5, 7], pad: .5, pl: .07 },
    morning: { bpm: 76, ch: [[43, 55, 59, 62, 67, 71], [42, 54, 57, 62, 66, 69], [40, 52, 55, 59, 62, 67], [36, 52, 55, 60, 62, 67]], pat: [0, 3, 4, 5, 2, 4, 3, 5], rest: [], pad: .25, pl: .075 },
    walk: { bpm: 92, ch: [[43, 55, 59, 62, 67, 71], [42, 54, 57, 62, 66, 69], [40, 52, 55, 59, 62, 67], [36, 52, 55, 60, 62, 67]], pat: [0, 3, 4, 5, 2, 4, 3, 5], rest: [], pad: .2, pl: .08, shaker: 1 },
    town: { bpm: 80, ch: [[36, 48, 55, 60, 64, 67], [43, 55, 59, 62, 67, 71], [45, 57, 60, 64, 67, 69], [41, 53, 57, 60, 65, 69]], pat: [0, 2, 3, 4, 5, 4, 3, 2], rest: [7], pad: .25, pl: .07 },
    sad: { bpm: 60, ch: [[45, 57, 60, 64, 69], [41, 53, 57, 60, 65], [36, 48, 55, 60, 64], [43, 55, 59, 62, 67]], pat: [0, 2, 3, 4, 3, 2], rest: [1, 3, 5], pad: .45, pl: .065 },
    golden: { bpm: 66, ch: [[41, 53, 57, 64, 69, 72], [40, 52, 55, 62, 67, 71], [38, 50, 53, 60, 65, 69], [36, 48, 52, 59, 64, 67]], pat: [0, 3, 4, 5, 4, 3, 2, 3], rest: [6], pad: .4, pl: .07 },
    tension: { bpm: 70, ch: [[38, 50, 57, 62, 65], [34, 46, 53, 58, 62], [43, 55, 58, 62, 67], [45, 57, 61, 64, 69]], pat: [0, 2, 1, 3, 2, 4, 3, 2], rest: [], pad: .5, pl: .06, mute: 1 },
    end: { bpm: 58, ch: [[36, 48, 55, 59, 64, 67], [35, 47, 55, 59, 62, 67], [45, 57, 60, 64, 67, 71], [41, 53, 57, 60, 64, 69]], pat: [0, 2, 3, 4, 5, 4, 3, 2], rest: [1, 7], pad: .45, pl: .07, glock: 1 },
    none: null
  },
  init() {
    const a = Snd.a; if (!a || this.g) return;
    this.g = a.createGain(); this.g.gain.value = 0; this.g.connect(Snd.m);
    // everything goes through one lowpass: when vi holds her breath, the world goes under water
    try { Snd.m.disconnect(); } catch (e) { }
    this.muff = a.createBiquadFilter(); this.muff.type = 'lowpass'; this.muff.frequency.value = 18000; this.muff.Q.value = .7; Snd.m.connect(this.muff); this.muff.connect(a.destination);
    this.padBus = a.createBiquadFilter(); this.padBus.type = 'lowpass'; this.padBus.frequency.value = 900; this.padBus.connect(this.g);
    if (!this.iv) this.iv = setInterval(() => this.tick(), 50);
  },
  play(name) {
    if (this.want === name) return; this.want = name; const a = Snd.a; if (!a || !this.g) { this.cue = name; return; }
    const t = a.currentTime; this.g.gain.cancelScheduledValues(t); this.g.gain.setTargetAtTime(0, t, .35);
    clearTimeout(this.swap); this.swap = setTimeout(() => { this.cue = name; this.step = 0; this.next = 0; if (this.CUES[name]) this.g.gain.setTargetAtTime(this.vol, Snd.a.currentTime, .6); }, 900);
  },
  under(on) { if (!this.muff) return; const t = Snd.a.currentTime; this.muff.frequency.cancelScheduledValues(t); this.muff.frequency.setTargetAtTime(on ? 420 : 18000, t, on ? .12 : .25); },
  hz: m => 440 * Math.pow(2, (m - 69) / 12),
  pluck(freq, t, vol, dur, dest) {
    const a = Snd.a; const key = Math.round(freq * 4) + (dur > 2 ? 'L' : ''); let buf = Snd.ks.get(key);
    if (!buf) {
      const sr = a.sampleRate, len = Math.floor(sr * (dur || 1.9)), N = Math.max(2, Math.round(sr / freq)); buf = a.createBuffer(1, len, sr); const d = buf.getChannelData(0), ring = new Float32Array(N);
      for (let i = 0; i < N; i++) ring[i] = Math.random() * 2 - 1;
      let idx = 0; for (let i = 0; i < len; i++) { const nx = idx + 1 === N ? 0 : idx + 1, v = ring[idx]; d[i] = v; ring[idx] = .4985 * (v + ring[nx]); idx = nx; }
      Snd.ks.set(key, buf);
    }
    const s = a.createBufferSource(), g = a.createGain(), f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2600; s.buffer = buf; g.gain.value = vol; s.connect(f); f.connect(g); g.connect(dest || this.g); s.start(t);
    return g;
  },
  pad(notes, t, dur, vol) {
    const a = Snd.a; for (const m of notes) for (const det of [-6, 6]) {
      const o = a.createOscillator(), g = a.createGain(); o.type = 'sawtooth'; o.frequency.value = this.hz(m); o.detune.value = det;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * .35); g.gain.linearRampToValueAtTime(vol * .8, t + dur * .8); g.gain.linearRampToValueAtTime(0, t + dur + .8);
      o.connect(g); g.connect(this.padBus); o.start(t); o.stop(t + dur + 1);
    }
  },
  tick() {
    const a = Snd.a; if (!a || !this.g || !Snd.on || a.state !== 'running') return; const C = this.CUES[this.cue]; if (!C) return;
    const sp = 60 / C.bpm / 2; if (this.next < a.currentTime) this.next = a.currentTime + .05;
    while (this.next < a.currentTime + .25) { this.note(C, this.step, this.next, sp); this.next += sp; this.step++; }
  },
  note(C, s, t, sp) {
    const ch = C.ch[Math.floor(s / 8) % C.ch.length], i = s % 8, v = C.pl * this.duck;
    if (i === 0) { this.pluck(this.hz(ch[0]), t, v * 1.2, 2.6); if (C.pad) this.pad(ch.slice(1, 4).map(m => m + 12), t, sp * 8, .012 * C.pad); }
    if (C.shaker && i % 2 === 1) Snd.noise(.05, .012 * this.duck, 7000, 1, t, 'highpass');
    if (C.rest.includes(i)) return;
    const n = ch[1 + (C.pat[i] % (ch.length - 1))];
    const gn = this.pluck(this.hz(n), t + Math.random() * .012, v * (i % 2 ? .6 : .85), C.mute ? .6 : 1.9);
    if (C.mute) gn.gain.setTargetAtTime(0, t + .18, .06);
    if (C.glock && i === 4 && Math.floor(s / 8) % 2 === 1) this.bell(this.hz(ch[ch.length - 1] + 12), t, .018 * this.duck);
  },
  bell(f, t, vol) { const a = Snd.a; for (const [m, k] of [[1, 1], [2.76, .4], [5.4, .15]]) { const o = a.createOscillator(), g = a.createGain(); o.type = 'sine'; o.frequency.value = f * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * k, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + 2.2 / m); o.connect(g); g.connect(this.g); o.start(t); o.stop(t + 2.5); } }
};

// the town breathing: birds in the morning, water and gulls on the boardwalk, crickets at night
const Amb = {
  kind: null, iv: 0, set(k) { this.kind = k; if (!this.iv) this.iv = setInterval(() => this.tick(), 250); },
  tick() {
    const a = Snd.a; if (!a || !Snd.on || a.state !== 'running' || state !== 'play' || !G) return; const t = a.currentTime, k = this.kind, h = G.holding ? .2 : 1;
    if (k === 'birds' && Math.random() < .22) { const f = 2600 + Math.random() * 1600, n = 1 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) Snd.tone(f + Math.random() * 300, .07, 'sine', .012 * h, f * (1.2 + Math.random() * .3), t + i * .11); }
    if ((k === 'lake' || k === 'birds' && G.vi.x > X.board - 300) && Math.random() < .3) Snd.noise(.9 + Math.random(), .02 * h, 300 + Math.random() * 200, .6, t, 'lowpass');
    if (k === 'lake' && Math.random() < .04) { const o = a.createOscillator(), g = a.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(1400, t); o.frequency.exponentialRampToValueAtTime(900, t + .35); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.008 * h, t + .05); g.gain.exponentialRampToValueAtTime(.0001, t + .4); const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1500; o.connect(f); f.connect(g); g.connect(Snd.m); o.start(t); o.stop(t + .5); }
    if (k === 'night' && Math.random() < .55) { const f = 4200 + Math.random() * 400; for (let i = 0; i < 3; i++) Snd.tone(f, .03, 'sine', .006 * h, 0, t + i * .06); }
    if (k === 'room' && Math.random() < .05) Snd.noise(2, .008, 200, .5, t, 'lowpass');
    if (k === 'town' && Math.random() < .08) Snd.noise(1.4, .01 * h, 220, .4, t, 'lowpass');
  }
};

// extra sounds for this chapter
const SFX = {
  flap() { const t = Snd.a.currentTime; for (let i = 0; i < 5; i++) Snd.noise(.05, .02, 900 + Math.random() * 600, 1.5, t + i * .07); },
  pebble() { Snd.tone(2200, .06, 'sine', .05, 1800); },
  tink() { Snd.tone(3100, .2, 'sine', .05); Snd.tone(4650, .15, 'sine', .02); },
  thump() { Snd.tone(70, .18, 'sine', .14, 45); Snd.noise(.08, .05, 300, 1); },
  crash() { const t = Snd.a.currentTime; Snd.noise(.4, .08, 1600, .6); Snd.tone(90, .25, 'sine', .1, 50); for (let i = 0; i < 4; i++) Snd.tone(1800 + Math.random() * 2000, .1, 'triangle', .015, 0, t + .05 + i * .06); },
  door() { Snd.noise(.25, .1, 500, .8); Snd.tone(110, .2, 'sine', .08, 70); },
  chime() { const t = Snd.a.currentTime; for (let i = 0; i < 5; i++) Snd.tone(2400 + Math.random() * 1800, .6, 'sine', .01, 0, t + i * .09 + Math.random() * .05); },
  car() { Snd.noise(2.4, .07, 160, .6, 0, 'lowpass'); Snd.tone(62, 2.2, 'sawtooth', .014, 50); },
  cardoor() { Snd.noise(.12, .12, 700, 1); Snd.tone(90, .15, 'sine', .1, 60); },
  inhale() { const a = Snd.a, t = a.currentTime, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = Snd.nb; f.type = 'bandpass'; f.frequency.setValueAtTime(600, t); f.frequency.linearRampToValueAtTime(1800, t + .35); f.Q.value = .8; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.09, t + .25); g.gain.exponentialRampToValueAtTime(.0001, t + .45); s.connect(f); f.connect(g); g.connect(Snd.a.destination); s.start(t); s.stop(t + .5);
    // the world draining: a long low fall
    const o = a.createOscillator(), og = a.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(55, t + 1.2); og.gain.setValueAtTime(.0001, t); og.gain.exponentialRampToValueAtTime(.07, t + .3); og.gain.exponentialRampToValueAtTime(.0001, t + 1.4); o.connect(og); og.connect(a.destination); o.start(t); o.stop(t + 1.5); },
  gasp() { const a = Snd.a, t = a.currentTime; const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = Snd.nb; f.type = 'bandpass'; f.frequency.setValueAtTime(2200, t); f.frequency.linearRampToValueAtTime(900, t + .5); f.Q.value = .7; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.13, t + .06); g.gain.exponentialRampToValueAtTime(.0001, t + .6); s.connect(f); f.connect(g); g.connect(a.destination); s.start(t); s.stop(t + .7); },
  beat(k) { const a = Snd.a, t = a.currentTime; for (const [d, v] of [[0, 1], [.16, .6]]) { const o = a.createOscillator(), g = a.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(62, t + d); o.frequency.exponentialRampToValueAtTime(38, t + d + .15); g.gain.setValueAtTime(.0001, t + d); g.gain.exponentialRampToValueAtTime(.22 * v * k, t + d + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d + .2); o.connect(g); g.connect(a.destination); o.start(t + d); o.stop(t + d + .25); } },
  // under the breath: a held glassy chord, so the past sounds like somewhere
  glassOn() { const a = Snd.a; if (this.glass) return; const t = a.currentTime, g = a.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.022, t + .8); g.connect(a.destination); const os = [];
    for (const m of [76, 83, 88, 91]) for (const d of [-4, 4]) { const o = a.createOscillator(); o.type = 'sine'; o.frequency.value = Score.hz(m); o.detune.value = d; const lfo = a.createOscillator(), lg = a.createGain(); lfo.frequency.value = .3 + Math.random() * .4; lg.gain.value = 6; lfo.connect(lg); lg.connect(o.detune); o.connect(g); o.start(t); lfo.start(t); os.push(o, lfo); }
    this.glass = { g, os }; },
  glassOff() { const gl = this.glass; if (!gl) return; this.glass = null; const t = Snd.a.currentTime; gl.g.gain.cancelScheduledValues(t); gl.g.gain.setTargetAtTime(0, t, .15); setTimeout(() => gl.os.forEach(o => { try { o.stop(); } catch (e) { } }), 1200); },
  found() { const t = Snd.a.currentTime; [76, 79, 83, 88].forEach((m, i) => Score.bell(Score.hz(m), t + i * .07, .03)); },
  siren() { const a = Snd.a, t = a.currentTime, o = a.createOscillator(), g = a.createGain(), f = a.createBiquadFilter(); o.type = 'triangle'; o.frequency.setValueAtTime(600, t); for (let i = 0; i < 6; i++) { o.frequency.linearRampToValueAtTime(900, t + i * 1.2 + .6); o.frequency.linearRampToValueAtTime(600, t + i * 1.2 + 1.2); } f.type = 'lowpass'; f.frequency.value = 900; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.025, t + 1.5); g.gain.linearRampToValueAtTime(0, t + 7.2); o.connect(f); f.connect(g); g.connect(Snd.m); o.start(t); o.stop(t + 7.3); },
  aroo() { const a = Snd.a, t = a.currentTime, o = a.createOscillator(), g = a.createGain(), f = a.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(330, t); o.frequency.linearRampToValueAtTime(440, t + .3); o.frequency.linearRampToValueAtTime(380, t + 1.1); f.type = 'bandpass'; f.frequency.value = 800; f.Q.value = 3; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.03, t + .2); g.gain.linearRampToValueAtTime(0, t + 1.2); o.connect(f); f.connect(g); g.connect(Snd.m); o.start(t); o.stop(t + 1.3); },
  pop() { Snd.tone(900, .08, 'sine', .04, 1400); },
  pick() { Snd.noise(.06, .05, 3000, 2); Snd.tone(1320, .12, 'sine', .03); },
  scrub() { Snd.noise(.04, .01, 5000 + Math.random() * 2000, 3); }
};
const _sfx = Snd.sfx.bind(Snd);
Snd.sfx = function (n, k) { if (!this.a || !this.on) return; if (SFX[n]) { try { SFX[n](k == null ? 1 : k); } catch (e) { } } else _sfx(n); };

// speech: a soft murmur under the words, one voice per person. never chirpy
const VOX = { vi: [220, .6], tater: [300, 1.3], june: [330, .8], mooney: [120, .7], mum: [250, .7], haddock: [170, .9], ollie: [190, .9], mayor: [140, .5], town: [200, .8] };
function murmur(who, i) {
  if (!Snd.a || !Snd.on || i % 3) return; const v = VOX[who] || VOX.town, a = Snd.a, t = a.currentTime, f = v[0] * (1 + (Math.sin(i * 1.7) * .08) * v[1]);
  const o = a.createOscillator(), g = a.createGain(), fl = a.createBiquadFilter(); o.type = 'triangle'; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * (.96 + Math.random() * .08), t + .07); fl.type = 'lowpass'; fl.frequency.value = 900;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.022, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + .09); o.connect(fl); fl.connect(g); g.connect(Snd.m); o.start(t); o.stop(t + .12);
}
