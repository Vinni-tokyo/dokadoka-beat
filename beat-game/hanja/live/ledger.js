/* 한자 라이브 · 도장 장부 하나(SPEC §5 · R1) — 12-22 천자문 세션
   열쇠 dkbeat.seal 하나. 글자 칸 c[id] = {met,snd,mean,hun,on,write}(값 = 날짜) — spell.html 의 v1 칸 그대로.
   v 는 1 로 둔다: 옛 spell.html 이 「v!==1 이면 새 장부」로 덮어써 기록이 사라지지 않게(v2 표시는 hj 칸 하나).
   v2 덧칸 hj = {last:{vol,day,pair}, p:{'권-단계-쌍':{meet,snd,mean,read,write}}, days:{날짜:{h}}, since, owe:[글자], set:{how,write}, end:{권:날짜}, mig, rv:{글자id:{s,d,ok}}}
   복습 고리(12-22 검수 🔴1): 은이 된 날 rv = {s:0, d:내일} · 복습 통과 → s+1 · 다음 날짜 = 1·3·7·14·30일 뒤(s 차례) · 못 넘음 → s0 · 내일. ok = 통과한 날(수첩 「복습 통과 n」).
   옛 장부 dkbeat.cjm(천자문 카드 판)은 읽기만 — 열 때마다 합침(같은 값이면 그대로) · 지우지 않음.
   합침 규칙: cjm c[id].s≥1(카드 판 문제를 다 맞힘) → met + snd · cjm days[d].am/pm → 그 쌍 만나기·소리 끝.
   저장이 막혀도(사생활 창 등) 판은 돈다. ?shot= 장면은 메모리만. */
(function(){
'use strict';
const HJ=window.HJ=window.HJ||{};
const KEY='dkbeat.seal',OLD='dkbeat.cjm';
const today=()=>new Date().toLocaleDateString('sv');
const MEM={};let memOnly=false;
const rd=k=>{try{const v=memOnly?MEM[k]:localStorage.getItem(k);return v==null?null:JSON.parse(v)}catch(e){return null}};
const wr=(k,v)=>{try{const s=JSON.stringify(v);if(memOnly)MEM[k]=s;else localStorage.setItem(k,s)}catch(e){if(!wr.t&&HJ.toast){wr.t=1;HJ.toast('이 브라우저에 기록을 저장하지 못했어요')}}};
let S=null;
function blank(){return {v:1,c:{},hj:{last:null,p:{},days:{},since:null,owe:[],set:{how:1,write:0},end:{},mig:null,rv:{}}}}
function fix(s){
 if(!s||s.v!==1||typeof s.c!=='object'||!s.c)s=Object.assign(blank(),s&&s.v===1&&s.c?{c:s.c}:{});
 const h=s.hj=Object.assign(blank().hj,s.hj||{});
 h.set=Object.assign({how:1,write:0},h.set||{});for(const k of ['p','days','end','rv'])if(!h[k]||typeof h[k]!=='object')h[k]={};
 if(!Array.isArray(h.owe))h.owe=[];return s}
/* 옛 두 장부 합치기(열 때마다 · 같은 값이면 안 바뀜) */
function merge(){
 const o=rd(OLD),c=S.c,h=S.hj;let first=null;const early=d=>{if(d&&(!first||d<first))first=d};
 for(const id in c){const r=c[id];for(const k in r)early(r[k])}
 if(o&&o.v===1&&o.c){
  for(const id in o.c){const r=o.c[id];if(!(r&&r.s>=1))continue;const d=r.at||o.start||today(),x=c[id]||(c[id]={});
   if(!x.met)x.met=d;if(!x.snd)x.snd=d;early(d)}
  for(const d in (o.days||{})){const r=o.days[d]||{};const n=+d;if(!(n>=1&&n<=63))continue;
   [['am',0],['pm',1]].forEach(([k,pi])=>{if(!r[k])return;const p=h.p[`1-${n}-${pi}`]||(h.p[`1-${n}-${pi}`]={});if(!p.meet)p.meet=r[k];if(!p.snd)p.snd=r[k];early(r[k])});
   if(!h.last||h.last.vol===1&&n>h.last.day&&!h.mig)h.last={vol:1,day:n,pair:r.pm?1:0}}
  if(o.start)early(o.start)}
 if(first&&(!h.since||first<h.since))h.since=first;
 if(!h.mig&&o)h.mig=today();
 for(const id in c)if(L.isSilver(c[id])&&!h.rv[id])h.rv[id]={s:0,d:addD(1)};L.enroll()}   /* 은인데 복습 칸이 없는 글자(옛 기록 · 합친 기록) → 내일 */
const addD=n=>{const t=new Date();t.setDate(t.getDate()+n);return t.toLocaleDateString('sv')};
const INT=[1,3,7,14,30];
const L=HJ.L={
 KEY,today,
 open(opt){memOnly=!!(opt&&opt.mem);if(opt&&opt.reset){try{localStorage.removeItem('dkhj.path');localStorage.removeItem('dkhj.rvn');localStorage.removeItem(KEY);localStorage.removeItem(OLD)}catch(e){}}
  S=fix(rd(KEY));merge();L.save();return S},
 get S(){return S},
 save(){wr(KEY,S)},
 ch(id){return S.c[id]||(S.c[id]={})},
 seal(id,k){const r=L.ch(id);if(r[k])return false;r[k]=today();if(L.isSilver(r)&&!S.hj.rv[id])S.hj.rv[id]={s:0,d:addD(INT[0])};L.touch();L.save();return true},
 /* 복습: 오늘까지 날짜가 온 글자(오래된 날짜 먼저 · 최대 n) · 통과/못 넘음 기록 */
 due(n,at){const t=at||today(),a=[];for(const id in S.hj.rv){const x=S.hj.rv[id];if(x&&x.d<=t)a.push([x.d,id])}a.sort((p,q)=>p[0]<q[0]?-1:p[0]>q[0]?1:p[1]<q[1]?-1:1);return a.slice(0,n||8).map(x=>x[1])},
 /* 12-24 검수 🔴1: 읽기까지 끝낸 쌍의 글자는 도장이 모자라도(틀린 글자) 다음 날 복습에 넣음 */
 enroll(){for(const k in S.hj.p){if(!S.hj.p[k].read)continue;const [v,d,p]=k.split('-').map(Number);if(!HJ.VOL||!HJ.VOL[v])continue;for(const id of HJ.idsOf(v,d,p))if(S.c[id]&&!S.hj.rv[id])S.hj.rv[id]={s:0,d:addD(1)}}},
 /* 오늘 복습한 글자 수 · 16자를 넘으면 새 글자 먼저(장부 꼴은 라이브 무대 기록 받기가 그대로 견줘서 칸을 안 늘리고 따로 둠) */
 rvToday(){const x=rd('dkhj.rvn');return x&&x.d===today()?x.n|0:0},
 dueTomorrow(){return L.due(99,addD(1)).length},
 review(id,pass){const x=S.hj.rv[id]||(S.hj.rv[id]={s:0,d:today()});if(pass){x.s=(x.s|0)+1;x.d=addD(INT[Math.min(x.s,INT.length-1)]);x.ok=today()}else{x.s=0;x.d=addD(1)}wr('dkhj.rvn',{d:today(),n:L.rvToday()+1});L.touch();L.save();return x},
 rvPassed(pre){let n=0;for(const id in S.hj.rv)if((!pre||(pre==='p'?HJ.PATH.set.has(id):id[0]===pre))&&S.hj.rv[id].s>0)n++;return n},
 /* 오늘 다 끝낸 새 쌍 수(만나기~읽기가 다 있고 마지막이 오늘) — 2개 = 오늘 끝 */
 pairsToday(){const t=today();let n=0;for(const k in S.hj.p){const p=S.hj.p[k],ds=['meet','snd','mean','read'].map(x=>p[x]);if(ds.every(Boolean)&&ds.sort().pop()===t)n++}return n},
 touch(){if(!S.hj.since)S.hj.since=today()},
 isSilver(r){return !!(r&&r.snd&&r.mean&&r.hun&&r.on)},
 isGold(r){return L.isSilver(r)&&!!r.write},
 /* 칸 상태: 'g' 금 · 's' 은 · 'p' 하는 중(만남 · 도장 하나라도) · '' 빈칸 */
 state(id){const r=S.c[id];if(!r)return '';return L.isGold(r)?'g':L.isSilver(r)?'s':(r.met||r.snd||r.mean||r.hun||r.on||r.write)?'p':''},
 learned(vol){if(vol===3)return HJ.PATH.ids.filter(id=>L.isSilver(S.c[id])).length;const pre=vol===2?'e':'c';let n=0;for(const id in S.c)if(id[0]===pre&&L.isSilver(S.c[id]))n++;return n},
 counts(vol){const pre=vol===2?'e':'c',o={s:0,g:0,p:0};for(const id in S.c){if(vol===3?!HJ.PATH.set.has(id):id[0]!==pre)continue;const t=L.state(id);if(t==='g'){o.g++;o.s++}else if(t==='s')o.s++;else if(t==='p')o.p++}return o},
 pk:(vol,day,pair)=>`${vol}-${day}-${pair}`,
 pair(vol,day,pair){return S.hj.p[L.pk(vol,day,pair)]||{}},
 stepDone(vol,day,pair,step){const p=S.hj.p[L.pk(vol,day,pair)]||(S.hj.p[L.pk(vol,day,pair)]={});if(!p[step])p[step]=today();L.touch();L.save()},
 /* 12-24 셋째 길(JLPT)의 자리는 따로 dkhj.path 에 둔다 — 라이브 무대 기록 받기(backup.js)가 last.vol 을 1|2 로만 알아서, 여기에 3 을 쓰면 한자 기록이 통째로 빠짐 */
 last(){const p=rd('dkhj.path');return p&&p.on&&HJ.VOL&&HJ.VOL[3]?{vol:3,day:p.day,pair:p.pair}:S.hj.last},
 lastOf(v){return v===3?rd('dkhj.path'):(S.hj.lastBy||{})[v]},
 setLast(vol,day,pair){if(vol===3)return wr('dkhj.path',{on:1,day,pair});const q=rd('dkhj.path');if(q&&q.on)wr('dkhj.path',{on:0,day:q.day,pair:q.pair});S.hj.last={vol,day,pair};(S.hj.lastBy||(S.hj.lastBy={}))[vol]={vol,day,pair};L.save()},   /* lastBy = 권마다 마지막 자리(권 바꾸기 시트가 씀) */
 heard(n){const d=today(),x=S.hj.days[d]||(S.hj.days[d]={h:0});x.h=(x.h|0)+(n||1);L.touch();L.save()},
 heardToday(){const x=S.hj.days[today()];return x?x.h|0:0},
 weekDays(){let n=0;const t=new Date();for(let i=0;i<7;i++){const d=new Date(t);d.setDate(t.getDate()-i);const x=S.hj.days[d.toLocaleDateString('sv')];if(x&&x.h>0)n++}return n},
 /* 첫날 = 기록이 오늘 처음 생겼거나 아직 없음 → 아래 띠 없음(§0) */
 firstDay(){return !S.hj.since||S.hj.since>=today()},
 empty(){return !Object.keys(S.c).length&&!S.hj.since},
 get set(){return S.hj.set},
 setOpt(k,v){S.hj.set[k]=v;L.save()},
 /* 덜 된 글자(결과에서 은이 아닌 글자) — 다음 판 맨 앞에 한 번 */
 owe(cs){const keep=S.hj.owe.filter(x=>!cs.some(c=>c.id===x.id));for(const c of cs)keep.push(L.slim(c));S.hj.owe=keep.slice(-4);L.save()},
 owed(){return S.hj.owe.slice()},
 paid(id){S.hj.owe=S.hj.owe.filter(x=>x.id!==id);L.save()},
 slim(c){return {id:c.id,k:c.k,hun:c.hun,eum:c.eum,hun_std:c.hun_std,radical:c.radical,ja:c.ja?{on:c.ja.on,word:c.ja.word}:null,ko_words:c.ko_words,audio:c.audio,vol:c.vol,day:c.day}},
 volEnd(vol){return S.hj.end[vol]},
 markVolEnd(vol){S.hj.end[vol]=today();L.save()}
};
})();
