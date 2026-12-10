// critters.js — 랠리 화면에 지나가는 자연 오브제(dokabeat-pixel-artist · 12-10). 모두 코드로 찍는 도트(외부 그림 0).
// 계약: window.CRITTERS = { draw(g, kind, frame, x, footY, scale, dir), frames:{kind:수}, size:{kind:[w,h]}, names:{kind:[…]} }
//  - 그림 결은 stage.html 의 개구리(FROGART)와 같음: 격자 문자열 · 외곽선 #2b1d2e · 2~3단 명암 · 오른쪽 보기가 기본.
//  - x = 가로 가운데, footY = 발 줄(그림 상자 맨 아래). scale = 그림 한 칸의 무대 도트 수(개구리와 같은 2 권장 = 폰 390 폭에서 한 칸 3.25px).
//  - dir = +1 오른쪽 보기 · −1 왼쪽 보기(좌우 뒤집기). 한 kind 의 모든 프레임은 같은 상자(size) 안에 발 줄을 맞춰 찍혀 있어 바꿔 끼워도 안 튐.
//  - frame = 숫자면 되풀이(loop) 목록의 몇 번째(나머지 셈이라 계속 더해도 됨) · 글자면 아래 이름. frames[kind] = 되풀이 목록 길이.
//  - 프레임은 처음 한 번 작은 캔버스에 찍어 두고(캐시) drawImage 한 번으로 그림.
//
// kind별 프레임 (되풀이 = 숫자 0,1,2…로 부르는 순서)
//  bird 참새      되풀이 fly0 fly1 fly2 fly1(날갯짓: 위 · 가운데 · 아래) · 'hit' 'hit2' = 맞음: 두 날개 퍼덕 + 깃털 2개(hit→hit2 번갈아 = 깃털이 퍼짐)
//                 'feather' = 깃털 한 장(따로 흩뿌릴 때) · 'sit' = 앉은 자세(내려앉아 쉴 때)
//  cat 고양이     되풀이 sneak0~3(살금살금 · 몸 낮춤 · 꼬리 낮게) · 'jump' = 놀라 펄쩍(털 쭈뼛 · 꼬리 부풂) · 'strut0'~'strut3' = 꼬리 세운 걸음(으쓱)
//  dog 강아지     되풀이 trot0~3(종종걸음) · 'front' 'back' = 제자리 한 바퀴용(옆 trot0 → back → 옆 dir 뒤집기 → front → 옆) · 'wag0' 'wag1' = 서서 꼬리 흔들기
//  sakura 벚꽃잎  되풀이 p0 p1 p2 p1(앞면 · 기울어짐 · 옆으로 섬 = 흔들리며 떨어짐) · 작게(5×4) 여러 장 흩뿌리기용 · 프레임을 장마다 어긋나게 쓰면 자연스러움
//  leaf 나뭇잎    되풀이 g0 g1 g2 g1(초록) · 'o0' 'o1' 'o2' = 주황(가을) — 주황 되풀이는 'o'+[0,1,2,1][n%4]
//  butterfly 나비 되풀이 b0 b1 b2 b1(날개 활짝 · 반 · 접힘)
//  frog2 지나가는 개구리  0 웅크림 · 1 도약 · 2 공중 — stage.html 개구리(fm 0·1·2)와 같은 뜻 · 같은 눌림(웅크림 1.12×0.85 · 도약 0.92×1.12)을 draw 가 넣음
//                 미끼 개구리(초록 12×8)와 구분: 몸 10×7 로 작게 · 청록 · 빨간 머리띠(매듭 끈이 뒤로)
(function(){
'use strict';
const K='#2b1d2e';

// ── 팔레트 ──
const PAL={
 bird:{k:K,d:'#8a5236',b:'#c98b5a',s:'#6e4630',c:'#f7e9cf',w:'#ffffff',y:'#f2b34a',p:'#ff9ab0',f:'#e8c49a'},
 cat:{k:K,o:'#f2a65a',s:'#d07c34',l:'#fff1dc',p:'#ff9ab0',w:'#ffffff'},
 dog:{k:K,t:'#e8b673',d:'#b07842',l:'#fff4e2',n:K,p:'#ff9ab0',r:'#e4604e',y:'#ffe066',w:'#ffffff'},
 sakura:{k:'#9a3d62',p:'#ffb3c8',l:'#ffe3ec',d:'#f08aa8'},
 leaf:{k:'#2f5a34',g:'#6cc25a',l:'#b6e68a',v:'#3f8a44'},
 leafO:{k:'#7a3a1e',g:'#f2953e',l:'#ffd27a',v:'#c4602a'},
 butterfly:{k:K,y:'#ffe066',o:'#f59a3a',w:'#ffffff',b:'#4a3a5a'},
 frog2:{k:K,g:'#3fb8a8',l:'#c4f0e0',w:'#ffffff',b:K,p:'#ff9ab0',r:'#ef5a5a',R:'#ffb0a0'},
};

// ── 격자 ── (. = 빈칸)
// 참새 몸(날개 없음 · 15×9) + 날개 덧그림(몸 좌표)
const BIRD_BODY=[
 "........kkkk...",
 ".......kddddk..",
 "...kkkkddwkddk.",
 "..kbbbbbcccccyk",
 ".kbbbbbccpccck.",
 "kkbbbbcccccck..",
 "..kkcccccccck..",
 "....kkkkkkkk...",
 ".......k..k...."];
const W_UP=[ // 날개 위(뿌리 = 등)
 "kkk.....",
 "kbbk....",
 "ksbbk...",
 ".ksbbk..",
 "..ksbbk.",
 "...kbbbk"];
const W_MID=[
 "kkkkkkk.",
 "ksssbbbk",
 ".kkkkkk."];
const W_DN=[
 "kkkkkk",
 "kbbbsk",
 ".kbbsk",
 "..kbsk",
 "...kk."];
const FEATHER=[
 "..kk",
 ".kfk",
 "kfk.",
 "kk.."];
const BIRD_SIT=[ // 앉음(날개 접힘)
 "........kkkk...",
 ".......kddddk..",
 "...kkkkddwkddk.",
 "..kbbsbbcccccyk",
 ".kbbsbsbccpcck.",
 "kkbsbsbccccck..",
 "..kkkkcccccck..",
 "....kkkkkkkk...",
 "......kyk.kyk.."];

// 고양이(오른쪽 보기 · 16칸) — 머리 크게(2등신 느낌) · 몸 짧게
const CAT_HEAD=[ // 머리(7칸) · 귀 2줄 포함
 ".k...k.",
 "kpkkkpk",
 "koooook",
 "kokokok",
 "kplklpk",
 "kollllk",
 ".kkkkk."];
const CAT_SNEAK=[ // 몸(낮게 · 꼬리 뒤로 낮게 뻗고 끝만 살짝 위)
 "kk.........",
 "kok.kkkkkk.",
 ".kokoososok",
 "..kooooooook",
 "..klllllllk."];
const CAT_LEGS=[ // 다리 2줄(살금 걸음 4장)
 ["..kokok.kokok","..kkkkk.kkkkk"],
 [".kok.kokok.kok",".kk..kkkk..kk."],
 ["..kokok.kokok","..kkkkk.kkkkk"],
 ["...kokkok.kokkok"," ..kk.kk...kk.kk"].map(r=>r.slice(1))];
const CAT_UP=[ // 꼬리 세운 몸
 "kk.........",
 "kok........",
 ".kok.......",
 ".kok.kkkkk.",
 "..kkoosossk",
 "..kooooooook",
 "..klllllllk."];
const CAT_JUMP=[ // 놀라 펄쩍: 등 동그랗게 · 털 쭈뼛 · 꼬리 부풂 · 네 발 쭉(머리는 CAT_HEAD + 놀란 입)
 "k.k..k.k.k..",
 "kokk.kokokk.",
 "koook.oooook",
 ".kook.oososok",
 ".kookkooooooook",
 "..kooooooooook",
 "..kolllllllk..",
 ".kok......kok.",
 "kok........kok",
 "kk..........kk"];
const CAT_OH=["kplklpk","kolplok"];   // 놀란 입(혀 살짝)

// 강아지(오른쪽 보기 · 18칸) — 처진 귀 · 둥근 주둥이 · 빨간 목줄
const DOG_HEAD=[
 "..kkkkk..",
 ".ktttttk.",
 "kddttkttk",
 "kddtttllk".slice(0,9)+"k",
 "kddttllnk",
 ".kktpllk.",
 "...kkkk.."];
const DOG_BODY=[
 "kktttttttk",
 "kttttttttrk",
 ".ktttttttyk",
 ".klllllllk."];
const DOG_TAIL=[["k.","kk","ktk",".kk"],[".kk","ktk","kk.","k.."]];   // 꼬리 위 · 꼬리 옆(흔들기)
const DOG_LEGS=[
 [".kok.kokok.kok",".kk..kkkk..kk."],
 ["..kokok..kokok","..kkkkk..kkkkk"],
 [".kok.kokok.kok",".kk..kkkk..kk."].map(r=>'.'+r.slice(0,-1)),
 ["..kokok..kokok","..kkkkk..kkkkk"].map(r=>r.slice(1)+'.')];
const DOG_FRONT=[
 "...kkkkkk...",
 "..kttttttk..",
 ".kdttttttdk.",
 "kddkttttkddk",
 "kdktllllktdk".slice(0,12),
 ".kktlnnltkk.",
 "...ktllpk...".replace('ktllpk','kllllk'),
 "..kkrryrrkk.",
 "..ktllllltk.".slice(0,12),
 "..ktllllltk.",
 "..kokk.kkok.",
 "..kk.....kk."];
const DOG_BACK=[
 "...kkkkkk...",
 "..kttttttk..",
 ".kdttttttdk.",
 "kddttttttddk",
 "kdkttttttkdk",
 ".kkttttttkk.",
 "...kttttk...",
 "..kkrrrrkk..",
 "..kttttttk..",
 "..ktttkttk..",
 "..kokk.kok..",
 "..kk....kk.."];

// 벚꽃잎 5×4 · 나뭇잎 6×5
const SAKURA=[
 [".kk.k",
  "kplpk",
  "kpppk",
  ".kkk."],
 ["..kk.",
  ".kplk",
  "kppk.",
  "kkk.."],
 [".....",
  "kkkk.",
  "kpdpk",
  ".kkkk"]];
const LEAF=[
 ["...kkk",
  "..kglk",
  ".kgvgk",
  "kgvgk.",
  "kvkk.."],
 ["..kk..",
  ".kglk.",
  ".kvgk.",
  ".kgvk.",
  "..kk..",
  "...k.."],
 ["......",
  ".kkkk.",
  "kglvgk",
  ".kkkkv",
  "......"]];

// 나비 9×7(옆에서 본 날개 · 몸은 가운데 세로)
const BUTTER=[
 ["kk.....kk",
  "kyk.k.kyk",
  "kyokbkoyk",
  ".kykbkyk.",
  ".kokbkok.",
  "..kk.kk..",
  "........."],
 [".........",
  ".kk.k.kk.",
  ".kyokoyk.",
  "..kykyk..",
  "..kobok..",
  "...kbk...",
  "........."],
 ["....k....",
  "...kyk...",
  "...kok...",
  "...kyk...",
  "...kbk...",
  "....k....",
  "........."]];

// 지나가는 개구리(머리띠) — stage.html FROGART 의 세 자세를 10칸 폭으로 줄임
const FROG2=[
 ["......kk..",
  "...Rkkwbk.",
  ".kkkkrrrrk",
  "kgggggggpk",
  "kglllllkk.",
  "kggkkkkgk.",
  ".kk...kk.."],
 ["........kk..",
  ".....Rkkwbk.",
  "....kkkrrrrk",
  "...kgggggpk.",
  "..kglllllk..",
  ".kgllkkkgk..",
  "kgk.kk..kgk.",
  "kk.......kk."],
 ["......kk..",
  "..Rkkkwbk.",
  ".kkkkrrrrk",
  "kgggggggpk",
  "kglllllkk.",
  ".kgkkkkgk.",
  "..kk..kk.."]];

// ── 짜 맞추기 ──
const blank=(w,h)=>Array.from({length:h},()=>'.'.repeat(w));
function put(A,B,dx,dy){const R=A.map(r=>[...r]);B.forEach((r,j)=>[...r].forEach((c,i)=>{const y=j+dy,x=i+dx;if(c!=='.'&&c!==' '&&R[y]&&x>=0&&x<R[y].length)R[y][x]=c}));return R.map(r=>r.join(''))}
const box=(w,h,parts)=>parts.reduce((A,[B,dx,dy])=>put(A,B,dx,dy),blank(w,h));

// 참새 상자 19×14 · 몸은 (2,3)
const bird=(...more)=>box(19,14,[[BIRD_BODY,2,3],...more]);
const SQUINT=[".kk."];   // 맞으면 눈 질끈(아프지 않게 · 깜짝)
const BEAK_OPEN=["y","yk"];
const FR={
 bird:{
  fly0:bird([W_UP,2,0]),
  fly1:bird([W_MID,3,5]),
  fly2:bird([W_DN,5,6]),
  hit:bird([W_UP,3,0],[W_UP,7,0],[SQUINT,10,5],[BEAK_OPEN,15,6],[FEATHER,0,7],[FEATHER,14,0]),
  hit2:bird([W_UP.slice(1),3,1],[W_UP.slice(1),7,1],[SQUINT,10,5],[BEAK_OPEN,15,6],[FEATHER,0,10],[FEATHER,15,1]),
  feather:box(19,14,[[FEATHER,8,10]]),
  sit:box(19,14,[[BIRD_SIT,2,5]]),
 },
 cat:{},dog:{},sakura:{},leaf:{},butterfly:{},frog2:{},
};
// 고양이 상자 17×12 · 머리 (9,0~1) · 몸 (2,·) · 다리 맨 아래 2줄
for(let i=0;i<4;i++){const b=i%2;FR.cat['sneak'+i]=box(17,12,[[CAT_SNEAK,0,5+b],[CAT_LEGS[i],0,10],[CAT_HEAD,9,2+b]])}
for(let i=0;i<4;i++){const b=i%2;FR.cat['strut'+i]=box(17,12,[[CAT_UP,0,3+b],[CAT_LEGS[i],0,10],[CAT_HEAD,9,b]])}
FR.cat.jump=box(17,12,[[CAT_JUMP,0,2],[CAT_HEAD,9,0],[CAT_OH,9,4]]);
// 강아지 상자 18×12
for(let i=0;i<4;i++){const b=i%2;FR.dog['trot'+i]=box(18,12,[[DOG_TAIL[b],0,3+b],[DOG_BODY,2,6+b],[DOG_LEGS[i],1,10],[DOG_HEAD,8,1+b]])}
FR.dog.wag0=box(18,12,[[DOG_TAIL[0],0,3],[DOG_BODY,2,6],[DOG_LEGS[1],1,10],[DOG_HEAD,8,1]]);
FR.dog.wag1=box(18,12,[[DOG_TAIL[1],0,4],[DOG_BODY,2,6],[DOG_LEGS[1],1,10],[DOG_HEAD,8,1]]);
FR.dog.front=box(18,12,[[DOG_FRONT,3,0]]);
FR.dog.back=box(18,12,[[DOG_BACK,3,0]]);
SAKURA.forEach((A,i)=>FR.sakura['p'+i]=A);
LEAF.forEach((A,i)=>{FR.leaf['g'+i]=box(6,6,[[A,0,0]]);FR.leaf['o'+i]=box(6,6,[[A,0,0]])});
BUTTER.forEach((A,i)=>FR.butterfly['b'+i]=A);
FROG2.forEach((A,i)=>FR.frog2[i]=box(12,8,[[A,i===1?0:1,i===1?0:1]]));

const LOOP={bird:['fly0','fly1','fly2','fly1'],cat:['sneak0','sneak1','sneak2','sneak3'],dog:['trot0','trot1','trot2','trot3'],
 sakura:['p0','p1','p2','p1'],leaf:['g0','g1','g2','g1'],butterfly:['b0','b1','b2','b1'],frog2:['0','1','2']};
const palOf=(kind,name)=>kind==='leaf'&&name[0]==='o'?PAL.leafO:PAL[kind];

const CACHE={};
function sprite(kind,name){const key=kind+':'+name;if(CACHE[key])return CACHE[key];const A=FR[kind]&&FR[kind][name];if(!A)return null;
 const P=palOf(kind,name),w=Math.max(...A.map(r=>r.length)),h=A.length,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
 A.forEach((r,j)=>[...r].forEach((ch,i)=>{if(ch!=='.'&&ch!==' '&&P[ch]){x.fillStyle=P[ch];x.fillRect(i,j,1,1)}}));return CACHE[key]={c,w,h}}

const SQ={0:[1.12,.85],1:[.92,1.12]};   // frog2: stage.html 개구리와 같은 눌림
function draw(g,kind,frame,x,footY,scale,dir){const L=LOOP[kind];if(!L)return;
 const name=typeof frame==='number'?L[((Math.floor(frame)%L.length)+L.length)%L.length]:String(frame),S=sprite(kind,name);if(!S)return;
 const sc=scale||2,d=dir<0?-1:1,q=kind==='frog2'&&SQ[name]||[1,1];
 g.save();g.imageSmoothingEnabled=false;g.translate(Math.round(x),Math.round(footY));g.scale(d*sc*q[0],sc*q[1]);g.drawImage(S.c,-S.w/2,-S.h);g.restore()}

const size={},frames={},names={};
for(const k in LOOP){const n=Object.keys(FR[k]);names[k]=n;frames[k]=LOOP[k].length;
 size[k]=[Math.max(...n.map(m=>Math.max(...FR[k][m].map(r=>r.length)))),Math.max(...n.map(m=>FR[k][m].length))]}
window.CRITTERS={draw,frames,size,names,_grid:FR};
})();
