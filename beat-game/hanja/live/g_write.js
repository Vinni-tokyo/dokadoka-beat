/* 한자 라이브 · 쓰기 판(먹 주문 쓰기) — 12-22 천자문 세션 · 개발 B
   몸통 = spell.html m=write 그대로(설계 HANJA_SPELL_4STEP §3-4): 글자마다 ① 획순 보기 → ② 따라 쓰기(다음 획만) → ③ 안 보고 쓰기(남은 획 아무거나)
   판정 숫자(spell 그대로): 그은 줄과 자료 획을 길이대로 24점으로 나눠 점끼리 평균 거리(109칸 상자)
     따라 쓰기 평균 ≤12 · 시작/끝 ≤18 · 점(획 길이 <12) 평균 ≤14 | 안 보고 16 · 24 · 19 + 앞서 맞은 획들의 어긋남 평균을 빼고 견줌
     거꾸로 견준 값이 더 가깝고 문턱 안이면 「방향 반대」 · 화면 8px 보다 짧은 긋기는 무시
     연달아 두 번 틀리면 그 획 깜빡(따라 = 도움 아님 · 안 보고 = 도움 → 그 글자 쓰기 도장 없음) · 쓰기 도장 = 도움 0 · 틀림 ≤2
   글자 고르기: 이 쌍에서 획 자료 있는 글자 · 쓰기 도장 없는 것 먼저 · 획 적은 순 · 3자. 획 자료 없는 글자는 고르지 않음(모두 없으면 「준비 중」)
   등록: core.js 머리 주석 규칙(HJ.games.write = async ctx => {n,ok,chip,title:'쓰기 3자 끝'})
   시험 고리: HJ.games.write.t(window.HL 있으면 HL.write 도) = {W, ref(i), feed(i,떨림,거꾸로,[dx,dy]), line(pts), skip()} · 판정 몸통 HJ.games.write.judge
   장면(ctx.shot): 'w2'|…trace → 따라 쓰기 2획 · 'w3'|…blind → 안 보고 1획 · …done → 완성 · 그 밖 → 획순 다 그린 모습 */
(function(){
'use strict';
const HJ=window.HJ=window.HJ||{};HJ.games=HJ.games||{};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const NS='http://www.w3.org/2000/svg',SV=(t,a)=>{const e=document.createElementNS(NS,t);for(const k in a||{})e.setAttribute(k,a[k]);return e};
const TH={trace:[12,18,14],blind:[16,24,19]};

/* ── 판정(spell.html 그대로) */
let MEAS=null;
const meas=()=>{if(!MEAS){const h=SV('svg',{width:0,height:0,style:'position:absolute;left:0;top:0;visibility:hidden'});MEAS=SV('path');h.appendChild(MEAS);document.body.appendChild(h)}return MEAS};
const RP={};
function refOf(d){if(RP[d])return RP[d];const m=meas();m.setAttribute('d',d);const L=m.getTotalLength(),p=[];
 for(let j=0;j<24;j++){const q=m.getPointAtLength(L*j/23);p.push([q.x,q.y])}return RP[d]={L,p}}
function resample(pts){const d=[0];for(let i=1;i<pts.length;i++)d.push(d[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const L=d[d.length-1],o=[];let j=0;
 for(let i=0;i<24;i++){const t=L*i/23;while(j<pts.length-2&&d[j+1]<t)j++;const s=d[j+1]-d[j]||1,f=Math.min(1,Math.max(0,(t-d[j])/s));o.push([pts[j][0]+(pts[j+1][0]-pts[j][0])*f,pts[j][1]+(pts[j+1][1]-pts[j][1])*f])}return {L,p:o}}
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function cmp(u,r,A,E,DA,off){const p=u.p.map(q=>[q[0]-off[0],q[1]-off[1]]),R=r.p;let f=0,b=0;for(let i=0;i<24;i++){f+=dist(p[i],R[i]);b+=dist(p[i],R[23-i])}f/=24;b/=24;
 if(r.L<12)return {ok:f<=DA,f,why:'far'};if(b<f&&b<=A)return {ok:false,f,why:'rev'};return {ok:f<=A&&dist(p[0],R[0])<=E&&dist(p[23],R[23])<=E,f,why:'far'}}

const SPK='<svg viewBox="0 0 20 20" width="20" height="20"><path d="M3 7.5h3l4-3.5v12l-4-3.5H3z" fill="currentColor"/><path d="M13 7a4 4 0 0 1 0 6M15.2 4.6a7.4 7.4 0 0 1 0 10.8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';
const PH={watch:['voice','획순을 봐요'],trace:['me','빨간 점부터 따라 써요'],blind:['me','안 보고 써요'],done:['me','완성!']};
const TIP={watch:'한 획씩 그려져요',trace:'밑그림 위를 화살표 쪽으로',blind:'소리만 듣고 · 순서는 달라도 돼요'};

let T=null;   /* 시험 고리가 보는 지금 판 */
HJ.games.write=async function(ctx){
 const shot=ctx.shot||'',L=HJ.L,stk=await ctx.strokes()||{};if(!ctx.alive())return;
 const sealed=c=>!!(L&&L.S&&L.S.c[c.id]&&L.S.c[c.id].write);
 const list=ctx.chars.filter(c=>stk[c.k]&&stk[c.k].length).map(c=>({c,s:sealed(c)?1:0,n:stk[c.k].length})).sort((a,b)=>a.s-b.s||a.n-b.n).slice(0,3).map(x=>x.c);
 const el=ctx.el;
 el.innerHTML=`<div class="wTop"><div class="wName"></div></div>
 <div class="band"><span class="ph"></span><span class="s"></span></div>
 <div style="flex:1;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:8px;padding-top:4px">
  <svg class="wBox" viewBox="0 0 109 109" style="width:min(88vw,400px,calc(100vh - 330px));margin:0 auto"><defs><marker id="wArr" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0L10,5L0,10z" fill="#e0533d"/></marker></defs>
   <path class="grid" d="M54.5,3V106M3,54.5H106"/><g class="gh"></g><g class="anim"></g><g class="ink"></g><g class="hi"></g><polyline class="live" points=""/></svg>
  <div class="msg"></div>
 </div>
 <div class="wRow"><button data-b="hint">도움</button><button data-b="say">${SPK} 소리</button><button class="m" data-b="skip">바로 쓰기 ›</button></div>
 <div class="cred">획순: 일본 기준 · 획 자료 <a href="https://kanjivg.tagaini.net/" target="_blank" rel="noopener">KanjiVG</a> (CC BY-SA 3.0)</div>
 <div class="stamp"></div>`;
 const q=s=>el.querySelector(s),box=q('.wBox'),G={gh:q('.gh'),an:q('.anim'),ink:q('.ink'),hi:q('.hi')},live=q('.live'),band=q('.band'),msg=q('.msg'),
  bHint=q('[data-b=hint]'),bSay=q('[data-b=say]'),bSkip=q('[data-b=skip]');
 const kAu=c=>(ctx.snd&&ctx.snd.kAu)?ctx.snd.kAu(c):c.audio||`hanja/audio/${c.id}.mp3`;
 const say=c=>{if(!shot&&ctx.alive())ctx.play(kAu(c))};

 /* 획 자료가 하나도 없는 쌍 */
 if(!list.length){band.className='band pick';q('.ph').textContent='쓰기 준비 중';msg.textContent='이 글자들은 아직 획 자료가 없어요';
  box.style.opacity='.3';bHint.style.visibility=bSay.style.visibility='hidden';bSkip.textContent='다음 ›';
  if(shot)return new Promise(()=>{});
  await new Promise(r=>{bSkip.onclick=r});return ctx.alive()?{n:0,ok:0,chip:'쓰기 준비 중'}:undefined}

 const W={list,i:-1,res:[],tok:0};T={W,ctx};
 const nm=()=>ctx.nm(`쓰기 · ${Math.min(W.i+1,list.length)}/${list.length}`);
 function head(){const c=W.c,on=HJ.on?HJ.on(c):(c.ja&&c.ja.on&&c.ja.on[0])||'',hide=W.ph==='blind';
  /* 작은 한자 28px = 명조(교과서체는 40px 이상만) · 안 보고 쓰기 동안 훈음 · 음독 글 숨김(소리 단추는 그대로) */
  q('.wName').innerHTML=`<span class="hj" style="font-size:28px${hide?';color:var(--me)':''}">${hide?'?':esc(c.k)}</span>${hide?'':` ${esc(c.hun+' '+c.eum)}${on?` <span style="color:var(--dim)">·</span> <span lang="ja" style="color:var(--voice)">${esc(on)}</span>`:''}`} <span class="n">${W.S.length}획</span>`}
 function setPh(ph,m){W.ph=ph;const [cl,t]=PH[ph];band.className='band '+cl;q('.ph').textContent=t;msg.innerHTML=m||TIP[ph]||'';
  bSkip.hidden=ph!=='watch';bHint.hidden=ph==='watch';bHint.style.visibility=ph==='done'?'hidden':'';head();cnt()}
 function cnt(){const s=q('.s');if(W.ph==='trace')s.textContent=`${Math.min(W.si+1,W.S.length)}/${W.S.length}획`;else if(W.ph==='blind')s.textContent=`${W.S.length-W.left.size}/${W.S.length}획`;else s.textContent=''}
 function clear(){for(const k in G)G[k].innerHTML='';G.ink.classList.remove('gold');live.setAttribute('points','')}
 const ref=i=>refOf(W.S[i]);
 function hintMark(){G.hi.innerHTML='';if(W.ph!=='trace'||W.si>=W.S.length)return;const r=ref(W.si),a=r.p[0],b=r.p[Math.min(23,r.L<12?23:5)];
  G.hi.appendChild(SV('circle',{class:'hint',cx:a[0],cy:a[1],r:3}));if(r.L>=12)G.hi.appendChild(SV('path',{class:'hintl',d:`M${a[0]},${a[1]}L${a[0]+(b[0]-a[0])*.9},${a[1]+(b[1]-a[1])*.9}`,'marker-end':'url(#wArr)'}))}
 const inkS=i=>G.ink.appendChild(SV('path',{d:W.S[i]}));
 function blink(i){const e=SV('path',{d:W.S[i],class:'blink'});G.gh.appendChild(e);setTimeout(()=>e.remove(),1300)}
 function bad(why){ctx.bad();box.classList.remove('shake');void box.getBoundingClientRect();box.classList.add('shake');
  msg.innerHTML=why==='rev'?'방향이 반대예요 — 화살표 쪽으로':'다시 한 번 — 밑그림 위를 따라'}

 /* 한 획 판정(spell wStroke 그대로) → 결과 또는 null(무시) */
 function stroke(pts){if(W.ph!=='trace'&&W.ph!=='blind')return null;const u=resample(pts);const bw=box.getBoundingClientRect().width||300;if(u.L<8*109/bw)return null;
  if(W.ph==='trace'){if(W.si>=W.S.length)return null;const [A,E,DA]=TH.trace,m=cmp(u,ref(W.si),A,E,DA,[0,0]);
   if(m.ok){HJ.SFX&&HJ.SFX.tick();inkS(W.si);W.si++;W.miss=0;msg.innerHTML=TIP.trace;hintMark();cnt();
    if(W.si>=W.S.length){msg.innerHTML='좋아요! 이제 안 보고';const tok=W.tok;setTimeout(()=>{if(W.tok===tok&&W.ph==='trace'&&ctx.alive())blind()},700)}return m}
   W.miss++;W.tmiss++;bad(m.why);if(W.miss>=2)blink(W.si);return m}
  const [A,E,DA]=TH.blind,off=W.offs.length?[W.offs.reduce((s,o)=>s+o[0],0)/W.offs.length,W.offs.reduce((s,o)=>s+o[1],0)/W.offs.length]:[0,0];
  let best=null;for(const i of W.left){const r=ref(i),m=cmp(u,r,A,E,DA,off);if(m.ok&&(!best||m.f<best.m.f))best={i,m,r}}
  if(best){HJ.SFX&&HJ.SFX.tick();W.left.delete(best.i);inkS(best.i);W.miss=0;msg.innerHTML=TIP.blind;const r=best.r;
   W.offs.push(r.L<12?[u.p[12][0]-r.p[12][0],u.p[12][1]-r.p[12][1]]:[u.p[0][0]-r.p[0][0],u.p[0][1]-r.p[0][1]]);cnt();
   if(!W.left.size)done();return best.m}
  W.miss++;W.wrong++;bad('far');msg.innerHTML='그 획은 아니에요';
  if(W.miss>=2){W.help=1;W.miss=0;blink(Math.min(...W.left));msg.innerHTML='깜빡이는 획을 그어 봐요 <span style="color:var(--dim)">(도움)</span>'}return {ok:false}}

 function trace(){clear();W.si=0;W.miss=0;for(const d of W.S)G.gh.appendChild(SV('path',{d}));setPh('trace');hintMark()}
 function blind(){clear();W.left=new Set(W.S.map((_,i)=>i));W.miss=0;W.offs=[];setPh('blind');say(W.c)}
 let fin=null;
 async function done(){const c=W.c,seal=!W.help&&W.wrong<=2,clean=!W.help&&!W.wrong,tok=W.tok;setPh('done');G.ink.classList.add('gold');
  W.res.push({c,help:W.help,wrong:W.wrong,tmiss:W.tmiss,seal});
  if(shot)return;
  ctx.good();ctx.flash();if(seal){ctx.seal(c.id,'write');ctx.stamp(q('.stamp'),'쓰기<br>도장')}
  ctx.q({ok:seal,first:true,cycle1:clean,pts:clean?300:seal?150:50});
  msg.innerHTML=seal?'쓰기 도장!':W.help?'완성! · 도움을 받아서 도장은 다음에':'완성! · 틀림 3번 이상 · 도장은 다음에';
  await sleep(120);if(W.tok!==tok||!ctx.alive())return;await ctx.kj(c);
  await sleep(seal?1000:1600);if(W.tok===tok&&ctx.alive())next()}

 async function next(){W.i++;if(W.i>=list.length){const st=W.res.filter(r=>r.seal).length;return fin({n:W.res.length,ok:st,chip:`쓰기 도장 ${st}/${W.res.length}`,title:`쓰기 ${W.res.length}자 끝`})}
  const c=list[W.i],S=stk[c.k];Object.assign(W,{c,S,si:0,left:new Set(S.map((_,i)=>i)),miss:0,help:0,wrong:0,tmiss:0,offs:[],skip:false});const tok=++W.tok;
  {const st=q('.stamp');st.classList.remove('go','big');st.innerHTML=''}   /* 앞 글자 도장 지움 */
  nm();clear();setPh('watch');say(c);
  for(let i=0;i<S.length;i++){if(W.tok!==tok||!ctx.alive())return;const e=SV('path',{d:S[i]});G.an.appendChild(e);if(W.skip||shot)continue;
   const Ln=e.getTotalLength();e.style.strokeDasharray=Ln;e.style.strokeDashoffset=Ln;const dur=Math.max(250,Math.min(600,Ln*7));
   await new Promise(r=>{const a=e.animate([{strokeDashoffset:Ln},{strokeDashoffset:0}],{duration:dur,fill:'forwards'});a.onfinish=r;a.oncancel=r;W.stopAnim=()=>{try{a.finish()}catch(x){r()}}});
   if(!W.skip)await sleep(80)}
  if(W.tok!==tok||shot||!ctx.alive())return;await sleep(W.skip?150:500);if(W.tok!==tok||!ctx.alive())return;trace()}

 /* 손가락 · 마우스 */
 {let cur=null;const at=e=>{const r=box.getBoundingClientRect();return [(e.clientX-r.left)*109/r.width,(e.clientY-r.top)*109/r.height]};
  const draw=()=>live.setAttribute('points',cur.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' '));
  box.addEventListener('pointerdown',e=>{if(W.ph!=='trace'&&W.ph!=='blind')return;e.preventDefault();try{box.setPointerCapture(e.pointerId)}catch(x){}cur=[at(e)];draw()});
  box.addEventListener('pointermove',e=>{if(!cur)return;for(const ce of (e.getCoalescedEvents?e.getCoalescedEvents():[e]))cur.push(at(ce));draw()});
  const up=()=>{if(!cur)return;const p=cur;cur=null;live.setAttribute('points','');if(p.length>1)stroke(p)};box.addEventListener('pointerup',up);box.addEventListener('pointercancel',up)}
 const skip=()=>{if(W.ph==='watch'){W.skip=true;W.stopAnim&&W.stopAnim()}};
 bSkip.onclick=skip;
 bSay.onclick=()=>{ctx.snd&&ctx.snd.ctx&&ctx.snd.ctx();if(W.c)say(W.c)};
 bHint.onclick=()=>{if(W.ph==='trace'){if(W.si<W.S.length)blink(W.si)}
  else if(W.ph==='blind'&&W.left.size){W.help=1;blink(Math.min(...W.left));msg.innerHTML='깜빡이는 획을 그어 봐요 <span style="color:var(--dim)">(도움)</span>'}};
 ctx.key=e=>{if(W.ph==='watch'&&(e.code==='Space'||e.key==='Enter')){e.preventDefault();skip();return true}return false};

 /* 시험 고리: 자료 획을 떨림(칸)만큼 흔들어 긋기 · rev = 거꾸로 */
 const t={get W(){return W},ref,line:stroke,skip,
  feed(i,noise=0,rev=false,shift=[0,0]){const r=ref(i);let p=r.p.map(q=>[q[0]+shift[0]+(Math.random()-.5)*2*noise,q[1]+shift[1]+(Math.random()-.5)*2*noise]);if(rev)p=p.reverse();return stroke(p)}};
 HJ.games.write.t=t;if(window.HL)window.HL.write=t;

 const P=new Promise(r=>{fin=r});
 await next();
 if(shot){if(/w2|trace/.test(shot)){trace();t.feed(0);t.feed(1)}else if(/w3|blind/.test(shot)){trace();blind();t.feed(0)}
  else if(/done/.test(shot)){trace();blind();for(let i=0;i<W.S.length;i++)t.feed(i)}
  return new Promise(()=>{})}
 const r=await P;return ctx.alive()?r:undefined};
/* 시험용 판정 몸통(상태 안 바꿈) */
HJ.games.write.judge={TH,refOf,resample,cmp};
})();
