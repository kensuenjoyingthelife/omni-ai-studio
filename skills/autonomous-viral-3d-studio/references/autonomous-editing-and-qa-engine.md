# Autonomous Video Editing, CapCut Draft Generation, Voice Sync & 3D QA Rules
*(Synthesizing all 5 Froilan AI Reference Workflows: Code-Driven Shorts, `/3D Explainer`, Roblox Blender/Three.js, CapCut Timeline-Free Editing, and 1-Prompt Automation)*

---

## 1. The "Validation-Only" Autonomous Director Protocol

The user NEVER has to write scripts, invent camera angles, design characters, or place captions manually. On **one single command**, the agent autonomously builds the entire production package and pauses **ONLY ONCE** at the lightweight **1-Click Validation Gate** (unless the user says `"auto-render"` / `"diretso render"`):

### What the AI Generates Automatically Before Asking `"Approve / Tweak?"`:
1. **Category Badge & Viral Concept**: Confirms `Category 1: Roblox 3D Story Reel` or `Category 2: Stylized 3D Diorama & Simulation Explainer` + 3 high-CTR title/thumbnail hooks (with #1 pre-selected).
2. **Cast & World Lock**: Recurring Hero spec (`Kuya Avatar` for Cat 2; `Locked Blocky R6 Hero` for Cat 1) + environment & `#0E2A47` / `#D5D0C8` simulation stage.
3. **Complete Ready-to-Voice Script**: Word-counted, phonetically normalized for Taglish/English TTS, with micro-pause and emotion markers already embedded.
4. **Shot-by-Shot Camera & Foley Table**: Exact camera rig IDs, FOVs, HUD badges/stickers, and 4-bus SFX triggers.

Once the user replies **`"Go"` / `"Approved"`** (or drops in their ElevenLabs `.mp3` voiceover), the AI executes the entire 3D build, caption sync, `-14 LUFS` audio mix, QA bug scan, and final `.mp4` (plus optional CapCut draft!) without further hand-holding.

---

## 2. CapCut "Without Opening Timeline" Automation (`draft_content.json` + Self-Learning Diff)

From Reference Video #4 (*"Claude Edited My Entire Video Without Opening CapCut Timeline"*):

### Two Ways to Edit Without Touching a Timeline:
1. **Direct Code-to-MP4 (`Remotion / Three.js / Blender + FFmpeg`)**:
   - Bypasses manual NLE timelines completely: renders 3D frames, composites journalistic HUD pills / leader lines / sentence-case semantic captions (`Category 2`) or 1-word pop captions + stickers (`Category 1`), and mixes 4-bus `-14 LUFS` audio directly into `final_captioned.mp4` + `final_clean.mp4` + `captions_alpha.mov`.
2. **Automated CapCut Desktop Project Generator (`draft_content.json` & `draft_meta_info.json`)**:
   - When the user wants an **editable CapCut Desktop project**, generate a self-contained CapCut draft folder (`<DraftName>/draft_content.json` + `assets/`) with pre-cut media tracks (`V1` 3D scenes, `V2` overlays, `V3` synced subtitles from `words.json`, `A1` voiceover, `A2` SFX cues, `A3` ducked BGM) and `Ease Out 3` (`cubic-bezier(0.16, 1, 0.3, 1)`) keyframes already written in JSON!
   - **Self-Learning Memory Loop**: If the user tweaks a text position or cut timing in CapCut and says *"Tingnan mo yung binago ko sa project at tandaan mo next time"*, diff the updated `draft_content.json` against the generated one and save their preference into `project/style_memory.json`!

---

## 3. Mandatory Automated 3D & Camera QA Checkers (Zero Embarrassing Glitches!)

Before delivering ANY rendered video in either category, run these **6 Automated Quality Checks**:

1. **Black / Occluded Frame Check**: Scan rendered stills/frames for mean luminance `< 8` or camera clipping inside walls, fences, trees, or hat stacks. Move obstructing crowd/props out of the camera frustum cone.
2. **Back-of-Head / Framing Check**: Except on deliberate `OTS Follow` shots, characters speaking or reacting MUST face toward the camera (`dot(charForward, toCamera) > 0.35`). In `9:16` vertical, verify head + upper torso + rule-prop stay inside `X: 12%..88%`, `Y: 14%..78%`.
3. **Mesh Intersection & Ground Contact Check**: Feet, tires, and buildings must rest cleanly on `Y = groundHeight` (zero floating sidewalks, zero arms poking through walls, zero pedestrians walking through cars).
4. **Safe-Zone Typography & HUD Collision Check**:
   - Top HUD pills (`Y: 175–310`), 3D leader-line cards (`Y: 450–1150`), and lower-third captions (`Y: 1320–1490`) must NEVER overlap each other or enter the platform UI dead zones (`top < 150px`, `right > 980px`, `bottom > 1560px`).
5. **Word-Sync Accuracy Check (`words.json`)**: Verify total video duration matches `voiceover_duration + 0.6s tail` and every caption word onset matches `words.json` within `±1 frame` (`16–33ms`).
6. **EBU R128 Loudness Verification**: Verify final muxed MP4 measures **`-14.0 ± 0.5 LUFS` Integrated**, **`True Peak <= -1.0 dBTP`**, and clear vocal intelligibility over ducked BGM.
