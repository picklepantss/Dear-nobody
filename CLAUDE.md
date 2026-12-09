# Working on this game

A small hand-drawn browser game about two friends, Cleo and Jess, on their street at night. Chalk on a dark board. It was called Dear Nobody; the owner is renaming it (the repo and title still carry the old name until they choose one). The first build of Dear Nobody is gone from the tree; commit `36c5794` is the last one that has it.

## What it should feel like

- The owner's words: "those little moments I remember from childhood that feel so natural, innocent and nostalgic", "wonder or amazement at existence". That feeling comes from the **scenes and atmosphere**, never from characters saying it. Ordinary things, given time. No added magic.
- Humour and silly names keep it from going sentimental. Quiet moments stay quiet.
- Hand-made is the soul of it. Nothing may look smooth or computer-generated.
- Animation must be alive, expressive and polished everywhere: pose to pose, anticipation, overshoot. Nobody is ever frozen.

## The people

- **Cleo** (lead, sage green). Slightly shorter than Jess, the same age. Curious, and careful about it: she has to know things, watches first, makes a plan, wants it done properly. The brain. Not a tomboy, not a dreamer.
- **Jess** (blue). Laid back, outgoing, tomboyish, overconfident, and that gets her into trouble. Hears half the plan and goes. The nerve. The owner's reference is Chloe from Life is Strange, for the attitude only. The owner chose an 80s/90s feel for her over "indie": a white ringer tee, a blue plaid flannel shirt tied round her waist (its tail swings), baggy jeans and old canvas sneakers. No hat: a backwards blue ball cap was built, read as "Justin Bieber era" with a jacket, came back with the 90s outfit, and was then removed by the owner ("she looks better without it"); a beanie looked like a helmet. Don't offer headwear again (`jessCap` is still in `src/cast.js`, unused). Tone is drawn as chalk strokes, never a flat fill (a flat grey tee and flat grey sneakers looked dull). She has dusty blonde hair (bright yellow hair with a blue cap and blue jacket felt "too coloured") in a choppy jaw-length cut drawn as separate overlapping locks (short at the nape, a long pointed piece in front of her ear, a fringe swept forward; the owner's reference was Chloe's haircut, and two attempts drawn as one filled shape were rejected because they read as a bowl), and stands relaxed with her hands in her pockets (`slouch` is her idle pose). Her stance was once a backward lean with both feet out in front, her sneakers were about three quarters of her head long, and her jeans were narrow; the owner said "no one stands up like this", the shoes were "comically big", and asked for baggier jeans. Now: feet under her hips, torso nearly upright, head a little forward; small sneakers (`SHOE` in `src/cast.js`); wide jeans whose hem sits over the shoe. Keep her poses from leaning back unless the moment calls for it.
- Both girls are about 13 (my suggestion; the owner had not picked an age and did not object).
- Their friction: Cleo wants it done right, Jess wants it done now.
- **Mr. Pickett** (`dad`, red). Jess's dad. Lives in the garage, mostly. Warm, a bit silly.
- Other kids (Toby, next) show up for one thing and leave. The game stays about the two.

## Where things stand

- Built, in playing order (about 3 min 40 s). Scenes 1 and 3 are finished and voiced; 2 and 4 are ROUGH on purpose (plain poses, written lines, no voices) until the owner has played the whole evening:
  1. The opening: Cleo walks to Jess's in silence, "hi mr. pickett." / "hi, cleopatra. she said two minutes. an hour ago.", "JESS!", Jess hops down the steps and path fighting a shoe, Cleo hurries her for the ice cream truck, byes, "home by nine", the hair `ruffle`.
  2. ROUGH, the dog (`dogBeat`): a neighbour's dog pushes a ball under its fence; the player taps to make Jess throw (twice; she throws by herself after 4 s); the third time the dog brings it to Cleo, who picks it up with two fingers and throws badly; the dog follows along the fence and watches them go. Lines are my placeholders.
  3. The soda and Toby's scare ("wanna ding dong ditch toby?", "RAAAH!", "got you! i got you!").
  4. ROUGH, Mrs. Klein's tree house (`secretBeat` to `yardBeat`): Toby has a secret and runs ahead; "that's mrs. klein's house." / "she's got a tree house." / "she's our teacher." / "cool."; rain starts and builds; Toby tiptoes up the side path, Jess follows, the player walks Cleo up the steps into the yard (route walking, `G.route`); all three climb the ladder; a torch comes on and three heads show in the tree house window; then Mrs. Klein gets up from her marking, looks out, and her back-door lamp comes on (`kleinNotices`: MY proposal, one line to remove). "(to be continued.)". Lines are my placeholders.
- The "our story" beat (hero pose, car, flyer) was cut with the owner's agreement that it was "cheesy and try hardish"; the drawing code remains, unused.
- **Toby** (orange striped tee, about 9, gap tooth, leaf in his hair; voice Puck). His look and voice were my choices and Opus's; the owner has not reacted yet.
- People in windows (owner's idea, built, then removed by the owner: "I think it looks better without them"): `WINDOW_PEOPLE = 0` in `src/world.js` turns the five street ones off; the drawing code stays. Mrs. Klein at her marking is kept, because the tree house scene has her get up and look out (I told the owner; they have not said whether she goes too). Don't bring the others back unasked.
- Rain (owner's idea; they feared it was "overdoing it"): built as a preview only, shown with `?rain` in the address. Light drops, wet road with lamp and window reflections, water running to drains, a soft rain sound. One value, `G.S.rain` 0 to 1, drives all of it so the story can bring it in gradually. The story now brings it in at Mrs. Klein's (rough scene 4); the owner has not yet said yes to rain. Known mismatch: the sky stays clear with moon and stars.
- The owner's list of situations on the way to the park, in the order I proposed (owner has not confirmed the order): the walk with window people; a neighbour's dog with a fetch toy that tries to play with the girls; the soda and Toby's scare (built); with Toby they go to a tree house in the yard of Mrs. Klein, an old lady who teaches at their school, walking up the steps and through the yard; rain. My proposals, unconfirmed: the player throws the dog's toy; the rain starts on the way to the tree house; they are sneaking in and Mrs. Klein notices but only does something small and kind; Toby stays behind at the tree house.
- New situation from the owner (their words, not yet placed or built): "they remember that a kid in their school is having a birthday party or a party at their home and they decide to go then maybe we Will move around the porch and yard and could even go inside the house but I'm not sure yet". My suggestions to them, unanswered: they spot the party from up in the tree house (lights and music a few houses down); rough it as porch and yard only, with the inside seen through the door and windows, and go indoors only if the scene needs it.
- Controls: the owner asked whether to add a joystick drawn in chalk. My answer was no for now (it promises free roaming, sits on the picture, and is worse than tapping on paths); keep tap and hold, add a chalk mark under the thumb and a first-step hint later, and add a stick only for a scene where the player wanders with nothing to aim at. The owner then said "let's try the joystick thing", so a chalk stick is built as a try-out (`drawStick`, `stickAt` in `src/main.js`): a ring and a knob bottom left on touch screens, left and right only, feeding the same input as the arrow keys (so it also drives route walking); it fades while the story holds Cleo; tapping the scene still works. `?stick` shows it without a touch screen, `?nostick` hides it. The owner: "I think it's much better and we should add jumping and lowering yourself to the joystick". That was built, then replaced at the owner's word: "up and down makes her go up or down not jump or kneel ... and also take into account the proportion if she moves closer to the house". Now up and down on the stick (and the arrow keys, W/S) walk Cleo in depth (`z`), from just above the kerb to the foot of the porch steps; she gets smaller and higher as she goes back (the engine's depth does it), Jess follows her up the lawn (`G.jessZ`), fences, hedges and Toby's bush block her (`BARS`, `barAt`), Mrs. Klein's lot is pavement only (`zMax`), and when the story takes hold of her she walks back to the pavement first (`G.freeZ`). Rough: she can walk through porch posts, lamps, the mailbox and the dad's drive; tapping still only walks left and right.
- Lore: the owner asked for "the lores of the game"; my first draft is in `LORE.md` (the street's name, who lives in which house, what the kids believe, the girls' history, the rules of the world). It is all my invention and unconfirmed; treat nothing in it as decided until the owner says so. Before that they asked for my ideas for small moments (the kerb as lava, kicking a stone to a drain, the lamp that goes out, a sprinkler, a stranger's telly through a window, a cat that likes only Cleo, the house you cross the road for, shouting down a drain, going quiet for a car, lying on a lawn); they answered "Good" without picking any.
- Whole-game design, MY proposal (the owner asked "design the game story and how to make it enjoyable ... be bold and throw out anything that's dead"; unanswered so far): keep the owner's frame (walking to the truck, situations on the way) and add a clock. Cleo has the watch and wants to get to the truck before it leaves at nine; Jess stops at everything. The player is Cleo: walk on and Jess grumbles and follows, or stay and play with whatever Jess has started (each stop is a toy for the hands, none required, no score, no failing). Stay too long and the truck drives past them on the street at nine; hurry and they get the ice cream and eat it on the kerb. Both are endings, neither is a loss. Stops are slots for the owner's remembered moments. Thrown out in this proposal: Toby's secret march to the tree house as a fixed scene, `kleinNotices`, "(to be continued.)", prompts where the game acts for the player after a wait, the party plot. First step proposed: rebuild the dog stop this way as the test.
- Tone (agreed in talk, owner asked "gentle or mixed?"; my answer was mixed within a kid's evening: small stakes that feel big, real friction between the girls, one sad or strange thing left alone, no real danger or lessons). The owner has not replied to that.
- Method, agreed: rough out every situation to the park first (plain poses, written lines, no voices), let the owner play it end to end, then polish and record. Fix at once only what the owner cannot stand.
- Name: I proposed "Home by Nine" (the dad's line); the owner has not answered, and I have not checked whether the name is taken.
- Decided, not done: rename the game (the title page still says "dear nobody").
- The frame for the game (owner, in their words: the truck "is just waiting at the park and along the way we get into situations"): the girls are walking to the park, where an ice cream truck is parked. It is only somewhere to be going. It is not heard, not chased, and not a plot; what happens at the end is undecided ("let's just leave it at the end"). The game is the situations on the way, and those come from the owner.

## Decisions so far, and why

- **Camera.** The default view is wide (scale 1), because the owner wants the sky and the whole scene in frame. Close shots make faces richer but hide the world: "we will use both appropriately", decided moment by moment later. The only zooms now are a small pull-back at Jess's house, the hero-pose push-in and a lean-in on the dad's goodbye.
- **Era.** The game is set in an 80s/90s childhood (the owner's choice, made while dressing Jess). No phones, ever; Cleo would check a wristwatch; cars and props should be of that time.
- **The film reference.** The owner's words for the mood: "80s 90s Spielberg kids movies like how goonies, are you afraid of the dark, etc looked. Same vibe". A wardrobe pass followed (my choices; the owner has not reacted yet): Cleo has high-waisted jeans with a turned-up cuff, scrunched white socks, white sneakers, a ribbed sweatshirt-hoodie, a digital watch and an 80s day pack; Jess has a ripped knee; Toby has striped tube socks and a knee plaster; Mr. Pickett has a sandy moustache (in white chalk it made him a grandfather), a tucked-in work shirt with rolled sleeves, a belt and dad jeans. The owner then asked "Does Cleo look too tidy?"; I said a little, and with their "sure" added a few loose hairs that move, hoodie sleeves a bit too long (only her fingers show; the watch now shows only in the `watch` pose) and one sock slipped down (too small to read on a phone). Rips, plasters and dirt stay with Jess and Toby. Built and switched off because they read as clutter at phone size: Walkman headphones round Jess's neck (`JESS_PHONES`; the player's reels looked like a face), a plaster on her forearm (`JESS_PLASTER`; read as a watch), a torch hanging from Cleo's pack (`CLEO_TORCH`; read as keys). My view, told to the owner: most of that film look is light (torch beams, haze, backlight), which is the world's job, not the clothes'.
- **Look.** Dark chalkboard at night, lines only, warm light as the only colour. People are outlined in white chalk like everything else, near black inside (`COL.dark`, `#151517`), with their colours as chalk strokes inside the clothes and hair. Three experiments were tried and all reverted at the owner's word, so do not bring them back unasked: outlines in each thing's own colour (`LOOK = 1` in `src/cast.js`), a soft grey inside (faded), and dim colours inside (warm skin, denim, colour under the strokes: "it looks bad"). The switches remain in the code (`LOOK`, `COL.skin`, `COL.jean`, `CF`), all off.
- **The dad stays at the bike.** He shouts down the drive and goes back to work; he reads fine from that distance.
- **Dialogue timing.** Lines must not step on each other, and pauses should vary: quick comebacks about 0.3 s, a look before a line 0.6 to 0.8 s, a stubborn silence over a second. A uniform gap sounds rushed.
- **Writing, what went wrong before.** Every exchange was setup and comeback, Cleo's handwriting was quirky one-liners to the audience, and the girls talked about nothing. Plain talk between friends, with the gags left as things you see, was received as "much better".
- **Writing.** The owner dislikes AI writing that tries to impress and has no human core. They like the current casual jokes. New story and moments come from them, in rough words; shape and tighten, don't replace.
- **Where the ideas come from.** The owner said: "I feel like I'm bad at writing and I know I don't have that great ideas for a game" and of me: "You're definitely good at writing but you can turn things too 'technical writing' and lose the soul". My answer, which is now the method: their best material is what they remember (the shoe, the soda, the kid in the bush, the dog with its toy, people in windows, water in the drains); their weak material is what they have seen on TV (the snobby rich blonde, ruining a party). So do not ask them to write or to plot. Ask small concrete questions about their own childhood, one or two at a time, take the answers as they come, keep their details and their words, and shape as little as possible. When I explain a scene, do it plainly as what you would see, not as a structure with labelled parts. Test for any new moment: did this happen to someone, or was it on television?
- **Toby.** Not a third lead. He turns up, does one small thing with the girls, and leaves. Jess (not Cleo) suggests the ding-dong-ditch; Cleo wants a plan. The owner's version of the scare, as built: he jumps out while Cleo is still hesitating on the pavement, so they never reach the bell.
- **Drawing.** The gold-ink drawing mechanic was removed on purpose. Don't bring it back.

## What the owner has loved (don't break these)

- The depth: houses set back behind lawns, paths and porches, with parallax. They said it "expanded my vision".
- Night, the dark board, warm windows and lamps.
- Richer faces when close, but not at the price of losing the sky.
- The dad shouting from the garage without leaving his work.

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
4. The owner plays it on a phone and reacts. Short replies like "sure" or "ok" mean go ahead. They type fast, so read past typos (they once wrote "tony" for Toby).

## Open threads

- **Looks are frozen until the game exists.** After several rounds on clothes and Cleo's face the owner felt "directionless"; shown the girls as solid shapes, they decided: "let's just keep them this way and figure it all out after we have the game". Do not start look or design changes unasked. Parked for that later pass (my findings from the solid shapes, which the owner saw): both girls are a ball on a post with the head nearly half their height; no arms show because hands are in pockets; a walking shape looks the same as a standing one because the legs barely part; my plan was a lankier Jess, a clearer neck and waist for Cleo, real strides and arm swing, and different walks for each (personality is behaviour, not clothes).

- The owner has a story line and many small moments in mind and has not shared them yet. Ask for them before inventing.
- What happens after Toby's scare. My old idea (he is still playing a hide and seek that ended hours ago) was never answered by the owner.
- The owner said they have several fixes to discuss; so far they have named Jess's look. Ask for the rest.
- New name for the game.
- From a full play-through review (frames every 1.25 s; the script is easy to rewrite: play in `?manual`, set `G.target` ahead of Cleo, `adv`, screenshot): fixed since were Cleo standing frozen through dialogue, dead waits, and speech written over people. Still open: Toby's house is the dullest on the street (blank dark wall, no warm window); the soda can and Jess on the far porch are small on a phone; weak clips "i'm coming, i'm coming!", "ugh. this shoe is too small.", "RAAAH!"; the player only ever walks (my proposal, unanswered: one small thing per scene the player does, e.g. ringing the bell).
- Known weak spots nobody has fixed: sparse lawns; dark blocky hills between houses; the voices sound older than thirteen (the listening model hears adults).
- Never checked by anyone but the owner: sound, real touch, frame rate on a real phone.

## How the code is laid out

Plain JavaScript, one canvas, no build step, no libraries. Classic script tags sharing one global scope. `GUIDE.md` says what lives in which file and how depth, poses and the story conductor work. Read it before changing code.

The code is formatted with Prettier (`.prettierrc`). After editing, run `npx prettier@3 --write "src/*.js"`. Find things with `grep -n` and read only the lines you need: `src/cast.js` and `src/world.js` are over a thousand lines each.

## Run and test

```sh
python3 -m http.server 8811     # from the repo root; voice clips need a server
```

- `?speed=3` plays fast. `?manual` stops the clock: `adv(seconds)` steps it.
- `skipTo('house' | 'yell' | 'run' | 'door' | 'bye' | 'dog' | 'soda' | 'toby' | 'klein' | 'yard')` in the console jumps to a moment.
- Check changes with Playwright screenshots at phone size (390x844) and desktop (1280x720), and look at the frames. Sound, touch and real-phone frame rate can't be checked this way: say so.
- With voices, check timing at real speed (not `?speed`): no line should start while another is playing unless it is meant to. `held(seconds, air)` in `src/story.js` is the pause that waits for a spoken line.

## Voices

Clips are in `vo4/<key>.mp3`, lengths in `data/vo4-durations.js`. The key is a hash of the line (`voKey` in `src/sound.js`): narration by its text, speech by `who:text`. Change a line's words and it needs a new clip.

`tools/voice-gen.py` (with `tools/lib.py`) holds every line, its voice and its acting direction, and generates takes through OpenRouter (`google/gemini-3.8-flash-tts`; Cleo = Achernar, Jess = Leda, Mr. Pickett = Umbriel, Toby = Puck). The owner picked Leda for Jess "for now" from `voices.html` because Zephyr sounded too nerdy. To finish clips after generating, convert the best takes to 24 kHz mono mp3 in `vo4/`, update `data/vo4-durations.js`, and delete clips for lines that no longer exist. It has a second model listen to each take. Nobody who can hear has cast these voices except the owner, by playing.

## Shipping

- The site deploys from `main` (GitHub Pages). The owner has given standing permission to merge to `main` without asking: check the work, merge, then tell them what went live.
- Before every merge, bump the `?v=` stamp on every script tag in `index.html`. Phones keep old scripts otherwise.
- Tags cannot be pushed from a Claude cloud session. Milestones are listed here by commit: `36c5794` last commit with the old Dear Nobody build; `82ffb41` clean start for the new game.

## Working with the owner

- The owner asked that building work be delegated to Opus subagents where Opus can do it, to save tokens. Keep art direction, writing and the final look at frames in the main session.

- Be honest, never flatter, never agree just to agree. Challenge their ideas when there is a reason.
- Do not treat what is already in the game as fixed. Much of it was improvised. Start from what would be best.
- One strong recommendation at a time, not a menu. Finishable steps: their time and energy are limited.
- They jump between ideas. If a change means starting over, make the case first.
