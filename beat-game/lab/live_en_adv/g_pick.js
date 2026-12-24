/* 도카도카 비트 · 고급 영어 — 고르기 판 g_pick.js   2026-12-23 (dokabeat-game-engineer)
   설계: docs wip/live_en_adv/FLOW_DESIGN_2026-12-23.md §3-2(판정) · §3-4(모자랄 때) · units/README(같은 문장 빈칸 가리기).
   LIVE.reg('pick',{run(stage,o)}) — core 판 껍데기(시계 · 지연 보정 · ✕ 멈춤)를 그대로 씀. 화면 글은 o.t(열쇠) 로만 받음(이 파일엔 화면 글 없음).
   한 문제(박 = 연습 곡 박 · 원어민 한 칸 = 8박):
     듣기 8박(원어민 문장 한 칸 · 연습 곡에서 잘라 낸 그대로 · 속도 그대로) — C(짝말)는 짝의 앞 말 한 칸(앞 말이 없으면 읽기 4박)
     → 고르기 12박: 후보 셋이 2박씩 차례로 켜짐 × 두 바퀴
     → 12-23 검수 A안: 손가락으로 누른 칸 = 고른 것(켜짐과 상관없음 · 칸 밖 = 무시 + 작은 흔들림). 키보드(F · 스페이스) = 그때 켜진 칸.
       켜짐은 「지금 이걸 들어 봐」 길잡이 · 켜진 칸을 박에 맞춰 누르면 딱!/좋아 + 큰 점수(켜지기 전에 누른 것도 받되 낮은 점수).
       고르기 탭은 지연 보정 표본에 안 넣음(stage.judgeTap 대신 stage.judge · sfx 만).
     → 맞음: 톡 다음 박부터 2박 확인 → 다음 마디 첫 박에 다음 문제
       틀림: ♥−1 → 톡 2박 뒤 마디 첫 박에 정답 원어민 한 칸(되짚기 · 글 · 뜻 · 쪽지)
       두 바퀴 동안 안 침: 정답 원어민 한 칸 · ♥ 그대로 · 그 문제는 판 끝에 한 번 더(목표 수에 안 셈) · 같은 문제를 두 번째 놓치면 ♥−1(다시 안 냄)
       채점 판은 5분 상한(안 쳐도 끝남) · 소리 시계가 2초 넘게 서면 소리 장치를 다시 깨우고, 5초면 「다시」 단추(누른 뒤에도 서 있으면 판을 그 자리에서 끝냄)
     켜지기 전 톡 · 한 문제에 두 번째 톡 = 무시 · 그 자리에 회색 점(판마다 첫 번만 띠에 한 줄).
   소리 예약: 원어민 칸은 늘 2박 앞 이상에서 예약(못갖춘 음절이 칸 첫 박보다 최대 0.43초 먼저 나옴) · 칸이 없는 박은 연습 곡 앞머리 토막을 1박씩 깖.
   o = { mode:'practice'|'ear'|'target'|'review'|'stage', qs:[문제…], fill:[채울 문제…], hearts, need, limit(초 · review 상한), bpm,
         backing():Promise<{buf,off,len,gain}>|null, t(열쇠,…) }
   문제 q = { id, kind:'R'|'C', who, text, at(빈칸 글), mask:[같은 문장 다른 자리 글], opts:[보일 순서], ans,
              clip():Promise<{buf,off,len,lead}>(lead = 토막 시작 → 칸 첫 박 · 같은 Promise 를 돌려주면 미리 받기가 됨), ctx?(), note, mean }
   돌려줌: { ok, win, first:[{key, kind:'listen', q, ok, firstTry}], n, of, hearts, missed, call, resp, taps, score, log } */
(function(){'use strict';
const L=window.LIVE,esc=L.esc;
if(!document.getElementById('pkCss')){const l=document.createElement('link');l.id='pkCss';l.rel='stylesheet';l.href='g_pick.css?v=4';document.head.append(l)}
const rx=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
// 문장 글: 빈칸(at) · 같은 문장 다른 자리(mask) → … · show 면 모두 보임(빈칸 자리는 정답 글을 칠함)
function lineHtml(q,show){const s=q.text,marks=[];
 const find=(w,from)=>{const m=new RegExp('(^|[^A-Za-z\'])('+rx(w)+')(?![A-Za-z])').exec(s.slice(from));return m?from+m.index+m[1].length:-1};
 const a=find(q.at,0);if(a>=0)marks.push([a,a+q.at.length,'b']);
 for(const w of q.mask||[]){let i=find(w,0);while(i>=0&&marks.some(m=>i<m[1]&&i+w.length>m[0]))i=find(w,i+1);if(i>=0)marks.push([i,i+w.length,'m'])}
 marks.sort((x,y)=>x[0]-y[0]);let out='',at=0;
 for(const [i,j,k] of marks){out+=esc(s.slice(at,i));
  out+=k==='b'?(show?'<b class="pkAns">'+esc(s.slice(i,j))+'</b>':'<b class="pkBl">?</b>'):(show?esc(s.slice(i,j)):'<span class="pkMk">…</span>');at=j}
 return out+esc(s.slice(at))}
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function reshuffle(q){const ans=q.opts[q.ans],a=shuffle(q.opts.slice());return Object.assign({},q,{opts:a,ans:a.indexOf(ans)})}

L.reg('pick',{async run(stage,o){
 const t=o.t,mode=o.mode,ear=mode==='ear',prac=mode==='practice',rev=mode==='review',scored=mode==='target'||mode==='stage';
 const ctx=stage.audio.ctx,BPM=o.bpm||126.8,B=60/BPM,H0=o.hearts||3,need=o.need||5;
 const R={ok:true,win:null,first:[],n:0,of:0,hearts:H0,missed:0,call:0,resp:0,taps:0,score:0,log:[]};
 const queue=o.qs.slice(),fill=(o.fill||[]).slice(),again=[],seenQ=new Set(),missN=new Map();
 let phase='wait',cur=null,graySaid=false,retried=false,noteGo=null;
 // ── 그림 ──
 const root=document.createElement('div');root.className='pk '+mode;stage.win.append(root);
 root.innerHTML='<div class="pkSay"><div class="pkHd"><span class="pkWho"></span><span class="pkMeter"></span></div><p class="pkLine" lang="en"></p><p class="pkMean"></p><p class="pkNote"></p></div>'
  +'<div class="pkOpts"></div><p class="pkHint"></p>';
 const $=c=>root.querySelector(c),who=$('.pkWho'),meter=$('.pkMeter'),line=$('.pkLine'),mean=$('.pkMean'),note=$('.pkNote'),optsEl=$('.pkOpts'),hint=$('.pkHint');
 const drawMeter=()=>{if(scored)meter.innerHTML='<span class="pkHp" aria-label="♥'+R.hearts+'">'+'<i class="on">♥</i>'.repeat(R.hearts)+'<i>♥</i>'.repeat(Math.max(0,H0-R.hearts))+'</span><b>'+R.n+' / '+need+'</b>';
  else if(ear)meter.innerHTML='<b>'+Math.max(1,Math.min(seenQ.size,o.qs.length))+' / '+o.qs.length+'</b>';else meter.textContent=''};
 function gray(x,y){const r=stage.win.getBoundingClientRect(),d=document.createElement('i');d.className='pkGray';d.style.left=(x-r.left)+'px';d.style.top=(y-r.top)+'px';stage.win.append(d);setTimeout(()=>d.remove(),700)}
 function setQ(q){who.textContent=q.who||'';root.classList.remove('rv','cOk','cNg','nt');
  line.innerHTML=rev&&q.kind==='R'?'<span class="pkNo">'+esc(t('noText'))+'</span>':lineHtml(q,false);mean.textContent='';note.textContent='';
  optsEl.innerHTML=q.opts.map((x,i)=>'<div class="pkO" data-i="'+i+'"><b lang="en">'+esc(x)+'</b></div>').join('');drawMeter();
  if(rev&&q.kind==='R'){const rb=document.createElement('button');rb.type='button';rb.className='pkRe';rb.innerHTML='<i aria-hidden="true">▶</i>'+esc(t('replay'));line.append(rb);   /* 12-25 검수: 글 없는 귀 확인 — 빈 위쪽에 큰 「다시 듣기」(고르는 동안만 · 박 시계와 따로 바로 소리) */
   rb.addEventListener('pointerdown',async ev=>{ev.stopPropagation();ev.preventDefault();if(phase!=='pick'||!cur||cur.q!==q||cur.pick!=null||rb.disabled)return;rb.disabled=true;
    try{const c=await q.clip();if(stage.aborted)return;R.call++;const h=stage.audio.playBuf(c.buf,{when:ctx.currentTime,off:c.off,len:c.len,fade:.05});if(h&&h.end)await h.end}catch(e){}rb.disabled=false})}}
 const paint=()=>{if(!cur||!cur.q)return;const q=cur.q;[...optsEl.children].forEach((b,i)=>{b.classList.toggle('pick',cur.pick===i);
  if(cur.done){b.classList.toggle('ok',i===q.ans&&(!ear||cur.pick===i));b.classList.toggle('ng',cur.pick===i&&i!==q.ans)}})};
 function reveal(show){cur.done=true;paint();if(!show)return;const q=cur.q;root.classList.add('rv');line.innerHTML=lineHtml(q,true);mean.textContent=q.mean||'';note.textContent=cur.pick===q.ans?'':q.note||''}   /* 맞히면 뜻 한 줄만 · 틀리면 풀이 쪽지 */
 // ── 소리 받기(첫 문제 · 깔 토막) → 박 시계 시작 ──
 let BK=null;const q0=queue[0]||fill[0];
 try{[BK]=await Promise.all([o.backing?o.backing().catch(()=>null):null,q0&&(q0.kind==='C'?q0.ctx&&q0.ctx():q0.clip())])}catch(e){throw e}
 if(stage.aborted)return R;
 const t0=stage.beat.start(BPM,{at:ctx.currentTime+.6,quiet:true}),T=n=>stage.beat.time(n),posAt=x=>(x-t0)/B;
 const occ=new Set(),pre=new Map();                     // 원어민 칸이 소리 내는 박 · 칸 첫 박 → 앞당겨 나오는 초
 stage.beat.on((n,when)=>{if(stage.aborted||occ.has(n)||phase==='end')return;const nx=pre.get(n+1)||0,len=B-nx;
  if(BK){const per=Math.max(1,Math.floor(BK.len/B+.001)),off=BK.off+(((n%per)+per)%per)*B;stage.audio.playBuf(BK.buf,{when,off,len:Math.max(.05,len),fade:nx?.03:0,gain:BK.gain||.5,wave:false,glow:false})}
  else if(phase==='pick')stage.sfx('tick',when)});
 async function cell(get,n){const c=await get();if(stage.aborted)return null;const sh=Math.min(c.lead,B*.9);for(let k=0;k<8;k++)occ.add(n+k);pre.set(n,sh);
  R.call++;return stage.audio.playBuf(c.buf,{when:T(n)-sh,off:c.off+c.lead-sh,len:Math.min(c.len-(c.lead-sh),8*B+sh),fade:.05})}
 // ── 탭 ──
 const optAt=(x,y)=>{const el=document.elementFromPoint(x,y),b=el&&el.closest?el.closest('.pkO'):null;return b&&optsEl.contains(b)?+b.dataset.i:-1};
 const shake=()=>{optsEl.classList.remove('shk');void optsEl.offsetWidth;optsEl.classList.add('shk')};
 stage.tapZone(stage.win,e=>{const kb=!e.x&&!e.y;                     // 키보드 = 좌표 없음
  if(phase==='note'){if(kb&&noteGo)noteGo();return}                     // 풀이 쪽지를 읽는 동안: 키보드 = 「다음」 · 화면 탭은 무시
  if(phase!=='pick'||!cur||cur.pick!=null){if(phase!=='end'){if(!graySaid){graySaid=true;stage.judge(t('early'),'info')}if(kb)gray(innerWidth/2,innerHeight*.75);else gray(e.x,e.y)}R.log.push({t:e.t,gray:true,phase});return}
  const p=posAt(e.t)-cur.p0,on=p>=0&&p<12?Math.floor(p/2)%3:-1;let i;
  if(kb){const q2=posAt(e.t+.09)-cur.p0,on2=q2>=0&&q2<12?Math.floor(q2/2)%3:-1;   /* 키보드 = 켜진 칸 · 다음 칸이 90ms 안에 켜지면 그 칸(박보다 살짝 이른 톡) */
   if(on2<0&&on<0){gray(innerWidth/2,innerHeight*.75);R.log.push({t:e.t,gray:true,phase});return}i=on2>=0?on2:on}
  else{i=optAt(e.x,e.y);if(i<0){shake();R.log.push({t:e.t,out:true,phase});return}}
  cur.pick=i;cur.tapPos=Math.max(posAt(e.t),cur.p0);R.resp++;
  // 손맛: 누른 칸이 켜지는 박(두 바퀴 × 2박) 가운데 가장 가까운 박과 비교 — 켜지기 조금 전(−30ms)에 눌러도 그 칸의 박으로 셈
  const bt=[0,1,6,7].map(x=>T(cur.p0+2*i+x)).reduce((a,c)=>Math.abs(e.t-c)<Math.abs(e.t-a)?c:a),dt=e.t-bt,k0=L.judge(dt),k=k0==='perfect'||k0==='good'?k0:'early';
  if((k==='perfect'||k==='good')&&i===cur.q.ans){stage.judge(L.JUDGE_KO[k],k);stage.sfx(k==='perfect'?'perfect':'hit');R.taps++;R.score+=k==='perfect'?100:60}else{stage.sfx('hit');R.score+=10}
  R.log.push({q:cur.q.id,t:e.t,raw:e.raw,beatT:bt,dt,lit:on,pick:i,kb,ans:cur.q.ans,k});paint()});
 // 켜진 후보(그림 시계 = stage.now · 바뀌는 순간 = 그 박) · --pf = 켜진 2박 안 진행(0~1)
 let raf=0;const lit=()=>{raf=requestAnimationFrame(lit);if(!cur||!cur.q)return;const p=posAt(stage.now())-cur.p0,on=phase==='pick'&&cur.pick==null&&p>=0&&p<12?Math.floor(p/2)%3:-1;
  if(on!==cur.lit){cur.lit=on;[...optsEl.children].forEach((b,i)=>b.classList.toggle('lit',i===on))}
  optsEl.style.setProperty('--pf',on>=0?((p%2)/2).toFixed(3):'0')};
 raf=requestAnimationFrame(lit);
 // 소리 시계 지킴이: 시계가 서면 깨우고(2초) · 5초면 「다시」 단추 · 단추 뒤에도 서 있으면 판을 끝냄(gone)
 let gone=false,ctLast=-1,ctAt=performance.now(),woke=0,wakeEl=null;
 const wakeUp=()=>{try{if(ctx.state==='running')ctx.suspend().then(()=>ctx.resume()).catch(()=>{});else ctx.resume().catch(()=>{})}catch(e){}};
 const dog=setInterval(()=>{if(phase==='end'||stage.aborted){clearInterval(dog);return}const pn=performance.now();
  if(stage.paused||ctx.currentTime!==ctLast){ctLast=ctx.currentTime;ctAt=pn;woke=0;if(wakeEl){wakeEl.remove();wakeEl=null}return}
  const d=pn-ctAt;if(d>2000&&!woke){woke=1;wakeUp()}
  if(d>5000&&!wakeEl){wakeEl=document.createElement('button');wakeEl.type='button';wakeEl.className='pkWake';wakeEl.textContent=t('stuck');root.append(wakeEl);
   wakeEl.addEventListener('pointerdown',ev=>{ev.stopPropagation();ev.preventDefault();wakeUp();const c0=ctx.currentTime;setTimeout(()=>{if(ctx.currentTime===c0)gone=true},1500)})}},250);
 const at=async tt=>{while(!stage.aborted&&!gone&&ctx.currentTime<tt)if(!await stage.wait(Math.max(.005,Math.min(.25,tt-ctx.currentTime))))return false;return !stage.aborted&&!gone};
 const wait=n=>at(T(n));
 L._pick={get cur(){return cur},get phase(){return phase},T,B,log:R.log,R,stage,get gone(){return gone}};   /* 시험용(읽기만) */
 const pollUntil=async(n,cond)=>{while(!stage.aborted&&!gone&&!cond()&&ctx.currentTime<T(n))if(!await stage.wait(.015))return false;return !stage.aborted&&!gone};
 // ── 문제 고리 ──
 const tStart=ctx.currentTime;
 const nextQ=()=>{if(prac)return queue.shift()||null;
  if(scored){if(R.n>=need||R.hearts<=0||ctx.currentTime-tStart>(o.limit||300))return null;return queue.shift()||fill.shift()||again.shift()||null}
  if(rev&&(ctx.currentTime-tStart>(o.limit||180)||o.max&&seenQ.size>=o.max))return null;return queue.shift()||null};
 let n0=0,q=nextQ(),pend=null;                           // pend = 다음 문제 소리를 이미 예약했나
 while(q&&!stage.aborted){
  const isC=q.kind==='C',lead=isC?(q.ctx?8:4):8;
  if(!pend){if(isC){if(q.ctx)await cell(q.ctx,n0)}else await cell(q.clip,n0)}pend=null;
  const nq=queue[0]||fill[0];if(nq){nq.clip();if(nq.ctx)nq.ctx()}   // 다음 문제 소리 미리 받기
  if(!await wait(n0-.08))break;
  cur={q,p0:n0+lead,pick:null,lit:-1,done:false,tapPos:0};setQ(q);const firstTime=!seenQ.has(q.id);seenQ.add(q.id);
  phase='listen';stage.state(isC&&!q.ctx?'pick':'listen',t(isC?(q.ctx?'ctx':'read'):rev?'listenNo':'listen'));hint.textContent=t('lockHint');root.classList.add('lock');   /* 12-25 검수: 듣는 동안 후보가 눌릴 것처럼 보였음 → 흐리게 + 자물쇠 */
  if(!await wait(cur.p0))break;
  phase='pick';root.classList.remove('lock');stage.state('pick',t(isC?'askC':'askR'));stage.timer(12*B);
  hint.textContent=t(!ear&&L.seen&&!L.seen('pickGuide')?'hintGuide':'hint');if(L.seen)L.seen('pickGuide',1);   /* 처음 한 번: 불빛 = 박 길잡이(정답 아님) */
  // 고를 때까지(늦어도 p0+10) — 그때까지 안 골랐으면 정답 칸을 p0+12 에 미리 예약(놓침 · 막판 톡 모두 이 칸이 되짚기)
  if(!await pollUntil(cur.p0+10,()=>cur.pick!=null))break;
  let tail=null;
  if(cur.pick==null){if(!ear)tail=cell(q.clip,cur.p0+12);if(!await pollUntil(cur.p0+12,()=>false))break}
  phase='show';stage.timer(0);hint.textContent='';
  const picked=cur.pick,ok=picked===q.ans,missed=picked==null;
  if(!prac&&(!missed||!scored)){R.of++;if(ok)R.n++;R.first.push({key:q.id,kind:'listen',q:q.kind,ok,firstTry:firstTime})}
  const miss2=missed&&scored&&(missN.get(q.id)||0)>=1;if(missed&&scored){R.missed++;missN.set(q.id,(missN.get(q.id)||0)+1);if(miss2)R.hearts--;else again.push(reshuffle(q))}
  if(!ok&&!missed&&scored)R.hearts--;
  const x=missed?cur.p0+12:cur.tapPos,r=Math.ceil(x+1e-6);             // 맞음/틀림 그림 = 톡 다음 박
  const sched=async n=>{q=nextQ();n0=n;if(q){if(q.kind==='C'){if(q.ctx)await cell(q.ctx,n)}else await cell(q.clip,n);pend=true}};   // 다음 문제 소리(≥ 2박 앞에 예약)
  const say=()=>{stage.state('review',t(ok?'ok':missed&&!miss2?'missed':'ng'));if(ok)stage.sfx('stamp');drawMeter()};
  if(ear||ok&&!tail){await sched(Math.ceil((x+2)/4)*4);if(!await wait(Math.min(r,cur.p0+12)-.02))break;reveal(!ear);say()}
  else{const cq=q;let nx;
   if(!tail){const w0=Math.ceil((x+2)/4)*4;tail=cell(cq.clip,w0);if(!await wait(r-.02))break;cur.done=true;paint();say();await tail;if(!await wait(w0-.05))break;nx=w0+8}
   else{await tail;nx=cur.p0+20}
   reveal(true);say();
   // 12-23 재검수: 틀린 문제의 풀이 쪽지는 읽을 만큼(글 길이로 5~12초) 둠 · 「다음」 으로 바로 넘김(멈춰서 누르게 하지는 않음)
   if(!ear&&!ok&&cq.note&&!stage.aborted){const hold=Math.min(12,Math.max(5,2+cq.note.length/14)),nEnd=posAt(ctx.currentTime+hold);phase='note';root.classList.add('nt');
    const nb=document.createElement('button');nb.type='button';nb.className='pkNext';nb.textContent=t('next');root.append(nb);let go=false;noteGo=()=>{go=true};
    nb.addEventListener('pointerdown',ev=>{ev.stopPropagation();ev.preventDefault();go=true});
    const okW=await pollUntil(nEnd,()=>go);nb.remove();noteGo=null;root.classList.remove('nt');if(!okW)break;nx=Math.max(nx,Math.ceil((posAt(ctx.currentTime)+2)/4)*4)}
   if(prac&&!ok&&!retried){retried=true;queue.unshift(reshuffle(cq))}
   await sched(nx)}
  if(!await wait(n0-.08))break}
 if(!stage.aborted&&!gone&&!q)await wait(n0-.08);
 phase='end';cancelAnimationFrame(raf);clearInterval(dog);if(wakeEl)wakeEl.remove();stage.beat.stop();R.stuck=gone;
 if(scored)R.win=R.n>=need;R.ok=!scored||!!R.win;R.hearts=Math.max(0,R.hearts);
 return R}});
})();
