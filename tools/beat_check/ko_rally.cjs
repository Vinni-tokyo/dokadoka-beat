/* 한국어판(lab/live_ko) 1장 한 판 확인 — tools/beat_check/ko_rally.sh 가 부름 · 원본: 게임 담당 시험기(12-24) */
// 한국어판 · 영어판 · 일본어 무대 한 판 몰기 — node run.js <ko|en|ja> [w h]
// 소리 시계 기준 합성 탭: 칠 음의 T(판정 시계) 에 닿는 순간 F 키 · 판정 dt − 쏜 늦음 = 판정 기준과 박의 차이
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const WT = '/home/kim-h/.claude-tmp/claude-1000/s/794226562301/scratchpad/kowt';
const OUT = process.env.OUT || path.join(__dirname, 'out', 'ko_rally'); fs.mkdirSync(OUT, { recursive: true });
const which = process.argv[2] || 'ko', W = +(process.argv[3] || 390), H = +(process.argv[4] || 844);
const BASE = 'http://127.0.0.1:' + (process.env.PORT || 8817) + '/beat-game/lab/';
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const br = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await br.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, serviceWorkers: 'block', hasTouch: false });
  const page = await ctx.newPage();
  const errs = [], cons = [], nf = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') cons.push(m.text()) });
  page.on('response', r => { if (r.status() >= 400) nf.push(r.status() + ' ' + r.url()) });
  // 한국어판 곡: 음원 저장소에 아직 없음 → 이 worktree 의 파일로 내줌(사이트에선 audio_push 뒤 같은 길)
  await page.route('**/dokadoka-beat-audio-lab/beat-game/lab/live_ko/*.mp3', r => {
    const f = path.join(WT, 'beat-game/lab/live_ko', path.basename(new URL(r.request().url()).pathname));
    fs.existsSync(f) ? r.fulfill({ path: f, contentType: 'audio/mpeg' }) : r.fulfill({ status: 404 });
  });
  const shot = async n => { await page.screenshot({ path: path.join(OUT, `${which}_${W}x${H}_${n}.png`) }); };
  if (which === 'koend') await page.addInitScript(() => { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', 1); localStorage.setItem('dkbeat.ko.live', JSON.stringify({ v: 1, days: {}, runs: { 'ko-konbini-1': 1, 'ko-konbini-2': 1 }, intro: { 'ko-konbini-1': 1, 'ko-konbini-2': 1, 'ko-konbini-3': 1 }, story: { K1: 1 }, end: {}, vol: 1, lv: 1 })) } });
  const url = which === 'koend' ? BASE + 'live_ko/' : (which === 'ko' || /^ko\d+$/.test(which)) ? BASE + 'live_ko/?reset=1' : which === 'en' ? BASE + 'live_en/?reset=1&ui=ja' : BASE + 'live/?reset=1&only=rally';
  await page.goto(url);
  // 판 봇: 칠 음(R.live) 을 소리 시계로 보고 T 에 닿으면 F 키(한 음 한 번)
  await page.evaluate(() => {
    const L = window.LIVE; window.__shots = []; window.__fired = new Map();
    setInterval(() => {
      const R = L._rally; if (!R || !R.live || !L._in3) return;
      const c = L._in3.A.ctx; if (!c) return;
      const now = c.currentTime - L.lat.out - L.lat.offset() + R.sh;
      for (const n of R.live) {
        if (n.k || n.demo || window.__fired.has(n)) continue;
        if (now >= n.T && now - n.T < .1) { window.__fired.set(n, now - n.T); window.dispatchEvent(new KeyboardEvent('keydown', { key: 'f' })); break; }
      }
    }, 2);
  });
  await sleep(1500); await shot('01_first');
  if (which === 'ja') { await page.evaluate(() => { const b = [...document.querySelectorAll('.scr.on .btnMain')].find(e => e.offsetParent); b.click() }); await page.waitForSelector('#play.on', { timeout: 30000 }) }
  const info = {};
  if (which === 'ko') {
    await page.waitForSelector('#home.on', { timeout: 20000 });
    info.map1 = await page.$$eval('.koCh', a => a.map(e => e.dataset.c + (e.classList.contains('lock') ? ':lock' : ':open')).join(' '));
    info.go0 = await page.$eval('#hGo', e => e.textContent);
    await page.click('.koVol[data-v="2"]'); await sleep(300); await shot('01c_vol2');
    info.map2 = await page.$$eval('.koCh', a => a.map(e => e.dataset.c + (e.classList.contains('lock') ? ':lock' : ':open')).join(' '));
    if (await page.$('.koCh.lock')) { await page.click('.koCh.lock', { force: true }); await sleep(200); info.lockStay = await page.evaluate(() => document.querySelector('.scr.on').id) }  // 곡 없는 장이 남아 있을 때만(17장 모두 열린 뒤엔 없음)
    await page.click('.koVol[data-v="1"]'); await sleep(300);
    await page.click('#hGo'); await sleep(500); info.afterGo = await page.evaluate(() => document.querySelector('.scr.on').id); await shot('01d_story');
    await page.click('#stGo'); await sleep(500); await shot('01e_ch');
    info.cards = await page.$$eval('.koCard', a => a.map(e => ({ k: e.dataset.k, soon: e.classList.contains('soon'), sel: e.classList.contains('sel') })));
    info.go = await page.$eval('#chGo', e => e.textContent);
    await page.click('.koCard[data-k="ko-konbini-1"]'); await sleep(300);
    info.cardSnd = await page.$eval('.koCard[data-k="ko-konbini-1"]', e => e.classList.contains('snd'));
    await sleep(3000); info.cardMsg = await page.$eval('#chMsg', e => e.hidden ? '' : e.textContent);
    await page.click('.koCard[data-k="ko-konbini-2"]', { force: true }); await sleep(200);
    info.soonSel = await page.$eval('.koCard[data-k="ko-konbini-2"]', e => e.classList.contains('sel'));
    await page.click('#chGo');
  }
  if (which === 'koend') { await page.waitForSelector('#home.on', { timeout: 20000 }); info.go0 = await page.$eval('#hGo', e => e.textContent); await page.click('#hGo'); await sleep(500); info.chOn = await page.evaluate(() => document.querySelector('.scr.on').id); await shot('01e_ch'); await page.click('#chGo') }
  if (/^ko\d+$/.test(which)) {  // koN: N장 첫 쌍 한 판(장 지도에서 그 장 → 이야기 → 장 → 시작)
    const N = which.slice(2); await page.waitForSelector('#home.on', { timeout: 20000 });
    if (+N > 8) { await page.click('.koVol[data-v="2"]'); await sleep(300) }
    info.lock = await page.$eval('.koCh[data-c="K' + N + '"]', e => e.classList.contains('lock'));
    await page.click('.koCh[data-c="K' + N + '"]'); await sleep(600); await shot('01d_story');
    if (await page.isVisible('#stGo')) { await page.click('#stGo'); await sleep(600) }
    info.chOn = await page.evaluate(() => document.querySelector('.scr.on').id); await shot('01e_ch');
    info.cards = await page.$$eval('.koCard', a => a.map(e => e.dataset.k + (e.classList.contains('soon') ? ':soon' : '')));
    await page.click('#chGo');
  }
  if (which === 'en') {
    await page.waitForSelector('#ch.on', { timeout: 20000 });
    await shot('01b_ch'); await page.click('#chGo');
  }
  // 소개(있으면) → 연습 판 → 결과
  const t0 = Date.now(); let n3 = 0, midShot = false, howShot = false;
  for (;;) {
    if (Date.now() - t0 > 300000) { info.timeout = true; break; }
    const st = await page.evaluate(() => {
      const on = document.querySelector('.scr.on'); const id = on && on.id;
      const nx = document.querySelector('#foot [data-a=next]'), go = document.querySelector('#foot .i3Go'), how = document.querySelector('.ryHow button'), ask = document.querySelector('.ryAsk:not([hidden]) .rySkip');
      const ck = [...document.querySelectorAll('.i3C')].filter(c => !c.querySelector('.hd.on'));
      return { id, page: document.querySelector('.in3') ? (document.querySelector('.in3.one') ? 'one' : 'ck') : '', nx: !!(nx && !nx.disabled), go: !!go, ck: ck.length, how: !!(how && how.offsetParent), ask: !!ask, ra: !!document.querySelector('.raBox:not([hidden])'), sheet: !!document.querySelector('.bSh') };
    });
    if (st.id === 'res' || st.id === 'fail' || (which === 'ja' && st.id !== 'play' && st.id !== 'gate' && Date.now() - t0 > 5000)) { info.endScr = st.id; break; }
    if (st.sheet) { await page.click('.bSh button:last-child').catch(() => {}); await sleep(500); continue; }
    if (st.page === 'one') { if (st.nx) { await sleep(500); if (n3++ < 1) await shot('02_intro1'); await page.click('#foot [data-a=next]'); await sleep(600) } else await sleep(200); continue }
    if (st.page === 'ck') {
      if (st.ck) { await sleep(450); await page.click('.i3C:not(:has(.hd.on))'); await sleep(1800); continue }
      await shot('03_intro3'); await sleep(450); await page.click('#foot .i3Go'); await sleep(800); continue
    }
    if (st.how) { if (!howShot) { howShot = true; await shot('04_how') } await sleep(500); await page.click('.ryHow button'); continue }
    if (st.ask) { info.asked = true; await page.click('.ryAsk .rySkip'); continue }
    if (st.ra && !midShot && Date.now() - t0 > 25000) {
      const ph = await page.evaluate(() => LIVE._rally && LIVE._rally.phase);
      if (ph === 'song') { midShot = true; await sleep(9000); await shot('05_play') }
    }
    await sleep(300);
  }
  info.sec = Math.round((Date.now() - t0) / 1000);
  // 판정 오차: dt(판정 시계) − 쏜 늦음
  info.judge = await page.evaluate(() => {
    const R = LIVE._rally; if (!R) return null; const out = [];
    for (const [n, lag] of window.__fired) if (n.dt != null && n.k && !n.tut) out.push((n.dt - lag) * 1000);
    const a = out.map(Math.abs); return { n: out.length, of: R.notes.length, max: +Math.max(...a).toFixed(2), mean: +(a.reduce((x, y) => x + y, 0) / a.length).toFixed(2),
      lagMean: +([...window.__fired.values()].reduce((x, y) => x + y, 0) / window.__fired.size * 1000).toFixed(1), ui: R.ui, plan: R.plan && { taps: R.plan.taps, reps: R.plan.reps } };
  });
  info.last = await page.evaluate(() => { const x = (window.LIVE_KO || window.LIVE_EN || {}).last; return x && { ok: x.ok, taps: x.taps, of: x.of, sayAlong: x.sayAlong, reps: x.reps } });
  await sleep(600); await shot('06_res');
  if (which === 'ko') {
    info.res = await page.evaluate(() => ({ reps: document.getElementById('rsReps').textContent, call: document.getElementById('rsCall').textContent, resp: document.getElementById('rsResp').textContent, beat: document.getElementById('rsBeat').textContent, next: document.getElementById('rsNext').textContent, st: LIVE_KO.st.days }));
    info.miss = await page.evaluate(() => [...LIVE_KO.miss]);
    await page.click('#rsNext'); await sleep(800); await shot('07_after');
    info.after = await page.evaluate(() => ({ on: document.querySelector('.scr.on').id, lv: document.getElementById('hLv').textContent, reps: document.getElementById('hReps').textContent, dots: [...document.querySelectorAll('.koCh')][0].innerHTML.match(/<s class="[^"]*"/g) }));
    info.miss = await page.evaluate(() => [...LIVE_KO.miss]);
  }
  if (which === 'koend') {
    info.rsNext = await page.$eval('#rsNext', e => e.textContent);
    await page.click('#rsNext'); await sleep(800); await shot('07_chend');
    info.end = await page.evaluate(() => ({ on: document.querySelector('.scr.on').id, h: document.getElementById('edH').textContent, story: document.getElementById('edStory').textContent.slice(0, 40), next: document.getElementById('edNext').textContent, btn: document.getElementById('edList').textContent, sents: document.querySelectorAll('#edSents li').length }));
    await page.click('#edList'); await sleep(600); await shot('08_home');
    info.home = await page.evaluate(() => ({ on: document.querySelector('.scr.on').id, k1: document.querySelector('.koCh').className }));
    await page.evaluate(() => { for (const k of ['ko-c03-1', 'ko-c03-2', 'ko-c03-3', 'ko-c03-4']) LIVE_KO.ready[k] = 1; LIVE_KO.home() }); await sleep(300);
    await page.click('.koCh[data-c="K3"]'); await sleep(500); await shot('09_k3story');
    info.k3story = await page.evaluate(() => ({ on: document.querySelector('.scr.on').id, hook: (document.querySelector('.koHook') || {}).textContent }));
    await page.click('#stGo'); await sleep(500); await shot('10_k3ch');
    info.k3 = await page.$$eval('.koCard', a => a.map(e => [...e.querySelectorAll('.koL i')].map(i => i.textContent).join('/')));
    info.miss = await page.evaluate(() => [...LIVE_KO.miss]);
  }
  if (which === 'en') info.miss = await page.evaluate(() => [...LIVE_EN.miss]);
  info.errs = errs; info.cons = cons; info.nf = nf.filter(u => !/favicon/.test(u));
  const j = info.judge || {}, last = info.last || {};
  const fails = [];
  if (info.errs.length) fails.push('errs ' + info.errs.length);
  if (info.cons.length) fails.push('console ' + info.cons.length);
  if (info.nf.length) fails.push('404 ' + info.nf.length);
  if (info.miss && info.miss.length) fails.push('사전에 없는 글 ' + info.miss.length);
  const isKo = which === 'ko' || /^ko\d+$/.test(which);
  if (/^ko\d+$/.test(which) && info.lock) fails.push('장 잠김');
  if (isKo && !(j.n > 0 && j.of === j.n)) fails.push('판정 ' + j.of + '/' + j.n);
  if (isKo && !last.ok) fails.push('판 끝 안 됨');
  if (isKo && info.endScr !== 'res') fails.push('결과 화면 아님 ' + info.endScr);
  info.verdict = fails.length ? 'FAIL ' + fails.join(' · ') : 'PASS ' + (isKo ? j.of + '/' + j.n + ' · 오차 최대 ' + j.max + 'ms' : which);
  console.log(JSON.stringify(info, null, 1));
  console.log(info.verdict);
  await br.close();
  process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1) });
