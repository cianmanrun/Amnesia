// Silent excerpts from anabology's existing Claudia loops.
// Source: https://claudia.gallery/films/{slug}/loop.mp4 · https://claudia.gallery/use/
(() => {
  const tv = document.querySelector('.casio-tv-container');
  const screen = tv.querySelector('img');
  const stations = [
    ['the-cake-is-not-a-lie', 'The Cake Is Not a Lie'],
    ['airplane-mode', 'Airplane Mode'],
    ['clodyssey', 'Clodyssey'],
    ['bliss', 'Bliss'],
    ['escape-velocity', 'Escape Velocity'],
    ['whitepill', 'Whitepill'],
    ['dont-let-me-scroll', "Don't Let Me Scroll"],
    ['aero', 'Aero']
  ];
  let station = 0;

  function tune(delta) {
    station = (station + delta + stations.length) % stations.length;
    const [slug, title] = stations[station];
    screen.alt = 'Claudia in ' + title;
    screen.title = screen.alt + ' · Claudia by anabology';
    const src = './assets/gif/claudia/' + slug + '.gif';
    if (screen.getAttribute('src') !== src) screen.src = src;
  }

  tune(0);
  for (const [id, delta] of [['left-button', -1], ['right-button', 1]]) {
    tv.querySelector('#' + id).addEventListener('click', event => {
      event.preventDefault();
      tune(delta);
    });
  }
})();
