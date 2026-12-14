#!/usr/bin/env bash
# Precompute small WebP variants for previews. The full illustrations remain
# available for chapter pages, full-screen paintings, and desktop covers.
# Run from the project root with ImageMagick after replacing source artwork.
set -eu
cd public/book
mkdir -p compact/scenes
for pair in 'arash 288' 'gol-o-morgh 800' 'tape 1024' 'isfahan 1200'; do
  read -r name width <<< "$pair"
  convert "$name.webp" -resize "$width" -quality 81 "compact/$name.webp"
done
for sheet in scenes/*.webp; do
  convert "$sheet" -resize 512 -quality 78 "compact/$sheet"
done
mkdir -p compact/folio
for plate in folio/*.webp; do
  convert "$plate" -resize 432 -quality 81 "compact/$plate"
done
