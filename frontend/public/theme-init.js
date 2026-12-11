(function () {
  var STORAGE_KEY = 'schedula-theme';
  var theme = null;
  try {
    var saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') theme = saved;
  } catch {
    theme = null;
  }
  if (!theme) {
    try {
      theme = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
    } catch {
      theme = 'light';
    }
  }
  document.documentElement.dataset.theme = theme;
})();
