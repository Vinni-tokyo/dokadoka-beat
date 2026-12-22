/* 한자 라이브 · 장면 고정(?shot=이름 · 시험 사진용) — 메모리 장부 · 소리·저장 없음 · 12-22 천자문 세션
   first · firstSheet · home · home2 · gate · meetGu · meet · snd · mean · read · result · pick · pickLock · pickOpen · rec · volEnd
   12-22 검수 1차: rvHome(복습 단추) · rvGate · rvResult · doneHome(오늘 끝) · doneResult · gateOn(읽기 ② 간지) · pick2(2권 단계 지도) */
(function(){
'use strict';
const HJ=window.HJ;
function seed(){const L=HJ.L,S=L.S,y=new Date(Date.now()-864e5).toLocaleDateString('sv'),t=L.today();
 for(const d of [1,2])for(const id of HJ.idsOf(1,d))S.c[id]={met:y,snd:y,mean:y,hun:y,on:y};
 for(const id of HJ.idsOf(1,1).slice(0,3))S.c[id].write=y;
 HJ.idsOf(1,3,0).forEach((id,i)=>{S.c[id]={met:t,snd:i!==7?t:undefined}});
 for(const d of [1,2])for(const p of [0,1])S.hj.p[L.pk(1,d,p)]={meet:y,snd:y,mean:y,read:y};
 S.hj.p[L.pk(1,3,0)]={meet:t,snd:t};S.hj.last={vol:1,day:3,pair:0};S.hj.since=y;S.hj.days[t]={h:46};S.hj.days[y]={h:120}}
HJ.shot=async s=>{
 document.documentElement.style.setProperty('--shot','1');
 if(s==='first'||s==='firstSheet'){await HJ.home.first();if(s==='firstSheet')document.getElementById('fOther').click();return}
 seed();
 if(s==='home')return HJ.home.open();
 if(s==='home2'){HJ.L.setLast(2,1,0);return HJ.home.open()}
 if(s==='gate')return HJ.play.run({vol:1,day:3,pair:0,steps:['mean','read'],from:'home',gateFirst:true});
 if(/^w(1|2|3|done)$/.test(s))return HJ.play.run({vol:1,day:3,pair:0,steps:['write'],from:'pick',gateFirst:false});
 if(['meetGu','meet','snd','mean','read'].includes(s))return HJ.play.run({vol:1,day:3,pair:0,steps:[s==='meetGu'?'meet':s],from:'home',gateFirst:false});
 if(s==='result'){const D=await HJ.day(1,3),P=D.pairs[0],t=HJ.L.today();
  P.chars.forEach((c,i)=>{const r=HJ.L.ch(c.id);if(i!==4&&i!==7){r.mean=t;r.hun=t;r.on=t}else if(i===4){r.mean=t}});
  const nw={};P.chars.forEach((c,i)=>{if(i!==7)nw[c.id]={mean:1,hun:1,on:1}});
  return HJ.play._result({o:{steps:HJ.order(),from:'home'},vol:1,day:3,pair:0,D,P,chars:P.chars,t0:Date.now()-5*60000,nw,nSeal:21,q:{n:32,firstOk:29,ok:31,all1:false,score:8420}})}
 const y=new Date(Date.now()-864e5).toLocaleDateString('sv'),t=HJ.L.today(),rv=()=>{for(const id of HJ.idsOf(1,2))HJ.L.S.hj.rv[id]={s:0,d:y}};
 if(s==='rvHome'){rv();return HJ.home.open()}
 if(s==='rvGate'){rv();return HJ.play.review()}
 if(s==='rvResult'){const D=await HJ.day(1,2),cs=D.pairs[0].chars;return HJ.play._result({o:{steps:['snd','read'],from:'home',review:true},vol:1,day:2,pair:0,D,P:D.pairs[0],chars:cs,t0:Date.now()-80000,nw:{},nSeal:0,q:{n:16,firstOk:13,ok:15,all1:false,score:0},rvPass:cs.map((c,i)=>i!==2&&i!==5)})}
 if(s==='doneHome'||s==='doneResult'){for(const p of [0,1])HJ.L.S.hj.p[HJ.L.pk(1,3,p)]={meet:t,snd:t,mean:t,read:t};for(const id of HJ.idsOf(1,3)){HJ.L.S.c[id]={met:t,snd:t,mean:t,hun:t,on:t};HJ.L.S.hj.rv[id]={s:0,d:new Date(Date.now()+864e5).toLocaleDateString('sv')}}HJ.L.S.hj.last={vol:1,day:3,pair:1};
  if(s==='doneHome')return HJ.home.open();const D=await HJ.day(1,3),P=D.pairs[1];return HJ.play._result({o:{steps:HJ.order(),from:'home'},vol:1,day:3,pair:1,D,P,chars:P.chars,t0:Date.now()-5*60000,nw:{},nSeal:24,q:{n:32,firstOk:30,ok:32,all1:false,score:9100}})}
 if(s==='gateOn'){const D=await HJ.day(1,3);const g=HJ.play._gate;HJ.play.run({vol:1,day:3,pair:0,steps:['read'],from:'home',gateFirst:true});return}
 if(s==='pick')return HJ.pick.open(1);
 if(s==='pick2'){for(let d=1;d<=29;d++)for(const id of HJ.idsOf(2,d))HJ.L.S.c[id]={met:y,snd:y,mean:y,hun:y,on:y};for(const id of HJ.idsOf(2,30,0))HJ.L.S.c[id]={met:t};HJ.L.setLast(2,30,0);return HJ.pick.open(2)}   /* 2권 단계 지도(지금 30단계) */
 if(s==='pickLock'){HJ.pick.open(1);return HJ.pick.sheet(1,4,0)}
 if(s==='pickOpen'){HJ.pick.open(1);return HJ.pick.sheet(1,3,0)}
 if(s==='rec')return HJ.rec.open(1);
 if(s==='volEnd'){for(let d=1;d<=63;d++)for(const id of HJ.idsOf(1,d)){const y=HJ.L.today();HJ.L.S.c[id]=Object.assign(HJ.L.S.c[id]||{},{met:y,snd:y,mean:y,hun:y,on:y},d%7===0?{write:y}:{})}return HJ.home.volEnd(1)}
 HJ.home.open()};
})();
