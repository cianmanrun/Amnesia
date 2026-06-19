const templateUrl = "http://img.youtube.com/vi/$VIDEOID/maxresdefault.jpg";
const templateUrlHqDefault = "http://img.youtube.com/vi/$VIDEOID/hqdefault.jpg";
let storedIDs = loadStoredIDs();

function isYouTubeURL(url) {
  const youtubeRegex = /^(https?:\/\/)?(www\.)?(m\.)?(youtube\.com\/(?:watch\?v=|embed\/|v\/|shorts\/|.*\/)([a-zA-Z0-9_-]{11})(?:[&?][^#]*)?|youtu\.be\/([a-zA-Z0-9_-]{11})(?:[?&][^#]*)?)$/;
  return youtubeRegex.test(url);
}

function extractYouTubeID(url) {
	const youtubeRegex = /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:watch\?v=|v\/|shorts\/|.*\/)([a-zA-Z0-9_-]+)|youtu\.be\/([a-zA-Z0-9_-]+))/;
	const match = url.match(youtubeRegex);
	return match ? match[1] || match[2] : null;
}

function checkInput() {
  document.getElementById('result').classList.remove("true", "false");
	const inputText = document.getElementById('urlInput').value.trim();
	if (inputText.length === 0) {
	  return;
	}
	const result = isYouTubeURL(inputText);
	console.log('isYoutubeURL: ', result);
  document.getElementById('result').classList.add(result ? "true" : "false");
	
	if (!result) {
		document.getElementById("thumbnail-img").src='loading.gif';
		document.getElementById("thumbnail-img-hqdefault").src='loading.gif';
		document.getElementById("thumbnails-gallery").style.display= 'none' ;
		return;
	}
	id = extractYouTubeID(inputText);
	
  if (id && !storedIDs.includes(id)) {
    storedIDs.push(id);
    saveStoredIDs(storedIDs);
    updateSavedGallery();
  }

	console.log(id);
	let thumbnailUrl = templateUrl.replace("$VIDEOID", id);
	let thumbnailUrlHqDefault = templateUrlHqDefault.replace("$VIDEOID", id);
	document.getElementById("thumbnails-gallery").style.display= 'grid';
	document.getElementById("thumbnail-img").src=thumbnailUrl;
	document.getElementById("thumbnail-img-hqdefault").src=thumbnailUrlHqDefault;

}

document.addEventListener('DOMContentLoaded', () => {
  storedIDs = loadStoredIDs();  
  updateSavedGallery();
  
  const inputField = document.getElementById('urlInput');
  inputField.addEventListener('input', checkInput);
});


// HISTORY

function loadStoredIDs() {
  const stored = localStorage.getItem("youtubeIDs");
  return stored ? JSON.parse(stored) : [];
}

function saveStoredIDs(ids) {
  localStorage.setItem("youtubeIDs", JSON.stringify(ids));
}

function updateSavedGallery() {
  const container = document.getElementById("history");
  if (!container) return;
  container.innerHTML = "";

  for (let i = storedIDs.length - 1; i >= 0; i--) {
    const id = storedIDs[i];

    const hqUrl = templateUrlHqDefault.replace("$VIDEOID", id);
    const maxUrl = templateUrl.replace("$VIDEOID", id);

    const a = document.createElement("a");
    a.href = maxUrl;
    a.target = "_blank";

    const img = document.createElement("img");
    img.src = hqUrl;
    img.alt = id;

    a.appendChild(img);
    container.appendChild(a);
  }
}

function clearHistory() {
  localStorage.removeItem("youtubeIDs");
  storedIDs = [];
  updateSavedGallery();
}

