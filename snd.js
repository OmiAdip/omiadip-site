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
    // mechanical key: sharp click + short low thock
    key: () => { if (!ok()) return; burst(0.007, 0.11, 'bandpass', 3200 + Math.random() * 800, 1.4); note(170 + Math.random() * 30, 0, 0.03, 0.05); },
    type: () => { if (!ok()) return; const n = performance.now(); if (n - last < 45) return; last = n; burst(0.006, 0.06, 'bandpass', 3000 + Math.random() * 1200, 1.4); note(180, 0, 0.02, 0.025); },
    tick: () => { if (!ok()) return; const n = performance.now(); if (n - last < 60) return; last = n; burst(0.006, 0.04, 'highpass', 5000); },
    click: () => { if (!ok()) return; burst(0.008, 0.12, 'bandpass', 2400, 1.2); note(560, 0, 0.025, 0.035); },
    tab: () => { if (!ok()) return; burst(0.01, 0.08, 'bandpass', 1500, 1); note(330, 0, 0.04, 0.04); },
  };
  document.addEventListener('click', (e) => { if (e.target.closest('a, button') && !e.target.closest('.sound-toggle')) window.oaSound.click(); });
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'sound-toggle';
  const show = () => { btn.textContent = muted ? '🔇' : '🔊'; btn.setAttribute('aria-label', muted ? 'Turn sound on' : 'Turn sound off'); btn.setAttribute('aria-pressed', String(!muted)); };
  btn.addEventListener('click', () => { muted = !muted; try { localStorage.setItem('oaMute', muted ? '1' : '0'); } catch {} show(); if (!muted) { unlock(); setTimeout(() => window.oaSound.click(), 30); } });
  show();
  document.body.appendChild(btn);
})();
