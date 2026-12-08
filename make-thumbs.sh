#!/bin/sh
# Regenerates the gallery thumbnails with macOS sips. Run after adding photos, then commit public/thumbs.
cd "$(dirname "$0")/public" && mkdir -p thumbs && sips -Z 960 -s formatOptions 70 images/* --out thumbs >/dev/null
