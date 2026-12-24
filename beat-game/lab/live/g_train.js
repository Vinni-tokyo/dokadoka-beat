/* 라이브 무대 · 「글자 기차」(12-23 사용자 「공과 문자가 같은 땅 높이 · 글자가 기차처럼 달려오고 공이 뛰어넘거나 밟고 간다」 · 「정통으로 받치면 공이 터진다 · 생명 5개」 · 「점프 자리는 정하지 않고 기차가 음악에 맞춰 제때 나오게」) — 2권 5장 시범 · 12-23 2장에도(말 배치가 더 촘촘함)
   g_rally.js 의 makeD 가 부름. 여기는 그림(칸 자리 · 공 움직임 · 남은 공)만 — 곡 · 치는 자리 · 판정 · 횟수는 g_rally.js 그대로. ?train=1 아무 문장이나 켬 · ?train=0 끔.
   기차: 덩어리 = 칸, 한 문장 = 이어진 칸들. 모든 칸 머리는 「그 덩어리 첫소리(박 격자 + heads.err_ms) + LAG」에 공에 닿음. 공은 화면의 한 자리에 서 있고 기차가 한 속도로 달려옴(톡은 높이만 바꿈).
     글이 소리보다 길면 그 곡의 글자를 조금 줄이거나 곡 전체 속도를 올림(size).
   공: 톡 = 언제든 뜀(공중에서는 다시 안 뜀). 칸 머리(뒤 칸은 낮은 턱)가 닿는 순간 넘을 높이면 삶 · 아니면 머리에 눌려 있다가 그 음 판정 창이 끝나면 깨짐(그 사이 톡이 「맞음」이면 뛰어올라 삶 → 「맞음인데 깨짐」 없음).
     첫소리 사이가 NEAR2 초보다 가까운 덩어리는 턱 없이 이어짐. 곡 하나에 공 5개 · 한 문장에서 많아야 하나 · 다 쓰면 「공을 다 썼어요」(멈춤과 다시 걸기는 g_rally.js). */
(function(){'use strict';
const Q=new URLSearchParams(location.search).get('train'),R=11.25,GAP=6,LAGN=.15,LAGB=-.04,NEAR2=.45,PAD=19,LIP=14,LIPW=14,LIVES=5,BACK=5,HOP=16;
const on=k=>Q==='0'?false:Q==='1'||/^duo-n4-0[25]-0[1-4]$/.test(k);
// 「박 판」(12-23 사용자 「박에 탭핑하는 것이 제일 중요 · 박에 맞출 필요가 없으면 장애물 넘기 게임이고 음악은 배경일 뿐」): 지금은 2권 2장 첫 곡만. ?beat=1/0
//  12-24 듣기 중심: 원어민 칸은 공이 저절로 튀고 기차를 넘음 · 내 차례에 구문 첫소리(4분 박)만 침 · 박에 맞은 톡에만 공이 뜀 · 벗어난 톡 = 안 뜀 + 「빨라요/늦어요」 + 연속 끊김
const BQ=new URLSearchParams(location.search).get('beat'),beat=k=>BQ==='0'?false:on(k)&&(BQ==='1'||k==='duo-n4-02-01');
// 12-24 저녁(사용자 「혼자 기차를 뛰어올라가네 · 정확한 손맛이 없어 · 리듬 천국 영상을 봐」 → 영상을 틀어 재 봄 · 문서 RHYTHM_FEEL_2026-12-24.md):
//  ① 안 누르면 공은 아무것도 안 함(원어민 기차는 위 선로로 지나감) ② 기차 머리가 닿는 때 = 치는 박(LAGB) ③ 톡 = 한 장 만에 기차 위로 튀고 그 뒤는 중력 ④ 「땡」 한 박 앞(g_rally.js) · 그때 공이 웅크림 ⑤ 판정 글 없이 소리와 몸짓으로(빨라요/늦어요만)
// 12-24 밤(사용자 「원하는 박에 내가 탭핑을 할테니 그 박에 맞게끔 아래 기차를 배치해봐」 → 「박 정하기」 화면에서 두 번 침 · 143번 · 157번): 원어민이 말하는 동안 매 박에 치고 · 내 차례(소리 없음)에는 안 치고 말함 · 처음 두 칸은 듣기만 · 두 번 다 박보다 58ms 이름(흔들림 32 · 42ms)
//  → 아래 선로 = 치는 박마다 기차 한 칸(글 없음) · 위 선로 = 말(원어민 보라 · 나 연두) · 기차 머리는 박보다 0.04초 먼저 닿음(LAGB) · TAPS = 말하는 사람+단계 → 칸 처음부터 칠 박 수(두 기록에서 절반 넘게 친 박)
//  12-25(사용자 「내가 탭한 박자를 그대로 반영하면 안 되고 참고해서 너가 적절히 변화도 줘봐」): 칸 번호 → 치는 자리(8분 칸 · 0 = 칸 첫 박). 구문 머리는 늘 침 · 원어민이 잇달아 두 번 말하는 두 칸은 같은 리듬(첫 번째에 익히고 두 번째에 맞힘) · 엇박(0 · 3 · 6)은 32초 뒤부터 · 이웃 사이는 늘 한 박 넘게
const PAT={'duo-n4-02-01':{3:[0,2,4],4:[0,2,4],6:[0,2,4,6],7:[0,2,4,6],9:[0,2],10:[0,2],12:[0,2,4],13:[0,2,4],15:[0,3,6],16:[0,3,6],18:[0,4,6],19:[0,4,6],21:[0,2,4,6],22:[0,2,4,6],24:[0,4],25:[0,4],27:[0,3,6],28:[0,3,6],30:[0,4],31:[0,4],33:[0,3,6],34:[0,3,6],36:[0,2,4],37:[0,2,4],39:[0,3,6],40:[0,3,6],42:[0,4,6],43:[0,4,6],45:[0,3,6],46:[0,3,6],48:[0,3,6,8],49:[0,3,6,8],51:[0,3,6,9],52:[0,3,6,9],54:[0,2,4],55:[0,3,6,9],56:[0,2,4,6],60:[0,3,6,8]}};
const beats=(key,c)=>(PAT[key]||{})[c.i]||[];
//  12-25(사용자 「점프가 너무 낮고 무거워 · 기차 앞에서만 높이 뛰는 것도 어색해」): 점프는 하나뿐 — 언제 눌러도 높이 JH 가 같음. 그래서 아래 기차를 낮게(HB) · 살고 깨짐은 높이가 아니라 박 판정으로만
//  12-25 밤(사용자 「뛰어오르는 반응이 느려 · 여전히 무겁게 느껴져」 · 「기차 위에 장애물은 없애죠」): 오름 UT 초(전 0.22) · 꼭대기에서 떠 있다가 DT 초에 내려옴 · 떠 있을 때 · 깨진 동안 누른 톡에도 바로 뜀 · 굴뚝 · 신호등 없앰
const JH=72,UT=.11,DT=.27,GD=2*JH/DT/DT,HB=25;
//  12-25 밤(사용자 「하늘에 있는 상자를 깨뜨리고 깨뜨릴 때 소리가 나게」): 치는 박마다 상자 하나 — 그 박에 공 바로 위에 옴 · 박에 맞은 톡이면 머리로 받아 깨짐(소리는 톡과 함께 g_rally.js) · 상자 밑 = 땅 위 BX(지붕에 선 공의 머리 50 보다 위 · 땅에서 뛴 공의 머리 97 보다 아래)
const BX=80,BW=34;
const css=()=>{if(document.getElementById('tnCss'))return;const l=document.createElement('link');l.id='tnCss';l.rel='stylesheet';l.href='g_train.css?v=10';document.head.append(l)};
// 칸마다 첫소리(칸 시작부터 초) · 듣는 칸은 같은 단계 말하기 칸의 값
const sound=(D,cell,E)=>{const c=D.cells[cell],s=c.kind==='L'&&D.cells.find(x=>x.kind==='S'&&x.who===c.who&&x.stage===c.stage)||c;return c.ck.map((k,i)=>k[1]*E+((s.heads&&s.heads[i]||{}).err_ms||0)/1000)};
const joined=(snd,i)=>i>0&&snd[i]-snd[i-1]<NEAR2;                // 앞 덩어리에 턱 없이 붙는 칸
// 한 곡에 속도 하나 · 글자 크기 하나(따라 쳐 보기부터 끝까지 같음): 턱 있는 칸이 모두 제 첫소리에 닿을 수 있는 가장 느린 속도와 가장 큰 글자. 240 · 300 = 1초 60장 화면에서 한 장에 4 · 5px
//  sets = [[덩어리 글], [첫소리]] · 칸 폭 = 글자 수 × 크기 + PAD(g_train.css 의 안쪽 여백 + 둘레)
const size=(sets,J0)=>{const fit=(J,spd)=>sets.every(([ck,snd])=>{let x=0;return ck.every((c,i)=>{const j=!i||joined(snd,i),at=(snd[i]-snd[0])*spd,ok=j||x<=at;if(!j)x=at;x+=c.length*J+PAD+GAP;return ok})});
 for(const [spd,min] of [[240,28],[300,24]])for(let J=J0;J>=min;J--)if(fit(J,spd))return {J,spd};return {J:24,spd:300}};
// 칸 자리(base = 칸 시작 자리): 첫 칸과 턱 있는 칸의 머리 = 제 첫소리 + LAG 에 공 오른쪽 끝에 닿음 · 앞 칸은 그 머리까지 늘여 이어 붙임 · 턱 없는 칸은 바로 뒤에
const lay=(base,snd,ks,spd,bt)=>{const LAG=bt?0:LAGN;const xs=[];ks.forEach(k=>{k.firstChild.style.minWidth=''});
 ks.forEach((k,i)=>{const e=i?xs[i-1]+ks[i-1].getBoundingClientRect().width+GAP:-1e9,x=i&&joined(snd,i)?e:Math.max(e,base+(snd[i]+LAG)*spd+R);
  if(i&&x>e+.5)ks[i-1].firstChild.style.minWidth=(x-GAP-xs[i-1]).toFixed(1)+'px';xs.push(x)});return xs};
// 공: v = {segs, inst, B(4분), ball, bb, bu, box, view, anc, H(), sparks, vib, out()} · tap(t) 톡 · hit(n) 그 톡이 맞은 음 · frame(now)
function make(v){
 const I=g=>{const it=v.inst.get(g);return it&&it.bt||it};   /* 박 판의 부딪히는 칸 = 아래 선로의 박 칸(it.bt) */
 const {B,ball,bb,bu,box,view}=v,BT=!!v.beat,LAG=BT?LAGB:LAGN,E=B/2,UP=66,LOW=40,D1=.2,D2=.16,G2=2*LOW/D2/D2;let G1=BT?2*JH/UT/UT:2*UP/D1/D1;if(BT)v.H=()=>HB;const LP=BT?0:LIP,got=n=>BT&&n.k&&n.k!=='miss';   /* 땅에서 뜀 = 높이 66 · 0.4초(지붕 48 을 겨우 넘음) · 지붕에서 = 40 · 0.32초 — 발판보다 0.15초 넘게 일찍 뛰면 기차가 닿기 전에 내려와 부딪힘(12-23 사용자 「너무 높이 뛰어 멀리서 탭해도 되니 박자에 맞출 필요가 없다」) */
 let S,cells=[],K=[],W=[],NT=[],TT=[],pulse=-1,rdy=false,warm=null,offT=-1e9,taps=[],soft=new Set(),last='',t0=0,SPD=200,life=LIVES,free=false,lost=new Set(),gaveOut=false,lastTap=-9,mash=false;
 // 공 밑 글(박 판) : 놓쳤어요 · 「땡」
 const J=(tx,cls,ms)=>{const e=document.createElement('b');e.className='tnJ '+cls;e.textContent=tx;for(const o of box.querySelectorAll('.tnJ.'+cls))o.remove();box.append(e);e.animate([{opacity:1},{opacity:1,offset:.7},{opacity:0}],{duration:ms}).onfinish=()=>e.remove()};let bells=0;
 const reset=()=>{S=null;taps=[];last=''};reset();
 const lf=document.createElement('div');lf.className='tnL';box.append(lf);
 const cb=document.createElement('b');cb.className='tnC';box.append(cb);
 const combo=n=>{cb.textContent=n>=3?n+'번 연속':'';if(n>=3)cb.animate([{transform:'scale(1.18)'},{transform:'none'}],{duration:140,easing:'ease-out'})
  if(n&&n%BACK===0&&life>0&&life<LIVES&&!free){life++;paint();lf.children[life-1].animate([{transform:'scale(0)'},{transform:'scale(1.9)',boxShadow:'0 0 16px #fff',offset:.5},{transform:'none'}],{duration:480,easing:'ease-out'})}};   /* 12-23 칠 곳이 1.6배로 늘어서: 5번 연속이면 터진 공 하나가 돌아옴 */
 const paint=()=>{lf.hidden=free;lf.innerHTML=Array.from({length:LIVES},(_,i)=>'<i'+(i<life?'':' class="x"')+'></i>').join('')};paint();
 const lives=fr=>{life=LIVES;free=!!fr;lost=new Set();gaveOut=false;paint()};
 const clean=n=>n.k&&n.k!=='miss'&&!n.multi;
 function build(t0_,spd){t0=t0_;SPD=spd;cells=[];K=[];let pT=-9;
  for(const g of v.segs){const it=I(g);if(!it||!g.notes||!g.notes.length||g.auto)continue;
   const F=it.xs,end=F[F.length-1]+it.ws[F.length-1],C={g,it,F:F[0],end,A:g.a+it.snd[0]+LAG,te:t0+(end+R)/SPD,lips:[]};
   F.forEach((f,i)=>{const A=g.a+it.snd[i]+LAG,j=!BT&&joined(it.snd,i),n=BT?g.notes[i]:g.notes.find(n=>n.ci===i),run=BT&&n&&n.T-pT<2.05*B,lip=BT?run:!!i;if(BT&&n)pT=n.T;if(lip&&!j&&!BT)C.lips.push(f);if(!j&&n)K.push({t:A,F:f,lip,run,n,C,i})});
   if(BT)for(const o of it.el.querySelectorAll('.tnX'))o.remove();
   cells.push(C)}
  if(BT)for(const k of K){const e=document.createElement('i');e.className='tnX';e.style.left=((k.n.T-t0+.02)*SPD).toFixed(1)+'px';k.C.it.el.append(e);k.x=e;k.br=false}
  // 박 자리 W: 치는 음마다 하나(발판 · g_rally.js) + 나머지 4분 박(땅 위 작은 점 · 치는 음에서 0.6박 안은 뺌) — 공은 W 마다 바닥에 닿음(12-23 사용자 「리듬에 맞춰 탭핑하는 느낌이 없어」)
  W=[];const ns=[];for(const g of v.segs)if(!g.auto)for(const n of g.notes||[])ns.push(n.T);
  v.segs.forEach((g,i)=>{if(g.who==='end')return;const z=v.segs[i+1]?v.segs[i+1].a:g.a+4*B;for(let t=g.a;t<z-E;t+=B)if(!ns.some(x=>Math.abs(x-t)<.6*B)){const w={t};W.push(w);if(BT)continue;const on=cells.find(c=>t>c.A-.05&&t<c.te+.05);if(on&&t>on.te-.12)continue;
   let C=cells[0];for(const c of cells)if(c.A<t)C=c;if(!C)continue;w.el=document.createElement('i');w.el.className='tnB'+(on?' up':'');w.el.style.left=((t-t0)*SPD).toFixed(1)+'px';C.it.el.append(w.el)}});
  for(const t of ns)W.push({t,n:1});W.sort((a,b)=>a.t-b.t);NT=ns.sort((a,b)=>a-b);TT=[];for(const g of v.segs)if(!g.auto&&!g.demo)for(const n of g.notes||[])TT.push(n.T);
  if(BT)for(const g of v.segs)for(const n of g.notes||[])if(n.el)n.el.classList.toggle('up',floor(path(n.T))>R)}
 // 가로 자리(띠): 화면에서 늘 같은 곳 → 기차는 언제나 한 속도로 달려옴(12-23 사용자 「열차 속도는 일정해야 해」)
 const path=t=>(t-t0)*SPD;
 // R-.01 = 앞머리에 막 닿은 순간의 셈 오차를 「올라탐」으로 안 봄(안 눌렀는데 저절로 올라타던 것)
 // 공 밑의 높이(둥근 공이 네모 모서리를 타고 넘는 꼴까지)
 function floor(x){const H=v.H();let f=0;const r=(l,z,top)=>{const d=x<l?l-x:x>z?x-z:0;if(d<R-.01)f=Math.max(f,top-R+Math.sqrt(R*R-d*d))};
  for(const C of cells)if(x>C.F-R&&x<C.end+R){r(C.F,C.end,H);for(const l of C.lips)r(l,l+LIPW,H+LP)}return f}
 const at=t=>path(t)+S.o*Math.exp(-(t-S.ot)/.09);              // 눌렸다 풀린 만큼은 0.09초로 따라잡음
 const air=(t,h,vy,g)=>{S.y={t,h,v:vy,g}};
 const yAt=t=>{const y=S.y,d=t-y.t;return y.h+y.v*d-y.g*d*d/2};
 const carAt=x=>{for(const C of cells)if(x>=C.F-R&&x<=C.end+R){let i=0;C.it.xs.forEach((f,j)=>{if(x>=f-R)i=j});return C.it.ks[i].firstChild}return null};
 // 박 판의 뜀: 맞든 빗나가든 똑같은 점프 하나. 떠 있을 때 맞은 톡은 같은 꼭대기까지만 다시 오름
 function bounce(t,soft){S.buf=false;S.bt=-9;S.dj=0;S.s=t;
  const h0=S.h,top=((S.y?floor(path(t)):h0)>=HB-1?HB:0)+JH;air(t,h0,Math.sqrt(2*G1*Math.max(8,top-h0)),G1);S.y.top=top;
  bb.animate([{transform:'scale(.84,1.24)'},{transform:'scale(1.04,.97)',offset:.6},{transform:'none'}],{duration:200,easing:'ease-out'})}
 function jump(t,soft){if(BT)return bounce(t,soft);const H=v.H(),up=S.h>=H-R&&!(S.pr&&!S.pr.lip);S.buf=false;S.bt=-9;S.dj=S.d||0;up?air(t,S.h,2*LOW/D2,G2):air(t,S.h,2*UP/D1,G1);S.s=t;
  bb.animate([{transform:'scale(1.2,.78)'},{transform:'scale(.88,1.14)',offset:.35},{transform:'none'}],{duration:190,easing:'ease-out'})}
 function land(t,x,f){S.y=null;S.h=f;S.l=t;bb.animate(BT?[{transform:'scale(1.1,.9)'},{transform:'scale(.97,1.04)',offset:.55},{transform:'none'}]:[{transform:'scale(1.22,.76)'},{transform:'none'}],{duration:BT?150:110,easing:'ease-out'});const c=f>R&&carAt(x);
  if(c){c.animate([{transform:'none'},{transform:'translateY(2px) scaleY(.95)',offset:.3},{transform:'none'}],{duration:170,easing:'ease-out'});
   if(S.pop){const p=S.pop;S.pop=null;const it=v.inst.get(p.g);if(it&&p.n.k==='perfect'&&!p.n.multi)v.sparks({parentNode:it.el,style:{left:x.toFixed(1)}})}}
  if(S.buf||t-S.bt<.15)jump(t)}
 function burst(k,t){k.n.bst=k.n.T;const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,X0=view.clientWidth*v.anc+S.x-(t-t0)*SPD,Y0=ball.offsetTop+R-S.h;
  const top=BT&&(S.h>R||floor(path(t))>R);   /* 기차 위에서 놓침: 부딪힌 것이 없으니 깨지지 않고 기차 뒤로 굴러떨어짐 */
  if(top){const d=document.createElement('i');d.className='tnFall';d.style.left=X0+'px';d.style.top=Y0+'px';view.append(d);d.animate([{transform:'none',opacity:1},{transform:'translate(-34px,-16px)',opacity:1,offset:.3},{transform:'translate(-96px,'+(S.h+40)+'px)',opacity:0}],{duration:420,easing:'ease-in'}).onfinish=()=>d.remove()}
  else for(let i=0;i<9;i++){const d=document.createElement('i'),a=(-205+115*i/8)*Math.PI/180,r=44+(i*13)%30,cx=Math.cos(a),sy=Math.sin(a);d.className='tnFr'+(i%2?' b':'');d.style.left=X0+'px';d.style.top=Y0+'px';view.append(d);
   d.animate([{transform:'none',opacity:1},{transform:'translate('+cx*r+'px,'+sy*r+'px) rotate('+i*70+'deg)',opacity:1,offset:.5},{transform:'translate('+cx*r*1.25+'px,'+(sy*r+26)+'px) rotate('+i*130+'deg)',opacity:0}],{duration:500,easing:'ease-out'}).onfinish=()=>d.remove()}
  if(!calm&&!top)box.animate([{transform:'translateX(-5px)'},{transform:'translateX(4px)'},{transform:'none'}],{duration:170});v.vib(40);
  const g=k.C.g,nx=v.segs[v.segs.indexOf(g)+1],cnt=!(BT&&nx&&nx.who==='pa'&&nx.notes&&nx.notes.length===g.notes.length)&&g.kind!=='tut'   /* 박 판: 같은 리듬 두 번 중 첫 번째는 익히는 칸(공이 안 줄어듦) */&&!free&&!lost.has(g)&&!(BT&&v.segs.filter(x=>x.who==='pa'&&x.notes&&x.notes.length).indexOf(g)<6);   /* 박 판: 처음 여섯 칸은 몸 풀기(공이 안 줄어듦) */
  if(LIVE._rally.blog)(LIVE._rally.clog=LIVE._rally.clog||[]).push({burst:1,t,T:k.n.T,k:k.n.k||null,multi:!!k.n.multi,cnt});
  if(BT&&performance.now()-offT>1600){offT=performance.now();J('놓쳤어요','no',700)}Object.assign(S,{gone:t,ge:BT?t+.2:Math.max(t+.6,k.C.te+.03),pr:null,y:null,o:0,safe:g,buf:false,h:0});
  if(!cnt)return;lost.add(g);life--;paint();if(life===LIVES-2)v.tip();if(life<=0&&!gaveOut){gaveOut=true;setTimeout(()=>v.out(),650)}}
 // 한 시각까지 공을 옮김 · 깨진 뒤 새 공은 그 기차가 다 지나간 뒤 땅에(지붕에는 톡으로만 올라감)
 function go(t,wake){if(S.gone!=null){if(t<S.ge&&!(BT&&wake)&&!LIVE._rally.tutWait||BT&&!wake&&!LIVE._rally.tutWait&&floor(path(t))>2)return;S.gone=null;   /* 박 판: 새 공은 땅에만 저절로 나옴 · 기차 위에는 톡으로만(「혼자 기차를 뛰어올라가네」) */const x=path(t),f=floor(x);S.x=x;S.h=f;if(BT){S.safe=null;bb.animate([{transform:'scale(0)'},{transform:'none'}],{duration:110,easing:'ease-out'})}else if(!LIVE._rally.tutWait){S.h=f+100;air(t,S.h,-60,G1)}}
  if(S.pr){S.x=Math.min(S.x+1e3,S.pr.F-R,path(t))}else S.x=at(t);
  const f=floor(S.x);
  if(BT&&S.y&&S.y.g===G1&&t>=S.y.t+S.y.v/G1){const a=S.y.t+S.y.v/G1,h=yAt(a),p=S.y.top;air(a,h,0,GD);S.y.top=p}   /* 꼭대기를 지나면 가볍게 내려옴 */
  if(S.y){let h=yAt(t);const vy=S.y.v-S.y.g*(t-S.y.t);if(h<=f){if(vy<=0)land(t,S.x,f);else if(BT&&S.y.top>f+4)S.h=f,(tp=>{air(t,f,Math.sqrt(2*G1*(tp-f)),G1);S.y.top=tp})(S.y.top);else S.h=f}
    else{S.h=h;if(S.y.g===G2&&vy<0&&h<v.H()-2)air(t,h,vy,G1)}}
  else if(S.h-f>4){air(t,S.h,0,BT?GD:G1);S.y.off=1}else S.h=f;
  if(S.pr){const k=S.pr,n=k.n,top=v.H()+(k.lip?LP:0);
   if(S.h+R>=top||got(n)){S.pr=null;S.o=S.x-path(t);S.ot=t}
   else if(n.k==='miss'||n.multi&&!S.y)burst(k,t);
   else if(clean(n)&&!S.y)jump(t)}}
 function step(now){
  if(!S){S={t:now,o:0,ot:now,h:0,x:path(now),l:now,d:0,dj:0,y:null,pr:null,gone:null,buf:false,bt:-9};S.h=floor(S.x);const C=cells.find(c=>now>c.A&&now<c.te+.3);if(C)S.safe=C.g}
  const ev=K.filter(k=>k.t>S.t&&k.t<=now).map(k=>({t:k.t,k})).concat(taps.filter(t=>t<=now).map(t=>({t:Math.max(t,S.t),tap:1,soft:soft.delete(t)}))).sort((a,b)=>a.t-b.t);taps=taps.filter(t=>t>now);
  for(const e of ev){go(e.t,e.tap);
   if(e.tap){if(S.gone==null&&(BT||!S.y||S.y.off))jump(e.t,e.soft);else if(!BT){S.air=true;if(!mash)S.bt=e.t}continue}   /* 내려앉기 0.15초 앞까지의 톡은 내려앉자마자 뜀 · 기차 끝에서 떨어지는 중(off)이면 그 자리에서 바로 뜀 */
   const k=e.k,ok=S.gone!=null||S.safe===k.C.g||S.h+R>=v.H()+(k.lip?LP:0)||got(k.n);
   if(LIVE._rally.blog)(LIVE._rally.clog=LIVE._rally.clog||[]).push({A:k.t,snd:k.C.g.a+k.C.it.snd[k.i],T:k.n.T,i:k.i,who:k.C.g.who,ok,h:S.h,gone:S.gone!=null||S.safe===k.C.g,touch:k.F-(k.t-t0)*SPD-R-(S.x-(k.t-t0)*SPD)});
   if(!ok)S.pr=k}
  go(now);S.t=now;
  if(BT&&S.gone==null)for(const k of K)if(k.n.k==='miss'&&k.n.bst!==k.n.T&&now-k.n.T<.6){k.n.bst=k.n.T;burst(k,now);break}}   /* 박 판: 박을 놓치면 떠 있어도 깨짐 */
 // 통통(그림에만 더함 · S.h 와 살고 깨짐은 그대로): 땅에서도 지붕에서도 박 자리마다 닿음 · 높이 HOP. 기차 앞머리 · 턱 · 기차 끝이 걸린 사이는 안 뜀
 function hop(t){let i=W.length-1;while(i>=0&&W[i].t>t)i--;if(i<0||!W[i+1])return 0;let a=W[i].t,b=W[i+1].t;
  if(BT)return 0;   /* 박 판: 안 누르면 안 뜀 */
  if(S.l>a){a=S.l;if(b-a<E/2){if(!W[i+2])return 0;b=W[i+2].t}}else if(S.l>a-E/2&&i&&S.l>W[i-1].t)a=S.l;
  if(b-a>1.7*B||cells.some(c=>c.te>a&&c.te<b+.01)||K.some(k=>k.t>a-.02&&k.t<b+.02))return 0;const q=(t-a)/(b-a);return q<0||q>1?0:4*HOP*Math.min(1,((b-a)/B)**2)*q*(1-q)}
 // 상자 깨짐: 조각이 위로 튀었다가 떨어짐 · 딱 맞으면 조각이 많고 번쩍
 function smash(k,now){const ok=k.n.k==='perfect',X0=view.clientWidth*v.anc+path(k.n.T+.02)-path(now),Y0=ball.offsetTop+2*R-BX-BW/2,N=ok?10:6;
  if(ok){const f=document.createElement('i');f.className='tnXf';f.style.left=X0+'px';f.style.top=Y0+'px';view.append(f);f.animate([{transform:'scale(.8)',opacity:1},{transform:'scale(1.15)',opacity:0}],{duration:80,easing:'linear'}).onfinish=()=>f.remove()}
  for(let i=0;i<N;i++){const d=document.createElement('i'),q=i/(N-1)*2-1,x=q*(ok?74:46)+(i*7%5-2)*3,up=(ok?12:6)+(i*13)%16;d.className='tnXp'+(i%3?'':' w');d.style.left=X0+q*12+'px';d.style.top=Y0+(i%2?7:-7)+'px';view.append(d);
   d.animate([{transform:'none',opacity:1,easing:'cubic-bezier(.1,.7,.4,1)'},{transform:'translate('+x*.55+'px,'+-up+'px) rotate('+q*160+'deg)',opacity:1,offset:.35,easing:'cubic-bezier(.5,0,.9,.6)'},{transform:'translate('+x+'px,'+(BX+10)+'px) rotate('+q*420+'deg)',opacity:0}],{duration:520}).onfinish=()=>d.remove()}}
 return {build,reset,lives,combo,whiff(t){soft.add(t);taps.push(t)},get life(){return life},get free(){return free},
  tap(t){mash=t-lastTap<.25;lastTap=t;taps.push(t);if(S)S.air=!BT&&(!!S.y&&!S.y.off||S.gone!=null)},
  // 음이 아닌 박에 맞춰 친 톡(±0.1초): 그 박 점이 반짝 · 소리는 g_rally.js
  free1(t){const w=W.find(w=>!w.n&&Math.abs(w.t-t)<=.1);if(!w)return false;if(w.el)w.el.animate([{transform:'scale(2.4)',background:'#fff'},{transform:'none'}],{duration:240,easing:'ease-out'});return true},
  hit(n,g){const it=I(g),ki=BT?g.notes.indexOf(n):n.ci;if(g.demo&&n.el){const d=document.createElement('b');d.className='tnT';d.textContent='톡!';d.style.left=n.el.style.left;it.el.append(d);d.animate([{opacity:0,transform:'translate(-50%,8px)'},{opacity:1,transform:'translate(-50%,0)',offset:.15},{opacity:1,transform:'translate(-50%,0)',offset:.8},{opacity:0,transform:'translate(-50%,0)'}],{duration:800}).onfinish=()=>d.remove()}
   if(n.el)n.el.animate([{transform:'scale(1.5,2)',background:'#fff',boxShadow:'0 0 14px #fff'},{transform:'none'}],{duration:260,easing:'ease-out'});if(it&&it.ks[ki])it.ks[ki].firstChild.animate([{filter:'brightness(1.7)'},{filter:'none'}],{duration:220,easing:'ease-out'});
   if(S&&BT){const ok=n.k==='perfect';if(ok&&it&&it.ks[ki])it.ks[ki].firstChild.animate([{filter:'brightness(2.6)'},{filter:'none'}],{duration:260,easing:'ease-out'})}else if(S){S.pop={n,g};if(S.air&&!mash)S.buf=true}},           // 떠 있을 때 친 「맞음」은 내려앉는 순간 뜀(0.25초 안에 잇달아 친 것은 빼고 — 마구 치기로는 못 삶)
  // 판정 글(공 밑 빈 곳) · 벗어난 톡 = 공이 옆으로 떨기만 함
  judge(k,dt){if(BT&&k!=='off')return;const e=document.createElement('b');e.className='tnJ '+k;e.textContent=k==='perfect'?'딱!':k==='off'?(dt<0?'빨라요':'늦어요'):k==='no'?'놓쳤어요':'좋아';if(k==='off'){offT=performance.now();e.style.marginLeft=dt<0?'-38px':'38px'}for(const o of box.querySelectorAll('.tnJ'))o.remove();box.append(e);
   e.animate([{transform:'translateX(-50%) scale(.7)',opacity:1},{transform:'translateX(-50%) scale(1.15)',opacity:1,offset:.2},{transform:'translateX(-50%)',opacity:1,offset:.7},{transform:'translateX(-50%)',opacity:0}],{duration:k==='off'||k==='no'?700:400,easing:'ease-out'}).onfinish=()=>e.remove();
   if(k==='off')bb.animate([{transform:'translateX(-5px)'},{transform:'translateX(5px)'},{transform:'translateX(-3px)'},{transform:'none'}],{duration:180})},
  missed(){if(performance.now()-offT>450)this.judge('no',0)},   /* 안 치고 지나간 박(빗나가게 친 박은 빨라요/늦어요가 이미 뜸) */
  // t 에 가장 가까운 치는 박에서 벗어난 만큼(초)
  offBy(t){let d=9;for(const x of TT)if(Math.abs(t-x)<Math.abs(d))d=t-x;return d},
  isHead(n){return K.some(k=>k.n===n)},
  frame(now){step(now);
   if(BT)for(const k of K){if(!k.n.k){if(k.br){k.br=false;k.x.classList.remove('br')}continue}
    if(k.br||k.n.k==='miss')continue;const wt=now-Math.min(k.n.T+(k.n.dt||0),now),dx=Math.abs(path(k.n.T+.02)-S.x);if(S.gone==null&&S.h+25<BX&&wt<.1||dx>BW&&wt<.1)continue;k.br=true;k.x.classList.add('br');smash(k,now)}
   if(BT){const m=v.segs.filter(x=>x.who==='pa'&&x.notes&&x.notes.length)[6],w=!m||now<m.a-4*B;if(w!==warm){warm=w;lf.style.visibility=w?'hidden':'';if(!w)lf.animate([{transform:'scale(1.4)'},{transform:'none'}],{duration:300})}}   /* 몸 풀기(처음 세 번) 동안은 남은 공을 안 보임 */
   if(BT){let i=W.length-1;while(i>=0&&W[i].t>now)i--;if(i!==pulse){pulse=i;const l=view.querySelector('.rnG');if(l&&i>=0&&now-W[i].t<.1){l.animate([{background:'#fff',transform:'scaleY(2)'},{transform:'none'}],{duration:220,easing:'ease-out'});if(!S.y&&!rdy)bb.animate([{transform:'scale(1.05,.95)'},{transform:'none'}],{duration:200,easing:'ease-out'})}}   /* 쿵 하는 박마다 땅 선이 번쩍 · 공은 제자리에서 끄덕 */
   const q=K.some(k=>!k.n.k&&now>=k.n.T-B&&now<k.n.T+.14)&&!S.y&&S.gone==null;if(q!==rdy){rdy=q;ball.classList.toggle('rdy',q);if(q&&bells<8&&K.some(k=>!k.run&&now>=k.n.T-B&&now<k.n.T)){bells++;J('준비','bell',420)}}}   /* 「땡」부터 칠 때까지 웅크림 */
   const gone=S.gone!=null;let h=S.h;
   S.d=!gone&&!S.y&&!S.pr&&(h<.5||h>=v.H()-.5&&h<v.H()+.5)?hop(now):0;h+=S.d+(S.dj?S.dj*Math.exp(-(now-S.s)/.05):0);
   if(LIVE._rally.blog)LIVE._rally.blog.push({now,pt:performance.now()/1000,m:gone?'b':S.pr?'p':S.y?'a':'r',u:S.x-(now-t0)*SPD,h,life,s:S.y&&S.s||null,safe:!!S.safe});
   const k=gone?'b':S.x.toFixed(1)+','+h.toFixed(1);if(k===last)return;last=k;ball.style.visibility=gone?'hidden':'visible';if(gone)return;
   ball.style.transform='translate('+S.x.toFixed(2)+'px,'+(-h).toFixed(2)+'px)';bu.style.transform='rotate('+(S.x/R*57.3%360).toFixed(1)+'deg)'}}}
const TX={WHEN:'발판을 밟을 때',HOW:'공이 발판을 밟을 때 톡!<br>글자 기차를 뛰어넘어요',HOP:'발판에서 톡!',TIP:'공이 발판을 밟을 때 톡!',DEMO:'이렇게 뛰어넘어요'},TB={WHEN:'상자가 공 위에 올 때',HOW:'상자가 공 위에 오면 톡!<br>내 차례엔 말만 해요',HOP:'상자가 공 위에 오면 톡',TIP:'상자가 공 위에 오면 톡',DEMO:''};
LIVE.train={on,beat,beats,LAGB,tx:k=>beat(k)?TB:TX,css,size,lay,sound,joined,make};
})();
