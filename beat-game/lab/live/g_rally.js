/* 연습 · 받아 치기(여정 랠리 · 탭) — 12-17 검수 뒤 리드가 정한 흐름(DAY_RULES §1 대신). 인터페이스는 core.js 맨 위 주석.
   박 = 0.533초(112.5BPM). 원어민 소리는 길이 그대로, 목소리 첫소리를 칸 첫 박에 놓는다.
   ① 상대 말(듣기만 · 탭 없음): 덩어리마다 → 문장 통째 1번
   ② 내가 할 말: 천천히 1번(듣기만) → 덩어리마다[듣기 + 탭 2 · 쉼 2] → 문장[듣기 + 탭] × 2
   ③ 통째 2번: 상대 말(듣기) → 내 대답 자리(원어민 대답이 작게 깔리고 그 박에 침) · 둘째 번은 일본어 글 숨김
   치는 것은 내 대답뿐. 86박(45.9초)을 넘으면 천천히를 빼고, 그래도 넘으면 ②의 문장 둘째 번을 뺀다.
   처음 하는 사람에게는 첫 치는 칸 앞에 「따라 쳐 보기」 한 마디(채점 없음 · 두 박 맞히면 바로 시작 · 최대 4마디).
   돌려주는 값: {ok, first:[], taps(받아 친 수 ±200ms), hit(±120ms 안), of(칠 박 수), reps(원어민 소리 수), beats, meWave:[0~1…](박마다 친 자국)} */
(function(){'use strict';
const BPM=112.5,BEAT=60/BPM,MAXB=86,TAIL=.2,QUIET=.25,esc=LIVE.esc,Q=new URLSearchParams(location.search);
if(!document.getElementById('ryCss')){const l=document.createElement('link');l.id='ryCss';l.rel='stylesheet';l.href='g_rally.css?v=6';document.head.append(l)}

// 소리 길이 = 목소리가 나는 구간(파일 앞 빈 0.2초 · 뒤 빈 0.9초는 뺌 · 10ms 토막 크기 0.08 기준). 재생은 파일 그대로이고,
// 파일을 lead 만큼 일찍 틀어 「목소리 첫소리」를 칸 첫 박에 놓는다.
// 듣기 칸 = (목소리 길이 + 숨)을 2박 단위로 올림(최소 4박). 바로 뒤에 치는 칸이 오면 숨 = 1박(그 1박에 「내 차례」로 바뀌고 고리가 다가옴).
function span(buf){const e=LIVE.audio.env(buf);let i=0,j=e.length-1;while(i<j&&e[i]<.08)i++;while(j>i&&e[j]<.08)j--;return {lead:i*.01,len:Math.min(buf.duration,(j+1)*.01)-i*.01}}
const voiced=buf=>span(buf).len;
const beatsOf=(sec,tail)=>Math.max(4,Math.ceil((sec+tail)/BEAT/2-1e-6)*2);

// 박 짜기. d = {p:[초…], c:[초…], ps, s, slow}
function plan(d){
 const mk=(slow,rep2)=>{const S=[];let b=0,taps=0,reps=0,g=0;
  const lis=(ph,who,what,i,sec,o)=>{o=o||{};const n=beatsOf(sec,o.pre?BEAT:TAIL);S.push(Object.assign({kind:'listen',ph,g,who,what,i,b,n,sec},o));b+=n;reps++};
  const hit=(ph,what,idx,n,o)=>{const notes=[];idx.forEach((ci,j)=>{notes.push({b:b+j*2,ci,head:true},{b:b+j*2+1,ci,head:false})});
   S.push(Object.assign({kind:'hit',ph,g,who:'me',what,b,n,idx,notes},o));b+=n;taps+=notes.length};
  const all=d.c.map((_,i)=>i),hs=all.length*2;
  d.p.forEach((sec,i)=>{lis(0,'pa','chunk',i,sec);g++});lis(0,'pa','sent',-1,d.ps);g++;
  if(slow){lis(1,'me','sent',-1,d.slow,{slow:true});g++}
  d.c.forEach((sec,i)=>{lis(1,'me','chunk',i,sec,{pre:true});hit(1,'chunk',[i],4);g++});
  for(let r=0;r<(rep2?2:1);r++){lis(1,'me','sent',-1,d.s,{pre:true});hit(1,'sent',all,hs);g++}
  for(let r=0;r<2;r++){lis(2,'pa','sent',-1,d.ps,{pre:true,hide:r===1});hit(2,'sent',all,Math.max(hs,beatsOf(d.s,TAIL)),{along:true,hide:r===1});reps++;g++}
  return {segs:S,total:b,taps,reps,groups:g}};
 let r=mk(true,true),cut=0;
 if(r.total+2>MAXB){r=mk(false,true);cut=1}
 if(r.total+2>MAXB){r=mk(false,false);cut=2}
 const lead=r.total+2<68?4:2;                                   // 시작 박(짧은 문장은 4박)
 for(const g of r.segs){g.b+=lead;if(g.notes)for(const n of g.notes)n.b+=lead}
 r.total+=lead;r.lead=lead;r.cut=cut;r.sec=r.total*BEAT;return r}

async function loadAll(s,load){
 const ids=[...s.pa.chunks.map(c=>c.audio),...s.me.chunks.map(c=>c.audio),s.pa.audio,s.me.audio,s.me.audio+'_s'];
 const B=await Promise.all(ids.map(load)),np=s.pa.chunks.length,nc=s.me.chunks.length;
 const buf={p:B.slice(0,np),c:B.slice(np,np+nc),ps:B[np+nc],s:B[np+nc+1],slow:B[np+nc+2]};
 return {buf,dur:{p:buf.p.map(voiced),c:buf.c.map(voiced),ps:voiced(buf.ps),s:voiced(buf.s),slow:voiced(buf.slow)}}}
// 시험 · 표 뽑기용: 그 문장의 박 짜임
LIVE.rallyPlan=async key=>{const x=await loadAll(LIVE.sent(key),LIVE.audio.load);return Object.assign(plan(x.dur),{dur:x.dur})};

const bare=t=>String(t||'').replace(/[、。,.\s]/g,'');
const fs=(t,n)=>{const l=bare(t).length;return (l<=4?30:l<=6?26:l<=8?22:19)-(n>2?4:0)};
const PH=['상대 말','내가 할 말','통째'];

LIVE.reg('rally',{async run(stage,o){
 const rk=Q.get('rk');                                                   // 시험용: ?only=rally&rk=<문장 열쇠> · &tut=0|1
 if(rk&&LIVE.sent(rk))o=Object.assign({},o,{key:rk,item:LIVE.item(rk),sent:LIVE.sent(rk)});
 const s=o.sent;
 const tagPa=(s.role&&s.role!=='상대'?s.role:'상대')+' 말';
 const root=document.createElement('div');root.className='ry';root.dataset.who='pa';
 root.innerHTML='<div class="ryTop"><span class="ryPh"></span><span class="ryStep"></span></div>'
  +'<div class="ryPanel"><div class="ryWho"><span class="ryTag"></span></div><div class="ryCards"></div><div class="ryNote"></div></div>'
  +'<div class="ryWave"></div>'
  +'<div class="ryLaneBox"><div class="ryLane"></div><div class="ryState">소리를 불러와요</div></div><div class="ryFlash"></div>';
 const $=c=>root.querySelector(c),panel=$('.ryPanel'),tag=$('.ryTag'),cards=$('.ryCards'),note=$('.ryNote'),phEl=$('.ryPh'),stepEl=$('.ryStep'),state=$('.ryState'),lane=$('.ryLane'),flash=$('.ryFlash');
 $('.ryWave').append(stage.wave.el);stage.win.append(root);stage.dots(0,-1);       // 박 표시는 창 안 한 줄뿐

 let L;try{L=await loadAll(s,stage.audio.load)}catch(e){if(stage.aborted)return;throw e}
 if(stage.aborted)return;
 const P=plan(L.dur),segs=P.segs,notes=[],live=[];                       // notes = 채점하는 박 · live = 따라 쳐 보기 박까지
 for(const g of segs){if(g.kind==='listen')g.buf=g.slow?L.buf.slow:g.what==='sent'?L.buf[g.who==='pa'?'ps':'s']:L.buf[g.who==='pa'?'p':'c'][g.i];else{if(g.along)g.buf=L.buf.s;notes.push(...g.notes)}}
 live.push(...notes);
 const gOf=[0,0,0],g0=[];for(const g of segs){if(g0[g.ph]==null)g0[g.ph]=g.g;gOf[g.ph]=g.g-g0[g.ph]+1}

 const T0=stage.beat.start(BPM),T=b=>T0+b*BEAT;
 stage.beat.on((n,when)=>{const b=Math.round((when-T0)/BEAT);if(live.some(n=>n.head&&n.b===b))stage.sfx('tick',when)});   // 덩어리 첫 박 = 센 박
 const R=LIVE._rally={T0,BEAT,T,segs,notes,live,plan:P,tutBars:0};       /* 시험에서 박 시각을 읽는 곳 */
 stage.wave.native(segs[0].buf,T(segs[0].b)-span(segs[0].buf).lead);

 // ── 탭(화면 어디든 · ✕ 만 빼고): 가장 가까운 아직 안 친 박(±200ms 안)에 붙임 ──
 let got=0,hit=0,tapsAll=0,lastT=-9,hintT=0,reminded=false,curSeg=null,view='listen';
 const near=(t,judged)=>{let best=null,bd=9;for(const n of live){if(judged?(!n.k||n.k==='miss'):n.k)continue;const dt=t-T(n.b);if(Math.abs(dt)<Math.abs(bd)){bd=dt;best=n}}return Math.abs(bd)<=LIVE.JUDGE.near?[best,bd]:[null,0]};
 const say=(t,sec)=>{stage.judge(t,'info');hintT=performance.now()+sec*1000};
 stage.tapZone(document.getElementById('play')||stage.win,e=>{
  const quick=e.t-lastT<.18;lastT=e.t;
  const [n,dt]=near(e.t,false);
  if(!n){const [j]=near(e.t,true);
   if(j){j.multi=true;if(j.k==='perfect'){j.k='good'}say('천천히!',1)}        // 한 박에 두 번 → 최대 「좋아」
   else if(view==='listen')say('듣고 나서',1);
   else tapsAll++;
   return}
  tapsAll++;
  let k=LIVE.judge(dt);if(quick){n.multi=true;if(k==='perfect')k='good'}
  n.k=k;n.dt=dt;n.raw=e.raw;n.bias=dt+LIVE.lat.offset();
  if(quick)say('천천히!',1);else{hintT=0;stage.judge(LIVE.JUDGE_KO[k],k)}
  stage.sfx(k==='perfect'?'perfect':'hit');stage.wave.me(1);
  if(!n.tut){got++;if(Math.abs(dt)<=LIVE.JUDGE.good)hit++}
  if(n.el){n.el.classList.add('ok');n.el.animate([{transform:'scale(1.55)'},{transform:'scale(1)'}],{duration:180,easing:'ease-out'})}
  flash.animate([{opacity:k==='near'?.45:.9},{opacity:0}],{duration:200,easing:'ease-out'})},{wave:false});

 // ── 그림(귀에 들리는 시계를 읽기만 함) ──
 let off=null;
 const clock=()=>{const p=performance.now()/1000,a=stage.now();if(off===null||Math.abs(a-p-off)>.05)off=a-p;else off+=(a-p-off)*.1;return p+off};
 const card=(c,i,side,seg)=>{const n=side.chunks.length;
  if(seg.hide)return '<div class="ryCard"><span class="ko big">'+esc(c.ko)+'</span></div>';
  return '<div class="ryCard"><b class="jp" lang="ja" style="font-size:'+fs(c.jp,n)+'px">'+esc(c.jp)+'</b><span class="rd">'+esc(c.sound||c.kana||'')+'</span><span class="ko">'+esc(c.ko)+'</span></div>'};
 let laneSeg=null,curWho='',curCard=-9;
 function buildLane(h){
  laneSeg=h;lane.textContent='';lane.className='ryLane'+(h&&h.n>4?' n8':'');
  root.classList.toggle('nolane',!h);if(!h)return;
  const grp=(lbl,rest)=>{const g=document.createElement('div');g.className='ryGrp'+(rest?' rest':'');g.innerHTML='<div class="ryDots"></div><div class="ryLbl">'+esc(lbl)+'</div>';lane.append(g);return g.firstChild};
  const rest=()=>{grp('쉼',true).innerHTML='<span class="ryN rest"><b></b></span><span class="ryN rest"><b></b></span>'};
  const put=(d,ns)=>{for(const n of ns){const el=document.createElement('span');el.className='ryN'+(n.head?' head':'')+(n.k&&n.k!=='miss'?' ok':'');el.innerHTML='<i></i><b></b>';d.append(el);n.el=el;n.ring=el.firstChild}};
  if(h.kind==='tut'){rest();put(grp('👆 닫힐 때 톡'),h.notes);return}
  h.idx.forEach((ci,j)=>{const c=s.me.chunks[ci];put(grp(h.hide?c.ko:c.sound||c.ko),h.notes.slice(j*2,j*2+2))});
  for(let r=h.idx.length*2;r<h.n;r+=2)rest()}
 function setCards(seg,ci){curCard=ci;const k=seg.kind==='listen'?'v':'m';
  [...cards.children].forEach((el,i)=>{el.classList.toggle('v',k==='v'&&(ci===-1||ci===i));el.classList.toggle('m',k==='m'&&ci===i)})}
 function show(seg,si){
  curSeg=seg;view=seg.kind==='listen'?'listen':'hit';
  const side=s[seg.who],ch=seg.what==='chunk'?side.chunks[seg.kind==='listen'?seg.i:seg.idx[0]]:null,tut=seg.kind==='tut';
  root.dataset.who=seg.who;root.dataset.view=view;root.classList.toggle('hide',!!seg.hide);
  if(seg.who!==curWho){curWho=seg.who;panel.animate([{transform:'translateX('+(seg.who==='me'?16:-16)+'px)',opacity:.3},{transform:'none',opacity:1}],{duration:220,easing:'ease-out'})}
  tag.textContent=seg.who==='pa'?tagPa+' · 듣기':tut?'내가 할 말 · 따라 쳐 보기':seg.slow?'내가 할 말 · 먼저 듣기':seg.along?'내 대답 · 같이 치기':seg.kind==='hit'?'내가 할 말 · 치기':'내가 할 말 · 듣기';
  cards.className='ryCards n'+side.chunks.length;cards.innerHTML=side.chunks.map((c,i)=>card(c,i,side,seg)).join('');
  for(const el of cards.querySelectorAll('b.jp')){let f=parseFloat(el.style.fontSize);while(f>13&&el.scrollWidth>el.clientWidth)el.style.fontSize=(--f)+'px'}   /* 칸 폭에 맞춰 글자 줄이기 */
  note.textContent=tut?'손 풀기 한 마디 · 점수는 안 매겨요':ch?ch.note||'':seg.slow?'천천히 한 번 · 귀로만 들어요':seg.along?(seg.hide?'글 없이 · 뜻만 보고 같이 말하듯':'원어민 소리에 맞춰 같이 말하듯'):seg.ph===2?(seg.hide?'이번엔 글 없이 · 뜻만 보고':'처음부터 통째로'):'이어서 한 문장으로';
  phEl.innerHTML=PH.map((p,i)=>'<span class="'+(i===seg.ph?'now':i<seg.ph?'done':'')+'">'+p+'</span>').join('<i>›</i>');
  stepEl.textContent=(seg.g-g0[seg.ph]+1)+'/'+gOf[seg.ph];
  // 박 점 줄: 듣는 동안은 다음에 칠 박을 회색으로만 미리 보여 줌(연두 · 고리는 내 차례가 된 뒤에만)
  let h=view==='hit'?seg:null;for(let j=si+1;!h&&j<segs.length&&segs[j].g===seg.g;j++)if(segs[j].kind==='hit')h=segs[j];
  if(h!==laneSeg||!lane.firstChild)buildLane(h);
  lane.classList.toggle('pre',view!=='hit');
  state.className='ryState '+(view==='hit'?'me':'v');
  state.textContent=tut?'연두 점이 닫힐 때 화면을 톡':seg.along?'내 차례 · 같이 톡 톡':view==='hit'?'내 차례 · 톡 톡':seg.slow?'듣기 · 천천히':'듣기';
  setCards(seg,tut?-9:seg.kind==='listen'?seg.i:seg.idx[0]);
  hintT=0;stage.judge('');                                              // 칸이 바뀌면 앞 판정 글 지움
  stage.line(ch?'<b>'+esc(ch.ko)+'</b>'+(ch.sound?' · '+esc(ch.sound):''):'<b>'+esc(side.ko)+'</b>'+(seg.hide||!side.sound?'':' · '+esc(side.sound)))}
 let shown=null,done=false;
 const vb=g=>g.kind==='hit'?g.b-1:g.b;                                   // 치는 칸 화면은 첫 박 1박 앞에서 켜짐(그때는 목소리가 끝나 있음)
 function frame(){
  if(done||stage.aborted||!root.isConnected)return;
  const now=clock()+.008,bp=(now-T0)/BEAT;
  let si=0;while(si+1<segs.length&&bp>=vb(segs[si+1]))si++;
  const seg=segs[si];if(seg!==shown){shown=seg;show(seg,si)}
  if(hintT&&performance.now()>hintT){hintT=0;stage.judge('')}
  for(const n of live){if(n.end)continue;const late=(bp-n.b)*BEAT;if(late<=LIVE.JUDGE.near)continue;
   n.end=true;if(!n.k){n.k='miss';if(n.el)n.el.classList.add('miss')}
   else if((n.k==='perfect'||n.k==='good')&&!n.multi)LIVE.lat.add(n.bias-LIVE.lat.offset())}   // 쏠림 표본: 한 박에 한 번 친 「딱!·좋아」만
  if(!reminded&&got===0&&notes[1].k==='miss'&&notes[0].k==='miss'){reminded=true;say('화면을 톡',2.2);state.textContent='연두 점이 닫힐 때 화면을 톡'}
  if(laneSeg)for(const n of laneSeg.notes){
   const left=n.b-bp;                                   // 남은 박
   if(n.k||left>1||view!=='hit'){if(n.ring.style.opacity!=='0')n.ring.style.opacity='0';continue}
   const c=Math.max(0,left);n.ring.style.opacity=String(1-c*.45);n.ring.style.transform='translate(-50%,-50%) scale('+(1+c*(laneSeg.n>4?.9:1.25)).toFixed(3)+')'}
  if(seg.kind==='hit'){let ci=seg.idx[0];for(const n of seg.notes)if(bp>=n.b-.5)ci=n.ci;if(ci!==curCard)setCards(seg,ci)}
  requestAnimationFrame(frame)}
 requestAnimationFrame(frame);

 // ── 소리 예약: 칸마다 0.3초 앞에서(닫으면 더 예약하지 않음) ──
 const tq=Q.get('tut');let tutLeft=(tq!=null?tq==='1':!LIVE.order.some(LIVE.rec.learned))?4:0,tutAt=segs.findIndex(g=>g.kind==='listen'&&g.pre&&g.ph===1);
 for(let i=0;i<segs.length;i++){
  if(tutLeft&&i===tutAt){                               // 따라 쳐 보기 한 마디를 끼움(뒤 칸은 4박씩 밀림)
   const b=segs[i].b,t={kind:'tut',ph:1,g:segs[i].g,who:'me',what:'tut',b,n:4,idx:[],notes:[{b:b+2,head:true,tut:true},{b:b+3,tut:true}]};
   for(let j=i;j<segs.length;j++){segs[j].b+=4;if(segs[j].notes)for(const n of segs[j].notes)n.b+=4}
   segs.splice(i,0,t);live.push(...t.notes);P.total+=4;R.tutBars++;tutLeft--;tutAt=i+1}
  const seg=segs[i];
  if(!await stage.at(T(seg.b)-.3)){done=true;return}
  stage.beat.start(BPM,{at:T(seg.b)});                  // 칸 첫 박이 센 박이 되게 반주를 다시 맞춤(시계 T 는 그대로)
  if(seg.buf)stage.audio.playBuf(seg.buf,{when:T(seg.b)-span(seg.buf).lead,gain:seg.along?QUIET:1});
  if(seg.kind==='tut'){if(!await stage.at(T(seg.b+4)-.32)){done=true;return}if(seg.notes.every(n=>n.k&&n.k!=='miss'))tutLeft=0}}
 const ok=await stage.at(T(P.total)+.25);done=true;if(!ok)return;
 if(tapsAll>=8&&got/P.taps<.2)LIVE.lat.reset();        // 거의 못 맞힌 판(난타 · 보정 틀어짐) → 쏠림 보정을 0 으로
 const W={perfect:1,good:.75,near:.45};
 return {ok:true,first:[],taps:got,hit,of:P.taps,reps:P.reps,beats:P.total,meWave:notes.map(n=>W[n.k]||.1)}}});
})();
