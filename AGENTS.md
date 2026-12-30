# Omni AI Studio & Andromeda Studio — Master Workspace Rules

Whenever the user requests ANY project in this workspace, automatically chain the matching specialized skills via `omni-master-router`:

1. **Viral 3D & 2.5D Video Production (5 Engines)**:
   - **Pinoy 3D Toon Comedy Shorts (`"GUTOM NA KO!"`)**: `omni-master-router` -> `pinoy-3d-comedy-short`.
   - **Cinematic Soft 2.5D Vector Stories (`"Aklatan Ni Jarvis"`)**: `omni-master-router` -> `cinematic-25d-story-studio`.
   - **Stylized 3D Clay/Diorama & Blueprint Simulation (`"Sana Ganito"` / Vehicles / Systems)**: `omni-master-router` -> `autonomous-viral-3d-studio` (+ `vehicle-3d-explainer-studio`) + `threejs-3d-engine`.
   - **Roblox R6 60fps Stories (`"In This Town..."`)**: `omni-master-router` -> `autonomous-viral-3d-studio` + `threejs-3d-engine`.
   - **Photorealistic AI Cinema / B-Roll / Soul ID Lock**: `omni-master-router` -> `higgsfield-studio`.
2. **Websites, Mobile Apps (iOS/Android/PWA) & System Apps**:
   - `omni-master-router` -> `modern-web-guidance` (first) + `ui-ux-pro-max` + `design-taste-frontend` + `impeccable` (`distill` + `craft-floor`) + `unslop`.

---

## Section 2 — STRICT RULES (Andromeda Studio)
- Lahat ng ipinapakita ay galing sa totoong events, database (Supabase), o `project.json`.
- Bawal ang fake, simulated, demo, o hardcoded na data, progress bar, token count, o animation.
- Walang data = empty state: `WALANG ACTIVE PROJECT`, `WALANG LOGS`, `WALANG STACK`, `WALANG QA CHECKS`, gray dots.
- Button na hindi pa gumagana = huwag ipakita.
- `SIGNED OFF` lang kapag may checks at `pass` lahat pagkatapos talagang i-test. Kung may fail: `N FAIL`, nasa unahan.
- Labels at live content lang. Tab title: `Andromeda`.
- Walang fake `localStorage` state o `/api/state`. Huwag i-cache sa `sw.js` ang `/projects/`, `*.json`, o Supabase requests.
- Mockup lang ang puwedeng may sample na laman. May label itong `MOCKUP — HINDI PA GAWA` at hindi kailanman ipapakita bilang totoong data.

---

## Section 6 — Flow ng bawat utos (PM lang ang kausap ng user)
1. **Bago gumalaw ng code**:
   - Basahin muna ang existing code at data. Itanong lang ang hindi makita roon. Huwag manghula.
2. **Plan Screen (sa site at sa chat)**:
   - Laging kasama: (1) Buong message ng user eksakto, (2) Pagkaintindi (problema, gagawin, hindi gagalawin), (3) Flowchart (Mermaid: ngayon vs pagkatapos), (4) Mockup ng screen na magbabago at gagawin ng bawat button, (5) Maikling listahan ng agents, task, at acceptance checks.
   - Buttons: `Sang-ayon` / `Baguhin` (may comment). Sa chat, `GO` ang katumbas ng `Sang-ayon`.
3. **Pag-apruba**:
   - Walang build hangga't walang `Sang-ayon` / `GO`. Kapag nagbago ang plan, hingi ulit.
   - Huwag magdagdag ng feature na hindi hiningi o inaprubahan.
4. **Pagkatapos ng GO**:
   - Gumawa sa branch `review/<slug>`, hindi sa `main`.
   - QA at Security: mag-test at maglagay ng ebidensya (screenshot, command output). Fail = balik sa gumawa (max 3x), saka iulat.
   - Pass = i-push ang review branch (Vercel preview). `Approve` lang ng user ang magme-merge sa `main`.
   - Tapos na project: isulat din sa `andromeda-studio/projects/<slug>/project.json` at `andromeda-studio/projects/index.json`.

---

## Section 7 — UI at UX (Restored Andromeda Obsidian Theme & 4-Cam Setup)
- **Theme (pinned sa `andromeda-studio/DESIGN.md`)**:
  - Obsidian monochrome: background `#09090B`, panels `#101012`, surface `#16161A`, border `#242429`, primary ink `#FFFFFF`, silver `#A1A1AA`, dim `#71717A`, sharp `2px` radius, `Anton` display + crisp Sans/Mono.
  - Status (kulay **at** salita): gray = wala/idle, amber `#F59E0B` = pending/working, red `#EF4444` = fail/offline, green `#22C55E` = pass/ready.
- **Madaling intindihin at gamitin**:
  - Simpleng salita, walang jargon, walang clutter. Laging kita sa taas ang project, status, at susunod na gagawin.
  - 4-Camera setup (`CAM 01 Preview`, `CAM 02 Code & Logs`, `CAM 03 Tech Stack`, `CAM 04 QA Gate`) + Plan view; malinaw na buttons (`>= 44px` touch target).
  - Mobile `375px`: 1 column, 2x2 gate bar, walang horizontal overflow, walang fixed bottom bar.
