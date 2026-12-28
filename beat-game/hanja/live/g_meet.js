/* 한자 라이브 · ① 만나기(hanja.html 구 듣기 · 글자 카드 몸통을 옮김 · 덤 뺌) — 12-22 천자문 세션
   1권: 구 듣기(구 소리에 맞춰 글자 4개 불 켜짐 · 시계 = AudioContext · 구 소리가 없으면 글자 소리 차례로) → 글자 카드 8장
   2권: 구가 없어 글자 카드만. 카드 = 가운데 큰 글자 + 두 소리 줄(같은 30px) + 한국 낱말 · 일본 낱말 + 대표 훈 · 받침 규칙(처음 나올 때만) 한 줄
   소리가 끝나고 따라 말할 틈(2.2초) 뒤 저절로 넘어감(12-24 · 낱말은 자동 넘김) · 「다음 ›」 로 먼저 가도 됨 · 소리를 못 냈으면 기다림. 카드를 보면 그 글자 met = 오늘.
   12-22 검수: 첫 소리가 끝날 때까지 「다음」 흐림 → 끝나면 띠 「내 차례 · 따라 말해요」 · 일본 낱말에 한글 읽기 · 훈독 낱말이면 「훈독」 표
   · 두음(「로 → 노(낱말 첫머리)」) 한 줄 · 낱말이 없는 글자(昃 등)는 구 뜻 */
(function(){
'use strict';
const HJ=window.HJ,esc=HJ.esc;
const SPK2='<svg viewBox="0 0 20 20"><path d="M3 7.5h3l4-3.5v12l-4-3.5H3z" fill="currentColor"/><path d="M13 7a4 4 0 0 1 0 6M15.2 4.6a7.4 7.4 0 0 1 0 10.8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
const BAND=`<div class="band voice" id="mB"><svg viewBox="0 0 20 20"><path d="M3 7.5h3l4-3.5v12l-4-3.5H3z" fill="currentColor"/><path d="M13 7a4 4 0 0 1 0 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg><span class="t">듣기</span><span class="s"></span></div>`;
/* 띠: 듣는 중(보라 · 「다음」 흐림) ↔ 내 차례(연두 · 따라 말해요) */
const turn=(el,mine)=>{const b=el.querySelector('#mB');if(!b)return;b.className='band '+(mine?'me':'voice');b.querySelector('.t').textContent=mine?'내 차례':'듣기';b.querySelector('.s').textContent=mine?'따라 말해요':''};
const ONS={};
function onsets(g){if(g.onsets)return Promise.resolve(g.onsets);if(HJ.SHOT)return Promise.resolve(null);const u=HJ.snd.gAu(g).replace(/\.mp3$/,'.json');
 return ONS[u]||(ONS[u]=HJ.getJ(u).then(j=>j&&j.onsets||null))}
function parts(g){const t=String(g.hunum||'').trim().split(/\s+/);return t.length===g.cs.length*2?g.cs.map((c,i)=>t[2*i]+' '+t[2*i+1]):g.cs.map(HJ.he)}
const click=(b,ctx)=>new Promise(res=>{b.onclick=()=>{b.onclick=null;res(true)};ctx.key=e=>{if((e.key==='Enter'||e.key===' '||e.code==='KeyF')&&!b.disabled){e.preventDefault();b.click();return true}return false}});
/* 저절로 넘기기: 소리가 끝난 뒤 · 다시 듣기를 누르면 그 소리가 끝난 뒤부터 다시 셈 */
let aT=0;const auto=(b,r)=>{clearTimeout(aT);if(r&&r.played!==false)aT=setTimeout(()=>{if(b.isConnected&&!b.disabled&&!document.hidden&&HJ.cur==='play'&&$sh())b.click()},2200)};
const $sh=()=>{const s=document.getElementById('sheetOv');return !s||s.hidden};
HJ.games.meet=async function(ctx){
 const el=ctx.el,cs=ctx.chars,P=ctx.P,alive=ctx.alive;
 const voice=on=>el.classList.toggle('voice',!!on);
 /* 구 듣기 */
 for(let gi=0;gi<P.gus.length;gi++){if(!alive())return;if(ctx.shot&&ctx.shot!=='meetGu')break;const g=P.gus[gi],ps=parts(g),last=gi===P.gus.length-1;
  ctx.nm(`만나기 · 구 ${gi+1}/${P.gus.length}`);
  el.innerHTML=`<div class="say"><div class="guR" id="mgR">${g.cs.map((c,i)=>`<span><b>${esc(c.k)}</b><small>${esc(ps[i])}</small></span>`).join('')}</div><div class="guM">${esc(g.ko||'')}</div></div>${BAND}
   <div class="hands"><div class="guList">${P.gus.map((x,j)=>`<div class="${j===gi?'on':''}"><span class="hj">${esc(x.han)}</span>${esc(x.eum||'')}</div>`).join('')}</div>
   <div class="ctl"><button class="playB" id="mgP" aria-label="다시 듣기">${SPK2}</button><button class="btnIn" id="mgN">${last?'글자 카드 ›':'다음 구 ›'}</button></div></div>`;
  const sp=[...el.querySelectorAll('#mgR span')];let tok=0;
  const light=k=>sp.forEach((s,j)=>{s.classList.toggle('on',j===k);s.classList.toggle('past',j<k||k<-1)});
  const playGu=async()=>{const my=++tok,ok=()=>alive()&&my===tok;voice(1);light(-1);
   const [buf,on]=await Promise.all([HJ.snd.load(HJ.snd.gAu(g)),onsets(g)]);if(!ok())return;
   if(buf&&on&&on.length===g.cs.length){let raf=0;
    await HJ.snd.play(HJ.snd.gAu(g),{count:true,cancel:()=>!ok(),onStart:t0=>{const tick=()=>{if(!ok())return;const a=HJ.snd.ac,t=a.currentTime-t0;let k=-1;on.forEach((x,j)=>{if(t>=x)k=j});light(k);raf=requestAnimationFrame(tick)};tick()}});
    cancelAnimationFrame(raf)}
   else for(let i=0;i<g.cs.length&&ok();i++){light(i);const t0=performance.now(),r=await HJ.snd.play(HJ.snd.kAu(g.cs[i]),{count:true,cancel:()=>!ok()});await HJ.sleep(Math.max(r.played?80:0,700-(performance.now()-t0)))}
   if(ok()){light(-2);voice(0);turn(el,1)}};
  el.querySelector('#mgP').onclick=()=>{HJ.snd.ctx();turn(el,0);clearTimeout(aT);playGu().then(()=>alive()&&auto(nB,{}))};
  const nB=el.querySelector('#mgN');
  if(!ctx.shot){nB.disabled=true;playGu().then(()=>{if(alive()){nB.disabled=false;auto(nB,{})}})}else light(1);
  if(ctx.shot)return new Promise(()=>{});
  await click(el.querySelector('#mgN'),ctx);clearTimeout(aT);tok++;HJ.snd.stop()}
 /* 글자 카드 */
 const JF=await HJ.jaForm();const seen=new Set();
 for(let i=ctx.shot?1:0;i<cs.length;i++){if(!alive())return;const c=cs[i],on=HJ.on(c),jw=HJ.jwOn(c),kw=(c.ko_words||[])[0],rule=HJ.rule(c),std=HJ.heStd(c),jf=JF[c.k];
  const kx=kw?[...String(kw.han||'')].indexOf(c.ko0||c.k):-1,ks=kx>=0&&[...kw.w].length===[...kw.han].length?[...kw.w][kx]:'',du=ks&&ks!==c.eum?`${c.eum} → ${ks}${kx===0?'(낱말 첫머리)':''}`:'';
  const gm=!kw&&!jw?(P.gus.find(g=>g.cs.includes(c))||{}).ko:'';
  ctx.nm(`만나기 · ${i+1}/${cs.length}`);
  const r=HJ.L.ch(c.id);if(!r.met&&!ctx.shot){r.met=HJ.L.today();HJ.L.touch();HJ.L.save()}
  const rk=rule&&!seen.has(rule.split(' ')[0]);if(rule)seen.add(rule.split(' ')[0]);
  const note=[std?`대표 훈 ${std}`:'',du,rk&&on?`${c.eum} → ${on} · ${rule}`:''].filter(Boolean).join(' · ');
  el.innerHTML=`<div class="say"><div class="pips">${cs.map((_,j)=>`<i class="${j<i?'d':j===i?'on':''}"></i>`).join('')}</div><div class="bigK">${esc(c.k)}</div><div class="two" id="mTwo">${HJ.two(c)}</div>${c.ko0?`<div class="jaf">한국 글자 <b>${esc(c.ko0)}</b></div>`:jf?`<div class="jaf">일본 글자 <b lang="ja">${esc(jf)}</b></div>`:''}</div>${BAND}
   <div class="hands"><div class="words">${kw?`<div class="wd"><span class="l">한국 낱말</span>${esc(kw.w)} <span class="hj">${esc(kw.han)}</span></div>`:''}${jw?`<div class="wd two2"><span class="l">일본 낱말</span><span class="jp hj" lang="ja">${esc(jw.jp)}</span> <em><span lang="ja">${esc(jw.kana||'')}</span><wbr>(${esc(jw.kr)})</em>${jw.kun?'<span class="tg">훈독</span>':''}<span class="mn">${esc(jw.ko)}</span></div>`:''}${gm?`<div class="wd"><span class="l">구 뜻</span><em>${esc(gm)}</em></div>`:''}</div>
   ${note?`<div class="wnote">${esc(note)}</div>`:''}
   <div class="ctl"><button class="playB" id="mP" aria-label="다시 듣기">${SPK2}</button><button class="btnIn" id="mN">${i===cs.length-1?'만나기 끝 ›':'다음 글자 ›'}</button></div></div>`;
  const ja=()=>el.querySelector('#mTwo .ja');
  const say=()=>{voice(1);turn(el,0);return ctx.kj(c,{onJa:o=>{const j=ja();if(j)j.classList.toggle('play',o)}}).then(r=>{if(alive()){voice(0);turn(el,1)}return r})};
  el.querySelector('#mP').onclick=()=>{HJ.snd.ctx();clearTimeout(aT);const t=++rp;say().then(r=>t===rp&&alive()&&auto(nB,r))};let rp=0;
  if(ctx.shot)return new Promise(()=>{});
  const nB=el.querySelector('#mN');nB.disabled=true;
  setTimeout(()=>{if(alive())say().then(r=>{nB.disabled=false;if(!rp)auto(nB,r)})},P.gus.length||i?250:0);
  await click(el.querySelector('#mN'),ctx);clearTimeout(aT);HJ.snd.stop()}
 ctx.key=null;return {n:cs.length,ok:cs.length,chip:'만나기 ✓'}};
})();
