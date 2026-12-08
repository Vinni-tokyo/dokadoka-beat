// episode/ep.js — 에피소드 「일본 첫 주」 자료 (EPISODE_FLOW_SPEC_2026-12-09 §4 표 · 대본 episode_narration_n5-duo.json 을 옮김 · 웹 세션)
// 컷: id · len(정한 길이 초) · place(scene_art 장소 · null = 클로즈업 바탕만) · crop(left|right|none|close) · tint(eve) · wind · shake(전화 울림) · bob[도트,Hz]
//     me/pt: {pose, x(도트 · 없으면 기본 자리), show:false} · phone(전화 들기 덧씌움) · lines: 나레이션(narr = episode/narr/<이름>.mp3) / 대사(ja · src word:<id> | song:<곡>:seg0 | none)
//     variant(s|f): 마무리 갈래에서만 · 짧은 판 = short 칸
window.EP_DATA={set:'n5-duo',series_ko:'일본 첫 주',
 eps:[
 {n:1,song:'duo-denwa',title:'늦을 때 전화',pt:'friend',next:'병원에서',
  cuts:[
   {id:'e1c1',g:'intro',len:8,place:'phone',crop:'left',title:true,bob:[2,2],me:{pose:'idleR',x:70},
    lines:[{sp:'narr',ko:'일본에 온 지 사흘째 아침. 열 시 약속인데, 벌써 열 시 오 분!',narr:'e1c1_1'},{sp:'me',ja:'遅れる！',ko:'늦겠다!',src:'word:okureru'}]},
   {id:'e1c2',g:'intro',len:7,place:'phone',crop:'none',phone:true,shake:true,me:{pose:'idleR'},pt:{pose:'idle'},
    lines:[{sp:'narr',ko:'그때 친구의 전화. 뭐라고 하는 걸까요?',narr:'e1c2_1'},{sp:'pt',ja:'もしもし、今どこですか',ko:'(무슨 뜻일까?)',src:'song:duo-denwa:seg0'}],
    short:{len:4,title:true,lines:[{sp:'pt',ja:'もしもし、今どこですか',ko:'여보세요, 지금 어디예요?',src:'song:duo-denwa:seg0'}]}},
   {id:'e1c3',g:'bridge',len:9,place:'phone',crop:'none',phone:true,chips:true,me:{pose:'idleR'},pt:{pose:'idle'},
    lines:[{sp:'pt',ja:'もしもし、今どこですか',ko:'여보세요, 지금 어디예요?',src:'song:duo-denwa:seg0'},{sp:'narr',ko:'이제 들리죠? 어디냐고 묻네요. 조금 늦는다고 말해 봐요.',narr:'e1c3_2'},{sp:'me',ja:'すみません、少し遅れます',ko:'죄송해요, 조금 늦어요',src:'none'}],
    short:{len:3,lines:[{sp:'me',ja:'すみません、少し遅れます',ko:'죄송해요, 조금 늦어요',src:'none'}]}},
   {id:'e1c4',g:'end',len:9,place:'phone',crop:'right',me:{pose:{s:'bow',f:'tilt'},x:196},pt:{pose:{s:'nod',f:'idle'}},hop:'s',
    lines:[{sp:'narr',v:'s',ko:'숨은 찼지만 말이 통했어요. 친구가 괜찮다며 웃어요.',narr:'e1c4_1_s'},{sp:'narr',v:'f',ko:'조금 엇갈렸지만 친구는 기다려 줬어요. 한 번 더 말해 볼까요?',narr:'e1c4_1_f'},{sp:'pt',ja:'大丈夫',ko:'괜찮아',src:'word:daijoubu'}],
    short:{len:3,lines:[{sp:'pt',ja:'大丈夫',ko:'괜찮아',src:'none'}]}},
   {id:'e1c5',g:'end',len:7,place:'phone',crop:'left',tint:'eve',wind:true,fadeEnd:true,me:{pose:'tilt',x:70},next:true,
    lines:[{sp:'narr',ko:'찬 바람 속을 달려서일까요? 다음 날, 목이 따끔해요.',narr:'e1c5_1'},{sp:'me',ja:'のど',ko:'목이…',src:'word:nodo'}],
    short:{len:2,lines:[{sp:'me',ja:'のど',ko:'목이…',src:'none'}]}}]},
 {n:2,song:'duo-byouin',title:'병원에서',pt:'doctor',next:null,
  cuts:[
   {id:'e2c1',g:'intro',len:8,place:null,crop:'close',bg:'#f6e3c4',title:true,bob:[1,.5],me:{pose:'tilt'},
    lines:[{sp:'narr',ko:'다음 날 아침, 침을 삼킬 때마다 목이 아파요. 병원에 가 봐야겠어요.',narr:'e2c1_1'},{sp:'me',ja:'痛い…',ko:'아파…',src:'word:itai'}]},
   {id:'e2c2',g:'intro',len:7,place:'clinic',crop:'none',me:{pose:'idleR'},pt:{pose:'idle'},
    lines:[{sp:'narr',ko:'의사 선생님이 물어요. 무슨 말일까요?',narr:'e2c2_1'},{sp:'pt',ja:'今日は、どうしましたか',ko:'(무슨 뜻일까?)',src:'song:duo-byouin:seg0'}],
    short:{len:4,title:true,lines:[{sp:'pt',ja:'今日は、どうしましたか',ko:'오늘은 어디가 안 좋으세요?',src:'song:duo-byouin:seg0'}]}},
   {id:'e2c3',g:'bridge',len:9,place:'clinic',crop:'none',chips:true,me:{pose:'idleR'},pt:{pose:'idle'},
    lines:[{sp:'pt',ja:'今日は、どうしましたか',ko:'오늘은 어디가 안 좋으세요?',src:'song:duo-byouin:seg0'},{sp:'narr',ko:'어디가 안 좋냐고 묻네요. 어제부터 목이 아프다고 말해 봐요.',narr:'e2c3_2'},{sp:'me',ja:'昨日から、のどが痛いんです',ko:'어제부터 목이 아파서요',src:'none'}],
    short:{len:3,lines:[{sp:'me',ja:'昨日から、のどが痛いんです',ko:'어제부터 목이 아파서요',src:'none'}]}},
   {id:'e2c4',g:'end',len:8,place:'clinic',crop:'none',me:{pose:{s:'bow',f:'tilt'}},pt:{pose:{s:'nod',f:'idle'}},bigChip:'薬',
    lines:[{sp:'narr',v:'s',ko:'또박또박 잘 말했어요. 약을 받았으니 금방 나을 거예요.',narr:'e2c4_1_s'},{sp:'narr',v:'f',ko:'조금 더듬었지만 선생님은 알아들으셨어요. 한 번 더 말해 볼까요?',narr:'e2c4_1_f'},{sp:'pt',ja:'薬',ko:'약',src:'word:kusuri'}],
    short:{len:3,lines:[{sp:'pt',ja:'薬',ko:'약',src:'none'}]}},
   {id:'e2c5',g:'end',len:8,place:null,crop:'close',bg:'#e9b48a',tint:'eve',phone:true,shake:true,me:{pose:'idleR'},next:true,
    lines:[{sp:'narr',ko:'저녁에 친구의 전화. 이 말, 이제 들리죠? 다음 이야기도 곧 만나요.',narr:'e2c5_1'},{sp:'pt',ja:'もしもし',ko:'여보세요',src:'word:moshimoshi'}],
    short:{len:2,lines:[{sp:'pt',ja:'もしもし',ko:'여보세요',src:'none'}]}}]}
 ]};
