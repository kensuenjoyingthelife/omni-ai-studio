---
name: pinoy-3d-comedy-short
description: Make a 9:16 Tagalog/Taglish comedy short in a flat-character, painted-3D-toon look (Remotion + three.js) from an ElevenLabs voice-over, with word-synced captions and SFX only (no music). Includes the Noche Buena dining-room example.
---

# Pinoy 3D comedy short (Remotion + three.js)

Built on top of the `cartoon-3d-short` engine (flat bean-head character cards in a 3D toon world: ink outlines, lens-blur DOF, gliding camera, colour grade). `src/noche/` is a complete working example: "GUTOM NA KO!" (Noche Buena), 41 s, 1080x1920, 30 fps.

## What is in here
- `project/` : package.json, tsconfig, remotion.config.ts, `index.ts` (registers composition `Noche`), `words.example.json` (word timings of the example).
- `src/noche/` : the video. Copy to `src/videos/noche/` in a Remotion project.
  - `world.ts` NocheWorld: dining room, table, food (spaghetti, lumpia, hamon, fruit salad, queso de bola), clock, parol, tree, window night, string lights, people placement per time (`stageAll`, `stageKid`, seated/jump), FX cards (smell, fireworks, lumpia, confetti).
  - `shots.ts` camera keys per shot (seconds), `camAt`, per-shot DOF `cInf`.
  - `Noche.tsx` composition: post chain (ink, lens blur, bloom, neutral tone map, grade) + captions + overlays (BAWAL!, countdown, title).
  - `toon.ts` character drawing. Added: `santa` hat, `pose` option ("cheer","belly","point","reach","scold","plate") with `pv` animation value.
  - `cast.ts`, `build.ts`, `paint.ts`, `shade.ts`, `ink.ts`, `lensblur.ts`, `grade.ts`, `cardshade.ts`, `lights.ts`, `story.ts` : engine files from the cartoon-3d-short template (story.ts/lights.ts are only needed because cast.ts imports them).
- `scripts/` : `asr_sherpa.py` + `align2.py` (word timing), `make_sfx.py` (numpy SFX at fixed times), `run_chunks.sh` / `run_one.sh` (chunked render), `st.sh` (test still).

## Rules the user wants
- Language: Tagalog/Taglish. Reply in the language the user writes.
- 9:16 portrait, 1080x1920, 30 fps. NO background music (user adds BGM). SFX are fine.
- Captions (exact spec): Anton, 78 px, white #FFF, black stroke 12 px drawn behind the fill (`paintOrder: stroke fill`), black hard shadow 4 px down no blur, letter-spacing 1.5 px, lowercase, centred horizontally, vertical centre at y=1344 (70 %), 1-3 words at a time, no animation (instant swap in sync with the voice).
- Keep the user informed with short progress messages; do not redesign something they already accepted.

## Workflow
1. Voice-over mp3 -> 16 kHz wav (`ffmpeg -ar 16000 -ac 1`). Find phrase boundaries with `asr_sherpa.py phrases ... --lang tl --sil -38 --min 0.3`, write `phrases.tsv` (start, end, real script text per phrase), then `align2.py` (pocketsphinx forced alignment per phrase) -> `words.json` `{w,s,e,p}`. Put it in `public/words.json`.
2. Plan shots against the word times (food pops on the word, clock/strike on its word, etc.). Edit `shots.ts` (keys: t, p=camera pos, l=look target, fov, roll).
3. Build/modify the world in `world.ts` (props are plain three.js geometry with `lam()` two-tone materials; glowing things use `MeshBasicMaterial` with colour > 1 so bloom picks them up).
4. Test stills: `npx remotion still src/index.ts Noche out.png --frame=N --scale=0.5 --gl=swangle --browser-executable=<chromium>`; at most 2 in parallel (memory).
5. Full render in 10 chunks, 2 workers (`run_chunks.sh`), `--concurrency=1 --muted`; started with `setsid nohup ... < /dev/null &` so they survive between tool calls. If a chunk shows 0 % CPU for many minutes, kill it and rerun with `run_one.sh N`. About 8-10 min per 123-frame chunk at 1080x1920.
6. `ffmpeg -f concat` the chunks, mix voice + `make_sfx.py` output (SFX RMS about 30 % of voice RMS), encode H.264 + AAC. Keep under 30 MiB for chat delivery (`-b:v 2300k` gave 13 MB for 41 s).

## Gotchas
- Zero-thickness boxes in merged geometry produce black blocks (ink pass). Use real depth.
- Character canvases are redrawn when their options change; quantise animation values (pv, tilt) to limit redraws. Cap card resolution at 1080x1800.
- The Kenney GLB kit from the original template is not included; props are built in code.
- `bodyFront` arms: `pose` replaces the normal arms; seated characters (`mode: "sit"`) now honour `pose`.

## Setup in a fresh folder
`npm install` using `project/package.json`, copy `project/index.ts` to `src/index.ts`, `src/noche/*` to `src/videos/noche/`, put the word timings in `public/words.json`. Needs Node, Chromium (pass `--browser-executable` on servers), ffmpeg, Python 3 with numpy (SFX). Word timing needs sherpa-onnx whisper + pocketsphinx (see scripts). `package.json` here lists the packages; `npm install` from scratch was NOT tested (the test render used an existing node_modules).
