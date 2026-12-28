# Universal Sound Effects Engineering & Senior CapCut Editing Playbook

This reference locks the **sonic identity** and **editorial rhythm** across all content niches so your videos *feel* and *sound* identical in polish whether the topic is finance, urban design, tech, science, history, or machines.

---

## Part 1: 40-Year Broadcast & Short-Form Sound Engineering Spec

### 1. The Locked 4-Bus Mix Architecture (`-14.0 LUFS` Master)

| Audio Bus | Target Loudness | Processing Chain | Sonic Rule |
| :--- | :--- | :--- | :--- |
| **Bus 1: Voiceover (`VO`)** | `-14.0 LUFS` (`-2 dB` peak) | `80 Hz` HPF -> `-2.5 dB` mud cut @ `280 Hz` -> `+2.0 dB` presence @ `3.6 kHz` -> De-ess @ `6.8 kHz` -> `3:1` Compressor | Voice is always center, warm, dry, and effortless to understand at 20% phone volume. |
| **Bus 2: World & Prop Foley (`FOLEY`)** | `-18` to `-22 dBFS` (`-12 dBFS` max in VO pauses) | `55 Hz` HPF (unless sub-impact needed), light small-room ambience (`6%` wet, `0.35s` decay) so 3D diorama props sound tactile | Every moving 3D object has physical weight—wood, water, coin, paper, glass, asphalt, or metal. |
| **Bus 3: UI & Motion Accents (`UI-SFX`)** | `-22` to `-26 dBFS` | Low-pass gentle roll-off @ `11 kHz` (removes harsh digital fizz) | **Signature Studio Kit (Never change these 4 core UI sounds!)**: Felt Title Thud, Wooden Counter Tick, Velvet X-Ray Whoosh, Soft Chime Reveal. |
| **Bus 4: Signature Thinking Bed (`BGM`)** | `-26 LUFS` open / **`-32 LUFS` sidechain-ducked** | `-3.5 dB` EQ dip @ `1.5–4.0 kHz` + sidechain compressor keyed from `VO` (`attack 15ms`, `release 320ms`) | Curious minimalist plucks / warm marimba / muted felt piano (`94–106 BPM`). Zero vocals, zero trap hi-hats. |

---

### 2. The 5 "Signature Brand Sounds" (Used in EVERY Video, Any Niche!)

Keep these 5 core motion sounds identical across every episode—they act as subconscious sonic branding:
1. **`brand_title_thud.wav` (`Frame 0` & `Frame 5`)**: Deep, warm muted felt-mallet thud (`85–110 Hz` body + soft parchment transient) as Line 1 (White) and Line 2 (`#FFD13B` Yellow) pop in.
2. **`brand_xray_velvet_whoosh.wav`**: Smooth `260 ms` filtered air-velvet sweep whenever a 3D building, road, phone, body, or machine slices open into X-Ray / Cross-Section view.
3. **`brand_callout_tick.wav`**: Crisp `30 ms` tactile wooden/camera-aperture click whenever a `#FFD13B` measurement arrow, pill badge, or highlight ring snaps onto an object.
4. **`brand_counter_roll.wav`**: Subtle rhythmic mechanical/marimba micro-ticks while numbers count up (`0 -> 1,700,000 Liters`, `₱0 -> ₱15,000`, `0 -> 300m`).
5. **`brand_pivot_pause_drop.wav`**: At the *"Pero teka..."* Beat 4 turn, drop the BGM completely for `0.6 seconds` (hard music mute on a tiny sub-drop) before bringing the rhythm back on *"Kaya paano kung..."*. That 0.6s silence instantly recaptures wandering viewer attention!

---

### 3. Cross-Niche Foley Palette Swaps (Bus 2 Only)

Only Bus 2 changes per topic:
- **Civic / Urban / Weather**: Gentle rain patter, water rushing into concrete pipe, footsteps on pavement, distant soft traffic ambience, blueprint slide.
- **Money / Business / Bills**: Heavy brass coin clink, crisp banknote fan, calculator/register mechanical key, liquid leak drip.
- **Tech / Apps / Scams**: Soft glass screen tap, iOS/Android-neutral two-tone notification ping, soft data stream hum, toggle switch snap.
- **Health / Food / Science**: Soft lub-dub heartbeat pulse, water pour/bubble, pan sizzle, clean glass clink, breath exhale.
- **How-To / Vehicles / Home Appliances**: Tactile toggle/ignition click, electric motor/fuel pump whir, engine/compressor hum, air hiss.

---

## Part 2: 40-Year Senior CapCut Pro Timeline & Keyframe Blueprint

Whether assembling 3D renders inside **CapCut Desktop / Mobile** or coding transitions directly in **Remotion**:

### 1. Standardized 5-Track Timeline Template (Save as Your Master CapCut Template!)
- **`V1` (3D Diorama Base)**: Continuous 3D scene clips (`1080x1920`, `30fps`).
- **`V2` (Cutaway / Split-Screen Comparison)**: `Before vs. After` or `X-Ray Inset` frames with clean `6px` rounded white/yellow border.
- **`V3` (3D Tracked Labels & Measurement Bars)**: Pill tags, `#FFD13B` arrows, live number counters.
- **`V4` (Locked Brand Typography)**:
  - `0.0s – 2.2s`: Top 2-Line Hook Title (`#FFFFFF` + `#FFD13B`, `#0D1B2A` stroke thickness `45`, hard shadow distance `6`, blur `0`).
  - `0.0s – End`: Lower-Third 3-Word Karaoke Pop Captions (`Y: -420`, active word `#FFD13B` + `1.08x` pop).
- **`V5` (Locked Brand Look Adjustment Layer)**:
  - `Contrast: +5`, `Saturation: +4`, `Sharpen: +10`, `Vignette: +7`, `Film Grain: +3` (ties all renders together with subtle cinema warmth).

### 2. Senior Editor Cut & Easing Laws
- **Zero Linear Keyframes**: Every transform keyframe uses **Graphs -> `Ease Out 3`** (`cubic-bezier(0.16, 1, 0.3, 1)`).
- **Audio Leads Picture by 6 Frames (J-Cut Rule)**: Start the sound of rain, a notification ping, a coin drop, or an engine crank `0.20s` *before* cutting to that shot.
- **Visual Hold Rule on Data**: Whenever a number or diagram lands on screen, **stop wiggling it** and hold it readable for `1.0s per number + 1.0s` while the camera performs only a gentle `3%` slow push.
- **Export Mastering**: `1080x1920`, `30fps`, `H.264`, `18–22 Mbps`, `AAC 320kbps 48kHz`, `-14.0 LUFS`.
