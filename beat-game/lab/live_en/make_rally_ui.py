#!/usr/bin/env python3
"""영어판 시안 A 화면 자료(rally_ui.json) 만들기 — 2026-12-21 dokabeat-game-engineer
읽기: drill_en.json(박 표 · 작곡 담당) · en_ch1.json(덩어리 · stress · head). 쓰기: rally_ui.json(g_rally 가 페이지 기준으로 읽음).
 ck  = [[덩어리 글(+ 낱말 사이 빈칸), 머리 칸]] — 이으면 drill text 와 같아야 g_rally uiOk 가 받음.
       머리 칸 = 박 표 parts 의 slot · 없으면 hits 에서 그 덩어리 head 음절의 칸.
 tap = [[치는 칸, 덩어리 번호, 글자 번호]] — 치는 칸 = g_rally fillC 와 같은 셈. 글자 = 그 칸 음절(hits.syl)의 첫 모음 글자(없으면 음절 가운데).
실행: python3 make_rally_ui.py  (이 폴더에서)"""
import json, os, re
H = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(os.path.join(H, 'drill_en.json')))['keys']
E = {d['key']: d for d in json.load(open(os.path.join(H, 'en_ch1.json')))['dialogs']}
nm = lambda s: re.sub(r"[^a-z]", '', s.lower())


def fill_c(x, hits):  # g_rally.js fillC 그대로
    c = list(x['c'])
    for gap in (1.5, 1):
        for h in sorted([h for h in hits if float(h['pos']).is_integer() and abs(h['err_ms']) <= 26], key=lambda h: abs(h['err_ms'])):
            if len(c) < 3 and all(abs(p - h['pos']) >= gap for p in c):
                c.append(h['pos'])
    return sorted(c)


def syls(txt, stress):  # stress 음절 → 글 안 [시작, 끝) (headAt 과 같은 맞춤)
    lt = [(i, ch.lower()) for i, ch in enumerate(txt) if re.match(r"[A-Za-z']", ch)]
    s = ''.join(ch for _, ch in lt).replace("'", '')
    ix = [i for i, ch in lt if ch != "'"]
    out, at = [], 0
    for tk in re.split(r'[\s-]+', stress):
        w = nm(tk)
        if not w:
            continue
        assert s.startswith(w, at), (txt, stress, w)
        out.append((w, ix[at], ix[at + len(w) - 1] + 1))
        at += len(w)
    return out


keys = {}
for k, x in D.items():
    u = {}
    for W, w in (('A', 'pa'), ('B', 'me')):
        ch = E[k][w]['chunks']
        cell = next(c for c in x['cells'] if c['who'] == W)
        hits = cell['hits']
        parts = {p['t'].strip(): p['slot'] for p in x['parts'][W]}
        ck = []
        for i, c in enumerate(ch):
            hs = parts.get(c['t'].strip())
            if hs is None:
                hs = next(h['pos'] for h in hits if nm(h['syl']) == nm(c['head']))
            ck.append([c['t'] + (' ' if i + 1 < len(ch) else ''), hs])
        assert ''.join(c[0] for c in ck) == x['text'][W], (k, W)
        tap = []
        for p in fill_c(x[W], hits):
            ci = max(i for i, c in enumerate(ck) if c[1] <= p)
            sy = next(h['syl'] for h in hits if h['pos'] == p)
            sp = [s for s in syls(ch[ci]['t'], ch[ci]['stress']) if s[0] == nm(sy)]
            assert sp, (k, W, p, sy)
            _, a, z = sp[0]
            v = next((j for j in range(a, z) if ch[ci]['t'][j].lower() in 'aeiouy'), (a + z - 1) // 2)
            tap.append([int(p) if float(p).is_integer() else p, ci, v])
        u[W] = {'ck': ck, 'tap': tap}
    keys[k] = u
out = {'_note': '영어판 시안 A 화면 자료 · make_rally_ui.py 가 drill_en.json + en_ch1.json 에서 만듦(손으로 고치지 않음). 꼴은 ../live/rally_ui.json 과 같음 · 덩어리 글 끝 빈칸 = 낱말 사이(이으면 곡 글).', 'keys': keys}
open(os.path.join(H, 'rally_ui.json'), 'w').write(json.dumps(out, ensure_ascii=False, separators=(',', ':')) + '\n')
for k, u in keys.items():
    for W in 'AB':
        print(k, W, ' | '.join(f"{p}:{u[W]['ck'][c][0][g]}@{u[W]['ck'][c][0].strip()}" for p, c, g in u[W]['tap']))
