/* 한자 라이브 · 1버튼 틀(spell.html 판정 몸통을 옮김 · 뜻 · 읽기가 같이 씀) — 12-22 천자문 세션
   한 문제: 가운데 큰 글자 → 후보 3개가 칸마다 차례로(두 바퀴) → 맞는 후보가 빛날 때 아래 패드를 톡
   판정 = spell 규칙 그대로: 첫 탭만 셈 · 칸 바뀐 뒤 0.15초 안 탭은 앞 후보 · 두 바퀴 지나면 놓침 · 틀린 글자는 두 문제 뒤 한 번 더
   칸 길이: 소리 후보 = 가장 긴 후보 소리 + 0.25초 · 글 후보(뜻) = 1.2초 · 첫 칸 앞 = 0.9초(뜻은 훈음 소리 + 0.25초)
   시계: AudioContext.currentTime 하나(후보 소리는 그 시계로 칸 시작에 예약 · 빛남 · 판정은 같은 시계를 읽기만) — 소리 장치가 없으면 performance.now
   점수(spell): 첫 바퀴 300 · 둘째 바퀴 150 · 다시 100 × (1 + 연속 × 0.05 · 최대 10)
   12-22 검수: 첫 문제 = 간지 예시 글자(ctx.lead) · 「오늘 들은」 수는 글자 소리만(후보 칸 소리는 안 셈) · 틀리면 「두 문제 뒤 다시」 */
(function(){
'use strict';
const HJ=window.HJ,esc=HJ.esc,GRACE=.15;
const DOT='<svg viewBox="0 0 20 20"><circle cx="10" cy="11" r="6" fill="currentColor"/></svg>';
/* cfg: {name, items:[c], extra:[c], cands(c)→[{t,s,sh,au,ok,k}], band(c)→글, prompt:bool(훈음 소리 먼저), sealKey, stampTxt, msgOk(c,r), msgNg(c,r,bad), showTwo:'all'|'noJa'|'none', nm(i,n)} */
HJ.tap=async function(ctx,cfg){
 const el=ctx.el,alive=ctx.alive,snd=HJ.snd;
 const sh=HJ.shuf(cfg.items),li=ctx.lead?sh.indexOf(ctx.lead):-1;if(li>0)sh.unshift(sh.splice(li,1)[0]);
 const q=[...(cfg.extra||[]).map(c=>({c,retry:0,owe:1})),...sh.map(c=>({c,retry:0}))];let i=0,okN=0,combo=0;
 const clk=()=>snd.running()?snd.ac.currentTime:performance.now()/1000;
 const L=window.HL?(HL.tapLog=HL.tapLog||[]):[];
 while(i<q.length){if(!alive())return null;const it=q[i],c=it.c,cd=cfg.cands(c);const fv=v=>typeof v==='function'?v(c):v,sTwo=fv(cfg.showTwo),pr=fv(cfg.prompt);
  const nf=q.filter(x=>!x.retry).length;ctx.nm(cfg.nm(Math.min(nf,q.slice(0,i+1).filter(x=>!x.retry).length),nf));
  el.className='win me';
  el.innerHTML=`<div class="say"><div class="bigK" id="tK">${esc(c.k)}</div><div class="two" id="tTwo">${sTwo==='none'?'':HJ.two(c,sTwo==='noJa')}</div><div class="stamp" id="tSt"></div></div>
   <div class="band me">${DOT}<span id="tB">${cfg.band(c)}</span><span class="s" id="tS">${it.retry?'다시':it.owe?'앞 판 글자':''}</span></div>
   <div class="hands"><div class="cands" id="tC">${cd.map(x=>`<div class="${x.jp?'jp':''}" ${x.jp?'lang="ja"':''}>${esc(x.t)}<small class="${x.sh?'hj':''}">${esc(x.s||'')}</small></div>`).join('')}</div>
   <div class="msg" id="tM"></div><button class="pad" id="tP">톡<small>${cfg.padTxt||'빛날 때 아무 데나'}</small></button></div>`;
  const cs=[...el.querySelectorAll('#tC>div')],K=el.querySelector('#tK'),M=el.querySelector('#tM'),S=el.querySelector('#tS'),pad=el.querySelector('#tP');
  const cur={it,cd,done:false,T0:Infinity,SL:1.2,srcs:[],j:-1};
  pad.onpointerdown=e=>{e.preventDefault();const r=pad.getBoundingClientRect(),d=document.createElement('i');d.className='rip';d.style.left=(e.clientX-r.left-20)+'px';d.style.top=(e.clientY-r.top-20)+'px';pad.appendChild(d);setTimeout(()=>d.remove(),300);
   pad.classList.add('down');setTimeout(()=>pad.classList.remove('down'),80);press()};
  ctx.key=e=>{if(e.code==='Space'||e.code==='KeyF'||e.code==='KeyJ'){e.preventDefault();pad.classList.add('down');setTimeout(()=>pad.classList.remove('down'),80);press();return true}return false};
  let fin;const over=new Promise(r=>fin=r);
  function press(){if(cur.done)return;const t=clk()-cur.T0;if(!(t>=0))return;const k=Math.floor(t/cur.SL),k2=Math.min(5,(t-k*cur.SL<GRACE&&k>0)?k-1:k);
   L.push({ev:'tap',t:clk(),k:k2,slotT:cur.T0+k2*cur.SL,SL:cur.SL});judge(k2)}
  function judge(k){if(cur.done)return;cur.done=true;for(const s of cur.srcs)try{s.stop()}catch(e){}cs.forEach(e=>e.classList.remove('on'));fin(k)}
  window.HL&&(HL.q={kind:cfg.name,ans:cd.findIndex(x=>x.ok),cur,press,clk});
  if(ctx.shot){cs[1].classList.add('on');return new Promise(()=>{})}
  /* 문제 소리(뜻: 훈음) → 첫 칸까지 */
  let start=clk(),lead=.9;
  if(pr){el.classList.add('voice');const r=await ctx.play(snd.kAu(c),{count:true});if(!alive())return null;el.classList.remove('voice');if(r.played&&snd.running()){start=r.t0;lead=Math.max(.9,r.dur+.25)}else start=clk()}
  const bufs=await Promise.all(cd.map(x=>x.au?snd.load(x.au):null));if(!alive())return null;
  if(cd.some(x=>x.au))cur.SL=Math.round((Math.max(...bufs.map(b=>b?b.duration:.8))+.25)*1000)/1000;
  cur.T0=Math.max(start+lead,clk()+.05);
  if(snd.running())for(let k=0;k<6;k++){const b=bufs[k%3];if(!b)continue;const s=snd.ac.createBufferSource();s.buffer=b;s.connect(snd.ac.destination);s.start(cur.T0+k*cur.SL);cur.srcs.push(s)}   /* 원어민 소리 그대로 · 칸 시작에 예약 */
  let raf=0;const tick=()=>{if(cur.done||!alive())return;const t=clk()-cur.T0,k=Math.floor(t/cur.SL);
   if(k>=6){judge(-1);return}
   if(k>=0&&k!==cur.j){cur.j=k;const j=k%3;cs.forEach((e,n)=>e.classList.toggle('on',n===j));L.push({ev:'slot',k,at:clk(),due:cur.T0+k*cur.SL,pn:performance.now()});
    if(!cd[j].au||!bufs[j])HJ.SFX.tick()}
   raf=requestAnimationFrame(tick)};tick();
  const k=await over;cancelAnimationFrame(raf);if(!alive())return null;
  const j=k<0?-1:k%3,ok=j>=0&&!!cd[j].ok,ri=cd.findIndex(x=>x.ok),right=cd[ri],bad=j>=0&&!ok?cd[j]:null,t0=performance.now();
  if(ok){cs[ri].classList.add('hit');combo++;const pts=(it.retry?100:k<3?300:150)*(1+Math.min(combo,10)*.05)|0;
   ctx.flash();ctx.good();K.classList.add('pop');setTimeout(()=>K.classList.remove('pop'),80);S.textContent='딱!';S.className='s ok';
   if(ctx.seal(c.id,cfg.sealKey))ctx.stamp(el.querySelector('#tSt'),cfg.stampTxt);okN++;
   ctx.q({ok:true,first:!it.retry,cycle1:k<3,pts,id:c.id});
   if(sTwo!=='all')el.querySelector('#tTwo').innerHTML=HJ.two(c);
   M.innerHTML=cfg.msgOk(c,right);
   await HJ.sleep(120);if(!alive())return null;await ctx.kj(c);if(!alive())return null;await HJ.sleep(Math.max(250,1000-(performance.now()-t0)))}
  else{combo=0;cs[ri].classList.add('hit');if(j>=0)cs[j].classList.add('bad');K.classList.add('shake');setTimeout(()=>K.classList.remove('shake'),340);ctx.bad();
   S.textContent=it.retry?(k<0?'이거였어요':'이 글자예요'):'두 문제 뒤 다시';S.className='s';ctx.q({ok:false,first:!it.retry,cycle1:false,pts:0,id:c.id});
   if(!it.retry)q.splice(Math.min(q.length,i+3),0,{c,retry:1});
   if(sTwo!=='all')el.querySelector('#tTwo').innerHTML=HJ.two(c);
   M.innerHTML=cfg.msgNg(c,right,bad);
   await HJ.sleep(600);if(!alive())return null;await ctx.kj(c);if(!alive())return null;await HJ.sleep(Math.max(400,1600-(performance.now()-t0)))}
  ctx.key=null;i++}
 return {n:q.filter(x=>!x.retry).length,ok:okN}};
})();
