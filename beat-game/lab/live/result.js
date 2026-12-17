/* 결과 카드(인사) — 틀은 실제 자리, 속 다듬기는 결과 담당 몫. 인터페이스는 core.js 맨 위 주석(■ 결과 카드).
   위에서 아래로: 큰 숫자(학습 증거) → 소리 물결 두 줄(원어민 · 나) → 도장 「탁」 → 노선 한 칸 → 연두 단추 하나.
   임시인 곳: 「나」 물결(아직 내 소리 자료가 없어 빈 줄) · 문구. */
LIVE.reg('result',{async run(card,sum){
 const E=LIVE.esc,quiet=sum.kind==='quiet',s=sum.sent;
 const SK=[['listen','듣기'],['speak','말하기'],['read','읽기'],['write','쓰기']],MARK=['○','◐','●'];
 const seal=st=>'<div class="seal '+(st.level==='deep'?'deep':st.level==='light'?'light':'no')+'">'+(st.level==='deep'?'내 말':st.level==='light'?'남음':'·')+'</div>';
 function paint(sm,tak){
  const main=sm.stamps.find(x=>x.key===sm.key)||sm.stamps[0],nd=sm.stamps.filter(x=>x.newDeep).length;
  const big=quiet&&sm.first.of?['처음 듣고 바로',sm.first.n+'<i>/'+sm.first.of+'</i>']:['오늘 남은 문장',String(sm.kept)];
  card.where(sm.scene.name);card.count(sm.day+'일째');
  card.el.innerHTML=
   '<div class="rHead">'+(nd?'할 수 있는 말이 늘었어요':quiet?'오늘 말이 귀에 남았어요':'입으로도 해냈어요')+'</div>'
   +'<div class="rBig"><b>'+big[1]+'</b><span>'+big[0]+'</span></div>'
   +'<div class="rSmall">할 수 있는 말 '+sm.can+' · 오늘 남은 문장 '+sm.kept+' · 받아 친 수 '+sm.taps+'</div>'
   +'<div class="card rCard"><div class="row"><span class="lab">원어민 · 나</span><span class="lab">실제 빠르기</span></div><canvas class="wave" id="rW1"></canvas><canvas class="wave" id="rW2"></canvas></div>'
   +'<div class="card rCard"><div class="row"><span class="lab">이 판의 말 · 도장</span><span class="lab sealTxt">'+(nd?'새 진한 도장 '+nd+' 「탁」':main&&main.level?'연한 도장 「탁」':'')+'</span></div>'
    +'<div class="rSeals">'+sm.stamps.slice(0,5).map(seal).join('')+'</div>'
    +'<div class="rSent"><b class="jp" lang="ja">'+E(main?main.jp:'')+'</b><span>'+(main&&main.level==='deep'?'진한 도장 · 다른 날에도 해냈어요':main&&main.level==='light'?(quiet?'연한 도장 · 내일 글 없이 맞히면 한 걸음 더':tak?'연한 도장 · 말하기까지 했어요':'소리 내어 말했는지 알려 주세요'):'아직 도장 없음')+'</span></div></div>'
   +'<div class="card rCard rRoute"><i class="stn now"></i><b>'+E(sm.scene.name)+'</b><u></u><i class="stn"></i><span>'+(sm.scene.next?E(sm.scene.next):'마지막 역')+'</span></div>'
   +'<div class="skills">'+SK.map(([k,n])=>'<span>'+n+' <b>'+MARK[sm.skills[k]||0]+'</b></span>').join('')+'</div>';
  if(s){const w1=card.Wave(card.el.querySelector('#rW1')),w2=card.Wave(card.el.querySelector('#rW2'));
   card.load(s.me.audio).then(b=>w1.native(b)).catch(()=>{});w2.meStatic(new Array(46).fill(0))}
  if(tak&&main&&main.level){const el=card.el.querySelector('.seal:not(.no)');if(el){el.classList.add('tak');card.sfx('stamp')}}}
 if(quiet){
  paint(sum,true);
  const id=await card.buttons(sum.canVoice?[{id:'voice',label:'이어서 말하기',sub:'1분',main:true},{id:'home',label:'나중에'}]:[{id:'home',label:'홈으로',main:true}]);
  return {next:id}}
 // 입 판: 소리 내어 말했는지 스스로 확인 → 기록 → 도장
 paint(sum,false);
 const said=await card.buttons([{id:'yes',label:'네, 소리 내어 말했어요',main:true},{id:'no',label:'아직이요'}])==='yes';
 paint(card.commit(said),said);
 const id=await card.buttons(sum.hasNext?[{id:'more',label:'한 판 더',sub:'다음 문장',main:true},{id:'home',label:'마치기'}]:[{id:'home',label:'홈으로',main:true}]);
 return {next:id,said}}});
