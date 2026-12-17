/* 도카도카 비트 · 라이브 무대(시제품) — g_sing.js   받아 부르기(입 판 · 4마디)   2026-12-17
   규칙 기준: DAY_RULES §4.
   한 마디 = 상대 말 ps(글 0 · 보라) → 내 차례 3박(연두 박 점 3개 · 글 · 뜻 없음) → 후보 셋(한국어 뜻)이 박마다 하나씩 → 원어민 대답 s + 글 + 뜻
   마디1 만 「먼저 듣기」 · 마디3 = 지난 문장 · 오답 = 마디1·2 먼 것 2 / 마디3 가까운 1 + 먼 1 / 마디4 가까운 2
   「통했다」 = 첫 번 3/4 · 놓친 마디는 끝에 한 번씩 다시(최대 2 · 먼저 듣기 붙임)
   말 알아듣기(asr.js · 폰 안): 켜짐이면 내 차례에 말을 시작했고 닫힌 목록 1위가 정답일 때 후보를 건너뜀 · 「거의!」 · 못 알아들으면 말없이 후보
   시계는 AudioContext 하나: 소리는 when 으로 예약, 그림은 stage.now() 를 읽기만. 원어민 소리 속도는 건드리지 않음.

   돌려주는 것:
   { ok(첫 번 3/4 이상), first:[{key, kind:'speak', ok, firstTry, how:'echo'|'asr'|'none'|'self?', bar, spoke, rt, heard}] (마디마다 한 줄 · 다시 한 마디는 안 넣음),
     said(마디2~4 중 말함이 잡힌 마디 수 — 켜짐: 인식이 맞다고 한 마디 · 꺼짐: 마이크로 소리 시작이 잡힌 마디 · 마이크 없으면 0),
     asr(인식 켜짐?), mic(마이크 열림?), voiced(마디2~4 중 내 차례에 소리가 시작된 마디 수 · 마이크 없으면 null),
     rt:[마디별 반응 시간 ms(상대 말 끝 → 내 말 시작) | null], retried(다시 한 마디 수), caught(다시 맞힌 수), retry:[{key,bar,ok}],
     firstN, of:4, heard(들은 원어민 소리 수), taps:0, reps, secs }
   how: 'echo' = 먼저 듣기 마디(말하기 확인 아님) · 'asr' = 인식이 맞다고 함 · 'none' = 인식 켜짐인데 말함 미확인 · 'self?' = 스스로 확인(결과 카드의 답이 정함) */
(function(){'use strict';
const L=window.LIVE,B=.5333,BPM=60/B;
const here=((document.currentScript&&document.currentScript.src)||'').replace(/[^/]*$/,'');
{const k=document.createElement('link');k.rel='stylesheet';k.href=here+'g_sing.css';document.head.append(k)}
const asrReady=new Promise(r=>{if(L.asr)return r();const s=document.createElement('script');s.src=here+'asr.js';s.onload=()=>r();s.onerror=()=>r();document.head.append(s)});
let DATA=null;
const data=()=>DATA||(DATA=Promise.all(['extra.json','asr_alias.json'].map(f=>fetch(here+f).then(r=>r.json()).catch(()=>({})))).then(([ex,al])=>({ex,al})));
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
// 후보 글: 덩어리 뜻을 띄어 이음(G4) · 쉼표는 모두 뺌(자료마다 쉼표가 달라 정답이 티 나지 않게)
const clean=t=>String(t||'').replace(/,/g,' ').replace(/\s+/g,' ').trim();
const meanOf=k=>clean(L.item(k).c.map(c=>c[1]).join(' '));
const nb=(dur,step,min)=>Math.max(min||4,Math.ceil((dur+.08)/B/step)*step);   // 소리 길이 → 박 수(올림)

// ── 문제 짜기 ────────────────────────────────────────────────────
function build(o,ex,al){
 const key=o.key,order=L.order,learned=order.filter(k=>k!==key&&L.rec.learned(k));
 const past=(o.prev&&o.prev[0])||learned[learned.length-1]||key;   // 마디3: 말하기 확인이 밀린 문장 → 어제 문장 → (첫날) 오늘 문장
 const known=order.filter(k=>k===key||L.rec.learned(k));
 const info=k=>{const s=L.sent(k);return {key:k,jp:s.me.jp,chunks:s.me.chunks.map((c,j)=>({t:c.jp,r:((ex[k]||{}).cr||[])[j]||c.kana||''})),alias:(al[k]||{}).alias||[]}};
 const others=known.map(info),pos=[];
 const opts=(k,nearN)=>{
  const sc=L.sceneOf(k),ans=meanOf(k),nm=((ex[k]||{}).nm||[]).map(clean).filter(t=>t&&t!==ans),far=[];
  const add=list=>shuffle(list.slice()).forEach(x=>{const t=meanOf(x);if(x!==k&&t!==ans&&!nm.includes(t)&&!far.includes(t))far.push(t)});
  const lr=known.filter(x=>x!==k);
  add(lr.filter(x=>sc.ks.includes(x)));add(lr.filter(x=>!sc.ks.includes(x)));   // 먼 것 ① 이미 배운 다른 대답(같은 장면 먼저)
  add(sc.ks.filter(x=>!lr.includes(x)));add(order);                             //       ② 같은 장면의 아직 안 배운 대답 (③ 모자라면 다른 장면)
  const nr=shuffle(nm.slice()).slice(0,nearN),wrong=nr.concat(far.slice(0,2-nr.length));
  let a;for(let n=0;n<20;n++){a=shuffle([{t:ans,ok:true}].concat(wrong.map(t=>({t,ok:false}))));const p=a.findIndex(x=>x.ok);
   if(!(pos.length>=2&&pos[pos.length-1]===p&&pos[pos.length-2]===p)){pos.push(p);break}}
  return a};
 const bar=(k,i,nearN)=>({idx:i,key:k,sent:L.sent(k),item:L.item(k),nearN,opts:opts(k,nearN),asr:{target:info(k),near:(L.item(k).near||{}).m||[],others}});
 return {bars:[bar(key,0,0),bar(key,1,0),bar(past,2,1),bar(key,3,2)],again:q=>bar(q.key,q.idx,q.nearN)}}

L.reg('sing',{async run(stage,o){
 await asrReady;const A=L.asr||null,{ex,al}=await data();
 const ac=stage.audio.ctx,clock=()=>ac.currentTime,out=L.lat.out||0;
 const gone=stage.wait(1e5).then(()=>null),live=p=>Promise.race([p,gone]);
 let dead=false,mode='self',mic=false,turnT=0,grid=0,T=0,heard=0;
 const win=stage.win,root=document.createElement('div');root.className='sg';root.dataset.ph='ready';
 root.innerHTML='<div class="sgTop"><span class="sgWho"></span><span class="sgBars"></span></div><div class="sgWave"></div>'
  +'<div class="sgPanel">'
  +'<div class="sgP sgTurn"><div class="sgDots"><i></i><i></i><i></i></div><div class="sgSay"></div></div>'
  +'<div class="sgP sgOpts"><div class="sgAsk">내 대답은?</div><button type="button"></button><button type="button"></button><button type="button"></button></div>'
  +'<div class="sgP sgText"><div class="sgCap"></div><div class="sgJp jp" lang="ja"></div><div class="sgRd"></div><div class="sgKo"></div></div>'
  +'</div>';
 const $=c=>root.querySelector(c),who=$('.sgWho'),pips=$('.sgBars'),say=$('.sgSay'),dots=[...root.querySelectorAll('.sgDots i')],btns=[...root.querySelectorAll('.sgOpts button')];
 $('.sgWave').append(stage.wave.el);

 try{
 // ── 말 알아듣기: 한 번 묻기 → 받기 → 마이크 ───────────────────
 const box=document.createElement('div');box.className='sgBox';
 const boxUI=(q,sub,btnHtml,bar)=>{box.innerHTML='<div class="sgBoxIn"><div class="sgIco"><i></i><i></i><i></i><i></i><i></i></div><div class="sgQ">'+q+'</div><div class="sgQs">'+sub+'</div>'
   +(bar?'<div class="sgBar"><i></i></div><div class="sgBarTx">준비 중…</div>':'')+'</div><div class="sgBtns">'+btnHtml+'</div>';if(!box.parentNode)win.append(box)};
 const click=()=>new Promise(r=>{box.onclick=e=>{const b=e.target.closest('button');if(b){box.onclick=null;r(b.dataset.id)}}});
 let pf=A?A.pref():'self';
 if(pf==null){
  boxUI('말을 알아듣게 할까요?','약 50MB 한 번 받기<br>소리는 폰 밖으로 나가지 않아요','<button type="button" class="sgB main" data-id="on">켜기</button><button type="button" class="sgB" data-id="self">오늘은 스스로 확인</button>');
  stage.line('켜면 내 대답을 듣고 맞는지 알려 줘요');
  pf=await live(click());if(stage.aborted)return;A.setPref(pf)}
 if(pf==='on'){
  let ok=A.ready;
  if(!ok){
   boxUI('말 알아듣기를 준비해요','처음 한 번만 받아요<br>소리는 폰 밖으로 나가지 않아요','<button type="button" class="sgB" data-id="skip">기다리지 않고 시작</button>',true);
   stage.line('');
   const fill=box.querySelector('.sgBar i'),tx=box.querySelector('.sgBarTx');
   ok=await live(Promise.race([A.load(p=>{if(!fill.isConnected)return;fill.style.width=(p.open?100:p.got/p.total*100).toFixed(1)+'%';
     tx.textContent=p.open?'여는 중… 몇 초만요':'받는 중 '+Math.round(p.got/1048576)+' / '+Math.round(p.total/1048576)+'MB'}),click()]));
   if(stage.aborted)return}
  if(ok===true){mic=(await live(A.micOpen().then(v=>{if(dead)A.micClose();return v})))===true;if(stage.aborted)return;
   if(mic)mode='asr';else A.setPref('self')}}   // 마이크 거부 · 받기 실패 → 조용히 스스로 확인
 else if(A&&(await live(A.micGranted()))===true){mic=(await live(A.micOpen().then(v=>{if(dead)A.micClose();return v})))===true}   // 꺼짐: 권한이 이미 있을 때만(묻지 않음)
 if(stage.aborted)return;
 box.remove();stage.line('');

 // ── 준비: 문제 · 소리 ─────────────────────────────────────────
 const P=build(o,ex,al),bars=P.bars;
 const bufs=q=>Promise.all([stage.audio.load(q.sent.pa.audio),stage.audio.load(q.sent.me.audio)]).then(([p,s])=>{q.psBuf=p;q.sBuf=s;return q});
 if(!await live(Promise.all(bars.map(bufs))))return;
 win.append(root);
 pips.innerHTML='<i></i>'.repeat(4);
 const pip=(i,c)=>{while(pips.children.length<=i)pips.append(document.createElement('i'));pips.children[i].className=c};

 // ── 화면 상태 ─────────────────────────────────────────────────
 function ui(ph,d){d=d||{};root.dataset.ph=ph;
  if(d.who!=null){who.textContent=d.who;who.className='sgWho'+(d.me?' me':'')}
  if(ph==='listen'||ph==='ready'){dots.forEach(x=>{x.className='';x.style.transform=''});say.textContent=d.say||'';say.className='sgSay'}
  if(ph==='turn'){say.textContent='지금 말해요';say.className='sgSay on'}
  if(ph==='hold'){say.textContent='듣고 있어요';say.className='sgSay on'}
  if(ph==='heard'){say.textContent='들렸어요!';say.className='sgSay on'}
  if(ph==='opts'){stage.glow(null);btns.forEach((b,i)=>{b.className='';b.textContent=d.q.opts[i].t})}
  if(ph==='text'){$('.sgCap').textContent=d.cap||'';$('.sgJp').textContent=d.s.me.jp;$('.sgRd').textContent=d.s.me.sound;$('.sgKo').textContent=meanOf(d.s.key)}}
 (function frame(){if(dead||!root.isConnected)return;requestAnimationFrame(frame);
  const ph=root.dataset.ph;if(ph!=='turn'&&ph!=='hold'&&ph!=='heard')return;
  const p=ph==='turn'?(stage.now()+.008-turnT)/B:3,on=Math.floor(p);   // 반 프레임 앞당겨 박에 맞춤
  dots.forEach((x,i)=>{x.classList.toggle('f',p>=0&&i<=on);x.classList.toggle('now',i===on);x.style.transform=i===on?'scale('+(1+.3*Math.exp(-(p-on)*5)).toFixed(3)+')':''});
  if(mic&&ph!=='heard'){const v=A.level();if(v>.05)stage.wave.me(v)}
  if(ph!=='heard'&&!win.parentNode.classList.contains('gMe'))stage.glow('me')})();

 // ── 박 · 시각 ─────────────────────────────────────────────────
 const seg=async t=>{if(!await stage.at(t-.2))return false;grid=t;stage.beat.start(BPM,{at:t});stage.dots(0,-1);return true};   // 칸 첫 박 = 센 박
 const nextBeat=t=>grid+Math.ceil((t-grid)/B-1e-6)*B;
 function choose(q,times,deadline){return new Promise(async res=>{let done=false;const fin=v=>{if(!done){done=true;res(v)}};
  btns.forEach((b,i)=>{b.onpointerdown=e=>{e.preventDefault();if(b.classList.contains('up'))fin(i)}});
  for(let i=0;i<3;i++){if(!await stage.at(times[i])||done)return fin(-1);btns[i].classList.add('up');stage.sfx('tick')}
  await stage.at(deadline);fin(-1)})}

 // ── 한 마디 ───────────────────────────────────────────────────
 async function playBar(q,pi,echo){
  const s=q.sent;pip(pi,'now');root.dataset.key=q.key;   /* 시험 대본이 읽는 값(화면에는 안 보임) */
  if(echo){   // 먼저 듣기: 원어민 대답을 글 · 뜻과 함께 한 번
   if(!await seg(T))return null;stage.audio.playBuf(q.sBuf,{when:T});heard++;
   if(!await stage.at(T+out))return null;ui('text',{who:'원어민 대답',cap:'먼저 들어 봐요',s});stage.line('곧 상대가 말을 걸어요 · <b>이 말로 대답해요</b>');
   T+=nb(q.sBuf.duration,1)*B}
  if(!await seg(T))return null;stage.audio.playBuf(q.psBuf,{when:T});heard++;
  if(!await stage.at(T+out))return null;ui('listen',{who:s.role,say:'듣고 나면 내 차례'});stage.line('글 없이 들어요');
  const psEnd=T+q.psBuf.duration+out,T1=T+nb(q.psBuf.duration,2)*B,T2=T1+3*B;
  let cap=null;
  if(mic){if(!await stage.at(psEnd+.1))return null;cap=A.listen({rec:mode==='asr',clock})}   // 상대 말이 끝난 뒤부터만 들음
  if(!await seg(T1))return null;
  if(!await stage.at(T1+out))return null;turnT=T1;ui('turn',{who:'나',me:true});stage.line(echo?'들은 대로 <b>소리 내어</b> 따라 말해요':'<b>소리 내어</b> 대답해요');
  // 내 차례 3박. 인식 켜짐이고 그 안에 말을 시작했으면 말이 끝날 때까지 기다림(끝난 뒤 결과 기다림 상한 1.2초)
  const r={key:q.key,kind:'speak',ok:false,firstTry:false,how:echo?'echo':mode==='asr'?'none':'self?',bar:q.idx+1,spoke:null,rt:null,heard:''};
  const inTurn=()=>!!(cap&&cap.onset!=null&&cap.onset<=T2+out+.05),limit=T2+out+Math.max(2.2,q.sBuf.duration+.6);
  let kind='none',held=false;
  for(;;){const now=clock();
   if(now>=T2+out){if(!(mode==='asr'&&inTurn()))break;if(!held){held=true;ui('hold')}}
   if(mode==='asr'&&cap.onset!=null){const sil=now-cap.lastLoud;
    if(sil>=.3&&cap.sofar&&A.judge(cap.sofar,q.asr).kind==='ok'){kind='ok';r.heard=cap.sofar;cap.stop();break}
    if(now>=T2+out&&(sil>=.65||now>=limit)){const tx=await live(cap.final(1200));if(stage.aborted)return null;kind=A.judge(tx,q.asr).kind;r.heard=tx||'';break}}
   if(!await stage.wait(.04))return null}
  if(mic){r.spoke=inTurn();if(r.spoke)r.rt=Math.round((cap.onset-psEnd)*1000);cap.stop()}
  if(kind==='ok'){   // 후보를 건너뛰고 바로 원어민 대답
   r.ok=r.firstTry=r.asr=true;if(!echo)r.how='asr';ui('heard');stage.judge('들렸어요!','perfect');stage.sfx('perfect');stage.line('')}
  else{
   if(kind==='near')stage.judge('거의!','near');
   const t0=held?nextBeat(clock()+.12):T2+B,end=held?t0+5*B:T2+6*B;
   ui('opts',{q,who:'나',me:true});stage.line('뜻이 맞는 <b>내 대답</b>을 골라요');
   const pick=await choose(q,[t0,t0+B,t0+2*B].map(t=>t+out),end+out);if(stage.aborted)return null;
   const good=pick>=0&&q.opts[pick].ok;r.ok=r.firstTry=good;r.pick=pick;
   btns.forEach((b,i)=>{b.onpointerdown=null;b.classList.add('up',q.opts[i].ok?'ok':i===pick?'no':'off')});   // 틀려도 빨강 없음: 정답 칸이 연두 테로 켜짐
   if(good){stage.judge('맞아요','perfect');stage.sfx('perfect')}else{stage.judge('');stage.sfx('hit')}
   stage.line(good?'':'이 말이었어요 · 원어민 소리로 한 번 더')}
  const TR=nextBeat(clock()+(kind==='ok'?.3:.42));
  if(!await seg(TR))return null;stage.audio.playBuf(q.sBuf,{when:TR});heard++;
  if(!await stage.at(TR+out))return null;ui('text',{who:'원어민 대답',cap:r.ok?'원어민은 이렇게 말해요':'이 말이었어요',s});stage.line('');
  pip(pi,r.ok?'ok':'miss');
  T=TR+nb(q.sBuf.duration,1)*B;return r}

 // ── 판 ────────────────────────────────────────────────────────
 const tStart=clock();
 ui('ready',{who:bars[0].sent.role,say:'상대 말을 듣고 바로 대답해요'});stage.line('상대 말 → <b>내 차례 3박</b> → 원어민 대답');stage.wave.native(bars[0].sBuf);
 T=stage.beat.start(BPM,{dots:4})+4*B;grid=T-4*B;   // 시작 박 4개
 const first=[],retry=[];
 for(let i=0;i<bars.length;i++){const r=await playBar(bars[i],i,i===0);if(!r)return;first.push(r)}
 // 놓친 마디만 한 번씩 다시(최대 2 · 먼저 듣기 붙임)
 const miss=first.filter(f=>!f.ok).slice(0,2);
 for(let i=0;i<miss.length;i++){const q=await bufs(P.again(bars[miss[i].bar-1])),r=await playBar(q,4+i,true);if(!r)return;
  retry.push({key:r.key,bar:r.bar,ok:r.ok});if(r.ok)stage.judge('다시 붙잡았어요','info')}
 if(!await stage.at(T+out))return;
 stage.beat.stop();
 const firstN=first.filter(f=>f.firstTry).length,said=first.filter(f=>f.bar>1&&(mode==='asr'?f.how==='asr':f.spoke)).length;
 return {ok:firstN>=3,first,said,asr:mode==='asr',mic,voiced:mic?first.filter(f=>f.bar>1&&f.spoke).length:null,rt:first.map(f=>f.rt),
  retried:retry.length,caught:retry.filter(x=>x.ok).length,retry,firstN,of:4,heard,taps:0,reps:heard+first.filter(f=>f.spoke).length,secs:Math.round((clock()-tStart)*10)/10}
 }finally{dead=true;if(A)A.micClose()}}});
})();
