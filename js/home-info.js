(function () {
  const carousel = document.querySelector('.home-info-carousel');
  if (!carousel) return;
  const photos = carousel.querySelector('.home-info-photos');
  const previous = carousel.querySelector('.home-info-prev');
  const next = carousel.querySelector('.home-info-next');
  const play = carousel.querySelector('.home-info-play');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  // Reads --photo-gap from css/home-info.css, so the step always matches the CSS
  function gap() { return parseFloat(getComputedStyle(photos).columnGap) || 0; }
  const DELAY = 4000; // ms each photo stays before the next slides in

  function behavior() { return reduceMotion.matches ? 'auto' : 'smooth'; }
  function atEnd() { return photos.scrollLeft >= photos.scrollWidth - photos.clientWidth - 1; }
  function step() {
    const photo = photos.querySelector('.home-info-photo');
    return photo ? photo.getBoundingClientRect().width + gap() : photos.clientWidth;
  }

  function updateControls() {
    previous.disabled = photos.scrollLeft <= 1;
    next.disabled = atEnd();
  }
  function move(direction) {
    photos.scrollBy({ left: direction * (photos.clientWidth + gap()), behavior: behavior() });
  }

  // ---------- Autoplay ----------
  // Advances one photo at a time and loops back to the first.
  // Holds while the visitor hovers, focuses or touches the carousel,
  // while it is off screen or the tab is hidden, and never runs for
  // people who ask for reduced motion. The pause button stops it for good.
  let timer = null;
  let userPaused = reduceMotion.matches;
  let hovering = false;
  let focused = false;
  let visible = false;

  function advance() {
    if (atEnd()) photos.scrollTo({ left: 0, behavior: behavior() });
    else photos.scrollBy({ left: step(), behavior: behavior() });
  }
  function shouldRun() {
    return !userPaused && !hovering && !focused && visible && !document.hidden;
  }
  function sync() {
    if (shouldRun()) {
      if (!timer) timer = setInterval(advance, DELAY);
    } else if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }
  function setPaused(paused) {
    userPaused = paused;
    if (play) {
      play.setAttribute('aria-pressed', paused ? 'true' : 'false');
      play.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
    }
    sync();
  }

  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  if (play) play.addEventListener('click', () => setPaused(!userPaused));

  photos.addEventListener('scroll', updateControls, { passive: true });
  photos.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    move(event.key === 'ArrowRight' ? 1 : -1);
  });

  carousel.addEventListener('pointerenter', () => { hovering = true; sync(); });
  carousel.addEventListener('pointerleave', () => { hovering = false; sync(); });
  carousel.addEventListener('focusin', () => { focused = true; sync(); });
  carousel.addEventListener('focusout', (event) => {
    if (!carousel.contains(event.relatedTarget)) { focused = false; sync(); }
  });
  // A swipe on a touch screen means the visitor has taken over
  photos.addEventListener('touchstart', () => setPaused(true), { passive: true });
  document.addEventListener('visibilitychange', sync);
  reduceMotion.addEventListener('change', () => { if (reduceMotion.matches) setPaused(true); });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      sync();
    }, { threshold: 0.4 }).observe(carousel);
  } else {
    visible = true;
  }

  new ResizeObserver(updateControls).observe(photos);
  updateControls();
  setPaused(userPaused);
})();
