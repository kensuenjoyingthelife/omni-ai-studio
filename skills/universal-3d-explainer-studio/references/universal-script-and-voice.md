# Universal 6-Beat Scriptwriting & Voice Cloning Guide (Any Content Niche)

This reference ensures that whether you make a video about **traffic, money, gadgets, health, electricity bills, history, or vehicles**, the **script rhythm and voiceover sound 100% like the exact same narrator**.

---

## 1. The Universal 6-Beat "Sana Ganito" Storytelling Formula

Analysis of the reference transcripts reveals a repeatable 6-beat psychological structure that holds viewer retention from `0:00` to `2:15` on *any* topic:

| Beat | Timing (`~2m` video) | Timing (`~60s` reel) | Signature Phrasing & Purpose |
| :--- | :--- | :--- | :--- |
| **1. Everyday Hook** | `0:00 – 0:12` | `0:00 – 0:06` | Start in the viewer's shoes (`"Kapag..."`, `"Sabi nila..."`, `"Napansin mo rin ba..."`). End with a sharp visual contradiction. |
| **2. "Follow One Unit" Setup** | `0:12 – 0:30` | `0:06 – 0:15` | `"Sige, subukan natin sa 3D."` / `"Pero bago 'yan, sundan muna natin 'tong isang [patak ng ulan / piso / kuryente / makina]."` |
| **3. Hidden Cause & Effect** | `0:30 – 0:55` | `0:15 – 0:28` | Show step-by-step why the problem happens when scaled up (`"Mukhang okay 'di ba? Pero kapag sabay-sabay..."`). |
| **4. "Pero Teka..." Nuance Test** | `0:55 – 1:20` | `0:28 – 0:40` | Test the obvious/naive answer first (`"Eh bakit hindi na lang natin [lakihan / bilisan]?" -> "Sige, gawin natin. Pero teka..."`). **This single beat is why the script feels smart and human instead of generic AI!** |
| **5. The 3D Solution / Method** | `1:20 – 1:50` | `0:40 – 0:52` | `"Kaya paano kung..."` Rebuild or demonstrate the right method step-by-step in 3D, citing 1 real-world standard, law, or exact number. |
| **6. Human Takeaway & Sign-Off** | `1:50 – 2:15` | `0:52 – 1:00` | Acknowledge real-world limits (`"Oo, kailangan ng praktis / maintenance / disiplina..."`), zoom back to daily life peace-of-mind, and close calmly (`"Sana ganito."` / `"Ingat araw-araw."` / your channel's 2-word sign-off). |

---

## 2. Exact Voice Cloning & TTS Configuration (Locked Across All Videos)

To keep the exact vocal identity from the reference videos:

### Vocal Profile Specs
- **Voice Archetype**: Calm, conversational Filipino young-adult male (`25–33`), close-mic warm condenser tone, zero hype-yelling, zero stiff news-anchor vibrato.
- **Target Pace**: `140 WPM` (`2.35 words/sec`) with `0.30s–0.45s` pauses on `...` and `—`.

### Audio Extraction & Cloning Pipeline
1. **Extract & Isolate 100% Dry Reference Vocals** (from authorized reference video or your own 3-minute calibration recording):
   ```bash
   ffmpeg -i reference.mp4 -vn -ac 1 -ar 48000 -c:a pcm_s24le ref_raw.wav
   ```
   Pass `ref_raw.wav` through **UVR5 (`MDX-Net Kim_Vocal_2` / `BS-RoFormer`)** or `demucs --two-stems=vocals` to strip **100% of background music & SFX** before cloning.
2. **ElevenLabs Settings (Locked Preset)**:
   - Model: `Eleven Multilingual v2` (`eleven_multilingual_v2`)
   - `Speed`: `0.98 – 1.01`
   - `Stability`: `0.50` *(sweet spot for natural Taglish pitch melody; `>0.75` sounds robotic)*
   - `Similarity`: `0.85`
   - `Style Exaggeration`: `0.10`
   - `Speaker Boost`: `Enabled`
3. **Free Open-Source Local Alternative (`F5-TTS` / `CosyVoice 2` / `Fish Speech 1.5`)**:
   - Reference clip: `12s` crystal-clean dry WAV + exact transcript.
   - `speed = 0.98`, `cfg_strength = 2.0`, stitch sentences with `320ms` natural breath room.

### Phonetic Taglish Normalization Rules (Apply to Every Script Before TTS!)
- Write numbers & units the way Filipinos naturally speak them in Taglish:
  - `₱500` -> `five hundred pesos` (or `limang daang piso` when emotional/narrative)
  - `300m` -> `three hundred meters`
  - `24/7` -> `twenty-four seven`
  - `kWh` -> `kilowatt-hour`
  - Acronyms hyphenated: `G-P-S`, `A-T-M`, `C-V-T`, `P-S-I`, `W-i-F-i` (`Wi-Fi`).

---

## 3. Cross-Niche Proof: 3 Different Topics, 100% Identical Output Feel

### Example A — Money / Utility Niche: *"Bakit Ang Mahal ng Kuryente Kahit Tipid Ka?"*
- **Hook Headline**: `BAKIT ANG MAHAL` (White) / `NG KURYENTE?!` (Yellow `#FFD13B`) | Pill: `BAHAY SIMULATION • 3D`
- **Script Excerpt**:
  > Pinatay mo na yung ilaw. Binunot mo na yung charger. Pero pagdating ng bill... bakit ang taas pa rin?
  > Sige, sundan muna natin kung saan talaga napupunta ang kuryente sa isang pangkaraniwang bahay—sa 3D.
  > Tingnan mo 'tong bumbilya: nine watts lang 'yan. Kahit magdamag nakabukas, barya lang ang dagdag.
  > Pero tingnan mo 'tong aircon at refrigerator—dito lumalabas yung malalaking bloke ng kilowatt-hour.
  > Eh bakit sabi nila, patayin-buksan daw yung inverter aircon kapag malamig na para makatipid? Sige, subukan natin. Pagka-bukas mo ulit, todo-birit na naman yung compressor para habulin yung init... kaya mas malakas pa ang kain kaysa hinayaan mong steady sa twenty-four degrees.
  > Pero teka—kahit naka-steady na, bakit hirap pa rin lumamig yung kwarto? Silipin natin yung bubong at kurtina...

### Example B — Health / Daily Life Niche: *"Ano Talaga Nangyayari sa Katawan Mo Kapag Puyat?"*
- **Hook Headline**: `ANO NANGYAYARI` (White) / `KAPAG PUYAT KA?!` (Yellow `#FFD13B`) | Pill: `2:00 AM • 3D GUIDE`
- **Script Excerpt**:
  > "Babawi na lang ako ng tulog sa weekend." Lahat tayo nasabi na 'yan.
  > Pero ano ba talagang ginagawa ng utak mo habang natutulog ka—na hindi niya magawa kapag gising ka?
  > Silipin natin sa 3D. Buong araw habang nagtatrabaho at nag-i-scroll ka, nag-iiwan ng maliliit na metabolic waste yung mga cells sa utak mo—parang kalat sa opisina pagkatapos ng shift.
  > Kapag nakatulog ka nang malalim, saka lang pumapasok yung tinatawag na glymphatic cleanup—literal na hinuhugasan yung mga kalat na 'yon...

### Example C — Tech / Scam Protection Niche: *"Paano Gumagana ang Fake Cell Site Text Scam?"*
- **Hook Headline**: `BAKIT ALAM NILA` (White) / `ANG PANGALAN MO?!` (Yellow `#FFD13B`) | Pill: `TEXT SCAM • 3D`
- **Script Excerpt**:
  > Nagtaka ka na ba kung bakit sa mismong thread ng bangko o e-wallet mo pumapasok yung scam text?
  > Hindi na-hack yung bangko mo. At hindi rin basta hinulaan yung number mo. Sige, tingnan natin sa 3D kung paano 'to nangyayari sa kalsada...
