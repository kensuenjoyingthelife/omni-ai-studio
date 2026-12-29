---
name: cinematic-25d-story-studio
description: >-
  Standalone 2.5D Cinematic Vector Story & Explainer Video Engine ("Aklatan Ni Jarvis"
  v3.1 Clean Soft 2.5D + Deaf-Readable Edition — NO external .zip required). Turns any
  topic, script, or voice-over into a rich 9:16 or 16:9 semi-realistic 2.5D vector animated
  MP4: 2.5px crisp ink outlines, soft inner volume shading + top rim light, 20-23% feathered
  ground shadows, wall-floor ambient occlusion, window light shafts with drifting dust motes,
  forward-knee IK scooter/motorcycle riding, seated arms forward, deaf-readable thought_scene
  clouds & speech_bubbles, bottom 30% CapCut subtitle safe-zone, zero watermarks, 3-track
  broadcast mix (VO 0 dB / SFX -11 dB / BGM -17 dB voice-keyed ducking), and mandatory
  audit_sheet.png visual frame verification.
---

# Cinematic 2.5D Vector Story Studio (`cinematic-25d-story-studio`)

This standalone global skill embeds the complete **Clean Soft 2.5D Vector Story Renderer** (`scripts/stage_25d_template.html`) and **Physics QC + 3-Layer Voice-Ducked Broadcast Audio Mixer** (`scripts/qc_and_render_25d.py`) directly inside the skill—requiring **zero external `.zip` uploads**.

## Core Non-Negotiable Laws (Enforced Every Render)
1. **Cinematic Soft 2.5D Vector Look (`"render": "clean"`)**:
   - Crisp `2.5px` `#241726` rounded vector outlines, smooth inner light-to-shadow character volume wash, delicate top-left rim highlight, `20–23%` feathered oval contact shadows under feet/seats/vehicles/props, wall-floor ambient occlusion, warm/cool atmospheric grade, window light shafts with drifting dust motes, and softer background depth-of-field blur on `MCU`/`CU` close-ups. Never boxy 3D cubes or gray circle smoke blobs.
2. **Deaf-Readable Literal Storytelling**:
   - With sound muted, every `2.5–4s` beat must visually act out the exact narrated verb and noun:
     - Remember / imagine / plan (`naalala`, `pangarap`, `balak`) -> `"kind": "thought_scene"` cloud playing a mini-scene inside.
     - Dialogue / shout (`sabi`, `sigaw`, quoted words) -> `"kind": "speech_bubble"` (`"shout": true` for red spiky burst).
     - Physical emotion cues -> `"fx": ["sweat", "question"]` + matching facial state (`joy`, `shock`, `anger`, `sadness`, `fear_sweat`, `thinking`) with natural blink loops.
     - Illustrated object & gauge callouts (`obj: "scooter"`, `kind: "mini_gauge"`, `check_card`, `alert_card`) — **zero generic `★` star badges**.
3. **Physics, Anatomy & Safe-Zone Anti-Glitch Gate**:
   - Ground-locked standing/walking feet; **seated arms always forward** on lap/chest (`office_chair` at `s: 0.62`); **two-bone forward-knee IK** on `scooter` / `motorcycle` (`action: "drive_ride"`), shared facing (`dir`), curved motion lines.
   - **No bottom subtitles & no watermarks**: Keep bottom `30%` (`9:16`) / `20%` (`16:9`) 100% clear for CapCut captions; pop-ups step clear of every character head box; `>= 85%` live 2.5D scene (`<= 15%` hook/quote cards).
4. **3-Track Broadcast Audio Sweet Spot**:
   - **Voice-over `0 dB`** (`-1.0 dBFS` peak; accepts user `.mp3`/`.wav` OR auto-generates natural Taglish voice via `edge-tts` `fil-PH-AngeloNeural` / `fil-PH-BlessicaNeural`) + **SFX `-11 dB`** + **BGM `-17 dB` nominal** (`-15.0 dB` in speech pauses gliding to `-19.9 dB` under speech).
5. **Mandatory Visual Self-Audit (`audit_sheet.png`)**:
   - Always inspect the generated 5-frame `audit_sheet.png` with `view_file` after rendering to verify zero floating bodies, zero backward limbs, zero face-covering pop-ups, and clean framing before delivering the `.mp4`.

## End-to-End Execution Workflow

1. **Write `script.txt` & `scene.json`** in a clean project folder (e.g., `/home/antigravity/<project-slug>/`):
   - Consult `references/25d_cinematic_bible.md` for full role archetypes, 42 pop-up kinds, camera grammar, and category editorial rules.
   - Map every sentence (`2.5–4s` per beat) to a non-repeating `env` (`road`, `workshop`, `living_room`, `office`, `classroom`, `hospital_room`, `palengke`, `bahay_na_bato`, `park`, `cyber_lab`), bespoke `cast` looks, literal `action` (`drive_ride`, `point_explain`, `repair_kneel`, `phone_scroll`, `sit_chair`, `walk_across`), `cam` glide (`pan_right`, `push_in`, plus `MCU` tight close-up cuts on reactions/props), and safe-area `pops`.
2. **Run Standalone QC + 3-Layer Audio Mix + MP4 Render**:
   Locate `qc_and_render_25d.py` (bundled in this skill's `scripts/` folder; materialize via `get_skill_resources` if running in a fresh VM without `/home/antigravity/master-skills-hub`):
   ```bash
   python3 /path/to/scripts/qc_and_render_25d.py \
     --scene scene.json \
     --script script.txt \
     --voice fil-PH-AngeloNeural \
     --out output.mp4
   ```
   *(Pass `--vo user_voice.mp3` whenever the user attaches their own voice-over.)*
3. **Inspect `audit_sheet.png` via `view_file`**:
   - Verify `[physics] PASS - 0 glitch(es)`, `[audio] 3 layers OK`, and visually inspect all 5 frames in `audit_sheet.png`. If any pop-up or limb needs adjustment, fix `scene.json` and re-run before presenting `output.mp4` + quote the `[audio]` measurement line.
