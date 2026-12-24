/* 한국어판(lab/live_ko) 1장 한 판 확인 — tools/beat_check/ko_rally.sh 가 부름 · 원본: 게임 담당 시험기(12-24) */
// 한국어판 · 영어판 · 일본어 무대 한 판 몰기 — node run.js <ko|en|ja> [w h]
// 소리 시계 기준 합성 탭: 칠 음의 T(판정 시계) 에 닿는 순간 F 키 · 판정 dt − 쏜 늦음 = 판정 기준과 박의 차이
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const WT = '/home/kim-h/.claude-tmp/claude-1000/s/794226562301/scratchpad/kowt';
const OUT = process.env.OUT || path.join(__dirname, 'out', 'ko_rally'); fs.mkdirSync(OUT, { recursive: true });
const arg = process.argv[2] || 'ko', LATE = arg === 'kolate', STALL = arg === 'kostall', which = LATE || STALL ? 'ko' : arg, W = +(process.argv[3] || 390), H = +(process.argv[4] || 844);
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
  // kolate: 곡(phase song)에서만 반 박 늦게 침(따라 쳐 보기는 제때 · 곡으로 넘어가야 하므로) → 동전 0 · 공이 안 뜸이어야 함
  await page.evaluate(late => { window.__late = late }, LATE);
  // 판 봇: 칠 음(R.live) 을 소리 시계로 보고 T 에 닿으면 F 키(한 음 한 번)
  await page.evaluate(() => {
    const L = window.LIVE; window.__shots = []; window.__fired = new Map();
    setInterval(() => {
      const R = L._rally; if (!R || !R.live || !L._in3) return;
      const c = L._in3.A.ctx; if (!c) return;
      const now = c.currentTime - L.lat.out - L.lat.offset() + R.sh;
      for (const n of R.live) {
        if (n.k || n.demo || window.__fired.has(n)) continue;
        const d = window.__late && R.phase === 'song' ? R.B / 2 : 0;
        if (now >= n.T + d && now - n.T - d < .1) { window.__fired.set(n, now - n.T); window.dispatchEvent(new KeyboardEvent('keydown', { key: 'f' })); break; }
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
  const t0 = Date.now(); let n3 = 0, ckTry = 0, midShot = 0, howShot = false, rsShot = false; info.tnOut = 0; info.jumps = [];
  for (;;) {
    if (Date.now() - t0 > 300000) { info.timeout = true; break; }
    // kostall(12-25): 「言ってみる」에서 소리 시계를 세워도 8초 안에 다음 점으로 넘어가야 함(실제 폰 통화 · 잠금 · 바쁜 기계에서 멈추던 것)
    if (STALL && info.stallOk == null && await page.$('.koSay .kySt i.on')) {
      const at0 = await page.evaluate(() => [...document.querySelectorAll('.koSay .kySt i')].findIndex(e => e.classList.contains('on')));
      await page.evaluate(() => LIVE._in3.ctx().suspend()); const t1 = Date.now(); let moved = false;
      while (Date.now() - t1 < 8000) { await sleep(250); const n = await page.evaluate(() => { const r = document.querySelector('.koSay'); return r ? [...r.querySelectorAll('.kySt i')].findIndex(e => e.classList.contains('on')) : 99 }); if (n !== at0) { moved = true; break } }
      info.stallOk = moved; info.stallMs = Date.now() - t1; await page.evaluate(() => LIVE._in3.ctx().resume()); continue;
    }
    const st = await page.evaluate(() => {
      const on = document.querySelector('.scr.on'); const id = on && on.id;
      const nx = document.querySelector('#foot [data-a=next]'), go = document.querySelector('#foot .i3Go'), how = document.querySelector('.ryHow button'), ask = document.querySelector('.ryAsk:not([hidden]) .rySkip');
      const ck = [...document.querySelectorAll('.i3C')].filter(c => !c.querySelector('.hd.on'));
      const vis = q => { const e = document.querySelector(q); return !!(e && e.getClientRects().length) };
      return { tnRs: vis('.tnRs .btnMain'), tnOut: vis('.tnOut .btnSub'), tn: !!document.querySelector('.bt.tn .rdJ'), id, page: document.querySelector('.in3') ? (document.querySelector('.in3.one') ? 'one' : 'ck') : '', nx: !!(nx && !nx.disabled), go: !!go, ck: ck.length, how: !!(how && how.offsetParent), ask: !!ask, ra: !!document.querySelector('.raBox:not([hidden])'), sheet: !!document.querySelector('.bSh') };
    });
    if (st.id === 'res' || st.id === 'fail' || (which === 'ja' && st.id !== 'play' && st.id !== 'gate' && Date.now() - t0 > 5000)) { info.endScr = st.id; break; }
    if (st.tnOut) { info.tnOut++; await shot('05c_out'); await sleep(600); await page.click('.tnOut .btnSub'); continue; }   // 하트를 다 씀(반 박 늦은 판) → 끝까지
    if (st.tnRs) { if (!rsShot) { rsShot = true; await sleep(1800); await shot('06a_score'); info.score = await page.evaluate(() => ({ txt: document.querySelector('.tnRs').innerText.replace(/\s+/g, ' '), font: getComputedStyle(document.querySelector('.tnRs li b')).fontFamily })) } await page.click('.tnRs .btnMain'); await sleep(500); continue; }
    if (st.sheet) { await page.click('.bSh button:last-child').catch(() => {}); await sleep(500); continue; }
    if (st.page === 'one') { if (st.nx) { await sleep(500); if (n3++ < 1) await shot('02_intro1'); await page.click('#foot [data-a=next]'); await sleep(600) } else await sleep(200); continue }
    if (st.page === 'ck') {
      if (st.ck) { await sleep(450); if (++ckTry > 40) throw new Error('소개 카드가 끝내 안 눌림'); await page.click('.i3C:not(:has(.hd.on))', { timeout: 4000 }).catch(() => {}); await sleep(1800); continue }   // 소리 나는 동안 다른 카드가 막힘(바쁜 기계) → 다시 시도
      await shot('03_intro3'); await sleep(450); await page.click('#foot .i3Go'); await sleep(800); continue
    }
    if (st.how) { if (!howShot) { howShot = true; await shot('04_how') } await sleep(500); await page.click('.ryHow button'); continue }
    if (st.ask) { info.asked = true; await page.click('.ryAsk .rySkip'); continue }
    if ((st.ra || st.tn) && midShot < 3 && Date.now() - t0 > 25000) {
      const ph = await page.evaluate(() => LIVE._rally && LIVE._rally.phase);
      if (ph === 'song') { midShot++; await sleep(midShot === 1 ? 9000 : 20000); await shot('05_play' + midShot);
        if (st.tn) info['cloud' + midShot] = await page.evaluate(() => {   // 구름 · 동전 · 뜻이 화면 안 · 한글 글꼴
          const W = document.documentElement.clientWidth, box = q => [...document.querySelectorAll(q)].map(e => e.getBoundingClientRect()).filter(r => r.width && r.right > 0 && r.left < W);
          const j = document.querySelector('.bt.tn .rdJ');
          return { clouds: box('.bt.tn .rdJ').length, coins: box('.tnX').length, gloss: [...document.querySelectorAll('.bt.tn .rdK b')].filter(b => { const r = b.getBoundingClientRect(); return r.width && r.right > 0 && r.left < W }).map(b => b.textContent).slice(0, 6), lit: document.querySelectorAll('.bt.tn .rdG.l').length, font: j && getComputedStyle(j).fontFamily, lang: j && j.lang };
        }) }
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
    info.res = await page.evaluate(() => ({ reps: document.getElementById('rsReps').textContent, call: document.getElementById('rsCall').textContent, resp: document.getElementById('rsResp').textContent, beat: document.getElementById('rsBeat').textContent, next: document.getElementById('rsNext').textContent, st: LIVE_KO.st.days,
      saidL: document.getElementById('rsResp').previousElementSibling.textContent, hitL: document.getElementById('rsHitL').textContent, lv: document.getElementById('rsLv').hidden ? '' : document.getElementById('rsLv').textContent,
      after: (document.querySelector('#rsSent .koAfter') || {}).textContent || '', retry: !!document.querySelector('#rsSent .koRetry'), home: !document.getElementById('rsHome').hidden}));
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
  if (isKo && !LATE && !(j.n > 0 && j.of === j.n)) fails.push('판정 ' + j.of + '/' + j.n);
  if (which === 'ko' && info.res) {   // 12-25 검수: 구름 판 결과 = 이름표가 실제 셈 · 들은 수 = 점수 화면 수 합 · 0번 친 판 = 0 · 레벨업/마무리 없음 · 「もう一回」
    const sc = info.score && info.score.txt, hs = sc ? [...sc.matchAll(/文ぜんぶ (\d+)回 · 一部 (\d+)回/g)].reduce((a, m) => a + +m[1] + +m[2], 0) : null;
    info.heardScore = hs;
    if (hs != null && +info.res.call !== hs) fails.push('들은 수 ' + info.res.call + ' ≠ 점수 화면 ' + hs);
    if (info.res.saidL !== 'コインを取ったセリフ') fails.push('이름표 ' + info.res.saidL);
    if (+info.res.resp !== (last.sayAlong | 0)) fails.push('친 칸 ' + info.res.resp + ' ≠ ' + last.sayAlong);
    if (LATE && (info.res.resp !== '0' || info.res.lv || !info.res.retry || /通じ/.test(info.res.after) || info.res.next !== 'もう一回')) fails.push('0번 판 결과 ' + JSON.stringify({ resp: info.res.resp, lv: info.res.lv, retry: info.res.retry, next: info.res.next }));
    if (!info.res.home) fails.push('今日はここまで 없음');
  }
  if (LATE) { info.lateGot = await page.evaluate(() => { const R = LIVE._rally; return R ? R.notes.filter(n => n.k && n.k !== 'miss').length : -1 }); if (info.lateGot !== 0 || (last.taps | 0) !== 0) fails.push('반 박 늦은 손이 맞음 ' + info.lateGot + ' · taps ' + last.taps); }
  if (STALL && !info.stallOk) fails.push('소리 시계가 서면 言ってみる 가 멈춤 ' + JSON.stringify({ ok: info.stallOk, ms: info.stallMs }));
  if (isKo && !last.ok) fails.push('판 끝 안 됨');
  if (isKo && info.endScr !== 'res') fails.push('결과 화면 아님 ' + info.endScr);
  info.verdict = fails.length ? 'FAIL ' + fails.join(' · ') : 'PASS ' + (LATE ? '반 박 늦은 손 · 맞음 0/' + (j.of | 0) + ' · 하트 다 씀 ' + info.tnOut + '번' : isKo ? j.of + '/' + j.n + ' · 오차 최대 ' + j.max + 'ms' + (info.res ? ' · 오늘 반복 ' + info.res.reps + '(들음 ' + info.res.call + ' · 침 ' + info.res.resp + ')' : '') : which);
  console.log(JSON.stringify(info, null, 1));
  console.log(info.verdict);
  await br.close();
  process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1) });
