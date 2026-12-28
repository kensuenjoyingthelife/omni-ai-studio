# 3D Vehicle Shorts — Master Prompt Pack (Copy-Paste Ready)

Gamitin ang pack na ito kasabay ng **`vehicle-3d-explainer-studio`** skill (sa Antigravity, Claude Desktop/Mobile, o Claude Code) para makagawa ng **accurate "Sana Ganito"-style 3D explainer Reels/Shorts** tungkol sa lahat ng **Motor (hal. Honda Click), Kotse/SUV, at Truck**.

---

## 1. Master System Kickoff Prompt (`All-in-One One-Shot Trigger`)

I-paste ito kapag magsisimula ka ng bagong episode:

```text
Activate vehicle-3d-explainer-studio.

Act as our 120-year combined Senior AI 3D Video Director, Senior CapCut Retention Editor, and Automotive Sound Effects Mixing Engineer.

Gagawa tayo ng 9:16 vertical 3D explainer video (1080x1920, 30fps) na 100% kaugali at ka-pulido ng "Sana Ganito" 3D diorama style (matte clay/vinyl Filipino character, clean 3D vehicle rig + X-ray mechanical cutaways, top 2-line heavy White + #FFD13B Yellow #0D1B2A-stroked title card, calm conversational Taglish kuya narrator voice @ ~142 WPM).

TARGET VEHICLE: [Halimbawa: Honda Click 125i / Toyota Vios Manual & AT / Isuzu Elf 6-Wheeler / 10-Wheeler Air-Brake Truck]
EPISODE FOCUS: [Halimbawa: Complete Beginner Guide — Gaano kabigat, paano i-start nang tama, paano paandarin, ahon (uphill), lusong (downhill engine braking), paliko sa kaliwa at kanan, at top maintenance na kailangang bantayan]
TARGET DURATION: [90–110 seconds]

Deliverables in order:
1. Exact Technical Spec Lock (real weight kg, PSI, controls, physics, maintenance intervals).
2. Phonetic Taglish Voiceover Script (formatted for ElevenLabs Multilingual v2 / F5-TTS cloned reference voice with micro-pauses).
3. Frame-Accurate Storyboard & SFX Engineering Cue Sheet (Bus 1 VO, Bus 2 Mechanical Foley, Bus 3 UI Pops, Bus 4 Ducked Bed -> -14 LUFS).
4. Complete Executable 3D Remotion + Three.js Scene Code (or CapCut Pro Keyframe Assembly Sheet if requested) + verified rendered MP4 frames.
```

---

## 2. Voice-Synced Render Trigger (Kapag May `voiceover.mp3/.wav` Ka Na Mula sa ElevenLabs / Voice Clone)

Kapag na-generate mo na ang audio gamit ang cloned voice at in-upload mo sa chat:

```text
Uploaded na ang voiceover file ko (`voiceover.wav` / `voiceover.mp3`).
Using vehicle-3d-explainer-studio:
1. Kunin ang exact word-level timestamps (`words.json` @ 30fps).
2. I-lock ang bawat 3D camera move, yellow highlight glow, handlebar/pedal/gauge animation, at 3-word karaoke pop captions sa eksaktong frame kung kailan binanggit ang salita.
3. I-layer ang 3-layer automotive foley SFX (control click + engine/brake response + road ambience) at i-master sa -14 LUFS.
4. I-render ang 1080x1920 MP4, i-extract ang 8 QA frames para ma-double check natin na walang overlap o maling direksyon, at ibigay sa akin ang final video.
```

---

## 3. Ready-to-Run Series Episode Prompts (Motor, Cars, Trucks)

### A. Motor Series (`Scooter / Underbone / Manual Clutch`)
- **EP 01 (Honda Click 125i/160 Zero-to-Road)**: `"Gawan natin ng 3D explainer ang Honda Click 125i: 112 kg bigat, Smart Key & side-stand switch, tamang pag-start, tamang piga ng throttle, ahon na may angkas, lusong nang hindi sunog ang preno, ligtas na liko pakaliwa/pakanan, at top 5 maintenance (engine oil, gear oil, 29/33 PSI, coolant, CVT belt)."`
- **EP 02 (Semi-Auto Underbone — Wave / Sniper / XRM)**: `"3D explainer: Paano gumamit ng semi-automatic na motor na walang hand clutch—paano bumirit at magbawas ng kambyo (N-1-2-3-4) nang hindi kumakadyot sa patag, matarik na ahon, at palusong."`
- **EP 03 (Manual Clutch Motorcycle)**: `"3D explainer: Paano timplahin ang clutch bite point sa manual na motor para hindi mamatayan ng makina sa trapik at sa hanging uphill (ahon), tamang rev-matching, at chain/sprocket maintenance."`

### B. Car & SUV Series (`Automatic AT/CVT` & `Manual MT`)
- **EP 04 (Automatic Car Beginner Masterclass)**: `"3D explainer: Paano gamitin ang Automatic (AT/CVT) na kotse mula zero—P-R-N-D-S/L/B gears, bakit kanang paa lang dapat sa gas at brake, kailan ginagamit ang L o S sa matarik na ahon at lusong sa Baguio/Tagaytay, A-pillar blind spots sa pagliko, at BLOWBAGETS PMS."`
- **EP 05 (Manual Car — Walang Atras sa Ahon)**: `"3D explainer: Paano paandarin ang Manual na kotse sa matarik na ahon (handbrake + clutch bite point method) nang zero atras at hindi sunog ang clutch lining, tamang pagliko, bigat kapag puno ang sakay, at maintenance."`

### C. Truck Series (`6-Wheeler Elf/Canter` hanggang `10-Wheeler / Wing Van`)
- **EP 06 (Heavy Air-Brake Truck Operation & Physics)**: `"3D explainer: Paano pinapaandar at minamaneho ang 10-wheeler diesel truck (25,000+ kg loaded)—bakit kailangang hintayin umabot sa 100–120 PSI ang air pressure bago bumiyahe, tamang gear bago umahon, Exhaust/Jake Brake + Snub Braking sa lusong para hindi mawalan ng preno, bakit sumiswing nang malapad sa kanto (off-tracking & 4 No-Zone blind spots), at daily air-tank/grease/lug-nut maintenance."`

---

## 4. Direct AI 3D Image-to-Video / Blender Prompt Formula (Kung Gagamit din ng External 3D Asset Generators)

Kung magge-generate ka ng hero stills o 3D reference props sa Midjourney / Flux / Veo / Kling / Blender MCP bago ipasok sa CapCut o Remotion:

```text
Stylized 3D diorama explainer render, vertical 9:16 composition, smooth matte vinyl-clay Filipino rider character wearing a clean helmet and casual jacket sitting on a detailed stylized 3D Honda Click 125i scooter on a Philippine barangay concrete road with yellow-and-black striped utility post in background, soft warm morning sunlight with cool sky fill light, clean ambient occlusion contact shadows, subtle depth of field, friendly educational urban-explainer aesthetic inspired by modern 3D civic explainers, ultra-clean geometry, no photorealistic skin pores, no clutter, upper 25% negative sky/wall space reserved for bold stacked white and yellow headline typography.
```
