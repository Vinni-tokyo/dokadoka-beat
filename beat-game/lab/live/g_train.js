/* 라이브 무대 · 「글자 기차」(12-23 사용자 「공과 문자가 같은 땅 높이 · 글자가 기차처럼 달려오고 공이 뛰어넘거나 밟고 간다」 · 「정통으로 받치면 공이 터진다 · 생명 5개」 · 「점프 자리는 정하지 않고 기차가 음악에 맞춰 제때 나오게」) — 2권 5장 시범 · 12-23 2장에도(말 배치가 더 촘촘함)
   g_rally.js 의 makeD 가 부름. 여기는 그림(칸 자리 · 공 움직임 · 남은 공)만 — 곡 · 치는 자리 · 판정 · 횟수는 g_rally.js 그대로. ?train=1 아무 문장이나 켬 · ?train=0 끔.
   기차: 덩어리 = 칸, 한 문장 = 이어진 칸들. 모든 칸 머리는 「그 덩어리 첫소리(박 격자 + heads.err_ms) + LAG」에 공에 닿음. 공은 화면의 한 자리에 서 있고 기차가 한 속도로 달려옴(톡은 높이만 바꿈).
     글이 소리보다 길면 그 곡의 글자를 조금 줄이거나 곡 전체 속도를 올림(size).
   공: 톡 = 언제든 뜀(공중에서는 다시 안 뜀). 칸 머리(뒤 칸은 낮은 턱)가 닿는 순간 넘을 높이면 삶 · 아니면 머리에 눌려 있다가 그 음 판정 창이 끝나면 깨짐(그 사이 톡이 「맞음」이면 뛰어올라 삶 → 「맞음인데 깨짐」 없음).
     첫소리 사이가 NEAR2 초보다 가까운 덩어리는 턱 없이 이어짐. 곡 하나에 공 5개 · 한 문장에서 많아야 하나 · 다 쓰면 「공을 다 썼어요」(멈춤과 다시 걸기는 g_rally.js). */
(function(){'use strict';
const Q=new URLSearchParams(location.search).get('train'),R=11.25,GAP=6,LAGN=.15,LAGB=-.04,NEAR2=.45,PAD=19,LIP=14,LIPW=14,LIVES=5,BACK=5,HOP=16;
// 12-24 2권 모든 장: 글자 시각 · 낱말 동전 · 높은 동전 · 적 · 글자 크기 = 곡 자료 bc_all.json 의 tn(onbeat/tn.py 가 셈). tn 이 있는 곡 = 박 판
const tn=k=>LIVE.bcTn&&LIVE.bcTn(k),on=k=>Q==='0'?false:Q==='1'||!!tn(k)||/^duo-n4-0[25]-0[1-4]$/.test(k);
// 「박 판」(12-23 사용자 「박에 탭핑하는 것이 제일 중요 · 박에 맞출 필요가 없으면 장애물 넘기 게임이고 음악은 배경일 뿐」): 지금은 2권 2장 첫 곡만. ?beat=1/0
//  12-24 듣기 중심: 원어민 칸은 공이 저절로 튀고 기차를 넘음 · 내 차례에 구문 첫소리(4분 박)만 침 · 박에 맞은 톡에만 공이 뜀 · 벗어난 톡 = 안 뜀 + 「빨라요/늦어요」 + 연속 끊김
const BQ=new URLSearchParams(location.search).get('beat'),beat=k=>BQ==='0'?false:!!tn(k);
// 12-24 저녁(사용자 「혼자 기차를 뛰어올라가네 · 정확한 손맛이 없어 · 리듬 천국 영상을 봐」 → 영상을 틀어 재 봄 · 문서 RHYTHM_FEEL_2026-12-24.md):
//  ① 안 누르면 공은 아무것도 안 함(원어민 기차는 위 선로로 지나감) ② 기차 머리가 닿는 때 = 치는 박(LAGB) ③ 톡 = 한 장 만에 기차 위로 튀고 그 뒤는 중력 ④ 「땡」 한 박 앞(g_rally.js) · 그때 공이 웅크림 ⑤ 판정 글 없이 소리와 몸짓으로(빨라요/늦어요만)
// 12-24 밤(사용자 「원하는 박에 내가 탭핑을 할테니 그 박에 맞게끔 아래 기차를 배치해봐」 → 「박 정하기」 화면에서 두 번 침 · 143번 · 157번): 원어민이 말하는 동안 매 박에 치고 · 내 차례(소리 없음)에는 안 치고 말함 · 처음 두 칸은 듣기만 · 두 번 다 박보다 58ms 이름(흔들림 32 · 42ms)
//  → 아래 선로 = 치는 박마다 기차 한 칸(글 없음) · 위 선로 = 말(원어민 보라 · 나 연두) · 기차 머리는 박보다 0.04초 먼저 닿음(LAGB) · TAPS = 말하는 사람+단계 → 칸 처음부터 칠 박 수(두 기록에서 절반 넘게 친 박)
//  12-25 밤(사용자 「바닥에 기차는 없어도 될 것 같아」 → 「구름의 아주 시작 부분, 구문 발화 시작점에 동전을 심어 놓고 점프해서 치도록 · 맞추면 동전이 위로 튀어오르고 그 동전이 내 점수」): 치는 자리 = 원어민 구문의 첫소리 하나씩 · 처음 두 칸은 듣기만
//  12-24(사용자 「코치라노 · 세이카츠 각각 시작 위치에 동전」 · 「구름 속 대사는 음원과 거의 같은 순서로 · 노래방 정도의 정확도」): KT = 덩어리 → 글자마다 [구문 첫소리부터 그 글자 모음이 울리는 때(초)] (음원을 재서 씀 · 한자는 첫 읽는 소리)
//   · KW = 덩어리 안에서 뒤 낱말이 시작하는 [칸 자리(8분), 글자 번호] — 生(せ .470초) · 日(に .468초)가 둘째 박(.473초)과 0.005초 안
let KT={},KW={},KG={},HI={},EN={},FJ=30,TZ={J:30,spd:300};/* 첫 곡 = 「원어민 = 톡 · 나 = 말」만: 높은 동전 · 적 · 하트를 뺌(끝 화면까지 간 곡이 하나도 없는 사람) · 무대가 정하려면 LIVE.trainCalm(곡 열쇠) → 참/거짓 · 시험용 ?calm=0/1 */
let CALM=false;const calm=k=>{const q=new URLSearchParams(location.search).get('calm');if(q)return q==='1';if(LIVE.trainCalm)return !!LIVE.trainCalm(k);return beat(k)&&!Object.keys(localStorage).some(x=>x.startsWith('live_best_'))};
const use=k=>{const d=tn(k);if(d){CALM=calm(k);KT=d.kt;KW=d.kw;KG=d.kg||{};HI=CALM?{}:d.hi;EN=CALM?{}:d.en;FJ=d.FJ;TZ={J:d.J,spd:d.spd}}},hiOf=c=>c.kind==='L'&&HI[c.i];
const beats=(key,c)=>c.kind!=='L'||c.i<2?[]:c.ck.filter((k,i)=>hiOf(c)!==i).flatMap(k=>[k[1],...(KW[k[0]]||[]).filter(w=>w[0]!=null).map(w=>k[1]+w[0])]);
// 글자 가운데 자리(px · 첫 글자 = 0): 낱말 첫 글자만 소리 자리(= 동전 바로 위) · 낱말 안은 붙여 씀(12-24 사용자 「니혼고는 니에 동전만 · 단어는 묶어 줘 · 음절을 다 잘라 놓을 필요 없어」)
const kt0=t=>Math.min(0,(KT[t]||[0])[0]);   /* 첫 글자가 박보다 앞서는 말(영어의 약한 첫소리)만 음수 · 일본어 곡은 늘 0 */
const spots=(txt,spd)=>{const k0=kt0(txt);let a=0,x=0;return [...txt].map((c,i)=>{const w=(KW[txt]||[]).find(w=>w[1]===i);if(w){x=Math.max(x+(i-a)*FJ,(KT[txt][i]-k0)*spd);a=i}return x+(i-a)*FJ})};
//  12-25(사용자 「점프가 너무 낮고 무거워 · 기차 앞에서만 높이 뛰는 것도 어색해」): 점프는 하나뿐 — 언제 눌러도 높이 JH 가 같음. 그래서 아래 기차를 낮게(HB) · 살고 깨짐은 높이가 아니라 박 판정으로만
//  12-25 밤(사용자 「뛰어오르는 반응이 느려 · 여전히 무겁게 느껴져」 · 「기차 위에 장애물은 없애죠」): 오름 UT 초(전 0.22) · 꼭대기에서 떠 있다가 DT 초에 내려옴 · 떠 있을 때 · 깨진 동안 누른 톡에도 바로 뜀 · 굴뚝 · 신호등 없앰
const JH=72,UT=.11,DT=.27,GD=2*JH/DT/DT;
//  동전: 구름 앞머리 아래쪽에 반쯤 박힘 · 그 구문 첫소리에 공 바로 위에 옴 · 동전 밑 = 땅 위 BX(뛴 공의 머리 97 보다 아래) · 구름 왼쪽 끝 = 동전 가운데에서 CX 앞
const BX=84,BW=34,CX=26,NT0=.02,JH2=172,GD2=1500,HX=183,CHG=8,ENV=40,ENT=.33;   /* 이중 점프: 꼭대기 172 · 높은 동전 밑 = 땅 위 186 · 에너지 한 칸 = 8초 · 적은 땅보다 1초 40px 더 빨리 기어옴 · 적이 공에 닿는 때 = 박 + 0.33초 */
const BUG='<svg viewBox="0 0 36 28" width="36" height="28"><path class="f1" d="M8 22v5M20 22v5"/><path class="f2" d="M14 22v5M27 22v5"/><path d="M10 7 6 2M17 6l0-5" class="an"/><path d="M3 23C3 11 9 5 17 5s16 6 16 18z" fill="#35c4d0"/><circle cx="10" cy="14" r="4" fill="#fff"/><circle cx="19" cy="14" r="4" fill="#fff"/><circle cx="9" cy="15" r="2" fill="#111"/><circle cx="18" cy="15" r="2" fill="#111"/></svg>';   /* NT0: 동전 · 글자 가운데가 공 위에 오는 때 = 소리 + 0.02초 */
const DIR=((document.currentScript||{}).src||'').replace(/[^/]*$/,'');   /* 다른 무대(영어) 폴더에서 불러도 이 파일 옆의 css */
let cssP;const css=()=>cssP=cssP||new Promise(r=>{const l=document.createElement('link');l.id='tnCss';l.rel='stylesheet';l.onload=l.onerror=r;l.href=DIR+'g_train.css?v=18';document.head.append(l)});
// 칸마다 첫소리(칸 시작부터 초) · 듣는 칸은 같은 단계 말하기 칸의 값
const sound=(D,cell,E)=>{const c=D.cells[cell],s=c.kind==='L'&&D.cells.find(x=>x.kind==='S'&&x.who===c.who&&x.stage===c.stage)||c;return c.ck.map((k,i)=>k[1]*E+((s.heads&&s.heads[i]||{}).err_ms||0)/1000)};
const joined=(snd,i)=>i>0&&snd[i]-snd[i-1]<NEAR2;                // 앞 덩어리에 턱 없이 붙는 칸
// 한 곡에 속도 하나 · 글자 크기 하나(따라 쳐 보기부터 끝까지 같음): 턱 있는 칸이 모두 제 첫소리에 닿을 수 있는 가장 느린 속도와 가장 큰 글자. 240 · 300 = 1초 60장 화면에서 한 장에 4 · 5px
//  sets = [[덩어리 글], [첫소리]] · 칸 폭 = 글자 수 × 크기 + PAD(g_train.css 의 안쪽 여백 + 둘레)
const size=(sets,J0)=>{const fit=(J,spd)=>sets.every(([ck,snd])=>{let x=0;return ck.every((c,i)=>{const j=!i||joined(snd,i),at=(snd[i]-snd[0])*spd,ok=j||x<=at;if(!j)x=at;x+=c.length*J+PAD+GAP;return ok})});
 for(const [spd,min] of [[240,28],[300,24]])for(let J=J0;J>=min;J--)if(fit(J,spd))return {J,spd};return {J:24,spd:300}};
// 칸 자리(base = 칸 시작 자리): 첫 칸과 턱 있는 칸의 머리 = 제 첫소리 + LAG 에 공 오른쪽 끝에 닿음 · 앞 칸은 그 머리까지 늘여 이어 붙임 · 턱 없는 칸은 바로 뒤에
/* 뜻 = 그 일본어 낱말 바로 위 가운데(12-24 사용자: 오른쪽 끝에 몰리면 오른쪽 낱말의 뜻으로 오해) · KG = 낱말마다 나눈 뜻('' = 앞 낱말과 한 묶음) · 못 나누는 말은 구름 가운데 */
const gloss=(k,txt,p,W)=>{if(!k||!k.classList.contains('rdK'))return;const ko=k._ko??=k.textContent,c=[...txt],kg=KG[txt],at=[0,...(KW[txt]||[]).map(w=>w[1]).sort((a,b)=>a-b)],gr=[];
 if(kg)kg.forEach((t,i)=>{if(t)gr.push([t,at[i]])});else gr.push([ko,0]);
 k.innerHTML='';const bs=gr.map(([t],i)=>{const b=document.createElement('b');b.textContent=t;if(i)k.append(' ');k.append(b);return b}),ws=bs.map(b=>b.getBoundingClientRect().width),x=[];
 gr.forEach(([,a],i)=>{const z=(i+1<gr.length?gr[i+1][1]:c.length)-1;x[i]=Math.max(i?x[i-1]+ws[i-1]+6:8,CX+(p[a]+p[z])/2-ws[i]/2)});
 for(let i=gr.length-1,r=W-8;i>=0;i--){x[i]=Math.max(4,Math.min(x[i],r-ws[i]));r=x[i]-6}
 bs.forEach((b,i)=>b.style.left=x[i].toFixed(1)+'px')};
const lay=(base,snd,ks,spd,bt)=>{if(bt)return snd.map((x,i)=>{const j=ks[i].firstChild,gs=[...j.querySelectorAll('.rdG')],p=spots(j.textContent,spd),full=CX+p[p.length-1]+TZ.J/2+14,k0=kt0(j.textContent),room=i+1<snd.length?(snd[i+1]+kt0(ks[i+1].firstChild.textContent)-x-k0)*spd-4:1e9;
  gs.forEach((e,n)=>{e.style.left=(CX+p[n]-TZ.J/2).toFixed(1)+'px'});j.style.width=Math.min(full,room).toFixed(1)+'px';j.classList.toggle('nr',full+18>room);gloss(ks[i].querySelector('.rdK'),j.textContent,p,Math.min(full,room));return base+(x+k0+NT0)*spd-CX});const LAG=bt?0:LAGN;const xs=[];ks.forEach(k=>{k.firstChild.style.minWidth=''});
 ks.forEach((k,i)=>{const e=i?xs[i-1]+ks[i-1].getBoundingClientRect().width+GAP:-1e9,x=i&&joined(snd,i)?e:Math.max(e,base+(snd[i]+LAG)*spd+R);
  if(i&&x>e+.5)ks[i-1].firstChild.style.minWidth=(x-GAP-xs[i-1]).toFixed(1)+'px';xs.push(x)});return xs};
// 공: v = {segs, inst, B(4분), ball, bb, bu, box, view, anc, H(), sparks, vib, out()} · tap(t) 톡 · hit(n) 그 톡이 맞은 음 · frame(now)
function make(v){
 const I=g=>{const it=v.inst.get(g);return it&&it.bt||it};   /* 박 판의 부딪히는 칸 = 아래 선로의 박 칸(it.bt) */
 const {B,ball,bb,bu,box,view}=v,BT=!!v.beat,LAG=BT?LAGB:LAGN,E=B/2,UP=66,LOW=40,D1=.2,D2=.16,G2=2*LOW/D2/D2;let G1=BT?2*JH/UT/UT:2*UP/D1/D1;const LP=BT?0:LIP,got=n=>BT&&n.k&&n.k!=='miss';   /* 땅에서 뜀 = 높이 66 · 0.4초(지붕 48 을 겨우 넘음) · 지붕에서 = 40 · 0.32초 — 발판보다 0.15초 넘게 일찍 뛰면 기차가 닿기 전에 내려와 부딪힘(12-23 사용자 「너무 높이 뛰어 멀리서 탭해도 되니 박자에 맞출 필요가 없다」) */
 let S,OB=[],st=new Map(),en=0,enT=null,enV='',told2=false,told3=false,ebOn=false,cells=[],K=[],W=[],NT=[],TT=[],pulse=-1,rdy=false,warm=null,offT=-1e9,taps=[],soft=new Set(),last='',t0=0,SPD=200,life=LIVES,free=BT&&CALM,lost=new Set(),gaveOut=false,told=false,lastTap=-9,mash=false;

 const reset=()=>{S=null;taps=[];last=''};reset();
 const lf=document.createElement('div');lf.className='tnL';box.append(lf);
 const cb=document.createElement('b');cb.className='tnC';box.append(cb);
 const total=()=>K.filter(k=>k.br&&k.C.g.kind!=='tut').length+OB.reduce((q,o)=>q+(st.get(o.id)==='k'?o.w:0),0),score=()=>{const n=total();cb.innerHTML=n?'<i></i>'+n:'';return n};const eb=document.createElement('div');eb.className='tnE';eb.innerHTML='<svg viewBox="0 0 14 16" width="14" height="16"><path d="M2 8l5-5 5 5M2 14l5-5 5 5"/></svg><i><b></b></i><i><b></b></i>';if(BT){cb.classList.add('sc');box.append(eb)}
 const combo=n=>{if(!BT)cb.textContent=n>=3?n+'번 연속':'';if(!BT&&n>=3)cb.animate([{transform:'scale(1.18)'},{transform:'none'}],{duration:140,easing:'ease-out'})
  if(n&&n%BACK===0&&life>0&&life<LIVES&&!free){life=Math.min(LIVES,life+1);paint();if(!told3&&phaseSong()){told3=true;v.tip('b')}lf.children[Math.ceil(life)-1].animate([{transform:'scale(0)'},{transform:'scale(1.9)',boxShadow:'0 0 16px #fff',offset:.5},{transform:'none'}],{duration:480,easing:'ease-out'})}};   /* 12-23 칠 곳이 1.6배로 늘어서: 5번 연속이면 터진 공 하나가 돌아옴 */
 const paint=()=>{lf.hidden=free;lf.innerHTML=Array.from({length:LIVES},(_,i)=>'<i'+(i+1<=life?'':i<life?' class="h"':' class="x"')+'></i>').join('')};paint();
 const lives=fr=>{life=LIVES;free=BT&&CALM||!!fr;lost=new Set();gaveOut=told=told2=false;st.clear();en=0;paint()};if(BT)lf.classList.add('ht');
 const clean=n=>n.k&&n.k!=='miss'&&!n.multi;
 function build(t0_,spd){t0=t0_;SPD=spd;cells=[];K=[];let pT=-9;
  for(const g of v.segs){const it=I(g);if(!it||!g.notes||!g.notes.length||g.auto)continue;
   const F=it.xs,end=F[F.length-1]+it.ws[F.length-1],C={g,it,F:F[0],end,A:g.a+it.snd[0]+LAG,te:t0+(end+R)/SPD,lips:[]};
   F.forEach((f,i)=>{const A=g.a+it.snd[i]+LAG,j=!BT&&joined(it.snd,i),n=BT?g.notes[i]:g.notes.find(n=>n.ci===i),run=BT&&n&&n.T-pT<2.05*B,lip=BT?run:!!i;if(BT&&n)pT=n.T;if(lip&&!j&&!BT)C.lips.push(f);if(!j&&n)K.push({t:A,F:f,lip,run,n,C,i})});
   if(BT)for(const o of it.el.querySelectorAll('.tnX'))o.remove();
   cells.push(C)}
  OB=[];if(BT)for(const g of v.segs){if(g.cell==null||g.who!=='pa')continue;const it=v.inst.get(g),h=HI[g.cell],z=EN[g.cell];if(!it)continue;
   if(h!=null&&it.ks[h]){it.ks[h].classList.add('hi');const T=g.a+it.ck[h][1]*E,e=document.createElement('i');e.className='tnX hi';e.style.left=((T-t0+NT0)*SPD).toFixed(1)+'px';it.el.append(e);OB.push({id:'h'+g.cell,hi:1,n:{T},C:{g},x:e,w:3,by:HX+3})}
   if(z!=null){const T=g.a+z*E,e=document.createElement('i');e.className='tnN';e.innerHTML=BUG;ball.parentNode.append(e);OB.push({id:'e'+g.cell,n:{T},T:T+ENT,C:{g},x:e,w:2})}}
  for(const o of OB){const s=st.get(o.id);if(s==='k')o.x.classList.add('br')}
  if(BT)for(const k of K){const e=document.createElement('i');e.className='tnX';e.style.left=((k.n.T-t0+NT0)*SPD).toFixed(1)+'px';k.C.it.el.append(e);k.x=e;k.br=!!k.n.k&&k.n.k!=='miss';if(k.br)e.classList.add('br')}   /* 띠를 다시 지어도 이미 딴 동전은 그대로 */
  // 박 자리 W: 치는 음마다 하나(발판 · g_rally.js) + 나머지 4분 박(땅 위 작은 점 · 치는 음에서 0.6박 안은 뺌) — 공은 W 마다 바닥에 닿음(12-23 사용자 「리듬에 맞춰 탭핑하는 느낌이 없어」)
  W=[];const ns=[];for(const g of v.segs)if(!g.auto)for(const n of g.notes||[])ns.push(n.T);
  v.segs.forEach((g,i)=>{if(g.who==='end')return;const z=v.segs[i+1]?v.segs[i+1].a:g.a+4*B;for(let t=g.a;t<z-E;t+=B)if(!ns.some(x=>Math.abs(x-t)<.6*B)){const w={t};W.push(w);if(BT)continue;const on=cells.find(c=>t>c.A-.05&&t<c.te+.05);if(on&&t>on.te-.12)continue;
   let C=cells[0];for(const c of cells)if(c.A<t)C=c;if(!C)continue;w.el=document.createElement('i');w.el.className='tnB'+(on?' up':'');w.el.style.left=((t-t0)*SPD).toFixed(1)+'px';C.it.el.append(w.el)}});
  for(const t of ns)W.push({t,n:1});W.sort((a,b)=>a.t-b.t);NT=ns.sort((a,b)=>a-b);TT=[];for(const g of v.segs)if(!g.auto&&!g.demo)for(const n of g.notes||[])TT.push(n.T);
  if(BT)for(const g of v.segs)for(const n of g.notes||[])if(n.el)n.el.hidden=true}
 // 가로 자리(띠): 화면에서 늘 같은 곳 → 기차는 언제나 한 속도로 달려옴(12-23 사용자 「열차 속도는 일정해야 해」)
 const path=t=>(t-t0)*SPD;
 // R-.01 = 앞머리에 막 닿은 순간의 셈 오차를 「올라탐」으로 안 봄(안 눌렀는데 저절로 올라타던 것)
 // 공 밑의 높이(둥근 공이 네모 모서리를 타고 넘는 꼴까지)
 function floor(x){if(BT)return 0;   /* 박 판: 밟을 것이 없음 */const H=v.H();let f=0;const r=(l,z,top)=>{const d=x<l?l-x:x>z?x-z:0;if(d<R-.01)f=Math.max(f,top-R+Math.sqrt(R*R-d*d))};
  for(const C of cells)if(x>C.F-R&&x<C.end+R){r(C.F,C.end,H);for(const l of C.lips)r(l,l+LIPW,H+LP)}return f}
 const at=t=>path(t)+S.o*Math.exp(-(t-S.ot)/.09);              // 눌렸다 풀린 만큼은 0.09초로 따라잡음
 const air=(t,h,vy,g)=>{S.y={t,h,v:vy,g}};
 const yAt=t=>{const y=S.y,d=t-y.t;return y.h+y.v*d-y.g*d*d/2};
 const carAt=x=>{for(const C of cells)if(x>=C.F-R&&x<=C.end+R){let i=0;C.it.xs.forEach((f,j)=>{if(x>=f-R)i=j});return C.it.ks[i].firstChild}return null};
 // 박 판의 뜀: 맞든 빗나가든 똑같은 점프 하나. 떠 있을 때 맞은 톡은 같은 꼭대기까지만 다시 오름
 function bounce(t,soft){S.buf=false;S.bt=-9;S.dj=0;S.s=t;if(S.dbl&&S.h>JH-8)return;
  const h0=S.h,D2=soft&&S.y&&!S.dbl&&h0>30&&en>=1,top=D2?JH2:JH;if(D2){en--;S.dbl=true;puff();eb.animate([{transform:'scale(1.35)'},{transform:'none'}],{duration:320,easing:'ease-out'})}   /* 공중에서 한 번 더(동전에 맞은 톡은 빼고) · 에너지 한 칸을 씀 */
  air(t,h0,Math.sqrt(2*G1*Math.max(8,top-h0)),G1);S.y.top=top;
  bb.animate([{transform:'scale(.84,1.24)'},{transform:'scale(1.04,.97)',offset:.6},{transform:'none'}],{duration:200,easing:'ease-out'})}
 function jump(t,soft){if(BT)return bounce(t,soft);const H=v.H(),up=S.h>=H-R&&!(S.pr&&!S.pr.lip);S.buf=false;S.bt=-9;S.dj=S.d||0;up?air(t,S.h,2*LOW/D2,G2):air(t,S.h,2*UP/D1,G1);S.s=t;
  bb.animate([{transform:'scale(1.2,.78)'},{transform:'scale(.88,1.14)',offset:.35},{transform:'none'}],{duration:190,easing:'ease-out'})}
 function land(t,x,f){S.y=null;S.dbl=false;S.h=f;S.l=t;bb.animate(BT?[{transform:'scale(1.1,.9)'},{transform:'scale(.97,1.04)',offset:.55},{transform:'none'}]:[{transform:'scale(1.22,.76)'},{transform:'none'}],{duration:BT?150:110,easing:'ease-out'});const c=f>R&&carAt(x);
  if(c){c.animate([{transform:'none'},{transform:'translateY(2px) scaleY(.95)',offset:.3},{transform:'none'}],{duration:170,easing:'ease-out'});
   if(S.pop){const p=S.pop;S.pop=null;const it=v.inst.get(p.g);if(it&&p.n.k==='perfect'&&!p.n.multi)v.sparks({parentNode:it.el,style:{left:x.toFixed(1)}})}}
  if(S.buf||t-S.bt<.15)jump(t)}
 function burst(k,t){k.n.bst=k.n.T;const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,X0=view.clientWidth*v.anc+S.x-(t-t0)*SPD,Y0=ball.offsetTop+R-S.h;
  for(let i=0;i<9;i++){const d=document.createElement('i'),a=(-205+115*i/8)*Math.PI/180,r=44+(i*13)%30,cx=Math.cos(a),sy=Math.sin(a);d.className='tnFr'+(i%2?' b':'');d.style.left=X0+'px';d.style.top=Y0+'px';view.append(d);
   d.animate([{transform:'none',opacity:1},{transform:'translate('+cx*r+'px,'+sy*r+'px) rotate('+i*70+'deg)',opacity:1,offset:.5},{transform:'translate('+cx*r*1.25+'px,'+(sy*r+26)+'px) rotate('+i*130+'deg)',opacity:0}],{duration:500,easing:'ease-out'}).onfinish=()=>d.remove()}
  if(!calm)box.animate([{transform:'translateX(-5px)'},{transform:'translateX(4px)'},{transform:'none'}],{duration:170});v.vib(40);
  const g=k.C.g,cnt=g.kind!=='tut'&&!free&&!lost.has(g);
  if(LIVE._rally.blog)(LIVE._rally.clog=LIVE._rally.clog||[]).push({burst:1,t,T:k.n.T,k:k.n.k||null,multi:!!k.n.multi,cnt});
  Object.assign(S,{gone:t,ge:Math.max(t+.6,k.C.te+.03),pr:null,y:null,o:0,safe:g,buf:false,h:0});
  if(!cnt)return;lost.add(g);life--;paint();if(life===LIVES-2)v.tip();if(life<=0&&!gaveOut){gaveOut=true;setTimeout(()=>v.out(),650)}}
 // 박 판에서 놓친 동전: 빛을 잃음 · 공은 멀쩡함(언제 눌러도 뜀) · 처음 여섯 칸은 몸 풀기(안 셈) · 그 뒤로는 놓친 동전 하나 = 하트 반 칸(12-24 사용자 「몇 개 놓치면 죽는지 알려줘」 → 셀 수 있는 규칙 하나로)
 function drop(k){const g=k.C.g,warm0=v.segs.filter(x=>x.who==='pa'&&x.notes&&x.notes.length).indexOf(g)<6,cnt=g.kind!=='tut'&&!free&&!warm0;
  k.x.classList.add('no');if(!told&&g.kind!=='tut'){told=true;v.tip()}if(LIVE._rally.blog)(LIVE._rally.clog=LIVE._rally.clog||[]).push({burst:1,T:k.n.T,cnt});if(cnt)lose()}
 // 한 시각까지 공을 옮김 · 깨진 뒤 새 공은 그 기차가 다 지나간 뒤 땅에(지붕에는 톡으로만 올라감)
 function go(t,wake){if(S.gone!=null){if(t<S.ge&&!(BT&&wake)&&!LIVE._rally.tutWait||BT&&!wake&&!LIVE._rally.tutWait&&floor(path(t))>2)return;S.gone=null;   /* 박 판: 새 공은 땅에만 저절로 나옴 · 기차 위에는 톡으로만(「혼자 기차를 뛰어올라가네」) */const x=path(t),f=floor(x);S.x=x;S.h=f;if(BT){S.safe=null;bb.animate([{transform:'scale(0)'},{transform:'none'}],{duration:110,easing:'ease-out'})}else if(!LIVE._rally.tutWait){S.h=f+100;air(t,S.h,-60,G1)}}
  if(S.pr){S.x=Math.min(S.x+1e3,S.pr.F-R,path(t))}else S.x=at(t);
  const f=floor(S.x);
  if(BT&&S.y&&S.y.g===G1&&t>=S.y.t+S.y.v/G1){const a=S.y.t+S.y.v/G1,h=yAt(a),p=S.y.top;air(a,h,0,S.dbl?GD2:GD);S.y.top=p}   /* 꼭대기를 지나면 가볍게 내려옴 */
  if(S.y){let h=yAt(t);const vy=S.y.v-S.y.g*(t-S.y.t);if(h<=f){if(vy<=0)land(t,S.x,f);else if(BT&&S.y.top>f+4)S.h=f,(tp=>{air(t,f,Math.sqrt(2*G1*(tp-f)),G1);S.y.top=tp})(S.y.top);else S.h=f}
    else{S.h=h;if(S.y.g===G2&&vy<0&&h<v.H()-2)air(t,h,vy,G1)}}
  else if(S.h-f>4){air(t,S.h,0,BT?GD:G1);S.y.off=1}else S.h=f;
  if(S.pr){const k=S.pr,n=k.n,top=v.H()+(k.lip?LP:0);
   if(S.h+R>=top||got(n)){S.pr=null;S.o=S.x-path(t);S.ot=t}
   else if(n.k==='miss'||n.multi&&!S.y)burst(k,t);
   else if(clean(n)&&!S.y)jump(t)}}
 function step(now){
  if(!S){S={t:now,o:0,ot:now,h:0,x:path(now),l:now,d:0,dj:0,y:null,pr:null,gone:null,buf:false,bt:-9};S.h=floor(S.x);const C=cells.find(c=>now>c.A&&now<c.te+.3);if(C)S.safe=C.g}
  const ev=(BT?[]:K).filter(k=>k.t>S.t&&k.t<=now).map(k=>({t:k.t,k})).concat(taps.filter(t=>t<=now).map(t=>({t:Math.max(t,S.t),tap:1,soft:soft.delete(t)}))).sort((a,b)=>a.t-b.t);taps=taps.filter(t=>t>now);
  for(const e of ev){go(e.t,e.tap);
   if(e.tap){if(S.gone==null&&(BT||!S.y||S.y.off))jump(e.t,e.soft);else if(!BT){S.air=true;if(!mash)S.bt=e.t}continue}   /* 내려앉기 0.15초 앞까지의 톡은 내려앉자마자 뜀 · 기차 끝에서 떨어지는 중(off)이면 그 자리에서 바로 뜀 */
   const k=e.k,ok=S.gone!=null||S.safe===k.C.g||S.h+R>=v.H()+(k.lip?LP:0)||got(k.n);
   if(LIVE._rally.blog)(LIVE._rally.clog=LIVE._rally.clog||[]).push({A:k.t,snd:k.C.g.a+k.C.it.snd[k.i],T:k.n.T,i:k.i,who:k.C.g.who,ok,h:S.h,gone:S.gone!=null||S.safe===k.C.g,touch:k.F-(k.t-t0)*SPD-R-(S.x-(k.t-t0)*SPD)});
   if(!ok)S.pr=k}
  go(now);S.t=now;
  if(BT)for(const k of K)if(k.n.k==='miss'&&k.n.bst!==k.n.T){k.n.bst=k.n.T;drop(k)}}
 // 통통(그림에만 더함 · S.h 와 살고 깨짐은 그대로): 땅에서도 지붕에서도 박 자리마다 닿음 · 높이 HOP. 기차 앞머리 · 턱 · 기차 끝이 걸린 사이는 안 뜀
 function hop(t){let i=W.length-1;while(i>=0&&W[i].t>t)i--;if(i<0||!W[i+1])return 0;let a=W[i].t,b=W[i+1].t;
  if(BT)return 0;   /* 박 판: 안 누르면 안 뜀 */
  if(S.l>a){a=S.l;if(b-a<E/2){if(!W[i+2])return 0;b=W[i+2].t}}else if(S.l>a-E/2&&i&&S.l>W[i-1].t)a=S.l;
  if(b-a>1.7*B||cells.some(c=>c.te>a&&c.te<b+.01)||K.some(k=>k.t>a-.02&&k.t<b+.02))return 0;const q=(t-a)/(b-a);return q<0||q>1?0:4*HOP*Math.min(1,((b-a)/B)**2)*q*(1-q)}
 const phaseSong=()=>v.segs.some(g=>g.cell!=null);
 const puff=()=>{for(const s of [-1,1]){const d=document.createElement('i');d.className='tnPf';d.style.left=view.clientWidth*v.anc+'px';d.style.top=(ball.offsetTop+2*R-S.h)+'px';view.append(d);d.animate([{transform:'translate(-50%,-50%)',opacity:.9},{transform:'translate(calc(-50% + '+s*26+'px),4px) scale(.3)',opacity:0}],{duration:300,easing:'ease-out'}).onfinish=()=>d.remove()}};
 const plus=(n,X,Y)=>{const b=document.createElement('b');b.className='tnPl';b.textContent='+'+n;b.style.left=X+'px';b.style.top=Y+'px';box.append(b);b.animate([{transform:'translate(-50%,0) scale(.7)',opacity:1},{transform:'translate(-50%,-22px) scale(1.15)',opacity:1,offset:.3},{transform:'translate(-50%,-34px)',opacity:0}],{duration:800,easing:'ease-out'}).onfinish=()=>b.remove()};
 const lose=()=>{if(free||life<=0)return;v.vib(30);life=Math.max(0,life-.5);paint();const e=lf.children[Math.floor(life)];e.animate([{transform:'scale(1.8)'},{transform:'none'}],{duration:420,easing:'ease-out'});if(!told2){told2=true;v.tip('h')}if(life<=0&&!gaveOut){gaveOut=true;setTimeout(()=>v.out(),650)}};
 // 높은 동전 · 적: 공이 실제로 닿았는지로 정함
 // 처음 만날 때(12-25 검수 「가르치지 않은 적에 하트가 깎임」): 한 번 넘거나 딸 때까지 안내를 네 박 앞에서 띄우고 · 적에 부딪혀도 하트를 안 깎음
 const knew=w=>!!localStorage.getItem('live_tn_'+w),learn=w=>{try{localStorage.setItem('live_tn_'+w,1)}catch(e){}};
 function objs(now){const X=S.x,vy=S.y?S.y.v-S.y.g*(now-S.y.t):0;
  for(const o of OB){const s=st.get(o.id);if(s&&now<(o.T||o.n.T)-1.5){st.delete(o.id);o.x.className=o.hi?'tnX hi':'tnN';score();continue}
   if(o.hi){if(s)continue;const dx=Math.abs(path(o.n.T+NT0)-X);if(dx<44&&S.gone==null&&S.h+25>=HX){st.set(o.id,'k');learn('hi');o.x.classList.add('br');v.sfx('box');v.vib(18);smash(o,now);S.y&&(S.y.g=GD2);plus(3,view.clientWidth*v.anc+46,view.offsetTop+ball.offsetTop+2*R-HX-10)}else if(now>o.n.T+.25){st.set(o.id,'x');o.x.classList.add('no')}continue}
   const d=o.T-now;if(d<-3||d>4)continue;const x=path(o.T)+ENV*d;o.x.style.transform='translateX('+x.toFixed(1)+'px)';if(s)continue;
   if(Math.abs(x-X)<34&&S.gone==null){if(S.h>=22)continue;const dn=S.y&&vy<0||now-S.l<.05&&S.l>S.s;if(!dn&&Math.abs(x-X)>=24)continue;if(dn){st.set(o.id,'k');learn('en');o.x.classList.add('br');v.sfx('box');v.vib(18);S.dbl=false;S.y=null;air(now,S.h,Math.sqrt(2*G1*38),G1);S.y.top=S.h+38;S.s=now;score();cb.animate([{transform:'scale(1.3)'},{transform:'none'}],{duration:160});plus(2,view.clientWidth*v.anc+30,view.offsetTop+ball.offsetTop-30)}
    else{st.set(o.id,'x');v.sfx('hit');if(knew('en'))lose();else{learn('en');v.tip('f')}bb.animate([{opacity:1},{opacity:.15},{opacity:1},{opacity:.15},{opacity:1},{opacity:.15},{opacity:1}],{duration:620})}}
    else if(x<X-34){st.set(o.id,'j');learn('en')}}}   /* j = 뛰어넘음 */
 // 동전을 침: 공은 머리를 부딪혀 내려오고 · 동전은 위로 튀어 돌다가 왼쪽 위 점수로 날아가 하나 쌓임
 function smash(k,now){if(S.y&&S.h>8){const h=S.h;air(now,h,0,GD);S.y.top=h}
  const X0=view.clientWidth*v.anc+path(k.n.T+NT0)-path(now),Y0=view.offsetTop+ball.offsetTop+2*R-(k.by||BX)-BW/2,d=document.createElement('i'),tut=k.C.g.kind==='tut',X1=38,Y1=42;d.className='tnCo';d.style.left=X0+'px';d.style.top=Y0+'px';box.prepend(d);   /* 구름 · 이름표 뒤로 지나감: 읽는 글자를 안 가림(12-24 검수) */
  const up=Y=>'translate(0,'+-Y+'px)',end='translate('+(X1-X0)+'px,'+(Y1-Y0)+'px) scale(.62)';
  d.animate(tut?[{transform:up(0)+' scaleX(1)',easing:'ease-out'},{transform:up(96)+' scaleX(-1)',opacity:1,offset:.6},{transform:up(84)+' scaleX(1)',opacity:0}]
   :[{transform:up(0)+' scaleX(1)',easing:'cubic-bezier(.1,.7,.4,1)'},{transform:up(70)+' scaleX(-1)',offset:.22},{transform:up(100)+' scaleX(1)',offset:.42,easing:'cubic-bezier(.5,0,.8,.6)'},{transform:end}],{duration:tut?420:640}).onfinish=()=>{d.remove();if(!tut){score();cb.animate([{transform:'scale(1.3)'},{transform:'none'}],{duration:160,easing:'ease-out'})}}}
 return {build,reset,lives,combo,total,get sum(){return {coin:K.filter(k=>k.C.g.kind!=='tut').length,hi:OB.filter(o=>o.hi).length,en:OB.filter(o=>!o.hi).length}},get stat(){return {coin:K.filter(k=>k.br&&k.C.g.kind!=='tut').length,hi:OB.filter(o=>o.hi&&st.get(o.id)==='k').length,en:OB.filter(o=>!o.hi&&st.get(o.id)==='k').length}},get max(){return K.filter(k=>k.C.g.kind!=='tut').length+OB.reduce((q,o)=>q+o.w,0)},get en(){return en},get objs(){return OB.map(o=>({id:o.id,hi:!!o.hi,T:o.n.T,s:st.get(o.id)}))},
  // 높은 동전 · 적 가까이에서 친 톡은 「빨라요/늦어요」로 안 봄 · 이름표에 쓸 다음 것
  spec(t){return OB.some(o=>!st.get(o.id)&&(o.hi?t>o.n.T-.8&&t<o.n.T+.15:t>o.n.T-.25&&t<o.n.T+.45))},
  next(t){const o=OB.find(o=>!st.get(o.id)&&(o.hi?t>o.n.T-(knew('hi')?2:4)*B&&t<o.n.T+.3:t>o.n.T-(knew('en')?1.9:4)*B&&t<o.T));return o?o.hi?'hi':'en':''},whiff(t){soft.add(t);taps.push(t)},get life(){return life},get free(){return free},
  tap(t){mash=t-lastTap<.25;lastTap=t;taps.push(t);if(S)S.air=!BT&&(!!S.y&&!S.y.off||S.gone!=null)},
  // 음이 아닌 박에 맞춰 친 톡(±0.1초): 그 박 점이 반짝 · 소리는 g_rally.js
  free1(t){const w=W.find(w=>!w.n&&Math.abs(w.t-t)<=.1);if(!w)return false;if(w.el)w.el.animate([{transform:'scale(2.4)',background:'#fff'},{transform:'none'}],{duration:240,easing:'ease-out'});return true},
  hit(n,g){const it=I(g),ki=BT?g.notes.indexOf(n):n.ci;if(g.demo&&n.el){const d=document.createElement('b');d.className='tnT';d.textContent='톡!';d.style.left=n.el.style.left;it.el.append(d);d.animate([{opacity:0,transform:'translate(-50%,8px)'},{opacity:1,transform:'translate(-50%,0)',offset:.15},{opacity:1,transform:'translate(-50%,0)',offset:.8},{opacity:0,transform:'translate(-50%,0)'}],{duration:800}).onfinish=()=>d.remove()}
   if(n.el)n.el.animate([{transform:'scale(1.5,2)',background:'#fff',boxShadow:'0 0 14px #fff'},{transform:'none'}],{duration:260,easing:'ease-out'});if(!BT&&it&&it.ks[ki])it.ks[ki].firstChild.animate([{filter:'brightness(1.7)'},{filter:'none'}],{duration:220,easing:'ease-out'});
   if(S&&!BT){S.pop={n,g};if(S.air&&!mash)S.buf=true}},           // 떠 있을 때 친 「맞음」은 내려앉는 순간 뜀(0.25초 안에 잇달아 친 것은 빼고 — 마구 치기로는 못 삶)
  // 판정 글(공 밑 빈 곳) · 벗어난 톡 = 공이 옆으로 떨기만 함
  judge(k,dt){if(BT&&k!=='off')return;const e=document.createElement('b');e.className='tnJ '+k;e.textContent=k==='perfect'?'딱!':k==='off'?(dt<0?'빨라요':'늦어요'):k==='no'?'놓쳤어요':'좋아';if(k==='off'){offT=performance.now();e.style.marginLeft=dt<0?'-38px':'38px'}for(const o of box.querySelectorAll('.tnJ'))o.remove();box.append(e);
   e.animate([{transform:'translateX(-50%) scale(.7)',opacity:1},{transform:'translateX(-50%) scale(1.15)',opacity:1,offset:.2},{transform:'translateX(-50%)',opacity:1,offset:.7},{transform:'translateX(-50%)',opacity:0}],{duration:k==='off'||k==='no'?700:400,easing:'ease-out'}).onfinish=()=>e.remove();
   if(k==='off')bb.animate([{transform:'translateX(-5px)'},{transform:'translateX(5px)'},{transform:'translateX(-3px)'},{transform:'none'}],{duration:180})},
  missed(){if(performance.now()-offT>450)this.judge('no',0)},   /* 안 치고 지나간 박(빗나가게 친 박은 빨라요/늦어요가 이미 뜸) */
  // t 에 가장 가까운 치는 박에서 벗어난 만큼(초)
  offBy(t){if(BT)for(const k of K)if((!k.n.k||k.n.k==='miss')&&t-k.n.T>.13&&t-k.n.T<.36)return t-k.n.T;   /* 방금 놓친 동전이 있으면 「늦어요」(다음 동전을 일찍 친 것으로 안 봄) */
   let d=9;for(const x of TT)if(Math.abs(t-x)<Math.abs(d))d=t-x;return d},
  isHead(n){return K.some(k=>k.n===n)},
  frame(now){step(now);
   if(BT&&!ebOn){ebOn=!CALM&&(knew('hi')||this.next(now)==='hi');eb.style.visibility=ebOn?'':'hidden';if(ebOn)eb.animate([{transform:'scale(1.6)'},{transform:'none'}],{duration:500,iterations:2,easing:'ease-out'})}   /* 두 번 뛰는 힘 막대 = 첫 높은 동전 안내와 함께 나타남(12-25 검수) */
   if(BT){if(enT!=null)en=Math.min(2,en+Math.max(0,Math.min(.25,now-enT))/CHG);enT=now;const q=(Math.floor(en*100)/100).toFixed(2);if(q!==enV){const up=Math.floor(en)>Math.floor(+enV||0);enV=q;[1,2].forEach(i=>{const e=eb.children[i];e.firstChild.style.transform='scaleX('+Math.max(0,Math.min(1,en-i+1)).toFixed(3)+')';e.classList.toggle('f',en>=i)});if(up)eb.animate([{transform:'scale(1.25)'},{transform:'none'}],{duration:260,easing:'ease-out'})}objs(now)}
   if(BT)for(const k of K){if(!k.n.k){const dm=!k.run&&k.n.T-now>1.1*B;if(k.dm!==dm){k.dm=dm;k.x.style.opacity=dm?.25:''}   /* 내 차례가 끝나기 전에 미리 보이는 동전은 흐리게 */if(k.br||k.x.className!=='tnX'){k.br=false;k.x.className='tnX';score()}continue}
    if(k.br||k.n.k==='miss')continue;const wt=now-Math.min(k.n.T+(k.n.dt||0),now),dx=Math.abs(path(k.n.T+NT0)-S.x);if(S.gone==null&&S.h+25<BX&&wt<.1||dx>BW&&wt<.1)continue;k.br=true;k.x.classList.add('br');smash(k,now)}
   if(BT){const m=v.segs.filter(x=>x.who==='pa'&&x.notes&&x.notes.length)[5],w=!m||now<m.a-B;if(w!==warm){warm=w;lf.style.visibility=w?'hidden':'';if(!w&&!free&&phaseSong()&&!told2){told2=true;v.tip('h')}if(!w)lf.animate([{transform:'scale(1.4)'},{transform:'none'}],{duration:300})}}   /* 몸 풀기(처음 세 번) 동안은 남은 공을 안 보임 */
   if(BT){let i=W.length-1;while(i>=0&&W[i].t>now)i--;if(i!==pulse){pulse=i;const l=view.querySelector('.rnG');if(l&&i>=0&&now-W[i].t<.1){l.animate([{background:'#fff',transform:'scaleY(2)'},{transform:'none'}],{duration:220,easing:'ease-out'});if(!S.y&&!rdy)bb.animate([{transform:'scale(1.05,.95)'},{transform:'none'}],{duration:200,easing:'ease-out'})}}   /* 쿵 하는 박마다 땅 선이 번쩍 · 공은 제자리에서 끄덕 */
   const q=K.some(k=>!k.n.k&&now>=k.n.T-B&&now<k.n.T+.14)&&!S.y&&S.gone==null;if(q!==rdy){rdy=q;ball.classList.toggle('rdy',q);}}   /* 동전이 한 박 앞에 오면 살짝 웅크림 */
   const gone=S.gone!=null;let h=S.h;
   S.d=!gone&&!S.y&&!S.pr&&(h<.5||h>=v.H()-.5&&h<v.H()+.5)?hop(now):0;h+=S.d+(S.dj?S.dj*Math.exp(-(now-S.s)/.05):0);
   if(LIVE._rally.blog)LIVE._rally.blog.push({now,pt:performance.now()/1000,m:gone?'b':S.pr?'p':S.y?'a':'r',u:S.x-(now-t0)*SPD,h,life,s:S.y&&S.s||null,safe:!!S.safe});
   const k=gone?'b':S.x.toFixed(1)+','+h.toFixed(1);if(k===last)return;last=k;ball.style.visibility=gone?'hidden':'visible';if(gone)return;
   ball.style.transform='translate('+S.x.toFixed(2)+'px,'+(-h).toFixed(2)+'px)';bu.style.transform='rotate('+(S.x/R*57.3%360).toFixed(1)+'deg)'}}}
const TX={WHEN:'발판을 밟을 때',HOW:'공이 발판을 밟을 때 톡!<br>글자 기차를 뛰어넘어요',HOP:'발판에서 톡!',TIP:'공이 발판을 밟을 때 톡!',DEMO:'이렇게 뛰어넘어요'},TB={WHEN:'동전이 공 위에 올 때',HOW:'동전이 공 위에 오면 톡!<br>위쪽 구름은 치지 말고 같이 말해요<small>놓치면 하트 반 칸 · 10번이면 끝</small>',HEART:'놓치거나 부딪히면 하트 반 칸 · 10번이면 끝',BACK:'5번 연달아! 하트 +1',FIRST:'괜찮아요 · 다음엔 톡, 뛰어요',NM:['동전 1점','높은 동전 3점','밟은 적 2점'],HI:'높은 동전은 두 번 톡톡 · +3',EN:'적이 와요 · 톡, 뛰어서 밟으면 +2',OUT:'동전을 놓치거나 적에 부딪히면 하트 반 칸<br>5번 연달아 맞히면 하트 하나가 돌아와요',HOP:'동전이 공 위에 오면 톡',TIP:'동전이 공 위에 오면 톡',DEMO:''};
LIVE.train={BUG,on,beat,beats,hiOf,use,get KT(){return KT},get TZ(){return TZ},LAGB,tx:k=>{const t=Object.assign({},beat(k)?TB:TX,LIVE.trainTx?{FIRST:'',NM:[],HI:'',EN:''}:null,LIVE.trainTx);if(calm(k))t.HOW=t.HOW.replace(/<small>.*?<\/small>/,'');return t},css,size,lay,sound,joined,make};
})();
