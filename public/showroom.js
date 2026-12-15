(() => {
  const hero = document.querySelector('.showroom');
  const slides = Array.from(hero.querySelectorAll('[data-slide]'));
  const controls = hero.querySelector('[data-controls]');
  const moving = matchMedia('(min-width: 1024px) and (prefers-reduced-motion: no-preference)');
  let selected = 0;
  let queued = false;
  function updateScene() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      const y = moving.matches ? Math.min(scrollY, hero.offsetHeight) * .095 : 0;
      hero.style.setProperty('--offset', y + 'px');
      queued = false;
    });
  }
  moving.addEventListener('change', updateScene);
  window.addEventListener('scroll', updateScene, {passive:true});
  updateScene();

  if (slides.length < 2) return;
  const format = n => String(n).padStart(2,'0');
  function select(i, animate = true) {
    hero.classList.toggle('changing', animate);
    selected = (i + slides.length) % slides.length;
    slides.forEach((s, index) => { s.hidden = selected !== index; });
    controls.querySelector('[data-index]').textContent = format(selected + 1);
    controls.style.setProperty('--progress', (selected+1)/slides.length);
    slides[(selected+1)%slides.length].querySelector('img').loading = 'eager';
  }
  controls.hidden = false;
  controls.querySelector('[data-count]').textContent = format(slides.length);
  controls.querySelectorAll('button').forEach(btn =>
    btn.addEventListener('click', () => select(selected + Number(btn.dataset.step))));
  controls.addEventListener('keydown', e => {
    const target = {ArrowRight:selected+1, ArrowLeft:selected-1, Home:0, End:slides.length-1}[e.key];
    if (target === undefined) return;
    e.preventDefault();
    select(target);
  });
  let start;
  hero.addEventListener('touchstart', e => {start = e.touches.length===1 ? e.touches[0] : null;}, {passive:true});
  hero.addEventListener('touchend', e => {
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > Math.max(Math.abs(dy)*1.5,52)) select(selected + (dx<0?1:-1));
    start = null;
  }, {passive:true});
  select(0,false);
})();
