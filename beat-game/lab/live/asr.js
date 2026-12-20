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

// ── 덩어리마다 맞았나(12-20 S9 시범 · 맞을 때까지 다시 말하기) ─────────
/* 가나 읽기 기준: 덩어리 글을 「한자 그대로 · 한자 자리를 읽기로 바꾼 꼴 전부 · 읽기」로 늘리고, 들린 말도 「별칭에서 배운 바꿈(金 → きむ · 換気 → 寒気) · 아는 한자의 읽기」로 늘려
   어느 쌍이든 덩어리 길이 6글자마다 1글자까지 다르면 맞음(norm: 문장부호 · 띄어쓰기 · 가타카나/히라가나 차이 무시). 문장 별칭은 덩어리 자리로 잘라 그 덩어리의 꼴로도 씀.
   chkPrep() 한 번(1권 · 2권 모든 문장 · 별칭 두 표) → chkInfo(key,'me'|'pa') → check(heard, info) = {hits:[bool…], n, of, all, heard} */
const KJ=/[一-鿿々]/,KRUN=/([一-鿿々]+)/;
const RD=new Map(),SUB=new Map(),ALS={me:{},pa:{}};let prepP=null;
const addSet=(m,k,v)=>{if(!k||!v||k===v)return;let s=m.get(k);if(!s)m.set(k,s=new Set());s.add(v)};
/* 한자 자리 ↔ 읽기: 「寒気がする」 + 「さむけがする」 → [['寒気','さむけ'],['がする',null]] (못 맞추면 null) */
function segs(jp,kana){const j=norm(jp),k=norm(kana);if(!j)return null;const parts=j.split(KRUN).filter(Boolean);if(!parts.some(p=>KJ.test(p)))return parts.map(p=>[p,null]);if(!k)return null;
 const m=new RegExp('^'+parts.map(p=>KJ.test(p)?'(.+?)':p.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('')+'$').exec(k);if(!m)return null;let i=1;return parts.map(p=>KJ.test(p)?[p,m[i++]]:[p,null])}
function mixes(sg){let out=[''];for(const [p,r] of sg){const nx=[];for(const o of out){nx.push(o+p);if(r&&nx.length<64)nx.push(o+r)}out=nx.slice(0,64)}return out}
/* 글자 맞대기(편집 거리 길) → [[a글자|'', b글자|''] …] */
function ops(a,b){const A=[...a],B=[...b],n=A.length,m=B.length,D=[];for(let i=0;i<=n;i++){D.push(new Array(m+1).fill(0));D[i][0]=i}for(let j=0;j<=m;j++)D[0][j]=j;
 for(let i=1;i<=n;i++)for(let j=1;j<=m;j++)D[i][j]=Math.min(D[i-1][j-1]+(A[i-1]===B[j-1]?0:1),D[i-1][j]+1,D[i][j-1]+1);
 const o=[];let i=n,j=m;while(i>0||j>0){if(i>0&&j>0&&D[i][j]===D[i-1][j-1]+(A[i-1]===B[j-1]?0:1)){o.push([A[i-1],B[j-1]]);i--;j--}else if(i>0&&D[i][j]===D[i-1][j]+1){o.push([A[i-1],'']);i--}else{o.push(['',B[j-1]]);j--}}
 return o.reverse()}
/* 별칭(받아 적힌 꼴) a 와 정답 b 의 다른 곳 → 바꿈 표(옆 한자까지 묶음: 風 + 邪 빠짐 → 風 ⇒ 風邪) */
function learnSub(a,b){const o=ops(a,b),diff=o.map(x=>x[0]!==x[1]);
 for(let s=0;s<o.length;s++){if(!diff[s]||(s&&diff[s-1]))continue;let e=s;while(e+1<o.length&&diff[e+1])e++;let l=s,r=e;
  while(l>0&&!diff[l-1]&&KJ.test(o[l-1][0]))l--;while(r+1<o.length&&!diff[r+1]&&KJ.test(o[r+1][0]))r++;
  const A=o.slice(l,r+1).map(x=>x[0]).join(''),B=o.slice(l,r+1).map(x=>x[1]).join('');if(A&&B&&A.length<=6&&KJ.test(A))addSet(SUB,A,B)}}   /* 한자가 낀 바꿈만(を ⇒ もう 같은 가나 바꿈은 다른 말을 맞다고 함) */
/* 별칭을 덩어리 자리로 자름(덩어리 글을 이으면 문장과 같을 때만) */
function splitAs(al,cks){const b=cks.join(''),o=ops(al,b);let acc=0;const bd=cks.slice(0,-1).map(c=>acc+=c.length);
 let ia=0,ib=0,q=0,last=0;const out=[];for(const [x,y] of o){if(y&&q<bd.length&&ib===bd[q]){out.push([...al].slice(last,ia).join(''));last=ia;q++}if(x)ia++;if(y)ib++}
 out.push([...al].slice(last).join(''));return out.length===cks.length?out:null}
/* 아는 한자 덩어리의 읽기로 바꾼 꼴(가장 긴 것부터 · 꼴 수 상한) */
function kanaVars(h){let out=[''];const ch=[...h];let i=0;
 while(i<ch.length){if(!KJ.test(ch[i])){out=out.map(o=>o+ch[i]);i++;continue}
  let k=0,rs=null;for(let q=Math.min(ch.length,i+6);q>i;q--){const s=ch.slice(i,q).join('');if(RD.has(s)){k=q;rs=[...RD.get(s)].slice(0,3);break}}
  if(!rs){out=out.map(o=>o+ch[i]);i++;continue}
  const nx=[];for(const o of out)for(const r of rs)if(nx.length<12)nx.push(o+r);out=nx;i=k}
 return out}
function heardVars(h){const vs=new Set([h]);
 for(const [a,bs] of SUB){if(vs.size>=40)break;for(const v of [...vs])if(v.includes(a))for(const b of bs)if(vs.size<40)vs.add(v.split(a).join(b))}
 for(const v of [...vs])for(const k of kanaVars(v))if(vs.size<120)vs.add(k);
 return [...vs]}
/* 모든 문장 · 별칭을 한 번 읽음(1권 · 2권 · 묻는 말 · 내 대답) */
function sides(k,X){const s=L.sent(k);if(!s)return [];const x=(X||{})[k]||{};
 return ['me','pa'].map(w=>({key:k,w,jp:s[w].jp,kana:s[w].kana,cks:s[w].chunks.map((c,j)=>({t:c.jp,r:(w==='me'?(x.cr||[])[j]:'')||c.kana||''}))}))}
function chkPrep(){return prepP||(prepP=(async()=>{
 const here=((document.querySelector('script[src*="asr.js"]')||{}).src||'asr.js').replace(/[^/]*$/,'');
 const [X,al,aq]=await Promise.all([L.extra?L.extra().catch(()=>({})):{},...['asr_alias.json','asr_alias_ask.json'].map(f=>fetch(here+f).then(r=>r.json()).catch(()=>({})))]);
 ALS.me=al;ALS.pa=aq;
 for(const k of L.order||[]){for(const sd of sides(k,X)){
   for(const c of sd.cks){const g=segs(c.t,c.r);if(g)for(const [p,r] of g)if(r)addSet(RD,p,r)}
   const g=segs(sd.jp,sd.kana);if(g)for(const [p,r] of g)if(r)addSet(RD,p,r);
   for(const a of ((sd.w==='me'?al:aq)[k]||{}).alias||[])learnSub(norm(a),norm(sd.jp))}
  for(const w of (L.item&&L.item(k)||{}).w||[]){const g=segs(w[0],w[1]);if(g)for(const [p,r] of g)if(r)addSet(RD,p,r)}}
 chkPrep.X=X;return true})())}
function chkInfo(k,w){const sd=sides(k,chkPrep.X).find(x=>x.w===w);if(!sd)return null;const cks=sd.cks.map(c=>norm(c.t));
 const als=(((w==='me'?ALS.me:ALS.pa)[k]||{}).alias||[]).map(a=>splitAs(norm(a),cks)).filter(Boolean);
 return {key:k,w,jp:sd.jp,chunks:sd.cks.map((c,j)=>{const vs=new Set([norm(c.t),norm(c.r)]);const g=segs(c.t,c.r);if(g)for(const v of mixes(g))vs.add(v);for(const a of als)vs.add(a[j]);vs.delete('');return {t:c.t,r:c.r,vs:[...vs]}})}}
function check(heard,info){const h=norm(heard),of=info.chunks.length,out={hits:info.chunks.map(()=>false),n:0,of,all:false,heard:String(heard||'').replace(/\s+/g,'')};if(!h)return out;
 const hv=heardVars(h);out.hits=info.chunks.map(c=>c.vs.some(v=>{const t=Math.floor(len(v)/6);return hv.some(x=>near(v,x)<=t)}));
 out.n=out.hits.filter(Boolean).length;out.all=out.n===of;return out}

/* 판정 한 줄 · 못 쓸 때 한 줄(g_role · g_words 가 같은 글을 씀)
   12-20 첫 사용자 검수: o = {k: 이 마디 몇 번째 녹음, fails: 지금까지 다 못 맞힌 녹음 수(이번 것 포함), sound: 소리 막대가 움직였나}
   · 2번 이상 만에 다 맞음 = 「n번 만에 붙잡았어요!」 + 도장 「다시 해서 통과」 · 하나도 못 맞혔는데 소리는 들어옴 = 「소리는 들렸어요 · 문장과 달라요 · 원어민 듣고 다시」
   · 「잘 안 들렸어요」는 소리 막대가 안 움직였을 때만 · 세 번째 실패부터 아래 「괜찮아요 · 내일 다시 나와요」 */
function verdict(c,o){o=o||{};const k=o.k||1;
 return c.all?{cls:'ok',t:k>=2?'✓ '+k+'번 만에 붙잡았어요!':'✓ 다 알아들었어요',seal:k>=2?'다시 해서<br>통과':'통과'}
  :c.n?{cls:'part',t:c.of+'덩어리 중 '+c.n+'개 · 다시 해 볼까요?'}
  :o.sound===false?{cls:'none',t:'잘 안 들렸어요 · 다시 해 볼까요?'}:{cls:'none',t:'소리는 들렸어요 · 문장과 달라요 · 원어민 듣고 다시'}}
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* 판정 줄 HTML: o 는 verdict 와 같음 + tip(그날 처음 못 맞힘 → 흐린 말 누르기 안내) */
function topHtml(c,o){o=o||{};const v=verdict(c,o);
 return '<div class="ckV '+v.cls+'"><span>'+esc(v.t)+'</span>'+(c.all?'<i class="ckSeal'+(o.k>=2?' two':'')+(o.stamp?' stamp':'')+'">'+v.seal+'</i>':'')+'</div>'
  +(!c.all&&(o.fails||0)>=3?'<div class="ckOkay">괜찮아요 · 내일 다시 나와요</div>':'')+(!c.all&&o.tip?'<div class="ckTip">흐린 말을 누르면 그 부분만 들려요</div>':'')}
/* 다시 말하는 동안 지난 결과를 작게 */
const prevHtml=c=>c?'<div class="ckPrev">지난번 '+c.n+'/'+c.of+'</div>':'';
/* 그날 한 번만(흐린 말 안내 · 시범 안내 한 장): 처음 부르면 true 를 주고 적어 둠 · 저장이 안 되면 이 페이지 동안만 */
const OKEY='dkbeat.lab.live.asrOnce',onceMem={};
function once(name){const d=L.today?L.today():'';let m={};try{m=JSON.parse(localStorage.getItem(OKEY))||{}}catch(e){}
 if(m[name]===d||onceMem[name]===d)return false;m[name]=d;onceMem[name]=d;try{localStorage.setItem(OKEY,JSON.stringify(m))}catch(e){}return true}
function seen(name){const d=L.today?L.today():'';try{return (JSON.parse(localStorage.getItem(OKEY))||{})[name]===d}catch(e){return onceMem[name]===d}}
/* 시범 안내 한 장(S9 · 첫 녹음 단계 앞): 꺼져 있고 · 모델이 폰에 없고 · 그날 아직 안 봤을 때만. host 위를 덮고 'on' | 'later' 를 돌려줌 */
async function pilotNeed(){if(pref()==='on'||model||fakeOpen||loading)return false;if(seen('pilot'))return false;if(!FAKE&&await cached())return false;return true}
function pilotCard(host){once('pilot');return new Promise(r=>{const d=document.createElement('div');d.className='ckCard';
 d.innerHTML='<div class="ckCt">2권 1장</div><h1>이 장은 <em>말 알아듣기</em> 시범</h1>'
  +'<div class="ckEx"><div class="ckV part"><span>2덩어리 중 1개 · 다시 해 볼까요?</span></div><div class="jp" lang="ja"><span class="cH">朝から</span><span class="cM">寒気がするんです</span></div><div class="ckExK">맞은 곳은 연두 · 못 알아들은 곳은 흐리게</div></div>'
  +'<p>말하면 맞은 곳을 보여 줘요 · 될 때까지 다시</p>'
  +'<div class="ckBtns"><button type="button" class="ckYes">켜기 · 약 '+Math.round(MODEL_BYTES/1e6)+'MB</button><small>와이파이에서 받기를 권해요 · 소리는 폰 안에만</small><button type="button" class="ckNo">나중에</button></div>';
 host.append(d);const t0=performance.now(),end=v=>{if(performance.now()-t0<400)return;d.remove();r(v)};
 d.querySelector('.ckYes').onclick=()=>end('on');d.querySelector('.ckNo').onclick=()=>end('later')})}
let lastProg=null;
function offState(on){if(on&&(FAKE?fakeOpen:model))return {t:'이제 다시 말해 보세요 ↓',btn:null,ready:true};   /* on = 그 판이 알아듣기를 켜 둠 · 12-20 검수 🟢: 켠 뒤 = 연두 한 줄 */
 if(loading){const p=lastProg;return {t:!p?'말 알아듣기 준비 중':p.open?'말 알아듣기 여는 중 · 몇 초만요':'말 알아듣기 받는 중 · '+Math.round(p.got/1048576)+' / '+Math.round(p.total/1048576)+'MB',btn:null}}
 if(failed)return {t:'이 폰에서는 말 알아듣기가 안 돼요',btn:null};
 return {t:'말 알아듣기를 켜면 맞았는지 보여 줘요',btn:'켜기 · 약 '+Math.round(MODEL_BYTES/1e6)+'MB'}}

/* 시험용 꼬리 &asrfake=ok,half,none,…(헤드리스는 모델이 안 열림): 모델이 열린 것처럼 · 듣기 한 번마다 다음 말을 「알아들음」(다 쓰면 마지막 것을 되풀이)
   ok = 정답 문장 · half = 끝 덩어리를 뺀 앞부분 · first = 첫 덩어리 · none = 아무것도 · other = 상대 줄 · 그 밖 = 그 글 그대로 · 맨 앞 dl = 받는 중(진행 표시)을 20초 흉내 */
const FQ=(Q.get('asrfake')||'').split(',').filter(Boolean);let fakeI=0,fakeOff=FQ[0]==='off';if(fakeOff)FQ.shift();let fakeDl=fakeOff||FQ[0]==='dl';if(FQ[0]==='dl')FQ.shift();   /* 맨 앞 off = 꺼진 사람(시범 안내 한 장 · 켜기 → 받는 중 흉내) */
const FAKE=FQ.length>0;
function fakeText(w){const t=FQ[Math.min(fakeI++,FQ.length-1)];w=w||{};const c=w.chunks||[];
 return t==='ok'?w.jp||'':t==='half'?c.slice(0,-1).join(''):t==='first'?c[0]||'':t==='none'?'':t==='other'?w.other||'':t}

// ── 켜기/끄기 기억 ───────────────────────────────────────────────
function stored(){try{const v=JSON.parse(localStorage.getItem(PKEY));if(v&&(v.v==='on'||v.v==='off'))return v.v;if(v&&v.v==='self')return 'off'}catch(e){}return null}   // null = 아직 권한 적 없음
function pref(){if(FAKE&&!fakeOff)return 'on';if(FAKE&&fakeOff){const v=stored();return v==='on'?'on':v==='off'?'self':null}const q=Q.get('asr');if(q==='on'||q==='self')return q;const v=stored();return v==='on'?'on':v==='off'?'self':null}
function setPref(v){try{localStorage.setItem(PKEY,JSON.stringify({v:v==='on'?'on':'off',date:L.today()}))}catch(e){}}

// ── 모델(한 번 받으면 폰에 보관) ─────────────────────────────────
let model=null,loading=null,failed=false,fakeOpen=FAKE&&!fakeDl;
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
const progFns=new Set([p=>{lastProg=p}]);
function load(onProg){
 if(FAKE){if(fakeOpen)return Promise.resolve(true);if(onProg)progFns.add(onProg);   /* 시험: 받는 중 20초 흉내 */
  if(!loading){const tell=p=>progFns.forEach(f=>{try{f(p)}catch(e){}});loading=(async()=>{for(let i=1;i<=40;i++){await new Promise(r=>setTimeout(r,500));tell({got:MODEL_BYTES*i/40,total:MODEL_BYTES,open:i>=38})}fakeOpen=true;return true})().finally(()=>{loading=null;progFns.clear();progFns.add(p=>{lastProg=p})})}
  return loading}
 if(model)return Promise.resolve(true);
 if(onProg)progFns.add(onProg);
 if(!loading){const tell=p=>progFns.forEach(f=>{try{f(p)}catch(e){}});
  loading=(async()=>{
   const [b]=await Promise.all([modelBlob(tell),window.Vosk?0:loadScript(VOSK)]);
   tell({got:b.size,total:b.size,open:true});
   const u=URL.createObjectURL(b);
   try{model=await window.Vosk.createModel(u)}finally{URL.revokeObjectURL(u)}
   failed=false;return true})().catch(e=>{console.warn('[asr] 준비 못 함 →  스스로 확인으로',e&&e.message);failed=true;return false}).finally(()=>{loading=null;progFns.clear();progFns.add(p=>{lastProg=p})})}
 return loading}
async function warm(){if(FAKE)return;if(pref()==='on'&&!model&&await cached())load()}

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
 if(o.rec&&FAKE&&fakeOpen){c.rec={fake:true};c.final=()=>{c.done=true;if(cur===c)cur=null;return new Promise(ok=>setTimeout(()=>ok(fakeText(o.want)),150))}}   /* 시험: 정해 둔 글을 알아들은 것처럼 */
 else if(o.rec&&model&&M){try{const rec=new model.KaldiRecognizer(M.ac.sampleRate);
   rec.on('result',m=>{const t=m.result&&m.result.text;if(t)c.txt.push(t);c.partial='';if(c.wake)c.wake()});
   rec.on('partialresult',m=>{c.partial=(m.result&&m.result.partial)||''});
   c.rec=rec}catch(e){c.rec=null}}
 cur=c;return c}

L.asr={pref,setPref,stored,load,warm,cached,micGranted,micOpen,micClose,listen,judge,norm,near,dist,whole,chunkOK,chkPrep,chkInfo,check,verdict,offState,topHtml,prevHtml,once,pilotNeed,pilotCard,_hv:h=>heardVars(norm(h)),MB:Math.round(MODEL_BYTES/1048576),
 get ready(){return FAKE?fakeOpen:!!model},get busy(){return !!loading},get failed(){return failed},get micOn(){return !!M},level:()=>M?lv:0};
// 켜 둔 기기는 홈에 있는 동안 미리 열어 둠(판이 시작될 때 기다리지 않게)
setTimeout(()=>{warm()},1200);
})();
