# Working on this game

A small hand-drawn browser game about two friends, Cleo and Jess, on their street at night. Chalk on a dark board. It was called Dear Nobody; the owner is renaming it (the repo and title still carry the old name until they choose one). The first build of Dear Nobody is gone from the tree; commit `36c5794` is the last one that has it.

## What it should feel like

- The owner's words: "those little moments I remember from childhood that feel so natural, innocent and nostalgic", "wonder or amazement at existence". That feeling comes from the **scenes and atmosphere**, never from characters saying it. Ordinary things, given time. No added magic.
- Humour and silly names keep it from going sentimental. Quiet moments stay quiet.
- Hand-made is the soul of it. Nothing may look smooth or computer-generated.
- Animation must be alive, expressive and polished everywhere: pose to pose, anticipation, overshoot. Nobody is ever frozen.

## The people

- **Cleo** (lead, sage green). Slightly shorter than Jess, the same age. Curious, and careful about it: she has to know things, watches first, makes a plan, wants it done properly. The brain. Not a tomboy, not a dreamer.
- **Jess** (blue). Laid back, outgoing, tomboyish, overconfident, and that gets her into trouble. Hears half the plan and goes. The nerve. The owner's reference is Chloe from Life is Strange, for the attitude only. The owner chose an 80s/90s feel for her over "indie": a white ringer tee, a blue plaid flannel shirt tied round her waist (its tail swings), baggy jeans and old canvas sneakers. No hat: a backwards blue ball cap was built, read as "Justin Bieber era" with a jacket, came back with the 90s outfit, and was then removed by the owner ("she looks better without it"); a beanie looked like a helmet. Don't offer headwear again. Tone is drawn as chalk strokes, never a flat fill (a flat grey tee and flat grey sneakers looked dull). She has dusty blonde hair (bright yellow hair with a blue cap and blue jacket felt "too coloured") in a choppy jaw-length cut drawn as separate overlapping locks (short at the nape, a long pointed piece in front of her ear, a fringe swept forward; the owner's reference was Chloe's haircut, and two attempts drawn as one filled shape were rejected because they read as a bowl), and stands relaxed with her hands in her pockets (`slouch` is her idle pose). Her stance was once a backward lean with both feet out in front, her sneakers were about three quarters of her head long, and her jeans were narrow; the owner said "no one stands up like this", the shoes were "comically big", and asked for baggier jeans. Now: feet under her hips, torso nearly upright, head a little forward; small sneakers (`SHOE` in `src/cast.js`); wide jeans whose hem sits over the shoe. Keep her poses from leaning back unless the moment calls for it.
- Both girls are to be about seventeen (the owner's choice; they are still drawn at about 13 until the redraw).
- Their friction: Cleo wants it done right, Jess wants it done now.
- **Mr. Pickett** (`dad`, red). Jess's dad. Lives in the garage, mostly. Warm, a bit silly.

## Where things stand

The game is one night of two friends hanging out, with no plot. Its first and only scene is the kerb outside Jess's. Direction: one night, hanging out; the girls are to be redrawn at about 17 (not done yet).

The direction, in the owner's words: "I feel like there is no way to make such a game enjoyable"; then "Should we just cut off Natalie story and just make it a chill night like dazed and confused vibe"; "we made them 16/17 /18 and I think this might be better"; and when I framed older as a trade against the childhood feeling, "But why must everything be rigid? Can't we have that vibe also?". So: one plotless night, the two of them about seventeen on the street they grew up on, with BOTH feelings: the older side (they can go further and stay out later, a last-summer undertone, anything rougher only at the edges) and the childhood side (the kerb, the lawn, the dad, silly games, quiet moments). Do not present these as either/or again. What I told them makes this kind of game enjoyable: people you want to hang around with (lots of plain funny talk), a place that answers when you poke it, and a say in the talk; and that a plotless night still needs places to drift between, people to run into, one loose thread and an ending (home). The kerb is the test of that. Next after their reaction: redraw the girls older keeping their faces, then lay out the night.

Everything from earlier directions is OUT: Natalie and her story (the window next door, following her, the sneaking and hiding, the wood, the observatory, her time machine and the other side), and before that the ice cream truck, the dog and the shoe, the soda, Toby, Mrs. Klein and the tree house, Wendell, the wagon, the missing things and the notebook, the quiet house as a story, Northfield and Monday, the power cut and the stars, rain. Do not reuse, mention or offer any of it. `HISTORY.md` is the old copy of these notes; do not read it unless the owner asks about the past.

- **The kerb** (`opening`, `kerbBeat`, `KT` in `src/story.js`), ROUGH: written lines, plain poses, only "i don't know." is voiced. Cleo and Jess sit on the kerb, Mr. Pickett at his bike in the garage. "what are we doing." / "i don't know."; control at about 7 s from the title tap, with the hint "(tap something)" or "(click something)" once. Seven things, any order, no time limit, each once (Mr. Pickett has two rounds, then just hums): the ball on the lawn (a choice: throw it to Jess, who bounces it off the garage door, "that better be a bird.", or put it back, "little to the left."); Mr. Pickett ("it's resting.", then "pass me the... no."); the bins (one squint, she straightens it; a choice: "your dad." or "me."); the lamp and its moths ("it's gary."); the dark house next door ("people with a car."); Jess walking the kerb edge like a beam ("eleven seconds."); the sky or the moon (they lie back on the grass, five quiet seconds, a slow satellite, "i'm hungry."). Choices are kept in `G.pick`. "so." once after 20 s of nothing; a tap far off: "where are you going." once. When all seven are done: a pause, "come on." / "where." / "somewhere.", Jess ambles off up the street, Cleo looks back once and follows, a slow chalk wipe to "(more soon.)", which stays. All seven take about three minutes. Weak: everyone is small on a phone in the wide shots; the throw and the catch are small; the straightened bin is hard to see; the two lying on the grass read as figures turned on their side; Jess walks through Cleo for a moment when she goes to the kerb edge; the walk-off is wide and small.
- **Controls.** Tap or click the ground to walk Cleo there (depth too, round the hedges), tap a thing to walk to it and do its bit; arrows or WASD walk, Enter or Space does the nearest thing. Small gold chalk marks sit by things with something new and fade once they are done. Choices are two handwritten options with chalk bullets (tap, 1/2, or up/down and Enter); the world waits, nobody freezes. There is no joystick.
- The game's name is undecided; the title page still says "dear nobody".

## Cut first (the owner's complaint about me, and the fix)

The owner: "you have a tendency of inertia or griping on existing things even if it's better to cut it out and freshen things out". True, and it cost many rounds: Natalie got Wendell's wagon and the tree house's drum; an opening about an ice cream truck sat in front of her story; the hiding was patched twice before it was rebuilt. So:

- What is already built has no claim. When the story or a design changes, build from the new thing down; anything old has to earn its place again.
- When the owner says something is wrong, weird or leftover, replace it. Do not patch it twice first.
- Delete what is dropped, code and notes both. No "kept, unreached", no switches for old versions. Git has it.
- Before building, list what is being cut. An empty list is a warning.
- If the owner says "fresh", throw it out without arguing.
- Keep these notes to the game as it is now. When something is dropped, remove it from here in the same commit.

## Decisions so far, and why

- **Camera.** The default view is wide (scale 1), because the owner wants the sky and the whole scene in frame. Close shots make faces richer but hide the world: "we will use both appropriately", decided moment by moment later. On the kerb the camera fits Cleo, Jess when she is near, and whatever a moment wants in the picture (`kerbCam`).
- **Era.** The owner, later and overriding the 80s/90s below: "our game is set early 2000s or late 1990s vibes so we can adjust the time accordingly". So the present is about 1999 to 2001 (no smartphones); nobody has said a year in the game yet. Before that: the game is set in an 80s/90s childhood (the owner's choice, made while dressing Jess). No phones, ever; Cleo would check a wristwatch; cars and props should be of that time.
- **The film reference.** The owner's words for the mood: "80s 90s Spielberg kids movies like how goonies, are you afraid of the dark, etc looked. Same vibe". A wardrobe pass followed (my choices; the owner has not reacted yet): Cleo has high-waisted jeans with a turned-up cuff, scrunched white socks, white sneakers, a ribbed sweatshirt-hoodie, a digital watch and an 80s day pack; Jess has a ripped knee; Mr. Pickett has a sandy moustache (in white chalk it made him a grandfather), a tucked-in work shirt with rolled sleeves, a belt and dad jeans. The owner then asked "Does Cleo look too tidy?"; I said a little, and with their "sure" added a few loose hairs that move, hoodie sleeves a bit too long (only her fingers show; the watch now shows only in the `watch` pose) and one sock slipped down (too small to read on a phone). Rips and dirt stay with Jess. Built and switched off because they read as clutter at phone size: Walkman headphones round Jess's neck (the player's reels looked like a face), a plaster on her forearm (read as a watch), a torch hanging from Cleo's pack (read as keys). My view, told to the owner: most of that film look is light (torch beams, haze, backlight), which is the world's job, not the clothes'.
- **Look.** Dark chalkboard at night, lines only, warm light as the only colour. People are outlined in white chalk like everything else, near black inside (`COL.dark`, `#151517`), with their colours as chalk strokes inside the clothes and hair. Three experiments were tried and all reverted at the owner's word, so do not bring them back unasked: outlines in each thing's own colour, a soft grey inside (faded), and dim colours inside (warm skin, denim, colour under the strokes: "it looks bad").
- **The dad stays at the bike.** He never leaves it, but he talks when Cleo comes over (two rounds, then he just hums).
- **Dialogue timing.** Lines must not step on each other, and pauses should vary: quick comebacks about 0.3 s, a look before a line 0.6 to 0.8 s, a stubborn silence over a second. A uniform gap sounds rushed.
- **Writing, what went wrong before.** Every exchange was setup and comeback, Cleo's handwriting was quirky one-liners to the audience, and the girls talked about nothing. Plain talk between friends, with the gags left as things you see, was received as "much better".
- **Writing.** The owner dislikes AI writing that tries to impress and has no human core. They like the current casual jokes. New story and moments come from them, in rough words; shape and tighten, don't replace.
- **Drawing.** The gold-ink drawing mechanic was removed on purpose. Don't bring it back.

## What the owner has loved (don't break these)

- The depth: houses set back behind lawns, paths and porches, with parallax. They said it "expanded my vision".
- Night, the dark board, warm windows and lamps.
- Richer faces when close, but not at the price of losing the sky.

## Lessons that each cost a round

- **Cleo's body.** She was a big head on a bell-shaped smock with stick legs, and read as about seven next to Jess. She was rebuilt on a taller frame: a smaller head, real sleeves with elbows, longer legs, a backpack worn on both shoulders (she is the prepared one), long brushed hair drawn as locks with one side tucked behind her ear, and a green clip in her fringe. Her face was kept.
- **Cleo's look.** A bun, grey hair and a forward head made her read as an old woman. She has brown hair worn down with side bangs, an upright head, light brows, the green hoodie. A lid line on every face made her look glum; it belongs only on heavy-lidded faces.
- **Cleo was a doll.** After the wardrobe pass the owner said "She looks too perfect, like we need ordinary child human". Clothes did not fix it; the drawing did: smaller eyes (`CLEO_EYE`, tried at about 72% with no shine), no always-on pink cheeks (blush only when `a.blush` is set), a few freckles (`CLEO_FRECKLES`), a flat resting mouth instead of an almost-smile (tried), a slight jaw, shoulder-length hair with uneven separate locks and a piece escaped from the clip, and an idle that puts her weight on one leg with a hand up at her backpack strap and a fidget every few seconds (`a.idK`; force it to 0 to undo). She is still the neat one: ordinary, not scruffy. The owner's reaction: "She looked better before ?? Maybe the expressiveness and eye sparkle matters". So the big eyes with their shine and the small resting smile were put back at once; the freckles, no permanent blush, jaw, uneven hair and off-centre idle were kept. Shown all three side by side, the owner then chose: "I think the new design is better but just add eye sparkle". I read that as the redraw (smaller eyes, flat mouth) with the shine added, and that is what is live (`CLEO_EYE` r 3.4, shine 1); if they meant the big-eyed version, set r 4.6 and the resting mouth to 'smile'. They liked it but said "her resting face looks traumatized or scared": a small pupil in a lot of white, high brows and a flat mouth. Fixed with a bigger pupil (0.7 of the eye), brows sitting lower and a small resting smile. Then: "Actually make her eyes bigger it looks better", so her eyes are big again (`CLEO_EYE` r 4.5, pupil 0.66, shine) with the calm brows and small smile. Where she ended up: the original big sparkling eyes and resting smile, plus freckles, no permanent blush, uneven shoulder-length hair and the off-centre idle. Do not shrink her eyes again. Last: the owner called her face "annoying / punch able for some reason"; my reading was the constant small smile under big bright eyes (smug, teacher's pet), so her resting mouth is now nearly level with the corners only just up (`'easy'` in `drawMouth`), and she smiles only when a face asks for it. Lessons: the sparkle in her eyes is where her life is; and on her, white showing all round a small pupil reads as fear. Make her ordinary through hair, stance and movement, never by shrinking or dulling the face.
- **Texture.** Speckle or stucco fills look computer-generated. If something needs tone, hatch it by hand, or leave it as line.
- **Two people close together** merge into one blob of white outline. Keep air between heads and use a straight arm for a lean.
- **Depth after a scripted move.** Jess once followed Cleo along the lawn because a beat left her at the mailbox's depth. Anyone who will walk the street must be brought to `z` 0 first, and `skipTo` shortcuts can hide this, so check by playing through from the beat before.
- **Covering ground.** Jess once crossed the whole front path in four big hops and then popped onto the pavement; the owner called it wrong at once. Travel is many small steps or hops that each move her only while she is in the air (`hop1` in `src/story.js`), on the path, down each step, and it ends where she will stand: never park someone on the lawn and correct it later.
- **Feet** must step in the direction of travel at a stride that matches speed (`strideFor`). Sliding or backward feet get noticed at once.
- **A big pose needs a wind-up.** The hero pose was weak until it had a crouch before it.
- **Props must be chalk too.** A smooth filled car looked wrong; it was redrawn in lines.
- **Voices.** A scene timed for silent text is too fast once spoken. Each speaker has their own audio channel (`VO_CH`). "i'm coming, i'm coming!" has indoor echo added on purpose. The listening model catches wrong words, not charm. A full re-record costs well under a dollar.
- **Ideas from the game's current state are not automatically good.** A character idea built on one improvised gag was rejected; a fresh one was accepted.

## How a piece of work goes

1. Say honestly what you think first, including if the idea is weak.
2. Build it. Look at the result yourself in still frames at phone and desktop size before saying anything.
3. Merge, then report in plain words: what changed, what to look for, what you could not check.
4. The owner plays it on a phone and reacts. Short replies like "sure" or "ok" mean go ahead. They type fast, so read past typos .

## Open threads

- The owner has not yet played the kerb scene. Their verdict on it decides whether the night gets built.
- Weak in the kerb scene: everyone is small on a phone when Jess is far from Cleo; the throw, the catch and the straightened bin are tiny; lying on the grass reads as two figures on their side; Jess passes through Cleo once on her way to the kerb edge; the tap marks are faint.
- Never checked by anyone but the owner: sound, real touch, frame rate on a real phone.

## How the code is laid out

Plain JavaScript, one canvas, no build step, no libraries. Classic script tags sharing one global scope. `GUIDE.md` says what lives in which file and how depth, poses and the story conductor work. Read it before changing code.

The code is formatted with Prettier (`.prettierrc`). After editing, run `npx prettier@3 --write "src/*.js"`. Find things with `grep -n` and read only the lines you need: `src/cast.js` and `src/world.js` are over a thousand lines each.

## Run and test

```sh
python3 -m http.server 8811     # from the repo root; voice clips need a server
```

- `?speed=3` plays fast. `?manual` stops the clock: `adv(seconds)` steps it.
- `skipTo('kerb')` in the console jumps to the kerb just as the walk is yours. `kerbInfo()` gives what is done, an open choice, and where everyone is.
- Check changes with Playwright screenshots at phone size (390x844) and desktop (1280x720), and look at the frames. Sound, touch and real-phone frame rate can't be checked this way: say so.
- With voices, check timing at real speed (not `?speed`): no line should start while another is playing unless it is meant to. `held(seconds, air)` in `src/story.js` is the pause that waits for a spoken line.

## Voices

Clips are in `vo4/<key>.mp3`, lengths in `data/vo4-durations.js`. The key is a hash of the line (`voKey` in `src/sound.js`): narration by its text, speech by `who:text`. Change a line's words and it needs a new clip.

`tools/voice-gen.py` (with `tools/lib.py`) holds every line, its voice and its acting direction, and generates takes through OpenRouter (`google/gemini-3.8-flash-tts`; Cleo = Achernar, Jess = Leda, Mr. Pickett = Umbriel). The owner picked Leda for Jess "for now" because Zephyr sounded too nerdy. To finish clips after generating, convert the best takes to 24 kHz mono mp3 in `vo4/`, update `data/vo4-durations.js`, and delete clips for lines that no longer exist. It has a second model listen to each take. Nobody who can hear has cast these voices except the owner, by playing.

## Shipping

- The site deploys from `main` (GitHub Pages). The owner has given standing permission to merge to `main` without asking: check the work, merge, then tell them what went live.
- Before every merge, bump the `?v=` stamp on every script tag in `index.html`. Phones keep old scripts otherwise.
- Tags cannot be pushed from a Claude cloud session. Milestones are listed here by commit: `36c5794` last commit with the old Dear Nobody build; `82ffb41` clean start for the new game.

## Working with the owner

- The owner asked that building work be delegated to Opus subagents where Opus can do it, to save tokens. Keep art direction, writing and the final look at frames in the main session.

- **Decide for them.** The owner: "you're a better writer and game director than me so what do you think we should do?" Decide, build, put it live, say plainly what to look at, take their reaction after they have played. Their story outline is theirs: follow it as told.
- Be honest, never flatter, never agree just to agree. Challenge their ideas when there is a reason.
- Do not treat what is already in the game as fixed. Much of it was improvised. Start from what would be best.
- One strong recommendation at a time, not a menu. Finishable steps: their time and energy are limited.
