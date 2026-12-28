#!/usr/bin/env bash
# Mandatory QA Frame & Loudness Verification Script
# Extracts 8 evenly-spaced PNG frames + a 4x2 overview grid + verifies video specs and integrated LUFS.

set -euo pipefail

if [ "$#" -lt 2 ]; then
  echo "Usage: $0 <rendered_video.mp4> <output_check_dir>"
  exit 1
fi

VIDEO="$1"
OUTDIR="$2"
mkdir -p "$OUTDIR"

DUR=$(ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 "$VIDEO")
echo "=== Video Stream Specs ==="
ffprobe -v error -show_entries format=duration,bit_rate:stream=codec_name,width,height,r_frame_rate,sample_rate,channels -of compact "$VIDEO"

python3 - "$VIDEO" "$OUTDIR" "$DUR" <<'PY'
import subprocess, sys, pathlib

video = sys.argv[1]
outdir = pathlib.Path(sys.argv[2])
dur = max(1.0, float(sys.argv[3]))

fractions = [0.02, 0.14, 0.28, 0.42, 0.56, 0.70, 0.84, 0.95]
for idx, frac in enumerate(fractions, start=1):
    ts = round(dur * frac, 2)
    out_png = outdir / f"check_{idx:02d}_{ts}s.png"
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-ss", str(ts), "-i", video, "-frames:v", "1", str(out_png)],
        check=True,
    )
print(f"Extracted 8 verification stills to {outdir}")
PY

STEP=$(python3 -c "print(max(0.5, round(float('$DUR') / 8.0, 2)))")
ffmpeg -y -v error -i "$VIDEO" -vf "fps=1/${STEP},scale=360:-1,tile=4x2" -frames:v 1 "$OUTDIR/contact_sheet_4x2.jpg"

echo "=== Integrated Loudness Check (Target: -14 LUFS) ==="
ffmpeg -i "$VIDEO" -af ebur128=peak=true -f null - 2>&1 | tail -n 12 || true
echo "QA Contact sheet ready at: $OUTDIR/contact_sheet_4x2.jpg"
