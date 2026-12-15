const menu = document.querySelector('.menu');
const nav = document.querySelector('#nav');
const header = document.querySelector('header');
const languageLinks = document.querySelectorAll('[data-lang-link]');
const languages = header.querySelector('.languages');
const sections = Array.from(document.querySelectorAll('main > section[id]'));
const pageParams = new URLSearchParams(location.search);
const languageParams = new URLSearchParams();
if (pageParams.has('category')) languageParams.set('category',pageParams.get('category'));
if (pageParams.get('preview') === '1' && document.getElementById('testimonials')) {
  languageParams.set('preview','1');
  for (const link of document.querySelectorAll('.catalog-filter, footer a[href*="?category="]')) {
    const url = new URL(link.href);
    url.searchParams.set('preview','1');
    link.href = url.href;
  }
}

const legacyModels = {
  '#faw-36m': 'truck-mounted-boom-pump-36m',
  '#sinotruk-38m': 'truck-mounted-boom-pump-38m',
  '#sp60-13-118rs': 'sp60-13-132rs',
  '#ap100': 'sp100-21-338',
  '#sp120': 'sp120-21-338',
  '#sp50': 'sp50-16-132',
};
const currentModel = legacyModels[location.hash];
if (currentModel && !document.getElementById(location.hash.slice(1)) && document.getElementById(currentModel)) {
  location.replace('#' + currentModel);
}

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? menu.dataset.close : menu.dataset.open);
  nav.classList.toggle('open', open);
}

menu.addEventListener('click', () => {
  languages.open = false;
  setMenu(!nav.classList.contains('open'));
});
document.addEventListener('click', (event) => {
  if (!menu.contains(event.target)) setMenu(false);
  if (!languages.contains(event.target) || event.target.closest('a')) languages.open = false;
});
document.addEventListener('focusin', (event) => {
  if (!languages.contains(event.target)) languages.open = false;
  if (!nav.contains(event.target) && event.target !== menu) setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (languages.open) {
    languages.open = false;
    languages.querySelector('summary').focus();
  } else if (nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
window.matchMedia('(min-width: 961px)').addEventListener('change', () => setMenu(false));

function currentSection() {
  const threshold = Math.max(header.offsetHeight + 16, window.innerHeight * 0.32);
  if (window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2) return sections.at(-1);
  return sections.filter(section => section.getBoundingClientRect().top <= threshold).at(-1) || sections[0];
}
function updateNavigation() {
  const current = currentSection();
  const focusedCard = current.id === 'products' && Array.from(document.querySelectorAll('.product')).find(card => {
    const {top,bottom} = card.getBoundingClientRect();
    return top <= header.offsetHeight + 40 && bottom > header.offsetHeight;
  });
  for (const link of nav.querySelectorAll('a')) {
    if (link.hash === '#' + current.id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
  // Opening the menu can scroll the browser to the focused header control.
  // Preserve the destination the user was reading when they opened it.
  if (languages.open) return;
  for (const link of languageLinks) {
    link.search = languageParams.toString();
    link.hash = focusedCard?.id || (current.id === 'home' ? '' : current.id);
  }
}
function openAdvantages() {
  if (location.hash === '#advantages') document.querySelector('#advantages').open = true;
}
openAdvantages();
window.addEventListener('hashchange', openAdvantages);
let queued = false;
window.addEventListener('scroll', () => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    updateNavigation();
    queued = false;
  });
}, {passive: true});
languages.addEventListener('toggle', () => { if (!languages.open) updateNavigation(); });
window.addEventListener('pageshow', updateNavigation);
window.addEventListener('resize', updateNavigation);
updateNavigation();
