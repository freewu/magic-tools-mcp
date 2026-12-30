(function () {
  var root = document.documentElement;
  var params = new URLSearchParams(location.search);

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


  // Local API category search
  var localSearch = document.getElementById('api-search');
  if (localSearch) {
    var cards = Array.prototype.slice.call(document.querySelectorAll('.tool-doc'));
    var appSections = Array.prototype.slice.call(document.querySelectorAll('.api-app'));
    var countEl = document.getElementById('api-count');
    var total = cards.length;
    var applyLocalSearch = function () {
      var q = localSearch.value.trim().toLowerCase();
      var terms = q.split(/\s+/).filter(Boolean);
      var visible = 0;
      cards.forEach(function (card) {
        var text = ((card.getAttribute('data-search') || '') + ' ' + (card.textContent || '')).toLowerCase();
        var match = terms.every(function (term) { return text.indexOf(term) !== -1; });
        card.hidden = !match;
        if (match) visible += 1;
      });
      appSections.forEach(function (section) {
        var hasVisible = Array.prototype.some.call(section.querySelectorAll('.tool-doc'), function (card) { return !card.hidden; });
        section.hidden = !hasVisible;
      });
      if (countEl) {
        countEl.textContent = q ? '显示 ' + visible + ' / ' + total + ' 个工具' : '共 ' + total + ' 个工具';
      }
    };
    localSearch.addEventListener('input', applyLocalSearch);
  }

  // Global API search on api.html
  var globalSearch = document.getElementById('api-global-search');
  if (globalSearch) {
    var resultsBox = document.getElementById('api-global-results');
    var globalCount = document.getElementById('api-global-count');
    var indexPromise = null;
    var getIndex = function () {
      if (!indexPromise) {
        indexPromise = fetch('./api/search-index.json').then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.json();
        }).catch(function () { return []; });
      }
      return indexPromise;
    };
    var renderGlobalResults = function (q) {
      if (!resultsBox) return;
      resultsBox.innerHTML = '';
      if (!q) {
        resultsBox.hidden = true;
        if (globalCount) globalCount.textContent = '';
        return;
      }
      var terms = q.toLowerCase().split(/\s+/).filter(Boolean);
      getIndex().then(function (entries) {
        var matches = entries.filter(function (entry) {
          var blob = [entry.tool, entry.app, entry.appName, entry.categoryLabel, entry.description, entry.signature].join(' ').toLowerCase();
          return terms.every(function (term) { return blob.indexOf(term) !== -1; });
        });
        var shown = matches.slice(0, 60);
        if (globalCount) {
          globalCount.textContent = matches.length
            ? '找到 ' + matches.length + ' 个工具' + (matches.length > shown.length ? '，显示前 ' + shown.length + ' 个' : '')
            : '未找到匹配的工具';
        }
        if (!shown.length) {
          resultsBox.hidden = true;
          return;
        }
        shown.forEach(function (entry) {
          var link = document.createElement('a');
          link.className = 'api-result-item';
          link.href = './' + entry.href;
          var top = document.createElement('div');
          top.className = 'api-result-top';
          var code = document.createElement('code');
          code.textContent = entry.tool;
          top.appendChild(code);
          var meta = document.createElement('span');
          meta.className = 'api-result-meta';
          meta.textContent = (entry.categoryLabel || entry.category) + ' · ' + (entry.app === 'meta' ? '元工具' : entry.appName + ' (' + entry.app + ')');
          top.appendChild(meta);
          link.appendChild(top);
          var desc = document.createElement('p');
          desc.className = 'api-result-desc';
          desc.textContent = entry.description || entry.signature || '';
          link.appendChild(desc);
          resultsBox.appendChild(link);
        });
        resultsBox.hidden = false;
      });
    };
    globalSearch.addEventListener('input', function () { renderGlobalResults(globalSearch.value.trim()); });
  }

  var langSelect = document.getElementById('lang-select');
  if (langSelect) {
    langSelect.addEventListener('change', function () {
      if (langSelect.value) window.location.href = langSelect.value;
    });
  }
})();
