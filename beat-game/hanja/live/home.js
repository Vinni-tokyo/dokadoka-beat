/* 한자 라이브 · 홈(§2) · 첫 실행(§9) · 권 끝(§8) — 12-22 천자문 세션
   홈 = 맨 위 줄(권 · 단계 · 익힌 글자) → 다음에 익힐 글자(지금 쌍 밝게 · 다음 쌍 흐리게 · 소리 줄) → 단계 점 → 순서 줄 → 큰 단추 하나 → 아래 띠
   큰 단추 글은 늘 「무엇부터 · 몇 자 · 몇 분」(HJ.next() 하나로 셈 · 결과 카드도 같은 셈) */
(function(){
'use strict';
const HJ=window.HJ,$=HJ.$,esc=HJ.esc,L=()=>HJ.L;
const vis=b=>{document.querySelectorAll('.play').forEach(x=>x.classList.remove('play'));b.classList.add('play');clearTimeout(vis.t);vis.t=setTimeout(()=>b.classList.remove('play'),900)};
function sndLine(c){const on=HJ.on(c);$('hSnd').innerHTML=`<span class="k">${esc(c.k)}</span>${esc(HJ.he(c))}${on?`<span class="sep">·</span><span lang="ja">${esc(on)}</span>`:''}${HJ.SPK}`;$('hSnd').onclick=()=>{HJ.snd.ctx();HJ.snd.kj(c)}}
HJ.cellsH=vol=>{const V=HJ.VOL[vol];let h='';for(let d=1;d<=V.n;d++)for(const id of HJ.idsOf(vol,d))h+=`<i class="${L().state(id)}" data-id="${id}"></i>`;return h};
function btnLabel(nx){const k=nx.steps[0],pw=HJ.VOL[nx.vol].pw,n=HJ.idsOf(nx.vol,nx.day,nx.pair).length;let t;
 if(nx.fresh)t=nx.pair===1?`▶ 뒤 ${pw} 시작`:nx.day===1&&!L().S.hj.since?'▶ 시작':`▶ ${nx.day}단계 시작`;
 else t=`▶ ${HJ.STEPS[k].n}부터 이어서`;
 return `${t}<small>${esc(HJ.pairName(nx.vol,nx.pair))} ${n}자 · 약 ${HJ.mins(nx.steps)}분</small>`}
/* 다음 할 일 하나(홈 큰 단추 · 결과 단추가 같이 씀): 복습 날짜가 온 글자 → 「어제 글자 다시」 · 아니면 다음 새 쌍 */
function act(from){const due=L().due(9999),n=due.length,k=Math.min(8,n);
 /* 밀린 복습은 하루 16자까지 먼저 → 새 글자 → 오늘 새 쌍 2개를 마치면 나머지 */
 if(n&&(L().rvToday()<16||L().pairsToday()>=2||HJ.next().done))return {review:true,html:`▶ 복습<small>${n>k?`${n}자 중 `:''}${k}자 · ${HJ.dur(k*(HJ.QSEC.snd+HJ.QSEC.hun))}</small>`,small:`<u>더 하기 · 복습 ${n}자</u> ›`,go:()=>{HJ.snd.ctx();HJ.play.review()}};
 const nx=HJ.next();
 if(nx.done){const v=nx.vol;return v!==2?{html:'▶ 2권 시작<small>교육·상용 1단계 · 약 5분</small>',small:'<u>2권 시작</u> ›',go:()=>{L().setLast(2,1,0);HJ.snd.ctx();const n2=HJ.next();HJ.play.run({vol:2,day:1,pair:0,steps:n2.steps,from:'home',gateFirst:true})}}
  :{html:'골라서 하기<small>다 만난 글자를 다시</small>',small:'<u>골라서 하기</u> ›',go:()=>HJ.pick.open()}}
 return {html:btnLabel(nx),small:`<u>더 하기 · ${esc(HJ.pairT(nx.vol,nx.day,nx.pair))}</u> ›`,go:()=>{HJ.snd.ctx();HJ.play.run({vol:nx.vol,day:nx.day,pair:nx.pair,steps:nx.steps,from:from||'home',gateFirst:true})}}}
async function open(){
 HJ.show('home');const nx=HJ.next(),vol=nx.vol,V=HJ.VOL[vol],day=nx.day;
 $('hVol').textContent=V.tag;$('hName').textContent=V.name;$('hStep').textContent=`· ${day}단계`;
 const ln=L().learned(vol);$('hLearn').innerHTML=`익힌 글자 ${ln}<i><u style="width:${(100*ln/V.total).toFixed(1)}%"></u></i>`;
 $('hLead').textContent=`${day}단계 · ${HJ.idsOf(vol,day).length}자`;
 /* 단계 끝 직후 한 줄 */
 const pd=nx.pair===0&&nx.fresh&&day>1?day-1:0,t=L().today();let ok=false;
 if(pd){ok=true;const o=HJ.order(),np=HJ.pairsOf(vol,pd);for(let p=0;p<np;p++){const q=L().pair(vol,pd,p);if(!o.every(k=>q[k]))ok=false}if(!o.some(k=>L().pair(vol,pd,np-1)[k]===t))ok=false}   /* 마지막 쌍을 오늘 끝냈으면(앞 쌍은 어제여도) */
 const dn=L().pairsToday()>=2&&(!L().due(1).length||L().rvToday()>=16);   /* 오늘 끝: 그날 새 쌍 2개 · 복습 없음 → 큰 단추 대신 작은 「더 하기」 */
 $('hOk').hidden=!ok&&!dn;$('hOk').classList.toggle('big',dn);$('hOk').textContent=dn?'오늘 끝 ✓ · 더 하기는 아래':ok?`오늘 ${pd}단계 ${HJ.idsOf(vol,pd).length}자 ✓`:'';
 /* 단계 점(그 열 10개) */
 const g0=Math.floor((day-1)/10)*10+1,g1=Math.min(V.n,g0+9);let dots='';for(let d=g0;d<=g1;d++){const s=HJ.dayState(vol,d);dots+=`<i class="${s.st} ${s.gold?'gold':''} ${d===day?'now':''}"></i>`}
 $('hStg').innerHTML=`<span>${V.tag}</span>${dots}<span class="r">단계 고르기 ›</span>`;$('hStg').setAttribute('aria-label',`${g0}~${g1}단계 · 단계 고르기`);
 $('hStg').onclick=()=>HJ.pick.open(vol);
 const au=$('hAuto');au.hidden=!(HJ.auto&&HJ.auto.open);au.onclick=()=>{if(!(HJ.auto&&HJ.auto.open))return;HJ.snd.ctx();HJ.auto.open(vol,day)};   /* 12-22 리드: 지금 차례 단계 자동 듣기(개발 D auto.js · 없으면 숨김) */$('hVolB').onclick=()=>volSheet(vol);   /* 12-22 리드: 점 줄 → 그 권 단계 지도(지금 단계로) · 권 표 → 권 바꾸기 */
 /* 순서 줄 */
 const p=L().pair(vol,day,nx.pair),cur=nx.steps[0];
 $('hOrder').innerHTML=HJ.order().map(k=>p[k]?`<span class="ok">✓ ${HJ.STEPS[k].n}</span>`:k===cur?`<b><span class="dot"></span> ${HJ.STEPS[k].n}</b>`:`<span>${HJ.STEPS[k].n}</span>`).join('→');
 const b=$('hGo'),m=$('hMore'),a=act('home');
 b.hidden=dn;m.hidden=!dn;if(dn){m.innerHTML=a.small;m.onclick=a.go}else{b.innerHTML=a.html;b.onclick=a.go}
 if(a.review&&!dn)$('hOrder').innerHTML='<b><span class="dot"></span> 복습</b>→<span>새 글자</span>';
 $('hNx').textContent=a.review&&!dn?'복습하고 나서 익힐 글자':'다음에 익힐 글자';
 HJ.tabs($('hTabs'),'home');
 window.HL&&(HL.at='home',HL.next=nx);
 /* 글자 카드(자료가 오면) */
 const tk=open.tk=(open.tk||0)+1,D=await HJ.day(vol,day);if(tk!==open.tk||HJ.cur!=='home')return;
 if(!D){$('hGu').innerHTML='<div class="gu"><div class="m">이 단계 글자는 아직 준비 중이에요</div></div>';return}
 const P=D.pairs[nx.pair]||D.pairs[0];$('hTag').textContent=`${HJ.pairName(vol,P.i)} ${P.chars.length}자`;
 if(P.gus.length)$('hGu').innerHTML=P.gus.map((g,gi)=>`<div class="gu"><div class="cs">${g.cs.map(c=>`<button data-id="${c.id}">${esc(c.k)}</button>`).join('')}</div><div class="m" data-g="${gi}">${esc(g.ko||'')}</div></div>`).join('');
 else $('hGu').innerHTML=[0,4].filter(s=>P.chars[s]).map(s=>`<div class="gu gu2"><div class="cs">${P.chars.slice(s,s+4).map(c=>`<button data-id="${c.id}">${esc(c.k)}<small>${esc(HJ.he(c))}</small></button>`).join('')}</div></div>`).join('');
 $('hGu').onclick=e=>{const m=e.target.closest('.m[data-g]');if(m){HJ.snd.ctx();HJ.snd.play(HJ.snd.gAu(P.gus[+m.dataset.g]));return}
  const bt=e.target.closest('button[data-id]');if(!bt)return;const c=D.CH[bt.dataset.id];HJ.snd.ctx();sndLine(c);vis(bt);HJ.snd.kj(c)};
 sndLine(P.chars[0]);
 /* 그다음 쌍(흐리게) */
 let nd=day,np=P.i+1;if(np>=HJ.pairsOf(vol,day)){nd=day+1;np=0}
 const D2=nd<=V.n?await HJ.day(vol,nd):null;if(tk!==open.tk)return;
 $('hIdle').hidden=!D2;if(D2&&D2.pairs[np]){const Q=D2.pairs[np];for(const c of Q.chars){HJ.snd.prefetch(HJ.snd.kAu(c));if(HJ.on(c))HJ.snd.prefetch(HJ.snd.jAu(c))}$('hIdleT').textContent=`${nd===day?'':nd+'단계 '}${HJ.pairName(vol,np)} ${Q.chars.length}자 · 그다음`;
  $('hIdleR').textContent=Q.gus.length?Q.gus.map(g=>g.han).join(' '):Q.chars.map(c=>c.k).join('').replace(/^(.{4})/,'$1 ')}
 for(const c of P.chars){HJ.snd.prefetch(HJ.snd.kAu(c));if(HJ.on(c))HJ.snd.prefetch(HJ.snd.jAu(c))}}
/* 권 바꾸기 시트(첫 실행 「다른 권부터」 · 홈 권 표) — 고른 권의 마지막 자리(lastBy)에서 이어 감 */
HJ.volOpts=cur=>{const o=(v,t,s)=>HJ.VOL[v]?`<button class="opt big" data-v="${v}"><div><b>${t}${cur===v?' ✓':''}</b><small>${s}</small></div><span class="go">›</span></button>`:'';
 return o(3,'JLPT N5 · N4 순서','일본어 시험 준비 · 쉬운 글자부터 · 245자')+o(1,'1권 · 천자문','옛 글 네 자씩 · 1000자 · 63단계')+o(2,'2권 · 교육·상용 한자',`일본 생활에서 많이 쓰는 글자 · ${HJ.VOL[2].total}자 · ${HJ.VOL[2].n}단계`)};
function volSheet(cur){HJ.sheet(`<div class="grab"></div><h2>어느 길로 할까요?</h2><div class="sub">익힌 글자는 어느 길에서나 이어져요</div>`+HJ.volOpts(cur),
  e=>{const b=e.target.closest('[data-v]');if(!b)return;HJ.sheet(null);const v=+b.dataset.v;if(v===cur)return;const l=L().lastOf(v);L().setLast(v,l?l.day:1,l?l.pair:0);open()})}
/* 첫 실행: 띠 없음 · 天地玄黃 · 「▶ 들어 보기」 = 간지 없이 바로 만나기 */
async function first(){
 HJ.show('first');window.HL&&(HL.at='first');
 const D=await HJ.day(1,1),cs=D?D.pairs[0].chars.slice(0,4):[];
 $('fRow').innerHTML=cs.map(c=>`<button data-id="${c.id}">${esc(c.k)}</button>`).join('');
 $('fRow').onclick=e=>{const b=e.target.closest('button');if(!b)return;HJ.snd.ctx();vis(b);HJ.snd.kj(D.CH[b.dataset.id])};
 if(D){HJ.snd.prefetch(HJ.snd.gAu(D.pairs[0].gus[0]));for(const c of D.pairs[0].chars){HJ.snd.prefetch(HJ.snd.kAu(c));HJ.snd.prefetch(HJ.snd.jAu(c))}}
 $('fGo').onclick=()=>{HJ.snd.ctx();L().setLast(1,1,0);HJ.play.run({vol:1,day:1,pair:0,steps:HJ.order(),from:'home',gateFirst:false,first:true})};
 $('fOther').onclick=()=>{HJ.snd.ctx();if(!HJ.VOL[3])return volSheet(1);L().setLast(3,1,0);HJ.play.run({vol:3,day:1,pair:0,steps:HJ.order(),from:'home',gateFirst:false,first:true})};
 $('fTwo').onclick=()=>volSheet(1)}
/* 권 끝 */
function volEnd(vol){
 HJ.show('volEnd');const V=HJ.VOL[vol],c=L().counts(vol);window.HL&&(HL.at='volEnd');
 $('veSeal').innerHTML=vol===1?'千字<br>文':vol===3?'N5<br>N4':'常用';$('veH').innerHTML=`${esc(V.name)} ${V.total}자를<br>다 만났어요`;
 $('veCells').innerHTML=HJ.cellsH(vol);$('veP').innerHTML=`은 ${c.s} · 금 ${c.g}`+(vol!==2?'<br>다음은 일본 생활 글자예요':'');
 const b=$('veGo');
 if(vol!==2){b.innerHTML='2권 시작<small>교육·상용 1단계 · 약 5분</small>';b.onclick=()=>{L().setLast(2,1,0);HJ.snd.ctx();HJ.play.run({vol:2,day:1,pair:0,steps:HJ.order(),from:'home',gateFirst:true})}}
 else{b.innerHTML='홈으로';b.onclick=()=>open()}
 $('veBook').innerHTML=`<u>${V.tag} 수첩 보기</u> ›`;$('veBook').onclick=()=>HJ.rec.open(vol)}
/* 아래에서 올라오는 판(공용) */
HJ.sheet=(html,onclick)=>{const o=$('sheetOv');if(html==null){o.hidden=true;$('sheet').onclick=null;return}
 $('sheet').innerHTML=html;$('sheet').onclick=onclick||null;o.hidden=false;$('sheetBg').onclick=()=>HJ.sheet(null);$('sheet').scrollTop=0};
addEventListener('load',()=>{const au=$('hAuto');if(au&&HJ.cur==='home')au.hidden=!(HJ.auto&&HJ.auto.open)});   /* auto.js 가 HJ.boot 뒤에 읽혀도 단추가 보이게 */
HJ.home={open,first,volEnd,btnLabel,act};
})();
