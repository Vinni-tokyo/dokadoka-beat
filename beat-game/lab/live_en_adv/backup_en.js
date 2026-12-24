/* 고급 영어 · 기록 받기 · 되살리기 — backup_en.js   2026-12-24 (dokabeat-game-engineer)
   ../live/backup.js 와 같은 꼴(파일 = {app, v, made, data:{칸 이름: 값}} · 이 폰에서 만들고 이 폰에서 읽음 · 밖으로 보내지 않음 · 파일 값은 믿지 않음).
   ../live/backup.js 는 일본어 무대 칸(dkbeat.lab.live)만 알고 그 칸이 없는 파일은 받지 않으며 #rGet · #rPut · #hFPut 단추에 묶여 있어 이 무대에 그대로 못 붙임 → 같은 규칙으로 따로(고치지 않음).
   담는 칸: dkbeat.en.adv(이 무대) · 이어폰 박 맞추기(dkbeat.feel.* · dkbeat.calAt). 녹음은 안 담음(저장도 안 함).
   LIVE.advBackup = {give(note), pick(note)} — note(글) 로 결과 한 줄을 알려 줌 · 화면 글은 window.LIVE_ADV.t */
(function(){'use strict';
const L=window.LIVE,APP='dokadoka-beat-en-adv',VER=1,MAX=5e6,SK='dkbeat.en.adv';if(!L)return;
const isO=x=>!!x&&typeof x==='object'&&!Array.isArray(x),N=x=>typeof x==='number'&&isFinite(x);
const D=x=>typeof x==='string'&&/^\d{4}-\d\d-\d\d$/.test(x)&&!isNaN(Date.parse(x+'T00:00:00Z'));
const okT=s=>s.length<=600&&!/[<>"`\\\u0000-\u001f]/.test(s);
const clean=(x,n)=>typeof x==='string'?okT(x):!x||typeof x!=='object'?typeof x!=='function':n<10&&Object.keys(x).every(k=>okT(k)&&!/^(__proto__|constructor|prototype)$/.test(k)&&clean(x[k],n+1));
/* 이 무대 칸: 앱이 읽는 뼈대(v · sd 날짜 목록 · days 날짜 → 기록)만 확인 · 안쪽 값은 clean(HTML 글자 · 깊이) */
const adv=v=>isO(v)&&v.v===1&&Array.isArray(v.sd)&&v.sd.every(D)&&isO(v.days)&&Object.keys(v.days).every(D)&&Object.values(v.days).every(d=>isO(d)&&N(d.call)&&N(d.resp))&&['spots','pairs','sent'].every(k=>v[k]==null||isO(v[k]));
const feel=v=>isO(v)&&Object.values(v).every(x=>x===null||typeof x==='boolean'||N(x)||typeof x==='string');
const CELLS={[SK]:adv,'dkbeat.feel.cur':x=>/^(speaker|wired|bt)$/.test(x),'dkbeat.feel.speaker':feel,'dkbeat.feel.wired':feel,'dkbeat.feel.bt':feel,'dkbeat.calAt':N};
const FEEL=/^dkbeat\.(feel\.|calAt$)/;
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},js=s=>{try{return JSON.parse(s)}catch(e){return null}};
const fit=(k,v)=>clean(v,0)&&CELLS[k](v);
const here=()=>{const o={};for(const k of Object.keys(CELLS)){const v=js(get(k));if(v!==null&&fit(k,v))o[k]=v}return o};
const T=(k,...a)=>window.LIVE_ADV?LIVE_ADV.t(k,...a):k;
const tally=o=>{const a=o[SK]||{sd:[],pairs:{}};return {d:a.sd.length,p:Object.keys(a.pairs||{}).length*2}};
const say=x=>T('bkSay',x.d,x.p);
async function give(note){const data=here(),x=tally(data);if(!x.d&&!x.p)return note(T('bkNone'));
 const made=L.today(),name='dokadoka-english-'+made+'.json',f=new File([JSON.stringify({app:APP,v:VER,made,data})],name,{type:'application/json'});
 if(navigator.canShare&&navigator.canShare({files:[f]}))try{await navigator.share({files:[f]});return note(T('bkShared'))}catch(e){if(e&&e.name==='AbortError')return}
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);note(T('bkSaved'))}
function read(txt){const j=js(txt);if(!isO(j)||j.app!==APP||!N(j.v))return {err:T('bkBad')};if(j.v>VER)return {err:T('bkNewer')};
 if(!D(j.made)||!isO(j.data)||!Object.hasOwn(j.data,SK))return {err:T('bkBroken')};
 const data={};for(const k of Object.keys(CELLS))if(Object.hasOwn(j.data,k)){if(!fit(k,j.data[k]))return {err:T('bkBroken')};data[k]=j.data[k]}return {made:j.made,data}}
function write(data){const calHere=['speaker','wired','bt'].some(p=>(js(get('dkbeat.feel.'+p))||{}).Asrc==='cal');   /* 이 폰에서 맞춘 박은 지킴 */
 const ks=Object.keys(data).filter(k=>!(calHere&&FEEL.test(k))),old=ks.map(k=>[k,get(k)]);
 try{for(const k of ks){const s=JSON.stringify(data[k]);localStorage.setItem(k,s);if(localStorage.getItem(k)!==s)throw 0}return true}
 catch(e){try{for(const k of ks)localStorage.removeItem(k);for(const [k,v] of old)if(v!==null)localStorage.setItem(k,v)}catch(e2){}return false}}
let box=null;const shut=()=>{if(box)box.remove();box=null};
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
function sheet(title,rows,note,yes){shut();box=el('div','bkup');const b=el('div','qBox');b.setAttribute('role','dialog');b.setAttribute('aria-modal','true');b.append(el('b','',title));
 for(const [a,v] of rows){const r=el('div','bkRow');r.append(el('small','',a),el('b','',v));b.append(r)}if(note)b.append(el('span','',note));
 const q=el('div','qRow'),no=el('button',yes?'btnSub':'btnMain',T(yes?'bkNo':'close'));no.type='button';no.onclick=shut;q.append(no);
 if(yes){const y=el('button','btnMain',T('bkYes'));y.type='button';y.onclick=yes;q.append(y)}b.append(q);box.append(b);box.onclick=e=>{if(e.target===box)shut()};document.getElementById('app').append(box)}
async function take(f){let txt='';try{if(f.size<=MAX)txt=await f.text()}catch(e){}const r=read(txt);if(r.err)return sheet(r.err,[],T('bkKeep'));
 const a=tally(r.data),b=tally(here()),less=a.d<b.d||a.p<b.p;
 sheet(T('bkQ'),[[T('bkFile',r.made),say(a)],[T('bkNow'),say(b)]],less?T('bkLess'):'',()=>{if(write(r.data))return location.reload();sheet(T('bkFull'),[],T('bkKeep'))})}
function pick(){const i=el('input');i.type='file';i.accept='.json,application/json,text/plain,application/octet-stream';i.hidden=true;i.onchange=()=>{const f=i.files[0];i.remove();if(f)take(f)};document.body.append(i);i.click()}
L.advBackup={give,pick};
})();
