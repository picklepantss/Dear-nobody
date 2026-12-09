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
  sfx(n) {
    if (!this.a || !this.on) return;
    const t = this.a.currentTime;
    switch (n) {
      case 'scratch':
        this.noise(0.035, 0.022, 3600 + Math.random() * 1500, 2.2);
        break; // chalk on paper, one letter
      case 'draw':
        for (let i = 0; i < 9; i++) this.noise(0.07, 0.05, 2400 + Math.random() * 2200, 1.6, t + i * 0.075);
        break; // something being drawn in
      case 'tick':
        this.tone(1568, 0.12, 'sine', 0.03);
        break;
      case 'page':
        this.noise(0.6, 0.1, 2600, 0.4, 0, 'highpass');
        break;
      case 'boing':
        this.tone(180, 0.22, 'triangle', 0.07, 420);
        break;
      case 'rain':
        for (let i = 0; i < 22; i++) this.noise(0.05, 0.03, 3000 + Math.random() * 3000, 3, t + i * 0.09 + Math.random() * 0.04);
        break;
      case 'swish':
        this.noise(0.35, 0.07, 1800, 0.9);
        break;
      case 'erase':
        for (let i = 0; i < 6; i++) this.noise(0.08, 0.05, 700 + Math.random() * 500, 1.1, t + i * 0.085);
        break; // a rubber eraser, quick and cross
      case 'rub':
        this.noise(0.07, 0.02, 1500 + Math.random() * 700, 1.3);
        break; // pencil lead on its side
      case 'hum':
        this.tone(100, 0.9, 'sawtooth', 0.012, 120);
        this.tone(1900, 0.05, 'square', 0.01, 0, t + 0.1);
        this.tone(1900, 0.05, 'square', 0.01, 0, t + 0.3);
        break; // a street lamp thinking about it
      case 'fzzt':
        this.tone(120, 0.5, 'sawtooth', 0.03, 60);
        for (let i = 0; i < 7; i++) this.noise(0.04, 0.06 * (1 - i / 9), 2800 + Math.random() * 2400, 2.5, t + i * 0.06 + Math.random() * 0.03);
        this.noise(0.05, 0.12, 4200, 2, t + 0.42);
        break; // something electrical, up a tree, giving up
      case 'flick':
        this.noise(0.03, 0.08, 3200, 3);
        break; // a light switch
      case 'thump':
        this.tone(70 + Math.random() * 20, 0.16, 'sine', 0.14, 45);
        this.noise(0.08, 0.08, 240, 1);
        break; // a foot on a stair, inside a house
      case 'thud':
        this.tone(55, 0.35, 'sine', 0.18, 35);
        this.noise(0.2, 0.12, 180, 0.8);
        break; // something upstairs, falling over
      case 'door':
        this.noise(0.35, 0.25, 300, 0.7);
        this.tone(80, 0.3, 'sine', 0.18, 50);
        this.noise(0.15, 0.12, 2200, 1.5, t + 0.02);
        break; // a front door hitting the wall
      case 'stamp':
        this.tone(90, 0.12, 'sine', 0.12, 60);
        this.noise(0.07, 0.07, 500, 1.2);
        break;
      case 'step':
        this.noise(0.05, 0.05, 420, 1.3);
        break;
      case 'squeak':
        this.tone(900 + Math.random() * 300, 0.1, 'triangle', 0.02, 1300);
        break; // a sneaker that doesn't want a foot in it
      case 'clunk':
        this.noise(0.12, 0.12, 700, 2);
        this.tone(220, 0.14, 'square', 0.015, 160);
        break; // the mailbox
      case 'ratchet':
        for (let i = 0; i < 4; i++) this.noise(0.02, 0.05, 4200, 5, t + i * 0.035);
        break; // the wrench
      case 'clank':
        this.noise(0.07, 0.08, 3000 + Math.random() * 2000, 4);
        this.tone(1200 + Math.random() * 700, 0.08, 'square', 0.016);
        break;
      case 'whoosh': {
        // a car going by, close: a rush of noise that rises and falls, and an engine dropping in pitch as it passes
        const a = this.a,
          src = a.createBufferSource(),
          f = a.createBiquadFilter(),
          g = a.createGain();
        src.buffer = this.nb;
        src.loop = true;
        f.type = 'bandpass';
        f.Q.value = 0.8;
        f.frequency.setValueAtTime(500, t);
        f.frequency.exponentialRampToValueAtTime(2600, t + 0.3);
        f.frequency.exponentialRampToValueAtTime(300, t + 0.9);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.32, t + 0.28);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
        src.connect(f);
        f.connect(g);
        g.connect(this.m);
        src.start(t);
        src.stop(t + 1.2);
        this.tone(150, 0.35, 'sawtooth', 0.025, 120, t + 0.05);
        this.tone(110, 0.6, 'sawtooth', 0.02, 60, t + 0.3);
        break;
      }
      case 'rustle':
        for (let i = 0; i < 26; i++)
          this.noise(0.06 + Math.random() * 0.05, 0.025 + Math.random() * 0.02, 2500 + Math.random() * 3500, 2, t + i * 0.04 + Math.random() * 0.03);
        this.noise(1, 0.06, 700, 0.5, t, 'lowpass');
        break; // leaves going up, and the wind
      case 'splat':
        this.tone(120, 0.14, 'sine', 0.2, 50);
        this.noise(0.16, 0.22, 900, 0.7, t, 'lowpass');
        this.noise(0.06, 0.08, 2400, 1.5, t + 0.01);
        break; // wet paper, flat on a face
      case 'peel':
        for (let i = 0; i < 10; i++) this.noise(0.05, 0.018, 1800 + i * 120, 3, t + i * 0.11);
        break; // and off it comes, slowly
      case 'crack':
        this.noise(0.018, 0.16, 5200, 2.5);
        this.tone(2300, 0.03, 'square', 0.012, 1500);
        this.noise(0.09, 0.14, 6500, 0.8, t + 0.012, 'highpass');
        for (let i = 0; i < 14; i++)
          this.noise(0.02 + Math.random() * 0.03, 0.022 * (1 - i / 16), 5000 + Math.random() * 4000, 4, t + 0.06 + i * 0.045 + Math.random() * 0.02);
        break; // a can, opened: the click of the tab, the hiss, and the fizz settling
      case 'gulp':
        this.tone(170, 0.09, 'sine', 0.05, 110);
        this.noise(0.05, 0.015, 900, 2, t + 0.02);
        break; // a swallow
      case 'spray':
        this.noise(0.5, 0.2, 5000, 0.6, t, 'highpass');
        for (let i = 0; i < 26; i++) this.noise(0.025, 0.04, 3500 + Math.random() * 5000, 3, t + i * 0.03 + Math.random() * 0.02);
        this.tone(140, 0.1, 'sine', 0.06, 70);
        break; // a shaken can, squeezed: everywhere
      case 'tin':
        this.tone(1900 + Math.random() * 500, 0.12, 'triangle', 0.025, 1400);
        this.noise(0.05, 0.05, 3600, 3);
        break; // an empty can on the pavement
      case 'roll':
        for (let i = 0; i < 8; i++) this.noise(0.04, 0.02 * (1 - i / 9), 2600 + Math.random() * 800, 4, t + i * 0.07);
        break; // and rolling
      case 'bush':
        for (let i = 0; i < 10; i++)
          this.noise(0.05 + Math.random() * 0.04, 0.03, 2200 + Math.random() * 3000, 2, t + i * 0.05 + Math.random() * 0.03);
        break; // something in the bush
      case 'drip':
        this.tone(1500 + Math.random() * 300, 0.05, 'sine', 0.025, 900);
        break;
      case 'creak':
        this.tone(260, 0.3, 'sawtooth', 0.012, 200);
        break; // a dad's back
    }
  }
};

// rain (?rain): a soft bed of it, drops pattering, and water trickling into a drain when one is near. r: how hard (G.S.rain, 0..1)
const RainSnd = {
  bed: null,
  tr: null,
  tf: null,
  next: 0,
  wob: 0,
  start() {
    const a = Snd.a,
      src = a.createBufferSource(),
      hp = a.createBiquadFilter(),
      lp = a.createBiquadFilter(),
      t2 = a.createBufferSource(),
      bp = a.createBiquadFilter();
    src.buffer = t2.buffer = Snd.nb;
    src.loop = t2.loop = true;
    hp.type = 'highpass';
    hp.frequency.value = 500;
    lp.type = 'lowpass';
    lp.frequency.value = 4200;
    this.bed = a.createGain();
    this.bed.gain.value = 0;
    src.connect(hp);
    hp.connect(lp);
    lp.connect(this.bed);
    this.bed.connect(Snd.m);
    src.start();
    bp.type = 'bandpass';
    bp.Q.value = 5;
    bp.frequency.value = 1800;
    this.tf = bp;
    this.tr = a.createGain();
    this.tr.gain.value = 0;
    t2.connect(bp);
    bp.connect(this.tr);
    this.tr.connect(Snd.m);
    t2.start(0, 0.37);
  },
  step(r, near) {
    const a = Snd.a;
    if (!a || a.state !== 'running') return;
    if (!this.bed) this.start();
    const t = a.currentTime;
    this.bed.gain.setTargetAtTime(0.045 * r, t, 0.6);
    this.tr.gain.setTargetAtTime(0.05 * r * near, t, 0.4);
    if (t > this.wob) {
      this.tf.frequency.setTargetAtTime(1300 + Math.random() * 1500, t, 0.05);
      this.wob = t + 0.06 + Math.random() * 0.14;
      if (near > 0.2 && Math.random() < 0.3 * near) Snd.tone(700 + Math.random() * 900, 0.05, 'sine', 0.01 * r * near, 1200 + Math.random() * 600, t);
    } // the trickle: a wandering gurgle, and now and then a bubble
    if (this.next < t) this.next = t;
    while (this.next < t + 0.15 && r > 0.02) {
      Snd.noise(0.025 + Math.random() * 0.02, (0.006 + Math.random() * 0.01) * r, 2500 + Math.random() * 4500, 3, this.next);
      this.next += (0.03 + Math.random() * 0.1) / r;
    } // drops, here and there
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
const VO_CH = ['cur', 'cleo', 'jess', 'dad', 'toby']; // her diary voice, and one each out loud: they talk over each other, nobody talks over themselves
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
