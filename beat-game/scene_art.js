// scene_art.js — 마주 보기(play=face) 2차 그림: 장소 · 역할 · 자세 · 치는 도구 (dokabeat-pixel-artist · 12-09)
// 계약: window.SCENE. 모두 코드로 찍는 도트(외부 그림 0). 무대 좌표 = 도트(1 칸 p = 4 도트), 그리는 쪽이 2배 캔버스로 확대.
//  - 장소(PLACES): bg(g, G, o) 가 캔버스 전체(G.Wd × G.Hd 도트)를 칠한다. 발 줄 G.GY · 몸 가운데 G.ME/G.PT · 치는 자리 G.H 에 맞춰
//    자리를 잡으므로 세로·가로 어느 폭에서도 이어 붙이지 않는다(해·하늘이 두 번 나오지 않음). 맨 윗줄·맨 아랫줄은 한 가지 색.
//  - 역할(ROLES): 몸 틀(12×18, stage.html 의 BODY)에 옷·머리·색만 바꿔 끼움. 머리는 목소리(male/female)로 고름.
//  - 자세: 기본 자세(stage 가 고른 idleR·tap·brace·nod·vpose·bow) + 박 위상/탭 뒤 시간 → 라켓 자세(ready1·ready2·hit·follow1·follow2·
//    whiff·hold·scoop·serve) · 갸웃(tilt) · 전화 들기(phone 덧씌움). 프레임은 격자 문자열을 고쳐 만들고 덧붙인 칸에만 자동 외곽선.
//  - 곡 꼬리표: s.place · s.partner · s.tool 이 있으면 그것, 없으면 곡 id 로 임시 대응(ID_MAP).
(function(){
'use strict';
const K='#2b1d2e',S=4;
const P=(g,c,x,y,w=1,h=1)=>{if(w<=0||h<=0)return;g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
const disc=(g,cx,cy,r,c)=>{cx=Math.round(cx);cy=Math.round(cy);for(let y=-r;y<=r;y++){const w=Math.floor(Math.sqrt(r*r-y*y)+.3);P(g,c,cx-w,cy+y,2*w+1,1)}};
const box=(g,o,c,x,y,w,h)=>{P(g,o,x,y,w,h);P(g,c,x+1,y+1,w-2,h-2)};   // 외곽선 상자

// ═════════ 장소 ═════════
// 방 상자 틀(실내 공통): 천장 띠 · 벽 2톤(위 흰 벽 · 아래 허리벽) · 걸레받이 · 바닥 · 가구 자리 1 · 벽 소품 자리 2 · 시간대(창밖 색)
const ROOM_TIME={day:{sky:['#a9dcfb','#cdeefe'],cloud:'#ffffff'},eve:{sky:['#ffb38a','#ffd9a8'],cloud:'#fff0d8'}};
function room(g,G,o){const W=Math.ceil(G.Wd)+1,Hh=Math.ceil(G.Hd)+1,GY=G.GY,C=o.col,ft=GY-10,wa=ft-60;   // ft = 벽과 바닥이 만나는 줄(발보다 10도트 위) · wa = 허리벽 위끝
 P(g,C.ceil,0,0,W,Math.max(4,Math.min(10,wa-60)));const ct=Math.max(4,Math.min(10,wa-60));P(g,C.trim,0,ct,W,1);
 P(g,C.wall,0,ct+1,W,wa-ct-1);for(let x=(G.ME*3)%32;x<W;x+=32)P(g,C.wallLn,x,ct+1,1,wa-ct-1);   // 흰 벽 · 은은한 판 이음
 P(g,C.trim,0,wa-2,W,2);P(g,C.trimHi,0,wa-2,W,1);P(g,C.low,0,wa,W,ft-wa);for(let x=(G.ME*5)%12;x<W;x+=12)P(g,C.lowLn,x,wa+2,1,ft-wa-2);   // 허리벽(치는 자리 H 뒤 = 중간 밝기)
 P(g,C.base,0,ft-2,W,2);P(g,C.floor,0,ft,W,Hh-ft);   // 걸레받이 · 바닥
 for(const [y,c] of [[ft+3,C.floorLn],[ft+8,C.floorLn],[ft+15,C.floorLn],[ft+25,C.floorLn2]])P(g,c,0,y,W,1);
 for(let x=(G.ME*7)%24;x<W;x+=24){P(g,C.floorLn,x,ft,1,3);P(g,C.floorLn,x+6,ft+9,1,6)}
 P(g,C.floor,0,Hh-2,W,2);   // 맨 아랫줄 한 가지 색
 const T=ROOM_TIME[o.time||'day'];
 // 벽 소품 자리 ①: 창(가운데 위) — 구슬 포물선 꼭대기(발 줄 − 21p)보다 위에만
 const wt=ct+6,wb=Math.min(GY-21*S-4,wt+46);if(wb-wt>=18){const ww=Math.min(56,Math.round((G.PT-G.ME)*.45)),wx=Math.round(W/2-ww/2);
  box(g,C.frameO,C.frame,wx-2,wt-2,ww+4,wb-wt+4);P(g,T.sky[0],wx+1,wt+1,ww-2,Math.round((wb-wt)/2));P(g,T.sky[1],wx+1,wt+1+Math.round((wb-wt)/2),ww-2,wb-wt-2-Math.round((wb-wt)/2));
  disc(g,wx+ww*.35,wt+(wb-wt)*.45,3,T.cloud);disc(g,wx+ww*.35+5,wt+(wb-wt)*.45-1,4,T.cloud);P(g,C.frame,wx+Math.round(ww/2),wt,1,wb-wt);P(g,C.frame,wx,Math.round((wt+wb)/2),ww,1);
  P(g,C.curtain,wx-3,wt-3,7,wb-wt+5);P(g,C.curtain,wx+ww-4,wt-3,7,wb-wt+5);P(g,C.curtainD,wx-1,wt-3,1,wb-wt+5);P(g,C.curtainD,wx+ww-2,wt-3,1,wb-wt+5);P(g,C.frameO,wx-5,wt-4,ww+10,1)}
 return {W,Hh,GY,ft,wa,ct,C}}

const CLINIC={ceil:'#dfe7e4',trim:'#8fb3ae',trimHi:'#c4ddd8',wall:'#f2f1ea',wallLn:'#e8e7df',low:'#7aaea8',lowLn:'#71a49e',base:'#5f8f8c',floor:'#b3bfc8',floorLn:'#a5b2bc',floorLn2:'#9caab5',
 frame:'#ffffff',frameO:'#9aa9b0',curtain:'#f4cfc6',curtainD:'#e2b3a8'};
function clinic(g,G,o){const r=room(g,G,{col:CLINIC,time:o.time}),{W,GY,ft,wa}=r,PT=G.PT,ME=G.ME,O='#7f8f98';
 // 가구 자리: 책상(상대 등 뒤 → 바깥쪽 끝까지) + 모니터 · 서류 · 펜꽂이
 const dx0=PT-6,dt=GY-26;P(g,O,dx0,dt,W-dx0,3);P(g,'#d9b27c',dx0+1,dt+1,W-dx0,1);P(g,'#c99a64',dx0,dt+3,W-dx0,2);   // 상판
 box(g,O,'#e6e1d6',dx0+4,dt+5,Math.min(30,W-dx0-4),GY-dt-6);P(g,'#cfc8b9',dx0+6,dt+12,Math.min(26,W-dx0-8),1);P(g,'#9aa9b0',dx0+16,dt+8,4,1);P(g,'#9aa9b0',dx0+16,dt+15,4,1);   // 서랍장
 box(g,O,'#5d6b78',PT+8,dt-20,22,15);P(g,'#bfe6f5',PT+10,dt-18,18,11);P(g,'#e5f6fb',PT+10,dt-18,18,2);P(g,'#7fc8a0',PT+12,dt-13,6,1);P(g,'#7fc8a0',PT+12,dt-11,10,1);P(g,O,PT+17,dt-5,4,5);P(g,O,PT+14,dt-1,10,1);   // 모니터(흔한 꼴)
 box(g,O,'#ffffff',PT+33,dt-4,12,4);P(g,'#e8e8e8',PT+34,dt-6,10,2);box(g,O,'#e86f5a',PT+48,dt-10,6,10);P(g,'#4f86d9',PT+49,dt-13,1,3);P(g,'#2b1d2e',PT+51,dt-12,1,2);   // 서류 · 펜꽂이
 // 걸상(둥근 의자) — 내 몸 앞쪽 뒤(치는 자리 고리보다 낮게)
 const sx=ME+18,sy=GY-18;P(g,O,sx-8,sy,17,4);P(g,'#4f86d9',sx-7,sy+1,15,2);P(g,O,sx-1,sy+4,3,GY-sy-6);P(g,O,sx-6,GY-3,13,2);P(g,'#aeb9c2',sx,sy+4,1,GY-sy-6);
 // 벽 소품 자리 ②: 십자 표시(초록 · 상대 머리 바깥 위) · 시력표(내 바깥쪽)
 const cx=Math.min(W-12,PT+22),cy=Math.max(r.ct+8,GY-21*S-6);if(cx-7>PT+8||W-PT>34){box(g,O,'#ffffff',cx-7,cy-7,15,15);P(g,'#4fb07a',cx-1,cy-5,3,11);P(g,'#4fb07a',cx-5,cy-1,11,3)}
 const ex=Math.max(3,ME-30),ey=Math.max(r.ct+6,wa-44);box(g,O,'#ffffff',ex,ey,13,26);for(let i=0;i<6;i++){const n=Math.max(1,3-Math.floor(i/2)),w=6-i;for(let j=0;j<n;j++)P(g,'#3b3442',ex+2+j*Math.floor(9/n),ey+2+i*4,Math.max(1,Math.round(w/2)),Math.max(1,Math.round(w/2)))}
 if(ME-40>20){const cx2=Math.round(ME-60);if(cx2>4){P(g,'#c9b48f',cx2,wa-30,1,30);P(g,'#c9b48f',cx2-12,wa-30,25,1);P(g,'#f4cfc6',cx2-12,wa-29,25,ft-wa+27);P(g,'#e2b3a8',cx2-6,wa-29,1,ft-wa+27);P(g,'#e2b3a8',cx2+4,wa-29,1,ft-wa+27)}}   // 넓은 가로 화면: 칸막이 커튼
}

// 전화 곡 왼쪽: 서둘러 가는 길(아침 거리 · 해 한 번 · 늦었음을 알리는 거리 시계)
function street(g,G,o){const dp=!!(o.deep&&G.deep),x0=o.x0,x1=o.x1,W=x1-x0,GY=dp?Math.round(G.deep.fy):G.GY,Hh=Math.ceil(G.Hd)+1,ME=G.ME,O='#6d5f78';
 const sk=['#8fd0f8','#a7dbfb','#c3e7fd','#ddf2ff'],hz=GY-58;P(g,sk[0],x0,0,W,Math.max(1,hz-60));for(let i=1;i<4;i++){const y=hz-60+(i-1)*15;P(g,sk[i],x0,y,W,i===3?GY-10-y:15)}
 const sy=Math.max(dp?(G.band||0)/(G.k||1)+14:14,GY-150),sx=x0+Math.round(W*(dp?.5:.72));disc(g,sx,sy,10,'#f5c46a');disc(g,sx,sy,8,'#ffe9a8');   // 해(한 번)
 disc(g,x0+W*.22,sy+18,4,'#ffffff');disc(g,x0+W*.22+6,sy+16,5,'#ffffff');disc(g,x0+W*.22+12,sy+18,4,'#ffffff');
 // 집 줄(파스텔 · 지붕 2톤)
 const hs=[['#e2b98c','#c9644f'],['#b4cf9e','#5a86a8'],['#dca8a8','#7f62a0'],['#c3b5e0','#c9644f']];let x=x0-10+((ME*3)%14),i=0;
 while(x<x1){const w=34+(i%2)*8,h=30+(i%3)*8,b=GY-10,[c,rf]=hs[i%4];P(g,O,x,b-h,w,h);P(g,c,x+1,b-h+1,w-2,h-1);P(g,O,x-3,b-h-6,w+6,7);P(g,rf,x-2,b-h-5,w+4,5);P(g,'#ffffff40',x-2,b-h-5,w+4,1);
  box(g,O,'#bfe6f5',x+6,b-h+8,8,8);P(g,O,x+10,b-h+8,1,8);if(w>36){box(g,O,'#bfe6f5',x+w-14,b-h+8,8,8)}box(g,O,'#a07850',x+w-12,b-14,8,14);x+=w+6;i++}
 // 생울타리(발 줄 − 44 ~ − 10): 치는 자리 고리·구슬이 지나는 높이를 중간 밝기로(흰·금색 고리가 묻히지 않게)
 P(g,'#5f9a52',x0,GY-45,W,35);P(g,'#74b064',x0,GY-44,W,33);for(let xx=x0-4+((ME*5)%9);xx<x1;xx+=9){disc(g,xx,GY-45,4,'#74b064');P(g,'#86c174',xx-2,GY-47,3,1)}for(let xx=x0+((ME*3)%7),j=0;xx<x1;xx+=7,j++)P(g,'#679f59',xx,GY-38+(j%3)*8,2,2);P(g,'#5f9a52',x0,GY-12,W,2);
 // 보도 · 연석 · 차도(맨 아랫줄 한 가지 색)
 P(g,'#c7bba6',x0,GY-10,W,14);for(let xx=x0+((ME*2)%10);xx<x1;xx+=10)P(g,'#b7ab96',xx,GY-10,1,14);P(g,'#b7ab96',x0,GY-4,W,1);
 if(dp){P(g,'#bdb5cc',x0,GY+4,W,Hh-GY-4);const yH=G.deep.yH;for(let k=1;k<40;k++){const y=Math.round(yH+(GY+4-yH)*Math.pow(1.18,k));if(y>=Hh)break;P(g,'#aea6bf',x0,y,W,1)}P(g,'#a59a8a',x0,GY+4,W,2)}   // [st44 원근 랠리] 상대가 선 먼 줄 뒤로 거리 · 앞은 광장 바닥(먼 줄부터 원근으로 벌어지는 타일 줄)
 else{P(g,'#a59a8a',x0,GY+4,W,3);P(g,'#8f8b96',x0,GY+7,W,Hh-GY-7);for(let xx=x0+4;xx<x1;xx+=22)P(g,'#e9e6f0',xx,GY+20,10,2);P(g,'#8f8b96',x0,Hh-2,W,2)}
 // 거리 시계(바늘 10시 5분 · 전화선 바로 왼쪽 — 내 몸 바깥은 전화기 자리라 비움)
 const cx=x1-12;P(g,O,cx-1,GY-62,3,52);P(g,'#b9bfcc',cx,GY-62,1,52);disc(g,cx,GY-68,7,O);disc(g,cx,GY-68,6,'#ffffff');P(g,K,cx,GY-73,1,5);P(g,K,cx-4,GY-69,4,1);P(g,K,cx,GY-68,1,1);
 // 서두름 줄(내 등 뒤 · 흰 줄 3개)
 if(!dp)for(const [dy,w] of [[-40,10],[-30,14],[-20,8]])P(g,'#ffffffb0',Math.max(x0+2,ME-26-w),GY+dy,w,1)}

// 전화 곡 오른쪽: 약속 장소 = 역 앞(서늘한 색 · 시계 · 기차 그림 간판)
function station(g,G,o){const x0=o.x0,x1=o.x1,W=x1-x0,GY=G.GY,Hh=Math.ceil(G.Hd)+1,PT=G.PT,O='#8a84a8';
 const sk=['#a9b9ee','#bfcbf3','#d3dcf7','#e5eafb'],hz=GY-58;P(g,sk[0],x0,0,W,Math.max(1,hz-60));for(let i=1;i<4;i++){const y=hz-60+(i-1)*15;P(g,sk[i],x0,y,W,i===3?GY-10-y:15)}
 // 역 건물: 넓은 지붕 · 기둥 · 입구(어둡지 않게 남보라) · 시계 · 간판(기차 앞모습)
 const top=Math.max(18,GY-104),b=GY-10,L=x0+4,R=x1+8;P(g,O,L,top,R-L,b-top);P(g,'#efe6d6',L+1,top+12,R-L-2,b-top-12);P(g,'#9db0e0',L+1,top+1,R-L-2,10);P(g,'#bccaf0',L+1,top+1,R-L-2,2);
 for(let x=L+10;x<R;x+=28){P(g,O,x,top+12,4,b-top-12);P(g,'#d9cfbd',x+1,top+12,2,b-top-12)}
 const ex=Math.round(Math.min(x1-30,PT+6)),ew=Math.min(44,x1-ex+20);P(g,'#8f87bd',L,b-44,R-L,44);P(g,'#a59ecf',L,b-44,R-L,1);   // 허리 띠(발 줄 − 54 ~ − 10 · 중간 밝기)
 box(g,O,'#7d76ad',ex-ew/2,b-34,ew,34);for(let x=ex-ew/2+6;x<ex+ew/2;x+=10)P(g,'#8f88c0',x,b-32,1,32);P(g,'#a9a3d6',ex-ew/2+2,b-32,ew-4,2);
 const kx=Math.round(Math.min(x1-14,Math.max(x0+16,PT-30))),ky=top+6;disc(g,kx,ky+16,7,O);disc(g,kx,ky+16,6,'#ffffff');P(g,K,kx,ky+11,1,5);P(g,K,kx-4,ky+15,4,1);   // 시계(같은 10시 5분)
 const sx=Math.round(x0+W*.5)-10;if(sx+20<x1){box(g,O,'#3f7a5a',sx,top+2,20,9);P(g,'#ffffff',sx+6,top+4,8,4);P(g,'#3f7a5a',sx+8,top+5,4,1);P(g,'#3f7a5a',sx+7,top+7,1,1);P(g,'#3f7a5a',sx+12,top+7,1,1)}
 // 광장 바닥 타일 · 맨 아랫줄 한 가지 색
 P(g,'#bdb5cc',x0,b,W,Hh-b);for(let y=b+4,i=0;y<Hh;y+=6+i*2,i++)P(g,'#aea6bf',x0,y,W,1);for(let x=x0+((PT*3)%16);x<x1;x+=16)P(g,'#aea6bf',x,b,1,14);P(g,'#bdb5cc',x0,Hh-2,W,2);
 P(g,O,x0,b,W,1);
 // 벤치(상대 바깥쪽) — 좁으면 생략
 const bx=PT+26;if(bx+16<x1+2){P(g,O,bx-1,GY-14,20,3);P(g,'#c48a4a',bx,GY-13,18,1);P(g,O,bx+1,GY-11,2,9);P(g,O,bx+14,GY-11,2,9)}}

const PLACES={
 clinic:{draw:(g,G,o)=>clinic(g,G,o)},
 phone:{draw:(g,G,o)=>{const m=Math.round(G.telX),W=Math.ceil(G.Wd)+1;if(G.deep&&m>=W){street(g,G,{x0:0,x1:W,deep:1});return}   // [st44] 원근 랠리: 통화 창 없이 거리 한 장(먼 줄 = 상대 발)
  g.save();g.beginPath();g.rect(0,0,m,Math.ceil(G.Hd)+1);g.clip();street(g,G,{x0:0,x1:m});g.restore();
  g.save();g.beginPath();g.rect(m,0,W-m,Math.ceil(G.Hd)+1);g.clip();station(g,G,{x0:m,x1:W});g.restore()},two:true},
};

// ═════════ 역할(몸 틀에 옷·머리·색) ═════════
const COAT={9:"..kacuucak..",10:".kcacuucack.",11:".ksciccccsk.",12:"..kcccccck..",13:"..kddkkddk.."};
const ROLES={
 doctor:{hair:{
  male:{top:["............","............"],edit:Object.assign({3:".khhhsssshk.",4:".klsssssslk.",5:".kgegssgegk."},COAT),
   pal:{h:'#4a4453',l:'#a8a3ad',g:'#a9dcef',s:'#f0c8a0',e:K,p:'#f2a0a0',c:'#f6f4ee',a:'#5b6f86',u:'#9cc4e4',i:'#c8d2dc',d:'#5a6478',b:'#3b3442'}},
  female:{top:["....kkkk....","...khhhhk..."],edit:Object.assign({3:".khhsssshhk.",4:".khsssssshk.",5:".khessssehk.",6:".khsssssshk."},COAT),
   pal:{h:'#5a3b44',s:'#f3cfae',e:K,p:'#f2a0a0',c:'#f6f4ee',a:'#5b6f86',u:'#f2b8c6',i:'#c8d2dc',d:'#5a6478',b:'#3b3442'}}}},
};
const ID_MAP={'duo-byouin':{place:'clinic',partner:'doctor'},'duo-denwa':{place:'phone',partner:'friend'}};
const FRIEND={male:['aka','haru','tama','yuki'],female:['yuki','tama','haru','aka']};   // 목소리에 맞는 순서 · 내가 고른 캐릭터는 건너뜀
const TOOLS={racket:{me:{R:'#e4604e',N:'#fff4e0',G:'#8a5a3a'},pt:{R:'#4f86d9',N:'#fff4e0',G:'#8a5a3a'}}};
const PHONE={T:'#3d3a4e',U:'#9be7ff'};

function pick(s,char,CH){const m=ID_MAP[s.id]||{},place=s.place||m.place,role=s.partner||m.partner;if(!place||!PLACES[place])return null;
 const pp=(s.parts||[]).find(q=>q.speaker==='partner')||{},voice=pp.voice==='female'?'female':'male';let pt;
 if(role&&ROLES[role])pt=role+':'+voice;else{const L=FRIEND[voice].filter(k=>CH&&CH[k]&&k!==char);pt=L[0]||Object.keys(CH||{}).find(k=>k!==char)||'npc'}
 return {place,pt,tool:s.tool||'racket',phone:place==='phone',time:s.time||'day'}}

// ═════════ 프레임(격자 고치기) ═════════
const OX=3,OY=2,FW=OX+21,FH=OY+19;   // 오른쪽 여유 = 라켓이 앞으로 나가는 칸(col 18 + 외곽선)
function charDef(key){if(key.indexOf(':')>0){const [r,v]=key.split(':');const h=ROLES[r].hair[v]||ROLES[r].hair.male;return h}
 return typeof CH!=='undefined'&&CH[key]?CH[key]:(typeof NPC!=='undefined'?NPC:null)}
function rowsOf(c){return c.top.concat(BODY.map((r,i)=>(c.edit&&c.edit[i])||r)).map(r=>r.split(''))}
// 라켓 꼴(손잡이 칸 기준): UP = 머리가 위 · RIGHT = 앞으로 · FLAT = 면이 위(옆에서 본 납작한 꼴)
const RK={UP:{rows:[".RRR.","RNNNR","RNNNR",".RRR."],at:(hx,hy)=>[hx-2,hy-4]},RIGHT:{rows:[".RR.","RNNR","RNNR","RNNR",".RR."],at:(hx,hy)=>[hx+1,hy-2]},FLAT:{rows:["RNNR"],at:(hx,hy)=>[hx+1,hy]}};
// 라켓 자세 표: 팔 칸(c) · 손(s) · 손잡이(G) · 꼴 — 좌표는 몸 격자(가로 0~11 · 세로 0~17, 발 = 18)
const SW={
 idle:   {arm:[[11,13]],hand:[12,13],grip:[13,12],rk:'UP'},
 ready1: {arm:[[11,12]],hand:[12,12],grip:[13,11],rk:'UP'},
 ready2: {arm:[[11,12],[11,11]],hand:[12,10],grip:[13,9],rk:'UP'},
 hit:    {arm:[[11,11]],hand:[12,10],grip:[13,10],rk:'RIGHT'},   // 라켓 면 가운데 = (16, 10.5) = 몸 가운데 +10p · 발 위 7.5p = 치는 자리 H
 follow1:{arm:[[11,12]],hand:[12,12],grip:[13,12],rk:'RIGHT'},
 follow2:{arm:[[11,13]],hand:[12,13],grip:[13,13],rk:'RIGHT'},
 whiff:  {arm:[[11,13]],hand:[12,14],grip:[13,14],rk:'RIGHT',face:'squint'},
 hold:   {arm:[[11,13]],hand:[12,13],grip:[13,13],rk:'FLAT',legs:'wide',face:'fierce'},   // 면 = 13줄 · 가로 14~17 → 구슬(H) 이 면 위에 얹힘
 scoop:  {arm:[[11,11],[11,10]],hand:[12,9],grip:[13,8],rk:'UP',face:'smile'},
 serve:  {arm:[[11,13]],hand:[12,13],grip:[13,13],rk:'FLAT'},   // [st30 랠리 · 엔진] 보낼 공을 라켓 면에 얹고 기다림 = hold 와 같은 팔·라켓(면 13줄 · 가로 14~17 → 공 가운데 = 몸 가운데 +10p · 발 위 7.5p)
 vpose:  {arm:[[11,12],[12,11]],hand:[12,10],grip:[13,9],rk:'UP'},
};
const LEGS_WIDE=[".kddddddddk.",".kddk..kddk.",".kbbk..kbbk.",".kkkk..kkkk."];
function build(c,base,sw,o){let R=rowsOf(c);const shift=o.shift||0;
 const shiftRows=(a,b,dx)=>{for(let j=a;j<=b;j++)R[j]=dx>0?['.'].concat(R[j].slice(0,11)):R[j].slice(1).concat(['.'])};
 if(base==='bow'){const H=R.slice(0,11),B=R.slice(11),e='............'.split('');R=[e,e,H[0],H[1],H[2],H[3],H[4],H[4],H[5],H[6],"...kkkkkk...".split('')].concat(B);R[13]=".kcccsscccK.".replace('K','k').split('')}
 else if(base==='tilt'){shiftRows(0,5,-1)}   // 갸웃: 머리 윗부분만 한 칸 기울임(계단 하나)
 else if(shift)shiftRows(0,10,shift);
 const L=sw&&sw.legs==='wide';if(L)for(let j=0;j<4;j++)R[14+j]=LEGS_WIDE[j].split('');
 const G=[];for(let j=0;j<FH;j++)G.push(Array(FW).fill('.'));R.forEach((row,j)=>row.forEach((ch,i)=>{G[j+OY][i+OX]=ch}));
 const added=[],set=(i,j,ch)=>{const a=i+OX,b=j+OY;if(a>=0&&b>=0&&a<FW&&b<FH)G[b][a]=ch},add=(i,j,ch)=>{set(i,j,ch);added.push([i+OX,j+OY])};
 const eyes=f=>{for(const e of [3,8]){if(f==='happy'){set(e,7,'s');set(e-1,7,'e');set(e+1,7,'e');set(e,6,'e')}if(f==='squint'){set(e,7,'e');set(e-1,7,'e');set(e+1,7,'s')}if(f==='fierce'){set(e-1,6,'e');set(e+1,6,'e')}}};
 if(base==='nod'||base==='vpose'){eyes('happy');set(5,9,'e');set(6,9,'e')}
 if(base==='tilt'){set(5,9,'e');set(4,9,'e')}   // 갸웃: 입이 한쪽으로
 if(sw&&sw.face){if(sw.face==='smile'){set(5,9,'e');set(6,9,'e')}else eyes(sw.face)}
 // 바깥 손(가로 0 쪽): 전화 들기 > 만세 > 갸웃(머리 긁기)
 if(o.phone&&base!=='bow'){set(2,13,'c');add(0,12,'c');add(0,11,'c');add(0,10,'s');add(0,9,'T');add(0,8,'U');add(0,7,'T')}
 else if(base==='vpose'){set(2,13,'c');add(0,12,'c');add(-1,11,'c');add(-1,10,'s')}
 else if(base==='tilt'){set(2,13,'c');add(0,12,'c');add(-1,11,'c');add(-1,10,'c');add(0,9,'s')}
 // 안쪽 손: 라켓
 if(sw&&base!=='bow'&&o.bare){if(sw.hand)set(9,13,'c')}   // [st31 · 엔진] 라켓·팔 없는 몸(엔진이 라켓을 각도대로 그림 · 다리·표정은 자세 그대로)
 else if(sw&&base!=='bow'){if(sw.hand)set(9,13,'c');for(const [i,j] of sw.arm)add(i,j,'c');if(sw.hand)add(sw.hand[0],sw.hand[1],'s');const [gx,gy]=sw.grip;add(gx,gy,'G');
  const t=RK[sw.rk],[x0,y0]=t.at(gx,gy);t.rows.forEach((r,j)=>r.split('').forEach((ch,i)=>{if(ch!=='.')add(x0+i,y0+j,ch)}))}
 if(o.mouth){set(5,9,'e');set(6,9,'e');set(5,8,'e');set(6,8,'e')}
 for(const [a,b] of added){if(G[b][a]==='k'||G[b][a]==='.')continue;for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=a+u,y=b+v;if(x>=0&&y>=0&&x<FW&&y<FH&&G[y][x]==='.')G[y][x]='k'}}
 return G}
const cache=new Map();
function frameOf(key,base,swName,o){const ck=[key,base,swName,o.who,o.shift,o.phone?1:0,o.mouth?1:0,o.bare?1:0].join('|');let cv=cache.get(ck);if(cv)return cv;
 const c=charDef(key);if(!c)return null;const sw=swName?SW[swName]:null,G=build(c,base,sw,o),tp=Object.assign({},PHONE,(TOOLS.racket[o.who]||TOOLS.racket.me));
 cv=document.createElement('canvas');cv.width=FW;cv.height=FH;const x=cv.getContext('2d');
 G.forEach((row,j)=>row.forEach((ch,i)=>{if(ch==='.')return;x.fillStyle=ch==='k'?K:(c.pal[ch]||tp[ch]||'#f0f');x.fillRect(i,j,1,1)}));
 cv.ox=OX+6;cv.oy=OY+18;cache.set(ck,cv);return cv}

// ═════════ 자세 고르기(순수 함수) ═════════
// 구슬 신호: draw = [[path, note, faint]] (stage faceDraw 의 그릴 구슬 목록) · isA(note) = 상대 말 구슬
function cues(draw,isA){const q={meU:-1,hangB:false,ptHang:false,ptU:-1};
 for(const [p,n,f] of draw){const a=isA(n);
  if(!f&&p.st==='fly')q.meU=Math.max(q.meU,p.u);if(!f&&p.st==='hang'&&!a)q.hangB=true;
  if(a&&p.st==='hang')q.ptHang=true;if(a&&p.st==='fly')q.ptU=q.ptU<0?p.u:Math.min(q.ptU,p.u)}return q}
// 준비 당김: 구슬이 나는 1박 동안 u(0→1) — 앞 절반 ready1, 뒤 절반 ready2(가장 높이 당김) → 박(u=1)에 탁 = hit
const readyOf=u=>u<.5?'ready1':'ready2';
function mePose(base,rk){rk=rk||{};
 if(base==='bow')return [base,null];if(base==='vpose')return [base,'vpose'];if(base==='nod')return [base,'idle'];
 if(base==='brace')return [base,'hold'];
 if(rk.miss)return ['idleR','whiff'];
 if(base==='tap'){if(rk.rel)return ['tap','scoop'];const t=rk.tq||0;return ['tap',t<60?'hit':t<110?'follow1':'follow2']}
 const q=rk.cue||{};if(q.meU>=0)return [base,readyOf(q.meU)];if(q.hangB)return [base,'ready1'];return [base,'idle']}
function ptPose(base,rk){rk=rk||{};const q=rk.cue||{};
 if(base==='bow')return [base,null];if(base==='vpose')return [base,'vpose'];if(base==='idleR')return ['tilt','idle'];   // stage 의 갸웃(1단) = idleR → 갸웃 프레임
 if(q.ptU>=0&&q.ptU<.12)return [base,'hit'];if(q.ptU>=.12&&q.ptU<.3)return [base,'follow1'];if(q.ptHang)return [base,'serve'];return [base,'idle']}
// (박 들썩은 stage 의 fBob 그대로 — 라켓 자세는 프레임만 바꾸고 높이는 안 바꿈: 최저점 = 박 유지)

function frame(sc,key,pose,mouth,rk){rk=rk||{};const who=rk.who||'me';let [b,sw]=who==='me'?mePose(pose,rk):ptPose(pose,rk);
 if(rk.sw&&sw!==null&&b!=='vpose'&&SW[rk.sw])sw=rk.sw;   // [st30 랠리] 엔진이 시각으로 고른 라켓 자세(rk.sw)가 있으면 그것 — 인사·만세는 그대로
 const up=sw&&SW[sw]&&SW[sw].rk==='UP'&&sc&&sc.tool,shift=up?0:b==='idleR'?1:b==='idleL'?-1:0;   // 머리 한 칸(dyn.js 와 같은 뜻) · 라켓을 세워 든 동안은 머리를 안 옮김(라켓 머리와 얼굴이 겹치지 않게)
 return frameOf(key,b,sc&&sc.tool?sw:null,{who,shift,phone:!!(sc&&sc.phone),mouth:!!mouth,bare:!!rk.bare})}
function bg(g,G,sc){const pl=PLACES[sc.place];if(!pl)return false;g.save();g.imageSmoothingEnabled=false;pl.draw(g,G,{time:sc.time});g.restore();return true}

// ═════════ 뒷모습(원근 랠리 · 카메라가 주인공 뒤 약간 위 · 12-09) ═════════
// 게임 중 = 뒤통수와 옆얼굴 윤곽만(눈코입 없음) · 쉬거나 끝나면 엔진이 정면(frame)으로. 격자는 정면과 같은 12×18(발 = 18줄 · 몸 가운데 = 6칸 왼끝).
// 그리는 기준은 dir=1(오른쪽을 봄 = 라켓 팔이 화면 오른쪽) · dir=-1 은 통째로 좌우 뒤집음.
// 글자: h 머리 · H 머리 빛 · n 머리 그늘 · s 살 · c 옷 · C 옷 그늘 · a 장식 · A 장식 그늘 · d 아래옷 · b 신 · 그 밖은 캐릭터 팔레트
const BK_BODY=[
"...kkkkkk...","..khhHHhhk..",".khHHhhhhhk.",".khhhhhhhhk.",".khhhhhhhhk.",".khhhhhhhhk.",
".knhhhhhhnk.","..knnnnnnk..","...kkkkkk...","..kccccCck..",".kcccccccCk.",".kscccccCCk.",
"..kddddddk..","..kddkkddk..","..kbbkkbbk..","..kkk..kkk.."];
const BK_LEGS_WIDE=[".kddddddddk.",".kddk..kddk.",".kbbk..kbbk.",".kkkk..kkkk."];
// 캐릭터별 뒷모습 고침(줄 번호 = 위 2줄 포함 0~17) · fx(set,add,pose) = 자세 따라 붙는 것(머리띠 꼬리 · 꼬리 · 땋은 머리)
const BACK={
 haru:{rows:{5:".kaaaaaaaak."},fx:(set,add,p)=>{set(4,5,'A');set(5,5,'A');   // 머리띠 뒤 매듭(가운데) + 꼬리 두 가닥: 기다림 = 늘어짐 · 휘두름 = 바깥으로 휙 · 따라 = 더 높이
  if(p==='ready'){set(3,6,'a');set(2,7,'a');set(4,6,'A');set(3,7,'A')}
  else if(p==='swing'){set(3,6,'a');set(2,6,'a');add(0,6,'a');add(-1,6,'a');add(-1,7,'A')}
  else{set(3,5,'A');set(2,4,'a');add(0,4,'a');add(-1,3,'a');add(-1,4,'A')}}},
 tama:{rows:{11:"..kaaaaaak..",12:".kcaaaaaaCk."},fx:(set,add,p)=>{   // 세일러 깃 뒤판(흰) · 고양이 꼬리(허리에서 바깥으로 · 휘두르면 반대로 튐)
  if(p==='follow'){add(1,14,'h');add(0,13,'h');add(-1,12,'h');add(-1,11,'a')}else{add(1,14,'h');add(0,14,'h');add(-1,13,'h');add(-1,12,'a')}}},
 yuki:{rows:{},fx:(set,add,p)=>{   // 뒤로 묶은 긴 머리(빨간 끈) — 휘두르면 바깥으로 살짝
  const dx=p==='ready'?0:-1;set(5,10,'h');set(6,10,'h');for(const [j,ch] of [[11,'a'],[12,'h'],[13,'n']]){set(5+dx,j,ch);set(6+dx,j,ch)}}},   // 옆 외곽선 없이(흰 옷 위 바둑판 방지) · 끈 = 리본 빨강
 aka:{rows:{11:".kcacccaCCk.",12:"..kdaddadk.."},fx:()=>{}},   // 범 무늬(옷 · 아래옷)
};
// 자세 표: 오른팔 칸(c) · 손(s) · 얼굴 옆선(side: 2 = 볼·귀 · 1 = 귀만 · 0 = 없음) · 몸통 좁힘(narrow = 몸이 안쪽으로 돎) · 왼손 · 다리
const BK_POSE={
 ready: {arm:[[10,12],[11,13]],hand:[12,14],side:2,legs:'wide',left:[[2,13]]},           // 라켓을 아래 뒤로 · 공 오는 쪽(오른쪽)을 봄
 swing: {arm:[[10,11],[11,11],[12,10]],hand:[13,9],side:1,legs:'wide',narrow:1,left:[]},   // 아래에서 위로 휘두르는 중: 팔이 옆으로 올라옴 · 왼손은 몸 앞(안 보임)
 follow:{arm:[[10,10],[11,9],[11,8],[11,7]],hand:[11,6],side:0,narrow:1,left:[[1,13],[0,12]]},    // 휘두른 뒤: 팔이 머리 옆 위로 · 왼팔은 뒤로 벌려 균형
};
const BX=3,BY=1,BW=BX+12+4,BH=BY+19;
function mixC(a,b,t){const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),A=p(a),B=p(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')}
const bkCache=new Map();
function backFrame(char,pose){const ck=char+'|'+pose;if(bkCache.has(ck))return bkCache.get(ck);
 const B=BACK[char],c=typeof CH!=='undefined'&&CH[char],P=BK_POSE[pose];if(!B||!c||!P){bkCache.set(ck,null);return null}
 let R=c.top.concat(BK_BODY).map((r,j)=>(B.rows[j]||r).split(''));
 if(P.legs==='wide')for(let j=0;j<4;j++)R[14+j]=BK_LEGS_WIDE[j].split('');
 const G=[];for(let j=0;j<BH;j++)G.push(Array(BW).fill('.'));R.forEach((row,j)=>row.forEach((ch,i)=>{G[j+BY][i+BX]=ch}));
 const added=[],set=(i,j,ch)=>{const a=i+BX,b=j+BY;if(a>=0&&b>=0&&a<BW&&b<BH)G[b][a]=ch},add=(i,j,ch)=>{set(i,j,ch);added.push([i+BX,j+BY])};
 // 옆얼굴 윤곽(오른쪽 끝 · 눈코입 없음): 귀 하나 + 볼 선
 if(P.side>=1){set(9,7,'s');set(9,8,'p')}
 if(P.side>=2){set(9,9,'s');set(8,9,'s')}
 if(P.narrow){for(const j of [11,12,13])set(9,j,'C');set(10,12,'k');set(10,13,'k')}
 B.fx(set,add,pose);
 // 오른팔(라켓 팔) · 왼손
 set(9,13,'C');for(const [i,j] of P.arm)add(i,j,'c');add(P.hand[0],P.hand[1],'s');
 if(!P.left.length)set(2,13,'c');else for(const [i,j] of P.left){add(i,j,i===P.left[P.left.length-1][0]&&j===P.left[P.left.length-1][1]?'s':'c')}
 for(const [a,b] of added){if(G[b][a]==='k'||G[b][a]==='.')continue;for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=a+u,y=b+v;if(x>=0&&y>=0&&x<BW&&y<BH&&G[y][x]==='.')G[y][x]='k'}}
 const pl=c.pal,col=Object.assign({H:mixC(pl.h,'#ffffff',.3),n:mixC(pl.h,K,.4),C:mixC(pl.c,K,.22),A:mixC(pl.a,K,.3)},pl);
 const cv=document.createElement('canvas');cv.width=BW;cv.height=BH;const x=cv.getContext('2d');
 G.forEach((row,j)=>row.forEach((ch,i)=>{if(ch==='.')return;x.fillStyle=ch==='k'?K:(col[ch]||'#f0f');x.fillRect(i,j,1,1)}));
 cv.ox=BX+6;cv.oy=BY+18;cv.hand=[P.hand[0]+.5-6,18-(P.hand[1]+.5)];bkCache.set(ck,cv);return cv}
// 계약: draw(g, char, pose, x, footY, scale, dir, t) → {hand:[x,y]} 또는 null(뒷모습 없는 캐릭터 → 엔진이 정면으로)
//  x = 발 가운데(= fChr 의 X+dx) · footY = 발바닥 줄(= fChr 의 FG.GY+1−dy) · scale = 격자 한 칸 크기(= FS.S) · dir = 1 오른쪽 / −1 왼쪽 · t = 지금 안 씀
//  hand = 라켓 쥘 점(손 칸 가운데 · 화면 좌표). 팔은 이 그림이 그리므로 엔진은 손에서 라켓만 그린다. 그림자는 그리지 않음(엔진 몫).
function backDraw(g,char,pose,x,footY,scale,dir,t){const fr=backFrame(char,BK_POSE[pose]?pose:'ready');if(!fr)return null;const d=dir<0?-1:1;
 g.save();g.imageSmoothingEnabled=false;g.translate(x,footY);g.scale(d,1);g.drawImage(fr,-fr.ox*scale,-fr.oy*scale,fr.width*scale,fr.height*scale);g.restore();
 return {hand:[x+d*fr.hand[0]*scale,footY-fr.hand[1]*scale]}}

window.SCENE={pal:key=>{const c=charDef(key);return c?c.pal:null},pick,bg,frame,cues,mePose,ptPose,readyOf,PLACES,ROLES,TOOLS,SW,RK,ID_MAP,
 // 라켓 면 가운데(몸 가운데·발 줄 기준 p 단위 · 위가 +): 엔진이 구슬 도착점으로 씀
 CONTACT:{hit:[10,7.5],hold:[10,7.5],serve:[10,7.5],hitPartner:[-10,7.5]},_frameOf:frameOf,
 back:{draw:backDraw,poses:['ready','swing','follow'],_frame:backFrame}};
})();
