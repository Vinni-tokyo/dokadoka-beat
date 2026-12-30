/* 한자(천자문) 「그림 판」 시안 — 기획서 design/HANJA_PICTURE_STAGE_v1.md
   흐름: A 장면 보기 → B 익히기(훈음 · 소리 · 고리가 자리를 알려 줌 → 톡 → 그림이 움직임) · 구 듣고 따라 읽기 ×2 → C 글자 한 장 ×3 → D 다시 맞히기 8번 → E 「그림 ✓ n/8」 · 틀린 것만 다시
   자료만으로 돎: pic/index.json(샘플 목록) → pic/pic_<샘플>.json(자리 · 글자 짝 · 앉는 자리 · 움직임 · 구 · 글자 한 장 · 소리) — 꼴은 pic/README.md
   장면 SVG 는 받아서 그대로 넣고, 자리 이름 = 그룹 id · 움직임은 바깥에 싼 <g> 만 바꿈(그림 파일 안의 transform 값을 덮지 않게)
   ?p=<샘플> 샘플 고르기(없으면 첫 샘플) · ?shot=pic = D 화면 고정(소리 없음) · 끝나면 window.PIC_RESULT = {n, ok, chip} */
(function () {
  const $ = s => document.querySelector(s), sleep = ms => new Promise(r => setTimeout(r, ms));
  const Q = new URLSearchParams(location.search), SHOT = Q.get('shot');
  const NS = 'http://www.w3.org/2000/svg';
  const scene = $('#scene'), lay = $('#lay'), dock = $('#dock'), card = $('#card');
  let D, LIST, IDS, QS, N, svg, PB = {}, M = [], want = null, aTap = null;
  const ph = p => { document.body.dataset.ph = p; };

  /* ── 소리: 공개 판의 있는 음원만(글자 · 구) · 맞힘/틀림은 공개 판 SFX 와 같은 값 ── */
  let ac = null, cur = null, curEnd = null; const BYTES = {}, DEC = {};
  const snd = {
    on() { if (SHOT) return; if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (A) ac = new A(); } if (ac && ac.state === 'suspended') ac.resume(); },
    get(u) { return BYTES[u] || (BYTES[u] = SHOT ? Promise.resolve(null) : fetch(D.audio + u).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null)); },
    stop() { if (cur) { try { cur.onended = null; cur.stop(); } catch (e) {} cur = null; } if (curEnd) curEnd(); },
    /* 끝나면 소리 길이(초)로 풀림 · 소리가 없으면(못 받음 · 손짓 전) 0.6초 뒤 0 으로 풀림 */
    async play(u) {
      const a = await snd.get(u); if (!a || !ac) return sleep(600).then(() => 0);
      const buf = await (DEC[u] || (DEC[u] = new Promise(res => ac.decodeAudioData(a.slice(0), res, () => res(null)))));
      if (!buf) return sleep(600).then(() => 0);
      snd.stop(); const s = ac.createBufferSource(); s.buffer = buf; s.connect(ac.destination); cur = s; s.start();
      return new Promise(res => { let d = false; const f = () => { if (d) return; d = true; if (cur === s) cur = null; curEnd = null; res(buf.duration); }; curEnd = f; s.onended = f; setTimeout(f, buf.duration * 1000 + 400); });
    },
    tone(seq, vol) { if (!ac) return; const t0 = ac.currentTime + .01; for (const [f, st, du] of seq) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(vol, t0 + st); g.gain.exponentialRampToValueAtTime(.0005, t0 + st + du); o.connect(g).connect(ac.destination); o.start(t0 + st); o.stop(t0 + st + du + .02); } },
    good() { snd.tone([[988, 0, .07], [1319, .07, .08]], .05); try { navigator.vibrate && navigator.vibrate(18); } catch (e) {} },
    bad() { snd.tone([[147, 0, .12]], .04); }
  };

  /* ── 장면 ── */
  function wrap(el, cls) { const g = document.createElementNS(NS, 'g'); g.setAttribute('class', cls); el.parentNode.insertBefore(g, el); g.appendChild(el); return g; }
/* 움직임 하나 = {do, el(없으면 자리 그룹), at(몇째 글자의 움직임 · 기본 1), ms(기본 900), …값}
     rev: true 면 거꾸로 · move 옮기기(dx,dy) · scale 키우기/늘리기(s 또는 sx,sy · origin) · rotate 돌리기(deg · origin) · fade 투명도(from → to)
     line 줄 세우기(자식들을 from → to 한 줄로) · color 색 바꾸기(fill · stroke) · path 길 따라 가기(path = 장면 좌표 길) */
  function setup() {
    const r = svg.getBoundingClientRect(), k = D.view[0] / r.width, top = {};
    const wrapTop = (id, cls) => top[id] = wrap(top[id] || svg.querySelector('#' + id), cls);
    for (const id of IDS) {
      for (const m of D.spots[id].moves || []) {
        const o = {id, m, at: m.at == null ? 1 : m.at, ms: m.ms || 900, on: false}, eid = m.el || id, el = svg.querySelector('#' + eid);
        if (m.do === 'line') {   /* 자식마다 자기 자리 → 한 줄 위 자리까지 옮길 거리(왼쪽부터 차례로) */
          const ks = [...el.children].map(c => { const b = c.getBoundingClientRect(); return {c, x: (b.left + b.width / 2 - r.left) * k, y: (b.top + b.height / 2 - r.top) * k}; }).sort((a, b) => a.x - b.x);
          o.ws = ks.map((q, i) => { const t = ks.length > 1 ? i / (ks.length - 1) : .5, g = wrap(q.c, 'pw'); g.style.transitionDuration = o.ms + 'ms'; return {g, dx: m.from[0] + (m.to[0] - m.from[0]) * t - q.x, dy: m.from[1] + (m.to[1] - m.from[1]) * t - q.y}; });
        } else if (m.do === 'color') {   /* 칠(선)이 있는 것만 바꿈 */
          o.els = [el, ...el.querySelectorAll('*')].map(e => { const c = getComputedStyle(e); e.classList.add('pc'); e.style.transitionDuration = o.ms + 'ms'; return [e, m.fill && c.fill !== 'none', m.stroke && c.stroke !== 'none']; });
        } else {
          o.w = wrapTop(eid, m.do === 'path' ? 'pp' : 'pw'); o.w.style.transitionDuration = o.ms + 'ms';
          if (m.origin) o.w.style.transformOrigin = m.origin[0] + 'px ' + m.origin[1] + 'px';
          if (m.do === 'fade' && m.from != null) o.w.style.opacity = m.from;
          if (m.do === 'path') { o.p = document.createElementNS(NS, 'path'); o.p.setAttribute('d', m.path); o.p.setAttribute('fill', 'none'); o.p.setAttribute('pointer-events', 'none'); svg.append(o.p); }
        }
        M.push(o);
      }
      PB[id] = wrapTop(id, 'pb');
    }
    reset();   /* 처음 모습(rev · fade from) */
  }
  function setM(o, on) {
    const m = o.m, st = o.w && o.w.style; on = on !== !!m.rev; o.on = on;   /* rev = 거꾸로(바뀐 모습에서 시작해 그린 모습으로) */
    if (m.do === 'move') st.transform = on ? `translate(${m.dx || 0}px,${m.dy || 0}px)` : '';
    else if (m.do === 'scale') st.transform = on ? `scale(${m.sx || m.s || 1},${m.sy || m.s || 1})` : '';
    else if (m.do === 'rotate') st.transform = on ? `rotate(${m.deg}deg)` : '';
    else if (m.do === 'fade') st.opacity = on ? m.to : m.from == null ? '' : m.from;
    else if (m.do === 'line') for (const q of o.ws) q.g.style.transform = on ? `translate(${q.dx}px,${q.dy}px)` : '';
    else if (m.do === 'color') for (const [e, f, k] of o.els) { if (f) e.style.fill = on ? m.fill : ''; if (k) e.style.stroke = on ? m.stroke : ''; }
    else if (m.do === 'path') {
      cancelAnimationFrame(o.raf); if (!on) return void (st.transform = '');
      const L = o.p.getTotalLength(), a = o.p.getPointAtLength(0), put = t => { const q = o.p.getPointAtLength(L * t); st.transform = `translate(${q.x - a.x}px,${q.y - a.y}px)`; };
      if (svg.classList.contains('nt')) return put(1);
      const t0 = performance.now(), f = n => { const t = Math.min(1, (n - t0) / o.ms); put(t < .5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t)); if (t < 1) o.raf = requestAnimationFrame(f); }; o.raf = requestAnimationFrame(f);
    }
  }
  /* 그 자리의 at 째 글자 움직임(at 없으면 모두) 켜고 끄기 · 있나 · 다 켜고 끝날 때까지 기다림 */
  const mv = (id, at) => M.filter(o => o.id === id && (at == null || o.at === at));
  const move = (id, at, on) => mv(id, at).forEach(o => setM(o, on));
  const motion = (id, at) => { const l = mv(id, at); if (!l.length) return Promise.resolve(); move(id, at, true); return sleep(Math.max(...l.map(o => o.ms))); };
  const still = f => { svg.classList.add('nt'); f(); svg.getBoundingClientRect(); svg.classList.remove('nt'); };   /* 움직임 없이 바로 */
  function reset() { still(() => { for (const id of IDS) move(id, null, false); }); lay.textContent = ''; }
  /* 숨쉬기: 적힌 자리만(strong = 또렷이) · 끝낸 자리는 멈춤 */
  function breathe(ids, strong) { for (const id of IDS) { const on = ids.includes(id); PB[id].classList.toggle('br1', on && !!strong); PB[id].classList.toggle('br', on && !strong); } }
  const off = id => mv(id).reduce((a, o) => { if (!o.on || (o.m.el || id) !== id) return a;   /* 자리 그룹이 옮겨 간 만큼(옮기기 · 길 따라 가기) */
    if (o.m.do === 'move') return [a[0] + (o.m.dx || 0), a[1] + (o.m.dy || 0)];
    if (o.m.do === 'path') { const p = o.p.getPointAtLength(0), q = o.p.getPointAtLength(o.p.getTotalLength()); return [a[0] + q.x - p.x, a[1] + q.y - p.y]; }
    return a; }, [0, 0]);
  const pct = (x, y) => `left:${x / D.view[0] * 100}%;top:${y / D.view[1] * 100}%`;
  /* 톡 자리: 그림 그룹 → 글자가 앉는 빈자리(±24) → 넉넉한 네모 */
  function hitSpot(e) {
    const g = e.target.closest && e.target.closest(IDS.map(i => '#' + i).join(',')); if (g) return g.id;
    const r = scene.getBoundingClientRect(), k = D.view[0] / r.width, x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k;
    for (const id of IDS) for (const p of D.spots[id].seat) if (Math.abs(x - p[0]) <= 24 && Math.abs(y - p[1]) <= 24) return id;
    for (const id of IDS) { const b = D.spots[id].box, o = off(id); if (x >= b[0] + o[0] && x <= b[2] + o[0] && y >= b[1] + o[1] && y <= b[3] + o[1]) return id; }
    return null;
  }
  /* 맞는 자리 고리 · 다시 부르면 잠깐 빠르게 깜박 */
  function ring(id) {
    let i = lay.querySelector('.ring'); const b = D.spots[id].box, o = off(id), c = D.spots[id].ring || [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
    if (!i) { i = document.createElement('i'); i.className = 'ring'; lay.append(i); } else { i.classList.add('hot'); clearTimeout(i.t); i.t = setTimeout(() => i.classList.remove('hot'), 1400); }
    i.style.cssText = pct(c[0] + o[0], c[1] + o[1]);
  }
  const tip = () => { const t = dock.querySelector('.tip'); if (t) t.classList.add('on'); };
  /* 그 자리를 칠 때까지 기다림 → 처음에 바로 맞혔나
     B(익히기): 처음부터 고리 · 틀려도 소리·흔들림 없이 고리만 다시 깜박 / D(다시 맞히기): 한 번 틀리면 흔들림 + 고리 */
  function ask(id, mode) {
    return new Promise(res => {
      document.body.dataset.want = id; if (mode === 'B') ring(id);
      want = {id, miss: 0,
        tile() { tip(); if (mode === 'B') ring(id); },
        wrong() { this.miss++; if (mode === 'B') return ring(id); snd.bad(); const t = dock.querySelector('.tile'); t.classList.remove('sh', 'in'); void t.offsetWidth; t.classList.add('sh'); ring(id); },
        done() { want = null; delete document.body.dataset.want; const r = lay.querySelector('.ring'); if (r) r.remove(); res(this.miss === 0); }};
    });
  }
  scene.addEventListener('pointerdown', e => {
    snd.on(); const h = hitSpot(e);
    if (aTap) { if (h === D.first) aTap(true); return; }
    if (!want) return;
    if (h === want.id) want.done(); else want.wrong();
  });
  addEventListener('touchend', snd.on, {passive: true}); addEventListener('click', snd.on);

  /* ── 아래 칸 · 글자 앉히기 ── */
  const hn = (c, k) => `${k ? `<b class="hj">${c.k}</b>` : ''}${c.hun} ${c.eum}${c.more ? ` <small>· ${c.more}</small>` : ''}`;
  const pgH = (n, i) => `<div class="pg">${Array.from({length: n}, (_, j) => `<i${j < i ? ' class="on"' : ''}></i>`).join('')}</div>`;
  /* 큰 글자 칸 · o.cap 훈음(익히기) · o.tip 「그림에서 찾아 톡」 · o.pg [전체, 끝낸 수] 진행 점(다시 맞히기) · 칸을 누르면 한 줄 안내(+익히기는 고리) */
  function tile(c, o) {
    dock.innerHTML = `${o.pg ? pgH(o.pg[0], o.pg[1]) : ''}<div class="tile in hjB">${c.k}</div><div class="cap">${o.cap || ''}</div><div class="tip${o.tip ? ' on' : ''}">그림에서 찾아 톡</div>`;
    dock.querySelector('.tile').onpointerdown = () => { snd.on(); if (want) want.tile(); };
  }
  function cap(html, v) { const e = dock.querySelector('.cap'); e.innerHTML = html; e.classList.toggle('v', !!v); }
  function seatEl(c, id, i) { const p = D.spots[id].seat[i], b = document.createElement('b'); b.className = 'st hjB' + (i ? ' v' : ''); b.textContent = c.k; b.style.cssText = pct(p[0], p[1]); return b; }
  async function land(c, id, i) {   /* 타일 → 자리 280ms */
    const t = dock.querySelector('.tile'), a = t.getBoundingClientRect(), b = seatEl(c, id, i); b.style.visibility = 'hidden'; lay.append(b);
    const z = b.getBoundingClientRect(), s = z.width / a.width, f = document.createElement('b'); f.className = 'fly hjB' + (i ? ' v' : ''); f.textContent = c.k;
    f.style.cssText = `width:${a.width}px;height:${a.height}px;font-size:${getComputedStyle(t).fontSize};transform:translate(${a.left}px,${a.top}px)`;
    t.textContent = ''; t.classList.add('off'); dock.querySelector('.tip').classList.remove('on'); document.body.append(f); f.getBoundingClientRect();
    f.style.transform = `translate(${z.left}px,${z.top}px) scale(${s})`; await sleep(280); f.remove(); b.style.visibility = ''; return b;
  }

  /* ── 구: 소리 → 「따라 읽어요」 + 소리와 같은 길이의 쉼(마이크 없음) · 다시 듣기 단추 ── */
  const SPK = '<svg viewBox="0 0 20 20" width="18" height="18"><path d="M3 8h3l4-3.5v11L6 12H3z" fill="currentColor"/><path d="M13 7a4 4 0 0 1 0 6M15.2 4.6a7 7 0 0 1 0 10.8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
  async function showGu(g) {
    dock.innerHTML = `<div class="gu"><div class="han hjB">${g.han}</div><div class="eum">${g.eum}</div><div class="ko">${g.ko}</div><div class="row"><span class="say">따라 읽어요<i></i></span><button class="re2">${SPK}다시 듣기</button></div></div>`;
    const say = dock.querySelector('.say'), bar = say.querySelector('i'), bt = dock.querySelector('.re2'), click = () => new Promise(r => { bt.onclick = () => r('re'); });
    for (;;) {
      say.classList.remove('on');
      const d = await Promise.race([snd.play(g.audio), click()]); if (d === 're') { snd.stop(); continue; }
      const ms = Math.max(2000, d * 1000); bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = `bar ${ms}ms linear forwards`; say.classList.add('on');
      if (await Promise.race([sleep(ms), click()]) !== 're') break;
    }
  }

  /* ── C 글자 한 장: 그림들(보통 ① 그림 → ② 옛 꼴) → 지금 글자(글꼴) → 풀이 · 톡 = 다음 단계 하나(④에서 톡 = 다음 장) · 가만히 두면 자동 ── */
  async function showCard(cd) {
    const c = D.chars[cd.ch], n = cd.m.length; card.querySelector('.mor').innerHTML = cd.m.map(u => `<img alt="" src="${u}">`).join('') + `<b class="g hjB">${c.k}</b>`; card.querySelector('.dots').innerHTML = '<i></i>'.repeat(n + 1);
    const L = [...card.querySelectorAll('.mor>*')], dots = [...card.querySelectorAll('.dots i')], parts = card.querySelector('.parts'), ln = card.querySelector('.ln'), l2 = card.querySelector('.l2');
    card.querySelector('.tag').textContent = cd.tag; card.querySelector('.k').textContent = c.k; card.querySelector('.hn').innerHTML = hn(c);
    parts.innerHTML = cd.parts ? cd.parts.map(p => `<span><b>${p[0]}</b>${p[1]}${p[2] ? `<small>(${p[2]})</small>` : ''}</span>`).join('<u>+</u>') : '';
    ln.innerHTML = cd.line.replace(c.k, `<b>${c.k}</b>`); l2.innerHTML = [].concat(cd.line2 || []).join('<br>');
    const step = i => { card.dataset.step = i; L.forEach((e, j) => e.classList.toggle('on', j === Math.min(i, n))); dots.forEach((e, j) => e.classList.toggle('on', j <= i)); [parts, ln, l2].forEach(e => e.classList.toggle('on', i === n + 1)); };
    const tap = () => new Promise(r => { card.onpointerdown = () => { snd.on(); r('tap'); }; }), dur = [1150, ...Array(n - 1).fill(1200), 900];   /* 그림들 · 지금 글자 */
    step(0); card.hidden = false;
    for (let i = 0; i <= n; i++) { step(i); await Promise.race([sleep(dur[i]), tap()]); }
    step(n + 1);
    if (await Promise.race([Promise.all([snd.play(c.audio).then(() => sleep(1200)), sleep(3000 + (cd.hold || 0))]), tap()]) === 'tap') snd.stop();
    card.onpointerdown = null; card.hidden = true;
  }

  /* ── 한 판 ── */
  async function run() {
    let taught = false;
    ph('A'); dock.textContent = ''; breathe([D.first], 1);
    let early = await Promise.race([sleep(3000), new Promise(r => { aTap = r; })]); aTap = null;   /* 3초 안에 첫 자리를 치면 바로 시작(그 톡이 첫 답) */
    for (const g of D.gu) {
      ph('B');
      for (const it of g.items) {   /* 첫 글자는 내가 톡 · 뒤 글자는 그림이 움직인 뒤 따라 붙음 */
        const cs = it.ch.map(x => D.chars[x]), n = cs[0], i0 = it.i0;
        tile(n, {cap: hn(n), tip: !taught && !early}); breathe([it.spot], 1); const pN = snd.play(n.audio);   /* 훈음 + 글자 소리 먼저 */
        if (early) { early = false; await sleep(500); } else { await ask(it.spot, 'B'); taught = true; }
        breathe([]); await land(n, it.spot, i0); snd.good(); cap(hn(n, 1), i0);
        const d = (await Promise.all([pN, motion(it.spot, i0), cs.length > 1 && motion(it.spot, i0 + 1)]))[0];
        if (!d) await snd.play(n.audio);   /* 손짓 전이라 못 낸 첫 소리는 여기서 */
        for (let j = 1; j < cs.length; j++) { if (j > 1) await motion(it.spot, i0 + j); lay.append(seatEl(cs[j], it.spot, i0 + j)); cap(hn(cs[j], 1), 1); await snd.play(cs[j].audio); }
        await sleep(400);
      }
      await showGu(g);
    }
    ph('C'); for (const cd of D.cards || []) await showCard(cd);
    let miss = await again(QS.slice(), true);
    window.PIC_RESULT = {n: N, ok: N - miss.length, chip: '그림 ✓'};   /* 본편에서는 여기서 만나기로 넘어감 */
    for (;;) {
      const a = await end(miss);
      if (a === 'all') return location.reload();
      if (a === 'next') return void (location.search = '?p=' + LIST[(LIST.indexOf(D.id) + 1) % LIST.length]);
      const m = miss; miss = await again(QS.filter(q => m.includes(q[0])), false);
    }
  }
  /* D 다시 맞히기: 글자 없는 그림 · 섞은 순서 · 맞힌 글자는 0.8초 보였다 사라짐 · 움직씨는 문제가 뜰 때 움직임을 한 번 다시 보여 줌 → 틀린 글자 id 목록 */
  async function again(qs, intro) {
    const miss = [], left = {};
    if (SHOT) qs.unshift(qs.splice(Math.min(3, qs.length - 1), 1)[0]); else for (let i = qs.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [qs[i], qs[j]] = [qs[j], qs[i]]; }
    for (const q of qs) left[q[1]] = (left[q[1]] || 0) + 1;
    ph('D'); reset(); breathe([]);
    if (intro && !SHOT) { dock.innerHTML = `${pgH(qs.length, 0)}<div class="say1">이제 글자 없이<small>${qs.length}번</small></div>`; await sleep(1500); }
    for (let k = 0; k < qs.length; k++) {
      const [cid, id, i] = qs[k], c = D.chars[cid];
      tile(c, {pg: [qs.length, k]}); breathe(IDS.filter(x => left[x])); if (SHOT) return new Promise(() => {});
      if (mv(id, i).length) { still(() => mv(id).forEach(o => setM(o, o.at < i))); move(id, i, true); }   /* 그 글자 바로 앞 모습에서 그 움직임만 다시 */
      if (!await ask(id, 'D')) miss.push(cid);
      const b = await land(c, id, i); snd.good(); cap(hn(c, 1), i); snd.play(c.audio); dock.querySelectorAll('.pg i')[k].classList.add('on');
      left[id]--; breathe(IDS.filter(x => left[x]));
      await sleep(800); b.classList.add('out'); await sleep(800); b.remove();
    }
    return miss;
  }
  /* E 끝: 글자가 모두 앉은 그림(틀린 글자에 점) · 구 · 「틀린 n개만 다시」 + 「처음부터」 · 샘플이 둘 이상이면 「다른 그림」 → 누른 단추 */
  function end(miss) {
    ph('E'); breathe([]); const ks = miss.map(m => D.chars[m].k);
    lay.textContent = ''; still(() => { for (const id of IDS) move(id, null, true); });
    for (const q of QS) { const b = seatEl(D.chars[q[0]], q[1], q[2]); if (miss.includes(q[0])) b.classList.add('x'); lay.append(b); }
    dock.innerHTML = `<div class="end"><div class="ok">그림 ✓<b>${N - miss.length}/${N}</b><small>바로 맞힌 글자</small></div>`
      + D.gu.map(g => `<div class="g2"><span class="han hjB">${[...g.han].map(k => ks.includes(k) ? `<i class="x">${k}</i>` : k).join('')}</span><span class="eum">${g.eum}</span><div class="ko">${g.ko}</div></div>`).join('')
      + `<div class="bt">${miss.length ? `<button class="re m">틀린 ${miss.length}개만 다시</button>` : ''}<button class="re a">처음부터</button>${LIST.length > 1 ? '<button class="re nx">다른 그림 ›</button>' : ''}</div></div>`;
    return new Promise(r => { for (const b of dock.querySelectorAll('.re')) b.onclick = () => r(b.classList.contains('a') ? 'all' : b.classList.contains('nx') ? 'next' : 'miss'); });
  }

  (async function () {
    LIST = await (await fetch('pic/index.json')).json();
    const p = Q.get('p'); D = await (await fetch(`pic/pic_${LIST.includes(p) ? p : LIST[0]}.json`)).json();
    /* 자료 풀기: 자리 목록 · 자리마다 글자 차례(앉는 자리 번호) · 문제 목록 [글자, 자리, 앉는 자리 번호] · 소리 기본 주소 */
    IDS = Object.keys(D.spots); QS = []; const cnt = {};
    for (const k in D.chars) D.chars[k].audio = D.chars[k].audio || `hanja/audio/${k}.mp3`;
    for (const g of D.gu) { g.audio = g.audio || `hanja/audio/${g.id}.mp3`; for (const it of g.items) { it.i0 = cnt[it.spot] || 0; it.ch.forEach((c, j) => QS.push([c, it.spot, it.i0 + j])); cnt[it.spot] = it.i0 + it.ch.length; } }
    N = QS.length; D.first = D.first || D.gu[0].items[0].spot;
    $('#art').innerHTML = await (await fetch(D.scene)).text(); svg = $('#art svg');
    if (document.fonts && document.fonts.ready) await Promise.race([document.fonts.ready, sleep(1500)]);
    setup();
    if (SHOT === 'pic') return again(QS.slice(), false);
    for (const k in D.chars) snd.get(D.chars[k].audio); for (const g of D.gu) snd.get(g.audio);
    for (const cd of D.cards || []) for (const u of cd.m) new Image().src = u;
    run();
  })();
})();
