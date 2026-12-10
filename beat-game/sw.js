/* 도카도카 비트 · 설치형 앱(PWA) 서비스 워커 (12-03 · dokabeat-game-engineer)
   원칙: 옛 판이 남으면 안 된다 · 오디오 바이트·타이밍에 손대지 않는다.
   - HTML·JS·JSON·manifest: 네트워크 먼저(HTTP 캐시도 건너뛰고 서버에 확인 · cache:'no-cache')
       → 성공하면 오프라인용으로 한 벌 저장(같은 경로의 다른 ?v= 판은 지움) · 실패(오프라인)일 때만 저장본.
   - mp3: 캐시 먼저 · 없으면 받아서 저장(한 번 들은 곡만 · 미리 받기 없음). Range 요청은 손대지 않는다(네트워크 그대로).
       파일 이름이 곧 판(…_97bpm_long.mp3)이라 같은 이름은 같은 바이트로 본다.
       같은 이름의 mp3 를 다시 만들어 덮어쓸 때는 AUDIO 이름의 숫자를 올린다(그래야 옛 소리가 안 남음).
   - 글꼴(Google Fonts CSS·woff2 · 자체 보관 fonts/*.woff2): 캐시 먼저 저장. fonts/*.css 는 core(설치 때 받아 둠).
   - skipWaiting + clients.claim: 새 워커가 판 도중 넘겨받아도 바뀌는 것은 「다음 요청을 어디서 주나」뿐이다
       (해독한 음원은 페이지 메모리에 있음 · HTML/JSON 은 어차피 네트워크 먼저) → 바로 넘겨받아 고친 워커가 곧장 적용되게.
       판을 끊지 않도록 controllerchange 로 새로고침하지 않는다.
   - 설치 때 받아 두기(12-04 · APP_OFFLINE_v1 A): precache.json 의 core(페이지·스크립트·데이터·작은 그림 · 소리와 1MiB 넘는 것 빼고)를 받아 둔다.
       목록은 손으로 적지 않는다 → python3 tools/beat_check/make_precache.py 가 만들고 아래 LIST 의 r(목록 지문)도 고친다
       (목록이 바뀌면 이 파일이 바뀌어 워커가 다시 설치됨 · 낡은 목록은 자동 점검이 잡음). 하나가 실패해도 설치는 막지 않는다.
       같은 목록의 journey = 홈 설정 「여정 소리 받아 두기」가 AUDIO 칸에 넣는 소리(이 워커는 받지 않음 · 캐시 먼저로 그대로 씀).
   - 판 번호: CORE 는 저장 열쇠 모양·받아 두는 방식이 바뀌면 올린다(옛 core 저장본은 새 칸으로 옮겨 담음 → 오프라인 페이지가 안 사라짐).
       AUDIO 는 위 규칙(같은 이름 mp3 를 덮어쓸 때) · 올리면 받아 둔 여정 소리도 지워지므로 홈에서 다시 받아야 한다(홈은 precache.json 의 audio_cache 를 따름). */
const CORE = 'dkbeat-core-v3', AUDIO = 'dkbeat-audio-v4', FONT = 'dkbeat-font-v1';   // audio v3(12-10): 대화 곡 30곡을 같은 이름으로 다시 섞음(목소리 +14dB) · v4(12-10): 여정·세트·보스 998곡도 같은 이름으로 다시 섞음 → 옛 소리 비우기   // audio v2(12-07): duo-hiru·duo-shashin mp3 를 같은 이름으로 다시 만듦(A 말 남자 목소리) → 옛 소리 비우기
const KEEP = [CORE, AUDIO, FONT];
// 미리 받기: 목록(precache.json · r = 목록 지문 · make_precache.py 가 고침)을 못 읽으면 홈과 그 딸린 파일만(12-04 홈 1단계 목록)
const LIST = 'precache.json?r=54f08f0245';
const PRE = ['home.html', 'pwa.js', 'mem.js', 'manifest.webmanifest', 'journey_map.json'];

self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil((async () => {
  const c = await caches.open(CORE);
  for (const k of await caches.keys()) if (/^dkbeat-core-v\d+$/.test(k) && k !== CORE) try {   // 옛 core 저장본 옮겨 담기(판 번호를 올려도 오프라인 페이지가 안 사라지게)
    const old = await caches.open(k); for (const r of await old.keys()) if (!(await c.match(r))) await c.put(r, await old.match(r)); } catch (err) {}
  let L = PRE;
  try { const r = await fetch(LIST, {cache: 'no-cache'}); if (r.ok) { const j = await r.clone().json(); if (Array.isArray(j.core) && j.core.length) { L = j.core; await c.put('precache.json', r); } } } catch (err) {}
  const q = L.slice(), one = async () => { for (let u; (u = q.shift()) !== undefined;) try { const r = await fetch(new Request(u, {cache: 'no-cache'})); if (r.ok) await c.put(u, r); } catch (err) {} };   // 하나가 실패해도 설치는 막지 않음
  await Promise.all([one(), one(), one(), one()]);   // 넷씩 나란히(첫 방문 페이지 읽기를 덜 막게)
})()); });
self.addEventListener('activate', e => e.waitUntil((async () => {
  // 같은 주소(github.io)의 다른 앱 캐시는 건드리지 않는다 → dkbeat- 로 시작하는 옛 캐시만 지움
  for (const k of await caches.keys()) if (k.startsWith('dkbeat-') && !KEEP.includes(k)) await caches.delete(k);
  await self.clients.claim();
})()));

const isCore = (u, req) => req.mode === 'navigate' || /\/$|\.(html|js|json|webmanifest|css|png|svg|webp|jpg|gif)$/.test(u.pathname);   // 그림도 설치 때 받아 두므로 인터넷이 없을 때 저장본

async function netFirst(req) {
  const c = await caches.open(CORE);
  try {
    const res = await fetch(req, {cache: 'no-cache'});
    if (res.ok && res.type === 'basic') {
      const copy = res.clone();
      // 먼저 넣고 나서 같은 경로의 다른 ?v= 만 지움(지운 뒤 넣다가 끊기면 설치 때 받아 둔 것까지 사라짐 · 12-05 점검에서 잡힘)
      c.put(req, copy).then(async () => { for (const k of await c.keys(req, {ignoreSearch: true})) if (k.url !== req.url) await c.delete(k); }).catch(() => {});
    }
    return res;
  } catch (err) {   // 오프라인 · 같은 ?v= 가 없으면 같은 경로의 마지막 저장본
    const hit = (await c.match(req)) || (await c.match(req, {ignoreSearch: true}));
    if (hit) return hit;
    throw err;
  }
}

async function cacheFirst(req, name, okRes) {
  const c = await caches.open(name);
  const hit = await c.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (okRes(res)) c.put(req, res.clone()).catch(() => {});
  return res;
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin === location.origin) {
    if (!u.pathname.startsWith(new URL('./', self.registration.scope).pathname)) return;
    if (u.pathname.endsWith('/sw.js')) return;
    if (u.pathname.endsWith('.mp3')) {
      if (req.headers.has('range')) return;   // 부분 요청은 네트워크 그대로(저장본은 전체 200 만)
      e.respondWith(cacheFirst(req, AUDIO, r => r.status === 200 && r.type === 'basic'));
    } else if (u.pathname.endsWith('.woff2')) {   // 자체 보관 글꼴(fonts/ · 12-11): 이름이 곧 판(Google 조각 번호) → 캐시 먼저 · 한 번 쓴 조각만
      e.respondWith(cacheFirst(req, FONT, r => r.status === 200 && r.type === 'basic'));
    } else if (isCore(u, req)) e.respondWith(netFirst(req));
  } else if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') {
    e.respondWith(cacheFirst(req, FONT, r => r.ok || r.type === 'opaque'));
  }
});
