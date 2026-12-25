// Journey of Light: helpers for playing as a home-screen app (keeps the game on the device, full screen button).
// Nothing here goes anywhere: no accounts, no tracking. The only thing stored is whether the game files are saved on this device.
(function () {
  var q = new URLSearchParams(location.search), local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var V = ((document.currentScript && document.currentScript.src.match(/v=(\d+)/)) || [0, '0'])[1];
  var mm = function (s) { try { return window.matchMedia(s).matches; } catch (e) { return false; } };
  var J = window.JOL = { v: V, saved: false, report: null, standalone: mm('(display-mode: standalone)') || mm('(display-mode: fullscreen)') || window.navigator.standalone === true };
  var SAVED = /\/next\//.test(location.pathname) ? 'jol-saved-next' : 'jol-saved'; // the game and its preview live side by side: each remembers its own saved files
  try { J.saved = window.localStorage.getItem(SAVED) === V; } catch (e) {}
  var tries = 0, saveAll = function () { navigator.serviceWorker.ready.then(function (reg) { if (reg.active) reg.active.postMessage({ type: 'save-all' }); }).catch(function () {}); };
  if ('serviceWorker' in navigator && (!local || q.get('sw') === '1')) {
    navigator.serviceWorker.addEventListener('message', function (e) {
      if (!e.data || e.data.type !== 'saved') return; J.report = e.data;
      if (e.data.total && !e.data.bad) { J.saved = true; try { window.localStorage.setItem(SAVED, V); } catch (x) {} }
      else if (++tries < 4) setTimeout(saveAll, 12000 * tries); // some files did not arrive: ask again a little later
    });
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js?v=' + V).then(function () { return navigator.serviceWorker.ready; }).then(function (reg) {
        // the pictures and voices are saved a little later, so the first screen is not slowed down
        setTimeout(saveAll, local ? 300 : 3500);
      }).catch(function () {});
    });
  }
  // A new version reaches a returning player by itself. The page asks the site which version is the newest: when it opens, when the child comes
  // back to it, and now and then while it stays open. A newer one is loaded at a quiet moment only (the start page, or the map with nothing open),
  // never in the middle of a game. Progress is saved on the device, so nothing is lost.
  var newer = false, asked = 0, came = false;
  var quiet = function (mapToo) { var g = window.__game, sc = g && g.S && g.S.screen; return sc === 'title' || (mapToo && sc === 'map' && g.cardOpen && !g.cardOpen()); };
  var renew = function (mapToo) {
    if (!newer || !quiet(mapToo)) return;
    try { if (window.sessionStorage.getItem('jol-renewed') === String(newer)) return; window.sessionStorage.setItem('jol-renewed', String(newer)); } catch (e) { return; } // once for each new version: never a loop of reloads
    window.location.reload();
  };
  J.check = function () {
    if (window.navigator.onLine === false) return Promise.resolve(false);
    asked = Date.now();
    return fetch('index.html?fresh=' + asked, { cache: 'no-store' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
      var m = /game\.js\?v=(\d+)/.exec(t); if (m && Number(m[1]) > Number(V)) newer = Number(m[1]);
      renew(came); came = false; return newer; }).catch(function () { return false; });
  };
  window.addEventListener('load', function () { setTimeout(J.check, 2500); });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && Date.now() - asked > 5 * 60000) { came = true; J.check(); } });
  setInterval(function () { if (document.visibilityState === 'visible' && Date.now() - asked > 30 * 60000) J.check(); else renew(false); }, 60000);
  // a full screen button for browsers (the home-screen app is full screen by itself)
  var de = document.documentElement, ask = de.requestFullscreen || de.webkitRequestFullscreen, leave = document.exitFullscreen || document.webkitExitFullscreen;
  var can = !!ask && !!leave && (document.fullscreenEnabled || document.webkitFullscreenEnabled) && !J.standalone;
  if (can) {
    var b = document.createElement('button'); b.id = 'fs-btn'; b.type = 'button'; b.setAttribute('aria-label', 'Full screen');
    var icon = function (on) { return '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#ffe2a0" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' + (on ? '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>' : '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>') + '</svg>'; };
    var isOn = function () { return !!(document.fullscreenElement || document.webkitFullscreenElement); };
    b.innerHTML = icon(false);
    b.onclick = function () { try { var r = isOn() ? leave.call(document) : ask.call(de); if (r && r.catch) r.catch(function () {}); } catch (e) {} };
    var sync = function () { b.innerHTML = icon(isOn()); }; document.addEventListener('fullscreenchange', sync); document.addEventListener('webkitfullscreenchange', sync);
    document.body.appendChild(b);
    setInterval(function () { var g = window.__game, sc = g && g.S && g.S.screen; b.style.display = (sc === 'title' || sc === 'map') ? 'flex' : 'none'; }, 300);
  }
})();
