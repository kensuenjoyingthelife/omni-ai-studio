#!/usr/bin/env bash
# Auto-bootstraps official mrdoob/three.js + JSM addons in any new project directory
set -euo pipefail
TARGET_DIR="${1:-.}"
mkdir -p "$TARGET_DIR"
cd "$TARGET_DIR"
if [ ! -f package.json ]; then
  npm init -y >/dev/null 2>&1
fi
npm install --silent three @types/three
echo "Official Three.js (mrdoob/three.js) + JSM Addons ready in: $(pwd)"
