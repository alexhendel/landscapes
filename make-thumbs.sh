#!/bin/sh
# Rebuilds all gallery thumbnails from scratch (so deleted photos lose theirs) with macOS sips. Run after adding photos, then commit public/thumbs.
cd "$(dirname "$0")/public" && rm -rf thumbs && mkdir -p thumbs && sips -Z 960 -s formatOptions 70 images/* --out thumbs >/dev/null
