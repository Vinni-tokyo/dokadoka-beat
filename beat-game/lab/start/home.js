/* 세 언어 앱이 같이 쓰는 「홈으로」(12-25 사용자: 각 언어 학습에서 홈으로 쉽게) — 각 index.html 맨 끝에서 부름
   ① 아래 띠(.tabs)가 있으면 맨 왼쪽에 「홈」 · 띠가 없는 화면은 머리줄의 집 단추(.hLang · .enBack)
   ② 판 도중 ✕ 창(#quit)에 「홈으로」
   ③ 설치형 앱(Capacitor): 폰의 뒤로 단추 = 열린 창 닫기 → 앞 화면 → 홈 · 파일 받기 = 폰의 공유 창 */
(()=>{'use strict';
const $=id=>document.getElementById(id),ko=()=>/ja/.test(document.documentElement.lang)?0:1;
const URL_=()=>'../start/index.html?intro=0'+(/live_en/.test(location.pathname)?'&ui='+(ko()?'ko':'ja'):'');
const go=()=>location.replace(URL_());   /* 첫 홈에서 뒤로 가기를 눌러도 앱으로 되돌아오지 않게 */
const ICO='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11.500 12 5l8 6.500V20h-5.500v-5h-5v5H4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';
const TX=()=>ko()?['홈','홈으로']:['ホーム','ホームへ'];
const all=[];const mk=(tag,cls,k)=>{const e=document.createElement(tag);e.className=cls;e.innerHTML=ICO+'<span></span>';if(tag==='button')e.type='button';e.onclick=ev=>{ev.preventDefault();ev.stopPropagation();go()};all.push([e,k]);return e};
const st=document.createElement('style');st.textContent=
 '.tabs{grid-template-columns:repeat(4,1fr)!important}'+
 '.hbTop{flex:none;margin-left:auto;height:48px;min-width:48px;padding:0 6px;display:flex;align-items:center;justify-content:center;gap:5px;font-size:14px;font-weight:700;color:var(--sub);background:none;white-space:nowrap}.hbTop svg{width:20px;height:20px}#app.tb .hbTop{display:none}'+
 '#ch .hbTop{padding:0;margin-left:0}#ch .hbTop span{display:none}'+
 '.hbQuit{align-self:center;margin-top:8px;height:48px;padding:0 20px;display:flex;align-items:center;gap:7px;font-size:16px;font-weight:700;color:var(--txt);background:none}.hbQuit svg{width:20px;height:20px}';
document.head.append(st);
const tabs=document.querySelector('.tabs');if(tabs)tabs.prepend(mk('button','hbTab',0));
document.querySelectorAll('.hLang,.enBack').forEach(o=>{const b=mk('button','hbTop',0);if(o.classList.contains('enBack')){const t=document.createElement('b');t.textContent='English';t.style.cssText='flex:1;font-size:16px;font-weight:800';o.before(t);o.parentElement.append(b);o.remove()}else o.replaceWith(b)});
const ch=document.querySelector('#ch header');if(ch)ch.append(mk('button','hbTop',0));   /* 한국어 장 화면(아래 띠 없음) */
const q=document.querySelector('#quit .qBox');if(q)q.append(mk('button','hbQuit',1));
const lab=()=>all.forEach(([e,k])=>{e.lastChild.textContent=TX()[k];e.setAttribute('aria-label',TX()[1])});lab();
new MutationObserver(lab).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});

const C=window.Capacitor;if(!(C&&C.isNativePlatform&&C.isNativePlatform()))return;
const vis=e=>e&&e.getClientRects().length>0;
window.dkBack=()=>{const Q=$('quit');if(vis(Q)){$('qNo').click();return 'done'}
 const pk=$('pkSheet');if(vis(pk)){pk.hidden=true;return 'done'}
 const on=document.querySelector('.scr.on');
 if(on&&on.id==='play'&&vis($('xClose'))){$('xClose').click();return 'done'}
 if(on&&on.id==='home'){if([...document.querySelectorAll('[role=dialog]')].some(vis))return '';go();return 'done'}   /* 열린 창은 브라우저 기록으로 닫힘 */
 const x=on&&[...on.querySelectorAll('header .pill')].find(vis);if(x){x.click();return 'done'}
 const t=tabs&&vis(tabs)&&tabs.querySelector('[data-t=home],[data-go=home]');if(t){t.click();return 'done'}
 return ''};
/* 웹뷰에는 내려받기 · 공유가 없음 → 폰의 공유 창으로 */
const P=C.Plugins||{},FS=P.Filesystem,SH=P.Share;if(!FS||!SH)return;
const b64=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]);r.onerror=no;r.readAsDataURL(b)});
const send=async(b,name)=>{const w=await FS.writeFile({path:name,data:await b64(b),directory:'CACHE'});try{await SH.share({title:name,files:[w.uri]})}catch(e){const x=new Error('닫음');x.name='AbortError';throw x}};
navigator.canShare=o=>!!(o&&o.files&&o.files.length===1);navigator.share=o=>send(o.files[0],o.files[0].name);
const ck=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){if(this.download&&/^blob:/.test(this.href)){const n=this.download;fetch(this.href).then(r=>r.blob()).then(b=>send(b,n)).catch(()=>{});return}ck.call(this)};
})();
