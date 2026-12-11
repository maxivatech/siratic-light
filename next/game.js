(function () {
  'use strict';
  var W = 1280, H = 720, CELL = 117, CH = 104, OX = 96.5, OY = 394; // CH and OY are set by each land
  // the lanterns painted on the camp poles: [x, y, glow size]. Light sent up a column lights the lantern above it.
  var POLE = {};
  var patch = document.createElement('canvas'); patch.width = 420; patch.height = 420; var pctx = patch.getContext('2d');
  var cv = document.getElementById('game'), ctx = cv.getContext('2d');
  var dark = document.createElement('canvas'); dark.width = W; dark.height = H; var dctx = dark.getContext('2d');
  function img(src) { var i = new Image(); i.ok = false; i.onload = function () { i.ok = true; }; i.src = src; return i; }
  var IMG = { opening: img('opening.jpg'), map: img('map.jpg'), lanOff: img('lantern_off.png?v=21'), lanOn: img('lantern_on.png?v=21') };
  // The journey, in the order of the stories of the book. Each stop is one story: its painting (dark and fully lit),
  // where the open ground starts, and the lanterns painted on its poles. Story 1 is set in a holy place, so it has no puzzle.
  var P2 = { 1: [272, 229, 1], 7: [975, 208, 1] };
  var P3 = { 2: [381, 163, 1], 7: [960, 216, 1] };
  var LAND = [
    { ep: 1, hook: 'Why Learning Is a Superpower!', title: 'The Prophet and the Two Gatherings', yt: 'EN8lcdcf2rQ', name: 'Medina', card: 'medina.jpg', bg: 's10.jpg', lit: 's10_lit.jpg', OY: 436, SH: 270, pole: P3, done: 'The lane is glowing!', tip: 'Tap a mirror to turn it. Send the light up to the lantern.', puzzle: true, map: [404, 424] },
    { ep: 2, hook: 'Three Times, the Same Words', title: 'A Man Seeking Assistance', yt: 'n0FdCRRmKhM', name: 'The Wilderness', bg: 's2.jpg', lit: 's2_lit.jpg', OY: 400, SH: 306, pole: P2, done: 'The wilderness is glowing!', tip: 'Tap a mirror to turn it. Send the light up to the lantern.', map: [446, 407], puzzle: true, p: 0 },
    { ep: 3, hook: 'Can a Prayer Make You Rich?', title: 'A Plea for a Prayer', yt: 'rywdoCaVJsA', name: 'The Work Yard', bg: 's3.jpg', lit: 's3_lit.jpg', OY: 404, SH: 302, pole: P2, done: 'The work yard is glowing!', tip: 'Rocks stop the light. Find a way around them.', map: [489, 390], puzzle: true, p: 1 },
    { ep: 4, hook: 'Who Tied the Camel?', title: 'Tethering the Camel', yt: 'k6lNASI1Ch8', name: 'The Oasis', bg: 's4.jpg', lit: 's4_lit.jpg', OY: 424, SH: 282, pole: { 1: [272, 230, 1], 7: [975, 210, 1] }, done: 'The whole oasis is glowing!', tip: 'New: the crystal lets light through and turns it too.', map: [531, 374], puzzle: true, p: 2 },
    { ep: 5, hook: 'Who Was Better?', title: 'A Worshipful Travelling Companion', yt: '5Mf0Z_efWok', name: 'The Rest Stop', bg: 's5.jpg', lit: 's5_lit.jpg', OY: 400, SH: 306, pole: P2, done: 'The rest stop is glowing!', tip: 'New: mirrors with iron bolts cannot be turned.', map: [574, 357], puzzle: true, p: 3 },
    { ep: 6, hook: 'Who Gathered the Firewood?', title: 'A Shared Meal', yt: 'Zf8-Ki8l0_A', name: "The Travellers' Camp", bg: 's6.jpg', lit: 's6_lit.jpg', OY: 394, SH: 312, pole: { 1: [272, 228, 1], 3: [505, 286, 0.62] }, done: 'The whole camp is glowing!', tip: 'Use everything you have learned.', map: [616, 340], puzzle: true, p: 4 },
    { ep: 7, hook: 'Who Was the Kind Helper?', title: 'A Caravan Journeying to Mecca', yt: 'rwmDyfTI2ec', name: 'The Caravan Road', bg: 's7.jpg', lit: 's7_lit.jpg', OY: 436, SH: 270, pole: P3, done: 'The caravan road is glowing!', tip: 'A long road. Take it one turn at a time.', map: [643, 311], puzzle: true, p: 5 },
    { ep: 8, hook: 'Why Did He Walk the Other Way?', title: 'A Muslim and Non-Muslim Traveller', yt: 'vrAQ3drBy_w', name: 'The Fork in the Road', bg: 's8.jpg', lit: 's8_lit.jpg', OY: 436, SH: 270, pole: P3, done: 'The fork in the road is glowing!', tip: 'Two ways to go. Which one lights the lantern?', map: [671, 281], puzzle: true, p: 6 },
    { ep: 9, hook: 'Why Were They Running?', title: 'In the Company of the Caliph', yt: 'NBcD4_6ilrk', name: 'Anbar', bg: 's9.jpg', lit: 's9_lit.jpg', OY: 436, SH: 270, pole: P3, done: 'The town gate is glowing!', tip: 'No need to rush. Think, then turn.', map: [698, 252], puzzle: true, p: 7 },
    { ep: 10, hook: 'A Mean Name, a Kind Answer', title: 'Imam al-Baqir and the Christian Man', yt: '0zQHBcfvFOc', name: 'The Quiet Lane', bg: 's10.jpg', lit: 's10_lit.jpg', OY: 436, SH: 270, pole: P3, done: 'The quiet lane is glowing!', tip: 'Stay calm and look at every piece.', map: [725, 223], puzzle: true, p: 8 },
    { ep: 11, hook: 'Rude Words, a Gentle Answer', title: 'The Prophet and the Nomad', yt: 'Q2axs2iIBiA', name: 'Medina', card: 'medina.jpg', bg: 's12.jpg', lit: 's12_lit.jpg', OY: 436, SH: 270, pole: P3, done: 'The street is glowing!', tip: 'Take your time. Every turn counts.', puzzle: true, map: [753, 193] },
    { ep: 12, hook: 'Insults Answered with Kindness', title: 'Imam al-Husayn and the Levantine', yt: '9wS7J397HgI', name: 'A Street in Medina', bg: 's12.jpg', lit: 's12_lit.jpg', OY: 436, SH: 270, pole: P3, done: 'The street is glowing!', tip: 'Kindness lights the way. So do mirrors.', map: [780, 164], puzzle: true, p: 9 },
    { ep: 13, hook: 'Hold Back Your Anger', title: 'The Man who Sought Advice', yt: 'GMTeHs55W2c', name: 'The Desert Tents', bg: 's6.jpg', lit: 's6_lit.jpg', OY: 394, SH: 312, pole: { 1: [272, 228, 1], 3: [505, 286, 0.62] }, done: 'The desert tents are glowing!', tip: 'Stay calm. One turn at a time.', map: [822, 142], puzzle: true, p: 10 },
    { ep: 14, hook: 'Whose Armour?', title: "The Christian Man and Ali's Armour", yt: 'X1oxtnzfgj0', name: 'Kufa', bg: 's3.jpg', lit: 's3_lit.jpg', OY: 404, SH: 302, pole: P2, done: 'The courtyard is glowing!', tip: 'Be fair to every mirror. Check each one.', map: [864, 138], puzzle: true, p: 11 },
    { ep: 15, hook: 'Give It All Away?', title: 'Imam al-Sadiq and a Group of Sufis', yt: 'W1r8Uo8-oJM', name: 'A Garden Lane in Medina', bg: 's15.jpg', lit: 's15_lit.jpg', OY: 436, SH: 270, pole: P3, done: 'The garden lane is glowing!', tip: 'Not too far, not too short. Find the middle way.', map: [905, 150], puzzle: true, p: 12 },
    { ep: 16, hook: 'Leave It All?', title: 'Imam Ali and Asim', yt: '2LmYRj-tFVs', name: 'Basra', bg: 's5.jpg', lit: 's5_lit.jpg', OY: 400, SH: 306, pole: P2, done: 'The grand house is glowing!', tip: 'A big yard needs a careful plan.', map: [944, 168], puzzle: true, p: 13 },
    { ep: 17, hook: 'Why Move Away?', title: 'The Needy and the Wealthy', yt: 'r9ribiigVPA', name: 'Medina', card: 'medina.jpg', bg: 's12.jpg', lit: 's12_lit.jpg', OY: 436, SH: 270, pole: P3, done: 'The street is glowing!', tip: 'Look at the whole board before you turn.', puzzle: true, map: [984, 180] },
    { ep: 18, hook: 'Who Was He?', title: 'The Merchant and the Passer-by', yt: 'SISZpcoXNgk', name: 'The Market in Kufa', bg: 's9.jpg', lit: 's9_lit.jpg', OY: 436, SH: 270, pole: P3, done: 'The market is glowing!', tip: 'Look twice before you turn.', map: [1024, 170], puzzle: true, p: 14 },
    { ep: 19, hook: 'Please, Not My Notes!', title: 'Ghazali and the Bandits', yt: 'i1qzCJzqCaw', name: 'The Road to Tus', bg: 's7.jpg', lit: 's7_lit.jpg', OY: 436, SH: 270, pole: P3, done: 'The mountain road is glowing!', tip: 'Keep the plan in your head, not only in your fingers.', map: [1062, 152], puzzle: true, p: 15 },
    { ep: 20, hook: 'Manners First!', title: 'Avicenna and Ibn Miskawayh', yt: '_3Z8cqfq6jM', name: 'The Lecture Hall', bg: 's10.jpg', lit: 's10_lit.jpg', OY: 436, SH: 270, pole: P3, done: 'The lecture hall is glowing!', tip: 'Clever is good. Careful is better.', map: [1102, 160], puzzle: true, p: 16 },
    { ep: 21, hook: 'Is Work Worship?', title: "An Ascetic's Advice", yt: '2OZobg5PfIg', name: 'The Fields outside Medina', bg: 's4.jpg', lit: 's4_lit.jpg', OY: 424, SH: 282, pole: { 1: [272, 230, 1], 7: [975, 210, 1] }, done: 'The fields are glowing!', tip: 'Good work takes effort. Keep going.', map: [1140, 178], puzzle: true, p: 17 },
    { ep: 22, hook: 'Words That Made Him Cry', title: 'At the Banquet of the Caliph', yt: 'RKi516zUHsc', name: 'The Sleeping City', bg: 's8.jpg', lit: 's8_lit.jpg', OY: 436, SH: 270, pole: P3, done: 'The sleeping city is glowing!', tip: 'It is very dark here. Let the light in.', map: [1178, 196], puzzle: true, p: 18 },
    { ep: 23, hook: 'A City in Tears', title: 'A Splendid Eid Prayer', yt: 'NLqFpmB8DWA', name: 'The Streets of Marw', bg: 's23.jpg', lit: 's23_lit.jpg', OY: 436, SH: 270, pole: P3, done: 'The streets of Marw are glowing!', tip: 'The last one. Use everything you have learned.', map: [1214, 216], puzzle: true, p: 19 }
  ];
  // Stories whose video is longer than six minutes are left out for now (15 and 23),
  // and so are the stories whose place is not painted yet (13 and later).
  var IN_GAME = {}; [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 18, 19, 20, 21, 22].forEach(function (e) { IN_GAME[e] = 1; }); // every story whose video is under 6 minutes
  LAND = LAND.filter(function (l) { return IN_GAME[l.ep]; });
  LAND.forEach(function (l) { if (l.puzzle) { l.p = -1; LANDS.forEach(function (x, k) { if (x.id === 's' + l.ep) l.p = k; }); } });
  var FIRST_PUZZLE = 0; LAND.some(function (l, i) { if (l.puzzle) { FIRST_PUZZLE = i; return true; } return false; });
  // paintings load only when their story is first opened, so the game starts fast
  LAND.forEach(function (l) {
    var b = null, t = null;
    Object.defineProperty(l, 'bgI', { get: function () { return b || (b = img(l.bg)); } });
    Object.defineProperty(l, 'litI', { get: function () { return l.lit === l.bg ? l.bgI : (t || (t = img(l.lit))); } });
    var cd = null; Object.defineProperty(l, 'cardI', { get: function () { return cd || (cd = img(l.card)); } }); // a holy place is shown on the story card only; its puzzles are set in an ordinary place
  });
  var BEGIN = [W / 2 - 140, 596, 280, 68];
  var MAP = { mecca: [436, 556], medina: [404, 424], more: [[350, 284], [256, 244]] };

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
  var PS = 1, NR = 3; // piece size and number of rows of the puzzle on screen
  function depth(y) { return PS * (0.86 + 0.18 * Math.max(0, Math.min(1, (y - OY) / (NR * CH)))); } // nearer things are a little bigger
  function scaled(x, y, fn, f) { var k = depth(y) * (f || 1); ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.translate(-x, -y); fn(); ctx.restore(); }
  function targetAngle(o) { return o === 0 ? -Math.PI / 4 : Math.PI / 4; }
  function pathLen(pts) { var L = 0; for (var i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return L; }

  // ---------- players: a first name or nickname and an age, kept only on this device (no accounts, nothing is sent anywhere) ----------
  var KEY = 'carry-the-light-players-v3', PL = { players: [], last: -1 }, ME = null;
  try {
    var raw = window.localStorage.getItem(KEY);
    if (raw) { var o = JSON.parse(raw); if (o && Array.isArray(o.players)) PL = o; }
    else { // players from the earlier preview keep their name, age, watched stories and answered questions
      var old = JSON.parse(window.localStorage.getItem('carry-the-light-players-v2') || 'null');
      if (old && Array.isArray(old.players)) PL.players = old.players.map(function (p) {
        var d = {}, st = {}; (p.done || []).forEach(function (v, i) { if (v) d[i + 1] = true; });
        for (var k in (p.stars || {})) if (k.indexOf('-') < 0) st[k] = p.stars[k];
        return { name: p.name, age: p.age, done: d, stars: st, watched: p.watched || {}, quiz: p.quiz || {} }; });
    }
  } catch (e) {}
  function savePlayers() { try { window.localStorage.setItem(KEY, JSON.stringify(PL)); } catch (e) {} }
  // difficulty 0..4 = age group (6-7, 8-9, 10-12) plus the level the child picks (Easy, Medium, Hard)
  var MODES = ['Easy', 'Medium', 'Hard'];
  function group() { var a = ME ? ME.age : 8; return a <= 7 ? 0 : a <= 9 ? 1 : 2; }
  function diff() { return Math.max(0, Math.min(4, group() + (S.mode || 0))); }
  function hardOpen(ep) { return !!(ME && ME.clear && ME.clear[ep + '-1']); }
  function lanterns() { var n = 0; if (ME && ME.lan) for (var k in ME.lan) n++; return n; }
  function endWarm() { var won = S.won; S.warm = false; if (ME) { ME.warm = true; savePlayers(); } stopMusic(); if (!won) { S.screen = 'map'; S.mapT = S.t; hush(); return; }
    var l = LAND[FIRST_PUZZLE]; S.resume = { land: FIRST_PUZZLE, li: 1 }; S.screen = 'story'; S.card = FIRST_PUZZLE; S.cardT = S.t; S.cardNews = ''; speak(['You did it!', 'Story ' + l.ep + '. ' + l.hook, storyLine(l)]); }
  function totalStars() { var n = 0; if (ME) for (var k in ME.stars) n += ME.stars[k]; return n; }
  function choosePlayer(p) {
    ME = p; PL.last = PL.players.indexOf(p); if (!p.done || Array.isArray(p.done)) p.done = {}; if (!p.stars) p.stars = {}; if (!p.clear) p.clear = {}; if (!p.lan) p.lan = {}; if (!p.mode) p.mode = {};
    S.done = LAND.map(function (l) { return !!p.done[l.ep]; }); savePlayers();
    who.style.display = 'none'; sfxLit(0);
    if (!S.done.some(Boolean) && !p.warm && LAND[FIRST_PUZZLE] && LAND[FIRST_PUZZLE].puzzle) { S.warm = true; S.mode = 0; S.resume = null; S.screen = 'play'; S.stepMsg = 'Hello! I am Little Light. Tap a mirror to turn it, and send my light up to the lantern.'; loadLevel(0, FIRST_PUZZLE); S.stepMsg = ''; return; } // play first: one quick puzzle before the first story
    S.warm = false; S.screen = 'map'; S.mapT = S.t;
    speak(S.done.some(Boolean) ? 'Welcome back! Tap the glowing story.' : 'Hello! A lamp was lit at dawn, and I am its little flame. Tap the glowing story to begin.');
  }
  var who = document.createElement('div');
  who.style.cssText = 'display:none;position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(92vw,460px);max-height:92vh;overflow:auto;box-sizing:border-box;padding:22px 24px;border-radius:22px;background:rgba(18,14,40,.94);border:2px solid rgba(255,214,120,.9);color:#fff3d6;font-family:Georgia,serif;text-align:center;box-shadow:0 0 50px rgba(255,190,90,.25)';
  document.body.appendChild(who);
  function el(tag, css, txt) { var e = document.createElement(tag); e.style.cssText = css; if (txt) e.textContent = txt; return e; }
  var BTNCSS = 'font:bold 19px Georgia,serif;color:#2a1a05;background:linear-gradient(#ffe9a8,#e0a93a);border:0;border-radius:14px;padding:11px 16px;margin:5px;cursor:pointer;min-width:48px';
  // removing a player is for grown-ups: a small sum first, then a clear yes or no
  function showManage() {
    who.innerHTML = '';
    who.appendChild(el('div', 'font:bold 26px Georgia,serif;color:#ffe2a0;margin-bottom:8px', 'For grown-ups'));
    var a = 6 + Math.floor(Math.random() * 4), b = 7 + Math.floor(Math.random() * 3);
    who.appendChild(el('div', 'font-size:18px;margin-bottom:8px', 'To manage players, please answer: ' + a + ' + ' + b + ' = ?'));
    var inp = el('input', 'font:20px Georgia,serif;width:120px;padding:9px;border-radius:12px;border:2px solid #e0a93a;background:#fffaf0;color:#2a1a05;text-align:center'); inp.id = 'gate-answer'; inp.inputMode = 'numeric'; inp.autocomplete = 'off'; who.appendChild(inp);
    var go = el('button', BTNCSS, 'OK'); go.id = 'gate-ok'; who.appendChild(go);
    var msg = el('div', 'font-size:15px;min-height:20px;margin-top:6px;color:#ffb3a0', ''); who.appendChild(msg);
    var back = el('button', 'font:15px Georgia,serif;color:#fff3d6;background:none;border:0;text-decoration:underline;margin-top:8px;cursor:pointer', 'Back'); back.onclick = showWho; who.appendChild(back);
    go.onclick = function () { if (parseInt(inp.value, 10) === a + b) listRemove(); else { msg.textContent = 'That is not right. Please ask a grown-up.'; inp.value = ''; } };
  }
  function listRemove() {
    who.innerHTML = '';
    who.appendChild(el('div', 'font:bold 26px Georgia,serif;color:#ffe2a0;margin-bottom:10px', 'Manage players'));
    if (!PL.players.length) who.appendChild(el('div', 'font-size:17px;margin-bottom:8px', 'There are no players on this device.'));
    PL.players.forEach(function (p) {
      var row = el('div', 'display:flex;align-items:center;justify-content:space-between;gap:10px;margin:8px 0;padding:8px 12px;border-radius:12px;background:rgba(255,214,120,.1)');
      var stars = 0; for (var k in (p.stars || {})) stars += p.stars[k];
      row.appendChild(el('div', 'font-size:18px;text-align:left', p.name + '  \u00b7  age ' + p.age + '  \u00b7  \u2605 ' + stars));
      var rm = el('button', BTNCSS + ';font-size:16px;padding:8px 12px;background:linear-gradient(#ffd0c0,#e07a5a)', 'Remove'); rm.className = 'player-remove';
      rm.onclick = function () {
        row.innerHTML = ''; row.appendChild(el('div', 'font-size:16px;text-align:left', 'Remove ' + p.name + ' and all their stars? This cannot be undone.'));
        var yes = el('button', BTNCSS + ';font-size:16px;padding:8px 12px;background:linear-gradient(#ffd0c0,#e07a5a)', 'Yes, remove'); yes.className = 'player-remove-yes'; var no = el('button', BTNCSS + ';font-size:16px;padding:8px 12px', 'Keep');
        yes.onclick = function () { var i = PL.players.indexOf(p); if (i >= 0) PL.players.splice(i, 1); if (ME === p) ME = null; PL.last = -1; savePlayers(); listRemove(); };
        no.onclick = listRemove; row.appendChild(yes); row.appendChild(no);
      };
      row.appendChild(rm); who.appendChild(row);
    });
    var done = el('button', BTNCSS + ';display:block;width:100%;margin-top:12px', 'Done'); done.id = 'manage-done'; done.onclick = showWho; who.appendChild(done);
  }
  function showWho() {
    S.screen = 'who'; who.innerHTML = ''; who.style.display = 'block';
    who.appendChild(el('div', 'font:bold 28px Georgia,serif;color:#ffe2a0;margin-bottom:10px', 'Who is playing?'));
    PL.players.forEach(function (p, i) { var b = el('button', BTNCSS + ';display:block;width:100%;margin:6px 0', p.name + '  ·  age ' + p.age); b.className = 'who-player'; b.onclick = function () { choosePlayer(p); }; who.appendChild(b); });
    function manageLink() { if (!PL.players.length) return; var m = el('button', 'font:14px Georgia,serif;color:#fff3d6;background:none;border:0;text-decoration:underline;margin-top:8px;cursor:pointer;opacity:.8', 'Grown-ups: manage or remove players'); m.id = 'who-manage'; m.onclick = showManage; who.appendChild(m); }
    if (PL.players.length >= 6) { who.appendChild(el('div', 'font-size:14px;opacity:.75;margin-top:10px', 'Saved only on this device.')); manageLink(); return; }
    who.appendChild(el('div', 'font-size:17px;margin:14px 0 6px;opacity:.9', PL.players.length ? 'Or add a new player' : 'Tell Little Light your name'));
    var name = el('input', 'font:20px Georgia,serif;width:100%;box-sizing:border-box;padding:11px 14px;border-radius:12px;border:2px solid #e0a93a;background:#fffaf0;color:#2a1a05;text-align:center'); name.id = 'who-name'; name.maxLength = 14; name.placeholder = 'First name or nickname'; name.autocomplete = 'off'; who.appendChild(name);
    who.appendChild(el('div', 'font-size:17px;margin:14px 0 4px;opacity:.9', 'How old are you?'));
    var age = 0, row = el('div', ''), ageBtns = []; who.appendChild(row);
    [6, 7, 8, 9, 10, 11, 12].forEach(function (a) { var b = el('button', BTNCSS + ';margin:3px;padding:11px 0;min-width:50px', String(a)); b.className = 'who-age'; b.setAttribute('data-a', a); ageBtns.push(b);
      b.onclick = function () { age = a; ageBtns.forEach(function (x) { x.style.outline = x === b ? '4px solid #fff' : 'none'; }); check(); }; row.appendChild(b); });
    var go = el('button', BTNCSS + ';display:block;width:100%;margin:16px 0 4px;font-size:22px', 'Start'); go.id = 'who-start'; who.appendChild(go);
    function check() { var ok = name.value.trim().length > 0 && age > 0; go.disabled = !ok; go.style.opacity = ok ? 1 : 0.45; }
    name.oninput = check; check();
    go.onclick = function () { var n = name.value.trim().slice(0, 14); if (!n || !age) return; var p = { name: n, age: age, done: {}, stars: {} }; PL.players.push(p); choosePlayer(p); };
    who.appendChild(el('div', 'font-size:14px;opacity:.75;margin-top:8px', 'Saved only on this device. No account needed.'));
    manageLink();
  }

  function loadLevel(i, land) {
    if (land !== undefined) S.land = land;
    S.L = LAND[S.land]; S.d = (land === undefined && S.levels.length && i > 0) ? diff() : diff();
    S.levels = LANDS[S.L.p].tiers[S.d]; S.li = i; S.level = S.levels[i];
    NR = S.level.rows || 3; PS = NR === 4 ? 0.8 : 1; OY = S.L.OY; CH = S.L.SH / NR; POLE = S.L.pole;
    S.orient = S.level.mirrors.map(function (m) { return m[2]; });
    startMusic();
    S.hintsLeft = S.d >= 3 ? 1 : 99; S.hintsUsed = 0; S.lastMoveT = S.t;
    S.ang = S.orient.map(targetAngle);
    S.litAt = S.level.poles.map(function () { return false; });
    S.litGlow = S.level.poles.map(function () { return 0; });
    S.gemAt = (S.level.gems || []).map(function () { return false; }); S.gemGlow = S.gemAt.map(function () { return 0; });
    S.moves = 0; S.won = false; S.wonT = 0; S.hint = -1; S.parts = []; S.mix = 0;
    S.par = S.level.par;
    S.budget = S.flames = Math.max(3, Math.ceil(S.par * 1.6)); S.refills = 0; S.chimeN = 0; S.outT = 0;
    retrace(true);
    say(S.stepMsg ? S.stepMsg : i === 0 ? (S.land === FIRST_PUZZLE ? 'Tap a mirror to turn it. Send the light up to the lantern. Each turn uses one flame.' : S.L.tip) : (i === 1 && S.gemAt.length) ? 'Pass the light through the gems to collect them.' : 'Think first: where should the light turn?'); S.stepMsg = '';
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
  function say(m) { S.msg = m; S.msgT = S.t; speak(m); }
  // every instruction is also said out loud with the device's own voice (nothing is sent anywhere)
  var VOICE = null;
  function pickVoice() { try { var vs = window.speechSynthesis.getVoices().filter(function (v) { return /^en/i.test(v.lang); }); VOICE = vs.filter(function (v) { return /samantha|female|zira|google us|karen|moira/i.test(v.name); })[0] || vs[0] || null; } catch (e) {} }
  try { if (window.speechSynthesis) { pickVoice(); window.speechSynthesis.onvoiceschanged = pickVoice; } } catch (e) {}
  // Recorded narration first (voice/<id>.mp3, listed in voice.js); the device's own voice only when a line has no recording.
  var NAR = { q: [], a: null, token: 0 };
  function hush() { NAR.token++; NAR.q = []; try { if (NAR.a) { NAR.a.pause(); NAR.a = null; } } catch (e) {} try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {} }
  function deviceSay(m, next) {
    try { if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) { next(); return; }
      var u = new window.SpeechSynthesisUtterance(String(m).replace(/[\u2713\u25cb\u25b6\u2605\u00b7]/g, ' ')); if (VOICE) u.voice = VOICE; u.lang = 'en-US'; u.rate = 0.92; u.pitch = 1.15; u.onend = next; u.onerror = next; window.speechSynthesis.speak(u); } catch (e) { next(); }
  }
  function playNext(tok) {
    if (tok !== NAR.token || !NAR.q.length) return; var m = NAR.q.shift(), id = window.VOX && window.VOX[m], went = false, next = function () { if (!went) { went = true; playNext(tok); } };
    if (!id) { deviceSay(m, next); return; }
    try { var a = new window.Audio('voice/' + id + '.mp3'); NAR.a = a; a.volume = 1; a.onended = next; a.onerror = function () { if (tok === NAR.token && !went) deviceSay(m, next); };
      var pr = a.play(); if (pr && pr.catch) pr.catch(function () { next(); }); } catch (e) { deviceSay(m, next); }
  }
  function speak(m, again) {
    if (!m || vid.style.display === 'flex') return; if (!again) S.lastSaid = m; S.saidN = (S.saidN || 0) + 1;
    if (!S.sound) return; hush(); NAR.q = (Array.isArray(m) ? m : [m]).slice(); playNext(NAR.token);
  }
  function news(m) { S.cardNews = m; S.cardNewsT = S.t; speak(m); }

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
  function sfxChime(n) { if (!audio()) return; var f = SCALE[n % 6] * (n >= 6 ? 2 : 1); tone(f, 0, 0.5, 0.09, 'sine'); tone(f * 2, 0.02, 0.3, 0.035, 'sine'); }
  function sfxGiggle() { if (!audio()) return; [880, 1175, 988, 1319, 1568].forEach(function (f, i) { tone(f, i * 0.07, 0.12, 0.09, 'triangle', f * 1.12); }); }
  function sfxFlame() { if (!audio()) return; [659, 784, 988].forEach(function (f, i) { bell(f, i * 0.12, 0.14); }); }
  // a small tune for each land: a soft plucked pattern in that land's own key and speed
  var MUS = { timer: 0, step: 0, land: -1 };
  var KEYS = [[220, [0, 3, 5, 7, 10]], [196, [0, 2, 4, 7, 9]], [246.9, [0, 3, 5, 7, 10]], [174.6, [0, 2, 5, 7, 9]], [207.7, [0, 1, 5, 7, 8]], [233.1, [0, 2, 4, 7, 9]]];
  function startMusic() {
    if (MUS.land === S.land && MUS.timer) return; stopMusic(); MUS.land = S.land; MUS.step = 0;
    var k = KEYS[S.land % KEYS.length], beat = 420 + (S.land % 3) * 70, motif = []; var r = S.land * 7 + 3;
    for (var i = 0; i < 8; i++) { r = (r * 73 + 11) % 97; motif.push(r % 6 === 5 ? -1 : r % 5); }
    MUS.timer = setInterval(function () {
      if (!AC || S.screen !== 'play' || !S.sound || vid.style.display === 'flex') return;
      var n = motif[MUS.step % 8], bar = Math.floor(MUS.step / 8) % 4; MUS.step++;
      if (n < 0) return; var f = k[0] * Math.pow(2, (k[1][n] + (bar === 3 ? 12 : 0)) / 12) * 2;
      tone(f, 0, 0.9, 0.04, 'triangle'); tone(f * 2, 0, 0.4, 0.012, 'sine'); if (MUS.step % 8 === 1) tone(k[0], 0, 1.8, 0.04, 'sine');
    }, beat);
  }
  function stopMusic() { if (MUS.timer) clearInterval(MUS.timer); MUS.timer = 0; MUS.land = -1; }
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
  var BTN = { sound: [W - 64, 34, 26], restart: [W - 128, 34, 26], hint: [W - 192, 34, 26], say: [W - 256, 34, 26] };
  var UI = { back: [24, 20, 130, 46], watch: [W / 2 - 345, 478, 220, 66], quiz: [W / 2 - 110, 478, 220, 66], play: [W / 2 + 125, 478, 220, 66],
    modes: [[W / 2 - 150, 566, 124, 44], [W / 2 - 12, 566, 124, 44], [W / 2 + 126, 566, 124, 44]], skip: [W - 180, H - 70, 150, 46] };
  function inBox(b, x, y) { return x >= b[0] && x <= b[0] + b[2] && y >= b[1] && y <= b[1] + b[3]; }
  // the story's own video, shown inside the game (no link out)
  var vid = document.createElement('div');
  vid.style.cssText = 'display:none;position:fixed;inset:0;background:rgba(4,5,18,.94);z-index:5;align-items:center;justify-content:center;flex-direction:column';
  document.body.appendChild(vid);
  function watched(ep) { return !!(ME && ME.watched && ME.watched[ep]); }
  function ready(ep) { return watched(ep) && (quizDone(ep) || !(window.QUIZ && window.QUIZ[ep] && window.QUIZ[ep].length)); } // story watched and its questions answered
  var LEN = { 1: 140, 2: 320, 3: 123, 4: 156, 5: 124, 6: 138, 7: 189, 8: 222, 9: 142, 10: 189, 11: 242, 12: 189, 13: 213, 14: 181, 16: 210, 17: 206, 18: 201, 19: 227, 20: 151, 21: 264, 22: 328 }, CUT = {}; // story lengths in seconds; CUT[ep] = where part one ends (default: the middle)
  function cutAt(l) { return CUT[l.ep] || Math.round((LEN[l.ep] || 0) / 2); }
  function twoParts(l) { return !!(l.puzzle && cutAt(l) > 0); }
  function partsSeen(ep) { return watched(ep) ? 2 : ((ME && ME.part && ME.part[ep]) || 0); }
  function markPart(l) { if (!ME) return; if (!ME.part) ME.part = {}; if (!ME.part[l.ep]) { ME.part[l.ep] = 1; savePlayers(); news('Part one is done! Play on to hear the rest of the story.'); } }
  function storyLine(l) { var ep = l.ep; if (watched(ep)) return !quizDone(ep) ? 'Now answer the questions about the story.' : l.puzzle ? 'Choose a level and play the puzzles.' : 'Tap, carry the light on.';
    if (!twoParts(l)) return 'First, watch the story.'; return partsSeen(ep) ? 'Play on! The rest of the story comes before the last puzzle.' : 'Play first! The story begins after two puzzles.'; }
  function quizDone(ep) { return !!(ME && ME.quiz && ME.quiz[ep]); }
  function markWatched(l) { if (!ME) return; if (!ME.watched) ME.watched = {}; if (!ME.watched[l.ep]) { ME.watched[l.ep] = true; news('You watched the story! The story lantern is lit.'); ME.stars['w' + l.ep] = 1; savePlayers(); } }
  var ytWait = null, VT = null;
  function ytApi() { // YouTube's own player script, so the game can tell how much of the story was watched
    if (ytWait) return ytWait;
    ytWait = new Promise(function (res) {
      if (window.YT && window.YT.Player) { res(true); return; }
      var done = false, fin = function (v) { if (!done) { done = true; res(v); } };
      var prev = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = function () { if (prev) try { prev(); } catch (e) {} fin(true); };
      var sc = document.createElement('script'); sc.src = 'https://www.youtube.com/iframe_api'; sc.async = true; sc.onerror = function () { fin(false); }; document.head.appendChild(sc);
      setTimeout(function () { fin(!!(window.YT && window.YT.Player)); }, 5000);
    });
    return ytWait;
  }
  function showVideo(l) {
    if (master) master.gain.value = 0; hush();
    vid.innerHTML = ''; vid.style.display = 'flex';
    var box = el('div', 'width:min(94vw,150vh);aspect-ratio:16/9;max-height:78vh;border:2px solid rgba(255,214,120,.9);border-radius:14px;background:#000;overflow:hidden'); box.id = 'story-video';
    var holder = el('div', 'width:100%;height:100%'); box.appendChild(holder); box.style.position = 'relative';
    var card = el('div', 'display:none;position:absolute;inset:0;align-items:center;justify-content:center;flex-direction:column;background:radial-gradient(circle at 50% 40%,#2a2350,#0b0c22);pointer-events:none'), cardT = el('div', 'font:bold 26px Georgia,serif;color:#ffe2a0', '');
    card.appendChild(el('div', 'width:64px;height:64px;border-radius:50%;margin-bottom:14px;background:radial-gradient(circle at 40% 35%,#fffdf0,#ffe08a 55%,#f5a83a);box-shadow:0 0 40px 12px rgba(255,200,90,.55)', '')); card.appendChild(cardT); box.appendChild(card);
    var bar = el('div', 'font:17px Georgia,serif;color:#fff3d6;margin-top:10px;min-height:22px', watched(l.ep) ? 'You have watched this story.' : 'Watch the story to light its lantern.');
    var c = el('button', BTNCSS + ';margin-top:10px;font-size:20px', 'Back to the game'); c.id = 'video-close';
    var was = watched(l.ep), part = (!was && twoParts(l)) ? partsSeen(l.ep) : -1, cut = cutAt(l), from = part === 1 ? Math.max(0, cut - 2) : 0; // part -1 = the whole story
    if (part === 0) bar.textContent = 'Story, part one.'; else if (part === 1) bar.textContent = 'Story, part two.';
    var st = { secs: 0, dur: 0, api: false, player: null, timer: 0, open: true, stop: false }; VT = st;
    c.onclick = function () {
      st.open = false; clearInterval(st.timer); try { if (st.player && st.player.destroy) st.player.destroy(); } catch (e) {}
      vid.style.display = 'none'; vid.innerHTML = ''; if (master) master.gain.value = S.sound ? 0.9 : 0; S.cardT = S.t - 9;
      if (!st.api) { if (part === 0) markPart(l); else markWatched(l); } // if YouTube's player script could not load, we cannot measure, so we do not lock the child out
      if (!was && watched(l.ep) && !quizDone(l.ep) && window.QUIZ && window.QUIZ[l.ep] && window.QUIZ[l.ep].length) showQuiz(l); // the questions follow the story
    };
    // our own play button, so the story looks like part of the game (YouTube's control bar is switched off)
    var pp = el('button', BTNCSS + ';margin-top:10px;font-size:20px;display:none;min-width:210px', '\u25b6  Play the story'); pp.id = 'video-play';
    pp.onclick = function () { try { if (st.stop) { st.stop = false; st.player.seekTo(0, true); st.player.playVideo(); return; } if (st.player.getPlayerState() === 1) st.player.pauseVideo(); else st.player.playVideo(); } catch (e) {} };
    var rowB = el('div', ''); rowB.appendChild(pp); rowB.appendChild(c);
    vid.appendChild(box); vid.appendChild(bar); vid.appendChild(rowB);
    ytApi().then(function (ok) {
      if (!st.open) return;
      if (!ok) { var f = document.createElement('iframe'); f.src = 'https://www.youtube-nocookie.com/embed/' + l.yt + '?rel=0&playsinline=1'; f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.allowFullscreen = true; f.style.cssText = 'width:100%;height:100%;border:0'; holder.appendChild(f); return; }
      st.player = new window.YT.Player(holder, { videoId: l.yt, host: 'https://www.youtube-nocookie.com', width: '100%', height: '100%', playerVars: { rel: 0, playsinline: 1, controls: 0, fs: 0, disablekb: 1, iv_load_policy: 3, start: from },
        events: { onReady: function () { st.api = true; pp.style.display = 'inline-block'; }, onStateChange: function (e) {
            pp.textContent = e.data === 1 ? '\u275a\u275a  Pause' : (e.data === 0 || st.stop) ? '\u21bb  Watch again' : '\u25b6  Play the story';
            // while the story is paused or finished we put YouTube's player away and show our own card, so no "more videos" appear
            var away = e.data === 2 || e.data === 0, fr = box.querySelector('iframe'); if (fr) fr.style.visibility = away ? 'hidden' : 'visible';
            card.style.display = away ? 'flex' : 'none'; cardT.textContent = e.data === 0 ? 'The story is finished.' : st.stop ? 'To be continued...' : 'Paused. Tap Play to go on.';
          } } });
      st.timer = setInterval(function () {
        try { if (!st.api) return; st.dur = st.player.getDuration() || st.dur; if (st.player.getPlayerState() === 1) st.secs += 0.5; } catch (e) { return; }
        if (part === 0) { var now = 0; try { now = st.player.getCurrentTime() || 0; } catch (e2) {}
          if (!st.stop && now >= cut) { st.stop = true; try { st.player.pauseVideo(); } catch (e3) {} if (st.secs >= 0.7 * cut) { markPart(l); bar.textContent = 'Part one is done! Play two more puzzles to hear the rest.'; } }
          else if (!st.stop && !partsSeen(l.ep)) bar.textContent = 'Story, part one: ' + Math.min(100, Math.round(100 * st.secs / Math.max(1, 0.7 * cut))) + '%'; return; }
        if (st.dur > 0) { var need = part === 1 ? 0.7 * (st.dur - from) : 0.8 * st.dur, pc = Math.min(100, Math.round(100 * st.secs / need));
          if (st.secs >= need) { markWatched(l); bar.textContent = 'Story watched! Its lantern is lit.'; } else if (!watched(l.ep)) bar.textContent = (part === 1 ? 'Story, part two: ' : 'Story lantern: ') + pc + '%'; }
      }, 500);
    });
  }
  // the questions after the story (approved wording). A wrong answer gets the line from the story and another try, never a lock.
  var quiz = document.createElement('div');
  quiz.style.cssText = who.style.cssText + ';width:min(94vw,620px);z-index:6'; quiz.style.display = 'none'; document.body.appendChild(quiz);
  function showQuiz(l) {
    var items = (window.QUIZ && window.QUIZ[l.ep]) || [], qi = 0, firstTry = 0;
    if (!items.length) return;
    function draw() {
      quiz.innerHTML = ''; quiz.style.display = 'block';
      if (qi >= items.length) {
        if (ME) { if (!ME.quiz) ME.quiz = {}; ME.quiz[l.ep] = true; ME.stars['q' + l.ep] = Math.max(ME.stars['q' + l.ep] || 0, firstTry === items.length ? 3 : 2); savePlayers(); }
        quiz.appendChild(el('div', 'font:bold 28px Georgia,serif;color:#ffe2a0;margin-bottom:8px', 'Well done!')); speak('Well done! You answered every question.');
        quiz.appendChild(el('div', 'font-size:19px;margin-bottom:14px', 'You answered every question. ' + (firstTry === items.length ? 'Three' : 'Two') + ' bonus stars for you!'));
        var ok = el('button', BTNCSS + ';font-size:20px', 'Back to the story'); ok.id = 'quiz-done'; ok.onclick = function () { quiz.style.display = 'none'; news('Questions answered! Bonus stars added.'); sfxWin(); }; quiz.appendChild(ok); return;
      }
      var it = items[qi], tried = false; speak(it.q);
      quiz.appendChild(el('div', 'font-size:15px;opacity:.75;margin-bottom:6px', 'Question ' + (qi + 1) + ' of ' + items.length));
      quiz.appendChild(el('div', 'font:bold 23px Georgia,serif;color:#ffe2a0;margin-bottom:12px;line-height:1.3', it.q));
      var hint = el('div', 'display:none;font-size:17px;font-style:italic;line-height:1.4;background:rgba(255,214,120,.12);border-radius:12px;padding:10px 12px;margin:8px 0');
      var order = it.a.map(function (a, k) { return k; }).sort(function () { return Math.random() - 0.5; });
      order.forEach(function (k) {
        var b = el('button', BTNCSS + ';display:block;width:100%;margin:7px 0;font-size:18px;text-align:left', (it.pic && it.pic[k] ? it.pic[k] + '  ' : '') + it.a[k]); b.className = 'quiz-opt'; b.setAttribute('data-right', k === 0 ? '1' : '0');
        b.onclick = function () {
          if (k === 0) { if (!tried) firstTry++; if (audio()) { bell(SCALE[3], 0, 0.2); bell(SCALE[5], 0.12, 0.16); } qi++; draw(); }
          else { tried = true; b.disabled = true; b.style.opacity = 0.4; hint.style.display = 'block'; hint.textContent = 'Listen again to the story: ' + it.src; if (audio()) tone(220, 0, 0.2, 0.12, 'triangle'); }
        };
        quiz.appendChild(b);
      });
      quiz.appendChild(hint);
      var later = el('button', 'font:15px Georgia,serif;color:#fff3d6;background:none;border:0;text-decoration:underline;margin-top:8px;cursor:pointer', 'Come back later'); later.onclick = function () { quiz.style.display = 'none'; }; quiz.appendChild(later);
    }
    draw();
  }
  // out of flames: never a fail. Little Light offers a number question for the child's age (or listening, when a recording is there) to earn three more.
  var earn = document.createElement('div');
  earn.style.cssText = who.style.cssText + ';width:min(94vw,560px);z-index:6'; earn.style.display = 'none'; document.body.appendChild(earn);
  var SAL = null; try { SAL = new window.Audio(); SAL.preload = 'auto'; SAL.ok = false; SAL.addEventListener('canplaythrough', function () { SAL.ok = true; }); SAL.addEventListener('error', function () { SAL.ok = false; }); SAL.src = 'salawat.mp3'; } catch (e) { SAL = null; }
  function mathQ() {
    var g = group(), r = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }, a, b, q, ans, sp;
    var kind = g === 0 ? r(0, 1) : g === 1 ? r(0, 2) : r(1, 3);
    if (kind === 0) { a = g === 0 ? r(1, 9) : r(11, 49); b = g === 0 ? r(1, 10 - a > 0 ? 10 - a : 1) : r(5, 40); ans = a + b; q = a + ' + ' + b; sp = a + ' plus ' + b; }
    else if (kind === 1) { a = g === 0 ? r(3, 10) : g === 1 ? r(20, 60) : r(40, 150); b = g === 0 ? r(1, a - 1) : r(5, 19); ans = a - b; q = a + ' \u2212 ' + b; sp = a + ' minus ' + b; }
    else if (kind === 2) { a = g === 1 ? r(2, 5) : r(3, 12); b = g === 1 ? r(2, 10) : r(3, 12); ans = a * b; q = a + ' \u00d7 ' + b; sp = a + ' times ' + b; }
    else { b = r(2, 9); ans = r(2, 12); a = b * ans; q = a + ' \u00f7 ' + b; sp = a + ' divided by ' + b; }
    var opts = [ans], tries = 0; while (opts.length < 3 && tries++ < 50) { var w = ans + [-10, -3, -2, -1, 1, 2, 3, 10][r(0, 7)]; if (w >= 0 && opts.indexOf(w) < 0) opts.push(w); }
    return { q: q, sp: sp, ans: ans, opts: opts.sort(function () { return Math.random() - 0.5; }) };
  }
  function giveFlames() { S.flames += 3; S.refills++; S.earnOpen = false; S.outT = 0; S.lastMoveT = S.t; earn.style.display = 'none'; sfxFlame(); say('Three more flames! Keep going.'); if (master) master.gain.value = S.sound ? 0.9 : 0; }
  function showEarn() {
    S.earnOpen = true; earn.innerHTML = ''; earn.style.display = 'block';
    earn.appendChild(el('div', 'font:bold 27px Georgia,serif;color:#ffe2a0;margin-bottom:6px', 'Little Light needs more flames'));
    var m = mathQ();
    earn.appendChild(el('div', 'font-size:18px;margin-bottom:10px', 'Answer this to earn 3 flames:'));
    earn.appendChild(el('div', 'font:bold 44px Georgia,serif;color:#fff3d6;margin:6px 0 12px', m.q + ' = ?'));
    speak('I need more flames! Answer the number question to earn three more.');
    var msg = el('div', 'font-size:16px;min-height:22px;color:#ffd0a0;margin-top:4px', '');
    m.opts.forEach(function (v) { var b = el('button', BTNCSS + ';font-size:26px;min-width:96px;padding:14px 10px', String(v)); b.className = 'earn-opt'; b.setAttribute('data-right', v === m.ans ? '1' : '0');
      b.onclick = function () { if (v === m.ans) giveFlames(); else { b.disabled = true; b.style.opacity = 0.35; msg.textContent = 'Not that one. Try again.'; speak('Not that one. Try again.', true); if (audio()) tone(220, 0, 0.2, 0.12, 'triangle'); } };
      earn.appendChild(b); });
    earn.appendChild(msg);
    if (SAL && SAL.ok) { // the listening choice appears only when the recording is in the game
      earn.appendChild(el('div', 'font-size:16px;opacity:.8;margin:10px 0 4px', 'or'));
      var lb = el('button', BTNCSS + ';font-size:19px', '\u266b  Listen and earn 3 flames'); lb.id = 'earn-listen'; lb.onclick = showListen; earn.appendChild(lb);
    }
    var again = el('button', 'display:block;margin:12px auto 0;font:15px Georgia,serif;color:#fff3d6;background:none;border:0;text-decoration:underline;cursor:pointer', 'Start this puzzle again instead'); again.id = 'earn-restart';
    again.onclick = function () { S.earnOpen = false; earn.style.display = 'none'; loadLevel(S.li); }; earn.appendChild(again);
  }
  function showListen() {
    earn.innerHTML = ''; hush(); if (master) master.gain.value = 0;
    earn.appendChild(el('div', 'font:bold 26px Georgia,serif;color:#ffe2a0;margin-bottom:10px', 'Listen to the salawat'));
    earn.appendChild(el('div', 'width:74px;height:74px;border-radius:50%;margin:8px auto 14px;background:radial-gradient(circle at 40% 35%,#fffdf0,#ffe08a 55%,#f5a83a);box-shadow:0 0 44px 14px rgba(255,200,90,.5)', ''));
    var note = el('div', 'font-size:18px;min-height:24px', 'Listen quietly to the end. Then the flames come.'); earn.appendChild(note);
    var fin = false, done = function () { if (fin) return; fin = true; SAL.removeEventListener('ended', done); giveFlames(); };
    SAL.addEventListener('ended', done);
    try { SAL.currentTime = 0; var pr = SAL.play(); if (pr && pr.catch) pr.catch(function () { note.textContent = 'The recording could not play. Try the number question.'; }); } catch (e) {}
    var back = el('button', 'display:block;margin:14px auto 0;font:15px Georgia,serif;color:#fff3d6;background:none;border:0;text-decoration:underline;cursor:pointer', 'Back'); back.onclick = function () { fin = true; SAL.removeEventListener('ended', done); try { SAL.pause(); } catch (e) {} if (master) master.gain.value = S.sound ? 0.9 : 0; showEarn(); }; earn.appendChild(back);
  }
  // when a land is finished: it glows on the map, its level is marked, and its lantern joins the collection
  function finishLand() {
    var ep = S.L.ep, first = !(ME && ME.lan && ME.lan[ep]); S.done[S.land] = true;
    if (ME) { ME.done[ep] = true; ME.clear[ep + '-' + (S.mode || 0)] = true; ME.lan[ep] = true; savePlayers(); }
    return first;
  }
  // the lantern game after a land: watch the lanterns light up in order, then tap them in the same order (practises memory)
  var MEMX = [W / 2 - 300, W / 2 - 100, W / 2 + 100, W / 2 + 300], MEMY = 360;
  function startMemory() {
    var n = 3 + group() + (S.mode || 0), seq = [], prev = -1; for (var i = 0; i < n; i++) { var k; do { k = Math.floor(Math.random() * 4); } while (k === prev); seq.push(k); prev = k; }
    S.mem = { seq: seq, phase: 'show', t0: S.t + 1.2, at: 0, flash: -1, flashT: 0, done: false, tries: 0 }; S.screen = 'memory';
    speak('The lantern game! Watch the lanterns, then tap them in the same order.');
  }
  function endMemory(won) {
    if (won && ME) { ME.stars['m' + S.L.ep] = Math.max(ME.stars['m' + S.L.ep] || 0, S.mem.tries === 0 ? 3 : 2); savePlayers(); }
    S.landWin = S.t; S.screen = 'map'; S.mapT = S.t; sfxLit(4); stopMusic();
  }
  function inBtn(b, x, y) { return Math.hypot(x - b[0], y - b[1]) <= b[2] + 6; }
  function pointer(e) {
    var r = cv.getBoundingClientRect(); var x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
    audio(); if (AC && AC.state === 'suspended') AC.resume();
    if (S.screen === 'title') { if (x >= BEGIN[0] && x <= BEGIN[0] + BEGIN[2] && y >= BEGIN[1] && y <= BEGIN[1] + BEGIN[3]) { showWho(); } return; }
    if (S.screen === 'who') return;
    if (S.screen === 'story') {
      var cl = LAND[S.card];
      if (inBox(UI.back, x, y)) { S.screen = 'map'; S.mapT = S.t - 99; hush(); return; }
      if (inBtn(BTN.sound, x, y)) { speak(S.lastSaid, true); return; }
      if (cl.puzzle) for (var mi = 0; mi < 3; mi++) if (inBox(UI.modes[mi], x, y)) {
        if (mi === 2 && !hardOpen(cl.ep)) { news('Finish Medium here to open Hard.'); tone(300, 0, 0.15, 0.1); return; }
        if (S.mode !== mi) { S.mode = mi; if (ME) { ME.mode[cl.ep] = mi; savePlayers(); } if (S.resume && S.resume.land === S.card) S.resume = null; sfxLit(mi); speak(MODES[mi]); }
        return; }
      if (inBox(UI.watch, x, y)) { showVideo(cl); return; }
      if (inBox(UI.quiz, x, y)) { if (watched(cl.ep)) showQuiz(cl); else { news('Watch the story first, then the questions open.'); tone(300, 0, 0.15, 0.1); } return; }
      if (inBox(UI.play, x, y)) {
        if (cl.puzzle) {
          var st0 = (S.resume && S.resume.land === S.card) ? S.resume.li : 0, lastI = LANDS[cl.p].tiers[0].length - 1;
          if (st0 >= 2 && st0 < lastI && twoParts(cl) && !partsSeen(cl.ep)) { news('Watch part one of the story to open the next puzzle.'); tone(300, 0, 0.15, 0.1); return; }
          if (st0 >= lastI && !ready(cl.ep)) { news(watched(cl.ep) ? 'Answer the questions to open the last puzzle.' : 'Watch the story to open the last puzzle.'); tone(300, 0, 0.15, 0.1); return; }
          S.resume = null; S.screen = 'play'; loadLevel(st0, S.card); sfxLit(3); }
        else if (!ready(cl.ep)) { news(watched(cl.ep) ? 'Answer the questions, then the light travels on.' : 'Watch the story first, then the light travels on.'); tone(300, 0, 0.15, 0.1); }
        else { S.done[S.card] = true; if (ME) { ME.done[cl.ep] = true; savePlayers(); } S.screen = 'map'; S.mapT = S.t; sfxWin(); speak('The light travels on.'); }
      }
      return;
    }
    if (S.screen === 'map') {
      if (S.whoBtn && x >= S.whoBtn[0] && x <= S.whoBtn[0] + S.whoBtn[2] && y >= S.whoBtn[1] - 6 && y <= S.whoBtn[1] + S.whoBtn[3] + 6) { showWho(); return; }
      var pick = -1, pd = 30;
      LAND.forEach(function (l, i) { var open = i === 0 || S.done[i - 1] || S.done[i], d = Math.hypot(x - l.map[0], y - l.map[1]); if (open && d < pd) { pd = d; pick = i; } });
      if (pick < 0) { var cur = S.done.indexOf(false); if (cur >= 0 && S.labelBox && x >= S.labelBox[0] && x <= S.labelBox[0] + S.labelBox[2] && y >= S.labelBox[1] && y <= S.labelBox[1] + S.labelBox[3]) pick = cur; } // the label is tappable too
      if (pick >= 0) { S.screen = 'story'; S.card = pick; S.cardT = S.t; S.cardNews = ''; sfxLit(2); var pl = LAND[pick]; S.mode = (ME && ME.mode[pl.ep]) || 0; if (S.mode === 2 && !hardOpen(pl.ep)) S.mode = 1;
        speak(['Story ' + pl.ep + '. ' + pl.hook, storyLine(pl)]); }
      return;
    }
    if (S.screen === 'memory') {
      var M = S.mem; if (inBox(UI.skip, x, y)) { endMemory(false); return; }
      if (M.done) { if (S.t - M.doneT > 1.6) endMemory(true); return; }
      if (M.phase !== 'input') return;
      for (var q = 0; q < 4; q++) if (Math.hypot(x - MEMX[q], y - MEMY) < 86) {
        M.flash = q; M.flashT = S.t; sfxLit(q + 1);
        if (q === M.seq[M.at]) { M.at++; if (M.at >= M.seq.length) { M.done = true; M.doneT = S.t; sfxWin(); speak('You remembered them all! The lantern of this place is yours.'); for (var z = 0; z < 4; z++) burst(MEMX[z], MEMY, 26, '255,220,140', 150); } }
        else { M.tries++; M.phase = 'show'; M.t0 = S.t + 1.4; M.at = 0; if (audio()) tone(200, 0.1, 0.25, 0.12, 'triangle'); speak('Almost. Watch again.'); }
        return; }
      return;
    }
    if (S.earnOpen) return;
    if (inBtn(BTN.sound, x, y)) { S.sound = !S.sound; if (master) master.gain.value = S.sound ? 0.9 : 0; if (!S.sound) hush(); return; }
    if (inBtn(BTN.say, x, y)) { S.msgT = S.t; speak(S.lastSaid, true); return; }
    if (inBtn(BTN.restart, x, y)) { var keepD = S.d; loadLevel(S.li); sfxTurn(); return; }
    if (inBox(UI.back, x, y) && !S.won) { if (S.warm) { endWarm(); return; } S.screen = 'map'; S.mapT = S.t - 99; stopMusic(); hush(); return; }
    if (S.won) {
      if (S.t - S.wonT > 3.2) { if (S.li + 1 < S.levels.length) {
          // one soft gate: the last puzzle of a story opens once its video has been watched
          if (S.warm) { endWarm(); return; }
          if (S.li + 1 === 2 && twoParts(S.L) && !partsSeen(S.L.ep)) { S.resume = { land: S.land, li: 2 }; S.screen = 'story'; S.card = S.land; S.cardT = S.t; stopMusic(); S.cardNews = 'Story time! Watch part one.'; S.cardNewsT = S.t; showVideo(S.L); }
          else if (S.li + 1 === S.levels.length - 1 && !ready(S.L.ep)) { S.resume = { land: S.land, li: S.li + 1 }; S.screen = 'story'; S.card = S.land; S.cardT = S.t; stopMusic(); var wl = S.L; if (watched(wl.ep)) { news('One puzzle left! Answer the questions to open it.'); showQuiz(wl); } else { S.cardNews = 'One puzzle left! Hear the rest of the story.'; S.cardNewsT = S.t; showVideo(wl); } }
          else loadLevel(S.li + 1);
        } else if (S.warm) endWarm(); else { S.newLantern = finishLand(); startMemory(); } }
      return;
    }
    if (inBtn(BTN.hint, x, y)) { if (S.hintsLeft <= 0) { say('No more hints here. You can do it!'); return; } S.hintsLeft--; S.hintsUsed++; var sol = solve(S.level, S.orient); for (var k = 0; k < sol.orient.length; k++) if (sol.orient[k] !== S.orient[k]) { S.hint = k; S.hintT = S.t; break; } say('Try the glowing mirror.'); tone(660, 0, 0.3, 0.1); return; }
    var sp0 = cellXY(-0.9, S.level.src); if (Math.hypot(x - sp0[0], y - sp0[1]) < 54) { S.llKick = S.t; S.llSpin = S.t; sfxGiggle(); burst(sp0[0], sp0[1], 16, '255,225,150', 110); say(['You can do it!', 'I love the light!', 'Look where the light turns.', 'Hee hee! That tickles.'][Math.floor(Math.random() * 4)]); return; }
    var best = -1, bd = NR === 4 ? 50 : 60;
    S.level.mirrors.forEach(function (m, i) { var p = cellXY(m[0], m[1]); var d = Math.hypot(p[0] - x, p[1] - y); if (d < bd) { bd = d; best = i; } });
    if (best >= 0 && S.level.mirrors[best][3] === 'f') { say('That mirror is bolted in place.'); tone(140, 0, 0.12, 0.2, 'square'); return; }
    if (best >= 0 && S.flames <= 0) { showEarn(); return; }
    if (best >= 0) {
      S.flames--; S.llKick = S.t; S.llLook = cellXY(S.level.mirrors[best][0], S.level.mirrors[best][1]); S.chimeN = 0;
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
    var fx = m[3] === 'f', rg = ctx.createLinearGradient(0, -14, 0, 14); rg.addColorStop(0, fx ? '#c9ccd6' : '#fff0b0'); rg.addColorStop(0.35, fx ? '#6f7482' : '#d9a33a'); rg.addColorStop(0.7, fx ? '#33363f' : '#8a5a17'); rg.addColorStop(1, fx ? '#8e93a1' : '#e8c060');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.ellipse(0, 0, 44, 13, 0, 0, 6.283); ctx.fill();
    ctx.strokeStyle = 'rgba(60,35,8,.8)'; ctx.lineWidth = 1.5; ctx.stroke();
    // polished glass
    var gg = ctx.createLinearGradient(-38, 0, 38, 0); gg.addColorStop(0, '#8fb4c8'); gg.addColorStop(0.45, lit ? '#fffbe6' : '#dff2fa'); gg.addColorStop(0.55, lit ? '#ffe9a8' : '#b9d6e4'); gg.addColorStop(1, '#6f95ab');
    ctx.fillStyle = gg; ctx.beginPath(); ctx.ellipse(0, 0, 38, 8.5, 0, 0, 6.283); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.ellipse(-12 + Math.sin(S.t * 0.8 + i) * 6, -2.5, 12, 2.2, 0, 0, 6.283); ctx.fill();
    // rim studs
    ctx.fillStyle = fx ? '#2a2c33' : '#fff3c4'; for (var k = -1; k <= 1; k += 2) { ctx.beginPath(); ctx.arc(k * 43, 0, fx ? 5 : 2.6, 0, 6.283); ctx.fill(); if (fx) { ctx.strokeStyle = '#c9ccd6'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(k * 43 - 3, 0); ctx.lineTo(k * 43 + 3, 0); ctx.stroke(); } }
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
  function drawGem(gm, i) {
    var p = cellXY(gm[0], gm[1]), x = p[0], y = p[1] + Math.sin(S.t * 2.2 + i * 1.7) * 3, g = S.gemGlow[i], r = 13 * PS + 2;
    ctx.globalCompositeOperation = 'lighter'; glow(ctx, x, y, 30 + 26 * g, g > 0.5 ? '255,225,140' : '120,200,255', 0.3 + 0.4 * g); ctx.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(S.t * 1.3 + i) * 0.15);
    var gg = ctx.createLinearGradient(-r, -r, r, r); gg.addColorStop(0, g > 0.5 ? '#fffbe0' : '#e6f7ff'); gg.addColorStop(0.5, g > 0.5 ? '#ffd45e' : '#6fc4f2'); gg.addColorStop(1, g > 0.5 ? '#e89a1c' : '#2f79b8');
    ctx.fillStyle = gg; ctx.beginPath(); ctx.moveTo(0, -r * 1.25); ctx.lineTo(r, 0); ctx.lineTo(0, r * 1.25); ctx.lineTo(-r, 0); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.moveTo(0, -r * 1.25); ctx.lineTo(-r * 0.4, 0); ctx.lineTo(0, r * 1.25); ctx.stroke(); ctx.restore();
    if (g > 0.5) { ctx.globalCompositeOperation = 'lighter'; star(x, y, 20, 0.4 * g); ctx.globalCompositeOperation = 'source-over'; }
  }
  function drawRock(r) { var p = cellXY(r[0], r[1]), x = p[0], y = p[1]; shadow(x + 5, y + 30, 44, 11, 0.5);
    var g = ctx.createLinearGradient(x - 40, y - 30, x + 40, y + 30); g.addColorStop(0, '#8d7a6a'); g.addColorStop(0.5, '#5b4c44'); g.addColorStop(1, '#2c2530'); ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(x - 42, y + 30); ctx.lineTo(x - 34, y - 8); ctx.lineTo(x - 10, y - 32); ctx.lineTo(x + 22, y - 26); ctx.lineTo(x + 42, y + 2); ctx.lineTo(x + 38, y + 30); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(25,18,22,.7)'; ctx.lineWidth = 2; ctx.stroke(); ctx.strokeStyle = 'rgba(255,240,220,.18)'; ctx.beginPath(); ctx.moveTo(x - 30, y - 6); ctx.lineTo(x - 8, y - 27); ctx.lineTo(x + 18, y - 22); ctx.stroke(); }
  function drawLittleLight(x, y, mood) {
    var kick = Math.max(0, 1 - (S.t - (S.llKick || -9)) / 0.45), spin = Math.max(0, 1 - (S.t - (S.llSpin || -9)) / 0.7);
    var bob = Math.sin(S.t * 2.2) * 5 - Math.sin(kick * Math.PI) * 16; y += bob; var r = 23 + Math.sin(S.t * 3.1) * 1.2;
    var sway = Math.sin(S.t * 5.3) * 3 + Math.sin(S.t * 8.1) * 1.5;
    ctx.globalCompositeOperation = 'lighter'; glow(ctx, x, y, 110, '255,180,70', 0.26); glow(ctx, x, y, 54, '255,225,140', 0.55); ctx.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.translate(x, y); ctx.rotate(spin * spin * 6.283); ctx.scale(1 + 0.12 * Math.sin(kick * Math.PI), 1 - 0.1 * Math.sin(kick * Math.PI));
    // flame body: round at the bottom, a dancing tip on top
    var g = ctx.createRadialGradient(-5, 2, 2, 0, 2, r * 1.5); g.addColorStop(0, '#fffdf0'); g.addColorStop(0.5, '#ffe08a'); g.addColorStop(1, '#f08a22'); ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(sway, -r * 1.9); ctx.bezierCurveTo(r * 0.5 + sway * 0.4, -r * 1.2, r * 1.15, -r * 0.5, r, 4); ctx.bezierCurveTo(r, r * 1.0, -r, r * 1.0, -r, 4); ctx.bezierCurveTo(-r * 1.15, -r * 0.5, -r * 0.3 + sway * 0.4, -r * 1.1, sway, -r * 1.9); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,240,.55)'; ctx.beginPath(); ctx.moveTo(sway * 0.6, -r * 1.2); ctx.bezierCurveTo(r * 0.35, -r * 0.7, r * 0.4, -r * 0.3, 0, -r * 0.25); ctx.bezierCurveTo(-r * 0.4, -r * 0.3, -r * 0.3, -r * 0.7, sway * 0.6, -r * 1.2); ctx.fill();
    var lx = 0, ly = 0; if (S.llLook && kick > 0) { var dx = S.llLook[0] - x, dy = S.llLook[1] - y, dd = Math.hypot(dx, dy) || 1; lx = dx / dd * 2.5; ly = dy / dd * 2; }
    var blink = (S.t % 4.2) < 0.12; ctx.fillStyle = '#7a4a12'; ctx.strokeStyle = '#7a4a12'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    if (mood === 'cheer' || blink || spin > 0) { [-8, 8].forEach(function (dx2) { ctx.beginPath(); ctx.arc(dx2, 3, 3.5, Math.PI, 0); ctx.stroke(); }); }
    else { ctx.beginPath(); ctx.arc(-8 + lx, 2 + ly, 3, 0, 6.283); ctx.arc(8 + lx, 2 + ly, 3, 0, 6.283); ctx.fill(); }
    ctx.beginPath(); ctx.arc(0, 8, mood === 'cheer' || spin > 0 ? 9 : 7, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.restore();
  }
  function text(s, x, y, size, col, align, bold) { ctx.font = (bold ? 'bold ' : '') + size + 'px Georgia, serif'; ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillText(s, x + 1.5, y + 2); ctx.fillStyle = col; ctx.fillText(s, x, y); }
  function button(b, icon, on) { ctx.fillStyle = 'rgba(20,18,46,.72)'; ctx.beginPath(); ctx.arc(b[0], b[1], b[2], 0, 6.283); ctx.fill(); ctx.strokeStyle = 'rgba(255,214,120,.8)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = ctx.fillStyle = '#ffe2a0'; ctx.lineWidth = 3; ctx.lineCap = 'round'; var x = b[0], y = b[1];
    if (icon === 'restart') { ctx.beginPath(); ctx.arc(x, y, 11, -1.2, 3.6); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + 1, y - 17); ctx.lineTo(x + 10, y - 11); ctx.lineTo(x + 1, y - 5); ctx.fill(); }
    if (icon === 'say') { ctx.lineWidth = 2.5; roundRect(x - 13, y - 11, 26, 18, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - 6, y + 7); ctx.lineTo(x - 9, y + 14); ctx.lineTo(x + 1, y + 7); ctx.fill(); ctx.beginPath(); ctx.arc(x - 6, y - 2, 1.8, 0, 6.283); ctx.arc(x, y - 2, 1.8, 0, 6.283); ctx.arc(x + 6, y - 2, 1.8, 0, 6.283); ctx.fill(); }
    if (icon === 'hint') { ctx.beginPath(); ctx.arc(x, y - 3, 8, 0, 6.283); ctx.fill(); ctx.fillRect(x - 4, y + 6, 8, 5); }
    if (icon === 'sound') { ctx.beginPath(); ctx.moveTo(x - 11, y - 4); ctx.lineTo(x - 5, y - 4); ctx.lineTo(x + 2, y - 11); ctx.lineTo(x + 2, y + 11); ctx.lineTo(x - 5, y + 4); ctx.lineTo(x - 11, y + 4); ctx.closePath(); ctx.fill();
      if (on) { ctx.beginPath(); ctx.arc(x + 3, y, 8, -0.8, 0.8); ctx.stroke(); } else { ctx.beginPath(); ctx.moveTo(x + 6, y - 6); ctx.lineTo(x + 14, y + 6); ctx.moveTo(x + 14, y - 6); ctx.lineTo(x + 6, y + 6); ctx.stroke(); } } }

  // ---------- frame ----------
  var last = performance.now();
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now; S.t += dt;
    if (S.screen === 'title' || S.screen === 'who') { drawTitle(); requestAnimationFrame(frame); return; }
    if (S.screen === 'map') { drawMap(); requestAnimationFrame(frame); return; }
    if (S.screen === 'story') { drawStory(); requestAnimationFrame(frame); return; }
    if (S.screen === 'memory') { drawMemory(dt); requestAnimationFrame(frame); return; }
    if (S.L.bgI.ok) ctx.drawImage(S.L.bgI, 0, 0, W, H); else { ctx.fillStyle = '#141a3c'; ctx.fillRect(0, 0, W, H); }
    // the painted scene itself brightens: fade toward the fully lit painting as lanterns are lit
    var winE = S.won ? Math.min(1, (S.t - S.wonT) / 1.6) : 0;
    var lf0 = S.litGlow.length ? S.litGlow.reduce(function (a, b) { return a + b; }, 0) / S.litGlow.length : 0;
    S.mix = (S.mix || 0) + ((S.won ? 1 : lf0 * 0.3) - (S.mix || 0)) * Math.min(1, dt * 2.5);
    if (S.L.litI.ok && S.mix > 0.01) { ctx.globalAlpha = Math.min(1, S.mix); ctx.drawImage(S.L.litI, 0, 0, W, H); ctx.globalAlpha = 1; }

    S.level.poles.forEach(function (c, i) { if (!S.won || winE < 1) drawPoleLit(i); });

    // younger players get a gentle hint by itself when they have been stuck for a while
    if (S.d <= 1 && !S.won && S.hint < 0 && S.t - S.lastMoveT > 20) { var hs = solve(S.level, S.orient); if (hs) for (var hk = 0; hk < hs.orient.length; hk++) if (hs.orient[hk] !== S.orient[hk]) { S.hint = hk; S.hintT = S.t; say('Try the glowing mirror.'); break; } S.lastMoveT = S.t; }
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
    (S.level.gems || []).forEach(function (gm, i) {
      var p = cellXY(gm[0], gm[1]), on = false;
      for (var v = 0; v < ALL.length && !on; v++) for (var k = 1; k < ALL[v].length; k++) { var a = ALL[v][k - 1], b = ALL[v][k]; if (p[0] >= Math.min(a[0], b[0]) - 5 && p[0] <= Math.max(a[0], b[0]) + 5 && p[1] >= Math.min(a[1], b[1]) - 5 && p[1] <= Math.max(a[1], b[1]) + 5) { on = true; break; } }
      if (on && !S.gemAt[i]) { burst(p[0], p[1], 14, '150,230,255', 110); if (audio()) { tone(1568, 0, 0.35, 0.12, 'sine'); tone(2093, 0.07, 0.4, 0.08, 'sine'); } }
      S.gemAt[i] = on; S.gemGlow[i] += ((on ? 1 : 0) - S.gemGlow[i]) * Math.min(1, dt * 8);
    });
    if (!S.won && litCount === S.level.poles.length && S.reveal >= S.total) { S.won = true; S.wonT = S.t; if (ME) { var sk = S.L.ep + '-' + S.li + '-' + (S.mode || 0); S.newStars = Math.max(0, starsNow() - (ME.stars[sk] || 0)); ME.stars[sk] = Math.max(ME.stars[sk] || 0, starsNow()); savePlayers(); } sfxWin(); speak(S.li + 1 < S.levels.length ? 'The lantern is lit! Well done.' : S.L.done); for (var q = 0; q < 5; q++) burst(200 + Math.random() * 880, 200 + Math.random() * 300, 30, q % 2 ? '255,230,150' : '160,230,255', 160); }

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
    for (var gx = 0; gx <= COLS; gx++) { ctx.beginPath(); ctx.moveTo(OX + gx * CELL, OY); ctx.lineTo(OX + gx * CELL, OY + NR * CH); ctx.stroke(); }
    for (var gy = 0; gy <= NR; gy++) { ctx.beginPath(); ctx.moveTo(OX, OY + gy * CH); ctx.lineTo(OX + COLS * CELL, OY + gy * CH); ctx.stroke(); }

    // warm light pooling on the sand under the beam
    ctx.globalCompositeOperation = 'lighter'; ctx.save(); ctx.translate(0, 26); ctx.filter = 'blur(18px)'; strokeAll(ctx, ALL.map(function (vis) { return vis.filter(function (p) { return p[1] >= OY - 1; }); }), 44, 'rgba(255,170,70,.16)'); ctx.filter = 'none'; ctx.restore(); ctx.globalCompositeOperation = 'source-over';

    // objects (back to front by row)
    var objs = [];
    S.level.rocks.forEach(function (r) { objs.push([r[1], function () { var p = cellXY(r[0], r[1]); scaled(p[0], p[1], function () { drawRock(r); }); }]); });
    var visHits = {}, nHit = 0; S.tr.hits.forEach(function (h) { if (hitDist(h) <= S.reveal + 1) { if (!visHits[h.i]) nHit++; visHits[h.i] = true; } });
    if (nHit > S.chimeN && !S.won) { sfxChime(nHit - 1); } S.chimeN = nHit; // a rising chime each time the light reaches one more mirror
    // out of flames and the light has settled without lighting every lantern: offer a way to earn more
    if (!S.won && S.flames <= 0 && !S.earnOpen && S.reveal >= S.total) { if (!S.outT) S.outT = S.t; else if (S.t - S.outT > 1.1 && litCount < S.level.poles.length) showEarn(); }
    S.level.poles.forEach(function (c, i) { drawPoleFx(i); });
    (S.level.gems || []).forEach(function (gm, i) { objs.push([gm[1] - 0.2, function () { drawGem(gm, i); }]); });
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
    drawLamp(src[0], src[1] + 30);
    drawLittleLight(src[0], src[1] - 6, S.won ? 'cheer' : '');

    if (winE > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,190,90,' + 0.10 * winE + ')'; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; }
    drawHud(litCount);
    if (S.won) drawWin();
    requestAnimationFrame(frame);
  }

  function drawHud(litCount) {
    var g = ctx.createLinearGradient(0, 0, 0, 96); g.addColorStop(0, 'rgba(8,8,28,.92)'); g.addColorStop(1, 'rgba(8,8,28,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 96);
    pill(UI.back, '\u2039 Map'); text(S.L.name, 172, 30, 26, '#ffe2a0', 'left', true); text('Story ' + S.L.ep + '  \u00b7  ' + MODES[S.mode || 0] + '  \u00b7  Puzzle ' + (S.li + 1) + ' of ' + S.levels.length, 172, 60, 18, 'rgba(255,240,215,.85)');
    // flames: one for each turn the child may still make
    var fn = Math.max(S.budget, S.flames), fx0 = W / 2 - (fn - 1) * 13;
    for (var fi = 0; fi < fn; fi++) drawFlame(fx0 + fi * 26, 82, fi < S.flames, fi);
    if (S.flames <= 2 && !S.won) text(S.flames === 0 ? 'No flames left' : S.flames === 1 ? '1 flame left' : '', W / 2 + fn * 13 + 14, 80, 16, '#ffb38a', 'left');
    var ng = S.gemAt.length; if (ng) { var gotN = S.gemAt.filter(Boolean).length; text('\u25c6 ' + gotN + ' / ' + ng, W / 2 + 70 + (S.level.poles.length - 1) * 22, 37, 20, gotN === ng ? '#ffd66e' : '#9fd8ff', 'left', true); }
    // lantern counter
    var n = S.level.poles.length, x0 = W / 2 - (n - 1) * 22;
    for (var i = 0; i < n; i++) { var on = i < litCount, x = x0 + i * 44; if (on) { ctx.globalCompositeOperation = 'lighter'; glow(ctx, x, 36, 26, '255,190,80', 0.6); ctx.globalCompositeOperation = 'source-over'; }
      ctx.fillStyle = on ? '#ffd66e' : 'rgba(120,130,170,.55)'; ctx.beginPath(); ctx.moveTo(x - 9, 24); ctx.lineTo(x + 9, 24); ctx.lineTo(x + 7, 50); ctx.lineTo(x - 7, 50); ctx.closePath(); ctx.fill(); ctx.strokeStyle = on ? '#fff3c4' : 'rgba(200,205,230,.5)'; ctx.lineWidth = 2; ctx.stroke(); }
    button(BTN.say, 'say'); button(BTN.hint, 'hint'); button(BTN.restart, 'restart'); button(BTN.sound, 'sound', S.sound);
    // Little Light's tip
    var age = S.t - S.msgT; if (S.msg && age < 6 && !S.won) { var a = Math.min(1, age * 3) * Math.min(1, (6 - age) * 2); ctx.globalAlpha = a; ctx.font = '20px Georgia, serif'; var w = ctx.measureText(S.msg).width + 44;
      ctx.fillStyle = 'rgba(20,18,46,.8)'; roundRect(W / 2 - w / 2, 104, w, 42, 21); ctx.fill(); ctx.strokeStyle = 'rgba(255,214,120,.7)'; ctx.lineWidth = 1.5; ctx.stroke(); text(S.msg, W / 2, 125, 20, '#fff3d6', 'center'); ctx.globalAlpha = 1; }
  }
  function pill(b, label, big) { ctx.fillStyle = 'rgba(20,18,46,.82)'; roundRect(b[0], b[1], b[2], b[3], Math.min(24, b[3] / 2)); ctx.fill(); ctx.strokeStyle = 'rgba(255,214,120,.85)'; ctx.lineWidth = 2; ctx.stroke(); text(label, b[0] + b[2] / 2, b[1] + b[3] / 2 + 1, big ? 26 : 20, '#ffe2a0', 'center', true); }
  function roundRect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function drawWin() {
    var a = Math.min(1, (S.t - S.wonT - 2.6) * 1.6); if (a <= 0) return; ctx.globalAlpha = a; ctx.save(); ctx.translate(0, 232);
    ctx.fillStyle = 'rgba(18,14,40,.82)'; roundRect(W / 2 - 250, 250, 500, 210, 26); ctx.fill(); ctx.strokeStyle = 'rgba(255,214,120,.9)'; ctx.lineWidth = 2.5; ctx.stroke();
    text(S.li + 1 < S.levels.length ? (S.level.poles.length > 1 ? 'Every lantern is lit!' : 'The lantern is lit!') : S.L.done, W / 2, 296, 32, '#ffe2a0', 'center', true);
    var stars = starsNow();
    for (var i = 0; i < 3; i++) { var x = W / 2 - 62 + i * 62, on = i < stars, sc = on ? 1 + 0.08 * Math.sin(S.t * 5 + i) : 1; if (on) { ctx.globalCompositeOperation = 'lighter'; glow(ctx, x, 356, 34, '255,200,90', 0.6); ctx.globalCompositeOperation = 'source-over'; }
      ctx.fillStyle = on ? '#ffd66e' : 'rgba(120,130,170,.45)'; ctx.beginPath(); for (var k = 0; k < 10; k++) { var r = (k % 2 ? 9 : 21) * sc, an = -Math.PI / 2 + k * Math.PI / 5; ctx.lineTo(x + Math.cos(an) * r, 356 + Math.sin(an) * r); } ctx.closePath(); ctx.fill(); }
    var ngw = S.gemAt.length, gw = S.gemAt.filter(Boolean).length; text(S.moves + (S.moves === 1 ? ' turn' : ' turns') + '   ' + S.flames + (S.flames === 1 ? ' flame left' : ' flames left') + (ngw ? '   \u25c6 ' + gw + ' of ' + ngw + ' gems' : ''), W / 2, 402, 19, 'rgba(255,240,215,.85)', 'center');
    if (S.t - S.wonT > 3.2) text(S.li + 1 < S.levels.length ? 'Tap to carry the light onward' : 'Tap for the lantern game', W / 2, 434, 20, 'rgba(255,255,255,' + (0.6 + 0.4 * Math.sin(S.t * 4)) + ')', 'center');
    ctx.restore(); ctx.globalAlpha = 1;
  }
  function rays(x, y, n, len, a, spin) { ctx.save(); ctx.translate(x, y); ctx.rotate(spin);
    for (var k = 0; k < n; k++) { ctx.rotate(6.283 / n); var L = len * (0.75 + 0.25 * Math.sin(S.t * 1.3 + k * 2.1)); var g = ctx.createLinearGradient(0, 0, L, 0); g.addColorStop(0, 'rgba(255,236,170,' + a + ')'); g.addColorStop(1, 'rgba(255,220,140,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(L, -L * 0.035); ctx.lineTo(L, L * 0.035); ctx.closePath(); ctx.fill(); } ctx.restore(); }
  function starsNow() { var d = S.d, gemsAll = S.gemAt.every(Boolean), slack = d <= 1 ? 2 : d >= 3 ? 0 : 1; return S.refills > 0 ? 1 : (S.moves <= S.par + slack && gemsAll) ? 3 : 2; }
  function drawFlame(x, y, on, i) {
    var fl = on ? 1 + 0.12 * Math.sin(S.t * 9 + i * 1.9) : 0.85;
    if (on) { ctx.globalCompositeOperation = 'lighter'; glow(ctx, x, y, 15, '255,170,60', 0.5); ctx.globalCompositeOperation = 'source-over'; }
    ctx.save(); ctx.translate(x, y + 8); ctx.scale(fl, fl);
    ctx.fillStyle = on ? '#ffb53a' : 'rgba(120,130,170,.4)'; ctx.beginPath(); ctx.moveTo(0, -19); ctx.bezierCurveTo(9, -9, 8, 0, 0, 0); ctx.bezierCurveTo(-8, 0, -9, -9, 0, -19); ctx.fill();
    if (on) { ctx.fillStyle = '#fff3c0'; ctx.beginPath(); ctx.moveTo(0, -11); ctx.bezierCurveTo(4, -6, 4, -1, 0, -1); ctx.bezierCurveTo(-4, -1, -4, -6, 0, -11); ctx.fill(); }
    ctx.restore();
  }
  // the light starts from a small brass lamp: the lamp that was lit at dawn, carried by Little Light
  function drawLamp(x, y) {
    shadow(x + 2, y + 22, 34, 8, 0.45);
    var g = ctx.createLinearGradient(x - 30, 0, x + 30, 0); g.addColorStop(0, '#6b4310'); g.addColorStop(0.45, '#f0c868'); g.addColorStop(1, '#7a4c12'); ctx.fillStyle = g; ctx.strokeStyle = 'rgba(50,28,6,.85)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x - 16, y + 22); ctx.lineTo(x + 16, y + 22); ctx.lineTo(x + 9, y + 14); ctx.lineTo(x - 9, y + 14); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 30, y + 2); ctx.quadraticCurveTo(x - 26, y + 16, x, y + 16); ctx.quadraticCurveTo(x + 24, y + 16, x + 30, y - 2); ctx.lineTo(x + 38, y - 6); ctx.lineTo(x + 36, y + 1); ctx.quadraticCurveTo(x + 14, y - 2, x - 6, y - 1); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(x - 31, y + 6, 8, 0.6, 5.2); ctx.lineWidth = 3.5; ctx.strokeStyle = '#c99a3c'; ctx.stroke();
  }
  function drawMemory(dt) {
    var M = S.mem, L = S.L;
    var CI = L.card ? L.cardI : L.litI; if (CI.ok) ctx.drawImage(CI, 0, 0, W, H); else { ctx.fillStyle = '#141a3c'; ctx.fillRect(0, 0, W, H); }
    ctx.fillStyle = 'rgba(8,8,30,.62)'; ctx.fillRect(0, 0, W, H);
    var lit = -1;
    if (M.phase === 'show' && !M.done) { var k = Math.floor((S.t - M.t0) / 0.8); if (S.t >= M.t0 && k < M.seq.length) { if ((S.t - M.t0) % 0.8 < 0.55) lit = M.seq[k]; if (M.shown !== k + '-' + M.tries) { M.shown = k + '-' + M.tries; sfxLit(M.seq[k] + 1); } } else if (k >= M.seq.length) { M.phase = 'input'; M.at = 0; M.shown = ''; speak('Your turn.'); } }
    if (S.t - M.flashT < 0.35) lit = M.flash;
    for (var i = 0; i < 4; i++) { var on = lit === i || M.done, x = MEMX[i], y = MEMY + Math.sin(S.t * 1.6 + i) * 4, im = on ? IMG.lanOn : IMG.lanOff;
      if (on) { ctx.globalCompositeOperation = 'lighter'; glow(ctx, x, y, 150, '255,180,70', 0.4); glow(ctx, x, y, 60, '255,230,150', 0.5); ctx.globalCompositeOperation = 'source-over'; }
      if (im.ok) { var hh = 190, ww = hh * im.naturalWidth / im.naturalHeight; ctx.drawImage(im, x - ww / 2, y - hh / 2, ww, hh); } else { ctx.fillStyle = on ? '#ffd66e' : 'rgba(120,130,170,.6)'; roundRect(x - 34, y - 60, 68, 120, 16); ctx.fill(); }
    }
    text('The lantern game', W / 2, 90, 40, '#ffe2a0', 'center', true);
    text(M.done ? 'You remembered them all! The lantern of this place is yours.' : M.phase === 'show' ? 'Watch the lanterns...' : 'Your turn: tap them in the same order.  ' + M.at + ' of ' + M.seq.length, W / 2, 140, 22, '#fff3d6', 'center');
    if (M.done && S.t - M.doneT > 1.6) text('Tap to go on', W / 2, 590, 22, 'rgba(255,255,255,' + (0.6 + 0.4 * Math.sin(S.t * 4)) + ')', 'center');
    if (!M.done) pill(UI.skip, 'Skip');
    ctx.globalCompositeOperation = 'lighter';
    for (var k2 = S.parts.length - 1; k2 >= 0; k2--) { var P = S.parts[k2]; P.life += dt; if (P.life > P.max) { S.parts.splice(k2, 1); continue; } P.vy += 60 * dt; P.x += P.vx * dt; P.y += P.vy * dt; glow(ctx, P.x, P.y, P.r * 3.2, P.col, 1 - P.life / P.max); }
    ctx.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.translate(W / 2, 560); if (!M.done || S.t - M.doneT < 1.6) drawLittleLight(0, 0, M.done ? 'cheer' : ''); ctx.restore();
  }
  function drawStory() {
    var l = LAND[S.card], done = S.done[S.card], im = done ? l.litI : l.bgI, a = Math.min(1, (S.t - S.cardT) * 2.5);
    if (im.ok) ctx.drawImage(im, 0, 0, W, H); else { ctx.fillStyle = '#141a3c'; ctx.fillRect(0, 0, W, H); }
    ctx.fillStyle = 'rgba(6,8,30,' + (l.puzzle ? 0.45 : 0.3) + ')'; ctx.fillRect(0, 0, W, H);
    pill(UI.back, '\u2039 Map');
    ctx.globalAlpha = a; ctx.fillStyle = 'rgba(18,14,40,.86)'; roundRect(W / 2 - 360, 200, 720, l.puzzle ? 436 : 380, 28); ctx.fill(); ctx.strokeStyle = 'rgba(255,214,120,.9)'; ctx.lineWidth = 2.5; ctx.stroke();
    text('Story ' + l.ep + '  \u00b7  ' + l.name, W / 2, 246, 22, 'rgba(255,240,215,.9)', 'center');
    text(l.hook, W / 2, 304, 40, '#ffe2a0', 'center', true);
    text(l.title, W / 2, 356, 22, 'rgba(255,243,214,.85)', 'center');
    var wd = watched(l.ep), qd = quizDone(l.ep), newsOn = S.cardNews && S.t - S.cardNewsT < 6;
    text(newsOn ? S.cardNews : !wd ? storyLine(l) : !qd ? 'Now answer the questions about the story.' : l.puzzle ? (done ? 'This place is glowing. You can play it again.' : 'Now carry the light here.') : 'The light travels on.', W / 2, 416, 21, newsOn ? '#ffd66e' : '#fff3d6', 'center', newsOn);
    text((wd ? '\u2713 Story watched' : (twoParts(l) && partsSeen(l.ep)) ? '\u25cb Story: part one watched' : '\u25cb Story') + '     ' + (qd ? '\u2713 Questions answered' : '\u25cb Questions'), W / 2, 450, 16, 'rgba(255,243,214,.75)', 'center');
    var pu = 0.5 + 0.5 * Math.sin(S.t * 4), rs = (S.resume && S.resume.land === S.card) ? S.resume.li : 0, next = wd ? (!qd ? UI.quiz : UI.play) : !twoParts(l) ? UI.watch : (rs >= 4 || (rs >= 2 && !partsSeen(l.ep))) ? UI.watch : UI.play;
    ctx.globalCompositeOperation = 'lighter'; glow(ctx, next[0] + next[2] / 2, next[1] + next[3] / 2, 150, '255,190,80', 0.18 + 0.14 * pu); ctx.globalCompositeOperation = 'source-over';
    pill(UI.watch, wd ? '\u25b6 Watch again' : !twoParts(l) ? '\u25b6 Watch the story' : partsSeen(l.ep) ? '\u25b6 Story, part two' : '\u25b6 Story, part one'); ctx.globalAlpha = a * (wd ? 1 : 0.5); pill(UI.quiz, qd ? 'Questions \u2713' : 'Questions'); ctx.globalAlpha = a; pill(UI.play, l.puzzle ? 'Play the puzzles' : 'Carry the light on');
    ctx.strokeStyle = 'rgba(255,236,170,' + (0.5 + 0.5 * pu) + ')'; ctx.lineWidth = 3.5; roundRect(next[0] - 4, next[1] - 4, next[2] + 8, next[3] + 8, 28); ctx.stroke();
    if (l.puzzle) { text('Level', W / 2 - 200, 588, 18, 'rgba(255,243,214,.8)', 'center');
      for (var mi = 0; mi < 3; mi++) { var mb = UI.modes[mi], locked = mi === 2 && !hardOpen(l.ep), sel = (S.mode || 0) === mi, cl = ME && ME.clear[l.ep + '-' + mi];
        ctx.globalAlpha = a * (locked ? 0.45 : 1); ctx.fillStyle = sel ? 'rgba(255,214,120,.95)' : 'rgba(20,18,46,.82)'; roundRect(mb[0], mb[1], mb[2], mb[3], 22); ctx.fill(); ctx.strokeStyle = 'rgba(255,214,120,.85)'; ctx.lineWidth = 2; ctx.stroke();
        ctx.font = 'bold 18px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = sel ? '#2a1a05' : '#ffe2a0'; ctx.fillText((locked ? '\uD83D\uDD12 ' : cl ? '\u2713 ' : '') + MODES[mi], mb[0] + mb[2] / 2, mb[1] + mb[3] / 2 + 1); }
      ctx.globalAlpha = a; }
    button(BTN.sound, 'say');
    ctx.save(); ctx.translate(W / 2 - 420, 300); drawLittleLight(0, 0, done ? 'cheer' : ''); ctx.restore();
    ctx.globalAlpha = 1;
  }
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
    text('Preview 21. Sound starts when you tap.', W / 2, H - 22, 15, 'rgba(255,255,255,.55)', 'center');
  }
  function drawMap() {
    if (IMG.map.ok) ctx.drawImage(IMG.map, 0, 0, W, H); else { ctx.fillStyle = '#1b2748'; ctx.fillRect(0, 0, W, H); }
    ctx.fillStyle = 'rgba(6,8,30,.38)'; ctx.fillRect(0, 0, W, H);
    var age = S.t - (S.mapT || 0), M = MAP, stops = LAND.map(function (l) { return l.map; }), cur = S.done.indexOf(false), nd = S.done.filter(Boolean).length;
    var road = [M.mecca].concat(stops.slice(0, cur < 0 ? stops.length : cur + 1));
    var total = pathLen(road), prev = pathLen(road.slice(0, Math.max(1, road.length - 1))), vis = partial(road, Math.min(total, prev + age * 90));
    // roads still waiting for light
    ctx.setLineDash([3, 10]); strokePath(ctx, [M.mecca].concat(stops), 3, 'rgba(210,220,255,.35)'); strokePath(ctx, [M.medina, M.more[0], M.more[1]], 3, 'rgba(210,220,255,.35)'); ctx.setLineDash([]);
    ctx.globalCompositeOperation = 'lighter';
    glow(ctx, M.mecca[0], M.mecca[1], 64 + 5 * Math.sin(S.t * 2), '255,205,110', 0.30); glow(ctx, M.mecca[0], M.mecca[1], 18, '255,250,225', 0.45); rays(M.mecca[0], M.mecca[1], 10, 70, 0.07, S.t * 0.06);
    ctx.filter = 'blur(4px)'; strokePath(ctx, vis, 9, 'rgba(255,180,70,.32)'); ctx.filter = 'none'; strokePath(ctx, vis, 3.5, 'rgba(255,236,180,.8)'); strokePath(ctx, vis, 1.4, 'rgba(255,255,255,.9)');
    var tip = vis[vis.length - 1]; glow(ctx, tip[0], tip[1], 12, '255,240,190', 0.5);
    LAND.forEach(function (l, i) { if (S.done[i]) glow(ctx, l.map[0], l.map[1], 30, '255,200,100', 0.28); });
    motes.forEach(function (m) { m.x += 0.1 * m.s; m.y -= 0.06; if (m.x > W) m.x = 0; if (m.y < 0) m.y = H; glow(ctx, m.x, m.y, 2.2 * m.s + 1, '255,235,190', 0.2 + 0.15 * Math.sin(S.t * 2 + m.p)); });
    ctx.globalCompositeOperation = 'source-over';
    M.more.forEach(function (p) { ctx.fillStyle = 'rgba(24,26,60,.85)'; ctx.beginPath(); ctx.arc(p[0], p[1], 11, 0, 6.283); ctx.fill(); ctx.strokeStyle = 'rgba(200,210,245,.7)'; ctx.lineWidth = 2; ctx.stroke(); });
    // the stops, one per story: glowing when finished, pulsing when it is the next one, dark while still waiting
    S.labelBox = null;
    LAND.forEach(function (l, i) {
      var c = l.map, open = i === 0 || S.done[i - 1] || S.done[i], isCur = i === cur, pu = 0.5 + 0.5 * Math.sin(S.t * 3.4);
      if (!open) { ctx.fillStyle = 'rgba(24,26,60,.9)'; ctx.beginPath(); ctx.arc(c[0], c[1], 12, 0, 6.283); ctx.fill(); ctx.strokeStyle = 'rgba(200,210,245,.7)'; ctx.lineWidth = 2; ctx.stroke(); text(String(l.ep), c[0], c[1] + 1, 13, 'rgba(220,228,255,.85)', 'center', true); return; }
      if (isCur) { ctx.strokeStyle = 'rgba(255,224,150,' + (0.9 - 0.6 * pu) + ')'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(c[0], c[1], 24 + 16 * pu, 0, 6.283); ctx.stroke(); }
      var r = isCur ? 20 : 15;
      ctx.fillStyle = S.done[i] ? '#ffd66e' : 'rgba(30,24,56,.95)'; ctx.beginPath(); ctx.arc(c[0], c[1], r, 0, 6.283); ctx.fill(); ctx.strokeStyle = '#ffe2a0'; ctx.lineWidth = 3; ctx.stroke();
      text(String(l.ep), c[0], c[1] + 1, isCur ? 20 : 15, S.done[i] ? '#5a3605' : '#ffe2a0', 'center', true);
      if (watched(l.ep) && quizDone(l.ep)) { ctx.globalCompositeOperation = 'lighter'; glow(ctx, c[0] + r * 0.8, c[1] - r * 0.9, 12, '255,240,170', 0.8); ctx.globalCompositeOperation = 'source-over'; text('\u2605', c[0] + r * 0.8, c[1] - r * 0.9, 15, '#fff6cf', 'center', true); }
      if (isCur) {
        ctx.font = 'bold 22px Georgia, serif'; var lw = Math.max(ctx.measureText(l.hook).width, 190) + 40, bx = c[0] + 44, by = c[1] + 6; if (bx + lw > W - 16) bx = c[0] - 44 - lw;
        ctx.fillStyle = 'rgba(20,18,46,.9)'; roundRect(bx, by, lw, 60, 16); ctx.fill(); ctx.strokeStyle = 'rgba(255,214,120,.8)'; ctx.lineWidth = 2; ctx.stroke(); S.labelBox = [bx, by, lw, 60];
        text(l.hook, bx + 20, by + 21, 22, '#ffe2a0', 'left', true); text('Story ' + l.ep + '  \u00b7  Tap to open', bx + 20, by + 45, 16, 'rgba(255,243,214,.9)', 'left');
        ctx.save(); ctx.translate(c[0] - 6, c[1] - 62); ctx.scale(0.62, 0.62); drawLittleLight(0, 0, ''); ctx.restore();
      }
    });
    if (cur < 0) { var lastS = stops[stops.length - 1]; ctx.save(); ctx.translate(lastS[0] + 60 > W - 50 ? lastS[0] - 8 : lastS[0] + 60, lastS[0] + 60 > W - 50 ? lastS[1] - 62 : lastS[1] - 30); ctx.scale(0.62, 0.62); drawLittleLight(0, 0, 'cheer'); ctx.restore(); }
    var g = ctx.createLinearGradient(0, 0, 0, 130); g.addColorStop(0, 'rgba(6,8,30,.85)'); g.addColorStop(1, 'rgba(6,8,30,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 130);
    text('The Journey of Light', W / 2, 46, 38, '#ffe2a0', 'center', true);
    text(cur < 0 ? 'Every story so far is glowing. The light travels on. More stories are coming.' : nd > 0 ? nd + ' of ' + LAND.length + ' stories are glowing. Carry the light onward.' : 'The light has begun its journey. Follow it, one story at a time.', W / 2, 90, 20, '#fff3d6', 'center');
    if (ME) { ctx.font = '17px Georgia, serif'; var pt = ME.name + '  \u00b7  \u2605 ' + totalStars() + '  \u00b7  lanterns ' + lanterns() + '  \u00b7  change player', pw = ctx.measureText(pt).width + 32; ctx.fillStyle = 'rgba(20,18,46,.8)'; roundRect(22, H - 58, pw, 38, 19); ctx.fill(); ctx.strokeStyle = 'rgba(255,214,120,.7)'; ctx.lineWidth = 1.5; ctx.stroke(); text(pt, 38, H - 39, 17, '#fff3d6', 'left'); S.whoBtn = [22, H - 58, pw, 38]; }
  }
  // test hooks
  window.__game = { partsSeen: partsSeen, group: group, mathQ: mathQ, showEarn: showEarn, MEMX: MEMX, MEMY: MEMY, ready: ready, watched: watched, quizDone: quizDone, diff: diff, UI: UI, S: S, loadLevel: loadLevel, cellXY: cellXY, LAND: LAND };
  requestAnimationFrame(frame);
})();
