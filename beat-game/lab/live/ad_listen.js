/* 광고 권 단원 ③ 듣고 이해 — ad_listen.js (12-23)
   대화를 한 줄씩 우리 목소리로 듣고 뜻 셋 중 고르기(정답 + 덫 2 · 글 없이 소리만 · 누가 말하는지는 보임)
   → 고르면 그 줄 글 · 읽기 · 뜻이 보이고 「다음 ›」은 내가 누름(저절로 안 넘어감) · 틀린 줄은 끝에 한 번 더
   → 마지막에 대화 전체 이어 듣기(누가 · 일본어 · 뜻 · 소리가 나는 줄이 켜짐) → 「다 들었어요 ›」
   시계는 AudioContext(stage.at) · 원어민 소리는 그대로(속도 안 바꿈) · 돌려주는 것 {ok, reps, quiz:[{i, ok, again}]} */
(function(){'use strict';
const L=window.LIVE,esc=L.esc,SPK='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 7.5h3l4-3.5v12l-4-3.5H3z" fill="currentColor"/><path d="M13 7a4 4 0 0 1 0 6M15.2 4.6a7.4 7.4 0 0 1 0 10.8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';
L.reg('adListen',{async run(stage,o){const D=L.adu,u=o.u,A=stage.audio,W=stage.win.parentNode,N=u.lines.length,dbg=L._dbg.adl={ph:'load',i:-1,ok:-1};
 const bufs=await Promise.all(u.lines.map((l,i)=>A.load(D.lineId(u,i))));if(stage.aborted)return;
 W.classList.add('auOn');const root=document.createElement('div');root.className='au auLs';stage.win.append(root);
 const foot=stage.foot;foot.innerHTML='<button type="button" class="btnMain lock">다음 ›</button>';const go=foot.firstChild;
 const res={ok:true,reps:0,quiz:[]};
 const play=(j,when)=>{const h=A.playBuf(bufs[j],{when:when||A.ctx.currentTime+.03});res.reps++;return h};
 async function ask(j,again,k,of){const l=u.lines[j],opts=D.shuffle([l.ko].concat(l.no.slice(0,2))),ok=opts.indexOf(l.ko);dbg.i=j;dbg.ok=ok;
  root.innerHTML='<div class="auTop"><span class="auWho '+D.roleCls(u,l.who)+'">'+esc(l.who)+'의 말</span><span class="auN">'+(again?'한 번 더 · ':'')+k+' / '+of+'</span></div>'
   +'<button type="button" class="auSpk" aria-label="다시 듣기">'+SPK+'<small>다시 듣기</small></button>'
   +'<p class="auAsk">무슨 뜻일까요?</p><div class="auOpts">'+opts.map((t,i)=>'<button type="button" data-j="'+i+'">'+esc(t)+'</button>').join('')+'</div><div class="auAns" hidden></div>';
  go.classList.add('lock');go.textContent='다음 ›';
  const spk=root.querySelector('.auSpk');let h=null;const say=()=>{if(h)h.stop();h=play(j);spk.classList.add('snd');h.end.then(()=>spk.classList.remove('snd'))};
  const picked=new Promise(r=>{root.querySelector('.auOpts').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-j]');if(b){e.preventDefault();r(+b.dataset.j)}});stage.wait(1e5).then(()=>r(-1))});   /* 그리자마자 받음(소리 전에 눌러도 됨) */
  dbg.ph='pick';spk.onclick=say;await stage.wait(.3);if(stage.aborted)return null;say();
  const pick=await picked;
  if(stage.aborted)return null;const right=pick===ok;dbg.ph='shown';
  for(const b of root.querySelectorAll('.auOpts button')){const i=+b.dataset.j;b.disabled=true;b.classList.add(i===ok?'ok':i===pick?'no':'off')}
  const ans=root.querySelector('.auAns');ans.hidden=false;ans.innerHTML='<b>'+(right?'맞아요':'정답은 이거예요')+'</b><span class="jp" lang="ja">'+esc(l.jp)+'</span><small>'+esc(l.snd)+'</small>'+(!right&&!again&&miss.length<3?'<small class="auMore1">끝에 한 번 더 물어볼게요</small>':'');
  try{navigator.vibrate&&navigator.userActivation&&navigator.userActivation.hasBeenActive&&navigator.vibrate(right?12:[8,40,8])}catch(e){}
  if(!right)say();   /* 틀리면 정답 글을 보며 한 번 더 들음 */
  go.textContent=k===of&&(again||right&&!miss.length)?'대화 전체 듣기 ›':'다음 ›';   /* 다음이 대화 전체면 그 이름 */
  res.quiz.push({i:j,ok:right,again:!!again});if(!await D.press(stage,go))return null;if(h)h.stop();return right}
 const miss=[];
 try{
  for(let j=0;j<N;j++){const r=await ask(j,false,j+1,N);if(r===null)return;if(!r)miss.push(j)}
  const ag=miss.slice(0,3);for(let n=0;n<ag.length;n++){if(await ask(ag[n],true,n+1,ag.length)===null)return}
  /* 대화 전체 이어 듣기 */
  dbg.ph='all';root.className='au auLs auAll';
  root.innerHTML='<p class="auHd">대화 전체 듣기<small>누가 무슨 말을 하는지 들어 봐요</small></p><div class="auList">'+D.lines(u,{ko:true})+'</div>';
  go.classList.add('lock');go.textContent='다 들었어요 ›';const box=root.querySelector('.auList');
  const n=await D.playAll(stage,box,bufs,u.lines.map((l,i)=>i));if(n<0)return;res.reps+=n;
  const again=document.createElement('button');again.type='button';again.className='lnkB auAgain';again.textContent='▶ 한 번 더 듣기';foot.insertBefore(again,go);requestAnimationFrame(()=>box.scrollTo({top:box.scrollHeight,behavior:'smooth'}));   /* 끝나면 마지막 줄까지(단추가 들어와 칸이 준 뒤에) */
  again.onclick=async()=>{if(again.disabled)return;again.disabled=true;for(const e of box.querySelectorAll('.was'))e.classList.remove('was');const m=await D.playAll(stage,box,bufs,u.lines.map((l,i)=>i));if(m>0)res.reps+=m;again.disabled=false};
  dbg.ph='end';if(!await D.press(stage,go))return;A.stop();return res}
 finally{W.classList.remove('auOn')}}});
})();
