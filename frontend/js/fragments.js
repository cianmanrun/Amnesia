(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  // Warm the offscreen frames just before this section enters the viewport.
  const gallery = document.getElementById('media');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry], observer) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      gallery.querySelectorAll('img').forEach(image => { image.loading = 'eager'; });
    }, { rootMargin: '320px' }).observe(gallery);
  }
  document.querySelectorAll('.fragment-album').forEach(album => {
    const pages = album.querySelector('.fragment-pages');
    const controls = album.querySelector('.fragment-controls');
    const [prev, next] = controls.querySelectorAll('button');
    const output = controls.querySelector('output');
    const count = pages.children.length;
    const number = n => String(n).padStart(2, '0');
    let index = 0;
    let target = null;

    function move(delta) {
      target = ((target ?? index) + delta + count) % count;
      pages.scrollTo({ left: pages.firstElementChild.getBoundingClientRect().width * target, behavior: motion.matches ? 'instant' : 'smooth' });
    }

    function sync() {
      const current = Math.max(0, Math.min(count - 1, Math.round(pages.scrollLeft / pages.firstElementChild.getBoundingClientRect().width)));
      if (index !== current) {
        index = current;
        output.value = number(index + 1) + ' / ' + number(count);
      }
      if (target === current) target = null;
    }

    prev.onclick = () => move(-1);
    next.onclick = () => move(1);
    pages.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      move(event.key === 'ArrowLeft' ? -1 : 1);
    });
    pages.addEventListener('scroll', sync, { passive: true });
    pages.addEventListener('scrollend', () => { target = null; sync(); });
    pages.addEventListener('pointerdown', () => { target = null; });
    controls.hidden = false;
    sync();
  });
})();
