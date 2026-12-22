/* 한자 라이브 · ④ 읽기(spell.html m=hun + m=on 을 한 판에) — 12-22 천자문 세션
   같은 1버튼 틀(g_tap.js): 훈음 8 → 1.2초 띠 「이제 일본 소리」 → 음독 8 · 도장 hun · on(둘 다 = 읽기 도장)
   12-22 검수: ctx.part = 'hun' | 'on' 이면 그 반쪽만(껍데기가 둘 사이에 간지를 둠 · 복습 판은 'hun' 만) · 없으면 예전처럼 둘 다
   후보(spell 그대로): 훈음 = 같은 부수 다른 음 먼저 · 음독 = 앞 7단계는 끝 글자가 같은 음독을 피함 · 보기 묶음 = 이 단계 + 앞 단계 글자 */
(function(){
'use strict';
const HJ=window.HJ,esc=HJ.esc;
HJ.games.read=async function(ctx){
 const prev=ctx.day>1?await HJ.day(ctx.vol,ctx.day-1):null;if(!ctx.alive())return;
 const all=[...ctx.D.chars,...(prev?prev.chars:[])];
 const hunC=c=>{const pool=all.filter(x=>x.k!==c.k),same=HJ.shuf(pool.filter(x=>x.radical===c.radical&&x.eum!==c.eum)),rest=HJ.shuf(pool.filter(x=>x.radical!==c.radical&&x.eum!==c.eum&&x.hun!==c.hun));
  return HJ.shuf([c,...[...same,...rest].slice(0,2)].map(x=>({t:HJ.he(x),au:HJ.snd.kAu(x),ok:x===c?1:0,k:x.k})))};
 const onC=c=>{const pool=all.filter(x=>x.k!==c.k),on=HJ.on(c),end=on.slice(-1),seen=new Set([on]),dz=[];
  for(const x of HJ.shuf(pool)){const o=HJ.on(x);if(!o||seen.has(o))continue;if(ctx.vol===1&&ctx.day<=7&&o.slice(-1)===end)continue;seen.add(o);dz.push(x);if(dz.length===2)break}
  if(dz.length<2)for(const x of HJ.shuf(pool)){const o=HJ.on(x);if(!o||seen.has(o))continue;seen.add(o);dz.push(x);if(dz.length===2)break}
  return HJ.shuf([c,...dz].map(x=>({t:HJ.on(x),s:HJ.KR(HJ.on(x)),jp:1,au:HJ.snd.jAu(x),ok:x===c?1:0,k:x.k,eum:x.eum})))};
 const ext=ctx.extra,part=ctx.part||'';
 const r1=part==='on'?{n:0,ok:0}:await HJ.tap(ctx,{name:'hun',items:ctx.chars,extra:ext.filter(c=>!(HJ.L.S.c[c.id]||{}).hun),sealKey:'hun',stampTxt:'훈음<br>도장',showTwo:'none',padTxt:'들리면 아무 데나',
  nm:(i,n)=>`읽기 · 한국 소리 ${i}/${n}`,cands:hunC,band:()=>'한국 소리에 톡',
  msgOk:c=>`<span class="hj">${esc(c.k)}</span> = ${esc(HJ.he(c))}`,msgNg:(c,r,b)=>`<span class="hj">${esc(c.k)}</span> = ${esc(HJ.he(c))}${b?` · ${esc(HJ.josa(b.t,'은'))} <span class="hj">${esc(b.k)}</span>`:''}`});
 if(!r1||!ctx.alive())return;
 const got=()=>ctx.chars.filter(c=>{const r=HJ.L.S.c[c.id]||{};return r.hun&&r.on}).length;
 for(const c of ctx.chars)if(!HJ.on(c)&&(HJ.L.S.c[c.id]||{}).hun)HJ.L.seal(c.id,'on');   /* 일본 음독이 없는 글자(옛 글자)는 훈음 도장이 곧 읽기 도장 */
 if(part==='hun'){const h=ctx.chars.filter(c=>(HJ.L.S.c[c.id]||{}).hun).length;return {n:r1.n,ok:r1.ok,chip:`훈음 도장 ${h}/${ctx.chars.length}`}}
 const ons=ctx.chars.filter(c=>HJ.on(c));
 if(ons.length&&!part){const m=document.createElement('div');m.className='mid';m.textContent='이제 일본 소리';ctx.el.appendChild(m);await HJ.sleep(ctx.shot?0:1200);if(!ctx.alive())return;m.remove()}
 const r2=ons.length?await HJ.tap(ctx,{name:'on',items:ons,extra:ext.filter(c=>HJ.on(c)&&!(HJ.L.S.c[c.id]||{}).on),sealKey:'on',stampTxt:'읽기<br>도장',showTwo:'noJa',padTxt:'들리면 아무 데나',
  nm:(i,n)=>`읽기 · 일본 소리 ${i}/${n}`,cands:onC,band:()=>'일본 소리에 톡',
  msgOk:c=>`<span class="hj">${esc(c.k)}</span> = <span lang="ja">${esc(HJ.on(c))}</span>(${esc(HJ.KR(HJ.on(c)))}) · 한국 음 ${esc(c.eum)}`,
  msgNg:(c,r,b)=>`<span class="hj">${esc(c.k)}</span> = <span lang="ja">${esc(HJ.on(c))}</span>(${esc(HJ.KR(HJ.on(c)))})${b?` · ${esc(HJ.josa(`${b.t}(${b.s})`,'은'))} <span class="hj">${esc(b.k)}</span>(${esc(b.eum)})`:''}`}):{n:0,ok:0};
 if(!r2)return;
 return {n:r1.n+r2.n,ok:r1.ok+r2.ok,chip:`읽기 도장 ${got()}/${ctx.chars.length}`}};
})();
