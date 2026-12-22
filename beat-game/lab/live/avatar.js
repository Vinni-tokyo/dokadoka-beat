/* 역할 놀이 아바타(시안 A) — 원 안 반신 · 납작한 SVG · viewBox 100×100
   Avatar.svg(who, look, mouth, opt) → '<svg …>' 문자열
     who   : 'me'(학습자) | 'you'(원어민 짝)
     look  : '일상'|'회사'|'가게'|'제복'|'손님'|'의사'|'환자'|'선생님'|'학생' (모르면 '일상')
     mouth : 'shut'(듣기) | 'open'(말하는 중) | 'smile'(다 맞음)
     opt   : {bg:'#2a2a3b', prop:true}  prop:false = 소품 없이(역할 바꿈 때 소품이 날아가는 동안)
   Avatar.prop(look) → 소품만 그린 같은 크기 SVG(투명 바탕 · 날아가는 소품용)
   Avatar.lookOf(roleName) → 꼴 이름(SPEC §2 표 · 없으면 '일상')
   Avatar.LOOKS → 꼴 9가지 배열
   색 금지: 연두 · 보라 · 빨강(테 · 녹음점 뜻) — 옷 · 소품 · 입에 안 씀 */
(function(){
const SK='#f1c8a2',SK2='#d9a982',EYE='#1d1b22',MO='#5a2e2a';
const PERSON={
 me:{hair:'fringe',hc:'#6a4529',shirt:'#4f6488'},   /* 밤색 앞머리 · 남청 옷 */
 you:{hair:'bob',hc:'#3a3431',shirt:'#7a6656'},
 me_m:{hair:'fringe',hc:'#6a4529',shirt:'#4f6488'},me_f:{hair:'bob',hc:'#6a4529',shirt:'#4f6488'},you_m:{hair:'fringe',hc:'#3a3431',shirt:'#7a6656'},you_f:{hair:'bob',hc:'#3a3431',shirt:'#7a6656'}       /* 검은 단발(바탕과 구분되게 살짝 밝힘) · 갈색 옷 */
};
const HAIR={
 fringe:c=>`<path d="M28 45 C25 25 40 17 52 18 C67 19 76 29 72 46 C70 38 66 33 60 31 C52 37 40 38 31 37 C29 39 28 42 28 45Z" fill="${c}"/>`,
 bob:c=>`<path d="M26 60 C21 40 28 18 50 18 C72 18 79 40 74 60 L66 60 C69 47 67 38 62 34 C54 39 42 39 34 34 C31 40 30 48 34 60Z" fill="${c}"/>`
};
/* 소품: shirt = 옷 색을 바꿈(없으면 사람 옷) · body = 몸 위 · head = 머리 위(눈 · 머리 뒤에 그림) */
const P={
 일상:{},
 회사:{shirt:'#f2f2f5',
  body:`<path d="M6 104 C10 82 24 73 40 71 L48 104Z" fill="#363c4b"/><path d="M94 104 C90 82 76 73 60 71 L52 104Z" fill="#363c4b"/><path d="M50 73 L45.5 78.5 L50 99 L54.5 78.5Z" fill="#3f73d6"/>`},
 가게:{shirt:'#6b6b75',
  body:`<path d="M32 80 L68 80 L71 104 L29 104Z" fill="#e8873f"/><path d="M36 80 L42 70 M64 80 L58 70" stroke="#e8873f" stroke-width="3"/><rect x="44" y="87" width="12" height="8" rx="1.5" fill="#b9652b"/>`,
  head:`<path d="M28 39 C27 23 40 17 50 17 C61 17 73 23 72 39 C62 33 38 33 28 39Z" fill="#e8873f"/><path d="M68 30 L80 25 L77 35Z" fill="#c96f2e"/>`},
 제복:{shirt:'#2c3d6e',
  body:`<path d="M43 71 L50 80 L57 71Z" fill="#f2efe8"/><circle cx="40" cy="87" r="2.8" fill="#eac85a"/><circle cx="60" cy="87" r="2.8" fill="#eac85a"/><circle cx="40" cy="97" r="2.8" fill="#eac85a"/><circle cx="60" cy="97" r="2.8" fill="#eac85a"/>`,
  head:`<path d="M29 35 C28 17 72 17 71 35Z" fill="#2c3d6e"/><path d="M26 34 L74 34 L70 41 L30 41Z" fill="#141d3d"/><circle cx="50" cy="26" r="4.2" fill="#eac85a"/>`},
 손님:{
  body:`<path d="M32 73 L72 104" stroke="#8a6440" stroke-width="6" stroke-linecap="round"/><rect x="66" y="88" width="16" height="13" rx="3" fill="#a87a4c"/>`,
  head:`<path d="M31 35 C31 18 69 18 69 35Z" fill="#dcc79c"/><path d="M33 31 C40 29 60 29 67 31 L67 34 L33 34Z" fill="#9c7f55"/><ellipse cx="50" cy="35.5" rx="28" ry="5" fill="#c9b184"/>`},
 의사:{shirt:'#eef1f5',
  body:`<path d="M50 73 L41 104 L59 104Z" fill="#8fb0d8"/><path d="M37 72 C34 87 45 94 50 94 C55 94 66 87 63 72" stroke="#6f7889" stroke-width="3.4" fill="none"/><circle cx="50" cy="94" r="4.6" fill="#aeb6c4" stroke="#6f7889" stroke-width="1.6"/>`,
  head:`<path d="M29 33 Q50 24 71 33" stroke="#6f7889" stroke-width="2.8" fill="none"/><circle cx="50" cy="26" r="7.5" fill="#e6ecf2" stroke="#6f7889" stroke-width="2.2"/><circle cx="50" cy="26" r="2.8" fill="#ffffff"/>`},
 환자:{shirt:'#9cc0e2',
  body:`<g stroke="#6b95c4" stroke-width="3.4"><path d="M28 80 V104"/><path d="M39 73 V104"/><path d="M61 73 V104"/><path d="M72 80 V104"/></g><path d="M44 71 L50 79 L56 71" stroke="#6b95c4" stroke-width="2.6" fill="none"/>`,
  head:`<g transform="rotate(-24 59 31)"><rect x="47" y="26" width="25" height="10" rx="5" fill="#f6e2b8" stroke="#c9a874" stroke-width="1.4"/><rect x="55" y="26" width="9" height="10" fill="#ead2a0"/></g>`},
 선생님:{shirt:'#8b6b4e',
  body:`<path d="M43 71 L50 82 L57 71Z" fill="#f2efe8"/><rect x="57" y="79" width="25" height="18" rx="2" fill="#e8873f"/><path d="M69.5 79 V97" stroke="#b05e1e" stroke-width="2"/>`,
  head:`<g stroke="${EYE}" stroke-width="2.6" fill="#ffffff26"><circle cx="41.5" cy="47.5" r="7"/><circle cx="58.5" cy="47.5" r="7"/></g><path d="M48.5 47 H51.5" stroke="${EYE}" stroke-width="2.4"/>`},
 학생:{shirt:'#2f3f6b',
  body:`<path d="M39 71 L50 81 L61 71 L56.5 70 L50 76 L43.5 70Z" fill="#f2efe8"/><path d="M33 74 L29 104" stroke="#cf8a3c" stroke-width="6" stroke-linecap="round"/><path d="M67 74 L71 104" stroke="#cf8a3c" stroke-width="6" stroke-linecap="round"/>`,
  head:`<g transform="rotate(32 73 33)"><rect x="59" y="30" width="25" height="6" rx="1" fill="#f2c94c" stroke="#a9842a" stroke-width="1.2"/><path d="M84 30 L90 33 L84 36Z" fill="#f4dcae"/><path d="M88.4 32.2 L90 33 L88.4 33.8Z" fill="${EYE}"/></g>`}
};
const LOOKS=Object.keys(P);
const ROLE={회사:'동료 선배 신입 동기 면접관 지원자',가게:'점원 여관 주인',제복:'역무원 접수원',손님:'손님 여행자 관광객',
 의사:'의사',환자:'환자',선생님:'선생님',학생:'학생'};
const R2L={};for(const k in ROLE){(k==='가게'?['점원','여관 주인']:ROLE[k].split(' ')).forEach(n=>R2L[n]=k)}
const MOUTH={
 open:`<ellipse cx="50" cy="58" rx="5" ry="4.2" fill="${MO}"/><ellipse cx="50" cy="59.8" rx="2.8" ry="1.5" fill="#b8736a"/>`,
 smile:`<path d="M43.5 55.5 Q50 62.5 56.5 55.5Z" fill="${MO}"/>`,
 shut:`<path d="M45.5 57 Q50 59.8 54.5 57" stroke="${MO}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`
};
let n=0;
function svg(who,look,mouth,opt){
 opt=opt||{};const ps=PERSON[who]||PERSON.me,p=P[look]||P.일상,id='avc'+(++n),showProp=opt.prop!==false;
 const shirt=(showProp&&p.shirt)||ps.shirt,hair=HAIR[ps.hair](ps.hc);
 return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><clipPath id="${id}"><circle cx="50" cy="50" r="50"/></clipPath></defs><g clip-path="url(#${id})">`
  +`<rect width="100" height="100" fill="${opt.bg||'#2a2a3b'}"/>`
  +`<path d="M6 106 C10 81 27 71 50 71 C73 71 90 81 94 106Z" fill="${shirt}"/>`+(showProp&&p.body||'')
  +`<rect x="44.5" y="60" width="11" height="13" rx="3" fill="${SK2}"/>`
  +`<circle cx="29" cy="47.5" r="4.6" fill="${SK}"/><circle cx="71" cy="47.5" r="4.6" fill="${SK}"/><circle cx="50" cy="45" r="21.5" fill="${SK}"/>`
  +hair
  +`<circle cx="42" cy="48" r="2.9" fill="${EYE}"/><circle cx="58" cy="48" r="2.9" fill="${EYE}"/>`+(MOUTH[mouth]||MOUTH.shut)
  +(showProp&&p.head||'')+`</g></svg>`;
}
function prop(look){const p=P[look]||P.일상;
 return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${p.body||''}${p.head||''}</svg>`}
function lookOf(name){return R2L[String(name||'').trim()]||'일상'}
window.Avatar={svg,prop,lookOf,LOOKS};
})();
