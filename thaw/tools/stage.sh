#!/bin/sh
# Copies the game into one folder that can be published as it is: sh thaw/tools/stage.sh <empty folder>
set -e
[ -n "$1" ] && [ ! -e "$1" ] || { echo "give a folder that does not exist yet"; exit 1; }
cd "$(dirname "$0")/../.."
mkdir -p "$1/thaw" "$1/robots/lib" "$1/vendor"
cp thaw/*.js "$1/thaw/"; cp robots/lib/*.js "$1/robots/lib/"; cp vendor/three.core.js vendor/three.module.js vendor/THREE-LICENSE "$1/vendor/"
mv "$1/vendor/THREE-LICENSE" "$1/vendor/THREE-LICENSE.txt"
sed -e 's#"\.\./vendor/#"./vendor/#' -e 's#src="\./main\.js"#src="./thaw/main.js"#' thaw/index.html > "$1/index.html"
