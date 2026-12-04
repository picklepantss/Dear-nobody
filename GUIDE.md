# Dear Nobody: code guide

The girl is Cleo. In the code she is `vi` (`G.vi`, `drawVi`) from an older name; her colour is `COL.pink`, which is sage green. Jess is `jess` (`COL.blue`). Jess's dad, Mr. Pickett, is `dad` (`COL.dad`, red).

One canvas, plain JavaScript, no build step, no libraries, no image files. The scripts are classic `<script>` tags sharing one global scope, loaded in this order by `index.html`.

| file | what lives there | open it to change... |
|---|---|---|
| `data/voice-durations.js` | `VO_DUR`: how long every recorded clip is | add a line when you add a clip |
| `src/chalk.js` | colours (`COL`), the paper, the pen (`Pen.line`, `shape`, `hatch`, `fill`, `tone`, `glow`), handwriting (`Hand`) | how chalk, pencil and paper look |
| `src/sound.js` | small synth sounds (`Snd.sfx`), the guitar loop, voice clips | sounds, music, voice |
| `src/cast.js` | the three people: poses (`RIG`, `POSES`), how they move, faces (`FACES`), how each is drawn | a pose, a face, a character's look |
| `src/world.js` | where things are (`X`, `Z`, `HOUSE`), the dusk sky and clouds, the pavement, yards, houses with porches, Jess's house and windows, the garage and the bike, the mailbox | the street, or a prop |
| `src/story.js` | every line (`T`, `TC`, `FX`) and each beat of the evening in order | the story, the lines, the timing |
| `src/doodle.js` | your gold line and what a drawing becomes (worn, rain, creature), and rubbing it out | anything you draw |
| `src/main.js` | the frame loop, camera (`VIEW`), touch and keys, drawing a frame, title and end pages | controls, layout, screens |

## How the pieces work

- **Units.** The street is drawn in units: Cleo is about 100 tall, feet at y 0, up is negative. `K` turns units into screen pixels; `KB` is the base, the camera's `G.zoom` multiplies it.
- **Depth.** Everything also has a depth `z` (`DEPTH`, `proj`, `dS` in `cast.js`): 0 is the pavement Cleo walks on, about 230 is the house walls (`Z.house`), a little below 0 is the kerb and the lamps (`Z.kerb`, `Z.lamp`). A thing at depth z is drawn on its own flat plane, scaled by `dS(z)` (230 is about .57) and lifted toward the horizon `DEPTH.HZ`, so further back is smaller, higher, thinner-lined and a little fainter (`Pen.fade`: lines, glows and tones fade with depth, `Pen.fill` doesn't, so a far wall is still solid). The middle of the screen (`camC`) is where everything converges, so back planes slide by slower than the pavement: parallax, for free.
  - `proj(x, y, z)` puts a point from any plane onto the pavement's plane (where the screen maps 1:1); `P3`, `L3`, `F3` (world.js) draw lines and fills through it, for things that run back into the page: side walls, porches, paths, driveways, grass.
  - `item(x0, x1, draw, dur, name, z, flat)`: a street thing on plane `z`. `flat` ones lie on the ground across depths (lawns, paths) and are drawn first, on the pavement's plane, with `proj`.
  - `render` (main.js) draws back to front: sky, far hills, flat things, then items and people sorted by `z`. `planeT(z)` sets the plane; `Pen.base` follows it, so hair and laces trail on their owner's plane. `Pen.world` is always the pavement's plane.
  - People have `a.z` too. `glide(a, x, dur, ease, y, z)` moves them in depth (Jess down the path, Mr. Pickett down the drive); `walkTo` in story.js walks them. `a.pj` is where their feet are on the pavement's plane (kept by `update`), `ax(a)` its x, and `headAt(a)` is always on the pavement's plane, so speech lines, taps, hats and rain find people wherever they stand.
  - Looking at things: `a.gaze` can be `{ who: someone }`, `{ x, y, z }` (a place on some plane, like a window: `z: Z.house`), `spot(a, dx, dy)` (somewhere on their own plane), or plain `{ x, y }` on the pavement's plane. Noises (`noise`) and `say(..., { at: [x, y, z] })` take a z the same way.
- **Poses, not drawings.** A body is a few numbers (`RIG`: lean, head tilt, crouch, where the hands and feet are). `pose(a, 'name', { k, z })` sets where they're going and a spring per number takes them there, so they overshoot and settle. `k` is stiffness (bigger is snappier), `z` damping (smaller is bouncier). `nudge(a, {...})` changes a few numbers and keeps the rest. Heads are slower than hands (`QUICK`), so a move leads with the hands.
- **Squash and hops.** `jump(a, v)` is a real hop with gravity; landing squashes (`kick`). `glide(a, x, dur, ease)` moves someone along the street with an ease from `EASE`.
- **Things that trail.** `trail(a, key, ...)` is a spring in screen space for hair, drawstrings, the rag and a shoe held by the heel. `rope(...)` is a dangling lace that drags on the ground. Both remember where they were, so they lag behind when someone moves.
- **Never still.** Everyone breathes, blinks and shifts weight. `autoGaze` (main.js) makes people look at whoever is talking. Mr. Pickett's work loop (`dadWork`) has its own rhythm: tighten, tighten, pause, wipe his brow.
- **Beats.** A beat is a generator in `story.js`. It runs top to bottom and `yield`s whenever it waits: `yield narr(T.job)` (Cleo writes a line), `yield say(G.jess, 'here')` (out loud, over their head), `yield secs(1)`, `yield until(() => ...)`. One beat runs at a time. `side(gen)` runs something alongside; `act(a, gen)` gives one person their own loop.
- **Triggers.** `mkTriggers` says where each beat starts. A trigger's `stop` is where Cleo stops by herself until the beat lets go (`G.stopX = null`).
- **Every wait ends.** A line without a recorded clip is written out at reading speed. A clip that never reports its end is stopped by a timer (`voPlay`). Nothing waits on sound.
- **Voice.** Cleo's lines are keyed by `voKey(words)`, everyone else's by `voKey('who:words')`. None of the evening's lines are recorded yet.
- **Camera.** `G.view` is `null` (follow Cleo), `VIEW.garage`, `VIEW.house`, `VIEW.bye` or `VIEW.byeDad`: a part of the pavement's plane (and how much above it) to fit on screen. Views only zoom out to fit, unless they set `zin` (how far they may lean in): the bye cuts across to the dad for his line with `byeDad`. On a phone the house view makes sure the bedroom window is in shot.
- **Tone.** `Pen.tone(pts, col, al, kind, seed)` colours a surface in by hand: real tapered strokes filled with the same chalk grain as every line (`ribbon`, `strokeRun`), at uneven pressure, broken up, overshooting or stopping short, with a second pass here and there. `TONE` holds the kinds: `diag` (walls), `hatch` (roofs), `flat` (clouds, porch fronts), and on four-cornered patches of ground `persp` (paths, the drive: strokes run back along the perspective), `rub` (pavement, porch floors: sideways bands) and `grass` (bands and clumps of upward flicks, more and bigger near you). Strokes are seeded from the surface, never boil, and each surface is drawn once onto its own canvas (`toneBitmap`, kept in `TONES`, least recently used dropped first). When the camera moves a surface only slides or shears, so `fitAffine` lays the same picture down bent to fit; it's drawn again only when its size or shape really changes. Walls are a dark `fill` plus a tone in the house's own colour (`house(..., { tone, beds, doorCol })`); `lawn` is one `grass` tone with a chalk front edge; `bed` is a bush with a few flowers. Lit windows are `LIT` and throw a pool on the ground below them, as do porch lights.
- **Sky.** `drawSky`: the whole sky is twilight, grey-violet high to peach and ember low behind the roofs (`SKY` stops, `skyCol`). It's rubbed once into an offscreen canvas (`skyCanvas`: a light first pass, then rows of long sideways chalk strokes, each a little off level and the colour of where it is; they wrap, so the canvas tiles across the screen unstretched), then a low sun glow, three slow flat-bottomed clouds lit warm underneath, and a few stars only at the very top. `drawFar`: hills and far roofs; the ground runs forward from them to the pavement.
- **Layout.** On a tall phone the pavement is low on the screen (`GY`), the yards and houses above it, and Cleo's writing sits on the dark road under the kerb. On a wide screen it sits top left.

## The evening, in order

1. `opening`: title, then the street at dusk. `strollLooks` has her look around as she walks.
2. `jobBeat`, `lampBeat` (the lamp turns on as she passes, `stepWorld`), `crackBeat` (she hops the crack, `stepStreet`; a pebble gets kicked), `houseBeat`.
3. `garageBeat`: Mr. Pickett, at the top of the drive, straightens up, waves the wrench, "CLEOPATRA!", and comes a few steps down the drive (`dadHello`). After, he walks back up to the bike.
4. `yellBeat`: from the pavement she yells up across the lawn. Jess pops up at the bedroom window, "i'm coming!", gone.
5. `runBeat`: Jess passes the landing and downstairs windows (`j.inside`, drawn inside `drawJessHouse`), thumps written where they happen (`noise`), then a quiet beat.
6. `doorBeat`: the door bursts open onto the porch; socks; the first sneaker on the porch; then she hops off the porch, down the steps and down the path toward us, growing as she comes, to the mailbox by the pavement; then the shoulder, on the pavement. The shoes are `j.shoes.B` / `j.shoes.F`: `st` is `'hand'` or `'foot'`, `on` how far on (0 to 1), `crush` the trodden heel.
7. `byeBeat`: bye to the dad, who answers without looking and drops the wrench. Then you walk them off; `jessHeel` has her stop to fix her heel. `ending` writes "anyway. that's jess." and "(to be continued.)", then the end page asks "again?".

## Your line (doodle.js)

- **Where a touch starts decides it** (`down` in `main.js`). One of your drawings: you're handling it. On the ground strip or below (world y > -20): it walks her, a tap on a person pokes them. Above that is air: a tap still walks her, a drag draws.
- **On release** `penEnd` decides what it was by where it is. Shorter than 25 units, it fades. On somebody's head (`headAt`), they wear it: it's kept in their head space (`a.headM`) and moves with them. High in the sky (y < -240, above the house walls) over somebody, it rains. On somebody further back the head is smaller, so the hit area is too; on two heads, the nearest wins. Anything else wakes up as a creature and follows her; she names it (`DOODLE.names`). At most three; a fourth makes the oldest go.
- **Shrink to fit** (`FIT`): creatures 46 across at most, hats 44, rain 130 wide.
- **Rubbing out**: scrub back and forth over one of yours. A named creature gets a goodbye line.
- Her lines about it are in `DOODLE`, written only when the page is quiet (`hush`).

## Testing

`?manual` stops the clock: `adv(seconds)` steps and draws, `skipTo('house' | 'yell' | 'run' | 'door' | 'bye')` jumps to a moment. `?speed=3` plays fast. `cast-sheet.html` shows everyone in a few poses.
