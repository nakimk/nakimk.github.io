// HandwerkerPlatz – App-Hülle: untere Tab-Leiste + "Mehr"-Menü auf dem Handy
(function () {
  var I = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/><path d="M10 20v-5h4v5"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    market: '<path d="M3 9l1.5-5h15L21 9"/><path d="M4 9v11h16V9"/><path d="M3 9h18"/><path d="M9 20v-6h6v6"/>',
    more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
    dash: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
    map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
    people: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c2 .8 3.2 2.6 3.6 5.2"/>',
    fun: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5c1 1.3 2.2 2 3.5 2s2.5-.7 3.5-2"/><path d="M9 9.5h.01M15 9.5h.01"/>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'
  };
  var svg = function (k) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + I[k] + '</svg>'; };

  // Ziele: zuerst den echten Link der App anklicken (gleiches Verhalten), sonst direkt per Hash
  var DEST = {
    home: { path: '/', find: function (a) { return /#\/$/.test(a.getAttribute('href') || ''); } },
    kalender: { path: '/kalender', find: function (a) { return /Kalender/.test(a.textContent) || /kalender/.test(a.getAttribute('href') || ''); } },
    neu: { path: '/neu', find: function (a) { return /#\/neu$/.test(a.getAttribute('href') || ''); } },
    markt: { path: '/markt', find: function (a) { return a.title === 'Werkzeug- & Materialbörse' || /#\/markt$/.test(a.getAttribute('href') || ''); } },
    dashboard: { path: '/dashboard', find: function (a) { return a.title === 'Dashboard'; } },
    karte: { path: '/karte', find: function (a) { return /#\/karte$/.test(a.getAttribute('href') || ''); } },
    verfuegbar: { path: '/verfuegbar', find: function (a) { return a.title === 'Verfügbare Handwerker'; } },
    spass: { path: '/spass', find: function (a) { return a.title === 'Spass'; } },
    portofol: { path: '/portofol', find: function (a) { return a.title === 'Portofol'; } },
    profil: { path: '/profil/me', find: function (a) { return a.title === 'Mein Profil'; } },
    einstellungen: { path: '/einstellungen', find: function (a) { return a.title === 'Einstellungen'; } }
  };
  function go(key) {
    closeSheet();
    var d = DEST[key];
    var a = Array.prototype.find.call(document.querySelectorAll('header a'), d.find);
    if (a) a.click(); else location.hash = '#' + d.path;
    window.scrollTo({ top: 0 });
  }
  function route() { return (location.hash.replace(/^#\/?/, '').split(/[/?]/)[0]) || 'home'; }

  function logoutBtn() { return document.querySelector('header button[title="Abmelden"]'); }

  var bar, sheet, backdrop;
  function build() {
    bar = document.createElement('nav');
    bar.id = 'hp-tabbar';
    bar.setAttribute('aria-label', 'Hauptnavigation');
    bar.innerHTML =
      '<button data-k="home">' + svg('home') + 'Start</button>' +
      '<button data-k="kalender">' + svg('cal') + 'Kalender</button>' +
      '<button data-k="neu" class="hp-plus" aria-label="Schicht einstellen"><span class="hp-fab">' + svg('plus') + '</span>Neu</button>' +
      '<button data-k="markt">' + svg('market') + 'Börse</button>' +
      '<button data-k="mehr">' + svg('more') + 'Mehr</button>';
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.k === 'mehr') openSheet(); else go(b.dataset.k);
    });
    backdrop = document.createElement('div');
    backdrop.id = 'hp-sheet-backdrop';
    backdrop.addEventListener('click', closeSheet);
    sheet = document.createElement('div');
    sheet.id = 'hp-sheet';
    sheet.setAttribute('role', 'dialog');
    var items = [['dashboard', 'dash', 'Dashboard'], ['karte', 'map', 'Karte'], ['verfuegbar', 'people', 'Verfügbare Handwerker'],
      ['spass', 'fun', 'Spass'], ['portofol', 'folder', 'Portofol'], ['profil', 'user', 'Mein Profil'], ['einstellungen', 'gear', 'Einstellungen']];
    sheet.innerHTML = '<div class="hp-grip"></div><div class="hp-grid">' +
      items.map(function (i) { return '<button data-k="' + i[0] + '"><span class="hp-ic">' + svg(i[1]) + '</span>' + i[2] + '</button>'; }).join('') +
      '</div><button class="hp-logout" type="button">Abmelden</button>';
    sheet.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.classList.contains('hp-logout')) { closeSheet(); var l = logoutBtn(); if (l) l.click(); return; }
      if (b.dataset.k) go(b.dataset.k);
    });
    document.body.appendChild(backdrop);
    document.body.appendChild(sheet);
    document.body.appendChild(bar);
  }
  function openSheet() { sheet.classList.add('open'); backdrop.classList.add('open'); }
  function closeSheet() { if (sheet) { sheet.classList.remove('open'); backdrop.classList.remove('open'); } }

  function sync() {
    document.documentElement.setAttribute('data-route', route());
    var lb = logoutBtn();
    document.documentElement.classList.toggle('hp-authed', !!lb);
    if (!lb) return;
    if (!bar) build();
    var row = lb.parentElement;
    if (row && !row.classList.contains('hp-hide-mobile')) row.classList.add('hp-hide-mobile');
    var r = route();
    Array.prototype.forEach.call(bar.querySelectorAll('button'), function (b) {
      var k = b.dataset.k;
      var on = (k === r) || (k === 'home' && r === 'home') || (k === 'mehr' && /^(dashboard|karte|verfuegbar|spass|portofol|profil|einstellungen)$/.test(r));
      b.classList.toggle('on', on);
    });
  }
  window.addEventListener('hashchange', sync);
  new MutationObserver(sync).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', sync);
  sync();
})();
