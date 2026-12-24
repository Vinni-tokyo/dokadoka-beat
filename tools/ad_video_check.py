#!/usr/bin/env python3
"""광고 권 영상 점검 (12-24) — 광고 영상이 아직 공개 · 삽입 재생 가능한지 본다.

사용: python3 tools/ad_video_check.py
- beat-game/lab/live/ad_units.json 의 영상마다 유튜브 oEmbed 를 한 번 부른다(영상 id 만 보냄).
  200 = 공개 · 삽입 가능 / 401 = 삽입 막힘 / 404 = 내려감 · 비공개.
- 채널 이름에 자료의 src.ch(짧은 표기)가 안 들어 있으면 경고(공식 채널이 아닌 곳으로 바뀌었는지 사람이 확인).
- 하나라도 못 쓰면 끝 코드 1. 못 쓰는 단원은 사용자에게 알리고, 회사 요청과 같은 절차로 뺀다.
"""
import json, os, sys, urllib.error, urllib.parse, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, '..', 'beat-game', 'lab', 'live', 'ad_units.json')


def check(vid):
    url = 'https://www.youtube.com/oembed?format=json&url=' + urllib.parse.quote('https://www.youtube.com/watch?v=' + vid)
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'ad-video-check'}), timeout=15) as r:
            return r.status, json.load(r)
    except urllib.error.HTTPError as e:
        return e.code, None
    except Exception as e:  # 네트워크 끊김 등 — 영상 탓이 아님
        return 0, {'err': str(e)}


def main():
    units = json.load(open(DATA, encoding='utf-8'))['units']
    bad = 0
    for vid in dict.fromkeys(u['v'] for u in units):
        us = [u for u in units if u['v'] == vid]
        names = ' · '.join(u['id'] + ' ' + u['t'] for u in us)
        code, d = check(vid)
        if code == 200:
            want = (us[0].get('src') or {}).get('ch')
            warn = '' if not want or want in (d.get('author_name') or '') else f"  ! 채널 다름: {d.get('author_name')} (자료 {want})"
            print(f'ok   {vid}  {names}{warn}')
        elif code == 0:
            print(f'??   {vid}  {names}  네트워크 오류: {d["err"]}')
            bad += 1
        else:
            why = {401: '삽입 막힘', 403: '삽입 막힘', 404: '내려감 · 비공개'}.get(code, f'HTTP {code}')
            print(f'FAIL {vid}  {names}  {why}')
            bad += 1
    print('PASS' if not bad else f'FAIL {bad}개')
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
