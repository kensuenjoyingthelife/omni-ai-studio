---
name: threejs-3d-engine
description: >-
  Global Official Three.js (threejs.org / mrdoob/three.js) 3D WebGL & WebGPU Engine
  Skill for ALL new projects, websites, interactive 3D apps, games, product configurators,
  and 9:16/16:9 3D video renderers. Auto-scaffolds Three.js r188+ with all JSM Addons
  (GLTFLoader, DRACOLoader, OrbitControls, EffectComposer, OutlinePass, GTAOPass,
  UnrealBloomPass, RoomEnvironment, CSS2DRenderer) and Headless Chromium WebGL -> FFmpeg
  MP4 export in any clean workspace. Activate whenever the user asks for Three.js, 3D
  web apps, 3D product showcases, interactive 3D scenes, or 3D video rendering in any project.
---

# Global Three.js 3D Engine (`threejs-3d-engine`)

Official `threejs.org` (`github.com/mrdoob/three.js`) portable studio skill—available automatically across **every new conversation and every new project**.

## 1. Zero-Setup Auto-Bootstrap in Any New Project / Clean VM

Whenever a new workspace does not yet have `three` installed, run the bundled bootstrap script first:
- Run `bash scripts/bootstrap_threejs.sh <project_dir>` (or `npm install three @types/three`).
- Never use deprecated CommonJS `require('three')`; always use ES Modules (`import * as THREE from 'three'` and `import { ... } from 'three/addons/...'`).

## 2. Full Official `mrdoob/three.js` JSM Addons Arsenal

Always import official addons from `three/addons/` (`three/examples/jsm/`):

1. **Real 3D Models & Compression**:
   - `GLTFLoader` (`three/addons/loaders/GLTFLoader.js`) + `DRACOLoader` (`three/addons/loaders/DRACOLoader.js`) for `.glb` / `.gltf` vehicles, characters, architecture, and props.
   - `RGBELoader` / `RoomEnvironment` (`three/addons/environments/RoomEnvironment.js`) with `PMREMGenerator` for realistic studio reflections (`scene.environment = pmrem.fromScene(new RoomEnvironment()).texture`).
2. **Cinematic Post-Processing (`EffectComposer`)**:
   - `RenderPass` -> `GTAOPass` (soft architectural ambient occlusion shadows like *"Sana Ganito"*) -> `OutlinePass` (crisp cel-shaded ink outlines like *"Alam mo ba?"*) -> `UnrealBloomPass` (subtle LED headlights, screens, & HUD glow) -> `OutputPass`.
3. **Interactive Web & App Controls**:
   - `OrbitControls`, `MapControls`, `TransformControls`, and `CSS2DRenderer` / `CSS3DRenderer` for crisp HTML/DOM callout pins anchored to 3D world coordinates (`vector3.project(camera)`).
4. **Deterministic Headless 3D Video Rendering (`1080x1920` / `1920x1080` MP4)**:
   - Expose `window.renderFrame = (frame) => { ... renderer.render(scene, camera); };` and `window.__READY = true;`.
   - Launch Playwright Chromium over a local `http.server` with `--use-gl=angle --use-angle=swiftshader --enable-webgl --ignore-gpu-blocklist` so WebGL2 shaders, shadows, and post-processing render identically on cloud VMs without a physical GPU, then encode with `ffmpeg -c:v libx264 -crf 18 -pix_fmt yuv420p`.

## 3. Non-Negotiable Three.js Craft Rules

- **Color Management**: Always set `renderer.outputColorSpace = THREE.SRGBColorSpace;`, `renderer.toneMapping = THREE.ACESFilmicToneMapping;`, and `tex.colorSpace = THREE.SRGBColorSpace;` on color/albedo textures.
- **Shadow Quality**: Enable `renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;`, configure tight directional shadow frustums (`2048x2048`), and set `sun.shadow.bias = -0.0015; sun.shadow.normalBias = 0.03;` so surfaces never suffer from shadow acne striping.
- **Diorama Focal Length**: Use `FOV 28°–38°` for miniature architectural/product dioramas; `FOV 45°–52°` for dynamic first-person or Roblox action shots.
- **Memory & Disposal**: On React/SPA websites and mobile webviews, cap `renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))` and dispose geometries, materials, and render targets on unmount.
