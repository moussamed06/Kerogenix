# Source for the seven v2 films

Each folder fN is a HyperFrames 0.10.63 project (HTML + GSAP, Three.js for films 1, 4 and 7).
To render one again:
1. `npm i hyperframes@0.10.63 three@0.170.0 gsap` in the parent folder.
2. Copy `kit/` into `fN/assets/kit/` and the film's tune from `../music/kx-v2-music-N.wav` to `fN/assets/music.wav`.
3. In fN: `HYPERFRAMES_NO_TELEMETRY=1 npx hyperframes render --fps 60 --quality delivery -o fN.mp4`
4. Put the mastered tune on it (bin/mux.sh shows the ffmpeg line).
`music.py` writes the seven raw tunes (python3 + numpy); the mastering chain is in the notes.
