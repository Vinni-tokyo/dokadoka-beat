/* 특별 권 · 광고로 배우는 일본어 — 단원 꼴(12-23 · 사용자 확정 흐름)
   한 단원 = 칸 일곱: ① 광고 먼저 보기 → ② 주요 낱말 → ③ 듣고 이해 → ④ 읽기 → ⑤ 쓰기(공책) → ⑥ 말하기 → ⑦ 광고 다시 보기
   · 칸 하나가 끝나면 늘 단원 화면으로 돌아와 「이어서 / 쉬기」 · 다시 열면 그 칸부터 · 칸을 눌러 아무 칸이나 다시 할 수 있음(잠금 없음)
   · 다음 단원을 처음 열 때 지난 단원 핵심 문장을 먼저 짧게 들려줌(되짚기)
   · 영상은 유튜브 공식 삽입 재생기로만 · 재생기 위엔 아무것도 없음 · 우리 소리는 재생기를 없앤 뒤에만
   · 판: ② g_words(o.words · o.noSay) · ⑥① g_rally(옛 문장 열쇠 · 곡이 있는 것만) · ③ ad_listen.js · ④ ad_read.js · ⑤ ad_write.js · ⑥②③ ad_talk.js
   · 🔴 소리를 못 받아 판이 소리 없이 끝나면 ✓ 없음 → 「소리를 못 불러왔어요 · 다시」(칸을 열기 전에 그 칸 소리를 다 받아 보고 · 끝난 뒤 재생 수도 봄)
   · 자료 = ad_units.json(공개 · 만드는 법 scratchpad adunit/make_ad_units.py) · 소리 id: 줄 adu-u3-01 · 덩어리 adu-u3-01_c1 · 낱말 adu-u3_w1
   · 저장 = 이 폰 localStorage 'dkbeat.ad.unit' {v:1, u:{단원:{d:{칸:1 끝 | 2 건너뜀}, tk:{말하기 안 조각}}}, d:{날짜:{hear,say}}, w:{낱말:단원}, pen, how, rc:{단원:날짜}} · 못 써도 판은 돎
     옛 21문장 진도(dkbeat.ad.prog)는 옮기지 않고 그대로 둠(읽지 않음) — 꼴이 달라 새로 시작 */
(function(){'use strict';
const L=window.LIVE,$=id=>document.getElementById(id),esc=L.esc,KEY='dkbeat.ad.unit',here=((document.currentScript&&document.currentScript.src)||'').replace(/[^/]*$/,'');
if(/[?&]reset=1/.test(((performance.getEntriesByType('navigation')[0])||{}).name||''))try{localStorage.removeItem(KEY)}catch(e){}
let U=[];const UP=fetch(here+'ad_units.json?v=6').then(r=>r.json()).then(j=>{U=j.units||[];return U}).catch(()=>{U=[];return U});
let P={v:1,u:{},d:{},w:{},pen:0,how:0,rc:{}};try{const v=JSON.parse(localStorage.getItem(KEY));if(v&&v.v===1&&v.u&&v.d)P=Object.assign(P,v)}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(P))}catch(e){}};
const pg=u=>{const x=P.u[u.id]||(P.u[u.id]={});x.d=x.d||{};x.tk=x.tk||{};return x};
const cnt=r=>{const t=L.today(),d=P.d[t]||(P.d[t]={hear:0,say:0});for(const k in r)d[k]=(d[k]||0)+(r[k]||0);save()};
const pad=n=>String(n).padStart(2,'0'),lineId=(u,i)=>'adu-'+u.id+'-'+pad(i+1),ckId=(u,i,j)=>lineId(u,i)+'_c'+(j+1),wordId=(u,i)=>'adu-'+u.id+'_w'+(i+1);
const eul=w=>{const c=String(w).slice(-1).charCodeAt(0);return w+(c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28?'을':'를')};
const mins=s=>s<60?'약 '+Math.max(10,Math.round(s/10)*10)+'초':'약 '+Math.round(s/60)+'분';

/* ── 칸 일곱 ── */
const STEPS=[{k:'v1',n:'광고 먼저 보기'},{k:'words',n:'주요 낱말'},{k:'listen',n:'듣고 이해'},{k:'read',n:'읽기'},{k:'write',n:'쓰기 · 공책'},{k:'talk',n:'말하기'},{k:'v2',n:'광고 다시 보기'}];
const vSec=u=>u.to?u.to-u.from:u.sec;
/* 쓸 시간 = 한자 2초/자 + 가나 1초/자 + 3초(6 ~ 30초) — 공책 판도 이 값을 씀 */
const KJ=/[\u3400-\u9fff々〆ヶ]/,KN=/[\u3041-\u3096\u30a1-\u30faー]/;
const writeSec=t=>{let k=0,n=0;for(const c of String(t))if(KJ.test(c))k++;else if(KN.test(c))n++;return Math.max(6,Math.min(30,k*2+n+3))};
/* 핵심 문장 리듬 곡: 그 줄의 새 곡(adu-u8-08_bc …) → 옛 곡(ad-05-01_bc …) 차례로 · 둘 다 없으면 그 문장만 리듬 건너뜀(곡이 생기면 자료 손 안 대고 켜짐) */
const rkOf=(u,c)=>[lineId(u,c.ln-1),c.k].find(k=>k&&L.rallySec&&L.rallySec(k)>0)||null;
const songOf=(u,c)=>{const k=rkOf(u,c);return k?L.rallySec(k):0};
/* 옛 자료에 없는 줄(새 곡 열쇠)은 그 줄을 문장 하나로 넣어 둠(묻는 말 = 내 말 · 옛 ad-10-03 꼴) */
function sentOf(u,k){if(L.item(k))return;const i=u.lines.findIndex((l,j)=>lineId(u,j)===k),l=u.lines[i];if(!l)return;
 const ck=l.ck.map((c,j)=>[c.jp,c.ko,ckId(u,i,j),'']),side=sp=>({speaker:sp,jp:l.jp,ko:l.ko,ko_short:l.ko,reading:l.rd,chunks:l.ck.map(c=>[c.jp,1]),chunks_info:l.ck.map(c=>({text:c.jp,reading:c.rd,ko_sound:c.snd,ko:c.ko}))});
 L.adSent(k,{scene:'AD'+pad(u.ch),w:[],c:ck,p:l.ck.map((c,j)=>[c.jp,c.ko,ckId(u,i,j),c.rd,'']),s:k,ps:k},{parts:[side('partner'),side('me')]},'AD'+pad(u.ch))}
const newWords=u=>u.words.filter(w=>!P.w[w.jp]||P.w[w.jp]===u.id);   /* 앞 단원에서 배운 낱말은 다시 안 가르침 */
/* ⑥ 말하기 조각: 리듬(핵심 문장마다 · 곡 있는 것만) → 역할 대화 → 역할 바꿔서 · 남은 조각 · 남은 시간 · 「리듬 1/3 끝 · 다음은 …부터」 */
const ORD=['첫째','둘째','셋째','넷째','다섯째'];
function talkParts(u){const ps=[];for(const c of u.core){const k=rkOf(u,c);if(k)ps.push({id:'r:'+k,c,k})}const R=ps.length;ps.forEach((x,j)=>{x.r=j;x.n='리듬 '+(j+1)+'/'+R});ps.push({id:'a',n:'역할 대화'},{id:'b',n:'역할 바꿔서'});return ps}
const partSec=(u,x)=>{const n=u.lines.length;return x.c?songOf(u,x.c)+3:x.id==='a'?n*3+n*8:n*8};
/* 사이 화면에 적을 문장 앞부분: 덩어리 경계에서 5자 넘을 때까지(남으면 …) */
function head(u,c){const l=u.lines[c.ln-1],t=String(c.jp).replace(/[。！？!?]+$/,'');let p=0;for(const k of (l?l.ck:[])){const j=t.indexOf(k.jp,p);if(j<0)break;p=j+k.jp.length;if(p>=5)break}return p&&p<t.length?t.slice(0,p)+'…':t}
function talkLeft(u){const tk=pg(u).tk,ps=talkParts(u),R=ps.filter(x=>x.c).length,dn=ps.filter(x=>tk[x.id]),nx=ps.find(x=>!tk[x.id]);if(!dn.length||!nx)return null;
 const dr=dn.filter(x=>x.c).length,lst=dn[dn.length-1];
 return {sec:ps.filter(x=>!tk[x.id]).reduce((a,x)=>a+partSec(u,x),0),t:(lst.c?'리듬 '+dr+'/'+R+' 끝':lst.n+' 끝')+' · 다음은 '+(nx.c?(ORD[nx.r]||(nx.r+1)+'번째')+' 문장부터':nx.n+'부터')}}
function secOf(u,k){const n=u.lines.length;if(k==='talk'){const t=talkLeft(u);if(t)return t.sec}
 return k==='v1'||k==='v2'?vSec(u):k==='words'?newWords(u).length*18:k==='listen'?n*13+n*3:k==='read'?n*2*9:k==='write'?u.words.concat(u.lines).reduce((a,x)=>a+writeSec(x.jp)+4,0)
  :u.core.reduce((a,c)=>a+songOf(u,c),0)+n*3+n*2*8}
function subOf(u,k){const n=u.lines.length,nw=newWords(u).length,ns=u.core.filter(c=>songOf(u,c)).length;
 return {v1:'영상 '+vSec(u)+'초',v2:'영상 '+vSec(u)+'초 · 배운 줄이 켜져요',words:nw?'낱말 '+nw+'개'+(nw<u.words.length?' · 앞에서 배운 '+(u.words.length-nw)+'개는 빼요':''):'앞 단원에서 다 배운 낱말이에요',
  listen:'대화 '+n+'줄 · 듣고 뜻 골라요',read:'대화 '+n+'줄 · 두 번 소리 내어',write:'낱말 '+u.words.length+' + 문장 '+n+' · 공책에 따라 써요',
  talk:(talkLeft(u)||{}).t||((ns?'리듬 '+ns+'판(핵심 문장마다) · ':'')+'역할 대화 두 번')}[k]}
const passed=(u,i)=>!!pg(u).d[i];
const stepOf=u=>{for(let i=0;i<STEPS.length;i++)if(!passed(u,i))return i;return -1};
const begun=u=>Object.keys(pg(u).d).length>0||Object.keys(pg(u).tk).length>0;
const doneU=u=>stepOf(u)<0;

/* ── 단원 목록(「골라서 하기」 · 광고 탭) · 잠금 없음 ── */
/* 목록 맨 위 · 홈 입구 · 단원 끝 큰 단추가 같이 씀: 하던 단원(지금 단원 먼저) → 마지막으로 끝낸 단원의 다음 순서(안 끝낸 것) → 첫 안 끝낸 단원 */
function curUnit(){const c=U.find(u=>u.id===P.cur);if(c&&begun(c)&&!doneU(c))return c;const b=U.find(u=>begun(u)&&!doneU(u));if(b)return b;
 const l=U.find(u=>u.id===P.last)||(c&&doneU(c)?c:null);if(l){const i=U.indexOf(l);for(let j=1;j<U.length;j++){const x=U[(i+j)%U.length];if(!doneU(x))return x}}
 return U.find(u=>!doneU(u))||U[0]}
/* 되짚기가 실제로 나올지: 다음 순서 단원 ① 을 아직 안 열었고 이 단원을 했음(go 의 조건과 같음) */
const recapNext=u=>{const nx=U[U.indexOf(u)+1];return !!(nx&&!P.rc[nx.id]&&!passed(nx,0)&&begun(u))};
function list(box,cntEl){if(!U.length){box.innerHTML='<p class="auWait">불러오는 중…</p>';UP.then(()=>{if(U.length)list(box,cntEl);else box.innerHTML='<p class="auWait">자료를 못 받았어요 · 다시 열어 주세요</p>'});return}
 cntEl.textContent='끝낸 단원 '+U.filter(doneU).length+'/'+U.length;const now=curUnit(),st=stepOf(now);
 box.innerHTML='<button type="button" class="adHero" data-u="'+now.id+'"><small>광고로 배우는 일본어</small><b>'+esc(now.t)+'</b><em>'+(begun(now)&&st>=0?'이어서 · '+esc(STEPS[st].n)+' ›':'▶ 광고 보기 · '+vSec(now)+'초')+'</em></button><div class="adGs">'+[...new Set(U.map(u=>u.g))].map(g=>'<button type="button" data-g="'+esc(g)+'">'+esc(g)+'</button>').join('')+'</div>'
  +U.map((u,j)=>{const d=doneU(u),tot=STEPS.reduce((a,s)=>a+secOf(u,s.k),0);return (u.g&&u.g!==(U[j-1]||{}).g?'<h3 class="adG" data-g="'+esc(u.g)+'">'+esc(u.g)+'</h3>':'')+'<button type="button" class="adRow'+(d?' dn':'')+'" data-u="'+u.id+'"><i>'+(j+1)+'</i><span><b>'+esc(u.t)+'</b><small>'+esc(u.s||'')+' · '+mins(tot).replace(' ','\u00a0')+'</small></span><u>'+(d?'✓':STEPS.map((s,i)=>'<s class="'+(passed(u,i)?'on':'')+'"></s>').join(''))+'</u></button>'}).join('')}
/* 골라서 하기 첫 화면(1 · 2권 · 시편 탭) 맨 위 입구 한 줄 — core pickOpen 이 부름 */
const ent=()=>'<button type="button" class="adEnt"><span><b>광고로 배우는 일본어</b><small>특별 권 · 광고 '+(U.length||8)+'편 · 대화 그대로</small></span><i aria-hidden="true">›</i></button>';
/* 12-23 사용자 「홈에도 입구 둬」: 홈 큰 단추(#hGo) 밑 한 줄 — 하던 단원이 있으면 「이어서」(누르면 그 단원) · 없으면 단원 목록(골라서 하기 광고 탭) · 첫날 꼴(F)엔 안 보임
   core home() 끝에서 LIVE.ad.homeEnt(F) 로 부름(그 한 줄은 lab/live 공통 파일 주인 세션과 맞춘 뒤 넣음) */
function homeEnt(F){const g=$('hGo');if(!g)return;let e=$('hAd');if(!e){e=document.createElement('button');e.type='button';e.id='hAd';e.className='hAd';g.after(e);
  e.onclick=()=>{const u=curUnit();if(u&&U.some(begun))open(u);else L.pick.open(4)}}   /* 한 번이라도 했으면 목록 맨 위와 같은 단원 · 처음이면 목록 */
 e.hidden=!!F;if(F)return;const u=U.length?curUnit():null,st=u?stepOf(u):-1;
 e.innerHTML='<span class="hAdT">광고로 배우기</span><span class="hAdS">'+(u&&begun(u)&&st>=0?esc(u.t)+' · 이어서':u&&U.some(begun)&&!doneU(u)?'다음 · '+esc(u.t):'광고 '+(U.length||8)+'편 · 대화 그대로')+'</span><i aria-hidden="true">›</i>';
 if(!U.length)UP.then(()=>{if(U.length&&!e.hidden)homeEnt(F)})}
document.addEventListener('click',e=>{if(e.target.closest('#pkBody .adEnt'))return L.pick.open(4);const gb=e.target.closest('#pkBody .adGs [data-g]');if(gb){for(const h of document.querySelectorAll('#pkBody .adG'))if(h.dataset.g===gb.dataset.g)h.scrollIntoView({block:'start',behavior:'smooth'});return}const b=e.target.closest('#pkBody [data-u]');if(!b)return;const u=U.find(x=>x.id===b.dataset.u);if(u)open(u)});
function open(u){P.cur=u.id;save();begun(u)?chap(u):go(u,stepOf(u))}

/* ── 뒤로 · 나가기 ── 단원에 들어오면 기록 한 칸(폰 뒤로 = 단원 화면 → 목록 · 앱 밖으로 안 나감) */
const inAd=()=>!!(history.state&&history.state.ad);let NOW=null,SKIP=null,RUN=false;
const enter=u=>{NOW=u;if(!inAd())try{history.pushState({ad:1},'')}catch(e){}};
const toList=()=>{stop();if(inAd()){SKIP=()=>L.pick.open(4);history.back()}else L.pick.open(4)};
addEventListener('popstate',e=>{if(SKIP){const f=SKIP;SKIP=null;e.stopImmediatePropagation();f();return}const on=document.querySelector('.scr.on'),id=on&&on.id;if(!NOW||!/^(adv|adc|play|gate)$/.test(id))return;
 if(id==='adv'){e.stopImmediatePropagation();stop();enter(NOW);chap(NOW)}
 else if(id==='adc'){e.stopImmediatePropagation();L.pick.open(4)}
 else if(RUN){e.stopImmediatePropagation();enter(NOW);if(L._cur)L._cur.abort()}});
/* 그만두기 상자 글(index.html #quit)을 광고 판 동안만 실제 동작에 맞게 바꿈 · 끝나면 되돌림 */
const qMsg=t=>{const e=document.querySelector('#quit .qBox span');if(!e)return;if(qMsg.o==null)qMsg.o=e.textContent;e.textContent=t==null?qMsg.o:t};
const mod=async(name,o,s,q)=>{RUN=true;qMsg(q||'이 칸은 다시 하면 처음부터예요');try{return await L._runMod(name,o,s)}finally{RUN=false;qMsg(null)}};

/* ── 단원 화면: 칸 일곱 · 큰 단추 하나 = 다음 할 일 ── m = {done:칸} 막 끝냄 · {fail:칸} 소리 못 받음 · {quit:칸} ✕ 로 나옴 */
function chap(u,m){m=m||{};enter(u);stop();const p=pg(u),st=stepOf(u),d=P.d[L.today()]||{hear:0,say:0},end=st<0;$('acT').textContent=u.t;
 const row=(s,i)=>{const ok=passed(u,i)&&p.d[i]===1,sk=p.d[i]===2;return '<button type="button" class="acR'+(ok?' ok':'')+(i===st?' now':'')+(m.fail===i?' bad':'')+'" data-s="'+i+'"><i>'+(ok?'✓':i+1)+'</i><span><b>'+esc(s.n)+(sk?' <small class="acSk">건너뜀</small>':'')+'</b><small>'+esc(subOf(u,s.k))+'</small></span><em>'+mins(secOf(u,s.k))+'</em></button>'};
 const hd=m.fail!=null?'<p class="acHd bad">소리를 못 불러왔어요<small>인터넷을 확인하고 다시 눌러 주세요</small></p>'
  :end?'<p class="acHd">이 단원을 다 했어요<small>'+(recapNext(u)?'다음 단원을 열면 이 단원 핵심 문장 '+u.core.length+'개를 먼저 다시 들어요':'칸을 눌러 아무 칸이나 다시 할 수 있어요')+'</small></p>'
  :m.done!=null?'<p class="acHd">「'+esc(STEPS[m.done].n)+'」 '+(p.d[m.done]===2?'건너뛰었어요':'끝')+'<small>다음은 '+(st+1)+' '+esc(STEPS[st].n)+'</small></p>'
  :m.quit!=null?'<p class="acHd sm">'+esc(eul(STEPS[m.quit].n))+' 멈췄어요<small>'+(STEPS[m.quit].k==='talk'&&talkLeft(u)?esc(talkLeft(u).t)+' · 남은 시간 '+mins(talkLeft(u).sec):'다시 하면 이 칸 처음부터예요')+'</small></p>':'';
 $('acBody').innerHTML=hd+STEPS.map(row).join('')+(d.hear+d.say&&(end||m.done!=null)?'<p class="acRep">오늘 반복 <b>'+(d.hear+d.say)+'</b>번 <small>들은 말 '+d.hear+' · 따라 한 말 '+d.say+'</small></p>':'');
 const cu=end?curUnit():null,nx=cu&&cu!==u&&!doneU(cu)?cu:null,fi=m.fail;   /* 다음 = 목록 맨 위와 같은 단원 */
 $('acGo').innerHTML=fi!=null?'다시 · '+esc(STEPS[fi].n)+' ›':end?(nx?'다음 단원 · '+esc(nx.t)+' ›':'단원 목록 ›'):(begun(u)?'이어서 · ':'')+(st+1)+' '+esc(STEPS[st].n)+' <small>'+mins(secOf(u,STEPS[st].k))+'</small>';
 $('acGo').onclick=()=>fi!=null?go(u,fi):end?(nx?open(nx):toList()):go(u,st);
 $('acBody').onclick=e=>{const b=e.target.closest('[data-s]');if(b)go(u,+b.dataset.s)};
 $('acRest').textContent=end?'단원 목록':'쉬기 · 다음엔 「'+STEPS[fi!=null?fi:st].n+'」부터';$('acX').onclick=$('acRest').onclick=toList;L._ad.show('adc');
 $('acBody').scrollTop=0;   /* 끝난 단원 · 새 화면은 맨 위(머리글이 잘리지 않게) */
 {const r=$('acBody').querySelector('.acR.now,.acR.bad');if(!end&&r&&r.offsetTop>$('acBody').clientHeight-80)r.scrollIntoView({block:'center'})}}

/* ── 칸 열기: 소리 먼저 받아 봄(못 받으면 ✓ 없이 「다시」) → 판 → 재생 수 확인 ── */
const ids=(u,k)=>k==='words'?newWords(u).map(w=>wordId(u,u.words.indexOf(w))):k==='talk'||k==='listen'||k==='read'||k==='write'?u.lines.map((l,i)=>lineId(u,i)).concat(k==='write'?u.words.map((w,i)=>wordId(u,i)):[]):[];
async function need(list){try{await Promise.all(list.map(id=>L.audio.load(id)));return true}catch(e){return false}}
const mark=(u,i,v)=>{const was=doneU(u);pg(u).d[i]=v||1;if(!was&&doneU(u))P.last=u.id;save()};
async function go(u,i){const k=STEPS[i].k;P.cur=u.id;save();
 if(k==='v1'&&!P.rc[u.id]){const pv=U[U.indexOf(u)-1];if(pv&&begun(pv)){P.rc[u.id]=L.today();save();if(await recap(u,pv)===null)return chap(u)}}
 if(k==='v1'||k==='v2')return video(u,i);
 enter(u);if(!await need(ids(u,k)))return chap(u,{fail:i});
 const p0=L._dbg.played,r=await RUNS[k](u,i);
 if(r==='fail')return chap(u,{fail:i});
 if(!r)return chap(u,{quit:i});
 if(r==='skip'){mark(u,i);return chap(u,{done:i})}   /* 앞 단원에서 다 배운 낱말 */
 if(L._dbg.played===p0)return chap(u,{fail:i});   /* 판이 소리를 한 번도 못 틀고 끝남 = ✓ 없음 */
 mark(u,i);chap(u,{done:i})}
const sc=(u,i,n,names)=>({scene:u.t,i,n,names});
const RUNS={
 /* ② 주요 낱말: 낱말 익히기 판(낱말 카드 저절로 넘김 · 뜻 맞히기) · 문장 말해 보기는 빼고(③ ~ ⑥ 에서) */
 async words(u,i){const ws=newWords(u);if(!ws.length)return 'skip';
  const c0=u.core.find(c=>c.k&&L.item(c.k)),k=c0?c0.k:lineId(u,u.core[0].ln-1);if(!c0)sentOf(u,k);
  const W=ws.map((w,j)=>({i:j,jp:w.jp,kana:w.rd,ko:w.ko,rd:w.snd,x:null,l:null,no:null,audio:wordId(u,u.words.indexOf(w))}));
  const r=await mod('words',{key:k,item:L.item(k),sent:L.sent(k),prev:[],day:1,pilot:{words:true,calm:true},single:true,mode:'words',words:W,noSay:true,tag:'이 광고의 낱말'},sc(u,i,1,['주요 낱말']));
  if(!r)return null;const a=(r.words||{}).rec||{};cnt({hear:r.reps,say:(a.n||0)-(a.quiet||0)});if(!r.reps)return 'fail';for(const w of ws)P.w[w.jp]=u.id;save();return r},
 async listen(u,i){const r=await mod('adListen',{u},sc(u,i,1,['듣고 이해']));if(r)cnt({hear:r.reps});return r},
 async read(u,i){const r=await mod('adRead',{u},sc(u,i,1,['읽기']));if(r)cnt({hear:r.reps,say:r.said});return r},
 async write(u,i){const first=!P.pen,r=await mod('adWrite',{u,first},sc(u,i,1,['쓰기 · 공책']));if(r){if(first){P.pen=1;save()}cnt({hear:r.reps})}return r},
 /* ⑥ 말하기 = 리듬(핵심 문장마다 · 곡 있는 것만) → 역할 대화(힌트) → 역할 바꿔 힌트 없이 · 조각마다 기억(tk) · ✕ 면 남은 조각부터 */
 async talk(u,i){const p=pg(u),tk=p.tk,parts=talkParts(u),names=parts.map(x=>x.n),R=parts.filter(x=>x.c).length;let played=false,last=null;
  const drill=new Set(parts.filter(x=>x.c).map(x=>x.c.ln-1));   /* 리듬으로 연습한 줄(역할 바꿔서에서 힌트 없이) */
  const qt=()=>{const t=talkLeft(u);return t?'끝낸 조각은 남아요 · '+t.t.replace(/^.* · 다음은 /,'다시 하면 '):'이 칸은 다시 하면 처음부터예요'};
  for(let j=0;j<parts.length;j++){const x=parts[j];if(tk[x.id])continue;
   if(last)await L._ad.cue(x.c?'문장 '+(x.r+1)+'/'+R+' · '+head(u,x.c):x.n);let r;
   if(x.c){const k=x.k,how=P.how<2;sentOf(u,k);if(how){P.how++;save()}
    /* 시범 · 따라 쳐 보기는 이 단원 첫 리듬 판에서만(g_rally 가 LIVE.tutFirst 로 물음 · 판이 끝나면 되돌림) */
    const tf=L.tutFirst,dflt=()=>tf?tf(k):!L.order.some(L.rec.learned);L.tutFirst=()=>x.r===0&&dflt();
    try{r=await mod('rally',{key:k,item:L.item(k),sent:L.sent(k),prev:[],day:1,pilot:{words:true,calm:true,intro3:true,flow:true},single:true,mode:'practice',how},sc(u,j,parts.length,names),qt())}
    finally{if(tf)L.tutFirst=tf;else delete L.tutFirst}
    if(r)cnt({hear:r.reps,say:Math.max(0,(r.sayAlong||0)-(r.sayPa||0))})}
   else{r=await mod('adTalk',{u,swap:x.id==='b',hint:x.id==='a',drill},sc(u,j,parts.length,names),qt());if(r)cnt({hear:r.reps,say:r.said})}
   if(!r)return null;if(r.reps)played=true;if(!r.reps&&!r.taps)return 'fail';tk[x.id]=1;save();last=x}
  p.tk={};save();return played||last?{ok:true}:null}};
/* 되짚기: 지난 단원 핵심 문장을 듣기만(뜻 같이) · 다음 할 일 「광고 보기」 */
async function recap(u,pv){if(!await need(pv.core.map(c=>c.a||lineId(pv,c.ln-1))))return true;
 const r=await mod('adRecap',{u,pv},{scene:u.t,i:0,n:1,names:['지난 단원 되짚기']});if(r)cnt({hear:r.reps});return r}

/* ── 영상 ── 1 = 끝까지(또는 80% 넘게) 봄 · 2 = 건너뜀(✓ 없음 · 다음 칸으로는 넘어감) */
let YTP=null,PL=null,TM=0,WD=0,TOK=0;
/* 12-24 상품화 점검: 문서에 없는 재생기 조작(unloadModule 자막 끄기)은 뺌 — ① 그냥 보기는 문서에 있는 cc_load_policy:0 으로 자막을 기본으로 안 켬(사용자가 켜면 켜짐) */
const api=()=>YTP||(YTP=new Promise((ok,no)=>{if(window.YT&&YT.Player)return ok();window.onYouTubeIframeAPIReady=ok;const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.onerror=()=>{s.remove();no(new Error('api'))};document.head.append(s)}).catch(e=>{YTP=null;throw e}));
function stop(){TOK++;clearInterval(TM);clearTimeout(WD);if(PL){try{PL.destroy()}catch(e){}PL=null}const b=$('avBox');if(b)b.innerHTML=''}
function video(u,i,resume){stop();const my=TOK,two=STEPS[i].k==='v2',a=u.from||0,b=u.to||0,len=vSec(u);let ended=false,far=resume||0;
 const seen=()=>ended||far-a>=len*.8;
 const leave=()=>{if(seen())mark(u,i,1);else if(!passed(u,i))mark(u,i,2);stop();chap(u,{done:i})};
 $('avT').textContent=two?'다시 보기 · 아는 말이 들리나요?':'먼저 그냥 봐요';
 $('avLow').innerHTML=(two?'<div class="avL">'+u.lines.map((l,j)=>'<div class="avS" data-i="'+j+'"><small>'+esc(l.who)+'</small><b class="jp" lang="ja">'+esc(l.jp)+'</b><em>'+esc(l.ko)+'</em></div>').join('')+'</div>':'<p class="avQ">못 알아들어도 괜찮아요<small>대화 '+u.lines.length+'줄 · 다 보면 낱말부터 배워요</small></p>')
  +'<p class="avE" id="avE" hidden></p><button type="button" class="btnSub" id="avN">건너뛰기 ›</button>';
 /* 12-24 상품화 점검: 출처 표기 — 광고주 · 광고 이름 · 공식 채널 원본(유튜브에서 열림) · 영상 바로 밑 한 줄 */
 const sr=u.src;$('avSrc').innerHTML=sr?'<span>광고 <b lang="ja">'+esc(sr.brand)+'</b> 「<span lang="ja">'+esc(sr.title)+'</span>」</span><a href="https://www.youtube.com/watch?v='+encodeURIComponent(u.v)+'" target="_blank" rel="noopener">'+esc(sr.ch)+' 공식 채널 ↗</a><small>영상은 유튜브가 재생해요 · <a href="https://www.youtube.com/t/terms" target="_blank" rel="noopener">YouTube 약관</a> · <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">Google 개인정보처리방침</a></small>':'';$('avSrc').hidden=!sr;
 $('avN').onclick=leave;$('avX').onclick=()=>{stop();chap(u)};enter(u);L._ad.show('adv');
 const main=t=>{const e=$('avN');e.className='btnMain';e.textContent=t};
 const cover=(t,btn,fn)=>{clearTimeout(WD);clearInterval(TM);if(PL){try{PL.destroy()}catch(e){}PL=null}$('avBox').innerHTML='<div class="avF"><p>'+t+'</p>'+(btn?'<button type="button" class="lnkB">'+btn+'</button>':'')+'</div>';const q=$('avBox').querySelector('button');if(q)q.onclick=fn;const e=$('avE');if(e)e.hidden=true};
 const fail=()=>{if(my!==TOK)return;   /* 재생 도중 멈춤 = 「이어 보기」(본 자리부터) · 80% 넘게 봤으면 본 것으로 침 */
  if(far>a+1){cover('영상이 멈췄어요','이어 보기',()=>video(u,i,far));if(seen())main('다 봤어요 ›');else{main('이어 보기 ›');$('avN').onclick=()=>video(u,i,far);const q=$('avBox').querySelector('button');if(q){q.textContent='영상 없이 다음으로';q.onclick=leave}}}
  else{cover('영상을 못 열었어요','다시 열기',()=>video(u,i));main('영상 없이 다음으로 ›')}};
 L._dbg.advFail=fail;   /* 시험용: 재생 도중 오류 흉내 */
 const slow=on=>{const e=$('avE');if(!e||my!==TOK)return;e.hidden=!on;e.textContent='영상이 끊겨요 · 넘어가도 돼요'};
 $('avBox').innerHTML='<div id="avP"></div>';WD=setTimeout(()=>{const e=$('avE');if(my===TOK&&e){e.textContent='영상을 불러오고 있어요…';e.hidden=false}WD=setTimeout(fail,9500)},2500);
 if(navigator.onLine===false){fail();return}
 const pv={playsinline:1,rel:0,autoplay:1,origin:location.origin,hl:'ko'};if(!two)pv.cc_load_policy=0;{const s=resume?Math.floor(resume):a;if(s)pv.start=s;if(b)pv.end=b}
 api().then(()=>{if(my!==TOK)return;
  PL=new YT.Player('avP',{host:'https://www.youtube-nocookie.com',videoId:u.v,width:'100%',height:'100%',playerVars:pv,events:{
   onReady(e){if(my!==TOK)return;clearTimeout(WD);slow(false);L._dbg.adv={ready:true,st:-1}},
   onError(e){if(L._dbg)L._dbg.adv=Object.assign(L._dbg.adv||{},{err:e.data});if(my!==TOK)return;
    if([100,101,150].includes(e.data)){ended=true;cover('이 광고는 지금 볼 수 없어요');const q=$('avLow').querySelector('.avQ');if(q)q.innerHTML='광고주가 영상을 내렸거나 다른 곳에서 못 보게 막았어요<small>대사 공부는 그대로 할 수 있어요</small>';main('영상 없이 다음으로 ›');return}   /* 12-24: 다시 열기를 권하지 않음 */
    fail()},
   onStateChange(e){if(my!==TOK)return;(L._dbg.adv=L._dbg.adv||{}).st=e.data;clearTimeout(WD);slow(false);
    if(e.data===3)WD=setTimeout(()=>slow(true),10000);
    if(e.data===0&&!ended){ended=true;far=Math.max(far,b||a+len);lit(u,-1);   /* 🟢 끝나면 곧바로 재생기를 덮음(다른 영상 그림이 안 보이게) */
     cover('다 봤어요');const q=$('avLow').querySelector('.avQ');if(q)q.innerHTML='이제 이 광고의 낱말을 배워요<small>낱말 '+newWords(u).length+'개 · '+mins(secOf(u,'words'))+'</small>';main('다 봤어요 ›')}}}})}).catch(fail);
 TM=setInterval(()=>{let t=-1,run=false;try{const s=PL.getPlayerState();run=s===1||s===2;t=PL.getCurrentTime()}catch(e){}if(run&&t>far)far=t;if(two)lit(u,run?t:-1)},150)}
/* 배운 줄 켜기: 한 번에 한 줄만 · 자막이 뜬 때(t)부터 다음 줄 때까지(4.5초 넘지 않게) · 켜진 줄은 보이게 굴림 */
function lit(u,t){let on=-1;for(let j=0;j<u.lines.length;j++){const s=u.lines[j].t-.3,nx=(u.lines[j+1]||{}).t;if(t>=s&&t<Math.min(nx!=null?nx-.3:1e9,s+4.5))on=j}
 for(const e of document.querySelectorAll('.avS')){const j=+e.dataset.i,o=j===on;if(o&&!e.classList.contains('on')){e.classList.add('was');e.scrollIntoView({block:'nearest',behavior:'smooth'})}e.classList.toggle('on',o)}}

/* ── 판들이 같이 쓰는 것(L.adu) ─────────────────────────────── */
/* 후리가나: 한자 자리에만(읽기에서 가나 꼬리를 맞춰 나눔 · 못 맞추면 null → 읽기를 따로 한 줄) */
const PU=/[、。！？!?,.\s「」『』…〜～・]/g,hira=s=>String(s||'').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60));
function ruby(jp,rd){const parts=String(jp).match(/[\u3400-\u9fff々〆ヶ]+|[^\u3400-\u9fff々〆ヶ]+/g)||[];if(!parts.some(p=>KJ.test(p[0])))return esc(jp);
 const re=new RegExp('^'+parts.map(p=>KJ.test(p[0])?'(.+?)':hira(p.replace(PU,'')).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('')+'$'),m=re.exec(hira(String(rd).replace(PU,'')));
 if(!m)return null;let i=1;return parts.map(p=>KJ.test(p[0])?'<ruby>'+esc(p)+'<rt>'+esc(m[i++])+'</rt></ruby>':esc(p)).join('')}
/* 마이크 한 줄기(판에서 한 번 엶 · asr.js 의 것) · 말 알아듣기가 켜진 사람은 글까지 받아 덩어리마다 맞았나 · 못 알아들어도 막지 않음 */
const asrLoad=()=>L.asr?Promise.resolve(L.asr):new Promise(r=>{const s=document.createElement('script');s.src=here+'asr.js?v=23';s.onload=()=>r(L.asr||null);s.onerror=()=>r(null);document.head.append(s)});
function Mic(stage){let st=null;const A=()=>L.asr;
 return {async open(){if(st!==null)return st;const a=await asrLoad();if(!a||L.micOff)return st=false;st=await a.micOpen();if(st&&a.pref()==='on'&&!a.ready&&!a.busy)a.load();return st},
  get on(){return !!st},get asr(){const a=A();return !!(st&&a&&a.pref()==='on'&&a.ready)},
  /* 한 번 듣기: 첫소리 first 초 기다림 · 소리 뒤 quiet 초 조용하면 멈춤 · 첫소리부터 max 초 상한 → {spoke, heard, cut} */
  async take(o){const a=A(),clock=()=>performance.now()/1000,c=a.listen({rec:this.asr,clock,want:o.want});const t0=clock();let cut=false;
   while(!stage.aborted){if(!await stage.wait(.05))break;const t=clock();if(o.lv)o.lv(a.level());
    if(c.onset==null){if(t-t0>o.first)break;continue}
    if(t-c.lastLoud>(o.quiet||1.2))break;if(t-c.onset>o.max){cut=true;break}}
   if(o.lv)o.lv(0);const spoke=c.onset!=null;let heard='';if(this.asr&&spoke&&!stage.aborted)heard=await c.final(1500);else c.stop();return {spoke,heard,cut}},
  close(){if(st&&A())A().micClose();st=null}}}
/* 판정 한 줄: 알아듣기 켜짐 = 덩어리 칠함 · 꺼짐 = 한 일 그대로(사실만) */
function verdict(r,l,asr,did){const a=L.asr;if(!r.spoke)return {cls:'none',t:'소리가 안 들렸어요',marks:null};
 if(!asr||!a)return {cls:'ok',t:'소리 내어 '+(did||'말했어요'),marks:null};
 const gi={gus:l.ck.map((c,i)=>a.guPlain(c.jp,c.rd.replace(/\s/g,''),i,c.snd))},c=a.guCheck(r.heard,gi);
 return c.all?{cls:'ok',t:'✓ 다 알아들었어요',marks:c.marks}:c.n?{cls:'part',t:l.ck.length+'덩어리 중 '+c.n+'개 알아들었어요',marks:c.marks}:{cls:'part',t:'잘 못 알아들었어요 · 괜찮아요',marks:c.marks}}
/* 화면 켜 두기(쓰기 판): pwa.js dkWake 가 있으면 그것 · 없으면 Wake Lock 직접 */
let WL=null;const wake=on=>{try{if(window.dkWake)return window.dkWake(on?1:0);if(on&&navigator.wakeLock)navigator.wakeLock.request('screen').then(w=>{WL=w}).catch(()=>{});else if(!on&&WL){WL.release();WL=null}}catch(e){}};
/* 대화 줄 목록(누가 · 일본어 · 읽기 · 뜻) — o = {rd, snd(한글 소리), ko, me(내 역할 이름)} · 줄마다 .auLn[data-i] */
const roleCls=(u,who)=>'r'+Math.max(0,Math.min(2,u.roles.indexOf(who)));
const lines=(u,o)=>{o=o||{};return u.lines.map((l,i)=>'<div class="auLn '+roleCls(u,l.who)+(o.me===l.who?' me':'')+'" data-i="'+i+'"><small>'+esc(o.me?(o.me===l.who?'나 · '+l.who:l.who):l.who)+'</small><b class="jp" lang="ja">'+esc(l.jp)+'</b>'+(o.rd?'<span class="auRd jp" lang="ja">'+esc(l.rd)+'</span>':'')+(o.snd?'<span class="auSn">'+esc(l.snd)+'</span>':'')+(o.ko?'<em>'+esc(l.ko)+'</em>':'')+'</div>').join('')};
/* 줄들을 차례로 우리 목소리로(소리 시계 기준 · 줄 사이 0.5초) · 소리가 나는 줄이 켜지고 보이게 굴림 → 튼 수(그만두면 -1) */
async function playAll(stage,box,bufs,js){const A=stage.audio;let n=0,t=A.ctx.currentTime+.35;
 for(const j of js){const h=A.playBuf(bufs[j],{when:t});n++;const e=box.querySelector('.auLn[data-i="'+j+'"]');if(!await stage.at(t+(L.lat.out||0)))return -1;
  if(e){e.classList.add('on');e.scrollIntoView({block:'nearest',behavior:'smooth'})}await h.end;if(stage.aborted)return -1;if(e){e.classList.remove('on');e.classList.add('was')}t=A.ctx.currentTime+.5}
 return n}
/* 큰 단추 한 번 누름(열린 뒤 0.35초는 안 받음) → true · 그만두면 false */
const press=(stage,btn,label)=>new Promise(r=>{if(label!=null)btn.innerHTML=label;btn.classList.remove('lock');const t0=performance.now();btn.onclick=()=>{if(performance.now()-t0<350)return;btn.onclick=null;r(true)};stage.wait(1e5).then(()=>{if(stage.aborted){btn.onclick=null;r(false)}})});
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
L.adu={get units(){return U},lineId,ckId,wordId,writeSec,ruby,Mic,verdict,wake,KJ,roleCls,lines,playAll,press,shuffle};
L.ad={list,ent,homeEnt,chap:id=>chap(U.find(u=>u.id===id)),go:(id,i)=>go(U.find(u=>u.id===id),i),video:(id,i)=>video(U.find(u=>u.id===id),i),lit:(id,t)=>lit(U.find(u=>u.id===id),t),get prog(){return P},get player(){return PL},ready:UP};

/* ── 되짚기 판(짧게 · 듣기만) ── 지난 단원 핵심 문장을 뜻과 함께 차례로 · 소리가 나는 줄이 켜짐 → 「광고 보기 ›」 */
L.reg('adRecap',{async run(stage,o){const pv=o.pv,A=stage.audio,W=stage.win.parentNode;W.classList.add('auOn');
 const root=document.createElement('div');root.className='au auRecap';root.innerHTML='<p class="auHd">지난 단원 되짚기<small>「'+esc(pv.t)+'」 핵심 문장</small></p>'+pv.core.map((c,j)=>'<div class="auLn" data-j="'+j+'"><b class="jp" lang="ja">'+esc(c.jp)+'</b><em>'+esc(c.ko)+'</em></div>').join('');
 stage.win.append(root);const foot=stage.foot;foot.innerHTML='<button type="button" class="btnMain lock">광고 보기 ›</button>';const go=foot.firstChild;let reps=0;
 try{const bs=await Promise.all(pv.core.map(c=>A.load(c.a||lineId(pv,c.ln-1))));let t=A.ctx.currentTime+.4;
  for(let j=0;j<bs.length;j++){const h=A.playBuf(bs[j],{when:t});reps++;const e=root.querySelector('[data-j="'+j+'"]');if(!await stage.at(t))return;e.classList.add('on');await h.end;if(stage.aborted)return;e.classList.remove('on');e.classList.add('was');t=A.ctx.currentTime+.6}
  go.classList.remove('lock');await new Promise(r=>{go.onclick=r;stage.wait(1e5).then(r)});if(stage.aborted)return;return {ok:true,reps}}
 finally{W.classList.remove('auOn')}}});
})();
