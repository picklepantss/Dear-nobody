'use strict';
// the people. each one is a dark solid shape with a thick chalk edge, so they read from across the room.
// faces are big and simple: round chalk eyes with pupils that look at things, short brows, one mouth.
// drawn in "units": cleo is about 100 tall. feet at (0,0), up is negative, and facing right (+x) is forward.
// bodies are posed, not placed by hand: a pose is a few numbers (lean, where the hands and feet are, head tilt).
// pose() says where the body is going; a spring per number gets it there, overshoots a little and settles.
// the head is a beat slower than the body and the hands a beat quicker, so nothing moves all in one piece.
// hair, laces, drawstrings and held shoes trail behind in street space (trail, rope), so they keep going when the body stops.

let LOOK = 0; // 1: outlines in each thing's own colour (the look). 0: all white outlines, as it was. 2: coloured outlines and no strokes inside
const mixC = (a, b, t) => {
  const h = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)),
    A = h(a),
    B = h(b);
  return (
    '#' +
    A.map((v, i) =>
      Math.round(v + (B[i] - v) * t)
        .toString(16)
        .padStart(2, '0')
    ).join('')
  );
};
const OL = col => (LOOK ? mixC(col, COL.chalk, 0.25) : undefined);
const CF = 0; // colour under a piece of clothing or hair, beneath the strokes. 0.35 was tried and the owner said it looked bad
const UN = col => mixC(COL.dark, col, CF);
const HA = al => (LOOK === 2 ? 0.001 : al);
let FDT = 1 / 60; // how much time this frame covers (main.js sets it). hair and laces move by it

// ---------- the rig: the rest pose of each person, and their key poses ----------
// cleo: hands are where the sleeve cuffs go, in her own units. jess: feet (fB back, fF front) and hands, from her feet. dad: hands, wrench angle
const RIG = {
  cleo: { lean: 0, ht: 0, cr: 0, hFx: 5, hFy: -42, hBx: -3, hBy: -42, wag: 0, tq: 0, st: 0, ff: 0, fb: 0, arch: 0, ak: 0, lf: 0, lb: 0, sit: 0 }, // sit: sitting on the ground, the knees up (her legs bend at the knee properly then) // lf/lb: front/back foot lifted (a rung, a step). tq: her face turned three-quarters to you. st: feet planted wide. ff/fb: front foot forward, back foot back. arch: chest out. ak: back hand on her hip, elbow out
  jess: {
    lean: -0.02,
    ht: -0.02,
    cr: 0,
    hip: 0,
    fBx: -6,
    fBy: 0,
    fBa: 0,
    fFx: 7,
    fFy: 0,
    fFa: 0,
    hFx: 13,
    hFy: -44,
    hBx: -13,
    hBy: -44,
    hx: 0,
    hy: 0,
    pk: 0,
    ct: 0,
    sit: 0
  },
  toby: { lean: 0, ht: 0, cr: 0, hFx: 9, hFy: -30, hBx: -9, hBy: -30, fBx: -5, fBy: 0, fFx: 6, fFy: 0, hx: 0 }, // jess's rig, smaller. ct (jess): how far the can in her hand tips
  dad: { lean: 0, ht: 0, cr: 0, hFx: 16, hFy: -48, hBx: -15, hBy: -48, wr: 0, hx: 0 },
  nat: { lean: 0.01, ht: 0, cr: 0, hFx: 8, hFy: -49, hBx: -1, hBy: -49, st: 0, ff: 0, fb: 0, lf: 0, lb: 0, sit: 0, pk: 0, tq: 0 } // natalie: both hands up at her straps. pk: the pack hitched up
};
const QUICK = { ht: 0.55, hx: 0.55, hy: 0.55, hFx: 1.5, hFy: 1.5, hBx: 1.3, hBy: 1.3, wr: 2.2, wag: 2 }; // heads follow, hands lead
const POSES = {
  cleo: {
    pocket: {}, // both hands in the hoodie pocket. how she walks
    hang: { hFx: 12, hFy: -37, hBx: -12, hBy: -37 },
    small: { lean: 0.04, ht: 0.1, hFx: 6, hFy: -43 }, // polite, with a grown-up
    wave: { hFx: 21, hFy: -84, ht: -0.05, wag: 1 },
    inhale: { lean: 0.07, ht: 0.12, cr: 2.5, hFx: 13, hFy: -61 }, // the breath before the yell
    cup: { lean: -0.15, ht: -0.24, hFx: 17, hFy: -70, hBx: -4, hBy: -44 }, // a hand at her mouth, leaning back, yelling up
    look: { lean: -0.06, ht: -0.16 }, // looking up at the windows
    back: { lean: -0.14, ht: -0.05, hFx: 10, hFy: -55, hBx: -9, hBy: -52 }, // whoa: a step back, hands up a little
    laugh: { lean: -0.08, ht: -0.12, hFx: 13, hFy: -66 }, // half a laugh behind her sleeve
    offer: { lean: 0.05, hFx: 25, hFy: -54 }, // an arm out to grab
    brace: { lean: -0.04, cr: 3, hFx: 12, hFy: -52, hBx: -8, hBy: -46 }, // jess is leaning on her
    roll: { ht: -0.14 }, // the eye roll is in the face and the gaze
    crouch: { lean: 0.34, ht: 0.42, cr: 9, st: 2, ff: 3, fb: 2, hFx: 7, hFy: -50, hBx: 3, hBy: -52 }, // the wind-up: down, head down, arms in. hold it
    hero: { lean: -0.16, ht: -0.3, cr: 2, st: 3, ff: 13, fb: 9, arch: 1, ak: 1, tq: 1, hFx: 50, hFy: -94, hBx: -15, hBy: -38 }, // a film poster: lunge, chest out, a fist at the sky, the other on her hip, chin up, turned to you
    shoved: { lean: 0.24, ht: 0.16, hFx: 12, hFy: -48, hBx: 2, hBy: -50 },
    peel: { lean: -0.04, ht: -0.06, st: 3, ff: 9, fb: 6, arch: 0.5, ak: 1, tq: 0.5, hFx: 15, hFy: -76, hBx: -12, hBy: -36 }, // a hand up to her face. slowly
    peeled: { lean: 0.04, ht: 0.06, tq: 0.4, hFx: 17, hFy: -50, hBx: -3, hBy: -42 }, // it's off. she's holding it, a bit away from her
    unsure: { lean: 0.03, ht: 0.1, hFx: 7, hFy: -56, hBx: 1, hBy: -57 }, // her hands find each other in front of her. she isn't sure
    flinch: { lean: 0.16, ht: 0.22, cr: 7, st: 1, hFx: 9, hFy: -62, hBx: 4, hBy: -64 }, // the first hundredth of a second: everything pulls in
    scared: { lean: -0.2, ht: -0.2, cr: -2, st: 4, ff: 4, fb: 5, hFx: 17, hFy: -86, hBx: -4, hBy: -84 }, // out of her skin: arms up, back, feet apart
    clutch: { lean: -0.1, ht: 0.04, cr: 2, st: 2, hFx: 6, hFy: -64, hBx: -2, hBy: -58 }, // a hand on her heart. it is going very fast
    exhale: { lean: 0.05, ht: 0.14, cr: 2.5, hFx: 6, hFy: -60, hBx: -3, hBy: -42 }, // the breath out: shoulders down, the hand still on her chest
    hi: { lean: 0.02, ht: 0.02, hFx: 22, hFy: -80, wag: 0.4 }, // a small wave, the hand by her face, not over her head. polite
    toes: { lean: 0.04, ht: -0.12, cr: -2.2 }, // up on her toes, waiting
    heels: { lean: -0.04, ht: -0.1, cr: 0.8 }, // and back down on her heels
    watch: { lean: 0.05, ht: 0.24, hFx: 15, hFy: -61, hBx: 9, hBy: -60 }, // the wrist up, the sleeve pushed back with the other hand. the time
    beckon: { lean: 0.07, ht: 0.02, hFx: 25, hFy: -58 }, // come on: the hand out...
    beckon2: { lean: 0.05, ht: 0.03, hFx: 17, hFy: -64 }, // ...and in
    pointDn: { lean: 0.1, ht: 0.18, hFx: 26, hFy: -45 }, // a straight arm, pointing down at the shoe
    peer: { lean: 0.15, ht: 0.26, cr: 1 }, // she leans in to look, hands staying in her pocket
    palm: { lean: -0.04, ht: -0.3, hFx: 21, hFy: -56 }, // a hand out, palm up, and a look up: was that a drop?
    sneak: { lean: 0.12, ht: 0.06, cr: -1.5 }, // up on her toes, quiet, hands in her pocket
    stoop: { lean: 0.5, ht: 0.42, cr: 13, st: 2, ff: 4, fb: 3, hFx: 22, hFy: -12, hBx: -2, hBy: -46 }, // down to the ball. two fingers
    holdOut: { lean: -0.04, ht: 0.12, hFx: 24, hFy: -56, hBx: -3, hBy: -44 }, // the wet ball held away from her, between two fingers
    lob: { lean: -0.06, ht: -0.1, cr: 1, hFx: 20, hFy: -78, hBx: -6, hBy: -46 }, // a careful little throw: wrist up...
    lob2: { lean: 0.08, ht: -0.12, hFx: 26, hFy: -70, hBx: -4, hBy: -46 }, // ...and a flick. that's all it gets
    fling: { lean: 0.28, ht: -0.06, cr: 3, st: 3, ff: 9, fb: 5, hFx: 30, hFy: -82, hBx: -14, hBy: -48 }, // a real throw: over, and through, all of her behind it (the wind-up to it is WIND in story.js)
    climb: { lean: 0.04, ht: -0.16, hFx: 14, hFy: -88, hBx: 10, hBy: -72 }, // on the ladder: both hands on the rungs
    gazeUp: { lean: -0.04, ht: -0.2, cr: -0.5 }, // looking at something up high, properly, hands in her pocket
    note: { lean: 0.06, ht: 0.3, cr: 1, hFx: 15, hFy: -60, hBx: 13, hBy: -63 }, // her notebook out, head down, writing it down
    // on the grass. sitG: sat down, knees up, hands on the ground behind her. lie: on her back (the whole figure is turned over, a.tilt,
    // by lieTo in story.js: the rig can't lie down by itself), her hands folded on her middle, legs straight, one foot over the other
    sitG: { lean: -0.12, ht: -0.06, cr: 31, sit: 1, ff: 25, fb: -19, hFx: 12, hFy: -42, hBx: -17, hBy: -33 },
    lie: { lean: 0, ht: -0.04, cr: 0, ff: 2, fb: -3, hFx: 9, hFy: -50, hBx: 7, hBy: -47 },
    lieArm: { lean: 0, ht: -0.04, cr: 0, ff: 2, fb: -3, hFx: 18, hFy: -86, hBx: 7, hBy: -47 }, // a hand up at the sky, the way you do: that one
    dash: { lean: 0.22, ht: 0.04, cr: 2, hFx: 14, hFy: -58, hBx: -8, hBy: -54 }, // running for it: leaning in, the arms out of her pocket at last
    straps: { lean: -0.03, ht: 0.08, cr: 1, hFx: 11, hFy: -60, hBx: -7, hBy: -61 }, // both hands up at her backpack straps, holding on
    puff: { lean: 0.5, ht: 0.32, cr: 8, st: 2, ff: 3, fb: 2, hFx: 17, hFy: -27, hBx: 9, hBy: -28 }, // bent over, hands on her knees, getting her breath
    // following natalie: down behind something (duck), and yanked down by her backpack, a beat late (yanked: the first jerk, off balance)
    // duck: right down, both hands over her mouth (a.hush draws them there), peering over her knees. peekUp: just her eyes over the top, first
    duck: { lean: 0.3, ht: 0.06, cr: 19, st: 2, ff: 5, fb: 3, hFx: 12, hFy: -71, hBx: 8, hBy: -70 },
    peekUp: { lean: 0.22, ht: -0.06, cr: 12, st: 2, ff: 4, fb: 3, hFx: 14, hFy: -60, hBx: 9, hBy: -61 },
    // yanked: hauled back by her hood, off her feet, her feet kicking up (lf, lb), arms out. then she drops into the duck
    yanked: { lean: -0.34, ht: -0.24, cr: 13, st: 2, ff: 9, fb: 2, lf: 15, lb: 7, hFx: 22, hFy: -82, hBx: 4, hBy: -84 },
    // creep: the cartoon tiptoe. leaning in, her hands up at her chest like paws (a.sneak lifts the knees and points the toes)
    creep: { lean: 0.28, ht: -0.04, cr: 4, hFx: 15, hFy: -62, hBx: 9, hBy: -63 },
    sill: { lean: 0.08, ht: 0.04, cr: -2, hFx: 14, hFy: -70, hBx: 7, hBy: -70 } // up on her toes at a window, her hands on the sill, looking in
  },
  jess: {
    stand: {},
    slouch: { lean: -0.03, ht: 0.12, hip: 1, cr: 1, fBx: -5, fFx: 6, fFa: 0, hFx: 8, hFy: -43, hBx: -8, hBy: -42, hx: 2.5, pk: 1 }, // feet under her, a knee soft, head a little forward, hands in her pockets. in no hurry. (she used to lean back with her feet out in front, and the owner said nobody stands like that)
    ruffle: { lean: 0.08, ht: 0.22, cr: 2, hFx: 4, hFy: -100, hBx: -25, hBy: -64 }, // head down, a hand in her hair, the cap held out behind
    capUp: { lean: 0.06, ht: 0.3, cr: 6, hFx: 13, hFy: -90, hBx: -13, hBy: -98 }, // ducking under the cap as it comes over
    capSet: { lean: -0.05, ht: -0.06, cr: 3, hFx: 14, hFy: -95, hBx: -12, hBy: -97 }, // both hands press it on
    capTug: { lean: -0.12, ht: -0.16, cr: 0, hip: -2, hFx: 9, hFy: -46, hBx: -22, hBy: -93 }, // one tug on the brim, behind her
    burst: { lean: 0.32, ht: 0.1, cr: 3, fBx: -16, fBy: -9, fBa: 0.5, fFx: 12, fFy: -6, fFa: -0.2, hFx: 24, hFy: -88, hBx: -6, hBy: -92 }, // out of the door, both shoes up
    skid: { lean: -0.22, ht: -0.16, cr: 7, fBx: -12, fBy: 0, fFx: 15, fFy: 0, fFa: -0.3, hFx: 26, hFy: -70, hBx: -25, hBy: -62 }, // brakes, arms out
    talk: { lean: -0.04, ht: -0.04, fBx: -6, fFx: 7, hFx: 18, hFy: -58, hBx: -16, hBy: -50 },
    reach: { lean: 0.42, ht: 0.2, cr: 6, fBx: -3, fFx: 17, fFy: -24, fFa: 0.15, hFx: 21, hFy: -32, hBx: 15, hBy: -30 }, // front foot up, both hands bring the shoe to it
    wobF: { lean: 0.62, ht: 0.3, cr: 7, fBx: -2, fFx: 13, fFy: -16, fFa: -0.2, hFx: 32, hFy: -46, hBx: -18, hBy: -78 }, // tipping forward, one arm windmills
    wobB: { lean: -0.3, ht: -0.25, cr: 4, fBx: -1, fFx: 22, fFy: -19, fFa: 0.4, hFx: 10, hFy: -84, hBx: -26, hBy: -66 }, // tipping back
    // hopping down the steps and the path on her shod foot (B), the half-on one (F) held up off the ground, arms out for balance
    hopC: { lean: 0.3, ht: 0.14, cr: 11, fBx: -2, fFx: 12, fFy: -13, fFa: -0.15, hFx: 27, hFy: -52, hBx: -24, hBy: -56 }, // the crouch before a hop
    hopAir: { lean: 0.1, ht: -0.06, cr: -2, fBx: -1, fBy: -2, fBa: 0.15, fFx: 14, fFy: -18, fFa: -0.25, hFx: 31, hFy: -70, hBx: -29, hBy: -76 }, // up, stretched, arms out
    hopLand: { lean: 0.24, ht: 0.12, cr: 8, fBx: -2, fFx: 13, fFy: -11, fFa: -0.1, hFx: 32, hFy: -60, hBx: -30, hBy: -58 }, // down, knee giving
    stumble: { lean: 0.7, ht: 0.34, cr: 10, fBx: -4, fFx: 17, fFy: -5, fFa: -0.3, hFx: 36, hFy: -40, hBx: -22, hBy: -92 }, // pitching forward, one arm windmilling
    hopFix: { lean: 0.4, ht: 0.32, cr: 9, fBx: -2, fFx: 15, fFy: -27, fFa: 0.25, hFx: 18, hFy: -30, hBx: 13, hBy: -28 }, // mid-hop, both hands down at the heel: nearly
    lean: { lean: 0.2, ht: -0.05, cr: 5, fBx: -4, fFx: 14, fFy: -22, fFa: 0.1, hFx: 30, hFy: -50, hBx: 13, hBy: -30 }, // a hand on the mailbox, the other on the shoe
    tug: { lean: 0.3, ht: 0.25, cr: 8, fBx: -4, fFx: 13, fFy: -15, fFa: 0.05, hFx: 30, hFy: -50, hBx: 9, hBy: -22 }, // pulling the heel up
    tug2: { lean: 0.22, ht: 0.12, cr: 5, fBx: -4, fFx: 13, fFy: -20, fFa: 0.1, hFx: 30, hFy: -52, hBx: 10, hBy: -36 },
    stampUp: { lean: -0.1, ht: -0.12, cr: 0, fBx: -4, fFx: 12, fFy: -26, fFa: -0.1, hFx: 30, hFy: -55, hBx: -14, hBy: -64 }, // knee up high...
    stamp: { lean: 0.1, ht: 0.14, cr: 9, fBx: -5, fFx: 13, fFy: 0, fFa: 0, hFx: 28, hFy: -52, hBx: -18, hBy: -50 }, // ...and down
    proud: { lean: -0.14, ht: -0.12, fBx: -7, fFx: 9, hFx: 20, hFy: -84, hBx: -14, hBy: -46 }, // a fist up
    hop: { lean: 0.1, ht: 0.05, cr: 2, fBx: -14, fBy: -14, fBa: 0.4, fFx: 4, hFx: 18, hFy: -60, hBx: -20, hBy: -66 }, // on the front foot, the back one up behind
    shoulder: { lean: 0.16, ht: 0.1, cr: 4, fBx: -16, fBy: -20, fBa: 0.7, fFx: 3, hFx: 30, hFy: -70, hBx: -12, hBy: -32 }, // a hand on cleo's shoulder, the back foot up behind her
    cram: { lean: 0.3, ht: 0.22, cr: 8, fBx: -14, fBy: -26, fBa: 1.1, fFx: 4, hFx: 30, hFy: -70, hBx: -10, hBy: -36 }, // reaching back to cram it on
    poke: { lean: 0.36, ht: 0.3, cr: 9, fBx: -12, fBy: -18, fBa: 1, fFx: 4, hFx: 30, hFy: -68, hBx: -12, hBy: -25 },
    done: { lean: -0.05, ht: -0.06, fBx: -8, fFx: 8, hFx: 22, hFy: -62, hBx: -13, hBy: -50 }, // dusts her hands. done. perfect
    yell: { lean: 0.18, ht: -0.12, hFx: 14, hFy: -66, hBx: -12, hBy: -52 },
    wave: { lean: -0.05, ht: -0.08, hFx: 22, hFy: -96, hBx: -13, hBy: -44 },
    tease: { lean: 0.24, ht: -0.14, cr: 2, hFx: 20, hFy: -54, hBx: -12, hBy: -40 }, // in her space, chin out
    shove: { lean: 0.3, ht: 0.12, cr: 3, fBx: -14, fFx: 10, hFx: 33, hFy: -64, hBx: -16, hBy: -52 }, // a shoulder, shoved
    wow: { lean: -0.07, ht: -0.12, fBx: -8, fFx: 8, hFx: 14, hFy: -50, hBx: -16, hBy: -46 }, // whoa. okay. that's cool
    lip: { lean: 0.04, ht: 0.1, hFx: 13, hFy: -80, hBx: -13, hBy: -42 }, // a fist at her mouth. not laughing
    peek: { lean: 0.22, ht: 0.1, cr: 3, fBx: -9, fFx: 12, hFx: 40, hFy: -84, hBx: -14, hBy: -46 }, // a corner, lifted, read
    bump: { lean: 0.2, ht: 0.04, cr: 2, hip: 4, fBx: -9, fFx: 9, hFx: 22, hFy: -50, hBx: -15, hBy: -44 }, // hip to hip
    keep: { lean: -0.06, ht: -0.1, fBx: -7, fFx: 9, hFx: 20, hFy: -74, hBx: -13, hBy: -44 }, // the flyer, held up: theirs now
    canBack: { lean: 0.06, ht: 0.06, hip: -2, fBx: -6, fFx: 9, hFx: 10, hFy: -46, hBx: -15, hBy: -40 }, // a hand into her back pocket. something cold in there
    canUp: { lean: -0.04, ht: 0.14, fBx: -6, fFx: 9, hFx: 14, hFy: -56, hBx: 9, hBy: -58 }, // it comes round to the front. hand to hand
    canOpen: { lean: 0.02, ht: 0.2, cr: 1, fBx: -6, fFx: 9, hFx: 15, hFy: -55, hBx: 13, hBy: -66 }, // a thumbnail under the tab
    canHold: { lean: -0.03, ht: 0.06, hip: 0, fBx: -5, fFx: 7, hFx: 16, hFy: -54, hBx: -10, hBy: -43 }, // the can in front of her, the other hand at her side. easy
    sip: { lean: -0.07, ht: -0.4, hip: 0, fBx: -5, fFx: 7, hFx: 14, hFy: -82, hBx: -11, hBy: -44, ct: -1.25 }, // head back, can up
    scheme: { lean: -0.02, ht: -0.1, cr: 1, fBx: -7, fFx: 10, hFx: 22, hFy: -64, hBx: -12, hBy: -44, ct: -0.15 }, // leaning in with an idea, the can pointing the way
    nudge: { lean: 0.04, ht: -0.1, cr: 1, fBx: -9, fFx: 10, hFx: 33, hFy: -60, hBx: -11, hBy: -45 }, // the can, held out at the door: come on
    flinch: { lean: 0.18, ht: 0.24, cr: 8, fBx: -6, fFx: 7, hFx: 12, hFy: -60, hBx: 5, hBy: -58 },
    jolt: {
      lean: -0.26,
      ht: -0.26,
      cr: -2,
      fBx: -13,
      fBy: -6,
      fBa: 0.4,
      fFx: 14,
      fFy: -9,
      fFa: -0.3,
      hFx: 22,
      hFy: -100,
      hBx: -18,
      hBy: -88,
      ct: 0.9
    }, // out of her skin: everything up, the can too
    drench: { lean: -0.04, ht: 0.08, cr: 3, fBx: -9, fFx: 10, hFx: 21, hFy: -52, hBx: -21, hBy: -50 }, // dripping, arms held away from her. she isn't moving yet
    lift: { lean: 0.03, ht: 0.2, cr: 2, fBx: -9, fFx: 10, hFx: 31, hFy: -76, hBx: -30, hBy: -74 }, // the arms lifted away from her, slowly, dripping. unimpressed
    stoop: { lean: 0.62, ht: 0.3, cr: 16, fBx: -9, fFx: 12, hFx: 24, hFy: -10, hBx: -6, hBy: -38 }, // down for the ball
    hold: { lean: -0.06, ht: 0.06, fBx: -7, fFx: 10, hFx: 17, hFy: -56, hBx: -10, hBy: -43 }, // the ball, in her hand
    cock: { lean: -0.2, ht: -0.12, cr: 2, fBx: -10, fFx: 11, hFx: -14, hFy: -88, hBx: 14, hBy: -58 }, // the arm back, ready. come on, then
    throw: { lean: 0.26, ht: -0.08, cr: 3, fBx: -12, fFx: 13, hFx: 30, hFy: -86, hBx: -16, hBy: -52 }, // and over
    wipe: { lean: 0.02, ht: 0.12, fBx: -7, fFx: 9, hFx: 9, hFy: -34, hBx: -9, hBy: -43 }, // the wet hand down her jeans
    climb: { lean: 0.04, ht: -0.16, fBx: 2, fFx: 7, hFx: 12, hFy: -86, hBx: 9, hBy: -70 }, // on the ladder
    // the dog and the shoe. she drops the ball and boots it: the leg back, arms out...
    kickBack: { lean: 0.14, ht: 0.22, cr: 4, fBx: 1, fFx: -16, fFy: -15, fFa: 0.9, hFx: 20, hFy: -62, hBx: -24, hBy: -66 },
    // ...and through, high, leaning back. the loose shoe goes with it
    kick: { lean: -0.26, ht: -0.14, cr: 2, fBx: -6, fFx: 25, fFy: -31, fFa: -0.55, hFx: -14, hFy: -64, hBx: 26, hBy: -72 },
    oneLeg: { lean: 0.14, ht: 0.36, cr: 3, fBx: -3, fFx: 11, fFy: -13, fFa: 0.25, hFx: 24, hFy: -60, hBx: -22, hBy: -62 }, // on one leg, looking at her sock
    fence: { lean: 0.42, ht: 0.18, cr: 9, fBx: -9, fFx: 4, hFx: 15, hFy: -19, hBx: 4, hBy: -19 }, // both hands on the top rail
    vault: { lean: 0.3, ht: 0.06, cr: 4, fBx: -3, fBy: -15, fBa: 0.5, fFx: 13, fFy: -21, fFa: -0.3, hFx: 13, hFy: -20, hBx: 2, hBy: -21 }, // up, the knees tucked, over
    ready: { lean: 0.3, ht: 0.06, cr: 8, fBx: -12, fFx: 11, hFx: 21, hFy: -42, hBx: 10, hBy: -44 }, // bent over, arms out low: come here
    grab: { lean: 0.52, ht: 0.12, cr: 11, fBx: -15, fFx: 18, hFx: 37, hFy: -34, hBx: 25, hBy: -38 }, // a lunge, both hands at it
    pinch: { lean: -0.05, ht: 0.14, fBx: -7, fFx: 9, hFx: 27, hFy: -60, hBx: -10, hBy: -43 }, // the shoe held out away from her, two fingers
    lookUp: { lean: -0.06, ht: -0.3, fBx: -7, fFx: 9, hFx: 27, hFy: -58, hBx: -10, hBy: -43 }, // still holding it, looking up at the porch
    // on the grass. sitG: sat with her knees up, propped on her hands behind her. lie: on her back (turned over whole, a.tilt), hands behind her head, a knee up
    sitG: { lean: -0.2, ht: -0.08, cr: 34, sit: 1, fBx: 16, fFx: 23, fBy: 0, fFy: 0, hFx: -16, hFy: -1, hBx: -22, hBy: -1 },
    lie: { lean: 0, ht: -0.05, cr: 0, fBx: -2, fFx: 9, fFy: -15, fFa: 0.3, hFx: -12, hFy: -100, hBx: -16, hBy: -98 },
    torch: { lean: 0, ht: 0.04, fBx: -6, fFx: 7, hFx: 20, hFy: -52, hBx: -8, hBy: -42, pk: 0 }, // the torch in her front hand, out in front of her
    puff: { lean: 0.5, ht: 0.28, cr: 8, fBx: -9, fFx: 10, hFx: 19, hFy: -30, hBx: 8, hBy: -31 }, // bent over, hands on her knees, out of breath
    pull: { lean: 0.1, ht: 0.06, fBx: -6, fFx: 7, hFx: 10, hFy: -44, hBx: -16, hBy: -38, pk: 0 }, // the wagon's handle behind her in her back hand
    set: { lean: 0.56, ht: 0.32, cr: 15, fBx: -9, fFx: 12, hFx: 26, hFy: -9, hBx: 18, hBy: -11 }, // down low, setting something on the ground
    sneakJ: { lean: 0.16, ht: 0.12, cr: 3, fBx: -6, fFx: 8, hFx: 16, hFy: -48, hBx: -10, hBy: -44 }, // tiptoeing, a look over her shoulder at him
    lob: { lean: 0.12, ht: 0.02, cr: 4, fBx: -10, fFx: 12, hFx: 30, hFy: -62, hBx: -14, hBy: -46 }, // an underarm toss, up and over
    laughB: { lean: -0.14, ht: -0.26, cr: 2, fBx: -8, fFx: 9, hFx: 12, hFy: -44, hBx: -9, hBy: -46 }, // a laugh she can't stop: back, head up, arms round her middle
    // following natalie: half crouched (creep), right down (duckJ), a hand out to yank cleo down by her backpack (yank), behind a lamp post, stiff as one (post)
    // creep: stalking, hunched, her head down in her shoulders (hy), elbows out and hands up in front like claws, long steps (a.sneak)
    creep: { lean: 0.3, ht: 0.08, cr: 9, hy: 3, fBx: -8, fFx: 10, hFx: 24, hFy: -58, hBx: 10, hBy: -60, pk: 0 },
    // duckJ: down on her heels, a hand on the ground, eyes up over her knees. peekJ: half up, to look
    duckJ: { lean: 0.38, ht: -0.08, cr: 19, hy: 2, fBx: -10, fFx: 12, hFx: 26, hFy: -14, hBx: 14, hBy: -30, pk: 0 },
    peekJ: { lean: 0.3, ht: -0.12, cr: 13, hy: 2, fBx: -10, fFx: 12, hFx: 24, hFy: -40, hBx: 12, hBy: -38, pk: 0 },
    // yank: a lunge back at cleo, a fistful of her hood, hauling
    // (a straight arm, not a lean into her: close together the two of them run into one shape)
    yank: { lean: -0.1, ht: -0.04, cr: 9, fBx: -14, fFx: 14, hFx: 50, hFy: -72, hBx: -10, hBy: -48, pk: 0 },
    yank2: { lean: -0.22, ht: -0.1, cr: 15, fBx: -12, fFx: 13, hFx: 30, hFy: -42, hBx: -12, hBy: -52, pk: 0 },
    post: { lean: 0, ht: -0.04, cr: -1, fBx: -3, fFx: 3, hFx: 3, hFy: -38, hBx: -3, hBy: -38, pk: 0 },
    // at natalie's window: up at the sill, the sneeze coming (ah, the head going back, a hand coming up) and going (tchoo), a finger out at something
    sillJ: { lean: 0.08, ht: 0.04, cr: 1, fBx: -6, fFx: 8, hFx: 15, hFy: -72, hBx: 8, hBy: -72, pk: 0 },
    ah: { lean: -0.12, ht: -0.34, cr: 1, fBx: -6, fFx: 8, hFx: 12, hFy: -80, hBx: 8, hBy: -70, pk: 0 },
    tchoo: { lean: 0.36, ht: 0.4, cr: 7, fBx: -8, fFx: 10, hFx: 14, hFy: -72, hBx: 8, hBy: -58, pk: 0 },
    poke: { lean: 0.22, ht: 0.12, cr: 2, fBx: -9, fFx: 12, hFx: 38, hFy: -64, hBx: -10, hBy: -44, pk: 0 }
  },
  dad: {
    stand: {},
    bend: { lean: 0.55, ht: -0.25, cr: 6, hFx: 40, hFy: -66, hBx: 38, hBy: -84, wr: 0 }, // over the bike, wrench on the nut
    turn: { lean: 0.5, ht: -0.25, cr: 6, hFx: 41, hFy: -60, hBx: 38, hBy: -84, wr: 1.1 }, // one turn of the wrench
    look: { lean: 0.36, ht: -0.05, cr: 4, hFx: 34, hFy: -62, hBx: 36, hBy: -82, wr: 0.4 }, // squints at it
    spin: { lean: 0.45, ht: -0.2, cr: 5, hFx: 30, hFy: -60, hBx: 46, hBy: -104, wr: 0.2 }, // gives the wheel a go
    wipe: { lean: -0.02, ht: -0.12, cr: 0, hFx: 20, hFy: -56, hBx: 18, hBy: -112, wr: 0.3 }, // wipes his brow with his wrist
    back: { lean: -0.14, ht: -0.1, cr: 0, hFx: 18, hFy: -54, hBx: -20, hBy: -40, wr: 0.3 }, // straightens up, a hand on his back
    wave: { lean: -0.08, ht: -0.12, hFx: 22, hFy: -122, hBx: -18, hBy: -44, wr: -0.6 }, // the wrench in the air
    point: { lean: -0.04, ht: -0.04, hFx: 30, hFy: -96, hBx: -18, hBy: -46, wr: -0.3 }, // points up with it: she's upstairs
    stoop: { lean: 0.62, ht: 0.3, cr: 16, hFx: 24, hFy: -14, hBx: 16, hBy: -16, wr: 0 }, // down, for something on the ground
    carry: { lean: -0.04, ht: 0.14, cr: 1, hFx: 18, hFy: -42, hBx: 14, hBy: -44, wr: 0 }, // something heavy, held in front of him
    arms: { lean: -0.14, ht: -0.3, cr: 0, hFx: 24, hFy: -128, hBx: -18, hBy: -126, wr: -0.6 }, // both arms up. it goes
    stare: { lean: 0.04, ht: 0.12, cr: 1, hFx: 20, hFy: -60, hBx: -16, hBy: -58, wr: 0 } // it's stopped. arms half down, looking at it
  },
  toby: {
    stand: {},
    hide: { lean: 0.42, ht: 0.26, cr: 24, fBx: -8, fFx: 9, hFx: 15, hFy: -16, hBx: 7, hBy: -16 }, // crouched in the bush, hands on his knees. he has been here for a while
    peek: { lean: 0.2, ht: -0.1, cr: 13, fBx: -8, fFx: 9, hFx: 16, hFy: -30, hBx: 8, hBy: -28 }, // up a little, to see
    dip: { lean: 0.52, ht: 0.36, cr: 27, fBx: -9, fFx: 10, hFx: 2, hFy: -8, hBx: -8, hBy: -9 }, // the wind-up: lower still, arms back
    pounce: { lean: -0.18, ht: -0.22, cr: -3, fBx: -14, fBy: -12, fFx: 13, fFy: -6, hFx: 25, hFy: -70, hBx: -22, hBy: -68 }, // RAAAH: claws up, legs out, chest first
    land: { lean: 0.22, ht: 0.02, cr: 11, fBx: -13, fFx: 13, hFx: 21, hFy: -58, hBx: -12, hBy: -62 }, // down in a crouch, claws still out
    point: { lean: -0.12, ht: -0.12, fBx: -6, fFx: 10, hFx: 25, hFy: -44, hBx: -9, hBy: -28 }, // got you
    dance1: { lean: -0.14, ht: -0.16, cr: 1, fBx: -5, fFx: 11, fFy: -13, hFx: 12, hFy: -76, hBx: -12, hBy: -38 }, // a knee up, a fist up
    dance2: { lean: 0.14, ht: 0.12, cr: 4, fBx: -12, fBy: -11, fFx: 6, hFx: 13, hFy: -38, hBx: -11, hBy: -74 }, // the other knee, the other fist
    proud: { lean: -0.12, ht: -0.14, fBx: -7, fFx: 8, hFx: 12, hFy: -31, hBx: -12, hBy: -31 }, // hands on hips. legend
    tiptoe: { lean: 0.2, ht: 0.12, cr: -2, fBx: -5, fFx: 6, hFx: 11, hFy: -42, hBx: 5, hBy: -44 }, // shoulders up, hands up by his chest, on his toes. very sneaky. very loud
    beckon: { lean: 0.05, ht: -0.08, fBx: -6, fFx: 8, hFx: 20, hFy: -44, hBx: -9, hBy: -30 }, // come on...
    beckon2: { lean: 0.02, ht: -0.1, fBx: -6, fFx: 8, hFx: 13, hFy: -52, hBx: -9, hBy: -30 }, // ...come on
    climb: { lean: 0.04, ht: -0.16, fBx: 2, fFx: 6, hFx: 10, hFy: -66, hBx: 8, hBy: -54 }, // on the ladder
    puff: { lean: 0.45, ht: 0.24, cr: 9, fBx: -7, fFx: 8, hFx: 12, hFy: -14, hBx: 5, hBy: -15 }, // bent over, hands on his knees, puffing
    carry: { lean: -0.1, ht: 0.06, cr: 1, fBx: -5, fFx: 7, hFx: 14, hFy: -40, hBx: 9, hBy: -42 }, // the drum in both arms, leaning back under it
    laugh: { lean: -0.2, ht: -0.24, fBx: -6, fFx: 9, hFx: 13, hFy: -30, hBx: -10, hBy: -32 } // head back, laughing, holding his middle
  },
  // natalie: hands at her straps, head down, going somewhere. never still: she hitches the pack, and looks behind her
  nat: {
    stand: {},
    go: { lean: 0.05, ht: 0.03 }, // walking: going somewhere, a little forward into it, her head up
    tell: { lean: -0.02, ht: -0.1, cr: -1, lf: 8, hFx: 9, hFy: -53, hBx: -3, hBy: -50 }, // stopped dead mid-step, a boot still up, her head up
    whip: { lean: -0.14, ht: -0.16, cr: 3, st: 3, lb: 6, hFx: 17, hFy: -64, hBx: -9, hBy: -62 }, // spinning round, a little hop, arms out from it
    look: { lean: -0.06, ht: -0.06, st: 2, cr: 1 }, // turned right round, looking back the way she came
    peer: { lean: 0.12, ht: -0.04, st: 2, cr: 3, hFx: 13, hFy: -54 }, // leaning in, to see
    push: { lean: 0.08, ht: -0.02, st: 2, cr: 3, hFx: 17, hFy: -77 }, // a finger on her glasses (a.specs), squinting
    hitch: { lean: -0.02, ht: 0.1, pk: -4, hFx: 9, hFy: -55, hBx: 0, hBy: -55 }, // the pack shrugged up
    crouch: { lean: 0.34, ht: 0.34, cr: 17, st: 2, ff: 6, fb: 3, hFx: 20, hFy: -6, hBx: 9, hBy: -24 }, // down on the ground, a hand to it
    rub: { lean: 0.08, ht: 0.42, cr: 1, ff: 6, lf: 3, hFx: 9, hFy: -51 }, // the front boot scuffing the pavement, looking down at it
    pull: { lean: 0.16, ht: 0.18, hFx: 8, hFy: -50, hBx: -22, hBy: -34 }, // the wagon's handle behind her, in her back hand
    tug: { lean: -0.16, ht: 0.18, cr: 8, st: 3, fb: 5, hFx: 18, hFy: -26, hBx: 13, hBy: -24 }, // pulling something out backwards, both hands
    coil: { lean: 0.12, ht: 0.32, cr: 1, hFx: 15, hFy: -44, hBx: 9, hBy: -48 }, // winding a lead round her hand and elbow
    hold: { lean: 0.04, ht: 0.12, hFx: 14, hFy: -46, hBx: 9, hBy: -45 }, // carrying something in front of her
    lower: { lean: 0.34, ht: 0.3, cr: 6, hFx: 26, hFy: -24, hBx: 18, hBy: -30 }, // handing something down, both arms out and down
    out: { lean: 0.22, ht: 0.06, cr: 4, lf: 11, hFx: 20, hFy: -40, hBx: 13, hBy: -54 }, // a leg over the sill, hands on it
    slide: { lean: -0.12, ht: 0.1, cr: 30, sit: 1, ff: 21, fb: -12, hFx: -6, hFy: -6, hBx: -14, hBy: -6 }, // sat on the roof, edging down on her hands
    hang: { lean: 0.02, ht: 0.1, cr: -2, hFx: 4, hFy: -98, hBx: -2, hBy: -97, lf: 2 }, // hanging from the edge by her hands
    wind: { lean: 0.3, ht: 0.24, cr: 13, st: 2, hFx: 18, hFy: -34, hBx: -10, hBy: -38 }, // the crouch before she goes
    land: { lean: 0.32, ht: 0.22, cr: 15, st: 3, ff: 4, hFx: 24, hFy: -34, hBx: -16, hBy: -40 }, // down, knees giving, arms out
    // at her machine: quick and sure. reading her notebook, a biscuit, telling it off, the ball in, the lever, the ball weighed, the switch
    read: { lean: 0.02, ht: 0.18, hFx: 14, hFy: -56, hBx: 8, hBy: -50 }, // the notebook up in front, head down in it
    eat: { lean: -0.02, ht: 0.1, hFx: 13, hFy: -73, hBx: 2, hBy: -46 }, // a biscuit to her mouth
    scold: { lean: 0.16, ht: 0.06, cr: 1, hFx: 26, hFy: -62, hBx: -4, hBy: -40 }, // a finger at it: no
    scold2: { lean: 0.12, ht: 0.1, cr: 1, hFx: 23, hFy: -58, hBx: -4, hBy: -40 },
    put: { lean: 0.3, ht: 0.2, cr: 4, st: 2, ff: 4, hFx: 30, hFy: -50, hBx: 2, hBy: -42 }, // reaching in to put something somewhere
    lever: { lean: -0.04, ht: -0.08, cr: 2, st: 2, hFx: 22, hFy: -76, hBx: 17, hBy: -74 }, // both hands up on the lever's knob
    heave: { lean: 0.3, ht: 0.12, cr: 9, st: 3, ff: 5, hFx: 24, hFy: -40, hBx: 19, hBy: -42 }, // and down with it, all her weight
    weigh: { lean: -0.04, ht: 0.24, hFx: 18, hFy: -56, hBx: -2, hBy: -42 }, // something on her palm, looked at, weighed
    glass: { lean: 0.12, ht: 0.02, cr: -1, hFx: 19, hFy: -80, hBx: 13, hBy: -78 }, // right up at the glass, hands either side of her face
    switch: { lean: -0.06, ht: -0.1, hFx: 22, hFy: -86, hBx: 0, hBy: -46 }, // a hand up on a switch
    open: { lean: -0.14, ht: 0.04, cr: 3, st: 2, hFx: 24, hFy: -50, hBx: 18, hBy: -52 }, // pulling a door open
    // the torch: the back hand round to the pack's side pocket, then into the front hand, then out ahead of her
    dig: { lean: 0.04, ht: 0.36, cr: 2, hFx: 6, hFy: -50, hBx: -22, hBy: -47 }, // feeling in the side pocket behind her, her head round to it
    swap: { lean: 0.06, ht: 0.22, cr: 1, hFx: 9, hFy: -47, hBx: 6, hBy: -46 }, // both hands in front: it goes into the front one
    lamp: { lean: 0.1, ht: 0.14, hFx: 19, hFy: -49, hBx: -1, hBy: -50 }, // walking, the torch out in front, the other hand on her strap
    lampS: { lean: 0.03, ht: 0.06, hFx: 17, hFy: -50, hBx: -1, hBy: -50 }, // standing, the torch out in front
    // her lab: being herself. big and sure
    shrug: { lean: 0.18, ht: 0.12, cr: 5, pk: 9, hFx: 4, hFy: -60, hBx: -12, hBy: -63 }, // shrugging the pack off
    coatUp: { lean: -0.1, ht: -0.14, st: 2, hFx: 15, hFy: -98, hBx: -7, hBy: -96 }, // the coat held up high by its shoulders
    coatOn: { lean: 0.16, ht: 0.16, cr: 4, st: 2, hFx: -12, hFy: -58, hBx: -20, hBy: -56 }, // arms back, into the sleeves
    shove: { lean: 0.04, ht: 0.32, hFx: 5, hFy: -47, hBx: 13, hBy: -50 }, // a hand shoving the other sleeve up
    shove2: { lean: 0.04, ht: 0.3, hFx: 14, hFy: -50, hBx: 4, hBy: -47 },
    gogDn: { lean: -0.02, ht: -0.04, hFx: 17, hFy: -85, hBx: 7, hBy: -87 }, // goggles down over her eyes, both hands
    gogUp: { lean: -0.04, ht: -0.12, hFx: 12, hFy: -98, hBx: 4, hBy: -99 }, // and up on her forehead
    sheet: { lean: 0.02, ht: 0.3, hFx: 21, hFy: -57, hBx: 1, hBy: -58 }, // a big sheet open in both hands
    type: { lean: 0.22, ht: 0.18, cr: 2, st: 2, hFx: 23, hFy: -45, hBx: 15, hBy: -44 }, // at the keyboard
    argue: { lean: 0.26, ht: -0.06, cr: 1, st: 3, hFx: 29, hFy: -67, hBx: -8, hBy: -40 }, // a finger at the screen
    whack: { lean: 0.14, ht: -0.04, st: 2, hFx: 22, hFy: -90, hBx: -6, hBy: -44 }, // a hand up, over the top of it
    whack2: { lean: 0.26, ht: 0.06, cr: 3, st: 2, hFx: 25, hFy: -74, hBx: -6, hBy: -44 }, // and down on it
    wiggle: { lean: -0.08, ht: -0.14, st: 3, hFx: 13, hFy: -80, hBx: -11, hBy: -79 }, // arms up, elbows bent: a little dance
    wiggle2: { lean: 0.06, ht: -0.02, st: 3, cr: 2, hFx: 17, hFy: -76, hBx: -7, hBy: -82 },
    show: { lean: -0.08, ht: -0.18, hFx: 14, hFy: -94, hBx: -2, hBy: -46 }, // something held up to the light
    flour: { lean: -0.18, ht: -0.12, cr: -1, st: 2, hFx: -6, hFy: -98, hBx: -12, hBy: -48 }, // the wind-up: a hand right up and back
    press: { lean: 0.34, ht: 0.12, cr: 6, st: 3, ff: 4, hFx: 31, hFy: -62, hBx: -12, hBy: -46 }, // and a finger down on it
    freeze: { lean: -0.08, ht: -0.1, cr: -2, hFx: 12, hFy: -74, hBx: -5, hBy: -68 }, // stopped dead, mid-bite, stiff
    fists: { lean: 0.2, ht: 0.04, cr: 3, st: 3, hFx: 9, hFy: -40, hBx: -7, hBy: -40 }, // fists down by her sides, leaning in: furious
    cam: { lean: 0.2, ht: 0.08, cr: 2, st: 2, hFx: 25, hFy: -60, hBx: 17, hBy: -57 }, // both hands on the camera, swinging it round
    tada: { lean: -0.06, ht: -0.06, st: 2, hFx: 27, hFy: -72, hBx: -17, hBy: -60 } // and there it is
  }
};

function mkActor(id, x, o) {
  const a = Object.assign(
    {
      id,
      x,
      y: 0,
      f: 1,
      ph: 0,
      moving: false,
      vx: 0,
      face: 'flat',
      talkT: -9,
      talkDur: 0,
      blinkT: 1 + Math.random() * 3,
      lookX: 0,
      lookY: 0,
      z: 0,
      sq: 0,
      sqv: 0,
      p: 1,
      seed: strHash(id) % 997,
      hop: 0,
      hv: 0,
      born: false,
      tilt: 0,
      lags: {},
      ropes: {}
    },
    o || {}
  );
  a.P = Object.assign({}, RIG[id]);
  a.PT = Object.assign({}, a.P);
  a.PV = {};
  for (const k in a.P) a.PV[k] = 0;
  a.pk = 160;
  a.pz = 0.5;
  pose(a, (o && o.pose) || Object.keys(POSES[id])[0], { snap: true });
  return a;
}
// where the body is going. a named pose starts from rest; keep: only move what's given. k: how quick (stiffness), z: how bouncy (lower overshoots more)
function pose(a, name, o) {
  o = o || {};
  const P = typeof name === 'string' ? POSES[a.id][name] : name;
  if (!o.keep) Object.assign(a.PT, RIG[a.id]);
  Object.assign(a.PT, P || {});
  a.pk = o.k || 160;
  a.pz = o.z == null ? 0.5 : o.z;
  if (typeof name === 'string') a.pose = name;
  if (o.snap) {
    Object.assign(a.P, a.PT);
    for (const k in a.PV) a.PV[k] = 0;
  }
  if (o.face) a.face = o.face;
}
const nudge = (a, P, o) => pose(a, P, Object.assign({ keep: true }, o || {}));
function stepPose(a, dt) {
  const n = Math.max(1, Math.ceil(dt / 0.005)),
    h = dt / n;
  for (const key in a.PT) {
    const k = a.pk * (QUICK[key] || 1),
      c = 2 * a.pz * Math.sqrt(k),
      t = a.PT[key];
    let x = a.P[key],
      v = a.PV[key] || 0;
    for (let i = 0; i < n; i++) {
      v += (k * (t - x) - c * v) * h;
      x += v * h;
    }
    a.P[key] = x;
    a.PV[key] = v;
  }
}
// up in the air: a real arc, and a squash when they land
function jump(a, v) {
  a.hv = v;
  kick(a, 0.1);
}
// slide to x1 (and y1, if given) over dur seconds. the feet do their own thing
const EASE = {
  io: ease,
  out: t => 1 - (1 - t) * (1 - t),
  in: t => t * t,
  lin: t => t,
  back: t => {
    t -= 1;
    return 1 + t * t * (2.7 * t + 1.7);
  }
};
function glide(a, x1, dur, e, y1, z1) {
  a.gl = {
    x0: a.x,
    x1,
    y0: a.y,
    y1: y1 == null ? a.y : y1,
    z0: a.z,
    z1: z1 == null ? a.z : z1,
    t0: RT,
    dur: Math.max(0.01, dur),
    e: EASE[e || 'io']
  };
}

// ---------- depth ----------
// the street has depth: z 0 is the pavement she walks on, bigger z is further back (the houses stand at about 230), a little below 0 is the kerb.
// a thing at depth z is drawn on its own flat plane, scaled by s and lifted toward the horizon (DEPTH.HZ). the middle of the screen is where things
// converge, so back planes slide by slower than the pavement as the camera moves: that's the parallax
const DEPTH = { F: 300, HZ: -280 };
const dS = z => DEPTH.F / (DEPTH.F + z);
const camC = () => (typeof G !== 'undefined' && G ? G.cam + G.viewW / 2 : 0);
// a point at depth z, on the pavement's own plane (where the screen maps 1:1)
function proj(x, y, z) {
  if (!z) return { x, y, s: 1 };
  const s = dS(z),
    c = camC();
  return { x: c + (x - c) * s, y: DEPTH.HZ * (1 - s) + y * s, s };
}
// where somebody's feet are, on the pavement's plane (main.js keeps a.pj up to date)
const ax = a => (a.pj ? a.pj.x : a.x);
// somebody's eyes go to: a person ({ who }), a place on some plane ({ x, y, z }), or a place on the pavement's plane
function gazePt(g) {
  if (g.who) return headAt(g.who);
  if (g.z) return proj(g.x, g.y, g.z);
  return g;
}
// a place on somebody's own plane, for them to look at
const spot = (a, dx, dy) => ({ x: a.x + dx, y: a.y + dy, z: a.z });

const talking = a => RT - a.talkT < a.talkDur;
function kick(a, v) {
  a.sqv += v * 9;
}
function stepActor(a, dt) {
  a.blinkT -= dt;
  if (a.blinkT < -0.12) a.blinkT = Math.random() < 0.2 ? 0.18 : 2 + Math.random() * 3.5;
  a.sqv += (-a.sq * 170 - a.sqv * 12) * dt;
  a.sq = clamp(a.sq + a.sqv * dt, -0.25, 0.3);
  if (a.hop > 0 || a.hv > 0) {
    a.hv -= 980 * dt;
    a.hop += a.hv * dt;
    if (a.hop <= 0) {
      const imp = -a.hv;
      a.hop = 0;
      a.hv = 0;
      if (imp > 40) {
        kick(a, -clamp(imp / 1100, 0.04, 0.3));
        a.landT = RT;
      }
    }
  }
  if (a.gl) {
    const g = a.gl,
      k = clamp((RT - g.t0) / g.dur, 0, 1),
      e = g.e(k);
    a.x = lerp(g.x0, g.x1, e);
    a.y = lerp(g.y0, g.y1, e);
    a.z = lerp(g.z0, g.z1, e);
    if (k >= 1) a.gl = null;
  }
  // how fast they really cover the ground, along the street and in depth together (a.gvx, a.gvz), whoever moved them
  if (dt > 0) {
    const mx = (a.x - (a._px == null ? a.x : a._px)) / dt,
      mz = ((a.z || 0) - (a._pz == null ? a.z || 0 : a._pz)) / dt,
      cut = Math.hypot(mx, mz) > 420, // a cut, not a walk
      kf = 1 - Math.exp(-dt * 14);
    a.gvx = (a.gvx || 0) + ((cut ? 0 : mx) - (a.gvx || 0)) * kf;
    a.gvz = (a.gvz || 0) + ((cut ? 0 : mz) - (a.gvz || 0)) * kf;
  }
  walkRate(a);
  if (a.moving) a.ph += dt * a.rate;
  else a.ph = approach(a.ph % TAU, a.ph % TAU > Math.PI ? TAU : Math.PI * Math.round((a.ph % TAU) / Math.PI), dt * 9);
  let lx = 0,
    ly = 0;
  if (a.gaze) {
    const q = gazePt(a.gaze),
      m = a.pj || { x: a.x, y: a.y, s: 1 },
      hh = a.tilt ? headAt(a) : null; // turned over (lying down): from the head, and turned with her
    let dx = (q.x - m.x) * a.f,
      dy = q.y - (m.y - 80 * m.s);
    if (hh) {
      const ux = (q.x - hh.x) * a.f,
        uy = q.y - hh.y,
        cs = Math.cos(a.tilt),
        sn = Math.sin(a.tilt);
      dx = ux * cs + uy * sn;
      dy = -ux * sn + uy * cs;
    }
    const d = Math.hypot(dx, dy) || 1;
    lx = clamp(dx / Math.max(40, d), -1, 1);
    ly = clamp(dy / Math.max(60, d), -1, 1);
  }
  a.lookX = approach(a.lookX, lx, dt * 7);
  a.lookY = approach(a.lookY, ly, dt * 7);
  stepPose(a, dt);
  a._px = a.x;
  a._pz = a.z || 0;
}
// ---------- walking: the ground speed, the way they're going, and how fast the feet cycle ----------
// a.gs: speed over the ground (x and z together). a.dcx, a.dcz: the way they're going. a.rate: the walk phase, radians a second.
// a step in depth looks longer than one across (the street is seen from above), so steps toward or away from us are shorter and quicker (ZSTEP)
const ZSTEP = 0.6;
function walkRate(a) {
  const m = Math.hypot(a.gvx || 0, a.gvz || 0),
    real = m > 4;
  a.gs = a.moving ? (real ? m : Math.abs(a.vx) || 55) : 0;
  a.dcx = real ? a.gvx / m : Math.sign(a.vx) || a.f || 1;
  a.dcz = real ? a.gvz / m : 0;
  const dk = Math.hypot(a.dcx, a.dcz * ZSTEP) || 1;
  if (a.sneak && a.moving && (a.id === 'cleo' || a.id === 'jess')) {
    // tiptoeing: a fixed stride, the phase from the pace she is told to go (not the measured one, which lags), so the planted foot
    // keeps to the ground however the pace pulses (sneakPace)
    a.gs = Math.max(4, Math.abs(a.vx) || a.gs);
    if (a.id === 'jess') {
      a.gD = 0.5;
      a.gA = SNEAK.jess;
      a.rate = (a.gs * a.gD * Math.PI) / a.gA;
    } else a.rate = a.gs / (SNEAK.cleo * 0.64);
    return;
  }
  if (a.id === 'jess') {
    const g = jessGait(a.gs, dk);
    a.rate = g.rate;
    a.gA = g.A;
    a.gD = g.d;
  } else if (a.id === 'nat')
    a.rate = ((10.5 * a.gs) / 62 + 2.6) / dk; // natalie: small quick steps
  else a.rate = ((7.2 * a.gs) / 62 + 1.5) / dk;
}
// sneaking after natalie, the cartoon way: up on the toes, a knee lifted high, the toe pointed, and the rhythm slow, slow, quick.
// SNEAK: half a stride (cleo: the sine walk's swing; jess: how far a foot reaches, long and exaggerated)
const SNEAK = { cleo: 15, jess: 25 };
// slow, slow, quick: a factor on the pace, by which of the three steps she is on. a step changes where the phase crosses a multiple of pi
const sneakPace = a => (Math.floor((a.ph || 0) / Math.PI) % 3 === 2 ? 1.6 : 0.78);
// jess: long, lazy steps. a foot is down (stance) for the fraction d of a cycle and slides back under her at exactly her speed, then swings
// forward in the rest. A is how far a foot reaches in front of her hip (and behind): a step is 2A. rate follows from them, so nothing slides
function jessGait(gs, dk) {
  const rk = clamp((gs - 70) / 70, 0, 1),
    d = lerp(0.6, 0.42, rk), // walking: both feet down for a moment each step. running: both off the ground
    Am = lerp(17, 22, rk) * dk,
    rate = Math.max(3.4, (gs * d * Math.PI) / Am);
  return { d, rate, A: (gs * d * Math.PI) / rate };
}
// where one foot is in its cycle (u 0..1): x along the way she's going, y its lift, ang its tilt (+ toe up), heel: heel off the ground
function gaitFoot(u, d, A, li) {
  u = ((u % 1) + 1) % 1;
  if (u < d) {
    const w = u / d,
      heel = clamp((w - 0.7) / 0.3, 0, 1); // the back foot pushes off: heel up, toe down
    return { x: A - 2 * A * w, y: -heel * 2.6, ang: Math.max(0, 0.14 - w) * 2 - heel * 0.5 };
  }
  const w = (u - d) / (1 - d),
    e = w * w * (3 - 2 * w);
  return { x: -A + 2 * A * e, y: -Math.sin(Math.PI * Math.pow(w, 0.8)) * li, ang: lerp(-0.5, 0.3, Math.min(1, w * 1.3)) }; // toe down as it leaves, toe up to land on the heel
}
// a foot dz further back than her body is (in depth), drawn on her plane: where it shows (ox, oy) and how much smaller (sc)
function footZ(a, dz) {
  const k = DEPTH.F + (a.z || 0) + dz;
  return { ox: (-(a.x - camC()) * dz * (a.f || 1)) / k, oy: (DEPTH.HZ * dz) / k, sc: (DEPTH.F + (a.z || 0)) / k };
}

// ---------- bones, tubes, and things that trail ----------
// two bones from (ax,ay) toward (tx,ty): where the joint goes. side 1: joint toward +x (knees), 2: the lower of the two (elbows)
function ik(ax, ay, tx, ty, l1, l2, side) {
  let dx = tx - ax,
    dy = ty - ay;
  const d0 = Math.hypot(dx, dy) || 0.001,
    d = clamp(d0, Math.abs(l1 - l2) + 0.01, l1 + l2 - 0.01);
  dx /= d0;
  dy /= d0;
  const m = (l1 * l1 - l2 * l2 + d * d) / (2 * d),
    h = Math.sqrt(Math.max(0, l1 * l1 - m * m)),
    mx = ax + dx * m,
    my = ay + dy * m;
  let jx = mx - dy * h,
    jy = my + dx * h;
  const kx = mx + dy * h,
    ky = my - dx * h;
  if ((side === 1 && kx > jx) || (side === 2 && ky > jy) || (side === -1 && kx < jx) || (side === 3 && ky < jy)) {
    jx = kx;
    jy = ky;
  }
  return [jx, jy, ax + dx * d, ay + dy * d];
}
// an outline around a line, ws wide at each point: jeans, sleeves
function tube(pts, ws) {
  const n = pts.length / 2,
    Lt = [],
    Rt = [];
  for (let i = 0; i < n; i++) {
    const a = Math.max(0, i - 1),
      b = Math.min(n - 1, i + 1);
    let nx = -(pts[b * 2 + 1] - pts[a * 2 + 1]),
      ny = pts[b * 2] - pts[a * 2];
    const l = Math.hypot(nx, ny) || 1,
      w = ws[i] / 2;
    nx /= l;
    ny /= l;
    Lt.push(pts[i * 2] + nx * w, pts[i * 2 + 1] + ny * w);
    Rt.unshift(pts[i * 2] - nx * w, pts[i * 2 + 1] - ny * w);
  }
  return Lt.concat(Rt);
}
// from "here" (whatever the pen's transform is now) to the street and back. main.js keeps Pen.base: the street's own transform
const hereM = () => {
  const M = Pen.c.getTransform();
  return Pen.baseInv ? Pen.baseInv.multiply(M) : M;
};
const here = (lx, ly) => hereM().transformPoint(new DOMPoint(lx, ly));
// the pavement's plane (Pen.world): heads are kept there, so a hat, a speech line or a tap finds them wherever they stand
const streetM = () => {
  const M = Pen.c.getTransform();
  return Pen.worldInv ? Pen.worldInv.multiply(M) : hereM();
};
const local = (wx, wy) => hereM().inverse().transformPoint(new DOMPoint(wx, wy));
// a point that trails behind (lx,ly) as the body moves, then catches up with a swing. it rests (gx,gy) away from it on the street (gravity), and the wind pushes it (wf: how much). gives back where it is, here
// the wind: G.wind.x, -1..1 along the street, gusting
const windX = () =>
  typeof G !== 'undefined' && G && G.wind && G.wind.x ? G.wind.x * (1 + 0.22 * Math.sin(RT * 17) + 0.12 * Math.sin(RT * 43 + 1)) : 0;
function trail(a, key, lx, ly, gx, gy, k, z, max, wf) {
  const w = windX() * (wf == null ? 8 : wf),
    p = here(lx, ly),
    tx = p.x + (gx || 0) + w,
    ty = p.y + (gy || 0) - Math.abs(w) * 0.25;
  let L = a.lags[key];
  if (!L || RT - L.t > 0.3 || RT < L.t) L = a.lags[key] = { x: tx, y: ty, vx: 0, vy: 0, t: RT };
  k = k || 120;
  const c = 2 * (z || 0.3) * Math.sqrt(k),
    n = Math.ceil(FDT / 0.006),
    h = FDT / Math.max(1, n);
  for (let i = 0; i < n; i++) {
    L.vx += (k * (tx - L.x) - c * L.vx) * h;
    L.vy += (k * (ty - L.y) - c * L.vy) * h;
    L.x += L.vx * h;
    L.y += L.vy * h;
  }
  L.t = RT;
  max = (max || 14) + Math.abs(w);
  const d = Math.hypot(L.x - tx, L.y - ty);
  if (d > max) {
    L.x = tx + ((L.x - tx) / d) * max;
    L.y = ty + ((L.y - ty) / d) * max;
  }
  return local(L.x, L.y);
}
// a loose lace: a few links hanging from (lx,ly) that swing, and drag along the floor they stand on (a.y)
function rope(a, key, lx, ly, n, seg, o) {
  o = o || {};
  const p = here(lx, ly);
  let R = a.ropes[key];
  if (!R || RT - R.t > 0.3 || RT < R.t) {
    R = a.ropes[key] = { x: [], y: [], ox: [], oy: [] };
    for (let i = 0; i <= n; i++) {
      R.x.push(p.x + i * 0.6);
      R.y.push(p.y + i * seg);
      R.ox.push(p.x + i * 0.6);
      R.oy.push(p.y + i * seg);
    }
  }
  const wa = windX() * 1500,
    fl = a.y - 0.8,
    steps = Math.min(5, Math.max(1, Math.ceil(FDT / 0.012))),
    h = FDT / steps;
  for (let s = 0; s < steps; s++) {
    for (let i = 1; i <= n; i++) {
      const vx = (R.x[i] - R.ox[i]) * 0.94,
        vy = (R.y[i] - R.oy[i]) * 0.94;
      R.ox[i] = R.x[i];
      R.oy[i] = R.y[i];
      R.x[i] += vx + wa * h * h * (1 + 0.3 * Math.sin(RT * 29 + i));
      R.y[i] += vy + (520 - Math.abs(wa) * 0.45) * h * h;
    }
    R.x[0] = p.x;
    R.y[0] = p.y;
    for (let it = 0; it < 4; it++)
      for (let i = 1; i <= n; i++) {
        const dx = R.x[i] - R.x[i - 1],
          dy = R.y[i] - R.y[i - 1],
          d = Math.hypot(dx, dy) || 0.001,
          k = (d - seg) / d;
        if (i > 1) {
          R.x[i - 1] += dx * k * 0.5;
          R.y[i - 1] += dy * k * 0.5;
          R.x[i] -= dx * k * 0.5;
          R.y[i] -= dy * k * 0.5;
        } else {
          R.x[i] -= dx * k;
          R.y[i] -= dy * k;
        }
        if (R.y[i] > fl) {
          R.y[i] = fl;
          R.ox[i] = lerp(R.ox[i], R.x[i], 0.4);
        }
      }
  }
  R.t = RT;
  const c = Pen.c,
    pts = [];
  for (let i = 0; i <= n; i++) pts.push(R.x[i], R.y[i]);
  c.save();
  if (Pen.base) c.setTransform(Pen.base);
  else c.resetTransform();
  Pen.line(pts, { w: o.w || 1.4, col: o.col, seed: o.seed || 3, j: 0.25, p: a.p });
  c.restore();
}

// ----- face parts -----
// a round chalk eye. lid 0 (wide open) .. 1 (shut), or 'h': shut and happy. brow: tilt in radians (+ = angry toward the nose), null = none
function drawEye(a, x, y, r, lid, brow, o) {
  o = o || {};
  const sd = a.seed + (o.sd || 0),
    ep = clamp(a.p * 4 - 3, 0, 1);
  if (ep <= 0) return; // the eyes go in last
  if (lid === 'h') Pen.line(Pen.arc(x, y + r * 0.5, r * 0.95, r * 0.8, Math.PI + 0.35, TAU - 0.35, 6), { w: 2.1, seed: sd + 1, j: 0.25, p: a.p });
  else if (a.blinkT < 0 || lid >= 1) Pen.line([x - r, y + 0.5, x + r, y + 0.8], { w: 2, seed: sd + 1, j: 0.3, p: a.p });
  else {
    Pen.dot(x, y, r, COL.chalk, ep);
    const c = Pen.c;
    c.fillStyle = COL.dark;
    c.globalAlpha = ep;
    const pr = r * (o.pupil || 0.46),
      px = x + a.lookX * (r - pr) * (o.reach || 0.8),
      py = y + (a.id === 'cleo' ? (r - pr) * 0.12 : a.lookY * (r - pr) * 0.7) + lid * r * 0.3; // cleo's pupils sit level, a touch low: white above them reads bright. looking up, her head tips instead
    c.beginPath();
    c.arc(px, py, pr, 0, TAU);
    c.fill();
    if (o.shine) {
      c.fillStyle = COL.chalk;
      c.beginPath();
      c.arc(px + pr * 0.4, py - pr * 0.25, pr * 0.26, 0, TAU);
      c.fill();
      c.fillStyle = COL.dark;
    }
    if (lid > 0) {
      c.beginPath();
      c.rect(x - r - 1, y - r - 1, r * 2 + 2, r * 2 * lid * 0.62 + 1);
      c.fill();
      Pen.line([x - r - 0.6, y - r + r * 2 * lid * 0.62, x + r + 0.8, y - r + r * 2 * lid * 0.62 + (o.droop || 0)], {
        w: 2.1,
        seed: sd + 2,
        j: 0.25,
        p: a.p
      });
    }
    c.globalAlpha = 1;
  }
  if (brow != null) {
    const bw = r * (o.browW || 1.5),
      by = y - r - 3.2 + (o.browY || 0),
      s = Math.sin(brow) * bw;
    Pen.line([x - bw, by + s * -1, x + bw, by + s], { w: o.browT || 2.6, seed: sd + 3, j: 0.3, p: a.p });
  }
}
// mouths: flat, smile, frown, o, grin, smirk, wavy, yell, big, tongue, teeth. opens and shuts while talking
function drawMouth(a, x, y, w, kind) {
  const t = talking(a),
    open = t && Math.floor((RT - a.talkT) * 9 + a.seed) % 3 !== 0,
    sd = a.seed + 40,
    c = Pen.c;
  if (kind === 'yell' || kind === 'big') {
    // wide open: a shout, or a laugh
    const rr = w * (kind === 'yell' ? 0.75 : 0.95),
      ry = w * (kind === 'yell' ? 1 + 0.15 * Math.sin(RT * 30) : 0.7),
      pts =
        kind === 'big'
          ? [x - rr, y - 1, x + rr, y - 1.5, x + rr * 0.6, y + ry, x - rr * 0.5, y + ry * 0.95]
          : Pen.oval(x, y + ry * 0.6, rr, ry, 10, sd, 0.1);
    Pen.fill(pts, '#0c0c0e', a.p);
    Pen.line(pts, { close: true, w: 1.9, seed: sd, j: 0.25, p: a.p });
    return;
  }
  if (open || kind === 'o') {
    const rr = kind === 'o' ? w * 0.42 : w * 0.5,
      ry = kind === 'o' ? w * 0.5 : w * (0.28 + 0.16 * Math.abs(Math.sin(RT * 13)));
    const pts = Pen.oval(x, y + 1, rr, ry, 9, sd, 0.1);
    Pen.fill(pts, '#0c0c0e', a.p);
    Pen.line(pts, { close: true, w: 1.9, seed: sd, j: 0.25, p: a.p });
    return;
  }
  if (kind === 'puff') {
    // holding her breath: the lips pressed in a little knot, the cheeks blown out round on both sides
    Pen.line([x - w * 0.35, y, x + w * 0.35, y - 0.2], { w: 2, seed: sd, j: 0.2, p: a.p });
    Pen.line(Pen.arc(x + w * 2.3, y - 2.2, w * 1.25, w * 1.5, -1.25, 1.25, 6), { w: 1.6, seed: sd + 3, j: 0.25, p: a.p });
    Pen.line(Pen.arc(x - w * 2.5, y - 2.2, w * 1.1, w * 1.4, Math.PI - 1.2, Math.PI + 1.2, 6), { w: 1.6, seed: sd + 4, j: 0.25, p: a.p });
    return;
  }
  if (kind === 'easy')
    Pen.line(Pen.arc(x, y - w * 0.05, w * 0.62, w * 0.16, 0.2, Math.PI - 0.2, 5), { w: 2, seed: sd, j: 0.2, p: a.p }); // a mouth at rest: nearly level, the corners only just up
  else if (kind === 'smile') Pen.line(Pen.arc(x, y - w * 0.3, w * 0.7, w * 0.6, 0.25, Math.PI - 0.25, 6), { w: 2.2, seed: sd, j: 0.25, p: a.p });
  else if (kind === 'frown')
    Pen.line(Pen.arc(x, y + w * 0.55, w * 0.7, w * 0.55, Math.PI + 0.3, TAU - 0.3, 6), { w: 2.2, seed: sd, j: 0.25, p: a.p });
  else if (kind === 'grin') {
    const pts = [x - w, y - 1.5, x + w, y - 2.5, x + w * 0.7, y + w * 0.55, x - w * 0.6, y + w * 0.6];
    Pen.fill(pts, COL.chalk, a.p * 0.9);
    Pen.line(pts, { close: true, w: 1.6, seed: sd, j: 0.3, p: a.p });
  } else if (kind === 'smirk')
    Pen.line([x - w * 0.7, y + 0.6, x + w * 0.2, y + 0.4, x + w * 0.9, y - w * 0.5], { w: 2.2, seed: sd, j: 0.25, p: a.p });
  else if (kind === 'wavy')
    Pen.line([x - w * 0.8, y, x - w * 0.3, y - 1.6, x + w * 0.2, y + 1.2, x + w * 0.8, y - 0.6], { w: 2, seed: sd, j: 0.3, p: a.p });
  else if (kind === 'tongue') {
    Pen.line([x - w * 0.7, y, x + w * 0.7, y - 0.4], { w: 2.1, seed: sd, j: 0.25, p: a.p });
    const tp = Pen.oval(x + w * 0.55, y + 1.6, 1.7, 1.9, 7, sd + 1, 0.1);
    Pen.fill(tp, '#d98a8a', a.p);
    Pen.line(tp, { close: true, w: 1.3, seed: sd + 1, j: 0.2, p: a.p });
  } // concentrating
  else if (kind === 'teeth') {
    const pts = [x - w, y - 1.6, x + w, y - 2, x + w * 0.9, y + 1.8, x - w * 0.9, y + 2];
    Pen.fill(pts, COL.chalk, a.p * 0.9);
    Pen.line(pts, { close: true, w: 1.6, seed: sd, j: 0.3, p: a.p });
    Pen.line([x - w * 0.9, y, x + w * 0.9, y - 0.2], { w: 1, col: COL.dark, seed: sd + 2, j: 0.2, p: a.p });
  } // gritted
  else Pen.line([x - w * 0.7, y, x + w * 0.7, y - 0.5], { w: 2.2, seed: sd, j: 0.25, p: a.p });
}
const FACES = {
  // lid, brow tilt, mouth, (the second eye's lid, if it differs)
  flat: [0.42, 0.05, 'flat'],
  annoyed: [0.5, 0.38, 'flat'],
  wide: [0, -0.25, 'o'],
  smile: [0.2, -0.12, 'smile'],
  sad: [0.35, -0.4, 'frown'],
  smug: [0.45, 0.3, 'smirk'],
  grin: [0.15, -0.1, 'grin'],
  soft: [0.3, -0.2, 'smile'],
  worry: [0.1, -0.42, 'wavy'],
  shut: [1, 0, 'flat'],
  tight: [0.05, -0.38, 'flat'],
  yell: [0, -0.3, 'yell'],
  effort: [0.5, 0.42, 'tongue', 0.85],
  strain: [0.35, 0.5, 'teeth', 0.9],
  laugh: ['h', -0.18, 'big'],
  happy: ['h', -0.12, 'grin'],
  phew: [0.6, -0.3, 'o'],
  roll: [0.5, 0.1, 'flat'],
  panic: [0, -0.45, 'yell'],
  dead: [0.95, 0.02, 'flat'],
  hero: [0.1, 0.4, 'grin'],
  heroShut: ['h', 0.45, 'smirk'],
  skept: [0.45, 0.36, 'wavy', 0.75],
  hold: [0.3, -0.26, 'wavy'],
  puff: [0.02, -0.34, 'puff'], // holding her breath: eyes right open, cheeks blown out
  squint: [0.6, 0.34, 'flat'], // screwing her eyes up to see in the dark
  sly: [0.4, 0.14, 'flat'] // eyes slid to one side, the head not turned yet
};

// how far a foot swings so the planted one keeps still on the ground: it slides back under the body exactly as fast as the body goes forward
// (the phase runs at 7.2·speed/62 + 1.5 a second, see stepActor; a sine stride covers .64 of its swing on average over a step)
const strideFor = (a, lo, hi) => {
  const v = a.gs || Math.abs(a.vx) || 55;
  return clamp(v / ((a.rate || (7.2 * v) / 62 + 1.5) * 0.64), lo, hi);
};
// ----- legs and shoes, shared -----
function legs(a, hipW, hipY, len, o) {
  o = o || {};
  const mv = a.moving && !o.still,
    sw = mv ? Math.sin(a.ph) : 0,
    cw = mv ? Math.cos(a.ph) : 0,
    stride = mv ? strideFor(a, 6, len * 0.5) : 0;
  const out = [];
  for (let i = 0; i < 2; i++) {
    const s = i ? 1 : -1,
      u = sw * stride * -s, // how far this foot is ahead of her, along the way she's going
      fz = mv && a.dcz ? footZ(a, u * a.dcz) : null, // and so how far back or forward in depth
      fx = s * (hipW + (o.st || 0)) + (i ? o.ff || 0 : -(o.fb || 0)) + u * (mv && a.dcx != null ? a.dcx * (a.f || 1) : 1) + (fz ? fz.ox : 0),
      tip = mv ? o.tip || 0 : 0, // tiptoeing: the knee comes right up and the toe points, and the planted foot is up on its toes
      up = Math.max(0, cw * -s),
      ang = tip * (0.22 + Math.pow(up, 0.7) * 0.5), // the foot's tilt, toe down
      toeUp = tip ? (o.toeL || 12) * Math.sin(ang) + 5.5 * (Math.cos(ang) - 1) : 0, // so the toe, not the heel, is what touches
      lift = up * (len * (0.16 + 0.36 * tip)) + toeUp + (i ? o.lf || 0 : o.lb || 0) - (fz ? fz.oy : 0),
      kx =
        (s * hipW + fx) / 2 +
        (mv ? 2.2 : 0) +
        (lift > 0 ? 2 : 0) +
        up * tip * len * 0.22 +
        (o.bend || 0) +
        (i ? o.kF || 0 : o.kB || 0) +
        (o.hs || 0) * 0.5; // kF/kB: one knee a little soft. hs: the hips shifted over one foot
    if (o.sit > 0.02) {
      // sitting on the ground: a real knee, up, between the hip and the foot (o.L: the whole leg)
      const kn = ik(s * hipW, hipY, fx, -lift - (o.shoeH || 5), o.L / 2, o.L / 2, 3),
        k0x = kx + (i ? (o.ff || 0) * 0.45 : 0),
        k0y = hipY + (len - lift) * 0.52 - (i ? (o.ff || 0) * 0.25 : 0);
      out.push({ hx: s * hipW + (o.hs || 0), fx, fy: -lift, kx: lerp(k0x, kn[0], o.sit), ky: lerp(k0y, kn[1], o.sit) });
      continue;
    }
    out.push({
      ang,
      hx: s * hipW + (o.hs || 0),
      fx,
      fy: -lift,
      kx: kx + (i ? (o.ff || 0) * 0.45 : 0),
      ky: hipY + (len - lift) * 0.52 - (i ? (o.ff || 0) * 0.25 : 0) + (i ? o.kF || 0 : o.kB || 0) * 0.25
    }); // a lunge: the front knee bends forward
  }
  for (const L of out)
    Pen.line([L.hx, hipY, L.kx, L.ky, L.fx, L.fy - (o.shoeH || 5)], { w: o.w || 3.2, seed: a.seed + 11 + (L.hx > 0 ? 3 : 0), j: 0.5, p: a.p });
  return out;
}
function shoe(a, L, w, h, o) {
  o = o || {};
  const x = L.fx - w * 0.32,
    y = L.fy,
    pts = [x, y, x + 0.5, y - h, x + w * 0.5, y - h - 0.6, x + w * 0.86, y - h * 0.62, x + w, y - h * 0.2, x + w, y];
  Pen.shape(pts, { w: 2.6, seed: a.seed + 20 + (L.hx > 0 ? 5 : 0), j: 0.35, p: a.p, fill: o.fill });
  if (o.toe) Pen.hatch([x + w * 0.5, y, x + w * 0.5, y - h, x + w, y - h * 0.5, x + w, y], { gap: 2, w: 1.3, seed: a.seed + 30, p: a.p, al: 0.9 });
  if (o.lace) {
    Pen.line([x + 1.5, y - h - 1.6, x + w * 0.55, y - h - 2.2], { w: 1.7, col: o.lace, seed: a.seed + 31, j: 0.3, p: a.p });
    Pen.line([x + 1.5, y - h - 4.6, x + w * 0.5, y - h - 5.2], { w: 1.7, col: o.lace, seed: a.seed + 32, j: 0.3, p: a.p });
  }
}
function begin(a) {
  const c = Pen.c;
  c.save();
  c.translate(a.x, a.y - a.hop);
  c.scale(a.f * (1 - a.sq * 0.5), 1 + a.sq);
  if (a.tilt) c.rotate(a.tilt); // turned over whole, about the feet (lying on the grass: lieTo in story.js keeps the hips where they are)
}

// the flyer: wet paper, a pizza doodled on it, "2 for 1". drawn w by h around (0,0). peel: its top back corner folded down. wrap: bent round a face
function flyer(w, h, o) {
  o = o || {};
  const c = Pen.c,
    p = o.p == null ? 1 : o.p,
    sd = o.sd || 900,
    x0 = -w / 2,
    y0 = -h / 2,
    x1 = w / 2,
    y1 = h / 2,
    bw = (o.wrap || 0) * 2.2,
    pk = clamp(o.peel || 0, 0, 1),
    cx = w * 0.42 * pk,
    cy = h * 0.4 * pk;
  const pts = [x0 + cx, y0, x1 - bw, y0, x1 + bw * 0.4, 0, x1, y1, x0, y1 - 0.5, x0 + bw * 0.6, 0, x0, y0 + cy];
  Pen.fill(pts, '#e6e0d2', 0.96 * p);
  if (o.wet) {
    Pen.fill(Pen.oval(-w * 0.15, h * 0.12, w * 0.3, h * 0.22, 9, sd, 0.3), '#9a958a', 0.3 * p);
    Pen.fill(Pen.oval(w * 0.22, -h * 0.2, w * 0.16, h * 0.14, 8, sd + 1, 0.3), '#9a958a', 0.25 * p);
  }
  Pen.line(pts, { close: true, w: 1.6, col: COL.chalk, seed: sd + 2, j: 0.35, p });
  // the pizza: a slice, crust at the top, three pepperonis
  const s = Math.min(w, h) / 30,
    px = -w * 0.14,
    py = -h * 0.14;
  c.save();
  c.translate(px, py);
  c.scale(s, s);
  const sl = [-9, -6, 9, -6, 0, 11];
  Pen.fill(sl, '#e8c070', 0.55 * p);
  Pen.line(sl, { close: true, w: 1.4, col: '#6a4a30', seed: sd + 3, j: 0.3, p });
  Pen.line(Pen.arc(0, -6, 9.5, 3, Math.PI, TAU, 6), { w: 2, col: '#b07a40', seed: sd + 4, j: 0.3, p });
  for (const [dx, dy] of [
    [-3, -2],
    [3, -1],
    [0, 4]
  ])
    Pen.dot(dx, dy, 1.5, '#c0503c', 0.9 * p);
  c.restore();
  // 2 for 1, in marker
  c.save();
  c.translate(w * 0.2, h * 0.12);
  c.rotate(-0.12);
  Hand.write(c, '2 for 1', 0, 0, Math.max(5, h * 0.2), null, { align: 'center', col: '#c0503c', al: p, seed: sd + 5 });
  c.restore();
  Pen.line([x0 + w * 0.15, y1 - h * 0.14, x1 - w * 0.2, y1 - h * 0.16], { w: 1, col: '#6a6458', seed: sd + 6, j: 0.3, al: 0.7 * p }); // small print
  if (pk > 0.02) {
    const fp = [x0 + cx, y0, x0, y0 + cy, x0 + cx * 0.85, y0 + cy * 0.9];
    Pen.fill(fp, '#bdb6a6', p);
    Pen.line(fp, { close: true, w: 1.3, col: COL.chalk, seed: sd + 7, j: 0.3, p });
  } // the corner, peeled back: its back is plain
}

// ---------- the soda can: an 80s can, no brand. a chalk outline, a stripe round it, the tab on top. about 10 tall, centred on (0,0) ----------
// o: { open (the tab is up, there's a hole), sq (0..1, squeezed in a fist: it pinches in the middle), dent }
const SODA = '#e6b872'; // orange soda, in chalk
function sodaCan(p, sd, o) {
  o = o || {};
  const q = o.sq || 0,
    w = 2.9,
    pin = q * 1.3;
  const body = [
    -w + 0.4,
    -5,
    -w,
    -4,
    -w + pin * 0.3,
    -1.5,
    -w + pin,
    0.5,
    -w + pin * 0.4,
    2.8,
    -w,
    4.4,
    -w + 0.5,
    5.2,
    w - 0.5,
    5.2,
    w,
    4.4,
    w - pin * 0.5,
    2.5,
    w - pin,
    0.2,
    w - pin * 0.2,
    -1.8,
    w,
    -4,
    w - 0.4,
    -5
  ];
  Pen.fill(body, COL.dark, p);
  Pen.line([-1.6, -3.6, -1.5 + pin * 0.4, 0.6, -1.7, 3.8], { w: 1, seed: sd + 1, j: 0.25, p, al: 0.55 }); // where the light catches it
  Pen.line([-w + 0.2, -0.8 + pin * 0.4, -1, 0.4, 1, -1.4, w - 0.2, -0.2 + pin * 0.2], { w: 1.6, col: '#d9606a', seed: sd + 2, j: 0.3, p, al: 0.9 }); // a stripe round it, wavy, the way they were
  Pen.line([-w + 0.3, -2.6, w - 0.3, -2.7], { w: 0.9, col: SODA, seed: sd + 3, j: 0.2, p, al: 0.8 });
  Pen.line(body, { close: true, w: 1.6, seed: sd, j: 0.3, p });
  Pen.line(Pen.arc(0, -5, w - 0.4, 0.9, Math.PI, TAU, 6), { w: 1.2, seed: sd + 4, j: 0.15, p, al: 0.9 }); // the top rim
  if (o.open) {
    Pen.dot(0.9, -5.1, 0.75, '#0c0c0e', p);
    Pen.line([-0.7, -5.2, -1.6, -7.2], { w: 1.1, seed: sd + 5, j: 0.15, p }); // the tab, up
  } else Pen.line([-1.2, -5.1, 0.9, -5.2], { w: 1.1, seed: sd + 5, j: 0.15, p }); // the tab, flat
}

// cleo's little notebook, open in her front hand, and the pencil going in the other (a.book: how far out it is, 0..1; a.writing: since when)
function notebook(a, hf, hb) {
  const c = Pen.c,
    p = a.p * clamp(a.book, 0, 1),
    sd = a.seed + 700;
  c.save();
  c.translate(hf[2] + 2, hf[3] - 2);
  c.rotate(-0.35);
  const pg = [-1, -6, 9, -7, 10, 1, 0, 2];
  Pen.shape(pg, { w: 1.5, seed: sd, p, j: 0.3, fill: '#d8d2c4' });
  Pen.line([0, -6.5, 0.5, 1.5], { w: 1.2, col: COL.dark, seed: sd + 1, p, j: 0.2 }); // the spine, spiral-bound
  for (let i = 0; i < 3; i++) Pen.line([2, -4 + i * 2, 8, -4.4 + i * 2], { w: 0.8, col: '#6a6a72', seed: sd + 2 + i, p, j: 0.4, al: 0.8 }); // lines on the page
  c.restore();
  // the pencil: from her other hand to the page, scribbling while she writes
  const wr = a.writing != null && RT - a.writing < 2.2 ? 1 : 0,
    wx = hf[2] + 6 + Math.sin(RT * 23) * 1.6 * wr,
    wy = hf[3] - 5 + Math.sin(RT * 7.3) * 0.8 * wr;
  Pen.line([wx + 1.5, wy - 6.5, wx, wy], { w: 1.8, col: '#d9b25a', seed: sd + 6, p, j: 0.15 });
  Pen.dot(wx, wy, 0.8, COL.dark, p);
  Pen.shape(Pen.oval(wx + 2.4, wy - 7.5, 2.6, 2.4, 7, sd + 7, 0.1), { w: 1.6, seed: sd + 8, p, fill: COL.skin }); // her fingers on it
}
// ---------- CLEO: an ordinary kid, a bit of a tomboy. a sage green hoodie a size too big, sleeves over her hands ----------
// a sleeve: shoulder, elbow, cuff. the cuff hides in the pocket when that's where the hand is
// cleo's arm: a hoodie sleeve with an elbow in it, a ribbed cuff, a hand. in her pocket, the hand is in her pocket
function sleeve(a, sx, sy, tx, ty, seed, side, reach, watch, fore) {
  const l1 = 14 * (reach || 1),
    l = l1 * (fore || 1), // fore: the forearm shorter than the upper arm, coming toward you
    j = ik(sx, sy, tx, ty, l1, l, side || 2),
    ex = watch ? 0 : 2, // the sleeves are a bit long for her: they run on past the wrist and bunch there
    ox = ((j[2] - j[0]) / l) * ex,
    oy = ((j[3] - j[1]) / l) * ex,
    t = tube([sx, sy, j[0], j[1], j[2] + ox, j[3] + oy], [6.6, 6.2, watch ? 5.6 : 6.6]),
    ux = (j[3] - j[1]) / l,
    uy = -(j[2] - j[0]) / l,
    cx = j[0] + (j[2] - j[0]) * 0.93,
    cy = j[1] + (j[3] - j[1]) * 0.93,
    out = !(j[2] > -10 && j[2] < 11 && j[3] > -51 && j[3] < -39),
    hand = () => {
      const f = reach > 1 ? 1.25 : 1,
        o = watch ? 0 : 2.6;
      Pen.shape(
        Pen.oval(
          j[2] + ox + uy * -1.5 + (ox / (ex || 1)) * o * 0.5,
          j[3] + oy + ux * 1.5 + (oy / (ex || 1)) * o * 0.5,
          3.1 * f,
          2.8 * f,
          7,
          seed + 20,
          0.1
        ),
        {
          w: 2,
          seed: seed + 21,
          p: a.p,
          fill: COL.skin
        }
      );
    }; // thrown out at full stretch it's a fist
  if (out && !watch) hand(); // under the sleeve: only her fingers show
  Pen.shape(t, { w: 2.3, col: OL(COL.green), fill: UN(COL.green), seed, p: a.p, j: 0.4 });
  Pen.hatch(t, { gap: 3.2, w: 1.3, col: COL.green, seed: seed + 1, p: a.p, al: HA(0.7) });
  // the ribbed cuff: a band, a few ticks across it
  {
    const vx = (j[2] - j[0]) / l,
      vy = (j[3] - j[1]) / l,
      c0x = watch ? j[0] + vx * l * 0.62 : cx,
      c0y = watch ? j[1] + vy * l * 0.62 : cy; // pushed back, the cuff is bunched up the forearm
    Pen.line([c0x - ux * 3.2, c0y - uy * 3.2, c0x + ux * 3.2, c0y + uy * 3.2], { w: 1.4, seed: seed + 2, p: a.p, j: 0.3, al: 0.8 });
    if (!watch)
      for (let i = 0; i < 2; i++) {
        const bx = j[0] + vx * l * (0.66 + i * 0.13),
          by = j[1] + vy * l * (0.66 + i * 0.13),
          sg = i ? 1 : -1;
        Pen.line([bx - ux * 3 * sg, by - uy * 3 * sg, bx + vx * 0.9, by + vy * 0.9, bx + ux * 1.2 * sg, by + uy * 1.2 * sg], {
          w: 1.1,
          seed: seed + 14 + i,
          p: a.p,
          j: 0.25,
          al: 0.7
        });
      } // bunched
    for (let i = 1; i < 4; i++) {
      const tx = c0x + vx * 0.7 * i - ux * (2.4 - i * 1.2),
        ty = c0y + vy * 0.7 * i - uy * (2.4 - i * 1.2);
      Pen.line([tx - vx * 0.4, ty - vy * 0.4, tx + vx * 1.6, ty + vy * 1.6], { w: 0.9, seed: seed + 10 + i, p: a.p, j: 0.1, al: 0.6 });
    }
  }
  if (out && watch) {
    // her watch: a digital one, a black strap, a square face. pushed back for a look, it's the biggest thing on her arm
    const vx = (j[2] - j[0]) / l,
      vy = (j[3] - j[1]) / l,
      t = watch ? 0.8 : 0.93,
      wx = j[0] + (j[2] - j[0]) * t,
      wy = j[1] + (j[3] - j[1]) * t,
      k = watch ? 1.7 : 1,
      fx = -ux * 1.2,
      fy = -uy * 1.2; // the face sits on top of the wrist
    if (watch) {
      const arm = tube([j[0] + vx * l * 0.66, j[1] + vy * l * 0.66, j[2], j[3]], [5.2, 4.8]);
      Pen.shape(arm, { w: 2, seed: seed + 30, p: a.p, j: 0.3, fill: COL.skin });
    } // the bare wrist
    Pen.line([wx - ux * 2.8, wy - uy * 2.8, wx + ux * 2.8, wy + uy * 2.8], { w: 2.4, col: COL.pencil, seed: seed + 3, p: a.p, j: 0.15, al: 0.8 });
    const f = [
      wx + fx - vx * 2 * k - ux * 1.6 * k,
      wy + fy - vy * 2 * k - uy * 1.6 * k,
      wx + fx + vx * 2 * k - ux * 1.6 * k,
      wy + fy + vy * 2 * k - uy * 1.6 * k,
      wx + fx + vx * 2 * k + ux * 1.4 * k,
      wy + fy + vy * 2 * k + uy * 1.4 * k,
      wx + fx - vx * 2 * k + ux * 1.4 * k,
      wy + fy - vy * 2 * k + uy * 1.4 * k
    ];
    Pen.shape(f, { w: 1.3, seed: seed + 4, p: a.p, j: 0.1, fill: COL.dark });
    if (watch)
      Pen.line([wx + fx - vx * 1.1, wy + fy - vy * 1.1, wx + fx + vx * 1.1, wy + fy + vy * 1.1], {
        w: 1,
        col: COL.green,
        seed: seed + 5,
        p: a.p,
        j: 0.1,
        al: 0.9
      }); // the digits, lit faintly green
  }
  if (out && watch) hand();
  return j;
}
const CLEO_TORCH = 0;
// her eyes: r (was 4.7, a mascot's), pupil (was .62 of it, with a shine), brow width (times r) and height
const CLEO_EYE = { r: 4.5, pupil: 0.66, shine: 1, browW: 0.82, browY: -2.1 }; // big, with a shine: the owner tried them smaller (3.4) and came back ("make her eyes bigger it looks better"). a small pupil in a lot of white read as frightened
const CLEO_WIDE = { wide: 1.06, panic: 1.1, yell: 1.05, puff: 1.12 }; // faces that open her eyes wider than that
// freckles over her nose and the top of her cheeks, placed by hand: x, y, size, strength (in her head's units)
const CLEO_FRECKLES = [
  [-1.4, 9.6, 0.5, 0.6],
  [0.8, 10.5, 0.45, 0.5],
  [-0.1, 11.9, 0.4, 0.45],
  [6.4, 8.6, 0.5, 0.55],
  [8.2, 7.7, 0.42, 0.5],
  [7.7, 9.6, 0.38, 0.45],
  [15, 9.9, 0.45, 0.5]
];
// a number that springs toward t (and overshoots a little), kept on a: a[key], a[key + 'V']
function spring1(a, key, t, k, z, dt) {
  let x = a[key] || 0,
    v = a[key + 'V'] || 0;
  const n = Math.max(1, Math.ceil(dt / 0.005)),
    h = dt / n,
    c = 2 * z * Math.sqrt(k);
  for (let i = 0; i < n; i++) {
    v += (k * (t - x) - c * v) * h;
    x += v * h;
  }
  a[key] = x;
  a[key + 'V'] = v;
}
function drawCleo(a) {
  const F = FACES[a.face] || FACES.flat,
    P = a.P,
    mv = a.moving,
    bob = mv ? Math.abs(Math.sin(a.ph)) * 2.6 : Math.sin(RT * 1.7) * 0.5,
    sd = a.seed,
    p = a.p,
    cr = P.cr,
    HIP = 38;
  // standing about with nothing asked of her (her 'pocket' pose, still for a moment) she stands the way kids do: the weight on one leg,
  // the other knee soft, a thumb hooked under a strap of her pack, the other hand in her pocket. now and then, at no set rhythm, she
  // shifts her weight or tugs the strap. idK: how far into that she is (a spring), idW: where her weight is (+1 the back leg, -1 the front)
  const dt = Math.min(FDT, 0.05);
  a.stillT = mv || a.hop > 0 || a.pose !== 'pocket' ? 0 : (a.stillT || 0) + dt;
  spring1(a, 'idK', a.stillT > 1.1 ? 1 : 0, a.stillT > 1.1 ? 70 : 160, 0.62, dt);
  if (a.idWT == null) {
    a.idWT = 1;
    a.idW = 1;
    a.fidT = 2 + Math.random() * 3;
  }
  if (a.idK > 0.8) {
    a.fidT -= dt;
    if (a.fidT <= 0) {
      if (Math.random() < 0.55)
        a.idWT = a.idWT > 0 ? -0.45 : 0.8 + Math.random() * 0.3; // onto the other foot, and back again later
      else a.tugT = RT; // a tug on the strap
      a.fidT = 3.2 + Math.random() * 5.5;
    }
  }
  spring1(a, 'idW', a.idWT, 22, 0.75, dt);
  const id = clamp(a.idK, 0, 1.15),
    tg = a.tugT != null && RT - a.tugT < 0.8 ? Math.sin((Math.PI * (RT - a.tugT)) / 0.8) : 0,
    iw = a.idW * id;
  spring1(a, 'snk', a.sneak ? 1 : 0, 90, 0.7, dt);
  const snk = clamp(a.snk, 0, 1),
    bobT = mv ? Math.abs(Math.sin(a.ph)) * 3.4 * snk : 0; // tiptoeing she goes up with each lifted knee, and down as the foot goes in
  begin(a);
  // high-waisted straight jeans, a little loose, turned up once above the ankle; white socks pushed down, and clean low sneakers with a green stripe
  const L = legs(a, 4.8, -HIP + cr - bobT, HIP - cr + bobT, {
    tip: snk,
    toeL: 11,
    sit: clamp(P.sit, 0, 1),
    L: HIP,
    w: 2.6,
    bend: cr * 0.9,
    st: P.st,
    ff: P.ff,
    fb: P.fb,
    lf: P.lf,
    lb: P.lb,
    kF: Math.max(0, iw) * 2.6,
    kB: Math.max(0, -iw) * 2.6,
    hs: -iw * 1.3
  });
  for (const l of L) {
    const s = l.hx > 0 ? 1 : -1,
      ax = l.fx,
      ay = l.fy - 5.5, // the ankle
      sx = ax - l.kx,
      sy = ay - l.ky,
      sl = Math.hypot(sx, sy) || 1,
      ux = sx / sl,
      uy = sy / sl, // down the shin
      at = d => [ax - ux * d, ay - uy * d], // d above the ankle, on the shin
      hem = at(7.2),
      cu = at(10.2),
      dn = s > 0, // one sock has slipped down round her ankle since this morning. the other is still where she put it
      top = dn ? at(2.3) : hem;
    if (dn) Pen.shape(tube([hem[0], hem[1], top[0], top[1]], [4.6, 4.4]), { w: 1.8, seed: sd + 38, p, j: 0.25, fill: COL.skin });
    // the sock: white, bunched, a green stripe
    const so = tube([top[0], top[1], ax + ux * 1.5, ay + uy * 1.5], dn ? [8.6, 7.4] : [6.6, 6.2]);
    Pen.shape(so, { w: 2, seed: sd + 44 + s, p, j: 0.35 });
    Pen.hatch(so, { gap: 1.9, w: 1.2, seed: sd + 45 + s, p, slant: 0.3, al: 0.85 });
    const nx = -uy,
      ny = ux,
      b1 = at(dn ? 0.7 : 2.2),
      b2 = at(dn ? 1.7 : 4);
    Pen.line([b1[0] - nx * 3, b1[1] - ny * 3, b1[0], b1[1] + 0.9, b1[0] + nx * 3, b1[1] + ny * 3], {
      w: 1.1,
      col: COL.dark,
      seed: sd + 46 + s,
      p,
      j: 0.3
    });
    Pen.line([b2[0] - nx * 3.2, b2[1] - ny * 3.2, b2[0] + nx * 3.2, b2[1] + ny * 3.2], { w: 1.6, col: COL.green, seed: sd + 47 + s, p, j: 0.3 });
    // the jeans, down to the cuff
    const jn = tube([l.hx, -HIP - 1 + cr - bobT, l.kx, l.ky, cu[0], cu[1]], [10.6, 9.8, 10]);
    Pen.shape(jn, { w: 2.5, seed: sd + 40 + s, p, j: 0.45 });
    Pen.hatch(jn, { gap: 4.2, w: 1.1, seed: sd + 41 + s, p, slant: 0.5, al: 0.3 });
    // the turn-up: a rolled band, a little wider, its two edges
    const tu = tube([cu[0], cu[1], hem[0], hem[1]], [11.4, 11.6]);
    Pen.shape(tu, { w: 2.2, seed: sd + 42 + s, p, j: 0.35 });
    Pen.hatch(tu, { gap: 2.6, w: 1, seed: sd + 43 + s, p, slant: -0.6, al: 0.45 });
  }
  for (const l of L) {
    const x = l.fx - 17 * 0.32,
      y = l.fy;
    Pen.c.save();
    if (l.ang) {
      Pen.c.translate(l.fx, l.fy - 4);
      Pen.c.rotate(l.ang); // the toe pointed down: tiptoeing
      Pen.c.translate(-l.fx, -(l.fy - 4));
    }
    shoe(a, l, 17, 7.2, { lace: COL.chalk, toe: 1 });
    Pen.hatch([x + 1, y - 0.5, x + 1.5, y - 6.6, x + 8.5, y - 7.4, x + 9, y - 0.5], { gap: 3, w: 1, seed: sd + 48, p, slant: 0.5, al: 0.4 }); // white leather, a bit scuffed
    Pen.line([x + 2, y - 2.6, x + 7, y - 4.6, x + 12.5, y - 2.2], { w: 1.6, col: COL.green, seed: sd + 49 + (l.hx > 0 ? 2 : 0), p, j: 0.25 }); // the stripe
    Pen.line([x - 0.4, y + 0.2, x + 17.4, y + 0.2], { w: 2.8, seed: sd + 50, p, j: 0.3 }); // the sole
    Pen.c.restore();
  }
  const c = Pen.c;
  c.translate(0, -bob - bobT + cr);
  const wn = windX(),
    wl = wn * a.f;
  c.translate(-iw * 1.3, -HIP); // her hips sit over the foot that has her weight
  c.rotate(P.lean + id * 0.03 + (mv ? 0 : Math.sin(RT * 0.9 + 1) * 0.018) - wl * 0.06 + Math.sin(RT * 47) * 0.012 * Math.abs(wn));
  c.translate(0, HIP); // she leans from the hips, and shifts her weight when she stands. into the wind, holding it, a tremble
  const sway = mv ? Math.sin(a.ph) * 1.2 : 0,
    sl = (a.face === 'sad' ? 2 : 0) + id * 0.9, // standing about, her shoulders round a little under the pack
    wag = Math.sin(RT * 15) * P.wag * 3.5;
  const hbk = sleeve(a, -7.5, -66 + sl, P.hBx - sway * 0.6, P.hBy, sd + 3, P.ak > 0.5 ? -1 : 2); // back arm. on her hip, the elbow sticks out behind
  // her backpack, on both shoulders, done up. she packed it
  {
    const bp = [-9, -68 + sl, -18, -67.5 + sl, -22.5, -62, -23.5, -47, -20.5, -42.5, -9, -42.5];
    Pen.shape(bp, { w: 2.5, seed: sd + 90, p, j: 0.35 });
    Pen.hatch(bp, { gap: 3.8, w: 1.1, seed: sd + 91, p, slant: 0.6, al: 0.32 });
    Pen.line([-20.8, -45.5, -9.5, -45.8], { w: 1.3, seed: sd + 92, p, j: 0.3, al: 0.7 }); // the bottom panel
    // the front pocket, bulging out behind her, zipped round in an arc
    const fp = [-22.5, -58, -26, -55.5, -27, -49, -25.5, -44, -21.5, -43];
    Pen.shape(fp, { w: 2.2, seed: sd + 95, p, j: 0.3 });
    Pen.hatch(fp, { gap: 3, w: 1, seed: sd + 96, p, slant: -0.5, al: 0.3 });
    Pen.line(Pen.arc(-22.8, -50.5, 2.6, 6, Math.PI * 0.55, Math.PI * 1.45, 6), { w: 1.1, seed: sd + 97, p, j: 0.15, al: 0.8 }); // the zip
    // the keyring on the zip: a ring and a little green tag. it swings
    {
      const q = trail(a, 'keys', -25.3, -54, 0, 5, 110, 0.12, 4, 10),
        kx = q.x,
        ky = q.y;
      Pen.line([-25.3, -54, kx, ky], { w: 1.1, seed: sd + 98, p, j: 0.1 });
      const tg = Pen.oval(kx, ky + 1.6, 1.4, 2, 6, sd + 99, 0.1);
      Pen.shape(tg, { w: 1.2, col: COL.green, seed: sd + 99, p, j: 0.1 });
    }
    // a big torch, hanging by its wrist strap from a loop under the pack. off (CLEO_TORCH): it read as a bunch of keys
    if (CLEO_TORCH) {
      const ax = -19.5,
        ay = -43,
        q = trail(a, 'torch', ax, ay, 0, 9, 70, 0.14, 7, 8),
        an = Math.atan2(q.y - ay, q.x - ax) - Math.PI / 2;
      c.save();
      c.translate(ax, ay);
      c.rotate(clamp(an, -0.9, 0.9));
      Pen.line([-1.2, 0, -1.6, 2.6, 0, 3.4, 1.6, 2.6, 1.2, 0], { w: 1, seed: sd + 100, p, j: 0.1, al: 0.85 }); // the strap
      const br = [-2.4, 3, 2.4, 3, 2.5, 10.5, -2.5, 10.5],
        hd = [-2.6, 10.2, 2.6, 10.2, 4.3, 15.2, -4.3, 15.2];
      Pen.shape(br, { w: 1.7, seed: sd + 101, p, j: 0.15 });
      Pen.hatch(br, { gap: 1.8, w: 0.9, col: COL.pencil, seed: sd + 102, p, slant: 0, al: 0.5 }); // ridged grip
      Pen.shape(hd, { w: 1.9, seed: sd + 103, p, j: 0.15 });
      Pen.line([-4, 14.8, 4, 14.8], { w: 1.4, col: COL.pencil, seed: sd + 104, p, j: 0.1 }); // the glass, dark
      Pen.line([0.6, 5.2, 0.6, 7], { w: 1.4, col: COL.green, seed: sd + 105, p, j: 0.1 }); // the switch
      c.restore();
    }
  }
  // the hood, bunched up behind her neck, over the top of the pack
  Pen.shape([-11, -66 + sl, -14.5, -72.5 + sl, -8.5, -77 + sl, -1.5, -74 + sl, -3, -68 + sl], {
    w: 2.5,
    fill: UN(COL.green),
    col: OL(COL.green),
    seed: sd + 22,
    p,
    j: 0.4
  });
  // the hoodie: sage green (her colour), a front pocket, a ribbed hem
  const ar = P.arch || 0,
    fl = Math.abs(wn),
    body = [
      -10.5 - ar * 2,
      -70 + sl,
      9.5 + ar * 2,
      -70 + sl,
      13.5 + ar * 6,
      -54,
      13.5 + ar * 1.5,
      -38,
      12.5 + ar * 1.5,
      -33.5,
      4,
      -33.5 + Math.sin(RT * 29) * 1.6 * fl,
      -4,
      -33.5 + Math.sin(RT * 33 + 1) * 2.2 * fl,
      -13.5 + wl * 4 + Math.sin(RT * 37) * 1.2 * fl,
      -33.5 - fl * 2.5,
      -14 + wl * 2,
      -38,
      -13.5 + ar * 3,
      -54
    ]; // a size too big, the way sweatshirts were: chest out when she arches. the hem flaps in the wind
  Pen.shape(body, { w: 3, col: OL(COL.green), fill: UN(COL.green), seed: sd + 4, p });
  Pen.hatch(body, { gap: 3.2, w: 1.4, col: COL.green, seed: sd + 5, p, al: HA(0.8) });
  // the ribbed band at the hem: it gathers in a little at her hip
  Pen.line([-13.8, -38.2, 13.3, -38.5], { w: 1.6, seed: sd + 25, p, al: 0.85 });
  for (let i = 0; i < 9; i++) {
    const x = -11.5 + i * 3;
    Pen.line([x, -37.4, x + 0.2, -34.6], { w: 1, seed: sd + 120 + i, p, j: 0.15, al: 0.7 });
  }
  // the kangaroo pocket: a band across, the two openings slanting in
  Pen.line([-7.5, -39.5, -5.5, -48.5, 6, -48.5, 8.5, -39.5], { w: 1.8, seed: sd + 26, p, j: 0.3 });
  Pen.line([-5.5, -48.5, -9, -44], { w: 1.3, seed: sd + 29, p, j: 0.2, al: 0.7 });
  Pen.line([6, -48.5, 9.8, -44], { w: 1.3, seed: sd + 30, p, j: 0.2, al: 0.7 });
  Pen.line([-5, -70 + sl, -9, -62, -10.2, -52], { w: 2.2, seed: sd + 94, p, j: 0.3, al: 0.9 }); // a strap
  {
    const q = trail(a, 'strings', 3, -60, 0, 0, 150, 0.2, 4, 22),
      dx = q.x - 3,
      dy = q.y + 60;
    Pen.line([1.5, -69 + sl, 1 + dx, -60 + dy], { w: 1.5, seed: sd + 27, j: 0.3, p });
    Pen.line([4.5, -69 + sl, 5.3 + dx * 1.2, -61.5 + dy], { w: 1.5, seed: sd + 28, j: 0.3, p });
    Pen.dot(1 + dx, -59.6 + dy, 1, COL.chalk, p);
    Pen.dot(5.3 + dx * 1.2, -61.1 + dy, 1, COL.chalk, p);
  } // the drawstrings, the same length, tipped. they swing
  // the other strap, over her front shoulder. standing about, her thumb is hooked under it
  const st = tube([5.2, -70.5 + sl, 8.8, -63, 11, -56, 11.4, -50], [2.8, 3, 3, 2.6]);
  Pen.shape(st, { w: 1.5, seed: sd + 93, p, j: 0.25, fill: COL.dark });
  const i1 = Math.min(1, id),
    hj = sleeve(
      a,
      8,
      -66 + sl,
      lerp(P.hFx + sway * 0.4 + wag, 11.6, i1),
      lerp(P.hFy - Math.abs(wag) * 0.3, -57 + tg * 2.4, i1),
      sd + 7,
      i1 > 0.02 ? 1 : 2,
      1 + (P.arch || 0) * 0.3,
      !!a.watch,
      lerp(1, 0.55, i1)
    ); // front arm. thrown out, it stretches all the way
  if (a.ball) heldBall(a, hj[2] + 1.5, hj[3] + 4.5); // the dog's ball, between two fingers, a little away from her
  if (a.book > 0) notebook(a, hj, hbk);
  if (a.flyer) {
    c.save();
    c.translate(P.hFx + 6, P.hFy - 9);
    c.rotate(0.3);
    flyer(24, 27, { wet: 1, sd: sd + 80, p });
    c.restore();
  } // the flyer, held away from her a bit, by a corner
  if (i1 > 0.3) {
    const sp = tube([9, -62 + tg * 1.2, 10.6, -57.6 + tg * 2], [3, 3]);
    Pen.shape(sp, { w: 1.5, seed: sd + 96, p, j: 0.2, fill: COL.dark, al: Math.min(1, (i1 - 0.3) * 3) });
  } // the strap, over her thumb
  c.translate(2, -70);
  c.rotate(P.ht - id * 0.03); // her head stays up
  c.translate(-2, 70); // her head turns on her neck
  {
    c.save();
    c.translate(2.5, -86);
    a.headM = streetM();
    c.restore();
  }
  // head
  const hx = 1.5 + a.lookX * 1,
    hy = -85.5 + (a.face === 'sad' ? 2 : 0),
    tiltH = -0.03 + (a.face === 'sad' ? 0.1 : 0) + (mv ? Math.sin(a.ph) * 0.025 : 0) + a.lookY * 0.05;
  c.save();
  c.translate(hx, hy);
  c.rotate(tiltH);
  c.scale(0.87, 0.87); // a head the size a thirteen year old has
  const hw = trail(a, 'hw', -14, 6, 0, 0, 85, 0.2, 2, 24),
    wdx = clamp(hw.x + 14, -27, 20),
    wdy = clamp(hw.y - 6, -12, 6); // the wind in her hair. when it drops, the hair swings back past where it was, and settles
  const lag = (mv ? -1.5 + Math.sin(a.ph * 2) * 2 : Math.sin(RT * 1.3) * 0.6) + wdx,
    up = (mv ? Math.abs(Math.cos(a.ph)) * 2.2 : 0) - wdy * 1.4,
    tq = P.tq || 0,
    fx = -2.2 * tq;
  // her hair is down and brushed: long behind her shoulders, one side tucked behind her ear, the fringe swept across and held with a clip
  const HC = '#b98a5e',
    hp = Math.min(1, p * 1.6);
  const tone = (pts, s2, slant) => {
    Pen.fill(pts, UN(HC), hp);
    Pen.fill(pts, HC, HA(0.3) * hp);
    Pen.hatch(pts, { gap: 3, w: 1.3, col: HC, seed: sd + s2, p, slant, al: HA(0.78) });
    Pen.line(pts, { close: true, w: 2.3, col: OL(HC), seed: sd + s2 + 1, p, j: 0.35 });
  };
  const sw = (mv ? Math.sin(a.ph * 2 + 0.6) * 0.7 : Math.sin(RT * 1.1) * 0.25) + wdx * 0.16;
  // behind her: down to her shoulders, the ends not quite even: three locks, each its own length, under the main fall of it
  const lockA = [-21.8, 6, -23.6 + lag * 0.6, 17, -25.5 + lag, 26.5 - up * 0.4, -21 + lag * 0.8, 24, -17.5 + lag * 0.5, 15],
    lockB = [-18.5, 10, -18.6 + lag * 0.6, 21, -15.5 + lag * 0.85, 28.5 - up * 0.3, -13.2 + lag * 0.6, 23, -11.5, 13],
    lockC = [-11.5, 10, -10.8 + lag * 0.4, 19, -7.6 + lag * 0.5, 24 - up * 0.2, -6.2 + lag * 0.3, 19, -5, 10];
  tone(lockA, 32, 0.12);
  tone(lockB, 30, 0.2);
  tone([-5, -19.5, -15, -16, -20.5, -7, -22, 4, -21.5 + lag * 0.25, 15, -17 + lag * 0.4, 20.5, -11 + lag * 0.3, 19.5, -6.5, 14, -4.5, 5], 36, 0.12);
  tone(lockC, 28, 0.05);
  // her head: round on top, a little jaw and a chin, the way a kid's is
  const head = [
    0, -17, 8, -15.6, 14.2, -10.8, 17.8, -3.5, 18.4, 3.5, 17.4, 9.5, 14.6, 14, 9.6, 17.2, 5, 18.6, 0, 18.2, -6.5, 16, -12.5, 12.4, -16.8, 6.6, -18.6,
    -0.5, -17.2, -8, -12.8, -13.8, -6.8, -16.6
  ];
  Pen.shape(head, { w: 3, seed: sd + 10, p, fill: COL.skin });
  // the side, combed back and tucked behind her ear
  tone(
    [
      0,
      -20,
      -11,
      -18.5,
      -18,
      -11,
      -20,
      0,
      -18.5 + lag * 0.2,
      11.5,
      -16 + lag * 0.3,
      16.5,
      -14.2,
      13.8,
      -12.6,
      15.6,
      -10.5,
      7.5,
      -11.5,
      0.5,
      -8.5,
      -6,
      -3,
      -10
    ],
    14,
    0.5
  );
  Pen.line(Pen.arc(-8.6, 3.4, 2.3, 3.2, -1.7, 1.5, 6), { w: 1.5, seed: sd + 37, p, j: 0.2, al: 0.75 }); // her ear
  // the fringe: swept across her forehead, cut by somebody at home: the edge isn't quite straight
  tone(
    [
      -5,
      -20,
      5,
      -20.3,
      12,
      -17.5,
      17.5,
      -11.5,
      20.3 + sw * 0.4,
      -6.5,
      20 + sw,
      0.2,
      16.2,
      -5.2,
      13.4,
      -8.4,
      11.6,
      -7.2,
      9.2,
      -9.6,
      5,
      -8.9,
      1.5,
      -11,
      -4,
      -10.2
    ],
    34,
    -0.6
  );
  Pen.line([10.2, -13.2, 14.6, -9.4], { w: 2.4, col: COL.green, seed: sd + 38, p, j: 0.15 });
  Pen.line([11.6, -14.6, 16, -10.8], { w: 1.2, col: COL.green, seed: sd + 39, p, j: 0.15, al: 0.8 }); // a clip
  // one piece has got out from under the clip and hangs over her forehead
  tone([0.2, -10.9, 3.8, -10.4, 3 + sw * 0.8 + lag * 0.1, -8, 1.6 + sw * 1.2 + lag * 0.15, -5.8 - up * 0.2, 1.2 + sw * 0.5, -8.6], 144, -0.4);
  // brushed this morning. by now a few hairs have got loose
  Pen.line([-3, -19.6, -6 + lag * 0.2, -23.6 - up * 0.3, -10.5 + lag * 0.4, -24.2 - up * 0.3], { w: 1.1, seed: sd + 140, p, j: 0.2, al: 0.85 });
  Pen.line([2, -19.8, 1 + lag * 0.15, -23 - up * 0.3, -2 + lag * 0.3, -25 - up * 0.3], { w: 1, seed: sd + 141, p, j: 0.2, al: 0.7 });
  Pen.line([-21.5, 4, -24.5 + lag * 0.5, 9, -26 + lag * 0.9, 14 - up * 0.3], { w: 1.1, seed: sd + 142, p, j: 0.2, al: 0.8 });
  // ordinary eyes, a bit apart, no shine; thin short brows; a plain mouth, a touch to one side; freckles over her nose
  const rest = a.face === 'flat' || !a.face,
    ly = F[0] === 'h' ? 'h' : F[0] >= 1 ? 1 : a.face === 'dead' ? 0.78 : rest || F[0] < 0.3 ? 0 : F[0] * 0.45,
    bt = F[1] == null ? null : rest ? -0.1 : F[1] * 0.8; // at rest her eyes are open and her brows sit easy. a little lid is just a line across her eye, and that reads glum: so none
  // turned three-quarters to you (tq): the face slides toward the middle of her head and both eyes come to the same size
  const wd = CLEO_WIDE[a.face] || 1, // a fright or a shout opens her eyes right up: the only time they're big
    EO = { pupil: CLEO_EYE.pupil / Math.sqrt(wd), shine: CLEO_EYE.shine, browW: CLEO_EYE.browW, browT: 1.7, browY: CLEO_EYE.browY };
  drawEye(a, 2.9 + fx * 0.9, 4.4, CLEO_EYE.r * wd, ly, bt, Object.assign({ sd: 1 }, EO));
  drawEye(a, 12.4 + fx * 1.1, 4.6, CLEO_EYE.r * wd * 0.92 + tq * 0.3, ly, bt == null ? null : -bt, Object.assign({ sd: 5 }, EO));
  if (rest)
    drawMouth(a, 8.8 + fx, 12.4, 2.8, 'easy'); // her resting face: easy, the corners just up. a flat line with these eyes read as scared
  else drawMouth(a, 8.4 + fx, 12.4, 3, F[2]);
  for (const [x, y, r, k] of CLEO_FRECKLES) Pen.dot(x + fx * 0.9, y, r, '#d8b48e', k * p);
  if (a.hush) {
    // both hands clapped over her mouth: the too-long sleeves bunched at the wrists, only the fingers out, one hand over the other
    const paw = (x, y, rot, s2, back) => {
      c.save();
      c.translate(x + fx, y);
      c.rotate(rot);
      Pen.line([-7, -4.8, -8.6, 0.4, -6.8, 5.4], { w: 2.2, col: back ? COL.chalk : COL.green, seed: sd + s2, p, j: 0.25 }); // the end of the sleeve
      const h = [-6.4, -5.2, 2.6, -6.2, 6.6, -3.6, 7.2, 1.2, 4.6, 5.2, -6.2, 5.4];
      Pen.shape(h, { w: 2.1, seed: sd + s2 + 2, p, j: 0.2, fill: COL.skin });
      for (let i = 0; i < 3; i++)
        Pen.line([-0.5 + i * 0.4, -3.6 + i * 3, 5.6 - i * 0.3, -2.8 + i * 3], { w: 1.1, seed: sd + s2 + 3 + i, p, j: 0.12, al: 0.85 }); // fingers
      c.restore();
    };
    c.save();
    c.translate(9.6, 13);
    c.scale(0.8, 0.8);
    c.translate(-9.6, -13);
    paw(8.4, 16, 0.1, 170, 1);
    paw(10.6, 11, -0.06, 176);
    c.restore();
    if (a.face === 'puff') {
      // and her cheeks blown out round, past the edge of her face
      Pen.line(Pen.arc(15.2 + fx, 7.5, 4.4, 5.6, -1.2, 1.25, 7), { w: 2.6, seed: sd + 182, p, j: 0.25 });
      Pen.line(Pen.arc(-0.5 + fx, 9.5, 3.6, 4.6, Math.PI - 0.9, Math.PI + 1.1, 6), { w: 1.8, seed: sd + 183, p, j: 0.25, al: 0.85 });
    }
  }
  if (a.blush) {
    const bc = '#e79a94';
    for (let i = 0; i < 3; i++) {
      Pen.line([-3.6 + i * 1.9 + fx * 0.8, 11.2, -2.4 + i * 1.9 + fx * 0.8, 9.2], { w: 1.2, col: bc, seed: sd + 60 + i, j: 0.2, al: 0.9, p });
      if (i < 2) Pen.line([15 + i * 1.7 + fx * 1.1, 11, 16 + i * 1.7 + fx * 1.1, 9.2], { w: 1.2, col: bc, seed: sd + 64 + i, j: 0.2, al: 0.9, p });
    }
  } // pink only when she's shy (a.blush)
  if (a.damp) {
    const k = a.damp;
    Pen.line([-3 + fx, -7, 19 + fx, -8, 18.5 + fx, 15, -2.5 + fx, 15.5], {
      close: true,
      w: 1.1,
      col: '#e79a94',
      seed: sd + 70,
      j: 0.4,
      al: 0.55 * k,
      p
    });
    Pen.hatch([-2 + fx, -6, 18 + fx, -7, 17.5 + fx, 14, -1.5 + fx, 14.5], {
      gap: 4,
      w: 1,
      col: '#e79a94',
      seed: sd + 71,
      al: 0.3 * k,
      slant: 0.5,
      p
    });
  } // where the flyer was: a damp square, a bit pink
  if (a.paper) {
    const f = a.paper,
      o = f.off || 0;
    c.save();
    c.translate(7 + fx + o * 12, 3 + o * 30);
    c.rotate(-0.06 + o * 0.5 + Math.sin(RT * 2) * 0.01);
    flyer(31 * (1 - o * 0.1), 35, { peel: f.peel || 0, wet: 1, sd: sd + 80, p, wrap: 1 - o });
    c.restore();
  } // stuck flat over her whole face
  c.restore();
  c.restore();
}

// ---------- JESS: laid back, sure of herself. a ringer tee, a flannel round her waist, baggy jeans, a cap. tonight: socks, and her sneakers in her hands ----------
// her shoes: S.B / S.F (back foot, front foot). st 'hand' (held by that hand), 'foot' (on it: on 0..1 how far, crush 0..1 the heel trodden flat)
const shoeShape = cr => {
  const hb = lerp(-6, 1.5, cr),
    cb = lerp(-7.5, 0, cr);
  return [-7, 5, -7.5, hb, -4, cb, 2, -5, 6, -8, 9, -5, 13.5, -1.5, 16, 2, 16, 5];
};
function sneaker(a, key, cr, sd) {
  // drawn with its sole on y = 5, heel at x -7, toe at 16. laces loose, of course
  const p = a.p,
    pts = shoeShape(cr);
  Pen.shape(pts, { w: 2.4, seed: sd, j: 0.35, p });
  Pen.fill(pts, COL.dark, p);
  Pen.fill(pts, COL.chalk, 0.14 * p);
  Pen.hatch(pts, { gap: 2.8, w: 1.2, seed: sd + 6, p, slant: 0.4, al: 0.55 }); // old white canvas sneakers, not very white any more
  Pen.hatch([10, 5, 10, -3.6, 16, 2, 16, 5], { gap: 2, w: 1.2, seed: sd + 1, p, al: 0.85 }); // the toe cap
  Pen.line([-7.6, 5.4, 16.6, 5.2], { w: 3, seed: sd + 2, j: 0.3, p }); // the sole
  Pen.line([-6.5, 2.6, 15.2, 2.4], { w: 1.4, col: COL.blue, seed: sd + 7, j: 0.25, p }); // and the stripe round it
  if (cr > 0.3) Pen.line([-7, lerp(-6, 1.5, cr) + 0.5, -2, lerp(-7.5, 0, cr) + 1.5], { w: 1.2, seed: sd + 3, p, al: 0.7 }); // the trodden heel, folded
  rope(a, key + 'l1', 4, -6.5, 4, 3.2, { seed: sd + 4, col: COL.chalk });
  rope(a, key + 'l2', 6.5, -7, 3, 3.2, { seed: sd + 5, col: COL.chalk });
}
function sock(a, striped, sd, bare) {
  // a sock, in the foot's own space (ankle at 0,0, sole at y 5). bare: no shoe over it, so it shows, white, with a grubby sole
  const p = a.p,
    pts = [-4.5, -7, -6.5, -1, -5.5, 4, 10, 4.6, 13.5, 3, 12.5, -0.5, 6, -1.5, 2.5, -3.5, 2, -8];
  Pen.fill(pts, COL.dark, Math.min(1, p * 1.6));
  Pen.fill(pts, COL.chalk, (bare ? 0.42 : 0.28) * p);
  if (bare) {
    Pen.hatch(pts, { gap: 2.2, w: 1.2, seed: sd + 3, p, slant: -0.5, al: 0.8 });
    Pen.line([-5.5, 4.6, 10, 5, 13.2, 3.4], { w: 1.6, col: '#8a8478', seed: sd + 4, j: 0.4, p, al: 0.9 }); // the sole, grey from the pavement
  }
  Pen.line(pts, { close: true, w: 2.2, seed: sd, j: 0.35, p });
  if (striped) {
    Pen.line([-5.4, -4.5, 2.3, -5.4], { w: 1.6, col: COL.blue, seed: sd + 1, j: 0.3, p });
    Pen.line([-5.9, -2, 2.6, -2.8], { w: 1.6, col: COL.blue, seed: sd + 2, j: 0.3, p });
  } else {
    const c = Pen.c;
    c.globalAlpha = p;
    c.fillStyle = COL.dark;
    c.beginPath();
    c.ellipse(11.2, 2, 1.5, 1.2, 0, 0, TAU);
    c.fill();
    c.globalAlpha = 1;
  } // a hole at the big toe
}
const SHOE = 0.78; // her sneakers, against how they were first drawn: the owner found them comically big
function jessFoot(a, k, ax, ay, ang, sd, sc) {
  const c = Pen.c,
    S = a.shoes[k];
  c.save();
  c.translate(ax, ay);
  c.rotate(-ang);
  c.scale(SHOE * (sc || 1), SHOE * (sc || 1));
  sock(a, k === 'B', sd, a.sock === k);
  if (S.st === 'foot' && a.sock !== k) {
    const off = 1 - S.on;
    c.save();
    c.translate(-off * 3, off * 3.5);
    c.rotate(-off * 0.3);
    sneaker(a, 's' + k, S.crush || 0, sd + 10);
    c.restore();
    if (S.crush > 0.3 || off > 0.15) Pen.line([-6, -6.5, -5.8, -1.5, -3.5, 1.5], { w: 2.1, seed: sd + 20, j: 0.3, p: a.p });
  } // the heel of her sock, sticking out
  c.restore();
}
function heldShoe(a, k, hx, hy, sd) {
  // it hangs from her fingers by the heel, and swings
  const S = a.shoes[k];
  if (!S || S.st !== 'hand') return;
  const c = Pen.c,
    q = trail(a, 'held' + k, hx, hy, 0, 15, 55, 0.16, 16),
    vx = q.x - hx,
    vy = q.y - hy;
  c.save();
  c.translate(hx, hy);
  c.rotate(Math.atan2(vy, vx) - Math.atan2(7, 8));
  c.scale(SHOE, SHOE);
  c.translate(4, 7);
  sneaker(a, 'h' + k, 0, sd);
  c.restore();
}
function jessCap(a, x, y, rot, k, worn) {
  // a ball cap, drawn as it sits on her head backwards: the brim behind, the strap and its gap on her forehead
  const c = Pen.c,
    p = a.p,
    sd = a.seed + 300;
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.scale(k, k);
  if (!worn) c.translate(0, 14);
  const brim = [-15.5, -11, -26, -9.5, -30.5, -6.5, -29.5, -4.2, -16.5, -5],
    dome = [16.5, -8, 15, -14, 8, -20.5, -2, -22.5, -11.5, -20, -16.5, -13.5, -17.5, -5.5, -6, -7.2, 6, -7.8];
  for (const s2 of [brim, dome]) {
    Pen.fill(s2, UN(COL.blue), Math.min(1, p * 1.6));
    Pen.fill(s2, COL.chalk, 0.1 * p);
  }
  Pen.hatch(dome, { gap: 3.2, w: 1.4, col: COL.blue, seed: sd, p, slant: 0.9, al: HA(0.75) }); // blue, like the flannel. the tee between them is white
  Pen.line(brim, { close: true, w: 2.3, col: OL(COL.blue), seed: sd + 1, p, j: 0.35 });
  Pen.line(dome, { close: true, w: 2.6, col: OL(COL.blue), seed: sd + 2, p, j: 0.35 });
  const gap = Pen.arc(10, -8, 4.2, 4.4, Math.PI, TAU, 6);
  Pen.fill(gap, COL.dark, Math.min(1, p * 1.6));
  Pen.line(gap, { w: 1.8, seed: sd + 3, p, j: 0.25 }); // the gap over the strap
  Pen.line([-3, -22.5, -1.5, -15, -1, -7.5], { w: 1.1, seed: sd + 4, p, j: 0.3, al: 0.5 }); // a seam
  Pen.dot(-2.5, -23, 1.3, COL.chalk, p); // the button on top
  c.restore();
}
const JESS_PLASTER = 0; // a plaster on her forearm: read as a wristwatch, off
const JESS_PHONES = 0; // walkman headphones round her neck, the player on her waistband. 0: without, to compare
const TALKY = { stand: 1, slouch: 1, talk: 1, proud: 1, done: 1, skid: 1 };
// her frame. she is cleo's age and only a little taller. JL stretches her legs (and JHD shrinks her head) if she is ever to be lankier,
// so a short neck shows. the poses were made for the old frame, so their hand and foot heights are stretched to fit (jessY)
const JL = 1, // legs. at 1.35 she stood a head over cleo and read as an older girl: the owner asked for the same age
  JT = 0.98, // the body, from hips to shoulders
  JW = 0.98, // and how wide it is
  JHD = 1, // her head
  JHIP = 40 * JL, // hips over the ground, standing
  JTH = 20.5 * JL, // thigh
  JSH = 19 * JL, // shin
  JUA = 18.5, // upper arm: long arms
  JFA = 18; // forearm
const JESS_MAIL = { lean: 1, tug: 1, tug2: 1, stampUp: 1, stamp: 1 }; // her front hand is on the mailbox: where it really is, not stretched
const JESS_SWING = { stand: 1, slouch: 1, canHold: 1, hold: 1, talk: 1, done: 1, torch: 1, pull: 1 }; // poses she walks in: a free hand swings
function drawJess(a) {
  const P = a.P,
    F = FACES[a.face] || FACES.grin,
    sd = a.seed,
    p = a.p,
    c = Pen.c;
  if (!a.shoes) a.shoes = { B: { st: 'foot', on: 1 }, F: { st: 'foot', on: 1 } };
  begin(a);
  const dt = Math.min(FDT, 0.05),
    gs = a.moving ? a.gs || Math.abs(a.vx) || 55 : 0,
    rk = clamp((gs - 70) / 70, 0, 1),
    clb = a.pose === 'climb', // on the ladder her hands and feet are on the rungs, exactly where the pose puts them
    mail = !clb && JESS_MAIL[a.pose],
    jy = y => (clb ? y : y >= -40 ? y * JL : y >= -74 ? -JHIP + (y + 40) * JT : -JHIP - 34 * JT + (y + 74) * 1.17), // a pose's height, on her frame
    jx = x => (clb ? x : x * 1.15);
  // the walk comes and goes on a spring (wk): she leans into the first step, and after the last one she settles. wm: her speed, a beat behind
  spring1(a, 'wk', a.moving ? 1 : 0, a.moving ? 80 : 110, 0.6, dt);
  spring1(a, 'wm', clamp(gs / 62, 0, 1.6), 60, 0.45, dt);
  const lw = clamp(a.wk, 0, 1),
    em = clamp(gs / 62, 0, 1.6) - a.wm,
    lunge = 0.1 * Math.abs(em) * (a.moving ? Math.sign(em) : -Math.sign(em)), // forward into the first step, and over the last, then back
    busy = k =>
      (k === 'F' && a.torch) ||
      (k === 'B' && a.pull) ||
      a.ball === k ||
      (a.shoes[k] && a.shoes[k].st === 'hand') ||
      (k === 'F' && a.flyer) ||
      (k === 'B' && a.cap === 'hand'),
    free = k => (JESS_SWING[a.pose] && !busy(k) ? (a.can && a.can.in === k ? 0.25 : 1) : 0); // the hand with the can swings a little: it's full
  let fB = [jx(P.fBx), jy(P.fBy)],
    fF = [jx(P.fFx), jy(P.fFy)],
    hB = [P.hBx, jy(P.hBy)],
    hF = [P.hFx, mail ? P.hFy : jy(P.hFy)],
    aB = P.fBa,
    aF = P.fFa,
    scB = 1,
    scF = 1,
    dzB = 0,
    dzF = 0,
    bob = Math.sin(RT * 1.6 + 2) * 0.5 * (1 - lw),
    hd = 0,
    lean = P.lean + lunge,
    uB = a.ph / TAU,
    sw = 0;
  if (!a.moving) {
    lean += Math.sin(RT * 1.1 + 2) * 0.025; // never quite still
    if (talking(a) && TALKY[a.pose]) {
      const g = RT - a.talkT;
      const tk = 1 - P.pk;
      hF = [hF[0] + Math.sin(g * 6) * 4 * tk, hF[1] - Math.abs(Math.sin(g * 4.5)) * 6 * tk];
      hB = [hB[0], hB[1] - Math.abs(Math.sin(g * 3.7 + 1)) * 3 * tk];
    }
  } // she talks with her hands
  // the walk: a foot moves forward only while it's off the ground; the planted one goes back under her exactly as fast as she goes on,
  // along the street and in depth (a foot further back shows higher, and a touch smaller). heel down in front, the back toe pushing off
  spring1(a, 'snk', a.sneak ? 1 : 0, 90, 0.7, dt);
  const snk = clamp(a.snk, 0, 1);
  if (lw > 0.01) {
    const A = a.gA || 16,
      d = a.gD || 0.6,
      li = lerp(lerp(8, 17, rk), 27, snk), // stalking: the knee comes right up
      cx = a.dcx == null ? 1 : a.dcx * (a.f || 1),
      cz = a.dcz || 0,
      // stalking, the cartoon way: on her toes, and the toe pointed as the foot goes over
      tipF = (u, g) => {
        if (snk < 0.01) return g;
        const w = (((u % 1) + 1) % 1) / d,
          air = w >= 1,
          an = lerp(g.ang, air ? -0.7 : -0.34, snk);
        return { x: g.x, y: g.y - snk * (air ? 2 : 10.5 * SHOE * Math.sin(0.34)), ang: an };
      },
      gB = tipF(uB, gaitFoot(uB, d, A, li)),
      gF = tipF(uB + 0.5, gaitFoot(uB + 0.5, d, A, li)),
      place = (base, g, sep) => {
        const fz = cz ? footZ(a, g.x * cz) : null;
        return {
          p: [lerp(base[0], g.x * cx + sep + (fz ? fz.ox : 0), lw), lerp(base[1], g.y + (fz ? fz.oy : 0), lw)],
          sc: fz ? lerp(1, fz.sc, lw) : 1,
          dz: g.x * cz
        };
      },
      qB = place(fB, gB, -2.5 - Math.abs(cz) * 3), // walking toward us or away, her feet are further apart across, or they'd stack
      qF = place(fF, gF, 3 + Math.abs(cz) * 3);
    fB = qB.p;
    fF = qF.p;
    aB = lerp(aB, gB.ang, lw);
    aF = lerp(aF, gF.ang, lw);
    scB = qB.sc;
    scF = qF.sc;
    dzB = qB.dz;
    dzF = qF.dz;
    // the hips are lowest when her feet are furthest apart and highest as one leg passes under her; the head follows a beat late
    const low = u => {
      const x1 = gaitFoot(u, d, A, li).x,
        x2 = gaitFoot(u + 0.5, d, A, li).x;
      return Math.pow(Math.max(Math.abs(x1), Math.abs(x2)) / Math.max(A, 1), 2);
    };
    const dr = lerp(3.2, 5, rk) * lw;
    bob += (low(uB) * dr + 1.6 * lw) * Math.min(1, gs / 30);
    hd = (low(uB - 0.09) - low(uB)) * dr * 0.8;
    lean += lw * (0.045 + rk * 0.16);
    sw = lw * Math.min(1, gs / 50) * (0.62 + rk * 0.3);
  }
  const H = [P.hip, -JHIP + P.cr * JL + bob],
    cs = Math.cos(lean),
    sn = Math.sin(lean),
    T = (x, y) => [H[0] + x * cs - y * sn, H[1] + x * sn + y * cs];
  // shoulders: they turn a little against the hips. arms: out of her pockets, swinging loose and long, opposite to the legs, a beat behind
  const ca = Math.cos(TAU * (uB - 0.06)),
    shB = T(-7 * JW + ca * 1.6 * lw, -31 * JT),
    shF = T(8 * JW - ca * 1.6 * lw, -31 * JT),
    swing = (sh, h, ang, k) => {
      const f = free(k) * lw;
      if (f < 0.01) return h;
      const R = (JUA + JFA) * (lerp(0.94, 0.72, rk) - Math.max(0, ang) * 0.12),
        t = [sh[0] + Math.sin(ang) * R, sh[1] + Math.cos(ang) * R];
      return [lerp(h[0], t[0], f), lerp(h[1], t[1], f)];
    };
  hB = swing(shB, hB, -ca * sw, 'B');
  hF = swing(shF, hF, ca * sw, 'F');
  const pkB = P.pk * (1 - free('B') * lw),
    pkF = P.pk * (1 - free('F') * lw);
  const arm = (k, sh, hd, sdd, pk) => {
    // a bare arm out of a short tee sleeve, a hand, and maybe a shoe in it. swinging, the elbow is behind and soft
    const j = ik(sh[0], sh[1], hd[0], hd[1], JUA, JFA, free(k) * lw > 0.3 ? -1 : 2),
      mx = sh[0] + (j[0] - sh[0]) * 0.56,
      my = sh[1] + (j[1] - sh[1]) * 0.56,
      t = tube([sh[0], sh[1], mx, my], [8.2, 7.8]),
      fa = tube([mx, my, j[0], j[1], j[2], j[3]], [4.8, 4.4, 4]),
      ux = (j[1] - sh[1]) / JUA,
      uy = -(j[0] - sh[0]) / JUA;
    Pen.shape(fa, { w: 2, seed: sdd + 6, p, j: 0.3, fill: COL.skin });
    if (JESS_PLASTER && k === 'F') {
      // a plaster on her forearm, a bit peeled
      const fx = j[2] - j[0],
        fy = j[3] - j[1],
        fl = Math.hypot(fx, fy) || 1,
        vx = fx / fl,
        vy = fy / fl,
        cx = j[0] + fx * 0.4,
        cy = j[1] + fy * 0.4,
        Q2 = (u, v) => [cx + vx * u - vy * v, cy + vy * u + vx * v],
        pl = [].concat(Q2(-2.6, -2.9), Q2(2.6, -2.9), Q2(2.6, 2.9), Q2(-2.6, 2.9)),
        pd = [].concat(Q2(-1, -2.4), Q2(1, -2.4), Q2(1, 2.4), Q2(-1, 2.4));
      Pen.shape(pl, { w: 1.3, col: '#e8d6c0', seed: sdd + 9, p, j: 0.15 });
      Pen.hatch(pd, { gap: 1.2, w: 0.9, col: '#e8d6c0', seed: sdd + 10, p, slant: 0, al: 0.75 });
    }
    Pen.shape(t, { w: 2.4, seed: sdd, p, j: 0.4, fill: UN(COL.chalk) });
    Pen.fill(t, COL.chalk, 0.1 * p);
    Pen.hatch(t, { gap: 3.2, w: 1.3, seed: sdd + 1, p, al: 0.7 });
    Pen.line([mx - ux * 4.3 - uy * 1.6, my - uy * 4.3 + ux * 1.6, mx + ux * 4.3 - uy * 1.6, my + uy * 4.3 + ux * 1.6], {
      w: 2,
      col: COL.blue,
      seed: sdd + 7,
      p,
      j: 0.3
    }); // the ring on the sleeve
    heldShoe(a, k, j[2], j[3] + 2, sdd + 5);
    if (!a.hW) a.hW = {};
    a.hW[k] = streetM().transformPoint(new DOMPoint(j[2], j[3])); // where each hand is, on the pavement's plane (the wagon's handle ends in one)
    if (a.ball === k) heldBall(a, j[2] + 1, j[3] - 1.5);
    if (a.can && a.can.in === k) {
      // the soda, in her fist. a.can: { in: 'F' | 'B', open, sq (squeezed) }. P.ct tips it
      c.save();
      c.translate(j[2] + 0.5, j[3] - 1.5);
      c.rotate(k === 'F' ? P.ct : 0.1);
      c.scale(1.35, 1.35); // a touch bigger than life, so it reads from across the street
      sodaCan(p, sd + 400, a.can);
      a.canM = streetM();
      c.restore();
    }
    if (k === 'F' && a.torch) {
      // a hand torch, the big kind, out in front of her. the beam is drawn by render (torchBeam), from where this leaves it (a.torchM)
      c.save();
      c.translate(j[2], j[3] - 1);
      c.rotate(a.torch.ang == null ? 0.5 : a.torch.ang);
      Pen.shape([-4, -2.8, 9, -3.2, 9, 3.2, -4, 2.8], { w: 1.8, seed: sd + 420, p, j: 0.3, fill: COL.dark });
      Pen.shape([9, -4.6, 12, -4.8, 12, 4.8, 9, 4.6], { w: 1.8, seed: sd + 421, p, j: 0.3, fill: a.torch.on > 0.5 ? '#f6e2b6' : COL.dark });
      a.torchM = streetM();
      c.restore();
    }
    if (k === 'B' && a.cap === 'hand') jessCap(a, j[2] - 2, j[3], 0.25 + Math.sin(RT * 9) * 0.06, 0.9);
    if (k === 'F' && a.flyer) {
      c.save();
      c.translate(j[2] + 4, j[3] - 8);
      c.rotate(0.16 + Math.sin(RT * 2.3) * 0.04);
      flyer(22, 25, { sd: 910, p });
      c.restore();
    } // the flyer. hers now
    if (pk < 0.5) Pen.shape(Pen.oval(j[2], j[3] + 3, 3.3, 3, 7, sdd + 2, 0.12), { w: 2, seed: sdd + 3, p, fill: COL.skin });
    if (k === 'F' && pk < 0.5)
      Pen.line(Pen.arc(j[0] + (j[2] - j[0]) * 0.78, j[1] + (j[3] - j[1]) * 0.78, 3.6, 2, 0, TAU, 7), {
        w: 1.6,
        col: COL.blue,
        seed: sdd + 4,
        j: 0.3,
        p,
        close: true
      }); // a scrunchie on her wrist. her hair is not in it
  };
  const leg = (k, fp, ang, sdd, sc) => {
    // baggy jeans: wide all the way down, and the hem sits on top of the shoe
    const hx = H[0] + (k === 'F' ? 4.3 : -4.3),
      ax = fp[0],
      ay = fp[1] - 4 * sc,
      st = Math.max(1, Math.hypot(ax - hx, ay - H[1]) / (JTH + JSH - 0.6)), // a foot stepping toward us shows further down than a leg can reach on her plane: the leg is longer there
      kn = ik(hx, H[1], ax, ay, JTH * st, JSH * st, P.sit > 0.5 ? 3 : 1), // standing, the knee is just soft. sitting, it's up
      ex = kn[0] + (kn[2] - kn[0]) * 0.88,
      ey = kn[1] + (kn[3] - kn[1]) * 0.88;
    jessFoot(a, k, kn[2], kn[3], ang, sdd + 2, sc);
    Pen.shape(tube([hx, H[1] - 2, kn[0], kn[1], ex, ey], [15, 14.5, 15.5]), { w: 2.6, seed: sdd, p, j: 0.5, fill: COL.jean });
    if (k === 'F') {
      // a rip across the knee, a few threads hanging over it
      const t1x = kn[0] - hx,
        t1y = kn[1] - H[1],
        t2x = ex - kn[0],
        t2y = ey - kn[1],
        l1 = Math.hypot(t1x, t1y) || 1,
        l2 = Math.hypot(t2x, t2y) || 1,
        dx = t1x / l1 + t2x / l2,
        dy = t1y / l1 + t2y / l2,
        dl = Math.hypot(dx, dy) || 1,
        vx = dx / dl,
        vy = dy / dl, // along the leg at the knee
        nx = -vy,
        ny = vx, // across it
        cx = kn[0] + vx * 0.5 + nx * 0.8,
        cy = kn[1] + vy * 0.5 + ny * 0.8,
        P2 = (u, v) => [cx + nx * u + vx * v, cy + ny * u + vy * v],
        rip = [].concat(
          P2(-5.2, 0),
          P2(-3, -1.3),
          P2(-1, -0.7),
          P2(1.2, -1.8),
          P2(3.4, -0.9),
          P2(5.2, 0.2),
          P2(2.6, 1.6),
          P2(0.4, 0.9),
          P2(-2.2, 1.7)
        );
      Pen.line(rip, { close: true, w: 1.6, seed: sdd + 1, p, j: 0.25 });
      for (let i = 0; i < 3; i++) {
        const u = -3 + i * 3,
          a0 = P2(u, -1.6),
          a1 = P2(u + 0.4, 1.4 + (i % 2) * 0.9);
        Pen.line([a0[0], a0[1], a1[0], a1[1]], { w: 0.9, seed: sdd + 8 + i, p, j: 0.2, al: 0.8 });
      }
    } else Pen.line([kn[0] - 3, kn[1] - 3, kn[0] + 3, kn[1] + 3], { w: 1.2, seed: sdd + 1, p, al: 0.5 }); // a crease
    Pen.line([kn[0] + (ex - kn[0]) * 0.55 - 4, kn[1] + (ey - kn[1]) * 0.55 + 1, kn[0] + (ex - kn[0]) * 0.55 + 4, kn[1] + (ey - kn[1]) * 0.55 - 1], {
      w: 1.1,
      seed: sdd + 5,
      p,
      al: 0.4
    }); // and the cloth bunching above the hem
    {
      const cu = tube([kn[0] + (ex - kn[0]) * 0.8, kn[1] + (ey - kn[1]) * 0.8, ex, ey], [15.5, 16.5]);
      Pen.shape(cu, { w: 2, seed: sdd + 3, p, j: 0.35, fill: COL.jean });
      Pen.hatch(cu, { gap: 3.4, w: 1, seed: sdd + 4, p, slant: -0.5, al: 0.3 });
    } // turned up, the pale inside of the denim showing
  };
  arm('B', shB, hB, sd + 70, pkB);
  // the leg further back goes behind (walking toward us or away, that can be either)
  if (dzF > dzB + 0.5) {
    leg('F', fF, aF, sd + 50, scF);
    leg('B', fB, aB, sd + 40, scB);
  } else {
    leg('B', fB, aB, sd + 40, scB);
    leg('F', fF, aF, sd + 50, scF);
  }
  // a white ringer tee, and a blue plaid flannel shirt tied round her waist by its sleeves. the tail hangs behind and swings
  c.save();
  c.translate(H[0], H[1]);
  c.rotate(lean);
  {
    const nx = 2 + P.hx * 0.6 + a.lookX * 0.5,
      nk = tube([1.2, -31 * JT, nx, -45 * JT], [7.4, 6.8]);
    Pen.shape(nk, { w: 2.2, seed: sd + 8, p, j: 0.3, fill: COL.skin });
  } // a short neck, between the collar and her jaw
  c.save();
  c.scale(JW, JT); // the tee and the flannel were drawn for a wider, shorter body
  const body = [-12, -34, 12, -34, 13.5, -2, -13.5, -2],
    plaid = (pts, s2, lw) => {
      Pen.fill(pts, UN(COL.blue), Math.min(1, p * 1.6));
      Pen.hatch(pts, { gap: 3.6, w: 1.4, col: COL.blue, seed: sd + s2, p, slant: 0.9, al: HA(0.8) });
      Pen.hatch(pts, { gap: 4.4, w: 1.1, col: COL.blue, seed: sd + s2 + 1, p, slant: -0.9, al: HA(0.55) });
      Pen.line(pts, { close: true, w: lw || 2.3, col: OL(COL.blue), seed: sd + s2 + 2, p, j: 0.4 });
    };
  {
    const q = trail(a, 'tail', -12, 18, 0, 0, 60, 0.2, 7, 18),
      wx = q.x + 12,
      wy = q.y - 18;
    plaid(
      [-14.5, -4, -18.5 + wx * 0.6, 8 + wy * 0.3, -19.5 + wx, 19 + wy, -12 + wx, 17 + wy, -6.5 + wx * 0.9, 20.5 + wy, -1 + wx * 0.4, 15, 1, -3],
      110
    );
  }
  if (a.cap === 'pocket') jessCap(a, -13, 4, -0.9, 0.5); // her cap, stuffed in her back pocket
  Pen.shape(body, { w: 2.8, seed: sd + 5, p, fill: UN(COL.chalk) });
  Pen.fill(body, COL.chalk, 0.1 * p);
  Pen.hatch(body, { gap: 3.2, w: 1.4, seed: sd + 14, p, al: 0.72 }); // white, in chalk strokes, the brightest thing on her
  Pen.line([-6, -33.6, 0, -28.5, 6, -33.6], { w: 2.8, col: COL.blue, seed: sd + 11, p, j: 0.3 }); // the ring at the collar
  plaid([-14.5, -6.5, 14.5, -6.5, 15.5, 1.5, -15.5, 1.5], 114);
  {
    const q = trail(a, 'knot', 13, 12, 0, 0, 90, 0.22, 5, 14),
      wx = q.x - 13,
      wy = q.y - 12;
    plaid([10, -1, 13.5, -1.5, 14.5 + wx, 8.5 + wy, 11 + wx, 9], 118, 1.7);
    plaid([13.5, -1.5, 16.5, -1, 18.5 + wx * 1.2, 6.5 + wy, 15.5 + wx * 1.2, 7.5 + wy], 122, 1.7); // the sleeves, hanging from the knot
    plaid(Pen.oval(13.5, -2.5, 3.2, 2.9, 8, sd + 126, 0.12), 127, 1.9);
  }
  if (JESS_PHONES) {
    // walkman headphones, round her neck: the band behind, the foam pads on her collarbone, a cord down to the player on her waistband
    const PC = COL.toby,
      q = trail(a, 'cord', -2, -14, 0, 0, 80, 0.2, 4, 10),
      cx = q.x + 2,
      cy = q.y + 14;
    Pen.line([13.5, -26, 11.5, -19, 2 + cx, -13.5 + cy, -4, -9.5], { w: 1.2, col: COL.pencil, seed: sd + 140, p, j: 0.3, al: 0.9 }); // the cord, slack
    // the player, clipped to her jeans at the hip, over the knot of the flannel's sleeve
    const wk = [-10.5, -11.5, -2.5, -11.8, -2.2, -1.5, -10.2, -1.2];
    Pen.shape(wk, { w: 1.8, seed: sd + 141, p, j: 0.2 });
    Pen.line([-9.2, -9.8, -3.6, -10], { w: 1.1, col: COL.pencil, seed: sd + 142, p, j: 0.1, al: 0.8 }); // the buttons along the top
    Pen.line(Pen.oval(-8.3, -5.6, 1.4, 1.4, 6, sd + 143, 0.1), { close: true, w: 1.1, seed: sd + 143, p, j: 0.1 });
    Pen.line(Pen.oval(-4.6, -5.7, 1.4, 1.4, 6, sd + 144, 0.1), { close: true, w: 1.1, seed: sd + 144, p, j: 0.1 }); // the reels
    Pen.line([-9.5, -36.6, -4, -35.4], { w: 1.6, col: COL.pencil, seed: sd + 145, p, j: 0.2 }); // the band, behind her neck, under her hair
  }
  c.restore();
  // her head, and all of her hair. it trails behind when she moves and keeps going when she stops (a beat after her hips, hd)
  c.translate(2 + P.hx + a.lookX, -34 * JT - 17.6 + P.hy + hd);
  c.rotate(P.ht + a.lookY * 0.05);
  c.scale(JHD, JHD);
  a.headM = streetM();
  const hq = trail(a, 'hair', -15, 15, 0, 0, 75, 0.22, 9, 16),
    dx = hq.x + 15,
    dy = hq.y - 15,
    tq = trail(a, 'top', 0, -20, 0, 0, 110, 0.25, 6, 10),
    rf = a.ruf ? clamp(1 - (RT - a.ruf) / 1.1, 0, 1) : 0, // just been ruffled
    tx = tq.x + Math.sin(RT * 38) * 5 * rf,
    ty = tq.y + 20 - rf * 2;
  const HC = '#c2aa80', // dusty blonde, quieter than the jacket. cut by somebody who was in a hurry (her)
    capOn = a.cap === 'on', // she has no cap now: the owner found she looks better without. the drawing is kept
    hp = Math.min(1, p * 1.6);
  // her hair, in pieces: short at the nape, longest by her jaw in front, a heavy fringe swept forward. each lock is its own shape, and the ends swing
  const tone = (pts, s2, slant) => {
    Pen.fill(pts, UN(HC), hp);
    Pen.fill(pts, HC, HA(0.2) * hp);
    Pen.hatch(pts, { gap: 3.4, w: 1.2, col: HC, seed: sd + s2, p, slant, al: HA(0.7) });
    Pen.line(pts, { close: true, w: 2.2, col: OL(HC), seed: sd + s2 + 20, p, j: 0.4 });
  };
  const sx = dx * 0.5,
    sy = dy * 0.4;
  // behind her head: the crown, lifted a little, and the nape, cropped
  tone(
    [6, -18, -4, -22.5, -13, -21, -20, -14, -22.5, -5, -21, 3, -22.5 + sx, 9 + sy, -17, 6.5, -15.5 + sx, 11.5 + sy, -11, 6, -3, 5, 10, -6],
    62,
    0.5
  );
  Pen.shape(Pen.oval(0, 0, 16, 15.5, 14, sd + 9, 0.04), { w: 2.8, seed: sd + 10, p, fill: COL.skin });
  // behind her ear
  tone([-8, -17, -16, -12, -18.5, -2, -17 + sx, 8, -18 + sx * 1.4, 15 + sy, -12.5 + sx, 10, -10, 0, -7, -9], 63, 0.35);
  // the long piece in front of her ear, down to a point past her jaw
  tone([3, -19, -6, -17, -11, -8, -11.5, 2, -9 + sx, 11, -5.5 + sx * 1.5, 19.5 + sy, -2.5 + sx, 11, 0.5, 3, 0, -5, 4.5, -11], 64, 0.2);
  // the fringe: from the parting, forward and down past her brow. under the cap it's pushed back out of the way
  if (!capOn)
    tone(
      [-3, -20.5, 5, -21.5, 12.5, -18, 17.5, -12, 20.5 + tx * 0.3, -4, 19.5 + tx * 0.5, 3.5, 16.5, -3.5, 13, -8, 8.5, -6, 6, -10.5, 1.5, -11.5],
      67,
      -0.7
    );
  if (capOn) {
    const cs2 = a.capT ? clamp((RT - a.capT) / 0.3, 0, 1) : 1; // pressed down, then it sits
    c.save();
    c.rotate(-0.07);
    c.translate(0, (1 - cs2) * 3);
    c.scale(1 + (1 - cs2) * 0.1, 1 - (1 - cs2) * 0.16);
    jessCap(a, 0, 0, 0, 1, 1);
    c.restore();
  } else Pen.line([-9, -21.5, -13 + tx * 0.6, -26 + ty * 0.5, -17 + tx, -25 + ty], { w: 1.5, seed: sd + 65, p, j: 0.3 }); // one bit that never stays down
  drawEye(a, 3, 1.5, 3.9, F[0], F[1], { sd: 1 });
  drawEye(a, 12, 1.7, 3.6, F[3] == null ? F[0] : F[3], F[1] == null ? null : -F[1], { sd: 5 });
  for (let i = 0; i < 3; i++) Pen.dot(10.5 + i * 2.2, 7.6 - (i % 2) * 1.1, 0.55, COL.chalk, 0.7 * p); // freckles
  drawMouth(a, 7.5, 10, 3.8, F[2]);
  if (a.wet) {
    for (let i = 0; i < 3; i++) {
      const x = -1 + i * 7.5,
        y = -7 + ((i * 7) % 5) * 2.2,
        l = 2.5 + ((i * 3) % 4) * 1.2 + a.wet * 1.5;
      Pen.line([x, y, x + 0.4, y + l], { w: 1, col: SODA, seed: sd + 500 + i, j: 0.2, p, al: 0.85 * Math.min(1, a.wet) });
      Pen.dot(x + 0.4, y + l + 0.8, 0.9, SODA, 0.85 * Math.min(1, a.wet));
    }
  } // soda, down her face. her fringe is stuck to her forehead
  c.restore();
  if (a.wet)
    for (let i = 0; i < 6; i++) {
      const pt = T((-9 + i * 3.4) * JW, (-28 + ((i * 5) % 4) * 4) * JT);
      Pen.line([pt[0], pt[1], pt[0] + 0.5, pt[1] + 4 + (i % 3) * 2], {
        w: 1.4,
        col: SODA,
        seed: sd + 520 + i,
        j: 0.25,
        p,
        al: 0.7 * Math.min(1, a.wet)
      });
    } // and down her tee
  if (JESS_PHONES) {
    // the foam pads, resting on her collarbone under her chin: the far one peeks out past the near one
    c.save();
    c.translate(H[0], H[1]);
    c.rotate(lean);
    for (const [x, y, r, s2] of [
      [16.2, -30.6, 2.5, 146],
      [13.2, -28.6, 3.3, 148]
    ]) {
      const o = Pen.oval(x, y, r * 0.9, r, 8, sd + s2, 0.12);
      Pen.shape(o, { w: 1.6, seed: sd + s2, p, j: 0.2 });
      Pen.hatch(o, { gap: 1.5, w: 1, col: COL.toby, seed: sd + s2 + 1, p, slant: 0.6, al: HA(0.9) });
    }
    Pen.line([12.4, -31.6, 10.5, -34.5], { w: 1.5, col: COL.pencil, seed: sd + 150, p, j: 0.15 }); // the band, going back round her neck
    c.restore();
  }
  arm('F', shF, hF, sd + 80, pkF);
  c.restore();
}

// ---------- MR. PICKETT, jess's dad: big and soft, a red flannel shirt, a bald head, a moustache, reading glasses up on his forehead where they live ----------
function drawDad(a) {
  const P = a.P,
    F = FACES[a.face] || FACES.soft,
    sd = a.seed,
    p = a.p,
    c = Pen.c,
    br = Math.sin(RT * 1.3 + 1) * 0.7;
  begin(a);
  const H = [0, -44 + P.cr],
    cs = Math.cos(P.lean),
    sn = Math.sin(P.lean),
    T = (x, y) => [H[0] + x * cs - y * sn, H[1] + x * sn + y * cs];
  // jeans, work boots
  for (const i of [0, 1]) {
    const g = i ? -1 : 1,
      q = a.moving ? Math.cos(a.ph) * g : 0,
      hx = i ? 6 : -6,
      fx = (i ? 10 : -9) + (a.moving ? Math.sin(a.ph) * g * strideFor(a, 6, 14) : 0),
      fy = -Math.max(0, q) * 5,
      k = ik(hx, H[1], fx, fy - 7, 23, 22, 1);
    const jl = tube([hx, H[1] - 2, k[0], k[1], k[2], k[3]], [14, 12, 13]);
    Pen.shape(jl, { w: 2.8, seed: sd + 40 + i, p, j: 0.5, fill: COL.jean });
    Pen.hatch(jl, { gap: 4.4, w: 1.1, seed: sd + 42 + i, p, slant: 0.5, al: 0.28 }); // old dad jeans
    shoe(a, { fx: fx + 2, fy, hx: i ? 1 : -1 }, 19, 8, { toe: 1 });
  } // walking: the lifted boot swings forward, the planted one stays put
  const arm = (sh, hd, sdd, tool) => {
    // a rolled-up flannel sleeve, a bare forearm, a big hand. maybe a wrench
    const j = ik(sh[0], sh[1], hd[0], hd[1], 17, 16, 2),
      up = tube([sh[0], sh[1], j[0], j[1]], [11, 10]),
      fa = tube([j[0], j[1], j[2], j[3]], [7.5, 6.5]);
    Pen.shape(fa, { w: 2.4, seed: sdd, p, j: 0.4, fill: COL.skin });
    Pen.shape(up, { w: 2.6, col: OL(COL.dad), fill: UN(COL.dad), seed: sdd + 1, p, j: 0.4 });
    Pen.hatch(up, { gap: 3.6, w: 1.4, col: COL.dad, seed: sdd + 2, p, al: 0.85 });
    Pen.hatch(up, { gap: 5, w: 1.2, col: COL.dad, seed: sdd + 3, p, slant: -0.9, al: 0.5 });
    {
      const vx = (j[0] - sh[0]) / 17,
        vy = (j[1] - sh[1]) / 17,
        rl = tube([j[0] - vx * 3.6, j[1] - vy * 3.6, j[0] + vx * 0.6, j[1] + vy * 0.6], [12.4, 12.4]);
      Pen.shape(rl, { w: 2.2, col: OL(COL.dad), fill: UN(COL.dad), seed: sdd + 4, p, j: 0.3 });
      Pen.hatch(rl, { gap: 2.4, w: 1.1, col: COL.dad, seed: sdd + 9, p, slant: -0.4, al: 0.6 });
    } // rolled to the elbow, the cuff turned over twice
    if (tool) {
      const an = Math.atan2(j[3] - j[1], j[2] - j[0]) + P.wr;
      c.save();
      c.translate(j[2], j[3]);
      c.rotate(an);
      Pen.line([-3, 0, 20, 0], { w: 3.2, col: COL.pencil, seed: sdd + 5, j: 0.25, p });
      Pen.line(Pen.arc(23, 0, 3.8, 3.8, 0.7, TAU - 0.7, 7), { w: 2.6, col: COL.pencil, seed: sdd + 6, j: 0.2, p });
      c.restore();
    }
    Pen.shape(Pen.oval(j[2], j[3], 4.4, 4, 8, sdd + 7, 0.12), { w: 2.2, seed: sdd + 8, p, fill: COL.skin });
  };
  arm(T(-11, -44), [P.hBx, P.hBy], sd + 70, false);
  c.save();
  c.translate(H[0], H[1]);
  c.rotate(P.lean);
  // the rag in his back pocket. it swings
  {
    const q = trail(a, 'rag', -18, 6, 0, 0, 90, 0.2, 7),
      dx = q.x + 18,
      dy = q.y - 6,
      rag = [-15, -2, -20, -3, -21 + dx * 0.7, 7 + dy * 0.7, -19 + dx, 11 + dy, -15 + dx * 0.8, 9 + dy * 0.8, -14, 0];
    Pen.shape(rag, { w: 1.8, seed: sd + 20, p, j: 0.4 });
    Pen.hatch(rag, { gap: 2.6, w: 1.2, col: COL.blue, seed: sd + 21, p, al: 0.7 });
  }
  // the jeans come up high, to his belly: the seat and the waistband, under the belt
  const seat = [-16.5, -6, 18.5, -6, 14.5, 4, -14.5, 4];
  Pen.fill(seat, COL.jean, Math.min(1, p * 1.6));
  Pen.hatch(seat, { gap: 4.4, w: 1.1, seed: sd + 31, p, slant: 0.5, al: 0.28 });
  Pen.line([-16.5, -6, -14.5, 4], { w: 2.6, seed: sd + 30, p, j: 0.3 });
  Pen.line([18.5, -6, 14.5, 4], { w: 2.6, seed: sd + 29, p, j: 0.3 });
  // the shirt: a red work shirt, tucked in, sleeves rolled. a belly it has given up arguing with
  const shirt = [-16, -47, 14, -48, 20, -35 - br * 0.3, 23.5 + br * 0.4, -18, 22.5 + br * 0.3, -8, 19.5, -4.5, -16.5, -4.5, -19, -22];
  Pen.shape(shirt, { w: 3.1, col: OL(COL.dad), fill: UN(COL.dad), seed: sd + 4, p });
  Pen.hatch(shirt, { gap: 4, w: 1.6, col: COL.dad, seed: sd + 5, p, al: 0.85 });
  Pen.hatch(shirt, { gap: 6, w: 1.4, col: COL.dad, seed: sd + 6, p, slant: -0.9, al: 0.55 });
  Pen.line([7.8, -40, 14, -30, 18, -17, 17, -5], { w: 1.3, seed: sd + 7, p, al: 0.7 }); // the placket
  for (let i = 0; i < 3; i++) Pen.dot(12.6 + i * 2.4, -32 + i * 9.5, 1, COL.chalk, 0.8 * p); // buttons
  // the collar, open at the neck: a V of him, and the two points
  {
    const v = [3, -47.6, 11.5, -48, 7.8, -39.5];
    Pen.shape(v, { w: 2, seed: sd + 32, p, j: 0.2, fill: COL.skin });
    Pen.line([2, -48, 4.5, -42, 7.8, -39.5], { w: 1.8, seed: sd + 33, p, j: 0.2 });
    Pen.line([12.5, -48.2, 12.6, -42.5, 7.8, -39.5], { w: 1.8, seed: sd + 34, p, j: 0.2 });
  }
  // the breast pocket, a pencil in it
  {
    const pk = [1, -37, 9, -37.3, 9.3, -29, 5.1, -27.6, 1.1, -29];
    Pen.line([4.3, -37, 5.1, -43.5], { w: 1.8, col: '#e6c86e', seed: sd + 35, p, j: 0.1 });
    Pen.line([5.1, -43.5, 5.3, -45], { w: 1.1, seed: sd + 36, p, j: 0.1 });
    Pen.shape(pk, { w: 1.7, col: OL(COL.dad), fill: UN(COL.dad), seed: sd + 37, p, j: 0.2 });
    Pen.hatch(pk, { gap: 3, w: 1.2, col: COL.dad, seed: sd + 38, p, slant: -0.9, al: 0.75 });
    Pen.line([1.1, -34.8, 9.1, -35], { w: 1.1, seed: sd + 39, p, j: 0.1, al: 0.7 }); // the flap
  }
  // the belt, and its buckle, under the belly
  {
    const bt = [-16.8, -5.2, 19.8, -5.2, 19.2, -1.2, -16.2, -1.2];
    Pen.shape(bt, { w: 1.9, seed: sd + 23, p, j: 0.25 });
    Pen.line([-12, -3.2, 12, -3.2], { w: 0.9, col: COL.pencil, seed: sd + 24, p, j: 0.2, al: 0.5 });
    const bk = [14.2, -6.2, 19.4, -6.2, 19.4, -0.2, 14.2, -0.2];
    Pen.shape(bk, { w: 1.7, seed: sd + 25, p, j: 0.1 });
    Pen.line([16.8, -4.6, 16.8, -1.8], { w: 1.2, seed: sd + 26, p, j: 0.1 });
  }
  // his head
  c.translate(5 + P.hx + a.lookX, -64 + br * 0.3);
  c.rotate(P.ht + a.lookY * 0.04);
  a.headM = streetM();
  Pen.shape(Pen.oval(0, 0, 17, 17.5, 15, sd + 9, 0.04), { w: 3, seed: sd + 10, p, fill: COL.skin });
  const side = [-16, -9, -18.5, 1, -16, 11, -10, 13.5, -12, 4, -11, -6];
  Pen.fill(side, COL.dark, p);
  Pen.hatch(side, { gap: 2.4, w: 1.3, seed: sd + 11, p, al: 0.7 });
  Pen.line(side, { close: true, w: 2, seed: sd + 12, p }); // what's left of the hair
  {
    const q = trail(a, 'combover', -1, -18, 0, 0, 120, 0.2, 5),
      dx = q.x + 1,
      dy = q.y + 18;
    Pen.line([-3, -17, -4 + dx * 0.6, -21.5 + dy * 0.5, 1 + dx, -23 + dy], { w: 1.6, seed: sd + 13, p, j: 0.3 });
    Pen.line([1, -17.5, 3 + dx * 0.7, -22 + dy * 0.5, 6 + dx, -21 + dy], { w: 1.5, seed: sd + 14, p, j: 0.3 });
  } // two brave hairs
  Pen.line(Pen.arc(-1, -8, 9, 7, Math.PI * 1.15, Math.PI * 1.45, 4), { w: 1.6, seed: sd + 15, p, al: 0.45 }); // the shine
  // reading glasses, pushed up, forgotten
  Pen.line(Pen.oval(5, -12.5, 3.4, 2.2, 8, sd + 16, 0.05), { close: true, w: 1.3, col: COL.pencil, seed: sd + 16, p, j: 0.2 });
  Pen.line(Pen.oval(13, -12.2, 3.2, 2.2, 8, sd + 17, 0.05), { close: true, w: 1.3, col: COL.pencil, seed: sd + 17, p, j: 0.2 });
  Pen.line([8.4, -12.6, 9.8, -12.7], { w: 1.1, col: COL.pencil, seed: sd + 18, p });
  drawEye(a, 4.5, 1, 2.9, F[0], F[1], { sd: 1, browW: 1.6, browT: 3.2, browY: -0.5 });
  drawEye(a, 13.5, 1.3, 2.8, F[3] == null ? F[0] : F[3], F[1] == null ? null : -F[1], { sd: 5, browW: 1.6, browT: 3.2, browY: -0.5 });
  Pen.shape(Pen.oval(17.5, 5, 4.4, 3.8, 9, sd + 19, 0.1), { w: 2.2, seed: sd + 19, p, fill: COL.skin }); // the nose
  const tw = talking(a) ? Math.sin(RT * 22) * 0.9 : 0,
    mx = [];
  // the moustache: a big 80s one, chalk like his brows, in strokes combed out from the middle and drooping at the ends. it does most of the talking
  for (let i = 0; i < 4; i++) {
    const y = 8.6 + i * 1.5 + tw * (1 - i * 0.2);
    mx.push([12, y, 7.5, y - 0.4, 4.4 - i * 0.2, y + 1.6 + i * 0.6, 3.4 - i * 0.3, y + 3 + i * 0.5]);
    mx.push([12.4, y, 17, y - 0.4, 20.4 + i * 0.2, y + 1.4 + i * 0.6, 21.6 + i * 0.3, y + 2.8 + i * 0.5]);
  }
  mx.forEach((m, i) => Pen.line(m, { w: i < 6 ? 2.2 : 1.6, col: '#c2aa80', seed: sd + 160 + i, p, j: 0.3, al: 0.95 })); // sandy, like his daughter's hair: in white chalk it made him a grandfather
  drawMouth(a, 12.5, 16.4, 3.4, F[2]); // under it
  c.restore();
  arm(T(11, -45), [P.hFx, P.hFy], sd + 80, a.tool);
  c.restore();
}

// ---------- TOBY: nine, small, never still. an orange striped tee, shorts, a plaster on his knee, hair that has been in a bush ----------
function drawToby(a) {
  const P = a.P,
    F = FACES[a.face] || FACES.grin,
    sd = a.seed,
    p = a.p,
    c = Pen.c,
    TC = COL.toby;
  begin(a);
  const s = Math.sin(a.ph),
    q = Math.cos(a.ph);
  let fB = [P.fBx, P.fBy],
    fF = [P.fFx, P.fFy],
    hB = [P.hBx, P.hBy],
    hF = [P.hFx, P.hFy],
    bob = Math.sin(RT * 2.3 + 1) * 0.6,
    lean = P.lean + (a.moving ? 0.1 : Math.sin(RT * 1.7) * 0.03); // he can't stand still. he really can't
  if (a.moving) {
    const st = strideFor(a, 6, 12);
    fB = [s * st, -Math.max(0, q) * 4];
    fF = [-s * st, -Math.max(0, -q) * 4];
    hB[0] -= s * 6;
    hF[0] += s * 6;
    bob = -Math.abs(q) * 2;
  }
  const H = [0, -30 + P.cr + bob],
    cs = Math.cos(lean),
    sn = Math.sin(lean),
    T = (x, y) => [H[0] + x * cs - y * sn, H[1] + x * sn + y * cs];
  // skinny legs, shorts to the knee, white socks, sneakers too big for him (he'll grow into them)
  const leg = (k, fp, sdd) => {
    const hx = H[0] + (k === 'F' ? 3 : -3),
      kn = ik(hx, H[1], fp[0], fp[1] - 6, 14, 14, 1);
    Pen.shape(tube([hx, H[1], kn[0], kn[1], kn[2], kn[3]], [5.4, 5, 4.6]), { w: 2.2, seed: sdd, p, j: 0.4, fill: COL.skin });
    const sh = tube([hx, H[1] - 2, lerp(hx, kn[0], 0.85), lerp(H[1], kn[1], 0.85)], [10.5, 11]);
    Pen.shape(sh, { w: 2.3, seed: sdd + 1, p, j: 0.4, fill: COL.dark });
    Pen.hatch(sh, { gap: 3.4, w: 1.1, col: COL.pencil, seed: sdd + 2, p, slant: -0.6, al: 0.55 }); // grey shorts
    if (k === 'F') {
      const pl = [kn[0] - 2.6, kn[1] + 0.2, kn[0] + 2.4, kn[1] - 0.8, kn[0] + 2.9, kn[1] + 2.8, kn[0] - 2.1, kn[1] + 3.8];
      Pen.shape(pl, { w: 1.2, col: '#e8d6c0', seed: sdd + 3, p, j: 0.15 });
      Pen.hatch([kn[0] - 0.8, kn[1] - 0.2, kn[0] + 0.9, kn[1] - 0.5, kn[0] + 1.2, kn[1] + 3.1, kn[0] - 0.5, kn[1] + 3.4], {
        gap: 1.1,
        w: 0.8,
        col: '#e8d6c0',
        seed: sdd + 9,
        p,
        slant: 0,
        al: 0.8
      });
    } // a plaster on his knee. there is always a plaster on his knee
    {
      // tube socks, up to his calf, two orange stripes at the top. the back one has given up and fallen down
      const fall = k === 'B',
        t0 = fall ? 0.62 : 0.3,
        sx0 = lerp(kn[0], kn[2], t0),
        sy0 = lerp(kn[1], kn[3], t0),
        so = tube([sx0, sy0, kn[2], kn[3] + 1], [fall ? 7.4 : 6.8, 6.4]),
        vx = kn[2] - kn[0],
        vy = kn[3] - kn[1],
        vl = Math.hypot(vx, vy) || 1,
        ux = vx / vl,
        uy = vy / vl,
        st = (d, s2, w) => {
          const x0 = sx0 + ux * d,
            y0 = sy0 + uy * d;
          Pen.line([x0 + uy * w, y0 - ux * w + (fall ? 0.6 : 0), x0 - uy * w, y0 + ux * w], { w: 1.5, col: TC, seed: sdd + s2, p, j: 0.25 });
        };
      Pen.shape(so, { w: 1.9, seed: sdd + 4, p, j: 0.35 });
      Pen.hatch(so, { gap: 1.6, w: 1.1, seed: sdd + 5, p, slant: 0.4, al: 0.85 });
      st(1.5, 6, 3.2);
      st(3.4, 7, 3.2);
      if (fall)
        Pen.line(
          [
            sx0 + ux * 4.8 + uy * 2.6,
            sy0 + uy * 4.8 - ux * 2.6,
            sx0 + ux * 5.6,
            sy0 + uy * 5.6 + 0.5,
            sx0 + ux * 4.8 - uy * 2.6,
            sy0 + uy * 4.8 + ux * 2.6
          ],
          { w: 1, seed: sdd + 8, p, j: 0.2, al: 0.8 }
        ); // wrinkled
    }
    shoe(a, { fx: kn[2] + 1.5, fy: fp[1], hx: k === 'F' ? 1 : -1 }, 15, 7, { lace: COL.chalk });
  };
  leg('B', fB, sd + 40);
  leg('F', fF, sd + 50);
  // an arm: a short sleeve, a bare arm, a fist
  const arm = (sh, hd, sdd) => {
    const j = ik(sh[0], sh[1], hd[0], hd[1], 12, 11.5, 2),
      sl = tube([sh[0], sh[1], lerp(sh[0], j[0], 0.6), lerp(sh[1], j[1], 0.6)], [7.4, 7]);
    Pen.shape(tube([sh[0], sh[1], j[0], j[1], j[2], j[3]], [4.6, 4.2, 3.8]), { w: 2, seed: sdd, p, j: 0.35, fill: COL.skin });
    Pen.shape(sl, { w: 2.2, seed: sdd + 1, p, j: 0.35, fill: COL.dark });
    Pen.hatch(sl, { gap: 2.6, w: 1.4, col: TC, seed: sdd + 2, p, slant: 0, al: 0.8 });
    Pen.shape(Pen.oval(j[2], j[3] + 1, 2.9, 2.7, 7, sdd + 3, 0.12), { w: 1.9, seed: sdd + 4, p, fill: COL.skin });
  };
  arm(T(-6, -22), hB, sd + 70);
  c.save();
  c.translate(H[0], H[1]);
  c.rotate(lean);
  // the tee: orange stripes, too long, untucked
  const body = [-9.5, -25, 9.5, -25, 11, -2, 10.5, 2.5, -11, 2.5, -11.5, -2];
  Pen.shape(body, { w: 2.6, seed: sd + 5, p, fill: COL.dark });
  for (let i = 0; i < 5; i++) {
    const y = -21 + i * 5;
    Pen.line([-10 - i * 0.3, y + 0.6, -2, y - 0.3, 4, y + 0.5, 10 + i * 0.25, y - 0.2], { w: 2.1, col: TC, seed: sd + 60 + i, p, j: 0.4, al: 0.9 });
  } // the stripes. he chose this shirt himself
  Pen.line([-4, -24.6, 0, -21.5, 4, -24.6], { w: 1.8, seed: sd + 6, p, j: 0.3 });
  // his head: big for him, ears that stick out a bit
  c.translate(1.5 + P.hx + a.lookX * 0.8, -38 + bob * 0.3);
  c.rotate(P.ht + a.lookY * 0.06);
  a.headM = streetM();
  Pen.shape(Pen.oval(-11.5, 1.5, 3, 4, 7, sd + 8, 0.1), { w: 2, seed: sd + 9, p, fill: COL.skin }); // the ear
  Pen.shape(Pen.oval(0, 0, 13.5, 13, 13, sd + 10, 0.04), { w: 2.6, seed: sd + 11, p, fill: COL.skin });
  Pen.line(Pen.arc(-11.5, 1.5, 1.4, 2.2, -1.6, 1.4, 5), { w: 1.1, seed: sd + 12, p, al: 0.7 });
  // his hair: short, everywhere, the tufts on top swing. a leaf in it, from the bush
  const HC = '#a8865e',
    hq = trail(a, 'tuft', 0, -14, 0, 0, 140, 0.18, 5, 10),
    tx = hq.x,
    ty = hq.y + 14,
    hp = Math.min(1, p * 1.6);
  const cap = [
    -13, 2, -13.5, -6, -10, -12, -3, -14.5, 5, -14, 11, -10.5, 13.5, -5, 12, -3.5, 8.5, -6.5, 4, -6, 0.5, -8.5, -3.5, -6, -8, -6.5, -10, -2
  ];
  Pen.fill(cap, COL.dark, hp);
  Pen.hatch(cap, { gap: 2.8, w: 1.2, col: HC, seed: sd + 13, p, slant: 0.7, al: 0.8 });
  Pen.line(cap, { close: true, w: 2.1, seed: sd + 14, p, j: 0.4 });
  for (let i = 0; i < 5; i++) {
    const bx = -9 + i * 4.6,
      by = -12.5 - (i % 2) * 1.5 + Math.abs(bx) * 0.08,
      lx = bx + (i - 2) * 1.6 + tx * (0.5 + i * 0.1),
      ly = by - 5 - (i % 3) * 1.6 + ty * 0.4;
    Pen.line([bx - 1.6, by + 1, lx, ly, bx + 1.8, by + 0.6], { w: 1.8, col: HC, seed: sd + 20 + i, p, j: 0.3 });
  } // tufts
  {
    const lx = 5 + tx * 0.6,
      ly = -17 + ty * 0.4,
      lf = [lx - 4, ly + 1, lx - 1, ly - 2.4, lx + 3.4, ly - 2, lx + 5.5, ly, lx + 2.4, ly + 2, lx - 1.6, ly + 2.2];
    Pen.fill(lf, COL.dark, p);
    Pen.line(lf, { close: true, w: 1.4, col: '#a8c49a', seed: sd + 30, p, j: 0.3 });
    Pen.line([lx - 5.5, ly + 1.2, lx + 4.2, ly - 0.2], { w: 1, col: '#a8c49a', seed: sd + 31, p, j: 0.2, al: 0.8 });
    Pen.line([-6 + tx * 0.3, -13, -9 + tx * 0.5, -18.5 + ty * 0.3, -7.5 + tx * 0.6, -20 + ty * 0.3], {
      w: 1.2,
      col: '#c8b08a',
      seed: sd + 32,
      p,
      j: 0.3
    }); // and a twig
  }
  drawEye(a, 2.5, 1.5, 3.7, F[0], F[1], { sd: 1, pupil: 0.55, shine: 1, browW: 1.1, browT: 2, browY: -1 });
  drawEye(a, 10.6, 1.7, 3.4, F[3] == null ? F[0] : F[3], F[1] == null ? null : -F[1], {
    sd: 5,
    pupil: 0.55,
    shine: 1,
    browW: 1.1,
    browT: 2,
    browY: -1
  });
  for (let i = 0; i < 4; i++) Pen.dot(-1.5 + i * 1.9 + (i > 1 ? 8 : 0), 7 - (i % 2), 0.55, COL.chalk, 0.75 * p); // freckles, both cheeks
  drawMouth(a, 7, 9, 3.4, F[2]);
  if (F[2] === 'grin' || F[2] === 'big') {
    c.fillStyle = '#0c0c0e';
    c.globalAlpha = p;
    c.fillRect(6.6, 7.3, 1.5, 2.3);
    c.globalAlpha = 1;
  } // a front tooth missing
  c.restore();
  arm(T(6, -22), hF, sd + 80);
  c.restore();
}

// ---------- the dog next door, and its ball ----------
// a tennis ball that has been through a lot. chalk edge, near black inside, a few strokes of its yellow, the seam
const BALLC = '#e2e67e';
function drawBall(x, y, r, p, rot, sd) {
  const c = Pen.c;
  c.save();
  c.translate(x, y);
  c.rotate(rot || 0);
  const o = Pen.oval(0, 0, r, r * 0.96, 10, sd || 4600, 0.06);
  Pen.shape(o, { w: 1.6, seed: (sd || 4600) + 1, p, j: 0.25 });
  Pen.hatch(o, { gap: 1.5, w: 1.3, col: BALLC, seed: (sd || 4600) + 2, p, slant: 0.7, al: 0.9 });
  Pen.line(Pen.arc(-r * 0.9, 0, r * 0.7, r * 0.8, -1.1, 1.1, 6), { w: 1, seed: (sd || 4600) + 3, p, j: 0.2, al: 0.85 });
  c.restore();
}
// a sneaker by itself (G.shoe, story.js): in the air, tumbling, or lying in the grass. its middle is h over the ground at x on its own plane
function drawLooseShoe(o) {
  const c = Pen.c;
  c.save();
  c.translate(o.x, -o.h - 5);
  c.rotate(o.rot || 0);
  c.scale(SHOE, SHOE);
  c.translate(-4.5, 1.5);
  sneaker(o, 'ls', 1, 4650);
  c.restore();
}
// in somebody's hand: drawn there, and where it is on the pavement's plane kept (a.handW), so a throw starts from the hand
function heldBall(a, x, y) {
  drawBall(x, y, 5, a.p, RT * 0.2, 4610);
  a.handW = streetM().transformPoint(new DOMPoint(x, y));
}
// the dog: medium, scruffy, near black inside with a chalk edge like everybody else, a few strokes of sandy brown, floppy ears, a tail that never stops.
// G.dog: x, z (its own plane), f, moving, vx (speed), ph (legs), wag (how hard the tail goes, 0..1), and where it's going pose-wise (T) and is (P):
// bow (front down, bum up), sit, nose (head down to the ground: pushing the ball), up (head up, looking at someone above it). ball: in its mouth
const DOGC = '#c9a77a';
function mkDog(x, z) {
  return {
    x,
    z,
    y: 0,
    f: 1,
    moving: false,
    vx: 0,
    ph: 0,
    wt: 0,
    wag: 0.6,
    hop: 0,
    hv: 0,
    ball: true,
    shoe: false,
    p: 1,
    ropes: {},
    lags: {},
    P: { bow: 0, sit: 1, nose: 0, up: 0, lie: 0 },
    T: { bow: 0, sit: 1, nose: 0, up: 0, lie: 0 }
  };
}
function stepDog(d, dt) {
  for (const k in d.T) d.P[k] = approach(d.P[k], d.T[k], dt * (k === 'nose' ? 5 : 3.5));
  if (d.moving) d.ph += dt * (Math.abs(d.vx) / 13 + 2);
  d.wt += dt * (d.sleep ? 0 : 5 + 17 * d.wag); // the tail: faster the happier. asleep, it lies still
  if (d.hop > 0 || d.hv > 0) {
    d.hv -= 980 * dt;
    d.hop += d.hv * dt;
    if (d.hop <= 0) d.hop = d.hv = 0;
  }
}
function drawDog(d) {
  const c = Pen.c,
    P = d.P,
    p = 1,
    sd = 4700,
    mv = d.moving,
    run = mv ? clamp(Math.abs(d.vx) / 150, 0.3, 1) : 0,
    bob = mv ? -Math.abs(Math.sin(d.ph)) * 3 * run : Math.sin(RT * 2.2) * 0.4;
  const vis = d.vis == null ? 1 : clamp(d.vis, 0, 1); // in the dark, coming: not there yet (vis 0), only its eyes (d.glint)
  if (vis < 0.03) {
    if (d.glint > 0) {
      c.save();
      c.translate(d.x, d.y - d.hop + (mv ? -Math.abs(Math.sin(d.ph)) * 2 : 0));
      c.scale(d.f, 1);
      const g = clamp(d.glint, 0, 1) * (0.75 + 0.25 * Math.sin(RT * 3.3));
      Pen.glow(26.5, -41.7, 9, 5, 0.18 * g, '242,234,210');
      Pen.dot(24.2, -41.5, 1.9, '#f6efd8', g);
      Pen.dot(28.8, -41.9, 1.7, '#f6efd8', g * 0.9);
      c.restore();
    }
    return;
  }
  const fd0 = Pen.fade;
  Pen.fade *= vis; // coming out of the dark: its lines first, faint
  c.save();
  c.translate(d.x, d.y - d.hop);
  c.scale(d.f, 1);
  // the spine: hip to shoulder. sitting drops the hip, a bow drops the shoulders
  const br = d.sleep ? Math.sin(RT * 1.6) * 0.7 : 0, // asleep: lying down (P.lie), breathing slowly
    hip0 = [-15 + P.sit * 4, -26 + P.sit * 17 - P.bow * 2 + bob],
    sh0 = [13 - P.sit * 2, -27 - P.sit * 6 + P.bow * 13 + P.nose * 6 + bob],
    hip = [lerp(hip0[0], -14, P.lie), lerp(hip0[1], -10 - br, P.lie)],
    sh = [lerp(sh0[0], 12, P.lie), lerp(sh0[1], -12 - br * 0.6, P.lie)],
    ang = Math.atan2(sh[1] - hip[1], sh[0] - hip[0]),
    mx = (hip[0] + sh[0]) / 2,
    my = (hip[1] + sh[1]) / 2,
    len = Math.hypot(sh[0] - hip[0], sh[1] - hip[1]);
  // legs: where each foot is. walking/running, each one swings and lifts only while it's going forward, so the planted ones stay put
  const A = mv ? clamp(Math.abs(d.vx) / ((Math.abs(d.vx) / 13 + 2) * 0.64), 3, 13) : 0,
    foot = (rx, ry, off, far) => {
      let fx = rx,
        fy = 0;
      if (mv) {
        fx += -Math.sin(d.ph + off) * A;
        fy = -Math.max(0, -Math.cos(d.ph + off)) * 6 * run - 1;
      }
      return [fx, fy];
    },
    leg = (r, ft, far, back, sdd) => {
      // a knee (back legs: a hock, bending the other way) and a little paw
      const kx = lerp(r[0], ft[0], 0.5) + (back ? -4 : 2),
        ky = lerp(r[1], ft[1], 0.5),
        t = tube([r[0], r[1], kx, ky, ft[0], ft[1] - 1.5], [6.5, 4.2, 3.6]);
      Pen.shape(t, { w: 1.9, seed: sdd, p, j: 0.5, fill: COL.dark, al: far ? 0.75 : 1 });
      Pen.line([ft[0] - 1.5, ft[1] - 0.5, ft[0] + 3.5, ft[1] - 0.5], { w: 2, seed: sdd + 1, p, j: 0.3, al: far ? 0.7 : 1 });
    };
  // front legs: in a bow, the forearms flat along the ground, reaching forward
  const fr = (dx, far, off) => {
      const r = [sh[0] + dx, sh[1] + 5],
        flat = P.bow > 0.3 || P.lie > 0.5,
        ft = flat ? [sh[0] + 14 + dx, 0] : foot(sh[0] + dx - P.sit * 2, 0, off, far);
      if (flat)
        Pen.shape(tube([r[0], r[1], sh[0] + 4 + dx, -2.5, ft[0], -2], [6.5, 4.4, 3.8]), {
          w: 1.9,
          seed: sd + 10 + (far ? 1 : 0),
          p,
          j: 0.5,
          fill: COL.dark,
          al: far ? 0.75 : 1
        });
      else leg(r, ft, far, false, sd + 10 + (far ? 1 : 0));
    },
    bk = (dx, far, off) => {
      const r = [hip[0] + dx, hip[1] + 4];
      if (P.sit > 0.5 || P.lie > 0.5) {
        // folded under: the haunch, and a paw out in front of it
        const hp = Pen.oval(hip[0] + dx + 2, -7, 10, 7, 9, sd + 20 + (far ? 1 : 0), 0.1);
        Pen.shape(hp, { w: 1.9, seed: sd + 22 + (far ? 1 : 0), p, j: 0.5, fill: COL.dark, al: far ? 0.75 : 1 });
        Pen.line([hip[0] + dx + 8, -1, hip[0] + dx + 14, -1], { w: 2, seed: sd + 24, p, j: 0.3, al: far ? 0.7 : 1 });
      } else leg(r, foot(hip[0] + dx, 0, off, far), far, true, sd + 26 + (far ? 1 : 0));
    };
  fr(3, true, Math.PI);
  bk(3, true, Math.PI * 0.5);
  // the tail: up and over, never still
  {
    const th = d.thump != null ? Math.max(0, Math.sin(clamp((RT - d.thump) / 0.35, 0, 1) * Math.PI)) : 0, // one thump: up, and down on the grass
      w = Math.sin(d.wt) * (0.25 + 0.5 * d.wag) * (1 - P.lie) + P.lie * (-0.7 + th * 0.8),
      tb = [hip[0] - 3, hip[1] - 2],
      a0 = -2.35 + w + P.sit * 0.5,
      pts = [tb[0], tb[1]];
    for (let i = 1; i <= 4; i++) {
      const a = a0 + i * 0.22 * (1 - P.sit * 0.6) * (1 - P.lie * 0.85) + w * i * 0.15 * (1 - P.lie);
      pts.push(pts[pts.length - 2] + Math.cos(a) * 4.5, pts[pts.length - 1] + Math.sin(a) * 4.5);
    }
    Pen.shape(tube(pts, [5, 4.6, 3.8, 2.8, 1.4]), { w: 1.8, seed: sd + 30, p, j: 0.6, fill: COL.dark });
    Pen.line(pts.slice(4), { w: 1.2, col: DOGC, seed: sd + 31, p, j: 0.5, al: 0.7 });
  }
  // the body: a lumpy, scruffy barrel along the spine
  {
    const r = mulberry(sd + 40),
      o = [],
      rx = len / 2 + 8,
      ry = 9.5;
    for (let i = 0; i < 18; i++) {
      const t = (i / 18) * TAU,
        sc = 1 + (r() - 0.5) * 0.12 + (Math.sin(t) < -0.3 && i % 2 ? 0.08 : 0),
        lx = Math.cos(t) * rx * sc,
        ly = Math.sin(t) * ry * sc + (Math.sin(t) > 0 ? 1.5 : 0);
      o.push(mx + lx * Math.cos(ang) - ly * Math.sin(ang), my + lx * Math.sin(ang) + ly * Math.cos(ang));
    }
    Pen.shape(o, { w: 2.4, seed: sd + 41, p, j: 0.8 });
    Pen.hatch(o, { gap: 3.6, w: 1.2, col: DOGC, seed: sd + 42, p, slant: 0.8, al: 0.55 });
    for (let i = 0; i < 4; i++) {
      const t = i / 3,
        bx = lerp(hip[0], sh[0], t) + 2,
        by = lerp(hip[1], sh[1], t) - ry + 1;
      Pen.line([bx, by, bx - 2, by - 3, bx + 1, by - 2.5], { w: 1.1, seed: sd + 44 + i, p, j: 0.4, al: 0.8 }); // scruff along its back
    }
  }
  fr(-1, false, 0);
  bk(-1, false, Math.PI * 1.5);
  // the neck and head. nose: right down to the ground (pushing the ball). up: looking up at someone
  const ha = P.nose * 1.15 - P.up * 0.45 + P.lie * 0.15 + (mv ? Math.sin(d.ph * 2) * 0.05 : Math.sin(RT * 1.4) * 0.03 * (1 - P.lie)),
    hd = [sh[0] + 7 + P.nose * 5 - P.up * 2 + P.lie * 3, sh[1] - 12 + P.nose * 16 - P.up * 3 + P.bow * 1 + P.lie * 8]; // lying: the chin down on its paws
  Pen.shape(tube([sh[0] - 3, sh[1] + 2, (sh[0] + hd[0]) / 2, (sh[1] + hd[1]) / 2 + 1, hd[0], hd[1] + 2], [13, 10, 9]), {
    w: 2,
    seed: sd + 50,
    p,
    j: 0.6
  });
  c.save();
  c.translate(hd[0], hd[1]);
  c.rotate(ha - (d.cock || 0) * 0.32); // cock: its head on one side, asking (the chin up, an ear up)
  const head = [-6, 3, -7, -3, -3, -7, 3, -7, 7, -4, 9, -1, 16, 0, 17, 4, 14, 6.5, 6, 7, 0, 7.5],
    ear = Math.sin(RT * 3.1) * 0.12 + (mv ? Math.sin(d.ph) * 0.35 : 0) + (d.hop > 0 ? -0.4 : 0) - (d.cock || 0) * 0.6;
  Pen.shape(head, { w: 2.2, seed: sd + 51, p, j: 0.45 });
  Pen.hatch([-6, 3, -7, -3, -3, -7, 3, -7, 5, -3, 2, 3], { gap: 2.8, w: 1.1, col: DOGC, seed: sd + 52, p, slant: -0.6, al: 0.6 }); // a patch round its eye
  Pen.dot(16.2, 1.4, 1.9, COL.chalk, p * 0.9); // nose
  Pen.line([16, 5, 11, 5.6, 8, 4.8], { w: 1.1, seed: sd + 53, p, j: 0.3, al: 0.75 }); // mouth
  if (d.sleep)
    Pen.line([1.6, -2, 3.6, -1.2, 5.6, -2.1], { w: 1.2, seed: sd + 55, p, j: 0.2 }); // asleep: the eye shut
  else {
    Pen.shape(Pen.oval(3.6, -2.4, 1.9, 2, 7, sd + 54, 0.1), { w: 1.2, seed: sd + 55, p, fill: COL.chalk, fal: 0.9 * p });
    Pen.dot(4.1 + (d.lookX || 0) * 0.5, -2.2, 1.05, COL.dark, p);
  }
  if (d.glint > 0 && vis < 1) {
    // its eyes, catching what light there is, till the rest of it is there
    const g = clamp(d.glint, 0, 1) * (1 - vis);
    Pen.dot(4.4, -2.6, 1.3, '#f2ead2', g);
    Pen.dot(8.6, -2.9, 1.1, '#f2ead2', g * 0.85);
  }
  if (d.ball) drawBall(13.5, 5.5, 5, p, 0, 4620); // the ball, in its mouth. always
  if (d.shoe) {
    // jess's sneaker, by the heel, hanging out of its mouth and swinging when it moves
    c.save();
    c.translate(12, 6);
    c.rotate(1.15 + Math.sin(mv ? d.ph * 2 : RT * 2) * (mv ? 0.18 : 0.05));
    c.scale(SHOE * 0.95, SHOE * 0.95);
    c.translate(6, -4);
    sneaker(d, 'ds', 1, 4660);
    c.restore();
  }
  // the ear: a soft flap off the back of its head, hanging, swinging
  c.save();
  c.translate(-2, -6);
  c.rotate(0.35 + ear);
  Pen.shape([0, 0, -4, 3, -6, 10, -4, 15, 0, 14, 2, 6], { w: 2, seed: sd + 56, p, j: 0.4, fill: COL.dark });
  Pen.line([-2, 3, -3, 10], { w: 1.1, col: DOGC, seed: sd + 57, p, j: 0.3, al: 0.6 });
  c.restore();
  c.restore();
  c.restore();
  Pen.fade = fd0;
}

// ---------- NATALIE: in their class, never speaks there. out here she walks fast with small steps, head down, and stops dead to look behind her ----------
// a gangly nerd of thirteen: as tall as cleo, narrow shoulders up round a long thin neck, thin arms and legs with knobbly knees, a stoop.
// huge round glasses with thick rims, a high forehead, a centre parting, the hair pulled tight into two stiff plaits that stick out and
// down from behind her ears and bounce. two front teeth, freckles, a pencil behind her ear. a collared shirt done up to the top under a
// sweater vest (her dusty pink, a diamond pattern), a pleated grey skirt to the knee, white knee socks (one up, one slipped down round her
// ankle), chunky lace-up shoes, a calculator watch. a small neat backpack worn high and tight, a ruler and a roll of paper out of the top.
// a.pack false: it's off her back (G.natPack has it). a.torch: an ordinary hand torch, out of the pack's side pocket once she leaves the
// street lights (held: in her front hand; on: lit; ang: where it points. it's batteries, and it obeys no power cut).
// a.coil: an extension lead held coiled in her hands (0..1 how coiled). a.chalk: a stub of chalk in her hand. a.hP.B: her back hand, on her plane
const NAT_HAIR = '#b47250'; // dark auburn: the hatching is a lighter warm brown over the dark, or a real dark brown vanishes on the board
const NAT_PACK_H = 22; // how tall the pack is
// the pack, its top front corner at (x, y) (against her back), the far side at x - 16, the bottom at y + NAT_PACK_H. drawn on her back,
// or on its own (a null: it hangs still)
function natPack(a, x, y, sd, p) {
  const H = NAT_PACK_H,
    sw = a ? trail(a, 'ruler', x - 12, y - 13, 0, 0, 260, 0.14, 3, 3) : { x: x - 12, y: y - 13 }; // the ruler rattles a little in there
  // a ruler, out of the top at the back, its ticks
  {
    const rx = sw.x,
      ry = sw.y,
      r = [x - 13.6, y + 2, rx - 1.6, ry, rx + 1.4, ry - 0.3, x - 10.6, y + 2];
    Pen.shape(r, { w: 1.5, seed: sd + 60, p, j: 0.2, fill: COL.dark });
    for (let i = 1; i < 5; i++) {
      const t = i / 5,
        mx = lerp(x - 10.6, rx + 1.4, t),
        my = lerp(y + 2, ry - 0.3, t);
      Pen.line([mx, my, mx - 1.3, my], { w: 0.9, col: COL.gold, seed: sd + 61 + i, p, j: 0.1, al: 0.8 });
    }
  }
  // a roll of paper, out of the top nearer her
  {
    const rl = tube([x - 6.5, y + 2, x - 5.6, y - 7.5], [4.2, 4]);
    Pen.shape(rl, { w: 1.4, seed: sd + 66, p, j: 0.25, fill: COL.dark });
    Pen.hatch(rl, { gap: 1.8, w: 0.9, col: COL.chalk, seed: sd + 67, p, slant: 0.1, al: 0.5 });
    Pen.line(Pen.oval(x - 5.6, y - 7.6, 2.1, 0.9, 7, sd + 68, 0.1), { close: true, w: 1.1, seed: sd + 68, p, j: 0.1 });
  }
  // the pack: small and square, a rounded top, a flap with a buckle, a side pocket
  const b = [x + 0.5, y + 1, x - 3, y - 1.3, x - 12.5, y - 1.3, x - 15.6, y + 2, x - 16.2, y + H - 3, x - 14.6, y + H, x + 0.5, y + H];
  Pen.shape(b, { w: 2.3, seed: sd + 70, p, j: 0.3, fill: COL.dark });
  Pen.hatch(b, { gap: 3, w: 1, col: COL.pencil, seed: sd + 71, p, slant: 0.5, al: 0.45 });
  Pen.line([x + 0.2, y + 7.5, x - 6, y + 9, x - 12, y + 8.6, x - 15.8, y + 6.6], { w: 1.5, seed: sd + 72, p, j: 0.25, al: 0.9 }); // the flap
  Pen.line([x - 8, y + 9, x - 8.2, y + 13.5], { w: 1.4, seed: sd + 73, p, j: 0.15, al: 0.85 });
  Pen.line([x - 9.6, y + 12, x - 6.8, y + 12, x - 6.8, y + 14.6, x - 9.6, y + 14.6], {
    close: true,
    w: 1.1,
    col: COL.gold,
    seed: sd + 74,
    p,
    j: 0.1,
    al: 0.8
  }); // the buckle
  const sp = [x - 14.4, y + 11, x - 18.6, y + 11.5, x - 18.8, y + H - 1.5, x - 14.6, y + H - 1];
  Pen.shape(sp, { w: 1.5, seed: sd + 75, p, j: 0.25, fill: COL.dark }); // the side pocket, where the torch lives
  Pen.line([x - 15, y + H - 4.5, x - 2, y + H - 4.5], { w: 1.3, col: COL.nat, seed: sd + 76, p, j: 0.25, al: 0.8 }); // a pink stripe
}
// the pack by itself, standing on its bottom at (x, y) on whatever plane is set
// natalie's lab coat: white, much too big (its shoulders out past hers, the hem below her knees), open down the front so the vest and the
// skirt show in the gap, her socks and shoes below. drawn in white chalk hatching over the dark, so it reads white without being a flat fill.
// a.sleeve 0..1: the sleeves shoved up (0: right down over her hands). a.coatHeld: the coat held up by its shoulders, before it goes on
function natCoat(a, sd, p, mv) {
  const sw = mv ? Math.sin(a.ph) * 1.6 : Math.sin(RT * 1.2) * 0.5,
    back = [-10.5, -66.5, -2.5, -67.5, -3.4, -50, -4.2, -32, -5, -15 + sw * 0.3, -14.5 - sw, -16, -12.8, -34, -11.8, -52],
    front = [4, -67, 10.8, -65.5, 12.2, -50, 13, -32, 14.4 + sw, -15, 5, -14.5, 4.6, -32, 4, -50];
  for (const [pts, s2] of [
    [back, 120],
    [front, 124]
  ]) {
    Pen.shape(pts, { w: 2.4, seed: sd + s2, p, j: 0.45, fill: COL.dark });
    Pen.hatch(pts, { gap: 2.2, w: 1.2, col: COL.chalk, seed: sd + s2 + 1, p, slant: 0.35, al: 0.8 });
  }
  Pen.line([-2.5, -67.5, 0.8, -59, 4, -67], { w: 1.9, seed: sd + 128, p, j: 0.3 }); // the collar
  Pen.line([4, -67, 7.4, -59, 4.6, -53], { w: 1.4, seed: sd + 133, p, j: 0.3, al: 0.85 }); // a lapel
  Pen.line([6.8, -39, 12.4, -39.5, 12.8, -30, 7.2, -29.5], { w: 1.3, seed: sd + 129, p, j: 0.3, al: 0.9 }); // the pocket
  Pen.line([8.4, -39.2, 8.9, -44], { w: 1.4, col: COL.gold, seed: sd + 130, p, j: 0.1 });
  Pen.line([10.6, -39.4, 11.5, -43.5], { w: 1.4, col: '#e8836e', seed: sd + 131, p, j: 0.1 }); // two pens
  for (let i = 0; i < 3; i++) Pen.dot(5.4, -58 + i * 12, 1.1, COL.chalk, p * 0.9); // buttons, none of them done up
}
function natSleeve(a, sx0, sy0, j, sdd, p) {
  const sl = clamp(a.sleeve == null ? 1 : a.sleeve, 0, 1),
    dx = j[2] - j[0],
    dy = j[3] - j[1],
    dl = Math.hypot(dx, dy) || 1,
    ux = dx / dl,
    uy = dy / dl,
    t = lerp(1.45, 0.45, sl), // how far down the forearm it comes: past her hand, or shoved up to just past the elbow
    ex = j[0] + dx * t,
    ey = j[1] + dy * t,
    cs = tube([sx0, sy0 - 1, j[0], j[1], ex, ey], [10.4, 9.6, 9 + (1 - sl) * 1.6]);
  Pen.shape(cs, { w: 2.2, seed: sdd + 20, p, j: 0.4, fill: COL.dark });
  Pen.hatch(cs, { gap: 2.2, w: 1.1, col: COL.chalk, seed: sdd + 21, p, slant: 0.35, al: 0.8 });
  const r = 4.6 + sl * 0.8;
  Pen.line([ex - uy * r, ey + ux * r, ex + uy * r, ey - ux * r], { w: sl > 0.5 ? 3 : 1.8, seed: sdd + 22, p, j: 0.3 }); // the cuff, or the roll
}
function natCoatHeld(a, hF, hB, sd, p) {
  // held up by the shoulders, one in each hand: it hangs to the floor, sleeves dangling. it swings
  const x0 = hB[2],
    y0 = hB[3],
    x1 = hF[2],
    y1 = hF[3],
    sw = Math.sin(RT * 3) * 2,
    L = 58,
    pts = [x0, y0, x1, y1, x1 + 4 + sw, y1 + L, x0 - 4 + sw, y0 + L];
  Pen.shape(pts, { w: 2.2, seed: sd + 180, p, j: 0.45, fill: COL.dark });
  Pen.hatch(pts, { gap: 2.2, w: 1.1, col: COL.chalk, seed: sd + 181, p, slant: 0.35, al: 0.8 });
  Pen.line([(x0 + x1) / 2, (y0 + y1) / 2, (x0 + x1) / 2 + sw * 0.6, (y0 + y1) / 2 + L], { w: 1.2, seed: sd + 182, p, j: 0.3, al: 0.7 }); // its opening
  for (const [x, y, s] of [
    [x0, y0, -1],
    [x1, y1, 1]
  ])
    Pen.shape(tube([x, y + 2, x + s * 4 + sw, y + 22, x + s * 2 + sw * 1.3, y + 40], [8, 7, 6.6]), {
      w: 1.8,
      seed: sd + 183 + s,
      p,
      j: 0.4,
      fill: COL.dark
    }); // the sleeves, empty
}
// goggles: two big round lenses on a strap, over her glasses (a.gog 'down') or pushed up onto her forehead ('up'). in her head's units
function natGoggles(a, sd, p) {
  const up = a.gog === 'up',
    dy = up ? -17 : 0,
    L = [1.9, 4.8 + dy, 6.6],
    R = [12.4, 5 + dy, 6],
    lens = ([x, y, r], s2) => {
      const o = Pen.oval(x, y, r, r * 0.95, 12, sd + s2, 0.05);
      if (!up) Pen.fill(o, '#9cc0e6', 0.12 * p); // a little tint, the eyes still showing
      Pen.line(o, { close: true, w: 2.8, seed: sd + s2, p, j: 0.2 });
      Pen.line(Pen.arc(x, y, r - 2, r - 2, -2.4, -1.4, 4), { w: 1.1, col: COL.chalk, seed: sd + s2 + 1, p, j: 0.1, al: 0.8 }); // a shine
    };
  Pen.line([L[0] - L[2], L[1] - 1, -10, L[1] - 3 - (up ? 1 : 0), -18.5, L[1] - 2], { w: 2.6, col: COL.dark, seed: sd + 230, p, j: 0.2 });
  Pen.line([L[0] - L[2], L[1] - 1, -10, L[1] - 3 - (up ? 1 : 0), -18.5, L[1] - 2], { w: 1.4, col: NAT_STRAP, seed: sd + 231, p, j: 0.2 }); // the strap
  lens(L, 232);
  lens(R, 234);
  Pen.line([L[0] + L[2] - 1, L[1] - 1, R[0] - R[2] + 1, R[1] - 1], { w: 2, seed: sd + 236, p, j: 0.1 });
}
const NAT_STRAP = '#d9a3ac';
// a big sheet of sums, held open in both hands in front of her: lines of figures, an "=" or two, something ringed
function natSheet(a, hF, hB, sd, p) {
  const x0 = Math.min(hB[2], hF[2]) - 3,
    x1 = Math.max(hB[2], hF[2]) + 5,
    y0 = Math.min(hB[3], hF[3]) - 2,
    w = Math.max(18, x1 - x0),
    h = 26,
    pg = [x0, y0, x0 + w, y0 - 1, x0 + w + 1, y0 + h, x0 - 1, y0 + h + 1];
  Pen.shape(pg, { w: 1.5, seed: sd + 190, p, j: 0.3, fill: '#d8d2c4' });
  for (let i = 0; i < 5; i++) {
    const yy = y0 + 4 + i * 4.4,
      ww = w - 6 - ((i * 7) % 9);
    Pen.line([x0 + 3, yy, x0 + 3 + ww * 0.45, yy - 0.4], { w: 0.9, col: '#5a5a62', seed: sd + 191 + i, p, j: 0.5 });
    Pen.line([x0 + 5 + ww * 0.5, yy - 0.6, x0 + 6 + ww * 0.56, yy - 0.6], { w: 0.8, col: '#5a5a62', seed: sd + 196 + i, p, j: 0.2 }); // =
    Pen.line([x0 + 8 + ww * 0.6, yy, x0 + 3 + ww, yy + 0.3], { w: 0.9, col: '#5a5a62', seed: sd + 201 + i, p, j: 0.5 });
  }
  Pen.line(Pen.oval(x0 + w * 0.72, y0 + h - 5, 6, 3.4, 9, sd + 206, 0.15), { close: true, w: 1, col: '#c8503f', seed: sd + 207, p, al: 0.8 }); // ringed
}
function drawNatPackAt(x, y, p, rot) {
  const c = Pen.c;
  c.save();
  c.translate(x, y);
  c.rotate(rot || 0);
  natPack(null, 8, -NAT_PACK_H, 6100, p);
  c.restore();
}
// standing about she is never still: her weight goes from foot to foot, and every few seconds she pushes her glasses up with one finger.
// gives back how far into a push she is (0..1)
function natFidget(a, mv) {
  const dt = clamp(RT - (a.nLastT == null ? RT : a.nLastT), 0, 0.5), // by the clock, not by frames drawn
    idle = !mv && a.hop <= 0 && (a.pose === 'stand' || a.pose === 'lampS') && !a.specs;
  a.nLastT = RT;
  a.nStill = idle ? (a.nStill || 0) + dt : 0;
  if (a.nPushT == null) a.nPushT = 2.5 + Math.random() * 3;
  if (a.nStill > 1.2) {
    a.nPushT -= dt;
    if (a.nPushT <= 0) {
      a.nPush = RT;
      a.nPushT = 4 + Math.random() * 5;
    }
  }
  if (mv || a.specs) a.nPush = null; // walking off, or the story has her at her glasses itself
  const t = a.nPush != null ? (RT - a.nPush) / 1.1 : 1;
  if (t >= 1) return 0;
  if (t > 0.45 && !a.nGl) {
    a.glint = RT;
    a.nGl = true;
  }
  if (t < 0.1) a.nGl = false;
  return Math.sin(Math.PI * Math.min(1, t * 1.15)) ** 0.7;
}
function drawNat(a) {
  const F = FACES[a.face] || FACES.flat,
    P = a.P,
    mv = a.moving,
    sd = a.seed,
    p = a.p,
    c = Pen.c,
    NC = COL.nat,
    HIP = 40,
    UP = 1, // her body sits this much higher than the poses' frame
    cr = P.cr,
    bob = mv ? Math.abs(Math.sin(a.ph)) * 2 : Math.sin(RT * 2.1) * 0.5,
    push = natFidget(a, mv),
    still = clamp((a.nStill || 0) - 0.6, 0, 1), // standing about: the weight shifts, foot to foot, slowly
    iw = still * Math.sin(RT * 0.55 + sd) * (Math.sin(RT * 0.55 + sd) > 0 ? 1 : 0.6);
  begin(a);
  c.scale(1.06, 1.06); // the skeleton is drawn in this frame (the poses were made for it): standing, she is as tall as cleo
  // legs: slim, bare between the skirt and the socks
  const L = legs(a, 2.6, -HIP + cr, HIP - cr, {
    sit: clamp(P.sit, 0, 1),
    L: HIP,
    w: 1.4,
    bend: cr * 0.9,
    st: P.st,
    ff: P.ff,
    fb: P.fb,
    lf: P.lf,
    lb: P.lb,
    shoeH: 5,
    kF: Math.max(0, iw) * 2.2,
    kB: Math.max(0, -iw) * 2.2,
    hs: -iw * 1.1
  });
  for (const l of L) {
    const s = l.hx > 0 ? 1 : -1,
      ax = l.fx,
      ay = l.fy - 5, // the ankle
      sx = ax - l.kx,
      sy = ay - l.ky,
      sl = Math.hypot(sx, sy) || 1,
      ux = sx / sl,
      uy = sy / sl,
      nx = -uy,
      ny = ux,
      at = d => [ax - ux * d, ay - uy * d],
      up = s > 0; // the near sock is pulled right up to her knee; the far one has given up and slid round her ankle
    const lg = tube([l.hx, -HIP + cr, l.kx, l.ky, ax, ay], [6.8, 5.6, 4.6]);
    Pen.shape(lg, { w: 2.1, seed: sd + 40 + s, p, j: 0.35, fill: COL.skin });
    if (up) {
      const tp = at(Math.min(sl - 3.5, 14)),
        so = tube([tp[0], tp[1], ax + ux * 1.2, ay + uy * 1.2], [6, 5.2]);
      Pen.shape(so, { w: 1.8, seed: sd + 44, p, j: 0.3, fill: COL.dark });
      Pen.hatch(so, { gap: 1.7, w: 1.1, col: COL.chalk, seed: sd + 45, p, slant: 0.1, al: 0.8 });
      Pen.line([tp[0] - nx * 2.8, tp[1] - ny * 2.8, tp[0] + nx * 2.8, tp[1] + ny * 2.8], { w: 2.2, seed: sd + 46, p, j: 0.2 }); // the ribbed top
    } else {
      const tp = at(4.2),
        so = tube([tp[0], tp[1], ax + ux * 1.2, ay + uy * 1.2], [7.2, 6.6]);
      Pen.shape(so, { w: 1.8, seed: sd + 47, p, j: 0.35, fill: COL.dark });
      Pen.hatch(so, { gap: 1.8, w: 1, col: COL.chalk, seed: sd + 48, p, slant: 0.4, al: 0.75 });
      const m = at(2.2);
      Pen.line([m[0] - nx * 3.4, m[1] - ny * 3.4, m[0], m[1] + 1, m[0] + nx * 3.4, m[1] + ny * 3.4], { w: 1.1, seed: sd + 49, p, j: 0.4 }); // bunched
    }
  }
  // chunky lace-up shoes: round toes, a thick sole, the laces
  for (const l of L) {
    const s = l.hx > 0 ? 1 : -1,
      fx = l.fx - 5,
      fy = l.fy,
      ft = [fx, fy, fx - 0.4, fy - 5.6, fx + 3.4, fy - 7.4, fx + 8.6, fy - 6.8, fx + 13, fy - 5, fx + 15.4, fy - 2.4, fx + 15.6, fy];
    Pen.shape(ft, { w: 2.3, seed: sd + 50 + s, p, j: 0.3, fill: COL.dark });
    Pen.hatch(ft, { gap: 2.2, w: 1, col: '#a98262', seed: sd + 51 + s, p, slant: -0.3, al: 0.6 }); // brown leather, polished by her mum
    Pen.line([fx + 4.5, fy - 7, fx + 7.5, fy - 4.6], { w: 1.1, seed: sd + 52 + s, p, j: 0.15, al: 0.9 });
    Pen.line([fx + 7.5, fy - 7, fx + 4.6, fy - 4.6], { w: 1.1, seed: sd + 53 + s, p, j: 0.15, al: 0.9 }); // the laces, crossed
    Pen.line([fx + 10.6, fy - 5.6, fx + 11.6, fy - 1.6], { w: 1, seed: sd + 54 + s, p, j: 0.2, al: 0.6 }); // the toe cap
    Pen.line([fx - 0.6, fy + 0.3, fx + 16, fy + 0.3], { w: 3, seed: sd + 55, p, j: 0.3 }); // the sole
  }
  // the skirt: grey, pleated, to the knee. its hem goes where her knees go
  {
    const kF = L[0].kx > L[1].kx ? L[0] : L[1],
      kB = kF === L[0] ? L[1] : L[0],
      hy = -HIP + cr,
      fE = [lerp(kF.hx, kF.kx, 0.8) + 9, lerp(hy, kF.ky, 0.8) - 0.5],
      bE = [lerp(kB.hx, kB.kx, 0.8) - 9.6, lerp(hy, kB.ky, 0.8)],
      sw = mv ? Math.sin(a.ph * 2) * 0.8 : 0,
      top = [-8.6, hy - 2.5, 8.4, hy - 2.8],
      hem = [], // the hem, front to back: a little zigzag where the pleats fold
      sk = [top[0], top[1], top[2], top[3]];
    for (let i = 0; i <= 6; i++) {
      const t = i / 6,
        x = lerp(fE[0] + sw, bE[0] - sw, t),
        y = lerp(fE[1], bE[1], t) + Math.sin(Math.PI * t) * 1.6 - (i % 2 ? 1.5 : 0);
      hem.push([x, y]);
      sk.push(x, y);
    }
    Pen.shape(sk, { w: 2.3, seed: sd + 56, p, j: 0.35, fill: COL.dark });
    Pen.hatch(sk, { gap: 2.6, w: 1, col: '#8f93a8', seed: sd + 57, p, slant: 0.5, al: 0.5 }); // grey, a little blue: a school skirt
    for (let i = 1; i < 6; i += 2) {
      const [hx, hyy] = hem[i],
        x0 = lerp(top[2], top[0], i / 6),
        y0 = lerp(top[3], top[1], i / 6) + 2;
      Pen.line([x0, y0, lerp(x0, hx, 0.55), lerp(y0, hyy, 0.55), hx, hyy], { w: 1, seed: sd + 58 + i, p, j: 0.25, al: 0.7 }); // the pleats
    }
  }
  c.translate(-iw * 1.1, -bob + cr - UP);
  c.translate(0, -HIP + UP);
  c.rotate(P.lean + (mv ? Math.sin(a.ph * 2) * 0.015 : Math.sin(RT * 1.3) * 0.015));
  c.translate(0, HIP - UP);
  // an arm: a thin white shirt sleeve to a buttoned cuff, a small hand. the front one has her calculator watch
  const arm = (sx0, sy0, hx, hy, sdd, watch) => {
    const j = ik(sx0, sy0, hx, hy, 14.5, 14, 2),
      sl = tube([sx0, sy0, j[0], j[1], j[2], j[3]], [5.6, 4.6, 4.2]);
    Pen.shape(sl, { w: 2, seed: sdd, p, j: 0.3, fill: COL.dark });
    Pen.hatch(sl, { gap: 2.4, w: 1, col: COL.chalk, seed: sdd + 3, p, slant: 0.3, al: 0.45 });
    const dx = j[2] - j[0],
      dy = j[3] - j[1],
      dl = Math.hypot(dx, dy) || 1,
      ux = dx / dl,
      uy = dy / dl,
      cx = j[2] - ux * 2.2,
      cy = j[3] - uy * 2.2;
    Pen.line([cx - uy * 2.6, cy + ux * 2.6, cx + uy * 2.6, cy - ux * 2.6], { w: 1.4, seed: sdd + 4, p, j: 0.2 }); // the cuff
    if (watch && !a.coat) {
      const wx = j[2] - ux * 3.6,
        wy = j[3] - uy * 3.6,
        w = [
          wx - uy * 2.6 - ux * 1.6,
          wy + ux * 2.6 - uy * 1.6,
          wx + uy * 2.6 - ux * 1.6,
          wy - ux * 2.6 - uy * 1.6,
          wx + uy * 2.6 + ux * 1.6,
          wy - ux * 2.6 + uy * 1.6,
          wx - uy * 2.6 + ux * 1.6,
          wy + ux * 2.6 + uy * 1.6
        ];
      Pen.shape(w, { w: 1.3, seed: sdd + 5, p, j: 0.1, fill: COL.dark });
      Pen.line([wx - uy * 1.4, wy + ux * 1.4, wx + uy * 1.4, wy - ux * 1.4], { w: 0.9, col: '#a8d0a0', seed: sdd + 6, p, j: 0.1, al: 0.8 }); // its little screen
    }
    Pen.shape(Pen.oval(j[2] + 0.5, j[3] + 1.6, 2.5, 2.7, 7, sdd + 1, 0.12), { w: 1.8, seed: sdd + 2, p, fill: COL.skin });
    if (a.coat) natSleeve(a, sx0, sy0, j, sdd, p); // the lab coat's sleeve, too long
    return j;
  };
  const pk = P.pk,
    hB = arm(-5.4, -63 + pk * 0.3, P.hBx, P.hBy + UP, sd + 70);
  a.hP = a.hP || {};
  a.hP.B = here(hB[2] + 0.5, hB[3] + 2);
  if (a.pack !== false) natPack(a, -6.2, -64.5 + pk, sd, p); // the pack: small, high and tight, well below her head
  // the shirt and the vest over it: narrow shoulders, a round back, the vest a bit short
  const body = [-7.3, -65.8, 6.4, -66.2, 8.4, -58, 8, -47, 8.8, -40, -9, -40, -8.6, -47, -9.6, -58];
  Pen.shape(body, { w: 2.5, seed: sd + 4, p, j: 0.35, fill: COL.dark });
  const vest = [-7.2, -64.4, -1.6, -64.8, 1.6, -56.5, 4.6, -65, 8.1, -58, 7.8, -47, 8.6, -41.4, -8.8, -41.4, -8.4, -47, -9.3, -58];
  Pen.shape(vest, { w: 1.9, seed: sd + 5, p, j: 0.35, fill: COL.dark });
  Pen.hatch(vest, { gap: 2, w: 1.3, col: NC, seed: sd + 6, p, slant: 0.15, al: 0.9 });
  Pen.hatch(vest, { gap: 5.6, w: 0.8, col: COL.chalk, seed: sd + 7, p, slant: 1.1, al: 0.3 });
  Pen.hatch(vest, { gap: 5.6, w: 0.8, col: COL.chalk, seed: sd + 8, p, slant: -1.1, al: 0.3 }); // the diamonds
  Pen.line([-8.6, -43.6, 8.4, -43.8], { w: 1.4, seed: sd + 9, p, j: 0.25, al: 0.85 }); // the ribbed band
  for (let i = 0; i < 7; i++) Pen.line([-7.4 + i * 2.6, -43.2, -6.3 + i * 2.6, -41.6], { w: 0.9, seed: sd + 140 + i, p, j: 0.1, al: 0.6 });
  // in the vee: the shirt, buttoned to the top, and its collar points
  Pen.line([1.5, -64.2, 1.7, -58], { w: 1, seed: sd + 10, p, j: 0.15, al: 0.7 });
  Pen.dot(1.5, -62, 0.8, COL.chalk, p);
  Pen.dot(1.6, -59.6, 0.8, COL.chalk, p);
  for (const [pts, s2] of [
    [[-3.2, -66.2, 1.3, -64.6, -1.4, -61.6], 11],
    [[1.8, -64.6, 6, -66.4, 4.4, -61.4], 12]
  ]) {
    Pen.shape(pts, { w: 1.4, seed: sd + s2, p, j: 0.2, fill: COL.dark });
    Pen.hatch(pts, { gap: 1.4, w: 0.9, col: COL.chalk, seed: sd + s2 + 20, p, slant: 0.4, al: 0.85 });
  }
  // the front strap of the pack, over her shoulder and under her arm
  if (a.pack !== false)
    Pen.shape(tube([3.4, -66.2 + pk * 0.4, 7.4, -60, 8.5, -52, 7.8, -46], [2.4, 2.6, 2.6, 2.2]), {
      w: 1.3,
      seed: sd + 13,
      p,
      j: 0.2,
      fill: COL.dark
    });
  if (a.coat) natCoat(a, sd, p, mv); // the lab coat, over it all
  // her neck: short, under her chin, her head straight up over her shoulders like the other girls'
  Pen.shape(tube([1.2, -64, 1.6, -69.5], [5.2, 5]), { w: 1.9, seed: sd + 14, p, j: 0.25, fill: COL.skin });
  c.translate(2, -66);
  c.rotate(P.ht);
  c.translate(-2, 66);
  const hx = 1.5 + a.lookX * 0.9,
    hy = -82,
    tilt = -0.02 + (mv ? Math.sin(a.ph) * 0.025 : 0) + a.lookY * 0.05;
  {
    c.save();
    c.translate(hx + 1, hy);
    a.headM = streetM();
    c.restore();
  }
  c.save();
  c.translate(hx, hy);
  c.rotate(tilt);
  c.scale(0.82, 0.82); // the same head as cleo's, on the same body
  const hp = Math.min(1, p * 1.6),
    tone = (pts, s2, slant, g) => {
      Pen.fill(pts, COL.dark, hp);
      Pen.hatch(pts, { gap: g || 2.6, w: 1.3, col: NAT_HAIR, seed: sd + s2, p, slant, al: 0.85 });
      Pen.line(pts, { close: true, w: 2.3, seed: sd + s2 + 1, p, j: 0.35 });
    };
  // the plaits: from behind her ears they hang straight down past her neck to her shoulders, and swing a beat after her head
  const plait = (bx, by, len, key, s2, lean) => {
    const q = trail(a, key, bx + lean, by + len, 0, 3, 170, 0.18, 6, 6),
      ex = q.x,
      ey = q.y,
      dx = ex - bx,
      dy = ey - by,
      dl = Math.hypot(dx, dy) || 1,
      ux = dx / dl,
      uy = dy / dl,
      nx = -uy,
      ny = ux,
      bt = 0.8, // where the bobble is
      mx = bx + dx * bt,
      my = by + dy * bt;
    tone([bx + nx * 4.2, by + ny * 4.2, mx + nx * 2.6, my + ny * 2.6, mx - nx * 2.6, my - ny * 2.6, bx - nx * 4.2, by - ny * 4.2], s2, 0.3, 2.2);
    for (let i = 1; i < 5; i++) {
      const t = (i / 5) * bt,
        px = bx + dx * t,
        py = by + dy * t,
        w = lerp(3.6, 2.3, t);
      Pen.line([px + nx * w, py + ny * w, px + ux * 1.6, py + uy * 1.6, px - nx * w, py - ny * w], {
        w: 1,
        seed: sd + s2 + 5 + i,
        p,
        j: 0.2,
        al: 0.8
      });
    } // the crossings of the braid
    // the soft end past the bobble
    for (const k of [-1, 0, 1])
      Pen.line([mx, my, mx + ux * 3 + nx * k * 1.6, my + uy * 3 + ny * k * 1.6, ex + nx * k * 2, ey + ny * k * 2], {
        w: 1.2,
        col: NAT_HAIR,
        seed: sd + s2 + 12 + k,
        p,
        j: 0.3
      });
    Pen.line([mx + nx * 2, my + ny * 2, ex + nx * 1.8, ey + ny * 1.8, ex - nx * 1.8, ey - ny * 1.8, mx - nx * 2, my - ny * 2], {
      w: 1.1,
      seed: sd + s2 + 16,
      p,
      j: 0.3,
      al: 0.8
    });
    Pen.shape(Pen.oval(mx, my, 2.7, 2.5, 8, sd + s2 + 9, 0.15), { w: 1.5, seed: sd + s2 + 9, p, fill: NC }); // a pink bobble
  };
  plait(-15.5, 3, 24, 'plA', 30, -4); // the far one, behind
  tone([-2, -19, -11, -17, -17.5, -10, -19, 0, -17.5, 8, -13, 10, -9, 1, -5, -9], 34, 0.2);
  const head = [
    0, -17, 8, -15.6, 14, -10.8, 17.4, -3.5, 18, 3.5, 17, 9.5, 14.4, 14, 9.6, 17, 5, 18.4, 0, 18, -6.5, 15.8, -12.5, 12, -16.6, 6.4, -18.2, -0.5, -17,
    -8, -12.6, -13.8, -6.8, -16.6
  ];
  Pen.shape(head, { w: 3, seed: sd + 13, p, fill: COL.skin });
  // on top: a centre parting, combed down both sides and back behind her ears to the plaits
  tone(
    [
      -12, 8, -17, 1, -18.4, -7, -14, -14.6, -6, -19.2, 4, -20.2, 11.5, -17.6, 16.2, -12.2, 17.8, -5.6, 15.6, -6.2, 12.4, -10, 8.4, -11.8, 5.6, -13.4,
      3.2, -11.6, -1.5, -11, -6.5, -8, -9.8, -2.5, -10.6, 4
    ],
    14,
    0.55
  );
  Pen.line([5.2, -19.8, 4.6, -13.4], { w: 1.2, col: COL.dark, seed: sd + 16, p, j: 0.1 }); // the parting
  Pen.line([3, -17.4, -4, -15, -9.4, -9.6], { w: 0.9, col: COL.chalk, seed: sd + 19, p, j: 0.3, al: 0.4 }); // combed
  Pen.line([7.6, -17.6, 12.6, -14, 15.4, -8.6], { w: 0.9, col: COL.chalk, seed: sd + 17, p, j: 0.3, al: 0.35 });
  plait(-12.4, 8, 22, 'plB', 40, -1.5); // the near one, down behind her jaw onto her shoulder
  // a few hairs that got away
  Pen.line([-4, -19.2, -5.4, -22.2, -3.6, -23.8], { w: 1, seed: sd + 20, p, j: 0.3, al: 0.8 });
  Pen.line([9, -18.4, 10.8, -21.4, 12.8, -21], { w: 1, seed: sd + 21, p, j: 0.3, al: 0.75 });
  Pen.line(Pen.arc(-8.6, 3.6, 2.3, 3.2, -1.7, 1.5, 6), { w: 1.5, seed: sd + 18, p, j: 0.2, al: 0.75 }); // her ear
  if (a.hairPencil) {
    // the pencil, stuck through her hair, forgotten
    Pen.line([-15, -12, 1, -22], { w: 2.4, col: COL.gold, seed: sd + 140, p, j: 0.1 });
    Pen.line([1, -22, 3.4, -23.4], { w: 1.4, col: COL.dark, seed: sd + 141, p, j: 0.1 });
  } else {
    // a pencil behind her ear
    Pen.line([-15.6, -1, -6.2, -3.6], { w: 2.4, col: COL.gold, seed: sd + 142, p, j: 0.1 });
    Pen.line([-6.2, -3.6, -4.4, -4.1], { w: 1.3, seed: sd + 143, p, j: 0.1, al: 0.9 }); // its point
    Pen.line([-15.6, -1, -17.2, -0.6], { w: 2.2, col: '#e8a0a0', seed: sd + 144, p, j: 0.1, al: 0.9 }); // the rubber
  }
  // her face: the other girls' eyes, with the shine, behind round glasses; easy brows; a mouth at rest; freckles
  const rest = a.face === 'flat' || !a.face,
    ly = F[0] === 'h' ? 'h' : F[0] >= 1 ? 1 : rest ? 0 : a.face === 'squint' ? 0.56 : Math.min(0.45, F[0] * 0.6),
    bt = F[1] == null ? null : rest ? -0.08 : F[1] * 0.8,
    wd = a.face === 'wide' || a.face === 'panic' ? 1.12 : 1,
    sly = a.face === 'sly', // the eyes slid right round into the corner, the head not turned yet
    EO = { pupil: sly ? 0.5 : 0.64, reach: sly ? 1.05 : 0.8, shine: 1, browW: 0.95, browT: 1.7, browY: -2.4 },
    gy = a.specY || 0, // the glasses slide down her nose, and get pushed back up
    E1 = [2, 4.6],
    E2 = [12.2, 4.8];
  drawEye(a, E1[0], E1[1], 4.1 * wd, ly, bt, Object.assign({ sd: 1 }, EO));
  drawEye(a, E2[0], E2[1], 3.8 * wd, ly, bt == null ? null : -bt, Object.assign({ sd: 5 }, EO));
  for (const [x, y] of [
    [5.4, 11.2],
    [7, 12],
    [4.2, 12.4],
    [14.4, 11.4],
    [15.8, 10.6]
  ])
    Pen.dot(x, y, 0.6, '#d8b48e', p * 0.8); // freckles
  const teeth = y0 => {
    for (const [x, s2] of [
      [8.9, 23],
      [10.5, 24]
    ])
      Pen.shape([x - 0.75, y0, x + 0.75, y0 - 0.1, x + 0.7, y0 + 1.7, x - 0.7, y0 + 1.8], { w: 0.9, seed: sd + s2, p, j: 0.1, fill: COL.chalk });
  };
  if (rest || F[2] === 'flat') {
    drawMouth(a, 9.6, 12.8, 2.8, rest ? 'easy' : 'flat');
    if (talking(a)) teeth(12.6); // her two front teeth: only when she talks
  } else {
    drawMouth(a, 9.6, 12.8, 3, F[2]);
    if (talking(a) || /^(smile|big|o|yell)$/.test(F[2])) teeth(F[2] === 'smile' ? 11.6 : 12.6); // or smiles, or gapes
  }
  // the glasses: round, a single sure line each, level, inside her face. a bridge, an arm back to her ear, a glint
  {
    const lens = (x, y, r, s2) => Pen.line(Pen.oval(x, y, r, r * 0.96, 12, sd + s2, 0.05), { close: true, w: 2, seed: sd + s2, p, j: 0.2 });
    lens(E1[0] - 0.1, E1[1] + 0.2 + gy, 5.4, 200);
    lens(E2[0] + 0.1, E2[1] + 0.2 + gy, 5, 201);
    Pen.line([7.2, 3.8 + gy, 7.6, 3.2 + gy, 7.9, 3.8 + gy], { w: 1.6, seed: sd + 202, p, j: 0.15 }); // the bridge
    Pen.line([-3.4, 4 + gy, -6, 3.4 + gy, -8.4, 3 + gy], { w: 1.5, seed: sd + 203, p, j: 0.2 }); // the arm, to her ear
    Pen.line([14.4, 1.6 + gy, 15.6, 0.6 + gy], { w: 1.2, seed: sd + 204, p, j: 0.1, al: 0.8 }); // the glint
    const gk = a.glint != null ? clamp(1 - (RT - a.glint) / 0.45, 0, 1) : 0;
    if (gk > 0) {
      // pushed up: a flash off the lens
      const r = 2 + gk * 4,
        gx = 15,
        gyy = 1.4 + gy;
      Pen.line([gx - r, gyy, gx + r, gyy], { w: 1.4, seed: sd + 206, p, j: 0.05, al: gk });
      Pen.line([gx, gyy - r, gx, gyy + r], { w: 1.4, seed: sd + 207, p, j: 0.05, al: gk });
      Pen.line([gx - r * 0.5, gyy - r * 0.5, gx + r * 0.5, gyy + r * 0.5], { w: 1, seed: sd + 208, p, j: 0.05, al: gk * 0.7 });
    }
  }
  if (a.gog) natGoggles(a, sd, p); // goggles, over her glasses or up on her forehead
  const hM = c.getTransform(); // her head, for the finger on her glasses
  c.restore();
  // the front arm, over everything
  const hF = arm(6.3, -63 + pk * 0.3, lerp(P.hFx, 17, push), lerp(P.hFy + UP, -78, push), sd + 80, true); // (push: up to her glasses, standing about)
  a.hP.F = here(hF[2] + 0.5, hF[3] + 2);
  // a hand torch, an ordinary one, in her front hand: pointed ahead of her and a little down. a.torch.held: in her hand, on or not.
  // the beam is drawn by render (torchBeam) from the end of it (a.torchM)
  if (a.torch && (a.torch.held || a.torch.on > 0)) {
    const on = clamp(a.torch.on, 0, 1);
    c.save();
    c.translate(hF[2] + 0.5, hF[3] + 1.5);
    c.rotate((a.torch.ang == null ? 0.32 : a.torch.ang) + (mv ? Math.sin(a.ph * 2) * 0.04 : Math.sin(RT * 1.7) * 0.02));
    Pen.shape([-3.5, -2.6, 8.5, -3, 8.5, 3, -3.5, 2.6], { w: 1.7, seed: sd + 180, p, j: 0.3, fill: COL.dark });
    Pen.line([0, -2.8, 0.4, 2.8], { w: 1.1, col: COL.nat, seed: sd + 181, p, j: 0.2, al: 0.7 }); // a pink band of tape round it
    Pen.shape([8.5, -4.2, 11.6, -4.4, 11.6, 4.4, 8.5, 4.2], { w: 1.7, seed: sd + 182, p, j: 0.3, fill: on > 0.5 ? '#f6e2b6' : COL.dark });
    Pen.shape(Pen.oval(0.8, 0.4, 2.6, 2.8, 7, sd + 183, 0.12), { w: 1.6, seed: sd + 184, p, fill: COL.skin }); // her fist round it
    a.torchM = on > 0 ? streetM() : null;
    c.restore();
  } else a.torchM = null;
  if (a.specs || push > 0.6) {
    // one finger up from her hand, pushing the glasses up by the bridge
    const bodyM = c.getTransform(),
      h = hM.inverse().transformPoint(bodyM.transformPoint(new DOMPoint(hF[2] + 0.5, hF[3] + 1)));
    c.save();
    c.setTransform(hM);
    Pen.line([h.x, h.y, (h.x + 7.7) / 2 + 0.8, (h.y + 3.2 + (a.specY || 0)) / 2, 7.7, 3.2 + (a.specY || 0)], { w: 2.6, seed: sd + 209, p, j: 0.15 });
    c.restore();
  }
  if (a.coil) {
    // the extension lead in her hands: loops of cable, more of them as she winds it, the plug hanging off
    const k = clamp(a.coil, 0, 1),
      cx = (hF[2] + hB[2]) / 2 + 2,
      cy = (hF[3] + hB[3]) / 2 + 4;
    for (let i = 0; i < 1 + Math.round(k * 3); i++)
      Pen.line(Pen.oval(cx + i * 0.8 - 1, cy + i * 0.6, 7 - i * 0.5, 4.6 - i * 0.3, 11, sd + 90 + i, 0.12), {
        close: true,
        w: 2.1,
        seed: sd + 90 + i,
        p,
        j: 0.4
      });
    const q = trail(a, 'plug', cx + 6, cy + 12, 0, 3, 120, 0.15, 6, 8);
    Pen.line([cx + 5, cy + 3, q.x, q.y], { w: 1.6, seed: sd + 96, p, j: 0.3 });
    Pen.line([q.x - 2, q.y, q.x + 2, q.y, q.x + 2, q.y + 3.5, q.x - 2, q.y + 3.5], { close: true, w: 1.3, seed: sd + 97, p, j: 0.2 });
  }
  if (a.chalk) Pen.line([hF[2] + 1, hF[3] + 3, hF[2] + 4, hF[3] + 6], { w: 2.4, col: COL.chalk, seed: sd + 98, p, j: 0.1 }); // a stub of chalk
  if (a.book) notebook(a, hF, hB); // her notebook, in the front hand, her pencil in the other
  if (a.sheet) natSheet(a, hF, hB, sd, p); // a big sheet of sums, in both hands
  if (a.coatHeld) natCoatHeld(a, hF, hB, sd, p); // the lab coat, held up by its shoulders
  if (a.bisc) {
    // a packet of biscuits, torn open at one end, in her back hand
    c.save();
    c.translate(hB[2] + 1, hB[3] + 2);
    c.rotate(-0.4);
    const pk = [-4, -9, 5, -9, 5.5, 6, -4.5, 6];
    Pen.shape(pk, { w: 1.4, seed: sd + 150, p, j: 0.3, fill: COL.dark });
    Pen.line([-4, -4, 5, -4], { w: 1.1, col: COL.gold, seed: sd + 151, p, j: 0.2, al: 0.8 });
    for (let i = 0; i < 3; i++) Pen.line(Pen.arc(0.5, -9.5 - i * 1.6, 4, 1.4, Math.PI, TAU, 5), { w: 1, seed: sd + 152 + i, p, j: 0.2, al: 0.8 }); // their edges
    c.restore();
  }
  if (a.bite) Pen.shape(Pen.oval(hF[2] + 2, hF[3] - 1, 3.2, 3, 7, sd + 160, 0.12), { w: 1.2, seed: sd + 161, p, fill: '#3a2f24', fal: p }); // a biscuit
  if (a.ballN) tennisBall(hF[2] + 2, hF[3] - 3, 4.4, a.ballN.old, 0, p, sd + 170); // the ball, in her hand
  if (a.qm != null) {
    // a chalk "?" over her head while she squints into the dark. it pops in, wobbles, and goes
    const t = RT - a.qm,
      k = clamp(t / 0.12, 0, 1),
      al = k * clamp((a.qmEnd != null ? a.qmEnd - RT : 1) / 0.25, 0, 1);
    if (al > 0.01) {
      c.save();
      c.translate(hx + 4, -108 - k * 4 + Math.sin(RT * 5) * 1.2);
      c.rotate(Math.sin(RT * 3.3) * 0.12);
      const qs = a.qmS || 1; // a.qmS: bigger, when she has seen something (the girls caught in the open)
      c.scale(a.f * (0.6 + 0.4 * k + Math.max(0, 0.15 - t) * 2) * qs, (0.6 + 0.4 * k) * qs);
      Hand.write(c, '?', 0, 0, 30, null, { align: 'center', al, seed: 41 });
      c.restore();
    }
  }
  if (a.tellT != null) {
    // the tell, before she looks back: three quivering chalk strokes off the back of her head (a.tellT: when it started, a.tellD how long)
    const t = RT - a.tellT,
      al = clamp(t / 0.08, 0, 1) * clamp(((a.tellD || 0.9) + 0.1 - t) / 0.15, 0, 1);
    if (al > 0.01) {
      const s = -(a.f || 1),
        q = Math.sin(RT * 38) * 0.9;
      for (let i = 0; i < 3; i++) {
        const an = -0.95 + i * 0.6,
          r0 = 24,
          r1 = 36 + (i === 1 ? 6 : 0) + Math.min(1, t * 6) * 3;
        Pen.line([hx + s * Math.cos(an) * r0 + q, -80 + Math.sin(an) * r0, hx + s * Math.cos(an) * r1 + q, -80 + Math.sin(an) * r1], {
          w: 2.4,
          seed: sd + 180 + i,
          p,
          al,
          col: COL.chalk,
          j: 0.3
        });
      }
    }
  }
  c.restore();
}

const DRAW = { cleo: drawCleo, jess: drawJess, dad: drawDad, toby: drawToby, nat: drawNat };
function drawActor(a) {
  if (a.born && a.p > 0) DRAW[a.id](a);
}
// the middle of somebody's head on the street, from the last time they were drawn
function headAt(a) {
  if (!a.headM) return { x: a.x, y: a.y - 85 };
  const q = a.headM.transformPoint(new DOMPoint(0, 0));
  return { x: q.x, y: q.y };
}
