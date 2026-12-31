# Omni AI Studio & Andromeda v4.0 — Real-Live Auto-Routing Workspace Rules

Whenever the user requests ANY project in this workspace, **NEVER invent fake/mock demo scenarios**; execute the real task and stream every real step live into **Andromeda**:

1. **Viral 3D & 2.5D Video Production (`VIDEO EDITOR STUDIO` — 5 Engines)**:
   - **Pinoy 3D Toon Comedy Shorts (`"GUTOM NA KO!"` Remotion + Three.js, Anton 78px captions @ y=70%, numpy SFX)**: `omni-master-router` -> `pinoy-3d-comedy-short`.
   - **Cinematic Soft 2.5D Vector Stories (`"Aklatan Ni Jarvis"` Deaf-Readable Edition, VO 0 dB / SFX -11 dB / BGM -17 dB)**: `omni-master-router` -> `cinematic-25d-story-studio`.
   - **Stylized 3D Clay/Diorama & Blueprint Simulation (`"Sana Ganito"` / Vehicles / Systems)**: `omni-master-router` -> `autonomous-viral-3d-studio` (+ `vehicle-3d-explainer-studio` for motor/car/truck) + `threejs-3d-engine`.
   - **Roblox R6 60fps Stories (`"In This Town..."`)**: `omni-master-router` -> `autonomous-viral-3d-studio` + `threejs-3d-engine`.
   - **Photorealistic AI Cinema / B-Roll / Soul ID Lock**: `omni-master-router` -> `higgsfield-studio`.
2. **Websites, Mobile Apps (iOS/Android/PWA) & Enterprise System Apps (`APPLICATION STUDIO`)**:
   - `omni-master-router` -> `modern-web-guidance` (first) + `ui-ux-pro-max` + `design-taste-frontend` + `impeccable` (`distill` + `craft-floor`) + `unslop`.
3. **Andromeda live sync (replaces the old `live_state.json` + push-to-`main` rule)**:
   - **Never push to `main`.** Work on `review/<slug>`. A release needs the owner's `Approve Release`.
   - **Never commit logs, diffs, `live_state.json`, `.env`, keys, or private data.** Events go through the hooks in `.agents/` to Supabase.
   - **Never create fake or demo data.** No data means an empty state.
   - MP4 files do not go in git. Keep them on the PC; upload only files of 50 MB or less to the private `videos` bucket. Do not lower quality to fit.

4. **Before changing any file**:
   - Restate the request, show a before/after flowchart and a mockup of changed screens, suggest a better option if there is one, then wait for `Approve Plan`.
   - All UI text is simple formal English. Talk to the owner in Taglish.
   - `Approve Plan` allows building. `Approve Release` allows merging to `main`. One never counts as the other.

5. **Proof**:
   - A command is successful only with a result event, no denied action, and the expected change. Exit code 0 alone is not proof.
   - `PASS` only with evidence; otherwise `NOT TESTED`.
