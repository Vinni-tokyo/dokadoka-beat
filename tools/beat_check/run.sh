#!/usr/bin/env bash
# 도카도카 비트 자동 점검 — 사용: tools/beat_check/run.sh [quick|full] [noshot]
#   noshot      = 장면 고정 화면(?shot=) 점검을 뺀 빠른 확인(작업 중용 · 공개 전에는 빼지 말 것)
#   quick(기본) ≈ 1분 반: 4쪽 오류·가로 넘침·서비스 워커 + 9개 크기 겹침·잘림·칸 넘침
#   full        ≈ 8분: quick + 판정 오차 · 판 도중 높이 바꾸기 · 길게 누르기 · 인터넷 없이 여정(1분 곡)
# 환경 변수: BEAT_ROOT(점검할 폴더 · 기본 = 이 저장소) · OUT(실패 스크린샷 폴더) · NODE_PATH(Playwright)
set -u
MODE="${1:-quick}"
case "$MODE" in quick|full) ;; *) echo "사용: $0 [quick|full] [noshot]"; exit 2;; esac
case "${2:-}" in noshot) export NOSHOT=1;; "") ;; *) echo "사용: $0 [quick|full] [noshot]"; exit 2;; esac
HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="${BEAT_ROOT:-$(cd "$HERE/../.." && pwd)}"
export ROOT
export OUT="${OUT:-$HERE/out/$(date +%m%d_%H%M%S)_$MODE}"
export NODE_PATH="${NODE_PATH:-/home/kim-h/openclaw/node_modules}"
if ! NODE_PATH="$NODE_PATH" node -e "require('playwright')" 2>/dev/null; then
  echo "Playwright 를 못 찾았어요. NODE_PATH=<playwright 가 있는 node_modules> 로 다시 실행하세요(예: /home/kim-h/openclaw/node_modules)."; exit 2
fi
[ -f "$ROOT/beat-game/index.html" ] || { echo "점검할 폴더에 beat-game/index.html 이 없어요: $ROOT"; exit 2; }
# [12-18] 음원은 음원 저장소 셋(AUDIO_DIR/journey·lab·main)에 있다 → 서버 뿌리에 dokadoka-beat-audio-<묶음> 로 이어 둠(.gitignore · sw.js·pwa.js 가 /beat-game/…mp3 를 그리로 돌림)
AUDIO_DIR="${AUDIO_DIR:-$HOME/work/dokadoka-beat-audio}"
for s in journey lab main; do
  [ -d "$AUDIO_DIR/$s" ] || { echo "음원 폴더가 없어요: $AUDIO_DIR/$s (git clone https://github.com/Vinni-tokyo/dokadoka-beat-audio-$s $AUDIO_DIR/$s)"; exit 2; }
  [ -e "$ROOT/dokadoka-beat-audio-$s" ] || ln -s "$AUDIO_DIR/$s" "$ROOT/dokadoka-beat-audio-$s"
done
# 이 폴더에서 새로 만든 mp3 가 음원 폴더와 다르면 알림(점검·사이트는 음원 폴더 것을 씀)
if [ -x "$ROOT/tools/audio_push.sh" ]; then
  NEW=$(AUDIO_DIR="$AUDIO_DIR" "$ROOT/tools/audio_push.sh" --dry | grep -cE '^(journey|lab|main)  ' || true)
  [ "${NEW:-0}" -gt 0 ] && echo "! 음원 폴더에 없는(또는 다른) mp3 ${NEW}개 — 점검·사이트에 안 들림 · 올리려면: tools/audio_push.sh"
fi
# 빈 포트 찾기 → 서버(최대 27분 뒤 스스로 꺼짐)
PORT=$(python3 -c "import socket;s=socket.socket();s.bind(('127.0.0.1',0));print(s.getsockname()[1]);s.close()")
export PORT
( cd "$ROOT" && exec timeout 1600 python3 -m http.server "$PORT" --bind 127.0.0.1 >/dev/null 2>&1 ) &
SRV=$!
trap 'kill $SRV 2>/dev/null; wait $SRV 2>/dev/null' EXIT
for i in $(seq 1 50); do curl -s -o /dev/null "http://127.0.0.1:$PORT/beat-game/index.html" && break; sleep 0.1; done
echo "점검: $MODE${NOSHOT:+ · 장면 고정 뺌} · 폴더 $ROOT · 포트 $PORT"
# [12-23] 전체 로그를 파일로 남김(바깥에서 tail 로 자르면 실패 원인이 사라지던 것) · 실패 줄 전부는 results.json
mkdir -p "$OUT"; LOG="$OUT/run.log"
timeout 1500 node "$HERE/check.js" "$MODE" 2>&1 | tee "$LOG"
CODE=${PIPESTATUS[0]}
[ $CODE -eq 124 ] && echo "FAIL 시간 초과(25분)" | tee -a "$LOG"
echo "전체 로그: $LOG"
exit $CODE
