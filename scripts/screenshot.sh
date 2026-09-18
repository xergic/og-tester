#!/usr/bin/env bash
# Usage: scripts/screenshot.sh <port> <fixture.html> <light|dark> <platform-ids,comma> <out.png> [width] [height]
set -euo pipefail
port=$1 fixture=$2 theme=$3 only=$4 out=$5 width=${6:-1400} height=${7:-1000}
profile=$(mktemp -d)
rm -f "$out"
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu \
  --hide-scrollbars --no-first-run --user-data-dir="$profile" --window-size="$width,$height" \
  --virtual-time-budget=4000 --screenshot="$out" \
  "http://127.0.0.1:$port/?url=http://127.0.0.1:$port/fixtures/$fixture&theme=$theme&platforms=$only" \
  >/dev/null 2>&1 &
chrome=$!
for _ in $(seq 1 60); do
  [[ -s "$out" ]] && break
  sleep 0.25
done
sleep 0.3
kill "$chrome" 2>/dev/null || true
wait "$chrome" 2>/dev/null || true
rm -rf "$profile" 2>/dev/null || true
[[ -s "$out" ]] || { echo "Screenshot failed: $out not written" >&2; exit 1; }
echo "$out"
