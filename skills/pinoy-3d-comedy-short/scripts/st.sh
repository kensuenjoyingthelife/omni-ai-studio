#!/bin/bash
# usage: st.sh frame [out]
cd /home/claude/nb/proj
npx remotion still src/index.ts Noche /home/claude/nb/s_$1.png --frame=$1 --scale=0.5 --gl=swangle --browser-executable=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome --timeout=300000 --log=error 2>&1 | grep -v "404\|kenney" | tail -8
