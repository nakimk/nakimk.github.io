// HandwerkerPlatz: sichtbarer Abmelden-Button (Einstellungen + Kopfzeile scrollbar auf dem Handy)
(function () {
  function headerLogout() {
    return document.querySelector('button[title="Abmelden"]:not([data-hp-logout])');
  }
  function doLogout() {
    var b = headerLogout();
    if (b) { b.click(); return; }
    // Fallback: lokale Firebase-Sitzung löschen und neu laden
    try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf('firebase:') === 0) localStorage.removeItem(k); }); } catch (e) {}
    try { sessionStorage.clear(); } catch (e) {}
    try { indexedDB.deleteDatabase('firebaseLocalStorageDb'); } catch (e) {}
    setTimeout(function () { location.href = location.pathname.split('/').slice(0, 2).join('/') + '/'; }, 300);
  }
  function makeButton(full) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('data-hp-logout', '1');
    btn.textContent = 'Abmelden';
    btn.style.cssText = 'display:flex;align-items:center;justify-content:center;gap:8px;' +
      (full ? 'width:100%;' : '') + 'min-height:44px;padding:10px 16px;margin:12px 0;border-radius:10px;' +
      'border:1px solid #d0d5dd;background:#fff;color:#111827;font-weight:600;font-size:15px;cursor:pointer;';
    btn.addEventListener('click', doLogout);
    return btn;
  }
  function fix() {
    var hb = headerLogout();
    if (!hb) return; // nicht angemeldet
    // 1) Kopfzeile auf schmalen Bildschirmen horizontal scrollbar machen
    var row = hb.parentElement;
    if (row && !row.hasAttribute('data-hp-scroll')) {
      row.setAttribute('data-hp-scroll', '1');
      row.style.overflowX = 'auto';
      row.style.maxWidth = '100%';
      row.style.flexWrap = 'nowrap';
      row.style.webkitOverflowScrolling = 'touch';
      if (row.parentElement) row.parentElement.style.minWidth = '0';
    }
    // 2) Deutlicher Button in den Einstellungen
    if (/einstellungen/.test(location.pathname + location.hash) && !document.querySelector('[data-hp-logout]')) {
      var del = Array.prototype.find.call(document.querySelectorAll('button'), function (b) { return /Konto löschen/.test(b.textContent); });
      var main = document.querySelector('main') || document.body;
      var btn = makeButton(true);
      if (del && del.parentElement) del.parentElement.insertBefore(btn, del);
      else main.insertBefore(btn, main.firstChild);
    }
  }
  new MutationObserver(function () { fix(); }).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener('popstate', fix);
  setInterval(fix, 1500);
})();
