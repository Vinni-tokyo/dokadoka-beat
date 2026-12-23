/* 특별 권 · 광고로 배우는 일본어
   한 장 = ① 광고 그냥 보기 → ② 말 배우기(문장마다: 새 말 소개 → 낱말 익히기 + 소리 내어 보기 → 리듬 따라 말하기) → ③ 광고 다시 보기 → ④ 내가 해 보기
   · 영상은 유튜브 공식 삽입 재생기로만 틂. 재생기 위엔 아무것도 없음 · 배운 말은 재생기 바깥 아래 칸에서 켜짐 · 우리 소리는 재생기를 없앤 뒤에만
   · 배우는 판은 라이브 무대 판(cut · words · rally · role)을 LIVE._runMod 로 그대로 부름
   · 저장 = 이 폰 localStorage 'dkbeat.ad.prog' {v:1, c:{장:{v1,s:{문장:1},v2,t:{문장:1}}}, d:{날짜:{hear,say,tap}}, how} · 못 써도 판은 돎 */
(function(){'use strict';
const AD_SHOW='all';   /* ← 켤 장(한 줄 설정): 전체 = 'all' · 공개 후보만 = [3,4,5,7,8,9,10] */
const L=window.LIVE,$=id=>document.getElementById(id),esc=L.esc,Q=new URLSearchParams(location.search),KEY='dkbeat.ad.prog';
if(/[?&]reset=1/.test(((performance.getEntriesByType('navigation')[0])||{}).name||''))try{localStorage.removeItem(KEY)}catch(e){}
const CHS=()=>AD_SHOW==='all'?L.adCh:L.adCh.filter(c=>AD_SHOW.includes(c.n));
let P={v:1,c:{},d:{},how:0};try{const v=JSON.parse(localStorage.getItem(KEY));if(v&&v.v===1&&v.c&&v.d)P=v}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(P))}catch(e){}};
const pg=c=>{const x=P.c[c.n]||(P.c[c.n]={});x.s=x.s||{};x.t=x.t||{};return x};
const cnt=r=>{const t=L.today(),d=P.d[t]||(P.d[t]={hear:0,say:0,tap:0});for(const k in r)d[k]+=r[k]||0;save()};
const left=c=>c.s.filter(s=>!pg(c).s[s.k]),todo=c=>c.s.filter(s=>!pg(c).t[s.k]);
const stepOf=c=>{const p=pg(c);return !p.v1?'v1':left(c).length?'learn':!p.v2?'v2':todo(c).length?'try':'done'};
const begun=c=>{const p=P.c[c.n];return !!p&&!!(p.v1||Object.keys(p.s||{}).length||p.v2||Object.keys(p.t||{}).length)};
const secOf=s=>25+30+20*Math.min(3,(L.item(s.k).w||[]).length)+(L.rallySec?L.rallySec(s.k):60),mins=n=>'약 '+Math.max(1,Math.round(n/60))+'분';

/* ── 광고 목록(「골라서 하기」 · 광고 탭) ── 잠금 없음 */
function list(box,cntEl){const A=CHS(),all=A.flatMap(c=>c.s);cntEl.textContent='익힌 말 '+A.reduce((a,c)=>a+c.s.length-left(c).length,0)+'/'+all.length;
 const now=A.find(c=>begun(c)&&stepOf(c)!=='done')||A.slice(A.reduce((a,c,i)=>stepOf(c)==='done'?i+1:a,0)).concat(A).find(c=>stepOf(c)!=='done')||A[0];
 box.innerHTML='<button type="button" class="adHero" data-c="'+now.n+'"><small>광고로 배우는 일본어</small><b>'+esc(now.t)+'</b><em>'+(begun(now)&&stepOf(now)!=='done'?'이어서 하기 ›':'▶ 광고 보기')+'</em></button>'
  +A.map((c,j)=>{const st=stepOf(c),n=c.s.length;return '<button type="button" class="adRow'+(st==='done'?' dn':'')+'" data-c="'+c.n+'"><i>'+(j+1)+'</i><span><b>'+esc(c.t)+'</b><small>말 '+n+'개 · '+mins(c.s.reduce((a,s)=>a+secOf(s),0)+c.sec*2+n*20)+'</small></span><u>'+(st==='done'?'✓':c.s.map(s=>'<s class="'+(pg(c).s[s.k]?'on':'')+'"></s>').join(''))+'</u></button>'}).join('');
 box.onscroll=null}
document.addEventListener('click',e=>{const b=e.target.closest('#pkBody [data-c]');if(!b)return;const c=CHS().find(x=>x.n===+b.dataset.c);begun(c)?chap(c):video(c,1)});

/* ── 장 화면: 네 칸 · 큰 단추 하나 = 다음 할 일 ── 문장 하나가 끝날 때마다 여기로 돌아와 쉬거나 이어 감 */
const inAd=()=>!!(history.state&&history.state.ad);let NOW=null,SKIP=false;
const enter=c=>{NOW=c;if(!inAd())try{history.pushState({ad:1},'')}catch(e){}};
const toList=()=>{stop();if(inAd()){SKIP=true;history.back()}L.pick.open(4)};
addEventListener('popstate',e=>{if(SKIP){SKIP=false;e.stopImmediatePropagation();return}const on=document.querySelector('.scr.on'),id=on&&on.id;if(!NOW||!/^(adv|adc|play|gate)$/.test(id))return;
 if(id==='adv'){e.stopImmediatePropagation();stop();begun(NOW)?chap(NOW):L.pick.open(4)}
 else if(id==='adc'){e.stopImmediatePropagation();L.pick.open(4)}
 else if(RUN){e.stopImmediatePropagation();enter(NOW);if(L._cur)L._cur.abort()}});
let RUN=false;const mod=async(...a)=>{RUN=true;try{return await L._runMod(...a)}finally{RUN=false}};
const NAME={v1:'광고 그냥 보기',learn:'말 배우기',v2:'광고 다시 보기',try:'내가 해 보기'};
function chap(c,head){enter(c);const p=pg(c),st=stepOf(c),d=P.d[L.today()]||{hear:0,say:0};stop();$('acT').textContent=c.t;
 const row=(k,ok,sub)=>'<button type="button" class="acR'+(ok?' ok':'')+(k===st?' now':'')+'" data-s="'+k+'"><i>'+(ok?'✓':{v1:1,learn:2,v2:3,try:4}[k])+'</i><span><b>'+NAME[k]+'</b>'+(sub||'')+'</span></button>';
 const lf=left(c),td=todo(c);
 $('acBody').innerHTML=(head||st==='done'?'<p class="acHd">'+(head||'다 했어요')+'</p>':'')
  +row('v1',p.v1===1)+row('learn',!lf.length,c.s.map(s=>'<small data-k="'+s.k+'" class="'+(p.s[s.k]?'on':'')+'">'+(p.s[s.k]?'✓ <b class="jp" lang="ja">'+esc(s.jp)+'</b> ':'')+esc(s.ko)+'</small>').join(''))+row('v2',p.v2===1)+row('try',!td.length)
  +(st==='done'||head?'<p class="acRep">오늘 반복 <b>'+(d.hear+d.say)+'</b>번 <small>들은 말 '+d.hear+' · 따라 한 말 '+d.say+'</small></p>':'');
 const nx=CHS()[CHS().indexOf(c)+1]||null;
 $('acGo').innerHTML=st==='v1'?'▶ 광고 그냥 보기 <small>'+c.sec+'초</small>':st==='learn'?(lf.length===c.s.length?'말 배우기':'다음 말 배우기')+' <small>'+mins(secOf(lf[0]))+'</small>':st==='v2'?'▶ 광고 다시 보기 <small>'+c.sec+'초</small>':st==='try'?'내가 해 보기 <small>말 '+td.length+'개</small>':nx?'다음 광고 · '+esc(nx.t)+' ›':'광고 목록 ›';
 $('acGo').onclick=()=>st==='done'?(nx?(begun(nx)?chap(nx):video(nx,1)):toList()):go(c,st);
 $('acBody').onclick=e=>{const k=e.target.closest('[data-k]'),b=e.target.closest('[data-s]');if(k)learn(c,c.s.find(s=>s.k===k.dataset.k));else if(b)go(c,b.dataset.s)};
 $('acRest').textContent=st==='done'?'목록으로':'쉬기 · 여기부터 이어져요';$('acX').onclick=$('acRest').onclick=toList;L._ad.show('adc')}
const go=(c,s)=>s==='v1'?video(c,1):s==='v2'?video(c,2):s==='learn'?learn(c,left(c)[0]||c.s[0]):tryIt(c);

/* ── 배우기: 문장 하나 = 판 셋(예전 판 그대로 · 문장 하나만) ── */
const NM=['새 말 소개','낱말 익히기','리듬 따라 말하기'];
async function learn(c,s){const k=s.k,again=!!pg(c).s[k],pilot={words:true,calm:true,intro3:true,flow:true};
 const o=x=>Object.assign({key:k,item:L.item(k),sent:L.sent(k),prev:[],day:1,pilot,single:true},x),m=i=>({scene:c.t,i,n:3,names:NM});
 let r=await mod('cut',o({mode:'cut',words:'words'}),m(0));if(!r)return chap(c);
 r=await mod('words',o({mode:'words'}),m(1));if(!r)return chap(c);
 {const w=r.words||{},a=w.rec||{},b=w.say||{};cnt({hear:r.reps,say:(a.n||0)-(a.quiet||0)+(b.n||0)-(b.quiet||0)})}
 const how=P.how<2;if(how){P.how++;save()}else await L._ad.cue(NM[2]);
 r=await mod('rally',o({mode:'practice',how}),m(2));if(!r)return chap(c);
 const n=Math.max(0,(r.sayAlong||0)-(r.sayPa||0));cnt({hear:r.reps,say:n,tap:r.taps});
 pg(c).s[k]=1;save();chap(c,again?'한 번 더 익혔어요':'「'+esc(s.ko)+'」 익혔어요')}

/* ── 내가 해 보기: 우리 목소리 상대 → 내 차례. 받아 주는 말이 자료에 없는 장(1장)은 뜻만 보고 내가 말함 ── */
async function tryIt(c){const a=todo(c).length?todo(c):c.s,G=[...new Set(a.map(s=>s.me))].map(m=>a.filter(s=>s.me===m));let r=null;
 for(let i=0;i<G.length;i++){await L._ad.cue(i?'이번엔 내가 '+G[i][0].me:NAME.try);const k=G[i][0].r;
  r=await mod('role',{key:k,item:L.item(k),sent:L.sent(k),prev:[],pilot:{},ad:G[i],onBar(s,row){pg(c).t[s.k]=1;cnt({say:row&&row.spoke?1:0})}},{scene:c.t,i,n:G.length,names:G.map(g=>g[0].me)});
  if(!r)break;cnt({hear:r.heard})}
 chap(c,r&&!todo(c).length?'끝까지 했어요':'')}

/* ── 영상 ── */
let YTP=null,PL=null,TM=0,WD=0,TOK=0;
/* ① 그냥 보기: 재생기의 자막 기능만 끔(재생기 공개 기능 · 영상에 박힌 글자는 그대로 · 안 되면 자막이 보일 뿐) */
const noCC=p=>{try{p.unloadModule('captions')}catch(e){}};
const api=()=>YTP||(YTP=new Promise((ok,no)=>{if(window.YT&&YT.Player)return ok();window.onYouTubeIframeAPIReady=ok;const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.onerror=()=>{s.remove();no(new Error('api'))};document.head.append(s)}).catch(e=>{YTP=null;throw e}));
function stop(){TOK++;clearInterval(TM);clearTimeout(WD);if(PL){try{PL.destroy()}catch(e){}PL=null}$('avBox').innerHTML=''}
function video(c,mode){stop();const my=TOK,p=pg(c),two=mode===2,next=()=>{const w=two?'v2':'v1';p[w]=ended||p[w]===1?1:2;save();stop();const st=stepOf(c);if(st===(two?'try':'learn'))go(c,st);else chap(c)};   /* 1 = 끝까지 봄 · 2 = 건너뜀(✓ 없음) */   /* 재생기를 없애고 나서야 우리 소리 */
 const nextT=two?'내가 해 보기':'말 배우기';let ended=false;
 $('avT').textContent=two?'다시 보기 · 아는 말이 들리나요?':'먼저 그냥 봐요';
 $('avLow').innerHTML=(two?'<div class="avL">'+c.s.map((s,i)=>'<div class="avS" data-i="'+i+'"><b class="jp" lang="ja">'+esc(s.jp)+'</b><span>'+esc(s.snd)+'</span><em>'+esc(s.ko)+'</em><i></i></div>').join('')+'</div>':'<p class="avQ">못 알아들어도 괜찮아요</p>')+'<p class="avE" id="avE" hidden></p><button type="button" class="btnSub" id="avN">'+(two?'건너뛰기 ›':'건너뛰고 말 배우기 ›')+'</button>';
 $('avN').onclick=next;$('avX').onclick=()=>{stop();begun(c)?chap(c):toList()};enter(c);L._ad.show('adv');
 const main=t=>{const b=$('avN');b.className='btnMain';b.textContent=t};
 const fail=()=>{if(my!==TOK)return;clearTimeout(WD);clearInterval(TM);if(PL){try{PL.destroy()}catch(e){}PL=null}$('avBox').innerHTML='<div class="avF"><p>영상을 못 열었어요</p><button type="button" class="lnkB">다시 열기</button></div>';$('avBox').querySelector('button').onclick=()=>video(c,mode);{const e=$('avE');if(e)e.hidden=true}const q=$('avLow').querySelector('.avQ');if(q)q.hidden=true;main(two?'영상 없이 · 내가 해 보기 ›':'말부터 배우기 ›')};
 const slow=on=>{const e=$('avE');if(!e||my!==TOK)return;e.hidden=!on;e.textContent='영상이 끊겨요 · 넘어가도 돼요'};
 $('avBox').innerHTML='<div id="avP"></div>';WD=setTimeout(()=>{const e=$('avE');if(my===TOK&&e){e.textContent='영상을 불러오고 있어요…';e.hidden=false}WD=setTimeout(fail,9500)},2500);
 if(navigator.onLine===false){fail();return}
 api().then(()=>{if(my!==TOK)return;
  PL=new YT.Player('avP',{host:'https://www.youtube-nocookie.com',videoId:c.v,width:'100%',height:'100%',playerVars:{playsinline:1,rel:0,autoplay:1,origin:location.origin,hl:'ko'},events:{
   onReady(e){if(my!==TOK)return;clearTimeout(WD);slow(false);if(!two)noCC(e.target);L._dbg.adv={ready:true,st:-1}},
   onError(e){if(L._dbg)L._dbg.adv={err:e.data};fail()},
   onStateChange(e){if(my!==TOK)return;(L._dbg.adv=L._dbg.adv||{}).st=e.data;clearTimeout(WD);slow(false);if(!two&&e.data===1)noCC(e.target);
    if(e.data===3)WD=setTimeout(()=>slow(true),10000);
    if(e.data===0&&!ended){ended=true;const q=$('avLow').querySelector('.avQ');if(q)q.textContent=c.tip||'이제 광고에 나온 말 '+c.s.length+'개를 배워요';main(nextT+' ›')}}}})}).catch(fail);
 if(two)TM=setInterval(()=>{let t=-1,run=false;try{const s=PL.getPlayerState();run=s===1||s===2;t=PL.getCurrentTime()}catch(e){}lit(c,run?t:-1)},150)}
/* 배운 말 켜기: 시각을 확인한 말 = 앞뒤 0.3초 「지금 나와요」 · 어림뿐인 말 = 앞뒤 1.2초 「이쯤 나와요」 · 확인 못 한 말(1장 お先です) = 켜지 않고 그대로 적음 */
function lit(c,t){for(const e of document.querySelectorAll('.avS')){const s=c.s[+e.dataset.i],g=s.exact?.3:1.2,on=!s.unsure&&t>=s.a-g&&t<=s.b+g,i=e.lastChild,w=s.unsure?'나오는 때는 아직 몰라요':on?(s.exact?'지금 나와요':'이쯤 나와요'):'';
 e.classList.toggle('on',on);if(on)e.classList.add('was');if(i.textContent!==w)i.textContent=w}}
L.ad={list,chap:n=>chap(L.adCh.find(c=>c.n===n)),video:(n,m)=>video(L.adCh.find(c=>c.n===n),m),learn:(n,i)=>learn(L.adCh.find(c=>c.n===n),L.adCh.find(c=>c.n===n).s[i]),tryIt:n=>tryIt(L.adCh.find(c=>c.n===n)),lit:(n,t)=>lit(L.adCh.find(c=>c.n===n),t),get prog(){return P},get player(){return PL}};
})();
