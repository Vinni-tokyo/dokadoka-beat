#!/usr/bin/env bash
# 도카도카 비트 · 새 음원 올리기 (12-18 · 음원 떼어 내기)
#   tools/audio_push.sh            # beat-game/ 아래 mp3 를 음원 저장소 셋에 복사 → 커밋 → 올림
#   tools/audio_push.sh --dry      # 무엇이 올라갈지만 봄
# mp3 는 게임 저장소에 넣지 않는다(.gitignore · 깃허브 페이지 1GB 한도). 길은 그대로, 묶음만 나뉜다:
#   beat-game/journey_audio/… → dokadoka-beat-audio-journey · beat-game/lab/… → -lab · 그 밖 → -main
#   (sw.js · pwa.js 의 dkSnd · make_precache.py 의 apath 와 같은 규칙)
# 같은 이름으로 다시 만든 소리를 덮어쓸 때는 sw.js 의 AUDIO 숫자도 올린다(폰에 받아 둔 옛 소리를 비우려면).
set -eu
HERE="$(cd "$(dirname "$0")" && pwd)"; ROOT="$(cd "$HERE/.." && pwd)"
AUDIO_DIR="${AUDIO_DIR:-$HOME/work/dokadoka-beat-audio}"
DRY=0; [ "${1:-}" = "--dry" ] && DRY=1
cd "$ROOT/beat-game"
n=0
while IFS= read -r -d '' f; do
  f="${f#./}"
  case "$f" in journey_audio/*) s=journey;; lab/*) s=lab;; *) s=main;; esac
  dst="$AUDIO_DIR/$s/beat-game/$f"
  if [ ! -f "$dst" ] || ! cmp -s "$f" "$dst"; then
    n=$((n+1)); echo "$s  $f"
    if [ $DRY = 0 ]; then mkdir -p "$(dirname "$dst")"; cp -p "$f" "$dst"; fi
  fi
done < <(find . -name '*.mp3' -print0)
[ $n = 0 ] && { echo "새 음원 없음(모두 음원 저장소와 같음)"; exit 0; }
[ $DRY = 1 ] && { echo "올릴 것 ${n}개(--dry · 아무것도 안 바꿈)"; exit 0; }
for s in journey lab main; do
  g="$AUDIO_DIR/$s"
  [ -z "$(git -C "$g" status --porcelain)" ] && continue
  git -C "$g" add -A
  git -C "$g" commit -q -m "음원 더함·바꿈 $(date +%m-%d_%H:%M) ($(basename "$ROOT"))"
  git -C "$g" pull -q --rebase
  git -C "$g" push -q
  echo "올림: dokadoka-beat-audio-$s"
done
echo "끝 · ${n}개 · 웹에 뜨기까지 1~2분(깃허브 페이지 다시 만들기)"
