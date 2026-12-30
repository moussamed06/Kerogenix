# PetroPath marketing kit (internal)

This folder holds the promo video, the Facebook and Instagram posters, the captions, and the source files used to make them. It is excluded from the website through `.vercelignore`, so nothing here is published on petropath.vercel.app.

## What's here

| Path | What it is |
|---|---|
| `video/petropath-motion-1080x1920-60fps.mp4` | 19 s vertical reel for Reels, Stories and TikTok, with music |
| `video/petropath-motion-1080x1920-60fps-silent.mp4` | The same reel without sound, for adding a track from the app's library |
| `posters/facebook-4x5/petropath-fb-{1-4}-{en,ar}.png` | 4 posters in English and Arabic, 4:5 (rendered at 2160x2700) |
| `posters/kerogenix-shell/` | The main poster, dark and light: an ammonite whose seven chambers hold the seven specialty pages. A2 for print (PDF and JPG) and Facebook 4:5 |
| `source/posters/kerogenix-shell/` | Its source; how to run it is on the first line of `heads.mjs` |
| `posters/kerogenix-well/` | The Kerogenix poster, dark and light: A2 for print (PDF and JPG, 300 dpi) and Facebook 4:5 (2160x2700). The home page's well, with what the site offers at each depth |
| `source/posters/kerogenix-well/` | Its source; `go.sh` repaints the home page art in stronger colours (`inks.json`) and exports both sizes |
| `captions.md` | Short post text for the video and each poster, in English and Arabic |
| `source/video/` | `mg.html` (the animation; `render(t)` draws the frame at time t), `rend.js` (frame capture), `music2.py` (the soundtrack) |
| `source/posters/` | `posters.html` (all 8 posters; open with `?p=1&l=en` up to `?p=4&l=ar`), `shoot.js` (export) |
| `video/kerogenix-inside-v2/` | Seven 30 s vertical Kerogenix videos (1080x1920, 60 fps, English, with music): oil journey, geology book, calculators, flashcards, career quiz, countries, CO2 storage |
| `video/kerogenix-inside-v2/covers/` | A cover picture for each of the seven videos, plus one sheet with all seven |
| `video/kerogenix-inside-v2/post-text.md` | Ready-to-paste English post text for each of the seven videos |
| `video/kerogenix-inside-v2/notes.md` | How the seven videos were made and what to check before posting |
| `source/inside-v2/` | HyperFrames source for the seven videos (`f1` to `f7`, shared `kit/`, `music.py`); see its README to render again |
| `video/teasers/` | Sixteen fast release teasers with music (1080x1920, 60 fps, 20 to 27 s), each closing on a QR code for its page: Field Lab, Code page, games, oil journey, tests, kerogen, countries, well control, the whole site, mock exam, Field Lab again, geology book, Arabic and English, career quiz, tools, calculators. Each has its own look on purpose |
| `teaser_posts.py` | Facebook text and dates for the sixteen teasers, in English for an international audience (daily, 25 December 2026 to 9 January 2027, 17:00 UTC). Run it to print them all |
| `source/teasers/` | Source for the sixteen teasers: pictures, tracks and how to render them again |

The posters are numbered 1 to 4: the well, tools, specialties, and free in two languages.

## Style rules

These are what Moussa approved after earlier versions were rejected.

- **Dark and bold.** Use near-black backgrounds with orange `#ff5600` and blue `#2f3bff` / `#0007cb` accents, plus warm white `#f3f1ea` for text. Light, airy layouts were rejected as having "no soul".
- **Motion graphics, not screen recordings.** A screen capture of the site was rejected. The approved reel uses big bold type, hard cuts with a short glitch, a 3D cube, a HUD with a timecode and frame counter, and every cut on the beat.
- **The engineering drawing look.** Use well sections, casing strings, a drafting grid, and a title block with sheet numbers. This is the PetroPath identity, so keep it.
- **Short text.** Each poster gets a headline and one line under it. Each caption is one or two sentences.
- **Sizes.** "Facebook" means 4:5 (1080x1350). Reels and Stories are 9:16 (1080x1920). Export at 2x.
- **Fonts.** Inter for headlines, Source Serif 4 for the line under them, IBM Plex Mono for labels, and IBM Plex Sans Arabic for Arabic.
- **Every piece ends on the URL** `petropath.vercel.app`, plus the credit "Moussa Mohamed Sid'Ahmed". Keep his name in Latin script, in the Arabic versions too.

## Arabic versions

- Every poster and caption has an Arabic twin. Write natural Arabic; don't translate word for word.
- Arabic text gets no letter-spacing.
- For SVG labels, use `direction="rtl"` with `text-anchor="start"`, which places the text to the left of x.
- Mirror the layout (`dir="rtl"`), but keep the URL, code, tool names and numbers left to right.
- Use the specialty names from `data/ar/specialties.json`.

## Writing the text

Run every caption through the humanizer rules (github.com/blader/humanizer). That means:
- no "not X but Y" lines
- no dramatic one-line closers
- no forced lists of three
- no em dashes
- none of its list of overused words (crucial, vibrant, delve, showcase...)

Write the captions as Moussa, in the first person and plainly. Use the real numbers from the site:
- 7 specialties
- 58 tools
- 40 companies
- 227 glossary terms
- an 8-question career quiz
- a free learning roadmap
- English and Arabic

Check these numbers against `data/` before reusing them.

## Prompting Claude for new pieces

Start with this context, then add the ask:

> Make a PetroPath [poster / reel scene / caption]. Follow `marketing/README.md`: dark background with orange and blue accents, the engineering-drawing look, short text, an English and an Arabic version, and end on petropath.vercel.app with the credit. Build it from `marketing/source/...` so it stays consistent.

Examples:

- **New poster:** "Add poster 5 to `marketing/source/posters/posters.html` about the free learning roadmap. Same 4:5 frame, header, orange URL bar and footer. The hero is a path drawing from foundations to advanced. Export EN and AR at 2x."
- **Another size:** "Render posters 1 to 4 at 1080x1920 for Stories. Move the text block so it stays clear of the top and bottom 250 px, where Instagram's controls sit."
- **Video change:** "In `marketing/source/video/mg.html`, replace the cube scene (12.5 to 14.5 s) with a scene about the 40 companies. Keep the cut times, so the music still lines up."
- **Music change:** "Edit `music2.py`: [slower / no hi-hats / a warmer pad]. Keep the hits at 0.5, 1, 1.5, 2, 5.5, 6, 8, 10.5, 12.5 and 14.5 s."
- **Captions:** "Write a short caption in English and Arabic for poster N, using the humanizer rules, in Moussa's voice."

Things to tell Claude up front, because they come up every time:
- Claude can't hear audio. Listen to every music change yourself and say exactly what to change.
- Claude's cloud machine can't open petropath.vercel.app or Wikimedia logos. It has to build from the repo files instead.

## Rebuilding

You need Node with Playwright (and Chromium), ffmpeg, and Python 3 with numpy and scipy.

```
# posters -> source/posters/out/
cd marketing/source/posters && node shoot.js 2

# video frames (1140 frames at 60 fps)
cd marketing/source/video && node rend.js frames 0 1140 1 2

# soundtrack -> music.wav
python3 music2.py

# combine frames and music
ffmpeg -framerate 60 -i frames/%04d.png -i music.wav \
  -af "acompressor=threshold=-20dB:ratio=3:attack=8:release=150:makeup=2,loudnorm=I=-14:TP=-1.5:LRA=9" \
  -c:v libx264 -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart reel.mp4
```

`mg.html` loads Inter Display Black from `/usr/share/fonts/opentype/inter/`. On another machine, install Inter or change that `@font-face` path.
