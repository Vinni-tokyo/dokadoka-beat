/* 연습 · 받아 치기(여정 랠리 · 탭) — 12-17 밤: 기존 리듬게임의 대화 곡 음원과 박 표 위에서 돈다(리드 결정). 인터페이스는 core.js 맨 위 주석.
   소리 = journey_audio/duo-<이름>_<빠르기>bpm_g2.mp3(반주 + 원어민 목소리가 한 음원 · 속도 그대로) · 박 표 = try/duo_n5_g2.dat(B 박 길이 · segments[].hits[].t).
   곡은 묶음 넷(기 · 승 · 전 · 결)이고 묶음마다 [상대 말 듣는 마디 → (상대 말 치는 마디 2) → 내 대답 듣는 마디 → 내 대답 치는 마디 2].
   연습 판은 마디를 통째로만 고른다(박은 한 번도 안 끊김): 앞머리 마디와 「상대 말 치는 마디」는 건너뛰고
     묶음마다  상대 말(듣기만) → 내 대답(듣기) → 내 차례 → 내 차례   ×4  → 끝마디.   (그대로면 첫 내 차례가 5.7초를 넘는 느린 곡 — 박 0.66초 이상 — 은 첫 묶음의 「내 대답 듣기」도 건너뜀)
   박 시계 = 곡의 박 길이 B 와 마디 자리. 박 점 · 다가오는 고리 · 판정이 모두 이 시계를 쓴다. 뼈대 반주(킥 · 하이햇)는 끔(quiet · 「따라 쳐 보기」 동안만 켬).
   치는 음 = 박 표의 그 마디 음(기존 게임과 같은 것). 다만 덩어리 머리를 먼저 두고 ① 앞뒤 음과 반 박보다 가까운 음 ② 음절 맞춤 오차(err_ms)가 25ms 를 넘는 안쪽 음은 뺀다. 누르기 음은 머리만 톡.
   천천히 듣기는 뺌(곡 빠르기에 맞는 천천히 판이 없음 · 앞의 「오늘 말 소개」가 박 없이 맡음). 탭 자국은 박 점과 창 둘레 연두 빛뿐(물결은 원어민 소리만).
   처음 하는 사람에게는 곡 앞에 「따라 쳐 보기」 한 마디(곡 빠르기 · 채점 없음 · 두 박 맞히면 바로 곡 · 최대 4마디).
   돌려주는 값: {ok, first:[], taps(받아 친 수 ±200ms), hit(±120ms 안), of(칠 음 수), reps(원어민 소리 마디 수), beats, meWave:null} */
(function(){'use strict';
const PRE=.12,esc=LIVE.esc,Q=new URLSearchParams(location.search);
if(!document.getElementById('ryCss')){const l=document.createElement('link');l.id='ryCss';l.rel='stylesheet';l.href='g_rally.css?v=20';document.head.append(l)}
let DATP=null;const dat=()=>DATP||(DATP=fetch('../../try/duo_n5_g2.dat').then(r=>r.json()));

// 그 마디에서 칠 음(곡 초 · 마디 시작부터)
function pick(e,me,seg){const slots=me.chunk_slots,keep=[],head=h=>slots.includes(h.pos);
 for(const h of [...seg.hits.filter(head),...seg.hits.filter(h=>!head(h)&&Math.abs(h.err_ms||0)<=25)])if(keep.every(k=>Math.abs(h.pos-k.pos)>=1))keep.push(h);
 return keep.sort((a,b)=>a.t-b.t).map(h=>{let ci=0;slots.forEach((s,i)=>{if(h.pos>=s)ci=i});return {pos:h.pos,rel:h.t-seg.t_resp,ci}})}
// 마디 짜기: bars = [{kind:'listen'|'hit', who, src(곡 초), p(판 초 · 첫 마디 시작 = 0), notes?, vend(목소리 끝 · 마디 시작부터)}]
function plan(e){
 const B=e.B,BAR=4*B,S=e.segments,me=e.parts.find(p=>p.speaker==='me'),pa=e.parts.find(p=>p.speaker==='partner'),bars=[];let taps=0,reps=0;
 const vend=t=>{const b=e.bars.find(x=>Math.abs(x.t-t)<.01),c=b&&(b.chunks||b.guide_chunks);return c&&c.length?c[c.length-1].t+c[c.length-1].len_s-t:BAR*.7};
 const add=(kind,who,src,o)=>{bars.push(Object.assign({kind,who,src,p:bars.length*BAR,vend:vend(src)},o));reps++};
 for(let i=0;i+3<S.length;i+=4){const A=S[i],C=S[i+2],blk=i/4;
  add('listen','pa',A.t_call,{blk});
  if(!(blk===0&&.42+8*B>5.7))add('listen','me',C.t_call,{blk});
  for(const g of [C,S[i+3]]){const notes=pick(e,me,g);taps+=notes.length;add('hit','me',g.t_resp,{blk,notes,hide:i+4>=S.length&&g===S[i+3]})}}
 const endT=e.end_bar*BAR;if(e.file_len_s-endT>.3)bars.push({kind:'listen',who:'end',src:endT,p:bars.length*BAR,vend:0,len:e.file_len_s-endT});
 const total=bars.reduce((a,b)=>a+(b.len||BAR),0);
 return {B,BAR,bpm:60/B,bars,me,pa,taps,reps,sec:total,beats:Math.round(total/B),first:bars.find(b=>b.kind==='hit').p}}
// 고른 마디를 이어 붙인 소리(속도 · 높이 그대로 · 마디 통째). 목소리 첫 자음이 박보다 앞에 놓인 곡이 있어 마디마다 PRE 만큼 앞에서 자르고, 이음매는 10ms 씩 줄였다 키움.
function assemble(ctx,buf,P){
 const sr=buf.sampleRate,ix=t=>Math.round(t*sr),n=ix(PRE+P.sec),out=ctx.createBuffer(buf.numberOfChannels,n,sr),f=ix(.01);
 for(let c=0;c<buf.numberOfChannels;c++){const s=buf.getChannelData(c),d=out.getChannelData(c);
  P.bars.forEach((b,i)=>{const o=ix(b.p),a=ix(b.src-PRE),len=Math.min(ix(b.len||P.BAR),n-o,s.length-a);if(len<=0)return;
   d.set(s.subarray(Math.max(0,a),a+len),o+Math.max(0,-a));
   const cut=!i||Math.abs(P.bars[i-1].src+P.BAR-b.src)>.001;
   if(cut){for(let k=0;k<f&&k<len;k++)d[o+k]*=k/f;if(i)for(let k=1;k<=f;k++)d[o-k]*=(k-1)/f}})
  for(let k=1;k<=ix(.05)&&k<=n;k++)d[n-k]*=(k-1)/ix(.05)}
 return out}
const slice=(ctx,buf,t,len)=>{const sr=buf.sampleRate,a=Math.max(0,Math.round(t*sr)),o=ctx.createBuffer(1,Math.round(len*sr),sr);o.getChannelData(0).set(buf.getChannelData(0).subarray(a,a+o.length));return o};
// 원문에서 덩어리 뒤 쉼표 · 마침표를 찾아 붙임(덩어리 글에는 없음)
function punct(full,chunks){let pos=0;return chunks.map(c=>{const i=String(full||'').indexOf(c.jp,pos);if(i<0)return '';pos=i+c.jp.length;const m=/^[、。，,！？!?]+/.exec(full.slice(pos));if(m)pos+=m[0].length;return m?m[0]:''})}
// 시험 · 표 뽑기용: 그 문장의 마디 짜임
LIVE.rallyPlan=async key=>plan((await dat())[key]);

LIVE.reg('rally',{async run(stage,o){
 const rk=Q.get('rk');                                                   // 시험용: ?only=rally&rk=<문장 열쇠> · &tut=0|1
 if(rk&&LIVE.sent(rk))o=Object.assign({},o,{key:rk,item:LIVE.item(rk),sent:LIVE.sent(rk)});
 const s=o.sent,nc=s.me.chunks.length;
 // 화면(UX_SPEC §1-4 · 목업 M_listen · M_tap): 말 판(상대 말 말풍선 작게 + 내 대답 덩어리 줄 크게 + 물결 띠) → 상태 띠 → 손 자리(박 줄)
 const pp=punct(s.pa.jp,s.pa.chunks),pm=punct(s.me.jp,s.me.chunks);
 const sp=(a,f)=>a.map((c,i)=>'<span data-i="'+i+'">'+esc(f(c,i))+'</span>').join(' ');
 const root=document.createElement('div');root.className='ry n'+nc;
 root.innerHTML='<div class="rySay">'
  +'<div class="ryBub"><i class="ryTg">'+esc(s.role&&s.role!=='상대'?s.role:'상대')+'</i><div class="bj jp" lang="ja">'+s.pa.chunks.map((c,i)=>'<span data-i="'+i+'">'+esc(c.jp+pp[i])+'</span>').join('')+'</div><div class="bk">'+sp(s.pa.chunks,c=>c.ko)+'</div><div class="br">'+sp(s.pa.chunks,c=>c.sound||c.kana||'')+'</div></div>'
  +'<i class="ryTg me">내 대답</i><div class="ryRows">'+s.me.chunks.map((c,i)=>'<div class="ryCk"><div class="j jp" lang="ja">'+esc(c.jp+pm[i])+'</div><div class="kr"><span class="k">'+esc(c.ko)+'</span><span class="r">'+esc(c.sound||c.kana||'')+'</span></div></div>').join('')+'</div>'
  +'<div class="ryWave"></div></div>'
  +(stage.state?'<div class="ryGap"></div>':'<div class="ryBand v"><i class="ic"></i><b></b><small></small></div>')
  +'<div class="ryHand"><div class="ryLane"></div><div class="ryGuide"></div></div><div class="ryFlash"></div>';
 const $=c=>root.querySelector(c),say=$('.rySay'),bub=$('.ryBub'),rows=[...root.querySelectorAll('.ryCk')],band=$('.ryBand'),lane=$('.ryLane'),guide=$('.ryGuide'),flash=$('.ryFlash');
 const bubSp=i=>bub.querySelectorAll('span[data-i="'+i+'"]');
 $('.ryWave').append(stage.wave.el);stage.win.append(root);stage.dots(0,-1);stage.line('');   // 박 표시 · 뜻 글은 창 안 한 곳씩만
 // 상태는 상태 띠 하나에만(뼈대의 stage.state 가 있으면 그것 · 없으면 같은 꼴의 내 띠)
 let stK='',stT='',stS='';
 const setState=(k,t,sub)=>{stK=k;stT=t;stS=sub||'';paint(stS)};
 const paint=sub=>{if(stage.state)stage.state(stK,stT,sub);else{band.className='ryBand '+(stK==='tap'?'m':'v');band.children[1].textContent=stT;band.children[2].textContent=sub}};
 setState('listen','듣기','소리를 불러와요');
 // 말 판 높이(var(--say)) 안에 다 들어오게 한 단씩 내림: 상대 말 읽기 숨김 → 꼬리표 · 틈 → 상대 말 한 단 작게 → 내 대답 한 단 작게(배울 글은 자르지 않음)
 const fit=()=>{root.classList.remove('f1','f2','f3','f4');for(const c of ['f1','f4','f3','f2']){if(say.scrollHeight<=say.clientHeight+1)break;root.classList.add(c)}};
 fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{if(root.isConnected)fit()});

 let e,song;try{e=(await dat())[o.key];if(!e)throw new Error('곡 자료 없음: '+o.key);song=await stage.audio.load('../../'+e.src.replace(/\.mp3$/,''))}catch(err){if(stage.aborted)return;throw err}
 if(stage.aborted)return;
 const ctx=stage.audio.ctx,P=plan(e),B=P.B,BAR=P.BAR,mix=assemble(ctx,song,P);
 const vw={};for(const w of ['pa','me']){const b=P.bars.find(x=>x.who===w&&x.kind==='listen')||P.bars.find(x=>x.who===w);vw[w]=slice(ctx,song,b.src-PRE,BAR)}   // 물결 그림용(목소리가 가장 또렷한 듣는 마디)
 const paSl=P.pa.chunk_slots.length===s.pa.chunks.length?P.pa.chunk_slots:null,meSl=P.me.chunk_slots.length===nc?P.me.chunk_slots:null;
 const segs=[],notes=[],live=[];                                         // segs = 화면 칸(절대 시각 a) · notes = 채점하는 음 · live = 따라 쳐 보기 음까지
 const R=LIVE._rally={B,BAR,PRE,plan:P,segs,notes,live,T0:0,tutBars:0};  /* 시험에서 박 시각을 읽는 곳 */

 // ── 탭(화면 어디든 · ✕ 만 빼고): 가장 가까운 아직 안 친 음(±200ms 안)에 붙임 ──
 let got=0,hit=0,tapsAll=0,lastT=-9,hintT=0,reminded=false,view='listen';
 const near=(t,judged)=>{let best=null,bd=9;for(const n of live){if(judged?(!n.k||n.k==='miss'):n.k)continue;const dt=t-n.T;if(Math.abs(dt)<Math.abs(bd)){bd=dt;best=n}}return Math.abs(bd)<=LIVE.JUDGE.near?[best,bd]:[null,0]};
 const say1=(t,sec)=>{paint(t);hintT=performance.now()+sec*1000};       // 띠 오른쪽 작은 글에 잠깐
 const POP={perfect:'딱!',good:'좋아',near:'아슬'};
 function feel(n,k,slow){                                               // 손맛(UX_SPEC §4-1): 박 점 눌림 · 터지는 고리 · 판정 글은 친 박 점 바로 위
  const el=n.el;if(!el)return;el.classList.add('ok',k);
  const sq=k==='perfect'?[1,.86,1.12,1]:k==='good'?[1,.9,1.06,1]:[1,.96,1];
  el.querySelector('b').animate(sq.map(v=>({transform:'scale('+v+')'})),{duration:k==='perfect'?240:200,easing:'ease-out'});
  if(k==='perfect'){const u=document.createElement('u');el.append(u);u.animate([{transform:'translate(-50%,-50%) scale(1)',opacity:.9},{transform:'translate(-50%,-50%) scale(2.2)',opacity:0}],{duration:180,easing:'ease-out'}).onfinish=()=>u.remove();
   say.animate([{transform:'none'},{transform:'translateY(2px)'},{transform:'none'}],{duration:90})}
  const p=document.createElement('em');p.className='ryPop '+k;p.textContent=slow?'천천히!':POP[k];el.append(p);const top=k==='perfect'?1.25:k==='good'?1.12:1;
  p.animate([{transform:'translateX(-50%) scale(.6)',opacity:1,offset:0},{transform:'translateX(-50%) scale('+top+')',opacity:1,offset:.12},{transform:'translateX(-50%) scale(1)',opacity:1,offset:.3},{transform:'translateX(-50%) scale(1)',opacity:1,offset:.73},{transform:'translate(-50%,-8px) scale(1)',opacity:0,offset:1}],{duration:600}).onfinish=()=>p.remove()}
 const edge=v=>flash.animate([{opacity:v},{opacity:0}],{duration:140,easing:'ease-out'});   // 누른 자국 = 창 둘레 연두 빛(물결 · 손자리 동그라미는 안 그림)
 stage.tapZone(document.getElementById('play')||stage.win,ev=>{
  const quick=ev.t-lastT<.18;lastT=ev.t;
  const [n,dt]=near(ev.t,false);
  if(!n){const [j]=near(ev.t,true);edge(.3);
   if(j){j.multi=true;if(j.k==='perfect'){j.k='good';if(j.el)j.el.classList.replace('perfect','good')}say1('천천히!',1)}        // 한 음에 두 번 → 최대 「좋아」
   else if(view==='listen')say1('듣고 나서 쳐요',1.2);
   else tapsAll++;
   return}
  tapsAll++;
  let k=LIVE.judge(dt);if(quick){n.multi=true;if(k==='perfect')k='good'}
  n.k=k;n.dt=dt;n.raw=ev.raw;n.bias=dt+LIVE.lat.offset();
  stage.sfx(k==='perfect'?'perfect':'hit');edge(k==='perfect'?1:.5);feel(n,k,quick);
  if(!n.tut){got++;if(Math.abs(dt)<=LIVE.JUDGE.good)hit++}},{wave:false});   // 물결은 원어민 소리만(탭 자국을 물결에 안 그림)

 // ── 그림(귀에 들리는 시계를 읽기만 함) ──
 let off=null;
 const clock=()=>{const p=performance.now()/1000,a=stage.now();if(off===null||Math.abs(a-p-off)>.05)off=a-p;else off+=(a-p-off)*.1;return p+off};
 let laneSeg=null,curCk=-9,glowOff=0,ringEl=null,tkNow=-1;
 const X=pos=>((pos+.5)/8*100).toFixed(2)+'%';
 function buildLane(h){                                                  // 박 줄 = 한 마디(8분 여덟 칸): 칠 음은 큰 점 · 그 밖의 박은 작은 점 · 아래에 덩어리 읽기
  laneSeg=h;lane.textContent='';ringEl=null;tkNow=-1;if(!h)return;
  const trk=document.createElement('div'),lb=document.createElement('div');trk.className='ryTrk';lb.className='ryLbls';lane.append(trk,lb);
  for(let b=0;b<4;b++)if(!h.notes.some(n=>n.pos===b*2)){const t=document.createElement('span');t.className='ryTk';t.dataset.b=b;t.style.left=X(b*2);trk.append(t)}
  for(const n of h.notes){const el=document.createElement('span');el.className='ryN'+(n.k&&n.k!=='miss'?' ok '+n.k:'');el.style.left=X(n.pos);el.innerHTML='<i></i><b></b>';trk.append(el);n.el=el;n.ring=el.firstChild}
  const grp=(txt,a,b,rest)=>{const g=document.createElement('div');g.className='ryLbl'+(rest?' rest':'');g.style.flexGrow=b-a;g.textContent=txt;lb.append(g)};
  if(h.kind==='tut'){grp('쉼',0,4,true);grp('여기서 톡',4,8);return}
  const sl=meSl||[0];sl.forEach((a,i)=>{const c=s.me.chunks[i];grp(meSl?c.sound||c.ko:s.me.sound||s.me.ko,a,i+1<sl.length?sl[i+1]:8)});
  for(const g of lb.children)if(g.scrollWidth>g.clientWidth+1)g.classList.add('sm')}
 // 말 판에서 지금 덩어리만 밝게: 보라 막대 = 원어민이 말하는 중 · 연두 막대 = 내가 칠 덩어리
 function light(seg,ci){curCk=ci;const me=seg.who==='me',lis=seg.kind==='listen',off=seg.kind==='tut'||seg.who==='end';
  rows.forEach((r,i)=>{const on=me&&!off&&(ci===-1||ci===i);r.classList.toggle('on',on&&lis);r.classList.toggle('hit',on&&!lis)});
  bub.classList.toggle('on',seg.who==='pa');bub.classList.toggle('open',seg.who==='pa');
  s.pa.chunks.forEach((_,i)=>bubSp(i).forEach(x=>x.classList.toggle('dim',seg.who==='pa'&&ci!==-1&&ci!==i)))}
 function show(seg){
  view=seg.kind==='listen'?'listen':'hit';const tut=seg.kind==='tut';
  root.dataset.view=view;root.classList.toggle('hide',!!seg.hide);
  guide.textContent=tut?'연두 고리가 닫힐 때 화면 어디든 톡 · 점수는 안 매겨요':view==='hit'?'원어민 소리에 맞춰, 입 모양으로 같이 말하며 톡 톡':seg.who==='me'?'듣고 나서, 입 모양으로 따라 말하며 쳐요':'';
  if(view==='hit')setState('tap','내 차례 · 톡 톡',tut?'따라 쳐 보기':seg.hide?'글 없이':'화면 어디든');
  else setState('listen','듣기',seg.who==='pa'?'상대 말':seg.who==='me'?'내 대답':'잘했어요');
  hintT=0;light(seg,-1);
  if(seg.who==='pa'||seg.who==='me')stage.wave.native(vw[seg.who],seg.a-PRE);else stage.wave.clear();
  if(view==='hit'||seg.who==='end'){stage.glow(null);glowOff=0}else{stage.glow('native');glowOff=seg.a+seg.vend}}   // 창 둘레: 원어민 소리가 나는 동안 보라 · 내 차례 연두
 let shown=null,done=false;
 const vb=(g,i)=>g.kind==='listen'||(i&&segs[i-1].kind!=='listen')?g.a:g.a-B;   // 듣기 → 치기로 바뀌는 화면은 첫 박 1박 앞에서 켜짐
 function frame(){
  if(done||stage.aborted||!root.isConnected)return;
  if(!segs.length){requestAnimationFrame(frame);return}
  const now=clock()+.008;
  let si=0;while(si+1<segs.length&&now>=vb(segs[si+1],si+1))si++;
  const seg=segs[si];if(seg!==shown){shown=seg;show(seg)}
  if(hintT&&performance.now()>hintT){hintT=0;paint(stS)}
  if(glowOff&&now>glowOff){glowOff=0;stage.glow(null)}
  for(const n of live){if(n.end)continue;if(now-n.T<=LIVE.JUDGE.near)continue;
   n.end=true;if(!n.k){n.k='miss';if(n.el)n.el.classList.add('miss')}
   else if((n.k==='perfect'||n.k==='good')&&!n.multi)LIVE.lat.add(n.bias-LIVE.lat.offset())}   // 쏠림 표본: 한 음에 한 번 친 「딱!·좋아」만
  // 박 줄: 듣는 동안은 다음에 칠 마디를 회색으로 미리 · 앞 마디의 마지막 음이 끝난 뒤(늦어도 새 마디 0.1박 앞)에 갈아 끼움
  let want=view==='hit'?seg:null;for(let j=si+1;!want&&j<segs.length;j++)if(segs[j].kind!=='listen')want=segs[j];
  if(want!==laneSeg&&(!laneSeg||!want||laneSeg.notes.every(n=>n.end||n.k)||now>=want.a-.1*B))buildLane(want);
  lane.classList.toggle('pre',view!=='hit'||laneSeg!==seg&&now<seg.a-B);
  if(seg.kind==='hit'&&!seg.swept&&seg.notes.every(n=>n.end)){seg.swept=true;             // 한 마디를 다 받음 → 내 대답 줄의 연두 막대가 한 번 훑음
   if(seg.notes.every(n=>n.k==='perfect'||n.k==='good'))for(const r of rows)r.animate([{boxShadow:'inset 4px 0 0 #fff'},{boxShadow:'inset 4px 0 0 #c8ff3e'}],{duration:240})}
  if(!reminded&&got===0&&notes.length>1&&notes[1].k==='miss'&&notes[0].k==='miss'){reminded=true;say1('화면을 톡',2.4);guide.textContent='연두 고리가 닫힐 때 화면 어디든 톡'}
  // 고리는 다음에 칠 음 하나에만(1박 앞부터 96 → 36 으로 곧게). 다음 마디 첫 음이면 같은 자리 점에 그림
  let nx=null;if(view==='hit')for(const n of live)if(!n.k&&n.T-now<=B&&(!nx||n.T<nx.T))nx=n;
  let rg=nx?nx.ring&&nx.ring.isConnected?nx.ring:laneSeg&&(laneSeg.notes.find(m=>m.pos===nx.pos)||{}).ring:null;
  if(rg!==ringEl){if(ringEl)ringEl.style.opacity='0';ringEl=rg||null}
  if(rg){const c=Math.max(0,(nx.T-now)/B);rg.style.opacity=String(1-c*.65);rg.style.width=rg.style.height=(36+c*60).toFixed(1)+'px'}
  // 작은 박 점: 지금 박이 밝아짐(곡의 박 시계)
  {const bi=now>=seg.a?Math.floor((now-seg.a)/B)%4:-1;if(bi!==tkNow){tkNow=bi;for(const t of lane.querySelectorAll('.ryTk'))t.classList.toggle('now',+t.dataset.b===bi)}}
  // 말 판: 지금 소리 나는 덩어리
  if(seg.who==='me'||seg.who==='pa'){const sl=seg.who==='me'?meSl:paSl;if(sl){let ci=0;sl.forEach((x,i)=>{if(now>=seg.a+x*B/2-.08)ci=i});if(now<seg.a-.08)ci=-1;if(ci!==curCk)light(seg,ci)}}
  requestAnimationFrame(frame)}
 requestAnimationFrame(frame);

 // ── 따라 쳐 보기(처음 하는 사람 · 곡 빠르기의 박 소리만 · 쉼 쉼 톡 톡) → 박을 이어서 곡 ──
 const tq=Q.get('tut');let tutLeft=(tq!=null?tq==='1':!LIVE.order.some(LIVE.rec.learned))?4:0;
 let T0=ctx.currentTime+.3+PRE;
 if(tutLeft){const TT=ctx.currentTime+.35+B;stage.beat.start(P.bpm,{at:TT});
  for(let i=0;tutLeft;i++){const a=TT+i*BAR,t={kind:'tut',who:'tut',a,notes:[{pos:4,T:a+2*B,tut:true},{pos:6,T:a+3*B,tut:true}]};
   segs.push(t);live.push(...t.notes);R.tutBars++;tutLeft--;T0=a+BAR;
   if(!await stage.at(T0-.32))return;
   if(t.notes.every(n=>n.k&&n.k!=='miss'))tutLeft=0}}
 // ── 곡: 이어 붙인 소리를 한 번에 예약 · 반주는 곡 안에 있으므로 뼈대 박은 소리 없이 시계만 ──
 stage.beat.start(P.bpm,{at:T0,quiet:true});R.T0=T0;
 stage.audio.playBuf(mix,{when:T0-PRE,glow:false,wave:false});
 for(const b of P.bars){const g=Object.assign({},b,{a:T0+b.p,notes:(b.notes||[]).map(n=>({pos:n.pos,ci:n.ci,T:T0+b.p+n.rel}))});segs.push(g);notes.push(...g.notes);live.push(...g.notes)}
 R.first=T0+P.first;
 const ok=await stage.at(T0+P.sec+.15);done=true;if(!ok)return;
 if(tapsAll>=8&&got/P.taps<.2)LIVE.lat.reset();        // 거의 못 맞힌 판(난타 · 보정 틀어짐) → 쏠림 보정을 0 으로
 return {ok:true,first:[],taps:got,hit,of:P.taps,reps:P.reps,beats:P.beats,meWave:null}}});
})();
