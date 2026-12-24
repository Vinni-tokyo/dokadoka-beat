/* 광고 권 단원 ⑤ 쓰기(공책) — ad_write.js (12-23)
   폰에 나온 말을 공책에 따라 씀: 낱말(단원 words) 먼저 → 대화 문장. 한 장 = 쓸 말 크게(한자 위 후리가나) + 뜻 + 「3 / 15」 · 처음 한 번 그 소리(🔊 로 다시)
   쓸 시간 = 한자 2초/자 + 가나 1초/자 + 3초(6 ~ 30초 · L.adu.writeSec) 지나면 「넘어가도 되나요?」 → 5초 반응 없으면 저절로 다음(남은 시간 줄어드는 띠)
   · 「조금 더」 = +20초(몇 번이든) · 「‹ 앞」「다음 ›」 언제든 손으로 · 화면 꺼짐 막기(wake lock) · 맨 처음 한 번만 「공책과 펜을 준비해요」
   · 이 판은 단원 칸 중 저절로 넘김을 허락받은 곳(사용자 12-23) · 시간은 멈춤을 아는 stage.wait 로 셈(✕ 멈춤 동안 서 있음)
   · 시험용 L._dbg.adw.log = [{c:장 번호, ev:'show'|'ask'|'more'|'auto'|'next'|'prev', t:performance.now()}]
   · 돌려주는 것 {ok, reps, n:장 수, auto:저절로 넘어간 수, more:「조금 더」 수} */
(function(){'use strict';
const L=window.LIVE,esc=L.esc,SPK='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 7.5h3l4-3.5v12l-4-3.5H3z" fill="currentColor"/><path d="M13 7a4 4 0 0 1 0 6M15.2 4.6a7.4 7.4 0 0 1 0 10.8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';
const ASK=5,MORE=20,here=((document.currentScript&&document.currentScript.src)||'').replace(/[^/]*$/,'');
/* 12-23 사용자 「쓰기에도 한자 보여 줘」: 글 밑에 한자마다 훈음 칩(「最 가장 최」 · 정자가 다르면 (最) · 국자는 「일본 글자 · 뜻」) — 낱말 카드와 같은 자료(hanja_ko.json)·같은 생김새(.wdHj .hjC) · 쓰기라 3자 제한 없이 다 · 못 받으면 칩 없음 */
let HJ=null;const hjReady=fetch(here+'hanja_ko.json?v=4').then(r=>r.ok?r.json():null).catch(()=>null);
const hjChips=t=>{if(!HJ||!t)return '';const cs=[];for(const ch of t)if(/[\u3400-\u9fff]/.test(ch)&&HJ.c[ch]&&!cs.includes(ch))cs.push(ch);if(!cs.length)return '';
 return '<span class="wdHj auHj">'+cs.map(ch=>{const v=HJ.c[ch];return '<span class="hjC"><b class="jp" lang="ja">'+esc(ch)+'</b> '+(v[3]?'일본 글자 · '+esc(v[0]):esc(v[0]+' '+v[1])+(v[2]?' ('+esc(v[2])+')':''))+'</span>'}).join('')+'</span>'};
L.reg('adWrite',{async run(stage,o){const D=L.adu,u=o.u,A=stage.audio,W=stage.win.parentNode,dbg=L._dbg.adw={ph:'load',c:-1,log:[]};
 const C=u.words.map((w,i)=>({kind:'w',jp:w.jp,rd:w.rd,ko:w.ko,id:D.wordId(u,i)})).concat(u.lines.map((l,i)=>({kind:'l',jp:l.jp,rd:l.rd,ko:l.ko,who:l.who,id:D.lineId(u,i),ck:l.ck})));
 const bufs=await Promise.all(C.map(c=>A.load(c.id)));HJ=HJ||await hjReady;if(stage.aborted)return;
 W.classList.add('auOn');const root=document.createElement('div');root.className='au auWr';stage.win.append(root);
 const foot=stage.foot,res={ok:true,reps:0,n:C.length,auto:0,more:0},log=ev=>dbg.log.push({c:dbg.c,ev,t:Math.round(performance.now())});
 D.wake(true);let tok=0;
 try{
  /* 맨 처음 한 번 */
  if(o.first){dbg.ph='first';root.innerHTML='<div class="auPen"><i aria-hidden="true">✎</i><b>공책과 펜을 준비해요</b><span>화면에 나온 말을 따라 써요</span><small>낱말 '+u.words.length+'개 · 문장 '+u.lines.length+'개 · 시간이 지나면 저절로 넘어가요</small></div>';
   foot.innerHTML='<button type="button" class="btnMain">준비됐어요 ›</button>';if(!await D.press(stage,foot.firstChild))return}
  foot.innerHTML='<div class="auAsk" hidden><b>넘어가도 되나요?</b><i class="auAskBar"></i><button type="button" class="btnSub auMore">조금 더 <small>+20초</small></button></div><div class="auNav"><button type="button" class="btnSub auPrev">‹ 앞</button><button type="button" class="btnMain auNext">다음 ›</button></div>';
  const ask=foot.querySelector('.auAsk'),aBar=ask.querySelector('.auAskBar'),bMore=ask.querySelector('.auMore'),bPrev=foot.querySelector('.auPrev'),bNext=foot.querySelector('.auNext');
  const heard=new Set();let cur=0,fin=null,wake1=null;const done=new Promise(r=>fin=r);
  const bar=(el,sec)=>{el.getAnimations().forEach(a=>a.cancel());el.animate([{transform:'scaleX(1)'},{transform:'scaleX(0)'}],{duration:sec*1000,fill:'forwards',easing:'linear'})};
  /* 남은 시간 기다림: 멈춘 동안은 안 셈 · 다른 장으로 가면(tok) 그만 */
  const hold=async(sec,my)=>{let left=sec;while(left>0){const d=Math.min(.2,left);if(!await stage.wait(d)||my!==tok)return false;left-=d}return my===tok};
  function show(i,how){if(i<0)return;if(i>=C.length){tok++;fin(true);return}const my=++tok;cur=dbg.c=i;dbg.ph='write';log(how||'show');
   const c=C[i],ch=chunks(c),rb=ch?ch.h:D.ruby(c.jp,c.rd),T=D.writeSec(c.jp);ask.hidden=true;bPrev.disabled=i===0;bNext.textContent=i===C.length-1?'다 썼어요 ›':'다음 ›';
   root.innerHTML='<div class="auTop"><span class="auWho'+(c.kind==='l'?' '+D.roleCls(u,c.who):'')+'">'+(c.kind==='w'?'낱말':'문장 · '+esc(c.who))+'</span><span class="auN">'+(i+1)+' / '+C.length+'</span></div>'
    +'<div class="auCard"><b class="auBig jp" lang="ja">'+(rb||esc(c.jp))+'</b>'+((ch?!ch.ok:rb==null)?'<span class="auRdL jp" lang="ja">'+esc(c.rd)+'</span>':'')+hjChips(c.jp)+'<em>'+esc(c.ko)+'</em></div>'
    +'<div class="auTime"><i class="auTBar"></i><small>쓸 시간 '+T+'초</small></div><button type="button" class="auSpk sm" aria-label="다시 듣기">'+SPK+'</button>';
   fit(root.querySelector('.auBig'));
   const spk=root.querySelector('.auSpk'),say=()=>{A.stop();const h=A.playBuf(bufs[i],{when:A.ctx.currentTime+.05});res.reps++;spk.classList.add('snd');h.end.then(()=>spk.classList.remove('snd'))};
   spk.onclick=say;if(!heard.has(i)){heard.add(i);say()}   /* 처음 한 번 그 소리 */
   (async()=>{let t=T;for(;;){bar(root.querySelector('.auTBar'),t);if(!await hold(t,my))return;
     dbg.ph='ask';log('ask');ask.hidden=false;bar(aBar,ASK);
     const r=await new Promise(ok=>{wake1=ok;hold(ASK,my).then(v=>ok(v?'auto':null))});wake1=null;if(r===null||my!==tok)return;
     if(r==='more'){ask.hidden=true;dbg.ph='write';t=MORE;continue}
     res.auto++;log('auto');show(i+1,'show');return}})()}
  bMore.onclick=()=>{if(!wake1)return;res.more++;log('more');const f=wake1;wake1=null;f('more')};
  bNext.onclick=()=>{log('next');show(cur+1)};bPrev.onclick=()=>{if(cur>0){log('prev');show(cur-1)}};
  stage.wait(1e6).then(()=>{if(stage.aborted)fin(false)});
  show(0);if(!await done||stage.aborted)return;dbg.ph='end';return res}
 finally{tok++;D.wake(false);W.classList.remove('auOn')}}});
/* 12-23 검수 🟡: 줄은 덩어리 경계에서만 바뀜(「切 / らせない」 · 「よ。」 한 글자 남음) — 덩어리마다 줄바꿈 없는 칸 · 문장부호는 앞 덩어리에 붙임
   → {h 덩어리 칸들(한자 위 후리가나), ok(못 맞춘 덩어리가 있으면 false → 읽기를 따로 한 줄)} · 덩어리를 글에서 못 찾으면 null(옛 방식) */
function chunks(c){if(!c.ck||!c.ck.length)return null;const D=L.adu,t=String(c.jp),seg=[];let p=0;
 for(const k of c.ck){const j=t.indexOf(k.jp,p);if(j<0)return null;if(seg.length)seg[seg.length-1].s+=t.slice(p,j);seg.push({s:(seg.length?'':t.slice(p,j))+k.jp,rd:k.rd});p=j+k.jp.length}
 seg[seg.length-1].s+=t.slice(p);let ok=true;
 const h=seg.map(x=>{const r=D.ruby(x.s,x.rd);if(r==null)ok=false;return '<span class="auCk">'+(r==null?esc(x.s):r)+'</span>'}).join('<wbr>');return {h,ok}}
/* 큰 글: 상자 높이 안에 들 때까지 한 단씩 줄임(84 · 60 · 46 · 36 → 22) */
function fit(e){if(!e)return;const box=e.parentElement;const n=[...e.textContent].length;let z=n<=2?84:n<=5?60:n<=9?46:36;e.style.fontSize=z+'px';
 while(z>22&&(e.scrollWidth>box.clientWidth+1||box.scrollHeight>box.clientHeight+1)){z-=2;e.style.fontSize=z+'px'}}
})();
