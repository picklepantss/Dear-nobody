# Dear Nobody

One evening, in chalk. Cleo walks to her best friend Jess's house, the way she does most evenings. Slice of life: nothing big happens, and that's the point.

**Scene one (built).** Low sun, first stars, the lamps coming on. Cleo strolls and introduces herself, dry and short. You walk her. At Jess's house, Jess's dad, Mr. Pickett, is in the open garage fixing an old bike, and yells hello. Cleo yells for Jess. Jess pops up at her window, shouts "i'm coming!", and you hear her come down through the house, window by window. The door flies open and she comes out in socks with her sneakers in her hand, and puts them on hopping about, talking the whole time. They say bye to her dad and walk off, and argue about whose story this is, until a passing car's wind does something about it. "(to be continued.)"

**How it plays.** Touch the street and Cleo walks there (hold and she keeps walking). Arrow keys work too. Tap someone and they react.

**The ink.** You can draw, in gold, and only you and Cleo see it. On somebody's head, they wear it (they have no idea). In the sky over somebody, it rains ink (nobody gets wet). Anywhere else it wakes up and follows her, and she names it, badly. At most three. Scrub back and forth over one of your drawings to rub it out. Space draws a little one beside her.

**How it looks.** A chalkboard, just after dark: the street drawn in chalk lines on the dark board, never coloured in, with stars and a chalk moon overhead. The only warm colour is the light from windows, porches, the garage and the street lamps. The street is seen from the pavement: front yards, paths and porches, the houses set back behind them. Further back is smaller, higher and fainter, and slides by slower as you walk. One colour per person: Cleo sage green, Jess blue, Mr. Pickett red. Gold is yours.

Every line is voiced. A line without a clip is written out at reading speed; nothing waits on a sound.

## Before merging to main

Bump the `?v=` stamp on every script in `index.html`. Phones keep old scripts otherwise.

## Run it

Voice clips load with `fetch`, so serve the folder:

```sh
python3 -m http.server
```

Then open http://localhost:8000. Add `?speed=3` to play fast. `?manual` stops the clock for scripted tests (`adv(seconds)` steps it, `skipTo('house' | 'yell' | 'run' | 'door' | 'bye' | 'story')` jumps).

## Where things are

- `index.html`, `src/`: the game. `GUIDE.md` says what lives in which file.
- `vo4/`, `data/vo4-durations.js`: the voice clips and their lengths. `tools/`: the script that generates them.
- `cast-sheet.html`: Cleo, Jess and Mr. Pickett in a few poses.
- `CLAUDE.md`: what the game should feel like, who the people are, where things stand, and how to test and ship.
- The first build of Dear Nobody is no longer in the tree. Commit `36c5794` is the last one that has it.
