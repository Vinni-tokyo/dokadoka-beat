/* 대답 랠리 — 글 없이 듣고 한국어 뜻 셋 중 고르기.   규칙: DAY_RULES §0 · §2 · §3 · 화면: UX_SPEC §1 · §2 · §4-2(목업 M_hear · M_pick · M_back) · 학습: LEARNING_DESIGN §3-3(가)
   mode 'main'  본무대·뜻 4마디 · 'check' 소리 점검 3마디 · 'ear' 귀 재 보기(순서표에서는 빠졌지만 코드는 남김 · 표시 · 되짚기 없음 · 「건너뛰기」)
   한 마디 = 듣기(큰 보라 물결만 · 글 0 · 고를 칸도 안 그림) → [핵심 문제만] 「속으로 먼저 대답」 틈(내 대답 길이 + 1박 · 차오르는 막대)
             → 고르기(칸 셋이 한 번에 · 최대 4초) → 되짚기(위 = 상대 말 말풍선 + 보라 물결 · 띠 아래 = 배운 말: 일본어 32 · 소리 단추 · 읽기 · 뜻 24 · 덩어리 풀이 칸 + 원어민 소리)
   틀리면(G5): 빨강 · 흔들림 없이 고른 칸이 흐려지고 정답 칸에 연두 테 → 원어민 소리 한 번 더 → 되짚기. 본무대 오늘 핵심(마지막 마디)을 틀리면 인사 전에 한 번 더.
   상태 글은 뼈대 상태 띠 한 곳(stage.state · stage.timer). 자기 띠는 없음. 「속으로 먼저 대답」 틈은 종류 'speak'(연두).
   반주: 원칙 「센 박 = 발화 덩어리 시작」. 판을 시작할 때 이 판에서 틀 목소리마다 덩어리 시작(첫소리 + 0.2초 넘는 쉼 뒤 첫소리)을 봉투로 찾아,
         첫소리를 박에 놓았을 때 나머지 시작이 박에서 얼마나 벗어나는지 잼 → 중앙값 30ms · 최대 80ms 안이고 못 찾은 덩어리가 없을 때만 반주를 깖(그때는 목소리 첫소리마다 센 박을 다시 맞춤).
         아니면 반주 없이 목소리만(효과음은 그대로). 잰 값은 LIVE._dbg.ans.sync. 시험용: 주소에 &back=1(억지로 켬) · &back=0(끔)
   어느 문장을 어떤 꼴로 낼지는 core 가 opts.plan 으로 줌([{q:'core'|'pmean'|'amean'|'chunk', key, part, far2}]). 여기서는 후보 셋(G2~G4) · 자리(G7) · 화면 · 시간만.
   시계: AudioContext 하나 · 박 0.533초(112.5BPM) · 원어민 소리는 길이 · 빠르기 그대로. 고르기에는 박 판정이 없음(아무 때나 누름).
   돌려주는 값: {ok, mode, first:[{key,kind:'listen',ok,firstTry,q,bar,miss?}], taps:0, reps(원어민 소리 수), score:{n,of}(첫 번에 맞힌 마디), regrab(다시 붙잡은 문장 수),
                 ear:{n,of,keys}|{skip:true}(귀 재 보기만 · 이때 first 는 []) } */
(function(){'use strict';
const BPM=112.5,BEAT=60/BPM,PICK=4,esc=LIVE.esc,FORCE=/[?&]back=([01])/.exec(location.search);
if(!document.getElementById('anCss')){const l=document.createElement('link');l.id='anCss';l.rel='stylesheet';l.href='g_answer.css?v=3';document.head.append(l)}
let EXTRA=null;
const extra=()=>EXTRA||(EXTRA=fetch('extra.json').then(r=>r.json()).catch(()=>({})));
const SPK='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 7.5h3l4-3.5v12l-4-3.5H3z" fill="currentColor"/><path d="M13 7a4 4 0 0 1 0 6M15.2 4.6a7.4 7.4 0 0 1 0 10.8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';
const ASK={core:'내 대답은?',pmean:'상대가 한 말은?',amean:'무슨 뜻?',chunk:'무슨 뜻?'};
const norm=s=>String(s||'').replace(/[\s·,.?!~()]/g,'');
const clean=t=>String(t||'').replace(/,/g,' ').replace(/\s+/g,' ').trim();   // 쉼표는 모두 뺌(자료마다 쉼표가 달라 정답이 티 나지 않게 · 받아 부르기와 같은 규칙)
const join=ch=>clean(ch.map(c=>c[1]).join(' '));
// 문장을 덩어리 span 으로(쉼표는 앞 덩어리에 붙임) → 줄이 넘어갈 때 덩어리 사이에서 넘어감. 덩어리를 못 찾으면 글 그대로
const chunked=(jp,ch)=>{let at=0;const cut=[];for(const c of ch){const j=jp.indexOf(c[0],at);if(j<0)return esc(jp);cut.push(j);at=j+c[0].length}
 return cut.map((j,i)=>'<span class="c">'+esc(jp.slice(i?cut[i]:0,i+1<cut.length?cut[i+1]:jp.length))+'</span>').join('')};                           // G4: 뜻 = 덩어리 뜻을 띄어 이은 것
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

// 문제 하나 짜기. st = {pos:[지난 정답 자리…], used:Set(이미 쓴 가까운 뜻)}
function makeQ(p,X,st){
 const it=LIVE.item(p.key),s=LIVE.sent(p.key),x=X[p.key]||{},sc=LIVE.sceneOf(p.key),rec=LIVE.rec;
 const others=LIVE.order.filter(k=>k!==p.key),same=k=>LIVE.sceneOf(k)===sc,lr=others.filter(rec.learned);
 // 먼 것 순위: ① 이미 배운 다른 주고받기(같은 장면 먼저) ② 같은 장면에서 아직 안 배운 것 (③ 모자라면 그 밖)
 const far=shuffle(lr.filter(same)).concat(shuffle(lr.filter(k=>!same(k))),shuffle(others.filter(k=>same(k)&&!rec.learned(k))),others.filter(k=>!same(k)&&!rec.learned(k)));
 const near=list=>shuffle(list||[]).sort((a,b)=>st.used.has(a)-st.used.has(b));       // 같은 판에서 안 쓴 것 먼저
 const rd=o=>o.sound||o.kana||'',meRd=rd(s.me)||(x.cr||[]).join(' ');
 const who=s.role&&s.role!=='상대'?s.role:'상대',parts=it.c.map((c,i)=>({jp:c[0],rd:rd(s.me.chunks[i]||{})||(x.cr||[])[i]||'',ko:c[1]}));
 const rowPa={tag:who,jp:s.pa.jp,ko:join(it.p)},rowMe={tag:'내 대답',mine:true,jp:s.me.jp,html:chunked(s.me.jp,it.c),rd:meRd,ko:join(it.c),parts};
 let right,wrong,listen,back;
 if(p.q==='chunk'){
  const side=p.part==='c'?'c':'p',i=it[side].length-1,ch=it[side][i],co=s[side==='c'?'me':'pa'].chunks[i]||{};
  right=ch[1];listen=ch[2];
  wrong=shuffle(it.p.concat(it.c).filter(c=>c!==ch).map(c=>c[1])).concat(far.flatMap(k=>shuffle(LIVE.item(k).c.concat(LIVE.item(k).p).map(c=>c[1]))));
  back={audio:ch[2],pa:null,me:{tag:side==='c'?'내 대답 · 덩어리':who+' 말 · 덩어리',mine:side==='c',jp:ch[0],rd:rd(co)||(side==='c'&&x.cr?x.cr[i]||'':''),ko:ch[1],note:ch[side==='c'?3:4]||'',inJp:s[side==='c'?'me':'pa'].jp,inKo:join(it[side])}}}
 else if(p.q==='pmean'){
  const nr=near(x.nc);right=join(it.p);listen=it.ps;
  wrong=nr.slice(0,1).concat(far.map(k=>join(LIVE.item(k).p)),nr.slice(1));
  back={audio:it.s,pa:rowPa,me:rowMe}}
 else{
  const nr=near(x.nm),fr=far.map(k=>join(LIVE.item(k).c));right=join(it.c);listen=p.q==='amean'?it.s:it.ps;
  wrong=p.far2?fr.concat(nr):nr.slice(0,1).concat(fr,nr.slice(1));
  back={audio:it.s,pa:p.q==='amean'?null:rowPa,me:rowMe}}
 // G4: 글자가 같은 뜻은 버리고 다음 순위에서 채움
 right=clean(right);const pick=[right];for(let w of wrong){if(pick.length>=3)break;w=clean(w);if(w&&!pick.some(o=>norm(o)===norm(w)))pick.push(w)}
 while(pick.length<3)pick.push('…');
 for(const w of pick.slice(1))st.used.add(w);
 // G7: 자리는 매번 섞되, 정답 자리가 세 번 잇달아 같지 않게
 let pos;const n=st.pos.length;do{pos=Math.floor(Math.random()*3)}while(n>=2&&st.pos[n-1]===pos&&st.pos[n-2]===pos);st.pos.push(pos);
 const opts=[];let j=1;for(let i=0;i<3;i++)opts[i]=i===pos?right:pick[j++];
 return {q:p.q||'core',key:p.key,ask:ASK[p.q]||ASK.core,listen,opts,ok:pos,back}}
LIVE.answerQ=(p,st)=>extra().then(X=>makeQ(p,X,st||{pos:[],used:new Set()}));         // 시험 · 표 뽑기용

LIVE.reg('answer',{async run(stage,o){
 const mode=o.mode==='check'||o.mode==='ear'?o.mode:'main',ear=mode==='ear',X=await extra();
 if(stage.aborted)return;
 const plan=(o.plan&&o.plan.length?o.plan:mode==='main'?[{q:'chunk',key:o.key,part:'p'},{q:'pmean',key:o.key},{q:'chunk',key:o.key,part:'c'},{q:'core',key:o.key}]
  :(o.prev&&o.prev.length?o.prev:[o.key]).slice(0,3).map(key=>({q:'core',key}))).filter(p=>p&&LIVE.item(p.key));
 const st={pos:[],used:new Set()},A=stage.audio,dbg=LIVE._dbg.ans={mode,bar:0,ph:'',ok:-1};
 const nth=LIVE.rec&&LIVE.rec.day?LIVE.rec.day():o.day||1;                 // 몇 번째 하는 날(1부터)

 // ── 화면: 말 판(듣는 동안은 큰 물결만) · 상태 띠 · 손 자리(고를 칸) · 발 줄 ──
 const root=document.createElement('div');root.className='an'+(ear?' ear':'');
 root.innerHTML='<div class="anSay"><div class="anPa"></div><div class="anHear"></div></div>'
  +'<div class="anHand"><div class="anHint"></div><div class="anOpts">'+[0,1,2].map(i=>'<button type="button" class="anOpt" data-i="'+i+'"><span></span></button>').join('')+'</div><div class="anMe"></div></div>'
  +(ear?'<div class="anFoot"><button type="button" class="anSkip">건너뛰기</button></div>':'');
 stage.win.append(root);
 const $=q=>root.querySelector(q),optEl=[...root.querySelectorAll('.anOpt')],cv=stage.wave.el,hint=$('.anHint'),paEl=$('.anPa'),meEl=$('.anMe'),hand=$('.anHand');
 $('.anHear').append(cv);
 // 상태 글 · 시간 막대는 뼈대 상태 띠 하나로(막대는 왼쪽에서 오른쪽으로 차오름 · 상태 종류가 바뀌면 뼈대가 지움)
 const state=(kind,text,sub)=>stage.state(kind,text,sub||''),timer=sec=>stage.timer(sec);
 const phase=ph=>{root.dataset.ph=dbg.ph=ph;requestAnimationFrame(()=>stage.wave.redraw())};
 // 되짚기의 배운 말이 손 자리를 넘치면 한 단씩(덩어리 칸 읽기 접음 → 덩어리 칸 접음 → 일본어 26 → 24). 말줄임은 쓰지 않음
 const fit=()=>{root.dataset.fit=0;for(let f=1;f<=4&&meEl.offsetHeight>hand.clientHeight;f++)root.dataset.fit=f};
 const vib=ms=>{try{if(navigator.vibrate&&navigator.userActivation&&navigator.userActivation.hasBeenActive)navigator.vibrate(ms)}catch(e){}};

 // ── 입력: 고를 칸(누르는 즉시) · 키보드 1·2·3 · 건너뛰기 ──
 let picker=null,skipped=false,skipR;const skipP=new Promise(r=>skipR=r);
 const onPick=i=>{if(picker&&!stage.aborted){const f=picker;picker=null;f(i)}};
 optEl.forEach((b,i)=>{b.addEventListener('pointerdown',e=>{e.preventDefault();onPick(i)});b.addEventListener('click',()=>onPick(i))});
 const onKey=e=>{if(e.repeat)return;const i='123'.indexOf(e.key);if(i>=0){e.preventDefault();onPick(i)}};
 window.addEventListener('keydown',onKey);
 let replay=null;root.addEventListener('pointerdown',e=>{if(replay&&e.target.closest&&e.target.closest('.anSnd')){e.preventDefault();replay()}});
 if(ear)$('.anSkip').addEventListener('click',()=>{if(skipped)return;skipped=true;A.stop();onPick(-2);skipR(false)});
 const until=async t=>{await Promise.race([stage.at(t),skipP]);return !stage.aborted&&!skipped};
 const waitPick=dead=>new Promise(res=>{picker=res;stage.at(dead).then(()=>{if(picker===res){picker=null;res(-1)}})});

 // ── 시계 · 반주. 기다림은 파일 길이가 아니라 목소리가 끝나는 곳까지(파일 앞뒤 빈 소리는 안 셈) ──
 const span=buf=>{const e=LIVE.audio.env(buf);let i=0,j=e.length-1;while(i<j&&e[i]<.08)i++;while(j>i&&e[j]<.08)j--;return {a:i*.01,b:Math.min(buf.duration,(j+1)*.01)}};
 // 덩어리 시작(첫소리 기준 초): 첫소리 0 + 0.2초 넘게 조용한 뒤 다시 나는 첫소리
 const onsets=buf=>{const e=LIVE.audio.env(buf),sp=span(buf),a=Math.round(sp.a*100),b=Math.round(sp.b*100),o=[0];let g=-1;
  for(let x=a;x<b;x++){if(e[x]<.08){if(g<0)g=x}else{if(g>=0&&x-g>=20)o.push((x-a)*.01);g=-1}}return o};
 const utt=new Map();                                                   // 이 판에서 틀 목소리 → 덩어리 수
 for(const p of plan){const it=LIVE.item(p.key);
  if(p.q==='chunk'){const c=it[p.part==='c'?'c':'p'];utt.set(c[c.length-1][2],1)}
  else{utt.set(p.q==='amean'?it.s:it.ps,p.q==='amean'?it.c.length:it.p.length);if(!ear)utt.set(it.s,it.c.length)}}
 const sync=dbg.sync={back:false,n:0,unk:0,med:null,max:null,at:[]};
 {const err=[];let fail=false;
  for(const [id,n] of utt){let buf=null;try{buf=await A.load(id)}catch(e){fail=true}if(stage.aborted){window.removeEventListener('keydown',onKey);return}if(!buf)continue;
   const on=onsets(buf);if(on.length<n)sync.unk++;for(const t of on)err.push(Math.abs(t-Math.round(t/BEAT)*BEAT)*1000)}
  err.sort((a,b)=>a-b);sync.n=err.length;
  if(err.length){sync.med=Math.round(err[err.length>>1]);sync.max=Math.round(err[err.length-1])}
  sync.back=FORCE?FORCE[1]==='1':!fail&&!sync.unk&&err.length>0&&sync.med<=30&&sync.max<=80}
 const back=sync.back,T0=stage.beat.start(BPM,{quiet:!back});
 let reps=0,opening=true;
 // 목소리 하나 틀기 → 목소리가 끝나는 ctx 시각. 반주가 있으면 첫소리가 센 박(박 0)이 되게 반주를 다시 맞춤(판 첫 소리는 시작 박 4개 뒤)
 const sayBuf=(buf,lead)=>{const sp=span(buf);let on=A.ctx.currentTime+lead+sp.a;
  if(back){if(opening)on=Math.max(on,T0+4*BEAT);stage.beat.start(BPM,{at:on})}opening=false;
  const h=A.playBuf(buf,{when:on-sp.a});reps++;sync.at.push(Math.round((h.when+sp.a-on)*1e4)/10);return h.when+sp.b};
 const say=async(id,lead)=>{const buf=await A.load(id);if(stage.aborted||skipped)return false;return until(sayBuf(buf,lead)+.18)};

 // ── 마디 하나 ──
 async function bar(q,i,total,again){
  dbg.bar=i+1;dbg.ok=q.ok;dbg.q=q.q;dbg.key=q.key;
  const from=q.q==='amean'?'내 대답':q.q==='chunk'?q.back.me.tag:'상대 말',B=q.back;
  optEl.forEach((b,k)=>{b.className='anOpt';b.firstChild.textContent=q.opts[k]});
  hint.textContent=ear?'아직 안 배운 말이에요. 몇 개나 들리는지만 볼게요':nth<=3&&i===0&&!again?'듣고 나면 고를 뜻이 나와요':'';
  timer(0);phase('listen');state('listen',again?'듣기 · 한 번 더':'듣기 · 글 없이',from);
  if(!await say(q.listen,i===0&&!again?2*BEAT:.3))return null;            // 판 첫 소리 앞은 2박 숨(반주가 있으면 시작 박 4)
  if(q.q==='core'&&!ear){                                                // 속으로 먼저 대답: 내 대답 길이 + 1박 동안 고를 칸을 안 띄움
   const sb=await A.load(B.audio),sp=span(sb),d=Math.max(.8,sp.b-sp.a)+BEAT;if(stage.aborted)return null;
   hint.textContent='';phase('think');state('speak','속으로 먼저 대답');timer(d);
   if(!await until(A.ctx.currentTime+d))return null}
  hint.textContent='';phase('pick');state('pick',q.ask);timer(PICK);
  const got=await waitPick(A.ctx.currentTime+PICK);
  if(stage.aborted||skipped)return null;
  timer(0);
  const ok=got===q.ok;
  if(ear){if(got>=0)optEl[got].classList.add('sel');phase('held');if(!await until(A.ctx.currentTime+.45))return null;return {ok,miss:got<0}}
  phase('held');
  if(ok){optEl.forEach((b,k)=>b.classList.add(k===got?'ok':'off'));state('review','이 말이에요','맞아요');stage.sfx('perfect');vib(12);
   stage.glow('me');stage.wait(.12).then(v=>{if(v)stage.glow(null)})}
  else{                                                                  // G5: 고른 칸이 흐려지고(흔들림 · 빨강 없음) 200ms 뒤 정답 칸에 연두 테
   optEl.forEach((b,k)=>{if(k!==q.ok)b.classList.add(k===got?'no':'off')});state('review','이 말이에요','다시 붙잡은 문장');
   if(!await until(A.ctx.currentTime+.36))return null;optEl[q.ok].classList.add('ok')}
  stage.wait(.16).then(v=>{if(v)optEl.forEach((b,k)=>{if(k!==q.ok)b.classList.add('gone')})});      // 안 고른 칸은 접음
  if(!ok&&q.listen!==B.audio){                                           // 원어민 소리 한 번 더(되짚기 소리가 같은 소리면 되짚기가 곧 「한 번 더」)
   phase('again');state('listen','듣기 · 한 번 더',from);
   if(!await say(q.listen,.3))return null;state('review','이 말이에요','다시 붙잡은 문장')}
  // 되짚기: 위(말 판) = 상대 말 말풍선 + 보라 물결 · 띠 아래 = 배운 말(일본어 큼 + 소리 단추 · 읽기 · 뜻 · 덩어리 풀이 칸). 고른 칸은 접고, 맞았는지는 띠 오른쪽 작은 글만
  const m=B.me;
  paEl.innerHTML=B.pa?'<small>'+esc(B.pa.tag)+'</small><b class="jp" lang="ja">'+esc(B.pa.jp)+'</b><span>'+esc(B.pa.ko)+'</span>':'';
  meEl.className='anMe'+(m.mine?' mine':'');
  const at=m.inJp?m.inJp.indexOf(m.jp):-1;
  meEl.innerHTML='<small>'+esc(m.tag)+'</small><b class="jp anJp" lang="ja">'+(m.html||esc(m.jp))+'</b>'
   +'<div class="anRow"><div class="anTx">'+(m.rd?'<i>'+esc(m.rd)+'</i>':'')+'<span>'+esc(m.ko)+'</span></div><button type="button" class="anSnd" aria-label="한 번 더 듣기">'+SPK+'</button></div>'
   +(m.note?'<em>'+esc(m.note)+'</em>':'')
   +(m.parts?'<div class="anParts">'+m.parts.map(c=>'<div><b class="jp" lang="ja">'+esc(c.jp)+'</b>'+(c.rd?'<i>'+esc(c.rd)+'</i>':'')+'<span>'+esc(c.ko)+'</span></div>').join('')+'</div>'
     :at>=0?'<div class="anParts"><div class="anIn"><b class="jp" lang="ja">'+esc(m.inJp.slice(0,at))+'<u>'+esc(m.jp)+'</u>'+esc(m.inJp.slice(at+m.jp.length))+'</b><span>'+esc(m.inKo)+'</span></div></div>':'')
   +'<div class="anMoment"></div>';
  const bb=await A.load(B.audio);
  if(!await until(A.ctx.currentTime+(ok?.25:.1)))return null;
  phase('back');fit();
  // 원어민 소리 한 번 → 0.8초(글 읽을 틈) 뒤 다음 마디. 소리 단추를 누르면 한 번 더 듣고 그만큼 기다림(소리가 나는 동안 누른 것은 안 받음)
  const snd=meEl.querySelector('.anSnd');let end=0;
  const hear=lead=>{end=sayBuf(bb,lead);snd.classList.add('on');const e=end;stage.at(e).then(()=>{if(e===end)snd.classList.remove('on')})};
  hear(.12);replay=()=>{if(A.ctx.currentTime<end)return;vib(8);hear(.03)};
  while(A.ctx.currentTime<end+.8)if(!await until(end+.8)){replay=null;return null}
  replay=null;
  if(ok&&q.learned){meEl.querySelector('.anMoment').textContent='2분 전엔 그냥 소리였던 말이에요';if(!await until(A.ctx.currentTime+1.2))return null}
  return {ok,miss:got<0}}

 // ── 한 판 ──
 const first=[],total=plan.length;let n=0,out=null;const lost=new Set();
 // 본무대 마지막 마디(오늘 핵심)를 맞힌 직후 한 줄 — 뼈대가 판 끝에 같은 글을 따로 띄우므로(core 의 learned) 겹치지 않게 opts.moment===true 일 때만
 const moment=mode==='main'&&!o.restart&&o.moment===true;
 const mk=i=>{const q=makeQ(plan[i],X,st);q.learned=moment&&i===total-1&&q.q==='core'&&q.key===o.key;return q};
 try{
  for(let i=0;i<total;i++){
   const q=mk(i),r=await bar(q,i,total,false);if(!r)break;
   first.push(Object.assign({key:q.key,kind:'listen',ok:r.ok,firstTry:true,q:q.q,bar:i+1},r.miss?{miss:true}:{}));if(r.ok)n++;else lost.add(q.key)}
  if(!stage.aborted&&!skipped&&first.length===total){
   const last=plan[total-1],f=first[total-1];let ok=true;
   if(mode==='main'&&!o.restart&&last.q==='core'&&last.key===o.key){ok=f.ok;
    if(!f.ok){                                                           // 오늘 핵심을 틀리면 인사 전에 한 번 더(첫 번에는 안 넣음)
     const r=await bar(mk(total-1),total-1,total,true);
     if(r){first.push(Object.assign({key:last.key,kind:'listen',ok:r.ok,firstTry:false,q:'core',bar:total},r.miss?{miss:true}:{}));ok=r.ok}}}
   if(!stage.aborted){
    out=ear?{ok:true,mode,first:[],taps:0,reps,ear:{n,of:total,keys:plan.map(p=>p.key)}}
           :{ok,mode,first,taps:0,reps,score:{n,of:total},regrab:lost.size}}}
  else if(skipped&&!stage.aborted)out={ok:true,mode,first:[],taps:0,reps,ear:{skip:true}}}
 finally{window.removeEventListener('keydown',onKey);picker=null;replay=null;stage.beat.stop();stage.timer(0)}
 return out||undefined}});
})();
