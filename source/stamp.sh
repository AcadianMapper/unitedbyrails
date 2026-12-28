#!/bin/sh
# Gives every script and stylesheet link a version, so browsers never mix old and new files. Run before each push.
cd "$(dirname "$0")/.." || exit 1
for page in index.html map/index.html country/index.html companion/index.html rush/index.html wiki/index.html builder/index.html; do [ -f "$page" ] || continue; dir=$(dirname "$page")
 for f in $(grep -oE '(src|href)="[^":?]+\.(js|css)' "$page" | sed 's/.*"//'); do h=$(md5sum "$dir/$f" | cut -c1-8); sed -i -E "s#\"$f(\?v=[a-z0-9]+)?\"#\"$f?v=$h\"#" "$page"; done; done
