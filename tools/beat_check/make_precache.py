#!/usr/bin/env python3
"""도카도카 비트 · 미리 받기 목록 만들기(APP_OFFLINE_v1 A · 앱 세션)

  python3 tools/beat_check/make_precache.py           # beat-game/precache.json 과 sw.js 의 LIST 줄을 새로 씀
  python3 tools/beat_check/make_precache.py --check   # 낡았는지만 봄(고치지 않음 · 자동 점검이 부름) · 낡았으면 1 로 끝남

만드는 것(beat-game/precache.json · 손으로 고치지 않는다):
  core    = 서비스 워커가 설치 때 받아 두는 파일. beat-game/ 아래 페이지·스크립트·데이터·그림 중 1MiB 이하(소리 빼고 · sw.js 와 이 목록 빼고)
  journey = 홈 설정 「여정 소리 받아 두기」가 받는 소리(N5 만 · N4~N1 지역은 검사만 · 12-05). stage.html 이 실제로 부르는 주소와 같게 만든다
            journey_map.json 의 장 세트 → 곡 목록 JSON(stage.html 의 SET_LISTS 순서 · 같은 id 는 먼저 읽은 것) → src(fixSrc 규칙)
            + 장 보스 곡(journey_audio/boss_n5.json 의 src) + 막간 소리(stage/inter_*.mp3 · ISND)
            + 대화 곡 소리(홈 「대화 주고받기」가 여는 목록 · duo_files · 12-10)
  audio_cache = sw.js 의 AUDIO 캐시 이름(홈이 그 칸에 넣고 지움)
sw.js 의 `const LIST = 'precache.json?r=…'` 의 r 은 core 목록의 지문 → 목록이 바뀌면 sw.js 가 바뀌어 워커가 다시 설치되며 새 목록을 받는다.
"""
import hashlib, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.environ.get('ROOT') or os.environ.get('BEAT_ROOT') or os.path.normpath(os.path.join(HERE, '../..'))
G = os.path.join(ROOT, 'beat-game')
OUT, SW, STAGE = os.path.join(G, 'precache.json'), os.path.join(G, 'sw.js'), os.path.join(G, 'stage.html')
MAXB = 1 << 20                                                   # 1MiB 넘는 파일은 빼기
CORE_EXT = ('.html', '.js', '.json', '.webmanifest', '.css', '.png', '.svg', '.webp', '.jpg', '.gif')
SKIP_NAME = {'sw.js', 'precache.json'}
# [12-18] 시제품·연구 폴더는 설치 때 받지 않는다(열 때 워커가 저장 · 네트워크 먼저). 여기 파일이 늘거나 줄어도 목록 지문이 안 바뀌어 모든 폰이 다시 설치하지 않게.
SKIP_TOP = {'lab', 'proto', 'chant'}
FIX = "python3 tools/beat_check/make_precache.py"
# [12-18] mp3 는 게임 저장소가 아니라 음원 저장소 셋에 있다(AUDIO_DIR/<journey|lab|main>/beat-game/<길> · sw.js 와 같은 나눔)
AUDIO_DIR = os.environ.get('AUDIO_DIR') or os.path.expanduser('~/work/dokadoka-beat-audio')
def apath(f):
    if not f.endswith('.mp3'): return os.path.join(G, f)
    return os.path.join(AUDIO_DIR, 'journey' if f.startswith('journey_audio/') else 'lab' if f.startswith('lab/') else 'main', 'beat-game', f)


def die(msg):
    print('목록 만들기 실패: ' + msg); sys.exit(2)


def core_list():
    out = []
    for d, ds, fs in os.walk(G):
        ds[:] = sorted(x for x in ds if not x.startswith('.') and x not in ('node_modules', '__pycache__'))
        for f in sorted(fs):
            p = os.path.join(d, f); rel = os.path.relpath(p, G).replace(os.sep, '/')
            if f.startswith('.') or ':' in f or rel in SKIP_NAME or rel.split('/')[0] in SKIP_TOP or not f.lower().endswith(CORE_EXT): continue
            if os.path.getsize(p) > MAXB: continue
            out.append(rel)
    return out


# [여정 N4~N1 · 12-05] 지역 = N5(journey_map.json · boss_n5.json) + 있으면 N4~N1(journey_map_<lv>.json · boss_<lv>.json). 지역마다 세트 곡·보스·소리 파일이 다 있는지 검사한다.
#  journey(받아 두기 목록)는 N5 그대로(홈 「여정 소리 받아 두기」 몫 · N4~N1 까지 넣으면 500MB 가 넘음) · 다른 지역은 검사만.
REGIONS = ['n5', 'n4', 'n3', 'n2', 'n1']
MAP_OF = lambda lv: 'journey_map.json' if lv == 'n5' else 'journey_map_%s.json' % lv


def journey_list():
    st = open(STAGE, encoding='utf-8').read()
    mr = re.search(r"const REGIONS=\[([^\]]*)\]", st) or die('stage.html 에서 const REGIONS=[…] 를 못 찾음(지역 목록 읽는 법이 바뀜 → 이 스크립트를 고칠 것)')
    regions = [r.lower() for r in re.findall(r"'([^']+)'", mr.group(1))]
    if regions[:1] != ['n5'] or [r for r in regions if r not in REGIONS] or regions != [r for r in REGIONS if r in regions]: die('stage.html REGIONS 가 이상함(N5 부터 N5→N1 순서여야 함): %s' % regions)
    m = re.search(r"const SET_LISTS=\[([^\]]*)\]", st) or die('stage.html 에서 SET_LISTS 를 못 찾음(곡 목록 읽는 법이 바뀜 → 이 스크립트를 고칠 것)')
    if "...REGIONS.map(r=>`journey_audio/songs_journey_${RLV(r)}.json`)" not in m.group(1): die('stage.html SET_LISTS 에 지역 곡 목록 펼침이 없음(→ 이 스크립트를 고칠 것)')
    lists = ['set1/charts.json'] + re.findall(r"'([^']+)'", m.group(1)) + ['journey_audio/songs_journey_%s.json' % lv for lv in regions]   # stage.html: charts 먼저 → SET_LISTS 순서(addSongs · 같은 id 는 먼저 것)
    for need in ("getJ('set1/charts.json')", "BOSS_FILES=REGIONS.map(r=>`journey_audio/boss_${RLV(r)}.json`)", "r==='N5'?'journey_map.json':`journey_map_${RLV(r)}.json`",
                 "const fixSrc=s=>/^(set\\w*\\/|journey_audio\\/|\\/|https?:)/.test(s)?s:'set1/'+s;"):
        if need not in st: die('stage.html 에서 「%s」 를 못 찾음(곡 주소 규칙이 바뀜 → 이 스크립트를 고칠 것)' % need)
    mi = re.search(r"ISND=\{([^}]*)\}", st) or die('stage.html 에서 ISND(막간 소리)를 못 찾음')
    inter = sorted(set('stage/inter_%s.mp3' % v for v in re.findall(r"'([^']+)'", mi.group(1))))
    fix = lambda s: s if re.match(r'^(set\w*/|journey_audio/|/|https?:)', s) else 'set1/' + s
    songs = {}
    for f in lists:
        if not os.path.isfile(os.path.join(G, f)): die('곡 목록 파일이 없음: ' + f)
        J = json.load(open(os.path.join(G, f), encoding='utf-8'))
        for i, e in J.items():
            if not e or not e.get('src') or not e.get('B') or not e.get('P') or not isinstance(e.get('notes'), list) or i in songs: continue
            songs[i] = (e.get('set_id') or 'set1', fix(e['src']))
    out = None; info = []
    for lv in REGIONS:
        mp = os.path.join(G, MAP_OF(lv))
        if lv not in regions:
            if os.path.isfile(mp): print('- %s 지도 파일은 있는데 stage.html REGIONS 에 없음(python3 tools/journey_import.py %s 로 들여오면 들어감)' % (lv, lv))
            continue
        if not os.path.isfile(mp): die('%s 는 REGIONS 에 있는데 지도 파일이 없음: %s' % (lv, MAP_OF(lv)))
        jm = json.load(open(mp, encoding='utf-8'))
        sets = [s for c in jm['chapters'] for s in c['stages']]
        bp = os.path.join(G, 'journey_audio/boss_%s.json' % lv)
        if not os.path.isfile(bp): die('%s 지도는 있는데 보스 파일이 없음: journey_audio/boss_%s.json' % (lv, lv))
        boss = json.load(open(bp, encoding='utf-8'))
        bsrc = {b['id']: b['src'] for b in boss.values() if b and b.get('src') and b.get('segments')}
        files, n = [], 0
        for s in sets:
            L = [src for sid, src in songs.values() if sid == s]
            if not L: die('%s 여정 세트 %s 에 곡이 없음' % (lv, s))
            n += len(L); files += L
        for c in jm['chapters']:
            if c['boss'] not in bsrc: die('%s 보스 곡 %s 가 boss_%s.json 에 없음' % (lv, c['boss'], lv))
            files.append(bsrc[c['boss']]); n += 1
        files += inter
        if lv == 'n5': files += duo_files()
        seen = []
        for f in files:
            if f not in seen: seen.append(f)
        miss = [f for f in seen if not os.path.isfile(apath(f))]
        if miss: die('%s 여정 소리 파일이 없음: ' % lv + ', '.join(miss[:5]))
        info.append('%s %d장 %d곡' % (lv, len(jm['chapters']), n))
        if lv == 'n5': out = (n, [[f, os.path.getsize(apath(f))] for f in seen])
    print('- 지역 검사 ok: ' + ' · '.join(info))
    return out


# [12-10 h56] 대화 곡(홈 첫 화면 「대화 주고받기」)도 받아 두기에 — 홈 LINKS.duo 의 voice=gN 이 부르는 try/duo_n5_gN.dat(없으면 journey_audio/duo_n5.json)의 src
def duo_files():
    hm = open(os.path.join(G, 'home.html'), encoding='utf-8').read()
    m = re.search(r"duo: pageUrl\('stage', '([^']*)'\)", hm) or die('home.html 에서 LINKS.duo 를 못 찾음(→ 이 스크립트를 고칠 것)')
    v = re.search(r'(?:^|&)voice=(g\d)(?:&|$)', m.group(1))
    f = 'try/duo_n5_%s.dat' % v.group(1) if v else 'journey_audio/duo_n5.json'
    if not os.path.isfile(os.path.join(G, f)): die('대화 곡 목록 파일이 없음: ' + f)
    J = json.load(open(os.path.join(G, f), encoding='utf-8'))
    L = [e['src'] for e in J.values() if isinstance(e, dict) and e.get('src')]
    if not L: die('대화 곡 목록에 곡이 없음: ' + f)
    print('- 대화 곡 %d곡(%s) 받아 두기에 넣음' % (len(L), f))
    return L


def audio_cache():
    m = re.search(r"AUDIO = '([^']+)'", open(SW, encoding='utf-8').read()) or die('sw.js 에서 AUDIO 캐시 이름을 못 찾음')
    return m.group(1)


def build():
    core = core_list(); n, jf = journey_list()
    rev = hashlib.sha1('\n'.join(core).encode()).hexdigest()[:10]
    return rev, {'v': 1, 'made_by': 'tools/beat_check/make_precache.py · 손으로 고치지 마세요', 'audio_cache': audio_cache(), 'core': core,
                 'journey': {'songs': n, 'bytes': sum(s for _, s in jf), 'files': jf}}


# [12-11 h66] 홈 「수첩 한 쪽」 도장 색인 — phrases_bank_n5_n3.json(1MB) 대신 홈이 읽는 작은 파일(세트마다 [id, 도장 무늬(첫 두 글자), 한국어 짧은 뜻, 일본어])
STAMPS, BANK = os.path.join(G, 'journey_stamps.json'), os.path.join(G, 'phrases_bank_n5_n3.json')
def stamps_text():
    if not os.path.isfile(BANK): die('표현 목록이 없음: phrases_bank_n5_n3.json')
    S = {}
    for x in json.load(open(BANK, encoding='utf-8')):
        if not x.get('set_id') or not x.get('id'): continue
        S.setdefault(x['set_id'], []).append((x.get('order', 0), x['id'], re.sub(r'[、。,!?！？\s]', '', x.get('text', ''))[:2], x.get('ko_short', ''), x.get('text', '')))
    J = lambda v: json.dumps(v, ensure_ascii=False)
    rows = ['%s: %s' % (J(k), J([list(r[1:]) for r in sorted(S[k])])) for k in sorted(S)]
    return '{"v": 1, "made_by": "tools/beat_check/make_precache.py · 손으로 고치지 마세요",\n"sets": {\n' + ',\n'.join(rows) + '\n}}\n'


LIST_RE = re.compile(r"const LIST = 'precache\.json\?r=([0-9a-f]*)';")


def main():
    st = stamps_text()
    if '--check' not in sys.argv and (not os.path.isfile(STAMPS) or open(STAMPS, encoding='utf-8').read() != st):
        open(STAMPS, 'w', encoding='utf-8').write(st); print('- 도장 색인 씀: journey_stamps.json %.1fKB' % (len(st.encode()) / 1e3))
    rev, D = build()
    core_b = sum(os.path.getsize(os.path.join(G, f)) for f in D['core'])
    info = '설치 때 받기 %d개 %.2fMB · 여정 소리 %d곡 + 막간 = %d개 %.1fMB' % (len(D['core']), core_b / 1e6, D['journey']['songs'], len(D['journey']['files']), D['journey']['bytes'] / 1e6)
    sw = open(SW, encoding='utf-8').read()
    m = LIST_RE.search(sw) or die("sw.js 에 const LIST = 'precache.json?r=…'; 줄이 없음")
    if '--check' in sys.argv:
        bad = []
        try: old = json.load(open(OUT, encoding='utf-8'))
        except Exception as e: old = None; bad.append('precache.json 을 못 읽음(%s)' % e)
        if old is not None:
            oc, nc = set(old.get('core', [])), set(D['core'])
            for f in sorted(oc - nc): bad.append('설치 목록에 있는데 받을 파일이 아님(없거나 1MiB 넘음): ' + f)
            for f in sorted(nc - oc): bad.append('설치 목록에 빠진 파일: ' + f)
            oj, nj = {f: s for f, s in old.get('journey', {}).get('files', [])}, {f: s for f, s in D['journey']['files']}
            for f in sorted(set(oj) - set(nj)): bad.append('여정 소리 목록에 있는데 여정이 안 부름(또는 없음): ' + f)
            for f in sorted(set(nj) - set(oj)): bad.append('여정 소리 목록에 빠진 파일: ' + f)
            for f in sorted(set(oj) & set(nj)):
                if oj[f] != nj[f]: bad.append('여정 소리 크기가 바뀜: %s %d→%d' % (f, oj[f], nj[f]))
            if old.get('audio_cache') != D['audio_cache']: bad.append('소리 캐시 이름이 sw.js 와 다름: %s ≠ %s' % (old.get('audio_cache'), D['audio_cache']))
        try: old_st = open(STAMPS, encoding='utf-8').read()
        except Exception: old_st = None
        if old_st != st: bad.append('도장 색인 journey_stamps.json 이 표현 목록과 다름(없거나 낡음)')
        if m.group(1) != rev: bad.append('sw.js 의 LIST 지문(%s)이 목록(%s)과 다름' % (m.group(1), rev))
        for x in bad: print('- ' + x)
        print(('낡음 · 고치려면: ' + FIX + ' · ' if bad else 'ok · ') + info)
        sys.exit(1 if bad else 0)
    J = lambda x: json.dumps(x, ensure_ascii=False)   # 한 줄에 파일 하나(차이를 보기 쉽게)
    txt = ('{"v": 1, "made_by": %s, "audio_cache": %s,\n"core": [\n%s\n],\n"journey": {"songs": %d, "bytes": %d, "files": [\n%s\n]}}\n'
           % (J(D['made_by']), J(D['audio_cache']), ',\n'.join(map(J, D['core'])), D['journey']['songs'], D['journey']['bytes'], ',\n'.join(map(J, D['journey']['files']))))
    assert json.loads(txt) == D
    open(OUT, 'w', encoding='utf-8').write(txt)
    if m.group(1) != rev:
        open(SW, 'w', encoding='utf-8').write(sw[:m.start(1)] + rev + sw[m.end(1):])
    print('씀 · ' + info + ' · 지문 ' + rev)


main()
