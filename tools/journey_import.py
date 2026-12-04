#!/usr/bin/env python3
"""도카도카 비트 · 여정 음원 가져오기(12-05 · N4~N1)

  python3 tools/journey_import.py n4 n3 n2        # 문서 저장소 wip/journey_all/<lv>/ 결과를 게임 폴더로
  python3 tools/journey_import.py n1 --no-audio   # 소리 파일은 복사하지 않고 곡 목록·보스·지도만

하는 일(레벨마다):
  wip/journey_all/<lv>/songs_journey_<lv>.json → beat-game/journey_audio/songs_journey_<lv>.json (src 를 journey_audio/<lv>/… 로)
  wip/journey_all/<lv>/boss_<lv>.json           → beat-game/journey_audio/boss_<lv>.json         (src 같은 규칙)
  mp3                                            → beat-game/journey_audio/<lv>/ (크기가 같으면 건너뜀)
  beat_ux/design/journey/journey_map_<lv>.json   → beat-game/journey_map_<lv>.json (v·region·rboss{title,n}·chapters 만 · N5 지도와 같은 꼴)
끝에 지도의 모든 세트에 곡이 있는지(게임의 set2·set3·journey_audio 곡 포함) · 보스 곡이 다 있는지 검사하고,
다 있으면 stage.html 의 const REGIONS=[…] 에 지역을 넣는다(곡 목록·보스·지도 파일 주소는 REGIONS 에서 나옴).
새 지역을 들여온 뒤 .gitignore 의 journey_audio/<lv>/ 줄을 지우고 make_precache.py → run.sh full 을 돌린 뒤 올린다.
"""
import json, os, re, shutil, sys

HERE = os.path.dirname(os.path.abspath(__file__))
G = os.path.normpath(os.path.join(HERE, '../beat-game'))
DOCS = os.path.expanduser('~/work/dokadoka-beat-docs')
WIP = os.path.join(DOCS, 'wip/journey_all')
MAPS = os.path.join(DOCS, 'beat_ux/design/journey')
GAME_LISTS = ['set2/songs_set2.json', 'set2/songs_set2_flagged.json', 'set3/songs_set3.json', 'journey_audio/songs_journey_n5.json']


def die(m):
    print('실패: ' + m); sys.exit(2)


def dump(path, obj):
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(obj, f, ensure_ascii=False, indent=1); f.write('\n')


def one(lv, audio=True):
    src_dir = os.path.join(WIP, lv)
    S = json.load(open(os.path.join(src_dir, f'songs_journey_{lv}.json'), encoding='utf-8'))
    bp = os.path.join(src_dir, f'boss_{lv}.json')
    B = json.load(open(bp, encoding='utf-8')) if os.path.isfile(bp) else {}
    M = json.load(open(os.path.join(MAPS, f'journey_map_{lv}.json'), encoding='utf-8'))
    out_dir = os.path.join(G, 'journey_audio', lv); os.makedirs(out_dir, exist_ok=True)
    copied = skipped = 0

    def mv(e):
        nonlocal copied, skipped
        name = os.path.basename(e['src']); frm = os.path.join(src_dir, name); to = os.path.join(out_dir, name)
        if not os.path.isfile(frm): die(f'{lv} 소리 파일이 없음: {frm}')
        if audio:
            if os.path.isfile(to) and os.path.getsize(to) == os.path.getsize(frm): skipped += 1
            else: shutil.copy2(frm, to); copied += 1
        e['src'] = f'journey_audio/{lv}/{name}'

    for e in S.values(): mv(e)
    for b in B.values(): mv(b)
    dump(os.path.join(G, 'journey_audio', f'songs_journey_{lv}.json'), S)
    if B: dump(os.path.join(G, 'journey_audio', f'boss_{lv}.json'), B)
    jm = {'v': 1, 'region': M['region'], 'rboss': {'title': M['rboss']['title'], 'n': M['rboss']['n']}, 'chapters': M['chapters']}
    dump(os.path.join(G, f'journey_map_{lv}.json'), jm)
    # 검사: 지도 세트마다 곡이 있는가(게임 곡 + 이번 곡) · 보스가 다 있는가
    have = {}
    for f in GAME_LISTS + [f'journey_audio/songs_journey_{lv}.json']:
        p = os.path.join(G, f)
        if not os.path.isfile(p): continue
        for e in json.load(open(p, encoding='utf-8')).values():
            if e and e.get('src') and e.get('B') and e.get('P') and isinstance(e.get('notes'), list):
                have[e.get('set_id') or 'set1'] = have.get(e.get('set_id') or 'set1', 0) + 1
    n = 0; bad = []
    for c in jm['chapters']:
        for s in c['stages']:
            if not have.get(s): bad.append('세트에 곡 없음: ' + s)
            n += have.get(s, 0)
        if c['boss'] not in B: bad.append('보스 곡 없음: ' + c['boss'])
    for x in bad: print('- ' + x)
    print(f'{lv}: 곡 {len(S)}(새로) · 지도 {len(jm["chapters"])}장 {n}곡 · 보스 {len(B)}/{len(jm["chapters"])} · 소리 복사 {copied} 건너뜀 {skipped}' + (' · ⚠ 모자람' if bad else ' · ok'))
    if not bad: add_region(lv)
    return not bad


ORDER = ['N5', 'N4', 'N3', 'N2', 'N1']


def add_region(lv):
    """stage.html 의 const REGIONS=[…] 에 이 지역을 넣는다(파일이 다 있는 지역만 적는 줄 · 순서는 N5→N1)."""
    p = os.path.join(G, 'stage.html'); st = open(p, encoding='utf-8').read()
    m = re.search(r"const REGIONS=\[([^\]]*)\]", st) or die('stage.html 에서 const REGIONS=[…] 를 못 찾음')
    have = re.findall(r"'([^']+)'", m.group(1)); r = lv.upper()
    if r in have: return
    new = [x for x in ORDER if x in have or x == r]
    st = st[:m.start(1)] + ','.join("'%s'" % x for x in new) + st[m.end(1):]
    open(p, 'w', encoding='utf-8').write(st); print(f'stage.html REGIONS ← {new}')


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    audio = '--no-audio' not in sys.argv
    if not args: die('레벨을 주세요(n4 n3 n2 n1)')
    ok = True
    for lv in args: ok = one(lv, audio) and ok
    sys.exit(0 if ok else 1)


main()
