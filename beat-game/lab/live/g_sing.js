/* 도카도카 비트 · 라이브 무대(시제품) — g_sing.js   받아 부르기(입 판 · 4마디 · 도움 사다리)   2026-12-17 (리드 결정으로 고침)
   마디1 「먼저 듣고 따라」  내 대답 원어민 소리 + 글 · 읽기 · 뜻 → 상대 말 → 내 차례(글 · 읽기 · 뜻 보인 채) → 원어민 대답        how:'echo'
   마디2 「뜻 보고 말하기」  상대 말 → 내 차례에 한국어 뜻만 크게 → 원어민 대답 + 글  (꺼짐이면 「말했어요」/「아직이에요」)      hint:'mean'
   마디3 「상대 말만 듣고」  지난 문장(opts.bars[2]) · 1일차는 오늘 문장(첫 덩어리 글자만 흐리게)                                  hint:'head'|null
   마디4 「상대 말만 듣고」  오늘 문장 · 도움 없음
   후보 고르기는 마디3·4 에서만(한 번에 뜸 · 인식이 맞다고 하면 건너뜀). 오답 = 마디3 가까운 1 + 먼 1 / 마디4 가까운 2
   내 차례 길이 = 그 문장 원어민 목소리 구간을 박으로 올림 + 1박(최소 3박). 그 안에는 후보 · 틱이 안 나옴.
   「통했다」 = 마디2~4 중 2개 이상 통과 + 마디4 통과. 놓친 마디(2~4)는 끝에 「뜻 보고 말하기」 꼴로 한 번씩 다시(최대 2 · 상대 말 없이 짧게).
   시계는 AudioContext 하나: 소리는 when 으로 예약, 그림은 stage.now() 를 읽기만. 원어민 소리 속도는 건드리지 않음.

   돌려주는 것:
   { ok(통했다), first:[{key, kind:'speak', ok, firstTry, how:'echo'|'asr'|'none'|'self?', hint:'text'|'mean'|'head'|null, bar, spoke, rt, heard, pick?, told?}] (마디마다 한 줄),
     said(마디3·4 중 말함이 잡힌 마디 수 — 켜짐: 인식이 맞다고 함 · 꺼짐: 마이크로 소리 시작이 잡힘 · 마이크 없으면 0),
     asr, mic, voiced(마디2~4 중 내 차례에 소리가 시작된 마디 수 · 마이크 없으면 null), rt:[ms|null …],
     retried, caught, retry:[{key,bar,ok}], passN(마디2~4 통과 수), of:3, meWave:[0~1 …]|null(내 목소리 세기 · 마이크가 열렸을 때), heard, taps:0, reps, secs }
   how: 'echo' = 따라 말하기 · 'asr' = 인식이 맞다고 함 · 'none' = 인식 켜짐인데 말함 미확인 · 'self?' = 스스로 확인(결과 카드의 답이 정함) */
(function(){'use strict';
const L=window.LIVE,esc=L.esc,B=.5333,BPM=60/B;
const here=((document.currentScript&&document.currentScript.src)||'').replace(/[^/]*$/,'');
{const k=document.createElement('link');k.rel='stylesheet';k.href=here+'g_sing.css';document.head.append(k)}
const asrReady=new Promise(r=>{if(L.asr)return r();const s=document.createElement('script');s.src=here+'asr.js';s.onload=()=>r();s.onerror=()=>r();document.head.append(s)});
let DATA=null;
const data=()=>DATA||(DATA=Promise.all(['extra.json','asr_alias.json'].map(f=>fetch(here+f).then(r=>r.json()).catch(()=>({})))).then(([ex,al])=>({ex,al})));
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
// 후보 글: 덩어리 뜻을 띄어 이음(G4) · 쉼표는 모두 뺌(자료마다 쉼표가 달라 정답이 티 나지 않게)
const clean=t=>String(t||'').replace(/,/g,' ').replace(/\s+/g,' ').trim();
const meanOf=k=>clean(L.item(k).c.map(c=>c[1]).join(' '));
const nb=dur=>Math.max(4,Math.ceil((dur+.08)/B));   // 소리 길이 → 박 수(올림)
// 목소리 구간 길이(앞뒤 조용한 곳 뺌)
function voiceDur(buf){const e=L.audio.env(buf);let a=0,b=e.length-1;while(a<b&&e[a]<.1)a++;while(b>a&&e[b]<.1)b--;return (b-a+1)*.01}

// ── 문제 짜기 ────────────────────────────────────────────────────
function build(o,ex,al){
 const key=o.key,order=L.order,learned=order.filter(k=>k!==key&&L.rec.learned(k));
 const keys=(o.bars&&o.bars.length===4?o.bars:[key,key,(o.prev&&o.prev[0])||learned[learned.length-1]||key,key]).map(k=>k||key);   // 마디3 = 지난 문장(core 가 정함)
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
 const bar=(k,i,type,nearN)=>({idx:i,key:k,type,sent:L.sent(k),item:L.item(k),hint:type==='echo'?'text':type==='mean'?'mean':i===2&&k===key?'head':null,opts:type==='free'?opts(k,nearN):null,asr:{target:info(k),near:(L.item(k).near||{}).m||[],others}});
 return {bars:[bar(keys[0],0,'echo',0),bar(keys[1],1,'mean',0),bar(keys[2],2,'free',1),bar(keys[3],3,'free',2)],again:q=>Object.assign(bar(q.key,q.idx,'mean',0),{again:true})}}

L.reg('sing',{async run(stage,o){
 await asrReady;const A=L.asr||null,{ex,al}=await data();
 const ac=stage.audio.ctx,clock=()=>ac.currentTime,out=L.lat.out||0;
 const gone=stage.wait(1e5).then(()=>null),live=p=>Promise.race([p,gone]);
 let dead=false,mode='self',mic=false,turnT=0,turnLen=1,grid=0,T=0,heard=0,env=null;
 const win=stage.win,root=document.createElement('div');root.className='sg';root.dataset.ph='ready';
 const MIC='<svg class="sgMic" viewBox="0 0 24 24" aria-hidden="true"><rect x="8.5" y="2.5" width="7" height="12" rx="3.5" fill="currentColor"/><path d="M5 11.5a7 7 0 0 0 14 0M12 18.5v3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
 root.innerHTML='<div class="sgTop"><span class="sgWho"></span><span class="sgBars"></span></div><div class="sgWave"></div>'
  +'<div class="sgPanel">'
  +'<div class="sgP sgTurn"><div class="sgSayRow">'+MIC+'<span class="sgSay"></span></div><div class="sgMeter"><i></i></div><div class="sgHelp"></div></div>'
  +'<div class="sgP sgOpts"><div class="sgAsk">내 대답은 어느 뜻?</div><button type="button"></button><button type="button"></button><button type="button"></button></div>'
  +'<div class="sgP sgText"><div class="sgCap"></div><div class="sgJp jp" lang="ja"></div><div class="sgRd"></div><div class="sgKo"></div><div class="sgGl"></div>'
  +'<div class="sgTold"><button type="button" data-v="yes">말했어요</button><button type="button" data-v="no">아직이에요</button></div></div>'
  +'</div>';
 const $=c=>root.querySelector(c),who=$('.sgWho'),pips=$('.sgBars'),say=$('.sgSay'),meter=$('.sgMeter i'),help=$('.sgHelp'),told=$('.sgTold'),btns=[...root.querySelectorAll('.sgOpts button')];
 const meCv=document.createElement('canvas');meCv.className='wave sgMe';const meW=L.Wave(meCv);
 $('.sgWave').append(stage.wave.el,meCv);

 try{
 // ── 말 알아듣기: 한 번 묻기 → 받기 → 마이크 ───────────────────
 const box=document.createElement('div');box.className='sgBox';
 const boxUI=(q,sub,btnHtml,bar)=>{box.innerHTML='<div class="sgBoxIn"><div class="sgIco">'+MIC+'</div><div class="sgQ">'+q+'</div><div class="sgQs">'+sub+'</div>'
   +(bar?'<div class="sgBar"><i></i></div><div class="sgBarTx">준비 중…</div>':'')+'</div><div class="sgBtns">'+btnHtml+'</div>';if(!box.parentNode)win.append(box)};
 const click=el=>new Promise(r=>{el.onclick=e=>{const b=e.target.closest('button');if(b){el.onclick=null;r(b.dataset.id||b.dataset.v)}}});
 let pf=A?A.pref():'self';
 if(pf==null){
  boxUI('말을 알아듣게 할까요?','약 50MB 한 번 받기<br>소리는 폰 밖으로 나가지 않아요','<button type="button" class="sgB main" data-id="on">켜기</button><button type="button" class="sgB" data-id="self">오늘은 스스로 확인</button>');
  stage.line('켜면 내 대답을 듣고 맞는지 알려 줘요');
  pf=await live(click(box));if(stage.aborted)return;A.setPref(pf)}
 if(pf==='on'){
  let ok=A.ready;
  if(!ok){
   boxUI('말 알아듣기를 준비해요','처음 한 번만 받아요<br>소리는 폰 밖으로 나가지 않아요','<button type="button" class="sgB" data-id="skip">기다리지 않고 시작</button>',true);
   stage.line('');
   const fill=box.querySelector('.sgBar i'),tx=box.querySelector('.sgBarTx');
   ok=await live(Promise.race([A.load(p=>{if(!fill.isConnected)return;fill.style.width=(p.open?100:p.got/p.total*100).toFixed(1)+'%';
     tx.textContent=p.open?'여는 중… 몇 초만요':'받는 중 '+Math.round(p.got/1048576)+' / '+Math.round(p.total/1048576)+'MB'}),click(box)]));
   if(stage.aborted)return}
  if(ok===true){mic=(await live(A.micOpen().then(v=>{if(dead)A.micClose();return v})))===true;if(stage.aborted)return;
   if(mic)mode='asr';else A.setPref('self')}}   // 마이크 거부 · 받기 실패 → 조용히 스스로 확인
 else if(A&&(await live(A.micGranted()))===true){mic=(await live(A.micOpen().then(v=>{if(dead)A.micClose();return v})))===true}   // 꺼짐: 권한이 이미 있을 때만(묻지 않음)
 if(stage.aborted)return;
 box.remove();stage.line('');

 // ── 준비: 문제 · 소리 ─────────────────────────────────────────
 const P=build(o,ex,al),bars=P.bars;
 const bufs=q=>Promise.all([stage.audio.load(q.sent.pa.audio),stage.audio.load(q.sent.me.audio)]).then(([p,s])=>{q.psBuf=p;q.sBuf=s;q.nT=Math.max(3,Math.ceil(voiceDur(s)/B)+1);return q});
 if(!await live(Promise.all(bars.map(bufs))))return;
 win.append(root);
 pips.innerHTML='<i></i>'.repeat(4);
 const pip=(i,c)=>{while(pips.children.length<=i){const x=document.createElement('i');x.dataset.sm=1;pips.append(x)}pips.children[i].className=c};

 // ── 화면 상태 ─────────────────────────────────────────────────
 const HELP={
  text:s=>'<div class="hJp jp" lang="ja">'+esc(s.me.jp)+'</div><div class="hRd">'+esc(s.me.sound)+'</div><div class="hKo">'+esc(meanOf(s.key))+'</div>',
  mean:s=>'<div class="hLab">이 뜻을 일본어로</div><div class="hBig">'+esc(meanOf(s.key))+'</div>',
  head:s=>'<div class="hLab">첫마디만 살짝</div><div class="hHead jp" lang="ja">'+esc(s.me.chunks[0].jp)+' …</div>',
  none:()=>'<div class="hLab">글 없이, 들은 말에 바로 대답해요</div>'};
 function ui(ph,d){d=d||{};root.dataset.ph=ph;
  if(d.who!=null){who.textContent=d.who;who.className='sgWho'+(d.me?' me':'')}
  if(ph==='listen'){meter.style.width='0';say.textContent='곧 내 차례';help.innerHTML=d.help||''}
  if(ph==='turn'){say.textContent='지금 말해요';help.innerHTML=d.help||''}
  if(ph==='hold')say.textContent='듣고 있어요';
  if(ph==='heard')say.textContent='들렸어요!';
  if(ph==='opts'){stage.glow(null);btns.forEach((b,i)=>{b.className='up';b.textContent=d.q.opts[i].t})}
  if(ph==='text'){const s=d.s;$('.sgCap').textContent=d.cap||'';$('.sgCap').className='sgCap'+(d.plain?' plain':'');$('.sgJp').textContent=s.me.jp;$('.sgRd').textContent=s.me.sound;$('.sgKo').textContent=meanOf(s.key);
   $('.sgGl').innerHTML=s.me.chunks.map(c=>'<span>'+esc(c.jp)+' = '+esc(c.ko)+'</span>').join('');root.classList.toggle('told',!!d.told)}}
 (function frame(){if(dead||!root.isConnected)return;requestAnimationFrame(frame);
  const ph=root.dataset.ph;if(ph!=='turn'&&ph!=='hold')return;
  meter.style.width=(ph==='hold'?100:Math.max(0,Math.min(1,(stage.now()+.008-turnT)/turnLen))*100).toFixed(1)+'%';   // 말할 시간 막대(그림은 시계를 읽기만)
  if(mic){const v=A.level();if(v>.05)meW.me(v)}
  if(!win.parentNode.classList.contains('gMe'))stage.glow('me')})();

 // ── 박 · 시각 ─────────────────────────────────────────────────
 const seg=async t=>{if(!await stage.at(t-.2))return false;grid=t;stage.beat.start(BPM,{at:t});stage.dots(0,-1);return true};   // 칸 첫 박 = 센 박
 const nextBeat=t=>grid+Math.ceil((t-grid)/B-1e-6)*B;
 function choose(deadline){return new Promise(res=>{let done=false;const fin=v=>{if(!done){done=true;res(v)}};
  btns.forEach((b,i)=>{b.onpointerdown=e=>{e.preventDefault();fin(i)}});stage.at(deadline).then(()=>fin(-1))})}
 const reveal=async(q,r,after,cap,plain)=>{   // 원어민 대답 + 글 · 읽기 · 뜻 · 덩어리 풀이
  const TR=nextBeat(clock()+after);
  if(!await seg(TR))return false;stage.audio.playBuf(q.sBuf,{when:TR});heard++;
  const self=mode!=='asr'&&q.type==='mean';
  if(!await stage.at(TR+out))return false;ui('text',{who:'원어민 대답',cap,plain,s:q.sent,told:self});stage.line(self?'방금 소리 내어 말했나요?':'');
  T=TR+nb(q.sBuf.duration)*B;
  if(self){   // 스스로 확인: 같은 무게의 두 단추(원어민 대답이 끝나고 2.5초까지)
   const v=await Promise.race([click(told),stage.at(T+out+2.5).then(()=>null)]);if(stage.aborted)return false;
   told.onclick=null;root.classList.remove('told');r.told=v==='yes';r.ok=r.firstTry=r.told;stage.line('');
   if(clock()>T-.3)T=nextBeat(clock()+.3)}
  return true};

 // ── 한 마디 ───────────────────────────────────────────────────
 async function playBar(q,pi){
  const s=q.sent,type=q.type,helpHtml=(HELP[q.hint]||HELP.none)(s);pip(pi,'now');root.dataset.key=q.key;root.dataset.type=q.again?'again':type;   /* 시험 대본이 읽는 값 */
  const r={key:q.key,kind:'speak',ok:false,firstTry:false,how:type==='echo'?'echo':mode==='asr'?'none':'self?',hint:q.hint,bar:q.idx+1,spoke:null,rt:null,heard:''};
  if(type==='echo'){   // 먼저 듣기: 내 대답을 글 · 뜻과 함께 한 번
   if(!await seg(T))return null;stage.audio.playBuf(q.sBuf,{when:T});heard++;
   if(!await stage.at(T+out))return null;ui('text',{who:'원어민 대답',cap:'내 대답을 먼저 들어요',s});stage.line('곧 상대가 말을 걸어요 · <b>이 말로 대답해요</b>');
   T+=nb(q.sBuf.duration)*B}
  let psEnd=T+out;
  if(!q.again){   // 상대 말(글 0)
   if(!await seg(T))return null;stage.audio.playBuf(q.psBuf,{when:T});heard++;
   if(!await stage.at(T+out))return null;ui('listen',{who:s.role,help:type==='echo'?helpHtml:''});stage.line(type==='echo'?'상대 말이에요 · 끝나면 따라 말해요':'상대 말이에요 · 글 없이 들어요');
   psEnd=T+q.psBuf.duration+out;T+=nb(q.psBuf.duration)*B}
  const T1=T,T2=T1+q.nT*B;let cap=null;
  if(mic){if(!await stage.at(Math.min(psEnd+.1,T1+out)))return null;cap=A.listen({rec:mode==='asr',clock})}   // 상대 말이 끝난 뒤부터만 들음
  if(!await seg(T1))return null;
  if(!await stage.at(T1+out))return null;turnT=T1;turnLen=q.nT*B;meW.clear();ui('turn',{who:'나',me:true,help:helpHtml});
  stage.line(q.again?'다시 한 번 · 뜻을 보고 <b>소리 내어</b> 말해요':type==='echo'?'글을 보고 <b>소리 내어</b> 따라 말해요':type==='mean'?'뜻을 보고 <b>소리 내어</b> 말해요':'<b>소리 내어</b> 대답해요');
  // 내 차례. 인식 켜짐이고 그 안에 말을 시작했으면 말이 끝날 때까지 기다림(끝난 뒤 결과 기다림 상한 1.2초)
  const inTurn=()=>!!(cap&&cap.onset!=null&&cap.onset<=T2+out+.05),limit=T2+out+1.5,lv=[];
  let kind='none',held=false;
  for(;;){const now=clock();if(mic)lv.push(A.level());
   if(mode==='asr'&&cap.onset!=null){const sil=now-cap.lastLoud;
    if(sil>=.3&&cap.sofar&&A.judge(cap.sofar,q.asr).kind==='ok'){kind='ok';r.heard=cap.sofar;cap.stop();break}
    if(now>=T2+out&&(sil>=.65||now>=limit)){const tx=await live(cap.final(1200));if(stage.aborted)return null;kind=A.judge(tx,q.asr).kind;r.heard=tx||'';break}}
   if(now>=T2+out){if(!(mode==='asr'&&inTurn()))break;if(!held){held=true;ui('hold')}}
   if(!await stage.wait(.04))return null}
  if(mic){r.spoke=inTurn();if(r.spoke){r.rt=Math.round((cap.onset-psEnd)*1000);if(type==='free'||!env)env=lv}cap.stop()}
  if(kind==='ok'){r.asr=true;if(type!=='echo')r.how='asr';ui('heard');stage.sfx('perfect');stage.line('')   /* 글은 창 안 한 곳에만 */}
  else if(kind==='near')stage.judge('거의!','near');
  if(type==='echo'){r.ok=r.firstTry=true;if(!await reveal(q,r,.3,'원어민은 이렇게 말해요'))return null}
  else if(type==='mean'){r.ok=r.firstTry=kind==='ok';if(!await reveal(q,r,.3,'원어민은 이렇게 말해요'))return null}
  else if(kind==='ok'){r.ok=r.firstTry=true;if(!await reveal(q,r,.3,'원어민은 이렇게 말해요'))return null}   // 후보를 건너뛰고 바로 원어민 대답
  else{   // 후보 셋: 한 번에 뜨고 바로 누를 수 있음(박 판정 없음)
   ui('opts',{q,who:'나',me:true});stage.line('뜻이 맞는 <b>내 대답</b>을 골라요');stage.sfx('tick');
   const pick=await choose(clock()+6*B);if(stage.aborted)return null;
   const good=pick>=0&&q.opts[pick].ok;r.ok=r.firstTry=good;r.pick=pick;
   btns.forEach((b,i)=>{b.onpointerdown=null;b.classList.add(q.opts[i].ok?(good?'ok':'ans'):i===pick?'no':'off')});   // 틀려도 빨강 없음: 누른 칸 회색 테 · 정답 칸 밝은 흰 테
   if(good){stage.judge('맞아요','perfect');stage.sfx('perfect')}else{stage.judge('');stage.sfx('hit')}
   stage.line('');
   if(!await reveal(q,r,good?.42:.8,good?'원어민은 이렇게 말해요':'이 말이었어요',!good))return null}
  pip(pi,r.ok?'ok':'miss');return r}

 // ── 판 ────────────────────────────────────────────────────────
 const tStart=clock();
 const how=document.createElement('div');how.className='sgHow';
 how.innerHTML='<ol><li><b>①</b>내 대답을 먼저 들어요</li><li><b>②</b>상대가 물으면 소리 내어 대답해요</li><li><b>③</b>점점 도움 없이</li></ol>';root.append(how);
 who.textContent='';stage.line('');
 T=stage.beat.start(BPM,{dots:4})+8*B;grid=T-8*B;   // 시작 박(안내를 읽을 틈)
 stage.at(T+out).then(()=>how.remove());
 const first=[],retry=[];
 for(let i=0;i<bars.length;i++){const r=await playBar(bars[i],i);if(!r)return;first.push(r)}
 // 놓친 마디(2~4)만 「뜻 보고 말하기」 꼴로 한 번씩 다시(최대 2 · 상대 말 없이 짧게)
 const miss=first.filter(f=>f.bar>1&&!f.ok).slice(0,2);
 for(let i=0;i<miss.length;i++){const q=await bufs(P.again(bars[miss[i].bar-1])),r=await playBar(q,4+i);if(!r)return;
  retry.push({key:r.key,bar:r.bar,ok:r.ok});if(r.ok){stage.judge('다시 붙잡았어요','info');stage.wait(1).then(()=>stage.judge(''))}}
 if(!await stage.at(T+out))return;
 stage.beat.stop();
 const up=first.filter(f=>f.bar>1),passN=up.filter(f=>f.ok).length,free=first.filter(f=>f.bar>2);
 const meWave=env&&env.length?Array.from({length:Math.min(64,env.length)},(_,i)=>{const a=Math.floor(i*env.length/Math.min(64,env.length)),b=Math.max(a+1,Math.floor((i+1)*env.length/Math.min(64,env.length)));return Math.round(Math.max(...env.slice(a,b))*100)/100}):null;
 return {ok:passN>=2&&first[3].ok,first,said:free.filter(f=>mode==='asr'?f.how==='asr':f.spoke).length,asr:mode==='asr',mic,voiced:mic?up.filter(f=>f.spoke).length:null,rt:first.map(f=>f.rt),
  retried:retry.length,caught:retry.filter(x=>x.ok).length,retry,passN,of:3,meWave,heard,taps:0,reps:heard+first.filter(f=>f.spoke).length,secs:Math.round((clock()-tStart)*10)/10}
 }finally{dead=true;meW.destroy();if(A)A.micClose()}}});
})();
