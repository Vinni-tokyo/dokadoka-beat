/* 도카도카 비트 · 라이브 무대 영어판(시제품) — en.js   2026-12-21 (dokabeat-game-engineer)
   ../live/core.js(판 껍데기 · 소리 시계 · 지연 보정) + ../live/g_rally.js(연습 판 AAABBBAABBABAB 14칸) + ../live/g_intro.js(새 말 소개 3쪽)를 그대로 쓴다.
   여기는 ① 자료 어댑터(en_ch1.json → core 의 sent 꼴) ② 박 표(drill_en.json) ③ 설명 언어 ko/ja ④ 장 · 결과 · 오늘 끝 · 소리 못 받음 화면.
   core 훅: LIVE._runMod · LIVE._cur(boot 없이 판 하나 돌리기 · ✕ 멈춤) / g_rally 훅: LIVE.drillKeys(다른 박 표) · LIVE.tutFirst(따라 쳐 보기를 이 기록으로).
   글: 영어 원문은 일본어판 jp 자리(덩어리 글)에 넣고 lang=en · 덩어리 강세 음절(head)은 굵게+밑줄(en_ch1 stress 의 하이픈 음절 하나만) · 읽기(sound/kana) 칸은 안 씀.
   설명 언어 ja: core · g_rally · g_intro 가 쓰는 한국어 안내 글을 화면에 붙는 순간(MutationObserver · 그리기 전 마이크로태스크) 사전 JA 로 바꾼다.
     사전에 없는 한글 글은 바꾸지 않고 LIVE_EN.miss 에 모음(시험이 0 인지 봄). ko 도 몇 글만(KO) 바꿈.
   소리: 문장 · 덩어리 mp3 가 따로 없음 → 연습 곡(베이스 하우스)의 첫 듣기 칸(상대 말 = A 첫 칸 · 내 대답 = B 첫 칸)의 목소리 구간을 잘라 씀(속도 그대로 · 잘라 낸 것뿐).
     덩어리 경계 = 덩어리 머리 박(박 표 parts · 합쳐진 덩어리는 hits 의 그 음절) − pickup 음절 몫 앞쪽 근처에서 소리가 가장 작은 10ms(머리 40ms 앞을 안 넘음 · 둘 다 없으면 음절 수 비율).
   반복 수: 콜 = 듣는 칸(상대 말 · 내 대답 소리만 듣는 칸) 수 · 리스폰스 = 따라 친 칸(한 점이라도 받아 친 칸 · g_rally sayAlong) 수 · 합 = 오늘 반복. 소개(박 없음)의 소리는 안 셈.
   저장: localStorage 'dkbeat.en.live'(일본어 무대 'dkbeat.lab.live' 와 따로 · 못 써도 판은 돎). 지연 보정 값은 기기 값이라 일본어 무대와 같이 씀(core 몫).
   꼬리: ?ui=ko|ja · ?reset=1 · ?tut=0|1 · ?how=0|1 · ?intro=0|1 · ?day=N(core: N일 뒤로 셈) */
(function(){'use strict';
const L=window.LIVE,Q=new URLSearchParams(location.search),$=id=>document.getElementById(id),esc=L.esc;
const SK='dkbeat.en.live',HANGUL=/[\u1100-\u11ff\u3130-\u318f\uac00-\ud7a3]/;
if(Q.get('reset'))try{localStorage.removeItem(SK)}catch(e){}
const fresh=()=>({v:1,ui:null,days:{},runs:{},intro:{}});
let ST=(()=>{try{const v=JSON.parse(localStorage.getItem(SK));if(v&&v.v===1&&v.days&&v.runs){v.intro=v.intro||{};return v}}catch(e){}return fresh()})();
const save=()=>{try{localStorage.setItem(SK,JSON.stringify(ST))}catch(e){}};
const qui=Q.get('ui');let UI=qui==='ko'||qui==='ja'?qui:ST.ui==='ko'||ST.ui==='ja'?ST.ui:null;

// ── 이 화면들의 글(설명 언어별) · # = 숫자 자리 ──
const T={
 ko:{reps:'오늘 반복',go:'#번 대화 시작',t1:'약 1분',t2:'약 2분',next:'다음 대화',again:'한 번 더',list:'목록',finish:'오늘 마무리',
  heard:'들은 번',said:'따라 말한 번',hit:'맞힌 톡',dlg:'#번 대화',blk:'묶음 #',pat:'문형',tip:'메모',
  close:'닫기',quitQ:'그만할까요?',quitS:'지금 하던 판은 기록되지 않아요',quitY:'그만하기',quitN:'계속하기',done:'오늘 함',err:'자료를 못 받았어요. 다시 열어 주세요.',
  today:'오늘 할 일 · 대화 #개',prev:'# #번 반복',allDone:'오늘 대화 #개 끝 · 내일 또 해요',yday:'어제',md:(m,d)=>m+'월 '+d+'일',
  endH:'오늘 끝!',endS:'오늘 익힌 문장',endN:'다음에 볼 날',tmr:'내일',
  noSnd:'소리를 못 받았어요',noSndS:'인터넷 연결을 확인하고 다시 눌러 주세요',retry:'다시',sndCard:'소리를 못 받았어요 · 카드를 다시 눌러 주세요',howU:'밑줄 = 세게 · 여기서 톡',listen:'듣기'},
 ja:{reps:'今日のくり返し',go:'会話#をスタート',t1:'約1分',t2:'約2分',next:'次の会話',again:'もう一回',list:'一覧',finish:'今日のまとめ',
  heard:'聞いた回数',said:'まねした回数',hit:'合ったタップ',dlg:'会話#',blk:'パート#',pat:'文型',tip:'メモ',
  close:'閉じる',quitQ:'やめますか？',quitS:'いまのプレイは記録されません',quitY:'やめる',quitN:'つづける',done:'今日クリア',err:'データを読みこめませんでした。開きなおしてください。',
  today:'今日は会話#つ',prev:'#は#回くり返し',allDone:'今日の会話#つクリア · また明日',yday:'昨日',md:(m,d)=>m+'月'+d+'日',
  endH:'今日はここまで！',endS:'今日練習した文',endN:'次に見る日',tmr:'明日',
  noSnd:'音を読みこめませんでした',noSndS:'インターネット接続を確かめて、もう一度おしてください',retry:'もう一度',sndCard:'音を読みこめませんでした · もう一度カードをおしてください',howU:'下線 = 強く · ここでタップ',listen:'聞く'}};
const t=(k,...a)=>{let s=(T[UI]||T.ko)[k];if(typeof s==='function')return s(...a);for(const x of a)s=s.replace('#',x);return s};

// ── core · g_rally · g_intro 의 한국어 안내 글 → 일본어(ja 모드에서만 · 화면에 실제로 뜨는 글만) · 줄 머리에 「·」가 오지 않게 긴 글은 「。」로 끊음 ──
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
 /* 12-21 시안 A(공 · 글자 밑 점) 안내 */
 '내 대답 · 들어요':'わたしの答え · 聞いて','내 대답 · 톡 · 글 없이':'わたしの答え · タップ · 文字なし','따라 쳐 보기 · 공이 점에 떨어질 때 톡':'まねしてタップ · ボールが点に落ちたらタップ',
 '공이 점에 떨어질 때 톡':'ボールが点に落ちたらタップ','공이 점에 떨어질 때 화면을 톡':'ボールが点に落ちたら画面をタップ',
 '이번엔 치지 않았어요 · 공이 점에 떨어질 때 화면 어디든 톡 치면 돼요':'今回はタップがありませんでした。ボールが点に落ちたら、画面のどこでもタップ',
 '한 점에 한 번만 쳐요 · 공이 점에 떨어질 때 톡':'1つの点に1回だけタップ。ボールが点に落ちたらタップ',
 '딱!':'ピッタリ！','좋아':'いいね','아슬':'おしい','놓침':'ミス','닫기':'閉じる','상대':'相手',
 /* 새 말 소개 3쪽(g_intro) */
 '내가 할 대답':'わたしの答え','덩어리로 듣기':'かたまりで聞く','누르면 그 소리':'おすとその音','눌러 들어 보세요 ▾':'おして聞いてみて ▾','이것도 들어 봐요 ▾':'これも聞いてみて ▾',
 '‹ 뒤로':'‹ 戻る','다음 ›':'次 ›','뒤로':'戻る','다시 듣기':'もう一度聞く','눌러서 듣기':'おして聞く','박에 맞춰 익히기':'リズムで練習','1분 10초':'約1分',
 /* 패턴 글(en_ch1 pat.en 에 든 한국어 낱말) */
 '동사(원형)':'動詞(原形)','동사':'動詞','동사-ing':'動詞-ing'};
const JAP=[[/^(\d+)번 연속$/,'$1回連続'],[/^익히기 끝 · (\d+)번 쳤어요$/,'練習おわり · $1回タップ'],[/^받아 친 박 (\d+) \/ (\d+) · 한 번 더 하면 손에 붙어요$/,'合ったタップ $1 / $2。もう一回で手になじみます'],
 [/^(.+?)[이가] 묻는 말$/,'$1のことば'],[/^(.+?) 말 · 들어요$/,'$1のことば · 聞いて'],[/^(.+?) 말 따라 · 톡$/,'$1のことばをまねして · タップ'],[/^묻는 말 · (.+)$/,'$1のことば'],[/^(\d+)개 더 들으면 시작$/,'あと$1つ聞いたらスタート'],[/^(.+?)에서 · (\d+\/\d+)$/,'$1 · $2']];
const KO={'1분 10초':'약 1분'};
const MISS=new Set();
function tr(s){if(!s)return null;const k=s.trim();if(!k)return null;
 if(UI==='ko')return KO[k]!=null?s.replace(k,KO[k]):null;
 if(UI!=='ja'||!HANGUL.test(s))return null;if(JA[k]!=null)return s.replace(k,JA[k]);
 for(const [re,r] of JAP)if(re.test(k))return s.replace(k,k.replace(re,r));MISS.add(k);return null}
const inBlk=n=>{const p=n.parentNode;return !!(p&&p.tagName==='EM'&&p.parentNode&&p.parentNode.classList&&p.parentNode.classList.contains('ryBlk'))};
function walk(n){
 if(n.nodeType===3){if(inBlk(n)){const m=/^(\d+) \/ \d+$/.exec(n.data);if(m){n.data=t('blk',m[1]);return}}const v=tr(n.data);if(v!=null&&v!==n.data)n.data=v;return}
 if(n.nodeType!==1)return;
 if(n.classList.contains('ry'))deco(n);
 if(n.classList.contains('raBox'))decoA(n);
 if(n.classList.contains('ryHow'))howLine(n);
 if(n.lang==='ja'&&n.classList.contains('j')&&n.closest('.in3'))decoIn(n);
 for(const a of ['aria-label','title'])if(n.hasAttribute(a)){const v=tr(n.getAttribute(a));if(v!=null)n.setAttribute(a,v)}
 for(const c of [...n.childNodes])walk(c);
 if(n.classList.contains('ryPop'))popClamp(n);
 if(n.classList.contains('raPop'))popClampA(n)}                           // 글을 바꾼 뒤에 폭을 잼(「딱!」 → 「ピッタリ！」)

// ── 자료 어댑터: en_ch1.json → core 의 sent 꼴(jp 자리 = 영어 원문 · ko 자리 = 고른 설명 언어 · 읽기 칸 비움 · 소리 = 'en:열쇠:쪽[:덩어리]') ──
let D=null,SENT={},KEYS=[],CURS=null;
const side=(k,w,p)=>({jp:p.text,ko:p[UI]||'',kana:'',sound:'',audio:'en:'+k+':'+w,chunks:p.chunks.map((c,i)=>({jp:c.t,ko:c[UI]||'',kana:'',sound:'',audio:'en:'+k+':'+w+':'+i,head:c.head||'',stress:c.stress||'',syl:c.syl||1,pickup:c.pickup||0,note:''}))});
function build(){SENT={};for(const d of D.dialogs)SENT[d.key]={key:d.key,scene:{id:D.chapter.id,name:D.chapter.title[UI]},role:d.pa.who[UI],pa:side(d.key,'pa',d.pa),me:side(d.key,'me',d.me)};KEYS=D.dialogs.map(d=>d.key)}
L.sent=k=>SENT[k]||null;L.item=()=>({});L.extra=()=>Promise.resolve({});   /* 12-28 덧자료(일본어 무대 extra*.json)는 이 판에 없음 — 안 바꾸면 g_rally 가 이 폴더에서 찾다 404 */
L.ko=(k,w)=>{const s=SENT[k];return s?s[w==='pa'?'pa':'me'].ko:''};
L.koChunks=(k,w)=>{const s=SENT[k];return s?s[w==='pa'?'pa':'me'].chunks.map(c=>c.ko):[]};
L.tag=()=>null;L.roleName=k=>SENT[k]?SENT[k].role:'';
L.tutFirst=()=>!Object.keys(ST.runs).length;                               // 따라 쳐 보기 = 영어판에서 한 판도 끝낸 적 없을 때만(일본어 무대 기록과 따로)
// 강세 음절(head) 자리: stress(「are you HAV-ing TROU-ble」)를 빈칸 · 하이픈으로 나눈 음절을 글자에 차례로 맞춰 head 음절 하나만 · 안 맞으면 글 안 첫 자리
function headAt(txt,c){const h=(c.head||'').toLowerCase().replace(/[^a-z']/g,'');if(!h)return null;const lt=[],ix=[];
 for(let i=0;i<txt.length;i++){const ch=txt[i].toLowerCase();if(/[a-z']/.test(ch)){lt.push(ch);ix.push(i)}}const s=lt.join('');
 if(c.stress){let at=0;for(const tk of c.stress.split(/[\s-]+/)){const w=tk.toLowerCase().replace(/[^a-z']/g,'');if(!w)continue;if(!s.startsWith(w,at))break;
  if(tk.replace(/[^A-Za-z']/g,'')===c.head)return [ix[at],ix[at+w.length-1]+1];at+=w.length}}
 const j=s.indexOf(h);return j<0?null:[ix[j],ix[j+h.length-1]+1]}
const headHtml=(txt,c)=>{const r=c&&headAt(txt,c);return r?esc(txt.slice(0,r[0]))+'<b class="enHd">'+esc(txt.slice(r[0],r[1]))+'</b>'+esc(txt.slice(r[1])):esc(txt)};
function deco(root){const s=CURS;if(!s||root.dataset.en)return;root.dataset.en=1;
 for(const e of root.querySelectorAll('[lang=ja]'))e.lang='en';
 for(const b of root.querySelectorAll('.ryS[data-w]'))[...b.querySelectorAll('.ryCk .j')].forEach((e,i)=>{const c=s[b.dataset.w].chunks[i];if(c)e.innerHTML=headHtml(e.textContent,c)})}   /* 12-21 새 g_rally: 상대 말 · 내 대답 덩이(.ryS data-w)마다 덩어리 줄 */
// 12-21 시안 A(g_rally .raBox · rally_ui.json = make_rally_ui.py): 글자마다 span(.raG) → head 음절 글자들에 enHd · 그 뒤 g_rally fit() 을 다시 불러(resize) 점 자리를 바뀐 글에 맞춤
function decoA(box){const s=CURS;if(!s)return;
 for(const sd of box.querySelectorAll('.raSide')){const w=sd.classList.contains('pa')?'pa':'me';
  [...sd.querySelectorAll('.raJ')].forEach((j,i)=>{j.lang='en';const c=s[w].chunks[i],gs=[...j.querySelectorAll('.raG')],r=c&&headAt(gs.map(g=>g.textContent).join(''),c);if(r)for(let x=r[0];x<r[1];x++)gs[x].classList.add('enHd')})}
 dispatchEvent(new Event('resize'))}
// 소개(g_intro) 덩어리 글: ①② 쪽 = .in3.ask/.me .i3Ck[data-i] · ③ 쪽 = .i3C[data-s][data-i]
function decoIn(el){const s=CURS;if(!s)return;const b=el.closest('.i3C'),k=el.closest('.i3Ck'),root=el.closest('.in3');
 const w=b?b.dataset.s:root.classList.contains('ask')?'pa':'me',i=+(b||k||{dataset:{i:-1}}).dataset.i,c=s[w]&&s[w].chunks[i];
 el.lang='en';if(c)el.innerHTML=headHtml(el.textContent,c)}
// 하는 법 한 장(g_rally .ryHow)에 밑줄 뜻 한 줄
function howLine(hw){if(hw.querySelector('.enHowU'))return;const ex=CURS&&CURS.pa.chunks[0];const p=document.createElement('p');p.className='enHowU';
 p.innerHTML='<b lang="en">'+(ex?headHtml(ex.jp.replace(/[,.!?]+$/,''),ex):'hel<b class="enHd">lo</b>')+'</b><span>'+esc(t('howU'))+'</span>';hw.insertBefore(p,hw.lastChild)}
// 판정 글(딱! · ピッタリ！)이 화면 밖으로 나가지 않게: 그 점 자리에서 가장 크게 튈 때(1.25배) 폭으로 재서 left 를 옮김(g_rally 의 움직임 · 시각은 그대로)
function popClamp(p){const n=p.parentNode;if(!n)return;const cx=n.getBoundingClientRect().left,w=p.offsetWidth*1.25,W=document.documentElement.clientWidth,M=6,o=p.style.transformOrigin||'50% 100%';
 const a=o.startsWith('0')?cx-18:o.startsWith('100')?cx+18-w:cx-w/2,z=a+w,d=a<M?M-a:z>W-M?W-M-z:0;if(d)p.style.left=Math.round(d)+'px'}

// 시안 A 판정 글(.raPop · 글자 오른쪽 위에 left px): 「ピッタリ！」가 화면 오른쪽을 넘으면 넘는 만큼 왼쪽으로
function popClampA(p){const W=document.documentElement.clientWidth,M=6,d=p.getBoundingClientRect().right-(W-M);if(d>0)p.style.left=Math.round(parseFloat(p.style.left||0)-d)+'px'}

// ── 박 표: 작곡 담당 drill_en.json(keys[en-01-0N] · files = 이 폴더 mp3 · 장르 2 = 판 횟수로 번갈아 · g_rally bedTurn) ──
let DK=null;
const getJ=u=>fetch(u).then(r=>{if(!r.ok)throw new Error(u+' '+r.status);return r.json()});
L.drillKeys=()=>DK||(DK=(async()=>{let own={};try{own=(await getJ('drill_en.json')).keys||{}}catch(e){}
 const out={};for(const k in own){const x=Object.assign({},own[k]),f={};for(const g in x.files||{})f[g]=/\//.test(x.files[g])?x.files[g]:'../live_en/'+x.files[g];x.files=f;out[k]=x}   /* g_rally 는 '../drill/'+파일 로 부름 → 이 폴더 파일은 ../live_en/ 을 붙임 */
 if(!Object.keys(out).length)DK=null;return out})());

// ── 문장 · 덩어리 소리: 연습 곡에서 잘라 냄(core load 와 같은 이름이라 곡을 한 번만 받음) ──
const IN3=L._in3,LOAD0=IN3.load,SLC={};
const songId=x=>'../drill/'+x.files.basshouse.replace(/\.mp3$/,'');            // g_rally bedSrc('drill') 와 같은 이름
function cut(buf,a,z){const sr=buf.sampleRate,i0=Math.max(0,Math.round(a*sr)),n=Math.max(1,Math.min(buf.length,Math.round(z*sr))-i0),f=Math.round(.015*sr),o=new AudioBuffer({length:n,numberOfChannels:buf.numberOfChannels,sampleRate:sr});
 for(let c=0;c<buf.numberOfChannels;c++){const d=o.getChannelData(c);d.set(buf.getChannelData(c).subarray(i0,i0+n));for(let k=0;k<f&&k<n;k++){d[k]*=k/f;d[n-1-k]*=k/f}}return o}
function quiet(buf,a,z){const sr=buf.sampleRate,d=buf.getChannelData(0),w=Math.round(.01*sr);let best=a,bv=1e9;   // a~z 안에서 가장 조용한 10ms 의 가운데
 for(let t=a;t+.01<=z;t+=.01){const i=Math.round(t*sr);let s=0;for(let j=i;j<i+w&&j<d.length;j++)s+=d[j]*d[j];if(s<bv){bv=s;best=t+.005}}return best}
function ranges(k,x,song,w){const c=x.cells.find(c=>c.who===(w==='pa'?'A':'B')),s=SENT[k][w],ps=(x.parts||{})[w==='pa'?'A':'B']||[];
 const vs=c.t0+(c.vstart_ms||0)/1000,ve=c.t0+c.vend_ms/1000,n=s.chunks.length,tot=s.chunks.reduce((a,q)=>a+q.syl,0)||1,cuts=[vs];let acc=0;
 for(let i=1;i<n;i++){acc+=s.chunks[i-1].syl;const p=ps.find(p=>p.t.trim()===s.chunks[i].jp.trim());
  const q=s.chunks[i],h=c.hits.find(h=>h.syl===q.head),ht=p?c.t0+p.slot*x.eighth_s:h?h.t:null;   /* 덩어리 머리 박(박 표 parts · 없으면 hits 의 그 음절) */
  const g=ht!=null?ht-.03-(p?p.pickup:q.pickup||0)*.13:vs+(ve-vs)*acc/tot,lo=Math.max(cuts[i-1]+.15,g-.12),hi=Math.min(ve-.15,g+.03,ht!=null?ht-.04:9e9);cuts.push(lo<hi?quiet(song,lo,hi):g)}
 cuts.push(ve);return {sent:[vs-.05,ve+.15],ch:s.chunks.map((_,i)=>[cuts[i]-(i?.02:.05),cuts[i+1]+(i+1<n?.03:.15)])}}
function enLoad(id){if(typeof id!=='string'||!id.startsWith('en:'))return LOAD0(id);
 return SLC[id]||(SLC[id]=(async()=>{const [,k,w,ci]=id.split(':'),x=(await L.drillKeys())[k];if(!x||!SENT[k])throw new Error('박 표 없음: '+k);
  const song=await LOAD0(songId(x)),r=ranges(k,x,song,w);return cut(song,...(ci==null?r.sent:r.ch[+ci]))})().catch(e=>{delete SLC[id];throw e}))}
L._in3=Object.assign({},IN3,{load:enLoad});                                     // g_intro.js(이 파일 뒤에 읽음)가 이 load 를 씀
L.reg('enIntro',{run:(stage,o)=>L.intro3(stage,o)});                           // core 'cut' 은 장 표(PILOT)로 갈라 영어 열쇠를 모름 → 소개 3쪽을 바로 부름

// ── 장 화면 카드 듣기: 상대 말 → 내 대답 한 번씩 ──
let CP=null;
function stopCard(){if(!CP)return;for(const s of CP.srcs)try{s.stop()}catch(e){}CP.el.classList.remove('snd');CP=null}
async function cardPlay(k,el){stopCard();const me={srcs:[],el};CP=me;el.classList.add('snd');msg('');
 const c=IN3.ctx();try{const bs=await Promise.all(['pa','me'].map(w=>enLoad('en:'+k+':'+w)));if(CP!==me)return;
  let at=c.currentTime+.05;for(const b of bs){const s=c.createBufferSource();s.buffer=b;s.connect(IN3.A.voice);s.start(at);me.srcs.push(s);at+=b.duration+.35}
  me.srcs[me.srcs.length-1].onended=()=>{if(CP===me){el.classList.remove('snd');CP=null}}}
 catch(e){if(CP===me){stopCard();msg(t('sndCard'))}}}
const msg=s=>{const m=$('chMsg');m.textContent=s;m.hidden=!s};

// ── 화면 ──
const show=id=>{for(const s of document.querySelectorAll('.scr'))s.classList.toggle('on',s.id===id)};
const today=()=>L.today();
const dayRec=d=>ST.days[d||today()]||{call:0,resp:0,runs:0,keys:{}};
const repsOf=d=>{const r=dayRec(d);return r.call+r.resp};
const mdOf=s=>{const [,m,d]=s.split('-');return t('md',+m,+d)};
const left=()=>KEYS.filter(k=>!dayRec().keys[k]);
const tm=k=>t(ST.intro[k]&&Object.keys(ST.runs).length?'t1':'t2');             /* 처음(소개 + 하는 법 + 따라 쳐 보기) 약 2분 · 그다음 곡 61초 + 결과 */
let SEL=null;
function applyUI(){document.documentElement.lang=UI||'ko';for(const e of document.querySelectorAll('[data-t]'))e.textContent=t(e.dataset.t);for(const e of document.querySelectorAll('[data-ta]'))e.setAttribute('aria-label',t(e.dataset.ta))}
function setUI(u){if(!D)return;UI=u;ST.ui=u;save();build();applyUI();chapter()}
const SPK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
function chapter(){applyUI();stopCard();msg('');$('chT').textContent=D.chapter.id+' · '+D.chapter.title[UI];$('chRepsL').textContent=t('reps');$('chReps').textContent=repsOf();
 const dk=dayRec().keys,lf=left(),pv=Object.keys(ST.days).filter(d=>d<today()&&ST.days[d].runs).sort().pop();
 $('chDay').textContent=(pv?t('prev',pv===L.dateOf(-1)?t('yday'):mdOf(pv),repsOf(pv))+' · ':'')+(lf.length?t('today',lf.length):t('allDone',KEYS.length));
 if(!SEL||!SENT[SEL])SEL=lf[0]||KEYS[0];
 $('chList').innerHTML=D.dialogs.map((d,i)=>'<button type="button" class="enCard'+(dk[d.key]?' done':'')+(d.key===SEL?' sel':'')+'" data-k="'+d.key+'" aria-label="'+esc(t('listen'))+' '+(i+1)+'"><span class="enN"><b>'+(i+1)+'</b><i class="enSpk">'+SPK+'</i></span><span class="enTx">'
  +'<span class="enL pa"><i>'+esc(d.pa.who[UI])+'</i><b lang="en">'+esc(d.pa.text)+'</b><small>'+esc(d.pa[UI])+'</small></span>'
  +'<span class="enL me"><b lang="en">'+esc(d.me.text)+'</b><small>'+esc(d.me[UI])+'</small></span></span>'+(dk[d.key]?'<em>'+esc(t('done'))+'</em>':'')+'</button>').join('');
 goLabel();show('ch')}
function goLabel(){$('chGo').innerHTML=esc(t('go',KEYS.indexOf(SEL)+1))+' <small>· '+esc(tm(SEL))+'</small>';$('chGo').onclick=()=>play(SEL)}
async function play(k){const s=SENT[k];if(!s)return;stopCard();CURS=s;SEL=k;
 const meta={scene:s.scene.name,i:0,n:0},iq=Q.get('intro');let r;
 if(iq!=null?iq==='1':!ST.intro[k]){                                         // 그 대화를 처음 고르면: 박 없는 소개(두 문장 · 덩어리 눌러 듣기 · 다시 듣기) → 연습
  r=await L._runMod('enIntro',{key:k,item:{},sent:s,words:false,gate:false},meta);
  if(!r){CURS=null;return chapter()}
  if(!r.ok){CURS=null;return fail(k)}
  ST.intro[k]=1;save()}
 const hq=Q.get('how'),how=hq!=null?hq==='1':!Object.keys(ST.runs).length;   /* 하는 법 한 장 · 따라 쳐 보기(LIVE.tutFirst)는 영어판 첫 판만 */
 r=await L._runMod('rally',{key:k,item:{},sent:s,mode:'practice',prev:[],day:1,pilot:{calm:true},how},meta);
 CURS=null;window.LIVE_EN.last=r;
 if(!r)return chapter();                                                   // ✕ → 그만하기: 기록 없음
 if(r.error||!r.ok)return fail(k);                                         // 소리 · 자료를 못 받음 → 말없이 목록으로 가지 않음
 const P=L._rally&&L._rally.plan,plays=r.again?2:1,lis=P?P.bars.filter(b=>b.kind==='listen'&&(b.who==='pa'||b.who==='me')).length:0;
 const call=lis*plays,resp=r.sayAlong|0,d=ST.days[today()]=dayRec();
 d.call+=call;d.resp+=resp;d.runs++;d.keys[k]=1;ST.runs[k]=(ST.runs[k]|0)+1;save();
 result(k,{call,resp,taps:r.taps|0,of:r.of|0})}
const first=s=>{const m=/^(.+?(?:。|\.(?=\s|$)))/.exec(s||'');return m?m[1]:s||''};   /* 발음 메모 첫 문장만(한 줄) */
const jaFix=s=>UI==='ja'?s.replace(/동사\(원형\)|동사/g,m=>JA[m]):s;
function result(k,x){applyUI();const i=KEYS.indexOf(k),d=D.dialogs[i],lf=left(),nx=KEYS.slice(i+1).concat(KEYS.slice(0,i)).find(q=>lf.includes(q));
 $('rsT').textContent=D.chapter.id+' · '+t('dlg',i+1);$('rsReps').textContent=repsOf();$('rsCall').textContent=x.call;$('rsResp').textContent=x.resp;$('rsBeat').textContent=x.taps+' / '+x.of;
 const pat=d.me.pat||d.pa.pat,tip=first((d.me.note||{})[UI]);
 $('rsSent').innerHTML='<b lang="en">'+esc(d.pa.text)+'</b><small>'+esc(d.pa[UI])+'</small><b lang="en">'+esc(d.me.text)+'</b><small>'+esc(d.me[UI])+'</small>'
  +(pat?'<p class="enPat"><i>'+esc(t('pat'))+'</i><b lang="en">'+esc(jaFix(pat.en))+'</b> <span>'+esc(pat[UI]||'')+'</span></p>':'')
  +(tip?'<p class="enTip"><i>'+esc(t('tip'))+'</i><span>'+esc(tip)+'</span></p>':'');
 $('rsNext').textContent=nx?t('next'):t('finish');$('rsNext').onclick=()=>nx?play(nx):end();$('rsAgain').onclick=()=>play(k);$('rsList').onclick=()=>chapter();
 show('res')}
function end(){applyUI();const dk=dayRec().keys;
 $('enT').textContent=D.chapter.id+' · '+D.chapter.title[UI];$('enReps').textContent=repsOf();
 $('enSents').innerHTML=D.dialogs.filter(d=>dk[d.key]).map(d=>'<li><b lang="en">'+esc(d.me.text)+'</b><small>'+esc(d.me[UI])+'</small></li>').join('');
 $('enNext').textContent=t('tmr')+' · '+mdOf(L.dateOf(1));$('enList').onclick=()=>chapter();show('end')}
function fail(k){applyUI();$('flRetry').onclick=()=>play(k);$('flList').onclick=()=>chapter();show('fail')}

// ── 시작 ──
window.LIVE_EN={get ui(){return UI},miss:MISS,get st(){return ST},last:null,load:enLoad,ranges};   /* load · ranges = 시험에서 자른 자리 확인 */
new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData')walk(m.target);else if(m.type==='attributes')walk(m.target);else for(const n of m.addedNodes)walk(n)}})
 .observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-label','title']});
$('xClose').onclick=()=>{const c=L._cur;if(!c)return;$('quit').hidden=false;c.pause()};
$('qNo').onclick=()=>{$('quit').hidden=true;const c=L._cur;if(c)c.resume()};
$('qYes').onclick=()=>{$('quit').hidden=true;const c=L._cur;if(c)c.abort()};
for(const b of document.querySelectorAll('.enLb'))b.onclick=()=>setUI(b.dataset.ui);
$('chUi').onclick=()=>{stopCard();show('lang')};
$('chList').onclick=e=>{const c=e.target.closest('.enCard');if(!c)return;SEL=c.dataset.k;for(const x of document.querySelectorAll('.enCard'))x.classList.toggle('sel',x===c);goLabel();cardPlay(c.dataset.k,c)};   /* 카드 = 듣기 + 고르기(시작은 큰 단추) */
getJ('en_ch1.json').then(j=>{D=j;if(!UI){show('lang');return}build();chapter()})
 .catch(e=>{console.error(e);show('lang');document.querySelector('.enLogo').textContent=T.ko.err+' / '+T.ja.err});
document.body.dataset.ready=1;
})();
