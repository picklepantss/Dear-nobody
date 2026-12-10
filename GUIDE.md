# Dear Nobody: code guide

Cleo is `cleo` in the code (`G.cleo`, `drawCleo`, `COL.green`). Jess is `jess` (`G.jess`, `COL.blue`). Jess's dad, Mr. Pickett, is `dad` (`G.dad`, `COL.dad`, red).

What plays is one scene: the kerb outside Jess's, seven small things to do in any order, and then the two of them wander off up the street to a card. Nothing else is in the code.

One canvas, plain JavaScript, no build step, no libraries, no image files. The scripts are classic `<script>` tags sharing one global scope, loaded in this order by `index.html`.

| file | what lives there | open it to change... |
|---|---|---|
| `data/vo4-durations.js` | `VO_DUR`: how long every voice clip in `vo4/` is | regenerate with `tools/voice-gen.py` when a line changes |
| `src/chalk.js` | colours (`COL`), the paper, the pen (`Pen.line`, `shape`, `hatch`, `fill`, `glow`), handwriting (`Hand`) | how chalk, pencil and paper look |
| `src/sound.js` | small synth sounds (`Snd.sfx`), the guitar loop (`Music`), voice clips (`VOICE`, `voPlay`) | sounds, music, voice |
| `src/cast.js` | the three people: poses (`RIG`, `POSES`), how they move, faces (`FACES`), how each is drawn (`drawCleo`, `drawJess`, `drawDad`) | a pose, a face, a character's look |
| `src/world.js` | where things are (`X`, `Z`, `NEXT` for the house next door, `BINS`), the night sky, the pavement, yards, houses with porches, Jess's house and windows, the garage and the bike, the kerb's things (`kerbBall`, `kerbBins`, `moths` round the lamp `X.klamp`) | the street, or a prop |
| `src/story.js` | every line (`T`, `TC`, `FX`), the conductor, and the kerb: its seven things (`KT`), the walk by taps and keys, and how it ends | the story, the lines, the timing |
| `src/main.js` | the frame loop, camera, taps and keys, drawing a frame, the chalk marks by things (`drawMarks`), choices (`drawChoice`), the hint and the closing wipe (`drawWipe`), the title page, `skipTo` | controls, layout, screens |

`cast-sheet.html` draws everyone in a few poses (a page for looking, not part of the game).

## How the pieces work

- **Units.** The street is drawn in units: Cleo is about 100 tall, feet at y 0, up is negative. `K` turns units into screen pixels; `KB` is the base, the camera's `G.zoom` multiplies it.
- **Depth.** Everything also has a depth `z` (`DEPTH`, `proj`, `dS` in `cast.js`): 0 is the pavement Cleo walks on, about 230 is the house walls (`Z.house`), a little below 0 is the kerb and the lamps (`Z.kerb`, `Z.lamp`). A thing at depth z is drawn on its own flat plane, scaled by `dS(z)` and lifted toward the horizon `DEPTH.HZ`, so further back is smaller, higher, thinner-lined and a little fainter (`Pen.fade`). The middle of the screen (`camC`) is where everything converges, so back planes slide by slower than the pavement: parallax, for free.
  - `proj(x, y, z)` puts a point from any plane onto the pavement's plane; `P3`, `L3`, `F3` (world.js) draw lines and fills through it, for things that run back into the page.
  - `item(x0, x1, draw, dur, name, z, flat)`: a street thing on plane `z`. `flat` ones lie on the ground across depths (lawns, paths) and are drawn first.
  - `render` (main.js) draws back to front: sky, far hills, flat things, then items and people sorted by `z`. `planeT(z)` sets the plane; `Pen.base` follows it. `Pen.world` is always the pavement's plane.
  - People have `a.z` too. `glide(a, x, dur, ease, y, z)` moves them in depth; `a.pj` is where their feet are on the pavement's plane, `ax(a)` its x, and `headAt(a)` is always on the pavement's plane, so speech and taps find people wherever they stand.
  - Looking at things: `a.gaze` can be `{ who: someone }`, `{ x, y, z }`, `spot(a, dx, dy)`, or plain `{ x, y }` on the pavement's plane. `noise` and `say(..., { at: [x, y, z] })` take a z the same way.
  - The player walks Cleo in depth on the kerb: a tap on the ground gives an x and a depth (`groundAt`), `plan` finds a way round the hedges (`BARS`, `barAt`, `zMax` in main.js) along the pavement, and `kerbMove` walks it; the arrow keys change `v.x` and `v.z` directly, blocked the same way. Cleo stays between `KX` (830 and 1700).
- **Poses, not drawings.** A body is a few numbers (`RIG`). `pose(a, 'name', { k, z })` sets where they're going and a spring per number takes them there, so they overshoot and settle. `nudge(a, {...})` changes a few numbers and keeps the rest. Heads are slower than hands (`QUICK`).
- **Squash and hops.** `jump(a, v)` is a real hop with gravity; landing squashes (`kick`).
- **Things that trail.** `trail(a, key, ...)` is a spring in screen space for hair, drawstrings and a shoe held by the heel. `rope(...)` is a dangling lace. Both lag behind when someone moves; both read the wind through `windX()` (`G.wind` is 0 in play).
- **Walking.** `stepActor` measures how fast each person really covers the ground (`a.gvx`, `a.gvz`); `walkRate` turns that into `a.gs`, the direction (`a.dcx`, `a.dcz`) and `a.rate`, how fast the walk phase `a.ph` runs. Depth steps are shorter and quicker (`ZSTEP`). A foot moves forward only while it's lifted, and a foot further back is drawn higher and smaller (`footZ`). Cleo and the dad use the sine stride (`strideFor`, `legs`). Jess has her own gait (`jessGait`, `gaitFoot`): heel-and-toe, hips lowest at full stride, hands out of her pockets and swinging when she walks (`JESS_SWING`). Tiptoeing (`a.sneak`, Jess on the kerb edge) lifts the knee high and points the toe (`SNEAK`). On a diagonal Cleo is slowed (`DIAG`).
- **Jess's frame.** `JL`, `JT`, `JW`, `JHD` (cast.js) are all about 1: a little taller than Cleo, the same age. `jy` maps the pose heights onto her frame.
- **Never still.** Everyone breathes, blinks and shifts weight. `autoGaze` (main.js) makes people look at whoever is talking. Mr. Pickett's work loop (`dadWork`) has its own rhythm.
- **Beats.** A beat is a generator in `story.js`. It `yield`s whenever it waits: `yield say(G.jess, 'key')`, `yield secs(1)`, `yield until(() => ...)`, `yield held(s)` (a pause that waits for a spoken line). One beat runs at a time (`run`). `side(gen)` runs something alongside; `act(a, gen)` gives one person their own loop.
- **Every wait ends.** A line without a recorded clip is written out at reading speed. A clip that never reports its end is stopped by a timer (`voPlay`).
- **Voice.** Speech is keyed by `voKey('who:words')`; `T` lines (written, no speaker) by `voKey(words)`. Only "i don't know." is recorded; the rest is written only. Each speaker has a channel in `VO_CH`.
- **Camera.** `DZ()` is the default scale (1), times the screen's base scale `KB`. The camera pans on a soft spring (`stepCam`) toward Cleo with a little room ahead (`G.lead`). `G.view` steers it: `null` follows her; a view with `at` holds that x; a view with `x0`/`x1`/`top` fits that part of the street (`KVIEW` for the opening). Scale changes use one slow ease, `ZOOM_T`. On the kerb `kerbCam` sets the view each frame: Cleo, Jess when she is within 300 or a bit wants her (`K.withJ`), anything a bit adds (`K.inc`), at least 320 wide, and `K.top` for more sky.
- **The look.** Chalkboard, just after dark. The world is lines on the dark board: `PL` draws in `WL` chalk; shapes that hide what's behind them are filled with `COL.paper`. Shading is a few strokes (`shade`, `eaves`). People are white chalk outlines, near black inside (`COL.dark`; `COL.skin` and `COL.jean` are the same colour), with their colours as strokes.
- **Warm light** is the only warm colour: lit windows (`LIT`, `litWindow`), porch lights, the garage, the street lamps. Each throws a pool and registers it in `POOLS` (`poolAt`). Under a street lamp Cleo is lit too (`lampNear`).
- **Sky.** `drawSky`: stars, two faint constellations, a lopsided chalk moon (`drawMoon`, its place on the screen in `G.moonS` for taps), one or two clouds, and the slow satellite when `G.sat2` is set. `drawFar`: far hills and roofs with lit windows.
- **Speech placement.** `drawSaid` keeps every spoken line off people and eases it to the nearest clear spot above its speaker. 
- **Layout.** On a tall phone the pavement is low on the screen (`GY`), the yards and houses above it.

## The kerb, in order

1. **The opening** (`opening`). Title, then Cleo and Jess already sitting on the kerb outside Jess's (`KERB`, `sitG`, view `KVIEW`); Mr. Pickett at his bike in the garage (`dadWork`). A shoelace, then "what are we doing." / "i don't know."
2. **The walk is yours** (`kerbBeat`; state in `G.kerb`, reset by `kerbReset`). The hint "(tap something)" or "(click something)" once. Each thing in `KT` has `mark` (where its chalk mark sits), `hit` (what a tap finds, a box on its own plane, made at least a thumb across by `sBox`), `spot` (where Cleo walks to and which way she faces) and `gen` (its bit). The sky has no box: the moon (within 44 px of `G.moonS`) or anywhere above the roofs (`onHouse` keeps the houses out). `thingAt` finds a thing under a tap, `kerbThing` walks her to its spot and `doBit` plays it once (`kLive`: the dad every time; his third and later rounds are a hum). Enter or Space does the nearest (`kerbAct`, distance along the street counting most). A tap past `KX`: "where are you going." once (`farOut`). Nothing for 20 s: "so." once.
3. **The seven** (`ballBit`, `dadBit`, `binsBit`, `lampBit`, `houseBit`, `kerbBit`, `skyBit`). Jess is fetched with `jessTo` and sent back with `jessHome`; she is never moved without walking. The ball is `G.ball` (held in a hand from `a.hW`, in flight, or rolling, `stepBall`, `lob`). Choices (`choose`) set `G.choice`, which main.js draws and picks; the answers go in `G.pick` (`ball`: 'throw' or 'back', `bins`: 'dad' or 'me'). The bins' squint is `G.binSk`. Lying on the grass is `lieDown`/`sitUp` (the whole figure turned with `a.tilt`).
4. **The end** (`kerbEnd`): once all seven are done, at the next quiet moment, 2 s, Jess comes onto the pavement a little along from Cleo, "come on." / "where." / "somewhere.", ambles off up the street; Cleo looks back down the street, waits for a gap of 140, follows; the wipe (`G.wipe` with `stay`) and "(more soon.)" (`T.more`), which stays.

## Testing

`?manual` stops the clock: `adv(seconds)` steps and draws. `skipTo('kerb')` is the kerb just as the walk is yours, nothing done. `kerbInfo()` returns the state as numbers (done things, an open choice and its rects on the screen, `G.pick`, where everyone is, each thing's place on the screen), for test scripts.

`?speed=3` plays fast.
