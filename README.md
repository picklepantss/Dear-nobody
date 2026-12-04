# Dear Nobody

One Tuesday morning in a diary. Nell (Eleanor), an ordinary, quiet kid in a green hoodie a size too big, writes to "nobody". She's small out loud and funny on the page. You are Nobody.

**How it plays.** One rule: only Nell can see the ink. Everyone else is having an ordinary Tuesday, the day her best friend is leaving. You are the ink, and you say hello by drawing: drag your finger anywhere and your gold line stays. Your first drawing wakes up, gets two eyes, and Nell jumps, then decides she drew it and names it. From then on, touch the street and Nell walks there (hold it and she keeps walking).

Along the street she notices things out loud and thinks about them in pencil: the sky, the birds, Mrs. Kowalski staring, Leo rolling at a puddle, Brad talking. Draw anything near what she's thinking about. Nothing magic happens to the street. It happens to her: she notices, and does one small real thing she wouldn't have. She waves at the neighbour, says two words to Leo, laughs at Brad. The street answers her, and the page gets a little lighter: the light is her mood. You never have to; walk on and the day stays as it was.

Your drawings stay, in gold, for you and her only. On somebody's head they wear it (they have no idea), in the sky over somebody it rains ink (nobody gets wet), anywhere else it wakes up and follows her. Big drawings shrink to fit. Scrub back and forth over one of your drawings to rub it out.

Rubbing also brings back what she wrote and rubbed out: at the bus stop, before her thought about Brad, she writes one about Jess and erases it. Rub over the dent it left and the words come back, like a pencil rubbing. She notices.

**How it looks.** Three materials and nothing else:

- **Chalk**: thick, dry, bright. People, and anything real.
- **Pencil**: thin, gray, quiet. The world and Nell's thoughts.
- **Light**: soft smudges on gray paper. The page only exists near Nell and draws itself as she walks.

One colour per person (Nell sage green, Jess blue, Leo yellow, Brad red, Mrs. Kowalski lavender). Gold is yours.

Chalk lines are voiced (clips in `vo3/`). Pencil lines are thoughts and stay silent.

## Before merging to main

Bump the `?v=` stamp on every script in `index.html` (the short commit id is fine). Phones keep old scripts otherwise.

## Run it

Voice clips load with `fetch`, so serve the folder:

```sh
python3 -m http.server
```

Then open http://localhost:8000. Arrow keys walk. Space draws the hello for you at the start, and later draws a little loop near whatever she's thinking about. Add `?speed=3` to play fast for testing.

## Where things are

- `index.html`, `src/`: the game (take two). `GUIDE.md` says what lives in which file.
- `cast-sheet.html`: everyone standing in a row, for looking at the drawings.
- `vo3/`: recorded voice clips, named by a hash of each line. `data/voice-durations.js` has their lengths.
- `old.html`, `js/`, `data/`: the first build (the toybox walk and lunch), kept playable for reference. `PLAN.md` is the plan written for it; the story and pacing have been open again since take two.
- `IDEAS-FOR-LIGHTER-GAME.md`: loud comedy ideas kept for a separate future game.
