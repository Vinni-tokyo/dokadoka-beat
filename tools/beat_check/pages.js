// 점검할 페이지 목록 — 새 페이지가 생기면 여기 한 곳만 고친다.
// game:true  = 판(고르기 → 듣기 → 치기 → 결과)을 돌려 패드 글 겹침·표현 칸 넘침까지 본다
// pad        = 패드 안 글 상자(서로 겹치면 안 되고 패드 밖으로 잘리면 안 됨)
// board      = 위 표현 칸 글(칸 너비를 넘으면 안 됨)
// pop        = 판정 팝을 띄울 때 pop() 에 넘길 값(가장 큰 팝)
// song       = 시험 곡(곡 id 또는 뜻 한국어에 들어 있는 낱말 · 없으면 첫 곡) — 4덩어리 긴 곡이 가장 빡빡하다
// late       = 늦은 탭 시험(full · 본편 엔진 판 · 늦음 300/480ms 에 두 반복 뒤 모두 perfect · 지연 보정이 늦음 근처로)
// hold       = 길게→떼기 음표 시험(?dev=1 의 test-offbeat 곡)
// sw         = 서비스 워커가 붙어야 하는 페이지
// live       = 판 도중 계속 커져야 하는 값(효과 시계 등 · 페이지 안 전역 식) — 멈추면 실패
// stageMin   = [무대 상자, 화면 높이 비율] 판 화면에서 무대가 이보다 작으면 실패(12-04 야구 무대가 200px 로 줄었던 고장)
// pre        = 페이지를 연 뒤 먼저 돌릴 식(예: 언어 고르기 setLang('en'))
// popVisual  = 판정 팝이 패드 크기에 맞춰 줄어 그려지는 페이지(겹침을 그려진 상자로 잼 · 아니면 레이아웃 상자)
// shots      = ?shot= 장면 고정 주소로 띄워 잴 화면 [{ q: 주소 값, root: 화면 상자, play: 판 화면이면 패드·표현 칸도, qs: 이 장면만 쓸 덧붙일 주소, warn: 알리기만, ready: SHOT_READY 기다림, on: 이 선택자가 생길 때까지 기다림, ignore: 뺄 겹침(정규식), settle: 이 요소가 보이고 장면 안 움직임이 다 끝난 뒤 잼(결과 도장처럼 늦게 시작하는 움직임 · 상한 8초) }]
// shotQs     = 장면마다 바꿔 볼 덧붙일 주소(빈 값 = 기본 · 'set=…' · 'song=…') · shotReady = window.SHOT_READY===1 을 기다린 뒤 잼 · shotWarn = 장면 문제를 경고로만(시험판)
module.exports = [
  { name: 'beat',     file: 'beat-game/index.html',    game: true, sw: true, hold: true, late: true,
    pad: ['#pop', '#popc', '#padSay', '#padJp', '#padHint', '#go'],
    board: ['#mean', '#lchunks .cj', '#lchunks .cs', '#lchunks .ck'],
    pop: ['perfect', 'PERFECT', '12 COMBO'], popVisual: true, song: '반납구' },   // 팝을 패드 높이 32% 로 눌러 그림 → 그려진 상자로 잼
  { name: 'baseball', file: 'beat-game/baseball.html', game: true, sw: true,
    pad: ['#pop', '#popc', '#say', '#sayjp', '#hint', '#go'],
    board: ['#bmean', '.cell .jp', '.cell .ks', '.cell .ko'],
    pop: ['perfect', '홈런!', '12 COMBO'], song: '반납구', live: 'FX', stageMin: ['#stagew', 0.33] },   // FX = 효과 시계(히트스톱·슬로·조각)
  // 말 리듬 샘플(c8 세션 · 30c7cb3): 본 비트·야구와 같은 상자 · 곡은 chant/rich/charts_talk.json 첫 곡 · 저장 칸 dkbeat.rich.*
  { name: 'tbeat',    file: 'beat-game/chant/talk_beat.html', game: true, sw: true,
    pad: ['#pop', '#popc', '#padSay', '#padJp', '#padHint', '#go'],
    board: ['#mean', '#lchunks .cj', '#lchunks .cs', '#lchunks .ck'],
    pop: ['perfect', 'PERFECT', '12 COMBO'], popVisual: true },
  { name: 'tbb',      file: 'beat-game/chant/talk_bb.html', game: true, sw: true,
    pad: ['#pop', '#popc', '#say', '#sayjp', '#hint', '#go'],
    board: ['#bmean', '.cell .jp', '.cell .ks', '.cell .ko'],
    pop: ['perfect', '홈런!', '12 COMBO'], live: 'FX', stageMin: ['#stagew', 0.33] },
  { name: 'brush',    file: 'beat-game/brush.html',    game: true, sw: true,
    pad: ['#pop', '#lamps', '#padk', '#padh', '#go'],
    board: ['#mean'],
    pop: ['perfect', 'PERFECT'], song: '반납구' },
  { name: 'stage',    file: 'beat-game/stage.html',    tail: 'play=classic', game: true, sw: true, hold: true, late: true,   // 스테이지 모드(웹 세션 · 본편 엔진) — 공개 전엔 파일이 없어 생략됨 · [st46] 기본이 랠리가 된 뒤 이 줄의 장면은 모두 예전 화면(play=classic)으로 — face_·big_·land_ 장면은 꼬리와 상관없이 랠리
    pad: ['#pop', '#popc', '#padSay', '#padJp', '#padHint', '#go'],
    board: ['#mean', '#lchunks .cj', '#lchunks .cs', '#lchunks .ck'],
    pop: ['perfect', 'PERFECT', '12 COMBO'], popVisual: true, song: '반납구',
    shots: [{ q: 'inter', root: '#inter' }, { q: 'inter2', root: '#inter' }, { q: 'stageend', root: '#sres' },   // 막간(결과 1.15초·예고 0.9초) · 스테이지 결과
      // 여정(st2): 지도 · 중간 점검 문제 · 보스 · 하트 0 · 막간 실패 — 12-04 첫 판 경고 0 이라 막는 점검 · 점검 팝 #cPop 이 흐려진 보기(.copt)를 덮는 것은 의도
      ...[['map', '#map'], ['check1', '#chk'], ['check1ok', '#chk'], ['check2no', '#chk'], ['check3', '#chk'], ['checkend', '#chk'], ['bossq', '#chk'], ['boss', '#bossIn'], ['bossre', '#bossIn'], ['bossclear', '#bossEnd'], ['heart0', '#h0'], ['heart0boss', '#h0'], ['interfail', '#inter']]
        .map(([q, root]) => ({ q, root, ready: true, qs: [''], ignore: ['겹침 .*#cPop×\\.copt', '겹침 .*\\.copt×#cPop'] })),
      // 개인 여정 1단계(st2e · mem.js): 장 간판 · 간판 전체 · 다시 들를 곳 없음/있음 · 복습 판 · 복습 끝 · 스테이지 결과 말 · 간판 가장 긴 것
      ...[['sign', '#map'], ['signall', '#jSign'], ['due0', '#map'], ['duepl', '#inter'], ['duerun', '#playv'], ['dueend', '#bossEnd'], ['sres', '#sres'], ['signmax', '#map'], ['mapsel', '#map'], ['mapsheet', '#mSheet'], ['interfirst', '#inter'], ['pausej', '#pause']]   // [st64] 말 수첩: 넘은 판 고름 · 도장 칸 쪽지
        .map(([q, root]) => ({ q, root, ready: true, qs: [''] })),
      // 마주 보기 · 말 건네기(st2y · FACE_MODE_SPEC 12-08 · 대화 곡 · 주소 꼬리 play=face): 들어가기 · A/B 듣기·치기 · 탁·날아감·놓침 · 누르기·떼기 · 반응 3단 · 끝마디 · 결과 · 전화 곡 두 칸 · 작은 화면
      ...['face_in', 'face_al', 'face_at', 'face_bl', 'face_bt', 'face_hit', 'face_fly', 'face_miss', 'face_hold', 'face_rel', 'face_r3', 'face_r2', 'face_r1', 'face_end', 'face_tel_al', 'face_tel_bt', 'face_min']
        .map(q => ({ q, root: '#playv', play: true, ready: true, qs: [''] })),
      // 마주 보기 큰 무대(st2y 2차 · 덧붙임 A · 패드 칸 없음 · 화면 전체가 치는 곳): 같은 순간의 큰 무대 이름 · 시작 전 · 누른 프레임 · 전화 곡 · 곡 도중 돌림(멈춤 + 「▶ 이어 하기」)
      //   가로 장면(land_al … land_tel_bt)은 이 점검이 세로 9크기만 돌려서 여기 넣지 않음 — 가로 크기를 점검에 더하면 같은 이름으로 열림(stage.html?shot=land_at)
      ...['big_al', 'big_at', 'big_bt', 'big_hit', 'big_hold', 'big_rel', 'big_r3', 'big_end', 'big_min_at', 'big_min_bt', 'big_idle', 'big_press', 'big_tel_bt', 'land_turn']
        .map(q => ({ q, root: '#playv', play: true, ready: true, qs: [''] })),
      // 마주 보기 라켓 랠리(st30 · 덧붙임 B): 상대 침 · 바닥 튐 · PERFECT 멈춤 · 나가는 공 · 상대 받음 · 한 공 랠리 · GOOD 높은 호 · BAD 일찍/늦게 · 안 침 · 헛스윙 · 서브 놓음/튐 · 듣기 흐린 공 · 얹고 버팀 · 퍼 올림 · 전화 곡 · 작은 화면
      //   가로 장면(land_rk_bounce · land_rk_fly · land_rk_hold · land_low_rk_good)은 위와 같은 까닭으로 여기 넣지 않음
      ...['send', 'bounce', 'hit', 'fly', 'recv', 'keep', 'good', 'early', 'late', 'miss', 'whiff', 'serve', 'sbounce', 'ghost', 'hold', 'scoop'].map(k => 'face_rk_' + k).concat(['face_tel_rk_fly', 'big_min_rk_good'])
        .map(q => ({ q, root: '#playv', play: true, ready: true, qs: [''] })),
      // 벽 랠리(st32 · 스쿼시처럼 벽 거쳐 오는 공): 벽에 맞는 순간(벽 자국) — 기본 구도(뒤 벽) · 견줄 구도(주소 꼬리 wall=side)
      { q: 'face_rk_wall', root: '#playv', play: true, ready: true, qs: ['', 'wall=side'] },
      // 끝에서 오는 공(st33 · 새 기본 구도 rally=edge): 상대 말 공(오른쪽 끝에서) · 내 말 공(왼쪽 끝에서 · 내가 돌아섬) · 전화 곡 — 벽 구도는 꼬리 wall=back 으로 한 번 더
      ...['face_rk_edge', 'face_rk_edgeb', 'face_tel_rk_edge'].map(q => ({ q, root: '#playv', play: true, ready: true, qs: [''] })),
      { q: 'face_rk_wall', root: '#playv', play: true, ready: true, qs: ['wall=back'] },
      // 땅에서 쏘아 올린 공(st34 · 새 기본 rally=arc — 위 face_rk_edge·edgeb 가 이제 이 길): 발사 순간 · st33 길은 꼬리 rally=edge 로 한 번 더
      { q: 'face_rk_send', root: '#playv', play: true, ready: true, qs: ['rally=arc'] },
      ...['face_rk_edge', 'face_rk_edgeb'].map(q => ({ q, root: '#playv', play: true, ready: true, qs: ['rally=edge'] })),
      // 원근 랠리(st41 · 새 기본 rally=deep): 옆에서 오는 공 · 치는 순간 · 안쪽 깊은 곳으로 날아감 · 보통 공 미리 누름(모음) · 보통 공 파워샷 · 개구리 들어옴(도약)/친 직후/지나감
      ...['deep_in', 'deep_hit', 'deep_fly', 'charge', 'psmash', 'frog_in', 'frog_hit', 'frog_pass'].map(k => 'face_rk_' + k)
        .map(q => ({ q, root: '#playv', play: true, ready: true, qs: [''] })),
      // 진짜 랠리(st43 · 상대와 주고받기 · 게임 중 뒷모습 · 위 띠 한두 줄): 상대가 쳐 보내는 순간 · 공이 나에게 오는 중 · 내가 친 공이 상대에게 가는 중 · 좁은 간격(연타 공)
      ...['rally_send', 'rally_mid', 'rally_back', 'rally_short'].map(k => 'face_rk_' + k)
        .map(q => ({ q, root: '#playv', play: true, ready: true, qs: [''] })),
      // 전화 곡 원근 랠리(st44 · 통화 창 대신 코트 깊은 곳에 친구 · 둘 다 귀에 휴대폰 · 거리 배경): 쳐 보냄 · 오는 중 · 내가 친 공
      ...['rally_send', 'rally_mid', 'rally_back'].map(k => 'face_tel_rk_' + k)
        .map(q => ({ q, root: '#playv', play: true, ready: true, qs: [''] })),
      // [st52] 좌우로 뛰며 받기(시제품 · 꼬리 move=1): 왼쪽·가운데·오른쪽 준비 · 뛰어가는 중 · 백핸드 친 직후 · 포 → 백 바꾸는 중
      ...['left', 'center', 'right', 'run', 'back', 'switch', 'partner_l', 'partner_r', 'partner_smash'].map(k => 'face_rk_move_' + k)
        .map(q => ({ q, root: '#playv', play: true, ready: true, qs: ['move=1'] })),
      //   자연 오브제(덤 · 종류마다 지나감 · 맞힌 뒤 낱말) · 셔틀콕(날아옴 · 맞는 순간 · 리프팅 · 헛침) · 결과 보너스(맞힘 · 못 맞힘)
      ...['frog', 'bird', 'cat', 'dog', 'petal', 'leaf', 'fly', 'hit'].map(k => 'face_rk_critter_' + k).concat(['fly', 'hit', 'lift', 'drop'].map(k => 'face_rk_shuttle_' + k))
        .map(q => ({ q, root: '#playv', play: true, ready: true, qs: ['move=1'] })),
      // [st55] 방향 조작(왼쪽·오른쪽 겨눔 · 파워샷 겨눔) · 찬스 공 · 결정타 「得点!」 · 그 뒤 주우러 감
      ...['aim_l', 'aim_r', 'aim_power', 'chance', 'winner', 'winner_after'].map(k => 'face_rk_' + k)
        .map(q => ({ q, root: '#playv', play: true, ready: true, qs: ['move=1'] })),
      // [st55] 불꽃볼 단계 글 「꾹!」→「꾹~」→「떼!」(기본판 · move=1 둘 다)
      ...['pw_press', 'pw_hold', 'pw_release'].map(k => 'face_rk_' + k)
        .map(q => ({ q, root: '#playv', play: true, ready: true, qs: ['', 'move=1'] })),
      // [st56] 점수판(move=1): 경기 중 · 매치 포인트(마지막 랠리) · 실점 순간 · 상대 2연속(GOOD 도 OK) · 지친 상대 · 결과 승·패
      ...['score', 'score_mp', 'score_lose', 'score_gk', 'score_tired'].map(k => 'face_rk_' + k)
        .map(q => ({ q, root: '#playv', play: true, ready: true, qs: ['move=1'] })),
      ...['score_res_w', 'score_res_l'].map(k => ({ q: 'face_rk_' + k, root: '#result', ready: true, settle: '#rstamp', qs: ['move=1'], ignore: ['겹침 \\.sub×#rbig'] })),
      // [st58] 상대가 미리 지킴: 같은 쪽 끝으로 두 번 보낸 뒤 쉬는 마디에 상대가 그쪽으로 한 걸음 치우쳐 선 모습
      { q: 'face_rk_lean', root: '#playv', play: true, ready: true, qs: ['move=1'] },
      // [st57] 연습장(꼬리 practice=1): 칩 고르기(친 뒤 오차 숫자) · 불꽃볼(꾹! + 손가락) · 섞기(자연 친구·개구리·찬스)
      // [st58] 연습장 공 빠르기: 느린 공(높은 로브) · 빠른 공(낮은 드라이브)이 날아오는 중
      ...['practice_pick', 'practice_pw', 'practice_mix', 'practice_lob', 'practice_drive'].map(k => ({ q: 'face_rk_' + k, root: '#playv', play: true, ready: true, qs: ['practice=1', 'practice=1&lang=en'] })),
      ...['res', 'res0'].map(k => ({ q: 'face_rk_critter_' + k, root: '#result', ready: true, settle: '#rstamp', qs: ['move=1'], ignore: ['겹침 \\.sub×#rbig'] })),
      { q: 'face_res', root: '#result', ready: true, settle: '#rstamp', qs: [''], ignore: ['겹침 \\.sub×#rbig'] }],   // 결과 화면의 64px 큰 숫자 글자 상자가 윗줄을 4px 넘는 것(마주 보기와 무관 · 그림은 안 겹침)
    shotQs: ['', 'set=n4-gr-inyou', 'lang=en'] },   // 기본(유키와 보낸 토요일) · 10곡 세트 · 영어 화면(12-05)
  // [st46] 랠리 = 모든 곡의 기본 놀이(꼬리 없이 연 stage.html): 판 화면(한 곡 · 반납구) + 장면 고정 — 여정 곡 치는 중 · 여정 곡 듣기 마디 · 보스 곡 · 다시 들를 곳 판 · 한 곡만(식당) · 한 곡만 끝마디 · 결과
  { name: 'stage_rl', file: 'beat-game/stage.html',    game: true, sw: true,
    pad: ['#pop', '#popc', '#padSay', '#padJp', '#padHint', '#go'],
    board: ['#mean', '#lchunks .cj', '#lchunks .cs', '#lchunks .ck'],
    pop: ['perfect', 'PERFECT', '12 COMBO'], popVisual: true, song: '반납구',
    shots: [...['rlj', 'rljc', 'rlboss', 'rldue', 'rlone', 'rlend'].map(q => ({ q, root: '#playv', play: true, ready: true, qs: ['', 'move=0'] })),   // [st60] 기본 = 뛰는 랠리(점수판·달리기) · 예전 모양은 move=0
      { q: 'rlres', root: '#result', ready: true, settle: '#rstamp', qs: ['', 'move=0'], ignore: ['겹침 \\.sub×#rbig'] }] },   // 결과 화면 큰 숫자 글자 상자(face_res 와 같은 까닭)
  { name: 'v10',      file: 'beat-game/v10.html',      game: true, sw: true, hold: true, late: true,   // 새 판 시험(웹 세션 · 4막) — 상자 id 는 본편과 같음 · 4막 장면 고정 주소는 아직 없음
    pad: ['#pop', '#popc', '#padSay', '#padJp', '#padHint', '#go'],
    board: ['#mean', '#lchunks .cj', '#lchunks .cs', '#lchunks .ck'],
    pop: ['perfect', 'PERFECT', '12 COMBO'], popVisual: true, song: '반납구',
    shotReady: true, shotWarn: true,   // 시험판이라 장면 겹침은 경고만 · ?shot= 장면은 가짜 시계 · window.SHOT_READY===1 뒤 잼 · 판정 팝은 글자 말고 상자 자리로
    shots: [{ q: 'act2', root: '#playv', play: true, qs: ['', 'song=ja-n5-sit-shokudou-02', 'song=ja-n5-top-mainichi-06', 'song=ja-n5-sit-hajimete-05', 'run=0'] },
            { q: 'act3', root: '#playv', play: true }, { q: 'act4', root: '#playv', play: true },
            { q: 'actchg', root: '#playv', play: true }, { q: 'star', root: '#playv', play: true },
            { q: 'v10end', root: '#result' }],   // 막 2·3·파이널 첫 치기 마디 · 막 바뀜 · ★ 팝 · 결과
    shotQs: ['', 'song=ja-n5-sit-shokudou-02', 'song=ja-n5-top-mainichi-06', 'song=ja-n5-sit-hajimete-05'] },   // 기본(토요일 영화) · 160BPM 막 4 · 가장 긴 일본어 막 3 · 합치기 막 3
  { name: 'v10_4막',  file: 'beat-game/v10.html',      game: true, hold: false,   // 같은 판 · 4막 음원이 있는 곡(act_audio/) — 막마다 음표가 달라지는 판
    pad: ['#pop', '#popc', '#padSay', '#padJp', '#padHint', '#go'],
    board: ['#mean', '#lchunks .cj', '#lchunks .cs', '#lchunks .ck'],
    pop: ['perfect', 'PERFECT', '12 COMBO'], popVisual: true, song: 'ja-n5-story-doyoubi-01' },
  { name: 'ml_ja',    file: 'beat-game/ml.html',       game: true, sw: true, late: true, pre: "setLang('ja')",   // 다국어 샘플(웹 세션 · 본편 엔진) — 언어마다 첫 곡
    pad: ['#pop', '#popc', '#padSay', '#padJp', '#padHint', '#go'],
    board: ['#mean', '#lchunks .cj', '#lchunks .cs', '#lchunks .ck'],
    pop: ['perfect', 'PERFECT', '12 COMBO'], popVisual: true },
  { name: 'ml_en',    file: 'beat-game/ml.html',       game: true, pre: "setLang('en')",   // 다국어 샘플(웹 세션 · 본편 엔진) — 언어마다 첫 곡
    pad: ['#pop', '#popc', '#padSay', '#padJp', '#padHint', '#go'],
    board: ['#mean', '#lchunks .cj', '#lchunks .cs', '#lchunks .ck'],
    pop: ['perfect', 'PERFECT', '12 COMBO'], popVisual: true },
  { name: 'ml_zh',    file: 'beat-game/ml.html',       game: true, pre: "setLang('zh')",   // 다국어 샘플(웹 세션 · 본편 엔진) — 언어마다 첫 곡
    pad: ['#pop', '#popc', '#padSay', '#padJp', '#padHint', '#go'],
    board: ['#mean', '#lchunks .cj', '#lchunks .cs', '#lchunks .ck'],
    pop: ['perfect', 'PERFECT', '12 COMBO'], popVisual: true },
  { name: 'ml_ko',    file: 'beat-game/ml.html',       game: true, pre: "setLang('ko')",   // 다국어 샘플(웹 세션 · 본편 엔진) — 언어마다 첫 곡
    pad: ['#pop', '#popc', '#padSay', '#padJp', '#padHint', '#go'],
    board: ['#mean', '#lchunks .cj', '#lchunks .cs', '#lchunks .ck'],
    pop: ['perfect', 'PERFECT', '12 COMBO'], popVisual: true },
  // 한국어 학습 시제품(일본인·영어권 · 12-16 · ml.html 엔진 그대로 · 한국어 6곡 고정 · 화면 글 일본어 / lang=en 영어) — 홈에 안 이음 · 서비스 워커 줄 없음 · 저장 칸 dkbeat.koproto.*
  ...[['ko_ja', ''], ['ko_en', 'lang=en']].map(([name, tail]) => ({ name, file: 'beat-game/proto/ko.html', tail, game: true,
    pad: ['#pop', '#popc', '#padSay', '#padJp', '#padHint', '#go'],
    board: ['#mean', '#lchunks .cj', '#lchunks .cs', '#lchunks .ck'],
    pop: ['perfect', 'PERFECT', '12 COMBO'], popVisual: true })),
  { name: 'feel_lab', file: 'beat-game/lab/feel_lab.html', game: false, sw: true },
  { name: 'talk',     file: 'beat-game/talk.html',     game: false, sw: true,   // 💬 말 리듬(챈트 c8 세션 · 정식 판 12-04) — ?shot= 은 소리 없이 가짜 시각 · 저장 안 씀 · pwa.js 줄 들어옴(6fd51dd)
    shots: [['pick', '#pick'], ['play', '#play'], ['res', '#res']].map(([q, root]) => ({ q, root, on: root + '.on' + (q === 'pick' ? ' .song' : '') })) },   // SHOT_READY 가 없어 장면 화면에 .on 이 붙을 때까지 기다림(요청: SHOT_READY)
  { name: 'home',     file: 'beat-game/home.html',     game: false, sw: true,   // 타이틀 + 홈 1단계(앱 세션 · HOME_SPEC_v1) — 판 없음 · 장면 고정 ?shot= 은 가짜 기록·움직임 멈춤
    shots: [['title', '#title'], ['empty', '#home'], ['mid', '#home'], ['done', '#home'], ['broken', '#home'], ['last', '#home'], ['set', '#set'], ['help', '#help'], ['record', '#record'],
            ['first1', '#first'], ['first2', '#first'],   /* h58 첫 실행 물음 둘 */ ['say', '#home'], ['offpre', '#set'], ['offing', '#set'], ['offok', '#set'], ['move', '#move'], ['moveask', '#mvAsk']]
      .map(([q, root]) => ({ q, root, ready: true })), shotQs: ['', 'lang=en'] },   // 첫날 · 진행 중 · 달성(도장) · 끊김+인터넷 없음 띠 · 여정 안 한 사람 · 설정 · 도움말 · 첫 실행 여섯 물음(12-05 설명 말·배울 말·수준·목표·하루 길이·알림) · 「할 수 있는 말 21」 · 설정 「여정 소리 받아 두기」 받기 전·받는 중·다 받음(12-04 APP_OFFLINE) · 장면마다 한국어·영어(lang=en) 두 번(12-05)
  { name: 'book',     file: 'beat-game/book.html',     game: false, sw: true,   // 📖 동화 한 쪽(앱 세션 · 12-05 笠地蔵 끝 다섯 문장) — ?shot= 은 소리 없이 가짜 시각 · 홈 「동화 한 쪽」 줄 입구 · 책장(bk5)부터
    shots: [['shelf', '#shelf'], ['cover', '#cover'], ['resp', '#stage'], ['act2', '#stage'], ['result', '#result']].map(([q, root]) => ({ q, root, ready: true })), shotQs: ['', 'lang=en'],
    shotWarn: '시험판 · stage.html 합치기는 REQUEST_BOOK_2026-12-05 로 웹 세션에 요청' },   // 책장 · 표지 · 1막 치기 · 2막 통째 · 결과 · 한국어·영어 두 번
  { name: 'mini',     file: 'beat-game/mini.html',     game: false, sw: true },   // 🎮 미니 게임 고르기(앱 세션 · 12-05 메뉴 재정리) — 홈 줄에서 들어와 야구·먹의 박자로 가는 한 장 · 판 없음 · 저장 안 함
];
// 폰 화면 크기(CSS px · 주소창·시스템 바를 뺀 높이). 앞의 것이 처음 여는 크기.
module.exports.SIZES = [[360,560],[360,640],[375,600],[390,664],[393,700],[412,732],[412,760],[412,800],[390,844]];
