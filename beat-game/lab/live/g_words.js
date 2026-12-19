/* 도카도카 비트 · 라이브 무대 — g_words.js   낱말 익히기(3장 시범 · CH3_SPEC §A · 12-18)
   새 말 소개 뒤 · 연습 앞. 박 · 반주 없음. 세 마당:
     ① 낱말 카드 ×3 — 두 번 듣기 → 뜻 → 고리가 닫히면 따라 말하기(마이크는 열지 않음 · 채점 없음) → 「다음 낱말 ›」은 내가 누름
     ② 뜻 맞히기 ×3 — 글 없이 낱말 소리 → 뜻 셋(정답 + 표현 담당 오답2 · 시간 막대 없음) → 틀린 낱말은 끝에 한 번 더(최대 2)
     ③ 문장으로 돌아가기 — 내 대답 문장 소리 한 번 · 소리가 지나는 낱말이 보라로 켜짐 → 「박에 맞춰 익히기」
   자료: flow_curri items[열쇠].w(글 · 읽기 · 뜻 · 소리 id) + extra.json[열쇠].wd(표현 담당 낱말 자료 · 한글소리 · 뜻 · 덧말 · 전에들은말 · 오답2 — 있으면 이것이 먼저)
   시계: AudioContext 하나(stage.at) · 원어민 소리는 그대로(속도 안 바꿈). &auto=1 이면 누를 곳에서 0.3초 뒤 저절로(시험 대본).
   돌려주는 것: {ok:true, first:[], taps:0, reps:원어민 소리 수, words:{quiz:[{w,ok,again,ms}], replay, rec?}} — 점 · 도장 없음
   ■ 말해 보기(12-19 사용자: 「낱말학습과정에 말 녹음하는 과정도 추가 · 3장에만」): 3장(S5)에서만 ① 낱말 카드의 「따라 말해요」 차례 대신
     큰 마이크 「말해 보기」 → 누르는 동안(또는 다시 누를 때까지 · 3초에서 멈춤) 녹음 → 내 소리 바로 한 번 → 「원어민 ▶ / 내 소리 ▶」 번갈아 듣기.
     녹음 한 번이면 「다음 낱말 ›」이 켜짐 · 「건너뛰기」는 늘 있음(마이크 거절 · 없음이면 큰 단추가 「건너뛰기 ›」). 다시 말하면 덮어씀.
     마이크는 처음 「말해 보기」 때 한 번 열고 낱말 카드가 끝나면 닫음. 내 소리는 이 판 메모리에만(저장 · 전송 없음 · 속도 그대로 · 크기만 맞춤).
     rec = {mic:true|false|null(안 누름), n:녹음 수, words:녹음한 낱말 수, skip:녹음 없이 넘긴 낱말 수, my:내 소리 재생 수, nat:원어민 ▶ 수} */
(function(){'use strict';
const L=window.LIVE,esc=L.esc,here=((document.currentScript&&document.currentScript.src)||'').replace(/[^/]*$/,'');
{const k=document.createElement('link');k.rel='stylesheet';k.href=here+'g_words.css?v=3';document.head.append(k)}
const AUTO=/[?&]auto=1/.test(location.search);
const SPK='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 7.5h3l4-3.5v12l-4-3.5H3z" fill="currentColor"/><path d="M13 7a4 4 0 0 1 0 6M15.2 4.6a7.4 7.4 0 0 1 0 10.8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';
const MIC='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8.5" y="2.5" width="7" height="12" rx="3.5" fill="currentColor"/><path d="M5 11.5a7 7 0 0 0 14 0M12 18.5v3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const vib=ms=>{try{if(navigator.vibrate&&navigator.userActivation&&navigator.userActivation.hasBeenActive)navigator.vibrate(ms)}catch(e){}};
/* 낱말 셋(자료 한 곳): 그 문장의 w 와 wd 를 같은 차례로 · LIVE.words(key, extra) 로 섞어 묻기(core)도 같은 값을 씀 */
/* 덧말은 문장 속 꼴 하나로(검수 12-19 #8): 「끝에 X가 붙으면 「Y」」 → 「Y = 낱말X」(문장에 그 꼴이 있을 때) ·
   문장에 없는 일본어(買う · あります 같은 처음 보는 꼴)가 든 덧말은 뺌(낱말 = 뜻 한 줄만 남음) · 그 밖은 그대로 */
const JPC=/[\u3040-\u30ff\u3400-\u9fff]+/g;
const xOf=(x,jp,sj)=>{if(!x)return '';const m=/끝에\s*(\S+?)[가이]\s*붙으면\s*「(.+?)」/.exec(x);
 if(m)return sj.includes(jp+m[1])?m[2]+' = '+jp+m[1]:'';
 return (x.match(JPC)||[]).every(t=>sj.includes(t))?x:''};
L.words=(key,X)=>{const it=L.item(key),wd=((X||{})[key]||{}).wd||[],sj=((L.sent(key)||{}).me||{}).jp||'';
 return (it&&it.w||[]).slice(0,3).map((w,i)=>{const d=wd[i]&&wd[i]['글']===w[0]?wd[i]:{};
  return {i,jp:w[0],kana:w[1],ko:d['뜻']||w[2],rd:d['한글소리']||w[1],x:xOf(d['덧말']||'',w[0],sj),l:d['전에들은말']||null,no:Array.isArray(d['오답2'])?d['오답2']:null,audio:w[3]}})};
/* 틀린 보기 둘(검수 12-19 #2): 단추 글처럼 읽히는 말(한 번 더 · 다음 · 다시 · 그만 …)은 빼고, 받은 차례(이 문장 → 이 장에서 이미 나온 낱말)대로 → 모자라면 표현 담당 오답2 남은 것 */
const BTNLIKE=/^(한 ?번 ?더|다음|다시|그만|시작|확인|닫기|네|아니요|좋아요|괜찮아요)$/;
const nk=t=>String(t||'').replace(/[\s·,.?!~]/g,'');
L.wordNo=(w,cands)=>{const out=[],ok=t=>t&&!BTNLIKE.test(String(t).trim())&&nk(t)!==nk(w.ko)&&!out.some(o=>nk(o)===nk(t));
 for(const t of cands||[])if(out.length<2&&ok(t))out.push(t);
 for(const t of w.no||[])if(out.length<2&&ok(t))out.push(t);
 for(const t of (cands||[]).concat(w.no||[]))if(out.length<2&&t&&nk(t)!==nk(w.ko)&&!out.includes(t))out.push(t);   /* 끝내 모자랄 때만 단추 같은 말도 */
 return out};

L.reg('words',{async run(stage,o){
 const X=await L.extra(),key=o.key,s=o.sent,W=L.words(key,X);
 if(stage.aborted)return;
 const res={ok:true,first:[],taps:0,reps:0,words:{quiz:[],replay:0}};
 if(W.length<2)return res;
 const A=stage.audio,ac=A.ctx,out=L.lat.out||0,dbg=L._dbg.words={ph:'load',ok:-1,i:-1};
 let wb,sb;try{[wb,sb]=await Promise.all([Promise.all(W.map(w=>A.load(w.audio))),A.load(s.me.audio)])}catch(e){if(stage.aborted)return;throw e}
 if(stage.aborted)return;
 const span=b=>{const e=L.audio.env(b);let a=0,z=e.length-1;while(a<z&&e[a]<.08)a++;while(z>a&&e[z]<.08)z--;return {a:a*.01,b:Math.min(b.duration,(z+1)*.01)}};
 const sp=wb.map(span),ss=span(sb);
 const at=t=>stage.at(t+out),now=()=>ac.currentTime;
 const play=(b,when)=>{A.playBuf(b,{when});res.reps++};
 /* 말해 보기: 3장(S5)에서만 · 시범이 켜진 판에서만(다른 장은 ?pilot=all 이어도 없음) */
 const RECON=!!(o.pilot&&o.pilot.words)&&((L.sceneOf&&L.sceneOf(key))||{}).id==='S5';
 let mic=null,micNo=!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia);
 if(RECON)res.words.rec={mic:micNo?false:null,n:0,words:0,skip:0,my:0,nat:0};
 /* 테이프: g_sing 의 것과 같은 방식(같은 AudioWorklet 'sg-tape' 를 함께 씀 · 없으면 옛 방식) · 메모리에만 · 앞뒤 조용한 곳만 자르고 크기만 맞춤(속도 · 높이 그대로) · 0.25초 못 되면 null */
 const WK='registerProcessor("sg-tape",class extends AudioWorkletProcessor{constructor(){super();this.on=false;this.end=false;this.port.onmessage=e=>{if(e.data==="end")this.end=true;else this.on=!!e.data}}process(i){const c=i[0]&&i[0][0];if(this.on&&c)this.port.postMessage(c.slice(0));return !this.end}})';
 async function Tape(st){const src=ac.createMediaStreamSource(st),MAX=4*ac.sampleRate;let parts=null,got=0,wk=null,pr=null,z=null;
  const push=a=>{if(parts&&got<MAX){parts.push(a);got+=a.length}};
  if(ac.audioWorklet&&window.AudioWorkletNode)try{
   if(!ac.__sgTape){const u=URL.createObjectURL(new Blob([WK],{type:'application/javascript'}));ac.__sgTape=ac.audioWorklet.addModule(u).then(()=>URL.revokeObjectURL(u))}
   await ac.__sgTape;wk=new AudioWorkletNode(ac,'sg-tape',{numberOfInputs:1,numberOfOutputs:0});wk.port.onmessage=e=>push(e.data);src.connect(wk)}catch(e){wk=null}
  if(!wk){pr=ac.createScriptProcessor(2048,1,1);z=ac.createGain();z.gain.value=0;src.connect(pr);pr.connect(z);z.connect(ac.destination);pr.onaudioprocess=e=>push(new Float32Array(e.inputBuffer.getChannelData(0)))}
  return {start(){parts=[];got=0;if(wk)wk.port.postMessage(true)},
   stop(){const p=parts;parts=null;if(wk)wk.port.postMessage(false);if(!p||!p.length)return null;
    const n=p.reduce((a,x)=>a+x.length,0),d=new Float32Array(n);let q=0;for(const x of p){d.set(x,q);q+=x.length}
    const sr=ac.sampleRate,w=Math.round(sr*.01),m=Math.floor(n/w);let a=-1,b=-1,pk=0;
    for(let i=0;i<m;i++){let e=0;for(let j=i*w;j<(i+1)*w;j++)e+=d[j]*d[j];if(Math.sqrt(e/w)>.012){if(a<0)a=i;b=i}}
    if(a<0||(b-a+1)*.01<.25)return null;
    const i0=Math.max(0,a-12)*w,i1=Math.min(m,b+18)*w,len=i1-i0;for(let i=i0;i<i1;i++){const v=Math.abs(d[i]);if(v>pk)pk=v}
    const g=Math.min(8,.8/Math.max(pk,1e-4)),bf=ac.createBuffer(1,len,sr),c=bf.getChannelData(0),fd=Math.min(Math.round(sr*.01),len>>1);
    for(let i=0;i<len;i++)c[i]=d[i0+i]*g;for(let i=0;i<fd;i++){c[i]*=i/fd;c[len-1-i]*=i/fd}
    return bf},
   close(){parts=null;try{if(wk){wk.port.postMessage('end');wk.port.onmessage=null;src.disconnect();wk.disconnect()}else{pr.onaudioprocess=null;src.disconnect();pr.disconnect();z.disconnect()}}catch(e){}}}}

 const root=document.createElement('div');root.className='wd';
 root.innerHTML='<div class="wdSay"></div><div class="wdGap"></div><div class="wdHand"></div>';
 stage.win.append(root);
 const say=root.querySelector('.wdSay'),hand=root.querySelector('.wdHand'),wave=stage.wave.el;
 const foot=stage.foot;foot.innerHTML='<button type="button" class="btnMain wdGo lock"></button>';const go=foot.firstChild;
 const band=(k,t,sub)=>stage.state(k,t,sub||'');
 /* 큰 단추: 잠금이 풀린 뒤 누를 때까지(AUTO = 0.3초) */
 const press=(label,ms)=>new Promise(r=>{go.innerHTML=label;go.classList.remove('lock');const t0=performance.now();let tm=0;
  const end=()=>{clearTimeout(tm);go.onclick=null;r(!stage.aborted)};go.onclick=()=>{if(performance.now()-t0>(ms||300))end()};if(AUTO)tm=setTimeout(end,300);stage.wait(1e5).then(()=>{if(stage.aborted)end()})});
 const lock=label=>{go.innerHTML=label;go.classList.add('lock');go.onclick=null;foot.hidden=false};

 /* 문장 속 자리: 내 대답 덩어리 상자 · 낱말 i 는 밑줄 */
 const inChunk=(txt,i,cur)=>{let h=esc(txt);W.forEach((w,j)=>{const at=txt.indexOf(w.jp);if(at<0||j>i)return;h=h.replace(esc(w.jp),'<u class="'+(j===cur?'now':'past')+'" data-w="'+j+'">'+esc(w.jp)+'</u>')});return h};
 const cells=i=>'<div class="wdRow">'+s.me.chunks.map(c=>{const has=W[i]&&c.jp.includes(W[i].jp);return '<button type="button" class="wdCell'+(has?' on':'')+'"><b class="jp" lang="ja">'+inChunk(c.jp,i,i)+'</b><small>'+esc(c.ko)+'</small></button>'}).join('')+'</div>';
 /* 전에 들은 말: 그 말을 배운 적이 있을 때만(같은 문장이면 늘) */
 const lHtml=w=>{const l=w.l;if(!l||!l.jp||!(l.need===key||L.rec.learned(l.need)))return '';const j=l.jp.indexOf(l.w);
  return '<div class="wdL">전에 들은 말에도 있어요 · <span class="jp" lang="ja">'+(j<0?esc(l.jp):esc(l.jp.slice(0,j))+'<b>'+esc(l.w)+'</b>'+esc(l.jp.slice(j+l.w.length)))+'</span></div>'};
 /* 말 판이 넘치면 차례로: 1 상자 뜻 숨김 → 2 물결 숨김 → 3 낱말 글자 한 단 작게(뜻 · 덧말은 숨겨도 자리를 차지하므로 처음에 잼) */
 const fit=()=>{let f=0;say.dataset.fit=0;while(f<3&&say.scrollHeight>say.clientHeight+1)say.dataset.fit=++f};
 let cur=-1,quizOn=false;
 const replay=i=>{if(i<0||stage.aborted)return;A.stop();play(wb[i],now()+.03);res.words.replay++;vib(8);
  const u=say.querySelector('u.now'),b=say.querySelector('.wdSpk');for(const e of [u,b])if(e){e.classList.add('snd');setTimeout(()=>e.classList.remove('snd'),(sp[i].b+.1)*1000)}};
 say.addEventListener('click',e=>{if(quizOn)return;if(e.target.closest('.wdSpk,.wdW,.wdCell'))replay(cur)});

 // ── ① 낱말 카드 ──
 async function card(i){
  const w=W[i];cur=i;dbg.ph='card';dbg.i=i;root.dataset.ph='card';
  say.innerHTML='<span class="wdTag me">내 대답 · 문장 속 자리</span>'+cells(i)
   +'<div class="wdMain"><div class="wdTx"><b class="wdW jp" lang="ja">'+esc(w.jp)+'</b><span class="wdR">'+esc(w.rd)+'</span><span class="wdK">'+esc(w.ko)+'</span>'
   +(w.x?'<span class="wdX">'+esc(w.x)+'</span>':'')+lHtml(w)+'</div><button type="button" class="wdSpk" aria-label="낱말 다시 듣기">'+SPK+'</button></div><div class="wdWv"></div>';
  say.querySelector('.wdWv').append(wave);fit();
  hand.innerHTML='<div class="wdNote">소리를 들은 뒤 뜻이 떠요</div>';
  lock((i<W.length-1?'다음 낱말 ›':'뜻 맞히기 ›'));band('listen','듣기 · 낱말','두 번 들어요');
  const u=say.querySelector('u.now'),spk=say.querySelector('.wdSpk'),snd=on=>{for(const e of [u,spk])if(e)e.classList.toggle('snd',on)};
  const t1=now()+.3;play(wb[i],t1);
  if(!await at(t1+sp[i].a))return false;snd(true);
  if(!await at(t1+sp[i].b))return false;snd(false);
  if(!await at(t1+sp[i].b+.15))return false;root.classList.add('kOn');hand.innerHTML='<div class="wdNote">한 번 더 들어요</div>';
  const t2=t1+sp[i].b+.9;play(wb[i],t2);
  if(!await at(t2+sp[i].a))return false;snd(true);
  if(!await at(t2+sp[i].b))return false;snd(false);
  if(!await at(t2+sp[i].b+.1))return false;
  if(RECON){const ok=await recStep(i);root.classList.remove('kOn');return ok}
  band('think','곧 따라 말해요','');
  hand.innerHTML='<div class="wdMic"><i class="ring"></i>'+MIC+'</div><div class="wdRd">'+esc(w.rd)+'</div>';
  const mic=hand.querySelector('.wdMic');requestAnimationFrame(()=>mic.classList.add('close'));
  if(!await at(t2+sp[i].b+.6))return false;
  const turn=Math.max(1.8,(sp[i].b-sp[i].a)*2+.8);
  mic.classList.add('turn');stage.sfx('tick');vib(8);band('speak','따라 말해요','입 모양만 해도 돼요');stage.timer(turn);stage.glow('me');
  if(!await at(t2+sp[i].b+.6+turn))return false;
  mic.classList.remove('turn');stage.glow(null);band('review','이 낱말이에요','');
  /* 되짚기: 큰 마이크 대신 큰 「다시 듣기」(검수 12-19 #7) */
  hand.innerHTML='<button type="button" class="wdRe" aria-label="낱말 다시 듣기">'+SPK+'</button><div class="wdRd">다시 듣기</div>';
  {const rb=hand.querySelector('.wdRe');rb.onclick=()=>{replay(i);rb.classList.add('snd');setTimeout(()=>rb.classList.remove('snd'),(sp[i].b+.1)*1000)}}
  const ok=await press(i<W.length-1?'다음 낱말 ›':'뜻 맞히기 ›');root.classList.remove('kOn');return ok}

 // ── ①-2 말해 보기(3장만) ──
 /* 마이크: 처음 「말해 보기」 때 한 번 열고(권한 물음도 그때 한 번) 낱말 카드가 끝나면 닫음 · 거절 · 없음은 이 판 동안 다시 묻지 않음 */
 async function micGet(){if(mic)return true;if(micNo)return false;
  try{const st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true}});
   if(stage.aborted){st.getTracks().forEach(t=>t.stop());return false}
   mic={st,tape:await Tape(st)};res.words.rec.mic=true;return true}
  catch(e){micNo=true;res.words.rec.mic=false;return false}}
 const micEnd=()=>{if(!mic)return;mic.tape.close();mic.st.getTracks().forEach(t=>t.stop());mic=null};
 async function recStep(i){
  const w=W[i],R=res.words.rec,last=i===W.length-1,NEXT=last?'뜻 맞히기 ›':'다음 낱말 ›';dbg.ph='rec';root.dataset.ph='rec';
  band('review','이 낱말이에요','');
  hand.innerHTML='<div class="wdRec cmpOff"><button type="button" class="wdMicB pre" aria-label="말해 보기">'+MIC+'</button>'
   +'<div class="wdRl">말해 보기</div><i class="wdLeft"></i>'
   +'<div class="wdPair"><button type="button" class="wdNat">원어민 ▶</button><button type="button" class="wdMy" disabled>내 소리 ▶</button></div>'
   +'<div class="wdNote"><span>누르고 말해요 · 3초</span><button type="button" class="wdSkip">건너뛰기</button></div></div>';
  const box=hand.firstChild,mb=box.querySelector('.wdMicB'),rl=box.querySelector('.wdRl'),left=box.querySelector('.wdLeft'),
   nat=box.querySelector('.wdNat'),my=box.querySelector('.wdMy'),note=box.querySelector('.wdNote span'),skip=box.querySelector('.wdSkip');
  lock(NEXT);requestAnimationFrame(()=>requestAnimationFrame(()=>mb.classList.remove('pre')));   /* 원어민 소리가 끝나면 마이크가 밝아짐 = 내 차례 */
  let buf=null,rc=null,busy=false,tok=0,t0=performance.now(),tGo=0,over=false,done;
  const fresh=t=>performance.now()-t>400;                                            /* 0.4초 막이(단추가 뜬 뒤 · 큰 단추가 켜진 뒤) */
  const fin=new Promise(r=>done=v=>{if(!over){over=true;r(v)}});
  const lit=(b,sec)=>{b.classList.add('snd');setTimeout(()=>b.classList.remove('snd'),sec*1000)};
  const playMy=()=>{if(!buf||stage.aborted)return;A.stop();const h=A.playBuf(buf,{when:now()+.05,wave:false,glow:false});R.my++;
   stage.glow('me');my.classList.add('snd');h.end.then(()=>{my.classList.remove('snd');if(!rc)stage.glow(null)});return h};
  const nomic=()=>{mb.disabled=true;mb.classList.add('off');box.classList.remove('cmpOff');my.hidden=true;rl.textContent='마이크를 쓸 수 없어요';note.textContent='듣기만 해도 괜찮아요';skip.hidden=true;
   go.innerHTML=last?'건너뛰기 · 뜻 맞히기 ›':'건너뛰기 ›';go.classList.remove('lock');tGo=performance.now()};
  async function start(held){
   busy=true;const first=!mic;const ok=await micGet();busy=false;if(stage.aborted||over)return;
   if(!ok){nomic();return}
   A.stop();stage.glow(null);mic.tape.start();const my0=++tok;
   rc={down:performance.now(),toggle:first||!held};                                  /* 권한 물음을 거쳤으면 「다시 누를 때까지」로 */
   mb.classList.add('on');mb.setAttribute('aria-label','멈추기');rl.textContent='듣고 있어요';box.classList.add('recing');band('speak','말해요','');vib(8);
   left.classList.remove('run');void left.offsetWidth;left.classList.add('run');
   if(await stage.at(now()+3)&&tok===my0&&rc)stop()}                                  /* 3초에서 저절로 멈춤 */
  function stop(){if(!rc)return;rc=null;tok++;const b=mic?mic.tape.stop():null;
   mb.classList.remove('on');mb.setAttribute('aria-label','다시 말하기');left.classList.remove('run');box.classList.remove('recing');band('review','내 소리','');R.n++;
   if(!b){rl.textContent=buf?'다시 말하기':'말해 보기';note.textContent='소리가 작았어요 · 한 번 더 말해 봐요';return}
   const firstRec=!buf;buf=b;my.disabled=false;mb.classList.add('done');rl.textContent='다시 말하기';note.textContent='번갈아 들어 봐요';skip.hidden=true;
   const h=playMy();   /* 내 소리를 먼저 한 번 → 그다음 비교 단추 · 「다음 낱말」(자동으로 넘어가지 않음 · 내가 누름) */
   if(firstRec){R.words++;const show=()=>{if(over)return;box.classList.remove('cmpOff');go.classList.remove('lock');tGo=performance.now()};if(h)h.end.then(show);else show()}}
  mb.onpointerdown=e=>{e.preventDefault();if(busy||!fresh(t0))return;if(rc){if(fresh(rc.down))stop();return}start(true)};
  const up=()=>{if(rc&&!rc.toggle&&performance.now()-rc.down>350)stop()};      /* 누르는 동안만: 0.35초 넘게 눌렀다 떼면 멈춤 · 짧게 톡 = 다시 누를 때까지 */
  window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);
  nat.onclick=()=>{if(rc||!fresh(t0))return;R.nat++;replay(i);lit(nat,sp[i].b+.1)};
  my.onclick=()=>{if(rc||!fresh(t0))return;playMy()};
  skip.onclick=()=>{if(rc||!fresh(t0))return;R.skip++;done(true)};
  go.onclick=()=>{if(go.classList.contains('lock')||rc||!fresh(tGo))return;if(!buf)R.skip++;done(true)};
  if(micNo)nomic();
  stage.wait(1e5).then(()=>{if(stage.aborted)done(false)});
  if(AUTO)(async()=>{if(!await stage.wait(.3))return;await start(false);if(!buf&&!micNo)return;if(!await stage.wait(1.6))return;done(true)})();   /* 시험: 톡 → 3초 저절로 멈춤 → 내 소리 → 넘김 */
  const ok=await fin;
  if(rc){rc=null;tok++;if(mic)mic.tape.stop()}
  window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);go.onclick=null;A.stop();stage.glow(null);
  return ok&&!stage.aborted}

 // ── ② 뜻 맞히기 ──
 const pos=[],wpos={},sc=L.sceneOf&&L.sceneOf(key);
 const chW=shuffle((sc&&sc.ks||[]).filter(k=>k!==key&&L.rec.learned(k)).flatMap(k=>L.words(k,X).map(x=>x.ko)));   /* 이 장에서 이미 배운 문장의 낱말 뜻 */
 /* 보기: 이 문장의 다른 낱말 → 이 장 낱말 → 오답2(L.wordNo) · 다시 묻기는 정답 자리를 반드시 옮김 */
 const optsOf=(w,again)=>{const no=L.wordNo(w,W.filter(x=>x!==w).map(x=>x.ko).concat(chW)),was=wpos[w.i];
  let a,p;for(let n=0;n<40;n++){a=shuffle([w.ko].concat(no));p=a.indexOf(w.ko);if(again&&p===was)continue;if(!(pos.length>=2&&pos[pos.length-1]===p&&pos[pos.length-2]===p))break}pos.push(p);wpos[w.i]=p;return {a,p}};
 async function quiz(i,again){
  const w=W[i];cur=-1;quizOn=true;dbg.ph='listen';dbg.i=i;root.dataset.ph='quiz';
  say.innerHTML='<span class="wdTag">낱말 · 글 없이</span><div class="wdWv big"></div>';say.querySelector('.wdWv').append(wave);
  hand.innerHTML='';foot.hidden=true;band('listen','듣기 · 글 없이','');
  const t1=now()+.3;play(wb[i],t1);if(!await at(t1+sp[i].b+.15))return null;
  const {a,p}=optsOf(w,again);dbg.ok=p;dbg.opts=a;dbg.ph='pick';
  hand.innerHTML='<div class="wdOpts">'+a.map((t,j)=>'<button type="button" data-j="'+j+'" style="--d:'+j*60+'ms">'+esc(t)+'</button>').join('')+'</div>';
  band('pick','무슨 뜻?','');const t0=performance.now();
  /* 3장(검수 12-19 🟡): 고르는 동안 다시 듣기 — 본무대 고르기(g_answer .anRe)와 같은 자리 · 같은 모양(말 판 오른쪽 아래 보라 스피커 48) · 소리가 나는 동안은 안 받음 */
  if(RECON){say.insertAdjacentHTML('beforeend','<button type="button" class="wdQRe" aria-label="한 번 더 듣기">'+SPK+'</button>');let reEnd=0;
   say.querySelector('.wdQRe').addEventListener('pointerdown',e=>{e.preventDefault();if(stage.aborted||now()<reEnd)return;const t=now()+.03;play(wb[i],t);res.words.replay++;reEnd=t+sp[i].b;vib(8)})}
  const got=await new Promise(r=>{hand.onpointerdown=e=>{const b=e.target.closest('[data-j]');if(b){e.preventDefault();hand.onpointerdown=null;r(+b.dataset.j)}};stage.wait(1e5).then(()=>r(-1))});
  if(stage.aborted)return null;dbg.ph='back';
  const ok=got===p,B=[...hand.querySelectorAll('[data-j]')];res.words.quiz.push({w:w.jp,ok,again:!!again,ms:Math.round(performance.now()-t0)});
  say.innerHTML='<span class="wdTag">낱말 · 글 없이</span><div class="wdMain"><div class="wdTx"><b class="wdW jp" lang="ja">'+esc(w.jp)+'</b><span class="wdR">'+esc(w.rd)+'</span><span class="wdK">'+esc(w.ko)+'</span></div></div><div class="wdWv"></div>';
  say.querySelector('.wdWv').append(wave);root.classList.add('kOn');
  let t;
  if(ok){B.forEach((b,j)=>b.classList.add(j===got?'ok':'off'));band('review','이 낱말이에요','맞아요');stage.sfx('perfect');vib(12);t=now()+.25}
  else{B.forEach((b,j)=>{if(j===got){b.classList.add('no');b.insertAdjacentHTML('beforeend','<small>내가 고른 것</small>')}else if(j!==p)b.classList.add('off')});   /* 누른 칸 = 회색 테 + 작은 표시 · 나머지 흐림 · 빨강 없음 */
   band('review','이 낱말이에요',again?'':'다시 붙잡을 낱말');if(!await stage.wait(.2))return null;B[p].classList.add('ok');t=now()+.15}
  play(wb[i],t);
  if(RECON){lock('다음 ›');if(!await at(t+sp[i].b+.1))return null;dbg.ph='next';if(!await press('다음 ›',400))return null}   /* 3장(12-19 사용자: 저절로 넘어가지 않게): 표시 + 소리 → 「다음 ›」이 밝아짐 → 내가 누름 */
  else if(!await at(t+sp[i].b+(ok?1:1.2)))return null;
  root.classList.remove('kOn');quizOn=false;return ok}

 // ── ③ 문장으로 돌아가기 ──
 async function back(){
  cur=-1;dbg.ph='back2';root.dataset.ph='back';
  const jp=s.me.jp,spots=[];let from=0;W.forEach((w,j)=>{const k=jp.indexOf(w.jp,from);if(k>=0){spots.push([k,j]);from=k+w.jp.length}});
  /* 줄은 덩어리 경계에서만 바뀜(검수 12-19 #7 · 「教えてく/ださい」 끊김): 덩어리마다 한 묶음(.wdCk) · 덩어리 글을 이으면 문장이 될 때만 */
  const part=(a,z)=>{let h='',p=a;for(const [k,j] of spots){if(k<a||k>=z)continue;h+=esc(jp.slice(p,k))+'<span class="wdIn" data-w="'+j+'"><u>'+esc(W[j].jp)+'</u><small>'+esc(W[j].ko)+'</small></span>';p=k+W[j].jp.length}return h+esc(jp.slice(p,z))};
  const cks=s.me.chunks.map(c=>c.jp);let h='';
  if(cks.join('')===jp){let a=0;for(const c of cks){h+='<span class="wdCk">'+part(a,a+c.length)+'</span>';a+=c.length}}else h=part(0,jp.length);
  say.innerHTML='<span class="wdTag me">내 대답 · 낱말 셋이 이 문장에</span><div class="wdSent jp" lang="ja">'+h+'</div><div class="wdSk">'+esc(L.ko(key,'me'))+'</div><div class="wdWv"></div>';
  say.querySelector('.wdWv').append(wave);hand.innerHTML='<div class="wdNote">소리가 지나가는 낱말이 보라로 켜져요</div>';
  lock('박에 맞춰 익히기 <small>1분</small>');band('listen','듣기 · 문장 속 낱말','');
  /* 켜지는 때: 그 낱말의 가나 위치 비율로 목소리 구간을 나눔(±150ms 는 괜찮음 · 박이 아님) · 켜진 길이 = 그 낱말 소리의 목소리 길이 */
  const kana=s.me.chunks.map(c=>c.kana||'').join('')||s.me.kana||'',all=kana.length||jp.length;let kf=0;
  const lit=W.map((w,j)=>{let q=kana?kana.indexOf(w.kana,kf):-1;if(q>=0)kf=q+w.kana.length;else{const sp0=spots.find(x=>x[1]===j);q=sp0?sp0[0]*all/jp.length:0}return {j,t:q/all,len:sp[j].b-sp[j].a}});
  const t1=now()+.4;play(sb,t1);const a=t1+ss.a,b=t1+ss.b;
  for(const x of lit.slice().sort((m,n)=>m.t-n.t)){const st=a+(b-a)*x.t;if(!await at(st))return false;const e=say.querySelector('.wdIn[data-w="'+x.j+'"]');if(e){e.classList.add('v');setTimeout(()=>e.classList.remove('v'),x.len*1000)}}
  if(!await at(b+.3))return false;
  hand.innerHTML='<div class="wdNote on">낱말 셋이 이 문장 안에 있어요</div>';
  say.querySelectorAll('.wdIn').forEach((e,n)=>setTimeout(()=>e.classList.add('fl'),n*60));
  return press('박에 맞춰 익히기 <small>1분</small>')}

 try{for(let i=0;i<W.length;i++)if(!await card(i))return}finally{micEnd()}   /* 마이크는 낱말 카드 동안만 */
 let order=W.map((w,i)=>i);for(let n=0;n<10;n++){order=shuffle(order);if(order[0]!==W.length-1)break}
 const miss=[];for(const i of order){const ok=await quiz(i,false);if(ok===null)return;if(!ok)miss.push(i)}
 for(const i of miss.slice(0,2)){if(await quiz(i,true)===null)return}
 if(!await back())return;
 dbg.ph='done';return res}});
})();
