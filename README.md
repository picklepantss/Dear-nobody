# Dear Nobody Walk

A side-scrolling diary game about one Tuesday. Vi (Violet), dry and a little emo, walks to school and on into lunch, drawn in white ink on black diary paper. You play "Nobody", a streak of glitter gel ink: tap anything drawn on the page to hop inside it and move it, or draw on the page yourself (hearts, suns, clouds, stars, zigzags) and watch the cast react. Voiced lines, lip sync, one accent colour per person.

Plain JavaScript on one canvas. No build step, no libraries.

## Run it locally

Voice clips load with `fetch`, so serve the folder rather than double-clicking `index.html`:

```sh
python3 -m http.server
```

Then open http://localhost:8000. (Opening `index.html` directly works too, just without voices.)

Controls: tap to walk, double-tap to run, hold to follow.

## Where things are

- `index.html`, `js/`, `data/`: the game. `GUIDE.md` says what lives in which file and how to change lines.
- `vo3/`: recorded voice clips the game plays, named by a hash of each line.
- `PLAN.md`: **the Finish Plan, the official design guide.** What the game is, what gets built and in what order, and where the build differs from it today.
- `IDEAS-FOR-LIGHTER-GAME.md`: loud comedy ideas kept for a separate future game, not this one.
- Earlier versions live in the git history.
