(() => {
  const hero = document.querySelector('.showroom');
  if (!hero) return;

  const stage = hero.querySelector('.showroom-stage');
  const slides = [...hero.querySelectorAll('[data-slide]')];
  const tabs = [...hero.querySelectorAll('[role="tab"]')];
  if (slides.length < 2) return;
  const playback = hero.querySelector('[data-playback]');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let selected = 0;
  let playing = !reducedMotion.matches;
  let onScreen = true;
  let hovering = false;
  let timer;
  let frame;

  function schedule() {
    clearTimeout(timer);
    if (playing && onScreen && !hovering && !document.hidden) {
      timer = setTimeout(() => selectSlide(selected + 1), 9000);
    }
  }

  function setPlaying(value) {
    playing = value;
    const label = value ? playback.dataset.pause : playback.dataset.play;
    playback.setAttribute('aria-label', label);
    playback.title = label;
    playback.classList.toggle('paused', !value);
    schedule();
  }

  function selectSlide(index) {
    hero.classList.add('has-changed');
    selected = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      const active = i === selected;
      slide.hidden = !active;
      tabs[i].tabIndex = active ? 0 : -1;
      tabs[i].setAttribute('aria-selected', String(active));
    });
    schedule();
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => {
      setPlaying(false);
      selectSlide(index);
    });
    tab.addEventListener('keydown', event => {
      const targets = {ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: tabs.length - 1};
      if (!(event.key in targets)) return;
      event.preventDefault();
      setPlaying(false);
      selectSlide(targets[event.key]);
      tabs[selected].focus({preventScroll: true});
    });
  });

  playback.addEventListener('click', () => {
    hovering = false;
    setPlaying(!playing);
  });
  hero.addEventListener('focusin', event => {
    if (event.target !== playback) setPlaying(false);
  });
  hero.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') {
      hovering = true;
      schedule();
    }
  });
  hero.addEventListener('pointerleave', () => {
    hovering = false;
    schedule();
  });

  let touch;
  stage.addEventListener('touchstart', event => {
    touch = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive: true});
  stage.addEventListener('touchcancel', () => { touch = null; }, {passive: true});
  stage.addEventListener('touchend', event => {
    if (!touch) return;
    const x = event.changedTouches[0].clientX - touch.clientX;
    const y = event.changedTouches[0].clientY - touch.clientY;
    touch = null;
    if (Math.abs(x) < 50 || Math.abs(x) < Math.abs(y) * 1.5) return;
    setPlaying(false);
    selectSlide(selected + (x < 0 ? 1 : -1));
  }, {passive: true});

  function paintDepth() {
    frame = null;
    const distance = Math.max(0, -stage.getBoundingClientRect().top);
    const shift = reducedMotion.matches ? 0 : Math.min(62, distance * 0.16);
    stage.style.setProperty('--photo-y', shift + 'px');
    stage.style.setProperty('--back-y', (-shift * 0.66) + 'px');
  }

  function requestDepth() {
    if (onScreen && frame == null) frame = requestAnimationFrame(paintDepth);
  }
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    schedule();
    requestDepth();
  }).observe(hero);
  window.addEventListener('scroll', requestDepth, {passive: true});
  window.addEventListener('resize', requestDepth);
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) setPlaying(false);
    paintDepth();
  });
  document.addEventListener('visibilitychange', schedule);
  hero.querySelector('[data-controls]').hidden = false;
  setPlaying(playing);
  paintDepth();
})();
