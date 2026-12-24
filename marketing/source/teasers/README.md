# Four teasers

Four vertical films, 1080 x 1920 at 60 fps, each with its own look and its own track. Every cut sits on the beat of its music.

| File | Subject | Look | Music |
|---|---|---|---|
| `kerogenix-1-three-kilometres` | Digital Field Lab | Points of light on black, red and violet | Phonk, 160 bpm |
| `kerogenix-2-it-is-all-text` | The Code page | Shapes built from characters of the site's own source | Jungle, 174 bpm |
| `kerogenix-3-play` | Glossary, calculators, PetroBowl, exam | Three-ink riso print, slightly out of register | Jersey club, 140 bpm |
| `kerogenix-4-one-drop` | The oil journey | Black liquid with a thin-film rainbow, ray marched | Industrial techno, 150 bpm |

## How they are made

- `engine.js`: easing, camera, point renderer with motion blur, and the finishing effects (bloom, whip pans, RGB split, grain).
- `f1.js` to `f4.js`: one film each. A frame depends only on its time, so any frame can be drawn alone.
- `syn.py`: a small synthesiser. `m1.py` to `m4.py`: one track each. Every sound is calculated, so there are no samples to license.
- `data.json`: Volve reservoir surface, well paths, gamma-ray log and monthly oil, reduced from the Field Lab data.
- `src.txt`: pieces of the site's source, used as the letters in film 2.

## Rebuild

Needs Node with Playwright and Chromium, Python with numpy and scipy, and ffmpeg.

```sh
node r.js 1 still 3.2,7.6   # single frames, to check a change
node r.js 1 all             # silent film -> v1.mp4
python3 m1.py               # track -> m1.wav
sh mux.sh 1 kerogenix-1-three-kilometres   # film with sound -> out/
```

## Credits

Volve data: Equinor and the former Volve licence partners. Fonts: Michroma, Syncopate, Unbounded, Pixelify Sans, Silkscreen, VT323, Space Mono, Dela Gothic One, Bowlby One, Lalezar and Instrument Serif, all under the SIL Open Font License. Design and direction: Moussa Mohamed Sid'Ahmed.
