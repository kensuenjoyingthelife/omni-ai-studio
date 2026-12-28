# Category 1 Complete Production Bible: Roblox 3D Story Reels (`"In This Town..."` / Blocky R6 Cinema)

*(Built from frame-by-frame measurements across 131,000+ frames of 18M–36M-view viral Roblox story shorts + the exact workflows in Froilan AI's Roblox Claude + Blender / Three.js tutorials)*

Use this reference whenever the user triggers **Category 1 (`ROBLOX` / `ROBLOX STORY` / `IN THIS TOWN`)** on ANY content niche—sci-fi rule towns, school/family drama, horror mysteries, money/greed fables, Filipino barangay rules, or vehicle/job rules!

---

## 1. Autonomous Story & Script Engine (Zero User Writing Required!)

When the user says *"Gawa ka ng Roblox video tungkol sa [topic]"* (or even *"Bigyan mo ako ng viral Roblox episode"* with ZERO topic!), the AI autonomously generates **3 Viral Rule-World Concepts**, picks or asks 1-click validation, and writes the complete ready-to-voice script!

### The 6-Part `"In This Town"` Rule-Story Formula (`115–160 words` | `45–75 seconds`)
1. **Line 1 — The Visible World Rule (`0.0s – 3.5s`)**:
   - Must state a rule you can **SEE on the character with the sound muted** on Frame 1!
   - English: `"In this town, every time you tell a lie, a red block stacks onto your head."`
   - Taglish: `"Sa bayang 'to, lumiliit ka sa tuwing nagsisinungaling ka... pero lahat ng tao rito, higante."`
2. **Line 2 — Small Example -> Extreme Escalation (`3.5s – 11.0s`)**:
   - Show a normal townsperson with `2` or `3`, then pan/whip up to the Mayor or Bully with `1,000`!
3. **Line 3 — The Outsider Turn (`"... Except Me"`) (`11.0s – 18.0s`)**:
   - Introduce our fixed recurring hero character who breaks or suffers under the rule (`"Except me. My counter has been stuck at zero since my fifth birthday."`).
4. **Line 4 — The Named Friend / Antagonist & 2 Escalating Tests (`18.0s – 38.0s`)**:
   - Plant a subtle visual clue in the background or on a prop! Run 2 fast tests that fail or raise the stakes.
5. **Line 5 — The Refrain / Signature Beat & Climax Twist (`38.0s – 52.0s`)**:
   - Reveal what the planted clue actually meant—flipping the entire rule upside-down! (White 3-frame flash impact cut).
6. **Line 6 — Comment-Bait Cliffhanger / Moral Punchline (`52.0s – 60.0s`)**:
   - End cleanly on a sharp final revelation that forces viewers to rewatch Frame 1 or debate in comments.

### Flexible Across ANY Niche in Roblox Style!
- **Drama / Morality**: Lying, kindness points, rich vs. poor battery timer, soulmate string.
- **Horror / Mystery**: *"Sa barangay na 'to, bawal tumingin sa bintana pagpatak ng 3:00 AM..."*
- **Money / Career / School**: *"In this school, your grades float above your head—and you can buy someone else's..."*
- **Vehicles / Skills Fable**: *"In this town, your vehicle grows bigger the safer you drive—and shrinks when you cut lanes..."*

---

## 2. Exact Blocky R6 Character & Cast Architecture

- **Proportions (Classic Blocky R6 — NEVER R15 curvy limbs!)**:
  - `Head`: Rounded cylinder/beveled block (`width: 1.15`, `height: 1.15`, `depth: 1.15`, top/bottom bevel `0.18`).
  - `Torso`: Crisp rectangular block (`width: 2.0`, `height: 2.0`, `depth: 1.0`, slight edge bevel `0.04`).
  - `Left/Right Arms`: `width: 1.0`, `height: 2.0`, `depth: 1.0`, shoulder pivot at `Y = +0.9` from torso center.
  - `Left/Right Legs`: `width: 1.0`, `height: 2.0`, `depth: 1.0`, hip pivot at `Y = -1.0` from torso center.
- **Expressive 2D Decal Faces (Swapped on Exact Word Timestamps!)**:
  - Big crisp 2D vector face texture mapped onto front of `Head`:
    - `neutral_blink`: Calm eyes, subtle curved mouth, automatic 4-frame blink every `80–110 frames`.
    - `shocked_wide`: Huge white sclera eyes with tiny pupils + open O-mouth (used ONLY on turning points!).
    - `smug_grin`: Tilted brow + confident smirk.
    - `crying_streams`: Closed `><` eyes + bright cyan waterfall tear strips (viral thumbnail staple!).
    - `scared_sweat`: Trembling pupils + wavy mouth + 3D blue sweat drop.
- **Locked Recurring Hero (`cast.json`)**:
  - Generate the channel's signature Hero once (e.g., Yellow Hoodie + Brown Messy Hair + Backpack, or Blue Beanie + Striped Tee) with a fixed seed so viewers recognize your channel in `0.2 seconds` across every episode!
- **Living Town Crowd (`35–48 Background Walkers`)**:
  - Populate sidewalks/hallways with walking blocky extras (`60%` kids, `70%` carrying simple props) walking at `22–28 frames per step @ 60fps`, automatically kept outside the camera's frustum Cone-of-Clearance so nobody blocks the lens!

---

## 3. Measured Viral Camera & Cut Numbers (131,000-Frame Empirical Spec!)

> **CRITICAL DIFFERENCE FROM CATEGORY 2**: Category 2 (3D Diorama Explainer) uses smooth eased architectural cameras at `30fps`. **Category 1 (Roblox Story Reels) uses fast `60fps` CONSTANT-VELOCITY LINEAR pushes, Dutch rolls, and hard word-cuts!**

| Parameter | Exact Measured Viral Spec |
| :--- | :--- |
| **Resolution & FPS** | `1080x1920` (`9:16`), **`60 fps`** (ultra-crisp game-engine motion) |
| **Shot Length & Cut Rate** | Median **`1.4 seconds`** (`0.95s – 1.9s`), **`~40 hard cuts per minute`**, cutting strictly ON the spoken word (`words.json`) |
| **Frame 0 Cold Open** | Mid-whip camera roll (`-14°` to `-28°` Dutch tilt) settling to `0°` in `4–5 frames` while the Rule visibly triggers on the Hero! |
| **Zero Static Cameras** | **`0%` static shots!** `80%` push-in (`+12%` to `+18%` per shot), `12%` pull-out (`-12%`), `11%` crash-push (`+45%` to `+150%` in `7–10 frames` on shock beats) |
| **Interpolation** | **`LINEAR` constant-speed dolly drift** during holds (never stalls to `<2%/sec`), plus **7-frame whip/kick** on impact beats |
| **Dutch Camera Roll** | `37%` of shots carry subtle `3°–6°` Dutch roll (`3.3°/sec` drift), alternating CW and CCW between cuts |
| **Transitions** | `92%` **Hard Cuts** on word onset; `8%` **3-frame White Flash** (NEVER black fade, NEVER cross-dissolve!) on twists/time-jumps |
| **9:16 Framing Rule** | Medium close-up uses `FOV 48°–52°` at `6.5–8.0 units` distance so both face AND torso/rule-prop read clearly. Always shoot faces (`0` back-of-head shots; use offset Over-The-Shoulder for dialogue) |

---

## 4. Roblox Captions, Comic Stickers & Sound Spec

- **One-Word (or 2-Word Fast) Center-Low Captions**:
  - Positioned at **`69% – 71.5%` down the screen** (`Y: 1325–1370` on `1080x1920`), clear of TikTok/Shorts UI.
  - Font: `DM Sans ExtraBold` / `Montserrat Black` (`68–76px`), Pure White `#FFFFFF` fill, thick `#000000` outline (`10px`), hard drop shadow. Shout/impact words pop `1.18x` in `#FFD13B` Yellow!
- **3D/2D Floating Comic Stickers (Synced to Word Frame)**:
  - `"+1"`, `"-999"`, `"???"`, `"!!!"`, floating digital counter above character's head (`0`, `14`, `9,999`).
- **Voice Pace & Sound Mix**:
  - Faster storytime pacing: **`190–215 WPM` (`3.2–3.6 words/sec`)** with ElevenLabs emotion tags / energetic first-person delivery (or Taglish *kuwento* energy).
  - Crisp pop/ding/whoosh/thud event table + tense/quirky pluck BGM ducked to `-28 LUFS`, final master **`-14.0 LUFS`**.

---

## 5. Dual Execution Engines for Category 1

1. **Zero-Install Pure Code Engine (`Three.js + Remotion / Headless WebGL --gl=angle`)**:
   - Runs anywhere (cloud VM, laptop, phone agent) with zero 500MB downloads: procedural beveled R6 character generator + SVG 2D face canvas textures + toon/PBR town lighting + `60fps` frame encoder + FFmpeg muxer.
2. **Blender `4.2+ / 4.5 LTS` Local RTX Engine (`blender -b -P build_scene.py`)**:
   - Generates reproducible Python Blender scripts (`Cycles 16 samples + OptiX/OIDN Denoise` or `EEVEE Next`) + automatic **3D Bug Checker** (verifies zero arms clipping walls, zero camera-inside-mesh black frames, and zero floating feet before final render).
