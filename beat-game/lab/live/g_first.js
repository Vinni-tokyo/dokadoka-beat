/* 첫 박자(12-23) — 맨 처음 「▶ 들어 보기」 바로 뒤 약 12초, 새 말 소개 앞. 첫 실행(core 의 run.onb)에서만 · 기록 · 도장에 안 넣음.
   곡 = 연습 곡 그대로(lab/drill · drill_all.json 의 베이스 하우스) 의 앞 토막: 반주 1마디 → 첫 문장 듣기(2마디) → 같은 소리에 톡 × 2.
   치는 점 = 박 표의 A.c 그대로. 그림 · 판정은 소리 시계(stage.now · tapZone)만 읽음. 못 쳐도 저절로 다음(소개)으로.
   LIVE.firstLoad(key) = 홈이 미리 받아 둠 · 소리를 3초 안에 못 받으면 조용히 건너뜀. 스타일 g_first.css */
(function(){'use strict';
const L=window.LIVE,{esc,chunkTexts}=L._in3,LAT=L.lat,WAIT=3000;
let P=null,PK='';
L.firstLoad=key=>{if(P&&PK===key)return P;PK=key;
 return P=(async()=>{const D=(L.drillKeys?await L.drillKeys():(await(await fetch('../drill/drill_all.json')).json()).keys)[key];
  if(!D||!/^AAA/.test(D.order))return null;return {D,buf:await L.audio.load('../drill/'+D.files.basshouse.replace(/\.mp3$/,''))}})().catch(()=>{P=null;return null})};
L.reg('first',{async run(stage,o){
 const s=o.sent.pa,tx=chunkTexts(s),kc=L.koChunks(o.key,'pa'),one=s.chunks.length<2,none={ok:true,first:[],taps:0,hit:0,notes:0};
 const root=document.createElement('div');root.className='fb';
 root.innerHTML='<div class="fbSay"><i class="fbTag">'+esc(L.roleName(o.key))+'</i>'+s.chunks.map((c,i)=>'<div class="fbCk"><small>'+esc(c.sound||'')+'</small><b class="jp" lang="ja">'+esc(tx[i])+'</b><span>'+esc(one?s.ko:kc[i])+'</span></div>').join('')+'</div>'
  +'<div class="fbHand"><i class="fbBall"></i><div class="fbPads"><i class="fbHome"></i></div></div>';
 stage.win.append(root);stage.state('listen','듣기');
 const cks=[...root.querySelectorAll('.fbCk')],say=root.querySelector('.fbSay'),pads=root.querySelector('.fbPads'),ball=root.querySelector('.fbBall');
 {let z=44;const js=cks.map(c=>c.querySelector('b')),big=()=>say.scrollHeight>say.clientHeight+1||js.some(j=>j.scrollWidth>j.clientWidth+1);do{for(const j of js)j.style.fontSize=z+'px'}while(big()&&(z-=2)>=20)}
 const R=await Promise.race([L.firstLoad(o.key),stage.wait(WAIT/1000).then(()=>null)]);if(!R||stage.aborted)return none;
 const {D,buf}=R,b=D.beat_s,e8=D.eighth_s,bar=D.bar_s,A=D.A,cs=D.cells.slice(0,3).map(c=>c.t0),off=cs[0]-bar,vend=A.len/1000,end=cs[2]+Math.min(2*bar,Math.max(1.5*bar,vend+.9));
 pads.insertAdjacentHTML('beforeend',A.c.map(()=>'<i class="fbPad"><b>톡</b><em></em></i>').join(''));
 const pd=[...pads.querySelectorAll('.fbPad')],mid=e=>e.offsetLeft+e.offsetWidth/2,X=[mid(pads.firstChild)].concat(pd.map(mid));
 const notes=[];cs.forEach((t0,k)=>A.c.forEach((c,i)=>notes.push({t:t0+c*e8,k,i,j:null,lit:false})));
 /* 공이 닿는 때: 치는 점(칸 1…) + 쉬는 동안 왼쪽 자리(칸 0)에서 박마다 작게 */
 const land=[0,1,2,3].map(n=>({t:off+n*b,x:0}));
 cs.forEach((t0,k)=>{A.c.forEach((c,i)=>land.push({t:t0+c*e8,x:i+1}));for(let n=Math.ceil(A.c[A.c.length-1]/2)+1;n<8;n++)land.push({t:t0+n*b,x:0})});
 const still=matchMedia('(prefers-reduced-motion:reduce)').matches,H=Math.min(64,ball.offsetTop-8);
 const h=stage.audio.playBuf(buf,{off,len:end-off,fade:.9,wave:false,glow:false}),T0=h.when-off;
 let cell=-1,turn=false,done=false,nag=false,taps=0,hit=0,raf=0;const dts=[];
 stage.tapZone(document.getElementById('play'),ev=>{const t=ev.t-T0;taps++;let n=null;for(const x of notes)if(!x.j&&Math.abs(t-x.t)<=L.JUDGE.near&&(!n||Math.abs(t-x.t)<Math.abs(t-n.t)))n=x;
  if(!n)return stage.sfx('hit');const dt=t-n.t,k=L.judge(dt);n.j=k;stage.sfx(k==='perfect'?'perfect':'hit');if(k!=='near')hit++;
  if(n.k&&k!=='near')dts.push(dt);
  const p=pd[n.i];p.classList.remove('hit');void p.offsetWidth;p.classList.add('hit');p.lastChild.textContent=L.JUDGE_KO[k]});
 const draw=()=>{if(stage.aborted||!root.isConnected)return;const t=stage.now()-T0;raf=requestAnimationFrame(draw);
  if(t<cs[1]-.35)LAT.settle();                                  /* 출력 지연이 자리 잡으면 듣기 동안에만 갈아 넣음(연습 판과 같음) */
  if(!turn&&t>=cs[1]-4*b){turn=true;root.classList.add('me');stage.state('tap','박에 맞춰 톡')}
  let k=-1;cs.forEach((x,i)=>{if(t>=x-2*b)k=i});if(k!==cell){cell=k;for(const p of pd){p.classList.remove('hit','lit');p.lastChild.textContent=''}}
  for(const n of notes)if(!n.lit&&t>=n.t){n.lit=true;pd[n.i].classList.add('lit')}
  const v=k<0?-1:t-cs[k];cks.forEach((c,i)=>{const z=i+1<A.hd.length&&i+1<cks.length?A.hd[i+1]*e8:vend;c.classList.toggle('now',v>=(A.hd[i]||0)*e8&&v<z)});
  let i=0;while(i+1<land.length&&land[i+1].t<=t)i++;const a=land[i],z=land[i+1]||a,d=z.t-a.t,f=d?Math.min(1,Math.max(0,(t-a.t)/d)):0,up=still?0:(a.x===0&&z.x===0?.25:Math.min(1,.45+d/b*.3))*H;
  ball.style.transform='translate('+(X[a.x]+(X[z.x]-X[a.x])*f)+'px,'+(-4*up*f*(1-f))+'px)';
  if(!nag&&!taps&&t>=cs[2]-2*b){nag=true;stage.state('tap','화면을 톡')}
  if(!done&&t>=cs[2]+vend+.1){done=true;const mine=notes.filter(n=>n.k),ok=mine.filter(n=>n.j&&n.j!=='near').length,pf=mine.filter(n=>n.j==='perfect').length;   /* 마구 두드림엔 칭찬 없음 · 「딱」은 여섯에 다섯 넘게 딱일 때만 */
   if(ok&&taps<=notes.length)stage.state('tap',pf*6>=mine.length*5?'박에 딱 맞았어요':ok+'번 맞았어요')}};
 L._dbg.first={T0,cs,notes,get out(){return LAT.out},get off(){return LAT.offset()}};
 draw();await stage.at(h.when+end-off+LAT.out);cancelAnimationFrame(raf);
 if(!stage.aborted&&taps<=notes.length)for(const d of dts)LAT.add(d);   /* 마구 두드린 탭은 지연 보정에 안 넣음 */
 return {ok:true,first:[],taps,hit,notes:notes.length}}});
})();
