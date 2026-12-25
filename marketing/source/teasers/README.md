# Sixteen teasers

Sixteen vertical films, 1080 x 1920 at 60 fps, each with its own look and its own track. Every cut sits on the beat of its music.

| File | Subject | Look | Music |
|---|---|---|---|
| `kerogenix-1-three-kilometres` | Digital Field Lab | Points of light on black, red and violet | Phonk, 160 bpm |
| `kerogenix-2-it-is-all-text` | The Code page | Shapes built from characters of the site's own source | Jungle, 174 bpm |
| `kerogenix-3-play` | Glossary, calculators, PetroBowl, exam | Three-ink riso print, slightly out of register | Jersey club, 140 bpm |
| `kerogenix-4-one-drop` | The oil journey | Black liquid with a thin-film rainbow, ray marched | Industrial techno, 150 bpm |
| `kerogenix-5-crash-test` | The code and its 548 tests | A crash lab: real pages of the site hit by a steel ball | Industrial bass, 140 bpm |
| `kerogenix-6-never-dinosaurs` | Kerogen, and where the name comes from | Cyanotype print that turns amber as the rock heats | Psytrance, 145 bpm |
| `kerogenix-7-departures` | Leading Countries | Airport flap board and a globe of light | Baile funk, 130 bpm |
| `kerogenix-8-the-kick` | Well control, the journey | Ink and brush comic, red only for gas and danger | Taiko and trap metal, 155 bpm |
| `kerogenix-9-open` | The whole site: oil taken apart and put back | A porcelain figure made of thread, lacquer doors, crimson and gold | Koto, choir and brass, 150 bpm |
| `kerogenix-10-again` | The mock exam: fail, heal, go again | A red sea under a pale moon, ray marched | Organ, bell and drum and bass, 172 bpm |
| `kerogenix-11-how-deep-it-goes` | Digital Field Lab | Green rain made of petroleum equations | Big beat, 132 bpm |
| `kerogenix-12-oil-on-canvas` | The geology book | Oil painting: thousands of brush strokes in every frame, lit from the side | Beethoven: Symphony no. 5, Moonlight Sonata, Ode to Joy, 108 bpm |
| `kerogenix-13-walk` | The site in Arabic and in English | Gouache: one walker, Cairo at sunset, a bridge, Paris at night | An original tarab piece in maqam Rast, 112 bpm |
| `kerogenix-14-one-well` | The career quiz | A printed comic: dots, panels, pages that turn | Spy-surf big band, 150 bpm |
| `kerogenix-15-neon` | The 58 tools | A cyberpunk street in the rain, one sign per tool | Dark synth, 140 bpm |
| `kerogenix-16-snap` | The calculators | One fight, redrawn in another art style at every snap of the fingers | One tune, a new band per style, 128 bpm |

Films 9 to 11 nod to the mood of anime finishing moves and code-rain films. Film 16 nods to anime fights that change art style mid-blow. Every character, picture and sound is our own. Beethoven's music is in the public domain and the performance is calculated here; film 13 quotes no existing song.

## How they are made

- `engine.js`: easing, camera, point renderer with motion blur, and the finishing effects (bloom, whip pans, RGB split, grain).
- `f1.js` to `f16.js`: one film each. A frame depends only on its time, so any frame can be drawn alone.
- `syn.py`: a small synthesiser. `orch.py`: orchestra, takht and band instruments for films 12 to 16. `m1.py` to `m16.py`: one track each. Every sound is calculated, so there are no samples to license.
- `g3.js`: a small 3D engine for films 13 to 16. A posable figure and solids go into one buffer, and one pass draws that same scene as clay, flat colour, print dots, blueprint, pixels, chalk, spray paint, neon, gouache or cut paper.
- `tools.json`: a copy of `data/tools.json`, for the signs in film 15.
- `data.json`: Volve reservoir surface, well paths, gamma-ray log and monthly oil, reduced from the Field Lab data.
- `src.txt`: pieces of the site's source, used as the letters in film 2.
- `pg/`: screenshots of the site, broken in film 5 (`shots.js` takes them again).
- `world.json`: land and country outlines for film 7.

- `qr.js`: the scan card that closes every film for 2.8 seconds, and `mq.py`: its sound. Each code opens the page the film is about (error correction level H, so the K in the middle is safe).

## Figures

- Film 5: 548 automatic tests passed on 24 December 2026 (280 Field Lab, 54 journey, 119 calculation workspace, 95 data programs; 19 more were skipped). The site is broken only in the picture.
- Film 6: oil begins near 100 °C and peaks near 120 °C, the convention used in the book. Most oil comes from small sea life, not from dinosaurs.
- Film 7: oil and liquids production in 2024 and world demand in 2025, Energy Institute, as on the Leading Countries page.

- Film 12: 21 chapters and 509 pages, as on the book page.
- Film 14: seven specialties and eight questions, as in the quiz.
- Film 15: 58 tools, from `data/tools.json`.

## Rebuild

Needs Node with Playwright and Chromium, Python with numpy and scipy, and ffmpeg.

```sh
node r.js 1 still 3.2,7.6   # single frames, to check a change
node r.js 1 all             # silent film -> v1.mp4
python3 m1.py               # track -> m1.wav
node r.js 1 tail            # scan card -> tail1-0.mp4, tail1-1.mp4
python3 mq.py 1             # sound of the scan card -> q1.wav
mkdir -p out && sh muxq.sh 1 kerogenix-1-three-kilometres   # everything together -> out/
```

## Credits

Volve data: Equinor and the former Volve licence partners. Fonts: Michroma, Syncopate, Unbounded, Pixelify Sans, Silkscreen, VT323, Space Mono, Dela Gothic One, Bowlby One, Lalezar, Instrument Serif, Big Shoulders Display, IBM Plex Mono, Abril Fatface, La Belle Aurore, B612 Mono, Knewave, Barlow Condensed, Shippori Mincho B1, Yuji Boku, Share Tech Mono, Cormorant Garamond, Bangers, Anton, Bungee, Orbitron, Rajdhani, Playfair Display and Rakkas, under the SIL Open Font License; Rock Salt, under the Apache License 2.0. Map: Natural Earth, public domain. Design and direction: Moussa Mohamed Sid'Ahmed.
