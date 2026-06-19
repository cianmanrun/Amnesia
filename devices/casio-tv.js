var images = ["/gif/wizard-orb.gif", "/gif/badapple.gif", "/gif/strangelove-chew.gif", "/gif/fmj.gif", "/gif/leek.gif", "/gif/rondoveneziano.gif", "/gif/teto.gif", "/gif/nyan.gif"];
var i = 0;

var container = document.querySelector(".casio-tv-container");
var img = container.querySelector("img");

container.querySelector("#right-button").onclick = function () {
  i++;
  if (i >= images.length) i = 0;
  img.src = images[i];
};

container.querySelector("#left-button").onclick = function () {
  i--;
  if (i < 0) i = images.length - 1;
  img.src = images[i];
};