/* 도카도카 비트 · 라이브 무대(시제품) — asr.js   폰 안 말 알아듣기(받아 부르기용)   2026-12-17
   lab/say.html(말하기 확인 시제품)의 길을 그대로 옮긴 모듈: 모델 받기(Cache API) · 마이크 → 인식기 · 마지막 결과 기다리기 · norm/near 맞춤(한자 비용 2).
   모델 · 인식기 파일은 ../asr/ 것을 그대로 쓰고 캐시 이름(dkbeat-asr-v1)도 say.html 과 같다 → 한 번만 받는다.
   소리는 이 페이지(웹 워커) 안에서만 쓰고 저장 · 전송하지 않는다.

   LIVE.asr = {
     pref() -> 'on' | 'self' | null(아직 권한 적 없음 → 판은 스스로 확인으로 돎)      // ?asr=on|self 가 있으면 그것이 먼저(시험용)
     setPref('on'|'off') · stored() -> 'on'|'off'|null   // 권하는 화면은 g_sing.js 의 LIVE.asrOffer()
     ready                                              // 모델이 열려 있나
     load(onProg?) -> Promise<boolean>                  // 모델 받기 + 열기. onProg({got,total,open})  실패 = false(조용히)
     warm()                                             // pref 가 'on' 이고 모델이 폰에 있으면 미리 열어 둠
     micGranted() -> Promise<boolean>                   // 묻지 않고 권한이 이미 있는지만
     micOpen() -> Promise<boolean> · micClose() · micOn · level() 0~1
     listen({rec:boolean, clock:()=>초}) -> 듣기 한 번 {
        t0, onset(말 시작 시각 · 없으면 null), lastLoud, sofar(지금까지 받아 적은 글),
        final(ms) -> Promise<글>(더 넣지 않고 마지막 결과를 기다림 · ms 넘으면 지금까지 것), stop() }
     judge(heard, {target, near:[글…], others:[…]}) -> {kind:'ok'|'near'|'none', heard, top}
        target · others = {key, jp, chunks:[{t,r}], alias:[…]}   닫힌 목록 1위가 target 이면 ok · 이 문장의 near 면 near · 그 밖은 none
     norm · near · dist · whole · chunkOK                (시험용으로도 씀) }  */
(function(){'use strict';
const L=window.LIVE,Q=new URLSearchParams(location.search);
const MODEL='../asr/ja-small.tar.gz',VOSK='../asr/vosk.js',CACHE='dkbeat-asr-v1',PKEY='dkbeat.lab.live.asr',MODEL_BYTES=49705815;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

// ── 맞춤 규칙(say.html 과 같음) ──────────────────────────────────
const KD={'0':'〇','1':'一','2':'二','3':'三','4':'四','5':'五','6':'六','7':'七','8':'八','9':'九'};
function norm(s){return String(s||'').normalize('NFKC').replace(/[\s、。，．,.!?！？「」『』…〜]/g,'').replace(/[0-9]/g,d=>KD[d])
 .replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60))}
const isK=c=>/[一-鿿]/.test(c);
// p 전체가 t 의 어딘가(free=true · 앞뒤 공짜) 또는 t 전체(free=false)와 얼마나 다른가 · 한자가 낀 바꿈 · 빠짐은 2
function ed(p,t,free){const P=[...p],T=[...t];let prev=new Array(T.length+1).fill(0),pc=0;
 if(!free)for(let j=1;j<=T.length;j++)prev[j]=prev[j-1]+(isK(T[j-1])?2:1);
 for(let i=1;i<=P.length;i++){pc+=isK(P[i-1])?2:1;const cur=[pc];
  for(let j=1;j<=T.length;j++){const sub=P[i-1]===T[j-1]?0:(isK(P[i-1])||isK(T[j-1]))?2:1;
   cur[j]=Math.min(prev[j-1]+sub,prev[j]+(isK(P[i-1])?2:1),cur[j-1]+(isK(T[j-1])?2:1))}
  prev=cur}
 return free?Math.min(...prev):prev[T.length]}
const near=(p,t)=>ed(p,t,true),dist=(p,t)=>ed(p,t,false),len=s=>[...s].length;
const whole=(a,h)=>!!a&&!!h&&Math.abs(len(a)-len(h))<=3&&near(a,h)<=Math.floor(len(a)/6)&&near(h,a)<=Math.floor(len(h)/6);
function chunkOK(ch,h){if(!h)return false;const vs=[...new Set([ch.t,ch.r].map(norm))].filter(Boolean);return vs.some(v=>near(v,h)<=Math.floor(len(v)/6))}
// 닫힌 목록에서 1위 고르기
function judge(heard,o){const h=norm(heard),out={kind:'none',heard:heard||'',top:null};if(!h)return out;
 const list=[];
 const sent=(s,role)=>{const forms=[...new Set([s.jp].concat(s.alias||[]).map(norm))].filter(Boolean);
  const pass=(s.chunks&&s.chunks.length&&s.chunks.every(c=>chunkOK(c,h)))||forms.some(f=>whole(f,h));
  if(pass)list.push({role,key:s.key||null,d:Math.min(...forms.map(f=>dist(f,h)))})};
 sent(o.target,'target');
 for(const t of o.near||[]){const f=norm(t);if(whole(f,h))list.push({role:'near',key:null,d:dist(f,h)})}
 for(const s of o.others||[])if(s.key!==o.target.key&&norm(s.jp)!==norm(o.target.jp))sent(s,'other');
 if(!list.length)return out;
 // 같은 거리면 정답이 아닌 쪽으로(잘못 통과를 막는 쪽)
 const rank={near:0,other:1,target:2};list.sort((a,b)=>a.d-b.d||rank[a.role]-rank[b.role]);
 out.top=list[0];out.kind=list[0].role==='target'?'ok':list[0].role==='near'?'near':'none';return out}

// ── 켜기/끄기 기억 ───────────────────────────────────────────────
function stored(){try{const v=JSON.parse(localStorage.getItem(PKEY));if(v&&(v.v==='on'||v.v==='off'))return v.v;if(v&&v.v==='self')return 'off'}catch(e){}return null}   // null = 아직 권한 적 없음
function pref(){const q=Q.get('asr');if(q==='on'||q==='self')return q;const v=stored();return v==='on'?'on':v==='off'?'self':null}
function setPref(v){try{localStorage.setItem(PKEY,JSON.stringify({v:v==='on'?'on':'off',date:L.today()}))}catch(e){}}

// ── 모델(한 번 받으면 폰에 보관) ─────────────────────────────────
let model=null,loading=null;
function loadScript(u){return new Promise((ok,ng)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>ng(new Error('vosk.js'));document.head.appendChild(s)})}
async function cached(){try{return !!(await (await caches.open(CACHE)).match(MODEL))}catch(e){return false}}
async function modelBlob(onProg){
 let c=null,r=null;try{c=await caches.open(CACHE);r=await c.match(MODEL)}catch(e){}
 if(r)return r.blob();
 const f=await fetch(MODEL);if(!f.ok)throw new Error('모델 '+f.status);
 const total=+f.headers.get('content-length')||MODEL_BYTES,rd=f.body.getReader(),parts=[];let got=0;
 for(;;){const {done,value}=await rd.read();if(done)break;parts.push(value);got+=value.length;if(onProg)onProg({got,total,open:false})}
 const b=new Blob(parts,{type:'application/gzip'});
 if(c)try{await c.put(MODEL,new Response(b))}catch(e){}
 return b}
const progFns=new Set();
function load(onProg){
 if(model)return Promise.resolve(true);
 if(onProg)progFns.add(onProg);
 if(!loading){const tell=p=>progFns.forEach(f=>{try{f(p)}catch(e){}});
  loading=(async()=>{
   const [b]=await Promise.all([modelBlob(tell),window.Vosk?0:loadScript(VOSK)]);
   tell({got:b.size,total:b.size,open:true});
   const u=URL.createObjectURL(b);
   try{model=await window.Vosk.createModel(u)}finally{URL.revokeObjectURL(u)}
   return true})().catch(e=>{console.warn('[asr] 준비 못 함 →  스스로 확인으로',e&&e.message);return false}).finally(()=>{loading=null;progFns.clear()})}
 return loading}
async function warm(){if(pref()==='on'&&!model&&await cached())load()}

// ── 마이크 ───────────────────────────────────────────────────────
let M=null,cur=null,lv=0;   // M = {st,ac,proc}
async function micGranted(){try{const p=await navigator.permissions.query({name:'microphone'});return p.state==='granted'}catch(e){return false}}
async function micOpen(){
 if(M)return true;
 try{const st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1}});
  let ac;try{ac=new AudioContext({sampleRate:16000})}catch(e){ac=new AudioContext()}
  const src=ac.createMediaStreamSource(st),proc=ac.createScriptProcessor(1024,1,1),mute=ac.createGain();mute.gain.value=0;
  src.connect(proc);proc.connect(mute);mute.connect(ac.destination);proc.onaudioprocess=onAudio;
  if(ac.state!=='running')ac.resume();
  M={st,ac,proc};lv=0;return true}catch(e){return false}}
function micClose(){if(cur)cur.stop();if(!M)return;const m=M;M=null;lv=0;
 try{m.proc.onaudioprocess=null;m.proc.disconnect()}catch(e){}m.st.getTracks().forEach(t=>t.stop());try{m.ac.close()}catch(e){}}
const LOUD=.015;   // say.html 과 같은 문턱(RMS)
function onAudio(e){
 const x=e.inputBuffer.getChannelData(0);let s=0;for(let i=0;i<x.length;i++)s+=x[i]*x[i];const rms=Math.sqrt(s/x.length);
 lv=Math.max(clamp(rms*5,0,1),lv*.6);
 const c=cur;if(!c||c.done)return;
 const now=c.clock(),blk=x.length/M.ac.sampleRate;
 if(c.rec)try{c.rec.acceptWaveformFloat(new Float32Array(x),M.ac.sampleRate)}catch(err){}
 if(rms>LOUD){c.loud++;if(c.loud===1)c.first=now-blk;if(c.loud>=2&&c.onset==null)c.onset=c.first;if(c.loud>=2)c.lastLoud=now}else c.loud=0}
function listen(o){
 if(cur)cur.stop();
 const c={t0:o.clock(),clock:o.clock,onset:null,lastLoud:0,loud:0,first:0,done:false,rec:null,txt:[],partial:'',wake:null,
  get text(){return c.txt.join(' ')},get sofar(){return (c.txt.join(' ')+' '+c.partial).trim()},
  stop(){if(c.done)return;c.done=true;if(cur===c)cur=null;if(c.rec){try{c.rec.remove()}catch(e){}c.rec=null}},
  final(ms){return new Promise(ok=>{
   if(c.done||!c.rec)return ok(c.sofar);
   const rec=c.rec;c.done=true;if(cur===c)cur=null;let fin=false;
   const end=t=>{if(fin)return;fin=true;clearTimeout(tm);c.rec=null;try{rec.remove()}catch(e){}ok(t)};
   const tm=setTimeout(()=>end(c.sofar),ms||1200);
   c.wake=()=>end(c.text);
   try{rec.retrieveFinalResult()}catch(e){end(c.sofar)}})}};
 if(o.rec&&model&&M){try{const rec=new model.KaldiRecognizer(M.ac.sampleRate);
   rec.on('result',m=>{const t=m.result&&m.result.text;if(t)c.txt.push(t);c.partial='';if(c.wake)c.wake()});
   rec.on('partialresult',m=>{c.partial=(m.result&&m.result.partial)||''});
   c.rec=rec}catch(e){c.rec=null}}
 cur=c;return c}

L.asr={pref,setPref,stored,load,warm,cached,micGranted,micOpen,micClose,listen,judge,norm,near,dist,whole,chunkOK,
 get ready(){return !!model},get micOn(){return !!M},level:()=>M?lv:0};
// 켜 둔 기기는 홈에 있는 동안 미리 열어 둠(판이 시작될 때 기다리지 않게)
setTimeout(()=>{warm()},1200);
})();
