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
3. **Andromeda v4.0 Zero-Mock Live Sync Protocol (`agy-push.mjs` -> `live_state.json` + SSE `/api/stream`)**:
   - **NEVER create fake demo projects** (e.g., no fake coffee shops, no hardcoded logs/cursors). When no task is active, Andromeda stays in **`IDLE — WAITING FOR ANTIGRAVITY TASK`**.
   - On every real user task, push live events via `node andromeda-studio/agy-push.mjs '<json>'`:
     1. **Start**: `{ "studio": "video"|"app", "status": "running", "task": "...", "activeAgent": "..." }`
     2. **Progress**: stream real `terminalLine`, real `filesChanged` / `readFiles`, real `preview` (relative `./projects/<slug>/...` or local file path), and verified `checklistUpdates`.
     3. **Hard-Gate Critic**: run real Playwright DOM/WCAG checks (for Apps) or FFprobe/LUFS + frame contact-sheet checks (for Videos) and push real `critic` results before marking `"status": "done"`.
     4. **Remote Phone/Vercel Sync**: commit updated `andromeda-studio/live_state.json` + real deliverable assets in `andromeda-studio/projects/<slug>/` and push to GitHub `main` so both local SSE (`http://localhost:4173`) and Vercel (`https://andromeda-studio-delta.vercel.app/`) show the exact real output.
