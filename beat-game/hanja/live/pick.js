/* 한자 라이브 · 골라서 하기(§6 · R5 잠금 · R6 따로 익히기 · 박에 맞춰 치기) — 12-22 천자문 세션
   권 토글 · 풀이 줄 · 따로 익히기(부수 · 음독 규칙) · 마당 바로 가기 칩(붙어 있음) · 단계 지도(칸 격자 · 1권 10단계씩 · 2권 중학/고교/일본 상용) → 시트(쌍 토글 · 처음부터 다 · ~만 · 쓰기 · 박)
   잠금: 그 쌍 글자 중 만난(met) 글자가 하나도 없으면 「처음부터 다」만 열림 — 화면(.off · aria-disabled)과 함수 입구(go) 두 곳에서 막음
   다른 판(bushu.html · onyomi.html · stage.html)은 덮개 안 틀(iframe)로 열고, 그 판이 다른 쪽(홈 · 천자문)으로 가려 하면 덮개를 닫고 여기로 돌아옴 */
(function(){
'use strict';
const HJ=window.HJ,$=HJ.$,esc=HJ.esc,L=()=>HJ.L;
let vol=0,io=null;
const BEAT_ON=false;   /* 12-22 리드: stage.html 이 한자 곡을 바로 열 수 있을 때까지 「박에 맞춰 치기」 숨김 — 열면 true */
const LOCK='<svg viewBox="0 0 16 16"><rect x="3" y="7" width="10" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
const rd=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
const label=(D,p)=>{if(!D)return '';const P=D.pairs[p||0];if(!P)return '';return P.gus.length?P.gus.map(g=>g.han).join(' '):P.chars.map(c=>c.k).join('').replace(/^(.{4})/,'$1 ')};
function open(v){
 HJ.show('pick');vol=v||vol||((L().S.hj.last||{}).vol===2?2:1);
 $('pkVol').innerHTML=[1,2].map(k=>`<button data-v="${k}" class="${k===vol?'on':''}">${k}권 ${HJ.VOL[k].name}<small>${L().learned(k)}/${HJ.VOL[k].total}</small></button>`).join('');
 $('pkVol').onclick=e=>{const b=e.target.closest('[data-v]');if(b){vol=+b.dataset.v;open(vol)}};
 const bu=rd('dkbeat.bushu'),on=rd('dkbeat.onrule');
 $('pkBuN').textContent=`글자 속 조각 · ${bu&&bu.r?Object.values(bu.r).filter(r=>r&&r.s>=1).length:0}/20`;
 $('pkOnN').textContent=`받침 → 일본 소리 · ${on&&on.best?Object.keys(on.best).length:0}/6`;
 {const ka=rd('dkhj.kana')||{};$('pkKa').querySelector('small').textContent=`한자에서 나온 글자 · 히라가나 ${(ka.h||[]).length}/10행 · 가타카나 ${(ka.k||[]).length}/10행`}
 $('pkKa').onclick=()=>HJ.kana&&HJ.kana.open();$('pkBu').onclick=()=>ext('bushu.html');$('pkOn').onclick=()=>ext('onyomi.html');
 const V=HJ.VOL[vol],nx=HJ.next(),now=nx.vol===vol?nx.day:0,secs=HJ.secsOf(vol);
 /* 단계 지도: 마당 머리(이름 · n/글자수 익힘) + 칸 격자(한 줄 5칸 · 단계 번호 · 첫 글자 · 상태 · 지금 차례 테) */
 let h='';
 for(const [si,S] of secs.entries()){let tot=0,ok=0;for(let d=S.a;d<=S.b;d++)for(const id of HJ.idsOf(vol,d)){tot++;if(L().isSilver(L().S.c[id]))ok++}
  h+=`<div class="mapH" data-s="${si}"><b>${esc(S.n)}</b>${V.secs?`<span class="rg">${S.a}~${S.b}단계</span>`:''}<span class="n">${ok}/${tot} 익힘</span></div><div class="map">`;
  for(let d=S.a;d<=S.b;d++){const st=HJ.dayState(vol,d);h+=`<button class="cl ${st.st} ${st.gold?'gold':''} ${d===now?'now':''}" data-d="${d}" aria-label="${d}단계"><small>${d}</small><span class="hjB" data-l="${d}"></span><i></i></button>`}
  h+='</div>'}
 $('pkList').innerHTML=h;
 $('pkChips').innerHTML=secs.map((S,si)=>`<button data-s="${si}" class="${now>=S.a&&now<=S.b?'on':''}">${esc(S.c)}</button>`).join('');
 $('pkChips').onclick=e=>{const b=e.target.closest('[data-s]');if(!b)return;const hd=$('pkList').querySelector(`.mapH[data-s="${b.dataset.s}"]`);if(hd)$('pkB').scrollTo({top:hd.offsetTop-$('pkChips').offsetHeight-4,behavior:'smooth'})};
 $('pkList').onclick=e=>{const b=e.target.closest('[data-d]');if(b)sheet(vol,+b.dataset.d)};
 $('pkAny').onclick=()=>{const all=[];for(let d=1;d<=V.n;d++)all.push(d);const left=all.filter(d=>HJ.dayState(vol,d).st!=='full'),A=left.length?left:all;sheet(vol,A[Math.random()*A.length|0])};
 if(io)io.disconnect();io=new IntersectionObserver(es=>{for(const e of es){if(!e.isIntersecting)continue;const el=e.target;io.unobserve(el);HJ.day(vol,+el.dataset.l).then(D=>{const c=D&&(D.pairs[0]&&D.pairs[0].chars[0]||D.chars[0]);el.textContent=c?c.k:''})}},{root:$('pkB'),rootMargin:'300px'});
 for(const el of document.querySelectorAll('#pkList [data-l]'))io.observe(el);
 /* 열 때 지금 차례 칸이 보이게(가운데쯤) */
 const nc=now&&$('pkList').querySelector(`.cl[data-d="${now}"]`),B=$('pkB');B.scrollTop=0;
 if(nc){const top=nc.offsetTop-B.clientHeight/2+nc.offsetHeight/2;if(top>0&&nc.offsetTop+nc.offsetHeight>B.clientHeight)B.scrollTop=top}
 HJ.tabs($('pkTabs'),'pick');window.HL&&(HL.at='pick')}
const OPTS=[['meet','만나기만','글자 카드 8장'],['snd','소리만','듣고 글자 고르기'],['mean','뜻만','같은 소리 낱말 가려내기'],['read','읽기만','한국 훈음 · 일본 소리'],['write','쓰기 3자','손가락으로 따라 쓰기 · 금 도장']];
async function sheet(v,d,pi){
 const D=await HJ.day(v,d);const np=HJ.pairsOf(v,d);
 if(pi==null){const met=p=>HJ.idsOf(v,d,p).some(id=>(L().S.c[id]||{}).met),ps=[...Array(np).keys()];   /* 만난 쌍 먼저(잠긴 뒤 쌍이 먼저 열리지 않게) */
  pi=ps.find(p=>met(p)&&HJ.left(v,d,p).length)??ps.find(met)??0}
 const ids=HJ.idsOf(v,d,pi),locked=!ids.some(id=>(L().S.c[id]||{}).met);
 const opt=(k,b,s,mins,big)=>`<button class="opt ${big?'big':''} ${locked&&!big?'off':''}" data-k="${k}" ${locked&&!big?'aria-disabled="true"':''}><div><b>${b}</b><small>${s}</small></div><span class="go">${mins}분<i>▶</i></span></button>`;
 const gu=(d-1)*4+pi*2+1;
 let h=`<div class="grab"></div><h2>${d}단계 <span class="hj">${esc(label(D,pi).split(' ')[0])}</span><button class="x2" data-k="x" aria-label="닫기">✕</button></h2><div class="sub">무엇을 할까요? 누르면 바로 시작해요</div>`;
 if(np>1)h+=`<div class="seg2">${[0,1].map(p=>`<button data-p="${p}" class="${p===pi?'on':''}">${HJ.pairName(v,p)} ${HJ.idsOf(v,d,p).length}자</button>`).join('')}</div>`;
 h+=opt('all','처음부터 다',HJ.order().map(k=>HJ.STEPS[k].n).join(' → '),HJ.mins(HJ.order()),true);
 if(locked)h+=`<div class="lockL">${LOCK}먼저 만나기부터 · 한 번 하면 아래도 열려요</div>`;
 for(const [k,b,s] of OPTS)if(HJ.games[k])h+=opt(k,b,s,HJ.mins([k]));
 if(BEAT_ON&&v===1&&gu<=8)h+=opt('beat','박에 맞춰 치기','배드민턴 · 두 소리 따라 치기',1);
 if(HJ.auto&&HJ.auto.open)h+=`<button class="opt" data-k="auto"><div><b>자동 듣기</b><small>손 안 대고 계속 듣기</small></div><span class="go"><i>▶</i></span></button>`;   /* 12-22 리드: 개발 D 의 auto.js(없으면 숨김) · 듣기만이라 잠금 없음 */
 HJ.sheet(h,e=>{const b=e.target.closest('[data-k],[data-p]');if(!b)return;
  if(b.dataset.p!=null)return sheet(v,d,+b.dataset.p);
  const k=b.dataset.k;if(k==='x')return HJ.sheet(null);
  go(v,d,pi,k)});
 window.HL&&(HL.at='sheet',HL.sheet={v,d,pi,locked})}
/* 함수 입구에서도 잠금(강제 click · 자식 누름으로 열리지 않게) */
function go(v,d,pi,k){
 const ids=HJ.idsOf(v,d,pi),locked=!ids.some(id=>(L().S.c[id]||{}).met);
 if(k==='auto'){if(!(HJ.auto&&HJ.auto.open))return false;HJ.sheet(null);HJ.snd.ctx();HJ.auto.open(v,d);return true}
 if(locked&&k!=='all'||k==='beat'&&!BEAT_ON)return false;
 HJ.sheet(null);HJ.snd.ctx();
 if(k==='beat'&&BEAT_ON){ext(`stage.html?set=hanja-cjm&voice=h1&play=face&song=hj-cjm-g${(d-1)*4+pi*2+1}`);return true}
 HJ.play.run({vol:v,day:d,pair:pi,steps:k==='all'?HJ.order():[k],from:'pick',gateFirst:false});return true}
/* 다른 판 덮개 */
function ext(u){const f=$('extF'),base=u.split('?')[0];let n=0;$('ext').hidden=false;window.HL&&(HL.at='ext:'+base);
 f.onload=()=>{n++;let p='';try{p=f.contentWindow.location.pathname}catch(e){}if(n>1&&p&&!p.endsWith('/'+base))close()};f.src=u}
function close(){$('ext').hidden=true;$('extF').onload=null;$('extF').src='about:blank';if(HJ.cur==='pick')open();else HJ.go(HJ.cur==='rec'?'rec':'pick')}
document.addEventListener('DOMContentLoaded',()=>{$('extX').onclick=close});
HJ.pick={open,sheet,go,ext,close};
})();
