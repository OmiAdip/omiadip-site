(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const snd = (k) => window.oaSound?.[k]?.();
  const FORM_TO = ''; // email that receives the contact form (via formsubmit.co)
  document.getElementById('year').textContent = new Date().getFullYear();
  const clock = document.getElementById('clock');
  const tickClock = () => (clock.textContent = new Date().toTimeString().slice(0, 8));
  tickClock(); setInterval(tickClock, 1000);

  // typing: text types itself out when it scrolls into view
  const typeOut = (el, speed = 14) => new Promise((done) => {
    if (el.dataset.done) return done();
    el.dataset.done = 1;
    const txt = el.textContent.trim();
    if (reduce) return done();
    el.style.minHeight = el.offsetHeight + 'px';
    el.textContent = '';
    let i = 0;
    const step = () => {
      i = Math.min(txt.length, i + 2);
      el.textContent = txt.slice(0, i);
      if (txt[i - 1] !== ' ') snd('type');
      i < txt.length ? setTimeout(step, speed) : done();
    };
    step();
  });

  // short boot screen, once per visit
  const start = () => {
    typeOut(document.querySelector('.role'), 18);
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); typeOut(e.target); } }), { threshold: 0.6 });
    $$('[data-type]:not(.role)').forEach((el) => io.observe(el));
  };
  let seen = false;
  try { seen = sessionStorage.getItem('oaBoot') === '1'; sessionStorage.setItem('oaBoot', '1'); } catch {}
  if (reduce || seen) start();
  else {
    const boot = document.createElement('div');
    boot.id = 'boot'; boot.setAttribute('aria-hidden', 'true');
    document.body.appendChild(boot);
    const lines = [
      'OMI-ADIP BIOS v2.6',
      'CPU ........ HUMAN BRAIN @ 3.6 GHz   <span class="ok">OK</span>',
      'MEMORY ..... 640K (should be enough)  <span class="ok">OK</span>',
      'MODULES .... web · apps · ads · funnels · content  <span class="ok">OK</span>',
      'MOUNT ...... /ventures  5 FOUND',
      'STARTING OMI-ADIP OS',
    ];
    let i = 0, over = false;
    const finish = () => { if (over) return; over = true; boot.classList.add('out'); setTimeout(() => boot.remove(), 400); start(); removeEventListener('keydown', finish); };
    const next = () => {
      if (over) return;
      if (i < lines.length) { boot.insertAdjacentHTML('beforeend', `<p>${lines[i++]}</p>`); snd('type'); setTimeout(next, 220); return; }
      const bar = document.createElement('p'); boot.appendChild(bar); let k = 0;
      const fill = () => { if (over) return; bar.textContent = '[' + '█'.repeat(k) + '░'.repeat(24 - k) + '] ' + Math.round(k / 24 * 100) + '%'; if (k++ < 24) setTimeout(fill, 22); else setTimeout(finish, 250); };
      fill();
    };
    boot.addEventListener('click', finish); addEventListener('keydown', finish);
    next();
  }

  // glitch: the name twitches now and then
  const name = document.querySelector('.name');
  if (!reduce) setInterval(() => { name.classList.add('g'); setTimeout(() => name.classList.remove('g'), 220); }, 4200);
  $$('.glitch').forEach((g) => g.addEventListener('pointerenter', () => snd('type')));

  // windows: minimise buttons, title bar lights up on the window you are reading
  $$('.win').forEach((w) => {
    const b = w.querySelector('.tb button');
    b.setAttribute('aria-expanded', 'true');
    b.addEventListener('click', () => { const m = w.classList.toggle('min'); b.textContent = m ? '□' : '_'; b.setAttribute('aria-expanded', String(!m)); b.setAttribute('aria-label', m ? 'Restore window' : 'Minimise window'); snd('key'); });
  });
  const wins = $$('.win'), navA = $$('.bar nav a');
  const onScroll = () => {
    const y = innerHeight * 0.4;
    wins.forEach((w) => { const r = w.getBoundingClientRect(); w.classList.toggle('live', r.top < y && r.bottom > y); });
    const live = wins.filter((w) => w.classList.contains('live') && w.id).pop();
    navA.forEach((a) => a.classList.toggle('on', !!live && a.getAttribute('href') === '#' + live.id));
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // keys 1–6 jump to sections (not while typing)
  addEventListener('keydown', (e) => {
    if (e.target.matches('input') || e.metaKey || e.ctrlKey || e.altKey) return;
    const a = navA[+e.key - 1];
    if (a) { document.querySelector(a.getAttribute('href')).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); snd('key'); }
  });
  document.addEventListener('click', (e) => { if (e.target.closest('a, .btn')) snd('key'); });

  // method: ascii progress bars fill when visible
  const meters = $$('.meter');
  const draw = (m, k) => { const n = Math.max(8, Math.floor(m.parentElement.clientWidth / 10.5)), f = Math.round(n * k); m.textContent = '█'.repeat(f) + '░'.repeat(n - f); };
  meters.forEach((m) => draw(m, 0));
  const mio = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return; mio.disconnect();
    meters.forEach((m, i) => {
      const pc = m.parentElement.querySelector('.pc'), t0 = performance.now() + i * 350;
      const run = (t) => { const k = reduce ? 1 : Math.min(1, Math.max(0, (t - t0) / 1100)); draw(m, k); pc.textContent = Math.round(k * 100) + '%'; if (k < 1 && k > 0) snd('type'); if (k < 1) requestAnimationFrame(run); };
      requestAnimationFrame(run);
    });
  }, { threshold: 0.4 });
  mio.observe(document.querySelector('.steps'));
  addEventListener('resize', () => meters.forEach((m) => draw(m, parseInt(m.parentElement.querySelector('.pc').textContent) / 100 || 0)));

  // terminal
  const term = document.getElementById('term'), out = term.querySelector('.out'), input = document.getElementById('cmd');
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const print = (html, cls = '') => { out.insertAdjacentHTML('beforeend', `<p class="${cls}">${html}</p>`); term.scrollTop = term.scrollHeight; };
  const go = (id) => setTimeout(() => document.getElementById(id).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }), 400);
  const files = { 'readme.txt': 'about', 'services/': 'services', 'ventures.db': 'work', 'method.bat': 'method', 'contact.sh': 'contact' };
  const C = {
    help: () => print('commands:\n  chess       a mate-in-one puzzle\n  whoami      who runs this machine\n  about       the short version\n  services    what I build\n  ventures    things I started\n  method      how a project runs\n  contact     start a project\n  ls / cat    look around\n  date        system time\n  clear       clean the screen\n  sudo hire omi'),
    whoami: () => print('Omi Adip — government-registered developer.\nCrafting the web, creating your vision.', 'c'),
    about: () => print('One developer, five disciplines, zero templates.\nCode, design, ads, automation and content, all wired to one goal: more customers for you.'),
    services: () => { print('websites/  apps/  ads/  funnels/  content/', 'c'); print('→ scrolling to SERVICES/'); go('services'); },
    ventures: () => { print('001 Digital Conquering   002 Formula-Ads   003 OkayPlay\n004 Nature Road Shop     005 Skill Crafters', 'c'); go('work'); },
    method: () => { print('discover → build → launch → grow'); go('method'); },
    contact: () => { print('→ opening CONTACT.SH'); go('contact'); setTimeout(() => document.querySelector('#form input').focus({ preventScroll: true }), 900); },
    chess: () => { puzzle = true; print(BOARD, 'c'); print('White to move. Mate in 1. Type your move (e.g. Qd1) or "resign".'); },
    ls: () => print(Object.keys(files).join('   '), 'c'),
    cat: (a) => { const f = files[a?.toLowerCase()]; if (!f) return print(`cat: ${esc(a || '')}: No such file`, 'e'); print('→ opening ' + esc(a)); go(f); },
    date: () => print(new Date().toString()),
    clear: () => (out.innerHTML = ''),
    sudo: (a, all) => {
      if (all.join(' ') !== 'hire omi') return print('guest is not in the sudoers file. This incident will be reported.', 'e');
      print('[sudo] password for guest: ********');
      setTimeout(() => { print('ACCESS GRANTED. Opening the contact form...', 'c'); C.contact(); }, 600);
    },
    exit: () => print('There is no escape. Try <b>contact</b> instead.'),
  };
  C.work = C.ventures; C.hire = C.contact; C.cls = C.clear;
  let puzzle = false;
  const BOARD = `    a b c d e f g h
  +-----------------+
8 | . . . . . . k . | 8
7 | . . . . . p p p | 7
6 | . . . . . . . . | 6
5 | . . . . . . . . | 5
4 | . . . . . . . . | 4
3 | . . . . . . . . | 3
2 | . . . . . P P P | 2
1 | R . . . . . K . | 1
  +-----------------+
    a b c d e f g h`;
  const hist = []; let h = 0;
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' && hist.length) { h = Math.max(0, h - 1); input.value = hist[h]; e.preventDefault(); return; }
    if (e.key === 'ArrowDown') { h = Math.min(hist.length, h + 1); input.value = hist[h] || ''; e.preventDefault(); return; }
    if (e.key !== 'Enter') { if (e.key.length === 1 || e.key === 'Backspace') snd('key'); return; }
    const raw = input.value.trim(); input.value = '';
    print(`<span class="prompt"><b>guest@omiadip</b>:~$</span> ${esc(raw)}`);
    if (!raw) return;
    hist.push(raw); h = hist.length;
    if (puzzle && !C[raw.split(/\s+/)[0].toLowerCase()]) {
      const m = raw.replace(/[+#!?]/g, '').toLowerCase();
      if (m === 'resign') { puzzle = false; print('Answer: Ra8# — the back rank is sealed by its own pawns.'); }
      else if (m === 'ra8' || m === 'a1a8' || m === 'r1a8') { puzzle = false; print('Ra8# — CHECKMATE. Nice. You think like an engineer.', 'c'); }
      else print(`${esc(raw)}? Not mate. Try again, or type "resign".`, 'e');
      snd('key'); return;
    }
    const [cmd, ...args] = raw.split(/\s+/), fn = C[cmd.toLowerCase()];
    fn ? fn(args[0], args) : print(`command not found: ${esc(cmd)}. Type <b>help</b>.`, 'e');
    snd('key');
  });
  term.addEventListener('click', (e) => { if (!e.target.closest('a')) input.focus({ preventScroll: true }); });

  // board pins on the drawn microcontroller
  const pins = document.getElementById('pins');
  if (pins) {
    let html = '';
    for (let i = 0; i < 18; i++) html += `<rect x="${108 + i * 10.3}" y="33" width="5" height="5"/>`;
    for (let i = 0; i < 7; i++) html += `<rect x="${132 + i * 10.3}" y="211" width="5" height="5"/><rect x="${218 + i * 10.6}" y="211" width="5" height="5"/>`;
    for (let i = 0; i < 12; i++) html += `<rect x="${156 + i * 10.3}" y="122" width="4" height="6"/><rect x="${156 + i * 10.3}" y="162" width="4" height="6"/>`;
    pins.innerHTML = html;
  }

  // rubik's cube: drag to turn; scrambles and solves itself every few seconds while in view
  const COLORS = ['#e4f7e6', '#a8e6b0', '#6fc47c', '#3f8f4d', '#25613a', '#0f3a1f'];
  const cube = document.getElementById('cube'), stage = document.getElementById('stage'), msg = document.getElementById('cubeMsg');
  for (let f = 0; f < 6; f++) cube.insertAdjacentHTML('beforeend', `<div class="face f${f}">${'<i></i>'.repeat(9)}</div>`);
  const stickers = $$('.face i', cube);
  const solved = () => stickers.map((_, i) => COLORS[(i / 9) | 0]);
  let state = solved(), timers = [], t0 = 0;
  const paint = (stagger) => { timers.forEach(clearTimeout); timers = stickers.map((st, i) => setTimeout(() => { st.style.background = state[i]; if (stagger && i % 6 === 0) snd('type'); }, stagger ? i * stagger : 0)); };
  paint(0);
  const scramble = () => { for (let i = state.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [state[i], state[j]] = [state[j], state[i]]; } paint(8); t0 = performance.now(); msg.textContent = 'scrambled'; };
  const solve = () => { state = solved(); paint(14); msg.textContent = t0 ? `solved in ${((performance.now() - t0) / 1000).toFixed(2)}s` : 'solved'; t0 = 0; };
  let rx = -28, ry = 38, spin = !reduce, drag = null, seenCube = false, idle = 0;
  const pose = () => (cube.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`);
  pose();
  stage.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY }; spin = false; idle = performance.now(); stage.setPointerCapture(e.pointerId); });
  stage.addEventListener('pointermove', (e) => { if (!drag) return; ry += (e.clientX - drag.x) * 0.5; rx -= (e.clientY - drag.y) * 0.5; drag = { x: e.clientX, y: e.clientY }; pose(); snd('type'); });
  stage.addEventListener('pointerup', () => { drag = null; spin = !reduce; });
  const turn = () => { if (spin && seenCube) { ry += 0.25; pose(); } requestAnimationFrame(turn); };
  requestAnimationFrame(turn);
  new IntersectionObserver(([e]) => (seenCube = e.isIntersecting)).observe(stage);
  document.getElementById('scramble').addEventListener('click', () => { idle = performance.now(); scramble(); });
  document.getElementById('solve').addEventListener('click', () => { idle = performance.now(); solve(); });
  // demo loop: scramble, then solve 2.5 s later; waits while the visitor is playing with it
  if (!reduce) setInterval(() => {
    if (!seenCube || drag || performance.now() - idle < 12000) return;
    scramble(); setTimeout(() => { if (performance.now() - idle >= 12000) solve(); }, 2500);
  }, 7000);

  // contact form -> email via formsubmit.co; the board's TX LED blinks while sending
  const form = document.getElementById('form'), status = document.getElementById('status'), duino = document.querySelector('.duino');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    if (d._honey) return;
    let bad = null;
    [['name', d.name.trim()], ['email', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim())], ['message', d.message.trim()]].forEach(([k, ok]) => {
      const el = form.elements[k]; el.setAttribute('aria-invalid', String(!ok)); if (!ok && !bad) bad = el;
    });
    if (bad) { status.className = 'status e'; status.textContent = 'ERR: check the highlighted field.'; bad.focus(); return; }
    if (!FORM_TO) { status.className = 'status e'; status.textContent = 'ERR: form not wired yet.'; return; }
    status.className = 'status'; status.textContent = '> transmitting...'; duino.classList.add('tx');
    const ctl = new AbortController(), kill = setTimeout(() => ctl.abort(), 15000);
    try {
      const r = await fetch(`https://formsubmit.co/ajax/${FORM_TO}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ name: d.name, email: d.email, message: d.message, _subject: 'New project enquiry — omiadip.com', _template: 'table' }), signal: ctl.signal });
      if (!r.ok) throw new Error(r.status);
      status.className = 'status k'; status.textContent = '200 OK — message delivered. I will reply soon.'; form.reset();
    } catch { status.className = 'status e'; status.textContent = 'ERR: transmission failed. Try again in a minute.'; }
    clearTimeout(kill); duino.classList.remove('tx');
  });
})();
