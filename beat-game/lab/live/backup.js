/* 도카도카 비트 · 라이브 무대 — backup.js   2026-12-23
   기록 파일로 받기 · 기록 되살리기(내 기록 · 설정, 첫날 화면) + 저장 칸 지켜 달라고 조용히 한 번 요청(LIVE.backup.keep · 첫 판 끝에 core 가 부름)
   파일 = {app, v, made:'날짜', data:{칸 이름: 그 칸 값}} · 이 폰에서 만들고 이 폰에서 읽음(밖으로 보내지 않음)
   안 담는 것: 녹음(IndexedDB) · 말 알아듣기 켬/끔과 모델(.asr) · 시범 기록(.pilot) · 하루짜리 표시(.asrOnce) · 반주 번갈기(.rallyBed)
   파일 값은 믿지 않음: 아래 CELLS 에 있는 칸만 · 칸마다 앱이 읽는 꼴인지 확인 · 화면에는 우리가 센 수만 textContent 로 */
(function(){'use strict';
const L=window.LIVE,$=id=>document.getElementById(id),APP='dokadoka-beat-live',VER=1,MAX=5e6;
if(!L)return;

// ── 꼴 검사 ──────────────────────────────────────────────────────
const isO=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const N=x=>typeof x==='number'&&isFinite(x),T=x=>typeof x==='string',F=x=>typeof x==='boolean'||N(x),NIL=x=>x===null;
const D=x=>T(x)&&/^\d{4}-\d\d-\d\d$/.test(x)&&!isNaN(Date.parse(x+'T00:00:00Z'));
const or=(...f)=>x=>f.some(g=>g(x)),A=f=>x=>Array.isArray(x)&&x.every(f),is=v=>x=>x===v,int=(a,b)=>x=>Number.isInteger(x)&&x>=a&&x<=b;
const M=(f,kf)=>x=>isO(x)&&Object.keys(x).every(k=>(!kf||kf(k))&&f(x[k]));                       // 이름표 → 값
const O=(must,may)=>x=>isO(x)&&Object.keys(must).every(k=>Object.hasOwn(x,k)&&must[k](x[k]))&&Object.keys(may||{}).every(k=>!Object.hasOwn(x,k)||may[k](x[k]));
/* 글자 · 이름표에 HTML 로 읽힐 글자가 없고, 특별한 이름(__proto__ …)도 없고, 너무 깊지 않음 */
const okT=s=>s.length<=300&&!/[<>"'`&\\\u0000-\u001f]/.test(s);
const clean=(x,n)=>T(x)?okT(x):!x||typeof x!=='object'?true:n<12&&Object.keys(x).every(k=>okT(k)&&!/^(__proto__|constructor|prototype)$/.test(k)&&clean(x[k],n+1));
const cnt=O({},{n:N,of:N,date:D}),place=O({vol:int(1,2),day:int(1,93),pair:int(0,1)}),feel=M(or(F,T,NIL));
const mark=O({},Object.assign({listen:O({ok:N,ng:N},{ft:or(F,NIL)}),speak:O({ok:N,ng:N},{ft:or(F,NIL)}),read:O({ok:N,ng:N}),write:O({ok:N,ng:N})},Object.fromEntries(['cq','lc','ca','cf','lt','sc','sa','se'].map(k=>[k,F]))));
const CELLS={
 'dkbeat.lab.live':O({v:is(1),s:M(O({n:D,d:M(mark,D)},{rd:D})),
   days:M(O({},{act:F,chk:F,rq:F,rv:F,enough:F,rest:N,taps:N,reps:N,keys:A(T),miss:A(T),ng:A(T),ckK:A(T),q:M(F),v:M(F),rk:or(T,NIL),first:cnt,left:cnt}),D)},
  {base:or(NIL,cnt),bases:M(O({date:D},{skip:F,n:N,of:N,keys:A(T),again:cnt})),lat:A(N),latA:or(N,NIL),nodes:M(O({d:D},{n:N,of:N,v:F})),fails:M(N),again:A(T),
   book:O({},{open:M(F),end:M(F),read:M(F)}),lvSnap:M(N),lvSeen:N,howN:N,noHelp:F,recTap:F,vol:int(1,9),start:int(1,9),met:M(F),picked:M(F),seen:M(F),storyDue:T,remind:O({},{h:int(0,23),off:F})}),
 'dkbeat.lab.live.wdOnce':M(F),                                                                     // 낱말 판 「처음 한 번」 안내
 'dkbeat.ad.prog':O({v:is(1),c:M(O({},{v1:F,v2:F,s:M(F),t:M(F)})),d:M(O({hear:N,say:N,tap:N}),D)},{how:N}),
 'dkbeat.seal':O({v:is(1),c:M(M(D))},{hj:O({},{last:or(NIL,place),lastBy:M(place),p:M(M(D)),days:M(O({h:N}),D),since:or(NIL,D),mig:or(NIL,D),set:M(F),end:M(D),rv:M(O({s:N,d:D},{ok:D})),
   owe:A(O({id:T,k:T,hun:T,eum:T},{hun_std:T,radical:T,audio:T,vol:N,day:N,ja:or(NIL,O({on:A(T)},{word:or(NIL,O({jp:T},{kana:T,ko:T}))})),ko_words:A(O({w:T},{han:T,gloss:T}))}))})}),
 'dkhj.kana':O({},{h:A(int(0,9)),k:A(int(0,9))}),
 'dkhj.auto':O({},{ja:F,p:M(O({day:int(1,93),i:int(0,99)},{from:int(1,93)}))}),
 'dkbeat.bushu':O({v:is(1),r:M(O({},{s:N,at:D}))},{sets:M(D)}),
 'dkbeat.onrule':O({v:is(1),best:M(N)}),
 'dkbeat.cjm':O({v:is(1),c:M(O({},{s:N,at:D}))},{start:D,days:M(O({},{am:D,pm:D}),k=>int(1,99)(+k))}),    // 옛 천자문 판(한자 장부가 합쳐 읽음)
 'dkbeat.feel.cur':x=>/^(speaker|wired|bt)$/.test(x),'dkbeat.feel.speaker':feel,'dkbeat.feel.wired':feel,'dkbeat.feel.bt':feel,'dkbeat.calAt':N};   // 이어폰 박 맞추기
const FEEL=/^dkbeat\.(feel\.|calAt$)/;

const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},js=s=>{try{return JSON.parse(s)}catch(e){return null}};
const fit=(k,v)=>clean(v,0)&&CELLS[k](v);
let odd=0;const here=()=>{const o={};odd=0;for(const k of Object.keys(CELLS)){const v=js(get(k));if(v===null)continue;if(fit(k,v))o[k]=v;else{odd++;console.warn('[backup]',k)}}return o};   // odd = 이 폰에서 이미 깨져 있는 칸 수

// ── 센 수(확인 창): 배운 날 · 넘긴 말(「할 수 있는 말」과 같은 셈) · 광고 말 · 익힌 한자(은) ──
function tally(o){const a=o['dkbeat.lab.live']||{s:{},days:{}},ad=o['dkbeat.ad.prog']||{c:{},d:{}},z=o['dkbeat.seal']||{c:{}},V=Object.values;
 const days=new Set(Object.keys(a.days).filter(d=>a.days[d].act).concat(Object.keys(ad.d),Object.keys(z.hj&&z.hj.days||{})));
 return {d:days.size,w:V(a.s).filter(r=>V(r.d).some(x=>x.lt||x.sc)).length,ad:V(ad.c).reduce((n,c)=>n+Object.keys(c.s||{}).length,0),h:V(z.c).filter(r=>r.snd&&r.mean&&r.hun&&r.on).length}}
const say=t=>t.d+'일 · 말 '+t.w+'개'+(t.ad?' · 광고 말 '+t.ad+'개':'')+(t.h?' · 한자 '+t.h+'자':'');

// ── 받기 ─────────────────────────────────────────────────────────
async function give(){const data=here(),t=tally(data),note=x=>{$('rGetS').textContent=x};
 if(!data['dkbeat.lab.live']&&odd)return note('기록을 읽지 못했어요');
 if(!t.d&&!t.w)return note('아직 받을 기록이 없어요');
 const made=L.today(),name='도카도카비트-기록-'+made+'.json',f=new File([JSON.stringify({app:APP,v:VER,made,data})],name,{type:'application/json'});
 if(navigator.canShare&&navigator.canShare({files:[f]}))try{await navigator.share({files:[f]});return note('받았어요 · 녹음은 안 들어가요')}
  catch(e){if(e&&e.name==='AbortError')return}                                                       // 사람이 닫음. 그 밖(이 꼴 파일을 못 나누는 폰)은 내려받기로
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);
 note('다운로드 폴더에 있어요 · 폰 바꿀 때 써요')}

// ── 되살리기 ─────────────────────────────────────────────────────
const BAD='기록 파일이 아니에요',KEEP='지금 기록은 그대로예요.';
/* 파일 글 → {made,data} 또는 {err} */
function read(txt){const j=js(txt);
 if(!isO(j)||j.app!==APP||!N(j.v))return {err:BAD};
 if(j.v>VER)return {err:'더 새로운 앱에서 받은 파일이에요',more:'앱을 새로 연 뒤 다시 해 주세요. '};
 if(j.v!==VER||!D(j.made)||!isO(j.data)||!Object.hasOwn(j.data,'dkbeat.lab.live'))return {err:'파일이 망가졌어요'};
 const data={};for(const k of Object.keys(CELLS))if(Object.hasOwn(j.data,k)){const v=j.data[k];if(!fit(k,v))return {err:'파일이 망가졌어요'};data[k]=v}
 return {made:j.made,data}}
/* 쓰기: 하나라도 안 되면 모두 원래 글자로 되돌림. 파일에 없는 칸은 그대로 둠 */
function write(data){const calHere=['speaker','wired','bt'].some(p=>(js(get('dkbeat.feel.'+p))||{}).Asrc==='cal');   // 이 폰에서 맞춘 박은 지킴(폰마다 다른 값)
 const ks=Object.keys(data).filter(k=>!(calHere&&FEEL.test(k))),old=ks.map(k=>[k,get(k)]);
 try{for(const k of ks){const s=JSON.stringify(data[k]);localStorage.setItem(k,s);if(localStorage.getItem(k)!==s)throw 0}return true}
 catch(e){try{for(const k of ks)localStorage.removeItem(k);for(const [k,v] of old)if(v!==null)localStorage.setItem(k,v)}catch(e2){}return false}}

let box=null;const shut=()=>{if(box)box.remove();box=null};
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
function sheet(title,rows,note,yes){shut();box=el('div','bkup');const b=el('div','qBox');b.setAttribute('role','dialog');b.setAttribute('aria-modal','true');b.append(el('b','',title));
 for(const [a,v,c] of rows){const r=el('div','bkRow '+c);r.append(el('small','',a),el('b','',v));b.append(r)}
 if(note)b.append(el('span','',note));
 const q=el('div','qRow'),no=el('button',yes?'btnSub':'btnMain',yes?'그만두기':'닫기');no.type='button';no.onclick=shut;q.append(no);
 if(yes){const y=el('button','btnMain','바꾸기');y.type='button';y.onclick=yes;q.append(y)}
 b.append(q);box.append(b);box.onclick=e=>{if(e.target===box)shut()};$('app').append(box);q.lastChild.focus({preventScroll:true})}
const day=d=>+d.slice(5,7)+'월 '+ +d.slice(8)+'일';
async function take(f){let txt='';try{if(f.size<=MAX)txt=await f.text()}catch(e){}
 const r=read(txt);if(r.err)return sheet(r.err,[],(r.more||'')+KEEP);
 const a=tally(r.data),b=tally(here()),less=a.d<b.d||a.w<b.w||a.ad<b.ad||a.h<b.h;
 sheet('이 기록으로 바꿀까요?',[['이 파일 · '+day(r.made),say(a),'to'],['지금',say(b),'']],less?'지금 기록이 더 많아요. 바꾸면 지금 것은 사라져요.':'',()=>{
  if(write(r.data))return location.reload();
  sheet('저장할 자리가 모자라요',[],KEEP)})}
function pick(){const i=el('input');i.type='file';i.accept='.json,application/json,text/plain,application/octet-stream';i.hidden=true;i.onchange=()=>{const f=i.files[0];i.remove();if(f)take(f)};
 for(const o of document.querySelectorAll('.bkIn'))o.remove();i.className='bkIn';document.body.append(i);i.click()}

$('rGet').onclick=give;$('rPut').onclick=$('hFPut').onclick=pick;

/* 뒤로 가기로 얼어 있던 옛 화면이 되살아나면 옛 기록을 다시 쓰지 않게: 떠날 때와 저장 칸이 다르면 새로 읽음 */
let left='';const now=()=>Object.keys(CELLS).map(get).join('\n');
addEventListener('pagehide',()=>{left=now()});addEventListener('pageshow',e=>{if(e.persisted&&left!==now()){e.stopImmediatePropagation();location.reload()}});   // core 의 pageshow 가 옛 기록을 저장하기 전에

/* 저장 칸을 지워지지 않게 지켜 달라고 한 번만 요청(첫 판 끝) · 거절돼도 아무 일 없음 */
const ASK='dkbeat.lab.live.keep';
function keep(){try{if(!navigator.storage||!navigator.storage.persist||get(ASK))return;localStorage.setItem(ASK,'1');navigator.storage.persist().catch(()=>{})}catch(e){}}
L.backup={keep};
})();
