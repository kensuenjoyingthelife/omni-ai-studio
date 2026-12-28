# 3D Motion & Code-Driven Video Pipeline (`Remotion + Three.js / Headless WebGL`)

This reference teaches the agent how to build deterministic, editable 3D stylized explainer videos (zero melting diffusion artifacts, frame-accurate mechanics, smooth 30/60fps cameras) just like the reference workflows (*Sana Ganito* 3D scenes + *Claude/Agent Code -> Video File* motion studio).

---

## 1. Visual Design Tokens (`src/theme.ts`)

Never inline random colors or linear easings. Lock every project to a single cohesive design system:

```ts
export const THEME = {
  canvas: {
    width: 1080,
    height: 1920,
    fps: 30,
  },
  colors: {
    headlineWhite: "#FFFFFF",
    headlineYellow: "#FFD13B",    // Signature punchword yellow
    strokeNavy: "#0D1B2A",        // Thick 8-10px cartoon/editorial outline
    pillBg: "#FFFFFF",
    pillText: "#0F172A",
    highlightActive: "#FFD13B",   // Active mechanical part / active word
    safeGreen: "#22C55E",         // Correct input / normal PSI / safe braking
    dangerRed: "#EF4444",         // Brake overheat / blind spot / overload warning
    infoBlue: "#38BDF8",          // Airflow / coolant / engine braking flow
    asphalt: "#2B303A",
    concrete: "#CBD5E1",
    skyTop: "#6495ED",
    skyHorizon: "#DCEEFF",
  },
  typography: {
    displayFont: "'Montserrat', 'Archivo Black', 'Inter', sans-serif",
    uiFont: "'Inter', 'Plus Jakarta Sans', sans-serif",
    monoFont: "'JetBrains Mono', monospace",
  },
  springs: {
    snappyPop: { stiffness: 260, damping: 20, mass: 0.8 },   // Text badges & arrows
    mechanical: { stiffness: 180, damping: 22, mass: 1.0 },  // Levers, pedals, needles
    cameraMove: { stiffness: 90, damping: 24, mass: 1.4 },   // Smooth dolly & orbit
  },
} as const;
```

---

## 2. Stylized 3D "Clay / Diorama" Material Recipe (Three.js / R3F / Blender)

To match the friendly, tactile 3D look of the reference thumbnails (matte rounded characters, crisp roads, clean readable vehicles without noisy photorealistic clutter):

### Three.js / React Three Fiber (`@remotion/three`)
- **Renderer Settings**:
  - `shadows = true` (`THREE.PCFSoftShadowMap`)
  - `toneMapping = THREE.ACESFilmicToneMapping`
  - `toneMappingExposure = 1.08`
- **3-Point Diorama Lighting**:
  1. `DirectionalLight` (Sun Key): color `#FFF5E4`, intensity `2.4`, position `[12, 22, 14]`, `castShadow = true`, `shadow-mapSize = [2048, 2048]`, `shadow-bias = -0.0003`.
  2. `HemisphereLight` (Sky/Ground Bounce): sky `#CFE6FF`, ground `#6B7280`, intensity `0.95`.
  3. `DirectionalLight` (Rim Light): color `#E0F2FE`, intensity `0.7`, position `[-10, 10, -12]` to separate dark tires and helmets from asphalt.
- **Clay / Matte Vinyl Material**:
  ```tsx
  <meshStandardMaterial
    color={baseColor}
    roughness={0.72}
    metalness={0.05}
    envMapIntensity={0.45}
  />
  ```
- **X-Ray Cutaway Material** (for showing internal engine oil, CVT belt, brake caliper, or truck air tank):
  - Outer shell switches smoothly (`spring()`) from `opacity: 1.0` to `opacity: 0.18, transparent: true, depthWrite: false`, while internal active components glow with `emissive="#FFD13B"` (`emissiveIntensity: 0.45`).

---

## 3. Project Architecture (Remotion + `@remotion/three`)

```text
vehicle-explainer-project/
├── public/
│   ├── audio/
│   │   ├── voiceover.wav        # Cloned reference voiceover
│   │   ├── words.json           # Whisper frame-accurate word timestamps
│   │   └── sfx/                 # Mechanical foley & subtle music bed
│   └── models/                  # Optional .glb/.gltf (Honda Click, Sedan, Truck) or procedural rigs
├── src/
│   ├── index.ts                 # registerRoot()
│   ├── Root.tsx                 # 1080x1920 @ 30fps Composition
│   ├── theme.ts                 # Locked colors, fonts, spring presets
│   ├── story.ts                 # Master timeline mapped to words.json timestamps
│   ├── components/
│   │   ├── HookHeadline.tsx     # Top 2-line White + Yellow heavy outlined title + pill
│   │   ├── KaraokeCaptions.tsx  # Lower-third 3-word pop captions synced to words.json
│   │   ├── CalloutArrow3D.tsx   # 3D -> 2D projected label & animated pointer
│   │   ├── HudGauges.tsx        # Speed, RPM, Incline °, Brake %, Weight kg
│   │   └── rigs/
│   │       ├── ScooterRig.tsx   # Handlebar, levers, throttle, forks, wheels, CVT cutaway
│   │       ├── CarRig.tsx       # Steering, pedals, gear shifter, suspension, blind-spot cones
│   │       └── TruckRig.tsx     # Air PSI gauge, trailer pivot, exhaust brake, CoG load box
│   └── scenes/
│       ├── Scene01Hook.tsx
│       ├── Scene02StartSequence.tsx
│       ├── Scene03Maneuvers.tsx # Ahon, Lusong, Kaliwa, Kanan
│       └── Scene04Maintenance.tsx
```

### Quick Scaffold Commands
```bash
mkdir -p vehicle-video && cd vehicle-video
npm init -y
npm install remotion @remotion/cli @remotion/three @remotion/transitions three @react-three/fiber @react-three/drei react react-dom
npm install -D typescript @types/react @types/three
```

---

## 4. Critical Motion Choreography Patterns

### A. Easing Helpers (`src/story.ts`)
Never move anything linearly:
```ts
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const easeOutQuart = (x: number) => 1 - (1 - clamp01(x)) ** 4;
export const easeInOutCubic = (x: number) => {
  const u = clamp01(x);
  return u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2;
};
```

### B. Signature Top Title Card (`HookHeadline.tsx`)
Replicates the exact reference thumbnail & 0–2.5s hook typography:
- `fontWeight: 900`, `textTransform: "uppercase"`, `lineHeight: 1.02`, `letterSpacing: "-0.02em"`.
- `WebkitTextStroke: "10px #0D1B2A"`, `paintOrder: "stroke fill"`, `filter: "drop-shadow(0px 8px 0px #0D1B2A)"`.
- Line 1 enters at `frame 0` (`scale 0.85 -> 1.0`, `translateY 24 -> 0` via `snappyPop` spring).
- Line 2 (`#FFD13B`) enters at `frame 5` (staggered by 5 frames!).
- Pill badge (`TAFT / HONDA CLICK • 3D`) enters at `frame 10`.

### C. Vehicle Physics Equations (Must Be Accurate in Code!)
1. **Uphill (`Ahon`) & Downhill (`Lusong`) Pitch**:
   - Road ramp incline `theta` (e.g., `+15°` uphill, `-15°` downhill).
   - Weight transfer vector arrow shifts toward rear axle by `Delta = h_cog * tan(theta)` on uphill, and toward front axle under downhill braking.
   - Visually compress rear suspension by `15–25%` on uphill acceleration; compress front telescopic forks by `25–35%` under front braking.
2. **Cornering (`Paliko Kaliwa / Kanan`)**:
   - **Motorcycle**: Lean angle `phi = atan(v^2 / (g * R))` (`12°–20°` visual lean toward inside of turn) + colored sightline beam from rider's helmet eyes looking **through the exit of the curve** (teaching *"tingin sa pupuntahan, hindi sa gulong"*).
   - **Truck Wide Turn (`Off-Tracking`)**: Rear trailer wheels track inside the front tractor path. Draw a red danger zone (`#EF4444` translucent ground polygon) on the inside curb blind spot so viewers immediately understand why trucks swing wide before turning right.
3. **3D-to-2D Callout Anchoring**:
   - Project 3D bone/part world coordinates (`brakeLeverPos`, `sideStandPos`, `oilDipstickPos`) or position clean `<Html center>` / SVG leader lines so arrows point **precisely** to the part being discussed, never floating vaguely in space.

---

## 5. Rendering & Headless Browser Reliability

```bash
# Full quality vertical MP4 render
npx remotion render src/index.ts VehicleExplainer out/final_raw.mp4 \
  --codec h264 \
  --crf 17 \
  --pixel-format yuv420p \
  --gl angle
```
- **WebGL Flag**: Always pass `--gl angle` or `--gl swangle` in headless Linux/cloud environments so Three.js shaders and shadows render identically without a physical GPU display.
- **Half-Size Fast Iteration**: During scene tweaks, render only the modified frame range at `--scale 0.5` (`--frames=90-180`), inspect stills, then run full `1080x1920` once at the end.
