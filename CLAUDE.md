# Working on this game

A small hand-drawn browser game: two friends, Cleo and Jess, one night on the street they grew up on. Chalk on a dark board. The working title "dear nobody" is still on the title page; the owner hasn't picked a name.

## The direction

One plotless night, hanging out. The girls are about seventeen (still drawn at about 13 until the redraw). Both feelings at once, never either/or: the older side (they can go further and stay out late, a last-summer undertone, anything rougher only at the edges) and the childhood side (the kerb, the lawn, the dad, silly games, quiet moments).

What makes it enjoyable: people you want to hang around with (plenty of plain, funny talk), a place that answers when you poke it, and a say in the talk. A plotless night still needs places to drift between, people to run into, one loose thread, and an ending (home).

The feeling comes from scenes and atmosphere, never from characters saying it. Ordinary things, given time, no magic. Humour keeps it from going sentimental; quiet moments stay quiet. Hand-made is the soul: nothing smooth or computer-looking. Animation is alive everywhere: pose to pose, anticipation, overshoot, nobody frozen.

**OUT, never reuse, mention or offer:** Natalie and her whole story (window, sneaking, wood, observatory, time machine), and everything from older directions. `HISTORY.md` is old notes; read it only if the owner asks about the past.

## Where things stand

- **The kerb** (`opening`, `kerbBeat`, `KT` in `src/story.js`) is the only scene, ROUGH. "what are we doing." / "i don't know.", then control. Seven things in any order: the ball (choice), Mr. Pickett (two rounds), the bins (choice), the lamp's moth ("it's gary."), the dark house next door, Jess walking the kerb edge, the sky (they lie on the grass). Choices in `G.pick`. All seven done: "come on." / "where." / "somewhere.", they walk off, card "(more soon.)". About three minutes.
- **Controls:** tap/click to walk, tap a thing to do it; arrows/WASD and Enter/Space. Gold chalk marks on things with something new. Choices are two handwritten options. No joystick.
- **Next:** the owner's verdict on the kerb, then redraw the girls at seventeen keeping their faces, then lay out the night.
- **Weak:** everyone small on a phone when Jess is far; the throw, catch and bin straightening are tiny; lying on the grass looks like tipped-over standing figures; Jess walks through Cleo once; marks are faint.
- Nobody but the owner has checked sound, real touch or phone frame rate.

## The people

- **Cleo** (lead, sage green). Slightly shorter than Jess. Curious and careful: watches first, makes a plan, wants it done properly. Brown shoulder-length hair in uneven locks, green clip, green hoodie with sleeves a bit long, backpack on both shoulders. Big eyes with shine (`CLEO_EYE` r 4.5, pupil 0.66) and a nearly level resting mouth (`'easy'`), freckles, blush only when set, off-centre idle with a fidget. Do not shrink or dull her eyes: the sparkle is her life; white all round a small pupil reads as fear; a constant smile read as smug. Make her ordinary through hair, stance and movement.
- **Jess** (blue). Laid back, outgoing, tomboyish, overconfident; hears half the plan and goes. Attitude reference: Chloe from Life is Strange. White ringer tee, blue plaid flannel tied round her waist, baggy jeans over small old sneakers (`SHOE`), ripped knee. Dusty blonde choppy jaw-length hair drawn as separate locks (never one filled shape: reads as a bowl). Stands upright, feet under hips, hands in pockets (`slouch`); no backward lean. No headwear, ever (cap and beanie both rejected).
- Their friction: Cleo wants it done right, Jess wants it done now.
- **Mr. Pickett** (`dad`, red). Jess's dad, lives in the garage at his bike, never leaves it. Warm, a bit silly. Sandy moustache, work shirt, dad jeans.

## Look

- Dark chalkboard at night, lines only, warm light the only colour. People outlined in white chalk, near black inside (`COL.dark`), their colours as chalk strokes. Colour outlines, grey fills and dim colour fills were all tried and rejected.
- Era about 1999 to 2001. No phones. Props and cars of that time.
- Mood reference: 80s/90s Spielberg kids' films. Most of that is light (torches, haze, backlight): the world's job, not the clothes'.
- Camera: wide by default (the owner wants the sky); close only when a moment needs it.
- The owner has loved: the depth (houses set back behind lawns and paths, parallax), night with warm windows and lamps, richer faces when close but not at the cost of the sky.

## Rules learned the hard way

- Tone by hand-hatching only; speckle fills look computer-made.
- Two people close merge into one white blob: keep air between heads.
- Anyone walking the street must be at the right depth first; check by playing through, not only `skipTo`.
- Travel is many small steps, feet in the direction of travel at a stride matching speed (`strideFor`). Never pop or park someone and correct later.
- A big pose needs a wind-up. Props are chalk lines too.
- Dialogue: lines never overlap; vary pauses (0.3 s comebacks, 0.6 to 0.8 s looks, over 1 s stubborn silence).
- Writing: plain talk between friends, gags as things you see. No setup-comeback ping-pong, no quirky lines to the audience, nothing that tries to impress. The owner's ideas come in rough words: shape them, don't replace them.
- The gold-ink drawing mechanic was removed on purpose.

## Cut first

The owner: "you have a tendency of inertia or griping on existing things even if it's better to cut it out and freshen things out". So:

- What is built has no claim. When a design changes, build from the new thing down.
- When the owner says something is wrong, replace it; don't patch it twice.
- Delete what is dropped, code and notes, in the same commit. No switches for old versions; git has it.
- Before building, list what is being cut.
- Keep these notes to the game as it is now, and short.

## Working with the owner

- They play on a phone, aren't technical, type fast (read past typos). "sure" / "ok" means go.
- Decide for them: they asked me to direct. Build, put it live, say plainly what to look at. One strong recommendation at a time, small finishable steps.
- Be honest; never flatter or agree just to agree.
- Save tokens: delegate big builds to Opus subagents, but do small changes directly. Scale testing to the change (one play-through for small things). Test an idea with one small scene before building it out.
- Report: what changed, what to look for, what couldn't be checked (sound, real touch, phone frame rate).

## Code, test, ship

- Plain JavaScript, one canvas, classic script tags, no build. `GUIDE.md` says what lives where; read it before changing code. Find things with `grep -n`; read only the lines needed.
- After editing: `npx prettier@3 --write "src/*.js"`.
- Run: `python3 -m http.server 8811` from the repo root. `?manual` stops the clock (`adv(s)` steps it); `?speed=3` plays fast. `skipTo('kerb')`, `kerbInfo()`.
- Check with Playwright at 390x844 and 1280x720 and look at the frames.
- Voices: clips in `vo4/<key>.mp3` (key hashes the line, `voKey` in `src/sound.js`), lengths in `data/vo4-durations.js`, generated by `tools/voice-gen.py` via OpenRouter (Cleo = Achernar, Jess = Leda, Mr. Pickett = Umbriel). Check voiced timing at real speed. Delete clips for lines that no longer exist.
- Ship: GitHub Pages from `main`; standing permission to merge. Before every merge bump the `?v=` stamp on every script tag in `index.html`.
