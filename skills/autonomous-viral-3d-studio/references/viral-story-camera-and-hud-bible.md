# Viral Story Ideation, Camera Rig Choreography, HUD Badges & 2D/3D Hybrid Design Bible
*(Reverse-Engineered Frame-by-Frame from the 3.1M-View / 92K-Reaction Reference Reel)*

This file upgrades your studio from "making a nice 3D animation" to **directing a 3.1M-view viral explainer masterpiece**. Read and apply every rule here BEFORE generating any story, script, 3D scene, UI overlay, or render.

---

## Part 1: AI Viral Idea & Counter-Intuitive Story Architect

Why did *"Paano kung para mabawasan ang traffic sa EDSA, kailangan nating bawasan ang lane?"* get **3.1 Million views**? Because of **5 exact AI Story Engineering Rules**:

### 1. The Paradox Hook + Self-Aware Disarm (`0:00 – 0:07`)
- **Formula**: Propose a counter-intuitive solution to a daily Filipino pain point, then *immediately voice the viewer's skepticism* before they can comment against you:
  - *Reference*: `"Paano kung para mabawasan ang traffic sa EDSA, kailangan nating bawasan ang lane? Parang tanga lang, 'di ba? Subukan natin."`
  - *Vehicle Example*: `"Paano kung sa matarik na lusong, ang pagpiga nang tuloy-tuloy sa preno ang mismong magpapawala ng preno mo? Parang baligtad, 'di ba? Subukan natin sa 3D."`
  - *Money/Utility Example*: `"Paano kung ang pagpatay-bukas mo ng aircon para makatipid... ang dahilan kung bakit ang mahal ng Meralco bill mo? Parang mali, 'di ba? Tingnan natin."`

### 2. Test the Viewer's "Obvious Fix" FIRST (`0:07 – 0:38`)
- Never jump straight to lecturing your solution. Respect the viewer by simulating what *everyone thinks* will solve it (`"Pero gawin muna natin 'yung obvious..."`).
- Show it working briefly (`"Ayan! Mas maluwag. Solved na? Baka sa umpisa lang."`), then zoom out to reveal the hidden systemic trap and give it its **real scientific/technical name** (`Induced Demand`, `Brake Fade`, `Inverter Startup Surge`, `Bus Bunching`, `Lifestyle Creep`) with a real citation (`Pinagkunan: UK Department for Transport, 2018` / `Honda Service Manual` / `DOE`).

### 3. The "Studio Void Isolation Proof" (`0:44 – 1:05`)
- Strip away the busy city/room background! Transition to a **clean studio void** (`#D5D0C8` warm neutral clay studio floor OR `#0E3358` deep blueprint navy) so the math becomes undeniable:
  - Show `30 Kotse` -> dissolve car shells leaving red rectangular floor footprints (`#D96B6B` `2px` outlines) -> reveal `50 Tao` standing inside those footprints -> compress all `50 Tao` into `1 Bus` (`43 nakaupo + 7 nakatayo`) -> hold on the massive empty road left behind!
  - **Universal Adaptation**:
    - *Vehicles*: Isolate 1 scooter/truck on a clean `#D5D0C8` grid floor -> show normal stopping distance box vs. wet-road/overloaded stopping distance box (`+45% haba`).
    - *Finance/Salary*: Isolate `₱20,000` as 20 physical 3D blocks on `#D5D0C8` floor -> lift away blocks one by one leaving red floor outlines for rent, food, interest, commute.

### 4. First-Person Empathy Walk + Wit (`1:08 – 1:25`)
- Put the camera right behind/beside *Kuya Avatar* experiencing the daily struggle (`"Tara, mag-commute tayo. Maglalakad ka sa init, aakyat ng hagdan..."`), and pepper the background 3D buildings with **subtle witty Filipino easter-egg signs** (`"KONDO MALAPIT SA LAHAT (KUNG WALANG TRAFFIC)"`, `"SARDINAS NI LOLA"`, `"PAHINGA MUNA"`, `"GUPITAN NI JUN"`, `"MURA SHOES"`, `"FERRETERIA CRUZ"`). Viewers pause and screenshot these, boosting watch-time and comments!

### 5. The "Life-Math Dot-Matrix Payoff" + Golden-Hour Human Ending (`1:53 – 2:27`)
- **Honest Caveat First**: Admit costs and limits (`"Siyempre, may gastos at kompromiso 'to. Hindi nito biglang mabubura ang..."`).
- **Convert Technical Numbers into Human Life Saved**: Don't just say *"saves 1 hour"* or *"saves ₱100"* or *"prevents 1 breakdown"*. Multiply it across a year (`1 oras x 250 araw ng trabaho = 250 oras -> 10 buong araw at 10 oras ng buhay mo!`) on a **dark slate Dot-Matrix Infographic Card** (`#161E29` background with faint clock/gauge watermark, glowing `#F5C430` yellow grid dots morphing into `#4ADE80` mint-green 24-dot day rings).
- **Golden-Hour Family Scene**: End not on a chart, but in **warm 5:15 PM golden-hour sunlight** (`#FFB067` low-angle sun) showing *Kuya Avatar* arriving home early to his wife and child at the dining table or playing basketball in the street.

---

## Part 2: The Exact 11 Camera Positions & Lens Choreography

Never stay on one camera angle! Cycle purposefully through these **11 exact camera rigs** extracted from the 3.1M-view video:

| # | Camera Position Name | Exact 3D Transform (`Three.js` / `Blender`) | Focal Length / FOV | When to Use |
| :--- | :--- | :--- | :--- | :--- |
| **1** | **Intimate Window Close-Up (Cold Open)** | `pos: [1.4, 1.45, 1.8]`, `lookAt: [0, 1.38, 0]` (shooting *through* bus/room/car window frame in foreground) | `50mm` (`fov: 28°`) | `0:00–0:03` emotional hook on Kuya's tired face with 3D sweat drop before revealing the big world. |
| **2** | **High Corridor Perspective Shot** | `pos: [0, 38, 95]`, `lookAt: [0, 2, -60]`, pitch `-22°` straight down the median/corridor | `45mm` (`fov: 32°`) | `0:03–0:14` grand location reveal (`EDSA-Taft`) and comparing `KASALUKUYAN` vs `HIPOTETIKAL` states in the exact same framing! |
| **3** | **Street-Level 3/4 Storefront Shot** | `pos: [14, 4.5, 22]`, `lookAt: [0, 1.8, 0]`, pitch `-10°` | `38mm` (`fov: 38°`) | Showing pedestrians waiting beside local shops, vehicles passing, or curb-level maneuvers. |
| **4** | **Commuter Side-Profile Tracking (`Waist-Up`)** | `pos: [-2.2, 1.35, 2.6]`, `lookAt: [0.5, 1.3, -2.0]` (green sidewalk railing in foreground) | `42mm` (`fov: 34°`) | Human reaction beat + top-left Live Clock HUD ticking (`1 oras 00 min`). |
| **5** | **Isometric 45° City Network / Macro Drone** | `pos: [85, 95, 85]`, `lookAt: [0, 0, 0]`, pitch `-42°` | `55mm` (`fov: 26°` near-ortho) | Showing big-picture route flows (`Galing sa ibang ruta` animated blue chevrons) or station connections (`LRT-1` <-> `MRT-3` <-> `Busway`). |
| **6** | **90° Top-Down Bird's-Eye (`God's Eye Count`)** | `pos: [0, 65, 0.01]`, `lookAt: [0, 0, 0]`, pitch `-88°` | `50mm` (`fov: 28°`) | Counting units cleanly (`1 -> 30 KOTSE`, lane widths, vehicle turning radius footprints). |
| **7** | **Studio Void Isometric Stage** | `pos: [24, 22, 28]`, `lookAt: [0, 0, 0]` over `#0E3358` navy or `#D5D0C8` warm clay void | `55mm` (`fov: 25°`) | Explaining core laws (`INDUCED DEMAND`) and X-ray capacity proofs (`30 Kotse -> 50 Tao -> 1 Translucent Bus`). |
| **8** | **3rd-Person Over-the-Shoulder (`OTS Follow`)** | `pos: [0, 1.75, 2.4]` locked behind Kuya climbing stairs / riding / driving | `35mm` (`fov: 42°`) | Immersive POV struggle (`Aakyat ng hagdan`, `Ahon sa matarik`, `Pagliko sa kanto`). |
| **9** | **Architectural Cutaway Elevation (`Eye-Level`)** | `pos: [0, 4.2, 14]`, `lookAt: [0, 4.2, 0]` straight-on framing through glass shaft / machine shell | `45mm` (`fov: 32°`) | Showing accessible solutions or internal mechanisms (`Glass Elevator` with wheelchair user & lola, or engine cutaway). |
| **10** | **Full-Screen 2D Data Motion Card** | Pure 2D vector canvas (`1080x1920`, `#161E29` dark slate + `6%` opacity giant background watermark) | 2D Ortho | High-impact math conversions (`250 oras -> 10 araw at 10 oras` glowing dot-matrix grid). |
| **11** | **Doorframe Voyeur Pull-Back & Low-Angle Golden Hour** | Interior: `pos: [3.2, 1.4, 4.5]` pulling back *past* warm wooden doorway wall (`45%` right frame occluded for intimacy!). Exterior: low angle `Y: 1.1m` looking up `+12°` at father & child against basketball hoop | `45mm` (`fov: 32°`) | Emotional human closing (`02:03–02:27`) — guarantees comments, shares, and saves. |

---

## Part 3: Exact 2D Vector HUD, State Badges, Pins & Caption Specs

Look closely at the 3.1M-view frames—it uses **clean, journalistic UI HUD overlays** (not noisy gaming HUDs):

### 1. Top-Left State & Reality Indicator Pill (`X: 72, Y: 175`)
Crucial for viewer trust so they always know what is real vs. simulated:
- **Mode A — `KASALUKUYAN` (Current Reality)**:
  - Dark navy rounded pill (`#16202E`, `opacity: 0.94`, `border-radius: 14px`, `padding: 14px 26px`).
  - Solid sky-blue status dot (`#38BDF8`, `14px` circle) + bold uppercase white text `KASALUKUYAN` (`Inter / Plus Jakarta Sans Bold`, `26px`).
- **Mode B — `HIPOTETIKAL NA SENARYO` / `HIPOTETIKAL NA DISENYO` (Simulation Mode)**:
  - Same `#16202E` dark pill, **PLUS a `2.5px` dashed Warm Yellow border (`#F5C430`, `stroke-dasharray: 6 4`)**!
  - Left icon: Yellow dashed spinning/dotted ring icon (`24px`, `#F5C430`).
  - Line 1: Bold uppercase white `HIPOTETIKAL NA SENARYO` (`25px`).
  - Line 2: Clean regular white/grey subtitle (`20px`, `#CBD5E1`): e.g., `+2 lanes • halimbawang simulation`, `Gamit ang dating lane`, `May kapalit`.

### 2. Top-Left Live Commute / Cost / Spec Timer Pill (`X: 72, Y: 175`)
- `#16202E` dark pill (`border-radius: 18px`, optional dashed `#4ADE80` mint border when showing improved outcome).
- Left: Circular clock/pie progress ring (`48px` diameter; `#F5C430` yellow arc for heavy time/cost, `#4ADE80` mint-green arc for improved time/cost).
- Right stacked text:
  - Small label (`19px`, `#E2E8F0`): `Halimbawang biyahe` / `Hipotetikal na biyahe`
  - Big tabular numerals (`36px` bold white + `24px` unit): **`2`** `oras` **`00`** `min` -> animates live down to **`1`** `oras` **`00`** `min`!

### 3. 3D-Anchored Leader-Line Pointer Cards
- **Anatomy**:
  1. Target point on the 3D road/building/machine gets a **`16px` circle ring** (fill matches card color, **`4px` `#0F172A` dark outline**).
  2. Straight crisp **`4px` leader line** (`#FFFFFF` or card accent color with `#0F172A` outer stroke) connecting the 3D anchor dot to the floating card.
  3. Rounded rectangle label card (`border-radius: 14px`, `padding: 16px 26px`, subtle drop shadow):
     - **Highlight Yellow Card**: `#F5C430` bg + `#0F172A` black text (`YUNG LANE KANINA`, `MRT-3 Taft Avenue Station`).
     - **Transit / Positive Green Card**: `#2E9E6B` bg + `#FFFFFF` text (`LRT-1 EDSA Station`).
     - **Warning / Cost Coral-Red Card**: `#E04F5F` bg + `#FFFFFF` text (`GASTOS pagpapagawa, pondo`).
     - **Route Flow Blue Card**: `#2563EB` bg + `#FFFFFF` text (`Galing sa ibang ruta`) paired with animated translucent cyan-blue (`#38BDF8`) chevron stripes sliding along the 3D road!

### 4. Top-Center Ratio Comparison Counter Card (`Y: 165`)
- Dark slate card (`#16202E`, `width: 680px`, `border-radius: 22px`, `padding: 24px 36px`):
  - Left column: Huge `#F5C430` yellow number (`84px` Black) `30` + yellow car icon + `KOTSE` (`#4ADE80` green `1` + bus icon + `BUS` on payoff state).
  - Center: Clean white `→` arrow (`48px`).
  - Right column: Huge `#FFFFFF` number `50` (`?` before reveal) + person icon + `TAO`.
  - Sub-pill below card (`margin-top: 12px`, `#16202E` pill): `Halimbawa: 20 kotse × 2 tao + 10 kotse × 1 tao` -> `43 nakaupo + 7 nakatayo`.

### 5. Exact Lower-Third Semantic-Color Karaoke Captions (`Y: 1350 – 1490`)
Notice an extraordinary detail in the 3.1M-view video's subtitles:
- **Case**: **Natural Sentence Case** (`"ang pagdagdag ng lane..."`, `"kasya sa isang bus"`, `"may gastos"`) — **NOT** screaming all-caps! Sentence case feels smart, calm, and documentary-grade.
- **Font**: `Plus Jakarta Sans ExtraBold` / `Inter Black` (`800–900` weight, `56–62px`), `6px` `#0D1B2A` dark outline + tight soft drop shadow.
- **Semantic Active-Word Coloring** (instead of blind yellow on every word):
  - Default active/key concept word -> **Warm Yellow `#F5C430`** (`"Paano"`, `"EDSA..."`, `"lane..."`, `"bus"`, `"buong"`).
  - Negative / pain / cost / crowd surge word -> **Soft Coral-Red `#F87171` / `#EF5350`** (`"mapuno"`, `"gastos"`).
  - Inactive words in current phrase -> **Pure White `#FFFFFF`**.

---

## Part 4: Exact Tool Stack Behind This Output (And How Our Pipeline Replicates Every Piece)

Here is the exact software stack used to create videos at this level, and how both **Manual Hybrid Studio** and **100% AI Code-Driven Studio** execute it:

| Production Layer | Creator Desktop Tool Stack | 100% Code-Driven AI Agent Stack (Runs Here / Claude Code) |
| :--- | :--- | :--- |
| **1. Real Map & Road Geometry** | **Blender + `BLOSM` (`Blender-OSM`)** addon pulling real OpenStreetMap roads, building footprints, & MRT/LRT viaducts (`Mapa: © OpenStreetMap contributors`) | **Overpass API (OpenStreetMap JSON) -> Python/Three.js Extruder** (`ExtrudeGeometry` buildings + procedural lane/median/viaduct generator) OR `.glb` import |
| **2. 3D Characters, Vehicles & Shaders** | **Blender (`EEVEE Next` / `Cycles`)** stylized low-poly/subdiv clay rigs, instanced traffic cars along curves, translucent Principled BSDF (`Alpha: 0.22`) for X-ray bus | **Three.js / React Three Fiber (`@remotion/three`)** `MeshStandardMaterial(roughness: 0.72)` + `InstancedMesh` traffic spline controller + animated `opacity` X-ray shader |
| **3. 2D HUD Pills, Counters, Leader Lines & Dot-Matrix Cards** | **After Effects / Cavalry / Remotion / CapCut Pro** motion graphics composited over 3D renders | **Native React/SVG Layer inside Remotion** (`<svg>` leader lines projected directly from `vector3.project(camera)` so pins NEVER drift off 3D buildings!) |
| **4. Script & Story Structure** | Human researcher + AI LLM co-writing counter-intuitive urban/system essays | **`universal-3d-explainer-studio` AI Story Architect** (Paradox Hook -> Naive Fix -> Named Principle -> Void Proof -> Empathy Walk -> Life-Math Payoff) |
| **5. Voiceover & Word Sync** | Clean condenser mic recording OR **ElevenLabs Multilingual v2 / PVC** cloned voice | **Cloned Voice WAV + `faster-whisper` (`extract_word_timestamps.py`)** generating frame-exact `words.json` |
| **6. Sound Design & Final `-14.1 LUFS` Master** | DAW / Premiere / CapCut Pro multi-track foley + EBU R128 loudness limiter (`-14.1 LUFS`, `LRA 2.4 LU`, `-1.7 dBTP` measured!) | **`generate_procedural_sfx.py` + `master_audio_mix.sh` (FFmpeg `sidechaincompress` + `loudnorm=I=-14:TP=-1.5:LRA=5`)** |
