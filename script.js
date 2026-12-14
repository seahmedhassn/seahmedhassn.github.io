// Load a player (YouTube, or Drive and Facebook through data-src) only when someone asks for it,
// so a page doesn't pull in every player up front.
document.querySelectorAll('.yt[data-id], .yt[data-src]').forEach(btn => {
  btn.addEventListener('click', () => {
    const box = document.createElement('div');
    box.className = btn.className;
    const f = document.createElement('iframe');
    f.src = btn.dataset.src || `https://www.youtube-nocookie.com/embed/${btn.dataset.id}?autoplay=1&rel=0`;
    f.title = btn.getAttribute('aria-label').replace(/^[^:]+: /, '');
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    box.append(f);
    btn.replaceWith(box);
    f.focus();
  });
});

// Simservices: on phones the nav sits above the hero photo, and its height depends on how the links wrap.
// The cable must start below it, so hand the real height to CSS.
const cableNav = document.querySelector('.hero .top');
if (cableNav && document.querySelector('.cable')) {
  const setNavH = () => document.documentElement.style.setProperty('--nav-h', cableNav.offsetHeight + 'px');
  setNavH();
  addEventListener('resize', setNavH);
}

// Flashcards and plan hotspots: one open at a time, toggled by their buttons.
document.querySelectorAll('[data-toggle-group]').forEach(group => {
  const buttons = group.querySelectorAll('button[aria-expanded]');
  buttons.forEach(b => b.addEventListener('click', () => {
    const open = b.getAttribute('aria-expanded') === 'true';
    buttons.forEach(o => o.setAttribute('aria-expanded', 'false'));
    b.setAttribute('aria-expanded', String(!open));
  }));
});

// Techno Vision: the time of day slider from the apps. Each stacked frame fades in between the
// previous frame's time and its own (minutes since midnight, read off the app's clock in the frame).
const clock = document.querySelector('.clock');
if (clock) {
  const input = clock.querySelector('input'), out = clock.querySelector('output');
  const frames = [...clock.parentElement.querySelectorAll('img[data-t]')];
  let prev = +input.min;
  const spans = frames.map(f => { const s = [prev, +f.dataset.t]; prev = s[1]; return s; });
  const set = () => {
    const m = +input.value;
    frames.forEach((f, i) => {
      const [a, b] = spans[i];
      f.style.setProperty('--o', Math.min(1, Math.max(0, (m - a) / (b - a))).toFixed(3));
    });
    out.textContent = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    input.setAttribute('aria-valuetext', out.textContent);
  };
  input.addEventListener('input', set);
  set();
  clock.hidden = false;
}

// Colour mode: the button forces light or dark by switching the site's own dark-mode media rules on or off,
// so each page keeps one dark block. With no saved choice the page follows the device.
const themeBtn = document.querySelector('.theme');
if (themeBtn) {
  const sys = matchMedia('(prefers-color-scheme: dark)');
  const rules = [];
  for (const sheet of document.styleSheets) {
    try { for (const r of sheet.cssRules) if (r.media && r.media.mediaText.includes('prefers-color-scheme: dark')) rules.push([r, r.media.mediaText]); }
    catch { /* cross-origin font sheet */ }
  }
  const apply = mode => {
    const dark = mode ? mode === 'dark' : sys.matches;
    rules.forEach(([r, text]) => { r.media.mediaText = mode ? text.replace('(prefers-color-scheme: dark)', dark ? '(min-width: 0px)' : '(max-width: 0px)') : text; });
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
    themeBtn.setAttribute('aria-pressed', dark);
  };
  let saved = null;
  try { saved = localStorage.getItem('theme'); } catch {}
  apply(saved);
  themeBtn.addEventListener('click', () => {
    saved = themeBtn.getAttribute('aria-pressed') === 'true' ? 'light' : 'dark';
    try { localStorage.setItem('theme', saved); } catch {}
    apply(saved);
  });
  sys.addEventListener('change', () => { if (!saved) apply(null); });
  themeBtn.hidden = false;
}
