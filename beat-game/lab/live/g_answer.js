/* 대답 랠리 — 글 없이 듣고 한국어 뜻 셋 중 고르기.   규칙은 DAY_RULES §0(문제 꼴 · 오답 순위) · §2 · §3 · §5 · 인터페이스는 core.js 맨 위 주석.
   mode 'main'  본무대·뜻 4마디: 듣기 → 고르기(최대 4초) → 되짚기(원어민 소리 + 일본어 글 + 읽기 + 뜻). 오늘 핵심(마지막 마디)을 틀리면 인사 전에 한 번 더.
   mode 'check' 소리 점검 3마디: 같은 흐름. 다시 내지 않음(틀린 문장은 core 가 그날 본무대 마디3 으로 돌림).
   mode 'ear'   1일차 「귀 재 보기」 3마디: 맞음 · 틀림 표시 없음 · 정답 안 알려 줌 · 되짚기 없음 · 「건너뛰기」.
   어느 문장을 어떤 꼴로 낼지는 core 가 opts.plan 으로 줍니다([{q:'core'|'pmean'|'amean'|'chunk', key, part, far2}]). 여기서는 후보 셋(G2~G4) · 자리(G7) · 화면 · 시간만.
   시계: 박 0.533초(112.5BPM) · 원어민 소리는 길이 그대로, 늘 짝수 박 위에서 시작. 고르기에는 박 판정이 없음(아무 때나 누름).
   돌려주는 값: {ok, mode, first:[{key,kind:'listen',ok,firstTry,q,bar,miss?}], taps:0, reps(원어민 소리 수), score:{n,of}(첫 번에 맞힌 마디), regrab(다시 붙잡은 문장 수),
                 ear:{n,of,keys}|{skip:true}(귀 재 보기만 · 이때 first 는 []) } */
(function(){'use strict';
const BPM=112.5,BEAT=60/BPM,PICK=4,BACK=true,esc=LIVE.esc;
if(!document.getElementById('anCss')){const l=document.createElement('link');l.id='anCss';l.rel='stylesheet';l.href='g_answer.css?v=1';document.head.append(l)}
let EXTRA=null;
const extra=()=>EXTRA||(EXTRA=fetch('extra.json').then(r=>r.json()).catch(()=>({})));
const ASK={core:'내 대답은?',pmean:'상대가 한 말은?',amean:'무슨 뜻?',chunk:'무슨 뜻?'};
const norm=s=>String(s||'').replace(/[\s·,.?!~()]/g,'');
const clean=t=>String(t||'').replace(/,/g,' ').replace(/\s+/g,' ').trim();   // 쉼표는 모두 뺌(자료마다 쉼표가 달라 정답이 티 나지 않게 · 받아 부르기와 같은 규칙)
const join=ch=>clean(ch.map(c=>c[1]).join(' '));                           // G4: 뜻 = 덩어리 뜻을 띄어 이은 것
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

// 문제 하나 짜기. st = {pos:[지난 정답 자리…], used:Set(이미 쓴 가까운 뜻)}
function makeQ(p,X,st){
 const it=LIVE.item(p.key),s=LIVE.sent(p.key),x=X[p.key]||{},sc=LIVE.sceneOf(p.key),rec=LIVE.rec;
 const others=LIVE.order.filter(k=>k!==p.key),same=k=>LIVE.sceneOf(k)===sc,lr=others.filter(rec.learned);
 // 먼 것 순위: ① 이미 배운 다른 주고받기(같은 장면 먼저) ② 같은 장면에서 아직 안 배운 것 (③ 모자라면 그 밖)
 const far=shuffle(lr.filter(same)).concat(shuffle(lr.filter(k=>!same(k))),shuffle(others.filter(k=>same(k)&&!rec.learned(k))),others.filter(k=>!same(k)&&!rec.learned(k)));
 const near=list=>shuffle(list||[]).sort((a,b)=>st.used.has(a)-st.used.has(b));       // 같은 판에서 안 쓴 것 먼저
 const rd=o=>o.sound||o.kana||'',meRd=rd(s.me)||(x.cr||[]).join(' ');
 const rowPa={who:(s.role&&s.role!=='상대'?s.role:'상대')+' 말',jp:s.pa.jp,rd:rd(s.pa),ko:join(it.p),dim:true},rowMe={who:'내 대답',jp:s.me.jp,rd:meRd,ko:join(it.c)};
 let right,wrong,listen,back;
 if(p.q==='chunk'){
  const side=p.part==='c'?'c':'p',i=it[side].length-1,ch=it[side][i],co=s[side==='c'?'me':'pa'].chunks[i]||{};
  right=ch[1];listen=ch[2];
  wrong=shuffle(it.p.concat(it.c).filter(c=>c!==ch).map(c=>c[1])).concat(far.flatMap(k=>shuffle(LIVE.item(k).c.concat(LIVE.item(k).p).map(c=>c[1]))));
  back={audio:ch[2],rows:[{who:side==='c'?'내 대답 · 덩어리':rowPa.who+' · 덩어리',jp:ch[0],rd:rd(co)||(side==='c'&&x.cr?x.cr[i]||'':''),ko:ch[1]}]}}
 else if(p.q==='pmean'){
  const nr=near(x.nc);right=join(it.p);listen=it.ps;
  wrong=nr.slice(0,1).concat(far.map(k=>join(LIVE.item(k).p)),nr.slice(1));
  back={audio:it.s,rows:[rowPa,rowMe]}}
 else{
  const nr=near(x.nm),fr=far.map(k=>join(LIVE.item(k).c));right=join(it.c);listen=p.q==='amean'?it.s:it.ps;
  wrong=p.far2?fr.concat(nr):nr.slice(0,1).concat(fr,nr.slice(1));
  back={audio:it.s,rows:p.q==='amean'?[rowMe]:[rowPa,rowMe]}}
 // G4: 글자가 같은 뜻은 버리고 다음 순위에서 채움
 right=clean(right);const pick=[right];for(let w of wrong){if(pick.length>=3)break;w=clean(w);if(w&&!pick.some(o=>norm(o)===norm(w)))pick.push(w)}
 while(pick.length<3)pick.push('…');
 for(const w of pick.slice(1))st.used.add(w);
 // G7: 자리는 매번 섞되, 정답 자리가 세 번 잇달아 같지 않게
 let pos;const n=st.pos.length;do{pos=Math.floor(Math.random()*3)}while(n>=2&&st.pos[n-1]===pos&&st.pos[n-2]===pos);st.pos.push(pos);
 const opts=[];let j=1;for(let i=0;i<3;i++)opts[i]=i===pos?right:pick[j++];
 return {q:p.q||'core',key:p.key,ask:ASK[p.q]||ASK.core,listen,opts,ok:pos,back}}
LIVE.answerQ=(p,st)=>extra().then(X=>makeQ(p,X,st||{pos:[],used:new Set()}));         // 시험 · 표 뽑기용

LIVE.reg('answer',{async run(stage,o){
 const mode=o.mode==='check'||o.mode==='ear'?o.mode:'main',ear=mode==='ear',X=await extra();
 if(stage.aborted)return;
 const plan=(o.plan&&o.plan.length?o.plan:mode==='main'?[{q:'chunk',key:o.key,part:'p'},{q:'pmean',key:o.key},{q:'chunk',key:o.key,part:'c'},{q:'core',key:o.key}]
  :(o.prev&&o.prev.length?o.prev:[o.key]).slice(0,3).map(key=>({q:'core',key}))).filter(p=>p&&LIVE.item(p.key));
 const st={pos:[],used:new Set()},A=stage.audio,dbg=LIVE._dbg.ans={mode,bar:0,ph:'',ok:-1};

 // ── 화면 ──
 const root=document.createElement('div');root.className='an'+(ear?' ear':'');
 root.innerHTML='<div class="anTop"><span class="anNat">원어민</span><span class="anNo"></span></div>'
  +(ear?'<div class="anIntro">아직 안 배운 말이에요.<br>몇 개나 들리는지만 볼게요</div>':'')
  +'<div class="anMid"><div class="anBack"></div><div class="anWave"></div></div>'
  +'<div class="anAsk"></div><div class="anTime"><i></i></div>'
  +'<div class="anOpts">'+[0,1,2].map(i=>'<button type="button" class="anOpt" data-i="'+i+'"><span></span></button>').join('')+'</div>'
  +(ear?'<button type="button" class="anSkip">건너뛰기</button>':'');
 stage.win.append(root);root.querySelector('.anWave').append(stage.wave.el);
 const $=q=>root.querySelector(q),optEl=[...root.querySelectorAll('.anOpt')],bar_=$('.anTime i');
 const phase=ph=>{root.dataset.ph=dbg.ph=ph;requestAnimationFrame(()=>stage.wave.redraw())};
 const timer=on=>{bar_.style.transition='none';bar_.style.transform='scaleX(1)';if(on){void bar_.offsetWidth;bar_.style.transition='transform '+PICK+'s linear';bar_.style.transform='scaleX(0)'}};
 const freeze=()=>{const m=getComputedStyle(bar_).transform;bar_.style.transition='none';bar_.style.transform=m};

 // ── 입력: 후보 단추(누르는 즉시) · 키보드 1·2·3 · 건너뛰기 ──
 let picker=null,skipped=false,skipR;const skipP=new Promise(r=>skipR=r);
 const onPick=i=>{if(picker&&!stage.aborted){const f=picker;picker=null;f(i)}};
 optEl.forEach((b,i)=>{b.addEventListener('pointerdown',e=>{e.preventDefault();onPick(i)});b.addEventListener('click',()=>onPick(i))});
 const onKey=e=>{if(e.repeat)return;const i='123'.indexOf(e.key);if(i>=0){e.preventDefault();onPick(i)}};
 window.addEventListener('keydown',onKey);
 if(ear)$('.anSkip').addEventListener('click',()=>{if(skipped)return;skipped=true;A.stop();onPick(-2);skipR(false)});
 const until=async t=>{await Promise.race([stage.at(t),skipP]);return !stage.aborted&&!skipped};
 const waitPick=dead=>new Promise(res=>{picker=res;stage.at(dead).then(()=>{if(picker===res){picker=null;res(-1)}})});

 // ── 시계: 소리는 늘 짝수 박 위에서 ──
 for(const p of plan){const it=LIVE.item(p.key);A.load(p.q==='amean'?it.s:it.ps).catch(()=>{});A.load(it.s).catch(()=>{})}
 const T0=stage.beat.start(BPM,{quiet:!BACK});
 const onBeat=lead=>{const c=A.ctx.currentTime+lead;return stage.beat.time(Math.max(0,Math.ceil((c-T0)/BEAT/2-1e-6)*2))};
 let reps=0;
 const say=async(id,lead)=>{const buf=await A.load(id);if(stage.aborted||skipped)return false;const h=A.playBuf(buf,{when:onBeat(lead)});reps++;return until(h.when+buf.duration+.12)};

 // ── 마디 하나 ──
 async function bar(q,i,total,again){
  dbg.bar=i+1;dbg.ok=q.ok;dbg.q=q.q;dbg.key=q.key;
  $('.anNo').textContent=(i+1)+' / '+total;stage.dots(total,i);stage.line('');if(!again)stage.judge('');
  optEl.forEach((b,k)=>{b.className='anOpt';b.firstChild.textContent=q.opts[k]});$('.anAsk').textContent=q.ask;timer(false);
  phase('listen');
  if(!await say(q.listen,i===0&&!again?4*BEAT-.05:.3))return null;       // 첫 마디 앞은 시작 박 4
  phase('pick');timer(true);
  const got=await waitPick(A.ctx.currentTime+PICK);
  if(stage.aborted||skipped)return null;
  freeze();
  const ok=got===q.ok;
  if(ear){if(got>=0)optEl[got].classList.add('sel');phase('held');if(!await until(A.ctx.currentTime+.45))return null;return {ok,miss:got<0}}
  optEl.forEach((b,k)=>b.classList.add(k===q.ok?'ok':k===got?'no':'off'));
  if(ok){phase('held');stage.judge('딱!','perfect');stage.sfx('perfect')}
  else{                                                                  // G5: 빨강 · 흔들림 없이 정답 칸만 연두 테 + 원어민 소리 한 번 더
   phase('again');stage.judge('다시 붙잡은 문장','info');
   if(q.listen!==q.back.audio&&!await say(q.listen,.45))return null}      /* 되짚기 소리가 같은 소리면(덩어리 · 대답뜻) 되짚기가 곧 「한 번 더」 */
  // 되짚기: 원어민 소리 + 일본어 글 + 읽기 + 뜻
  $('.anBack').innerHTML=q.back.rows.map(r=>'<div class="anRow'+(r.dim?' dim':'')+'"><small>'+esc(r.who)+'</small><b class="jp" lang="ja">'+esc(r.jp)+'</b>'+(r.rd?'<i>'+esc(r.rd)+'</i>':'')+'<span>'+esc(r.ko)+'</span></div>').join('');
  if(!await until(A.ctx.currentTime+(ok?.3:q.listen===q.back.audio?.7:.1)))return null;
  phase('back');
  if(!await say(q.back.audio,.2))return null;
  if(!await until(A.ctx.currentTime+.25))return null;
  return {ok,miss:got<0}}

 // ── 한 판 ──
 const first=[],total=plan.length;let n=0,out=null;const lost=new Set();
 try{
  for(let i=0;i<total;i++){
   const q=makeQ(plan[i],X,st),r=await bar(q,i,total,false);if(!r)break;
   first.push(Object.assign({key:q.key,kind:'listen',ok:r.ok,firstTry:true,q:q.q,bar:i+1},r.miss?{miss:true}:{}));if(r.ok)n++;else lost.add(q.key)}
  if(!stage.aborted&&!skipped&&first.length===total){
   const last=plan[total-1],f=first[total-1];let ok=true;
   if(mode==='main'&&!o.restart&&last.q==='core'&&last.key===o.key){ok=f.ok;
    if(!f.ok){stage.judge('한 번 더 들어 봐요','info');                  // 오늘 핵심을 틀리면 인사 전에 한 번 더(첫 번에는 안 넣음)
     const r=await bar(makeQ(last,X,st),total-1,total,true);
     if(r){first.push(Object.assign({key:last.key,kind:'listen',ok:r.ok,firstTry:false,q:'core',bar:total},r.miss?{miss:true}:{}));ok=r.ok}}}
   if(!stage.aborted){
    out=ear?{ok:true,mode,first:[],taps:0,reps,ear:{n,of:total,keys:plan.map(p=>p.key)}}
           :{ok,mode,first,taps:0,reps,score:{n,of:total},regrab:lost.size}}}
  else if(skipped&&!stage.aborted)out={ok:true,mode,first:[],taps:0,reps,ear:{skip:true}}}
 finally{window.removeEventListener('keydown',onKey);picker=null;stage.beat.stop()}
 if(out&&!ear){stage.judge('');if(!await stage.wait(.2))return}
 return out||undefined}});
})();
