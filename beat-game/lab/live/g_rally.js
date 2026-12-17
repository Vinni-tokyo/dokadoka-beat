/* 연습 45초 · 받아 치기(여정 랠리 · 탭) — 규칙은 DAY_RULES §1 · 인터페이스는 core.js 맨 위 주석.
   박 = 0.533초(112.5BPM). 원어민 소리는 길이 그대로 칸 첫 박에 놓고, 듣기 칸 = 소리 길이를 2박 단위로 올림(최소 4박).
   차례: 시작 박 4 → 상대 말 덩어리마다[듣기 + 탭 2 · 쉼 2] → 상대 말 문장[듣기 + 탭] → 내 대답 천천히[듣기만]
        → 내 대답 덩어리마다[듣기 + 탭 2 · 쉼 2] → 내 대답 문장[듣기 + 탭] → 통째(상대 말 → 내 대답 · 글 숨김)[듣기 둘 + 탭]
   84박을 넘으면 ① 천천히를 뺌 ② 그래도 넘으면 상대 말 덩어리의 받아 침을 뺌(듣기만).
   돌려주는 값: {ok, first:[], taps(받아 친 수 · ±200ms), hit(±120ms 안), of(칠 박 수), reps(원어민 소리 수), beats} */
(function(){'use strict';
const BPM=112.5,BEAT=60/BPM,MAXB=84,esc=LIVE.esc;
if(!document.getElementById('ryCss')){const l=document.createElement('link');l.id='ryCss';l.rel='stylesheet';l.href='g_rally.css?v=2';document.head.append(l)}
let EXTRA=null;
const extra=()=>EXTRA||(EXTRA=fetch('extra.json').then(r=>r.json()).catch(()=>({})));

// 소리 길이 = 목소리가 나는 구간(파일 앞 빈 0.2초 · 뒤 빈 0.9초는 뺌 · 10ms 토막 크기 0.08 기준). 재생은 파일 그대로이고,
// 파일을 lead 만큼 일찍 틀어 「목소리 첫소리」를 칸 첫 박에 놓는다. 듣기 칸 = (목소리 길이 + 숨 TAIL)을 2박 단위로 올림.
const TAIL=.2;
function span(buf){const e=LIVE.audio.env(buf);let i=0,j=e.length-1;while(i<j&&e[i]<.08)i++;while(j>i&&e[j]<.08)j--;return {lead:i*.01,len:Math.min(buf.duration,(j+1)*.01)-i*.01}}
const voiced=buf=>span(buf).len;
const beatsOf=sec=>Math.max(4,Math.ceil((sec+TAIL)/BEAT/2-1e-6)*2);

// 박 짜기. d = {p:[초…], c:[초…], ps, s, slow}
function plan(d){
 const mk=(slow,tapP)=>{const S=[];let b=4,taps=0,reps=0,g=0;
  const lis=(who,what,i,sec,o)=>{const n=beatsOf(sec);S.push(Object.assign({kind:'listen',g,who,what,i,b,n,sec},o));b+=n;reps++};
  const hit=(who,what,idx,o)=>{const n=Math.ceil(idx.length*2/4)*4,notes=[];
   idx.forEach((ci,j)=>{notes.push({b:b+j*2,ci,head:true},{b:b+j*2+1,ci,head:false})});
   S.push(Object.assign({kind:'hit',g,who,what,b,n,idx,notes},o));b+=n;taps+=notes.length};
  const all=a=>a.map((_,i)=>i);
  d.p.forEach((sec,i)=>{lis('pa','chunk',i,sec);if(tapP)hit('pa','chunk',[i]);g++});
  lis('pa','sent',-1,d.ps);hit('pa','sent',all(d.p));g++;
  if(slow){lis('me','sent',-1,d.slow,{slow:true,first:true});g++}
  d.c.forEach((sec,i)=>{lis('me','chunk',i,sec,{first:!slow&&i===0});hit('me','chunk',[i]);g++});
  lis('me','sent',-1,d.s);hit('me','sent',all(d.c));g++;
  lis('pa','sent',-1,d.ps,{hide:true});lis('me','sent',-1,d.s,{hide:true});hit('me','sent',all(d.c),{hide:true});g++;
  return {segs:S,total:b,taps,reps,groups:g}};
 let r=mk(true,true),cut=0;
 if(r.total>MAXB){r=mk(false,true);cut=1}
 if(r.total>MAXB){r=mk(false,false);cut=2}
 r.cut=cut;r.sec=r.total*BEAT;return r}

async function loadAll(s,load){
 const ids=[...s.pa.chunks.map(c=>c.audio),...s.me.chunks.map(c=>c.audio),s.pa.audio,s.me.audio,s.me.audio+'_s'];
 const B=await Promise.all(ids.map(load)),np=s.pa.chunks.length,nc=s.me.chunks.length;
 const buf={p:B.slice(0,np),c:B.slice(np,np+nc),ps:B[np+nc],s:B[np+nc+1],slow:B[np+nc+2]};
 return {buf,dur:{p:buf.p.map(voiced),c:buf.c.map(voiced),ps:voiced(buf.ps),s:voiced(buf.s),slow:voiced(buf.slow)}}}
// 시험 · 표 뽑기용: 그 문장의 박 짜임
LIVE.rallyPlan=async key=>{const x=await loadAll(LIVE.sent(key),LIVE.audio.load);return Object.assign(plan(x.dur),{dur:x.dur})};

const bare=t=>String(t||'').replace(/[、。,.\s]/g,'');
const fs=(t,n)=>{const l=bare(t).length,k=n>2?4:0;return (l<=5?24:l<=7?20:l<=9?17:15)-k};

LIVE.reg('rally',{async run(stage,o){
 const rk=new URLSearchParams(location.search).get('rk');                 // 시험용: ?only=rally&rk=<문장 열쇠>
 if(rk&&LIVE.sent(rk))o=Object.assign({},o,{key:rk,item:LIVE.item(rk),sent:LIVE.sent(rk)});
 const s=o.sent,X=(await extra())[o.key]||{};
 if(stage.aborted)return;
 const tagPa=(s.role&&s.role!=='상대'?s.role:'상대')+' 말';
 const root=document.createElement('div');root.className='ry';root.dataset.who='pa';
 root.innerHTML='<div class="ryTop"><span class="ryNat">원어민</span><span class="rySpd"></span><span class="ryPips"></span></div>'
  +'<div class="ryPanel"><div class="ryWho"><span class="ryTag"></span><span class="ryKo"></span></div><div class="ryCards"></div><div class="ryNote"></div></div>'
  +'<div class="ryWave"></div>'
  +'<div class="ryLaneBox"><div class="ryCue">소리를 불러와요</div><div class="ryLane"></div></div><div class="ryFlash"></div>';
 const $=c=>root.querySelector(c),panel=$('.ryPanel'),tag=$('.ryTag'),ko=$('.ryKo'),cards=$('.ryCards'),note=$('.ryNote'),spd=$('.rySpd'),nat=$('.ryNat'),pips=$('.ryPips'),cue=$('.ryCue'),lane=$('.ryLane'),flash=$('.ryFlash');
 $('.ryWave').append(stage.wave.el);stage.win.append(root);

 let L;try{L=await loadAll(s,stage.audio.load)}catch(e){if(stage.aborted)return;throw e}
 if(stage.aborted)return;
 const P=plan(L.dur),segs=P.segs,notes=[];
 for(const g of segs){if(g.kind==='listen')g.buf=g.slow?L.buf.slow:g.what==='sent'?L.buf[g.who==='pa'?'ps':'s']:L.buf[g.who==='pa'?'p':'c'][g.i];else notes.push(...g.notes)}
 pips.innerHTML='<i></i>'.repeat(P.groups);

 const T0=stage.beat.start(BPM),T=b=>T0+b*BEAT,heads=new Set(notes.filter(n=>n.head).map(n=>n.b));
 stage.beat.on((n,when)=>{if(heads.has(Math.round((when-T0)/BEAT)))stage.sfx('tick',when)});   // 덩어리 첫 박 = 센 박
 LIVE._rally={T0,BEAT,T,segs,notes,plan:P};                              /* 시험에서 박 시각을 읽는 곳 */
 stage.wave.native(segs[0].buf,T(segs[0].b)-span(segs[0].buf).lead);

 // ── 탭: 가장 가까운 아직 안 친 박(±200ms 안)에 붙임. 그 밖의 탭은 아무 일도 없음 ──
 let got=0,hit=0;
 stage.tapZone(stage.win,e=>{let best=null,bd=9;
  for(const n of notes){if(n.k)continue;const dt=e.t-T(n.b);if(Math.abs(dt)<Math.abs(bd)){bd=dt;best=n}}
  if(!best||Math.abs(bd)>LIVE.JUDGE.near)return;
  best.k=stage.judgeTap(bd);best.dt=bd;best.raw=e.raw;got++;if(Math.abs(bd)<=LIVE.JUDGE.good)hit++;
  if(best.el){best.el.classList.add('ok');best.el.animate([{transform:'scale(1.55)'},{transform:'scale(1)'}],{duration:180,easing:'ease-out'})}
  flash.animate([{opacity:best.k==='near'?.45:.9},{opacity:0}],{duration:200,easing:'ease-out'})});

 // ── 그림(귀에 들리는 시계를 읽기만 함) ──
 let off=null;
 const clock=()=>{const p=performance.now()/1000,a=stage.now();if(off===null||Math.abs(a-p-off)>.05)off=a-p;else off+=(a-p-off)*.1;return p+off};
 const card=(c,i,side,seg)=>{const kana=side===s.me?(c.kana||(X.cr||[])[i]||''):c.kana,n=side.chunks.length;
  if(seg.hide)return '<div class="ryCard"><span class="ko big">'+esc(c.ko)+'</span></div>';
  return '<div class="ryCard"><small class="kana jp" lang="ja">'+(kana&&bare(kana)!==bare(c.jp)?esc(kana):'&nbsp;')+'</small><b class="jp" lang="ja" style="font-size:'+fs(c.jp,n)+'px">'+esc(c.jp)+'</b>'
   +'<span class="rd">'+esc(c.sound)+'</span><span class="ko">'+esc(c.ko)+'</span></div>'};
 let laneSeg=null,curSeg=null,curWho='',curCard=-2;
 function buildLane(h){
  laneSeg=h;lane.textContent='';lane.className='ryLane'+(h&&h.n>4?' n8':'');
  if(!h){lane.innerHTML='<div class="ryGrp rest wide"><div class="ryDots">'+'<span class="ryN rest"><b></b></span>'.repeat(4)+'</div><div class="ryLbl">손은 쉬고 · 소리만</div></div>';return}
  const side=s[h.who],grp=(lbl,rest)=>{const g=document.createElement('div');g.className='ryGrp'+(rest?' rest':'');g.innerHTML='<div class="ryDots"></div><div class="ryLbl">'+esc(lbl)+'</div>';lane.append(g);return g.firstChild};
  h.idx.forEach((ci,j)=>{const d=grp(h.hide?side.chunks[ci].ko:side.chunks[ci].sound||side.chunks[ci].ko);
   for(const n of h.notes.slice(j*2,j*2+2)){const el=document.createElement('span');el.className='ryN'+(n.head?' head':'')+(n.k&&n.k!=='miss'?' ok':'');el.innerHTML='<i></i><b></b>';d.append(el);n.el=el;n.ring=el.firstChild}});
  for(let r=h.idx.length*2;r<h.n;r+=2)grp('쉼',true).innerHTML='<span class="ryN rest"><b></b></span><span class="ryN rest"><b></b></span>'}
 function setCards(seg,ci){curCard=ci;const k=seg.kind==='listen'?'v':'m';
  [...cards.children].forEach((el,i)=>{el.classList.toggle('v',k==='v'&&(ci===-1||ci===i));el.classList.toggle('m',k==='m'&&ci===i)})}
 function show(seg,si){
  curSeg=seg;const side=s[seg.who],ch=seg.what==='chunk'?side.chunks[seg.kind==='listen'?seg.i:seg.idx[0]]:null;
  root.dataset.who=seg.who;root.classList.toggle('hide',!!seg.hide);
  if(seg.who!==curWho){curWho=seg.who;panel.animate([{transform:'translateX('+(seg.who==='me'?18:-18)+'px)',opacity:.3},{transform:'none',opacity:1}],{duration:220,easing:'ease-out'})}
  tag.textContent=seg.who==='pa'?tagPa:seg.first?'이제 내 차례 말':'내 대답';
  ko.textContent=side.ko;
  cards.className='ryCards n'+side.chunks.length;cards.innerHTML=side.chunks.map((c,i)=>card(c,i,side,seg)).join('');
  for(const el of cards.querySelectorAll('b.jp,.kana')){let f=parseFloat(getComputedStyle(el).fontSize),lo=el.tagName==='B'?12:8;while(f>lo&&el.scrollWidth>el.clientWidth)el.style.fontSize=(--f)+'px'}   /* 칸 폭에 맞춰 글자 줄이기 */
  note.textContent=ch?ch.note||'':seg.hide?'글 없이 · 뜻만 보고 통째로':seg.slow?'천천히 한 번 · 이번엔 듣기만 해요':'이어서 한 문장으로';
  spd.textContent=seg.kind!=='listen'?'':seg.slow?'· 천천히':'· 실제 빠르기';nat.style.visibility=seg.kind==='listen'?'':'hidden';
  [...pips.children].forEach((p,i)=>{p.className=i<seg.g?'done':i===seg.g?'now':''});
  // 박 점 줄: 듣는 동안 다음에 칠 박을 흐리게 미리 보여 줌
  let h=seg.kind==='hit'?seg:null;for(let j=si+1;!h&&j<segs.length&&segs[j].g===seg.g;j++)if(segs[j].kind==='hit')h=segs[j];
  if(h!==laneSeg||!lane.firstChild)buildLane(h);
  lane.classList.toggle('pre',seg.kind!=='hit');
  cue.className='ryCue'+(seg.kind==='hit'?' me':'');
  cue.textContent=seg.kind==='hit'?'내 차례 · 박 점에 맞춰 톡 톡':h?'먼저 듣고 · 바로 받아 쳐요':'귀로만 들어요';
  setCards(seg,seg.kind==='listen'?seg.i:seg.idx[0]);
  stage.line(ch?'<b>'+esc(ch.ko)+'</b>'+(ch.sound?' · '+esc(ch.sound):''):'<b>'+esc(side.ko)+'</b>'+(seg.hide||!side.sound?'':' · '+esc(side.sound)))}
 let shown=-1,dotOn=-9,done=false;
 function frame(){
  if(done||stage.aborted||!root.isConnected)return;
  const now=clock()+.008,bp=(now-T0)/BEAT;
  let si=0;while(si+1<segs.length&&bp>=segs[si+1].b)si++;
  if(si!==shown){shown=si;show(segs[si],si)}
  const seg=segs[si],d=bp<0?-1:Math.floor(bp<seg.b?bp:bp-seg.b)%4;
  if(d!==dotOn){dotOn=d;stage.dots(4,d)}
  if(laneSeg)for(const n of laneSeg.notes){
   const left=n.b-bp;                                   // 남은 박
   if(!n.k&&left*BEAT<-LIVE.JUDGE.near){n.k='miss';n.el.classList.add('miss')}
   if(n.k||left>1.5){if(n.ring.style.opacity!=='0')n.ring.style.opacity='0';continue}
   const c=Math.max(0,Math.min(1,left));n.ring.style.opacity=String(left>1?(1.5-left)*1.2:1-c*.4);n.ring.style.transform='translate(-50%,-50%) scale('+(1+c*(laneSeg.n>4?.9:1.25)).toFixed(3)+')'}
  if(seg.kind==='hit'){let ci=seg.idx[0];for(const n of seg.notes)if(bp>=n.b-.5)ci=n.ci;if(ci!==curCard)setCards(seg,ci)}
  requestAnimationFrame(frame)}
 requestAnimationFrame(frame);

 // ── 소리 예약: 칸마다 0.3초 앞에서(닫으면 더 예약하지 않음) ──
 for(const seg of segs){
  if(!await stage.at(T(seg.b)-.3)){done=true;return}
  stage.beat.start(BPM,{at:T(seg.b)});                  // 칸 첫 박이 센 박이 되게 반주를 다시 맞춤(시계 T 는 그대로)
  if(seg.kind==='listen')stage.audio.playBuf(seg.buf,{when:T(seg.b)-span(seg.buf).lead})}
 const ok=await stage.at(T(P.total)+.15);done=true;if(!ok)return;
 return {ok:true,first:[],taps:got,hit,of:P.taps,reps:P.reps,beats:P.total}}});
})();
