// The old absolute /gif/ URLs don't exist in the Pages build.
// Cycle through the artwork shipped with this site, relative to index.html.
(() => {
  const tv = document.querySelector('.casio-tv-container');
  const screen = tv.querySelector('img');
  const stations = [screen.getAttribute('src'), './assets/pixels/wojak-solana.gif',
    './assets/gif/crab2.gif', './assets/gif/kao24.gif', './assets/gif/animryo.gif',
    './assets/gif/lukasatbk.gif', './assets/gif/rabbitwetting.gif', './assets/gif/world.gif'];
  let station = 0;
  for (const [id, delta] of [['left-button', -1], ['right-button', 1]]) {
    tv.querySelector('#' + id).addEventListener('click', event => {
      event.preventDefault();
      station = (station + delta + stations.length) % stations.length;
      screen.src = stations[station];
    });
  }
})();
