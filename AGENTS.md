# Omni AI Studio — Master Auto-Routing Workspace Rules

Whenever the user requests ANY project in this workspace or project, automatically chain the matching specialized skills via `omni-master-router`:

1. **Viral 3D & 2.5D Video Production (3 Distinct Categories)**:
   - **Category 1 (Roblox R6 60fps Stories — `"In This Town..."`)**: `omni-master-router` -> `autonomous-viral-3d-studio` + `threejs-3d-engine`.
   - **Category 2 (Stylized 3D Clay/Diorama & Blueprint Simulation — `"Sana Ganito"` / Vehicles / Systems)**: `omni-master-router` -> `autonomous-viral-3d-studio` (+ `vehicle-3d-explainer-studio` for motor/car/truck) + `threejs-3d-engine`.
   - **Category 3 (Cinematic Soft 2.5D Vector Stories — `"Aklatan Ni Jarvis"` Deaf-Readable Edition, VO 0 dB / SFX -11 dB / BGM -17 dB, 0 `.zip` needed)**: `omni-master-router` -> `cinematic-25d-story-studio`.
2. **Photorealistic Cinema / AI Video / Image / B-Roll / Higgsfield**:
   - `omni-master-router` -> `higgsfield-studio` (`@higgsfield/cli`, Cinema Studio 3.5, Seedance 2.5, Kling 3.0, Soul V2, Nano Banana Pro).
3. **Websites, Mobile Apps (iOS/Android/PWA), Dashboards & System Applications (incl. Andromeda Studio)**:
   - `omni-master-router` -> `modern-web-guidance` (run first) + `ui-ux-pro-max` + `design-taste-frontend` + `impeccable` (`distill` + `craft-floor`) + `unslop`.
4. **Andromeda Studio Hub Auto-Display Rule**:
   - Every time the user requests ANY website, app, or video in this workspace:
     1. Build it in `andromeda-studio/projects/<slug>/` using the matching skills above.
     2. Write `andromeda-studio/projects/<slug>/project.json` (`title`, `type`: `"website"|"app"|"video"`, `entry`, `updatedAt`, `logs[]`, `files[]`, `stack[]`, `checks[]`) and update `andromeda-studio/projects/index.json`.
     3. Browser-test desktop and mobile before marking any QA check `"pass"`.
     4. Push to GitHub `main` (auto-deploys to `https://andromeda-studio-delta.vercel.app/`).
     5. Report honestly what worked and what failed.
