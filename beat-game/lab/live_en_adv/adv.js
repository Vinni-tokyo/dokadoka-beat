/* 도카도카 비트 · 고급 영어(Advanced) 시제품 — adv.js   2026-12-23 (dokabeat-game-engineer)
   설계: docs wip/live_en_adv/FLOW_DESIGN_2026-12-23.md 2판(§2 하루 흐름 · §3-2 고르기 판정 · §3-4 · §5 간격 복습 · §8) — 사용자 결정 12-23: 초점(F) 판은 뺌 · 단원 U1 R · U2 R · U3 C · 실전 맛보기 칸은 숨김(자료 없음).
   ../live_en/en.js 사본에서 출발: core.js(판 껍데기 · 시계 · 지연 보정) · g_rally.js(리듬 따라 말하기) · g_intro.js(첫 듣기) 를 고치지 않고 훅으로만 씀
     core 훅: LIVE._runMod · LIVE._cur / g_rally 훅: LIVE.drillKeys · LIVE.tutFirst / g_intro: LIVE._in3.load 바꿔 끼우기 · LIVE.intro3
   이 폴더: g_pick.js(고르기 판 · 연습 · 귀 재 보기 · 표적 판 · 귀 점검 · 단원 무대) · 이 파일(자료 어댑터 · 하루 순서 · 간격 복습 · 역할 대화 + 나란히 듣기 · 홈 · 결과 · 내 기록 · 골라서)
   자료: adv_u01~03.json(표현 담당 units/ 사본 · 읽기만) · drill_adv.json(작곡 담당 build/ 사본 · 곡 = ../live_en_adv/<files> 의 mp3 · 음원 저장소)
   하루(§2): 첫날 = 고르기 연습 1 → 귀 재 보기 A 12 → 첫 듣기 2쌍 → 리듬 2쌍(첫 판 앞 따라 쳐 보기 = g_rally) → 표적 판(♥3 · 5개 먼저) → 역할 대화 + 나란히 듣기 → 결과
            보통 날 = 귀 점검(3분) → (단원 둘째 날 · 사이에 쉰 날) 앞 2쌍 다시 듣기 → 첫 듣기 → 리듬 → 표적 판 → 역할 → (단원 끝) 단원 무대 → 결과
            쉬고 온 날(달력 2일 이상) = 귀 점검 → 틀린 쌍 리듬 → 표적 판(틀린 자리 + 같은 꼴) → 역할 1쌍 → 결과(밀린 복습 · 끝나는 날)
            짧게 5분 = 귀 점검 2분 → 새 1쌍 첫 듣기 + 리듬 → 표적 판 ♥2 · 4개
   간격 복습(§5-2): 공부한 날 수로 1 · 3 · 7 · 21 · 60 · 맞히면 다음 칸 · 틀리면 1 · 하루 상한 3분 · 밀림 > 16 이면 새 말 1쌍 · 일본어 사용자는 R 자리 1.5배 먼저
   들림(§5-1): ◐ = 귀 점검에서 그 문장 자리를 첫 번에 맞힌 날 하루 · ● = 서로 다른 공부한 날 이틀(배운 날 뺌). 말함 = 역할 대화에서 소리가 잡힌 날 ◐(말 알아듣기가 없어서 ● 는 이번 판에 없음)
   반복 수: 콜 = 원어민 문장 칸을 들은 수 · 리스폰스 = 친(고른 · 따라 친 · 말한) 수 · 합 = 오늘 반복
   저장: localStorage 'dkbeat.en.adv'(못 써도 판은 돎 · storage.persist 요청) · 지연 보정 값은 기기 값이라 core 몫(다른 무대와 같이 씀)
   꼬리: ?ui=ko|ja · ?reset=1 · ?day=N(core · N일 뒤로) · ?tut=0|1 · ?how=0|1 · ?tn=0(쌓기 곡 끔 · train_en.js)
   12-24 2권(CURRICULUM_2026-12-25 §5 · §6): 1권 = U1 · U12~U18(1-1~1-8) · 2권 = U2 · U3 · U23~U28(2-1~2-8) · 두 권 다 첫날부터 열림 · 기본 1권(ST.vol)
     자료(표현 담당 · 없거나 비어도 돎): story_adv.json(권 · 단원 이야기) · words_adv.json(C 단원 짝말) · ear_adv.json(귀 재 보기 A/B/C) · spiral_adv.json(나선 · 단원 자료 spots[].spiral_of 가 먼저)
     리듬 단계 = 그 쌍의 쌓기 곡(train_en.js · 자료로 고름) → 없으면 14칸 곡(drill_adv.json) → 둘 다 없으면 리듬 단계 없이(소리도 없으면 그 쌍은 「준비 중」)
     지도 · 레벨 · 이야기 · 축하 · 내 표현 노트 = adv_map.js · 짝말 익히기 = words_en.js · 기록 받기 = backup_en.js */
(function(){'use strict';
const L=window.LIVE,Q=new URLSearchParams(location.search),$=id=>document.getElementById(id),esc=L.esc;
const SK='dkbeat.en.adv',HANGUL=/[\u1100-\u11ff\u3130-\u318f\uac00-\ud7a3]/,IV=[1,3,7,21,60];
const VOLS={1:['adv_u01','adv_u12','adv_u13','adv_u14','adv_u15','adv_u16','adv_u17','adv_u18'],2:['adv_u02','adv_u03','adv_u23','adv_u24','adv_u25','adv_u26','adv_u27','adv_u28']};
const UNITS=[...VOLS[1],...VOLS[2]];
const PRACS={1:'adv-01-04-s1',2:'adv-02-04-s3'};                                   // 고르기 연습 1문제(채점 없음 · 귀 재 보기에 안 냄) · 12-25 검수: 고른 권의 문장(1권 = U1 넷째 쌍 · 귀 재 보기 세 벌에 없음)
if(Q.get('reset'))try{localStorage.removeItem(SK)}catch(e){}
const fresh=()=>({v:1,ui:null,sd:[],days:{},spots:{},pairs:{},sent:{},ear:[],seen:{},units:{},vol:1,nodes:{},vols:{},chEnd:{},volEnd:{},lvSeen:0,lvSnap:{},story:{u:{},v:{},due:0},moved:{}});
let ST=(()=>{try{const v=JSON.parse(localStorage.getItem(SK));if(v&&v.v===1&&Array.isArray(v.sd)){const o=Object.assign(fresh(),v);o.story=Object.assign({u:{},v:{},due:0},o.story);return o}}catch(e){}return fresh()})();
let canSave=true;const save=()=>{try{localStorage.setItem(SK,JSON.stringify(ST));canSave=true}catch(e){canSave=false}};
const qui=Q.get('ui');let UI=qui==='ko'||qui==='ja'?qui:ST.ui==='ko'||ST.ui==='ja'?ST.ui:/^ja/i.test(navigator.language||'')?'ja':'ko';

// ── 화면 글(설명 언어별 · # = 숫자 자리) ──
const T={
 ko:{promise:'원어민 빠르기에서 안 들리던 영어가 들리고 입에 붙어요',promiseS:'박에 맞춰 듣고 · 고르고 · 따라 말하는 하루 #분',start:'시작',startS:'첫 소리까지 3초',
  reps:'오늘 반복',today:'오늘 · #분',cont:'이어서 하기',more:'복습 더 하기 · 2분',short:'짧게 #분',hTwo:'지난 말 #개 먼저 · 그다음 새 대화 #쌍',
  hNew:'오늘 장면 · #',hBack:'#일 만이에요 · 오늘은 지난 말 #개 다시 · 새 대화는 내일',hBack0:'#일 만이에요 · 오늘은 지난 말 다시 · 새 대화는 내일',hSlow:'밀린 복습이 많아서 오늘 새 말은 한 쌍만 해요',hAll:'지금 열린 장면을 다 배웠어요 · 오늘은 복습만',hDone:'오늘 할 일 끝 · 내일 또 만나요',hSave:'이 브라우저는 기록을 남기지 못해요 · 판은 그대로 돼요',
  tToday:'오늘',tPick:'골라서',tRec:'내 기록',
  listen:'듣기',listenNo:'듣기 · 글 없이',ctx:'앞 말 듣기',read:'빈칸을 읽어요',askR:'들린 말은?',askC:'알맞은 말은?',hint:'들린 말을 톡 · 박에 맞추면 보너스',hintEar:'들린 말을 톡',
  early:'다 듣고 나서 톡',stuck:'소리가 멈췄어요 · 다시',ok:'맞아요',ng:'이 말이에요',missed:'이 말이에요 · 나중에 한 번 더',noText:'글 없이 들어요',eOk:'맞음',eNg:'틀림',eMiss:'안 고름',
  nTut:'따라 쳐 보기 · 공이 점에 떨어질 때 톡',tutOnly:'지금은 박만',goIntro:'다음 대화 듣기',owedH:'어제 남은 역할 대화부터',owedD:'✓ 어제 짧게 → 남은 것',hard:'어려웠던 말',hardTmr:'어려웠던 말 #개 · 내일 먼저',sn_tut:'따라 쳐 보기',sn_prac:'연습 한 문제',sn_ear:'귀 재 보기',sn_intro:'다음 대화 듣기',sn_rally:'리듬 따라 말하기',sn_target:'들린 말 고르기',sn_targetC:'알맞은 말 고르기',sn_role:'역할 대화',sn_review:'귀 점검',sn_relisten:'앞 이야기 다시 듣기',sn_stage:'장면 한 편',nPrac:'들린 말을 톡 · 연습 한 문제',nEar:'귀 재 보기 · #문제',nEarS:'아직 안 배운 말 · 틀려도 괜찮아요',nIntro:'오늘 대화 · 먼저 들어요',nRally:'리듬 따라 말하기 · 밑줄 음절에 톡',
  nTarget:'들린 말 고르기 · #개 맞히면 통과 · ♥#',nTargetC:'알맞은 말 고르기 · #개 맞히면 통과 · ♥#',nRole:'역할 대화 · 내 문장을 말해요',nReview:'귀 점검 · 지난 말을 글 없이',nRelisten:'앞 이야기 다시 듣기',nStage:'장면 한 편 이어 듣고 고르기',tapGo:'누르면 바로',
  win:'이겼어요 · ♥#',lose:'♥ 가 다 떨어졌어요 · 한 번 더?',loseS:'이 말들이 어려웠어요',again:'한 번 더',skip:'넘어가기',skipTmr:'넘어가기 · 내일 다시 나와요',
  paTurn:'상대 말 · 들어요',meTurn:'내 차례 · 이 문장을 말해요',natTurn:'원어민',side:'나란히 듣기',mine:'내 소리',native:'원어민',replay:'다시 듣기',next:'다음',noMic:'마이크가 꺼져 있어요 · 소리 내어 말해요',sideNone:'녹음이 없어서 원어민 소리만',
  allListen:'장면 한 편 · 이어 듣기',allHeard:'다 들렸어요',stamp:'한 편 끝!',
  rT:'오늘 결과',rEar:'귀 재 보기',rEarS:'오늘의 기준점',rChance:'찍기 선 #',rHear:'들림',rSay:'말함',rTmr:'내일 · #',rTmrN:'내일 · # · 다시 #개',rNew:'✓ 오늘 배움',rOwe:'밀린 복습 #개 · 공부한 날로 #일 뒤 다 끝나요',
  rPick:'고르기 #/#',rRally:'받아 친 박 #/#',cal:'달력에 넣기',end:'끝',calT:'도카도카 비트 · 고급 영어 #분',mins:'약 #분',minsH:'약 #분 반',secs:'약 #초',
  recT:'내 기록',recEar:'귀 점수',recNone:'귀 재 보기를 하면 여기에 점이 찍혀요',recLearn:'들림 굳은 문장',recArea:'자리별',aR:'연음 · 약음절',aC:'짝말',recNote:'점선 = 찍어서 맞히는 몫(3개 중 1개)',recDays:'공부한 날 #일',
  pkT:'골라서 하기',pkRally:'리듬 따라 말하기',pkPickR:'들린 말 고르기',pkPickC:'짝말 끼우기',pkReview:'귀 점검',pkNone:'배운 말이 생기면 여기서 골라서 할 수 있어요',
  close:'닫기',quitQ:'그만할까요?',quitS:'지금 하던 판은 기록되지 않아요',quitY:'그만하기',quitN:'계속하기',
  noSnd:'소리를 못 받았어요',noSndS:'인터넷 연결을 확인하고 다시 눌러 주세요',retry:'다시',home:'처음으로',howU:'밑줄 = 세게 · 여기서 톡',md:(m,d)=>m+'월 '+d+'일'},
 ja:{promise:'ネイティブの速さで聞きとれなかった英語が、聞こえて口になじむ',promiseS:'ビートに合わせて聞く・選ぶ・まねして言う 1日#分',start:'スタート',startS:'3秒で最初の音',
  reps:'今日のくり返し',today:'今日 · #分',cont:'つづきから',more:'もっと復習 · 2分',short:'短く#分',hTwo:'前のことば#問から · そのあと新しい会話#組',
  hNew:'今日の場面 · #',hBack:'#日ぶりです · 今日は前のことば#問をもう一度 · 新しい会話は明日',hBack0:'#日ぶりです · 今日は前のことばをもう一度 · 新しい会話は明日',hSlow:'復習がたまっているので、今日の新しい会話は1つだけ',hAll:'いまある場面を全部学びました · 今日は復習だけ',hDone:'今日の分はおわり · また明日',hSave:'このブラウザは記録を残せません · プレイはそのままできます',
  tToday:'今日',tPick:'選んで',tRec:'記録',
  listen:'聞く',listenNo:'聞く · 文字なし',ctx:'前のことばを聞く',read:'空欄を読む',askR:'聞こえたのは？',askC:'合うことばは？',hint:'聞こえたことばをタップ · ビートでボーナス',hintEar:'聞こえたことばをタップ',
  early:'聞きおわってからタップ',stuck:'音が止まりました · もう一度',ok:'正解',ng:'正解はこれ',missed:'正解はこれ · あとでもう一回',noText:'文字なしで聞く',eOk:'正解',eNg:'不正解',eMiss:'選ばず',
  nTut:'まねしてタップ · ボールが点に落ちたらタップ',tutOnly:'いまはビートだけ',goIntro:'次の会話を聞く',owedH:'きのう残ったロールプレイから',owedD:'✓ きのう短く → 残りの分',hard:'むずかしかったことば',hardTmr:'むずかしかったことば#問 · 明日いちばんに',sn_tut:'まねしてタップ',sn_prac:'練習1問',sn_ear:'耳チェック',sn_intro:'次の会話を聞く',sn_rally:'リズムでまねして言う',sn_target:'聞こえたことばを選ぶ',sn_targetC:'合うことばを選ぶ',sn_role:'ロールプレイ',sn_review:'耳の復習',sn_relisten:'前回の話をもう一度',sn_stage:'場面を通して',nPrac:'聞こえたことばをタップ · 練習1問',nEar:'耳チェック · #問',nEarS:'まだ習っていないことば · まちがえて大丈夫',nIntro:'今日の会話 · まず聞く',nRally:'リズムでまねして言う · 下線の音節でタップ',
  nTarget:'聞こえたことばを選ぶ · #問正解でクリア · ♥#',nTargetC:'合うことばを選ぶ · #問正解でクリア · ♥#',nRole:'ロールプレイ · 自分の文を言う',nReview:'耳の復習 · 前のことばを文字なしで',nRelisten:'前回の話をもう一度',nStage:'場面を通して聞いて選ぶ',tapGo:'おすとすぐ',
  win:'クリア · ♥#',lose:'♥がなくなりました · もう一回？',loseS:'このことばがむずかしかった',again:'もう一回',skip:'次へ',skipTmr:'次へ · 明日また出ます',
  paTurn:'相手のことば · 聞いて',meTurn:'わたしの番 · この文を言う',natTurn:'ネイティブ',side:'ならべて聞く',mine:'わたしの声',native:'ネイティブ',replay:'もう一度聞く',next:'次へ',noMic:'マイクがオフです · 声に出して言ってください',sideNone:'録音がないのでネイティブの音だけ',
  allListen:'場面を通して聞く',allHeard:'全部聞きとれました',stamp:'1話おわり！',
  rT:'今日の結果',rEar:'耳チェック',rEarS:'今日の基準点',rChance:'あてずっぽうの線 #',rHear:'聞こえる',rSay:'言える',rTmr:'明日 · #',rTmrN:'明日 · # · もう一度#問',rNew:'✓ 今日学んだ',rOwe:'たまった復習 #問 · 学んだ日で数えて#日後に終わります',
  rPick:'選んだ #/#',rRally:'合ったタップ #/#',cal:'カレンダーに入れる',end:'おわり',calT:'ドカドカビート · 上級英語 #分',mins:'約#分',minsH:'約#分半',secs:'約#秒',
  recT:'記録',recEar:'耳のスコア',recNone:'耳チェックをするとここに点がつきます',recLearn:'聞きとれるようになった文',recArea:'項目別',aR:'つながる音 · 弱い音節',aC:'コロケーション',recNote:'点線 = あてずっぽうで当たる割合(3つに1つ)',recDays:'学んだ日 #日',
  pkT:'選んでやる',pkRally:'リズムでまねして言う',pkPickR:'聞こえたことばを選ぶ',pkPickC:'コロケーションを入れる',pkReview:'耳の復習',pkNone:'学んだことばができたら、ここで選んでできます',
  close:'閉じる',quitQ:'やめますか？',quitS:'いまのプレイは記録されません',quitY:'やめる',quitN:'つづける',
  noSnd:'音を読みこめませんでした',noSndS:'インターネット接続を確かめて、もう一度おしてください',retry:'もう一度',home:'最初へ',howU:'下線 = 強く · ここでタップ',md:(m,d)=>m+'月'+d+'日'}};
/* 12-24 2권: 지도 · 레벨 · 이야기 · 축하 · 노트 · 짝말 익히기 · 구문 쌓기 · 권 무대 · 기록 받기 */
Object.assign(T.ko,{vol1:'실생활',vol2:'비즈니스',volN:'#권',lvN:'레벨 #',mapMix:'섞어 묻기',mapShow:'단원 무대',mapVol:'권 무대',lgSay:'말함까지',lgLearn:'배움',soon:'준비 중',mapGo:'지도',
 stNext:'다음 ›',stGo:'시작 ›',stEnd:'홈으로',stRead:'이야기',voiceOf:'# 목소리 듣기',chEnd:'# 끝',noteOpen:'내 표현 노트 펼치기',chNext:'다음 단원 열림',volLast:'이 권의 마지막 단원까지 왔어요',volStamp:'한 권 끝!',
 lvFrom:'레벨 # →',lvWord:'레벨',lvToNext:'다음까지 #점',lvGot:'이번에 늘어난 말',deep:'익힘',noteT:'내 표현 노트',noteNone:'배운 단원이 생기면 여기에 쌓여요',noteL1:'헷갈리기 쉬운 것',noteWords:'짝말',
 pwListen:'짝말 · 들어요',pwSay:'따라 말해요',sn_words:'짝말 익히기',nWords:'짝말 익히기 · 듣고 따라 말해요',sn_stack:'구문 쌓기',nStack:'구문 쌓기 · 동전이 공 위에 오면 톡',sn_volStage:'권 무대',nVolStage:'권 무대 · 한 권을 이어 듣고 고르기',sn_story:'이야기',
 hWork:'일 영어부터 시작 ›',stReadBtn:'이야기 이어 읽기 ›',pkStack:'구문 쌓기',pkRole:'역할 대화',noteBtn:'내 표현 노트',otherLang:'다른 언어 고르기',ord:['첫 번째 대화','두 번째 대화','세 번째 대화'],pkShort:'짧게 따라 말하기',lockHint:'듣는 중 · 다 듣고 나서 골라요',hintGuide:'불빛은 박 길잡이예요(정답 아님) · 들린 말을 톡',recMoved:'새 문장에서 알아들은 앞 꼴',earUp:'처음보다 +# · 확실히 올랐어요',
 bkGive:'기록 파일로 받기',bkPut:'기록 되살리기',bkSay:'#일 · 문장 #개',bkNone:'아직 받을 기록이 없어요',bkShared:'받았어요 · 녹음은 안 들어가요',bkSaved:'다운로드 폴더에 있어요 · 폰 바꿀 때 써요',bkBad:'기록 파일이 아니에요',
 bkNewer:'더 새로운 앱에서 받은 파일이에요 · 앱을 새로 연 뒤 다시 해 주세요',bkBroken:'파일이 망가졌어요',bkNo:'그만두기',bkYes:'바꾸기',bkKeep:'지금 기록은 그대로예요',bkQ:'이 기록으로 바꿀까요?',bkFile:'이 파일 · #',bkNow:'지금',
 bkLess:'지금 기록이 더 많아요. 바꾸면 지금 것은 사라져요.',bkFull:'저장할 자리가 모자라요'});
Object.assign(T.ja,{vol1:'暮らし',vol2:'ビジネス',volN:'#巻',lvN:'レベル #',mapMix:'まぜて出題',mapShow:'ユニットの舞台',mapVol:'巻の舞台',lgSay:'言えるまで',lgLearn:'学んだ',soon:'準備中',mapGo:'地図',
 stNext:'次へ ›',stGo:'はじめる ›',stEnd:'ホームへ',stRead:'ストーリー',voiceOf:'#の声を聞く',chEnd:'# おわり',noteOpen:'わたしの表現ノートを開く',chNext:'次のユニット',volLast:'この巻の最後のユニットまで来ました',volStamp:'1巻おわり！',
 lvFrom:'レベル # →',lvWord:'レベル',lvToNext:'次まで#点',lvGot:'今回ふえたことば',deep:'身についた',noteT:'わたしの表現ノート',noteNone:'学んだユニットがここにたまります',noteL1:'まちがえやすいところ',noteWords:'コロケーション',
 pwListen:'コロケーション · 聞いて',pwSay:'まねして言って',sn_words:'コロケーション練習',nWords:'コロケーション練習 · 聞いてまねして言う',sn_stack:'フレーズ積み上げ',nStack:'フレーズ積み上げ · コインがボールの上に来たらタップ',sn_volStage:'巻の舞台',nVolStage:'巻の舞台 · 1巻を通して聞いて選ぶ',sn_story:'ストーリー',
 hWork:'仕事の英語から始める ›',stReadBtn:'ストーリーのつづきを読む ›',pkStack:'フレーズ積み上げ',pkRole:'ロールプレイ',noteBtn:'わたしの表現ノート',otherLang:'ほかの言語をえらぶ',ord:['1つ目の会話','2つ目の会話','3つ目の会話'],pkShort:'短くまねして言う',lockHint:'聞いている間 · 聞きおわってから選ぶ',hintGuide:'光はビートの目安(正解ではない) · 聞こえたことばをタップ',recMoved:'新しい文で聞きとれた前の形',earUp:'最初より +# · はっきり上がりました',
 bkGive:'記録をファイルに保存',bkPut:'記録をもどす',bkSay:'#日 · 文#つ',bkNone:'まだ保存する記録がありません',bkShared:'保存しました · 録音は入りません',bkSaved:'ダウンロードフォルダにあります · 機種変更のときに使います',bkBad:'記録ファイルではありません',
 bkNewer:'新しいアプリで作ったファイルです · アプリを開き直してから試してください',bkBroken:'ファイルがこわれています',bkNo:'やめる',bkYes:'置きかえる',bkKeep:'いまの記録はそのままです',bkQ:'この記録に置きかえますか？',bkFile:'このファイル · #',bkNow:'いま',
 bkLess:'いまの記録のほうが多いです。置きかえるといまの記録は消えます。',bkFull:'保存する場所が足りません'});
const t=(k,...a)=>{let s=(T[UI]||T.ko)[k];if(s==null)return k;if(typeof s==='function')return s(...a);for(const x of a)s=s.replace('#',x);return s};

// ── core · g_rally · g_intro 의 한국어 안내 글 → 일본어(ja 에서만 · 화면에 실제로 뜨는 글만 · en.js 사전 + 이 무대에서 뜨는 글) ──
const JA={'듣기':'聞く','들어요':'聞いて','톡':'タップ','한 번 더?':'もう一回？','내 차례 · 톡 톡':'わたしの番 · タップ',
 '상대 말 따라 말하며 · 톡':'相手と言いながら · タップ','내 대답 말하며 · 톡':'答えを言いながら · タップ',
 '소리를 불러와요':'音を読みこみ中','곧 시작해요':'もうすぐ始まります','상대 말':'相手のことば','내 대답':'わたしの答え','잘했어요':'よくできました',
 '박이 아직 낯설어요':'リズムにまだ慣れていません','이번엔 듣기만 했어요':'今回は聞くだけでした','글 없이':'文字なし','한 번 더':'もう一回','천천히!':'ゆっくり！',
 '듣고 나서 톡':'聞いてからタップ','듣고 나서 쳐요':'聞いてからタップ','조금 뒤에':'もう少しあと','막대가 점에 닿을 때':'バーが点に重なったら','화면을 톡':'画面をタップ',
 '따라 쳐 보기 · 상대 말':'まねしてタップ · 相手のことば','따라 쳐 보기 · 내 대답':'まねしてタップ · わたしの答え',
 '연두 막대가 점에 닿을 때 화면 어디든 톡 · 점수는 안 매겨요':'黄緑のバーが点に重なったら、画面のどこでもタップ。点数はつきません',
 '연두 막대가 점에 닿을 때 화면 어디든 톡':'黄緑のバーが点に重なったら、画面のどこでもタップ',
 '상대 말을 소리 내어 따라 말하며 톡':'相手のことばを声に出してまねしながらタップ','내 대답을 소리 내어 말하며 톡':'わたしの答えを声に出しながらタップ',
 '듣고 나서, 소리 내어 말하며 톡':'聞いたら、声に出しながらタップ','듣고 나서, 소리 내어 따라 말하며 쳐요':'聞いたら、声に出してまねしながらタップ',
 '다음 · 상대 말을 따라 말하며 톡':'次 · 相手のことばをまねしてタップ','다음 · 내 대답 말하며 톡':'次 · わたしの答えを言ってタップ',
 '다음 · 상대 말 듣기':'次 · 相手のことばを聞く','다음 · 내 대답 듣기':'次 · わたしの答えを聞く','곡과 같은 자리예요 · 두 번 맞히면 바로 곡':'この点で2回タップできたら曲が始まります',
 '끝':'おわり','이번엔 치지 않았어요 · 연두 막대가 점에 닿을 때 화면 어디든 톡 치면 돼요':'今回はタップがありませんでした。黄緑のバーが点に重なったら、画面のどこでもタップ',
 '한 점에 한 번만 쳐요 · 연두 막대가 점에 닿을 때 톡':'1つの点に1回だけタップ。黄緑のバーが点に重なったらタップ','한 번 더 쳐 보기':'もう一回やる','넘어가기':'次へ',
 '듣고':'聞いて','소리 내어 따라 말하며':'声に出してまねしながら','막대가 점에 닿을 때 톡':'バーが点に重なったらタップ','시작':'スタート',
 '막대가 점에 닿을 때 화면 어디든 톡 · 점수는 안 매겨요':'バーが点に重なったら、画面のどこでもタップ。点数はつきません',
 '상대 말 따라 · 톡':'相手のことばをまねして · タップ','내 대답 · 톡':'わたしの答え · タップ','다음 · 상대 말 따라 · 톡':'次 · 相手のことばをまねしてタップ','다음 · 내 대답 · 톡':'次 · わたしの答えでタップ',
 '내 대답 · 들어요':'わたしの答え · 聞いて','내 대답 · 톡 · 글 없이':'わたしの答え · タップ · 文字なし','따라 쳐 보기 · 공이 점에 떨어질 때 톡':'まねしてタップ · ボールが点に落ちたらタップ',
 '공이 점에 떨어질 때 톡':'ボールが点に落ちたらタップ','공이 점에 떨어질 때 화면을 톡':'ボールが点に落ちたら画面をタップ',
 '이번엔 치지 않았어요 · 공이 점에 떨어질 때 화면 어디든 톡 치면 돼요':'今回はタップがありませんでした。ボールが点に落ちたら、画面のどこでもタップ',
 '한 점에 한 번만 쳐요 · 공이 점에 떨어질 때 톡':'1つの点に1回だけタップ。ボールが点に落ちたらタップ',
 '딱!':'ピッタリ！','좋아':'いいね','아슬':'おしい','놓침':'ミス','닫기':'閉じる','상대':'相手',
 '내가 할 대답':'わたしの答え','덩어리로 듣기':'かたまりで聞く','누르면 그 소리':'おすとその音','눌러 들어 보세요 ▾':'おして聞いてみて ▾','이것도 들어 봐요 ▾':'これも聞いてみて ▾',
 '‹ 뒤로':'‹ 戻る','다음 ›':'次 ›','뒤로':'戻る','다시 듣기':'もう一度聞く','눌러서 듣기':'おして聞く','박에 맞춰 익히기':'リズムで練習','1분 10초':'約1分',
 '리듬 따라 말하기':'リズムでまねして言う','익히기 끝':'練習おわり','막대가 점에 닿을 때 화면 어디든 톡':'ボールが点に落ちたら、画面のどこでもタップ','무슨 뜻?':'どんな意味？','이 말이에요':'これです','내 차례 · 말해요':'わたしの番 · 話して','소리가 안 들려요?':'音が聞こえませんか？'};
const JAP=[[/^(\d+)번 연속$/,'$1回連続'],[/^익히기 끝 · 박에 맞춰 (\d+)번$/,'練習おわり · ビートに合わせて$1回'],[/^익히기 끝 · (\d+)번 쳤어요$/,'練習おわり · $1回タップ'],[/^받아 친 박 (\d+) \/ (\d+) · 한 번 더 하면 손에 붙어요$/,'合ったタップ $1 / $2。もう一回で手になじみます'],
 [/^(.+?)[이가] 묻는 말$/,'$1のことば'],[/^(.+?) 말 · 들어요$/,'$1のことば · 聞いて'],[/^(.+?) 말 따라 · 톡$/,'$1のことばをまねして · タップ'],[/^묻는 말 · (.+)$/,'$1のことば'],[/^(\d+)개 더 들으면 시작$/,'あと$1つ聞いたらスタート'],[/^(.+?)에서 · (\d+\/\d+)$/,'$1 · $2'],[/^(\d+\/\d+)쪽$/,'$1ページ']];
/* 12-24 구름 기차 박 판(train_en.js · ?tn=1) 화면 글 */
Object.assign(JA,{'안내 글 끄기':'ガイドを消す','안내 글 켜기':'ガイドを出す','이제 노래 · 먼저 듣기만 해요':'さあ曲 · まずは聞くだけ','원어민 · 들어요':'ネイティブ · 聞いて','다음 · 같이 말해요':'次 · 一緒に言う',
 '치지 말고 같이 말해요':'タップせずに一緒に言おう','다음 · 원어민':'次 · ネイティブ','다음 · 나':'次 · わたし','원어민 · 동전이 오면 톡':'ネイティブ · コインが来たらタップ','잠깐 쉬어요 ♪':'ちょっと休憩 ♪','같이 말해요':'一緒に言おう',
 '뛰고, 공중에서 또 톡':'ジャンプして、空中でもう一回タップ','적이 와요 · 박에 톡, 밟으면 +2':'敵が来るよ · ビートでタップ、ふむと +2','같이 대답해요':'一緒に答えよう','같이 물어요':'一緒に聞こう',
 '역할 바꿔요 · 이번엔 내가 물어요':'役を交代 · 今度はわたしが聞く','역할 바꿔요':'役を交代','내 점수':'わたしの点数','문장':'文','· 부분':'· 一部','들었어요':'聞きました','다음':'次へ',
 '하트를 다 썼어요':'ハートがなくなりました','놓쳐도 끝까지 하기':'ミスしても最後まで','다시 하기':'もう一回','지금은 말만 해요':'いまは言うだけ','지금은 듣기만 해요':'いまは聞くだけ'});
JAP.push([/^노래 시작 · (\d+)$/,'曲スタート · $1'],[/^(\d+)번$/,'$1回'],[/^새 최고 기록! · 만점 (\d+)점$/,'新記録！ · 満点 $1点'],[/^최고 기록 (\d+)점 · 만점 (\d+)점$/,'ベスト $1点 · 満点 $2点']);
const KO={'1분 10초':'약 1분'};
const KOP=[[/연두 막대가 점에 닿을 때/g,'공이 점에 떨어질 때'],[/막대가 점에 닿을 때/g,'공이 점에 떨어질 때']];   /* 12-23 검수: 안내 말을 실제 그림(공)으로 통일 */
for(const k in JA)JA[k]=JA[k].replace(/黄緑のバーが点に重なったら/g,'ボールが点に落ちたら').replace(/バーが点に重なったら/g,'ボールが点に落ちたら');
const MISS=new Set();
function tr(s){if(!s)return null;const k=s.trim();if(!k)return null;
 if(UI==='ko'){if(KO[k]!=null)return s.replace(k,KO[k]);let v=s;for(const [re,r] of KOP)v=v.replace(re,r);return v!==s?v:null}
 if(UI!=='ja'||!HANGUL.test(s))return null;if(JA[k]!=null)return s.replace(k,JA[k]);
 for(const [re,r] of JAP)if(re.test(k))return s.replace(k,k.replace(re,r));MISS.add(k);return null}
const inBlk=n=>{const p=n.parentNode;return !!(p&&p.tagName==='EM'&&p.parentNode&&p.parentNode.classList&&p.parentNode.classList.contains('ryBlk'))};
function walk(n){
 if(n.nodeType===3){if(n.data.trim()==='리듬 따라 말하기'&&n.parentNode&&n.parentNode.closest&&n.parentNode.closest('.i3Go')){const w=NEXTST?snOf(NEXTST):'';if(w&&n.data.trim()!==w)n.data=w;if(w)return}
  if(inBlk(n)){const m=/^(\d+) \/ \d+$/.exec(n.data);if(m){n.data=(UI==='ja'?'パート':'묶음 ')+m[1];return}}const v=tr(n.data);if(v!=null&&v!==n.data)n.data=v;return}
 if(n.nodeType!==1)return;
 if(n.classList.contains('ry'))deco(n);
 if(n.classList.contains('raBox'))decoA(n);
 if(n.classList.contains('ryHow'))howLine(n);
 if(n.lang==='ja'&&n.classList.contains('j')&&n.closest('.in3'))decoIn(n);
 for(const a of ['aria-label','title'])if(n.hasAttribute(a)){const v=tr(n.getAttribute(a));if(v!=null)n.setAttribute(a,v)}
 for(const c of [...n.childNodes])walk(c);
 if(n.classList.contains('ryPop'))popClamp(n);
 if(n.classList.contains('raPop'))popClampA(n)}

// ── 자료: 단원 → core 의 sent 꼴(jp 자리 = 영어 원문 · ko 자리 = 설명 언어 · 소리 = 'en:열쇠:쪽[:덩어리]') ──
let UN=[],PAIR={},SPOT={},SENT={},PKEYS=[],CURS=null;
const side=(k,w,p)=>({jp:p.text,ko:p[UI]||'',kana:'',sound:'',audio:'en:'+k+':'+w,chunks:p.chunks.map((c,i)=>({jp:c.t,ko:c[UI]||'',kana:'',sound:'',audio:'en:'+k+':'+w+':'+i,head:c.head||'',stress:c.stress||'',syl:c.syl||1,pickup:c.pickup||0,note:''}))});
const whoOf=(k,w)=>{const p=PAIR[k];if(!p)return '';const x=p[w].who||UN[p.u].who[w];return x[UI]||''};   /* 여럿이 나오는 단원은 쌍마다 who */
function build(){SENT={};PAIR={};SPOT={};PKEYS=[];
 UN.forEach((u,ui)=>u.pairs.forEach((p,pi)=>{p.u=ui;p.pi=pi;PAIR[p.key]=p;PKEYS.push(p.key);
  SENT[p.key]={key:p.key,scene:{id:u.key,name:u.title[UI]},role:whoOf(p.key,'pa'),pa:side(p.key,'pa',p.pa),me:side(p.key,'me',p.me)};
  for(const s of p.spots){s.pair=p.key;s.u=ui;SPOT[s.id]=s}}))}
const base=k=>String(k).replace(/_[AB]$/,'');   /* 나눈 쌓기 곡(<쌍>_A · _B)도 그 쌍의 문장 */
L.sent=k=>SENT[base(k)]||null;L.item=()=>({});
L.ko=(k,w)=>{const s=SENT[base(k)];return s?s[w==='pa'?'pa':'me'].ko:''};
L.koChunks=(k,w)=>{const s=SENT[base(k)];return s?s[w==='pa'?'pa':'me'].chunks.map(c=>c.ko):[]};
L.tag=(k,w)=>{const s=SENT[base(k)];if(!s)return null;return w==='pa'?s.role+(UI==='ja'?'のことば':' 말'):w==='paS'?s.role:null};   /* g_intro 이름표: 상대 말이 늘 묻는 말은 아님 → 「샘(동료) 말」 */
L.roleName=k=>SENT[base(k)]?SENT[base(k)].role:'';
let TUTNOW=false,TUTBLK=0,TUTGOOD=0;L.tutFirst=()=>TUTNOW||!ST.seen.rally&&!ST.seen.tut;   /* 따라 쳐 보기 = 첫날 맨 앞 한 번(그 뒤 리듬 판엔 없음) */
L.seen=(k,set)=>{if(set&&!ST.seen[k]){ST.seen[k]=1;save()}return !!ST.seen[k]};   /* g_intro 의 「본 적 있나」를 이 무대 기록에(일본어 무대 저장 칸을 안 건드림) */                                                   // 따라 쳐 보기 = 이 무대 첫 리듬 판에만
// 강세 음절(head) 굵게 + 밑줄(en.js 와 같음)
function headAt(txt,c){const h=(c.head||'').toLowerCase().replace(/[^a-z']/g,'');if(!h)return null;const lt=[],ix=[];
 for(let i=0;i<txt.length;i++){const ch=txt[i].toLowerCase();if(/[a-z']/.test(ch)){lt.push(ch);ix.push(i)}}const s=lt.join('');
 if(c.stress){let at=0;for(const tk of c.stress.split(/[\s-]+/)){const w=tk.toLowerCase().replace(/[^a-z']/g,'');if(!w)continue;if(!s.startsWith(w,at))break;
  if(tk.replace(/[^A-Za-z']/g,'')===c.head)return [ix[at],ix[at+w.length-1]+1];at+=w.length}}
 const j=s.indexOf(h);return j<0?null:[ix[j],ix[j+h.length-1]+1]}
const headHtml=(txt,c)=>{const r=c&&headAt(txt,c);return r?esc(txt.slice(0,r[0]))+'<b class="enHd">'+esc(txt.slice(r[0],r[1]))+'</b>'+esc(txt.slice(r[1])):esc(txt)};
function deco(root){const s=CURS;if(!s||root.dataset.en)return;root.dataset.en=1;
 for(const e of root.querySelectorAll('[lang=ja]'))e.lang='en';
 for(const b of root.querySelectorAll('.ryS[data-w]'))[...b.querySelectorAll('.ryCk .j')].forEach((e,i)=>{const c=s[b.dataset.w].chunks[i];if(c)e.innerHTML=headHtml(e.textContent,c)})}
function decoA(box){const s=CURS;if(!s)return;
 for(const sd of box.querySelectorAll('.raSide')){const w=sd.classList.contains('pa')?'pa':'me',rc=(RCH[s.key]||{})[w];
  [...sd.querySelectorAll('.raJ')].forEach((j,i)=>{j.lang='en';const nc=Math.max(...[...sd.querySelectorAll('.raJ')].map(x=>x.textContent.trim().length));if(nc>24)j.style.fontSize='calc(var(--raJ) * '+(24/nc).toFixed(3)+')';   /* 한 문장 안 줄은 같은 배율 */   /* 12-23 검수: 긴 덩어리(25자 넘음)는 글만 줄여 한 줄(390px) 안에 · 점은 fit 이 다시 잼 */const c=rc?rc[i]:s[w].chunks[i],gs=[...j.querySelectorAll('.raG')],r=c&&headAt(gs.map(g=>g.textContent).join(''),c);if(r)for(let x=r[0];x<r[1];x++)gs[x].classList.add('enHd')})}
 dispatchEvent(new Event('resize'))}
function decoIn(el){const s=CURS;if(!s)return;const b=el.closest('.i3C'),k=el.closest('.i3Ck'),root=el.closest('.in3');
 const w=b?b.dataset.s:root.classList.contains('ask')?'pa':'me',i=+(b||k||{dataset:{i:-1}}).dataset.i,c=s[w]&&s[w].chunks[i];
 el.lang='en';if(c)el.innerHTML=headHtml(el.textContent,c)}
function howLine(hw){if(hw.querySelector('.enHowU'))return;const ex=CURS&&CURS.pa.chunks[0];const p=document.createElement('p');p.className='enHowU';
 p.innerHTML='<b lang="en">'+(ex?headHtml(ex.jp.replace(/[,.!?]+$/,''),ex):'hel<b class="enHd">lo</b>')+'</b><span>'+esc(t('howU'))+'</span>';hw.insertBefore(p,hw.lastChild)}
function popClamp(p){const n=p.parentNode;if(!n)return;const cx=n.getBoundingClientRect().left,w=p.offsetWidth*1.25,W=document.documentElement.clientWidth,M=6,o=p.style.transformOrigin||'50% 100%';
 const a=o.startsWith('0')?cx-18:o.startsWith('100')?cx+18-w:cx-w/2,z=a+w,d=a<M?M-a:z>W-M?W-M-z:0;if(d)p.style.left=Math.round(d)+'px'}
function popClampA(p){const W=document.documentElement.clientWidth,M=6,d=p.getBoundingClientRect().right-(W-M);if(d>0)p.style.left=Math.round(parseFloat(p.style.left||0)-d)+'px'}

// ── 박 표 · 소리 ──
let DK=null,RCH={};
L.extra=()=>Promise.resolve({});                                                 /* 일본어 무대 덧자료(extra*.json)는 이 무대에 없음 → 받지 않음(g_rally 가 부름 · 404 방지) */
// 리듬 판 화면 덩어리 = 박 표 parts(못 나눈 경계는 합침 · rally_ui.json 과 같음) → 합친 덩어리의 head · stress(단원 덩어리 stress 를 이음)
function partChunks(){RCH={};for(const k in SENT){const x=DKV[k];if(!x||!x.parts)continue;RCH[k]={};
 for(const [W,w] of [['A','pa'],['B','me']]){const uc=SENT[k][w].chunks,out=[];let at=0;
  for(const pt of x.parts[W]||[]){let got='',st=[];while(at<uc.length&&got.length<pt.t.trim().length){got=(got+' '+uc[at].jp).trim();st.push(uc[at].stress);at++}out.push({jp:pt.t.trim(),head:pt.head,stress:st.join(' ')})}
  RCH[k][w]=out}}}
let DKV={};
const getJ=u=>fetch(u).then(r=>{if(!r.ok)throw new Error(u+' '+r.status);return r.json()});
L.drillKeys=()=>DK||(DK=(async()=>{let own={};try{own=(await getJ('drill_adv.json')).keys||{}}catch(e){}
 const out={};for(const k in own){const x=Object.assign({},own[k]),f={};for(const g in x.files||{})f[g]=/\//.test(x.files[g])?x.files[g]:'../live_en_adv/'+x.files[g];x.files=f;out[k]=x}
 if(!Object.keys(out).length)DK=null;return out})());
const IN3=L._in3,LOAD0=IN3.load,SLC=new Map();   /* 잘라 낸 목소리 · 최근 24개만(권 무대 64줄을 다 들고 있지 않게 · 폰 메모리 선) */
const songId=x=>'../drill/'+x.files.basshouse.replace(/\.mp3$/,'');
function cut(buf,a,z,fade){const sr=buf.sampleRate,i0=Math.max(0,Math.round(a*sr)),n=Math.max(1,Math.min(buf.length,Math.round(z*sr))-i0),f=Math.round((fade==null?.015:fade)*sr),o=new AudioBuffer({length:n,numberOfChannels:buf.numberOfChannels,sampleRate:sr});
 for(let c=0;c<buf.numberOfChannels;c++){const d=o.getChannelData(c);d.set(buf.getChannelData(c).subarray(i0,i0+n));for(let k=0;k<f&&k<n;k++){d[k]*=k/f;d[n-1-k]*=k/f}}return o}
function quiet(buf,a,z){const sr=buf.sampleRate,d=buf.getChannelData(0),w=Math.round(.01*sr);let best=a,bv=1e9;
 for(let x=a;x+.01<=z;x+=.01){const i=Math.round(x*sr);let s=0;for(let j=i;j<i+w&&j<d.length;j++)s+=d[j]*d[j];if(s<bv){bv=s;best=x+.005}}return best}
function ranges(k,x,song,w){const c=x.cells.find(c=>c.who===(w==='pa'?'A':'B')),s=SENT[k][w],ps=(x.parts||{})[w==='pa'?'A':'B']||[];
 const vs=c.t0+(c.vstart_ms||0)/1000,ve=c.t0+c.vend_ms/1000,n=s.chunks.length,tot=s.chunks.reduce((a,q)=>a+q.syl,0)||1,cuts=[vs];let acc=0;
 for(let i=1;i<n;i++){acc+=s.chunks[i-1].syl;const p=ps.find(p=>p.t.trim()===s.chunks[i].jp.trim());
  const q=s.chunks[i],h=c.hits.find(h=>h.syl===q.head),ht=p?c.t0+p.slot*x.eighth_s:h?h.t:null;
  const g=ht!=null?ht-.03-(p?p.pickup:q.pickup||0)*.13:vs+(ve-vs)*acc/tot,lo=Math.max(cuts[i-1]+.15,g-.12),hi=Math.min(ve-.15,g+.03,ht!=null?ht-.04:9e9);cuts.push(lo<hi?quiet(song,lo,hi):g)}
 cuts.push(ve);return {sent:[vs-.05,ve+.15],ch:s.chunks.map((_,i)=>[cuts[i]-(i?.02:.05),cuts[i+1]+(i+1<n?.03:.15)])}}
// 문장 · 덩어리 목소리(연습 곡 첫 듣기 칸에서 잘라 냄 · 속도 그대로) — g_intro · 역할 대화 · 이어 듣기가 씀
/* 12-24 2권: 14칸 곡이 없는 쌍(새 단원)은 쌓기 곡(train_en.js 자료)에서 잘라 냄 — 문장 = 그 쪽 덩어리가 다 든 듣기 칸(주고받기 먼저) · 덩어리 = 그 덩어리 하나만 든 듣기 칸(없으면 문장 칸의 그 자리)
   쌓기 곡은 덩어리를 따로 합성해 박 위에 놓은 소리(src_mode sep)라 덩어리 사이에 쉼이 있음 · 속도 · 높이는 그대로(잘라 내기만) · ?asrc=bc 면 14칸 곡이 있어도 쌓기 곡에서(시험용) */
const ASRC=Q.get('asrc');
const hasDrill=k=>!!DKV[k]&&ASRC!=='bc';
const songsOf=k=>window.EN_TRAIN?EN_TRAIN.songs(k):[];
const playable=k=>hasDrill(k)||songsOf(k).length>0;                             // 소리가 있는 쌍(없으면 지도 · 하루 순서에서 「준비 중」)
const hasRhythm=k=>!!PAIR[k]&&(hasDrill(k)||songsOf(k).length>0);
function bcCell(k,w){const W=w==='pa'?'A':'B',n=SENT[k][w].chunks.length,bare=s=>s.trim().toLowerCase();
 for(const sk of songsOf(k)){const D=EN_TRAIN.song(sk),cs=D.cells.filter(c=>c.kind==='L'&&c.who===W&&c.ck&&c.ck.length===n&&c.ck.every((q,i)=>bare(q[0])===bare(SENT[k][w].chunks[i].jp)));
  if(cs.length)return {D,c:cs.find(c=>c.role==='ask'||c.role==='answer')||cs[cs.length-1]}}return null}
const leadOf=(D,txt)=>{const kt=D.tn&&D.tn.kt&&D.tn.kt[txt];return Math.max(0,-(kt?kt[0]:0))+.06};
function bcRanges(k,w){const S=bcCell(k,w);if(!S)return null;const {D,c}=S,E=D.eighth_s,ch=SENT[k][w].chunks,end=c.t0+c.vend_ms/1000;
 const pos=c.ck.map((q,i)=>c.t0+q[1]*E+((c.heads[i]||{}).err_ms||0)/1000);
 const one=i=>{const x=D.cells.find(z=>z.kind==='L'&&z.ck&&z.ck.length===1&&z.ck[0][0].trim()===ch[i].jp.trim());return x?[x.t0-leadOf(D,ch[i].jp)-.03,x.t0+x.vend_ms/1000+.12]:[pos[i]-leadOf(D,ch[i].jp)-.03,i+1<pos.length?pos[i+1]-leadOf(D,ch[i+1].jp)-.02:end+.15]};
 return {D,c,sent:[pos[0]-leadOf(D,ch[0].jp)-.05,end+.15],ch:ch.map((_,i)=>one(i)),lead:leadOf(D,ch[0].jp)}}
const bcSongId=D=>'../drill/'+D.files.basshouse.replace(/\.mp3$/,'');
function enLoad(id){if(typeof id!=='string'||!id.startsWith('en:'))return LOAD0(id);
 if(SLC.has(id)){const p=SLC.get(id);SLC.delete(id);SLC.set(id,p);return p}
 const P=(async()=>{const [,k,w,ci]=id.split(':');if(!SENT[k])throw new Error('문장 없음: '+k);
  if(!hasDrill(k)){const r=bcRanges(k,w);if(!r)throw new Error('소리 없음: '+k);const song=await LOAD0(bcSongId(r.D));return cut(song,...(ci==null?r.sent:r.ch[+ci]))}
  const x=(await L.drillKeys())[k];if(!x)throw new Error('박 표 없음: '+k);
  const song=await LOAD0(songId(x)),r=ranges(k,x,song,w);return cut(song,...(ci==null?r.sent:r.ch[+ci]))})().catch(e=>{SLC.delete(id);throw e});
 SLC.set(id,P);while(SLC.size>24)SLC.delete(SLC.keys().next().value);return P}
L._in3=Object.assign({},IN3,{load:enLoad});
L.reg('enIntro',{run:(stage,o)=>L.intro3(stage,o)});
// 고르기 판 한 칸(8박 · 반주째 · 못갖춘 음절 몫 앞당김 lead) · 깔 토막(곡 앞머리 2마디) — 잘라 낸 사본만 남김(곡은 core 캐시 몫 · 폰 메모리 64MB 선)
const CL=new Map();
function keep(id,p){CL.set(id,p);p.catch(()=>CL.delete(id));while(CL.size>10)CL.delete(CL.keys().next().value);return p}
function cellClip(k,w){const id=k+':'+w;if(CL.has(id)){const p=CL.get(id);CL.delete(id);CL.set(id,p);return p}
 if(!hasDrill(k))return keep(id,(async()=>{const r=bcRanges(k,w);if(!r)throw new Error('소리 없음: '+k);const song=await LOAD0(bcSongId(r.D)),B=r.D.beat_s,lead=r.lead,a=r.c.t0+r.c.ck[0][1]*r.D.eighth_s-lead,len=lead+8*B+.06;
  return {buf:cut(song,a,a+len,.006),off:0,len,lead}})());   /* 쌓기 곡의 문장 칸(반주째 · 8박) */
 return keep(id,(async()=>{const x=(await L.drillKeys())[k];if(!x)throw new Error('박 표 없음: '+k);const c=x.cells.find(c=>c.who===(w==='pa'?'A':'B')),song=await LOAD0(songId(x));
  const lead=Math.max(0,-(c.vstart_ms||0)/1000)+.06,len=lead+8*x.beat_s+.06;return {buf:cut(song,c.t0-lead,c.t0-lead+len,.006),off:0,len,lead}})())}
let BKP=null;
const backing=()=>BKP||(BKP=(async()=>{const x=(await L.drillKeys())[PKEYS[0]];if(!x)return null;const song=await LOAD0(songId(x)),z=x.cells[0].t0;   /* 첫 칸 앞 = 반주만 2마디(8박) */
 return {buf:cut(song,0,z,.002),off:0,len:z,gain:.5}})().catch(e=>{BKP=null;throw e}));

// ── 날짜 · 공부한 날 ──
let HOLD=null;const today=()=>HOLD||L.today();   /* 12-23 검수 🔴: 하루 판 도중 자정을 넘겨도 시작한 날의 기록에 씀(홈으로 돌아갈 때 풂) */
const nextDay=s=>{const [y,m,d]=s.split('-').map(Number),x=new Date(Date.UTC(y,m-1,d+1));return x.toISOString().slice(0,10)};
const dnum=s=>{const [y,m,d]=s.split('-').map(Number);return Math.round(Date.UTC(y,m-1,d)/864e5)};
const sdIdx=()=>{const i=ST.sd.indexOf(today());return i<0?ST.sd.length:i};          // 오늘이 몇 번째 공부한 날(0부터)
const lastSd=()=>ST.sd.filter(d=>d<today()).pop()||null;
const dayRec=(d)=>{d=d||today();return ST.days[d]||(ST.days[d]={call:0,resp:0,done:{},plan:null,kind:null,stats:{}})};
const repsOf=d=>{const r=ST.days[d||today()];return r?r.call+r.resp:0};
const mdOf=s=>{const [,m,d]=s.split('-');return t('md',+m,+d)};
const learned=()=>Object.keys(ST.spots);
function dueList(sd){const w=s=>UI==='ja'&&SPOT[s]&&SPOT[s].kind==='R'?1.5:1;   /* 언어별 약점 비중 1.5배(일본어 = R · 한국어 = F · F 는 이번 판에 없음) */
 return learned().filter(id=>ST.spots[id].box<IV.length&&ST.spots[id].due<=sd).sort((a,b)=>{const A=ST.spots[a],B=ST.spots[b];return (sd-B.due+1)*w(b)-(sd-A.due+1)*w(a)||B.w-A.w})}
// 같은 문장 자리끼리 이웃하지 않게(간격 ≥ 2) 순서를 다시 놓음
function spread(ids){const out=[],rest=ids.slice();const line=id=>SPOT[id]?SPOT[id].pair+':'+SPOT[id].side:id;
 while(rest.length){let i=rest.findIndex(id=>!out.slice(-2).some(o=>line(o)===line(id)));if(i<0)i=0;out.push(rest.splice(i,1)[0])}return out}
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function mkQ(id){const s=SPOT[id],p=PAIR[s.pair],ln=p[s.side],o0=(UI==='ko'?s.opts_ko:s.opts_ja)||s.opts,ord=shuffle([0,1,2]);
 /* 가림(README 규칙 1 · 판독 2차): 같은 문장의 다른 자리 + 같은 쌍 다른 줄의 자리 답(can · go ahead 처럼 이 줄에도 나오면 그 문제 답이 보임) → … */
 const mask=[...(s.same_line||[]).map(x=>SPOT[x]&&SPOT[x].at),...p.spots.filter(x=>x.side!==s.side).map(x=>x.at)].filter((a,j,A)=>a&&a!==s.at&&A.indexOf(a)===j);
 return {id,kind:s.kind,who:whoOf(p.key,s.side),text:ln.text,at:s.at,mask,opts:ord.map(i=>o0[i]),ans:ord.indexOf(0),
  clip:()=>cellClip(p.key,s.side),ctx:s.kind==='C'&&s.side==='me'?()=>cellClip(p.key,'pa'):null,note:(s.note||{})[UI]||'',mean:ln[UI]||''}}
// 다음 새 쌍: 아직 안 배운 첫 쌍과 같은 단원 · 같은 날 몫에서 n 개
//  12-24 2권: 고른 권(ST.vol · 기본 1권)에서 먼저 · 그 권을 다 했으면 다른 권 · 소리가 아직 없는 쌍(준비 중)은 건너뜀
const curVol=()=>ST.vol===2?2:1;
const prac=()=>PRACS[curVol()];
const volOf=k=>UN[PAIR[k].u].vol;
function nextPairs(n){const v=curVol(),ok=k=>!ST.pairs[k]&&playable(k);const f=PKEYS.find(k=>ok(k)&&volOf(k)===v)||PKEYS.find(ok);if(!f)return [];const p=PAIR[f];return PKEYS.filter(k=>ok(k)&&PAIR[k].u===p.u&&PAIR[k].day===p.day).slice(0,n)}
const volReady=v=>{const ks=UN.filter(u=>u.vol===v).flatMap(u=>u.pairs.map(p=>p.key));return ks.length>0&&ks.every(k=>ST.pairs[k])};   // 권 무대 = 그 권의 모든 쌍을 배운 뒤
// 귀 재 보기 벌: ear_adv.json(표현 담당 · {A:[자리 id…]} · {A:{spots:[…]}} · {sets:{A:…}} 어느 꼴이든) → 없거나 비면 A 만 단원 R 자리 12개로 대신(같은 문장 하나씩 · 고르기 연습 자리 뺌 · 소리 있는 쌍만)
let EAR={};
function earFallback(){const ids=[];for(const u of UN.filter(u=>u.target==='R'))for(const p of u.pairs){if(!playable(p.key))continue;for(const side of ['pa','me']){const s=p.spots.find(s=>s.side===side&&!Object.values(PRACS).includes(s.id));if(s)ids.push(s.id)}}return spread(ids.slice(0,12))}
function earLoad(j){const S=j&&(j.sets||j)||{};for(const x of ['A','B','C']){const v=S[x],ids=Array.isArray(v)?v:v&&Array.isArray(v.spots)?v.spots:[];
  const ok=ids.map(i=>typeof i==='string'?i:i&&i.id).filter(i=>SPOT[i]&&playable(SPOT[i].pair));if(ok.length&&ok.length===ids.length)EAR[x]=ok}}   /* 벌은 12개가 다 소리가 있을 때만(같은 꼴 · 다른 문장 비교라 빠지면 점수를 못 견줌) · 아니면 A 는 대신 벌 */
// 표현 담당 자료(없거나 비어도 돎): 이야기 · 짝말 · 나선
let STORY={},WORDS={};
const tx=o=>!o?'':typeof o==='string'?o:o[UI]||'';
const rxw=s=>new RegExp('(^|[^A-Za-z\'])'+s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![A-Za-z])','i');
// 짝말 소리 = 그 짝말이 든 덩어리 하나(속도 그대로 · 잘라 내기만) · 덩어리 경계에 걸치면 그 문장
function wordClip(txt,k0){const ks=k0&&PAIR[k0]?[k0]:PKEYS,re=rxw(txt);
 for(const k of ks)for(const w of ['pa','me']){const s=SENT[k][w],ci=s.chunks.findIndex(c=>re.test(c.jp));if(ci>=0)return ()=>enLoad('en:'+k+':'+w+':'+ci);if(re.test(s.jp))return ()=>enLoad('en:'+k+':'+w)}
 return ()=>Promise.reject(new Error('짝말 소리 없음: '+txt))}
/* 짝말 목록: words_adv.json[단원] = [{t, ko, ja, pair, note_ko, note_ja}] 먼저 · 없으면 C 자리 풀이 쪽지에서(첫 줄 「짝말 → /소리/」 앞 · 「」 안 = 뜻 · 둘째 줄 첫 마디 = 헷갈리는 것) */
function wordsOf(u,ks){if(!u||u.target!=='C'||!u.pairs.some(p=>playable(p.key)))return [];const w=WORDS[u.key],inK=k=>!ks||!k||ks.includes(k);
 if(Array.isArray(w)&&w.length)return w.filter(x=>x&&x.t&&inK(x.pair)).map(x=>({t:x.t,mean:x[UI]||'',note:x['note_'+UI]||'',clip:wordClip(x.t,x.pair)}));
 const out=[],seen=new Set();
 const L1=UI==='ja'?/[\u3040-\u30ff\u4e00-\u9fff]/:HANGUL;   /* 뜻 = 설명 언어 글자가 든 「」만(발음 기호 등은 뺌) */
 for(const p of u.pairs){if(!inK(p.key))continue;for(const s of p.spots){if(s.kind!=='C')continue;const n=((s.note||{})[UI]||'').split('\n'),a=n[0].split(' → ')[0].trim();
  if(!a||a.length>40||!rxw(s.at).test(a)||[...seen].some(x=>rxw(a).test(x)))continue;seen.add(a.toLowerCase());   /* 이미 든 짝말 안의 낱말(halfway ⊂ meet us halfway)은 뺌 */
  const m=/「([^」]+)」/.exec(n[0]),nt=(n[1]||'').split(/ — | - /)[0].trim();out.push({t:a,mean:m&&L1.test(m[1])?m[1]:'',note:nt.length<=60?nt:'',clip:wordClip(a,p.key)})}}
 return out.slice(0,6)}
const earSetFor=sd=>sd===0?'A':sd===6?'B':sd===29?'C':null;

// ── 하루 짜기 ──
function planDay(kind){const sd=sdIdx(),due=dueList(sd),steps=[],L0=lastSd(),gap=L0?dnum(today())-dnum(L0):0;
 /* 12-24 2권: 새 쌍 몫 = (단원 첫 판이면 이야기 한 쪽) → 첫 듣기 → (C 단원 첫날 · 짝말이 있으면) 짝말 익히기 → 리듬(쌓기 곡 · 없으면 14칸) → 표적 판(단원 첫날 몫이면 ◇) → 역할 */
 const newPart=(np,story)=>{const p=PAIR[np[0]],u=UN[p.u],out=[];if(story)out.push({type:'story',u:p.u,k:np[0]});for(const k of np)out.push({type:'intro',k});
  if(u.target==='C'&&p.day===1&&wordsOf(u).length)out.push({type:'words',u:p.u});   /* C 단원 첫날 · 단원 짝말 2~3개(약 15~30초) */for(const k of np)if(hasRhythm(k))out.push({type:'rally',k});
  out.push(Object.assign({type:'target',ks:np},np.every(k=>PAIR[k].day===1)?{mix:u.key}:{}),{type:'role',ks:np});return out};
 if(!ST.sd.length){const np=nextPairs(2);if(!np.length)return {kind:'first',steps:[]};const tk=hasDrill(np[0])?np[0]:PKEYS.find(hasDrill);
  steps.push({type:'tut',k:tk},{type:'prac'},{type:'ear',set:'A',n:6});   /* 12-23 재검수: 첫날 귀 재 보기 12 → 6문제(91초 → 약 45초 · 기준점은 남김) */   /* 12-23 검수: 설계대로 따라 쳐 보기 맨 앞(첫 톡 ≈ 0:07) */
  steps.push(...newPart(np,false));return {kind:'first',steps}}   /* 첫 판이 먼저 · 이야기는 그 뒤(홈 「이야기 이어 읽기」 · 12-22 결정) */
 const ow=owedRole();if(kind!=='short'&&ow.length)steps.push({type:'role',ks:ow,owed:1});   /* 짧게 한 날의 쌍 역할 대화 = 다음 날 맨 앞(설계 §2-4) */
 const es=earSetFor(sd);if(es&&EAR[es]&&!ST.ear.some(e=>e.set===es))steps.push({type:'ear',set:es});
 if(kind==='short'){if(due.length)steps.push({type:'review',limit:120,max:7});   /* 12-23 재검수: 짧게 귀 점검 7문제까지 · 나머지는 내일 */const np=nextPairs(1);for(const k of np){steps.push({type:'intro',k});if(hasRhythm(k))steps.push({type:'rally',k,half:1})}if(np.length)steps.push({type:'target',ks:np,hearts:2,need:4});
  return {kind:'short',steps}}
 if(gap>=2&&learned().length){steps.push({type:'review',limit:180},{type:'rally',k:'auto'},{type:'target',ks:[],from:'wrong'},{type:'role',ks:'auto'});return {kind:'restart',steps}}
 if(due.length)steps.push({type:'review',limit:180});
 const v=curVol();if(volReady(v)&&!ST.vols[v]){steps.push({type:'volStage',v});return {kind:'review',steps}}   /* 권 끝: 새 말 대신 권 무대(§4-6) */
 const owe=Math.max(0,due.length-16),np=nextPairs(owe>16?1:2);
 if(np.length){const p=PAIR[np[0]],u=UN[p.u],d1=u.pairs.filter(q=>q.day<p.day).map(q=>q.key);
  if(d1.length&&d1.every(k=>ST.pairs[k])){const born=Math.max(...d1.map(k=>ST.pairs[k].date?dnum(ST.pairs[k].date):0));if(dnum(today())-born>1)steps.push({type:'relisten',ks:d1})}
  steps.push(...newPart(np,true));
  if(u.pairs.every(q=>ST.pairs[q.key]||np.includes(q.key)))steps.push({type:'stage',u:p.u})}
 else if(!due.length)steps.push({type:'review',limit:120,all:true});
 return {kind:owe>16?'slow':np.length?'normal':'review',steps}}

// 짧게 한 날(마지막 공부한 날)에 리듬만 하고 역할 대화를 못 한 쌍
function owedRole(){const L0=lastSd(),d=L0&&ST.days[L0];if(!d||d.kind!=='short'||!d.plan)return [];const ks=d.plan.steps.filter(x=>x.type==='rally'&&x.k&&x.k!=='auto').map(x=>x.k);
 return ks.filter(k=>ST.pairs[k]&&!(ST.sent[k+':me']&&ST.sent[k+':me'].role))}
// 걸리는 시간(초 · 12-23 실측 기준 · 판 하나씩) → 홈 단추 · 판 사이 한 장
function estStep(st){const sd=sdIdx();switch(st.type){case 'tut':return 15;case 'prac':return 15;case 'ear':return st.n?8*st.n+8:105;case 'intro':return 38;case 'rally':return estRally(st);
 case 'target':return st.need===4?55:75;case 'role':return 10+15*(Array.isArray(st.ks)?st.ks.length:1);case 'review':return Math.min(st.limit||180,12+9*Math.min(st.max||99,st.all?learned().length:dueList(sd).length));
 case 'relisten':return 35;case 'stage':return 100;case 'story':return 15;case 'words':return wordsOf(UN[st.u],st.ks).reduce((a,w)=>a+2+Math.max(2.5,Math.min(12,((w.note||'').length+(w.mean||'').length)/14)),0)+3;   /* words_en.js 머무는 시간과 같은 셈 */
 case 'volStage':return 3.4*2*UN.filter(u=>u.vol===st.v).reduce((a,u)=>a+u.pairs.length,0)+80;default:return 20}}
/* 리듬 단계 = 쌓기 곡 길이(곡마다 + 10초) · 없으면 14칸 곡 63초 */
const estRally=st=>{const sk=!st.plain&&st.k&&st.k!=='auto'&&!(st.half&&hasDrill(st.k))?songsOf(st.k):[];return sk.length?sk.reduce((a,x)=>a+EN_TRAIN.sec(x),0):63};
const estPlan=pl=>pl.steps.reduce((a,x)=>a+estStep(x),0)+2*pl.steps.length;
const minOf=sec=>Math.max(1,Math.round(sec/60));
function dur(sec){if(sec<50)return t('secs',Math.max(10,Math.round(sec/10)*10));const h=Math.round(sec/30)/2;return h%1?t('minsH',Math.floor(h)):t('mins',h)}

// ── 판 하나씩 ──
const meta=(i,n)=>({scene:'',i,n});
const tpick=mode=>(k,...a)=>mode==='ear'&&{ok:'eOk',ng:'eNg',missed:'eMiss',hint:'hintEar'}[k]?t({ok:'eOk',ng:'eNg',missed:'eMiss',hint:'hintEar'}[k]):t(k,...a);
function addReps(c,r){const d=dayRec();d.call+=c|0;d.resp+=r|0;save()}
function stat(k,v){const d=dayRec();d.stats[k]=v;save()}
function hardAdd(first){const d=dayRec(),h=d.hard||(d.hard=[]);for(const f of first)if(!f.ok&&!h.includes(f.key))h.push(f.key);save()}   /* 오늘 틀린 자리(결과 「어려웠던 말」) */
// 간격 복습 기록(§5-2): 오늘 배운 자리는 안 옮김(배운 날) · 첫 번 맞힘 → 다음 칸 · 틀림 → 1
function srs(first,sd,isReview){for(const f of first){const s=ST.spots[f.key];if(!s)continue;if(s.born===sd&&!isReview){if(!f.ok)s.w++;continue}
  if(f.ok&&f.firstTry){s.box++;s.due=sd+(IV[s.box]||999);if(SPOT[f.key]&&SPOT[f.key].spiral_of&&!ST.moved[f.key])ST.moved[f.key]=today();   /* 나선: 앞 단원 꼴을 새 문장에서 알아들음 = 「옮겨 씀」 */const sp=SPOT[f.key],sk=sp.pair+':'+sp.side,h=ST.sent[sk]||(ST.sent[sk]={hear:[],say:[]});if(isReview&&sd!==s.born&&!h.hear.includes(sd))h.hear.push(sd)}
  else if(!f.ok){s.box=0;s.due=sd+1;s.w++}}save()}
function learn(ks,sd){for(const k of ks){if(!ST.pairs[k])ST.pairs[k]={born:sd,date:today()};for(const s of PAIR[k].spots)if(!ST.spots[s.id])ST.spots[s.id]={box:0,due:sd+1,w:0,born:sd,k:s.kind}}save()}
let WRONG=[];                                                                    // 오늘 귀 점검에서 틀린 자리(쉬고 온 날 리듬 · 표적 판)
function targetQs(st){const sd=sdIdx();let ids,kind;
 if(st.from==='wrong'){ids=WRONG.slice();kind=ids.length?SPOT[ids[0]].kind:'R'}
 else{const u=UN[PAIR[st.ks[0]].u],ord=[].concat(...Object.values(u.day_order||{}));kind=u.target;ids=ord.filter(id=>SPOT[id]&&st.ks.includes(SPOT[id].pair))}
 const fillR=spread(dueList(sd+1).filter(id=>!ids.includes(id)&&SPOT[id].kind===kind)),again=st.from==='wrong'?[]:ids.slice();return {ids,fill:[...fillR,...again]}}
// 문제가 0개인 단계(카드도 진행 칸도 없음)
function stepEmpty(st){const sd=sdIdx();
 if(st.type==='review')return !(st.all?learned().length:dueList(sd).length);
 if(st.type==='ear')return !(EAR[st.set]||[]).length;   /* n 개만 냄(아래 runStep) */
 if(st.type==='target'){if(!st.from&&!(st.ks&&st.ks.length))return true;const q=targetQs(st);return !q.ids.length&&!q.fill.length}
 if(st.type==='rally'&&st.k==='auto')return !WRONG.length&&!Object.keys(ST.pairs).length;
 if(st.type==='role'&&Array.isArray(st.ks))return !st.ks.length;
 if(st.type==='words')return !wordsOf(UN[st.u],st.ks).length;
 if(st.type==='volStage')return !UN.some(u=>u.vol===st.v&&u.pairs.some(p=>playable(p.key)));
 return false}
let LOSE=[];const HEARD=new WeakSet();                                                                     // ♥ 다 잃은 판에서 틀린 자리(다시 묻는 화면)
async function runStep(st,i,n){const sd=sdIdx(),m=meta(i,n);let r;
 if(st.type==='tut'){const k=st.k||PKEYS[0],s=SENT[k];CURS=s;TUTNOW=true;let got=0,tries=0,res='ok';document.body.classList.add('advTut');
  // 12-23 재검수: 문장은 가리고 「지금은 박만」(CSS body.advTut) · 통과 = 움직이는 점 근처(±75ms) 톡 2번. g_rally 는 공이 점에서 기다려 줄 때 아무 톡이나 받아 주므로
  //  그 판이 끝났을 때 점 근처 톡이 2번 안 되면 따라 쳐 보기를 한 번 더(최대 3번 · 막지는 않음 · 탭은 그대로 g_rally 로 감)
  try{for(;;){const old=L._rally;let mine=false,good=0;tries++;
   const near=()=>{const R=L._rally;if(!R||R===old||R.phase!=='tut'||!R.live)return false;const h=R.hnow()+L.lat.offset();return R.live.some(n=>n.tut&&!n.demo&&Math.abs(n.T-h)<.075)};
   const cnt=e=>{if(e.type==='keydown'&&(e.repeat||!/^(f|a|s|d| )$/i.test(e.key)))return;if(e.target&&e.target.closest&&e.target.closest('button'))return;if(near())good++;else TUTBLK++};
   addEventListener('pointerdown',cnt,true);addEventListener('keydown',cnt,true);
   const w=setInterval(()=>{const R=L._rally;if(!R||R===old||!R.stage||R.dead)return;try{got=R.live.filter(x=>x.tut&&!x.demo&&x.k&&x.k!=='miss').length}catch(e){}
    if(R.phase==='gap'||R.phase==='song'||R.phase==='end'){mine=true;clearInterval(w);const c=L._cur;if(c)c.abort()}},40);
   try{r=await L._runMod('rally',{key:k,item:{},sent:s,mode:'practice',prev:[],day:1,pilot:{calm:true},how:false},m)}finally{clearInterval(w);removeEventListener('pointerdown',cnt,true);removeEventListener('keydown',cnt,true)}
   if(!r&&!mine){res=null;break}if(r&&r.error){res='fail';break}addReps(0,got);TUTGOOD=good;if(good>=2||tries>=3)break}}
  finally{TUTNOW=false;CURS=null;document.body.classList.remove('advTut')}
  if(res==='ok'){ST.seen.tut=1;save()}return res}
 if(st.type==='prac'){r=await L._runMod('pick',{mode:'practice',qs:[mkQ(prac())],t:tpick('practice')},m);if(!r)return null;if(r.error)return 'fail';addReps(r.call,r.resp);ST.seen.pick=1;save();return 'ok'}
 if(st.type==='ear'){const all=EAR[st.set]||[],ids=st.n?all.filter((_,j)=>j%2===0).slice(0,st.n):all;r=await L._runMod('pick',{mode:'ear',qs:spread(ids).map(mkQ),t:tpick('ear')},m);if(!r)return null;if(r.error)return 'fail';addReps(r.call,r.resp);
  ST.ear.push({set:st.set,date:today(),sd,n:r.n,of:r.of});stat('ear',{set:st.set,n:r.n,of:r.of});return 'ok'}
 if(st.type==='review'){const ids=st.all?spread(shuffle(learned())):spread(dueList(sd));if(!ids.length)return 'ok';
  r=await L._runMod('pick',{mode:'review',qs:ids.map(mkQ),limit:st.limit,max:st.max,t:tpick('review')},m);if(!r)return null;if(r.error)return 'fail';addReps(r.call,r.resp);
  srs(r.first,sd,true);hardAdd(r.first);WRONG=r.first.filter(f=>!f.ok).map(f=>f.key);stat('review',{n:r.n,of:r.of});if(r.of&&r.n===r.of)await card({type:'allHeard'},null);return 'ok'}
 if(st.type==='intro'){const s=SENT[st.k];CURS=s;r=await L._runMod('enIntro',{key:st.k,item:{},sent:s,words:false,gate:false},m);CURS=null;if(!r)return null;if(!r.ok)return 'fail';
  if(!hasRhythm(st.k)){learn([st.k],sd);ST.pairs[st.k].last=sd;save()}return 'ok'}   /* 리듬 곡이 없는 쌍은 첫 듣기로 배움 */
 if(st.type==='story'){await X.unitStory(UN[st.u],st.k);return 'ok'}
 if(st.type==='words'){const items=wordsOf(UN[st.u],st.ks);if(!items.length)return 'ok';r=await L._runMod('pairWords',{items,t},m);if(!r)return null;if(r.error)return 'fail';addReps(r.call,r.resp);return 'ok'}
 if(st.type==='rally'){autoK(st);const k=st.k;if(!k||k==='auto')return 'ok';
  const s=SENT[k],hq=Q.get('how'),sk=st.plain||st.half&&hasDrill(k)?[]:songsOf(k),howO=hq!=null?hq==='1':!ST.seen.rally;
  if(sk.length){let call=0,resp=0,taps=0,of=0;   /* 쌓기 곡(구름 · 동전) — 나눈 쌍은 곡 둘을 차례로 */
   for(const x of sk){CURS=s;r=await L._runMod('rally',{key:x,item:{},sent:s,mode:'practice',prev:[],day:1,pilot:{calm:true},how:howO,stack:true},m);CURS=null;
    if(!r)return null;if(r.error||!r.ok)return 'fail';call+=r.reps|0;resp+=r.taps|0;taps+=r.taps|0;of+=r.of|0}
   addReps(call,resp);ST.seen.rally=1;ST.seen.stack=1;learn([k],sd);ST.pairs[k].last=sd;const rs=dayRec().stats.rally||{};rs[k]={taps,of,stack:1};stat('rally',rs);return 'ok'}
  if(!hasDrill(k)){learn([k],sd);return 'ok'}
  CURS=s;r=await L._runMod('rally',{key:k,item:{},sent:s,mode:'practice',prev:[],day:1,pilot:{calm:true},how:hq!=null?hq==='1':!ST.seen.r14},m);CURS=null;   /* 12-25 검수: 짧은 곡(14칸)은 쌓기 곡과 꼴이 달라 처음 열 때 하는 법을 따로 */
  if(!r)return null;if(r.error||!r.ok)return 'fail';const P=L._rally&&L._rally.plan,plays=r.again?2:1,lis=P?P.bars.filter(b=>b.kind==='listen'&&(b.who==='pa'||b.who==='me')).length:0;
  addReps(lis*plays,r.sayAlong|0);ST.seen.rally=1;ST.seen.r14=1;learn([k],sd);ST.pairs[k].last=sd;const rs=dayRec().stats.rally||{};rs[k]={taps:r.taps|0,of:r.of|0};stat('rally',rs);return 'ok'}
 if(st.type==='target'){let ids,kind;
  const tq=targetQs(st);ids=tq.ids;const fill=tq.fill.map(mkQ);if(!ids.length&&!fill.length)return 'ok';
  r=await L._runMod('pick',{mode:'target',qs:ids.map(mkQ),fill,hearts:st.hearts||3,need:st.need||5,t:tpick('target')},m);if(!r)return null;if(r.error)return 'fail';addReps(r.call,r.resp);
  srs(r.first,sd,false);hardAdd(r.first);if(st.mix&&r.win&&!ST.nodes[st.mix+'.mix']){ST.nodes[st.mix+'.mix']=today();save()}   /* 지도 ◇ 섞어 묻기 */
  stat('target',{n:r.n,of:r.of,win:r.win,hearts:r.hearts});LOSE=r.first.filter(f=>!f.ok).map(f=>f.key).filter((x,j,a)=>a.indexOf(x)===j).slice(-3);return r.win||r.hearts>0||r.stuck?'ok':'lose'}
 if(st.type==='role'){let ks=st.ks;if(ks==='auto'){const k=dayRec().plan.steps.find(s=>s.type==='rally').k;ks=k?[k]:[]}if(!ks.length)return 'ok';
  r=await L._runMod('roleLite',{ks,t},m);if(!r)return null;if(r.error)return 'fail';addReps(r.call,r.resp);
  for(const k of r.said){const h=ST.sent[k+':me']||(ST.sent[k+':me']={hear:[],say:[]});if(!h.say.includes(sd))h.say.push(sd)}
  for(const k of ks){const h=ST.sent[k+':me']||(ST.sent[k+':me']={hear:[],say:[]});h.role=1}save();return 'ok'}
 if(st.type==='relisten'||st.type==='stage'){const ks=st.type==='relisten'?st.ks:UN[st.u].pairs.map(p=>p.key);
  if(!HEARD.has(st)){r=await L._runMod('allListen',{ks,t},m);if(!r)return null;if(r.error)return 'fail';addReps(r.call,0);if(st.type==='relisten')return 'ok';HEARD.add(st)}   /* 「한 번 더」는 고르기만 */
  const ids=spread(shuffle(UN[st.u].pairs.flatMap(p=>p.spots.map(s=>s.id))));
  r=await L._runMod('pick',{mode:'stage',qs:ids.map(mkQ),hearts:3,need:5,t:tpick('stage')},m);if(!r)return null;if(r.error)return 'fail';addReps(r.call,r.resp);srs(r.first,sd,true);hardAdd(r.first);
  if(r.win){ST.units[UN[st.u].key]=today();save()}stat('stage',{n:r.n,of:r.of,win:r.win,u:st.u});LOSE=r.first.filter(f=>!f.ok).map(f=>f.key).filter((x,j,a)=>a.indexOf(x)===j).slice(-3);return r.win||r.hearts>0||r.stuck?'ok':'lose'}
 /* 권 무대(§4-6 · 새 말 0): 그 권 대화를 쉬지 않고 이어 듣기 → 단원마다 한 자리 고르기(♥3 · 5개 먼저) → 「한 권 끝」 도장 · 권 맺음(결과 뒤 milestone) */
 if(st.type==='volStage'){const us=UN.filter(u=>u.vol===st.v),ks=us.flatMap(u=>u.pairs.map(p=>p.key)).filter(playable);if(!ks.length)return 'ok';
  if(!HEARD.has(st)){r=await L._runMod('allListen',{ks,t},m);if(!r)return null;if(r.error)return 'fail';addReps(r.call,0);HEARD.add(st)}
  const ids=spread(shuffle(us.map(u=>{const sp=u.pairs.filter(p=>playable(p.key)).flatMap(p=>p.spots);return sp.length?sp[Math.floor(Math.random()*sp.length)].id:null}).filter(Boolean)));
  r=await L._runMod('pick',{mode:'stage',qs:ids.map(mkQ),hearts:3,need:Math.min(5,ids.length),t:tpick('stage')},m);if(!r)return null;if(r.error)return 'fail';addReps(r.call,r.resp);srs(r.first,sd,true);hardAdd(r.first);
  if(r.win){ST.vols[st.v]=today();save()}stat('volStage',{n:r.n,of:r.of,win:r.win,v:st.v});LOSE=r.first.filter(f=>!f.ok).map(f=>f.key).filter((x,j,a)=>a.indexOf(x)===j).slice(-3);return r.win||r.hearts>0||r.stuck?'ok':'lose'}
 return 'ok'}

/* 쉬고 온 날 「틀린 쌍 리듬」: 어느 쌍을 할지 판 사이 한 장 전에 정함(카드 이름 · 시간이 실제 판과 같게 · 12-25 검수) */
function autoK(st){if(st.type!=='rally'||st.k!=='auto')return;const w=WRONG.map(id=>SPOT[id].pair).filter(hasRhythm);
 const k=w[0]||Object.keys(ST.pairs).filter(hasRhythm).sort((a,b)=>(ST.pairs[a].last||0)-(ST.pairs[b].last||0))[0];if(k)st.k=k}
/* 같은 날 같은 판이 둘 이상이면(첫 듣기 · 리듬) 몇 번째 대화인지 · 장면 이름 — 「✓ 구문 쌓기 → 구문 쌓기」 처럼 같아 보이지 않게 */
function ordOf(S,j){const x=S[j];if(!x||!['intro','rally'].includes(x.type))return '';const same=S.filter(y=>y.type===x.type);if(same.length<2)return '';
 const n=same.indexOf(x),u=PAIR[x.k]?UN[PAIR[x.k].u]:null;return (t('ord')[n]||String(n+1))+(u?' · '+u.title[UI]:'')}
// ── 판 사이 한 장(다음에 손이 할 일 · 1.6초 · 누르면 바로) ──
const NXI={pick:'<svg viewBox="0 0 28 28" aria-hidden="true"><rect x="4" y="4" width="20" height="5" rx="2.5" fill="currentColor"/><rect x="4" y="11.5" width="20" height="5" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="4" y="19" width="20" height="5" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
 tap:'<svg viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="4.5" fill="currentColor"/><circle cx="14" cy="14" r="10" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>',
 ear:'<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M9 19.5c0 3 2 4.5 4 4.5 3.5 0 3.5-4 6-6 1.6-1.3 3-3.3 3-6.5a8 8 0 0 0-16 0"/><path d="M10.5 11.5a3.5 3.5 0 0 1 7 0c0 2-2 2.5-2 4.5"/></svg>',
 say:'<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><rect x="10" y="3" width="8" height="14" rx="4"/><path d="M5.5 13a8.5 8.5 0 0 0 17 0M14 21.5V25"/></svg>'};
function nxOf(st){const u=st.ks&&st.ks.length&&PAIR[st.ks[0]]?UN[PAIR[st.ks[0]].u]:null,h=st.hearts||3,nd=st.need||5;
 return {tut:['tap',t('nTut')],prac:['pick',t('nPrac')],ear:['pick',t('nEar',st.n||(EAR[st.set]||[]).length),t('nEarS')],review:['ear',t('nReview')],intro:['ear',t('nIntro')],rally:['tap',isStack(st)?t('nStack'):t('nRally')],words:['say',t('nWords')],volStage:['pick',t('nVolStage')],
  target:['pick',(u&&u.target==='C'||st.from==='wrong'&&WRONG[0]&&SPOT[WRONG[0]].kind==='C')?t('nTargetC',nd,h):t('nTarget',nd,h)],role:['say',t('nRole')],relisten:['ear',t('nRelisten')],stage:['pick',t('nStage')],allHeard:['ear',t('allHeard'),' ']}[st.type]||['tap','']}
// 판 사이 한 장: ✓ 방금 끝난 것 → 다음 것 · 걸리는 시간(누르면 바로)
const snOf=st=>{if(!st)return '';const c=st.type==='target'&&(st.ks&&st.ks.length&&PAIR[st.ks[0]]&&UN[PAIR[st.ks[0]].u].target==='C'||st.from==='wrong'&&WRONG[0]&&SPOT[WRONG[0]].kind==='C');return t(c?'sn_targetC':isStack(st)?'sn_stack':'sn_'+st.type)};
const isStack=st=>st.type==='rally'&&!st.plain&&st.k&&st.k!=='auto'&&!(st.half&&hasDrill(st.k))&&songsOf(st.k).length>0;
function card(st,prev,oc,op){autoK(st);if(prev)autoK(prev);   /* 앞 판이 'auto' 리듬이면 실제로 돈 곡 이름(구문 쌓기)으로 */const [ic,a,b0]=nxOf(st),hb=st.type==='allHeard',b=oc||b0;$('nxIc').innerHTML=NXI[ic];$('nxA').textContent=a;
 $('nxD').textContent=st.owed?t('owedD'):prev?'✓ '+snOf(prev)+(op?' · '+op.split(' · ')[0]:''):'';$('nxB').textContent=hb?'':(b?b+' · ':'')+dur(estStep(st));show('nx');
 return new Promise(r=>{let done=false;const go=()=>{if(done)return;done=true;$('nx').onpointerdown=null;r()};$('nx').onpointerdown=go;setTimeout(go,hb?1500:b?3000:2000)})}

// ── 하루 돌리기 ──
let RUNNING=false,NEXTST=null;
L.stepSec=()=>NEXTST?dur(estStep(NEXTST)):'';   /* g_intro 단추 아래 작은 글(걸리는 시간) */
async function runDay(kind){if(RUNNING)return;RUNNING=true;HOLD=L.today();try{
 try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persisted().then(p=>p||navigator.storage.persist()).catch(()=>{})}catch(e){}   /* 기록 지키기(누른 순간 한 번) */
 const d=dayRec();if(!d.plan||kind==='short'&&d.kind!=='short'&&!Object.keys(d.done).length||kind==='more'){d.plan=kind==='more'?{kind:'review',steps:[{type:'review',limit:120,all:true}]}:planDay(kind);d.done={};d.kind=d.plan.kind}
 if(!ST.sd.includes(today())){ST.sd.push(today());ST.sd.sort()}save();
 const S=d.plan.steps;if(!d.skip)d.skip={};let prev=null;
 for(let i=0;i<S.length;i++){if(d.done[i]){if(!d.skip[i])prev=S[i];continue}
  if(stepEmpty(S[i])){d.done[i]=1;d.skip[i]=1;save();continue}   /* 12-23 검수: 문제 0개 단계는 카드 · 진행 칸 없이 넘김 */
  if(S[i].type==='story'){await runStep(S[i],0,0);d.done[i]=1;d.skip[i]=1;save();continue}   /* 이야기 한 쪽 = 그 자체가 화면(판 사이 한 장 · 진행 칸 없음) */
  const vis=S.map((x,j)=>x.type==='story'?false:j<i?!d.skip[j]:j===i||!stepEmpty(x)),vi=vis.slice(0,i).filter(Boolean).length,vn=vis.filter(Boolean).length;
  const nj=S.findIndex((x,j)=>j>i&&!d.done[j]&&x.type!=='story'&&!stepEmpty(x));NEXTST=nj>=0?S[nj]:null;   /* 첫 듣기 「다음」 단추가 실제 다음 단계를 말하게 */
  await card(S[i],prev,ordOf(S,i),prev?ordOf(S,S.indexOf(prev)):'');let r=await runStep(S[i],vi,vn);NEXTST=null;
  while(r==='lose'||r==='fail'){const a=r==='lose'?await askLose():await ask(t('noSnd'),t('retry'),t('skip'));if(a!=='again'){r='ok';break}r=await runStep(S[i],vi,vn)}
  if(r===null){home();return}d.done[i]=1;prev=S[i];save()}
 d.finished=1;if(d.kind==='first'&&!ST.story.v[curVol()])ST.story.due=1;save();result()}finally{RUNNING=false}}   /* 첫 판 뒤 홈 「이야기 이어 읽기」 */
// 지도 칸 · 골라서 하기: 판 몇 개를 이어서(판 사이 한 장 · 진 판은 한 번 더 / 넘어가기)
async function runSeq(steps){if(RUNNING)return;RUNNING=true;HOLD=L.today();try{if(!ST.sd.includes(today())){ST.sd.push(today());ST.sd.sort();save()}let prev=null;
 for(let i=0;i<steps.length;i++){const s=steps[i];if(stepEmpty(s))continue;await card(s,prev);let r=await runStep(s,i,steps.length);
  while(r==='lose'||r==='fail'){const a=r==='lose'?await askLose():await ask(t('noSnd'),t('retry'),t('skip'));if(a!=='again'){r='ok';break}r=await runStep(s,i,steps.length)}
  if(r===null)return;prev=s}}finally{RUNNING=false;HOLD=null}}
// 노트 · 레벨업 · 이야기의 문장 소리(누르면 그 문장 · 다시 누르면 처음부터)
let PSRC=null,PEL=null;
function stopPlay(){if(PSRC)try{PSRC.stop()}catch(e){}PSRC=null;if(PEL)PEL.classList.remove('plOn');PEL=null}
async function playKey(k,w,el){stopPlay();if(!PAIR[k])return;try{const c=L._in3.ctx(),buf=await enLoad('en:'+k+':'+w);if(c.state!=='running')await c.resume();stopPlay();
 const s=c.createBufferSource();s.buffer=buf;s.connect(c.destination);PSRC=s;PEL=el||null;if(el)el.classList.add('plOn');s.onended=()=>{if(PSRC===s){PSRC=null;if(el)el.classList.remove('plOn');PEL=null}};s.start()}catch(e){}}
const setVol=v=>{ST.vol=v===2?2:1;save()};
function ask(q,a,b){$('askQ').textContent=q;$('askA').textContent=a;$('askB').textContent=b;$('askS').hidden=true;$('askW').innerHTML='';show('ask');return new Promise(r=>{$('askA').onclick=()=>r('again');$('askB').onclick=()=>r('skip')})}
// ♥ 다 잃음: 틀린 말 2~3개(정답 자리 밑줄 · 뜻 · 소리 단추) · 「넘어가기 · 내일 다시 나와요」
function askLose(){const seen=new Set(),ids=LOSE.filter(id=>{const sp=SPOT[id];if(!sp)return false;const k=sp.pair+':'+sp.side;if(seen.has(k))return false;seen.add(k);return true}),p=ask(t('lose'),t('again'),t('skipTmr'));if(!ids.length)return p;
 $('askS').textContent=t('hard');$('askS').hidden=false;   /* 같은 문장은 한 줄 · 풀이 쪽지 · ▶ 는 나는 동안 표시 */
 $('askW').innerHTML=ids.map(id=>{const sp=SPOT[id],ln=PAIR[sp.pair][sp.side],nt=(sp.note||{})[UI]||'';
  return '<div class="askI"><button type="button" class="askP" data-id="'+id+'" aria-label="'+esc(t('replay'))+'">▶</button><span><b lang="en">'+uAt(ln.text,sp.at)+'</b><small>'+esc(ln[UI]||'')+'</small>'+(nt?'<small class="askN">'+esc(nt)+'</small>':'')+'</span></div>'}).join('');
 let src=null;$('askW').onclick=async e=>{const b=e.target.closest('.askP');if(!b)return;const sp=SPOT[b.dataset.id];try{const buf=await enLoad('en:'+sp.pair+':'+sp.side),c=L._in3.A.ctx;if(!c)return;if(c.state!=='running')await c.resume();
  if(src)try{src.stop()}catch(x){}for(const x of $('askW').querySelectorAll('.askP'))x.classList.remove('on');src=c.createBufferSource();src.buffer=buf;src.connect(c.destination);b.classList.add('on');const me=src;src.onended=()=>{if(src===me)b.classList.remove('on')};src.start()}catch(x){}};
 return p.then(a=>{if(src)try{src.stop()}catch(x){}return a})}

// ── 역할 대화 + 나란히 듣기(폰 안 녹음 · 저장 안 함 · 말 알아듣기 없음) ──
L.reg('roleLite',{async run(stage,o){const t=o.t,R={ok:true,first:[],call:0,resp:0,said:[]};const ctx=stage.audio.ctx;
 const root=document.createElement('div');root.className='rl';stage.win.append(root);
 let st=null,an=null,buf=null;   /* 마이크는 첫 상대 말을 들려주는 동안 허락을 받음(빈 화면으로 기다리지 않게) */
 const micP=(async()=>{try{st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true}})}catch(e){st=null}if(st&&stage.aborted){st.getTracks().forEach(x=>x.stop());st=null}
  if(st){an=ctx.createAnalyser();an.fftSize=1024;buf=new Float32Array(1024);ctx.createMediaStreamSource(st).connect(an)}})();
 const level=()=>{if(!an)return 0;an.getFloatTimeDomainData(buf);let s=0;for(let i=0;i<buf.length;i++)s+=buf[i]*buf[i];return Math.min(1,Math.sqrt(s/buf.length)*6)};
 const recs={};
 const bub=(k,w,cls)=>{const p=PAIR[k],ln=p[w],hs=p.spots.filter(s=>s.side===w).map(s=>s.at);let h=esc(ln.text);for(const a of hs)h=h.replace(new RegExp('\\b'+a.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b'),'<u>$&</u>');
  return '<div class="rlB '+w+' '+(cls||'')+'"><i>'+esc(whoOf(k,w))+'</i><b lang="en">'+h+'</b><small>'+esc(ln[UI]||'')+'</small></div>'};
 try{
  for(const k of o.ks){
   root.innerHTML=bub(k,'pa','on')+bub(k,'me','dim');stage.state('listen',t('paTurn'));
   const pb=await enLoad('en:'+k+':pa');if(stage.aborted)return R;let h=stage.audio.playBuf(pb,{});R.call++;await h.end;if(!await stage.wait(.3))return R;
   await micP;root.innerHTML=bub(k,'pa','dim')+bub(k,'me','on big');stage.state('speak',st?t('meTurn'):t('noMic'));
   const mb=await enLoad('en:'+k+':me'),dur=mb.duration+1.6;stage.timer(dur);
   let rec=null,chunks=[],voiced=0;if(st&&window.MediaRecorder){try{rec=new MediaRecorder(st);rec.ondataavailable=e=>chunks.push(e.data);rec.start()}catch(e){rec=null}}
   const tEnd=performance.now()+dur*1000;while(performance.now()<tEnd){if(!await stage.wait(.05)){if(rec)try{rec.stop()}catch(e){}return R}const lv=level();if(lv>.08)voiced++;if(lv>.02)stage.wave.me(lv)}
   if(rec){await new Promise(r=>{rec.onstop=r;try{rec.stop()}catch(e){r()}});try{const ab=await new Blob(chunks).arrayBuffer();recs[k]=await ctx.decodeAudioData(ab)}catch(e){}}
   if(voiced>=6){R.resp++;R.said.push(k)}
   root.innerHTML=bub(k,'pa','dim')+bub(k,'me','on');stage.state('listen',t('natTurn'));h=stage.audio.playBuf(mb,{});R.call++;await h.end;if(!await stage.wait(.4))return R}
  // 나란히 듣기: 내 소리 → 원어민(문장마다) · 다시 듣기 단추 하나 · 끝나면 「다음」(4초 뒤 저절로)
  const ks=o.ks;let tok=0;
  const playAll=async()=>{const my=++tok;for(const k of ks){if(my!==tok||stage.aborted)return;for(const el of root.querySelectorAll('.rlS'))el.classList.toggle('on',el.dataset.k===k);
    const row=root.querySelector('.rlS[data-k="'+k+'"]');
    if(recs[k]){row.dataset.p='mine';stage.state('review',t('mine'));const h=stage.audio.playBuf(recs[k],{glow:false});await h.end;if(my!==tok)return;await stage.wait(.25)}
    row.dataset.p='nat';stage.state('listen',t('native'));const nb=await enLoad('en:'+k+':me'),h2=stage.audio.playBuf(nb,{});R.call++;await h2.end;if(my!==tok)return;row.dataset.p='';await stage.wait(.35)}
   for(const el of root.querySelectorAll('.rlS'))el.classList.remove('on')};
  root.innerHTML='<div class="rlSide"><b class="rlT">'+esc(t('side'))+'</b>'+ks.map(k=>{const p=PAIR[k];let hx=esc(p.me.text);for(const s of p.spots.filter(s=>s.side==='me'))hx=hx.replace(new RegExp('\\b'+s.at.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b'),'<u>$&</u>');
   return '<div class="rlS" data-k="'+k+'"><span class="rlTg"><em class="m">'+esc(recs[k]?t('mine'):t('sideNone'))+'</em><em class="n">'+esc(t('native'))+'</em></span><b lang="en">'+hx+'</b><small>'+esc(p.me[UI]||'')+'</small></div>'}).join('')+'</div>';
  const foot=stage.foot;foot.innerHTML='<div class="rlBtns"><button type="button" class="btnSub" data-a="re">'+esc(t('replay'))+'</button><button type="button" class="btnMain inGo" data-a="go">'+esc(t('next'))+'</button></div>';
  let fin;const end=new Promise(r=>fin=r);foot.onclick=e=>{const b=e.target.closest('.rlBtns button');if(!b)return;if(b.dataset.a==='go')fin();else{const g=foot.querySelector('[data-a=go]');if(!g)return;g.classList.remove('auto','ready');playAll().then(()=>g.classList.add('ready'))}};
  await playAll();const g=foot.querySelector('[data-a=go]');if(g){g.classList.add('ready','auto')}
  const auto=stage.wait(4).then(ok=>{if(g&&g.classList.contains('auto'))fin()});await Promise.race([end,auto.then(()=>end)]);tok++;foot.onclick=null;   /* 아래 단추 자리는 다음 판(첫 듣기)도 씀 → 손잡이를 남기지 않음 */
 }finally{$('foot').onclick=null;micP.then(()=>{if(st)st.getTracks().forEach(x=>x.stop())})}
 return R}});
// 이어 듣기(단원 한 편 · 앞 이야기 다시 듣기): 대화 순서대로 원어민 목소리만 · 글은 소리가 나는 줄만 밝게
L.reg('allListen',{async run(stage,o){const t=o.t,R={ok:true,first:[],call:0};const root=document.createElement('div');root.className='rl all';stage.win.append(root);
 const rows=[];for(const k of o.ks)for(const w of ['pa','me'])rows.push([k,w]);
 root.innerHTML='<b class="rlT">'+esc(t('allListen'))+'</b>'+rows.map(([k,w],i)=>{const p=PAIR[k];return '<div class="rlL '+w+'" data-i="'+i+'"><i>'+esc(whoOf(k,w))+'</i><b lang="en">'+esc(p[w].text)+'</b></div>'}).join('')+'<div class="rlPad"></div>';
 /* 12-24: 한 줄씩 받으며 두 줄 앞까지만 미리(권 무대 = 64줄 · 곡 32개를 한꺼번에 풀면 폰이 죽음) */
 stage.state('listen',t('listen'));const bs=[],get=i=>i<rows.length?bs[i]||(bs[i]=enLoad('en:'+rows[i][0]+':'+rows[i][1])):null;get(0);get(1);
 for(let i=0;i<rows.length;i++){const b=await get(i);get(i+2);if(stage.aborted)return R;bs[i]=null;
  for(const el of root.querySelectorAll('.rlL'))el.classList.toggle('on',+el.dataset.i===i);const el=root.querySelector('.rlL[data-i="'+i+'"]');el.scrollIntoView({block:'center',behavior:'smooth'});
  const h=stage.audio.playBuf(b,{});R.call++;await h.end;if(!await stage.wait(rows[i][1]==='pa'?.25:.6))return R}
 return R}});

// ── 화면 ──
const show=id=>{for(const s of document.querySelectorAll('.scr'))s.classList.toggle('on',s.id===id);const tb=!!ST.sd.length&&['home','pkS','rec'].includes(id);$('advTabs').hidden=!tb;$('app').classList.toggle('tb',tb);   /* 첫날 꼴엔 아래 띠 없음 */
 for(const b of $('advTabs').querySelectorAll('button'))b.classList.toggle('on',b.dataset.go===id)};
function applyUI(){document.documentElement.lang=UI;{const a=$('hLangA');if(a){a.href='../start/index.html?intro=0&ui='+UI;a.setAttribute('aria-label',t('otherLang'))}}   /* 12-25 세 언어 첫 화면으로(이 무대 기록 dkbeat.en.adv · sd 그대로) */for(const e of document.querySelectorAll('[data-t]'))e.textContent=e.dataset.t==='promiseS'?t('promiseS',minOf(estPlan(planDay('day')))):e.dataset.t==='short'?t('short',minOf(estPlan(planDay('short')))):t(e.dataset.t);for(const e of document.querySelectorAll('[data-ta]'))e.setAttribute('aria-label',t(e.dataset.ta))}
function setUI(u){UI=u;ST.ui=u;save();build();partChunks();applyUI();home()}
const unitOfToday=()=>{const p=dayRec().plan,st=p&&p.steps.find(s=>s.ks&&s.ks.length);return st&&PAIR[st.ks[0]]?UN[PAIR[st.ks[0]].u]:PAIR[nextPairs(1)[0]]?UN[PAIR[nextPairs(1)[0]].u]:null};
/* 12-24 2권 홈: 첫날 = 권 이야기 한 줄(hook) · ▶ 하나 · 「일 영어부터」 작은 줄(2권 바로) / 2일째부터 = 권 한 줄 고르기 · 지금 단원 6칸(누르면 지도) · (첫 판 뒤) 이야기 이어 읽기 */
const volChips=v=>[1,2].map(x=>'<button type="button" data-vol="'+x+'" aria-pressed="'+(x===v)+'" class="'+(x===v?'on':'')+'"><b>'+esc(t('volN',x))+'</b> '+esc(t('vol'+x))+'</button>').join('');
function home(){HOLD=null;stopPlay();applyUI();const first=!ST.sd.length,d=ST.days[today()],fin=d&&d.finished,started=d&&d.plan&&Object.keys(d.done||{}).length;
 $('home').classList.toggle('first',first);$('hSave').hidden=canSave;
 const hook=tx(((STORY.vols||{})[curVol()]||{}).hook);
 $('hHook').textContent=hook;$('hHook').hidden=!first||!hook;$('hWork').hidden=!first||!PKEYS.some(k=>volOf(k)===2&&playable(k));
 $('hVol').hidden=first||!!(started&&!fin);$('hMap').hidden=first;$('hStory').hidden=first||!ST.story.due;
 if(first){$('hGo').innerHTML=esc(t('start'))+'<small>'+esc(t('startS'))+'</small>';$('hGo').onclick=()=>runDay('day');$('hWork').textContent=t('hWork');$('hWork').onclick=()=>{setVol(2);runDay('day')};show('home');return}
 $('hVol').innerHTML=volChips(curVol());$('hVol').onclick=e=>{const b=e.target.closest('[data-vol]');if(!b)return;setVol(+b.dataset.vol);home()};
 const ml=X.homeLine();$('hMap').innerHTML=ml;$('hMap').hidden=!ml;$('hMap').onclick=()=>X.mapOpen();
 $('hStory').textContent=t('stReadBtn');$('hStory').onclick=()=>X.firstStory().then(home);
 const L0=lastSd(),gap=L0?dnum(today())-dnum(L0):0,np=nextPairs(2),u=unitOfToday(),owe=dueList(sdIdx()).length;
 $('hReps').textContent=repsOf();$('home').classList.toggle('r0',!repsOf());   /* 12-25 검수: 시작 전 「0」 이 가장 큰 글이 되지 않게 */
 const pl=fin||started?null:planDay('day'),mins=pl?minOf(estPlan(pl)):2,npl=pl?pl.steps.filter(x=>x.type==='intro').length:0;
 const owed=pl&&pl.steps[0]&&pl.steps[0].owed;
 $('hLine').textContent=owed?(u?t('hNew',u.title[UI])+'\n':'')+t('owedH'):fin?t('hDone'):started?(u?t('hNew',u.title[UI]):''):gap>=2&&learned().length?(owe?t('hBack',gap,owe):t('hBack0',gap)):owe>32?t('hSlow'):np.length&&u?t('hNew',u.title[UI])+(owe&&npl?'\n'+t('hTwo',owe,npl):''):t('hAll');
 $('hGo').innerHTML=esc(fin?t('more'):started?t('cont'):t('today',mins));$('hGo').onclick=()=>runDay(fin?'more':'day');
 $('hShort').hidden=!!(fin||started||gap>=2&&learned().length||!np.length);$('hShort').onclick=()=>runDay('short');
 show('home')}
const uAt=(txt,at)=>{let h=esc(txt);if(at)h=h.replace(new RegExp('\\b'+at.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b'),'<u>$&</u>');return h};
const unitTitle=u=>UN[u]?UN[u].title[UI]:'';
const SEAL=n=>n>=2?'●':n===1?'◐':'○';
function result(){applyUI();const d=dayRec(),s=d.stats,sd=sdIdx();CALM=minOf(estPlan(planDay('day')));
 $('rReps').textContent=repsOf();let h='';
 if(s.ear)h+='<div class="rCard"><div class="rEarH"><b>'+esc(t('rEar'))+'</b><span><em>'+s.ear.n+'</em> / '+s.ear.of+'</span></div>'+earSvg([{n:s.ear.n,of:s.ear.of,set:s.ear.set,date:today()}],true)+'<small>'+esc(t('rEarS'))+'</small></div>';
 const rows=[];if(s.target)rows.push(t('rPick',s.target.n,s.target.of));if(s.review)rows.push(t('nReview').split(' · ')[0]+' '+s.review.n+'/'+s.review.of);
 const rl=s.rally||{};const rt=Object.values(rl).reduce((a,x)=>[a[0]+x.taps,a[1]+x.of],[0,0]);if(rt[1])rows.push(t('rRally',rt[0],rt[1]));
 if(s.stage&&s.stage.win)h+='<p class="rStamp">'+esc(t('stamp'))+' <span>'+esc(unitTitle(s.stage.u))+'</span></p>';
 if(s.volStage&&s.volStage.win)h+='<p class="rStamp">'+esc(t('volStamp'))+' <span>'+esc(t('volN',s.volStage.v))+'</span></p>';
 if(rows.length)h+='<div class="rRow">'+rows.map(x=>'<span>'+esc(x)+'</span>').join('')+'</div>';
 const ks=[...new Set(d.plan.steps.flatMap(x=>Array.isArray(x.ks)?x.ks:x.k&&x.k!=='auto'?[x.k]:[]))].filter(k=>PAIR[k]);
 if(ks.length)h+='<ul class="rSents">'+ks.flatMap(k=>['pa','me'].map(w=>{const c=ST.sent[k+':'+w]||{hear:[],say:[]},p=PAIR[k];
  const nw=ST.pairs[k]&&ST.pairs[k].born===sd;   /* 오늘 배운 문장 = 「✓ 오늘 배움」(들림은 다음 공부한 날부터 잼) */
  return '<li><b lang="en">'+esc(p[w].text)+'</b><small>'+esc(p[w][UI]||'')+'</small><span class="rMk">'+(nw?'<i class="rLearn">'+esc(t('rNew'))+'</i>':'<i title="'+esc(t('rHear'))+'">'+esc(t('rHear'))+' '+SEAL(c.hear.length)+'</i>')+(w==='me'&&c.say.includes(sd)?'<i>'+esc(t('rSay'))+' ◐</i>':w==='me'&&!nw?'<i>'+esc(t('rSay'))+' '+(c.say.length?'◐':'○')+'</i>':'')+(w==='me'&&X.deep(k)?'<i class="deep">'+esc(t('deep'))+'</i>':'')+'</span></li>'})).join('')+'</ul>';
 const owe=dueList(sd+1).length;if(owe&&(d.kind==='restart'||owe>16))h+='<p class="rOwe">'+esc(t('rOwe',owe,Math.max(1,Math.ceil(owe/16))))+'</p>';
 const hd=(d.hard||[]).filter(id=>SPOT[id]);
 if(hd.length)h+='<div class="rCard rHard"><b>'+esc(t('hardTmr',hd.length))+'</b>'+hd.slice(0,3).map(id=>{const sp=SPOT[id],ln=PAIR[sp.pair][sp.side],nt=(sp.note||{})[UI]||'';
  return '<p><b lang="en">'+uAt(ln.text,sp.at)+'</b><small>'+esc(nt||ln[UI]||'')+'</small></p>'}).join('')+'</div>';   /* 12-23 재검수: 풀이 쪽지를 판 끝에 다시 */
 const tm=mdOf(nextDay(today()));$('rTmrF').textContent=owe?t('rTmrN',tm,owe):t('rTmr',tm);   /* 「끝」 단추 바로 위 고정 */
 $('rBody').innerHTML=h;$('rCal').onclick=calendar;$('rEnd').onclick=()=>{$('rEnd').onclick=null;X.milestone().then(home)};show('res')}   /* 끝 → (단원 끝 · 권 맺음 · 레벨업 한 화면) → 홈 */
function earSvg(pts,one){const W=300,H=one?96:150,P=22,y=n=>H-P-(H-2*P)*n/12,x=i=>pts.length<2?W/2:P+(W-2*P)*i/(pts.length-1);
 return '<svg class="earSvg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(t('recEar'))+'"><line x1="'+P+'" x2="'+(W-P)+'" y1="'+y(12)+'" y2="'+y(12)+'" class="g0"/><line x1="'+P+'" x2="'+(W-P)+'" y1="'+y(0)+'" y2="'+y(0)+'" class="g0"/>'
  +'<line x1="'+P+'" x2="'+(W-P)+'" y1="'+y(4)+'" y2="'+y(4)+'" class="ch"/><text x="'+(W-P)+'" y="'+(y(4)-5)+'" text-anchor="end" class="chT">'+esc(t('rChance',one&&pts[0]?Math.round(pts[0].of/3)+'/'+pts[0].of:'1/3'))+'</text>'
  +(pts.length>1?'<polyline points="'+pts.map((p,i)=>x(i)+','+y(p.n*12/p.of)).join(' ')+'" class="ln"/>':'')
  +pts.map((p,i)=>'<circle cx="'+x(i)+'" cy="'+y(p.n*12/p.of)+'" r="6" class="pt"/><text x="'+x(i)+'" y="'+(H-4)+'" text-anchor="middle" class="dT">'+esc(mdOf(p.date))+'</text>').join('')+'</svg>'}
let CALM=8;function calendar(){const d=L.dateOf(1).replace(/-/g,''),n=new Date(),hh=String(n.getHours()).padStart(2,'0'),mm=String(n.getMinutes()).padStart(2,'0');
 const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//dokadoka-beat//adv//EN','BEGIN:VEVENT','UID:adv-'+d+'@dokadoka-beat','DTSTAMP:'+d+'T000000','DTSTART:'+d+'T'+hh+mm+'00','DURATION:PT'+CALM+'M','SUMMARY:'+t('calT',CALM),'URL:'+location.href.split('?')[0],'BEGIN:VALARM','TRIGGER:-PT0M','ACTION:DISPLAY','DESCRIPTION:'+t('calT',CALM),'END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([ics],{type:'text/calendar'}));a.download='dokadoka-english.ics';document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
function record(){HOLD=null;stopPlay();applyUI();const pts=ST.ear.slice(),sents=Object.values(ST.sent).filter(c=>c.hear.length>=2).length,tot=PKEYS.length*2;
 const area=k=>{const ids=learned().filter(id=>SPOT[id]&&SPOT[id].kind===k),all=Object.values(SPOT).filter(s=>s.kind===k).length,firm=ids.filter(id=>ST.spots[id].box>=2).length;return [ids.length,firm,all]};
 $('recBody').innerHTML='<div class="rCard"><b>'+esc(t('recEar'))+'</b>'+(pts.length?earSvg(pts,false)+'<small>'+esc(t('recNote'))+'</small>':'<p class="recNone">'+esc(t('recNone'))+'</p>')+'</div>'
  +'<div class="rCard"><div class="rEarH"><b>'+esc(t('recLearn'))+'</b><span><em>'+sents+'</em> / '+tot+'</span></div><small>'+esc(t('recDays',ST.sd.length))+'</small></div>'
  +'<div class="rCard"><b>'+esc(t('recArea'))+'</b>'+['R','C'].map(k=>{const [n,f,a]=area(k);return '<div class="aBar"><span>'+esc(t(k==='R'?'aR':'aC'))+'</span><i><u style="width:'+(a?100*n/a:0)+'%"></u><s style="width:'+(a?100*f/a:0)+'%"></s></i><em>'+f+' / '+a+'</em></div>'}).join('')+'</div>';
 /* 12-24 2권: 레벨(맨 위) · 귀 점수가 처음보다 4점 넘게 오르면 한 줄 · 「옮겨 씀」 수 · 내 표현 노트 · 기록 받기 */
 const lv=X.level(),P=X.xp(),e0=pts[0],e1=pts[pts.length-1],up=pts.length>1?Math.round(e1.n*12/e1.of-e0.n*12/e0.of):0,mv=Object.keys(ST.moved).filter(id=>SPOT[id]).length;
 $('recBody').insertAdjacentHTML('afterbegin','<div class="rCard recLv"><div class="rEarH"><b>'+esc(t('lvN',lv))+'</b><span>'+(X.toNext(P)!=null?esc(t('lvToNext',X.toNext(P))):'')+'</span></div><i class="recLvBar"><u style="width:'+Math.round(X.bar(P)*100)+'%"></u></i></div>');
 if(up>=4)$('recBody').querySelector('.rCard:nth-child(2)').insertAdjacentHTML('beforeend','<p class="recUp">'+esc(t('earUp',up))+'</p>');
 $('recBody').insertAdjacentHTML('beforeend',(mv?'<div class="rCard"><div class="rEarH"><b>'+esc(t('recMoved'))+'</b><span><em>'+mv+'</em></span></div></div>':'')
  +'<button type="button" class="pkGo" id="recNoteB"><span>'+esc(t('noteBtn'))+'</span><em>›</em></button>'
  +'<div class="recBk"><button type="button" class="btnSub" id="rGetE">'+esc(t('bkGive'))+'</button><button type="button" class="btnSub" id="rPutE">'+esc(t('bkPut'))+'</button></div><p class="recBkN" id="rBkN" aria-live="polite"></p>');
 $('recNoteB').onclick=()=>X.noteOpen(null);const nt=x=>{$('rBkN').textContent=x};
 $('rGetE').onclick=()=>L.advBackup&&L.advBackup.give(nt);$('rPutE').onclick=()=>L.advBackup&&L.advBackup.pick(nt);
 show('rec')}
/* 골라서 하기: 두 권(권 한 줄 = 그 권으로 넘김) · 단원마다 고르기 · 역할 대화 · 쌍마다 구문 쌓기(곡이 있을 때) · 리듬 따라 말하기(14칸 곡이 있을 때) — 고른 판이 바로 시작 */
function pickScr(){HOLD=null;stopPlay();applyUI();const ks=Object.keys(ST.pairs);let h='';
 if(!ks.length)h='<p class="recNone">'+esc(t('pkNone'))+'</p>';
 else{h+='<div class="avVol pkVol">'+volChips(curVol())+'</div>';if(learned().length)h+='<button type="button" class="pkGo" data-a="review"><span>'+esc(t('pkReview'))+'</span><em>▶</em></button>';
  for(const v of [1,2]){const us=UN.filter(u=>u.vol===v&&u.pairs.some(p=>ST.pairs[p.key]));if(!us.length)continue;h+='<h3 class="amV" id="pkV'+v+'">'+esc(t('volN',v)+' · '+t('vol'+v))+'</h3>';
   for(const u of us){const lk=u.pairs.filter(p=>ST.pairs[p.key]);h+='<b class="pkU"><small>'+esc(u.lab)+'</small> '+esc(u.title[UI])+'</b>';
    h+='<button type="button" class="pkGo" data-a="target" data-u="'+u.key+'"><span>'+esc(t(u.target==='C'?'pkPickC':'pkPickR'))+'</span><em>▶</em></button>';
    h+='<button type="button" class="pkGo" data-a="role" data-u="'+u.key+'"><span>'+esc(t('pkRole'))+'</span><em>▶</em></button>';
    for(const p of lk){if(songsOf(p.key).length)h+='<button type="button" class="pkGo" data-a="stack" data-k="'+p.key+'"><span>'+esc(t('pkStack')+' · '+dur(estRally({type:'rally',k:p.key})))+'<small lang="en">'+esc(p.me.text)+'</small></span><em>▶</em></button>';
     if(hasDrill(p.key))h+='<button type="button" class="pkGo" data-a="rally" data-k="'+p.key+'"><span>'+esc(songsOf(p.key).length?t('pkShort')+' · '+dur(63):t('pkRally'))+'<small lang="en">'+esc(p.me.text)+'</small></span><em>▶</em></button>'}}}}
 $('pkBody').innerHTML=h;show('pkS');const el=$('pkV'+curVol());if(el&&document.querySelector('#pkV1,#pkV2')!==el)el.scrollIntoView({block:'start'})}
async function freeRun(st){if(RUNNING)return;RUNNING=true;HOLD=L.today();try{if(!ST.sd.includes(today())){ST.sd.push(today());ST.sd.sort();save()}await card(st);const r=await runStep(st,0,0);if(r==='fail'){await ask(t('noSnd'),t('retry'),t('home'))}}finally{RUNNING=false}pickScr()}
$('pkBody').onclick=e=>{const vb=e.target.closest('[data-vol]');if(vb){setVol(+vb.dataset.vol);return pickScr()}const b=e.target.closest('.pkGo');if(!b)return;const a=b.dataset.a;
 if(a==='review')freeRun({type:'review',limit:180,all:!dueList(sdIdx()).length});
 else if(a==='rally')freeRun({type:'rally',k:b.dataset.k,plain:true});
 else if(a==='stack')freeRun({type:'rally',k:b.dataset.k});
 else if(a==='role'){const u=UN.find(x=>x.key===b.dataset.u);freeRun({type:'role',ks:u.pairs.filter(p=>ST.pairs[p.key]).map(p=>p.key)})}
 else if(a==='target'){const u=UN.find(x=>x.key===b.dataset.u),ks=u.pairs.filter(p=>ST.pairs[p.key]).map(p=>p.key);freeRun({type:'target',ks})}};

// ── 시작 ──
let X=null;   /* adv_map.js(지도 · 레벨 · 이야기 · 축하 · 노트) */
/* pairs = 14칸 곡이 있는 쌍(리듬 판 시험 en_adv_rally 가 이 열쇠로 골라서 하기 「리듬 따라 말하기」를 누름) · allPairs = 두 권 모든 쌍 */
window.LIVE_ADV={get tutOff(){return TUTBLK},get tutGood(){return TUTGOOD},get ui(){return UI},miss:MISS,get st(){return ST},get spots(){return SPOT},
 get pairs(){const o={};for(const k of PKEYS)if(hasDrill(k))o[k]=PAIR[k];return o},get allPairs(){return PAIR},get units(){return UN},get map(){return X},get ear(){return EAR},
 plan:planDay,due:dueList,sd:sdIdx,mkQ,cellClip,t,wordsOf,playable,songsOf,runSeq,bcOk:k=>hasDrill(k)?'drill':['pa','me'].map(w=>bcCell(k,w)?1:0).join('')};   /* bcOk = 시험용(쌓기 곡에서 문장 소리를 잘라 낼 수 있나) */
new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData')walk(m.target);else if(m.type==='attributes')walk(m.target);else for(const n of m.addedNodes)walk(n)}})
 .observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-label','title']});
$('xClose').onclick=()=>{const c=L._cur;if(!c)return;$('quit').hidden=false;c.pause()};
$('qNo').onclick=()=>{$('quit').hidden=true;const c=L._cur;if(c)c.resume()};
$('qYes').onclick=()=>{$('quit').hidden=true;const c=L._cur;if(c)c.abort()};
for(const b of document.querySelectorAll('[data-ui]'))b.onclick=()=>setUI(b.dataset.ui);
for(const b of $('advTabs').querySelectorAll('button'))b.onclick=()=>({home,pkS:pickScr,rec:record})[b.dataset.go]();
/* 표현 담당 자료(이야기 · 짝말 · 귀 재 보기 벌 · 나선)는 없어도 돎 · 단원 순서 = 권 → 장(story_adv.json units[].vol · ch 가 있으면 그것 · 없으면 VOLS 자리) */
const opt=f=>fetch(f).then(r=>r.ok?r.json():null).catch(()=>null);
Promise.all([Promise.all(UNITS.map(u=>getJ(u+'.json'))),opt('story_adv.json'),opt('words_adv.json'),opt('ear_adv.json'),opt('spiral_adv.json')]).then(async([us,sj,wj,ej,pj])=>{
 STORY=sj&&typeof sj==='object'?sj:{};WORDS=wj&&typeof wj==='object'?wj.units||{}:{};const SU=STORY.units||{};
 for(const u of us){const v=VOLS[1].includes(u.key)?1:2,x=SU[u.key]||{};u.vol=+x.vol===1||+x.vol===2?+x.vol:v;u.ch=+String(x.ch||'').split('-').pop()||VOLS[v].indexOf(u.key)+1}
 us.sort((a,b)=>a.vol-b.vol||a.ch-b.ch);for(const u of us)u.lab=u.vol+'-'+u.ch;
 UN=us;build();
 for(const x of Object.values((pj&&pj.units)||{}))for(const it of (x&&x.items)||[])if(it&&SPOT[it.spot]&&!SPOT[it.spot].spiral_of&&it.from_unit)SPOT[it.spot].spiral_of=it.from_unit+':'+(it.from_at||it.form||'');   /* 나선 표적 자리(단원 자료 spots[].spiral_of 가 먼저) */
 if(window.EN_TRAIN)await EN_TRAIN.ready.catch(()=>null);
 DKV=await L.drillKeys()||{};partChunks();earLoad(ej);if(!EAR.A)EAR.A=earFallback();
 X=window.ADV_MAP({get ST(){return ST},get UN(){return UN},get PAIR(){return PAIR},get PKEYS(){return PKEYS},get UI(){return UI},get STORY(){return STORY},
  tx,t,esc,save,show,today,SEAL,uAt,playable,hasRhythm,volReady,curVol,setVol,runSeq,home,record,who:whoOf,wordsOf,playKey,stopPlay});
 save();home();document.body.dataset.ready=1;
 if(!ST.sd.length&&DKV[PKEYS[0]])LOAD0(songId(DKV[PKEYS[0]])).catch(()=>{})})   /* 12-23 검수: 첫날 첫 곡 미리 받아 둠(따라 쳐 보기 첫 소리) */
 .catch(e=>{console.error(e);$('hLine').textContent=T.ko.noSnd+' / '+T.ja.noSnd;show('home')});
})();
