(() => {
  const storageKey = 'dark-mode-enabled';
  const className = 'dark';
  const body = document.body;

  const saved = localStorage.getItem(storageKey);
  if (saved === 'true') {
    body.classList.add(className);
  }

  function toggleDarkMode() {
    const enabled = body.classList.toggle(className);
    localStorage.setItem(storageKey, enabled);
  }

  const toggleBtn = document.getElementById('theme-toggle');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', toggleDarkMode);
  }
})();
