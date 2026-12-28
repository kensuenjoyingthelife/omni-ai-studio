#!/usr/bin/env python3
"""
Synthesizes the 5 Locked Signature Brand UI/Motion Sounds + subtle curious thinking bed
as crisp 48kHz 16-bit WAV files using only Python's standard library (math, wave, struct, random).
Ensures every rendered 3D explainer video across ANY niche carries the exact same tactile
sonic branding even when external commercial SFX packs are not attached.
"""

import argparse
import math
import pathlib
import random
import struct
import wave

SR = 48000


def write_wav(path: pathlib.Path, samples: list[float]):
    path.parent.mkdir(parents=True, exist_ok=True)
    peak = max(1e-6, max(abs(s) for s in samples))
    scale = min(1.0, 0.88 / peak)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        buf = bytearray()
        for s in samples:
            v = max(-32767, min(32767, int(s * scale * 32767)))
            buf.extend(struct.pack("<h", v))
        wf.writeframes(bytes(buf))


def gen_brand_title_thud() -> list[float]:
    """Warm muted felt-mallet thud (95Hz -> 52Hz body + soft transient) for Hook Title Line 1 & 2."""
    dur = 0.28
    n = int(SR * dur)
    out = []
    phase = 0.0
    rng = random.Random(42)
    lp = 0.0
    for i in range(n):
        t = i / SR
        freq = 52.0 + 68.0 * math.exp(-t * 28.0)
        phase += 2.0 * math.pi * freq / SR
        env = (1.0 - math.exp(-t * 260.0)) * math.exp(-t * 14.0)
        noise = (rng.random() * 2.0 - 1.0) * math.exp(-t * 95.0) * 0.25
        lp = lp * 0.82 + noise * 0.18
        out.append(math.sin(phase) * env * 0.85 + lp)
    return out


def gen_brand_callout_tick() -> list[float]:
    """Crisp 35ms wooden/aperture click for yellow callout arrows, badges, and highlight pops."""
    dur = 0.055
    n = int(SR * dur)
    out = []
    phase = 0.0
    rng = random.Random(7)
    for i in range(n):
        t = i / SR
        freq = 720.0 + 1150.0 * math.exp(-t * 160.0)
        phase += 2.0 * math.pi * freq / SR
        env = math.exp(-t * 95.0)
        click = (rng.random() * 2.0 - 1.0) * math.exp(-t * 260.0) * 0.22
        out.append(math.sin(phase) * env * 0.7 + click)
    return out


def gen_brand_xray_velvet_whoosh() -> list[float]:
    """Smooth 280ms filtered velvet air sweep for 3D X-ray / Cross-Section cutaway transitions."""
    dur = 0.32
    n = int(SR * dur)
    out = []
    rng = random.Random(99)
    lp1 = 0.0
    lp2 = 0.0
    for i in range(n):
        t = i / SR
        u = t / dur
        env = math.sin(math.pi * u) ** 1.6
        alpha = 0.04 + 0.22 * math.sin(math.pi * u)
        white = rng.random() * 2.0 - 1.0
        lp1 = lp1 + alpha * (white - lp1)
        lp2 = lp2 + alpha * (lp1 - lp2)
        tone = math.sin(2.0 * math.pi * (190.0 + 160.0 * u) * t) * 0.12
        out.append((lp2 * 0.9 + tone) * env)
    return out


def gen_brand_soft_reveal_chime() -> list[float]:
    """Warm subtle marimba-like fifth interval (C5 + G5) for solution / 'Ayan!' payoff beats."""
    dur = 0.55
    n = int(SR * dur)
    out = []
    for i in range(n):
        t = i / SR
        n1 = math.sin(2.0 * math.pi * 523.25 * t) * math.exp(-t * 8.5)
        n2 = (
            math.sin(2.0 * math.pi * 783.99 * max(0.0, t - 0.055))
            * math.exp(-max(0.0, t - 0.055) * 7.5)
            if t >= 0.055
            else 0.0
        )
        out.append((n1 * 0.55 + n2 * 0.55) * (1.0 - math.exp(-t * 220.0)))
    return out


def gen_curious_marimba_bed(seconds: float = 30.0, bpm: float = 98.0) -> list[float]:
    """Minimalist warm wooden marimba/felt-pluck thinking loop (98 BPM) designed to sit at -30 LUFS under Taglish VO."""
    n = int(SR * seconds)
    out = [0.0] * n
    step_sec = (60.0 / bpm) / 2.0  # eighth notes
    # Calm curious Cmaj7 / Am9 / Fmaj7 / G6 arpeggio pattern
    notes_hz = [
        261.63, 329.63, 392.00, 493.88, 392.00, 329.63, 293.66, 392.00,
        220.00, 261.63, 329.63, 392.00, 329.63, 261.63, 246.94, 329.63,
        174.61, 261.63, 329.63, 440.00, 329.63, 261.63, 196.00, 293.66,
    ]
    step_idx = 0
    t0 = 0.0
    while t0 < seconds:
        freq = notes_hz[step_idx % len(notes_hz)]
        start_i = int(t0 * SR)
        note_len = min(int(0.42 * SR), n - start_i)
        vel = 0.65 if (step_idx % 4 == 0) else 0.40
        for j in range(note_len):
            lt = j / SR
            att = 1.0 - math.exp(-lt * 240.0)
            dec = math.exp(-lt * 9.5)
            fundamental = math.sin(2.0 * math.pi * freq * lt)
            harmonic = 0.18 * math.sin(2.0 * math.pi * (freq * 2.0) * lt) * math.exp(-lt * 22.0)
            out[start_i + j] += (fundamental + harmonic) * att * dec * vel
        t0 += step_sec
        step_idx += 1
    return out


def main():
    parser = argparse.ArgumentParser(description="Generate locked Universal Brand SFX & BGM kit.")
    parser.add_argument("--outdir", default="sfx_kit", help="Directory to output WAV files")
    parser.add_argument("--bgm-seconds", type=float, default=60.0, help="Duration of thinking BGM bed")
    args = parser.parse_args()

    out = pathlib.Path(args.outdir)
    write_wav(out / "brand_title_thud.wav", gen_brand_title_thud())
    write_wav(out / "brand_callout_tick.wav", gen_brand_callout_tick())
    write_wav(out / "brand_xray_velvet_whoosh.wav", gen_brand_xray_velvet_whoosh())
    write_wav(out / "brand_soft_reveal_chime.wav", gen_brand_soft_reveal_chime())
    write_wav(out / "brand_thinking_bed.wav", gen_curious_marimba_bed(args.bgm_seconds))
    print(f"Generated 5-file Universal Brand Audio Kit in: {out.resolve()}")


if __name__ == "__main__":
    main()
