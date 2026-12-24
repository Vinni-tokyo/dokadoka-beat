/* 한자 라이브 · 내 기록 · 설정(§7) — 12-22 천자문 세션
   숫자 셋(오늘 들은 두 소리 · 이번 주 한 날 · 익힌 글자 = 은 이상) · 권 수첩(1권 1000칸 · 2권 1478칸 · 칸 누름 = 두 소리 + 도장 넷) · 설정 셋 */
(function(){
'use strict';
const HJ=window.HJ,$=HJ.$,esc=HJ.esc,L=()=>HJ.L;
let vol=0;
const rd=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
function calDone(){const cur=rd('dkbeat.feel.cur'),p=typeof cur==='string'?cur:cur&&cur.p||'bt',v=rd('dkbeat.feel.'+p);return !!(v&&v.Asrc==='cal')}
function open(v){
 HJ.show('rec');vol=v||vol||(L().last()||{}).vol||1;const V=HJ.VOL[vol],c=L().counts(vol);
 $('rcH').textContent=L().heardToday();$('rcW').textContent=L().weekDays();$('rcL').textContent=L().learned(vol);
 $('rcVol').innerHTML=HJ.vols().map(k=>`<button data-v="${k}" class="${k===vol?'on':''}">${HJ.VOL[k].name}</button>`).join('');
 $('rcVol').onclick=e=>{const b=e.target.closest('[data-v]');if(b)open(+b.dataset.v)};
 $('rcBk').textContent=`${V.tag} ${V.name} 수첩`;$('rcBkN').textContent=`은 ${c.s} · 금 ${c.g} · 하는 중 ${c.p}`;{const pre=vol===3?'p':HJ.VOL[vol].pre;let m=0;for(const id in L().S.c)if((vol===3?HJ.PATH.set.has(id):id[0]===pre)&&L().S.c[id].met)m++;const rp=L().rvPassed(pre);$('rcMet').textContent=`만난 글자 ${m}`+(rp?` · 복습 통과 ${rp}`:'')}   /* 12-22 리드: 옛 사용자용 한 줄(익힌 글자 = 은 기준 그대로) */
 $('rcCells').innerHTML=HJ.cellsH(vol);
 $('rcCells').onclick=async e=>{const i=e.target.closest('i[data-id]');if(!i)return;const id=i.dataset.id,n=vol===3?HJ.PATH.ids.indexOf(id)+1:parseInt(id.slice(1),10),d=Math.ceil(n/16);HJ.snd.ctx();
  const D=await HJ.day(vol,d),ch=D&&D.CH[id];if(!ch)return;HJ.snd.kj(ch);const r=L().S.c[id]||{};
  HJ.sheet(`<div class="grab"></div><div class="cSh"><div class="ch"><span class="hjB">${esc(ch.k)}</span><div class="two">${HJ.two(ch)}</div><button class="x2" data-x aria-label="닫기">✕</button></div>
   <div class="sl4">${[['소리',r.snd],['뜻',r.mean],['읽기',r.hun&&r.on],['쓰기',r.write]].map(([n,o])=>`<span class="${o?'on':''}"><i></i>${n}</span>`).join('')}</div></div>`,ev=>{if(ev.target.closest('[data-x]'))HJ.sheet(null)})};
 const S=L().set;
 $('setHow').querySelector('i').textContent=(S.how?'켬':'끔')+' ›';$('setHow').onclick=()=>{L().setOpt('how',S.how?0:1);open(vol)};
 $('setWrite').hidden=!HJ.games.write;$('setWrite').querySelector('i').textContent=(S.write?'켬':'끔')+' ›';$('setWrite').onclick=()=>{L().setOpt('write',S.write?0:1);open(vol)};
 $('setCal').querySelector('i').textContent=(calDone()?'맞춤 끝':'아직 안 맞춤')+' ›';$('setCal').onclick=()=>HJ.pick.ext('stage.html?cal=1');
 HJ.tabs($('rcTabs'),'rec');window.HL&&(HL.at='rec')}
HJ.rec={open};
})();
