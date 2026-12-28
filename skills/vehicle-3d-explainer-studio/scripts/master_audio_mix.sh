#!/usr/bin/env bash
# Master 4-Bus Automotive Audio Engineering Chain (FFmpeg)
# - Cleans and enhances Taglish voiceover (80Hz HPF, mud cut @ 280Hz, clarity @ 3.6kHz, 3:1 compression)
# - Sidechain-ducks background music bed automatically whenever narrator speaks
# - Mixes synchronized mechanical SFX stem
# - Normalizes final master to -14.0 LUFS Integrated / -1.0 dBTP True Peak (Reels/Shorts/TikTok spec)

set -euo pipefail

if [ "$#" -lt 2 ]; then
  echo "Usage: $0 <voiceover.wav> <output_master.wav> [sfx_stem.wav] [bgm_bed.wav]"
  exit 1
fi

VO="$1"
OUT="$2"
SFX="${3:-}"
BGM="${4:-}"

VO_CHAIN="highpass=f=80,equalizer=f=280:t=q:w=1.4:g=-2.5,equalizer=f=3600:t=q:w=1.2:g=2.0,acompressor=threshold=-18dB:ratio=3:attack=8:release=120:makeup=2.5"

if [ -n "$SFX" ] && [ -n "$BGM" ]; then
  ffmpeg -y -v error \
    -i "$VO" -i "$SFX" -i "$BGM" \
    -filter_complex "
      [0:a]${VO_CHAIN},asplit=2[vo_main][vo_sc];
      [1:a]highpass=f=50,volume=-4dB[sfx_bus];
      [2:a]equalizer=f=2500:t=q:w=1.0:g=-3.5,volume=-16dB[bgm_pre];
      [bgm_pre][vo_sc]sidechaincompress=threshold=0.025:ratio=6:attack=15:release=320[bgm_ducked];
      [vo_main][sfx_bus][bgm_ducked]amix=inputs=3:duration=first:dropout_transition=0:normalize=0,
      loudnorm=I=-14:TP=-1.0:LRA=7[out]
    " \
    -map "[out]" -ar 48000 -ac 2 -c:a pcm_s24le "$OUT"
elif [ -n "$SFX" ]; then
  ffmpeg -y -v error \
    -i "$VO" -i "$SFX" \
    -filter_complex "
      [0:a]${VO_CHAIN}[vo_main];
      [1:a]highpass=f=50,volume=-4dB[sfx_bus];
      [vo_main][sfx_bus]amix=inputs=2:duration=first:dropout_transition=0:normalize=0,
      loudnorm=I=-14:TP=-1.0:LRA=7[out]
    " \
    -map "[out]" -ar 48000 -ac 2 -c:a pcm_s24le "$OUT"
else
  ffmpeg -y -v error \
    -i "$VO" \
    -af "${VO_CHAIN},loudnorm=I=-14:TP=-1.0:LRA=7" \
    -ar 48000 -ac 2 -c:a pcm_s24le "$OUT"
fi

echo "Mastered audio written to: $OUT (-14.0 LUFS / -1.0 dBTP)"
