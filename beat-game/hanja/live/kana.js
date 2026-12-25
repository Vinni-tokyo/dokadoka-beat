/* 한자 라이브 · 가나의 뿌리(히라가나 · 가타카나가 나온 한자) — 12-23 사용자 「어원이 되는 한자 모음도 따로 학습」
   부르기: HJ.kana.open('h'|'k')  · 주소 꼬리 ?kana=h|k 로 바로 열기 · 입구 = 골라서 「따로 익히기」(pick.js)
   자료: hanja/kana_root.json {h:[48], k:[48]} — 도구 docs cjm_tools/kana/build.py
     글자 = {k 가나, r 소리 이름(kn3_<r>.mp3), o 한자, h 훈음, a 훈음 소리 이름, n 덧말, g:[{p 한자 쪽 점열, j 이음 구간, q 가나 획 점열}], d:[안 쓰는 한자 획]}
   흐름: 표(10행) → 한 행 배우기(훈음 소리 → 한자 획이 가나로 바뀜 → 가나 소리 · 저절로 넘어감) → 맞히기(한자→가나 · 가나→한자 · 틀리면 뒤에서 한 번 더) → 행 끝 → 다음 행
   기억: localStorage dkhj.kana = {h:[끝낸 행], k:[…]} — 장부(도장)는 건드리지 않음 */
(function(){
'use strict';
const HJ=window.HJ;if(!HJ)return;
const esc=HJ.esc,S=HJ.snd,KEY='dkhj.kana';
(()=>{const l=document.createElement('link');l.rel='stylesheet';l.href='hanja/live/kana.css?v=2';document.head.appendChild(l)})();
const NM={h:'히라가나',k:'가타카나'},ROWS=[5,5,5,5,5,5,5,3,5,5];   /* 마지막 = わゐゑをん */
const SAME=['シツ','ソン','シン','ツソ','ぬめ','るろ','れね','わね','さち','はほ'];   /* 헷갈리는 짝은 보기에 먼저 */
const PLAY='<svg viewBox="0 0 24 24"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/></svg>',PAUSE='<svg viewBox="0 0 24 24"><rect x="6" y="4.5" width="4.2" height="15" rx="1.2" fill="currentColor"/><rect x="13.8" y="4.5" width="4.2" height="15" rx="1.2" fill="currentColor"/></svg>';
const rd=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return {}}};
const mark=(s,r)=>{const d=rd(),a=d[s]||(d[s]=[]);if(!a.includes(r))a.push(r);try{localStorage.setItem(KEY,JSON.stringify(d))}catch(e){}};
const au=n=>`hanja/audio/${n}.mp3`;
let D=null,A=null,TOK=0;   /* A = {el,s 'h'|'k',at 'map'|'learn'|'quiz'|'end',r 행,i} */
const row=(s,r)=>{let a=0;for(let i=0;i<r;i++)a+=ROWS[i];return D[s].slice(a,a+ROWS[r])};
const rowNm=(s,r)=>{const c=row(s,r)[0];return `${c.k}(${kr(c)})행`};
const kr=c=>c.k==='ん'||c.k==='ン'?'응':HJ.KR(({ゐ:'イ',ヰ:'イ',ゑ:'エ',ヱ:'エ'})[c.k]||String.fromCharCode(c.k.charCodeAt(0)+(c.k<'ァ'?0x60:0)));

/* ── 획 그림: t 0 = 한자 · 1 = 가나 · jo = 이음 진하기 · dr = 안 쓰는 획 진하기 */
const pts=(a,i,j)=>{let o='';for(let k=i;k<=j;k++)o+=(k>i?' ':'')+a[2*k].toFixed(1)+','+a[2*k+1].toFixed(1);return o};
/* 바뀌는 동안은 점 사이를 둥글게 이음(가나 획이 각져 보이지 않게) */
const soft=m=>{const n=m.length/2,f=v=>v.toFixed(1);let o=`M${f(m[0])},${f(m[1])}`;for(let i=1;i<n-1;i++)o+=`Q${f(m[2*i])},${f(m[2*i+1])} ${f((m[2*i]+m[2*i+2])/2)},${f((m[2*i+1]+m[2*i+3])/2)}`;return o+`L${f(m[2*n-2])},${f(m[2*n-1])}`};
function glyph(c,t,jo,dr,w){let h='';
 if(dr>0)for(const d of c.d)h+=`<polyline points="${pts(d,0,d.length/2-1)}" opacity="${dr}" stroke="var(--txt)"/>`;
 for(const g of c.g){const m=t?g.p.map((v,i)=>v+(g.q[i]-v)*t):g.p,n=m.length/2;
  if(jo>=1||!g.j.length)h+=t?`<path d="${soft(m)}"/>`:`<polyline points="${pts(m,0,n-1)}"/>`;
  else{let a=0;for(const j of g.j){h+=`<polyline points="${pts(m,a,j)}"/>`;if(jo>0)h+=`<polyline points="${pts(m,j,j+1)}" opacity="${jo}"/>`;a=j+1}h+=`<polyline points="${pts(m,a,n-1)}"/>`}}
 return `<svg class="gl" viewBox="0 0 109 109" stroke-width="${w||5}" aria-hidden="true">${h}</svg>`}
const han=(c,w)=>glyph(c,0,0,1,w);
/* 한자 → 가나 움직임: 남는 획이 보라색 · 안 쓰는 획이 흐려지고 이음이 생김(0.6초) → 0.7초 멈춤 → 모양이 바뀜(1초) */
function morph(box,c,ok){return new Promise(res=>{const t0=performance.now();const f=()=>{if(!ok()||!box.isConnected)return res(false);
  const x=performance.now()-t0,a=Math.min(1,x/600),u=Math.max(0,Math.min(1,(x-1300)/1000)),e=u<.5?2*u*u:1-2*(1-u)*(1-u);
  box.style.color='var(--voice)';box.innerHTML=glyph(c,e,a,u>=1?0:(1-.75*a)*(1-e),5+e*1.5);
  if(u>=1)return res(true);requestAnimationFrame(f)};f()})}

const flow=()=>{const my=++TOK;return ()=>!!A&&TOK===my};
const halt=()=>{TOK++;S.stop()};
const frame=(t,r,b)=>{A.el.innerHTML=`<div class="kTop"><button class="x" aria-label="뒤로">✕</button><span>${esc(t)}</span><span class="r">${esc(r||'')}</span></div>${b}`;A.el.querySelector('.x').onclick=back;return s=>A.el.querySelector(s)};
const hook=o=>{window.HL&&(window.HL.kana=A?Object.assign({at:A.at,s:A.s,r:A.r,i:A.i},o||{}):null)};

/* ── 표 */
function map(){halt();A.at='map';const s=A.s,dn=rd()[s]||[],nx=ROWS.findIndex((_,r)=>!dn.includes(r)),r0=nx<0?0:nx;
 let h='';ROWS.forEach((n,r)=>row(s,r).forEach((c,i)=>{h+=`<button data-r="${r}" data-i="${i}" class="${dn.includes(r)?'done':r===r0?'now':''}" ${n===3?`style="grid-column:${i*2+1}"`:''} aria-label="${esc(c.k)} ${esc(c.h)}">${han(c,7)}<span lang="ja">${esc(c.k)}</span></button>`}));
 const q=frame('가나의 뿌리',`${dn.length}/10행`,`<div class="seg2 kSeg">${['h','k'].map(k=>`<button data-s="${k}" class="${k===s?'on':''}">${NM[k]}</button>`).join('')}</div>
  <div class="kMap">${h}</div>
  <div class="foot"><button class="btnMain">▶ ${esc(rowNm(s,r0))} ${nx<0?'다시 하기':'배우기'}<small>약 1분</small></button><div class="kCred">획 자료 <a href="https://kanjivg.tagaini.net/" target="_blank" rel="noopener">KanjiVG</a> (CC BY-SA 3.0)</div></div>`);
 q('.kSeg').onclick=e=>{const b=e.target.closest('[data-s]');if(b){A.s=b.dataset.s;map()}};
 q('.kMap').onclick=e=>{const b=e.target.closest('[data-r]');if(b)learn(+b.dataset.r,+b.dataset.i)};
 q('.btnMain').onclick=()=>learn(r0,0);hook()}

/* ── 한 행 배우기(저절로 넘어감) */
async function learn(r,i){A.at='learn';A.r=r;A.i=i;S.ctx();const cs=row(A.s,r);let play=true;
 const q=frame(`${rowNm(A.s,r)} 배우기`,NM[A.s],`<div class="kSay"><div class="kBig"></div><div class="kLn"></div><div class="kNote"></div></div>
  <div class="kRow">${cs.map((c,j)=>`<button data-i="${j}" aria-label="${esc(c.k)}">${han(c,7)}<span lang="ja">${esc(c.k)}</span></button>`).join('')}</div>
  <div class="kCtl"><button class="playB"></button><button class="btnIn">맞혀 보기 ›</button></div>`);
 for(const c of cs){S.prefetch(au(c.a));S.prefetch(au('kn3_'+c.r))}
 const show=()=>{const c=cs[A.i];q('.kBig').style.color='';q('.kBig').innerHTML=han(c);
  q('.kLn').innerHTML=`<span>${esc(c.h)}</span><span class="t off"><span class="ar">→</span></span><span class="a t off" lang="ja">${esc(c.k)}<small lang="ko">${esc(kr(c))}</small></span>`;
  q('.kNote').textContent=c.n||'';
  A.el.querySelectorAll('.kRow button').forEach((b,j)=>{b.className=j===A.i?'on':j<A.i?'past':''});hook()};
 const btn=()=>{q('.playB').innerHTML=play?PAUSE:PLAY;q('.playB').setAttribute('aria-label',play?'멈춤':'이어서')};
 const run=async()=>{const ok=flow(),cancel=()=>!ok();S.stop();btn();
  while(ok()){const c=cs[A.i];show();const t0=performance.now();
   await S.play(au(c.a),{cancel});if(!ok())return;
   await HJ.sleep(Math.max(150,900-(performance.now()-t0)));if(!ok())return;
   if(!await morph(q('.kBig'),c,ok))return;
   A.el.querySelectorAll('.kLn .t').forEach(x=>x.classList.remove('off'));
   await S.play(au('kn3_'+c.r),{cancel});if(!ok())return;await HJ.sleep(500);if(!ok())return;
   await S.play(au('kn3_'+c.r),{cancel});if(!ok())return;await HJ.sleep(c.n?1600:800);if(!ok())return;
   if(A.i>=cs.length-1){q('.kNote').innerHTML='<b>이제 맞혀 봐요</b>';await HJ.sleep(1300);if(!ok())return;return quiz(r)}
   A.i++}};
 q('.playB').onclick=()=>{S.ctx();play=!play;if(play)run();else{halt();btn()}};
 q('.kRow').onclick=e=>{const b=e.target.closest('[data-i]');if(b){S.ctx();A.i=+b.dataset.i;play=true;run()}};
 q('.btnIn').onclick=()=>quiz(r);
 run()}

/* ── 맞히기 */
function opts(c,cs){const all=D[A.s].filter(x=>x.k!==c.k&&x.o!==c.o),riv=all.filter(x=>SAME.some(p=>p.includes(c.k)&&p.includes(x.k))),near=HJ.shuf(cs.filter(x=>x.k!==c.k)),o=[];
 for(const x of [...HJ.shuf(riv).slice(0,1),...near,...HJ.shuf(all)])if(o.length<2&&!o.includes(x))o.push(x);
 return HJ.shuf([c,...o])}
async function quiz(r){halt();A.at='quiz';A.r=r;S.ctx();const cs=row(A.s,r),ok=flow(),cancel=()=>!ok();
 const us=HJ.shuf(cs.filter(c=>!/^지금은/.test(c.n||''))),Q=[];let done=0;   /* 안 쓰는 옛 글자는 보여 주기만 · ン 은 어원이 안 정해져 한자 쪽은 안 물음 */
 us.forEach((c,i)=>{Q.push({c,m:'k'});const o=us[(i+2)%us.length];if(o.k!=='ン')Q.push({c:o,m:'o'})});
 while(Q.length){const {c,m}=Q.shift(),op=opts(c,cs);A.i=done;
  const q=frame(`${rowNm(A.s,r)} 맞히기`,`남은 ${Q.length+1}문제`,`<div class="kSay"><div class="kBig">${m==='k'?han(c):glyph(c,1,1,0,6.5)}</div><div class="kLn">${m==='k'?esc(c.h):`<span class="a" lang="ja"><small lang="ko">${esc(kr(c))}</small></span>`}</div></div>
   <div class="kAsk">${m==='k'?`어떤 ${NM[A.s]}가 됐을까요?`:'어떤 한자에서 왔을까요?'}</div>
   <div class="kOpt">${op.map((x,j)=>`<button data-j="${j}">${m==='k'?`<span lang="ja">${esc(x.k)}</span>`:`${han(x)}<small>${esc(x.h)}</small>`}</button>`).join('')}</div>`);
  if(m==='o')q('.kBig').style.color='var(--voice)';
  hook({ans:op.indexOf(c),m});
  if(m==='k')S.play(au(c.a),{cancel});else S.play(au('kn3_'+c.r),{cancel});
  const miss=await new Promise(res=>{let bad=0;q('.kOpt').onclick=e=>{const b=e.target.closest('[data-j]');if(!b||b.classList.contains('no'))return;
    if(op[+b.dataset.j]===c){b.classList.add('ok');q('.kOpt').onclick=null;HJ.SFX.ok();HJ.vib(12);res(bad)}else{bad=1;q('.kAsk').textContent='뒤에서 한 번 더 나와요';b.classList.add('no');HJ.SFX.ng();HJ.vib([20,40,20])}}});
  if(!ok())return;
  if(m==='o'){q('.kBig').style.color='';q('.kBig').innerHTML=han(c);await HJ.sleep(250);if(!ok())return}
  if(!await morph(q('.kBig'),c,ok))return;
  await S.play(au('kn3_'+c.r),{cancel});if(!ok())return;await HJ.sleep(450);if(!ok())return;
  if(miss)Q.push({c,m});else done++}
 end(r)}

/* ── 행 끝 */
function end(r){mark(A.s,r);halt();A.at='end';const cs=row(A.s,r),dn=rd()[A.s]||[],nx=ROWS.map((_,i)=>(r+1+i)%10).find(x=>!dn.includes(x));
 const q=frame(NM[A.s],`${dn.length}/10행`,`<div class="kEnd"><h2>${esc(rowNm(A.s,r))} 다 맞혔어요</h2>${cs.map(c=>`<div>${han(c)}<span class="ar">→</span><span lang="ja">${esc(c.k)}</span><em>${esc(kr(c))}</em><small>${esc(c.h)}</small></div>`).join('')}</div>
  <div class="foot"><button class="btnMain">${nx==null?'표로 가기':`▶ ${esc(rowNm(A.s,nx))} 배우기<small>약 1분</small>`}</button>${nx==null?'':'<button class="lnk"><u>표로 가기</u></button>'}</div>`);
 q('.btnMain').onclick=()=>nx==null?map():learn(nx,0);if(q('.lnk'))q('.lnk').onclick=map;hook()}

function back(){if(!A)return;if(A.at==='map')close();else map()}
function close(){if(!A)return;halt();A.el.remove();A=null;hook()}
async function open(s){if(A)close();S.ctx();const el=document.createElement('div');el.id='kana';el.setAttribute('role','dialog');el.setAttribute('aria-label','가나의 뿌리');document.body.appendChild(el);
 const me=A={el,s:s==='k'?'k':'h',at:'map',r:0,i:0};D=D||await HJ.getJ('hanja/kana_root.json');if(A!==me)return;
 if(!D){frame('가나의 뿌리','','<div class="kSay">인터넷이 끊겨서 못 열었어요</div>');return}
 map()}
window.addEventListener('keydown',e=>{if(!A)return;e.stopPropagation();if(e.key==='Escape'){e.preventDefault();back()}
 else if(A.at==='quiz'&&/^[1-3]$/.test(e.key)){const b=A.el.querySelector(`.kOpt [data-j="${e.key-1}"]`);if(b)b.click()}},true);
HJ.kana={open,close,back,get state(){return A&&{at:A.at,s:A.s,r:A.r,i:A.i}}};
const k0=HJ.Q.get('kana');if(k0&&!HJ.SHOT)open(k0);
})();
