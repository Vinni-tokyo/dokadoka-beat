// 고급 영어(lab/live_en_adv) 리듬 판 12쌍을 하나씩 열어 확인 — 사용: tools/beat_check/en_adv_rally.sh [ko|ja] (공통 파일 번호를 올린 뒤)
// 12쌍 리듬 판을 하나씩 열어 — bc · 글자 기차 · 박 판이 안 켜지는지 · 넘침 · 점이 글자 밑에 있는지 · 훅 이름
const { chromium } = require('playwright');
const BASE = 'http://127.0.0.1:' + process.env.PORT + '/beat-game/lab/live_en_adv/index.html', ui = process.argv[2] || 'ko';
(async () => {
  const br = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const pg = await (await br.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  const errs = []; pg.on('pageerror', e => errs.push('pageerror ' + e.stack)); pg.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push('console.' + m.type() + ' ' + m.text().slice(0, 200)); });
  pg.on('response', r => { if (r.status() >= 400) errs.push('http ' + r.status() + ' ' + r.url()); });
  await pg.goto(BASE + '?reset=1&ui=' + ui); await pg.waitForFunction(() => document.body.dataset.ready);
  await pg.evaluate(() => { const S = LIVE_ADV.st; S.sd = ['2026-12-20']; S.seen = { rally: 1, pick: 1, tut: 1, r14: 1 }; for (const k in LIVE_ADV.pairs) S.pairs[k] = { born: 0, date: '2026-12-20' }; localStorage.setItem('dkbeat.en.adv', JSON.stringify(S)); });
  await pg.goto(BASE + '?ui=' + ui); await pg.waitForFunction(() => document.body.dataset.ready);
  const keys = await pg.evaluate(() => Object.keys(LIVE_ADV.pairs)); const out = [];
  for (const k of keys) {
    await pg.click('#advTabs [data-go=pkS]'); await pg.waitForTimeout(300);
    await pg.click('.pkGo[data-a=rally][data-k="' + k + '"]');
    await pg.waitForFunction(() => LIVE._rally && LIVE._rally.phase === 'song', null, { timeout: 40000 }).catch(() => { });
    const samples = [];
    for (let i = 0; i < 16; i++) { await pg.waitForTimeout(700);
      samples.push(await pg.evaluate(() => { const R = LIVE._rally, W = document.documentElement.clientWidth, ov = [];
        for (const e of document.querySelectorAll('#win *')) { const r = e.getBoundingClientRect(); if (!r.width || getComputedStyle(e).visibility === 'hidden') continue; if (r.right > W + 1 || r.left < -1) ov.push((e.className || e.tagName) + ':' + Math.round(r.left) + '..' + Math.round(r.right)); }
        // 점 → 글자: 보이는 점(raD)의 x 가 같은 쪽(raSide.on) 글자 하나의 가로 범위 안인가
        const side = document.querySelector('.raSide.on'); let dots = 0, under = 0;
        if (side) { const gs = [...side.querySelectorAll('.raG')].map(g => g.getBoundingClientRect()); for (const d of side.querySelectorAll('.raD')) { const r = d.getBoundingClientRect(); if (!r.width) continue; dots++; const x = r.left + r.width / 2; if (gs.some(g => x >= g.left - 1 && x <= g.right + 1)) under++; } }
        const ball = document.querySelector('.raBall'), br = ball && ball.getBoundingClientRect();
        return { phase: R.phase, bc: !!R.plan.bc, bars: Array.isArray(R.plan.bars) && R.plan.bars.length, live: Array.isArray(R.live), raBox: !!document.querySelector('.raBox'), rd: !!document.querySelector('.rdCk,.rdJ'), train: !!(LIVE.train && LIVE.train.on && LIVE.train.on(LIVE._rally && LIVE._rally.plan && LIVE._rally.plan.key)), ov: ov.slice(0, 4), dots, under, ballIn: br ? br.left >= -1 && br.right <= W + 1 : null }; })); }
    const s0 = samples.find(s => s.raBox) || samples[0];
    out.push({ k, bc: samples.some(s => s.bc), rd: samples.some(s => s.rd), raBox: samples.some(s => s.raBox), bars: s0.bars, live: s0.live, phases: [...new Set(samples.map(s => s.phase))], ovN: samples.reduce((a, s) => a + s.ov.length, 0), ov: samples.flatMap(s => s.ov).slice(0, 3), dots: samples.reduce((a, s) => a + s.dots, 0), under: samples.reduce((a, s) => a + s.under, 0), ballOut: samples.filter(s => s.ballIn === false).length });
    await pg.screenshot({ path: process.env.OUT + '/' + ui + '_rally_' + k + '.png' });
    await pg.evaluate(() => { const c = LIVE._cur; if (c) c.abort(); }); await pg.waitForTimeout(800);
  }
  const hooks = await pg.evaluate(() => ({ tutFirst: typeof LIVE.tutFirst, drillKeys: typeof LIVE.drillKeys, runMod: typeof LIVE._runMod, cur: 'LIVE._cur' in LIVE, in3: !!(LIVE._in3 && LIVE._in3.load), intro3: typeof LIVE.intro3, train: typeof LIVE.train, rallyKeys: LIVE._rally ? Object.keys(LIVE._rally).join(',') : null }));
  const bad = out.filter(r => r.ovN || r.bc || r.rd || !r.raBox || r.dots !== r.under || r.ballOut);
  const hookBad = ['tutFirst', 'drillKeys', 'runMod', 'intro3'].filter(k => hooks[k] !== 'function').concat(hooks.in3 ? [] : ['in3'])
    .concat(['phase', 'live', 'plan', 'stage', 'hnow'].filter(k => !(hooks.rallyKeys || '').split(',').includes(k)).map(k => '_rally.' + k));
  console.log(JSON.stringify({ out, hooks, errs }, null, 1)); await br.close();
  const ok = !bad.length && !hookBad.length && !errs.length;
  console.log((ok ? 'PASS' : 'FAIL') + ' en_adv rally ' + ui + ' · 쌍 ' + out.length + ' · 문제 쌍 ' + bad.map(r => r.k).join(',') + ' · 훅 ' + (hookBad.join(',') || '0') + ' · 오류 ' + errs.length);
  process.exit(ok ? 0 : 1);
})();
