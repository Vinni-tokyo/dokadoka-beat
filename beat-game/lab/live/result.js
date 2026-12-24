/* 결과 카드(인사) — 인터페이스는 core.js 맨 위 주석(■ 결과 카드). 꼴은 result.css.   2026-12-17
   주인공은 「오늘 내 것이 된 말」(사용자 결정 12-17 · DAY_RULES §6 의 「큰 숫자 먼저」보다 우선):
   ① (입 판) 「통했다」 → 말 카드: 상대 말 말풍선 → 내 대답(일본어 · 읽기 · 뜻 크게 · 소리 단추 · 물결 · 「나」 물결) → 덩어리 풀이 · 쓰임 한 줄(extra.json intro.use)
      도장은 말 카드 오른쪽 위 모서리에 72/64px 「탁」(UX_SPEC §4-3 · 한 판에 한 번)
   ② 「이렇게도 말해요」(extra.json also[{jp,ko,swap}] 먼저 · 없으면 near.m + nm · 맛보기)  ③ (지난 문장이 진한 도장이 된 날) 그 문장 작은 카드
   ④ 기록 한 줄(「처음 듣고 바로 n/3」 · 「기록 보기 ▾」로 도장 목록 · 네 스킬 칸 · 문형 이름(extra.json pat) · 노선 펼침)
   ⑤ 내일 배울 말의 뜻 + 연두 단추 하나. 카드가 뜨면 주고받기를 한 번 들려줌(상대 말 → 내 대답 · &auto=0 으로 끔).
   입 판 결과 단추 뒤에는 LIVE.asrOffer()(받아 부르기 담당 · 아직 안 물었을 때만 · &offer=0 으로 끔).
   sum 은 core.js 맨 위 주석(■ 결과 카드)의 칸을 그대로 따릅니다: big · small 이 있으면 그 글 · 숫자를 그대로 찍고,
   stamps[].mark/isNew/dots/note · grid · scene.done/of · tomorrow · note · meWave/meKind · asr · micQuiet · said 를 읽습니다.
   없는 칸은 ?? 로 어림합니다(옛 sum 으로도 그려짐): check → first · tapsOf → 20 · grid → skills · scene.done → LIVE.rec.learned · tomorrow → 도장 점으로 고름.
   입 판 물음: sum.asr(인식 켜짐)이거나 sum.said 가 이미 글자면 묻지 않음. 답은 card.commit(true | 'echo' | 'silent') · 돌려주는 값 {next, said, how}.
   원어민 물결 · 재생은 앞뒤 무음만 잘라 낸 사본을 씁니다(빠르기 · 길이는 그대로).
   3차(12-17 밤): 「통했다」는 작은 한 줄(판 끝에서 이미 한 번 크게 봄 · 소리 없음) · 판이 돌려준 ok(sum.singRes.ok) 그대로 · sum.asked 면 안 물음
     · sum.spokeOk===false 면 「대답했어요」 글 없음 · sum.redo 면 「내일 이 말부터 다시」 + 단추 하나 · scene.done===of 면 「… n문장 끝」 · sum.sayAlong 「같이 친 마디 n」
     · sum.myBuf(AudioBuffer · 내 목소리)가 있으면 「원어민 ▶」 옆에 「내 목소리 ▶」(저장 안 함 · 화면을 떠나면 놓음) · 「말을 알아듣게 할까요」는 카드 안 한 줄(LIVE.asr)
     위 값은 sum 바로 아래 또는 sum.singRes 안 어느 쪽에 있어도 읽음. 뜻 글은 LIVE.ko(key,who) 가 있으면 그것.
   12-18: 「기록 보기」 펼침 안에 덩어리 상자 두 줄(위 상대 말 · 아래 내 대답 · 누르면 그 덩어리 소리 · 소개 화면과 같은 꼴). 단추는 sum.btns 가 있으면 그대로(스테이지 단위 · core 가 정함).
   4차(12-17 밤): 머리의 「통했다」 글은 뺌(설명 글만 · 통과 못 한 판의 글은 기록 줄로) · 「이렇게도 말해요」는 기록 펼침 안(많이 틀린 날은 안 냄)
     · 「내일 배울 말」은 홈에만(많이 틀린 날의 「내일 이 말부터 다시」만 남김 → sum.tomorrow 는 안 읽음) · 장면 이름이 「에서」로 끝나면 덧붙이지 않음 · 「같이 친 마디 n」
   혼자 볼 때: ?only=result&mode=quiet|voice&demo=1|2|3  → §6 표의 1·2·3일차 본보기 값(아래 DEMO)   &asr=1 = 인식 켜짐 흉내
     &mine=1 오늘 문장이 이미 진한 도장 · &asked=1 판 안에서 이미 물음 · &spoke=0 인식이 한 번도 안 맞음 · &gameok=0 판이 통과 아님 · &redo=1 많이 틀린 날 · &my=0 내 목소리 없음 · &along=n · &offer=1 알아듣기 줄 늘 보임 */
(function(){
const E=LIVE.esc,Q=new URLSearchParams(location.search);
const css=new Promise(r=>{const l=document.createElement('link');l.rel='stylesheet';l.href='result.css';l.onload=l.onerror=r;document.head.append(l);setTimeout(r,1500)});
const KINDS=['listen','speak','read','write'],KO=['듣기','말하기','읽기','쓰기'],MK=['○','◐','●'];
const SEAL={heard:'알아<br>들음',said:'말함',mine:'내 말'},SL=(m,k)=>m==='said'&&!(LIVE.saidName&&LIVE.saidName(k)==='말함')?'소리<br>냄':SEAL[m];   /* 12-22 R17: 「들림」 → 「알아들음」(저장 칸 이름은 그대로) */
const BEAT=.533;
const koOf=(k,who,fb)=>{try{const t=k&&LIVE.ko&&LIVE.ko(k,who);if(typeof t==='string'&&t)return t}catch(e){}return fb};   /* 뜻 글 한 곳(뼈대 LIVE.ko · 없으면 옛 값) */
const gv=(sum,k)=>sum[k]!==undefined?sum[k]:sum.singRes&&sum.singRes[k]!==undefined?sum.singRes[k]:undefined;
const atOf=n=>n?(/에서$|요$|^\d+편 · /.test(n)?n:n+'에서'):'';   /* 12-22 시편 장 이름(「23편 · …」)도 「에서」 없이 */   /* 「식당 자리에서」+「에서」 막기 */
const LAB=t=>String(t==null?'':t).replace(/오늘 남은 문장/g,'오늘 익힌 문장').replace(/아직 남은 문장/g,'아직 기억하는 말');   /* 「남은」이 「아직 안 한」으로 읽혀서(사용자 검수 12-17) */

// ── 본보기 값(§6 표 · 장면 S3) ───────────────────────────────────
const DK=['duo-konbini','duo-n5-03-02','duo-n5-03-03'];
function demoSum(d,kind,ans){
 const S=DK.map(k=>LIVE.sent(k)),st=(i,o)=>Object.assign({key:DK[i],jp:S[i].me.jp,ko:S[i].me.ko},o),cur=S[d-1];
 const sc={name:cur.scene.name,idx:2,n:LIVE.scenes.length,next:'식당 자리에서',done:d,of:3};
 const tm=['내일 이 시각, 30초 소리 점검','내일 맞히면 진한 도장','내일은 새 역 · 식당 자리에서'][d-1];
 const taps=[18,19,20][d-1],tapW=[];for(let i=0;i<20;i++){const hit=i<taps?(.62+.38*Math.abs(Math.sin(i*2.3+d))):0;tapW.push(hit,i%2?.0:.12)}
 const g=(a,c)=>({v:a,chg:c||[]});
 if(kind==='quiet')return {kind,key:DK[d-1],sent:cur,day:d,scene:sc,taps,tapsOf:20,reps:9,canVoice:true,hasNext:true,tomorrow:tm,meWave:tapW,meKind:'tap',sayAlong:Q.get('along')!=null?+Q.get('along'):8,redo:Q.get('redo')==='1',
  big:Q.get('big')==='left'?{type:'left',label:'아직 남은 문장',n:3,of:3,above:null}:undefined,
  first:[{n:4,of:4},{n:3,of:3},{n:3,of:3}][d-1],check:d>1?{n:3,of:3}:null,main:{n:4,of:4},base:d===1?{n:1,of:3}:null,kept:1,can:d===3?1:0,regrab:0,
  stamps:Q.get('mine')==='1'?[st(d-1,{mark:'mine',isNew:false,dots:2})]:[[st(0,{mark:'heard',isNew:true})],
          [st(1,{mark:'heard',isNew:true}),st(0,{mark:null,dots:1})],
          [st(0,{mark:'mine',isNew:true,newDeep:true}),st(2,{mark:'heard',isNew:true}),st(1,{mark:null,dots:1})]][d-1],
  grid:[{sent:g([1,0,0,0],['listen']),word:g([1,0,0,0],['listen']),pat:g([0,0,0,0])},
        {sent:g([2,1,0,0],['listen']),word:g([1,1,0,0],['listen']),pat:g([1,0,0,0],['listen'])},
        {sent:g([2,2,0,0],['listen']),word:g([1,1,0,0],['listen']),pat:g([1,1,0,0],['listen'])}][d-1]};
 const yes=ans==='yes'||(!ans&&Q.get('asr')==='1'),echo=ans==='echo',voW=[];for(let i=0;i<48;i++)voW.push(Math.max(0,Math.sin(i*.41+d)*.5+Math.sin(i*1.7)*.28+.34)*(i>3&&i<44?1:.1));
 return {kind,key:DK[d-1],sent:cur,day:d,scene:sc,taps:0,reps:5,canVoice:false,hasNext:true,tomorrow:tm,asr:Q.get('asr')==='1',asked:Q.get('asked')==='1',spokeOk:Q.get('spoke')==='0'?false:undefined,redo:Q.get('redo')==='1',
  singRes:{ok:Q.get('gameok')!=='0'},
  meWave:Q.get('asr')==='1'?voW:null,meKind:'voice',
  sing:[{n:4,of:4},{n:3,of:4},{n:4,of:4}][d-1],through:'ok',regrab:d===2?1:0,saidAdd:yes?1:0,saidAll:d-(yes?0:1),kept:1,can:d===3?1:0,
  stamps:[st(d-1,Q.get('mine')==='1'?{mark:'mine',isNew:false,dots:2}:{mark:yes?'said':null,isNew:yes,note:echo?'내일 안 듣고 한 번 더 해 봐요':yes?null:'말하기는 다음에 채워요'})],
  grid:{sent:g([d>1?1:1,yes||echo?1:0,0,0],yes||echo?['speak']:[]),word:g([1,yes||echo?1:0,0,0],yes||echo?['speak']:[]),pat:g([d>1?1:0,yes&&d>1?1:0,0,0],yes&&d>1?['speak']:[])}}}

// ── sum → 그릴 값 ────────────────────────────────────────────────
function view(sum,ans){
 const quiet=sum.kind==='quiet',day=sum.day||1,V={quiet,day,ans};
 const stamps=(sum.stamps||[]).map(s=>{const mark=s.mark!==undefined?s.mark:s.level==='deep'?'mine':quiet?(s.level==='light'?'heard':null):(ans==='yes'&&s.level?'said':null);
  return {jp:s.jp,ko:s.ko,mark,isNew:s.isNew!==undefined?s.isNew:mark==='mine'?!!s.newDeep:!!mark,dots:s.dots,note:s.note||null,key:s.key}});
 // 새 진한 도장이 맨 앞
 V.got=stamps.filter(s=>s.mark&&s.isNew).sort((a,b)=>(b.mark==='mine')-(a.mark==='mine'));
 V.rest=stamps.filter(s=>!(s.mark&&s.isNew));
 V.newDeep=V.got.some(s=>s.mark==='mine');
 V.can=sum.can||0;
 const sm=[],fr=o=>'<b>'+o.n+'/'+o.of+'</b>';
 if(quiet){
  const chk=sum.check!==undefined?sum.check:(day>1?sum.first:null),main=sum.main!==undefined?sum.main:(day>1?null:sum.first);
  V.big=chk&&chk.of?{n:chk.n,of:chk.of,lab:'처음 듣고 바로'}:{n:sum.kept||0,of:0,lab:'오늘 익힌 문장'};
  if(main&&main.of)sm.push('오늘 말 뜻 '+fr(main));
  if(sum.taps)sm.push('받아 친 수 '+fr({n:sum.taps,of:sum.tapsOf??20}));
  if(!V.big.of&&sum.base&&sum.base.of>=3)sm.push('처음엔 '+fr(sum.base));
  if(V.big.of)sm.push('오늘 익힌 문장 <b>'+(sum.kept||0)+'</b>');
  V.grab=sum.regrab?'처음에 놓친 말 '+sum.regrab:''}   /* 12-23 「내일」 약속 뺌(늘 다시 나오지는 않음) */
 else{
  const f=sum.sing||sum.first||{n:0,of:0},th=sum.through||(f.of&&f.n*4<f.of*3?(sum.regrab?'regrab':'tomorrow'):'ok');
  V.word={ok:'통했다',regrab:'다시 붙잡았다',tomorrow:'한 번 더 해 봐요'}[th];V.big=f;
  const add=sum.saidAdd??(ans==='yes'?1:0);
  sm.push('소리 낸 말 '+(add?'<b>+'+add+'</b>'+(sum.saidAll!=null?' (모두 '+sum.saidAll+')':''):'모두 <b>'+(sum.saidAll||0)+'</b>'));
  V.grab=sum.regrab?'다시 붙잡은 마디 '+sum.regrab:''}
 // core 가 큰 숫자 · 작은 숫자를 정해 주면 그대로 따름
 if(sum.big){const b=sum.big;if(quiet)V.big={n:b.n||0,of:b.of||0,lab:LAB(b.label)};else{V.word=b.label;V.big={n:b.n||0,of:b.of||0}}
  if(b.above)V.can=b.above.n}
 /* 3장 시범 첫날(검수 12-19 S5 #2): 「오늘 익힌 문장 0」 대신 오늘 연하게 찍힌 도장 수 「오늘 남긴 말 n」 · 0 이면 숫자 글 없음 · 0 에서 오르지 않음 */
 V.p3=!!(sum.key&&LIVE.pilot&&LIVE.pilot(sum.key,'calm'));   /* 3장 시범 */
 if(quiet&&!V.big.of&&V.p3){V.big={n:stamps.filter(s=>s.mark==='heard').length,of:0,lab:'오늘 익힌 말'};V.soft=true}
 // 「통했다」 여부는 판(g_sing)이 돌려준 ok 그대로(판 끝 글과 결과가 어긋나지 않게)
 if(!quiet){const gok=sum.singRes&&typeof sum.singRes.ok==='boolean'?sum.singRes.ok:null;
  const gw=sum.singRes&&sum.singRes.word;   /* 판 끝에 실제로 나온 글(있으면 그 글 그대로) */
  if(gok!==null)V.word=typeof gw==='string'&&gw&&(gw==='통했다')===gok?gw:gok?'통했다':(sum.singRes.caught??sum.regrab)?'다시 붙잡았다':'한 번 더 해 봐요';   /* g_sing 판 끝 글과 같은 식 */
  V.ok=V.word==='통했다';V.spokeOk=gv(sum,'spokeOk')!==false}
 V.redo=gv(sum,'redo')===true;V.along=+gv(sum,'sayAlong')||0;V.myBuf=!quiet&&gv(sum,'myBuf')&&gv(sum,'myBuf').getChannelData?gv(sum,'myBuf'):null;
 /* 카드에 뜬 문장의 녹음만 틀기: myRec 이 있으면 그 가운데 오늘 문장 것(도움 없는 마디 > 통과 > 뒤 마디). 2일차 첫 마디는 어제 문장이라 myBuf 가 다른 문장일 수 있음 */
 {const rc=gv(sum,'myRec');if(!quiet&&Array.isArray(rc)&&rc.length&&sum.key){const m=rc.filter(x=>x&&x.key===sum.key&&x.buf&&x.buf.getChannelData).map((x,i)=>[(x.hint==null?8:0)+(x.ok?4:0)+i/100,x]).sort((p,q)=>q[0]-p[0])[0];V.myBuf=m?m[1].buf:null}}
 {const ar=gv(sum,'askRec');V.askBuf=null;if(!quiet&&Array.isArray(ar)&&sum.key){const m=ar.filter(x=>x&&x.key===sum.key&&x.buf&&x.buf.getChannelData).pop();V.askBuf=m?m.buf:null}}   /* 12-18: 「내가 묻기」 녹음 → 묻는 말 카드의 「내 목소리 ▶」 */
 V.askSaid=+gv(sum,'askSaid')||0;
 V.role=!quiet&&gv(sum,'role')&&gv(sum,'role').counts?gv(sum,'role'):null;   /* 12-19 S9 역할 놀이 판(g_role · role_s9/SPEC §12-2 R1~R7): 이 판에서만 아래 role 꼴 */
 if(V.role){if(sum.singRes&&typeof sum.singRes.word==='string'&&sum.singRes.word)V.word=sum.singRes.word;   /* 검수 v2: 판 끝 글 그대로(알아듣기 꺼짐 = 「끝까지 말했어요」 같은 한 일) */
  const rc=gv(sum,'myRec'),ar=gv(sum,'askRec'),k=sum.key,pick=a=>Array.isArray(a)?a.filter(x=>x&&x.key===k&&x.buf&&x.buf.getChannelData).pop()||null:null;V.meRec=pick(rc);V.paRec=pick(ar);V.myBuf=V.meRec?V.meRec.buf:null;V.askBuf=V.paRec?V.paRec.buf:null}
 V.above=sum.big?!!sum.big.above:V.newDeep;
 if(sum.small){sm.length=0;for(const x of sum.small)if(x.id!=='regrab')sm.push(E(LAB(x.text)||LAB(x.label+' '+(x.of?x.n+'/'+x.of:x.n))).replace(/\+?\d+(?:\/\d+)?/g,m=>'<b>'+m+'</b>'))}
 if(V.along)sm.push('같이 친 마디 <b>'+V.along+'</b>');
 V.small=sm.map(t=>'<span>'+t+'</span>').join('');
 V.note=sum.note&&!stamps.some(x=>x.note===sum.note)?sum.note:'';
 // 칸 격자
 const sk=sum.skills||{},sv=KINDS.map(k=>sk[k]||0),ck=quiet?'listen':'speak',ci=quiet?0:1;
 const auto=()=>{const hit=quiet?V.got.length>0:(ans==='yes'||ans==='echo'),s=sv.slice();if(!quiet&&ans==='echo')s[1]=Math.max(1,s[1]);
  const w=s.map(x=>Math.min(1,x)),p=s.map(x=>x>=2?1:0);
  return {sent:{v:s,chg:hit&&s[ci]?[ck]:[]},word:{v:w,chg:hit&&w[ci]?[ck]:[]},pat:{v:p,chg:[]}}};
 const g=sum.grid||auto();
 V.grid=[['문장',g.sent],['낱말',g.word],['문형',g.pat]].map(([n,r])=>({n,v:(r&&r.v)||[0,0,0,0],chg:(r&&r.chg)||[]}));
 // 노선
 const sc=sum.scene||{},ks=sum.key&&LIVE.sceneOf?(LIVE.sceneOf(sum.key)||{}).ks:null;
 V.scene={name:sc.name||'',next:sc.next||null,done:sc.done??(ks?ks.filter(k=>LIVE.rec.learned(k)).length:0),of:sc.of??(ks?ks.length:0)};
 V.audio=sum.sent?sum.sent.me.audio:null;V.meKind=sum.meKind||(quiet?"tap":"voice");V.me=V.meKind==="voice"&&sum.meWave&&sum.meWave.length?sum.meWave:null;
 if(V.myBuf){try{V.me=LIVE.audio.env(trim(V.myBuf))}catch(e){}if(!V.me)V.me=[.2]}
 return V}

// ── 「나」 물결(연두) — core 물결과 같은 칸 폭(7) · 막대 폭(4) ────
function drawMe(cv,arr,prog){
 const r=window.devicePixelRatio||1,w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;
 cv.width=Math.round(w*r);cv.height=Math.round(h*r);const g=cv.getContext('2d');g.setTransform(r,0,0,r,0,0);g.clearRect(0,0,w,h);
 const STEP=7,BW=4,n=Math.max(4,Math.floor(w/STEP)),x0=(w-n*STEP+STEP-BW)/2;g.fillStyle='#c8ff3e';
 for(let i=0;i<n;i++){
  if(!arr){g.globalAlpha=.4;g.beginPath();g.arc(x0+i*STEP+BW/2,h/2,1.5,0,7);g.fill();continue}
  const a=Math.floor(i/n*arr.length),b=Math.max(a+1,Math.floor((i+1)/n*arr.length));let v=0;for(let j=a;j<b;j++)if(arr[j]>v)v=arr[j];
  const bh=Math.max(BW,Math.min(1,v)*h*.94);g.globalAlpha=prog==null||(i+.5)/n<=prog?1:.32;g.beginPath();if(g.roundRect)g.roundRect(x0+i*STEP,(h-bh)/2,BW,bh,BW/2);else g.rect(x0+i*STEP,(h-bh)/2,BW,bh);g.fill()}
 g.globalAlpha=1}

// 앞뒤 무음만 잘라 낸 사본(소리 빠르기 · 길이는 안 바꿈). 카드 물결이 빈 점으로 반쯤 차는 것을 막음
const TRIM=new WeakMap();
function trim(b){
 if(TRIM.has(b))return TRIM.get(b);let out=b;
 try{const d=b.getChannelData(0),sr=b.sampleRate,w=Math.round(sr*.01);let mx=0;for(let i=0;i<d.length;i++){const a=Math.abs(d[i]);if(a>mx)mx=a}
  const th=mx*.03;let a=0,z=d.length-1;while(a<z&&Math.abs(d[a])<th)a++;while(z>a&&Math.abs(d[z])<th)z--;
  a=Math.max(0,a-6*w);z=Math.min(d.length,z+12*w);
  if(z-a<d.length-10*w&&z-a>sr*.2){out=new AudioBuffer({length:z-a,sampleRate:sr,numberOfChannels:b.numberOfChannels});
   for(let c=0;c<b.numberOfChannels;c++)out.copyToChannel(b.getChannelData(c).subarray(a,z),c)}}catch(e){}
 TRIM.set(b,out);return out}

// 「이렇게도 말해요」 뜻(extra.json 의 nm) · 바뀐 곳만 밑줄
const EXTRA=fetch('extra.json').then(r=>r.json()).catch(()=>({}));
function diff(a,base){let p=0;while(p<a.length&&p<base.length&&a[p]===base[p])p++;let s=0;while(s<a.length-p&&s<base.length-p&&a[a.length-1-s]===base[base.length-1-s])s++;
 const m=a.slice(p,a.length-s);return E(a.slice(0,p))+(m?'<u>'+E(m)+'</u>':'')+E(a.slice(a.length-s))}

const PLAY='<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M7 4.5v15l13-7.5z"/></svg>';
const SPK='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M4 9v6h4l5 4V5L8 9H4z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M16.5 8.5a5 5 0 010 7"/></svg>';
// 일본어 문장을 덩어리마다 한 묶음으로(줄이 바뀌어도 덩어리 가운데서는 안 끊김)
function jpSpans(me){let pos=0,out=[];for(const c of me.chunks||[]){const i=me.jp.indexOf(c.jp,pos);if(i<0)return E(me.jp);if(i>pos&&out.length)out[out.length-1]+=me.jp.slice(pos,i);else if(i>pos)out.push(me.jp.slice(pos,i));out.push(c.jp);pos=i+c.jp.length}
 if(pos<me.jp.length&&out.length)out[out.length-1]+=me.jp.slice(pos);return out.length?out.map(t=>'<span>'+E(t)+'</span>').join(''):E(me.jp)}
// 한 줄에 들어가면 한 줄로(글자를 조금만 줄임 · 85% 아래로는 안 줄이고 덩어리 경계에서 줄바꿈). 덩어리 하나가 폭을 넘으면 더 줄임
function fitLine(el){if(!el)return;el.style.fontSize='';const base=parseFloat(getComputedStyle(el).fontSize),lo=base>=26?Math.max(26,base*.85):base*.85,lines=()=>Math.round(el.offsetHeight/parseFloat(getComputedStyle(el).lineHeight));
 let f=base;while(lines()>1&&f>lo){f-=1;el.style.fontSize=f+'px'}
 if(lines()>1){f=base;el.style.fontSize=''}
 while(el.scrollWidth>el.clientWidth+1&&f>16){f-=1;el.style.fontSize=f+'px'}}

LIVE.reg('result',{async run(card,sum0){
 await css;const EX=await EXTRA,EXR=await (LIVE.extra?LIVE.extra().catch(()=>({})):Promise.resolve({}));   /* EXR = 1권 · 2권 덧자료(역할 이름 칸) */
 const demo=+Q.get('demo')||0,body=card.el,btns=document.getElementById('rBtns');
 let dead=false,playing=null,redraw=null,w1=null,idle=null,tok=0;const timers=[];
 const later=(fn,sec)=>timers.push(setTimeout(()=>{if(!dead)fn()},sec*1000));
 const pause=sec=>new Promise(r=>later(r,sec));
 const onResize=()=>{if(redraw)redraw()};addEventListener('resize',onResize);
 const hush=()=>{tok++;if(playing){playing.stop();playing=null;if(w1&&idle)w1.native(idle)}   /* 끊은 소리의 보라 물결은 멈춘 그림으로(다른 소리가 나는 동안 안 움직이게) */
  for(const e of body.querySelectorAll('.rxSay'))e.classList.remove('rxSay')};
 const end=out=>{hush();dead=true;timers.forEach(clearTimeout);removeEventListener('resize',onResize);body.onclick=null;btns.className='rBtns';myDraw=null;demoBuf=null;sum=null;return out};   /* 내 목소리 버퍼는 여기서 놓음(저장한 적 없음) */
 const kind=sum0.kind;let demoBuf=null;
 if(demo&&kind==='voice'&&Q.get('my')!=='0')try{demoBuf=await card.load(LIVE.sent(DK[Math.min(3,Math.max(1,demo))-1]).me.audio)}catch(e){}   /* 본보기: 내 목소리 자리에 원어민 소리 버퍼 */
 const getSum=ans=>{if(!demo)return null;const x=demoSum(Math.min(3,Math.max(1,demo)),kind,ans);if(demoBuf){x.myBuf=demoBuf;if(Q.get('rec'))x.myRec=[{key:Q.get('rec')==='mine'?x.key:'-',bar:2,hint:null,ok:true,buf:demoBuf}]}return x};   /* &rec=mine|other: myRec 본보기 */
 let sum=getSum(kind==='voice'?'yes':null)||sum0;if(demo&&Q.get('said'))sum.said=Q.get('said');
 const ask=list=>card.buttons(list);
 /* 3장 시범 한 번 묻기(CH3_SPEC §C-2 · core 가 sum.pilotAsk 로 켬 · 처음 3번): 칩 셋 · 안 눌러도 됨 · 누르면 칩만 연두 테 · 기록은 폰 안(LIVE.pilotAsk) */
 const pAsk=sm=>{const rq=sm&&sm.pilotAsk==='pace'&&gv(sm,'role')?'role':null,q=rq||(sm&&sm.pilotAsk),K={role:['무엇을 말할지 알았나요?',[['yes','네'],['some','가끔 헷갈렸어요'],['no','몰랐어요']]],pace:['이어서 말하기 빠르기 어땠어요?',[['fast','빨라요'],['ok','딱 좋아요'],['slow','느려요']]],words:['낱말 익히기가 도움이 됐나요?',[['yes','네'],['meh','보통'],['no','아니요']]]}[q];if(!K)return;
  const el=document.createElement('div');el.className='rxPA';el.innerHTML='<p>'+E(K[0])+'</p><div>'+K[1].map(([v,t])=>'<button type="button" data-pa="'+v+'">'+E(t)+'</button>').join('')+'</div>';
  el.onclick=e=>{e.stopPropagation();const b=e.target.closest('[data-pa]');if(!b||el.dataset.done)return;el.dataset.done=1;b.classList.add('on');if(LIVE.pilotAsk)LIVE.pilotAsk(q,b.dataset.pa)};btns.append(el)};   /* 검수 12-19 #3: 카드 안이 아니라 맨 아래 단추 밑에(카드 높이를 잴 때 이미 자리를 차지하도록 paint 보다 먼저 부름) */
 const mark=v=>'<i class="mk v'+v+'"></i>';
 // 원어민 소리 하나 틀기(앞 소리는 끊음) · 끝까지 들렸으면 true
 async function say(id,el){
  if(dead||!id)return false;hush();const my=tok;let b;try{b=trim(await card.load(id))}catch(e){return false}
  if(dead||my!==tok)return false;const h=await card.play(b,w1&&el&&el.matches('.hxMe,.cb')?{wave:w1}:{});if(dead||my!==tok){h.stop();return false}
  playing=h;if(el)el.classList.add('rxSay');await h.end;if(playing!==h)return false;
  playing=null;if(el)el.classList.remove('rxSay');if(w1&&idle)w1.native(idle);return true}
 // 내 목소리 틀기(기기 안 메모리의 버퍼 그대로 · 빠르기 안 바꿈 · 작게 녹음됐으면 크기만 올림). 이때만 연두 「나」 물결이 움직임
 let myDraw=null;
 async function sayMy(buf,el){
  if(dead||!buf)return;hush();const my=tok,b=trim(buf);let pk=0;{const d=b.getChannelData(0);for(let i=0;i<d.length;i+=7){const a=Math.abs(d[i]);if(a>pk)pk=a}}
  const h=await card.play(b,{gain:pk>.001?Math.min(6,Math.max(1,.7/pk)):1});if(dead||my!==tok){h.stop();return}
  playing=h;el.classList.add('rxSay');const ac=LIVE.audio.ctx;
  const tick=()=>{if(dead||playing!==h){if(myDraw&&!dead)myDraw(null);return}myDraw&&myDraw(Math.min(1,Math.max(0,(ac.currentTime-h.when)/h.dur)));requestAnimationFrame(tick)};tick();
  await h.end;if(playing!==h)return;playing=null;el.classList.remove('rxSay');if(myDraw)myDraw(null)}

 // 주인공: 오늘 내 것이 된 말(상대 말 말풍선 → 내 대답 크게 → 물결 → 덩어리 풀이)
 function heroPart(s,V,o){o=o||{};
  const me=s.me,pa=s.pa,rd=me.sound||me.kana||'',use=o.use||'',my=!!(V&&V.myBuf);
  return '<div class="hxWrap'+(o.seal?(o.still?' still':' wait'):'')+'"><div class="card hx'+(o.ask?' ask':'')+(my?' cmp':'')+'">'
   /* 12-18: 묻는 말도 내 대답과 같은 꼴 · 같은 크기(사용자: 「두 문장 둘 다 연습」) */
   +(o.ask?'':'<button type="button" class="hxPa hxQ" data-say="'+E(pa.audio)+'" aria-label="'+E(TG(s.key,'pa','묻는 말'))+' 듣기"><span class="who">'+E(TG(s.key,'pa','묻는 말'))+'</span><span class="sp">'+SPK+'</span><b class="jp" lang="ja">'+jpSpans(pa)+'</b>'+(pa.sound?'<span class="rd">'+E(pa.sound)+'</span>':'')+'<strong>'+E(koOf(s.key,'pa',pa.ko))+'</strong></button>'+(V&&V.askBuf?'<div class="hxCmp hxAsk"><button type="button" class="cb nat" data-say="'+E(pa.audio)+'">원어민 '+PLAY+'</button><button type="button" class="cb my" data-my="ask">내 목소리 '+PLAY+'</button></div>'+(my?'':'<p class="hxPriv">녹음은 이 폰 안에만 남아요 · 내 책에서 다시 들어요</p>'):''))
   +(o.link?'<i class="hxLink"></i>':'')
   +'<button type="button" class="hxMe" data-say="'+E(me.audio)+'" aria-label="원어민 소리 듣기"><span class="who">'+E(TG(s.key,'me','내 대답'))+'</span><span class="sp">'+SPK+'</span>'
    +'<b class="jp" lang="ja">'+jpSpans(me)+'</b>'+(rd?'<span class="rd">'+E(rd)+'</span>':'')+'<strong>'+E(koOf(s.key,'me',me.ko))+'</strong></button>'
   +'<div class="hxW"><canvas id="rxW1"></canvas>'+(V&&V.me?'<div class="mw"><span class="who">나</span><canvas id="rxW2"></canvas></div>':'')+'</div>'
   +(my?'<div class="hxCmp"><button type="button" class="cb nat" data-say="'+E(me.audio)+'">원어민 '+PLAY+'</button><button type="button" class="cb my" data-my="1">내 목소리 '+PLAY+'</button></div><p class="hxPriv">녹음은 이 폰 안에만 남아요 · 내 책에서 다시 들어요</p>':'')
   +(o.ask?'':'<div class="hxCh">'+me.chunks.map(c=>'<div><b class="jp" lang="ja">'+E(c.jp)+'</b><i>=</i><span>'+E(c.ko)+'</span>'+(c.note?'<small>'+E(c.note)+'</small>':'')+'</div>').join('')+(use?'<p class="use">'+E(use)+'</p>':'')+'</div>')
   +'</div>'+(o.seal?'<i class="ink"></i><div class="rxSeal big '+o.seal+'">'+SL(o.seal,s.key)+'</div>':'')+'</div>'}
 /* 12-19 S9 역할 놀이 판(R2~R5): 줄마다 같은 꼴 [역할 · 한 일] 일본어 · 뜻 · [원어민 ▶][내 소리 ▶] · 물결 없음 · 녹음이 없는 줄은 「내 소리 ▶」 뺌 */
 /* 12-20 역할 놀이 검수 🟡2: 이름표 = 역할 칸 기준(core LIVE.tag · 칸 없으면 원래 글) */
 const TG=(k,w,d)=>(LIVE.tag&&LIVE.tag(k,w))||d;
 function roleHero(s,V,o){const x=EXR[s.key]||{},pa={name:x.youRole||((LIVE.STORY||{}).who||{})[s.key]||(s.role&&s.role!=='상대'?s.role:'')||'상대',act:x.youAct||'말해요'},me={name:x.meRole||'',act:x.meAct||'대답해요'};
  const jong=w=>{const c=String(w||'').slice(-1).charCodeAt(0);return c>=0xAC00&&c<=0xD7A3?(c-0xAC00)%28:0},ro=w=>w+(jong(w)&&jong(w)!==8?'으로':'로'),past=v=>String(v==='물어요'?'물어봐요':v).replace(/봐요$/,'봤어요').replace(/해요$/,'했어요');
  const how=(r,a,mine)=>!r?'':!r.said?(r.hint==='text'?'따라':r.hint==='heard'?'들어 보고':!mine?'내가 '+ro(a.name):r.hint==='mean'?'뜻 보고':'기억해서')+' 소리 냈어요':r.hint==='text'?'따라 말했어요':r.hint==='heard'?'들어 보고 '+past(a.act):r.hint==='mean'?(mine?'뜻 보고 '+past(a.act):'내가 '+ro(a.name)+' '+past(a.act)):(mine?'기억해서 '+past(a.act):'내가 '+ro(a.name)+' '+past(a.act));
  const row=(w,who,buf,my)=>'<div class="rxRw '+w+'"><div class="who">'+E(who)+'</div><b class="jp" lang="ja">'+jpSpans(s[w])+'</b><strong>'+E(koOf(s.key,w,s[w].ko))+'</strong>'
   +'<div class="hxCmp"><button type="button" class="cb nat" data-say="'+E(s[w].audio)+'">원어민 '+PLAY+'</button>'+(buf?'<button type="button" class="cb my" data-my="'+my+'">내 소리 '+PLAY+'</button>':'')+'</div></div>';
  return '<div class="hxWrap'+(o.seal?(o.still?' still':' wait'):'')+'"><div class="card hx rxRole">'
   +row('pa',[pa.name,how(V.paRec,pa,false)].filter(Boolean).join(' · '),V.askBuf,'ask')+'<i class="rxDiv"></i>'
   +row('me',['나'+(me.name?' · '+me.name:''),how(V.meRec,me,true)].filter(Boolean).join(' · '),V.myBuf,'1')
   +(V.askBuf||V.myBuf?'<p class="hxPriv">녹음은 이 폰 안에만 남아요 · 내 책에서 다시 들어요</p>':'')
   +'</div>'+(o.seal?'<i class="ink"></i><div class="rxSeal big '+o.seal+'">'+SL(o.seal,s.key)+'</div>':'')+'</div>'}
 function heroWire(s,V){
  const c1=body.querySelector('#rxW1'),c2=body.querySelector('#rxW2');if(!c1)return;
  w1=card.Wave(c1);idle=null;card.load(s.me.audio).then(b=>{idle=trim(b);if(!dead&&!playing)w1.native(idle)}).catch(()=>{});
  myDraw=c2?p=>drawMe(c2,V.me,p):null;
  redraw=()=>{w1.redraw();if(c2)drawMe(c2,V.me)};if(c2)drawMe(c2,V.me)}

 // 「말을 알아듣게 할까요」 줄: 켜기 = 마이크 확인 → 뒤에서 받기(줄에 진행 글) · 아니요 = 지금처럼 스스로 확인
 async function offerAct(v,row){
  const A=LIVE.asr,tx=row&&row.querySelector('.ot');if(!row||!tx)return;for(const b of row.querySelectorAll('button'))b.remove();
  const put=(a,b)=>{if(tx.isConnected)tx.innerHTML='<b>'+a+'</b>'+(b?'<span>'+b+'</span>':'')};
  if(!A){put('지금처럼 스스로 확인해요');return}
  if(v!=='on'){try{A.setPref('off')}catch(e){}put('지금처럼 스스로 확인해요');return}
  put('마이크를 확인해요');let ok=false;try{ok=await A.micOpen()}catch(e){}
  if(!ok){try{A.setPref('off')}catch(e){}put('마이크를 쓸 수 없어요','지금처럼 스스로 확인해요');return}
  try{A.micClose();A.setPref('on')}catch(e){}put('말 알아듣기를 준비해요','처음 한 번만 받아요');
  let got=false;try{got=await A.load(p=>put('말 알아듣기를 준비해요',p.open?'여는 중… 몇 초만요':'받는 중 '+Math.round(p.got/1048576)+' / '+Math.round(p.total/1048576)+'MB'))}catch(e){}
  put(got?'준비됐어요 · 다음 판부터 들어요':'지금은 못 받았어요','' +(got?'':'다음에 다시 해 볼게요'))}

 function paint(sm,ans){
  const V=view(sm,ans),k0=sm.key||((sm.stamps||[])[0]||{}).key,s=sm.sent||(k0?LIVE.sent(k0):null),quiet=V.quiet;
  card.where(atOf(V.scene.name));card.count(V.day+'일째');
  // 「이렇게도 말해요」: 가까운 말 맛보기(배운 것으로 치지 않음)
  const ex=EX[k0]||{},it=k0?LIVE.item(k0):null,nm=(it&&it.near&&it.near.m)||[],nk=ex.nm||[];
  const swapU=(jp,sw)=>{const i=sw?jp.indexOf(sw):-1;return i<0?(s?diff(jp,s.me.jp):E(jp)):E(jp.slice(0,i))+'<u>'+E(sw)+'</u>'+E(jp.slice(i+sw.length))};
  const alts=s?(ex.also&&ex.also.length?ex.also.filter(a=>a&&a.jp&&a.ko).map(a=>[swapU(a.jp,a.swap),a.ko]):nm.map((j,i)=>nk[i]?[diff(j,s.me.jp),nk[i]]:null).filter(Boolean)).slice(0,2):[];
  const alt=V.redo?'':alts.map(a=>'<div class="al"><b class="jp" lang="ja">'+a[0]+'</b><span>'+E(a[1])+'</span></div>').join('');
  const use=(ex.intro&&ex.intro.use)||'',pat=ex.pat&&ex.pat.name?ex.pat:null;
  // 지난 문장이 진한 도장이 된 날: 그 문장도 작은 카드로
  const deepPast=V.got.filter(x=>x.mark==='mine'&&x.key!==k0),today=V.got.find(x=>x.key===k0)||V.got.find(x=>!deepPast.includes(x))||null;
  const dp=deepPast.map(x=>{const xs=x.key&&LIVE.sent(x.key);return '<div class="card dp"><div class="rxSeal mine">'+SEAL.mine+'</div><div class="tx"><b class="jp" lang="ja">'+E(x.jp)+'</b><span>'+E(x.ko)+'</span></div>'
   +(xs?'<button type="button" class="sp" data-say="'+E(xs.me.audio)+'" aria-label="원어민 소리 듣기">'+SPK+'</button>':'')+'</div>'}).join('');
  // 기록 한 줄
  const num=V.soft?'<b>'+V.big.n+'</b>':V.big.of?'<b data-n="'+V.big.n+'">0</b>/'+V.big.of:quiet?'<b data-n="'+V.big.n+'">0</b>':'';
  const okV=!quiet&&(V.role?!!(sm.singRes&&sm.singRes.ok):V.word==='통했다');   /* S9 역할 놀이: 판이 준 ok(알아듣기 꺼짐 판은 「통했다」 글이 없음) */
  /* 실제 한 일 그대로: 인식이 맞다 함 = 듣고 소리 내어 대답 · 스스로 확인 = 말한 뒤 뜻 셋 중 고름. 인식이 한 번도 안 맞았으면(spokeOk false) 글 없음 */
  const claim=V.role?(V.role.line||''):!okV||V.spokeOk===false?'':sm.asr?'상대 말만 듣고 소리 내어 대답했어요':ans==='yes'?(V.p3?'상대 말을 듣고 소리 내어 대답했어요':'상대 말을 듣고 말한 뒤, 뜻을 셋 중에서 골랐어요'):'';   /* 3장 입 판은 고르기가 없음(재검수 12-19 #1) */
  /* 3장 입 판(재검수 12-19 #2): 고르기가 없어 「첫 번에 n/4」 대신 「소리 낸 마디 n」(0 이면 뺌) */
  const said3=!quiet&&V.p3?+((sum.singRes||{}).said)||0:0;
  const l1=((quiet?(V.soft&&!V.big.n?'':V.big.lab+' '+num):V.p3?[okV?'':E(V.word),said3?'소리 낸 마디 <b>'+said3+'</b>':''].filter(Boolean).join(' · '):(num?(okV?'':E(V.word)+' · ')+'첫 번에 '+num:E(V.word)))+(V.along?' · 같이 친 마디 <b>'+V.along+'</b>':'')+(quiet&&+gv(sum,'miss')>0?' · 틀린 물음 <b>'+(+gv(sum,'miss'))+'</b>':'')+(V.askSaid?' · 소리 내어 물어본 마디 <b>'+V.askSaid+'</b>':'')).replace(/^ · /,'');
  const tn=!today&&(V.rest.find(x=>x.key===k0)||{}).note;
  const scEnd=V.scene.of&&V.scene.done>=V.scene.of&&sm.dayType!=='restart'&&!V.redo?V.scene.name+' '+V.scene.of+'문장 끝':'';
  const l2=[V.newDeep?'할 수 있는 말 +'+V.got.filter(x=>x.mark==='mine').length:(tn||V.grab||V.note||''),scEnd].filter(Boolean).join(' · ');
  const rc=V.role&&V.role.counts,rcN=rc?rc.echo+rc.mean+rc.free+(rc.help||0):0;
  const rec=V.role?'<div class="card rec"><div class="rt"><strong>'+[okV?'':E(V.word),rcN?'소리 낸 문장 <b>'+rcN+'번</b>':''].filter(Boolean).join(' · ')+'</strong><span class="rxRc">'+[['따라',rc.echo],['뜻 보고',rc.mean],['기억해서',rc.free],['들어 보고',rc.help]].filter(x=>x[1]).map(([t,n])=>'<i>'+t+' <b>'+n+'</b></i>').join('')+'</span>'+(l2?'<span>'+E(LAB(l2))+'</span>':'')+'</div><button type="button" class="more" data-act="open">기록 보기 ▾</button></div>'
   :'<div class="card rec"><div class="rt"><strong>'+l1+'</strong>'+(l2?'<span>'+E(LAB(l2))+'</span>':'')+'</div><button type="button" class="more" data-act="open">기록 보기 ▾</button></div>';
  const thru=claim?'<div class="thru"><span>'+E(claim)+'</span></div>':'';   /* 설명 글만(「통했다」는 판 끝에서 이미 크게 봄) */
  // 펼친 기록(작은 숫자 · 도장 목록 · 네 스킬 칸 · 노선)
  let st='';
  V.got.forEach((x,i)=>{st+='<div class="rxSt'+(i?' sub':'')+'"><div class="rxSeal '+x.mark+'">'+SL(x.mark,x.key)+'</div><div class="tx"><b class="jp" lang="ja">'+E(x.jp)+'</b><span>'+E(x.ko)+'</span></div></div>'});
  V.rest.forEach(x=>{
   if(x.mark)st+='<div class="rxSt'+(V.got.length?' sub':'')+'"><div class="rxSeal '+x.mark+'">'+SL(x.mark,x.key)+'</div><div class="tx"><b class="jp" lang="ja">'+E(x.jp)+'</b><span>'+E(x.ko)+'</span></div></div>';   /* 이미 받은 도장(진한 「내 말」)은 도장 그대로 */
   else if(x.dots!=null&&!x.note)st+='<div class="rxPast"><b class="jp" lang="ja">'+E(x.jp)+'</b><span class="pd">'+[0,1].map(i=>'<i class="'+(i<x.dots?'f':'')+'"></i>').join('')+'</span><span class="pn">'+(x.dots>=2?'말하기 한 번이면 진한 도장':'뜻 확인 '+x.dots+'/2')+'</span></div>';
   else st+='<div class="rxSt'+(V.got.length?' sub':'')+'"><div class="rxSeal none">·</div><div class="tx"><b class="jp" lang="ja">'+E(x.jp)+'</b><span>'+E(x.note||x.ko)+'</span></div></div>'});
  const off=i=>i>1;
  let grid='<div class="gr gh"><span></span>'+KO.map((k,i)=>'<i class="'+(off(i)?'off':'')+'">'+k+'</i>').join('')+'</div>';
  for(const r of V.grid)grid+='<div class="gr"><span>'+r.n+'</span>'+r.v.map((v,i)=>'<i class="c'+(off(i)?' off':'')+(r.chg.includes(KINDS[i])?' chg':'')+'">'+mark(v)+'</i>').join('')+'</div>';
  const sc=V.scene,route='<i class="stn now"></i><b>'+E(sc.name)+'</b>'+(sc.of?'<em>'+sc.done+'/'+sc.of+'</em>':'')+'<u style="--p:'+(sc.of?Math.round(sc.done/sc.of*100):0)+'%"></u><i class="stn"></i><span>'+(sc.next?E(sc.next):'마지막 역')+'</span>';
  const sheet='<div class="rxSheet"><div class="shTop"><b>오늘 기록</b><button type="button" class="more" data-act="close">접기 ▴</button></div>'
   +'<div class="shBig">'+(V.above?'<span>할 수 있는 말 <b>'+V.can+'</b></span>':'')+'<span>'+(quiet?(V.soft&&!V.big.n?'':V.big.lab+' <b>'+V.big.n+(V.big.of?'/'+V.big.of:'')+'</b>'):V.word+(V.p3?(said3?' · 소리 낸 마디 <b>'+said3+'</b>':''):V.big.of?' · 첫 번에 <b>'+V.big.n+'/'+V.big.of+'</b>':''))+'</span></div>'
   +(s?'<div class="card rxChs">'+[['pa',TG(s.key,'pa','묻는 말')],['me',TG(s.key,'me','내 대답')]].map(([w,tag])=>'<div class="rxChR '+w+'"><span class="rxChT">'+E(tag)+'</span><div class="rxChC">'+s[w].chunks.map(c=>'<button type="button" class="rxC" data-say="'+E(c.audio)+'"><b class="jp" lang="ja">'+E(c.jp)+'</b><small>'+E(c.sound||'')+'</small><i>'+E(c.ko)+'</i></button>').join('')+'</div></div>').join('')+'</div>':'')   /* 덩어리 상자 두 줄(12-18 · 소개 화면과 같은 꼴 · 펼침 안) */
   +(V.small?'<div class="rxSmall">'+V.small+'</div>':'')+(V.grab?'<div class="rxGrab">'+V.grab+'</div>':'')+(V.note?'<div class="rxGrab">'+E(V.note)+'</div>':'')
   +(st?'<div class="card rxStamps">'+st+'</div>':'')+'<div class="card rxGrid">'+grid+'</div>'+(pat?'<div class="rxPat"><i>문형</i><b>'+E(pat.name)+'</b>'+(pat.ko?'<span>'+E(pat.ko)+'</span>':'')+'</div>':'')+'<div class="card rxRoute">'+route+'</div>'
   +(alt?'<div class="card alt"><div class="ah"><b>이렇게도 말해요</b><span>맛보기 · 아직 안 배운 말</span></div>'+alt+'</div>':'')+'</div>';
  // 내일 예고는 홈 한 곳에만. 많이 틀린 날의 「내일 이 말부터 다시」만 여기 남김
  const tmr=V.redo&&s?'<div class="rxTmr"><small>내일 이 말부터 다시</small><b>'+E(koOf(s.key,'me',s.me.ko))+'</b></div>':'';
  // 이미 진한 도장인 오늘 문장: 「탁」 없이 「내 말」 도장을 찍힌 채로
  const mineOld=!today&&V.rest.find(x=>x.key===k0&&x.mark==='mine');
  // 「말을 알아듣게 할까요」: 단추를 누른 뒤가 아니라 카드 안 한 줄(입 판 · 아직 안 물었을 때만)
  const A=LIVE.asr,offer=!quiet&&Q.get('offer')==='1';   /* 검수2 🟡8: 결과에서는 묻지 않음(설정 「말 알아듣기」에서 켬 · ?offer=1 시험만) */   /* 12-19 검수 G7: 첫날 결과에는 안 냄(둘째 날부터 · 설정에서도 켬) */
  const offRow=offer?'<div class="card rxOff"><div class="ot"><b>다음부터 말을 알아듣게 할까요?</b><span>약 50MB 한 번 받기 · 소리는 폰 안에만</span></div><button type="button" class="more on" data-off="on">켜기</button><button type="button" class="more" data-off="no">아니요</button></div>':'';
  body.className='rx';
  const lnH=l=>'<div class="rxBk'+(l.top?' top':'')+(l.big?' big':'')+'">'+(l.tag?'<i>'+E(l.tag)+'</i>':'')+'<span>'+E(l.text)+'</span></div>';
  body.innerHTML=sheet+(sm.lines||[]).filter(l=>l.top).map(lnH).join('')+thru+(s?(V.role?roleHero:heroPart)(s,V,{seal:today?today.mark:mineOld?'mine':null,still:!today,use,link:okV&&!V.p3}):'')
   +dp+offRow+(sm.lines||[]).filter(l=>!l.top).map(lnH).join('')+rec+tmr;   /* 8차: top 줄(못 넘음 까닭)은 맨 위 */   /* 12-18: 내 책 쪽 · 내일 예고 한 줄(core sum.lines) */
  // 넘치면 차례로 줄임(result.css 맨 아래 f1~f8)
  const hx=body.querySelector('.hx');if(hx)hx.style.justifyContent='flex-start';   /* 잴 때만 위로 붙임(가운데 정렬이면 위쪽 넘침이 안 잡힘) */
  const over=()=>{const l=body.lastElementChild;return l.offsetTop+l.offsetHeight>body.clientHeight+.5||(hx&&hx.scrollHeight>hx.clientHeight+.5)};   /* offset 은 올라오는 움직임(transform)을 안 탐 */
  const fit=()=>{fitLine(body.querySelector('.hxPa>b'));fitLine(body.querySelector('.hxMe>b'))   /* 뜻은 줄이지 않고 낱말 사이에서 줄바꿈 */};fit();
  for(const c of ['f1','f3','f4','f6','f7','f8'].concat(V.p3?['f9','f10']:[])){   /* 3장(재검수 12-19 #4): 작은 화면에서 단추 줄 접기 · 묻는 말 줄이기 */if(!over())break;body.classList.add(c);fit()}
  if(hx)hx.style.justifyContent='';
  if(s)heroWire(s,V);
  const sh=body.querySelector('.rxSheet');
  body.onclick=e=>{if(dead)return;const a=e.target.closest('[data-act]'),b=e.target.closest('[data-say]');
   const m=e.target.closest('[data-my]'),o=e.target.closest('[data-off]');
   if(m)return sayMy(m.dataset.my==='ask'?V.askBuf:V.myBuf,m);
   if(o)return offerAct(o.dataset.off,o.closest('.rxOff'));
   if(a){const open=a.dataset.act==='open';sh.classList.toggle('open',open);body.classList.toggle('rxOpen',open);if(open){sh.scrollTop=0;for(const el of sh.querySelectorAll('.chg')){el.classList.remove('go');void el.offsetWidth;el.classList.add('go')}}}
   else if(b)say(b.dataset.say,b.closest('.dp')||b)};
  // 셈 움직임(0 → n)
  const t0=performance.now()+120,nums=[...body.querySelectorAll('[data-n]')];
  const step=()=>{if(dead)return;const p=Math.min(1,Math.max(0,(performance.now()-t0)/520)),e=1-Math.pow(1-p,3);for(const el of nums)el.textContent=Math.round(+el.dataset.n*e);if(p<1)requestAnimationFrame(step)};
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)nums.forEach(el=>el.textContent=el.dataset.n);else step();
  // 「통했다」(UX_SPEC §4-4) → 도장 「탁」(§4-3 · 한 판에 한 번 · 말 카드 모서리) → 주고받기를 한 번 들려줌(상대 말 → 내 대답)
  const vibe=p=>{try{if(navigator.vibrate&&navigator.userActivation&&navigator.userActivation.hasBeenActive)navigator.vibrate(p)}catch(e){}};
  let t=.35;const wrap=body.querySelector('.hxWrap.wait');
  if(okV){later(()=>{const l=body.querySelector('.hxLink');if(l)l.classList.add('go')},.2);t=.5}
  if(wrap){later(()=>wrap.classList.remove('wait'),t);   /* −260ms: 2.4배에서 내려옴 */
   later(()=>{wrap.classList.add('hit');card.sfx('stamp');vibe(28)},t+.26);t+=.26+.3}
  if(s&&Q.get('auto')!=='0')later(async()=>{if(playing)return;if(await say(s.pa.audio,body.querySelector('.hxPa'))){await pause(.25);if(!playing)say(s.me.audio,body.querySelector('.hxMe'))}},t+.15);
  return V}

 // ── 조용한 판 인사 ──
 if(kind==='quiet'){
  const list=Array.isArray(sum.btns)&&sum.btns.length?sum.btns:gv(sum,'redo')===true?[{id:'home',label:'오늘은 여기까지',main:true}]   /* 많이 틀린 날: 더 권하지 않음 */
   :sum.canVoice?[{id:'voice',label:'이어서 말하기',sub:'1분',main:true},{id:'home',label:'저녁에 할게요'}]
   :[{id:'home',label:'오늘은 여기까지',main:true}].concat(sum.hasNext?[{id:'more',label:'한 판 더'}]:[]);
  btns.className='rBtns rxCol'+(list.length<2?' solo':'');
  const p=ask(list);pAsk(sum);paint(sum,null);   /* 단추를 먼저 그려야 몸 높이가 정해짐 */
  return end({next:await p})}

 // ── 입 판 인사: (인식이 꺼져 있었으면) 한 번 묻기 → 기록 → 카드 ──
 const asked=typeof sum.said==='string'?sum.said:null,asr=!!(sum.asr??false),inGame=gv(sum,'asked')===true;   /* 판 안에서 이미 물었으면(asked) 또 묻지 않음 · 기록은 판이 「말했어요」로 표시한 마디만 */
 let ans=asked||(asr?null:'yes');
 if(!asr&&!asked&&!inGame){
  const s=sum.sent;
  card.where(atOf(sum.scene&&sum.scene.name));card.count((sum.day||1)+'일째');
  btns.className='rBtns rxAsk';
  const p=ask([{id:'yes',label:'네, 안 듣고 말했어요'},{id:'echo',label:'따라서 말했어요'},{id:'silent',label:'이번엔 속으로만'}]);
  if(sum.micQuiet){const b=btns.querySelector('[data-id="yes"]');if(b)b.disabled=true}
  body.className='rx';
  body.innerHTML='<div class="rxAskBox">'+(s?heroPart(s,null,{ask:true}):'')+'<h2>이 말을 소리 내어 했나요?</h2><p>스스로 확인해요. 어느 쪽이든 괜찮아요.</p></div>';
  if(s){fitLine(body.querySelector('.hxMe>b'))   /* 뜻은 줄이지 않고 낱말 사이에서 줄바꿈 */;heroWire(s,{me:null});body.onclick=e=>{const b=e.target.closest('[data-say]');if(b&&!dead)say(b.dataset.say,b)}}
  ans=await p;hush();redraw=null;w1=null}
 // 답을 core 에 넘김: 「네」 = true(말하기 확인 기록) · 그 밖은 글자 그대로('echo' | 'silent')
 const after=card.commit(ans==='yes'?true:ans||undefined);   /* 인식 켜짐 = 답 없음(인식이 들은 마디만 core 가 기록) */
 sum=getSum(ans)||after||sum;
 let list=Array.isArray(sum.btns)&&sum.btns.length?sum.btns:[{id:'home',label:'오늘은 여기까지',main:true}].concat(sum.hasNext&&gv(sum,'redo')!==true?[{id:'more',label:'한 판 더'}]:[]);
 /* 3장 첫날 입 판 뒤(재검수 12-19 #3): 큰 단추 = 「오늘은 여기까지」 · 「다음 스테이지」는 작게 */
 if(sum.key&&LIVE.pilot&&LIVE.pilot(sum.key,'calm')&&LIVE.firstDay&&LIVE.firstDay(sum.key)&&list.some(b=>b.id==='home'))list=list.filter(b=>b.id==='home').map(b=>Object.assign({},b,{main:true})).concat(list.filter(b=>b.id!=='home').map(b=>Object.assign({},b,{main:false})));
 btns.className='rBtns rxCol'+(list.length<2?' solo':'');
 const p=ask(list);pAsk(sum);paint(sum,ans);
 const next=await p;hush();
 return end({next,said:ans==='yes',how:ans||undefined})}});
})();
