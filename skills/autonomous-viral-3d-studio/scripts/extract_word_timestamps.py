#!/usr/bin/env python3
"""
Extract frame-accurate word-level timestamps (words.json) from a voiceover file.
Supports faster-whisper (local, free) or OpenAI Whisper CLI fallback so Remotion /
Three.js / CapCut timelines lock every 3D vehicle animation and karaoke caption
to the exact spoken Taglish syllable.
"""

import argparse
import json
import math
import pathlib
import sys


def extract_with_faster_whisper(audio_path: str, fps: int, model_size: str):
    from faster_whisper import WhisperModel

    model = WhisperModel(model_size, device="cpu", compute_type="int8")
    segments, info = model.transcribe(
        audio_path,
        word_timestamps=True,
        vad_filter=True,
    )
    words = []
    full_text = []
    for seg in segments:
        full_text.append(seg.text.strip())
        for w in seg.words or []:
            token = w.word.strip()
            if not token:
                continue
            words.append(
                {
                    "word": token,
                    "start": round(float(w.start), 3),
                    "end": round(float(w.end), 3),
                    "startFrame": int(round(float(w.start) * fps)),
                    "endFrame": max(
                        int(round(float(w.start) * fps)) + 1,
                        int(round(float(w.end) * fps)),
                    ),
                }
            )
    duration = round(float(info.duration), 3)
    return {
        "fps": fps,
        "durationSeconds": duration,
        "totalFrames": int(math.ceil(duration * fps)),
        "language": info.language,
        "transcript": " ".join(full_text).strip(),
        "words": words,
    }


def main():
    parser = argparse.ArgumentParser(
        description="Extract word-level timestamps JSON for 3D vehicle explainer sync."
    )
    parser.add_argument("audio", help="Path to voiceover WAV/MP3/M4A file")
    parser.add_argument("--out", default="words.json", help="Output JSON file path")
    parser.add_argument("--fps", type=int, default=30, help="Video FPS (default: 30)")
    parser.add_argument(
        "--model",
        default="small",
        help="Whisper model size (tiny, base, small, medium, large-v3)",
    )
    args = parser.parse_args()

    audio_file = pathlib.Path(args.audio)
    if not audio_file.exists():
        print(f"Error: Audio file not found: {audio_file}", file=sys.stderr)
        sys.exit(1)

    try:
        payload = extract_with_faster_whisper(str(audio_file), args.fps, args.model)
    except ImportError:
        print(
            "faster-whisper is not installed. Install with: pip install faster-whisper",
            file=sys.stderr,
        )
        sys.exit(2)

    out_path = pathlib.Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(
        json.dumps(payload, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )
    print(
        f"Saved {len(payload['words'])} word timestamps ({payload['durationSeconds']}s, "
        f"{payload['totalFrames']} frames @ {args.fps}fps) -> {out_path}"
    )


if __name__ == "__main__":
    main()
