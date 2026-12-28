# Universal 3D Diorama Engine & Locked Brand Theme (`Remotion + Three.js`)

This technical architecture ensures every video you generate—regardless of topic—shares the **exact same camera lens, lighting rig, clay material shaders, 2-line hook headline component, 3D cutaway shader, and karaoke caption renderer**.

---

## 1. The Master Brand Theme (`src/theme/brandTheme.ts`)

Copy this unchanged into every project. **Only `episodeData.ts` and scene props change per topic!**

```ts
export const BRAND_THEME = {
  video: {
    width: 1080,
    height: 1920,
    fps: 30,
  },
  palette: {
    // Locked Typography Colors (Matches all 4 Reference Thumbnails)
    titleLine1: "#FFFFFF",
    titleLine2: "#FFD13B",        // Signature Warm Yellow Punchword
    titleStroke: "#0D1B2A",       // Deep Navy 10px Outline & Hard Drop Shadow
    badgeBg: "#FFFFFF",
    badgeText: "#0F172A",

    // Semantic Explainer Accents (Only animate/highlight the active focal point!)
    focusYellow: "#FFD13B",
    solutionGreen: "#22C55E",
    problemRed: "#EF4444",
    flowBlue: "#38BDF8",
    neutralMuted: "#94A3B8",

    // Diorama World Surfaces
    skyDayTop: "#6E99D6",
    skyDayHorizon: "#E4F0FF",
    skyStormTop: "#64748B",
    skyStormHorizon: "#CBD5E1",
    roomNightWall: "#1D354C",
    asphalt: "#323842",
    sidewalkConcrete: "#D6DCE5",
    soilCrossSection: "#6E4E3A",
    warmWoodDesk: "#C98A4B",

    // Recurring Character ("Kuya Avatar")
    skinWarmTan: "#C68E65",
    hairDark: "#231F20",
  },
  fonts: {
    headline: "'Montserrat', 'Archivo Black', 'Inter', sans-serif",
    body: "'Plus Jakarta Sans', 'Inter', sans-serif",
    mono: "'JetBrains Mono', monospace",
  },
  camera: {
    fov: 38, // Slight telephoto 38deg FOV gives that crisp miniature architectural diorama feel!
  },
  springs: {
    headlinePop: { stiffness: 280, damping: 20, mass: 0.75 },
    propReveal: { stiffness: 200, damping: 22, mass: 0.95 },
    dioramaMorph: { stiffness: 120, damping: 24, mass: 1.25 },
    cameraGlide: { stiffness: 80, damping: 26, mass: 1.5 },
  },
} as const;
```

> **Why `fov: 38` is critical**: Amateur 3D scenes use `fov: 60–75`, which distorts characters and looks like a cheap mobile game. Using `fov: 35–40` compresses perspective slightly so streets, buildings, rooms, and characters look like a **tactile Pixar/architectural miniature diorama**, matching the reference thumbnails.

---

## 2. Reusable 3D Modular Building Blocks (`src/components/diorama/`)

Build your studio folder once with these **7 universal components**, then remix them infinitely for any niche:

1. **`DioramaStage.tsx` (Locked Lighting + Ground Cutaway Base)**
   - Sets up `ACESFilmicToneMapping`, `PCFSoftShadowMap`, `DirectionalLight` warm sun (`#FFF4E0`, intensity `2.35`, `2048x2048` shadow map), `HemisphereLight` (`#CFE6FF` / `#6B7280`), and subtle back rim light.
   - Includes an optional **Cross-Section Base Block** (`soil + concrete curb`) so whenever the camera tilts down, you see the signature underground diorama slice (pipes, roots, cables, foundations, or hidden mechanics).

2. **`KuyaAvatar.tsx` (Recurring Protagonist Rig)**
   - Parametric stylized character with modular props (`shirtColor`, `hasBackpack`, `hasIDCard`, `hasUmbrella`, `hasHelmet`, `pose`: `"idle" | "shrug" | "searching" | "walking" | "desk_typing" | "pointing"`).
   - Subtle idle breathing (`Math.sin(frame / 18) * 0.015`) + occasional blink every `95 frames` so he feels alive even while holding a pose.

3. **`XRayCutawayGroup.tsx` (Universal Inside-Out Explainer Wrapper)**
   - Wraps *any* 3D object (a house, bank ATM, smartphone, cloud server, human heart model, aircon, or vehicle).
   - Accepts `xrayProgress` (`0 -> 1` via `spring()`): smoothly fades `outerShell` material to `opacity: 0.16, depthWrite: false` while illuminating `innerMechanism` with `#FFD13B` or `#38BDF8`.

4. **`FlowParticles3D.tsx` (Universal Flow Visualizer)**
   - Animates instanced 3D spheres/blocks/arrows along any 3D curve (`CatmullRomCurve3`):
     - Blue droplets = rain / water / coolant / blood flow
     - Gold blocks = money / budget / taxes / electricity kWh
     - Glowing cyan pulses = internet packets / GPS signals / nerve impulses

5. **`WorldDimensionTape.tsx` & `FloatingPin3D.tsx`**
   - Renders physical 3D measurement bars right on the floor/object (`<-- 1.5m MINIMUM -->`, `₱12,500 / BUWAN`, `112 KG`) and chunky glossy 3D pins (`?`, `!`, `✓`, `✕`) that cast shadows onto the scene.

6. **`HookTitleCard.tsx` (Locked 0.0s–2.2s Top Headline)**
   - Renders Line 1 (`#FFFFFF`), Line 2 (`#FFD13B`), `#0D1B2A` `10px` stroke + drop shadow, and optional white rounded pill sub-badge with a 5-frame staggered spring entrance and 10-frame brisk exit.

7. **`KaraokeCaptions.tsx` (Locked `words.json` Lower-Third)**
   - Groups `words.json` into 3–4 word phrases at `Y: 1390`, highlighting the currently spoken word in `#FFD13B` with a `1.08x` scale pop.

---

## 3. Data-Driven Episode Architecture (Change Topic in 1 File!)

Structure every video so **90% of the visual engine stays untouched** and each new episode is just a clean scene config:

```text
universal-studio/
├── public/
│   ├── audio/
│   │   ├── voiceover.wav        # Cloned reference voice
│   │   ├── words.json           # Frame-accurate Whisper word timestamps
│   │   └── master_mix.wav       # Final -14 LUFS 4-bus audio (VO + Foley + BGM)
│   └── models/                  # Optional reusable .glb props
├── src/
│   ├── theme/brandTheme.ts      # NEVER CHANGES (Locked visual identity!)
│   ├── components/
│   │   ├── overlay/             # HookTitleCard.tsx, KaraokeCaptions.tsx, StatBadge.tsx
│   │   └── diorama/             # DioramaStage.tsx, KuyaAvatar.tsx, XRayCutawayGroup.tsx, FlowParticles3D.tsx
│   └── episodes/
│       ├── ep01_flood_court/    # Topic 1: Urban / Drainage
│       ├── ep02_electric_bill/  # Topic 2: Money / Home Utility
│       ├── ep03_text_scam/      # Topic 3: Tech / Cybersecurity
│       └── ep04_honda_click/    # Topic 4: Vehicles / How-To
```

---

## 4. Headless Render & Still Inspection Commands

```bash
# 1. Fast Still Check (Inspect Frame 15 Hook Thumbnail + Key Cutaway Frames FIRST!)
for f in 15 120 360 720 1080; do
  npx remotion still src/index.ts CurrentEpisode out/check_${f}.png --frame=$f --gl=angle
done

# 2. Full 1080x1920 @ 30fps Production Render
npx remotion render src/index.ts CurrentEpisode out/video_raw.mp4 \
  --codec=h264 --crf=17 --pixel-format=yuv420p --gl=angle

# 3. Mux with -14 LUFS Mastered 4-Bus Audio Stem
ffmpeg -y -i out/video_raw.mp4 -i public/audio/master_mix.wav \
  -c:v copy -c:a aac -b:a 320k -map 0:v:0 -map 1:a:0 -shortest out/final_episode.mp4
```
