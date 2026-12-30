/* 한 글자 한 그림(시안): 권(천자문 · 상용한자)마다 묶음 고르기(4자쯤 · ?s=2 면 천자문 둘째 묶음 · ?b=2&s=1 이면 상용한자 첫 묶음) → 글자마다 이야기(장면) → 톡/자동 → 조각이 하나씩 꼴로 → 글자 → 톡 → 다음 글자 · 네 글자 뒤 그림 보고 고르기 4문제 → 끝(다음 묶음)
   자료 data.json — books = 권 · sets 의 한 줄 = 한 묶음(보통 4자 · 글자를 빼도 됨) · parts 차례 = 그림 조각 p1 ~ p4(셋째 칸 "s" = 소리 조각 · 장면에는 없고 꼴에만 있음) · g = 꼴 위에 겹치는 글자 [가운데 x, 밑줄 y, 크기](360 눈금) · col = 조각 색 예외(선택 · 조각 차례 · 빈 칸은 기본색) · hun2 = 요즘 말 훈(선택 · 작은 글씨 「= 기를」) · ja = 정자와 다른 일본 꼴(선택) · au = 소리 파일 이름(id 와 다를 때만)
   글자 더하기 = add_wave.py · 조합 고치기 = plan/mix.txt → add_mix.py · 확인 = check.js */
(async function () {
  const app = document.getElementById('app'), $ = s => app.querySelector(s), sleep = ms => new Promise(r => setTimeout(r, ms));
  const ph = p => { document.body.dataset.ph = p; };
  const D = await (await fetch('data.json?v=64')).json(), Q = new URLSearchParams(location.search);
  /* 이어 외우기(?b=3): 두 권의 글자를 다시 엮은 조합 · mix 의 say = 끝에 나오는 잇는 문장([글자낱말] · / = 줄바꿈) */
  const ALL = Object.fromEntries(D.books.flatMap(b => b.sets.flat()).map(c => [c.k, c]));
  D.books.push({name: '이어 외우기', sets: D.mix.map(m => Object.assign([...m.k].map(k => ALL[k]), {key: 'm' + m.k, say: m.say}))});
  /* 종류별(?b=4): 글자마다 t(상형 · 지사 · 회의 · 형성 · 가차) · jj = 전주(뜻이 번진 차례) · 4자씩, 끝이 1~2자면 앞에서 나눠 받음 */
  const KIND = [['상형', '모양을 그대로 본뜬 글자'], ['지사', '점과 선으로 가리킨 글자'], ['회의', '뜻 + 뜻'], ['형성', '뜻 + 소리'], ['가차', '소리만 빌린 글자'], ['전주', '뜻이 번진 글자']];
  const cut = a => { const n = Math.ceil(a.length / 4), q = Array.from({length: n}, () => []); a.forEach((c, i) => q[Math.floor(i * n / a.length)].push(c)); return q; };
  D.books.push({name: '종류별', sets: KIND.flatMap(([t, say]) => cut(Object.values(ALL).filter(c => t === '전주' ? c.jj : c.t === t)).map((q, i) => Object.assign(q, {key: 't' + t[0] + q.map(c => c.k).join(''), head: i ? '' : `<h2>${t}<span>${say}</span></h2>`, jj: t === '전주'})))});
  const keyOf = q => q.key || q[0].id;
  let B = D.books[Q.get('b') - 1] ? Q.get('b') - 1 : Q.get('s') ? 0 : 2,   /* 그냥 열면 이어 외우기 · ?s=2 만 있으면 예전 링크대로 천자문 */
    SETS = D.books[B].sets, C;   /* 지금 묶음의 글자 */
  const KEY = 'hanjaOne.done', done = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };   /* 끝낸 묶음(첫 글자 id · 조합은 m+글자들) */

  /* 소리: 첫 손짓 전에는 못 내므로 밀린 소리를 첫 톡에서 냄 */
  const ac = new (window.AudioContext || window.webkitAudioContext)(), BUF = {}; let cur = null, late = null;
  const buf = c => BUF[c.id] || (BUF[c.id] = fetch(D.audio + (c.au || c.id) + '.mp3').then(r => r.arrayBuffer()).then(a => ac.decodeAudioData(a)).catch(() => null));
  async function play(c) {
    late = c; if (ac.state !== 'running') return;
    const b = await buf(c); if (!b || late !== c) return;
    late = null; if (cur) cur.stop(); cur = ac.createBufferSource(); cur.buffer = b; cur.connect(ac.destination); cur.start();
  }
  addEventListener('click', () => { if (ac.state !== 'running') ac.resume().then(() => late && play(late)); }, true);

  /* 기다림: 시간이 되면 undefined · 톡이면 'tap' · 뒤로면 'back' (ms 0 = 톡만) */
  let sig = null;
  const wait = ms => new Promise(r => { const t = ms && setTimeout(r, ms); sig = v => { clearTimeout(t); sig = null; r(v); }; });
  app.addEventListener('click', e => { if (sig) sig(e.target.closest('.back') ? 'back' : 'tap'); });

  /* 그림: 장면(a_)과 꼴(b_)의 id 가 부딪치지 않게 앞말을 붙여 넣음 */
  const url = (c, n) => `pic/${c.pic}_${n}.svg`;
  const svgs = {}, svg = (c, n) => svgs[c.pic + n] || (svgs[c.pic + n] = fetch(url(c, n)).then(r => r.text()).then(t => {
    const p = n === 1 ? 'a_' : 'b_'; return t.slice(t.indexOf('<svg')).replace(/\bid="/g, `id="${p}`).replace(/url\(#/g, `url(#${p}`).replace(/href="#/g, `href="#${p}`); }));
  const glyph = c => `<svg viewBox="0 0 360 360"><text x="${c.g[0]}" y="${c.g[1]}" font-size="${c.g[2]}">${c.k}</text></svg>`;
  const dots = (n, back) => `<div class="top">${back ? '<button class="back" aria-label="뒤로">‹</button>' : ''}${C.map((_, i) => `<i${i <= n ? ' class="on"' : ''}></i>`).join('')}</div>`;
  const h2 = c => c.hun2 ? `<small class="h2">= ${c.hun2}</small>` : '';
  const stage = async c => `<div class="stage">${await svg(c, 1)}${await svg(c, 2)}${glyph(c)}</div>`;
  const see = (el, on) => { if (el) { el.classList.add('f'); el.style.opacity = on ? '' : 0; } };
  /* 조각 id(bg · p1 …)를 꼴로 / 장면으로 */
  const toShape = (id, on) => { see($('#a_' + id), !on); see($('#b_' + id), on); };
  const ids = c => ['bg', ...c.parts.map((_, i) => 'p' + (i + 1))];
  /* 조각 알약의 그림: 희귀 조각은 글꼴에 없는 폰이 많아, 모든 조각을 꼴(_2.svg)의 그 조각으로 그림 */
  const mini = async c => {
    const el = [...app.querySelectorAll('.parts svg')], d = document.createElement('div'); d.innerHTML = await svg(c, 2);
    el.forEach((m, i) => { m.append(...d.querySelector('#b_p' + (i + 1)).childNodes); const b = m.getBBox(), k = Math.max(b.width / 24, b.height / 20) * 1.5; m.setAttribute('viewBox', [b.x - k, b.y - k, b.width + 2 * k, b.height + 2 * k].join(' ')); });
  };
  const choose = async sel => { const v = await new Promise(r => app.querySelectorAll(sel).forEach((b, i) => { b.onclick = () => r(b.dataset.v || i); })); await sleep(0); return v; };   /* sleep(0): 이 톡이 다음 화면까지 넘기지 않게 */
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

  const ahead = c => { if (c) { svg(c, 1); svg(c, 2); buf(c); } };   /* 미리 받기는 지금 글자와 다음 글자만 */

  async function letter(n) {
    const c = C[n]; ahead(c); ahead(C[n + 1]);
    app.innerHTML = dots(n, true)
      + `<div class="hd"><b class="k">${c.k}</b><div><div class="hn">${c.hun} ${c.eum}</div>${h2(c)}<span class="tag">${c.t}${c.q && !(c.hun2 && c.ja) ? ' · ' + c.q : ''}</span></div>${c.ja ? `<div class="jp">일본<b class="k" lang="ja">${c.ja}</b></div>` : ''}</div>` + await stage(c)
      + `<div class="parts">${c.parts.map((p, i) => `<div>${i ? '+' : ''}<span${p[2] ? ' class="snd"' : ''} style="--c:${c.col && c.col[i] || `var(--p${i + 1})`}"><svg></svg>${p[1]}</span></div>`).join('')}</div>`
      + `<p class="line">${c.line.join('<br>')}</p>`
      + `<div class="row"><div class="c"><img alt="" src="${url(c, 1)}"></div><u>→</u><div class="c"><img alt="" src="${url(c, 2)}"></div><u>→</u><div class="c">${glyph(c)}</div></div><div class="hint">톡</div>`;
    await mini(c); app.className = $('.parts').offsetHeight > 40 ? 'two' : '';   /* 알약이 두 줄이면 그림을 그만큼 줄임 */
    const g = $('.stage').lastElementChild, row = [...$('.row').children], chip = app.querySelectorAll('.parts span'), cell = k => row.slice(0, k * 2 + 1).forEach(e => e.classList.add('on'));
    ids(c).forEach(id => toShape(id, false)); see(g, false);
    ph('story'); play(c);
    if (await wait(4500) === 'back') return -1;
    ph('morph'); $('.hint').textContent = '';
    /* 배경 → 조각 하나씩(그 조각 설명에 불) → 글자 · 도중에 톡하면 끝 모습으로 */
    const acts = [() => { toShape('bg', true); cell(0); }, ...c.parts.map((_, i) => () => { toShape('p' + (i + 1), true); chip[i].classList.add('on'); }), () => cell(1), () => { see($('.stage').children[1], false); see(g, true); cell(2); }];
    let skip = false;
    for (const act of acts) { act(); if (!skip) { const r = await wait(850); if (r === 'back') return -1; skip = r === 'tap'; } }
    await sleep(300);   /* 빠른 두 번 톡에 다음 글자로 넘어가지 않게 */
    $('.hint').textContent = n < C.length - 1 ? '다음 글자 ›' : '그림 보고 맞히기 ›'; if (c.ja) $('.jp').classList.add('on'); ph('done');
    return await wait(0) === 'back' ? -1 : 1;
  }

  /* 그림만 보고 고르기 → 바로 맞혔나 */
  async function quiz(c, n) {
    app.innerHTML = dots(n) + '<div class="ask">어떤 글자?</div>' + await stage(c) + `<div class="pick">${shuffle(C).map(x => `<button class="k">${x.k}</button>`).join('')}</div>`;
    ids(c).forEach(id => toShape(id, false)); see($('.stage').lastElementChild, false);
    document.body.dataset.want = c.k; ph('quiz'); let first = true;
    await new Promise(r => { for (const b of app.querySelectorAll('.pick button')) b.onclick = () => {
      if (b.textContent === c.k) { b.classList.add('o'); return r(); }
      first = false; b.classList.add('x'); b.disabled = true; ids(c).forEach(id => toShape(id, true));   /* 힌트: 그림 → 꼴 */
    }; });
    app.querySelectorAll('.pick button').forEach(b => { b.disabled = true; });
    $('.ask').innerHTML = `<b class="k">${c.k}</b>${c.hun} ${c.eum}${h2(c)}`; ph('right'); play(c); await sleep(1900);
    return first;
  }

  /* 한 묶음 → 다음에 열 묶음 번호(-1 = 묶음 고르기) */
  async function set(s) {
    C = SETS[s]; await Promise.race([document.fonts.load('40px "Hanja Kyo"', C.map(c => c.k + (c.ja || '')).join('')), sleep(1500)]);
    [svgs, BUF].forEach(o => Object.keys(o).forEach(k => delete o[k]));   /* 지난 묶음 것은 비움 */
    for (let n = 0; n < C.length;) { n += await letter(n); if (n < 0) return -1; }
    app.className = '';
    let ok = 0, n = 0; for (const c of shuffle(C)) ok += await quiz(c, n++);
    try { localStorage.setItem(KEY, JSON.stringify([...new Set([...done(), keyOf(C)])])); } catch (e) {}
    app.className = 'end';
    app.innerHTML = `<button class="back" data-v="-1" aria-label="묶음 고르기">‹</button><div class="ok">바로 맞힌 글자<b>${ok} / ${C.length}</b></div><div class="four">${C.map(c => `<div><b class="k">${c.k}</b>${c.hun} ${c.eum}${h2(c)}</div>`).join('')}</div>`
      + (C.jj ? `<div class="jj">${C.map(c => `<div><b class="k">${c.k}</b>${c.jj.join(' → ')}</div>`).join('')}</div>` : '')
      + (C.say ? `<p class="say">${C.say.replace('/', '<br>').replace(/\[(.)(.+?)\]/gu, '<ruby>$2<rt class="k">$1</rt></ruby>')}</p>` : '')
      + `<div class="bt">${SETS[s + 1] ? `<button class="re" data-v="${s + 1}">다음 묶음 ›</button>` : ''}<button class="re w" data-v="${s}">처음부터</button></div>`;
    ph('end'); return +await choose('button');
  }
  /* 묶음 고르기: 맨 위에 다음에 할 묶음(안 끝낸 첫 묶음) 하나 크게 · 아래에 모든 묶음 2열 */
  async function home() {
    const d = done(), ok = SETS.map(q => d.includes(keyOf(q))), nx = ok.indexOf(false), ks = q => q.map(c => `<b class="k">${c.k}</b>`).join('');
    await Promise.race([document.fonts.load('40px "Hanja Kyo"', SETS.flat().map(c => c.k).join('')), sleep(1500)]);
    app.className = 'home';
    app.innerHTML = `<h1>${D.title}</h1>`
      + (D.books[1].sets.length ? `<div class="books">${[2, 3, 0, 1].map(i => `<button data-v="b${i}"${i === B ? ' class="on"' : ''}>${D.books[i].name}</button>`).join('')}</div>` : '')
      + (nx < 0 ? '' : `<button class="nx" data-v="${nx}"><span>${ok.includes(true) ? '이어서' : '시작'}<i>${nx + 1}</i></span><div>${ks(SETS[nx])}</div></button>`)
      + `<div class="sets">${SETS.map((q, i) => `${q.head || ''}<button class="set${ok[i] ? ' ok1' : ''}" data-v="${i}"><i>${ok[i] ? '✓' : i + 1}</i><div>${ks(q)}</div></button>`).join('')}</div>`;
    app.scrollTop = 0; ph('home');
    const v = await choose('button'); if (v[0] !== 'b') return v;
    B = +v[1]; SETS = D.books[B].sets; return -1;
  }

  let s = Q.get('s') - 1;
  for (;;) s = SETS[s] ? await set(s) : await home();
})();
