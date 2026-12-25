/* 고급 영어 · 지도 · 레벨 · 이야기 · 축하 · 내 표현 노트 — adv_map.js   2026-12-24 (dokabeat-game-engineer)
   설계: CURRICULUM_2026-12-25 §5 동등표(지도 · 레벨 · 도장 · 이야기 · 내 책 → 내 표현 노트 · 장 끝 축하 · 레벨업) · §4-6 권 무대
   adv.js 가 시작할 때 window.ADV_MAP(I) 를 한 번 부름(I = adv.js 안쪽 값 · 이 파일은 저장 칸을 I.ST 로만 씀 · 화면 글은 I.t)
   지도: 단원(= 장)마다 6칸 새1 → 새2 → ◇ 섞어 묻기 → 새3 → 새4 → ★ 단원 무대 + 권 끝에 권 무대 한 칸 · 지나온 칸은 눌러 다시(잠금 없음 · 소리가 아직 없는 단원만 흐림)
   레벨(라이브 무대 core.js xp() 와 같은 셈 · 같은 문턱 LV): 쌍마다 배움 +10 · 말함 +10 · 들은 날(다른 공부한 날) 10 × 2까지 · 진한 도장 +20 / 단원마다 ◇ +5 · ★ +15
     진한 도장(§5-1) = 내 문장 들림 ●(서로 다른 공부한 날 이틀) + 말함 ●(말 알아듣기 · ST.sent[…].asr) — 영어 말 알아듣기는 아직 없음 → 지금은 안 나옴
   이야기(story_adv.json · 표현 담당): 권 첫머리(head) · 단원 첫머리(head) · 앞 토막(before) · 뒤 한 줄(after) · 다음 예고(next) · 권 맺음(close) — 글은 {ko,ja}. 첫 판이 먼저, 이야기는 그 뒤(12-22 결정) */
(function(){'use strict';
window.ADV_MAP=function(I){
const L=window.LIVE,$=id=>document.getElementById(id),esc=I.esc,t=I.t;
const LV=[0,20,60,120,200,320,480,700,1000,1400,1900,2500,3200,4000,4900,5900,7000,8200,9500];   /* core.js 와 같은 문턱 */
const lvOf=p=>{let l=1;for(let i=0;i<LV.length;i++)if(p>=LV[i])l=i+1;return l};
const lvBar=p=>{const l=lvOf(p);return l>=LV.length?1:(p-LV[l-1])/(LV[l]-LV[l-1])};
const S=()=>I.ST,rec=(k,w)=>S().sent[k+':'+w]||{hear:[],say:[]};
const hearN=(k,w)=>rec(k,w).hear.length,sayN=k=>rec(k,'me').say.length;
const deep=k=>hearN(k,'me')>=2&&(rec(k,'me').asr||[]).length>=1;
const rankK=k=>!S().pairs[k]?0:deep(k)?3:sayN(k)?2:1;
function xp(){let p=0;const st=S();
 for(const k of I.PKEYS){if(!st.pairs[k])continue;p+=10;if(sayN(k))p+=10;p+=10*Math.min(2,new Set([...rec(k,'pa').hear,...rec(k,'me').hear]).size);if(deep(k))p+=20}
 for(const u of I.UN){if(st.nodes[u.key+'.mix'])p+=5;if(st.units[u.key])p+=15}return p}
const level=()=>lvOf(xp());

// ── 지도 칸 ──
const ks=u=>u.pairs.map(p=>p.key);
function nodes(u){const k=ks(u);return [{t:'new',k:k[0],u},{t:'new',k:k[1],u},{t:'mix',u},...k.slice(2).map(x=>({t:'new',k:x,u})),{t:'show',u}]}
const day1=u=>u.pairs.filter(p=>p.day===1).map(p=>p.key);
function done(n){const st=S();return n.t==='new'?!!st.pairs[n.k]:n.t==='mix'?!!st.nodes[n.u.key+'.mix']:n.t==='show'?!!st.units[n.u.key]:!!st.vols[n.v]}
function can(n){const st=S();if(n.t==='new')return I.playable(n.k);if(n.t==='mix')return day1(n.u).some(k=>st.pairs[k]);if(n.t==='show')return ks(n.u).every(k=>st.pairs[k]);return I.volReady(n.v)}
function cur(){const v=I.curVol();for(const u of I.UN.filter(u=>u.vol===v))for(const n of nodes(u))if(!done(n)&&can(n))return n;return null}
function glyph(n,now){const st=S(),dn=done(n);
 const cls=n.t==='new'?(st.pairs[n.k]?(sayN(n.k)?'full':'half'):'todo'):n.t+(dn?' done':'')+(n.t==='vol'?' show':'');
 const lab=n.t==='new'?(I.PAIR[n.k].me.text):n.t==='mix'?t('mapMix'):n.t==='show'?t('mapShow'):t('mapVol');
 return '<button type="button" class="nd '+cls+(now?' now':'')+'" data-n="'+esc(JSON.stringify(n.t==='vol'?{t:'vol',v:n.v}:{t:n.t,k:n.k||null,u:n.u.key}))+'" aria-label="'+esc(lab)+'"'+(can(n)?'':' disabled')+'></button>'}
function volTitle(v){const s=(I.STORY.vols||{})[v];return (s&&I.tx(s.title))||t('vol'+v)}
function chips(id,v,go){return '<div class="avVol" role="tablist" id="'+id+'">'+[1,2].map(x=>'<button type="button" role="tab" data-vol="'+x+'" aria-selected="'+(x===v)+'" class="'+(x===v?'on':'')+'"><b>'+esc(t('volN',x))+'</b> '+esc(t('vol'+x))+'</button>').join('')+'</div>'}
function mapOpen(){const v=I.curVol(),c=cur(),body=$('amBody');$('amLv').textContent=t('lvN',level());
 let h=chips('amVol',v)+'<p class="amLg" aria-hidden="true"><span><i class="nd full"></i>'+esc(t('lgSay'))+'</span><span><i class="nd half"></i>'+esc(t('lgLearn'))+'</span><span><i class="nd mix"></i>'+esc(t('mapMix'))+'</span><span><i class="nd show"></i>'+esc(t('mapShow'))+'</span></p>';
 for(const x of [1,2]){h+='<h3 class="amV" id="amV'+x+'">'+esc(t('volN',x)+' · '+volTitle(x))+'</h3>';
  for(const u of I.UN.filter(u=>u.vol===x)){const ok=ks(u).some(I.playable);
   h+='<div class="amU'+(ok?'':' soon')+'"><span class="amT"><small>'+esc(u.lab)+'</small> '+esc(u.title[I.UI])+(ok?'':' <em>'+esc(t('soon'))+'</em>')+'</span><span class="mapG">'+nodes(u).map(n=>glyph(n,c&&n.t===c.t&&n.u===c.u&&n.k===c.k)).join('')+'</span></div>'}
  const vn={t:'vol',v:x};h+='<div class="amU amVS"><span class="amT">'+esc(t('mapVol'))+'</span><span class="mapG">'+glyph(vn,false)+'</span></div>'}
 body.innerHTML=h;I.show('amap');
 const el=v===2&&$('amV2');body.scrollTop=el?Math.max(0,el.offsetTop-body.offsetTop-8):0}   /* 1권은 맨 위(권 고르기 · 그림 풀이가 보이게) */
$('amBody').onclick=async e=>{const vb=e.target.closest('#amVol [data-vol]');if(vb){I.setVol(+vb.dataset.vol);return mapOpen()}
 const b=e.target.closest('.nd[data-n]');if(!b||b.disabled)return;await runNode(JSON.parse(b.dataset.n));mapOpen()};
async function runNode(n){const u=I.UN.find(x=>x.key===n.u),st=S();let steps;
 if(n.t==='new'){const rh=I.hasRhythm(n.k);steps=st.pairs[n.k]?[rh?{type:'rally',k:n.k}:{type:'intro',k:n.k},{type:'target',ks:[n.k]}]:[{type:'intro',k:n.k},...(rh?[{type:'rally',k:n.k}]:[]),{type:'target',ks:[n.k]}]}
 else if(n.t==='mix')steps=[{type:'target',ks:day1(u).filter(k=>st.pairs[k]),mix:u.key}];
 else if(n.t==='show')steps=[{type:'stage',u:I.UN.indexOf(u)}];
 else steps=[{type:'volStage',v:n.v}];
 if(u)I.setVol(u.vol);else I.setVol(n.v);await I.runSeq(steps);await milestone()}
$('amX').onclick=()=>I.home();
// 12-25 홈 목차: 고른 권의 단원 8줄(한국어·일본어 판처럼) · 줄을 누르면 그 단원의 다음 판 · 맨 아래 「지도 ›」
function homeLine(){const c=cur(),v=I.curVol();
 return I.UN.filter(u=>u.vol===v).map(u=>{const ok=ks(u).some(I.playable);
  return '<button type="button" class="hmU'+(c&&c.u===u?' now':'')+(ok?'':' soon')+'" data-u="'+esc(u.key)+'"><span class="hmT"><small>'+esc(u.lab)+'</small> '+esc(u.title[I.UI])+'</span><span class="mapG" aria-hidden="true">'+nodes(u).map(n=>glyph(n,c&&n.t===c.t&&n.k===c.k&&n.u===c.u).replace(/^<button type="button"/,'<i').replace(/ disabled>|>/,'>').replace(/<\/button>$/,'</i>')).join('')+'</span></button>'}).join('')   /* 줄이 단추라 동그라미는 그림(<i>) · 단추 안 단추 금지 */
  +'<button type="button" class="hmMap">'+esc(t('mapGo'))+' ›</button>'}
async function homeTap(e){const r=e.target.closest('.hmU');if(!r)return mapOpen();const u=I.UN.find(x=>x.key===r.dataset.u),n=u&&nodes(u).find(n=>!done(n)&&can(n));
 if(!n)return mapOpen();await runNode({t:n.t,k:n.k||null,u:u.key});I.home()}

// ── 이야기 넘김(한 쪽씩 · 「다음 ›」) ──
function pages(list,head){if(!list.length)return Promise.resolve();let i=0;const body=$('asBody');$('asHead').textContent=head||'';
 return new Promise(res=>{const draw=()=>{const p=list[i];body.innerHTML=p.html;$('asDots').innerHTML=list.length>1?list.map((_,j)=>'<i class="'+(j===i?'on':'')+'"></i>').join(''):'';
   $('asGo').textContent=i<list.length-1?t('stNext'):p.last||t('stGo');const vb=body.querySelector('.stVoice');if(vb)vb.onclick=ev=>{ev.stopPropagation();I.playKey(vb.dataset.k,vb.dataset.w,vb)}};
  let t0=performance.now();const go=()=>{if(performance.now()-t0<400)return;t0=performance.now();if(++i>=list.length){$('asGo').onclick=null;$('asX').onclick=null;I.stopPlay();res()}else draw()};
  $('asGo').onclick=go;$('asX').onclick=()=>{i=list.length;go()};draw();I.show('ast')})}
const sent2=s=>String(s||'').split(/(?<=[.?!。！？])\s*/).filter(Boolean).slice(0,2).join(' ');
const unitHead=(u,full)=>{const s=(I.STORY.units||{})[u.key]||{},h=I.tx(s.head)||(u.scene||{})[I.UI]||'';return full?h:sent2(h)};
const chHtml=u=>'<div class="stCh"><small>'+esc(t('volN',u.vol)+' · '+u.lab)+'</small><b>'+esc(u.title[I.UI])+'</b></div>';
const voice=u=>{const k=u.pairs[0].key;return '<button type="button" class="stVoice" data-k="'+esc(k)+'" data-w="pa"><svg class="spk" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 7.5h3l4-3.5v12l-4-3.5H3z" fill="currentColor"/><path d="M13 7a4 4 0 0 1 0 6M15.2 4.6a7.4 7.4 0 0 1 0 10.8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg><span>'+esc(t('voiceOf',I.who(k,'pa')))+'</span></button>'};
// 앞 토막: 단원 칸이 글 {ko,ja} 하나면 단원 첫날 · {"1":…,"2":…} 면 그날 · {쌍 열쇠:…} 면 그 쌍
function before(u,k){const s=(I.STORY.units||{})[u.key]||{},b=s.before;if(!b)return '';if(b.ko!=null||b.ja!=null)return I.PAIR[k].day===1?I.tx(b):'';
 return I.tx(b[k])||I.tx(b[String(I.PAIR[k].day)])||''}
/* 단원 첫 판 앞 한 쪽(장 머리 + 장면 두 줄 + 상대 목소리) · 둘째 날은 앞 토막만(있을 때) — 맨 첫 판(첫날)에는 안 부름 */
function unitStory(u,k){const fresh=!S().story.u[u.key],bf=before(u,k),list=[];
 if(fresh)list.push({html:chHtml(u)+'<p class="stTx stOne">'+esc(unitHead(u,false))+'</p>'+(bf?'<p class="stTx stOne">'+esc(bf)+'</p>':'')+voice(u)});
 else if(bf)list.push({html:chHtml(u)+'<p class="stTx">'+esc(bf)+'</p>'});
 if(!list.length)return Promise.resolve();
 const v=u.vol;if(fresh&&!S().story.v[v]&&Object.keys(S().pairs).length){const vh=I.tx(((I.STORY.vols||{})[v]||{}).head);if(vh)list.unshift({html:'<div class="stCh"><small>'+esc(t('volN',v))+'</small><b>'+esc(volTitle(v))+'</b></div><p class="stTx">'+esc(vh)+'</p>'});S().story.v[v]=1}
 S().story.u[u.key]=1;I.save();return pages(list,u.lab+' · '+u.title[I.UI])}
/* 첫 판 뒤 「이야기 이어 읽기」: 권 첫머리 + 첫 단원 첫머리(통째) */
function firstStory(){const st=S(),u=I.UN.find(x=>x.pairs.some(p=>st.pairs[p.key]))||I.UN[0],v=u.vol,list=[],vs=(I.STORY.vols||{})[v]||{};
 if(I.tx(vs.head))list.push({html:'<div class="stCh"><small>'+esc(t('volN',v))+'</small><b>'+esc(volTitle(v))+'</b></div><p class="stTx">'+esc(I.tx(vs.head))+'</p>'});   /* 권 글이 아직 없으면 단원 쪽부터 */
 list.push({html:chHtml(u)+'<p class="stTx">'+esc(unitHead(u,true))+'</p>'+voice(u),last:t('stEnd')});
 st.story.v[v]=1;st.story.u[u.key]=1;st.story.due=0;I.save();return pages(list,t('stRead'))}

// ── 결과 뒤 한 화면: 단원 끝(★) · 권 맺음 · 레벨업(겹치면 한 화면) ──
async function milestone(){const st=S(),lv=level();if(lv<=1&&lv>(st.lvSeen|0)){st.lvSeen=lv;st.lvSnap=snap();I.save()}   /* core.js milestone 과 같음 */
 const up=lv>(st.lvSeen|0),u=I.UN.find(x=>st.units[x.key]&&!st.chEnd[x.key]),vc=[1,2].find(v=>st.vols[v]&&!st.volEnd[v]);
 if(!up&&!u&&!vc)return;let h='';
 if(u){const s=(I.STORY.units||{})[u.key]||{},nu=I.UN.filter(x=>x.vol===u.vol)[I.UN.filter(x=>x.vol===u.vol).indexOf(u)+1];
  h+='<div class="lvCh"><small>'+esc(t('chEnd',t('volN',u.vol)+' · '+u.lab))+'</small><b>'+esc(u.title[I.UI])+'</b>'+(I.tx(s.after)?'<p>'+esc(I.tx(s.after))+'</p>':'')
   +'<button type="button" class="lvBk" data-u="'+esc(u.key)+'">'+esc(t('noteOpen'))+' ›</button>'
   +'<div class="lvNext">'+(nu?'<i>'+esc(t('chNext'))+'</i><b>'+esc(nu.lab+' · '+nu.title[I.UI])+'</b>'+(I.tx(s.next)?'<span>'+esc(I.tx(s.next))+'</span>':''):'<b>'+esc(t('volLast'))+'</b>')+'</div></div>'}
 if(vc){const vs=(I.STORY.vols||{})[vc]||{};h+='<div class="lvCh avClose"><span class="rStamp">'+esc(t('volStamp'))+'</span><small>'+esc(t('volN',vc))+'</small><b>'+esc(volTitle(vc))+'</b>'+(I.tx(vs.close)?'<p>'+esc(I.tx(vs.close))+'</p>':'')+'</div>'}
 if(up){const P=xp(),from=Math.max(1,st.lvSeen),old=st.lvSnap||{},got=I.PKEYS.filter(k=>rankK(k)>(old[k]|0)),mx=u||vc?2:4,TAG=k=>['',t('rHear'),t('rSay'),t('deep')][rankK(k)];
  h+='<div class="lvUp"><div class="lvBig"><small>'+esc(t('lvFrom',from))+'</small><b data-to="'+lv+'">'+from+'</b><span>'+esc(t('lvWord'))+'</span></div><div class="lvTop"><i><u data-w="'+Math.round(lvBar(P)*100)+'"></u></i><small>'+(lv<LV.length?esc(t('lvToNext',LV[lv]-P)):'')+'</small></div>'
   +(got.length?'<div class="lvHd">'+esc(t('lvGot'))+'</div>'+got.slice(-mx).reverse().map(k=>'<button type="button" class="lvW" data-k="'+esc(k)+'"><span><b lang="en">'+esc(I.PAIR[k].me.text)+'</b><small>'+esc(I.PAIR[k].me[I.UI]||'')+'</small></span><em>'+esc(TAG(k))+'</em></button>').join('')+(got.length>mx?'<div class="lvMore">+'+(got.length-mx)+'</div>':''):'')+'</div>'}
 $('alBody').innerHTML=h;I.show('alv');L.sfx('stamp');
 $('alBody').onclick=e=>{const w=e.target.closest('.lvW');if(w)I.playKey(w.dataset.k,'me',w)};
 {const b=$('alBody').querySelector('.lvTop u'),n=$('alBody').querySelector('.lvBig b');
  if(b&&n){requestAnimationFrame(()=>requestAnimationFrame(()=>{b.style.width='100%'}));
   setTimeout(()=>{n.textContent=n.dataset.to;n.classList.add('pop');b.style.transition='none';b.style.width='0';void b.offsetWidth;b.style.transition='';b.style.width=b.dataset.w+'%'},1100)}}
 const go=await new Promise(r=>{const t0=performance.now();$('alGo').onclick=()=>{if(performance.now()-t0>400){$('alGo').onclick=null;r('go')}};
  const bk=$('alBody').querySelector('.lvBk');if(bk)bk.onclick=e=>{e.stopPropagation();if(performance.now()-t0>400){$('alGo').onclick=null;r('note:'+bk.dataset.u)}}});
 if(up){st.lvSeen=lv;st.lvSnap=snap()}if(u)st.chEnd[u.key]=I.today();if(vc)st.volEnd[vc]=I.today();I.save();I.stopPlay();
 if(go.startsWith('note:'))await noteOpen(go.slice(5),true)}
function snap(){const o={};for(const k of I.PKEYS){const r=rankK(k);if(r)o[k]=r}return o}

// ── 내 표현 노트: 단원마다 문장(들림 · 말함 · 진한 도장) · 꼴 쪽지 한 줄(설명 언어의 약점) · 짝말 묶음 ──
const seal=(k,w)=>{const n=hearN(k,w),s=w==='me'?sayN(k):0;return '<span class="pgSeal">'+(n?'<i>'+esc(t('rHear'))+' '+I.SEAL(n)+'</i>':'')+(s?'<i>'+esc(t('rSay'))+' ◐</i>':'')+(w==='me'&&deep(k)?'<i class="deep">'+esc(t('deep'))+'</i>':'')+'</span>'};
function l1Note(u){for(const p of u.pairs)for(const s of p.spots){const n=(s.note||{})[I.UI]||'',seg=n.split('\n');if(seg.length>1&&seg[1].trim())return seg[1].trim()}return ''}
let NOTE_DONE=null;
function noteOpen(key,wait){const body=$('anBody'),st=S();I.stopPlay();
 if(!key){$('anT').textContent=t('noteT');const us=I.UN.filter(u=>u.pairs.some(p=>st.pairs[p.key]));
  body.innerHTML=us.length?us.map(u=>{const n=u.pairs.filter(p=>st.pairs[p.key]).length;return '<button type="button" class="bkSp" data-u="'+esc(u.key)+'"><small>'+esc(t('volN',u.vol)+' · '+u.lab)+'</small><b>'+esc(u.title[I.UI])+'</b><em>'+n*2+' / '+u.pairs.length*2+'</em><i style="--p:'+Math.round(n/u.pairs.length*100)+'%"></i></button>'}).join(''):'<p class="recNone">'+esc(t('noteNone'))+'</p>'}
 else{const u=I.UN.find(x=>x.key===key);$('anT').textContent=u.lab+' · '+u.title[I.UI];const nt=l1Note(u),ws=I.wordsOf(u);
  body.innerHTML=(nt?'<p class="anL1"><i>'+esc(t('noteL1'))+'</i>'+esc(nt)+'</p>':'')
   +u.pairs.filter(p=>st.pairs[p.key]).map(p=>'<article class="bkPg" data-k="'+esc(p.key)+'">'+['pa','me'].map(w=>'<div class="pgDl '+w+'" data-w="'+w+'"><i>'+esc(I.who(p.key,w))+'</i><div><b lang="en">'+I.uAt(p[w].text,(p.spots.find(s=>s.side===w)||{}).at)+'</b><small>'+esc(p[w][I.UI]||'')+'</small>'+seal(p.key,w)+'</div></div>').join('')+'</article>').join('')
   +(ws.length?'<div class="anW"><b>'+esc(t('noteWords'))+'</b>'+ws.map(w=>'<p><b lang="en">'+esc(w.t)+'</b><small>'+esc(w.mean)+'</small></p>').join('')+'</div>':'')}
 body.scrollTop=0;I.show('anote');
 return wait?new Promise(r=>{NOTE_DONE=r}):Promise.resolve()}
$('anBody').onclick=e=>{const sp=e.target.closest('.bkSp');if(sp)return noteOpen(sp.dataset.u);const d=e.target.closest('.pgDl');if(d){const a=d.closest('.bkPg');I.playKey(a.dataset.k,d.dataset.w,d)}};
$('anX').onclick=()=>{I.stopPlay();if(NOTE_DONE){const r=NOTE_DONE;NOTE_DONE=null;return r()}if($('anBody').querySelector('.bkPg,.anL1,.anW'))return noteOpen(null);I.record()};
return {xp,level,bar:lvBar,toNext:P=>{const l=lvOf(P);return l<LV.length?LV[l]-P:null},mapOpen,homeLine,homeTap,milestone,unitStory,firstStory,noteOpen,deep,rankK,cur}};
})();
