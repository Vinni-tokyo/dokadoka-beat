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
     · 마이크 = 바로 다시(몇 번이든) · 「다음 ›」은 늘 열림(다 맞으면 밝게 + 작은 도장) · 못 쓸 때(꺼짐 · 받는 중 · 폰이 못 돌림)는 지금 흐름 + 한 줄(켜기 · 약 50MB) · 마디마다 몇 번 만에 다 맞았나(role.bars[].ck · role.chk)
   12-21 v20 「너무 복잡하다」 → 사용자가 고른 두 시안
     · 역할 놀이 아바타 = role_avatar/SPEC.md 시안 A: 창 위 무대(두 사람 · 말하는 쪽 크고 밝게 · 입 = 원어민 소리 봉투 · 듣는 쪽 작고 흐림) · 이름표 + 칩(「🔊 물어요」 · 「🎤 내 차례 · 대답해요」)
       · 내 차례 = 내 아바타 둘레 고리가 안으로 좁혀 듦 · 녹음 = 아바타 테 두께(소리 크기) · 역할 카드 · 역할 바꿈 = 소품이 호를 그리며 건너감(avatar.js)
       · 뺌: 상태 띠 · 단계 알약(→ 위 줄 점 셋 + 단계 글) · 말풍선 꼬리표 · 따라 꼬리표 · 물결 · 녹음 소리 막대 · 마이크 고리 · 「기다려요」 말풍선
     · 녹음 뒤(맞대 보기) = 무대가 84 띠로 접힘 · S9 말 알아듣기 = asr_ui/SPEC.md 시안 B: 판정 한마디 + 구문 칸(말함 연두 · 빈칸 점선) + 뜻 + 도구 줄(원어민 ▶ · 마이크 · 내 소리 ▶) */
(function(){'use strict';
const L=window.LIVE,esc=L.esc,here=((document.currentScript&&document.currentScript.src)||'').replace(/[^/]*$/,'');
{const k=document.createElement('link');k.rel='stylesheet';k.href=here+'g_role.css?v=12';document.head.append(k)}
if(![...document.querySelectorAll('link')].some(l=>/g_words\.css/.test(l.href))){const k=document.createElement('link');k.rel='stylesheet';k.href=here+'g_words.css?v=19';document.head.append(k)}   /* 녹음 화면 꼴(.wdMicB …)은 낱말 익히기 것을 그대로 */
const asrReady=new Promise(r=>{if(L.asr)return r();const s=document.createElement('script');s.src=here+'asr.js?v=24';s.onload=()=>r();s.onerror=()=>r();document.head.append(s)});
const avReady=new Promise(r=>{if(window.Avatar)return r();const s=document.createElement('script');s.src=here+'avatar.js?v=2';s.onload=()=>r();s.onerror=()=>r();document.head.append(s)});   /* 12-21 역할 아바타(그림 담당 · Avatar.svg/prop/lookOf) */
const PLAY='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 3.8v12.4L16 10z" fill="currentColor"/></svg>';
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
 await asrReady;await avReady;const A=L.asr||null,AVL=window.Avatar||null,X=await L.extra().catch(()=>({})),[al,aq]=await aliases();
 const CHK=!!(o.pilot&&o.pilot.chk)&&!!A&&!!A.guCheck;if(CHK)await A.chkPrep();   /* 12-20 S9: 덩어리마다 맞았나 */
 if(stage.aborted)return;
 const ac=stage.audio.ctx,now=()=>ac.currentTime,out=L.lat.out||0,at=t=>stage.at(t+out),chunkTexts=L._in3.chunkTexts;
 const key=o.key,pk=(o.prev||[]).find(k=>k&&k!==key)||null;   /* 둘째 날부터: 지난 말 마디(core singPlan 의 prev) */
 const dbg=L._dbg.role={ph:'load',bar:-1,st:''};
 const tStart=now();
 // ── 소리 ──
 const span=b=>{const e=L.audio.env(b);let a=0,z=e.length-1;while(a<z&&e[a]<.1)a++;while(z>a&&e[z]<.1)z--;return {a:a*.01,b:Math.min(b.duration,(z+1)*.01)}};
 const lineData=async k=>{const R=rolesOf(k,X),s=R.s,[pb,mb]=await Promise.all([stage.audio.load(s.pa.audio),stage.audio.load(s.me.audio)]);
  const side=w=>{const p=s[w],b=w==='pa'?pb:mb;return {key:k,w,jp:p.jp,ck:chunkTexts(p),rd:p.sound||(L.kanaKo?L.kanaKo(p.kana):'')||'',ko:L.ko(k,w)||p.ko,buf:b,sp:span(b),role:R[w]}};
  return {key:k,pa:side('pa'),me:side('me')}};
 let D,P=null;try{D=await lineData(key);if(pk)P=await lineData(pk)}catch(e){if(stage.aborted)return;throw e}
 if(stage.aborted)return;
 const meName=r=>r.name?'나 · '+r.name:'나',otName=r=>r.name||'상대';
 /* 아바타 꼴(소품): 덧자료 meLook · youLook → 없으면 역할 이름으로(avatar.js lookOf · 표에 없으면 「일상」) */
 const lookOf=(x,w)=>{const xx=X[x.key]||{},v=w==='me'?xx.meLook:xx.youLook;return v||(AVL?AVL.lookOf(x[w].role.name||''):'일상')};   /* 내 줄 역할 이름이 없으면 「나」만 · 상대로 들릴 때는 「상대」 */

 // ── 화면 뼈대 ──
 const W=stage.win.parentNode;W.classList.add('rlOn');
 const root=document.createElement('div');root.className='rl';
 /* 12-21 v20: 위 무대(시안 A) → 말 판 → 손 자리. 상태 띠(#band)는 이 판에서 숨김(g_role.css) · 단계 알약 대신 위 줄 점 셋 */
 root.innerHTML='<div class="rlStg"><i class="rlFl"></i><i class="rlLink"></i>'+['pa','me'].map(w=>'<div class="rlAv '+w+'" data-m="shut"><div class="rlFc"><div class="rlSv"></div><i class="rlRing"></i><i class="rlBd"></i></div><div class="rlSb"><i></i><i></i><i></i></div><div class="rlTg"><span class="rlNm"></span><span class="rlCh"></span></div></div>').join('')+'</div>'
  +'<div class="rlSay"></div><div class="rlHand"></div><div class="rlCard"></div>';
 stage.win.append(root);
 const $=c=>root.querySelector(c),say=$('.rlSay'),hand=$('.rlHand'),cardEl=$('.rlCard');
 const foot=stage.foot;foot.innerHTML='<button type="button" class="btnMain wdGo rlGo lock"></button>';const go=foot.firstChild;
 const band=(k,t,sub)=>stage.state(k,t,sub||'');   /* 띠는 숨겨 두지만(뼈대 시험 · 기록용 글) 부르는 자리는 그대로 */
 /* 단계 표시(role_avatar §6-1 · Q3): 위 줄 오른쪽 점 셋 + 지금 단계 글 14/700 — core 의 #top 에 이 판 동안만 붙임 */
 const topEl=document.getElementById('top'),stp=document.createElement('span');stp.className='rlStp';stp.hidden=true;stp.innerHTML='<i></i><i></i><i></i><b></b>';
 if(topEl)topEl.insertBefore(stp,document.getElementById('tFeel'));
 const ladder=(i,pastTag)=>{stp.hidden=i==null;if(i==null)return;[...stp.children].forEach((e,j)=>{if(e.tagName==='I')e.className=j<i?'dn':j===i?'on':''});stp.lastChild.textContent=(pastTag?'지난 말 · ':'')+['따라','뜻 보고','기억해서'][i]};
 const lock=t=>{go.innerHTML=t;go.classList.add('lock');go.classList.remove('soft');foot.hidden=false};
 /* 큰 단추: 열린 뒤 0.4초는 안 받음(§7-1) · 누르면 true · gate = 따로 잠금 시각(역할 카드: 움직임 끝 +0.4초) */
 let goOpen=null;
 const press=(t,gate)=>new Promise(r=>{go.innerHTML=t;go.classList.remove('lock');foot.hidden=false;const t0=performance.now();
  goOpen={t0,r};go.onclick=()=>{const g=gate?gate():t0+400;if(performance.now()>g&&goOpen){goOpen=null;go.onclick=null;r(true)}};stage.wait(1e5).then(()=>{if(goOpen){goOpen=null;r(false)}});
  if(gate){go.classList.add('lock');(function un(){if(!goOpen||goOpen.t0!==t0)return;if(performance.now()>gate())go.classList.remove('lock');else requestAnimationFrame(un)})()}   /* 역할 카드: 소품이 다 건너간 뒤 +0.4초까지 흐린 단추 */});

 // ── 무대(시안 A · role_avatar §3): 왼쪽 상대(원어민) · 오른쪽 나. 말하는 쪽 1.0 · 듣는 쪽 .75 + 흐림 · 입 = 소리 봉투(10ms 칸 > .25 → 열림 · 바뀜은 80ms 유지) ──
 const avE={};for(const w of ['pa','me']){const el=root.querySelector('.rlAv.'+w);avE[w]={el,sv:el.querySelector('.rlSv'),bd:el.querySelector('.rlBd'),nm:el.querySelector('.rlNm'),ch:el.querySelector('.rlCh'),sb:[...el.querySelectorAll('.rlSb i')],k:''}}
 let adA=o.ad?o.ad[0]:null;const faceOf=w=>{const x=adA&&X[adA.r]||{},v=(w==='pa')!==(!!adA&&adA.line==='pa')?x.youFace:x.meFace,b=w==='pa'?'you':'me';return v?b+'_'+v:b};
 const svgOf=(w,look,m,prop)=>AVL?AVL.svg(faceOf(w),look||'일상',m,{prop:prop!==false&&!!look}):'';
 const avLook=(w,look)=>{const a=avE[w],k=faceOf(w)+(look||'-');if(a.k===k)return;a.k=k;a.sv.innerHTML=['shut','open','smile'].map(m=>'<b data-m="'+m+'">'+svgOf(w,look,m)+'</b>').join('')};
 const chipH=(c,t,ic)=>t?'<span class="rlChip '+c+'">'+(ic||'')+'<span>'+t+'</span></span>':'';
 /* 한 쪽 꼴: o = {look, cls:'talk'|'turn'|'rec'|'idle'|'', col:'v'|'m', nm:html, ch:html, bd:'mic'|'spk'|''} */
 function avSet(w,o){const a=avE[w];if('look' in o)avLook(w,o.look);
  a.el.className='rlAv '+w+' '+(o.col||(w==='pa'?'v':'m'))+(o.cls?' '+o.cls:'');if(o.cls!=='talk'&&!(w==='me'&&o.cls==='rec'))a.el.dataset.m=o.mouth||'shut';
  if(o.nm!=null)a.nm.innerHTML=o.nm;a.ch.innerHTML=o.ch||'';a.bd.className='rlBd'+(o.bd?' '+o.bd:'');a.bd.innerHTML=o.bd==='mic'?MIC:o.bd?SPK:''}
 let TK=null;   /* 지금 말하는 쪽: {w, env, when(소리 시각), open, ch(바뀐 performance 시각)} */
 const avTalk=(w,buf,when)=>{TK=dbg.tk={w,env:L.audio.env(buf),when,open:false,ch:0,out};avE[w].el.dataset.m='shut'};
 const avStill=()=>{if(TK){avE[TK.w].el.dataset.m='shut';TK.w&&avE[TK.w].sb.forEach(b=>b.style.height='')}TK=dbg.tk=null};
 let recLv=-1,recM={open:false,ch:0};   /* 녹음 중 내 아바타: 테 두께 · 입(lv > .15) */
 const avRec=lv=>{recLv=lv;const a=avE.me.el;a.style.setProperty('--lv',lv.toFixed(2));const o=lv>.15,pt=performance.now();if(o!==recM.open&&pt-recM.ch>=80){recM.open=o;recM.ch=pt;a.dataset.m=o?'open':'shut'}};
 let avOn=true;
 (function loop(){if(!avOn)return;
  if(TK){const t=now()-out-TK.when,i=Math.floor(t/.01),e=TK.env,v=i>=0&&i<e.length?e[i]:0,pt=performance.now(),o=v>.25;
   if(o!==TK.open&&pt-TK.ch>=80){TK.open=o;TK.ch=pt;avE[TK.w].el.dataset.m=o?'open':'shut'}
   avE[TK.w].sb.forEach((b,j)=>{const q=i-j*4,u=q>=0&&q<e.length?e[q]:0;b.style.height=Math.round(8+22*u)+'px'})}
  requestAnimationFrame(loop)})();
 const fold=on=>{const was=root.classList.contains('fold');root.classList.toggle('fold',!!on);if(was&&!on){root.classList.add('unf');clearTimeout(fold.t);fold.t=setTimeout(()=>root.classList.remove('unf'),260)}};   /* 맞대 보기: 무대 206 → 84 띠(240ms) · 검수 🟢10: 펼칠 땐 이름표를 펼침이 끝난 뒤에 */

 // ── 마이크(판에서 한 번) ──
 let mic=null,micNo=!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)||!!L.micOff,asrWant=!!A&&A.pref()==='on';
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
 const ckH=(x,hits)=>x.ck.map((c,i)=>'<span class="ck'+(hits?hits[i]?' cH':' cM':'')+'" data-i="'+i+'">'+esc(c)+'</span>').join('');   /* hits = 덩어리마다 맞았나(1권 · 구문 자료 없는 판의 옛 판정) */
 /* 12-21 시안 B 판정 화면(asr_ui §4): 판정 한마디(+도장) → 구문 칸 → 뜻 → (꺼져 있으면) 켜기 칸. cv = {ck} 알아들음 · {off:true} 못 씀 · {rec:지난 marks} 다시 녹음 중 · {quiet:true} 안 들림 */
 const GIs={};
 const giOf=x=>{const id=x.key+'|'+x.w;if(GIs[id])return GIs[id];let gi=A&&A.guInfo?A.guInfo(x.key,x.w):null;
  if(!gi){const p=L.sent(x.key)[x.w];gi={key:x.key,w:x.w,gus:p.chunks.map((c,i)=>({i,t:c.jp,r:c.kana||'',ci:i,ko:c.sound||'',tl:'',half:false,hs:c.jp,ts:'',hk:c.kana||'',kh:c.sound||'',kt:'',kOk:true,vs:[...new Set([A.norm(c.jp),A.norm(c.kana||'')])].filter(Boolean),hv:[],ck:null,sn:null}))}}   /* 구문 자료가 없으면 덩어리를 칸으로 */
  return GIs[id]=gi};
 let PN=null;   /* 지금 보이는 판정 화면: {x, gi, cv} */
 function pnTop(x,cv){const v=pnTop0(x,cv);return cv.cut&&v.cls!=='ok'?Object.assign({},v,{s:'끝이 잘렸을 수 있어요 · 괜찮으면 다음'}):v}   /* 12-21 검수 🟡5: 잘림 안내 = 판정 한마디 작은 줄(마이크 밑 줄 없음) */
 function pnTop0(x,cv){if(cv.rec)return {cls:'rec',t:'말해요',s:'녹음 중'};if(cv.quiet)return A.guVerdict(null,{quiet:true});   /* 검수 🟡9 */
  if(cv.ck)return A.guVerdict(cv.ck,cv,giOf(x));const off=A.guOffHtml(asrWant);return off?{cls:'',t:'원어민처럼 말해 봐요',s:'말한 뒤 내 소리와 원어민을 들어 맞대 봐요'}:{cls:'ok',t:'이제 다시 말해 보세요',s:''}}
 function panel(x,cv){const gi=giOf(x),v=pnTop(x,cv),off=cv.off?A.guOffHtml(asrWant):null;PN={x,gi,cv,v};fold(true);
  say.className='rlSay pnl';say.innerHTML='<div class="rlPn">'+A.guTop(v,{stamp:!!cv.stamp})+A.guHtml(gi,cv.ck&&!v.plain?cv.ck.marks:null,{prev:cv.rec||null})+'<div class="rlPk">'+esc(x.ko)+'</div>'+(off||'')+'</div>';fitPn();setTimeout(()=>{if(PN&&PN.v===v)fitPn()},270);return v}   /* 무대가 접히는 240ms 뒤 한 번 더(접히는 중엔 자리가 작게 잡힘) */
 /* 판정 공개 손맛(§6): 구문을 왼쪽부터 90ms 간격(말함 = 사각파 도-미-솔-도 −18dB) · 빈칸 점선은 마지막 뒤 · 판정 한마디는 마지막 뒤 80ms · 다 맞음 = 한 옥타브 위 화음 + 밝기 + 18ms 진동.
    시계는 AudioContext 하나: 소리를 T0 에 예약하고 그림 지연 = T0 + 출력 지연 − 지금 */
 function reveal(v){const row=say.querySelector('.guRow'),top=say.querySelector('.guV');if(!row||!PN||!PN.cv.ck||v.plain)return;
  const bs=[...row.children],T0=now()+.06,d=i=>Math.max(0,T0+out+i*.09-now()),last=bs.length-1,NT=[523.25,659.25,783.99,1046.5];let yi=0;
  const tone=(hz,w,len,g)=>{const o=ac.createOscillator(),gn=ac.createGain();o.type='square';o.frequency.value=hz;gn.gain.setValueAtTime(g,w);gn.gain.exponentialRampToValueAtTime(.001,w+len);o.connect(gn);gn.connect(ac.destination);o.start(w);o.stop(w+len+.02)};
  bs.forEach((b,i)=>{const isY=b.classList.contains('y');b.style.setProperty('--d',(isY?d(i):d(last)+.09).toFixed(3)+'s');if(isY)tone(NT[Math.min(yi++,3)],T0+i*.09,.04,.126)});
  row.classList.add('rv');const tv=d(last)+.16+.08;top.style.setProperty('--d',tv.toFixed(3)+'s');top.classList.add('rv');
  if(PN.cv.ck.all){const w=T0+last*.09+.24;[NT[Math.min(yi-1,3)]*2,NT[Math.min(yi-1,3)]*2*1.26].forEach(hz=>tone(hz,w,.12,.09));row.style.setProperty('--d',tv.toFixed(3)+'s');row.classList.add('joy');setTimeout(()=>vib(18),Math.max(0,(w+out-now())*1000));avSet('me',{mouth:'smile',cls:'',col:'m',nm:null,ch:''})}
  natB.classList.toggle('hi',!!v.flash);   /* 12-21 검수 🟡6: 「문장과 달라요」 = 원어민이 밝은 것 하나 */
  if(v.flash)setTimeout(()=>{natB.classList.remove('flash');void natB.offsetWidth;natB.classList.add('flash')},Math.round(tv*1000)+150)}
 /* 판정 화면이 넘치면(375×667 · 켜기 칸 · 4구문): 글 한 단씩 */
 const fitPn=()=>{let f=0;say.dataset.pf=0;while(f<4&&say.scrollHeight>say.clientHeight+1)say.dataset.pf=++f};
 /* 12-20 앞 곡에 기대는 문장(덧자료 prev · 07-13 → 07-12 · 08-02 → 08-01): 역할 놀이 카드 · 마디 첫 말풍선 위에 앞 곡의 내 줄을 회색 작은 말풍선 「앞에서 한 말」(녹음 대상 아님 · 따라 마디엔 없음) */
 const pvH=k=>{const p=L.prevOf&&L.prevOf(k),s=p&&L.sent(p);return s?'<div class="rlPv"><div class="who">앞에서 한 말</div><div class="j jp" lang="ja">'+esc(s.me.jp)+'</div><div class="k">'+esc(L.ko(p,'me')||s.me.ko)+'</div></div>':''};
 let PV='';
 /* 따라: 문장 하나(꼬리표 · 물결 없음 — 누가 말하는지는 무대가 말함) · cv 가 있으면 판정 화면(시안 B) */
 function one(x,tag,pa,cv){if(cv&&(cv.ck||cv.off||cv.rec||cv.quiet)&&CHK){panel(x,cv);return}PN=null;
  say.className='rlSay one';say.innerHTML='<div class="rlOne"><div class="rlJ jp" lang="ja">'+ckH(x,cv&&cv.ck?cv.ck.hits:null)+'</div><div class="rlR">'+esc(x.rd)+'</div><div class="rlK">'+esc(x.ko)+'</div></div>';fit()}
 /* 말풍선 하나(꼬리표 줄 없음 · 글만): side 'pa'(왼쪽 · 보라) | 'me'(오른쪽 · 연두) · st 'act' | 'idle' | 'dim' · btn = 오른쪽 위 작은 「🔊 들어 보기」 */
 const bub=(side,st,body,extra,btn)=>'<div class="rlB '+side+(st?' '+st:'')+(extra||'')+(btn?' hasH':'')+'">'+(btn||'')+body+'</div>';
 const bodyText=(x,big)=>'<div class="j jp'+(big?' big':'')+'" lang="ja">'+ckH(x)+'</div>'+(big?'<div class="r">'+esc(x.rd)+'</div>':'')+'<div class="k">'+esc(x.ko)+'</div>';
 function duo(top,bottom){PN=null;say.className='rlSay duo';say.innerHTML=PV+top+bottom;fit()}
 /* 넘치면 차례로(곁다리부터): 1 읽기 숨김 → 2 말풍선 글 한 단 작게 → 3 따라 일본어 30 → 4 따라 28 · 말풍선 더 작게 */
 const fit=()=>{let f=0;say.dataset.fit=0;say.classList.remove('pvS','pvN');fitCk(say);while(f<5&&say.scrollHeight>say.clientHeight+1){say.dataset.fit=++f;fitCk(say)}
  if(say.scrollHeight>say.clientHeight+1&&say.querySelector('.rlPv')){say.classList.add('pvS');if(say.scrollHeight>say.clientHeight+1)say.classList.add('pvN')}};
 /* 덩어리가 칸보다 길어 덩어리 안에서 줄이 바뀌면(「飲まなければいけませ / んか」) 그 글줄 글자를 2px 씩 줄임(먼저 · 최대 5번) */
 function fitCk(el){for(const j of el.querySelectorAll('.rlJ,.j')){j.style.fontSize='';let fs=parseFloat(getComputedStyle(j).fontSize),k=0;
  const wr=()=>[...j.querySelectorAll('.ck')].some(c=>c.offsetHeight>fs*1.7||c.offsetWidth>j.clientWidth-4);   /* 12-20 검수 🟢: 폭에 꼭 맞는 덩어리(「受付はどちらでしょうか」 326/327)는 카드가 뜰 때 2px 줄어 두 줄이 됨 → 4px 여유 */while(k<5&&wr()){fs-=2;j.style.fontSize=fs+'px';k++}}}

 // ── 손 자리(녹음기 · g_words recStep 꼴) · 12-21: 맞대 보기에선 도구 줄(시안 B — 원어민 ▶ 64 · 마이크 · 내 소리 ▶ 64) · 녹음 소리 막대 · 내 소리 물결 · 마이크 고리 없앰(무대 아바타가 함) ──
 hand.innerHTML='<div class="wdRec rlRec cmpOff"><div class="rlTool"><button type="button" class="guSide nat" aria-label="원어민 소리"><i>'+PLAY+'</i><span>원어민</span></button>'
  +'<button type="button" class="wdMicB wait" aria-label="마이크">'+MIC+'<i class="rlStop"></i></button>'
  +'<button type="button" class="guSide my" aria-label="내 소리"><i>'+PLAY+'</i><span>내 소리</span></button></div><div class="wdRl"></div><i class="wdLeft"></i>'
  +'<div class="wdNote"><span></span><button type="button" class="wdSkip" hidden>건너뛰기</button></div></div>';
 const box=hand.firstChild,mb=box.querySelector('.wdMicB'),rl=box.querySelector('.wdRl'),left=box.querySelector('.wdLeft'),
  natB=box.querySelector('.guSide.nat'),myB=box.querySelector('.guSide.my'),note=box.querySelector('.wdNote span'),skipB=box.querySelector('.wdSkip');
 const look=c=>{mb.classList.remove('wait','pre','cue','on','done','play','off','redo','fill');if(c)mb.classList.add(c);mb.style.removeProperty('--lv')};
 const handOff=()=>{note.textContent='';skipB.hidden=true;skipB.classList.remove('big')};   /* 안 들림의 글 · 건너뛰기를 치움 */
 const handIdle=()=>{look('wait');natB.classList.remove('hi');rl.textContent='';note.textContent='';skipB.hidden=true;skipB.classList.remove('big');box.className='wdRec rlRec cmpOff';myB.disabled=true};
 const lvBars=[];
 const leftBar=sec=>{left.style.animationDuration=sec+'s';left.classList.remove('run');void left.offsetWidth;left.classList.add('run')};
 /* 원어민 소리 따라 구문이 차례로 보라(문장 소리 안 구문 시각 · 없으면 소리 길이를 가나 수로 나눈 어림) */
 function follow(h,x){if(!PN||PN.x!==x)return;const gi=PN.gi,bs=[...say.querySelectorAll('.guB')],tot=gi.gus.reduce((a,g)=>a+Math.max(1,[...g.r].length),0);let acc=0;
  const sp=gi.gus.map(g=>{if(g.sn)return [g.sn[0]/1000,g.sn[1]/1000];const a=x.sp.a+(x.sp.b-x.sp.a)*acc/tot;acc+=Math.max(1,[...g.r].length);return [a,x.sp.a+(x.sp.b-x.sp.a)*acc/tot]});
  let done=false;h.end.then(()=>{done=true});
  (function fr(){const t=now()-out-h.when,on=!done&&PN&&PN.x===x;bs.forEach((b,i)=>b.classList.toggle('snd',on&&t>=sp[i][0]&&t<sp[i][1]));if(on)requestAnimationFrame(fr)})()}

 /* 상태: idle · cue · rec · nat(녹음 버리고 원어민) · play(내 소리) · quiet(안 들림) · done(번갈아 듣기) · listen(원어민) */
 let st='idle',tok=0,heard=0,BAR=null;   /* BAR = 지금 마디(말 판 누름 · 원어민 ▶ 이 무엇을 틀지) */
 const ph=v=>{st=v;dbg.st=v;root.dataset.st=v};
 const playNat=(x,when)=>{const h=stage.audio.playBuf(x.buf,{when:when||now()+.05,glow:false});heard++;return h};
 /* 무대 장면(role_avatar §3) — BAR.sc 에 그 마디의 꼴 · 이름 · 칩 글을 둠
    otL 상대(원어민)가 말함 · natMe 원어민이 내 줄을 말함(짝이 내 역할 소품) · turn 내 차례 · cue 고리 · rec 녹음 · mine 내 소리 · done 맞대 보기 기다림 */
 function scene(k){const S=BAR&&BAR.sc;if(!S)return;
  const paI={look:S.paLook,cls:'idle',nm:S.paNm,ch:''},meT={look:S.meLook,nm:S.meNm,col:'m'};
  if(k==='otL'){avSet('pa',{look:S.paLook,cls:'talk',nm:S.paNm,ch:chipH('v',S.paAct,SPK)});avSet('me',{look:S.meLook,cls:'idle',nm:S.meNm,ch:chipH('om',S.nextT)})}
  else if(k==='natMe'){avSet('pa',paI);avSet('me',{look:S.meLook,cls:'talk',col:'v',nm:S.meNm,ch:chipH('v','원어민 목소리',SPK)})}   /* 12-21 검수 🟡2: 내 말 시범 = 내 자리에서 원어민 목소리(왼쪽은 상대 그대로) */
  else if(k==='turn'||k==='cue'||k==='rec'){avSet('pa',paI);avSet('me',Object.assign(meT,k==='rec'?{cls:'turn rec',ch:chipH('m',S.turnT,MIC),bd:'mic'}:{cls:k==='cue'?'turn cue':'turn',ch:chipH('om',S.nextT)}));   /* 검수 🔴1: 「내 차례」는 녹음이 실제로 시작될 때 · 그 전엔 「다음은 나」 */
   if(k==='cue'){const r=avE.me.el.querySelector('.rlRing');r.style.animation='none';void r.offsetWidth;r.style.animation=''}}
  else if(k==='mine'){avSet('pa',paI);avSet('me',Object.assign(meT,{cls:'talk',ch:'',bd:'spk'}))}   /* 검수 🟡6: 위쪽 「🔊 내 소리」 칩 뺌 */
  else{avSet('pa',paI);avSet('me',Object.assign(meT,{cls:'',ch:'',mouth:PN&&PN.cv&&PN.cv.ck&&PN.cv.ck.all?'smile':'shut'}))}}
 /* 원어민 소리 한 번(그림 = 상대 아바타 입 · 소리 막대): 끝(목소리 끝) 시각까지 기다림 */
 async function listenLine(x,T){ph('listen');if(!(EP&&!EP.v))look('wait');stage.glow(null);const h=playNat(x,T);avTalk(BAR&&x===BAR.mine?'me':'pa',x.buf,h.when);   /* 검수 🟢12: 소리가 나는 동안 마이크 꼴 하나 · 🟡2: 내 말 시범은 내 자리(오른쪽)에서 */follow(h,x);const w=p=>EP?Promise.race([p,EP.p.then(()=>true)]):p;   /* 12-20 검수 🟡1: 판정이 뜬 뒤엔 마이크 · 다음 누름(EP)이 끊음 */
  if(!await w(at(T+x.sp.a)))return false;if(EP&&EP.v){avStill();return true}stage.glow('native');root.classList.add('snd');
  if(!await w(at(T+x.sp.b))){avStill();return false}avStill();stage.glow(null);root.classList.remove('snd');return true}
 /* 12-20 검수 🟡1: 판정이 뜨는 순간 「다음 ›」을 열고(못 맞혀도) · 마이크 누름 = 소리를 끊고 바로 다시 녹음. EP = {v:'redo'|'next'|null, p, r} */
 let EP=null;
 function early(nl,soft){const e={v:null};e.p=new Promise(r=>e.r=v=>{if(!e.v){e.v=v;r(v)}});
  go.innerHTML=nl;go.classList.remove('lock');go.classList.toggle('soft',soft);foot.hidden=false;const t0=performance.now();goOpen=null;
  go.onclick=()=>{if(performance.now()-t0>400)e.r('next')};BAR.nextAt=performance.now();return e}
 /* 판정 뒤 마이크 꼴(§4): 일부 · 하나도 = 꽉 찬 연두 「다시 말하기」 · 다 맞음 · 세 번째 실패부터 = 테두리 「한 번 더 말하기」 */
 const micDone=()=>{const c=PN&&PN.cv&&PN.cv.ck,v=PN&&PN.v,fill=!!c&&!c.all&&!(v&&v.give)&&!(v&&v.flash)||!!(PN&&PN.cv.off);   /* 검수 🟡6: 밝은 것 하나 — 두 곳 더 = 마이크 · 문장과 달라요 = 원어민 · 다 말했어요 = 다음 */look(fill?'fill':'done');rl.textContent=c&&c.all?'한 번 더 말하기':'다시 말하기'};
 const eLook=()=>{if(EP&&!EP.v&&mic)micDone()};

 /* 한 번 말하기: 「말해요」(내 아바타 고리 sec) → 녹음 → 멈춤. 돌려줌 {buf,cut,heardT} | {buf:null} | null(판 끝) */
 let micPress=null,panelPress=null;
 async function speakOnce(q,sec){
  for(;;){
   const my0=++tok;ph('cue');look('cue');natB.classList.remove('hi');root.style.setProperty('--cd',sec+'s');box.className='wdRec rlRec cmpOff';rl.textContent='말해요';note.textContent='';skipB.hidden=true;myB.disabled=true;
   band('speak',q.speakBand,q.speakSub);scene('cue');stage.sfx('tick');vib(15);stage.glow(null);
   const intr=await new Promise(r=>{panelPress=k=>r({nat:k});stage.wait(sec).then(ok=>r(ok?'go':'abort'))});panelPress=null;
   if(intr==='abort'||stage.aborted)return null;
   if(intr.nat){if(!await natAgain(q,intr.nat))return null;sec=.5;continue}
   // 녹음
   ph('rec');look('on');mb.setAttribute('aria-label','멈추기');rl.innerHTML='<i class="wdRecDot"></i>녹음 중';box.className='wdRec rlRec cmpOff recing';scene('rec');recM={open:false,ch:0};
   stage.glow('me');leftBar(q.wait);mic.tape.start();const cap=asrOn()?A.listen({rec:true,clock:now,want:q.want}):null;
   lvBars.length=0;avRec(0);
   let moved=false;const r=await new Promise(res=>{let heardT=-1,first=-1,lastV=0,lastPush=0,peak=0;const tS=now(),pt0=performance.now(),VTH=.018;
    micPress=()=>{if(performance.now()-pt0>1500)res({stop:true})};panelPress=k=>res({nat:k});
    const loop=()=>{if(tok!==my0)return;if(stage.aborted)return res(null);const v=level(),t=now(),pt=performance.now();peak=Math.max(peak,v);
     if(!stage.paused&&pt-lastPush>=50){lvBars.push(peak<.006?0:Math.min(1,Math.sqrt(peak/.2)));if(lvBars[lvBars.length-1]>0)moved=true;if(lvBars.length>200)lvBars.splice(0,100);mb.style.setProperty('--lv',lvBars[lvBars.length-1].toFixed(2));avRec(lvBars[lvBars.length-1]);peak=0;lastPush=pt}
     if(v>VTH){if(heardT<0)heardT=t;if(first<0){first=t;leftBar(q.max)}lastV=t}
     if(heardT>=0&&t-lastV>=1.5){if(lastV-heardT>=.25)return res({stop:true});heardT=-1}
     if(first<0&&t-tS>=q.wait)return res({stop:true,none:true});
     if(first>=0&&t-first>=q.max)return res({stop:true,cut:t-lastV<.35});
     requestAnimationFrame(loop)};requestAnimationFrame(loop)});
   micPress=panelPress=null;tok++;left.classList.remove('run');box.classList.remove('recing');mb.setAttribute('aria-label','다시 말하기');avE.me.el.style.removeProperty('--lv');avE.me.el.dataset.m='shut';
   if(r===null){mic.tape.stop();if(cap)cap.stop();return null}
   if(r.nat){mic.tape.stop();if(cap)cap.stop();if(!await natAgain(q,r.nat))return null;sec=.5;continue}
   const tb=mic.tape.stop(),buf=r.none?null:tb;stage.glow(null);stage.sfx('tick');   /* 첫소리가 없었으면(문턱 아래 잡음만) 안 들림 · 녹음 끝 「톡」(§6) */
   let asr=null,ck=null;if(cap){if(buf){const tx=await cap.final(1200);if(stage.aborted){cap.stop();return null}
     const oth=q.asrO&&A.judge(tx,q.asrO).kind==='ok';
     if(q.ckI){ck=A.guCheck(tx,q.ckI);ck.other=oth;asr=ck.all?'ok':oth?'other':null}   /* 12-21: 구문이 다 맞아야 「알아들음」 */
     else asr=A.judge(tx,q.asrT).kind==='ok'?'ok':oth?'other':null}cap.stop()}
   return {buf,cut:!!r.cut,asr,moved,ck}}}
 /* 「🔊 들어 보기」(내 말풍선 · kind 'me') · 상대 아바타 · 상대 말풍선 누름('ot'): 녹음을 버리고 → 그 원어민 소리 → 끝 +0.2초에 다시 「말해요」 */
 async function natAgain(q,kind){ph('nat');look('wait');rl.textContent='';box.className='wdRec rlRec cmpOff';handOff();
  const ot=kind==='ot',x=ot?q.other:q.mine;q.hear(kind);band('listen',ot?q.otBand:'들어요',ot||q.step==='echo'?'':'내가 할 말 · 원어민');scene(ot?'otL':'natMe');
  const T=now()+.1,ok=await listenLine(x,T)&&!!await at(T+x.sp.b+.2);q.heard();scene('turn');return ok}
 /* 누를 곳: 단추 → 그 단추 · 말풍선 → 그 말풍선 줄 · 따라 화면 → 그 문장 · 상대 아바타 → 상대 줄. 내 차례 = 위 natAgain · 맞대 보기(done) = 그 소리만 */
 const tapKind=e=>{const b=e.target.closest('.rlHear'),bb=e.target.closest('.rlB'),av=e.target.closest('.rlAv.pa');
  return {b,kind:b?b.dataset.h:av?'ot':bb?(bb.classList.contains('pa')?'ot':'me'):say.classList.contains('one')&&e.currentTarget===say?'me':null}};
 function onTap(e){if(!BAR)return;
  if(st==='play'&&EP&&!EP.v&&!e.target.closest('.ckOn')&&(e.target.closest('.guB')||tapKind(e).kind)){e.preventDefault();const t=e.target,ct=e.currentTarget;stage.audio.stop();EP.act=()=>onTap({target:t,currentTarget:ct,preventDefault(){}});EP.r('tap');return}   /* 12-21 검수 🟡7: 판정이 뜬 순간부터 받음 — 내 소리를 멈추고 누른 것을 틂 */
  if(e.target.closest('.ckOn')){e.preventDefault();asrTurnOn();return}
  const gb=e.target.closest('.guB');if(gb&&PN&&PN.cv.ck&&st==='done'&&/\b[nht]\b/.test(gb.className)){e.preventDefault();playGu(gb);return}   /* 12-21: 빈칸 = 그 구문만 원어민 소리 */
  const {b,kind}=tapKind(e);
  if(!kind||kind==='ot'&&!BAR.otOk())return;if(b)e.preventDefault();
  if(panelPress){panelPress(kind);return}
  if(st==='done'){stage.audio.stop();const x=kind==='ot'?BAR.other:BAR.mine,h=playNat(x);if(kind==='ot')BAR.otN++;else BAR.q.natN++;
   scene(kind==='ot'?'otL':'natMe');avTalk(kind==='ot'?'pa':'me',x.buf,h.when);h.end.then(()=>{if(st==='done'){avStill();scene('done')}});if(b){b.classList.add('snd');h.end.then(()=>b.classList.remove('snd'))}}}
 say.addEventListener('pointerdown',onTap);root.querySelector('.rlStg').addEventListener('pointerdown',onTap);
 /* 12-21 빈칸 소리: 그 구문이 든 덩어리 소리 파일에서 [시작, 끝] 구간만(소리 담당 gu_time · 자르기만 · 빠르기 그대로) · 시각이 없으면 덩어리 전체 · 덩어리 파일이 없으면 문장 */
 const ckBuf={};
 const cutBuf=(b,s,e)=>{const sr=b.sampleRate,a=Math.max(0,Math.round(s*sr)),z=Math.min(b.length,Math.round(e*sr));if(z-a<sr*.05)return b;const o=ac.createBuffer(b.numberOfChannels,z-a,sr);for(let c=0;c<b.numberOfChannels;c++)o.getChannelData(c).set(b.getChannelData(c).subarray(a,z));return o};
 function playGu(el){const i=+el.dataset.i,g=PN.gi.gus[i],p=L.sent(BAR.key)[BAR.line],c=p&&p.chunks[g.ci],id=c&&c.audio;stage.audio.stop();
  el.classList.remove('prs');void el.offsetWidth;el.classList.add('prs');vib(10);
  const go2=b=>{if(st!=='done')return;const h=stage.audio.playBuf(b,{when:now()+.03,glow:false});heard++;el.classList.add('snd');scene('natMe');avTalk('me',b,h.when);h.end.then(()=>{el.classList.remove('snd');if(st==='done'){avStill();scene('done')}})};
  (id?(ckBuf[id]||(ckBuf[id]=stage.audio.load(id))):Promise.reject()).then(b=>go2(g.ck?cutBuf(b,g.ck[0]/1000,g.ck[1]/1000):b),()=>go2(g.sn?cutBuf(BAR.mine.buf,g.sn[0]/1000,g.sn[1]/1000):BAR.mine.buf))}
 /* 12-20 켜기 칸의 「켜기」: 알아듣기를 켜고 모델을 받음(진행은 그 칸에) · 마이크는 알아듣기용으로 한 번 더 엶(판 끝에 닫음) */
 let onBusy=false;
 async function asrTurnOn(){if(!A||onBusy||!mic)return;onBusy=true;A.setPref('on');let ok=true;
  if(!asrWant){ok=await A.micOpen();if(ok)asrWant=true}
  if(!ok){A.setPref('off');onBusy=false;const e=say.querySelector('.guOn p');if(e)e.textContent='마이크를 쓸 수 없어요';return}
  offTick();A.load(offTick).then(()=>{onBusy=false;offTick()})}
 function offTick(){if(!A||!PN||!PN.cv.off)return;const e=say.querySelector('.guOn');if(!e)return;
  const h=A.guOffHtml(asrWant);if(!h){panel(PN.x,PN.cv);return}const d=document.createElement('div');d.innerHTML=h;e.replaceWith(d.firstChild);fitPn()}
 /* 짝 듣기 · 건너뛴 뒤: 원어민 내 줄 한 번(짝이 내 역할 소품 · 구문이 차례로 보라) */
 async function natLine(x){ph('listen');look('wait');box.className='wdRec rlRec cmpOff';handOff();rl.textContent='';band('listen','원어민 소리','내가 할 말');scene('natMe');eLook();const ok=await listenLine(x,now()+.3);scene('done');return ok}
 /* 12-21 검수 🟡7: 내 소리 중(판정이 뜬 뒤) 원어민 ▶ · 내 소리 ▶ = 내 소리를 멈추고 그것(뒤따르는 click 은 0.5초 막음) */
 let actT=0;
 for(const b of [natB,myB])b.addEventListener('pointerdown',()=>{if(st==='play'&&EP&&!EP.v&&!b.disabled){stage.audio.stop();actT=performance.now();EP.act=()=>b.onclick&&b.onclick(true);EP.r('tap')}});
 mb.addEventListener('pointerdown',e=>{e.preventDefault();if(EP&&!EP.v&&mic&&(st==='play'||st==='listen')){EP.r('redo');return}if(st==='rec'&&micPress)micPress();else if((st==='done'||st==='quiet')&&micPress)micPress()});

 /* 내 소리 저절로(녹음 멈춤 +0.3초) — 내 아바타가 말하는 쪽(연두) · 「내 소리」 원이 소리 나는 동안 차 있음 */
 let myPlaying=null;
 async function playMine(buf,bandSub){ph('play');look('play');box.className='wdRec rlRec myPlay';rl.textContent='';note.textContent='';band('review','내 소리 듣는 중',bandSub||'');myB.disabled=false;
  eLook();const w=p=>EP?Promise.race([p,EP.p]):p;scene('mine');
  if(!await w(stage.wait(.3)))return false;if(EP&&EP.v)return true;const h=stage.audio.playBuf(buf,{when:now()+.03,wave:false,glow:false});myPlaying=h;avTalk('me',buf,h.when);myB.classList.add('snd');
  await w(Promise.race([h.end,stage.wait(1e5)]));myB.classList.remove('snd');avStill();if(PN&&PN.cv.ck&&PN.cv.ck.all)avSet('me',{mouth:'smile',cls:'',col:'m',nm:null,ch:''});else scene('done');myPlaying=null;return !stage.aborted}
 /* 안 들림: 테두리만 마이크(녹음 중 꽉 찬 것과 다름) + 「눌러서 다시」 · 두 번째부터 「건너뛰기」 단추(→ 맞대 보기) · 들어 보기 · 다시도 받음 */
 /* 12-20 검수 🟡6: 뜻 보고 · 기억해서의 첫 조용함 = 「생각이 안 나면 🔊 들어 보기」 + 들어 보기 단추 한 번 밝게(물결 없음) · 마이크 탓 글은 소리 막대가 전혀 안 움직였을 때만 */
 function quietWait(q,n,moved){ph('quiet');look('redo');box.className='wdRec rlRec cmpOff quiet';rl.textContent='안 들렸어요 · 눌러서 다시';band('speak',q.speakBand,q.speakSub);scene('turn');
  if(PN&&q.step==='echo')panel(q.mine,{quiet:true});   /* 따라(판정 화면) = 「소리가 안 들렸어요」 · 문장은 흰 글 그대로 */
  const hint=q.step!=='echo'&&n===1;if(hint){note.innerHTML='생각이 안 나면 '+SPK+' 들어 보기';const hb=say.querySelector('.rlHear.me');if(hb){hb.classList.remove('flash');void hb.offsetWidth;hb.classList.add('flash')}}else note.textContent=moved||PN?'':'마이크 가까이에서 말해요';
  skipB.hidden=n<2;skipB.classList.add('big');
  return new Promise(r=>{const t0=performance.now();let d=false;const end=v=>{if(d)return;d=true;micPress=panelPress=null;skipB.onclick=null;r(v)};
   micPress=()=>{if(performance.now()-t0>300)end('redo')};panelPress=k=>end({nat:k});skipB.onclick=()=>end('skip');stage.wait(1e5).then(()=>end(null))})}
 /* 끝: 다시 말하기 · 원어민 ▶ / 내 소리 ▶(도구 줄) · 「다음 ›」(열림) → 'next' | 'redo' */
 function doneWait(q,buf,nextLabel,cutNote,soft,act){ph('done');box.className='wdRec rlRec';stage.glow(null);go.classList.toggle('soft',!!soft);   /* soft = 알아듣기가 구문을 다 못 맞힘(「다음 ›」은 그래도 열림 · 테두리만) */
  if(mic){micDone();myB.disabled=!buf}else{look('off');rl.textContent='마이크를 쓸 수 없어요';myB.disabled=true}
  note.textContent=!mic?'듣기만 해도 돼요':'';   /* 검수 🟡5: 잘림 안내는 판정 한마디 줄 · 말풍선 위로 */skipB.hidden=true;skipB.classList.remove('big');
  if(!mic)band('review','다시 들어 봐요','');else if(buf)band('review','내 소리','번갈아 들어 봐요');else band('review','들어 봤어요','다시 말해 봐도 돼요');
  const lit=(b,h)=>{b.classList.add('snd');h.end.then(()=>b.classList.remove('snd'))};
  natB.onclick=ev=>{if(st!=='done'||ev!==true&&performance.now()-actT<500)return;stage.audio.stop();const h=playNat(q.nat);lit(natB,h);q.natN++;scene('natMe');avTalk('me',q.nat.buf,h.when);follow(h,q.nat);h.end.then(()=>{if(st==='done'){avStill();scene('done')}})};
  myB.onclick=ev=>{if(st!=='done'||!buf||ev!==true&&performance.now()-actT<500)return;stage.audio.stop();const h=stage.audio.playBuf(buf,{when:now()+.03,wave:false,glow:false});lit(myB,h);q.myN++;scene('mine');avTalk('me',buf,h.when);h.end.then(()=>{if(st==='done'){avStill();scene('done')}})};
  const t0=performance.now();if(act)act();   /* 🟡7: 내 소리 중에 누른 것(빈칸 · 원어민 · 상대 얼굴 · 내 소리) */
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
  const ckI=CHK?giOf(mine):null;if(ckI)row.ck={of:ckI.gus.length,n:[],okAt:null};let cv=null,lastMk=null;   /* 12-21: 녹음마다 말한 구문 수 · 처음 다 맞은 녹음 번호 */
  /* 말 판: base 'pre'(상대가 말함) | 'turn'(내 차례 · 상대 .38) | 'answer'(맞대 보기) · otOn = 상대 소리가 나는 중 */
  let base='pre',otOn=false,replied=!!opt.solo,ans=null;
  const HEAR_ME='<button type="button" class="rlHear me" data-h="me">'+SPK+'들어 보기</button>';   /* 「🔊 다시」(상대 줄)는 상대 아바타 · 상대 말풍선 누름으로 */
  const slotH=x=>'<div class="rlSlot">'+x.ck.map(c=>'<i style="width:'+Math.max(18,[...c].length*12)+'px"></i>').join('')+'</div>';
  const meIdle=()=>bub('me','idle','<div class="q">· · ·</div>');
  const otB=(mode,sound,hide)=>bub('pa',mode,sound?'<div class="k s">소리만 들어요</div>':hide?'<div class="k">'+esc(other.ko)+'</div>':bodyText(other,false),sound?' wide':'');   /* hide = 내 차례: 상대 일본어 숨김 · 뜻만(12-20 검수 🟡3) · 맞대 보기에서 다시 보임 */
  const meCue=()=>bub('me','act',free?'<div class="q">· · ·</div><div class="k s">글 없이, 기억해서</div>':slotH(mine)+'<div class="k big">'+esc(mine.ko)+'</div>','',HEAR_ME);
  const meAns=()=>bub('me','act',(ans&&ans.cut?ans.cut:'')+(ans&&ans.chip?ans.chip:'')+bodyText(mine,true)+(ans?ans.oops:''));
  const pair=(a,b)=>first?duo(a,b):duo(b,a);   /* 말풍선 순서 = 대화 순서(pa 가 위) · a = 내 말풍선 */
  const draw=()=>{if(echo)return;
   if(base==='pre')pair(meIdle(),otB('act',free,false));
   else if(base==='turn')pair(meCue(),first?'':otB(otOn?'act':'dim',free,!otOn));   /* 내가 먼저: 상대 「기다려요」 말풍선 없음(상대 아바타가 흐림) */
   else if(!PN)pair(meAns(),first&&!replied&&!otOn?'':otB(otOn?'act':'',false,false))};   /* 판정 화면(시안 B)이 떠 있으면 그대로 */
  const q={step,speakBand:echo?'따라 말해요':rName+' → '+role.me,speakSub:echo?'방금 들은 이 문장':'',wait:free?7:5,max:Math.max(4,Math.min(7,ln*2+1)),
   mine,other,nat:mine,natN:0,myN:0,asrT:aT,asrO:echo?null:aO,otBand:iGa(oName)+' '+other.role.ot,ckI,want:{jp:mine.jp,chunks:mine.ck,other:other.jp},
   hear(kind){if(kind==='me'&&free&&base==='turn')row.help=true;if(kind==='ot'){otOn=true;draw()}},heard(){if(otOn){otOn=false;draw()}}};
  /* 무대 꼴(role_avatar §2 · §3): 따라 = 원어민(짝)이 그 줄 역할 소품 · 나는 평상복 / 역할 놀이 = 나 = 내 줄 역할 소품 · 짝 = 상대 역할 소품 */
  const myLook=lookOf(x,line),otLook=lookOf(x,line==='pa'?'me':'pa');
  const sc=echo?{echo:true,paLook:otLook,paNm:esc(oName),paAct:esc(other.role.ot),meLook:myLook,meNm:esc(rName),nextT:'다음은 나 · 따라',turnT:'내 차례 · 따라 말해요'}   /* 12-21 검수 🟡2: 따라도 왼쪽 = 상대 · 오른쪽 = 나(그 줄 역할 차림) */
   :{echo:false,paLook:otLook,paNm:esc(oName),paAct:esc(other.role.ot),meLook:myLook,meNm:esc(rName),nextT:'다음은 나',turnT:'내 차례 · '+esc(role.me)};
  BAR={n,step,line,key:x.key,nextAt:0,mine,other,q,sc,otN:0,otOk:()=>!echo&&!(first&&!replied)};ph('look');dbg.bar=n;dbg.step=step;dbg.line=line;dbg.key=x.key;root.dataset.bar=n;root.dataset.step=step;root.dataset.line=line;
  ladder(echo?0:step==='mean'?1:2,!!opt.past);PV=echo?'':pvH(x.key);handIdle();lock('다음 ›');fold(false);PN=null;scene(first?'turn':'otL');
  const nm=role.named?'('+role.name+')':'',echoTag=line==='me'?'내가 할 말'+nm:otName(role)+'의 말';
  /* 기다림(상대 말 뒤 · 내가 먼저 마디 앞): 이 사이 들어 보기 · 다시를 누르면 그 소리 */
  const waitOr=sec=>new Promise(r=>{panelPress=k=>r(k);stage.wait(Math.max(0,sec)).then(ok=>r(ok?'go':null))}).then(v=>{panelPress=null;return v});
  let T=now()+(opt.lead==null?.6:opt.lead),pre='go';
  // ① 듣기(따라 · 상대가 먼저)
  if(echo){one(mine,echoTag,line==='pa');band('listen','들어요',opt.sub||'');rl.textContent='';scene('natMe');   /* 검수 🔴1: 「기다려요」 글 없음 · 마이크는 흐리게만 */if(!await listenLine(mine,T))return null;scene('turn');if(!await at(T+mine.sp.b+.5))return null}
  else if(!first){draw();band('listen',q.otBand,'');rl.textContent='';scene('otL');if(!await listenLine(other,T))return null;
   base='turn';draw();scene('turn');band('speak',q.speakBand,'');ph('look');pre=await waitOr(T+out+other.sp.b+(free?.6:1.2)-now())}
  else{base='turn';draw();scene('turn');band('speak',q.speakBand,'');pre=await waitOr(1.5)}
  if(!pre)return null;
  if(pre!=='go'&&!await natAgain(q,pre))return null;
  // ② ~ ⑥ 말하기(다시 말하기 · 안 들림이면 되풀이) → 맞대 보기
  let res=null,sec=.5,quietN=0;
  for(;;){let r=null;
   if(echo&&CHK&&PN&&!PN.cv.rec)panel(mine,{rec:lastMk});   /* 따라 · 다시 말하기: 판정 화면 그대로 「듣고 있어요」 + 지난번 빈칸 옅은 점선 */
   if(mic){r=await speakOnce(q,sec);if(!r)return null;row.tries++;
    if(!r.buf){quietN++;row.quiet++;const v=await quietWait(q,quietN,r.moved);if(!v)return null;
     if(v.nat){if(!await natAgain(q,v.nat))return null;sec=.5;continue}
     if(v==='redo'){sec=.4;continue}
     row.skip=true;r=null}   /* 건너뛰기 → 맞대 보기(정답 글 · 원어민 소리) */
    else{quietN=0;res=r;row.spoke=true;row.cut=r.cut;row.recs=(row.recs||0)+1;if(r.asr)row.asr=row.asr==='ok'?'ok':r.asr;if(row.recs===1&&r.asr==='ok')row.asrFirst=true;
     if(r.ck&&row.ck){row.ck.n.push(r.ck.n);if(r.ck.all&&row.ck.okAt==null)row.ck.okAt=row.ck.n.length}}}
   cv=!ckI||!r||!r.buf?null:r.ck?{ck:r.ck,k:row.ck.n.length,fails:row.ck.n.filter(v=>v<row.ck.of).length,sound:r.moved,tip:!r.ck.all&&A.once('ckTip'),stamp:r.ck.all,other:r.ck.other?oName:null,cut:r.cut}:{off:true,cut:r.cut};   /* k = 몇 번째 녹음 · fails = 다 못 맞힌 녹음 수 */
   // ④ 맞대 보기: 내가 할 말이었던 문장(+0.15초) → 내 소리 저절로(+0.3초) → 원어민 내 줄(짝 듣기) → (내가 먼저 마디 첫 번) 원어민이 대답
   if(!await stage.wait(.15))return null;
   ans=r&&!echo?{chip:r.asr==='ok'?'<span class="rlOk">✓ 알아들었어요</span>':'',oops:r.asr==='other'?'<div class="rlOops">↺ 방금 건 '+esc(oName)+' 말 같아요<br>'+esc(role.name?ro(role.name)+' '+role.me:role.me)+'</div>':'',cut:r.cut?'<div class="rlCut">끝이 잘렸을 수 있어요 · 괜찮으면 다음</div>':''}:null;   /* 검수 🟡5: 잘림 안내는 위(말풍선 첫 줄) */
   base='answer';otOn=false;fold(true);PN=null;scene('done');
   if(cv){const v=panel(mine,cv);if(cv.ck){reveal(v);lastMk=cv.ck.marks}}else{draw();if(echo&&r&&r.cut){const c=say.querySelector('.rlCut');if(!c)say.insertAdjacentHTML('afterbegin','<div class="rlCut">끝이 잘렸을 수 있어요 · 괜찮으면 다음</div>')}}const buf=r&&r.buf;   /* 12-21 S9 = 시안 B 판정 화면 · 그 밖 = 내 말풍선(정답 글) + 상대 말풍선 */
   const miss=!!(cv&&cv.ck&&!cv.ck.all),give=miss&&PN&&PN.v&&PN.v.give,nl=miss&&opt.next==='다 했어요 ›'?'다음 ›':opt.next,soft=miss&&!give||!!(cv&&cv.off&&A.guOffHtml(asrWant));   /* 켜기 전도 마이크가 주 단추(§4) */   /* §4: 못 맞혔으면 다음 = 테두리 · 세 번째 실패부터 꽉 찬 단추 */
   if(cv)cv.stamp=false;
   EP=cv&&cv.ck?early(nl,soft):null;
   if(buf&&!await playMine(buf,echo?'':'이 문장을 말했나요?'))return null;
   if(!(EP&&EP.v)&&(echo?mic&&!buf:true)&&!await natLine(mine))return null;
   if(!(EP&&EP.v)&&first&&!replied){replied=true;otOn=true;draw();look('wait');box.className='wdRec rlRec cmpOff';rl.textContent='';handOff();band('listen',q.otBand,'');eLook();scene('otL');
    if(!await listenLine(other,now()+.4))return null;otOn=false;draw();scene('done')}
   let v;
   if(EP&&EP.v&&EP.v!=='tap'){v=EP.v;EP=null;go.onclick=null;stage.audio.stop();avStill();stage.glow(null);root.classList.remove('snd');if(otOn){otOn=false;draw()}box.className='wdRec rlRec';if(v==='redo')lock(nl)}
   else{const act=EP&&EP.act;if(act){avStill();stage.glow(null);root.classList.remove('snd');if(otOn){otOn=false;draw()}}EP=null;v=await doneWait(q,buf,nl,r&&r.cut,soft,act)}
   if(!v)return null;if(v==='next')break;sec=.4;
   if(cv){cv=null;if(!echo){base='turn';fold(false);PN=null;draw()}}}   /* 다시 말할 땐 지난 판정을 걷고 · 뜻 보고 · 기억해서는 내 문장을 다시 가림(🟡3) · 따라는 판정 화면에서 「듣고 있어요」 */
  row.ms=Math.round(performance.now()-t0);nextMs.push(BAR.nextAt?Math.round(performance.now()-BAR.nextAt):null);row.nat=q.natN;row.my=q.myN;row.ot=BAR.otN;
  stage.audio.stop();avStill();
  if(res)(line==='pa'?askRecs:myRecs).push({key:x.key,bar:n,hint:echo?'text':step==='mean'?'mean':row.help?'heard':null,ok:true,said:res.asr==='ok',buf:res.buf,step});   /* said = 말을 알아들음(소리만 잡힌 것과 다름) */
  rows.push(row);return row}

 // ── 카드(창 안을 덮음 · 「시작 ›」 0.4초 잠금 · 역할 카드는 소품이 건너간 뒤 +0.4초) ──
 const chipV=(side,v)=>'<span class="rlVerb '+side+'">'+esc(v)+'</span>';
 const cbub=(side,who,body)=>'<div class="rlB '+side+' act"><div class="who">'+who+'</div>'+body+'</div>';   /* 시작 카드 말풍선(이름 + 동사) */
 /* 12-20 모든 장: 카드 제목 · 설명 글이 두 줄이 되면(긴 역할 이름 「여관 주인」 · 「유키 엄마」) 글자를 1px 씩 줄임(최대 3번) */
 const fitLine=el=>{for(const e of el.querySelectorAll('h1,p')){e.style.fontSize='';let fs=parseFloat(getComputedStyle(e).fontSize),k=0;
  const n=()=>{const r=document.createRange();r.selectNodeContents(e);return new Set([...r.getClientRects()].filter(x=>x.width>1).map(x=>Math.round(x.top+x.height/2))).size};while(k<3&&n()>1){fs-=1;e.style.fontSize=fs+'px';k++}}};
 /* 역할 카드 무대(role_avatar §4 시안 A): 아바타 128 · 이름표 + 칩(① 물어봐요 · ② 대답해요) · 말풍선 · 일본어 없음. s = {pa:{look,nm,ch}, me:{…}} */
 const noProp=l=>!l||l==='일상';   /* 12-21 검수 🟡3: 소품 없는 장 = 역할 이름 칩을 얼굴에 붙임(역할 바꿈 땐 칩이 자리를 옮김 · 날아가는 소품 없음) */
 const cardStg=s=>'<div class="rlCs">'+['pa','me'].map(w=>'<div class="rlCa '+w+'"><div class="rlCf">'+svgOf(w,s[w].look,'shut')+(noProp(s.pa.look)&&noProp(s.me.look)&&s[w].rn&&!/^ps-/.test(key)?'<span class="rlCr '+w+'">'+s[w].rn+'</span>':'')+'</div><div class="rlTg"><span class="rlNm">'+s[w].nm+'</span>'+s[w].ch+'</div></div>').join('')+'</div>';
 /* 역할 바꿈 움직임(§4): 0~600ms 소품(+ 역할 이름 칩)이 호를 따라 건너감(높이 70 · 맞은편은 아래로 46) · 300ms 쯤 사람 쪽은 빈 옷 · 600ms 착지(1.15 → 1 · 120ms) + 테 밝게(1 → 1.5 → 1 · 200ms)
    fr · to = {pa:꼴, me:꼴, paN, meN(날아가는 이름)} · 누르면 끝 상태로 바로 · 돌려줌 = 끝나는 시각(performance) */
 let cardFx=null;
 function cardAnim(fr,to){const cs=cardEl.querySelector('.rlCs');if(!cs||!AVL)return 0;
  if(noProp(fr.pa)&&noProp(fr.me)&&noProp(to.pa)&&noProp(to.me)){const cr=[...cs.querySelectorAll('.rlCr')],a=cs.querySelector('.rlCa.pa .rlCf'),b=cs.querySelector('.rlCa.me .rlCf');if(!cr.length||!a||!b)return 0;
   const d=b.getBoundingClientRect().left-a.getBoundingClientRect().left,an=cr.map(c=>c.animate([{transform:'translateX('+(c.classList.contains('pa')?d:-d)+'px)'},{transform:'none'}],{duration:500,easing:'cubic-bezier(.45,0,.4,1)',fill:'backwards'}));
   cardFx={skip(){an.forEach(x=>{try{x.finish()}catch(e){}});return performance.now()}};return performance.now()+500}   /* 소품 없는 장: 역할 이름 칩만 곧게 자리를 바꿈 */
  const fc={pa:cs.querySelector('.rlCa.pa .rlCf'),me:cs.querySelector('.rlCa.me .rlCf')},moves=[];
  for(const w of ['pa','me'])if(fr[w]!==to[w])moves.push({w,src:['pa','me'].find(v=>v!==w&&fr[v]===to[w]),look:to[w],nm:to[w+'N']});
  if(!moves.length)return 0;
  for(const m of moves)fc[m.w].innerHTML=svgOf(m.w,to[m.w],'shut',false);
  const box=cs.getBoundingClientRect(),c=e=>{const b=e.getBoundingClientRect();return {x:b.left-box.left,y:b.top-box.top,s:b.width}},anims=[],tags=[...cs.querySelectorAll('.rlTg')];
  let done=false;
  const land=()=>{if(done)return;done=true;anims.forEach(a=>{try{a.cancel()}catch(e){}});cs.querySelectorAll('.rlFly').forEach(f=>f.remove());
   for(const m of moves){fc[m.w].innerHTML=svgOf(m.w,m.look,'shut');fc[m.w].animate([{transform:'scale(1.15)'},{transform:'scale(1)'}],{duration:120,easing:'cubic-bezier(.2,.8,.2,1)'});fc[m.w].animate([{filter:'brightness(1)'},{filter:'brightness(1.5)'},{filter:'brightness(1)'}],{duration:200})}
   tags.forEach(t=>t.style.opacity='')};
  tags.forEach(t=>{t.style.opacity='0';anims.push(t.animate([{opacity:0},{opacity:0,offset:.85},{opacity:1}],{duration:700,fill:'forwards'}))});
  moves.forEach((m,k)=>{const d=c(fc[m.w]),s=m.src?c(fc[m.src]):d,f=document.createElement('div');f.className='rlFly';
   f.style.cssText='left:'+s.x+'px;top:'+s.y+'px;width:'+s.s+'px;height:'+s.s+'px';f.innerHTML=AVL.prop(m.look)+(m.nm?'<span class="rlChip '+(m.w==='me'?'m':'v')+'">'+m.nm+'</span>':'');cs.append(f);
   const dx=d.x-s.x,dy=d.y-s.y,h=m.src?(k?-46:70):0,kf=[0,.25,.5,.75,1].map(t=>({transform:'translate('+(dx*t).toFixed(1)+'px,'+(dy*t-h*4*t*(1-t)).toFixed(1)+'px) rotate('+(m.src?-6*Math.sin(Math.PI*t):0).toFixed(1)+'deg)',opacity:m.src?1:t}));
   anims.push(f.animate(kf,{duration:600,easing:'cubic-bezier(.45,0,.4,1)',fill:'forwards'}))});
  const tm=setTimeout(land,600);cardFx={skip(){clearTimeout(tm);land();return performance.now()}};return performance.now()+600}
 async function card(html,anim){ph('card');root.classList.add('card');fold(false);PN=null;root.dataset.cardT=Math.round(performance.now());go.classList.remove('soft');ladder(null);cardEl.innerHTML=html;fitCk(cardEl);fitLine(cardEl);band(null);stage.glow(null);
  const t0=performance.now();let endAt=anim?cardAnim(anim.fr,anim.to):0;   /* 「시작 ›」 = 움직임 끝 +0.4초(합 1.0초) · 움직임 없으면 0.4초 */
  const skip=e=>{if(cardFx&&endAt>performance.now()){endAt=cardFx.skip()}};cardEl.addEventListener('pointerdown',skip);
  const ok=await press('시작 ›',()=>Math.max(t0+400,endAt+400));cardEl.removeEventListener('pointerdown',skip);cardFx=null;if(!ok||stage.aborted)return false;cardMs.push(Math.round(performance.now()-t0));
  root.classList.remove('card');cardEl.innerHTML='';lock('다음 ›');return true}
 const R0=D.pa.role,M0=D.me.role,scn=(L.sent(key).scene||{}).name||'';
 const startCard=()=>'<div class="ct">역할 대화'+(scn?' · '+esc(scn):'')+'</div><h1>오늘 대화, <em>둘 다</em> 말해 봐요</h1><div class="flow">'+pvH(key)
  +cbub('pa',esc(otName(R0))+chipV('pa',R0.ot),'<div class="j jp" lang="ja">'+ckH(D.pa)+'</div><div class="k">'+esc(D.pa.ko)+'</div>')
  +cbub('me',esc(meName(M0))+chipV('me',M0.me),'<div class="j jp" lang="ja">'+ckH(D.me)+'</div><div class="k">'+esc(D.me.ko)+'</div>')+'</div><p class="sm">듣고 따라 → 뜻 보고 → 기억해서</p>';
 const ch2=(c,t)=>'<span class="rlChip '+c+'">'+esc(t)+'</span>';
 /* 역할 카드 ①(따라 → 역할 놀이 · 나 = pa 쪽): 따라 2/2 에서 짝이 쓰던 pa 소품이 나에게 건너옴 · 짝은 내 줄 소품 */
 const role1=fst=>({html:'<div class="ct">'+(rows.some(r=>r.spoke)?'✓ ':'')+'따라 말하기 끝 · 이제 역할 놀이</div><h1>'+(fst?'내 역할: <em>'+esc(otName(R0))+'</em>':'이번엔 <em>내가 '+esc(otName(R0))+'</em>')+'</h1><p>내가 먼저 '+esc(R0.me)+' → '+esc(iGa(M0.name||'상대'))+' '+esc(M0.ot)+'</p>'
  +cardStg({pa:{look:lookOf(D,'me'),nm:esc(M0.name||'상대')+' · 원어민',ch:ch2('ov','② '+M0.ot),rn:esc(M0.name||'')},me:{look:lookOf(D,'pa'),nm:esc(meName(R0)),ch:ch2('om','① '+R0.me),rn:esc(R0.name||'')}})
  +(M0.name?'<p class="sm">'+esc(M0.name)+' 차례는 원어민이 해요</p>':''),   /* 검수 v2: 01-03 · 01-04 「김 씨」 = 나 → 이번엔 원어민이 한다고 한 줄 */
  anim:null});   /* 12-21 검수 🟡2: 따라 2/2 무대가 이미 이 차림(왼쪽 상대 · 오른쪽 나) → 건너갈 것 없음 */
 /* how: 'free' = 글 없이 기억해서 · 'both' = 뜻 보고 → 기억해서(2일차 밀린 말 · 틀린 말 · 12-20 검수 🟡5) · 그 밖 = 내가 … · swap = 역할 바꾸기(두 소품이 엇갈려 건너감) */
 const role2=(x,tag,how,fst,swap)=>{const a=x.pa.role,b=x.me.role,to={pa:lookOf(x,'pa'),me:lookOf(x,'me'),paN:esc(a.name||''),meN:esc(b.name||'')};
  return {html:'<div class="ct">'+tag+'</div><h1>'+(fst&&b.name?'내 역할: <em>'+esc(b.name)+'</em>':'이번엔 <em>'+(b.name?'내가 '+esc(b.name):'내 차례')+'</em>')+'</h1><p>'+esc(iGa(otName(a)))+' 먼저 '+esc(a.ot)+' → '+(how==='free'?'글 없이 기억해서 '+esc(b.me):how==='both'?'뜻 보고 → 기억해서 '+esc(b.me):'내가 '+esc(b.me))+'</p>'
  +cardStg({pa:{look:to.pa,nm:esc(otName(a))+' · 원어민',ch:ch2('ov','① '+a.ot),rn:esc(a.name||'')},me:{look:to.me,nm:esc(meName(b)),ch:ch2('om','② '+b.me),rn:esc(b.name||'')}}),
  anim:swap?{fr:{pa:to.me,me:to.pa},to}:null}};

 // ── 끝 「통했다」(지금 finale 그대로 · 꼬리표만 역할 이름) · 검수 v2: 2초 · 화면을 누르면 바로 ──
 async function finale(ok,word,sub,fx){
  ph('fin');handIdle();foot.hidden=true;band(null);root.classList.add('fin');fold(false);ladder(null);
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
 /* 검수2 🟡5: 마이크 허락 전이면 「시작」 카드에 한 줄 예고(누르면 폰이 물음) + 「이번엔 마이크 없이」 — 예고 없이 허락 창이 뜨지 않게 */
 const micQ=async()=>{if(mic||micNo)return '';let s='prompt';try{s=(await navigator.permissions.query({name:'microphone'})).state}catch(e){}if(s==='granted')return '';if(s==='denied'){micNo=true;return ''}
  return '<div class="rlMicQ"><p>「시작」을 누르면 폰이 마이크를 물어요 · 내 소리는 이 폰 밖으로 나가지 않아요</p><button type="button" class="rlNoMic"><u>이번엔 마이크 없이</u></button></div>'};
 root.addEventListener('click',e=>{if(!e.target.closest('.rlNoMic'))return;micNo=true;L.micOff=true;const q=root.querySelector('.rlMicQ');if(q)q.innerHTML='<p>이번엔 마이크 없이 해요</p>'});
 // ── 판 ──────────────────────────────────────────────────────
 try{
  stage.line&&stage.line('');
  let n=0;
  if(o.ad){stp.style.display='none';await micGet();if(stage.aborted)return;root.classList.toggle('nomic',!mic);let t=0;
   for(const a of o.ad){adA=a;const x=t?await lineData(a.r):D;root.classList.toggle('solo',!!a.solo);if(!await bar(n++,x,'mean',a.line,{solo:a.solo,next:t===o.ad.length-1?'다 했어요 ›':'다음 ›'}))return;t++;o.onBar(a,rows[rows.length-1])}
   return {ok:true,first:[],reps:heard+rows.filter(r=>r.spoke).length,heard,said:rows.filter(r=>r.spoke).length,rows}}   /* 광고 권: 우리 목소리 상대 → 내 차례(뜻 보고) · solo = 받아 주는 말이 자료에 없음 */
  const both=!!o.pk;   /* 지난 말이 밀린 말 · 틀린 말(core singPlan pk)이면 뜻 보고 한 번 → 기억해서 */
  if(P){const c2=role2(P,o.pk==='miss'?'지난 말 먼저 · 아까 틀린 말':'지난 말 먼저',both?'both':'free',true);if(!await card(c2.html+await micQ(),c2.anim))return;await micGet();if(stage.aborted)return;await pilot();if(stage.aborted)return;
   if(both&&!await bar(n++,P,'mean','me',{past:true,next:'다음 · 기억해서 ›'}))return;
   if(!await bar(n++,P,'free','me',{past:true,next:'다음 · 오늘 말 ›'}))return;
   if(!await card(startCard()))return}
  else{const pk=LIVE._pickNow;LIVE._pickNow=false;if(!pk&&!await card(startCard()+await micQ()))return;await micGet();   /* 12-22 고르기 판 ▶(역할 대화) = 누르면 바로 시작: 시작 카드 없이 */if(stage.aborted)return;await pilot();if(stage.aborted)return}
  root.classList.toggle('nomic',!mic);
  /* 검수 v2 🔴1: 따라 = 내 줄 → 상대 줄. 역할 놀이 첫 마디(나 = pa 쪽)에서 내가 할 말이 가장 최근에 입에 넣은 말이 되게 */
  if(!await bar(n++,D,'echo','me',{sub:'따라 말하기 1/2',next:'다음 ›'}))return;
  if(!await bar(n++,D,'echo','pa',{sub:'따라 말하기 2/2',next:'다음 · 역할 놀이 ›'}))return;
  {const c1=role1(!P);if(!await card(c1.html,c1.anim))return}
  if(!await bar(n++,D,'mean','pa',{lead:.3,next:'다음 · 역할 바꾸기 ›'}))return;
  {const c2=role2(D,'역할 바꾸기','',false,true);if(!await card(c2.html,c2.anim))return}
  if(!await bar(n++,D,'mean','me',{next:'다음 · 기억해서 ›'}))return;
  const fr=await bar(n++,D,'free','me',{next:'다 했어요 ›'});if(!fr)return;
  // 판정(§12-1): 알아듣기 꺼짐 = 기억해서 마디에 녹음 있음 · 켜짐 = 첫 녹음을 알아들음(다시 말하기에서 알아들으면 「다시 붙잡았다」)
  /* 검수 v2: 들어 보기를 쓴 기억해서 마디 = 도움 받음(통과 아님) · 알아듣기 꺼짐 = 판정 글 대신 한 일 그대로 */
  const asrUsed=asrOn()&&rows.some(r=>r.tries),ok=asrUsed?!!fr.asrFirst&&!fr.help:fr.spoke&&!fr.help,caught=asrUsed&&!ok&&fr.asr==='ok';
  const cs=ckSum(rows),ckW=CHK&&asrUsed&&!!cs;   /* 12-20 검수 🟡9: 말 알아듣기 판 = 큰 글은 첫 시도 기준 · 다시 해서 맞혔으면 작게 */
  const fx=ckW&&!ok?(cs.n===cs.m?'다시 해서 다 맞힘':fr.ck&&fr.ck.okAt?'다시 해서 맞힘':''):'';
  const word=ckW?(ok?'통했다':'한 번 더 해 봐요'):asrUsed?(ok?'통했다':caught?'다시 붙잡았다':'한 번 더 해 봐요'):ok?'소리 냈어요':fr.spoke?'들어 봤어요':rows.some(r=>r.spoke)?'한 번 더 해 봐요':'녹음 없이 했어요';   /* 12-23 알아듣기 꺼짐 = 소리만 잡음 → 「말했어요」라 하지 않음 */
  const gap=fr.ck&&fr.ck.n.length?fr.ck.of-fr.ck.n[fr.ck.n.length-1]:0;   /* 12-21 검수 🟡8: 못 맞힌 날 = 사실만(성공 꼬리표 없음) · 마지막 녹음의 빈칸 수 */
  const sub=!fr.spoke?'':word==='한 번 더 해 봐요'?'기억해서 소리 냈어요'+(gap>0?' · '+gap+'곳 남음':''):fr.help?'한 번 듣고, '+(fr.asr==='ok'?'일본어로 '+past(M0.act):'소리 냈어요'):fr.asr==='ok'?'글 없이, 일본어로 '+past(M0.act):'글 없이, 기억해서 소리 냈어요';
  dbg.ph='fin';await finale(ckW?ok:ok||caught,word,sub,fx);if(stage.aborted)return;
  // 돌려주는 값(§13 · g_sing 과 같은 칸)
  const reply=rows.filter(r=>r.line==='me'&&r.step!=='echo'),firstRows=reply.map(r=>({key:r.key,kind:'speak',ok:(asrUsed?r.asr==='ok':r.spoke)&&!r.help,firstTry:true,how:asrUsed?(r.asr==='ok'?'asr':'none'):r.spoke?'self?':'none',hint:r.step==='mean'?'mean':r.help?'heard':null,bar:P&&r.key===pk?0:r.n+1,spoke:mic?r.spoke:null,rt:null,heard:''}));
  const pickRec=(list,k,order)=>{for(const s of order){const m=list.filter(x=>x.key===k&&x.step===s).pop();if(m)return m}return null};
  const meRec=pickRec(myRecs,key,['free','mean','echo']),paRec=pickRec(askRecs,key,['mean','echo']),pastRec=P?pickRec(myRecs,pk,['free','mean']):null;
  const myRec=[pastRec,meRec].filter(Boolean).map(m=>({key:m.key,bar:m.bar,hint:m.hint,ok:true,said:m.said,buf:m.buf}));
  const counts={echo:0,mean:0,free:0,help:0};for(const r of rows)if(r.spoke)counts[r.step==='free'&&r.help?'help':r.step]++;   /* 마디당 1(다시 말하기는 안 셈) · 지난 말 마디도 기억해서로 셈 · 들어 보기를 쓴 기억해서 = help */
  const firstN=firstRows.filter(f=>f.ok).length,secs=Math.round((now()-tStart)*10)/10;
  dbg.res={reps:heard+rows.filter(r=>r.spoke).length,heard,spoke:rows.filter(r=>r.spoke).length,secs,bars:rows.length};   /* 시험용: 들은 횟수 · 말한 마디 수 */
  return {ok,word,spokeOk:asrUsed?rows.some(r=>r.asr==='ok'):null,asked:true,first:firstRows,firstN,of:firstRows.length,caught:caught?1:0,retried:0,retry:[],passN:firstN,
   said:reply.filter(r=>r.spoke).length,askSaid:rows.some(r=>r.line==='pa'&&r.step==='mean'&&r.spoke)?1:0,askOf:1,
   ask:rows.filter(r=>r.line==='pa').map(r=>({key:r.key,type:r.step,said:r.spoke,how:r.asr==='ok'?'asr':'self?',ok:r.spoke,spoke:r.spoke,heard:''})),
   askRec:paRec?[{key:paRec.key,bar:paRec.bar,hint:paRec.hint,said:paRec.said,buf:paRec.buf}]:[],myRec,myBuf:meRec?meRec.buf:null,myKey:meRec?key:null,
   asr:asrUsed,mic:!!mic,voiced:mic?reply.filter(r=>r.spoke).length:null,rt:firstRows.map(()=>null),meWave:null,heard,taps:0,
   reps:heard+rows.filter(r=>r.spoke).length,secs,
   role:{bars:rows.map(r=>({n:r.n,step:r.step,line:r.line,key:r.key,spoke:r.spoke,tries:r.tries,asr:r.asr,ms:r.ms,quiet:r.quiet,cut:r.cut,nat:r.nat,my:r.my,ot:r.ot,help:r.help,skip:r.skip,ck:r.ck||null})),cards:cardMs,counts,past:pk||null,line:sub,chk:cs,fx},
   pace:{secs,calm:true,role:true,bars:rows.map(r=>({type:r.step,line:r.line,spoke:r.spoke,tries:r.tries,ms:r.ms})),cardMs,nextMs}}
 }finally{micEnd();avOn=false;stp.remove();W.classList.remove('rlOn');go.onclick=null}}});
})();
