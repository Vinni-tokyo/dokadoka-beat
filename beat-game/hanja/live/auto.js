/* 한자 라이브 · 자동 듣기(손 안 대고 글자를 차례로 들음) — 12-22 천자문 세션 개발 D
   부르기: HJ.auto.open(vol, day)  (vol 1|2 · day 단계 · day 를 빼면 그 권의 마지막 자리부터)
   흐름(글자마다): 글자 뜸 → 한국 훈음 소리 → 0.3초 → 일본 소리(켰을 때) → 0.7초 → 다음 글자.
     1권은 구(4자) 끝에 구 뜻 한 줄을 1.8초 보여 줌(소리 없음). 단계 끝 → 다음 단계 · 권 끝에서 멈춤.
     소리 파일이 없거나 실패하면 글만 보여 주고(최소 1.6초) 다음으로.
   조작: 가운데 큰 단추 = 멈춤/다시 · ‹ › = 앞/뒤 글자 · ✕ 닫기 · 「일본 소리」 켬/끔. 키: Space · ← → · Esc
   기억: localStorage dkhj.auto = {ja, p:{1:{from,day,i},2:{…}}} — 같은 단계에서 다시 열면 그 자리부터.
     장부(dkbeat.seal)는 읽지도 쓰지도 않음 · 도장·익힘·「들은 소리」 셈 없음.
   화면 꺼짐 막기(wakeLock) · 잠금 화면 멈춤/다음(Media Session) — 안 되면 조용히 넘어감.
   시험: ?shot=auto → 1권 3단계 첫 글자 화면(소리·저장 없음) · HL.auto = 지금 상태. */
(function(){
'use strict';
const HJ=window.HJ;if(!HJ)return;
const esc=HJ.esc,KEY='dkhj.auto';
(()=>{const l=document.createElement('link');l.rel='stylesheet';l.href='hanja/live/auto.css?v=1';document.head.appendChild(l)})();
const IC={play:'<svg viewBox="0 0 24 24"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/></svg>',
 pause:'<svg viewBox="0 0 24 24"><rect x="6" y="4.5" width="4.2" height="15" rx="1.2" fill="currentColor"/><rect x="13.8" y="4.5" width="4.2" height="15" rx="1.2" fill="currentColor"/></svg>',
 prev:'<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 next:'<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'};
const V0=()=>HJ.VOL[A.vol].tag+(A.vol===3?' '+HJ.VOL[3].name:'');
const rd=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return {}}};
const wr=v=>{if(HJ.SHOT)return;try{localStorage.setItem(KEY,JSON.stringify(v))}catch(e){}};
const S=HJ.snd;
let A=null,TOK=0;   /* 열려 있을 때 상태: {vol,from,day,i,list,gus,playing,tok,ja,el,done} */

/* 단계 자료 → 글자 차례 + 구 끝 표시 */
async function load(vol,day){const D=await HJ.day(vol,day);if(!D)return null;
 const list=D.pairs.flatMap(p=>p.chars),gEnd={};
 for(const p of D.pairs)for(const g of p.gus||[])if(g.cs&&g.cs.length)gEnd[g.cs[g.cs.length-1].id]=g;
 return {list,gEnd}}
async function goDay(day,i){const V=HJ.VOL[A.vol];
 for(;day>=1&&day<=V.n;day+=(i<0?-1:1)){const d=await load(A.vol,day);if(d&&d.list.length){A.day=day;A.list=d.list;A.gEnd=d.gEnd;A.i=i<0?d.list.length-1:Math.min(i,d.list.length-1);return true}}
 return false}
const save=()=>{if(!A)return;const s=rd();s.ja=A.ja;s.p=s.p||{};s.p[A.vol]={from:A.from,day:A.day,i:A.i};wr(s)};

/* 그리기 */
function draw(){const el=A.el,c=A.list[A.i],on=HJ.on(c);
 el.querySelector('.aK').textContent=c.k;
 el.querySelector('.aLine').innerHTML=`<span class="h">${esc(HJ.he(c))}</span>${on?`<span class="d">·</span><span class="j" lang="ja">${esc(on)}<small>${esc(HJ.KR(on))}</small></span>`:''}`;
 el.querySelector('.aMeta').textContent=A.done?`${V0()} 끝`:`${V0()} ${A.day}단계 · ${A.i+1}/${A.list.length}`;
 el.querySelector('.aGu').className='aGu';
 ctl();media(c);window.HL&&(window.HL.auto={vol:A.vol,day:A.day,i:A.i,k:c.k,playing:A.playing,ja:A.ja,n:A.n})}
function ctl(){const b=A.el.querySelector('.aPlay');b.innerHTML=A.playing?IC.pause:IC.play;b.setAttribute('aria-label',A.playing?'멈춤':'다시');
 const j=A.el.querySelector('.aJa');j.classList.toggle('on',A.ja);j.setAttribute('aria-pressed',String(A.ja));
 if('mediaSession' in navigator)try{navigator.mediaSession.playbackState=A.playing?'playing':'paused'}catch(e){}}
const hl=(sel,o)=>{const x=A&&A.el.querySelector('.aLine '+sel);if(x)x.classList.toggle('play',o)};

/* 흐름 — tok 이 바뀌면(멈춤 · 넘김 · 닫기) 그 흐름은 조용히 끝남 */
async function run(){const my=A.tok=++TOK,ok=()=>A&&A.tok===my&&A.playing,cancel=()=>!ok();
 S.ctx();wake(true);
 while(ok()){const c=A.list[A.i];draw();save();A.n++;
  const nx=A.list[A.i+1];if(nx){S.prefetch(S.kAu(nx));if(A.ja&&HJ.on(nx))S.prefetch(S.jAu(nx))}
  const t0=performance.now();
  hl('.h',1);const r=await S.play(S.kAu(c),{cancel});hl('.h',0);if(!ok())return;
  if(A.ja&&HJ.on(c)){const x=S.ac,when=r.played&&x?r.t0+r.dur+.3:0;
   hl('.j',1);await S.play(S.jAu(c),{cancel,when});hl('.j',0);if(!ok())return}
  await HJ.sleep(Math.max(700,1600-(performance.now()-t0)));if(!ok())return;
  const g=A.vol===1&&A.gEnd[c.id];
  if(g){const e=A.el.querySelector('.aGu');e.innerHTML=`<b>${esc(g.han)}</b>${esc(g.ko||'')}`;e.className='aGu on';await HJ.sleep(1800);if(!ok())return}
  if(!await step(1))return}}
/* 한 글자 앞/뒤(단계 넘김 포함) → 권 끝이면 멈춤 */
async function step(d){const i=A.i+d;A.done=false;
 if(i>=0&&i<A.list.length){A.i=i;return true}
 const tok=A.tok,moved=await goDay(A.day+d,d<0?-1:0);if(!A||A.tok!==tok)return false;
 if(!moved){if(d>0){A.done=true;A.playing=false;wake(false);draw();save()}return false}
 return true}
function play(on){if(!A)return;S.ctx();
 if(on&&A.done){A.done=false;goDay(1,0).then(()=>{if(A){A.playing=true;run()}});return}
 A.playing=on;A.tok=++TOK;S.stop();
 if(on)run();else{wake(false);draw();save()}}
async function jump(d){if(!A)return;S.ctx();A.tok=++TOK;S.stop();const t=A.tok;await step(d);if(!A||A.tok!==t)return;
 if(A.playing)run();else{draw();save()}}

/* 화면 꺼짐 막기 · 잠금 화면 */
let WL=null;
function wake(on){if(!A)on=false;A&&(A.wantWake=on);
 if(on&&!WL&&navigator.wakeLock&&document.visibilityState==='visible')navigator.wakeLock.request('screen').then(w=>{if(!A||!A.wantWake){w.release().catch(()=>{});return}WL=w;w.addEventListener('release',()=>{WL=null})}).catch(()=>{});
 if(!on&&WL){WL.release().catch(()=>{});WL=null}}
document.addEventListener('visibilitychange',()=>{if(A&&A.wantWake&&document.visibilityState==='visible')wake(true)});
function media(c){if(!('mediaSession' in navigator)||HJ.SHOT)return;try{
 navigator.mediaSession.metadata=new MediaMetadata({title:`${c.k} ${HJ.he(c)}`,artist:`${V0()} ${A.day}단계`,album:'도카도카 비트 · 한자'})}catch(e){}}
function mediaOn(on){if(!('mediaSession' in navigator))return;const m=navigator.mediaSession;
 const H={play:()=>play(true),pause:()=>play(false),nexttrack:()=>jump(1),previoustrack:()=>jump(-1)};
 for(const k in H)try{m.setActionHandler(k,on?H[k]:null)}catch(e){}
 if(!on)try{m.metadata=null;m.playbackState='none'}catch(e){}}

/* 키(열려 있을 때만 · 밑 화면 키는 막음) */
window.addEventListener('keydown',e=>{if(!A)return;e.stopPropagation();if(e.repeat)return;
 if(e.key===' '||e.code==='Space'||e.key==='Enter'){e.preventDefault();play(!A.playing)}
 else if(e.key==='ArrowRight'){e.preventDefault();jump(1)}else if(e.key==='ArrowLeft'){e.preventDefault();jump(-1)}
 else if(e.key==='Escape'){e.preventDefault();close()}},true);

function close(){if(!A)return;save();A.tok=++TOK;A.playing=false;S.stop();wake(false);mediaOn(false);A.el.remove();A=null;if(window.HL)window.HL.auto=null}

async function open(vol,day){vol=HJ.VOL[vol]?vol:1;if(A)close();S.ctx();
 const s=rd(),p=s.p&&s.p[vol];
 const el=document.createElement('div');el.id='auto';el.setAttribute('role','dialog');el.setAttribute('aria-label','자동 듣기');
 el.innerHTML=`<div class="aTop"><button class="aX" aria-label="닫기">✕</button><button class="aJa"><i></i>일본 소리</button></div>
  <div class="aMid"><div class="aK hjB"></div><div class="aLine"></div><div class="aMeta"></div></div>
  <div class="aGu"></div>
  <div class="aCtl"><button class="aPrev" aria-label="앞 글자">${IC.prev}</button><button class="aPlay"></button><button class="aNext" aria-label="뒤 글자">${IC.next}</button></div>`;
 document.body.appendChild(el);
 const me=A={vol,from:day||(p&&p.from)||1,day:1,i:0,list:[],gEnd:{},playing:!HJ.SHOT,tok:0,ja:s.ja!==false,el,done:false,n:0};
 const resume=p&&(!day||p.from===day);
 if(!await goDay(resume?p.day:A.from,resume?p.i:0)&&A===me&&!await goDay(1,0)){if(A===me)close();return}
 if(A!==me)return;
 el.querySelector('.aX').onclick=close;
 el.querySelector('.aJa').onclick=()=>{A.ja=!A.ja;ctl();save()};
 el.querySelector('.aPlay').onclick=()=>play(!A.playing);
 el.querySelector('.aPrev').onclick=()=>jump(-1);
 el.querySelector('.aNext').onclick=()=>jump(1);
 mediaOn(true);
 if(A.playing)run();else draw()}

HJ.auto={open,close,get state(){return A&&{vol:A.vol,day:A.day,i:A.i,playing:A.playing,ja:A.ja,n:A.n,done:A.done}}};

/* 시험 고리 ?shot=auto — shot.js 를 안 고치고 'auto' 만 가로챔(boot 전에 읽히면 감싸기 · 뒤에 읽히면 바로 엶) */
if(HJ.SHOT==='auto'){const sh=HJ.shot;HJ.shot=s=>s==='auto'?open(1,3):sh&&sh(s);
 if(HJ.L&&HJ.L.S)open(1,3)}
})();
