#!/bin/sh
# Kopiert die benötigten Schriftdateien in public/fonts (Vercel-Build)
set -e
mkdir -p public/fonts
F=node_modules/@fontsource
cp $F/inter/files/inter-latin-400-normal.woff2 $F/inter/files/inter-latin-500-normal.woff2 $F/inter/files/inter-latin-600-normal.woff2 $F/inter/files/inter-latin-700-normal.woff2 public/fonts/
cp $F/fraunces/files/fraunces-latin-500-normal.woff2 $F/fraunces/files/fraunces-latin-600-normal.woff2 public/fonts/
cp $F/barlow-condensed/files/barlow-condensed-latin-700-normal.woff2 public/fonts/
