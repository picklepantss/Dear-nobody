# Dear Nobody

One Tuesday morning in a diary. Vi (Violet), dry and a little emo, writes to "nobody". You are Nobody.

**How it plays.** Touch the street and Vi walks there. As she walks she notices things and says them out loud. Now and then a wish shows up in pencil: a sun, curtains, a bridge, a rain cloud that isn't really there yet, twinkling. Touch it and it becomes real, the street answers, and Vi takes the credit. You never have to; walk on and she shrugs. Drag a finger across the sky and you leave glitter.

**How it looks.** Three materials and nothing else:

- **Chalk**: thick, dry, bright. People, and anything real.
- **Pencil**: thin, gray, quiet. The world, Vi's thoughts, and wishes that haven't happened yet.
- **Light**: soft smudges on gray paper. The page only exists near Vi and draws itself as she walks.

One colour per person (Vi pink, Jess blue, Leo yellow, Brad red, Mrs. Kowalski lavender). Glitter is yours.

Chalk lines are voiced (clips in `vo3/`). Pencil lines are thoughts and stay silent.

## Run it

Voice clips load with `fetch`, so serve the folder:

```sh
python3 -m http.server
```

Then open http://localhost:8000. Arrow keys walk, space grants the newest wish. Add `?speed=3` to play fast for testing.

## Where things are

- `index.html`, `src/`: the game (take two). `GUIDE.md` says what lives in which file.
- `cast-sheet.html`: everyone standing in a row, for looking at the drawings.
- `vo3/`: recorded voice clips, named by a hash of each line. `data/voice-durations.js` has their lengths.
- `old.html`, `js/`, `data/`: the first build (the toybox walk and lunch), kept playable for reference. `PLAN.md` is the plan written for it; the story and pacing have been open again since take two.
- `IDEAS-FOR-LIGHTER-GAME.md`: loud comedy ideas kept for a separate future game.

## The Redrawn Day (page one, in `redrawn/`)

A new story in the same look. Birdie, sixteen, walks through the last day of summer. Her best friend Tater moves away tomorrow, and tonight at the lake Birdie means to tell her something. Small things on the street keep getting rubbed out and drawn again, and the pencil lines aren't quite her thoughts. At the end of the street the page runs out, and the hand drawing her day is right there. Chapter two (afternoon, the Last Day List) gives the player the eraser: rub things out with a finger. Open `redrawn/index.html`, or `redrawn/index.html#2` to start at chapter two (it shares `src/chalk.js`, `sound.js`, `cast.js`). Every line is voiced: clips live in `redrawn/vo/`, named by a hash of who says it and the words (`voice.js`, `vo-durations.js`), so serve the folder (`python3 -m http.server`) to hear them. `index.html#3` starts at chapter three. `?speed=3` plays fast.
