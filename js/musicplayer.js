// Music player (ported 1:1 from olliveen.neocities.org homepage player)
// inline SVG icons (replaces FontAwesome)
var PLAY_SVG  = '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
var PAUSE_SVG = '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>';

// initiate variables
let track_name = document.querySelector(".songtitle");
let playpause_btn = document.querySelector(".playpause-track");
let next_btn = document.querySelector(".next-track");
let prev_btn = document.querySelector(".prev-track");

let seek_slider = document.querySelector(".seek_slider");
let curr_time = document.querySelector(".current-time");
let total_duration = document.querySelector(".total-duration");

let track_index = 5;
let isPlaying = false;
let updateTimer;

// create new audio element
let curr_track = document.getElementById("xk-music");

// song list (same as source)
let track_list = [
    { name: "arcturus beaming - the crane wives", path: "https://files.catbox.moe/izak6f.mp3" },
    { name: "fine - lemon demon", path: "https://file.garden/Z4CmYzpdDSDFdkfS/song%20of%20the%20week/Fine%20%5Bde0kFiLuW0o%5D.mp3" },
    { name: "when you were young - the killers", path: "https://files.catbox.moe/imcgj6.mp3" },
    { name: "dive - olivia dean", path: "https://files.catbox.moe/6i6srt.mp3" },
    { name: "satellite - the night flight orchestra", path: "https://files.catbox.moe/e9j72t.mp3" },
    { name: "i/me/myself - will wood", path: "https://files.catbox.moe/m3ankh.mp3" },
    { name: "doritos & fritos - 100 gecs", path: "https://files.catbox.moe/vfjyz5.mp3" },
    { name: "jackie and wilson - hozier", path: "https://files.catbox.moe/mshwnh.mp3" },
    { name: "dead! - my chemical romance", path: "https://files.catbox.moe/usnohu.mp3" },
    { name: "say it (to my face) - meet me @ the altar", path: "https://files.catbox.moe/o23dhv.mp3" },
    { name: "dancing in the moonlight - king harvest", path: "https://files.catbox.moe/jpuby5.mp3" },
    { name: "lent - autoheart", path: "https://files.catbox.moe/l5sjv0.mp3" },
    { name: "the power of love - huey lewis & the news", path: "https://files.catbox.moe/0oooel.mp3" },
    { name: "barracuda - heart", path: "https://files.catbox.moe/trmw2w.mp3" },
];

function loadTrack(track_index) {
    clearInterval(updateTimer);
    resetValues();
    curr_track.src = track_list[track_index].path;
    curr_track.load();
    setTitle(track_list[track_index].name);
    updateTimer = setInterval(seekUpdate, 1000);
    curr_track.addEventListener("ended", nextTrack);
}

function resetValues() {
    curr_time.textContent = "0:00";
    total_duration.textContent = "0:00";
    seek_slider.value = 0;
}

function playpauseTrack() {
    if (!isPlaying) playTrack();
    else pauseTrack();
}

function playTrack() {
    curr_track.play();
    isPlaying = true;
    playpause_btn.innerHTML = PAUSE_SVG;
}

function pauseTrack() {
    curr_track.pause();
    isPlaying = false;
    playpause_btn.innerHTML = PLAY_SVG;
}

function nextTrack() {
    if (track_index < track_list.length - 1)
        track_index += 1;
    else track_index = 0;
    loadTrack(track_index);
    playTrack();
}

function prevTrack() {
    if (track_index > 0)
        track_index -= 1;
    else track_index = track_list.length - 1;
    loadTrack(track_index);
    playTrack();
}

function seekTo() {
    let seekto = curr_track.duration * (seek_slider.value / 100);
    curr_track.currentTime = seekto;
}

function seekUpdate() {
    let seekPosition = 0;
    if (!isNaN(curr_track.duration)) {
        seekPosition = curr_track.currentTime * (100 / curr_track.duration);
        seek_slider.value = seekPosition;

        let currentMinutes = Math.floor(curr_track.currentTime / 60);
        let currentSeconds = Math.floor(curr_track.currentTime - currentMinutes * 60);
        let durationMinutes = Math.floor(curr_track.duration / 60);
        let durationSeconds = Math.floor(curr_track.duration - durationMinutes * 60);

        if (currentSeconds < 10) { currentSeconds = "0" + currentSeconds; }
        if (durationSeconds < 10) { durationSeconds = "0" + durationSeconds; }

        curr_time.textContent = currentMinutes + ":" + currentSeconds;
        total_duration.textContent = durationMinutes + ":" + durationSeconds;
    }
}

function setTitle(nm){
    track_name.classList.remove("scrolling");
    track_name.innerHTML = '<span class="title-inner"></span>';
    var inner = track_name.querySelector(".title-inner");
    inner.textContent = nm;
    if (inner.scrollWidth > track_name.clientWidth) {
        var unit = nm + "\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0";
        inner.textContent = unit + unit;
        track_name.classList.add("scrolling");
    }
}

// load the default track (i/me/myself - will wood)
loadTrack(track_index);

// autoplay on open; browsers may block sound until first interaction, so retry then
function fattooPlay(){
    var p = curr_track.play();
    if (p && p.then) p.then(function(){ isPlaying = true; playpause_btn.innerHTML = PAUSE_SVG; }).catch(function(){});
}
fattooPlay();
function fattooFirstInteract(){
    if (!isPlaying) fattooPlay();
    window.removeEventListener("pointerdown", fattooFirstInteract);
    window.removeEventListener("keydown", fattooFirstInteract);
}
window.addEventListener("pointerdown", fattooFirstInteract);
window.addEventListener("keydown", fattooFirstInteract);
