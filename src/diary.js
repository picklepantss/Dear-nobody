'use strict';
// The sentences are Cleo's. The person who gets the blue pen disagrees.
const MEMORIES = {
  snap: ['', '', 'draw on your print or tap the caption'],
  curfew: [
    'he said to be home by',
    'nine.',
    'try changing the time',
    'he meant my watch.  - j',
    'ten. he said that’s fine.  - j',
    'no witnesses.  - j'
  ],
  angels: [
    "i promised i'd draw jess",
    'like an angel.',
    'draw horns on jess • or cross it out',
    'you promised!  - j',
    "i'm keeping the horns.  - j",
    "that's a self portrait, cleo.  - j"
  ],
  late: [
    'i waited outside for',
    'two whole minutes.',
    'two? scratch that out.',
    'you counted??  - j',
    'okay. possibly forty.  - j',
    'i was looking for my other foot.  - j'
  ],
  flyer: [
    'this is the true story of',
    'how i saved jess.',
    'cross out cleo’s version',
    'i peeled you off a pizza ad.  - j',
    'how a pizza saved US.  - j',
    'that was my good side.  - j'
  ],
  rain: [
    'i was minding my own business.',
    'jess started it.',
    'cross it out to splash her first',
    'my socks would like a word.  - j',
    'check whose shoes are wet.  - j',
    "you're going in next.  - j"
  ],
  booth: [
    'at the arcade, we got',
    'one normal picture.',
    'ruin the picture',
    'grandma gets a copy.  - j',
    'make that zero.  - j',
    "i'm putting this in my locker.  - j"
  ],
  pizza: [
    'he waved at me. i was',
    'completely normal.',
    'scratch that out to hide behind jess',
    'sure. then you waved at a bin.  - j',
    'she hid behind me.  - j',
    'he saw you anyway.  - j'
  ],
  water: [
    'the gate was open.',
    'we stayed dry.',
    'cross out the line to get in',
    'still got our shoes on.  - j',
    'your socks are in my bag.  - j',
    'you look good in goggles.  - j'
  ],
  bus: [
    'she gave me the left earbud.',
    'she hates this song.',
    'draw a cord from ear to ear',
    'you know the words too.  - j',
    'i hate how you sing it.  - j',
    "left one's broken, sorry.  - j"
  ],
  home: [
    'dear nobody,',
    'nothing happened.',
    'turn back through tonight',
    'then why are we out of paper?  - j',
    'fine. a little bit happened.  - j',
    'keep this one. please.  - j'
  ]
};
const DIARY_KEY = 'dear-nobody.shared.v2';
const book = { open: false, saved: null, ink: 0, undo: [], time: 0 };
const PENS = ['#b52d46', '#234a8d', '#296653', '#30263e'];
const CHALK_INK = ['#ff8899', '#85deff', '#b6f799', '#ffe9bc'];
try {
  const s = JSON.parse(localStorage.getItem(DIARY_KEY));
  if (s?.length && s.every(p => MEMORIES[p.key] && Array.isArray(p.strokes))) book.saved = s;
} catch {}
function turnTo(key) {
  const n = G.night;
  n.chapter = key;
  let p = n.leaves.find(p => p.key === key);
  if (!p) {
    p = { key, strokes: [], cross: false };
    n.leaves.push(p);
  }
  return p;
}
function keepPage() {
  if (book.old || G.night.finished) {
    book.saved = book.pages;
    try {
      localStorage.setItem(DIARY_KEY, JSON.stringify(book.saved));
    } catch {
      book.noStorage = true;
    }
  } else if (G.night.active) saveWalk();
}
function openBook(old = false) {
  if (book.open) return;
  G.pen = null;
  const current = old ? null : turnTo(G.night.chapter);
  book.open = true;
  book.old = old;
  book.pages = old ? book.saved : G.night.leaves;
  book.read = false;
  book.scroll = 0;
  book.rub = false;
  G.ptr = null;
  if (G.margin) G.margin.drag = null;
  if (!G.lock) G.target = null;
  if (G.night.water) G.night.water.pointer = null;
  changePage(old ? 0 : book.pages.indexOf(current));
  if (!old && G.night.finished) keepPage();
}
function changePage(i) {
  book.index = clamp(i, 0, book.pages.length - 1);
  book.page = book.pages[book.index];
  book.time = 0;
  book.reply = -5;
  book.last = -1;
  book.undo = [];
  book.drag = null;
  book.scroll = 0;
  const k = book.page.key;
  if (k === 'snap') {
    book.actors = [];
    negative(book.page);
    Snd.sfx('page');
    return;
  }
  const [v, j, face, grin] = {
    curfew: ['wave', 'talk', 'wide', 'smug'],
    angels: ['look', 'slouch', 'soft', 'grin'],
    late: ['roll', 'skid', 'dead', 'panic'],
    flyer: ['hero', 'talk', 'smug', 'flat'],
    booth: ['wave', 'proud', 'wide', 'panic'],
    pizza: ['small', 'lip', 'worry', 'grin'],
    water: ['laugh', 'hop', 'happy', 'laugh'],
    rain: ['back', 'tease', 'wide', 'smug'],
    bus: ['hang', 'slouch', 'smile', 'soft'],
    home: ['look', 'slouch', 'soft', 'smile']
  }[k];
  book.actors = [mkActor('cleo', 0, { born: true, pose: v, face }), mkActor('jess', 0, { born: true, pose: j, face: grin, f: -1 })];
  Snd.sfx('page');
}
function closeBook() {
  if (book.drag) bookUp(book.drag.id);
  keepPage();
  book.open = false;
  book.drag = null;
  Snd.sfx('page');
  if (book.old) return;
  if (G.night.finished) {
    prepareCover();
    return;
  }
  if (!G.lock) {
    if (G.jess.born && book.page.reply) {
      kick(G.jess, 0.14);
      G.jess.gaze = { who: G.cleo, until: RT + 1.5 };
    }
    if (!G.night.water && !G.night.cruise) G.hint = { text: 'hold to walk  →', after: RT + 1.3, done: () => G.cleo.moving };
  }
}
function stepBook(dt) {
  book.time += dt;
  const elapsed = book.time - book.reply;
  for (const a of book.actors) stepActor(a, dt);
  if (book.page.reply && elapsed < 2) {
    const tick = Math.floor(elapsed * 19);
    if (tick !== book.last && tick < book.page.reply.length) {
      book.last = tick;
      penSound(7, false);
    }
  }
}
// A dry point scratches faster as the hand moves. Rubbing has a lower, wider sound.
function penSound(speed, rub) {
  if (!Snd.on || !Snd.a) return;
  const t = Snd.a.currentTime;
  if (t - (book.soundAt ?? -1) < 0.029) return;
  book.soundAt = t;
  const force = clamp(speed / 13, 0.27, 1);
  Snd.noise(0.045 + force * 0.032, force * 0.073, rub ? 740 + Math.random() * 340 : 2300 + Math.random() * 1750, rub ? 0.65 : 1.85);
  Snd.noise(0.038, 0.024 * force, rub ? 310 : 840 + Math.random() * 520, 0.9);
}
function wideBook() {
  return W - SAFE.l - SAFE.r > H * 1.19 && H - SAFE.t - SAFE.b < 545;
}
function paperLayout() {
  const wide = wideBook(),
    h = H - SAFE.t - SAFE.b,
    w = W - SAFE.l - SAFE.r;
  const k = Math.min((w - (wide ? 218 : 20)) / 470, wide && book.read ? 1.18 : (h - (wide ? 16 : 174)) / 608, 1.47);
  const overflow = Math.max(0, k * 608 + 16 - h);
  return {
    k,
    x: (W + SAFE.l - SAFE.r - 470 * k) / 2,
    y: SAFE.t + (wide && book.read ? 8 - clamp(book.scroll, 0, overflow) : (h - 608 * k) / 2 - (wide ? 0 : 31)),
    overflow
  };
}
function bookTools() {
  const wide = wideBook(),
    w = W - SAFE.l - SAFE.r,
    h = H - SAFE.t - SAFE.b;
  const words = ['ink', book.rub ? 'pen' : 'rub', 'undo', 'png', book.old ? 'close' : G.night.finished ? 'cover' : G.lock ? 'go on' : 'back'];
  if (wide) words.push(book.read ? 'fit' : 'zoom');
  const width = wide ? 97 : Math.min(w / 5, 116);
  const spacing = Math.min(58, h / 6);
  return words.map((word, i) => ({
    word,
    x: wide ? W - SAFE.r - 51 : (W + SAFE.l - SAFE.r) / 2 + (i - 2) * width,
    y: wide ? SAFE.t + h / 2 + ([1, 2, 3, 4, 5, 0][i] - 2.5) * spacing : H - SAFE.b - 30,
    w: width,
    h: wide ? spacing : 52
  }));
}
function tabs() {
  const wide = wideBook(),
    h = H - SAFE.t - SAFE.b;
  return [-1, 1].map(d => ({ d, x: wide ? SAFE.l + 50 : W / 2 + d * Math.min(126, W * 0.34), y: wide ? SAFE.t + h / 2 + d * 54 : H - SAFE.b - 83 }));
}
function renderBook() {
  const { x, y, k } = paperLayout(),
    wide = wideBook(),
    p = book.page;
  const hint = book.noStorage
    ? 'save a png • storage full'
    : book.rub
      ? 'rub ink or the underlined words'
      : p.key === 'bus' && !cord(p)
        ? MEMORIES.bus[2]
        : p.key === 'home' && p.reply
          ? MEMORIES.home[2]
          : p.reply
            ? 'try rubbing out what jess wrote'
            : MEMORIES[p.key][2];
  const turn = clamp(book.time / 0.23, 0, 1);
  ctx.save();
  ctx.translate(x + (1 - turn) ** 3 * W * 0.15, y);
  ctx.rotate((1 - turn) ** 2 * 0.037);
  ctx.scale(k, k);
  ctx.shadowBlur = 22;
  ctx.shadowColor = '#0a091e';
  ctx.fillStyle = '#736074';
  ctx.fillRect(-5, -2, 478, 615);
  ctx.shadowBlur = 0;
  drawSheet(ctx, false);
  ctx.restore();
  if (!wide) label(hint, W / 2, SAFE.t + 24, clamp(W * 0.07, 22, 30), COL.chalk);
  else {
    const avail = x - SAFE.l - 14;
    if (avail > 87)
      Hand.wrap(ctx, book.read ? 'drag here to scroll' : hint, 22, avail).forEach((l, i) =>
        label(l, SAFE.l + avail / 2, SAFE.t + 30 + i * 21, 22, COL.chalk, avail)
      );
  }
  for (const { x, y, d } of tabs()) if (book.pages[book.index + d]) linkWord(d === 1 ? 'next →' : '← prev', x, y, 23, COL.blue, 80);
  label(book.index + 1 + ' / ' + book.pages.length, wide ? SAFE.l + 50 : W / 2, wide ? (H + SAFE.t - SAFE.b) / 2 : H - SAFE.b - 82, 23, COL.pencil);
  bookTools().forEach(({ word, x, y, w }, i) =>
    linkWord(word, x, y, clamp(W * 0.071, 22, 31), i === 0 ? CHALK_INK[book.ink] : i === 4 ? COL.green : i === 1 && book.rub ? LIT : COL.chalk, w - 6)
  );
}
function tape(c, x, y, w) {
  c.fillStyle = '#e4c48bc1';
  c.fillRect(x, y, w, 21);
  c.fillStyle = '#fffaed88';
  for (let i = 2; i < w; i += 6) c.fillRect(x + i, y, 2, 21);
}
function lettering(c, text, x, y, size, color, max = 388) {
  c.font = size + 'px ' + HAND;
  c.fillStyle = color;
  c.textBaseline = 'alphabetic';
  c.fillText(text, x, y, max);
}
function drawSheet(c, exporting) {
  if (book.page.key === 'snap') return printShot(c, book.page, exporting);
  const p = book.page,
    words = MEMORIES[p.key],
    age = exporting ? 9 : book.time - book.reply;
  c.save();
  c.beginPath();
  c.rect(0, 0, 470, 608);
  c.clip();
  c.fillStyle = '#fff4da';
  c.fillRect(0, 0, 470, 608);
  c.fillStyle = '#829ccd59';
  for (let y = 79; y < 608; y += 40) c.fillRect(0, y, 470, 1.2);
  c.fillStyle = '#de6d7e78';
  c.fillRect(38, 0, 1.6, 608);
  const r = mulberry(73);
  for (let i = 0; i < 1400; i++) {
    c.fillStyle = i % 2 ? '#a777371e' : '#ffffff70';
    c.fillRect(r() * 470, r() * 608, r() * 2, 0.9);
  }
  for (let y = 45; y < 608; y += 74) {
    c.fillStyle = '#232138';
    c.beginPath();
    c.arc(16, y, 6, 0, TAU);
    c.fill();
  }
  const ink = '#302640';
  lettering(c, p.key === 'home' ? '9:16 pm' : 'friday, july 14', 53, 51, 30, ink);
  if (p.ten) lettering(c, 'plenty of time.  – j', 164, 54, 25, PENS[1], 194);
  if (!p.figures?.length || p.skyline) lettering(c, '— ' + (book.index + 1) + ' —', 372, 50, 24, PENS[0], 82);
  lettering(c, words[0], 54, 112, 36, ink);
  c.font = '40px ' + HAND;
  const width = (p.width = Math.min(386, c.measureText(words[1]).width));
  if (!p.removed) lettering(c, words[1], 54, 153, 40, ink, 386);
  else {
    c.globalAlpha = 0.11;
    lettering(c, words[1], 54, 153, 40, ink, 386);
    c.globalAlpha = 1;
  }
  c.fillStyle = '#b52d4699';
  c.fillRect(54, 160, width, 1.6);
  // A dark, moving chalk sketch taped to a lined leaf.
  c.save();
  c.translate(246, 324);
  c.rotate(-0.019);
  c.shadowColor = '#36234570';
  c.shadowBlur = 6;
  c.shadowOffsetY = 4;
  c.fillStyle = '#fffdf3';
  c.fillRect(-201, -137, 402, 274);
  c.restore();
  const g = c.createLinearGradient(0, 195, 0, 445);
  g.addColorStop(0, '#191d40');
  g.addColorStop(0.65, p.key === 'water' ? '#216078' : p.key === 'pizza' ? '#754055' : '#484569');
  g.addColorStop(1, '#202339');
  c.save();
  c.beginPath();
  c.rect(53, 196, 386, 249);
  c.clip();
  c.fillStyle = g;
  c.fillRect(53, 196, 386, 249);
  for (let i = 0; i < 64; i++) {
    c.fillStyle = '#fff6ca99';
    c.fillRect(53 + r() * 386, 198 + r() * 173, 2, 2);
  }
  if (p.skyline) {
    valley(c, 53, 251, 386, 194, book.time, 0);
    const fs = skyPages({ leaves: book.pages }).slice(-7);
    fs.forEach((f, i) =>
      drawFigure(
        c,
        f,
        246 + (i - (fs.length - 1) / 2) * Math.min(52, 349 / fs.length),
        222 + Math.sin(i * 4) * 4,
        Math.min(36, 270 / fs.length),
        book.time
      )
    );
  } else drawKeepsake(c, p, r);
  if (p.key === 'booth')
    for (let x = 54; x < 444; x += 29) {
      c.fillStyle = '#db9cad36';
      c.fillRect(x, 196, 9, 249);
    }
  if (p.key === 'water')
    for (let i = 0; i < 60; i++) {
      c.fillStyle = '#80ebff80';
      c.fillRect(52 + r() * 380, 351 + r() * 92, 7 + r() * 20, 1.3);
    }
  const prev = { c: Pen.c, base: Pen.base, baseInv: Pen.baseInv, world: Pen.world, worldInv: Pen.worldInv, k: Pen.k, fade: Pen.fade, boil: Pen.boil };
  const sheet = c.getTransform();
  Object.assign(Pen, { c, world: sheet, worldInv: sheet.inverse(), fade: 1, boil: Math.floor(book.time * 3) });
  for (const [i, a] of book.actors.entries()) {
    c.save();
    c.translate(i ? 334 : 150, 493);
    c.scale(2.15, 2.15);
    Pen.base = c.getTransform();
    Pen.baseInv = Pen.base.inverse();
    Pen.k = Pen.base.a;
    drawActor(a);
    c.restore();
    const scribbles = p.portraits?.[a.id];
    if (scribbles) {
      const h = headAt(a);
      c.save();
      c.translate(h.x, h.y);
      c.scale(2.15, 2.15);
      for (const s of scribbles) inkLine(c, s.xy, CHALK_INK[s.ink], 1.9);
      c.restore();
    }
  }
  Object.assign(Pen, prev);
  if (p.key === 'bus') {
    for (const [i, a] of book.actors.entries()) {
      const h = headAt(a),
        x = h.x + (i ? 24 : -24),
        y = h.y + 10;
      c.fillStyle = '#fff3ce';
      c.beginPath();
      c.arc(x, y, 7, 0, TAU);
      c.fill();
      inkLine(c, [x, y, x, y + 13], '#fff3ce', 5);
      if (cord(p)) {
        const t = (book.time * 0.47 + i * 0.44) % 1;
        lettering(c, '♪', x + Math.sin(t * 5) * 11, y - 62 - t * 37, 30, COL.blue);
      }
    }
  }
  c.restore();
  tape(c, 67, 180, 83);
  tape(c, 337, 435, 83);
  lettering(c, 'cleo', 118, 481, 28, PENS[2]);
  lettering(c, 'jess', 314, 481, 28, PENS[1]);
  if (p.key === 'pizza' || p.key === 'flyer') {
    c.save();
    c.translate(404, 64);
    c.rotate(0.13);
    c.fillStyle = '#fffef2';
    c.fillRect(-34, -10, 68, 42);
    lettering(c, '2 for 1', -31, 18, 22, PENS[0], 60);
    c.restore();
  }
  if (p.key === 'home' && p.cat) lettering(c, '+ lou', 364, 491, 23, PENS[2]);
  if (p.figures?.length && !p.skyline) {
    const fs = p.figures;
    const span = Math.min(58, 202 / fs.length);
    for (const [i, f] of fs.entries()) drawFigure(c, f, 411 - (fs.length - i - 1) * span, 40, Math.min(span * 0.68, 39), book.time, 1, true);
  }
  for (const stroke of p.strokes) {
    const color = stroke.cord || stroke.who != null ? CHALK_INK[stroke.ink] : PENS[stroke.ink];
    inkLine(c, stroke.xy, color, 3.8);
  }
  if (p.retort) for (const xy of p.retort) inkLine(c, xy, CHALK_INK[1], 4, clamp(age * 2.5, 0, 1));
  if (p.reply) {
    c.save();
    c.translate(57, 548);
    c.rotate(-0.041);
    c.font = '35px ' + HAND;
    const w = Math.min(c.measureText(p.reply).width, 384);
    c.beginPath();
    c.rect(-4, -43, 8 + w * clamp((age * 19) / p.reply.length, 0, 1), 56);
    c.clip();
    lettering(c, p.reply, 0, 0, 35, PENS[1], 384);
    c.restore();
  }
  if (p.key === 'home' && p.echo) lettering(c, p.echo, 56, 590, 27, PENS[2]);
  c.restore();
}
function inkLine(c, points, color, width, f = 1) {
  const len = Math.min(points.length, 2 * Math.ceil((points.length * f) / 2));
  if (len < 2) return;
  c.lineWidth = width;
  c.strokeStyle = color;
  c.lineCap = c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(points[0], points[1]);
  c.lineTo(points[0] + 0.2, points[1]);
  for (let i = 2; i < len; i += 2) c.lineTo(points[i], points[i + 1]);
  c.stroke();
}
function pagePoint(x, y) {
  const l = paperLayout();
  return [Math.round((x - l.x) / l.k), Math.round((y - l.y) / l.k)];
}
function undoInk() {
  if (book.drag || !book.undo.length) return;
  Object.assign(book.page, book.undo.pop());
  Snd.sfx('erase');
  syncMarks();
  keepPage();
}
function bookDown(x, y, id) {
  if (book.drag) return;
  const i = bookTools().findIndex(a => Math.abs(x - a.x) <= a.w / 2 && Math.abs(y - a.y) <= a.h / 2);
  if (i !== -1) {
    if (i === 0) {
      book.rub = false;
      book.ink = (book.ink + 1) % 4;
    }
    if (i === 1) book.rub = !book.rub;
    if (i === 2) undoInk();
    if (i === 3) savePNG();
    if (i === 4) closeBook();
    if (i === 5) {
      book.read = !book.read;
      book.scroll = 0;
    }
    return;
  }
  for (const t of tabs()) if (book.pages[book.index + t.d] && Math.abs(t.x - x) < 46 && Math.abs(t.y - y) < 23) return changePage(book.index + t.d);
  if (book.read && wideBook() && x < paperLayout().x) {
    book.drag = { id, from: y, offset: book.scroll };
    return;
  }
  const [a, b] = pagePoint(x, y);
  if (a < 0 || a > 470 || b < 0 || b > 608) return;
  const p = book.page;
  if (p.key === 'snap' && b >= 483 && b <= 532) return writeCaption();
  book.undo.push(
    structuredClone({
      portraits: p.portraits,
      strokes: p.strokes,
      removed: p.removed,
      retort: p.retort,
      returnTo: p.returnTo,
      reply: p.reply,
      cross: p.cross
    })
  );
  if (book.undo.length > 20) book.undo.shift();
  const stroke = { ink: book.ink, xy: [] };
  book.drag = { id, stroke, rub: book.rub, length: 0 };
  if (!book.rub) p.strokes.push(stroke);
  bookMove(x, y, id);
}
function grazes(xy, x, y, r) {
  // Check line segments too. Two fast swipes can cross without sharing a sample.
  for (let i = 0; i < xy.length; i += 2) {
    const x0 = xy[i],
      y0 = xy[i + 1],
      dx = (xy[i + 2] ?? x0) - x0,
      dy = (xy[i + 3] ?? y0) - y0;
    const f = clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    if ((x - x0 - f * dx) ** 2 + (y - y0 - f * dy) ** 2 <= r * r) return true;
  }
  return false;
}
function bookMove(x, y, id) {
  const d = book.drag,
    p = book.page;
  if (!d || d.id !== id) return;
  if (d.from != null) {
    book.scroll = clamp(d.offset + d.from - y, 0, paperLayout().overflow);
    return;
  }
  const [a, b] = pagePoint(x, y),
    xy = d.stroke.xy;
  if (a < 0 || a > 470 || b < 0 || b > 608) return;
  const dist = xy.length ? Math.hypot(a - xy.at(-2), b - xy.at(-1)) : 4;
  if (dist < 1.6) return;
  const x0 = xy.at(-2) ?? a,
    y0 = xy.at(-1) ?? b;
  xy.push(a, b);
  d.length += dist;
  penSound(dist, d.rub);
  const steps = Math.ceil(dist / 8);
  for (let j = 1; j <= steps; j++) {
    const px = lerp(x0, a, j / steps),
      py = lerp(y0, b, j / steps);
    if (p.key !== 'snap' && px > 48 && px < 62 + (p.width || 300) && py > 118 && py < 171) {
      d.hit = true;
      if (d.rub) {
        p.removed = true;
        p.cross = true;
      }
    }
    if (d.rub) {
      p.strokes = p.strokes.filter(s => !grazes(s.xy, px, py, 16));
      if (p.portraits)
        for (const actor of book.actors) {
          const h = headAt(actor);
          const marks = p.portraits[actor.id];
          if (marks) p.portraits[actor.id] = marks.filter(s => !grazes(s.xy, (px - h.x) / 2.15, (py - h.y) / 2.15, 7.5));
        }
      if (py > 505 && py < 562 && p.reply) {
        d.cheek = true;
        p.reply = null;
      }
      if (p.retort?.some(path => grazes(path, px, py, 15))) {
        p.retort = null;
        p.returnTo = null;
      }
    }
  }
}
function bookUp(id) {
  const d = book.drag;
  if (!d || d.id !== id) return;
  book.drag = null;
  if (d.from != null) return;
  const p = book.page,
    words = MEMORIES[p.key],
    xy = d.stroke.xy;
  if (!xy.length) return;
  if (p.key === 'snap') {
    keepPage();
    return;
  }
  const [x, y] = xy;
  const who = x < 240 ? 0 : 1;
  const h = headAt(book.actors[who]);
  const onHead = Math.abs(x - h.x) < 78 && y > 185 && y < h.y + 50;
  if (d.rub) {
    if (p.key === 'bus' && !cord(p) && p.reply?.includes('ONE more')) p.reply = null;
    if (d.cheek) answerInk('i can still read it.  - j');
    else if (d.hit) answerInk(words[4]);
    p.cross = !!(p.removed || p.strokes.some(s => s.strike));
    if (!p.cross && p.reply === words[4]) answerInk(words[3]);
  } else if (d.hit && d.length > 23) {
    d.stroke.strike = true;
    p.cross = true;
    answerInk(words[4]);
    if (p.key === 'angels') revenge(1, true);
  } else if (p.key === 'bus' && joinsEars(xy)) {
    d.stroke.cord = true;
    // Connect the player's end points to the little white earpieces.
    const ears = book.actors.map((a, i) => {
      const h = headAt(a);
      return [h.x + (i ? 24 : -24), h.y + 22];
    });
    if (xy[0] > xy.at(-2)) ears.reverse();
    xy.unshift(...ears[0]);
    xy.push(...ears[1]);
    answerInk('okay ONE more time.  - j');
    Snd.sfx('flick');
  } else if (onHead && d.length > 7) {
    const fits = xy.every((v, i) => Math.abs(v - (i % 2 ? h.y : h.x)) < 125);
    if (fits) {
      d.stroke.who = who;
      d.stroke.mark = xy.map((v, i) => (v - (i % 2 ? h.y : h.x)) / 2.15);
      if (who === 1) {
        const high = xy.some((v, i) => i % 2 && v < h.y - 32);
        answerInk(high ? 'if i get horns, so do you.  - j' : 'hold still. my turn.  - j');
        revenge(0, high);
      } else {
        answerInk(words[5]);
        revenge(1, false);
      }
    }
  } else if (d.length > 20 && !p.reply) answerInk(words[3]);
  syncMarks();
  keepPage();
}
function answerInk(text) {
  const p = book.page;
  if (p.reply === text) return;
  p.reply = text;
  book.reply = book.time;
  book.last = -1;
  for (const [i, a] of book.actors.entries()) {
    a.face = i ? 'laugh' : 'wide';
    kick(a, i ? 0.2 : -0.13);
    a.blinkT = 0.13 + i * 0.12;
  }
}
function revenge(who, horns) {
  const p = book.page,
    h = headAt(book.actors[who]);
  p.returnTo = who;
  const paths = horns
    ? [
        [-34, -36, -48, -54, -44, -74, -34, -59, -16, -49],
        [15, -49, 33, -61, 40, -76, 43, -55, 33, -36]
      ]
    : [[-32, 15, -23, 20, -9, 9, 0, 15, 11, 10, 24, 19, 34, 13, 30, 23, 14, 21, 0, 18, -16, 23, -30, 20]];
  p.retort = paths.map(xy => xy.map((v, i) => v + (i % 2 ? h.y : h.x)));
}
function syncMarks() {
  if (book.old || book.page.key === 'snap') return;
  const p = book.page;
  if (p.key === 'bus') syncSong(p);
  for (const [i, a] of book.actors.entries()) {
    const lines = p.strokes.filter(s => s.who === i).map(s => ({ xy: s.mark, ink: s.ink }));
    lines.push(...(p.portraits?.[a.id] || []));
    if (p.returnTo === i && p.retort) {
      const h = headAt(a);
      for (const xy of p.retort) lines.push({ xy: xy.map((v, j) => (v - (j % 2 ? h.y : h.x)) / 2.15), ink: 1 });
    }
    if (lines.length || G.night.marks[a.id]?.key === p.key) G.night.marks[a.id] = { key: p.key, lines };
  }
}
// Turn the same hand-drawn wire into a loose, moving cord on the street.
function cord(p) {
  return p?.strokes.findLast(s => s.cord);
}
function joinsEars(xy) {
  const [a, b] = book.actors.map(headAt);
  const touches = (q, x, y) => Math.hypot(x - q.x, y - q.y) < 78;
  return (touches(a, xy[0], xy[1]) && touches(b, xy.at(-2), xy.at(-1))) || (touches(b, xy[0], xy[1]) && touches(a, xy.at(-2), xy.at(-1)));
}
function syncSong(p) {
  const s = cord(p);
  G.night.listening = s ? (s.ink % 2 ? 1 : 2) : 0;
  Music.bpm = s ? 84 : 60;
}
function drawCord() {
  const n = G.night;
  if (!n.listening) return;
  const s = cord(n.leaves.find(p => p.key === 'bus'));
  if (!s) return;
  const ear = a => {
    const h = headAt(a);
    return { x: h.x - 11 * a.f, y: h.y - 2 };
  };
  const xy = s.xy,
    a = ear(G.cleo),
    b = ear(G.jess);
  const start = xy[0] < xy.at(-2) ? a : b,
    end = start === a ? b : a;
  const path = [];
  for (let i = 0; i < xy.length; i += 2) {
    const f = i / (xy.length - 2),
      sway = Math.sin(f * Math.PI);
    const dx = xy[i] - lerp(xy[0], xy.at(-2), f),
      dy = xy[i + 1] - lerp(xy[1], xy.at(-1), f);
    const x = lerp(start.x, end.x, f) + dx * 0.16 * (start.x < end.x ? 1 : -1);
    const drop = Math.sqrt(sway) * (22 + Math.sin(RT * 5 + f) * 2);
    path.push(x, lerp(start.y, end.y, f) + 6 + dy * 0.18 + drop);
  }
  inkLine(ctx, path, '#161529', 3);
  inkLine(ctx, path, CHALK_INK[s.ink], 1.65);
  for (const q of [a, b]) {
    inkLine(ctx, [q.x, q.y + 3, q.x, q.y + 7], COL.chalk, 2.7);
    Pen.dot(q.x, q.y + 3, 2.6, COL.chalk);
  }
}
function wearInk(a) {
  const mark = G.night.marks[a.id];
  if (!mark?.lines.length || !a.headM) return;
  const h = headAt(a);
  ctx.save();
  ctx.setTransform(Pen.world);
  ctx.translate(h.x, h.y);
  const s = Math.hypot(a.headM.a, a.headM.b);
  ctx.scale(s, s);
  ctx.rotate(Math.atan2(a.headM.b * a.f, a.headM.a * a.f));
  for (const stroke of mark.lines) {
    const f = stroke.counter && G.counter?.id === a.id ? clamp((RT - G.counter.at) * 1.9, 0, 1) : 1;
    if (f > 0 && f < 1) penSound(6, false);
    inkLine(ctx, stroke.xy, '#1a172a', 3.6, f);
    inkLine(ctx, stroke.xy, CHALK_INK[stroke.ink], 2.22, f);
  }
  ctx.restore();
}
function savePNG() {
  const canvas = document.createElement('canvas');
  canvas.width = 1410;
  canvas.height = 1824;
  const c = canvas.getContext('2d');
  c.scale(3, 3);
  drawSheet(c, true);
  const a = document.createElement('a');
  a.download = 'friday-' + (book.index + 1) + '.png';
  a.href = canvas.toDataURL();
  a.click();
}
// A strip of the page comes into the street. Carry the actual gesture back onto the leaf.
function marginLayout() {
  const w = Math.min(470, W - SAFE.l - SAFE.r - 26),
    s = Math.min(w / 428, (H - SAFE.b - SAFE.t) / 412, 1);
  return { x: (W + SAFE.l - SAFE.r) / 2, y: LAY.tall ? H - SAFE.b - 89 * s : SAFE.t + Math.max(78, 112 * s), s };
}
function drawMargin() {
  const m = G.margin,
    p = m.p,
    [first, line, tip] = MEMORIES[p.key],
    { x, y, s } = marginLayout(),
    c = ctx;
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.rotate(-0.018);
  c.shadowBlur = 11;
  c.shadowColor = '#100e29';
  c.fillStyle = '#fff3d5';
  c.beginPath();
  c.moveTo(-209, -65);
  c.lineTo(207, -65);
  for (let i = 0; i < 16; i++) c.lineTo(208 + hf(i + 2) * 6, -65 + i * 8);
  c.lineTo(208, 59);
  c.lineTo(-211, 59);
  c.closePath();
  c.fill();
  c.shadowBlur = 0;
  c.fillStyle = '#83a0c54a';
  for (let i = 0; i < 3; i++) c.fillRect(-209, -24 + i * 38, 418, 1.5);
  c.fillStyle = '#d6536877';
  c.fillRect(-190, -65, 1.5, 124);
  tape(c, -52, -74, 104);
  lettering(c, first, -177, -30, 30, '#312b47', 366);
  lettering(c, line, -177, 9, 36, '#312b47', 362);
  c.font = '36px ' + HAND;
  m.w = Math.min(c.measureText(line).width, 362);
  c.fillStyle = PENS[0];
  c.fillRect(-177, 14, m.w, 1.5);
  for (const s of p.strokes)
    if (s.margin && !s.strike)
      inkLine(
        c,
        s.xy.map((v, i) => (i % 2 ? v - 140 : (v - 54) / 1.08 - 177)),
        PENS[0],
        4
      );
  if (p.cross) {
    const stroke = p.strokes.find(s => s.strike);
    if (stroke)
      inkLine(
        c,
        stroke.xy.map((v, i) => (i % 2 ? v - 140 : (v - 54) / 1.08 - 177)),
        PENS[0],
        4
      );
    else inkLine(c, [-180, 0, -178 + m.w, 2], PENS[0], 4);
  } else if (m.drag) inkLine(c, m.xy, PENS[0], 4);
  const reply = p.reply || MEMORIES[p.key][4];
  if (p.cross && m.writtenAt != null) {
    const count = Math.floor((RT - m.writtenAt) * 32);
    if (count < reply.length && m.tick !== count) {
      penSound(8, false);
      m.tick = count;
    }
    c.beginPath();
    c.rect(-181, 19, 375 * clamp(count / reply.length, 0, 1), 38);
    c.clip();
  }
  lettering(c, p.cross ? reply : tip, -177, 46, 26, p.cross ? PENS[1] : PENS[0], 364);
  c.restore();
}
function marginPoint(x, y) {
  const l = marginLayout();
  return [(x - l.x) / l.s, (y - l.y) / l.s];
}
function marginDown(x, y, id) {
  const m = G.margin,
    [a, b] = marginPoint(x, y);
  if (m.p.cross || Math.abs(a) > 225 || Math.abs(b) > 72) return;
  m.drag = { id };
  m.xy = [a, b];
  penSound(7, false);
}
function marginMove(x, y, id) {
  const m = G.margin;
  if (m.drag?.id !== id) return;
  const [a, b] = marginPoint(x, y),
    xy = m.xy,
    d = Math.hypot(a - xy.at(-2), b - xy.at(-1));
  if (d < 2) return;
  xy.push(clamp(a, -205, 206), clamp(b, -62, 55));
  penSound(d, false);
}
function marginUp(id) {
  const m = G.margin;
  if (m.drag?.id !== id) return;
  m.drag = null;
  const p = m.p;
  let xy = m.xy;
  const xs = xy.filter((v, i) => i % 2 === 0);
  const tap = Math.max(...xs) - Math.min(...xs) < 24;
  if (tap) xy = m.xy = [-181, 4, -115, -2, -174 + m.w, 1];
  const hit = tap || xy.some((x, i) => i % 2 === 0 && x >= -198 && x < m.w - 136 && Math.abs(xy[i + 1]) < 29) || grazes(xy, -177 + m.w * 0.5, -2, 26);
  p.strokes.push({ ink: 0, margin: true, strike: hit, xy: xy.map((a, i) => (i % 2 ? 140 + a : 54 + (a + 177) * 1.08)) });
  if (!hit) {
    m.xy = null;
    keepPage();
    return;
  }
  if (p.key === 'late') G.scribbled = RT;
  p.cross = true;
  p.reply = MEMORIES[p.key][4];
  m.writtenAt = RT;
  Snd.sfx('draw');
  kick(G.jess, 0.16);
  kick(G.cleo, -0.12);
}
// Things that got stuck between the pages. All coordinates are on the paper.
function drawKeepsake(c, p, r) {
  const cream = '#ffe3a6',
    pink = '#ffa9b0',
    sky = '#94dbff';
  const line = (xy, color = cream, w = 2.6) => inkLine(c, xy, color, w);
  const ring = (x, y, rx, ry, color = cream, w = 2) => {
    const pts = [];
    for (let i = 0; i < 31; i++) {
      const a = (i * TAU) / 30;
      pts.push(x + Math.cos(a) * rx + r(), y + Math.sin(a) * ry + r());
    }
    line(pts, color, w);
  };
  c.save();
  switch (p.key) {
    case 'angels':
      for (const [x, y] of [
        [104, 230],
        [228, 275],
        [397, 342],
        [228, 391],
        [282, 220]
      ]) {
        line([x - 10, y, x - 2, y - 2, x, y - 16, x + 3, y - 2, x + 9, y, x + 2, y + 2, x, y + 12, x - 2, y + 2, x - 10, y], cream, 1.7);
      }
      break;
    case 'late':
      ring(243, 264, 44, 43);
      ring(241, 263, 40, 42, cream, 1);
      line([236, 239, 242, 264, 264, 267], pink, 4);
      for (let i = 0; i < 12; i++)
        line(
          [
            243 + 32 * Math.cos((i * TAU) / 12),
            264 + 32 * Math.sin((i * TAU) / 12),
            243 + 36 * Math.cos((i * TAU) / 12),
            264 + 36 * Math.sin((i * TAU) / 12)
          ],
          cream
        );
      lettering(c, 'tick.', 210, 347, 29, sky);
      break;
    case 'flyer':
      for (let i = 0; i < 24; i++) {
        const a = (i * TAU) / 24,
          d = 100 + r() * 40;
        line([166 + Math.cos(a) * d, 324 + Math.sin(a) * d, 166 + Math.cos(a) * 280, 324 + Math.sin(a) * 280], '#ffc27b80', 1 + r() * 5);
      }
      c.translate(348, 232);
      c.rotate(0.13);
      lettering(c, 'our hero!', -76, 8, 31, cream);
      break;
    case 'pizza':
      c.shadowBlur = 11;
      c.shadowColor = '#ff6346';
      line([125, 248, 123, 206, 364, 211, 363, 245, 125, 248], pink, 3);
      lettering(c, "LOU'S   PIZZA", 157, 238, 34, cream, 182);
      for (let x = 50; x < 450; x += 29) line([x, 249, x + 14, 263, x + 28, 249], '#f8a69690', 2);
      line([243, 322, 223, 306, 222, 293, 231, 289, 242, 300, 250, 290, 259, 292, 263, 301, 243, 322], pink, 3);
      break;
    case 'rain':
      for (let i = 0; i < 65; i++) {
        const x = 55 + r() * 400,
          y = 196 + ((r() * 260 + book.time * 65) % 260);
        line([x, y, x - 6, y + 16], '#c2eeff7f', 1.3);
      }
      for (let i = -3; i <= 3; i++) {
        const x = 240 + i * 12,
          y = 412 - r() * 48;
        line([240 + i * 6, 445, x, y, x + i * 6, y + 6], sky, 2);
        ring(x, y - 14, 2, 5, sky);
      }
      break;
    case 'water':
      line([58, 273, 440, 274], sky, 2);
      for (const x of [213, 255]) line([x, 256, x - 6, 237, x - 18, 237, x - 25, 248, x - 23, 321], sky, 3);
      for (let i = 0; i < 3; i++) line([190, 277 + i * 15, 232, 278 + i * 15], sky);
      for (const [x, y] of p.ripples || []) {
        ring(55 + 380 * x, 263 + 176 * y, 6, 2, '#c1ffa6aa', 1.4);
        ring(435 - 380 * x, 263 + 176 * y, 6, 2, '#99e8ffbb', 1.4);
      }
      break;
    case 'booth':
      for (let x = 59; x < 438; x += 21) {
        c.fillStyle = '#fff2cc';
        c.fillRect(x, 201, 12, 9);
        c.fillRect(x, 430, 12, 9);
      }
      lettering(c, 'take 4', 211, 245, 31, pink);
      break;
    case 'bus':
      c.fillStyle = '#151730';
      c.fillRect(192, 340, 112, 70);
      line([192, 340, 303, 342, 302, 410, 191, 408, 192, 340], sky);
      c.fillStyle = cream;
      c.fillRect(200, 349, 95, 32);
      lettering(c, 'J + C   vol. 1', 204, 369, 22, '#302640', 88);
      for (const x of [222, 272]) ring(x, 390, 8, 8, cream);
      line([221, 399, 272, 399], cream, 1.5);
      break;
    case 'home':
      ring(246, 239, 26, 26, '#ffe2a574', 2);
      c.fillStyle = '#fff1bd38';
      c.beginPath();
      c.arc(246, 239, 26, 0, TAU);
      c.fill();
      for (let x = 44; x < 445; x += 73) {
        const y = 310 + r() * 35;
        line([x, 437, x, y, x + 35, y - 37, x + 73, y, x + 73, 436], '#b1a6cb98', 2);
        c.fillStyle = '#ffc68091';
        c.fillRect(x + 20, y + 10, 25, 32);
        line([x + 33, y + 10, x + 33, y + 42], '#403044', 1.5);
      }
      if (p.cat) {
        c.fillStyle = '#171930';
        c.beginPath();
        c.ellipse(243, 432, 32, 40, 0, 0, TAU);
        c.fill();
        line([212, 430, 217, 377, 236, 397, 250, 397, 269, 375, 273, 429], cream);
        for (const x of [231, 254]) ring(x, 415, 4, 5, cream, 3);
      }
  }
  c.restore();
}
