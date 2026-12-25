/* 한자 라이브 · 공통(자료 · 소리 · 화면 넘김 · 다음 할 일) — 12-22 천자문 세션
   화면 파일: home.js(홈 · 첫 실행 · 권 끝) · pick.js(골라서 · 따로 익히기) · rec.js(내 기록 · 설정) · shell.js(판 껍데기 · 간지 · 결과)
   판 파일: g_meet.js · g_snd.js · g_tap.js(1버튼 틀) + g_mean.js · g_read.js · g_write.js · 장부 ledger.js
   주소 꼬리: ?home=1(첫 화면 건너뜀) · ?reset=1(장부 비움 · 시험) · ?shot=장면(메모리 장부 · 시험 사진)
   소리: AudioContext 하나 · 원어민 파일 그대로(속도 손대지 않음) · 없는 파일은 조용히 넘어감 · 시계는 ac.currentTime

   ══ 판 모듈 등록 규칙(g_meet · g_snd · g_mean · g_read · g_write 모두 같음) ══
   파일: hanja/live/g_<이름>.js · index.html 이 <script> 로 읽음(파일이 없으면 그 판 줄은 골라서 · 순서에서 저절로 숨김).
   등록: HJ.games.<이름> = async function(ctx){ … return res }   (예: HJ.games.write)
   받는 것 ctx:
     ctx.el        판 창(.win · 비어 있음) — 모듈이 innerHTML 로 그 안을 다 그림(라이브 껍데기 꼴: .say · .band · .hands 등 live.css 의 class 를 씀)
     ctx.chars     이 쌍 글자 8개(2권 마지막 단계는 6개) · 글자 = 자료 그대로 {id,k,hun,eum,hun_std,ja:{on,kun,word},ko_words,strokes,radical,vol,day}
     ctx.vol · ctx.day · ctx.pair   권(1|2) · 단계 · 쌍(0|1)
     ctx.alive()   false 면 ✕ 로 나감 → 모듈은 곧바로 return(그때 돌려준 값은 안 씀)
     ctx.nm(글)    맨 위 진행 줄 오른쪽 글(「쓰기 · 1/3」)
     ctx.seal(id,k) 도장 찍기(k = snd|mean|hun|on|write) → 새로 찍혔으면 true · 장부 저장 · 결과 「새 도장」에 셈
     ctx.q(o)      문제 하나 끝날 때 한 번: {ok:맞음, first:첫 시도였나, cycle1:첫 바퀴였나(1버튼), pts:점수} → 결과 ★ · 점수 셈
     ctx.stamp(el,글) 「쿵」 도장 그림(el = 그 판 .stamp 요소) · ctx.flash() 창 연두 번쩍 180ms · ctx.good() / ctx.bad() 맞힘·틀림 소리+진동(§4 값)
     ctx.kj(c)     두 소리(한국 훈음 → 0.22초 → 일본 음독 · 들은 두 소리 셈) → Promise · ctx.play(주소) 파일 하나
     ctx.snd       HJ.snd(kAu(c) · jAu(c) · load · play · stop · ctx()) · HJ.SFX · HJ.vib · HJ.he(c) · HJ.on(c) · HJ.KR(가나)
     ctx.strokes() 이 단계 획 자료 Promise → {글자:[path d…]}(1권 hanja/strokes/dNN.json · 2권 eNNN.json · 없으면 {})
     ctx.shot      장면 고정(?shot=) 중이면 장면 이름 · 아니면 ''(소리·저장 없이 한 장면에서 멈춰 그리기)
   돌려주는 것 res: {n:문제 수, ok:도장 받은 수, chip:'쓰기 도장 2/3'(다음 간지 위 칩 글)} — 판을 끝까지 했을 때만 return.
   끝내기: 모듈은 화면을 넘기지 않는다(간지 · 결과 · 홈은 shell.js 가 함). 저절로 넘김은 판 안 문제 사이만(맞힘 1.0초 · 틀림 1.6초).
   키: 판 안 1버튼은 Space/F, 고르기 1~4 — 모듈이 ctx.key = e=>{…; return true} 를 넣으면 shell 이 keydown 을 넘겨 줌. */
(function(){
'use strict';
const HJ=window.HJ=window.HJ||{};
window.HL=window.HL||{at:'',HJ};   /* 시험 고리: 지금 화면(at) · 문제(q) · 판(R) · 결과(result) · 1버튼 기록(tapLog) */
const $=HJ.$=id=>document.getElementById(id);
HJ.Q=new URLSearchParams(location.search);
HJ.SHOT=HJ.Q.get('shot')||'';
HJ.esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
HJ.sleep=ms=>new Promise(r=>setTimeout(r,ms));
HJ.shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=HJ.esc;

/* ── 권 */
HJ.VOL={1:{n:63,total:1000,name:'천자문',file:'cjm',pw:'쌍',pre:'c',long:'1권 · 천자문'},
        2:{n:93,total:1478,name:'교육·상용',file:'ext',pw:'묶음',pre:'e',long:'2권 · 교육·상용 한자'}};
/* 12-24 상품화: 셋째 길 = JLPT N5·N4 순서(글자는 1·2권 카드 그대로 · 차례 path.js · 도장도 글자마다라 이어짐 · 큰 글자는 일본 글자 国, 한국 글자 國은 alt) */
HJ.VOL[1].tag='1권';HJ.VOL[2].tag='2권';if(HJ.PATH)HJ.VOL[3]={n:Math.ceil(HJ.PATH.ids.length/16),total:HJ.PATH.ids.length,name:'N5·N4',tag:'JLPT',pw:'묶음',secs:HJ.PATH.secs};
HJ.vols=()=>HJ.PATH?[3,1,2]:[1,2];
HJ.pathCh=c=>{const f=HJ.PATH&&HJ.PATH.form[c.id];return f?Object.assign({},c,{k:f,alt:c.k,ko0:c.k}):c};
/* 마당(골라서 지도 머리 · 바로 가기 칩) — 12-22 리드: 1권 = 10단계씩 · 2권 = 자료 경계(ext_day 1~24 중학 교육용 기초 · 25~64 고교 교육용(64 는 교육용 14자+2) · 65~93 교육용 아닌 일본 상용) */
HJ.VOL[2].secs=[{a:1,b:24,n:'중학 교육용',c:'중학'},{a:25,b:64,n:'고교 교육용',c:'고교'},{a:65,b:93,n:'일본 상용한자',c:'일본 상용'}];
HJ.secsOf=vol=>{const V=HJ.VOL[vol];if(V.secs)return V.secs;const o=[];for(let a=1;a<=V.n;a+=10){const b=Math.min(V.n,a+9);o.push({a,b,n:`${a}~${b}단계`,c:`${a}~${b}`})}return o};
HJ.pairsOf=(vol,day)=>day<HJ.VOL[vol].n||HJ.VOL[vol].total%16>8?2:1;
HJ.pairName=(vol,pi)=>(pi?'뒤 ':'앞 ')+HJ.VOL[vol].pw;
/* 단계 d 의 글자 id(자료를 안 읽고도 진도 점을 셈) */
HJ.idsOf=(vol,day,pair)=>{const V=HJ.VOL[vol],a=(day-1)*16+(pair==null?0:pair*8),n=pair==null?16:8,o=[];if(vol===3)return HJ.PATH.ids.slice(a,a+n);
 for(let i=0;i<n;i++){const k=a+i+1;if(k>V.total)break;o.push(vol===2?'e'+String(k).padStart(4,'0'):'c'+String(k).padStart(3,'0'))}return o};

/* ── 자료(단계 파일 · 한 번 읽으면 메모리) */
const DAYS={};
HJ.dayFile=(vol,d)=>`hanja/${HJ.VOL[vol].file}_day${String(d).padStart(2,'0')}.json`;
HJ.getJ=u=>fetch(u,{cache:'no-cache'}).then(r=>r.ok?r.json():null).catch(()=>null);
const srcOf=id=>[id[0]==='e'?2:1,Math.ceil(parseInt(id.slice(1),10)/16)];
const pathDay=async d=>{const ids=HJ.idsOf(3,d),Ds=await Promise.all(ids.map(id=>HJ.day(...srcOf(id)))),cs=ids.map((id,i)=>Ds[i]&&Ds[i].CH[id]).filter(Boolean).map(HJ.pathCh);
 if(cs.length<ids.length){delete DAYS['3-'+d];return null}const CH={};for(const c of cs)CH[c.id]=c;
 return {vol:3,day:d,chars:cs,CH,pairs:[0,8].filter(a=>cs[a]).map((a,i)=>({i,chars:cs.slice(a,a+8),gus:[]})),raw:{}}};
HJ.day=(vol,d)=>{const k=vol+'-'+d;if(DAYS[k])return DAYS[k];if(vol===3)return DAYS[k]=pathDay(d);
 const p=DAYS[k]=HJ.getJ(HJ.dayFile(vol,d)).then(D=>{if(!D||!D.chars){delete DAYS[k];return null}return norm(vol,d,D)});return p};
function norm(vol,d,D){
 const CH={};for(const c of D.chars){c.vol=vol;c.day=d;CH[c.id]=c}
 const gu=D.gu||[];
 const guChars=g=>{const cs=[...g.han].map(ch=>D.chars.find(c=>c.k===ch||c.alt===ch)).filter(Boolean);return cs.length===4?cs:(g.chars||[]).map(id=>CH[id]).filter(Boolean)};
 const pairs=(D.pairs||[]).map((p,i)=>{
  if(Array.isArray(p))return {i,chars:p.map(id=>CH[id]).filter(Boolean),gus:[]};
  const gus=(p.gu||[]).map(g=>typeof g==='string'?gu.find(x=>x.id===g):g).filter(Boolean);
  gus.forEach(g=>{g.cs=guChars(g)});return {i,chars:gus.flatMap(g=>g.cs),gus}});
 if(!pairs.length)pairs.push({i:0,chars:D.chars.slice(0,8),gus:[]},{i:1,chars:D.chars.slice(8,16),gus:[]});
 return {vol,day:d,chars:D.chars,CH,pairs,raw:D}}
/* 뜻 판 보기: 1권 spell_mean.json · 2권 spell_mean_ext.json(자료 담당 · 같은 꼴 · e####) — 없으면 같은 소리 다른 글자 낱말 사전(두 파일 dis 칸)으로 만듦 */
let MEANP=null;HJ.mean=()=>MEANP||(MEANP=Promise.all([HJ.getJ('hanja/spell_mean.json'),HJ.getJ('hanja/spell_mean_ext.json')]).then(([a,b])=>{
 const m=Object.assign({},a||{},b||{}),byEum={};for(const id in m){const x=m[id];if(!x||!x.dis)continue;for(const w of x.dis){const e=String(w.hun||'').split(' ').pop();if(!e)continue;(byEum[e]||(byEum[e]=[])).push(w)}}
 return {m,byEum}}));
const STK={};HJ.strokes=(vol,d)=>STK[vol+'-'+d]||(STK[vol+'-'+d]=HJ.getJ(vol===3?`hanja/strokes/p${String(d).padStart(2,'0')}.json`:vol===2?`hanja/strokes/e${String(d).padStart(3,'0')}.json`:`hanja/strokes/d${String(d).padStart(2,'0')}.json`).then(j=>(j&&j.c)||{}));
HJ.games=HJ.games||{};
let JAF=null;HJ.jaForm=()=>JAF||(JAF=HJ.getJ('hanja/ja_form.json').then(j=>(j&&j.map)||{}));
let ONP=null;HJ.onPool=()=>ONP||(ONP=HJ.getJ('hanja/on_pool.json').then(j=>(j&&j.on)||[]));

/* ── 글자 도움 */
HJ.he=c=>c.hun+' '+c.eum;
HJ.heStd=c=>c.hun_std&&c.hun_std!==c.hun?c.hun_std+' '+c.eum:null;
HJ.on=c=>{const o=c.ja&&c.ja.on;return Array.isArray(o)?o[0]||'':o||''};
HJ.jw=c=>{const w=c.ja&&c.ja.word;return w&&w.jp&&w.ko?w:null};
HJ.rule=c=>String(c.ja_rule||'').replace(/\s*\(.*$/,'');
HJ.KR=(()=>{const m={};const row=(ks,hs)=>[...ks].forEach((k,i)=>m[k]=hs[i]);   /* 가타카나 → 한글 읽기(hanja.html KR 그대로) */
 row('アイウエオ','아이우에오');row('カキクケコ','카키쿠케코');row('ガギグゲゴ','가기구게고');row('サシスセソ','사시스세소');row('ザジズゼゾ','자지즈제조');
 row('タチツテト','타치쓰테토');row('ダヂヅデド','다지즈데도');row('ナニヌネノ','나니누네노');row('ハヒフヘホ','하히후헤호');row('バビブベボ','바비부베보');
 row('パピプペポ','파피푸페포');row('マミムメモ','마미무메모');row('ヤユヨ','야유요');row('ラリルレロ','라리루레로');row('ワヲ','와오');
 const y={キ:'캬큐쿄',ギ:'갸규교',シ:'샤슈쇼',ジ:'자주조',チ:'차추초',ニ:'냐뉴뇨',ヒ:'햐휴효',ビ:'뱌뷰뵤',ピ:'퍄퓨표',ミ:'먀뮤묘',リ:'랴류료'};
 const jong=(h,j)=>{if(!h)return h;const c=h.charCodeAt(h.length-1)-0xAC00;if(c<0||c>11171||c%28)return h;return h.slice(0,-1)+String.fromCharCode(0xAC00+c+j)};
 return str=>{let o='';const a=[...String(str||'')];for(let i=0;i<a.length;i++){const k=a[i],n=a[i+1];
  if(k==='・'){o+='·';continue}if(k==='ー')continue;
  if(n&&'ャュョ'.includes(n)&&y[k]){o+=y[k]['ャュョ'.indexOf(n)];i++;continue}
  if(k==='ン'){const j=jong(o,4);o=j===o?o+'ㄴ':j;continue}
  if(k==='ッ'){const j=jong(o,19);o=j===o?o+'ㅅ':j;continue}
  o+=m[k]||k}return o}})();
/* 조사: 받침 따라 을/를 · 은/는 · 이/가 · 과/와 · 으로/로(마지막 한글 글자 기준 · 한글이 아니면 받침 없음으로) — 뜻 판(g_mean) 도 씀
   HJ.josa('하늘 천','을') → '하늘 천을' · 「」·」 같은 닫는 표가 끝에 있어도 그 앞 글자로 셈 */
HJ.josa=(w,j)=>{const s=String(w==null?'':w),t=s.replace(/[\s」』)\]>"'”’]+$/,''),c=t.charCodeAt(t.length-1)-0xAC00,has=c>=0&&c<=11171?c%28:0;
 const P={'을':['을','를'],'를':['을','를'],'은':['은','는'],'는':['은','는'],'이':['이','가'],'가':['이','가'],'과':['과','와'],'와':['과','와'],'으로':['으로','로'],'로':['으로','로']}[j];
 if(!P)return s+j;return s+(j==='으로'||j==='로'?(has&&has!==8?P[0]:P[1]):has?P[0]:P[1])};
/* 일본 낱말: 음독 낱말(ja.word_on · 자료가 넣으면) 먼저 · 아니면 ja.word · 훈독이면 kun 표시 */
const hira=s=>String(s||'').replace(/[\u30a1-\u30f6]/g,ch=>String.fromCharCode(ch.charCodeAt(0)-0x60));
const kata=s=>String(s||'').replace(/[\u3041-\u3096]/g,ch=>String.fromCharCode(ch.charCodeAt(0)+0x60));
HJ.jwOn=c=>{const ja=c.ja||{},w=ja.word_on&&ja.word_on.jp?ja.word_on:ja.word;if(!(w&&w.jp&&w.ko))return null;
 const kn=hira(w.kana),ons=(Array.isArray(ja.on)?ja.on:[ja.on]).filter(Boolean).map(hira);
 const dak=h=>{const i='かきくけこさしすせそたちつてとはひふへほ'.indexOf(h[0]);return i<0?[]:[('がぎぐげござじずぜぞだぢづでどばびぶべぼ')[i]+h.slice(1),...(i>=15?[('ぱぴぷぺぽ')[i-15]+h.slice(1)]:[])]};
 const isOn=!kn||ons.some(o=>[o,o.length>1?o.slice(0,-1)+'っ':'',...dak(o)].some(v=>v&&kn.includes(v)));
 return Object.assign({},w,{kr:HJ.KR(kata(w.kana)),kun:!isOn&&!(ja.word_on&&w===ja.word_on)})};
/* 두 소리 줄(같은 30px): 「구름 운 · ウン」 + 일본 쪽 아래 한글 읽기 */
HJ.two=(c,hideJa)=>`<span>${esc(HJ.he(c))}</span>${HJ.on(c)?`<span class="dotS">·</span><span class="ja" lang="ja">${hideJa?'?':esc(HJ.on(c))}<small>${hideJa?'&nbsp;':esc(HJ.KR(HJ.on(c)))}</small></span>`:''}`;

/* ── 소리 */
let ac=null,curSrc=null;const BUF={};
const S=HJ.snd={
 ctx(){if(HJ.SHOT)return null;if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;try{ac=new C()}catch(e){return null}}if(ac.state==='suspended')ac.resume().catch(()=>{});return ac},
 get ac(){return ac},
 running(){return !!ac&&ac.state==='running'},
 kAu:c=>c.audio||`hanja/audio/${c.id}.mp3`,
 jAu:c=>`hanja/audio/j${c.id}.mp3?v=5`,
 gAu:g=>g.audio||`hanja/audio/${g.id}.mp3`,
 /* 받아 두기: 바이트는 손짓 전에도 받아 두고, 풀기는 소리 장치가 생긴 뒤 */
 ent(u){let o=BUF[u];if(o&&!(o.fail&&Date.now()-o.t>3000))return o;   /* 없던 파일은 3초 뒤 다시 물어봄(뒤에서 만드는 중인 2권 소리) */
  o=BUF[u]={t:Date.now(),fail:false,dec:null};o.bytes=fetch(u,{cache:'no-cache'}).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null).then(a=>{if(!a)o.fail=true;return a});return o},
 prefetch(u){if(!HJ.SHOT)S.ent(u)},
 load(u){if(HJ.SHOT)return Promise.resolve(null);const o=S.ent(u);
  if(!o.dec)o.dec=o.bytes.then(a=>{if(!a)return null;const x=S.ctx();if(!x)return null;return new Promise(res=>x.decodeAudioData(a.slice(0),res,()=>res(null)))}).catch(()=>null);return o.dec},
 stop(){try{if(curSrc){curSrc.onended=null;curSrc.stop()}}catch(e){}curSrc=null},
 /* 한 파일 재생 → {played, dur, t0(오디오 시각)} · when = 오디오 시각에 예약(없으면 지금+0.03) · solo=false 면 앞 소리를 안 끊음 */
 async play(u,o){o=o||{};const buf=await S.load(u);const x=ac;if(!buf&&!HJ.SHOT&&S.ent(u).fail&&!(o.cancel&&o.cancel()))HJ.noSnd();if(!buf||!x||o.cancel&&o.cancel())return {played:false,dur:0,t0:x?x.currentTime:0};
  if(o.solo!==false)S.stop();const s=x.createBufferSource();s.buffer=buf;s.connect(x.destination);if(o.solo!==false)curSrc=s;
  const t0=Math.max(x.currentTime+.03,o.when||0);s.start(t0);if(o.count)HJ.L.heard(1);if(o.onStart)o.onStart(t0);
  return new Promise(res=>{let d=false;const f=()=>{if(d)return;d=true;res({played:true,dur:buf.duration,t0})};s.onended=f;setTimeout(f,(t0-x.currentTime+buf.duration)*1000+400)})},
 /* 두 소리: 한국 훈음 → 0.22초 → 일본 음독(hanja.html sayKJ 값) · 들은 두 소리 1번으로 셈 */
 async kj(c,o){o=o||{};const r=await S.play(S.kAu(c),{count:true,cancel:o.cancel});if(o.cancel&&o.cancel())return r;if(!HJ.on(c))return r;
  await HJ.sleep(r.played?220:0);if(o.cancel&&o.cancel())return r;if(o.onJa)o.onJa(true);const r2=await S.play(S.jAu(c),{count:!r.played,cancel:o.cancel});if(o.onJa)o.onJa(false);
  return {played:r.played||r2.played,dur:r.dur+r2.dur}},
 tone(seq,vol){const x=ac;if(HJ.SHOT||!x)return;const t0=x.currentTime+.01;for(const [f,st,du] of seq){const os=x.createOscillator(),g=x.createGain();os.type='square';os.frequency.value=f;g.gain.setValueAtTime(vol,t0+st);g.gain.exponentialRampToValueAtTime(.0005,t0+st+du);os.connect(g).connect(x.destination);os.start(t0+st);os.stop(t0+st+du+.02)}}
};
/* 12-24 소리 파일을 못 받으면 한 줄 안내(그동안은 조용히 넘어가 왜 안 들리는지 몰랐음) · 30초에 한 번 */
let nsT=0;HJ.noSnd=()=>{if(Date.now()-nsT<30000)return;nsT=Date.now();HJ.toast(navigator.onLine===false?'인터넷이 끊겨서 소리를 못 받았어요':'소리를 못 받았어요 · 인터넷을 확인해 주세요')};
HJ.toast=t=>{let e=$('hjToast');if(!e){e=document.createElement('div');e.id='hjToast';e.setAttribute('role','status');$('app').append(e)}e.textContent=t;e.classList.add('on');clearTimeout(e.t);e.t=setTimeout(()=>e.classList.remove('on'),4000)};
const st=n=>Math.pow(2,n/12);
HJ.SFX={ok:()=>S.tone([[988,0,.07],[1319,.07,.08]],.05),
 hi:k=>{const m=st(Math.min(4,k|0));S.tone([[1319*m,0,.06],[1760*m,.06,.09]],.06)},
 ng:()=>S.tone([[147,0,.12]],.04),tick:()=>S.tone([[1760,0,.04]],.03)};
HJ.vib=p=>{try{if(navigator.userActivation&&!navigator.userActivation.hasBeenActive)return;navigator.vibrate&&navigator.vibrate(p)}catch(e){}};

/* ── 화면 넘김 · 아래 띠 */
HJ.cur='';HJ.from='home';
HJ.show=id=>{const so=$('sheetOv');if(so)so.hidden=true;for(const s of document.querySelectorAll('#app>.scr'))s.hidden=s.id!==id;HJ.cur=id;window.scrollTo(0,0);document.dispatchEvent(new CustomEvent('hj:show',{detail:id}))};
const TB=[['home','오늘','<path d="M6 4l12 8-12 8z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>'],['pick','골라서','<path d="M4 6h16M4 12h16M4 18h10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'],['rec','내 기록','<path d="M5 20V11M12 20V5M19 20v-6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>']];
HJ.tabs=(el,on)=>{el.hidden=on==='home'&&HJ.L.firstDay();el.innerHTML=TB.map(([id,n,p])=>`<button data-tab="${id}" class="${on===id?'on':''}"><svg viewBox="0 0 24 24">${p}</svg>${n}</button>`).join('');
 el.onclick=e=>{const b=e.target.closest('[data-tab]');if(b)HJ.go(b.dataset.tab)}};
HJ.go=id=>{if(id==='home')HJ.home.open();else if(id==='pick')HJ.pick.open();else if(id==='rec')HJ.rec.open()};

/* ── 순서 · 다음 할 일(홈 · 결과 · 골라서가 같은 셈) */
HJ.STEPS={meet:{n:'만나기',sec:70},snd:{n:'소리',sec:60},mean:{n:'뜻',sec:50},read:{n:'읽기',sec:100},write:{n:'쓰기',sec:70}};
HJ.order=()=>['meet','snd','mean','read'].concat(HJ.L.set.write?['write']:[]).filter(k=>HJ.games[k]);   /* 판 파일이 없으면 순서에서 빠짐(g_write 는 다른 담당) */
/* 판마다 문제 수 · 걸리는 초(간지 「n문제 · 약 n초」 · 복습 단추) — 자동 기록 시간표(검수 1차) 값 */
HJ.QSEC={snd:6,mean:6,hun:5,on:5};
HJ.dur=s=>s<60?`약 ${Math.max(10,Math.round(s/10)*10)}초`:s%60<15||s%60>=45?`약 ${Math.round(s/60)}분`:`약 ${Math.floor(s/60)}분 30초`;
HJ.mins=steps=>Math.max(1,Math.round(steps.reduce((s,k)=>s+HJ.STEPS[k].sec,0)/60));
HJ.left=(vol,day,pair)=>{let p=HJ.L.pair(vol,day,pair);
 if(vol===3){const rs=HJ.idsOf(3,day,pair).map(id=>HJ.L.S.c[id]||{}),all=f=>rs.every(f);p=Object.assign({},all(r=>r.met)&&{meet:1},all(r=>r.snd)&&{snd:1},all(r=>r.mean)&&{mean:1},all(r=>r.hun&&r.on)&&{read:1},all(r=>r.write)&&{write:1},p)}   /* 1·2권에서 이미 익힌 묶음은 다시 안 시킴 */
return HJ.order().filter(k=>!p[k])};
HJ.next=()=>{const L=HJ.L,last=L.last()||{vol:1,day:1,pair:0},vol=HJ.VOL[last.vol]?last.vol:1,V=HJ.VOL[vol];
 const seq=[];for(let d=1;d<=V.n;d++)for(let p=0;p<HJ.pairsOf(vol,d);p++)seq.push([d,p]);
 let i=seq.findIndex(([d,p])=>d===last.day&&p===last.pair);if(i<0)i=0;
 for(let k=0;k<seq.length;k++){const [d,p]=seq[(i+k)%seq.length],l=HJ.left(vol,d,p);if(l.length)return {vol,day:d,pair:p,steps:l,fresh:l.length===HJ.order().length,wrap:i+k>=seq.length}}
 return {vol,day:V.n,pair:HJ.pairsOf(vol,V.n)-1,steps:[],done:true}};
/* 단계 점: ● 16자 모두 은 · ◐ 만남·도장·끝낸 판 하나라도 · ○ 아무것도 없음 · gold = 16자 모두 금 */
HJ.dayState=(vol,d)=>{const L=HJ.L,ids=HJ.idsOf(vol,d);let s=0,g=0,any=false;
 for(const id of ids){const t=L.state(id);if(t==='g'){g++;s++}else if(t==='s')s++;if(t)any=true}
 if(!any)for(let p=0;p<HJ.pairsOf(vol,d);p++)if(Object.keys(L.pair(vol,d,p)).length)any=true;
 return {st:s===ids.length?'full':any?'half':'',gold:g===ids.length}};

/* ── 시작 */
HJ.boot=()=>{
 const reset=HJ.Q.get('reset')==='1';
 HJ.L.open({mem:!!HJ.SHOT,reset});
 if(reset){const u=new URL(location.href);u.searchParams.delete('reset');history.replaceState(null,'',u)}
 document.addEventListener('keydown',e=>{if(e.repeat)return;const v=document.querySelector('#app>.scr:not([hidden])');if(!v)return;
  if(HJ.play&&HJ.play.key&&HJ.play.key(e))return;
  if(e.key==='Enter'){const b=v.querySelector('.btnMain:not([disabled])');if(b){e.preventDefault();b.click()}}});
/* 12-22 라이브 무대 「특별 권 · 천자문」에서 옴(?from=live · 탭 동안 sessionStorage 로 유지): 홈 맨 위 「‹ 라이브 무대」 · 홈에서 뒤로 = 라이브 무대 */
/* 12-25 세 언어 첫 화면(lab/start)에서 옴(?from=start): 같은 자리에 「‹ 홈」 · 홈에서 뒤로 = 첫 화면 */
 const FR={live:'lab/live/index.html',start:'lab/start/index.html?intro=0'};let fr=HJ.Q.get('from');
 try{if(FR[fr])sessionStorage.setItem('dkhj.from',fr);else fr=sessionStorage.getItem('dkhj.from')}catch(e){}
 const fl=!!FR[fr];HJ.fromLive=fr==='live';
 const toLive=()=>{location.href=FR[fr]};
 if(fl)for(const b of document.querySelectorAll('.toLive')){if(fr==='start')b.textContent='‹ 홈';b.hidden=false;b.onclick=toLive}
 {const back=()=>{const so=$('sheetOv');if(so&&!so.hidden){HJ.sheet(null);return 'done'}
   if(HJ.kana&&HJ.kana.state){HJ.kana.back();return 'done'}   /* 가나의 뿌리: 배우기 → 표 → 닫기 */
   if(HJ.auto&&HJ.auto.state){HJ.auto.close();return 'done'}   /* 자동 듣기 화면이 떠 있으면 그것만 닫음 */
   if(!$('ext').hidden){HJ.pick.close();return 'done'}
   if(HJ.cur==='home'||HJ.cur==='first'){if(!fl)return '';toLive();return 'done'}
   if(HJ.cur==='play'||HJ.cur==='gate'){HJ.play.quit();return 'done'}
   HJ.home.open();return 'done'};
  window.dkBack=back;   /* 앱(안드로이드 뒤로 단추)이 먼저 물음 · done = 여기서 처리 */
  /* 12-24 검수 🔴3: 바로 들어온 사람도 판 · 골라서에서 뒤로 = 홈 · 홈에서 뒤로 = 나감 */
  let gd=false;const arm=()=>{if(!gd){gd=true;history.pushState({hj:1},'')}};
  if(!HJ.SHOT){arm();addEventListener('popstate',()=>{gd=false;if(back())arm();else history.back()});document.addEventListener('hj:show',e=>{if(e.detail!=='home'&&e.detail!=='first')arm()})}}
 if(HJ.SHOT&&HJ.shot)return HJ.shot(HJ.SHOT);
 if(HJ.L.empty()&&HJ.Q.get('home')!=='1')HJ.home.first();else HJ.home.open()};
})();
