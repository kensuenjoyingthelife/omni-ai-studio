#!/bin/bash
# worker $1 of 2: chunks of 123 frames (10 chunks)
cd /home/claude/nb/proj
for c in $(seq $1 2 9); do
  a=$((c*123)); b=$((a+122)); [ $b -gt 1229 ] && b=1229
  o=/home/claude/nb/ch/c$c.mp4
  [ -s $o ] && continue
  npx remotion render src/index.ts Noche $o --frames=$a-$b --concurrency=1 --gl=swangle --codec=h264 --crf=16 --muted --pixel-format=yuv420p --browser-executable=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome --timeout=300000 --log=error > /home/claude/nb/ch/log$c.txt 2>&1
done
