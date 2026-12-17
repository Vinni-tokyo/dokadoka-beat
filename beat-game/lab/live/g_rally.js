/* 연습 · 받아 치기 — 지금은 임시 판(자리만). 인터페이스는 core.js 맨 위 주석.
   임시 동작: 박 8개(약 5초) 동안 오늘 말을 한 번 틀고, 탭을 박에 견줘 판정 글자를 보여 준 뒤 「다 맞힘」을 돌려줌. */
LIVE.reg('rally',{async run(stage,o){
 const s=o.sent,box=document.createElement('div');box.className='sCenter';
 box.innerHTML='<div class="sSub">임시 판</div><div class="sTitle">연습 · 받아 치기</div><div class="sJp jp" lang="ja">'+LIVE.esc(s.me.jp)+'</div><div class="sSub">박 점에 맞춰 화면을 톡</div>';
 stage.win.append(box,stage.wave.el);
 stage.line('<b>'+LIVE.esc(s.me.ko)+'</b> · '+LIVE.esc(s.me.sound));
 const buf=await stage.audio.load(s.me.audio);
 let taps=0;const BPM=100,N=8;
 const t0=stage.beat.start(BPM,{dots:4});
 stage.tapZone(stage.win,e=>{taps++;const n=Math.round((e.t-t0)*BPM/60);stage.judgeTap(e.t-stage.beat.time(n))});
 stage.audio.playBuf(buf,{when:stage.beat.time(4)});          // 클립 시작을 박 위에
 if(!await stage.at(stage.beat.time(N)))return;
 return {ok:true,first:[],taps,reps:1}}});
