/* 한자 라이브 · 판 껍데기 · 간지 · 결과 카드(SPEC §3 · §3-1~3-3 · R3) — 12-22 천자문 세션
   한 판 = 한 쌍(8자) · 단계 사이 간지(멈춰 섬 · 「시작」을 눌러야 감 · 「여기서 끝내기 · 도장은 남아요」) · 결과는 판 끝에 한 번
   12-22 검수 1차 반영: 읽기 = 훈음 · 간지 · 음독 둘로 · 간지에 「n문제 · 약 n초」 · 앞 판 글자 줄 · 간지 예시 = 실제 첫 문제(ctx.lead)
   복습(review): 오늘까지 날짜가 온 글자 최대 8 → 간지 하나 → 소리 고르기 → 한국 소리 톡 → 짧은 결과 · 둘 다 첫 시도 맞힘 = 통과
   오늘 끝: 그날 새 쌍 2개(16자)를 다 하면 결과 큰 글 「오늘 끝 · 내일 n자 복습」 · 큰 단추 = 홈으로 · 다음 쌍은 작은 글 단추
   판 모듈 규칙은 core.js 머리 주석. 시험 고리 window.HL(아래). */
(function(){
'use strict';
const HJ=window.HJ,$=HJ.$,esc=HJ.esc,L=()=>HJ.L,J=HJ.josa;
let RID=0,R=null;
const SPK='<svg viewBox="0 0 20 20"><path d="M3 7.5h3l4-3.5v12l-4-3.5H3z" fill="currentColor"/><path d="M13 7a4 4 0 0 1 0 6M15.2 4.6a7.4 7.4 0 0 1 0 10.8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';
HJ.SPK=SPK;
const pairT=(vol,day,pair)=>`${day}단계 ${pair?'뒤':'앞'} ${HJ.idsOf(vol,day,pair).length}자`;   /* 「쌍 · 묶음」 대신 쉬운 말 */
HJ.pairT=pairT;

/* ── 판마다 덜 된 글자(앞 판) · 첫 문제 글자 · 문제 수 */
function extraOf(R,step,part){if(R.o.review||!R.owe||!R.owe.length)return [];const S=L().S.c;
 return R.owe.filter(c=>{const r=S[c.id]||{};if(step==='read')return part==='on'?HJ.on(c)&&!r.on:part==='hun'?!r.hun:!(r.hun&&r.on);return step==='snd'||step==='mean'?!r[step]:false})}
function itemsOf(R,step,part){return step==='read'&&part==='on'?R.chars.filter(c=>HJ.on(c)):R.chars}
function leadOf(R,step,part){const ex=extraOf(R,step,part);if(ex.length)return ex[0];
 if(step==='mean'&&R.M){const c=R.chars.find(x=>{const m=R.M.m[x.id];return m&&m.ans&&m.ans.length&&m.dis&&m.dis.length>=2});if(c)return c}
 return itemsOf(R,step,part)[0]}
function countOf(R,step,part){let n=extraOf(R,step,part).length+itemsOf(R,step,part).length;if(step==='mean'&&R.meanEx&&R.meanEx.n!=null)n=R.meanEx.n;   /* 뜻 판이 빼는 글자 수는 g_mean ex().n(있으면) */
 if(step==='meet')return {n:R.chars.length,t:`카드 ${R.chars.length}장 · ${HJ.dur(R.chars.length*5.5+R.P.gus.length*5)}`};
 if(step==='snd'){const o=R.P.gus.length?1:0;return {n,t:`${n+o}문제 · ${HJ.dur(n*HJ.QSEC.snd+o*12)}`}}
 if(step==='mean')return {n,t:`${n}문제 · ${HJ.dur(n*HJ.QSEC.mean)}`};
 if(step==='read')return {n,t:`${n}문제 · ${HJ.dur(n*HJ.QSEC[part||'hun'])}`};
 return {n,t:''}}

/* ── 간지 */
function how(step,R,part){const c=R.lead||R.chars[0]||{},on=HJ.on(c),he=HJ.he(c),v=t=>`<span class="v">「${esc(t)}」</span>`;
 if(step==='review')return [['소리를 듣고 <b>글자 고르기</b>'],['맞는 답이 빛날 때 <b class="m">톡</b>'],['둘 다 맞히면 <b>통과</b> · 며칠 뒤 또 봐요']];
 if(step==='meet')return [[`${v(he+(on?' · '+on:''))}${J(he+(on?' · '+on:''),'을').slice((he+(on?' · '+on:'')).length)} 들어요`],['따라 말하고 <b>다음 글자</b>']];
 if(step==='snd'){const a=[[`${v(he)}${J(he,'을').slice(he.length)} 들어요 · 다시 듣기 ${'<span class="spk">'+SPK+'</span>'}`],[`네 글자 중에서 <b class="m hj">${esc(c.k)}</b>${J(c.eum,'을').slice(c.eum.length)} 눌러요`]];
  if(R.P.gus.length)a.push(['끝에 <b>들은 차례대로 놓기</b> 1번']);return a}
 if(step==='mean'){const e=R.meanEx;if(e&&e.c===c)return [[`${v(he)}${J(he,'을').slice(he.length)} 들어요`],[`<span class="chips">${e.ws.map(w=>`<span class="${w.ok?'on':''}">${esc(w.w)}</span>`).join('')}</span>`],[`「${esc(c.eum)} = ${esc(c.hun)}」인 낱말이 빛날 때 <b class="m">톡</b>`]];
  return [[`${v(he)}${J(he,'을').slice(he.length)} 들어요`],['그 글자가 든 낱말이 빛날 때 <b class="m">톡</b>']]}
 if(step==='read'){const k=`<b class="hj">${esc(c.k)}</b>`;
  return part==='on'?[[`가운데 큰 글자를 봐요 · ${k}`],['일본 소리가 하나씩 나와요'],[`${v(on)}${on?` (${esc(HJ.KR(on))})`:''} 일 때 <b class="m">톡</b>`]]
   :[[`가운데 큰 글자를 봐요 · ${k}`],['한국 소리가 하나씩 나와요'],[`${v(he)}일 때 <b class="m">톡</b>`]]}
 if(step==='write')return [['획순을 봐요'],['밑그림 위에 따라 써요'],['소리만 듣고 써요']];
 return []}
const SUB={meet:o=>`글자 카드 ${o}장`,snd:()=>'듣고 글자 고르기',mean:()=>'같은 소리 가려내기',read:(o,p)=>p==='on'?'② 일본 소리':'① 한국 훈음',write:()=>'손가락으로 따라 쓰기',review:o=>`만난 글자 다시 · ${o}자`};
function gate(R,i,chip,part){return new Promise(res=>{
 const step=R.o.review?'review':R.steps[i],full=R.full,si=R.o.review?0:full.indexOf(step);HJ.show('gate');
 R.lead=R.o.review?R.chars[0]:step==='mean'&&(HJ.games.mean||{}).ex?(R.meanEx?R.meanEx.c:null):leadOf(R,step,part);   /* 뜻 판 첫 문제는 g_mean 의 계획(ex)이 정함 */
 if(step==='mean'&&R.M&&!(HJ.games.mean||{}).ex){const m=R.M.m[R.lead.id];R.meanEx=m&&m.ans&&m.ans.length&&m.dis&&m.dis.length>=2?{c:R.lead,ws:HJ.shuf([{w:m.ans[0].w,ok:1},...m.dis.slice(0,2).map(w=>({w:w.w}))])}:null}
 $('gSeg').innerHTML=full.map((k,j)=>`<i class="${j<si?'done':j===si?'on':''}"></i>`).join('');
 $('gNm').textContent=R.o.review?`복습 · ${R.chars.length}자`:`${pairT(R.vol,R.day,R.pair)} · ${si+1}/${full.length}`;
 $('gDone').hidden=!chip;$('gDone').innerHTML=chip?`<i></i>${esc(chip)}`:'';
 $('gName').innerHTML=`${step==='review'?'복습':HJ.STEPS[step].n}<small>${esc(SUB[step](R.chars.length,part))}</small>`;
 const ex=extraOf(R,step,part),cn=R.o.review?{t:`${R.chars.length*2}문제 · ${HJ.dur(R.chars.length*(HJ.QSEC.snd+HJ.QSEC.hun))}`}:countOf(R,step,part);
 $('gCnt').innerHTML=(ex.length?`<b>앞 판 글자 ${ex.length}자 먼저</b> · `:'')+esc(cn.t);$('gCnt').hidden=!cn.t;
 const hw=how(step,R,part);$('gHow').hidden=!L().set.how;$('gHow').innerHTML=hw.map((t,j)=>`<div class="hw"><span class="n">${j+1}</span><span>${t[0]}</span></div>`).join('');
 const spk=$('gHow').querySelector('.spk');if(spk)spk.onclick=()=>{HJ.snd.ctx();HJ.snd.kj(R.lead)};
 $('gEnd').innerHTML=R.o.first&&i===1&&!part?'<u>오늘은 여기까지</u> · 내일 이어서':'<u>여기서 끝내기</u> · 도장은 남아요';
 const done=v=>{$('gGo').onclick=$('gEnd').onclick=$('gX').onclick=null;res(v)};
 $('gGo').onclick=()=>{HJ.snd.ctx();done(true)};$('gEnd').onclick=()=>done(false);$('gX').onclick=()=>done(false);
 window.HL&&(HL.at='gate:'+step+(part?':'+part:''),HL.lead=R.lead&&R.lead.k)})}

/* ── 판 하나 */
function stepRun(R,i,part,ov){   /* ov = 복습 둘째 문제(글자마다 다름) {step,chars} */
 const step=ov?ov.step:R.steps[i],full=R.full,si=ov?1:full.indexOf(step),rid=RID,alive=()=>rid===RID;
 HJ.show('play');$('pSeg').innerHTML=full.map((k,j)=>`<i class="${j<si?'done':j===si?'on':''}"></i>`).join('');
 $('pNm').textContent=HJ.STEPS[step].n;
 const old=$('pWin'),el=old.cloneNode(false);el.className='win';el.innerHTML='';old.replaceWith(el);
 const ctx={el,chars:ov?ov.chars:R.chars,vol:R.vol,day:R.day,pair:R.pair,D:R.D,P:R.P,alive,shot:HJ.SHOT,snd:HJ.snd,step,part:part||'',
  extra:extraOf(R,step,part),lead:R.lead||null,meanEx:step==='mean'?R.meanEx:null,review:!!R.o.review,
  nm:t=>{if(alive())$('pNm').textContent=t},
  seal:(id,k)=>{if(!alive())return false;const n=L().seal(id,k);if(n){(R.nw[id]||(R.nw[id]={}))[k]=1;R.nSeal++}return n},
  q:o=>{if(!alive())return;const Q=R.q;Q.n+=o.first?1:0;if(o.first&&o.ok)Q.firstOk++;if(o.ok)Q.ok++;if(o.first&&!(o.ok&&o.cycle1!==false))Q.all1=false;Q.score+=o.pts|0;if(o.ok)R.streak++;else R.streak=0;
   if(R.rv&&o.first&&o.id){R.rv[o.id]=R.rv[o.id]!==false&&!!o.ok}},
  stamp:(e,t)=>{if(!e)return;e.innerHTML=t;e.classList.toggle('big',[3,5,8].includes(R.streak)||R.streak>8);e.classList.remove('go');void e.offsetWidth;e.classList.add('go')},
  flash:()=>{el.classList.add('flash');setTimeout(()=>el.classList.remove('flash'),180)},
  good:()=>{HJ.SFX.ok();const s=R.streak+1;if([3,5,8].includes(s)){setTimeout(()=>HJ.SFX.hi([3,5,8].indexOf(s)+2),130);HJ.vib([18,40,18])}else HJ.vib(18)},
  bad:()=>HJ.SFX.ng(),
  kj:(c,o)=>HJ.snd.kj(c,Object.assign({cancel:()=>!alive()},o||{})),
  play:(u,o)=>HJ.snd.play(u,Object.assign({cancel:()=>!alive()},o||{})),
  strokes:()=>HJ.strokes(R.vol,R.day),
  key:null};
 R.ctx=ctx;window.HL&&(HL.at='play:'+step+(part?':'+part:''),HL.ctx=ctx);
 const g=HJ.games[step];
 return Promise.resolve(g?g(ctx):{n:0,ok:0,chip:''}).then(r=>alive()?(r||{}):null).catch(e=>{console.error(e);if(alive()){RID++;back(R.o)}return null})}   /* 판이 깨지면 끝낸 것으로 치지 않고 나감 */
const readParts=R=>['hun'].concat(R.chars.some(c=>HJ.on(c))||extraOf(R,'read','on').length?['on']:[]);
function newR(o,D,P){return {o,vol:o.vol,day:o.day,pair:o.pair,D,P,chars:P.chars,steps:o.steps.filter(k=>HJ.games[k]),full:o.steps.length>1?o.steps.filter(k=>HJ.games[k]):HJ.order().filter(k=>HJ.games[k]),
 t0:Date.now(),nw:{},nSeal:0,q:{n:0,firstOk:0,ok:0,all1:true,score:0},streak:0,owe:o.steps.length>1?L().owed().filter(c=>!P.chars.some(x=>x.id===c.id)):[],meanEx:null,M:null,lead:null,last:null}}

/* ── 한 판(쌍) 돌리기
   o = {vol,day,pair,steps,from:'home'|'pick',gateFirst,first} */
async function run(o){
 const rid=++RID;const D=await HJ.day(o.vol,o.day);if(rid!==RID)return;
 if(!D||!D.pairs[o.pair]){alert('이 단계 글자는 아직 준비 중이에요');return back(o)}
 const P=D.pairs[o.pair];L().setLast(o.vol,o.day,o.pair);
 R=newR(o,D,P);
 if(R.full.indexOf(R.steps[0])<0)R.full=R.steps.slice();
 window.HL&&(HL.R=R);
 for(const c of R.chars){HJ.snd.prefetch(HJ.snd.kAu(c));if(HJ.on(c))HJ.snd.prefetch(HJ.snd.jAu(c))}
 if(R.steps.includes('mean')){R.M=await HJ.mean();if(rid!==RID)return}
 let chip='';
 for(let i=0;i<R.steps.length;i++){const step=R.steps[i],parts=step==='read'?readParts(R):[''];
  for(let j=0;j<parts.length;j++){
   if(step==='mean'&&HJ.games.mean&&HJ.games.mean.ex){R.meanEx=await HJ.games.mean.ex(R).catch(()=>null);if(rid!==RID)return}
   if(i>0||j>0||o.gateFirst){const go=await gate(R,i,chip,parts[j]);if(rid!==RID)return;if(!go){RID++;return back(o)}}
   else R.lead=step==='mean'&&(HJ.games.mean||{}).ex?(R.meanEx?R.meanEx.c:null):leadOf(R,step,parts[j]);
   const res=await stepRun(R,i,parts[j]);if(rid!==RID||!res)return;R.last=res;
   chip=res.chip||`${HJ.STEPS[step].n} ✓`}
  L().stepDone(R.vol,R.day,R.pair,step);
  for(const c of R.owe)if(step!=='meet')L().paid(c.id)}
 RID++;result(R)}
function back(o){HJ.snd.stop();if(o.from==='pick')HJ.pick.open();else HJ.home.open()}
function quit(){RID++;HJ.snd.stop();if(R)back(R.o);else HJ.home.open()}

/* ── 복습(오늘까지 날짜가 온 글자 · 최대 8 · 오래된 것 먼저) */
async function review(){
 const rid=++RID,ids=L().due(8);if(!ids.length)return HJ.home.open();
 const ds={};for(const id of ids){const vol=id[0]==='e'?2:1,d=Math.ceil(parseInt(id.slice(1),10)/16);ds[vol+'-'+d]=[vol,d]}
 const Ds=(await Promise.all(Object.values(ds).map(([v,d])=>HJ.day(v,d)))).filter(Boolean);if(rid!==RID)return;
 const chars=ids.map(id=>{for(const D of Ds)if(D.CH[id])return (L().last()||{}).vol===3?HJ.pathCh(D.CH[id]):D.CH[id];return null}).filter(Boolean);
 if(!chars.length)return HJ.home.open();
 const pool=[...new Set(Ds.flatMap(D=>D.chars))],CH={};for(const c of pool)CH[c.id]=c;
 const c0=chars[0],o={vol:c0.vol,day:Math.min(...chars.filter(c=>c.vol===c0.vol).map(c=>c.day)),pair:0,steps:['snd','read'],from:'home',review:true};
 R=newR(o,{chars:pool,CH,pairs:[]},{i:0,chars,gus:[]});R.owe=[];R.full=['snd','read'];R.rv={};
 window.HL&&(HL.R=R);
 for(const c of chars)HJ.snd.prefetch(HJ.snd.kAu(c));
 const go=await gate(R,0,'');if(rid!==RID)return;if(!go){RID++;return back(o)}
 const r1=await stepRun(R,0);if(rid!==RID||!r1)return;
 /* 12-24 검수: 둘째 문제 = 빠진 도장부터(훈음 → 일본 소리 → 뜻) · 다 있으면 일본 소리와 한국 소리를 번갈아 */
 const G={on:[],hun:[],mean:[]};for(const c of chars){const r=L().S.c[c.id]||{},on=HJ.on(c);let k=!r.hun?'hun':on&&!r.on?'on':'';
  if(!k&&!r.mean){if(await HJ.games.mean.src(c))k='mean';else L().seal(c.id,'mean')}
  G[k||(on&&!((L().S.hj.rv[c.id]||{}).s%2)?'on':'hun')].push(c)}
 if(rid!==RID)return;
 for(const [k,t] of [['on','일본 소리에'],['hun','한국 소리에'],['mean','뜻이 맞는 낱말에']]){const cs=G[k];if(!cs.length)continue;
  const m=document.createElement('div');m.className='mid';m.textContent=`이제 ${t} 톡`;R.ctx.el.appendChild(m);await HJ.sleep(1200);if(rid!==RID)return;
  R.lead=null;R.meanEx=null;const r2=await stepRun(R,1,k==='mean'?'':k,{step:k==='mean'?'mean':'read',chars:cs});if(rid!==RID||!r2)return}
 R.rvPass=chars.map(c=>{const p=R.rv[c.id]===true;L().review(c.id,p);return p});
 RID++;result(R)}

/* ── 결과 카드 */
function nextBtn(R,b,small){const a=HJ.home.act(R.o.from);   /* 홈 큰 단추와 같은 셈(복습 → 새 쌍) */
 if(small){b.innerHTML=a.small;b.onclick=a.go}else{b.innerHTML=a.html;b.onclick=a.go}}
function todayDone(){const n=Math.min(16,L().dueTomorrow());return n?`오늘 끝 · 내일 ${n}자 복습`:'오늘 끝 ✓'}
function result(R){
 HJ.show('result');L().enroll();L().save();const cs=R.chars,V=HJ.VOL[R.vol],full=R.o.steps.length>1&&!R.o.review,wOnly=R.o.steps.length===1&&R.o.steps[0]==='write',wr=R.o.steps.includes('write')||cs.some(c=>(L().S.c[c.id]||{}).write);
 const dn=(full||R.o.review)&&L().pairsToday()>=2;
 $('rMin').textContent=`약 ${Math.max(1,Math.round((Date.now()-R.t0)/60000))}분`;
 {const mt=Object.values(L().S.c).filter(r=>r.met===L().today()).length,k=L().counts(R.vol),rv=R.o.review||!mt;$('rN').textContent=(rv?cs.length:mt)+'자';$('rNs').innerHTML=rv?'다시 본 글자':`오늘 만난 글자<br>${esc(V.name)} ${V.total}자 중 ${k.p+k.s}자`}
 $('rDone').hidden=!dn;$('rDone').textContent=dn?todayDone():'';
 const rp=L().rvPassed(R.vol===3?'p':V.pre);
 if(R.o.review){
  $('rHd').textContent=`복습 끝 · ${cs.length}자`;
  $('r8').innerHTML=cs.map((c,i)=>{const p=R.rvPass[i];return `<div class="${p?'rvOk':'rvNg'}" data-id="${c.id}"><span class="hjB">${esc(c.k)}</span><small>${esc(HJ.he(c))}</small><em>${p?'통과':'내일 다시'}</em></div>`}).join('');
  $('rLeg').innerHTML='';$('rStar').hidden=true;
  const np=R.rvPass.filter(Boolean).length;
  $('rLine').innerHTML=`복습 통과 <b>${np}/${cs.length}</b>`+(np<cs.length?' · 못 넘은 글자는 내일 다시 나와요':' · 다음에 또 나와요');
  const b=$('rGo');if(dn){b.innerHTML='홈으로';b.onclick=()=>HJ.home.open();nextBtn(R,$('rEnd'),true)}else{nextBtn(R,b);$('rEnd').innerHTML='<u>여기서 끝내기</u>';$('rEnd').onclick=()=>HJ.home.open()}
  window.HL&&(HL.at='result',HL.result={review:true,pass:np,n:cs.length,heard:L().heardToday(),done:dn});return}
 $('rHd').textContent=wOnly?(R.last&&R.last.title||'쓰기 끝'):`${pairT(R.vol,R.day,R.pair)} 끝`;
 $('r8').innerHTML=cs.map(c=>{const r=L().S.c[c.id]||{},nw=R.nw[c.id]||{},on=[r.snd,r.mean,r.hun&&r.on],nn=[nw.snd,nw.mean,(nw.hun||nw.on)&&r.hun&&r.on];if(wr){on.push(r.write);nn.push(nw.write)}
  return `<div class="${L().isGold(r)?'gold':L().isSilver(r)?'silver':''}" data-id="${c.id}"><span class="hjB">${esc(c.k)}</span><small>${esc(HJ.he(c))}</small><span class="sl">${on.map((x,j)=>`<i class="${x?'on':''} ${x&&nn[j]?'nw':''} ${j===3?'w':''}"></i>`).join('')}</span></div>`}).join('');
 const Q=R.q,n=Q.n,pass=n>0&&Q.ok>=Math.ceil(n*.75)&&Q.firstOk>=Math.ceil(n*.625),star=wOnly?(n?(Q.ok>=2?(Q.all1&&Q.ok===n?3:2):1):0):!pass?0:Q.firstOk>=n-1?(Q.all1&&Q.firstOk===n?3:2):1;   /* spell.html 별 규칙을 쌍 전체 문제에 · 쓰기만 한 판은 spell 쓰기 규칙(끝까지 ★1 · 도장 ≥2 ★2 · 셋 다 도움0·틀림0 ★3) */
 $('rStar').innerHTML=n?`<b>${'★'.repeat(star)}</b><s>${'★'.repeat(3-star)}</s> · 점수 ${Q.score.toLocaleString()} · 첫 시도 ${Q.firstOk}/${n}`:'';$('rStar').hidden=!n;
 const silv=cs.filter(c=>L().isSilver(L().S.c[c.id])).length,lack=cs.filter(c=>!L().isSilver(L().S.c[c.id]));
 if(full&&lack.length)L().owe(lack.slice(0,4));
 $('rLine').innerHTML=`새 도장 <b>${R.nSeal}</b> · 도장 다 받은 글자 <b>${silv}/${cs.length}</b>`+(wr?` · 금 글자 <b>${cs.filter(c=>L().isGold(L().S.c[c.id])).length}</b>`:'')+(rp?` · <span class="rp">복습 통과 ${rp}</span>`:'')
  +(full&&lack.length?`<br>덜 된 ${lack.slice(0,4).map(c=>`<span class="hj">${esc(c.k)}</span>`).join(' ')} ${lack.length>4?`외 ${lack.length-4}자 `:''}— 내일 복습에 다시 나와요`:'');
 const lastPair=R.day===V.n&&R.pair===HJ.pairsOf(R.vol,R.day)-1,ve=full&&lastPair&&!L().volEnd(R.vol);
 const b=$('rGo'),e=$('rEnd');e.innerHTML='<u>여기서 끝내기</u>';e.onclick=()=>back(R.o);
 if(ve){b.innerHTML='다음<small>'+esc(V.name)+' 끝</small>';b.onclick=()=>{L().markVolEnd(R.vol);HJ.home.volEnd(R.vol)}}
 else if(dn){b.innerHTML='홈으로';b.onclick=()=>HJ.home.open();nextBtn(R,e,true)}
 else nextBtn(R,b);
 $('rLeg').innerHTML='<span><i></i>소리 · 뜻 · 읽기 도장</span>'+(wr?'<span><i class="w"></i>쓰기</span>':'')+'<span><u></u>셋 다 = 은'+(wr?' · 넷 = 금':'')+'</span>';
 if(HJ.bk)HJ.bk.keep();
 window.HL&&(HL.at='result',HL.result={seal:R.nSeal,silver:silv,n:cs.length,q:Object.assign({},Q),star,heard:L().heardToday(),done:dn,title:$('rHd').textContent})}

HJ.play={run,review,quit,_result:result,_gate:gate,get R(){return R},
 key(e){if(HJ.cur==='play'&&R&&R.ctx&&R.ctx.key)return R.ctx.key(e);return false}};
document.addEventListener('DOMContentLoaded',()=>{$('pX').onclick=quit});
})();
