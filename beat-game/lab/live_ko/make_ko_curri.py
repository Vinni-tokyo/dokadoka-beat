#!/usr/bin/env python3
"""한국어판 권 · 장 목록(ko_curri.json) 만들기 — 2026-12-24 dokabeat-game-engineer
읽기: 이 폴더 ko_ch*.json(표현 담당 · 장 하나 = 파일 하나 · 1장 = ko_ch1.json) · ko_story_1.json · ko_story_2.json(이야기 글 · 있으면).
쓰기: ko_curri.json = {v, vols:[{vol, name_ja, name_ko, chs:[{n, id, file, name_ja, name_ko, ks, ready, story{hook,open,close,next}, before, after, who}]}]}
 · 이야기 파일 꼴 = lab/live/story.js 의 LIVE_STORY 를 JSON 으로: ch{장id:{img,hook,open[],close,next}} · before · after · who{문장 열쇠:상대 이름}(장 파일 칸보다 먼저) · vol<권>.open = 권 첫머리
 · 장 이름은 장 파일 chapter.name_ja/name_ko 가 먼저(뼈대 표는 파일이 없을 때만) · chapter.pat = 장 문형 축
 · 장 순서 · 권 나눔 = 뼈대(KO_CURRI_FRAME_2026-12-24 · 1권 1~8장 · 2권 9~17장). 아직 파일이 없는 장도 이름만 넣음(ready:false → 화면에서 準備中).
 · ready = 1장은 늘 참 · 그 밖은 파일 _note 의 "ready": true(또는 맨 위 "ready": true) — 다 쓴 장만 엶.
 · 곡이 있는지는 여기서 안 봄: 화면이 drill_ko.json(작곡 담당)을 읽어 곡 있는 쌍만 엶 → 곡이 들어오면 이 스크립트를 다시 안 돌려도 열림.
 · 이야기 = ko_story_<권>.json 에서 그 장(열쇠 K<n> · <n> · ch<n> · chapters[] 의 id/n 이 맞는 것) → 없으면 장 파일 chapter.story_ja.
실행: python3 make_ko_curri.py  (이 폴더에서 · 장 파일이 늘 때마다)"""
import json, os, re, glob
H = os.path.dirname(os.path.abspath(__file__))
FRAME = [  # (장, 권, 일본어 이름 · 임시, 한국어 이름)
    (1, 1, 'コンビニのレジ', '편의점 계산대'), (2, 1, '食堂 · 注文する', '식당 · 주문'), (3, 1, '地下鉄 · 道をたずねる', '지하철 · 길 묻기'),
    (4, 1, '初出勤 · あいさつと自己紹介', '첫 출근 · 인사와 자기소개'), (5, 1, '下宿の朝', '하숙집 아침'), (6, 1, 'かぜをひいた日 · 薬局', '감기 든 날 · 약국'),
    (7, 1, '会食 · 一杯の約束', '회식 · 한잔 약속'), (8, 1, 'ソヨンと過ごした土曜日', '서연과 보낸 토요일'),
    (9, 2, '病院 · 休みの連絡', '병원 · 쉬는 날 연락'), (10, 2, '韓国語が上達 · 語学堂', '한국어가 늘어요 · 어학당'), (11, 2, '服を買いに · 比べる · 交換', '옷 사러 간 날'),
    (12, 2, 'うっかりした日 · おわび', '깜빡한 날 · 사과'), (13, 2, '聞いた話を伝える', '들은 소식 전하기'), (14, 2, '釜山旅行の計画', '부산 여행 계획'),
    (15, 2, '部屋さがし · 不動産屋', '집 구하기 · 부동산'), (16, 2, '銀行 · 外国人登録', '은행 · 외국인 등록'), (17, 2, '新しいチームの最初の週', '새 팀 첫 주')]
VOLS = {1: ('1巻 · ソウル最初の月', '1권 · 서울 첫 달'), 2: ('2巻 · ソウルの暮らし', '2권 · 서울 생활')}


def load(p):
    with open(p, encoding='utf-8') as f:
        return json.load(f)


files = {}
for p in glob.glob(os.path.join(H, 'ko_ch*.json')):
    m = re.fullmatch(r'ko_ch0*(\d+)\.json', os.path.basename(p))
    if m:
        files[int(m.group(1))] = p
stories = {v: load(os.path.join(H, f'ko_story_{v}.json')) for v in (1, 2) if os.path.exists(os.path.join(H, f'ko_story_{v}.json'))}


def story_of(v, n, cid, chap):
    s = stories.get(v)
    if isinstance(s, dict):
        for k in (cid, f'K{n}', str(n), f'ch{n}'):
            for box in (s, s.get('ch') or {}, s.get('chapters') if isinstance(s.get('chapters'), dict) else {}):
                if isinstance(box, dict) and isinstance(box.get(k), dict):
                    return box[k]
        for c in s.get('chapters') if isinstance(s.get('chapters'), list) else []:
            if isinstance(c, dict) and (c.get('id') == cid or c.get('n') == n):
                return c
    return chap.get('story_ja') or {}


def is_ready(n, j):
    if n == 1:
        return True
    nt = j.get('_note')
    return bool(j.get('ready') is True or (isinstance(nt, dict) and nt.get('ready') is True))


vols = []
for v in (1, 2):
    chs = []
    for n, vv, ja, ko in FRAME:
        if vv != v:
            continue
        c = {'n': n, 'id': f'K{n}', 'file': '', 'name_ja': ja, 'name_ko': ko, 'ks': [], 'ready': False, 'story': {}, 'before': {}, 'after': {}, 'who': {}}
        if n in files:
            j = load(files[n])
            ch = j.get('chapter') or {}
            ks = [k for k in (ch.get('ks') or list((j.get('items') or {}).keys())) if k in (j.get('items') or {})]
            st = story_of(v, n, ch.get('id') or c['id'], ch)
            sv = stories.get(v) if isinstance(stories.get(v), dict) else {}
            pick = lambda f: {k: x for k, x in {**(ch.get(f) or {}), **(sv.get(f) or {})}.items() if k in ks and x}   # 이야기 파일이 장 파일보다 먼저
            who = {k: (sv.get('who') or {}).get(k) or (j['items'][k].get('who_ja') or '') for k in ks}
            c.update(file=os.path.basename(files[n]), name_ja=ch.get('name_ja') or ja, name_ko=ch.get('name_ko') or ko, ks=ks, ready=is_ready(n, j) and bool(ks),
                     story={k: st.get(k) for k in ('hook', 'open', 'close', 'next') if st.get(k)}, before=pick('before'), after=pick('after'), who=who, pat=ch.get('pat') or None)
        chs.append(c)
    sv = stories.get(v) if isinstance(stories.get(v), dict) else {}
    vo = sv.get(f'vol{v}') if isinstance(sv.get(f'vol{v}'), dict) else {}   # 권 첫머리(ko_story_2 vol2.open) → 그 권 첫 장 앞에 한 번
    vols.append({'vol': v, 'name_ja': VOLS[v][0], 'name_ko': VOLS[v][1], 'open': vo.get('open') or [], 'chs': chs})
out = {'_note': 'make_ko_curri.py 가 ko_ch*.json · ko_story_*.json 에서 만듦(손으로 고치지 않음). 곡 유무는 화면이 drill_ko.json 으로 봄.', 'v': 1, 'vols': vols}
with open(os.path.join(H, 'ko_curri.json'), 'w', encoding='utf-8') as f:
    f.write(json.dumps(out, ensure_ascii=False, indent=1) + '\n')
for vo in vols:
    print(vo['name_ko'], ' · '.join(f"{c['n']}{'✓' if c['ready'] else '·'}{len(c['ks'])}" for c in vo['chs']))
