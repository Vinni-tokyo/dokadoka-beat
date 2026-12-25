/* 도카도카 비트 · 라이브 무대(시제품) — core.js
   저장 · 날짜 · 자료 · 소리 · 물결 · 무대 껍데기 · 하루 순서 · 홈.   2026-12-17

 ════════════════════════════════════════════════════════════════════════
  게임 모듈 인터페이스 (게임 담당은 여기만 보면 됩니다)
 ════════════════════════════════════════════════════════════════════════
  ■ 등록
    LIVE.reg('rally' , { async run(stage, opts){ …; return result } })   // g_rally.js  · 연습(받아 치기)
    LIVE.reg('answer', { async run(stage, opts){ … } })                  // g_answer.js · 대답 랠리(mode 'check' 소리 점검 | 'main' 본무대·뜻)
    LIVE.reg('sing'  , { async run(stage, opts){ … } })                  // g_sing.js   · 받아 부르기(입 판)
    LIVE.reg('result', { async run(card , sum ){ …; return {next, said} } })   // result.js · 결과 카드(아래 ■ 결과 카드)
    → run 이 끝나면(결과를 돌려주면) core 가 무대 창을 비우고 다음 단계로 넘깁니다. 화면 넘기기 · 저장은 core 몫입니다.

  ■ opts (게임이 받는 것)
    { key      오늘 문장 열쇠('duo-konbini' …). 소리 점검만 도는 판이면 null
      item     flow_curri.json 의 그 문장 자료 그대로({w,c,p,s,ps,near,decoy,scene})
      sent     core 가 정리한 글 묶음: { key, scene:{id,name}, role,
                 me:{jp,ko,kana,sound,audio,chunks:[{jp,ko,kana,sound,audio,note}]},      // 내 대답(audio = 문장 소리 id)
                 pa:{ …같은 꼴 … } }                                                      // 상대 말 · sound = 한글 읽기
      mode     'practice' | 'check' | 'main' | 'voice'
      prev     [지난 문장 열쇠…]  check: 오늘 다시 들를 말(최대 3) · sing: 말하기 확인이 밀린 말(최대 1) · 그 밖: []
      day      몇 번째 하는 날인가(1부터)
      ── 아래는 하루 순서 담당이 덧붙인 칸(판에 따라 없을 수 있음 → ?? 로 받기) ──
      mode     위 넷 + 'ear'(answer · 1일차 「귀 재 보기」)
      plan     answer 전용 · 마디 순서 그대로: [{q:'core'|'pmean'|'amean'|'chunk', key, part?:'p'|'c'(덩어리 문제가 상대 말 끝 덩어리인지 내 대답 끝 덩어리인지), far2?:true(오답 둘을 이 장면에서 배운 대답으로)} …]
      restart  true = 빠진 날(2일 이상) 뒤 「다시 시작 판」 (rally: key 가 「틀린 문장(없으면 뜻 확인이 가장 적은 문장)」으로 옴 · answer main: 배운 문장 핵심만 · sing: 배운 문장 4마디)
      again    answer check 전용: 「첫날 3문제 다시」인 날이면 그 장면 id(아니면 null)
      bars     sing 전용: [마디1 열쇠, 마디2, 마디3, 마디4]. 보통 [오늘, 오늘, 지난 것, 오늘] · 지난 것 = 말하기 확인이 아직 없는 문장(전날 입 판 못 한 문장 포함) → 없으면 어제 문장 → 없으면 오늘 문장
               (prev 는 전과 같이 그 「지난 것」 하나 · 없으면 []) }
    다른 문장 자료는 LIVE.item(key) · LIVE.sent(key) · LIVE.order(전체 열쇠 · 장면 순서) · LIVE.scenes 로 읽습니다.

  ■ result (게임이 돌려주는 것)
    { ok:boolean,                                      // 이 판을 통과했나(임시 판은 늘 true)
      first:[ {key, kind:'listen'|'speak'|'read'|'write', ok:boolean, firstTry:boolean} … ],
                                                       // 문장마다 한 줄. core 가 기록에 넣습니다(게임은 저장하지 않음).
                                                       // 'listen' = 글 없이 듣고 뜻 고르기 · firstTry = 첫 번에 맞혔나
                                                       // 'speak'  = 입 판에서 나온 문장. 결과 카드의 「소리 내어 말했나요?」가 「네」일 때만 기록됩니다.
      taps:number, reps:number }                       // 받아 친 수 · 반복 수(결과 카드에 작게)
    ── 하루 순서 담당이 덧붙인 칸(있으면 core 가 씀 · 없어도 됨) ──
      first[] 의 listen 줄: q:'core'|'pmean'|'amean'|'chunk'(없으면 core 로 봄) · bar:마디 번호 · 다시 낸 문제는 firstTry:false
      first[] 의 speak  줄: how:'asr'|'self?'('self' 도 같음 · 없으면 이것)|'echo'|'none' · bar:마디 번호(1 = 먼저 듣기 마디 → 따라 말하기로 봄) · spoke(마이크로 소리 시작이 잡힘)
           'asr'  = 인식이 맞다고 한 마디 → 결과 카드 물음과 상관없이 말하기 확인(ok:false 면 버림)
           'self?'= ok 인 줄만, 결과 카드의 「소리 내어 대답했나요?」가 「네」일 때만 말하기 확인(「따라서 말했어요」면 ◐). 같은 판에 'asr' 줄이 하나라도 있거나 result.asr 가 true 면 확인으로 안 셈
           'none' = 인식이 켜졌는데 말함 미확인 → 기록 없음
           'echo' = 따라 말함(먼저 듣기 마디) → 말하기 칸 ◐까지만(진한 도장 몫 아님) · 답이 「속으로만」이면 기록 없음
      rally : of(칠 박 수 · 「받아 친 수 n/of」) · hit(±120ms 안)
      answer: score:{n,of}(첫 번에 맞힌 마디) · ear:{n,of,keys}|{skip:true}(귀 재 보기 값 · core 가 기준점으로 저장)
      sing  : firstN · of(첫 번에 맞힌 마디 / 4) · caught(다시 맞힌 마디 수 → 「다시 붙잡은 마디」) — 최종 = firstN + caught 가 3/4 이상이어야 말하기 확인을 셈
              (final:{n,of} · regrab · through:'ok'|'regrab'|'tomorrow' 를 직접 줘도 됨)
              said 가 글자('yes'|'echo'|'silent')면 게임이 이미 물어본 것으로 보고 먼저 기록(숫자면 안 씀) · asr:boolean · mic · voiced(마디2~4 에서 소리 시작이 잡힌 수 · mic 인데 0 이면 sum.micQuiet)
      rally · sing: meWave:[0~1 …] · meKind:'tap'|'voice'  결과 카드 「나」 물결(그대로 sum 에 실림)
    닫기를 누른 판은 무엇을 돌려줘도 버립니다.

  ■ stage (게임이 받는 무대)
    win              무대 창 안 요소(div.stage · 세로 flex). 게임이 안을 채웁니다. 판이 끝나면 core 가 통째로 뗍니다.
                     창 크기는 기기마다 다릅니다(390×844 에서 약 370×724 · 375×667 에서 약 355×547) → % · flex 로 짜세요.
    dots(n, on)      창 밖 박 점 n개. on 번째(0부터)가 「지금」, 그 앞은 채움. on=-1 이면 모두 빔. n=0 이면 숨김
    judge(text,kind) 창 밖 판정 글자 한 곳. kind 'perfect'|'good'|'near'|'miss'|'info'. 'perfect' 는 창 둘레가 연두로 번쩍. text '' 로 지움
    judgeTap(dt)     dt(초 · 탭 시각 − 박 시각)를 판정해 글자(딱!·좋아·아슬·놓침) · 소리 · 지연 보정 표본까지 한 번에. kind 를 돌려줌
    line(html)       창 밖 아래 뜻·읽기 한 줄(<b> = 밝게)
    state(kind, text?, sub?)   ★ 상태 띠(12-17 밤 · 시그니처 고정). kind 'listen'|'tap'|'speak'|'pick'|'review'|null(숨김)
                     text 없으면 기본 글: listen 「듣기」 · tap 「내 차례 · 톡 톡」 · speak 「내 차례 · 말해요」 · pick 「무슨 뜻?」(물음을 text 로) · review 「이 말이에요」
                     sub = 띠 오른쪽 작은 글(「맞아요」「다시 붙잡은 문장」). 색 · 아이콘 · 자리는 core 가 정함: 창 위에서 var(--say) 아래, 높이 var(--band)
                     → 게임은 말 판을 창 위쪽 height:var(--say) 안에, 손 자리(박 줄 · 고를 칸 · 마이크)를 top:calc(var(--say) + var(--band)) 아래에 짭니다. 자기 상태 글은 지우세요.
                     띠를 쓰는 판은 judge()/judgeTap() 글이 띠 오른쪽 작은 글 자리에 뜹니다. tap · speak 는 창 둘레가 연두.
    timer(sec)       띠 아래 4px 시간 막대가 sec 초 동안 왼쪽에서 오른쪽으로 차오름(고르기 4초 · 말하기) · timer(0) 지움
                     창 밖 아래 줄(#bot · 박 점 · 판정 · 한 줄)은 dots(n>0) · line(글) · (띠 없이) judge(글) 를 부른 판에서만 나타납니다 → 안 부르면 그 높이가 창에 붙습니다.
    glow(kind)       창 둘레 빛 'native'(보라) | 'me'(연두) | null. audio.play 가 원어민 소리 동안 보라를 알아서 켭니다
    wave             물결 부품(캔버스 하나). wave.el 을 원하는 곳에 붙이세요: stage.win.append(stage.wave.el)
                       .native(buffer|id, when?)  그 소리의 크기 봉투를 보라로. when(ctx 시각)부터 재생에 맞춰 차오름. when 없으면 멈춘 그림
                       .me(level 0~1)             연두 한 칸(탭 = 1 · 마이크 세기는 프레임마다 넣기)
                       .meStatic([0~1 …])         연두 줄을 통째로 · .clear()
                     캔버스가 더 필요하면 LIVE.Wave(canvas) 로 같은 부품을 더 만듭니다.
    audio            { ctx,
                       load(id) -> Promise<AudioBuffer>                       // lab/flow_audio/<id>.mp3
                       play(id|buffer, {when, slow, gain, wave, glow}) -> Promise<{when, dur, end:Promise, stop()}>
                                                                              // slow:true = <id>_s.mp3(천천히 녹음본). 재생 속도는 절대 안 바꿈
                                                                              // when = ctx 시각(없으면 바로). wave·glow 기본 true(물결 · 보라 빛 자동)
                       playBuf(buffer, {…같음}) -> {when, dur, end, stop()}    // 미리 load 한 버퍼를 같은 틱에 정확히 예약할 때
                       stop() }                                               // 이 판에서 튼 소리 모두 멈춤
    beat             WebAudio 시계 기준 박 스케줄러 + 가벼운 반주(킥 · 하이햇 · 목소리보다 14dB 아래)
                     { start(bpm, {at, dots, quiet}) -> 박 0 의 ctx 시각     // dots:4 = 박 점을 알아서 켬 · quiet:true = 반주 소리 없이 시계만
                       time(n) -> 박 n 의 ctx 시각 · pos() -> 지금 들리는 박 위치(소수) · bpm
                       on(fn)   fn(n, when) 을 박마다(실제 소리보다 0.12초쯤 먼저) 부름 · stop() }
    sfx(name, when?) 'tick'|'hit'|'perfect'|'stamp'
    tapZone(el, fn)  탭 입력(pointerdown + 키보드 F·A·S·D·스페이스). fn({t, raw, x, y})
                       t = 귀에 들리는 시계로 옮긴 탭 시각(ctx 시각 − 출력 지연 − 내 탭 쏠림) → beat.time(n) 과 바로 견줍니다.
                     누르는 즉시 연두 물결 한 칸과 짧은 진동은 core 가 냅니다({wave:false} 로 끔).
    now()            귀에 들리는 지금(ctx 시각 − 출력 지연 − 내 탭 쏠림). 그림은 이 시계를 읽기만 하세요.
    wait(sec) · at(ctxTime)   기다리기. 닫기를 누르면 바로 풀리고 false 를 돌려줌 → `if(!await stage.wait(1)) return`
    mic              { open() -> Promise<boolean>, level() 0~1, close() }  열려 있는 동안 wave.me 에 알아서 들어감. 소리는 저장하지 않음
    aborted          닫기를 누르면 true
    일러두기: setTimeout 으로 박을 세지 마세요. 소리는 when 으로 미리 예약하고, 판정은 tapZone 의 t 와 beat.time(n) 의 차이로 합니다.

  ■ 판정 · 지연 보정
    LIVE.JUDGE = {perfect:.060, good:.120, near:.200}(초) · LIVE.judge(dt) -> 'perfect'|'good'|'near'|'miss' · LIVE.JUDGE_KO[kind] = 화면 글
    LIVE.lat.add(dt)   판정한 탭의 쏠림 표본(초). 최근 12개의 중앙값을 「내 탭 쏠림」으로 써서 tapZone 의 t · now() 에서 뺍니다(4개부터 · 기기에 저장)
    LIVE.lat.offset()  지금 쓰는 쏠림(초)

  ■ 결과 카드 (result.js)
    run(card, sum) -> { next:'voice'|'more'|'home', said?:boolean }
    card: { el           속을 채울 자리(#rBody)
            where(text) · count(text)                         맨 위 작은 글 두 칸
            buttons([{id,label,sub,main}]) -> Promise<id>     아래 단추 줄(main = 큰 연두 단추 하나)
            Wave(canvas) · load(id) · play(id|buffer,{wave}) · sfx(name)
            commit(said) -> sum                               입 판: 「소리 내어 말했나요?」 답을 기록하고 새 sum 을 돌려줌(안 부르면 core 가 said 로 부름) }
    sum : { kind:'quiet'|'voice', key, sent, day,
            scene:{name, idx, n, next},                       지금 역 · 다음 역 이름
            first:{n, of},                                    이 판 「처음 듣고 바로」
            base:{date, n, of}|null,                          1일차 기준점
            taps, reps, kept(오늘 남은 문장), can(할 수 있는 말), due(다시 들를 말),
            stamps:[{key, jp, ko, level:'deep'|'light'|null, newDeep}],   이 판에서 다룬 문장의 도장
            skills:{listen,speak,read,write}(0 ○ · 1 ◐ · 2 ●),
            canVoice(조용한 판 뒤 입 판이 남았나), hasNext(다음 새 문장이 있나),
            ── 하루 순서 담당이 덧붙인 칸(DAY_RULES §6 을 그릴 재료) ──
            dayType:'first'(장면 첫날) | 'normal' | 'restart'(다시 시작 판),
            big:{type:'first'|'kept'|'left'|'voice', label, n, of|null, above:{label:'할 수 있는 말',n}|null},
                 first = 「처음 듣고 바로 n/3」(그날 소리 점검 3마디) · kept = 「오늘 남은 문장 n」(소리 점검이 없던 날) · left = 「아직 남은 문장 n/3」(다시 시작 판)
                 voice = 입 판(label 「통했다」|「다시 붙잡았다」|「한 번 더 해 봐요」 · n/of = 첫 번에)
            small:[{id:'main'|'taps'|'base'|'grow'|'kept'|'said'|'regrab', label, n, of|null, text(그대로 찍을 글)} …],
            check:{n,of}(소리 점검 첫 번 · 없던 판은 null) · main:{n,of}(본무대 첫 번 · 「오늘 말 뜻 n/4」) · first = check 와 같음(없으면 {n:0,of:0}),
            base:{date,n,of}|null(이 장면 1일차 「처음엔 n/3」) · grow:{scene, from:{date,n,of}, to:{date,n,of}}|null(「첫날 1/3 → 오늘 3/3」),
            tapsOf · hit · regrab(조용한 판 = 다시 붙잡은 문장 수 · 입 판 = 다시 붙잡은 마디 수),
            singRes:{ok,asr,mic,voiced,said,firstN,caught,retried,of,retry,rt}(입 판: g_sing 결과 그대로 · 조용한 판은 null),
            sing:{n,of} · through:'ok'|'regrab'|'tomorrow' · said:'yes'|'echo'|'silent'|null · saidAdd · saidAll · asr · micQuiet · meWave · meKind,
            stamps[] 에 더한 칸: mark:'heard'(연한 「들림」)|'said'(연한 「말함」)|'mine'(진한 「내 말」)|null · isNew(이 판에서 얻음) · dots(뜻 확인 0~2 = 점 n/2) · note(도장 없는 줄의 글)|null,
            grid:{sent:{v:[듣,말,읽,쓰],chg:['listen'|'speak' …]}, word:{…}, pat:{…}}   이 판 문장들 가운데 가장 높은 칸 · 이 판에서 오른 칸,
            cells:[{key,jp,ko,isNew,listen:{from,to},speak:{from,to}}]             문장 칸 변화(0 ○ · 1 ◐ · 2 ●),
            words:[{text,read,mean,key,listen:{from,to},speak:{from,to}}]          낱말 칸 변화,
            patterns:[{key,name(내 대답 끝 덩어리의 쪽지),jp,listen:{from,to},speak:{from,to}}]   문형 칸 변화(◐까지),
            scene.done · scene.of(이 장면에서 배운 문장 수 / 전체),
            tomorrow(내일 예고 글) · note(그 밖의 한 줄 · 없으면 null) }
    card.commit(said): true|'yes' = 「네, 안 듣고 말했어요」 · 'echo' = 「따라서 말했어요」 · 그 밖(false|'silent'|없음) = 말하기 기록 없음
  ■ 기록에서 뽑는 값(읽기 전용)
    LIVE.today() 'YYYY-MM-DD'(모든 날짜 계산은 여기 한 곳 · ?day=N 이면 N일 뒤) · LIVE.dateOf(±n)
    LIVE.rec = { learned(key), light(key)(오늘 연한 도장), deep(key)(진한 도장), canSay()[…], kept()[…], due()[…], owe()[…],
                 week()[{date,on,today}×7], first()({n,of} 오늘), base(), skills(key), words()[낱말 카드 원자료], day() }
      연한 도장 = 그날 뜻 확인을 한 번이라도 통과
      진한 도장 = 배운 날이 아닌 서로 다른 날에 뜻 확인을 첫 번에 통과 2번 + 말하기 확인 1번(아무 날)
      다시 들를 말 = 앞서 배웠고, 진한 도장이 아니고, 오늘 아직 확인 안 한 말(+ 말하기 확인이 밀린 말)
    저장 칸은 localStorage 'dkbeat.lab.live' 하나(JSON). 밖으로 보내는 것은 없습니다.
    ── 하루 순서 담당이 고친 뜻(DAY_RULES §3 · §4 · §6) ──
      뜻 확인 1번   = 소리 점검의 「핵심」 문제를 첫 번에 맞힘(하루 한 문장 1번 · 본무대 · 대답뜻 · 덩어리 · 다시 낸 문제는 안 셈) → LIVE.rec.confirms(key)
      말하기 확인   = 입 판 마디2~4 에서 안 듣고 말함(인식 또는 스스로 확인) + 그 판 최종 3/4 이상 → LIVE.rec.spoken(key)
      연한 도장     = 그날 새 문장의 본무대 마디4(오늘 핵심)를 맞힘 「들림」 · 그날 말하기 확인 「말함」 → light(key)
      진한 도장     = 뜻 확인 2번(서로 다른 날) + 말하기 확인 1번 → deep(key)
      first()       = 그날 소리 점검 3마디의 첫 번 {n,of} · base(장면 id?) = 그 장면 귀 재 보기 값 · gap() = 빠진 날 수
      skills(key)   = 듣기: 그날 첫 핵심을 첫 번에 맞힌 날 하루 ◐ · 이틀 ● / 말하기: 말하기 확인 하루 ◐ · 이틀 ● · 따라 말하기는 ◐까지
      words()[].lv  = 낱말 칸(●는 서로 다른 문장 2개 + 이틀)

  ■ 혼자 돌려 보기
    index.html?only=rally | answer&mode=check | answer&mode=main | answer&mode=ear | sing | result&mode=quiet | result&mode=voice   (&key=<문장 열쇠> · answer&mode=main&restart=1)
      → 홈의 큰 단추가 그 판만 돌리고, 돌려준 값을 콘솔과 LIVE.last 에 남깁니다(기록은 안 함).
    ?day=N 오늘 + N일 · ?reset=1 기록 지움 · ?scene=S3 그 장면부터 시작(시험용 · 규칙표 예시가 S3)
    index.html?only=cut[&first=1][&gate=1]  오늘 말 소개만(first=1 = 장면 첫날 꼴 · gate=1 = 맨 처음 꼴: 보라 ▶ 하나부터)
    ?home=1 맨 처음에도 홈부터(안 주면 기록이 하나도 없는 첫 실행은 홈을 건너뛰고 바로 오늘 말 소개로 들어감 — 시험 대본은 &home=1)
  ■ 홈 · 오늘 말 소개 · 넘김 담당이 더한 것(12-17 밤)
    하루 순서: 「장면 컷」 자리에 「오늘 말 소개」(mod 'cut')를 매일 넣음(다시 시작 판 날은 없음) · 소개 앞에는 넘김 화면이 없음
    LIVE.seen(k) / LIVE.seen(k,true)  처음 보는 것인지(저장 칸 seen:{}) — 소개 'intro'(처음엔 눌러야 넘어감 · 그다음부터 4초 뒤 저절로)
  ■ 뼈대 2차(12-17 밤 · UX_SPEC)
    장면 순서는 여행자용 TRAVEL(S3 S4 S5 S1 S2 S6 S7 S8) · 1일차 「귀 재 보기」는 하루 순서에서 뺌(answer 의 mode 'ear' 는 ?only= 로만)
    넘김 화면: 아이콘 64 + 한 줄 · 1.6초 뒤 저절로(누르면 바로) · 같은 방식이 이어지는 곳(소개 → 연습 · 홈 → 소리 점검)에는 없음
    본무대·입 판에서 새로 해낸 날은 결과 앞에 「배웠다」 한 줄 1.5초(learned)
    stage.foot  창 밖 아래 큰 단추 자리(#foot · 읽으면 나타남 · 판이 끝나면 비워 숨김) · #bot(점·판정·한 줄)은 dots/judge/line 을 쓸 때만 나타남
    맨 위: 닫기 + 진행 칸(#tProg · 오늘 판 수만큼) — 장면 이름·칩은 없음
  ■ 3차 고치기(12-17 밤 · FIX3 가1~가10)
    LIVE.ko(key,'me'|'pa') · LIVE.koChunks(key,'me'|'pa')   뜻 글 한 곳(소개 · 홈 · 결과가 쓰는 글 = sent(key).me.ko / .pa.ko · 덩어리 뜻 배열) → 보기 · 되짚기도 이것을 쓸 것
    stage.state('think', text?, sub?)   「속으로 먼저 대답」 띠(연두 · 말풍선 그림 · 마이크 아님)
    sum 에 더 실리는 칸: myBuf · myRec(g_sing 이 준 그대로 · 저장 안 함) · asked · spokeOk(g_sing 값 그대로) · sayAlong(g_rally 의 sayAlong 합) · redo(많이 틀린 날 = 내일 이 말부터 다시)
       redo 인 날: sum.tomorrow = 「내일 이 말부터 다시」 · hasNext false · 홈은 「오늘은 여기까지」(입 판 · 한 판 더를 권하지 않음) · sum.due 와 홈 끝난 날 숫자 = 내일 다시 볼 말 수(최대 3)
    많이 틀린 날 규칙: 배운 날 오늘 핵심을 한 번도 못 맞혔고(연한 「들림」 없음) 입 판 말하기 확인도 없으면 → 다음에 하는 날 새 문장 대신 그 말을 소개 + 연습 + 본무대로 다시(그 말은 소리 점검에서 빠짐 · 한 문장에 한 번만 · 저장 s[열쇠].rd = 다시 배운 날, n = 그날로 옮김)
    오늘 말 소개: 덩어리 풀이마다 그 덩어리 소리 · 처음 보는 날은 큰 단추 「다음 n/m」으로 넘김(내 대답 소리가 끝날 때까지 잠금) · 저절로 곡 시작 없음(늘 눌러서)
    넘김: 소리 점검 → 소개 사이 「지난 말 n/3 → 이제 오늘 새 말」 1.6초
    닫기 ✕: 판 도중에는 「그만할까요」 확인(소개는 바로 닫힘 · 시험 대본은 &noask=1 이면 바로 닫힘)
    쏠림 보정 LIVE.lat: add(dt) 「딱!·좋아」 표본 · near(dt) 「아슬」 표본(같은 쪽 6개가 이어지면 받아들임 · 한 음에 한 번 친 것만 넘길 것) · seed([dt…]) 「따라 쳐 보기」 탭으로 첫 쏠림(표본이 없을 때만) · 상한 ±160ms
       손맛 실험실 값 승계(읽기만): localStorage dkbeat.feel.cur · dkbeat.feel.<speaker|wired|bt>{A, Vv, Asrc, autoFit, visAuto, visManual} 에 사람이 맞춘 값(Asrc 'cal')이 있으면 A 가 판정 기준(tapZone 의 t = ctx − 출력 지연 − A)
       · 판 중 표본은 A±40ms 안에서만 움직임 · 그림 시계 stage.now() = 판정 시계와 같되 autoFit 이 꺼져 있으면 그림 늦추기(A−Vv 또는 visManual)를 씀 · LIVE.lat.feel = {A, vis}|null
    LIVE.openFeel()   「이어폰 박 맞추기」: feel.html?back=<지금 주소> 로 감(홈 기록 줄 아래 작은 글 · 게임이 자기 화면에 두려면 이 함수를 부르면 됨)
  ■ 4차 고치기(12-17 밤 · FIX4 가) — ★ 새 길 이름 두 개(연습 판 담당이 씀)
    ① 멈춤 길(N4): 「그만할까요?」가 떠 있는 동안 판이 멈춤
       stage.paused          멈춰 있으면 true(읽기만)
       stage.onPause(fn)     멈추는 순간 fn() · stage.onResume(fn)  「계속하기」를 누른 순간 fn(멈춰 있던 초)
       멈춘 동안 core 가 알아서 하는 것(게임은 보통 아무것도 안 해도 됨):
         · 소리 장치를 통째로 멈춤(AudioContext.suspend) → 예약해 둔 소리 · beat · ctx.currentTime · stage.now() · tapZone 의 t 가 함께 서 있다가 「계속하기」 뒤 그 자리에서 이어짐(박 번호 · when 값은 그대로 유효)
         · stage.wait() · stage.at() 의 남은 시간이 서 있음 · stage.timer() 시간 막대가 서 있음 · tapZone 입력을 안 받음 · #win.paused 안의 CSS 애니메이션이 서 있음
       게임이 챙길 것: 벽시계(performance.now · Date · 자기 setTimeout · 마이크 인식 기다림)로 재는 것이 있으면 stage.paused 를 보거나 onPause/onResume 로 그만큼 미룸.
       마디를 처음부터 다시 하고 싶으면 onResume 안에서 직접(그때 stage.audio.stop() 뒤 새로 예약) — 안 해도 소리는 끊긴 자리에서 이어짐.
       「그만하기」는 전과 같이 stage.aborted = true(멈춤을 먼저 풀고 닫음).
    ② 박 맞추기 링크 숨김 길(N5): stage.feelLink(on)   맨 위 오른쪽 「이어폰 박 맞추기 ›」를 보임(true) · 숨김(false)
       ★ 기본이 「숨김」으로 바뀜(전에는 연습 판 내내 보임) → 연습 판이 자기 링크(.ryFeel)를 쓰는 동안은 아무것도 안 불러도 한 화면에 하나뿐.
         따라 쳐 보기가 끝난 뒤 맨 위에 두고 싶을 때만 stage.feelLink(true). 판이 끝나면 core 가 다시 숨김.
    박 맞추기 다녀오기(N6): LIVE.openFeel() 을 판 도중에 부르면 그 판 이름을 적어 두었다가, 돌아오면 「눌러서 이어 하기」 한 번 뒤 그날 순서의 그 판(연습)부터 다시 돎(소개 · 소리 점검은 다시 안 함 · 첫 실행자도 홈이 아니라 연습으로)
    쉰 날(N2 · 빠진 날 2일 이상 = 다시 시작 판): 홈 띠 「n일 만이에요 · 오늘은 배운 말만 다시」 · 소리 점검 뒤 넘김 「지난 말 n/3」 · 연습할 말 = 소리 점검에서 틀린 말 → 없으면 뜻 확인이 가장 적은 말(같으면 먼저 배운 말)
    넘김: 입 판 뒤 「방금, 글 없이…」 화면은 없앰(N3 · 판 끝에서 이미 봄) · 다시 배우는 날 본무대 끝은 「어제 놓친 말, 오늘은 들렸어요」(N17)
    뜻 덮어쓰기: extra.json 의 EX[열쇠].ko = {me,pa}(문장 뜻) · EX[열쇠].kc = {me:[…],pa:[…]}(덩어리 뜻 · 덩어리 수가 원본과 같을 때만)가 있으면 sent() 가 그 값을 먼저 씀 → LIVE.ko · LIVE.koChunks · 소개 · 홈 · 결과가 모두 따름(없으면 전과 같음)
  ■ 5차(12-17 밤 · 사용자: 「너무 빨리 진행돼 정신이 없다」) — 간지
    단계 사이마다(홈 → 소리 점검/소개 · 점검 → 소개 · 소개 → 연습 · 연습 → 본무대 · 결과 → 입 판 · 쉰 날 점검 → 연습) 간지 화면(#gate)에서 멈춤: 방금 한 것 한 줄 · 다음 단계 이름 · 어떻게 하는지 두 줄 · 큰 단추 「시작」
      → 누르면 「준비 — 시작!」 0.85초(신호음) 뒤 판 시작. 1.6초 저절로 넘김 화면은 모두 없앰. 본무대 뒤 「배웠다」 한 줄도 눌러서 넘김
    「설명 생략 · 다음부터 안 보기」 = 저장 칸 noHelp:1 → 이름 + 시작만 있는 짧은 간지(홈의 큰 단추로 막 들어온 첫 단계는 간지 없이 신호만) · 홈 「설정 ›」에서 다시 켬(이어폰 박 맞추기 링크도 설정 안으로 옮김 · id hFeel 그대로)
    맨 처음 실행: 간지 「시작」이 보라 ▶ 를 대신함(▶ 화면 없음)
    ★ 시험 대본은 &auto=1 — 간지와 「배웠다」 한 줄이 0.3초 뒤 저절로 넘어감(시작 신호 0.85초는 그대로 · 맨 처음 실행의 보라 ▶ 는 auto 일 때만 남음: 소리 장치는 눌러야 깨어나므로)
    sum.singRes.word = g_sing 이 판 끝에 띄운 글 그대로 · 홈 기록 줄 「다시 들를 말」 = 위 띠 「지난 말 n개」와 같은 수(오늘 소리 점검에서 볼 말 수)
  ■ 스테이지 단위(12-18 · 규칙표 scratchpad/live/STAGE_RULES.md) — 「오늘 끝」 잠금 없음 · 얼마든지 이어서
    칸(LIVE.map.nodes): 장(지금 장면 묶음 · SCN 순서 그대로) 마다 새 말1 → 새 말2 → 섞어 묻기(mix) → 새 말3(→ 새 말4) → 장면 무대(show). 다음 칸 = LIVE.map.next()
    새 말 = 조용한 판 그대로(앞에 이야기 한 토막 · story.js). 통과 = 본무대 마디4 맞힘(연한 「들림」). 못 넘음 → 「이 말 한 번 더」 · 잇달아 두 번(fails ≥ 2)이면 다음 칸 + 다시 들를 말 맨 앞(again)
    섞어 묻기 = answer mode 'check' 3마디(결과 카드 없이 「아직 기억하는 말 n/3」 한 장) · 장면 무대 = answer mode 'main'(key null · 핵심 4마디) + 장 카드 → (고르면) 입 쪽 sing
    뜻 확인(cf)은 소리 점검 · 섞어 묻기 · 장면 무대 조용한 쪽에서 셈(배운 날이 아닌 날만 · 하루 한 번) · 소리 점검은 다시 들를 말 6개 이상이면 6마디
    익힘 점 LIVE.rec.xp()(저장 안 함 · 기록에서 셈) · 레벨 LIVE.rec.level()(문턱 0/20/60/120/200/320/480/700/1000/1400) · 결과 뒤 한 화면(장 끝 축하 + 레벨업)
    결과 카드에 더 실리는 칸: sum.btns(단추 목록 · result.js 가 그대로 씀) · sum.lines([{tag,text}] 「내 책 n쪽」 · 내일 예고) · 결과 next 에 'again'(이 말 한 번 더) 더함
    저장 칸 더함: nodes · fails · again · lvSeen · lvSnap · book{open,end,read} · days[날].rest(권하는 쉼을 고른 날)
    내 책 LIVE.book() · 장면 무대 입 쪽은 g_sing 을 안 고침(12-18 리드) → opts.show · opts.showBars[4](장 순서) 를 넘기되 지금 g_sing 은 bars[2] + key 꼴로 돎(g_sing 담당 요청)
  ■ 두 문장 같은 무게(12-18 사용자): 소개 · 홈 · 결과에서 묻는 말도 내 대답과 같은 크기(꼬리표 「묻는 말」 · 「내 대답」) · 덩어리 상자 두 줄(위 묻는 말 · 아래 내 대답) · 물결 14px
 ════════════════════════════════════════════════════════════════════════ */
(function(){'use strict';
const LIVE=window.LIVE={};
LIVE.STORY=window.LIVE_STORY||{ch:{},before:{},after:{},who:{}};   /* 이야기 글(story.js · 표현 담당 확인 전) */
const Q=new URLSearchParams(location.search);
const KEY='dkbeat.lab.live';
const AUDIO_DIR='../flow_audio/';
/* 묶음(12-18 2권): 1권 N5 · 2권 N4. 문장 열쇠는 묶음끼리 안 겹침(duo-n4-…) → 자료는 열쇠로 합쳐 읽고, 박 표도 열쇠로 찾음 */
const BUNDLES=[{vol:1,curri:'../flow_curri.json',text:'../../try/duo_n5_g2.dat',extra:'extra.json'},
 {vol:2,curri:'../flow_curri_n4.json',text:'../../try/duo_n4.json',extra:'extra_n4.json'},
 {vol:3,curri:'../flow_curri_ps.json',text:'../../try/duo_ps.json',extra:'extra_ps.json'},
 {vol:4,curri:'../flow_curri_ad.json',text:'../duo_ad.json',extra:'extra_ad.json'},   /* 광고 권(특별 권) */
 {vol:5,curri:'../flow_curri_biz.json',text:'../duo_biz.json',extra:'extra_biz.json'}];   /* 12-23 사내 업무 일본어(열쇠 biz-0N-0M · 장 S18~S26 · 쌓기 곡은 drill/biz_bc.json) */   /* 12-22 특별 권 · 시편(열쇠 ps-0N-0M · 쌓기 곡만 · 천천히 녹음본 없음) */
const getJ=u=>fetch(u).then(r=>r.json()).catch(()=>new Promise(r=>setTimeout(r,500)).then(()=>fetch(u)).then(r=>r.json()));   /* 돌아온 직후 한 번 끊길 수 있어 한 번 더 받아 봄 */
const allOf=f=>Promise.all(BUNDLES.map(b=>getJ(b[f]))).then(a=>Object.assign({},...a));
let DATP=null,EXP=null;
LIVE.dat=()=>DATP||(DATP=allOf('text'));                                          /* 박 표 전부(열쇠 → 곡) · g_rally 가 씀 */
LIVE.extra=()=>EXP||(EXP=Promise.all(BUNDLES.map(b=>getJ(b.extra).catch(()=>({})))).then(a=>Object.assign({},...a)));   /* 덧자료 전부 · g_answer · g_sing 이 씀 */
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const num=x=>typeof x==='number'&&isFinite(x)?x:0;   /* 수가 아니거나 NaN · 무한이면 0 */
LIVE.esc=esc;

// ── 날짜(한 곳) ──────────────────────────────────────────────────
const DAY_SHIFT=parseInt(Q.get('day')||'0',10)||0;
const p2=n=>String(n).padStart(2,'0');
const dstr=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
function dateAt(off){const d=new Date();d.setDate(d.getDate()+DAY_SHIFT+(off||0));return d}
LIVE.today=()=>dstr(dateAt(0));
LIVE.dateOf=off=>dstr(dateAt(off));

// ── 저장 dkbeat.lab.live ─────────────────────────────────────────
//  { v:1,
//    s:   { 문장열쇠: { n:'배운 날', d:{ 날짜:{ listen:{ok,ng,ft}, speak:{…}, read:{…}, write:{…} } } } },   ft = 그날 첫 시도가 첫 번에 맞았나
//    days:{ 날짜:{ act:1, keys:[오늘 새 문장…], q:{열쇠:1 조용한 판 끝}, v:{열쇠:1 입 판 끝}, chk:1 소리 점검 함, taps, reps } },
//    base:{date,n,of}  「처음 듣고 바로」 1일차 기준점,
//    lat: [탭 쏠림 표본 ms …최근 12] }
if(Q.get('reset')){try{localStorage.removeItem(KEY);localStorage.removeItem(KEY+'.asr');localStorage.removeItem(KEY+'.pilot')}catch(e){}try{indexedDB.deleteDatabase(KEY+'.voice')}catch(e){}Q.delete('reset');history.replaceState(null,'',location.pathname+(Q.toString()?'?'+Q:''))}
const fresh=()=>({v:1,s:{},days:{},base:null,bases:{},lat:[]});
let ST=(()=>{try{const v=JSON.parse(localStorage.getItem(KEY));if(v&&v.v===1&&v.s&&v.days){v.bases=v.bases||{};return v}}catch(e){}return fresh()})();
/* 스테이지 단위(12-18 · STAGE_RULES §6): 옛 기록(v:1)을 그대로 읽고 칸만 더함 — nodes{'C1.mix':{d,n,of}, 'C1.show':{d,n,of,v}} · fails{열쇠:잇달아 못 넘은 수}
   · again[다시 들를 말 · 맨 앞이 먼저] · lvSeen(마지막으로 보여 준 레벨) · lvSnap{열쇠:보여 줄 때의 단계 1 들림 · 2 말함 · 3 내 말} · book{open{장:1} · end{장:1 장 끝 축하 봄} · read{열쇠:1}} */
{const o=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};ST.nodes=o(ST.nodes);ST.fails=o(ST.fails);ST.again=Array.isArray(ST.again)?ST.again.filter(k=>typeof k==='string'):[];
 ST.book=o(ST.book);ST.book.open=o(ST.book.open);ST.book.end=o(ST.book.end);ST.book.read=o(ST.book.read);ST.lvSnap=o(ST.lvSnap)}
function save(){try{localStorage.setItem(KEY,JSON.stringify(ST))}catch(e){}}
const KINDS=['listen','speak','read','write'];
const dayRec=()=>{const t=LIVE.today();return ST.days[t]||(ST.days[t]={})};
function mark(key,kind,ok,firstTry){
 if(!key||!KINDS.includes(kind))return;
 const t=LIVE.today(),r=ST.s[key]||(ST.s[key]={n:t,d:{}}),d=r.d[t]||(r.d[t]={}),c=d[kind]||(d[kind]={ok:0,ng:0,ft:null});
 if(c.ft===null)c.ft=!!(ok&&firstTry!==false);
 if(ok)c.ok++;else c.ng++;
 dayRec().act=1}
//  하루 순서 담당이 더한 저장 칸(DAY_RULES §3 · §4 · §5 · §6):
//    s[열쇠].d[날짜] 의 표시(1): cq 그날 핵심 문제가 나옴 · lc 그날 첫 핵심을 첫 번에 맞힘(듣기 칸) · ca 소리 점검에서 핵심이 나옴 · cf 뜻 확인 1번(소리 점검 핵심 첫 번)
//                              lt 연한 「들림」(그날 새 문장 · 본무대 마디4) · sc 말하기 확인(연한 「말함」) · se 따라 말함(말하기 ◐까지)
//    days[날짜]: first:{n,of} 그날 소리 점검 첫 번 · miss:[소리 점검에서 틀린 문장] · left:{n,of} · rk · rq · rv(다시 시작 판: 연습 문장 · 조용한 판 끝 · 입 판 끝)
//    bases[장면 id]: {date,n,of,keys, again:{date,n,of}} 귀 재 보기 값과 「같은 3문제 다시」 값 · 건너뛰면 {date,skip:1}
const flag=(k,f)=>{const t=LIVE.today(),r=ST.s[k]||(ST.s[k]={n:t,d:{}});(r.d[t]||(r.d[t]={}))[f]=1;dayRec().act=1};

// ── 기록에서 뽑는 값 ─────────────────────────────────────────────
let ORDER=[],SCN=[],ITEMS={},ROLE={},TXT={},EX={},ADS=[];
const TRAVEL=['S3','S4','S5','S1','S2','S6','S7','S8'];   /* 장면 순서(12-17 밤 리드 결정 · 여행자용): 편의점 → 식당 → 역 · 길 → 환영회 → 집 → … 노선도 이 순서 */
const R=LIVE.rec={};
const cell=(k,date,kind)=>{const r=ST.s[k];return r&&r.d[date]&&r.d[date][kind]||null};
const has=(k,date,f)=>!!cell(k,date,f);
const fdays=(k,f)=>{const r=ST.s[k];return r?Object.keys(r.d).filter(d=>r.d[d][f]).sort():[]};
const dayDiff=(a,b)=>Math.round((Date.parse(b+'T00:00:00Z')-Date.parse(a+'T00:00:00Z'))/864e5);
const today0=()=>ST.days[LIVE.today()]||{};
const lastAct=()=>{const t=LIVE.today();return Object.keys(ST.days).filter(d=>d<t&&ST.days[d].act).sort().pop()||null};
R.learned=k=>!!ST.s[k];
/* 이 문장을 처음 배우는 날인가(12-19 · 연습 판 · 입 판이 저장소를 직접 읽지 않게): 메모리 ST 기준 — 기록이 없거나 배운 날(s[열쇠].n)이 오늘이면 참.
   다시 배우는 판(redo)은 runRound 가 판 시작에 n 을 오늘로 옮기므로(저장보다 먼저) 그날도 참 */
LIVE.firstDay=k=>{const r=ST.s[k];return !r||r.n>=LIVE.today()};
R.confirms=k=>fdays(k,'cf').length;                    // 뜻 확인 수(서로 다른 날)
R.spoken=k=>fdays(k,'sc').length;                      // 말하기 확인 수(서로 다른 날)
const saidName=k=>fdays(k,'sa').length?'말함':'소리 냄';LIVE.saidName=saidName;
R.light=(k,date)=>{date=date||LIVE.today();return has(k,date,'lt')||has(k,date,'sc')};
R.deep=k=>R.confirms(k)>=2&&R.spoken(k)>=1;
R.canSay=()=>ORDER.filter(R.deep);
R.kept=()=>{const t=LIVE.today();return ORDER.filter(k=>ST.s[k]&&ST.s[k].n===t&&R.light(k))};   // 오늘 남은 문장 = 오늘 새로 배워 연한 도장을 받은 문장
R.due=()=>{const t=LIVE.today();return ORDER.filter(k=>ST.s[k]&&ST.s[k].n<t&&R.confirms(k)<2&&!has(k,t,'ca'))};
R.owe=()=>{const t=LIVE.today();return ORDER.filter(k=>ST.s[k]&&ST.s[k].n<t&&!R.spoken(k))};
R.week=()=>{const dow=(dateAt(0).getDay()+6)%7;return [0,1,2,3,4,5,6].map(i=>{const date=LIVE.dateOf(i-dow);return {date,on:!!(ST.days[date]&&ST.days[date].act),today:i===dow}})};
R.first=()=>today0().first||{n:0,of:0};                // 그날 소리 점검 3마디의 첫 번
R.base=id=>{const k=plan().key,sc=id?SCN.find(s=>s.id===id):k?sceneOf(k):null,b=sc&&ST.bases[sc.id];return b&&!b.skip?b:null};
// 칸: 듣기 = 그날 첫 핵심을 첫 번에 맞힌 날이 하루 ◐ · 이틀 ● / 말하기 = 말하기 확인한 날이 하루 ◐ · 이틀 ● · 따라 말하기는 몇 번이든 ◐
R.skills=k=>{const n=R.spoken(k);return {listen:Math.min(2,fdays(k,'lc').length),speak:n>=2?2:n||fdays(k,'se').length?1:0,read:0,write:0}};
R.day=()=>Object.keys(ST.days).filter(d=>ST.days[d].act&&d<LIVE.today()).length+1;
R.gap=()=>{const l=lastAct();return l?Math.max(0,dayDiff(l,LIVE.today())-1):0};      // 빠진 날 수(어제 했으면 0)
// 낱말 카드: 그 낱말이 든 문장의 칸을 따라감. ● = 서로 다른 문장 2개 이상 + 서로 다른 날 이틀
R.words=()=>{const m=new Map(),F={listen:'lc',speak:'sc'};
 for(const k of ORDER)for(const w of ITEMS[k].w||[]){const o=m.get(w[0])||{text:w[0],read:w[1],mean:w[2],audio:w[3],keys:[]};o.keys.push(k);m.set(w[0],o)}
 return [...m.values()].map(o=>{o.days={};o.sents={};o.lv={};
  for(const kind of KINDS){const per=o.keys.map(k=>F[kind]?fdays(k,F[kind]):[]);
   o.days[kind]=[...new Set(per.flat())].sort();o.sents[kind]=o.keys.filter(k=>R.skills(k)[kind]>0).length;
   o.lv[kind]=o.sents[kind]>=2&&o.days[kind].length>=2?2:o.sents[kind]?1:0}
  return o})};
// 칸 한 벌 찍어 두기(판 앞뒤를 견줘 「오른 칸」을 냄): 문장 · 문형(문장이 ●면 ◐) · 낱말
function snap(){const s={},p={},w={};
 for(const k of ORDER){if(!ST.s[k])continue;const v=R.skills(k);s[k]=[v.listen,v.speak,0,0];p[k]=[v.listen>=2?1:0,v.speak>=2?1:0,0,0]}
 for(const o of R.words())w[o.text]=[o.lv.listen,o.lv.speak,0,0];
 return {s,p,w}}
// ── 자료 ─────────────────────────────────────────────────────────
const ko0=t=>String(t||'').replace(/\s*\(.*\)\s*$/,'');
const scNext=i=>{const a=SCN[i],b=SCN[i+1];return b&&(b.vol===5)===(a.vol===5)?b:null};   /* 사내 업무 책은 앞 책의 「다음 장」으로 안 보임 */
const sceneOf=k=>SCN.find(s=>s.ks.includes(k))||ADS.find(s=>s.ks.includes(k));   /* 광고 권 장은 지도 · 하루 순서에 안 들어감 */
const SENT={};
function sent(k){
 if(SENT[k])return SENT[k];const it=ITEMS[k],e=TXT[k];if(!it||!e)return null;
 /* 뜻 덮어쓰기(extra.json · 표현 담당이 채움): EX[열쇠].ko = {me,pa} 문장 뜻 · EX[열쇠].kc = {me:[…],pa:[…]} 덩어리 뜻(덩어리 수가 같을 때만) → 있으면 그 값, 없으면 원래 자료 */
 const X=EX[k]||{},w=isMe=>isMe?'me':'pa',oko=isMe=>{const v=X.ko&&X.ko[w(isMe)];return typeof v==='string'&&v?v:null},okc=(isMe,n)=>{const v=X.kc&&X.kc[w(isMe)];return Array.isArray(v)&&v.length===n?v:null};
 const side=(sp,ch,audio,isMe)=>{const p=e.parts.find(x=>x.speaker===sp)||{},info=p.chunks_info||[],same=info.length===ch.length,kc=okc(isMe,ch.length);
  return {jp:p.jp||ch.map(c=>c[0]).join(''),ko:oko(isMe)||ko0(p.ko_short||p.ko),kana:p.reading||'',sound:info.map(c=>c.ko_sound).join(' '),audio,
   chunks:ch.map((c,i)=>({jp:c[0],ko:kc&&typeof kc[i]==='string'&&kc[i]?kc[i]:c[1],audio:c[2],kana:isMe?(same?info[i].reading:''):c[3],sound:same?info[i].ko_sound:'',note:isMe?c[3]:c[4]}))}};
 const sc=sceneOf(k);
 return SENT[k]={key:k,scene:{id:sc.id,name:sc.name},role:ROLE[k]||'상대',me:side('me',it.c,it.s,true),pa:side('partner',it.p,it.ps,false)}}
LIVE.item=k=>ITEMS[k];LIVE.sent=sent;LIVE.sceneOf=sceneOf;
/* 뜻 글 한 곳(3차 가1): 소개 · 홈 · 결과 · 보기 · 되짚기가 모두 이 글을 씀. who = 'me'(내 대답 · 기본) | 'pa'(상대 말). 없는 열쇠면 '' · [] */
LIVE.ko=(k,who)=>{const s=sent(k),p=s&&s[who==='pa'?'pa':'me'];return p?p.ko:''};
LIVE.koChunks=(k,who)=>{const s=sent(k),p=s&&s[who==='pa'?'pa':'me'];return p?p.chunks.map(c=>c.ko):[]};
Object.defineProperty(LIVE,'order',{get:()=>ORDER});Object.defineProperty(LIVE,'scenes',{get:()=>SCN});

// ── 소리 ─────────────────────────────────────────────────────────
let HOLD=false;   /* 멈춤(N4): 참이면 소리 장치를 다시 깨우지 않음 */
const A={ctx:null,off:null,bufs:new Map(),envs:new WeakMap(),voice:null,band:null,fx:null,noise:null};
const DBG=LIVE._dbg={draws:0,decoded:0,played:0};
function ctx(){
 if(!A.ctx){const C=window.AudioContext||window.webkitAudioContext;A.ctx=new C({latencyHint:'interactive'});A.ctx.onstatechange=()=>{if(HOLD&&A.ctx.state==='running')A.ctx.suspend()};   /* 멈춘 동안 누가 깨워도 다시 세움 */
  const g=v=>{const n=A.ctx.createGain();n.gain.value=v;n.connect(A.ctx.destination);return n};
  A.voice=g(1);A.band=g(.2);A.fx=g(.5);          // 반주 0.2 = 목소리보다 14dB 아래
  const nb=A.ctx.createBuffer(1,A.ctx.sampleRate*.25,A.ctx.sampleRate),ch=nb.getChannelData(0);for(let i=0;i<ch.length;i++)ch[i]=Math.random()*2-1;A.noise=nb}
 if(A.ctx.state!=='running'&&!HOLD)A.ctx.resume();
 return A.ctx}
// 탭하기 전(홈 물결 그림)에는 소리 장치를 깨우지 않고 풀기만 함
const decoder=()=>A.ctx||A.off||(A.off=new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,1,48000));
/* 12-21 폰 메모리: 풀어 둔 소리 전체를 64MB 안으로(곡 하나 + 그 판 덩어리 소리)(가장 오래 안 쓴 것부터 놓음) — 곡(1분 ≈ 22MB)도 짧은 덩어리 소리도 · 예전엔 안 놓아 오래 하면 폰 브라우저·앱이 죽음 */
const MEMCAP=64e6,SZ=new Map();let memUse=0;
function bigKeep(id,b){const s=b.length*b.numberOfChannels*4;if(SZ.has(id))memUse-=SZ.get(id);SZ.delete(id);SZ.set(id,s);memUse+=s;
 for(const [k,v] of SZ){if(memUse<=MEMCAP||k===id)break;SZ.delete(k);memUse-=v;A.bufs.delete(k)}
 DBG.memMB=Math.round(memUse/1e6);DBG.bigHeld=SZ.size}
function load(id){
 if(typeof id!=='string')return Promise.resolve(id);
 let p=A.bufs.get(id);if(p&&SZ.has(id)){const v=SZ.get(id);SZ.delete(id);SZ.set(id,v)}   /* 다시 쓰면 최근으로 */
 if(!p){p=fetch(AUDIO_DIR+id+'.mp3').then(r=>{if(!r.ok)throw new Error('소리 파일 없음: '+id);return r.arrayBuffer()}).then(a=>decoder().decodeAudioData(a)).then(b=>{DBG.decoded++;bigKeep(id,b);return b});
  A.bufs.set(id,p);p.catch(()=>A.bufs.delete(id))}
 return p}
// 소리 크기 봉투: 10ms 마다 RMS → 0~1
function env(buf){
 let e=A.envs.get(buf);if(e)return e;
 const d=buf.getChannelData(0),w=Math.max(1,Math.round(buf.sampleRate*.01)),n=Math.ceil(d.length/w);e=new Float32Array(n);let mx=1e-6;
 for(let i=0;i<n;i++){let s=0;const a=i*w,b=Math.min(d.length,a+w);for(let j=a;j<b;j++)s+=d[j]*d[j];e[i]=Math.sqrt(s/(b-a));if(e[i]>mx)mx=e[i]}
 for(let i=0;i<n;i++)e[i]=Math.pow(e[i]/mx,.7);
 A.envs.set(buf,e);return e}
function playBuf(buf,o){o=o||{};const c=ctx(),when=Math.max(o.when||0,c.currentTime+.02),src=c.createBufferSource(),g=c.createGain();
 src.buffer=buf;g.gain.value=o.gain==null?1:o.gain;src.connect(g);g.connect(A.voice);if(LAT.cold)LAT.fix();if(o.len!=null){src.start(when,o.off||0,o.len);if(o.fade){const e=when+o.len;g.gain.setValueAtTime(g.gain.value,Math.max(when,e-o.fade));g.gain.linearRampToValueAtTime(0,e)}}else src.start(when);   /* 12-22 off · len = 곡 안 한 토막(복사본 없이 · 속도 그대로) · fade = 끝 줄임 */   /* 소리를 막 켠 직후엔 출력 지연이 0 으로 읽힘 → 아직 0 이면 소리 직전에 다시 읽음(한번 잡힌 값은 판 도중 안 바꿈) */DBG.played++;   // 재생 속도는 건드리지 않음
 const h={when,gain:g.gain,dur:o.len!=null?o.len:buf.duration,buffer:buf,stop(){try{src.stop()}catch(e){}}};h.end=new Promise(r=>{src.onended=()=>r()});return h}
function tone(type,f0,f1,dur,vol,when){const c=ctx(),t=Math.max(when||0,c.currentTime),o=c.createOscillator(),g=c.createGain();
 o.type=type;o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t+dur);
 g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);return {o,g,t,dur}}
function fire(x,dest){x.g.connect(dest);x.o.start(x.t);x.o.stop(x.t+x.dur+.02)}
function hiss(dur,vol,when,dest,hp){const c=ctx(),t=Math.max(when||0,c.currentTime),s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();
 s.buffer=A.noise;f.type='highpass';f.frequency.value=hp;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f);f.connect(g);g.connect(dest);s.start(t);s.stop(t+dur+.02)}
function sfx(name,when,k){ctx();
 if(name==='tick')fire(tone('square',1760,1760,.03,.25,when),A.fx);
 else if(name==='hit')fire(tone('triangle',260,130,.09,.8,when),A.fx);
 else if(name==='perfect'){const t=Math.max(when||0,A.ctx.currentTime);fire(tone('square',880,880,.05,.3,t),A.fx);fire(tone('square',1320,1320,.08,.3,t+.05),A.fx)}
 else if(name==='clap'||name==='clap2'){hiss(.08,.5,when,A.fx,1400);fire(tone('triangle',name==='clap2'?330:220,name==='clap2'?165:110,.07,.6,when),A.fx)}   /* 12-23 박 판: 박마다 치는 손뼉 소리(clap2 = 말 첫소리 박) */
 /* 12-25 박 판(사용자 「소리가 여러 개로 바뀌고 있는데 · 마리오는 어떤 방식이었는지 보고 참고해서」): 같은 동작 = 늘 같은 소리 하나 · 상자 = 짧은 첫 음 + 0.08초 뒤 높은 둘째 음이 길게 울림(원리만 · 음과 음색은 우리 것 — 곡의 조 올림다단조의 도# → 솔#) · whiff = 상자 없이 뛴 소리(아주 작게) */
 else if(name==='box'){const t=Math.max(when||0,A.ctx.currentTime);for(const [f,d,a,l] of [[1108.7,0,.07,.2],[1661.2,.08,.42,.24]]){fire(tone('triangle',f,f,a,l,t+d),A.voice);fire(tone('square',f,f,a*.7,l*.16,t+d),A.voice)}}
 else if(name==='whiff')hiss(.05,.07,when,A.voice,5000);
 else if(name==='stamp'){fire(tone('sine',110,42,.2,1,when),A.fx);hiss(.07,.5,when,A.fx,1200)}}
LIVE.audio={get ctx(){return ctx()},load,env,playBuf};LIVE.sfx=sfx;

// ── 판정 · 지연 보정 ─────────────────────────────────────────────
LIVE.JUDGE={perfect:.060,good:.120,near:.200};
LIVE.JUDGE_KO={perfect:'딱!',good:'좋아',near:'아슬',miss:'놓침'};
LIVE.judge=dt=>{const a=Math.abs(dt),J=LIVE.JUDGE;return a<=J.perfect?'perfect':a<=J.good?'good':a<=J.near?'near':'miss'};
// 손맛 실험실 값 승계(가10 · 읽기만): dkbeat.feel.cur(지금 장치) · dkbeat.feel.<장치>{A 소리 지연 ms · Vv 눈 지연 · autoFit · visAuto · visManual}
//  stage.html 과 같은 뜻: 판정 시계 = 소리 시계 − 출력 지연 − A · 그림 늦추기 = autoFit 이면 A, 아니면 visAuto ? A−Vv : visManual
const FEEL={on:false,A:0,vd:null,ol:null};   /* ol = 맞출 때 기기가 알려 준 출력 지연(초 · feel.html lastOL) — A 는 이 값 대비로 저장됨 */
function feelRead(){let on=false,a=0,vd=null,ol=null;
 try{let p=JSON.parse(localStorage.getItem('dkbeat.feel.cur')||'"bt"');if(!/^(speaker|wired|bt)$/.test(p))p='bt';const v=JSON.parse(localStorage.getItem('dkbeat.feel.'+p)||'null');
  const n=v&&typeof v==='object'&&v.A!=null&&v.A!==''&&typeof v.A!=='boolean'&&typeof v.A!=='object'?Number(v.A):NaN;   /* 글자로 적힌 수("180")는 수로 읽고, 수가 아니면 맞춘 값이 없는 것으로 봄 */
  if(v&&v.Asrc==='cal'&&isFinite(n)){on=true;   /* 사람이 맞춘 값(Asrc 'cal')만 씀 · 맞춘 적 없는 기본값(bt 200)은 안 씀 */a=clamp(n,-300,700);const af=v.autoFit==null?1:v.autoFit,va=v.visAuto==null?1:v.visAuto;vd=af?null:va?a-(v.Vv==null?20:num(+v.Vv)):num(+v.visManual);ol=typeof v.lastOL==='number'&&isFinite(v.lastOL)?clamp(v.lastOL,0,1000)/1000:null}}catch(e){on=false;a=0;vd=null;ol=null}
 FEEL.on=on;FEEL.A=a;FEEL.vd=vd;FEEL.ol=ol;const tag=on?a:null;
 if((ST.latA==null?null:ST.latA)!==tag){ST.lat=[];ST.latA=tag;save()}}   /* 기준이 바뀌면 내 표본은 버림(내 저장 칸만 고침 · 실험실 값은 절대 안 씀) */
const med=a=>{a=a.slice().sort((x,y)=>x-y);const m=a.length>>1;return a.length%2?a[m]:(a[m-1]+a[m])/2};
const LAT=LIVE.lat={out:0,LIM:160,TRIM:40,nr:[],ns:0,
 /* 12-24 박 판(사용자 「탭핑박과 기차의 등장 위치의 발란스가 맞지 않아」): 기기에 남은 옛 버릇 · 실험실 값이 그림을 최대 0.2초 밀고 있었음 → game(true) 동안은 기기 출력 지연만 믿고, 그 자리에서 친 톡이 0.07초 넘게 고르게 늦을 때만(블루투스가 지연을 안 알려 줄 때) 맞춤 · 저장 안 함 */
 g:false,gs:[],game(on){if(this.g===!!on)return;this.g=!!on;this.gs=[];this.nr=[];this.fix();clearInterval(this.fo);if(this.g)this.follow()},
 /* 소리 지연은 판 도중에도 변함(재 보니 20초에 188 → 292ms) → 최근 1초 가운데 값을 0.1초에 최대 4ms 씩 따라감(눈에 안 띄게 · 10ms 안쪽은 그대로) */
 fo:0,follow(){const c=A.ctx,s=[];this.fo=setInterval(()=>{if(A.ctx!==c||!this.g){clearInterval(this.fo);return}if(!c||c.state!=='running'||!num(c.outputLatency))return;s.push(this.read());if(s.length>10)s.shift();if(s.length<5)return;const d=med(s)-this.out;if(Math.abs(d)>.01)this.out+=clamp(d,-.004,.004)},100)},
 // 쏠림 보정(3차 가8 · 가10): 실험실 값이 있으면 그것이 기준(A) · 판 중 표본은 그 위에서 ±40ms 만 움직임 / 없으면 표본 중앙값(4개부터 · 상한 ±160ms)
 //  표본은 한 음에 한 번 친 「딱!·좋아」(add) + 같은 쪽 「아슬」이 6개 이어질 때 그 6개(near) · 난타(한 음에 여러 번)는 게임이 안 넘김
 get feel(){return FEEL.on?{A:FEEL.A,vis:Math.round(this.vis()*1000)}:null},
 base(){return FEEL.on?num(FEEL.A):0},
 samples(){const b=this.base();return (Array.isArray(ST.lat)?ST.lat:[]).filter(x=>typeof x==='number'&&isFinite(x)&&Math.abs(x-b)<=this.LIM)},
 /* 아래 셋은 어떤 저장 값이 와도 늘 유한한 수(초)를 돌려줌 — NaN 이 시계에 들어가면 고리 · 판정이 통째로 섬 */
 offset(){if(this.g){if(this.gs.length<3)return 0;const m=med(this.gs)/1000;return m>.07?Math.min(m,.2):0}const s=this.samples(),b=this.base();if(s.length<4)return b/1000;const m=med(s);return num((FEEL.on?clamp(m,b-this.TRIM,b+this.TRIM):m)/1000)},
 vis(){if(this.g)return this.offset();return num(FEEL.on&&FEEL.vd!=null?this.offset()-(FEEL.A-FEEL.vd)/1000:this.offset())},     // 그림 늦추기(초)
 push(raws){if(this.g){this.gs=this.gs.concat(raws.filter(x=>isFinite(x))).slice(-6);return}const b=this.base();ST.lat=this.samples().concat(raws.filter(x=>isFinite(x)).map(x=>Math.round(clamp(x,b-this.LIM,b+this.LIM)))).slice(-12);save()},
 add(dt){if(!isFinite(dt))return;this.nr=[];this.push([(dt+this.offset())*1000])},
 near(dt){if(!isFinite(dt))return false;const sg=dt>0?1:-1;if(sg!==this.ns){this.nr=[];this.ns=sg}this.nr.push((dt+this.offset())*1000);if(this.nr.length<6)return false;
  if(Math.max(...this.nr)-Math.min(...this.nr)>110){this.nr.shift();return false}const a=this.nr;this.nr=[];this.push(a);return true},
 seed(dts){if(this.g||FEEL.on||this.samples().length>=4||!dts||dts.length<3)return false;const o=this.offset(),a=dts.map(d=>(d+o)*1000);
  if(Math.max(...a)-Math.min(...a)>120)return false;this.push(a);return true},      // 「따라 쳐 보기」 탭으로 첫 쏠림 잡기(표본이 아직 없을 때만)
 reset(){if(this.g){this.gs=[];this.nr=[];return}ST.lat=[];this.nr=[];save()},
 reload(){feelRead();this.nr=[]},
 /* 출력 지연(12-19 · 폰에서 0~52ms 로 시작해 몇 초 뒤 120~256ms 로 오름 → 한 번 읽고 고정하면 그림 · 판정이 소리보다 100ms 넘게 이름):
    · 박 맞추기 값(A · Asrc 'cal')이 있고 그때의 출력 지연(lastOL)이 적혀 있으면 out = lastOL 고정(A 가 「그때 출력 지연 대비」라서 · 지금 읽은 값을 쓰면 오른 만큼 두 번 뺌)
    · 없으면 기기 값을 다시 읽어 「자리 잡은 값」을 찾음: 소리 장치가 도는 동안 0.1초마다 읽고, 첫 0 아닌 값에서 3초가 지난 뒤 0.5초 동안 10ms 안으로 머물면 그 중앙값 · 5초가 지나면 마지막 1초 중앙값(첫 1초 안의 낮은 값에 머무는 것을 자리 잡음으로 보지 않게) → 그 뒤 이 소리 장치에서는 고정
    · out 이 바뀌는 때는 둘뿐: fix()(판 · 화면 시작 — 게임들이 out 을 읽기 전) · settle()(연습 판이 듣기 칸 · 따라 쳐 보기에서 부름). 판 도중 다른 때는 안 바뀜(치는 칸 · 다른 판의 시계가 안 튐) · 판정 시계(heard · tapZone)와 그림 시계가 같은 out 을 씀
    cold = 소리 장치를 막 켜서 outputLatency 가 아직 0 으로 읽힘(baseLatency 만 잡힘) → 값이 잡힐 때까지는 소리 직전마다 다시 읽음 */
 cold:false,first:null,upd:null,updAt:null,cand:null,src:'',tk:null,
 read(){const c=A.ctx;return c?clamp(num(c.outputLatency)+num(c.baseLatency),0,1):0},
 track(){const c=A.ctx;if(!c||!this.g&&FEEL.on&&FEEL.ol!=null)return;const T=this.tk;if(T&&T.c===c)return;if(T)clearInterval(T.id);this.cand=null;this.first=null;this.upd=this.updAt=null;
  const t={c,s:[],t0:null,id:0};this.tk=t;
  t.id=setInterval(()=>{if(A.ctx!==c||c.state==='closed'){clearInterval(t.id);return}if(c.state!=='running')return;const ol=num(c.outputLatency);if(!ol)return;
   const now=c.currentTime,v=this.read();if(t.t0==null)t.t0=now;t.s.push([now,v]);t.s=t.s.filter(x=>now-x[0]<=1.05);
   const last=t.s.filter(x=>now-x[0]<=.5),vs=last.map(x=>x[1]),ok=now-t.t0>=3&&Math.max(...vs)-Math.min(...vs)<=.01,cap=now-t.t0>=5;
   if(ok||cap){this.cand=med((ok?last:t.s).map(x=>x[1]));clearInterval(t.id)}},100)},
 fix(){const c=A.ctx;
  if(!this.g&&FEEL.on&&FEEL.ol!=null){this.out=FEEL.ol;this.cold=false;this.src='맞출 때 지연';if(this.first==null)this.first=this.out;return}
  this.track();
  if(this.cand!=null){this.settle();return}
  const ol=c?num(c.outputLatency):0;this.out=this.read();this.cold=!!c&&'outputLatency' in c&&!ol;this.src='기기(자리 잡기 전)';if(!this.cold&&this.first==null)this.first=this.out},
 settle(){if(this.g&&this.src==='기기(자리 잡음)')return false;if(this.cand==null||!this.g&&FEEL.on&&FEEL.ol!=null)return false;if(Math.abs(this.out-this.cand)>.0005){this.out=this.cand;this.upd=this.cand;this.updAt=A.ctx?A.ctx.currentTime:null}this.cold=false;this.src='기기(자리 잡음)';return true}};
/* 막 켠 소리 장치: 빈 소리를 흘리며 출력 지연이 잡히기를 잠깐(길어야 0.8초) 기다림 → 판 도중에 시계가 뒤로 튀지 않게 */
async function warm(){const c=A.ctx;if(!c||!LAT.cold)return;try{const s=c.createBufferSource();s.buffer=c.createBuffer(1,Math.round(c.sampleRate*.9),c.sampleRate);s.connect(c.destination);s.start()}catch(e){}
 const t=performance.now();while(LAT.cold&&performance.now()-t<800){await sleep(40);LAT.fix()}}
feelRead();
const heard=()=>ctx().currentTime-LAT.out-LAT.offset();          // 판정 시계
const seenNow=()=>ctx().currentTime-LAT.out-LAT.vis();           // 그림 시계(실험실에서 그림 늦추기를 따로 둔 사람만 판정 시계와 다름)
function vib(ms){try{if(navigator.vibrate&&navigator.userActivation&&navigator.userActivation.hasBeenActive)navigator.vibrate(ms)}catch(e){}}

// ── 물결 부품(캔버스 하나) ───────────────────────────────────────
//  보라 = 원어민 소리의 실제 크기 봉투 · 연두 = 나(탭 · 마이크 세기)
function Wave(cv){
 const g=cv.getContext('2d'),STEP=7,BW=4,VO='#9d8cff',ME='#c8ff3e';
 let nat=null,me=[],lv=0,last=0,raf=0,gone=false;
 function size(){const r=window.devicePixelRatio||1,w=cv.clientWidth,h=cv.clientHeight,W=Math.round(w*r),H=Math.round(h*r);
  if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}g.setTransform(r,0,0,r,0,0);return [w,h]}
 function bar(x,v,h,col,a){const bh=Math.max(BW,v*h*.94);g.globalAlpha=a;g.fillStyle=col;const y=(h-bh)/2,r=BW/2;
  g.beginPath();if(g.roundRect)g.roundRect(x,y,BW,bh,r);else g.rect(x,y,BW,bh);g.fill()}
 function draw(){
  const [w,h]=size();if(!w||!h)return false;g.clearRect(0,0,w,h);DBG.draws++;
  const nw=nat?(me.length?Math.floor(w*.6):w):0,now=A.ctx?seenNow():0;let busy=false;
  if(nat){const n=Math.max(4,Math.floor(nw/STEP)),p=nat.t0==null?1:clamp((now-nat.t0)/nat.dur,0,1),x0=(nw-n*STEP+STEP-BW)/2,e=nat.env;
   for(let i=0;i<n;i++){const a=Math.floor(i/n*e.length),b=Math.max(a+1,Math.floor((i+1)/n*e.length));let v=0;for(let j=a;j<b;j++)if(e[j]>v)v=e[j];
    const f=(i+.5)/n;bar(x0+i*STEP,v,h,VO,f<=p?1:.32)}
   if(nat.t0!=null&&now<nat.t0+nat.dur)busy=true}
  if(me.length||lv>.02){const x0=nat?nw+STEP:0,n=Math.max(1,Math.floor((w-x0)/STEP)),from=Math.max(0,me.length-n);
   for(let i=from;i<me.length;i++)bar(x0+(i-from)*STEP,me[i],h,ME,1)}
  g.globalAlpha=1;return busy}
 function loop(){raf=0;if(gone)return;const t=performance.now();
  if(lv>.02&&t-last>=45){me.push(lv);if(me.length>90)me.shift();lv*=.5;last=t}
  const busy=draw();if(busy||lv>.02)raf=requestAnimationFrame(loop)}
 const kick=()=>{if(!raf&&!gone)raf=requestAnimationFrame(loop)};
 const W={el:cv,
  native(b,when){if(typeof b==='string'){load(b).then(x=>W.native(x,when)).catch(()=>{});return W}
   nat={env:env(b),t0:when==null?null:when,dur:b.duration};me=[];lv=0;kick();return W},
  me(level){lv=Math.max(lv,clamp(level,0,1));kick();return W},
  meStatic(a){me=a.slice();lv=0;kick();return W},
  clear(){nat=null;me=[];lv=0;kick();return W},
  redraw:kick,destroy(){gone=true;cancelAnimationFrame(raf)}};
 return W}
LIVE.Wave=Wave;

// ── 화면 넘기기 ──────────────────────────────────────────────────
function show(id){if(typeof plStop==='function')plStop();for(const s of document.querySelectorAll('.scr'))s.classList.toggle('on',s.id===id);tabsSync(id)}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

// ── 무대 껍데기 ──────────────────────────────────────────────────
const MODS={};
LIVE.reg=(name,mod)=>{MODS[name]=mod};
let CUR=null,LEAVING=false;   // 지금 도는 판 · 다른 화면(feel.html)으로 떠나는 중
// 상태 띠 다섯 상태(UX_SPEC §2): 듣기 보라 · 내 차례(치기 · 말하기) 연두 · 고르기 흰색 · 되짚기 연보라
const sIcon=p=>'<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';
const STATE={listen:{cls:'v',text:'듣기',icon:sIcon('<path d="M9 19.5c0 3 2 4.500 4 4.500 3.500 0 3.500-4 6-6 1.600-1.300 3-3.300 3-6.500a8 8 0 0 0-16 0"/><path d="M10.500 11.500a3.500 3.500 0 0 1 7 0c0 2-2 2.500-2 4.500"/>')},
 tap:{cls:'m',text:'내 차례 · 톡 톡',icon:sIcon('<circle cx="14" cy="14" r="4.500" fill="currentColor" stroke="none"/><circle cx="14" cy="14" r="10"/>')},
 speak:{cls:'m',text:'내 차례 · 말해요',icon:sIcon('<rect x="10" y="3" width="8" height="14" rx="4"/><path d="M5.500 13a8.500 8.500 0 0 0 17 0M14 21.500V25"/>')},
 think:{cls:'m',text:'속으로 먼저 대답',icon:sIcon('<path d="M5 6.500h18a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9l-5.500 4.500v-4.500H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2z"/><path d="M9.500 13h.01M14 13h.01M18.500 13h.01"/>')},
 pick:{cls:'q',text:'무슨 뜻?',icon:sIcon('<rect x="4" y="4" width="20" height="5" rx="2.500"/><rect x="4" y="11.500" width="20" height="5" rx="2.500"/><rect x="4" y="19" width="20" height="5" rx="2.500"/>')},
 review:{cls:'r',text:'이 말이에요',icon:sIcon('<path d="M6 10h11a6 6 0 0 1 0 12h-7"/><path d="M10 5.500 5.500 10l4.500 4.500"/>')}};
function makeStage(){
 const win=$('win'),el=document.createElement('div');el.className='stage';win.textContent='';win.append(el);
 const cv=document.createElement('canvas');cv.className='wave';const wave=Wave(cv);
 const S={dead:false,aborted:false,paused:false,onP:[],onR:[],pa:[],pt:0,off:[],live:new Set(),timers:new Set(),glowBase:null,jt:0,mic:null},wake=[];
 const dotsEl=$('dots'),judgeEl0=$('judge'),lineEl=$('line'),botEl=$('bot'),footEl=$('foot');botEl.hidden=true;footEl.hidden=true;footEl.textContent='';   /* 창 밖 아래 줄(#bot)은 박 점 · 판정 · 한 줄을 실제로 쓰는 판에서만 나타남 */
 const setGlow=k=>{win.classList.toggle('gNative',k==='native');win.classList.toggle('gMe',k==='me')};
 /* 멈춤을 아는 타이머: 멈춘 동안은 남은 시간이 서 있다가 「계속하기」 뒤 이어서 감 */
 const later=(fn,ms)=>{const o={ms,t0:performance.now(),id:0,run(){S.timers.delete(o);if(!S.dead)fn()}};S.timers.add(o);if(!S.paused)o.id=setTimeout(o.run,ms)};
 const unhold=()=>{S.paused=false;HOLD=false;if(A.ctx)A.ctx.resume();win.classList.remove('paused')};
 function track(h,buf,o){
  S.live.add(h);h.end.then(()=>S.live.delete(h));
  if(o.wave!==false)wave.native(buf,h.when);
  if(o.glow!==false){later(()=>stage.glow('native'),(h.when-A.ctx.currentTime+LAT.out)*1000);h.end.then(()=>{if(!S.dead&&![...S.live].length)stage.glow(null)})}
  return h}
 // 박 스케줄러: 0.12초 앞까지 미리 예약 · 반주 = 킥(박) + 하이햇(반 박)
 const B={bpm:0,t0:0,next:0,timer:0,fns:[],quiet:false,dots:0,raf:0};
 const btime=n=>B.t0+n*60/B.bpm;
 function btick(){const c=A.ctx;while(btime(B.next/2)<c.currentTime+.12){const w=btime(B.next/2),n=B.next/2;
   if(B.next%2===0){if(!B.quiet)fire(tone('sine',n%4===0?150:120,45,.12,n%4===0?1:.8,w),A.band);for(const f of B.fns)f(n,w)}
   else if(!B.quiet)hiss(.03,.35,w,A.band,7000);
   B.next++}}
 function bdots(){B.raf=0;if(S.dead||!B.timer||!B.dots)return;const p=beat.pos();stage.dots(B.dots,p<0?-1:Math.floor(p)%B.dots);B.raf=requestAnimationFrame(bdots)}
 const beat={
  start(bpm,o){o=o||{};beat.stop();const c=ctx();B.bpm=bpm;B.t0=o.at||c.currentTime+.15;B.next=0;B.quiet=!!o.quiet;B.dots=o.dots||0;
   B.timer=setInterval(btick,25);btick();if(B.dots)bdots();return B.t0},
  time:btime,pos:()=>B.bpm?(seenNow()-B.t0)*B.bpm/60:-1,get bpm(){return B.bpm},
  on(fn){B.fns.push(fn)},stop(){clearInterval(B.timer);B.timer=0;cancelAnimationFrame(B.raf)}};
 const stage={
  win:el,wave,beat,sfx,
  get foot(){footEl.hidden=false;return footEl},   /* 창 밖 아래 큰 단추 자리(쓰는 판에서만 나타남 · 판이 끝나면 core 가 비움) */
  get aborted(){return S.aborted},
  get paused(){return S.paused},onPause(fn){S.onP.push(fn)},onResume(fn){S.onR.push(fn)},   /* 멈춤 길(N4 · 머리 주석 ■ 4차) */
  feelLink(on){if(!S.dead)$('tFeel').hidden=!on},                                            /* 맨 위 「이어폰 박 맞추기」(N5 · 기본 숨김) */
  now:seenNow,
  dots(n,on){if(S.dead)return;if(n)botEl.hidden=false;if(dotsEl.children.length!==n)dotsEl.innerHTML='<i class="dot"></i>'.repeat(n);
   for(let i=0;i<n;i++){const c=dotsEl.children[i];c.classList.toggle('f',i<on);c.classList.toggle('now',i===on)}},
  judge(text,kind){if(S.dead)return;clearTimeout(S.jt);const judgeEl=S.band&&!S.band.hidden?S.band.children[2]:judgeEl0;   /* 상태 띠를 쓰는 판은 판정 글이 띠 오른쪽 작은 글 자리에(창 밖 아래 줄을 안 씀) */
   if(text&&judgeEl===judgeEl0)botEl.hidden=false;judgeEl.textContent=text||'';judgeEl.className=kind||'';
   if(text){void judgeEl.offsetWidth;judgeEl.classList.add('pop');if(kind!=='info')S.jt=setTimeout(()=>{judgeEl.textContent=''},1100)}
   if(kind==='perfect'){setGlow('me');later(()=>setGlow(S.glowBase),170)}},
  judgeTap(dt){const k=LIVE.judge(dt);stage.judge(LIVE.JUDGE_KO[k],k);if(k!=='miss'){if(k==='near')LAT.near(dt);else LAT.add(dt);sfx(k==='perfect'?'perfect':'hit')}return k},
  line(html){if(S.dead)return;if(html)botEl.hidden=false;lineEl.innerHTML=html?'<span>'+html+'</span>':''},
  glow(k){if(S.dead)return;S.glowBase=k||null;setGlow(S.glowBase)},
  // 상태 띠(UX_SPEC §2): 모든 판에서 같은 자리(창 위에서 var(--say) 아래 · 높이 var(--band)) · 같은 꼴(아이콘 28 + 도트 글 24 + 오른쪽 작은 글 14)
  state(kind,text,sub){if(S.dead)return;const K=STATE[kind];
   if(!K){if(S.band)S.band.hidden=true;win.classList.remove('gTurn','hasBand');S.state=null;return}
   if(!S.band){S.band=document.createElement('div');S.band.id='band';S.band.innerHTML='<span class="ic"></span><b></b><small></small><i class="bar"></i>';win.append(S.band)}
   const b=S.band,t=PSV?psT(text||K.text):text||K.text;if(PSV&&sub)sub=psT(sub);b.hidden=false;win.classList.add('hasBand');
   const chg=S.state!==kind;if(chg){b.className=K.cls;b.children[0].innerHTML=K.icon;S.state=kind;stage.timer(0)}
   if(b.children[1].textContent!==t)b.children[1].textContent=t;
   if(chg||sub!=null){clearTimeout(S.jt);b.children[2].className='';b.children[2].textContent=sub||''}   /* sub 를 안 주고 같은 상태를 다시 부르면 작은 글(판정 글)은 그대로 */
   win.classList.toggle('gTurn',kind==='tap'||kind==='speak'||kind==='think')},
  // 띠 아래 시간 막대(왼쪽에서 오른쪽으로 차오름): timer(초) · timer(0) 으로 지움. 상태 종류가 바뀌면 저절로 지워짐
  timer(sec){const bar=S.band&&S.band.children[3];if(!bar)return;bar.getAnimations().forEach(a=>a.cancel());
   if(sec>0)bar.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:sec*1000,fill:'forwards',easing:'linear'})},
  audio:{get ctx(){return ctx()},load,
   async play(id,o){o=o||{};const b=await load(o.slow&&typeof id==='string'&&!id.startsWith('n4-')&&!id.startsWith('ps-')&&!/^(adu?|biz)-/.test(id)?id+'_s':id);   /* 2권(n4-)은 천천히 녹음본이 없음 → 보통 소리 그대로(속도는 안 바꿈) */
    if(S.dead)return {when:0,dur:0,end:Promise.resolve(),stop(){}};return track(playBuf(b,o),b,o)},
   playBuf(b,o){o=o||{};return track(playBuf(b,o),b,o)},
   stop(){for(const h of S.live)h.stop()}},
  tapZone(zone,fn,o){o=o||{};
   const hit=e=>{if(S.dead||S.paused)return;const c=ctx(),age=clamp((performance.now()-e.timeStamp)/1000,0,.1),raw=c.currentTime-age;
    if(o.wave!==false)wave.me(1);vib(6);fn({t:raw-LAT.out-LAT.offset(),raw,x:e.clientX||0,y:e.clientY||0})};
   const down=e=>{if(e.target&&e.target.closest&&e.target.closest('#xClose'))return;e.preventDefault();hit(e)},key=e=>{if(e.repeat||!/^(f|a|s|d| )$/i.test(e.key))return;e.preventDefault();hit(e)};
   zone.addEventListener('pointerdown',down);window.addEventListener('keydown',key);
   S.off.push(()=>{zone.removeEventListener('pointerdown',down);window.removeEventListener('keydown',key)})},
  wait(sec){return new Promise(r=>{if(S.aborted)return r(false);const w=()=>r(!S.aborted);wake.push(w);later(w,sec*1000)})},
  /* 소리 장치가 저절로 서면(전화 · 다른 앱) 1초 뒤 깨워 보고, 4초가 지나도 안 흐르면 판을 멈추고 「다시 하기」(runMod) — 못 들은 판이 진도 · 도장에 들어가지 않게. 멈춤(HOLD) 중과 다른 화면을 보는 동안은 안 셈 */
  async at(t){let c=A.ctx.currentTime,q=0;while(!S.aborted&&A.ctx.currentTime<t){const d=Math.max(.005,Math.min(.25,t-A.ctx.currentTime));await stage.wait(d);const n=A.ctx.currentTime;if(n>c||document.hidden){c=n;q=0}else if((q+=d)>1){if(!HOLD&&A.ctx.state!=='running')A.ctx.resume().catch(()=>{});if(q>4)stage.stuck()}}return !S.aborted},
  stuck(){if(S.dead||S.aborted||S.paused)return;S.stuck=true;out.abort()},
  // 마이크: 곡 도중에 열면 블루투스가 통화 모드로 바뀌어 지연이 흔들릴 수 있음 → 말할 판에서만 열 것
  mic:{async open(){if(S.mic)return true;try{const st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true}});
     if(S.dead){st.getTracks().forEach(t=>t.stop());return false}
     const c=ctx(),an=c.createAnalyser();an.fftSize=1024;c.createMediaStreamSource(st).connect(an);const buf=new Float32Array(an.fftSize);
     S.mic={st,an,buf,lv:0};const feed=()=>{if(!S.mic)return;an.getFloatTimeDomainData(buf);let s=0;for(let i=0;i<buf.length;i++)s+=buf[i]*buf[i];
      S.mic.lv=clamp(Math.sqrt(s/buf.length)*6,0,1);if(S.mic.lv>.05)wave.me(S.mic.lv);requestAnimationFrame(feed)};feed();return true}catch(e){return false}},
   level:()=>S.mic?S.mic.lv:0,
   close(){if(S.mic){S.mic.st.getTracks().forEach(t=>t.stop());S.mic=null}}}};
 let abortR;const abortP=new Promise(r=>abortR=r);
 const out={stage,abortP,
  /* 멈춤(N4): 소리 장치를 통째로 세움 → 예약한 소리 · 박 · 시계가 함께 섰다가 그 자리에서 이어짐. 타이머 · 움직임도 세움 */
  pause(){if(S.dead||S.aborted||S.paused)return;S.paused=true;HOLD=true;S.pt=performance.now();if(A.ctx)A.ctx.suspend();
   for(const o of S.timers){clearTimeout(o.id);o.ms=Math.max(0,o.ms-(S.pt-o.t0))}
   win.classList.add('paused');S.pa=win.getAnimations?win.getAnimations({subtree:true}).filter(a=>a.playState==='running'):[];for(const a of S.pa)a.pause();
   for(const f of S.onP)try{f()}catch(e){console.error(e)}},
  resume(){if(S.dead||!S.paused)return;unhold();const n=performance.now(),sec=(n-S.pt)/1000;
   for(const o of S.timers){o.t0=n;o.id=setTimeout(o.run,o.ms)}
   for(const a of S.pa)try{a.play()}catch(e){}S.pa=[];
   for(const f of S.onR)try{f(sec)}catch(e){console.error(e)}},
  abort(){if(S.dead||S.aborted)return;if(S.paused)unhold();S.aborted=true;stage.audio.stop();beat.stop();wake.forEach(w=>w());abortR(null)},
  finish(){LAT.game(false);stage.audio.stop();beat.stop();stage.mic.close();stage.glow(null);stage.dots(0,-1);stage.judge('');stage.line('');
   S.dead=true;clearTimeout(S.jt);judgeEl0.textContent='';if(S.band)S.band.remove();win.classList.remove('gTurn','hasBand');footEl.hidden=true;footEl.textContent='';botEl.hidden=true;S.off.forEach(f=>f());S.timers.forEach(o=>clearTimeout(o.id));if(S.paused)unhold();wave.destroy();el.remove()},
  get aborted(){return S.aborted},get stuck(){return S.stuck}};
 return out}

// 소리가 멈춘 판: 세지 않고 물음 → 다시 하기(누른 손으로 소리 장치를 깨움 · 그래도 안 흐르면 새로 만듦) / 그만하기
const stuckAsk=()=>new Promise(ok=>{const T=/ja/.test(document.documentElement.lang)?['音が止まりました','この回は記録されません','やめる','もう一度']:['소리가 멈췄어요','이 판은 기록되지 않아요','그만하기','다시 하기'];
 const e=document.createElement('div');e.id='stuck';e.style.cssText='position:absolute;inset:0;z-index:20;background:#0b0b10cc;display:flex;align-items:flex-end;padding:0 16px 28px';e.innerHTML='<div class="qBox"><b>'+T[0]+'</b><span>'+T[1]+'</span><div class="qRow"><button type="button" class="btnSub">'+T[2]+'</button><button type="button" class="btnMain">'+T[3]+'</button></div></div>';$('quit').after(e);
 const [no,yes]=e.querySelectorAll('button');no.onclick=()=>{e.remove();ok(false)};
 yes.onclick=async()=>{yes.disabled=true;const c=ctx(),t=c.currentTime;await new Promise(r=>setTimeout(r,500));if(c.currentTime===t){c.close().catch(()=>{});A.ctx=null;ctx()}e.remove();ok(true)}});
async function runMod(name,opts,meta){for(;;){const r=await runOnce(name,opts,meta);if(!r||!r.stuck)return r;if(!await stuckAsk())return null}}
async function runOnce(name,opts,meta){
 const mod=MODS[name];if(!mod)throw new Error('등록 안 된 판: '+name);
 show('play');$('tScene').textContent=meta.scene||'';
 $('tProg').innerHTML=Array.from({length:meta.n||0},(_,i)=>'<i class="'+(i<meta.i?'done':i===meta.i?'now':'')+'"></i>').join('')+(meta.names?'<b>'+esc(meta.names[meta.i]||'')+'</b>':'');
 $('tProg').classList.toggle('p3',!!meta.names);   /* 3장(flow): 하루 단계 수만큼 칸 · 지금 칸은 한 색(반쯤 찬 칸 없음) + 지금 단계 이름 */
 if(!opts.gate){ctx();LAT.fix();await warm()}                       /* 맨 처음 소개는 아직 누른 적이 없어 소리 장치를 못 깨움 → 소개의 ▶ 를 누를 때 깨움 */
 if(ONLY&&isPs(opts.key))psOn(true);
 const S=CUR=makeStage();S.name=name;S.mode=opts.mode;$('tFeel').hidden=true;let res=null;
 try{res=await Promise.race([Promise.resolve().then(()=>mod.run(S.stage,opts)),S.abortP])}
 catch(e){if(!LEAVING&&!S.aborted)console.error('['+name+']',e);res={ok:false,first:[],error:String(e)}}   /* 다른 화면으로 떠나는 중에 끊긴 내려받기는 오류로 안 침 */
 S.finish();CUR=null;$('quit').hidden=true;$('tFeel').hidden=true;
 return S.stuck?{stuck:true}:S.aborted?null:(res||{ok:false,first:[]})}
LIVE._runMod=runMod;Object.defineProperty(LIVE,'_cur',{get:()=>CUR});   /* 12-21 영어판(lab/live_en) 입구가 boot 없이 판 하나만 돌리고 ✕ 로 멈출 때 씀 · 일본어 무대는 안 씀 */

/* 본 적 있나: 넘김 화면 종류('p.rally' …) · 오늘 말 소개('intro'). LIVE.seen(k) 읽기 · LIVE.seen(k,true) 적기(저장 칸 seen:{}) */
LIVE.seen=(k,set)=>{ST.seen=ST.seen||{};if(set&&!ST.seen[k]){ST.seen[k]=1;save()}return !!ST.seen[k]};
/* 목소리가 나는 구간(파일 앞뒤 빈 소리를 뺌): lead = 첫소리까지 · len = 목소리 길이 */
function vspan(buf){const e=env(buf);let i=0,j=e.length-1;while(i<j&&e[i]<.08)i++;while(j>i&&e[j]<.08)j--;return {lead:i*.01,len:Math.min(buf.duration,(j+1)*.01)-i*.01}}
const SPK='<svg class="spk" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 7.5h3l4-3.5v12l-4-3.5H3z" fill="currentColor"/><path d="M13 7a4 4 0 0 1 0 6M15.2 4.6a7.4 7.4 0 0 1 0 10.8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';
const bare=t=>String(t||'').replace(/[、。,.\s]/g,'');
// 내 대답을 덩어리 span 으로(문장의 쉼표·마침표는 앞 덩어리에 붙임 · 줄은 덩어리 사이에서만 넘어감)
function chunkHtml(p){let at=0;const out=p.chunks.map(c=>{const j=p.jp.indexOf(c.jp,at);if(j<0)return null;const pre=p.jp.slice(at,j);at=j+c.jp.length;return [pre,c.jp]});
 if(out.includes(null))return esc(p.jp);const tail=p.jp.slice(at);
 return out.map((x,i)=>'<span class="c" data-i="'+i+'">'+esc(x[1]+(i+1<out.length?out[i+1][0]:tail))+'</span>').join('')}
// 덩어리마다 화면 글(문장의 쉼표 · 마침표는 앞 덩어리에 붙임 · 문장에서 못 찾으면 덩어리 글 그대로)
function chunkTexts(p){let at=0;const out=p.chunks.map(c=>{const j=p.jp.indexOf(c.jp,at);if(j<0)return null;const pre=p.jp.slice(at,j);at=j+c.jp.length;return [pre,c.jp]});
 if(out.includes(null))return p.chunks.map(c=>c.jp);const tail=p.jp.slice(at);return out.map((x,i)=>x[1]+(i+1<out.length?out[i+1][0]:tail))}
const atPlace=n=>/에서$|요$|이야기$|부탁$|^\d+편 · /.test(n)?n:n+'에서';   /* 12-22 시편 장 이름(「23편 · 주는 나의 목자」)은 곳이 아니라 「에서」를 안 붙임 */
const roleTag=s=>(s.role&&s.role!=='상대'?s.role:'상대')+' 말';

// 오늘 말 소개(매일 · 12~20초 · UX_SPEC 목업 M_intro · LEARNING_DESIGN §3-1)
//  상황 한 줄 → 묻는 말(원어민) → 내 대답(원어민) — 12-18: 두 문장 같은 무게(「오늘 연습할 두 문장 · 둘 다 따라 말해요」) → 덩어리 풀이(내 대답 먼저 2초씩 · 상대 말 1초씩) → 쓰임 한 줄 → 큰 단추(창 밖 아래)
//  덧자료 extra.json 의 intro{sit,pa,me,p[],c[],use} 가 있으면 그 글을, 없으면 장면 이름과 덩어리 쪽지를 씀. 배울 글은 말줄임 없이 줄바꿈.
//  맨 처음 한 번(o.gate): 말을 가린 채 보라 단추 ▶ 하나 → 누르면 3초 안에 원어민 목소리. 상대 말 글은 소리가 끝난 뒤에 뜸(먼저 듣고 → 뜻).
//  처음 보는 날은 단추를 눌러야 넘어가고, 그다음부터는 4초 뒤 저절로(무엇이든 누르면 저절로 넘어가지 않음).
/* 새 말 소개 3쪽은 g_intro.js(LIVE.intro3) · 거기서 쓰는 core 안쪽 도구 */
LIVE._in3={Q,A,LAT,ctx,load,env,vspan,clamp,esc,chunkTexts,atPlace,get whoOf(){return whoOf},get iGa(){return iGa}};
LIVE.reg('cut',{async run(stage,o){
 if(pilotOf(o.key).intro3&&LIVE.intro3)return LIVE.intro3(stage,o);
 const s=o.sent,X=(EX[o.key]||{}).intro||{},need=!LIVE.seen('intro'),gate=!!(o.gate||Q.get('gate')),first=!!(o.sceneFirst||Q.get('first')),root=document.createElement('div');root.className='in'+(gate?' veil':'');
 const head=o.redo?'이 말 한 번 더 · 처음부터':first&&!gate?(c0=>c0?c0.lab+' · '+c0.name:s.scene.name)(chOf(o.key)):'';
 /* 두 문장 같은 무게(12-18 사용자: 「두 문장이 나오면 둘 다 연습하고 싶어」): 묻는 말도 내 대답과 같은 크기 · 읽기 · 뜻 · 소리 단추. 꼬리표는 일본어 줄 앞에 작게(한 줄) · 읽기와 뜻은 한 줄에 이어서 */
 const sayBox=(side,tag)=>{const p=s[side];return '<div class="say '+side+'" data-s="'+side+'"><div class="sTxt"><span class="sJ jp" lang="ja"><span class="sTag">'+tag+'</span>'+chunkHtml(p)+'</span>'
   +'<span class="sRK"><span class="sR">'+esc(p.sound)+'</span><span class="sK">'+esc(p.ko)+'</span></span></div><button type="button" class="spkBtn" data-say="'+side+'" aria-label="원어민 소리 듣기">'+SPK+'</button></div>'};
 const cell=(c,side,i)=>'<button type="button" class="inCell" data-s="'+side+'" data-i="'+i+'"><b class="jp" lang="ja">'+esc(c.jp)+'</b><small>'+esc(c.sound)+'</small><span>'+esc(c.ko)+'</span></button>';
 root.innerHTML=(head?'<div class="inNew">'+esc(head)+'</div>':'')+'<div class="inSit">'+esc((o.story?'':X.scene||X.sit)||(atPlace(s.scene.name)+(first?' · 새 장이에요':' · 이번 주고받기')))+'</div>'
  +'<div class="inCard"><div class="inHead">오늘 연습할 두 문장 <small>둘 다 따라 말해요</small></div>'+sayBox('pa','묻는 말')+sayBox('me','내 대답')+(X.me?'<div class="inOne">'+esc(X.me)+'</div>':'')+'<div class="inWave"></div></div>'
  +'<div class="inCells"></div><div class="inNote"></div>'
  +(gate?'<button type="button" class="inStart" aria-label="듣기 시작"><i></i></button><span class="inStartT">눌러서 듣기 · 15초</span>':'');
 root.querySelector('.inWave').append(stage.wave.el);stage.win.append(root);
 const GO=o.words==='say'?'소리 내어 보기 <small>'+SEC3.say+'</small>':o.words?'낱말 익히기 <small>'+fmtS(wordsS(o.key))+'</small>':'리듬 따라 말하기 <small>'+fmtS(prS(o.key))+'</small>',foot=stage.foot;foot.innerHTML='<button type="button" class="btnMain inGo lock">'+GO+'</button>';   /* 8차: 매번 두 문장 소리가 한 번 끝날 때까지 잠금(간지 「시작」 연타로 곡까지 넘어가던 것) */
 const all=q=>[...root.querySelectorAll(q)],one=q=>root.querySelector(q),note=one('.inNote'),cells=one('.inCells'),goB=foot.firstChild;
 /* 덩어리 소리가 없으면(못 받으면) 그 칸은 문장 소리로 대신(12-18 · 30문장 61덩어리 모두 있음을 확인) */
 let B;try{B=await Promise.all(['pa','me'].map(async side=>{const sb=await load(s[side].audio);return {sent:sb,ch:await Promise.all(s[side].chunks.map(c=>load(c.audio).catch(()=>sb)))}}))}catch(e){if(stage.aborted)return;throw e}
 if(stage.aborted)return;
 const buf={pa:B[0],me:B[1]};
 // 3차(가2): 덩어리 풀이마다 그 덩어리 소리 · 처음 보는 날은 큰 단추 「다음」을 눌러 넘김(내 대답 소리가 끝날 때까지 잠금) · 그다음 날부터는 소리 + 2초 뒤 저절로
 //  풀이 도중에도 칸 · 소리 단추가 눌림(처음 보는 날: 그 칸으로 옮김 / 그 밖: 풀이를 멈추고 자유롭게) · 끝나면 늘 큰 단추를 눌러야 연습으로(저절로 시작 없음)
 let act=null,wake=null,phase='say',lock=true,shown='',jump=0;          // act = 'go'(연습으로) · 'next' · 'jump' · 'free'
 const hit=a=>{act=a;if(wake)wake()};
 goB.onclick=()=>{if(lock)return;hit(phase==='walk'&&need?'next':'go')};
 // 기다리기: 시간이 다 되면 null · 누른 것이 있으면 그 이름 · 닫으면 'x'
 const w=async sec=>{if(!act)await Promise.race([stage.wait(sec),new Promise(r=>{wake=r})]);wake=null;const a=act;act=null;return stage.aborted?'x':a};
 const until=async t=>{for(;;){const left=t-A.ctx.currentTime;if(left<=0)return null;const r=await w(Math.min(.2,left));if(r==='go'||r==='x')return r}};
 const noteOf=(side,i)=>(X[side==='me'?'chunks':'p']||X[side==='me'?'c':'p']||[])[i]||s[side].chunks[i].note||'';
 /* 덩어리 상자 두 줄(12-18 사용자: 「위에 질문(상대 말)도 같은 형식으로」): 위 = 상대 말 · 아래 = 내 대답. 상자 꼴은 같고 상대 줄만 보라 테 · 꼬리표 */
 const setCells=()=>{if(shown)return;shown='both';cells.className='inCells two';
  cells.innerHTML=['pa','me'].map(side=>'<div class="inRow '+side+' n'+s[side].chunks.length+'"><span class="inTag">'+(side==='pa'?'묻는 말':'내 대답')+'</span><div class="inRowC">'+s[side].chunks.map((c,i)=>cell(c,side,i)).join('')+'</div></div>').join('');fitIn()};
 /* 넘치면 차례로: 1 한 줄 풀이(inOne) 숨김 → 2 장면 글 한 줄로 → 3 쓰임 글 칸 줄임 → 4 장면 글 숨김 → 5 쓰임 글 한 줄 · 머리 꼬리표 숨김 → 6 상자 높이 줄임(일본어 글자는 안 줄임) */
 const fitIn=()=>{let f=+root.dataset.fit||0;root.dataset.fit=f;fitJ();while(f<8&&root.scrollHeight>root.clientHeight){root.dataset.fit=++f;fitJ()}};   /* 7 · 8 = 두 문장 일본어 한 단씩(26 → 24 · 12-18 두 문장 같은 무게로 늘어난 높이 때문 · 마지막 수단) */
 /* 덩어리 하나가 줄 폭보다 넓으면(쉼표만 다음 줄로 떨어지는 것 막기) 그 문장만 글자를 한 단씩 줄임 */
 const fitJ=()=>{for(const j of all('.say .sJ')){j.style.fontSize='';let z=parseFloat(getComputedStyle(j).fontSize);const wide=()=>[...j.querySelectorAll('.c')].some(c=>c.offsetWidth>j.clientWidth+1);while(wide()&&z>18)j.style.fontSize=(--z)+'px'}};   /* 줄이기만 함(풀이 글이 바뀌어도 화면이 다시 커졌다 줄었다 하지 않게) */
 const focus=(side,i,cls)=>{if(side)setCells(side);for(const e of all('.inCell')){const on=e.dataset.s===side&&+e.dataset.i===i;e.classList.toggle('v',on&&cls==='v');e.classList.toggle('f',on&&cls!=='v')}
  for(const e of all('.say.me .c'))e.classList.toggle('now',side==='me'&&+e.dataset.i===i)};
 const lit=i=>{const e=one('.say.me .c[data-i="'+i+'"]');if(e)e.classList.add('lit')};
 const showNote=(side,i)=>{note.className='inNote';note.textContent=noteOf(side,i);if(shown)fitIn()};
 const showUse=()=>{note.className='inNote'+(X.use?' use':'');note.textContent=X.use||'칸을 누르면 그 덩어리 소리만 다시 들려요';if(shown)fitIn()};
 const walk=[];for(const side of ['me','pa'])for(let i=0;i<s[side].chunks.length;i++)walk.push([side,i]);
 const playCh=(side,i)=>{stage.audio.stop();focus(side,i,'v');showNote(side,i);const b=buf[side].ch[i],h=stage.audio.playBuf(b,{});
  h.end.then(()=>{const c=one('.inCell[data-s="'+side+'"][data-i="'+i+'"]');if(c&&c.classList.contains('v'))focus(side,i)});return vspan(b)};
 const playSent=side=>{stage.audio.stop();const box=one('.say.'+side),h=stage.audio.playBuf(buf[side].sent,{});box.classList.add('snd');h.end.then(()=>box.classList.remove('snd'))};
 async function say(side,late){                                          // 문장 소리 한 번 · 덩어리가 소리에 맞춰 켜짐(late = 글은 소리가 끝난 뒤에)
  const p=s[side],b=buf[side].sent,sp=vspan(b),len=buf[side].ch.map(x=>vspan(x).len),sum=len.reduce((a,x)=>a+x,0)||1,box=one('.say.'+side);
  if(!late)box.classList.add('on');if(side==='me')setCells('me');
  const h=stage.audio.playBuf(b,{});box.classList.add('snd');let acc=0,r=null;
  for(let i=0;i<p.chunks.length&&!r;i++){r=await until(h.when+LAT.out+sp.lead+sp.len*acc/sum);if(!r&&side==='me'){lit(i);focus('me',i,'v')}acc+=len[i]}
  if(!r)r=await until(h.when+LAT.out+sp.lead+sp.len+.3);box.classList.remove('snd');box.classList.add('on');for(const e of all('.say.'+side+' .c'))e.classList.add('lit');focus();return r}
 async function seq(){
  act=null;note.textContent='';note.className='inNote';
  let r=await w(.35);if(r==='go'||r==='x')return r;
  r=await say('pa',gate);if(r)return r;
  r=await say('me');if(r)return r;
  lock=false;goB.classList.remove('lock');root.classList.add('told');phase='walk';act=null;
  if(need)goB.classList.add('ready');
  for(let j=0;j<walk.length;){const [side,i]=walk[j],sp=playCh(side,i);
   if(need)goB.innerHTML='다음 <small>'+(j+1)+'/'+walk.length+'</small>';
   r=await w(need?86400:Math.max(2,sp.lead+sp.len+1));
   if(r==='go'||r==='x')return r;
   if(r==='free')break;
   if(r==='jump'){j=jump;continue}
   j++}
  phase='idle';goB.innerHTML=GO;goB.classList.add('ready');
  if(r!=='free'){stage.audio.stop();focus();setCells('me');showUse()}
  for(;;){r=await w(86400);if(r==='go'||r==='x')return r}}
 root.addEventListener('click',e=>{if(phase==='say')return;const c=e.target.closest('.inCell'),sb=e.target.closest('.spkBtn');if(!c&&!sb)return;
  if(phase==='walk'&&need){if(sb)playSent(sb.dataset.say);else{jump=walk.findIndex(x=>x[0]===c.dataset.s&&x[1]===+c.dataset.i);if(jump>=0)hit('jump')}return}
  if(phase==='walk'){phase='idle';hit('free')}
  if(sb){focus();setCells('me');showUse();playSent(sb.dataset.say);return}
  playCh(c.dataset.s,+c.dataset.i)});
 if(gate){const st=one('.inStart');await Promise.race([new Promise(r=>{st.onclick=r}),stage.wait(86400)]);if(stage.aborted)return;ctx();LAT.fix();st.remove();{const x=one('.inStartT');if(x)x.remove()}root.classList.remove('veil')}
 const r=await seq();if(r!=='go'||stage.aborted)return;
 LIVE.seen('intro',true);
 return {ok:true,first:[],taps:0,reps:0}}});

// ── 넘김 화면(UX_SPEC §1-4): 다음에 손이 할 일 아이콘 64 + 한 줄 22 · 1.6초(3박) 뒤 저절로 · 누르면 바로 ─────
//  같은 방식이 이어지는 곳에는 넘김이 없음(소개 → 연습 · 홈 → 소리 점검). 남는 곳: 연습 → 귀로 고르기 · 조용한 판 → 입 판 · (다시 시작 판) 소리 점검 → 연습
const SAY_RALLY='내 말이 나오면 <i class="me">톡 톡</i>',SAY_MAIN='이번엔 <b>글 없이</b> 듣고 골라요',SAY_SING='이제 <i class="me">소리 내어</i> 대답해요';
function passShow(fig,html,sub,ms,cls){
 const el=$('pass');$('pFig').innerHTML=fig;$('pText').innerHTML=html;$('pSub').textContent=sub||'';
 el.className='scr '+(cls||'');el.style.setProperty('--ms',ms+'ms');show('pass');void el.offsetWidth;el.classList.add('run');
 return new Promise(r=>{let ok=false;const end=()=>{if(ok)return;ok=true;clearTimeout(t);el.removeEventListener(EV,tap);removeEventListener('keydown',key);r()};
  const EV=ms?'pointerdown':'click';   /* ms 0 = 누를 때까지 기다림 · 이때는 손을 뗄 때(click) 넘어감: 폰에서 소리 장치는 손을 뗀 뒤에야 깨울 수 있음 */
  const t0=performance.now(),tap=()=>{if(performance.now()-t0>400)end()},key=e=>{if(e.key==='Enter'||e.key===' ')tap()},t=ms?setTimeout(end,ms):0;
  el.addEventListener(EV,tap);addEventListener('keydown',key)})}
/* 8차 🟢: 「배웠다」 문구를 돌려씀(넘은 말 수 차례대로) */
const WON=['아까는 그냥 소리였던 말이에요','처음 듣던 소리가 이제 말로 들려요','방금 배운 말, 글 없이 알아들었어요','이 말이 귀에 들어오기 시작했어요'];
// 「배웠다」 한 줄(LEARNING_DESIGN §3-2): 본무대 끝 · 입 판 끝에서 결과로 넘어가기 직전 1.5초
function learned(text,s,k){const pr=passShow('<span class="mSent"><b class="jp" lang="ja">'+(k&&pilotOf(k).role?chunkTexts(s.me).map(c=>'<i style="display:inline-block;font:inherit">'+esc(c)+'</i>').join(''):esc(s.me.jp))+'</b><span>'+esc(s.me.ko)+'</span></span>',esc(text),'눌러서 결과 보기',AUTO?300:0,'won hold');
 if(k&&pilotOf(k).role){const b=$('pFig').querySelector('b');let fs=parseFloat(getComputedStyle(b).fontSize),n=0;const wr=()=>[...b.children].some(c=>c.offsetHeight>fs*1.7);while(n<6&&wr()){fs-=2;b.style.fontSize=fs+'px';n++}}   /* 역할 놀이 판: 덩어리가 칸보다 길면 글자를 2px 씩 줄임(덩어리 안에서 줄이 안 바뀌게) */
 return pr}   /* 5차: 1.5초 저절로 → 눌러서 넘김 */

// ── 간지(5차 · 사용자: 「너무 빨리 진행돼 정신이 없다」): 단계 사이마다 멈춰 서서 ① 방금 한 것 한 줄 ② 다음 단계 이름 크게 ③ 어떻게 하는지 두 줄 ④ 큰 단추 「시작」 ─────
//  눌러야 넘어감 · 누른 뒤 「준비 — 시작!」 0.85초(신호음 둘) 뒤에 판이 시작. 「설명 생략」을 누르면 그 뒤로는 이름 + 시작만(저장 칸 noHelp · 홈 설정에서 다시 켬)
//  &auto=1 이면 0.3초 뒤 저절로 넘어감(시험 대본용)
const AUTO=!!Q.get('auto');
const helpOn=()=>!ST.noHelp;
/* 낱말 녹음(12-19 사용자 「매번 녹음 누르는 게 귀찮아」): 'auto'(기본 · 원어민 소리 뒤 저절로) | 'tap'(마이크를 눌러서) · 저장 칸 recTap · ?rec=auto|tap 이 먼저(주소에만) */
LIVE.recMode=()=>{const q=Q.get('rec');return q==='auto'||q==='tap'?q:ST.recTap?'tap':'auto'};
const GATE={cut:{ic:'listen',name:'새 말 소개',sub:'듣고 뜻 알기',sec:'15초',how:['이번 주고받기, 두 문장을 배워요.','묻는 말과 대답, 두 문장을 다 따라 말해요.']},
 practice:{ic:'tap',name:'리듬 따라 말하기',sub:'노래에 맞춰 말하고 톡',sec:'1분',how:['노래에 맞춰 상대 말도 내 대답도 소리 내어 따라 말해요.','연두 막대가 점에 닿을 때 화면을 톡.']},
 main:{ic:'listen',name:'듣고 뜻 맞히기',sub:'글 없이 듣기',sec:'30초',how:['이번엔 글 없이 들어요.','속으로 먼저 대답해 보고, 뜻을 골라요.']},
 voice:{ic:'speak',name:'역할 대화',sub:'소리 내어 대답하기',sec:'1분 20초',how:['상대가 말을 걸면 소리 내어 대답해요.','처음엔 따라, 마지막엔 도움 없이.']},
 check:{ic:'listen',name:'지난 말 확인',sub:'30초',sec:'30초',how:['배운 말이 아직 들리는지 30초만 확인해요.','글 없이 듣고 뜻을 골라요.']},
 /* 12-18 스테이지 칸 */
 say:{ic:'speak',name:'소리 내어 보기',sub:'두 문장을 입으로',sec:'1분',how:['묻는 말과 내 대답을 덩어리로 들어요.','말해 보고, 원어민 소리와 내 소리를 번갈아 들어요.']},   /* 12-19 R2 */
 words:{ic:'listen',name:'낱말 익히기',sub:'문장 속 낱말',sec:'40초',how:['오늘 내 대답에서 낱말을 하나씩 들어요.','듣고, 따라 말하고, 소리만 듣고 뜻을 맞혀요.']},   /* 3장 시범(CH3_SPEC §A-5) */
 mix:{ic:'listen',name:'섞어 묻기',sub:'배운 말 섞어서',sec:'30초',how:['방금 배운 말과 전에 배운 말을 섞어서 물어요.','글 없이 듣고 뜻을 골라요.']},
 show:{ic:'listen',name:'장면 무대',sub:'이 장의 말 이어서',sec:'40초',how:['이 장에서 배운 주고받기를 차례로 들어요.','뜻을 고르고, 마지막엔 내가 소리 내어 물어요.']},
 showv:{ic:'speak',name:'장면 무대 · 입',sub:'이어서 주고받기',sec:'1분',how:['상대가 이 장의 말을 차례로 걸어와요.','첫 마디만 먼저 듣고, 나머지는 도움 없이 소리 내어 대답해요.']}};
/* 3장(pilot flow · 12-19 학습 흐름 검수 🟡): 한 단계 = 이름 하나(앞 화면 큰 단추 · 간지 · 시작 신호 · 맨 위 막대 글이 같은 말) · 적힌 시간 = 사람 손 1~2초 대본으로 잰 중앙값 */
const FLOW3={check:'지난 말 확인',cut:'새 말 소개',words:'낱말 익히기',say:'소리 내어 보기',practice:'리듬 따라 말하기',main:'듣고 뜻 맞히기',voice:'역할 대화'};   /* 12-22 사용자 「이름만 듣고 무슨 학습인지 모르겠다」: 박에 맞춰 익히기 → 리듬 따라 말하기 · 본무대 → 듣고 뜻 맞히기 · 이어서 말하기 → 역할 대화 */
const SUB3={practice:'노래에 맞춰 말하고 톡'};
const SEC3={cut:'20초',words:'1분 30초',say:'50초',practice:'1분 10초',main:'35초',voice:'1분 25초',day:'3분'};   /* 12-19 재검수 N2(사람 기준 1권 1일차 약 6분): 소개 20초 · 낱말 익히기 + 두 문장 말해 보기 1분 30초(낱말 둘이면 1분 10초 = wordsS · 낱말 담당 실측 70초 · 50초에 듣기 더 함) · 소리 내어 보기만 50초 · 박에 맞춰 1분 10초 · 본무대 35초 · 이어서 말하기 1분 25초 · 단계 사이 화면 약 30초. 숫자 값은 STEP_S(같은 값) */
const STEP_S={cut:20,say:50,practice:70,main:35,voice:85,gap:30};
const isPs=k=>typeof k==='string'&&k.startsWith('ps-'),wMin=k=>isPs(k)?1:2;   /* 12-22 시편 검수 🔴1: 시편은 낱말 1개여도 낱말 익히기 */
LIVE.isPs=isPs;
const ch0IsPs=c=>!!(c&&c.ks&&isPs(c.ks[0]));
/* 12-22 시편 검수 🟡1: 시편 판에서는 대화용 이름표를 「번갈아 읽기」 말로 바꿔 보여 줌(권별 표 · 1·2권은 그대로).
   PSV = 지금 판(또는 결과)이 시편 문장 · 화면 글(text node)을 표대로 바꿈 · 일본어(lang=ja) 칸은 건드리지 않음 · stage.state 는 직접 표를 거침 */
const PST=[['상대가 한 말은?','인도자가 읽은 줄은?'],['내 대답은?','내 뒷 줄은?'],['속으로 먼저 대답해 보고','속으로 먼저 이어 읽어 보고'],['속으로 먼저 대답','속으로 먼저 이어 읽기'],
 ['한 마디는 소리 내어 대답해요.','한 마디는 들은 줄 다음 줄을 소리 내어 읽어요.'],['상대가 말을 걸면 소리 내어 대답해요.','인도자가 읽으면 뒷 줄을 소리 내어 이어 읽어요.'],['소리 내어 대답해요','소리 내어 이어 읽어요'],['소리 내어 대답했나요?','소리 내어 이어 읽었나요?'],['소리 내어 대답했어요','소리 내어 이어 읽었어요'],['소리 내어 대답하기','소리 내어 이어 읽기'],['소리 내어 대답','뒷 줄 이어 읽기'],['대답했어요','이어 읽었어요'],['대답해요','이어 읽어요'],
 ['내가 할 대답','내가 읽을 뒷 줄'],['내 대답','내 뒷 줄'],['상대 말 같이','인도자 줄 같이'],['상대 말','인도자 줄'],['인도자의 말','인도자 줄'],['인도자 말','인도자 줄'],['묻는 말','인도자 줄'],
 ['오늘 배울 주고받기','오늘 읽을 두 줄'],['오늘 대화, ','오늘은 '],['말해 봐요','읽어 봐요'],['상대와 주고받으며 소리 내어 말해요','인도자와 번갈아 소리 내어 읽어요'],
 ['마디를 알아들을 수 있어요','쌍을 알아들을 수 있어요'],['주고받기','번갈아 읽기'],['역할 대화','번갈아 읽기'],['역할 놀이','번갈아 읽기'],['역할 바꾸기','줄 바꾸기'],
 ['두 문장','두 줄'],['문장 전체','줄 전체'],['상대 · 원어민','뒷 줄 · 원어민'],['상대가 ','원어민이 ']];
const PSX={'상대':'뒷 줄','내 차례':'뒷 줄','내 말':'내 뒷 줄'};   /* 글 칸 전체가 이 낱말일 때만 */
const psT=t=>{if(!t)return t;const x=PSX[t.trim()];if(x)return t.replace(t.trim(),x);for(const [a,b] of PST)if(t.includes(a))t=t.split(a).join(b);return t};
let PSV=false,PSO=null;const PSOLD=new Map(),PSROOT=['play','gate','pass','result','lv'];   /* 판 화면만 · 끌 때 원래 글로 되돌림(1·2권 판에 시편 말이 남지 않게) */
const psFix=n=>{if(n.nodeType===3){const p=n.parentElement;if(!p||p.closest('[lang=ja],script,style'))return;const v=n.nodeValue,w=psT(v);if(w!==v){PSOLD.set(n,v);n.nodeValue=w}return}
 if(n.nodeType===1&&!n.closest('[lang=ja]')){const tw=document.createTreeWalker(n,NodeFilter.SHOW_TEXT);let x;const a=[];while(x=tw.nextNode())a.push(x);a.forEach(psFix)}};
function psOn(on){on=!!on;if(on===PSV)return;PSV=on;
 if(on){if(!PSO)PSO=new MutationObserver(ms=>{if(!PSV)return;for(const m of ms){if(m.type==='characterData')psFix(m.target);else m.addedNodes.forEach(psFix)}});
  for(const id of PSROOT){const e=$(id);if(e){PSO.observe(e,{subtree:true,childList:true,characterData:true});psFix(e)}}}
 else{if(PSO){PSO.takeRecords();PSO.disconnect()}for(const [n,v] of PSOLD)if(n.isConnected)n.nodeValue=v;PSOLD.clear()}}
LIVE.psT=k=>isPs(k)?psT:(t=>t);
const prS=k=>(k&&LIVE.rallySec&&LIVE.rallySec(k))||STEP_S.practice;   /* 12-22 ⑦ 박에 맞춰 익히기 시간 = 그 문장 「뒤에서부터 쌓기」 곡 길이 + 10초(g_rally 가 줌 · 없으면 70초) */
const psSay=k=>9*(((ITEMS[k]||{}).c||[]).length+((ITEMS[k]||{}).p||[]).length+1);   /* 12-22 시편: 덩어리마다 말해 보기 + 끝 줄 전체(봇 잰 값 한 덩어리 약 9초) */
const wordsS=k=>isPs(k)?30+20*Math.min(3,((ITEMS[k]||{}).w||[]).length)+psSay(k):30+20*Math.min(3,((ITEMS[k]||{}).w||[]).length);   /* 12-19 잰 값(손 1 · 1.5 · 2초 대본 중앙): 낱말 56초 · 박에 맞춰 64초 · 본무대 29초 · 이어서 말하기 78초 · 홈 → 결과 2분 45초 · 12-19 R1·R2 소리 내어 보기 더함(손 1.5초 대본): 낱말 익히기 + 두 문장 70초 · 소리 내어 보기(덩어리 넷) 33초 */
/* 「점원」→「점원이」 · 「친구」→「친구가」 */
const iGa=w=>{const c=String(w||'').slice(-1).charCodeAt(0);return w+(c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28?'이':'가')};
const barsSec=n=>n>=5?'1분':'30초';   /* 8차: 적힌 시간 = 마디 수(3마디 30초 · 6마디 1분) */
/* 12-19 재검수 N4 · N5: 박에 맞춰 익히기 첫날 한 장(g_rally)은 이 학습자가 처음 두 번만(저장 칸 howN) · 보이는 판은 간지 · 시작 신호 없이 그 한 장의 「시작」 하나로(?how=0 끔 · ?how=1 늘) */
const howDue=k=>{const q=Q.get('how');if(q==='0'||!k)return false;if(q==='1')return true;return LIVE.firstDay(k)&&num(ST.howN)<2};
function gatePage(s,run,prev,k,x){
 const gk=s.gate||s.mode,f3=x&&x.pilot&&x.pilot.flow&&FLOW3[gk],G=f3?Object.assign({},GATE[gk],{name:f3,sub:SUB3[gk]||GATE[gk].sub}):GATE[gk]||GATE.main,st=STATE[G.ic],el=$('gate');let how=G.how;
 const sec=gk==='practice'&&k&&LIVE.rallySec&&LIVE.rallySec(k)?fmtS(prS(k)):(gk==='check'||gk==='mix')&&x&&x.plan?barsSec(x.plan.length):f3&&gk==='words'&&k&&ITEMS[k]?fmtS(wordsS(k)):f3&&SEC3[gk]?SEC3[gk]:(gk==='voice'||gk==='showv')&&x&&x.pilot&&x.pilot.calm?'1분 30초':G.sec,hasSay=!!(x&&x.plan&&x.plan.some(p=>p.q==='say'));
 if(s.mode==='cut'&&run.redo)how=['놓친 말을 처음부터 다시 배워요.',G.how[1]];
 if(gk==='practice'&&LIVE.rallyRun&&LIVE.rallyRun(k))how=[how[0],LIVE.train&&LIVE.train.on(k)?LIVE.train.tx(k).HOW+'.':'공이 장애물 앞에 오면 화면을 톡.'];   /* 12-22 ① bc 판(장애물 넘기) 앞 글 */
 /* 12-19 검수 G6: 섞어 묻기 앞 글은 그때에 맞게(이 장 말을 오늘 배웠으면 「방금」 · 아니면 「지난번」) */
 if(gk==='mix'&&run.ch){const fresh0=run.ch.ks.slice(0,2).some(q=>ST.s[q]&&ST.s[q].n===LIVE.today());how=[fresh0?G.how[0]:'지난번에 배운 말을 섞어서 물어요.',G.how[1]]}
 if(s.mode==='check'&&!s.gate)how=['전에 배운 말이 아직 들리는지 '+sec+'만 확인해요.',hasSay?'글 없이 듣고 뜻을 골라요. 한 마디는 소리 내어 대답해요.':G.how[1]];
 /* 8차: 입 판은 역할 바꾸기를 늘 한 줄로(역할 이름은 자료에서) */
 const role=k&&(gk==='voice'||gk==='showv')?(w=>w!=='상대'?w:'')(whoOf(k)):'',swap=role?'중간에 역할을 바꿔 내가 '+iGa(role)+' 돼요.':'';
 if(swap)how=[how[0],swap];
 /* 8차: 하는 법 글은 단계마다 처음 한 번만(그 뒤엔 이름 + 시작 · 입 판의 역할 바꾸기 한 줄은 늘) · 설명 생략을 고르면 처음에도 안 보임 */
 const fresh=!LIVE.seen('how.'+gk);LIVE.seen('how.'+gk,true);
 const sx=s.mode==='practice'&&k?sent(k):null;   /* 오늘 문장은 연습 앞에서만 곁들임(본무대 · 입 판 · 점검 앞에서 보이면 답을 미리 알려 주는 셈) */
 const paint=()=>{const h=helpOn()&&fresh;el.classList.toggle('short',!h&&!swap);$('gHow').hidden=!h&&!swap;$('gSkip').hidden=!h;$('gSent').hidden=!(h&&sx);
  $('gHow').innerHTML=(h?how:[swap]).map(x=>'<p>'+esc(x)+'</p>').join('')};
 $('gPrev').textContent=prev||'';$('gFig').innerHTML='<span class="pIcon '+st.cls+'">'+st.icon+'</span>';$('gName').textContent=G.name;$('gSub').textContent=G.sub;
 if(sx){$('gSentJ').textContent=sx.me.jp;$('gSentK').textContent=sx.me.ko}
 $('gGo').innerHTML='시작 <small>'+sec+'</small>';$('gCue').hidden=true;paint();show('gate');
 return new Promise(r=>{const t0=performance.now(),ok=()=>performance.now()-t0>400;let tm=0;   /* 앞 판의 마지막 탭이 「시작」에 떨어지지 않게 0.4초 잠금 */
  const end=v=>{clearTimeout(tm);$('gGo').onclick=$('gX').onclick=$('gSkip').onclick=null;r(v)};
  $('gGo').onclick=()=>{if(ok())end('go')};$('gX').onclick=()=>end('x');
  $('gSkip').onclick=()=>{ST.noHelp=1;save();paint()};
  if(AUTO)tm=setTimeout(()=>end('go'),300)})}
// 시작 신호: 「준비」(딸깍) → 0.45초 뒤 「시작!」(두 음) → 0.85초에 판 시작. 누른 순간 소리 장치를 깨우고 출력 지연을 잡아 둠(신호가 끝난 뒤 곡이 박 0 부터)
async function cue(name){const c=$('gCue'),b=c.querySelector('b'),act=!navigator.userActivation||navigator.userActivation.hasBeenActive;   /* 아직 누른 적이 없으면(자동 넘김) 소리 장치를 건드리지 않음 */
 show('gate');c.hidden=false;c.className='';b.textContent='준비';let w=null;
 $('gCueN').textContent=name||'';$('gCueN').hidden=!name;   /* 3장: 간지 없이 바로 시작할 때 이 단계 이름을 「준비 — 시작!」 위에 */
 if(act){ctx();LAT.fix();w=warm();sfx('tick')}
 await sleep(450);b.textContent='시작!';c.className='go';if(act)sfx('perfect');
 await sleep(400);if(w)await w;c.hidden=true}

// 박 맞추기에서 돌아옴(N6): 한 번 눌러서 이어 함(소리 장치는 눌러야 깨어남)
function passBack(){const f=LAT.feel;return passShow('<span class="pIcon m">'+STATE.tap.icon+'</span>',f?'박을 맞췄어요':'하던 연습으로 돌아왔어요','화면을 누르면 이어서 해요',0,'hold')}
function backGo(){let m=null;try{m=JSON.parse(sessionStorage.getItem(BACK));sessionStorage.removeItem(BACK)}catch(e){}
 if(!m||ONLY||m.d!==LIVE.today()||(m.key?!ITEMS[m.key]:!m.ch&&!isRestart()))return false;
 runRound(m.kind,m.key,false,m.mode,CH.find(c=>c.id===m.ch)||null,!!m.rs);return true}
// 소리 점검 → 오늘 말 소개 사이(가4): 「지난 말 n/3 → 이제 오늘 새 말」 1.6초

// ── 하루 순서표(DAY_RULES §2~§7) ─────────────────────────────────
//  조용한 판: (그날 첫 판) 소리 점검 → 오늘 말 소개(매일 · 다시 시작 판 날은 없음) → 연습 → 본무대·뜻 → 인사
//             빠진 날 2일 이상 뒤 = 다시 시작 판: 소리 점검(배운 문장 핵심) → 연습(틀린 문장) → 본무대(배운 문장 핵심만) → 인사 · 새 문장 0
//  입 판    : 받아 부르기 → 인사
const nextNew=()=>ORDER.find(k=>!R.learned(k))||null;
const uniq=a=>[...new Set(a)];
const dueNext=()=>Math.min(3,ORDER.filter(k=>ST.s[k]&&!R.deep(k)).length);                        // 내일 소리 점검에서 다시 볼 말 수(L27)
LIVE.rec.dueNext=dueNext;
/* 12-22 시편 검수: 「지난 말」(점검 · 본무대 마디3 · 입 판 지난 말 · 쉰 날)은 같은 갈래 안에서만 — 시편 판에 1·2권 말이 섞이지 않고, 1·2권 판도 시편 전과 똑같이 */
const sepOf=v=>SEP[v]?v:0,curKind=()=>{const r=RUN;if(r&&r.key)return kindOf(r.key);if(r&&r.ch)return sepOf(r.ch.vol);return sepOf(curVol())};   /* 12-23 갈래 = 1·2권(0) · 시편(3) · 사내 업무(5) */
const learnedBefore=()=>{const t=LIVE.today(),kd=curKind();return ORDER.filter(k=>ST.s[k]&&ST.s[k].n<t&&kindOf(k)===kd).sort((a,b)=>ST.s[a].n<ST.s[b].n?-1:ST.s[a].n>ST.s[b].n?1:0)};   // 배운 날 순
const isRestart=()=>R.gap()>=2&&learnedBefore().length>0;
const restartDue=()=>isRestart()&&!today0().rq;                                                    // 오늘 아직 다시 시작 판을 안 함

// ── 스테이지 단위(12-18 · STAGE_RULES §1 · §2 · §4) ──────────────────
//  장 = 지금 장면 묶음(SCN 순서 그대로 · 리드 결정 ⑤ 장 배치 바꾸기는 이번에 안 함) · 열쇠 C1~C8 = 지금 장 순서
//  칸 = 새 말(new) · 섞어 묻기(mix · 새 말 2개 뒤) · 장면 무대(show · 장 끝).  3개 장: 말1 → 말2 → 섞어 → 말3 → 무대 / 4개 장: 말1 → 말2 → 섞어 → 말3 → 말4 → 무대
//  다음 칸 = 지도 순서로 처음 만나는 「안 한 칸」. 안 한 섞어 묻기 · 장면 무대는 그 뒤에 이미 배운 말이 있으면 지나온 칸으로 봄(옛 기록이 막히지 않게)
//  새 말 칸은 통과(들림 · 말함)하거나 잇달아 두 번 못 넘으면 끝(fails ≥ 2 · 그 말은 다시 들를 말 맨 앞 again[0])
let CH=[],NODES=[];
function buildMap(){CH=SCN.map((s,i)=>({id:'C'+(i+1),n:i+1,sid:s.id,name:s.name,vol:s.vol||1,ks:s.ks.slice()}));NODES=[];
 /* 12-19 검수 Y4: 장 번호는 권마다 1부터(vn) · 화면 글은 어디서나 lab(「2권 1장」 · 권이 하나뿐이면 「1장」). c.n(전체 순번)은 안쪽 셈에만 */
 {const multi=new Set(CH.map(c=>c.vol)).size>1;for(const c of CH){c.vn=CH.filter(x=>x.vol===c.vol&&CH.indexOf(x)<=CH.indexOf(c)).length;c.lab=(multi?vS(c.vol)+' ':'')+c.vn+'장';
  const m=VSRC[c.vol]&&/^(\d+편) · (.+)$/.exec(c.name);if(m){c.pn=m[1];c.full=c.name;c.name=m[2];c.lab=(multi?vS(c.vol)+' · ':'')+c.pn}}}   /* 12-22 시편 검수 🟡2: 「N장」 대신 「23편」(「시편 · 23편 · 주는 나의 목자」) */
 for(const c of CH){const k=c.ks;NODES.push({t:'new',k:k[0],c},{t:'new',k:k[1],c},{t:'mix',id:c.id+'.mix',c});for(const x of k.slice(2))NODES.push({t:'new',k:x,c});NODES.push({t:'show',id:c.id+'.show',c})}}
const chOf=k=>CH.find(c=>c.ks.includes(k))||null;
/* 3장 시범(12-18 · CH3_SPEC §C · 리드 §7): 장을 장면 id 로 가리킴 — 장 배치(C 번호)가 바뀌어도 「역 · 길에서」(S5)를 가리킴. words = 낱말 익히기 · calm = 입 판 느린 호흡
   ?pilot=off(모두 끔) · all(모두 켬) · C1,C3 또는 S5(그 장만) — 주소에만 · 저장 안 함 */
const PALL=['words','calm','intro3','flow','role'],PILOT={};   /* 12-19 role = 이어서 말하기 「따라 → 역할 놀이」(g_role.js · role_s9/SPEC) · 12-20 사용자 「전체에 다 반영」: 1권 · 2권 모든 장 기본 · ?role=0 · ?pilot=off 로 끔(저장 안 함) */   /* intro3 = 새 말 소개 3쪽(묻는 말 → 내 대답 → 덩어리 · 12-19 intro3 시안) · flow = 단계 넘김 한 번 누름 · 단계 이름 하나 · 하루 막대 하나 · 잰 시간(12-19 학습 흐름 검수) */
function pilotOf(x){const c=!x?null:typeof x==='string'?CH.find(y=>y.id===x)||chOf(x):x;if(!c)return /^adu?-/.test(x||'')?{words:true,calm:true,intro3:true,flow:true}:{};const q=Q.get('pilot');
 const on=q==='off'?[]:q==='all'?PALL:q?(q.split(',').some(v=>v===c.id||v===c.sid)?PALL:[]):PILOT[c.sid]||PALL;   /* 12-19 사용자 「이 방식을 전부 반영해줘」: 모든 장 기본 = PALL */
 const rq=Q.get('role');return {words:on.includes('words'),calm:on.includes('calm'),intro3:on.includes('intro3'),flow:on.includes('flow'),role:rq==='1'?true:rq==='0'?false:on.includes('role'),
  chk:c.sid==='S9'&&on.length>0}}   /* 12-20 사용자 「말하기에 음성 인식 · 될 때까지 여러 번 · 2권 1장 시범」: 녹음 뒤 덩어리마다 맞았나(g_role · g_words · asr.js check) — S9 만 · ?pilot=off 면 없음 */
LIVE.pilot=(x,w)=>!!pilotOf(x)[w];
/* 시범 기록(§C-2): 폰 안 localStorage 'dkbeat.lab.live.pilot' 에만 · 최근 400줄 · ?reset=1 이 지움 · 모든 장에서 같은 칸을 적음(견줄 값) */
const PLOG={k:KEY+'.pilot',get(){try{const v=JSON.parse(localStorage.getItem(this.k));if(v&&Array.isArray(v.rows)){v.askN=v.askN||{};return v}}catch(e){}return {rows:[],askN:{}}},
 put(v){if(v.rows.length>400)v.rows=v.rows.slice(-400);try{localStorage.setItem(this.k,JSON.stringify(v))}catch(e){}},
 add(row){const v=this.get();v.rows.push(row);this.put(v)}};
const p2t=d=>p2(d.getHours())+':'+p2(d.getMinutes())+':'+p2(d.getSeconds());
function plog(run,step,ms,extra){const k=run.key||run.rk||null,c=(k&&chOf(k))||run.ch||null,pl=c?pilotOf(c):{};
 PLOG.add(Object.assign({d:LIVE.today(),at:p2t(new Date()),ch:c?c.id:null,sid:c?c.sid:null,key:k,run:run.kind,rid:run.rid,step,pilot:Object.keys(pl).filter(x=>pl[x]).join(','),ms:Math.round(ms),quit:false},extra||{}))}
/* ?pilotlog=1(§C-3): 홈 위에 덮는 표 — 장마다 중앙값 · 비율 한 줄(행 = 값 · 열 = 장) · 「표 복사」 · 「기록 지우기」 */
function pilotTable(){const v=PLOG.get(),rows=v.rows,med=a=>{a=a.filter(x=>typeof x==='number').sort((x,y)=>x-y);return a.length?a[a.length>>1]:null},
 pct=(a,f)=>a.length?Math.round(a.filter(f).length/a.length*100)+'%':'',sec=x=>x==null?'':Math.round(x/100)/10+'',chs=[...new Set(rows.map(r=>r.ch).filter(Boolean))].sort((x,y)=>+x.slice(1)-+y.slice(1));
 const of=ch=>rows.filter(r=>r.ch===ch),bars=ch=>of(ch).filter(r=>r.step==='sing'&&r.sing).flatMap(r=>r.sing.bars||[]);
 const M=[['시범',ch=>((of(ch).find(r=>r.pilot)||{}).pilot||'').split(',').filter(Boolean).map(x=>({words:'낱말',calm:'느린 호흡',flow:'넘김 한 번'}[x]||x)).join(' · ')],
  ['새 말 스테이지(초)',ch=>{const g={};for(const r of of(ch))if(r.run==='quiet'&&r.step!=='ask')(g[r.rid]=g[r.rid]||[]).push(r);return sec(med(Object.values(g).filter(a=>a.some(r=>r.step==='result')&&!a.some(r=>r.quit)).map(a=>a.reduce((s,r)=>s+r.ms,0))))}],
  ['낱말 익히기(초)',ch=>sec(med(of(ch).filter(r=>r.step==='words'&&!r.quit).map(r=>r.ms)))],
  ['입 판(초)',ch=>{const m=med(of(ch).filter(r=>r.step==='sing'&&r.sing).map(r=>r.sing.secs));return m==null?'':m+''}],
  ['입 판 말함',ch=>pct(bars(ch).filter(b=>b.type!=='echo'),b=>b.spoke||b.told===true||b.how==='asr')],
  ['「아직이에요」',ch=>pct(bars(ch).filter(b=>b.told!=null),b=>b.told===false)],
  ['도움 없는 마디 맞힘',ch=>pct(bars(ch).filter(b=>b.hint==null),b=>b.ok)],
  ['말 잘림',ch=>pct(bars(ch).filter(b=>b.cut!=null),b=>b.cut)],
  ['일찍 끝냄',ch=>pct(bars(ch),b=>b.early)],
  ['반응(초)',ch=>sec(med(bars(ch).map(b=>b.rt)))],
  ['쉼 카드 누름(초)',ch=>sec(med(of(ch).flatMap(r=>r.sing?r.sing.cardMs||[]:[])))],
  ['스스로 확인 누름(초)',ch=>sec(med(of(ch).flatMap(r=>r.sing?r.sing.toldMs||[]:[])))],
  ['입 판 고름',ch=>pct(of(ch).filter(r=>r.step==='result'&&r.run==='quiet'&&r.next),r=>r.next==='voice')],
  ['그만하기',ch=>{const q=of(ch).filter(r=>r.quit);return q.length?q.length+' ('+[...new Set(q.map(r=>r.step))].join(' ')+')':''}],
  ['낱말 뜻 첫 번',ch=>pct(of(ch).filter(r=>r.words).flatMap(r=>r.words.quiz.filter(q=>!q.again)),q=>q.ok)],
  ['섞어 묻기 낱말',ch=>pct(of(ch).flatMap(r=>r.wq||[]),q=>q.ok)],
  ['한 번 묻기',ch=>{const a=of(ch).filter(r=>r.ask).map(r=>r.ask.a),n={};for(const x of a)n[x]=(n[x]||0)+1;return Object.keys(n).map(k=>({fast:'빨라요',ok:'딱 좋아요',slow:'느려요',yes:'네',meh:'보통',no:'아니요'}[k]||k)+' '+n[k]).join(' · ')}]];
 const T=M.map(([n,f])=>[n].concat(chs.map(f)));
 const el=document.createElement('div');el.id='pLog';
 el.innerHTML='<div class="pLogIn"><div class="pLogHd"><b>시범 기록</b><small>'+rows.length+'줄 · 이 폰 안에만</small></div><div class="pLogT"><table><tr><th></th>'+chs.map(c=>'<th>'+c.slice(1)+'장</th>').join('')+'</tr>'
  +T.map(r=>'<tr>'+r.map((x,i)=>i?'<td>'+esc(x)+'</td>':'<th>'+esc(x)+'</th>').join('')+'</tr>').join('')+'</table>'+(chs.length?'':'<p>아직 기록이 없어요</p>')+'</div>'
  +'<div class="pLogB"><button type="button" data-a="copy">표 복사</button><button type="button" data-a="clear">기록 지우기</button><button type="button" data-a="x">닫기</button></div></div>';
 document.getElementById('app').append(el);
 el.onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
  if(a==='x')el.remove();
  if(a==='copy'){const tsv=[[''].concat(chs)].concat(T).map(r=>r.join('\t')).join('\n')+'\n\n'+JSON.stringify(rows);(navigator.clipboard?navigator.clipboard.writeText(tsv):Promise.reject()).then(()=>{b.textContent='복사했어요'},()=>{b.textContent='복사 못 했어요'})}
  if(a==='clear'&&b.dataset.ok){try{localStorage.removeItem(PLOG.k)}catch(e){}el.remove();pilotTable()}else if(a==='clear'){b.dataset.ok=1;b.textContent='한 번 더 누르면 지워요'}}}
LIVE.pilotAsk=(q,a)=>{if(RUN)plog(RUN,'ask',0,{ask:{q,a}})};
const pgNo=k=>{const c=chOf(k);return c?CH.filter(x=>x.vol===c.vol).flatMap(x=>x.ks).indexOf(k)+1:0};   /* 쪽 번호는 권마다 1부터 */
const passed=k=>!!(fdays(k,'lt').length||fdays(k,'sc').length);                                  // 새 말 스테이지를 넘은 적 있음(「들림」 또는 「말함」)
const failN=k=>num(ST.fails[k]);
function nodeDone(i){const n=NODES[i];if(n.t==='new')return passed(n.k)||failN(n.k)>=2;
 return !!ST.nodes[n.id]||NODES.slice(i+1).some(x=>x.t==='new'&&x.c.vol===n.c.vol&&R.learned(x.k)&&!(ST.picked||{})[x.k])}   /* 골라서 앞질러 배운 말(picked)은 앞 칸을 지나온 칸으로 만들지 않음 · 다른 권에서 배운 말도 안 셈(12-19 권 고르기) */
/* 다음 칸(12-19 검수 Y3): 고른 권(저장 칸 vol · ≡ 판 권 고르기 · 홈 「n권」 · 골라서 하기로 정해짐)에서 먼저 찾고, 그 권을 다 깼으면 처음부터 */
const nextNode=()=>{const v=ST.vol;if(v)for(let i=0;i<NODES.length;i++)if(NODES[i].c.vol===v&&!nodeDone(i))return NODES[i];if(SEP[v])return null;for(let i=0;i<NODES.length;i++)if(!nodeDone(i)&&(!SEP[NODES[i].c.vol]||NODES[i].c.vol===v))return NODES[i];return null};   /* 12-22 시편 검수 🟡3: 특별 권(시편)으로는 저절로 넘어가지 않음 — 그 권을 고른 사람만 */
const toAgain=k=>{ST.again=[k].concat(ST.again.filter(x=>x!==k)).slice(0,30)};                     // 다시 들를 말 맨 앞으로
const dropAgain=k=>{ST.again=ST.again.filter(x=>x!==k)};
// 익힘 점(§4-1 · 저장하지 않고 기록에서 셈): 들림 +10 · 말함 +10 · 다른 날 뜻 확인 +10(두 번까지) · 내 말 +20 · 섞어 묻기 +5 · 장면 무대 조용 +15 · 입 +15
const LV=[0,20,60,120,200,320,480,700,1000,1400,1900,2500,3200,4000,4900,5900,7000,8200,9500];   /* 12-23 사내 업무: 17 위로만 늘림(+1200 · +1300) */   /* 12-22 시편: 14 위로만 늘림(+900 · +1000 · +1100) */   /* 12-18 2권: 10 위로만 늘림(문턱 사이 +500 · +600 · +700 · +800 · 1권은 그대로) */
const lvOf=p=>{let l=1;for(let i=0;i<LV.length;i++)if(p>=LV[i])l=i+1;return l};
function xp(){let p=0;
 for(const k of ORDER){if(!ST.s[k])continue;if(fdays(k,'lt').length)p+=10;if(R.spoken(k))p+=10;p+=10*Math.min(2,R.confirms(k));if(R.deep(k))p+=20}
 for(const c of CH){const m=ST.nodes[c.id+'.mix'],s=ST.nodes[c.id+'.show'];if(m)p+=5;if(s)p+=15+(s.v?15:0)}
 return p}
const lvBar=p=>{const l=lvOf(p);return l>=LV.length?1:(p-LV[l-1])/(LV[l]-LV[l-1])};
const rankK=k=>R.deep(k)?3:R.spoken(k)?2:fdays(k,'lt').length?1:0;                               // 1 들림 · 2 말함 · 3 내 말
const rankSnap=()=>{const o={};for(const k of ORDER){const r=rankK(k);if(r)o[k]=r}return o};
R.xp=xp;R.level=()=>lvOf(xp());R.passed=passed;
LIVE.map={get chapters(){return CH},get nodes(){return NODES},next:nextNode,done:i=>nodeDone(i)};
// 오늘 새로 끝낸 새 말 스테이지 수(권하는 쉼 · 6개째 · 그 뒤 3개마다)
const newToday=()=>{const t=LIVE.today(),d=today0();return (d.keys||[]).filter(k=>ST.s[k]&&ST.s[k].n===t&&d.q&&d.q[k]).length};
const restAt=n=>n>=6&&(n-6)%3===0;
// 홈 · 큰 단추가 할 일: 다시 시작 판(쉰 날) → 다음 칸 → (다 깼으면) 다시 들를 말
function plan(){const d=today0();
 if(restartDue())return {state:'start',key:null,restart:true,node:null};
 const nd=nextNode();
 return {state:nd?'start':'end',node:nd,key:nd&&nd.t==='new'?nd.k:null,redo:!!(nd&&nd.t==='new'&&failN(nd.k)>0&&!passed(nd.k))}}
LIVE.plan=plan;
/* 문제 고르기 기준(8차): 오늘 이미 맞힌 말(그날 뜻 고르기에서 한 번이라도 맞힘)은 지난 말 자리에 다시 내지 않음. 익힘 점 · 도장(점수 기준)은 이것과 따로 */
const rightToday=k=>{const c=cell(k,LIVE.today(),'listen');return !!(c&&c.ok)};
// 지난 문장 순위(§3): ① 어제(마지막으로 한 날) 틀린 것 ② 어제 문장 ③ 뜻 확인이 1번인 것 ④ 진한 도장 뒤 7일이 지난 것 ⑤ 가장 오래 안 본 것
function rankPast(L){const t=LIVE.today(),y=lastAct(),yd=y&&ST.days[y]||{},miss=yd.miss||[],yk=yd.keys||[];
 const seen=k=>Object.keys(ST.s[k].d).sort().pop()||ST.s[k].n;
 const cls=k=>miss.includes(k)?0:yk.includes(k)?1:R.confirms(k)===1?2:R.deep(k)&&dayDiff(fdays(k,'cf').pop(),t)>=7?3:4;
 return L.slice().sort((a,b)=>cls(a)-cls(b)||(seen(a)<seen(b)?-1:seen(a)>seen(b)?1:0))}
// 소리 점검 3마디(§3) → {plan, restart?, again?} · 지난 문장이 없으면 null
function checkPlan(){
 const L=learnedBefore();if(!L.length)return null;const C=key=>({q:'core',key}),t=LIVE.today();
 /* 12-18(STAGE_RULES §3): 다시 들를 말(앞서 배웠고 · 진한 도장이 아니고 · 오늘 아직 확인 안 한 말)이 6개 이상이면 6마디(3마디 두 묶음 · 한 판) · 「다시 들를 말」(again) 맨 앞이 첫 마디 */
 const front=a=>uniq(ST.again.filter(k=>a.includes(k)).concat(a)),D=L.filter(k=>!R.deep(k)&&!has(k,t,'ca'));
 if(D.length>=6)return {plan:front(rankPast(D)).slice(0,6).map(C),restart:isRestart()};
 if(isRestart()){const a=L.filter(R.deep).concat(L.filter(k=>!R.deep(k)).reverse()).slice(0,3),p=a.map(C),fill=a.map(key=>({q:'amean',key})).concat(a.map(key=>({q:'chunk',key,part:'p'})));
  while(p.length<3)p.push(fill.shift());return {plan:p,restart:true}}
 const sc=SCN.find(s=>{const b=ST.bases[s.id];return b&&!b.skip&&!b.again&&b.keys&&s.ks.every(k=>L.includes(k))});
 if(sc)return {plan:ST.bases[sc.id].keys.map(C),again:sc.id};            // 장면 마지막 문장을 배운 다음 날: 첫날 3문제 다시
 const r=front(rankPast(L));
 if(L.length===1)return {plan:[C(L[0]),{q:'amean',key:L[0]},{q:'chunk',key:L[0],part:'p'}]};
 if(L.length===2)return {plan:[C(r[0]),C(r[1]),{q:'amean',key:L[0]}]};
 return {plan:r.slice(0,3).map(C)}}
// 본무대 4마디(§2): 오늘 덩어리 · 오늘 상대뜻 · 지난 문장 핵심(없으면 오늘 대답 덩어리) · 오늘 핵심
function mainPlan(key,restart){
 const L=learnedBefore(),miss=todayMiss().filter(k=>k!==key&&L.includes(k)),C=k=>({q:'core',key:k});
 if(restart){const a=miss.concat(L.filter(k=>!miss.includes(k))).slice(0,4),c=a.map(C);          // 배운 문장 핵심만 · 같은 문장 최대 2번
  for(const k of a)if(c.length<4)c.push(C(k));
  return a.length===1?[c[0],{q:'pmean',key:a[0]},{q:'chunk',key:a[0],part:'p'},c[1]]:c}
 const sc=sceneOf(key),fr=L.filter(k=>!rightToday(k)),others=ORDER.filter(k=>k!==key&&ST.s[k]&&!rightToday(k)&&kindOf(k)===kindOf(key));   /* 8차: 고르기는 「오늘 이미 맞힌 말」을 뺌(점수 규칙은 그대로) */
 const lastQ=k=>fdays(k,'cq').pop()||'',pool=fr.filter(k=>R.confirms(k)<2).sort((x,y)=>lastQ(x)<lastQ(y)?-1:lastQ(x)>lastQ(y)?1:0);   /* 12-22 사용자 「어떤 에피소드에도 역무원 말이 나와」: 뜻 확인 덜 된 말 중 맨 앞(늘 같은 말) → 듣고 뜻 맞히기에서 가장 오래 안 물은 말부터 돌림 */
 const past=miss[0]||pool[0]||fr[fr.length-1]||others[others.length-1]||null,pc=past&&past!==miss[0]&&sceneOf(past)!==sc?chOf(past):null;
 const far2=sc.ks[sc.ks.length-1]===key&&sc.ks.filter(k=>k!==key&&ST.s[k]).length>=2;           // 장면 마지막 날: 장면 전체 가르기
 return [{q:'chunk',key,part:'p'},{q:'pmean',key},past?Object.assign(C(past),past===miss[0]?{tag:'아까 틀린 말'}:pc?{tag:'지난 말 · '+pc.name}:{}):{q:'chunk',key,part:'c'},{q:'core',key,far2}]}   /* 12-19 재검수 N6: 점검에서 틀린 말 마디는 띠에 「아까 틀린 말」 */
// 입 판 4마디(§4): 마디3 = 말하기 확인이 아직 없는 문장 → 어제 문장 → 오늘 문장
function singPlan(key,restart){
 const L=learnedBefore(),owe=L.filter(k=>!R.spoken(k)&&k!==key);
 if(restart){const a=uniq([key].concat(owe,L).filter(Boolean)),bars=[0,1,2,3].map(i=>a[i%a.length]);return {bars,prev:bars[2]!==key?[bars[2]]:[]}}
 /* 12-19 검수 Y10: 지난 말 마디 = 오늘 점검에서 틀린 말 → 말하기 확인이 밀린 말. 다 맞히고 밀린 말도 없으면 지난 말 마디 없이(「어제 말 먼저」 안 뜸) */
 /* 12-20 역할 놀이 검수 🟡1: 지난 문장의 내 줄 = 오늘 문장의 상대 줄(이어지는 대화 · 02-10 → hiru)이면 그 지난 말은 건너뜀(오늘 역할 놀이에서 어차피 말함) → 다음 후보 · 없으면 지난 말 없이 */
 const role=pilotOf(key).role,nj=t=>String(t||'').replace(/[、。，,.!?！？\s「」…]/g,''),dup=k=>role&&!!sent(k)&&!!sent(key)&&nj(sent(k).me.jp)===nj(sent(key).pa.jp);
 const ms=todayMiss().filter(k=>k!==key&&L.includes(k)),p=ms.concat(owe).find(k=>!dup(k))||null,m=p&&ms.includes(p)?p:null;
 return {bars:[key,key,p||key,key],prev:p?[p]:[],miss:m,pk:m?'miss':p?'owe':null}}   /* pk = 지난 말 종류(역할 놀이 🟡5: miss · owe 면 뜻 보고 → 기억해서) */   /* miss = 아까 점검에서 틀린 말(g_sing 첫 카드 「아까 틀린 말 한 번 더」) */
function todayMiss(){const d=today0();return uniq((d.miss||[]).concat(d.ng||[]))}
/* 섞어 묻기(STAGE_RULES §2): 대답 판 check 꼴 3마디 모두 핵심 = 다시 들를 말 맨 앞 1개(없으면 앞 장에서 가장 오래 안 본 말 · 그것도 없으면 방금 배운 말의 상대뜻) + 이 장 말1 · 말2 */
const lastSeen=k=>Object.keys(ST.s[k].d).sort().pop()||ST.s[k].n;
function mixPlan(c){const a=c.ks.slice(0,2),C=key=>({q:'core',key}),same=k=>kindOf(k)===kindOf(a[0]);
 const pre=CH.slice(0,CH.indexOf(c)).flatMap(x=>x.ks).filter(R.learned).filter(same).sort((x,y)=>lastSeen(x)<lastSeen(y)?-1:lastSeen(x)>lastSeen(y)?1:0);
 const g=ST.again.find(k=>R.learned(k)&&same(k)&&!a.includes(k)&&!rightToday(k))||pre.find(k=>!rightToday(k))||null;
 const p=[g?C(g):{q:'pmean',key:a[1]},C(a[0]),C(a[1])];
 if(pilotOf(c).words&&LIVE.words){const wb=mixWord(a);if(wb)p.push(wb)}   /* 3장 시범(§A-7): 끝에 낱말 1마디 */
 return p}
/* 섞어 묻기 낱말 마디: 말1 · 말2 낱말 가운데 오늘 뜻 맞히기에서 처음에 틀린 것 → 없으면 말1 낱말 중 아무거나 · 보기 = 정답 + 오답2(표현 담당 자료) */
/* 낱말 소리 확인(12-19 모든 장: 2권은 낱말 소리 85개 중 67개가 아직 없음): 소리 id → 받았나(true/false) · 열쇠 → 낱말 셋 소리가 다 있나. 받은 소리는 load 가 그대로 담아 둠 */
const WID={},WREADY={};
const wordsReady=k=>WREADY[k]!==undefined?Promise.resolve(WREADY[k]):Promise.all((ITEMS[k].w||[]).slice(0,3).map(w=>!w[3]?false:WID[w[3]]!==undefined?WID[w[3]]:load(w[3]).then(()=>WID[w[3]]=true,()=>WID[w[3]]=false))).then(r=>WREADY[k]=r.length>=wMin(k)&&r.every(Boolean));   /* 시편은 1개여도 */
function mixWord(a){const t=LIVE.today(),pool=a.flatMap(k=>LIVE.words(k,EX).map(w=>Object.assign({key:k},w))).filter(w=>w.audio&&WID[w.audio]!==false);if(!pool.length)return null;
 const miss=new Set(PLOG.get().rows.filter(r=>r.d===t&&r.step==='words'&&a.includes(r.key)&&r.words).flatMap(r=>r.words.quiz.filter(q=>!q.again&&!q.ok).map(q=>r.key+'|'+q.w)));
 const m=pool.filter(w=>miss.has(w.key+'|'+w.jp)),f=pool.filter(w=>w.key===a[0]),w=(m.length?m:f.length?f:pool)[Math.floor(Math.random()*(m.length?m:f.length?f:pool).length)];
 const no=LIVE.wordNo?LIVE.wordNo(w,pool.filter(x=>x.key===w.key&&x!==w).concat(pool.filter(x=>x.key!==w.key)).map(x=>x.ko)):(w.no&&w.no.length>=2?w.no:pool.filter(x=>x.ko!==w.ko).map(x=>x.ko)).slice(0,2);   /* 검수 12-19 #2: 낱말 익히기와 같은 보기 규칙 */
 return {q:'word',key:w.key,w:w.i,jp:w.jp,rd:w.rd,ko:w.ko,audio:w.audio,wopts:[w.ko].concat(no)}}
/* 장면 무대 조용한 쪽: 본무대 꼴 · 이 장의 말을 장면 순서대로 핵심 4마디(3개 장은 넷째 = 다시 들를 말 맨 앞 → 없으면 첫 말의 대답뜻) */
function showPlan(c){const C=key=>({q:'core',key}),p=c.ks.slice(0,4).map(C);
 p.push({q:'say',part:'pa',key:c.ks[0]});return p}   /* 8차: 끝에 「내가 묻기」 한 마디(소리 내어 · 스스로 확인 · 점수에 안 셈) — 3개 장의 넷째 채움 마디 대신 */
/* 8차: 소리 점검에 「소리 내어 대답」 한 마디 — 뜻 확인이 가장 많이 된(가장 잘 들리는) 지난 말 하나를 말하기로(그 마디는 뜻 확인 점수에 안 셈) */
function withSay(plan,restart){if(restart||plan.length<3)return plan;const L=learnedBefore();let bi=-1,bc=-1;
 plan.forEach((x,i)=>{if(x.q==='core'&&L.includes(x.key)&&R.confirms(x.key)>bc){bc=R.confirms(x.key);bi=i}});
 if(bi<0)return plan;const p=plan.slice(),x=p.splice(bi,1)[0];p.push({q:'say',part:'me',key:x.key});return p}
/* 장면 무대 입 쪽: 받아 부르기 4마디 = 이 장의 말 순서대로(3개 장은 넷째 = 말하기가 밀린 말 → 없으면 첫 말) · 마디1 만 먼저 듣기 */
function showBars(c){const b=c.ks.slice(0,4);if(b.length<4){const o=ORDER.find(k=>R.learned(k)&&!R.spoken(k)&&!b.includes(k)&&kindOf(k)===kindOf(b[0]));b.push(o||b[0])}return b}
/* 30개를 다 깬 뒤(§6): 다시 들를 말 3마디씩 */
function reviewPlan(){const t=LIVE.today(),D=ORDER.filter(k=>ST.s[k]&&!R.deep(k)&&!has(k,t,'ca'));return uniq(ST.again.filter(k=>D.includes(k)).concat(rankPast(D))).slice(0,3).map(key=>({q:'core',key}))}
/* 쉰 날 연습할 말(N2): 오늘 소리 점검에서 틀린 말 → 없으면 뜻 확인이 가장 적은 말(같으면 먼저 배운 말) */
const restartKey=()=>{const L=learnedBefore(),m=todayMiss().find(k=>L.includes(k));return m||L.slice().sort((a,b)=>R.confirms(a)-R.confirms(b))[0]||null};
function steps(run){
 const {kind,key}=run,d=dayRec(),a=[],rs=run.restart;
 /* 골라서 하기의 판 하나만(12-18): 따라 쳐 보기만(rally) · 듣기만(main) → 결과 */
 if(run.only==='rally'){a.push({mod:'rally',mode:'practice',how:'rally',say:null,chips:['귀','손']},{mod:'result'});return a}
 if(run.only==='main'){a.push({mod:'answer',mode:'main',how:'main',say:null,chips:['귀','뜻'],opt:()=>({plan:mainPlan(key,false)})},{mod:'result'});return a}
 if(kind==='voice'){a.push({mod:pilotOf(key).role?'role':'sing',mode:'voice',how:'sing',say:SAY_SING,chips:['귀','입'],opt:()=>Object.assign({restart:rs},singPlan(key,rs))});a.push({mod:'result'});return a}
 /* 12-18 스테이지 칸: 장면 무대 입 쪽(showv) · 다 깬 뒤 다시 들를 말(review)
    showv: g_sing 은 이번에 손대지 않음(리드) → 지금 꼴(마디1 = bars[2] 도움 없이 · 마디2~4 = key)로 돎. 장 순서 4마디(마디1 만 먼저 듣기)는 g_sing 담당에게 요청: opts.show · opts.showBars[4] */
 if(kind==='showv'){const b=showBars(run.ch);a.push({mod:'sing',mode:'voice',gate:'showv',how:'sing',chips:['귀','입'],opt:()=>({key:b[3],show:true,showBars:b,bars:[b[3],b[3],b[0],b[3]],prev:[b[0]]})});a.push({mod:'result'});return a}
 if(kind==='review'){a.push({mod:'answer',mode:'check',how:'check',chips:['귀','뜻'],opt:()=>{const p=reviewPlan();return {key:null,plan:p,prev:uniq(p.map(x=>x.key))}}});a.push({mod:'mixEnd'});return a}
 const psMix=kind==='mix'&&ch0IsPs(run.ch),sc=key&&sceneOf(key),cp=!d.chk&&!psMix&&checkPlan();   /* 12-22 시편 검수 🟡6: 시편 섞어 묻기 날은 지난 말 확인과 합침(같은 두 줄을 7번 잇달아 묻지 않게) */
 if(cp)a.push({mod:'answer',mode:'check',how:'check',say:null,chips:['귀','뜻'],
  opt:()=>({plan:withSay(cp.plan,!!cp.restart||!!cp.again),prev:uniq(cp.plan.map(p=>p.key)),restart:!!cp.restart,again:cp.again||null})});
 if(kind==='mix'){a.push({mod:'answer',mode:'check',gate:'mix',rec:'mix',chips:['귀','뜻'],opt:()=>{const p=mixPlan(run.ch);return {key:null,plan:p,prev:uniq(p.map(x=>x.key))}}});a.push({mod:'mixEnd'});return a}
 if(kind==='show'){a.push({mod:'answer',mode:'main',gate:'show',rec:'show',chips:['귀','뜻'],opt:()=>({key:null,plan:showPlan(run.ch)})});a.push({mod:'result'});return a}
 if(rs){
  a.push({mod:'rally',mode:'practice',how:'rally',say:SAY_RALLY,chips:['귀','손'],opt:()=>({key:run.rk||(run.rk=d.rk||restartKey()),restart:true})});
  a.push({mod:'answer',mode:'main',how:'main',say:SAY_MAIN,chips:['귀','뜻'],opt:()=>({key:run.rk,restart:true,plan:mainPlan(null,true)})})}
 else if(key){
  const first=sc.ks[0]===key&&!R.learned(key);
  /* 1일차 「귀 재 보기」는 뺌(12-17 밤 리드 결정 · 기준점 없이 2일차 소리 점검이 첫 견줌). answer 의 mode 'ear' 는 ?only= 로만 돎 */
  if(!run.redo){if(run.onb){const c0=chOf(key);if(c0&&!ST.book.open[c0.id]){ST.storyDue=c0.id;save()}}else a.push({mod:'story'})}   /* 12-22 첫 시작(R3 · A′): 첫 판은 이야기 없이 바로 소개 · 첫머리는 판 뒤 「이야기 이어 읽기」 */                                                       /* 이야기 한 토막(12-18 · 소개보다 먼저 · 다시 하는 판에는 없음) */
  const pv=!run.only&&pilotOf(key).words,pw=pv&&(ITEMS[key].w||[]).length>=wMin(key)&&WREADY[key]!==false;   /* 12-19 R1·R2: 낱말 소리가 없는 문장도 「소리 내어 보기」(mode say · 두 문장 덩어리를 입으로)는 꼭 */   /* 3장 시범: 소개 뒤 · 연습 앞에 낱말 익히기 */
  a.push({mod:'cut',mode:'cut',say:null,chips:['귀'],opt:()=>({sceneFirst:first,gate:!!run.gate,redo:!!run.redo,story:!!run.story,words:pw?'words':pv?'say':false})});
  if(pv)a.push({mod:'words',mode:pw?'words':'say',how:pw?'words':'say',say:null,chips:['귀']});          /* 오늘 말 소개: 매일(넘김 화면 없이 바로) · 장면 첫날은 장면 소개 한 줄이 더 붙음 */
  a.push({mod:'rally',mode:'practice',how:'rally',say:null,chips:['귀','손']});               /* 소개의 큰 단추가 곧 연습 시작(넘김 없음) */
  a.push({mod:'answer',mode:'main',how:'main',say:SAY_MAIN,chips:['귀','뜻'],opt:()=>({plan:mainPlan(key,false)})})}
 a.push({mod:'result'});return a}

// ── 기록 규칙(DAY_RULES §2 · §3 · §4) ────────────────────────────
const todayFlags=f=>new Set(ORDER.filter(k=>has(k,LIVE.today(),f)));
const newRun=(kind,key,rs)=>({kind,key,restart:!!rs,rid:Date.now(),rk:null,keys:[],first:[],spk:[],pending:[],taps:0,tapsOf:0,hit:0,reps:0,regrab:new Set(),
 deep0:new Set(R.canSay()),lt0:todayFlags('lt'),sp0:new Set(ORDER.filter(k=>R.spoken(k))),snap0:snap(),again:null,game:{},sayAlong:0,pass:true,said:null,done:false,
 dayType:rs?'restart':key&&sceneOf(key).ks[0]===key&&!R.learned(key)?'first':'normal'});
const cnt=a=>({n:a.filter(f=>f.ok&&f.firstTry!==false).length,of:a.filter(f=>f.firstTry!==false).length});
function record(run,mode,r){
 const t=LIVE.today(),d=dayRec();
 for(const f of r.first||[]){if(!f||!ITEMS[f.key])continue;
  if(f.kind==='word'){(run.wq=run.wq||[]).push(f);continue}   /* 3장 시범 섞어 묻기 낱말 마디: 점 · 도장 · 뜻 확인에 안 셈 */
  if(f.kind==='speak'){run.spk.push(f);if(run.kind==='voice'||run.kind==='showv')run.pending.push(f);if(!run.keys.includes(f.key))run.keys.push(f.key);continue}
  if(f.kind!=='listen'){mark(f.key,f.kind,f.ok,f.firstTry);continue}
  if(mode==='ear')continue;                                             // 귀 재 보기는 도장 · 칸에 안 들어감(값만 기준점으로)
  const ft=!!f.ok&&f.firstTry!==false;
  run.first.push(Object.assign({},f,{mode}));if(!run.keys.includes(f.key))run.keys.push(f.key);
  mark(f.key,'listen',f.ok,f.firstTry);
  if(f.firstTry!==false&&!f.ok)run.regrab.add(f.key);                   // 다시 붙잡은 문장
  if(f.q&&f.q!=='core')continue;                                        // 아래는 「핵심」 문제만
  const fresh=!has(f.key,t,'cq');flag(f.key,'cq');
  if(fresh&&ft)flag(f.key,'lc');                                        // 듣기 칸: 그날 처음 낸 핵심을 첫 번에(G6: 다시 온 문제는 안 셈)
  /* 뜻 확인: 소리 점검 · 섞어 묻기 · 장면 무대 조용한 쪽(12-18 리드 ④)의 핵심 첫 번 · 하루 한 문장 1번 · 배운 날이 아닌 날만(같은 날 배운 말은 어디서 맞혀도 안 셈)
     틀리면 「다시 들를 말」 맨 앞(again) · 맞히면 거기서 뺌 */
  if(mode==='check'||mode==='mix'||mode==='show'){if(ft)dropAgain(f.key);else toAgain(f.key)}
  if((mode==='check'||mode==='mix'||mode==='show')&&ST.s[f.key].n<t&&!has(f.key,t,'ca')){flag(f.key,'ca');
   if(ft)flag(f.key,'cf');else if(!(d.miss=d.miss||[]).includes(f.key))d.miss.push(f.key)}   // 틀리면 오늘 본무대 마디3 · 내일 소리 점검 마디1
  if(mode==='main'&&!run.restart&&f.key===run.key&&f.ok)flag(f.key,'lt')}}   // 연한 「들림」: 오늘 핵심(마디4 · 다시 낸 것 포함)
// 말하기: said = true|'yes'(안 듣고 말함) · 'echo'(따라 말함) · 그 밖(기록 없음)
function commitSpeak(run,said){
 if(run.done)return;run.done=true;
 const ans=said===true||said==='yes'?'self':said==='echo'?'echo':null,asrOn=run.game.asr===true||run.pending.some(f=>f.how==='asr');
 run.said=ans==='self'?'yes':ans==='echo'?'echo':said==null?null:'silent';
 for(const f of run.pending){let how=String(f.how||'self').replace('?','');
  if(how==='echo'||f.bar===1)how=ans&&(!asrOn||f.spoke)?'echo':null;     // 먼저 듣기 마디 = 따라 말하기(「속으로만」이면 기록 없음)
  else if(how==='self')how=asrOn||f.ok===false?null:ans;                               // 인식이 켜진 판: 인식이 못 들은 마디('none' 포함)는 「말함 미확인」
  else if(how!=='asr'||f.ok===false)how=null;
  if(!how)continue;
  if(how==='echo'||!run.pass){flag(f.key,'se');continue}                 // 따라 말하기 · 3/4 못 미친 판 = ◐까지
  flag(f.key,'sc');if(how==='asr')flag(f.key,'sa');mark(f.key,'speak',true,f.firstTry)}   /* 12-23 사용자 결정: sa = 폰이 알아들음 → 도장 이름 「말함」 · 없으면 「소리 냄」(도장 · 점수는 같음) */
 run.pending=[];save()}

function summary(run){
 const t=LIVE.today(),quiet=run.kind==='quiet',key=run.key||run.rk||run.keys[0]||null,sc=key?sceneOf(key):SCN[0],idx=SCN.indexOf(sc),d=dayRec();
 const chk=cnt(run.first.filter(f=>f.mode==='check')),mn=cnt(run.first.filter(f=>f.mode==='main'));
 const b=ST.bases[sc.id],base=b&&!b.skip?{date:b.date,n:b.n,of:b.of}:null,ab=run.again&&ST.bases[run.again];
 const grow=ab&&ab.again?{scene:SCN.find(s=>s.id===run.again).name,from:{date:ab.date,n:ab.n,of:ab.of},to:ab.again}:null;
 const kept=R.kept().length,can=R.canSay().length,fr=o=>o.n+'/'+o.of;
 // 칸 변화
 const now=snap(),S0=run.snap0,row=(a,z)=>({listen:{from:a?a[0]:0,to:z?z[0]:0},speak:{from:a?a[1]:0,to:z?z[1]:0}});
 const cells=run.keys.map(k=>Object.assign({key:k,jp:sent(k).me.jp,ko:sent(k).me.ko,isNew:k===run.key},row(S0.s[k],now.s[k])));
 const words=[],ws=new Set();for(const k of run.keys)for(const w of ITEMS[k].w||[]){if(ws.has(w[0]))continue;ws.add(w[0]);words.push(Object.assign({text:w[0],read:w[1],mean:w[2],key:k},row(S0.w[w[0]],now.w[w[0]])))}
 const patterns=run.keys.map(k=>{const c=ITEMS[k].c,l=c[c.length-1];return Object.assign({key:k,name:l[3]||'',jp:l[0]},row(S0.p[k],now.p[k]))});
 const G=list=>{const v=[0,0,0,0],chg=[];for(const x of list)[['listen',0],['speak',1]].forEach(([kd,i])=>{if(x[kd].to>v[i])v[i]=x[kd].to;if(x[kd].to>x[kd].from&&!chg.includes(kd))chg.push(kd)});return {v,chg}};
 // 도장
 const stamps=run.keys.map(k=>{const s=sent(k),deep=R.deep(k),nd=deep&&!run.deep0.has(k),lt=has(k,t,'lt'),sp=has(k,t,'sc'),dots=Math.min(2,R.confirms(k));
  const mark=deep?'mine':quiet?(lt?'heard':null):(sp?'said':null),isNew=deep?nd:quiet?lt&&!run.lt0.has(k):sp&&!run.sp0.has(k);   /* 말함: 처음 말하기 확인이 생긴 판에서만 새 도장 */
  const note=mark?null:dots>=2&&!R.spoken(k)?'말하기 한 번이면 진한 도장':!quiet&&run.said==='echo'?'내일 안 듣고 한 번 더 해 봐요':!quiet&&run.said==='silent'?'말하기는 다음에 채워요':quiet&&k===run.key&&!run.restart&&mn.of?(failN(k)>=2?'다시 들를 말에 넣어 뒀어요':'한 번 더 들어 봐요'):null;   /* 못 넘음(12-18): 「실패」 글 · 빨강 없음 */
  return {key:k,jp:s.me.jp,ko:s.me.ko,level:deep?'deep':lt||sp?'light':null,newDeep:nd,mark,isNew,dots,note}});
 const ndN=stamps.filter(x=>x.newDeep).length;
 // 입 판 값
 const g=run.game||{},byBar=new Map();run.spk.forEach((f,i)=>{const bk=f.bar==null?'i'+i:f.bar;if(!byBar.has(bk))byBar.set(bk,f)});
 const sing=g.score||(typeof g.firstN==='number'?{n:g.firstN,of:g.of||4}:{n:[...byBar.values()].filter(f=>f.ok!==false&&f.firstTry!==false).length,of:byBar.size||4});
 const through=g.through||(sing.n*4>=sing.of*3?'ok':run.pass?'regrab':'tomorrow');
 const regrab=quiet?run.regrab.size:g.regrab||g.caught||0,saidAdd=ORDER.filter(k=>R.spoken(k)&&!run.sp0.has(k)).length,saidAll=ORDER.filter(k=>R.spoken(k)).length;
 // 큰 숫자 · 작은 숫자
 let big;const small=[];
 const canVoice=quiet&&!!(run.restart?run.rk&&!d.rv:run.key&&passed(run.key)&&!(d.v&&d.v[run.key]));   /* 못 넘은 판은 입 판을 권하지 않음 */
 if(quiet){
  big=chk.of?(run.restart?{type:'left',label:'아직 남은 문장',n:chk.n,of:chk.of}:{type:'first',label:'처음 듣고 바로',n:chk.n,of:chk.of}):{type:'kept',label:'오늘 남은 문장',n:kept,of:null};
  if(mn.of)small.push({id:'main',label:'오늘 말 뜻',n:mn.n,of:mn.of});
  if(run.tapsOf||run.taps)small.push({id:'taps',label:'받아 친 수',n:run.taps,of:run.tapsOf||null});
  if(grow)small.push({id:'grow',label:'첫날 '+fr(grow.from)+' → 오늘 '+fr(grow.to),n:grow.to.n,of:grow.to.of,text:'첫날 '+fr(grow.from)+' → 오늘 '+fr(grow.to)});
  else if(big.type==='kept'&&base)small.push({id:'base',label:'처음엔',n:base.n,of:base.of,text:'처음엔 '+fr(base)+' · 이 말들을 이번 주에 배워요'});
  if(big.type!=='kept')small.push({id:'kept',label:'오늘 남은 문장',n:kept,of:null})}
 else{
  big={type:'voice',label:{ok:'통했다',regrab:'다시 붙잡았다',tomorrow:'한 번 더 해 봐요'}[through],n:sing.n,of:sing.of};
  small.push({id:'said',label:'말한 문장',n:saidAll,of:null,text:saidAdd?'소리 낸 말 +'+saidAdd+' (모두 '+saidAll+')':'소리 낸 말 모두 '+saidAll});
  if(regrab)small.push({id:'regrab',label:'다시 붙잡은 마디',n:regrab,of:null})}
 big.above=ndN?{label:'할 수 있는 말',n:can}:null;
 for(const x of small)if(!x.text)x.text=x.label+' '+(x.of?fr(x):x.n);
 // 내일 예고
 const nn=nextNew(),lastOfScene=!!(run.key&&!run.restart&&nn&&sceneOf(nn)!==sc&&sc.ks.every(R.learned));
 const redo=false;   /* 12-18: 「많이 틀린 날 → 다음 날 다시」 없앰 → 그 자리에서 「이 말 한 번 더」(btns) */
 const tomorrow=redo?'내일 이 말부터 다시':lastOfScene?'내일은 새 역 · '+sceneOf(nn).name:ORDER.some(k=>ST.s[k]&&R.confirms(k)===1)?'내일 맞히면 진한 도장':'내일 이 시각, 30초 지난 말 확인';
 const note=quiet&&ORDER.some(k=>R.confirms(k)>=2&&!R.spoken(k))?'말하기 한 번이면 진한 도장':!quiet&&run.said==='echo'?'내일 안 듣고 한 번 더 해 봐요':null;
 return {kind:run.kind,key,sent:key?sent(key):null,day:R.day(),dayType:run.dayType,
  scene:{name:sc.name,idx,n:SCN.length,next:scNext(idx)?scNext(idx).name:null,done:sc.ks.filter(R.learned).length,of:sc.ks.length},
  first:chk,check:chk.of?chk:null,main:mn.of?mn:null,miss:run.first.filter(f=>(f.mode==='main'||f.mode==='check')&&f.kind==='listen'&&f.firstTry!==false&&!f.ok).length,base,grow,big,small,   /* 12-22 시편 검수 🟡5: 결과에 틀린 물음 수(모든 권) */
  taps:run.taps,tapsOf:run.tapsOf||null,hit:run.hit,reps:run.reps,regrab,kept,can,due:dueNext(),
  sing:quiet?null:sing,through:quiet?null:through,said:run.said,saidAdd,saidAll,singRes:quiet?null:{ok:g.ok,word:g.word,asr:!!g.asr,mic:g.mic,voiced:g.voiced,said:g.said,firstN:g.firstN,caught:g.caught,retried:g.retried,of:g.of,retry:g.retry||[],rt:g.rt||[],askSaid:num(g.askSaid),askOf:num(g.askOf),ask:g.ask||[],askRec:g.askRec||[]},askSaid:num(g.askSaid),askRec:g.askRec||null,role:g.role||null,   /* 12-18 「내가 묻기」 마디(g_sing): 말한 묻기 마디 수 · 묻기 녹음(메모리만 · myRec 과 따로) */asr:!!g.asr,micQuiet:g.micQuiet!=null?!!g.micQuiet:!!(g.mic&&g.voiced===0),meWave:run.meWave||null,meKind:run.meKind||(quiet?'tap':'voice'),
  stamps,grid:{sent:G(cells),word:G(words),pat:G(patterns)},cells,words,patterns,
  skills:key?R.skills(key):{listen:0,speak:0,read:0,write:0},tomorrow,note,
  /* 3차: 게임이 준 값을 그대로 실음(저장 칸에는 안 씀) */
  myBuf:g.myBuf||null,myRec:g.myRec||null,asked:!!g.asked,spokeOk:g.spokeOk,sayAlong:run.sayAlong||0,redo,
  canVoice,hasNext:!!nextNode(),btns:stageBtns(run,canVoice),lines:stageLines(run),pilotAsk:run.pq||null}}
/* 12-19 검수 Y7 · Y8: 하루 몫과 시간 한 곳(홈 단추 · 결과 「다음 스테이지」 작은 글 · 골라서 하기가 같은 값을 씀)
   새 말 = 소개 → (낱말 익히기 | 소리 내어 보기) → 박에 맞춰 익히기 → 본무대(SEC3.day 3분 · 둘 다 없으면 2분) · 말하기 = 이어서 말하기(SEC3.voice)
   오늘 몫을 마침 = 오늘 새 말을 넘겼거나 · 장면 무대를 했거나 · 쉬고 온 날 판과 그 말하기를 다 함 */
const fmtS=t=>{t=Math.round(t);const m=Math.floor(t/60),r=t%60;return m?m+'분'+(r?' '+r+'초':''):r+'초'};
const voiceS=k=>k&&pilotOf(k).role?(singPlan(k,false).prev.some(p=>p&&p!==k)?130+(isPs(k)?Math.round(4*(((ITEMS[k]||{}).c||[]).length+((ITEMS[k]||{}).p||[]).length)/10)*10:0):110):k&&pilotOf(k).flow?STEP_S.voice:k&&pilotOf(k).calm?90:60;   /* 12-20 역할 놀이 첫 사용자 검수(사람 속도 시간표): 첫날 약 1분 50초 · 지난 말(뜻 보고 → 기억해서)이 붙는 날 약 2분 10초 */
const newS=k=>{if(!k||!ITEMS[k])return 120;const pl=pilotOf(k),wd=pl.words&&(ITEMS[k].w||[]).length>=wMin(k)&&WREADY[k]!==false,S=STEP_S;
 return Math.round((S.cut+(wd?wordsS(k):pl.words?(isPs(k)?15+psSay(k):S.say):0)+prS(k)+S.main+S.gap)/30)*30};   /* 12-19 재검수 N2: 단계 값 합 + 사이 화면(30초 단위) · 1권 낱말 셋 4분 · 2권 낱말 둘 4분 · 소리 내어 보기만 3분 30초 */
LIVE.stepSec=(st,k)=>st==='practice'?fmtS(prS(k)):st==='say'&&isPs(k)&&ITEMS[k]?fmtS(15+psSay(k)):st==='words'&&k&&ITEMS[k]?fmtS(wordsS(k)):st==='voice'&&k&&ITEMS[k]?fmtS(voiceS(k)):SEC3[st]||'';   /* 단계 단추 시간(g_intro · g_words 도 이 값을 쓰면 간지 · 홈과 같아짐) */   /* 낱말 날(낱말 + 두 문장 말해 보기 70초 안팎) 약 3분 10초 · 소리 내어 보기만 하는 날 약 2분 30초(낱말 담당 잰 값) */
function nodeSteps(nd){if(!nd)return [];
 if(nd.t==='new')return [['새 말',newS(nd.k)],['말하기',voiceS(nd.k)]];
 if(nd.t==='mix'){const nx=NODES[NODES.indexOf(nd)+1];return [['섞어 묻기',30]].concat(nx&&nx.t==='new'&&!passed(nx.k)?nodeSteps(nx):[])}   /* 섞어 묻기 끝 = 곧바로 다음 새 말 */
 return [['장면 무대',60],['주고받기',pilotOf(nd.c).calm?90:60]]}
const nodeNext=nd=>!nd?null:nd.t==='new'?['새 말',newS(nd.k)]:nd.t==='mix'?['섞어 묻기',30]:['장면 무대',60];
function portionDone(){const td=LIVE.today(),d=today0();return ORDER.some(k=>ST.s[k]&&ST.s[k].n===td&&passed(k))||CH.some(c=>(ST.nodes[c.id+'.show']||{}).d===td)||!!(d.rq&&d.rv)||!!d.enough}   /* 12-22 enough = 갈림에서 「오늘은 여기까지」(어제 말 확인만으로 오늘 몫) */
/* 결과 단추(12-18 · STAGE_RULES §1 · §2): 통과 → 큰 「이어서 말하기」 · 작은 「다음 스테이지」 / 입 판 뒤 → 큰 「다음 스테이지」
   못 넘음 → 큰 「이 말 한 번 더」 · 작은 「오늘은 여기까지」 / 두 번째 못 넘음 → 큰 「다음 스테이지」(막지 않음)
   권하는 쉼(그날 새 말 6개째 · 그 뒤 3개마다): 큰 「오늘은 여기까지」 · 작은 「더 할래요」(입 판이 남았으면 입 판은 그대로 큰 단추) */
const restNow=run=>{const k=run.key,t=LIVE.today();return !!(k&&!run.restart&&ST.s[k]&&ST.s[k].n===t&&passed(k)&&restAt(newToday()))};
function stageBtns(run,canVoice){const quiet=run.kind==='quiet',k=run.key,nd=nextNode(),nx=!!nd,rest=restNow(run),ni=nodeNext(nd);
 const more=lab=>nx?{id:'more',label:lab,sub:ni[0]+' · '+fmtS(ni[1])}:{id:'home',label:'홈으로'},home={id:'home',label:'오늘은 여기까지'};   /* 12-19 검수 Y7: 「다음 스테이지」에 무엇 · 몇 분 */
 let a;
 if(run.only==='rally'&&k&&!passed(k))a=[{id:'pmain',label:FLOW3.main,sub:SEC3.main,main:true},home];   /* 리듬만 한 새 말: 틀린 것이 없으니 「한 번 더」 대신 다음 판 */
 else if(quiet&&!run.restart&&k&&!passed(k))a=failN(k)>=2?[Object.assign(more('다음 스테이지'),{main:true}),home]:[{id:'again',label:'이 말 한 번 더',sub:fmtS(newS(k)),main:true},home];
 else if(quiet&&canVoice){const vs=fmtS(voiceS(k||run.rk));   /* 쉬고 온 날(key 없음)도 그 말의 값 */a=rest?[{id:'voice',label:'역할 대화',sub:vs,main:true},home,more('더 할래요')]:[{id:'voice',label:'역할 대화',sub:vs,main:true},more('다음 스테이지')]}   /* 8차: 입 판이 남은 쉼 날에도 작은 「더 할래요」 */
 else a=rest||portionDone()||run.restart&&run.kind==='voice'?[Object.assign({},home,{main:true}),more(rest?'더 할래요':'다음 스테이지')]:[Object.assign(more('다음 스테이지'),{main:true}),home];   /* 12-19 검수 Y7: 오늘 몫을 마쳤으면 큰 단추 = 「오늘은 여기까지」 */
 return a.filter((x,i)=>a.findIndex(y=>y.id===x.id)===i)}
/* 결과 한두 줄(작게): 통과한 새 말 = 「내 책 n쪽」 + 뒤 한 줄 · 권하는 쉼 = 내일 예고 */
function stageLines(run){const k=run.key,out=[],S=LIVE.STORY||{};
 if(run.kind==='quiet'&&!run.restart&&!run.only&&k&&!passed(k)&&failN(k)<2)out.push({top:true,tag:'마지막 물음을 놓쳤어요',text:'처음부터 다시 · '+fmtS(newS(k))});   /* 8차: 못 넘은 판은 맨 위에 왜 · 무엇을 */
 if(run.kind==='quiet'&&!run.restart&&k&&has(k,LIVE.today(),'lt'))out.push({tag:'내 책 '+pgNo(k)+'쪽',text:(S.after||{})[k]||'한 쪽이 생겼어요'});
 if(restNow(run))out.push({tag:'오늘 '+newToday()+'개',text:tmrLine()||'오늘은 여기까지도 좋아요'});
 {const c=run.chk;if(c&&c.m)out.push({big:true,tag:'말 알아듣기',text:'폰이 다 알아들은 문장 '+c.n+'/'+c.m+(c.r?' ('+c.r+'개는 다시 해서)':'')+' · 한 문장에 평균 '+(Math.round(c.a/c.m*10)/10)+'번 녹음했어요'})}   /* 12-20 S9 시범 · 검수 🟡9: 다시 해서 붙잡은 것도 세고 · 평균은 시도 전체(말한 수 ÷ 문장 수) · 「소리 내어 말한 문장」 줄과 같은 크기 */
 return out}
/* 내일 예고(§3): 「내일 30초 · 어제 말 n개 · 맞히면 +n점」 — 오늘 배운 말 가운데 내일 소리 점검에 나올 수 */
function tmrLine(){const t=LIVE.today(),kd=curKind(),D=ORDER.filter(k=>ST.s[k]&&!R.deep(k)&&kindOf(k)===kd),m=D.length>=6?6:Math.min(3,D.length),y=ORDER.filter(k=>ST.s[k]&&ST.s[k].n===t&&kindOf(k)===kd).length;   /* 12-23 내일 확인은 같은 갈래만(learnedBefore) → 적힌 수도 그만큼 */
 if(!m)return '';const n=Math.min(m,y||m);return '내일 '+barsSec(m)+' · 오늘 말 '+n+'개 · 맞히면 +'+(n*10)+'점'}
function makeCard(run){
 const card={el:$('rBody'),Wave,load,sfx,
  where(t){$('rWhere').textContent=t},count(t){$('rCount').textContent=t},
  async play(id,o){const b=await load(id),h=playBuf(b,o||{});if(o&&o.wave)o.wave.native(b,h.when);return h},
  buttons(list){const box=$('rBtns');box.innerHTML=list.map(b=>'<button type="button" class="'+(b.main?'btnMain':'btnSub')+'" data-id="'+esc(b.id)+'">'+esc(b.label)+(b.sub?'<small>'+esc(b.sub)+'</small>':'')+'</button>').join('');
   const t0=performance.now();return new Promise(r=>{box.onclick=e=>{const b=e.target.closest('button');if(b&&(AUTO||performance.now()-t0>400)){box.onclick=null;r(b.dataset.id)}}})},   /* 8차: 단추가 뜬 뒤 0.4초는 안 받음(앞 화면 연타) */
  commit(said){commitSpeak(run,said);return summary(run)}};
 return card}
async function runRound(kind,key,gate,from,ch,rs){   /* from = 박 맞추기에서 돌아와 이어 할 판 종류(N6 · 그 앞 단계는 건너뜀) · ch = 섞어 묻기 · 장면 무대의 장 · rs = 다시 시작 판(쉰 날) */
 psOn(key?isPs(key):ch&&ch.ks?isPs(ch.ks[0]):curVol()===3);   /* 12-22 시편 이름표 */
 const t=LIVE.today(),run=RUN=newRun(kind,key,rs);run.gate=!!gate;run.ch=ch||null;run.onb=ONBRUN;ONBRUN=false;LIVE.micOff=false;const d=dayRec();if(PICK1){run.only=PICK1;PICK1=null}
 /* 다시 하는 새 말(12-18): 넘지 못한 말을 다시 하면 배운 날을 오늘로 옮김(같은 날 배운 말은 뜻 확인으로 안 셈) · 저장 s[열쇠].rd = 다시 배운 날(한 문장 한 번 제한 없음) */
 if(key&&kind==='quiet'&&!run.restart&&!run.only&&ST.s[key]&&!passed(key)&&(ST.s[key].n<t||failN(key)>0))run.redo=true;
 if(key&&kind==='quiet'&&!run.restart&&!run.only&&!(d.keys||[]).includes(key)){(d.keys=d.keys||[]).push(key);save()}
 if(run.onb&&key&&MODS.first){const t0=performance.now(),r=await runMod('first',{key,sent:sent(key)},{});plog(run,'first',performance.now()-t0,r?{taps:r.taps,hit:r.hit}:{quit:true});if(r===null){if(!Object.keys(ST.s).length){delete ST.seen.onb;delete ST.days[t];save()}return home()}}   /* 닫으면 첫날 꼴로 되돌려 다음 ▶ 에 다시 나옴 · 12-23 첫 박자(g_first.js): 첫 실행만 · 소개 앞 약 12초 · 기록 · 도장에 안 넣음 */
 {const pre=kind==='quiet'&&key&&!rs?[key]:kind==='mix'&&ch?ch.ks.slice(0,2):[];if(pre.length&&pilotOf(key||ch).words)await Promise.race([Promise.all(pre.map(wordsReady)),sleep(3000)])}   /* 낱말 소리가 다 있는지 먼저(없으면 낱말 익히기 · 낱말 마디를 조용히 뺌) */
 const list=steps(run),plays=list.filter(s=>s.mod!=='result'&&s.mod!=='story'&&s.mod!=='mixEnd');if(from&&!list.some(s=>s.mode===from))from=null;
 if(kind==='voice'&&run.restart)run.rk=key;
 const doneChips=[];let prevLine=kind==='voice'?'귀로 익히기 끝':kind==='showv'?'장면 무대 · 귀로 듣기 끝':'',shown=0;
 /* 3장(flow): 하루 전체를 막대 하나로(조용한 판 단계 + 이어서 말하기) · 결과의 「이어서 말하기」로 온 입 판은 같은 막대의 끝 칸 */
 /* 12-19 검수 Y6: 쉬고 온 날(다시 시작 판)도 같은 이름 · 같은 하루 막대(소리 점검 → 박에 맞춰 익히기 → 본무대 → 이어서 말하기) */
 const viaRes=NAMED;NAMED=false;const f3=!run.only&&(run.restart?kind==='quiet'||kind==='voice':!!key&&pilotOf(key).flow);
 if(f3&&kind==='quiet')DAYBAR={key:run.restart?'(rs)':key,names:plays.map(p=>FLOW3[p.mode]||'').concat(FLOW3.voice)};
 const bar=!f3?null:kind==='quiet'?DAYBAR:kind==='voice'&&viaRes&&DAYBAR&&DAYBAR.key===(run.restart?'(rs)':key)?DAYBAR:null;
 if(f3&&kind==='voice')prevLine=FLOW3.main+' 끝';
 for(let i=0;i<list.length;i++){const s=list[i];
  if(s.mod==='result')return finishRound(run);
  if(run.redo&&s.mode!=='check'&&ST.s[key].rd!==t){ST.s[key].rd=t;ST.s[key].n=t;save()}   /* 12-23 검수 🔴: 지난 말 확인이 끝난 뒤에 날짜를 옮김(먼저 옮기면 확인할 말이 없어져 확인을 건너뜀) */
  if(s.mod==='mixEnd')return endMix(run);
  if(s.mod==='story'){if(from)continue;const t0=performance.now(),r=await storyPages(key,run);plog(run,'story',performance.now()-t0,r==='x'?{quit:true}:null);if(r==='x')return home();continue}   /* 이야기 한 토막: 간지 앞(간지와 겹치지 않음) */
  const x=s.opt?s.opt():{},k=x.key!==undefined?x.key:key,sc=k?sceneOf(k):null,gt0=performance.now();
  /* 3장 시범: 판마다 opts.pilot={words,calm} · 소리 점검 · 다 깬 뒤 확인은 장을 가리지 않으므로 끔 */
  x.pilot=kind==='review'||(s.mode==='check'&&!s.rec)?{}:pilotOf(k||run.ch);   /* 12-19 검수 Y6: 다시 시작 판도 그 말의 장 값(띠 글 · 이름이 보통 날과 같게) */
  /* 간지(5차): 단계 사이마다 멈춤 → 「시작」 → 시작 신호. 홈의 큰 단추로 막 들어온 첫 단계는 설명을 끈 사람에겐 간지 없이 신호만(이야기 토막은 셈에 안 넣음) */
  const hw=s.mod==='rally'&&!from&&!run.only&&howDue(k);if(hw){x.how=true;ST.howN=num(ST.howN)+1;save()}   /* 12-22 고르기 판 ▶(run.only)는 첫날 한 장 없이 */
  if(from){if(s.mode!==from)continue;from=null;await passBack();await cue()}
  else if(hw)plog(run,'gate',0,{gate:s.mode,skip:true,how:true});
  else if(run.only&&shown===0&&s.mod!=='cut'){await cue();plog(run,'gate',performance.now()-gt0,{gate:s.mode,skip:true,pick:true})}   /* 12-22 고르기 판 ▶ 누름이 곧 시작(간지 없이 시작 신호만 · 첫 판이면 따라 쳐 보기가 곧 안내) */
  else if(s.mode==='check'&&!s.rec&&shown===0||run.goOn||run.onb&&s.mod==='words'){run.goOn=false;plog(run,'gate',0,{gate:s.gate||s.mode,skip:true,direct:true})}   /* 검수2 🟡1 · 🟡2: 큰 단추로 막 들어온 어제 말 확인 · 갈림의 큰 단추 다음 · 첫 판 낱말 익히기 = 설명 카드 · 「시작!」 신호 없이 바로 소리 */
  else if(s.mod==='role')plog(run,'gate',0,{gate:s.mode,skip:true,role:true});   /* 12-19 역할 놀이(S9 검수 v2 · 12-20 모든 장): 판의 시작 카드가 곧 간지 · 「시작 ›」 하나로(간지 · 「준비 — 시작!」 신호 없음) */   /* 첫날 한 장이 곧 시작 단추(두 번 누르지 않게) */
  else if(s.mod==='cut'){if(x.gate&&!AUTO&&(!navigator.userActivation||navigator.userActivation.hasBeenActive))x.gate=false}   /* 이미 누른 적이 있으면(이야기 단추) 보라 ▶ 가림막 없이 바로 소리 · 8차: 새 말 소개 앞에는 간지 · 시작 신호 없음(이야기 · 점검 끝 한 장 다음 바로 · 소개 단추가 곧 시작) */
  /* 3장(flow): 앞 화면 큰 단추가 이미 이 단계 이름(「낱말 익히기」 · 「박에 맞춰 익히기」 · 「이어서 말하기」)이면 간지 없이 바로 시작 신호(이름을 신호 위에) — 두 번 누르지 않게 */
  else if(f3&&(s.mod==='words'||s.mod==='rally'&&i>0&&/^(cut|words)$/.test(list[i-1].mod)||kind==='voice'&&viaRes&&shown===0)){await cue(FLOW3[s.mode]);plog(run,'gate',performance.now()-gt0,{gate:s.gate||s.mode,skip:true})}
  else{if(shown>0||kind==='voice'||kind==='showv'||run.gate||helpOn()){if(await gatePage(s,run,prevLine,k,x)==='x'){plog(run,'gate',performance.now()-gt0,{gate:s.gate||s.mode,quit:true});return home()}if(x.gate&&!AUTO)x.gate=false}   /* 맨 처음: 「시작」을 눌렀으니 보라 ▶ 는 건너뜀(자동 넘김일 때만 ▶ 가 남음 — 소리 장치는 눌러야 깨어남) */
   await cue();plog(run,'gate',performance.now()-gt0,{gate:s.gate||s.mode})}
  shown++;
  const o=Object.assign({key:k,item:k?ITEMS[k]:null,sent:k?sent(k):null,mode:s.mode,prev:[],day:R.day()},x);
  const mt0=performance.now(),r=await runMod(s.mod,o,bar?{scene:sc?sc.name:'',i:kind==='voice'?bar.names.length-1:plays.indexOf(s),n:bar.names.length,names:bar.names}:{scene:sc?sc.name:run.ch?run.ch.name:'다시 들를 말',i:plays.indexOf(s),n:plays.length});
  {const st=s.mod==='answer'?s.rec||s.mode:s.mod,ex=r===null?{quit:true}:{};if(r&&r.words)ex.words=r.words;if(r&&r.pace)ex.sing=r.pace;if(r&&s.rec==='mix'){const w=(r.first||[]).filter(f=>f.kind==='word');if(w.length)ex.wq=w.map(f=>({w:f.w,ok:f.ok}))}plog(run,st,performance.now()-mt0,ex)}
  if(r===null)return home();
  record(run,s.rec||s.mode,r);
  prevLine=s.mode==='cut'?'새 말을 들어 봤어요':s.mod==='words'?(s.mode==='say'?(r.words&&r.words.say&&r.words.say.words?'두 문장을 소리 내 봤어요':'두 문장을 들어 봤어요'):'낱말 '+Math.min(3,(ITEMS[k]&&ITEMS[k].w||[]).length)+'개를 들어 봤어요'):s.mod==='rally'&&r.taps?'박에 맞춰 '+r.taps+'번 쳤어요':'';   /* 12-23 0번이면 글(✓) 없음 */
  run.taps+=r.taps||0;run.reps+=r.reps||0;d.taps=(d.taps||0)+(r.taps||0);d.reps=(d.reps||0)+(r.reps||0);
  {const c=(r.role&&r.role.chk)||(r.words&&r.words.say&&r.words.say.chk);if(c&&c.m){const K=run.chk||(run.chk={m:0,n:0,t:0,r:0,a:0});K.m+=c.m;K.n+=c.n;K.t+=c.t;K.r+=c.r||0;K.a+=c.a||0}}   /* 12-20 S9 말 알아듣기: 다 알아들은 문장 수 · 몇 번 만에 */
  if(s.mod==='words'&&r.words&&r.words.quiz&&r.words.quiz.length)run.didWords=true;   /* 결과의 「낱말 익히기 도움?」은 낱말 카드가 실제로 있던 판만(mode 가 words 여도 g_words 가 소리 못 받으면 「소리 내어 보기」만 함 — 그땐 quiz 가 빔) */
  if(s.mod==='rally'){run.tapsOf+=r.of||r.tapsOf||0;run.hit+=r.hit||0;run.sayAlong+=r.sayAlong||0}
  if(r.meWave&&r.meWave.length){run.meWave=r.meWave;run.meKind=r.meKind||(s.mod==='sing'?'voice':'tap')}
  if(s.mod==='sing'||s.mod==='role'){VOICE.keep(r.myRec,r.askRec);run.game=r;run.pass=r.final&&r.final.of?r.final.n*4>=r.final.of*3:typeof r.firstN==='number'?(r.firstN+(r.caught||0))*4>=(r.of||4)*3:r.ok!==false}
  if(s.mode==='check'&&!s.rec){const c=cnt(run.first.filter(f=>f.mode==='check'));d.chk=1;d.first=c;
   /* 12-19 검수 Y10: 이 점검에서 처음에 틀린 말(핵심 · 대답뜻 · 덩어리 모두) → 오늘 본무대 마디3 · 이어서 말하기 첫 마디에서 다시 물음(todayMiss) */
   d.ng=uniq(run.first.filter(f=>f.mode==='check'&&f.firstTry!==false&&!f.ok).map(f=>f.key));
   if(x.again&&ST.bases[x.again]){ST.bases[x.again].again={date:t,n:c.n,of:c.of};run.again=x.again}
   if(run.restart){d.left=c;run.rk=d.rk=restartKey()}
   const ch0=key&&chOf(key),nx=run.restart?'이제 '+FLOW3.practice:kind==='mix'?'이제 섞어 묻기':kind==='show'?'이제 장면 무대':run.redo?'이제 그 말 한 번 더':ch0&&ch0.ks[0]===key?'이제 새 장 · '+ch0.name:'이제 새 말';
   prevLine='지난 말 확인 '+c.n+'/'+c.of+' · '+nx;
   const ngL=kind==='quiet'&&d.ng.length&&d.ng.length<5&&run.restart&&c.n<c.of?'<small class="pNg">틀린 말은 듣고 뜻 맞히기 때 한 번 더 물어요</small>':'';   /* 12-23 약속은 정말 다시 묻는 판(쉬고 온 날 mainPlan 4마디)만 */
   /* 8차: 점검 끝 한 장(다음이 간지 없는 소개여도 점검 결과가 보이게) */
   if(!run.restart&&!run.only&&!ONLY&&(kind==='quiet'&&key||kind==='mix'&&run.ch||kind==='show'&&run.ch)){const ck=uniq(run.first.filter(f=>f.mode==='check'&&ITEMS[f.key]).map(f=>f.key));   /* 12-22 R15-2 · 검수2 🔴: 그날 첫 확인 판 뒤엔 다음 칸이 무엇이든 갈림 한 장 */
    if(await forkPage(run,c,key,ck)==='home'){d.enough=1;d.ckK=ck.slice(0,3);save();plog(run,'fork',0,{quit:true});return home()}run.goOn=!!list[i+1]&&list[i+1].mod!=='cut'}
   else await passShow('<span class="pIcon v">'+STATE.listen.icon+'</span>','지난 말 확인 <b>'+c.n+'/'+c.of+'</b>'+ngL,nx+' · 눌러서 계속',AUTO?300:0,'hold');if(list[i+1]&&list[i+1].mod!=='cut')prevLine=''}
  if(s.mode==='ear'&&r.ear&&sc)ST.bases[sc.id]=r.ear.skip?{date:t,skip:1}:{date:t,n:r.ear.n,of:r.ear.of,keys:r.ear.keys};
  for(const c of s.chips)if(!doneChips.includes(c))doneChips.push(c);
  save()}}
// 판 끝 → 결과(새 말 · 입 판 = result.js · 장면 무대 = 장 카드) → (입 판으로 가지 않으면) 장 끝 축하 · 레벨업 → 다음 칸 / 홈
async function finishRound(run){
 const {kind,key}=run,t=LIVE.today(),d=dayRec();
 if(kind==='quiet'&&!run.only){d.chk=1;if(run.restart)d.rq=1;else if(key)(d.q=d.q||{})[key]=1}
 if(kind==='show'){const c=cnt(run.first.filter(f=>f.mode==='show')),id=run.ch.id+'.show',o=ST.nodes[id];run.score=c;
  if(!o)ST.nodes[id]={d:t,n:c.n,of:c.of,v:0}}                                                      /* 점은 처음 한 번만 → 기록도 처음 것을 둠 */
 if(kind==='quiet'&&!run.restart&&!run.only&&key){if(has(key,t,'lt'))delete ST.fails[key];else if(!passed(key)){ST.fails[key]=failN(key)+1;if(failN(key)>=2)toAgain(key)}}   /* 못 넘음 · 잇달아 두 번이면 다음 칸이 열리고 다시 들를 말 맨 앞 */
 d.act=1;save();if(LIVE.backup)LIVE.backup.keep();   /* 12-23 저장 칸 지키기 요청 한 번(backup.js) */
 if((kind==='voice'||kind==='showv')&&typeof run.game.said==='string')commitSpeak(run,run.game.said);          // 게임이 이미 물어봤으면 그 답으로 먼저 기록
 {const wk=run.restart?run.rk:key,won=!wk?false:kind==='quiet'?!run.restart&&has(wk,t,'lt')&&!run.lt0.has(wk):false;
  if(won)await learned(run.redo?'놓쳤던 말, 이번엔 알아들었어요':run.only||!LIVE.firstDay(wk)?'글 없이 알아들었어요':WON[ORDER.filter(passed).length%WON.length],sent(wk),wk)}   /* wk: 역할 놀이가 켜진 장은 덩어리 사이에서만 줄 바꿈 */
 /* 3장 시범 한 번 묻기(§C-2): 시범이 켜진 장의 결과에서만 · 종류마다 처음 3번 */
 {const pl=pilotOf(key?chOf(key):run.ch),q=kind==='quiet'&&!run.restart&&pl.words&&run.didWords?'words':kind==='voice'&&!run.restart&&pl.calm?'pace':null;
  if(q&&R.day()>7){const v=PLOG.get();if((v.askN[q]||0)<3){   /* 12-19 검수 G7: 처음 사흘 안에서만 */v.askN[q]=(v.askN[q]||0)+1;PLOG.put(v);run.pq=q}}}
 const rt0=performance.now();let out={};
 if(kind==='show'||kind==='showv')out=await chapterCard(run);
 else{const card=makeCard(run);$('rBody').innerHTML='';$('rBtns').innerHTML='';show('result');
  try{out=await MODS.result.run(card,summary(run))||{}}catch(e){console.error('[result]',e)}
  card.commit(out.how||out.said)}
 plog(run,'result',performance.now()-rt0,{next:out.next||null});
 if(kind==='voice'){if(run.restart)d.rv=1;else if(key)(d.v=d.v||{})[key]=1;save()}
 if(kind==='showv'&&ST.nodes[run.ch.id+'.show']){ST.nodes[run.ch.id+'.show'].v=1;save()}
 const vk=run.restart?run.rk:key;
 if(out.next==='voice'&&kind==='quiet'&&vk){NAMED=true;return runRound('voice',vk,false,null,null,run.restart)}   /* NAMED = 결과의 「이어서 말하기」를 눌러 옴(3장 flow: 간지 없이 바로) */
 if(out.next==='showv'&&kind==='show')return runRound('showv',null,false,null,run.ch);
 if(out.next==='pmain'&&key){PICK1='main';return runRound('quiet',key)}
 if(out.next==='again'&&kind==='quiet'&&key)return runRound('quiet',key);
 if(out.next==='home'&&run.kind==='quiet'&&!run.only&&!run.restart&&key&&!passed(key)){d.stop=d.enough=1;save()}   /* 12-23 검수: 놓친 뒤 「오늘은 여기까지」도 끝난 날 꼴로(내일 볼 말 · 다시 하기는 작은 단추) */
 if(out.next==='home'&&restNow(run)){d.rest=newToday();save()}                                  /* 권하는 쉼을 고른 날: 홈 카드 위에 한 줄 */
 const bk=await milestone();
 if(bk&&bk.vol){home();pickOpen(bk.vol);return}   /* 「시편도 있어요」 → 골라서 하기 시편 탭 */
 if(bk){homeStop();bookView(bk);show('book');return}
 if(out.next==='more')return goNode(nextNode());
 if(!ONLY&&!run.only&&!LIVE.seen('remind')&&!/^(voice|showv|again|more)$/.test(out.next||'')&&ORDER.some(passed))await remindPage([run.key,run.rk].find(k=>k&&passed(k))||ORDER.filter(passed).pop(),false);   /* 12-22 R6 내일 약속: 처음 말을 넘긴 판 뒤 한 번 · 레벨 화면 다음 · 홈 바로 앞 */
 return home()}
// 섞어 묻기 · 다 깬 뒤 확인 끝: 결과 카드 없이 간지 한 장 「아직 기억하는 말 n/3」 → 다음 칸(섞어 묻기) / 홈
async function endMix(run){
 const t=LIVE.today(),c=cnt(run.first.filter(f=>f.mode===(run.kind==='mix'?'mix':'check'))),d=dayRec();
 if(run.kind==='mix'&&!ST.nodes[run.ch.id+'.mix'])ST.nodes[run.ch.id+'.mix']={d:t,n:c.n,of:c.of};
 if(run.kind==='review'||run.kind==='mix'&&ch0IsPs(run.ch))d.chk=1;   /* 시편 섞어 묻기 = 그날 지난 말 확인 */
 d.act=1;save();
 const go=run.kind==='mix'&&nextNode();
 await passShow('<span class="pIcon v">'+STATE.listen.icon+'</span>','아직 기억하는 말 <b>'+c.n+'/'+c.of+'</b>'+(run.wq&&run.wq.length?' · 낱말 <b>'+run.wq.filter(f=>f.ok).length+'/'+run.wq.length+'</b>':''),go?'눌러서 계속 · '+nodeNext(go)[0]+' '+fmtS(nodeNext(go)[1]):'눌러서 홈으로',AUTO?300:0,'hold');
 return go?goNode(go):home()}
// 칸 하나 시작: 새 말 = 조용한 판 · 섞어 묻기 · 장면 무대 / 다 깼으면 다시 들를 말(있을 때)
function goNode(nd){
 if(restartDue())return runRound('quiet',null,false,null,null,true);
 if(!nd)return reviewKeys().length?runRound('review',null):home();
 if(nd.t==='new')return runRound('quiet',nd.k);
 return runRound(nd.t,null,false,null,nd.c)}
const reviewKeys=()=>{const t=LIVE.today();return ORDER.filter(k=>ST.s[k]&&!R.deep(k)&&!has(k,t,'ca'))};
LIVE.go=()=>{const p=plan();ctx();homeStop();
 if(ONLY)return runOnly();
 if(onb()){LIVE.seen('onb',true);ONBF=false;ONBRUN=true}   /* 12-22 R3: 첫날 꼴 「▶ 들어 보기」 = 이야기 없이 바로 첫 소리 */
 return goNode(p.node)};

// 이어폰 박 맞추기(가10): 같은 폴더의 feel.html(라이브 무대 꼴의 손맛 조절기 · 저장 이름과 꼴은 lab/feel_lab.html 과 같음)로 감 · 돌아오기 = feel.html?back=<지금 주소>
//  돌아오면 페이지를 새로 읽으며 값을 다시 읽음(뒤로 가기로 돌아와도 pageshow 에서 다시 읽음) · 판 도중에 가면 그 판은 버림
let RUN=null,NAMED=false,DAYBAR=null;
/* 12-22 첫 시작 흐름(onboard impl R1): 첫날 꼴 = 기록이 하나도 없고 「▶ 들어 보기」를 아직 안 누른 사람 · ?onb=1 강제(이 페이지에서 누르기 전까지 · 기록은 안 바꿈) · ?onb=0 · ?home=1 · ?only= 끔 */
let ONBF=Q.get('onb')==='1',ONBRUN=false;
const onb=()=>!ONLY&&Q.get('home')==null&&!Q.get('rk')&&Q.get('onb')!=='0'&&(ONBF||(!LIVE.seen('onb')&&!Object.keys(ST.days).length&&!Object.keys(ST.s).length));
LIVE.onb=()=>onb();
const BACK=KEY+'.back';
LIVE.openFeel=()=>{LEAVING=true;homeStop();
 try{if(CUR&&RUN&&!ONLY&&CUR.name!=='cut')sessionStorage.setItem(BACK,JSON.stringify({d:LIVE.today(),kind:RUN.kind,key:RUN.key,mode:CUR.mode,ch:RUN.ch?RUN.ch.id:null,rs:!!RUN.restart}));else sessionStorage.removeItem(BACK)}catch(e){}
 if(CUR)CUR.abort();location.href='feel.html?back='+encodeURIComponent(location.pathname+location.search)};

// 혼자 돌려 보기(?only=) — 기록하지 않음.  &key=<문장 열쇠> 로 문장을 고를 수 있음
const ONLY=Q.get('only');
async function runOnly(){
 const qk=Q.get('key'),key=qk&&ITEMS[qk]?qk:plan().key||ORDER[0],mode=Q.get('mode')||{rally:'practice',answer:'main',sing:'voice',role:'voice',cut:'cut',words:'words'}[ONLY]||'';let r;
 const om=ONLY==='role'||ONLY==='sing'&&pilotOf(key).role?'role':ONLY;   /* 12-19: 역할 놀이가 켜진 장(12-20 모든 장)은 ?only=sing 도 g_role */
 if(ONLY==='result'){const run=newRun(mode==='voice'?'voice':'quiet',key);run.keys=[key];run.first=[{key,kind:'listen',ok:true,firstTry:true,q:'core',mode:'main'}];run.taps=12;run.reps=3;
  const card=makeCard(run);card.commit=()=>summary(run);$('rBody').innerHTML='';show('result');r=await MODS.result.run(card,summary(run))}
 else{const sc=sceneOf(key),C=k=>({q:'core',key:k});
  const x=ONLY==='sing'||ONLY==='role'?singPlan(key,false):ONLY!=='answer'?{}:mode==='ear'?{plan:sc.ks.slice(0,3).map(C)}
   :mode==='check'?(checkPlan()||{plan:[C(key),{q:'amean',key},{q:'chunk',key,part:'p'}]}):{plan:mainPlan(key,!!Q.get('restart')&&learnedBefore().length>0)};
  if(x.plan&&!x.prev)x.prev=uniq(x.plan.map(p=>p.key));
  r=await runMod(om,Object.assign({key,item:ITEMS[key],sent:sent(key),mode,prev:[],day:R.day(),pilot:pilotOf(key)},x),{scene:(ITEMS[Q.get('rk')]?sceneOf(Q.get('rk')):sc).name,i:0,n:1})}
 LIVE.last=r;console.log('[only='+ONLY+']',JSON.stringify(r));home()}

// ── 이야기 · 장 카드 · 장 끝 축하 · 레벨업 · 내 책 · 지도(12-18 · STAGE_RULES §4-4 · §5 · §9) ─────────────
//  소리는 지금 있는 원어민 소리만(새 소리 · 그림 없음). 재생 속도는 안 바꿈. 화면이 바뀌면 show() 가 멈춤
const PL={h:[],tok:0,raf:0};
function plStop(){PL.tok++;for(const h of PL.h)h.stop();PL.h=[];cancelAnimationFrame(PL.raf);for(const e of document.querySelectorAll('.plOn'))e.classList.remove('plOn')}
async function plPlay(parts){const c=ctx();LAT.fix();plStop();const tok=PL.tok;let bufs;
 try{bufs=await Promise.all(parts.map(p=>load(p.id)))}catch(e){return false}
 if(tok!==PL.tok)return false;let when=c.currentTime+.05;const seg=[];
 parts.forEach((p,i)=>{const b=bufs[i],sp=vspan(b),h=playBuf(b,{when});PL.h.push(h);seg.push({el:p.el,t0:h.when,t1:h.when+sp.lead+sp.len+.1});when=h.when+sp.lead+sp.len+(p.gap==null?.45:p.gap)});
 return new Promise(res=>{const tick=()=>{if(tok!==PL.tok)return res(false);const now=c.currentTime-LAT.out;let live=false;
  for(const g of seg){if(g.el)g.el.classList.toggle('plOn',now>=g.t0&&now<g.t1);if(now<g.t1)live=true}
  if(live)PL.raf=requestAnimationFrame(tick);else{PL.h=[];res(true)}};tick()})}
const whoOf=k=>{const x=sent(k),w=(LIVE.STORY.who||{})[k];return w||(x&&x.role&&x.role!=='상대'?x.role:'상대')};
/* 12-20 역할 놀이 검수 🟡2: 하루 전체 이름표 한 곳(소개 · 박 익히기 · 결과 · 홈 · 낱말). 덧자료 역할 칸(youRole · youAct · meAct) 기준 · 칸이 없으면 null(부르는 쪽이 원래 글을 씀)
   kind 'pa'  : 물어요 → 「다나카가 묻는 말」 · 그 밖 → 「다나카의 말」
        'paS' : 물어요 → 「묻는 말」 · 그 밖 → 「다나카의 말」(뒤에 이름이 따로 붙는 자리)
        'me'  : 대답해요 → 「내 대답」 · 물어봐요 → 「내가 묻는 말」 · 그 밖 → 「내 말」
        'meW' : 대답해요 → 「내가 할 대답」 · 물어봐요 → 「내가 물어볼 말」 · 그 밖 → 「내가 할 말」 */
LIVE.tag=(k,kind)=>{const x=EX[k]||{};
 if(x.meAct==='이어 읽어요')return kind==='pa'?iGa(x.youRole||whoOf(k))+' 읽는 줄':kind==='paS'?(x.youRole||whoOf(k))+' 줄':kind==='meW'?'내가 읽을 뒷 줄':'내 뒷 줄';   /* 12-22 시편(번갈아 읽기) */
 if(kind==='pa'||kind==='paS'){const v=x.youAct,w=x.youRole||whoOf(k);if(!v)return null;return v==='물어요'?(kind==='pa'?iGa(w)+' 묻는 말':'묻는 말'):w+'의 말'}
 const v=x.meAct;if(!v)return null;return kind==='meW'?(v==='대답해요'?'내가 할 대답':v==='물어봐요'?'내가 물어볼 말':'내가 할 말'):(v==='대답해요'?'내 대답':v==='물어봐요'?'내가 묻는 말':'내 말')};
LIVE.roleName=k=>(EX[k]||{}).youRole||whoOf(k);   /* 상대 이름(역할 칸 → 이야기 글 → 장 자료) */
LIVE.prevOf=k=>{const p=(EX[k]||{}).prev;return p&&ITEMS[p]?p:null};   /* 앞 곡에 기대는 문장(07-13 → 07-12 · 08-02 → 08-01) */
// 눌러서 넘기는 쪽 화면 한 벌(이야기 토막 · AUTO 면 0.3초) → 'go' | 'x'
function pageFlow(pages,head,last,onShow,noSkip){
 return new Promise(res=>{let i=0,tm=0,t0=0;const end=v=>{clearTimeout(tm);$('stGo').onclick=$('stX').onclick=$('stBody').onclick=$('stSkip').onclick=null;removeEventListener('keydown',key);res(v)};
  const next=()=>{if(performance.now()-t0<400&&!AUTO)return;if(++i>=pages.length)return end('go');paint()};
  const key=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();next()}};
  const paint=()=>{t0=performance.now();const pg=pages[i];$('stHead').textContent=head(pg);
   $('stDots').innerHTML=pages.length>1?pages.map((_,j)=>'<i class="'+(j===i?'on':j<i?'f':'')+'"></i>').join(''):'';
   $('stBody').innerHTML=pg.html;$('stGo').innerHTML=i<pages.length-1?'다음 ›':last;$('stSkip').hidden=!!noSkip||i>=pages.length-1;if(onShow)onShow(pg);   /* 12-19 검수 Y11: 마지막 쪽 앞까지 작은 「바로 배우기 ›」(이야기는 그대로 · 건너뛸 수 있게) */
   if(AUTO){clearTimeout(tm);tm=setTimeout(next,300)}};
  $('stGo').onclick=next;$('stBody').onclick=next;$('stX').onclick=()=>end('x');$('stSkip').onclick=e=>{e.stopPropagation();if(performance.now()-t0>400||AUTO)end('skip')};addEventListener('keydown',key);
  show('story');paint()})}
// 스테이지 앞 이야기 한 토막(§9-1 · 소개보다 먼저 · 간지 앞). 그 장 첫 스테이지면 장 첫머리 토막이 먼저(처음 한 번)
async function storyPages(key,run){
 const c=chOf(key),S=LIVE.STORY,cs=(S.ch||{})[c.sid]||{},X=(EX[key]||{}).intro||{},pages=[],opened=!!ST.book.open[c.id];
 const chHead='<div class="stCh"><small>'+c.lab+'</small><b>'+esc(c.name)+'</b></div>';
 /* 8차: 장 첫머리 첫 쪽에 상대(점원 등) 목소리 한 마디 — 글만 있는 첫머리가 길게 느껴지지 않게(누르면 듣기 · 이미 누른 적이 있으면 저절로 한 번) */
 const k0=c.ks[0],v0=sent(k0),vBtn='<button type="button" class="stVoice'+(pilotOf(c).flow?' v3':'')+'" data-a="'+esc(v0.pa.audio)+'">'+SPK+'<span>'+esc(whoOf(k0))+' 목소리 듣기</span></button>';
 const fresh1=!opened&&!c.ks.some(R.learned);   /* 12-22 R3: 처음 들어가는 장 = 한 쪽(장 머리 + 장면 두 줄 + 상대 목소리 · png N2) · 5쪽 첫머리는 그 장 첫 판 뒤 홈 「이야기 이어 읽기」 */
 if(fresh1){const sc2=String((S.before||{})[key]||X.scene||(cs.open||[])[0]||'').split(/(?<=[.?!。])\s+/).slice(0,2).join(' ');
  pages.push({open:true,voice:true,one:true,html:chHead+(sc2?'<p class="stTx stOne">'+esc(sc2)+'</p>':'')+vBtn});ST.storyDue=c.id;save()}
 const bf=(S.before||{})[key]||X.scene||'';
 if(bf&&!fresh1)pages.push({html:'<p class="stTx">'+esc(bf)+'</p><p class="stHint">무슨 말인지는 다음 화면에서 들어 봐요</p>'});
 if(!pages.length)return 'go';
 run.story=!!bf||fresh1;
 /* 12-19 재검수 N2: 홈을 거치지 않고 바로 들어온 첫 판(run.gate)은 약속 시간을 이야기 첫 쪽 맨 위에 한 줄(홈 큰 단추와 같은 셈) */
 if(run.gate){const st=nodeSteps({t:'new',k:key}),tot=Math.round(st.reduce((a,x)=>a+x[1],0)/30)*30;pages[0]=Object.assign({},pages[0],{html:'<p class="stDay">오늘 약 '+fmtS(tot)+' · '+st.map((x,i)=>'<span><i>'+(i+1)+'</i>'+esc(x[0])+'</span>').join(' ')+'</p>'+pages[0].html})}
 const r=await pageFlow(pages,pg=>pg.one?'새 장':c.lab+' · '+c.name+(pg.open?' · 첫머리':' · '+pgNo(key)+'쪽'),'새 말 듣기 ›',pg=>{const b=$('stBody').querySelector('.stVoice');if(!b)return;
  const go=()=>plPlay([{id:b.dataset.a,el:b}]);b.onclick=e=>{e.stopPropagation();go()};if(pg.voice&&navigator.userActivation&&navigator.userActivation.hasBeenActive)go()});
 if(r==='skip'){run.story=false;if(!opened){ST.book.open[c.id]=1;save()}return 'go'}   /* 건너뜀: 첫머리는 다시 안 띄움(내 책에서 읽음) · 소개는 장면 한 줄을 보임 */
 if(r==='go'&&!opened&&pages.some(p=>p.open&&!p.one)){ST.book.open[c.id]=1;save()}
 return r}
// 장면 무대 결과(조용한 쪽 · 입 쪽): 이 장의 주고받기를 차례로 + 도장 「통과」|「다시 붙잡았다」
async function chapterCard(run){
 const c=run.ch,quiet=run.kind==='show',g=run.game||{},card=makeCard(run),body=$('rBody'),btns=$('rBtns');
 body.innerHTML='';btns.innerHTML='';body.className='rx';show('result');$('rWhere').textContent=c.lab+' · '+c.name;$('rCount').textContent='장면 무대';
 if(!quiet&&!run.done){const asked=typeof g.said==='string'?g.said:null;let ans=asked||(g.asr?null:'yes');   /* result.js 와 같은 물음 규칙 */
  if(!g.asr&&!asked&&!g.asked){body.innerHTML='<div class="chAsk"><h2>이 말들을 소리 내어 했나요?</h2><p>스스로 확인해요. 어느 쪽이든 괜찮아요.</p></div>';btns.className='rBtns rxAsk';
   ans=await card.buttons([{id:'yes',label:'네, 안 듣고 말했어요'},{id:'echo',label:'따라서 말했어요'},{id:'silent',label:'이번엔 속으로만'}])}
  commitSpeak(run,ans==='yes'?true:ans||undefined)}
 const sc=run.score||{n:0,of:0},ok=quiet?sc.of>0&&sc.n*4>=sc.of*3:run.pass,nx=!!nextNode();
 const seal=quiet?(ok?'통과':'다 들음'):(ok?'통했다':g.caught?'다시 붙잡았다':'다 해 봄');
 const rows=c.ks.map(k=>{const x=sent(k);return '<button type="button" class="chRow'+(passed(k)?'':' dim')+'" data-k="'+esc(k)+'"><span class="chPa"><i>'+esc(whoOf(k))+'</i><b class="jp" lang="ja">'+esc(x.pa.jp)+'</b></span><span class="chMe"><i>나</i><b class="jp" lang="ja">'+esc(x.me.jp)+'</b></span><small>'+esc(x.pa.ko)+' → '+esc(x.me.ko)+'</small></button>'}).join('');
 const line=quiet?(sc.n?'첫 번에 '+sc.n+'/'+sc.of+' · ':'')+'눌러서 다시 듣기':'소리 낸 말 모두 '+ORDER.filter(R.spoken).length+' · 눌러서 다시 듣기';
 body.innerHTML='<div class="chCard card"><div class="chTop"><div><small>장면 무대 · '+(quiet?'듣기':'주고받기')+'</small><b>'+esc(c.name)+'</b></div><span class="chSeal'+(ok?'':' soft')+'">'+seal+'</span></div><div class="chRows">'+rows+'</div><div class="chLine">'+esc(line)+'</div></div>';
 body.onclick=e=>{const r=e.target.closest('.chRow');if(!r)return;const x=sent(r.dataset.k);plPlay([{id:x.pa.audio,el:r.querySelector('.chPa')},{id:x.me.audio,el:r.querySelector('.chMe')}])};
 setTimeout(()=>{const e=body.querySelector('.chSeal');if(e){e.classList.add('hit');sfx('stamp')}},350);
 const ni=nodeNext(nextNode()),more=lab=>nx?{id:'more',label:lab,sub:ni[0]+' · '+fmtS(ni[1])}:{id:'home',label:'홈으로'};
 const list=quiet?[{id:'showv',label:'이어서 주고받기',sub:pilotOf(c).calm?'1분 30초':'1분',main:true},more('다음 스테이지')]:portionDone()?[{id:'home',label:'오늘은 여기까지',main:true},more('다음 스테이지')]:[Object.assign(more('다음 스테이지'),{main:true}),{id:'home',label:'오늘은 여기까지'}];   /* 12-19 검수 Y7 */
 btns.className='rBtns rxCol';const next=await card.buttons(list.filter((x,i)=>list.findIndex(y=>y.id===x.id)===i));body.onclick=null;plStop();
 return {next}}
// 결과 뒤 한 화면: 장 끝 축하(장면 무대를 처음 한 장) · 레벨업(§4-4 · 한 번에 여러 단계를 넘어도 한 번) — 겹치면 한 화면
async function milestone(){
 const lv=R.level();if(lv<=1&&lv>num(ST.lvSeen)){ST.lvSeen=lv;ST.lvSnap=rankSnap();save()}const up=lv>num(ST.lvSeen),c=CH.find(x=>ST.nodes[x.id+'.show']&&!ST.book.end[x.id]);
 if(!up&&!c)return;
 const S=LIVE.STORY,cs=c?(S.ch||{})[c.sid]||{}:null,nc0=c?CH[CH.indexOf(c)+1]:null,sp=nc0&&!SEP[c.vol]&&SEP[nc0.vol]?nc0.vol:0,nc=sp||nc0&&SEP[c.vol]&&nc0.vol!==c.vol?null:nc0,P=xp();let h='';   /* sp: 권 끝 다음이 특별 권이면 자동 안내 대신 고르는 단추 */
 const full=c&&c.ks.every(passed),pg=c?c.ks.filter(passed).length:0;   /* 8차: 「완성」은 모든 쪽을 넘었을 때만 */
 if(c)h+='<div class="lvCh"><small>'+c.lab+' 끝 · 내 책 '+c.lab+' '+(full?'완성':pg+'/'+c.ks.length+'쪽')+'</small><b>'+esc(c.name)+'</b>'+(cs.close?'<p>'+esc(cs.close)+'</p>':'')+'<button type="button" class="lvBk">내 책 펼치기 ›</button>'
  +'<div class="lvNext">'+(nc?'<i>새 장 열림</i><b>'+nc.lab+' · '+esc(nc.name)+'</b>'+(cs.next?'<span>'+esc(cs.next)+'</span>':''):sp?'<b>'+vB(c.vol)+'을 마쳤어요</b><button type="button" class="lvSp">'+esc(vB(sp)+' · '+vS(sp))+'도 있어요 · 원하면 해 보기 ›</button>':c.vol===5?(nextNode()?'<b>이 책의 마지막 장까지 왔어요</b>':'<b>사내 업무 일본어를 다 마쳤어요 · '+CH.filter(x=>x.vol===5).flatMap(x=>x.ks).length+'문장</b>'):'<b>모든 장을 다 만났어요</b>')+'</div></div>';
 if(up){const snap=ST.lvSnap||{},got=ORDER.filter(k=>rankK(k)>(num(snap[k]))),mx=c?2:4,TAG=k=>['','알아들음',saidName(k),'내 말'][rankK(k)];
  const cc=(got.length?chOf(got[got.length-1]):null)||c||CH[0],cn=cc.ks.filter(passed).length,from=num(ST.lvSeen);
  const un=from<2&&lv>=2?'「내 책」이 열렸어요 · 홈에서 볼 수 있어요':from<4&&lv>=4?'내 책에 「이렇게도 말해요」가 붙어요':'';
  h+='<div class="lvUp"><div class="lvBig"><small>'+(Math.max(1,from)<lv?'레벨 '+from+' →':'')+'</small><b data-to="'+lv+'">'+Math.max(1,from)+'</b><span>레벨</span></div><div class="lvTop"><i><u data-w="'+Math.round(lvBar(P)*100)+'"></u></i><small>'+(lv<LV.length?'다음까지 '+(LV[lv]-P)+'점':'')+'</small></div>'   /* 8차: 숫자 크게 · 막대 차오름 · 위로 올라옴 */
   +(got.length?'<div class="lvHd">이번에 늘어난 말</div>'+got.slice(-mx).reverse().map(k=>{const x=sent(k);return '<button type="button" class="lvW" data-a="'+esc(x.me.audio)+'"><span><b class="jp" lang="ja">'+esc(x.me.jp)+'</b><small>'+esc(x.me.ko)+'</small></span><em>'+TAG(k)+'</em><i class="pl">'+SPK+'</i></button>'}).join('')+(got.length>mx?'<div class="lvMore">+'+(got.length-mx)+'</div>':''):'')
   +(cn?'<div class="lvCan">'+esc(cc.vol===5?'「'+cc.name+'」에서':atPlace(cc.full||cc.name))+' '+cn+'마디를 알아들을 수 있어요</div>':'')+(un?'<div class="lvUn">'+esc(un)+'</div>':'')+'</div>'}
 $('lvBody').innerHTML=h;$('lvBody').onclick=e=>{const b=e.target.closest('.lvW');if(b)plPlay([{id:b.dataset.a,el:b}])};
 show('lv');sfx('stamp');
 /* 8차: 막대가 끝까지 차오름 → 숫자가 새 레벨로 튀어 오름 → 막대는 새 레벨의 자리로 */
 {const u=$('lvBody').querySelector('.lvTop u'),n=$('lvBody').querySelector('.lvBig b');
  if(u&&n){requestAnimationFrame(()=>requestAnimationFrame(()=>{u.style.width='100%'}));
   setTimeout(()=>{n.textContent=n.dataset.to;n.classList.add('pop');u.style.transition='none';u.style.width='0';void u.offsetWidth;u.style.transition='';u.style.transitionDelay='0s';u.style.width=u.dataset.w+'%'},AUTO?200:1100)}}
 const go=await new Promise(r=>{const t0=performance.now();$('lvGo').onclick=()=>{if(AUTO||performance.now()-t0>400){$('lvGo').onclick=null;r('go')}};if(AUTO)setTimeout(()=>$('lvGo').onclick&&$('lvGo').onclick(),1500);
  const bk=$('lvBody').querySelector('.lvBk');if(bk)bk.onclick=e=>{e.stopPropagation();if(performance.now()-t0>400){$('lvGo').onclick=null;r('book')}};
  const sb=$('lvBody').querySelector('.lvSp');if(sb)sb.onclick=e=>{e.stopPropagation();if(performance.now()-t0>400){$('lvGo').onclick=null;r('sp')}}});
 if(up){ST.lvSeen=lv;ST.lvSnap=rankSnap()}if(c)ST.book.end[c.id]=1;save();plStop();
 return go==='book'&&c?c.id:go==='sp'?{vol:sp}:null}   /* 「내 책 펼치기」 → 그 장 */
/* 내 목소리 보관(12-18 사용자 결정): 판에서 담은 내 목소리(g_sing 의 myRec · askRec)를 표현마다 가장 최근 것 하나만(대답 '열쇠|me' · 묻는 말 '열쇠|ask')
   이 폰의 IndexedDB 'dkbeat.lab.live.voice' 에 둠. 16kHz 16비트 한 줄로 줄임(속도 · 높이는 그대로). 밖으로 보내는 길 없음. 못 열면(사생활 모드 등) 없는 셈으로 조용히 · ?reset=1 이 지움 */
const VOICE={has:new Set(),db:null,
 open(){return this.db||(this.db=new Promise(res=>{try{const q=indexedDB.open(KEY+'.voice',1);q.onupgradeneeded=()=>q.result.createObjectStore('v');q.onsuccess=()=>res(q.result);q.onerror=q.onblocked=()=>res(null)}catch(e){res(null)}}))},
 async tx(mode,fn){const db=await this.open();if(!db)return null;
  return new Promise(res=>{try{const t=db.transaction('v',mode),r=fn(t.objectStore('v'));t.oncomplete=()=>res(r.result===undefined?null:r.result);t.onerror=t.onabort=()=>res(null)}catch(e){res(null)}})},
 async init(){const ks=await this.tx('readonly',s=>s.getAllKeys());if(ks)for(const k of ks)this.has.add(k)},
 async pack(b){const SR=16000,n=Math.max(1,Math.ceil(b.duration*SR)),o=new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,n,SR),src=o.createBufferSource();
  src.buffer=b;src.connect(o.destination);src.start(0);const d=(await o.startRendering()).getChannelData(0),pcm=new Int16Array(d.length);
  for(let i=0;i<d.length;i++)pcm[i]=Math.max(-1,Math.min(1,d[i]))*32767;return {sr:SR,pcm,d:LIVE.today()}},
 async keep(me,ask){const last=new Map();for(const [r,a] of [['me',me],['ask',ask]])for(const m of a||[])if(m&&m.key&&m.buf)last.set(m.key+'|'+r,m.buf);   /* 같은 말이 여러 마디면 뒤 마디 */
  for(const [id,b] of last){try{const v=await this.pack(b);if(await this.tx('readwrite',s=>s.put(v,id)))this.has.add(id)}catch(e){}}},   /* 상자에 넣기 전에 다 줄여 둠(기다리는 사이 거래가 닫히지 않게) */
 async buf(id){const v=await this.tx('readonly',s=>s.get(id));if(!v||!v.pcm)return null;const b=ctx().createBuffer(1,v.pcm.length,v.sr),d=b.getChannelData(0);
  for(let i=0;i<d.length;i++)d[i]=v.pcm[i]/32768;return b}};
LIVE.voice=VOICE;
// 내 책(§9-3): 장 목록 → 장(첫머리 · 쪽 · 이어 읽기). 쪽 = 통과한 말(두 번 못 넘어 지나간 말은 흐린 쪽)
const chOpen=c=>!!ST.book.open[c.id]||c.ks.some(R.learned);
/* 남겨 둔 내 목소리가 있으면 그 말 아래 작은 두 단추: 원어민 ▶ · 내 목소리 ▶ */
const PLAY='<svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path fill="currentColor" d="M7 4.5v15l13-7.5z"/></svg>';
const vRow=(k,r,a)=>VOICE.has.has(k+'|'+r)?'<span class="pgVc"><button type="button" class="pgN" data-a="'+esc(a)+'">원어민 '+PLAY+'</button><button type="button" class="pgMy" data-v="'+esc(k+'|'+r)+'">내 목소리 '+PLAY+'</button></span>':'';
function pageHtml(k,lv){const x=sent(k),S=LIVE.STORY,X=(EX[k]||{}).intro||{},ok=passed(k);
 const bf=(S.before||{})[k]||X.scene||'',af=ok?(S.after||{})[k]||'':'';
 const seals=[fdays(k,'lt').length?'알아들음':'',R.spoken(k)?saidName(k):'',R.deep(k)?'내 말':''].filter(Boolean);
 const also=lv>=4&&ok?((EX[k]||{}).also||[]).filter(a=>a&&a.jp&&a.ko).slice(0,2):[];
 return '<article class="bkPg'+(ok?'':' dim')+(ST.book.read[k]?' read':'')+'" data-k="'+esc(k)+'"><div class="pgTop"><small>'+pgNo(k)+'쪽</small><span class="pgSeal">'+seals.map(t=>'<i'+(t==='내 말'?' class="deep"':'')+'>'+t+'</i>').join('')+'</span><button type="button" class="pgPlay" aria-label="이 쪽 대사 듣기">'+SPK+'</button></div>'
  +(bf?'<p class="pgBf">'+esc(bf)+'</p>':'')
  +'<div class="pgDl pa"><i>'+esc(whoOf(k))+'</i><div><b class="jp" lang="ja">'+esc(x.pa.jp)+'</b><small>'+esc(x.pa.sound)+' · '+esc(x.pa.ko)+'</small>'+vRow(k,'ask',x.pa.audio)+'</div></div>'
  +'<div class="pgDl me"><i>나</i><div><b class="jp" lang="ja">'+esc(x.me.jp)+'</b><small>'+esc(x.me.sound)+' · '+esc(x.me.ko)+'</small>'+vRow(k,'me',x.me.audio)+'</div></div>'
  +(af?'<p class="pgAf">'+esc(af)+'</p>':'')+(ok?'':'<p class="pgDim">아직 못 넘은 말 · 넘으면 또렷해져요</p>')
  +(ok&&X.use?'<p class="pgUse"><i>쓰임</i> '+esc(X.use)+'</p>':'')
  +(also.length?'<div class="pgAlso"><i>이렇게도 말해요</i>'+also.map(a=>'<span><b class="jp" lang="ja">'+esc(a.jp)+'</b> '+esc(a.ko)+'</span>').join('')+'</div>':'')+'</article>'}
let BK=null;
function bookView(cid){
 const lv=R.level(),body=$('bkBody');BK=cid||null;$('bkLv').textContent='레벨 '+lv;plStop();
 if(!cid){const bz=curVol()===5||ORDER.some(k=>kindOf(k)===5&&R.learned(k)),cl=CH.filter(c=>bz||c.vol!==5),of=cl.flatMap(c=>c.ks),n=of.filter(passed).length,e=cl.filter(c=>ST.nodes[c.id+'.show']).length;   /* 12-23 사내 업무 책등은 그 책을 고른 사람에게만 */$('bkT').textContent='내 책';
  body.innerHTML='<div class="bkSum">모은 쪽 <b>'+n+'/'+of.length+'</b> · 이어 읽기 <b>'+e+'/'+cl.length+'</b></div>'+cl.map(c=>{const op=chOpen(c),m=c.ks.filter(passed).length,end=!!ST.nodes[c.id+'.show'];
   return '<button type="button" class="bkSp'+(op?'':' lock')+'" data-c="'+c.id+'"'+(op?'':' disabled')+'><small>'+c.lab+'</small><b>'+esc(c.name)+'</b><em>'+(op?m+'/'+c.ks.length+'쪽'+(end&&m===c.ks.length?' · 완성':''):'아직')+'</em><i style="--p:'+Math.round(m/c.ks.length*100)+'%"></i></button>'}).join('')}
 else{const c=CH.find(x=>x.id===cid),cs=(LIVE.STORY.ch||{})[c.sid]||{},ks=c.ks.filter(k=>passed(k)||failN(k)>=2),end=!!ST.nodes[c.id+'.show'];$('bkT').textContent=c.lab+' · '+c.name;
  body.innerHTML=(ST.book.open[c.id]&&cs.open&&cs.open.length?'<article class="bkPg head"><div class="pgTop"><small>'+c.lab+' 첫머리</small></div>'+cs.open.map(t=>'<p class="pgBf">'+esc(t)+'</p>').join('')+'</article>':'')
   +ks.map(k=>pageHtml(k,lv)).join('')+(ks.some(k=>VOICE.has.has(k+'|me')||VOICE.has.has(k+'|ask'))?'<p class="bkPriv">내 목소리는 이 폰 안에만 있어요 · 말마다 가장 최근 것 하나만 남아요</p>':'')+(ks.length?'':'<p class="bkNone">아직 쪽이 없어요. 스테이지를 넘으면 한 쪽씩 생겨요.</p>')
   +(end?'<article class="bkPg end"><div class="pgTop"><small>'+c.lab+' 이어 읽기</small><button type="button" class="pgAll">통째로 듣기 ▶</button></div>'+(cs.close?'<p class="pgBf">'+esc(cs.close)+'</p>':'')+(cs.next?'<p class="pgNext">다음 장 · '+esc(cs.next)+'</p>':'')+'</article>':'')}
 body.scrollTop=0}
function bookOpen(){homeStop();bookView(null);show('book')}
LIVE.book=bookOpen;
// 지도 칸 그림(● 통과 · ◐ 들림만 · ○ 아직 · 흐린 테 = 두 번 못 넘음 · ◇ 섞어 묻기 · ★ 장면 무대)
function nodeGlyph(i,cur){const n=NODES[i],dn=nodeDone(i);
 const cls=n.t==='new'?(passed(n.k)?(R.spoken(n.k)?'full':'half'):failN(n.k)>=2?'skip':'todo'):n.t+(ST.nodes[n.id]?' done':dn?' past':'');
 const lab=n.t==='new'?sent(n.k).me.ko:n.t==='mix'?'섞어 묻기':'장면 무대';
 return '<button type="button" class="nd '+cls+(n===cur?' now':'')+'" data-i="'+i+'" aria-label="'+esc(lab)+'"'+(dn||n===cur||n.t==='new'?'':' disabled')+'></button>'}   /* 새 말 칸은 잠금 없음(12-18 · 판 고르기로) */
/* 1권 · 2권 머리(2권은 1권을 다 안 깨도 열려 있음 · 지도 다음 칸은 1권 끝 → 2권) */
/* 12-19 사용자 「1권 2권 이동할수 있는 메뉴는 못봤는데?」: 지도 · 골라서 하기 맨 위에 권 고르기 두 칸(지금 보는 권 = 연두) · 누르면 그 권의 장만. 처음엔 지금 배우는 권(홈 문장의 권) */
const VNAME={1:'기초',2:'한 걸음 더',3:'시편',4:'광고',5:'사내 업무 일본어'};
const vols=()=>[...new Set(CH.map(c=>c.vol))];
/* 12-22 특별 권: 번호 대신 이름(탭 「특별 권」 · 장 이름표 · 홈 표 「시편」) · 출처 한 줄(지도 · 골라서 하기 · 권 첫머리 끝) */
const SEP={3:1,5:1};   /* 12-23 따로 노는 책(시편 · 사내 업무): 고른 사람만 들어가고 지난 말 · 틀린 보기 · 익힌 수를 그 책 안에서만 셈 */
const VB0={3:'특별 권',4:'특별 권',5:'사내 업무 일본어'},VS0={3:'시편',5:'업무'},VSRC={3:'본문: Japanese Freedom Bible(eBible.org · 공개 영역)'};
function vB(v){return VB0[v]||v+'권'}
function vS(v){return VS0[v]||v+'권'}
const kindOf=LIVE.volKind=k=>{const c=chOf(k);return c&&SEP[c.vol]?c.vol:0};   /* 따로 노는 권(시편 · 사내 업무)이면 그 권 번호 · 1권 · 2권은 0(서로 섞어 써 왔음) — 틀린 보기 고르기(g_answer) */
const curVol=()=>{if(ST.vol&&vols().includes(ST.vol))return ST.vol;const c=(homeKey&&chOf(homeKey))||(nextNode()||{}).c||CH[0];return c?c.vol:1};   /* 12-19 재검수 N3: 고른 권(저장 칸 vol)이 먼저 — 끝난 날 홈 카드가 다른 권 말이어도 지도 · 골라서 하기는 고른 권 */
/* 12-22 사용자 요청: 특별 권 · 천자문 = 링크만(라이브 무대 권 · 진도 · 레벨 · 지도에 안 들어감) · 공개 전이라 기본 숨김 → 공개 때 메인이 아래 한 줄만 true · 시험 ?hanja=1 · 끄기 ?nohanja=1 */
LIVE.HANJA_ON=true;
const hanjaOn=()=>(Q.get('hanja')==='1'||LIVE.HANJA_ON===true)&&Q.get('nohanja')!=='1';
function volTabs(id,before,v,draw){let el=$(id);
 if(!el){el=document.createElement('div');el.id=id;el.className='volTabs'+(vols().length>2?' v3':'');el.setAttribute('role','tablist');before.parentNode.insertBefore(el,before);
  el.onclick=e=>{if(e.target.closest('[data-hanja]')){location.href='../../hanja/live/index.html?from=live';return}const b=e.target.closest('[data-vol]');if(b)draw(+b.dataset.vol)}}
 const bz=vols().includes(5),vs=(id==='pkVol'?vols().concat(4):vols()).filter(x=>x!==5),hj=hanjaOn();el.hidden=vs.length<2&&!hj;el.classList.toggle('hj',hj||bz);
 el.innerHTML=vs.map(x=>'<button type="button" role="tab" data-vol="'+x+'" aria-selected="'+(x===v)+'" class="'+(x===v?'on':'')+'"><b>'+vB(x)+'</b>'+(vols().length>2?'<small>':' · ')+esc(VNAME[x]||'')+(vols().length>2?'</small>':'')+'</button>').join('')+(bz?'<button type="button" role="tab" data-vol="5" aria-selected="'+(v===5)+'" class="vtHj'+(v===5?' on':'')+'"><span><b>'+VNAME[5]+'</b><small>회의에서 바로 쓰는 말</small></span></button>':'')+(hj?'<button type="button" class="vtHj" data-hanja="1" aria-label="특별 권 · 천자문 · 한자 1·2권 2,478자 · 천자문 화면으로 가요"><span><b>특별 권 · 천자문</b><small>한자 1·2권 · 2,478자</small></span><i aria-hidden="true">›</i></button>':'')}
function mapOpen(v){const cur=nextNode(),ci=cur?CH.indexOf(cur.c):CH.length;v=typeof v==="number"?v:curVol();
 volTabs('mapVol',$('mapList'),v,mapOpen);
 $('mapList').innerHTML=CH.map((c,j)=>{if(c.vol!==v)return '';const op=j<=ci||chOpen(c)||c.vol>1;return (VSRC[v]&&c===CH.find(x=>x.vol===v)?'<p class="volSrc">'+esc(VSRC[v])+'</p>':'')+'<div class="mapCh'+(op?'':' lock')+'"><span><small>'+(c.pn||c.vn+'장')+'</small> '+esc(c.name)+'</span><span class="mapG">'+NODES.map((n,i)=>n.c===c?nodeGlyph(i,cur):'').join('')+'</span></div>'}).join('');
 $('mapList').scrollTop=0;$('map').hidden=false}
/* 지나온 칸을 다시 하기(점은 처음 한 번만 · 다음 칸은 그대로) */
function nodeAt(i){const n=NODES[i];if(n.t!=='new'){ST.vol=n.c.vol;save()}if(n.t==='new')return pickSheet(n.k,'지도에서 고른 말');$('map').hidden=true;ctx();homeStop();if(restartDue())return goNode(null);return runRound(n.t,null,false,null,n.c)}

/* 골라서 하기(12-18 사용자: 「내가 골라서 하는 학습」): 장별 말 목록(잠금 없음) → 판 고르기 한 장 → 처음부터 다 | 따라 쳐 보기만 | 듣기만 | 말하기만
   기록 · 익힘 점은 원래 규칙대로 쌓이고, 지도의 「다음 칸」은 기록에서 세므로 순서는 그대로. 판 하나만은 「못 넘음」 수 · 오늘 새 말 수에 안 셈 */
let PICK1=null,PKEY=null,RLAST=null;
/* 12-23 사용자 결정: 잠금도 앞 단계도 없음 — 처음 배우는 말이어도 고른 판이 바로 시작됨(「전부 차례대로」만 말 배우기부터) */
const markOf=k=>passed(k)?(R.spoken(k)?'full':'half'):'todo';   // ● 말함까지 · ◐ 들림 · ○ 아직(지도 칸과 같은 그림)
function pickOpen(v){homeStop();$('map').hidden=true;if(typeof v==='number'&&vols().includes(v)&&ST.vol!==v){ST.vol=v;save()}   /* 12-24 검수: 고른 책 = 「오늘」의 책 */
 v=typeof v==='number'?v:ST.pkV===4||vols().includes(ST.pkV)?ST.pkV:curVol();if(ST.pkV!==v){ST.pkV=v;save()}   /* 12-23 첫 사용자 검수 🟡: 마지막 본 탭(저장 칸 pkV)을 기억 */
 if(!(history.state&&(history.state.tab||history.state.ad)))try{history.pushState({tab:1},'')}catch(e){}   /* 12-23 🟡: 목록에서 폰 뒤로 = 홈(앱 밖으로 안 나감) */
 if(v===4){volTabs('pkVol',$('pkBody'),4,pickOpen);$('pkRand').hidden=true;LIVE.ad.list($('pkBody'),$('pkN'));show('pick');return}
 {const ks=ORDER.filter(k=>{const c=chOf(k),sv=c&&SEP[c.vol]?c.vol:0;return SEP[v]?sv===v:!sv});$('pkN').textContent='익힌 말 '+ks.filter(passed).length+'/'+ks.length}   /* 12-22 시편 검수 🟢: 특별 권은 그 권만 셈 · 1·2권 탭은 전처럼 1·2권 합 */
 volTabs('pkVol',$('pkBody'),v,pickOpen);
 $('pkRand').hidden=!ORDER.some(R.learned)||onb();
 $('pkBody').innerHTML=(LIVE.ad&&LIVE.ad.ent?LIVE.ad.ent():'')+'<p class="pkLg" aria-hidden="true"><span><i class="nd full"></i>소리 냄까지</span><span><i class="nd half"></i>알아들음</span><span><i class="nd"></i>아직</span></p>'+(VSRC[v]?'<p class="volSrc">'+esc(VSRC[v])+'</p>':'')+CH.filter(c=>c.vol===v).map(c=>'<div class="pkCh"><small>'+(c.pn||c.vn+'장')+'</small>'+esc(c.name)+'</div>'+c.ks.map(k=>{const x=sent(k);
  return '<button type="button" class="pkRow" data-k="'+esc(k)+'"><i class="nd '+markOf(k)+'" aria-hidden="true"></i><span><b class="jp" lang="ja">'+esc(x.me.jp)+'</b><small>'+esc(x.me.ko)+'</small></span></button>'}).join('')).join('');
 show('pick');$('pkBody').scrollTop=0}
function pickSheet(k,why){const x=sent(k);PKEY=k;$('pkWhy').textContent=why||'';$('pkJp').textContent=x.me.jp;$('pkKo').textContent=x.me.ko;
 /* 12-19 검수 Y5: 판 이름 · 시간을 하루 막대 · 홈과 같게(처음부터 다 = 소개 → 낱말 익히기 | 소리 내어 보기 → 박에 맞춰 익히기 → 본무대) */
 const fill=()=>{if(PKEY!==k)return;const pl=pilotOf(k),mid=pl.words?((ITEMS[k].w||[]).length>=wMin(k)&&WREADY[k]!==false?FLOW3.words:FLOW3.say||''):'';
  const VN=isPs(k)?'번갈아 읽기':FLOW3.voice;{const v=$('pkSheet').querySelector('[data-w="voice"] span');v.firstChild.nodeValue=VN;v.querySelector('small').textContent=isPs(k)?'인도자와 번갈아 소리 내어 읽어요':'상대와 주고받으며 소리 내어 말해요'}   /* 12-22 시편 이름표 */
  $('pkAllS').innerHTML=['말 배우기',FLOW3.practice,FLOW3.main,VN].map(t=>'<span>'+esc(t)+'</span>').join('');   /* 12-22 새 고르기 판: 칩 셋(소개 + 낱말/소리 내어 보기 = 「말 배우기」 하나로) */$('pkAllT').textContent=fmtS(newS(k)+voiceS(k));   /* 12-22 사용자 「전부라면서 역할 대화가 빠졌다」: 전부 = 말 배우기 → 리듬 → 뜻 맞히기 → (결과) → 역할 대화 · 시간도 합침 */$('pkVoT').textContent=fmtS(voiceS(k));
  for(const [w,t] of [['rally',fmtS(prS(k))],['main',SEC3.main]]){const e=$('pkSheet').querySelector('[data-w="'+w+'"] i');if(e)e.textContent=t}};   /* 12-19 재검수 N2: 판 하나만 시간도 같은 표 */
 fill();if(pilotOf(k).words&&WREADY[k]===undefined)wordsReady(k).then(fill);   /* 낱말 소리가 없는 말(2권 대부분)은 「소리 내어 보기」 */
 for(const e of $('pkSheet').querySelectorAll('.pkIc:empty'))e.innerHTML=PKIC[e.dataset.ic]||'';
 $('pkSheet').hidden=false}
/* 고르기 판 그림(상태 띠와 같은 선 그림 · 28칸): 전부 = 차례 목록 · 리듬 = 음표 · 뜻 맞히기 = 귀 · 역할 대화 = 두 말풍선 */
const PKIC={all:sIcon('<path d="M10 7h13M10 14h13M10 21h13"/><path d="M4.500 7h.01M4.500 14h.01M4.500 21h.01"/>'),
 rally:sIcon('<path d="M11 21V6l12-2.500v15"/><circle cx="7.500" cy="21" r="3.500"/><circle cx="19.500" cy="18.500" r="3.500"/>'),
 main:STATE.listen.icon,
 voice:sIcon('<path d="M3.500 5.500h13a1.500 1.500 0 0 1 1.500 1.500v6a1.500 1.500 0 0 1-1.500 1.500H10l-4 3.500v-3.500H3.500A1.500 1.500 0 0 1 2 13V7a1.500 1.500 0 0 1 1.500-1.500z"/><path d="M21 10h3.500A1.500 1.500 0 0 1 26 11.500v6a1.500 1.500 0 0 1-1.500 1.500H23v3.500l-4-3.500h-5"/>')};
function pickGo(w){const k=PKEY;if(!k)return;{const c=chOf(k);if(c){ST.vol=c.vol;save()}}   /* 12-19 검수 Y3: 고른 말의 권에 머묾(그만두고 홈에 와도) */
 $('pkSheet').hidden=true;$('map').hidden=true;ctx();homeStop();RLAST=k;
 if(!R.learned(k)){ST.picked=ST.picked||{};ST.picked[k]=1;save()}   /* 아직 안 배운 말을 골라서 함 → 지도 순서를 건드리지 않게 표시(저장 칸 picked{열쇠:1}) */
 if(w==='voice'){LIVE._pickNow=true;return runRound('voice',k)}   /* 12-22 g_role 이 시작 카드를 건너뜀 */
 PICK1=w==='all'?null:w;return runRound('quiet',k)}
/* 같은 레벨 무작위(덤): 지금 장까지(지도의 다음 칸이 있는 장 · 다 깼으면 전부)의 말 중 무작위 · 바로 앞에 고른 말은 빼고 */
function pickRand(){if(($('pick').classList.contains('on')?ST.pkV:curVol())===5){const cs=CH.filter(c=>c.vol===5),i=cs.findIndex(c=>!c.ks.every(passed)),cz=i<0?cs:cs.slice(0,i+1),a=cz.flatMap(c=>c.ks).filter(k=>k!==RLAST);   /* 사내 업무는 이 책 안에서만 */
  return pickSheet(RLAST=a[Math.floor(Math.random()*a.length)],'무작위로 골랐어요 · 이 책 1~'+cz.length+'장 말 중에서')}
 const cur=nextNode(),ci=cur?CH.indexOf(cur.c):CH.filter(c=>c.vol!==5).length-1,pool=CH.slice(0,ci+1).filter(c=>c.vol!==5).flatMap(c=>c.ks),a=pool.length>1?pool.filter(k=>k!==RLAST):pool;
 const k=a[Math.floor(Math.random()*a.length)];RLAST=k;pickSheet(k,'무작위로 골랐어요 · 1~'+(ci+1)+'장 말 중에서')}
LIVE._ad={show,cue,sleep};
/* 12-23 광고 권 단원: 옛 자료에 없는 줄(새 핵심 문장 adu-u8-08 …)을 문장 하나로 넣음 — 리듬 판(g_rally)이 LIVE.sent 로 읽음 · sc = 광고 장면 id(AD10) */
LIVE.adSent=(k,item,txt,sc)=>{if(ITEMS[k])return;ITEMS[k]=item;TXT[k]=txt;delete SENT[k];const s=ADS.find(x=>x.id===sc)||ADS[0];if(s&&!s.ks.includes(k))s.ks.push(k)};LIVE.pick={open:pickOpen,sheet:pickSheet,go:pickGo,rand:pickRand};

// ── 홈 ───────────────────────────────────────────────────────────
//  12-19 시안 B: 주인공 = 오늘 배울 주고받기(상대 말풍선 → 내 대답 덩어리 줄 · 누르면 원어민 소리와 보라 테 · 물결 없음) · 나머지는 ≡ 판(#hSheet)
let homeKey=null,homeSent=null;
const HS={h:[],segs:[],raf:0,tok:0};
function homeStop(){HS.tok++;for(const h of HS.h)h.stop();HS.h=[];HS.segs=[];cancelAnimationFrame(HS.raf);for(const e of document.querySelectorAll('#home .snd'))e.classList.remove('snd')}
// 홈에서 소리 틀기: parts = [{id, el}] 를 차례로(앞 목소리가 끝나고 0.35초 뒤). 소리가 나는 동안 그 칸에 보라 테(.snd)
async function homePlay(parts){
 const c=ctx();LAT.fix();homeStop();const tok=HS.tok;let bufs;
 try{bufs=await Promise.all(parts.map(p=>load(p.id)))}catch(e){return}
 if(tok!==HS.tok)return;let when=c.currentTime+.05;
 parts.forEach((p,i)=>{const b=bufs[i],sp=vspan(b),h=playBuf(b,{when});HS.h.push(h);HS.segs.push({el:p.el,buf:b,t0:h.when,t1:h.when+sp.lead+sp.len+.15,on:false});when=h.when+sp.lead+sp.len+.35});
 const tick=()=>{if(tok!==HS.tok)return;const now=c.currentTime-LAT.out;let live=false;
  for(const g of HS.segs){const on=now>=g.t0&&now<g.t1;g.el.classList.toggle('snd',on);if(now<g.t1)live=true}
  if(live)HS.raf=requestAnimationFrame(tick);else{HS.h=[];HS.segs=[]}};
 tick()}
const stripFade=()=>{const e=$('hStrip');e.classList.toggle('more',e.scrollLeft+e.clientWidth<e.scrollWidth-4)};   /* 옆으로 더 있으면 끝이 흐려짐(N10) */
const listFade=()=>{const e=$('hList');e.classList.toggle('dn',e.classList.contains('scr1')&&e.scrollTop+e.clientHeight<e.scrollHeight-4)};   /* 아래로 더 있으면 끝이 흐려짐 */
/* 주인공 카드 글 맞춤(시안 B): 상대 말 일본어가 두 줄이면 15 까지 줄임 · 덩어리 하나가 두 줄이면 26 까지 줄이고 그래도 넘치면 26 으로 줄바꿈(말줄임 없음) · 한 문장의 덩어리는 같은 크기.
   그래도 카드가 본문보다 길면 한 단계씩: 1 덩어리 사이 · 글 한 단 작게 → 2 읽기 숨김 → 3 상대 말 뜻 숨김 */
function fitHero(){const h=$('hHero'),body=$('hBody');if(!h.offsetHeight)return;
 const shrink=(e,lo)=>{e.style.fontSize='';const z0=parseFloat(getComputedStyle(e).fontSize);let z=z0;const two=()=>e.getBoundingClientRect().height>z*1.6;
  while(two()&&z>lo)e.style.fontSize=(--z)+'px'};   /* 가장 작은 크기에서도 두 줄이면 그 크기로 줄바꿈(말줄임 없음) */
 const fit=()=>{shrink($('hPaJp'),15);const cs=[...h.querySelectorAll('.hCk .jp')];for(const e of cs)shrink(e,26);
  const lo=Math.min(...cs.map(e=>parseFloat(getComputedStyle(e).fontSize)));if(cs.length&&cs.some(e=>parseFloat(getComputedStyle(e).fontSize)>lo))for(const e of cs)e.style.fontSize=lo+'px'};   /* 한 문장의 덩어리는 가장 작은 크기로 같이(검수 🟢) */
 let f=0;h.dataset.fit=0;fit();
 while(f<3&&body.scrollHeight>body.clientHeight+1){h.dataset.fit=++f;fit()}
 stripFade();listFade()}
/* ≡ 판: 열면 주소 기록 한 칸(뒤로 가기 = 닫기) · ✕ · 바깥 누름 · 판 안 단추로 다른 곳에 갈 때 닫힘 */
function sheetOpen(){const m=$('hSheet');if(!m.hidden)return;homeStop();m.hidden=false;m.classList.remove('on');$('hShBox').scrollTop=0;void m.offsetHeight;m.classList.add('on');
 $('hMenu').setAttribute('aria-expanded','true');try{history.pushState({hSheet:1},'')}catch(e){}stripFade()}
function sheetClose(){const m=$('hSheet');if(m.hidden)return;m.hidden=true;m.classList.remove('on');$('hMenu').setAttribute('aria-expanded','false');
 if(history.state&&history.state.hSheet)history.back()}
function home(keep){psOn(false);const F=onb();   /* keep = ≡ 판의 권 고르기로 다시 그림(판은 열어 둠) · F = 첫날 꼴(12-22 R2) */
 RUN=null;$('set').hidden=true;$('map').hidden=true;$('pkSheet').hidden=true;homeStop();if(keep!==true)sheetClose();
 /* 12-18 스테이지 단위(STAGE_RULES §5): 주인공 = 다음 칸. 새 말 = 두 문장 카드 · 섞어 묻기 · 장면 무대 · 다 깬 뒤 = 말 목록. 「오늘 끝」 화면은 없음 */
 const p=plan(),d=today0(),L=ORDER.filter(R.learned),td=LIVE.today(),nd=p.node,P=xp(),lv=lvOf(P);
 let key,mode;   // new 새 말 · re 다시 시작 판(쉰 날) · mix · show · end 30개를 다 깸
 if(p.restart){key=d.rk||restartKey()||L[L.length-1];mode='re'}
 else if(nd&&nd.t==='new'){key=nd.k;mode='new'}
 else if(nd){key=nd.c.ks[0];mode=nd.t}
 else{key=L[L.length-1]||ORDER[0];mode='end'}
 /* 12-19 검수 Y8: 오늘 몫을 마친 날(확인 · 다시 할 말이 안 남음) = 오늘 남긴 말 카드 + 「내일 30초 확인」 · 더 하기는 작게 */
 const cp=!p.restart&&!d.chk&&mode!=='end'&&!(mode==='mix'&&isPs(key))?checkPlan():null,cn=cp?uniq(cp.plan.map(x=>x.key)).length:0;
 const kept0=ORDER.filter(k=>ST.s[k]&&ST.s[k].n===td&&passed(k)),shownCh=CH.find(x=>(ST.nodes[x.id+'.show']||{}).d===td)||null;
 const doneDay=!ONLY&&!p.restart&&(!p.redo||d.stop)&&!cp&&mode!=='end'&&mode!=='re'&&portionDone();
 if(doneDay&&kept0.length===1)key=kept0[0];
 /* 12-22 사용자 「추천안으로 가자」: 오늘 익힌 말 = 장마다 묶음(지금 보는 권 먼저 · 최근 익힌 것 위) · 목록 칸만 스크롤 · 「내일」 카드는 바닥 */
 const kDay=d.keys||[],kNew=kept0.slice().sort((a,b)=>kDay.indexOf(b)-kDay.indexOf(a)),kVol=nd?nd.c.vol:curVol();
 const kGrp=uniq(kNew.map(chOf)).sort((a,b)=>(b.vol===kVol)-(a.vol===kVol)).map(x=>({c:x,ks:kNew.filter(k=>chOf(k)===x)}));
 const s=homeSent=sent(key),c=nd?nd.c:chOf(key),sc=sceneOf(key),si=SCN.indexOf(sc);
 // 맨 위 띠: 장 · 레벨(작게)
 const gapN=p.restart&&lastAct()?dayDiff(lastAct(),td):0;
 $('hChap').textContent=mode==='end'?'모든 장을 다 만났어요 · 내 말 '+((o=>R.canSay().filter(k=>o.includes(k)).length+'/'+o.length)(ORDER.filter(k=>{const x=chOf(k),sv=x&&SEP[x.vol]?x.vol:0,v=sepOf(curVol());return sv===v})))   /* 특별 권은 따로 셈(1·2권은 전처럼 65) */:c.pn?c.pn+' '+c.name:c.vn+'장 · '+c.name;   /* 시편: 앞 권 표(「시편」)와 겹치지 않게 「23편 주는 나의 목자」 */
 if(mode!=='end'&&vols().length>1)$('hChap').insertAdjacentHTML('afterbegin','<button type="button" class="hVolB" aria-label="'+vB(c.vol)+' · 눌러서 권 바꾸기"><span class="hVol">'+vS(c.vol)+'</span></button>');   /* 12-19 검수 Y3 · Y4: 「n권」 표 = 「2권 1장」 앞머리 · 누르면 다른 권으로 */
 volTabs('shVol',$('hMapT'),c.vol,v=>{if(v!==curVol()){ST.vol=v;save();home(true)}});   /* 12-19 검수 Y3: ≡ 판 맨 위 권 고르기(지금 권 연두) */   /* 12-19: 권이 있다는 것을 홈 머리에서 바로(지도 · 골라서 하기 맨 위에서 권 바꿈) */
 $('hMapAll').textContent=vols().length>1?vols().map(vS).join(' · ')+' 지도 ›':'지도 전체 ›';
 $('hPips').hidden=mode==='end';$('hPips').innerHTML=c.ks.map(k=>'<i class="'+markOf(k)+(k===key&&mode!=='mix'&&mode!=='show'?' now':'')+'"></i>').join('');   /* 문장 진행 점(장 문장 수만큼 · ● 말함까지 ◐ 들림 ○ 아직) */
 $('hShT').textContent=c.lab+' · '+c.name;
 $('hLvN').textContent='레벨 '+lv;$('hLvBar').style.width=Math.round(lvBar(P)*100)+'%';
 $('hTitle').textContent=mode==='re'?'오늘 다시 만날 말':mode==='mix'?'배운 말 섞어 묻기 · 30초':mode==='show'?'장면 무대 · '+c.name+' '+c.ks.length+'마디':mode==='end'?'다시 들를 말':p.redo?'이 말 한 번 더':'다음에 연습할 두 문장';
 $('hScene').textContent=mode==='new'||mode==='re'?atPlace(sc.name):mode==='show'?'이어서':'';
 const seal=mode==='new'||mode==='re'?null:null;$('hSeal').hidden=!seal;
 // 카드: 두 문장(새 말 · 다시 시작) 또는 말 목록(섞어 묻기 · 장면 무대 · 다 깸)
 const reDone=doneDay&&!kept0.length&&!shownCh&&!!d.rk&&!!ITEMS[d.rk];   /* 쉬고 온 날 판 + 말하기를 마침 */
 const yk=cp&&!F?uniq(cp.plan.map(x=>x.key)).filter(k=>ITEMS[k]).slice(0,3):null,rk3=mode==='re'?(x=>x?uniq(x.plan.map(y=>y.key)).filter(k=>ITEMS[k]).slice(0,3):null)(checkPlan()):null;   /* 12-22 R15 · R7 */
 const listKeys=doneDay?(kept0.length===1?null:kept0.length?kept0:shownCh?shownCh.ks:reDone?[d.rk]:d.enough&&d.ckK&&d.ckK.length?d.ckK:c.ks):yk&&yk.length?yk:rk3&&rk3.length?rk3:mode==='mix'?uniq(mixPlan(c).map(x=>x.key)):mode==='show'?c.ks:mode==='end'?uniq(ST.again.filter(k=>reviewKeys().includes(k)).concat(reviewKeys())).slice(0,3):null;
 for(const id of ['hPa','hMe'])$(id).hidden=!!listKeys;$('hList').hidden=!listKeys;$('hList').classList.toggle('big',!!(listKeys&&!doneDay&&(yk&&yk.length||rk3&&rk3.length)));
 const liHtml=k=>{const x=sent(k);return '<button type="button" class="hLi" data-k="'+esc(k)+'"><span class="t"><b class="jp" lang="ja">'+esc(x.me.jp)+'</b><span>'+esc(x.me.ko)+'</span></span>'+SPK+'</button>'},keptL=doneDay&&listKeys===kept0;
 $('hList').classList.toggle('scr1',keptL);$('hBody').classList.toggle('lst',keptL);$('hList').scrollTop=0;
 $('hList').innerHTML=!listKeys?'':keptL?kGrp.map(g=>(kGrp.length>1||g.c!==c?'<p class="hLiG">'+esc(g.c.lab+(g.c.pn?' ':' · ')+g.c.name)+'</p>':'')+g.ks.map(liHtml).join('')).join(''):listKeys.map(liHtml).join('')||'<p class="hLiNone">오늘 확인할 말이 없어요</p>';   /* 목록 판: 줄마다 내 대답 + 뜻(상대 말은 숨김 · 누르면 둘 다 들림) */
 $('hPaTag').textContent=LIVE.roleName(s.key);{const t=document.querySelector('#home .meHead .sTag');if(t)t.textContent=LIVE.tag(s.key,'me')||'내 대답'}   /* 12-20 검수 🟢: 홈 이름 = 역할 칸 이름(「환영회 사람」 → 「다나카」) · 내 쪽 이름표도 */$('hPaJp').textContent=s.pa.jp;$('hPaKo').textContent=s.pa.ko;
 /* 내 대답 덩어리 줄: 덩어리 일본어(문장의 쉼표 · 마침표는 앞 덩어리에) + 덩어리 뜻(LIVE.koChunks · 한 덩어리 문장은 문장 뜻) · 읽기. 누르면 그 덩어리 소리(없으면 문장 소리) */
 {const kc=LIVE.koChunks(key,'me'),one=s.me.chunks.length===1,tx=chunkTexts(s.me);
  $('hCks').innerHTML=s.me.chunks.map((c,i)=>'<button type="button" class="hCk" data-a="'+esc(c.audio||s.me.audio)+'"><span class="jp" lang="ja">'+esc(tx[i])+'</span><span class="m"><b>'+esc(one?s.me.ko:kc[i])+'</b>'+(c.sound?'<small>'+esc(c.sound)+'</small>':'')+SPK+'</span></button>').join('')}   /* 덩어리마다 오른쪽 작은 소리 그림(누를 수 있음을 보임 · 검수 12-19) */
 // 카드 위 한 줄: 소리 점검이 먼저인 날 · 권하는 쉼을 고른 날
 /* 카드 위 작은 한 줄(검수 12-19): 쉰 날 > 확인이 먼저인 날(① → ②) > 목록 판 제목 > 새 말 */
 {const nw=['','한','두','세','네','다섯','여섯'][c.ks.length]||c.ks.length,showT='장면 무대 · '+nw+' 문장 이어 말하기',two=mode==='mix'?'섞어 묻기':mode==='show'?showT:p.redo?'이 말 한 번 더':'오늘 새 말';
  /* 12-19 검수 Y7: 하루 순서(① → ②)는 큰 단추 안으로 옮김 · 카드 위는 카드가 무엇인지만 */
  const f0=d.first||{n:0,of:0},sh=shownCh&&ST.nodes[shownCh.id+'.show'];   /* 12-22 R19: 끝난 날 머리말에 장 이름 없음(맨 위 줄에 있음) · 12-23 ✓ 는 맞혔을 때만 */
  $('hLead').textContent=doneDay?(kept0.length?'오늘 익힌 말 · '+kept0.length+'문장':shownCh?'오늘 장면 무대'+(sh.n*4>=sh.of*3?' ✓':''):d.stop?'오늘은 여기까지':d.enough?'오늘 확인한 말 '+(f0.of&&f0.n>=f0.of?'✓':f0.n+'/'+f0.of):'오늘 다시 만난 말'):gapN?gapN+'일 만이에요 · 배운 말부터':mode==='mix'?'배운 말 섞어 묻기':mode==='show'?showT:mode==='end'?'다시 들를 말':mode==='re'?'오늘 다시 만날 말 · '+atPlace(sc.name):p.redo?two+' · '+atPlace(sc.name):(isPs(key)?'오늘 읽을 두 줄 · ':'오늘 배울 주고받기 · ')+atPlace(sc.name);
  $('hLead').classList.toggle('step',false);
  if(!doneDay&&gapN)$('hLead').innerHTML='<b>'+gapN+'일 만이에요</b> · 배운 말부터 다시 만나요';   /* 12-22 R7 */
  else if(yk&&yk.length)$('hLead').innerHTML=(yk.every(k=>ST.s[k]&&ST.s[k].n===LIVE.dateOf(-1))?'어제 배운 말':'지난번에 배운 말')+' · <b>'+barsSec(cp.plan.length)+' 확인부터</b>';$('hLead').classList.toggle('big',!doneDay&&!!(gapN||yk&&yk.length))}   /* 12-22 R15 · 목록 판 머리말은 늘 회색 작은 글 */
 /* 12-22 R15: 목록 밑 한 줄(어제 한 것 · 놓친 것) · 작은 칸 「그다음」 */
 {let yh='';if(yk&&yk.length){const y=lastAct(),dk=((y&&ST.days[y]||{}).keys||[]).filter(k=>ST.s[k]&&ITEMS[k]),k=dk[dk.length-1]||yk[0],m=markOf(k),miss=!passed(k)?'마지막 물음은 놓쳤어요'+(key===k||yk.includes(k)?' · 오늘 한 번 더 나와요':''):!R.spoken(k)?'말하기는 아직이에요':'';
   yh=(dk.length?(y===LIVE.dateOf(-1)?'어제':'지난번'):'지난 말')+' <i class="nd '+m+'"></i> '+{full:saidName(k)+'까지',half:'알아들음',todo:'아직'}[m]+(miss?' <span style="display:inline-block">'+miss+'</span>':'')}
  $('hYd').innerHTML=yh;$('hYd').hidden=!yh;
  let nh='';if(yk&&yk.length){const x=sent(key);nh=mode==='new'?'<small>'+(p.redo?'그다음 · 이 말 한 번 더':'그다음 새 말')+'</small><span class="jp pa" lang="ja">'+esc(x.pa.jp)+'</span> <i>→</i> <span class="jp me" lang="ja">'+esc(x.me.jp)+'</span><span class="ko">'+esc(x.pa.ko)+' → '+esc(x.me.ko)+'</span>':'<small>그다음</small>'+esc(mode==='mix'?'배운 말 섞어 묻기':mode==='show'?'장면 무대 · '+c.name:'')}
  $('hNext').innerHTML=nh;$('hNext').hidden=!nh;
  /* 12-22 R18: 이야기 이어 읽기(오늘 몫 마친 꼴) */
  const sc0=doneDay&&ST.storyDue?CH.find(x=>x.id===ST.storyDue):null;$('hStory').hidden=!sc0;
  if(sc0){const n=Math.max(20,Math.round(openPages(sc0).map(p=>p.html.replace(/<[^>]+>/g,'')).join('').length/7/10)*10);   /* 검수2 🟢: 읽는 시간 = 글자 수 ÷ 초당 7자 */$('hStory').innerHTML='<span><b>'+esc(sc0.lab)+' 이야기 이어 읽기</b><small>'+esc(hookOf(sc0).split('\n')[0].replace(/[,.、。\s]+$/,''))+' · 약 '+fmtS(n)+'</small></span><i aria-hidden="true">›</i>'}}
 /* 단추 위 작은 한 줄: 못 넘은 뒤면 이유 · 오늘 새 말을 넘긴 날이면 「오늘 n문장 ✓ · 내일 30초 확인」(내일 예고는 여기 한 곳) */
 {const y=L.filter(k=>ST.s[k].n===td).length,D=ORDER.filter(k=>ST.s[k]&&!R.deep(k)),m=D.length>=6?6:Math.min(3,D.length);
  const t=mode==='end'&&!reviewKeys().length?'':p.redo&&mode==='new'&&!cp&&!doneDay?(L.some(k=>k===key&&ST.s[k].n===td)?'방금':'지난번')+' 마지막 물음을 놓쳤어요 · 한 번 더 들어 봐요':'';   /* 「오늘 n문장 ✓ · 내일 확인」은 끝난 날 아래 칸(hEnd)으로 */
  if(doneDay){const nx=nodeNext(nd);const D2=D.filter(k=>kindOf(k)===sepOf(curVol())).length,m2=D2>=6?6:Math.min(3,D2);   /* 내일 확인은 같은 갈래(1·2권 / 시편) 안에서만 · 많아야 6개(checkPlan) → 적힌 수도 그만큼 */
   const hr=ST.remind&&HRS[ST.remind.h]?' '+HRS[ST.remind.h]:'';   /* 12-22 사용자 「내일 어제 말 확인이 무슨 말이야?」: 내일과 어제를 한 줄에 안 씀 */
   $('hEndT').textContent=m2?(hr?'내일'+hr+', 기억날까요?':'내일 기억날까요?'):'내일'+hr+' 이어서 해요';$('hEndS').textContent=m2?m2+'개 물어볼게요 · '+barsSec(m2):'오늘은 여기까지 했어요';
   $('hEndMore').innerHTML=nx?esc(p.redo?'이 말 한 번 더':nd.t==='new'?'한 문장 더':nx[0])+' <small>'+fmtS(nx[1])+'</small> ›':'';$('hEndMore').hidden=!nx}
  const LP=L.filter(isPs),t2=!t&&mode==='new'&&isPs(key)&&c&&c.pn&&!LP.length&&L.length?'처음이에요 · 오늘은 '+c.pn+' 첫째 짝을 읽어요':!t&&mode==='new'&&isPs(key)&&c&&c.pn&&LP.some(k=>ST.s[k].n<td)&&!LP.some(k=>ST.s[k].n===td)?'다시 왔네요 · 오늘은 '+c.pn+' '+(['첫째','둘째','셋째','넷째','다섯째'][c.ks.indexOf(key)]||'다음')+' 짝을 읽어요':'';   /* 12-22 시편 검수 🟢: 다음 날 홈 한 줄 인사 */
  const t3=!t&&!t2&&mode==='re'&&!doneDay?(x=>x?'끝나면 바로 '+(x.t==='new'&&x.c.ks[0]===x.k&&!chOpen(x.c)?x.c.lab+'이':'새 말이')+' 열려요':'')(nextNode()):'';   /* 12-22 R7 */
  $('hNote').textContent=t||t2||t3;$('hNote').hidden=!(t||t2||t3)||F}
 $('hPre').hidden=!cp&&!d.rest;$('hPre').classList.toggle('gap',!cp&&!!d.rest);$('hPre').textContent=d.rest?'오늘 '+d.rest+'개 · 내일 30초 확인이 기다려요':cp?'먼저 지난 말'+(cn>1?' '+cn+'개를':'을')+' 귀로 확인해요 · '+barsSec(cp.plan.length):'';
 // 카드 아래 한 줄: 내일 예고(§3)
 {const tl=L.some(k=>ST.s[k].n===td)?tmrLine():'';$('hTmr').hidden=!tl;$('hTmrKo').textContent=tl;$('hTmr').querySelector('.lab').textContent=''}
 // 지도 줄: 지금 장의 칸
 $('hRand').hidden=!L.length;   /* 첫날(배운 말 0)엔 무작위 숨김 */
 $('hMapT').textContent=c.lab+' 지도';
 {const cur=nextNode();$('hMapG').innerHTML='<small>'+c.lab+'</small>'+NODES.map((n,i)=>n.c===c?nodeGlyph(i,cur):'').join('')}
 // 지금까지 배운 말(가까운 것부터 · 0개면 숨김) + 내 책(레벨 2 부터)
 const past=L.filter(k=>k!==key).reverse();$('hDoneBox').hidden=!past.length;$('hDoneN').textContent=past.length;
 $('hStrip').innerHTML=past.map(k=>{const x=sent(k),lv=R.deep(k)?' deep':fdays(k,'lt').length||fdays(k,'sc').length?' light':'';
  return '<button type="button" class="mini" data-k="'+esc(k)+'"><i class="mk'+lv+'"></i><b class="jp" lang="ja">'+esc(x.me.jp)+'</b><span>'+esc(x.me.ko)+'</span></button>'}).join('');
 $('hLg').hidden=true;$('hBook').hidden=lv<2;$('hStrip').scrollLeft=0;
 {const f=LAT.feel;$('hFeel').textContent=f?'이어폰 박 맞추기 · 맞춤 끝 ›':'이어폰 박 맞추기 ›'}   /* 맞춘 값(N16 · 12-22 R17: ms 글 없음) */
 // 기록 한 줄(기록이 하나도 없는 첫날은 0 을 늘어놓지 않고 안내 한 줄)
 const can=R.canSay().length,kept=R.kept().length,due=cp?cn:new Set(R.due().concat(R.owe())).size,zero=!can&&!kept&&!due&&!Object.keys(ST.days).some(x=>ST.days[x].act);
 $('hCan').textContent=can;$('hKept').textContent=kept;$('hDue').textContent=due;$('hStn').textContent=c.vn+'/'+CH.filter(x=>x.vol===c.vol).length;
 $('hDueL').textContent='다시 들를 말';
 {const a=ORDER.find(k=>R.spoken(k)&&!R.deep(k)),b=ORDER.find(k=>R.confirms(k)>=2&&!R.spoken(k)),n=a?2-R.confirms(a):0;
  $('hBr').textContent=a?(n===1?'한 번':'두 번')+' 더 맞히면 내 말':b?'말하기 한 번이면 내 말':''}
 $('hRec').classList.toggle('zero',zero);$('hZero').textContent=zero?'첫날이에요 · 한 스테이지를 넘으면 여기에 기록이 쌓여요':'';
 homeKey=key;
 load(s.me.audio).catch(()=>{});load(s.pa.audio).catch(()=>{});
 $('hRouteN').textContent=c.vn+' / '+CH.filter(x=>x.vol===c.vol).length+(c.pn?' 편':' 장');
 $('hRoute').innerHTML='<span class="fill" style="width:calc((100% - 16px) * '+(si/(SCN.length-1))+')"></span>'+SCN.map((x,i)=>'<i class="stn'+(i===si?' now':i<si||x.ks.every(R.deep)?' done':'')+'"></i>').join('');
 $('hNow').textContent=sc.name;$('hNx').textContent=scNext(si)?'다음 장 · '+scNext(si).name:'마지막 장';
 $('hWeek').innerHTML=R.week().map((d,i)=>'<span class="'+(d.on?'on':'')+(d.today?' today':'')+'">'+'월화수목금토일'[i]+'</span>').join('');
 /* 다 깬 뒤 볼 말이 0 이면 큰 단추 대신 한 줄(§6) */
 const rk=mode==='end'?reviewKeys().length:1,end=!ONLY&&mode==='end'&&!rk;$('hGo').hidden=end||doneDay;$('hEnd').hidden=!end&&!doneDay;
 if(end){$('hEndT').textContent='오늘 확인 끝';$('hEndS').textContent='내일 다시 들를 말 '+dueNext()+'개';$('hEndMore').hidden=true}
 /* 12-19 검수 Y7: 큰 단추 = 첫 할 일 + 오늘 모두 얼마 · 둘째 줄 = 오늘 순서와 시간(① 어제 말 30초 → ② 새 말 3분 → ③ 말하기 1분 20초) */
 const yd=lastAct()===LIVE.dateOf(-1)?'어제':'지난';
 const goHtml=()=>{if(ONLY)return '▶ 「'+esc(ONLY)+'」 판만 돌리기';
  if(mode==='end')return '▶ 다시 들를 말 '+Math.min(3,rk)+'개 <small>30초</small>';
  const st=(cp?[['지난 말 확인',barsSec(cp.plan.length)==='1분'?60:30]]:[]).concat(mode==='re'?[['배운 말',120],['말하기',voiceS(key)]]:p.redo?[['이 말 한 번 더',newS(key)],['말하기',voiceS(key)]]:nodeSteps(nd));
  const tot=st.reduce((a,x)=>a+x[1],0),lab=F?'들어 보기':cp?'지난 말 확인부터':mode==='re'?'배운 말부터':p.redo&&!cp?'이 말 한 번 더':'시작';
  const ord=F||st.length<2?'':st.map((x,i)=>'<span><i>'+(i+1)+'</i>'+esc(x[0])+' '+fmtS(x[1])+'</span>').join(' → ');$('hOrd').innerHTML=ord;$('hOrd').hidden=!ord||doneDay||end;   /* 12-22 🟡9: 순서 줄은 단추 위 */
  return '<span class="hGoT">▶ '+lab+'</span><small class="hGoS">'+(F?'약 '+Math.ceil((tot+12)/60)+'분':'모두 약 '+fmtS(tot))+'</small>'};
 $('hOrd').hidden=true;$('hGo').innerHTML=goHtml();$('hGo').classList.toggle('plan',!ONLY&&mode!=='end');
 /* 12-22 R2 첫날 꼴: 머리글 = 이야기 한 줄 · 상대 말풍선(가림 · 소리 막대) · 내 대답 「?」 · 큰 단추 하나 · 글 단추 둘 · ≡/띠 없음 */
 $('hFirst').hidden=!F;$('hHero').hidden=F;$('hFLinks').hidden=!F;
 if(F){$('hChap').textContent=c.pn||c.vn+'장';$('hChap').insertAdjacentHTML('afterbegin','<span class="hVol">'+vS(c.vol)+'</span>');   /* 검수2 🟡6: 첫날 꼴은 누를 수 없음(권은 「기초는 알아요」에서) */$('hPips').hidden=true;$('hEnd').hidden=true;$('hGo').hidden=false;
  const who=LIVE.roleName(key),ask=(EX[key]||{}).youAct==='물어요'||/[か？?]\s*$/.test(s.pa.jp);
  $('hFHook').innerHTML=esc(hookOf(c)).replace(/\n/g,'<br>');$('hFSub').textContent=iGa(who)+' 뭐라고 '+(ask?'물어요.':'말해요.');$('hFTag').textContent=who;
  const bars=hs=>hs.map(h=>'<i style="height:'+h+'px"></i>').join('');$('hFBars').innerHTML=bars([20,14,30,12,20,10,32,16,28,12,30,26,30,22,32,12,28,10,30,16,22,26]);
  load(s.pa.audio).then(b=>{if(homeKey!==key||!onb())return;const e=env(b),sp=vspan(b),a=Math.round(sp.lead*100),z=Math.max(a+22,Math.round((sp.lead+sp.len)*100)),v=[];let mx=1e-6;
   for(let i=0;i<22;i++){let m=0;for(let j=a+Math.floor(i*(z-a)/22);j<a+Math.floor((i+1)*(z-a)/22)&&j<e.length;j++)m=Math.max(m,e[j]);v.push(m);mx=Math.max(mx,m)}$('hFBars').innerHTML=bars(v.map(m=>Math.round(8+28*m/mx)))}).catch(()=>{});
  for(const sd of ['pa','me'])for(const ch of s[sd].chunks)if(ch.audio)load(ch.audio).catch(()=>{});if(LIVE.firstLoad)LIVE.firstLoad(key);   /* 첫 소리 0.5초 안(R3): 소개가 기다리는 덩어리 소리도 미리 · 12-23 첫 박자 곡도 */
  $('hFBase').hidden=vols().filter(v=>!SEP[v]).length<2}
 if(key&&ITEMS[key]&&pilotOf(key).words&&WREADY[key]===undefined){const k0=key;wordsReady(key).then(()=>{if(homeKey===k0&&$('home').classList.contains('on'))$('hGo').innerHTML=goHtml()})}   /* 낱말 소리가 없으면 새 말 시간이 바뀜 */
 if(LIVE.ad&&LIVE.ad.homeEnt)LIVE.ad.homeEnt(F);   /* 12-23 사용자 「홈에도 입구 둬」: 큰 단추 밑 광고 권 한 줄(ad_unit.js 가 그림 · 첫날 꼴은 숨김) */
 show('home');fitHero()}
LIVE.home=home;

/* ── 12-22 첫 시작 흐름(scratchpad live/onboard impl.md · 사용자 결정 「셋 다 권장안대로」) ─────────────
   아래 띠(R8 · 오늘 · 골라서 · 내 기록·설정) · 내 기록·설정(R9) · 내일 약속 = 달력에 넣기(R6 · 서버 없음) · 어제 말 뒤 갈림(R15-2) · 이야기 이어 읽기(R18) · 아래 시트 한 부품 */
const HRS={8:'아침 8시',12:'낮 12시',21:'밤 9시'};
const hookOf=c=>{const cs=((LIVE.STORY||{}).ch||{})[c.sid]||{};return cs.hook||c.name+'.'};   /* 장 머리글 한 줄(story.js ch[장면].hook · 없으면 장 이름) */
function openPages(c){const S=LIVE.STORY||{},cs=(S.ch||{})[c.sid]||{},pages=[],chHead='<div class="stCh"><small>'+c.lab+'</small><b>'+esc(c.name)+'</b></div>';
 const k0=c.ks[0],v0=sent(k0),vBtn='<button type="button" class="stVoice'+(pilotOf(c).flow?' v3':'')+'" data-a="'+esc(v0.pa.audio)+'">'+SPK+'<span>'+esc(whoOf(k0))+' 목소리 듣기</span></button>';
 const v2=c.vol>1&&CH.find(x=>x.vol===c.vol)===c?((S['vol'+c.vol]||{}).open||[]):[],op=cs.open&&cs.open.length?cs.open:[''];   /* 2권 첫 장에 처음 들어갈 때만 권 첫머리(story_n4.js vol2.open)를 장 첫머리 앞에 */
  v2.forEach((tx,i)=>pages.push({open:true,html:(i===0?'<div class="stCh"><small>'+vB(c.vol)+'</small>'+(VSRC[c.vol]?'<b>'+esc(VNAME[c.vol])+'</b>':'')+'</div>':'')+'<p class="stTx">'+esc(tx)+'</p>'+(VSRC[c.vol]&&i===v2.length-1?'<p class="volSrc">'+esc(VSRC[c.vol])+'</p>':'')}));op.forEach((tx,i)=>pages.push({open:true,voice:i===0,html:(i===0?chHead:'')+(tx?'<p class="stTx">'+esc(tx)+'</p>':'')+(i===0?vBtn:'')}))
 return pages}
/* 이야기 이어 읽기: 그 장 첫머리 쪽들 + 마지막 쪽에 오늘 남긴 말 한 줄(png ST1) · 다 읽으면 내 책에 첫머리가 열림 */
async function storyCont(){const c=CH.find(x=>x.id===ST.storyDue);if(!c){delete ST.storyDue;save();return home()}
 homeStop();const pages=openPages(c),td=LIVE.today(),kk=c.ks.filter(k=>passed(k)&&ST.s[k]).sort((a,b)=>ST.s[a].n<ST.s[b].n?-1:ST.s[a].n>ST.s[b].n?1:0),k1=kk.filter(k=>ST.s[k].n===td).pop()||kk.pop();
 if(k1){const x=sent(k1),pg=pages[pages.length-1];pages[pages.length-1]=Object.assign({},pg,{html:pg.html+'<p class="stTx stUp"><b>'+(ST.s[k1].n===td?'오늘':'이 장에서')+' 하나가 늘었어요.</b></p><div class="stKept"><b class="jp" lang="ja">'+esc(x.me.jp)+'</b><span>'+esc(x.me.ko)+'</span></div>'})}
 const r=await pageFlow(pages,()=>c.lab+' 이야기','홈으로',pg=>{const b=$('stBody').querySelector('.stVoice');if(b)b.onclick=e=>{e.stopPropagation();plPlay([{id:b.dataset.a,el:b}])}},true);
 if(r==='go'){ST.book.open[c.id]=1;delete ST.storyDue;save()}
 return home()}
/* 아래에서 올라오는 시트 한 부품(소리 도움 · 마이크 켜는 법 · 시작 자리): rows[{id?,ic?,b,s?}] · go{id,label} · link{id,label} → 누른 id | null(바깥) */
LIVE.sheet=o=>new Promise(res=>{const el=document.createElement('div');el.className='bSh';
 el.innerHTML='<div class="bShBox" role="dialog" aria-modal="true"><div class="bShGrab" aria-hidden="true"></div><h2>'+esc(o.title)+'</h2>'+(o.sub?'<p class="bShSub">'+esc(o.sub)+'</p>':'')
  +(o.rows||[]).map(r=>(r.id?'<button type="button" data-id="'+esc(r.id)+'"':'<div')+' class="bShRow">'+(r.ic?'<span class="ic" aria-hidden="true">'+r.ic+'</span>':'')+'<span class="t"><b>'+esc(r.b)+'</b>'+(r.s?'<small>'+esc(r.s)+'</small>':'')+'</span>'+(r.id?'<i class="go" aria-hidden="true">›</i></button>':'</div>')).join('')
  +(o.go?'<button type="button" class="btnMain" data-id="'+esc(o.go.id)+'">'+esc(o.go.label)+'</button>':'')
  +(o.link?'<button type="button" class="bShLnk" data-id="'+esc(o.link.id)+'"><u>'+esc(o.link.label)+'</u> ›</button>':'')+'</div>';
 $('app').append(el);const t0=performance.now();
 el.onclick=e=>{const b=e.target.closest('[data-id]');if(e.target!==el&&!b)return;if(!AUTO&&performance.now()-t0<300)return;el.remove();res(b?b.dataset.id:null)};
 if(AUTO&&o.go)setTimeout(()=>{if(el.isConnected){el.remove();res(o.go.id)}},300)});
/* 「기초는 알아요 ›」(R10 · png A1b): 1권 · 2권 · 장 골라서 하기 — 미리 골라 둔 테두리 없음 */
async function baseSheet(){const vs=vols().filter(v=>!SEP[v]),row=v=>{const cs=CH.filter(c=>c.vol===v);return {id:'v'+v,b:vS(v)+' · '+(VNAME[v]||''),s:cs.length+'장 · '+cs.slice(0,2).map(c=>c.name).join(' · ')}};
 const r=await LIVE.sheet({title:'어디서 시작할까요?',sub:'나중에 「골라서」에서 언제든 바꿔요',rows:vs.map(row),link:{id:'pick',label:'장 골라서 하기'}});
 if(r==='pick')return pickOpen();if(r&&r[0]==='v'){const v=+r.slice(1);ST.vol=v;if(v>1)ST.start=v;else delete ST.start;save();home()}}
/* 아래 띠(R8): 홈 · 골라서 · 내 기록에서만(첫날 꼴 · ?only= 는 없음) · 뒤로 가기: 골라서 · 내 기록 → 오늘 */
function tabsSync(id){const t=$('tabs');if(!t)return;const on=!ONLY&&!onb()&&(id==='home'||id==='pick'||id==='rec');t.hidden=!on;$('app').classList.toggle('tb',on);
 for(const b of t.querySelectorAll('[data-t]')){b.classList.toggle('on',b.dataset.t===id);b.setAttribute('aria-current',b.dataset.t===id?'page':'false')}const x=$('pkX');if(x)x.hidden=on}
function tabGo(t){const inTab=!!(history.state&&history.state.tab);
 if(t==='home'){if(inTab)history.back();else home();return}
 if(!inTab)try{history.pushState({tab:1},'')}catch(e){}
 if(t==='pick')pickOpen();else recOpen()}
/* 내 기록 · 설정(R9 · png E1): 기록 카드 → 권 지도 카드 → 설정 줄 여섯 */
function recOpen(){homeStop();$('map').hidden=true;$('pkSheet').hidden=true;sheetClose();
 const P=xp(),lv=lvOf(P),v=curVol(),nd=nextNode(),cv=CH.filter(x=>x.vol===v),c=(nd&&nd.c.vol===v?nd.c:null)||cv.find(x=>!x.ks.every(passed))||cv[cv.length-1]||CH[0];
 $('rcLv').textContent='레벨 '+lv;
 $('rcNums').innerHTML=[[ORDER.filter(passed).length,'알아들은 말'],[ORDER.filter(k=>R.spoken(k)).length,'소리 낸 말'],[new Set(R.due().concat(R.owe())).size,'다시 들를 말']].map(([n,t])=>'<div><b>'+n+'</b><span>'+t+'</span></div>').join('');
 $('rcWeek').innerHTML=R.week().map((d,i)=>'<span class="'+(d.on?'on':'')+(d.today?' today':'')+'">'+'월화수목금토일'[i]+'</span>').join('');
 $('rcMapT').textContent=vB(c.vol)+' 지도';$('rcMapN').textContent=(c.pn||c.vn+'장')+' / '+cv.length+(c.pn?'편':'장')+' ›';
 {const cur=nextNode();$('rcMapG').innerHTML=NODES.map((n,i)=>n.c===c?nodeGlyph(i,cur):'').join('')}
 $('rcBook').hidden=lv<2;$('rcBookV').textContent=(c.pn||c.vn+'장')+' · '+c.ks.filter(passed).length+'쪽 ›';
 recVals();show('rec');$('rcBody').scrollTop=0}
function recVals(){const r=ST.remind||{},A=LIVE.asr;
 $('rRemV').textContent=HRS[r.h]?HRS[r.h]+' · 달력':r.off?'끔':'아직';
 $('rRecV').textContent=LIVE.recMode()==='auto'?'저절로':'눌러서';
 $('rAsr').hidden=!A;if(A)$('rAsrV').textContent=(A.stored&&A.stored()==='on'?'켬':'끔')+' · 약 50MB';
 $('rHelpV').textContent=helpOn()?'켬':'끔';$('rHelp').setAttribute('aria-pressed',String(helpOn()));$('rHelpV').classList.toggle('on',helpOn());$('rFeelV').textContent=LAT.feel?'맞춤 끝':'아직 안 맞춤'}
/* 내일 약속(R6 · png A4): 오늘 남긴 말 + 도장 · 때 칩 셋 · 「달력에 넣기」 = 매일 반복 일정 파일(.ics)을 이 폰에서 만들어 내려받음(서버 · 바깥 전송 없음) */
function icsGet(h){const d=dateAt(1),ymd=''+d.getFullYear()+p2(d.getMonth()+1)+p2(d.getDate()),z=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+/,''),u=location.origin+location.pathname;
 const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//dokadoka//beat-live//KO','CALSCALE:GREGORIAN','METHOD:PUBLISH','BEGIN:VEVENT','UID:dkbeat-'+Date.now()+'@dokadoka','DTSTAMP:'+z,'DTSTART:'+ymd+'T'+p2(h)+'0000','DURATION:PT1M','RRULE:FREQ=DAILY',
  'SUMMARY:도카도카 비트 · 30초','DESCRIPTION:배운 말 30초 확인 · '+u,'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:도카도카 비트 · 30초','TRIGGER:PT0M','END:VALARM','END:VEVENT','END:VCALENDAR'];
 const txt=L.join('\r\n')+'\r\n';LIVE._ics=txt;
 try{const b=new Blob([txt],{type:'text/calendar;charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='dokadoka-beat-30s.ics';document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000)}catch(e){}}
function remindPage(k,fromSet){const x=k&&sent(k),hs=[8,12,21],nowH=new Date().getHours(),r=ST.remind||{};let h=HRS[r.h]?r.h:hs.slice().sort((a,b)=>Math.abs(a-nowH)-Math.abs(b-nowH))[0];
 $('rmGot').hidden=!x;if(x)$('rmGot').innerHTML='<small>'+((ST.s[k]||{}).n===LIVE.today()?'오늘 익힌 말':'익힌 말')+'</small><b class="jp" lang="ja">'+esc(x.me.jp)+'</b><span>'+esc(x.me.ko)+'</span><i class="rmSeal">'+(R.spoken(k)?(saidName(k)==='말함'?'말함':'소리<br>냄'):'알아<br>들음')+'</i>';
 $('rmT').innerHTML=fromSet?'매일 30초<br>달력에 넣어 둘까요?':'내일 30초면<br>이 말을 다시 들어요';$('rmNo').textContent=fromSet?'닫기':'괜찮아요';
 const paint=()=>{$('rmChips').innerHTML=hs.map(v=>'<button type="button" data-h="'+v+'" aria-pressed="'+(v===h)+'" class="'+(v===h?'on':'')+'">'+HRS[v]+'</button>').join('');$('rmGo').innerHTML='달력에 넣기<small>내일부터 '+HRS[h]+' · 30초</small>'};
 paint();show('remind');if(x)setTimeout(()=>{const e=$('rmGot').querySelector('.rmSeal');if(e){e.classList.add('hit');sfx('stamp')}},300);
 return new Promise(res=>{const t0=performance.now(),ok=()=>AUTO||performance.now()-t0>400;let tm=0;const end=v=>{clearTimeout(tm);$('rmGo').onclick=$('rmNo').onclick=$('rmChips').onclick=null;LIVE.seen('remind',true);save();res(v)};
  $('rmChips').onclick=e=>{const b=e.target.closest('[data-h]');if(b){h=+b.dataset.h;paint()}};
  $('rmGo').onclick=()=>{if(!ok())return;ST.remind={h};icsGet(h);end('cal')};
  $('rmNo').onclick=()=>{if(!ok())return;if(!fromSet)ST.remind={off:1};end('no')};
  if(AUTO)tm=setTimeout(()=>$('rmNo').onclick(),300)})}
/* 어제 말 확인 뒤 갈림(R15-2 · png B2): 「여기서 끝내도 돼요」 · 큰 단추 「새 말」 · 글 단추 「오늘은 여기까지」 → 'go' | 'home' */
function forkPage(run,c,key,ks){const chk=run.first.filter(f=>f.mode==='check'&&f.firstTry!==false),k0=ks.find(k=>chk.filter(f=>f.key===k).every(f=>f.ok)),x=k0?sent(k0):null,   /* 12-23 위 칸(연두 말)은 정말 맞힌 말만 */
 all=c.of>0&&c.n>=c.of,K=run.kind;
 const nx=K==='mix'?{lab:'섞어 묻기',sec:30,card:'<div class="fkNx"><small>다음 · 섞어 묻기 · '+esc(run.ch.lab)+'</small><span class="fkTx">배운 말을 섞어서 다시 물어요</span></div>'}
  :K==='show'?{lab:'장면 무대',sec:60,card:'<div class="fkNx"><small>다음 · 장면 무대</small><span class="fkTx">'+esc(run.ch.name)+' · 이 장의 말을 이어서 들어요</span></div>'}
  :(s=>({lab:run.redo?'이 말 한 번 더':'새 말',sec:newS(key),card:'<div class="fkNx"><small>'+(run.redo?'다시 할 말':'다음 새 말')+' · '+esc(LIVE.roleName(key))+'</small><b class="jp" lang="ja">'+esc(s.pa.jp)+'</b><span>'+esc(s.pa.ko)+'</span></div>'}))(sent(key));
 $('fkBody').innerHTML='<div class="fkGot"><small>지난 말 확인 '+(all?'✓':c.n+'/'+c.of)+'</small>'+(x?'<b class="jp" lang="ja">'+esc(x.me.jp)+'</b><span>'+esc(x.me.ko)+'</span>':'')+'</div>'
  +(chk.some(f=>(f.q||'core')==='core'&&!f.ok)?'<p class="fkNg">틀린 말은 내일 30초 확인에 다시 나와요</p>':'')   /* 검수2 🟡4: 「한 번 더 물어요」 + 「끝내도 돼요」 모순 → 다시 나오는 때만 */
  +'<h2>여기서 끝내도 돼요</h2><p class="fkSub">오늘 몫은 했어요. 더 하면 '+(K==='quiet'&&!run.redo?'새 말 하나.':nx.lab+' '+fmtS(nx.sec)+'.')+'</p>'+nx.card;
 $('fkGo').innerHTML=esc(nx.lab)+'<small>'+fmtS(nx.sec)+'</small>';show('fork');
 return new Promise(r=>{const t0=performance.now(),ok=()=>AUTO||performance.now()-t0>400;let tm=0;const end=v=>{clearTimeout(tm);$('fkGo').onclick=$('fkHome').onclick=null;r(v)};
  $('fkGo').onclick=()=>{if(ok())end('go')};$('fkHome').onclick=()=>{if(ok())end('home')};if(AUTO)tm=setTimeout(()=>end('go'),300)})}
LIVE.remind=remindPage;LIVE.rec2=recOpen;
function hToast(t){const o=document.querySelector('.hToast');if(o)o.remove();const e=document.createElement('div');e.className='hToast';e.setAttribute('role','status');e.textContent=t;$('home').append(e);setTimeout(()=>e.remove(),2600)}   /* 검수2 🟡6: 권이 바뀌면 한 줄 */

LIVE.boot=async function(){
 /* 닫기(L25): 판 도중에는 「그만할까요」를 먼저 물음(소개 화면은 바로 닫음) */
 $('xClose').onclick=()=>{if(!CUR)return;if(CUR.name==='cut'||CUR.name==='first'||Q.get('noask'))return CUR.abort();$('quit').hidden=false;CUR.pause()};
 $('qNo').onclick=()=>{$('quit').hidden=true;if(CUR)CUR.resume()};$('qYes').onclick=()=>{$('quit').hidden=true;if(CUR)CUR.abort()};
 $('hEndMore').onclick=()=>LIVE.go();
 $('hFeel').onclick=$('tFeel').onclick=()=>LIVE.openFeel();
 /* 홈 설정(5차): 학습 방법 설명 보기 켬/끔 · 이어폰 박 맞추기 */
 {const pv=()=>{$('sHelpV').textContent=helpOn()?'켬':'끔';$('sHelp').setAttribute('aria-pressed',helpOn()?'true':'false')};
  /* 12-19 검수 G7: 「말 알아듣기(약 50MB)」는 첫날 결과 대신 설정에서도 켬/끔 */
  const av=()=>{const A=LIVE.asr,v=A&&A.stored&&A.stored();$('sAsr').hidden=!A;$('sAsrV').textContent=v==='on'?'켬':'끔'};
  $('sAsr').onclick=async()=>{const A=LIVE.asr,put=t=>{$('sAsrS').textContent=t;const r=$('rAsrS');if(r){r.textContent=t;r.hidden=false}};if(!A||$('sAsr').dataset.busy)return;
   if(A.stored()==='on'){A.setPref('off');av();put('약 50MB 한 번 받기 · 소리는 폰 안에만');return}
   $('sAsr').dataset.busy=1;put('마이크를 확인해요');let ok=false;try{ok=await A.micOpen()}catch(e){}
   if(!ok){delete $('sAsr').dataset.busy;put('마이크를 쓸 수 없어요');return}
   try{A.micClose()}catch(e){}A.setPref('on');av();let got=false;
   try{got=await A.load(p=>put(p.open?'여는 중… 몇 초만요':'받는 중 '+Math.round(p.got/1048576)+' / '+Math.round(p.total/1048576)+'MB'))}catch(e){}
   delete $('sAsr').dataset.busy;put(got?'준비됐어요 · 다음 판부터 들어요':'지금은 못 받았어요 · 다음에 다시')};
  const rv=()=>{const m=LIVE.recMode();for(const b of $('sRec').querySelectorAll('[data-v]'))b.setAttribute('aria-pressed',b.dataset.v===m?'true':'false');$('sRecS').textContent=m==='auto'?'원어민 소리 뒤 저절로 녹음':'마이크를 한 번 누르면 녹음'};
  $('sRec').onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;if(b.dataset.v==='tap')ST.recTap=1;else delete ST.recTap;save();rv()};
  $('hSet').onclick=()=>{sheetClose();pv();av();rv();$('set').hidden=false};$('sClose').onclick=()=>{$('set').hidden=true};$('set').onclick=e=>{if(e.target===$('set'))$('set').hidden=true};
  $('sHelp').onclick=()=>{if(ST.noHelp)delete ST.noHelp;else ST.noHelp=1;save();pv()}}
 addEventListener('pagehide',()=>{LEAVING=true});
 addEventListener('pageshow',e=>{if(!e.persisted)return;LEAVING=false;LAT.reload();if(!CUR&&ORDER.length){home();backGo()}else if(!ORDER.length)location.reload()});   /* 뒤로 가기로 돌아옴: 값을 새로 읽고 홈을 다시 그림(자료를 못 받은 채 얼어 있었으면 새로 읽음) */
 $('hGo').onclick=()=>LIVE.go();
 $('hPa').onclick=()=>{if(homeSent)homePlay([{id:homeSent.pa.audio,el:$('hPa')}])};                 /* 상대 말풍선을 누르면 그 말의 원어민 소리 */
 $('hPa').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();$('hPa').click()}};
 $('hMePlay').onclick=()=>{if(homeSent)homePlay([{id:homeSent.me.audio,el:$('hMe')}])};             /* 「듣기」 = 내 대답 문장 소리(덩어리 줄 모두 보라) */
 $('hStrip').addEventListener('scroll',stripFade,{passive:true});
 $('hCks').onclick=e=>{const c=e.target.closest('.hCk');if(c&&c.dataset.a)homePlay([{id:c.dataset.a,el:c}])};
 $('hStrip').onclick=e=>{const b=e.target.closest('.mini');if(b&&sent(b.dataset.k))homePlay([{id:sent(b.dataset.k).me.audio,el:b}])};
 /* ≡ 판(12-19): 열기 · ✕ · 바깥 · 뒤로 가기. 판 안 단추는 판을 닫고 전처럼 */
 $('hMenu').onclick=()=>sheetOpen();$('hPips').onclick=()=>tabGo('pick');   /* 12-22 R8: 문장 점 = 「골라서」 칸 */
 $('tabs').onclick=e=>{const b=e.target.closest('[data-t]');if(b)tabGo(b.dataset.t)};
 addEventListener('popstate',()=>{if(history.state&&history.state.tab)return;const on=document.querySelector('.scr.on');if(on&&(on.id==='pick'||on.id==='rec')&&!CUR)home()});   /* 안드로이드 뒤로: 골라서 · 내 기록 → 오늘 */
 $('hFPa').onclick=()=>LIVE.go();$('hFBase').onclick=()=>baseSheet();$('hFPick').onclick=()=>pickOpen();$('pkRand').onclick=()=>pickRand();$('hStory').onclick=()=>storyCont();
 $('rcMapN').onclick=()=>mapOpen();$('rcBook').onclick=()=>bookOpen();$('rRem').onclick=async()=>{await remindPage(null,true);recOpen()};
 $('rRec').onclick=()=>{if(LIVE.recMode()==='auto')ST.recTap=1;else delete ST.recTap;save();recVals()};$('rHelp').onclick=()=>{if(ST.noHelp)delete ST.noHelp;else ST.noHelp=1;save();recVals()};
 $('rFeel').onclick=()=>LIVE.openFeel();$('rAsr').onclick=async()=>{const f=$('sAsr').onclick;if(f){const p=f();$('rAsrS').hidden=false;await p}recVals()};
 $('hChap').onclick=e=>{if(!e.target.closest('.hVolB'))return;const vs=vols(),nv=vs[(vs.indexOf(curVol())+1)%vs.length];ST.vol=nv;save();home();hToast(vB(nv)+(nv===5?'로':'으로')+' 바꿨어요 · 왼쪽 위 「'+vS(nv)+'」'+(nv===5?'를':'을')+' 누르면 다른 책')};   /* 12-19 검수 Y3: 홈 「n권」 표 = 다른 권으로 */$('hShX').onclick=()=>sheetClose();$('hSheet').onclick=e=>{if(e.target===$('hSheet'))sheetClose()};
 addEventListener('popstate',()=>{const m=$('hSheet');if(!m.hidden){m.hidden=true;m.classList.remove('on');$('hMenu').setAttribute('aria-expanded','false')}});
 $('hMap').onclick=e=>{if(!e.target.closest('#hMapAll'))$('hMapAll').click()};
 /* 12-18: 내 책 · 지도 */
 $('hBook').onclick=()=>{sheetClose();bookOpen()};$('bkX').onclick=()=>{if(BK)bookView(null);else home()};
 $('bkBody').onclick=e=>{const sp=e.target.closest('.bkSp');if(sp&&!sp.disabled)return bookView(sp.dataset.c);
  {const n=e.target.closest('.pgN'),my=e.target.closest('.pgMy');if(n)return plPlay([{id:n.dataset.a,el:n}]);if(my){VOICE.buf(my.dataset.v).then(b=>{if(b)plPlay([{id:b,el:my}])});return}}   /* 내 목소리 · 원어민 따로 듣기 */const pg=e.target.closest('.pgPlay');if(pg){const a=pg.closest('.bkPg'),k=a.dataset.k,x=sent(k);plPlay([{id:x.pa.audio,el:a.querySelector('.pgDl.pa')},{id:x.me.audio,el:a.querySelector('.pgDl.me')}]).then(ok=>{if(ok){ST.book.read[k]=1;save();a.classList.add('read')}});return}
  if(e.target.closest('.pgAll')){const c=CH.find(x=>x.id===BK),parts=[];for(const k of c.ks.filter(passed)){const a=$('bkBody').querySelector('.bkPg[data-k="'+k+'"]'),x=sent(k);parts.push({id:x.pa.audio,el:a&&a.querySelector('.pgDl.pa')},{id:x.me.audio,el:a&&a.querySelector('.pgDl.me'),gap:.9})}plPlay(parts)}};
 $('hPick').onclick=()=>{sheetClose();pickOpen()};$('hRand').onclick=()=>{sheetClose();pickRand()};$('pkX').onclick=()=>home();
 $('pkBody').onclick=e=>{const b=e.target.closest('.pkRow');if(b)pickSheet(b.dataset.k,'')};
 $('pkSheet').onclick=e=>{if(e.target===$('pkSheet'))$('pkSheet').hidden=true;const b=e.target.closest('[data-w]');if(!b)return;pickGo(b.dataset.w)};$('pkClose').onclick=()=>{$('pkSheet').hidden=true};
 $('hMapAll').onclick=()=>{sheetClose();mapOpen()};$('mapX').onclick=()=>{$('map').hidden=true};$('map').onclick=e=>{if(e.target===$('map'))$('map').hidden=true;const n=e.target.closest('.nd');if(n&&!n.disabled)nodeAt(+n.dataset.i)};
 $('hList').onscroll=listFade;$('hList').onclick=e=>{const b=e.target.closest('.hLi');if(b){const x=sent(b.dataset.k);homePlay([{id:x.pa.audio,el:b},{id:x.me.audio,el:b}])}};
 addEventListener('resize',()=>{if($('home').classList.contains('on'))fitHero()});
 try{const [Cs,J,X]=await Promise.all([Promise.all(BUNDLES.map(b=>getJ(b.curri))),LIVE.dat(),LIVE.extra(),LIVE.bcLoad&&LIVE.bcLoad()]);   /* 12-22 bcLoad = 쌓기 곡 박 자료(시간 · 앞 글 · 못 받아도 그대로) */EX=X||{};
  const scs=Cs.flatMap((C,i)=>C.scenes.map(s=>Object.assign({vol:BUNDLES[i].vol},s)));   /* 1권 장면 뒤에 2권 장면(자료 순서 그대로) */
  ADS=scs.filter(s=>s.vol===4);SCN=scs.filter(s=>s.vol!==4).sort((a,b)=>a.vol-b.vol||(TRAVEL.indexOf(a.id)+99)%99-(TRAVEL.indexOf(b.id)+99)%99);{const i=SCN.findIndex(s=>s.id===Q.get('scene'));if(i>0)SCN=SCN.slice(i).concat(SCN.slice(0,i))}
  ITEMS=Object.assign({},...Cs.map(C=>C.items));ROLE=Object.assign({},...Cs.map(C=>C.roles||{}));ORDER=SCN.flatMap(s=>s.ks);for(const k of ORDER.concat(ADS.flatMap(s=>s.ks)))TXT[k]=J[k];LIVE.adCh=Cs[3].ad;
  VOICE.init();buildMap();if(ST.lvSeen==null){ST.lvSeen=R.level();ST.lvSnap=rankSnap();save()}}   /* 옛 기록: 지금 점으로 센 레벨을 조용히 넣음(레벨업 화면 안 띄움 · §6) */
 catch(e){if(LEAVING)return;console.error(e);$('hChap').textContent='자료를 못 받았어요. 다시 열어 주세요.';show('home');
  if(onb()){$('hHero').hidden=true;$('hFirst').hidden=true;$('hFLinks').hidden=true;$('hNote').hidden=true;$('hEnd').hidden=true;$('hGo').hidden=false;$('hGo').classList.add('plan');$('hGo').innerHTML='<span class="hGoT">인터넷이 끊겼어요</span><small class="hGoS">다시 받기</small>';$('hGo').onclick=()=>location.reload()}   /* 12-22 R11 */
  return}
 home();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{fitHero()});
 if(Q.get('pilotlog'))pilotTable();
 document.body.dataset.ready=1;
 if(backGo())return;
 /* 12-22 R1: 처음 온 사람도 저절로 시작하지 않음 — home() 이 첫날 꼴(머리글 · 큰 단추 「▶ 들어 보기」 하나)을 그림 */};
})();
