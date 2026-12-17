말하기 확인 시제품(lab/say.html)이 쓰는 기기 안 음성 인식 파일

vosk.js          vosk-browser 0.0.8 (Ciaran O'Reilly · Apache License 2.0) https://github.com/ccoreilly/vosk-browser
ja-small.tar.gz  vosk-model-small-ja-0.22 (Alpha Cephei · Apache License 2.0) https://alphacephei.com/vosk/models
                 원본 zip 을 풀어 폴더 이름만 model/ 로 바꿔 다시 묶음(내용은 그대로)

두 파일 모두 페이지 안(웹 워커)에서만 돌며, 마이크 소리를 기기 밖으로 보내지 않는다.
