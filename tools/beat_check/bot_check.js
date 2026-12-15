// 점검 로봇(2주 개선 계획 1주차 ① · 12-16): 진짜 mem.js 규칙 위에서 「뜻을 몰라도 켜지나」를 숫자로 남긴다
//  로봇 넷 — 박만 잘 치는 찍기(뜻 모름 · 맞힘 0.94) · 뜻을 아는 사람(맞힘 0.94) · 연타(mash) · 늦게 치기(맞힘 0.7)
//  하루 흐름: 다시 들를 곳(today().ids · 최대 5)을 먼저 치고, 새 곡 3개 · 3일 동안 · 첫날 시작
//  지금 규칙(mem.js m1)은 박만 본다 → 찍기와 아는 사람이 같은 숫자가 나오면 「뜻을 몰라도 켜진다」가 사실
//  2주차 도장 조건(다른 날 뜻 확인 2번)으로 바꾼 뒤 같은 로봇으로 다시 돌려 비교한다(목표: 찍기 3일 켜짐 15% 이하 · 아는 사람 80% 이상)
//  부르는 법: node tools/beat_check/bot_check.js  → 표 출력 + out/bot_check.json
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '../..');
const src = fs.readFileSync(path.join(ROOT, 'beat-game/mem.js'), 'utf8');
const ctx = { window: {}, localStorage: { length: 0, key: () => null, getItem: () => null, setItem() {} } };
vm.createContext(ctx); vm.runInContext(src, ctx);
const DK = ctx.window.DKMem;

function mkStore() { const m = new Map(); return { keys: () => [...m.keys()], get: k => m.has(k) ? JSON.parse(m.get(k)) : undefined, set: (k, v) => m.set(k, JSON.stringify(v)) }; }
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

const BOTS = {
  guess: { name: '찍기(박만 · 뜻 모름)', pg: r => 0.9 + r() * 0.08, mash: false },
  know: { name: '뜻을 앎(박도 잘 침)', pg: r => 0.9 + r() * 0.08, mash: false },
  mash: { name: '연타(빈 자리 탭 50% 넘음)', pg: r => 0.8 + r() * 0.1, mash: true },
  late: { name: '늦게 치기(맞힘 70%)', pg: r => 0.6 + r() * 0.15, mash: false }
};
const DAYS = 3, NEW_PER_DAY = 3, RUNS = 200;

function run(bot, seed) {
  const st = mkStore(), r = rng(seed); let d = new Date('2026-12-17T09:00:00');
  const M = DK.make({ store: st, now: () => new Date(d) });
  let next = 0; const met = [];
  for (let day = 0; day < DAYS; day++) {
    for (const id of M.today().ids) M.pass(id, bot.pg(r), 'due', bot.mash);
    for (let k = 0; k < NEW_PER_DAY; k++) { const id = 'song-' + next++; met.push(id); M.pass(id, bot.pg(r), 'stage', bot.mash); }
    d = new Date(d.getTime() + 864e5);
  }
  const lit = met.filter(id => M.lamp(id) >= 2).length;
  // 첫날 곡만 본 비율(3일이면 다시 들를 기회가 둘)
  const first = met.slice(0, NEW_PER_DAY), firstLit = first.filter(id => M.lamp(id) >= 2).length;
  return { lit, met: met.length, firstLit, firstN: first.length };
}

const out = { at: new Date().toISOString(), rule: DK.VER, days: DAYS, newPerDay: NEW_PER_DAY, runs: RUNS, bots: {} };
for (const [k, b] of Object.entries(BOTS)) {
  let lit = 0, met = 0, fl = 0, fn = 0;
  for (let i = 0; i < RUNS; i++) { const x = run(b, 1000 + i); lit += x.lit; met += x.met; fl += x.firstLit; fn += x.firstN; }
  out.bots[k] = { name: b.name, litAll: +(lit / met).toFixed(3), litFirstDay: +(fl / fn).toFixed(3) };
}
console.log(`점검 로봇 · mem.js ${out.rule} · ${DAYS}일 · 하루 새 곡 ${NEW_PER_DAY} + 다시 들를 곳 · ${RUNS}번`);
for (const v of Object.values(out.bots)) console.log(`  ${v.name.padEnd(18)}  첫날 곡 3일 안 켜짐 ${(v.litFirstDay * 100).toFixed(0)}% · 만난 곡 전체 ${(v.litAll * 100).toFixed(0)}%`);
const same = out.bots.guess.litFirstDay === out.bots.know.litFirstDay;
console.log(same ? '  → 지금 규칙: 찍기와 뜻을 아는 사람이 똑같이 켜짐(뜻을 재지 않음)' : '  → 찍기와 뜻을 아는 사람이 다름');
fs.mkdirSync(path.join(__dirname, 'out'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'out/bot_check.json'), JSON.stringify(out, null, 1));
