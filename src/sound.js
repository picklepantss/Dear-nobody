'use strict';
// sound: tiny synths (nothing loaded), a plucked guitar loop, and recorded voices from vo4/ (if a line has one).
const Snd = {
  a: null,
  m: null,
  on: true,
  nb: null,
  ks: new Map(),
  unlocked: false,
  init() {
    if (this.a) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.a = new AC();
      this.m = this.a.createGain();
      this.m.gain.value = this.on ? 0.85 : 0;
      this.m.connect(this.a.destination);
      const n = this.a.sampleRate;
      this.nb = this.a.createBuffer(1, n, n);
      const d = this.nb.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) {
      this.a = null;
    }
  },
  wake() {
    // phones only unlock sound from a finished tap, and only keep it if something plays right then
    try {
      if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback';
    } catch (e) {}
    this.init();
    if (!this.a) return;
    if (this.a.state !== 'running') this.a.resume();
    if (!this.unlocked) {
      try {
        const b = this.a.createBuffer(1, 1, 22050),
          s = this.a.createBufferSource();
        s.buffer = b;
        s.connect(this.a.destination);
        s.start(0);
        this.unlocked = true;
      } catch (e) {}
    }
    voLoad();
  },
  setOn(v) {
    this.on = v;
    if (this.m) this.m.gain.setTargetAtTime(v ? 0.85 : 0, this.a.currentTime, 0.05);
  },
  tone(f, d, type, vol, f2, t) {
    const a = this.a;
    if (!a) return;
    t = t || a.currentTime;
    const o = a.createOscillator(),
      g = a.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g);
    g.connect(this.m);
    o.start(t);
    o.stop(t + d + 0.05);
  },
  noise(d, vol, freq, q, t, type) {
    const a = this.a;
    if (!a) return;
    t = t || a.currentTime;
    const s = a.createBufferSource(),
      f = a.createBiquadFilter(),
      g = a.createGain();
    s.buffer = this.nb;
    f.type = type || 'bandpass';
    f.frequency.value = freq;
    f.Q.value = q || 1;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(f);
    f.connect(g);
    g.connect(this.m);
    s.start(t, Math.random() * 0.5);
    s.stop(t + d + 0.05);
  },
  pluck(freq, t, vol, dur) {
    // a plucked string: a burst of noise through a tiny averaging delay
    const a = this.a;
    if (!a) return;
    const key = Math.round(freq * 4);
    let buf = this.ks.get(key);
    if (!buf) {
      const sr = a.sampleRate,
        len = Math.floor(sr * (dur || 1.9)),
        N = Math.max(2, Math.round(sr / freq));
      buf = a.createBuffer(1, len, sr);
      const d = buf.getChannelData(0),
        ring = new Float32Array(N);
      for (let i = 0; i < N; i++) ring[i] = Math.random() * 2 - 1;
      let idx = 0;
      for (let i = 0; i < len; i++) {
        const nx = idx + 1 === N ? 0 : idx + 1,
          v = ring[idx];
        d[i] = v;
        ring[idx] = 0.4985 * (v + ring[nx]);
        idx = nx;
      }
      this.ks.set(key, buf);
    }
    const s = a.createBufferSource(),
      g = a.createGain(),
      f = a.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 2400;
    s.buffer = buf;
    g.gain.value = vol;
    s.connect(f);
    f.connect(g);
    g.connect(this.m);
    s.start(t);
  },
  sfx(n, v) {
    if (!this.a || !this.on) return;
    const t = this.a.currentTime;
    v = v == null ? 1 : v;
    switch (n) {
      case 'knock':
        this.tone(175, 0.09, 'sine', 0.16, 85);
        this.noise(0.045, 0.11, 680, 2);
        break;
      case 'squeak':
        this.tone(670, 0.09, 'sine', 0.025, 990);
        break;
      case 'step':
      case 'swish':
      case 'flick':
        this.noise(0.07, 0.04, n === 'step' ? 290 : 2200, 1);
        break;
      case 'stamp':
      case 'clunk':
      case 'thud':
        this.sfx('thump');
        break;
      case 'door':
        this.tone(90, 0.12, 'sine', 0.12, 55);
        this.noise(0.06, 0.06, 900, 2, t + 0.02);
        this.noise(0.03, 0.05, 3400, 6, t + 0.09);
        break; // a front door shutting, and the latch
      case 'keys':
        for (let i = 0; i < 4; i++) this.tone(3600 + Math.random() * 1400, 0.09, 'sine', 0.012, 0, t + i * 0.05 + Math.random() * 0.02);
        break; // keys in a pocket
      case 'woof':
        this.tone(210, 0.16, 'sawtooth', 0.05 * v, 130);
        this.noise(0.12, 0.08 * v, 520, 1.2);
        break;
      case 'sniff':
        for (let i = 0; i < 3; i++) this.noise(0.05, 0.03, 2600, 2, t + i * 0.11);
        break;
      case 'spr':
        this.noise(0.02, 0.05 * v, 3800, 5);
        break; // the sprinkler, one tick
      case 'whoosh':
        this.noise(0.5, 0.04 * v, 2200, 0.8);
        break; // and back it goes
      case 'laugh':
        // a studio audience through a wall: lots of little bursts, rising and falling together
        for (let k = 0; k < 3; k++)
          for (let i = 0; i < 9; i++) {
            const e = Math.sin((i / 9) * Math.PI);
            this.noise(0.1, 0.05 * v * e, 700 + k * 380 + Math.random() * 300, 3, t + i * 0.12 + k * 0.04 + Math.random() * 0.03);
          }
        break;
      case 'cricket':
        for (let i = 0; i < 3; i++) this.tone(4300 + Math.random() * 200, 0.04, 'sine', 0.006 * v, 0, t + i * 0.07);
        break;
      case 'tick':
        this.tone(1568, 0.12, 'sine', 0.03);
        break;
      case 'page':
        this.noise(0.6, 0.1, 2600, 0.4, 0, 'highpass');
        break;
      case 'rub':
        this.noise(0.07, 0.02, 1500 + Math.random() * 700, 1.3);
        break; // pencil lead on its side
      case 'hum':
        this.tone(100, 0.9, 'sawtooth', 0.012, 120);
        this.tone(1900, 0.05, 'square', 0.01, 0, t + 0.1);
        this.tone(1900, 0.05, 'square', 0.01, 0, t + 0.3);
        break; // a street lamp thinking about it
      case 'thump':
        this.tone(70 + Math.random() * 20, 0.16, 'sine', 0.14, 45);
        this.noise(0.08, 0.08, 240, 1);
        break; // a foot on a stair, inside a house
      case 'ratchet':
        for (let i = 0; i < 4; i++) this.noise(0.02, 0.05, 4200, 5, t + i * 0.035);
        break; // the wrench
    }
  }
};

// a slow guitar under the walk. it ducks under her voice.
const Music = {
  on: false,
  step: 0,
  next: 0,
  iv: 0,
  duck: 1,
  vol: 0.075,
  bpm: 60,
  prog: [
    [52, 55, 59],
    [48, 52, 55],
    [55, 59, 62],
    [50, 54, 57]
  ],
  pat: [0, 1, 2, 1, 0, 2, 1, 2],
  rest: [3, 7],
  start() {
    this.on = true;
    if (!this.iv) this.iv = setInterval(() => this.tick(), 50);
  },
  tick() {
    const a = Snd.a;
    if (!a || !this.on || !Snd.on || a.state !== 'running') return;
    const sp = 60 / this.bpm / 2;
    if (this.next < a.currentTime) this.next = a.currentTime + 0.05;
    while (this.next < a.currentTime + 0.2) {
      this.note(this.step, this.next);
      this.next += sp;
      this.step++;
    }
  },
  note(s, t) {
    const ch = this.prog[Math.floor(s / 8) % this.prog.length],
      i = s % 8,
      hz = m => 440 * Math.pow(2, (m - 69) / 12),
      v = this.vol * this.duck;
    if (this.rest.includes(i)) return;
    Snd.pluck(hz(ch[this.pat[i]] + (i === 5 ? 12 : 0)), t + Math.random() * 0.012, v * (i % 2 ? 0.7 : 1));
    if (i === 0) Snd.pluck(hz(ch[0] - 12), t, v * 1.1, 2.6);
  }
};

// ---------- recorded voice ----------
// clips are named by a hash of the words (cleo's handwriting lines) or of "who:words" (anything said out loud). a line with no clip is just written.
const VOICE = { buf: {}, want: new Set(), cur: null, cast: null, loading: false };
function voKey(s) {
  return 'v' + (strHash(s.toLowerCase().replace(/[^a-z0-9]/g, '')) >>> 0).toString(36);
}
const voDur = k => (typeof VO_DUR !== 'undefined' && VO_DUR[k]) || 0;
function voLoad() {
  if (VOICE.loading || !Snd.a || typeof fetch === 'undefined') return;
  VOICE.loading = true;
  for (const k of VOICE.want)
    if (voDur(k))
      fetch('vo4/' + k + '.mp3')
        .then(r => r.arrayBuffer())
        .then(b => new Promise((ok, no) => Snd.a.decodeAudioData(b, ok, no)))
        .then(buf => {
          VOICE.buf[k] = buf;
        })
        .catch(() => {});
}
const VO_CH = ['cur', 'cleo', 'jess', 'dad']; // her diary voice, and one each out loud: they talk over each other, nobody talks over themselves
function voPlay(k, ch) {
  const buf = VOICE.buf[k];
  if (!buf || !Snd.on || !Snd.a) return;
  if (VOICE[ch]) {
    try {
      VOICE[ch].stop();
    } catch (e) {}
  }
  const src = Snd.a.createBufferSource(),
    g = Snd.a.createGain();
  src.buffer = buf;
  g.gain.value = 1;
  src.connect(g);
  g.connect(Snd.m);
  src.start();
  VOICE[ch] = src;
  Music.duck = 0.3;
  const end = () => {
    if (VOICE[ch] === src) {
      VOICE[ch] = null;
      if (!VO_CH.some(c => VOICE[c])) Music.duck = 1;
    }
  };
  src.onended = end;
  setTimeout(end, (buf.duration + 0.5) * 1000); // onended never comes if the page is asleep: never let a voice hold the story up
}
function voStopAll() {
  for (const ch of VO_CH)
    if (VOICE[ch]) {
      try {
        VOICE[ch].stop();
      } catch (e) {}
      VOICE[ch] = null;
    }
  Music.duck = 1;
}

