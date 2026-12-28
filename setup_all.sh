#!/usr/bin/env bash
set -euo pipefail
echo "=== Bootstrapping Omni AI Studio (Three.js + Higgsfield CLI + 3D Video Audio/Render Stack) ==="
npm install -g --allow-scripts=@higgsfield/cli @higgsfield/cli || true
pip install --quiet edge-tts faster-whisper numpy scipy soundfile playwright || true
echo "Installing Three.js starter dependencies..."
(cd "$(dirname "$0")/threejs-starter-template" && npm install --no-audit --no-fund)
echo "=== Omni AI Studio Ready! ==="
