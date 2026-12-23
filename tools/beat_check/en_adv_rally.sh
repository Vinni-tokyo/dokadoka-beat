#!/usr/bin/env bash
# 고급 영어(lab/live_en_adv) 리듬 판 12쌍 확인 — 사용: tools/beat_check/en_adv_rally.sh [ko|ja]
#   공통 파일(lab/live/core.js · g_rally.js) 번호를 올린 뒤 돌림 · 통과 = 넘침 0 · bc/글자 기차 안 켜짐 · 점과 글자 수 같음 · 훅 이름 그대로 · 오류 0
set -u
UI="${1:-ko}"
HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="${BEAT_ROOT:-$(cd "$HERE/../.." && pwd)}"
export OUT="${OUT:-$HERE/out/$(date +%m%d_%H%M%S)_en_adv_$UI}"; mkdir -p "$OUT"
export NODE_PATH="${NODE_PATH:-/home/kim-h/openclaw/node_modules}"
AUDIO_DIR="${AUDIO_DIR:-$HOME/work/dokadoka-beat-audio}"
for s in journey lab main; do [ -e "$ROOT/dokadoka-beat-audio-$s" ] || ln -s "$AUDIO_DIR/$s" "$ROOT/dokadoka-beat-audio-$s"; done
PORT=$(python3 -c "import socket;s=socket.socket();s.bind(('127.0.0.1',0));print(s.getsockname()[1]);s.close()"); export PORT
( cd "$ROOT" && exec timeout 900 python3 -m http.server "$PORT" --bind 127.0.0.1 >/dev/null 2>&1 ) &
SRV=$!; trap 'kill $SRV 2>/dev/null; wait $SRV 2>/dev/null' EXIT
for i in $(seq 1 50); do curl -s -o /dev/null "http://127.0.0.1:$PORT/beat-game/index.html" && break; sleep 0.1; done
timeout 600 node "$HERE/en_adv_rally.cjs" "$UI" > "$OUT/result.json"; CODE=$?
tail -1 "$OUT/result.json"; echo "기록: $OUT/result.json"
exit $CODE
