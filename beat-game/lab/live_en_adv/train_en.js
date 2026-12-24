/* 고급 영어 · 구름 기차 박 판(쌓기 곡) — train_en.js   12-24 시범(adv-01-01 · ?tn=1) → 12-24 2권: 자료로 켬
   공통 파일은 고치지 않고 본편이 연 접점만 씀(0fd8276 · 4137be6): LIVE.bcKeys(쌓기 곡 자료를 이 무대가 줌 · drillKeys 가 있어도 그 열쇠는 켜지고 R 화면) · bcPlan(D,g,key) · 음수 kt · LIVE.trainTx(안내 글)
   곡 · 박 자료 = 작곡 담당 make_bc_en.py pack 이 떠 준 BC_FILES(같은 꼴 · keys['<쌍 열쇠>_bc'] · 나눈 쌍은 '<쌍 열쇠>_A_bc' · '_B_bc') · 곡 = lab/drill/<files.basshouse>
   쌍 → 곡 고르기는 자료가 정함(songs(쌍) = 그 쌍의 곡 열쇠들 · 없으면 [] → adv.js 가 14칸 곡으로 · 그것도 없으면 리듬 단계 없음)
   켜기: g_rally 가 보는 쌓기 곡 표(LIVE.bcKeys 가 돌려준 한 객체 LIVEMAP)에 「지금 도는 쌓기 판」의 곡만 넣었다가 판이 끝나면 뺌 → 같은 쌍의 14칸 판(골라서 · 익숙한 쌍)은 그대로 14칸
     adv.js 가 L._runMod('rally',{key:곡 열쇠, sent:쌍 문장, stack:true, …}) 로 부름 · ?tn=0 이면 쌓기 곡을 안 씀
   자료 손질(en):
    - kw: g_train 은 kw 에 있는 낱말만 소리 시각 자리에 놓음(나머지는 앞 낱말에 붙음) → 모든 낱말 시작을 넣고(동전 없음 = null),
      동전 칸은 그 낱말이 단원 자료 stress 에서 강세(대문자)일 때만 남김(12-24 사용자 결정 ③ · 덩어리 머리 동전은 ck 가 줌)
    - 글자 크기 · 빠르기(J · FJ · spd): 덩어리끼리 겹침 ≤ 4px · 강세 낱말 글자와 제 소리 자리(= 동전) 차 ≤ 14px 인 가장 큰 글자(g_train spots · lay 와 같은 셈)
    - lang = 'en'(끝 화면 문장)
   구름 글자는 고정폭 글꼴(body.enTn 동안만 · 도트 글꼴 아님) — g_train 은 글자 칸 폭이 모두 FJ 라고 셈하므로 영어도 고정폭이면 셈과 그림이 맞음 */
(function(){'use strict';
const L=window.LIVE,Q=new URLSearchParams(location.search);if(!L)return;
const OFF=Q.get('tn')==='0',BC_FILES=['en_bc_adv.json'];   /* 12-24 두 권 64쌍 쌓기 곡(작곡 담당 bc_adv_vol12.json 새 단원 + stack/bc_adv_stack.json U1~U3 을 합친 사본 · 나눈 곡 _A/_B) */   /* 작곡 담당이 새 묶음 파일을 주면 여기에 이름을 더함(없는 파일은 404 가 되므로 있는 것만) */
document.head.append(Object.assign(document.createElement('style'),{textContent:'body.enTn .bt.tn .rdS .rdG{font-family:ui-monospace,"Roboto Mono","DejaVu Sans Mono",Menlo,Consolas,monospace;font-weight:600}'}));
// 안내 글(g_train TB 를 덮음 · 화면 말 ko/ja)
const TXT={ko:{WHEN:'동전이 공 위에 올 때',HOW:'동전이 공 위에 오면 톡!<br>동전은 힘주는 소리(강세)에 있어요 · 위쪽 구름은 치지 말고 같이 말해요<small>놓치면 하트 반 칸 · 10번이면 끝</small>',HI:'높은 동전은 두 번 톡톡 · +3',EN:'적이 와요 · 톡, 뛰어서 밟으면 +2',FIRST:'괜찮아요 · 다음엔 톡, 뛰어요',NM:['동전 1점','높은 동전 3점','밟은 적 2점'],HEART:'놓치거나 부딪히면 하트 반 칸 · 10번이면 끝',BACK:'5번 연달아! 하트 +1',OUT:'동전을 놓치거나 적에 부딪히면 하트 반 칸<br>5번 연달아 맞히면 하트 하나가 돌아와요',HOP:'동전이 공 위에 오면 톡',TIP:'동전이 공 위에 오면 톡',DEMO:''},
 ja:{WHEN:'コインがボールの上に来たら',HOW:'コインがボールの上に来たらタップ！<br>コインは強く言う音（強勢）にあります · 上の雲はタップせず一緒に言いましょう<small>逃すとハート半分 · 10回でおわり</small>',HI:'高いコインは2回タップ · +3',EN:'敵が来ます · タップでジャンプして踏むと +2',FIRST:'大丈夫 · 次はタップでジャンプ',NM:['コイン 1点','高いコイン 3点','踏んだ敵 2点'],HEART:'逃したりぶつかったりするとハート半分 · 10回でおわり',BACK:'5回連続！ハート +1',OUT:'コインを逃したり敵にぶつかったりするとハート半分<br>5回連続で取るとハートが1つ戻ります',HOP:'コインがボールの上に来たらタップ',TIP:'コインがボールの上に来たらタップ',DEMO:''}};
const ui=()=>window.LIVE_ADV&&LIVE_ADV.ui==='ja'?'ja':'ko';
Object.defineProperty(L,'trainTx',{configurable:true,get:()=>document.body.classList.contains('enTn')?TXT[ui()]:undefined});
const wordsOf=t=>[...t.matchAll(/\S+/g)].map(m=>m.index);
const pairOf=sk=>sk.replace(/_[AB]$/,'');
// 덩어리 글 → 강세 낱말 첫 글자 번호들(단원 자료 stress 「AN-y-thing FUN」 · 대문자 토막이 있는 낱말 · I 하나는 강세 아님)
function stressed(k,t){const S=L.sent(pairOf(k));if(!S)return null;const c=[...S.pa.chunks,...S.me.chunks].find(c=>c.jp.trim()===t.trim());if(!c||!c.stress)return null;
 const tk=c.stress.trim().split(/\s+/),ws=wordsOf(t);if(tk.length!==ws.length)return null;
 return new Set(ws.filter((_,i)=>tk[i].split('-').some(s=>s.length>1&&s===s.toUpperCase()&&/[A-Z]/.test(s))))}
function en(k,D){const tn=D.tn,E=D.eighth_s;D.lang='en';if(!tn||D.__en)return D;D.__en=1;
 for(const t in tn.kt){const st=stressed(k,t),m=new Map((tn.kw[t]||[]).map(([q,i])=>[i,q]));tn.kw[t]=wordsOf(t).filter(i=>i>0).map(i=>[m.get(i)!=null&&st&&st.has(i)?m.get(i):null,i])}
 const k0=t=>Math.min(0,tn.kt[t][0]);   /* g_train v20 kt0 와 같음(음수 = pickup) */
 const spots=(t,FJ,spd)=>{const W=new Set(tn.kw[t].map(w=>w[1]));let a=0,x=0;return [...t].map((_,i)=>{if(W.has(i)){x=Math.max(x+(i-a)*FJ,(tn.kt[t][i]-k0(t))*spd);a=i}return x+(i-a)*FJ})};
 const fit=(J,FJ,spd)=>{let ov=0,lag=0;for(const c of D.cells){if(!c.ck||!c.ck.length)continue;const snd=c.ck.map((q,i)=>q[1]*E+c.heads[i].err_ms/1000);
   c.ck.forEach(([t],i)=>{const p=spots(t,FJ,spd),hs=stressed(k,t)||new Set();for(const j of hs)lag=Math.max(lag,Math.abs(p[j]-(tn.kt[t][j]-k0(t))*spd));
    if(i+1<snd.length)ov=Math.max(ov,26+p[p.length-1]+J/2+14-((snd[i+1]+k0(c.ck[i+1][0])-snd[i]-k0(t))*spd-4))})}return {ov,lag}};
 const C=[[24,14,345],[22,13,345],[24,14,400],[22,13,400],[20,12,400],[18,11,400]];let pick=C[C.length-1];
 for(const [J,FJ,spd] of C){const r=fit(J,FJ,spd);if(r.ov<=4&&r.lag<=14){pick=[J,FJ,spd];break}}
 [tn.J,tn.FJ,tn.spd]=pick;D.fit=Object.assign({J:pick[0],FJ:pick[1],spd:pick[2]},fit(...pick));return D}
// 쌓기 곡 자료 전부(손질 전 · 곡 열쇠 → 자료) — 받을 수 있는 파일만 · 못 받으면 빈 표(쌓기 곡 없이 돎)
let ALL=null;const ok=D=>D&&D.mode==='backchain'&&Array.isArray(D.cells)&&D.cells.length&&D.files&&D.files.basshouse;
const all=()=>ALL||(ALL=OFF?Promise.resolve({}):Promise.all(BC_FILES.map(f=>fetch(f+'?v=4').then(r=>r.ok?r.json():{keys:{}}).catch(()=>({keys:{}}))))
 .then(js=>{const o={};for(const j of js)for(const x in j.keys||{})if(/_bc$/.test(x)&&ok(j.keys[x]))o[x.replace(/_bc$/,'')]=j.keys[x];return o}));
let SONGS={};
const songs=k=>Object.keys(SONGS).filter(sk=>pairOf(sk)===k).sort();
const LIVEMAP={};   /* g_rally 가 붙잡는 표(같은 객체) — 도는 판의 곡만 들어 있음 */
L.bcKeys=()=>all().then(()=>LIVEMAP);
const arm=sk=>{LIVEMAP[sk+'_bc']=en(sk,SONGS[sk])};
const disarm=sk=>{delete LIVEMAP[sk+'_bc']};
// 리듬 판 입구: o.stack 이면 그 곡을 표에 넣고(LIVE.bcLoad · 영어 무대는 boot 를 안 거치므로) 판 동안 고정폭 글꼴 · 끝나면 뺌
const RUN=L._runMod;
L._runMod=async function(name,o){if(name!=='rally'||!o||!o.stack||!SONGS[o.key])return RUN.apply(this,arguments);
 arm(o.key);try{await L.bcLoad()}catch(e){}document.body.classList.add('enTn');
 try{return await RUN.apply(this,arguments)}finally{document.body.classList.remove('enTn');disarm(o.key)}};
/* 12-24 박에서 26ms 넘게 어긋난 덩어리 머리는 치는 자리에서 뺌(작곡 담당 listen 칸 ck_notap = 머리 번호들 · 구름 글은 그대로)
   g_train v21 beats() 는 ck_notap 을 안 읽고 머리를 빼는 칸도 없음(hi 는 「위 구름 = 같이 말하기」라 뜻이 다름) → g_rally 가 부르는 LIVE.train.beats(안정 이름)를
   이 무대 쌓기 곡(LIVEMAP 에 든 곡)일 때만 감싸서 그 머리 자리(ck[i][1])를 한 번씩 뺌 · 낱말 동전(머리 뒤 자리)은 그대로 · 다른 무대 곡은 손대지 않음 */
const T0=L.train&&L.train.beats;
const notap=c=>Array.isArray(c.ck_notap)?c.ck_notap:(c.heads||[]).map((h,i)=>h&&Math.abs(h.err_ms||0)>26?i:-1).filter(i=>i>=0);   /* 자료에 ck_notap 이 없으면(시범 adv-01-01) 같은 26ms 규칙으로 */
if(T0)L.train.beats=function(key,c){const r=T0.apply(this,arguments);if(!LIVEMAP[key+'_bc']||!c||!c.ck)return r;const nt=notap(c);if(!nt.length)return r;
 const out=r.slice();for(const i of nt){const q=c.ck[i];if(!q)continue;const j=out.indexOf(q[1]);if(j>=0)out.splice(j,1)}return out};
/* 시험용: 곡 하나의 치는 자리 전부(칸 시작 · 박 위치 · 원어민 첫소리와의 차 ms) — 판 밖에서 g_train 표를 그 곡으로 잠깐 바꿨다가 되돌림 */
function taps(sk){if(!SONGS[sk]||!L.train)return null;const had=LIVEMAP[sk+'_bc'];arm(sk);L.train.use(sk);const D=SONGS[sk],E=D.eighth_s,tn=D.tn,out=[];
 try{for(const c of D.cells){if(c.kind!=='L'||!c.ck)continue;for(const x of L.train.beats(sk,c)){let err=null;
   c.ck.forEach(([t,sl],i)=>{const h=(c.heads[i]||{}).err_ms||0;if(Math.abs(sl-x)<1e-6)err=h;else for(const [q,ci] of tn.kw[t]||[])if(q!=null&&Math.abs(sl+q-x)<1e-6)err=Math.round((tn.kt[t][ci]-q*E)*1000+h)});
   out.push({t:c.t0+x*E,slot:x,cell:c.i,err})}}}finally{if(!had)disarm(sk)}return out.sort((a,b)=>a.t-b.t)}
const ready=all().then(m=>{SONGS=m;return m});
window.EN_TRAIN={ready,songs,taps,sec:sk=>SONGS[sk]?Math.round(SONGS[sk].dur+10):0,song:sk=>SONGS[sk]||null};
})();
