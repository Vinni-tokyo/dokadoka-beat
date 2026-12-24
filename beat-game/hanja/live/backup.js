/* 한자 라이브 · 기록 받기 · 되살리기 · 자료 출처 · 저장 칸 지키기 — 12-24 상품화(천자문 세션)
   진도가 이 브라우저에만 있어, 폰을 바꾸거나 사파리가 지우면 다 사라졌음. 파일 = {app,v,made,data:{칸:값}} · 밖으로 보내지 않음
   되살리기: 이 파일 말고 라이브 무대에서 받은 파일(dokadoka-beat-live)도 받음 — 한자 칸만 골라 씀 · 꼴이 이상하면 아무것도 안 바꿈 */
(function(){
'use strict';
const HJ=window.HJ,$=HJ.$,esc=HJ.esc,APP='dokadoka-beat-hanja',SEAL='dkbeat.seal';
const isO=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const clean=(x,n)=>typeof x==='string'?x.length<=300&&!/[<>"'`&\\\u0000-\u001f]/.test(x):!x||typeof x!=='object'?true:n<12&&Object.keys(x).every(k=>clean(k,0)&&!/^(__proto__|constructor|prototype)$/.test(k)&&clean(x[k],n+1));
const D=x=>typeof x==='string'&&/^\d{4}-\d\d-\d\d$/.test(x);
const spot=(p,vs)=>isO(p)&&vs.includes(p.vol)&&Number.isInteger(p.day)&&p.day>=1&&p.day<=HJ.VOL[p.vol].n&&(p.pair===0||p.pair===1);
const KEYS={
 [SEAL]:s=>isO(s)&&s.v===1&&isO(s.c)&&Object.keys(s.c).every(k=>/^[ce]\d{3,4}$/.test(k)&&isO(s.c[k])&&Object.values(s.c[k]).every(D))
  &&(s.hj==null||isO(s.hj)&&(s.hj.last==null||spot(s.hj.last,[1,2]))&&['p','days','rv','end'].every(k=>s.hj[k]==null||isO(s.hj[k]))&&Object.values(s.hj.rv||{}).every(r=>isO(r)&&D(r.d))&&(s.hj.owe==null||Array.isArray(s.hj.owe)&&s.hj.owe.every(c=>isO(c)&&['id','k','hun','eum'].every(k=>typeof c[k]==='string')))),
 'dkhj.path':p=>isO(p)&&spot({vol:3,day:p.day,pair:p.pair},HJ.VOL[3]?[3]:[]),
 'dkhj.kana':isO,'dkhj.auto':isO,'dkbeat.bushu':isO,'dkbeat.onrule':isO};
const js=s=>{try{return JSON.parse(s)}catch(e){return null}},get=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const here=()=>{const o={};for(const k in KEYS){const v=js(get(k));if(v!=null)o[k]=v}return o};
const cnt=o=>{const s=o[SEAL]||{c:{}},v=Object.values(s.c);return {met:v.filter(r=>r.met).length,ok:v.filter(r=>r.snd&&r.mean&&r.hun&&r.on).length}};
const say=t=>`만난 글자 ${t.met} · 익힌 글자 ${t.ok}`;
async function give(){const data=here(),t=cnt(data);if(!t.met)return HJ.toast('아직 받을 기록이 없어요');
 const name=`도카도카비트-한자-${HJ.L.today()}.json`,f=new File([JSON.stringify({app:APP,v:1,made:HJ.L.today(),data})],name,{type:'application/json'});
 if(navigator.canShare&&navigator.canShare({files:[f]}))try{await navigator.share({files:[f]});return}catch(e){if(e&&e.name==='AbortError')return}
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);HJ.toast('다운로드 폴더에 저장했어요')}
function read(txt){const j=js(txt);if(!isO(j)||![APP,'dokadoka-beat-live'].includes(j.app)||!isO(j.data)||!isO(j.data[SEAL]))return null;
 const o={};for(const k in KEYS){if(!Object.hasOwn(j.data,k))continue;const v=j.data[k];if(!clean(v,0)||!KEYS[k](v))return null;o[k]=v}return o}
function write(o){const ks=Object.keys(o),old=ks.map(k=>[k,get(k)]);
 try{for(const k of ks)localStorage.setItem(k,JSON.stringify(o[k]));return true}
 catch(e){try{for(const k of ks)localStorage.removeItem(k);for(const [k,v] of old)if(v!=null)localStorage.setItem(k,v)}catch(e2){}return false}}
async function take(f){let txt='';try{if(f.size<5e6)txt=await f.text()}catch(e){}const o=read(txt);
 if(!o)return HJ.sheet('<div class="grab"></div><h2>기록 파일이 아니에요</h2><div class="sub">지금 기록은 그대로예요</div><button class="btnMain" data-x>닫기</button>',()=>HJ.sheet(null));
 const a=cnt(o),b=cnt(here());
 HJ.sheet(`<div class="grab"></div><h2>이 기록으로 바꿀까요?</h2><div class="bkR"><small>이 파일</small><b>${say(a)}</b></div><div class="bkR"><small>지금</small><b>${say(b)}</b></div>${a.ok<b.ok||a.met<b.met?'<div class="sub">지금 기록이 더 많아요. 바꾸면 지금 것은 사라져요.</div>':''}<button class="btnMain" data-y>바꾸기</button><button class="lnk bkN" data-x><u>그만두기</u></button>`,
  e=>{if(e.target.closest('[data-x]'))return HJ.sheet(null);if(!e.target.closest('[data-y]'))return;if(write(o))location.reload();else{HJ.sheet(null);HJ.toast('저장할 자리가 모자라요 · 기록은 그대로예요')}})}
function pick(){const i=document.createElement('input');i.type='file';i.accept='.json,application/json,text/plain,application/octet-stream';i.hidden=true;i.id='bkIn';const p=$('bkIn');if(p)p.remove();
 i.onchange=()=>{const f=i.files[0];i.remove();if(f)take(f)};document.body.append(i);i.click()}
/* 첫 결과 화면 때 한 번: 브라우저가 저장 칸을 스스로 지우지 않게 부탁(거절돼도 그대로) */
function keep(){try{if(HJ.SHOT||get('dkhj.keep')||!navigator.storage||!navigator.storage.persist)return;localStorage.setItem('dkhj.keep','1');navigator.storage.persist().catch(()=>{})}catch(e){}}
/* 자료 출처 */
const A=(t,u)=>`<a href="${u}" target="_blank" rel="noopener">${t}</a>`,BY='CC BY-SA';
const SRC=[
 ['훈음 · 한국 낱말',`${A('위키낱말사전','https://ko.wiktionary.org/')}(${A('kaikki.org','https://kaikki.org/')} 추출 포함 · ${BY}) · 국립국어원 한국어 교육 어휘 등급 · 직접 고침`],
 ['일본 음 · 낱말',`${A('JMdict · KANJIDIC','https://www.edrdg.org/')}(EDRDG · ${BY} 4.0) · ${A('위키백과 상용한자 일람','https://ja.wikipedia.org/wiki/常用漢字一覧')}(${BY})`],
 ['글자 정보',`${A('Unihan','https://www.unicode.org/charts/unihan.html')}(Unicode)`],
 ['획순',`${A('KanjiVG','https://kanjivg.tagaini.net/')} © Ulrich Apel(${BY} 3.0) · 일본 기준`],
 ['JLPT 순서','널리 쓰는 비공식 분류예요. JLPT 주관 기관의 공식 목록이 아니에요.'],
 ['글꼴','Klee One · Noto Serif · BIZ UDPGothic · Pretendard(모두 SIL OFL 1.1)'],
 ['목소리','사람이 녹음한 것이 아니라 합성한 소리예요']];
function credits(){HJ.sheet(`<div class="grab"></div><h2>자료 출처<button class="x2" data-x aria-label="닫기">✕</button></h2><div class="crd">${SRC.map(([a,b])=>`<div><b>${esc(a)}</b><p>${b}</p></div>`).join('')}</div>`,e=>{if(e.target.closest('[data-x]'))HJ.sheet(null)})}
$('setGet').onclick=give;$('setPut').onclick=pick;$('setSrc').onclick=credits;$('fPut').onclick=pick;
HJ.bk={keep,read,here,write,credits};
})();
