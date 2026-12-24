/* 고급 영어 · 짝말 익히기 words_en.js   2026-12-24 (dokabeat-game-engineer)
   설계: CURRICULUM_2026-12-25 §5 「낱말 익히기 → 짝말 익히기」 · §6(C 단원 첫날 · 약 30초) · 사용자 결정 「낱말 익히기는 자동 넘김(멈춰서 다음 누르기 없음)」
   LIVE.reg('pairWords',{run(stage,o)}) — core 판 껍데기(✕ 멈춤)를 그대로 씀. 화면 글은 o.t(열쇠)로만.
   한 짝말: 듣기(원어민 덩어리 소리 · 속도 그대로) → 0.3초 → 「따라 말해요」 막대(소리 길이 + 1.2초 · 풀이가 길면 읽을 시간만큼 · 12초까지) → 저절로 다음 짝말. 단추 없음.
   o = { items:[{t, mean, note, clip():Promise<AudioBuffer>}], t(열쇠,…) }
   돌려줌: { ok, first:[], call(들은 수), resp(0 · 마이크를 안 엶) } */
(function(){'use strict';
const L=window.LIVE,esc=L.esc;
L.reg('pairWords',{async run(stage,o){const t=o.t,R={ok:true,first:[],call:0,resp:0};
 const root=document.createElement('div');root.className='pw';stage.win.append(root);
 const items=o.items||[];
 const bufs=items.map(it=>it.clip().catch(()=>null));
 for(let i=0;i<items.length;i++){const it=items[i];
  /* 12-25 검수: 상태 띠(--say 아래)가 풀이를 가렸음 → 짝말 · 뜻 = 띠 위 · 풀이 · 막대 = 띠 아래 */
  root.innerHTML='<div class="pwTop"><p class="pwN">'+(i+1)+' / '+items.length+'</p><div class="pwCard"><b lang="en">'+esc(it.t)+'</b><span class="pwMean">'+esc(it.mean||'')+'</span></div></div><div class="pwBot"><div class="pwBar"><i></i></div><p class="pwNote">'+esc(it.note||'')+'</p></div>';
  const card=root.querySelector('.pwCard'),bar=root.querySelector('.pwBar i');
  const b=await bufs[i];if(stage.aborted)return R;
  stage.state('listen',t('pwListen'));card.classList.add('on');
  if(b){const h=stage.audio.playBuf(b,{});R.call++;await h.end}else if(!await stage.wait(1))return R;
  if(!await stage.wait(.3))return R;
  card.classList.remove('on');card.classList.add('say');stage.state('speak',t('pwSay'));
  const rd=((it.note||'').length+(it.mean||'').length)/14,dur=Math.min(12,Math.max((b?b.duration:1.2)+1.2,rd));   /* 머무는 시간 = 따라 말할 시간과 풀이 읽을 시간(14자/초) 중 긴 쪽 · 단추 없이 저절로 넘김 */stage.timer(dur);bar.style.transition='transform '+dur+'s linear';requestAnimationFrame(()=>{bar.style.transform='scaleX(1)'});
  if(!await stage.wait(dur))return R;
  if(!await stage.wait(.25))return R}
 return R}});
})();
