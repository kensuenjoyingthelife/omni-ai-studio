# Reference Voice Cloning & Taglish Scriptwriting Blueprint

This reference defines the exact vocal cadence, cloning setup, phonetic script rules, and ready-to-shoot Taglish script templates modeled after the reference creator style (*Sana Ganito* 3D explainers).

---

## 1. Acoustic & Vocal DNA of the Reference Voice

- **Vocal Timbre**: Warm Filipino young-adult male (`25–33 yrs`), clean close-mic condenser warmth (`120Hz–180Hz` chest resonance, smooth `3kHz–5kHz` intelligibility, zero harsh sibilance).
- **Delivery Style**: Calm, thoughtful, conversational *kuya / tropa* explaining how things work over coffee—**never** over-hyped TikTok shouting, **never** monotone Google Translate TTS, and **never** stiff radio announcer Tagalog.
- **Speech Rate**: `138–148 WPM` (`2.3–2.5 words/second`).
- **Signature Prosody & Micro-Pauses**:
  - Short curiosity setup -> `0.30s pause` -> conversational pivot (*"Sige, subukan natin."* / *"Pero teka..."*) -> crisp step-by-step walkthrough -> `0.40s pause` before visual/mechanical payoff (*"Ayan."*).
  - Gentle upward inflection on rhetorical questions (*"Mukhang madali lang, 'di ba?"*, *"Eh paano kung matarik yung ahon at may angkas ka pa?"*).
  - Calm downward resolution on safety truths and the closing sign-off.

---

## 2. How to Clone & Synthesize the Exact Reference Voice

> **Note on Permissions & Rights**: Only clone a voice you own, recorded yourself, or have explicit permission/license to use. If building your own long-term brand channel with the same calm Taglish explainer feel, you can either record 3–5 minutes of your own voice reading the calibration script below in the exact same calm *kuya* cadence, or extract clean vocal stems from authorized reference clips.

### Step A: Prepare Clean Reference Audio Stems (`60s – 180s` Ideal)
1. Extract raw audio from your authorized reference video(s):
   ```bash
   ffmpeg -i reference_video.mp4 -vn -ac 1 -ar 48000 -c:a pcm_s24le raw_ref.wav
   ```
2. Strip background music and SFX (critical—never feed music-contaminated audio into a voice cloner!):
   - Run **UVR5 (Ultimate Vocal Remover — `MDX-Net Kim_Vocal_2` or `BS-RoFormer`)** or `demucs --two-stems=vocals raw_ref.wav` to isolate `100% dry vocals`.
3. Trim dead air > `0.6s`, remove breaths with loud clicks, and normalize peak to `-3.0 dBFS` without heavy compression.

### Step B: Option 1 — ElevenLabs Setup (Fastest Cloud Workflow, Used in Reference Tutorial)
- **Clone Type**: *Professional Voice Clone (PVC)* (30+ mins audio, best Taglish accent fidelity) or *Instant Voice Clone (IVC)* (1–3 mins ultra-clean dry mono WAV).
- **Model**: `Eleven Multilingual v2` (`eleven_multilingual_v2`) — handles Taglish code-switching far better than English-only or turbo v2.5 models when given proper punctuation.
- **Exact Voice Settings**:
  - `Speed`: `0.97` – `1.02`
  - `Stability`: `0.48` – `0.55` *(keeps natural Filipino conversational rise-and-fall; going above `0.75` makes Tagalog sound flat/robotic)*
  - `Similarity Boost`: `0.82` – `0.88`
  - `Style Exaggeration`: `0.08` – `0.15` *(keep subtle—do NOT crank high or it over-acts)*
  - `Speaker Boost`: `ON`
- **Output Format**: `PCM 44.1kHz / 48kHz WAV` (or `MP3 44.1kHz 192kbps`).

### Step C: Option 2 — 100% Free / Local Open-Source Voice Cloning
- **F5-TTS / CosyVoice 2 / Fish Speech 1.5**:
  - Provide a `10s–15s` crystal-clean dry reference clip (`ref_clean_12s.wav`) + its **exact verbatim transcript** (`ref_text`).
  - Set `cfg_strength = 2.0`, `speed = 0.98`, `sway_sampling_coef = -1.0`.
  - Generate paragraph-by-paragraph (15–25 words per chunk) and stitch with `0.28s–0.40s` natural room-tone gaps so pacing never rushes.

---

## 3. Phonetic Taglish Formatting Rules for AI TTS Accuracy

AI TTS engines mispronounce mixed Filipino-English technical terms unless written cleanly:

| Intended Spoken Word | How to Write in TTS Prompt | Why |
| :--- | :--- | :--- |
| `300m` | `three hundred meters` | Prevents TTS reading `"tatlong daang em"` |
| `112 kg` | `one hundred twelve kilos` | Natural Pinoy rider speech |
| `29 PSI` | `twenty-nine P-S-I` | Hyphenating acronyms forces letter-by-letter readout |
| `CVT` | `C-V-T` | Prevents reading `"kivt"` |
| `ABS` / `CBS` | `A-B-S` / `C-B-S` | Crisp acronym pronunciation |
| `1,500 km` | `one thousand five hundred kilometers` | Avoids awkward mixed number parsing |
| `10W-40` | `ten-W-forty` | Smooth oil viscosity readout |
| `'yung` / `'to` / `'yan` | `yung` / `ito` or `'to` | Avoid smart curly quotes if TTS glitches; standard apostrophe works |
| Deliberate beat pause | `...` or `—` or `<break time="0.35s" />` | Gives 3D animation breathing room to land |

---

## 4. Signature Script Architecture (The 6-Beat "Sana Ganito" Formula Adapted for Vehicles)

Every script MUST follow this conversational arc:

1. **Beat 1 — The Relatable Everyday Hook (`0:00 – 0:08`)**
   - Start with a second-person (`"Kapag..."`, `"Sabi nila..."`, `"Unang beses mong..."`) real-world Pinoy driving/riding scenario.
2. **Beat 2 — Controls & Safe Ignition (`0:08 – 0:25`)**
   - `"Sige, subukan natin sa 3D."` Show exact step-by-step startup (key/knob, side stand, brake interlock, gauges, starter).
3. **Beat 3 — Weight, Balance & Moving Off (`0:25 – 0:45`)**
   - State actual weight (`kg`), seat height/visibility, and smooth throttle/clutch engagement (`"dahan-dahan, huwag biglain"`).
4. **Beat 4 — Terrain & Maneuvers: Ahon, Lusong, Kaliwa, Kanan (`0:45 – 1:20`)**
   - Use `"Pero teka—paano kung..."` transitions to test steep uphill (`ahon`), steep downhill (`lusong` + engine braking), and safe left/right turns (`signal -> mirror -> shoulder check -> tingin sa pupuntahan`).
5. **Beat 5 — X-Ray Maintenance Must-Knows (`1:20 – 1:50`)**
   - Zoom inside the machine: show what wears out silently (engine oil, brake pads/fluid, tire PSI, CVT belt/air filter/coolant/air tank) and exact km intervals.
6. **Beat 6 — Human Safety Resolution (`1:50 – 2:05`)**
   - Remind the viewer *why* mastering the machine matters (getting home safe to family), ending with a calm signature line.

---

## 5. Master Sample Script: Episode 01 — Honda Click 125i (Complete Operation & Maintenance)

**Top Hook Headline (`0.0s – 2.2s`)**:
- Line 1 (White): `PAANO GAMITIN`
- Line 2 (Yellow `#FFD13B`): `ANG HONDA CLICK?!`
- Pill Badge: `112 KG • AHON • LUSONG • MAINTENANCE`

**Full Voiceover Script (`~245 words`, `~1m 45s` at `140 WPM`)**:

> **[0:00 - Hook]**
> Sabi nila, kapag automatic ang motor... pihit-pihit lang daw, aandar na.
> Sige, subukan natin sa Honda Click. Pero paano kung matarik yung ahon, pababa yung kalsada, o biglang kailangan mong lumiko?
>
> **[0:13 - Weight & Pre-Start]**
> Bago tayo sumampa, kilalanin muna natin 'tong motor. Nasa one hundred twelve kilos ang bigat nito. Magaan dalhin kapag umaandar, pero mararamdaman mo yung bigat kapag nakatigil o nakatagilid.
>
> **[0:25 - Starting Sequence]**
> Paano ito i-start nang tama?
> Una, siguraduhing nakataas ang side stand—dahil may safety switch 'yan; hindi aandar ang makina kapag nakababa.
> Pangalawa, pihitin ang susi o Smart Key sa ON, at hintaying matapos umilaw at bumalik ang speedometer at fuel pump.
> Pangatlo, pisilin nang madiin ang kaliwang brake lever—ito yung rear brake—saka pindutin ang starter button sa kanan, nang hindi pinipihit ang throttle. Ayan, umaandar na.
>
> **[0:52 - Moving Off & Cornering Left/Right]**
> Para umusad, dahan-dahang bitawan ang preno habang marahang pinipihit ang throttle—parang pumipiga lang ng espongha.
> Kapag liliko sa kaliwa o sa kanan: signal light muna tatlong segundo bago lumiko, silip sa side mirror, at mabilis na lingon sa blind spot. Bawasan ang bilis *bago* pumasok sa kanto—huwag pipiga ng malakas sa front brake habang nakatagilid ang gulong, para hindi madulas. At kung saan nakatingin ang mata mo, doon pupunta ang motor.
>
> **[1:20 - Ahon (Uphill) & Lusong (Downhill)]**
> Eh paano kapag matarik ang ahon, lalo na kung may angkas?
> Ibabad nang tuloy-tuloy at steady ang throttle, at bahagyang ihilig ang katawan paharap para hindi gumaan ang unahang gulong.
> Kapag palusong naman: huwag mong pigain nang tuloy-tuloy ang preno dahil umiinit at pwedeng mawalan ng kapit. Hayaan mong bahagyang nakakagat ang makina para may engine braking, at sabayan ng salit-salit at kontroladong pisil sa harap at likod na preno—mas malakas nang bahagya sa likod kung basa ang daan.
>
> **[1:48 - Critical Maintenance]**
> At para hindi ka itirik sa daan, apat ang lagi mong babantayan:
> Engine oil tuwing one thousand five hundred hanggang two thousand kilometers.
> Gear oil tuwing four thousand kilometers.
> Hangin ng gulong: twenty-nine P-S-I sa harap, thirty-three P-S-I sa likod.
> At silipin ang coolant, brake pads, at C-V-T belt tuwing magpapa-p-m-s.
>
> **[2:08 - Closing]**
> Hindi sapat na marunong ka lang magpihit ng silinyador. Kapag kilala mo kung paano kumikilos at inaalagaan ang sasakyan mo, mas kampante kang makakauwi araw-araw. Ingat sa biyahe.
