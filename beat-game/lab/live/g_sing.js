/* 도카도카 비트 · 라이브 무대(시제품) — g_sing.js   받아 부르기(입 판 · 4마디 · 도움 사다리)   2026-12-17 (화면 총괄 명세 · 학습 설계 반영)
   1일차      : ① 먼저 듣고 따라(글 · 읽기 · 뜻 보임) ② 뜻 보고 말하기 ③ 상대 말만 듣고(첫마디만 흐리게) ④ 상대 말만 듣고
   2일차부터  : ① 어제 말을 도움 없이(opts.bars[2] 의 지난 문장) ② 오늘 말 먼저 듣고 따라 ③ 뜻 보고 말하기 ④ 상대 말만 듣고
   바로 말하기로 시작(묻는 화면 없음). 인식을 아직 안 켠 사람은 스스로 확인으로 돌고, 권하는 화면은 LIVE.asrOffer() 로 따로 내놓음(결과 카드/뼈대가 부름).
   화면(UX_SPEC §1-2 · §2): 위 말 판(배울 말 · 물결은 띠) → 뼈대 상태 띠 하나(stage.state · stage.timer — 내 띠는 따로 안 그림) → 손 자리(마이크 / 고를 칸 / 두 단추)
   반주 없음(12-17 밤 · 사용자: 「발화 뒤에 비트만 깔아 놓았다」): 고정 빠르기 킥 · 하이햇을 깔지 않음(뼈대 박도 안 켬). 들리는 것은 원어민 목소리 + 효과음뿐.
   칸 사이는 박이 아니라 「목소리가 끝난 때 + 숨 0.35초」로 이음. 내 차례 시작 = 짧은 신호음 하나 + 차오르는 막대. 연두 물결은 마이크 소리가 들어올 때만.
   후보 고르기는 도움 없는 마디에서만(한 번에 뜸 · 인식이 맞다고 하면 건너뜀). 뜻 보고 말하기 마디는 인식이 맞다 함 또는 「말했어요」.
   내 차례 길이 = 그 문장 원어민 목소리 구간 + 0.8초(최소 1.6초).
   「통했다」 = 따라 말하기 마디를 뺀 세 마디 중 2개 이상 통과 + 마지막 마디 통과. 놓친 마디는 끝에 「뜻 보고 말하기」 꼴로 한 번씩 다시(최대 2).
   시계는 AudioContext 하나: 소리는 when 으로 예약, 그림은 stage.now() 를 읽기만. 원어민 소리 속도는 건드리지 않음.

   돌려주는 것:
   { ok(통했다), first:[{key, kind:'speak', ok, firstTry, how:'echo'|'asr'|'none'|'self?', hint:'text'|'mean'|'head'|null, bar, spoke, rt, heard, pick?, told?}] (마디마다 한 줄),
     said(도움 없는 마디(hint:null) 중 말함이 잡힌 수 — 인식: 맞다고 함 · 꺼짐: 마이크로 소리 시작이 잡힘 · 마이크 없으면 0),
     asr, mic, voiced(따라 말하기 마디를 뺀 마디 중 내 차례에 소리가 시작된 수 · 마이크 없으면 null), rt:[ms|null …],
     retried, caught, retry:[{key,bar,ok}], passN, of:3, meWave:[0~1 …]|null, heard, taps:0, reps, secs,
     word('통했다'|'다시 붙잡았다'|'내일 한 번 더' — 판 끝에 실제로 띄운 글 · ok 와 늘 같은 판정),
     spokeOk(인식이 켜져 있었는데 한 번도 못 알아들음 = false · 한 번이라도 알아들음 = true · 인식을 안 씀 = null),
     asked(판 안에서 「말했어요 / 아직이에요」를 이미 물었나),
     myRec:[{key,bar,hint,ok,buf(AudioBuffer)}](내 차례에 담은 내 목소리 · 조용했던 마디는 없음) · myBuf(그 가운데 하나: 도움 없는 마디 > 통과 > 뒤 마디) · myKey }
   내 목소리 다시 듣기(12-17 밤 · 사용자 요청): 마이크가 열린 판에서만, 내 차례 동안의 소리를 이 페이지 메모리(AudioBuffer)에만 담음 — 저장 칸 · 파일 · 전송 없음.
     되짚기(원어민 대답이 나올 때) 손 자리에 「내 목소리 ▶」(연두) · 「원어민 ▶」(보라). 안 누르면 흐름 그대로, 누르면 그 소리가 끝나고 0.9초까지 기다림.
     돌려준 myRec · myBuf 를 놓으면(결과 화면을 떠나면) 사라짐. 마이크 줄기는 asr.js 가 연 것을 그대로 씀(새로 열지 않음).
   뜻 글: LIVE.ko(key,'me')(소개 · 홈 · 결과와 같은 글). 헷갈림 보기는 정답과 물음표 · 쉼표 · 조사 한 글자만 다르면 뺌(g_answer.js 와 같은 규칙).
            덩어리 뜻에는 있고 문장 뜻에는 없는 낱말(예 「이것만으로」)이 든 보기도 뺌(4차 N1 · g_answer.js 와 같은 규칙).
   판 끝 한 줄(4차 N3)은 마지막 마디를 실제로 어떻게 통과했는지대로: 인식이 알아들음 「글 없이 일본어로 대답했어요」 · 내 목소리가 잡히고 뜻을 맞게 고름 「글 없이 소리 내어 대답했어요」
            · 그 밖(조용히 뜻만 고름 · 인식이 한 번도 못 알아들음) 「글 없이 듣고, 내 대답 뜻을 골랐어요」.
   내 목소리 담기는 AudioWorklet(4차 · 옛 ScriptProcessorNode 경고 없앰). AudioWorklet 을 못 쓰는 곳(https · localhost 가 아닌 주소 등)에서만 옛 방식으로 담음.
   말하기 확인(진한 도장 몫)으로 셀 줄 = hint:null 이고 (how:'asr' 이거나, how:'self?' + 결과 카드 답 「안 듣고 말했어요」). hint:'mean'·'head' 는 ◐.

   역할 바꾸기(12-18 · 사용자: 「두 문장이 나오면 둘 다 연습하고 싶어」): 내가 묻는 말(상대 말)을 소리 내어 말하고 → 원어민이 대답을 들려줌. 내 대답 마디 사이에 끼움
     1일차   : 대답 따라 → 묻기 따라 → 대답 뜻 보고 → 묻기 뜻 보고 → 대답 첫마디 → 대답 도움 없이
     2일차부터: 어제 말 도움 없이 → 대답 따라 → 묻기 따라 → 대답 뜻 보고 → 묻기 뜻 보고 → 대답 도움 없이
     3장(opts.pilot.calm · 검수 12-19 s5): 그 장 첫날은 「묻기 뜻 보고」 대신 둘째 「묻기 따라」(글 · 읽기) · 모든 마디가 원어민 대답 뒤 「말했어요 / 아직이에요」(누를 때까지)로 끝남 ·
       도움 없는 마디의 뜻 고르기(시간 막대) 없음 · 준비 고리 글 · 마이크 톡 일찍 끝내기(EARLY) · 손 자리 글 없음 — 내가 누르는 것은 「말했어요 / 아직이에요」 하나(검수 12-19 s5 2차).
     어림 판 길이가 60초를 넘으면 「묻기 뜻 보고」를 뺌(묻기는 따라 1번만). 띠 글로 차례를 가름: 「내가 묻기 · 말해요」 / 「내가 대답 · 말해요」.
     묻기 마디는 통과 판정 · first[] · 도장 · myRec 에 안 들어감(내 대답 4마디 그대로). 알아듣기는 덩어리 대조 + 묻는 말 별칭 asr_alias_ask.json(12-18)(상대 말 near.c 와 다른 문장 상대 말을 닫힌 목록으로) ·
     못 알아들은 「묻기 뜻 보고」는 「말했어요 / 아직이에요」 · 「묻기 따라」는 마이크에 소리가 잡히면 말함(별칭이 없어 받아 적은 한자가 달라 자주 못 알아들음). 돌려주는 칸: askSaid(말한 묻기 마디 수) · askOf(묻기 마디 수) · ask:[{key,type,how,ok,spoke,heard,told?}] ·
     askRec:[{key,bar,hint,buf}](묻기 마디 내 목소리 · 메모리에만 · 결과 카드의 내 대답 녹음과 섞이지 않게 따로) · reps 에 묻기 마디에서 소리가 잡힌 수도 더함.

   LIVE.asrOffer() -> Promise<'on'|'self'|null>   「다음부터 말을 알아듣게 할까요?」 화면(화면 전체 덮개). 이미 물었으면 바로 null.
   LIVE.asrOffer.due() -> boolean                 아직 권한 적 없는가(첫 입 판 결과 뒤 한 번만 부르면 됨) */
(function(){'use strict';
const L=window.LIVE,esc=L.esc,GAP=.35;   // 숨(목소리 끝 → 다음 칸 · 판 길이 어림은 늘 이 지금 값으로)
/* 호흡 값 한 표(3장 시범 · CH3_SPEC §B-2): opts.pilot.calm 이면 3장 값 · 아니면 지금 값. 원어민 소리는 그대로 — 늘어나는 것은 소리 사이 틈과 내 차례뿐
   START 판 시작 → 첫 소리 · ECHO_GAP 「내 대답 먼저」 끝 → 상대 말 · READY 상대 말 끝 → 내 차례 · READY_MEAN 뜻 보고(뜻은 상대 말 끝에 보임) · ASK_MEAN_SHOW 묻기 뜻 → 내 차례
   RING 내 차례 앞 고리 닫힘 · nT 내 차례 길이(v = 원어민 목소리 길이) · EARLY 마이크를 톡 하면 일찍 끝 · REV 내 차례 끝 → 원어민 대답(고름 맞음 · 틀림) · HOLD 원어민 대답 끝 → 다음 마디
   PREV_AT 원어민 대답 끝 → 다음 예고 줄 · TOLD 스스로 확인 기다림(0 = 누를 때까지) · PICK 후보 고르기 · CARD 쉼 카드
   HOLD_ECHO 따라 마디 머무름(검수 12-19 #7 · 다음 마디가 도움이 줄어드는 마디면 HOLD 그대로 · 없으면 HOLD) */
const PACE_NOW={START:1,ECHO_GAP:.35,READY:.35,READY_MEAN:.35,ASK_MEAN_SHOW:1,RING:0,nT:v=>Math.max(1.6,v+.8),EARLY:false,REV:.3,REV_OK:.42,REV_NG:.8,HOLD:.35,PREV_AT:0,TOLD:2.5,PICK:3.2,CARD:false};
const PACE_CALM={START:1.5,ECHO_GAP:1,READY:.9,READY_MEAN:2.2,ASK_MEAN_SHOW:2.2,RING:.8,nT:v=>Math.max(2.4,v*1.4+1),EARLY:false,REV:.6,REV_OK:.6,REV_NG:.9,HOLD:1.8,PREV_AT:.4,TOLD:0,PICK:5,CARD:true,HOLD_ECHO:1};
L.PACE={now:PACE_NOW,calm:PACE_CALM};
const here=((document.currentScript&&document.currentScript.src)||'').replace(/[^/]*$/,'');
{const k=document.createElement('link');k.rel='stylesheet';k.href=here+'g_sing.css?v=7';document.head.append(k)}
const asrReady=new Promise(r=>{if(L.asr)return r();const s=document.createElement('script');s.src=here+'asr.js?v=23';s.onload=()=>r();s.onerror=()=>r();document.head.append(s)});
let DATA=null,AQ={};   // AQ = 묻는 말 별칭(asr_alias_ask.json · 12-18 · 대답 별칭과 같은 절차 make_alias.py … ask)
const data=()=>DATA||(DATA=Promise.all([L.extra().catch(()=>({}))].concat(['asr_alias.json','asr_alias_ask.json'].map(f=>fetch(here+f).then(r=>r.json()).catch(()=>({}))))).then(([ex,al,aq])=>(AQ=aq,{ex,al})));   /* 덧자료는 1권 · 2권 합친 것(core) */
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
// 후보 글: 정답 = LIVE.ko 글 그대로(소개에서 본 글)
const clean=t=>String(t||'').replace(/,/g,' ').replace(/\s+/g,' ').trim();
const joined=k=>clean(L.item(k).c.map(c=>c[1]).join(' '));                       // 옛 값: 덩어리 뜻을 이은 글
const meanOf=k=>(L.ko&&L.ko(k,'me'))||joined(k);                                 // 문장 뜻 한 곳(소개 · 홈 · 결과와 같은 글)
// 헷갈림 보기 다듬기(g_answer.js 와 같은 규칙): 괄호 풀이는 빼고 · 정답에 쉼표가 있으면 같은 자리에 쉼표 · 정답과 물음표 · 쉼표 · 조사 한 글자만 다르면 버림
const bare=t=>String(t||'').replace(/\s*\(.*?\)/g,'').replace(/\s+/g,' ').trim(),nrm=t=>bare(t).replace(/[\s·,.?!~]/g,'');
function likeRight(w,right){w=bare(w);const i=right.indexOf(',');if(i<0||w.includes(','))return w;
 const head=right.slice(0,i),ws=w.split(' ');if(w.startsWith(head+' '))return head+','+w.slice(head.length);
 const nt=right.slice(i+1).trim().split(' ').length,nh=head.split(' ').length,at=ws.length>nt?ws.length-nt:nh<ws.length?nh:0;
 return at?ws.slice(0,at).join(' ')+', '+ws.slice(at).join(' '):w}
const PT='은는이가을를도에';
function alike(a,b){a=nrm(a);b=nrm(b);if(a===b)return true;if(Math.abs(a.length-b.length)>1)return false;
 let i=0;while(i<a.length&&i<b.length&&a[i]===b[i])i++;const A=a.slice(i),B=b.slice(i);
 if(a.length===b.length)return A.slice(1)===B.slice(1)&&PT.includes(A[0])&&PT.includes(B[0]);
 const l=A.length>B.length?A:B,sh=A.length>B.length?B:A;return l.slice(1)===sh&&PT.includes(l[0])}
// 덫 낱말(g_answer.js 와 같은 규칙): 그 문장 덩어리 뜻에는 있는데 문장 뜻에는 없는 낱말 → 이것이 든 보기는 덩어리로 배운 사람에게 정답처럼 보이므로 뺌
const JOSA=/(으로|에서|은|는|이|가|을|를|도|에|엔|로|랑|나|와|과)$/,stems=t=>bare(t).replace(/[·,.?!~]/g,' ').split(/\s+/).filter(Boolean).map(w=>w.replace(JOSA,'')||w);
const trapOf=(k,right)=>{const r=new Set(stems(right)),ch=L.koChunks?L.koChunks(k,'me'):[];return new Set(ch.flatMap(stems).filter(w=>!r.has(w)))};
const hasAny=(t,set)=>set.size>0&&stems(t).some(w=>set.has(w));
// 목소리 구간(앞뒤 조용한 곳 뺌): a = 첫소리 · b = 끝(파일 처음부터 초)
function voiceSpan(buf){const e=L.audio.env(buf);let a=0,b=e.length-1;while(a<b&&e[a]<.1)a++;while(b>a&&e[b]<.1)b--;return {a:a*.01,b:Math.min(buf.duration,(b+1)*.01)}}
const IC={
 mic:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8.5" y="2.5" width="7" height="12" rx="3.5" fill="currentColor"/><path d="M5 11.5a7 7 0 0 0 14 0M12 18.5v3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'};

// ── 문제 짜기 ────────────────────────────────────────────────────
function build(o,ex,al){
 const key=o.key,order=L.order,learned=order.filter(k=>k!==key&&L.rec.learned(k));
 const past=(o.bars&&o.bars.length===4?o.bars[2]:(o.prev&&o.prev[0])||learned[learned.length-1])||key;   // 지난 문장(core 가 정함)
 const known=order.filter(k=>k===key||L.rec.learned(k));
 const info=k=>{const s=L.sent(k);return {key:k,jp:s.me.jp,chunks:s.me.chunks.map((c,j)=>({t:c.jp,r:((ex[k]||{}).cr||[])[j]||c.kana||''})),alias:(al[k]||{}).alias||[]}};
 const others=known.map(info),pos=[];
 const opts=(k,nearN)=>{
  const sc=L.sceneOf(k),ans=meanOf(k),old=joined(k),trap=trapOf(k,ans),nm=((ex[k]||{}).nm||[]).filter(t=>t&&!alike(t,ans)&&!alike(t,old)&&!hasAny(t,trap)).map(t=>likeRight(t,ans)),far=[];
  const add=list=>shuffle(list.slice()).forEach(x=>{const t=meanOf(x);if(x!==k&&!alike(t,ans)&&!hasAny(t,trap)&&!nm.some(m=>alike(m,t))&&!far.includes(t))far.push(t)});
  const lr=known.filter(x=>x!==k);
  add(lr.filter(x=>sc.ks.includes(x)));add(lr.filter(x=>!sc.ks.includes(x)));   // 먼 것 ① 이미 배운 다른 대답(같은 장면 먼저)
  add(sc.ks.filter(x=>!lr.includes(x)));add(order);                             //       ② 같은 장면의 아직 안 배운 대답 (③ 모자라면 다른 장면)
  const nr=shuffle(nm.slice()).slice(0,nearN),wrong=nr.concat(far.slice(0,2-nr.length));
  let a;for(let n=0;n<20;n++){a=shuffle([{t:ans,ok:true}].concat(wrong.map(t=>({t,ok:false}))));const p=a.findIndex(x=>x.ok);
   if(!(pos.length>=2&&pos[pos.length-1]===p&&pos[pos.length-2]===p)){pos.push(p);break}}
  return a};
 const bar=(k,i,type,hint,nearN)=>({idx:i,key:k,type,hint,sent:L.sent(k),item:L.item(k),opts:type==='free'?opts(k,nearN):null,asr:{target:info(k),near:(L.item(k).near||{}).m||[],others}});
 const bars=past!==key
  ?[bar(past,0,'free',null,1),bar(key,1,'echo','text',0),bar(key,2,'mean','mean',0),bar(key,3,'free',null,2)]      // 2일차부터: 어제 말을 도움 없이 먼저
  :[bar(key,0,'echo','text',0),bar(key,1,'mean','mean',0),bar(key,2,'free','head',1),bar(key,3,'free',null,2)];    // 1일차
 // 묻기 마디(역할 바꾸기): 오늘 문장의 상대 말을 내가 말함 · 덩어리 대조 + 묻는 말 별칭(AQ)
 const infoPa=k=>{const s=L.sent(k);return {key:k,jp:s.pa.jp,chunks:s.pa.chunks.map(c=>({t:c.jp,r:c.kana||''})),alias:(AQ[k]||{}).alias||[]}};
 const ask=type=>({ask:true,key,type,hint:type==='echo'?'text':'mean',sent:L.sent(key),item:L.item(key),opts:null,asr:{target:infoPa(key),near:(L.item(key).near||{}).c||[],others:known.map(infoPa)}});
 return {bars,ask,again:q=>Object.assign(bar(q.key,q.idx,'mean','mean',0),{again:true})}}

L.singOpts=(o)=>data().then(({ex,al})=>build(o,ex,al).bars.filter(b=>b.opts).map(b=>({key:b.key,opts:b.opts})));   // 시험용: 후보 글만
L.reg('sing',{async run(stage,o){
 await asrReady;const A=L.asr||null,{ex,al}=await data();
 const ac=stage.audio.ctx,clock=()=>ac.currentTime,out=L.lat.out||0,PC=o.pilot&&o.pilot.calm?PACE_CALM:PACE_NOW,AUTO=/[?&]auto=1/.test(location.search);
 const gone=stage.wait(1e5).then(()=>null),live=p=>Promise.race([p,gone]);
 let dead=false,mic=false,T=0,heard=0,env=null,tape=null,asked=false;const myRec=[],askRec=[];
 // 테이프: 내 차례 동안의 마이크 소리를 메모리에만 모음 → 앞뒤 조용한 곳을 자르고 크기만 맞춘 AudioBuffer(속도 · 높이는 안 건드림). 소리가 0.25초도 안 되면 null
 const WK='registerProcessor("sg-tape",class extends AudioWorkletProcessor{constructor(){super();this.on=false;this.end=false;this.port.onmessage=e=>{if(e.data==="end")this.end=true;else this.on=!!e.data}}process(i){const c=i[0]&&i[0][0];if(this.on&&c)this.port.postMessage(c.slice(0));return !this.end}})';
 async function Tape(st){const src=ac.createMediaStreamSource(st),MAX=7*ac.sampleRate;let parts=null,got=0,wk=null,pr=null,z=null;   /* 7초 상한 */
  const push=a=>{if(parts&&got<MAX){parts.push(a);got+=a.length}};
  if(ac.audioWorklet&&window.AudioWorkletNode)try{
   if(!ac.__sgTape){const u=URL.createObjectURL(new Blob([WK],{type:'application/javascript'}));ac.__sgTape=ac.audioWorklet.addModule(u).then(()=>URL.revokeObjectURL(u))}
   await ac.__sgTape;wk=new AudioWorkletNode(ac,'sg-tape',{numberOfInputs:1,numberOfOutputs:0});wk.port.onmessage=e=>push(e.data);src.connect(wk)}catch(e){wk=null}
  if(!wk){pr=ac.createScriptProcessor(2048,1,1);z=ac.createGain();z.gain.value=0;src.connect(pr);pr.connect(z);z.connect(ac.destination);pr.onaudioprocess=e=>push(new Float32Array(e.inputBuffer.getChannelData(0)))}   /* 옛 방식(AudioWorklet 이 없는 곳만) */
  return {worklet:!!wk,start(){parts=[];got=0;if(wk)wk.port.postMessage(true)},
   stop(){const p=parts;parts=null;if(wk)wk.port.postMessage(false);if(!p||!p.length)return null;
    const n=p.reduce((a,x)=>a+x.length,0),d=new Float32Array(n);let o=0;for(const x of p){d.set(x,o);o+=x.length}
    const sr=ac.sampleRate,w=Math.round(sr*.01),m=Math.floor(n/w);let a=-1,b=-1,pk=0;
    for(let i=0;i<m;i++){let q=0;for(let j=i*w;j<(i+1)*w;j++)q+=d[j]*d[j];if(Math.sqrt(q/w)>.012){if(a<0)a=i;b=i}}
    if(a<0||(b-a+1)*.01<.25)return null;
    const i0=Math.max(0,a-12)*w,i1=Math.min(m,b+18)*w,len=i1-i0;for(let i=i0;i<i1;i++){const v=Math.abs(d[i]);if(v>pk)pk=v}
    const g=Math.min(8,.8/Math.max(pk,1e-4)),buf=ac.createBuffer(1,len,sr),c=buf.getChannelData(0),fd=Math.min(Math.round(sr*.01),len>>1);
    for(let i=0;i<len;i++)c[i]=d[i0+i]*g;for(let i=0;i<fd;i++){c[i]*=i/fd;c[len-1-i]*=i/fd}
    return buf},
   close(){parts=null;try{if(wk){wk.port.postMessage('end');wk.port.onmessage=null;src.disconnect();wk.disconnect()}else{pr.onaudioprocess=null;src.disconnect();pr.disconnect();z.disconnect()}}catch(e){}}}}
 const win=stage.win,root=document.createElement('div');root.className='sg';root.dataset.ph='wait';
 root.innerHTML='<div class="sgSayZ">'
  +'<div class="sgPa"><div class="t">상대</div><div class="j jp" lang="ja"></div><div class="k"></div></div>'
  +'<div class="sgMe"><div class="t"></div><div class="j jp" lang="ja"></div><div class="r"></div><div class="k"></div></div>'
  +'<div class="sgWv"></div></div>'
  +'<div class="sgGap"></div>'
  +'<div class="sgHand">'
  +'<div class="sgRe"><button type="button" data-v="me">내 목소리 ▶</button><button type="button" data-v="nat">원어민 ▶</button></div>'
  +'<div class="sgMicBox"><div class="sgDisc"><i></i><i></i><b class="sgRing"></b>'+IC.mic+'</div><div class="sgNote">'+(PC.CARD?'':'막대가 차는 동안 소리 내어 말해요')+'</div></div>'
  +'<div class="sgOpts"><button type="button"></button><button type="button"></button><button type="button"></button></div>'
  +'<div class="sgTold"><button type="button" data-v="yes">말했어요</button><button type="button" data-v="no">아직이에요</button></div>'
  +'<div class="sgHint"></div><div class="sgPrev"></div></div>'
  +'<div class="sgCard"></div><div class="sgFin"></div>';
 const $=c=>root.querySelector(c),pa=$('.sgPa'),me=$('.sgMe'),told=$('.sgTold'),hint=$('.sgHint'),disc=$('.sgDisc'),btns=[...root.querySelectorAll('.sgOpts button')];
 const meCv=document.createElement('canvas');meCv.className='wave sgMeW';const meW=L.Wave(meCv);
 $('.sgWv').append(stage.wave.el,meCv);
 const click=el=>new Promise(r=>{el.onclick=e=>{const b=e.target.closest('button');if(b){el.onclick=null;r(b.dataset.v)}}});

 try{
 // ── 마이크 · 말 알아듣기(묻지 않고 바로 시작) ───────────────────
 const want=!!A&&A.pref()==='on';
 // 내 목소리 담기용: asr.js 가 마이크를 여는 그 순간의 줄기를 그대로 받아 둠(마이크를 한 번 더 열지 않음 · 끝나면 원래 함수로 되돌림)
 const md=navigator.mediaDevices,gum0=md&&md.getUserMedia,own=!!md&&Object.prototype.hasOwnProperty.call(md,'getUserMedia');let micSt=null;
 if(gum0)md.getUserMedia=function(){return gum0.apply(md,arguments).then(st=>{micSt=st;return st})};
 if(A&&(want||await live(A.micGranted())===true)){mic=(await live(A.micOpen().then(v=>{if(dead)A.micClose();return v})))===true}   // 꺼짐: 권한이 이미 있을 때만
 if(gum0){if(own)md.getUserMedia=gum0;else delete md.getUserMedia}
 if(stage.aborted)return;
 if(mic&&micSt){await live(Tape(micSt).then(t=>{if(dead)t.close();else tape=t},()=>{}));if(stage.aborted)return}
 if(L._dbg)L._dbg.tape=tape?(tape.worklet?'worklet':'old'):null;
 root.classList.toggle('nomic',!mic);
 if(want&&!mic)A.setPref('off');            // 마이크 거부 → 조용히 스스로 확인
 if(want&&mic&&!A.ready)A.load();           // 이미 켠 사람: 뒤에서 조용히 준비(되는 마디부터 알아들음)
 const asrOn=()=>want&&mic&&A.ready;

 // ── 준비: 문제 · 소리 ─────────────────────────────────────────
 const P=build(o,ex,al),bars=P.bars;
 const bufs=q=>Promise.all([stage.audio.load(q.sent.pa.audio),stage.audio.load(q.sent.me.audio)]).then(([p,s])=>{q.psBuf=p;q.sBuf=s;q.pv=voiceSpan(p);q.sv=voiceSpan(s);const vs=q.sv.b-q.sv.a,vp=q.pv.b-q.pv.a;q.nT=PC.nT(vs);q.nTa=PC.nT(vp);q.nT0=PACE_NOW.nT(vs);q.nTa0=PACE_NOW.nT(vp);return q});   // nT = 내 차례 길이(초) · nTa = 묻기 마디 내 차례 길이 · …0 = 지금 값(판 길이 어림용)
 if(!await live(Promise.all(bars.map(bufs))))return;
 // 시간 어림: 45초를 넘길 긴 문장이면 따라 말하기 마디 끝의 원어민 대답을 뺌
 const est=1+bars.reduce((n,q)=>n+q.pv.b+GAP+q.nT0+.3+q.sv.b+GAP+(q.type==='echo'?q.sv.b+GAP:q.type==='free'?1.8:.6),0);
 const shortEcho=est>47;
 // 묻기 마디 끼우기: 대답 따라 뒤에 「묻기 따라」 · 대답 뜻 보고 뒤에 「묻기 뜻 보고」(어림 판 길이가 60초를 넘으면 뺌)
 const kb=bars.find(q=>q.type==='echo'),mk=t=>Object.assign(P.ask(t),{psBuf:kb.psBuf,sBuf:kb.sBuf,pv:kb.pv,sv:kb.sv,nT:kb.nTa});
 /* 3장 검수(12-19 s5 #1): 그 장 첫날(같은 장의 다른 말을 앞선 날에 배운 적 없음)은 둘째 묻기 마디도 「글 · 읽기 보고 따라」 — 뜻만 보고 묻기는 둘째 날부터. 묶음(g)은 뜻 보고 칸에 둬 쉼 카드 자리는 그대로 */
 const R=L.rec,ch1=!!PC.CARD&&(L.firstDay?L.firstDay(o.key):!((L.sceneOf(o.key)||{ks:[]}).ks.some(k=>k!==o.key&&((R.owe&&R.owe().includes(k))||(R.due&&R.due().includes(k))||(R.confirms&&R.confirms(k)>0)))));
 const estMe=shortEcho?est-(kb.sv.b+GAP-.6):est,aE=kb.pv.b+GAP+.15+kb.nTa0+.3+kb.sv.b+GAP,aM=1+kb.nTa0+.3+kb.sv.b+GAP+(asrOn()?0:1.5),askMean=estMe+aE+aM<=60;   /* 첫날 둘째 묻기 따라도 같은 자리 · 같은 조건(뜻 보고 묻기가 나올 판에만) */
 const seq=[];for(const q of bars){seq.push(q);if(q===kb)seq.push(mk('echo'));if(q.type==='mean'&&askMean)seq.push(ch1?Object.assign(mk('echo'),{g:'mean'}):mk('mean'))}
 if(L._dbg)L._dbg.singEst={me:Math.round(estMe*10)/10,all:Math.round((estMe+aE+(askMean?aM:0))*10)/10,askMean,shortEcho,ch1};
 win.append(root);if(stage.line)stage.line('');

 // ── 화면 상태 ─────────────────────────────────────────────────
 const band=(kind,text,sub)=>stage.state(kind,text,sub||'');   // 상태 띠 · 시간 막대는 뼈대 것 하나만
 // 말 판: 상대 말풍선(pa: 'text' 글 보임 · 'sound' 소리만 · null 숨김) + 내 대답(me: 'text' · 'mean' · 'head' · null) + 물결(wv: 'strip' · 'big' · 'me' · 'dim')
 // d.ask = 묻기 마디(역할 바꾸기): 내 자리에 상대 말(내가 묻는 말) · 상대 자리에 내 대답(원어민이 대답함) · 화면 순서도 내 말이 위
 function say(s,d){
  const ak=!!d.ask,they=ak?{jp:s.me.jp,ko:meanOf(s.key)}:s.pa,mine=ak?s.pa:s.me,mm=ak?(L.ko&&L.ko(s.key,'pa'))||s.pa.ko:meanOf(s.key),who=ak?'내가 묻기':'내 대답';
  root.dataset.role=ak?'ask':'';pa.querySelector('.t').textContent=ak?'상대 대답':'상대';
  pa.dataset.m=d.pa||'';if(d.pa==='text'){pa.querySelector('.j').textContent=they.jp;pa.querySelector('.k').textContent=they.ko}else{pa.querySelector('.j').textContent='';pa.querySelector('.k').textContent=d.pa==='sound'?'소리만 · 글 없음':''}
  me.dataset.m=d.me||'';me.classList.toggle('dim',!!d.dim);
  const t=me.querySelector('.t'),j=me.querySelector('.j'),r=me.querySelector('.r'),k=me.querySelector('.k');
  t.textContent=d.me==='mean'?who+' · 이 뜻을 일본어로':d.me==='head'?who+' · 첫마디만 살짝':who;
  j.textContent=d.me==='text'?mine.jp:d.me==='head'?mine.chunks[0].jp+' …':'';
  if(d.me==='text'&&PC.CARD&&mine.chunks.map(c=>c.jp).join('')===mine.jp)j.innerHTML=mine.chunks.map(c=>'<span class="ck">'+esc(c.jp)+'</span>').join('');   /* 3장: 줄은 덩어리 경계에서만(검수 12-19 #7) */r.textContent=d.me==='text'?mine.sound:'';k.textContent=d.me==='text'||d.me==='mean'?mm:'';
  root.dataset.wv=d.wv||'strip';
  root.dataset.fit=0;const z=$('.sgSayZ');for(let f=1;f<=2&&z.scrollHeight>z.clientHeight+1;f++)root.dataset.fit=f}   // 긴 문장: 32 → 28 → 26 까지만
 const HELP={text:'text',mean:'mean',head:'head'};
 /* 8차: 묻기 마디 띠 = 자료의 역할 이름(「점원 역 · 말해요」) · 없으면 「묻는 쪽」 */
 const roleOf=k=>{const w=((L.STORY||{}).who||{})[k],s=L.sent(k);return w||(s&&s.role&&s.role!=='상대'?s.role:'묻는 쪽')};
 (function frame(){if(dead||!root.isConnected)return;requestAnimationFrame(frame);
  const ph=root.dataset.ph;
  if(ph!=='turn'&&ph!=='hold')return;
  const v=mic?A.level():0;if(v>.05)meW.me(v);   /* 연두 물결은 마이크 소리가 들어올 때만(탭 · 단추로는 안 그림) */
  disc.style.setProperty('--lv',(1+Math.min(1,v)*.22).toFixed(3));
  if(!win.parentNode.classList.contains('gMe'))stage.glow('me')})();

 // ── 시각(반주 · 박 없음: 칸은 목소리 끝 + 숨으로 이음) ───────────
 const seg=t=>stage.at(t-.2);   // 소리 예약은 0.2초 앞에서(물결 · 보라 빛이 너무 일찍 바뀌지 않게)
 function choose(deadline){return new Promise(res=>{let done=false;const fin=v=>{if(!done){done=true;res(v)}};
  btns.forEach((b,i)=>{b.onpointerdown=e=>{e.preventDefault();fin(i)}});stage.at(deadline).then(()=>fin(-1))})}
 // 다시 듣기 줄(내 목소리 ▶ · 원어민 ▶): 그 마디에 담긴 내 목소리가 있을 때만 뜸. 누르면 지금 나는 소리 뒤에 이어 틀고, 그 소리가 끝난 뒤 0.9초까지 다음 칸을 미룸
 const re={el:$('.sgRe'),open:false,end:0,mine:null,nat:null};
 re.el.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b||!re.open||stage.aborted)return;e.preventDefault();
  const me=b.dataset.v==='me',buf=me?re.mine:re.nat,now=clock();if(!buf||re.end-now>3)return;   /* 밀린 소리가 3초 넘으면 더 안 쌓음 */
  const when=Math.max(now+.05,re.end+.15);stage.audio.playBuf(buf,me?{when,wave:false,glow:false}:{when});if(!me)heard++;
  re.end=when+buf.duration;T=Math.max(T,re.end+.9);
  stage.at(when+out).then(v=>{if(!v||!re.open)return;b.classList.add('on');if(me)stage.glow('me')});
  stage.at(when+buf.duration+out).then(v=>{b.classList.remove('on');if(v&&me&&re.open)stage.glow(null)})});
 const reOpen=(q,until)=>{if(!q.my)return;re.mine=q.my;re.nat=q.ask?q.psBuf:q.sBuf;re.end=until;re.open=true;root.classList.add('re')};
 const reClose=()=>{re.open=false;re.mine=re.nat=null;root.classList.remove('re');for(const b of re.el.children)b.classList.remove('on')};
 // 다음 칸 시작(T) 0.2초 앞까지 기다림 — 다시 듣기를 누르면 T 가 밀리므로 T 를 매번 다시 읽음
 const linger=async()=>{while(clock()<T-.2){if(!await stage.at(Math.min(T-.2,clock()+.1)))return false}reClose();return true};
 // 되짚기: 원어민 대답 + 상대 말 글 + 내 대답 글 · 읽기 · 뜻
 let PV='',turn=null;const toldMs=[],cardMs=[],paceRows=[];   /* PV = 이 마디 뒤 예고 글 · turn = 지금 내 차례(일찍 끝내기) */
 const pvShow=on=>{const e=$('.sgPrev');e.textContent=on&&PV?PV:'';root.classList.toggle('pv',!!(on&&PV))};
 if(PC.EARLY){root.classList.add('calm');disc.addEventListener('pointerdown',e=>{const t=turn;if(!t||t.early||root.dataset.ph!=='turn'||clock()<t.t1+out+.8)return;e.preventDefault();
  t.early=true;t.T2=Math.min(t.T2,clock()-out+(mic&&A.level()>.05?.3:0));stage.timer(0);disc.classList.add('tap');setTimeout(()=>disc.classList.remove('tap'),60);
  try{if(navigator.vibrate&&navigator.userActivation&&navigator.userActivation.hasBeenActive)navigator.vibrate(8)}catch(x){}})}
 /* 준비 고리(3장): 내 차례 앞 RING 초 동안 연두 고리 144 → 96 · 띠 'think' */
 const ready=(q,type,ak)=>{root.dataset.ph='ready';const rg=$('.sgRing');rg.style.animation='none';void rg.offsetWidth;rg.style.animation='sgRing '+PC.RING+'s linear forwards';
  if(type!=='mean')band('think','곧 내 차례','');hint.textContent=''};   /* 3장 검수(12-19 s5 #3): 준비 고리 글 없음 · 내 차례 손 자리 글도 없음(누르는 것은 「말했어요 / 아직이에요」 하나) */
 const reveal=async(q,r,after,sub,ask)=>{
  const TR=clock()+after;
  if(!await seg(TR))return false;stage.audio.playBuf(q.sBuf,{when:TR});heard++;
  if(!await stage.at(TR+out))return false;
  root.dataset.ph='text';root.classList.toggle('told',!!ask);hint.textContent='';say(q.sent,{pa:'text',me:'text',ask:!!q.ask});band('review',q.ask?'상대 대답':'이 말이에요',ask?(q.ask?'소리 내어 물었나요?':'소리 내어 말했나요?'):sub);
  T=TR+q.sv.b+(q.hold!=null?q.hold:PC.HOLD);reOpen(q,TR+q.sv.b);
  if(PC.PREV_AT&&PV&&!ask)stage.at(TR+q.sv.b+PC.PREV_AT+out).then(v=>{if(v&&!stage.aborted)pvShow(true)});   /* 다음 예고 줄(3장) */
  if(ask){   // 스스로 확인: 같은 무게의 두 단추(지금 값: 원어민 대답이 끝나고 2.5초까지 · 다시 듣기를 누르면 그만큼 더 / 3장: 누를 때까지)
   asked=true;const t0=performance.now(),dl=PC.TOLD?(async()=>{while(clock()<T+out+PC.TOLD){if(!await stage.at(Math.min(T+out+PC.TOLD,clock()+.2)))break}return null})():stage.wait(1e5).then(()=>null);
   const v=await Promise.race([click(told),dl]);if(stage.aborted)return false;if(v)toldMs.push(Math.round(performance.now()-t0));
   told.onclick=null;root.classList.remove('told');r.told=v==='yes';r.ok=r.firstTry=r.told;r.how='self?';
   if(!PC.TOLD){T=clock()+.8;pvShow(true)}else if(clock()>T-.3)T=clock()+.3}
  return linger()};

 // ── 한 마디 ───────────────────────────────────────────────────
 async function playBar(q,n){
  const s=q.sent,type=q.type,help=HELP[q.hint]||null,ak=!!q.ask;root.dataset.key=q.key;root.dataset.type=q.again?'again':type;root.dataset.bar=n;root.dataset.hint=q.hint||'';root.dataset.ask=ak?1:'';   /* 시험 대본이 읽는 값 */
  const r={key:q.key,kind:ak?'ask':'speak',ok:false,firstTry:false,how:'self?',hint:q.hint,bar:q.idx+1,spoke:null,rt:null,heard:''};
  btns.forEach(b=>{b.className='';b.textContent=''});reClose();q.my=null;pvShow(false);
  if(ak){   // 묻기 마디(역할 바꾸기): 따라 = 원어민이 묻는 말을 글과 함께 먼저 한 번 · 뜻 보고 = 뜻을 1초 먼저 보여 줌
   if(type==='echo'){if(!await seg(T))return null;stage.audio.playBuf(q.psBuf,{when:T});heard++;
    if(!await stage.at(T+out))return null;root.dataset.ph='text';say(s,{me:'text',ask:true});band('listen','듣기 · 묻는 말','');hint.textContent='이번엔 내가 물어요 · 듣고 따라 말해요';T+=q.pv.b+PC.READY}
   else{if(!await stage.at(T+out))return null;root.dataset.ph='listen';say(s,{me:'mean',ask:true});band('think','이번엔 내가 '+roleOf(q.key),PC.RING?'곧 말해요':'');hint.textContent='뜻을 보고 일본어로 물어요';T+=PC.ASK_MEAN_SHOW}}
  else if(type==='echo'){   // 먼저 듣기: 내 대답을 글 · 읽기 · 뜻과 함께 한 번
   if(!await seg(T))return null;stage.audio.playBuf(q.sBuf,{when:T});heard++;
   if(!await stage.at(T+out))return null;root.dataset.ph='text';say(s,{me:'text'});band('listen','듣기','내 대답 먼저');hint.textContent='곧 상대가 말을 걸어요 · 이 말로 대답해요';
   T+=q.sv.b+PC.ECHO_GAP}
  let psEnd=T+out;
  if(!q.again&&!ak){   // 상대 말(글 0)
   if(!await seg(T))return null;stage.audio.playBuf(q.psBuf,{when:T});heard++;
   if(!await stage.at(T+out))return null;root.dataset.ph='listen';
   if(type==='echo'){say(s,{pa:'sound',me:'text',dim:true});band('listen','듣기','상대 말')}else{say(s,{wv:'big'});band('listen','듣기 · 글 없이','상대 말')}
   hint.textContent=type==='echo'?'끝나면 글을 보고 따라 말해요':type==='mean'?'끝나면 뜻을 보고 말해요':PC.CARD?'끝나면 소리 내어 대답해요':'끝나면 바로 소리 내어 대답해요';   /* 3장: 「바로」 뺌(검수 12-19 #5) */
   psEnd=T+q.pv.b+out;T+=q.pv.b+(type==='mean'?PC.READY_MEAN:PC.READY);
   if(PC.RING&&type==='mean'){if(!await stage.at(psEnd))return null;say(s,{me:'mean'});band('think','속으로 떠올려요','곧 말해요');hint.textContent=''}}   /* 3장: 뜻은 상대 말이 끝나는 순간 보임(떠올릴 틈) */
  const T1=Math.max(T,clock()+.15),tu={T2:T1+q.nT,t1:T1,early:false};let cap=null,rec=false;
  if(PC.RING){if(!await stage.at(T1-PC.RING+out))return null;ready(q,type,ak)}
  if(!await seg(T1))return null;stage.sfx('tick',T1);   // 내 차례 시작 = 짧은 신호음 하나
  if(!await stage.at(T1+out))return null;turn=tu;meW.clear();root.classList.toggle('soft',!asrOn());root.dataset.ph='turn';say(s,{pa:q.again||ak?null:'sound',me:help,wv:'me',ask:ak});band('speak',ak?roleOf(q.key)+' 역 · 말해요':'내가 대답 · 말해요','');stage.timer(q.nT);
  if(mic){if(!await stage.at(T1+out+.05))return null;rec=asrOn();cap=A.listen({rec,clock});if(tape)tape.start()}   // 신호음이 끝난 뒤부터 들음(상대 말 · 신호음이 마이크로 새어 「말함」이 되지 않게)
  r.how=type==='echo'&&!ak?'echo':rec?'none':'self?';
  // 내 차례. 인식 켜짐이고 그 안에 말을 시작했으면 말이 끝날 때까지 기다림(끝난 뒤 결과 기다림 상한 1.2초)
  const inTurn=()=>!!(cap&&cap.onset!=null&&cap.onset<=tu.T2+out+.05),lv=[];
  let kind='none',held=false;
  for(;;){const now=clock();if(mic)lv.push(A.level());
   if(rec&&cap.onset!=null){const sil=now-cap.lastLoud;
    if(sil>=.3&&cap.sofar&&A.judge(cap.sofar,q.asr).kind==='ok'){kind='ok';r.heard=cap.sofar;cap.stop();break}
    if(now>=tu.T2+out&&(sil>=.65||now>=tu.T2+out+1.5)){const tx=await live(cap.final(1200));if(stage.aborted)return null;kind=A.judge(tx,q.asr).kind;r.heard=tx||'';break}}
   if(now>=tu.T2+out){if(!(rec&&inTurn()))break;if(!held){held=true;root.dataset.ph='hold';band('speak',ak?roleOf(q.key)+' 역 · 말해요':'내가 대답 · 말해요','듣고 있어요')}}
   if(!await stage.wait(.04))return null}
  turn=null;r.nT=Math.round(q.nT*10)/10;r.used=Math.round((clock()-T1-out)*10)/10;r.early=tu.early;r.cut=mic?lv.slice(-8).some(v=>v>.05):null;   /* 시범 기록: 실제 내 차례 · 일찍 끝냄 · 끝 0.3초에도 소리(말 잘림) */
  root.dataset.ph='after';   /* 내 차례 끝(연두 빛을 다시 켜지 않게) */
  if(PC.CARD)band('listen','들어 봐요','');   /* 3장: 내 차례가 끝나는 순간 띠도 바뀜(검수 12-19 #7) */
  if(mic){r.spoke=inTurn();if(r.spoke){r.rt=Math.round((cap.onset-psEnd)*1000);if(!ak&&(q.hint==null||!env))env=lv}cap.stop()}
  {const tb=tape?tape.stop():null;if(tb&&r.spoke){q.my=tb;r.rec=true;q.myRow={key:q.key,bar:n+1,hint:q.hint,ok:false,echo:type==='echo',buf:tb};(ak?askRec:myRec).push(q.myRow)}}   /* 조용했던 마디는 안 담음 · 묻기 마디는 따로 */
  const sub=kind==='ok'?'들렸어요':kind==='near'?'거의!':'';
  if(kind==='ok'){r.asr=true;if(type!=='echo'||ak)r.how='asr';stage.sfx('perfect')}
  /* 3장 검수(12-19 s5 #2 · #3): 마디는 늘 원어민 대답 뒤 「말했어요 / 아직이에요」로 끝남(누를 때까지) · 도움 없는 마디의 뜻 고르기(시간 막대)는 뺌 · 인식이 알아들었으면 그 판정 그대로 */
  if(PC.CARD){if(!await reveal(q,r,PC.REV,sub,true))return null;
   if(type==='echo'&&!ak){r.ok=r.firstTry=true;r.how='echo'}else if(kind==='ok'){r.ok=r.firstTry=true;r.how='asr'}
   if(ak){r.type=type;r.said=r.ok}}
  else if(ak){   // 묻기 마디: 원어민이 대답을 들려줌(되짚기) · 뜻 보고에서 못 알아들었거나 꺼짐이면 「말했어요 / 아직이에요」
   r.ok=r.firstTry=kind==='ok';if(!await reveal(q,r,PC.REV,sub,type==='mean'&&kind!=='ok'))return null;
   r.type=type;r.said=kind==='ok'||r.told===true||(r.told==null&&!!r.spoke)}   // 별칭이 없어 알아듣기가 자주 놓침(お箸を付け… ≠ おつけ…) → 따라 마디는 소리가 잡히면 말함으로 셈
  else if(type==='echo'){r.ok=r.firstTry=true;
   if(shortEcho){root.dataset.ph='text';hint.textContent='';say(s,{pa:'sound',me:'text'});band('review','이 말이에요',sub);stage.glow(null);T=clock()+.6;reOpen(q,0);if(!await linger())return null}   // 긴 문장: 원어민 대답을 한 번 덜 틂
   else if(!await reveal(q,r,PC.REV,sub))return null}
  else if(type==='mean'){r.ok=r.firstTry=kind==='ok';if(!await reveal(q,r,PC.REV,sub,kind!=='ok'))return null}   // 못 알아들었거나 꺼짐 → 「말했어요 / 아직이에요」
  else if(kind==='ok'){r.ok=r.firstTry=true;if(!await reveal(q,r,PC.REV,sub))return null}                        // 후보를 건너뛰고 바로 원어민 대답
  else{   // 후보 셋: 한 번에 뜨고 바로 누를 수 있음(박 판정 없음)
   root.dataset.ph='opts';stage.glow(null);say(s,{pa:'sound',wv:'dim'});btns.forEach((b,i)=>{b.className='';b.textContent=q.opts[i].t});
   const t0=clock();band('pick','내 대답은?',sub);stage.timer(PC.PICK);stage.sfx('tick');
   const pick=await choose(t0+PC.PICK);if(stage.aborted)return null;
   const good=pick>=0&&q.opts[pick].ok;r.ok=r.firstTry=good;r.pick=pick;stage.timer(0);
   btns.forEach((b,i)=>{b.onpointerdown=null;b.classList.add(q.opts[i].ok?(good?'ok':'ans'):i===pick?'no':'off')});   // 틀려도 빨강 없음: 누른 칸 회색 테 · 정답 칸 밝은 흰 테 · 나머지는 접음
   stage.sfx(good?'perfect':'hit');
   if(!await reveal(q,r,good?PC.REV_OK:PC.REV_NG,good?'맞아요':''))return null}
  if(q.myRow)q.myRow.ok=!!r.ok;
  paceRows.push({type:q.again?'again':type,ask:ak,hint:q.hint||null,nT:r.nT,used:r.used,early:r.early,spoke:r.spoke,rt:r.rt,ok:!!r.ok,told:r.told==null?null:r.told,how:r.how,cut:r.cut});
  return r}

 // ── 끝: 「통했다」 순간(UX_SPEC §4-4 · 1.6초 안) ────────────────
 async function finale(ok,word,spokeOk,q,r4){
  if(!await stage.wait(.3))return;
  const s=q.sent,f=$('.sgFin');root.dataset.ph='fin';stage.state(null);
  f.innerHTML='<div class="fWord'+(ok?' ok':'')+'">'+word+'</div>'
   +'<div class="fCard"><div class="sgPa" data-m="text"><div class="t">상대</div><div class="j jp" lang="ja">'+esc(s.pa.jp)+'</div><div class="k">'+esc(s.pa.ko)+'</div></div><i class="fLink"></i>'
   +'<div class="fMe"><div class="t">내 대답</div><div class="j jp" lang="ja">'+esc(s.me.jp)+'</div><div class="k">'+esc(meanOf(s.key))+'</div></div></div>'
   +(ok?'<div class="fSub">'+(r4.how==='asr'?'방금, 글 없이 일본어로 대답했어요':(r4.spoke&&spokeOk!==false)||r4.told===true?'방금, 글 없이 소리 내어 대답했어요':'글 없이 듣고, 내 대답 뜻을 골랐어요')+'</div>':'');   /* 마지막 마디를 실제로 통과한 길대로(머리 주석) */
  if(ok){stage.glow('me');const t=ac.currentTime+.2;
   [523,659,784].forEach((hz,i)=>{const x=ac.createOscillator(),g=ac.createGain(),w=t+i*.08;x.type='square';x.frequency.value=hz;g.gain.setValueAtTime(.1,w);g.gain.exponentialRampToValueAtTime(.001,w+.07);x.connect(g);g.connect(ac.destination);x.start(w);x.stop(w+.09)});
   {const x=ac.createOscillator(),g=ac.createGain();x.frequency.setValueAtTime(110,t);x.frequency.exponentialRampToValueAtTime(60,t+.12);g.gain.setValueAtTime(.25,t);g.gain.exponentialRampToValueAtTime(.001,t+.14);x.connect(g);g.connect(ac.destination);x.start(t);x.stop(t+.16)}
   try{if(navigator.vibrate&&navigator.userActivation&&navigator.userActivation.hasBeenActive)navigator.vibrate([18,60,30])}catch(e){}}
  await stage.wait(1.3)}

 // ── 쉼 카드(3장 · CH3_SPEC §B-4): 창 안을 덮고 「다음 ›」을 내가 누름 → 「준비 — 시작!」(간지와 같은 신호 둘 · 0.85초) → 다음 마디 ──
 const CI={say:'<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 6.5h18a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9l-5.5 4.5v-4.5H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2z"/></svg>',mic:IC.mic,
  re:'<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 10h11a6 6 0 0 1 0 12h-7"/><path d="M10 5.5 5.5 10l4.5 4.5"/></svg>'};
 const CARD={mean:['say','뜻만 보고 말하기','이번엔 일본어 글 없이, 뜻만 보고 말해요.'],free:['mic','도움 없이 대답하기','상대 말만 듣고 대답해요. 글도 뜻도 없어요.'],again:['re','놓친 말 한 번 더','뜻을 보고 한 번 더 말해요.']};
 const GN={echo:'따라 말하기',mean:'뜻 보고 말하기',free:'도움 없이'};
 /* 판 첫 마디가 「지난 말 · 도움 없이」일 때 그 앞 카드(검수 12-19 #5) · 「어제」는 정말 어제일 때만(8차: 오늘 배운 말에 「어제」라 하지 않음) */
 const startCard=k=>['mic',o.miss&&o.miss===k?'아까 틀린 말 한 번 더':(L.rec.kept&&L.rec.kept().includes(k)?'아까 배운 말':L.rec.gap&&L.rec.gap()>0?'지난번에 배운 말':'어제 말')+' 먼저','도움 없이 말해 봐요. 상대 말만 듣고 대답해요.'];
 /* 카드를 걷기 전에 다음 마디 첫 화면을 먼저 그림(검수 12-19 #4 · 0.3초 동안 앞 마디 화면이 비치지 않게) — 그 마디가 소리와 함께 그릴 화면과 같은 꼴 · 띠 작은 글만 「곧 시작」 */
 const pre=q=>{if(!q)return;const s=q.sent;hint.textContent='';pvShow(false);root.dataset.ph='wait';
  if(q.again){say(s,{me:'mean'});band('think','곧 내 차례','')}
  else if(q.ask){say(s,{me:q.type==='echo'?'text':'mean',ask:true});band(q.type==='echo'?'listen':'think',q.type==='echo'?'듣기 · 묻는 말':'이번엔 내가 '+roleOf(q.key),'곧 시작')}
  else{say(s,{wv:q.type==='echo'?'strip':'big'});band('listen',q.type==='echo'?'듣기':'듣기 · 글 없이','곧 시작')}};
 async function restCard(from,n,to,next,miss){const K=to==='start'?startCard(next.key):CARD[to],el=$('.sgCard');
  el.innerHTML='<div class="cTop">'+(from?'✓ '+esc(GN[from])+' <b>'+n+'번</b> 끝':'')+'</div><div class="cMid"><div class="cIc">'+CI[K[0]]+'</div><small>다음</small><b>'+esc(K[1])+'</b><p>'+esc(K[2])+'</p>'
   +(miss&&miss.length?'<div class="cMiss">놓친 말 · '+esc(miss.join(' / '))+'</div>':'')+'<div class="cGo"></div></div>';
  root.classList.add('card');stage.glow(null);const foot=stage.foot;foot.innerHTML='<button type="button" class="btnMain sgGo lock">다음 ›</button>';foot.hidden=false;const t0=performance.now();
  const ok=await new Promise(r=>{let tm=0;const b=foot.firstChild,end=v=>{clearTimeout(tm);b.onclick=null;r(v)};setTimeout(()=>b.classList.remove('lock'),400);   /* 잠긴 0.4초는 흐리게(검수 12-19 #7) */
   b.onclick=()=>{if(performance.now()-t0>400)end(true)};if(AUTO)tm=setTimeout(()=>end(true),300);stage.wait(1e5).then(()=>end(false))});
  if(!ok||stage.aborted)return false;cardMs.push(Math.round(performance.now()-t0));foot.textContent='';foot.hidden=true;
  const g=el.querySelector('.cGo');g.textContent='준비';stage.sfx('tick');if(!await stage.wait(.45))return false;g.textContent='시작!';g.classList.add('go');stage.sfx('perfect');if(!await stage.wait(.4))return false;
  pre(next);root.classList.remove('card');el.innerHTML='';T=clock()+.3;return true}

 // ── 판 ────────────────────────────────────────────────────────
 const tStart=clock();
 say(bars[0].sent,{wv:bars[0].type==='echo'?'strip':'big'});band('listen',bars[0].type==='echo'?'듣기':'듣기 · 글 없이','곧 시작');hint.textContent=bars[0].type==='echo'?'내 대답을 먼저 들어요':(L.rec.kept&&L.rec.kept().includes(bars[0].key)?'오늘 배운 말이에요':'지난번에 배운 말이에요')+(PC.CARD?' · 상대 말을 듣고 대답해요':' · 상대 말을 듣고 바로 대답해요');   /* 8차: 오늘 배운 말에 「어제」라 하지 않음 */
 T=clock()+PC.START;   // 반주 · 시작 박 없이 1초 뒤 첫 소리(3장 1.5초)
 const first=[],retry=[],askRows=[];
 /* 3장: 도움이 한 단계 약해지는 마디 앞(따라 → 뜻 보고 · 뜻 보고 → 도움 없이) + 놓친 마디 다시 앞에 쉼 카드 · 그 밖의 이음매에는 다음 예고 줄 */
 const grp=q=>q.g||(q.type==='echo'?'echo':q.type==='mean'?'mean':'free'),weak=(a,b)=>(a==='echo'&&b==='mean')||(a==='mean'&&b==='free');
 const cardAt=i=>PC.CARD&&i>0&&weak(grp(seq[i-1]),grp(seq[i]));
 const pvOf=i=>{const a=seq[i],b=seq[i+1];if(!b||!PC.PREV_AT||cardAt(i+1))return '';
  if(b.ask&&!a.ask)return '다음 · 역할 바꿔 내가 '+roleOf(b.key);
  if(a.hint==='head'&&b.hint==null&&!b.ask)return '다음 · 한 번 더, 이번엔 첫마디도 없이';
  if(!a.ask&&a.key!==b.key&&b.type==='echo')return '다음 · 오늘 말, 먼저 듣고 따라';return ''};
 let gn=0;
 if(PC.HOLD_ECHO!=null)seq.forEach((q,i)=>{if(q.type==='echo'&&!cardAt(i+1))q.hold=PC.HOLD_ECHO});   /* 3장: 따라 마디 머무름 1.0초 · 도움이 줄어드는 마디 앞만 HOLD(1.8초) */
 if(PC.CARD&&seq[0].type==='free'&&seq[0].hint==null&&!await restCard(null,0,'start',seq[0]))return;   /* 3장: 「지난 말 · 도움 없이」로 시작하는 판은 그 앞에 카드 */
 for(let i=0;i<seq.length;i++){if(i>0&&grp(seq[i])!==grp(seq[i-1])){if(cardAt(i)&&!await restCard(grp(seq[i-1]),gn,grp(seq[i]),seq[i]))return;gn=0}
  PV=pvOf(i);const r=await playBar(seq[i],i);if(!r)return;gn++;(seq[i].ask?askRows:first).push(r)}   // 묻기 마디는 통과 판정 · first 에 안 넣음
 PV='';
 // 놓친 마디(따라 말하기 빼고)만 「뜻 보고 말하기」 꼴로 한 번씩 다시(최대 2 · 상대 말 없이 짧게)
 const miss=first.filter(f=>f.how!=='echo'&&!f.ok).slice(0,2);
 const mq=await Promise.all(miss.map(m=>bufs(P.again(bars[m.bar-1]))));if(stage.aborted)return;
 if(miss.length&&PC.CARD&&!await restCard('free',gn,'again',mq[0],[...new Set(mq.map(q=>meanOf(q.key)))]))return;   /* 놓친 말 · 그 문장 뜻 한 줄(검수 12-19 #7) */
 for(let i=0;i<miss.length;i++){const q=mq[i],r=await playBar(q,seq.length+i);if(!r)return;
  retry.push({key:r.key,bar:r.bar,ok:r.ok})}
 if(!await stage.at(T+out))return;
 const up=first.filter(f=>f.how!=='echo'),passN=up.filter(f=>f.ok).length,free=first.filter(f=>f.hint==null),ok=passN>=2&&first[3].ok,caught=retry.filter(x=>x.ok).length;
 const word=ok?'통했다':caught?'다시 붙잡았다':'내일 한 번 더',asrUsed=first.some(f=>f.how==='asr'||f.how==='none'||f.asr),spokeOk=asrUsed?first.some(f=>f.asr):null;
 await finale(ok,word,spokeOk,bars[3],first[3]);if(stage.aborted)return;
 // 내 목소리 하나 고르기: 도움 없는 마디 > 통과한 마디 > 따라 말하기가 아닌 마디 > 뒤 마디
 const best=myRec.map((m,i)=>[(m.hint==null?8:0)+(m.ok?4:0)+(m.echo?0:2)+i/100,m]).sort((a,b)=>b[0]-a[0]).map(x=>x[1])[0]||null;
 const nW=env?Math.min(64,env.length):0,meWave=nW?Array.from({length:nW},(_,i)=>{const a=Math.floor(i*env.length/nW),b=Math.max(a+1,Math.floor((i+1)*env.length/nW));return Math.round(Math.max(...env.slice(a,b))*100)/100}):null;
 return {ok,word,spokeOk,asked,myRec:myRec.map(m=>({key:m.key,bar:m.bar,hint:m.hint,ok:m.ok,buf:m.buf})),myBuf:best?best.buf:null,myKey:best?best.key:null,
  first,said:free.filter(f=>f.how==='asr'||(f.how==='self?'&&f.spoke)).length,asr:asrUsed,mic,voiced:mic?up.filter(f=>f.spoke).length:null,rt:first.map(f=>f.rt),
  retried:retry.length,caught,retry,passN,of:3,meWave,heard,taps:0,reps:heard+first.filter(f=>f.spoke).length+askRows.filter(f=>f.spoke).length,secs:Math.round((clock()-tStart)*10)/10,
  pace:{secs:Math.round((clock()-tStart)*10)/10,calm:PC===PACE_CALM,bars:paceRows,cardMs,toldMs},   /* 시범 기록(core 가 폰 안에 적음 · 모든 장) */
  askSaid:askRows.filter(f=>f.said).length,askOf:askRows.length,ask:askRows.map(f=>({key:f.key,type:f.type,said:f.said,how:f.how,ok:f.ok,spoke:f.spoke,heard:f.heard,told:f.told})),askRec:askRec.map(m=>({key:m.key,bar:m.bar,hint:m.hint,buf:m.buf}))}
 }finally{dead=true;meW.destroy();if(tape)tape.close();if(A)A.micClose()}}});

// ── 「다음부터 말을 알아듣게 할까요?」 — 첫 입 판 결과 뒤에 한 번(결과 카드/뼈대가 부름) ──
L.asrOffer=function(){return new Promise(async done=>{
 await asrReady;const A=L.asr;if(!A||A.stored()!=null)return done(null);
 const ov=document.createElement('div');ov.className='sgOffer';(document.getElementById('app')||document.body).append(ov);
 const end=v=>{ov.remove();done(v)};
 const ui=(q,sub,btn,bar)=>{ov.innerHTML='<div class="oIn"><div class="oIco">'+IC.mic+'</div><div class="oQ">'+q+'</div><div class="oS">'+sub+'</div>'+(bar?'<div class="oBar"><i></i></div><div class="oTx">준비 중…</div>':'')+'</div><div class="oBtns">'+btn+'</div>'};
 ui('다음부터 말을 알아듣게 할까요?','내 대답을 듣고 맞는지 알려 줘요<br>약 50MB 한 번 받기 · 소리는 폰 밖으로 나가지 않아요','<button type="button" class="oB main" data-v="on">켜기</button><button type="button" class="oB" data-v="off">지금처럼 스스로 확인</button>');
 ov.onclick=async e=>{const b=e.target.closest('button');if(!b)return;const v=b.dataset.v;
  if(v==='off'){A.setPref('off');return end('self')}
  if(v==='bg')return end('on');
  if(v!=='on')return;
  ui('말 알아듣기를 준비해요','처음 한 번만 받아요<br>소리는 폰 밖으로 나가지 않아요','<button type="button" class="oB" data-v="bg">뒤에서 받을게요</button>',true);
  if(!await A.micOpen()){A.setPref('off');ov.querySelector('.oTx').textContent='마이크를 쓸 수 없어 스스로 확인으로 할게요';return setTimeout(()=>end('self'),1400)}
  A.micClose();A.setPref('on');
  const fill=ov.querySelector('.oBar i'),tx=ov.querySelector('.oTx');
  const ok=await A.load(p=>{if(!fill.isConnected)return;fill.style.width=(p.open?100:p.got/p.total*100).toFixed(1)+'%';tx.textContent=p.open?'여는 중… 몇 초만요':'받는 중 '+Math.round(p.got/1048576)+' / '+Math.round(p.total/1048576)+'MB'});
  if(!ov.isConnected)return;
  tx.textContent=ok?'준비됐어요 · 다음 판부터 들어요':'지금은 못 받았어요 · 다음에 다시 해 볼게요';setTimeout(()=>end('on'),1000)}})};
L.asrOffer.due=()=>!!(L.asr&&L.asr.stored()==null);
})();
