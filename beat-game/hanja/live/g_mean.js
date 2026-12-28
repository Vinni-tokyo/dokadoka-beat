/* 한자 라이브 · ③ 뜻(spell.html m=mean · 같은 소리 가려내기) — 12-22 천자문 세션 · 12-22 검수 1차 🔴2 고침
   「비 우」를 듣고, 박마다 빛나는 낱말(우주 · 우산 · 우정) 중 「우 = 비」인 낱말에서 톡 · 틀 = g_tap.js
   정답: 첫 바퀴 = 만나기 카드 낱말(ko_words[0] · g_meet 과 같음 · 뜻 판 자료 ans 에 없어도) · 다시 묻기 = 다른 ans 낱말도 씀
         고유명사(PROP · ans 에 name/prop 칸이 생기면 그것도) · 훈과 같은 말(윤 = 윤달)은 정답으로 안 씀
         → 만나기 낱말을 못 쓰면 다른 ans 중 hanja/mean_ok.json(국립국어원 어휘 등급에 있고 동음이의 아님 · make_mean_ok.py)에 든 것만 · 없으면 뺌
   오답: 같은 소리(두음 ㄴ/ㄹ/ㅇ 같게 봄) 다른 글자 낱말 — 그 글자 자료 dis 먼저, 2개가 안 되면 다른 글자 dis 의 같은 소리 낱말로 채움
         같은 훈 · 그 글자가 든 낱말 · 정답 낱말과 같은 글은 뺌
         12-28 그래도 2개가 안 되면(日 · 月 · 生 처럼 같은 소리 글자가 적은 308자) 다른 소리 낱말로 채움 — 전에는 글자를 통째로 뺐음
         한국 낱말이 없는 글자만 뜻 판에서 뺌 (빠진 글자는 판을 끝내면 뜻 도장을 조용히 찍음 — 묻지 못하는 도장 때문에 은이 막히지 않게 · 결과 「새 도장」 수에는 안 셈)
   간지 예시: HJ.games.mean.ex(R) → {c, ws:[{w,ok}], n:문제 수} = 실제 첫 문제(글자 · 낱말 셋 · 순서) — shell 이 간지 앞에 부르고 c 를 ctx.lead 로 넘김 → 틀이 맨 앞에 냄 · 판은 같은 계획을 씀
   후보 밑에 한자는 안 씀(spell 과 같음 · 한자를 보면 뜻 없이 맞힘) */
(function(){
'use strict';
const HJ=window.HJ,esc=HJ.esc;
/* 고유명사(사람 · 땅 · 나라 이름) — 자료에서 찾은 것(한자 꼴로 견줌) */
const PROP=new Set(('洪吉童 李舜臣 柳寬順 秦始皇 楊貴妃 孔子 孟子 李氏 伊太利 大韓民國 韓國 韓國人 漢江 開城 京畿 桂洞 崑崙山 光州 洛陽 北京 北邙山 '+
 '汝矣島 全州 濟州 泰山 盈德 方魚津 瞻星臺 弁韓 後燕 新羅 高麗 朝鮮 日本').split(' '));
/* 두음: 낱말 첫머리 꼴로 맞춰 견줌(로=노 · 려=여 · 녀=여) */
const lead=s=>{const x=String(s||'').charCodeAt(0)-0xAC00;if(!(x>=0&&x<11172))return String(s||'');
 const ch=x/588|0,v=(x%588)/28|0,j=x%28,yi=[2,6,7,12,17,20].includes(v);   /* ㅑ ㅕ ㅖ ㅛ ㅠ ㅣ */
 const n=ch===5?(yi?11:2):ch===2&&yi?11:ch;return String.fromCharCode(0xAC00+n*588+v*28+j)};
const same=(a,b)=>lead(a)===lead(b);
const eumOf=w=>String(w.hun||'').trim().split(/\s+/).pop();
const hunOf=w=>String(w.hun||'').trim().split(/\s+/).slice(0,-1).join(' ');
const bat=s=>{const x=String(s||'').charCodeAt(String(s||'').length-1)-0xAC00;return x>=0&&x<11172&&x%28>0};
const jo=(s,a,b)=>bat(s)?a:b;   /* 받침 있으면 a(은 · 을) */
const has=(c,w)=>{const h=String(w.han||'');return h.includes(c.k)||!!(c.alt&&h.includes(c.alt))};
const selfHun=(c,w)=>{const h=String(c.hun||'').replace(/\s/g,''),t=String(w.w||'');return t.length>=2&&h.includes(t)};   /* 윤 = 윤달 */
const goodAns=(c,w)=>w&&w.w&&!PROP.has(w.han)&&!w.name&&!w.prop&&!selfHun(c,w);

/* 글자 하나의 보기 자료 → {first:만나기 낱말(또는 대신), alt:[다시 묻기 낱말], dis:[같은 소리 오답]} · 못 내면 null */
function src(c,X){
 const m=X.m[c.id]||{},kw=(c.ko_words||[])[0];
 const ans=[];for(const w of [...(c.ko_words||[]),...(m.ans||[])]){if(!w||!w.w||ans.some(x=>x.w===w.w))continue;if(w===kw||has(c,w))ans.push(w)}
 const ok=ans.filter(w=>goodAns(c,w));if(!ok.length)return null;
 const first=goodAns(c,kw)?kw:ok.find(w=>X.ok.has(w.han));if(!first)return null;
 const words=new Set(ans.map(w=>w.w)),seen=new Set(),dis=[];
 const take=w=>{if(!w||!w.w||seen.has(w.w)||words.has(w.w)||w.k===c.k||has(c,w))return;
  if(!same(eumOf(w),c.eum)||hunOf(w)===c.hun)return;seen.add(w.w);dis.push(w)};
 (m.dis||[]).forEach(take);if(dis.length<2)(X.pool[lead(c.eum)]||[]).forEach(take);
 if(dis.length<2){const far=w=>{if(dis.length>3||!w||!w.w||seen.has(w.w)||words.has(w.w)||w.k===c.k||has(c,w)||hunOf(w)===c.hun)return;seen.add(w.w);dis.push(w)};
  (m.dis||[]).forEach(far);if(dis.length<2)HJ.shuf(X.easy).forEach(far)}
 return dis.length>=2?{first,alt:ok.filter(w=>w!==first),dis}:null}
const cand=(c,a,ds)=>HJ.shuf([{t:a.w,ok:1,han:a.han,k:c.k},...ds.map(w=>({t:w.w,han:w.han,k:w.k,hun:w.hun}))]);

/* 판 계획: 앞 판 글자(extra) · 이 쌍 글자 · 빠질 글자 · 첫 문제(앞 판 글자가 있으면 그것 · 없으면 아무 글자 하나) 보기 — 간지와 판이 같은 것을 씀 */
const PLAN=new WeakMap();
function plan(chars,extra,X){
 const S=new Map(),put=c=>{if(!S.has(c.id))S.set(c.id,src(c,X))};chars.forEach(put);extra.forEach(put);
 const ex=extra.filter(c=>S.get(c.id)),items=chars.filter(c=>S.get(c.id)),skip=chars.filter(c=>!S.get(c.id));
 const p={S,ex,items,skip,key:extra.map(c=>c.id).join(),cd:{}},c0=ex[0]||items[Math.random()*items.length|0];
 p.c0=c0;if(c0){const s=S.get(c0.id);p.cd[c0.id]=cand(c0,s.first,HJ.shuf(s.dis).slice(0,2))}
 PLAN.set(chars,p);return p}
/* 자료: 뜻 판 보기(core HJ.mean) + 같은 소리 낱말 모음(모든 dis · 두음 맞춘 소리별) + 바꿀 낱말 허용 목록 */
let XP=null;const data=()=>XP||(XP=Promise.all([HJ.mean(),HJ.getJ('hanja/mean_ok.json')]).then(([M,O])=>{
 const pool={},seen=new Set();for(const id in M.m)for(const w of (M.m[id].dis||[])){if(!w||!w.w||seen.has(w.w))continue;seen.add(w.w);(pool[lead(eumOf(w))]||(pool[lead(eumOf(w))]=[])).push(w)}
 const ok=new Set((O&&O.han)||[]);return {m:M.m,pool,ok,easy:[].concat(...Object.values(pool)).filter(w=>ok.has(w.han))}}));
const owedOf=R=>R.o&&R.o.review?[]:(R.owe||[]).filter(c=>!(HJ.L.S.c[c.id]||{}).mean);   /* shell extraOf(R,'mean') 와 같은 셈 */

HJ.games.mean=async function(ctx){
 const X=await data();if(!ctx.alive())return;
 let p=PLAN.get(ctx.chars);if(!p||p.key!==ctx.extra.map(c=>c.id).join())p=plan(ctx.chars,ctx.extra,X);
 PLAN.delete(ctx.chars);   /* 한 번 쓰면 버림(같은 쌍을 다시 하면 새로 섞음) */
 const n0={};
 const cfg={name:'mean',items:p.items,extra:p.ex,sealKey:'mean',stampTxt:'뜻<br>도장',showTwo:'all',prompt:true,
  nm:(i,n)=>`뜻 · ${i}/${n}`,
  cands(c){const s=p.S.get(c.id),k=n0[c.id]=(n0[c.id]|0)+1;
   if(k===1&&p.cd[c.id])return p.cd[c.id];
   const a=k===1||!s.alt.length?s.first:s.alt[Math.random()*s.alt.length|0];return cand(c,a,HJ.shuf(s.dis).slice(0,2))},
  band:c=>`「${esc(c.eum)} = ${esc(c.hun)}」에 톡`,
  msgOk:(c,r)=>`<span class="hj">${esc(r.han)}</span> ${esc(r.t)} — ${esc(c.k)} = ${esc(c.hun)}`,
  msgNg:(c,r,b)=>{if(!b)return `정답 <span class="hj">${esc(r.han)}</span> ${esc(r.t)}`;
   const e=eumOf(b),sy=[...String(b.t)].find(x=>same(x,e))||e;   /* 낱말 속 그 소리(노동의 「노」) */
   return `${esc(b.t)}의 「${esc(sy)}」${jo(sy,'은','는')} <span class="hj">${esc(b.k)}</span> ${esc(b.hun||'')}`}};
 const r=await HJ.tap(ctx,cfg);if(!r)return;   /* 첫 문제 = ctx.lead(= ex().c) — 틀이 맨 앞에 냄 */
 for(const c of p.skip)HJ.L.seal(c.id,'mean');
 const kept=ctx.chars.filter(c=>p.S.get(c.id)),got=kept.filter(c=>(HJ.L.S.c[c.id]||{}).mean).length;
 return {n:r.n,ok:r.ok,chip:kept.length?`뜻 도장 ${got}/${kept.length}`:'뜻 ✓'}};
/* 간지 예시(shell 이 판 앞에 부름) = 실제 첫 문제 */
HJ.games.mean.ex=R=>data().then(X=>{const p=plan(R.chars,owedOf(R),X),c=p.c0,n=p.ex.length+p.items.length;
 if(!c)return {c:null,ws:[],n:0};return {c,ws:p.cd[c.id].map(x=>({w:x.t,ok:x.ok?1:0})),n}});
HJ.games.mean.src=c=>data().then(X=>src(c,X));   /* 시험 · 셈 */
})();
