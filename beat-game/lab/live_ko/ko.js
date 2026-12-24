/* 도카도카 비트 · 라이브 무대 한국어판(일본인을 위한 한국어 · 시제품) — ko.js   2026-12-21 첫 판 · 12-24 권 · 장 구조 (dokabeat-game-engineer)
   영어판(../live_en/en.js)과 같은 꼴: ../live/core.js(판 껍데기 · 소리 시계 · 지연 보정) + ../live/g_rally.js(연습 판 14칸) + ../live/g_intro.js(새 말 소개 3쪽)를 그대로 쓴다(lab/live 원본은 안 고침).
   core 훅: LIVE._runMod · LIVE._cur / g_rally 훅: LIVE.drillKeys(이 박 표) · LIVE.tutFirst(따라 쳐 보기를 이 기록으로) — 영어판과 같은 훅 · 새 훅 없음.
   일본어 무대의 권 · 장 흐름을 이 파일 화면으로 옮김(core 의 홈 · 지도는 일본어 자료 · 한국어 글이 한 파일에 섞여 있어 그대로 못 씀):
     홈 = 오늘 반복 · 레벨(문턱 = core LV 와 같음 · 익힘 점 = 반복 수 합) · 이어 하기 큰 단추 · 1巻/2巻 고르기 · 장 지도(장마다 쌍 점 · 準備中 잠금)
     장 처음 = 장 앞 이야기(open) → 장 화면(대화 카드 = 듣기 + 고르기 · 고른 카드 아래 그 장면 한 줄 before) → (그 대화 처음이면 소개) → 연습 판 → 결과(뒷이야기 after · 문형 · 발음)
     → 다음 대화 … → 장의 곡 있는 대화를 다 하면 장 끝(close · 다음 장) · 레벨이 오르면 결과에 「レベルアップ」.
   자료: ko_curri.json(make_ko_curri.py 가 ko_ch*.json · ko_story_*.json 에서 만듦 · 권 · 장 순서 · 이야기) + 연 장의 ko_chNN.json(문장) + drill_ko.json(작곡 담당 · 곡 있는 쌍만 엶 → 곡이 들어오면 저절로 열림).
   글: 배울 한글은 일본어 무대 jp 자리(덩어리 글 · 크게)에 넣고 lang=ko · 읽기 칸(sound) = 가타카나 · 뜻 칸(ko) = 일본어 뜻. 순서 = 한글 → 가타카나 → 일본어 뜻.
     연습 판 시안 A(.raBox)는 문장 아래 가타카나 한 줄을 뜻 위에 끼움(점 자리는 g_rally fit 이 다시 잼) · 소개 ①② 쪽은 읽기 줄을 글 아래로(ko.css).
   화면 글: core · g_rally · g_intro 의 한국어 안내 글은 화면에 붙는 순간(MutationObserver) 사전 JA 로 바꾼다. 배울 한글(lang=ja → lang=ko 로 바꾼 칸)과 이 파일이 그린 화면(data-nt)은 건드리지 않음.
     사전에 없는 한글 안내 글은 LIVE_KO.miss 에 모음(시험이 0 인지 봄).
   소리: 문장 · 덩어리 mp3 가 따로 없음 → 연습 곡(베이스 하우스)의 첫 듣기 칸 목소리 구간을 잘라 씀(속도 그대로 · 잘라 낸 것뿐 · en.js 와 같은 셈).
   곡: drill_ko.json 의 files 이름 = 이 폴더(lab/live_ko/<이름>.mp3 · 사이트에선 pwa.js · sw.js 가 음원 저장소 dokadoka-beat-audio-lab 같은 길로 돌림 · 올리기 = tools/audio_push.sh).
   반복 수: 콜 = 듣는 칸 수 · 리스폰스 = 따라 친 칸(g_rally sayAlong) 수 · 합 = 오늘 반복. 소개(박 없음)의 소리는 안 셈.
   저장: localStorage 'dkbeat.ko.live'(일본어 무대 · 영어판과 따로 · 못 써도 판은 돎) = {v:1, days{날:{call,resp,runs,keys}}, runs{열쇠:판 수}, intro{열쇠:1}, story{장:1}, end{장:1}, vol, lv}.
   다음 자리(영상 단원 · KO_VIDEO_FLOW): 홈 아래 #hVid(지금은 숨김) · LIVE_KO.after = 대화 하나 끝난 뒤 부를 곳(지금은 없음).
   12-25 동전 구름 판(일본어 본편과 같은 판 · ../live/g_train.js): 작곡 담당 ko_bc.json(열쇠 '<대화>_bc' · 쌓기 곡 · tn = 글자 시각 kt · 낱말 kw · 뜻 kg)이 있는 대화는 구름 판,
     없는 대화는 지금 연습 곡 판(drill_ko.json) — g_rally 훅 LIVE.bcKeys(그 열쇠만 drillKeys 무대에서도 켬) · LIVE.bcLoad(core 를 안 띄우니 시작 때 직접) · LIVE.trainTx(구름 판 안내 글 = 일본어).
     구름 판 셈: 콜 = 원어민 칸(L) 수 × 판 수(r.reps) · 리스폰스 = 동전을 박에 맞게 친 칸(r.sayAlong).
   꼬리: ?reset=1 · ?tut=0|1 · ?how=0|1 · ?intro=0|1 · ?day=N(core: N일 뒤로 셈) · ?bc=0(구름 판 끔 · g_rally) */
(function(){'use strict';
const L=window.LIVE,Q=new URLSearchParams(location.search),$=id=>document.getElementById(id),esc=L.esc;
const SK='dkbeat.ko.live',HANGUL=/[\u1100-\u11ff\u3130-\u318f\uac00-\ud7a3]/;
if(Q.get('reset'))try{localStorage.removeItem(SK)}catch(e){}
const fresh=()=>({v:1,days:{},runs:{},intro:{},story:{},end:{},vol:1,lv:1,sc:{}});   /* sc = 대화별 점수(0~1 · 연습 판 맞은 톡 비율 · 복습 고르기) → 복습은 낮은 것부터 */
let ST=(()=>{try{const v=JSON.parse(localStorage.getItem(SK));if(v&&v.v===1&&v.days&&v.runs){const f=fresh();for(const k in f)if(v[k]==null)v[k]=f[k];return v}}catch(e){}return fresh()})();
const save=()=>{try{localStorage.setItem(SK,JSON.stringify(ST))}catch(e){}};

// ── 이 화면들의 글 · # = 숫자 자리 ──
const T={reps:'今日のくり返し',go:'会話#をスタート',t1:'約1分',t2:'約2分',tM:'約#分',dayN:'今日 #つ · #',stopOk:'今日はここまででもOK',coinLn:'コインを取ったセリフ',coinN:'リズムで取ったコイン',retryS:'コインが取れませんでした。もう一回やってみよう',next:'次の会話',again:'もう一回',list:'一覧',home:'ホーム',
 heard:'聞いた回数',said:'まねした回数',hit:'合ったタップ',dlg:'会話#',blk:'パート#',pat:'文型',tip:'発音',
 close:'閉じる',quitQ:'やめますか？',quitS:'いまのプレイは記録されません',quitY:'やめる',quitN:'つづける',done:'クリア',today_:'今日クリア',err:'データを読みこめませんでした。開きなおしてください。',
 today:'今日は会話#つ',prev:'#は#回くり返し',allDone:'この章の会話#つクリア · また明日',yday:'昨日',md:(m,d)=>m+'月'+d+'日',
 soon:'準備中',soonS:'この会話の曲は準備中です',chN:'#章',lv:'Lv',lvUp:'レベルアップ！',xpTo:'次のレベルまで #',
 cont:'つづける',first:'はじめる',story:'ものがたり',storyGo:'この章をはじめる',chEnd:'#章クリア！',nextCh:'次の章へ',toHome:'ホームへ',
 streak:'#日つづけて',pairs:'会話 #/#',todayEnd:'今日はおわり ✓',more:'もう一回練習する',soonNext:'つづきは近日',again3:'明日、この#つをもう一度',
 say:'言ってみる',sayL:'聞いたとおりに言ってみて',sayH:'聞いて',sayS:'言ってみて',sayAll:'文ぜんぶ',
 rv:'復習',rvS:'前に覚えた会話',rvB:'聞いて選ぶ · 声に出して答える',rvN:'#つ · 約1分',rvQ:'相手は何と言った？',rvA:'韓国語で答えてみて',rvM:'お手本',rvRe:'もう一度聞く',rvEnd:'復習おわり',rvHit:'合った意味',rvGo:'つづける',rvPick:'聞いて選ぶ',rvSay:'声に出して答える',
 noSnd:'音を読みこめませんでした',noSndS:'インターネット接続を確かめて、もう一度おしてください',retry:'もう一度',sndCard:'音を読みこめませんでした · もう一度カードをおしてください',listen:'聞く'};
const t=(k,...a)=>{let s=T[k];if(typeof s==='function')return s(...a);for(const x of a)s=s.replace('#',x);return s};

// ── core · g_rally · g_intro 의 한국어 안내 글 → 일본어(영어판 en.js 의 JA 와 같은 말 + 한국어판에서 더 뜨는 글) ──
const JA={'듣기':'聞く','들어요':'聞いて','톡':'タップ','한 번 더?':'もう一回？','내 차례 · 톡 톡':'わたしの番 · タップ',
 '상대 말 따라 말하며 · 톡':'相手と言いながら · タップ','내 대답 말하며 · 톡':'答えを言いながら · タップ',
 '소리를 불러와요':'音を読みこみ中','곧 시작해요':'もうすぐ始まります','상대 말':'相手のことば','내 대답':'わたしの答え','잘했어요':'よくできました',
 '박이 아직 낯설어요':'リズムにまだ慣れていません','이번엔 듣기만 했어요':'今回は聞くだけでした','글 없이':'文字なし','한 번 더':'もう一回','천천히!':'ゆっくり！',
 '듣고 나서 톡':'聞いてからタップ','듣고 나서 쳐요':'聞いてからタップ','조금 뒤에':'もう少しあと','막대가 점에 닿을 때':'ボールが点に落ちたら','화면을 톡':'画面をタップ',
 '따라 쳐 보기 · 상대 말':'まねしてタップ · 相手のことば','따라 쳐 보기 · 내 대답':'まねしてタップ · わたしの答え',
 '연두 막대가 점에 닿을 때 화면 어디든 톡 · 점수는 안 매겨요':'ボールが点に落ちたら、画面のどこでもタップ。点数はつきません',
 '연두 막대가 점에 닿을 때 화면 어디든 톡':'ボールが点に落ちたら、画面のどこでもタップ',
 '상대 말을 소리 내어 따라 말하며 톡':'相手のことばを声に出してまねしながらタップ','내 대답을 소리 내어 말하며 톡':'わたしの答えを声に出しながらタップ',
 '듣고 나서, 소리 내어 말하며 톡':'聞いたら、声に出しながらタップ','듣고 나서, 소리 내어 따라 말하며 쳐요':'聞いたら、声に出してまねしながらタップ',
 '다음 · 상대 말을 따라 말하며 톡':'次 · 相手のことばをまねしてタップ','다음 · 내 대답 말하며 톡':'次 · わたしの答えを言ってタップ',
 '다음 · 상대 말 듣기':'次 · 相手のことばを聞く','다음 · 내 대답 듣기':'次 · わたしの答えを聞く','곡과 같은 자리예요 · 두 번 맞히면 바로 곡':'この点で2回タップできたら曲が始まります',
 '끝':'おわり','이번엔 치지 않았어요 · 연두 막대가 점에 닿을 때 화면 어디든 톡 치면 돼요':'今回はタップがありませんでした。ボールが点に落ちたら、画面のどこでもタップ',
 '한 점에 한 번만 쳐요 · 연두 막대가 점에 닿을 때 톡':'1つの点に1回だけタップ。ボールが点に落ちたらタップ','한 번 더 쳐 보기':'もう一回やる','넘어가기':'次へ',
 '듣고':'聞いて','소리 내어 따라 말하며':'声に出してまねしながら','막대가 점에 닿을 때 톡':'ボールが点に落ちたらタップ','시작':'スタート',
 '막대가 점에 닿을 때 화면 어디든 톡 · 점수는 안 매겨요':'ボールが点に落ちたら、画面のどこでもタップ。点数はつきません',
 '막대가 점에 닿을 때 화면 어디든 톡':'ボールが点に落ちたら、画面のどこでもタップ','익히기 끝':'練習おわり','다음엔 박에 맞춰 톡':'次はリズムに合わせてタップ',
 '익히기 끝 · 다음엔 박에 맞춰 톡':'練習おわり · 次はリズムに合わせてタップ','이번엔 치지 않았어요':'今回はタップがありませんでした',
 '상대 말 따라 · 톡':'相手のことばをまねして · タップ','내 대답 · 톡':'わたしの答え · タップ','다음 · 상대 말 따라 · 톡':'次 · 相手のことばをまねしてタップ','다음 · 내 대답 · 톡':'次 · わたしの答えでタップ',
 '내 대답 · 들어요':'わたしの答え · 聞いて','내 대답 · 톡 · 글 없이':'わたしの答え · タップ · 文字なし','따라 쳐 보기 · 공이 점에 떨어질 때 톡':'まねしてタップ · ボールが点に落ちたらタップ',
 '공이 점에 떨어질 때 톡':'ボールが点に落ちたらタップ','공이 점에 떨어질 때 화면을 톡':'ボールが点に落ちたら画面をタップ',
 '이번엔 치지 않았어요 · 공이 점에 떨어질 때 화면 어디든 톡 치면 돼요':'今回はタップがありませんでした。ボールが点に落ちたら、画面のどこでもタップ',
 '한 점에 한 번만 쳐요 · 공이 점에 떨어질 때 톡':'1つの点に1回だけタップ。ボールが点に落ちたらタップ',
 '딱!':'ピッタリ！','좋아':'いいね','아슬':'おしい','놓침':'ミス','닫기':'閉じる','상대':'相手',
 '내가 할 대답':'わたしの答え','덩어리로 듣기':'区切って聞く','누르면 그 소리':'おすとその音','눌러 들어 보세요 ▾':'おして聞いてみて ▾','이것도 들어 봐요 ▾':'これも聞いてみて ▾',
 '‹ 뒤로':'‹ 戻る','다음 ›':'次 ›','뒤로':'戻る','다시 듣기':'もう一度聞く','눌러서 듣기':'おして聞く','박에 맞춰 익히기':'リズムで練習','1분 10초':'約1分','리듬 따라 말하기':'リズムで言ってみる',
 '묻는 말':'相手のことば','소리가 안 들려요?':'音が聞こえませんか？','소리가 안 들리면':'音が聞こえないとき','무음 · 진동 모드 끄기':'マナーモードを切る','아이폰은 옆 스위치':'iPhoneは横のスイッチ',
 '소리 크게':'音量を上げる','폰 옆 소리 단추':'スマホ横の音量ボタン','다시 들어 보기':'もう一度聞いてみる',
 /* 12-25 구름 판(g_rally · g_train 박 판) */
 '내 점수':'スコア','다음':'次','하트를 다 썼어요':'ハートがなくなりました','다시 하기':'もう一回','놓쳐도 끝까지 하기':'ミスしても最後まで',
 '놓쳤어요':'ミス','늦어요':'おそい','빨라요':'はやい','톡!':'タップ！','5번 연달아! 하트 +1':'5回連続！ハート +1',
 '안내 글 끄기':'案内をけす','이제 노래 · 먼저 듣기만 해요':'いよいよ曲 · まずは聞くだけ','원어민':'ネイティブ','원어민 · 들어요':'ネイティブ · 聞いて','원어민 · 동전이 오면 톡':'ネイティブ · コインが来たらタップ',
 '다음 · 원어민':'次 · ネイティブ','다음 · 나':'次 · わたし','다음 · 같이 말해요':'次 · いっしょに言って','같이 말해요':'いっしょに言って','같이 대답해요':'いっしょに答えて','같이 물어요':'いっしょにたずねて',
 '치지 말고 같이 말해요':'タップせず、いっしょに言って','나 · 말해요':'わたし · 言って','나 · 대답해요':'わたし · 答えて','나 · 물어요':'わたし · たずねて','나 · 치지 말고 말해요':'わたし · タップせずに言って',
 '동전이 오면 톡':'コインが来たらタップ','뛰고, 공중에서 또 톡':'ジャンプして、空中でもう一回タップ','적이 와요 · 박에 톡, 밟으면 +2':'敵が来る · リズムでタップ、ふんだら +2',
 '잠깐 쉬어요 ♪':'ひと休み ♪','역할 바꿔요':'役を交代','역할 바꿔요 · 이번엔 내가 물어요':'役を交代 · 今度はわたしがたずねる','보세요 ·':'見て',
 '따라 쳐 보기 · 곧 시작':'まねしてタップ · もうすぐ','박마다 톡톡 · 곧 시작':'リズムごとにタップ · もうすぐ','지금 톡! 화면 어디든':'いまタップ！画面のどこでも',
 '그냥 시작':'すぐスタート','다음엔 쿵에 맞춰 톡':'次は「ドン」に合わせてタップ'};
const JAP=[[/^(\d+)번 연속$/,'$1回連続'],[/^익히기 끝 · (\d+)번 쳤어요$/,'練習おわり · $1回タップ'],[/^익히기 끝 · 박에 맞춰 (\d+)번$/,'練習おわり · リズムに合わせて$1回'],[/^박에 맞춰 (\d+)번$/,'リズムに合わせて$1回'],[/^(\d+)번 쳤어요$/,'$1回タップ'],
 [/^이번엔 치지 않았어요 · (?:공이 점에 떨어질 때|(?:연두 )?막대가 점에 닿을 때) 화면 어디든 톡 치면 돼요$/,'今回はタップがありませんでした。ボールが点に落ちたら、画面のどこでもタップ'],[/^(?:공이 점에 떨어질 때|(?:연두 )?막대가 점에 닿을 때) 화면 어디든 톡 치면 돼요$/,'ボールが点に落ちたら、画面のどこでもタップ'],[/^받아 친 박 (\d+) \/ (\d+) · 한 번 더 하면 손에 붙어요$/,'合ったタップ $1 / $2。もう一回で手になじみます'],
 [/^(.+?)[이가] 묻는 말$/,'$1のことば'],[/^(.+?) 말 · 들어요$/,'$1のことば · 聞いて'],[/^(.+?) 말 따라 · 톡$/,'$1のことばをまねして · タップ'],[/^묻는 말 · (.+)$/,'$1のことば'],[/^(\d+)개 더 들으면 시작$/,'あと$1つ聞いたらスタート'],[/^(.+?)에서 · (\d+\/\d+)$/,'$1 · $2'],
 [/^(\d+)\/(\d+)쪽$/,'$1/$2ページ'],
 [/^노래 시작 · (\d+)$/,'曲スタート · $1'],[/^(\d+)분 (\d+)초$/,'$1分$2秒'],[/^(\d+)분$/,'$1分'],[/^(\d+)초$/,'$1秒'],[/^이제 직접 · (.*[\u3040-\u30ff].*)$/,'こんどは自分で · $1'],
 [/^최고 기록 (\d+)점 · 만점 (\d+)점$/,'ベスト $1点 · 満点 $2点'],[/^새 최고 기록! · 만점 (\d+)점$/,'ベスト更新！ · 満点 $1点']];   /* 12-25 구름 판 결과(g_rally tnRs) */
const MISS=new Set();
const BITS=[['글 없이','文字なし'],['이번엔','今回は'],['다음','次'],['들어요','聞いて'],['듣기','聞く'],['따라','まねして'],['톡','タップ'],['하나 더','もう1つ']];
function tr(s){if(!s)return null;const k=s.trim();if(!k||!HANGUL.test(s))return null;if(JA[k]!=null)return s.replace(k,JA[k]);
 for(const [re,r] of JAP)if(re.test(k))return s.replace(k,k.replace(re,r));
 if(/[\u3040-\u30ff\u4e00-\u9fff]/.test(k)){let v=k;for(const [a,b] of BITS)v=v.split(a).join(b);if(!HANGUL.test(v))return s.replace(k,v)}   /* L.tag 의 일본어 이름표가 든 글 */
 MISS.add(k);return null}
const keep=n=>{const e=n.nodeType===1?n:n.parentElement;return !!(e&&e.closest('[lang=ko],[data-nt]'))};   /* 배울 한글 · 이 파일이 그린 화면 */
const inBlk=n=>{const p=n.parentNode;return !!(p&&p.tagName==='EM'&&p.parentNode&&p.parentNode.classList&&p.parentNode.classList.contains('ryBlk'))};
function walk(n){
 if(n.nodeType===3){if(keep(n))return;if(inBlk(n)){const m=/^(\d+) \/ \d+$/.exec(n.data);if(m){n.data=t('blk',m[1]);return}}const v=tr(n.data);if(v!=null&&v!==n.data)n.data=v;return}
 if(n.nodeType!==1)return;
 if(n.lang==='ja'){n.lang='ko';return}                                       // 라이브 무대가 lang=ja 로 그린 칸 = 배울 글(여기선 한글)
 if(keep(n))return;
 if(n.classList.contains('raBox'))kanaA(n);
 if(n.classList.contains('tnRs'))tnHeard(n);
 if(n.classList.contains('i3Hd')&&n.closest('.in3.one.ask'))sceneLine(n);
 for(const a of ['aria-label','title'])if(n.hasAttribute(a)){const v=tr(n.getAttribute(a));if(v!=null)n.setAttribute(a,v)}
 for(const c of [...n.childNodes])walk(c);
 if(n.classList.contains('ryPop'))popClamp(n);
 if(n.classList.contains('raPop'))popClampA(n)}                           // 글을 바꾼 뒤에 폭을 잼(「딱!」 → 「ピッタリ！」)


// ── 자료 어댑터: ko_curri.json + ko_chNN.json → core 의 sent 꼴(jp 자리 = 한글 · ko 자리 = 일본어 뜻 · 읽기 = 가타카나 · 소리 = 'ko:열쇠:쪽[:덩어리]') ──
let CUR=null,ITEMS={},SENT={},CHS=[],VOLS=[],CURS=null;                               // CHS = 모든 장(권 순서 · {n,id,vol,name_ja,ks,ready,story,before,after})
const side=(k,w,p)=>({jp:p.text,ko:p.ja||'',kana:p.kana||'',sound:p.kana||'',audio:'ko:'+k+':'+w,chunks:p.chunks.map((c,i)=>({jp:c.text,ko:c.ja||'',kana:c.kana||'',sound:c.kana||'',audio:'ko:'+k+':'+w+':'+i,note:''}))});
const whoOf=(c,k)=>(c&&c.who&&c.who[k])||(ITEMS[k]&&ITEMS[k].who_ja)||'';
const askB=k=>!!(ITEMS[k]&&/[?？]\s*$/.test(ITEMS[k].B.text));            // 내 쪽이 되묻는 쌍(다음 쌍 A 가 대답) → 화면에서 「わたしの質問」
function build(){SENT={};for(const c of CHS)for(const k of c.ks){const x=ITEMS[k];if(x)SENT[k]={key:k,scene:{id:c.id,name:c.name_ja},role:whoOf(c,k),pa:side(k,'pa',x.A),me:side(k,'me',x.B)}}}
L.sent=k=>SENT[k]||null;L.item=()=>({});L.extra=()=>Promise.resolve({});   /* 덧자료(일본어 무대 extra*.json)는 이 판에 없음 — 안 바꾸면 g_rally 가 이 폴더에서 찾다 404 */
L.ko=(k,w)=>{const s=SENT[k];return s?s[w==='pa'?'pa':'me'].ko:''};
L.koChunks=(k,w)=>{const s=SENT[k];return s?s[w==='pa'?'pa':'me'].chunks.map(c=>c.ko):[]};
L.tag=(k,w)=>askB(k)&&/^me/.test(w||'')?'わたしの質問':null;   /* 라이브 무대 이름표(me · meW)를 바꿈 · 그 밖은 기본(「わたしの答え」) */L.roleName=k=>SENT[k]?SENT[k].role:'';
L.tutFirst=()=>!Object.keys(ST.runs).length;                               // 따라 쳐 보기 = 한국어판에서 한 판도 끝낸 적 없을 때만

// 시안 A(g_rally .raBox): 문장 아래 가타카나 한 줄(뜻 위) → g_rally fit() 을 다시 불러(resize) 점 자리를 맞춤
function kanaA(box){const s=CURS;if(!s||box.dataset.ko)return;box.dataset.ko=1;
 for(const sd of box.querySelectorAll('.raSide')){const w=sd.classList.contains('pa')?'pa':'me',ko=sd.querySelector('.raKo');if(!ko||!s[w].kana)continue;
  const p=document.createElement('p');p.className='koKana';p.dataset.nt=1;p.textContent=s[w].kana;sd.insertBefore(p,ko)}
 dispatchEvent(new Event('resize'))}
// 12-25 구름 판 결과(g_rally tnRs)의 줄마다 「문장 <u>n번</u> · 부분 <u>m번</u> 들었어요」 → 일본어 어순으로 통째(조각 글로 나눠 바꾸면 어순이 깨짐)
function tnHeard(box){for(const e of box.querySelectorAll('li em')){if(e.dataset.nt)continue;const u=[...e.querySelectorAll('u')].map(x=>x.textContent.replace(/\D/g,''));if(u.length!==2)continue;
 e.dataset.nt=1;e.innerHTML='文ぜんぶ <u>'+u[0]+'回</u> · 一部 <u>'+u[1]+'回</u> 聞きました'}}
// 12-24 검수 🟡4: 소개 ① 쪽 머리 아래 = 장면 한 줄(장 before) + 「会話n/3 · 約2分」
function sceneLine(hd){const s=CURS,c=s&&chOf(s.key);if(!c||hd.nextElementSibling&&hd.nextElementSibling.classList.contains('koScene'))return;
 const p=document.createElement('div');p.className='koScene';p.dataset.nt=1;p.innerHTML=(c.before[s.key]?'<p>'+esc(c.before[s.key])+'</p>':'')+'<small>'+esc(t('dlg',c.ks.indexOf(s.key)+1)+'/'+c.ks.length+' · '+tm(s.key))+'</small>';hd.after(p)}
// 판정 글이 화면 밖으로 나가지 않게(en.js 와 같음 · 움직임 · 시각은 그대로)
function popClamp(p){const n=p.parentNode;if(!n)return;const cx=n.getBoundingClientRect().left,w=p.offsetWidth*1.25,W=document.documentElement.clientWidth,M=6,o=p.style.transformOrigin||'50% 100%';
 const a=o.startsWith('0')?cx-18:o.startsWith('100')?cx+18-w:cx-w/2,z=a+w,d=a<M?M-a:z>W-M?W-M-z:0;if(d)p.style.left=Math.round(d)+'px'}
function popClampA(p){const W=document.documentElement.clientWidth,M=6,d=p.getBoundingClientRect().right-(W-M);if(d>0)p.style.left=Math.round(parseFloat(p.style.left||0)-d)+'px'}

// ── 박 표: 작곡 담당 drill_ko.json(keys[ko-konbini-N] · files 이름 = 이 폴더 mp3 · 장르 2 = 판 횟수로 번갈아 · g_rally bedTurn) ──
let DK=null;
/* 12-24 검수 🟡14(반 박 늦은 손이 30 가운데 10): g_rally fillC 는 이웃 1칸(8분)까지 채워 반 박 늦은 탭이 옆 점에 맞음 → 이 판은 이웃 2칸(한 박) 이상만 채워 c 에 넣고,
   hits 는 c 에 든 것만 남김(그러면 fillC 가 더 넣지 않음) · 박 표 파일은 그대로 · make_rally_ui.py fill_c 와 같은 셈 */
function fill2(x){x.cells=x.cells.map(q=>Object.assign({},q));for(const w of ['A','B']){if(!x[w]||!x[w].c)continue;const cell=x.cells.find(q=>q.who===w);if(!cell||!cell.hits)continue;const c=x[w].c.slice();
 for(const h of cell.hits.filter(h=>Number.isInteger(h.pos)&&Math.abs(h.err_ms)<=26).sort((a,b)=>Math.abs(a.err_ms)-Math.abs(b.err_ms)))if(c.length<3&&c.every(p=>Math.abs(p-h.pos)>=2))c.push(h.pos);
 c.sort((a,b)=>a-b);x[w]=Object.assign({},x[w],{c});cell.hits=cell.hits.filter(h=>c.includes(h.pos))}}
const getJ=u=>fetch(u).then(r=>{if(!r.ok)throw new Error(u+' '+r.status);return r.json()});
L.drillKeys=()=>DK||(DK=(async()=>{let own={};try{own=(await getJ('drill_ko.json')).keys||{}}catch(e){}
 const out={};for(const k in own){const x=Object.assign({},own[k]),f={};for(const g in x.files||{})f[g]=/\//.test(x.files[g])?x.files[g]:'../live_ko/'+x.files[g];x.files=f;fill2(x);out[k]=x}   /* g_rally 는 '../drill/'+파일 로 부름 → 작곡 담당 길('../drill_ko/…' = lab/drill_ko · 음원 저장소 같은 길)은 그대로 · 이름만이면 이 폴더 */
 if(!Object.keys(out).length)DK=null;return out})());
/* 12-25 쌓기 곡(구름 판): ko_bc.json 은 작곡 담당이 장을 구울 때마다 늘어남 → 캐시 없이 · 못 읽으면 {}(모두 연습 곡 판 · 다음 판에 다시) · files 는 '../drill_ko/…'(g_rally 가 '../drill/' 를 앞에 붙임 = lab/drill_ko) */
let BK=null;
L.bcKeys=()=>BK||(BK=fetch('ko_bc.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>j.keys||{}).catch(()=>{BK=null;return {}}));
const bcOn=k=>!!(L.bcTn&&L.bcTn(k));                                          // 이 대화가 구름 판인가(g_rally 가 bcLoad 뒤에 앎)
L.trainTx={WHEN:'コインがボールの上に来たら',HOW:'コインがボールの上に来たらタップ！<br>上の雲はタップせず、いっしょに言ってみて<small>ハート5つ · 逃すとハート半分 · 10回でおわり</small>',
 HEART:'逃すとハート半分 · 10回でおわり',BACK:'5回連続！ハート +1',OUT:'逃すとハート半分 · 10回でおわり<br>5回連続で取るとハートが1つもどる',
 HOP:'コインがボールの上に来たらタップ',TIP:'コインがボールの上に来たらタップ',DEMO:'',
 HI:'高いコインは2回タップ · +3',EN:'敵が来る · タップしてジャンプ、ふんだら +2',
 FIRST:'だいじょうぶ · 次はタップしてジャンプ',NM:['コイン 1点','高いコイン 3点','ふんだ敵 2点']};   /* 12-25 g_train 22 의 새 자리(첫 부딪힘 · 점수 화면 이름 셋) */   /* g_train.js TB 와 같은 자리 · 같은 뜻 */
let READY={};                                                               // 곡이 있는 대화(박 표 열쇠)

// ── 문장 · 덩어리 소리: 연습 곡에서 잘라 냄(core load 와 같은 이름이라 곡을 한 번만 받음 · en.js 와 같은 셈) ──
const IN3=L._in3,LOAD0=IN3.load,SLC={};
const songId=x=>'../drill/'+x.files.basshouse.replace(/\.mp3$/,'');
function cut(buf,a,z){const sr=buf.sampleRate,i0=Math.max(0,Math.round(a*sr)),n=Math.max(1,Math.min(buf.length,Math.round(z*sr))-i0),f=Math.round(.015*sr),o=new AudioBuffer({length:n,numberOfChannels:buf.numberOfChannels,sampleRate:sr});
 for(let c=0;c<buf.numberOfChannels;c++){const d=o.getChannelData(c);d.set(buf.getChannelData(c).subarray(i0,i0+n));for(let k=0;k<f&&k<n;k++){d[k]*=k/f;d[n-1-k]*=k/f}}return o}
function quiet(buf,a,z){const sr=buf.sampleRate,d=buf.getChannelData(0),w=Math.round(.01*sr);let best=a,bv=1e9;
 for(let t=a;t+.01<=z;t+=.01){const i=Math.round(t*sr);let s=0;for(let j=i;j<i+w&&j<d.length;j++)s+=d[j]*d[j];if(s<bv){bv=s;best=t+.005}}return best}
// 덩어리 경계 = 덩어리 머리 박(박 표 parts.slot) 바로 앞에서 소리가 가장 작은 10ms(머리 40ms 앞을 안 넘음) · 머리가 없으면 글자 수 비율
function ranges(k,x,song,w){const c=x.cells.find(c=>c.who===(w==='pa'?'A':'B')),s=SENT[k][w],ps=(x.parts||{})[w==='pa'?'A':'B']||[];
 const vs=c.t0+(c.vstart_ms||0)/1000,ve=c.t0+c.vend_ms/1000,n=s.chunks.length,len=q=>q.jp.replace(/[^\uac00-\ud7a3]/g,'').length||1,tot=s.chunks.reduce((a,q)=>a+len(q),0),cuts=[vs];let acc=0;
 for(let i=1;i<n;i++){acc+=len(s.chunks[i-1]);const p=ps.find(p=>String(p.jp||p.t||'').trim()===s.chunks[i].jp.trim()),ht=p?c.t0+p.slot*x.eighth_s:null;
  const g=ht!=null?ht-.03:vs+(ve-vs)*acc/tot,lo=Math.max(cuts[i-1]+.15,g-.12),hi=Math.min(ve-.15,g+.03,ht!=null?ht-.04:9e9);cuts.push(lo<hi?quiet(song,lo,hi):g)}
 cuts.push(ve);return {sent:[vs-.05,ve+.15],ch:s.chunks.map((_,i)=>[cuts[i]-(i?.02:.05),cuts[i+1]+(i+1<n?.03:.15)])}}
function koLoad(id){if(typeof id!=='string'||!id.startsWith('ko:'))return LOAD0(id);
 return SLC[id]||(SLC[id]=(async()=>{const [,k,w,ci]=id.split(':'),x=(await L.drillKeys())[k];if(!x||!SENT[k])throw new Error('박 표 없음: '+k);
  const song=await LOAD0(songId(x)),r=ranges(k,x,song,w);return cut(song,...(ci==null?r.sent:r.ch[+ci]))})().catch(e=>{delete SLC[id];throw e}))}
L._in3=Object.assign({},IN3,{load:koLoad});                                     // g_intro.js(이 파일 뒤에 읽음)가 이 load 를 씀
L.reg('koIntro',{run:(stage,o)=>L.intro3(stage,o)});

// ── 12-24 검수 🟡1 「言ってみる」(소개 ③ 뒤 · 음악 없이 · 저절로 넘어감): 상대 말 → 내 대답 · 덩어리마다 「聞いて → 言ってみて」 → 문장 통째 「聞いて → 言ってみて」
//   말할 것 = 바로 앞에 들려준 그 소리만(덩어리면 그 덩어리 · 문장이면 그 문장) · 말할 틈 = 그 소리 길이 + 0.6초(문장 + 0.9초) · 시각은 모두 AudioContext(stage.at)
//   셈: 문장 통째 들려줌 = 들은 횟수 1 · 문장 통째 말할 틈 = 말한 횟수 1(덩어리는 문장의 조각이라 안 셈)
const MIC='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
/* 12-25 소리 시계(AudioContext)가 서면(폰 통화 · 잠금 · 바쁜 기계) stage.at 이 끝없이 기다림 → 보통 시계(stage.wait · 멈춤 존중)로 1.5초 늦게라도 넘어감 */
const atOr=(stage,t)=>Promise.race([stage.at(t),stage.wait(Math.max(0,t-IN3.ctx().currentTime)+1.5)]);
L.reg('koSay',{run:async(stage,o)=>{const s=o.sent,k=o.key,LT=IN3.LAT,ids=[];
 for(const w of ['pa','me']){if(s[w].chunks.length>1)s[w].chunks.forEach((_,i)=>ids.push([w,i]));ids.push([w,-1])}
 let bs;try{bs=await Promise.all(ids.map(([w,i])=>koLoad('ko:'+k+':'+w+(i<0?'':':'+i))))}catch(e){if(stage.aborted)return;throw e}
 if(stage.aborted)return;
 const root=document.createElement('div');root.className='koSay';root.dataset.nt=1;stage.win.append(root);let call=0,resp=0;
 for(let j=0;j<ids.length;j++){const [w,i]=ids[j],p=s[w],b=bs[j],it=ITEMS[k][w==='pa'?'A':'B'];
  root.className='koSay '+w;
  root.innerHTML='<div class="kySt"><b>'+esc(t('say'))+'</b><span>'+ids.map((_,q)=>'<i class="'+(q<j?'d':q===j?'on':'')+'"></i>').join('')+'</span></div>'
   +'<div class="kyWho">'+esc(w==='pa'?whoOf(chOf(k),k)||'相手':askB(k)?'わたしの質問':'わたしの答え')+(i<0?' · '+esc(t('sayAll')):'')+'</div>'
   +'<div class="kyTx" lang="ko">'+p.chunks.map((c,q)=>'<span class="'+(i<0||q===i?'on':'')+'">'+esc(c.jp)+'</span>').join(' ')+'</div>'
   +'<div class="kyKa">'+esc(i<0?p.kana:p.chunks[i].kana)+'</div><div class="kyJa">'+esc(i<0?p.ko:p.chunks[i].ko)+'</div>'
   +'<div class="kyCue"><i class="ic">'+SPK+'</i><b>'+esc(t('sayH'))+'</b><u><s></s></u></div><p class="kyL">'+esc(t('sayL'))+'</p>';
  const cue=root.querySelector('.kyCue'),bar=cue.querySelector('s');
  const h=stage.audio.playBuf(b,{glow:false,wave:false});if(i<0)call++;
  if(!await atOr(stage,h.when+LT.out+b.duration+.1))return;
  const gap=b.duration+(i<0?.9:.6),t1=IN3.ctx().currentTime;cue.classList.add('say');cue.querySelector('.ic').innerHTML=MIC;cue.querySelector('b').textContent=t('sayS');
  bar.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:gap*1000,fill:'forwards',easing:'linear'});
  if(!await atOr(stage,t1+gap))return;if(i<0)resp++}
 return {ok:true,first:[],call,resp}}});

// ── 12-24 검수 🟡9 다음 날 복습(홈 큰 단추 · 하루 한 번 · 점수 낮은 대화부터 3개): ① 聞いて選ぶ(상대 말 듣고 뜻 셋 가운데) ② 声に出して答える(내 대답 뜻만 보고 말함 → お手本)
//   「もう一度聞く」 = 그 문장 다시 · 저절로 넘어감 · 셈: 문장 소리가 날 때마다 들은 횟수 1 · 말할 틈마다 말한 횟수 1
const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
L.reg('koReview',{run:async(stage,o)=>{const LT=IN3.LAT,root=document.createElement('div');root.className='koRv';root.dataset.nt=1;stage.win.append(root);
 let call=0,resp=0;const out={};
 const play=b=>{stage.audio.stop();call++;return stage.audio.playBuf(b,{glow:false,wave:false})};
 const endOf=(h,b)=>h.when+LT.out+b.duration+.15;
 for(let n=0;n<o.ks.length;n++){const k=o.ks[n],x=ITEMS[k];let bA,bB;
  try{[bA,bB]=await Promise.all(['pa','me'].map(w=>koLoad('ko:'+k+':'+w)))}catch(e){if(stage.aborted)return;throw e}
  if(stage.aborted)return;
  const dec=[...new Set((x.nc||[]).concat(Object.values(ITEMS).map(y=>y.A.ja)))].filter(v=>v&&v!==x.A.ja).slice(0,2),ops=shuf([x.A.ja,...dec]);
  const hd=st=>'<div class="kySt"><b>'+esc(t('rv'))+' '+(n+1)+'/'+o.ks.length+'</b><span>'+esc(st)+'</span></div>';
  root.innerHTML=hd(t('rvPick'))+'<div class="kyWho">'+esc(t('rvQ'))+'</div><div class="kvA" hidden>'+line(x.A,'pa',whoOf(chOf(k),k))+'</div>'
   +'<div class="kvOps">'+ops.map((v,q)=>'<button type="button" class="kvOp" data-q="'+q+'">'+esc(v)+'</button>').join('')+'</div><button type="button" class="kvRe">'+SPK+esc(t('rvRe'))+'</button>';
  let h=play(bA),pick=null;
  const got=await Promise.race([new Promise(r=>{root.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.classList.contains('kvRe')){h=play(bA);return}if(b.dataset.q!=null)r(+b.dataset.q)}}),stage.wait(86400).then(()=>null)]);
  if(got==null||stage.aborted)return;pick=ops[got];const ok=pick===x.A.ja;out[k]=ok;
  for(const b of root.querySelectorAll('.kvOp')){b.disabled=true;const v=ops[+b.dataset.q];b.classList.toggle('ok',v===x.A.ja);b.classList.toggle('ng',v===pick&&!ok)}
  root.querySelector('.kvA').hidden=false;root.onclick=null;
  if(!await stage.wait(ok?1.2:2.2))return;
  // ② 声に出して答える
  root.innerHTML=hd(t('rvSay'))+'<div class="kyWho me">'+esc(askB(k)?'わたしの質問':'わたしの答え')+'</div><div class="kvJa">「'+esc(x.B.ja)+'」</div>'
   +'<div class="kyCue say"><i class="ic">'+MIC+'</i><b>'+esc(t('rvA'))+'</b><u><s></s></u></div><div class="kvB" hidden>'+line(x.B,'me')+'</div><button type="button" class="kvRe" hidden>'+SPK+esc(t('rvRe'))+'</button>';
  const gap=bB.duration*1.3+1.5,bar=root.querySelector('.kyCue s');resp++;
  bar.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:gap*1000,fill:'forwards',easing:'linear'});
  if(!await stage.wait(gap))return;
  const cue=root.querySelector('.kyCue');cue.classList.remove('say');cue.querySelector('.ic').innerHTML=SPK;cue.querySelector('b').textContent=t('rvM');cue.querySelector('u').hidden=true;
  root.querySelector('.kvB').hidden=false;const re=root.querySelector('.kvRe');re.hidden=false;
  let again=false;re.onclick=()=>{again=true};h=play(bB);
  for(;;){if(!await atOr(stage,endOf(h,bB)))return;if(!await stage.wait(1.2))return;if(!again)break;again=false;h=play(bB)}
  /* 1.2초 안에 「もう一度聞く」를 누르면 한 번 더 들려주고 다시 기다림 */}
 return {ok:true,first:[],call,resp,out}}});

// ── 장 화면 카드 듣기: 상대 말 → 내 대답 한 번씩 ──
let CP=null;
function stopCard(){if(!CP)return;for(const s of CP.srcs)try{s.stop()}catch(e){}CP.el.classList.remove('snd');CP=null}
async function cardPlay(k,el){stopCard();const me={srcs:[],el};CP=me;el.classList.add('snd');msg('');
 const c=IN3.ctx();try{const bs=await Promise.all(['pa','me'].map(w=>koLoad('ko:'+k+':'+w)));if(CP!==me)return;
  let at=c.currentTime+.05;for(const b of bs){const s=c.createBufferSource();s.buffer=b;s.connect(IN3.A.voice);s.start(at);me.srcs.push(s);at+=b.duration+.35}
  me.srcs[me.srcs.length-1].onended=()=>{if(CP===me){el.classList.remove('snd');CP=null}}}
 catch(e){if(CP===me){stopCard();msg(t('sndCard'))}}}
const msg=s=>{const m=$('chMsg');m.textContent=s;m.hidden=!s};


// ── 12-24 검수 🟡5 한글 → 가타카나(결과 · 장 화면의 문형 · 발음 글 안 한글): 배운 말의 가타카나(문장 · 덩어리 · 낱말 표) 먼저 · 없으면 음절 규칙(이어 읽기 · 사이 탁음 · 된소리 ッ · 받침 작은 글자)
//   화면 = 가타카나 크게 + 한글 작게 · 홀로 쓴 자모는 「ㄹ(r/l)」「ㅓ(オ)」
const KMAP={};
const kcl=v=>String(v||'').replace(/[.,?!。、？！…·「」]/g,' ').replace(/\s+/g,' ').trim();
function kAdd(ko,ka){ko=kcl(ko);ka=kcl(ka);if(!ko||!ka||HANGUL.test(ka))return;if(!KMAP[ko])KMAP[ko]=ka;const a=ko.split(' '),b=ka.split(' ');if(a.length===b.length&&a.length>1)a.forEach((w,i)=>{if(!KMAP[w])KMAP[w]=b[i]})}
function kBuild(){for(const x of Object.values(ITEMS))for(const p of [x.A,x.B]){if(!p)continue;kAdd(p.text,p.kana);for(const c of p.chunks||[])kAdd(c.text,c.kana)}
 for(const x of Object.values(ITEMS)){for(const w of x.w||[])kAdd(w[0],w[1]);for(const w of x.p||[])kAdd(w[0],w[2])}}
const KR={'':'ア イ ウ エ オ ヤ ユ イェ ヨ ワ ウィ ウェ ウォ',k:'カ キ ク ケ コ キャ キュ キェ キョ クァ クィ クェ クォ',g:'ガ ギ グ ゲ ゴ ギャ ギュ ギェ ギョ グァ グィ グェ グォ',n:'ナ ニ ヌ ネ ノ ニャ ニュ ニェ ニョ ヌァ ヌィ ヌェ ヌォ',
 t:'タ ティ トゥ テ ト テャ テュ テェ テョ トァ トゥィ トェ トォ',d:'ダ ディ ドゥ デ ド デャ デュ デェ デョ ドァ ドゥィ ドェ ドォ',r:'ラ リ ル レ ロ リャ リュ リェ リョ ルァ ルィ ルェ ルォ',m:'マ ミ ム メ モ ミャ ミュ ミェ ミョ ムァ ムィ ムェ ムォ',
 p:'パ ピ プ ペ ポ ピャ ピュ ピェ ピョ プァ プィ プェ プォ',b:'バ ビ ブ ベ ボ ビャ ビュ ビェ ビョ ブァ ブィ ブェ ブォ',s:'サ シ ス セ ソ シャ シュ シェ ショ スァ スィ スェ スォ',
 ch:'チャ チ チュ チェ チョ チャ チュ チェ チョ チュァ チュィ チュェ チュォ',j:'ジャ ジ ジュ ジェ ジョ ジャ ジュ ジェ ジョ ジュァ ジュィ ジュェ ジュォ',h:'ハ ヒ フ ヘ ホ ヒャ ヒュ ヒェ ヒョ ファ フィ フェ フォ'};
for(const r in KR)KR[r]=KR[r].split(' ');
const KC=['k','k','n','t','t','r','m','p','p','s','s','','ch','ch','ch','k','t','p','h'],KV={0:'g',3:'d',7:'b',12:'j'},KT=[1,4,8,10,13],
 VI=[0,3,5,7,4,3,8,7,4,9,11,11,8,2,12,11,10,6,2,-1,1],
 JK=['','ㇰ','ㇰ','ㇰ','ン','ン','ン','ッ','ㇽ','ㇰ','ㇺ','ㇽ','ㇽ','ㇽ','ㇷ゚','ㇽ','ㇺ','ㇷ゚','ㇷ゚','ッ','ッ','ン','ッ','ッ','ㇰ','ッ','ㇷ゚','ッ'],
 J2C={1:0,2:1,4:2,6:2,7:3,8:5,15:5,16:6,17:7,19:9,20:10,22:12,23:14,24:15,25:16,26:17},HA={0:15,3:16,12:14};
function h2k(w){const sy=[...w].map(ch=>{const c=ch.charCodeAt(0)-0xac00;return c>=0&&c<11172?[Math.floor(c/588),Math.floor(c%588/28),c%28]:null});let out='';
 sy.forEach((q,i)=>{if(!q){out+=w[i];return}const nx=sy[i+1],pv=sy[i-1];
  if(q[2]&&nx&&nx[0]===11&&q[2]!==21){if(q[2]===27)q[2]=0;else if(J2C[q[2]]!=null){nx[0]=J2C[q[2]];q[2]=0}}   /* 이어 읽기: 필요 → 피료 · 괜찮아 → 괜차나 */
  if(q[2]===27&&nx&&HA[nx[0]]!=null){nx[0]=HA[nx[0]];q[2]=0}   /* ㅎ + ㄱㄷㅈ = 거센소리: 어떻게 → 어떠케 */
  const mid=pv&&(!pv[2]||[4,8,16,21].includes(pv[2])),r=mid&&KV[q[0]]?KV[q[0]]:KC[q[0]],row=KR[r];
  out+=(pv&&KT.includes(q[0])?'ッ':'')+(q[1]===19?row[2]+'イ':row[VI[q[1]]])+JK[q[2]]});return out}
const JAMO={'ㄱ':'k/g','ㄲ':'kk','ㄴ':'n','ㄷ':'t/d','ㄸ':'tt','ㄹ':'r/l','ㅁ':'m','ㅂ':'p/b','ㅃ':'pp','ㅅ':'s','ㅆ':'ss','ㅇ':'ng','ㅈ':'ch/j','ㅉ':'jj','ㅊ':'ch','ㅋ':'k','ㅌ':'t','ㅍ':'p','ㅎ':'h',
 'ㅏ':'ア','ㅐ':'エ','ㅑ':'ヤ','ㅒ':'イェ','ㅓ':'オ','ㅔ':'エ','ㅕ':'ヨ','ㅖ':'イェ','ㅗ':'オ','ㅘ':'ワ','ㅙ':'ウェ','ㅚ':'ウェ','ㅛ':'ヨ','ㅜ':'ウ','ㅝ':'ウォ','ㅞ':'ウェ','ㅟ':'ウィ','ㅠ':'ユ','ㅡ':'ウ','ㅢ':'ウイ','ㅣ':'イ'};
const kanaOf=r=>r.length>1&&KMAP[r]||h2k(r);   /* 한 글자는 글자 그대로의 소리(문맥 없는 낱말 표 값을 안 씀) */
function kHtml(v){return String(v||'').split(/([\uac00-\ud7a3]+(?: [\uac00-\ud7a3]+)*|[\u3131-\u3163])/).map((p,i)=>!(i%2)?esc(p)
 :JAMO[p]?'<span lang="ko">'+p+'</span>('+JAMO[p]+')':'<b class="koKa">'+esc(p.length>1&&KMAP[p]||p.split(' ').map(kanaOf).join(' '))+'</b><small class="koHg" lang="ko">'+esc(p)+'</small>').join('')}
const patHtml=pt=>'<i>'+esc(t('pat'))+'</i><span class="koPatK">'+kHtml(pt.name)+'</span><span class="koPatJ">= '+esc(pt.ja||'')+'</span>';

// ── 기록에서 뽑는 값 ──
const show=id=>{for(const s of document.querySelectorAll('.scr'))s.classList.toggle('on',s.id===id);scrollTo(0,0)};
const today=()=>L.today();
const dayRec=d=>ST.days[d||today()]||{call:0,resp:0,runs:0,keys:{}};
const repsOf=d=>{const r=dayRec(d);return r.call+r.resp};
const mdOf=s=>{const [,m,d]=s.split('-');return t('md',+m,+d)};
const LV=[0,20,60,120,200,320,480,700,1000,1400,1900,2500,3200,4000,4900,5900,7000];   /* 일본어 무대 core 의 레벨 문턱과 같음 */
const xp=()=>Object.values(ST.days).reduce((a,d)=>a+(d.call|0)+(d.resp|0),0);
const lvOf=x=>{let i=0;while(i+1<LV.length&&x>=LV[i+1])i++;return i+1};
const streak=()=>{let n=0;for(let i=0;;i--){const d=L.dateOf(i);if(ST.days[d]&&ST.days[d].runs)n++;else if(i<0||n)break;if(i<-400)break}return n};
const playable=k=>!!(READY[k]&&SENT[k]);
const chOpen=c=>c.ready&&c.ks.some(playable);                               // 장 열림 = 다 쓴 장 + 곡 있는 쌍이 하나라도
const learned=k=>!!ST.runs[k];
const chDone=c=>chOpen(c)&&c.ks.every(k=>playable(k)&&learned(k));             // 장 끝 = 모든 쌍(準備中 없이)을 한 번씩
const chOf=k=>CHS.find(c=>c.ks.includes(k));
// 이어 할 곳: 안 배운 쌍이 있는 첫 열린 장 → 없으면 오늘 안 한 쌍 → 없으면 마지막 열린 장의 첫 쌍
function nextUp(){for(const c of CHS)if(chOpen(c)){const k=c.ks.find(q=>playable(q)&&!learned(q));if(k)return {c,k}}
 const dk=dayRec().keys;for(const c of CHS)if(chOpen(c)){const k=c.ks.find(q=>playable(q)&&!dk[q]);if(k)return {c,k}}
 const c=CHS.filter(chOpen).pop();return c?{c,k:c.ks.find(playable),done:true}:null}   /* done = 오늘 할 몫이 끝남(큰 단추를 약하게) */
// 복습할 대화: 어제까지 한 대화 · 점수 낮은 것부터(같으면 판 수 적은 것) · 3개 · 오늘 복습을 이미 했으면 없음
const revKeys=()=>{if(dayRec().rev)return [];const td=today(),seen=new Set();for(const d in ST.days)if(d<td)for(const k in ST.days[d].keys||{})if(playable(k))seen.add(k);
 return [...seen].sort((a,b)=>((ST.sc[a]??.5)-(ST.sc[b]??.5))||((ST.runs[a]|0)-(ST.runs[b]|0))).slice(0,3)};
function applyUI(){for(const e of document.querySelectorAll('[data-t]'))e.textContent=t(e.dataset.t);for(const e of document.querySelectorAll('[data-ta]'))e.setAttribute('aria-label',t(e.dataset.ta))}
const STY={'합쇼':'かしこまり','반말':'タメ口'};
const line=(p,cls,who)=>'<span class="koL '+cls+'">'+(who?'<i>'+esc(who)+'</i>':'')+'<b lang="ko">'+esc(p.text)+(STY[p.style]?'<em class="koSty">'+STY[p.style]+'</em>':'')+'</b><span class="koK">'+esc(p.kana||'')+'</span><small>'+esc(p.ja||'')+'</small></span>';
const SPK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
const LOCK='<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="4" y="9" width="12" height="8" rx="2" fill="currentColor"/><path d="M7 9V6.5a3 3 0 0 1 6 0V9" fill="none" stroke="currentColor" stroke-width="2"/></svg>';

// ── 홈: 오늘 반복 · 레벨 · 이어 하기 · 권 고르기 · 장 지도 ──
function home(){applyUI();stopCard();const x=xp(),lv=lvOf(x),nx=nextUp(),st=streak();
 $('hReps').textContent=repsOf();$('hLv').textContent=t('lv')+' '+lv;
 const a=LV[lv-1],z=LV[lv]||a+1;$('hXp').style.width=Math.round(Math.min(1,(x-a)/(z-a))*100)+'%';$('hXpT').textContent=LV[lv]?t('xpTo',z-x):'';
 $('hDay').textContent=st?t('streak',st):'';
 const go=$('hGo'),rk=revKeys();go.classList.remove('soft');
 if(rk.length){go.disabled=false;go.innerHTML='<small>'+esc(t('rv')+' · '+t('rvS'))+'</small><b>'+esc(t('rvB'))+'</b><small>'+esc(t('rvN',rk.length))+'</small>';go.onclick=()=>review(rk)}   /* 12-24 🟡9 이틀째부터 복습이 먼저 */
 else if(nx&&nx.done){go.disabled=false;go.classList.add('soft');go.innerHTML='<b>'+esc(t('todayEnd'))+'</b><small>'+esc(t('more'))+'</small>';go.onclick=()=>enterCh(nx.c,nx.k)}   /* 🟡7 오늘 몫 끝 = 약한 단추 */
 else if(nx){go.disabled=false;const lf=left(nx.c);   /* 12-25 검수 1: 하루 몫 전체(이 장에서 오늘 안 한 대화 · 곡 길이로 셈) */
  go.innerHTML='<small>'+esc(t('chN',nx.c.n)+' · '+nx.c.name_ja)+'</small><b>「'+esc(ITEMS[nx.k].A.ja)+'」</b><small>'+esc((learned(nx.k)||ST.story[nx.c.id]?t('cont'):t('first'))+' · '+(lf.length>1?t('dayN',lf.length,minOf(lf.reduce((a,k)=>a+secOf(k),0))):tm(nx.k)))+'</small>';go.onclick=()=>enterCh(nx.c,nx.k)}   /* 🟡6 둘째 줄 = 일본어 뜻 · 시간 */
 else{go.disabled=true;go.textContent=t('soonS')}
 for(const b of document.querySelectorAll('.koVol'))b.classList.toggle('on',+b.dataset.v===ST.vol);
 const dk=dayRec().keys;
 $('hMap').innerHTML=CHS.filter(c=>c.vol===ST.vol).map(c=>{const op=chOpen(c),dn=chDone(c),now=nx&&nx.c===c;
  return '<button type="button" class="koCh'+(op?'':' lock')+(dn?' done':'')+(now?' now':'')+'" data-c="'+c.id+'"'+(op?'':' aria-disabled="true"')+'><i class="koChN">'+(dn?'✓':c.n)+'</i><span class="koChT"><b>'+esc(c.name_ja)+'</b></span>'
   +(op?'<span class="koDots">'+c.ks.map(k=>'<s class="'+(!playable(k)?'x':learned(k)?(dk[k]?'on t':'on'):'')+'"></s>').join('')+'</span>':'<em>'+LOCK+esc(t('soon'))+'</em>')+'</button>'}).join('');
 show('home')}
// 장에 들어가기: 처음이면 장 앞 이야기 한 장 → 장 화면
const volOpen=c=>{const v=VOLS.find(x=>x.vol===c.vol);return v&&v.open&&v.open.length&&!ST.story['V'+c.vol]&&CHS.find(x=>x.vol===c.vol)===c?v:null};   // 권 첫머리 = 그 권 첫 장 앞에 한 번
function enterCh(c,k){if(!chOpen(c))return;if(volOpen(c)||!ST.story[c.id]&&c.story&&c.story.open&&c.story.open.length)return story(c,k);chapter(c,k)}
function story(c,k){applyUI();$('stT').textContent=t('chN',c.n)+' · '+c.name_ja;const vo=volOpen(c);
 $('stBody').innerHTML=(vo?'<b class="koVolH">'+esc(vo.name_ja)+'</b>'+vo.open.map(p=>'<p>'+esc(p)+'</p>').join('')+'<hr class="koHr">':'')+(c.story.hook?'<b class="koHook">'+esc(c.story.hook).replace(/\n/g,'<br>')+'</b>':'')+(c.story.open||[]).map(p=>'<p>'+esc(p)+'</p>').join('');$('stGo').textContent=t('storyGo');
 $('stGo').onclick=()=>{ST.story[c.id]=1;if(vo)ST.story['V'+c.vol]=1;save();chapter(c,k)};$('stX').onclick=home;show('story')}

// ── 장 화면: 대화 카드(누르면 듣기 + 고르기 · 곡 없는 쌍 = 準備中) · 큰 단추 하나 ──
let SEL=null;
const left=c=>c.ks.filter(k=>playable(k)&&!dayRec().keys[k]);
/* 12-25 검수 1: 대화 하나 걸리는 초 = 구름 판은 곡 길이(g_rally rallySec · 따라 쳐 보기 포함) + 처음이면 소개 · 言ってみる 약 100초 · 연습 곡 판은 예전 값(1분 · 2분) */
const secOf=k=>{const s=bcOn(k)&&L.rallySec?L.rallySec(k):0,i=!ST.intro[k];return s?s+(i?100:0):!i&&Object.keys(ST.runs).length?60:120};
const minOf=s=>t('tM',Math.max(1,Math.round(s/60)));
const tm=k=>minOf(secOf(k));
function chapter(c,k){applyUI();stopCard();msg('');CUR=c;$('chT').textContent=t('chN',c.n)+' · '+c.name_ja;$('chRepsL').textContent=t('reps');$('chReps').textContent=repsOf();
 const dk=dayRec().keys,lf=left(c),op=c.ks.filter(playable),pv=Object.keys(ST.days).filter(d=>d<today()&&ST.days[d].runs).sort().pop();
 $('chDay').textContent=(pv?t('prev',pv===L.dateOf(-1)?t('yday'):mdOf(pv),repsOf(pv))+' · ':'')+(lf.length?t('today',lf.length)+' · '+minOf(lf.reduce((q,x)=>q+secOf(x),0)):t('allDone',op.length));
 const un=c.ks.find(q=>playable(q)&&!learned(q));   /* 🟡12 안 배운 대화가 있으면 고른 대화 = 그 첫 대화(카드 누름 = 듣기만) */
 SEL=un||(k&&playable(k)?k:SEL&&c.ks.includes(SEL)&&playable(SEL)?SEL:lf[0]||op[0]||null);
 $('chList').innerHTML=c.ks.map((q,i)=>{const x=ITEMS[q],ok=playable(q);if(!x)return '';return '<button type="button" class="koCard'+(dk[q]?' done':'')+(q===SEL?' sel':'')+(ok?'':' soon')+'" data-k="'+q+'"'+(ok?'':' aria-disabled="true"')+' aria-label="'+esc((ok?t('listen'):t('soon'))+' '+(i+1))+'"><span class="koN"><b>'+(i+1)+'</b>'+(ok?'<i class="koSpk">'+SPK+'</i>':'')+'</span><span class="koTx">'
  +line(x.A,'pa',whoOf(c,q))+line(x.B,'me',askB(q)?'わたしの質問':'')+(q===SEL&&c.before[q]?'<span class="koBefore">'+esc(c.before[q])+'</span>':'')+'</span>'+(dk[q]?'<em>'+esc(t('today_'))+'</em>':ok?'':'<em class="koSoon">'+esc(t('soon'))+'</em>')+'</button>'}).join('');
 $('chStory').hidden=!(c.story&&c.story.open);const pt=c.pat;$('chPat').innerHTML=pt?patHtml(pt):'';$('chPat').hidden=!pt;$('chStory').onclick=()=>story(c,SEL);
 goLabel();show('ch')}
function goLabel(){const b=$('chGo');b.classList.remove('soft');if(!SEL){b.disabled=true;b.textContent=t('soonS');b.onclick=null;return}b.disabled=false;b.onclick=()=>play(SEL);
 if(!left(CUR).length){b.classList.add('soft');b.innerHTML=esc(t('todayEnd'))+' <small>· '+esc(t('more'))+'</small>';return}   /* 🟡7 */
 b.innerHTML=esc(t('go',CUR.ks.indexOf(SEL)+1))+' <small>· '+esc(tm(SEL))+'</small>'}
async function play(k){const s=SENT[k];if(!s||!playable(k))return;stopCard();CURS=s;SEL=k;CUR=chOf(k);
 const meta={scene:s.scene.name,i:0,n:0},iq=Q.get('intro');let r,sayN={call:0,resp:0};
 if(iq!=null?iq==='1':!ST.intro[k]){                                         // 그 대화를 처음 고르면: 박 없는 소개 → 연습
  r=await L._runMod('koIntro',{key:k,item:{},sent:s,words:false,gate:false},meta);
  if(!r){CURS=null;return chapter(CUR,k)}
  if(!r.ok){CURS=null;return fail(k)}
  r=await L._runMod('koSay',{key:k,sent:s},meta);                            // 🟡1 소개 ③ 뒤 「言ってみる」(음악 없이)
  if(!r){CURS=null;return chapter(CUR,k)}
  if(!r.ok){CURS=null;return fail(k)}
  sayN={call:r.call|0,resp:r.resp|0};ST.intro[k]=1;save()}
 const hq=Q.get('how'),how=hq!=null?hq==='1':!Object.keys(ST.runs).length;   /* 하는 법 한 장 · 따라 쳐 보기(LIVE.tutFirst)는 한국어판 첫 판만 */
 r=await L._runMod('rally',{key:k,item:{},sent:s,mode:'practice',prev:[],day:1,pilot:{calm:true},how},meta);
 CURS=null;window.LIVE_KO.last=r;
 if(!r)return chapter(CUR,k);                                              // ✕ → 그만하기: 기록 없음
 if(r.error||!r.ok)return fail(k);
 const P=L._rally&&L._rally.plan,plays=r.again?2:1,lis=P?P.bars.filter(b=>b.kind==='listen'&&(b.who==='pa'||b.who==='me')).length:0;
 /* 12-25 검수 2: 구름 판 = 점수 화면(g_rally tnRs)과 같은 셈 — 들은 수 = 두 문장의 「文ぜんぶ + 一部」 합 × 판 수 · 친 수 = 동전을 박에 맞게 친 칸(r.sayAlong · 안 치면 0)
    소개 뒤 言ってみる(sayN)는 구름 판 결과에 안 넣음(점수 화면 수와 어긋나고 · 말한 증거가 없음) · 연습 곡 판은 예전 셈 그대로 */
 const bc=P&&P.bc?(await L.bcKeys())[k+'_bc']:null,bp=bc&&P.reps?Math.max(1,Math.round((r.reps|0)/P.reps)):plays;
 const call=bc?heardBc(bc)*bp:lis*plays+sayN.call,resp=bc?r.sayAlong|0:(r.sayAlong|0)+sayN.resp,d=ST.days[today()]=dayRec(),lv0=lvOf(xp()),wasDone=chDone(CUR);
 d.call+=call;d.resp+=resp;d.runs++;d.keys[k]=1;ST.runs[k]=(ST.runs[k]|0)+1;if(r.of)ST.sc[k]=(r.taps|0)/r.of;
 const zero=r.of>0&&!(r.taps|0);   /* 12-25 검수 3: 맞은 동전(톡) 0 = 레벨업 · 이야기 마무리를 안 보이고 「もう一回」(레벨은 다음 판에 보임 · 기록은 남김) */
 const lv1=lvOf(xp()),up=!zero&&lv1>ST.lv&&lv1>lv0;if(up)ST.lv=lv1;save();
 result(k,{call,resp,taps:r.taps|0,of:r.of|0,up:up?lv1:0,bc:!!bc,zero,chEnd:!wasDone&&chDone(CUR)&&!ST.end[CUR.id]})}
// 구름 판 점수 화면(g_rally result 의 row)과 같은 셈: 문장마다 「文ぜんぶ」(모든 덩어리가 나온 칸 · sv 곡은 말하기 칸도) + 「一部」(덩어리 들은 수 합 − 文ぜんぶ × 덩어리 수)
function heardBc(D){const sv=!!(D.tn&&D.tn.sv);return ['A','B'].reduce((a,w)=>{const N=(D.chunks[w]||[]).length;if(!N)return a;
 const full=D.cells.filter(x=>(x.kind==='L'||sv&&x.kind==='S')&&x.who===w&&new Set(x.ck.map(q=>q[0])).size===N).length,
  part=Object.values(D.counts||{}).filter(x=>x.w===w).reduce((q,x)=>q+x.hear+(sv?x.say:0),0)-full*N;return a+full+part},0)}
const first=s=>{const m=/^(.+?。)/.exec(s||'');return m?m[1]:s||''};
function result(k,x){applyUI();const c=chOf(k),i=c.ks.indexOf(k),it=ITEMS[k],lf=left(c),nx=c.ks.slice(i+1).concat(c.ks.slice(0,i)).find(q=>lf.includes(q));
 $('rsT').textContent=t('chN',c.n)+' · '+t('dlg',i+1);$('rsReps').textContent=repsOf();$('rsCall').textContent=x.call;$('rsResp').textContent=x.resp;$('rsBeat').textContent=x.taps+' / '+x.of;
 $('rsLv').hidden=!x.up;$('rsLv').textContent=x.up?t('lvUp')+' '+t('lv')+' '+x.up:'';
 $('rsResp').previousElementSibling.textContent=t(x.bc?'coinLn':'said');$('rsHitL').textContent=t(x.bc?'coinN':'hit');   /* 12-25 검수 2: 구름 판 이름표 = 실제 셈 */
 const pat=it.pat,pfs=(it.B.pitfalls||[]).concat(it.A.pitfalls||[]),pf=pfs.find(p=>/「[ァ-ヴー・ㇰ-ㇿ゚]+」/.test(p.ja||''))||pfs[0],tip=pf&&first(pf.ja),af=x.zero?null:c.after[k];   /* 🟡5 「カナ」 가 든 발음 글 먼저 */
 $('rsSent').innerHTML=(x.zero?'<p class="koAfter koRetry">'+esc(t('retryS'))+'</p>':af?'<p class="koAfter">'+esc(af)+'</p>':'')+line(it.A,'pa')+line(it.B,'me',askB(k)?'わたしの質問':'')
  +(pat?'<p class="koPat">'+patHtml(pat)+'</p>':'')
  +(tip?'<p class="koTip"><i>'+esc(t('tip'))+'</i><span>'+kHtml(tip)+'</span></p>':'');
 const nb=$('rsNext'),ag=$('rsAgain');$('rsList').hidden=ag.hidden=false;
 if(x.chEnd){nb.textContent=t('chEnd',c.n)+' ›';nb.onclick=()=>chEnd(c)}
 else if(nx){nb.textContent=t('next');nb.onclick=()=>play(nx)}
 else{nb.textContent=t('toHome');nb.onclick=home}
 ag.onclick=()=>play(k);
 if(x.zero){ag.textContent=nb.textContent;ag.onclick=nb.onclick;nb.textContent=t('again');nb.onclick=()=>play(k)}   /* 12-25 검수 3: 0번 친 판 = 큰 단추가 「もう一回」 · 원래 갈 곳은 옆 단추로 */
 const sh=$('rsHome');sh.hidden=!(nx&&!x.chEnd);sh.onclick=home;   /* 12-25 검수 1: 오늘 몫이 남아도 대화 하나마다 나갈 자리(홈 · 기록은 이미 저장됨) */$('rsList').onclick=()=>chapter(c,k);
 if(typeof window.LIVE_KO.after==='function')try{window.LIVE_KO.after(k)}catch(e){}   /* 영상 단원 자리(아직 없음) */
 show('res')}
// 장 끝: 이야기 close · 이 장에서 익힌 문장 · 다음 장(열렸으면) | 홈
function chEnd(c){applyUI();ST.end[c.id]=1;save();const j=CHS.indexOf(c),nc=CHS[j+1]&&chOpen(CHS[j+1])?CHS[j+1]:null;   /* 🟡8 다음 장이 잠겼으면 예고 대신 「つづきは近日」 */
 $('edT').textContent=t('chN',c.n)+' · '+c.name_ja;$('edH').textContent=t('chEnd',c.n);$('edReps').textContent=repsOf();
 $('edStory').textContent=(c.story&&c.story.close)||'';$('edNext').innerHTML=nc||!CHS[j+1]?esc(c.story&&c.story.next||''):'<b>'+esc(t('soonNext'))+'</b><br>'+esc(t('again3',c.ks.length));
 $('edSents').innerHTML=c.ks.filter(learned).map(k=>'<li>'+line(ITEMS[k].B,'me')+'</li>').join('');
 $('edList').textContent=nc?t('nextCh'):t('toHome');$('edList').onclick=()=>nc?enterCh(nc):home();show('end')}
// 복습 판 → 결과(같은 결과 화면 · 셋째 수 = 맞힌 뜻)
async function review(ks){stopCard();const r=await L._runMod('koReview',{key:ks[0],ks},{scene:t('rv'),i:0,n:0});
 if(!r)return home();if(r.error||!r.ok)return fail(null);
 const d=ST.days[today()]=dayRec(),lv0=lvOf(xp());d.call+=r.call|0;d.resp+=r.resp|0;d.runs++;d.rev=1;
 let hit=0;for(const k in r.out){hit+=r.out[k]?1:0;ST.sc[k]=((ST.sc[k]??.5)+(r.out[k]?1:0))/2}
 const lv1=lvOf(xp()),up=lv1>ST.lv&&lv1>lv0;if(up)ST.lv=lv1;save();applyUI();
 $('rsT').textContent=t('rvEnd');$('rsReps').textContent=repsOf();$('rsCall').textContent=r.call|0;$('rsResp').textContent=r.resp|0;$('rsHitL').textContent=t('rvHit');$('rsBeat').textContent=hit+' / '+ks.length;
 $('rsLv').hidden=!up;$('rsLv').textContent=up?t('lvUp')+' '+t('lv')+' '+lv1:'';
 $('rsSent').innerHTML=ks.map(k=>line(ITEMS[k].B,'me')).join('');$('rsList').hidden=$('rsAgain').hidden=$('rsHome').hidden=true;
 const nb=$('rsNext');nb.textContent=t('rvGo')+' ›';nb.onclick=home;show('res')}
function fail(k){applyUI();$('flRetry').onclick=()=>k?play(k):home();$('flList').onclick=()=>k?chapter(chOf(k),k):home();show('fail')}

// ── 시작 ──
window.LIVE_KO={miss:MISS,get st(){return ST},get ready(){return READY},get chs(){return CHS},last:null,load:koLoad,ranges,after:null,home};   /* load · ranges = 시험에서 자른 자리 확인 · after = 영상 단원 자리(아직 없음) */
new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData'||m.type==='attributes')walk(m.target);else for(const n of m.addedNodes)walk(n)}})
 .observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-label','title']});
$('xClose').onclick=()=>{const c=L._cur;if(!c)return;$('quit').hidden=false;c.pause()};
$('qNo').onclick=()=>{$('quit').hidden=true;const c=L._cur;if(c)c.resume()};
$('qYes').onclick=()=>{$('quit').hidden=true;const c=L._cur;if(c)c.abort()};
$('chX').onclick=home;
$('chList').onclick=e=>{const c=e.target.closest('.koCard');if(!c||!playable(c.dataset.k))return;const k=c.dataset.k,before=CUR.before[k];
 if(CUR.ks.some(q=>playable(q)&&!learned(q)))return cardPlay(k,c);   /* 🟡12 안 배운 대화가 남았으면 카드 = 듣기만 */
 SEL=k;
 for(const x of document.querySelectorAll('.koCard')){x.classList.toggle('sel',x===c);const b=x.querySelector('.koBefore');if(b&&x!==c)b.remove()}
 if(before&&!c.querySelector('.koBefore'))c.querySelector('.koTx').insertAdjacentHTML('beforeend','<span class="koBefore">'+esc(before)+'</span>');goLabel();cardPlay(k,c)};
$('hMap').onclick=e=>{const b=e.target.closest('.koCh');if(!b)return;const c=CHS.find(x=>x.id===b.dataset.c);if(c&&chOpen(c))enterCh(c)};
for(const b of document.querySelectorAll('.koVol'))b.onclick=()=>{ST.vol=+b.dataset.v;save();home()};
(async()=>{const cu=await getJ('ko_curri.json');VOLS=cu.vols;CHS=[];for(const v of cu.vols)for(const c of v.chs)CHS.push(Object.assign({vol:v.vol},c));
 for(const v of cu.vols){const b=document.querySelector('.koVol[data-v="'+v.vol+'"]');if(b)b.textContent=v.name_ja}
 const [dk]=await Promise.all([L.drillKeys(),L.bcLoad&&L.bcLoad(),...CHS.filter(c=>c.ready&&c.file).map(c=>getJ(c.file).then(j=>Object.assign(ITEMS,j.items||{})).catch(e=>{console.warn(c.file,e);c.ready=false}))]);
 READY={};for(const k in dk)READY[k]=1;build();
 if(L.train&&L.train.css&&Object.keys(dk).some(bcOn))L.train.css();   /* 구름 판 「하는 법」(.ryHow1 small)은 판 그림(makeD)보다 먼저 뜸 → g_train.css 를 미리(번호는 g_train.js 가 정한 것) */kBuild();ST.lv=Math.max(ST.lv,lvOf(xp()));home()})()
 .catch(e=>{console.error(e);show('fail');$('flRetry').onclick=()=>location.reload();$('flList').hidden=true;$('flH').textContent=T.err});
document.body.dataset.ready=1;
})();
