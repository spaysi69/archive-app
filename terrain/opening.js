/*
 * The opening. The emblem draws itself while the map is being read behind it; then it goes to its place on the screen.
 * A tap goes straight to the work. It does not come again when the person was here two minutes ago (Android closes the page
 * while the camera is open), and stays a still image for people who asked for less movement.
 */
(() => {
  const root = document.documentElement, box = document.getElementById('open'), cv = box.querySelector('canvas'), still = box.querySelector('img');
  const get = k => { try { return localStorage.getItem(k); } catch { return null; } }, put = (k, v) => { try { localStorage.setItem(k, v); } catch { /* private browsing */ } };
  const dark = get('dark'), night = dark == null ? matchMedia('(prefers-color-scheme: dark)').matches : dark === '1', calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.dataset.theme = night ? 'dark' : 'light';
  const bar = (c, light) => { document.querySelector('meta[name=theme-color]').content = c; try { window.SigramPhone.tone(c, !!light); } catch { /* the page, or an application from before */ } };
  const own = () => bar(root.dataset.theme === 'dark' ? '#0a2f21' : '#0b4632');
  const here = () => put('here', Date.now()); addEventListener('pagehide', here); document.addEventListener('visibilitychange', here); setInterval(here, 3e4);

  let ready = false, ended = false, gone = false, film = null, playing = false;
  const O = window.Opening = { own, night: v => { put('dark', v ? '1' : '0'); own(); }, ready() { ready = true; leave(); }, over: true };
  const finish = () => { O.over = true; box.remove(); root.classList.remove('opening', 'landing'); };
  if (Date.now() - (+get('here') || 0) < 12e4) { gone = true; finish(); own(); return; }
  O.over = false; root.classList.add('opening'); bar(night ? '#0d1210' : '#f3f0e8', !night);

  /** the emblem goes to where the screen has it, and the paper goes away */
  function leave() {
    if (!ready || !ended || gone) return; gone = true; own();
    const to = document.querySelector('[data-crest]'), it = playing ? cv : still, a = it.getBoundingClientRect(), b = to && to.getBoundingClientRect();
    root.classList.add('landing'); if (calm || !b || !b.width) { box.classList.add('fade'); return setTimeout(finish, calm ? 0 : 240); }
    if (film) film('land');
    // the square of crest.webp inside the canvas: film.js, VIEW
    const k = playing ? { x: 30 / 1258, y: 36 / 1590, w: 1198 / 1258 } : { x: 0, y: 0, w: 1 }, s = b.width / (a.width * k.w);
    it.style.transform = `translate(${b.left - a.left - a.width * k.x * s}px, ${b.top - a.top - a.height * k.y * s}px) scale(${s})`;
    setTimeout(finish, 460);
  }
  const end = () => { ended = true; leave(); }, skip = () => { if (film) film('skip'); else end(); };
  const plain = () => { if (playing || ended) return; still.hidden = false; cv.hidden = true; setTimeout(end, calm ? 500 : 900); };
  box.onclick = skip; addEventListener('keydown', skip, { once: true });
  setTimeout(() => { if (!gone) { ready = true; ended = true; leave(); } }, 12000);   // whatever happens, the work is behind
  if (calm) return plain();

  const say = m => { if (m === 'start') { if (still.hidden && !ended) { playing = true; cv.classList.add('on'); } } else if (m === 'end') { if (playing) end(); } else { O.why = m; plain(); } };
  setTimeout(plain, 1800);   // the images are not there yet (first visit, slow network)
  const k = Math.min(devicePixelRatio || 1, 2), r = cv.getBoundingClientRect(); cv.width = Math.round(r.width * k); cv.height = Math.round(r.height * k);
  const base = new URL('./', location).href;
  try {
    if (!cv.transferControlToOffscreen || !window.Worker) throw 0;
    const w = new Worker('film.js'), c = cv.transferControlToOffscreen(); w.onmessage = e => say(e.data); w.onerror = () => say('fail'); w.postMessage({ canvas: c, base, night }, [c]); film = m => w.postMessage(m);
  } catch { const s = document.createElement('script'); s.src = 'film.js'; s.onerror = () => say('fail'); s.onload = () => window.Film(cv, base, night, say).then(f => { film = m => f[m](); }, () => say('fail')); document.head.append(s); }
})();
