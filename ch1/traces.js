'use strict';
// what the town remembers. when vi holds her breath, people come back as chalk in their own colour, doing what they did.
// a trace scene: where it is, which stretch of time it holds, who was there (keyframes), and the moments worth catching.
// times are minutes after midnight the day before: 23*60+50 is 11:50 pm, 24*60+5 is 12:05 am.

const tm = (h, m) => h * 60 + m;
const PALE = '#bebcca';
const TRACES = {
  // main street, just before midnight: tater running away from the lake. someone with her
  run: {
    place: 'town', x0: X.run - 260, x1: X.run + 260, cx: X.run, t0: tm(23, 54), t1: tm(24, 0), rate: .75, label: 'last night',
    tracks: [
      { who: 'tater', keys: [[tm(23, 55), X.run + 230, 'run'], [tm(23, 57.6), X.run - 230, 'run']], run: 1 },
      { who: 'june', keys: [[tm(23, 55.3), X.run + 260, 'run'], [tm(23, 57.9), X.run - 190, 'run']], run: 1 }
    ],
    moments: [
      { id: 'run1', t: tm(23, 56.2), win: .5, who: 'tater', label: 'tater. 11:56 pm.', note: 'run', noteText: 'tater ran down main street at 11:56 pm. away from the lake.' },
      { id: 'run2', t: tm(23, 56.7), win: .5, who: 'june', label: 'someone with her.', note: 'someone', noteText: 'someone was running with her. someone in green. or blue.' }
    ],
    words: [[tm(23, 56), tm(23, 57.2), 'tater', 'go go go']]
  },
  // the shop, at closing: two cones. later, mrs. haddock, alone
  shop: {
    place: 'town', x0: X.shop - 40, x1: X.shop + 280, cx: X.shop + 120, t0: tm(22, 50), t1: tm(23, 30), rate: 4.5, label: 'last night', when: () => G.townOpen,
    tracks: [
      { who: 'june', keys: [[tm(22, 53), X.shop + 330], [tm(22, 56), X.shop + 116, 'idle'], [tm(22, 59), X.shop + 116, 'cone'], [tm(23, 0.5), X.shop + 150, 'cone'], [tm(23, 3), X.shop + 340, 'cone']] },
      { who: 'haddock', keys: [[tm(22, 50), X.shop + 160, 'scoop', null, -1], [tm(23, 1), X.shop + 160, 'idle', null, -1], [tm(23, 4), X.shop + 160, 'idle', null, -1], [tm(23, 9), X.shop + 150, 'dance', 'shut'], [tm(23, 24), X.shop + 150, 'dance', 'shut'], [tm(23, 26), X.shop + 120, null], [tm(23, 27), X.shop + 118, null]] }
    ],
    moments: [
      { id: 'cones', t: tm(22, 59.5), win: 1.5, who: 'june', label: 'two cones. 10:59 pm.', note: 'cones', noteText: 'june fairweather bought two ice creams at closing. june fairweather does not eat ice cream.' },
      { id: 'dance', t: tm(23, 16), win: 3, who: 'haddock', label: 'mrs. haddock. dancing.', note: 'dance', noteText: 'mrs. haddock dances by herself after closing. i will take this to my grave.' }
    ],
    words: [[tm(22, 57), tm(22, 59), 'june', 'two, please.'], [tm(22, 58), tm(23, 0), 'haddock', 'two?'], [tm(23, 12), tm(23, 22), 'haddock', '♪']]
  },
  // the bike rack: ollie, all afternoon, rehearsing. june, at night, locking up a very clean bike
  rack: {
    place: 'town', x0: X.rack - 80, x1: X.rack + 160, cx: X.rack + 40, t0: tm(16, 0), t1: tm(23, 0), rate: 55, label: 'yesterday', when: () => G.townOpen,
    tracks: [
      { who: 'ollie', keys: [[tm(16, 2), X.rack + 60, 'practice', 'shy'], [tm(16, 40), X.rack + 60, 'practice', 'shy'], [tm(16, 44), X.rack + 60, 'neck', 'shy']] },
      { who: 'june', keys: [[tm(22, 41), X.rack + 260], [tm(22, 47), X.rack + 64, 'idle'], [tm(22, 50), X.rack + 64, 'idle'], [tm(22, 55), X.rack + 300]] }
    ],
    moments: [
      { id: 'ollie', t: tm(16, 20), win: 14, who: 'ollie', label: 'ollie. 4:20 pm. practising.', note: 'ollie', noteText: 'ollie bramble practised saying hi to me. for forty minutes. i saw nothing.' },
      { id: 'bike', t: tm(22, 48), win: 6, who: 'june', label: "june's bike. 10:48 pm.", note: 'bike', noteText: "june fairweather left her bike at the rack at 10:48 pm. it was there all night. she said she was home all night." }
    ],
    words: [[tm(16, 4), tm(16, 12), 'ollie', 'hey, vi.'], [tm(16, 12), tm(16, 20), 'ollie', 'hi vi. hey.'], [tm(16, 20), tm(16, 30), 'ollie', 'hey. cool. hey.'], [tm(16, 30), tm(16, 42), 'ollie', '...cool.']],
    props: (t, k) => { if (t > tm(22, 47)) drawBike(X.rack + 52, 1, 'chalk'); }
  },
  // the hot dog stand. a crime
  hotdog: {
    place: 'town', x0: X.hotdog - 120, x1: X.hotdog + 140, cx: X.hotdog + 10, t0: tm(21, 4), t1: tm(21, 24), rate: 2.6, label: 'last night', when: () => G.townOpen,
    tracks: [{ who: 'mayor', keys: [[tm(21, 7), X.hotdog - 180], [tm(21, 10), X.hotdog - 10, 'sniff'], [tm(21, 12.5), X.hotdog - 10, 'sniff'], [tm(21, 13), X.hotdog - 10, 'eat'], [tm(21, 15), X.hotdog - 10, 'eat'], [tm(21, 18), X.hotdog + 220, 'eat']] }],
    moments: [{ id: 'mayor', t: tm(21, 14), win: 1.2, who: 'mayor', label: 'the mayor. grand theft hot dog.', note: 'mayor', noteText: 'the mayor stole a hot dog at 9:14 pm. frank still blames the gulls.' }],
    words: []
  },
  // the boathouse. everything
  ruins: {
    place: 'town', x0: X.tape - 200, x1: X.dock + 180, cx: X.dock + 10, t0: tm(23, 15), t1: tm(24, 34), rate: 6, label: 'last night', zoom: .85, when: () => G.townOpen,
    tracks: [
      { who: 'tater', keys: [[tm(23, 15), X.tape - 150], [tm(23, 19), X.dock + 30, 'sitdock', 'grin'], [tm(23, 33), X.dock + 30, 'tie', 'soft'], [tm(23, 38), X.dock + 30, 'sitdock', 'soft'], [tm(23, 42), X.dock + 52, 'blow'], [tm(23, 45), X.dock + 30, 'sitdock', 'grin'], [tm(23, 49.5), X.dock + 30, 'sitdock', 'wide', -1], [tm(23, 50), X.dock + 30, 'idle', 'wide', -1], [tm(23, 50.6), X.dock + 30, 'run', 'wide'], [tm(23, 53), X.tape - 250, 'run', 'wide']], run: 1 },
      { who: 'june', keys: [[tm(23, 15.3), X.tape - 190], [tm(23, 19.3), X.dock + 62, 'sitdock', 'smile', -1], [tm(23, 31), X.dock + 62, 'lean', 'shy', -1], [tm(23, 41), X.dock + 62, 'sitdock', 'laugh', -1], [tm(23, 49.5), X.dock + 62, 'sitdock', 'worry', -1], [tm(23, 50), X.dock + 62, 'idle', 'wide', -1], [tm(23, 50.9), X.dock + 62, 'run', 'wide'], [tm(23, 53.4), X.tape - 230, 'run', 'wide']], run: 1 },
      { who: 'nobody', keys: [[tm(24, 13), X.tape - 160, null, 'flat'], [tm(24, 18), X.ruins + 40, 'reach', 'flat'], [tm(24, 21.5), X.ruins + 40, 'reach', 'flat'], [tm(24, 22), X.ruins + 30, null, 'flat'], [tm(24, 26), X.tape - 180, null, 'flat']] }
    ],
    moments: [
      { id: 'r_cones', t: tm(23, 22), win: 2, who: 'tater', label: 'two cones.', note: 'cones', noteText: 'june fairweather bought two ice creams at closing. they ate them on the dock.' },
      { id: 'r_tie', t: tm(23, 35.5), win: 2, who: 'june', label: 'her bracelet. tater tied it.', note: 'tied', noteText: 'tater tied that bracelet on june herself. at 11:35, on the dock.' },
      { id: 'r_candle', t: tm(23, 43.5), win: 1.5, who: 'tater', label: 'she blew the candle out.', note: 'candle', noteText: 'tater lit a candle in a jar. then she blew it out. she always blows them out.' },
      { id: 'r_run', t: tm(23, 51), win: 1, who: 'tater', label: 'someone came. they ran.', note: 'fled', noteText: 'at 11:50 someone came with a flashlight. they ran. her lighter fell through the dock. that\'s what they found.' },
      { id: 'r_nobody', t: tm(24, 19), win: 2.5, who: 'nobody', label: 'someone with no colour.', req: ['r_cones', 'r_tie', 'r_candle', 'r_run'], note: 'nobody', noteText: 'at 12:18 someone with no colour at all walked into the boathouse. at 12:24 it was on fire.' }
    ],
    words: [[tm(23, 20), tm(23, 26), 'tater', 'two cones. for a girl who hates sugar.'], [tm(23, 26), tm(23, 31), 'june', "i don't hate it. i'm scared of it."], [tm(23, 34), tm(23, 37), 'tater', "there. now you're stuck with me."], [tm(23, 37), tm(23, 40), 'june', 'promise?'], [tm(23, 47), tm(23, 49.4), 'tater', 'make a wish.'], [tm(23, 49.6), tm(23, 51), 'june', "someone's coming."], [tm(23, 50.6), tm(23, 52.5), 'tater', 'run.']],
    props: (t, k) => {
      const d = X.dock;
      if (t > tm(23, 19) && t < tm(23, 31)) { for (const ox of [44, 76]) { Pen.shape([d + ox - 4, -40, d + ox + 4, -40, d + ox, -28], { w: 2, seed: 4400 + ox }); Pen.shape(Pen.oval(d + ox, -43, 5, 4.5, 8, 4410 + ox), { w: 2, seed: 4420 + ox }); } }
      if (t > tm(23, 40) && t < tm(23, 50)) { const jx = d + 90; Pen.shape([jx - 6, -10, jx - 6, -24, jx + 6, -24, jx + 6, -10], { w: 2, seed: 4430 }); if (t < tm(23, 43.6)) { Pen.glow(jx, -30, 26, 26, .5 * k, '250,210,150'); Pen.line([jx, -24, jx + Math.sin(RT * 9), -33, jx, -37], { w: 2, col: COL.gold, seed: 4431 + Pen.boil, j: .5 }); } else if (t < tm(23, 45)) for (let i = 0; i < 3; i++) Pen.line([jx, -26 - i * 6, jx + Math.sin(RT * 2 + i) * 3, -31 - i * 6], { kind: 'pencil', w: 1, seed: 4440 + i, al: .7 }); }
      if (t > tm(23, 48.5) && t < tm(23, 53)) { const bx = X.tape - 260 + (t - tm(23, 48.5)) * 40, a = clamp(1 - Math.abs(t - tm(23, 50.5)) / 2.5, 0, 1); const c = Pen.c; c.save(); c.globalAlpha = .18 * a * k; c.fillStyle = '#f4ecd0'; c.beginPath(); c.moveTo(bx, -60); c.lineTo(bx + 340, -110); c.lineTo(bx + 340, 10); c.closePath(); c.fill(); c.restore(); Pen.glow(bx, -60, 16, 16, .6 * a, '244,236,214'); }
      if (t > tm(23, 50.8) && t < tm(23, 52.5)) { const q = clamp((t - tm(23, 50.8)) / 1.2, 0, 1), lx = d + 20, ly = -36 + q * q * 70; Pen.shape([lx - 3, ly - 5, lx + 3, ly - 5, lx + 3, ly + 5, lx - 3, ly + 5], { w: 1.8, seed: 4450, col: C.tater }); }
      if (t > tm(24, 22)) { G.S.burning = clamp((t - tm(24, 22)) / 5, 0, 1); drawFire(X.ruins + 50, G.S.burning); G.S.burning = 0; }
    }
  },
  // vi's room. the last place she looks
  room: {
    place: 'room', x0: -125, x1: 125, cx: 0, t0: tm(23, 59), t1: tm(24, 31), rate: 4.6, label: 'last night', when: () => G.power && G.S.roomTrace,
    tracks: [{ who: 'self', keys: [[tm(24, 0), 70, 'sit', 'shut'], [tm(24, 1.4), 70, 'sit', 'flat'], [tm(24, 1.6), 70, null, 'flat'], [tm(24, 2.4), 26, null, 'flat'], [tm(24, 2.6), 26, 'climb', 'flat'], [tm(24, 3.6), 26, 'climb', 'flat', 0, -60], [tm(24, 28.4), 26, 'climb', 'flat', 0, -60], [tm(24, 29.2), 26, 'climb', 'flat'], [tm(24, 29.6), 26, null, 'flat', -1], [tm(24, 31), 26, null, 'flat', -1]] }],
    moments: [
      { id: 'me', t: tm(24, 3), win: .8, who: 'self', label: 'me. 12:03 am.', note: 'me', noteText: 'at 12:03 am i climbed out of my window.' },
      { id: 'back', t: tm(24, 29.5), win: 1, who: 'self', label: 'back. 12:29 am.', note: 'back', noteText: 'at 12:29 am i climbed back in. and stood at the window. which is where i woke up.' }
    ],
    words: []
  }
};

const PLACES = {
  town: { x0: -330, x1: X.edge },
  room: { fixed: true, cx: 0, x0: -125, x1: 125, draw: () => drawRoom(G.S.fire || 0) }
};

// where a ghost is at time t
const GHOSTS = new Map();
function ghostAt(tr, t) {
  const K0 = tr.keys; if (t < K0[0][0] - .4 || t > K0[K0.length - 1][0] + .4) return null;
  let i = 0; while (i < K0.length - 1 && K0[i + 1][0] <= t) i++;
  const a = K0[i], b = K0[Math.min(i + 1, K0.length - 1)], span = b[0] - a[0], u = span > 0 ? clamp((t - a[0]) / span, 0, 1) : 0;
  const x = lerp(a[1], b[1], u), y = lerp(a[5] || 0, b[5] || 0, u), mv = Math.abs(b[1] - a[1]) > 1 && t >= a[0] && t <= b[0];
  const f = a[4] != null && !mv ? a[4] : mv ? Math.sign(b[1] - a[1]) : (a[4] || 1);
  const fade = clamp(Math.min(t - (K0[0][0] - .4), K0[K0.length - 1][0] + .4 - t) / .4, 0, 1);
  return { x, y, pose: a[2] === 'run' || a[2] === 'idle' ? null : a[2], face: a[3], f, mv, fade, run: tr.run && (a[2] === 'run') };
}
function ghostPos(s, who, t) {
  const tr = s.tracks.find(q => q.who === who); if (!tr) return null; const g = ghostAt(tr, t); if (!g) return null;
  const kind = who === 'nobody' || who === 'self' ? 'vi' : who, h = TOPS[kind] || 110;
  return { x: g.x, y: g.y - h * .5, r: Math.max(34, h * .55), col: ghostCol(who) };
}
function ghostCol(who) { return who === 'nobody' || who === 'self' ? PALE : (COLS[who] ? COLS[who]() : COL.chalk); }
function drawTraces(s, t, k) {
  const c = Pen.c; c.save(); c.globalCompositeOperation = 'lighter';
  if (s.props) { Pen.tint = null; Pen.A = .85 * k; s.props(t, k); Pen.A = 1; }
  for (const tr of s.tracks) {
    const who = tr.who, kind = who === 'nobody' || who === 'self' ? 'vi' : who, col = ghostCol(who);
    let a = GHOSTS.get(s.label + who + s.x0); if (!a) { a = Object.assign(mkActor(kind, 0), { kind, on: true, born: true, p: 1 }); GHOSTS.set(s.label + who + s.x0, a); }
    const pale = who === 'nobody' || who === 'self', flick = pale ? (.55 + .35 * Math.sin(RT * 13) * Math.sin(RT * 3.1)) : 1;
    const echoes = [[t - s.rate * .5, .18], [t - s.rate * .25, .3], [t, .92]];
    for (const [et, ea] of echoes) {
      const g = ghostAt(tr, et); if (!g) continue; if (ea < .9 && !g.mv) continue;
      a.x = g.x; a.y = g.y; a.f = g.f; a.pose = g.pose; a.face = g.face || (pale ? 'flat' : null); a.moving = g.mv; a.run = g.run; a.ph = Math.abs(g.x) * (g.run ? .1 : .13); a.col = pale ? PALE : null; a.clipCol = pale ? PALE : null;
      a.gaze = null; a.lookX = 0; a.lookY = 0; a.blinkT = 2; if (kind === 'june' && s === TRACES.ruins && et > tm(23, 34)) a.bracelet = true;
      Pen.A = ea * g.fade * k * flick; Pen.tint = col; Pen.noFill = true; Pen.boil = Math.floor(RT * 5);
      if (ea > .9) Pen.glow(a.x, a.y - (TOPS[kind] || 100) * .45, 60, 70, .14 * g.fade * k * flick, hexRGB(col));
      drawPerson(a);
    }
  }
  Pen.tint = null; Pen.noFill = false; Pen.A = 1; c.restore();
  // their words: faint, in their colour, like something written and rubbed out
  for (const w of s.words || []) {
    if (t < w[0] || t > w[1]) continue; const tr = s.tracks.find(q => q.who === w[2]), g = tr && ghostAt(tr, t); if (!g) continue;
    const kind = w[2] === 'nobody' || w[2] === 'self' ? 'vi' : w[2], al = clamp(Math.min(t - w[0], w[1] - t) / .5, 0, 1) * k;
    screenT(); const sz = Math.round(LAY.sz * .8); Hand.write(c, w[3], clamp(SX(g.x), 90, W - 90), SY(g.y - (TOPS[kind] || 100) - 10), sz, null, { align: 'center', col: ghostCol(w[2]), al: al * .75 }); worldT();
  }
}
function hexRGB(h) { return [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)).join(','); }
