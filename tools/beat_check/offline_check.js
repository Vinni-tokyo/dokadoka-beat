// 인터넷 없이 여정(APP_OFFLINE_v1 A 완료 조건 3) — full 에서 부름
//  이 시험만 쓰는 작은 서버를 따로 띄운다(끝에 서버를 아예 꺼서 「진짜로 인터넷 없음」 · 브라우저도 오프라인으로)
//  ① 홈을 열어 서비스 워커가 붙음 → 설치 때 받은 파일이 목록(precache.json core)과 다 맞는지 · 크기
//  ② 설정 「여정 소리 받아 두기」를 실제로 눌러 다 받을 때까지 → 소리 칸에 목록이 다 있는지
//  ③ 서버 끄기 + setOffline → 홈 새로 열기 → 큰 버튼 「▶ 첫 판 시작」 → 여정 첫 곡을 박마다 쳐서 끝까지(막간이 뜰 때까지)
//  → 오류 0 · 같은 주소 요청 실패 0(그중 소리 실패 따로 셈) · 소리는 모두 워커 저장본에서 200
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.mp3': 'audio/mpeg', '.png': 'image/png', '.css': 'text/css' };

function serve(root) {
  const srv = http.createServer((q, s) => {
    const u = decodeURIComponent(new URL(q.url, 'http://x').pathname), f = path.join(root, u);
    if (!f.startsWith(root)) { s.writeHead(403); s.end(); return; }
    fs.stat(f, (e, st) => { if (e || !st.isFile()) { s.writeHead(404); s.end(); return; }
      s.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Content-Length': st.size }); fs.createReadStream(f).pipe(s); });
  });
  return new Promise(r => srv.listen(0, '127.0.0.1', () => r(srv)));
}

module.exports = async function offline(br, { ROOT, add, ctxOpt, OUT }) {
  const f = [], info = [], T0 = Date.now(), log = process.env.OFF_LOG ? (...a) => console.log('[offline]', ((Date.now() - T0) / 1000).toFixed(1), ...a) : () => {};   // OFF_LOG=1 = 단계마다 찍기
  const srv = await serve(ROOT), base = `http://127.0.0.1:${srv.address().port}/`, same = u => u.startsWith(base);
  const watchErrors = p => { const errs = [];   // check.js 의 것과 같되 이 서버 주소 기준
    p.on('pageerror', e => errs.push('pageerror: ' + e.message));
    p.on('console', m => { if (m.type() !== 'error') return; const u = (m.location() || {}).url || ''; if (u && !same(u)) return; if (/fonts\.(googleapis|gstatic)|Blocked call to navigator\.vibrate/.test(m.text())) return; errs.push('console: ' + m.text()); });
    return errs; };
  const LIST = JSON.parse(fs.readFileSync(path.join(ROOT, 'beat-game/precache.json'), 'utf8'));
  const ctx = await br.newContext(ctxOpt(390, 844, true));
  // 타이틀 건너뜀 · 첫 실행 물음 없음 · 이 장치 맞추기 끝(지연 0) — 없을 때만 넣음(판이 쓴 기록은 그대로)
  await ctx.addInitScript(() => { try { sessionStorage.setItem('dkhome.in', '1'); const S = (k, v) => { if (localStorage.getItem(k) === null) localStorage.setItem(k, JSON.stringify(v)); };
    S('dkbeat.feel.cur', 'bt'); S('dkbeat.feel.bt', { feelVer: 2, A: 0, autoFit: 0, Asrc: 'manual' }); S('dkbeat.set', { goal: 100, snd: 1, vib: 1, asked: '2026-12-04' }); } catch (e) {} });
  let p2 = null;
  try {
    // ① 서비스 워커 + 설치 때 받기
    const p1 = await ctx.newPage(); const e1 = watchErrors(p1);
    await p1.goto(base + 'beat-game/home.html');
    log('홈 열림');
    const sw = await p1.evaluate(async () => { await Promise.race([navigator.serviceWorker.ready, new Promise(r => setTimeout(r, 20000))]); for (let i = 0; i < 100 && !navigator.serviceWorker.controller; i++) await new Promise(r => setTimeout(r, 100)); return !!navigator.serviceWorker.controller; });
    if (!sw) f.push('서비스 워커가 홈을 넘겨받지 않음');
    const ins = await p1.evaluate(async core => { const k = (await caches.keys()).filter(x => /^dkbeat-core-v\d+$/.test(x)).sort().pop(), c = await caches.open(k); let b = 0; const miss = [];
      for (const u of core) { const r = await c.match(new URL(u, location.href).href, { ignoreSearch: true }); if (!r) miss.push(u); else b += (await r.blob()).size; } return { k, b, miss }; }, LIST.core);
    log('워커', sw, ins.k, ins.miss.length);
    ins.miss.forEach(u => f.push('설치 때 못 받음: ' + u));
    info.push(`설치 ${ins.k} ${LIST.core.length - ins.miss.length}/${LIST.core.length}개 ${(ins.b / 1e6).toFixed(2)}MB`);
    // ② 설정 → 여정 소리 받아 두기
    await p1.click('#hSet'); await p1.waitForFunction(() => HOME.PK.st === 'pre', null, { timeout: 10000 });
    const before = await p1.textContent('#pkS'); const t0 = Date.now(); log('받기 전', before);
    await p1.click('#pkB');
    await p1.waitForFunction(() => HOME.PK.st === 'busy', null, { timeout: 5000 }).catch(() => {});
    await p1.waitForFunction(() => HOME.PK.st !== 'busy', null, { timeout: 180000 });
    const after = await p1.evaluate(() => ({ st: HOME.PK.st, have: HOME.PK.have, n: HOME.PK.L.journey.files.length, b: HOME.PK.L.journey.bytes, fail: HOME.PK.fail, s: document.getElementById('pkS').textContent, toast: document.getElementById('toast').textContent }));
    if (after.st !== 'ok' || after.have !== after.n) f.push(`받아 두기가 안 끝남 ${after.st} ${after.have}/${after.n} 실패 ${after.fail}`);
    if (!/인터넷 없이 여정 OK/.test(after.toast)) f.push(`다 받은 알림이 없음 「${after.toast}」`);
    info.push(`받기 전 「${before}」 → ${after.have}/${after.n}개 ${(after.b / 1e6).toFixed(1)}MB ${((Date.now() - t0) / 1000).toFixed(1)}초 「${after.s}」`);
    e1.forEach(x => f.push('온라인 홈 ' + x));
    await p1.close(); log('받음', JSON.stringify(after));
    // ③ 인터넷 끔(서버도 끔) → 홈 → 여정 첫 곡 끝까지
    await ctx.setOffline(true); srv.closeAllConnections(); await new Promise(r => srv.close(r));
    p2 = await ctx.newPage(); const e2 = watchErrors(p2), bad = [], snd = [];
    p2.on('requestfailed', r => { if (same(r.url())) bad.push(`${r.url().slice(base.length)} ${r.failure() && r.failure().errorText}`); });
    p2.on('response', r => { if (!same(r.url())) return; if (r.status() >= 400) bad.push(`${r.url().slice(base.length)} ${r.status()}`); if (/\.mp3$/.test(new URL(r.url()).pathname)) snd.push({ u: r.url().slice(base.length), s: r.status(), sw: r.fromServiceWorker() }); });
    await p2.goto(base + 'beat-game/home.html');
    await p2.waitForFunction(() => window.SHOT_READY === 1, null, { timeout: 15000 });
    const hm = await p2.evaluate(() => ({ off: !document.getElementById('hOff').hidden, go: document.getElementById('goA').textContent }));
    if (!hm.off) f.push('인터넷 없음 띠가 안 뜸');
    log('오프라인 홈', JSON.stringify(hm));
    await p2.click('#go');
    await p2.waitForURL(/stage\.html/, { timeout: 10000 });
    // h24: 큰 단추 「오늘의 여정」은 여정 지도로 감 → 지도의 「▶」(#mGo)로 판 시작
    await p2.waitForSelector('#mGo', { state: 'visible', timeout: 15000 });
    await p2.click('#mGo');
    await p2.waitForFunction(() => typeof playing !== 'undefined' && playing, null, { timeout: 30000 });
    log('판 시작');
    const r = await p2.evaluate(async () => {
      const D = performance.now() + 240000, alive = () => playing && performance.now() < D;   // 4분 넘으면 그만(멈춘 판에서 끝없이 돌지 않게)
      const s = S(), NS = notes.slice().sort((a, b) => a.t - b.t), until = async t => { while (alive() && sNow() < t - .02) await new Promise(r => setTimeout(r, 5)); while (alive() && sNow() < t) await new Promise(r => setTimeout(r, 0)); };
      for (const n of NS) { await until(n.t); if (!alive()) break; press('p1', 100, 100); if (n.type === 'hold') { await until(n.te); release('p1'); } else setTimeout(() => { try { release('p1'); } catch (e) {} }, 30); }
      const t0 = performance.now(); while (playing && performance.now() - t0 < 30000) await new Promise(r => setTimeout(r, 50));
      const t1 = performance.now(); while (!document.getElementById('inter').classList.contains('on') && performance.now() - t1 < 5000) await new Promise(r => setTimeout(r, 50));
      await new Promise(r => setTimeout(r, 1500));   // 막간: 다음 곡 미리 읽기 · 막간 소리까지
      return { id: s.id, dur: +((s.intro + s.cyc * 2 * s.P) * s.B).toFixed(1), n: notes.length, cnt, reps: s.cyc * 2, ended: !playing, inter: document.getElementById('inter').classList.contains('on'), i: STG && STG.i };
    });
    const sh = path.join(OUT, 'offline_stage_end.png'); await p2.screenshot({ path: sh }).catch(() => {});
    if (!r.ended || !r.inter) f.push(`첫 곡이 끝까지 안 감(끝남 ${r.ended} · 막간 ${r.inter})`);
    const sf = snd.filter(x => x.s !== 200 || !x.sw), sb = bad.filter(x => /\.mp3/.test(x));
    if (!snd.length) f.push('소리 요청이 하나도 없음');
    sf.forEach(x => f.push(`소리가 저장본이 아님 ${x.u} ${x.s}${x.sw ? '' : ' 워커 아님'}`));
    bad.forEach(x => f.push('요청 실패 ' + x));
    e2.forEach(x => f.push('오프라인 ' + x));
    info.push(`오프라인 홈 「${hm.go}」 → ${r.id} ${r.dur}초 끝까지 · 반복 ${r.reps} · 판정 P${r.cnt.perfect} G${r.cnt.good} B${r.cnt.bad} M${r.cnt.miss}/${r.n} · 소리 요청 ${snd.length}개 실패 ${sb.length + sf.length} · 요청 실패 ${bad.length} · 오류 ${e2.length}`);
  } catch (e) { f.push('시험 도중 멈춤: ' + (e && e.message || e).split('\n')[0]); if (p2) await p2.screenshot({ path: path.join(OUT, 'offline_fail.png') }).catch(() => {}); }
  try { srv.closeAllConnections(); srv.close(); } catch (e) {}
  await ctx.close();
  add('offline', 'home', f, info.join(' · '));
};
