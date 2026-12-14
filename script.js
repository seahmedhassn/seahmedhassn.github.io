// Load a YouTube player only when someone asks for it, so a page doesn't pull in every player up front.
document.querySelectorAll('.yt[data-id]').forEach(btn => {
  btn.addEventListener('click', () => {
    const box = document.createElement('div');
    box.className = btn.className;
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${btn.dataset.id}?autoplay=1&rel=0`;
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

// Techno Vision: the time of day slider from the apps. Minutes since midnight map to light settings,
// read between these stops: [minute, brightness, saturation, warm wash, night wash]. 17:40 is the photo as shot.
const clock = document.querySelector('.clock');
if (clock) {
  const stops = [[360, .6, .8, .35, .35], [450, .9, .95, .25, .05], [540, 1, 1, 0, 0], [1060, 1, 1, 0, 0],
    [1110, .93, 1.15, .5, 0], [1170, .62, .9, .3, .35], [1260, .38, .7, .05, .62], [1320, .32, .65, 0, .7]];
  const input = clock.querySelector('input'), out = clock.querySelector('output'), photo = clock.parentElement;
  const names = ['--sun', '--sat', '--warm', '--night'];
  const set = () => {
    const m = +input.value;
    const i = Math.max(1, stops.findIndex(s => s[0] >= m));
    const [a, b] = [stops[i - 1], stops[i]], f = (m - a[0]) / (b[0] - a[0]);
    names.forEach((n, k) => photo.style.setProperty(n, (a[k + 1] + (b[k + 1] - a[k + 1]) * f).toFixed(3)));
    out.textContent = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    input.setAttribute('aria-valuetext', out.textContent);
  };
  input.addEventListener('input', set);
  set();
  clock.hidden = false;
}
