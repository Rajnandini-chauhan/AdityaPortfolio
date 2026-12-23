{
  const $ = id => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const byId = id => WORKS.find(w => w.id === id);

  /* cards */
  const cover = w => w.file ? `posters/${w.file}.jpg`
    : `https://i.ytimg.com/vi/${w.yt}/${w.cover || (w.shape === 'tall' ? 'oar2' : 'maxresdefault')}.jpg`;
  for (const g of ['long', 'short', 'product']) {
    $(g).innerHTML = WORKS.filter(w => w.group === g).map(w => `
      <button class="card ${w.shape}" type="button" data-id="${w.id}">
        <div class="pic">
          <img src="${cover(w)}" alt="" loading="lazy">
          ${w.file && !calm ? `<video data-src="videos/loop/${w.file}.mp4" muted loop playsinline preload="none"></video>` : ''}
          <span class="play"></span>
        </div>
        <h3>${esc(w.title)}</h3><p>${esc(w.role)}</p>
      </button>`).join('');
  }

  /* The tall videos drift slowly and loop. They stop under a pointer, a finger or keyboard focus. */
  const strip = $('short'), one = strip.innerHTML;
  strip.innerHTML = one + one + one;
  const tall = [...strip.children], count = tall.length / 3;
  tall.slice(count).forEach(c => { c.tabIndex = -1; c.ariaHidden = 'true'; });
  const lap = () => tall[count].offsetLeft - tall[0].offsetLeft;
  let pos = 0, hold = 0, over = false, inView = false, then = 0;
  const wait = ms => { hold = Math.max(hold, performance.now() + ms); };
  const wrap = () => { const L = lap(); if (strip.scrollLeft >= L) strip.scrollLeft -= L; pos = strip.scrollLeft; };
  function drift(t) {
    const dt = Math.min(50, t - then); then = t;
    if (inView && !over && t > hold && !document.querySelector('dialog[open]')) {
      pos += dt * .028;
      const L = lap(); if (pos >= L) pos -= L;
      strip.scrollLeft = pos;
    } else pos = strip.scrollLeft;
    if (inView) requestAnimationFrame(drift);
  }
  const near = new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !inView && !calm) { inView = true; requestAnimationFrame(t => { then = t; drift(t); }); }
    if (!e.isIntersecting) inView = false;
  });
  near.observe(strip);
  const area = strip.parentElement;
  area.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') over = true; });
  area.addEventListener('pointerleave', () => { over = false; });
  area.addEventListener('focusin', () => wait(6000));
  strip.addEventListener('touchstart', () => wait(1e6), { passive: true });
  strip.addEventListener('touchend', () => { hold = performance.now() + 2500; }, { passive: true });
  strip.addEventListener('wheel', () => wait(1500), { passive: true });
  const nudge = d => {
    wrap();
    if (d < 0 && strip.scrollLeft < tall[1].offsetLeft - tall[0].offsetLeft) strip.scrollLeft += lap();
    wait(3500);
    strip.scrollBy({ left: d * (tall[1].offsetLeft - tall[0].offsetLeft), behavior: calm ? 'auto' : 'smooth' });
  };
  $('back').onclick = () => nudge(-1);
  $('fwd').onclick = () => nudge(1);

  document.addEventListener('click', e => {
    const c = e.target.closest('.card');
    if (c) show(c.dataset.id);
  });
  const loops = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting }) => {
    if (!isIntersecting) return v.pause();
    if (!v.src) { v.src = v.dataset.src; v.onplaying = () => v.classList.add('on'); }
    v.play().catch(() => {});
  }), { threshold: .4 });
  document.querySelectorAll('.pic video').forEach(v => loops.observe(v));

  /* player */
  const dlg = $('player');
  let at = 0, resume = false;
  function show(id) {
    const w = byId(id);
    if (!w) return;
    at = WORKS.indexOf(w);
    dlg.className = w.shape;
    $('screen').innerHTML = w.file
      ? `<video src="videos/full/${w.file}.mp4" poster="posters/${w.file}.jpg" controls autoplay playsinline></video>`
      : `<iframe src="https://www.youtube-nocookie.com/embed/${w.yt}?autoplay=1&rel=0&playsinline=1" title="${esc(w.title)}" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
    $('ptitle').textContent = w.title;
    $('prole').textContent = w.role;
    $('ptext').textContent = w.text;
    $('pcredit').textContent = w.credit || '';
    if (!dlg.open) { resume = !reel.paused; reel.pause(); dlg.showModal(); document.documentElement.style.overflow = 'hidden'; }
    history.replaceState(null, '', '#' + w.id);
  }
  const step = n => show(WORKS[(at + n + WORKS.length) % WORKS.length].id);
  $('close').onclick = () => dlg.close();
  $('prev').onclick = () => step(-1);
  $('next').onclick = () => step(1);
  dlg.addEventListener('close', () => {
    if (dlg.open) return;
    $('screen').innerHTML = '';
    document.documentElement.style.overflow = '';
    history.replaceState(null, '', location.pathname + location.search);
    if (resume) reel.play().catch(() => {});
  });

  /* timeline */
  const reel = $('reel'), deck = $('deck'), name = $('name'), head = $('head'), scrub = $('scrub');
  const END = REEL[REEL.length - 1].to;
  $('time').innerHTML = REEL.map(r => `<div class="bar" data-id="${r.id}" style="left:${r.from / END * 100}%;width:${(r.to - r.from) / END * 100}%;background:${r.color}"></div>`).join('');
  const bars = [...document.querySelectorAll('.bar')];

  /* The name is always as wide as the timeline. Letters near the playhead open up, the rest give way. */
  const letters = [...name.textContent].map(ch => {
    const s = document.createElement('span');
    s.textContent = ch === ' ' ? '\u00a0' : ch;
    s.ariaHidden = 'true';
    return s;
  });
  name.replaceChildren(...letters);
  const STOPS = [50, 75, 100, 125, 150];
  let adv = [], fs = 100, W = 0;
  const width = (i, w) => {
    const k = Math.min(3, Math.max(0, Math.floor((w - 50) / 25))), f = (w - STOPS[k]) / 25;
    return (adv[i][k] + (adv[i][k + 1] - adv[i][k]) * f) * fs;
  };
  function measure() {
    name.style.fontSize = '100px';
    adv = letters.map(() => []);
    for (const w of STOPS) {
      name.style.setProperty('--w', w);
      letters.forEach(l => l.style.removeProperty('--w'));
      letters.forEach((l, i) => adv[i].push(l.getBoundingClientRect().width / 100));
    }
    fit();
  }
  function fit() {
    const cs = getComputedStyle(deck);
    W = deck.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    fs = 1;
    fs = W / letters.reduce((s, _, i) => s + width(i, 88), 0);
    name.style.fontSize = fs + 'px';
    const top = name.offsetHeight;
    deck.style.setProperty('--cut', top + 'px');
    head.style.setProperty('--mark', top + 'px');
    draw(true);
  }
  let last = -1, now = '';
  function draw(force) {
    const t = Math.min(reel.currentTime || 0, END), p = t / END;
    if (!force && Math.abs(p - last) < .0004) return;
    last = p;
    head.style.transform = `translateX(${p * W}px)`;
    if (document.activeElement !== scrub || !held) scrub.value = t;
    const n = letters.length, near = letters.map((_, i) => Math.exp(-((((i + .5) / n - p) / .085) ** 2)));
    const at = lo => near.map(g => lo + (150 - lo) * g);
    let a = 50, b = 150;
    for (let k = 0; k < 9; k++) {
      const m = (a + b) / 2;
      at(m).reduce((s, w, i) => s + width(i, w), 0) > W ? b = m : a = m;
    }
    at(a).forEach((w, i) => letters[i].style.setProperty('--w', w.toFixed(1)));
    const r = REEL.find(r => t < r.to) || REEL[REEL.length - 1];
    if (r.id !== now) {
      now = r.id;
      $('open').textContent = byId(r.id).title;
      bars.forEach(x => x.classList.toggle('on', x.dataset.id === r.id));
    }
  }
  let raf = 0, held = false, seen = true;
  const tick = () => { draw(); raf = !reel.paused && seen ? requestAnimationFrame(tick) : 0; };
  const run = () => { if (!raf) raf = requestAnimationFrame(tick); };

  const icon = () => {
    $('toggle').innerHTML = reel.paused ? '<svg viewBox="0 0 20 20"><path d="M4 2l14 8-14 8z"/></svg>' : '<svg viewBox="0 0 20 20"><path d="M3 2h5v16H3zM12 2h5v16h-5z"/></svg>';
    $('toggle').setAttribute('aria-label', reel.paused ? 'Play showreel' : 'Pause showreel');
  };
  reel.addEventListener('play', () => { icon(); run(); });
  reel.addEventListener('pause', icon);
  reel.addEventListener('seeked', () => draw(true));
  $('toggle').onclick = () => reel.paused ? reel.play() : reel.pause();
  $('open').onclick = () => show(now);

  let was = false;
  scrub.addEventListener('pointerdown', () => { held = true; was = !reel.paused; reel.pause(); });
  scrub.addEventListener('input', () => { reel.currentTime = +scrub.value; });
  addEventListener('pointerup', () => { if (held) { held = false; if (was) reel.play().catch(() => {}); } });
  scrub.addEventListener('keydown', e => {
    if (e.key === 'Enter') show(now);
    if (e.key === ' ') { e.preventDefault(); $('toggle').click(); }
  });

  const heroSeen = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) run(); });
  heroSeen.observe(document.querySelector('.hero'));
  const resized = new ResizeObserver(() => { if (adv.length) fit(); });
  resized.observe(deck.parentElement);

  icon();
  measure();
  document.fonts.load("900 100px 'Anybody'", 'ADITYCHUN').then(measure);
  if (!calm) reel.play().catch(icon);

  /* contact */
  $('copy').onclick = async () => {
    try { await navigator.clipboard.writeText('adityapratap1322@gmail.com'); $('copy').textContent = 'Copied'; }
    catch { $('copy').textContent = 'Select the address to copy it'; }
    setTimeout(() => $('copy').textContent = 'Copy email', 2000);
  };

  /* a link such as #causal opens that video */
  const link = () => byId(location.hash.slice(1)) && show(location.hash.slice(1));
  addEventListener('hashchange', link);
  link();
}
