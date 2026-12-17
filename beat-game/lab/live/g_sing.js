/* 받아 부르기(입 판) — 지금은 임시 판(자리만). 인터페이스는 core.js 맨 위 주석.
   임시 동작: 상대 말(보라) → 내 차례 3박(연두 박 점) → 원어민 대답(보라)을 한 번 돌리고, 오늘 말을 「말함」으로 돌려줌.
   말하기 기록은 결과 카드의 「소리 내어 말했나요?」가 「네」일 때만 남습니다(core 가 처리). */
LIVE.reg('sing',{async run(stage,o){
 const s=o.sent,keys=[o.key].concat(o.prev||[]),box=document.createElement('div');box.className='sCenter';
 box.innerHTML='<div class="sSub">임시 판</div><div class="sTitle">받아 부르기</div><div class="sSub">상대 말 → 내 차례 3박 → 원어민 대답</div>';
 stage.win.append(box,stage.wave.el);
 let taps=0;stage.tapZone(stage.win,()=>{taps++});
 const h=await stage.audio.play(s.pa.audio);
 stage.line('<b>'+LIVE.esc(s.pa.ko)+'</b>');
 await Promise.race([h.end,stage.wait(h.dur+.5)]);if(stage.aborted)return;
 stage.judge('내 차례','info');
 stage.beat.start(112,{dots:3});
 if(!await stage.at(stage.beat.time(3)))return;
 stage.beat.stop();stage.dots(0,-1);stage.judge('');
 stage.line('<b>'+LIVE.esc(s.me.ko)+'</b> · '+LIVE.esc(s.me.sound));
 const h2=await stage.audio.play(s.me.audio);
 await Promise.race([h2.end,stage.wait(h2.dur+.5)]);
 if(!await stage.wait(.5))return;
 return {ok:true,first:keys.map(key=>({key,kind:'speak',ok:true,firstTry:true})),taps,reps:1}}});
