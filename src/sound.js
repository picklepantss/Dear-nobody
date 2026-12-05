'use strict';
// sound: tiny synths (nothing loaded), a plucked guitar loop, and recorded voices from vo4/ (if a line has one).
const Snd = {
  a: null, m: null, on: true, nb: null, ks: new Map(), unlocked: false,
  init() {
    if (this.a) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      this.a = new AC(); this.m = this.a.createGain(); this.m.gain.value = this.on ? .85 : 0; this.m.connect(this.a.destination);
      const n = this.a.sampleRate; this.nb = this.a.createBuffer(1, n, n); const d = this.nb.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) { this.a = null; }
  },
  wake() { // phones only unlock sound from a finished tap, and only keep it if something plays right then
    try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch (e) { }
    this.init(); if (!this.a) return; if (this.a.state !== 'running') this.a.resume();
    if (!this.unlocked) { try { const b = this.a.createBuffer(1, 1, 22050), s = this.a.createBufferSource(); s.buffer = b; s.connect(this.a.destination); s.start(0); this.unlocked = true; } catch (e) { } }
    voLoad();
  },
  setOn(v) { this.on = v; if (this.m) this.m.gain.setTargetAtTime(v ? .85 : 0, this.a.currentTime, .05); },
  tone(f, d, type, vol, f2, t) {
    const a = this.a; if (!a) return; t = t || a.currentTime; const o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(this.m); o.start(t); o.stop(t + d + .05);
  },
  noise(d, vol, freq, q, t, type) {
    const a = this.a; if (!a) return; t = t || a.currentTime; const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = this.nb; f.type = type || 'bandpass'; f.frequency.value = freq; f.Q.value = q || 1;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    s.connect(f); f.connect(g); g.connect(this.m); s.start(t, Math.random() * .5); s.stop(t + d + .05);
  },
  pluck(freq, t, vol, dur) { // a plucked string: a burst of noise through a tiny averaging delay
    const a = this.a; if (!a) return; const key = Math.round(freq * 4); let buf = this.ks.get(key);
    if (!buf) {
      const sr = a.sampleRate, len = Math.floor(sr * (dur || 1.9)), N = Math.max(2, Math.round(sr / freq)); buf = a.createBuffer(1, len, sr); const d = buf.getChannelData(0), ring = new Float32Array(N);
      for (let i = 0; i < N; i++) ring[i] = Math.random() * 2 - 1;
      let idx = 0; for (let i = 0; i < len; i++) { const nx = idx + 1 === N ? 0 : idx + 1, v = ring[idx]; d[i] = v; ring[idx] = .4985 * (v + ring[nx]); idx = nx; }
      this.ks.set(key, buf);
    }
    const s = a.createBufferSource(), g = a.createGain(), f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2400; s.buffer = buf; g.gain.value = vol; s.connect(f); f.connect(g); g.connect(this.m); s.start(t);
  },
  sfx(n) {
    if (!this.a || !this.on) return; const t = this.a.currentTime;
    switch (n) {
      case 'scratch': this.noise(.035, .022, 3600 + Math.random() * 1500, 2.2); break;                  // chalk on paper, one letter
      case 'draw': for (let i = 0; i < 9; i++) this.noise(.07, .05, 2400 + Math.random() * 2200, 1.6, t + i * .075); break; // something being drawn in
      case 'tick': this.tone(1568, .12, 'sine', .03); break;
      case 'page': this.noise(.6, .1, 2600, .4, 0, 'highpass'); break;
      case 'boing': this.tone(180, .22, 'triangle', .07, 420); break;
      case 'rain': for (let i = 0; i < 22; i++) this.noise(.05, .03, 3000 + Math.random() * 3000, 3, t + i * .09 + Math.random() * .04); break;
      case 'swish': this.noise(.35, .07, 1800, .9); break;
      case 'erase': for (let i = 0; i < 6; i++) this.noise(.08, .05, 700 + Math.random() * 500, 1.1, t + i * .085); break; // a rubber eraser, quick and cross
      case 'rub': this.noise(.07, .02, 1500 + Math.random() * 700, 1.3); break; // pencil lead on its side
      case 'hum': this.tone(100, .9, 'sawtooth', .012, 120); this.tone(1900, .05, 'square', .01, 0, t + .1); this.tone(1900, .05, 'square', .01, 0, t + .3); break; // a street lamp thinking about it
      case 'flick': this.noise(.03, .08, 3200, 3); break; // a light switch
      case 'thump': this.tone(70 + Math.random() * 20, .16, 'sine', .14, 45); this.noise(.08, .08, 240, 1); break; // a foot on a stair, inside a house
      case 'thud': this.tone(55, .35, 'sine', .18, 35); this.noise(.2, .12, 180, .8); break; // something upstairs, falling over
      case 'door': this.noise(.35, .25, 300, .7); this.tone(80, .3, 'sine', .18, 50); this.noise(.15, .12, 2200, 1.5, t + .02); break; // a front door hitting the wall
      case 'stamp': this.tone(90, .12, 'sine', .12, 60); this.noise(.07, .07, 500, 1.2); break;
      case 'step': this.noise(.05, .05, 420, 1.3); break;
      case 'squeak': this.tone(900 + Math.random() * 300, .1, 'triangle', .02, 1300); break; // a sneaker that doesn't want a foot in it
      case 'clunk': this.noise(.12, .12, 700, 2); this.tone(220, .14, 'square', .015, 160); break; // the mailbox
      case 'ratchet': for (let i = 0; i < 4; i++) this.noise(.02, .05, 4200, 5, t + i * .035); break; // the wrench
      case 'clank': this.noise(.07, .08, 3000 + Math.random() * 2000, 4); this.tone(1200 + Math.random() * 700, .08, 'square', .016); break;
      case 'whoosh': { // a car going by, close: a rush of noise that rises and falls, and an engine dropping in pitch as it passes
        const a = this.a, src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); src.buffer = this.nb; src.loop = true; f.type = 'bandpass'; f.Q.value = .8;
        f.frequency.setValueAtTime(500, t); f.frequency.exponentialRampToValueAtTime(2600, t + .3); f.frequency.exponentialRampToValueAtTime(300, t + .9);
        g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.32, t + .28); g.gain.exponentialRampToValueAtTime(.0001, t + 1.1);
        src.connect(f); f.connect(g); g.connect(this.m); src.start(t); src.stop(t + 1.2);
        this.tone(150, .35, 'sawtooth', .025, 120, t + .05); this.tone(110, .6, 'sawtooth', .02, 60, t + .3); break; }
      case 'rustle': for (let i = 0; i < 26; i++) this.noise(.06 + Math.random() * .05, .025 + Math.random() * .02, 2500 + Math.random() * 3500, 2, t + i * .04 + Math.random() * .03); this.noise(1, .06, 700, .5, t, 'lowpass'); break; // leaves going up, and the wind
      case 'splat': this.tone(120, .14, 'sine', .2, 50); this.noise(.16, .22, 900, .7, t, 'lowpass'); this.noise(.06, .08, 2400, 1.5, t + .01); break; // wet paper, flat on a face
      case 'peel': for (let i = 0; i < 10; i++) this.noise(.05, .018, 1800 + i * 120, 3, t + i * .11); break; // and off it comes, slowly
      case 'creak': this.tone(260, .3, 'sawtooth', .012, 200); break; // a dad's back
    }
  }
};

// a slow guitar under the walk. it ducks under her voice.
const Music = {
  on: false, step: 0, next: 0, iv: 0, duck: 1, vol: .075, bpm: 60,
  prog: [[52, 55, 59], [48, 52, 55], [55, 59, 62], [50, 54, 57]], pat: [0, 1, 2, 1, 0, 2, 1, 2], rest: [3, 7],
  start() { this.on = true; if (!this.iv) this.iv = setInterval(() => this.tick(), 50); },
  tick() {
    const a = Snd.a; if (!a || !this.on || !Snd.on || a.state !== 'running') return; const sp = 60 / this.bpm / 2;
    if (this.next < a.currentTime) this.next = a.currentTime + .05;
    while (this.next < a.currentTime + .2) { this.note(this.step, this.next); this.next += sp; this.step++; }
  },
  note(s, t) {
    const ch = this.prog[Math.floor(s / 8) % this.prog.length], i = s % 8, hz = m => 440 * Math.pow(2, (m - 69) / 12), v = this.vol * this.duck;
    if (this.rest.includes(i)) return;
    Snd.pluck(hz(ch[this.pat[i]] + (i === 5 ? 12 : 0)), t + Math.random() * .012, v * (i % 2 ? .7 : 1));
    if (i === 0) Snd.pluck(hz(ch[0] - 12), t, v * 1.1, 2.6);
  }
};

// ---------- recorded voice ----------
// clips are named by a hash of the words (cleo's handwriting lines) or of "who:words" (anything said out loud). a line with no clip is just written.
const VOICE = { buf: {}, want: new Set(), cur: null, cast: null, loading: false };
function voKey(s) { return 'v' + (strHash(s.toLowerCase().replace(/[^a-z0-9]/g, '')) >>> 0).toString(36); }
const voDur = k => (typeof VO_DUR !== 'undefined' && VO_DUR[k]) || 0;
function voLoad() {
  if (VOICE.loading || !Snd.a || typeof fetch === 'undefined') return; VOICE.loading = true;
  for (const k of VOICE.want) if (voDur(k)) fetch('vo4/' + k + '.mp3').then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => Snd.a.decodeAudioData(b, ok, no))).then(buf => { VOICE.buf[k] = buf; }).catch(() => { });
}
const VO_CH = ['cur', 'cleo', 'jess', 'dad']; // her diary voice, and one each out loud: they talk over each other, nobody talks over themselves
function voPlay(k, ch) {
  const buf = VOICE.buf[k]; if (!buf || !Snd.on || !Snd.a) return;
  if (VOICE[ch]) { try { VOICE[ch].stop(); } catch (e) { } }
  const src = Snd.a.createBufferSource(), g = Snd.a.createGain(); src.buffer = buf; g.gain.value = 1; src.connect(g); g.connect(Snd.m); src.start();
  VOICE[ch] = src; Music.duck = .3; const end = () => { if (VOICE[ch] === src) { VOICE[ch] = null; if (!VO_CH.some(c => VOICE[c])) Music.duck = 1; } };
  src.onended = end; setTimeout(end, (buf.duration + .5) * 1000); // onended never comes if the page is asleep: never let a voice hold the story up
}
function voStopAll() { for (const ch of VO_CH) if (VOICE[ch]) { try { VOICE[ch].stop(); } catch (e) { } VOICE[ch] = null; } Music.duck = 1; }
