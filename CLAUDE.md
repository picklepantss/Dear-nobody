# Working on this game

A small hand-drawn browser game about two friends, Cleo and Jess, on their street at night. Chalk on a dark board. It was called Dear Nobody; the owner is renaming it (the repo and title still carry the old name until they choose one). The first build of Dear Nobody is gone from the tree; commit `36c5794` is the last one that has it.

## What it should feel like

- The owner's words: "those little moments I remember from childhood that feel so natural, innocent and nostalgic", "wonder or amazement at existence". That feeling comes from the **scenes and atmosphere**, never from characters saying it. Ordinary things, given time. No added magic.
- Humour and silly names keep it from going sentimental. Quiet moments stay quiet.
- Hand-made is the soul of it. Nothing may look smooth or computer-generated.
- Animation must be alive, expressive and polished everywhere: pose to pose, anticipation, overshoot. Nobody is ever frozen.

## The people

- **Cleo** (lead, sage green). Curious, and careful about it: she has to know things, watches first, makes a plan, wants it done properly. The brain. Not a tomboy, not a dreamer.
- **Jess** (blue). Laid back, outgoing, tomboyish, overconfident, and that gets her into trouble. Hears half the plan and goes. The nerve.
- Their friction: Cleo wants it done right, Jess wants it done now.
- **Mr. Pickett** (`dad`, red). Jess's dad. Lives in the garage, mostly. Warm, a bit silly.
- Other kids (Toby, next) show up for one thing and leave. The game stays about the two.

## Where things stand

- Built: one scene. Cleo walks to Jess's, the dad shouts hello from the garage, Jess comes out in socks, the sneaker argument, bye to the dad, "our story" and the flyer. Fully voiced.
- The script was written before the personalities above were agreed. It will be rewritten to fit once the story is settled.
- Decided, not done: rename the game (the title page still says "dear nobody").
- Idea on the table for the next scene: Jess opens a soda as they walk; they go to ding-dong-ditch Toby; Toby jumps out of the bushes; he is still playing a hide and seek that ended hours ago, and they get him to home base (the lamp post).

## How the code is laid out

Plain JavaScript, one canvas, no build step, no libraries. Classic script tags sharing one global scope. `GUIDE.md` says what lives in which file and how depth, poses and the story conductor work. Read it before changing code.

The code is formatted with Prettier (`.prettierrc`). After editing, run `npx prettier@3 --write "src/*.js"`. Find things with `grep -n` and read only the lines you need: `src/cast.js` and `src/world.js` are over a thousand lines each.

## Run and test

```sh
python3 -m http.server 8811     # from the repo root; voice clips need a server
```

- `?speed=3` plays fast. `?manual` stops the clock: `adv(seconds)` steps it.
- `skipTo('house' | 'yell' | 'run' | 'door' | 'bye' | 'story')` in the console jumps to a moment.
- Check changes with Playwright screenshots at phone size (390x844) and desktop (1280x720), and look at the frames. Sound, touch and real-phone frame rate can't be checked this way: say so.
- With voices, check timing at real speed (not `?speed`): no line should start while another is playing unless it is meant to. `held(seconds, air)` in `src/story.js` is the pause that waits for a spoken line.

## Voices

Clips are in `vo4/<key>.mp3`, lengths in `data/vo4-durations.js`. The key is a hash of the line (`voKey` in `src/sound.js`): narration by its text, speech by `who:text`. Change a line's words and it needs a new clip.

`tools/voice-gen.py` (with `tools/lib.py`) holds every line, its voice and its acting direction, and generates takes through OpenRouter (`google/gemini-3.8-flash-tts`; Cleo = Achernar, Jess = Zephyr, Mr. Pickett = Umbriel). It has a second model listen to each take. Nobody who can hear has cast these voices except the owner, by playing.

## Shipping

- The site deploys from `main` (GitHub Pages). The owner has given standing permission to merge to `main` without asking: check the work, merge, then tell them what went live.
- Before every merge, bump the `?v=` stamp on every script tag in `index.html`. Phones keep old scripts otherwise.
- Tags cannot be pushed from a Claude cloud session. Milestones are listed here by commit: `36c5794` last commit with the old Dear Nobody build; `82ffb41` clean start for the new game.

## Working with the owner

- Be honest, never flatter, never agree just to agree. Challenge their ideas when there is a reason.
- Do not treat what is already in the game as fixed. Much of it was improvised. Start from what would be best.
- One strong recommendation at a time, not a menu. Finishable steps: their time and energy are limited.
- They jump between ideas. If a change means starting over, make the case first.
