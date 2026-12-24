/* 광고 권 단원 ④ 읽기 — ad_read.js (12-23)
   대본을 보며 소리 내어 읽기 두 번: 첫 번 = 일본어 + 읽기(히라가나) + 뜻 · 두 번째 = 일본어 글만
   지금 읽을 줄이 켜짐 → 저절로 녹음(첫소리 5초 기다림 · 조용 1.3초에서 멈춤) → 판정 한 줄 + 원어민 한 번 → 끝나고 1초 뒤 저절로 다음 줄(12-23 사용자) · 「다음 줄 ›」로 먼저 넘겨도 됨 · 문장 칸을 누르면 그 줄 다시 듣기(듣는 동안은 안 넘어감)
   · 말 알아듣기(asr.js)가 켜진 사람은 덩어리마다 칠함 · 못 알아들어도 막지 않음 · 마이크가 없으면 「읽었어요」를 누르면 원어민
   · 내 소리는 저장 · 전송하지 않음(asr.js 가 페이지 안에서만 씀) · 돌려주는 것 {ok, reps, said, rows:[{pass,i,spoke,asr}]} */
(function(){'use strict';
const L=window.LIVE,esc=L.esc;
L.reg('adRead',{async run(stage,o){const D=L.adu,u=o.u,A=stage.audio,W=stage.win.parentNode,N=u.lines.length,dbg=L._dbg.adr={ph:'load',pass:0,i:-1};
 const bufs=await Promise.all(u.lines.map((l,i)=>A.load(D.lineId(u,i))));if(stage.aborted)return;
 W.classList.add('auOn');const root=document.createElement('div');root.className='au auRead';stage.win.append(root);
 const foot=stage.foot;foot.innerHTML='<p class="auMic" hidden><i></i><span></span></p><button type="button" class="btnMain lock"></button>';const go=foot.lastChild,mi=foot.firstChild,mt=mi.lastChild,mb=mi.firstChild;
 let RP=null;const mic=D.Mic(stage),res={ok:true,reps:0,said:0,rows:[]};
 const micLine=(t,cls)=>{mi.hidden=!t;mi.className='auMic'+(cls?' '+cls:'');mt.textContent=t||''};
 try{
  await mic.open();if(stage.aborted)return;
  for(let ps=0;ps<2;ps++){dbg.pass=ps;
   root.innerHTML='<p class="auHd">'+(ps?'두 번째 · 일본어 글만 보고':'첫 번 · 읽기와 뜻을 보며')+'<small>켜진 줄을 소리 내어 읽어요 · '+(ps+1)+' / 2</small></p><div class="auList">'+D.lines(u,ps?{}:{rd:true,snd:true,ko:true})+'</div>';
   const box=root.querySelector('.auList');
   box.onclick=ev=>{const e=ev.target.closest('.auLn');if(!e||dbg.ph==='rec'||dbg.ph==='load')return;const k=+e.dataset.i;if(RP)RP.stop();A.stop&&A.stop();   /* 12-23 사용자: 문장 칸을 누르면 그 줄 원어민 한 번 더(녹음 중엔 안 받음) */
    const h=A.playBuf(bufs[k],{when:A.ctx.currentTime+.05});res.reps++;RP=h;e.classList.add('snd');h.end.then(()=>{e.classList.remove('snd');if(RP===h)RP=null})};
   for(let j=0;j<N;j++){const l=u.lines[j],e=box.querySelector('.auLn[data-i="'+j+'"]');dbg.i=j;dbg.ph='turn';
    for(const x of box.querySelectorAll('.auLn.now'))x.classList.remove('now');e.classList.add('now');e.scrollIntoView({block:'center',behavior:'smooth'});
    const last=j===N-1,nx=last?(ps?'다 읽었어요 ›':'두 번째 읽기 ›'):'다음 줄 ›',row={pass:ps,i:j,spoke:false,asr:null};res.rows.push(row);
    go.classList.add('lock');go.textContent=nx;
    if(mic.on){await stage.wait(.45);if(stage.aborted)return;micLine('읽어요 · 듣고 있어요','rec');dbg.ph='rec';
     const r=await mic.take({want:{jp:l.jp,chunks:l.ck.map(c=>c.jp)},first:5,quiet:1.3,max:Math.max(4,Math.min(10,l.jp.length*.35+2)),lv:v=>mb.style.setProperty('--lv',v.toFixed(2))});
     if(stage.aborted)return;row.spoke=r.spoke;if(r.spoke)res.said++;const v=D.verdict(r,l,mic.asr,'읽었어요');row.asr=mic.asr?v.cls:null;
     micLine(v.t+(r.spoke?' · 원어민 소리':''),v.cls);e.classList.add('dn');
     if(v.marks){const b=e.querySelector('b.jp');b.innerHTML=l.ck.map((c,k)=>'<span class="ck '+(v.marks[k]==='y'?'y':'n')+'">'+esc(c.jp)+'</span>').join('')}}
    else{micLine('소리 내어 읽고 눌러요','');go.textContent='읽었어요 · 원어민 듣기 ›';dbg.ph='self';if(!await D.press(stage,go))return;res.said++;row.spoke=null;go.classList.add('lock');go.textContent=nx;micLine('원어민 소리','')}
    dbg.ph='nat';const h=A.playBuf(bufs[j],{when:A.ctx.currentTime+.15});res.reps++;
    e.classList.add('snd');h.end.then(()=>e.classList.remove('snd'));
    dbg.ph='next';{const tap=D.press(stage,go),auto=(async()=>{await h.end;for(;;){if(!await stage.wait(1))return false;if(!RP)return true;await RP.end}})();if(!await Promise.race([tap,auto])||stage.aborted)return;go.onclick=null}h.stop();   /* 12-23 사용자: 원어민 소리가 끝나고 1초 뒤 저절로 다음 줄 · 단추로 먼저 넘겨도 됨 */e.classList.remove('now');micLine('')}}
  dbg.ph='end';return res}
 finally{mic.close();W.classList.remove('auOn')}}});
})();
