# Dear Nobody: code guide

Cleo is `cleo` in the code (`G.cleo`, `drawCleo`, `COL.green`). Jess is `jess` (`G.jess`, `COL.blue`). Jess's dad, Mr. Pickett, is `dad` (`G.dad`, `COL.dad`, red).

What plays is the opening: three written lines, Cleo out of her front door (number 4), and her walk along the street to Jess's (number 10), with a few things on the way, to a card. Nothing else is in the code.

One canvas, plain JavaScript, no build step, no libraries, no image files. The scripts are classic `<script>` tags sharing one global scope, loaded in this order by `index.html`.

| file | what lives there | open it to change... |
|---|---|---|
| `data/vo4-durations.js` | `VO_DUR`: how long every voice clip in `vo4/` is | regenerate with `tools/voice-gen.py` when a line changes |
| `src/chalk.js` | colours (`COL`), the paper, the pen (`Pen.line`, `shape`, `hatch`, `fill`, `glow`), handwriting (`Hand`) | how chalk, pencil and paper look |
| `src/sound.js` | small synth sounds (`Snd.sfx`), the guitar loop (`Music`), voice clips (`VOICE`, `voPlay`) | sounds, music, voice |
| `src/cast.js` | the three people: poses (`RIG`, `POSES`), how they move, faces (`FACES`), how each is drawn (`drawCleo`, `drawJess`, `drawDad`) | a pose, a face, a character's look |
| `src/world.js` | where things are (`X`, `Z`, `NEXT`, `GROOF`), the night sky, the pavement, yards, houses with porches (Cleo's front door opens: `G.door4`), Jess's house, the garage (flat roof, a ladder) and the bike, and the walk's things: the dog (`DOG`, `drawDog`), the cat on its wall (`WALL`, `drawCat`), the sprinkler (`SPR`, `sprAt`, `spray`), the car (`CAR`, `drawCar`), the ball on Jess's lawn | the street, or a prop |
| `src/story.js` | every line (`T`, `TC`, `FX`), the conductor, the opening (`opening`, `outTheDoor`), the walk (`walkBeat`, `WT`, `walkMove`), what the dog, cat, sprinkler and car do each frame (`stepThings`), and the arrival (`arrive`) | the story, the lines, the timing |
| `src/main.js` | the frame loop, camera, taps and keys, drawing a frame, the chalk marks by things (`drawMarks`), the opening lines (`drawNarr`), the hint and the closing wipe (`drawWipe`), the title page, `skipTo` | controls, layout, screens |

`cast-sheet.html` draws everyone in a few poses (a page for looking, not part of the game).

## How the pieces work

- **Units.** The street is drawn in units: Cleo is about 100 tall, feet at y 0, up is negative. `K` turns units into screen pixels; `KB` is the base, the camera's `G.zoom` multiplies it.
- **Depth.** Everything also has a depth `z` (`DEPTH`, `proj`, `dS` in `cast.js`): 0 is the pavement Cleo walks on, about 230 is the house walls (`Z.house`), a little below 0 is the kerb and the lamps (`Z.kerb`, `Z.lamp`). A thing at depth z is drawn on its own flat plane, scaled by `dS(z)` and lifted toward the horizon `DEPTH.HZ`, so further back is smaller, higher, thinner-lined and a little fainter (`Pen.fade`). The middle of the screen (`camC`) is where everything converges, so back planes slide by slower than the pavement: parallax, for free.
  - `proj(x, y, z)` puts a point from any plane onto the pavement's plane; `P3`, `L3`, `F3` (world.js) draw lines and fills through it, for things that run back into the page.
  - `item(x0, x1, draw, dur, name, z, flat)`: a street thing on plane `z`. `flat` ones lie on the ground across depths (lawns, paths) and are drawn first.
  - `render` (main.js) draws back to front: sky, far hills, flat things, then items and people sorted by `z`. `planeT(z)` sets the plane; `Pen.base` follows it. `Pen.world` is always the pavement's plane.
  - People have `a.z` too. `glide(a, x, dur, ease, y, z)` moves them in depth; `a.pj` is where their feet are on the pavement's plane, `ax(a)` its x, and `headAt(a)` is always on the pavement's plane, so speech and taps find people wherever they stand.
  - Looking at things: `a.gaze` can be `{ who: someone }`, `{ x, y, z }`, `spot(a, dx, dy)`, or plain `{ x, y }` on the pavement's plane. `noise` and `say(..., { at: [x, y, z] })` take a z the same way.
  - The player walks Cleo along the pavement: a tap on the ground gives an x and a depth (`groundAt`), and `walkMove` walks her straight there at `WALK` (45); a finger held down keeps her going (`PRESS`). The arrow keys change `v.x` and `v.z` directly. She stays on the pavement (`WZ`) and between the end of her own house and Jess's drive (`WX`).
  - `a.zs` draws someone at another depth than they stand at (Cleo on her porch, after it; Jess on the roof, after the garage). `a.clip` draws them only through a doorway (Cleo inside her house).
- **Poses, not drawings.** A body is a few numbers (`RIG`). `pose(a, 'name', { k, z })` sets where they're going and a spring per number takes them there, so they overshoot and settle. `nudge(a, {...})` changes a few numbers and keeps the rest. Heads are slower than hands (`QUICK`).
- **Squash and hops.** `jump(a, v)` is a real hop with gravity; landing squashes (`kick`).
- **Things that trail.** `trail(a, key, ...)` is a spring in screen space for hair, drawstrings and a shoe held by the heel. `rope(...)` is a dangling lace. Both lag behind when someone moves; both read the wind through `windX()` (`G.wind` is 0 in play).
- **Walking.** `stepActor` measures how fast each person really covers the ground (`a.gvx`, `a.gvz`); `walkRate` turns that into `a.gs`, the direction (`a.dcx`, `a.dcz`) and `a.rate`, how fast the walk phase `a.ph` runs. Depth steps are shorter and quicker (`ZSTEP`). A foot moves forward only while it's lifted, and a foot further back is drawn higher and smaller (`footZ`). Cleo and the dad use the sine stride (`strideFor`, `legs`). Jess has her own gait (`jessGait`, `gaitFoot`): heel-and-toe, hips lowest at full stride, hands out of her pockets and swinging when she walks (`JESS_SWING`). Tiptoeing (`a.sneak`) lifts the knee high and points the toe (`SNEAK`). On a diagonal Cleo is slowed (`DIAG`).
- **Jess's frame.** `JL`, `JT`, `JW`, `JHD` (cast.js) are all about 1: a little taller than Cleo, the same age. `jy` maps the pose heights onto her frame.
- **Never still.** Everyone breathes, blinks and shifts weight. `autoGaze` (main.js) makes people look at whoever is talking. Mr. Pickett's work loop (`dadWork`) has its own rhythm.
- **Beats.** A beat is a generator in `story.js`. It `yield`s whenever it waits: `yield say(G.jess, 'key')`, `yield secs(1)`, `yield until(() => ...)`, `yield held(s)` (a pause that waits for a spoken line). One beat runs at a time (`run`). `side(gen)` runs something alongside; `act(a, gen)` gives one person their own loop.
- **Every wait ends.** A line without a recorded clip is written out at reading speed. A clip that never reports its end is stopped by a timer (`voPlay`).
- **Voice.** Speech is keyed by `voKey('who:words')`; `T` lines (written, no speaker) by `voKey(words)`. Nothing is recorded at the moment (`VO_DUR` is empty): every line is written. Each speaker has a channel in `VO_CH`. Cleo's mum (`MUM`) is never seen: her line is written at the front door (`say(..., { at })`).
- **Camera.** `DZ()` is the default scale, times the screen's base scale `KB`: 1 on a wide screen; on a tall phone a little closer, so Cleo is about a quarter of the screen tall. The camera pans on a soft spring (`stepCam`) toward Cleo with room ahead (`G.lead`); the spring follows where its target is going, so walking she keeps that room. `G.view` steers it: `null` follows her; `{ at, zin }` holds that x (zin: a little closer); `{ x0, x1, top, zin }` fits that part of the street. Scale changes use one slow ease, `ZOOM_T`. `G.up` (units) looks up: the street slides down the screen (`GY` moves off `GY0`).
- **The look.** Chalkboard, just after dark. The world is lines on the dark board: `PL` draws in `WL` chalk; shapes that hide what's behind them are filled with `COL.paper`. Shading is a few strokes (`shade`, `eaves`). People are white chalk outlines, near black inside (`COL.dark`; `COL.skin` and `COL.jean` are the same colour), with their colours as strokes.
- **Warm light** is the only warm colour: lit windows (`LIT`, `litWindow`), porch lights, the garage, the street lamps. Each throws a pool and registers it in `POOLS` (`poolAt`). Under a street lamp Cleo is lit too (`lampNear`).
- **Sky.** `drawSky`: stars, two faint constellations, a lopsided chalk moon (`drawMoon`), one or two clouds. `drawFar`: far hills and roofs with lit windows.
- **Drawn in as she comes.** Every street thing starts undrawn and draws itself in chalk as it comes into the picture (`it.r`, `stepWorld`).
- **Speech placement.** `drawSaid` keeps every spoken line off people and eases it to the nearest clear spot above its speaker. 
- **Layout.** On a tall phone the pavement is low on the screen (`GY`), the yards and houses above it.

## The opening, in order

1. **Title**, tap to start.
2. **Three lines** (`opening`, `G.narr`, drawn by `drawNarr`): "1999." / "cleo lived at number 4." / "jess lived at number 10.", written one under another at `NARR_RATE`, held, rubbed away. No voice.
3. **Out the door** (`outTheDoor`). The street draws itself in round number 4. The door opens on the hall light (`G.door4`); Cleo comes to it from inside, onto the porch; the door shuts behind her. Halfway down the path, from inside, "keys?" (her mum, `TC.keys`). She pats her pocket (`pat`), a small nod to nobody, on down to the pavement.
4. **The walk is yours** (`walkBeat`; state in `G.walk`, reset by `walkReset`). Hint once. Each thing in `WT` has `mark`, `hit` (a box on its own plane, a thumb across at least: `sBox`), `spot` (where she walks to) and `gen` (what she does). `thingAt` finds a tapped thing, `walkThing` walks her there, `doBit` plays it once. Enter or Space does the nearest (`walkAct`). Walking past, things do their own thing anyway (`stepThings`):
   - **The dog** at number 5 (`G.dog`, `stepDog`): asleep by its fence till she comes, then trots along level with her, a nose ahead, stops at the fence end, one "woof." as she goes on. Tapped (`dogBit`): she crouches and offers a hand through the fence; a sniff; it sits.
   - **The cat** at number 6 (`G.cat`, `stepCat`): sat at the end of its wall, walks the wall a few steps ahead of her, sits at the other end. Tapped (`catBit`): a stare; it looks away first; she walks on bouncier for a few seconds (`G.walk.bouncy`).
   - **The car**, once, when she passes `CAR_AT` (`carGo`, `stepCar`): an old saloon rolls by on the road in front, lights on, a radio going; she glances at it.
   - **The tv house** (`TVW`): a laugh track through the wall, louder as she nears. Tapped (`tvBit`): she watches the flicker; a big laugh; on.
   - **The sprinkler** at number 9 (`G.spr`, `stepSpr`): ticks across the lawn and out over the pavement, then whips back. Walk into where it lands (`sprAt`) and she flinches, hops, shakes a hand dry (`wetBit`). Tap it, or stand at its edge (`SPR_EDGE`) a moment, and she watches it go across and back, then nips through behind it (`sprBit`).
   Number 7 is empty, for sale. Lamps along the way; the one by the tv house comes on as she gets there (`lampOn`).
5. **The arrival** (`arrive`): at the end of Jess's drive (`ARRIVE`) the walk is taken. Mr. Pickett at the bike (`dadWork`), not looking up: "she's on the roof." Cleo looks up; the camera eases up (`G.up`) and a little in. Jess has been lying on the garage roof all along (`roof` pose, `a.tilt`, `jessRoof` keeps her knee and hand moving); she lifts the hanging hand in a lazy wave (`roofWave`) without sitting up. The wipe and "(more soon.)", which stays.

## Testing

`?manual` stops the clock: `adv(seconds)` steps and draws. `skipTo('walk')` is the walk just given to you, outside her house; `skipTo('arrive')` is a few steps short of Jess's drive. `walkInfo()` returns the state as numbers (done things, where Cleo, Jess, the dog, the cat, the sprinkler's water and the car are, each thing's place on the screen, Cleo's height in pixels), for test scripts.

`?speed=3` plays fast.
