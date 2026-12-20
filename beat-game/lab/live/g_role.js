/* 도카도카 비트 · 라이브 무대 — g_role.js   이어서 말하기 「따라 말하기 → 역할 놀이」(2권 1장 S9 시범 · role_s9/SPEC.md v1 · 12-19)
   core 의 PILOT 에서 'role' 이 켜진 장이 이 판을 씀(12-20 1권 · 2권 모든 장 기본 · ?role=0 · ?pilot=off 면 g_sing.js).
   한 판(첫날 · Q1 가): 시작 카드 → ① 따라(상대 줄 pa) → ② 따라(내 줄 me) → 역할 카드 ① → ③ 역할 놀이 · 나 = pa 쪽 · 뜻 보고(내가 먼저)
                        → 역할 카드 ② → ④ 역할 놀이 · 나 = me 쪽 · 뜻 보고 → ⑤ 같은 것 · 기억해서 → 「통했다」
   둘째 날부터(Q2 가): 맨 앞에 [카드 「지난 말 먼저」 → 지난 문장 역할 놀이 · 기억해서 1마디] 를 더함(지난 문장 = core 가 준 o.prev[0])
   한 마디에 할 일 하나: 듣기 → 「말해요」 고리(0.5초 · 안으로 좁혀 듦) → 저절로 녹음 → 녹음 멈춤 → 내가 할 말이었던 문장 + 내 소리 저절로(Q3 가) → 「다음 ›」 은 내가 누름(저절로 안 넘어감)
   녹음 화면 문법 · 규칙은 g_words.js recStep(자동 녹음 v2)과 같음(같은 class · g_words.css 를 씀): 말해요 고리 → 꽉 찬 연두 「● 녹음 중」 + 남은 시간 막대 + 연두 소리 막대
     → 내 소리 듣는 중 → (안 들림) 안 들렸어요 · 눌러서 다시 / 녹음 중 · 「말해요」 중 말 판 누름 = 녹음 버림 → 원어민 → 다시 「말해요」 / 녹음 시작 1.5초 뒤부터 마이크 누름 = 일찍 끝
   녹음 시작 · 끝(§6): 첫소리 기다림 5초(따라 · 뜻 보고) · 7초(기억해서) · 소리 뒤 1.5초 조용 → 멈춤(0.25초 못 되는 소리는 잊음) · 첫소리부터 clamp(원어민 목소리×2+1, 4, 7)초 상한
   마이크 줄기는 판에서 한 번만 엶(시작 카드를 누를 때) · 끝나면 닫음. 말 알아듣기가 켜진 사람은 asr.js 가 연 줄기를 그대로 받아 씀(한 줄기).
   내 소리는 이 페이지 메모리(AudioBuffer)에만 · 앞뒤 조용한 곳만 자르고 크기만 맞춤(속도 · 높이 그대로) · 원어민 소리도 그대로 틂.
   시계는 AudioContext 하나(stage.at · 그림은 + 출력 지연 out). 역할 이름 · 동사 = 덧자료 extra.json(1권) · extra_n4.json(2권) 의 meRole · youRole · meAct · youAct(없으면 「상대」 · 「나」 · 뜻 글로 어림).
   돌려주는 값(§13): g_sing 과 같은 칸 + role:{bars:[{n,step,line,spoke,tries,asr,ms,help,skip}],cards:[ms…],counts:{echo,mean,free,help}} · pace.nextMs
   12-19 첫 사용자 검수 v2: 따라 순서 = 내 줄 → 상대 줄(역할 놀이 첫 마디에서 내가 할 말이 따라의 마지막) · 뜻 보고 · 기억해서 내 말풍선 「🔊 들어 보기」(기억해서에서 쓰면 도움 받음)
     · 상대 말풍선 「🔊 다시」 · 내 차례엔 상대 말풍선 .38 · 건너뛰기 → 맞대 보기(정답 글 + 원어민 소리) · 맞대 보기 = 내 소리 → 원어민 내 줄(짝 듣기)
     · 알아듣기 꺼짐 판정 글 = 사실(「끝까지 말했어요」) · 「통했다」 2초 · 누르면 바로 · 덩어리가 칸보다 길면 글자 한 단계씩 줄임
   12-20 말 알아듣기 시범(S9 · o.pilot.chk): 녹음 뒤 → 알아듣기(asr.js check) → 내가 할 말이었던 문장을 덩어리마다 칠함(맞음 = 연두 · 못 맞힘 = 흐린 흰 글 + 점선 밑줄 · 빨강 없음)
     · 위에 판정 한 줄(✓ 다 알아들었어요 / n덩어리 중 m개 · 다시 해 볼까요? / 잘 안 들렸어요 · 다시 해 볼까요?) · 아래 작게 「들린 말: …」 · 못 맞힌 덩어리를 누르면 그 덩어리 원어민 소리(덩어리 소리 파일 · 없으면 문장)
     · 마이크 = 바로 다시(몇 번이든) · 「다음 ›」은 늘 열림(다 맞으면 밝게 + 작은 도장) · 못 쓸 때(꺼짐 · 받는 중 · 폰이 못 돌림)는 지금 흐름 + 한 줄(켜기 · 약 50MB) · 마디마다 몇 번 만에 다 맞았나(role.bars[].ck · role.chk) */
(function(){'use strict';
const L=window.LIVE,esc=L.esc,here=((document.currentScript&&document.currentScript.src)||'').replace(/[^/]*$/,'');
{const k=document.createElement('link');k.rel='stylesheet';k.href=here+'g_role.css?v=7';document.head.append(k)}
if(![...document.querySelectorAll('link')].some(l=>/g_words\.css/.test(l.href))){const k=document.createElement('link');k.rel='stylesheet';k.href=here+'g_words.css?v=9';document.head.append(k)}   /* 녹음 화면 꼴(.wdMicB …)은 낱말 익히기 것을 그대로 */
const asrReady=new Promise(r=>{if(L.asr)return r();const s=document.createElement('script');s.src=here+'asr.js';s.onload=()=>r();s.onerror=()=>r();document.head.append(s)});
const MIC='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8.5" y="2.5" width="7" height="12" rx="3.5" fill="currentColor"/><path d="M5 11.5a7 7 0 0 0 14 0M12 18.5v3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const SPK='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 7.5h3l4-3.5v12l-4-3.5H3z" fill="currentColor"/><path d="M13 7a4 4 0 0 1 0 6M15.2 4.6a7.4 7.4 0 0 1 0 10.8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';
const vib=ms=>{try{if(navigator.vibrate&&navigator.userActivation&&navigator.userActivation.hasBeenActive)navigator.vibrate(ms)}catch(e){}};
const jong=w=>{const c=String(w||'').slice(-1).charCodeAt(0);return c>=0xAC00&&c<=0xD7A3?(c-0xAC00)%28:0};
const iGa=w=>w+(jong(w)?'이':'가'),ro=w=>w+(jong(w)&&jong(w)!==8?'으로':'로');
const asMe=v=>v==='물어요'?'물어봐요':v,asOt=v=>v==='물어봐요'?'물어요':v;   /* 내가 할 때 「물어봐요」 · 원어민 · 상대가 할 때 「물어요」(SPEC §4-1) */
const past=v=>String(asMe(v)).replace(/봐요$/,'봤어요').replace(/해요$/,'했어요');   /* 물어요 · 물어봐요 → 물어봤어요 · 말해요 → 말했어요 · 대답해요 → 대답했어요 */
let AL=null;const aliases=()=>AL||(AL=Promise.all(['asr_alias.json','asr_alias_ask.json'].map(f=>fetch(here+f).then(r=>r.json()).catch(()=>({})))));

/* 역할 이름 · 동사(§4-1): 덧자료 칸 → 없으면 상대 = 이야기 글 who(소개 · 연습 판과 같은 이름) → 「상대」 / 나 = 「나」 · 동사는 뜻 글이 「?」로 끝나면 묻는 말 */
function rolesOf(k,X){const x=(X||{})[k]||{},s=L.sent(k),who=((L.STORY||{}).who||{})[k]||(s.role&&s.role!=='상대'?s.role:''),q=w=>/[?？]\s*$/.test(L.ko(k,w)||''),R=(name,act,named)=>({name,act,named,me:asMe(act),ot:asOt(act)});
 return {pa:R(x.youRole||who||'상대',x.youAct||(q('pa')?'물어요':'말해요'),!!(x.youRole||who)),me:R(x.meRole||'',x.meAct||(q('me')?'물어봐요':'대답해요'),!!x.meRole),key:k,s}}

L.reg('role',{async run(stage,o){
 await asrReady;const A=L.asr||null,X=await L.extra().catch(()=>({})),[al,aq]=await aliases();
 const CHK=!!(o.pilot&&o.pilot.chk)&&!!A&&!!A.check;if(CHK)await A.chkPrep();   /* 12-20 S9: 덩어리마다 맞았나 */
 if(stage.aborted)return;
 const ac=stage.audio.ctx,now=()=>ac.currentTime,out=L.lat.out||0,at=t=>stage.at(t+out),chunkTexts=L._in3.chunkTexts;
 const key=o.key,pk=(o.prev||[]).find(k=>k&&k!==key)||null;   /* 둘째 날부터: 지난 말 마디(core singPlan 의 prev) */
 const dbg=L._dbg.role={ph:'load',bar:-1,st:''};
 const tStart=now();
 // ── 소리 ──
 const span=b=>{const e=L.audio.env(b);let a=0,z=e.length-1;while(a<z&&e[a]<.1)a++;while(z>a&&e[z]<.1)z--;return {a:a*.01,b:Math.min(b.duration,(z+1)*.01)}};
 const lineData=async k=>{const R=rolesOf(k,X),s=R.s,[pb,mb]=await Promise.all([stage.audio.load(s.pa.audio),stage.audio.load(s.me.audio)]);
  const side=w=>{const p=s[w],b=w==='pa'?pb:mb;return {w,jp:p.jp,ck:chunkTexts(p),rd:p.sound||(L.kanaKo?L.kanaKo(p.kana):'')||'',ko:L.ko(k,w)||p.ko,buf:b,sp:span(b),role:R[w]}};
  return {key:k,pa:side('pa'),me:side('me')}};
 let D,P=null;try{D=await lineData(key);if(pk)P=await lineData(pk)}catch(e){if(stage.aborted)return;throw e}
 if(stage.aborted)return;
 const meName=r=>r.name?'나 · '+r.name:'나',otName=r=>r.name||'상대';   /* 내 줄 역할 이름이 없으면 「나」만 · 상대로 들릴 때는 「상대」 */

 // ── 화면 뼈대 ──
 const W=stage.win.parentNode;W.classList.add('rlOn');
 const root=document.createElement('div');root.className='rl';
 root.innerHTML='<div class="rlLad"><em class="rlPast">지난 말</em><span data-i="0">따라</span><span data-i="1">뜻 보고</span><span data-i="2">기억해서</span></div><div class="rlSay"></div><div class="rlGap"></div><div class="rlHand"></div><div class="rlCard"></div>';
 stage.win.append(root);
 const $=c=>root.querySelector(c),say=$('.rlSay'),hand=$('.rlHand'),cardEl=$('.rlCard'),lad=$('.rlLad'),wave=stage.wave.el;
 const foot=stage.foot;foot.innerHTML='<button type="button" class="btnMain wdGo rlGo lock"></button>';const go=foot.firstChild;
 const band=(k,t,sub)=>stage.state(k,t,sub||'');
 const ladder=(i,pastTag)=>{root.classList.toggle('noLad',i==null);lad.classList.toggle('past',!!pastTag);
  lad.querySelectorAll('span').forEach(e=>{const j=+e.dataset.i,n=['따라','뜻 보고','기억해서'][j];const dn=!pastTag&&i!=null&&j<i;e.className=i==null||i<0?'':j===i?'on':dn?'done':'';e.textContent=(dn?'✓ ':'')+n})};   /* 지난 말 마디: 오늘 안 한 단계에 ✓ 를 붙이지 않음 */
 const lock=t=>{go.innerHTML=t;go.classList.add('lock');go.classList.remove('soft');foot.hidden=false};
 /* 큰 단추: 열린 뒤 0.4초는 안 받음(§7-1) · 누르면 true */
 let goOpen=null;
 const press=t=>new Promise(r=>{go.innerHTML=t;go.classList.remove('lock');foot.hidden=false;const t0=performance.now();
  goOpen={t0,r};go.onclick=()=>{if(performance.now()-t0>400&&goOpen){goOpen=null;go.onclick=null;r(true)}};stage.wait(1e5).then(()=>{if(goOpen){goOpen=null;r(false)}})});

 // ── 마이크(판에서 한 번) ──
 let mic=null,micNo=!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia),asrWant=!!A&&A.pref()==='on';
 const WK='registerProcessor("sg-tape",class extends AudioWorkletProcessor{constructor(){super();this.on=false;this.end=false;this.port.onmessage=e=>{if(e.data==="end")this.end=true;else this.on=!!e.data}}process(i){const c=i[0]&&i[0][0];if(this.on&&c)this.port.postMessage(c.slice(0));return !this.end}})';
 async function Tape(st){const src=ac.createMediaStreamSource(st),MAX=8*ac.sampleRate;let parts=null,got=0,wk=null,pr=null,z=null;   /* g_sing · g_words 와 같은 테이프(같은 AudioWorklet 'sg-tape') */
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
 async function micGet(){if(mic)return true;if(micNo)return false;
  try{let st=null;
   if(asrWant){const md=navigator.mediaDevices,g0=md.getUserMedia,own=Object.prototype.hasOwnProperty.call(md,'getUserMedia');   /* asr.js 가 여는 그 줄기를 받아 씀(한 번만 엶) */
    md.getUserMedia=function(){return g0.apply(md,arguments).then(s=>{st=s;return s})};
    let ok=false;try{ok=await A.micOpen()}finally{if(own)md.getUserMedia=g0;else delete md.getUserMedia}
    if(!ok||!st){A.setPref('off');asrWant=false;st=null}else if(!A.ready)A.load(offTick)}
   if(!st)st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true}});
   if(stage.aborted){if(!asrWant)st.getTracks().forEach(t=>t.stop());return false}
   const src=ac.createMediaStreamSource(st),an=ac.createAnalyser();an.fftSize=1024;src.connect(an);
   mic={st,tape:await Tape(st),src,an,fb:new Float32Array(an.fftSize),own:!asrWant};return true}
  catch(e){micNo=true;return false}}
 const micEnd=()=>{if(!mic)return;mic.tape.close();try{mic.src.disconnect()}catch(e){}if(mic.own)mic.st.getTracks().forEach(t=>t.stop());mic=null;if(A&&asrWant)A.micClose()};
 const asrOn=()=>asrWant&&!!mic&&!!A&&A.ready;
 const level=()=>{const a=mic.fb;mic.an.getFloatTimeDomainData(a);let e=0;for(let k=0;k<a.length;k++)e+=a[k]*a[k];return Math.sqrt(e/a.length)};

 // ── 말 판 그림 ──
 const ckH=(x,hits)=>x.ck.map((c,i)=>'<span class="ck'+(hits?hits[i]?' cH':' cM':'')+'" data-i="'+i+'">'+esc(c)+'</span>').join('');   /* hits = 덩어리마다 맞았나(12-20 · 맞대 보기에서만) */
 /* 12-20 말 알아듣기: 위 판정 한 줄 · 아래 들린 말 · 못 쓸 때 한 줄(켜기) */
 const ckTop=cv=>A.topHtml(cv.ck,cv);   /* 12-20 검수: n번 만에 · 소리는 들렸어요 · 괜찮아요 · 흐린 말 안내 · 도장(asr.js topHtml) */
 const ckHd=c=>'<div class="ckHd">'+(c.heard?'들린 말: <span class="jp" lang="ja">'+esc(c.heard)+'</span>':'들린 말이 없어요')+'</div>';
 const ckOff=()=>{const s=A.offState(asrWant);return '<div class="ckOff'+(s.ready?' rdy':'')+'"><span>'+esc(s.t)+'</span>'+(s.btn?'<button type="button" class="ckOn">'+esc(s.btn)+'</button>':'')+'</div>'};
 /* cv = 이 마디의 맞대 보기 상태: {ck} 알아들음 · {off:true} 못 씀 · null 보통 */
 const cvTop=cv=>cv&&cv.ck?ckTop(cv):cv&&cv.prev?A.prevHtml(cv.prev):'',cvBot=cv=>cv&&cv.ck?ckHd(cv.ck):cv&&cv.off?ckOff():'',cvHits=cv=>cv&&cv.ck?cv.ck.hits:null;
 const slotH=x=>'<div class="rlSlot">'+x.ck.map(c=>'<i style="width:'+Math.max(18,[...c].length*12)+'px"></i>').join('')+'</div>';
 const wv='<div class="rlWv"></div>';
 /* 12-20 앞 곡에 기대는 문장(덧자료 prev · 07-13 → 07-12 · 08-02 → 08-01): 역할 놀이 카드 · 마디 첫 말풍선 위에 앞 곡의 내 줄을 회색 작은 말풍선 「앞에서 한 말」(녹음 대상 아님 · 따라 마디엔 없음) */
 const pvH=k=>{const p=L.prevOf&&L.prevOf(k),s=p&&L.sent(p);return s?'<div class="rlPv"><div class="who">앞에서 한 말</div><div class="j jp" lang="ja">'+esc(s.me.jp)+'</div><div class="k">'+esc(L.ko(p,'me')||s.me.ko)+'</div></div>':''};
 let PV='';
 /* 따라: 문장 하나 */
 function one(x,tag,pa,cv){say.className='rlSay one';say.innerHTML='<div class="rlOne"><div class="rlTag '+(pa?'v':'m')+'">'+SPK+'<span>원어민 · '+esc(tag)+'</span></div>'+cvTop(cv)+'<div class="rlJ jp" lang="ja">'+ckH(x,cvHits(cv))+'</div><div class="rlR">'+esc(x.rd)+'</div><div class="rlK">'+esc(x.ko)+'</div>'+cvBot(cv)+wv+'</div>';
  say.querySelector('.rlWv').append(wave);fit()}
 /* 말풍선 하나: side 'pa'(왼쪽 · 보라) | 'me'(오른쪽 · 연두) · st 'act' | 'idle' | '' · body = 안쪽 글 */
 const bub=(side,st,who,body,extra,btn)=>'<div class="rlB '+side+(st?' '+st:'')+(extra||'')+'"><div class="who"><span class="wn">'+who+'</span>'+(btn||'')+'</div>'+body+'</div>';   /* btn = 꼬리표 줄 오른쪽 「🔊 들어 보기」 · 「🔊 다시」(높이를 안 늘림) */
 const bodyText=(x,big,hits)=>'<div class="j jp'+(big?' big':'')+'" lang="ja">'+ckH(x,hits)+'</div>'+(big?'<div class="r">'+esc(x.rd)+'</div>':'')+'<div class="k">'+esc(x.ko)+'</div>';
 function duo(top,bottom){say.className='rlSay duo';say.innerHTML=PV+top+bottom;const h=say.querySelector('.rlWv');if(h)h.append(wave);fit()}
 /* 넘치면 차례로(곁다리부터): 1 읽기 숨김 → 2 말풍선 글 한 단 작게 → 3 따라 일본어 30 → 4 따라 28 · 말풍선 더 작게 */
 const fit=()=>{let f=0;say.dataset.fit=0;say.classList.remove('pvS','pvN');fitCk(say);while(f<5&&say.scrollHeight>say.clientHeight+1){say.dataset.fit=++f;fitCk(say)}
  if(say.scrollHeight>say.clientHeight+1&&say.querySelector('.rlPv')){say.classList.add('pvS');if(say.scrollHeight>say.clientHeight+1)say.classList.add('pvN')}
  say.classList.remove('ckS','ckN','ckX');if(say.scrollHeight>say.clientHeight+1&&say.querySelector('.ckV,.ckOff')){say.classList.add('ckS');if(say.scrollHeight>say.clientHeight+1)say.classList.add('ckN');if(say.scrollHeight>say.clientHeight+1)say.classList.add('ckX')}};   /* ckX = 판정 글 한 단 더 작게(긴 「소리는 들렸어요 …」가 말풍선 안에서 두 줄 · 375×667) */   /* 12-20 말 알아듣기 줄이 끼어 넘치면(375×667 덩어리 셋): 판정 · 들린 말 작게 → 상대 말풍선 뜻 숨김 */   /* 그래도 넘치면 「앞에서 한 말」을 한 줄로(이름표 · 뜻 숨김) → 그래도면 뺌(375×667 08-02 맞대 보기) */
 /* 덩어리가 칸보다 길어 덩어리 안에서 줄이 바뀌면(「飲まなければいけませ / んか」) 그 글줄 글자를 2px 씩 줄임(먼저 · 최대 5번) */
 function fitCk(el){for(const j of el.querySelectorAll('.rlJ,.j')){j.style.fontSize='';let fs=parseFloat(getComputedStyle(j).fontSize),k=0;
  const wr=()=>[...j.querySelectorAll('.ck')].some(c=>c.offsetHeight>fs*1.7||c.offsetWidth>j.clientWidth-4);   /* 12-20 검수 🟢: 폭에 꼭 맞는 덩어리(「受付はどちらでしょうか」 326/327)는 카드가 뜰 때 2px 줄어 두 줄이 됨 → 4px 여유 */while(k<5&&wr()){fs-=2;j.style.fontSize=fs+'px';k++}}}

 // ── 손 자리(녹음기 · g_words recStep 꼴) ──
 hand.innerHTML='<div class="wdRec cmpOff"><button type="button" class="wdMicB wait" aria-label="마이크"><i class="wdCueR"></i>'+MIC+'</button><div class="wdRl"></div><i class="wdLeft"></i>'
  +'<div class="wdSlot"><div class="wdPair"><button type="button" class="wdNat">원어민 ▶</button><button type="button" class="wdMy">내 소리 ▶</button></div><canvas class="wdMwv" aria-hidden="true"></canvas></div>'
  +'<div class="wdNote"><span></span><button type="button" class="wdSkip" hidden>건너뛰기</button></div></div>';
 const box=hand.firstChild,mb=box.querySelector('.wdMicB'),rl=box.querySelector('.wdRl'),left=box.querySelector('.wdLeft'),cv=box.querySelector('.wdMwv'),
  natB=box.querySelector('.wdNat'),myB=box.querySelector('.wdMy'),note=box.querySelector('.wdNote span'),skipB=box.querySelector('.wdSkip');
 const look=c=>{mb.classList.remove('wait','pre','cue','on','done','play','off','redo');if(c)mb.classList.add(c);mb.style.removeProperty('--lv')};
 const handOff=()=>{note.textContent='';skipB.hidden=true;skipB.classList.remove('big')};   /* 안 들림의 글 · 건너뛰기를 치움 */
 const handIdle=()=>{look('wait');rl.textContent='';note.textContent='';skipB.hidden=true;skipB.classList.remove('big');box.className='wdRec cmpOff';myB.hidden=false};
 /* 소리 막대 · 내 소리 물결(g_words 와 같은 그림) */
 const lvBars=[];
 const cvPrep=()=>{const dpr=window.devicePixelRatio||1,w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return null;
  if(cv.width!==Math.round(w*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);g.fillStyle=getComputedStyle(cv).color;return {g,w,h,n:Math.floor(w/5)}};
 const drawLv=()=>{const c=cvPrep();if(!c)return;for(let k=0;k<c.n;k++){const v=lvBars[lvBars.length-c.n+k]||0,bh=Math.max(2,v*c.h);c.g.fillRect(k*5+1,(c.h-bh)/2,3,bh)}};
 const myWave=(h,buf)=>{const d=buf.getChannelData(0);let env=null;
  const fr=()=>{if(st!=='play')return;const c=cvPrep();if(!c){requestAnimationFrame(fr);return}
   if(!env||env.length!==c.n){env=[];const sg=Math.floor(d.length/c.n)||1;let mx=1e-4;for(let k=0;k<c.n;k++){let e=0;for(let j=k*sg;j<Math.min(d.length,(k+1)*sg);j++)e+=d[j]*d[j];env.push(Math.sqrt(e/sg));mx=Math.max(mx,env[k])}env=env.map(v=>v/mx)}
   const p=(now()-h.when)/buf.duration;
   for(let k=0;k<c.n;k++){const bh=Math.max(2,Math.sqrt(env[k])*c.h);c.g.globalAlpha=k/c.n<=p?1:.3;c.g.fillRect(k*5+1,(c.h-bh)/2,3,bh)}c.g.globalAlpha=1;requestAnimationFrame(fr)};fr()};
 const leftBar=sec=>{left.style.animationDuration=sec+'s';left.classList.remove('run');void left.offsetWidth;left.classList.add('run')};

 /* 상태: idle · cue · rec · nat(녹음 버리고 원어민) · play(내 소리) · quiet(안 들림) · done(번갈아 듣기) · listen(원어민) */
 let st='idle',tok=0,heard=0,BAR=null;   /* BAR = 지금 마디(말 판 누름 · 원어민 ▶ 이 무엇을 틀지) */
 const ph=v=>{st=v;dbg.st=v;root.dataset.st=v};
 const playNat=(x,when)=>{const h=stage.audio.playBuf(x.buf,{when:when||now()+.05,glow:false});heard++;return h};
 /* 원어민 소리 한 번(그림 = 보라 테 · 물결): 끝(목소리 끝) 시각까지 기다림 */
 async function listenLine(x,T){ph('listen');eLook();stage.glow(null);playNat(x,T);const w=p=>EP?Promise.race([p,EP.p.then(()=>true)]):p;   /* 12-20 검수 🟡1: 판정이 뜬 뒤엔 마이크 · 다음 누름(EP)이 끊음 */
  if(!await w(at(T+x.sp.a)))return false;if(EP&&EP.v)return true;stage.glow('native');root.classList.add('snd');
  if(!await w(at(T+x.sp.b)))return false;stage.glow(null);root.classList.remove('snd');return true}
 /* 12-20 검수 🟡1: 판정이 뜨는 순간 「다음 ›」을 열고(못 맞혀도) · 마이크 누름 = 소리를 끊고 바로 다시 녹음. EP = {v:'redo'|'next'|null, p, r} */
 let EP=null;
 function early(nl,soft){const e={v:null};e.p=new Promise(r=>e.r=v=>{if(!e.v){e.v=v;r(v)}});
  go.innerHTML=nl;go.classList.remove('lock');go.classList.toggle('soft',soft);foot.hidden=false;const t0=performance.now();goOpen=null;
  go.onclick=()=>{if(performance.now()-t0>400)e.r('next')};BAR.nextAt=performance.now();return e}
 const eLook=()=>{if(EP&&!EP.v&&mic){look('done');rl.textContent='다시 말하기'}};
 const joy=()=>{stage.sfx('perfect');stage.sfx('stamp',now()+.2);vib(20)};   /* 12-20 검수 🟡7: 다 맞음 = 맞힘 소리 + 짧은 진동 + 도장 찍힘(크기 · 기울기만) */

 /* 한 번 말하기: 「말해요」 고리(sec) → 녹음 → 멈춤. 돌려줌 {buf,cut,heardT} | {buf:null} | null(판 끝) */
 let micPress=null,panelPress=null;
 async function speakOnce(q,sec){
  for(;;){
   const my0=++tok;ph('cue');look('cue');mb.style.setProperty('--cd',sec+'s');box.className='wdRec cmpOff';rl.textContent='말해요';note.textContent='';skipB.hidden=true;
   band('speak',q.speakBand,q.speakSub);stage.sfx('tick');vib(15);stage.glow(null);
   const intr=await new Promise(r=>{panelPress=k=>r({nat:k});stage.wait(sec).then(ok=>r(ok?'go':'abort'))});panelPress=null;
   if(intr==='abort'||stage.aborted)return null;
   if(intr.nat){if(!await natAgain(q,intr.nat))return null;sec=.5;continue}
   // 녹음
   ph('rec');look('on');mb.setAttribute('aria-label','멈추기');rl.innerHTML='<i class="wdRecDot"></i>녹음 중';box.className='wdRec cmpOff recing';
   stage.glow('me');leftBar(q.wait);mic.tape.start();const cap=asrOn()?A.listen({rec:true,clock:now,want:q.want}):null;
   lvBars.length=0;drawLv();
   let moved=false;const r=await new Promise(res=>{let heardT=-1,first=-1,lastV=0,lastPush=0,peak=0;const tS=now(),pt0=performance.now(),VTH=.018;
    micPress=()=>{if(performance.now()-pt0>1500)res({stop:true})};panelPress=k=>res({nat:k});
    const loop=()=>{if(tok!==my0)return;if(stage.aborted)return res(null);const v=level(),t=now(),pt=performance.now();peak=Math.max(peak,v);
     if(!stage.paused&&pt-lastPush>=50){lvBars.push(peak<.006?0:Math.min(1,Math.sqrt(peak/.2)));if(lvBars[lvBars.length-1]>0)moved=true;if(lvBars.length>200)lvBars.splice(0,100);mb.style.setProperty('--lv',lvBars[lvBars.length-1].toFixed(2));peak=0;lastPush=pt;drawLv()}
     if(v>VTH){if(heardT<0)heardT=t;if(first<0){first=t;leftBar(q.max)}lastV=t}
     if(heardT>=0&&t-lastV>=1.5){if(lastV-heardT>=.25)return res({stop:true});heardT=-1}
     if(first<0&&t-tS>=q.wait)return res({stop:true,none:true});
     if(first>=0&&t-first>=q.max)return res({stop:true,cut:t-lastV<.35});
     requestAnimationFrame(loop)};requestAnimationFrame(loop)});
   micPress=panelPress=null;tok++;left.classList.remove('run');box.classList.remove('recing');mb.setAttribute('aria-label','다시 말하기');
   if(r===null){mic.tape.stop();if(cap)cap.stop();return null}
   if(r.nat){mic.tape.stop();if(cap)cap.stop();if(!await natAgain(q,r.nat))return null;sec=.5;continue}
   const tb=mic.tape.stop(),buf=r.none?null:tb;stage.glow(null);   /* 첫소리가 없었으면(문턱 아래 잡음만) 안 들림 */
   let asr=null,ck=null;if(cap){if(buf){const tx=await cap.final(1200);if(stage.aborted){cap.stop();return null}
     const oth=q.asrO&&A.judge(tx,q.asrO).kind==='ok';
     if(q.ckI){ck=A.check(tx,q.ckI);asr=ck.all?'ok':oth?'other':null}   /* 12-20 S9: 덩어리가 다 맞아야 「알아들음」 */
     else asr=A.judge(tx,q.asrT).kind==='ok'?'ok':oth?'other':null}cap.stop()}
   return {buf,cut:!!r.cut,asr,moved,ck}}}
 /* 「🔊 들어 보기」(내 말풍선 · kind 'me') · 「🔊 다시」(상대 말풍선 · 'ot') · 말풍선 누름: 녹음을 버리고 → 그 원어민 소리 → 끝 +0.2초에 다시 「말해요」 */
 async function natAgain(q,kind){ph('nat');look('wait');rl.textContent='';box.className='wdRec cmpOff';handOff();
  const ot=kind==='ot',x=ot?q.other:q.mine;q.hear(kind);band('listen',ot?q.otBand:'들어요',ot||q.step==='echo'?'':'내가 할 말 · 원어민');
  const T=now()+.1,ok=await listenLine(x,T)&&!!await at(T+x.sp.b+.2);q.heard();return ok}
 /* 누를 곳: 단추 → 그 단추 · 말풍선 → 그 말풍선 줄 · 따라 화면 → 그 문장. 내 차례 = 위 natAgain · 맞대 보기(done) = 그 소리만 */
 say.addEventListener('pointerdown',e=>{if(!BAR)return;
  if(e.target.closest('.ckOn')){e.preventDefault();asrTurnOn();return}
  const mk=e.target.closest('.ck.cM');if(mk&&st==='done'){e.preventDefault();playCk(mk);return}   /* 12-20: 못 맞힌 덩어리 = 그 덩어리만 원어민 소리 */
  const b=e.target.closest('.rlHear'),bb=e.target.closest('.rlB');
  const kind=b?b.dataset.h:bb?(bb.classList.contains('pa')?'ot':'me'):say.classList.contains('one')?'me':null;
  if(!kind||kind==='ot'&&!BAR.otOk())return;if(b)e.preventDefault();
  if(panelPress){panelPress(kind);return}
  if(st==='done'){stage.audio.stop();const h=playNat(kind==='ot'?BAR.other:BAR.mine);if(kind==='ot')BAR.otN++;else BAR.q.natN++;if(b){b.classList.add('snd');h.end.then(()=>b.classList.remove('snd'))}}});
 /* 12-20 못 맞힌 덩어리 소리: 그 덩어리 원어민 소리 파일(속도 그대로) · 못 받으면 문장 전체 */
 const ckBuf={};
 function playCk(el){const i=+el.dataset.i,p=L.sent(BAR.key)[BAR.line],c=p&&p.chunks[i],id=c&&c.audio;stage.audio.stop();
  const go=b=>{if(st!=='done')return;const h=stage.audio.playBuf(b,{when:now()+.03,glow:false});heard++;el.classList.add('snd');h.end.then(()=>el.classList.remove('snd'))};
  (id?(ckBuf[id]||(ckBuf[id]=stage.audio.load(id))):Promise.reject()).then(go,()=>go(BAR.mine.buf))}
 /* 12-20 못 쓸 때 한 줄의 「켜기」: 알아듣기를 켜고 모델을 받음(진행은 그 줄에) · 마이크는 알아듣기용으로 한 번 더 엶(판 끝에 닫음) */
 let onBusy=false;
 async function asrTurnOn(){if(!A||onBusy||!mic)return;onBusy=true;A.setPref('on');let ok=true;
  if(!asrWant){ok=await A.micOpen();if(ok)asrWant=true}
  if(!ok){A.setPref('off');onBusy=false;const e=say.querySelector('.ckOff span');if(e)e.textContent='마이크를 쓸 수 없어요';return}
  offTick();A.load(offTick).then(()=>{onBusy=false;offTick()})}
 function offTick(){const e=say.querySelector('.ckOff');if(!e||!A)return;
  const s=A.offState(asrWant);e.classList.toggle('rdy',!!s.ready);e.innerHTML='<span>'+esc(s.t)+'</span>'+(s.btn&&!onBusy?'<button type="button" class="ckOn">'+esc(s.btn)+'</button>':'')}
 /* 짝 듣기 · 건너뛴 뒤: 원어민 내 줄 한 번 */
 async function natLine(x){ph('listen');look('wait');box.className='wdRec cmpOff';handOff();rl.innerHTML=SPK+'원어민 소리';band('listen','원어민 소리','내가 할 말');eLook();return await listenLine(x,now()+.3)}
 mb.addEventListener('pointerdown',e=>{e.preventDefault();if(EP&&!EP.v&&mic&&(st==='play'||st==='listen')){EP.r('redo');return}if(st==='rec'&&micPress)micPress();else if((st==='done'||st==='quiet')&&micPress)micPress()});

 /* 내 소리 저절로(녹음 멈춤 +0.3초) */
 let myPlaying=null;
 async function playMine(buf,bandSub){ph('play');look('play');box.className='wdRec cmpOff myPlay';rl.innerHTML=SPK+'내 소리 듣는 중';note.textContent='';band('review','내 소리 듣는 중',bandSub||'');
  eLook();const w=p=>EP?Promise.race([p,EP.p]):p;
  if(!await w(stage.wait(.3)))return false;if(EP&&EP.v)return true;const h=stage.audio.playBuf(buf,{when:now()+.03,wave:false,glow:false});myPlaying=h;myWave(h,buf);
  await w(Promise.race([h.end,stage.wait(1e5)]));myPlaying=null;return !stage.aborted}
 /* 안 들림: 테두리만 마이크(녹음 중 꽉 찬 것과 다름) + 「눌러서 다시」 · 띠는 역할 · 할 일 그대로 · 두 번째부터 「건너뛰기」 단추(→ 맞대 보기) · 들어 보기 · 다시도 받음 */
 /* 12-20 검수 🟡6: 뜻 보고 · 기억해서의 첫 조용함 = 「생각이 안 나면 🔊 들어 보기」 + 들어 보기 단추 한 번 밝게(물결 없음) · 마이크 탓 글은 소리 막대가 전혀 안 움직였을 때만 */
 function quietWait(q,n,moved){ph('quiet');look('redo');box.className='wdRec cmpOff quiet';rl.textContent='안 들렸어요 · 눌러서 다시';band('speak',q.speakBand,q.speakSub);
  const hint=q.step!=='echo'&&n===1;if(hint){note.innerHTML='생각이 안 나면 '+SPK+' 들어 보기';const hb=say.querySelector('.rlHear.me');if(hb){hb.classList.remove('flash');void hb.offsetWidth;hb.classList.add('flash')}}else note.textContent=moved?'':'마이크 가까이에서 말해요';
  skipB.hidden=n<2;skipB.classList.add('big');
  return new Promise(r=>{const t0=performance.now();let d=false;const end=v=>{if(d)return;d=true;micPress=panelPress=null;skipB.onclick=null;r(v)};
   micPress=()=>{if(performance.now()-t0>300)end('redo')};panelPress=k=>end({nat:k});skipB.onclick=()=>end('skip');stage.wait(1e5).then(()=>end(null))})}
 /* 끝: 다시 말하기 · 원어민 ▶ / 내 소리 ▶ · 「다음 ›」(열림) → 'next' | 'redo' */
 function doneWait(q,buf,nextLabel,cutNote,soft){ph('done');box.className='wdRec';stage.glow(null);go.classList.toggle('soft',!!soft);   /* soft = 알아듣기가 덩어리를 다 못 맞힘(「다음 ›」은 그래도 열림) */
  if(mic){look('done');rl.textContent='다시 말하기';myB.hidden=!buf}else{look('off');rl.textContent='마이크를 쓸 수 없어요';myB.hidden=true}
  note.textContent=!mic?'듣기만 해도 돼요':cutNote?'끝이 잘렸을 수 있어요 · 괜찮으면 다음':'';skipB.hidden=true;skipB.classList.remove('big');
  if(!mic)band('review','다시 들어 봐요','');else if(buf)band('review','내 소리','번갈아 들어 봐요');else band('review','들어 봤어요','다시 말해 봐도 돼요');
  const lit=(b,h)=>{b.classList.add('snd');h.end.then(()=>b.classList.remove('snd'))};
  natB.onclick=()=>{if(st!=='done')return;stage.audio.stop();const h=playNat(q.nat);lit(natB,h);q.natN++};
  myB.onclick=()=>{if(st!=='done'||!buf)return;stage.audio.stop();const h=stage.audio.playBuf(buf,{when:now()+.03,wave:false,glow:false});lit(myB,h);q.myN++};
  const t0=performance.now();
  return new Promise(r=>{micPress=mic?()=>{if(performance.now()-t0>300){micPress=null;goOpen=null;go.onclick=null;stage.audio.stop();lock(nextLabel);r('redo')}}:null;
   press(nextLabel).then(ok=>{micPress=null;natB.onclick=myB.onclick=null;r(ok?'next':null)});
   BAR.nextAt=performance.now()})}

 // ── 한 마디 ─────────────────────────────────────────────────
 /* step: 'echo'(따라) | 'mean'(뜻 보고) | 'free'(기억해서) · line: 내가 말할 줄 'pa' | 'me' · x = 문장 자료(D 또는 지난 말 P) */
 const rows=[],nextMs=[],cardMs=[],myRecs=[],askRecs=[];
 const asrInfo=(x,w)=>{const s=L.sent(x.key),p=s[w],A2=w==='pa'?aq:al;return {key:x.key,jp:p.jp,chunks:p.chunks.map((c,j)=>({t:c.jp,r:(w==='me'?((X[x.key]||{}).cr||[])[j]:'')||c.kana||''})),alias:(A2[x.key]||{}).alias||[]}};
 const asrQ=(x,w)=>{const it=L.item(x.key)||{},o2=w==='pa'?'me':'pa';return [{target:asrInfo(x,w),near:((it.near||{})[w==='pa'?'c':'m'])||[],others:[asrInfo(x,'pa'),asrInfo(x,'me')]},{target:asrInfo(x,o2),near:[],others:[asrInfo(x,'pa'),asrInfo(x,'me')]}]};
 async function bar(n,x,step,line,opt){opt=opt||{};
  const mine=x[line],other=x[line==='pa'?'me':'pa'],echo=step==='echo',free=step==='free',first=line==='pa'&&!echo;   /* first = 내가 먼저 말하는 역할 놀이(나 = pa 쪽) */
  const role=mine.role,rName=meName(role),oName=otName(other.role);
  const ln=mine.sp.b-mine.sp.a,[aT,aO]=asrQ(x,line);
  const row={n,step,line,key:x.key,spoke:false,tries:0,asr:null,ms:0,quiet:0,cut:false,help:false,skip:false};const t0=performance.now();
  const ckI=CHK?A.chkInfo(x.key,line):null;if(ckI)row.ck={of:ckI.chunks.length,n:[],okAt:null};let cv=null,prevCk=null;   /* 12-20: 녹음마다 맞은 덩어리 수 · 처음 다 맞은 녹음 번호 */
  /* 말 판: base 'pre'(상대가 말함) | 'turn'(내 차례 · 상대 .38) | 'answer'(맞대 보기) · otOn = 상대 소리가 나는 중 */
  let base='pre',otOn=false,replied=false,ans=null;
  const HEAR_ME='<button type="button" class="rlHear me" data-h="me">'+SPK+'들어 보기</button>',HEAR_OT='<button type="button" class="rlHear pa" data-h="ot">'+SPK+'다시</button>';
  const meIdle=()=>bub('me','idle',esc(rName),'<div class="q">· · ·</div>'),otIdle=()=>bub('pa','idle',esc(oName),'<div class="k">기다려요</div>');
  const otB=(mode,sound,btn,hide)=>bub('pa',mode,(mode==='act'?SPK:'')+esc(oName)+(first?' · 원어민':''),sound?wv+'<div class="k s">소리만 들어요</div>':hide?'<div class="k">'+esc(other.ko)+'</div>':bodyText(other,false),sound?' wide':'',btn?HEAR_OT:'');   /* hide = 내 차례(떠올리기 · 말해요 · 녹음 중): 상대 일본어 숨김 · 이름 · 뜻 · 「다시」만(12-20 검수 🟡3) · 맞대 보기에서 다시 보임 */
  const meCue=()=>bub('me','act',esc(rName),(prevCk?A.prevHtml(prevCk):'')+(free?'<div class="q">· · ·</div><div class="k s">글 없이, 기억해서</div>':slotH(mine)+'<div class="k big">'+esc(mine.ko)+'</div>'),'',HEAR_ME);   /* 12-20 검수 🟡3 · 7: 다시 말할 땐 다시 가림 + 작게 「지난번 1/3」 */
  const meAns=()=>bub('me','act',esc(rName)+' · 내가 할 말이었어요'+(ans&&!cv?ans.chip:''),cvTop(cv)+bodyText(mine,true,cvHits(cv))+cvBot(cv)+(ans?ans.oops:''));
  const pair=(a,b)=>first?duo(a,b):duo(b,a);   /* 말풍선 순서 = 대화 순서(pa 가 위) · a = 내 말풍선 */
  const draw=()=>{if(echo)return;
   if(base==='pre')pair(meIdle(),otB('act',free,false));
   else if(base==='turn')pair(meCue(),first?otIdle():otB(otOn?'act':'dim',free,!otOn,true));
   else pair(meAns(),first&&!replied&&!otOn?otIdle():otB(otOn?'act':'',false,!otOn))};
  const q={step,speakBand:echo?'따라 말해요':rName+' → '+role.me,speakSub:echo?'방금 들은 이 문장':'',wait:free?7:5,max:Math.max(4,Math.min(7,ln*2+1)),
   mine,other,nat:mine,natN:0,myN:0,asrT:aT,asrO:echo?null:aO,otBand:iGa(oName)+' '+other.role.ot,ckI,want:{jp:mine.jp,chunks:mine.ck,other:other.jp},
   hear(kind){if(kind==='me'&&free&&base==='turn')row.help=true;if(kind==='ot'){otOn=true;draw()}},heard(){if(otOn){otOn=false;draw()}}};
  BAR={n,step,line,key:x.key,nextAt:0,mine,other,q,otN:0,otOk:()=>!echo&&!(first&&!replied)};ph('look');dbg.bar=n;dbg.step=step;dbg.line=line;dbg.key=x.key;root.dataset.bar=n;root.dataset.step=step;root.dataset.line=line;
  ladder(echo?0:step==='mean'?1:2,!!opt.past);PV=echo?'':pvH(x.key);handIdle();natB.textContent=echo?'원어민 ▶':'내가 할 말 ▶';lock('다음 ›');
  const nm=role.named?'('+role.name+')':'',echoTag=line==='me'?'내가 할 말'+nm:otName(role)+'의 말';   /* 12-20 검수 🟢: 따라 2/2 = 「원어민 · 다나카의 말」(역할은 카드에서 처음 알림) */
  /* 기다림(상대 말 뒤 · 내가 먼저 마디 앞): 이 사이 들어 보기 · 다시를 누르면 그 소리 */
  const waitOr=sec=>new Promise(r=>{panelPress=k=>r(k);stage.wait(Math.max(0,sec)).then(ok=>r(ok?'go':null))}).then(v=>{panelPress=null;return v});
  let T=now()+(opt.lead==null?.6:opt.lead),pre='go';
  // ① 듣기(따라 · 상대가 먼저)
  if(echo){one(mine,echoTag,line==='pa');band('listen','들어요',opt.sub||'');if(!await listenLine(mine,T))return null;root.classList.add('dimWv');if(!await at(T+mine.sp.b+.5))return null}
  else if(!first){draw();band('listen',q.otBand,'');if(!await listenLine(other,T))return null;
   root.classList.add('dimWv');base='turn';draw();band('speak',q.speakBand,'');ph('look');pre=await waitOr(T+out+other.sp.b+(free?.6:1.2)-now())}
  else{base='turn';draw();band('speak',q.speakBand,'');pre=await waitOr(1.5)}
  if(!pre)return null;
  if(pre!=='go'&&!await natAgain(q,pre))return null;
  // ② ~ ⑥ 말하기(다시 말하기 · 안 들림이면 되풀이) → 맞대 보기
  let res=null,sec=.5,quietN=0;
  for(;;){let r=null;
   if(mic){r=await speakOnce(q,sec);if(!r)return null;row.tries++;
    if(!r.buf){quietN++;row.quiet++;const v=await quietWait(q,quietN,r.moved);if(!v)return null;
     if(v.nat){if(!await natAgain(q,v.nat))return null;sec=.5;continue}
     if(v==='redo'){sec=.4;continue}
     row.skip=true;r=null}   /* 건너뛰기 → 맞대 보기(정답 글 · 원어민 소리) */
    else{quietN=0;res=r;row.spoke=true;row.cut=r.cut;row.recs=(row.recs||0)+1;if(r.asr)row.asr=row.asr==='ok'?'ok':r.asr;if(row.recs===1&&r.asr==='ok')row.asrFirst=true;
     if(r.ck&&row.ck){row.ck.n.push(r.ck.n);if(r.ck.all&&row.ck.okAt==null)row.ck.okAt=row.ck.n.length}}}
   cv=!ckI||!r||!r.buf?null:r.ck?{ck:r.ck,k:row.ck.n.length,fails:row.ck.n.filter(v=>v<row.ck.of).length,sound:r.moved,tip:!r.ck.all&&A.once('ckTip'),stamp:r.ck.all}:{off:true};   /* 12-20: 알아들었으면 칠함 · 못 쓰면 한 줄 · k = 몇 번째 녹음 · fails = 다 못 맞힌 녹음 수 */
   // ④ 맞대 보기: 내가 할 말이었던 문장(+0.15초) → 내 소리 저절로(+0.3초) → 원어민 내 줄(짝 듣기) → (내가 먼저 마디 첫 번) 원어민이 대답
   if(!await stage.wait(.15))return null;
   ans=r&&!echo?{chip:r.asr==='ok'?'<span class="rlOk">✓ 알아들었어요</span>':'',oops:r.asr==='other'?'<div class="rlOops">↺ 방금 건 '+esc(oName)+' 말 같아요<br>'+esc(role.name?ro(role.name)+' '+role.me:role.me)+'</div>':''}:null;
   base='answer';otOn=false;draw();if(echo&&cv)one(mine,echoTag,line==='pa',cv);const buf=r&&r.buf;
   const miss=!!(cv&&cv.ck&&!cv.ck.all),nl=miss&&opt.next==='다 했어요 ›'?'다음 ›':opt.next,soft=miss&&cv.fails<3;   /* 12-20 검수 🟡6: 못 맞혔으면 「다 했어요」 대신 「다음 ›」 · 세 번째 실패부터 밝게 */
   if(cv&&cv.stamp){joy();cv.stamp=false}if(cv&&cv.tip){const m=say.querySelector('.ck.cM');if(m)m.classList.add('tipFl');cv.tip=false}   /* 🟡2: 흐린 덩어리 하나 밝기만 한 번 */
   EP=cv&&cv.ck?early(nl,soft):null;
   if(buf&&!await playMine(buf,echo?'':'이 문장을 말했나요?'))return null;
   if(!(EP&&EP.v)&&(echo?mic&&!buf:true)&&!await natLine(mine))return null;
   if(!(EP&&EP.v)&&first&&!replied){replied=true;otOn=true;draw();look('wait');box.className='wdRec cmpOff';rl.textContent='';handOff();band('listen',q.otBand,'');eLook();
    if(!await listenLine(other,now()+.4))return null;otOn=false;draw()}
   let v;
   if(EP&&EP.v){v=EP.v;EP=null;go.onclick=null;stage.audio.stop();stage.glow(null);root.classList.remove('snd');if(otOn){otOn=false;draw()}box.className='wdRec';if(v==='redo')lock(nl)}
   else{EP=null;v=await doneWait(q,buf,nl,r&&r.cut,soft)}
   if(!v)return null;if(v==='next')break;sec=.4;
   if(cv){const pc=cv.ck||null;cv=null;prevCk=pc;if(echo)one(mine,echoTag,line==='pa',pc?{prev:pc}:null);else{base='turn';draw()}}}   /* 12-20: 다시 말할 땐 지난 판정을 걷고 · 뜻 보고 · 기억해서는 내 문장을 다시 가림(🟡3) · 작게 「지난번 n/m」(🟡7) */
  row.ms=Math.round(performance.now()-t0);nextMs.push(BAR.nextAt?Math.round(performance.now()-BAR.nextAt):null);row.nat=q.natN;row.my=q.myN;row.ot=BAR.otN;
  root.classList.remove('dimWv');stage.audio.stop();
  if(res)(line==='pa'?askRecs:myRecs).push({key:x.key,bar:n,hint:echo?'text':step==='mean'?'mean':row.help?'heard':null,ok:true,buf:res.buf,step});
  rows.push(row);return row}

 // ── 카드(창 안을 덮음 · 「시작 ›」 0.4초 잠금) ──
 const chipV=(side,v)=>'<span class="rlVerb '+side+'">'+esc(v)+'</span>';
 /* 12-20 모든 장: 카드 제목 · 설명 글이 두 줄이 되면(긴 역할 이름 「여관 주인」 · 「유키 엄마」) 글자를 1px 씩 줄임(최대 3번) */
 const fitLine=el=>{for(const e of el.querySelectorAll('h1,p')){e.style.fontSize='';let fs=parseFloat(getComputedStyle(e).fontSize),k=0;
  const n=()=>{const r=document.createRange();r.selectNodeContents(e);return new Set([...r.getClientRects()].filter(x=>x.width>1).map(x=>Math.round(x.top+x.height/2))).size};while(k<3&&n()>1){fs-=1;e.style.fontSize=fs+'px';k++}}};
 async function card(html){ph('card');root.classList.add('card');go.classList.remove('soft');ladder(null);cardEl.innerHTML=html;fitCk(cardEl);fitLine(cardEl);band(null);stage.glow(null);
  const t0=performance.now(),ok=await press('시작 ›');if(!ok||stage.aborted)return false;cardMs.push(Math.round(performance.now()-t0));
  root.classList.remove('card');cardEl.innerHTML='';lock('다음 ›');return true}
 const R0=D.pa.role,M0=D.me.role,scn=(L.sent(key).scene||{}).name||'';
 const startCard=()=>'<div class="ct">이어서 말하기'+(scn?' · '+esc(scn):'')+'</div><h1>오늘 대화, <em>둘 다</em> 말해 봐요</h1><div class="flow">'+pvH(key)
  +bub('pa','act',esc(otName(R0))+chipV('pa',R0.ot),'<div class="j jp" lang="ja">'+ckH(D.pa)+'</div><div class="k">'+esc(D.pa.ko)+'</div>')
  +bub('me','act',esc(meName(M0))+chipV('me',M0.me),'<div class="j jp" lang="ja">'+ckH(D.me)+'</div><div class="k">'+esc(D.me.ko)+'</div>')+'</div><div class="rlLad st"><span>따라</span><span>뜻 보고</span><span>기억해서</span></div><p class="sm">듣고 따라 → 뜻 보고 → 기억해서</p>';
 /* 12-20 검수 🟢: 그날 첫 역할 카드(fst)는 「이번엔」 대신 「내 역할: 다나카」 · 🟡4: 「김 씨(나) 역은」 → 「김 씨 차례는」 */
 const role1=fst=>'<div class="ct">✓ 따라 말하기 끝 · 이제 역할 놀이</div><h1>'+(fst?'내 역할: <em>'+esc(otName(R0))+'</em>':'이번엔 <em>내가 '+esc(otName(R0))+'</em>')+'</h1><p>내가 먼저 '+esc(R0.me)+'. '+esc(iGa(M0.name||'상대'))+' '+esc(M0.ot)+'.</p><div class="flow">'+pvH(key)
  +bub('me','act',esc(meName(R0))+chipV('me',R0.me),'<div class="k big">'+esc(D.pa.ko)+'</div>')+bub('pa','',esc(M0.name||'상대')+' · 원어민'+chipV('pa',M0.ot),'<div class="k">'+esc(D.me.ko)+'</div>')+'</div>'
  +(M0.name?'<p class="sm">'+esc(M0.name)+' 차례는 원어민이 해요</p>':'');   /* 검수 v2: 01-03 · 01-04 「김 씨」 = 나 → 이번엔 원어민이 한다고 한 줄 */
 /* how: 'free' = 글 없이 기억해서 · 'both' = 뜻 보고 → 기억해서(2일차 밀린 말 · 틀린 말 · 12-20 검수 🟡5) · 그 밖 = 내가 … */
 const role2=(x,tag,how,fst)=>{const a=x.pa.role,b=x.me.role;return '<div class="ct">'+tag+'</div><h1>'+(fst&&b.name?'내 역할: <em>'+esc(b.name)+'</em>':'이번엔 <em>'+(b.name?'내가 '+esc(b.name):'내 차례')+'</em>')+'</h1><p>'+esc(iGa(otName(a)))+' 먼저 '+esc(a.ot)+'. '+(how==='free'?'글 없이 기억해서 '+esc(b.me):how==='both'?'뜻 보고 → 기억해서 '+esc(b.me):'내가 '+esc(b.me))+'.</p><div class="flow">'+pvH(x.key)
  +bub('pa','act',esc(otName(a))+' · 원어민'+chipV('pa',a.ot),'<div class="k">'+esc(x.pa.ko)+'</div>')+bub('me','act',esc(meName(b))+chipV('me',b.me),'<div class="k big">'+esc(x.me.ko)+'</div>')+'</div>'};

 // ── 끝 「통했다」(지금 finale 그대로 · 꼬리표만 역할 이름) · 검수 v2: 2초 · 화면을 누르면 바로 ──
 async function finale(ok,word,sub,fx){
  ph('fin');handIdle();foot.hidden=true;band(null);root.classList.add('fin');ladder(null);
  cardEl.innerHTML='<div class="rlFw'+(ok?' ok':'')+'">'+esc(word)+'</div>'+(fx?'<div class="rlFx">'+esc(fx)+'</div>':'')+'<div class="rlFinC">'
   +'<div class="rlFr pa"><div class="who">'+esc(otName(R0))+'</div><div class="j jp" lang="ja">'+ckH(D.pa)+'</div><div class="k">'+esc(D.pa.ko)+'</div></div>'
   +'<div class="rlFr me"><div class="who">'+esc(meName(M0))+'</div><div class="j jp" lang="ja">'+ckH(D.me)+'</div><div class="k">'+esc(D.me.ko)+'</div></div></div>'+(sub?'<div class="rlFs">'+esc(sub)+'</div>':'');fitCk(cardEl);
  if(ok){stage.glow('me');const t=ac.currentTime+.2;
   [523,659,784].forEach((hz,i)=>{const x=ac.createOscillator(),g=ac.createGain(),w=t+i*.08;x.type='square';x.frequency.value=hz;g.gain.setValueAtTime(.1,w);g.gain.exponentialRampToValueAtTime(.001,w+.07);x.connect(g);g.connect(ac.destination);x.start(w);x.stop(w+.09)});
   {const x=ac.createOscillator(),g=ac.createGain();x.frequency.setValueAtTime(110,t);x.frequency.exponentialRampToValueAtTime(60,t+.12);g.gain.setValueAtTime(.25,t);g.gain.exponentialRampToValueAtTime(.001,t+.14);x.connect(g);g.connect(ac.destination);x.start(t);x.stop(t+.16)}
   vib([18,60,30])}
  const t0=performance.now();
  await new Promise(r=>{let d=false;const end=()=>{if(d)return;d=true;root.removeEventListener('pointerdown',tap);r()},tap=()=>{if(performance.now()-t0>300)end()};root.addEventListener('pointerdown',tap);stage.wait(2).then(end)})}

 /* 12-20 검수 🟡4: 시범 안내 한 장(그날 두 문장 말해 보기에서 못 봤으면 여기서 · 켜져 있거나 모델이 있으면 없음) */
 async function pilot(){if(!CHK||!mic||!A.pilotNeed||!await A.pilotNeed())return;foot.hidden=true;const v=await A.pilotCard(root);foot.hidden=false;if(v==='on')asrTurnOn()}
 /* 12-20 말 알아듣기 기록 묶음: m = 알아듣기가 한 번이라도 들은 마디 · n = 다 맞은 마디 · t = 다 맞기까지 녹음 수 합(평균 = t/n) */
 const ckSum=rs=>{const c=rs.filter(r=>r.ck&&r.ck.n.length),ok=c.filter(r=>r.ck.okAt);return c.length?{m:c.length,n:ok.length,t:ok.reduce((a,r)=>a+r.ck.okAt,0),r:ok.filter(r=>r.ck.okAt>1).length,a:c.reduce((a,r)=>a+r.ck.n.length,0)}:null};   /* r = 다시 해서 다 맞은 마디 · a = 알아듣기가 들은 녹음 수 합(평균 = a/m) */
 // ── 판 ──────────────────────────────────────────────────────
 try{
  stage.line&&stage.line('');
  let n=0;
  const both=!!o.pk;   /* 지난 말이 밀린 말 · 틀린 말(core singPlan pk)이면 뜻 보고 한 번 → 기억해서 */
  if(P){if(!await card(role2(P,o.pk==='miss'?'지난 말 먼저 · 아까 틀린 말':'지난 말 먼저',both?'both':'free',true)))return;await micGet();if(stage.aborted)return;await pilot();if(stage.aborted)return;
   if(both&&!await bar(n++,P,'mean','me',{past:true,next:'다음 · 기억해서 ›'}))return;
   if(!await bar(n++,P,'free','me',{past:true,next:'다음 · 오늘 말 ›'}))return;
   if(!await card(startCard()))return}
  else{if(!await card(startCard()))return;await micGet();if(stage.aborted)return;await pilot();if(stage.aborted)return}
  root.classList.toggle('nomic',!mic);
  /* 검수 v2 🔴1: 따라 = 내 줄 → 상대 줄. 역할 놀이 첫 마디(나 = pa 쪽)에서 내가 할 말이 가장 최근에 입에 넣은 말이 되게 */
  if(!await bar(n++,D,'echo','me',{sub:'따라 말하기 1/2',next:'다음 ›'}))return;
  if(!await bar(n++,D,'echo','pa',{sub:'따라 말하기 2/2',next:'다음 · 역할 놀이 ›'}))return;
  if(!await card(role1(!P)))return;
  if(!await bar(n++,D,'mean','pa',{lead:.3,next:'다음 · 역할 바꾸기 ›'}))return;
  if(!await card(role2(D,'역할 바꾸기',false)))return;
  if(!await bar(n++,D,'mean','me',{next:'다음 · 기억해서 ›'}))return;
  const fr=await bar(n++,D,'free','me',{next:'다 했어요 ›'});if(!fr)return;
  // 판정(§12-1): 알아듣기 꺼짐 = 기억해서 마디에 녹음 있음 · 켜짐 = 첫 녹음을 알아들음(다시 말하기에서 알아들으면 「다시 붙잡았다」)
  /* 검수 v2: 들어 보기를 쓴 기억해서 마디 = 도움 받음(통과 아님) · 알아듣기 꺼짐 = 판정 글 대신 한 일 그대로 */
  const asrUsed=asrOn()&&rows.some(r=>r.tries),ok=asrUsed?!!fr.asrFirst&&!fr.help:fr.spoke&&!fr.help,caught=asrUsed&&!ok&&fr.asr==='ok';
  const cs=ckSum(rows),ckW=CHK&&asrUsed&&!!cs;   /* 12-20 검수 🟡9: 말 알아듣기 판 = 큰 글은 첫 시도 기준 · 다시 해서 맞혔으면 작게 */
  const fx=ckW&&!ok?(cs.n===cs.m?'다시 해서 다 맞힘':fr.ck&&fr.ck.okAt?'다시 해서 맞힘':''):'';
  const word=ckW?(ok?'통했다':'내일 한 번 더'):asrUsed?(ok?'통했다':caught?'다시 붙잡았다':'내일 한 번 더'):ok?(fr.cut?'기억해서 말했어요':'끝까지 말했어요'):fr.spoke?'들어 보고 말했어요':'내일 한 번 더';
  const sub=!fr.spoke?'':fr.help?'한 번 듣고, 일본어로 '+past(M0.act):fr.asr==='ok'?'글 없이, 일본어로 '+past(M0.act):'글 없이, 기억해서 '+past(M0.act);
  dbg.ph='fin';await finale(ckW?ok:ok||caught,word,sub,fx);if(stage.aborted)return;
  // 돌려주는 값(§13 · g_sing 과 같은 칸)
  const reply=rows.filter(r=>r.line==='me'&&r.step!=='echo'),firstRows=reply.map(r=>({key:r.key,kind:'speak',ok:(asrUsed?r.asr==='ok':r.spoke)&&!r.help,firstTry:true,how:asrUsed?(r.asr==='ok'?'asr':'none'):r.spoke?'self?':'none',hint:r.step==='mean'?'mean':r.help?'heard':null,bar:P&&r.key===pk?0:r.n+1,spoke:mic?r.spoke:null,rt:null,heard:''}));
  const pickRec=(list,k,order)=>{for(const s of order){const m=list.filter(x=>x.key===k&&x.step===s).pop();if(m)return m}return null};
  const meRec=pickRec(myRecs,key,['free','mean','echo']),paRec=pickRec(askRecs,key,['mean','echo']),pastRec=P?pickRec(myRecs,pk,['free','mean']):null;
  const myRec=[pastRec,meRec].filter(Boolean).map(m=>({key:m.key,bar:m.bar,hint:m.hint,ok:true,buf:m.buf}));
  const counts={echo:0,mean:0,free:0,help:0};for(const r of rows)if(r.spoke)counts[r.step==='free'&&r.help?'help':r.step]++;   /* 마디당 1(다시 말하기는 안 셈) · 지난 말 마디도 기억해서로 셈 · 들어 보기를 쓴 기억해서 = help */
  const firstN=firstRows.filter(f=>f.ok).length,secs=Math.round((now()-tStart)*10)/10;
  return {ok,word,spokeOk:asrUsed?rows.some(r=>r.asr==='ok'):null,asked:true,first:firstRows,firstN,of:firstRows.length,caught:caught?1:0,retried:0,retry:[],passN:firstN,
   said:reply.filter(r=>r.spoke).length,askSaid:rows.some(r=>r.line==='pa'&&r.step==='mean'&&r.spoke)?1:0,askOf:1,
   ask:rows.filter(r=>r.line==='pa').map(r=>({key:r.key,type:r.step,said:r.spoke,how:r.asr==='ok'?'asr':'self?',ok:r.spoke,spoke:r.spoke,heard:''})),
   askRec:paRec?[{key:paRec.key,bar:paRec.bar,hint:paRec.hint,buf:paRec.buf}]:[],myRec,myBuf:meRec?meRec.buf:null,myKey:meRec?key:null,
   asr:asrUsed,mic:!!mic,voiced:mic?reply.filter(r=>r.spoke).length:null,rt:firstRows.map(()=>null),meWave:null,heard,taps:0,
   reps:heard+rows.filter(r=>r.spoke).length,secs,
   role:{bars:rows.map(r=>({n:r.n,step:r.step,line:r.line,key:r.key,spoke:r.spoke,tries:r.tries,asr:r.asr,ms:r.ms,quiet:r.quiet,cut:r.cut,nat:r.nat,my:r.my,ot:r.ot,help:r.help,skip:r.skip,ck:r.ck||null})),cards:cardMs,counts,past:pk||null,line:sub,chk:cs,fx},
   pace:{secs,calm:true,role:true,bars:rows.map(r=>({type:r.step,line:r.line,spoke:r.spoke,tries:r.tries,ms:r.ms})),cardMs,nextMs}}
 }finally{micEnd();W.classList.remove('rlOn');go.onclick=null}}});
})();
