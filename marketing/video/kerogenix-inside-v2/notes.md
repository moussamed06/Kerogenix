# Seven more Kerogenix videos, version 2 (English)

New music in every video, and two new looks, as Moussa asked on 23 Dec:
"Change the music in each videos and for some do a pixar style for others do felx motion graphic",
"Felx mean felxing your muscles", "Insane motion design", and to use the HyperFrames skill.
Version 1 is untouched in `15-seven-more/`.

## Which film got which look, and why
| # | Film | Look | Tempo | Why |
|---|------|------|-------|-----|
| 1 | Oil journey | Soft 3D | 112 bpm | A drop travelling through nine little dioramas is a story with objects, which 3D tells best. |
| 2 | Geology book | Flex | 116 bpm | Big numbers (21, 509, 76, 150) are made for slamming on the beat. |
| 3 | Calculators | Flex | 128 bpm | A formula that builds symbol by symbol and a number that lands at 5,460 psi. |
| 4 | Flashcards | Soft 3D | 104 bpm | A card that flips and drops down a well, one casing string per right answer. |
| 5 | Career quiz | Flex | 108 bpm | Questions, options and seven specialties flying in on the beat. |
| 6 | Countries | Flex | 124 bpm | A countdown from 10 to 1 with bars to scale, then the full ranking. |
| 7 | CO2 storage | Soft 3D | 76 bpm | A calm cut-away of the ground: CO2 rising and spreading under the caprock. |

- "Pixar style" was read as Pixar-like soft 3D: rounded toy shapes, clay colours, warm key light, cool rim light, soft shadows, squash and stretch. No characters and no faces, as in every Kerogenix piece.
- "Flex" was read as showing off: huge type, numbers that count and land with a shake, hard cuts exactly on the beat, a zoom punch on every kick, match cuts, motion blur.

## How they were made
- Built in HyperFrames 0.10.63 (HTML + GSAP + Three.js, rendered locally to MP4). Its telemetry was switched off. No HeyGen account, cloud service or API key was used.
- Every frame is a pure function of time, so a re-render gives the same video.
- Music: seven new tunes written in code (different tempo, key, groove and instruments for each; the flex tunes drop on bar 2 and land a crash on the ending). Mastered to about -14 LUFS with true peaks at or under -1 dBFS. I can't listen, so please listen before posting.
- Checked with HyperFrames' own check (layout, motion, reading time, contrast) and contact sheets, then three review rounds by parallel reviewers on snapshots and on the rendered videos (frame-by-frame checks for edge strips, blinks, blur blips, cut-offs, facts, loudness). Fixes from each round went in before the next render.
- Mastering: limiter, loudness normalisation, then gain to -14 LUFS and a limiter at 0.7, AAC 256 kb/s. Measured on the final files: -13.7 to -14.2 LUFS, true peaks -1.0 to -7.2 dBFS.

## Things to know
- The web address on the ending is now dark text on an orange pill. Orange text on the paper background was too faint to read (contrast 2.7:1).
- Words stay inside the area that TikTok, Reels and Shorts leave clear (288 to 1248 px down). Giant decorative numbers may bleed past it on purpose.
- The "Kerogenix" wordmark's orange "ix" stays as the brand has it, though its contrast is low.
- Film 4: the ⅜ and ⅝ fraction signs come from the full Inter font installed on this computer; the kit's own font file doesn't include them.
- Film 6's rock drawing at the end is a generic trap (gas over oil over water under a seal), not data from the site.
- Film 7's diorama is generic, not a drawing of the real Sleipner wells or rock layers.

- Calculators film: the list's downbeat at 18.75 s shows one smeared frame from motion blur (1/60 s). I left it as part of the hit.

## Files
- `video/` 7 videos with music, 1080 x 1920, 60 fps, 30 s, H.264 + AAC.
- `video-silent/` the same without sound (for adding music inside the app).
- `covers/` one cover per film from its first frames, and all seven side by side.
- `music/` the seven mastered tunes (WAV).
- `post-text.md` post text, ready to paste. `facts.md` where each fact comes from.
- `source/` the HyperFrames projects and the music code, to change and re-render.
- `review/` contact sheets used in the reviews.
