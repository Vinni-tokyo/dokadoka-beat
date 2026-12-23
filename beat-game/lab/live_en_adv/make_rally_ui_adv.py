#!/usr/bin/env python3
"""고급 영어 시안 A 화면 자료(rally_ui.json) 만들기 — 2026-12-23 dokabeat-game-engineer(../live_en/make_rally_ui.py 사본 · 읽는 자료만 바꿈)
읽기: drill_adv.json(박 표 · 작곡 담당) · adv_u01~03.json(덩어리 · stress · head · 표현 담당). 쓰기: rally_ui.json(g_rally 가 페이지 기준으로 읽음).
 ck  = [[덩어리 글(+ 낱말 사이 빈칸), 머리 칸]] — 이으면 drill text 와 같아야 g_rally uiOk 가 받음.
       머리 칸 = 박 표 parts 의 slot · 없으면 hits 에서 그 덩어리 head 음절의 칸.
 tap = [[치는 칸, 덩어리 번호, 글자 번호]] — 치는 칸 = g_rally fillC 와 같은 셈. 글자 = 그 칸 음절(hits.syl)의 첫 모음 글자(없으면 음절 가운데).
실행: python3 make_rally_ui.py  (이 폴더에서)"""
import json, os, re
H = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(os.path.join(H, 'drill_adv.json')))['keys']
E = {p['key']: p for u in ('adv_u01', 'adv_u02', 'adv_u03') for p in json.load(open(os.path.join(H, u + '.json')))['pairs']}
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
        uc = E[k][w]['chunks']
        cell = next(c for c in x['cells'] if c['who'] == W)
        hits = cell['hits']
        # 화면 덩어리 = 박 표 parts(작곡 담당이 못 나눈 경계는 합침) · 합친 덩어리의 강세 글 = 단원 덩어리 stress 를 이음
        ch, at = [], 0
        for pt in x['parts'][W]:
            got, st = '', []
            while at < len(uc) and len(got) < len(pt['t']):
                got = (got + ' ' + uc[at]['t']).strip(); st.append(uc[at]['stress']); at += 1
            assert got == pt['t'].strip(), (k, W, got, pt['t'])
            ch.append({'t': pt['t'].strip(), 'stress': ' '.join(st), 'slot': pt['slot'], 'subs': [uc[j]['t'] for j in range(at - len(st), at)]})
        ck = [[c['t'] + (' ' if i + 1 < len(ch) else ''), c['slot']] for i, c in enumerate(ch)]
        assert ''.join(c[0] for c in ck) == x['text'][W], (k, W)
        tap = []
        for p in fill_c(x[W], hits):
            ci = max(i for i, c in enumerate(ck) if c[1] <= p)
            sy = next(h['syl'] for h in hits if h['pos'] == p)
            ss = syls(ch[ci]['t'], ch[ci]['stress'])
            sp = [s for s in ss if s[0] == nm(sy)] or [s for s in ss if nm(sy).startswith(s[0]) or s[0].startswith(nm(sy)[:2]) or nm(sy) in s[0]]   # 합성 철자(tts_text: gonna)의 음절 GON → 화면 글 GO-ing 의 GO
            assert sp, (k, W, p, sy)
            _, a, z = sp[0] if len(sp) == 1 else min(sp, key=lambda s: abs(s[1] - len(ch[ci]['t']) * (p - ck[ci][1]) / 16))
            v = next((j for j in range(a, z) if ch[ci]['t'][j].lower() in 'aeiouy'), (a + z - 1) // 2)
            tap.append([int(p) if float(p).is_integer() else p, ci, v])
        # 12-23 검수: 합친 덩어리가 한 줄(390px)을 넘음 → 화면 덩어리는 단원 덩어리(낱말 경계)로 다시 나눔. 칸 = 합친 덩어리 칸 ~ 다음 칸 사이를 글자 수로 나눔(밝힘에만 씀)
        ck2, tap2, base = [], [], []
        for i, c in enumerate(ch):
            nxt = ch[i + 1]['slot'] if i + 1 < len(ch) else 16
            full, pos = ck[i][0], 0
            base.append(len(ck2))
            for j, sb in enumerate(c['subs']):
                a = full.index(sb, pos); z = a + len(sb)
                if j + 1 == len(c['subs']):
                    z = len(full)
                else:
                    z = full.index(c['subs'][j + 1], z)
                sl = c['slot'] + (nxt - c['slot']) * a / max(1, len(c['t']))
                ck2.append([full[a if j else 0:z], round(sl * 2) / 2 if j else c['slot'], (i, a if j else 0, z)])
                pos = z
        assert ''.join(c[0] for c in ck2) == x['text'][W], (k, W)
        for p_, ci, v in tap:
            for n, c in enumerate(ck2):
                i, a, z = c[2]
                if i == ci and a <= v < z:
                    tap2.append([p_, n, v - a]); break
            else:
                raise AssertionError((k, W, p_))
        ck2 = [[c[0], int(c[1]) if float(c[1]).is_integer() else c[1]] for c in ck2]
        u[W] = {'ck': ck2, 'tap': tap2}
    keys[k] = u
out = {'_note': '고급 영어 시안 A 화면 자료 · make_rally_ui_adv.py 가 drill_adv.json + adv_u01~03.json 에서 만듦(손으로 고치지 않음). 꼴은 ../live/rally_ui.json 과 같음 · 덩어리 글 끝 빈칸 = 낱말 사이(이으면 곡 글).', 'keys': keys}
open(os.path.join(H, 'rally_ui.json'), 'w').write(json.dumps(out, ensure_ascii=False, separators=(',', ':')) + '\n')
for k, u in keys.items():
    for W in 'AB':
        print(k, W, ' | '.join(f"{p}:{u[W]['ck'][c][0][g]}@{u[W]['ck'][c][0].strip()}" for p, c, g in u[W]['tap']))
