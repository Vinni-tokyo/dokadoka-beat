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

// ═════════ 원근 랠리 장소 8곳(12-10 · 오늘 밤 대화 곡) ═════════
// 틀: 먼 줄 hz(원근 = 상대 발 줄 G.deep.fy · 옛 구도 = 발 줄 − 10) 위는 그 장소의 벽·건물·하늘, 아래는 바닥(원근이면 소실점으로 모이는 줄).
//  크기 기준 = 먼 줄에 선 상대 키 약 30도트(배율 .42) — 문·가구는 그 키에 맞춤. 위쪽 큰 소품(창·칠판·간판)은 hz 에서 위로 셈 → 가로(하늘 낮음)에서도 안 잘림.
//  공·말풍선이 잘 보이게: 상대 머리 뒤(vx ± 20 · hz − 40 ~ hz)는 중간 밝기 · 진한 색은 작은 점으로만.
// 도트 글자(간판용 · 손으로 찍음): 높이 7(寺 8) · 아래 맞춤
const GL={'カ':[".#...",".#...","#####",".#..#",".#..#","#...#","#..#."],'フ':["#####","....#","....#","....#","...#.","..#..","##..."],
 'ェ':[".....",".....",".....","####.",".#...",".#...","#####"],'コ':[".....","####.","...#.","...#.","...#.","...#.","####."],
 'ン':["#....",".#...","....#","....#","...#.","..#..","##..."],'ビ':["#..#.#","#....#","#..##.","###...","#.....","#.....",".####."],
 'ニ':[".....",".###.",".....",".....",".....","#####","....."],'え':[".##..",".....","####.","..#..",".#.#.","#..#.","#...#"],
 'き':[".#...","####.","..#..","#####","...#.","#....",".###."],'め':["..#..","#.#..",".####","#.#.#","#.#.#","##..#","..##."],
 'し':["#....","#....","#....","#....","#....","#...#",".###."],'に':["#....","#.###","#....","#....","#....","#.#..","#..##"],
 'ほ':["#.###","#..#.","#.###","#..#.","#.##.","#.#.#","#..#."],'ん':["..#..","..#..",".#...",".##..","#.#..","#.#.#","#..#."],
 'ご':["...#.#",".###..","......","......","......","#.....",".####."],'こ':[".....",".###.",".....",".....",".....","#....",".####"],
 'う':[".##..",".....",".###.","....#","....#","...#.","##..."],
 'ラ':[".###.",".....","#####","....#","...#.","..#..","##..."],'ー':[".....",".....",".....","#####",".....",".....","....."],'メ':["....#","....#","#..#.",".##..","..#..",".#.#.","#...#"],
 '寺':["...#...",".#####.","...#...","#######","....#..",".#..#..","..#.#..","...##.."],
 '0':["###","#.#","#.#","#.#","###"],'1':[".#.","##.",".#.",".#.","###"],'2':["###","..#","###","#..","###"],'4':["#.#","#.#","###","..#","..#"],':':[".","#",".","#","."]};
const txtW=(s,z=1)=>z*[...s].reduce((a,ch)=>a+(GL[ch]?GL[ch][0].length+1:3),-1);
function txt(g,s,x,by,c,z=1){for(const ch of s){const q=GL[ch];if(!q){x+=3*z;continue}q.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]==='#')P(g,c,x+i*z,by-(q.length-j)*z,z,z)});x+=(q[0].length+1)*z}}   // by = 글자 아랫줄 바로 밑 · z = 정수 배
function stg(G){const dp=!!G.deep,W=Math.ceil(G.Wd)+1,Hh=Math.ceil(G.Hd)+1,hz=dp?Math.round(G.deep.fy):G.GY-10;
 return {dp,W,Hh,hz,vx:dp?Math.round(G.deep.vx):Math.round(W/2),yH:dp?G.deep.yH:0,GY:G.GY,top:Math.round((G.band||0)/(G.k||1))}}
const sAt=(T,y)=>T.dp?(y-T.yH)/(T.GY-T.yH):.42;   // 그 줄의 깊이 배율(먼 줄 = .42 근처 · 내 발 = 1)
// 바닥: f.base 바탕 · f.ln 소실점으로 모이는 세로 줄(간격 f.v 도트 · 내 발 줄 기준) · f.h 가로 줄 색(멀수록 촘촘) · f.mid 가운데 길(반폭 f.mw · 색)
function floorD(g,T,f){const {W,Hh,hz,vx}=T;P(g,f.base,0,hz,W,Hh-hz);
 if(f.mid){for(let y=hz;y<Hh;y++){const h=f.mw*sAt(T,y);P(g,f.mid,vx-h,y,2*h,1)}}
 if(f.h){if(T.dp){for(let k=1;k<60;k++){const y=Math.round(T.yH+(hz-T.yH)*Math.pow(f.r||1.16,k));if(y>=Hh)break;P(g,f.h,0,y,W,1)}}else for(const d of [3,8,15,25,40,60,90])P(g,f.h,0,hz+d,W,1)}
 if(f.v)for(let X=f.v/2;X*sAt(T,hz)<W;X+=f.v)for(const sg of [-1,1]){let px=null;for(let y=hz;y<Hh;y++){const x=Math.round(vx+sg*X*sAt(T,y));if(px===null)P(g,f.ln,x,y,1,1);else P(g,f.ln,Math.min(x,px+sg),y,Math.abs(x-px)||1,1);px=x}}
 if(f.dots)for(let y=hz+1,i=0;y<Hh;y+=2,i++){const s=sAt(T,y),st=Math.max(3,Math.round(9*s));for(let x=((i*7)%st);x<W;x+=st)if(((x*31+y*17)%5)<2)P(g,f.dots,x,y,1,1)}
 P(g,f.base,0,Hh-2,W,2);P(g,f.edge||f.ln||f.base,0,hz,W,1)}
const repX=(T,step,fn,from)=>{for(let x=T.vx+(from||0)-Math.ceil((T.vx+(from||0))/step)*step-step;x<T.W+step;x+=step)fn(x)};   // vx 에 맞춰 좌우로 되풀이(가로 폭이 달라도 가운데 구도 같음)
function sky(g,T,c){const n=c.length,y1=T.hz;P(g,c[0],0,0,T.W,y1);const h=Math.max(10,Math.round((y1-T.top)/(n+1)));for(let i=1;i<n;i++)P(g,c[i],0,y1-(n-i)*h,T.W,(n-i)*h)}
function bush(g,x,y,r,c){disc(g,x,y,r,c[0]);disc(g,x-Math.round(r*.3),y-Math.round(r*.35),Math.max(1,Math.round(r*.55)),c[1]);if(c[2])P(g,c[2],x-Math.round(r*.45),y-Math.round(r*.7),2,1)}
function plant(g,x,b){const O='#6d6a7a';box(g,O,'#d98c62',x-4,b-8,9,8);P(g,'#e8a37c',x-3,b-7,7,1);bush(g,x,b-14,6,['#6fae6a','#8cc77e','#b6e2a0']);bush(g,x-4,b-11,4,['#5f9e5c','#7fbb72'])}

// 1 회사 휴게실(낮 · 큰 창 너머 빌딩 · 12:00 시계 · 자판기 · 커피 · 전자레인지)
function plOffice(g,G){const T=stg(G),{W,hz,vx,top}=T,O='#7a8494';
 P(g,'#e9edf1',0,0,W,hz);const wb=hz-40,wt=Math.max(top+6,hz-150);   // 창 띠(wt ~ wb)
 P(g,'#cfe6f7',0,wt,W,wb-wt);P(g,'#e2f1fb',0,wt,W,Math.round((wb-wt)*.35));
 repX(T,26,x=>{const h=20+((Math.abs(x*7))%3)*12,w=18;P(g,'#b7cbe0',x+3,wb-h,w,h);P(g,'#c7d8ea',x+3,wb-h,3,h);for(let yy=wb-h+4;yy<wb-3;yy+=6)for(let xx=x+7;xx<x+w;xx+=5)P(g,'#e4eef8',xx,yy,2,2)},4);   // 먼 빌딩(옅게)
 repX(T,48,x=>{P(g,'#ffffff',x-2,wt,4,wb-wt);P(g,O,x-2,wt,1,wb-wt)},24);P(g,'#ffffff',0,wt-3,W,3);P(g,O,0,wt-3,W,1);
 for(let y=wt;y<wt+Math.min(24,(wb-wt)*.3);y+=3)P(g,'#f3f6f9',0,y,W,2);   // 위쪽만 내린 블라인드
 P(g,O,0,wb,W,1);P(g,'#ffffff',0,wb+1,W,3);P(g,'#d9dee5',0,wb+4,W,hz-wb-4);repX(T,32,x=>P(g,'#cfd5dd',x,wb+4,1,hz-wb-4));P(g,'#b9c0cb',0,hz-3,W,3);   // 창턱 · 아래 벽
 // 12:00 시계(가운데 위 · 흰 판)
 const cw=txtW('12:00',2)+6,cy=wb-20;box(g,O,'#ffffff',vx+20,cy,cw,16);txt(g,'12:00',vx+23,cy+13,'#4f5b6e',2);
 // 자판기(왼쪽) · 정수기
 const mx=vx-62;box(g,'#6d6a7a','#f1f3f6',mx,hz-36,20,36);P(g,'#c9daf2',mx+2,hz-33,16,15);for(let r=0;r<3;r++)for(let i=0;i<4;i++)P(g,['#e86f5a','#4f86d9','#7fc8a0','#f2c94c'][(i+r)%4],mx+3+i*4,hz-32+r*5,2,3);P(g,'#9aa4b2',mx+14,hz-15,3,5);P(g,'#5b6474',mx+3,hz-8,10,3);
 box(g,'#6d6a7a','#ffffff',mx-14,hz-24,10,24);box(g,'#6d6a7a','#bfe6f5',mx-13,hz-34,8,11);P(g,'#4f86d9',mx-11,hz-17,2,1);
 // 오른쪽 조리대: 전자레인지 · 커피 기계 · 컵
 const kx=vx+30;P(g,'#6d6a7a',kx,hz-16,52,2);P(g,'#c9b08a',kx,hz-15,52,1);box(g,'#6d6a7a','#e6e1d6',kx+1,hz-14,50,14);P(g,'#cfc8b9',kx+26,hz-13,1,12);
 box(g,'#6d6a7a','#f6f6f4',kx+3,hz-27,17,11);P(g,'#3d4a5a',kx+5,hz-25,10,7);P(g,'#7fc8a0',kx+16,hz-25,2,1);box(g,'#6d6a7a','#5b6474',kx+26,hz-30,11,14);P(g,'#9aa4b2',kx+28,hz-24,7,3);P(g,'#ffffff',kx+30,hz-21,3,3);
 for(const i of [0,1])box(g,'#6d6a7a','#ffffff',kx+40+i*5,hz-21,4,5);
 plant(g,vx-92,hz);plant(g,vx+96,hz);
 if(W>360){const bx=vx-150;box(g,O,'#f4efe4',bx,hz-58,40,26);P(g,'#e86f5a',bx+4,hz-54,6,6);P(g,'#bfe6f5',bx+14,hz-53,10,4);P(g,'#f2c94c',bx+28,hz-55,7,8);P(g,'#c9c2b4',bx+4,hz-44,30,1);P(g,'#c9c2b4',bx+4,hz-40,22,1);   // 넓은 가로: 게시판 · 탁자
  for(const tx of [vx-200,vx+150]){P(g,'#6d6a7a',tx,hz-13,34,3);P(g,'#ffffff',tx+1,hz-12,32,1);P(g,'#6d6a7a',tx+15,hz-10,3,10);P(g,'#6d6a7a',tx+9,hz-1,15,1)}}
 floorD(g,T,{base:'#b8c0cc',ln:'#aab3c1',h:'#aab3c1',v:30,edge:'#9aa4b2'})}

// 2 절 앞마당(낮 · 본당 · 「寺」 현판 · 석등 · 사진기 안내판 · 자갈)
function plTemple(g,G){const T=stg(G),{W,hz,vx,top}=T,O='#5f5870';
 sky(g,T,['#9fd3f5','#b5ddf8','#cbe7fa','#def0fc']);disc(g,vx-70,Math.max(top+16,hz-120),5,'#ffffff');disc(g,vx-63,Math.max(top+14,hz-122),6,'#ffffff');disc(g,vx-56,Math.max(top+16,hz-120),4,'#ffffff');
 repX(T,22,x=>bush(g,x,hz-30,12,['#8fbf86','#a6cf98']),5);P(g,'#8fbf86',0,hz-30,W,30);   // 뒤 숲(옅은 초록)
 // 흙담(양옆으로 끝까지 · 기와 지붕)
 P(g,O,0,hz-24,W,2);P(g,'#8a90a8',0,hz-22,W,3);P(g,'#f1ead9',0,hz-19,W,19);repX(T,40,x=>P(g,'#e0d6c0',x,hz-19,1,19));P(g,'#d9cdb3',0,hz-4,W,4);
 // 본당: 돌 기단 · 기둥 · 흰 벽 · 격자문 · 큰 지붕(끝이 들림) · 현판
 const hw=78,b=hz-4;P(g,O,vx-hw-6,b-6,2*hw+12,6);P(g,'#cfc8bb',vx-hw-5,b-5,2*hw+10,5);P(g,'#e2ddd2',vx-hw-5,b-5,2*hw+10,1);
 const wt=b-40;P(g,'#f4eee0',vx-hw,wt,2*hw,34);for(let x=vx-hw;x<=vx+hw;x+=26){if(x===vx)continue;P(g,O,x-2,wt,5,34);P(g,'#b07a52',x-1,wt,3,34)}P(g,'#b07a52',vx-hw,wt,2*hw,3);P(g,O,vx-hw,wt+3,2*hw,1);
 for(let x=vx-hw+4;x<vx+hw-4;x+=26)if(Math.abs(x+11-vx)>14){P(g,'#e3d3b2',x,wt+8,18,24);for(let yy=wt+10;yy<wt+31;yy+=4)P(g,'#c8b38c',x,yy,18,1);for(let xx=x+3;xx<x+18;xx+=4)P(g,'#c8b38c',xx,wt+8,1,24)}
 const rt=wt-30;for(let j=0;j<26;j++){const w=hw+16-Math.round(j*.45)-(j<6?6-j:0),lift=j<5?5-j:0;P(g,j<2?O:j%5===4?'#8a90a8':'#9aa0b8',vx-w-(j>20?0:lift*2),wt-26+j-(j<5?0:0)-(lift>0?0:0),2*w+(j>20?0:lift*4),1)}   // 지붕: 아래로 넓어지고 처마 끝이 살짝 들림
 P(g,O,vx-hw-18,wt-1,2*hw+36,2);P(g,'#7f86a0',vx-hw-16,wt-3,2*hw+32,2);P(g,O,vx-hw-22,wt-6,5,3);P(g,O,vx+hw+17,wt-6,5,3);   // 처마 선 · 들린 끝
 P(g,O,vx-hw+8,rt+2,2*hw-16,2);P(g,'#c9a24a',vx-6,rt-1,3,3);P(g,'#c9a24a',vx+4,rt-1,3,3);   // 용마루 · 장식
 box(g,O,'#8a6248',vx-8,wt-24,17,14);txt(g,'寺',vx-3,wt-12,'#f2d27a');   // 현판(지붕 박공 · 상대 머리 위로 비켜서)
 // 석등 두 개(상대 양옆 · 넓으면 바깥에 하나씩 더)
 const lan=x=>{P(g,O,x-6,hz-4,13,3);P(g,'#c5c0b6',x-2,hz-16,5,12);P(g,O,x-6,hz-24,13,8);P(g,'#d6d1c6',x-5,hz-23,11,6);P(g,'#ffe9a8',x-2,hz-22,5,4);P(g,O,x-8,hz-27,17,3);P(g,'#a9a39a',x-7,hz-26,15,1);P(g,O,x-1,hz-30,3,3)};
 lan(vx-56);lan(vx+56);if(W>360){lan(vx-150);lan(vx+150)}
 // 안내판(사진기 그림): 상대 오른쪽 앞
 const sx=vx+32;P(g,O,sx+5,hz-6,2,10);box(g,O,'#ffffff',sx,hz-20,13,14);box(g,'#4f86d9','#4f86d9',sx+3,hz-15,7,5);P(g,'#ffffff',sx+5,hz-14,3,3);P(g,'#4f86d9',sx+4,hz-16,2,1);
 if(W>300)for(const x of [vx-hw-46,vx+hw+46]){P(g,'#7a5a46',x-2,hz-22,4,22);bush(g,x,hz-30,13,['#5f9a6a','#77b07c','#a9d6a0']);bush(g,x-10,hz-24,8,['#5f9a6a','#77b07c'])}   // 소나무 느낌 둥근 나무
 floorD(g,T,{base:'#e4dac6',dots:'#cbbfa6',mid:'#d3cbbd',mw:44,h:null,edge:'#cfc3aa'});
 if(T.dp)for(let k=1;k<40;k++){const y=Math.round(T.yH+(hz-T.yH)*Math.pow(1.2,k));if(y>=T.Hh)break;const h=44*sAt(T,y);P(g,'#bfb6a6',vx-h,y,2*h,1)}}   // 가운데 돌길 이음

// 3 카페(따뜻한 실내 · 매달린 등 · 선반 · 계산대 · 「カフェ」 나무 간판)
function plCafe(g,G){const T=stg(G),{W,hz,vx,top}=T,O='#7a5e52';
 P(g,'#f6ead6',0,0,W,hz);P(g,'#ead9bd',0,0,W,top+4);
 repX(T,9,x=>P(g,'#efe0c6',x,hz-44,1,26));P(g,'#e0c9a6',0,hz-46,W,2);P(g,'#c79a6c',0,hz-18,W,18);P(g,'#b98a5c',0,hz-18,W,1);repX(T,12,x=>P(g,'#b98a5c',x,hz-16,1,14));P(g,O,0,hz-1,W,1);   // 아래 나무 판벽
 // 선반 두 단(컵·병) — 가운데는 비움(상대 머리 뒤)
 for(const [y,n] of [[hz-56,0],[hz-74,1]])for(const sg of [-1,1]){const x0=sg<0?vx-96:vx+22;P(g,O,x0,y,74,2);P(g,'#d9a877',x0,y,74,1);for(let i=0;i<7;i++){const x=x0+4+i*10,c=['#ffffff','#e86f5a','#7fc8a0','#f2c94c','#bfe6f5'][(i+n+(sg>0?2:0))%5];if(i%3===2){box(g,O,c,x,y-9,5,9)}else{box(g,O,c,x,y-6,6,6);P(g,'#ffffff80',x+1,y-5,1,3)}}}
 // 매달린 등(천장에서 · 가운데 하나는 비켜서)
 for(const dx of [-70,-36,36,70]){const x=vx+dx,ly=hz-96;P(g,'#8a7a70',x,0,1,ly);P(g,O,x-5,ly,11,5);P(g,'#f2c94c',x-4,ly+1,9,3);P(g,'#fff1b0',x-2,ly+5,5,1)}
 // 계산대(상대 뒤) · 커피 기계 · 유리 진열장
 const cx0=vx-58,cw=116,ct=hz-14;P(g,O,cx0,ct-2,cw,2);P(g,'#e3c08f',cx0,ct-2,cw,1);P(g,'#b07a52',cx0,ct,cw,14);for(let x=cx0+6;x<cx0+cw;x+=12)P(g,'#9c6a46',x,ct+2,1,11);
 box(g,O,'#c9ced6',vx+20,ct-16,18,14);P(g,'#9aa4b2',vx+22,ct-13,14,3);P(g,'#3d3a4e',vx+25,ct-8,3,3);P(g,'#3d3a4e',vx+31,ct-8,3,3);box(g,O,'#ffffff',vx+26,ct-4,3,2);   // 커피 기계
 box(g,O,'#e6f2f6',vx-50,ct-11,26,11);P(g,'#f2c08a',vx-47,ct-6,6,3);P(g,'#e8a0b4',vx-39,ct-6,6,3);P(g,'#d9a877',vx-31,ct-6,5,3);P(g,'#ffffff',vx-49,ct-10,24,1);   // 빵 진열장
 // 「カフェ」 나무 간판(왼쪽 위 · 끈 두 줄)
 const sw=txtW('カフェ',2)+10,sx=Math.max(4,vx-100),sy=Math.max(top+8,hz-118);P(g,'#8a7a70',sx+4,sy-8,1,8);P(g,'#8a7a70',sx+sw-5,sy-8,1,8);box(g,O,'#d9a877',sx,sy,sw,20);P(g,'#e8bd8c',sx+1,sy+1,sw-2,1);txt(g,'カフェ',sx+5,sy+17,'#5a3b2b',2);
 // 메뉴 칠판(오른쪽 위 · 중간 밝기 초록)
 const mx=Math.min(W-34,vx+66),my=Math.max(top+6,hz-120);box(g,O,'#6f8f7c',mx,my,30,22);for(let i=0;i<4;i++){P(g,'#e8efe6',mx+4,my+4+i*4,12+((i*5)%8),1);P(g,'#f2c94c',mx+22,my+4+i*4,4,1)}
 if(W>360){const wx=vx-190;box(g,O,'#ffffff',wx,hz-80,46,46);P(g,'#cfe9fb',wx+2,hz-78,42,42);P(g,'#ffffff',wx+22,hz-78,2,42);P(g,'#ffffff',wx+2,hz-58,42,2);plant(g,wx+23,hz);plant(g,vx+150,hz)}   // 넓은 가로: 창 · 화분
 floorD(g,T,{base:'#d6b48a',ln:'#c7a179',v:14,edge:'#a87e58'})}

// 4 역 개찰구(개찰기 줄 · 「えき」 역 이름판 · 둥근 시계 · 노란 점자 블록)
function plStation(g,G){const T=stg(G),{W,hz,vx,top}=T,O='#6f7690';
 P(g,'#e6eaf1',0,0,W,hz);P(g,'#d5dbe6',0,0,W,top+10);repX(T,40,x=>{P(g,'#f7f9fc',x-12,top+12,24,2);P(g,'#c3cad8',x-12,top+14,24,1)},20);   // 천장 등줄
 P(g,'#cfd6e2',0,hz-70,W,1);repX(T,30,x=>P(g,'#dde2eb',x,hz-69,1,50));P(g,'#c3cad8',0,hz-20,W,20);   // 벽 판 · 아래 띠
 // 역 이름판(왼쪽 위 · 흰 바탕 · 초록 띠)
 const nw=txtW('えき',2)+16,nx=Math.max(4,vx-50-nw),ny=Math.max(top+20,hz-114);P(g,O,nx+4,ny-10,1,10);P(g,O,nx+nw-5,ny-10,1,10);box(g,O,'#ffffff',nx,ny,nw,24);txt(g,'えき',nx+8,ny+17,'#2e3a52',2);P(g,'#4fb07a',nx+1,ny+19,nw-2,3);
 // 둥근 시계(오른쪽 위 · 매달림)
 const kx=vx+52,ky=Math.max(top+26,hz-100);P(g,O,kx,ky-14,1,8);disc(g,kx,ky,8,O);disc(g,kx,ky,7,'#ffffff');P(g,K,kx,ky-5,1,5);P(g,K,kx,ky,4,1);
 // 출발 안내판(위 가운데 · 진하지 않은 남색 · 주황 글줄)
 const bw=56,by=Math.max(top+8,hz-90);box(g,O,'#4a5478',vx-bw/2,by,bw,18);for(let i=0;i<3;i++){P(g,'#f2a65a',vx-bw/2+4,by+3+i*5,18,2);P(g,'#bfe6f5',vx+6,by+3+i*5,16,2)}
 // 개찰기 줄(상대 뒤 · 끝까지)
 repX(T,18,x=>{P(g,O,x,hz-17,7,17);P(g,'#d9dde6',x+1,hz-16,5,16);P(g,'#9aa3b5',x+1,hz-16,5,3);P(g,'#4fb07a',x+2,hz-15,2,1);P(g,'#7fc8f0',x+1,hz-11,5,2);P(g,'#e86f5a',x+7,hz-10,4,2);P(g,'#4f86d9',x-4,hz-10,4,2)},9);
 floorD(g,T,{base:'#c9ccd6',ln:'#babecb',h:'#babecb',v:28,edge:'#9aa3b5'});
 if(T.dp){for(let y=hz+3;y<hz+3+Math.max(2,Math.round(6*sAt(T,hz+3)));y++)P(g,'#f2c94c',0,y,W,1)}else P(g,'#f2c94c',0,hz+3,W,3)}   // 점자 블록 띠(개찰기 앞 가로)

// 5 편의점(냉장 진열장 · 선반 · 계산대 · 「コンビニ」 띠 간판 · 「24」)
function plKonbini(g,G){const T=stg(G),{W,hz,vx,top}=T,O='#7a7a8e';
 P(g,'#f4f4f6',0,0,W,hz);repX(T,36,x=>{P(g,'#ffffff',x-14,top+6,28,3);P(g,'#dcdce4',x-14,top+9,28,1)},18);
 // 띠 간판(벽 위 · 살구색 줄무늬)
 const sy=Math.max(top+16,hz-100);P(g,'#f2a08a',0,sy,W,22);P(g,'#ffffff',0,sy+3,W,16);P(g,'#f6c4a8',0,sy+22,W,2);const tw=txtW('コンビニ',2);txt(g,'コンビニ',Math.max(4,vx-50-tw/2),sy+18,'#c9644f',2);box(g,'#c9644f','#ffffff',vx+44,sy+2,19,18);txt(g,'24',vx+47,sy+16,'#c9644f',2);
 // 냉장 진열장(유리문 · 색 병 줄) — 상대 뒤 가운데 포함 끝까지
 const ft=hz-62;P(g,O,0,ft,W,1);repX(T,26,x=>{box(g,O,'#d8e9f2',x,ft+2,25,58);for(let r=0;r<4;r++){P(g,'#b9cfdc',x+1,ft+15+r*13,23,1);for(let i=0;i<5;i++)P(g,['#f2a65a','#7fc8a0','#e8a0b4','#9fc5ef','#f2d27a'][(i+r+Math.abs(x>>3))%5],x+3+i*4,ft+7+r*13,2,7)}P(g,'#ffffff90',x+3,ft+4,1,52)},0);
 P(g,'#d0d0da',0,hz-3,W,3);
 // 계산대(오른쪽) · 계산기 · 뜨거운 간식 진열장
 const cx=vx+36;P(g,O,cx,hz-15,60,15);P(g,'#ffffff',cx+1,hz-14,58,14);P(g,'#f2a08a',cx+1,hz-14,58,3);box(g,O,'#5b6474',cx+6,hz-25,12,9);P(g,'#bfe6f5',cx+8,hz-23,8,3);box(g,O,'#fff1d0',cx+24,hz-26,22,11);P(g,'#f2c08a',cx+26,hz-22,5,4);P(g,'#e8a37c',cx+33,hz-22,5,4);P(g,'#f2c94c',cx+40,hz-22,4,4);
 // 낮은 선반(왼쪽 · 과자)
 const lx=vx-96;P(g,O,lx,hz-20,52,20);P(g,'#e6e6ee',lx+1,hz-19,50,19);for(const r of [0,1])for(let i=0;i<8;i++)P(g,['#e8a0b4','#f2d27a','#9fc5ef','#a9d6a0'][(i+r)%4],lx+3+i*6,hz-17+r*9,5,6);
 floorD(g,T,{base:'#cdcbd6',ln:'#bfbdca',h:'#bfbdca',v:26,edge:'#a8a6b6'})}

// 6 교실(초록 칠판 「にほんご」 · 시계 · 창 · 게시판 · 교탁)
function plClass(g,G){const T=stg(G),{W,hz,vx,top}=T,O='#6d6458';
 P(g,'#f1ecd9',0,0,W,hz);P(g,'#e2dcc5',0,0,W,top+6);P(g,'#c9a57a',0,hz-12,W,12);P(g,'#b48e64',0,hz-12,W,1);repX(T,14,x=>P(g,'#b48e64',x,hz-10,1,9));   // 벽 · 나무 허리판
 // 칠판(상대 뒤 · 중간 밝기 초록) · 분필 글 · 분필 받침
 const bw=Math.min(150,W-24),bt=hz-62,bx=vx-bw/2;box(g,'#8a6a46','#5f8f74',bx-3,bt-3,bw+6,52);P(g,'#679a7d',bx,bt,bw,46);
 txt(g,'にほんご',bx+8,bt+20,'#f4f6ee',2);P(g,'#f4f6ee',bx+8,bt+23,txtW('にほんご',2),1);P(g,'#f2d27a',bx+bw-34,bt+6,18,1);P(g,'#f2d27a',bx+bw-34,bt+10,12,1);P(g,'#e8a0b4',bx+bw-30,bt+16,8,8);P(g,'#679a7d',bx+bw-29,bt+17,6,6);
 P(g,'#8a6a46',bx,bt+46,bw,3);P(g,'#ffffff',bx+20,bt+45,4,1);P(g,'#f2d27a',bx+26,bt+45,3,1);
 // 시계(칠판 위)
 const ky=Math.max(top+12,bt-16);disc(g,vx,ky,7,O);disc(g,vx,ky,6,'#ffffff');P(g,K,vx,ky-4,1,4);P(g,K,vx,ky,3,1);
 // 창(왼쪽 끝 · 하늘) · 게시판(오른쪽 끝)
 const win=x=>{box(g,'#9aa0a8','#cfe9fb',x,Math.max(top+6,hz-110),30,hz-24-Math.max(top+6,hz-110));P(g,'#ffffff',x+14,Math.max(top+6,hz-110),2,hz-24-Math.max(top+6,hz-110));P(g,'#e3f2fc',x+2,Math.max(top+6,hz-110)+2,12,6)};
 win(bx-40);if(W>360){win(bx-80);win(bx-120)}
 const nx=bx+bw+10;if(nx+26<W+20){box(g,'#8a6a46','#d9b27c',nx,hz-60,30,34);P(g,'#ffffff',nx+3,hz-56,10,12);P(g,'#bfe6f5',nx+16,hz-54,10,8);P(g,'#f6c4a8',nx+5,hz-41,12,10);P(g,'#e86f5a',nx+7,hz-57,2,2)}
 // 교탁(상대 오른쪽 옆)
 const tx=vx+30;P(g,O,tx,hz-20,22,20);P(g,'#b48e64',tx+1,hz-19,20,19);P(g,'#c9a57a',tx+1,hz-19,20,3);P(g,'#9c7a52',tx+4,hz-13,14,1);
 floorD(g,T,{base:'#d2b083',ln:'#c29f72',v:12,edge:'#a8875c'})}

// 7 라멘 가게(나무 기둥 · 차림표 나무패 · 주방 창구 김 · 「ラーメン」 빨간 노렌 · 빨간 초친 · 식권 자판기)
function plRamen(g,G){const T=stg(G),{W,hz,vx,top}=T,O='#5e4a40';
 P(g,'#f0e3c9',0,0,W,hz);P(g,'#8a6a52',0,0,W,top+4);P(g,O,0,top+4,W,1);repX(T,60,x=>{P(g,O,x-3,0,7,hz);P(g,'#9c7656',x-2,0,5,hz);P(g,'#b48a66',x-2,0,1,hz)},30);   // 기둥
 // 차림표 나무패(위 줄 · 검은 글 칸 + 빨간 값)
 const my=Math.max(top+10,hz-100);P(g,'#8a6a52',0,my-2,W,2);repX(T,9,x=>{P(g,'#fbf3e2',x,my,7,22);P(g,'#d9c7a6',x+6,my,1,22);for(let j=0;j<3;j++)P(g,'#5a4a42',x+3,my+3+j*4,1,2);P(g,'#d94b4b',x+2,my+17,3,2)},0);
 // 주방 창구(상대 뒤 · 밝은 안쪽 · 솥 · 김) + 받침 · 라멘 그릇
 const kw=70;P(g,'#a88a70',vx-kw/2-2,hz-50,kw+4,32);P(g,'#fbf1dc',vx-kw/2,hz-48,kw,28);P(g,'#e9dcc0',vx-kw/2,hz-34,kw,14);
 for(const dx of [-22,4]){box(g,O,'#b9bfcc',vx+dx,hz-33,16,12);P(g,'#d6dbe4',vx+dx+1,hz-32,14,1)}for(const [dx,dy] of [[-17,-40],[-13,-44],[9,-41],[13,-45]])P(g,'#ffffff',vx+dx,hz+dy,3,2);   // 솥 · 김
 P(g,'#8a6a52',vx-kw/2-6,hz-20,kw+12,3);P(g,'#c48a5a',vx-kw/2-5,hz-19,kw+10,1);for(const dx of [-18,18]){P(g,O,vx+dx-4,hz-25,9,5);P(g,'#d94b4b',vx+dx-3,hz-24,7,3);P(g,'#f2d27a',vx+dx-2,hz-25,5,1)}   // 빨간 그릇 · 국물
 P(g,'#b48a66',0,hz-17,W,17);repX(T,10,x=>P(g,'#9c7656',x,hz-15,1,13));P(g,O,0,hz-1,W,1);
 // 노렌(왼쪽 문 · 빨강 · 「ラーメン」)
 const nw=txtW('ラーメン')+8,nx=vx-kw/2-nw-12,nr=x=>{P(g,O,x-2,hz-56,nw+4,2);for(let i=0;i<4;i++){const w=Math.ceil(nw/4)-1;P(g,'#c9493c',x+i*(w+1),hz-54,w,26);P(g,'#d95a4c',x+i*(w+1),hz-54,1,26)}};
 nr(nx);txt(g,'ラーメン',nx+4,hz-38,'#ffffff');if(W>360)nr(vx+kw/2+70);
 // 빨간 초친(오른쪽 위 · 매달림)
 const lx=vx+kw/2+16,ly=hz-66;P(g,O,lx,ly-12,1,6);P(g,O,lx-4,ly-6,9,2);disc(g,lx,ly+4,7,O);disc(g,lx,ly+4,6,'#e05a4a');P(g,'#f08070',lx-4,ly,8,1);P(g,'#f08070',lx-5,ly+4,10,1);P(g,'#f08070',lx-4,ly+8,8,1);P(g,O,lx-4,ly+11,9,2);
 // 식권 자판기(왼쪽 끝 · 넓으면)
 const tx=nx-24;if(tx>-8){box(g,O,'#e6e1d6',tx,hz-34,16,34);for(let r=0;r<3;r++)for(let i=0;i<3;i++)P(g,['#f2d27a','#ffffff','#e8a37c'][(i+r)%3],tx+2+i*4,hz-31+r*4,3,3);P(g,'#5b6474',tx+3,hz-16,10,3)}
 floorD(g,T,{base:'#c9b99c',ln:'#b9a88a',h:'#b9a88a',v:24,edge:'#8a7a62'})}

// 8 겨울 낮 공원 길(앙상한 나무 · 늘푸른 덤불 · 군데군데 눈 · 낮은 울타리 · 벤치 · 가로등 · 「こうえん」 팻말) — 전화 곡 거리(집 줄)와 다르게
function plPark(g,G){const T=stg(G),{W,hz,vx,top}=T,O='#6d5f78';
 sky(g,T,['#b9d6ee','#c9e0f2','#d8e9f6','#e7f1fa']);
 const cy=Math.max(top+14,hz-118);for(const [dx,r] of [[-60,4],[-54,5],[-47,4],[50,3],[55,4]])disc(g,vx+dx,cy+(r===5?-2:0),r,'#ffffff');
 P(g,'#c9d7c2',0,hz-26,W,26);repX(T,16,x=>bush(g,x,hz-24,7,['#bccdb5','#d3e0cd']),3);   // 먼 언덕(겨울 잔디 · 옅게)
 // 앙상한 나무(가지 = 계단 선 · 줄기 갈색 · 가지 끝 눈 한 점)
 const tree=(x,s)=>{const c='#8a6a5a',d='#6f5448',b=hz-2;P(g,c,x-2,b-s*2,4,s*2);P(g,d,x-2,b-s*2,1,s*2);
  const br=(x0,y0,dx,n)=>{for(let i=0;i<n;i++)P(g,c,x0+dx*i,y0-i,2,1);P(g,'#ffffff',x0+dx*(n-1),y0-n,2,1)};
  br(x+1,b-s*1.2,1,s*.6|0);br(x-2,b-s*1.4,-1,s*.55|0);br(x+1,b-s*1.75,1,s*.45|0);br(x-2,b-s*1.9,-1,s*.4|0);P(g,c,x-1,b-s*2-4,2,4);P(g,'#ffffff',x-1,b-s*2-5,2,1);
  br(x+1+Math.round(s*.35),b-s*1.2-Math.round(s*.35),-1,3);br(x-2-Math.round(s*.3),b-s*1.4-Math.round(s*.3),1,3)};
 repX(T,92,x=>tree(x,20),46);repX(T,92,x=>{bush(g,x,hz-8,8,['#5f8f70','#77a886','#ffffff']);bush(g,x+9,hz-6,6,['#5f8f70','#77a886'])},4);   // 늘푸른 덤불(위에 눈)
 // 낮은 울타리 · 벤치(눈 조금) · 가로등 · 팻말
 P(g,'#a07a5a',0,hz-9,W,2);repX(T,10,x=>{P(g,'#a07a5a',x,hz-12,2,12);P(g,'#ffffff',x,hz-13,2,1)});
 const bx=vx+38;P(g,O,bx,hz-12,24,3);P(g,'#c48a4a',bx+1,hz-11,22,1);P(g,'#ffffff',bx+3,hz-13,9,1);P(g,O,bx,hz-18,24,2);P(g,'#c48a4a',bx+1,hz-18,22,1);P(g,O,bx+2,hz-9,2,9);P(g,O,bx+20,hz-9,2,9);
 const lx=vx-44;P(g,'#5a7a6a',lx,hz-46,2,46);box(g,'#5a7a6a','#fff1b0',lx-3,hz-53,8,7);P(g,'#5a7a6a',lx-4,hz-54,10,1);P(g,'#ffffff',lx-3,hz-55,8,1);
 const sw=txtW('こうえん')+6,sx=vx-72-sw/2;P(g,'#8a6450',sx+sw/2-1,hz-10,2,10);box(g,'#6f4e3e','#fbf3e2',sx,hz-21,sw,11);P(g,'#ffffff',sx+1,hz-22,sw-2,1);txt(g,'こうえん',sx+3,hz-12,'#4a7a52');
 floorD(g,T,{base:'#bcc9b0',mid:'#e2d6c0',mw:60,dots:'#acbb9f',edge:'#acbb9f'});
 if(T.dp)for(let y=T.hz+1;y<T.Hh;y++){const h=Math.round(60*sAt(T,y));P(g,'#cfc2a8',vx-h,y,1,1);P(g,'#cfc2a8',vx+h-1,y,1,1)}
 for(let i=0;i<14;i++){const y=T.hz+4+((i*97)%Math.max(1,T.Hh-T.hz-8)),s=sAt(T,y),w=Math.round((10+(i*7)%12)*s),x=(i%2?vx+Math.round(70*s)+((i*53)%Math.max(1,Math.round(80*s))):vx-Math.round(70*s)-w-((i*41)%Math.max(1,Math.round(80*s))));P(g,'#e6ede4',x,y,w,Math.max(2,Math.round(4*s)));P(g,'#f4f7fb',x+1,y,Math.max(1,w-2),1)}}   // 길가 잔디 위 남은 눈(길 위는 비움)

const PLACES={
 clinic:{draw:(g,G,o)=>clinic(g,G,o)},
 office:{draw:plOffice,role:'senpai'},temple:{draw:plTemple,role:'guide'},cafe:{draw:plCafe,role:'barista'},station:{draw:plStation,role:'ekiin'},
 konbini:{draw:plKonbini,role:'clerk'},classroom:{draw:plClass,role:'teacher'},restaurant:{draw:plRamen,role:'ramen'},street2:{draw:plPark,role:'neighbor'},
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
 // [12-10] 오늘 밤 대화 곡 상대 8명(장소마다 기본 상대 = PLACES[…].role) — 같은 몸 틀 · 머리 2종(목소리)
 senpai:{hair:{   // 회사 선배: 정장 · 넥타이 / 단발 · 재킷 · 사원증 끈
  male:{top:["............","............"],edit:{2:".khhhhhhhhk.",3:".khhhhhsssk.",9:"..kcuaauck..",10:".kccuaaucck.",11:".kscuaaucsk."},
   pal:{h:'#3b3442',s:'#f0c8a0',e:K,p:'#f2a0a0',c:'#4f5a78',u:'#f6f6f2',a:'#d9534f',d:'#3f4860',b:'#2e2a36'}},
  female:{top:["....kkkk....","..kkhhhhkk.."],edit:{3:".khhhhhhhhk.",4:".khsssssshk.",5:".khessssehk.",6:".khsssssshk.",7:"..khpsspk...",9:"..kcuuuuck..",10:".kccuiiucck.",11:".kscuuuucsk."},
   pal:{h:'#5a3b34',s:'#f3cfae',e:K,p:'#f2a0a0',c:'#6a6f86',u:'#fbf6ee',i:'#4f86d9',d:'#4a4f66',b:'#2e2a36'}}}},
 guide:{hair:{   // 절 안내인: 남색 핫피(흰 깃) / 흰 머리 할아버지 · 올림머리
  male:{top:["............","............"],edit:{2:".kllllllllk.",3:".klllsssllk.",9:"..kaccccak..",10:".kcaccccack.",11:".kscaccacsk."},
   pal:{l:'#d8d6de',h:'#d8d6de',s:'#eec2a0',e:K,p:'#f2a0a0',c:'#3d4f8a',a:'#f6f4ee',d:'#2e3a66',b:'#5a3b2b'}},
  female:{top:["....kkkk....","...khhhhk..."],edit:{3:".khhsssshhk.",9:"..kaccccak..",10:".kcaccccack.",11:".kscaccacsk."},
   pal:{h:'#3b2a32',s:'#f3cfae',e:K,p:'#f2a0a0',c:'#3d4f8a',a:'#f6f4ee',d:'#2e3a66',b:'#5a3b2b'}}}},
 barista:{hair:{   // 카페 점원: 두건 · 흰 셔츠 · 갈색 앞치마
  male:{top:["............","............"],edit:{2:".kmmmmmmmmk.",3:".kmhhsshhmk.",9:"..kcaaaack..",10:".kcaaaaaack.",11:".ksaaaaaask.",12:"..kaaaaaak.."},
   pal:{m:'#7fb08a',h:'#4a3428',s:'#f0c8a0',e:K,p:'#f2a0a0',c:'#fbf7ee',a:'#9a6a46',d:'#4a3f3a',b:'#3b2f2a'}},
  female:{top:["............","............"],edit:{2:".kmmmmmmmmk.",3:".khhsssshhk.",4:".khsssssshk.",5:".khessssehk.",9:"..kcaaaack..",10:".kcaaaaaack.",11:".ksaaaaaask.",12:"..kaaaaaak.."},
   pal:{m:'#7fb08a',h:'#7a4a32',s:'#f6d2b5',e:K,p:'#f2a0a0',c:'#fbf7ee',a:'#9a6a46',d:'#4a3f3a',b:'#3b2f2a'}}}},
 ekiin:{hair:{   // 역무원: 모자(금 휘장) · 남색 제복 · 금 단추 · 흰 장갑
  male:{top:["............","...kkkkkk..."],edit:{0:"..kmmmmmmk..",1:".kmmmyymmmk.",2:"kvvvvvvvvvvk",3:".khsssssshk.",9:"..kcuaauck..",10:".kcccyyccck.",11:".kwccyyccwk."},
   pal:{m:'#3f4a78',y:'#f2c94c',v:'#2b2a40',h:'#3b3442',s:'#f0c8a0',e:K,p:'#f2a0a0',c:'#3f4a78',u:'#f6f6f2',a:'#3f4a78',w:'#ffffff',d:'#33395e',b:'#2b2a36'}},
  female:{top:["............","...kkkkkk..."],edit:{0:"..kmmmmmmk..",1:".kmmmyymmmk.",2:"kvvvvvvvvvvk",3:".khsssssshk.",4:".khsssssshk.",6:".khsssssshk.",7:"..khsssshk..",9:"..kcuaauck..",10:".kcccyyccck.",11:".kwccyyccwk."},
   pal:{m:'#3f4a78',y:'#f2c94c',v:'#2b2a40',h:'#4a3036',s:'#f6d2b5',e:K,p:'#f2a0a0',c:'#3f4a78',u:'#f6f6f2',a:'#e86f5a',w:'#ffffff',d:'#33395e',b:'#2b2a36'}}}},
 clerk:{hair:{   // 편의점 점원: 살구·흰 세로 줄무늬 옷 · 이름표
  male:{top:["............","............"],edit:{9:"..kcuiucck..",10:".kucucucuck.",11:".ksucucucsk."},
   pal:{h:'#4a3a3a',s:'#f0c8a0',e:K,p:'#f2a0a0',c:'#f2a08a',u:'#ffffff',i:'#f2d27a',d:'#4a4f66',b:'#2e2a36'}},
  female:{top:["............","...kkkkkk..."],edit:{4:".khsssssshk.",6:".khsssssshk.",7:"..khsssshk..",9:"..kcuiucck..",10:".kucucucuck.",11:".ksucucucsk."},
   pal:{h:'#6a4a3a',s:'#f6d2b5',e:K,p:'#f2a0a0',c:'#f2a08a',u:'#ffffff',i:'#f2d27a',d:'#4a4f66',b:'#2e2a36'}}}},
 teacher:{hair:{   // 선생님: 안경 · 베이지 카디건 · 넥타이 / 긴 머리 · 분홍 카디건 · 목걸이
  male:{top:["............","............"],edit:{3:".khhhsssshk.",5:".kgegssgegk.",9:"..kcuaauck..",10:".kccuaaucck.",11:".kscuaaucsk."},
   pal:{h:'#4a4453',g:'#a9dcef',s:'#f0c8a0',e:K,p:'#f2a0a0',c:'#d9c49a',u:'#f6f6f2',a:'#5b7fae',d:'#5a5a6a',b:'#3b3442'}},
  female:{top:["....kkkk....","..kkhhhhkk.."],edit:{3:".khhhhhhhhk.",4:".khsssssshk.",5:".khessssehk.",6:".khsssssshk.",7:".khpssssphk.",8:".khkkkkkkhk.",9:".khcuyucchk.",10:".kcccccccck."},
   pal:{h:'#3b2a32',s:'#f3cfae',e:K,p:'#f2a0a0',c:'#f2b8c6',u:'#fbf6ee',y:'#f2c94c',d:'#5a5a6a',b:'#3b3442'}}}},
 ramen:{hair:{   // 라멘 가게 점원: 흰 머리 수건 · 남색 티셔츠 · 빨간 앞치마 끈
  male:{top:["............","...kkkkkk..."],edit:{0:"..kaaaaaak..",1:".kaaaaaaaak.",2:".kaaaaaaaak.",3:".khhsssshhk.",9:"..kcccccck..",10:".kcrccccrck.",11:".ksrrrrrrsk.",12:"..krrrrrrk.."},
   pal:{a:'#f6f4ee',h:'#3b3442',s:'#e9b890',e:K,p:'#f2a0a0',c:'#3f4660',r:'#c9493c',d:'#3b3442',b:'#2b2a36'}},
  female:{top:["............","...kkkkkk..."],edit:{0:"..kaaaaaak..",1:".kaaaaaaaak.",2:".kaaaaaaaak.",3:".khhsssshhk.",4:".khsssssshk.",6:".khsssssshk.",10:".kcrccccrck.",11:".ksrrrrrrsk.",12:"..krrrrrrk.."},
   pal:{a:'#f6f4ee',h:'#4a3036',s:'#f6d2b5',e:K,p:'#f2a0a0',c:'#3f4660',r:'#c9493c',d:'#3b3442',b:'#2b2a36'}}}},
 neighbor:{hair:{   // 이웃(겨울 공원): 털모자 · 빨간 목도리 · 초록 겉옷 / 베레모 · 베이지 코트 · 목도리
  male:{top:["....kkkk....","..kmymymyk.."],edit:{0:".kmmmmmmmmk.",1:".kyyyyyyyyk.",2:".khhhhhhhhk.",8:"..kaaaaaak..",9:"..kaaaacck..",10:".kccaacccck.",11:".kscaacccsk."},
   pal:{m:'#5b7fae',y:'#f6f4ee',h:'#4a3a3a',s:'#f0c8a0',e:K,p:'#f2a0a0',c:'#6a9a7a',a:'#d94b4b',d:'#4a4f66',b:'#5a3b2b'}},
  female:{top:["...kkkkkk...","..kmmmmmmkk."],edit:{0:".kmmmmmmmmmk",1:".khhhhhhhhk.",4:".khsssssshk.",6:".khsssssshk.",8:"..kaaaaaak..",9:"..kaaaacck..",10:".kccaacccck.",11:".kscaacccsk."},
   pal:{m:'#a0526a',h:'#5a3b34',s:'#f6d2b5',e:K,p:'#f2a0a0',c:'#d9c49a',a:'#e8a03a',d:'#5a4a42',b:'#5a3b2b'}}}},
};
const ID_MAP={'duo-byouin':{place:'clinic',partner:'doctor'},'duo-denwa':{place:'phone',partner:'friend'},
 // [12-10] 오늘 밤 대화 곡(곡이 아직 데이터에 없어도 먼저 넣어 둠) — 붙이는 법: '곡 id':{place:'장소'} (상대는 장소 기본 · 바꾸려면 partner:'역할')
 'duo-hiru':{place:'office'},'duo-shashin':{place:'temple'},'duo-cafe':{place:'cafe'},'duo-eki':{place:'station'},'duo-konbini':{place:'konbini'},
 'duo-kyoushitsu':{place:'classroom'},'duo-ramen':{place:'restaurant'},'duo-aisatsu':{place:'street2'}};
// 시험 장치: 주소 꼬리 ?place=cafe(장소 강제 · 상대 = 그 장소 기본) · &partner=teacher(상대 강제) · &pvoice=female(상대 머리)
const QS=typeof location!=='undefined'?location.search:'',QP=k=>(QS.match(new RegExp('[?&]'+k+'=([\\w-]+)'))||[])[1];
const FRIEND={male:['aka','haru','tama','yuki'],female:['yuki','tama','haru','aka']};   // 목소리에 맞는 순서 · 내가 고른 캐릭터는 건너뜀
const TOOLS={racket:{me:{R:'#e4604e',N:'#fff4e0',G:'#8a5a3a'},pt:{R:'#4f86d9',N:'#fff4e0',G:'#8a5a3a'}}};
const PHONE={T:'#3d3a4e',U:'#9be7ff'};

// [12-10] 대화 곡에 장소 꼬리표가 없으면(n5 은행 곡 등) 옛 마주 보기 화면으로 떨어지던 것 — 곡 theme · 대신 넣은 장소(place_stand_in 「party→cafe」) · 대화 곡이면 street2 로 채움
const THEME_PL={shrine:'temple',town:'street2'};
function autoPlace(s){const si=(s.place_stand_in||'').split('→')[1];if(si&&PLACES[si])return si;const t=THEME_PL[s.theme]||s.theme;if(t&&PLACES[t])return t;return s.kind==='duo'||/^duo-/.test(s.id||'')?'street2':null}
function pick(s,char,CH){const m=ID_MAP[s.id]||{},fp=PLACES[QP('place')]?QP('place'):null,place=fp||s.place||m.place||autoPlace(s);if(!place||!PLACES[place])return null;
 const role=(ROLES[QP('partner')]&&QP('partner'))||(fp?null:s.partner||m.partner)||PLACES[place].role;
 const pp=(s.parts||[]).find(q=>q.speaker==='partner')||{},voice=QP('pvoice')==='female'||QP('pvoice')==='male'?QP('pvoice'):pp.voice==='female'?'female':'male';let pt;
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
