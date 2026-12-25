/* 연습 · 받아 치기(여정 랠리 · 탭) — 12-17 밤: 기존 리듬게임의 대화 곡 음원과 박 표 위에서 돈다(리드 결정). 인터페이스는 core.js 맨 위 주석.
   소리 = journey_audio/duo-<이름>_<빠르기>bpm_g2.mp3(반주 + 원어민 목소리가 한 음원 · 속도 그대로) · 박 표 = try/duo_n5_g2.dat(B 박 길이 · segments[].hits[].t).
   12-18 3장(S5): 기존 곡 대신 저음 반주 곡 lab/bed_s5/basshouse_s5.mp3(?bed=tech 테크 하우스 · ?bed=old 기존 곡) — 아래 BED · bedPlan.
   12-19 3장 기본 = 연습 곡 basshouse_<쌍>_drill(?bed=tech 테크 · ?bed=s5b 앞 판) — 아래 drillPlan.
   12-19 밤: 연습 곡을 모든 장(65문장)으로 — 박 표 lab/drill/drill_all.json(열쇠가 있으면 연습 곡 판 · 없으면 대화 곡 판 · ?bed=old 대화 곡 강제 · ?bed=s5b 3장만 앞 판).
   곡은 묶음 넷(기 · 승 · 전 · 결)이고 묶음마다 [상대 말 듣는 마디 → (상대 말 치는 마디 2) → 내 대답 듣는 마디 → 내 대답 치는 마디 2].
   연습 판은 마디를 통째로만 고른다(박은 한 번도 안 끊김 · 앞머리 마디는 건너뜀). 5차(사용자: 「묻는 말도 탭핑하면서 따라 말하면 좋겠어」 · 「너무 빨리 진행돼 정신이 없다」):
     묶음 1·2  상대 말 듣기 → 상대 말 같이 치기 → 내 대답 듣기 → 내 차례
     묶음 3·4  상대 말 듣기(숨 돌리는 마디) → 상대 말 같이 치기 → 내 차례      (마지막 묶음의 치는 마디는 글 숨김)   → 끝마디.   모두 14마디 + 끝마디
     마디가 바뀌기 한 마디 앞에서 늘 예고 줄(「다음 마디 · 상대 말 같이」/「다음 마디 · 내 차례」 · 끝 두 박은 연두). 상대 말을 칠 때는 말풍선이 밝아지고 띠가 「상대 말 · 같이 톡」(작은 글 「같이 말하며」), 내 대답은 「내 차례 · 톡 톡」.
   박 시계 = 곡의 박 길이 B 와 마디 자리. 박 점 · 다가오는 고리 · 판정이 모두 이 시계를 쓴다. 뼈대 반주(킥 · 하이햇)는 끔(quiet · 「따라 쳐 보기」 동안만 켬).
   치는 음 = 박 표의 그 마디 음(기존 게임과 같은 것). 다만 덩어리 머리를 먼저 두고 ① 앞뒤 음과 반 박보다 가까운 음 ② 음절 맞춤 오차(err_ms)가 25ms 를 넘는 안쪽 음은 뺀다. 누르기 음은 머리만 톡.
   천천히 듣기는 뺌(곡 빠르기에 맞는 천천히 판이 없음 · 앞의 「오늘 말 소개」가 박 없이 맡음). 탭 자국은 박 점과 창 둘레 연두 빛뿐(물결은 원어민 소리만).
   처음 하는 사람에게는 곡 앞에 「따라 쳐 보기」(곡 빠르기 · 그 곡 첫 묶음과 같은 점 자리 · 채점 없음 · 두 점 맞히면 바로 곡 · 최대 4마디).
   뜻 글(4차 N1): 상대 말풍선 뜻 = LIVE.ko(key,'pa') · 내 대답 머리의 문장 뜻 = LIVE.ko(key,'me') · 덩어리 줄의 뜻만 LIVE.koChunks(key,'me')(덩어리 뜻을 이어 문장 뜻을 만들지 않음 · 한 덩어리 문장은 줄에 문장 뜻).
   시계(4차): 소리 시계가 0.5초 넘게 안 흐르면(소리 장치가 잠듦 · 이어폰 바뀜) 화면 시계로 이어 가고, 다시 흐르면 소리를 그 자리에 다시 건다. 탭은 창 밖이어도 늘 바로 보인다(둘레 빛 + 누른 자리 번쩍 + 띠 한 줄).
   멈춤(4차 N4): 뼈대의 stage.paused · onPause/onResume — 멈춘 동안 곡 · 고리 · 판정이 서고, 「계속하기」 뒤 하던 마디(치는 마디였으면 바로 앞 「내 대답 듣기」 마디)를 처음부터.
   「이어폰 박 맞추기」 글은 연습 판 안에 없음(4차 N5): 맨 위 뼈대 것 하나를 「한 번 더?」 물을 때만 보임(stage.feelLink).
   한 음의 창 = 앞뒤로 min(200ms, 이웃 음까지 간격의 반). 한 음에 두 번 넘게 친 음은 받아 친 수에서 뺀다(난타는 0).
   받아 친 수가 절반 아래면 곡 끝에 「한 번 더」를 권한다(한 번만 · 넘어가도 됨).
   돌려주는 값: {ok, first:[], taps(받아 친 수 · 한 음에 한 번만 친 것), hit(±120ms 안), of(칠 음 수), reps(원어민 소리 마디 수), beats, sayAlong(한 점이라도 받아 친 마디 수 = 상대 말 + 내 대답 · 마이크는 안 씀), sayPa(그 가운데 상대 말 마디 수), again(한 번 더 했나), meWave:null} */
(function(){'use strict';
const PRE=.12,NEAR=LIVE.JUDGE.near,LAT=LIVE.lat,esc=LIVE.esc,Q=new URLSearchParams(location.search);
// 박에 묶인 움직임(12-19): 박 튕김 120ms(재생 막대는 아래 step)
const BOUNCE_S=.12;
if(!document.getElementById('ryCss')){const l=document.createElement('link');l.id='ryCss';l.rel='stylesheet';l.href='g_rally.css?v=73';document.head.append(l)}
const svg=p=>'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>';
const ICO={ear:svg('<path d="M9 19.5c0 3 2 4.5 4 4.5 3.5 0 3.5-4 6-6 1.6-1.3 3-3.3 3-6.5a8 8 0 0 0-16 0"/><path d="M10.5 11.5a3.5 3.5 0 0 1 7 0c0 2-2 2.5-2 4.5"/>'),
 say:svg('<path d="M5 8h15a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3h-8l-5 4v-4H5a3 3 0 0 1-3-3v-6a3 3 0 0 1 3-3z" transform="translate(1 0)"/><path d="M27 10v8M30 12v4"/>')};
const dat=()=>LIVE.dat();   /* 박 표: 1권 duo_n5_g2.dat + 2권 duo_n4.json 을 열쇠로 합친 것(core) */

// 그 마디에서 칠 음(곡 초 · 마디 시작부터)
function pick(e,part,seg){const slots=part.chunk_slots,keep=[],head=h=>slots.includes(h.pos);
 for(const h of [...seg.hits.filter(head),...seg.hits.filter(h=>!head(h)&&Math.abs(h.err_ms||0)<=25)])if(keep.every(k=>Math.abs(h.pos-k.pos)>=1))keep.push(h);
 return keep.sort((a,b)=>a.t-b.t).map(h=>{let ci=0;slots.forEach((s,i)=>{if(h.pos>=s)ci=i});return {pos:h.pos,rel:h.t-seg.t_resp,ci,err:h.err_ms||0}})}
// 마디 짜기: bars = [{kind:'listen'|'hit', who, src(곡 초), p(판 초 · 첫 마디 시작 = 0), notes?, vend(목소리 끝 · 마디 시작부터)}]
function plan(e){
 const B=e.B,BAR=4*B,S=e.segments,me=e.parts.find(p=>p.speaker==='me'),pa=e.parts.find(p=>p.speaker==='partner'),bars=[];let taps=0,reps=0;
 const vend=t=>{const b=e.bars.find(x=>Math.abs(x.t-t)<.01),c=b&&(b.chunks||b.guide_chunks);return c&&c.length?c[c.length-1].t+c[c.length-1].len_s-t:BAR*.7};
 const add=(kind,who,src,o)=>{bars.push(Object.assign({kind,who,src,p:bars.length*BAR,vend:vend(src)},o));reps++};const prev={pa:0,me:0};
 for(let i=0;i+3<S.length;i+=4){const A=S[i],C=S[i+2],blk=i/4,last=i+4>=S.length,np=pick(e,pa,A),nm=pick(e,me,C);
  const mo=(w,n)=>{const m=blk&&n.length>prev[w]?n.length-prev[w]:0;prev[w]=n.length;return m};   // more = 앞 묶음보다 늘어난 점 수
  add('listen','pa',A.t_call,{blk});
  taps+=np.length;add('hit','pa',A.t_resp,{blk,more:mo('pa',np),notes:np,hide:last});
  if(blk<2)add('listen','me',C.t_call,{blk});
  taps+=nm.length;add('hit','me',C.t_resp,{blk,more:mo('me',nm),notes:nm,hide:last})}
 // 예고 줄: 다음 마디가 치는 마디이고(듣다가 치거나 · 치는 쪽이 바뀌면) 한 마디 앞에서 알림
 bars.forEach((b,i)=>{const n=bars[i+1];b.cue=n&&n.kind==='hit'&&(b.kind==='listen'||n.who!==b.who)?'다음 마디 · '+(n.who==='pa'?'상대 말 같이':'내 차례')+(n.more?' · 이번엔 '+(n.more===1?'하나':n.more+'개')+' 더':''):''});
 const endT=e.end_bar*BAR;if(e.file_len_s-endT>.3)bars.push({kind:'listen',who:'end',src:endT,p:bars.length*BAR,vend:0,len:e.file_len_s-endT});
 return close(B,BAR,bars,me,pa,taps,reps)}
function close(B,BAR,bars,me,pa,taps,reps){const total=bars.reduce((a,b)=>a+(b.len||BAR),0);
 return {B,BAR,bpm:60/B,bars,me,pa,taps,reps,sec:total,beats:Math.round(total/B),first:bars.find(b=>b.kind==='hit'&&b.who==='me').p,firstPa:bars.find(b=>b.kind==='hit').p}}
// 3장(S5) 저음 반주 곡(12-18 작곡 담당 bass_bed_s5 · ?bed=bass 기본 | tech | old = 기존 대화 곡). 곡 = 들어가기 2마디 → (질문 2마디 → 대답 2마디) × 4쌍 × 2바퀴 → 마무리.
//  12-19 판: 예전 대화 곡 방식(덩어리 첫 음절 박점을 박 위에 · 두 곡 모두 126.8박) · 박 지도 = 작곡 쪽 beatmap_s5.json(hits: 문장 첫 마디 기준 8분 칸 · 박점 − 격자 |≤27ms|).
//  여기서 「칸」 = 문장 하나의 2마디(BAR = 8박) · 박 줄 16칸 = 8분음표 하나씩(P.ns).
//  BEDK[열쇠] = {bar: 질문 첫 마디(0부터 · 첫 바퀴), len: [질문 · 대답 목소리 끝 ms(마디 첫 박부터)], pa/me: 치는 격자 칸(8분음표 · .5 = 16분), hd: [질문 · 대답 둘째 덩어리 머리 칸]}
//  칸 고르기(12-19b · 작곡 담당 tapcalc · 실제 소리에서 잰 음절 타격점 기준): 따로 놓인 덩어리 머리는 늘 → 화면 머리 자리(hd)는 타격이 ±30ms 안일 때 → 나머지는 타격이 또렷하고(모음 대역 오름 6dB 넘음) 격자와 ±30ms 안인 음절에서
//   정박 → 8분 뒷박 → 16분 차례 · 오차 작은 순 · 이웃 1.5칸 이상 · 최대 4(3점이 안 되면 이웃 1칸까지 3점). 말 없는 빈 반 마디엔 점 없음.
const BED={bass:{f:'basshouse_s5b',bpm:126.8,dur:68.784},tech:{f:'techhouse_s5b',bpm:126.8,dur:68.784}};
const BEDK={'duo-eki':{bar:2,len:[2023,2167],pa:[0,4,6,8],me:[0,6,7.5],hd:[4,5.5]},
 'duo-n5-05-16':{bar:6,len:[1848,1952],pa:[0,2,3.5,6],me:[0,2.5,5],hd:[4.5,2.5]},
 'duo-shashin':{bar:10,len:[1407,1998],pa:[0,3,4.5],me:[0,1.5,4,7.5],hd:[4.5,4]},
 'duo-kyoushitsu':{bar:14,len:[1712,1489],pa:[0,4,5],me:[0,3,4.5],hd:[4,3]}};
// 12-19 연습 곡(drill · 사용자: 베이스 하우스 4곡 모두 「좋음」) — 기본(모든 장). ?bed=bass|tech 장르 고정 · ?bed=s5b(s5btech) 3장만 12-19 앞 판 · ?bed=old 기존 대화 곡.
//  곡 = lab/drill/<basshouse|techhouse>_<열쇠>.mp3(126.8박 · 61.175초) = 들어가기 2마디 → 칸 14개(한 칸 2마디) AAA | BBB | AABB | ABAB → 마무리(30마디~). 곡은 자르지 않고 처음부터 끝까지 한 번에.
//  박 표 = lab/drill/drill_all.json(작곡 담당 make_drill_all.py) keys[열쇠] = {bpm, dur, order, files, cells[{who,t0,bars,vend_ms,heads,hits}], outro_t, A/B: {c, hd, len, bars}} — 한 번 읽어 둠(drillAll).
//   A/B.c = 작곡 쪽이 고른 치는 칸(12-19b · 실제 소리에서 잰 음절 타격점 기준: 덩어리 머리는 늘 · 나머지는 타격 또렷 · 격자와 ±30ms 안 · 정박 → 8분 뒷박 → 16분 · 오차 작은 순 · 이웃 1.5칸 이상 · 최대 4 ·
//    3점이 안 되면 이웃 1칸까지 · 쪽마다 2점 이상) · 같은 쪽 칸은 모두 같은 값. hits = 같은 잣대의 후보(err_ms = 잰 타격점 − 격자).
//   채우기(fillC): c 가 3점 아래면 그 쪽 hits 에서 8분 격자 위(정수 칸) · |err| ≤ 26ms · 이웃 1.5칸 이상 먼저, 없으면 1칸(8분 이웃)도 · 오차 작은 순으로 3점까지(12-19b 자료에서는 더 넣을 것이 없어 그대로 — 안전망).
const DORD='AAABBBAABBABAB',DKIND='LHHLHHHHHHLHLH',DBLK=[0,0,0,1,1,1,2,2,2,2,3,3,3,3];   // 칸 차례 · 듣기(L)/치기(H) · 묶음
let DRP=null;
const drillAll=()=>DRP||(DRP=(LIVE.drillKeys?LIVE.drillKeys():fetch('../drill/drill_all.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>j.keys||{})).catch(()=>{DRP=null;return {}}));   /* 못 읽으면 대화 곡 판(다음 판에 다시 읽어 봄) · 12-21 LIVE.drillKeys = 다른 박 표(영어판 lab/live_en 이 줌 · 일본어 무대엔 없음) */
const drillOk=D=>!!D&&D.order===DORD&&D.cells.length===14&&D.cells.every(c=>c.bars===2);   /* 이 판 짜임(한 칸 2마디 · 14칸)과 맞는 곡만 */
const BEDQ=Q.get('bed');
// 판 고르기 → 'drill' | 'drilltech' | 'bass' | 'tech'(3장 앞 판) | ''(대화 곡) · turn = 장르 번갈아(판 횟수로 · 아래 bedTurn)
async function bedOf(key){if(BEDQ==='old')return '';
 if((BEDQ==='s5b'||BEDQ==='s5btech')&&BEDK[key])return BEDQ==='s5b'?'bass':'tech';
 if(!drillOk((await drillAll())[key]))return '';
 return BEDQ==='bass'||BEDQ==='s5b'?'drill':BEDQ==='tech'||BEDQ==='s5btech'?'drilltech':'turn'}
const fillC=(x,hits)=>{const c=x.c.slice();
 for(const gap of [1.5,1])for(const h of hits.filter(h=>Number.isInteger(h.pos)&&Math.abs(h.err_ms)<=26).sort((a,b)=>Math.abs(a.err_ms)-Math.abs(b.err_ms)))if(c.length<3&&c.every(p=>Math.abs(p-h.pos)>=gap))c.push(h.pos);
 return c.sort((a,b)=>a-b)};
// 12-19 사용자 「반복 연습이 중요하니 두 곡 다 적절히 넣어 주면 덜 지루하게」: ?bed 가 없으면 연습 곡 장르를 판마다 번갈아 — 그 문장의 연습 판 횟수(「한 번 더」 포함) 짝수 = 베이스 하우스 · 홀수 = 테크 하우스(첫 판 베이스).
//  횟수 = localStorage 'dkbeat.lab.live.rallyBed' {문장 열쇠: 횟수} · ?reset=1 로 연 페이지면 지움(core 가 주소에서 reset 을 먼저 지우므로 처음 연 주소로 봄) · 저장이 안 돼도 판은 돎(늘 베이스)
const BEDN='dkbeat.lab.live.rallyBed';
try{const nv=performance.getEntriesByType('navigation')[0];if(nv&&/[?&]reset=/.test(nv.name))localStorage.removeItem(BEDN)}catch(e){}
const bedTurn=key=>{let m={};try{m=JSON.parse(localStorage.getItem(BEDN))||{}}catch(e){}const n=+m[key]||0;m[key]=n+1;try{localStorage.setItem(BEDN,JSON.stringify(m))}catch(e){}return n%2?'drilltech':'drill'};
const bedSrc=(D,g)=>g==='drill'||g==='drilltech'?'../drill/'+(BEDQ==='new'&&D.files.fun||D.files[g==='drill'?'basshouse':'techhouse']||D.files.basshouse).replace(/\.mp3$/,''):'../bed_s5/'+BED[g].f;
// 12-22 「뒤에서부터 쌓기」 곡(사용자 「맨 뒤 말뭉치 연습하고 바로 그 앞 말뭉치랑 합쳐서 … 조금씩 합쳐서 완전한 문장」): 2권 2장 기본(?bc=0 예전 연습 곡 · ?ui=a|old 도 예전 곡)
//  12-22 밤(사용자 「이 게임 형태를 탭핑하면서 연습하는 단계에 모두 적용」): bc_all 에 열쇠가 있는 모든 장 기본 · ?bed=old 대화 곡 · 3장 ?bed=s5b|s5btech 앞 판은 그대로 이김
//  박 자료 = lab/drill/bc_all.json keys['<열쇠>_bc'](작곡 담당 make_bc.py) · 칸 = 듣기(L · 원어민 소리 · 보라) ↔ 말하기(S · 같은 길이 반주만 · 연두) · 칸마다 그 단계에 소리 나는 덩어리만(ck) · 탭 = L 은 hd · S 는 c
//  곡은 자르지 않고 그대로 한 번에(마디 = 칸 · p = 곡 시각) → 이어 붙인 소리를 따로 만들지 않음(direct · 메모리)
const BCQ=Q.get('bc');let BCP=null;
/* 12-24 다른 무대의 쌓기 곡: LIVE.bcKeys = () => 프라미스({'<열쇠>_bc': 자료}) 가 있으면 그것만 읽고, 그 열쇠는 drillKeys 가 있어도 켬 */
let BCX={};const bcAll=()=>BCP||(BCP=LIVE.bcKeys?LIVE.bcKeys().then(m=>BCX=m||{}).catch(()=>{BCP=null;return {}}):Promise.all(['../drill/bc_all.json','../drill/ps_bc.json','../drill/ad_bc.json','../drill/biz_bc.json'].map((u,i)=>fetch(u,{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>j.keys||{}).catch(()=>{if(!i)BCP=null;return {}}))).then(a=>Object.assign({},...a)));   /* 12-22 특별 권 · 시편 = 소리 담당 ps_bc.json(같은 꼴 · 열쇠 ps-0N-0M_bc · 반주 하나 hymn) 을 덧붙임 */
const bcOff=key=>!/^(ps|adu?|biz)-/.test(key)&&(BCQ==='0'||LIVE.drillKeys&&!BCX[key+'_bc']||BEDQ==='old'||(BEDQ==='s5b'||BEDQ==='s5btech')&&BEDK[key]||['a','old'].includes(Q.get('ui')));   /* 시편(ps-)은 쌓기 곡뿐(옛 대화 곡 · 연습 곡 없음) → 늘 켬 */
const bcOk=D=>D&&D.mode==='backchain'&&Array.isArray(D.cells)&&D.cells.length&&D.files&&D.files.basshouse?D:null;
const bcKey=async key=>LIVE.bcKeys&&!await bcAll()||bcOff(key)?null:bcOk((await bcAll())[key+'_bc']);
// 12-22 ⑦ · ① core 가 바로 읽는 값(홈 · 지도 · 고르기 시간 · 간지 글): LIVE.boot 가 bcLoad 를 기다림
let BCM=null;LIVE.bcLoad=()=>LIVE.drillKeys&&!LIVE.bcKeys?null:bcAll().then(m=>{BCM=m});
const bcSync=k=>!BCM||bcOff(k)?null:bcOk(BCM[k+'_bc']);
/* 12-22 시편 검수 🟡4(하루 길이): 시편 긴 곡(150초 넘음)은 리듬 단계에서 「B 쌓기 → 주고받기 1」만 — 인도자 줄 쌓기(A)와 줄 바꿔 주고받기(2)는 건너뜀(역할 대화가 맡음).
   곡 파일은 그대로(길이 · 속도 · 높이 그대로) · 앞 한 마디(반주만인 칸)부터 걸고 주고받기 1 끝 + 한 마디에서 0.8초에 걸쳐 줄이며 멈춤 · 칸 경계 · ?bcfull=1 이면 통째 */
const bcCut=D=>{if(!/^ps-/.test(D.pair||'')||!(D.dur>=150)||D.tn||Q.get('bcfull')==='1')return null;   /* 12-24 새 리듬 게임 곡(tn · 166초 안)은 통째 */
 const i0=D.cells.findIndex(c=>/B 쌓기/.test(c.part)),i1=D.cells.map(c=>/주고받기 1/.test(c.part)).lastIndexOf(true);if(i0<1||i1<i0)return null;
 const a=D.cells[i0],z=D.cells[i1],ze=z.t0+z.bars*D.bar_s;return {i0,i1,off:Math.max(0,a.t0-D.bar_s),ze,end:Math.min(D.dur,ze+D.bar_s)}};
LIVE.bcTn=k=>{const D=bcSync(k);return D&&D.tn};   /* 박 판 자료(g_train.js) */
LIVE.rallySec=k=>{const D=bcSync(k);if(!D)return 0;const K=bcCut(D);return Math.round(((K?K.end-K.off:D.dur)+10)/10)*10};   /* 곡 길이 + 따라 쳐 보기 · 넘김 약 10초 */
LIVE.rallyRun=k=>!!bcSync(k)&&!['d','flow'].includes(Q.get('ui'));
function bcPlan(D,g,key='duo-'+D.pair){const BT=!!(LIVE.train&&LIVE.train.beat&&LIVE.train.beat(key)&&Q.get('ui')!=='old'),_=BT&&LIVE.train.use(key),B=D.beat_s,BAR=8*B,bars=[];let taps=0,reps=0,mic=0;const ns=Math.max(...D.cells.map(c=>c.stage)),K=bcCut(D),O=K?K.off:0;
 const full=w=>{const c=D.cells.filter(x=>x.who===(D.text.A?w:'B')).sort((a,b)=>b.stage-a.stage)[0];return {speaker:w==='A'?'partner':'me',chunk_slots:c.hd,len:c.vend_ms/1000,cells:c.hd}};
 bars.push({kind:'listen',who:'in',blk:0,src:O,p:0,vend:0,len:(K?D.cells[K.i0].t0:D.cells[0].t0)-O});
 D.cells.forEach((c,i)=>{if(K&&(i<K.i0||i>K.i1))return;const L=c.kind==='L',hs=c.ck.map(k=>k[1]);
  if(c.kind==='R'){bars.push({kind:'listen',who:'rest',rest:true,swap:c.rest!=='breath'&&c.rest!=='pause',pause:c.rest==='pause',blk:0,src:c.t0,p:c.t0-O,len:c.bars*D.bar_s,vend:0,cell:i});return}   /* swap = 역할 바꿈 1마디 · breath = 긴 말하기 칸 뒤 반 마디(띠는 다음 칸 글) */   /* 12-22 ⑨ 쉼 칸(음악만 · 역할 바꿈) */
  const sx=L?D.cells.find(x=>x.kind==='S'&&x.who===c.who&&x.stage===c.stage):c,
   sl=sx&&Array.isArray(sx.c16)?[...new Set(sx.c.concat(sx.c16))].sort((a,b)=>a-b)
    :[...new Set(c.hd.map((h,j)=>{const e=c.heads&&c.heads[j]?c.heads[j].err_ms:0;return Math.abs(e)<=40?h:Math.round((h+e/1000/D.eighth_s)*2)/2}))].sort((a,b)=>a-b);   /* 12-22 ⑤ 탭 자리 = c ∪ c16(bc3 · 덩어리 수 = 치는 자리 수 · 박에서 40ms 넘게 떨어진 머리는 가장 가까운 16분 박에서 판정) · 듣기 칸은 같은 단계 말하기 칸 값 · c16 없는 옛 자료는 머리에서 직접 */
  const nb=BT?LIVE.train.beats(key,c):[];if(BT){sl.length=0;sl.push(...nb)}   /* 박 판: 사용자가 손으로 친 박을 본보기로 짠 자리(g_train.js PAT) — 원어민이 말하는 동안 매 박 · 내 차례는 말하기만 */
  const notes=sl.map(pos=>{let ci=0;hs.forEach((h,j)=>{if(pos>=h-1e-6)ci=j});return {pos,rel:pos*B/2,ci,err:0}});
  bars.push({kind:'hit',who:L?'pa':'me',bc:true,auto:BT&&L&&!nb.length&&LIVE.train.hiOf(c)==null,say:BT&&!L,lis0:L,blk:0,src:c.t0,p:c.t0-O,len:c.bars*D.bar_s,vend:c.vend_ms/1000,cell:i,stage:c.stage,nst:ns,part:c.part,spk:c.who,more:0,notes,
   bcU:{ck:c.ck.map(k=>[k[0],k[1]]),tap:notes.map(n=>[n.pos,n.ci,0])},bcK:c.ko,nw:L&&/쌓기/.test(c.part)&&c.rep===1&&c.stage>1,ask:!L&&(c.role?c.role==='ask':/주고/.test(c.part)&&c.who==='A'),ans:!L&&(c.role?c.role==='answer':/주고/.test(c.part)&&c.who==='B'),mic:!L&&!mic++});
  if(L)reps++;taps+=notes.length});
 bars.forEach((b,i)=>{if(b.rest){const n=bars.slice(i+1).find(x=>x.who==='pa'||x.who==='me');b.nxw=n?n.who:'me';b.nxb=n||null}});
 if(K)bars.push({kind:'listen',who:'end',src:K.ze,p:K.ze-O,vend:0,len:K.end-K.ze});
 else bars.push({kind:'listen',who:'end',src:D.outro_t,p:D.outro_t,vend:0,len:D.dur-D.outro_t});
 return Object.assign(close(B,BAR,bars,full('B'),full('A'),taps,reps),{bed:g,ns:16,drill:true,bc:true,direct:true},K?{off:O,endT:K.end}:{})}
// 판 짜임: 들어가기(듣기 · 박만) → 14칸(AAA: 상대 말 듣기 · 같이 톡 둘 | BBB: 내 대답 듣기 · 내 차례 둘 | AABB: 넷 다 치기 | ABAB: A 듣기(숨 돌림) · B 내 차례 · 마지막 B 글 숨김) → 마무리. p = 곡 시각(통째)
//  pv(3장 시범 · 12-19 검수): {pil} = 끝마디를 한 마디로 줄이고 소리를 0.6초에 걸쳐 줄임(「연습 끝 · n번」 한 줄 뒤 바로 다음 안내)
//   (12-19 사용자 「묻는말 대답말 모두 탭핑하게」: 첫날 상대 말 듣기만{lis}은 없앰 — 날과 상관없이 상대 말 · 내 대답 치는 칸 모두 침)
function drillPlan(D,g,pv){pv=pv||{};const B=60/D.bpm,M=4*B,BAR=8*B,bars=[];let taps=0,reps=0;
 const side=(sp,w)=>{const x=D[w];return {speaker:sp,chunk_slots:x.hd,len:x.len/1000,cells:fillC(x,D.cells.find(c=>c.who===w).hits)}},pa=side('partner','A'),me=side('me','B');
 const nt=x=>x.cells.map(c=>({pos:c,rel:c*B/2,ci:x.chunk_slots.length>1&&c>=x.chunk_slots[1]?1:0,err:0}));
 bars.push({kind:'listen',who:'in',blk:0,src:0,p:0,vend:0,len:D.cells[0].t0});
 D.cells.forEach((c,i)=>{const who=c.who==='A'?'pa':'me',x=who==='pa'?pa:me,hit=DKIND[i]==='H';
  bars.push(Object.assign({kind:hit?'hit':'listen',who,blk:DBLK[i],src:c.t0,p:c.t0,vend:x.len,cell:i},hit?{more:0,notes:nt(x),hide:i===13}:{}));reps++;if(hit)taps+=x.cells.length});
 // 예고 줄: 묶음이 바뀔 때와 듣기 → 치기로 바뀔 때만(한 칸 앞)
 bars.forEach((b,i)=>{const n=bars[i+1];b.cue=b.who!=='in'&&n&&(n.blk!==b.blk||b.kind==='listen'&&n.kind==='hit')?'다음 마디 · '+(n.kind==='hit'?(n.who==='pa'?'상대 말 같이':'내 차례'):(n.who==='pa'?'상대 말 듣기':'내 대답 듣기')):''});
 bars.push({kind:'listen',who:'end',src:D.outro_t,p:D.outro_t,vend:0,len:pv.pil?Math.min(M,D.dur-D.outro_t):D.dur-D.outro_t});
 return Object.assign(close(B,BAR,bars,me,pa,taps,reps),{bed:g,ns:16,drill:true},pv.pil?{fade:.6}:{})}
// 판 짜임은 기존 연습 판과 같음(묶음 넷 · 14칸 + 끝) · 듣는 칸 = 첫 바퀴 · 치는 칸 = 둘째 바퀴(더 두꺼운 반주)
function bedPlan(key,g){const t=BED[g],K=BEDK[key],B=60/t.bpm,M=4*B,BAR=8*B,bars=[];let taps=0,reps=0;
 const pa={speaker:'partner',chunk_slots:[0,K.hd[0]],len:K.len[0]/1000,cells:K.pa},me={speaker:'me',chunk_slots:[0,K.hd[1]],len:K.len[1]/1000,cells:K.me};
 const add=(kind,who,blk,o)=>{const x=who==='pa'?pa:me;bars.push(Object.assign({kind,who,blk,src:(K.bar+(who==='me'?2:0)+(kind==='hit'?16:0))*M,p:bars.length*BAR,vend:x.len},o));reps++};
 const nt=x=>x.cells.map(c=>({pos:c,rel:c*B/2,ci:c>=x.chunk_slots[1]?1:0,err:0}));
 for(let blk=0;blk<4;blk++){const last=blk===3;add('listen','pa',blk);taps+=pa.cells.length;add('hit','pa',blk,{more:0,notes:nt(pa),hide:last});if(blk<2)add('listen','me',blk);taps+=me.cells.length;add('hit','me',blk,{more:0,notes:nt(me),hide:last})}
 bars.forEach((b,i)=>{const n=bars[i+1];b.cue=n&&n.kind==='hit'&&(b.kind==='listen'||n.who!==b.who)?'다음 마디 · '+(n.who==='pa'?'상대 말 같이':'내 차례'):''});
 bars.push({kind:'listen',who:'end',src:34*M,p:bars.length*BAR,vend:0,len:t.dur-34*M});
 return Object.assign(close(B,BAR,bars,me,pa,taps,reps),{bed:g,ns:16})}
// 고른 마디를 이어 붙인 소리(속도 · 높이 그대로 · 마디 통째). 목소리 첫 자음이 박보다 앞에 놓인 곡이 있어 마디마다 PRE 만큼 앞에서 자르고, 이음매는 10ms 씩 줄였다 키움.
function assemble(ctx,buf,P){if(P.direct)return buf;   /* 12-22 bc: 곡 그대로(복사본 안 만듦) — 재생은 playFrom 이 PRE 만큼 옮겨 걺 */
 const sr=buf.sampleRate,ix=t=>Math.round(t*sr),n=ix(PRE+P.sec),out=ctx.createBuffer(buf.numberOfChannels,n,sr),f=ix(.01);
 for(let c=0;c<buf.numberOfChannels;c++){const s=buf.getChannelData(c),d=out.getChannelData(c);
  P.bars.forEach((b,i)=>{const o=ix(b.p),a=ix(b.src-PRE),len=Math.min(ix(b.len||P.BAR),n-o,s.length-a);if(len<=0)return;
   d.set(s.subarray(Math.max(0,a),a+len),o+Math.max(0,-a));
   const cut=!i||Math.abs(P.bars[i-1].src+(P.bars[i-1].len||P.BAR)-b.src)>.001;
   if(cut){for(let k=0;k<f&&k<len;k++)d[o+k]*=k/f;if(i)for(let k=1;k<=f;k++)d[o-k]*=(k-1)/f}})
  const fo=ix(P.fade||.05);for(let k=1;k<=fo&&k<=n;k++)d[n-k]*=(k-1)/fo}
 return out}
const slice=(ctx,buf,t,len)=>{const sr=buf.sampleRate,a=Math.max(0,Math.round(t*sr)),o=ctx.createBuffer(1,Math.round(len*sr),sr);o.getChannelData(0).set(buf.getChannelData(0).subarray(a,a+o.length));return o};
// 원문에서 덩어리 뒤 쉼표 · 마침표를 찾아 붙임(덩어리 글에는 없음)
function punct(full,chunks){let pos=0;return chunks.map(c=>{const i=String(full||'').indexOf(c.jp,pos);if(i<0)return '';pos=i+c.jp.length;const m=/^[、。，,！？!?]+/.exec(full.slice(pos));if(m)pos+=m[0].length;return m?m[0]:''})}
// 시험 · 표 뽑기용: 그 문장의 마디 짜임
const planOf=(key,g,D,pv)=>D&&D.mode==='backchain'?bcPlan(D,g,key):g==='drill'||g==='drilltech'?drillPlan(D,g,pv):bedPlan(key,g);
// 12-21 시안 A 화면 자료(lab/live/rally_ui.json · 화면 덩어리 ✂ + 치는 칸 → 덩어리 · 글자). 한 번 읽어 둠(못 읽으면 {} · 다음 판에 다시)
let UIP=null;
const uiAll=()=>UIP||(UIP=fetch('rally_ui.json?v=2').then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>j.keys||{}).catch(()=>{UIP=null;return {}}));
//  쓰는 조건: 연습 곡 판 · 두 쪽 모두 덩어리 글을 이으면 곡 글(D.text)과 같고 · 치는 칸이 이 판의 치는 칸(cells)과 같고 · 글자 번호가 덩어리 안에 있음 → 아니면 null(옛 화면)
const uiOk=(u,P,D)=>u&&D&&D.text&&['A','B'].every(w=>{const x=u[w],c=(w==='A'?P.pa:P.me).cells;return x&&x.ck&&x.tap&&x.ck.map(k=>k[0]).join('')===D.text[w]&&x.tap.length===c.length&&x.tap.every((t,i)=>t[0]===c[i]&&x.ck[t[1]]&&t[2]<[...x.ck[t[1]][0]].length)})?u:null;
LIVE.rallyPlan=async key=>{const bc=await bcKey(key);if(bc)return bcPlan(bc,'drill',key);const g=await bedOf(key);return g?planOf(key,g==='turn'?'drill':g,(await drillAll())[key]):plan((await dat())[key])};

LIVE.reg('rally',{async run(stage,o){
 const rk=Q.get('rk');                                                   // 시험용: ?only=rally&rk=<문장 열쇠> · &tut=0|1
 if(rk&&LIVE.sent(rk))o=Object.assign({},o,{key:rk,item:LIVE.item(rk),sent:LIVE.sent(rk)});
 const s=o.sent,nc=s.me.chunks.length;
 // 시범(o.pilot · core PILOT · 12-19 모든 장 기본): 띠 글 · 끝 한 줄 · 짧은 끝마디. 상대 말 · 내 대답 치는 칸은 날과 상관없이 모두 침(12-19 사용자 「묻는말 대답말 모두 탭핑」)
 const pil=!!(o.pilot&&(o.pilot.words||o.pilot.calm||o.pilot.intro3));
 // 화면(UX_SPEC §1-4 · 목업 M_listen · M_tap): 말 판(지금 듣고 치는 문장 하나만 크게 + 물결 띠) → 상태 띠 → 손 자리(박 줄)
 // 12-21 사용자 「해당 문장만 딱 맞게 보여줘」: 상대 말 · 내 말 두 덩이를 만들어 두고 지금 칸의 것 하나만 보임(이름표 보라 = 상대 · 연두 = 나) · 덩어리별 일본어 + 뜻
 //  발음은 박 줄 아래 한 곳에만(덩어리 자리 · 재생 막대와 같은 줄이라 칠 때 눈이 거기 있음) · 말풍선 · 내 대답 문장 뜻 줄 · 흐린 다른 문장은 뺌
 // 뜻 글은 뼈대 한 곳에서(소개 · 보기 · 결과와 같은 글): 문장 뜻 = LIVE.ko · 덩어리 줄의 뜻 = LIVE.koChunks(덩어리 뜻을 이어 붙여 문장 뜻을 만들지 않음 · 한 덩어리 문장은 문장 뜻)
 const bareJ=t=>String(t||'').replace(/[、。？?！!\s]/g,'');
 const koPa=LIVE.ko?LIVE.ko(o.key,'pa'):s.pa.ko,koMe=LIVE.ko?LIVE.ko(o.key,'me'):s.me.ko;
 const MT=(LIVE.tag&&LIVE.tag(o.key,'me'))||'내 대답';
 const XR=(LIVE.extra?(await LIVE.extra().catch(()=>({})))[o.key]:null)||{};   /* 12-22 쌓기 곡 주고받기 칸 이름표(덧자료 bcAsk · bcAns · 없으면 「나 · 물어요」 · 「나 · 대답해요」 · 시편 = 앞 줄 · 뒷 줄) */   /* 12-20 역할 놀이 검수 🟡2: 내 쪽 이름표 = 역할 칸(대답해요 → 내 대답 · 물어봐요 → 내가 묻는 말 · 그 밖 → 내 말) */
 const blk1=w=>{const x=s[w],n=x.chunks.length,pu=punct(x.jp,x.chunks),kc=LIVE.koChunks?LIVE.koChunks(o.key,w):x.chunks.map(c=>c.ko),ks=w==='pa'?koPa:koMe;
  return '<div class="ryS" data-w="'+w+'" hidden><i class="ryTg '+w+'">'+esc(w==='me'?MT:LIVE.roleName?LIVE.roleName(o.key):s.role&&s.role!=='상대'?s.role:'상대')+'</i><div class="ryRows">'
   +x.chunks.map((c,i)=>'<div class="ryCk"><div class="j jp" lang="ja">'+esc(c.jp+pu[i])+'</div><div class="kr"><span class="k">'+esc(n>1?kc[i]:ks)+'</span></div></div>').join('')+'</div></div>'};
 const root=document.createElement('div');root.className='ry';
 root.innerHTML='<div class="rySay">'+blk1('pa')+blk1('me')
  +'<div class="ryWave"></div></div>'
  +(stage.state?'<div class="ryGap"><b class="ryEnd"></b></div>':'<div class="ryBand v"><i class="ic"></i><b></b><small></small></div>')
  +'<div class="ryHand"><div class="ryTop"><span class="ryBlk"><i></i><i></i><i></i><i></i><em></em></span><span class="ryCombo"></span></div>'
  +'<div class="ryMid"><div class="ryCue"></div><div class="ryLane"></div><div class="ryAsk" hidden><p></p><button class="btnMain ryAgain">한 번 더 쳐 보기</button><button class="btnSub rySkip">넘어가기</button></div></div><div class="ryGuide"></div></div><div class="ryFlash"></div>';
 const $=c=>root.querySelector(c),say=$('.rySay'),band=$('.ryBand'),lane=$('.ryLane'),guide=$('.ryGuide'),flash=$('.ryFlash'),cue=$('.ryCue'),blkEl=$('.ryBlk'),comboEl=$('.ryCombo'),ask=$('.ryAsk'),endEl=$('.ryEnd')||{};
 // 「이어폰 박 맞추기」 글은 치는 자리(화면 어디든 톡) 안에 두지 않는다 — 맨 위 표시줄의 뼈대 것 하나뿐이고, 고리 · 곡이 도는 동안은 숨김(치다가 눌려 판을 떠나지 않게). 「한 번 더?」를 물을 때만 보임
 const feelTop=on=>{if(stage.feelLink)stage.feelLink(on)};feelTop(false);
 $('.ryWave').append(stage.wave.el);stage.win.append(root);stage.dots(0,-1);stage.line('');   // 박 표시 · 뜻 글은 창 안 한 곳씩만
 // 상태는 상태 띠 하나에만(뼈대의 stage.state 가 있으면 그것 · 없으면 같은 꼴의 내 띠)
 let stK='',stT='',stS='',A=null;   /* A = 시안 A 화면(있을 때만 · 아래 makeA) */
 const setState=(k,t,sub)=>{stK=k;stT=t;stS=sub||'';paint(stS)};
 const paint=sub=>{if(stage.state)stage.state(stK,stT,sub);else{band.className='ryBand '+(stK==='tap'?'m':'v');band.children[1].textContent=stT;band.children[2].textContent=sub}};
 setState('listen','듣기','소리를 불러와요');
 // 말 판 높이(var(--say)) 안에 다 들어오게 한 단씩 내림: 틈 → 글 한 단 작게(배울 글은 자르지 않음) · 덩어리 일본어가 두 줄로 접히면 먼저 한 단 작게(「…ありますか」의 「か」만 넘어가던 것)
 const wrap=()=>rows.some(r=>{const j=r.firstChild;return j.offsetHeight>parseFloat(getComputedStyle(j).lineHeight)*1.5});
 const fit=()=>{root.classList.remove('f2','f4');if(wrap())root.classList.add('f2');for(const c of ['f4','f2']){if(say.scrollHeight<=say.clientHeight+1)break;root.classList.add(c)}};
 // 보이는 문장 갈아 끼우기(w = 'pa' | 'me') · rows = 지금 문장의 덩어리 줄 · n2/n3 = 덩어리 수(셋이면 한 단 작게)
 let curW='',rows=[];
 const use=w=>{if(w===curW)return;curW=w;let el=null;for(const x of root.querySelectorAll('.ryS')){x.hidden=x.dataset.w!==w;if(!x.hidden)el=x}
  rows=[...el.querySelectorAll('.ryCk')];root.classList.remove('n1','n2','n3');root.classList.add('n'+rows.length);fit()};
 use('pa');if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{if(root.isConnected)fit()});

 // ── 시계 = 소리 시계(ctx.currentTime) 하나. 다만 실기기에서 소리 장치가 잠들었거나(suspended) 이어폰이 바뀌면 이 시계가 안 흐른다
 //    → 0.5초 넘게 안 흐르면 그동안은 화면 시계(performance.now)로 이어 감(sh = 그렇게 이어 간 만큼 · 내 시각 = ctx 시각 + sh). 다시 흐르면 소리를 지금 자리에 맞춰 다시 건다.
 //    멈춤(held · 「그만할까요?」가 떠 있는 동안)에는 내 시계가 선다. 박 점 · 고리 · 판정 · 기다림은 모두 cnow()/hnow() 만 읽는다.
 const TMG=!!(LIVE.train&&LIVE.train.beat(o.key)&&Q.get('ui')!=='old');LIVE.lat.game(TMG);
 const ctx=stage.audio.ctx;let sh=0,wP=performance.now()/1000,wC=ctx.currentTime,stuck=0,still=0,good=0,dead=false,held=false,cH=0,phase='load';
 function watch(){const p=performance.now()/1000,c=ctx.currentTime,dp=p-wP,dc=c-wC;wP=p;wC=c;
  if(held){sh=cH-c;still=0;return}
  if(dp<=0)return;
  if(dc<dp*.5){good=0;stuck+=dp;if(!document.hidden&&(still+=Math.min(dp,.25))>5){still=0;stage.stuck();return}   /* 5초 내내 소리가 없으면 화면만 이어 가지 않고 「다시 하기」 */
   if(stuck>=.5){dead=true;sh+=Math.max(0,Math.min(dp,.1)-dc)}}   /* 화면이 얼었던 긴 빈틈(탭을 떠났다 옴)은 0.1초만 셈 */
  else{stuck=still=0;if(dead&&(good+=dp)>=.3){dead=false;resync()}}}                          /* 0.3초 이어서 잘 흐를 때 「다시 흐른다」로 봄(오락가락할 때 소리를 자꾸 다시 걸지 않게) */
 const cnow=()=>{watch();return ctx.currentTime+sh};                       // 소리가 나가는 시각(내 시각)
 const hnow=()=>{watch();return stage.now()+sh};                           // 귀에 들리는 지금(출력 지연 · 내 탭 쏠림을 뺀 것)
 const atT=async f=>{for(;;){const d=f()-cnow();if(d<=0&&!held)return !stage.aborted;if(!await stage.wait(Math.max(.005,Math.min(.25,held?.1:d))))return false}};
 const wake=()=>{if(!root.isConnected)return document.removeEventListener('pointerup',wake,true);if(!held&&ctx.state!=='running')ctx.resume().catch(()=>{})};
 document.addEventListener('pointerup',wake,true);                         /* 손을 뗄 때(브라우저가 「사용자 동작」으로 치는 때) 잠든 소리 장치를 깨움 */
 // 12-19 검수 Y2: 그 문장 첫날(LIVE.firstDay)만 곡 앞에 한 장 — 그림 셋(① 듣고 → ② 소리 내어 따라 말하며 → ③ 막대가 점에 닿을 때 톡) · 「시작」을 눌러야 넘어감(저절로 안 넘어감) · 12-19 재검수 N4 · N5: 보일지는 core 가 정함(o.how · 학습자가 처음 두 번 · ?how=0 끔 · ?how=1 늘) — 이때 core 는 간지 · 시작 신호를 건너뜀(이 「시작」 하나)
 {if(o.how){setState(null,'','');
  const hw=document.createElement('div'),bcRun=!!(await bcKey(o.key))&&!['d','flow'].includes(Q.get('ui'));hw.className='ryHow';   /* 12-22 ① bc 판(장애물 넘기) = 한 줄 */
  if(bcRun&&LIVE.train&&LIVE.train.on(o.key))await Promise.race([LIVE.train.css(),stage.wait(.6)]);   /* 하는 법 글이 꾸밈보다 먼저 뜨지 않게(12-25 검수) */
  hw.innerHTML=bcRun?'<p class="ryHow1">'+(LIVE.train&&LIVE.train.on(o.key)?LIVE.train.tx(o.key).HOW:LIVE._dbg.first?'아까처럼 박에 맞춰 톡<br>이번엔 장애물을 넘어요':'공이 장애물 앞에 오면 톡')+'</p><button type="button" class="btnMain">시작</button>':'<ol><li><b>1</b><i class="hEar">'+ICO.ear+'</i><span>듣고</span></li><li class="ar"></li><li><b>2</b><i class="hSay">'+ICO.say+'</i><span>소리 내어 따라 말하며</span></li><li class="ar"></li><li><b>3</b><i class="hBar"><u></u><s></s></i><span>막대가 점에 닿을 때 톡</span></li></ol><button type="button" class="btnMain">시작</button>';
  root.append(hw);const go=hw.lastChild;try{go.focus({preventScroll:true})}catch(x){}
  const ok=await Promise.race([new Promise(r=>{go.onclick=()=>r(true)}),stage.wait(1e6).then(()=>false)]);hw.remove();
  if(!ok||stage.aborted)return;setState('listen','듣기','소리를 불러와요')}}
 // 소리를 받는 동안의 탭도 바로 보이게(본 탭 받기는 곡 자료가 온 뒤에 걸림)
 const playEl=document.getElementById('play')||stage.win,early=()=>{flash.animate([{opacity:.6},{opacity:0}],{duration:160,easing:'ease-out'});paint('곧 시작해요')};
 playEl.addEventListener('pointerdown',early);
 let resync=()=>{},e,song,gNow='',D=null;try{if(ctx.state!=='running')await Promise.race([ctx.resume().catch(()=>{}),stage.wait(.5)]);const bcD=await bcKey(o.key);gNow=bcD?(BEDQ==='bass'||BEDQ==='s5b'||BEDQ==='new'?'drill':BEDQ==='tech'||BEDQ==='s5btech'?'drilltech':bcD.files.techhouse?'turn':'drill'):await bedOf(o.key);   /* bc 장르 = ?bed 규칙(없으면 판마다 번갈아) */if(gNow){uiAll();D=bcD||(await drillAll())[o.key];if(gNow==='turn')gNow=bedTurn(o.key);song=await stage.audio.load(bedSrc(D,gNow))}else{e=(await dat())[o.key];if(!e)throw new Error('곡 자료 없음: '+o.key);song=await stage.audio.load('../../'+e.src.replace(/\.mp3$/,''))}}catch(err){playEl.removeEventListener('pointerdown',early);if(stage.aborted)return;throw err}
 playEl.removeEventListener('pointerdown',early);paint(stS);
 if(stage.aborted)return;
 // 출력 지연을 여기서 한 번 다시 읽어 둠: 소리 장치를 막 만든 직후(홈 · 박 맞추기에서 돌아와 바로 들어온 판)에는 0 으로 읽혀서, 그대로 두면 모든 탭이 그만큼 「늦은 탭」이 되어 창 밖으로 나간다
 if(ctx.currentTime<.6&&!await atT(()=>.6))return;
 if(LAT.fix)LAT.fix();
 const P=gNow?planOf(o.key,gNow,D,{pil}):plan(e),B=P.B,BAR=P.BAR,NS=P.ns||8;let mix=assemble(ctx,song,P);root.classList.toggle('ns16',NS>8);   /* 16칸 박 줄은 큰 점을 조금 작게(이웃 1.5칸 = 약 31px) */
 // 12-19 검수 Y1: 예고 줄은 누구 말을 어떻게 하는지 한눈에 — 「다음 · 상대 말을 따라 말하며 톡」/「다음 · 내 대답 말하며 톡」 · 들어가기 마디에도 「다음 · 상대 말 듣기」 · 곡의 첫 상대 말 치는 마디 바로 앞은 크게(big)
 {const fh=P.bars.findIndex(b=>b.kind==='hit'&&b.who==='pa');P.bars.forEach((b,i)=>{const n=P.bars[i+1];if(!n||!(b.cue||b.who==='in'&&n.who!=='end'))return;
  b.cue='다음 · '+(n.kind==='hit'?(n.who==='pa'?'상대 말 따라 · 톡':MT+' · 톡'):(n.who==='pa'?'상대 말 듣기':MT+' 듣기'))+(n.more?' · 이번엔 '+(n.more===1?'하나':n.more+'개')+' 더':'');b.big=i+1===fh})}
 const UIK=gNow&&P.drill&&Q.get('ui')!=='old'?(P.bc?(await uiAll())[o.key]||{A:{ck:[],tap:[]},B:{ck:[],tap:[]}}:uiOk((await uiAll())[o.key],P,D)):null;if(stage.aborted)return;   /* 12-21 시안 A · D안 자료가 맞는 곡만(?ui=old 옛 화면 · 고르기는 아래 UIM) */
 const vw={};for(const w of ['pa','me']){const b=P.bars.find(x=>x.who===w&&x.kind==='listen')||P.bars.find(x=>x.who===w);vw[w]=slice(ctx,song,b.src-PRE,BAR)}   // 물결 그림용(목소리가 가장 또렷한 듣는 마디)
 const paSl=P.pa.chunk_slots.length===s.pa.chunks.length?P.pa.chunk_slots:null,meSl=P.me.chunk_slots.length===nc?P.me.chunk_slots:null;
 const segs=[],notes=[],live=[];                                         // segs = 화면 칸(절대 시각 a) · notes = 채점하는 음 · live = 따라 쳐 보기 음까지
 const R=LIVE._rally={B,BAR,PRE,plan:P,pil,get mix(){return mix},beds:[gNow],segs,notes,live,T0:0,tutBars:0,stage,cnow,hnow,get sh(){return sh},get dead(){return dead},get phase(){return phase}};  /* 시험에서 박 시각을 읽는 곳 */

 // ── 12-21 시안 A(사용자가 고름 · 가장 단순 · SPEC live/rally_ui): 이름표 한 줄 + 지금 소리 나는 문장 하나(34px · 줄은 ✂ 덩어리 경계에서만) + 치는 글자 바로 밑 점 + 박마다 튀는 흰 공 하나 + 뜻 한 줄.
 //  색은 말하는 사람 고정(상대 = 보라 · 나 = 연두 — 카드 둘레 · 이름표) · 할 일은 점 색(보라 빈 고리 = 듣기 · 연두 고리 = 치기 · 다음 칸이 치기면 마지막 두 박에 연두로).
 //  공 = 4분 박마다 점 줄에 닿음(가장 낮은 자리 = 박 시각 · 그림 시계 clock() = 귀에 들리는 소리 시계) · 칠 박엔 그 글자 밑 점 · 사이 박엔 두 점 사이 같은 간격 자리.
 //  판정 · 시각 · 점수는 옛 화면과 같은 코드(n.el 만 이 점으로). 띠 · 박 줄 · 파형 · 1/4 · 연속 수 · 예고 글은 안 보임(「한 번 더?」 물을 때만 띠).
 function makeA(U){
  const small=innerHeight<760,box=document.createElement('div');box.className='raBox';root.classList.add('A');
  const PN=(LIVE.roleName?LIVE.roleName(o.key):s.role&&s.role!=='상대'?s.role:'상대')+' 말';
  const sent=document.createElement('div');sent.className='raSent';
  const mk=(w,x)=>{const el=document.createElement('div');el.className='raSide '+w;
   el.innerHTML='<div class="raLines">'+x.ck.map(c=>'<div class="raCk"><div class="raJ" lang="ja">'+[...c[0]].map(g=>'<span class="raG">'+esc(g)+'</span>').join('')+'</div><div class="raDots"></div></div>').join('')+'</div><p class="raKo">'+esc(w==='pa'?koPa:koMe)+'</p>';
   const cks=[...el.querySelectorAll('.raCk')],gl=cks.map(c=>[...c.querySelectorAll('.raG')]);
   const dots=x.tap.map(()=>{const d=document.createElement('i');d.className='raD';el.append(d);return d});
   sent.append(el);return {w,el,ck:x.ck,tap:x.tap,cks,gl,dots,P:[],len:(w==='pa'?P.pa:P.me).len}};
  const sides={pa:mk('pa',U.A),me:mk('me',U.B)};
  const lbl=document.createElement('div'),ball=document.createElement('i'),end=document.createElement('b');lbl.className='raLbl';ball.className='raBall';end.className='raEnd';
  sent.append(ball);box.append(lbl,sent,end);root.append(box);
  // 자리: 이름표 = 창 높이 17%(작은 폰 13%) · 문장 = 그 아래 38px. 덩어리가 폭을 넘으면 글을 2px 씩 줄임(최소 24) → 점 자리(글자 가운데 x · 점 줄 가운데 y)를 잼
  function fit(){const h=root.clientHeight,ly=Math.round(h*(small?.13:.17));box.style.setProperty('--raLy',ly+'px');box.style.setProperty('--raSy',(ly+38)+'px');
   let f=small?32:34;const over=()=>Object.values(sides).some(x=>x.cks.some(c=>c.offsetWidth>x.el.clientWidth+.5)||x.el.getBoundingClientRect().bottom>root.getBoundingClientRect().bottom-8);
   for(;;){box.style.setProperty('--raJ',f+'px');if(f<=24||!over())break;f-=2}
   for(const x of Object.values(sides)){const r=x.el.getBoundingClientRect();x.P=x.tap.map(([slot,c,g])=>{const e=x.gl[c][g].getBoundingClientRect(),d=x.cks[c].lastChild.getBoundingClientRect();return {slot,x:e.left+e.width/2-r.left,y:d.top+d.height/2-r.top}});
    x.P.forEach((p,i)=>{x.dots[i].style.left=p.x+'px';x.dots[i].style.top=p.y+'px'})}}
  fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{if(root.isConnected)fit()});
  const onRs=()=>{if(!root.isConnected)return removeEventListener('resize',onRs);fit()};addEventListener('resize',onRs);
  let side=null,bound=null,lead=null,lk='',hint='',glw=0,ckOn=-2,bk='';
  const sideOf=g=>g.who==='pa'||g.who==='me'?g.who:g.kind==='tut'?g.w:g.who==='in'?'pa':null;
  const swap=w=>{if(side&&side.w===w)return;if(side)side.el.classList.remove('on');side=sides[w];side.el.classList.add('on');ckOn=-2};
  swap('pa');
  // 이 칸의 음을 점에 맬(n.el = 점 · n.gl = 그 글자). 앞 칸 음은 풀어 둠(늦게 닫히는 창이 새 칸 점을 건드리지 않게)
  function bind(g){if(bound&&bound.notes)for(const n of bound.notes){n.el=null;n.gl=null}
   bound=g;const x=sides[sideOf(g)];swap(x.w);
   for(const d of x.dots)d.className='raD';for(const gs of x.gl)for(const e of gs)e.classList.remove('pf');
   for(const n of g.notes||[]){const i=x.tap.findIndex(t=>t[0]===n.pos);n.el=i>=0?x.dots[i]:null;n.gl=i>=0?x.gl[x.tap[i][1]][x.tap[i][2]]:null;
    if(n.el){if(n.k&&n.k!=='miss'){n.el.classList.add('ok',n.k);if(n.k==='perfect'&&n.gl)n.gl.classList.add('pf')}else if(n.sunk)n.el.classList.add('miss')}}
   box.classList.toggle('hide',!!g.hide)}
  const ear='<i class="ic">'+ICO.ear+'</i>';
  const lab=g=>!g?['','',' ']:g.kind==='tut'?['t','따라 쳐 보기 · 공이 점에 떨어질 때 톡',g.w]:g.who==='pa'?(g.kind==='listen'?['pl',ear+PN+' · 들어요','pa']:['ph',PN+' 따라 · 톡','pa'])
   :g.who==='me'?(g.kind==='listen'?['ml',ear+MT+' · 들어요','me']:['mh'+(g.hide?'x':''),MT+' · 톡'+(g.hide?' · 글 없이':''),'me']):['','',' '];
  const land=(g,sl)=>{const p=sides[sideOf(g)].P;if(g.who==='in')return p[0];const k=p.find(q=>q.slot===sl);if(k)return k;
   let a=p[0];for(const q of p)if(q.slot<sl)a=q;const z=p.find(q=>q.slot>sl);if(!z)return {x:a.x+10,y:a.y};const u=(sl-a.slot)/(z.slot-a.slot);return {x:a.x+(z.x-a.x)*u,y:a.y+(z.y-a.y)*u}};
  return {
   frame(now){   // 매 프레임(그림 시계 now) · 돌려주는 값 = 공이 움직였나(따라 쳐 보기 멈춤 살피기)
    let di=0;for(let i=0;i<segs.length;i++)if(now>=segs[i].a-.09)di=i;            /* 화면 칸 = 경계 0.09초 앞에서 바뀜(엇갈려 바뀌는 180ms 의 가운데가 경계) */
    if(lead){const li=segs.indexOf(lead);if(li>di)di=li;else lead=null}            /* 다음 칸 첫 음을 일찍 친 때는 그 칸 */
    const g=segs[di],nx=segs[di+1];if(g.who==='end')return false;
    if(g!==bound)bind(g);const x=side;
    const arm=g.kind==='listen'&&g.who!=='in'&&nx&&nx.kind!=='listen'&&now>=g.a+BAR-2*B;   /* 치기 예고: 다음 칸이 치기면 마지막 두 박 */
    x.el.classList.toggle('H',!!(g.notes&&g.notes.length)||arm&&sideOf(nx)===x.w);
    // 이름표(말하는 사람 색) · 잠깐 안내(hint)가 있으면 그 글
    const L=hint?['h'+hint,hint,'hint']:lab(g.who==='in'?nx:arm?nx:g);
    if(L[0]!==lk){lk=L[0];lbl.className='raLbl '+L[2];lbl.innerHTML=L[0]&&L[0][0]==='h'?esc(L[1]):L[1]}
    // 카드 둘레 = 말하는 사람(상대 보라 · 나 연두) · 들어가기는 없음
    const gw=g.who==='in'?null:sideOf(g)==='pa'?'native':'me';if(gw!==glw){glw=gw;stage.glow(gw)}
    // 소리 나는 덩어리만 밝게(머리 0.1초 앞부터 · 목소리 끝 0.12초 뒤까지) — 칸이 바뀌는 순간 첫 덩어리가 바로 밝음
    let ci=-1;if(g.who!=='in'){x.ck.forEach((c,i)=>{if(now>=g.a+c[1]*B/2-.1)ci=i});if(now>g.a+(g.vend||x.len)+.12)ci=-1}
    if(ci!==ckOn){ckOn=ci;x.cks.forEach((c,i)=>c.classList.toggle('on',i===ci))}
    // 공: 지금 박 q → 다음 박(q+1) 사이 포물선 · f = 박 안 자리(0 = 박 시각 = 가장 낮음)
    let ti=-1;for(let i=0;i<segs.length;i++)if(now>=segs[i].a)ti=i;
    const c=segs[ti];if(!c||c.who==='end'){if(bk!=='x'){bk='x';ball.style.visibility='hidden'}return false}
    const qf=(now-c.a)/B,q=Math.floor(qf+1e-9),f=qf-q,tB=c.a+(q+1)*B,cn=segs[ti+1],P0=land(c,2*q);
    const P1=cn&&tB>=cn.a-.005?(cn.who==='end'?P0:land(cn,Math.round((tB-cn.a)/(B/2)))):land(c,2*q+2);
    const ht=Math.abs(P1.x-P0.x)+Math.abs(P1.y-P0.y)>4?24:10,bx=P0.x+(P1.x-P0.x)*f,by=P0.y+(P1.y-P0.y)*f-ht*4*f*(1-f),sq=f<.06||f>.94;
    const k=bx.toFixed(1)+','+by.toFixed(1)+(sq?'s':'');if(k===bk)return false;bk=k;
    ball.style.visibility='visible';ball.style.transform='translate('+bx.toFixed(2)+'px,'+by.toFixed(2)+'px)'+(sq?' scale(1.25,.75)':'');
    if(R.blog)R.blog.push({now,hn:stage.now()+sh,pt:performance.now()/1000,a:c.a,q,f,h:ht*4*f*(1-f)});   /* 시험: 공 자리 기록(?blog · 봇이 R.blog=[] 로 켬) */
    return true},
   // 판정 손맛: 좋아 = 점이 0 → 꽉 참(80ms) · 딱 = 27 → 18px(120ms) + 위 글자 연두 · 4px 튐(140ms) + 「딱!」(글자 오른쪽 위 · 6px 오르며 350ms) · 천천히 = 회색 글
   feel(n,k,slow){vib(k==='perfect'?18:10);const el=n.el;if(!el)return;el.classList.remove('miss');el.classList.add('ok',k);
    if(k==='perfect'){el.animate([{transform:'scale(1.5)'},{transform:'scale(1)'}],{duration:120,easing:'ease-out'});
     if(n.gl){n.gl.classList.add('pf');n.gl.animate([{transform:'translateY(-4px) scale(1.12)'},{transform:'none'}],{duration:140,easing:'ease-out'})}}
    else el.animate([{transform:'scale(0)'},{transform:'scale(1)'}],{duration:80,easing:'ease-out'});
    if(k!=='perfect'&&!slow||!n.gl)return;
    const r=side.el.getBoundingClientRect(),e=n.gl.getBoundingClientRect(),p=document.createElement('em');p.className='raPop'+(slow?' slow':'');p.textContent=slow?'천천히!':'딱!';
    p.style.left=(e.right-r.left+1)+'px';p.style.top=(e.top-r.top-8)+'px';side.el.append(p);
    p.animate([{transform:'translateY(0)',opacity:1},{transform:'translateY(-6px)',opacity:0}],{duration:350,easing:'ease-out'}).onfinish=()=>p.remove()},
   early(g){if(!bound||segs.indexOf(g)>segs.indexOf(bound)){lead=g;bind(g)}},
   hint(t){hint=t||''},
   reset(){bound=null;lead=null;bk=''},
   // 칸이 바뀔 때(show): 띠는 숨김 · 끝 칸은 문장 대신 한 줄
   show(seg,fin,txt){setState(null,'','');box.classList.toggle('fin',fin);end.textContent=fin?txt:''},
   // 「한 번 더?」 물을 때는 이 화면을 숨기고 띠를 씀
   vis(on){box.hidden=!on;this.on=on;if(on){setState(null,'','');glw=0;bk=''}},
   on:false}}
 // ── 12-21 D안(사용자가 고름 · 일본어 무대 기본 · 시안 live/rally_ui/focus/mock.html?v=D): 문장 덩어리가 고른 속도로 오른쪽 → 왼쪽으로 흐름(지금 자리 = 화면 왼쪽 1/3)
 //  덩어리 머리를 「그 소리가 나는 시각 × 속도」 자리에(악보처럼) · 속도 = 모든 덩어리(일본어 · 밑의 뜻 중 넓은 쪽 + 14px)가 다음 머리 전에 끝나는 최소값(최소 200px/초) — 판 처음부터 끝까지 같은 값.
 //  덩어리 바로 밑 뜻(rally_ui.json ko · 같이 흐름 · 지금 소리 나는 덩어리만 흰색 · ko 가 없는 곡은 문장 뜻 한 줄 고정). 글자 색은 말하는 사람 색 흐리게 그대로(소리 나는 덩어리만 흰색).
 //  치는 글자 위 작은 고리(치는 칸 = 연두 · 듣는 칸 = 보라 · 소리가 지나가면 보라로 참) · 흰 공은 치는 음의 고리에서만 바닥에 닿음(사이는 한 번의 호 · 높이 상한 30px)
 //  → 「닿음 = 친다」가 1:1(12-21 리드: 박마다 닿으면 헛박도 치게 됨 · 박감은 음악이). 헛탭(창 밖)은 아무 반응 없음.
 //  잘 쳤을 때: 고리 연두로 꽉 참 + 공 찌그러졌다 튐(80ms) + 공 연두 빛(150ms) + 글자 1.15배(140ms) + 딱(perfect)만 고리 위 불티 4개(위쪽 부채꼴 · 280ms). 놓침 = 고리 회색 점선.
 //  시계: frame(now) 의 now = 그림 시계(귀에 들리는 소리 시계 · 판정과 같은 시계) · 띠 x = (now − 첫 칸 시각) × 속도.
 // 12-21 ?ui=run(사용자 「탭핑 박에 장애물을 뛰어넘도록」 · 흐르는 달리기 놀이 방식만 빌림): D 와 같은 띠 · 속도 · 앵커 · 뜻 붙잡기 + 글 줄 위 땅 선 · 공이 굴러감 · 치는 음 = 발판(박 자리) + 장애물(점프 꼭대기 자리) · 톡 = 뛰어오름
 function makeD(U,RUN){
  const BC=!!(P.bc&&RUN),SC=BC?1.5:1,TR=BC&&LIVE.train&&LIVE.train.on(o.key)?LIVE.train:null,TM=!!(TR&&TR.beat(o.key));   /* TR = 「글자 기차」(g_train.js · 2권 5장 시범) */   /* 12-22 bc 판(모든 장 · 처음 하는 사람 검수): 공 · 장애물 1.5배 · 사람 이름 = 원어민 하나 */
  const small=innerHeight<760,box=document.createElement('div');box.className='raBox rdBox'+(RUN?' rn':'')+(BC?' bc':'')+(TR?' tn':'')+(TM?' bt':'');if(TR)TR.css();root.classList.add('A');
  const PN=(BC?'원어민':LIVE.roleName?LIVE.roleName(o.key):s.role&&s.role!=='상대'?s.role:'상대')+' 말',E=B/2;
  const U2={pa:U.A,me:U.B},kc=x=>Array.isArray(x.ko)&&x.ko.length===x.ck.length?x.ko:null,KC={pa:kc(U.A),me:kc(U.B)},per=!!(KC.pa&&KC.me)||!!P.bc,KO={pa:koPa,me:koMe};
  const lbl=document.createElement('div'),view=document.createElement('div'),tape=document.createElement('div'),ball=document.createElement('i'),bb=document.createElement('b'),ko=document.createElement('p'),end=document.createElement('b');
  lbl.className='raLbl';view.className='rdView';tape.className='rdTape';ball.className='rdBall';ko.className='rdKo';end.className='raEnd';ball.append(bb);const gnd=document.createElement('i'),bu=document.createElement('u');gnd.className='rnG';if(RUN)bb.append(bu);
  const pg=document.createElement('div');if(TM){pg.className='tnPg';pg.append(document.createElement('i'));box.append(pg);   /* 시간 막대는 상자 안에(12-24 사용자) · 안내 글 끄고 켜기는 맨 윗줄 오른쪽 */
   let gb=document.getElementById('tnGd');if(!gb){gb=document.createElement('button');gb.id='tnGd';gb.type='button';const set=()=>{const off=localStorage.getItem('live_guide')==='0';document.documentElement.classList.toggle('noGd',off);gb.textContent=off?'안내 글 켜기':'안내 글 끄기'};set();gb.onclick=()=>{localStorage.setItem('live_guide',localStorage.getItem('live_guide')==='0'?'1':'0');set();gb.blur()};document.getElementById('top').append(gb)}}
  const lt=document.createElement('span'),tip=document.createElement('small');lt.className='rdLt';tip.className='rdTip';lbl.append(lt);
  tape.append(ball);view.append(tape);box.append(lbl,view,tip);if(!per)box.append(ko);box.append(end);root.append(box);
  // 세로(검수 🟢): 이름표 + 띠 창(공 뛸 자리 · 글 · 뜻) 덩이의 가운데를 창 높이 42% 에 · 위 여백 최소 12px
  const ANC=TR?.28:.45,TZ=TM?TR.TZ:TR&&TR.size(P.bars.filter(b=>b.bcU).map(b=>[b.bcU.ck.map(k=>k[0]),TR.sound(D,b.cell,E)]),small?32:34);   /* 지금 자리(착지 · 소리 나는 덩어리 머리) = 띠 창 폭의 45%(검수 🔴1 · 덩어리가 소리 끝까지 보이게) */
  function fit(){const h=root.clientHeight,J=TR?TZ.J:small?32:34,bh=19+23+(TM?262:BC?100:86)+J*1.12+17+20*1.3+12,ly=Math.max(12,Math.round(h*(BC?.5:.42)-bh/2));   /* bc: 띠 창 높이 100(공 · 뜀 1.5배) · 묶음 가운데를 화면 가운데에 */box.style.setProperty('--raLy',ly+'px');box.style.setProperty('--raJ',J+'px');sig=''}
  let lisN=0,lisT=0,sayT=0,gapOn=false,sgOn=false,TIGHT=[],brk=[],offP=-1e9,lastNow=0,sig='',PT=[],ballOp=1,inst=new Map(),SPD=200,PUSH=0,lastBx=0,lastHy=0,tipT=0,tipR=false,progEl=null,progP=-1,t0=0,LP=[],lit=null,trn=null,fitT=0,ckOn=-2,lk='',hint='',glw=0,bk='',koW='';
  const sideOf=g=>g.who==='pa'||g.who==='me'?g.who:g.kind==='tut'?g.w:g.who==='in'?'pa':null;
  const sigOf=()=>segs.length?segs.length+'|'+segs[0].a+'|'+segs[segs.length-1].a:'';
  const sbOf=g=>g.bcU?g:P.bc&&g.kind==='tut'?P.bars.find(b=>b.kind==='hit'&&b.who===g.w&&(!TM||b.notes.length)):null;
  // 띠 짓기: 칸(segs)마다 그 문장(들어가기 · 끝 칸은 글 없음) → 속도 → 덩어리 자리 → 고리 → 공 착지점(치는 음만)
  function build(){for(const e of [...tape.children])if(e!==ball)e.remove();brk=[];inst=new Map();LP=[];sig=sigOf();if(!segs.length)return;t0=segs[0].a;
   const mk=[];
   for(const g of segs){const w=sideOf(g);if(!w||g.who==='in'||g.who==='end')continue;
    const sb=sbOf(g),u=sb&&sb.bcU||U2[w],el=document.createElement('div');   /* bc: 그 칸에 소리 나는 덩어리만(따라 쳐 보기 = 그쪽 첫 칸) */
    const kw=u===U2[w]?KC[w]:u.ck.map((k,i)=>{for(const v of ['pa','me']){const ci=s[v].chunks.findIndex(c=>bareJ(c.jp)===bareJ(k[0]));if(ci>=0)return LIVE.koChunks(o.key,v)[ci]}   /* 12-23 같은 덩어리면 다른 화면과 같은 뜻(LIVE.koChunks) 먼저 */
     if(sb.bcK&&sb.bcK[i])return sb.bcK[i];for(const x of [U.A,U.B]){const j=x&&x.ck?x.ck.findIndex(c=>c[0]===k[0]):-1;if(j>=0&&Array.isArray(x.ko)&&x.ko[j])return x.ko[j]}return ''});   /* 덩어리 뜻 = 곡 자료(bc_all ko) · 없으면 rally_ui ko(같은 덩어리 글) */
    el.className='rdS '+w+(g.notes&&g.notes.length?' H':'')+(g.hide?' hide':'');
    el.innerHTML=u.ck.map((c,i)=>'<div class="rdCk"><span class="rdJ" lang="ja">'+[...c[0]].map(ch=>'<span class="rdG">'+esc(ch)+'</span>').join('')+'</span>'+(per?'<span class="rdK">'+esc(kw[i]||'')+'</span>':'')+'</div>').join('');
    tape.append(el);mk.push({g,w,u,el,ks:[...el.children]})}
   const beatCars=(g,el)=>{const d=document.createElement('div'),xs=g.notes.map(n=>(n.T-t0)*SPD);d.className='tnBt';el.append(d);return {el:d,ks:[],xs,ws:xs.map(()=>0),snd:g.notes.map(n=>n.T-g.a)}};   /* 박 판: 상자가 붙는 자리(그리기는 g_train.js) */
   SPD=200;for(const m of mk)m.ks.forEach((k,i)=>{const t1=i+1<m.ks.length?m.u.ck[i+1][1]*E:BAR-.25,need=(k.getBoundingClientRect().width+14)/(t1-m.u.ck[i][1]*E);if(need>SPD)SPD=need});SPD=Math.min(Math.ceil(SPD),Math.round(240*Math.min(390,innerWidth)/390));if(TR)SPD=TM?Math.max(TZ.spd,(view.clientWidth*(1-ANC)-11.25)/(2*B)):TZ.spd;   /* 박 판: 기차 머리는 치기 꼭 두 박 앞에 화면 끝에서 나타나 · 한 박 앞(땡)에 신호등 · 치는 박에 공 — 같은 간격 */
   PUSH=0;const it0=new Map();   /* 12-21 리드 · 검수 🔴1: 상한 240px/s(폭 390 기준 · 좁으면 비례) */
   // 12-22 리드(사용자 「마다부터 문장이 음원보다 늦게 나와」): 겹침은 뒤 덩어리를 늦게 밀지 않고 앞 덩어리를 왼쪽(일찍)으로 당겨 풂 — 어떤 덩어리도 제 소리 시각보다 늦게 앵커에 오지 않음
   //  당긴 첫 덩어리가 앞 문장 끝과 24px 안으로 들어가면 그 문장만 글자를 작게(0.95 → 최소 0.8배) · 그래도 모자라면 R.dv.tight 에 남김(시험 보고)
   const J0=parseFloat(getComputedStyle(box).getPropertyValue('--raJ'))||34;let prevEnd=-1e9;const tight=[];
   for(const {g,w,u,el,ks} of mk){const x0s=u.ck.map(c=>(g.a+c[1]*E-t0)*SPD);let xs,sc=1;
    if(TR)xs=TR.lay((g.a-t0)*SPD,TR.sound(D,sbOf(g).cell,E),ks,SPD,TM);
    else for(;;){const wd=ks.map(k=>k.getBoundingClientRect().width);xs=x0s.slice();for(let i=xs.length-2;i>=0;i--)xs[i]=Math.min(x0s[i],xs[i+1]-wd[i]-14);
     if(xs[0]>=prevEnd+24||sc<=.8+1e-6){if(xs[0]<prevEnd+24)tight.push({a:+g.a.toFixed(2),who:g.who,gap:+(xs[0]-prevEnd).toFixed(1)});prevEnd=xs[xs.length-1]+wd[wd.length-1];break}
     sc=Math.round((sc-.05)*100)/100;el.style.setProperty('--raJ',(J0*sc).toFixed(2)+'px')}
    xs.forEach((x,i)=>{if(x0s[i]-x>PUSH)PUSH=x0s[i]-x});it0.set(g,{sc,x0s});
    ks.forEach((k,i)=>{k.style.left=xs[i].toFixed(1)+'px'});
    const gl=ks.map(k=>[...k.querySelectorAll('.rdG')]);
    const gx=u.tap.map(([sl,c,i])=>{const kr=ks[c].getBoundingClientRect(),r=gl[c][i].getBoundingClientRect();return xs[c]+r.left-kr.left+r.width/2});
    const rings=TR?u.tap.map(([sl,c])=>{const d=document.createElement('i');d.className='tnP'+(c?' up':'');if(TM)d.hidden=true;d.style.left=((g.a+sl*E-t0)*SPD).toFixed(1)+'px';el.append(d);if(c&&!TM&&!TR.joined(TR.sound(D,sbOf(g).cell,E),c))ks[c].classList.add('lip');return d}):gx.map(x=>{const d=document.createElement('i');d.className=RUN?'rnO':'rdR';d.style.left=x.toFixed(1)+'px';el.append(d);if(RUN){const m=document.createElement('i');m.className='rnM';m.style.left=x.toFixed(1)+'px';el.append(m);d._m=m}return d});   /* run: 발판(박 자리 · 글자 위 땅) + 장애물(자리는 아래 PT 뒤에) */
    const kk=ks.map(k=>k.querySelector('.rdK')),i0=it0.get(g),ex=xs.map((x,i)=>x+ks[i].getBoundingClientRect().width),it={sc:i0.sc,x0s:i0.x0s,x0:Math.min(xs[0],...gx)-80,x1:Math.max(...ex,...gx)+BAR*SPD,vis:true,g,w,el,ks,gl,gx,rings,tap:u.tap,ck:u.ck,len:g.bc?g.vend:TR&&sbOf(g)?sbOf(g).vend:(w==='pa'?P.pa:P.me).len,nw:g.nw,lis:0,xs,kk,ws:TR&&ks.map(k=>k.getBoundingClientRect().width),snd:TR&&TR.sound(D,sbOf(g).cell,E),kw:kk.map(k=>k?k.getBoundingClientRect().width:0),st:-1};if(TM&&g.notes&&g.notes.length)it.bt=beatCars(g,el);inst.set(g,it);
    for(const n of g.notes||[]){const i=u.tap.findIndex(t=>t[0]===n.pos);n.el=i>=0?rings[i]:null;n.gl=i>=0?gl[u.tap[i][1]][u.tap[i][2]]:null;
     if(n.el){if(n.k&&n.k!=='miss')n.el.classList.add('ok',n.k,'gone');else if(n.sunk)n.el.classList.add('miss');if(i>=0)LP.push({t:n.T,x:gx[i],n})}}}
   LP.sort((a,b)=>a.t-b.t);TIGHT=tight;
   // 12-21 25차(사용자 「계속 통통거리다 특정 박에 눌러서 타겟 원을 깨뜨려야」): 공은 매 박(4분) 지금 자리 바닥에 닿음 · 타겟(치는 음)은 그 원에 · 타겟과 반 박 안의 빈 박은 건너뜀
   const bt=[];segs.forEach((g,i)=>{if(g.who==='end')return;const nx=segs[i+1],dur=nx?nx.a-g.a:BAR;for(let k=i?0:-2;k*B<dur-1e-6;k++){const t=g.a+k*B;if(nx&&t>nx.a-E)break;bt.push(t)}});
   PT=LP.map(q=>({t:q.t,x:q.x,tg:1,n:q.n})).concat(bt.filter(t=>LP.every(q=>Math.abs(q.t-t)>E+1e-6)).map(t=>({t,x:(t-t0)*SPD,tg:0}))).sort((a,b)=>a.t-b.t);
   // run: 장애물 = 그 점프의 꼭대기 자리(뛰는 박 ~ 다음 착지 가운데) · 땅 선 = 띠 전체
   //  run2(사용자 「2번째 곡은 뛰어넘는 넓이가 이상할 정도로 넓어」): 발판 · 장애물 · 착지는 글자 x 가 아니라 박 시각 자리(시각 × 속도) — 뛰는 거리가 모든 곡에서 같음(밀린 곡만 글자와 조금 어긋남)
   if(TR){if(!gnd.isConnected)view.prepend(gnd);trn=trn||TR.make({segs,inst:{get:g=>inst.get(g)},B,ball,bb,bu,box,view,anc:ANC,beat:TM,H:()=>TZ.J*1.12+21,sparks,vib,out:()=>ranOut(),sfx:n=>stage.sfx(n),tip:h=>say1(h==='f'?TR.tx(o.key).FIRST:h==='b'?TR.tx(o.key).BACK:h?TR.tx(o.key).HEART:TR.tx(o.key).TIP,h==='b'||h==='f'?2.5:h==='h'?4:TM?8:3)});trn.build(t0,SPD)}
   else if(RUN){PT.forEach(p=>{if(!p.tg)return;p.x=(p.t-t0)*SPD;const m=p.n.el&&p.n.el._m;if(m)m.style.left=p.x.toFixed(1)+'px'});
    PT.forEach((p,i)=>{if(!p.tg)return;const z=PT[i+1];p.at=z?p.t+(z.t-p.t)/3:p.t+E/3;p.ox=z?p.x+(z.x-p.x)/3:p.x+E*SPD/3;   /* 27차: 꼭대기 → 호의 앞 1/3(그 자리 공 높이 ≈ 32px · 8분 호 ≈ 21px > 장애물 16px) */p.n.at=p.at;if(p.n.el)p.n.el.style.left=p.ox.toFixed(1)+'px'});
    if(!gnd.isConnected)view.prepend(gnd)}   /* 땅 선 = 띠 창에 고정(고른 선이라 흘러도 같아 보임 · 긴 요소 안 만듦) */
   lit=null;ckOn=-2;bk=''}
  const SVN=TM&&!!(LIVE.bcTn(o.key)||{}).sv;   /* 위쪽 구름에도 원어민 소리가 있는 곡(12-24) */
  const lab=g=>!g?['','',' ']:g.pause?['ps','잠깐 쉬어요 ♪','hint']:SVN&&g.bc&&g.who==='me'?['sv'+(g.ask?'q':g.ans?'a':''),g.ask?'같이 물어요':g.ans?'같이 대답해요':g.cell<6?'치지 말고 같이 말해요':'같이 말해요','me up']:g.rest?(g.swap?['rs','역할 바꿔요'+(g.nxb&&g.nxb.ask?' · 이번엔 내가 물어요':''),TM&&g.nxw==='me'?'me up':g.nxw]:g.nxb?lab(g.nxb):['','',' ']):g.bc?(g.who==='pa'?['bl','<i class="ic">'+ICO.ear+'</i>원어민 · '+(TM?(g.auto?'들어요':'동전이 오면 톡'):(TR?'들으며':'듣고')+' 톡'),'pa']:[g.ask?'bq':g.ans?'ba':g.mic?'bm':'bs',(g.mic?'<i class="bcMic"></i>':'')+(g.ask?XR.bcAsk||'나 · 물어요':g.ans?XR.bcAns||'나 · 대답해요':TM?(g.cell<6?'나 · 치지 말고 말해요':'나 · 말해요'):'나 · 말하며 톡'),TM?'me up':'me']):g.kind==='tut'?['t',RUN?'이제 직접 · '+(TR?TR.tx(o.key).HOP:'장애물 앞에서 톡'):'따라 쳐 보기 · 공이 원에 닿을 때 톡',g.w]   /* 12-22 ⑨ 쉼 칸 = 다음 차례 색 · 주고받기 말하기 칸 = 물어요/대답해요 · ⑧ 첫 말하기 칸만 연두 마이크 점 깜빡 */:g.who==='pa'?(g.kind==='listen'?['pl','<i class="ic">'+ICO.ear+'</i>'+PN+' · 들어요','pa']:['ph',PN+' · 톡','pa'])
   :g.who==='me'?(g.kind==='listen'?['ml','<i class="ic">'+ICO.ear+'</i>'+MT+' · 들어요','me']:['mh'+(g.hide?'x':''),MT+' · 말하며 톡'+(g.hide?LIVE.hideTx||' · 일본어 없이':''),'me']):['','',' '];
  // 불티(딱만): 고리 위로 작은 연두 점 4개가 위쪽 부채꼴(−135° ~ −45°)로 튀었다 사라짐(280ms · 퍼지는 원 아님)
  // 타겟 원 깨짐(25차): 조각(원 색 · 5×2.5px)이 위 · 옆으로 튀었다 떨어지며 사라짐(320ms) — 퍼지는 원 · 모이는 원 아님
  //  26차: 조각 4px · 위쪽 빈 곳으로 40~50px(−155° ~ −25° · 글씨 쪽 아래로는 안 감) · 떨어짐은 조금만(원 높이 위에서 사라짐) · 420ms
  const shatter=(el,N)=>{const p=el.parentNode;if(!p)return;const x=parseFloat(el.style.left),c=p.classList.contains('pa')?'#9d8cff':'#c8ff3e';
   for(let i=0;i<N;i++){const d=document.createElement('i'),a=(-155+130*(N>1?i/(N-1):.5))*Math.PI/180,v=40+(i*7)%11,dx=Math.cos(a)*v,dy=Math.sin(a)*v,r=(i%2?1:-1)*(120+i*30);
    d.className='rdFr';d.style.left=x+'px';d.style.background=c;p.append(d);
    d.animate([{transform:'translate(0,0) rotate(0deg)',opacity:1},{transform:'translate('+(dx*.75).toFixed(1)+'px,'+(dy*.75).toFixed(1)+'px) rotate('+(r/2)+'deg)',opacity:1,offset:.4},{transform:'translate('+dx.toFixed(1)+'px,'+(dy+8).toFixed(1)+'px) rotate('+r+'deg)',opacity:0}],{duration:420,easing:'ease-out'}).onfinish=()=>d.remove()}};
  const sparks=el=>{const p=el.parentNode;if(!p)return;const x=parseFloat(el.style.left);
   [-135,-105,-75,-45].forEach((deg,i)=>{const d=document.createElement('i'),r=(i%2?17:21),a=deg*Math.PI/180;d.className='rdSp'+(i%2?' s':'');d.style.left=x+'px';p.append(d);
    d.animate([{transform:'translate(0,0)',opacity:1},{transform:'translate('+(Math.cos(a)*r).toFixed(1)+'px,'+(Math.sin(a)*r).toFixed(1)+'px)',opacity:0}],{duration:280,easing:'cubic-bezier(.2,.7,.4,1)'}).onfinish=()=>d.remove()})};
  fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{if(root.isConnected)sig=''});
  const onRs=()=>{if(!root.isConnected)return removeEventListener('resize',onRs);fit()};addEventListener('resize',onRs);
  // 이름표 고르기(검수 🟡2 · 🟡4 · 🟢): 들어가기 · 따라 쳐 보기 뒤 = 「곧 시작 · ○○ 말부터」(회색 · 둘레 없음) · 「들어요」는 그 문장 소리 0.3초 앞부터
  //  소리가 끝난(0.3초 뒤) 칸 = 다음 칸 미리(듣기면 「다음 · ○○ 말」) · 따라 쳐 보기 = 첫 고리가 화면에 들어오기 전엔 「곧 시작」 · 두 마디 동안 안 치면 「화면 아무 데나 톡」. 둘레 색 = 이름표 색(같은 칸)
  const INL=['in',TM?'한 번 듣고 나서 쳐요':TR?'박마다 톡톡 · 곧 시작':PN+(RUN?'부터 · 장애물 오면 톡':'부터 · 원이 오면 톡'),'hint'];   /* 26차 */
  const inView=(g,now,W0)=>{const q=g.notes&&LP.find(q=>g.notes.includes(q.n));return q?W0*ANC+q.x-(now-t0)*SPD<=W0-8:now>=g.a-1}   /* 그 칸 첫 원이 화면에 들어왔나(≈1초 앞) */
  function pickLabel(now,g,nx,W0){
   if(TM&&(g.who==='in'||g.kind==='tut'&&phase!=='tut')){const f=segs.find(x=>x.bc&&x.a>now-.05),r=f?Math.ceil((f.a-now)/B-.02):9;   /* 연습과 노래 사이: 마지막 네 박은 세어 줌(12-24 검수 「멈췄나?」) */
    return r<=4&&r>0?[['in'+r,'노래 시작 · '+r,'pa'],null]:[['in','이제 노래 · 먼저 듣기만 해요','hint'],null]}
   if(g.who==='in'||g.kind==='tut'&&phase!=='tut')return nx&&nx.who!=='end'&&nx.who!=='in'&&nx.kind!=='tut'&&(nx.kind==='listen'?now>=nx.a-.3:inView(nx,now,W0))?[lab(nx),nx]:[INL,null];
   if(g.demo&&!(TR&&nx&&nx.kind==='tut'&&now>g.notes[g.notes.length-1].T+B))return [['dm',TR?'보세요 · '+TR.tx(o.key).DEMO:'보세요 · 이렇게 넘어요','pa'],g];   /* 27차 시범 마디 */
   if(g.kind==='tut'&&BC&&R.tutWait)return [['tn'+g.w,'지금 톡! 화면 어디든',g.w],g];   /* 12-23 검수: 공이 서서 기다리는 동안 */
   if(g.demo)return [['tf'+nx.w,'이제 직접 · '+TR.tx(o.key).HOP,nx.w],nx];
   if(g.kind==='tut'&&BC)return [['tf'+g.w,(TM?'':TR?'이제 직접 · ':'따라 쳐 보기 · ')+(TR?TR.tx(o.key).HOP:'장애물 앞에서 톡'),g.w],g];   /* 12-22 ④ bc: 따라 쳐 보기 띠 글은 한 줄 고정(색만 그 마디 사람) */
   if(g.kind==='tut'){const t1=segs.find(x=>x.kind==='tut'&&!x.demo)||segs[0];if(!tapsAll&&now>=t1.a+2*BAR)return [['tz','따라 쳐 보기 · 화면 아무 데나 톡',g.w],g];
    const q=LP.find(q=>q.t>=now-.05);if(!q||W0*ANC+q.x-(now-t0)*SPD>W0-24&&q.t-now>2*B+.15)return [['tw','따라 쳐 보기 · 곧 시작',g.w],g];return [lab(g),g]}   /* 26차: 안내 뒤 첫 원까지 2박 넘게 */
   const it=inst.get(g),done=it&&now>g.a+(g.vend||it.len)+.3;
   if(TM&&g.bc||TM&&g.rest){   /* 박 판: 이름표는 그 칸이 시작할 때만 바뀜 · 앞 칸 마지막 한 박(또는 말이 끝난 뒤)은 「다음 · 누구」(검수 12-24: 최대 1.2초 일찍 바뀌어 일찍 말하거나 치게 됨) */
    const ln=g.notes&&g.notes[g.notes.length-1],sp=trn&&g.who!=='me'&&trn.next(now);   /* 내 차례에는 치라는 안내를 안 띄움(12-25 검수) */
    if(sp)return [[sp,sp==='hi'?TR.tx(o.key).HI||'뛰고, 공중에서 또 톡':TR.tx(o.key).EN||'적이 와요 · 박에 톡, 밟으면 +2','pa'],g];
    if(g.who==='pa'&&nx&&nx.who==='me'&&(done||now>=nx.a-B))return [['nx',SVN?'다음 · 같이 말해요':'다음 · 나','me up'],g];
    if((g.who==='me'||g.pause)&&nx&&nx.who==='pa'&&now>=nx.a-B)return [['np','다음 · 원어민','pa'],g];
    if(nx&&nx.who==='end'&&done)return [['','',' '],g];
    if(g.who==='pa'&&ln&&nx&&nx.who!=='pa'&&nx.a-ln.T>3.5*B&&now>ln.T+.6*B)return [['bz','<i class="ic">'+ICO.ear+'</i>원어민 · 들어요','pa'],g];
    return [lab(g),g]}
   if(done&&nx&&nx.rest&&nx.swap)return [lab(nx),nx];
   if(TM&&!done&&g.who==='pa'&&nx&&nx.who==='me'&&now>=nx.a-B)return [['nx','다음 · 나','me up'],g];   /* 내 차례는 늘 한 박 앞에 알림 */
   if((done||g.kind==='listen'&&nx&&nx.kind!=='listen'&&now>=g.a+BAR-2*B)&&nx&&nx.who!=='end'){
    if(nx.kind==='listen'&&now<nx.a-.3){const w=sideOf(nx);return [['n'+w,'다음 · '+(w==='pa'?PN:MT),w],nx]}
    return [lab(nx),nx]}
   return [lab(g),g]}
  // 맨 위 진행 칸(검수 🟡7): 곡이 도는 동안 지금 칸을 곡 진행만큼 채움(색은 core 의 그 칸 색)
  function prog(now){if(TM){const p=phase==='song'?Math.max(0,Math.min(1,(now-T0)/P.sec)):0;pg.firstChild.style.transform='scaleX('+p.toFixed(4)+')';return}if(phase!=='song')return;if(!progEl||!progEl.isConnected){progEl=document.querySelector('#tProg i.now');if(!progEl)return;progP=-1}
   const p=Math.round(Math.max(0,Math.min(1,(now-R.T0)/P.sec))*200)/2;if(p===progP)return;progP=p;
   const c=progEl.parentNode.classList.contains('p3')?'var(--me)':'var(--txt)';progEl.style.background='linear-gradient(90deg,'+c+' '+p+'%,var(--line) '+p+'%)'}
  R.dv={get anc(){return ANC},get trn(){return trn},get push(){return PUSH},get spd(){return SPD},get t0(){return t0},get lp(){return LP},get pts(){return PT},get tight(){return TIGHT},get inst(){return inst},tape,ball,view};   /* 시험: 속도 · 착지점 · 띠 */
  return {
   D:true,run:!!RUN,tn:!!TR,beat:TM,say:TR?TR.tx(o.key).WHEN:'',how:TR?TR.tx(o.key).TIP:'',get trn(){return trn},
   frame(now){
    if(sigOf()!==sig)build();if(!segs.length)return false;   /* 칸이 바뀌면(따라 쳐 보기 → 곡 · 멈춤 뒤 다시 · 한 번 더 · 글꼴) 띠를 새로 지음 */
    let di=0;for(let i=0;i<segs.length;i++)if(now>=segs[i].a-.09)di=i;
    if(lead){const li=segs.indexOf(lead);if(li>di)di=li}   /* 멈춤 뒤 다시 시작한 칸은 첫 박을 기다리는 동안에도 그 칸(이름표 · 밝은 문장) */
    const g=segs[di],nx=segs[di+1],W0=view.clientWidth;
    if(g.who==='end'){if(bk!=='x'){bk='x';ball.style.visibility='hidden'}return false}
    const [L0,TG]=pickLabel(now,g,nx,W0),L=TM&&g.auto&&performance.now()<lisT?['hl','<i class="ic">'+ICO.ear+'</i>지금은 듣기만 해요','pa']:TM&&g.who==='me'&&performance.now()<sayT?['hl',SVN?'치지 말고 같이 말해요':'지금은 말만 해요','me up']:hint&&!TM?['h'+hint,hint,'hint']:L0;
    if(L[0]!==lk){lk=L[0];lbl.className='raLbl '+L[2];lt.innerHTML=L[0]&&L[0][0]==='h'&&L[0]!=='hl'?esc(L[1]):L[1]}
    if(TM){const h=g.who==='me'?'':hint,gp=phase==='gap';if(tip.textContent!==h)tip.textContent=h;if(gp!==gapOn){gapOn=gp;box.classList.toggle('gap',gp)}const sg=phase==='song';if(sg!==sgOn){sgOn=sg;box.classList.toggle('sg',sg)}}   /* 도움말은 이름표를 덮지 않고 아래 선로 밑에 */
    if(tipT&&performance.now()>tipT){tipT=0;tip.textContent=''}
    const w=sideOf(g),tw=TG&&sideOf(TG),gw=!tw?null:tw==='pa'?'native':'me';if(gw!==glw){glw=gw;stage.glow(gw)}
    prog(now);
    if(!per&&KO[w]!==koW){koW=KO[w];ko.textContent=koW}
    // 지금 칸 문장(cur · 뜻이 조금 밝음) · 소리 나는 덩어리만 흰색(머리 0.1초 앞 ~ 목소리 끝 0.12초 뒤)
    const it=inst.get(g);if(it!==lit){if(lit){lit.el.classList.remove('cur');if(BC)lit.el.classList.add('past');lit.ks.forEach(c=>c.classList.remove('on'));if(lit.st>=0&&lit.kk[lit.st]){const k=lit.kk[lit.st];k.style.transform=k.style.visibility='';k.classList.remove('st')}lit.st=-1}lit=it;ckOn=-2;if(it)it.el.classList.add('cur')}
    if(it){let ci=-1;it.ck.forEach((c,i)=>{if(now>=g.a+c[1]*E-.1)ci=i});if(now>g.a+(g.vend||it.len)+.12)ci=-1;if(ci!==ckOn){ckOn=ci;it.ks.forEach((c,i)=>c.classList.toggle('on',i===ci))}
     if(TM)it.ck.forEach((c,i)=>{const T=TR.KT[c[0]];it.gl[i].forEach((e,n)=>{const v=now>=g.a+c[1]*E+T[n]-.02;if(e._l!==v){e._l=v;e.classList.toggle('l',v)}})});   /* 노래방: 글자마다 제 소리가 나는 때 켜짐 */
     }
    if(TM&&nx&&inst.get(nx)){const it=inst.get(nx),c=it.ck[0],T=c&&TR.KT[c[0]];if(T&&T[0]<0)it.gl[0].forEach((e,n)=>{if(T[n]<0&&!e._l&&now>=nx.a+c[1]*E+T[n]-.02){e._l=true;e.classList.add('l')}})}   /* 다음 칸 박보다 앞서는 약한 첫소리(영어) · 일본어 곡엔 없음 */
    if(it){
     // 26차 뜻 붙잡기: 소리 나는 덩어리(머리 ~ 다음 덩어리 머리 · 끝 덩어리는 목소리 끝 0.12초 뒤까지)의 뜻은 왼쪽으로 잘려도 화면 왼쪽 14px 에 붙어 통째로 · 다음 덩어리 뜻과 겹치면 그때 사라짐
     if(per&&!TM){let si=-1;it.ck.forEach((c,i)=>{if(now>=g.a+c[1]*E)si=i});if(si===it.ck.length-1&&now>g.a+(g.vend||it.len)+.12)si=-1;
      const cam0=W0*ANC-(now-t0)*SPD;for(const s2 of new Set([it.st,si])){if(s2<0||!it.kk[s2])continue;const kel=it.kk[s2];let dx=0,hid=false;
       if(s2===si){const L=cam0+it.xs[s2];if(L<14){dx=14-L;if(s2+1<it.xs.length&&14+it.kw[s2]+8>cam0+it.xs[s2+1])hid=true}}
       const tf=dx?'translateX('+dx.toFixed(1)+'px)':'';if(kel.style.transform!==tf)kel.style.transform=tf;kel.classList.toggle('st',!!dx);const vv=hid?'hidden':'';if(kel.style.visibility!==vv)kel.style.visibility=vv}
      it.st=si}
     // 듣는 칸: 그 글자 소리가 지나가면 고리가 보라로 참(공은 안 닿음)
     if(g.kind==='listen')while(it.lis<it.tap.length&&now>=g.a+it.tap[it.lis][0]*E){const r=it.rings[it.lis],gl=it.gl[it.tap[it.lis][1]][it.tap[it.lis][2]];r.classList.add('lis');gl.animate([{transform:'scale(1.08)'},{transform:'none'}],{duration:250,easing:'ease-out'});it.lis++}}
    // 치는 고리: 다가올수록 진해짐(2박 앞부터)
    for(let j=di;j<=di+1&&j<segs.length;j++){const x=segs[j];if(!x.notes)continue;for(const n of x.notes)if(n.el&&!n.k){const v=(.45+.55*Math.max(0,Math.min(1,1-(n.T-now)/(2*B)))).toFixed(2);if(n.el.style.opacity!==v)n.el.style.opacity=v;if(RUN&&n.el._m){const m=n.el._m;if(m.style.opacity!==v)m.style.opacity=v;if(!m._f&&now>=n.T){m._f=1;m.animate([{transform:'scaleX(1.6)',filter:'brightness(1.9)',boxShadow:'0 0 9px currentColor'},{transform:'none',filter:'none',boxShadow:'0 0 0 transparent'}],{duration:260,easing:'ease-out'})}}   /* 27차: 발판 다가올수록 밝게 · 공이 닿는 순간 한 번 반짝 */
      const f=Math.max(0,Math.min(1,1-(n.T-now)/E)),sc=f>0&&!RUN?'scale('+(1+.2*f).toFixed(3)+')':'';if(n.el.style.transform!==sc||n.el.classList.contains('near')!==f>0){n.el.style.transform=sc;n.el.classList.toggle('near',f>0)}}   /* 26차: 마지막 반 박 = 1 → 1.2배 · 밝아짐 */
     else if(RUN&&n.el&&n.el._m&&!n.el._m._f&&now>=n.T){const m=n.el._m;m._f=1;m.style.opacity='';m.animate([{transform:'scaleX(1.6)',filter:'brightness(1.9)',boxShadow:'0 0 9px currentColor'},{transform:'none',filter:'none',boxShadow:'0 0 0 transparent'}],{duration:260,easing:'ease-out'})}
     else if(n.el&&(n.el.style.opacity||n.el.style.transform)){n.el.style.opacity='';n.el.style.transform='';n.el.classList.remove('near')}}
    // 띠: 고른 속도
    const cam=W0*ANC-(now-t0)*SPD;tape.style.transform='translate('+cam.toFixed(2)+'px,0)';   /* 메모리(12-21): 3d · will-change 없이 — 긴 띠가 통째로 GPU 층이 되지 않게 */
    for(const it of inst.values()){const on=it.x1+cam>-W0&&it.x0+cam<2.5*W0;if(on!==it.vis){it.vis=on;it.el.style.display=on?'':'none'}
     if(it.nw&&!it.nwD&&on&&it.xs[0]+cam<W0-10){it.nwD=1;it.ks[0].classList.add('nwU');it.ks[0].animate([{transform:'translateX(-18px)',opacity:.15},{transform:'none',opacity:1}],{duration:650,easing:'cubic-bezier(.2,.8,.3,1)'})}}   /* bc: 단계가 늘 때 앞에 새 덩어리가 살짝 들어와 붙음 */   /* 화면 근처(왼쪽 1화면 ~ 오른쪽 1.5화면) 문장만 그림 */
    if(TR){if(g.demo)for(const n of g.notes)if(!n.k&&now>=n.T){n.k='perfect';n.dt=0;if(n.el){n.el.style.opacity='';n.el.classList.add('ok');trn.tap(n.T);trn.hit(n,g)}}
     if(performance.now()-fitT>250){fitT=performance.now();const w=it||inst.get(nx);if(w&&w.ks.some((k,i)=>Math.abs(k.offsetWidth-w.ws[i])>1.5))sig=''}   /* 늦게 온 글꼴로 칸 너비가 달라졌으면 다시 잼 */
     lastNow=now;trn.frame(now);return true}   /* 글자 기차: 공은 g_train.js */
    // 공(25차): 착지점(타겟 원 · 빈 박의 지금 자리) 사이 한 번씩 통통 — 바닥 = 원 가운데 높이(글자 윗선 위)
    if(!PT.length){if(bk!=='x'){bk='x';ball.style.visibility='hidden'}return false}
    let k=-1;while(k+1<PT.length&&now>=PT[k+1].t)k++;
    let bx,hy,op=1;
    if(k<0){bx=PT.length?PT[0].x:(now-t0)*SPD;hy=0}
    else if(k===PT.length-1){bx=PT[k].x;hy=0}
    else{const a=PT[k],z=PT[k+1],dt=Math.max(.001,z.t-a.t),q=(now-a.t)/dt;bx=a.x+(z.x-a.x)*q;if(!RUN){hy=4*(z.tg?36:10*Math.min(1,Math.sqrt(dt/B)))*q*(1-q);op=z.tg?1:.85}
     else{// run: 친 장애물만 뛰어넘음(톡 한 시각부터 다음 착지까지 · 높이 36 · 8분 이어진 것은 24) · 빈 박 발걸음 5px · 안 친 장애물엔 「툭」 부딪혀 80ms 멈칫 후 계속
      const jt=i=>{const p=PT[i],n=p&&p.tg&&p.n;if(!n||!n.k||n.k==='miss'||!PT[i+1])return null;const e=PT[i+1].t,s=Math.max(PT[i-1]?PT[i-1].t+.02:-1e9,Math.min(n.T+(n.dt||0),e-.06));return {s,e,H:e-p.t>=.7*B?36:24}};
      const J=[jt(k+1),jt(k)].find(j=>j&&now>=j.s&&now<j.e);
      hy=J?4*J.H*((now-J.s)/(J.e-J.s))*(1-(now-J.s)/(J.e-J.s)):a.tg?0:4*5*Math.min(1,Math.sqrt(dt/B))*q*(1-q);
      if(a.tg&&!J&&!(a.n.k&&a.n.k!=='miss')){const u=(now-(a.at-13.5*SC/SPD))/.08;if(u>=0&&u<=1){const v=Math.sin(Math.PI*u);bx-=3*v;hy+=3*v}}}}
    if(BC)hy*=SC;   /* bc: 뜀 높이도 1.5배(장애물 1.5배를 넘게) */   /* 26차: 타겟으로 가는 튐 36px(공 지름 2배 넘게 · 짧은 사이도 같은 높이) · 빈 박 10px · 공 85% */
    if(R.blog)R.blog.push({now,hn:stage.now()+sh,pt:performance.now()/1000,cam,bx,h:hy,k,spd:SPD,t0,ax:k>=0?PT[k].x:null,zx:PT[k+1]?PT[k+1].x:null,at:k>=0?PT[k].t:null,zt:PT[k+1]?PT[k+1].t:null,tg:PT[k+1]?PT[k+1].tg:null});   /* 시험: 공 · 띠 자리 기록 */
    if(RUN&&g.demo)for(const n of g.notes)if(!n.k&&now>=n.T){n.k='perfect';n.dt=0;if(n.el){n.el.style.opacity='';n.el.classList.add('ok','perfect');if(n.gl)n.gl.animate([{transform:'scale(1.15)'},{transform:'none'}],{duration:140,easing:'ease-out'});brk.push({n,k:'perfect'});brk.sort((a,b)=>a.n.at-b.n.at)}}   /* 27차 시범: 공이 저절로 뛰어넘음 */
    lastNow=now;
    if(RUN){const u=(performance.now()-offP)/220;if(u>=0&&u<1)hy+=8*Math.sin(Math.PI*u);   /* 헛탭 = 제자리 작게 뜀 */
     while(brk.length&&now>=brk[0].n.at){const {n,k,slow}=brk.shift(),el=n.el;if(!el||!el.isConnected)continue;   /* 넘는 순간: 연두 번쩍 → 납작하게 눌림 + 조각 · 딱이면 불티 */
      shatter(el,k==='perfect'?6:k==='good'?5:3);if(k==='perfect'&&!slow)sparks(el);
      el.animate([{transform:'none',background:'#c8ff3e',boxShadow:'0 0 10px #c8ff3ecc',opacity:1},{transform:'scaleY(.25)',background:'#c8ff3e',opacity:.9,offset:.5},{transform:'scale(1.3,.1)',opacity:0}],{duration:240,easing:'ease-out'}).onfinish=()=>el.classList.add('gone')}}
    if(op!==ballOp){ballOp=op;ball.style.opacity=op}
    lastBx=bx;lastHy=hy;const kk=bx.toFixed(1)+','+hy.toFixed(1);if(kk===bk)return true;bk=kk;
    ball.style.visibility='visible';ball.style.transform='translate('+bx.toFixed(2)+'px,'+(-hy).toFixed(2)+'px)';if(RUN)bu.style.transform='rotate('+(bx/(7.5*SC)*57.3%360).toFixed(1)+'deg)';   /* 굴러가는 무늬 */
    return true},
   // 잘 쳤을 때(가볍게): 고리 꽉 참 · 공 찌그러짐 80ms + 연두 빛 150ms · 글자 1.15배 140ms · 딱만 불티. 「딱!」 글 없음(겹쳐 친 「천천히!」만 회색 글)
   feel(n,k,slow){vib(k==='perfect'?18:10);const el=n.el;if(!el)return;el.classList.remove('miss');el.style.opacity='';el.classList.add('ok',k);
    if(TR){if(trn)trn.hit(n,segs.find(g=>g.notes&&g.notes.includes(n)));return}
    if(RUN){if(n.gl)n.gl.animate([{transform:'scale(1.15)'},{transform:'none'}],{duration:140,easing:'ease-out'});if(n.at!=null){brk.push({n,k,slow});brk.sort((a,b)=>a.n.at-b.n.at)}return}   /* run: 톡 = 공이 뛰어오름(frame) · 장애물 깨짐은 넘는 순간 */
    if(n.gl)n.gl.animate([{transform:'scale(1.15)'},{transform:'none'}],{duration:140,easing:'ease-out'});
    bb.animate([{transform:'scale(1.35,.65)'},{transform:'none'}],{duration:80,easing:'ease-out'});
    bb.animate([{background:'#c8ff3e',boxShadow:'0 0 10px #c8ff3ecc'},{background:'#fff',boxShadow:'0 0 6px #ffffff55'}],{duration:150,easing:'ease-out'});
    shatter(el,k==='perfect'?6:k==='good'?5:3);if(k==='perfect'&&!slow)sparks(el);
    if(!slow)return;
    const p=document.createElement('em');p.className='raPop slow';p.textContent='천천히!';p.style.left=(parseFloat(el.style.left)+12)+'px';p.style.top='-30px';el.parentNode.append(p);
    p.animate([{transform:'translateY(0)',opacity:1},{transform:'translateY(-6px)',opacity:0}],{duration:350,easing:'ease-out'}).onfinish=()=>p.remove()},
   // 헛탭(어느 음의 창에도 안 듦 · 12-21 리드): 공 아래 지금 자리에 회색 5px 점이 120ms 보였다 사라짐 — 소리 · 진동 · 퍼짐 없음 · 고리 · 공 · 글자는 그대로
   //  검수 🟡3: 점은 공 바로 밑(과녁처럼 안 보이게) · 듣는 칸에서 처음 한 번 「듣고 나서 쳐요」 · 치는 칸 한 문장에 헛탭 3번 넘으면 「고리에서만 톡」 한 번(이름표 옆 작은 글 1.5초)
   off(lis){if(!this.on)return;if(TM&&shown&&shown.auto&&++lisN===3)lisT=performance.now()+2500;if(TM&&shown&&shown.who==='me')sayT=performance.now()+1500;   /* 듣는 칸에서 세 번 치면 한 번만 알림(벌 없음) */
    if(TM&&trn){stage.sfx('whiff');trn.whiff(lastT);if(!lis&&!trn.spec(lastT)&&Math.abs(trn.offBy(lastT))<.8*B){trn.judge('off',trn.offBy(lastT));setCombo(0)}return}if(TR){if(trn&&trn.free1(lastT)){stage.sfx('hit');setCombo(combo+1)}return}   /* 빈 박을 맞춰 친 것도 연속에 쌓임(12-23 사용자 「리듬에 맞춰 탭핑하는 느낌」) */if(RUN){offP=performance.now();if(!lis&&shown&&!tipR&&(shown.offN=(shown.offN||0)+1)>3){tipR=true;tip.classList.toggle('pa',lbl.classList.contains('pa'));this.tip('장애물 앞에서 톡',1.5);const q=LP.find(q=>q.t>lastNow&&q.n.el&&q.n.el._m);if(q)q.n.el._m.animate([{filter:'brightness(1)'},{filter:'brightness(2)',boxShadow:'0 0 10px currentColor',offset:.25},{filter:'brightness(1)',offset:.5},{filter:'brightness(2)',boxShadow:'0 0 10px currentColor',offset:.75},{filter:'brightness(1)'}],{duration:1000})}return}   /* 27차: 이름표 색 · 크기 + 다음 발판 1초 반짝 */const d=document.createElement('i');d.className='rdOff';d.style.left=lastBx.toFixed(1)+'px';d.style.top='calc(var(--rdT) - '+(14.5+lastHy-11.5).toFixed(1)+'px)';tape.append(d);
    if(!lis&&shown&&!tipR&&(shown.offN=(shown.offN||0)+1)>3){tipR=true;this.tip('원이 있을 때만 톡',1.5)}   /* 25차: 「듣고 나서 쳐요」 없앰(듣는 칸도 침) */
    d.animate([{opacity:1},{opacity:1,offset:.6},{opacity:0}],{duration:120,easing:'linear'}).onfinish=()=>d.remove()},
   tip(t,sec){tip.textContent=t;tipT=performance.now()+sec*1000},
   early(g){if(!inst.get(g))build()},
   hint(t){hint=t||''},
   reset(g){sig='';bk='';if(trn&&!(g&&g.a>lastNow+2))trn.reset()},   /* 먼 뒤 칸만 미룬 때는 공을 그대로 */
   show(seg,fin,txt){setState(null,'','');box.classList.toggle('fin',fin);end.textContent=fin?txt:''},
   vis(on){box.hidden=!on;this.on=on;if(on){setState(null,'','');glw=0;bk='';sig=''}},
   on:false}}
 // 화면 고르기(12-21): 일본어 무대 = D안 기본 · ?ui=a 시안 A · ?ui=old 옛 화면 · ?ui=flow(옛 링크) = D. 영어판(LIVE.drillKeys 가 있는 무대 · ?ui=ko|ja 는 그쪽 설명 언어)은 시안 A 기본 · LIVE.rallyUI='D' 로 D.
 const UIQ=Q.get('ui'),UIM=UIQ==='old'?'old':LIVE.drillKeys&&!(P.bc&&BCX[o.key+'_bc'])?(LIVE.rallyUI==='D'?'D':'A'):UIQ==='a'?'A':UIQ==='run'?'R':UIQ==='d'||UIQ==='flow'?'D':P.bc?'R':'D';   /* 12-21 리드: 2권 2장 기본 = run(장애물 넘기) · 12-22 밤: bc 곡이면 모든 장 run · ?ui=d 원 깨기 · bc 아닌 곡은 D */
 if(UIK){A=UIM==='D'||UIM==='R'?makeD(UIK,UIM==='R'):makeA(UIK);A.vis(true);R.ui=UIM}else R.ui='old';
 const BCR=!!(P.bc&&A&&A.run);let tutMiss=0,tutGot=0,tutWait=null,tutSkip=false,skipEl=null;Object.defineProperty(R,'tutWait',{get:()=>!!tutWait});   /* 12-22 ④ bc 따라 쳐 보기: 놓친 수 · 기다림 · 「그냥 시작」 */
 const skipOn=()=>{if(skipEl)return;skipEl=document.createElement('button');skipEl.type='button';skipEl.className='btnSub bcSkip';skipEl.textContent='그냥 시작';
  skipEl.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();tutSkip=true;tutWait=null;skipEl.remove()});root.append(skipEl)};
 // 25차(사용자 「듣는 구간도 다 탭핑」 · 일본어 무대 D만): 듣는 칸(상대 말 · 내 대답)도 같은 쪽 치는 칸과 같은 음을 침 · 소리는 그대로 · lis0 = 원래 듣는 칸(멈춤 뒤 되돌아갈 자리)
 if(A&&A.D&&!LIVE.drillKeys&&!P.lis0){P.lis0=true;for(const b of P.bars)if(b.kind==='listen'&&(b.who==='pa'||b.who==='me')){const h=P.bars.find(x=>x.kind==='hit'&&x.who===b.who);if(!h)continue;b.kind='hit';b.lis0=true;b.more=0;b.notes=h.notes.map(n=>Object.assign({},n));P.taps+=b.notes.length}}

 // ── 탭(화면 어디든 · ✕ 만 빼고): 그 탭이 창 안에 드는 아직 안 친 음에 붙임 ──
 let tapsAll=0,lastT=-9,hintT=0,reminded=false,view='listen',combo=0;
 // 한 음의 창: 앞뒤로 min(200ms, 이웃 음까지 간격의 반) → 늦은 탭이 다음 음에 붙지 않는다
 const setWin=()=>{live.sort((a,b)=>a.T-b.T);const RW=A&&A.run,lw=x=>Math.min(.3,.62*x);live.forEach((n,i)=>{const pg=i?n.T-live[i-1].T:9,ng=i+1<live.length?live[i+1].T-n.T:9;   /* 27차 run: 늦은 쪽 창 = min(0.3초, 간격 62%) · 0.2초 넘게 늦으면 「아슬」(공은 늦게 뜀) · 다음 음의 이른 쪽은 남은 만큼 */
  if(RW&&A.beat){n.wl=.17;n.wr=.14}   /* 박 판: 박 앞 0.17초 ~ 뒤 0.14초만 맞음(사용자 손이 늘 0.06초쯤 이름 · 반 박 = 0.24초는 꼭 틀림) */
  else if(RW&&A.tn){n.wl=i?Math.min(.14,pg-lw(pg)):.14;n.wr=Math.min(.2,lw(ng))}   /* 글자 기차: 발판 앞 0.14초 ~ 뒤 0.2초만 맞음(공이 실제로 넘을 수 있는 만큼) */
  else if(RW){n.wl=i?Math.min(NEAR,pg-lw(pg)):NEAR;n.wr=lw(ng)}else{n.wl=i?Math.min(NEAR,pg/2):NEAR;n.wr=i+1<live.length?Math.min(NEAR,ng/2):NEAR}})};
 const near=(t,judged)=>{let best=null,bd=9;for(const n of live){if(judged?(!n.k||n.k==='miss'):n.k)continue;const dt=t-n.T;if(dt<-n.wl||dt>n.wr)continue;if(Math.abs(dt)<Math.abs(bd)){bd=dt;best=n}}return [best,best?bd:0]};
 const clean=n=>n.k&&n.k!=='miss'&&!n.multi;                              // 받아 친 음 = 한 번만 쳐서 맞은 음
 const tally=()=>{const c=notes.filter(clean);return {got:c.length,hit:c.filter(n=>Math.abs(n.dt)<=LIVE.JUDGE.good).length}};
 // 쏠림 표본(마디마다 · 난타는 안 넘김): ① 모든 음을 한 번씩만 쳐서 맞았으면 음마다 — 「딱!·좋아」는 add · 「아슬」은 near(뼈대가 같은 쪽으로 이어질 때만 받음)
 //  ② 놓침 · 겹침이 있어도 탭 수 = 음 수이고 차례로 짝지은 쏠림이 고르면(폭 90ms 안) 그 값들 — 많이 늦는 이어폰은 늦은 탭이 다음 음에 붙어 ①로는 영영 안 잡힘
 //  「따라 쳐 보기」 마디는 먼저 seed(첫 쏠림 잡기)로 넘기고, 안 받으면 위와 같이
 const tapLog=[];
 function feed(g){if(g.auto)return;const o=LAT.offset(),ns=g.notes;let ds=null,fit=false;
  if(ns.every(clean))ds=ns.map(n=>n.bias-o);
  else{const tp=tapLog.filter(x=>x>=g.a-.1&&x<g.a+(A&&A.beat&&g.len||BAR)-.1);if(tp.length===ns.length){const sh=tp.map((x,i)=>x-ns[i].T);if(Math.max(...sh)-Math.min(...sh)<=.09&&sh.every(x=>Math.abs(x)<=(A&&A.beat?.2:.3))){ds=sh.map(x=>x-o);fit=true}}}
  if(!ds||(g.kind==='tut'&&LAT.seed&&LAT.seed(ds)))return;
  ds.forEach((d,i)=>{if(fit||ns[i].k!=='near')LAT.add(d);else if(LAT.near)LAT.near(d)})}
 const setCombo=v=>{combo=v;comboEl.textContent=v>=3?v+'번 연속':'';if(A&&A.trn)A.trn.combo(v)};   /* 12-19 검수 G4: 「이어 6」 → 「6번 연속」 */
 const say1=(t,sec)=>{if(A&&A.on)A.hint(t);else paint(t);hintT=performance.now()+sec*1000};       // 띠 오른쪽 작은 글에 잠깐
 const POP={perfect:'딱!',good:'좋아',near:'아슬'};
 const vib=ms=>{try{if(navigator.vibrate&&navigator.userActivation&&navigator.userActivation.hasBeenActive)navigator.vibrate(ms)}catch(e){}};
 function feel(n,k,slow){if(A)return A.feel(n,k,slow);                  // 손맛(12-19 사용자 「탕탕 튕기는 느낌 · 손맛」): 친 점이 눌렸다 튀어 오름(.8 → 1.3 → 1 · 160ms) + 연두 번쩍 한 번 · 딱! 은 둘레 고리가 퍼지며 사라짐 · 진동 딱 18ms · 좋아 · 아슬 10ms
  vib(k==='perfect'?18:10);
  const el=n.el;if(!el)return;el.classList.add('ok',k);const bd=el.querySelector('b');
  bd.animate([{transform:'scale(.8)'},{transform:'scale(1.3)',offset:.4,easing:'ease-out'},{transform:'scale(1)'}],{duration:160,easing:'ease-out'});
  bd.animate([{boxShadow:'0 0 0 6px #c8ff3ee6,0 0 24px 10px #c8ff3e99',filter:'brightness(1.5)'},{boxShadow:'0 0 0 0 #c8ff3e00,0 0 0 0 #c8ff3e00',filter:'brightness(1)'}],{duration:200,easing:'ease-out'});
  if(k==='perfect'){const u=document.createElement('u');el.append(u);u.animate([{transform:'translate(-50%,-50%) scale(1)',opacity:.9},{transform:'translate(-50%,-50%) scale(2.2)',opacity:0}],{duration:180,easing:'ease-out'}).onfinish=()=>u.remove();
   say.animate([{transform:'none'},{transform:'translateY(2px)'},{transform:'none'}],{duration:90})}
  const p=document.createElement('em');p.className='ryPop '+k;p.textContent=slow?'천천히!':POP[k];el.append(p);const top=k==='perfect'?1.25:k==='good'?1.12:1;
  const tx=n.pos<1?'-18px':n.pos>NS-2?'calc(18px - 100%)':'-50%',og=n.pos<1?'0 100%':n.pos>NS-2?'100% 100%':'50% 100%';p.style.transformOrigin=og;   /* 첫 칸 · 끝 칸의 판정 글은 창 안쪽으로 붙임 */
  p.animate([{transform:'translateX('+tx+') scale(.6)',opacity:1,offset:0},{transform:'translateX('+tx+') scale('+top+')',opacity:1,offset:.12},{transform:'translateX('+tx+') scale(1)',opacity:1,offset:.3},{transform:'translateX('+tx+') scale(1)',opacity:1,offset:.73},{transform:'translate('+tx+',-8px) scale(1)',opacity:0,offset:1}],{duration:600}).onfinish=()=>p.remove()}
 // 누른 자국은 언제나 바로 보인다: 창 둘레 연두 빛 + 누른 자리 연두 번쩍(퍼지는 물결은 안 그림) · 창 밖 탭이면 띠에 한 줄
 const edge=v=>flash.animate([{opacity:v},{opacity:0}],{duration:160,easing:'ease-out'});
 const spot=(x,y)=>{if(!x&&!y)return;const r=root.getBoundingClientRect(),d=document.createElement('i');d.className='ryHit';d.style.left=(x-r.left)+'px';d.style.top=(y-r.top)+'px';root.append(d);
  d.animate([{opacity:1},{opacity:0}],{duration:180,easing:'ease-out'}).onfinish=()=>d.remove()};
 stage.tapZone(playEl,ev0=>{
  if(view==='ask'||held)return;
  if(tutWait){const {n}=tutWait,g=tutCur;tutWait=null;tutGot++;tutMiss=0;watch();tapsAll++;retime(g,g.a+hnow()+.02-n.T);g.fed=true;n.k='perfect';n.dt=0;n.end=true;if(A.trn){A.trn.tap(n.T);A.trn.hit(n,g);}kick(g.a);stage.sfx(A.beat?'box':'perfect');edge(1);vib(18);return}   /* 12-22 ④ 기다려 준 장애물: 친 순간부터 다시 흐름(박도 그 자리에서) */
  watch();const ev={t:ev0.t+sh,raw:ev0.raw+sh},dz=!!(A&&A.D);if(!dz)spot(ev0.x,ev0.y);   /* D안: 누른 자리 번쩍은 음에 붙은 탭만(아래) */
  tapLog.push(ev.t+LAT.offset());if(A&&A.trn&&!A.beat)A.trn.tap(ev.t);   /* 글자 기차: 언제 톡 해도 뜀 */
  const quick=ev.t-lastT<.1;lastT=ev.t;                                    /* 0.1초 안 겹쳐 친 것만 「천천히」(8분 두 점을 ±40ms 로 쳐도 사이는 0.15초를 넘음) */
  const [n,dt]=near(ev.t,false);
  if(!n){const [j]=near(ev.t,true);
   if(dz&&(!j||A.run&&ev.t-j.T>NEAR)){if(view!=='listen'&&phase!=='load')tapsAll++;A.off(view==='listen');return}   /* 12-21 D안 헛탭(어느 음의 창에도 안 듦 · 27차 run: 이미 친 음 0.2초 뒤의 탭도 겹침 아닌 헛탭) : 벌 없음 · 다음 음 판정과 무관 · 반응은 회색 작은 점 하나(A.off) */
   edge(.6);if(dz)spot(ev0.x,ev0.y);
   if(j){if(!j.tut&&!j.multi)setCombo(0);j.multi=true;if(j.k==='perfect'){j.k='good';if(j.el)j.el.classList.replace('perfect','good')}say1('천천히!',1)}        // 한 음에 두 번 → 최대 「좋아」 · 받아 친 수에서 뺌
   else if(view==='listen')say1(phase==='load'?'곧 시작해요':pil?'듣고 나서 톡':'듣고 나서 쳐요',1.2);
   else{tapsAll++;const up=live.find(m=>!m.k&&m.T>ev.t);say1(up&&up.T-ev.t<=B?'조금 뒤에':A?(A.run?'장애물 앞에서 톡':'공이 점에 떨어질 때 톡'):'막대가 점에 닿을 때',1)}
   return}
  tapsAll++;if(dz)spot(ev0.x,ev0.y);
  let k=A&&A.beat&&dt>=-.12&&dt<=.06?'perfect':LIVE.judge(dt);if(k==='miss'&&A&&A.run)k='near';if(quick){n.multi=true;if(k==='perfect')k='good'}
  n.k=k;n.dt=dt;n.raw=ev.raw;n.bias=dt+LIVE.lat.offset();
  if(A){if(!n.el){const g=segs.find(x=>x.notes&&x.notes.includes(n));if(g)A.early(g)}}
  else if(!(n.el&&n.el.isConnected)){const g=segs.find(x=>x.notes&&x.notes.includes(n));if(g&&g!==laneSeg)buildLane(g)}   /* 다음 마디 첫 음을 박 줄이 바뀌기 전에(일찍) 쳐도 그 점이 바로 반응하게 */
  if(A&&A.beat){stage.sfx('box');A.trn.tap(ev.t)}else stage.sfx(k==='perfect'?'perfect':'hit');edge(k==='perfect'?1:.7);feel(n,k,quick);
  if(!n.tut)setCombo(quick?0:combo+1)},{wave:false});   // 물결은 원어민 소리만(탭 자국을 물결에 안 그림)

 // ── 그림(귀에 들리는 시계를 읽기만 함) ──
 let off=null;
 // 12-23(사용자 「왜 부드럽지 않고 끊길까」): 자리는 이 화면이 뜨는 시각(ts)으로 셈 — 셈을 시작한 때로 셈하면 컴퓨터가 바쁠 때 한 장마다 움직인 거리가 들쭉날쭉(±30%) · 소리 시계와의 차이는 천천히 맞춤
 const clock=ts=>{const p=performance.now()/1000,a=hnow();if(off===null||Math.abs(a-p-off)>.05)off=a-p;else off+=(a-p-off)*.02;return ts/1000+off};
 let laneSeg=null,curCk=-9,glowOff=0,trkEl=null,phEl=null,phP=null,nxN=null,bpV=1,tkNow=-1,tks=[],laneW=0;
 const X=pos=>((pos+.5)/NS*100).toFixed(2)+'%';
 function buildLane(h){                                                  // 박 줄 = 한 마디(8분 여덟 칸): 칠 음은 큰 점 · 그 밖의 박은 작은 점 · 아래에 덩어리 읽기
  laneSeg=h;lane.textContent='';trkEl=null;tkNow=-1;tks=[];if(!h)return;const hn=h.notes;
  lane.classList.toggle('tight',hn.some((n,i)=>i&&n.pos-hn[i-1].pos<1.5));   /* 8분 이웃 점(채운 점)이 있으면 점을 작게(안 겹치게) */
  const trk=document.createElement('div'),lb=document.createElement('div');trk.className='ryTrk';lb.className='ryLbls';lane.append(trk,lb);
  for(let b=0;b<NS/2;b++)if(!hn.some(n=>Math.abs(n.pos-b*2)<NS/8)){   /* 큰 점과 닿는 작은 박 점은 안 그림 */const t=document.createElement('span');t.className='ryTk';t.dataset.b=b;t.style.left=X(b*2);trk.append(t);tks.push(t)}
  for(const n of hn){const el=document.createElement('span');el.className='ryN'+(n.k&&n.k!=='miss'?' ok '+n.k:n.sunk?' miss':'');el.style.left=X(n.pos);el.innerHTML='<b></b>';trk.append(el);n.el=el}
  phEl=document.createElement('i');phEl.className='ryPh';trk.append(phEl);trkEl=trk;nxN=null;
  const grp=(txt,a,b,rest)=>{const g=document.createElement('div');g.className='ryLbl'+(rest?' rest':'');g.style.flexGrow=b-a;g.textContent=txt;lb.append(g)};
  const w=(h.w||h.who)==='pa'?'pa':'me',vc=P.ns?Math.min(NS,Math.ceil(P[w].len/(B/2))):8,sx=w==='pa'?paSl:meSl,sl=sx||[0],kcs=LIVE.koChunks?LIVE.koChunks(o.key,w):[];sl.forEach((a,i)=>{const c=s[w].chunks[i];grp(sx?c.sound||kcs[i]||c.ko:s[w].sound||(w==='pa'?koPa:koMe),a,i+1<sl.length?sl[i+1]:vc)});if(vc<NS)grp('',vc,NS,true);
  const over=g=>g.scrollWidth>g.clientWidth+1||g.scrollHeight>g.clientHeight+1;
  for(const g of [...lb.children]){if(over(g))g.classList.add('sm');const r=g.nextSibling;   /* 그래도 넘치면(목소리가 일찍 끝나 좁은 덩어리 · 375px) 뒤 빈 칸(rest)을 한 칸씩 빌려 씀 */
   while(over(g)&&r&&r.classList.contains('rest')&&+r.style.flexGrow>0){g.style.flexGrow=+g.style.flexGrow+1;r.style.flexGrow=+r.style.flexGrow-1}
   if(over(g))g.classList.add('xs')}   /* 12-19 검수 G1: 덩어리 읽기는 한 줄(중간에서 안 끊김) — 그래도 넘치면 한 단 더 작게 */
  laneW=trk.clientWidth;
  // 12-19 검수 G1: 16칸 박 줄의 점 지름 = 가장 가까운 이웃 점 사이 ÷ 1.28(박 튕김 최대) · 최대 28px — 튕길 때도 이웃 점과 안 닿게(375px 에서 점이 겹쳐 보였음)
  if(NS>8){const gap=hn.reduce((m,n,i)=>i?Math.min(m,n.pos-hn[i-1].pos):m,NS);lane.style.setProperty('--dd',Math.max(12,Math.min(28,Math.floor(gap*laneW/NS/1.28)))+'px')}}
 // 말 판 = 지금 칸의 문장 하나(듣는 · 치는 칸은 그 사람 말 · 따라 쳐 보기는 점 모양의 말 · 들어가기는 첫 상대 말 · 끝은 그대로)
 //  지금 덩어리만 밝게: 보라 막대 = 원어민이 말하는 중 · 연두 막대 = 내가 칠 덩어리
 function light(seg,ci){curCk=ci;const tut=seg.kind==='tut',w=seg.who==='pa'||seg.who==='me'?seg.who:tut?seg.w:seg.who==='in'?'pa':curW;use(w);
  const lis=seg.kind==='listen',off=seg.who==='end'||seg.who==='in';
  rows.forEach((r,i)=>{const on=!off&&(ci===-1||ci===i);r.classList.toggle('on',on&&lis);r.classList.toggle('hit',on&&!lis)})}
 function show(seg){
  view=seg.kind==='listen'?'listen':'hit';const tut=seg.kind==='tut';
  root.dataset.view=view;root.dataset.who=seg.who;root.dataset.tw=seg.w||'';root.classList.toggle('hide',!!seg.hide);
  const fin=seg.who==='end',tl=fin||A?tally():null,low=fin&&tl.got<P.taps/2;
  root.classList.toggle('fin',pil&&fin);if(pil&&fin)endEl.textContent=tl.got?'익히기 끝 · '+tl.got+'번 쳤어요':'익히기 끝';   /* 단계 이름(박에 맞춰 익히기)은 위 줄에 있으니 「익히기 끝」만 · 전체 이름은 375 에서 넘침(390px) */
  if(fin&&A&&A.beat&&phase==='song')result();
  if(A)return A.show(seg,fin,A.beat?(tl.got?'':'다음엔 쿵에 맞춰 톡'):low&&plays<2?(tl.got?'박에 맞춰 '+tl.got+'번':'이번엔 듣기만 했어요'):pil||P.bc?'익히기 끝 · '+(tl.got?'박에 맞춰 '+tl.got+'번':'다음엔 박에 맞춰 톡'):!low?'잘했어요':tl.got?'박이 아직 낯설어요':'이번엔 듣기만 했어요');
  if(pil)return showPil(seg,tut,fin);
  guide.textContent=tut?'막대가 점에 닿을 때 화면 어디든 톡 · 점수는 안 매겨요':'';   /* 치는 칸은 띠가 · 듣는 칸은 예고 줄이 같은 말을 함(12-21 같은 말 두 번 뺌) */
  if(view==='hit')setState('tap',tut?'톡':seg.who==='pa'?'상대 말 따라 · 톡':MT+' · 톡',tut?tutSub(seg):seg.hide?'글 없이':'');   /* 12-19 검수 Y1: 띠 글 하나로 누구 말인지 · 오른쪽 작은 글은 판정 한 줄 자리 */
  else setState('listen','듣기',seg.who==='pa'?'상대 말':seg.who==='me'?MT:seg.who==='in'?'곧 시작해요':!low?'잘했어요':tl.got?'박이 아직 낯설어요':'이번엔 듣기만 했어요');
  showTail(seg,tut,fin)}
 // 시범 띠 글(12-19 검수 · 1~2초에 할 일): 듣는 칸 「들어요」 · 내 차례 「톡 · 말해요」 · 상대 말 같이(첫날부터) 「같이 톡 · 말해요」 · 끝 = 띠 대신 「연습 끝 · n번 쳤어요」 한 줄
 function showPil(seg,tut,fin){
  if(fin){setState(null,'','');guide.textContent=''}
  else if(view==='hit'){setState('tap',tut?'톡':seg.who==='pa'?'상대 말 따라 · 톡':MT+' · 톡',tut?tutSub(seg):seg.hide?'글 없이':'');   /* 12-19 검수 Y1: 「같이 톡 · 말해요」(누구와?) → 누구 말인지 띠 글 하나로 */
   guide.textContent=tut?'막대가 점에 닿을 때 화면 어디든 톡 · 점수는 안 매겨요':''}   /* 치는 칸 안내는 띠 한 줄로(12-21 같은 말 두 번 뺌) */
  else{setState('listen','들어요',seg.who==='pa'?'상대 말':seg.who==='me'?MT:'곧 시작해요');
   guide.textContent=''}   /* 예고 줄(「다음 · … 톡」)과 뜻이 겹쳐 뺌(12-21) */
  showTail(seg,tut,fin)}
 const tutSub=seg=>'따라 쳐 보기 · '+(seg.w==='pa'?'상대 말':MT);   /* 따라 쳐 보기: 지금 점이 누구 말 모양인지 */
 function showTail(seg,tut,fin){
  // 예고 줄(한 마디 앞): 「다음 · 상대 말을 따라 말하며 톡」/「다음 · 내 대답 말하며 톡」 · 곡의 첫 상대 말 치는 마디 앞은 크게(big · Y1)
  cue.textContent=tut?'곡과 같은 자리예요 · 두 번 맞히면 바로 곡':seg.cue||'';cue.classList.remove('soon');cue.classList.toggle('big',!tut&&!!seg.big);
  // 묶음 진행(4칸)
  {const b=tut?-1:fin?4:seg.blk;[...blkEl.children].forEach((x,i)=>{if(i<4){x.classList.toggle('f',i<b);x.classList.toggle('now',i===b)}});blkEl.lastChild.textContent=tut?'':fin?'끝':(b+1)+' / 4'}
  if(!(A&&A.beat))hintT=0;light(seg,-1);   /* 구름 판: 아래 글은 제 시간만 뜨고 사라짐(12-25 검수) */
  if(seg.who==='pa'||seg.who==='me')stage.wave.native(vw[seg.who],seg.a-PRE-sh);else stage.wave.clear();
  if(view==='hit'||seg.who==='end'||seg.who==='in'){stage.glow(null);glowOff=0}else{stage.glow('native');glowOff=seg.a+seg.vend}}   // 창 둘레: 원어민 소리가 나는 동안 보라 · 내 차례 연두
 let shown=null,done=false;
 const r0=(a,pos)=>a+(Math.ceil(pos-1e-6)-4)*B/2;                         // 고리가 나타나는 8분 박 = 음 앞 네 번째 8분 박(16분 음이면 그 뒤 8분 박에서 셈)
 const vb=(g,i)=>g.kind==='listen'||(i&&segs[i-1].kind!=='listen')?g.a:g.a-B;   // 듣기 → 치기로 바뀌는 화면은 첫 박 1박 앞에서 켜짐
 // 다시 시작(멈췄다 이어 하기 · 따라 쳐 보기 다시): 그 칸부터 뒤를 새 시각으로 옮기고 그 칸들의 판정을 비움
 function retime(g,na){const d=na-g.a;for(const x of segs.slice(segs.indexOf(g))){x.a+=d;x.fed=x.swept=false;for(const n of x.notes||[]){n.T+=d;n.R0+=d;n.k=n.dt=null;n.end=n.multi=n.sunk=false;n.el=null}}
  setWin();shown=null;buildLane(null);if(A)A.reset(g);setCombo(0);lead=g}
 let outEl=null,mvT=0,errN=0,lead=null,dbgT=0;const dbgEl=Q.get('dbg')?(root.classList.add('dbg'),root.appendChild(Object.assign(document.createElement('div'),{className:'ryDbg'}))):null;
 function frame(ts){
  if(done||stage.aborted||!root.isConnected)return;
  requestAnimationFrame(frame);
  try{step(ts)}catch(err){if(!errN++)console.error('연습 판 그림 오류',err)}}   /* 한 프레임이 틀어져도 고리가 서지 않게 */
 function step(ts){
  {const pz=!!stage.paused||!!outEl;if(pz!==held)(pz?hold:unhold)()}      /* 뼈대의 멈춤 길(stage.paused) — onPause/onResume 가 먼저 부르지만 없는 뼈대에서도 돌게 한 번 더 살핌 */
  if(held||!segs.length)return;
  let now=clock(ts)+.008;
  if(BCR&&phase==='tut'&&tutCur&&!tutWait&&tutMiss>=(A.beat?(tutGot<2?0:2):A.trn?1:3)){const n=tutCur.notes.find(n=>!n.k);const e=A.trn?0:.08;if(n&&now>=n.T-e){tutWait={n,fz:n.T-e};stage.beat.stop();skipOn()}}   /* 12-22 ④ 세 번 놓치면 공이 장애물 앞에서 기다림(박 소리도 멈춤 · 톡 하면 다시) */
  // 박 판: 치기 반 박 앞부터 음악을 비워 톡 소리가 들어갈 자리를 냄(원어민 목소리가 남아 있으면 안 비움)
  if(A&&A.beat&&!tutWait&&(phase==='tut'||phase==='song'))for(const n of live){const d=n.T-B-cnow();if(n.bell===n.T||n.k||d>.15)continue;n.bell=n.T;if(d<-.03||live.some(m=>m.T<n.T-.03&&m.T>n.T-2.05*B))continue;
   const i=segs.findIndex(g=>g.notes&&g.notes.includes(n)),pv=segs[i-1],v=phase==='song'&&songH&&songH.gain;if(v&&!(pv&&pv.who==='pa'&&pv.a+pv.vend>n.T-B/2)){v.setTargetAtTime(.35,n.T-B/2-sh,.02);v.setTargetAtTime(1,n.T-.08-sh,.02)}}
  if(tutWait)now=tutWait.fz;R.fnow=now;                                       /* 시험: 이 프레임이 그린 시각 */
  let si=0;while(si+1<segs.length&&now>=vb(segs[si+1],si+1))si++;
  if(lead){const li=segs.indexOf(lead);if(li>si)si=li;else lead=null}                          /* 다시 시작한 마디는 첫 박을 기다리는 동안에도 그 마디 화면 */
  const seg=segs[si];if(seg!==shown){shown=seg;show(seg)}
  if(hintT&&performance.now()>hintT){hintT=0;if(A&&A.on)A.hint('');else paint(stS)}
  if(LAT.settle&&(phase==='tut'||phase==='gap'||phase==='song'&&view==='listen'))LAT.settle();   /* 출력 지연이 자리 잡았으면 듣기 칸 · 따라 쳐 보기에서만 갈아 넣음(치는 칸에선 그대로 · 판정 시계도 같은 값) */
  if(dbgEl&&performance.now()-dbgT>500){dbgT=performance.now();const c=ctx,ms=x=>Math.round(x*1000),sm=LAT.samples?LAT.samples().length:0,f=LAT.feel;   // ?dbg=1: 화면을 찍어 보낼 수 있게 시계 보정 값을 아주 작게
   dbgEl.textContent='지연 '+ms(LAT.out)+'ms(출력 '+ms(+c.outputLatency||0)+' · 기본 '+ms(+c.baseLatency||0)+') · 보정 '+ms(LAT.offset())+'ms · 출처 '+(f?'맞춘 값 A '+f.A:sm>=4?'내 탭 '+sm+'개':'없음(표본 '+sm+')')+' · 그림 늦춤 '+ms(LAT.vis())+'ms'+(LAT.first!=null?' · 처음 '+ms(LAT.first)+(LAT.upd!=null?' → '+ms(LAT.upd)+'ms('+LAT.updAt.toFixed(1)+'초)':LAT.cand!=null?' → 자리 잡음 '+ms(LAT.cand):' · 자리 잡는 중')+(LAT.src?' · '+LAT.src:''):'')}
  if(glowOff&&now>glowOff){glowOff=0;stage.glow(null)}
  for(const n of live){if(n.end)continue;if(now-n.T<=n.wr)continue;
   n.end=true;if(!n.k){n.k='miss';n.sinkT=n.R0+Math.ceil((n.T+n.wr-n.R0)/(B/2)+1e-6)*B/2;if(!n.tut)setCombo(0);else if(!n.demo)tutMiss++}   /* 놓침이 보이는 것은 창이 닫힌 뒤 첫 8분 박(박 아닌 곳에 움직임 없음) */
  }
  for(const n of live)if(n.k==='miss'&&!n.sunk&&now>=n.sinkT){n.sunk=true;if(n.el)n.el.classList.add('miss')}
  for(const g of segs)if(g.notes&&g.notes.length&&!g.fed&&now>g.notes[g.notes.length-1].T+Math.max(NEAR,g.notes[g.notes.length-1].wr||0)+.02){g.fed=true;feed(g)}   /* 27차: run 은 늦은 창이 0.3초라 그 창이 닫힌 뒤 */   // 쏠림 표본은 마디가 끝날 때 한꺼번에
  let mov=false;
  if(!reminded&&tapsAll===0&&notes.length>1&&notes[1].k==='miss'&&notes[0].k==='miss'){reminded=true;say1(A?(A.D?(A.run?(A.how||'공이 장애물 앞에 오면 화면을 톡'):'공이 원에 닿을 때 화면을 톡'):'공이 점에 떨어질 때 화면을 톡'):'화면을 톡',A&&A.beat?8:2.4);guide.textContent='막대가 점에 닿을 때 화면 어디든 톡'}
  if(A)mov=A.frame(now);   /* 12-21 시안 A: 문장 · 점 · 공 · 이름표 · 둘레 색을 한 곳에서 */
  else{
  // 박 줄: 듣는 동안은 다음에 칠 마디를 회색으로 미리 · 앞 마디의 마지막 음이 끝난 뒤(늦어도 새 마디 0.1박 앞)에 갈아 끼움
  //  12-21 「지금 이 문장만」: 듣는 칸 다음에 칠 말이 다른 사람 말이면(마지막 묶음 상대 말 듣기 → 내 차례) 미리 보기 대신 지금 들리는 말의 점 자리 · 발음을 회색으로(채점 없는 그림뿐 · 치는 화면이 되면 바로 갈아 끼움)
  let want=view==='hit'?seg:null;for(let j=si+1;!want&&j<segs.length;j++)if(segs[j].kind!=='listen')want=segs[j];
  if(view==='listen'&&want&&(seg.who==='pa'||seg.who==='me')&&want.who!==seg.who){const ref=segs.find(g=>g.kind==='hit'&&g.who===seg.who);
   if(ref)want=seg.pv||(seg.pv={kind:'pv',who:seg.who,a:seg.a,pvw:1,notes:ref.notes.map(n=>({pos:n.pos,ci:n.ci,T:seg.a+n.T-ref.a}))})}
  if(want!==laneSeg&&(!laneSeg||!want||laneSeg.pvw||laneSeg.notes.every(n=>n.end||n.k)||now>=want.a-.1*B))buildLane(want);
  lane.classList.toggle('pre',view!=='hit'||laneSeg!==seg&&now<seg.a-B);
  if(seg.kind==='hit'&&seg.who==='me'&&!seg.swept&&seg.notes.every(n=>n.end)){seg.swept=true;             // 한 마디를 다 받음 → 내 대답 줄의 연두 막대가 한 번 훑음
   if(seg.notes.every(n=>n.k==='perfect'||n.k==='good'))for(const r of rows)r.animate([{boxShadow:'inset 4px 0 0 #fff'},{boxShadow:'inset 4px 0 0 #c8ff3e'}],{duration:240})}
  // 재생 막대(12-19 2차 · 사용자 「동그라미는 완전 아니다 · 전혀 안 맞아」 → 고리 없앰): 세로 연두 선이 박 줄을 왼→오로 한 칸(BAR)에 일정한 속도로 지나가고, 점에 닿는 순간 = 그 음 시각.
  //  자리 = 박 줄의 그 칸 시작(laneSeg.a)부터 8분 몇 칸째(점 자리 X(pos) 와 같은 눈금) · 칸이 바뀌면 왼쪽에서 다시 · 듣는 동안(미리 보는 박 줄)은 회색으로 같은 박을 셈.
  //  다음에 칠 점 하나만 밝은 연두(nx) · 나머지 칠 점은 흐린 연두 테.
  if(trkEl&&laneSeg){const q=(now-laneSeg.a)/(B/2),p=((q+.5)%NS+NS)%NS-.5;phEl.style.left=X(p);mov=p!==phP;phP=p;phEl.classList.toggle('pv',now<laneSeg.a-B/4);   /* 박 줄이 다음 칸을 미리 보이는 동안 막대는 회색(그 칸 음이 아직 아님) */
   let nx=null;for(const n of laneSeg.notes)if(!n.k&&now-n.T<=n.wr&&(!nx||n.T<nx.T))nx=n;
   if(nx!==nxN){if(nxN&&nxN.el)nxN.el.classList.remove('nx');nxN=nx;if(nx&&nx.el)nx.el.classList.add('nx')}}
  // 박마다 튕김: 4분 박 순간 박 줄의 모든 점이 1 → 1.18 → 1(120ms · 마디 첫 박은 1.28) — 같은 시계
  {const q=Math.floor((now-seg.a)/B+1e-6),x=(now-seg.a-q*B)/BOUNCE_S,amp=((q%4)+4)%4?.18:.28,v=x<1?1+amp*(x<.2?1-(1-x/.2)**2:(1-(x-.2)/.8)**2):1;
   if(v!==bpV){bpV=v;lane.style.setProperty('--bp',v.toFixed(3))}}
  cue.classList.toggle('soon',!!seg.cue&&now>=seg.a+BAR-2*B);                                                /* 마디 끝 두 박: 예고가 연두로 */
  // 작은 박 점: 지금 박이 밝아짐(곡의 박 시계)
  {const bi=now>=seg.a?Math.floor((now-seg.a)/B)%(NS/2):-1;if(bi!==tkNow){tkNow=bi;for(const t of lane.querySelectorAll('.ryTk'))t.classList.toggle('now',+t.dataset.b===bi)}}
  // 말 판: 지금 소리 나는 덩어리
  if(seg.who==='me'||seg.who==='pa'){const sl=seg.who==='me'?meSl:paSl;if(sl){let ci=0;sl.forEach((x,i)=>{if(now>=seg.a+x*B/2-.08)ci=i});if(now<seg.a-.08)ci=-1;if(ci!==curCk)light(seg,ci)}}
  }
  // 따라 쳐 보기에서 고리가 3초 넘게(+ 소리가 귀에 닿는 시간) 안 움직이면 스스로 다시 시작
  if(phase==='tut'&&!tutWait){const pn=performance.now();if(mov||!mvT)mvT=pn;else if(pn-mvT>(3+cnow()-hnow())*1000){mvT=pn;if(ctx.state!=='running')ctx.resume().catch(()=>{});restartTut()}}}
 requestAnimationFrame(frame);

 // ── 따라 쳐 보기(처음 하는 사람 · 곡 빠르기의 박 소리만 · 그 곡 첫 묶음과 같은 점 자리) → 박을 이어서 곡 ──
 const tq=Q.get('tut'),tutOn=tq!=null?tq==='1':LIVE.tutFirst?LIVE.tutFirst(o.key):!LIVE.order.some(LIVE.rec.learned);   /* 12-21 LIVE.tutFirst = 다른 기록으로 가름(영어판 lab/live_en 이 줌 · 일본어 무대엔 없음) */
 let T0=cnow()+.3+PRE,tutCur=null,songH=null;
 // 소리를 내 시각에 맞춰 걸기: 박 소리(뼈대 반주)는 박 자리 a 에서 가장 가까운 다음 박부터 · 곡은 지금 자리(또는 그 마디)부터 이어서
 const kick=(a,quiet)=>{watch();let r=a-sh;while(r<ctx.currentTime+.05)r+=B;stage.beat.start(P.bpm,{at:r,quiet:!!quiet})};
 const tail=pos=>{const sr=mix.sampleRate,i0=Math.round(pos*sr),ob=ctx.createBuffer(mix.numberOfChannels,mix.length-i0,sr),f=Math.round(.01*sr);
  for(let c=0;c<mix.numberOfChannels;c++){const d=ob.getChannelData(c);d.set(mix.getChannelData(c).subarray(i0));for(let k=0;k<f&&k<d.length;k++)d[k]*=k/f}return ob};
 function playFrom(fromP){const sr=mix.sampleRate,pos=Math.round(Math.max(fromP,cnow()+.08-(T0-PRE))*sr)/sr;if(pos>=mix.duration-.05)return;
  if(P.direct&&P.endT){const sp=Math.max(0,pos-PRE),s0=sp+P.off,len=P.endT-s0;if(len>.05)songH=stage.audio.playBuf(mix,{when:T0+sp-sh,off:s0,len,fade:.8,glow:false,wave:false});return}   /* 12-22 시편 긴 곡: 곡 안 자리부터 · 길이만큼(복사본 없음 · 속도 그대로) */
  if(P.direct){const sp=Math.max(0,pos-PRE);songH=stage.audio.playBuf(sp>0?tail(sp):mix,{when:T0+sp-sh,glow:false,wave:false});return}   /* 곡 시각 sp = 판 시각 T0+sp */
  stage.audio.playBuf(pos>0?tail(pos):mix,{when:T0-PRE+pos-sh,glow:false,wave:false})}
 function restartTut(){if(!tutCur)return;const at=cnow()+.35;retime(tutCur,at+2*B);kick(at)}
 function restartSong(h0){const ss=segs.filter(g=>g.kind!=='tut'),h=h0||hnow();let i=ss.length-1;while(i>0&&ss[i].a>h)i--;while(i>0&&ss[i].kind!=='listen'&&!ss[i].lis0)i--;   // 그 마디(치는 마디였으면 바로 앞 「내 대답 듣기」 마디)를 처음부터
  const g=ss[i],na=cnow()+.4+PRE;T0+=na-g.a;R.T0=T0;retime(g,na);R.first=T0+P.first;kick(na,true);playFrom(g.p)}
 // 멈춤: 소리 · 박 · 내 시계가 선다 → 이어 하기: 하던 마디를 처음부터
 function hold(){if(held)return;watch();held=true;cH=ctx.currentTime+sh;stage.audio.stop();stage.beat.stop();stage.glow(null)}
 function unhold(){if(!held||outEl)return;watch();held=false;stuck=0;mvT=0;if(phase==='tut')restartTut();else if(phase==='gap')T0=cnow()+.5+PRE;else if(phase==='song')restartSong()}
 // 12-23 글자 기차: 공 5개를 다 씀 → 곡을 멈추고 고름. 다시 하기 = 곡 처음부터(같은 칸들을 새 시각으로 · 판정을 비움 → 끊긴 판은 안 셈) · 생명 없이 = 그 칸 앞 듣는 칸부터
 function ranOut(){if(outEl||done||stage.aborted||!root.isConnected||phase!=='song')return;hold();
  outEl=document.createElement('div');outEl.className='tnOut';outEl.innerHTML='<b>'+(A.beat?'하트를 다 썼어요':'공을 다 썼어요')+'</b><p>'+(LIVE.train.tx(o.key).OUT||LIVE.train.tx(o.key).TIP)+'</p><button type="button" class="btnMain">다시 하기</button><button type="button" class="btnSub">'+(A.beat?'놓쳐도 끝까지 하기':'공 걱정 없이 끝까지')+'</button>';root.append(outEl);
  const shut=()=>{outEl.remove();outEl=null;watch();held=false;stuck=0},t=performance.now(),ok=()=>!stage.paused&&performance.now()-t>400;   /* 치던 손이 단추를 누르지 않게 0.4초 */
  outEl.children[2].onclick=()=>{if(!ok())return;shut();tapsAll=0;lastT=-9;A.trn.lives();const g=segs.find(x=>x.kind!=='tut'),na=cnow()+.4+PRE;T0+=na-g.a;R.T0=T0;retime(g,na);R.first=T0+P.first;kick(na,true);playFrom(0)};
  outEl.children[3].onclick=()=>{if(!ok())return;A.trn.lives(true);const h=hnow();shut();restartSong(h)}}
 // 박 판 끝(12-24 사용자 「맨 마지막에 게임 점수를 보여주고 · 각 문장 표시하고 몇 번 들었어요」): 점수 · 딴 것 · 두 문장마다 들은 횟수(문장 = 두 구문이 이어진 칸 · 부분 = 구문만 나온 횟수) · 누를 때까지 기다림
 let resEl=null,resGo=null;
 function result(){if(resEl||!resGo)return;const n=A.trn.total(),c=A.trn.stat,m=A.trn.sum,NM=LIVE.train.tx(o.key).NM||[],BK='live_best_'+o.key,old=+localStorage.getItem(BK)||0,up=n>old;if(up)localStorage.setItem(BK,n);
  const row=w=>{const N=D.chunks[w].length,full=D.cells.filter(x=>(x.kind==='L'||D.tn.sv&&x.kind==='S')&&x.who===w&&new Set(x.ck.map(k=>k[0])).size===N).length,part=Object.values(D.counts).filter(x=>x.w===w).reduce((q,x)=>q+x.hear+(D.tn.sv?x.say:0),0)-full*N;
   return '<li><b lang="'+(D.lang||'ja')+'">'+esc(D.text[w])+'</b><span>'+esc((w==='A'?koPa:koMe)||D.ko[w])+'</span><em>문장 <u>'+full+'번</u> '+(part>0?'· 부분 <u>'+part+'번</u> ':'')+'들었어요</em></li>'};
  resEl=document.createElement('div');resEl.className='tnRs';
  resEl.innerHTML='<p>내 점수</p><strong>0</strong><small'+(up?' class="up"':'')+'>'+(up?'새 최고 기록!':'최고 기록 '+old+'점')+' · 만점 '+A.trn.max+'점</small><div class="g">'+[['coin','<i class="c"></i>',NM[0]],['hi','<i class="c hi"></i>',NM[1]],['en',LIVE.train.BUG,NM[2]]].filter(x=>m[x[0]]).map(x=>'<span>'+x[1]+'<b>'+c[x[0]]+'<u>/'+m[x[0]]+'</u></b>'+(x[2]?'<em>'+x[2]+'</em>':'')+'</span>').join('')+'</div><ul>'+(D.chunks.A?row('A'):'')+row('B')+'</ul><div class="b"><button type="button" class="btnSub">한 번 더</button><button type="button" class="btnMain">다음</button></div>';
  root.append(resEl);const el=resEl.children[1],t0=performance.now(),d=Math.min(1200,300+n*10);(function f(){const q=Math.min(1,(performance.now()-t0)/d);el.textContent=Math.round(n*(1-(1-q)**2));if(q<1)requestAnimationFrame(f);else el.animate([{transform:'scale(1.25)'},{transform:'none'}],{duration:260,easing:'ease-out'})})();
  const go=v=>()=>{if(performance.now()-t0<500)return;const g=resGo;resGo=null;resEl.remove();resEl=null;stage.audio.stop();g(v)},[ag,nx]=resEl.querySelectorAll('button');
  resEl.addEventListener('pointerdown',e=>e.stopPropagation());ag.onclick=go('again');nx.onclick=go('next');if(Q.get('auto'))setTimeout(()=>nx.click(),600)}
 // 소리 시계가 다시 흐르기 시작함 → 그동안 화면 시계로 이어 간 자리에 소리를 다시 맞춤
 resync=()=>{if(held)return;if(phase==='tut'&&tutCur)kick(tutCur.a);else if(phase==='song'){stage.audio.stop();playFrom(0)}};
 if(stage.onPause&&stage.onResume){stage.onPause(hold);stage.onResume(unhold)}
 if(tutOn){const at=cnow()+.35,fb=w=>P.bars.find(b=>b.kind==='hit'&&b.who===w&&(!(A&&A.beat)||b.notes.length)),tb=[];kick(at);      // 박 소리 두 번 뒤 첫 마디
  // 12-19 검수 Y1: 첫 마디는 상대 말 점 모양(곡도 상대 말부터 침) · 나머지는 내 대답 점 모양 — w = 누구 말 모양인지(박 줄 읽기 · 말풍선 · 띠 작은 글)
  const dm=A&&A.run&&!A.beat?1:0;   /* 27차 run: 따라 쳐 보기 앞 한 마디 = 시범(장애물 둘 · 공이 저절로 넘음 · 판정 · 횟수와 무관) */
  if(dm){const a=at+2*B;segs.push({kind:'tut',who:'tut',w:'pa',a,demo:true,fed:true,notes:fb('pa').notes.slice(0,A.beat?4:2).map(n=>({pos:n.pos,ci:n.ci,T:a+n.rel,R0:r0(a,n.pos),tut:true,demo:true}))})}
  for(let i=0;i<4;i++){const a=at+2*B+(i+dm)*BAR,w=A&&A.beat?'pa':BCR?(i%2?'me':'pa'):i?'me':'pa';   /* 12-22 ④ bc: 원어민 · 나 번갈아(두 번째 시도에도 보라 장애물) */tb.push({kind:'tut',who:'tut',w,a,notes:fb(w).notes.map(n=>({pos:n.pos,ci:n.ci,T:a+n.rel,R0:r0(a,n.pos),tut:true}))})}
  segs.push(...tb);for(const t of tb)live.push(...t.notes);setWin();phase='tut';
  // 두 점 맞히면 바로 곡. 판단은 귀에 들리는 시계로(출력 지연이 커도 탭이 도착한 뒤에 봄) · 한 마디의 창이 다 닫히면 다음 마디
  let used=0;
  for(const t of tb){used++;tutCur=t;const need=Math.min(2,t.notes.length),okN=()=>A&&A.beat?tb.reduce((q,x)=>q+x.notes.filter(clean).length,0)>=3||tutGot>=4:t.notes.filter(clean).length>=need;   /* 박 판: 처음 두 번은 기차가 기다려 주고 · 그다음 한 번을 박에 맞게 치면 곡으로(기다려 준 것이 네 번이어도) */
   while(!okN()&&!tutSkip&&(held||tutWait||hnow()<t.notes[t.notes.length-1].T+(A&&A.trn?.3:NEAR)+.03))if(!await stage.wait(.03))return;
   if(okN()||tutSkip)break;
   if(A&&A.D&&t===tb[0]&&!tapsAll&&!tb.paAgain){tb.paAgain=true;const nb=tb[1],a=nb.a,w='pa',x={kind:'tut',who:'tut',w,a,notes:fb(w).notes.map(n=>({pos:n.pos,ci:n.ci,T:a+n.rel,R0:r0(a,n.pos),tut:true}))};retime(nb,a+BAR);segs.splice(segs.indexOf(nb),0,x);tb.splice(1,0,x);live.push(...x.notes);setWin()}   /* 26차: 선생님 줄을 한 번도 안 치면 한 번 되풀이 */
   if(A&&A.D&&t===tb[tb.length-1]&&!tapsAll){const a=t.a+BAR,tw=A.beat?'pa':'me',x={kind:'tut',who:'tut',w:tw,a,notes:fb(tw).notes.map(n=>({pos:n.pos,ci:n.ci,T:a+n.rel,R0:r0(a,n.pos),tut:true}))};tb.push(x);segs.push(x);live.push(...x.notes);setWin()}}   /* 검수 🟡4(D안): 한 번도 안 쳤으면 곡으로 안 넘어감 — 한 마디 더 */
  R.tutBars=used;R.tutSkip=tutSkip;phase='gap';tutCur=null;tutWait=null;if(skipEl)skipEl.remove();
  for(const t of tb.slice(used)){segs.splice(segs.indexOf(t),1);for(const n of t.notes)live.splice(live.indexOf(n),1)}
  T0=tutSkip?cnow()+.4+PRE:tb[used-1].a+BAR;   /* 「그냥 시작」 = 곧바로 곡 */
 while(T0-PRE<cnow()+.06)T0+=B;                     // 곡은 다음 마디 첫 박에(예약이 늦었으면 박 단위로 미룸 — 박은 안 끊김)
  if(!await atT(()=>T0-.32))return;}
 // ── 곡: 이어 붙인 소리를 한 번에 예약 · 반주는 곡 안에 있으므로 뼈대 박은 소리 없이 시계만 ──
 let plays=0,sayAlong=0,sayPa=0,res=null;
 for(;;){plays++;if(A&&!A.on)A.vis(true);
  while(T0-PRE<cnow()+.02)T0+=B;
  kick(T0,true);R.T0=T0;
  for(const b of P.bars){const g=Object.assign({},b,{a:T0+b.p,notes:(b.notes||[]).map(n=>({pos:n.pos,ci:n.ci,T:T0+b.p+n.rel,R0:r0(T0+b.p,n.pos)}))});segs.push(g);if(!g.auto){notes.push(...g.notes);live.push(...g.notes)}}   /* auto = 듣는 칸: 공만 튀고 판정 없음 */
  setWin();R.first=T0+P.first;phase='song';if(A&&A.trn)A.trn.lives();playFrom(0);
  const resP=A&&A.beat?new Promise(r=>{resGo=r}):null,ended=atT(()=>T0+P.sec+.15+LIVE.lat.out+Math.max(0,LIVE.lat.offset()));
  if(!await(resP?Promise.race([ended,resP]):ended)||stage.aborted)return;   // 곡 끝 = 귀에 다 들린 뒤(출력 지연만큼 더 기다림)
  phase='ask';
  res=tally();{const sa=segs.filter(g=>g.kind==='hit'&&!g.auto&&g.notes.some(clean));sayAlong+=sa.length;sayPa+=sa.filter(g=>g.who==='pa').length}
  if(tapsAll>=8&&res.got/P.taps<.2)LIVE.lat.reset();        // 거의 못 맞힌 판(난타 · 보정 틀어짐) → 쏠림 보정을 0 으로
  if(resP){result();const v=await Promise.race([resP,stage.wait(1e6).then(()=>null)]);if(!v||stage.aborted)return;if(v!=='again')break;
   segs.length=0;live.length=0;notes.length=0;tapsAll=0;lastT=-9;shown=null;reminded=true;A.reset();setCombo(0);T0=cnow()+.4+PRE;continue}
  if(res.got>=P.taps/2||plays>1)break;
  // 절반 아래(하나도 안 쳤거나 난타): 「한 번 더」를 권함(한 번만 · 넘어가도 됨)
  segs.length=0;live.length=0;buildLane(null);if(A){A.vis(false);A.reset()}stage.wave.clear();stage.glow(null);setCombo(0);
  view='ask';root.dataset.view='ask';root.dataset.who='';root.classList.remove('hide','fin');rows.forEach(r=>r.classList.remove('on','hit'));
  setState('pick','한 번 더?',res.got+' / '+P.taps);cue.textContent='';guide.textContent='';
  ask.firstChild.textContent=!tapsAll?'이번엔 치지 않았어요 · '+(A?(A.D?(A.run?A.say||'공이 장애물 앞에 오면':'공이 원에 닿을 때'):'공이 점에 떨어질 때'):'막대가 점에 닿을 때')+' 화면 어디든 톡 치면 돼요':notes.filter(n=>n.multi).length>P.taps/2?(A&&A.say?'한 칸에 한 번만 쳐요 · ':'한 점에 한 번만 쳐요 · ')+(A?(A.D?(A.run?A.say||'공이 장애물 앞에 오면':'공이 원에 닿을 때'):'공이 점에 떨어질 때'):'막대가 점에 닿을 때')+' 톡':'받아 친 박 '+res.got+' / '+P.taps+' · 한 번 더 하면 손에 붙어요';
  ask.hidden=false;feelTop(true);
  const pickd=await Promise.race([new Promise(r=>{ask.children[1].onclick=()=>r('again');ask.children[2].onclick=()=>r('skip')}),stage.wait(1e6).then(()=>null)]);
  if(!pickd||stage.aborted)return;ask.hidden=true;feelTop(false);
  if(pickd==='skip')break;
  if(!BEDQ&&P.drill){const g=bedTurn(o.key);if(g!==gNow){setState('listen','듣기','소리를 불러와요');try{song=await stage.audio.load(bedSrc(D,g));mix=assemble(ctx,song,P);gNow=g}catch(err){}if(stage.aborted)return}R.beds.push(gNow)}   // 「한 번 더」도 다른 장르로(못 받으면 듣던 곡 그대로)
  notes.length=0;tapsAll=0;lastT=-9;shown=null;reminded=true;setState('listen','듣기','한 번 더');
  T0=cnow()+.4+PRE}
 done=true;phase='end';
 return {ok:true,first:[],taps:res.got,hit:res.hit,of:P.taps,reps:P.reps*plays,beats:P.beats*plays,sayAlong,sayPa,again:plays>1,meWave:null}}});
})();
