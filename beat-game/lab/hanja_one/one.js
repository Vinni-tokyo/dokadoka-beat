/* 한 글자 한 그림(시안): 권(천자문 · 상용한자)마다 묶음 고르기(4자쯤 · ?s=2 면 천자문 둘째 묶음 · ?b=2&s=1 이면 상용한자 첫 묶음) → 글자마다 이야기(장면) → 톡/자동 → 조각이 하나씩 꼴로 → 글자 → 톡 → 다음 글자 · 네 글자 뒤 그림 보고 고르기 4문제 → 끝(다음 묶음)
   자료 data.json — books = 권 · sets 의 한 줄 = 한 묶음(보통 4자 · 글자를 빼도 됨) · parts 차례 = 그림 조각 p1 ~ p4(셋째 칸 "s" = 소리 조각 · 장면에는 없고 꼴에만 있음) · g = 꼴 위에 겹치는 글자 [가운데 x, 밑줄 y, 크기](360 눈금) · col = 조각 색 예외(선택 · 조각 차례 · 빈 칸은 기본색) · hun2 = 요즘 말 훈(선택 · 작은 글씨 「= 기를」) · ja = 정자와 다른 일본 꼴(선택) · au = 소리 파일 이름(id 와 다를 때만)
   글자 더하기 = add_wave.py · 조합 고치기 = plan/mix.txt → add_mix.py · 확인 = check.js */
(async function () {
  const app = document.getElementById('app'), $ = s => app.querySelector(s), sleep = ms => new Promise(r => setTimeout(r, ms));
  const ph = p => { document.body.dataset.ph = p; };
  const [D, JA, WD] = await Promise.all(['data.json?v=223', 'ja.json?v=7', 'words.json?v=8'].map(async u => (await fetch(u)).json())), Q = new URLSearchParams(location.search);
  /* 이어 외우기(?b=3): 두 권의 글자를 다시 엮은 조합 · mix 의 say = 끝에 나오는 잇는 문장([글자낱말] · / = 줄바꿈) */
  const ALL = Object.fromEntries(D.books.flatMap(b => b.sets.flat()).map(c => [c.k, c]));
  D.books.push({name: '이어 외우기', sets: D.mix.map(m => Object.assign([...m.k].map(k => ALL[k]), {key: 'm' + m.k, say: m.say, sj: m.sj}))});
  /* 종류별(?b=4): 글자마다 t(상형 · 지사 · 회의 · 형성 · 가차) · jj = 전주(뜻이 번진 차례) · 4자씩, 끝이 1~2자면 앞에서 나눠 받음 */
  const KIND = [['상형', '모양을 그대로 본뜬 글자'], ['지사', '점과 선으로 가리킨 글자'], ['회의', '뜻 + 뜻'], ['형성', '뜻 + 소리'], ['가차', '소리만 빌린 글자'], ['전주', '뜻이 번진 글자']];
  const cut = a => { const n = Math.ceil(a.length / 4), q = Array.from({length: n}, () => []); a.forEach((c, i) => q[Math.floor(i * n / a.length)].push(c)); return q; };
  D.books.push({name: '종류별', sets: KIND.flatMap(([t, say]) => cut(Object.values(ALL).filter(c => t === '전주' ? c.jj : c.t === t)).map((q, i) => Object.assign(q, {key: 't' + t[0] + q.map(c => c.k).join(''), head: i ? '' : `<h2>${t}<span>${say}</span></h2>`, jj: t === '전주'})))});
  const XQ = D.books[1].sets.find(q => q[0].id[0] === 'x'); if (XQ) XQ.head = '<h2>생활 한자<span>일본어 낱말에 자주 나오는 글자</span></h2>';   /* 상용 밖의 글자(id x…) 앞에 제목 */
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
  app.addEventListener('click', e => { if (sig) sig(e.target.closest('.back') ? 'back' : (e.target.closest('[data-g]') || {dataset: {g: 'tap'}}).dataset.g); });

  /* 쭉 보기: 저절로 넘어가는 기다림 · 톡 = 멈춤/다시 · 'back' 'prev' 'next' 는 그대로 돌려줌 */
  let hold = false; const setHold = v => { hold = v; document.body.classList.toggle('hold', v); };
  /* 빠르기: 단추를 누를 때마다 다음 것으로 · 폰에 기억 · 소리 빠르기는 그대로 */
  const RATE = [1, 1.5, 2, .7]; let rate = 1; const setRate = v => { rate = RATE.includes(v) ? v : 1; document.body.style.setProperty('--v', rate); const b = $('.sp'); if (b) b.textContent = rate + '×'; };
  try { setRate(+localStorage.getItem('hanjaOne.rate')); } catch (e) {}
  const lull = async ms => { for (;;) {
    const t = performance.now(), v = await wait(hold ? 0 : Math.max(1, ms / rate)); if (!v) return v;
    if (!hold) ms -= (performance.now() - t) * rate;
    if (v === 'speed') { setRate(RATE[(RATE.indexOf(rate) + 1) % RATE.length]); try { localStorage.setItem('hanjaOne.rate', rate); } catch (e) {} }
    else if (v === 'tap') setHold(!hold); else { setHold(false); return v; }
  } };
  document.addEventListener('visibilitychange', () => { if ($('.ctl')) { if (document.hidden) { if (!hold && sig) sig('tap'); } else awake(); } });   /* 다른 앱으로 가면 멈춤 */
  let lock = null; const awake = async () => { try { lock = await navigator.wakeLock.request('screen'); } catch (e) {} };   /* 보는 동안 화면이 안 꺼지게 */
  const ico = d => `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`;
  const ctl = () => `<div class="ctl"><button data-g="speed" class="sp" aria-label="빠르기">${rate}×</button><button data-g="prev" aria-label="앞 글자">${ico('M6 5h2.5v14H6zM19 5v14L9.5 12z')}</button><button data-g="tap" class="pp" aria-label="멈춤 · 다시">${ico('M7 5h3.500v14H7zM13.500 5H17v14h-3.500z')}${ico('M8 4.500v15L20 12z')}</button><button data-g="next" aria-label="다음 글자">${ico('M15.500 5H18v14h-2.500zM5 5v14l9.500-7z')}</button></div>`;

  /* 그림: 장면(a_)과 꼴(b_)의 id 가 부딪치지 않게 앞말을 붙여 넣음 */
  const url = (c, n) => `pic/${c.pic}_${n}.svg`;
  const svgs = {}, svg = (c, n) => svgs[c.pic + n] || (svgs[c.pic + n] = fetch(url(c, n)).then(r => r.text()).then(t => {
    const p = n === 1 ? 'a_' : 'b_'; return t.slice(t.indexOf('<svg')).replace(/\bid="/g, `id="${p}`).replace(/url\(#/g, `url(#${p}`).replace(/href="#/g, `href="#${p}`); }));
  const glyph = c => `<svg viewBox="0 0 360 360"><text x="${c.g[0]}" y="${c.g[1]}" font-size="${c.g[2]}">${c.k}</text></svg>`;
  const dots = (n, back, no) => `<div class="top">${back ? '<button class="back" aria-label="뒤로">‹</button>' : ''}${C.map((_, i) => `<i${i <= n ? ' class="on"' : ''}></i>`).join('')}${no ? `<span class="no">${no} / ${SETS.length}</span>` : ''}</div>`;
  /* 일본어 읽기 줄: 음독 · 훈독 하나마다 톡하면 그 소리(카드는 안 넘어감) · 한 줄에 넘치면 음독 · 훈독을 줄로 나누고 그만큼 큰 그림을 줄임(fit) · 자료 ja.json(훈독 끝 글자 = 높낮이 번호 · 맨 끝 - = 아직 소리 없음) */
  const yf = s => 'y/' + [...s.replace(/[\dx]$/, '')].map(x => x.codePointAt(0).toString(16)).join('') + (/[\dx]$/.test(s) ? '_' + s.slice(-1) : '');
  const yomi = c => { const y = JA[c.k] || [[], []]; return `<div class="yo" lang="ja">${y.map((L, i) => L.length ? `<span class="y${i}"><i lang="ko">${i ? '훈독' : '음독'}</i>${L.map(s => s.endsWith('-') ? `<button class="mute">${s.replace(/[\dx]?-$/, '')}</button>` : `<button data-y="${yf(s)}">${s.replace(/[\dx]$/, '')}</button>`).join('')}</span>` : '').join('')}</div>`; };
  app.addEventListener('click', e => { const b = e.target.closest('.yo'); if (!b) return; e.stopImmediatePropagation(); const y = e.target.closest('[data-y]'); if (y) { play({id: y.dataset.y}); y.classList.remove('hit'); void y.offsetWidth; y.classList.add('hit'); } }, true);
  /* 예시 단어 한 줄: [일본 표기, 읽기, 한국어] · 이 글자를 붉게 · 톡하면 소리(hanja/audio/w/) · 자료 words.json(넷째 칸 = 소리 있음 · 다섯째 = 붉게 할 일본 글자) */
  const word = c => { const w = WD[c.k]; if (!w) return ''; const id = w[1] && w[3] ? `data-y="w/${[...w[0] + w[1]].map(x => x.codePointAt(0).toString(16)).join('')}"` : 'class="mute"';
    return `<div class="yo wd"><button ${id}><b lang="ja">${[...w[0]].map(x => x === c.k || x === w[4] ? `<em>${x}</em>` : x).join('')}</b>${w[1] ? `<i lang="ja">${w[1]}</i>` : ''}${w[2]}</button></div>`; };
  const fit = () => { const y = $('.yo'); y && y.classList.remove('many'); if (y && y.lastElementChild && y.lastElementChild.getBoundingClientRect().right - y.firstElementChild.getBoundingClientRect().left > y.clientWidth - 24) y.classList.add('many'); document.documentElement.style.setProperty('--Y', (y ? y.offsetHeight - 44 : 0) + ($('.wd') ? 42 : 0) + ($('.tell') ? 24 : 0) + 'px'); };
  addEventListener('resize', fit);
  const h2 = c => c.hun2 ? `<small class="h2">= ${c.hun2}</small>` : '';
  const stage = async c => `<div class="stage">${await svg(c, 1)}${await svg(c, 2)}${glyph(c)}</div>`;
  const see = (el, on) => { if (el) { el.classList.add('f'); el.style.opacity = on ? '' : 0; } };
  /* 조각 id(bg · p1 …)를 꼴로 / 장면으로 */
  const toShape = (id, on) => { const a = $('#a_' + id); if (id === 'bg' && a) [...a.parentNode.children].forEach(e => /^a_p\d$/.test(e.id) || see(e, !on)); else see(a, !on); see($('#b_' + id), on); };   /* 조각 앞에 겹친 손 · 물건(fg 등)은 배경과 함께 */
  const ids = c => ['bg', ...c.parts.map((_, i) => 'p' + (i + 1))];
  /* 조각 알약의 그림: 희귀 조각은 글꼴에 없는 폰이 많아, 모든 조각을 꼴(_2.svg)의 그 조각으로 그림 */
  const mini = async c => {
    const el = [...app.querySelectorAll('.parts svg')], d = document.createElement('div'); d.innerHTML = await svg(c, 2);
    el.forEach((m, i) => { m.append(...d.querySelector('#b_p' + (i + 1)).childNodes); const b = m.getBBox(), k = Math.max(b.width / 24, b.height / 20) * 1.5; m.setAttribute('viewBox', [b.x - k, b.y - k, b.width + 2 * k, b.height + 2 * k].join(' ')); });
  };
  let at = 0;   /* 고를 때 톡한 글자가 묶음의 몇째인지 */
  const choose = async sel => { const v = await new Promise(r => app.querySelectorAll(sel).forEach((b, i) => { b.onclick = e => { at = e.target.dataset.n | 0; r(b.dataset.v || i); }; })); await sleep(0); return v; };   /* sleep(0): 이 톡이 다음 화면까지 넘기지 않게 */
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

  const ahead = c => { if (c) { svg(c, 1); svg(c, 2); buf(c); } };   /* 미리 받기는 지금 글자와 다음 글자만 */

  const chips = c => `<div class="parts">${c.parts.map((p, i) => `<div>${i ? '+' : ''}<span${p[2] && !/뜻\+/.test(p[1]) ? ' class="snd"' : ''} style="--c:${c.col && c.col[i] || `var(--p${i + 1})`}"><svg></svg>${p[1].replace(/ · (?:뜻\+)?소리 (.+?)(?:\(.*\))?$/, ' $1')}</span></div>`).join('')}</div>`;   /* 조각 이름표 */

  /* no = 쭉 보기의 묶음 번호(있으면 저절로 넘어가고 'back' · 'prev' · 'next' 를 돌려줌) */
  async function letter(n, no) {
    const c = C[n]; ahead(c); ahead(C[n + 1] || no && (SETS[no] || [])[0]);
    app.innerHTML = dots(n, true, no)
      + `<div class="hd"><b class="k">${c.k}</b><div><div class="hn">${c.hun} ${c.eum}</div>${h2(c)}<span class="tag">${c.t}${c.q && !(c.hun2 && c.ja) ? ' · ' + c.q : ''}</span></div>${c.ja ? `<div class="jp">일본<b class="k" lang="ja">${c.ja}</b></div>` : ''}</div>` + yomi(c) + await stage(c)
      + chips(c) + (c.tell ? `<p class="tell">${c.tell}</p>` : '')
      + `<p class="line">${c.line.join('<br>')}</p>` + word(c)
      + (no ? ctl() : `<div class="row"><div class="c"><img alt="" src="${url(c, 1)}"></div><u>→</u><div class="c"><img alt="" src="${url(c, 2)}"></div><u>→</u><div class="c">${glyph(c)}</div></div><div class="hint">톡</div>`); app.className = ''; fit();
    ids(c).forEach(id => toShape(id, false)); see($('.stage').lastElementChild, false);   /* 자리를 재기 전에 감춰야 큰 글자가 비치지 않음 */
    await mini(c); app.className = $('.parts').offsetHeight > 40 ? 'two' : '';   /* 알약이 두 줄이면 그림을 그만큼 줄임 */
    const g = $('.stage').lastElementChild, row = [...app.querySelectorAll('.row>*')], chip = app.querySelectorAll('.parts span'), cell = k => row.slice(0, k * 2 + 1).forEach(e => e.classList.add('on'));
    ph('story'); play(c);
    if (no) { const r = await lull(4500); if (r) return r; } else if (await wait(4500) === 'back') return -1;
    ph('morph'); if (!no) $('.hint').textContent = '';
    /* 배경 → 조각 하나씩(그 조각 설명에 불) → 글자 · 도중에 톡하면 끝 모습으로 */
    const acts = [() => { toShape('bg', true); cell(0); }, ...c.parts.map((_, i) => () => { toShape('p' + (i + 1), true); chip[i].classList.add('on'); }), () => cell(1), () => { see($('.stage').children[1], false); see(g, true); cell(2); }];
    if (no) {
      for (const act of acts) { act(); const r = await lull(850); if (r) return r; }
      if (c.ja) $('.jp').classList.add('on'); ph('done'); play(c); return await lull(2200) || 'next';
    }
    let skip = false;
    for (const act of acts) { act(); if (!skip) { const r = await wait(850); if (r === 'back') return -1; skip = r === 'tap'; } }
    await sleep(300);   /* 빠른 두 번 톡에 다음 글자로 넘어가지 않게 */
    $('.hint').textContent = n < C.length - 1 ? '다음 글자 ›' : '그림 보고 맞히기 ›'; if (c.ja) $('.jp').classList.add('on'); ph('done');
    return await wait(0) === 'back' ? -1 : 1;
  }

  /* 그림만 보고 고르기 → 바로 맞혔나 */
  async function quiz(c, n) {
    app.innerHTML = dots(n) + '<div class="ask">어떤 글자?</div>' + await stage(c) + chips(c) + `<div class="pick">${shuffle(C).map(x => `<button class="k">${x.k}</button>`).join('')}</div>`; app.className = ''; fit(); const tip = $('.parts'); tip.style.visibility = 'hidden';   /* 자리는 미리 잡아 둠(단추가 안 밀리게) */
    ids(c).forEach(id => toShape(id, false)); see($('.stage').lastElementChild, false); await mini(c); app.className = tip.offsetHeight > 40 ? 'two' : '';
    document.body.dataset.want = c.k; ph('quiz'); let first = true;
    await new Promise(r => { for (const b of app.querySelectorAll('.pick button')) b.onclick = () => {
      if (b.textContent === c.k) { b.classList.add('o'); return r(); }
      first = false; b.classList.add('x'); b.disabled = true; ids(c).forEach(id => toShape(id, true)); tip.style.visibility = ''; tip.querySelectorAll('span').forEach(e => e.classList.add('on'));   /* 힌트: 그림 → 꼴 + 조각 이름표 */
    }; });
    app.querySelectorAll('.pick button').forEach(b => { b.disabled = true; });
    $('.ask').innerHTML = `<b class="k">${c.k}</b>${c.hun} ${c.eum}${h2(c)}`; ph('right'); play(c); await sleep(1900);
    return first;
  }

  const load = async s => {
    C = SETS[s]; await Promise.race([document.fonts.load('40px "Hanja Kyo"', C.map(c => c.k + (c.ja || '')).join('')), sleep(1500)]);
    const keep = C.flatMap(c => [c.id, c.pic + 1, c.pic + 2]); [svgs, BUF].forEach(o => Object.keys(o).forEach(k => { if (!keep.includes(k)) delete o[k]; }));   /* 지난 묶음 것은 비움 */
  };
  const four = () => `<div class="four">${C.map(c => `<div><b class="k">${c.k}</b>${c.hun} ${c.eum}${h2(c)}</div>`).join('')}</div>`
    + (C.jj ? `<div class="jj">${C.map(c => `<div><b class="k">${c.k}</b>${c.jj.join(' → ')}</div>`).join('')}</div>` : '')
    + (C.say ? `<p class="say">${C.say.replace('/', '<br>').replace(/\[(.)(.+?)\]/gu, '<ruby>$2<rt class="k">$1</rt></ruby>')}</p>` : '') + (C.sj ? `<button class="sj" lang="ja">${C.sj.replace('/', '<br>').replace(/\[(.+?)\|(.+?)\]/g, (_, w, y) => `<ruby>${[...w].map(x => C.some(c => (c.ja || c.k) === x) ? `<b>${x}</b>` : x).join('')}<rt>${y}</rt></ruby>`)}</button>` : '');
  /* 일본어 문장 소리: 끝 화면에 나올 때 한 번 · 톡하면 다시 (hanja/audio/s/<글자 코드>_k1.mp3 · k1 = 아이 말로 바꾼 판) */
  const sid = () => ({id: 's/' + C.map(c => c.k.codePointAt(0).toString(16)).join('_') + '_k1'}), tell = () => { const b = $('.sj'); if (!b) return; play(sid()); b.onclick = e => { e.stopPropagation(); play(sid()); }; };

  /* 쭉 보기: s 묶음의 n 째 글자부터 권 끝까지 저절로(문제 없음) · 보던 자리는 권마다 기억 */
  const RUN = 'hanjaOne.run', runs = () => { try { return JSON.parse(localStorage.getItem(RUN)) || {}; } catch (e) { return {}; } };
  const mark = v => { try { localStorage.setItem(RUN, JSON.stringify({...runs(), [B]: v})); } catch (e) {} };
  async function run(s, n) {
    setHold(false); awake(); C = null; let r;
    while (SETS[s]) {
      if (C !== SETS[s]) await load(s);
      if (n < 0) n = C.length - 1;
      if (n < C.length) { mark([keyOf(C), n]); r = await letter(n, s + 1); }
      else if (C.say || C.jj) { app.className = 'end'; app.innerHTML = '<button class="back" aria-label="뒤로">‹</button>' + four() + ctl(); tell(); ph('say'); r = await lull(6000) || 'next'; }   /* 묶음 끝: 잇는 문장 */
      else r = 'next';
      if (r === 'back') break;
      if (r === 'next') { if (++n > C.length) { s++; n = 0; } } else if (--n < 0) { if (s) s--; else n = 0; }
    }
    if (!SETS[s]) mark(null);
    setHold(false); if (lock) lock.release().catch(() => {}); lock = null; app.className = ''; return !SETS[s];
  }

  /* 한 묶음 → 다음에 열 묶음 번호(-1 = 묶음 고르기) */
  async function set(s) {
    await load(s);
    for (let n = 0; n < C.length;) { n += await letter(n); if (n < 0) return -1; }
    app.className = '';
    let ok = 0, n = 0; for (const c of shuffle(C)) ok += await quiz(c, n++);
    try { localStorage.setItem(KEY, JSON.stringify([...new Set([...done(), keyOf(C)])])); } catch (e) {}
    app.className = 'end';
    app.innerHTML = `<button class="back" data-v="-1" aria-label="묶음 고르기">‹</button><div class="ok">바로 맞힌 글자<b>${ok} / ${C.length}</b></div>` + four()
      + `<div class="bt">${SETS[s + 1] ? `<button class="re" data-v="${s + 1}">다음 묶음 ›</button>` : ''}<button class="re w" data-v="${s}">처음부터</button></div>`;
    tell(); ph('end'); return +await choose('button:not(.sj)');
  }
  /* 묶음 고르기: 맨 위에 다음에 할 묶음(안 끝낸 첫 묶음) 하나 크게 · 아래에 모든 묶음 2열 */
  let from = false;   /* 쭉 보기의 시작할 곳을 고르는 중(글자를 톡하면 그 글자부터) */
  async function home() {
    const d = done(), ok = SETS.map(q => d.includes(keyOf(q))), nx = ok.indexOf(false), ks = (q, on) => q.map((c, j) => `<b class="k${j === on ? ' now' : ''}" data-n="${j}">${c.k}</b>`).join('');
    const [rk, rn] = runs()[B] || [], ri = SETS.findIndex(q => keyOf(q) === rk);   /* 쭉 보기에서 보던 자리 */
    await Promise.race([document.fonts.load('40px "Hanja Kyo"', SETS.flat().map(c => c.k).join('')), sleep(1500)]);
    app.className = 'home';
    app.innerHTML = (from ? '<button class="back" data-v="x" aria-label="뒤로">‹</button><h1>어디부터 볼까요?</h1>' : `<h1>${D.title}</h1>`)
      + (D.books[1].sets.length ? `<div class="books">${[2, 3, 0, 1].map(i => `<button data-v="b${i}"${i === B ? ' class="on"' : ''}>${D.books[i].name}</button>`).join('')}</div>` : '')
      + (from ? '' : '<button class="bk" data-v="k">글자 도둑맞은 책<span>하루 한 편 이야기</span></button>')   /* 이야기 책(story/ · 만드는 곳 = hanja_story/page.py web) */
      + (from ? ri < 0 ? '' : `<button class="nx" data-v="c"><span>보던 곳부터<i>${ri + 1}</i></span><div>${ks(SETS[ri], rn)}</div></button>` : '<button class="go" data-v="r">▶&#xFE0E; 쭉 보기</button>')
      + (from || nx < 0 ? '' : `<button class="nx" data-v="${nx}"><span>${ok.includes(true) ? '이어서' : '시작'}<i>${nx + 1}</i></span><div>${ks(SETS[nx])}</div></button>`)
      + `<div class="sets">${SETS.map((q, i) => `${q.head || ''}<button class="set${ok[i] ? ' ok1' : ''}" data-v="${i}"><i>${ok[i] ? '✓' : i + 1}</i><div>${ks(q)}</div></button>`).join('')}</div>`;
    app.scrollTop = 0; ph('home');
    const v = await choose('button');
    if (v === 'k') { location.href = 'story/?' + Date.now(); return new Promise(() => {}); }
    if (v === 'r' || v === 'x') { from = v === 'r'; return -1; }
    if (from && v[0] !== 'b') { if (await (v === 'c' ? run(ri, rn) : run(+v, at))) from = false; return -1; }
    if (v[0] !== 'b') return v;
    B = +v[1]; SETS = D.books[B].sets; return -1;
  }

  let s = Q.get('s') - 1;
  for (;;) s = SETS[s] ? await set(s) : await home();
})();
