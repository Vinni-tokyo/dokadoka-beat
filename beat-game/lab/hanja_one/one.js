/* 한 글자 한 그림(시안): 글자마다 이야기(장면) → 톡/자동 → 조각이 하나씩 꼴로 → 글자 → 톡 → 다음 글자 · 네 글자 뒤 그림 보고 고르기 4문제 → 끝
   자료 data.json — parts 차례 = 그림 조각 p1 · p2 · p3 · g = 꼴 위에 겹치는 글자 [가운데 x, 밑줄 y, 크기](360 눈금) */
(async function () {
  const app = document.getElementById('app'), $ = s => app.querySelector(s), sleep = ms => new Promise(r => setTimeout(r, ms));
  const ph = p => { document.body.dataset.ph = p; };
  const D = await (await fetch('data.json?v=1')).json(), C = D.chars;

  /* 소리: 첫 손짓 전에는 못 내므로 밀린 소리를 첫 톡에서 냄 */
  const ac = new (window.AudioContext || window.webkitAudioContext)(), BUF = {}; let cur = null, late = null;
  const buf = id => BUF[id] || (BUF[id] = fetch(D.audio + id + '.mp3').then(r => r.arrayBuffer()).then(a => ac.decodeAudioData(a)).catch(() => null));
  async function play(id) {
    late = id; if (ac.state !== 'running') return;
    const b = await buf(id); if (!b || late !== id) return;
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
  const stage = async c => `<div class="stage">${await svg(c, 1)}${await svg(c, 2)}${glyph(c)}</div>`;
  const see = (el, on) => { if (el) { el.classList.add('f'); el.style.opacity = on ? '' : 0; } };
  /* 조각 id(bg · p1 …)를 꼴로 / 장면으로 */
  const toShape = (id, on) => { see($('#a_' + id), !on); see($('#b_' + id), on); };
  const ids = c => ['bg', ...c.parts.map((_, i) => 'p' + (i + 1))];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

  async function letter(n) {
    const c = C[n];
    app.innerHTML = dots(n, n > 0)
      + `<div class="hd"><b class="k">${c.k}</b><div><div class="hn">${c.hun} ${c.eum}</div><span class="tag">${D.tag}</span></div></div>` + await stage(c)
      + `<div class="parts">${c.parts.map((p, i) => `<span style="--c:var(--p${i + 1})"><b class="k">${p[0]}</b>${p[1]}</span>`).join('+')}</div>`
      + `<p class="line">${c.line.join('<br>')}</p>`
      + `<div class="row"><div class="c"><img alt="" src="${url(c, 1)}"></div><u>→</u><div class="c"><img alt="" src="${url(c, 2)}"></div><u>→</u><div class="c">${glyph(c)}</div></div><div class="hint">톡</div>`;
    const g = $('.stage').lastElementChild, row = [...$('.row').children], chip = $('.parts').children, cell = k => row.slice(0, k * 2 + 1).forEach(e => e.classList.add('on'));
    ids(c).forEach(id => toShape(id, false)); see(g, false);
    ph('story'); play(c.id);
    if (await wait(4500) === 'back') return -1;
    ph('morph'); $('.hint').textContent = '';
    /* 배경 → 조각 하나씩(그 조각 설명에 불) → 글자 · 도중에 톡하면 끝 모습으로 */
    const acts = [() => { toShape('bg', true); cell(0); }, ...c.parts.map((_, i) => () => { toShape('p' + (i + 1), true); chip[i].classList.add('on'); }), () => cell(1), () => { see($('.stage').children[1], false); see(g, true); cell(2); }];
    let skip = false;
    for (const act of acts) { act(); if (!skip) { const r = await wait(850); if (r === 'back') return -1; skip = r === 'tap'; } }
    await sleep(300);   /* 빠른 두 번 톡에 다음 글자로 넘어가지 않게 */
    $('.hint').textContent = n < C.length - 1 ? '다음 글자 ›' : '그림 보고 맞히기 ›'; ph('done');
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
    $('.ask').innerHTML = `<b class="k">${c.k}</b>${c.hun} ${c.eum}`; ph('right'); play(c.id); await sleep(1900);
    return first;
  }

  C.forEach(c => { svg(c, 1); svg(c, 2); buf(c.id); });
  await Promise.race([document.fonts.load('40px "Hanja Kyo"', C.map(c => c.k + c.parts.map(p => p[0]).join('')).join('')), sleep(1500)]);
  for (;;) {
    app.className = '';
    for (let n = 0; n < C.length;) n += await letter(n);
    let ok = 0, n = 0; for (const c of shuffle(C)) ok += await quiz(c, n++);
    app.className = 'end';
    app.innerHTML = `<div class="ok">바로 맞힌 글자<b>${ok} / ${C.length}</b></div><div class="four">${C.map(c => `<div><b class="k">${c.k}</b>${c.hun} ${c.eum}</div>`).join('')}</div><button class="re">처음부터</button>`;
    ph('end'); await new Promise(r => { $('.re').onclick = e => { e.stopPropagation(); r(); }; });   /* 이 톡이 첫 글자까지 넘기지 않게 */
  }
})();
