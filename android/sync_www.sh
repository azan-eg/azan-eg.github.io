#!/usr/bin/env bash
# Copy the site files into assets/www (the app's offline copy) and the adhan audio. Run before build.sh.
# Uses SITE_DIR (a checkout of azan-eg/azan-eg.github.io) or clones the public repo.
set -euo pipefail
cd "$(dirname "$0")"
SRC=${SITE_DIR:-}
if [ -z "$SRC" ]; then SRC=$(mktemp -d); git clone -q --depth 1 https://github.com/azan-eg/azan-eg.github.io.git "$SRC"; fi
rm -rf assets; mkdir -p assets/www/icons assets/www/fonts
for f in app.css app.js app-bridge.js data.js hadith.js index.html manifest.webmanifest quran.js sw.js versions.json; do cp "$SRC/$f" assets/www/; done
cp "$SRC"/icons/* assets/www/icons/; cp "$SRC"/fonts/* assets/www/fonts/
cp "$SRC/audio/adhan.mp3" assets/adhan.mp3
ls -R assets | head -40
