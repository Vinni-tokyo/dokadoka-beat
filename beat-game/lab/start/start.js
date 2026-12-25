(()=>{'use strict';
const Q=new URLSearchParams(location.search),$=id=>document.getElementById(id),KEY='dkbeat.start';
const read=k=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch(e){return {}}};
const ST=read(KEY),save=()=>{try{localStorage.setItem(KEY,JSON.stringify(ST))}catch(e){}};
const ok=u=>u==='ko'||u==='ja';
if(ok(Q.get('ui')))ST.ui=Q.get('ui');
let UI=ok(ST.ui)?ST.ui:/^ja/i.test(navigator.language||'')?'ja':'ko';
const n=o=>Object.keys(o||{}).length;
/* 한 번이라도 배운 적이 있는가(각 앱의 기록을 읽기만) */
const APP={
 ja:{href:()=>'../live/index.html',on:()=>{const v=read('dkbeat.lab.live');return n(v.s)+n(v.days)>0}},
 en:{href:()=>'../live_en_adv/index.html'+(ST.pick?'?ui='+UI:''),on:()=>n(read('dkbeat.en.adv').sd)>0},
 ko:{href:()=>'../live_ko/index.html',on:()=>n(read('dkbeat.ko.live').runs)>0},
 hj:{href:()=>'../../hanja/live/index.html?from=start',on:()=>{const v=read('dkbeat.seal');return n(v.c)>0||!!(v.hj&&v.hj.since)}}};   /* 천자문 · 돌아오는 단추는 그쪽 화면이 가짐 */
const ORD=['ko','ja','hj','en'];   /* 12-25 사용자가 정한 순서 · 하던 카드도 자리를 안 옮김 */
const T={
 ko:{logo:'도카도카 비트',ask:'무엇을 배울까요?',go:'시작',cont:'이어서 하기',ui:'설명',sub:'박에 맞춰 듣고, 따라 말해요',
  ja:['일본어','도쿄 첫날 밤','처음이어도 괜찮아요'],en:['영어','시애틀 석 달째','원어민 빠르기 · 상급'],ko:['한국어','서울 첫날 밤','설명이 일본어로 나와요',1],hj:['한자','천자문','천자문 첫 글자부터']},
 ja:{logo:'ドカドカビート',ask:'何を学びますか？',go:'はじめる',cont:'つづきから',ui:'説明',sub:'ビートに合わせて聞いて、話そう',
  ja:['日本語','東京、最初の夜','説明は韓国語です',1],en:['英語','シアトル、3か月目','ネイティブの速さ · 上級'],ko:['韓国語','ソウル、最初の夜','はじめてでもOK'],hj:['漢字','千字文','千字文 · 説明は韓国語です',1]}};
/* 도시 밤 그림(직접 그림): 달 + 건물 + 그 도시의 탑 */
const art=(moon,town,tower)=>'<svg viewBox="0 0 190 160" preserveAspectRatio="xMaxYMax meet" aria-hidden="true"><circle cx="'+moon+'" cy="34" r="11" fill="#fff" opacity=".85"/><path d="'+town+'" fill="#0b0b10" opacity=".55"/>'+tower+'</svg>';
const ART={
 ja:art(66,'M20 160v-26h20v-16h18v22h16v-34h20v28h52v-20h16v14h28v32z','<g fill="none" stroke="#ff8a6b" stroke-width="3" stroke-linejoin="round"><path d="M128 22v22M128 44l-7 40-15 76M128 44l7 40 15 76M121 84h14M116 112h24M109 140h38M121 84l19 28-31 28M135 84l-19 28 31 28"/></g><rect x="119" y="80" width="18" height="7" rx="2" fill="#ffd9c9"/>'),
 en:art(74,'M10 160v-20h22v-24h18v14h22v-26h18v36h58v-26h18v16h24v30z','<g fill="#bfe3f5"><path d="M126 18h3v24h-3z"/><path d="M108 56q19-22 39 0z"/><rect x="98" y="56" width="59" height="6" rx="3"/><path d="M110 64h35l-8 7h-19z"/></g><path d="M119 71q8 44-9 89M136 71q-8 44 9 89M127.500 71v89M118 118h19" fill="none" stroke="#bfe3f5" stroke-width="3"/>'),
 ko:art(70,'M0 160q60-10 92-36 36-26 70-2 20 14 28 20v18z','<g fill="#e3c4f2"><path d="M126.500 14h3v32h-3z"/><rect x="121" y="44" width="14" height="8" rx="2"/><path d="M113 54h30l-4 16h-22z"/><rect x="117" y="72" width="22" height="5" rx="2"/><path d="M122 77h12l3 38h-18z"/></g>'),
 hj:art(60,'M0 160v-14q40-34 76-14 30-30 62-8 28-12 52 6v30z','<path d="M98 40h62M90 74h78M129 40v34q-6 34-42 54M129 74q8 34 44 54" fill="none" stroke="#f3dfb4" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>')};   /* 하늘 천 */
function draw(){const t=T[UI];document.documentElement.lang=UI;document.title=$('logo').textContent=t.logo;$('ask').textContent=t.ask;$('uiL').textContent=t.ui;$('inT').textContent=t.logo;$('inS').textContent=t.sub;
 $('ui').value=UI;
 if(ST.go&&APP[ST.go].on()){ST.last=ST.go;delete ST.go;save()}   /* 구경만 한 언어는 「이어서」가 되지 않음 */
 const began=ORD.filter(k=>APP[k].on()),last=began.includes(ST.last)?ST.last:began[0];
 $('cards').innerHTML=ORD.map(k=>'<a class="card '+k+(k===last?' last':'')+'" data-k="'+k+'" href="'+APP[k].href()+'">'+ART[k]+'<b class="nm">'+t[k][0]+'</b>'+(began.includes(k)?'<span class="pl">'+t[k][1]:'<span class="nt'+(t[k][3]?' up':'')+'">'+t[k][2])+'</span><span class="go">'+(began.includes(k)?t.cont:t.go)+' ›</span></a>').join('')}
$('ui').onchange=e=>{UI=ST.ui=e.target.value;ST.pick=1;save();draw()};   /* pick = 여기서 새로 고름 → 영어 앱에 한 번 알려 줌 */
$('cards').onclick=e=>{const a=e.target.closest('.card');if(a){ST.go=a.dataset.k;if(ST.go==='en')delete ST.pick;save()}};
window.dkBack=()=>'exit';   /* 설치형 앱: 첫 홈에서 뒤로 = 앱 닫기 */
addEventListener('pageshow',e=>{if(e.persisted)draw()});   /* 앱에서 뒤로 오면 「이어서」를 새로 */
draw();

/* 인트로 */
const qi=Q.get('intro'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
if(qi==='1'||qi!=='0'&&!ST.seen&&!calm){const I=$('intro');I.hidden=false;
 const B=500,G=300,s=I.querySelector('.stage'),all=[];                       /* 한 박 · 첫 착지까지 */
 const an=(el,k,o)=>{const a=el.animate(k,Object.assign({fill:'both'},o));all.push(a);return a};
 const P=[[-60,60],[41,124],[161,94],[281,64],[400,-140]],ball=s.querySelector('.ball');
 for(let i=0;i<4;i++){const [x0,y0]=P[i],[x1,y1]=P[i+1],h=i?44:20,k=[];for(let j=0;j<=16;j++){const u=j/16;k.push({transform:'translate('+(x0+(x1-x0)*u)+'px,'+(y0+(y1-y0)*u-4*h*u*(1-u))+'px)'})}
  an(ball,k,{delay:i?G+(i-1)*B:0,duration:i?B:G,fill:i?'forwards':'both'})}
 s.querySelectorAll('.cl').forEach((c,i)=>{const d=G+i*B;
  an(c.querySelector('span'),[{opacity:0},{opacity:1}],{delay:d,duration:90});
  an(c,[{backgroundColor:'#9d8cff2e'},{backgroundColor:'#7a66f0'}],{delay:d,duration:90});
  an(c,[{transform:'none'},{transform:'translateY(7px)'},{transform:'none'}],{delay:d,duration:260,easing:'ease-out'});
  an(c.querySelector('.coin'),[{transform:'none',opacity:1},{transform:'translateY(-38px) scale(1.15)',opacity:0}],{delay:d,duration:320,easing:'ease-out'})});
 an($('inT'),[{opacity:0,transform:'scale(.86)'},{opacity:1,transform:'scale(1.04)',offset:.6},{opacity:1,transform:'none'}],{delay:G+3*B,duration:240,easing:'ease-out'});
 an($('inS'),[{opacity:0},{opacity:1}],{delay:G+3.5*B,duration:200});
 let done=false;const end=()=>{if(done)return;done=true;ST.seen=1;save();I.classList.add('out');
  document.querySelectorAll('.card').forEach((c,i)=>c.animate([{opacity:0,transform:'translateY(28px)'},{opacity:1,transform:'none'}],{delay:i*90,duration:320,easing:'cubic-bezier(.2,.8,.3,1)',fill:'backwards'}));
  setTimeout(()=>{I.hidden=true;all.forEach(a=>a.cancel())},380)};
 I.addEventListener('click',end);setTimeout(end,G+5*B)}
})();
