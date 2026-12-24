#!/usr/bin/env bash
# 한국어판(lab/live_ko · 일본인을 위한 한국어) 1장 한 판 확인 — 사용: tools/beat_check/ko_rally.sh [ko|koN(예: ko4)|koend|kolate(반 박 늦은 손 = 동전 0)]
#   공통 파일(lab/live/core.js · g_rally.js · g_intro.js) 번호를 올린 뒤 돌림 · 약 100초 · 통과 = 홈→이야기→소개→言ってみる→따라 쳐 보기→곡→결과 · 판정 n/n · 오류·콘솔·404·사전에 없는 글 0
set -u
UI="${1:-ko}"
HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="${BEAT_ROOT:-$(cd "$HERE/../.." && pwd)}"
export OUT="${OUT:-$HERE/out/$(date +%m%d_%H%M%S)_ko_rally_$UI}"; mkdir -p "$OUT"
export NODE_PATH="${NODE_PATH:-/home/kim-h/openclaw/node_modules}"
AUDIO_DIR="${AUDIO_DIR:-$HOME/work/dokadoka-beat-audio}"
for s in journey lab main; do [ -e "$ROOT/dokadoka-beat-audio-$s" ] || ln -s "$AUDIO_DIR/$s" "$ROOT/dokadoka-beat-audio-$s"; done
PORT=$(python3 -c "import socket;s=socket.socket();s.bind(('127.0.0.1',0));print(s.getsockname()[1]);s.close()"); export PORT
( cd "$ROOT" && exec timeout 900 python3 -m http.server "$PORT" --bind 127.0.0.1 >/dev/null 2>&1 ) &
SRV=$!; trap 'kill $SRV 2>/dev/null; wait $SRV 2>/dev/null' EXIT
for i in $(seq 1 50); do curl -s -o /dev/null "http://127.0.0.1:$PORT/beat-game/index.html" && break; sleep 0.1; done
timeout 600 node "$HERE/ko_rally.cjs" "$UI" > "$OUT/result.json"; CODE=$?
tail -1 "$OUT/result.json"; echo "기록: $OUT/result.json"
exit $CODE
