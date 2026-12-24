/* 광고 권 단원 ⑥ 말하기의 역할 대화 — ad_talk.js (12-23)
   대화 전체 · 내가 한 역할(o.swap = 역할 바꿔서). 시작 전에 상대 말을 뜻과 함께 한 번 들려줌(누르면 시작)
   → 대화 차례대로: 상대 줄 = 우리 목소리 + 글 + 뜻 · 내 줄 = 뜻(+ o.hint 면 덩어리 첫 글자 힌트) → 저절로 녹음 → 판정 한 줄 + 내가 할 말이었던 글 + 원어민 → 「다음 ›」은 내가 누름
   · 위 줄에 늘 「나 · 역할」「상대 · 역할」 + 지금 누구 차례(켜진 쪽) · 말 알아듣기가 켜진 사람은 덩어리 칠함 · 못 알아들어도 막지 않음 · 마이크가 없으면 「말했어요」 누름
   · 내 역할 = 첫 판은 핵심 문장을 가장 많이 말하는 사람 · 바꿔서 = 다른 사람
   · 돌려주는 것 {ok, reps, said, rows:[{i, spoke, asr}]} */
(function(){'use strict';
const L=window.LIVE,esc=L.esc;
L.reg('adTalk',{async run(stage,o){const D=L.adu,u=o.u,A=stage.audio,W=stage.win.parentNode,N=u.lines.length,dbg=L._dbg.adt={ph:'load',i:-1,me:''};
 const bufs=await Promise.all(u.lines.map((l,i)=>A.load(D.lineId(u,i))));if(stage.aborted)return;
 const cw={};for(const c of u.core){const w=u.lines[c.ln-1].who;cw[w]=(cw[w]||0)+1}
 const first=u.roles.slice().sort((a,b)=>(cw[b]||0)-(cw[a]||0))[0],nl=r=>u.lines.filter(l=>l.who===r).length,ME=o.swap?u.roles.filter(r=>r!==first).sort((a,b)=>nl(b)-nl(a))[0]:first,OTS=u.roles.filter(r=>r!==ME),two=OTS.length>1,OT=two?'두 사람':OTS[0];dbg.me=ME;   /* 12-25 검수: 세 사람 단원 — 바꾼 역할 = 남은 사람 중 줄이 가장 많은 사람 · 상대는 둘 */
 W.classList.add('auOn');const root=document.createElement('div');root.className='au auTk';stage.win.append(root);
 const foot=stage.foot;foot.innerHTML='<p class="auMic" style="visibility:hidden"><i></i><span></span></p><button type="button" class="btnMain lock"></button>';const go=foot.lastChild,mi=foot.firstChild,mt=mi.lastChild,mb=mi.firstChild;
 const micLine=(t,cls)=>{mi.style.visibility=t?'':'hidden';mi.className='auMic'+(cls?' '+cls:'');mt.textContent=t||''};   /* 12-23 검수 🔴: 줄 자리는 늘 비워 둠(생기며 대화 칸이 줄어 내 말풍선이 가려지던 것) */
 const mic=D.Mic(stage),res={ok:true,reps:0,said:0,rows:[]},isMe=l=>l.who===ME;
 const head=()=>'<div class="auRole"><span class="auRc me '+D.roleCls(u,ME)+'"><small>나</small>'+esc(ME)+'</span>'+OTS.map(r=>'<span class="auRc ot '+D.roleCls(u,r)+'" data-w="'+esc(r)+'">'+(two?'':'<small>상대</small>')+esc(r)+'</span>').join('')+'<b class="auTurn"></b></div>';
 const turn=(w,t,who)=>{const r=root.querySelector('.auRole');r.dataset.on=w||'';for(const e of r.querySelectorAll('.ot'))e.classList.toggle('sp',!who||e.dataset.w===who);r.querySelector('.auTurn').textContent=t||''};
 /* 역할 바꿔서(힌트 없음)라도 리듬으로 연습 안 한 긴 줄은 첫 덩어리를 보여 줌(나머지는 ○) · 짧은 줄 · 연습한 줄은 「?」 */
 const long=(l,j)=>!(o.drill&&o.drill.has(j))&&l.ck.length>1&&[...l.jp.replace(/[、。！？!?…\s]/g,'')].length>=8;
 const ck1=l=>'<span class="hk">'+esc(l.ck[0].jp)+'</span> '+l.ck.slice(1).map(c=>'<span class="hk"><i>'+'○'.repeat(Math.max(1,Math.min(5,[...c.jp.replace(/[、。！？!?]/g,'')].length)))+'</i></span>').join(' ');
 const hint=l=>l.ck.map(c=>'<span class="hk">'+esc([...c.jp][0])+'<i>'+'○'.repeat(Math.max(0,Math.min(5,[...c.jp.replace(/[、。！？!?]/g,'')].length-1)))+'</i></span>').join(' ');
 try{
  /* 시작: 역할 알림 + 상대 말 미리 듣기(뜻 같이) */
  dbg.ph='card';const ots=u.lines.map((l,i)=>i).filter(i=>!isMe(u.lines[i]));
  root.innerHTML=head()+'<p class="auHd">'+(o.swap?'이번엔 나는 「'+esc(ME)+'」':'나는 「'+esc(ME)+'」')+'<small>'+(o.swap?'역할을 바꿔요 · 힌트는 줄어요<br>':'')+'먼저 '+(two?'다른 ':'')+esc(OT)+'의 말 '+ots.length+'줄을 뜻과 함께 들어요</small></p><div class="auList pre">'+D.lines(u,{ko:true,me:ME})+'</div>';
  for(const e of root.querySelectorAll('.auList.pre .auLn.me'))e.hidden=true;turn('ot',esc(OT)+'의 말 미리 듣기');
  if(!await D.press(stage,go,'▶ '+esc(OT)+'의 말 듣기'))return;go.classList.add('lock');
  await mic.open();if(stage.aborted)return;dbg.ph='pre';
  const n0=await D.playAll(stage,root.querySelector('.auList'),bufs,ots);if(n0<0)return;res.reps+=n0;
  if(!await D.press(stage,go,'대화 시작 ›'))return;
  /* 대화 */
  root.innerHTML=head()+'<div class="auList chat">'+D.lines(u,{ko:true,me:ME})+'</div>';const box=root.querySelector('.auList');
  for(const e of box.querySelectorAll('.auLn'))e.hidden=true;
  for(let j=0;j<N;j++){const l=u.lines[j],e=box.querySelector('.auLn[data-i="'+j+'"]'),last=j===N-1;dbg.i=j;e.hidden=false;
   for(const x of box.querySelectorAll('.auLn.now'))x.classList.remove('now');e.classList.add('now');e.scrollIntoView({block:'end',behavior:'smooth'});
   go.classList.add('lock');go.textContent=last?'다 했어요 ›':'다음 ›';
   if(!isMe(l)){dbg.ph='ot';turn('ot',l.who+' 차례',l.who);micLine('');const h=A.playBuf(bufs[j],{when:A.ctx.currentTime+.35});res.reps++;e.classList.add('snd');await h.end;if(stage.aborted)return;e.classList.remove('snd');
    if(last){turn('','');if(!await D.press(stage,go))return}else await stage.wait(.35);continue}
   /* 내 차례: 글은 숨기고 뜻(+ 힌트) */
   dbg.ph='me';turn('me','내 차례 · 말해요');const b=e.querySelector('b.jp'),full=b.innerHTML;e.classList.add('hide');b.innerHTML=o.hint?hint(l):long(l,j)?ck1(l):'<span class="q">?</span>';
   const keep=()=>requestAnimationFrame(()=>{if(!stage.aborted)e.scrollIntoView({block:'end'})});keep();   /* 내 말풍선이 늘 보이게(글 · 판정 줄이 바뀔 때마다 다시 맞춤) */
   const row={i:j,spoke:false,asr:null};res.rows.push(row);
   if(mic.on){await stage.wait(.3);if(stage.aborted)return;micLine('말해요 · 듣고 있어요','rec');
    const r=await mic.take({want:{jp:l.jp,chunks:l.ck.map(c=>c.jp)},first:6,quiet:1.3,max:Math.max(4,Math.min(10,l.jp.length*.35+2)),lv:v=>mb.style.setProperty('--lv',v.toFixed(2))});
    if(stage.aborted)return;row.spoke=r.spoke;if(r.spoke)res.said++;const v=D.verdict(r,l,mic.asr);row.asr=mic.asr?v.cls:null;micLine(v.t+' · 원어민 소리',v.cls);
    b.innerHTML=v.marks?l.ck.map((c,k)=>'<span class="ck '+(v.marks[k]==='y'?'y':'n')+'">'+esc(c.jp)+'</span>').join(''):full;keep()}
   else{micLine('소리 내어 말하고 눌러요','');if(!await D.press(stage,go,'말했어요 · 원어민 듣기 ›'))return;res.said++;row.spoke=null;go.classList.add('lock');go.textContent=last?'다 했어요 ›':'다음 ›';b.innerHTML=full;micLine('원어민 소리','')}
   e.classList.remove('hide');keep();turn('me','내가 할 말이었어요');dbg.ph='nat';
   const h=A.playBuf(bufs[j],{when:A.ctx.currentTime+.15});res.reps++;e.classList.add('snd');h.end.then(()=>e.classList.remove('snd'));
   dbg.ph='next';if(!await D.press(stage,go))return;h.stop();micLine('')}
  dbg.ph='end';return res}
 finally{mic.close();W.classList.remove('auOn')}}});
})();
