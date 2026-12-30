{
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)');
const make = (tag, cls, parent) => { const el = document.createElement(tag); if (cls) el.className = cls; parent.append(el); return el; };
let lang = 'en';

/* The next image arrives in bars from alternating sides */
const BARS = 5, runs = new WeakMap();
async function swap(view, src) {
  const base = $('img', view), id = (runs.get(view) || 0) + 1;
  runs.set(view, id);
  const latest = () => runs.get(view) === id;
  const pre = new Image(); pre.src = src;
  try { await pre.decode(); } catch {}
  if (!latest()) return;
  if (still.matches) { base.src = src; return; }
  const bars = await Promise.all(Array.from({ length: BARS }, (_, n) => {
    const bar = make('img', '', view);
    bar.src = src; bar.alt = '';
    bar.style.clipPath = `inset(${n * 100 / BARS}% 0 ${Math.max(0, 100 - (n + 1) * 100 / BARS - .3)}% 0)`;
    return bar.animate([{ transform: `translateX(${n % 2 ? -101 : 101}%)` }, { transform: 'none' }],
      { duration: 850, delay: n * 80, easing: 'cubic-bezier(.7,0,.15,1)', fill: 'both' }).finished.then(() => bar);
  }));
  if (latest()) { base.src = src; try { await base.decode(); } catch {} }
  bars.forEach(b => b.remove());
}
function reset(view, src) {
  runs.set(view, (runs.get(view) || 0) + 1);
  $$('img', view).slice(1).forEach(i => i.remove());
  $('img', view).src = src;
}

/* Project cards */
const dialog = $('#detail'), dView = $('.view', dialog), dThumbs = $('.thumbs', dialog);
let open = null, shot = 0;
const cards = PROJECTS.map(p => {
  const card = make('button', 'card', $('#list'));
  card.type = 'button';
  const view = make('span', 'view', card);
  view.style.display = 'block';
  const img = make('img', '', view); img.src = p.images[0].src; img.alt = ''; img.loading = 'lazy';
  const body = make('span', 'body', card);
  make('b', '', body).textContent = p.name;
  const text = make('span', '', body);
  make('i', '', card).textContent = '↗';
  card.addEventListener('click', () => {
    open = p; shot = 0;
    reset(dView, p.images[0].src);
    dThumbs.replaceChildren();
    if (p.images.length > 1) p.images.forEach((im, i) => {
      const b = make('button', '', dThumbs);
      b.type = 'button'; b.style.backgroundImage = `url("${im.src}")`;
      b.addEventListener('click', () => { if (i !== shot) { shot = i; detail(); swap(dView, im.src); } });
    });
    detail();
    dialog.showModal();
  });
  let n = 0, seen = false;
  new IntersectionObserver(e => { seen = e[0].isIntersecting; }, { threshold: .5 }).observe(view);
  if (p.images.length > 1) setInterval(() => {
    if (seen && !still.matches && !document.hidden && !dialog.open && !card.matches(':hover, :focus-visible')) swap(view, p.images[n = (n + 1) % p.images.length].src);
  }, 4500);
  return () => { text.textContent = p.text[lang]; };
});
function detail() {
  if (!open) return;
  const im = open.images[shot], link = $('.info a', dialog);
  $('#d-name').textContent = open.name;
  $('.part', dialog).textContent = open.part[lang];
  $('.text', dialog).textContent = open.text[lang];
  $('.caption b', dialog).textContent = im[lang][0];
  $('.caption span', dialog).textContent = im[lang][1];
  $('img', dView).alt = `${open.name}: ${im[lang][0]}`;
  link.href = open.link.url; link.textContent = open.link.label;
  $$('button', dThumbs).forEach((b, i) => {
    b.setAttribute('aria-label', open.images[i][lang][0]);
    i === shot ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current');
  });
}
$('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });

/* Language: English lives in the HTML, Portuguese in data-pt */
const texts = $$('[data-pt]').map(el => ({ el, en: el.textContent, pt: el.dataset.pt }));
const titles = { en: document.title, pt: 'Eduardo Abreu | Desenvolvedor full stack' };
const saved = () => { try { return localStorage.getItem('lang'); } catch { return null; } };
function setLang(l) {
  lang = l;
  texts.forEach(t => { t.el.textContent = t[l]; });
  cards.forEach(update => update());
  detail();
  $('.close').setAttribute('aria-label', l === 'pt' ? 'Fechar' : 'Close');
  document.title = titles[l];
  document.documentElement.lang = l === 'pt' ? 'pt-BR' : 'en';
  $$('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === l));
  const now = new Date(), months = (now.getFullYear() - 2023) * 12 + now.getMonth() - 5; // in tech since June 2023
  $('#uptime').textContent = `${Math.floor(months / 12)}${l === 'pt' ? 'a' : 'y'} ${months % 12}m`;
}
$$('[data-lang]').forEach(b => b.addEventListener('click', () => {
  try { localStorage.setItem('lang', b.dataset.lang); } catch {}
  setLang(b.dataset.lang);
}));

/* Top bar */
const links = $$('nav a'), sections = $$('main > section');
function draw() {
  $('#top').classList.toggle('solid', scrollY > 20);
  const at = sections.filter(s => s.getBoundingClientRect().top < innerHeight * .4).pop() || sections[0];
  links.forEach(a => a.hash === '#' + at.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
}
addEventListener('scroll', draw, { passive: true });
setLang(saved() || (navigator.language.toLowerCase().startsWith('pt') ? 'pt' : 'en'));
draw();
}
