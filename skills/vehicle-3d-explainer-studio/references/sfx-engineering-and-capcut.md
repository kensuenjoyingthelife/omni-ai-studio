# Sound Effects Engineering & Senior CapCut Editing Master Guide

This reference encodes **40 years of Automotive Sound Effects Engineering** + **40 years of Senior CapCut / Short-Form Retention Editing** so every vehicle explainer sounds and cuts like a top-1% viral 3D reel.

---

## Part 1: 40-Year Sound Effects Engineering & Loudness Spec

### 1. The 4-Bus Audio Architecture (Mandatory Mix Hierarchy)

Never dump raw SFX and music at `0 dB` underneath a voiceover. Route every audio element into four calibrated buses:

| Bus | Target Level | EQ & Dynamics | Role |
| :--- | :--- | :--- | :--- |
| **Bus 1: Narrator Voice (`VO`)** | `-14 LUFS` integrated (`-2.0 dB` peak) | HPF @ `80 Hz` (18dB/oct), mud cut `-2.5 dB` @ `280 Hz`, clarity boost `+2.0 dB` @ `3.6 kHz`, gentle de-esser @ `6.8 kHz`, `3:1` compressor (`-18 dB` threshold) | Unquestioned king of the mix—every Taglish syllable must be crystal clear on phone speakers. |
| **Bus 2: Mechanical Vehicle Foley (`SFX-MECH`)** | `-18` to `-22 dBFS` (peaks up to `-12 dBFS` in speech pauses) | Low-end trim below `55 Hz` (except heavy truck diesel rumble `45–90 Hz`), pan subtle stereo (`L15` to `R15`) matching screen position | Makes the 3D vehicle feel physically real (ignition click, fuel pump prime, starter crank, engine idle, blinker relay, air brakes). |
| **Bus 3: UI & Motion Accents (`SFX-UI`)** | `-22` to `-26 dBFS` | Soft high-shelf roll-off above `11 kHz` so pops/whooshes never sound piercing or cheap | Tactile feedback for callout arrows, yellow highlight glows, gauge counters, and X-ray cutaway transitions. |
| **Bus 4: Subtle Thinking Bed (`BGM`)** | `-26 LUFS` open / **`-32 LUFS` sidechain-ducked** under speech | Carve `-3.5 dB` pocket at `1.2 kHz – 4.0 kHz` (vocal presence zone) | Minimalist warm marimba / muted felt piano / light lo-fi pulse (`92–108 BPM`), zero vocals, zero distracting snare slaps. |

**Final Master Bus Spec**: **`-14.0 LUFS` Integrated**, **`-1.0 dBTP` True Peak**, **`LRA 5–7 LU`** (optimized for Facebook Reels, YouTube Shorts, and TikTok loudness normalization without pumping).

---

### 2. Complete Vehicle Mechanical Foley Cue Library

Trigger SFX **1–2 frames BEFORE** the visual peak so the human brain perceives instant responsiveness:

#### A. Motorcycle / Scooter (`Honda Click 125i/160`, Underbone, Big Bike)
1. `side_stand_snap_up`: Crisp metallic spring clack (`120 ms`) when kicking up side stand.
2. `smart_key_beep_and_fuel_pump`: Dual soft piezo chirp + `1.4s` high-pitched EFI fuel-pump prime whir (`2.2 kHz` hum) while speedometer needle sweeps.
3. `brake_lever_microswitch`: Tiny tactile micro-click (`40 ms`) when squeezing left rear brake lever.
4. `starter_crank_to_idle`: Honda ACG silent-start / brisk 2-turn starter + warm single-cylinder `125cc` thrum (`-24 dBFS` steady loop under VO).
5. `cvt_throttle_roll`: Smooth rising CVT belt/engine pitch (`1,700 RPM -> 5,200 RPM`) synced directly to the 3D throttle twist angle.
6. `turn_signal_relay`: Authentic `85 BPM` tick-tock relay click whenever left/right blinker flashes.
7. `brake_pad_rotor_bite`: Subtle disc-pad friction whisper + front-fork hydraulic compression *shhhk*.

#### B. Car (`Sedan / SUV / Hatchback — AT, CVT, Manual`)
1. `seatbelt_buckle_latch`: Metallic click (`0.15s`) on pre-drive safety beat.
2. `push_start_chime_and_crank`: Soft dashboard chime + `4-cylinder` crank (`0.6s`) settling into smooth `800 RPM` cabin-muffled idle.
3. `gear_detent_shift`: Tactile leather/gate thunk (`P -> D` or clutch pedal depress + `1st gear` synchro snick).
4. `handbrake_ratchet_or_epb`: Mechanical ratchet click or electric parking brake servo whir (`0.8s`) on uphill start (`ahon`).
5. `tire_asphalt_corner_scrub`: Subtle lateral rubber load swell during cornering demo.

#### C. Truck (`6-Wheeler / 10-Wheeler / Tractor-Trailer Diesel`)
1. `diesel_glow_plug_relay_and_crank`: Heavy `24V` starter torque crank (`1.1s`) -> deep turbo-diesel idle (`65 Hz – 140 Hz` chest rumble).
2. `air_compressor_psi_chime`: Pneumatic tank hiss reaching `120 PSI` + parking brake yellow-knob *POP-PSSSHHH!* release.
3. `exhaust_jake_brake_burble`: Distinct rhythmic engine/exhaust brake decelerating growl on steep `lusong` (downhill) scenes—immediately teaches viewers the sound of safe truck descent vs smoking wheel brakes.
4. `reverse_warning_beeper`: Standard `1,000 Hz` intermittent backup beep when demonstrating blind spots and wide-turn backing.

#### D. UI & 3D Cutaway Motion SFX (Keep Subtle & Classy!)
- **Headline Slam (`Frame 0 & 5`)**: Deep muted felt thud (`90 Hz` low thump, `-18 dBFS`)—NO cartoonish boings!
- **3D X-Ray Shell Dissolve**: Smooth magnetic *velvet whoosh* (`280 ms`, filtered `400 Hz -> 2.5 kHz`) as scooter fairing or car hood turns translucent.
- **Callout Arrow / Spec Number Land**: Crisp mechanical camera-shutter / wooden-tap tick (`35 ms`, `-22 dBFS`).

---

### 3. Procedural Audio Synthesis (When External `.wav` Samples Are Missing)

In pure code-driven environments (`Python` / `WebAudio` / `FFmpeg`), never ship a silent video. Synthesize clean foley mathematically in Python (`numpy` + `scipy` / `wave`):
- **UI Tick / Blinker Relay**: `25ms` exponentially decaying sine burst (`1800 Hz -> 600 Hz`) + `8ms` filtered white-noise transient.
- **EFI Fuel Pump Prime**: `1.3s` `2150 Hz` sine + `4300 Hz` harmonic (`-12 dB`) with `80ms` pitch ramp-up and `60ms` relay click cutoff.
- **Engine RPM Loop**: Harmonic pulse train at fundamental `f0 = RPM / 60 * (cylinders / 2)` passed through a warm resonant low-pass filter (`cutoff = 280 + throttle * 1400 Hz`) + subtle mechanical valve noise.
- **Air Brake Release**: `350ms` band-passed pink noise (`1.2 kHz – 5.5 kHz`) with sharp `5ms` attack and exponential tail.

---

## Part 2: 40-Year Senior CapCut Pro Editing Playbook

When finishing in **CapCut Desktop / CapCut Mobile** (or replicating CapCut Pro polish in Remotion):

### 1. Project & Timeline Setup
- **Resolution & Frame Rate**: `1080x1920` (`9:16`), `30 fps` (or `60 fps` if smooth 3D camera panning dominates), `Rec.709` SDR color space (never leave un-tone-mapped HDR phone clips!).
- **Track Layout (Bottom to Top)**:
  - `V1`: Main 3D Scene Renders (`Scene_01.mp4` ... `Scene_06.mp4`)
  - `V2`: X-Ray Cutaway / PIP Comparison Overlays (e.g., *Wrong Braking* Red Border vs *Right Braking* Green Border)
  - `V3`: 3D Tracked Arrows, HUD Gauges (`PSI`, `Incline °`, `Weight kg`), Warning Badges
  - `V4`: Lower-Third Karaoke Captions (`Y: -420` in CapCut coordinates) & Top Hook Title (`0.0s – 2.2s`)
  - `V5`: Adjustment Layer (Color Grade: `Contrast +6`, `Saturation +4`, `Sharpen +12`, `Vignette +8`, `Film Grain +4`)

### 2. Senior CapCut Keyframe & Graph Rules (Killing the Amateur Look)
1. **Graphs > `Ease Out 3` / Custom Bezier `(0.16, 1, 0.3, 1)`**: Select EVERY scale/position keyframe pair in CapCut -> click **Graphs** -> apply **Ease Out 3**. Fast launch, buttery settle. Never leave linear diamonds!
2. **J-Cuts & L-Cuts on Every Scene Boundary**:
   - Let the incoming vehicle sound (e.g., *truck air brake hiss* or *Honda Click starter crank*) start **`6–10 frames` (`0.2s–0.33s`) BEFORE** the visual scene cut (**J-Cut**). This pulls the viewer seamlessly into the next lesson beat.
3. **The 3-Second Retention Micro-Reset**:
   - Every `75–105 frames` (`2.5s–3.5s`), change visual state:
     - `1.00x -> 1.12x` punch-in onto the brake lever or dashboard gauge; OR
     - Split-screen (`Top: Rider Hand Input` / `Bottom: Brake Caliper Cutaway`); OR
     - Camera angle switch (`3/4 Front Isometric` -> `POV Cockpit Handlebar` -> `Side Profile Incline Angle`).
4. **CapCut Caption Styling (Exact Reference Match)**:
   - Font: `Montserrat Black` / `THE BOLD FONT` / `Komika Axis` (or `Archivo Black`), Size `13–15 pt` (3–4 words max per line).
   - Fill: `#FFFFFF`, Stroke: `#0D1B2A` (`Thickness: 45` in CapCut), Shadow: `#0D1B2A` (`Opacity: 85%`, `Blur: 0`, `Distance: 6`, `Angle: -45°`).
   - Active Word Highlight: `#FFD13B` + `Spring Pop` (`0.12s`).

### 3. Export Settings (Zero Compression Mush on Facebook Reels / Shorts / TikTok)
- **Resolution**: `1080p` *(Facebook Reels aggressively re-compresses 4K uploads into soft 720p/1080p; native crisp `1080x1920` @ `18–22 Mbps` H.264 High Profile uploads cleanest!)*
- **Frame Rate**: `30 fps` (or `60 fps` if rendered natively at `60 fps`—never frame-blend 30->60).
- **Codec**: `H.264`, CBR/VBR `18–22 Mbps`, Audio `AAC 320 kbps 48 kHz`.
