/* 도카도카 비트 · 라이브 무대 — g_words.js   낱말 익히기(3장 시범 · CH3_SPEC §A · 12-18)
   새 말 소개 뒤 · 연습 앞. 박 · 반주 없음. 세 마당:
     ① 낱말 카드 ×3 — 두 번 듣기 → 뜻 → 고리가 닫히면 따라 말하기(마이크는 열지 않음 · 채점 없음) → 「다음 낱말 ›」은 내가 누름
     ② 뜻 맞히기 ×3 — 글 없이 낱말 소리 → 뜻 셋(정답 + 표현 담당 오답2 · 시간 막대 없음) → 틀린 낱말은 끝에 한 번 더(최대 2)
     ③ 문장으로 돌아가기 — 내 대답 문장 소리 한 번 · 소리가 지나는 낱말이 보라로 켜짐 → 「박에 맞춰 익히기」
       (12-19 N1: ③은 ④ 「두 문장 말해 보기」의 첫 문장(내 대답)에 합침 — 같은 문장을 두 화면에서 두 번 듣던 것 · 누름 하나를 뺌 · 머리 이름도 「두 문장 말해 보기」로)
   자료: flow_curri items[열쇠].w(글 · 읽기 · 뜻 · 소리 id) + extra.json[열쇠].wd(표현 담당 낱말 자료 · 한글소리 · 뜻 · 덧말 · 전에들은말 · 오답2 — 있으면 이것이 먼저)
   시계: AudioContext 하나(stage.at) · 원어민 소리는 그대로(속도 안 바꿈). &auto=1 이면 누를 곳에서 0.3초 뒤 저절로(시험 대본).
   돌려주는 것: {ok:true, first:[], taps:0, reps:원어민 소리 수, words:{quiz:[{w,ok,again,ms}], replay, rec?}} — 점 · 도장 없음
   ■ 말해 보기(12-19 사용자: 「낱말학습과정에 말 녹음하는 과정도 추가 · 3장에만」): 3장(S5)에서만 ① 낱말 카드의 「따라 말해요」 차례 대신
     큰 마이크 「말해 보기」 → 누르는 동안(또는 다시 누를 때까지 · 3초에서 멈춤) 녹음 → 내 소리 바로 한 번 → 「원어민 ▶ / 내 소리 ▶」 번갈아 듣기.
     녹음 한 번이면 「다음 낱말 ›」이 켜짐 · 「건너뛰기」는 늘 있음(마이크 거절 · 없음이면 큰 단추가 「건너뛰기 ›」). 다시 말하면 덮어씀.
     마이크는 처음 「말해 보기」 때 한 번 열고 낱말 카드가 끝나면 닫음. 내 소리는 이 판 메모리에만(저장 · 전송 없음 · 속도 그대로 · 크기만 맞춤).
     rec = {mic:true|false|null(안 누름), n:녹음 수, words:녹음한 낱말 수, skip:녹음 없이 넘긴 낱말 수, my:내 소리 재생 수, nat:원어민 ▶ 수, auto:자동 녹음이었나, quiet:안 들린 녹음 수, cut:max 에 잘린 녹음 수}
   ■ 자동 녹음(12-19 사용자: 「매번 녹음 누르는 게 귀찮아 · 자동으로 녹음하고 녹음되면 재생 · 녹음 중 표시 · 웨이브 · 설정에서 자동/수동」): LIVE.recMode() 'auto'(기본) | 'tap'
     auto: 원어민 소리가 끝나면 「말해요」 + 신호음 · 진동 0.5초 → 저절로 녹음 → 소리가 들어왔다가 0.8초 조용하면 멈춤(안 들어오면 max 초) → 내 소리 바로 재생 → 번갈아 듣기 · 「다음 ›」은 내가 누름
     tap : 마이크를 한 번 누르면 「말해요」 0.4초 → 녹음(조용하면 멈춤은 같음). 두 모드 모두 녹음 중엔 「● 녹음 중」 + 남은 시간 막대 + 연두 소리 막대(AnalyserNode)
     (검수 v2) 조용하면 멈춤 = 낱말 1초 · 문장 1.5초 · 녹음 창 = 첫 소리부터 max 초(말하는 도중 닿으면 「끝까지 못 들었어요」 · cut) · 녹음 시작 뒤 1.5초는 마이크 누름 안 받음
       녹음 직후 재생 = 내 소리 물결 + 「내 소리 듣는 중」 · 녹음 중 스피커 · 낱말 누름 = 녹음 버림 → 원어민 → 다시 「말해요」 · 안 들림 두 번 = 「소리가 작아요 · 마이크 가까이」 + 큰 건너뛰기
       처음 쓰는 기기(권한 없음)는 자동이라도 「마이크 허락」 안내 + 누름 한 번 → 권한 창 · 두 문장 말해 보기도 두 번 듣고 「말해요」
     마이크 스트림은 이 판에서 한 번만 열고(낱말 카드 · 뜻 맞히기 · 두 문장 말해 보기 내내) 판이 끝나면 닫음 · 한 번도 안 들렸으면 재생 없이 「안 들렸어요 · 다시 말하기」
   ■ 말 알아듣기 시범(12-20 · S9 · o.pilot.chk): 두 문장(소리 내어) 말해 보기의 녹음 뒤 → 알아듣기 → 판정 화면
     (12-21 시안 B · asr_ui/SPEC.md §7: g_role 과 같은 부품 asr.js guCheck · guTop · guHtml · guOffHtml · guReveal) 할 일 한 줄(「『X』가 든 문장 · 1 / 2」) → 판정 한마디 → 구문 칸 → 뜻 → 켜기 칸
     · 손 자리 = 도구 줄(원어민 ▶ · 마이크 · 내 소리 ▶) · 상태 띠 · 물결 · 「들린 말」 없음 · 빈칸을 누르면 그 구문만 원어민 소리(소리 담당 gu_time)
     · 「다음 ›」은 늘 열림(다 못 맞히면 테두리만) · say.chk = {m,n,t} · say.ck[] = 문장마다 {of(구문 수),n:[…],okAt}
     알아듣기가 켜진 사람은 asr.js 가 연 마이크 줄기를 받아 씀(한 줄기 · g_role 과 같음)
   ■ 낱말 따라 말하기 저절로 넘김(12-21 사용자: 「매번 다음 누르지 말고 자동으로 넘어가면서 단어를 듣고 발화하면서 익힐 수 있으면」 · 이 구간만 · 다른 단계는 그대로 누름)
     자동 녹음(recMode 'auto')일 때만: 낱말마다 두 번 듣기 → 「말해요」 고리 → 녹음(조용 1초에서 멈춤) → ✓ 0.5초(S9 알아듣기가 켜졌으면 낱말 색 0.8초) → 숨 0.6초 → 다음 낱말
     · 내 소리는 저절로 안 틂 · 말 안 하면 「안 말함」(skip · quiet)으로 넘어감 · 첫 낱말이 완전히 조용하면 한 번 멈춤(「안 들렸어요 · 마이크 가까이」)
     · 위에 진행 점 + 「멈춤」(→ 「이어서」 = 그 낱말 처음부터) · 「다음」 숨김 · 끝나면 모아 보기(원어민 ▶ · 내 소리 ▶ · 「한 번 더」 · 「다음 ›」은 누름) · rec.adv = true
     (12-21 첫 사용자 검수) 소리 없으면 한 번만 「한 번 더 들어요」 → 원어민 → 「말해요」 · 그래도 없으면 「다음에 해요」 0.6초 · 첫 판 녹음 창 4.5초 · 멈춘 동안 뜻 보임 · 「이어서」 큰 단추 하나
     · 모아 보기 = 「N개 다 말했어요 ✓」 + 줄마다 ▶ 하나(원어민 → 내 소리) · 「못 한 것만 한 번 더」 · 「뜻 맞히기 ›」 · 처음 한 번 안내 셋(once1) · 녹음 중 마이크 테두리만 */
(function(){'use strict';
const L=window.LIVE,esc=L.esc,here=((document.currentScript&&document.currentScript.src)||'').replace(/[^/]*$/,'');
{const k=document.createElement('link');k.rel='stylesheet';k.href=here+'g_words.css?v=19';document.head.append(k)}
const AUTO=/[?&]auto=1/.test(location.search);
const asrReady=new Promise(r=>{if(L.asr)return r();const s=document.createElement('script');s.src=here+'asr.js?v=24';s.onload=()=>r();s.onerror=()=>r();document.head.append(s)});
const SPK='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 7.5h3l4-3.5v12l-4-3.5H3z" fill="currentColor"/><path d="M13 7a4 4 0 0 1 0 6M15.2 4.6a7.4 7.4 0 0 1 0 10.8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';
const PLAY='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 3.8v12.4L16 10z" fill="currentColor"/></svg>';
const IC=p=>'<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';
const IC_PAUSE='<path d="M10 7v14M18 7v14" stroke-width="3.2"/>',IC_NEXT='<path d="M6 14h15M15.5 8.5 21 14l-5.5 5.5"/>';
/* 처음 한 번 안내(12-21 검수): 이 기기에서 한 번 · ?reset=1 로 열면 지움(core 가 주소에서 reset 을 먼저 지우므로 처음 연 주소를 봄) */
const ONCE='dkbeat.lab.live.wdOnce',onceM={},HINT1='듣고 → 따라 말해요 · 저절로 넘어가요';
try{if(/[?&]reset=1/.test(((performance.getEntriesByType&&performance.getEntriesByType('navigation')[0])||{}).name||''))localStorage.removeItem(ONCE)}catch(e){}
const once1=n=>{let m={};try{m=JSON.parse(localStorage.getItem(ONCE))||{}}catch(e){}if(m[n]||onceM[n])return false;m[n]=onceM[n]=1;try{localStorage.setItem(ONCE,JSON.stringify(m))}catch(e){}return true};
const MIC='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8.5" y="2.5" width="7" height="12" rx="3.5" fill="currentColor"/><path d="M5 11.5a7 7 0 0 0 14 0M12 18.5v3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const vib=ms=>{try{if(navigator.vibrate&&navigator.userActivation&&navigator.userActivation.hasBeenActive)navigator.vibrate(ms)}catch(e){}};
/* 낱말 셋(자료 한 곳): 그 문장의 w 와 wd 를 같은 차례로 · LIVE.words(key, extra) 로 섞어 묻기(core)도 같은 값을 씀 */
/* 덧말은 문장 속 꼴 하나로(검수 12-19 #8): 「끝에 X가 붙으면 「Y」」 → 「Y = 낱말X」(문장에 그 꼴이 있을 때) ·
   문장에 없는 일본어(買う · あります 같은 처음 보는 꼴)가 든 덧말은 뺌(낱말 = 뜻 한 줄만 남음) · 그 밖은 그대로 */
const JPC=/[\u3040-\u30ff\u3400-\u9fff]+/g;
const xOf=(x,jp,sj)=>{if(!x)return '';const m=/끝에\s*(\S+?)[가이]\s*붙으면\s*「(.+?)」/.exec(x);
 if(m)return sj.includes(jp+m[1])?m[2]+' = '+jp+m[1]:'';
 return (x.match(JPC)||[]).every(t=>sj.includes(t))?x:''};
/* 한글 읽기(검수 12-19 Y9): 가나 → 한글(표현 담당 kana.py 규칙을 줄여 옮김 · 늘인 모음 「-」 · っ = ㅅ받침 · ん = ㄴ받침) · 가나 밖 글자가 있으면 '' */
const kanaKo=(()=>{const CHO='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ',JU='ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ',JO=' ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ';
 const syl=(c,v)=>String.fromCharCode(0xAC00+(CHO.indexOf(c)*21+JU.indexOf(v))*28),jong=(s,j)=>{const o=s.charCodeAt(0)-0xAC00;return o>=0&&o<11172&&!(o%28)?String.fromCharCode(s.charCodeAt(0)+JO.indexOf(j)):null};
 const RO={},ROWS={'':'ㅇ',k:'ㅋ',g:'ㄱ',s:'ㅅ',z:'ㅈ',t:'ㅌ',d:'ㄷ',n:'ㄴ',h:'ㅎ',b:'ㅂ',p:'ㅍ',m:'ㅁ',y:'ㅇ',r:'ㄹ',w:'ㅇ'},V={a:'ㅏ',i:'ㅣ',u:'ㅜ',e:'ㅔ',o:'ㅗ'},YV={a:'ㅑ',u:'ㅠ',o:'ㅛ',e:'ㅖ'};
 const add=(k,r)=>{k=k.split(' ');r.split(' ').forEach((x,i)=>RO[k[i]]=x)};
 add('あ い う え お か き く け こ が ぎ ぐ げ ご さ し す せ そ ざ じ ず ぜ ぞ','a i u e o ka ki ku ke ko ga gi gu ge go sa shi su se so za ji zu ze zo');
 add('た ち つ て と だ ぢ づ で ど な に ぬ ね の は ひ ふ へ ほ ば び ぶ べ ぼ ぱ ぴ ぷ ぺ ぽ','ta chi tsu te to da ji zu de do na ni nu ne no ha hi fu he ho ba bi bu be bo pa pi pu pe po');
 add('ま み む め も や ゆ よ ら り る れ ろ わ を ゔ','ma mi mu me mo ya yu yo ra ri ru re ro wa o vu');
 const SP={shi:'시',chi:'치',tsu:'츠',ji:'지',fu:'후',su:'스',zu:'즈',wa:'와',o:'오',vu:'부'};
 const one=r=>{if(SP[r])return SP[r];if(r.startsWith('sh'))return r[2]==='e'?'셰':syl('ㅅ',YV[r[2]]||'ㅣ');if(r.startsWith('ch'))return r[2]==='e'?'체':syl('ㅊ',YV[r[2]]||'ㅣ');
  if(r[0]==='j')return r[1]==='e'?'제':syl('ㅈ',YV[r[1]]||'ㅣ');if(r.startsWith('ts'))return syl('ㅊ',V[r[2]]);if(r[0]==='f')return syl('ㅍ',V[r[1]]);if(r[0]==='v')return syl('ㅂ',V[r[1]]);
  if(r[0]==='w')return {wa:'와',wi:'위',we:'웨',wo:'워'}[r];if(r.length===3&&r[1]==='y')return syl(ROWS[r[0]],YV[r[2]]);if(r.length===1)return syl('ㅇ',V[r]);if(r[0]==='y')return syl('ㅇ',YV[r[1]]);return syl(ROWS[r[0]],V[r[1]])};
 const SY={'ゃ':'a','ゅ':'u','ょ':'o'},SV={'ぁ':'a','ぃ':'i','ぅ':'u','ぇ':'e','ぉ':'o'},LONG=['aa','ii','uu','ee','oo','ei','ou'];
 return k=>{const h=[...String(k||'')].map(c=>c>='ァ'&&c<='ヶ'?String.fromCharCode(c.charCodeAt(0)-0x60):c).join('');const res=[];let pv=null,lv=null;
  try{for(let i=0;i<h.length;i++){const c=h[i],nx=h[i+1]||'';
   if(/[\s　、,。？?！!]/.test(c)){res.push(' ');pv=null;continue}
   if(c==='ー'){res.push('-');lv=pv;continue}
   if(c==='っ'||c==='ん'){const j=c==='っ'?'ㅅ':'ㄴ',l=res[res.length-1];const a=l&&l!==' '&&l!=='-'&&jong(l,j);
    if(a)res[res.length-1]=a;else if(l==='-'&&lv)res[res.length-1]=jong(syl('ㅇ',V[lv]),j);else res.push(j);pv=null;continue}
   let r=RO[c];if(!r)return '';
   if(SY[nx]){r={shi:'sh',chi:'ch',ji:'j'}[r]||r[0]+'y';r+=SY[nx];i++}
   else if(SV[nx]){const v=SV[nx];r=r==='te'||r==='de'?r[0]+(v==='i'?'i':v):r==='fu'?'f'+v:r==='u'?'w'+v:/^(shi|chi|ji)$/.test(r)?{shi:'sh',chi:'ch',ji:'j'}[r]+v:r==='vu'?'v'+v:r[0]+v;i++}
   if(r.length===1&&pv&&LONG.includes(pv+r)&&c!=='へ'&&c!=='を'){res.push('-');lv=pv;pv=null;continue}
   res.push(one(r));pv=r[r.length-1]}}catch(e){return ''}
  return res.join('').replace(/ +/g,' ').trim()}})();
L.kanaKo=kanaKo;
/* 12-22 한자 훈음 칩(사용자 승인): 낱말 · 덩어리 글 밑에 한자마다 「箸 젓가락 저」 · 정자가 다르면 「駅 역 역 (驛)」 · 국자 「働 일본 글자 · 일하다」
   칩 줄 끝 = 자료의 문구 줄 그대로(다리 · 숙자훈 · 일본어 뜻 메모). 한자 3자 넘으면 3자 + 「…」. 자료 hanja_ko.json(표현 담당 hunum · word_hanja 에서 필요한 칸만) · 못 받으면 칩 없음
   한국인 · 일본어 학습일 때만(?lang= 이 ja 아닌 판은 자료를 안 받음) */
const HJON=!/[?&]lang=(?!ja(&|$))/.test(location.search),HJMAX=3;
const hjReady=HJON?fetch(here+'hanja_ko.json?v=3').then(r=>r.ok?r.json():null).catch(()=>null):Promise.resolve(null);
let HJ=null;
const hjHtml=t=>{if(!HJ||!t)return '';const x=HJ.w[t]||HJ.w[t.replace(/[、。，,.？?！!\s]+$/,'')]||[],ov=x[3]||{},cs=[];for(const ch of t)if(/[\u3400-\u9fff]/.test(ch)&&HJ.c[ch]&&!cs.includes(ch))cs.push(ch);if(!cs.length)return '';
 const J=s=>'<b class="jp" lang="ja">'+esc(s)+'</b>';
 const chip=ch=>{const v=Object.assign([],HJ.c[ch],ov[ch]||[]);return '<span class="hjC">'+J(ch)+' '+(v[3]?'일본 글자 · '+esc(v[0]):esc(v[0]+' '+v[1])+(v[2]?' ('+esc(v[2])+')':''))+'</span>'};   /* 넷째 칸 = 이 글에서만 바뀌는 훈(本 → 책 본) */
 /* 3자 넘으면 3자만: 다리 · 숙자훈 · 문구에 이어지는 글자(긴 한자어 먼저 · 金曜日 의 曜) → 글 순서 · 보이는 차례는 글 순서 */
 let sh=cs;if(cs.length>HJMAX){const ws=[].concat((x[0]||[]).map(a=>a[0]),(x[1]||[]).map(a=>a[0]),(x[2]||[]).map(a=>a[0]).filter(Boolean)).sort((a,b)=>b.length-a.length),pk=[];
  for(const w of ws)for(const ch of w)if(cs.includes(ch)&&!pk.includes(ch))pk.push(ch);for(const ch of cs)if(!pk.includes(ch))pk.push(ch);const keep=pk.slice(0,HJMAX);sh=cs.filter(ch=>keep.includes(ch))}
 /* 셋째 칸 = 화면에 그대로 찍을 문구 줄 [앞 한자어|null, 글] · 줄마다 한 덩이(덩이 안에서는 안 끊김 · 넘치면 「…」) */
 const tail=(x[2]||[]).map(([w,s])=>'<i>'+(w?J(w)+': ':'')+esc(s)+'</i>');
 return '<span class="wdHj">'+sh.map(chip).join('')+(sh.length<cs.length?'<span class="hjM">…</span>':'')+(tail.length?'<span class="wdHb">'+tail.join('')+'</span>':'')+'</span>'};
L.words=(key,X)=>{const it=L.item(key),wd=((X||{})[key]||{}).wd||[],sj=((L.sent(key)||{}).me||{}).jp||'';
 return (it&&it.w||[]).slice(0,3).map((w,i)=>{const d=wd[i]&&wd[i]['글']===w[0]?wd[i]:{};
  return {i,jp:w[0],kana:w[1],ko:d['뜻']||w[2],rd:d['한글소리']||kanaKo(w[1])||w[1],x:xOf(d['덧말']||'',w[0],sj),l:d['전에들은말']||null,no:Array.isArray(d['오답2'])?d['오답2']:null,audio:w[3]}})};
/* 틀린 보기 둘(검수 12-19 #2): 단추 글처럼 읽히는 말(한 번 더 · 다음 · 다시 · 그만 …)은 빼고, 받은 차례(이 문장 → 이 장에서 이미 나온 낱말)대로 → 모자라면 표현 담당 오답2 남은 것 */
const BTNLIKE=/^(한 ?번 ?더|다음|다시|그만|시작|확인|닫기|네|아니요|좋아요|괜찮아요)$/;
const nk=t=>String(t||'').replace(/[\s·,.?!~]/g,'');
L.wordNo=(w,cands,more)=>{const out=[],ok=t=>t&&!BTNLIKE.test(String(t).trim())&&nk(t)!==nk(w.ko)&&!out.some(o=>nk(o)===nk(t));
 for(const t of cands||[])if(out.length<2&&ok(t))out.push(t);
 for(const t of w.no||[])if(out.length<2&&ok(t))out.push(t);
 for(const t of more||[])if(out.length<2&&ok(t))out.push(t);   /* 12-19 N8: 그래도 모자라면(낱말 2개 문장 · 오답2 없음) 같은 장 다른 문장(아직 안 배운 것)의 낱말 뜻 */
 for(const t of (cands||[]).concat(w.no||[],more||[]))if(out.length<2&&t&&nk(t)!==nk(w.ko)&&!out.includes(t))out.push(t);   /* 끝내 모자랄 때만 단추 같은 말도 */
 return out};

L.reg('words',{async run(stage,o){
 HJ=await hjReady;const X=await L.extra(),key=o.key,s=o.sent,W=o.words||L.words(key,X),MT=(L.tag&&L.tag(key,'me'))||'내 대답',PT=L.tag&&L.tag(key,'paS');   /* 12-20 역할 놀이 검수 🟡2: 이름표 = 역할 칸 */
 await asrReady;const AS=L.asr||null,CHK=!!(o.pilot&&o.pilot.chk)&&!!AS&&!!AS.guCheck;if(CHK)await AS.chkPrep();let asrWant=CHK&&AS.pref()==='on';   /* 12-20 S9 말 알아듣기 */
 if(stage.aborted)return;
 const res={ok:true,first:[],taps:0,reps:0,words:{quiz:[],replay:0}};
 const A=stage.audio,ac=A.ctx,out=L.lat.out||0,dbg=L._dbg.words={ph:'load',ok:-1,i:-1},WIN=stage.win.parentNode;
 /* 낱말 소리가 없는 문장(2권 상당수 · core 가 mode 'say' 로 보냄)은 낱말 카드 · 뜻 맞히기 · 문장으로 돌아가기를 빼고 「소리 내어 보기」만(검수 12-19 R2) */
 const P1=!!o.single,PS=/^ps-/.test(key);   /* 12-22 시편 검수 🔴1: 낱말 1개여도 · 덩어리 수와 상관없이 나눠 말하기 */
 let doW=o.mode!=='say'&&W.length>=(PS?1:2),wb=[],sb,pb;
 const ld=u=>u?A.load(u):Promise.reject(new Error('no audio'));
 try{[sb,pb]=await Promise.all([A.load(s.me.audio),A.load(s.pa.audio)])}catch(e){if(stage.aborted)return;throw e}
 if(doW)try{wb=await Promise.all(W.map(w=>ld(w.audio)))}catch(e){doW=false}
 /* 덩어리 소리(없으면 문장 소리로 · 그때는 문장 단위) */
 const ckb={pa:await Promise.all(s.pa.chunks.map(c=>ld(c.audio).catch(()=>null))),me:await Promise.all(s.me.chunks.map(c=>ld(c.audio).catch(()=>null)))};
 if(stage.aborted)return;
 const span=b=>{const e=L.audio.env(b);let a=0,z=e.length-1;while(a<z&&e[a]<.08)a++;while(z>a&&e[z]<.08)z--;return {a:a*.01,b:Math.min(b.duration,(z+1)*.01)}};
 const sp=wb.map(span),ss=span(sb);
 const at=t=>stage.at(t+out),now=()=>ac.currentTime;
 const play=(b,when)=>{A.playBuf(b,{when});res.reps++};
 /* 말해 보기: 시범이 켜진 판에서(12-19 사용자 「이 방식을 전부 반영해줘」 → 3장만에서 모든 장으로 · ?pilot=off 면 없음) */
 const RECON=!!(o.pilot&&o.pilot.words),RECA=!L.recMode||L.recMode()==='auto';   /* 녹음 방식은 판을 시작할 때 읽음(설정을 바꾸면 새로 고침 없이 다음 판부터) */
 let mic=null,micNo=!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia);
 if(RECON)res.words.rec={mic:micNo?false:null,n:0,words:0,skip:0,my:0,nat:0,auto:RECA,quiet:0,cut:0};
 /* 테이프: g_sing 의 것과 같은 방식(같은 AudioWorklet 'sg-tape' 를 함께 씀 · 없으면 옛 방식) · 메모리에만 · 앞뒤 조용한 곳만 자르고 크기만 맞춤(속도 · 높이 그대로) · 0.25초 못 되면 null */
 const WK='registerProcessor("sg-tape",class extends AudioWorkletProcessor{constructor(){super();this.on=false;this.end=false;this.port.onmessage=e=>{if(e.data==="end")this.end=true;else this.on=!!e.data}}process(i){const c=i[0]&&i[0][0];if(this.on&&c)this.port.postMessage(c.slice(0));return !this.end}})';
 async function Tape(st){const src=ac.createMediaStreamSource(st),MAX=14*ac.sampleRate;let parts=null,got=0,wk=null,pr=null,z=null;
  const push=a=>{if(parts&&got<MAX){parts.push(a);got+=a.length}};
  if(ac.audioWorklet&&window.AudioWorkletNode)try{
   if(!ac.__sgTape){const u=URL.createObjectURL(new Blob([WK],{type:'application/javascript'}));ac.__sgTape=ac.audioWorklet.addModule(u).then(()=>URL.revokeObjectURL(u))}
   await ac.__sgTape;wk=new AudioWorkletNode(ac,'sg-tape',{numberOfInputs:1,numberOfOutputs:0});wk.port.onmessage=e=>push(e.data);src.connect(wk)}catch(e){wk=null}
  if(!wk){pr=ac.createScriptProcessor(2048,1,1);z=ac.createGain();z.gain.value=0;src.connect(pr);pr.connect(z);z.connect(ac.destination);pr.onaudioprocess=e=>push(new Float32Array(e.inputBuffer.getChannelData(0)))}
  return {start(){parts=[];got=0;if(wk)wk.port.postMessage(true)},
   stop(){const p=parts;parts=null;if(wk)wk.port.postMessage(false);if(!p||!p.length)return null;
    const n=p.reduce((a,x)=>a+x.length,0),d=new Float32Array(n);let q=0;for(const x of p){d.set(x,q);q+=x.length}
    const sr=ac.sampleRate,w=Math.round(sr*.01),m=Math.floor(n/w);let a=-1,b=-1,pk=0;
    for(let i=0;i<m;i++){let e=0;for(let j=i*w;j<(i+1)*w;j++)e+=d[j]*d[j];if(Math.sqrt(e/w)>.012){if(a<0)a=i;b=i}}
    if(a<0||(b-a+1)*.01<.25)return null;
    const i0=Math.max(0,a-12)*w,i1=Math.min(m,b+18)*w,len=i1-i0;for(let i=i0;i<i1;i++){const v=Math.abs(d[i]);if(v>pk)pk=v}
    const g=Math.min(8,.8/Math.max(pk,1e-4)),bf=ac.createBuffer(1,len,sr),c=bf.getChannelData(0),fd=Math.min(Math.round(sr*.01),len>>1);
    for(let i=0;i<len;i++)c[i]=d[i0+i]*g;for(let i=0;i<fd;i++){c[i]*=i/fd;c[len-1-i]*=i/fd}
    return bf},
   close(){parts=null;try{if(wk){wk.port.postMessage('end');wk.port.onmessage=null;src.disconnect();wk.disconnect()}else{pr.onaudioprocess=null;src.disconnect();pr.disconnect();z.disconnect()}}catch(e){}}}}

 const root=document.createElement('div');root.className='wd'+(PS?' ps':'');   /* ps = 시편: 줄은 덩어리 사이에서만 */
 root.innerHTML='<div class="wdSay"></div><div class="wdGap"></div><div class="wdHand"></div>';
 stage.win.append(root);
 const say=root.querySelector('.wdSay'),hand=root.querySelector('.wdHand'),wave=stage.wave.el;
 const foot=stage.foot;foot.innerHTML='<button type="button" class="btnMain wdGo lock"></button>';const go=foot.firstChild;
 let icDirty=false;   /* 12-21 검수 🟢10: 띠 그림을 바꾼 뒤엔 다음 띠에서 core 그림으로 되돌림(같은 종류여도) */
 const band=(k,t,sub)=>{if(icDirty){icDirty=false;stage.state(null)}stage.state(k,t,sub||'')};
 const bandIc=(k,t,svg)=>{band(k,t,'');const e=document.querySelector('#band .ic');if(e){e.innerHTML=IC(svg);icDirty=true}};
 /* 큰 단추: 잠금이 풀린 뒤 누를 때까지(AUTO = 0.3초) */
 const press=(label,ms)=>new Promise(r=>{go.innerHTML=label;go.classList.remove('lock');const t0=performance.now();let tm=0;
  const end=()=>{clearTimeout(tm);go.onclick=null;r(!stage.aborted)};go.onclick=()=>{if(performance.now()-t0>(ms||300))end()};if(AUTO)tm=setTimeout(end,300);stage.wait(1e5).then(()=>{if(stage.aborted)end()})});
 const lock=label=>{go.innerHTML=label;go.classList.add('lock');go.onclick=null;foot.hidden=false};
 let lockT=null;const lockTip=on=>{if(on&&!lockT){lockT=document.createElement('p');lockT.className='wdLockT';lockT.textContent='말하면 열려요';foot.insertBefore(lockT,go)}if(lockT)lockT.hidden=!on};   /* 12-22 R5-1 */

 /* 12-21 검수 🟡: 낱말이 든 문장 찾기(내 대답 → 상대 말) · 글자가 안 맞으면 활용 줄기(行く→行き · 覚える→覚え · 難しい→難しく)로
    → {k,n} 그 글에서 낱말 자리 · 없으면 null */
 const HIRA=/[\u3041-\u3096]/;
 const findW=(txt,w)=>{let k=txt.indexOf(w.jp);if(k>=0)return {k,n:w.jp.length};
  const jp=w.jp;if(jp.length<2||!/[うくぐすつぬぶむるい]$/.test(jp))return null;const st=jp.slice(0,-1);if(!/[\u4e00-\u9fff]/.test(st))return null;
  k=txt.indexOf(st);if(k<0)return null;const nx=txt[k+st.length]||'';return {k,n:st.length+(nx&&HIRA.test(nx)&&!HIRA.test(st.slice(-1))?1:0)}};   /* 줄기가 한자로 끝나면 뒤 가나 한 자까지(治り · 休み · 読め) */
 const sideOf=w=>findW(s.me.jp,w)?'me':findW(s.pa.jp,w)?'pa':null;
 /* 문장 속 자리: 낱말이 든 문장(side)의 덩어리 상자 · 낱말 i 는 밑줄 */
 const inChunk=(txt,i,cur)=>{let h='',p=0;const hs=[];W.forEach((w,j)=>{if(j>i)return;const f=findW(txt,w);if(f&&!hs.some(x=>f.k<x.k+x.n&&x.k<f.k+f.n))hs.push(Object.assign(f,{j}))});
  hs.sort((a,b)=>a.k-b.k).forEach(f=>{h+=esc(txt.slice(p,f.k))+'<u class="'+(f.j===cur?'now':'past')+'" data-w="'+f.j+'">'+esc(txt.slice(f.k,f.k+f.n))+'</u>';p=f.k+f.n});return h+esc(txt.slice(p))};
 const cells=(i,sd)=>'<div class="wdRow">'+s[sd].chunks.map(c=>{const has=W[i]&&!!findW(c.jp,W[i]);return '<button type="button" class="wdCell'+(has?' on':'')+'"><b class="jp" lang="ja">'+inChunk(c.jp,i,i)+'</b><small>'+esc(c.ko)+'</small></button>'}).join('')+'</div>';
 /* 이름표: 내 대답 = 연두 · 상대 말 = 보라(그 장의 역할 이름) · 두 문장 다 없으면 주인만(「문장 속 자리」라 하지 않음) */
 const PTAG=(L.tag&&L.tag(key,'pa'))||((L.roleName?L.roleName(key):L._in3.whoOf(key))+'의 말');
 const cardTag=(sd,i)=>{const n=W.slice(0,i+1).filter(w=>sideOf(w)===sd).length,o=(['첫','둘째','셋째','넷째'][n-1]||n+'번째')+' 낱말';   /* 12-22 onboard R5: 「문장 속 자리」 → 「내 대답의 첫 낱말」 */
  return sd==='pa'?'<span class="wdTag pa">'+esc(PTAG)+'의 '+o+'</span>':'<span class="wdTag me">'+(sd||!P1?esc(MT)+(sd?'의 '+o:''):'이 장면에 나오는 말')+'</span>'};
 /* 전에 들은 말: 그 말을 배운 적이 있을 때만(같은 문장이면 늘) */
 const lHtml=w=>{const l=w.l;if(!l||!l.jp||!(l.need===key||L.rec.learned(l.need)))return '';const j=l.jp.indexOf(l.w);
  return '<div class="wdL">전에 들은 말에도 있어요 · <span class="jp" lang="ja">'+(j<0?esc(l.jp):esc(l.jp.slice(0,j))+'<b>'+esc(l.w)+'</b>'+esc(l.jp.slice(j+l.w.length)))+'</span></div>'};
 /* 말 판이 넘치면 차례로: 1 상자 뜻 숨김 → 2 물결 숨김 → 3 낱말 글자 한 단 작게(뜻 · 덧말은 숨겨도 자리를 차지하므로 처음에 잼) */
 const fit=()=>{let f=0;   /* 12-22 검수: 긴 문장(시편 ps-01-03 · 2권 duo-n4-07-12)은 3 단계로 모자라 뜻이 잘림 → 모든 장 4 문장 작게 · 5 읽기 숨김 · 6 뜻 작게 */
 say.dataset.fit=0;while(f<6&&say.scrollHeight>say.clientHeight+1)say.dataset.fit=++f};   /* 12-20 S9: 4 판정 · 들린 말 · 문장 작게 → 5 읽기 숨김(말 알아듣기 줄이 낄 때만 · 다른 장은 3 까지 그대로) */
 /* 덩어리 칸 글: 한 줄(12-19 N7 · 375 「寒気がするんで/す」) — 칸 안에 들 때까지 한 줄 칸들을 같이 1px씩(→ 12) */
 const fitCells=()=>{for(const r of say.querySelectorAll('.wdRow')){const bs=[...r.querySelectorAll('.wdCell b')];if(!bs.length)continue;
  bs.forEach(b=>{b.style.fontSize='';b.style.whiteSpace='nowrap'});let z=parseFloat(getComputedStyle(bs[0]).fontSize)||20;
  const room=b=>{const c=b.parentElement,cs=getComputedStyle(c);return c.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight)};
  while(z>12&&bs.some(b=>b.scrollWidth>room(b)+.5)){z--;bs.forEach(b=>b.style.fontSize=z+'px')}}};
 /* 읽기 줄(Y9): 가나 + 한글 읽기(낱말이 가나뿐이면 한글만) */
 const rdHtml=w=>'<span class="wdR">'+(w.kana&&w.kana!==w.jp?'<span class="jp" lang="ja">'+esc(w.kana)+'</span>':'')+(w.rd&&w.rd!==w.kana?'<i>'+esc(w.rd)+'</i>':'')+'</span>';
 let cur=-1,quizOn=false;
 const replay=i=>{if(i<0||stage.aborted)return;A.stop();play(wb[i],now()+.03);res.words.replay++;vib(8);
  const u=say.querySelector('u.now'),b=say.querySelector('.wdSpk');for(const e of [u,b])if(e){e.classList.add('snd');setTimeout(()=>e.classList.remove('snd'),(sp[i].b+.1)*1000)}};
 say.addEventListener('click',e=>{if(quizOn)return;
  if(e.target.closest('.ckOn')){asrTurnOn();return}
  {const gb=e.target.closest('.guB.n,.guB.h,.guB.t');if(gb&&ckTap&&ckTap(gb))return}   /* 12-21: 빈칸 = 그 구문만 원어민 소리 */
  if(e.target.closest('.wdSpk,.wdW,.wdCell')){if(recInt&&recInt())return;replay(cur)}});
 let ckTap=null,recBusy=()=>false;

 // ── ① 낱말 카드 ──
 async function card(i,av){   /* av = 저절로 넘김 한 낱말 {tok,first,buf,ok,cancel} · 멈춤이 눌리면 advTok 이 바뀌어 여기서 그만둠 */
  const w=W[i],live=()=>!av||av.tok===advTok;cur=i;dbg.ph='card';dbg.i=i;root.dataset.ph='card';if(av)root.classList.remove('kOn');   /* 🟢8: 뜻은 카드가 바뀔 때 같이 사라짐 */
  const sd=sideOf(w);say.innerHTML=(o.tag?'<span class="wdTag me ad">'+esc(o.tag)+' '+(i+1)+'/'+W.length+'</span>':cardTag(sd,i)+cells(i,sd||'me'))   /* 12-23 광고 권: o.tag = 위 문장 칸 · 「내 말」 꼬리표 대신 「이 광고의 낱말 3/7」 */
   +'<div class="wdMain"><div class="wdTx"><b class="wdW jp" lang="ja">'+esc(w.jp)+'</b>'+hjHtml(w.jp)+rdHtml(w)+'<span class="wdK">'+esc(w.ko)+'</span>'
   +(w.x?'<span class="wdX">'+esc(w.x)+'</span>':'')+lHtml(w)+'</div><button type="button" class="wdSpk" aria-label="낱말 다시 듣기">'+SPK+'</button></div><div class="wdWv"></div>';
  say.querySelector('.wdWv').append(wave);fitCells();fit();
  hand.innerHTML='<div class="wdNote">소리를 들은 뒤 뜻이 떠요</div>';
  lock((i<W.length-1?'다음 낱말 ›':'뜻 맞히기 ›'));if(av)foot.hidden=true;band('listen','듣기 · 낱말','두 번 들어요');
  const hintH=av&&av.hint?'<div class="wdNote wdHint">'+HINT1+'</div>':'';if(hintH)hand.innerHTML=hintH;   /* 🟢6: 처음 한 번(띠 작은 글 자리는 375 에서 넘쳐 손 자리 첫 줄에) */
  const u=say.querySelector('u.now'),spk=say.querySelector('.wdSpk'),snd=on=>{for(const e of [u,spk])if(e)e.classList.toggle('snd',on)};
  const t1=now()+.3;play(wb[i],t1);
  if(!await at(t1+sp[i].a)||!live())return false;snd(true);
  if(!await at(t1+sp[i].b)||!live())return false;snd(false);
  if(!await at(t1+sp[i].b+.15)||!live())return false;root.classList.add('kOn');hand.innerHTML=hintH+'<div class="wdNote">한 번 더 들어요</div>';
  const t2=t1+sp[i].b+.9;play(wb[i],t2);
  if(!await at(t2+sp[i].a)||!live())return false;snd(true);
  if(!await at(t2+sp[i].b)||!live())return false;snd(false);
  if(!await at(t2+sp[i].b+.1)||!live())return false;
  if(RECON){const ok=await recStep(i,av?{adv:av,max:av.max,hint:av.hint?HINT1:null}:null);if(!av)root.classList.remove('kOn');return ok}
  band('think','곧 따라 말해요','');
  hand.innerHTML='<div class="wdMic"><i class="ring"></i>'+MIC+'</div><div class="wdRd">'+esc(w.rd)+'</div>';
  const mic=hand.querySelector('.wdMic');requestAnimationFrame(()=>mic.classList.add('close'));
  if(!await at(t2+sp[i].b+.6))return false;
  const turn=Math.max(1.8,(sp[i].b-sp[i].a)*2+.8);
  mic.classList.add('turn');stage.sfx('tick');vib(8);band('speak','따라 말해요','입 모양만 해도 돼요');stage.timer(turn);stage.glow('me');
  if(!await at(t2+sp[i].b+.6+turn))return false;
  mic.classList.remove('turn');stage.glow(null);band('review','이 낱말이에요','');
  /* 되짚기: 큰 마이크 대신 큰 「다시 듣기」(검수 12-19 #7) */
  hand.innerHTML='<button type="button" class="wdRe" aria-label="낱말 다시 듣기">'+SPK+'</button><div class="wdRd">다시 듣기</div>';
  {const rb=hand.querySelector('.wdRe');rb.onclick=()=>{replay(i);rb.classList.add('snd');setTimeout(()=>rb.classList.remove('snd'),(sp[i].b+.1)*1000)}}
  const ok=await press(i<W.length-1?'다음 낱말 ›':'뜻 맞히기 ›');root.classList.remove('kOn');return ok}

 // ── ①-2 말해 보기(3장만) ──
 /* 마이크: 처음 「말해 보기」 때 한 번 열고(권한 물음도 그때 한 번) 낱말 카드가 끝나면 닫음 · 거절 · 없음은 이 판 동안 다시 묻지 않음 */
 async function micGet(){if(mic)return true;if(micNo)return false;
  try{let st=null;
   if(asrWant){const md=navigator.mediaDevices,g0=md.getUserMedia,own=Object.prototype.hasOwnProperty.call(md,'getUserMedia');   /* 12-20: asr.js 가 여는 그 줄기를 받아 씀(g_role 과 같음) */
    md.getUserMedia=function(){return g0.apply(md,arguments).then(x=>{st=x;return x})};
    let ok=false;try{ok=await AS.micOpen()}finally{if(own)md.getUserMedia=g0;else delete md.getUserMedia}
    if(!ok||!st){AS.setPref('off');asrWant=false;st=null}else if(!AS.ready)AS.load(offTick)}
   if(!st)st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true}});
   if(stage.aborted){if(!asrWant)st.getTracks().forEach(t=>t.stop());return false}
   const src=ac.createMediaStreamSource(st),an=ac.createAnalyser();an.fftSize=1024;src.connect(an);   /* 소리 크기(웨이브 · 멈춤 판단) */
   mic={st,tape:await Tape(st),src,an,fb:new Float32Array(an.fftSize),own:!asrWant};curR.mic=true;return true}
  catch(e){micNo=true;curR.mic=false;return false}}
 const micEnd=()=>{if(!mic)return;mic.tape.close();try{mic.src.disconnect()}catch(e){}if(mic.own)mic.st.getTracks().forEach(t=>t.stop());mic=null;if(AS&&asrWant)AS.micClose()};
 const asrOn=()=>asrWant&&!!mic&&!!AS&&AS.ready;
 /* 12-21 시안 B 판정 화면(asr_ui/SPEC.md §7 · g_role 과 같은 부품): 판정 한마디(+도장) → 구문 칸 → 뜻 → (꺼져 있으면) 켜기 칸. 할 일 한 줄(.wdPt)은 그대로 위에.
    말 판 위에 판(.wdPn)을 얹고 나머지(낱말이 보라로 켜지는 문장)는 숨김 · cv = {ck,k,fails,sound,tip,stamp} | {off:true} | {rec:지난 marks} 녹음 중 | {quiet:true} | null(판 걷기) */
 let PN=null,onBusy=false,fTok=0;   /* fTok: 판을 새로 그리면(녹음 · 판정) 원어민 따라 보라를 멈춤 */   /* PN = {gi, ko, cv, v} 이 문장의 구문 자료(sayStep 이 정함) */
 function pnTop(cv){const v=pnTop0(cv);return cv.cut&&v.cls!=='ok'?Object.assign({},v,{s:'끝이 잘렸을 수 있어요 · 괜찮으면 다음'}):v}   /* 12-21 검수 🟡5: 잘림 안내 = 판정 한마디 작은 줄 */
 function pnTop0(cv){if(cv.rec)return {cls:'rec',t:'말해요',s:'녹음 중'};   /* 검수 🟡9 */if(cv.quiet)return AS.guVerdict(null,{quiet:true});
  if(cv.ck)return AS.guVerdict(cv.ck,cv,PN.gi);return AS.guOffHtml(asrWant)?{cls:'',t:'원어민처럼 말해 봐요',s:'말한 뒤 내 소리와 원어민을 들어 맞대 봐요'}:{cls:'ok',t:'이제 다시 말해 보세요',s:''}}
 function paint(cv){fTok++;const old=say.querySelector('.wdPn');if(old)old.remove();say.classList.toggle('pnl',!!(cv&&PN));if(!cv||!PN){fit();return null}
  const v=pnTop(cv),off=cv.off?AS.guOffHtml(asrWant):null;PN.cv=cv;PN.v=v;
  say.insertAdjacentHTML('beforeend','<div class="wdPn">'+AS.guTop(v,{stamp:!!cv.stamp})+AS.guHtml(PN.gi,cv.ck&&!v.plain?cv.ck.marks:null,{prev:cv.rec||null})+'<div class="wdPk">'+esc(PN.ko)+'</div>'+(off||'')+'</div>');
  fitPn();return v}
 /* 판정 화면이 넘치면(375×667 · 켜기 칸 · 4구문): 켜기 칸 작게 → 글 한 단씩 */
 const fitPn=()=>{let f=0;say.dataset.pf=0;while(f<4&&say.scrollHeight>say.clientHeight+1)say.dataset.pf=++f};
 function offTick(){if(!PN||!PN.cv||!PN.cv.off)return;const e=say.querySelector('.guOn');if(!e)return;
  const h=AS.guOffHtml(asrWant);if(!h){paint(PN.cv);return}const d=document.createElement('div');d.innerHTML=h;e.replaceWith(d.firstChild);fitPn()}
 async function asrTurnOn(){if(!AS||onBusy||!mic)return;onBusy=true;AS.setPref('on');let ok=true;
  if(!asrWant){ok=await AS.micOpen();if(ok)asrWant=true}
  if(!ok){AS.setPref('off');onBusy=false;const e=say.querySelector('.guOn p');if(e)e.textContent='마이크를 쓸 수 없어요';return}
  offTick();AS.load(offTick).then(()=>{onBusy=false;offTick()})}
 /* 원어민 소리 따라 구문이 차례로 보라(문장 소리 안 구문 시각 · 없으면 소리 길이를 가나 수로 나눈 어림) */
 function follow(t0,it){if(!PN)return;const gi=PN.gi,tot=gi.gus.reduce((a,g)=>a+Math.max(1,[...g.r].length),0);let acc=0;
  const sp=gi.gus.map(g=>{if(g.sn&&it.ci<0)return [g.sn[0]/1000,g.sn[1]/1000];const a=it.sp.a+(it.sp.b-it.sp.a)*acc/tot;acc+=Math.max(1,[...g.r].length);return [a,it.sp.a+(it.sp.b-it.sp.a)*acc/tot]});
  const my=++fTok,end=t0+it.sp.b+.1;
  (function fr(){const t=now()-out-t0,on=fTok===my&&!!PN&&now()-out<end;say.querySelectorAll('.wdPn .guB').forEach((b,i)=>b.classList.toggle('snd',on&&t>=sp[i][0]&&t<sp[i][1]));if(on)requestAnimationFrame(fr)})()}
 /* 빈칸 소리: 그 구문이 든 덩어리 소리 파일에서 [시작, 끝] 구간만(자르기만 · 빠르기 그대로) · 시각이 없으면 덩어리 전체 · 덩어리 파일이 없으면 문장 */
 const cutBuf=(b,a0,z0)=>{const sr=b.sampleRate,a=Math.max(0,Math.round(a0*sr)),z=Math.min(b.length,Math.round(z0*sr));if(z-a<sr*.05)return b;const o2=ac.createBuffer(b.numberOfChannels,z-a,sr);for(let c=0;c<b.numberOfChannels;c++)o2.getChannelData(c).set(b.getChannelData(c).subarray(a,z));return o2};
 /* q(소리 내어 보기 · 12-19 R1): {R:셈 칸, next:큰 단추 글, skip:마이크 없을 때 큰 단추 글, max:녹음 최대 초, nat:원어민 소리 → 밝힐 초} · 없으면 낱말 카드 */
 let curR=null,recInt=null;   /* recInt: 녹음 중 스피커 누름을 녹음기에 넘김 */
 async function recStep(i,q){q=q||{};
  const R=curR=q.R||res.words.rec,last=i===W.length-1,NEXT=q.next||(last?'뜻 맞히기 ›':'다음 낱말 ›'),MAX=q.max||3,natP=q.nat||(()=>{replay(i);return sp[i].b+.1});dbg.ph='rec';root.dataset.ph='rec';
  const SIL=i<0?1.5:1;   /* 조용하면 멈춤: 낱말 1초 · 문장 1.5초(검수 v2 #4 · 말을 중간에 쉬어도 안 잘리게) */
  if(mic)R.mic=true;
  band('speak',RECA?'말해요':'말해 보기','');   /* G5: 띠 글 = 할 일 */
  const TOOL=!!q.ckI,micH='<button type="button" class="wdMicB'+(RECA?' wait':' pre')+'" aria-label="말해 보기"><i class="wdCueR"></i>'+MIC+'</button>';   /* 12-21 시안 B(S9 말 알아듣기): 도구 줄 = 원어민 ▶ · 마이크 · 내 소리 ▶ */
  hand.innerHTML='<div class="wdRec cmpOff'+(TOOL?' tool':'')+'">'+(TOOL?'<div class="wdTool"><button type="button" class="guSide nat" aria-label="원어민 소리"><i>'+PLAY+'</i><span>원어민</span></button>'+micH+'<button type="button" class="guSide my" aria-label="내 소리" disabled><i>'+PLAY+'</i><span>내 소리</span></button></div>':micH)
   +'<div class="wdRl">'+(RECA?'':'말해 보기')+'</div><i class="wdLeft"></i>'
   +'<div class="wdSlot">'+(TOOL?'':'<div class="wdPair"><button type="button" class="wdNat">원어민 ▶</button><button type="button" class="wdMy" disabled>내 소리 ▶</button></div>')+'<canvas class="wdMwv" aria-hidden="true"></canvas></div>'
   +'<div class="wdNote"><span>'+(RECA?'':'한 번 누르고 말해요')+'</span><button type="button" class="wdSkip">건너뛰기</button></div></div>';
  const box=hand.firstChild,mb=box.querySelector('.wdMicB'),rl=box.querySelector('.wdRl'),left=box.querySelector('.wdLeft'),cv=box.querySelector('.wdMwv'),
   nat=box.querySelector(TOOL?'.guSide.nat':'.wdNat'),my=box.querySelector(TOOL?'.guSide.my':'.wdMy'),note=box.querySelector('.wdNote span'),skip=box.querySelector('.wdSkip');
  lock(NEXT);if(!RECA)requestAnimationFrame(()=>requestAnimationFrame(()=>mb.classList.remove('pre')));   /* 원어민 소리가 끝나면 마이크가 밝아짐 = 내 차례 */
  const ADV=q.adv||null;let advTap=false;   /* 12-22 사용자 결정: 첫 허락 낱말도 저절로 넘김(멈춰 보여 주는 화면 없음) */if(ADV){foot.hidden=true;skip.hidden=true;box.classList.add('adv')}
  if(q.hint){box.insertAdjacentHTML('afterbegin','<div class="wdNote wdHint">'+esc(q.hint)+'</div>');box.classList.add('hasHint')}   /* 검수 🟡4: 두 문장 말해 보기 첫 문장 · 처음 한 번 */   /* 12-21 저절로 넘김: 「다음」 · 건너뛰기 숨김(첫 낱말이 조용할 때만 건너뛰기) */
  /* st: wait(자동 · 시작 전) · ask(마이크 허락 안내) · cue(「말해요」 신호) · rec · play(녹음 직후 내 소리) · nat(녹음 중 스피커 → 원어민) · idle */
  let buf=null,rc=null,busy=false,tok=0,t0=performance.now(),tGo=0,over=false,done,st='idle',quietRun=0,cap=null,lastCk=null,shown=false;   /* cap = 이 녹음의 알아듣기(12-20) · lastCk = 지난 판정 · shown = 이 녹음의 판정이 떴나 */
  const openGo=()=>{lockTip(false);if(!go.classList.contains('lock'))return;go.classList.remove('lock');tGo=performance.now()};
  const ph=v=>{st=v;dbg.rec=v};ph(RECA?'wait':'idle');recBusy=()=>!!rc||st==='cue'||st==='rec';
  const look=c=>{mb.classList.remove('wait','pre','cue','on','done','play','off');if(c)mb.classList.add(c);mb.style.removeProperty('--lv')};   /* 마이크 모양 하나만 */
  /* 12-21 검수 🟡6: 판정마다 밝은 것 하나 — 두 곳 더 · 꺼짐 = 마이크(꽉 참) · 문장과 달라요 = 원어민 · 다 말했어요 · 세 번째 = 다음 */
  const hiOne=()=>{if(!TOOL||!PN||!PN.v||st==='rec'||st==='cue')return;const v=PN.v,c=PN.cv||{},mic1=c.off||c.quiet||(c.ck&&!c.ck.all&&!v.give&&!v.flash);if(st!=='play')look(mic1?null:'done');nat.classList.toggle('hi',!!v.flash)};
  const fresh=t=>performance.now()-t>400;                                            /* 0.4초 막이(단추가 뜬 뒤 · 큰 단추가 켜진 뒤) */
  const fin=new Promise(r=>done=v=>{if(!over){over=true;r(v)}});
  const lit=(b,sec)=>{b.classList.add('snd');setTimeout(()=>b.classList.remove('snd'),sec*1000)};
  const playMy=()=>{if(!buf||stage.aborted)return;A.stop();const h=A.playBuf(buf,{when:now()+.05,wave:false,glow:false});R.my++;
   stage.glow('me');my.classList.add('snd');h.end.then(()=>{my.classList.remove('snd');if(!rc)stage.glow(null)});return h};
  const nomic=()=>{ph('idle');look('off');mb.disabled=true;mb.classList.remove('ask');box.classList.remove('cmpOff','ask');box.classList.add('nm');my.hidden=true;rl.textContent='소리 내어 따라 해요';note.textContent='이번 판은 녹음 없이 · 다음 판에 다시 물어요';skip.hidden=true;   /* 12-22 R5-3: 이번 판만(저장 안 함) */
   band('review','소리 내어 따라 해요','');go.innerHTML=NEXT;go.classList.remove('lock');foot.hidden=false;tGo=performance.now();lockTip(false);
   if(!box.querySelector('.wdNoMic')&&navigator.mediaDevices&&L.micDenied)box.insertAdjacentHTML('beforeend','<button type="button" class="wdNoMic"></button>');   /* 다음 판: 폰이 「허용 안함」을 기억 → 마이크 단추 대신 「마이크 켜는 법」 */
   const nb=box.querySelector('.wdNoMic');if(nb&&!L.micDenied)nb.remove();else if(nb){nb.innerHTML='<u>마이크 켜는 법</u>';nb.onclick=()=>{if(L.sheet)L.sheet({title:'마이크 켜는 법',rows:[{b:'안드로이드 크롬',s:'주소창 왼쪽 자물쇠 → 권한 → 마이크 허용'},{b:'아이폰 사파리',s:'주소창 「가가」 → 웹 사이트 설정 → 마이크 허용'},{b:'그다음',s:'이 화면을 새로 고치면 다시 물어요'}],go:{id:'ok',label:'알겠어요'}})}}};
  /* 마이크 첫 허락(12-22 R5 · png A3): 연두는 마이크 하나 · 자물쇠 한 줄 · 「이번엔 마이크 없이」 · 「다음 낱말」 잠금 + 「말하면 열려요」 · 폰 허락 창은 마이크를 누를 때만 */
  const LOCK='<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="7" width="10" height="7.5" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
  const askUI=()=>{ph('ask');look(null);mb.classList.add('ask');box.classList.add('ask');rl.textContent='눌러서 말해 보기';note.innerHTML=LOCK+'내 소리는 이 폰 밖으로 나가지 않아요';skip.hidden=true;band('speak','이제 따라 말해요','');
   if(!ADV){lock(NEXT);lockTip(true)}   /* 저절로 넘김이면 큰 단추는 숨긴 채(다른 낱말과 같음) */
   if(!box.querySelector('.wdNoMic')){box.insertAdjacentHTML('beforeend','<button type="button" class="wdNoMic"><u>이번엔 마이크 없이</u></button>');box.querySelector('.wdNoMic').onclick=()=>{if(busy||st!=='ask')return;micNo=true;L.micOff=true;R.mic=false;nomic()}}};
  /* 허락 직후: 원어민 소리 한 번 더(보라 · 마이크 회색 테) → 소리 끝 0.6초 뒤 저절로 녹음(png A3ok → A3rec) */
  const onceMore=()=>{mb.classList.remove('ask');box.classList.remove('ask');const nb=box.querySelector('.wdNoMic');if(nb)nb.remove();
   const my0=++tok;ph('nat');look('wait');rl.textContent='';note.textContent='듣고 나면 바로 녹음해요';band('listen','한 번 더 들어요','');dbg.once=(dbg.once||0)+1;
   const d=natP();dbg.onceAt=now();stage.wait(d).then(ok=>{if(ok&&!over&&tok===my0&&st==='nat'){note.textContent='';cue(.5)}})};   /* 12-21: 저절로 넘김 중 마이크 거절이면 숨겼던 큰 단추를 다시 */
  /* 소리 막대(연두 · 50ms 한 칸 · 오른쪽에서 들어와 왼쪽으로) · 소리 크기 = 마이크 RMS(AnalyserNode) */
  const VTH=.018,bars=[];let lastPush=0,peak=0;
  const level=()=>{const a=mic.fb;mic.an.getFloatTimeDomainData(a);let e=0;for(let k=0;k<a.length;k++)e+=a[k]*a[k];return Math.sqrt(e/a.length)};
  const cvPrep=()=>{const dpr=window.devicePixelRatio||1,w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return null;
   if(cv.width!==Math.round(w*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);g.fillStyle=getComputedStyle(cv).color;return {g,w,h,n:Math.floor(w/5)}};
  const draw=()=>{const c=cvPrep();if(!c)return;for(let k=0;k<c.n;k++){const v=bars[bars.length-c.n+k]||0,bh=Math.max(2,v*c.h);c.g.fillRect(k*5+1,(c.h-bh)/2,3,bh)}};
  /* 내 소리 물결(녹음 직후 재생 동안 · 같은 자리): 버퍼 봉투 · 지나간 곳은 진하게 */
  const myWave=h=>{const d=buf.getChannelData(0);let env=null;
   const fr=()=>{if(st!=='play')return;const c=cvPrep();if(!c){requestAnimationFrame(fr);return}
    if(!env||env.length!==c.n){env=[];const seg=Math.floor(d.length/c.n)||1;let mx=1e-4;for(let k=0;k<c.n;k++){let e=0;for(let j=k*seg;j<Math.min(d.length,(k+1)*seg);j++)e+=d[j]*d[j];env.push(Math.sqrt(e/seg));mx=Math.max(mx,env[k])}env=env.map(v=>v/mx)}
    const p=(now()-h.when)/buf.duration;
    for(let k=0;k<c.n;k++){const bh=Math.max(2,Math.sqrt(env[k])*c.h);c.g.globalAlpha=k/c.n<=p?1:.3;c.g.fillRect(k*5+1,(c.h-bh)/2,3,bh)}c.g.globalAlpha=1;requestAnimationFrame(fr)};fr()};
  const bar=sec=>{left.style.animationDuration=sec+'s';left.classList.remove('run');void left.offsetWidth;left.classList.add('run')};
  /* 시작: 마이크 준비 → 「말해요」 신호(속 빈 고리가 좁혀 듦 · 누르는 단추처럼 안 보이게) → 녹음 */
  async function begin(sec){
   if(busy||st==='rec'||st==='cue'||st==='play')return;
   const wasAsk=st==='ask';busy=true;const ok=await micGet();busy=false;if(stage.aborted||over)return;
   if(!ok){L.micDenied=wasAsk;nomic();return}
   if(wasAsk){onceMore();return}
   note.textContent=quietRun>=2?note.textContent:'';cue(sec)}
  async function cue(sec){const my0=++tok;A.stop();stage.glow(null);ph('cue');look('cue');mb.style.setProperty('--cd',sec+'s');if(TOOL){paint({rec:lastCk?lastCk.marks:[]});nat.classList.remove('hi')}if(buf)go.classList.add('lock');   /* 12-21: 녹음 = 판정 화면 「듣고 있어요」(지난번 빈칸은 옅은 점선) · 검수 🟢: 녹음 중엔 「다음」 잠금 */
   rl.textContent='말해요';band('speak','말해요','');stage.sfx('tick');vib(15);
   if(!await stage.wait(sec)||over||tok!==my0)return;start()}
  function start(){
   mic.tape.start();const my0=++tok;ph('rec');if(q.ckI){if(cap)cap.stop();cap=asrOn()?AS.listen({rec:true,clock:now,want:q.want}):null}
   else if(ADV&&CHK){if(cap)cap.stop();cap=asrOn()?AS.listen({rec:true,clock:now,want:{jp:W[i].jp,chunks:[W[i].jp]}}):null}   /* 12-21: 저절로 넘김 낱말도 알아듣기(S9) */
   rc={down:performance.now()};
   look('on');mb.setAttribute('aria-label','멈추기');rl.innerHTML='<i class="wdRecDot"></i>녹음 중';box.classList.add('recing');band('speak','말해요','');
   bar(MAX);
   bars.length=0;lastPush=0;peak=0;let heard=-1,first=-1,lastV=0;const tS=now();
   const loop=()=>{if(tok!==my0||!rc||!mic)return;const v=level(),t=now(),pt=performance.now();peak=Math.max(peak,v);
    if(!stage.paused&&pt-lastPush>=50){bars.push(peak<.006?0:Math.min(1,Math.sqrt(peak/.2)));if(bars.length>200)bars.splice(0,100);
     mb.style.setProperty('--lv',bars[bars.length-1].toFixed(2));peak=0;lastPush=pt;draw()}
    if(v>VTH){if(heard<0)heard=t;if(first<0){first=t;bar(MAX)}lastV=t}               /* 녹음 창 = 첫 소리부터 MAX초 */
    if(heard>=0&&t-lastV>=SIL){if(lastV-heard>=.25){stop(false);return}heard=-1}     /* 소리가 들어왔다가 조용하면 멈춤 · 0.25초 못 되는 툭 소리는 잊고 계속 */
    if(t-(first<0?tS:first)>=MAX){stop(first>=0&&t-lastV<.35);return}                /* 소리가 나는 도중(0.35초 안)에 MAX = 잘림 */
    requestAnimationFrame(loop)};
   draw();requestAnimationFrame(loop)}
  function stop(cut){if(!rc)return;rc=null;tok++;const b=mic?mic.tape.stop():null;
   if(q.ckI){const c=cap;cap=null;const moved=bars.some(v=>v>0);if(c&&b){const my0=tok;c.final(1200).then(tx=>{c.stop();if(over||stage.aborted||my0!==tok)return;const ck=AS.guCheck(tx,q.ckI),R2=q.ckR;R2.n.push(ck.n);if(ck.all&&R2.okAt==null)R2.okAt=R2.n.length;
      const fails=R2.n.filter(v=>v<R2.of).length,v=paint({ck,k:R2.n.length,fails,sound:moved,tip:!ck.all&&AS.once('ckTip'),stamp:ck.all,cut:!!cut});lastCk=ck;shown=true;
      if(v&&!v.plain)AS.guReveal(say,{ac,out,all:ck.all,flash:v.flash?nat:null,vib});   /* §6 손맛: 구문이 왼쪽부터 · 다 맞음 = 화음 + 짧은 진동 + 도장 */
      go.classList.toggle('soft',!ck.all&&!(v&&v.give));openGo();hiOne();if(st==='play'||st==='idle')rl.textContent='다시 말하기'})}   /* 판정이 뜨면 마이크 = 다시 말하기(내 소리 중이어도) */   /* 🟡1 · 6: 판정이 뜨면 「다음」 바로 열림 · 세 번째 실패부터 밝게 */
    else{if(c)c.stop();if(b)paint({off:true,cut:!!cut})}}   /* 12-20: 알아들은 글 → 덩어리 칠하기(내 소리가 나오는 동안 뜸) · 못 쓰면 한 줄 */
   mb.setAttribute('aria-label','다시 말하기');left.classList.remove('run');box.classList.remove('recing');R.n++;dbg.recLen=b?+b.duration.toFixed(2):0;dbg.cut=!!cut;
   if(ADV){advEnd(b,cut);return}
   if(!b){R.quiet++;quietRun++;ph('idle');look(null);if(TOOL)paint({quiet:true});rl.textContent=TOOL?'다시 말하기':'안 들렸어요 · 다시 말하기';band('speak','마이크를 눌러 다시','');   /* 한 번도 안 들렸으면 재생 없이 · 마이크 = 꽉 찬 「눌러 주세요」 */
    if(quietRun>=2){note.textContent='소리가 작아요 · 마이크 가까이';skip.hidden=false;skip.classList.add('big')}else note.textContent='';if(buf)openGo();return}
   quietRun=0;skip.classList.remove('big');if(cut)R.cut++;
   const firstRec=!buf;buf=b;my.disabled=false;skip.hidden=true;shown=false;
   /* 녹음 직후 내 소리: 연두 막대 자리에 내 소리 물결 + 「내 소리 듣는 중」 · 위 보라 물결은 흐리게 · 「다시 말하기」 · 안내는 다 들은 뒤 */
   ph('play');look('play');box.classList.add('myPlay');root.classList.add('myOn');rl.innerHTML=TOOL?'':SPK+'내 소리 듣는 중';note.textContent='';band('review','내 소리 듣는 중','');   /* 12-21 도구 줄: 내 소리 ▶ 가 꽉 참(글 · 물결 없음) */
   const h=playMy();if(h&&!TOOL)myWave(h);
   if(firstRec)R.words++;
   const after=()=>{root.classList.remove('myOn');box.classList.remove('myPlay');if(over||st!=='play')return;ph('idle');look('done');rl.textContent='다시 말하기';
    note.textContent=TOOL?'':cut?'끝까지 못 들었어요 · 다시 말해 봐요':'번갈아 들어 봐요';if(TOOL)hiOne();band('review','내 소리','');
    box.classList.remove('cmpOff');openGo()};
   if(h)h.end.then(after);else after()}
  /* 12-21 저절로 넘김: 녹음 끝 → ✓ → 내 소리 바로 한 번(사용자 요청으로 되살림) → 넘김 · (예전: ✓ 0.5초(알아듣기가 켜졌으면 낱말 색 0.8초 · 판정 함수 AS.guCheck · 칸 하나) → 넘김
     조용함 = 「안 말함」으로 넘김 · 단 첫 낱말(아직 한 번도 안 들림)이면 지금 있는 「안 들렸어요」 화면에서 멈춤(마이크 누름 = 다시 · 건너뛰기) */
  function advEnd(b,cut){const c=cap;cap=null;
   if(!b){if(c)c.stop();R.quiet++;
    if(!ADV.re){ADV.re=true;const my0=++tok;ph('nat');look('wait');rl.textContent='';note.textContent='';band('listen','한 번 더 들어요','');   /* 검수 🟡1: 소리가 없으면 한 번만 원어민 → 「말해요」 다시 */
     const d=natP();stage.wait(d+.2).then(ok=>{if(ok&&!over&&tok===my0&&st==='nat')cue(.5)});return}
    if(ADV.first){quietRun++;advTap=true;ph('idle');look(null);rl.textContent='안 들렸어요 · 다시 말하기';note.textContent='소리가 작아요 · 마이크 가까이';skip.hidden=false;skip.classList.add('big');band('speak','마이크를 눌러 다시','');dbg.advHold=true;return}
    ADV.buf=null;R.skip++;ph('idle');look('wait');rl.innerHTML='<span class="wdLater">다음에 해요</span>';bandIc('pick','다음에 해요',IC_NEXT);
    const my0=tok;stage.wait(.6).then(ok=>{if(ok&&!over&&my0===tok)done(true)});return}
   advTap=false;quietRun=0;skip.hidden=true;skip.classList.remove('big');note.textContent='';if(cut)R.cut++;buf=b;ADV.buf=b;ADV.ok=null;
   ph('idle');look('done');rl.textContent='녹음했어요';band('speak','녹음했어요','');   /* 12-23 소리만 잡힌 것이라 ✓ 없음(알아들으면 낱말이 연두) */
   const my0=tok,t=now();
   (async()=>{
    const ckP=c?(async()=>{const tx=await c.final(1200);c.stop();if(over||stage.aborted||my0!==tok)return;
     const w=W[i],ck=AS.guCheck(tx,{gus:[AS.guPlain(w.jp,w.kana)]});
     ADV.ok=ck.all;dbg.advCk=ck.heard;const e=say.querySelector('.wdW');if(e)e.classList.add(ck.all?'cH':'cM')})():null;   /* 맞음 = 연두 · 아님 = 흐린 글(빨강 없음) */
    /* 12-21 사용자 요청: 녹음 직후 내 소리 바로 한 번(✓ 0.4초 뒤) → 다 들으면 넘김 */
    if(!await at(t+.4)||over||my0!==tok)return;
    ph('play');look('play');box.classList.add('myPlay');root.classList.add('myOn');rl.innerHTML=TOOL?'':SPK+'내 소리';band('review','내 소리 듣는 중','');dbg.advMy=(dbg.advMy||0)+1;
    const h=playMy();if(h&&!TOOL)myWave(h);if(h)await h.end;
    root.classList.remove('myOn');box.classList.remove('myPlay');if(over||my0!==tok)return;
    if(ckP)await ckP;if(over||my0!==tok)return;ph('idle');
    if(!await at(now()+.4)||over||my0!==tok)return;done(true)})()}
  if(ADV)ADV.cancel=()=>{if(st==='play'){A.stop();root.classList.remove('myOn');box.classList.remove('myPlay')}if(rc){rc=null;if(mic)mic.tape.stop()}if(cap){cap.stop();cap=null}tok++;left.classList.remove('run');box.classList.remove('recing');done(false)};   /* 멈춤 = 이 녹음 버림 */
  /* 녹음 중 · 신호 중 스피커 · 낱말 글자 누름(검수 v2 #6): 녹음을 버리고 → 원어민 소리 → 다시 「말해요」 */
  recInt=()=>{if(st!=='rec'&&st!=='cue')return false;if(rc){rc=null;mic.tape.stop();if(cap){cap.stop();cap=null}}const my0=++tok;
   left.classList.remove('run');box.classList.remove('recing');look('wait');ph('nat');rl.textContent='';band('listen','듣기','');
   const d=natP();stage.wait(d+.2).then(ok=>{if(ok&&!over&&tok===my0&&st==='nat')cue(.5)});return true};
  mb.onpointerdown=e=>{e.preventDefault();if(busy||!fresh(t0))return;if(ADV&&st==='idle'&&!advTap)return;   /* 🟢9: ✓ · 다음에 해요 동안 누름 = 재녹음 안 함 */
   if(st==='rec'){if(performance.now()-rc.down>1500)stop(false);return}           /* 녹음 시작 뒤 1.5초는 누름을 안 받음(검수 v2 #2) */
   if(st==='play'&&shown){A.stop();root.classList.remove('myOn');box.classList.remove('myPlay');ph('idle');begin(.4);return}   /* 12-20 검수 🟡1: 판정이 떴으면 내 소리를 끊고 바로 다시 녹음 */
   if(st==='cue'||st==='play'||st==='nat')return;begin(.4)};                         /* 「다시 말하기」 · 눌러서 모드도 「말해요」 0.4초 뒤 녹음 */
  nat.onclick=()=>{if(rc||st==='cue'||!fresh(t0))return;R.nat++;band('listen','원어민','');lit(nat,natP())};
  my.onclick=()=>{if(rc||st==='cue'||!fresh(t0))return;band('review','내 소리','');playMy()};
  skip.onclick=()=>{if(rc||!fresh(t0))return;R.skip++;done(true)};
  go.onclick=()=>{if(go.classList.contains('lock')||rc||!fresh(tGo))return;if(!buf)R.skip++;done(true)};
  if(micNo)nomic();
  else (async()=>{                                                                   /* 자동: (처음이면 허락 안내) → 「말해요」 0.5초 → 녹음 · 눌러서: 처음이면 허락 안내만 */
   let ps=mic?'granted':'prompt';if(!mic)try{ps=(await navigator.permissions.query({name:'microphone'})).state}catch(e){}
   if(over||stage.aborted||st!==(RECA?'wait':'idle'))return;
   if(ps==='denied'){micNo=true;L.micDenied=true;R.mic=false;nomic();return}   /* 12-22 R5-3: 폰에서 「허용 안함」을 고른 뒤 → 마이크 켜는 법 */
   if(ps!=='granted'){askUI();return}   /* 권한 창이 갑자기 뜨지 않게(검수 v2 #8 · 12-22 R5) */
   if(RECA)begin(.5)})();
  stage.wait(1e5).then(()=>{if(stage.aborted)done(false)});
  if(AUTO)(async()=>{if(!await stage.wait(.3))return;if(st==='idle'||st==='ask')begin(.4);   /* 시험: (눌러서 · 허락 안내면 톡 →) 저절로 멈춤 → 내 소리 → 넘김 */
   while(!over&&(st!=='idle'||busy)){if(!await stage.wait(.1))return}
   if(!buf&&!micNo)return;if(!await stage.wait(1.6))return;done(true)})();
  const ok=await fin;recInt=null;if(cap){cap.stop();cap=null}lockTip(false);
  if(rc){rc=null;tok++;if(mic)mic.tape.stop()}tok++;ph('idle');root.classList.remove('myOn');
  go.onclick=null;go.classList.remove('soft');A.stop();stage.glow(null);
  return ok&&!stage.aborted}

 // ── ①-3 낱말 따라 말하기 저절로 넘김(12-21 · 자동 녹음일 때만) ──
 let advTok=0;
 let advUsed=false;
 async function autoWords(){
  const N=W.length,R=res.words.rec,all=W.map((w,j)=>j),got=W.map(()=>null),hit=W.map(()=>null),ever=W.map(()=>false);let anyHeard=false,held=false,wake=null,av=null;R.adv=true;advUsed=true;
  const top=document.createElement('div');top.className='wdAv';
  top.innerHTML='<span class="wdDots" aria-hidden="true">'+W.map(()=>'<i></i>').join('')+'</span><button type="button" class="wdHold">멈춤</button>';root.append(top);
  const dots=[...top.querySelectorAll('.wdDots i')],hb=top.querySelector('.wdHold');
  let todo=all,done0=new Set(),okR=new Set(),round=0;
  const setDots=c=>dots.forEach((d,j)=>{d.className=j===c?'now':okR.has(j)?'ok':done0.has(j)?'no':!todo.includes(j)&&got[j]?'ok':''});
  const resume=()=>{if(!held)return;held=false;hb.hidden=false;dbg.held=false;if(wake)wake()};
  /* 검수 🟡2: 멈춘 동안 뜻은 그대로 보임 · 「이어서」는 손 자리 큰 단추 하나(위 단추는 숨김) */
  const hold=()=>{if(held||stage.aborted)return;held=true;advTok++;A.stop();stage.glow(null);if(av&&av.cancel)av.cancel();dbg.held=true;
   hb.hidden=true;root.classList.remove('myOn');root.classList.add('kOn');bandIc('pick','멈췄어요',IC_PAUSE);
   hand.innerHTML='<button type="button" class="wdGoOn">이어서</button><div class="wdNote">이 낱말을 처음부터 다시 들어요</div>';hand.querySelector('.wdGoOn').onclick=resume};
  hb.onclick=hold;
  const waitOn=()=>!held?Promise.resolve(!stage.aborted):new Promise(r=>{wake=()=>{wake=null;dbg.held=false;r(!stage.aborted)};stage.wait(1e5).then(()=>{if(wake)wake()})});   /* 그만두기 전에 이미 「이어서」를 눌렀으면 바로 */
  for(;;){top.hidden=false;done0=new Set();okR=new Set();
   for(let n=0;n<todo.length;){const i=todo[n];
    setDots(i);const my=advTok;av={tok:my,first:n===0&&!anyHeard,max:round?3:4.5,hint:round===0&&n===0&&once1('wordsAuto')};   /* 검수 🟡1: 첫 판 녹음 창 4.5초 */
    await card(i,av);if(stage.aborted)return false;
    if(held||my!==advTok){if(!await waitOn())return false;continue}   /* 멈춤 → 이어서 = 그 낱말 처음부터 */
    done0.add(i);if(av.buf){got[i]=av.buf;hit[i]=av.ok;okR.add(i);anyHeard=true;if(!ever[i]){ever[i]=true;R.words++}}   /* 안 말함 = skip · quiet(advEnd) · 다시 할 때 못 하면 지난 소리는 남김 */
    n++;setDots(n<todo.length?todo[n]:-1);
    if(n<todo.length){if(!await stage.wait(.6))return false;if(held&&!await waitOn())return false}}   /* 낱말 사이 숨 0.6초 */
   const v=await summary();if(v!=='again'){top.remove();return v==='next'}
   const miss=all.filter(j=>!got[j]);todo=miss.length?miss:all;round++}   /* 검수 🟡5: 못 한 것이 있으면 그것만 */
  /* 모아 보기(검수 🟡5): 맨 위 「N개 다 말했어요 ✓」 · 한 줄 = 낱말 · 뜻 · ▶ 하나(원어민 → 내 소리 이어서) · 안 말한 줄 = 「내 소리 없음」 · 「(못 한 것만) 한 번 더」 · 「뜻 맞히기 ›」(누름) */
  async function summary(){
   dbg.ph='sum';root.dataset.ph='sum';cur=-1;top.hidden=true;root.classList.remove('kOn','myOn');A.stop();stage.glow(null);band(null);
   const k=got.filter(Boolean).length,ck=hit.filter(x=>x!==null).length,h=hit.filter(Boolean).length,sm=document.createElement('div');sm.className='wdSum';
   sm.innerHTML='<div class="wdSumH'+(h===N?' all':'')+'">'+(h===N?N+'개 다 말했어요 ✓':ck?'알아들은 낱말 '+h+'/'+N:k?k+'개 소리 냈어요':'녹음된 소리가 없어요')+'</div><div class="wdSumL">'
    +W.map((w,j)=>'<div class="wdSr"><div class="wdSw"><b class="jp" lang="ja">'+esc(w.jp)+'</b><small>'+esc(w.ko)+(hit[j]?' <em>✓ 맞음</em>':'')+(got[j]?'':' <span class="wdSno">· 내 소리 없음</span>')+'</small></div>'
    +'<button type="button" class="wdPl" data-p="'+j+'" aria-label="'+(got[j]?'원어민 · 내 소리 듣기':'원어민 듣기')+'"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 4l10 6-10 6z" fill="currentColor"/></svg></button></div>').join('')+'</div>'
    +'<button type="button" class="wdAgain">'+(k===N?'한 번 더':'못 한 것만 한 번 더')+'</button>';
   root.append(sm);root.classList.add('sumOn');
   let pTok=0;const clr=()=>sm.querySelectorAll('.wdPl').forEach(b=>b.classList.remove('sv','sm'));
   const playRow=(b,j)=>{const my=++pTok;A.stop();clr();b.classList.add('sv');const h=A.playBuf(wb[j],{when:now()+.03});res.reps++;R.nat++;vib(8);   /* 보라 = 원어민 → 연두 = 내 소리 */
    h.end.then(()=>{if(my!==pTok)return;b.classList.remove('sv');if(!got[j])return;
     stage.wait(.25).then(ok=>{if(!ok||my!==pTok)return;b.classList.add('sm');const h2=A.playBuf(got[j],{when:now()+.03,wave:false,glow:false});R.my++;h2.end.then(()=>{if(my===pTok)b.classList.remove('sm')})})})};
   sm.onclick=e=>{const p=e.target.closest('[data-p]');if(p&&!stage.aborted)playRow(p,+p.dataset.p)};
   go.innerHTML='뜻 맞히기 ›';go.classList.remove('lock');foot.hidden=false;const t0=performance.now();   /* 검수 🟡3: 다음 활동 이름 */
   const v=await new Promise(r=>{let tm=0;const end=x=>{clearTimeout(tm);go.onclick=null;r(stage.aborted?null:x)};
    go.onclick=()=>{if(performance.now()-t0>400)end('next')};sm.querySelector('.wdAgain').onclick=()=>{if(performance.now()-t0>400)end('again')};
    if(AUTO)tm=setTimeout(()=>end('next'),300);stage.wait(1e5).then(()=>{if(stage.aborted)end(null)})});
   pTok++;A.stop();sm.remove();root.classList.remove('sumOn');dbg.ph='card';return v}}

 // ── ② 뜻 맞히기 ──
 const pos=[],wpos={},sc=L.sceneOf&&L.sceneOf(key);
 const chK=(sc&&sc.ks||[]).filter(k=>k!==key),chW=shuffle(chK.filter(k=>L.rec.learned(k)).flatMap(k=>L.words(k,X).map(x=>x.ko))),   /* 이 장에서 이미 배운 문장의 낱말 뜻 */
  chN=shuffle(chK.filter(k=>!L.rec.learned(k)).flatMap(k=>L.words(k,X).map(x=>x.ko)));                                                       /* 같은 장 아직 안 배운 문장의 낱말 뜻(맨 뒤 채움) */
 /* 보기: 이 문장의 다른 낱말 → 이 장 낱말 → 오답2(L.wordNo) · 다시 묻기는 정답 자리를 반드시 옮김 */
 const optsOf=(w,again)=>{const no=L.wordNo(w,W.filter(x=>x!==w).map(x=>x.ko).concat(chW),chN),was=wpos[w.i];
  let a,p;for(let n=0;n<40;n++){a=shuffle([w.ko].concat(no));p=a.indexOf(w.ko);if(again&&p===was)continue;if(!(pos.length>=2&&pos[pos.length-1]===p&&pos[pos.length-2]===p))break}pos.push(p);wpos[w.i]=p;return {a,p}};
 let quizN=0;
 async function quiz(i,again,isLast){
  const w=W[i];cur=-1;quizOn=true;dbg.ph='listen';dbg.i=i;root.dataset.ph='quiz';
  say.innerHTML='<span class="wdTag">낱말 · 글 없이</span><div class="wdWv big"></div>';say.querySelector('.wdWv').append(wave);
  hand.innerHTML='';foot.hidden=true;band('listen','듣기 · 글 없이','');
  const t1=now()+.3;play(wb[i],t1);if(!await at(t1+sp[i].b+.15))return null;
  const {a,p}=optsOf(w,again);dbg.ok=p;dbg.opts=a;dbg.ph='pick';
  hand.innerHTML='<div class="wdOpts">'+a.map((t,j)=>'<button type="button" data-j="'+j+'" style="--d:'+j*60+'ms">'+esc(t)+'</button>').join('')+'</div>'
   +(!P1&&advUsed&&!again&&!quizN++&&once1('quizNext')?'<div class="wdNote wdHint">고른 뒤 「다음」을 눌러요</div>':'');   /* 검수 🟡3: 뜻 맞히기는 누름 그대로 · 첫 물음에서 처음 한 번 */
  band('pick','무슨 뜻?','');const t0=performance.now();
  /* 3장(검수 12-19 🟡): 고르는 동안 다시 듣기 — 본무대 고르기(g_answer .anRe)와 같은 자리 · 같은 모양(말 판 오른쪽 아래 보라 스피커 48) · 소리가 나는 동안은 안 받음 */
  if(RECON){say.insertAdjacentHTML('beforeend','<button type="button" class="wdQRe" aria-label="한 번 더 듣기">'+SPK+'</button>');let reEnd=0;
   say.querySelector('.wdQRe').addEventListener('pointerdown',e=>{e.preventDefault();if(stage.aborted||now()<reEnd)return;const t=now()+.03;play(wb[i],t);res.words.replay++;reEnd=t+sp[i].b;vib(8)})}
  const got=await new Promise(r=>{hand.onpointerdown=e=>{const b=e.target.closest('[data-j]');if(b){e.preventDefault();hand.onpointerdown=null;r(+b.dataset.j)}};stage.wait(1e5).then(()=>r(-1))});
  if(stage.aborted)return null;dbg.ph='back';
  const ok=got===p,B=[...hand.querySelectorAll('[data-j]')];res.words.quiz.push({w:w.jp,ok,again:!!again,ms:Math.round(performance.now()-t0)});
  say.innerHTML='<span class="wdTag">낱말 · 글 없이</span><div class="wdMain"><div class="wdTx"><b class="wdW jp" lang="ja">'+esc(w.jp)+'</b>'+hjHtml(w.jp)+rdHtml(w)+'<span class="wdK">'+esc(w.ko)+'</span></div></div><div class="wdWv"></div>';
  say.querySelector('.wdWv').append(wave);root.classList.add('kOn');
  let t;
  if(ok){B.forEach((b,j)=>b.classList.add(j===got?'ok':'off'));band('review','이 낱말이에요','맞아요');stage.sfx('perfect');vib(12);t=now()+.25}
  else{B.forEach((b,j)=>{if(j===got){b.classList.add('no');b.insertAdjacentHTML('beforeend','<small>내가 고른 것</small>')}else if(j!==p)b.classList.add('off')});   /* 누른 칸 = 회색 테 + 작은 표시 · 나머지 흐림 · 빨강 없음 */
   band('review','이 낱말이에요',again||res.words.quiz.filter(q=>!q.ok).length>2?'':'조금 뒤 한 번 더');if(!await stage.wait(.2))return null;B[p].classList.add('ok');t=now()+.15}
  play(wb[i],t);
  if(RECON){const nx=isLast&&isLast(ok)?SAYGO:'다음 ›';lock(nx);if(!await at(t+sp[i].b+.1))return null;dbg.ph='next';if(!await press(nx,400))return null}   /* 12-19 N1: 마지막 물음은 다음 단계 이름 */   /* 3장(12-19 사용자: 저절로 넘어가지 않게): 표시 + 소리 → 「다음 ›」이 밝아짐 → 내가 누름 */
  else if(!await at(t+sp[i].b+(ok?1:1.2)))return null;
  root.classList.remove('kOn');quizOn=false;return ok}

 // ── ③ 문장으로 돌아가기(12-19 N1: 따로 한 화면 · 한 번 누름이던 것을 「두 문장 말해 보기」 첫 문장(내 대답)에 합침) ──
 /* 내 대답 글: 낱말 자리에 밑줄 + 뜻 · 소리가 지나가는 낱말이 보라로 켜짐 · 줄은 덩어리 경계에서만 바뀜(검수 12-19 #7 · 「教えてく/ださい」 끊김) */
 const nMe=W.filter(w=>sideOf(w)==='me').length,NW=nMe===1?'하나가':(['','','둘','셋','넷'][nMe]||nMe)+'이';   /* 12-21: 내 대답에 실제로 든 낱말 수(상대 말에만 있는 낱말은 안 셈) */
 const backSent=()=>{const jp=s.me.jp,spots=[];W.forEach((w,j)=>{const f=findW(jp,w);if(f&&!spots.some(([k,,n])=>f.k<k+n&&k<f.k+f.n))spots.push([f.k,j,f.n])});spots.sort((x,y)=>x[0]-y[0]);   /* 낱말 차례가 아니라 글 속 자리 차례(読む · あまり) */
  const part=(a,z)=>{let h='',p=a;for(const [k,j,n] of spots){if(k<a||k>=z)continue;h+=esc(jp.slice(p,k))+'<span class="wdIn" data-w="'+j+'"><u>'+esc(jp.slice(k,k+n))+'</u><small>'+esc(W[j].ko)+'</small></span>';p=k+n}return h+esc(jp.slice(p,z))};
  const cks=P1?L._in3.chunkTexts(s.me):s.me.chunks.map(c=>c.jp);let h='';
  if(cks.join('')===jp){let a=0,ci=0;for(const c of cks){h+='<span class="wdCk" data-ci="'+(ci++)+'">'+part(a,a+c.length)+'</span>';a+=c.length}}else h=part(0,jp.length);   /* data-ci = 말 알아듣기 칠하기 자리(12-20) */
  /* 켜지는 때: 그 낱말의 가나 위치 비율로 목소리 구간을 나눔(±150ms 는 괜찮음 · 박이 아님) · 켜진 길이 = 그 낱말 소리의 목소리 길이 */
  const kana=s.me.chunks.map(c=>c.kana||'').join('')||s.me.kana||'',all=kana.length||jp.length;let kf=0;
  const lit=W.map((w,j)=>{let q=kana?kana.indexOf(w.kana,kf):-1;if(q>=0)kf=q+w.kana.length;else{const sp0=spots.find(x=>x[1]===j);q=sp0?sp0[0]*all/jp.length:0}return {j,t:q/all,len:sp[j].b-sp[j].a}}).sort((m,n)=>m.t-n.t);
  return {h,lit}};
 let litTok=0;
 const lightFrom=(t1,lit)=>{const a=t1+ss.a,b=t1+ss.b,my=++litTok;(async()=>{for(const x of lit){if(!await at(a+(b-a)*x.t)||my!==litTok)return;
  const e=say.querySelector('.wdIn[data-w="'+x.j+'"]');if(e){e.classList.add('v');setTimeout(()=>e.classList.remove('v'),x.len*1000)}}})()};

 // ── ④ 소리 내어 보기(검수 12-19 R1 · R2): 묻는 말 · 내 대답을 덩어리 소리로 듣고 → 말해 보기 → 원어민 / 내 소리 번갈아 → 「다음」 ──
 /* 낱말 카드가 있는 판 = 문장 둘(묻는 말 전체 · 내 대답 전체 · 1분 안팎에 맞춤) · 낱말 소리가 없는 판 = 덩어리 넷까지는 덩어리마다 · 더 많거나 덩어리 소리가 없으면 문장 둘
    화면 문법은 낱말 카드와 같음(말 판: 이름표 · 문장 속 자리 · 큰 글 · 읽기 · 뜻 · 스피커 / 손 자리: 큰 마이크 · 원어민 ▶ / 내 소리 ▶ · 건너뛰기) · 보라 이름표 = 상대 말 · 연두 = 내 대답 */
 const SAYGO=o.noSay?'다 했어요 ›':P1?'문장 말해 보기 ›':'두 문장 말해 보기 ›',AF=o.after||'practice',GO=({main:'듣고 뜻 맞히기',voice:'역할 대화'}[AF]||'리듬 따라 말하기')+' <small>'+((LIVE.stepSec&&LIVE.stepSec(AF,key))||'')+'</small>';   /* o.after = 골라서 하기로 온 새 말의 다음 판 */
 /* 12-21 구문 자료(표현 담당 phr_n4) · 없으면 덩어리를 칸으로 · 덩어리 하나만 말할 땐 그 덩어리의 구문만 */
 const giFor=it=>{let gi=AS.guInfo(key,it.side);if(!gi)gi={key,w:it.side,gus:s[it.side].chunks.map((c,i)=>AS.guPlain(c.jp,c.kana||'',i,c.sound||kanaKo(c.kana)||''))};
  return it.ci<0?gi:{key,w:it.side,gus:gi.gus.filter(g=>g.ci===it.ci).map((g,i)=>Object.assign({},g,{i}))}};
 function sayItems(){const {chunkTexts}=L._in3,its=[],nCk=s.pa.chunks.length+s.me.chunks.length;
  const byCk=(PS||!doW&&nCk<=4)&&ckb.pa.concat(ckb.me).every(Boolean);
  const whole=side=>({side,ci:-1,jp:s[side].jp,rd:s[side].sound||kanaKo(s[side].kana)||'',ko:L.ko(key,side),buf:side==='pa'?pb:sb});
  if(P1)its.push(Object.assign(whole('me'),{back:doW}));else if(doW&&!byCk)its.push(Object.assign(whole('me'),{back:true}),whole('pa'));   /* 12-19 N1: 낱말 판 = 내 대답(낱말이 켜지는 문장) → 묻는 말 */
  else for(const side of ['pa','me']){const p=s[side],tx=chunkTexts(p),kc=L.koChunks(key,side);
   if(byCk)p.chunks.forEach((c,i)=>its.push({side,ci:i,jp:tx[i],rd:c.sound||kanaKo(c.kana)||'',ko:kc[i]||c.ko,buf:ckb[side][i]}));
   else its.push(whole(side))}
  if(byCk&&!P1)its.push(Object.assign(whole('me'),doW?{back:true,all:true}:{all:true}));   /* 시편 낱말 판: 마지막 뒷 줄 전체에서 낱말이 켜짐 */   /* 12-19 N10: 덩어리로 말한 뒤 마지막에 내 대답 문장 전체 한 번 */
  for(const it of its)it.sp=span(it.buf);return its}
 async function sayStep(){
  const its=sayItems(),N=its.length,who=L.roleName?L.roleName(key):L._in3.whoOf(key),R=res.words.say={mic:micNo?false:mic?true:null,n:0,words:0,skip:0,my:0,nat:0,auto:RECA,quiet:0,cut:0,of:N,unit:its[0].ci<0?'sent':'chunk'};
  if(CHK){R.ck=[];root.classList.add('tool');WIN.classList.add('wdTl')}   /* 12-21 시안 B: 상태 띠 · 물결 없음 · 말 판이 띠 자리까지 */
  /* 12-20 검수 🟡4: 시범 안내 한 장(그날 한 번 · 꺼져 있고 모델이 없을 때만) — 켜기 = 받기 시작(진행은 녹음 뒤 한 줄에) · 나중에 = 녹음마다 작은 「켜기」 줄은 그대로 */
  if(doW){const tp=document.querySelector('#tProg b');if(tp)tp.textContent=P1?'문장 말해 보기':'두 문장 말해 보기'}   /* 검수 🟢11: 말 알아듣기 안내보다 먼저 머리 이름을 바꿈 */
  if(CHK&&AS.pilotNeed&&await AS.pilotNeed()){foot.hidden=true;const v=await AS.pilotCard(root);foot.hidden=false;if(stage.aborted)return false;
   if(v==='on'){if(mic)asrTurnOn();else{AS.setPref('on');asrWant=true;AS.load(offTick)}}}
  /* (머리 이름 바꾸기는 위로 옮김 · 12-19 N1: 머리 이름도 지금 할 일로(하루 막대 칸은 그대로) */
  for(let n=0;n<N;n++){const it=its[n],last=n===N-1,pa=it.side==='pa';cur=-1;dbg.ph='say';dbg.i=n;root.dataset.ph='say';root.classList.add('kOn');
   const row=it.ci<0?'':'<div class="wdRow">'+s[it.side].chunks.map((c,j)=>'<div class="wdCell ck'+(j===it.ci?' on':'')+'"><b class="jp" lang="ja">'+esc(c.jp)+'</b><small>'+esc((L.koChunks(key,it.side)[j])||c.ko)+'</small></div>').join('')+'</div>';
   const bk=it.back?backSent():null;
   const tagT=pa?(PT&&PT!=='묻는 말'?esc(PT):'묻는 말 · '+esc(who)):bk&&nMe?esc(MT)+' · 낱말 '+NW+' 이 문장에':it.all?esc(MT)+' · 문장 전체':esc(MT);
   const ws=bk?W.filter(w=>sideOf(w)==='me').map(w=>esc(w.jp)):[];   /* 12-21 시안 B §7: 할 일 한 줄 「『X』가 든 문장 · 1 / 2」(점 대신 숫자) */
   say.classList.remove('pnl');   /* 12-22 검수: 앞 칸 판정 화면 표시가 남아 새 칸 듣기 화면이 비던 것 */
   say.innerHTML=(CHK?'<div class="wdPt '+(pa?'pa':'me')+'"><b>'+(ws.length?'「'+ws.join('」「')+'」가 든 문장':tagT)+'</b> · '+(n+1)+' / '+N+'</div>':'<span class="wdTag '+(pa?'pa':'me')+'">'+tagT+'</span>')+row
    +'<div class="wdMain"><div class="wdTx">'+(bk?'<div class="wdSent jp" lang="ja">'+bk.h+'</div>':'<b class="wdW jp wdFit" lang="ja">'+(!CHK?(PS&&it.ci<0?L._in3.chunkTexts(s[it.side]).map(c=>'<span class="c">'+esc(c)+'</span>').join(''):esc(it.jp)):it.ci>=0?'<span data-ci="0">'+esc(it.jp)+'</span>':L._in3.chunkTexts(s[it.side]).map((c,j)=>'<span data-ci="'+j+'">'+esc(c)+'</span>').join(''))+'</b>')+(it.ci>=0?hjHtml(it.jp):'')+'<span class="wdR">'+(it.rd?'<i>'+esc(it.rd)+'</i>':'')+'</span><span class="wdK">'+esc(it.ko)+'</span></div>'
    +'<button type="button" class="wdSpk" aria-label="다시 듣기">'+SPK+'</button></div><div class="wdWv"></div>';
   say.querySelector('.wdWv').append(wave);fitBig();fitCells();fit();
   const spk=say.querySelector('.wdSpk'),nat=()=>{A.stop();const t=now()+.03;play(it.buf,t);if(bk)lightFrom(t,bk.lit);if(PN)follow(t,it);spk.classList.add('snd');setTimeout(()=>spk.classList.remove('snd'),(it.sp.b+.1)*1000);return it.sp.b+.1};
   spk.onclick=()=>{if(!say.contains(spk))return;res.words.replay++;if(recInt&&recInt())return;nat()};
   const sHint=!P1&&n===0&&advUsed&&once1('sayMy')?'문장은 내 소리를 들어 보고 넘겨요':null;   /* 검수 🟡4: 낱말은 저절로였지만 문장은 누름 · 처음 한 번 */
   hand.innerHTML=(sHint?'<div class="wdNote wdHint">'+sHint+'</div>':'')+'<div class="wdNote">'+(bk?'소리가 지나가는 낱말이 보라로 켜져요':'듣고 따라 말해 봐요')+'</div>';
   lock(last?GO:'다음 ›');band('listen',bk?'듣기 · 문장 속 낱말':it.ci<0?'듣기 · 문장':'듣기 · 덩어리',(n+1)+'/'+N);
   const t1=now()+.3;play(it.buf,t1);if(bk)lightFrom(t1,bk.lit);
   if(!await at(t1+it.sp.a))return false;spk.classList.add('snd');
   if(!await at(t1+it.sp.b))return false;spk.classList.remove('snd');
   if(!await at(t1+it.sp.b+.15))return false;hand.innerHTML=(sHint?'<div class="wdNote wdHint">'+sHint+'</div>':'')+'<div class="wdNote">한 번 더 들어요</div>';   /* 검수 v2 #7: 낱말 카드처럼 두 번 듣고 「말해요」 */
   const t2=t1+it.sp.b+.9;play(it.buf,t2);if(bk)lightFrom(t2,bk.lit);
   if(!await at(t2+it.sp.a))return false;spk.classList.add('snd');
   if(!await at(t2+it.sp.b))return false;spk.classList.remove('snd');
   if(!await at(t2+it.sp.b+.1))return false;
   const ln=it.sp.b-it.sp.a,max=Math.max(3,Math.min(6,Math.ceil(ln*2+1)));   /* 녹음 길이: 원어민 목소리 길이 × 2 + 1초(3 ~ 6초) */
   /* 12-20 말 알아듣기: 이 문장(또는 덩어리)의 판정 자료 · 못 맞힌 덩어리 소리 */
   let ckI=null,want=null,ckR=null;
   PN=null;
   if(CHK){ckI=giFor(it);want={jp:it.jp,chunks:it.ci>=0?[it.jp]:L._in3.chunkTexts(s[it.side])};ckR={side:it.side,ci:it.ci,of:ckI.gus.length,n:[],okAt:null};R.ck.push(ckR);PN={gi:ckI,ko:it.ko,cv:null,v:null}}
   ckTap=!CHK?null:el=>{if(recBusy()||!PN)return false;const g=PN.gi.gus[+el.dataset.i];if(!g)return false;const cb=ckb[it.side][g.ci];A.stop();
    el.classList.remove('prs');void el.offsetWidth;el.classList.add('prs');vib(10);
    const b=cb&&g.ck?cutBuf(cb,g.ck[0]/1000,g.ck[1]/1000):g.sn&&it.ci<0?cutBuf(it.buf,g.sn[0]/1000,g.sn[1]/1000):cb||it.buf;
    const h=A.playBuf(b,{when:now()+.03,glow:false});res.reps++;el.classList.add('snd');h.end.then(()=>el.classList.remove('snd'));return true};
   if(!await recStep(-1,{R,hint:sHint,next:last?GO:'다음 ›',skip:last?'건너뛰기 · '+GO:'건너뛰기 ›',max,nat,ckI,want,ckR}))return false;
   root.classList.remove('kOn')}
  ckTap=null;PN=null;if(CHK){root.classList.remove('tool');WIN.classList.remove('wdTl');const c=R.ck.filter(x=>x.n.length),ok=c.filter(x=>x.okAt);R.chk=c.length?{m:c.length,n:ok.length,t:ok.reduce((a,x)=>a+x.okAt,0),r:ok.filter(x=>x.okAt>1).length,a:c.reduce((a,x)=>a+x.n.length,0)}:null}   /* 12-20: 다 알아들은 문장 n/m · 평균 t/n 번 만에 */
  return true}
 /* 큰 글: 한 줄에 들어갈 때까지 1px씩(→ 24) · 그래도 넘치면 줄바꿈 */
 const fitBig=()=>{const e=say.querySelector('.wdFit');if(!e)return;let z=parseFloat(getComputedStyle(e).fontSize)||48;e.style.whiteSpace='nowrap';
  while(e.scrollWidth>e.clientWidth+1&&z>24)e.style.fontSize=(--z)+'px';if(e.scrollWidth>e.clientWidth+1)e.style.whiteSpace='normal'};

 try{if(doW){
  if(RECON&&RECA&&!micNo){if(!await autoWords())return}   /* 12-21: 자동 녹음이면 낱말 따라 말하기는 저절로 넘김 · 눌러서 녹음 · 마이크 없음은 그대로 */
  else for(let i=0;i<W.length;i++)if(!await card(i))return;   /* 마이크는 판 끝에 한 번 닫음(12-19 자동 녹음: 낱말마다 · 두 문장 말해 보기에서 권한을 다시 묻지 않게) */
  let order=W.map((w,i)=>i);for(let n=0;n<10;n++){order=shuffle(order);if(order[0]!==W.length-1)break}
  const miss=[];for(let n=0;n<order.length;n++){const ok=await quiz(order[n],false,k=>n===order.length-1&&k&&!miss.length);if(ok===null)return;if(!ok)miss.push(order[n])}
  const ag=miss.slice(0,2);for(let n=0;n<ag.length;n++){if(await quiz(ag[n],true,()=>n===ag.length-1)===null)return}}
 if(!o.noSay&&!await sayStep())return;   /* 12-23 광고 권 단원: o.words(낱말 목록) · o.noSay(낱말 카드 · 뜻 맞히기만 · 문장 말해 보기는 다른 단계에서) */
 dbg.ph='done';return res}finally{micEnd();WIN.classList.remove('wdTl')}}});
})();
