#!/usr/bin/env python3
"""
Synthesizes frame-synced Mechanical Honda Click 125 v4 Foley + UI Accent Stem +
Playful Curious Marimba/Pluck Thinking Bed, then runs master_audio_mix.sh to
produce a broadcast-grade -14.0 LUFS stereo master_mix.wav!
"""

import json
import math
import pathlib
import random
import struct
import subprocess
import wave

SR = 48000


def write_wav(path: pathlib.Path, buf: list[float]):
    peak = max(1e-6, max(abs(x) for x in buf))
    gain = min(1.0, 0.88 / peak)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        raw = bytearray()
        for s in buf:
            v = max(-32767, min(32767, int(s * gain * 32767)))
            raw.extend(struct.pack("<h", v))
        wf.writeframes(bytes(raw))


def add_at(mix: list[float], start_sec: float, clip: list[float], gain: float = 1.0):
    i0 = max(0, int(start_sec * SR))
    n = min(len(clip), len(mix) - i0)
    for i in range(n):
        mix[i0 + i] += clip[i] * gain


def sfx_pop_badge() -> list[float]:
    n = int(0.08 * SR)
    out = []
    ph = 0.0
    for i in range(n):
        t = i / SR
        f = 540.0 + 480.0 * (1.0 - math.exp(-t * 55.0))
        ph += 2.0 * math.pi * f / SR
        out.append(math.sin(ph) * math.exp(-t * 48.0) * (1.0 - math.exp(-t * 300.0)))
    return out


def sfx_color_swish() -> list[float]:
    n = int(0.18 * SR)
    out = []
    rng = random.Random(12)
    lp = 0.0
    for i in range(n):
        t = i / SR
        u = t / 0.18
        env = math.sin(math.pi * u) ** 1.4
        w = rng.random() * 2.0 - 1.0
        lp = lp + (0.08 + 0.25 * u) * (w - lp)
        ding = math.sin(2.0 * math.pi * (880.0 + 220.0 * u) * t) * math.exp(-t * 22.0) * 0.45
        out.append((lp * 0.55 + ding) * env)
    return out


def sfx_sidestand_clack() -> list[float]:
    n = int(0.14 * SR)
    out = []
    rng = random.Random(33)
    for i in range(n):
        t = i / SR
        metal = (
            math.sin(2.0 * math.pi * 1420 * t) * 0.5
            + math.sin(2.0 * math.pi * 2380 * t) * 0.35
            + (rng.random() * 2 - 1) * math.exp(-t * 180) * 0.5
        ) * math.exp(-t * 42)
        out.append(metal)
    return out


def sfx_smartkey_and_fuelpump() -> list[float]:
    n = int(1.5 * SR)
    out = []
    for i in range(n):
        t = i / SR
        beep = 0.0
        if 0.0 <= t < 0.09 or 0.13 <= t < 0.22:
            beep = math.sin(2.0 * math.pi * 2450.0 * t) * 0.45
        pump = 0.0
        if 0.24 <= t < 1.42:
            pt = t - 0.24
            pf = 1950.0 + min(1.0, pt / 0.12) * 260.0
            pump = (math.sin(2.0 * math.pi * pf * pt) * 0.25 + math.sin(2.0 * math.pi * pf * 2 * pt) * 0.08)
        out.append(beep + pump)
    return out


def sfx_acg_start_and_rev(dur: float, rpm_start: float, rpm_peak: float) -> list[float]:
    n = int(dur * SR)
    out = []
    ph = 0.0
    lp = 0.0
    rng = random.Random(77)
    for i in range(n):
        t = i / SR
        u = t / dur
        rpm = rpm_start + (rpm_peak - rpm_start) * math.sin(math.pi * min(1.0, u * 1.15)) ** 1.1
        f0 = (rpm / 60.0) * 0.5  # 4-stroke single cylinder firing frequency
        ph += 2.0 * math.pi * f0 / SR
        # Rich single-cylinder scooter pulse
        pulse = math.tanh(2.4 * math.sin(ph) + 0.9 * math.sin(2 * ph) + 0.4 * math.sin(3 * ph))
        mech = (rng.random() * 2 - 1) * 0.14
        alpha = min(0.45, (180.0 + rpm * 0.18) / (SR * 0.25))
        lp = lp + alpha * ((pulse * 0.75 + mech) - lp)
        env = min(1.0, t / 0.15) * min(1.0, (dur - t) / 0.25)
        out.append(lp * env * 0.55)
    return out


def gen_bgm(dur: float, bpm: float = 104.0) -> list[float]:
    n = int(dur * SR)
    out = [0.0] * n
    step = (60.0 / bpm) / 2.0
    notes = [
        261.63, 329.63, 392.00, 523.25, 392.00, 329.63, 293.66, 392.00,
        220.00, 261.63, 329.63, 440.00, 329.63, 261.63, 196.00, 293.66,
    ]
    idx = 0
    t0 = 0.0
    while t0 < dur:
        f = notes[idx % len(notes)]
        i0 = int(t0 * SR)
        ln = min(int(0.36 * SR), n - i0)
        vel = 0.62 if (idx % 4 == 0) else 0.38
        for j in range(ln):
            lt = j / SR
            env = (1.0 - math.exp(-lt * 240.0)) * math.exp(-lt * 10.5)
            tone = math.sin(2.0 * math.pi * f * lt) + 0.2 * math.sin(2.0 * math.pi * 2 * f * lt) * math.exp(-lt * 24.0)
            out[i0 + j] += tone * env * vel
        t0 += step
        idx += 1
    return out


def main():
    audio_dir = pathlib.Path("/home/antigravity/honda-click-v4-video/audio")
    tl = json.loads((audio_dir / "timeline.json").read_text(encoding="utf-8"))
    dur = tl["durationSeconds"] + 0.5
    scenes = tl["scenes"]

    sfx = [0.0] * int(dur * SR)
    pop = sfx_pop_badge()
    swish = sfx_color_swish()

    # Badge pops at every scene transition
    for sc in scenes:
        add_at(sfx, sc["start"], pop, 0.75)

    # Scene 2: 6 Colorway showcase swishes!
    s2 = scenes[1]
    span2 = s2["end"] - s2["start"]
    for c_i in range(6):
        add_at(sfx, s2["start"] + 3.2 + c_i * ((span2 - 3.6) / 6.0), swish, 0.7)

    # Scene 3: How to start sequence (Side stand -> Smart Key + Fuel Pump -> ACG Silent Start!)
    s3 = scenes[2]
    add_at(sfx, s3["start"] + 3.0, sfx_sidestand_clack(), 0.85)
    add_at(sfx, s3["start"] + 6.4, sfx_smartkey_and_fuelpump(), 0.65)
    add_at(sfx, s3["start"] + 11.8, sfx_acg_start_and_rev(3.0, 1700, 2600), 0.75)

    # Scene 4: Moving off + smooth throttle & CBS brake
    s4 = scenes[3]
    add_at(sfx, s4["start"] + 3.5, sfx_acg_start_and_rev(5.5, 2100, 4200), 0.55)

    # Scene 5: Top speed 115 km/h dyno pull!
    s5 = scenes[4]
    add_at(sfx, s5["start"] + 2.5, sfx_acg_start_and_rev(8.5, 2800, 7400), 0.68)

    # Scene 6: Long ride steady highway cruise
    s6 = scenes[5]
    add_at(sfx, s6["start"] + 1.5, sfx_acg_start_and_rev(9.0, 4400, 5200), 0.48)

    # Scene 7: License & safety approval chime
    s7 = scenes[6]
    add_at(sfx, s7["start"] + 6.5, swish, 0.8)

    sfx_path = audio_dir / "sfx_stem.wav"
    bgm_path = audio_dir / "bgm_bed.wav"
    master_path = audio_dir / "master_mix.wav"
    write_wav(sfx_path, sfx)
    write_wav(bgm_path, gen_bgm(dur))

    # Run our skill's broadcast -14 LUFS 4-bus sidechain ducking mixer!
    subprocess.run(
        [
            "/home/antigravity/autonomous-viral-3d-studio/scripts/master_audio_mix.sh",
            str(audio_dir / "voiceover.wav"),
            str(master_path),
            str(sfx_path),
            str(bgm_path),
        ],
        check=True,
    )


if __name__ == "__main__":
    main()
