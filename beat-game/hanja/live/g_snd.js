/* 한자 라이브 · ② 소리(hanja.html 「훈음 소리 → 글자」(문제 2) + 「구 순서 놓기」 몸통을 옮김) — 12-22 천자문 세션
   두 소리(한국 훈음 → 일본 음독)를 듣고 네 글자 중 고르기 · 8문제 + 1권은 구 순서 놓기 1
   보기: 이 쌍 → 이 단계 글자(훈음이 똑같은 글자는 뺌 · 정답 자리는 같은 글자 지난번과 다르게) · 덜 된 글자(앞 판)는 맨 앞에
   도장: 첫 시도 맞힘 = 소리 도장 · 틀리면 두 문제 뒤 한 번 더(도장 없음) · 넘김: 맞힘 1.0초 · 틀림 1.6초(소리가 더 길면 소리 끝까지)
   12-22 검수: 다시 듣기 단추(왼쪽 위) · 띠의 훈음 글은 고른 뒤에만(글을 읽고 풀지 않게) · 첫 문제 = 간지 예시 글자(ctx.lead) · 복습 판도 이 판(ctx.review) */
(function(){
'use strict';
const HJ=window.HJ,esc=HJ.esc;
const Q_ICON='<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M7.6 7.6a2.5 2.5 0 1 1 3.3 2.4c-.6.3-.9.8-.9 1.4v.6M10 14.6v.1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
function opts(c,pool,lastPos){const same=x=>HJ.he(x)===HJ.he(c)||(HJ.heStd(x)&&HJ.heStd(x)===HJ.heStd(c));
 const seen=new Set([c.k]),dis=[];for(const x of pool){if(x.k===c.k||same(x)||seen.has(x.k))continue;seen.add(x.k);dis.push(x);if(dis.length>=3)break}
 const o=HJ.shuf([c,...dis]);const lp=lastPos[c.id];if(lp!=null&&o.indexOf(c)===lp&&o.length>1){const i=o.indexOf(c),j=(i+1+(Math.random()*(o.length-1)|0))%o.length;[o[i],o[j]]=[o[j],o[i]]}
 lastPos[c.id]=o.indexOf(c);return o}
HJ.games.snd=async function(ctx){
 const el=ctx.el,cs=ctx.chars,alive=ctx.alive,day=ctx.D.chars;
 const sh=HJ.shuf(cs),li=ctx.lead?sh.indexOf(ctx.lead):-1;if(li>0)sh.unshift(sh.splice(li,1)[0]);
 const q=[...ctx.extra.map(c=>({c,re:false,owe:true})),...sh.map(c=>({c,re:false}))],lastPos={};let i=0,firstN=0,okN=0;
 const total=()=>q.filter(x=>!x.re).length;
 while(i<q.length){if(!alive())return;const it=q[i],c=it.c;
  ctx.nm(`소리 · ${Math.min(q.slice(0,i+1).filter(x=>!x.re).length,total())}/${total()}`);
  const pool=[...HJ.shuf(cs.filter(x=>x!==c)),...HJ.shuf(day.filter(x=>x!==c))];
  const o=opts(c,pool,lastPos);
  el.className='win';
  el.innerHTML=`<div class="say"><button class="spkB" id="sP" aria-label="다시 듣기">${HJ.SPK}</button><div class="qbox" id="sBox">?</div><div class="two" id="sTwo" style="visibility:hidden">${HJ.two(c)}</div><div class="stamp" id="sSt"></div></div>
   <div class="band pick">${Q_ICON}<span id="sL">어느 글자?</span><span class="s" id="sS">${it.re?'다시':it.owe?'앞 판 글자':''}</span></div>
   <div class="hands"><div class="g4" id="sG">${o.map((x,j)=>`<button data-j="${j}" disabled>${esc(x.k)}</button>`).join('')}</div></div>`;
  const bs=[...el.querySelectorAll('#sG button')],box=el.querySelector('#sBox'),two=el.querySelector('#sTwo'),sS=el.querySelector('#sS'),sL=el.querySelector('#sL');
  window.HL&&(HL.q={kind:'snd',ans:o.indexOf(c),opts:o.map(x=>x.k),k:c.k,re:it.re});
  if(ctx.shot)return new Promise(()=>{});
  const voice=on=>el.classList.toggle('voice',!!on);
  let qs=true,mute=false;const qa=()=>alive()&&qs;voice(1);const sp=HJ.sleep(120).then(()=>qa()&&ctx.kj(c,{cancel:()=>!qa()})).then(r=>{if(!alive())return;voice(0);if(qa()&&r&&!r.played){mute=true;two.style.visibility='visible';sL.textContent='소리 없이 · 글을 보고 골라요'}});   /* 12-24 검수 🔴4 */
  el.querySelector('#sP').onclick=()=>{HJ.snd.ctx();if(!alive())return;voice(1);ctx.kj(c).then(()=>alive()&&voice(0))};
  await HJ.sleep(300);if(!alive())return;bs.forEach(b=>b.disabled=false);
  const j=await new Promise(res=>{bs.forEach((b,k)=>b.onclick=()=>res(k));ctx.key=e=>{const k='1234'.indexOf(e.key);if(k>=0&&bs[k]){bs[k].click();return true}return false}});
  ctx.key=null;qs=false;if(!alive())return;bs.forEach(b=>{b.disabled=true;b.onclick=null});HJ.snd.stop();
  const ok=o[j]===c,t0=performance.now();
  if(ok){bs[j].classList.add('ok');bs.forEach((b,k)=>k!==j&&b.classList.add('dim'));box.textContent=c.k;box.classList.add('got');two.style.visibility='visible';
   ctx.flash();ctx.good();sL.textContent='맞아요';sS.textContent=HJ.he(c);sS.className='s ok';
   if(!it.re&&!mute){if(ctx.seal(c.id,'snd'))ctx.stamp(el.querySelector('#sSt'),'소리<br>도장');okN++}
   ctx.q({ok:true,first:!it.re,pts:it.re?100:300,id:c.id});
   await HJ.sleep(120);if(!alive())return;await ctx.kj(c);if(!alive())return;await HJ.sleep(Math.max(150,1000-(performance.now()-t0)))}
  else{bs[j].classList.add('dim');bs[o.indexOf(c)].classList.add('ok');box.classList.add('shake');ctx.bad();sL.textContent='이 글자예요';sS.textContent=it.re?HJ.he(c):'두 문제 뒤 다시';sS.className='s';
   ctx.q({ok:false,first:!it.re,pts:0,id:c.id});
   if(!it.re)q.splice(Math.min(q.length,i+3),0,{c,re:true});
   await HJ.sleep(300);if(!alive())return;box.textContent=c.k;box.classList.remove('shake');box.classList.add('got');two.style.visibility='visible';
   await ctx.kj(c);if(!alive())return;await HJ.sleep(Math.max(300,1600-(performance.now()-t0)))}
  if(!it.re)firstN++;i++}
 /* 구 순서 놓기(1권 · 한 구) */
 if(ctx.P.gus.length&&alive()){const g=ctx.P.gus[Math.random()*ctx.P.gus.length|0],gc=g.cs;let k=0,miss=0;
  ctx.nm('소리 · 구 순서');let mix=HJ.shuf(gc);if(mix.every((x,j)=>x===gc[j]))mix.reverse();
  el.className='win voice';
  el.innerHTML=`<div class="say"><button class="spkB" id="oP" aria-label="다시 듣기">${HJ.SPK}</button><div class="slots" id="oS">${gc.map(()=>'<span></span>').join('')}</div><div class="guM">${esc(g.ko||'')}</div></div>
   <div class="band pick">${Q_ICON}들은 차례대로<span class="s" id="oT">구 순서</span></div>
   <div class="hands"><div class="g4" id="oG">${mix.map((x,j)=>`<button data-j="${j}" disabled>${esc(x.k)}</button>`).join('')}</div></div>`;
  const bs=[...el.querySelectorAll('#oG button')],sl=[...el.querySelectorAll('#oS span')];
  window.HL&&(HL.q={kind:'order',ans:gc.map(x=>mix.indexOf(x)),opts:mix.map(x=>x.k)});
  const sayGu=async()=>{const gr=await ctx.play(HJ.snd.gAu(g),{count:true});if(!alive())return;
   if(!gr.played)for(const x of gc){const t0=performance.now(),r=await ctx.play(HJ.snd.kAu(x),{count:true});if(!alive())return;await HJ.sleep(Math.max(0,(r.played?60:450)-(performance.now()-t0)))}};
  el.querySelector('#oP').onclick=()=>{HJ.snd.ctx();if(alive())sayGu()};
  await sayGu();if(!alive())return;
  el.classList.remove('voice');bs.forEach(b=>b.disabled=false);
  await new Promise(res=>{bs.forEach((b,j)=>b.onclick=()=>{if(b.disabled)return;const x=mix[j];
   if(x===gc[k]){b.classList.add('used');b.disabled=true;sl[k].textContent=x.k;sl[k].classList.add('f');HJ.SFX.tick();k++;if(k===gc.length)res()}
   else{miss++;b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake');ctx.bad()}});
   ctx.key=e=>{const j='1234'.indexOf(e.key);if(j>=0&&bs[j]){bs[j].click();return true}return false}});
  ctx.key=null;if(!alive())return;const ok=miss===0;el.querySelector('#oT').textContent=ok?'딱!':'다 놓았어요';el.querySelector('#oT').className='s'+(ok?' ok':'');
  if(ok){ctx.flash();ctx.good()}await HJ.sleep(ok?700:900)}
 const got=cs.filter(c=>(HJ.L.S.c[c.id]||{}).snd).length;
 return {n:firstN,ok:okN,chip:`소리 도장 ${got}/${cs.length}`}};
})();
