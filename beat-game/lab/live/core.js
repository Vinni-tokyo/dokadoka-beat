/* 도카도카 비트 · 라이브 무대(시제품) — core.js
   저장 · 날짜 · 자료 · 소리 · 물결 · 무대 껍데기 · 하루 순서 · 홈.   2026-12-17

 ════════════════════════════════════════════════════════════════════════
  게임 모듈 인터페이스 (게임 담당은 여기만 보면 됩니다)
 ════════════════════════════════════════════════════════════════════════
  ■ 등록
    LIVE.reg('rally' , { async run(stage, opts){ …; return result } })   // g_rally.js  · 연습(받아 치기)
    LIVE.reg('answer', { async run(stage, opts){ … } })                  // g_answer.js · 대답 랠리(mode 'check' 소리 점검 | 'main' 본무대·뜻)
    LIVE.reg('sing'  , { async run(stage, opts){ … } })                  // g_sing.js   · 받아 부르기(입 판)
    LIVE.reg('result', { async run(card , sum ){ …; return {next, said} } })   // result.js · 결과 카드(아래 ■ 결과 카드)
    → run 이 끝나면(결과를 돌려주면) core 가 무대 창을 비우고 다음 단계로 넘깁니다. 화면 넘기기 · 저장은 core 몫입니다.

  ■ opts (게임이 받는 것)
    { key      오늘 문장 열쇠('duo-konbini' …). 소리 점검만 도는 판이면 null
      item     flow_curri.json 의 그 문장 자료 그대로({w,c,p,s,ps,near,decoy,scene})
      sent     core 가 정리한 글 묶음: { key, scene:{id,name}, role,
                 me:{jp,ko,kana,sound,audio,chunks:[{jp,ko,kana,sound,audio,note}]},      // 내 대답(audio = 문장 소리 id)
                 pa:{ …같은 꼴 … } }                                                      // 상대 말 · sound = 한글 읽기
      mode     'practice' | 'check' | 'main' | 'voice'
      prev     [지난 문장 열쇠…]  check: 오늘 다시 들를 말(최대 3) · sing: 말하기 확인이 밀린 말(최대 1) · 그 밖: []
      day      몇 번째 하는 날인가(1부터) }
    다른 문장 자료는 LIVE.item(key) · LIVE.sent(key) · LIVE.order(전체 열쇠 · 장면 순서) · LIVE.scenes 로 읽습니다.

  ■ result (게임이 돌려주는 것)
    { ok:boolean,                                      // 이 판을 통과했나(임시 판은 늘 true)
      first:[ {key, kind:'listen'|'speak'|'read'|'write', ok:boolean, firstTry:boolean} … ],
                                                       // 문장마다 한 줄. core 가 기록에 넣습니다(게임은 저장하지 않음).
                                                       // 'listen' = 글 없이 듣고 뜻 고르기 · firstTry = 첫 번에 맞혔나
                                                       // 'speak'  = 입 판에서 나온 문장. 결과 카드의 「소리 내어 말했나요?」가 「네」일 때만 기록됩니다.
      taps:number, reps:number }                       // 받아 친 수 · 반복 수(결과 카드에 작게)
    닫기를 누른 판은 무엇을 돌려줘도 버립니다.

  ■ stage (게임이 받는 무대)
    win              무대 창 안 요소(div.stage · 세로 flex). 게임이 안을 채웁니다. 판이 끝나면 core 가 통째로 뗍니다.
                     창 크기는 기기마다 다릅니다(390×844 에서 약 370×724 · 375×667 에서 약 355×547) → % · flex 로 짜세요.
    dots(n, on)      창 밖 박 점 n개. on 번째(0부터)가 「지금」, 그 앞은 채움. on=-1 이면 모두 빔. n=0 이면 숨김
    judge(text,kind) 창 밖 판정 글자 한 곳. kind 'perfect'|'good'|'near'|'miss'|'info'. 'perfect' 는 창 둘레가 연두로 번쩍. text '' 로 지움
    judgeTap(dt)     dt(초 · 탭 시각 − 박 시각)를 판정해 글자(딱!·좋아·아슬·놓침) · 소리 · 지연 보정 표본까지 한 번에. kind 를 돌려줌
    line(html)       창 밖 아래 뜻·읽기 한 줄(<b> = 밝게)
    glow(kind)       창 둘레 빛 'native'(보라) | 'me'(연두) | null. audio.play 가 원어민 소리 동안 보라를 알아서 켭니다
    wave             물결 부품(캔버스 하나). wave.el 을 원하는 곳에 붙이세요: stage.win.append(stage.wave.el)
                       .native(buffer|id, when?)  그 소리의 크기 봉투를 보라로. when(ctx 시각)부터 재생에 맞춰 차오름. when 없으면 멈춘 그림
                       .me(level 0~1)             연두 한 칸(탭 = 1 · 마이크 세기는 프레임마다 넣기)
                       .meStatic([0~1 …])         연두 줄을 통째로 · .clear()
                     캔버스가 더 필요하면 LIVE.Wave(canvas) 로 같은 부품을 더 만듭니다.
    audio            { ctx,
                       load(id) -> Promise<AudioBuffer>                       // lab/flow_audio/<id>.mp3
                       play(id|buffer, {when, slow, gain, wave, glow}) -> Promise<{when, dur, end:Promise, stop()}>
                                                                              // slow:true = <id>_s.mp3(천천히 녹음본). 재생 속도는 절대 안 바꿈
                                                                              // when = ctx 시각(없으면 바로). wave·glow 기본 true(물결 · 보라 빛 자동)
                       playBuf(buffer, {…같음}) -> {when, dur, end, stop()}    // 미리 load 한 버퍼를 같은 틱에 정확히 예약할 때
                       stop() }                                               // 이 판에서 튼 소리 모두 멈춤
    beat             WebAudio 시계 기준 박 스케줄러 + 가벼운 반주(킥 · 하이햇 · 목소리보다 14dB 아래)
                     { start(bpm, {at, dots, quiet}) -> 박 0 의 ctx 시각     // dots:4 = 박 점을 알아서 켬 · quiet:true = 반주 소리 없이 시계만
                       time(n) -> 박 n 의 ctx 시각 · pos() -> 지금 들리는 박 위치(소수) · bpm
                       on(fn)   fn(n, when) 을 박마다(실제 소리보다 0.12초쯤 먼저) 부름 · stop() }
    sfx(name, when?) 'tick'|'hit'|'perfect'|'stamp'
    tapZone(el, fn)  탭 입력(pointerdown + 키보드 F·A·S·D·스페이스). fn({t, raw, x, y})
                       t = 귀에 들리는 시계로 옮긴 탭 시각(ctx 시각 − 출력 지연 − 내 탭 쏠림) → beat.time(n) 과 바로 견줍니다.
                     누르는 즉시 연두 물결 한 칸과 짧은 진동은 core 가 냅니다({wave:false} 로 끔).
    now()            귀에 들리는 지금(ctx 시각 − 출력 지연 − 내 탭 쏠림). 그림은 이 시계를 읽기만 하세요.
    wait(sec) · at(ctxTime)   기다리기. 닫기를 누르면 바로 풀리고 false 를 돌려줌 → `if(!await stage.wait(1)) return`
    mic              { open() -> Promise<boolean>, level() 0~1, close() }  열려 있는 동안 wave.me 에 알아서 들어감. 소리는 저장하지 않음
    aborted          닫기를 누르면 true
    일러두기: setTimeout 으로 박을 세지 마세요. 소리는 when 으로 미리 예약하고, 판정은 tapZone 의 t 와 beat.time(n) 의 차이로 합니다.

  ■ 판정 · 지연 보정
    LIVE.JUDGE = {perfect:.060, good:.120, near:.200}(초) · LIVE.judge(dt) -> 'perfect'|'good'|'near'|'miss' · LIVE.JUDGE_KO[kind] = 화면 글
    LIVE.lat.add(dt)   판정한 탭의 쏠림 표본(초). 최근 12개의 중앙값을 「내 탭 쏠림」으로 써서 tapZone 의 t · now() 에서 뺍니다(4개부터 · 기기에 저장)
    LIVE.lat.offset()  지금 쓰는 쏠림(초)

  ■ 결과 카드 (result.js)
    run(card, sum) -> { next:'voice'|'more'|'home', said?:boolean }
    card: { el           속을 채울 자리(#rBody)
            where(text) · count(text)                         맨 위 작은 글 두 칸
            buttons([{id,label,sub,main}]) -> Promise<id>     아래 단추 줄(main = 큰 연두 단추 하나)
            Wave(canvas) · load(id) · play(id|buffer,{wave}) · sfx(name)
            commit(said) -> sum                               입 판: 「소리 내어 말했나요?」 답을 기록하고 새 sum 을 돌려줌(안 부르면 core 가 said 로 부름) }
    sum : { kind:'quiet'|'voice', key, sent, day,
            scene:{name, idx, n, next},                       지금 역 · 다음 역 이름
            first:{n, of},                                    이 판 「처음 듣고 바로」
            base:{date, n, of}|null,                          1일차 기준점
            taps, reps, kept(오늘 남은 문장), can(할 수 있는 말), due(다시 들를 말),
            stamps:[{key, jp, ko, level:'deep'|'light'|null, newDeep}],   이 판에서 다룬 문장의 도장
            skills:{listen,speak,read,write}(0 ○ · 1 ◐ · 2 ●),
            canVoice(조용한 판 뒤 입 판이 남았나), hasNext(다음 새 문장이 있나) }

  ■ 기록에서 뽑는 값(읽기 전용)
    LIVE.today() 'YYYY-MM-DD'(모든 날짜 계산은 여기 한 곳 · ?day=N 이면 N일 뒤) · LIVE.dateOf(±n)
    LIVE.rec = { learned(key), light(key)(오늘 연한 도장), deep(key)(진한 도장), canSay()[…], kept()[…], due()[…], owe()[…],
                 week()[{date,on,today}×7], first()({n,of} 오늘), base(), skills(key), words()[낱말 카드 원자료], day() }
      연한 도장 = 그날 뜻 확인을 한 번이라도 통과
      진한 도장 = 배운 날이 아닌 서로 다른 날에 뜻 확인을 첫 번에 통과 2번 + 말하기 확인 1번(아무 날)
      다시 들를 말 = 앞서 배웠고, 진한 도장이 아니고, 오늘 아직 확인 안 한 말(+ 말하기 확인이 밀린 말)
    저장 칸은 localStorage 'dkbeat.lab.live' 하나(JSON). 밖으로 보내는 것은 없습니다.

  ■ 혼자 돌려 보기
    index.html?only=rally | answer&mode=check | answer&mode=main | sing | result&mode=quiet | result&mode=voice
      → 홈의 큰 단추가 그 판만 돌리고, 돌려준 값을 콘솔과 LIVE.last 에 남깁니다(기록은 안 함).
    ?day=N 오늘 + N일 · ?reset=1 기록 지움
 ════════════════════════════════════════════════════════════════════════ */
(function(){'use strict';
const LIVE=window.LIVE={};
const Q=new URLSearchParams(location.search);
const KEY='dkbeat.lab.live';
const AUDIO_DIR='../flow_audio/', CURRI='../flow_curri.json', TEXT='../../try/duo_n5_g2.dat';
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
LIVE.esc=esc;

// ── 날짜(한 곳) ──────────────────────────────────────────────────
const DAY_SHIFT=parseInt(Q.get('day')||'0',10)||0;
const p2=n=>String(n).padStart(2,'0');
const dstr=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
function dateAt(off){const d=new Date();d.setDate(d.getDate()+DAY_SHIFT+(off||0));return d}
LIVE.today=()=>dstr(dateAt(0));
LIVE.dateOf=off=>dstr(dateAt(off));

// ── 저장 dkbeat.lab.live ─────────────────────────────────────────
//  { v:1,
//    s:   { 문장열쇠: { n:'배운 날', d:{ 날짜:{ listen:{ok,ng,ft}, speak:{…}, read:{…}, write:{…} } } } },   ft = 그날 첫 시도가 첫 번에 맞았나
//    days:{ 날짜:{ act:1, keys:[오늘 새 문장…], q:{열쇠:1 조용한 판 끝}, v:{열쇠:1 입 판 끝}, chk:1 소리 점검 함, taps, reps } },
//    base:{date,n,of}  「처음 듣고 바로」 1일차 기준점,
//    lat: [탭 쏠림 표본 ms …최근 12] }
if(Q.get('reset')){try{localStorage.removeItem(KEY)}catch(e){}Q.delete('reset');history.replaceState(null,'',location.pathname+(Q.toString()?'?'+Q:''))}
const fresh=()=>({v:1,s:{},days:{},base:null,lat:[]});
let ST=(()=>{try{const v=JSON.parse(localStorage.getItem(KEY));if(v&&v.v===1&&v.s&&v.days)return v}catch(e){}return fresh()})();
function save(){try{localStorage.setItem(KEY,JSON.stringify(ST))}catch(e){}}
const KINDS=['listen','speak','read','write'];
const dayRec=()=>{const t=LIVE.today();return ST.days[t]||(ST.days[t]={})};
function mark(key,kind,ok,firstTry){
 if(!key||!KINDS.includes(kind))return;
 const t=LIVE.today(),r=ST.s[key]||(ST.s[key]={n:t,d:{}}),d=r.d[t]||(r.d[t]={}),c=d[kind]||(d[kind]={ok:0,ng:0,ft:null});
 if(c.ft===null)c.ft=!!(ok&&firstTry!==false);
 if(ok)c.ok++;else c.ng++;
 dayRec().act=1}

// ── 기록에서 뽑는 값 ─────────────────────────────────────────────
let ORDER=[],SCN=[],ITEMS={},ROLE={},TXT={};
const R=LIVE.rec={};
const cell=(k,date,kind)=>{const r=ST.s[k];return r&&r.d[date]&&r.d[date][kind]||null};
const okDays=(k,kind)=>{const r=ST.s[k];return r?Object.keys(r.d).filter(d=>r.d[d][kind]&&r.d[d][kind].ok>0).sort():[]};
const confirmDays=k=>{const r=ST.s[k];return r?Object.keys(r.d).filter(d=>d>r.n&&r.d[d].listen&&r.d[d].listen.ft===true):[]};
R.learned=k=>!!ST.s[k];
R.light=(k,date)=>{const c=cell(k,date||LIVE.today(),'listen');return !!(c&&c.ok>0)};
R.deep=k=>confirmDays(k).length>=2&&okDays(k,'speak').length>=1;
R.canSay=()=>ORDER.filter(R.deep);
R.kept=()=>ORDER.filter(k=>R.light(k));
R.due=()=>{const t=LIVE.today();return ORDER.filter(k=>ST.s[k]&&ST.s[k].n<t&&confirmDays(k).length<2&&!cell(k,t,'listen'))};
R.owe=()=>{const t=LIVE.today();return ORDER.filter(k=>ST.s[k]&&ST.s[k].n<t&&!okDays(k,'speak').length)};
R.week=()=>{const dow=(dateAt(0).getDay()+6)%7;return [0,1,2,3,4,5,6].map(i=>{const date=LIVE.dateOf(i-dow);return {date,on:!!(ST.days[date]&&ST.days[date].act),today:i===dow}})};
R.first=()=>{const t=LIVE.today();let n=0,of=0;for(const k of ORDER){const c=cell(k,t,'listen');if(c){of++;if(c.ft)n++}}return {n,of}};
R.base=()=>ST.base;
R.skills=k=>Object.fromEntries(KINDS.map(kind=>[kind,Math.min(2,okDays(k,kind).length)]));
R.day=()=>Object.keys(ST.days).filter(d=>ST.days[d].act&&d<LIVE.today()).length+1;
// 낱말 카드 원자료: 낱말 → 그 낱말이 든 문장들 · 스킬별로 된 날 · 된 문장 수
R.words=()=>{const m=new Map();
 for(const k of ORDER)for(const w of ITEMS[k].w||[]){const o=m.get(w[0])||{text:w[0],read:w[1],mean:w[2],audio:w[3],keys:[]};o.keys.push(k);m.set(w[0],o)}
 return [...m.values()].map(o=>{o.days={};o.sents={};for(const kind of KINDS){const per=o.keys.map(k=>okDays(k,kind));o.days[kind]=[...new Set(per.flat())].sort();o.sents[kind]=per.filter(x=>x.length).length}return o})};

// ── 자료 ─────────────────────────────────────────────────────────
const ko0=t=>String(t||'').replace(/\s*\(.*\)\s*$/,'');
const sceneOf=k=>SCN.find(s=>s.ks.includes(k));
const SENT={};
function sent(k){
 if(SENT[k])return SENT[k];const it=ITEMS[k],e=TXT[k];if(!it||!e)return null;
 const side=(sp,ch,audio,isMe)=>{const p=e.parts.find(x=>x.speaker===sp)||{},info=p.chunks_info||[],same=info.length===ch.length;
  return {jp:p.jp||ch.map(c=>c[0]).join(''),ko:ko0(p.ko_short||p.ko),kana:p.reading||'',sound:info.map(c=>c.ko_sound).join(' '),audio,
   chunks:ch.map((c,i)=>({jp:c[0],ko:c[1],audio:c[2],kana:isMe?(same?info[i].reading:''):c[3],sound:same?info[i].ko_sound:'',note:isMe?c[3]:c[4]}))}};
 const sc=sceneOf(k);
 return SENT[k]={key:k,scene:{id:sc.id,name:sc.name},role:ROLE[k]||'상대',me:side('me',it.c,it.s,true),pa:side('partner',it.p,it.ps,false)}}
LIVE.item=k=>ITEMS[k];LIVE.sent=sent;LIVE.sceneOf=sceneOf;
Object.defineProperty(LIVE,'order',{get:()=>ORDER});Object.defineProperty(LIVE,'scenes',{get:()=>SCN});

// ── 소리 ─────────────────────────────────────────────────────────
const A={ctx:null,off:null,bufs:new Map(),envs:new WeakMap(),voice:null,band:null,fx:null,noise:null};
const DBG=LIVE._dbg={draws:0,decoded:0,played:0};
function ctx(){
 if(!A.ctx){const C=window.AudioContext||window.webkitAudioContext;A.ctx=new C({latencyHint:'interactive'});
  const g=v=>{const n=A.ctx.createGain();n.gain.value=v;n.connect(A.ctx.destination);return n};
  A.voice=g(1);A.band=g(.2);A.fx=g(.5);          // 반주 0.2 = 목소리보다 14dB 아래
  const nb=A.ctx.createBuffer(1,A.ctx.sampleRate*.25,A.ctx.sampleRate),ch=nb.getChannelData(0);for(let i=0;i<ch.length;i++)ch[i]=Math.random()*2-1;A.noise=nb}
 if(A.ctx.state!=='running')A.ctx.resume();
 return A.ctx}
// 탭하기 전(홈 물결 그림)에는 소리 장치를 깨우지 않고 풀기만 함
const decoder=()=>A.ctx||A.off||(A.off=new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,1,48000));
function load(id){
 if(typeof id!=='string')return Promise.resolve(id);
 let p=A.bufs.get(id);
 if(!p){p=fetch(AUDIO_DIR+id+'.mp3').then(r=>{if(!r.ok)throw new Error('소리 파일 없음: '+id);return r.arrayBuffer()}).then(a=>decoder().decodeAudioData(a)).then(b=>{DBG.decoded++;return b});
  A.bufs.set(id,p);p.catch(()=>A.bufs.delete(id))}
 return p}
// 소리 크기 봉투: 10ms 마다 RMS → 0~1
function env(buf){
 let e=A.envs.get(buf);if(e)return e;
 const d=buf.getChannelData(0),w=Math.max(1,Math.round(buf.sampleRate*.01)),n=Math.ceil(d.length/w);e=new Float32Array(n);let mx=1e-6;
 for(let i=0;i<n;i++){let s=0;const a=i*w,b=Math.min(d.length,a+w);for(let j=a;j<b;j++)s+=d[j]*d[j];e[i]=Math.sqrt(s/(b-a));if(e[i]>mx)mx=e[i]}
 for(let i=0;i<n;i++)e[i]=Math.pow(e[i]/mx,.7);
 A.envs.set(buf,e);return e}
function playBuf(buf,o){o=o||{};const c=ctx(),when=Math.max(o.when||0,c.currentTime+.02),src=c.createBufferSource(),g=c.createGain();
 src.buffer=buf;g.gain.value=o.gain==null?1:o.gain;src.connect(g);g.connect(A.voice);src.start(when);DBG.played++;   // 재생 속도는 건드리지 않음
 const h={when,dur:buf.duration,buffer:buf,stop(){try{src.stop()}catch(e){}}};h.end=new Promise(r=>{src.onended=()=>r()});return h}
function tone(type,f0,f1,dur,vol,when){const c=ctx(),t=Math.max(when||0,c.currentTime),o=c.createOscillator(),g=c.createGain();
 o.type=type;o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t+dur);
 g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);return {o,g,t,dur}}
function fire(x,dest){x.g.connect(dest);x.o.start(x.t);x.o.stop(x.t+x.dur+.02)}
function hiss(dur,vol,when,dest,hp){const c=ctx(),t=Math.max(when||0,c.currentTime),s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();
 s.buffer=A.noise;f.type='highpass';f.frequency.value=hp;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f);f.connect(g);g.connect(dest);s.start(t);s.stop(t+dur+.02)}
function sfx(name,when){ctx();
 if(name==='tick')fire(tone('square',1760,1760,.03,.25,when),A.fx);
 else if(name==='hit')fire(tone('triangle',260,130,.09,.8,when),A.fx);
 else if(name==='perfect'){const t=Math.max(when||0,A.ctx.currentTime);fire(tone('square',880,880,.05,.3,t),A.fx);fire(tone('square',1320,1320,.08,.3,t+.05),A.fx)}
 else if(name==='stamp'){fire(tone('sine',110,42,.2,1,when),A.fx);hiss(.07,.5,when,A.fx,1200)}}
LIVE.audio={get ctx(){return ctx()},load,env,playBuf};LIVE.sfx=sfx;

// ── 판정 · 지연 보정 ─────────────────────────────────────────────
LIVE.JUDGE={perfect:.060,good:.120,near:.200};
LIVE.JUDGE_KO={perfect:'딱!',good:'좋아',near:'아슬',miss:'놓침'};
LIVE.judge=dt=>{const a=Math.abs(dt),J=LIVE.JUDGE;return a<=J.perfect?'perfect':a<=J.good?'good':a<=J.near?'near':'miss'};
const LAT=LIVE.lat={out:0,
 offset(){const s=ST.lat;if(!s||s.length<4)return 0;const a=[...s].sort((x,y)=>x-y),m=a.length>>1;return (a.length%2?a[m]:(a[m-1]+a[m])/2)/1000},
 add(dt){const raw=clamp((dt+this.offset())*1000,-300,300);ST.lat=(ST.lat||[]).concat(Math.round(raw)).slice(-12);save()},
 fix(){const c=A.ctx;this.out=c?(c.outputLatency||0)+(c.baseLatency||0):0}};   // 판 시작 때 한 번만 읽어 고정
const heard=()=>ctx().currentTime-LAT.out-LAT.offset();
function vib(ms){try{if(navigator.vibrate&&navigator.userActivation&&navigator.userActivation.hasBeenActive)navigator.vibrate(ms)}catch(e){}}

// ── 물결 부품(캔버스 하나) ───────────────────────────────────────
//  보라 = 원어민 소리의 실제 크기 봉투 · 연두 = 나(탭 · 마이크 세기)
function Wave(cv){
 const g=cv.getContext('2d'),STEP=7,BW=4,VO='#9d8cff',ME='#c8ff3e';
 let nat=null,me=[],lv=0,last=0,raf=0,gone=false;
 function size(){const r=window.devicePixelRatio||1,w=cv.clientWidth,h=cv.clientHeight,W=Math.round(w*r),H=Math.round(h*r);
  if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}g.setTransform(r,0,0,r,0,0);return [w,h]}
 function bar(x,v,h,col,a){const bh=Math.max(BW,v*h*.94);g.globalAlpha=a;g.fillStyle=col;const y=(h-bh)/2,r=BW/2;
  g.beginPath();if(g.roundRect)g.roundRect(x,y,BW,bh,r);else g.rect(x,y,BW,bh);g.fill()}
 function draw(){
  const [w,h]=size();if(!w||!h)return false;g.clearRect(0,0,w,h);DBG.draws++;
  const nw=nat?(me.length?Math.floor(w*.6):w):0,now=A.ctx?heard():0;let busy=false;
  if(nat){const n=Math.max(4,Math.floor(nw/STEP)),p=nat.t0==null?1:clamp((now-nat.t0)/nat.dur,0,1),x0=(nw-n*STEP+STEP-BW)/2,e=nat.env;
   for(let i=0;i<n;i++){const a=Math.floor(i/n*e.length),b=Math.max(a+1,Math.floor((i+1)/n*e.length));let v=0;for(let j=a;j<b;j++)if(e[j]>v)v=e[j];
    const f=(i+.5)/n;bar(x0+i*STEP,v,h,VO,f<=p?1:.32)}
   if(nat.t0!=null&&now<nat.t0+nat.dur)busy=true}
  if(me.length||lv>.02){const x0=nat?nw+STEP:0,n=Math.max(1,Math.floor((w-x0)/STEP)),from=Math.max(0,me.length-n);
   for(let i=from;i<me.length;i++)bar(x0+(i-from)*STEP,me[i],h,ME,1)}
  g.globalAlpha=1;return busy}
 function loop(){raf=0;if(gone)return;const t=performance.now();
  if(lv>.02&&t-last>=45){me.push(lv);if(me.length>90)me.shift();lv*=.5;last=t}
  const busy=draw();if(busy||lv>.02)raf=requestAnimationFrame(loop)}
 const kick=()=>{if(!raf&&!gone)raf=requestAnimationFrame(loop)};
 const W={el:cv,
  native(b,when){if(typeof b==='string'){load(b).then(x=>W.native(x,when)).catch(()=>{});return W}
   nat={env:env(b),t0:when==null?null:when,dur:b.duration};me=[];lv=0;kick();return W},
  me(level){lv=Math.max(lv,clamp(level,0,1));kick();return W},
  meStatic(a){me=a.slice();lv=0;kick();return W},
  clear(){nat=null;me=[];lv=0;kick();return W},
  redraw:kick,destroy(){gone=true;cancelAnimationFrame(raf)}};
 return W}
LIVE.Wave=Wave;

// ── 화면 넘기기 ──────────────────────────────────────────────────
function show(id){for(const s of document.querySelectorAll('.scr'))s.classList.toggle('on',s.id===id)}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

// ── 무대 껍데기 ──────────────────────────────────────────────────
const MODS={};
LIVE.reg=(name,mod)=>{MODS[name]=mod};
let CUR=null;   // 지금 도는 판
function makeStage(){
 const win=$('win'),el=document.createElement('div');el.className='stage';win.textContent='';win.append(el);
 const cv=document.createElement('canvas');cv.className='wave';const wave=Wave(cv);
 const S={dead:false,aborted:false,off:[],live:new Set(),timers:new Set(),glowBase:null,jt:0,mic:null},wake=[];
 const dotsEl=$('dots'),judgeEl=$('judge'),lineEl=$('line');
 const setGlow=k=>{win.classList.toggle('gNative',k==='native');win.classList.toggle('gMe',k==='me')};
 const later=(fn,ms)=>{const t=setTimeout(()=>{S.timers.delete(t);if(!S.dead)fn()},ms);S.timers.add(t)};
 function track(h,buf,o){
  S.live.add(h);h.end.then(()=>S.live.delete(h));
  if(o.wave!==false)wave.native(buf,h.when);
  if(o.glow!==false){later(()=>stage.glow('native'),(h.when-A.ctx.currentTime+LAT.out)*1000);h.end.then(()=>{if(!S.dead&&![...S.live].length)stage.glow(null)})}
  return h}
 // 박 스케줄러: 0.12초 앞까지 미리 예약 · 반주 = 킥(박) + 하이햇(반 박)
 const B={bpm:0,t0:0,next:0,timer:0,fns:[],quiet:false,dots:0,raf:0};
 const btime=n=>B.t0+n*60/B.bpm;
 function btick(){const c=A.ctx;while(btime(B.next/2)<c.currentTime+.12){const w=btime(B.next/2),n=B.next/2;
   if(B.next%2===0){if(!B.quiet)fire(tone('sine',n%4===0?150:120,45,.12,n%4===0?1:.8,w),A.band);for(const f of B.fns)f(n,w)}
   else if(!B.quiet)hiss(.03,.35,w,A.band,7000);
   B.next++}}
 function bdots(){B.raf=0;if(S.dead||!B.timer||!B.dots)return;const p=beat.pos();stage.dots(B.dots,p<0?-1:Math.floor(p)%B.dots);B.raf=requestAnimationFrame(bdots)}
 const beat={
  start(bpm,o){o=o||{};beat.stop();const c=ctx();B.bpm=bpm;B.t0=o.at||c.currentTime+.15;B.next=0;B.quiet=!!o.quiet;B.dots=o.dots||0;
   B.timer=setInterval(btick,25);btick();if(B.dots)bdots();return B.t0},
  time:btime,pos:()=>B.bpm?(heard()-B.t0)*B.bpm/60:-1,get bpm(){return B.bpm},
  on(fn){B.fns.push(fn)},stop(){clearInterval(B.timer);B.timer=0;cancelAnimationFrame(B.raf)}};
 const stage={
  win:el,wave,beat,sfx,
  get aborted(){return S.aborted},
  now:heard,
  dots(n,on){if(S.dead)return;if(dotsEl.children.length!==n)dotsEl.innerHTML='<i class="dot"></i>'.repeat(n);
   for(let i=0;i<n;i++){const c=dotsEl.children[i];c.classList.toggle('f',i<on);c.classList.toggle('now',i===on)}},
  judge(text,kind){if(S.dead)return;clearTimeout(S.jt);judgeEl.textContent=text||'';judgeEl.className=kind||'';
   if(text){void judgeEl.offsetWidth;judgeEl.classList.add('pop');if(kind!=='info')S.jt=setTimeout(()=>{judgeEl.textContent=''},1100)}
   if(kind==='perfect'){setGlow('me');later(()=>setGlow(S.glowBase),170)}},
  judgeTap(dt){const k=LIVE.judge(dt);stage.judge(LIVE.JUDGE_KO[k],k);if(k!=='miss'){LAT.add(dt);sfx(k==='perfect'?'perfect':'hit')}return k},
  line(html){if(!S.dead)lineEl.innerHTML=html?'<span>'+html+'</span>':''},
  glow(k){if(S.dead)return;S.glowBase=k||null;setGlow(S.glowBase)},
  audio:{get ctx(){return ctx()},load,
   async play(id,o){o=o||{};const b=await load(o.slow&&typeof id==='string'?id+'_s':id);
    if(S.dead)return {when:0,dur:0,end:Promise.resolve(),stop(){}};return track(playBuf(b,o),b,o)},
   playBuf(b,o){o=o||{};return track(playBuf(b,o),b,o)},
   stop(){for(const h of S.live)h.stop()}},
  tapZone(zone,fn,o){o=o||{};
   const hit=e=>{if(S.dead)return;const c=ctx(),age=clamp((performance.now()-e.timeStamp)/1000,0,.1),raw=c.currentTime-age;
    if(o.wave!==false)wave.me(1);vib(6);fn({t:raw-LAT.out-LAT.offset(),raw,x:e.clientX||0,y:e.clientY||0})};
   const down=e=>{e.preventDefault();hit(e)},key=e=>{if(e.repeat||!/^(f|a|s|d| )$/i.test(e.key))return;e.preventDefault();hit(e)};
   zone.addEventListener('pointerdown',down);window.addEventListener('keydown',key);
   S.off.push(()=>{zone.removeEventListener('pointerdown',down);window.removeEventListener('keydown',key)})},
  wait(sec){return new Promise(r=>{if(S.aborted)return r(false);const w=()=>r(!S.aborted);wake.push(w);later(w,sec*1000)})},
  async at(t){while(!S.aborted&&A.ctx.currentTime<t)await stage.wait(Math.max(.005,Math.min(.25,t-A.ctx.currentTime)));return !S.aborted},
  // 마이크: 곡 도중에 열면 블루투스가 통화 모드로 바뀌어 지연이 흔들릴 수 있음 → 말할 판에서만 열 것
  mic:{async open(){if(S.mic)return true;try{const st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true}});
     if(S.dead){st.getTracks().forEach(t=>t.stop());return false}
     const c=ctx(),an=c.createAnalyser();an.fftSize=1024;c.createMediaStreamSource(st).connect(an);const buf=new Float32Array(an.fftSize);
     S.mic={st,an,buf,lv:0};const feed=()=>{if(!S.mic)return;an.getFloatTimeDomainData(buf);let s=0;for(let i=0;i<buf.length;i++)s+=buf[i]*buf[i];
      S.mic.lv=clamp(Math.sqrt(s/buf.length)*6,0,1);if(S.mic.lv>.05)wave.me(S.mic.lv);requestAnimationFrame(feed)};feed();return true}catch(e){return false}},
   level:()=>S.mic?S.mic.lv:0,
   close(){if(S.mic){S.mic.st.getTracks().forEach(t=>t.stop());S.mic=null}}}};
 let abortR;const abortP=new Promise(r=>abortR=r);
 return {stage,abortP,
  abort(){if(S.dead||S.aborted)return;S.aborted=true;stage.audio.stop();beat.stop();wake.forEach(w=>w());abortR(null)},
  finish(){stage.audio.stop();beat.stop();stage.mic.close();stage.glow(null);stage.dots(0,-1);stage.judge('');stage.line('');
   S.dead=true;clearTimeout(S.jt);judgeEl.textContent='';S.off.forEach(f=>f());S.timers.forEach(clearTimeout);wave.destroy();el.remove()},
  get aborted(){return S.aborted}}}

async function runMod(name,opts,meta){
 const mod=MODS[name];if(!mod)throw new Error('등록 안 된 판: '+name);
 show('play');$('tScene').textContent=meta.scene||'';
 $('tProg').innerHTML=Array.from({length:meta.n||0},(_,i)=>'<i class="'+(i<meta.i?'done':i===meta.i?'now':'')+'"></i>').join('');
 ctx();LAT.fix();
 const S=CUR=makeStage();let res=null;
 try{res=await Promise.race([Promise.resolve().then(()=>mod.run(S.stage,opts)),S.abortP])}
 catch(e){console.error('['+name+']',e);res={ok:false,first:[],error:String(e)}}
 S.finish();CUR=null;
 return S.aborted?null:(res||{ok:false,first:[]})}

// 장면 컷(장면 첫날만 · 약 20초 안): 장면 이름 + 오늘 말 원어민 한 번 + 글 · 읽기 · 뜻
LIVE.reg('cut',{async run(stage,o){
 const s=o.sent,box=document.createElement('div');box.className='sCenter';stage.win.append(box,stage.wave.el);
 const lab=document.createElement('div');lab.className='sLab';lab.textContent='원어민';stage.win.append(lab);
 let skip=false;stage.tapZone(stage.win,()=>{if(skip)stage.audio.stop();skip=true},{wave:false});
 const say=async(who,p)=>{box.innerHTML='<div class="sSub">'+esc(s.scene.name)+' · '+who+'</div><div class="sJp jp" lang="ja">'+esc(p.jp)+'</div><div class="sRd">'+esc(p.sound)+'</div><div class="sKo">'+esc(p.ko)+'</div>';
  stage.line('<b>'+esc(p.ko)+'</b> · '+esc(p.sound));const h=await stage.audio.play(p.audio);await Promise.race([h.end,stage.wait(h.dur+1)]);return stage.wait(.7)};
 if(!await stage.wait(.4))return;
 if(!await say(esc(s.role)+'의 말',s.pa))return;
 if(!await say('내 대답',s.me))return;
 await stage.wait(.8);return {ok:true,first:[],taps:0,reps:0}}});

// ── 넘김 화면: 다음에 할 일 한 문장 + 칩 ─────────────────────────
const CHIPS=['귀','손','뜻','입'];
function pass(text,on,done){
 $('pText').textContent=text;
 $('pChips').innerHTML=CHIPS.map(c=>'<span class="chip'+(on.includes(c)?' on':done.includes(c)?' done':'')+'">'+c+(done.includes(c)&&!on.includes(c)?' ✓':'')+'</span>').join('');
 show('pass');
 return new Promise(r=>{const el=$('pass');let ok=false;const end=()=>{if(ok)return;ok=true;clearTimeout(t);el.removeEventListener('pointerdown',tap);r()};
  const t0=performance.now(),tap=()=>{if(performance.now()-t0>250)end()},t=setTimeout(end,1700);el.addEventListener('pointerdown',tap)})}

// ── 하루 순서표 ──────────────────────────────────────────────────
//  조용한 판: ① 소리 점검(그날 첫 판 · 다시 들를 말이 있을 때) → (장면 첫날) 장면 컷 → ② 연습 → ③ 본무대·뜻 → ④ 인사
//  입 판    : ① 받아 부르기 → ② 인사
const nextNew=()=>ORDER.find(k=>!R.learned(k))||null;
function plan(){
 const d=ST.days[LIVE.today()]||{},keys=d.keys||[],cur=keys[keys.length-1]||null,q=!!(cur&&d.q&&d.q[cur]),v=!!(cur&&d.v&&d.v[cur]);
 if(cur&&q&&!v)return {state:'voice',key:cur};
 if(cur&&q&&v)return {state:'more',key:nextNew()};
 return {state:'start',key:cur||nextNew()}}
LIVE.plan=plan;
function steps(kind,key){
 if(kind==='voice')return [{mod:'sing',mode:'voice',prev:R.owe().filter(k=>k!==key).slice(0,1),say:'상대 말을 듣고, 내 차례에 소리 내어 대답해요',chips:['귀','입']},{mod:'result'}];
 const a=[],prev=R.due().slice(0,3),sc=key&&sceneOf(key);
 if(!dayRec().chk&&prev.length)a.push({mod:'answer',mode:'check',prev,say:'지난 말부터, 글 없이 듣고 뜻을 골라요',chips:['귀','뜻']});
 if(key){
  if(sc.ks[0]===key&&!R.learned(key))a.push({mod:'cut',mode:'cut',say:'오늘은 「'+sc.name+'」에서 쓸 말이에요',chips:['귀']});
  a.push({mod:'rally',mode:'practice',say:'오늘 말을 박에 맞춰 받아 쳐요',chips:['귀','손']});
  a.push({mod:'answer',mode:'main',say:'이번엔 글 없이 듣고 내 대답을 골라요',chips:['귀','뜻']})}
 a.push({mod:'result'});return a}
function summary(run){
 const key=run.key||run.keys[0]||null,sc=key?sceneOf(key):SCN[0],idx=SCN.indexOf(sc),ls=run.first.filter(f=>f.kind==='listen'),d=dayRec();
 return {kind:run.kind,key,sent:key?sent(key):null,day:R.day(),
  scene:{name:sc.name,idx,n:SCN.length,next:SCN[idx+1]?SCN[idx+1].name:null},
  first:{n:ls.filter(f=>f.ok&&f.firstTry!==false).length,of:ls.length},base:ST.base,
  taps:run.taps,reps:run.reps,kept:R.kept().length,can:R.canSay().length,due:new Set(R.due().concat(R.owe())).size,
  stamps:run.keys.map(k=>({key:k,jp:sent(k).me.jp,ko:sent(k).me.ko,level:R.deep(k)?'deep':R.light(k)||cell(k,LIVE.today(),'speak')?'light':null,newDeep:R.deep(k)&&!run.deep0.has(k)})),
  skills:key?R.skills(key):{listen:0,speak:0,read:0,write:0},
  canVoice:run.kind==='quiet'&&!!run.key&&!(d.v&&d.v[run.key]),hasNext:!!nextNew()}}
function makeCard(run){
 let done=false;
 const card={el:$('rBody'),Wave,load,sfx,
  where(t){$('rWhere').textContent=t},count(t){$('rCount').textContent=t},
  async play(id,o){const b=await load(id),h=playBuf(b,o||{});if(o&&o.wave)o.wave.native(b,h.when);return h},
  buttons(list){const box=$('rBtns');box.innerHTML=list.map(b=>'<button type="button" class="'+(b.main?'btnMain':'btnSub')+'" data-id="'+esc(b.id)+'">'+esc(b.label)+(b.sub?'<small>'+esc(b.sub)+'</small>':'')+'</button>').join('');
   return new Promise(r=>{box.onclick=e=>{const b=e.target.closest('button');if(b){box.onclick=null;r(b.dataset.id)}}})},
  commit(said){if(!done){done=true;if(said===true)for(const f of run.pending)mark(f.key,f.kind,f.ok,f.firstTry);run.pending=[];save()}return summary(run)}};
 return card}
async function runRound(kind,key){
 const d=dayRec(),list=steps(kind,key),n=list.length-1,sc=key?sceneOf(key):null;
 const run={kind,key,keys:[],first:[],pending:[],taps:0,reps:0,deep0:new Set(R.canSay())};
 if(key&&kind==='quiet'&&!(d.keys||[]).includes(key)){(d.keys=d.keys||[]).push(key);save()}
 const doneChips=[];
 for(let i=0;i<list.length;i++){const s=list[i];
  if(s.mod==='result'){
   if(run.first.some(f=>f.kind==='listen')&&!ST.base){const ls=run.first.filter(f=>f.kind==='listen');ST.base={date:LIVE.today(),n:ls.filter(f=>f.ok&&f.firstTry!==false).length,of:ls.length}}
   if(kind==='quiet'&&key)(d.q=d.q||{})[key]=1;
   d.act=1;save();
   const card=makeCard(run);$('rBody').innerHTML='';$('rBtns').innerHTML='';show('result');
   let out={};try{out=await MODS.result.run(card,summary(run))||{}}catch(e){console.error('[result]',e)}
   card.commit(out.said);
   if(kind==='voice'&&key){(d.v=d.v||{})[key]=1;save()}
   if(out.next==='voice'&&kind==='quiet'&&key)return runRound('voice',key);
   if(out.next==='more'&&nextNew())return runRound('quiet',nextNew());
   return home()}
  await pass(s.say,s.chips,doneChips);
  const o={key,item:key?ITEMS[key]:null,sent:key?sent(key):null,mode:s.mode,prev:s.prev||[],day:R.day()};
  const r=await runMod(s.mod,o,{scene:sc?sc.name:'다시 들를 말',i,n});
  if(r===null)return home();
  for(const f of r.first||[]){if(!f||!f.key)continue;run.first.push(f);if(!run.keys.includes(f.key))run.keys.push(f.key);
   if(f.kind==='speak'&&kind==='voice')run.pending.push(f);else mark(f.key,f.kind,f.ok,f.firstTry)}
  run.taps+=r.taps||0;run.reps+=r.reps||0;d.taps=(d.taps||0)+(r.taps||0);d.reps=(d.reps||0)+(r.reps||0);
  if(s.mode==='check')d.chk=1;
  for(const c of s.chips)if(!doneChips.includes(c))doneChips.push(c);
  save()}}
LIVE.go=()=>{const p=plan();ctx();
 if(ONLY)return runOnly();
 if(p.state==='voice')return runRound('voice',p.key);
 if(!p.key&&!R.due().length)return home();
 return runRound('quiet',p.key)};

// 혼자 돌려 보기(?only=) — 기록하지 않음
const ONLY=Q.get('only');
async function runOnly(){
 const key=plan().key||ORDER[0],mode=Q.get('mode')||{rally:'practice',answer:'main',sing:'voice',cut:'cut'}[ONLY]||'';let r;
 if(ONLY==='result'){const run={kind:mode==='voice'?'voice':'quiet',key,keys:[key],first:[{key,kind:'listen',ok:true,firstTry:true}],pending:[],taps:12,reps:3,deep0:new Set()};
  const card=makeCard(run);card.commit=()=>summary(run);$('rBody').innerHTML='';show('result');r=await MODS.result.run(card,summary(run))}
 else r=await runMod(ONLY,{key,item:ITEMS[key],sent:sent(key),mode,prev:mode==='check'?ORDER.filter(k=>k!==key).slice(0,3):[],day:R.day()},{scene:sceneOf(key).name,i:0,n:1});
 LIVE.last=r;console.log('[only='+ONLY+']',JSON.stringify(r));home()}

// ── 홈 ───────────────────────────────────────────────────────────
let homeWave=null,homeBuf=null,homeKey=null;
function home(){
 const p=plan(),t=dateAt(0),learnedKs=ORDER.filter(R.learned);
 const key=p.key||learnedKs[learnedKs.length-1]||ORDER[0],s=sent(key),sc=sceneOf(key),si=SCN.indexOf(sc);
 $('hDay').textContent=(t.getMonth()+1)+'월 '+t.getDate()+'일 '+'일월화수목금토'[t.getDay()]+'요일';
 $('hCan').textContent=R.canSay().length;$('hKept').textContent=R.kept().length;$('hDue').textContent=new Set(R.due().concat(R.owe())).size;
 $('hScene').textContent=(p.state==='voice'?'오늘 말':'다음 말')+' · '+sc.name;$('hPos').textContent=(sc.ks.indexOf(key)+1)+'/'+sc.ks.length;
 $('hKo').textContent=s.me.ko;$('hJp').textContent=s.me.jp;$('hRd').textContent=s.me.sound;$('hDur').textContent='';
 homeWave=homeWave||Wave($('hWave'));homeKey=key;homeBuf=null;homeWave.clear();
 load(s.me.audio).then(b=>{if(homeKey!==key)return;homeBuf=b;homeWave.native(b);$('hDur').textContent='0:'+p2(Math.round(b.duration))+' · 실제 빠르기'}).catch(()=>{$('hDur').textContent='소리를 못 받았어요'});
 $('hRouteN').textContent=(si+1)+' / '+SCN.length+' 역';
 $('hRoute').innerHTML='<span class="fill" style="width:calc((100% - 16px) * '+(si/(SCN.length-1))+')"></span>'+SCN.map((x,i)=>'<i class="stn'+(i===si?' now':i<si||x.ks.every(R.deep)?' done':'')+'"></i>').join('');
 $('hNow').textContent=sc.name;$('hNx').textContent=SCN[si+1]?'다음 역 · '+SCN[si+1].name:'마지막 역';
 $('hWeek').innerHTML=R.week().map((d,i)=>'<span class="'+(d.on?'on':'')+(d.today?' today':'')+'">'+'월화수목금토일'[i]+'</span>').join('');
 $('hGo').innerHTML=ONLY?'▶ 「'+esc(ONLY)+'」 판만 돌리기':p.state==='voice'?'이어서 말하기 <small>1분</small>':p.state==='more'?(p.key?'한 판 더 <small>다음 문장</small>':'오늘은 여기까지'):'▶ 오늘의 여정 <small>2분</small>';
 show('home');homeWave.redraw()}
LIVE.home=home;

LIVE.boot=async function(){
 $('xClose').onclick=()=>{if(CUR)CUR.abort()};
 $('hGo').onclick=()=>LIVE.go();
 $('hPlay').onclick=()=>{if(!homeBuf)return;ctx();LAT.fix();const h=playBuf(homeBuf),b=$('hPlay');homeWave.native(homeBuf,h.when);b.classList.add('on');h.end.then(()=>b.classList.remove('on'))};
 addEventListener('resize',()=>{if(homeWave)homeWave.redraw()});
 try{const [C,J]=await Promise.all([fetch(CURRI).then(r=>r.json()),fetch(TEXT).then(r=>r.json())]);
  SCN=C.scenes;ITEMS=C.items;ROLE=C.roles||{};ORDER=SCN.flatMap(s=>s.ks);for(const k of ORDER)TXT[k]=J[k]}
 catch(e){console.error(e);$('hKo').textContent='자료를 못 받았어요. 다시 열어 주세요.';show('home');return}
 home();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{if(homeWave)homeWave.redraw()});
 document.body.dataset.ready=1};
})();
