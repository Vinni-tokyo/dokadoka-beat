/* 새 말 소개 3쪽(intro3) — 12-19 core.js 에서 떼어 냄(다른 담당이 core.js 를 기다리지 않게). 스타일은 g_intro.css.
   core.js 의 'cut' 이 시범 표지 intro3 가 켜진 장에서 LIVE.intro3(stage,o) 를 부른다. core 안쪽 도구는 LIVE._in3 로 받는다. */
(function(){'use strict';
const L=window.LIVE,{Q,A,LAT,ctx,load,env,vspan,clamp,esc,chunkTexts,whoOf,iGa}=L._in3;
/* 새 말 소개 3쪽(12-19 · live/intro3/v2 · 사용자 고름: ①② = B안 · ③ = A안 · 시범 표지 intro3 가 켜진 장만)
   ① 묻는 말(보라) ② 내 대답(연두): 덩어리 한 짝 = [읽기 / 일본어(64 → 폭에 맞춰 1px씩 · 26 까지 · 덩어리마다) / 막대 22개 파형 18 / 뜻 28] · 왼쪽 4px 띠.
      쪽에 들어오면 원어민 문장 소리 한 번 · 소리 나는 덩어리만 진하게(나머지 0.32 · 띠 회색) → 끝나면 「다음 ›」 이 연두로 밝아지고 살짝 커짐. 넘김은 학습자가 직접(12-19 사용자: 자동 넘김 없앰).
   ③ 덩어리로 듣기: 말풍선 엇갈림(묻는 말 왼쪽 · 내 대답 오른쪽 · 폭 92%) · 풍선 안 덩어리 [일본어(같은 크기 · 46 → 20) / 읽기 15 / 뜻 19] · 누르면 그 덩어리 소리 + 밑 진행 막대 → 끝나면 ✓ · 저절로 안 넘어감.
      처음엔 첫 덩어리에 「눌러 들어 보세요」 + 테두리 한 번 깜빡(아무 덩어리나 한 번 누르면 사라짐) · 큰 단추는 덩어리를 다 듣기 전엔 흐리게 · 눌러도 안 넘어가고 안 들은 덩어리가 흔들림(12-19 R2) → 다 들으면 밝게.
   맨 위 이름표: ① ○○이 묻는 말 · ② 내가 할 대답 · ③ 덩어리로 듣기 — 지금 할 일을 1초 안에.
   지킬 것: 「다음 ›」 · ③ 큰 단추는 그 쪽(①②) 소리가 한 번 끝날 때까지 잠금 · 쪽이 바뀐 뒤 0.4초는 누름을 받지 않음 · 물결 없음.
   맨 처음 한 번(o.gate): ① 쪽 글을 가린 채 큰 소리 단추를 눌러야 소리가 나고 소리가 끝난 뒤 글이 보임(소리 장치는 누름으로 깨움) */
L.intro3=async function intro3(stage,o){
 const s=o.sent,key=o.key,gate=!!(o.gate||Q.get('gate')),SS=w=>(LIVE.stepSec&&LIVE.stepSec(w,key))||'',GO=o.words==='say'?'소리 내어 보기 <small>'+SS('say')+'</small>':o.words?'낱말 익히기 <small>'+SS('words')+'</small>':'리듬 따라 말하기 <small>'+SS('practice')+'</small>';   /* o.words: 'words' | 'say'(낱말 소리 없는 문장 · 12-19 R2) | false */
 const SP='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
 let B;try{B=await Promise.all(['pa','me'].map(async side=>{const sb=await load(s[side].audio);return {sent:sb,ch:await Promise.all(s[side].chunks.map(c=>load(c.audio).catch(()=>sb)))}}))}catch(e){if(stage.aborted)return;throw e}
 if(stage.aborted)return;
 const buf={pa:B[0],me:B[1]},heard={pa:false,me:false},ckHeard={pa:o.single?[]:s.pa.chunks.map(()=>false),me:s.me.chunks.map(()=>false)};
 const root=document.createElement('div');root.className='in3';stage.win.append(root);
 const foot=stage.foot,who=L.roleName?L.roleName(key):whoOf(key),nCk=(o.single?0:s.pa.chunks.length)+s.me.chunks.length;let page=o.single?1:0,tok=0,t0=0,veil=gate,raf=0,tapped=false,done;const fin=new Promise(r=>done=r);
 const fresh=()=>performance.now()-t0>400;                                       /* 0.4초 막이 */
 /* 12-22 onboard R4: 진행 표시는 위 막대 + 쪽 점 셋(「장소 · n/3」 글 뺌) · 첫 소리 화면에만 「소리가 안 들려요?」(소리 시작 1.5초 뒤) */
 const pDots=()=>o.single&&nCk<2?'':'<span class="i3Dots" aria-label="'+(o.single?page+'/2':(page+1)+'/3')+'쪽">'+(o.single?[1,2]:[0,1,2]).map(j=>'<i class="'+(j===page?'on':j<page?'done':'')+'"></i>').join('')+'</span>';
 const IC=p=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>';
 const sndHelp=()=>{if(!L.sheet)return;L.sheet({title:'소리가 안 들리면',rows:[{ic:IC('<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l4 6M21 9l-4 6"/>'),b:'무음 · 진동 모드 끄기',s:'아이폰은 옆 스위치'},{ic:IC('<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.500 8.500a5 5 0 0 1 0 7M19 6a8.500 8.500 0 0 1 0 12"/>'),b:'소리 크게',s:'폰 옆 소리 단추'}],go:{id:'again',label:'다시 들어 보기'}}).then(v=>{if(v==='again'&&!stage.aborted&&page===0){ctx();play()}})};
 /* 덩어리마다 문장 소리 안 자리(덩어리 클립 길이 비율로 나눔 · 소리 나는 덩어리 · 파형 진행에 씀) */
 const parts=side=>{const sp=vspan(buf[side].sent),len=buf[side].ch.map(x=>vspan(x).len),sum=len.reduce((a,x)=>a+x,0)||1;let acc=0;return len.map(l=>{const a=acc/sum,z=(acc+l)/sum;acc+=l;return {a:sp.lead+sp.len*a,z:sp.lead+sp.len*z}})};
 const bars=(side,i,n)=>{const b=buf[side].sent,e=env(b),pt=parts(side)[i],a=Math.floor(pt.a*100),z=Math.max(a+1,Math.ceil(pt.z*100)),v=[];let mx=1e-6;
  for(let k=0;k<n;k++){const p=a+Math.floor(k/n*(z-a)),q=Math.max(p+1,a+Math.floor((k+1)/n*(z-a)));let m=0;for(let j=p;j<q&&j<e.length;j++)if(e[j]>m)m=e[j];v.push(m);if(m>mx)mx=m}
  return '<div class="i3Wv">'+v.map(m=>'<i style="height:'+Math.max(3,Math.round(m/mx*18))+'px"></i>').join('')+'</div>'};
 /* ── ①② 쪽 배치(B안) — 글자 자리를 바꿀 땐 이 함수 · fitOne 과 live.css 「①② 쪽 배치」 묶음만 ── */
 function onePage(side){const p=s[side],tx=chunkTexts(p),kc=L.koChunks(key,side),pa=side==='pa';
  root.className='in3 one '+(pa?'ask':'me')+(pa&&veil?' veil':'');
  root.innerHTML='<div class="i3Hd"><b class="i3Tag">'+(pa?'<i class="i3No">1</i>'+esc(L.tag&&L.tag(key,'pa')||iGa(who)+' 묻는 말'):'<i class="i3No">'+(o.single?1:2)+'</i>'+esc(L.tag&&L.tag(key,'meW')||'내가 할 대답'))+'</b>'+pDots()+'</div>'
   +'<div class="i3Mid">'+p.chunks.map((c,i)=>'<div class="i3Ck" data-i="'+i+'"><div class="r">'+esc(c.sound||'')+'</div><div class="j jp" lang="ja">'+esc(tx[i])+'</div>'+bars(side,i,22)+'<div class="k">'+esc(kc[i]||'')+'</div></div>').join('')+'</div>';
  foot.className='i3Foot '+(pa?'ask':'me');
  foot.innerHTML=(pa&&L.seen&&!L.seen('sndHelp')?'<button type="button" class="i3Help" data-a="help" hidden><u>소리가 안 들려요?</u></button>':'')+'<div class="i3Ctl"><button type="button" class="i3Nav" data-a="back"'+(pa||o.single?' disabled style="visibility:hidden"':'')+'><span>‹ 뒤로</span></button><button type="button" class="i3Play" data-a="play" aria-label="'+(pa&&veil?'눌러서 듣기':'다시 듣기')+'">'+SP+'</button><button type="button" class="i3Nav i3Next'+(heard[side]?' ready':'')+'" data-a="next"'+(heard[side]?'':' disabled')+'><span>다음 ›</span></button></div>';
  fitOne()}
 /* ①② 글 맞춤: 덩어리마다 폭에 맞춰 줄임(최대 → 26) · 그래도 위아래가 넘치면 최대 크기 · 짝 사이를 한 단씩 줄임 */
 function fitOne(){const M=root.querySelector('.i3Mid'),js=[...M.querySelectorAll('.j')];let cap=parseFloat(getComputedStyle(root).getPropertyValue('--i3jMax'))||64,g=0;
  const fit=()=>{for(const j of js){let z=cap;j.style.whiteSpace='';j.style.fontSize=z+'px';while(j.scrollWidth>j.clientWidth+1&&z>26)j.style.fontSize=(--z)+'px';if(j.scrollWidth>j.clientWidth+1)j.style.whiteSpace='normal'}};   /* 26 에서도 넘치면 줄바꿈(잘림 없음) */
  fit();while(M.scrollHeight>M.clientHeight+1&&cap>26){cap-=2;if(g<3)M.style.gap=(parseFloat(getComputedStyle(M).rowGap)*.8)+'px',g++;fit()}}
 /* ── ③ 쪽 배치(A안) ── */
 function chunkPage(){root.className='in3 ck3';foot.className='i3Foot ck';
  const bub=side=>{const p=s[side],tx=chunkTexts(p),kc=L.koChunks(key,side);const hint=side===(o.single?'me':'pa')&&!tapped;return '<div class="i3Bub '+(side==='pa'?'v':'m')+'"><div class="lb"><span>'+(side==='pa'?esc(L.tag&&L.tag(key,'paS')||'묻는 말')+(L.tag&&L.tag(key,'paS')&&L.tag(key,'paS')!=='묻는 말'?'':' · '+esc(who)):esc(L.tag&&L.tag(key,'me')||'내 대답'))+'</span>'+(hint?'<em class="i3Hint">눌러 들어 보세요 ▾</em>':'')+'</div>'
   +p.chunks.map((c,i)=>'<button type="button" class="i3C'+(hint&&!i?' hint':'')+'" data-s="'+side+'" data-i="'+i+'"><span class="hd'+(ckHeard[side][i]?' on':'')+'" aria-hidden="true">'+(ckHeard[side][i]?'✓':'')+'</span><b class="j jp" lang="ja">'+esc(tx[i])+'</b><span class="pb"><b></b></span><small class="r">'+esc(c.sound||'')+'</small><span class="k">'+esc(kc[i]||'')+'</span></button>').join('')+'</div>'};
  root.innerHTML='<div class="i3Hd3"><b><i class="i3No">'+(o.single?2:3)+'</i>덩어리로 듣기</b>'+pDots()+'</div><div class="i3Sub"><span>누르면 그 소리</span><span class="dots"></span></div>'
   +'<div class="i3Mid3">'+(o.single?'':bub('pa'))+bub('me')+'</div>';
  foot.innerHTML='<div class="i3Btm"><button type="button" class="i3Back" data-a="back" aria-label="뒤로">‹</button><button type="button" class="btnMain i3Go" data-a="go">'+GO+'</button></div>';
  dots();fitCk()}
 const dots=()=>{const d=root.querySelector('.i3Sub .dots');if(!d)return;const n=ckHeard.pa.concat(ckHeard.me).filter(x=>x).length;
  d.innerHTML=ckHeard.pa.map(x=>'<i class="'+(x?'v':'')+'"></i>').join('')+ckHeard.me.map(x=>'<i class="'+(x?'m':'')+'"></i>').join('')+'<em>'+n+'/'+nCk+'</em>';
  const g=foot.querySelector('.i3Go');if(g){const soft=n<nCk;if(soft!==g.classList.contains('soft')||soft){g.classList.toggle('soft',soft);g.innerHTML=soft?(nCk-n)+'개 더 들으면 시작':GO}}};   /* 12-19 N9: 잠긴 동안 회색 + 「n개 더 들으면 시작」 → 다 들으면 연두 + 단계 이름 */   /* 다 듣기 전엔 흐리게 · 눌러도 안 넘어감(12-19 R2: 안 들은 덩어리가 살짝 흔들리며 「이것도 들어 봐요」) → 다 들으면 밝게 */
 /* 아직 안 들은 덩어리 알리기: 흔들림 한 번(0.36초) + 첫 안 들은 덩어리의 풍선 이름표 옆 「이것도 들어 봐요 ▾」(덩어리를 누르면 사라짐) */
 function nudge(){root.querySelectorAll('.i3More').forEach(e=>e.remove());let first=null;
  for(const c of root.querySelectorAll('.i3C')){if(ckHeard[c.dataset.s][+c.dataset.i])continue;if(!first)first=c;c.classList.remove('nudge');void c.offsetWidth;c.classList.add('nudge')}
  if(first){const lb=first.closest('.i3Bub').querySelector('.lb');root.querySelectorAll('.i3Hint').forEach(e=>e.remove());lb.insertAdjacentHTML('beforeend','<em class="i3Hint i3More">이것도 들어 봐요 ▾</em>')}}
 /* ③ 글 맞춤: 풍선 안 덩어리는 같은 크기(가장 긴 것 기준 · 최대 → 20) · 위아래가 넘치면 최대 크기를 한 단씩 */
 function fitCk(){const M=root.querySelector('.i3Mid3');let cap=parseFloat(getComputedStyle(root).getPropertyValue('--i3cMax'))||46;
  const fit=()=>{for(const bb of M.querySelectorAll('.i3Bub')){const js=[...bb.querySelectorAll('.j')];let z=cap;for(const j of js)j.style.fontSize=z+'px';
   while(js.some(j=>j.scrollWidth>j.parentElement.clientWidth-26)&&z>20){z--;for(const j of js)j.style.fontSize=z+'px'}}};
  fit();let k=0;while(M.scrollHeight>M.clientHeight+1&&cap>20){cap-=2;if(k<2)root.dataset.fit=++k;fit()}}
 function setPage(p){tok++;cancelAnimationFrame(raf);stage.audio.stop();page=p;t0=performance.now();root.dataset.fit=0;if(p<2)onePage(p?'me':'pa');else chunkPage();if(p<2&&!veil)play()}
 async function play(){const side=page?'me':'pa',my=++tok;stage.audio.stop();cancelAnimationFrame(raf);
  const b=buf[side].sent,sp=vspan(b),h=stage.audio.playBuf(b,{glow:false,wave:false}),st=h.when+LAT.out,pt=parts(side),cks=[...root.querySelectorAll('.i3Ck')];
  root.classList.add('snd');for(const c of cks)for(const e of c.querySelectorAll('.i3Wv i'))e.classList.remove('on');
  {const hb=foot.querySelector('.i3Help');if(hb&&hb.hidden)stage.at(st+1.5).then(ok=>{if(ok&&page===0&&hb.isConnected){hb.hidden=false;requestAnimationFrame(()=>hb.classList.add('on'))}})}
  const tick=()=>{if(my!==tok)return;const t=A.ctx.currentTime-st;let cur=-1;
   cks.forEach((c,i)=>{const f=clamp((t-pt[i].a)/(pt[i].z-pt[i].a),0,1),bs=c.querySelectorAll('.i3Wv i'),n=Math.round(f*bs.length);bs.forEach((e,k)=>e.classList.toggle('on',k<n));if(t>=pt[i].a&&t<pt[i].z)cur=i});
   cks.forEach((c,i)=>c.classList.toggle('off',cur>=0&&i!==cur));if(t<sp.lead+sp.len)raf=requestAnimationFrame(tick)};tick();
  if(!await stage.at(st+sp.lead+sp.len+.3)||my!==tok)return;
  root.classList.remove('snd');heard[side]=true;veil=false;root.classList.remove('veil');for(const c of cks){c.classList.remove('off');for(const e of c.querySelectorAll('.i3Wv i'))e.classList.add('on')}
  {const n=foot.querySelector('[data-a="next"]');if(n){n.disabled=false;n.classList.add('ready')}const pl=foot.querySelector('.i3Play');if(pl)pl.setAttribute('aria-label','다시 듣기')}
  }   /* 「다음 ›」 이 밝아질 뿐 · 넘김은 학습자가 누름 */
 /* ③ 덩어리 소리: 그 덩어리만 진하게(나머지 0.45) · 밑 4px 진행 막대 · 끝나면 ✓ */
 function playCk(t){const side=t.dataset.s,i=+t.dataset.i,my=++tok;if(!tapped){tapped=true;root.querySelectorAll('.i3Hint').forEach(e=>e.remove());root.querySelectorAll('.i3C.hint').forEach(e=>e.classList.remove('hint'))}root.querySelectorAll('.i3More').forEach(e=>e.remove());t.classList.remove('nudge');stage.audio.stop();cancelAnimationFrame(raf);
  const b=buf[side].ch[i],sp=vspan(b),h=stage.audio.playBuf(b,{glow:false,wave:false}),st=h.when+LAT.out+sp.lead,bar=t.querySelector('.pb b');
  for(const c of root.querySelectorAll('.i3C')){c.classList.toggle('dim',c!==t);c.classList.toggle('now',c===t)}bar.style.width='0';
  const tick=()=>{if(my!==tok)return;const f=clamp((A.ctx.currentTime-st)/sp.len,0,1);bar.style.width=(f*100)+'%';if(f<1)raf=requestAnimationFrame(tick)};tick();
  stage.at(st+sp.len+.1).then(ok=>{if(!ok||my!==tok)return;t.classList.remove('now');ckHeard[side][i]=true;const hd=t.querySelector('.hd');hd.classList.add('on');hd.textContent='✓';dots()})}
 const click=e=>{const t=e.target.closest('[data-a],.i3C');if(!t||stage.aborted||!fresh()||t.disabled)return;const a=t.dataset.a;
  if(t.classList.contains('i3C'))return playCk(t);
  if(a==='play'){if(veil){ctx();LAT.fix()}play()}
  else if(a==='help')sndHelp();
  else if(a==='next'&&page<2){if(page===0&&L.seen)L.seen('sndHelp',true);if(o.single&&nCk<2)return done('go');setPage(page+1)}
  else if(a==='back'&&page>(o.single?1:0))setPage(page-1);
  else if(a==='go'&&page===2){if(ckHeard.pa.concat(ckHeard.me).every(x=>x))done('go');else nudge()}};
 root.addEventListener('click',click);foot.addEventListener('click',click);
 setPage(page);
 const r=await Promise.race([fin,stage.wait(86400).then(()=>'x')]);   /* 닫으면(✕) stage.wait 가 깨어남 */
 tok++;cancelAnimationFrame(raf);foot.removeEventListener('click',click);foot.className='';
 if(r!=='go'||stage.aborted)return;L.seen('intro',true);return {ok:true,first:[],taps:0,reps:0}}
})();
