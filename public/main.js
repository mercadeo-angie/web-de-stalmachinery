const menu = document.querySelector('.menu');
const nav = document.querySelector('#nav');
const header = document.querySelector('header');
const languageLinks = document.querySelectorAll('[data-lang-link]');
const selectedCategory = document.querySelector('.catalog-filter[aria-current="true"]');
const sections = Array.from(document.querySelectorAll('main section[id]'));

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
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') === 'false'));
header.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('click', (event) => {
  if (!header.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
window.matchMedia('(min-width: 881px)').addEventListener('change', () => setMenu(false));

function currentSection() {
  const threshold = Math.max(header.offsetHeight + 16, window.innerHeight * 0.32);
  return sections.filter(section => section.getBoundingClientRect().top <= threshold).at(-1) || sections[0];
}
function updateNavigation() {
  const current = currentSection();
  for (const link of nav.querySelectorAll('a')) {
    if (link.hash === '#' + current.id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
  for (const link of languageLinks) {
    link.search = selectedCategory?.search || '';
    if (current.id === 'home') link.hash = selectedCategory?.search ? 'products' : '';
    else link.hash = current.id;
  }
}
let queued = false;
window.addEventListener('scroll', () => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    updateNavigation();
    queued = false;
  });
}, {passive: true});
window.addEventListener('pageshow', updateNavigation);
window.addEventListener('resize', updateNavigation);
updateNavigation();
