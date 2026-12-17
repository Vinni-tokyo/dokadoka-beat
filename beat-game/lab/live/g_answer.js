/* 대답 랠리 — 소리 점검(mode 'check' · 지난 말 o.prev 최대 3)과 본무대·뜻(mode 'main' · 오늘 말 o.key). 지금은 임시 판(자리만).
   임시 동작: 상대 말을 글 없이 물결로만 한 번 틀고, 다룬 문장을 모두 「첫 번에 맞힘」으로 돌려줌. */
LIVE.reg('answer',{async run(stage,o){
 const check=o.mode==='check',keys=check?o.prev:[o.key],box=document.createElement('div');box.className='sCenter';
 box.innerHTML='<div class="sSub">임시 판</div><div class="sTitle">'+(check?'소리 점검':'본무대 · 뜻')+'</div><div class="sSub">상대 말은 글 없이 물결로만 들려요</div>';
 stage.win.append(box,stage.wave.el);
 stage.tapZone(stage.win,()=>{});
 for(let i=0;i<keys.length;i++){
  stage.dots(keys.length,i);stage.line('');stage.judge((i+1)+' / '+keys.length,'info');
  const h=await stage.audio.play(LIVE.sent(keys[i]).pa.audio);
  await Promise.race([h.end,stage.wait(h.dur+.5)]);
  if(stage.aborted)return;
  stage.line('<b>'+LIVE.esc(LIVE.sent(keys[i]).pa.ko)+'</b>');stage.judge('딱!','perfect');stage.sfx('perfect');
  if(!await stage.wait(.7))return}
 return {ok:true,first:keys.map(key=>({key,kind:'listen',ok:true,firstTry:true})),taps:0,reps:keys.length}}});
