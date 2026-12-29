(function () {
  var root = document.documentElement;
  var params = new URLSearchParams(location.search);
  if (params.get('capture') === '1') root.dataset.capture = '1';

  var KEY = 'magic-tools-theme';
  function preferredTheme() {
    var fromQuery = params.get('theme');
    if (fromQuery === 'light' || fromQuery === 'dark') return fromQuery;
    try {
      var saved = localStorage.getItem(KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch (e) {}
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function applyTheme(theme) {
    root.dataset.theme = theme;
    var btn = document.getElementById('theme-toggle');
    if (btn) btn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
  }
  applyTheme(preferredTheme());

  document.addEventListener('click', function (event) {
    var target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    var themeBtn = target.closest('#theme-toggle');
    if (themeBtn) {
      var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { localStorage.setItem(KEY, next); } catch (e) {}
      return;
    }

    var menuBtn = target.closest('#menu-toggle');
    if (menuBtn) {
      var nav = document.getElementById('nav-links');
      if (nav) nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', nav && nav.classList.contains('open') ? 'true' : 'false');
      return;
    }

    var copyBtn = target.closest('[data-copy]');
    if (copyBtn) {
      var id = copyBtn.getAttribute('data-copy');
      var source = id ? document.getElementById(id) : null;
      var text = source ? source.innerText : '';
      var copiedLabel = copyBtn.getAttribute('data-copied') || 'Copied';
      var original = copyBtn.textContent;
      function done() {
        copyBtn.textContent = copiedLabel;
        setTimeout(function () { copyBtn.textContent = original; }, 1600);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(function () { fallbackCopy(text, done); });
      } else {
        fallbackCopy(text, done);
      }
      return;
    }

    var tab = target.closest('[data-tab]');
    if (tab) {
      var group = tab.closest('[data-tabs]');
      if (!group) return;
      var name = tab.getAttribute('data-tab');
      group.querySelectorAll('[data-tab]').forEach(function (el) {
        el.classList.toggle('active', el === tab);
      });
      group.querySelectorAll('[data-panel]').forEach(function (panel) {
        panel.classList.toggle('active', panel.getAttribute('data-panel') === name);
      });
    }
  });

  function fallbackCopy(text, done) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); done(); } catch (e) {}
    document.body.removeChild(ta);
  }

  var langSelect = document.getElementById('lang-select');
  if (langSelect) {
    langSelect.addEventListener('change', function () {
      if (langSelect.value) window.location.href = langSelect.value;
    });
  }
})();
