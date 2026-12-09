// Sound effects, generated in the browser (no files). Browsers only allow sound after the first tap.
(() => {
  let ctx = null, muted = false;
  try { muted = localStorage.getItem('oaMute') === '1'; } catch {}
  const unlock = () => { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch {} } ctx?.resume?.(); };
  ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach((e) => addEventListener(e, unlock, { capture: true, passive: true }));
  let bus = null;
  const out = () => { if (!bus) { const comp = ctx.createDynamicsCompressor(), hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 160; bus = hp; hp.connect(comp).connect(ctx.destination); } return bus; };
  const ok = () => { if (muted || !ctx || ctx.state === 'closed') return false; if (ctx.state !== 'running') ctx.resume?.(); return true; };
  const note = (freq, at, dur, vol, glide = 1, type = 'sine') => {
    const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t); if (glide !== 1) o.frequency.exponentialRampToValueAtTime(freq * glide, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(out()); o.start(t); o.stop(t + dur + 0.03);
  };
  const burst = (dur, vol, type, freq, q = 0.7, at = 0) => {
    const t = ctx.currentTime + at, b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
    const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    n.buffer = b; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = vol;
    n.connect(f).connect(g).connect(out()); n.start(t);
  };
  let last = 0;
  window.oaSound = {
    tick: () => { if (!ok()) return; const n = performance.now(); if (n - last < 60) return; last = n; burst(0.006, 0.04, 'highpass', 5000); },
    click: () => { if (!ok()) return; burst(0.008, 0.12, 'bandpass', 2400, 1.2); note(560, 0, 0.025, 0.035); },
    tab: () => { if (!ok()) return; burst(0.01, 0.08, 'bandpass', 1500, 1); note(330, 0, 0.04, 0.04); },
    // crackle: a few tiny noise snaps plus a low buzz, like a spark gap
    zap: () => { if (!ok()) return; for (let i = 0; i < 6; i++) burst(0.012 + Math.random() * 0.02, 0.1, 'bandpass', 2000 + Math.random() * 4000, 0.9, i * 0.025 + Math.random() * 0.02); note(110, 0, 0.22, 0.05, 0.7, 'sawtooth'); },
    crackle: () => { if (!ok()) return; const n = performance.now(); if (n - last < 140) return; last = n; burst(0.01, 0.03, 'bandpass', 3000 + Math.random() * 3000, 1); },
  };
  document.addEventListener('click', (e) => { if (e.target.closest('a, button') && !e.target.closest('.sound-toggle')) window.oaSound.click(); });
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'sound-toggle';
  const show = () => { btn.textContent = muted ? '🔇' : '🔊'; btn.setAttribute('aria-label', muted ? 'Turn sound on' : 'Turn sound off'); btn.setAttribute('aria-pressed', String(!muted)); };
  btn.addEventListener('click', () => { muted = !muted; try { localStorage.setItem('oaMute', muted ? '1' : '0'); } catch {} show(); if (!muted) { unlock(); setTimeout(() => window.oaSound.click(), 30); } });
  show();
  document.body.appendChild(btn);
})();

(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  document.getElementById('year').textContent = new Date().getFullYear();

  // smooth scroll
  if (!reduce && window.Lenis) {
    const lenis = new Lenis({ lerp: 0.1 });
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => { const el = document.querySelector(a.getAttribute('href')); if (el) { e.preventDefault(); lenis.scrollTo(el, { offset: -20 }); } }));
  }

  // reveals + eyebrow scramble
  const glyphs = '▚▞▙▟#%&@<>/\\=+*';
  const scramble = (el) => {
    const txt = el.textContent; let f = 0;
    const run = () => { el.textContent = txt.split('').map((c, i) => (c === ' ' || i < f / 2 ? c : glyphs[(Math.random() * glyphs.length) | 0])).join(''); if (f++ < txt.length * 2) requestAnimationFrame(run); else el.textContent = txt; };
    run();
  };
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); io.unobserve(e.target);
    if (!reduce) $$('.scr', e.target).concat(e.target.matches('.scr') ? [e.target] : []).forEach(scramble);
    if (e.target.matches('.gauge')) { const n = e.target.querySelector('.needle'); n.style.transform = `rotate(${n.dataset.deg}deg)`; count(e.target.querySelector('[data-to]')); }
  }), { threshold: 0.2 });
  $$('.rv, .gauge').forEach((el) => io.observe(el));

  const count = (el) => {
    if (!el) return; const to = +el.dataset.to, t0 = performance.now();
    const step = (t) => { const k = Math.min(1, (t - t0) / 1600); el.textContent = String(Math.round(to * (1 - Math.pow(1 - k, 3)))).padStart(2, '0'); if (k < 1) requestAnimationFrame(step); };
    reduce ? (el.textContent = String(to).padStart(2, '0')) : requestAnimationFrame(step);
  };

  // statement: words light up as you scroll
  const st = document.querySelector('.say');
  st.innerHTML = st.innerHTML.replace(/(<em>.*?<\/em>|\S+)/g, (w) => w.startsWith('<em>') ? `<span class="w hot-k">${w.slice(4, -5)}</span>` : `<span class="w">${w}</span>`);
  const words = $$('.w', st);
  let lit = 0;
  const light = () => {
    const r = st.getBoundingClientRect(), k = Math.min(1, Math.max(0, (innerHeight * 0.8 - r.top) / (r.height + innerHeight * 0.3)));
    const n = Math.round(k * words.length);
    if (n > lit) window.oaSound.tick();
    words.forEach((w, i) => { w.classList.toggle('lit', i < n); w.classList.toggle('hot', i < n && w.classList.contains('hot-k')); });
    lit = n;
  };

  // nav: highlight current section + HUD readout
  const secs = $$('main > section[id]'), navA = $$('.links a');
  const volt = document.getElementById('volt'), secEl = document.getElementById('sec');
  let lastY = scrollY, speed = 0;
  const onScroll = () => {
    light();
    let cur = 0; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * 0.5) cur = i; });
    navA.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + secs[cur].id));
    if (secEl) secEl.textContent = `${String(cur + 1).padStart(2, '0')}/${String(secs.length).padStart(2, '0')}`;
    speed = Math.max(speed, Math.abs(scrollY - lastY)); lastY = scrollY;
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  if (volt) setInterval(() => { speed *= 0.6; volt.textContent = (112 + speed * 0.8 + Math.random() * 3).toFixed(1); }, 120);

  // click anywhere (not on controls) = discharge flash
  const flash = document.querySelector('.flash');
  addEventListener('pointerdown', (e) => {
    if (e.target.closest('a, button, input')) return;
    flash.style.setProperty('--fx', e.clientX + 'px'); flash.style.setProperty('--fy', e.clientY + 'px');
    flash.classList.add('on'); requestAnimationFrame(() => requestAnimationFrame(() => flash.classList.remove('on')));
    window.oaSound.zap();
  });

  if (reduce) return;

  // hero: lines rise in, letters push away from the pointer
  $$('.hero h1 .ln > span').forEach((s, i) => s.animate([{ transform: 'translateY(110%)' }, { transform: 'none' }], { duration: 1100, delay: 200 + i * 140, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
  $$('.mag').forEach((h) => {
    h.querySelectorAll('.ln > span').forEach((s) => { s.innerHTML = s.innerHTML.replace(/(<em>|<\/em>)|([^<>\s]+)/g, (m, tag, w) => tag || `<span class="wd">${[...w].map((c) => `<span>${c}</span>`).join('')}</span>`); });
    const letters = $$('span span', h).filter((s) => !s.children.length);
    h.addEventListener('pointermove', (e) => letters.forEach((l) => {
      const r = l.getBoundingClientRect(), dx = r.left + r.width / 2 - e.clientX, dy = r.top + r.height / 2 - e.clientY, d = Math.hypot(dx, dy);
      l.style.transform = d < 110 ? `translate(${dx / d * (110 - d) * 0.14}px, ${dy / d * (110 - d) * 0.14}px)` : '';
    }));
    h.addEventListener('pointerleave', () => letters.forEach((l) => (l.style.transform = '')));
  });

  // cursor ring
  const cur = document.querySelector('.cursor');
  if (matchMedia('(pointer: fine)').matches) {
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
    addEventListener('pointermove', (e) => { x = e.clientX; y = e.clientY; cur.classList.toggle('big', !!e.target.closest('a, button, .card, .row')); });
    const loop = () => { cx += (x - cx) * 0.2; cy += (y - cy) * 0.2; cur.style.transform = `translate(${cx}px, ${cy}px)`; requestAnimationFrame(loop); };
    loop();
  }

  // magnetic buttons
  $$('.btn').forEach((b) => {
    b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`; });
    b.addEventListener('pointerleave', () => (b.style.transform = ''));
  });

  // service cards: tilt + light follows pointer
  $$('.card').forEach((c) => {
    c.addEventListener('pointermove', (e) => {
      const r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      c.style.setProperty('--mx', px * 100 + '%'); c.style.setProperty('--my', py * 100 + '%');
      c.style.transform = `rotateX(${(0.5 - py) * 6}deg) rotateY(${(px - 0.5) * 8}deg)`;
    });
    c.addEventListener('pointerenter', () => window.oaSound.tick());
    c.addEventListener('pointerleave', () => (c.style.transform = ''));
  });
  $$('.row').forEach((r) => r.addEventListener('pointerenter', () => window.oaSound.crackle()));
})();

// method tabs: auto-advance with progress bar, pause button
(() => {
  const tabs = [...document.querySelectorAll('.tab')], panels = [...document.querySelectorAll('.panel')], pause = document.querySelector('.pause');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let i = 0, t0 = performance.now(), paused = reduce, seen = false;
  const DUR = 6000;
  const go = (n, user) => {
    i = (n + tabs.length) % tabs.length; t0 = performance.now();
    tabs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; t.querySelector('.bar').style.width = '0'; });
    panels.forEach((p, k) => (p.hidden = k !== i));
    if (user) window.oaSound.tab();
  };
  tabs.forEach((t, k) => {
    t.addEventListener('click', () => go(k, true));
    t.addEventListener('keydown', (e) => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); go(i + d, true); tabs[i].focus(); } });
  });
  pause.addEventListener('click', () => { paused = !paused; pause.textContent = paused ? '▶ Play' : '❚❚ Pause'; pause.setAttribute('aria-pressed', String(paused)); t0 = performance.now() - (parseFloat(tabs[i].querySelector('.bar').style.width) || 0) / 100 * DUR; });
  new IntersectionObserver(([e]) => (seen = e.isIntersecting)).observe(document.querySelector('.method'));
  const loop = (t) => {
    if (paused || !seen) t0 = t - (parseFloat(tabs[i].querySelector('.bar').style.width) || 0) / 100 * DUR;
    else { const k = (t - t0) / DUR; tabs[i].querySelector('.bar').style.width = Math.min(100, k * 100) + '%'; if (k >= 1) go(i + 1); }
    requestAnimationFrame(loop);
  };
  go(0); if (reduce) pause.textContent = '▶ Play';
  requestAnimationFrame(loop);
})();
