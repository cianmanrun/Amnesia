(() => {
  const box = document.querySelector('.memory-cinema');
  const film = box.querySelector('video');
  const list = box.querySelector('select');
  const warning = box.querySelector('.mv-warning');
  const error = box.querySelector('.mv-error');
  const stamps = document.querySelectorAll('.claudia-stamps [data-film]');
  const music = document.querySelector('#xk-music');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const native = film.canPlayType('application/vnd.apple.mpegurl');
  const library = new URL('vendor/hls.light.min.js', document.currentScript.src);
  let ready, stream, revision = 0, inView = false, resume = false;
  const visible = () => !document.hidden && (inView || document.fullscreenElement === film || film.webkitDisplayingFullscreen);

  // Load the local HLS decoder only when a film is actually requested.
  function decoder() {
    if (!ready) ready = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = library.href;
      script.onload = resolve;
      script.onerror = () => { ready = null; reject(new Error('Decoder unavailable')); };
      document.head.append(script);
    });
    return ready;
  }

  function failed() {
    stream?.destroy();
    stream = null;
    resume = false;
    error.hidden = false;
  }

  function play() {
    const id = revision;
    if (!visible()) { resume = true; return; }
    resume = false;
    film.play().catch(e => {
      if (id !== revision || e.name === 'AbortError') return;
      // Native controls remain usable if autoplay requires a tap.
      if (e.name !== 'NotAllowedError') failed();
    });
  }

  async function select(index, autoplay = true) {
    const id = ++revision;
    const n = list.options.length;
    list.selectedIndex = (index + n) % n;
    const entry = list.selectedOptions[0];
    const slug = entry.value;
    stamps.forEach(stamp => {
      if (stamp.dataset.film === slug) stamp.setAttribute('aria-current', 'true');
      else stamp.removeAttribute('aria-current');
    });
    error.hidden = true;
    warning.hidden = !entry.dataset.warning;
    warning.textContent = warning.hidden ? '' : 'Photosensitivity · ' + entry.dataset.warning;
    box.querySelector('.mv-count').textContent = String(list.selectedIndex + 1).padStart(2, '0') + '/' + n;
    box.querySelectorAll('a').forEach(a => { a.href = 'https://claudia.gallery/' + slug + '/'; });
    film.setAttribute('aria-label', entry.text);
    film.poster = './assets/banners/claudia/' + slug + '.webp';
    resume = false;
    stream?.destroy();
    stream = null;
    film.pause();
    film.removeAttribute('src');
    film.load();
    const url = 'https://claudia.gallery/films/' + slug + '/hls/index.m3u8';
    if (native) {
      film.src = url;
      if (autoplay) play();
      return;
    }
    try {
      await decoder();
      if (revision !== id) return;
      if (!Hls.isSupported()) { failed(); return; }
      stream = new Hls({ maxBufferLength: 16, maxMaxBufferLength: 24, backBufferLength: 12 });
      stream.on(Hls.Events.ERROR, (_, data) => {
        if (revision === id && data.fatal) failed();
      });
      stream.on(Hls.Events.MANIFEST_PARSED, () => {
        if (revision === id && autoplay) play();
      });
      stream.loadSource(url);
      stream.attachMedia(film);
    } catch {
      if (revision === id) failed();
    }
  }

  function syncVisibility() {
    if (!visible()) {
      if (!film.paused && !film.ended) { resume = true; film.pause(); }
    } else if (!revision) select(0, !reduced.matches);
    else if (resume) play();
  }
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting && entry.intersectionRatio >= 0.15;
    syncVisibility();
  }, { threshold: [0, 0.15] }).observe(film);
  document.addEventListener('visibilitychange', syncVisibility);
  document.addEventListener('fullscreenchange', syncVisibility);
  box.querySelector('.mv-prev').onclick = () => select(list.selectedIndex - 1);
  box.querySelector('.mv-next').onclick = () => select(list.selectedIndex + 1);
  stamps.forEach(stamp => stamp.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const index = Array.from(list.options).findIndex(option => option.value === stamp.dataset.film);
    if (index < 0) return;
    event.preventDefault();
    box.scrollIntoView({ block: 'center', behavior: 'instant' });
    film.focus({ preventScroll: true });
    if (index === list.selectedIndex && revision && error.hidden) play();
    else select(index);
  }));
  list.onchange = () => select(list.selectedIndex);
  error.querySelector('button').onclick = () => select(list.selectedIndex);
  film.addEventListener('ended', () => select(list.selectedIndex + 1));
  film.addEventListener('error', () => { if (film.error && film.hasAttribute('src')) failed(); });

  // The sidebar radio and the films should never compete for sound.
  function quietRadio() {
    if (!film.muted && film.volume && !film.paused && music && !music.paused) {
      if (typeof pauseTrack === 'function') pauseTrack();
      else music.pause();
    }
  }
  film.addEventListener('playing', quietRadio);
  film.addEventListener('volumechange', quietRadio);
  music?.addEventListener('play', () => { film.muted = true; });
})();
