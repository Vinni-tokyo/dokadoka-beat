/* 대답 랠리 — 글 없이 듣고 한국어 뜻 셋 중 고르기.   규칙: DAY_RULES §0 · §2 · §3 · 화면: UX_SPEC §1 · §2 · §4-2(목업 M_hear · M_pick · M_back) · 학습: LEARNING_DESIGN §3-3(가)
   mode 'main'  본무대·뜻 4마디 · 'check' 소리 점검 3마디 · 'ear' 귀 재 보기(순서표에서는 빠졌지만 코드는 남김 · 표시 · 되짚기 없음 · 「건너뛰기」)
   한 마디 = 듣기(큰 보라 물결만 · 글 0 · 고를 칸도 안 그림) → [핵심 문제만] 「속으로 먼저 대답」 틈(내 대답 길이 + 1박 · 차오르는 막대)
             → 고르기(칸 셋이 한 번에 · 최대 4초) → 되짚기(위 = 상대 말 말풍선 + 보라 물결 · 띠 아래 = 배운 말: 일본어 32 · 소리 단추 · 읽기 · 뜻 24 · 덩어리 풀이 칸 + 원어민 소리)
   틀리면(G5): 빨강 · 흔들림 없이 고른 칸이 흐려지고 정답 칸에 연두 테 → 원어민 소리 한 번 더 → 되짚기. 본무대 오늘 핵심(마지막 마디)을 틀리면 인사 전에 한 번 더.
   상태 글은 뼈대 상태 띠 한 곳(stage.state · stage.timer). 자기 띠는 없음. 「속으로 먼저 대답」 틈은 종류 'think'(연두 · 말풍선 그림 — 마이크가 아님).
   반주: 원칙 「센 박 = 발화 덩어리 시작」. 판을 시작할 때 이 판에서 틀 목소리마다 덩어리 시작(첫소리 + 0.2초 넘는 쉼 뒤 첫소리)을 봉투로 찾아,
         첫소리를 박에 놓았을 때 나머지 시작이 박에서 얼마나 벗어나는지 잼 → 중앙값 30ms · 최대 80ms 안이고 못 찾은 덩어리가 없을 때만 반주를 깖(그때는 목소리 첫소리마다 센 박을 다시 맞춤).
         아니면 반주 없이 목소리만(효과음은 그대로). 잰 값은 LIVE._dbg.ans.sync. 시험용: 주소에 &back=1(억지로 켬) · &back=0(끔)
   뜻 글(12-17 3차): 문장 뜻은 뼈대 LIVE.ko(key,'me'|'pa') · 덩어리 뜻은 LIVE.koChunks — 소개 · 홈 · 결과와 글자까지 같은 글(없으면 덩어리 뜻을 이은 옛 값).
         헷갈림 보기(extra.json nm · nc)는 정답과 물음표 · 쉼표 · 괄호 · 조사 한 글자만 다르면 버리고 다른 문장 뜻으로 채움. 정답에 쉼표가 있으면 헷갈림 보기도 같은 자리에 쉼표.
   배운 대로 고르면 틀리는 보기 막기(12-17 4차 N1): 덩어리 뜻과 문장 뜻이 다른 낱말인 문장(예 よろしいですか = 덩어리 「괜찮으세요?」 · 문장 「이걸로 다 되셨어요?」)에서
         ① 덩어리 문제의 정답 글 = 문장 뜻에 나오는 낱말(끝 덩어리 뜻이 문장 뜻의 끝과 다르면 문장 뜻 끝에서 같은 낱말 수 · 되짚기에 「낱말 그대로는 …」 한 줄)
         ② 문장 뜻 문제의 오답에서 「그 문장 덩어리 뜻에는 있고 문장 뜻에는 없는 낱말」이 든 글은 뺌(예 「이쪽으로 괜찮으세요?」 · 「이름은 뭐예요?」)
         ③ 덩어리 문제의 오답은 정답 · 낱말 그대로 뜻과 같은 낱말(조사만 다른 것 · 돼/되 첫 글자 같은 것)이 들면 뺌 · 괄호 풀이는 떼고 보임
   같은 판에서 정답 글이 겹치지 않게(N8 · N9): 「대답 뜻」(amean) 문제가 같은 문장의 「핵심」과 한 판에 있으면 「상대 말 뜻」(pmean)으로 바꿈(둘 다 정답 글 = 내 대답 뜻이라).
         다시 시작 판 본무대가 모두 「핵심」이면 둘을 상대 말 뜻 · 덩어리 문제로 — 그 판에서 두 번째로 나오는 문장 · 오늘 이미 핵심으로 물은 문장만 바꿈(그날 첫 핵심은 기록에 쓰이므로 그대로 둠)
   어느 문장을 어떤 꼴로 낼지는 core 가 opts.plan 으로 줌([{q:'core'|'pmean'|'amean'|'chunk', key, part, far2}]). 여기서는 후보 셋(G2~G4) · 자리(G7) · 화면 · 시간만.
   시계: AudioContext 하나 · 박 0.533초(112.5BPM) · 원어민 소리는 길이 · 빠르기 그대로. 고르기에는 박 판정이 없음(아무 때나 누름).
   돌려주는 값: {ok, mode, first:[{key,kind:'listen',ok,firstTry,q,bar,miss?}], taps:0, reps(원어민 소리 수), score:{n,of}(첫 번에 맞힌 마디), regrab(다시 붙잡은 문장 수),
                 ear:{n,of,keys}|{skip:true}(귀 재 보기만 · 이때 first 는 []) } */
(function(){'use strict';
const AUTO=/[?&]auto=1/.test(location.search),BPM=112.5,BEAT=60/BPM,PICK=4,esc=LIVE.esc,FORCE=/[?&]back=([01])/.exec(location.search);
if(!document.getElementById('anCss')){const l=document.createElement('link');l.id='anCss';l.rel='stylesheet';l.href='g_answer.css?v=6';document.head.append(l)}
let EXTRA=null;
const extra=()=>EXTRA||(EXTRA=LIVE.extra().catch(()=>({})));   /* 1권 · 2권 덧자료 합친 것(core) */
const SPK='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 7.5h3l4-3.5v12l-4-3.5H3z" fill="currentColor"/><path d="M13 7a4 4 0 0 1 0 6M15.2 4.6a7.4 7.4 0 0 1 0 10.8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';
const ASK={core:'내 대답은?',pmean:'상대가 한 말은?',amean:'무슨 뜻?',chunk:'무슨 뜻?'};
const norm=s=>String(s||'').replace(/[\s·,.?!~()]/g,'');
const clean=t=>String(t||'').replace(/,/g,' ').replace(/\s+/g,' ').trim();
const join=ch=>clean(ch.map(c=>c[1]).join(' '));                                     // 옛 값: 덩어리 뜻을 띄어 이은 것
const KO=(k,who)=>(LIVE.ko&&LIVE.ko(k,who))||join(LIVE.item(k)[who==='pa'?'p':'c']);   // 문장 뜻 한 곳(소개 · 홈 · 결과와 같은 글)
const KC=(k,who)=>{const a=LIVE.koChunks?LIVE.koChunks(k,who):[];return a.length?a:LIVE.item(k)[who==='pa'?'p':'c'].map(c=>c[1])};
// 헷갈림 보기 다듬기: 괄호 풀이는 빼고, 정답에 쉼표가 있으면 같은 자리(같은 첫마디 뒤 · 아니면 끝에서 같은 낱말 수 앞)에 쉼표를 넣음 → 쉼표로 정답이 티 나지 않게
const bare=t=>String(t||'').replace(/\s*\(.*?\)/g,'').replace(/\s+/g,' ').trim();
function likeRight(w,right){w=bare(w);const i=right.indexOf(',');if(i<0||w.includes(','))return w;
 const head=right.slice(0,i),ws=w.split(' ');if(w.startsWith(head+' '))return head+','+w.slice(head.length);
 const nt=right.slice(i+1).trim().split(' ').length,nh=head.split(' ').length,at=ws.length>nt?ws.length-nt:nh<ws.length?nh:0;
 return at?ws.slice(0,at).join(' ')+', '+ws.slice(at).join(' '):w}
// 정답과 사실상 같은 글인가: 물음표 · 쉼표 · 띄어쓰기 · 괄호 풀이만 다르거나, 조사 한 글자만 다름
const PT='은는이가을를도에',core=t=>norm(bare(t));
function alike(a,b){a=core(a);b=core(b);if(a===b)return true;if(Math.abs(a.length-b.length)>1)return false;
 let i=0;while(i<a.length&&i<b.length&&a[i]===b[i])i++;const A=a.slice(i),B=b.slice(i);
 if(a.length===b.length)return A.slice(1)===B.slice(1)&&PT.includes(A[0])&&PT.includes(B[0]);
 const l=A.length>B.length?A:B,sh=A.length>B.length?B:A;return l.slice(1)===sh&&PT.includes(l[0])}
// 낱말 줄기: 괄호 풀이 · 문장 부호를 떼고, 낱말 끝 조사 하나를 뗌(「역무원이」 = 「역무원」 · 「커피나」 = 「커피랑」)
const JOSA=/(으로|에서|은|는|이|가|을|를|도|에|엔|로|랑|나|와|과)$/;
const stems=t=>bare(t).replace(/[·,.?!~]/g,' ').split(/\s+/).filter(Boolean).map(w=>w.replace(JOSA,'')||w);
// 덫 낱말: 그 문장 덩어리 뜻에는 있는데 문장 뜻(정답 글)에는 없는 낱말 → 이것이 든 오답은 덩어리로 배운 사람에게 정답처럼 보임
const trapOf=(chunks,right)=>{const r=new Set(stems(right));return new Set(chunks.flatMap(stems).filter(w=>!r.has(w)))};
const hasAny=(t,set)=>set.size>0&&stems(t).some(w=>set.has(w));
// 덩어리 문제 오답 거르기: 정답과 같은 낱말이 들었거나 첫 글자가 같은 낱말(돼요 · 되셨어요)이 있으면 가까운 글
const head=w=>w.replace(/^[돼됐]/,'되')[0];
const kin=(a,b)=>{const A=stems(a),B=stems(b);return A.some(x=>B.some(y=>x===y||head(x)===head(y)))};
// 끝 덩어리의 뜻을 문장 뜻에 나오는 낱말로: 덩어리 뜻이 문장 뜻의 끝과 같으면 그대로, 아니면 문장 뜻 끝에서 같은 낱말 수만큼
function tailOf(sent,chunk){const c=bare(chunk);if(!c||!sent||norm(sent).endsWith(norm(c)))return c;return sent.split(' ').slice(-c.split(' ').length).join(' ')}
// 같은 판에서 정답 글이 겹치지 않게 문제 꼴 바꾸기(머리 주석 N8 · N9). CORED = 오늘 이미 핵심으로 물은 문장(이 페이지에서)
const CORED=new Set();
function vary(plan,restartMain){
 plan=plan.map(p=>p.q==='amean'&&plan.some(x=>(x.q||'core')==='core'&&x.key===p.key)&&!plan.some(x=>x.q==='pmean'&&x.key===p.key)?{q:'pmean',key:p.key}:p);
 if(restartMain&&plan.length>=3&&plan.every(p=>(p.q||'core')==='core')){
  const seen=new Set(),day=LIVE.today(),ok=plan.map((p,i)=>{const dup=seen.has(p.key);seen.add(p.key);return dup||CORED.has(day+p.key)?i:-1}).filter(i=>i>=0).slice(-2);
  ok.forEach((i,n)=>{plan[i]=n===ok.length-1&&ok.length>1?{q:'chunk',key:plan[i].key,part:'p'}:{q:'pmean',key:plan[i].key}})}
 return plan}
LIVE.answerPlan=vary;                                                                // 시험용
// 문장을 덩어리 span 으로(쉼표는 앞 덩어리에 붙임) → 줄이 넘어갈 때 덩어리 사이에서 넘어감. 덩어리를 못 찾으면 글 그대로
const chunked=(jp,ch)=>{let at=0;const cut=[];for(const c of ch){const j=jp.indexOf(c[0],at);if(j<0)return esc(jp);cut.push(j);at=j+c[0].length}
 return cut.map((j,i)=>'<span class="c">'+esc(jp.slice(i?cut[i]:0,i+1<cut.length?cut[i+1]:jp.length))+'</span>').join('')};
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

// 문제 하나 짜기. st = {pos:[지난 정답 자리…], used:Set(이미 쓴 가까운 뜻)}
function makeQ(p,X,st){
 const it=LIVE.item(p.key),s=LIVE.sent(p.key),x=X[p.key]||{},sc=LIVE.sceneOf(p.key),rec=LIVE.rec;
 const others=LIVE.order.filter(k=>k!==p.key&&(!LIVE.volKind||LIVE.volKind(k)===LIVE.volKind(p.key))),   /* 12-22 틀린 보기는 같은 책에서(1권 · 2권 = 하나 · 시편 = 따로) */
 same=k=>LIVE.sceneOf(k)===sc,lr=others.filter(rec.learned);
 // 먼 것 순위: ① 이미 배운 다른 주고받기(같은 장면 먼저) ② 같은 장면에서 아직 안 배운 것 (③ 모자라면 그 밖)
 const far=shuffle(lr.filter(same)).concat(shuffle(lr.filter(k=>!same(k))),shuffle(others.filter(k=>same(k)&&!rec.learned(k))),others.filter(k=>!same(k)&&!rec.learned(k)));
 // 가까운 뜻: 정답(지금 글 · 옛 이은 글)과 사실상 같은 것은 버림 · 같은 판에서 안 쓴 것 먼저 · 쉼표는 정답 꼴로
 const near=(list,right,old)=>shuffle((list||[]).filter(w=>!alike(w,right)&&!alike(w,old))).map(w=>likeRight(w,right)).sort((a,b)=>st.used.has(a)-st.used.has(b));
 const rd=o=>o.sound||o.kana||'',meRd=rd(s.me)||(x.cr||[]).join(' ');
 const who=s.role&&s.role!=='상대'?s.role:'상대',kcMe=KC(p.key,'me'),parts=it.c.map((c,i)=>({jp:c[0],rd:rd(s.me.chunks[i]||{})||(x.cr||[])[i]||'',ko:kcMe[i]||c[1]}));
 const rowPa={tag:who,jp:s.pa.jp,ko:KO(p.key,'pa')},rowMe={tag:'내 대답',mine:true,jp:s.me.jp,html:chunked(s.me.jp,it.c),rd:meRd,ko:KO(p.key,'me'),parts};
 let right,wrong,listen,back;
 if(p.q==='chunk'){
  const side=p.part==='c'?'c':'p',i=it[side].length-1,ch=it[side][i],co=s[side==='c'?'me':'pa'].chunks[i]||{};
  const sd=side==='c'?'me':'pa',lit=bare(KC(p.key,sd)[i]||ch[1]);
  right=tailOf(KO(p.key,sd),lit)||lit;listen=ch[2];                       // 정답 글 = 문장 뜻에 나오는 낱말(다르면 되짚기에 낱말 그대로 뜻도)
  const far0=w=>!kin(w,right)&&!kin(w,lit);                              // 같은 문장의 다른 덩어리: 보이는 글도 문장 뜻 낱말로 · 낱말 그대로 뜻이 정답과 가까워도 뺌(いいです 문제에 「괜찮으세요?」)
  const own=['p','c'].flatMap(d=>it[d].map((c,j)=>{const l=bare(c[1]),t=j===it[d].length-1?tailOf(KO(p.key,d==='c'?'me':'pa'),l)||l:l;return c!==ch&&far0(l)&&far0(t)?t:''})).filter(Boolean);
  wrong=shuffle(own).concat(far.flatMap(k=>shuffle(LIVE.item(k).c.concat(LIVE.item(k).p).map(c=>bare(c[1])))).filter(far0));
  back={audio:ch[2],pa:null,me:{tag:side==='c'?'내 대답 · 덩어리':who+' 말 · 덩어리',mine:side==='c',jp:ch[0],rd:rd(co)||(side==='c'&&x.cr?x.cr[i]||'':''),ko:right,lit:alike(lit,right)?'':lit,note:ch[side==='c'?3:4]||'',inJp:s[sd].jp,inKo:KO(p.key,sd)}}}
 else if(p.q==='pmean'){
  right=KO(p.key,'pa');listen=it.ps;const nr=near(x.nc,right,join(it.p)),trap=trapOf(KC(p.key,'pa'),right);
  wrong=nr.slice(0,1).concat(far.map(k=>KO(k,'pa')),nr.slice(1)).filter(w=>!hasAny(w,trap));
  back={audio:it.s,pa:rowPa,me:rowMe}}
 else{
  right=KO(p.key,'me');listen=p.q==='amean'?it.s:it.ps;const nr=near(x.nm,right,join(it.c)),fr=far.map(k=>KO(k,'me')),trap=trapOf(KC(p.key,'me'),right);
  wrong=(p.far2?fr.concat(nr):nr.slice(0,1).concat(fr,nr.slice(1))).filter(w=>!hasAny(w,trap));
  back={audio:it.s,pa:p.q==='amean'?null:rowPa,me:rowMe}}
 // G4: 글자가 같은(물음표 · 쉼표 · 조사 한 글자만 다른 것도) 뜻은 버리고 다음 순위에서 채움. 정답 글은 손대지 않음(소개에서 본 글 그대로)
 const pick=[right];for(let w of wrong){if(pick.length>=3)break;w=String(w||'').trim();if(w&&!pick.some(o=>alike(o,w)))pick.push(w)}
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
 if(!ear)plan.splice(0,plan.length,...vary(plan,mode==='main'&&!!o.restart));
 const st={pos:[],used:new Set()},A=stage.audio,dbg=LIVE._dbg.ans={mode,bar:0,ph:'',ok:-1};
 const rec=LIVE.rec,nth=rec&&rec.day?rec.day():o.day||1;                   // 몇 번째 하는 날(1부터)
 const newKey=rec.kept().concat(rec.learned(o.key)?[]:[o.key]);              // 오늘 새로 배우는(배운) 말 — 소리 점검 띠의 「어제 배운 말」은 이것이 아닌 문장에만

 // ── 화면: 말 판(듣는 동안은 큰 물결만) · 상태 띠 · 손 자리(고를 칸) · 발 줄 ──
 const root=document.createElement('div');root.className='an'+(ear?' ear':'');
 root.innerHTML='<div class="anSay"><div class="anPa"></div><div class="anHear"></div><button type="button" class="anRe" aria-label="한 번 더 듣기">'+SPK+'</button></div>'
  +'<div class="anHand"><div class="anHint"></div><div class="anOpts">'+[0,1,2].map(i=>'<button type="button" class="anOpt" data-i="'+i+'"><span></span></button>').join('')+'</div><div class="anMe"></div></div>'
  +(ear?'<div class="anFoot"><button type="button" class="anSkip">건너뛰기</button></div>':'');
 stage.win.append(root);
 const $W=document.getElementById('win');   /* 띠(#band)와 말 판이 함께 읽는 --say 를 잠깐 바꾸는 곳 */
 const $=q=>root.querySelector(q),optEl=[...root.querySelectorAll('.anOpt')],cv=stage.wave.el,hint=$('.anHint'),paEl=$('.anPa'),meEl=$('.anMe'),hand=$('.anHand');
 $('.anHear').append(cv);
 // 상태 글 · 시간 막대는 뼈대 상태 띠 하나로(막대는 왼쪽에서 오른쪽으로 차오름 · 상태 종류가 바뀌면 뼈대가 지움)
 const state=(kind,text,sub)=>stage.state(kind,text,sub||''),timer=sec=>stage.timer(isFinite(sec)?sec:0);
 /* 3장 시범 첫날(검수 12-19 S5 #1 · #4): 본무대(새 말 첫날)는 고를 때까지 기다림(시간 막대 없음) · 「속으로 먼저 대답」 틈에 상대 말 뜻 한 줄(흐리게 · 답은 안 보임) */
 const calm1=mode==='main'&&!o.restart&&!!(o.pilot&&o.pilot.calm);
 const phase=ph=>{root.dataset.ph=dbg.ph=ph;requestAnimationFrame(()=>stage.wave.redraw())};
 // 되짚기의 배운 말이 손 자리를 넘치면 한 단씩(덩어리 칸 읽기 접음 → 덩어리 칸 접음 → 일본어 26 → 24). 말줄임은 쓰지 않음
 const fit=(pad=0)=>{root.dataset.fit=0;for(let f=1;f<=4&&meEl.offsetHeight>hand.clientHeight-pad;f++)root.dataset.fit=f};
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
 /* 8차: 고르는 동안 다시 듣기(보라 스피커 · 다시 들으면 고를 시간이 소리 끝부터 다시) · 1장에서는 고를 시간 6초 */
 let dl=0,curQ=null,reEnd=0;const PICKN=calm1?Infinity:(n=>n&&n.c&&n.c.n===1?6:PICK)(LIVE.map&&LIVE.map.next&&LIVE.map.next());
 const waitPick=dead=>new Promise(res=>{picker=res;dl=dead;(async()=>{while(picker===res){await stage.at(dl);if(stage.aborted||A.ctx.currentTime>=dl-.02)break}if(picker===res){picker=null;res(-1)}})()});
 root.querySelector('.anRe').addEventListener('pointerdown',async e=>{e.preventDefault();if(!picker||!curQ||A.ctx.currentTime<reEnd)return;const buf=await A.load(curQ.listen);if(!picker||stage.aborted)return;
  const sp=span(buf),h=A.playBuf(buf,{});reps++;reEnd=h.when+sp.b;dl=Math.max(dl,reEnd+PICKN);timer(dl-A.ctx.currentTime);vib(8)});

 // ── 시계 · 반주. 기다림은 파일 길이가 아니라 목소리가 끝나는 곳까지(파일 앞뒤 빈 소리는 안 셈) ──
 const span=buf=>{const e=LIVE.audio.env(buf);let i=0,j=e.length-1;while(i<j&&e[i]<.08)i++;while(j>i&&e[j]<.08)j--;return {a:i*.01,b:Math.min(buf.duration,(j+1)*.01)}};
 // 덩어리 시작(첫소리 기준 초): 첫소리 0 + 0.2초 넘게 조용한 뒤 다시 나는 첫소리
 const onsets=buf=>{const e=LIVE.audio.env(buf),sp=span(buf),a=Math.round(sp.a*100),b=Math.round(sp.b*100),o=[0];let g=-1;
  for(let x=a;x<b;x++){if(e[x]<.08){if(g<0)g=x}else{if(g>=0&&x-g>=20)o.push((x-a)*.01);g=-1}}return o};
 const utt=new Map();                                                   // 이 판에서 틀 목소리 → 덩어리 수
 for(const p of plan){const it=LIVE.item(p.key);if(p.q==='word')continue;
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

 /* 12-22 시편 검수 🟡5(모든 권): 「조금 뒤 한 번 더」는 실제로 다시 묻는 물음에만 — 본무대 마지막 핵심(첫 번) · 하루 판 소리 점검(core 가 본무대 · 역할 대화에서 다시 물음 = o.reask) */
 const reAsk=(q,i,total,again)=>!again&&(mode==='main'&&!o.restart&&i===total-1&&q.q==='core'&&q.key===o.key||mode==='check'&&o.reask===true)?'조금 뒤 한 번 더':'';
 // ── 마디 하나 ──
 async function bar(q,i,total,again){
  dbg.bar=i+1;dbg.ok=q.ok;dbg.q=q.q;dbg.key=q.key;if(q.q==='core'&&!ear)CORED.add(LIVE.today()+q.key);
  const from=q.tag||(mode==='check'&&!newKey.includes(q.key)&&rec.learned(q.key)?(rec.gap()===0&&nth<=2?'어제 배운 말':'전에 배운 말'):q.q==='amean'?'내 대답':q.q==='chunk'?q.back.me.tag:'상대 말'),B=q.back;   /* 12-19 재검수 N6: core 가 붙인 이름표(「아까 틀린 말」)가 먼저 */
  optEl.forEach((b,k)=>{b.className='anOpt';b.firstChild.textContent=q.opts[k]});
  hint.textContent=ear?'아직 안 배운 말이에요. 몇 개나 들리는지만 볼게요':nth<=3&&i===0&&!again?'듣고 나면 고를 뜻이 나와요':'';
  timer(0);phase('listen');state('listen',again?'듣기 · 한 번 더':'듣기 · 글 없이',from);
  if(!await say(q.listen,i===0&&!again?2*BEAT:.3))return null;            // 판 첫 소리 앞은 2박 숨(반주가 있으면 시작 박 4)
  if(q.q==='core'&&!ear){                                                // 속으로 먼저 대답: 내 대답 길이 + 1박 동안 고를 칸을 안 띄움
   const sb=await A.load(B.audio),sp=span(sb),d=Math.max(.8,sp.b-sp.a)+BEAT;if(stage.aborted)return null;
   hint.textContent=calm1?'상대 말 · '+KO(q.key,'pa'):'';hint.classList.toggle('dim',calm1);phase('think');state('think','속으로 먼저 대답');{const bd=document.getElementById('band');if(!bd||bd.hidden)state('speak','속으로 먼저 대답')}timer(d);   /* 'think' = 말풍선 그림 띠(뼈대에 없으면 옛 마이크 띠) */
   if(!await until(A.ctx.currentTime+d))return null}
  hint.textContent='';hint.classList.remove('dim');phase('pick');state('pick',q.ask);timer(PICKN);curQ=q;
  const got=await waitPick(A.ctx.currentTime+PICKN);curQ=null;
  if(stage.aborted||skipped)return null;
  timer(0);
  const ok=got===q.ok;
  if(ear){if(got>=0)optEl[got].classList.add('sel');phase('held');if(!await until(A.ctx.currentTime+.45))return null;return {ok,miss:got<0}}
  phase('held');
  if(ok){optEl.forEach((b,k)=>b.classList.add(k===got?'ok':'off'));state('review','이 말이에요','맞아요');stage.sfx('perfect');vib(12);
   stage.glow('me');stage.wait(.12).then(v=>{if(v)stage.glow(null)})}
  else{                                                                  // G5: 고른 칸이 흐려지고(흔들림 · 빨강 없음) 200ms 뒤 정답 칸에 연두 테
   optEl.forEach((b,k)=>{if(k!==q.ok)b.classList.add(k===got?'no':'off')});state('review','이 말이었어요',reAsk(q,i,total,again));
   if(!await until(A.ctx.currentTime+.36))return null;optEl[q.ok].classList.add('ok')}
  stage.wait(.16).then(v=>{if(v)optEl.forEach((b,k)=>{if(k!==q.ok)b.classList.add('gone')})});      // 안 고른 칸은 접음
  if(!ok&&q.listen!==B.audio){                                           // 원어민 소리 한 번 더(되짚기 소리가 같은 소리면 되짚기가 곧 「한 번 더」)
   phase('again');state('listen','듣기 · 한 번 더',from);
   if(!await say(q.listen,.3))return null;state('review','이 말이었어요',reAsk(q,i,total,again))}
  // 되짚기: 위(말 판) = 상대 말 말풍선 + 보라 물결 · 띠 아래 = 배운 말(일본어 큼 + 소리 단추 · 읽기 · 뜻 · 덩어리 풀이 칸). 고른 칸은 접고, 맞았는지는 띠 오른쪽 작은 글만
  const m=B.me;
  paEl.innerHTML=B.pa?'<small>'+esc(B.pa.tag)+'</small><b class="jp" lang="ja">'+esc(B.pa.jp)+'</b><span>'+esc(B.pa.ko)+'</span>':'';
  meEl.className='anMe'+(m.mine?' mine':'');
  const at=m.inJp?m.inJp.indexOf(m.jp):-1;
  meEl.innerHTML='<small>'+esc(m.tag)+'</small><b class="jp anJp" lang="ja">'+(m.html||esc(m.jp))+'</b>'
   +'<div class="anRow"><div class="anTx">'+(m.rd?'<i>'+esc(m.rd)+'</i>':'')+'<span>'+esc(m.ko)+'</span></div><button type="button" class="anSnd" aria-label="한 번 더 듣기">'+SPK+'</button></div>'
   +(m.lit?'<em>낱말 그대로는 「'+esc(m.lit)+'」</em>':'')+(m.note?'<em>'+esc(m.note)+'</em>':'')
   +(m.parts?'<div class="anParts">'+m.parts.map(c=>'<div><b class="jp" lang="ja">'+esc(c.jp)+'</b>'+(c.rd?'<i>'+esc(c.rd)+'</i>':'')+'<span>'+esc(c.ko)+'</span></div>').join('')+'</div>'
     :at>=0?'<div class="anParts"><div class="anIn"><b class="jp" lang="ja">'+esc(m.inJp.slice(0,at))+'<u>'+esc(m.jp)+'</u>'+esc(m.inJp.slice(at+m.jp.length))+'</b><span>'+esc(m.inKo)+'</span></div></div>':'')
   +'<div class="anMoment"></div>';
  const bb=await A.load(B.audio);
  if(!await until(A.ctx.currentTime+(ok?.25:.1)))return null;
  const HOLD=mode==='main'&&!AUTO,ft=HOLD?stage.foot:null;if(HOLD)ft.innerHTML='<button type="button" class="btnMain wdGo lock">다음 ›</button>';   /* 단추 자리를 먼저 잡고 글을 맞춤(나중에 뜨면 아래 글이 잘렸음) */
  phase('back');
  if(HOLD){root.dataset.fit=0;const sayEl=$('.anSay'),need=meEl.offsetHeight+30-hand.clientHeight;   /* 글이 길면 위 물결 칸을 줄여 덩어리 풀이까지 보이게(그래도 모자라면 fit) */
   if(need>0)$W.style.setProperty('--say',Math.max(paEl.offsetHeight+72,sayEl.offsetHeight-need)+'px')}
  fit(HOLD?6:0);
  // 원어민 소리 한 번 → 0.8초(글 읽을 틈) 뒤 다음 마디. 소리 단추를 누르면 한 번 더 듣고 그만큼 기다림(소리가 나는 동안 누른 것은 안 받음)
  const snd=meEl.querySelector('.anSnd');let end=0;
  const hear=lead=>{end=sayBuf(bb,lead);snd.classList.add('on');const e=end;stage.at(e).then(()=>{if(e===end)snd.classList.remove('on')})};
  hear(.12);replay=()=>{if(A.ctx.currentTime<end)return;vib(8);hear(.03)};
  while(A.ctx.currentTime<end+.8)if(!await until(end+.8)){replay=null;return null}
  if(HOLD){   /* 12-22 사용자 「여기서는 멈추고 다음 버튼 누르면 넘기자」: 듣고 뜻 맞히기 되짚기는 「다음 ›」을 눌러야 넘어감(쉬며 확인 · 소리 단추는 그대로) */
   const nb=ft.firstChild,t0=performance.now();nb.classList.remove('lock');
   const go=await new Promise(r=>{nb.onclick=()=>{if(performance.now()-t0>400)r(true)};stage.wait(1e5).then(v=>{if(!v)r(false)})});
   ft.innerHTML='';ft.hidden=true;$W.style.removeProperty('--say');if(!go||stage.aborted){replay=null;return null}}
  replay=null;
  if(ok&&q.learned){meEl.querySelector('.anMoment').textContent='2분 전엔 그냥 소리였던 말이에요';if(!await until(A.ctx.currentTime+1.2))return null}
  return {ok,miss:got<0}}

 /* 8차 「소리 내어」 마디(q:'say' · 스스로 확인 · 점수에 안 셈): part 'me' = 상대 말을 듣고 소리 내어 대답(소리 점검) · 'pa' = 뜻을 보고 소리 내어 묻기(장면 무대)
    내 차례(목소리 길이 + 1.2초) → 원어민 소리와 글로 되짚기 「스스로 견줘 봐요」. 기록 · 도장 없음(마이크도 안 씀) */
 async function sayBar(q,i){
  dbg.bar=i+1;dbg.q='say';dbg.key=q.key;dbg.ok=-1;
  const s=LIVE.sent(q.key),it=LIVE.item(q.key),ask=q.part==='pa',ab=await A.load(ask?it.ps:it.s);if(stage.aborted)return null;const asp=span(ab);
  timer(0);paEl.innerHTML='';meEl.innerHTML='';
  if(!ask){phase('listen');hint.textContent='';state('listen','듣기 · 글 없이','지난 말');if(!await say(it.ps,i===0?2*BEAT:.3))return null}
  const ps=!ask&&/^ps-/.test(q.key);   /* 12-22 시편 검수 🔴2: 「대답」이 아니라 뒷 줄 이어 읽기 · 무엇을 말할지 첫 덩어리 둘을 흐리게 */
  phase('think');state('speak',ask?'내가 묻기 · 소리 내어':ps?'뒷 줄 이어 읽기':'소리 내어 대답');
  hint.textContent=ask?'이 뜻으로 물어봐요 · '+KO(q.key,'pa'):ps?'방금 들은 줄 다음 줄을 소리 내어 읽어요':'방금 들은 말에 소리 내어 대답해요';
  if(ps){const c=s.me.chunks.slice(0,2).map(x=>x.jp).join('');meEl.className='anMe mine anPeek';meEl.innerHTML='<small>내 뒷 줄 · 첫머리</small><b class="jp anJp" lang="ja">'+esc(c)+(s.me.chunks.length>2?' …':'')+'</b>';fit()}
  const d=Math.max(1.6,asp.b-asp.a+1.2);timer(d);
  if(!await until(A.ctx.currentTime+d))return null;
  timer(0);hint.textContent='';
  const row=ask?{tag:'내가 묻기',jp:s.pa.jp,rd:s.pa.sound,ko:KO(q.key,'pa')}:{tag:ps?'내 뒷 줄':'내 대답',jp:s.me.jp,rd:s.me.sound,ko:KO(q.key,'me')};
  meEl.className='anMe mine';meEl.innerHTML='<small>'+esc(row.tag)+(ps?' · 이렇게 읽어요':' · 이렇게 말해요')+'</small><b class="jp anJp" lang="ja">'+(ps?LIVE._in3.chunkTexts(ask?s.pa:s.me).map(c=>'<span class="c">'+esc(c)+'</span>').join(''):esc(row.jp))+'</b><div class="anRow"><div class="anTx">'+(row.rd?'<i>'+esc(row.rd)+'</i>':'')+'<span>'+esc(row.ko)+'</span></div></div>';
  phase('back');fit();state('review','이 말이에요','스스로 견줘 봐요');
  const end=sayBuf(ab,.12);if(!await until(end+1))return null;
  return {said:true}}

 /* 3장 시범(CH3_SPEC §A-7): 섞어 묻기 끝 낱말 마디(q:'word' · core 가 짬 · 보기 = wopts[0] 정답 + 오답 둘) — 낱말 소리 → 뜻 셋 → 되짚기. 점 · 도장 없음(core 가 안 셈) */
 async function wordBar(q,i){
  dbg.bar=i+1;dbg.q='word';dbg.key=q.key;
  const buf=await A.load(q.audio);if(stage.aborted)return null;
  let pos;const n=st.pos.length;do{pos=Math.floor(Math.random()*3)}while(n>=2&&st.pos[n-1]===pos&&st.pos[n-2]===pos);st.pos.push(pos);
  const wr=q.wopts.slice(1),opts=[];let j=0;for(let k=0;k<3;k++)opts[k]=k===pos?q.wopts[0]:wr[j++]||'…';dbg.ok=pos;
  optEl.forEach((b,k)=>{b.className='anOpt';b.firstChild.textContent=opts[k]});paEl.innerHTML='';meEl.innerHTML='';hint.textContent='';
  timer(0);phase('listen');state('listen','듣기 · 글 없이','낱말');
  if(!await until(sayBuf(buf,i===0?2*BEAT:.3)+.18))return null;
  phase('pick');state('pick','무슨 뜻?');timer(PICKN);curQ={listen:q.audio};
  const got=await waitPick(A.ctx.currentTime+PICKN);curQ=null;if(stage.aborted||skipped)return null;timer(0);
  const ok=got===pos;phase('held');
  if(ok){optEl.forEach((b,k)=>b.classList.add(k===got?'ok':'off'));state('review','이 낱말이에요','맞아요');stage.sfx('perfect');vib(12)}
  else{optEl.forEach((b,k)=>{if(k!==pos)b.classList.add(k===got?'no':'off')});state('review','이 낱말이에요','다시 붙잡을 낱말');if(!await until(A.ctx.currentTime+.36))return null;optEl[pos].classList.add('ok')}
  stage.wait(.16).then(v=>{if(v)optEl.forEach((b,k)=>{if(k!==pos)b.classList.add('gone')})});
  meEl.className='anMe mine';meEl.innerHTML='<small>낱말</small><b class="jp anJp" lang="ja">'+esc(q.jp)+'</b><div class="anRow"><div class="anTx"><i>'+esc(q.rd)+'</i><span>'+esc(q.ko)+'</span></div></div>';
  phase('back');fit();
  if(!await until(sayBuf(buf,ok?.25:.15)+.8))return null;
  return {ok,miss:got<0}}

 // ── 한 판 ──
 const first=[],total=plan.length;let n=0,out=null,all=false;const lost=new Set();
 // 본무대 마지막 마디(오늘 핵심)를 맞힌 직후 한 줄 — 뼈대가 판 끝에 같은 글을 따로 띄우므로(core 의 learned) 겹치지 않게 opts.moment===true 일 때만
 const moment=mode==='main'&&!o.restart&&o.moment===true;
 const mk=i=>{if(plan[i].q==='word')return plan[i];if(plan[i].q==='say')return {q:'say',key:plan[i].key,part:plan[i].part||'me'};const q=makeQ(plan[i],X,st);if(plan[i].tag)q.tag=plan[i].tag;q.learned=moment&&i===total-1&&q.q==='core'&&q.key===o.key;return q};
 try{
  for(let i=0;i<total;i++){
   const q=mk(i);if(q.q==='say'){if(!await sayBar(q,i))break;if(i===total-1)all=true;continue}
   if(q.q==='word'){const r=await wordBar(q,i);if(!r)break;first.push({key:q.key,kind:'word',ok:r.ok,firstTry:true,q:'word',w:q.jp,bar:i+1});if(i===total-1)all=true;continue}
   const r=await bar(q,i,total,false);if(!r)break;if(i===total-1)all=true;
   first.push(Object.assign({key:q.key,kind:'listen',ok:r.ok,firstTry:true,q:q.q,bar:i+1},r.miss?{miss:true}:{}));if(r.ok)n++;else lost.add(q.key)}
  if(!stage.aborted&&!skipped&&all){
   const last=plan[total-1],f=first[first.length-1];let ok=true;
   if(mode==='main'&&!o.restart&&last.q==='core'&&last.key===o.key){ok=f.ok;
    if(!f.ok){                                                           // 오늘 핵심을 틀리면 인사 전에 한 번 더(첫 번에는 안 넣음)
     const r=await bar(mk(total-1),total-1,total,true);
     if(r){first.push(Object.assign({key:last.key,kind:'listen',ok:r.ok,firstTry:false,q:'core',bar:total},r.miss?{miss:true}:{}));ok=r.ok}}}
   if(!stage.aborted){
    out=ear?{ok:true,mode,first:[],taps:0,reps,ear:{n,of:total,keys:plan.map(p=>p.key)}}
           :{ok,mode,first,taps:0,reps,score:{n,of:plan.filter(p=>p.q!=='say'&&p.q!=='word').length},regrab:lost.size}}}
  else if(skipped&&!stage.aborted)out={ok:true,mode,first:[],taps:0,reps,ear:{skip:true}}}
 finally{window.removeEventListener('keydown',onKey);picker=null;replay=null;stage.beat.stop();stage.timer(0);$W.style.removeProperty('--say')}
 return out||undefined}});
})();
