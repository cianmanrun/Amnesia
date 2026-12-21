// The sidebar and the on-page player share one official stream and one playhead.
window.bindClaudiaRadio = ({ film, list, select, play, error }) => {
  const player = document.querySelector('#musicplayer');
  const title = player.querySelector('.songtitle');
  const status = player.querySelector('.radio-status');
  const toggle = player.querySelector('.playpause-track');
  const seek = player.querySelector('.seek_slider');
  const elapsed = player.querySelector('.current-time');
  const duration = player.querySelector('.total-duration');
  const paths = ['M8 5v14l11-7z', 'M6 5h4v14H6zM14 5h4v14h-4z'];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const time = n => Math.floor(n/60) + ':' + String(Math.floor(n%60)).padStart(2,'0');

  function heading() {
    const name = list.selectedOptions[0].text + ' · Claudia';
    title.classList.remove('scrolling');
    title.title = name;
    const inner = document.createElement('span');
    inner.className = 'title-inner';
    inner.textContent = name;
    title.replaceChildren(inner);
    if (!motion.matches && inner.scrollWidth > title.clientWidth - 12) {
      inner.textContent = (name + '\u00a0\u00a0\u00a0\u00a0\u00a0').repeat(2);
      title.classList.add('scrolling');
    }
  }
  function controls() {
    const playing = !film.paused && !film.muted && film.volume > 0 && !film.ended;
    toggle.querySelector('path').setAttribute('d',paths[+playing]);
    toggle.setAttribute('aria-label', playing ? 'Pause song' : 'Play song');
  }
  function timing() {
    const valid = Number.isFinite(film.duration) && film.duration > 0;
    elapsed.textContent = time(film.currentTime || 0);
    duration.textContent = valid ? time(film.duration) : '–:––';
    seek.disabled = !valid;
    seek.value = valid ? film.currentTime * 100 / film.duration : 0;
    seek.setAttribute('aria-valuetext', elapsed.textContent + ' of ' + duration.textContent);
  }
  function message(text) {
    status.hidden = !text;
    status.textContent = text || '';
    controls();
  }
  function sound() {
    film.muted = false;
    if (!film.volume) film.volume = 1;
  }
  function change(delta) {
    sound();
    select(list.selectedIndex + delta);
  }
  toggle.onclick = () => {
    if (!film.paused && !film.muted && film.volume > 0) { film.pause(); return; }
    sound();
    if (!error.hidden || (!film.currentSrc && !film.hasAttribute('src'))) change(0);
    else play();
  };
  player.querySelector('.prev-track').onclick = () => change(-1);
  player.querySelector('.next-track').onclick = () => change(1);
  player.querySelectorAll('[role="button"]').forEach(button => {
    button.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        if (!event.repeat) button.click();
      }
    });
  });
  seek.addEventListener('input', () => {
    if (Number.isFinite(film.duration)) film.currentTime = film.duration * Number(seek.value) / 100;
  });
  for (const event of ['timeupdate','loadedmetadata','durationchange','emptied']) film.addEventListener(event,timing);
  for (const event of ['play','pause','volumechange','ended']) film.addEventListener(event,controls);
  film.addEventListener('playing', () => message(''));
  film.addEventListener('waiting', () => { if (!film.muted) message('Buffering…'); });
  film.addEventListener('pause', () => { if (error.hidden) message(''); });
  new ResizeObserver(heading).observe(title);
  motion.addEventListener('change',heading);
  heading();
  controls();
  return { heading, message };
};
