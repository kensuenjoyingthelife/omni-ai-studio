#!/usr/bin/env python3
"""
Generates the natural Taglish voiceover (fil-PH-AngeloNeural) AND exact frame-level
word timestamps (words.json @ 30fps) directly from Edge-TTS WordBoundary events,
so every 3D scene transition, colorway swap, starter sequence, speed counter,
and lower-third cartoon caption locks to the exact millisecond!
"""

import asyncio
import json
import math
import pathlib
import subprocess
import edge_tts

FPS = 30
VOICE = "fil-PH-AngeloNeural"

# 8-Scene Master Script tailored 1:1 to "Alam mo ba?" 3D Cel-Shaded Toon Style
# Covering ALL user requests: Honda Click 125 Version 4, ALL colorways (incl. Matte Fresco Brown / Sand Khaki),
# how to start, how to operate, top speed, aesthetics/features, long-ride performance, and PMS maintenance!
SCENES = [
    {
        "id": "scene_01_showroom_hook",
        "badge": "HONDA CLICK 125 V4",
        "text": (
            "Balak mo bang kumuha ng Honda Click one twenty-five Version Four? "
            "Bakit kahit saan ka lumingon sa kalsada, ito ang paborito ng mga Pinoy?"
        ),
    },
    {
        "id": "scene_02_all_colorways",
        "badge": "ALL V4 COLORWAYS",
        "text": (
            "Tingnan mo naman ang porma! Matulis ang full L-E-D headlights at sporty ang kaha. "
            "May Matte Fresco Brown o Sand Khaki gaya nito, Obsidian Black, Pearl Arctic White, "
            "Sylvestris Gray, Stellar Blue, at Crimson Red!"
        ),
    },
    {
        "id": "scene_03_how_to_start",
        "badge": "PAANO I-START?",
        "text": (
            "Paano ito i-start nang tama? Una, itaas ang side stand dahil may safety kill switch 'yan. "
            "I-on ang Smart Key, hintayin ang digital meter, pisilin nang madiin ang kaliwang rear brake, "
            "saka pindutin ang tahimik na A-C-G starter!"
        ),
    },
    {
        "id": "scene_04_how_to_use",
        "badge": "PAANO GAMITIN?",
        "text": (
            "Sa pagpapatakbo, one hundred eleven kilos lang ang bigat nito kaya magaan isingit. "
            "Dahan-dahan lang ang piga sa throttle. At kapag preno, may Combi Brake System na sabay kumakagat sa harap at likod."
        ),
    },
    {
        "id": "scene_05_top_speed",
        "badge": "GAANO KABILIS?",
        "text": (
            "Gaano naman kabilis? Ang liquid-cooled e-S-P engine nito ay may eleven point one horsepower, "
            "kaya umaabot ng one hundred ten hanggang one hundred fifteen kilometers per hour, "
            "pero sobrang tipid pa rin sa fifty point three kilometers per liter!"
        ),
    },
    {
        "id": "scene_06_long_ride",
        "badge": "LONG RIDE TEST!",
        "text": (
            "Eh paano sa long ride at ahunan? Dahil liquid-cooled at may radiator, hindi basta nag-o-overheat kahit malayo! "
            "May five point five liters na tangke na aabot ng two hundred seventy kilometers, "
            "U-S-B Type-C charger, at eighteen liters na compartment!"
        ),
    },
    {
        "id": "scene_07_pms_outro",
        "badge": "ALAGA AT LISENSYA ✓",
        "text": (
            "Alagaan lang ang engine oil tuwing one thousand five hundred kilometers, coolant, at tamang hangin ng gulong. "
            "At syempre, lisensya at helmet muna bago bumiyahe! Sulit na sulit, 'di ba?"
        ),
    },
]


async def build_voiceover(out_dir: pathlib.Path):
    out_dir.mkdir(parents=True, exist_ok=True)
    seg_wavs = []
    all_words = []
    scene_timings = []
    cursor_sec = 0.0

    for idx, sc in enumerate(SCENES):
        mp3_path = out_dir / f"seg_{idx:02d}.mp3"
        wav_path = out_dir / f"seg_{idx:02d}.wav"
        communicate = edge_tts.Communicate(sc["text"], VOICE, rate="+4%", pitch="+0Hz", boundary="WordBoundary")

        seg_words = []
        with open(mp3_path, "wb") as f:
            async for chunk in communicate.stream():
                if chunk["type"] == "audio":
                    f.write(chunk["data"])
                elif chunk["type"] == "WordBoundary":
                    w_start = chunk["offset"] / 10_000_000.0
                    w_dur = max(0.08, chunk["duration"] / 10_000_000.0)
                    seg_words.append(
                        {
                            "word": chunk["text"],
                            "rel_start": w_start,
                            "rel_end": w_start + w_dur,
                        }
                    )

        # Convert segment to 48kHz mono WAV + add 0.28s natural breath pause at tail
        subprocess.run(
            [
                "ffmpeg", "-y", "-v", "error", "-i", str(mp3_path),
                "-af", "apad=pad_dur=0.28",
                "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", str(wav_path),
            ],
            check=True,
        )
        dur_str = subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", str(wav_path)]
        ).decode().strip()
        seg_dur = float(dur_str)
        seg_wavs.append(wav_path)

        sc_start = round(cursor_sec, 3)
        sc_end = round(cursor_sec + seg_dur, 3)
        scene_timings.append(
            {
                "index": idx,
                "id": sc["id"],
                "badge": sc["badge"],
                "text": sc["text"],
                "start": sc_start,
                "end": sc_end,
                "startFrame": int(round(sc_start * FPS)),
                "endFrame": int(round(sc_end * FPS)),
            }
        )

        for w in seg_words:
            abs_s = round(cursor_sec + w["rel_start"], 3)
            abs_e = round(cursor_sec + w["rel_end"], 3)
            all_words.append(
                {
                    "word": w["word"],
                    "sceneIndex": idx,
                    "start": abs_s,
                    "end": abs_e,
                    "startFrame": int(round(abs_s * FPS)),
                    "endFrame": max(int(round(abs_s * FPS)) + 2, int(round(abs_e * FPS))),
                }
            )

        cursor_sec += seg_dur

    # Concatenate all WAV segments cleanly
    concat_txt = out_dir / "concat.txt"
    concat_txt.write_text("\n".join(f"file '{p.resolve()}'" for p in seg_wavs) + "\n", encoding="utf-8")
    vo_wav = out_dir / "voiceover.wav"
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(concat_txt), "-c", "copy", str(vo_wav)],
        check=True,
    )

    total_dur = round(cursor_sec, 3)
    total_frames = int(math.ceil(total_dur * FPS))

    # Group words into 2-4 word readable lower-third caption chunks (matching 1LEuXnW3q1!)
    phrases = []
    bucket = []
    for i, w in enumerate(all_words):
        bucket.append(w)
        same_scene_next = (i + 1 < len(all_words)) and (all_words[i + 1]["sceneIndex"] == w["sceneIndex"])
        punct_break = w["word"].endswith(("?", "!", ".", ","))
        if len(bucket) >= 3 or punct_break or not same_scene_next:
            p_start = bucket[0]["start"]
            p_end = all_words[i + 1]["start"] if (same_scene_next and all_words[i + 1]["start"] - bucket[-1]["end"] < 0.35) else bucket[-1]["end"] + 0.12
            phrases.append(
                {
                    "text": " ".join(x["word"] for x in bucket),
                    "words": bucket,
                    "sceneIndex": w["sceneIndex"],
                    "start": round(p_start, 3),
                    "end": round(p_end, 3),
                    "startFrame": int(round(p_start * FPS)),
                    "endFrame": int(round(p_end * FPS)),
                }
            )
            bucket = []

    timeline = {
        "fps": FPS,
        "width": 1080,
        "height": 1920,
        "durationSeconds": total_dur,
        "totalFrames": total_frames,
        "scenes": scene_timings,
        "phrases": phrases,
        "words": all_words,
    }
    (out_dir / "timeline.json").write_text(json.dumps(timeline, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"Voiceover built: {total_dur}s ({total_frames} frames @ {FPS}fps), {len(SCENES)} scenes, {len(all_words)} words.")
    for st in scene_timings:
        print(f"  [{st['start']:5.1f}s - {st['end']:5.1f}s] {st['badge']}: {st['text'][:55]}...")


if __name__ == "__main__":
    asyncio.run(build_voiceover(pathlib.Path("/home/antigravity/honda-click-v4-video/audio")))
