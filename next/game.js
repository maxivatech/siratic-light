(function () {
  'use strict';
  var W = 1280, H = 720, CELL = 117, CH = 104, OX = 96.5, OY = 394; // CH and OY are set by each land
  // the lanterns painted on the camp poles: [x, y, glow size]. Light sent up a column lights the lantern above it.
  var POLE = {};
  var patch = document.createElement('canvas'); patch.width = 420; patch.height = 420; var pctx = patch.getContext('2d');
  var cv = document.getElementById('game'), ctx = cv.getContext('2d');
  var dark = document.createElement('canvas'); dark.width = W; dark.height = H; var dctx = dark.getContext('2d');
  function img(src) { var i = new Image(); i.ok = false; i.onload = function () { i.ok = true; }; i.src = src; return i; }
  var IMG = { opening: img('opening.jpg'), map: img('map.jpg'), lanOff: img('lantern_off.png?v=11'), lanOn: img('lantern_on.png?v=11') };
  // Each land: its painting (dark and fully lit), where the sand starts, and the lanterns painted on its poles.
  var LAND = [
    { name: "The Travellers' Camp", bg: 'bg.jpg', lit: 'bg_lit.jpg?v=11', OY: 394, CH: 104, pole: { 1: [272, 228, 1], 3: [505, 286, 0.62] }, done: 'The whole camp is glowing!', map: [428, 502] },
    { name: 'The Oasis', bg: 'oasis.jpg', lit: 'oasis_lit.jpg', OY: 424, CH: 94, pole: { 1: [272, 230, 1], 7: [975, 210, 1] }, done: 'The whole oasis is glowing!', map: [454, 458] }
  ];
  LAND.forEach(function (l) { l.bgI = img(l.bg); l.litI = img(l.lit); });
  var BEGIN = [W / 2 - 140, 596, 280, 68];
  var MAP = { mecca: [436, 556], medina: [404, 424], more: [[350, 284], [256, 244], [616, 340], [780, 164]] };

  // ---------- sizing ----------
  function fit() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var s = Math.min(window.innerWidth / W, window.innerHeight / H);
    cv.style.width = Math.floor(W * s) + 'px'; cv.style.height = Math.floor(H * s) + 'px';
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
  }
  window.addEventListener('resize', fit); fit();

  // ---------- state ----------
  var S = { li: 0, level: null, orient: [], ang: [], tr: null, reveal: 0, total: 0, litAt: [], litGlow: [], moves: 0, par: 0,
    won: false, wonT: 0, hint: -1, hintT: 0, screen: 'title', t: 0, sound: true, parts: [], msg: '', msgT: 0, land: 0, L: null, levels: [], done: LAND.map(function () { return false; }) };
  var TIPS = ['Tap a mirror to turn it. Send the light up to the lantern.', 'The crystal lets light through and turns it too.', 'Think first: where should the light turn?'];

  function cellXY(cx, cy) { return [OX + (cx + 0.5) * CELL, OY + (cy + 0.5) * CH]; }
  function depth(y) { return 0.86 + 0.18 * Math.max(0, Math.min(1, (y - OY) / (ROWS * CH))); } // nearer things are a little bigger
  function scaled(x, y, fn, f) { var k = depth(y) * (f || 1); ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.translate(-x, -y); fn(); ctx.restore(); }
  function targetAngle(o) { return o === 0 ? -Math.PI / 4 : Math.PI / 4; }
  function pathLen(pts) { var L = 0; for (var i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return L; }

  // ---------- players: a first name or nickname and an age, kept only on this device (no accounts, nothing is sent anywhere) ----------
  var KEY = 'carry-the-light-players-v1', PL = { players: [], last: -1 }, ME = null;
  try { var raw = window.localStorage.getItem(KEY); if (raw) { var o = JSON.parse(raw); if (o && Array.isArray(o.players)) PL = o; } } catch (e) {}
  function savePlayers() { try { window.localStorage.setItem(KEY, JSON.stringify(PL)); } catch (e) {} }
  function tier() { var a = ME ? ME.age : 8; return a <= 7 ? 'easy' : a >= 10 ? 'hard' : 'normal'; }
  function choosePlayer(p) {
    ME = p; PL.last = PL.players.indexOf(p); if (!p.done) p.done = []; if (!p.stars) p.stars = {};
    S.done = LAND.map(function (l, i) { return !!p.done[i]; }); savePlayers();
    who.style.display = 'none'; S.screen = 'map'; S.mapT = S.t; sfxLit(0);
  }
  var who = document.createElement('div');
  who.style.cssText = 'display:none;position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(92vw,460px);max-height:92vh;overflow:auto;box-sizing:border-box;padding:22px 24px;border-radius:22px;background:rgba(18,14,40,.94);border:2px solid rgba(255,214,120,.9);color:#fff3d6;font-family:Georgia,serif;text-align:center;box-shadow:0 0 50px rgba(255,190,90,.25)';
  document.body.appendChild(who);
  function el(tag, css, txt) { var e = document.createElement(tag); e.style.cssText = css; if (txt) e.textContent = txt; return e; }
  var BTNCSS = 'font:bold 19px Georgia,serif;color:#2a1a05;background:linear-gradient(#ffe9a8,#e0a93a);border:0;border-radius:14px;padding:11px 16px;margin:5px;cursor:pointer;min-width:48px';
  function showWho() {
    S.screen = 'who'; who.innerHTML = ''; who.style.display = 'block';
    who.appendChild(el('div', 'font:bold 28px Georgia,serif;color:#ffe2a0;margin-bottom:10px', 'Who is playing?'));
    PL.players.forEach(function (p, i) { var b = el('button', BTNCSS + ';display:block;width:100%;margin:6px 0', p.name + '  ·  age ' + p.age); b.className = 'who-player'; b.onclick = function () { choosePlayer(p); }; who.appendChild(b); });
    if (PL.players.length >= 6) { who.appendChild(el('div', 'font-size:14px;opacity:.75;margin-top:10px', 'Saved only on this device.')); return; }
    who.appendChild(el('div', 'font-size:17px;margin:14px 0 6px;opacity:.9', PL.players.length ? 'Or add a new player' : 'Tell Little Light your name'));
    var name = el('input', 'font:20px Georgia,serif;width:100%;box-sizing:border-box;padding:11px 14px;border-radius:12px;border:2px solid #e0a93a;background:#fffaf0;color:#2a1a05;text-align:center'); name.id = 'who-name'; name.maxLength = 14; name.placeholder = 'First name or nickname'; name.autocomplete = 'off'; who.appendChild(name);
    who.appendChild(el('div', 'font-size:17px;margin:14px 0 4px;opacity:.9', 'How old are you?'));
    var age = 0, row = el('div', ''), ageBtns = []; who.appendChild(row);
    [6, 7, 8, 9, 10, 11, 12].forEach(function (a) { var b = el('button', BTNCSS + ';margin:3px;padding:11px 0;min-width:50px', String(a)); b.className = 'who-age'; b.setAttribute('data-a', a); ageBtns.push(b);
      b.onclick = function () { age = a; ageBtns.forEach(function (x) { x.style.outline = x === b ? '4px solid #fff' : 'none'; }); check(); }; row.appendChild(b); });
    var go = el('button', BTNCSS + ';display:block;width:100%;margin:16px 0 4px;font-size:22px', 'Start'); go.id = 'who-start'; who.appendChild(go);
    function check() { var ok = name.value.trim().length > 0 && age > 0; go.disabled = !ok; go.style.opacity = ok ? 1 : 0.45; }
    name.oninput = check; check();
    go.onclick = function () { var n = name.value.trim().slice(0, 14); if (!n || !age) return; var p = { name: n, age: age, done: [], stars: {} }; PL.players.push(p); choosePlayer(p); };
    who.appendChild(el('div', 'font-size:14px;opacity:.75;margin-top:8px', 'Saved only on this device. No account needed.'));
  }

  function loadLevel(i, land) {
    if (land !== undefined) S.land = land;
    S.L = LAND[S.land]; S.levels = LANDS[S.land].levels; OY = S.L.OY; CH = S.L.CH; POLE = S.L.pole;
    S.li = i; S.level = S.levels[i];
    S.orient = S.level.mirrors.map(function (m) { return m[2]; });
    // the same puzzle, fitted to the child's age: younger players start closer to the answer, older players further from it
    var T = tier(), base = S.orient.slice(), sol = solve(S.level, base).orient, tryO = null;
    if (T === 'easy') { tryO = sol.slice(); var left = 2; base.forEach(function (o, k) { if (left > 0 && o !== sol[k]) { tryO[k] = o; left--; } }); }
    if (T === 'hard') tryO = sol.map(function (o) { return 1 - o; });
    if (tryO && !isSolved(S.level, tryO)) S.orient = tryO;
    S.hintsLeft = T === 'hard' ? 1 : 99; S.lastMoveT = S.t;
    S.ang = S.orient.map(targetAngle);
    S.litAt = S.level.poles.map(function () { return false; });
    S.litGlow = S.level.poles.map(function () { return 0; });
    S.moves = 0; S.won = false; S.wonT = 0; S.hint = -1; S.parts = []; S.mix = 0;
    S.par = solve(S.level, S.orient).flips;
    retrace(true);
    say(S.land === 0 ? TIPS[i % TIPS.length] : TIPS[2]);
  }
  function retrace(fresh, keepFrom) {
    S.tr = trace(S.level, S.orient);
    S.br = S.tr.branches.map(function (b) {
      var px = b.pts.map(function (p) { return cellXY(p[0], p[1]); });
      if (b.pole >= 0) { var P = POLE[S.level.poles[b.pole]]; px.push([px[px.length - 1][0], P[1] + 14]); }
      return { px: px, len: pathLen(px), start: 0, pole: b.pole, from: b.from };
    });
    S.total = 0;
    S.br.forEach(function (b) { if (b.from) { var pb = S.br[b.from.b]; b.start = pb.start + pathLen(pb.px.slice(0, b.from.k + 1)); } S.total = Math.max(S.total, b.start + b.len); });
    S.reveal = fresh ? 0 : Math.min(keepFrom || 0, S.total);
  }
  function hitDist(h) { var b = S.br[h.b]; return b.start + pathLen(b.px.slice(0, h.k + 1)); }
  function say(m) { S.msg = m; S.msgT = S.t; }

  // ---------- sound (WebAudio, made in the page; starts on first tap) ----------
  var AC = null, master = null;
  function audio() {
    if (AC) return AC;
    try {
      var C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
      AC = new C(); master = AC.createGain(); master.gain.value = S.sound ? 0.9 : 0; master.connect(AC.destination);
      ambient();
    } catch (e) { AC = null; }
    return AC;
  }
  function tone(f, t0, dur, vol, type, slideTo) {
    if (!AC) return; var o = AC.createOscillator(), g = AC.createGain(); o.type = type || 'sine';
    o.frequency.setValueAtTime(f, AC.currentTime + t0); if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, AC.currentTime + t0 + dur);
    g.gain.setValueAtTime(0.0001, AC.currentTime + t0); g.gain.exponentialRampToValueAtTime(vol, AC.currentTime + t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, AC.currentTime + t0 + dur); o.connect(g); g.connect(master); o.start(AC.currentTime + t0); o.stop(AC.currentTime + t0 + dur + 0.05);
  }
  function bell(f, t0, vol) { tone(f, t0, 1.6, vol, 'sine'); tone(f * 2.01, t0, 0.9, vol * 0.35, 'sine'); tone(f * 3.02, t0, 0.5, vol * 0.15, 'triangle'); }
  function sfxTurn() { if (!audio()) return; tone(180, 0, 0.09, 0.25, 'triangle', 90); tone(1320, 0.03, 0.5, 0.10, 'sine'); tone(1980, 0.03, 0.3, 0.04, 'sine'); }
  var SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
  function sfxLit(n) { if (!audio()) return; bell(SCALE[Math.min(n, 5)], 0, 0.22); tone(SCALE[Math.min(n, 5)] * 2, 0.08, 0.6, 0.06, 'sine'); }
  function sfxWin() { if (!audio()) return; [0, 2, 3, 5, 3, 5].forEach(function (k, i) { bell(SCALE[k], 0.25 + i * 0.16, 0.16); }); tone(261.6, 0.25, 2.4, 0.10, 'sine'); tone(392, 0.25, 2.4, 0.07, 'sine'); }
  function ambient() {
    // soft night drone + faint desert wind
    [110, 164.8, 220.5].forEach(function (f, i) {
      var o = AC.createOscillator(), g = AC.createGain(), l = AC.createOscillator(), lg = AC.createGain();
      o.frequency.value = f; o.type = 'sine'; g.gain.value = 0.022; l.frequency.value = 0.07 + i * 0.04; lg.gain.value = 0.012;
      l.connect(lg); lg.connect(g.gain); o.connect(g); g.connect(master); o.start(); l.start();
    });
    var len = AC.sampleRate * 2, buf = AC.createBuffer(1, len, AC.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    var n = AC.createBufferSource(); n.buffer = buf; n.loop = true;
    var f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 420; f.Q.value = 0.6;
    var g = AC.createGain(); g.gain.value = 0.018; var l = AC.createOscillator(), lg = AC.createGain(); l.frequency.value = 0.11; lg.gain.value = 0.012;
    l.connect(lg); lg.connect(g.gain); n.connect(f); f.connect(g); g.connect(master); n.start(); l.start();
  }

  // ---------- particles ----------
  function burst(x, y, n, col, sp) {
    for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, v = (0.3 + Math.random()) * (sp || 90);
      S.parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, life: 0, max: 0.7 + Math.random() * 0.9, r: 1 + Math.random() * 2.4, col: col || '255,220,140' }); }
  }
  var motes = []; for (var i = 0; i < 46; i++) motes.push({ x: Math.random() * W, y: Math.random() * H, s: 0.3 + Math.random() * 0.9, p: Math.random() * 6.28 });

  // ---------- input ----------
  var BTN = { sound: [W - 64, 34, 26], restart: [W - 128, 34, 26], hint: [W - 192, 34, 26] };
  function inBtn(b, x, y) { return Math.hypot(x - b[0], y - b[1]) <= b[2] + 6; }
  function pointer(e) {
    var r = cv.getBoundingClientRect(); var x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
    audio(); if (AC && AC.state === 'suspended') AC.resume();
    if (S.screen === 'title') { if (x >= BEGIN[0] && x <= BEGIN[0] + BEGIN[2] && y >= BEGIN[1] && y <= BEGIN[1] + BEGIN[3]) { showWho(); } return; }
    if (S.screen === 'who') return;
    if (S.screen === 'map') {
      if (S.whoBtn && x >= S.whoBtn[0] && x <= S.whoBtn[0] + S.whoBtn[2] && y >= S.whoBtn[1] - 6 && y <= S.whoBtn[1] + S.whoBtn[3] + 6) { showWho(); return; }
      var pick = -1, pd = 46;
      LAND.forEach(function (l, i) { var open = i === 0 || S.done[i - 1], d = Math.hypot(x - l.map[0], y - l.map[1]); if (open && d < pd) { pd = d; pick = i; } });
      if (pick < 0) { var cur = S.done.indexOf(false); if (cur >= 0 && x > LAND[cur].map[0] && x < LAND[cur].map[0] + 300 && Math.abs(y - LAND[cur].map[1]) < 34) pick = cur; } // the label is tappable too
      if (pick >= 0) { S.screen = 'play'; loadLevel(0, pick); sfxLit(2); }
      return;
    }
    if (inBtn(BTN.sound, x, y)) { S.sound = !S.sound; if (master) master.gain.value = S.sound ? 0.9 : 0; return; }
    if (inBtn(BTN.restart, x, y)) { loadLevel(S.li); sfxTurn(); return; }
    if (S.won) {
      if (S.t - S.wonT > 3.2) { if (S.li + 1 < S.levels.length) loadLevel(S.li + 1); else { S.done[S.land] = true; if (ME) { ME.done[S.land] = true; savePlayers(); } S.screen = 'map'; S.mapT = S.t; sfxLit(4); } }
      return;
    }
    if (inBtn(BTN.hint, x, y)) { if (S.hintsLeft <= 0) { say('No more hints here. You can do it!'); return; } S.hintsLeft--; var sol = solve(S.level, S.orient); for (var k = 0; k < sol.orient.length; k++) if (sol.orient[k] !== S.orient[k]) { S.hint = k; S.hintT = S.t; break; } say('Try the glowing mirror.'); tone(660, 0, 0.3, 0.1); return; }
    var best = -1, bd = 60;
    S.level.mirrors.forEach(function (m, i) { var p = cellXY(m[0], m[1]); var d = Math.hypot(p[0] - x, p[1] - y); if (d < bd) { bd = d; best = i; } });
    if (best >= 0) {
      // keep the beam up to this mirror, regrow the rest
      var keep = S.reveal;
      S.tr.hits.forEach(function (h) { if (h.i === best) keep = Math.min(keep, hitDist(h)); });
      S.orient[best] = 1 - S.orient[best]; S.moves++; S.lastMoveT = S.t; if (S.hint === best) S.hint = -1;
      retrace(false, keep); sfxTurn();
      var p = cellXY(S.level.mirrors[best][0], S.level.mirrors[best][1]); burst(p[0], p[1], 8, '255,230,170', 60);
    }
  }
  cv.addEventListener('pointerdown', pointer);

  // ---------- drawing helpers ----------
  function glow(c, x, y, r, col, a) { var g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(' + col + ',' + a + ')'); g.addColorStop(1, 'rgba(' + col + ',0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill(); }
  function partial(pts, len) { // points of the path up to length len
    var out = [pts[0]], L = 0;
    for (var i = 1; i < pts.length; i++) { var d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      if (L + d <= len) { out.push(pts[i]); L += d; } else { var f = (len - L) / d; out.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f]); break; } }
    return out;
  }
  function strokePath(c, pts, w, style) { if (pts.length < 2) return; c.lineWidth = w; c.strokeStyle = style; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.stroke(); }
  function strokeAll(c, list, w, style) { c.lineWidth = w; c.strokeStyle = style; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); list.forEach(function (pts) { if (pts.length < 2) return; c.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); }); c.stroke(); }
  function pointAt(pts, len) { var p = partial(pts, len); return p[p.length - 1]; }
  function shadow(x, y, rx, ry, a) { ctx.fillStyle = 'rgba(10,8,25,' + a + ')'; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 6.283); ctx.fill(); }

  function drawMirror(i, lit) {
    var m = S.level.mirrors[i], p = cellXY(m[0], m[1]), x = p[0], y = p[1], a = S.ang[i];
    shadow(x + 4, y + 34, 34, 9, 0.45);
    // carved wooden stand
    var wg = ctx.createLinearGradient(x - 20, 0, x + 20, 0); wg.addColorStop(0, '#3d2412'); wg.addColorStop(0.5, '#8a5a2b'); wg.addColorStop(1, '#3a2110');
    ctx.fillStyle = wg; ctx.beginPath(); ctx.moveTo(x - 26, y + 36); ctx.quadraticCurveTo(x, y + 20, x + 26, y + 36); ctx.quadraticCurveTo(x, y + 30, x - 26, y + 36); ctx.fill();
    ctx.fillRect(x - 3.5, y + 2, 7, 28); ctx.fillStyle = '#b58a3c'; ctx.beginPath(); ctx.arc(x, y + 2, 5, 0, 6.283); ctx.fill();
    if (S.hint === i) { var pu = 0.5 + 0.5 * Math.sin((S.t - S.hintT) * 6); ctx.globalCompositeOperation = 'lighter'; glow(ctx, x, y, 62, '120,220,255', 0.35 + 0.3 * pu); ctx.globalCompositeOperation = 'source-over'; }
    if (m[3] === 'c') { drawCrystal(x, y - 2, a, lit, i); return; }
    ctx.save(); ctx.translate(x, y - 2); ctx.rotate(a);
    // brass rim
    var rg = ctx.createLinearGradient(0, -14, 0, 14); rg.addColorStop(0, '#fff0b0'); rg.addColorStop(0.35, '#d9a33a'); rg.addColorStop(0.7, '#8a5a17'); rg.addColorStop(1, '#e8c060');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.ellipse(0, 0, 44, 13, 0, 0, 6.283); ctx.fill();
    ctx.strokeStyle = 'rgba(60,35,8,.8)'; ctx.lineWidth = 1.5; ctx.stroke();
    // polished glass
    var gg = ctx.createLinearGradient(-38, 0, 38, 0); gg.addColorStop(0, '#8fb4c8'); gg.addColorStop(0.45, lit ? '#fffbe6' : '#dff2fa'); gg.addColorStop(0.55, lit ? '#ffe9a8' : '#b9d6e4'); gg.addColorStop(1, '#6f95ab');
    ctx.fillStyle = gg; ctx.beginPath(); ctx.ellipse(0, 0, 38, 8.5, 0, 0, 6.283); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.ellipse(-12 + Math.sin(S.t * 0.8 + i) * 6, -2.5, 12, 2.2, 0, 0, 6.283); ctx.fill();
    // rim studs
    ctx.fillStyle = '#fff3c4'; for (var k = -1; k <= 1; k += 2) { ctx.beginPath(); ctx.arc(k * 43, 0, 2.6, 0, 6.283); ctx.fill(); }
    ctx.restore();
    if (lit) { ctx.globalCompositeOperation = 'lighter'; glow(ctx, x, y - 2, 46, '255,225,150', 0.55); star(x, y - 2, 30 + 5 * Math.sin(S.t * 9 + i), 0.55); ctx.globalCompositeOperation = 'source-over'; }
  }
  function star(x, y, r, a) { ctx.save(); ctx.translate(x, y); ctx.rotate(S.t * 0.6); ctx.strokeStyle = 'rgba(255,245,210,' + a + ')'; ctx.lineWidth = 2; for (var k = 0; k < 4; k++) { ctx.rotate(Math.PI / 4); ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.stroke(); } ctx.restore(); }

  function drawCrystal(x, y, a, lit, i) {
    // a clear cut crystal in a brass cradle: light passes straight through it and is turned by it as well
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    var sh = 0.5 + 0.5 * Math.sin(S.t * 1.7 + i);
    ctx.beginPath(); ctx.moveTo(-46, 0); ctx.lineTo(-30, -15); ctx.lineTo(30, -15); ctx.lineTo(46, 0); ctx.lineTo(30, 15); ctx.lineTo(-30, 15); ctx.closePath();
    var cg = ctx.createLinearGradient(0, -15, 0, 15); cg.addColorStop(0, lit ? 'rgba(255,250,220,.92)' : 'rgba(215,240,255,.85)'); cg.addColorStop(0.5, lit ? 'rgba(255,225,150,.55)' : 'rgba(130,190,235,.45)'); cg.addColorStop(1, lit ? 'rgba(255,240,190,.85)' : 'rgba(190,225,250,.75)');
    ctx.fillStyle = cg; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-46, 0); ctx.lineTo(46, 0); ctx.moveTo(-30, -15); ctx.lineTo(-18, 0); ctx.lineTo(-30, 15); ctx.moveTo(30, -15); ctx.lineTo(18, 0); ctx.lineTo(30, 15); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,' + (0.5 + 0.4 * sh) + ')'; ctx.beginPath(); ctx.ellipse(-8 + 14 * sh, -8, 10, 2.4, 0, 0, 6.283); ctx.fill();
    ctx.fillStyle = '#d9a33a'; ctx.strokeStyle = 'rgba(60,35,8,.8)'; ctx.lineWidth = 1.2; [-48, 48].forEach(function (dx) { ctx.beginPath(); ctx.arc(dx, 0, 4.5, 0, 6.283); ctx.fill(); ctx.stroke(); });
    ctx.restore();
    ctx.globalCompositeOperation = 'lighter'; glow(ctx, x, y, 40, '150,215,255', 0.22 + 0.1 * sh);
    if (lit) { glow(ctx, x, y, 54, '255,230,170', 0.6); star(x, y, 34 + 5 * Math.sin(S.t * 9 + i), 0.6); }
    ctx.globalCompositeOperation = 'source-over';
  }
  // the painting itself lights up around a pole lantern (a soft round piece of the lit painting)
  function drawPoleLit(i) {
    var P = POLE[S.level.poles[i]], g = S.litGlow[i]; if (g < 0.01 || !S.L.litI.ok) return;
    var R = 210 * P[2], sx = S.L.litI.naturalWidth / W, sy = S.L.litI.naturalHeight / H;
    pctx.globalCompositeOperation = 'source-over'; pctx.clearRect(0, 0, 420, 420);
    pctx.drawImage(S.L.litI, (P[0] - R) * sx, (P[1] - R) * sy, 2 * R * sx, 2 * R * sy, 0, 0, 420, 420);
    pctx.globalCompositeOperation = 'destination-in'; var mg = pctx.createRadialGradient(210, 210, 0, 210, 210, 210); mg.addColorStop(0, 'rgba(0,0,0,1)'); mg.addColorStop(0.45, 'rgba(0,0,0,1)'); mg.addColorStop(1, 'rgba(0,0,0,0)'); pctx.fillStyle = mg; pctx.fillRect(0, 0, 420, 420);
    ctx.globalAlpha = Math.min(1, g); ctx.drawImage(patch, P[0] - R, P[1] - R, 2 * R, 2 * R); ctx.globalAlpha = 1;
  }
  function drawPoleFx(i) {
    var P = POLE[S.level.poles[i]], x = P[0], y = P[1], k = P[2], g = S.litGlow[i], fl = 0.92 + 0.08 * Math.sin(S.t * 11 + i * 2) * Math.sin(S.t * 4.3 + i);
    if (g > 0.01) { ctx.globalCompositeOperation = 'lighter'; glow(ctx, x, y, 150 * k * g * fl, '255,170,60', 0.26 * g); glow(ctx, x, y, 46 * k * g, '255,225,140', 0.42 * g); if (g > 0.5) star(x, y, 30 * k * fl, 0.3 * g); ctx.globalCompositeOperation = 'source-over'; }
    if (g < 0.9) { // an unlit lantern waits with a soft moonlit ring, so it is easy to find
      var pu = 0.5 + 0.5 * Math.sin(S.t * 2.4 + i * 1.3), ua = 1 - g; ctx.globalCompositeOperation = 'lighter';
      glow(ctx, x, y, 80 * k + 20, '150,185,255', (0.26 + 0.14 * pu) * ua); ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = 'rgba(210,228,255,' + (0.75 - 0.45 * pu) * ua + ')'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y, 44 * k + 10 + 8 * pu, 0, 6.283); ctx.stroke();
      // small arrow of dots showing the way up from the sand
      for (var d = 0; d < 5; d++) { var yy = OY - 14 - d * ((OY - 30 - y - 44 * k) / 5), tw = 0.5 + 0.5 * Math.sin(S.t * 4 - d * 0.9); ctx.fillStyle = 'rgba(210,228,255,' + (0.15 + 0.35 * tw) * ua + ')'; ctx.beginPath(); ctx.arc(x, yy, 3, 0, 6.283); ctx.fill(); }
    }
  }
  function drawRock(r) { var p = cellXY(r[0], r[1]), x = p[0], y = p[1]; shadow(x + 5, y + 30, 44, 11, 0.5);
    var g = ctx.createLinearGradient(x - 40, y - 30, x + 40, y + 30); g.addColorStop(0, '#8d7a6a'); g.addColorStop(0.5, '#5b4c44'); g.addColorStop(1, '#2c2530'); ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(x - 42, y + 30); ctx.lineTo(x - 34, y - 8); ctx.lineTo(x - 10, y - 32); ctx.lineTo(x + 22, y - 26); ctx.lineTo(x + 42, y + 2); ctx.lineTo(x + 38, y + 30); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(25,18,22,.7)'; ctx.lineWidth = 2; ctx.stroke(); ctx.strokeStyle = 'rgba(255,240,220,.18)'; ctx.beginPath(); ctx.moveTo(x - 30, y - 6); ctx.lineTo(x - 8, y - 27); ctx.lineTo(x + 18, y - 22); ctx.stroke(); }
  function drawLittleLight(x, y, mood) {
    var bob = Math.sin(S.t * 2.2) * 6; y += bob; var r = 24 + Math.sin(S.t * 3.1) * 1.5;
    ctx.globalCompositeOperation = 'lighter'; glow(ctx, x, y, 120, '255,190,80', 0.28); glow(ctx, x, y, 58, '255,225,140', 0.6);
    ctx.save(); ctx.translate(x, y); ctx.rotate(S.t * 0.4); ctx.strokeStyle = 'rgba(255,235,170,.35)'; ctx.lineWidth = 2.5; for (var k = 0; k < 8; k++) { ctx.rotate(Math.PI / 4); ctx.beginPath(); ctx.moveTo(r + 6, 0); ctx.lineTo(r + 16 + 4 * Math.sin(S.t * 5 + k), 0); ctx.stroke(); } ctx.restore();
    ctx.globalCompositeOperation = 'source-over';
    var g = ctx.createRadialGradient(x - 7, y - 8, 2, x, y, r); g.addColorStop(0, '#fffdf0'); g.addColorStop(0.55, '#ffe08a'); g.addColorStop(1, '#f5a83a'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
    var blink = (S.t % 4.2) < 0.12; ctx.fillStyle = '#7a4a12';
    if (mood === 'cheer' || blink) { ctx.strokeStyle = '#7a4a12'; ctx.lineWidth = 2.5; ctx.lineCap = 'round'; [-8, 8].forEach(function (dx) { ctx.beginPath(); ctx.arc(x + dx, y - 2, 3.5, Math.PI, 0); ctx.stroke(); }); }
    else { ctx.beginPath(); ctx.arc(x - 8, y - 3, 3, 0, 6.283); ctx.arc(x + 8, y - 3, 3, 0, 6.283); ctx.fill(); }
    ctx.strokeStyle = '#7a4a12'; ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y + 3, mood === 'cheer' ? 9 : 7, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  }
  function text(s, x, y, size, col, align, bold) { ctx.font = (bold ? 'bold ' : '') + size + 'px Georgia, serif'; ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillText(s, x + 1.5, y + 2); ctx.fillStyle = col; ctx.fillText(s, x, y); }
  function button(b, icon, on) { ctx.fillStyle = 'rgba(20,18,46,.72)'; ctx.beginPath(); ctx.arc(b[0], b[1], b[2], 0, 6.283); ctx.fill(); ctx.strokeStyle = 'rgba(255,214,120,.8)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = ctx.fillStyle = '#ffe2a0'; ctx.lineWidth = 3; ctx.lineCap = 'round'; var x = b[0], y = b[1];
    if (icon === 'restart') { ctx.beginPath(); ctx.arc(x, y, 11, -1.2, 3.6); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + 1, y - 17); ctx.lineTo(x + 10, y - 11); ctx.lineTo(x + 1, y - 5); ctx.fill(); }
    if (icon === 'hint') { ctx.beginPath(); ctx.arc(x, y - 3, 8, 0, 6.283); ctx.fill(); ctx.fillRect(x - 4, y + 6, 8, 5); }
    if (icon === 'sound') { ctx.beginPath(); ctx.moveTo(x - 11, y - 4); ctx.lineTo(x - 5, y - 4); ctx.lineTo(x + 2, y - 11); ctx.lineTo(x + 2, y + 11); ctx.lineTo(x - 5, y + 4); ctx.lineTo(x - 11, y + 4); ctx.closePath(); ctx.fill();
      if (on) { ctx.beginPath(); ctx.arc(x + 3, y, 8, -0.8, 0.8); ctx.stroke(); } else { ctx.beginPath(); ctx.moveTo(x + 6, y - 6); ctx.lineTo(x + 14, y + 6); ctx.moveTo(x + 14, y - 6); ctx.lineTo(x + 6, y + 6); ctx.stroke(); } } }

  // ---------- frame ----------
  var last = performance.now();
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now; S.t += dt;
    if (S.screen === 'title' || S.screen === 'who') { drawTitle(); requestAnimationFrame(frame); return; }
    if (S.screen === 'map') { drawMap(); requestAnimationFrame(frame); return; }
    if (S.L.bgI.ok) ctx.drawImage(S.L.bgI, 0, 0, W, H); else { ctx.fillStyle = '#141a3c'; ctx.fillRect(0, 0, W, H); }
    // the painted scene itself brightens: fade toward the fully lit painting as lanterns are lit
    var winE = S.won ? Math.min(1, (S.t - S.wonT) / 1.6) : 0;
    var lf0 = S.litGlow.length ? S.litGlow.reduce(function (a, b) { return a + b; }, 0) / S.litGlow.length : 0;
    S.mix = (S.mix || 0) + ((S.won ? 1 : lf0 * 0.3) - (S.mix || 0)) * Math.min(1, dt * 2.5);
    if (S.L.litI.ok && S.mix > 0.01) { ctx.globalAlpha = Math.min(1, S.mix); ctx.drawImage(S.L.litI, 0, 0, W, H); ctx.globalAlpha = 1; }

    S.level.poles.forEach(function (c, i) { if (!S.won || winE < 1) drawPoleLit(i); });

    // younger players get a gentle hint by itself when they have been stuck for a while
    if (tier() === 'easy' && !S.won && S.hint < 0 && S.t - S.lastMoveT > 20) { var hs = solve(S.level, S.orient); if (hs) for (var hk = 0; hk < hs.orient.length; hk++) if (hs.orient[hk] !== S.orient[hk]) { S.hint = hk; S.hintT = S.t; say('Try the glowing mirror.'); break; } S.lastMoveT = S.t; }
    // animate mirrors and beam
    S.ang.forEach(function (a, i) { var tg = targetAngle(S.orient[i]); S.ang[i] += (tg - a) * Math.min(1, dt * 14); });
    if (S.reveal < S.total) S.reveal = Math.min(S.total, S.reveal + dt * 1500);
    var VIS = []; S.br.forEach(function (b) { if (S.reveal > b.start) VIS.push({ b: b, pts: partial(b.px, S.reveal - b.start), done: S.reveal >= b.start + b.len }); });
    var ALL = VIS.map(function (v) { return v.pts; });
    function eachVis(fn) { VIS.forEach(function (v) { fn(v.pts, v); }); }
    // which pole lanterns has the light reached?
    var litCount = 0;
    S.level.poles.forEach(function (c, i) {
      var P = POLE[c], on = VIS.some(function (v) { return v.b.pole === i && v.done; });
      if (on && !S.litAt[i]) { S.litAt[i] = true; burst(P[0], P[1], 30, '255,215,120', 140); sfxLit(S.litAt.filter(Boolean).length - 1); }
      if (!on && S.litAt[i]) S.litAt[i] = false;
      S.litGlow[i] += ((S.litAt[i] ? 1 : 0) - S.litGlow[i]) * Math.min(1, dt * 5); if (S.litAt[i]) litCount++;
    });
    if (!S.won && litCount === S.level.poles.length && S.reveal >= S.total) { S.won = true; S.wonT = S.t; if (ME) { var sk = S.land + '-' + S.li; ME.stars[sk] = Math.max(ME.stars[sk] || 0, starsNow()); savePlayers(); } sfxWin(); for (var q = 0; q < 5; q++) burst(200 + Math.random() * 880, 200 + Math.random() * 300, 30, q % 2 ? '255,230,150' : '160,230,255', 160); }

    // darkness layer with real light holes
    var lightFrac = S.litGlow.reduce(function (a, b) { return a + b; }, 0) / S.level.poles.length;
    dctx.globalCompositeOperation = 'source-over'; dctx.clearRect(0, 0, W, H); dctx.fillStyle = 'rgba(6,8,30,' + (0.66 - 0.46 * lightFrac) * (1 - winE) + ')'; dctx.fillRect(0, 0, W, H);
    dctx.globalCompositeOperation = 'destination-out';
    var src = cellXY(-0.9, S.level.src); glow(dctx, src[0], src[1], 210, '0,0,0', 0.95);
    dctx.filter = 'blur(26px)'; strokeAll(dctx, ALL, 78, 'rgba(0,0,0,.75)'); dctx.filter = 'none';
    S.level.poles.forEach(function (c, i) { var P = POLE[c]; glow(dctx, P[0], P[1], 70 * P[2] + 30, '0,0,0', 0.5); if (S.litGlow[i] > 0.01) glow(dctx, P[0], P[1] + 60, 330 * P[2] * S.litGlow[i] + 60, '0,0,0', 0.95 * S.litGlow[i]); });
    ctx.drawImage(dark, 0, 0);

    // faint play squares so children can see the grid
    ctx.strokeStyle = 'rgba(255,225,170,.07)'; ctx.lineWidth = 1.5;
    for (var gx = 0; gx <= COLS; gx++) { ctx.beginPath(); ctx.moveTo(OX + gx * CELL, OY); ctx.lineTo(OX + gx * CELL, OY + ROWS * CH); ctx.stroke(); }
    for (var gy = 0; gy <= ROWS; gy++) { ctx.beginPath(); ctx.moveTo(OX, OY + gy * CH); ctx.lineTo(OX + COLS * CELL, OY + gy * CH); ctx.stroke(); }

    // warm light pooling on the sand under the beam
    ctx.globalCompositeOperation = 'lighter'; ctx.save(); ctx.translate(0, 26); ctx.filter = 'blur(18px)'; strokeAll(ctx, ALL.map(function (vis) { return vis.filter(function (p) { return p[1] >= OY - 1; }); }), 44, 'rgba(255,170,70,.16)'); ctx.filter = 'none'; ctx.restore(); ctx.globalCompositeOperation = 'source-over';

    // objects (back to front by row)
    var objs = [];
    S.level.rocks.forEach(function (r) { objs.push([r[1], function () { var p = cellXY(r[0], r[1]); scaled(p[0], p[1], function () { drawRock(r); }); }]); });
    var visHits = {}; S.tr.hits.forEach(function (h) { if (hitDist(h) <= S.reveal + 1) visHits[h.i] = true; });
    S.level.poles.forEach(function (c, i) { drawPoleFx(i); });
    S.level.mirrors.forEach(function (m, i) { objs.push([m[1] + 0.1, function () { var p = cellXY(m[0], m[1]); scaled(p[0], p[1], function () { drawMirror(i, !!visHits[i]); }); }]); });
    objs.sort(function (a, b) { return a[0] - b[0]; }).forEach(function (o) { o[1](); });

    // the beam: layered additive light
    ctx.globalCompositeOperation = 'lighter';
    var pulse = 0.9 + 0.1 * Math.sin(S.t * 7);
    ctx.filter = 'blur(10px)'; strokeAll(ctx, ALL, 30, 'rgba(255,170,60,' + 0.30 * pulse + ')'); ctx.filter = 'blur(3px)'; strokeAll(ctx, ALL, 13, 'rgba(255,205,110,' + 0.55 * pulse + ')'); ctx.filter = 'none';
    strokeAll(ctx, ALL, 5.5, 'rgba(255,240,190,.95)'); strokeAll(ctx, ALL, 2.2, '#ffffff');
    eachVis(function (vis, v) {
      // sparkles travelling along the beam
      var b = v.b, n = Math.max(3, Math.round(b.len / 85));
      for (var s = 0; s < n; s++) { var d = ((S.t * 260 + s * (b.len / n)) % Math.max(1, b.len)); if (d < S.reveal - b.start) { var pp = pointAt(b.px, d), tw = 0.5 + 0.5 * Math.sin(S.t * 12 + s * 1.7); glow(ctx, pp[0] + Math.sin(S.t * 5 + s) * 3, pp[1] + Math.cos(S.t * 4 + s) * 3, 5 + 4 * tw, '255,255,235', 0.9); } }
      // glowing tip where the light ends
      var tip = vis[vis.length - 1];
      glow(ctx, tip[0], tip[1], 34 + 6 * Math.sin(S.t * 10), '255,220,140', 0.7); glow(ctx, tip[0], tip[1], 12, '255,255,255', 0.9);
      if (v.done && !S.won && Math.random() < 0.3) S.parts.push({ x: tip[0], y: tip[1], vx: (Math.random() - 0.5) * 70, vy: -20 - Math.random() * 50, life: 0, max: 0.6, r: 1.4, col: '255,225,150' });
    });
    // dust motes that light up near the beam
    motes.forEach(function (m) { m.x += Math.sin(S.t * 0.3 + m.p) * 0.25 + 0.12 * m.s; m.y += Math.cos(S.t * 0.25 + m.p) * 0.2 - 0.05; if (m.x > W + 5) m.x = -5; if (m.y < -5) m.y = H + 5;
      glow(ctx, m.x, m.y, 2.2 * m.s + 1, '255,235,190', 0.10 + 0.25 * lightFrac + 0.1 * Math.sin(S.t * 2 + m.p)); });
    // particles
    for (var k2 = S.parts.length - 1; k2 >= 0; k2--) { var P = S.parts[k2]; P.life += dt; if (P.life > P.max) { S.parts.splice(k2, 1); continue; } P.vy += 60 * dt; P.x += P.vx * dt; P.y += P.vy * dt; var al = 1 - P.life / P.max; glow(ctx, P.x, P.y, P.r * 3.2, P.col, al); }
    ctx.globalCompositeOperation = 'source-over';
    drawLittleLight(src[0], src[1], S.won ? 'cheer' : '');

    if (winE > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,190,90,' + 0.10 * winE + ')'; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; }
    drawHud(litCount);
    if (S.won) drawWin();
    requestAnimationFrame(frame);
  }

  function drawHud(litCount) {
    var g = ctx.createLinearGradient(0, 0, 0, 96); g.addColorStop(0, 'rgba(8,8,28,.92)'); g.addColorStop(1, 'rgba(8,8,28,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 96);
    text(S.L.name, 34, 30, 26, '#ffe2a0', 'left', true); text((S.li + 1) + ' of ' + S.levels.length + '  ·  ' + S.level.name, 34, 60, 18, 'rgba(255,240,215,.85)');
    // lantern counter
    var n = S.level.poles.length, x0 = W / 2 - (n - 1) * 22;
    for (var i = 0; i < n; i++) { var on = i < litCount, x = x0 + i * 44; if (on) { ctx.globalCompositeOperation = 'lighter'; glow(ctx, x, 36, 26, '255,190,80', 0.6); ctx.globalCompositeOperation = 'source-over'; }
      ctx.fillStyle = on ? '#ffd66e' : 'rgba(120,130,170,.55)'; ctx.beginPath(); ctx.moveTo(x - 9, 24); ctx.lineTo(x + 9, 24); ctx.lineTo(x + 7, 50); ctx.lineTo(x - 7, 50); ctx.closePath(); ctx.fill(); ctx.strokeStyle = on ? '#fff3c4' : 'rgba(200,205,230,.5)'; ctx.lineWidth = 2; ctx.stroke(); }
    button(BTN.hint, 'hint'); button(BTN.restart, 'restart'); button(BTN.sound, 'sound', S.sound);
    // Little Light's tip
    var age = S.t - S.msgT; if (S.msg && age < 6 && !S.won) { var a = Math.min(1, age * 3) * Math.min(1, (6 - age) * 2); ctx.globalAlpha = a; ctx.font = '20px Georgia, serif'; var w = ctx.measureText(S.msg).width + 44;
      ctx.fillStyle = 'rgba(20,18,46,.8)'; roundRect(W / 2 - w / 2, 92, w, 42, 21); ctx.fill(); ctx.strokeStyle = 'rgba(255,214,120,.7)'; ctx.lineWidth = 1.5; ctx.stroke(); text(S.msg, W / 2, 113, 20, '#fff3d6', 'center'); ctx.globalAlpha = 1; }
  }
  function roundRect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function drawWin() {
    var a = Math.min(1, (S.t - S.wonT - 2.6) * 1.6); if (a <= 0) return; ctx.globalAlpha = a; ctx.save(); ctx.translate(0, 232);
    ctx.fillStyle = 'rgba(18,14,40,.82)'; roundRect(W / 2 - 250, 250, 500, 210, 26); ctx.fill(); ctx.strokeStyle = 'rgba(255,214,120,.9)'; ctx.lineWidth = 2.5; ctx.stroke();
    text(S.li + 1 < S.levels.length ? (S.level.poles.length > 1 ? 'Every lantern is lit!' : 'The lantern is lit!') : S.L.done, W / 2, 296, 32, '#ffe2a0', 'center', true);
    var stars = starsNow();
    for (var i = 0; i < 3; i++) { var x = W / 2 - 62 + i * 62, on = i < stars, sc = on ? 1 + 0.08 * Math.sin(S.t * 5 + i) : 1; if (on) { ctx.globalCompositeOperation = 'lighter'; glow(ctx, x, 356, 34, '255,200,90', 0.6); ctx.globalCompositeOperation = 'source-over'; }
      ctx.fillStyle = on ? '#ffd66e' : 'rgba(120,130,170,.45)'; ctx.beginPath(); for (var k = 0; k < 10; k++) { var r = (k % 2 ? 9 : 21) * sc, an = -Math.PI / 2 + k * Math.PI / 5; ctx.lineTo(x + Math.cos(an) * r, 356 + Math.sin(an) * r); } ctx.closePath(); ctx.fill(); }
    text(S.moves + (S.moves === 1 ? ' turn' : ' turns'), W / 2, 402, 19, 'rgba(255,240,215,.85)', 'center');
    if (S.t - S.wonT > 3.2) text(S.li + 1 < S.levels.length ? 'Tap to carry the light onward' : 'Tap to return', W / 2, 434, 20, 'rgba(255,255,255,' + (0.6 + 0.4 * Math.sin(S.t * 4)) + ')', 'center');
    ctx.restore(); ctx.globalAlpha = 1;
  }
  function rays(x, y, n, len, a, spin) { ctx.save(); ctx.translate(x, y); ctx.rotate(spin);
    for (var k = 0; k < n; k++) { ctx.rotate(6.283 / n); var L = len * (0.75 + 0.25 * Math.sin(S.t * 1.3 + k * 2.1)); var g = ctx.createLinearGradient(0, 0, L, 0); g.addColorStop(0, 'rgba(255,236,170,' + a + ')'); g.addColorStop(1, 'rgba(255,220,140,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(L, -L * 0.035); ctx.lineTo(L, L * 0.035); ctx.closePath(); ctx.fill(); } ctx.restore(); }
  function starsNow() { var T = tier(), a = T === 'easy' ? 2 : 0, b = T === 'easy' ? 5 : T === 'hard' ? 1 : 2; return S.moves <= S.par + a ? 3 : S.moves <= S.par + b ? 2 : 1; }
  function drawTitle() {
    if (IMG.opening.ok) ctx.drawImage(IMG.opening, 0, 0, W, H); else { ctx.fillStyle = '#141a3c'; ctx.fillRect(0, 0, W, H); }
    // The painting already holds the light. We only reveal it: night first, then the light spreads outward from its source.
    var rise = Math.min(1, S.t / 5), e = rise * rise * (3 - 2 * rise), lx = 842, ly = 405;
    dctx.globalCompositeOperation = 'source-over'; dctx.clearRect(0, 0, W, H); dctx.fillStyle = 'rgba(5,7,26,' + (0.88 - 0.88 * e * e) + ')'; dctx.fillRect(0, 0, W, H);
    dctx.globalCompositeOperation = 'destination-out'; var R = 40 + 1500 * e, hg = dctx.createRadialGradient(lx, ly, 0, lx, ly, R);
    hg.addColorStop(0, 'rgba(0,0,0,1)'); hg.addColorStop(0.45, 'rgba(0,0,0,.8)'); hg.addColorStop(1, 'rgba(0,0,0,0)'); dctx.fillStyle = hg; dctx.fillRect(0, 0, W, H);
    ctx.drawImage(dark, 0, 0);
    ctx.globalCompositeOperation = 'lighter';
    var br = 0.5 + 0.5 * Math.sin(S.t * 1.1); // slow breathing, very gentle
    glow(ctx, lx, ly, 230 + 30 * br, '255,222,150', 0.05 + 0.04 * br * e);
    rays(lx, ly, 11, 520, 0.022 + 0.018 * br * e, S.t * 0.02);
    motes.forEach(function (m) { m.x += 0.10 * m.s; m.y -= 0.09 * m.s; if (m.x > W) m.x = 0; if (m.y < 0) m.y = H; var near = Math.max(0, 1 - Math.hypot(m.x - lx, m.y - ly) / 620); glow(ctx, m.x, m.y, 1.8 * m.s + 0.8, '255,238,200', (0.10 + 0.30 * near) * (0.6 + 0.4 * Math.sin(S.t * 2 + m.p)) * e); });
    ctx.globalCompositeOperation = 'source-over';
    var g = ctx.createLinearGradient(0, 0, 0, 240); g.addColorStop(0, 'rgba(6,8,30,.75)'); g.addColorStop(1, 'rgba(6,8,30,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 240);
    ctx.globalAlpha = Math.min(1, Math.max(0, (S.t - 2.2) / 1.8));
    text('Carry the Light', W / 2, 96, 68, '#ffe2a0', 'center', true);
    text('To every corner of the world, one story at a time', W / 2, 156, 24, '#fff3d6', 'center');
    var pu = 0.5 + 0.5 * Math.sin(S.t * 3);
    
    ctx.fillStyle = 'rgba(24,18,46,.86)'; roundRect(BEGIN[0], BEGIN[1], BEGIN[2], BEGIN[3], 34); ctx.fill(); ctx.strokeStyle = 'rgba(255,214,120,' + (0.7 + 0.3 * pu) + ')'; ctx.lineWidth = 3; ctx.stroke();
    text('Begin', W / 2, BEGIN[1] + 35, 32, '#ffe2a0', 'center', true);
    ctx.globalAlpha = 1;
    text('Preview 11. Sound starts when you tap.', W / 2, H - 22, 15, 'rgba(255,255,255,.55)', 'center');
  }
  function drawMap() {
    if (IMG.map.ok) ctx.drawImage(IMG.map, 0, 0, W, H); else { ctx.fillStyle = '#1b2748'; ctx.fillRect(0, 0, W, H); }
    ctx.fillStyle = 'rgba(6,8,30,.38)'; ctx.fillRect(0, 0, W, H);
    var age = S.t - (S.mapT || 0), M = MAP, stops = LAND.map(function (l) { return l.map; }), cur = S.done.indexOf(false), nd = S.done.filter(Boolean).length;
    var road = [M.mecca].concat(stops.slice(0, cur < 0 ? stops.length : cur + 1)).concat(cur < 0 ? [M.medina] : []);
    var total = pathLen(road), vis = partial(road, Math.min(total, age * 110));
    // roads still waiting for light
    ctx.setLineDash([3, 10]); strokePath(ctx, [M.mecca].concat(stops, [M.medina, M.more[0], M.more[1]]), 3, 'rgba(210,220,255,.35)'); strokePath(ctx, [M.medina, M.more[2], M.more[3]], 3, 'rgba(210,220,255,.35)'); ctx.setLineDash([]);
    ctx.globalCompositeOperation = 'lighter';
    glow(ctx, M.mecca[0], M.mecca[1], 64 + 5 * Math.sin(S.t * 2), '255,205,110', 0.30); glow(ctx, M.mecca[0], M.mecca[1], 18, '255,250,225', 0.45); rays(M.mecca[0], M.mecca[1], 10, 70, 0.07, S.t * 0.06);
    ctx.filter = 'blur(4px)'; strokePath(ctx, vis, 9, 'rgba(255,180,70,.32)'); ctx.filter = 'none'; strokePath(ctx, vis, 3.5, 'rgba(255,236,180,.8)'); strokePath(ctx, vis, 1.4, 'rgba(255,255,255,.9)');
    var tip = vis[vis.length - 1]; glow(ctx, tip[0], tip[1], 12, '255,240,190', 0.5);
    LAND.forEach(function (l, i) { if (S.done[i]) glow(ctx, l.map[0], l.map[1], 34, '255,200,100', 0.28); });
    if (cur < 0 && age * 110 >= total) glow(ctx, M.medina[0], M.medina[1], 26 + 3 * Math.sin(S.t * 3), '255,214,130', 0.3);
    motes.forEach(function (m) { m.x += 0.1 * m.s; m.y -= 0.06; if (m.x > W) m.x = 0; if (m.y < 0) m.y = H; glow(ctx, m.x, m.y, 2.2 * m.s + 1, '255,235,190', 0.2 + 0.15 * Math.sin(S.t * 2 + m.p)); });
    ctx.globalCompositeOperation = 'source-over';
    M.more.concat(cur < 0 ? [] : [M.medina]).forEach(function (p) { ctx.fillStyle = 'rgba(24,26,60,.85)'; ctx.beginPath(); ctx.arc(p[0], p[1], 11, 0, 6.283); ctx.fill(); ctx.strokeStyle = 'rgba(200,210,245,.7)'; ctx.lineWidth = 2; ctx.stroke(); });
    // the stops: glowing when finished, pulsing when it is the next one to play, dark while still waiting
    LAND.forEach(function (l, i) {
      var c = l.map, open = i === 0 || S.done[i - 1], isCur = i === cur, pu = 0.5 + 0.5 * Math.sin(S.t * 3.4);
      if (!open) { ctx.fillStyle = 'rgba(24,26,60,.85)'; ctx.beginPath(); ctx.arc(c[0], c[1], 11, 0, 6.283); ctx.fill(); ctx.strokeStyle = 'rgba(200,210,245,.7)'; ctx.lineWidth = 2; ctx.stroke(); return; }
      if (isCur) { ctx.strokeStyle = 'rgba(255,224,150,' + (0.9 - 0.6 * pu) + ')'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(c[0], c[1], 24 + 16 * pu, 0, 6.283); ctx.stroke(); }
      var r = isCur ? 20 : 15;
      ctx.fillStyle = S.done[i] ? '#ffd66e' : 'rgba(30,24,56,.95)'; ctx.beginPath(); ctx.arc(c[0], c[1], r, 0, 6.283); ctx.fill(); ctx.strokeStyle = '#ffe2a0'; ctx.lineWidth = 3; ctx.stroke();
      if (IMG.lanOn.ok) ctx.drawImage(S.done[i] ? IMG.lanOn : IMG.lanOff, c[0] - r * 0.45, c[1] - r * 0.85, r * 0.9, r * 1.7);
      if (isCur) {
        ctx.font = 'bold 22px Georgia, serif'; var lw = ctx.measureText(l.name).width + 40;
        ctx.fillStyle = 'rgba(20,18,46,.86)'; roundRect(c[0] + 40, c[1] - 30, lw, 60, 16); ctx.fill(); ctx.strokeStyle = 'rgba(255,214,120,.8)'; ctx.lineWidth = 2; ctx.stroke();
        text(l.name, c[0] + 60, c[1] - 9, 22, '#ffe2a0', 'left', true); text('Tap to play', c[0] + 60, c[1] + 15, 16, 'rgba(255,243,214,.9)', 'left');
        ctx.save(); ctx.translate(c[0] - 78, c[1] - 4); ctx.scale(0.62, 0.62); drawLittleLight(0, 0, ''); ctx.restore();
      }
    });
    if (cur < 0) { ctx.save(); ctx.translate(M.medina[0] - 70, M.medina[1] - 4); ctx.scale(0.62, 0.62); drawLittleLight(0, 0, 'cheer'); ctx.restore(); }
    var g = ctx.createLinearGradient(0, 0, 0, 130); g.addColorStop(0, 'rgba(6,8,30,.85)'); g.addColorStop(1, 'rgba(6,8,30,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 130);
    text('The Journey of Light', W / 2, 46, 38, '#ffe2a0', 'center', true);
    text(cur < 0 ? 'Every place on this road is glowing. The light travels on. More lands are coming.' : nd > 0 ? 'One more place is glowing. Carry the light onward.' : 'The light has begun its journey. Carry it to the camp.', W / 2, 90, 20, '#fff3d6', 'center');
    if (ME) { ctx.font = '17px Georgia, serif'; var pt = ME.name + '  ·  age ' + ME.age + '  ·  change player', pw = ctx.measureText(pt).width + 32; ctx.fillStyle = 'rgba(20,18,46,.8)'; roundRect(22, H - 58, pw, 38, 19); ctx.fill(); ctx.strokeStyle = 'rgba(255,214,120,.7)'; ctx.lineWidth = 1.5; ctx.stroke(); text(pt, 38, H - 39, 17, '#fff3d6', 'left'); S.whoBtn = [22, H - 58, pw, 38]; }
  }
  // test hooks
  window.__game = { tier: tier, S: S, loadLevel: loadLevel, cellXY: cellXY, LAND: LAND };
  requestAnimationFrame(frame);
})();
