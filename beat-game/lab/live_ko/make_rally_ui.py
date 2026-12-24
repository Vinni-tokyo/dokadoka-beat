#!/usr/bin/env python3
"""한국어 판 시안 A 화면 자료(rally_ui.json) 만들기 — 2026-12-23 dokabeat-game-engineer (영어판 live_en/make_rally_ui.py 와 같은 꼴)
읽기: drill_ko.json(박 표 · 작곡 담당) · ko_ch1.json(덩어리 · 표현 담당). 쓰기: rally_ui.json(g_rally 가 페이지 기준으로 읽음).
 ck  = [[덩어리 글(+ 낱말 사이 빈칸), 머리 칸]] — 이으면 drill text 와 같아야 g_rally uiOk 가 받음. 머리 칸 = 박 표 parts 의 slot.
 tap = [[치는 칸, 덩어리 번호, 글자 번호]] — 치는 칸 = g_rally fillC 와 같은 셈. 글자 = 그 칸 음절(hits.syl).
       hits.syl 은 들리는 소리(연음: 필요 → 「피」)라 글자 그대로 없으면 첫소리 + 가운뎃소리가 같은 글자(앞 글자 뒤에서 처음).
박 표에 없는 열쇠(곡 준비 중)는 건너뜀. 실행: python3 make_rally_ui.py  (이 폴더에서)"""
import glob, json, os
H = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(os.path.join(H, 'drill_ko.json')))['keys']
K = {}
for f in sorted(glob.glob(os.path.join(H, 'ko_ch*.json'))):
    K.update(json.load(open(f)).get('items', {}))


def fill_c(x, hits):  # ko.js drillKeys 채우기 그대로(12-24 검수 🟡14: 이웃 2칸(한 박) 이상만 · 반 박 늦은 손이 옆 점에 걸리지 않게) — g_rally fillC 는 이 결과에 더 넣지 않음
    c = list(x['c'])
    for h in sorted([h for h in hits if float(h['pos']).is_integer() and abs(h['err_ms']) <= 26], key=lambda h: abs(h['err_ms'])):
        if len(c) < 3 and all(abs(p - h['pos']) >= 2 for p in c):
            c.append(h['pos'])
    return sorted(c)


def cv(ch):  # 한글 음절 → (첫소리, 가운뎃소리) · 한글 아니면 None
    o = ord(ch) - 0xAC00
    return (o // 588, (o % 588) // 28) if 0 <= o < 11172 else None


def at(txt, syl, frm):
    j = txt.find(syl, frm)
    if j >= 0:
        return j
    i = next((i for i in range(frm, len(txt)) if cv(txt[i]) and cv(txt[i]) == cv(syl)), -1)
    if i >= 0 or not cv(syl):
        return i
    fam = lambda c: {1: 0, 15: 0, 4: 3, 16: 3, 8: 7, 17: 7, 10: 9, 13: 12, 14: 12}.get(c, c)  # 된소리·거센소리로 들린 글자(겠 → 「껟」)는 예사소리 짝으로
    yv = lambda c, v: {2: 0, 6: 4, 7: 5, 12: 8, 17: 13}.get(v, v) if c == 12 else v  # ㅈ·ㅉ·ㅊ 뒤 ㅕ는 [ㅓ]로 남(가져가요 → 「저」)
    f = lambda ch: cv(ch) and (fam(cv(ch)[0]), yv(fam(cv(ch)[0]), cv(ch)[1]))
    i = next((i for i in range(frm, len(txt)) if f(txt[i]) and f(txt[i]) == f(syl)), -1)
    if i >= 0:
        return i  # 연음(있어요 → 「써」): 글자 첫소리가 ㅇ 이고 가운뎃소리가 같은 글자
    i = next((i for i in range(frm, len(txt)) if cv(txt[i]) and cv(txt[i])[0] == 11 and cv(txt[i])[1] == cv(syl)[1]), -1)
    if i >= 0:
        return i  # 숫자로 적은 말(2차 → 「이」): 그 숫자 글자
    return next((i for i in range(frm, len(txt)) if txt[i].isdigit()), -1)


keys = {}
for k, x in D.items():
    if k not in K:
        continue
    u = {}
    for W in 'AB':
        ch = K[k][W]['chunks']
        hits = next(c for c in x['cells'] if c['who'] == W)['hits']
        slot = {p['jp'].strip(): p['slot'] for p in x['parts'][W]}
        if all(c['text'].strip() in slot for c in ch):
            ck = [[c['text'] + (' ' if i + 1 < len(ch) else ''), slot[c['text'].strip()]] for i, c in enumerate(ch)]
        else:  # 곡에서 덩어리를 못 나눠 통째로 놓은 문장(작곡 nocut) — 박 표 parts 덩어리대로 보임
            ps, txt, j, ck = x['parts'][W], x['text'][W], 0, []
            for i, p in enumerate(ps):  # parts 글은 덩어리를 빈칸 없이 이은 것 → 곡 글(빈칸 있음)에서 같은 글자 수만큼 떼어 옴
                n, s = len(p['jp'].replace(' ', '')), j
                while n:
                    n -= txt[j] != ' '
                    j += 1
                while j < len(txt) and txt[j] == ' ':
                    j += 1
                ck.append([txt[s:j] if i + 1 < len(ps) else txt[s:], p['slot']])
        assert ''.join(c[0] for c in ck) == x['text'][W], (k, W)
        tap, last = [], {}
        for p in fill_c(x[W], hits):
            ci = max(i for i, c in enumerate(ck) if c[1] <= p)
            sy = next(h['syl'] for h in hits if h['pos'] == p)
            g = 0 if p == ck[ci][1] else at(ck[ci][0], sy, last.get(ci, 0))  # 덩어리 머리 박 = 첫 글자(같이 → 「가」가 가요 에 붙지 않게)
            assert g >= 0, (k, W, p, sy)
            last[ci] = g + 1
            tap.append([int(p) if float(p).is_integer() else p, ci, g])
        u[W] = {'ck': ck, 'tap': tap}
    keys[k] = u
out = {'_note': '한국어 판 시안 A 화면 자료 · make_rally_ui.py 가 drill_ko.json + ko_ch1.json 에서 만듦(손으로 고치지 않음). 꼴은 ../live/rally_ui.json 과 같음 · 덩어리 글 끝 빈칸 = 낱말 사이(이으면 곡 글).', 'keys': keys}
open(os.path.join(H, 'rally_ui.json'), 'w').write(json.dumps(out, ensure_ascii=False, separators=(',', ':')) + '\n')
for k, u in keys.items():
    for W in 'AB':
        print(k, W, ' | '.join(f"{p}:{u[W]['ck'][c][0][g]}@{u[W]['ck'][c][0].strip()}" for p, c, g in u[W]['tap']))
