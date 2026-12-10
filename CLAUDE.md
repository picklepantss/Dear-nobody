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
- Both girls are about 13 (my suggestion; the owner had not picked an age and did not object).
- Their friction: Cleo wants it done right, Jess wants it done now.
- **Mr. Pickett** (`dad`, red). Jess's dad. Lives in the garage, mostly. Warm, a bit silly.
- **Natalie** (dusty pink). In their class for two years; Jess had not noticed her. Awkward at school; at her machine quick, bossy and at home. See her look below.

## Where things stand

The game is one story, the owner's own: "The night with Natalie". Two friends see a girl from their class climb out of her window at night, follow her to an old observatory, watch her at her machine, get caught, are let in, and step through it into the same place long ago. Nothing else is in the game. Everything from earlier directions (the ice cream truck, the dog and the shoe, the soda, Toby, Mrs. Klein and the tree house, Wendell, the wagon, the missing things and the notebook, the quiet house, Northfield and Monday, the power cut and the stars, rain) is OUT. Do not reuse, mention or offer any of it. `HISTORY.md` is the old copy of these notes; do not read it unless the owner asks about the past.

- **Part one plays from the title to its card, about 6.5 minutes, ROUGH (plain poses, written lines, no voices after the first three lines).** The owner's words on my additions to their outline: "Why does she have that wagon ? And head flash ? Do the story as it's told", "Make the story as it is". Do not add things to their outline unasked.
- **The street half.** The owner, after playing the outline version: "The whole thing feels wrong and leftover from the old story start fresh and make it actually make sense and the hiding feels correct this one is weird"; then, of the rebuilt one: "it doesn't feel like a real game yet the game flow and mechanics etc it's just walking". So it is now a small stealth game, and the old rule "nobody fails" is withdrawn. The opening (`opening`, `winBeat`): Cleo and Jess already sitting on the kerb outside Jess's, Mr. Pickett at his bike as scenery; "what are we doing." / "i don't know."; "skrrk.", Natalie climbs out of the window NEXT DOOR (x 1580); "who's that.", they duck behind the bins; "natalie. she's in our class." / "since when." / "two years." / "come on." / "we are not following her." / "jess."; control at about 25 s. The following (`sneakBeat`; every number in `STL` and in GUIDE.md): tiptoe by default, hurry (Shift, the stick pushed right over, a tap far ahead) is fast and noisy; hiding is only ever the player's act (tap a cover, Space, or down) and any move brings them out, nothing tucks them in automatically; nine cover pieces at the kerb (`HIDES`); Natalie's suspicion is a chalk "?" over her head that fills with pink hatching from the dot up and shakes near full; it rises fast while she looks and they are not hidden, with noise (hurrying near her, leaves, gravel, two cans, all drawn and written), and when too close; her looks come from noise, suspicion, the car and the clock, after a tell (stops dead, shoulders up, eyes slide), with a fake-out now and then; the middle has a security light (lit while she looks = seen from any distance; go round behind the bush on the grass) and the end a car whose headlights sweep the pavement once; more than 460 behind for long, "we're losing her." and then she is gone; failing ("WHO'S THERE." and she runs, or lost) is "(she got away.)", a chalk wipe and back to the last of four checkpoints, about 3.5 s, no lives, no score. Tested with scripted players: a careful one reaches the trees with no fails; holding right fails at the first look, about 7 s after control, every time; a clumsy one fails about once and still gets through. The owner found the first version "so hard to sneak behind her", so it was eased: a longer tell (1.4 s), she notices more slowly, suspicion drains faster, no penalty just for being close, rare fake-outs. If it is still hard, ease again rather than explain. Weak: the opening is still all watching; her climb is small on a phone; the follow camera is zoomed out (0.58) so the noisy patches are small; behind the van the girls vanish entirely; the car and the light are each used once; nobody who can hear has heard the new sounds; real touch never checked.
- **The observatory half** (`woodsBeat`, `peekBeat`/`natWork`, `caughtBeat`, `insideBeat`, `ringBeat`, `thenBeat`): the wood, her hand torch ahead; the observatory (`OB` in `src/world.js`); through the window (hold to look) she pulls on a lab coat and goggles, eats a biscuit, argues with a beige computer ("i said SEVEN.", "bonk.", "thank you."), does a victory wiggle, puts a tennis ball on the plinth of a doorway-sized ring, presses a red button, the ball goes and drops out grey and split ("DID you SEE that."); "TCHOO.", "are you two seriously spying on me?", "you can't tell anyone.", "nice... observatory.", "do you want to see?"; inside, "don't touch anything." / "that's anything." and three promises; a video camera on a tripod and a small telly showing the same hilltop long ago; "that's outside. it's just not now."; "fzzt.", the ring opens wide, "can we go in?" / "no." / "...two minutes."; Jess first, the player walks Cleo in, Natalie last; the other side, "whoa.", the ring shrinks shut ("pt."), "(part one.)". Weak: the window view is small on a phone with the girls' heads over the bottom of the glass; the cutaway figures are small; the other side is faint; going through the ring is a lean, a flare and a fade.
- **Natalie's look.** Her history, as a lesson: the first Natalie was a small kid in dungarees with a giant pack whom the owner took for a boy; a "nerdy girl" redraw became a caricature ("She doesn't look like a normal person"); a calmer redraw still was the old figure underneath ("the nerd girl is built off the prior character and still had residue from it"). She was then drawn from an empty function on Cleo's frame, with nothing carried over. Now: an ordinary 13-year-old, Cleo's height and build, drawn in the same language as Cleo and Jess; round glasses of a normal size inside the face, eyes with the shine, a nearly level resting mouth, teeth only when she talks or smiles, a few freckles; dark auburn hair with a short straight fringe and two plaits in front of her shoulders with pink bobbles; a dusty pink cardigan a size too big with the sleeves pushed up over a shirt buttoned to the top; a grey-blue pleated skirt, dark tights, clunky lace-up shoes; a tan satchel across her body with a ruler in it (`natPack` is the satchel; Cleo has the backpack). Walking, one hand holds the strap; standing, her weight shifts and she pushes her glasses up. The lab coat goes over the cardigan. Her nerdiness is in clothes and manner, never in distorting body or face. Weak: the satchel reads a bit like a basket when small; plaits faint on a phone; in a few raised-arm poses the sleeve crosses her face; the plinth and red-button hand contacts were not checked close up.
- **Part two is not started**: the other side, about thirty years back (about 1970), where per the owner's outline the girl they follow is Natalie's mother as a teenager; home at dawn. Write it from the outline, not from anything built before.
- The chalk joystick (bottom left on touch screens; up and down walk Cleo in depth) is the owner's choice and stays.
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

- **Camera.** The default view is wide (scale 1), because the owner wants the sky and the whole scene in frame. Close shots make faces richer but hide the world: "we will use both appropriately", decided moment by moment later. On the street the camera fits the kerb (`KVIEW`), then Cleo and Natalie while following.
- **Era.** The owner, later and overriding the 80s/90s below: "our game is set early 2000s or late 1990s vibes so we can adjust the time accordingly". So the present is about 1999 to 2001 (a beige computer, a chunky video camera, no smartphones), and the past the machine opens onto is NOT the outline's 1999 but about thirty years earlier, around 1970; nobody has said a year in the game yet. Before that: the game is set in an 80s/90s childhood (the owner's choice, made while dressing Jess). No phones, ever; Cleo would check a wristwatch; cars and props should be of that time.
- **The film reference.** The owner's words for the mood: "80s 90s Spielberg kids movies like how goonies, are you afraid of the dark, etc looked. Same vibe". A wardrobe pass followed (my choices; the owner has not reacted yet): Cleo has high-waisted jeans with a turned-up cuff, scrunched white socks, white sneakers, a ribbed sweatshirt-hoodie, a digital watch and an 80s day pack; Jess has a ripped knee; Mr. Pickett has a sandy moustache (in white chalk it made him a grandfather), a tucked-in work shirt with rolled sleeves, a belt and dad jeans. The owner then asked "Does Cleo look too tidy?"; I said a little, and with their "sure" added a few loose hairs that move, hoodie sleeves a bit too long (only her fingers show; the watch now shows only in the `watch` pose) and one sock slipped down (too small to read on a phone). Rips and dirt stay with Jess. Built and switched off because they read as clutter at phone size: Walkman headphones round Jess's neck (the player's reels looked like a face), a plaster on her forearm (read as a watch), a torch hanging from Cleo's pack (read as keys). My view, told to the owner: most of that film look is light (torch beams, haze, backlight), which is the world's job, not the clothes'.
- **Look.** Dark chalkboard at night, lines only, warm light as the only colour. People are outlined in white chalk like everything else, near black inside (`COL.dark`, `#151517`), with their colours as chalk strokes inside the clothes and hair. Three experiments were tried and all reverted at the owner's word, so do not bring them back unasked: outlines in each thing's own colour, a soft grey inside (faded), and dim colours inside (warm skin, denim, colour under the strokes: "it looks bad").
- **The dad stays at the bike.** Since the kerb start he has no lines: he works at his bike in the garage, as scenery.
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

- The owner has not yet said whether the eased sneaking is right, or whether Natalie's redraw is. They doubt part one can be a good game; my answer was that the play is on the other side, with choices that leave marks on the street at dawn rather than a branching plot. Waiting for their outline of part two.
- Never checked by anyone but the owner: sound, real touch, frame rate on a real phone. The voices sound older than thirteen.

## How the code is laid out

Plain JavaScript, one canvas, no build step, no libraries. Classic script tags sharing one global scope. `GUIDE.md` says what lives in which file and how depth, poses and the story conductor work. Read it before changing code.

The code is formatted with Prettier (`.prettierrc`). After editing, run `npx prettier@3 --write "src/*.js"`. Find things with `grep -n` and read only the lines you need: `src/cast.js` and `src/world.js` are over a thousand lines each.

## Run and test

```sh
python3 -m http.server 8811     # from the repo root; voice clips need a server
```

- `?speed=3` plays fast. `?manual` stops the clock: `adv(seconds)` steps it.
- `skipTo('window' | 'follow' | 'quiet' | 'trees' | 'obs' | 'caught' | 'inside' | 'ring')` in the console jumps to a moment of what plays now.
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
