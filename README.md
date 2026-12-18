# 도카도카 비트

박자에 맞춰 원어민 말을 듣고 따라 치는 외국어 학습 리듬 게임입니다. 첫 언어는 일본어입니다.

- 바로 하기: https://vinni-tokyo.github.io/dokadoka-beat/
- 게임 파일: `beat-game/` (홈 `home.html` · 비트 `index.html` · 여정 `stage.html` · 야구 `baseball.html` · 먹의 박자 `brush.html`)
- 자동 점검: `tools/beat_check/run.sh` (자세한 쓰임은 [tools/beat_check/README.md](tools/beat_check/README.md))
- 음원(mp3): 이 저장소에 넣지 않습니다(깃허브 페이지 1GB 한도 · 2026-12-18). 길은 같고 저장소만 셋으로 나뉩니다 —
  `beat-game/journey_audio/` → [dokadoka-beat-audio-journey](https://github.com/Vinni-tokyo/dokadoka-beat-audio-journey) ·
  `beat-game/lab/` → [dokadoka-beat-audio-lab](https://github.com/Vinni-tokyo/dokadoka-beat-audio-lab) ·
  그 밖 → [dokadoka-beat-audio-main](https://github.com/Vinni-tokyo/dokadoka-beat-audio-main).
  로컬은 `~/work/dokadoka-beat-audio/{journey,lab,main}` 에 받아 두고, 새 음원은 `beat-game/` 에 만든 뒤 `tools/audio_push.sh` 로 올립니다.
  페이지는 서비스 워커(`sw.js`)와 `pwa.js` 의 `dkSnd` 가 음원 저장소 주소로 돌려 받습니다.

이 저장소는 2026-12-04 에 `Vinni-tokyo/dokadoka-cards` 의 `beat-game/` · `tools/beat_check/` 기록을 그대로 옮겨 만들었습니다.
옛 주소(`…/dokadoka-cards/beat-game/`)는 이곳으로 넘겨 줍니다.
