(function () {
  'use strict';
  var W = 1280, H = 720, CELL = 117, CH = 104, OX = 96.5, OY = 394; // CH and OY are set by each land
  // the lanterns painted on the camp poles: [x, y, glow size]. Light sent up a column lights the lantern above it.
  var POLE = {};
  var patch = document.createElement('canvas'); patch.width = 420; patch.height = 420; var pctx = patch.getContext('2d');
  var cv = document.getElementById('game'), ctx = cv.getContext('2d');
  var dark = document.createElement('canvas'); dark.width = W; dark.height = 960; var dctx = dark.getContext('2d');
  var FONT = '"Baloo 2", Verdana, sans-serif'; // the rounded letters of the game; the files are in fonts/ (no outside request)
  try { ['500', '700', '800'].forEach(function (w) { document.fonts.load(w + ' 20px "Baloo 2"'); }); } catch (e) {}
  function img(src) { var i = new Image(); i.ok = false; i.onload = function () { i.ok = true; }; i.src = src; return i; }
  var IMG = { map: img('journey_s.jpg'), lanOff: img('lantern_off.png?v=26'), lanOn: img('lantern_on.png?v=26'), ll: img('ll.png') };
  // The journey, in the order of the stories of the book. Each stop is one story: its painting (dark and fully lit),
  // where the open ground starts, and the lanterns painted on its poles. Story 1 is set in a holy place, so it has no puzzle.
  var P2 = { 1: [272, 229, 1], 7: [975, 208, 1] };
  var P3 = { 2: [381, 163, 1], 7: [960, 216, 1] };
  var LAND = [
    { ep: 1, hook: 'Why Learning Is a Superpower!', title: 'The Prophet and the Two Gatherings', yt: 'EN8lcdcf2rQ', name: 'Medina', card: 'medina.jpg', bg: 's1.jpg', lit: 's1_lit.jpg', OY: 436, SH: 270, pole: { 2: [380, 160, 1], 7: [960, 212, 0.95] }, done: 'The lane is glowing!', tip: 'Tap a mirror to turn it. Send the light up to the lantern.', puzzle: true, map: [404, 424] },
    { ep: 2, hook: 'Three Times, the Same Words', title: 'A Man Seeking Assistance', yt: 'n0FdCRRmKhM', name: 'The Wilderness', bg: 's2.jpg', lit: 's2_lit.jpg', OY: 400, SH: 306, pole: P2, done: 'The wilderness is glowing!', tip: 'Tap a mirror to turn it. Send the light up to the lantern.', map: [446, 407], puzzle: true, p: 0 },
    { ep: 3, hook: 'Can a Prayer Make You Rich?', title: 'A Plea for a Prayer', yt: 'rywdoCaVJsA', name: 'The Work Yard', bg: 's3.jpg', lit: 's3_lit.jpg', OY: 404, SH: 302, pole: P2, done: 'The work yard is glowing!', tip: 'Rocks stop the light. Find a way around them.', map: [489, 390], puzzle: true, p: 1 },
    { ep: 4, hook: 'Who Tied the Camel?', title: 'Tethering the Camel', yt: 'k6lNASI1Ch8', name: 'The Oasis', bg: 's4.jpg', lit: 's4_lit.jpg', OY: 424, SH: 282, pole: { 1: [272, 230, 1], 7: [975, 210, 1] }, done: 'The whole oasis is glowing!', tip: 'New: the crystal lets light through and turns it too.', map: [531, 374], puzzle: true, p: 2 },
    { ep: 5, hook: 'Who Was Better?', title: 'A Worshipful Travelling Companion', yt: '5Mf0Z_efWok', name: 'The Rest Stop', bg: 's5.jpg', lit: 's5_lit.jpg', OY: 400, SH: 306, pole: P2, done: 'The rest stop is glowing!', tip: 'New: mirrors with iron bolts cannot be turned.', map: [574, 357], puzzle: true, p: 3 },
    { ep: 6, hook: 'Who Gathered the Firewood?', title: 'A Shared Meal', yt: 'Zf8-Ki8l0_A', name: "The Travellers' Camp", bg: 's6.jpg', lit: 's6_lit.jpg', OY: 394, SH: 312, pole: { 1: [272, 228, 1], 3: [505, 286, 0.62] }, done: 'The whole camp is glowing!', tip: 'Use everything you have learned.', map: [616, 340], puzzle: true, p: 4 },
    { ep: 7, hook: 'Who Was the Kind Helper?', title: 'A Caravan Journeying to Mecca', yt: 'rwmDyfTI2ec', name: 'The Caravan Road', bg: 's7.jpg', lit: 's7_lit.jpg', OY: 436, SH: 270, pole: P3, done: 'The caravan road is glowing!', tip: 'A long road. Take it one turn at a time.', map: [643, 311], puzzle: true, p: 5 },
    { ep: 8, hook: 'Why Did He Walk the Other Way?', title: 'A Muslim and Non-Muslim Traveller', yt: 'vrAQ3drBy_w', name: 'The Fork in the Road', bg: 's8.jpg', lit: 's8_lit.jpg', OY: 436, SH: 270, pole: P3, done: 'The fork in the road is glowing!', tip: 'Two ways to go. Which one lights the lantern?', map: [671, 281], puzzle: true, p: 6 },
    { ep: 9, hook: 'Why Were They Running?', title: 'In the Company of the Caliph', yt: 'NBcD4_6ilrk', name: 'Anbar', bg: 's9.jpg', lit: 's9_lit.jpg', OY: 436, SH: 270, pole: P3, done: 'The town gate is glowing!', tip: 'No need to rush. Think, then turn.', map: [698, 252], puzzle: true, p: 7 },
    { ep: 10, hook: 'A Mean Name, a Kind Answer', title: 'Imam al-Baqir and the Christian Man', yt: '0zQHBcfvFOc', name: 'The Quiet Lane', bg: 's10.jpg', lit: 's10_lit.jpg', OY: 436, SH: 270, pole: P3, done: 'The quiet lane is glowing!', tip: 'Stay calm and look at every piece.', map: [725, 223], puzzle: true, p: 8 },
    { ep: 11, hook: 'Rude Words, a Gentle Answer', title: 'The Prophet and the Nomad', yt: 'Q2axs2iIBiA', name: 'Medina', card: 'medina.jpg', bg: 's11.jpg', lit: 's11_lit.jpg', OY: 436, SH: 270, pole: { 3: [500, 280, 0.85], 6: [830, 283, 0.85] }, CW: 110, OX: 115, done: 'The street is glowing!', tip: 'Take your time. Every turn counts.', puzzle: true, map: [753, 193] },
    { ep: 12, hook: 'Insults Answered with Kindness', title: 'Imam al-Husayn and the Levantine', yt: '9wS7J397HgI', name: 'A Street in Medina', bg: 's12.jpg', lit: 's12_lit.jpg', OY: 436, SH: 270, pole: P3, done: 'The street is glowing!', tip: 'Kindness lights the way. So do mirrors.', map: [780, 164], puzzle: true, p: 9 },
    { ep: 13, hook: 'Hold Back Your Anger', title: 'The Man who Sought Advice', yt: 'GMTeHs55W2c', name: 'The Desert Tents', bg: 's13.jpg', lit: 's13_lit.jpg', OY: 436, SH: 270, pole: { 2: [381, 157, 1], 7: [960, 215, 0.95] }, done: 'The desert tents are glowing!', tip: 'Stay calm. One turn at a time.', map: [822, 142], puzzle: true, p: 10 },
    { ep: 14, hook: 'Whose Armour?', title: "The Christian Man and Ali's Armour", yt: 'X1oxtnzfgj0', name: 'Kufa', bg: 's14.jpg', lit: 's14_lit.jpg', OY: 436, SH: 270, pole: { 2: [365, 202, 1.1], 7: [912, 202, 1.1] }, CW: 109.4, OX: 91.5, done: 'The courtyard is glowing!', tip: 'Be fair to every mirror. Check each one.', map: [864, 138], puzzle: true, p: 11 },
    { ep: 15, hook: 'Give It All Away?', title: 'Imam al-Sadiq and a Group of Sufis', yt: 'W1r8Uo8-oJM', name: 'A Garden Lane in Medina', bg: 's15.jpg', lit: 's15_lit.jpg', OY: 436, SH: 270, pole: P3, done: 'The garden lane is glowing!', tip: 'Not too far, not too short. Find the middle way.', map: [905, 150], puzzle: true, p: 12 },
    { ep: 16, hook: 'Leave It All?', title: 'Imam Ali and Asim', yt: '2LmYRj-tFVs', name: 'Basra', bg: 's16.jpg', lit: 's16_lit.jpg', OY: 436, SH: 270, pole: { 2: [417, 222, 1.1], 6: [865, 222, 1.1] }, CW: 112, OX: 137, done: 'The grand house is glowing!', tip: 'A big yard needs a careful plan.', map: [944, 168], puzzle: true, p: 13 },
    { ep: 17, hook: 'Why Move Away?', title: 'The Needy and the Wealthy', yt: 'r9ribiigVPA', name: 'Medina', card: 'medina.jpg', bg: 's17.jpg', lit: 's17_lit.jpg', OY: 436, SH: 270, pole: { 3: [500, 285, 0.85], 6: [832, 285, 0.85] }, CW: 110.5, OX: 113.25, done: 'The street is glowing!', tip: 'Look at the whole board before you turn.', puzzle: true, map: [984, 180] },
    { ep: 18, hook: 'Who Was He?', title: 'The Merchant and the Passer-by', yt: 'SISZpcoXNgk', name: 'The Market in Kufa', bg: 's18.jpg', lit: 's18_lit.jpg', OY: 436, SH: 270, pole: { 2: [407, 187, 0.95], 6: [872, 187, 0.95] }, CW: 116.5, OX: 115.75, done: 'The market is glowing!', tip: 'Look twice before you turn.', map: [1024, 170], puzzle: true, p: 14 },
    { ep: 19, hook: 'Please, Not My Notes!', title: 'Ghazali and the Bandits', yt: 'i1qzCJzqCaw', name: 'The Road to Tus', bg: 's19.jpg', lit: 's19_lit.jpg', OY: 436, SH: 270, pole: { 2: [375, 172, 1], 7: [918, 170, 1] }, CW: 108.6, OX: 103.5, done: 'The mountain road is glowing!', tip: 'Keep the plan in your head, not only in your fingers.', map: [1062, 152], puzzle: true, p: 15 },
    { ep: 20, hook: 'Manners First!', title: 'Avicenna and Ibn Miskawayh', yt: '_3Z8cqfq6jM', name: 'The Lecture Hall', bg: 's20.jpg', lit: 's20_lit.jpg', OY: 436, SH: 270, pole: { 2: [380, 165, 1], 7: [958, 214, 0.95] }, done: 'The lecture hall is glowing!', tip: 'Clever is good. Careful is better.', map: [1102, 160], puzzle: true, p: 16 },
    { ep: 21, hook: 'Is Work Worship?', title: "An Ascetic's Advice", yt: '2OZobg5PfIg', name: 'The Fields outside Medina', bg: 's21.jpg', lit: 's21_lit.jpg', OY: 436, SH: 270, pole: { 2: [380, 160, 1], 7: [958, 213, 0.95] }, done: 'The fields are glowing!', tip: 'Good work takes effort. Keep going.', map: [1140, 178], puzzle: true, p: 17 },
    { ep: 22, hook: 'Words That Made Him Cry', title: 'At the Banquet of the Caliph', yt: 'RKi516zUHsc', name: 'The Sleeping City', bg: 's22.jpg', lit: 's22_lit.jpg', OY: 436, SH: 270, pole: { 2: [370, 181, 1], 7: [910, 180, 1] }, CW: 108, OX: 100, done: 'The sleeping city is glowing!', tip: 'It is very dark here. Let the light in.', map: [1178, 196], puzzle: true, p: 18 },
    { ep: 23, hook: 'A City in Tears', title: 'A Splendid Eid Prayer', yt: 'NLqFpmB8DWA', name: 'The Streets of Marw', bg: 's23.jpg', lit: 's23_lit.jpg', OY: 436, SH: 270, pole: P3, done: 'The streets of Marw are glowing!', tip: 'The last one. Use everything you have learned.', map: [1214, 216], puzzle: true, p: 19 },
    // Preview 33: the stories published after 23. Their paintings hang the two lanterns near the edges, so the board runs from column 0 (or 1) to column 7.
    // Story 26: its channel title begins with a sacred name, so the name of the place in the book is the label a child taps and the channel's words stand on the story card.
    { ep: 24, hook: 'First the Neighbours!', title: 'Listening to Mother\u2019s Prayer', yt: 'uZly8GkrApc', name: 'The Neighbours\u2019 Lane', bg: 's24.jpg', lit: 's24_lit.jpg', OY: 436, SH: 270, pole: { 1: [297, 165, 1.2], 7: [953, 200, 1.2] }, CW: 109.33, OX: 133, done: 'The lane is glowing!', tip: 'Take your time. Every turn counts.', puzzle: true },
    { ep: 25, hook: 'Fair to Both!', title: 'Before the Judge', yt: 'wrpHJIBoOuo', name: 'The Fair Court', bg: 's25.jpg', lit: 's25_lit.jpg', OY: 436, SH: 270, pole: { 0: [187, 205, 1.3], 7: [1094, 205, 1.3] }, CW: 129.57, OX: 122.2, done: 'The court is glowing!', tip: 'Give every mirror the same care.', puzzle: true },
    { ep: 26, hook: 'In the Land of Mina', title: 'Thank Allah First!', yt: 'Rj8U-4IAdqY', name: 'The Travellers\u2019 Rest', bg: 's26.jpg', lit: 's26_lit.jpg', OY: 436, SH: 270, pole: { 0: [185, 265, 1.4], 7: [1097, 265, 1.4] }, CW: 130.29, OX: 119.86, done: 'The resting place is glowing!', tip: 'Every little light counts. Be glad of each one.', puzzle: true },
    { ep: 27, hook: 'Who Is Truly Strongest?', title: 'The Weightlifters', yt: 'XBfUSJ4CZ3Q', name: 'The Stone Field', bg: 's27.jpg', lit: 's27_lit.jpg', OY: 436, SH: 270, pole: { 0: [211, 262, 1.4], 7: [1060, 262, 1.4] }, CW: 121.29, OX: 150.36, done: 'The field is glowing!', tip: 'Strong is good. Calm is stronger.', puzzle: true },
    { ep: 29, hook: 'Just One Lunch?', title: 'Temptation', yt: 'yhaR5AqaBls', name: 'The Palace Yard', bg: 's29.jpg', lit: 's29_lit.jpg', OY: 436, SH: 270, pole: { 0: [207, 185, 1.3], 7: [1063, 185, 1.3] }, CW: 122.29, OX: 145.86, done: 'The palace yard is glowing!', tip: 'Do not take the first easy turn. Think it through.', puzzle: true },
    // Preview 39: stories 30 to 32. Story 32 is set in the Prophet's home, so its games are set in an ordinary courtyard and the picture of Medina stands on the story card only.
    { ep: 30, hook: 'Not Again!', title: 'The Troublesome Neighbour', yt: 'sd0PUfj3cYg', name: 'The Busy Street', bg: 's30.jpg', lit: 's30_lit.jpg', OY: 436, SH: 270, pole: { 0: [170, 190, 1.3], 7: [1108, 190, 1.3] }, CW: 134, OX: 103, done: 'The street is glowing!', tip: 'Be patient. If it does not work, try another way.', puzzle: true },
    { ep: 31, hook: 'My Tree!', title: 'The Date Palm Tree', yt: 'kdMx1MQ40W8', name: 'The Palm Garden', bg: 's31.jpg', lit: 's31_lit.jpg', OY: 436, SH: 270, pole: { 0: [170, 186, 1.3], 7: [1108, 186, 1.3] }, CW: 134, OX: 103, done: 'The garden is glowing!', tip: 'Look first. Then make your move.', puzzle: true },
    { ep: 32, hook: 'Where Is He?', title: 'At Umm Salama\u2019s Home', yt: 'XHU6S-AEuXE', name: 'Medina', card: 'medina.jpg', bg: 's32.jpg', lit: 's32_lit.jpg', OY: 436, SH: 270, pole: { 0: [170, 190, 1.3], 7: [1108, 190, 1.3] }, CW: 134, OX: 103, done: 'The courtyard is glowing!', tip: 'Stay watchful. Check every piece.', puzzle: true }
  ];
  // The stories in the order a child meets them: the order of the channel. A new story is added at the END of this list, also one that was left out before
  // and is let in later, so that no story ever moves to an earlier road. Stories whose video is longer than six minutes are left out for now (15, 23 and 28).
  var ORDER = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 18, 19, 20, 21, 22, 24, 25, 26, 27, 29, 30, 31, 32];
  LAND = ORDER.map(function (e) { return LAND.filter(function (l) { return l.ep === e; })[0]; });
  // Each road leads to one place and holds eleven stories, in order: the first eleven on the road to Mashhad, the next eleven on the road to Qom, and so on
  // (the owner's choice of 29 December). The last road takes what is left of the book. A place lights up, and gives its badge, when its road is full and every story on it glows.
  // The badge of a place belongs to the one who is honoured there (Kindness: Imam Reza in Mashhad; Knowledge: Lady Fatima Masuma in Qom; Hope: Imam Mahdi, born in Samarra;
  // Forgiveness: Imam al-Kadhim in Kadhimiya; Courage: Imam Husayn in Karbala; Justice: Imam Ali in Najaf; Patience: Lady Zaynab in Damascus; Mercy: the Prophet in Medina;
  // Faith and Unity stay with Jerusalem and the Kaaba themselves), not to the stories of its road. The names are said on the arrival page only.
  var ROAD = [11, 11, 11, 11, 11, 11, 11, 11, 11, 8];
  var VALUE = ['Kindness', 'Knowledge', 'Hope', 'Forgiveness', 'Courage', 'Justice', 'Patience', 'Faith', 'Mercy', 'Unity'];
  LAND.forEach(function (l, i) { var k = 0, at = i; while (k < ROAD.length - 1 && at >= ROAD[k]) { at -= ROAD[k]; k++; } l.sg = k; });
  // What the child sees is the place of a story on the journey: 1, 2, 3 and so on along the roads. The channel's own story number (ep) stays inside, for the video and the book.
  LAND.forEach(function (l, i) { l.no = i + 1; });
  // What Little Light teaches goes by how far the child has come, not by the story: the first lands explain the pieces one at a time.
  var TEACH = ['Tap a mirror to turn it. Send the light up to the lantern.', 'Tap a mirror to turn it. Send the light up to the lantern.', 'Rocks stop the light. Find a way around them.', 'New: the crystal lets light through and turns it too.', 'New: mirrors with iron bolts cannot be turned.', 'Use everything you have learned.'];
  var LATER = { 1: 'Take your time. Every turn counts.', 2: 'Look twice before you turn.', 3: 'A big yard needs a careful plan.', 4: 'A long road. Take it one turn at a time.', 5: 'Look at the whole board before you turn.', 6: 'Keep the plan in your head, not only in your fingers.' };
  LAND.forEach(function (l, k) { if (k < TEACH.length) l.tip = TEACH[k]; else if (LATER[l.ep]) l.tip = LATER[l.ep]; });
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
  // ---------- the journey map ----------
  // The light begins far in the east and travels west, past ten places, to the Kaaba, where the journey ends.
  // The map is drawn with south at the top, the way many old maps were: the light travels to the right and upward, and the Kaaba stands at the top.
  // The places are scenery only: their pictures are never tappable and no game is played inside them.
  // Each name stands beside its picture (side: 1 right, -1 left, 2 below, -2 above; then a small step in screen units), with the lanterns of its road under it.
  var MW = 1200, MH = 900, START = [86, 738]; var ZALL0 = W / MW;
  var PLACE = [['mashhad', 'Mashhad', 236, 690, 74, -2], ['qom', 'Qom', 529, 634, 62, -1, 0, -16], ['samarra', 'Samarra', 775, 652, 60, 1, 0, 14], ['kadhimiya', 'Kadhimiya', 659, 608, 60, -2, -6, 6], ['karbala', 'Karbala', 809, 577, 70, 1, 0, -4],
    ['najaf', 'Najaf', 678, 510, 58, -1, 0, -14], ['damascus', 'Damascus', 974, 596, 62, 1, 0, 22], ['jerusalem', 'Jerusalem', 920, 516, 76, 1, 0, -6], ['medina', 'Medina', 832, 290, 74, -1], ['mecca', 'Mecca', 853, 196, 108, 1]]
    .map(function (p) { return { id: p[0], name: p[1], x: p[2], y: p[3], w: p[4], side: p[5], dx: p[6] || 0, dy: p[7] || 0, im: img('places/' + p[0] + '.png'), dk: null, glow: 0, litT: -99 }; });
  var RW = [START, [176, 696], [269, 700], [400, 638], [529, 644], [640, 688], [748, 662], [714, 638], [686, 618], [726, 594], [768, 566], [738, 540], [704, 520], [732, 496], [800, 508], [870, 552], [918, 594], [946, 606], [936, 572], [954, 526], [968, 456], [938, 395], [900, 345], [865, 300], [880, 246], [853, 200]];
  var RWP = [2, 4, 6, 8, 10, 12, 17, 19, 23, 25], RN = 14; // the waypoint each place stands at
  var RT = (function () { var p = [RW[0]].concat(RW, [RW[RW.length - 1]]), out = [];
    for (var i = 1; i < p.length - 2; i++) for (var s = 0; s < RN; s++) { var t = s / RN, a = p[i - 1], b = p[i], c = p[i + 1], d = p[i + 2];
      out.push([0, 1].map(function (k) { return 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); })); }
    out.push(RW[RW.length - 1]); return out; })();
  var RL = [0]; for (var ri = 1; ri < RT.length; ri++) RL.push(RL[ri - 1] + Math.hypot(RT[ri][0] - RT[ri - 1][0], RT[ri][1] - RT[ri - 1][1]));
  var RLEN = RL[RL.length - 1];
  function routeAt(d) { d = Math.max(0, Math.min(RLEN, d)); var lo = 1, hi = RL.length - 1; while (lo < hi) { var m = (lo + hi) >> 1; if (RL[m] < d) lo = m + 1; else hi = m; }
    var f = (d - RL[lo - 1]) / Math.max(1e-6, RL[lo] - RL[lo - 1]); return [RT[lo - 1][0] + (RT[lo][0] - RT[lo - 1][0]) * f, RT[lo - 1][1] + (RT[lo][1] - RT[lo - 1][1]) * f]; }
  function routePts(d0, d1) { var out = [routeAt(d0)]; for (var i = 1; i < RT.length - 1; i++) if (RL[i] > d0 && RL[i] < d1) out.push(RT[i]); out.push(routeAt(d1)); return out; }
  // The stories of a road belong to the stretch that leads to its place: l.rd says how far along the whole road the light has come when that story waits.
  // Their lanterns are not drawn on the whole journey (a hundred would not fit): each road opens on a close-up of its own. A road may have no story yet.
  // A place lights up when every story before it is glowing.
  (function () { var seg = [], n = LAND.length, j, at = 0;
    PLACE.forEach(function (p, k) { p.rd = RL[RWP[k] * RN]; var d0 = k ? PLACE[k - 1].rd + PLACE[k - 1].w * 0.5 : 34, d1 = p.rd - p.w * (k === PLACE.length - 1 ? 0.62 : 0.5);
      if (d1 < d0 + 8) { var m = (d0 + d1) / 2; d0 = m - 4; d1 = m + 4; } seg.push({ a: d0, b: d1, c: LAND.filter(function (l) { return l.sg === k; }).length }); });
    seg.forEach(function (g, i) { for (j = 0; j < g.c; j++) { var l = LAND[at++]; l.rd = g.a + (g.b - g.a) * (j + 0.5) / ROAD[i]; l.sg = i; } PLACE[i].need = at; PLACE[i].n = g.c; PLACE[i].full = g.c >= ROAD[i]; });
  })();
  // every story has five games, each of another kind. There are ten kinds: M mirrors, C light the courtyard, P the light path, W window of light, R race the dawn,
  // and T join the stars, O measure the oil, B clear the way, F tile pairs, D the dark way. Two stories in a row show all ten. The last game is the race or the dark way.
  var MIX = ['MTCOR', 'PFWBD', 'OWTPR', 'BCFMD', 'TPBCR', 'FMOWD', 'WBMFR', 'COTPD'], KIND = { M: 'Mirrors', P: 'Light path', R: 'Race the dawn', C: 'Light the courtyard', W: 'Window of light', T: 'Join the stars', O: 'Measure the oil', B: 'Clear the way', F: 'Tile pairs', D: 'The dark way' };
  function typeAt(land, li) { return MIX[land % MIX.length].charAt(li) || 'M'; }
  function rnd(seed) { var s = seed >>> 0; return function () { s = (s + 0x6D2B79F5) >>> 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  // ---------- sizing ----------
  // The picture is 1280 wide. On a wide screen it is 720 high, as before. On a tablet (4:3) the view grows to as much as 960 high, so the whole screen is used:
  // the map, the opening and the "who is playing" screen fill the taller view; a puzzle keeps its 16:9 painting in the middle, with the buttons in a band above it and Little Light's words in a band below.
  var VH = 720, YO = 0, F = 1, TS = 1, CLIPPED = false; // view height; height of each band; how much larger buttons and small words are on a tablet
  function fullView() { return typeof S === 'undefined' || !S || S.screen === 'title' || S.screen === 'who' || S.screen === 'map'; }
  function setMode() { if (fullView()) { H = VH; YO = 0; } else { H = 720; YO = (VH - 720) / 2; } }
  function fz(sz) { if (TS <= 1 || sz > 22) return sz; var t = (TS - 1) / 0.25; return sz + ((sz < 20 ? Math.min(21, sz * 1.25) : 22) - sz) * t; } // small words grow on a tablet, large ones stay
  function layout() {
    var f = F, top = -(VH - 720) / 2;
    BTN.sound = [W - 60 * f, top + 40 * f, 30 * f]; BTN.restart = [W - 130 * f, top + 40 * f, 30 * f]; BTN.hint = [W - 200 * f, top + 40 * f, 30 * f]; BTN.say = [W - 270 * f, top + 40 * f, 30 * f];
    UI.back = [20, top + 13 * f, 140 * f, 56 * f];
    ZOOM = [W - 26 - 28 * f, VH - 12 - 28 * f, 28 * f]; BEGIN = [W / 2 - 170 * f, VH - 78 * f - 100 * f, 340 * f, 100 * f];
  }
  function fit() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2), iw = Math.max(1, window.innerWidth), ih = Math.max(1, window.innerHeight);
    VH = Math.max(720, Math.min(960, Math.round(W * ih / iw)));
    var s = Math.min(iw / W, ih / VH);
    cv.style.width = Math.floor(W * s) + 'px'; cv.style.height = Math.floor(VH * s) + 'px';
    cv.width = Math.round(W * dpr); cv.height = Math.round(VH * dpr);
    F = 1 + Math.min(0.25, (VH - 720) / 960); TS = F;
    document.documentElement.style.setProperty('--cz', Math.max(1, Math.min(2.2, Math.round(s * 100) / 100))); // cards made of page elements keep their share of the screen on a large monitor
    setMode(); layout();
  }
  window.addEventListener('resize', fit);
  function paint(im) { var k = VH / 720; ctx.drawImage(im, W / 2 - W * k / 2, 360 - 360 * k, W * k, 720 * k); } // a painting that fills the whole view (the sides are cut a little on a tablet)
  function unclip() { if (CLIPPED) { ctx.restore(); CLIPPED = false; } }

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
  // The preview (under next/) keeps its own saved players, so trying a preview can never change a child's progress in the main game.
  var PREVIEW = /\/next\/(index\.html)?$/.test(location.pathname), MAINKEY = 'carry-the-light-players-v3';
  var KEY = PREVIEW ? 'jol-preview-players-v3' : MAINKEY, BAK = KEY + '-backup', PL = { players: [], last: -1 }, ME = null;
  // a save that was damaged (by a full disk, an old version, or by hand) must never stop the game: every player is checked and mended, and what cannot be mended is left out
  function cleanPlayer(p) {
    if (!p || typeof p !== 'object' || Array.isArray(p)) return null;
    var n = typeof p.name === 'string' ? p.name.replace(/\s+/g, ' ').trim().slice(0, 14) : '', a = Math.round(Number(p.age)), k;
    p.name = n || 'Player'; p.age = a >= 6 && a <= 12 ? a : a > 12 ? 12 : a >= 0 && a < 6 ? 6 : 8;
    if (Array.isArray(p.done)) { var d = {}; p.done.forEach(function (v, i) { if (v) d[i + 1] = true; }); p.done = d; }
    ['done', 'stars', 'clear', 'lan', 'mode', 'pos', 'sec', 'watched', 'quiz', 'part'].forEach(function (f) { if (p[f] !== undefined && (!p[f] || typeof p[f] !== 'object' || Array.isArray(p[f]))) delete p[f]; });
    if (!p.done) p.done = {}; if (!p.stars) p.stars = {};
    if (p.c !== undefined) { var c = Math.round(Number(p.c)); if (c >= 0 && c < 6) p.c = c; else delete p.c; }
    if (p.rew !== undefined) { if (!p.rew || typeof p.rew !== 'object' || Array.isArray(p.rew)) delete p.rew; else for (k in p.rew) { var r = p.rew[k]; if (!r || typeof r !== 'object') { delete p.rew[k]; continue; } p.rew[k] = { t: typeof r.t === 'string' ? r.t.replace(/\s+/g, ' ').trim().slice(0, 60) : '', g: r.g ? 1 : 0 }; } }
    for (k in p.stars) { var v = Number(p.stars[k]); if (v >= 0 && v <= 9) p.stars[k] = Math.round(v); else delete p.stars[k]; }
    return p;
  }
  function readSave(raw) { try { var o = JSON.parse(raw); if (o && Array.isArray(o.players)) { var ps = o.players.map(cleanPlayer).filter(Boolean).slice(0, 6), la = Math.round(Number(o.last)); return { players: ps, last: la >= 0 && la < ps.length ? la : -1 }; } } catch (e) {} return null; }
  function store(key, val) { try { if (val === undefined) return window.localStorage.getItem(key); window.localStorage.setItem(key, val); } catch (e) {} return null; }
  if (store('jol-sound') === '0') S.sound = false; // sound switched off stays off the next time the game opens
  (function () {
    var raw = store(KEY);
    if (PREVIEW && !raw && !store(BAK)) { raw = store(MAINKEY); if (raw) store(KEY, raw); } // the first time a preview opens it starts from a copy of the main game's players; the main game's own save is only read, never written
    var main = raw ? readSave(raw) : null, bak = readSave(store(BAK) || 'null');
    if (main) PL = main; // the save is good
    else if (bak && bak.players.length) { PL = bak; store(KEY, JSON.stringify(PL)); } // the save is missing or cannot be read: bring back the spare copy
    else if (!raw && !PREVIEW) { // players from the earlier preview keep their name, age, watched stories and answered questions
      try { var old = JSON.parse(store('carry-the-light-players-v2') || 'null');
        if (old && Array.isArray(old.players)) PL.players = old.players.map(function (p) {
          if (!p || typeof p !== 'object') return null;
          var d = {}, st = {}; (Array.isArray(p.done) ? p.done : []).forEach(function (v, i) { if (v) d[i + 1] = true; });
          for (var k in (p.stars || {})) if (k.indexOf('-') < 0) st[k] = p.stars[k];
          return cleanPlayer({ name: p.name, age: p.age, done: d, stars: st, watched: p.watched || {}, quiz: p.quiz || {} }); }).filter(Boolean).slice(0, 6);
      } catch (e) {}
    }
    if (PL.players.length) store(BAK, JSON.stringify(PL)); // a spare copy of the save as it was when the game opened
  })();
  function savePlayers(spare) { var j; try { j = JSON.stringify(PL); } catch (e) { return; } store(KEY, j); if (spare) store(BAK, j); }
  // ask the browser to keep the saved players even when the device runs low on space (no question is shown to the child)
  function keepSafe() { try { var st = window.navigator.storage; if (st && st.persist) { var pr = st.persist(); if (pr && pr.catch) pr.catch(function () {}); } } catch (e) {} }
  // a save code: the players and their progress as one line of text, made only when a grown-up asks. It never leaves the device by itself.
  function hash8(t) { var h = 2166136261; for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return ('0000000' + (h >>> 0).toString(16)).slice(-8); }
  function makeCode() { var b = window.btoa(unescape(encodeURIComponent(JSON.stringify({ v: 1, players: PL.players })))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); return 'JOL1.' + b + '.' + hash8(b); }
  function readCode(t) { // returns the players in the code, or null when the code is not whole
    try { var m = /JOL1\.([A-Za-z0-9_-]+)\.([0-9a-f]{8})/.exec(String(t).replace(/\s+/g, '')); if (!m || hash8(m[1]) !== m[2]) return null;
      var b = m[1].replace(/-/g, '+').replace(/_/g, '/'); while (b.length % 4) b += '=';
      var o = readSave(decodeURIComponent(escape(window.atob(b)))); return o && o.players.length ? o.players : null; } catch (e) { return null; } }
  function starsOf(p) { var n = 0; for (var k in (p.stars || {})) n += p.stars[k]; return n; }
  // difficulty 0..4 = age group (6-7, 8-9, 10-12) plus the level the child picks (Easy, Medium, Hard)
  var MODES = ['Easy', 'Medium', 'Hard'];
  function group() { var a = ME ? ME.age : 8; return a <= 7 ? 0 : a <= 9 ? 1 : 2; }
  function modeNow() { return S.tryM != null ? S.tryM : (S.mode || 0); } // the level being played: the one the child chose, or one step harder for a single game ("Try it harder")
  function diff() { return Math.max(0, Math.min(4, group() + modeNow())); }
  function wonAt(ep, g, m) { return !!(ME && ME.stars[ep + '-' + g + '-' + m]); } // each level of a game keeps its own stars
  function wonAny(ep, g) { return wonAt(ep, g, 0) || wonAt(ep, g, 1) || wonAt(ep, g, 2); }
  function levelDone(ep, m) { for (var g = 0; g < 5; g++) if (!wonAt(ep, g, m)) return false; return true; }
  function lanterns() { var n = 0; if (ME && ME.lan) for (var k in ME.lan) n++; return n; }
  function endWarm() { var won = S.won; S.warm = false; if (ME) { ME.warm = true; savePlayers(); } stopMusic(); if (!won) { goMap('quiet'); return; }
    var l = LAND[FIRST_PUZZLE]; S.resume = { land: FIRST_PUZZLE, li: 1 }; S.screen = 'story'; S.card = FIRST_PUZZLE; S.cardT = S.t; S.cardNews = ''; speak(['You did it!', l.hook, storyLine(l)]); }
  function totalStars() { var n = 0; if (ME) for (var k in ME.stars) n += ME.stars[k]; return n; }
  function choosePlayer(p) {
    ME = p; PL.last = PL.players.indexOf(p); keepSafe(); if (!p.done || Array.isArray(p.done)) p.done = {}; if (!p.stars) p.stars = {}; if (!p.clear) p.clear = {}; if (!p.lan) p.lan = {}; if (!p.mode) p.mode = {};
    S.done = LAND.map(function (l) { return !!p.done[l.ep]; }); savePlayers(); S.tip = tipGoal(); S.night = undefined; S.view = 'near'; S.road = undefined; S.follow = 0; S.mapMsg = '';
    who.style.display = 'none'; sfxLit(0);
    if (!S.done.some(Boolean) && !p.warm && LAND[FIRST_PUZZLE] && LAND[FIRST_PUZZLE].puzzle) { S.warm = true; S.mode = 0; S.resume = null; S.screen = 'play'; S.stepMsg = 'Hello! I am Little Light. Tap a mirror to turn it, and send my light up to the lantern.'; loadLevel(0, FIRST_PUZZLE); S.stepMsg = ''; return; } // play first: one quick puzzle before the first story
    S.warm = false; goMap();
    if (!S.cele && !S.mapMsg) speak(S.done.some(Boolean) ? 'Welcome back! Tap the glowing story.' : 'Hello! I am Little Light. Tap the glowing story to begin.');
  }
  var who = document.createElement('div');
  // the look of every card that opens over the game: a cream panel with a teal frame, teal words, and gold for the main button
  // On a large computer screen the cards grow with the picture (--cz is set in fit), so that they do not sit small in the middle of a wide window.
  who.style.cssText = 'display:none;position:fixed;left:50%;top:50%;transform:translate(-50%,-50%) scale(var(--cz,1));width:min(calc(94vw / var(--cz,1)),600px);max-height:calc(92vh / var(--cz,1));overflow:auto;box-sizing:border-box;padding:22px 24px;border-radius:26px;background:#fcefd7;border:4px solid #05625e;color:#12403d;font-family:"Baloo 2",Verdana,sans-serif;font-weight:500;text-align:center;box-shadow:0 8px 0 rgba(3,40,38,.6),0 24px 60px rgba(0,0,0,.5),0 0 0 200vmax rgba(4,8,30,.5)';
  document.body.appendChild(who);
  function el(tag, css, txt) { var e = document.createElement(tag); e.style.cssText = css; if (txt) e.textContent = txt; return e; }
  var BTNCSS = 'font:800 20px "Baloo 2",Verdana,sans-serif;color:#05403d;background:linear-gradient(#ffe08a,#fab82c);border:0;border-bottom:4px solid #a86400;border-radius:16px;padding:12px 18px;margin:5px;cursor:pointer;min-width:56px;min-height:56px';
  var BTN2 = 'font:700 19px "Baloo 2",Verdana,sans-serif;color:#12403d;background:#fffdf6;border:3px solid #05625e;border-bottom-width:6px;border-radius:16px;padding:10px 16px;margin:5px;cursor:pointer;min-width:56px;min-height:56px'; // a choice among several
  var LINK = 'font:600 16px "Baloo 2",Verdana,sans-serif;color:#05625e;background:none;border:0;text-decoration:underline;padding:12px 10px;cursor:pointer';
  var LCOL = [['Gold', 0], ['Sea', 135], ['Rose', 315], ['Sky', 180], ['Leaf', 75], ['Plum', 245]]; // each player has a lantern of their own colour (the painted gold lantern, turned to another colour)
  function colourOf(p) { var c = p && p.c; return c >= 0 && c < LCOL.length ? c : Math.max(0, PL.players.indexOf(p)) % LCOL.length; }
  function lanternPic(c, h) { var i = el('img', 'display:block;margin:0 auto;height:' + h + 'px;width:auto;pointer-events:none;filter:hue-rotate(' + LCOL[c][1] + 'deg)' + (c ? ' saturate(1.15)' : '')); i.src = 'lantern_on.png?v=26'; i.alt = ''; i.draggable = false; return i; }
  // removing a player is for grown-ups: a small sum first, then a clear yes or no
  function showManage() {
    who.innerHTML = '';
    who.appendChild(el('div', 'font:800 27px "Baloo 2",Verdana,sans-serif;color:#05625e;margin-bottom:8px', 'For grown-ups'));
    var a = 6 + Math.floor(Math.random() * 4), b = 7 + Math.floor(Math.random() * 3);
    who.appendChild(el('div', 'font-size:18px;margin-bottom:8px', 'Please answer this first: ' + a + ' + ' + b + ' = ?'));
    var inp = el('input', 'font:20px "Baloo 2",Verdana,sans-serif;width:120px;padding:9px;border-radius:12px;border:2px solid #05625e;background:#fffdf6;color:#12403d;text-align:center'); inp.id = 'gate-answer'; inp.inputMode = 'numeric'; inp.autocomplete = 'off'; who.appendChild(inp);
    var go = el('button', BTNCSS, 'OK'); go.id = 'gate-ok'; who.appendChild(go);
    var msg = el('div', 'font-size:15px;min-height:20px;margin-top:6px;color:#b3261e', ''); who.appendChild(msg);
    var back = el('button', 'font:17px "Baloo 2",Verdana,sans-serif;color:#05625e;background:none;border:0;text-decoration:underline;margin-top:6px;padding:12px;cursor:pointer', 'Back'); back.onclick = showWho; who.appendChild(back);
    go.onclick = function () { if (parseInt(inp.value, 10) === a + b) listRemove(); else { msg.textContent = 'That is not right. Please ask a grown-up.'; inp.value = ''; } };
  }
  function listRemove() {
    who.innerHTML = '';
    who.appendChild(el('div', 'font:800 27px "Baloo 2",Verdana,sans-serif;color:#05625e;margin-bottom:10px', 'For grown-ups'));
    if (!PL.players.length) who.appendChild(el('div', 'font-size:17px;margin-bottom:8px', 'There are no players on this device.'));
    PL.players.forEach(function (p) {
      var row = el('div', 'display:flex;align-items:center;justify-content:space-between;gap:10px;margin:8px 0;padding:8px 12px;border-radius:12px;background:rgba(5,98,94,.09)');
      var stars = 0; for (var k in (p.stars || {})) stars += p.stars[k];
      row.appendChild(el('div', 'font-size:18px;text-align:left', p.name + '  \u00b7  age ' + p.age + '  \u00b7  \u2605 ' + stars));
      var rm = el('button', BTNCSS + ';font-size:16px;padding:8px 12px;background:linear-gradient(#ffd0c0,#e07a5a)', 'Remove'); rm.className = 'player-remove';
      rm.onclick = function () {
        row.innerHTML = ''; row.appendChild(el('div', 'font-size:16px;text-align:left', 'Remove ' + p.name + ' and all their stars? This cannot be undone.'));
        var yes = el('button', BTNCSS + ';font-size:16px;padding:8px 12px;background:linear-gradient(#ffd0c0,#e07a5a)', 'Yes, remove'); yes.className = 'player-remove-yes'; var no = el('button', BTNCSS + ';font-size:16px;padding:8px 12px', 'Keep');
        yes.onclick = function () { var i = PL.players.indexOf(p); if (i >= 0) PL.players.splice(i, 1); if (ME === p) ME = null; PL.last = -1; savePlayers(true); listRemove(); };
        no.onclick = listRemove; row.appendChild(yes); row.appendChild(no);
      };
      row.appendChild(rm); who.appendChild(row);
    });
    var rw = el('button', BTNCSS + ';display:block;width:100%;margin:14px 0 0;box-sizing:border-box', '\ud83c\udf81  Badge rewards: promise a reward for each badge'); rw.id = 'manage-rewards'; rw.onclick = function () { showRewards(); }; who.appendChild(rw);
    var sc = el('button', BTNCSS + ';display:block;width:100%;margin:10px 0 0;box-sizing:border-box', 'Save code: keep or move progress'); sc.id = 'manage-code'; sc.onclick = showCode; who.appendChild(sc);
    var pv = el('button', BTNCSS + ';display:block;width:100%;margin:10px 0 0;box-sizing:border-box', 'Privacy notice'); pv.id = 'manage-privacy'; pv.onclick = showPrivacy; who.appendChild(pv);
    var done = el('button', BTNCSS + ';display:block;width:100%;margin:10px 0 0;box-sizing:border-box', 'Done'); done.id = 'manage-done'; done.onclick = showWho; who.appendChild(done);
  }
  var NOTE = 'font-size:16px;line-height:1.45;text-align:left;margin:0 0 10px', AREA = 'font:14px/1.35 Menlo,Consolas,monospace;width:100%;box-sizing:border-box;height:92px;padding:10px;border-radius:12px;border:2px solid #05625e;background:#fffdf6;color:#12403d;resize:none;word-break:break-all';
  function showCode() {
    who.innerHTML = '';
    who.appendChild(el('div', 'font:800 27px "Baloo 2",Verdana,sans-serif;color:#05625e;margin-bottom:10px', 'Save code'));
    if (PL.players.length) {
      who.appendChild(el('div', NOTE, 'This code holds the players on this device and all their stars. Keep it somewhere safe, for example in your notes. It can bring the progress back later, or move it to another tablet.'));
      var out = el('textarea', AREA); out.id = 'code-out'; out.readOnly = true; out.value = makeCode(); out.onfocus = function () { out.select(); }; who.appendChild(out);
      var cp = el('button', BTNCSS, 'Copy the code'); cp.id = 'code-copy'; who.appendChild(cp);
      var cm = el('div', 'font-size:15px;min-height:20px;color:#05625e', ''); who.appendChild(cm);
      cp.onclick = function () { var ok = function () { cm.textContent = 'Copied. Paste it into your notes or a message to yourself.'; }, hand = function () { try { out.focus(); out.select(); out.setSelectionRange(0, out.value.length); if (document.execCommand('copy')) ok(); else cm.textContent = 'Press and hold the code, then choose Copy.'; } catch (e) { cm.textContent = 'Press and hold the code, then choose Copy.'; } };
        try { if (window.navigator.clipboard && window.navigator.clipboard.writeText) window.navigator.clipboard.writeText(out.value).then(ok, hand); else hand(); } catch (e) { hand(); } };
      who.appendChild(el('div', NOTE + ';font-size:14px;opacity:.8', 'The code contains each first name or nickname and age. It is made on this device and is not sent anywhere.'));
    }
    who.appendChild(el('div', 'font:bold 20px "Baloo 2",Verdana,sans-serif;color:#05625e;margin:14px 0 8px', 'Bring progress back'));
    var inp = el('textarea', AREA); inp.id = 'code-in'; inp.placeholder = 'Paste a save code here'; inp.autocomplete = 'off'; inp.spellcheck = false; who.appendChild(inp);
    var go = el('button', BTNCSS, 'Read the code'); go.id = 'code-read'; who.appendChild(go);
    var msg = el('div', 'font-size:16px;line-height:1.4;min-height:20px;margin-top:4px;color:#b3261e', ''); msg.id = 'code-msg'; who.appendChild(msg);
    var back = el('button', BTNCSS + ';display:block;width:100%;margin:12px 0 0;box-sizing:border-box', 'Back'); back.id = 'code-back'; back.onclick = listRemove; who.appendChild(back);
    go.onclick = function () {
      var ps = readCode(inp.value); if (!ps) { msg.style.color = '#b3261e'; msg.textContent = 'This code could not be read. Please copy the whole code and try again.'; return; }
      var names = ps.map(function (p) { return p.name.toLowerCase(); }), stay = PL.players.filter(function (p) { return names.indexOf(p.name.toLowerCase()) < 0; });
      if (stay.length + ps.length > 6) { msg.style.color = '#b3261e'; msg.textContent = 'There is room for 6 players on a device. Please remove a player first.'; return; }
      var swap = PL.players.length - stay.length;
      msg.style.color = '#12403d'; msg.textContent = 'The code holds: ' + ps.map(function (p) { return p.name + ' (age ' + p.age + ', ★ ' + starsOf(p) + ')'; }).join(', ') + '. ' + (swap ? 'A player with the same name on this device will be replaced. ' : '') + 'Bring them back?';
      go.style.display = 'none'; var yes = el('button', BTNCSS, 'Yes, bring back'); yes.id = 'code-yes'; var no = el('button', BTNCSS, 'Cancel'); no.onclick = showCode; who.insertBefore(yes, msg); who.insertBefore(no, msg);
      yes.onclick = function () { PL.players = stay.concat(ps); PL.last = -1; ME = null; savePlayers(true); keepSafe(); listRemove(); };
    };
  }
  // ---------- badge rewards: a grown-up may promise a reward for each badge. The words are typed by the grown-up and stay on this device. ----------
  var REWARD = 'A reward is waiting for you. Show your grown-up!';
  function leadOf(p) { for (var i = 0; i < LAND.length; i++) if (!(p && p.done && p.done[LAND[i].ep])) return i; return LAND.length; }
  function badgeOf(p, k) { return PLACE[k].full && leadOf(p) >= PLACE[k].need; }
  function rewOf(p, k) { var r = p && p.rew && p.rew[PLACE[k].id]; return r && typeof r === 'object' ? r : null; }
  function showRewards(sel) {
    var top = who.scrollTop; who.innerHTML = '';
    who.appendChild(el('div', 'font:800 27px "Baloo 2",Verdana,sans-serif;color:#05625e;margin-bottom:8px', 'Badge rewards'));
    var back = el('button', BTNCSS + ';display:block;width:100%;margin:12px 0 0;box-sizing:border-box', 'Back'); back.id = 'rewards-back'; back.onclick = listRemove;
    if (!PL.players.length) { who.appendChild(el('div', NOTE, 'There are no players on this device yet. Add a player first.')); who.appendChild(back); return; }
    var p = PL.players.indexOf(sel) >= 0 ? sel : ME && PL.players.indexOf(ME) >= 0 ? ME : PL.players[0];
    who.appendChild(el('div', NOTE, 'You can promise a reward for each badge, for example a trip to the park, or choosing tonight\'s dessert. When the badge is earned, the game shows your promise and asks your child to come to you. When you have given the reward, mark it here, and the badge gets a gold ribbon. Leave a line empty for no reward.'));
    if (PL.players.length > 1) { var chips = el('div', 'margin:0 0 8px;text-align:left'); chips.appendChild(el('span', 'font-size:16px;margin-right:4px', 'For:'));
      PL.players.forEach(function (q) { var c = el('button', BTN2 + ';font-size:16px;min-height:44px;padding:6px 12px' + (q === p ? ';background:#05625e;color:#fffdf6' : ''), q.name); c.className = 'rew-player'; c.onclick = function () { who.scrollTop = 0; showRewards(q); }; chips.appendChild(c); }); who.appendChild(chips); }
    else who.appendChild(el('div', 'font:700 17px "Baloo 2",Verdana,sans-serif;color:#05625e;text-align:left;margin:0 0 6px', 'For ' + p.name));
    PLACE.forEach(function (pl, k) { if (!pl.n) return; // a road whose stories are still to come has no badge yet
      var got = badgeOf(p, k), r = rewOf(p, k) || { t: '', g: 0 };
      var row = el('div', 'display:flex;align-items:center;gap:10px;margin:8px 0;padding:8px 10px;border-radius:12px;background:rgba(5,98,94,.09);text-align:left'); row.className = 'rew-row';
      var bi = badgeImg(k, 56, got); bi.style.margin = '0'; bi.style.flex = 'none'; row.appendChild(bi);
      var mid = el('div', 'flex:1;min-width:0');
      mid.appendChild(el('div', 'font:800 17px "Baloo 2",Verdana,sans-serif;color:#05625e', pl.value + '  \u00b7  ' + pl.name + (got ? '  \u00b7  earned' : '')));
      var inp = el('input', 'font:17px "Baloo 2",Verdana,sans-serif;width:100%;box-sizing:border-box;padding:8px 10px;border-radius:10px;border:2px solid #05625e;background:#fffdf6;color:#12403d'); inp.className = 'rew-text'; inp.type = 'text'; inp.maxLength = 60; inp.autocomplete = 'off'; inp.placeholder = 'Your promise'; inp.value = r.t; inp.setAttribute('aria-label', 'Reward for the ' + pl.value + ' badge');
      inp.oninput = function () { if (!p.rew) p.rew = {}; var cur = rewOf(p, k); p.rew[pl.id] = { t: inp.value.slice(0, 60), g: cur && cur.g ? 1 : 0 }; savePlayers(); };
      mid.appendChild(inp);
      if (got) { var acts = el('div', 'margin-top:4px');
        var gv = el('button', BTN2 + ';font-size:15px;min-height:44px;padding:5px 10px;margin:3px 6px 0 0' + (r.g ? ';background:#fff3c9;border-color:#c77f00' : ''), r.g ? '\u2713 Reward given' : 'Mark as given'); gv.className = 'rew-given';
        gv.onclick = function () { if (!p.rew) p.rew = {}; var cur = rewOf(p, k) || { t: '', g: 0 }; p.rew[pl.id] = { t: cur.t || '', g: cur.g ? 0 : 1 }; savePlayers(); showRewards(p); }; acts.appendChild(gv);
        var ct = el('button', BTN2 + ';font-size:15px;min-height:44px;padding:5px 10px;margin:3px 0 0', 'Certificate'); ct.className = 'rew-cert'; ct.onclick = function () { showCert(p, k); }; acts.appendChild(ct); mid.appendChild(acts); }
      row.appendChild(mid); who.appendChild(row); });
    who.appendChild(el('div', NOTE + ';font-size:14px;opacity:.8;margin-top:8px', 'Your words are kept only on this device, with the player\'s progress. They are part of the save code if you make one.'));
    who.appendChild(back); who.scrollTop = top || 0;
  }
  // a certificate for a badge: shown on the screen, and printed when the grown-up asks. The name can be changed for the paper; that change is not kept.
  var cert = document.createElement('div'); cert.id = 'cert';
  cert.style.cssText = 'display:none;position:fixed;inset:0;z-index:8;overflow:auto;background:#fcefd7;color:#12403d;font-family:"Baloo 2",Verdana,sans-serif;text-align:center;-webkit-print-color-adjust:exact;print-color-adjust:exact';
  document.body.appendChild(cert);
  (function () { var st = document.createElement('style'); st.textContent = '@media print { html, body { height: auto !important; overflow: visible !important; position: static !important; display: block !important; background: #fff !important; } body > *:not(#cert) { display: none !important; } #cert { position: static !important; display: block !important; background: #fff !important; } #cert .noprint { display: none !important; } @page { size: landscape; margin: 10mm; } }'; document.head.appendChild(st); })();
  function showCert(p, k) {
    var pl = PLACE[k]; cert.innerHTML = ''; cert.style.display = 'block'; cert.scrollTop = 0;
    var bar = el('div', 'padding:10px 12px 0'); bar.className = 'noprint';
    bar.appendChild(el('span', 'font-size:16px;margin-right:6px', 'Name on the certificate:'));
    var nm = el('input', 'font:18px "Baloo 2",Verdana,sans-serif;width:220px;padding:8px 10px;border-radius:10px;border:2px solid #05625e;background:#fffdf6;color:#12403d'); nm.id = 'cert-name-in'; nm.type = 'text'; nm.maxLength = 40; nm.autocomplete = 'off'; nm.value = p.name; bar.appendChild(nm);
    var pb = el('button', BTNCSS, 'Print'); pb.id = 'cert-print'; pb.onclick = function () { try { window.print(); } catch (e) {} }; bar.appendChild(pb);
    var cb = el('button', BTN2, 'Back'); cb.id = 'cert-back'; cb.onclick = function () { cert.style.display = 'none'; cert.innerHTML = ''; }; bar.appendChild(cb); cert.appendChild(bar);
    var sheet = el('div', 'box-sizing:border-box;width:min(94vw,900px);margin:12px auto 18px;padding:22px 26px 20px;background:#fffdf6;border:6px double #05625e;border-radius:18px;outline:3px solid #fab82c;outline-offset:-14px'); sheet.id = 'cert-sheet';
    sheet.appendChild(el('div', 'font:700 17px "Baloo 2",Verdana,sans-serif;color:#05625e;letter-spacing:.06em', 'SIRATIC  \u00b7  JOURNEY OF LIGHT'));
    sheet.appendChild(el('div', 'font:800 46px/1.15 "Baloo 2",Verdana,sans-serif;color:#05625e;margin-top:4px', 'Certificate'));
    sheet.appendChild(el('div', 'font-size:19px;margin-top:6px', 'This certificate is given to'));
    var who2 = el('div', 'font:800 40px/1.2 "Baloo 2",Verdana,sans-serif;color:#b86e00;margin:2px 0 4px;word-break:break-word', p.name); who2.id = 'cert-name'; sheet.appendChild(who2);
    nm.oninput = function () { who2.textContent = nm.value.replace(/\s+/g, ' ').trim() || p.name; };
    sheet.appendChild(el('div', 'font-size:19px', 'for earning the'));
    var bi = badgeImg(k, 176, true); bi.style.margin = '6px auto 2px'; sheet.appendChild(bi);
    var bn = el('div', 'font:800 34px/1.15 "Baloo 2",Verdana,sans-serif;color:#05625e', pl.value + ' badge'); bn.id = 'cert-badge'; sheet.appendChild(bn);
    sheet.appendChild(el('div', 'font-size:19px;margin-top:2px', 'on the road to ' + pl.name));
    var when = ''; try { when = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }); } catch (e) {}
    sheet.appendChild(el('div', 'font-size:16px;margin-top:10px;color:#4d6462', when));
    sheet.appendChild(el('div', 'font:700 18px "Baloo 2",Verdana,sans-serif;color:#05625e;margin-top:4px', 'Follow the Light'));
    cert.appendChild(sheet);
  }
  function showPrivacy() {
    who.innerHTML = '';
    who.appendChild(el('div', 'font:800 27px "Baloo 2",Verdana,sans-serif;color:#05625e;margin-bottom:10px', 'Privacy notice for parents'));
    ['Journey of Light is made for children. It has no accounts, no advertising and no tracking.',
      'What is kept: the first name or nickname and the age you enter, and each player\'s progress (stars, lanterns, stories watched). This is kept only in this browser, on this device. It is not sent to Siratic or to anyone else.',
      'Badge rewards: if a grown-up types a reward for a badge, those words are kept the same way, only on this device. The game can read them aloud with the device\'s own voice; they are not sent anywhere.',
      'Save codes: a save code is made on this device only when a grown-up asks for it. It goes nowhere unless you share it yourself.',
      'Story videos: the stories are shown inside the game by YouTube\'s player in its privacy-enhanced mode (youtube-nocookie.com). When a story plays, YouTube, a Google service, receives technical information such as the device\'s internet address, as with any video on the web. YouTube\'s Terms of Service (youtube.com/t/terms) and Google\'s Privacy Policy (policies.google.com/privacy) apply to the video player. The puzzles themselves play without the internet.',
      'Hosting: the game\'s files are delivered by GitHub Pages. Like every web host, it records visitors\' internet addresses in its technical logs. Siratic does not receive these logs.',
      'To delete everything: remove the players under "For grown-ups", or clear this site\'s data in the browser settings.',
      'Journey of Light is made by Siratic. Questions from parents: info@siratic.org. Last updated December 2026.'].forEach(function (t) { who.appendChild(el('div', NOTE, t)); });
    var back = el('button', BTNCSS + ';display:block;width:100%;margin:12px 0 0;box-sizing:border-box', 'Back'); back.id = 'privacy-back'; back.onclick = listRemove; who.appendChild(back);
  }
  function showWho(add) {
    S.screen = 'who'; who.innerHTML = ''; who.style.display = 'block';
    var full = PL.players.length >= 6, form = add === true || !PL.players.length;
    function manageLink() { var m = el('button', LINK + ';display:block;margin:6px auto 0;opacity:.9', '🔒 For grown-ups: rewards, players, save code, privacy'); m.id = 'who-manage'; m.onclick = showManage; who.appendChild(m); }
    if (!form) { // tap your lantern
      who.appendChild(el('div', 'font:800 30px "Baloo 2",Verdana,sans-serif;color:#05625e;margin-bottom:10px', 'Who is playing?'));
      var grid = el('div', 'display:flex;flex-wrap:wrap;justify-content:center;gap:12px;margin:4px 0 8px'); who.appendChild(grid);
      PL.players.forEach(function (p) {
        var b = el('button', 'width:156px;box-sizing:border-box;padding:12px 8px 10px;border-radius:20px;border:3px solid #05625e;border-bottom-width:7px;background:#fffdf6;cursor:pointer;font-family:"Baloo 2",Verdana,sans-serif;color:#12403d'); b.className = 'who-player';
        b.appendChild(lanternPic(colourOf(p), 104));
        b.appendChild(el('div', 'font:800 22px/1.15 "Baloo 2",Verdana,sans-serif;margin-top:6px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap', p.name));
        b.appendChild(el('div', 'font:600 15px "Baloo 2",Verdana,sans-serif;color:#05625e', '★ ' + starsOf(p) + '  ·  age ' + p.age));
        b.onclick = function () { choosePlayer(p); }; grid.appendChild(b); });
      if (!full) { var nb = el('button', 'width:156px;box-sizing:border-box;padding:12px 8px 10px;border-radius:20px;border:3px dashed #05625e;background:rgba(5,98,94,.07);cursor:pointer;font-family:"Baloo 2",Verdana,sans-serif;color:#05625e'); nb.id = 'who-new';
        var dim = lanternPic(0, 104); dim.src = 'lantern_off.png?v=26'; dim.style.filter = 'none'; dim.style.opacity = '.75'; nb.appendChild(dim);
        nb.appendChild(el('div', 'font:800 22px/1.15 "Baloo 2",Verdana,sans-serif;margin-top:6px', 'New player')); nb.appendChild(el('div', 'font:600 15px "Baloo 2",Verdana,sans-serif', '+ add'));
        nb.onclick = function () { showWho(true); }; grid.appendChild(nb); }
      who.appendChild(el('div', 'font-size:14px;opacity:.75;margin-top:6px', 'Saved only on this device.')); manageLink();
      if (S.t - (S.whoSaid || -99) > 20) { S.whoSaid = S.t; speak('Who is playing? Tap your lantern.'); }
      return;
    }
    // a new player: pick a lantern, tap your age, and go. A name is welcome but not needed.
    who.appendChild(el('div', 'font:800 30px "Baloo 2",Verdana,sans-serif;color:#05625e;margin-bottom:6px', PL.players.length ? 'New player' : 'Welcome!'));
    var used = PL.players.map(colourOf), col = 0; while (col < LCOL.length - 1 && used.indexOf(col) >= 0) col++;
    who.appendChild(el('div', 'font:700 19px "Baloo 2",Verdana,sans-serif;margin:8px 0 4px', 'Pick your lantern'));
    var lrow = el('div', 'display:flex;justify-content:center;gap:6px;flex-wrap:wrap'), lbtn = []; who.appendChild(lrow);
    LCOL.forEach(function (c, i) { var b = el('button', 'width:74px;padding:8px 0 6px;border-radius:16px;border:3px solid transparent;background:none;cursor:pointer'); b.className = 'who-lantern'; b.setAttribute('data-c', i); b.setAttribute('aria-label', c[0] + ' lantern'); b.appendChild(lanternPic(i, 84)); lbtn.push(b);
      b.onclick = function () { col = i; mark(); if (audio()) sfxChime(i); }; lrow.appendChild(b); });
    function mark() { lbtn.forEach(function (x, i) { x.style.borderColor = i === col ? '#05625e' : 'transparent'; x.style.background = i === col ? '#fffdf6' : 'none'; x.style.transform = i === col ? 'scale(1.06)' : 'none'; }); }
    mark();
    who.appendChild(el('div', 'font:700 19px "Baloo 2",Verdana,sans-serif;margin:12px 0 4px', 'How old are you?'));
    var age = 0, row = el('div', ''), ageBtns = []; who.appendChild(row);
    [6, 7, 8, 9, 10, 11, 12].forEach(function (a) { var b = el('button', BTN2 + ';margin:3px;padding:8px 0;min-width:60px;font-size:22px', String(a)); b.className = 'who-age'; b.setAttribute('data-a', a); ageBtns.push(b);
      b.onclick = function () { age = a; ageBtns.forEach(function (x) { var on = x === b; x.style.background = on ? 'linear-gradient(#ffe08a,#fab82c)' : '#fffdf6'; x.style.borderColor = on ? '#a86400' : '#05625e'; }); check(); }; row.appendChild(b); });
    var name = el('input', 'font:600 19px "Baloo 2",Verdana,sans-serif;width:min(100%,340px);box-sizing:border-box;padding:10px 14px;margin-top:14px;border-radius:14px;border:2px solid #05625e;background:#fffdf6;color:#12403d;text-align:center'); name.id = 'who-name'; name.maxLength = 14; name.placeholder = 'Your name (if you like)'; name.autocomplete = 'off'; name.setAttribute('aria-label', 'Your name, if you like'); who.appendChild(name);
    var go = el('button', BTNCSS + ';display:block;width:min(100%,340px);margin:14px auto 4px;font-size:26px;min-height:64px', '▶  Start'); go.id = 'who-start'; who.appendChild(go);
    function check() { var ok = age > 0; go.disabled = !ok; go.style.opacity = ok ? 1 : 0.45; }
    check();
    go.onclick = function () { if (!age) return; var n = name.value.replace(/\s+/g, ' ').trim().slice(0, 14);
      if (!n) { var base = LCOL[col][0] + ' lantern', k = 1, taken = PL.players.map(function (q) { return q.name.toLowerCase(); }); n = base; while (taken.indexOf(n.toLowerCase()) >= 0) n = (base + ' ' + (++k)).slice(0, 14); } // no name given: the lantern's own name
      var p = { name: n, age: age, c: col, done: {}, stars: {} }; PL.players.push(p); choosePlayer(p); savePlayers(true); };
    if (PL.players.length) { var back = el('button', LINK, 'Back'); back.id = 'who-back'; back.onclick = function () { showWho(); }; who.appendChild(back); }
    who.appendChild(el('div', 'font-size:14px;opacity:.75;margin-top:4px', 'Saved only on this device. No account needed.'));
    manageLink();
    if (!PL.players.length && S.t - (S.whoSaid || -99) > 20) { S.whoSaid = S.t; speak('Pick your lantern, and tap how old you are.'); }
  }

  function loadLevel(i, land) {
    if (land !== undefined) { S.land = land; S.tryM = null; }
    S.L = LAND[S.land]; S.d = diff();
    S.levels = LANDS[S.L.p].tiers[S.d]; S.li = i; S.type = S.warm ? 'M' : typeAt(S.land, i); POLE = S.L.pole;
    if (S.type === 'M') S.level = S.levels[i];
    else { var g2 = G2[S.type], mk = g2 ? keep2(S.type, S.L.ep, i, S.d, function () { return g2.make(S.L.ep, i, S.d, S.land); }) : S.type === 'P' ? makePath(S.L.ep, i, S.d, S.land) : S.type === 'C' ? makeCourt(S.L.ep, i, S.d, S.land) : S.type === 'W' ? makeWindow(S.L.ep, i, S.d, S.land) : makeRace(S.L.ep, i, S.d, S.land); mk.mirrors = []; mk.rocks = []; mk.gems = []; mk.par = 0; mk.src = 1; mk.poles = S.type === 'W' ? [] : Object.keys(POLE).map(Number); S.level = mk; }
    NR = S.level.rows || 3; PS = NR === 4 ? 0.8 : 1; OY = S.L.OY; CH = S.L.SH / NR; CELL = S.L.CW || 117; OX = S.L.OX || 96.5; // a painting whose lanterns hang a little closer together has a slightly narrower board
    S.orient = S.level.mirrors.map(function (m) { return m[2]; });
    startMusic();
    S.hintsLeft = S.d >= 3 ? 1 : ((S.level && S.level.field) || ((S.type === 'C' || S.type === 'W' || G2[S.type]) && S.d === 2)) ? 3 : 99; S.hintsUsed = 0; S.lastMoveT = S.t;
    S.ang = S.orient.map(targetAngle);
    S.litAt = S.level.poles.map(function () { return false; });
    S.litGlow = S.level.poles.map(function () { return 0; });
    S.gemAt = (S.level.gems || []).map(function () { return false; }); S.gemGlow = S.gemAt.map(function () { return 0; });
    S.moves = 0; S.won = false; S.wonT = 0; S.hint = -1; S.parts = []; S.mix = 0;
    S.par = S.level.par;
    S.budget = S.flames = S.type === 'M' ? Math.max(3, Math.ceil(S.par * 1.6)) : G2[S.type] && G2[S.type].budget ? G2[S.type].budget() : 3; S.refills = 0; S.chimeN = 0; S.outT = 0;
    if (S.type === 'M') retrace(true); else { S.tr = { hits: [], branches: [] }; S.br = []; S.total = 0; S.reveal = 0; if (G2[S.type]) G2[S.type].start(); else if (S.type === 'P') startPath(); else if (S.type === 'C') startCourt(); else if (S.type === 'W') startWindow(); else startRace(); }
    var newT = !(ME && ME.tut && ME.tut[S.type]), fm = S.warm ? 0 : MIX[S.land % MIX.length].indexOf('M'); // a new kind of game is explained the first time
    if (G2[S.type] && !S.stepMsg) { G2[S.type].intro(newT); return; }
    say(S.stepMsg ? S.stepMsg : S.type === 'P' ? (newT ? 'New game: the light path! Tap the stone next to me. Light every stone, each one only once.' : 'Light every stone, each one only once.')
      : S.type === 'C' ? (newT ? 'New game: light the courtyard! Tap a tile to put a lamp there. Light every tile.' : 'Light every tile of the courtyard.')
      : S.type === 'W' ? (newT ? 'New game: the window of light! Tap a piece of glass, then tap the place where it fits.' : S.level.decoys ? 'Mend the window. Careful: not every piece belongs to it.' : 'Mend the window. Every piece of glass has its own place.')
      : S.type === 'R' ? (newT ? 'New game: race the dawn! Tap a lane to move me. Follow the sparks, and stay away from the rocks.' : 'Race the dawn! Follow the sparks to the lantern.')
      : i === fm ? (S.land === FIRST_PUZZLE ? 'Tap a mirror to turn it. Send the light up to the lantern. Each turn uses one flame.' : S.L.tip) : (i === 1 && S.gemAt.length) ? 'Pass the light through the gems to collect them.' : 'Think first: where should the light turn?'); S.stepMsg = '';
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
  function pickVoice() { try { var vs = window.speechSynthesis.getVoices().filter(function (v) { return /^en/i.test(v.lang); }), here = vs.filter(function (v) { return v.localService; }); if (here.length) vs = here; VOICE = vs.filter(function (v) { return /samantha|female|zira|google us|karen|moira/i.test(v.name); })[0] || vs[0] || null; } catch (e) {} }
  try { if (window.speechSynthesis) { pickVoice(); window.speechSynthesis.onvoiceschanged = pickVoice; } } catch (e) {}
  // Recorded narration first (voice/<id>.mp3, listed in voice.js); the device's own voice only when a line has no recording.
  var NAR = { q: [], a: null, token: 0, el: null, wait: null };
  function narEl() { if (!NAR.el) { NAR.el = new window.Audio(); NAR.el.preload = 'auto'; } return NAR.el; } // one player for every line: once a touch has let it speak, a tablet lets it speak again by itself
  function hush() { NAR.token++; NAR.q = []; NAR.wait = null; try { if (NAR.a) { NAR.a.pause(); NAR.a = null; } } catch (e) {} try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {} }
  function deviceSay(m, next) {
    try { if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) { next(); return; }
      var u = new window.SpeechSynthesisUtterance(String(m).replace(/[\u2713\u25cb\u25b6\u2605\u00b7]/g, ' ')); if (VOICE) u.voice = VOICE; u.lang = 'en-US'; u.rate = 0.92; u.pitch = 1.15; u.onend = next; u.onerror = next; window.speechSynthesis.speak(u); } catch (e) { next(); }
  }
  function playNext(tok) {
    if (tok !== NAR.token || !NAR.q.length) return; var m = NAR.q.shift(), id = window.VOX && window.VOX[m], went = false, next = function () { if (!went) { went = true; playNext(tok); } };
    if (m && typeof m === 'object') { if (m.own && VOICE && VOICE.localService) deviceSay(m.own, next); else next(); return; } // words typed by a grown-up: read only by a voice that lives on this device, otherwise shown without sound
    if (!id) { deviceSay(m, next); return; }
    try { var a = narEl(); NAR.a = a; a.onended = next; a.onerror = function () { if (tok === NAR.token && !went) deviceSay(m, next); }; a.src = 'voice/' + id + '.mp3'; a.volume = 1;
      var pr = a.play(); if (pr && pr.catch) pr.catch(function (e) { if (tok !== NAR.token || went) return; if (e && e.name === 'NotAllowedError') NAR.wait = { m: m, tok: tok }; else next(); }); } catch (e) { deviceSay(m, next); }
  }
  // tablets and phones let a page speak only after a touch: a line that had to wait is spoken at the next touch
  function wake() { var w = NAR.wait; if (!w) return; NAR.wait = null; if (w.tok !== NAR.token) return; NAR.q.unshift(w.m); playNext(w.tok); }
  window.addEventListener('touchend', wake, true); window.addEventListener('click', wake, true);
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
  // The background is calm sound only (the owner's choice, Dec 14 2026): the desert wind and the low hum of ambient(), and the chimes of the game itself. There is no tune.
  function startMusic() {}
  function stopMusic() {}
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
  var BTN = { sound: [W - 60, 40, 30], restart: [W - 130, 40, 30], hint: [W - 200, 40, 30], say: [W - 270, 40, 30] }; // large enough for small fingers on a tablet
  // the story card: a row of steps (four games, the story, the questions, the last game) and one large button for the next step
  var UI = { back: [20, 13, 140, 56], play: [W / 2 - 180, 414, 360, 92], watch: [W / 2 - 92 - 36, 304 - 36, 72, 72], quiz: [W / 2 - 36, 304 - 36, 72, 72], games: [],
    modes: [[W / 2 - 200, 540, 124, 56], [W / 2 - 62, 540, 124, 56], [W / 2 + 76, 540, 124, 56]], skip: [W - 190, H - 78, 164, 56] };
  function cardSteps(l) { return l.puzzle ? ['G', 'G', 'G', 'G', 'S', 'Q', 'G'] : ['S', 'Q']; }
  function cardNext(l) { var wd = watched(l.ep), rs = placeIn(S.card); return wd ? (!ready(l.ep) ? 'quiz' : 'play') : !l.puzzle ? 'watch' : rs >= 4 ? 'watch' : 'play'; }
  function cardPlace(l) { var st = cardSteps(l), n = st.length, gi = 0; UI.games = []; st.forEach(function (k, i) { var x = W / 2 + (i - (n - 1) / 2) * 92, b = [x - 36, 304 - 36, 72, 72]; if (k === 'S') UI.watch = b; else if (k === 'Q') UI.quiz = b; else UI.games[gi++] = b; }); return st; }
  function inBox(b, x, y) { return x >= b[0] && x <= b[0] + b[2] && y >= b[1] && y <= b[1] + b[3]; }
  // the story's own video, shown inside the game (no link out)
  var vid = document.createElement('div');
  vid.style.cssText = 'display:none;position:fixed;inset:0;background:rgba(4,5,18,.94);z-index:5;align-items:center;justify-content:center;flex-direction:column';
  document.body.appendChild(vid);
  function watched(ep) { return !!(ME && ME.watched && ME.watched[ep]); }
  function ready(ep) { return watched(ep) && (quizDone(ep) || !(window.QUIZ && window.QUIZ[ep] && window.QUIZ[ep].length)); } // story watched and its questions answered
  var LEN = { 1: 140, 2: 320, 3: 123, 4: 156, 5: 124, 6: 138, 7: 189, 8: 222, 9: 142, 10: 189, 11: 242, 12: 189, 13: 213, 14: 181, 16: 210, 17: 206, 18: 201, 19: 227, 20: 151, 21: 264, 22: 328 }, CUT = {}; // story lengths in seconds; CUT[ep] = where part one ends (default: the middle)
  function cutAt(l) { return CUT[l.ep] || Math.round((LEN[l.ep] || 0) / 2); }
  function twoParts(l) { return false; } // the owner wants every story played whole (Preview 22); the two-part code stays for reference
  function partsSeen(ep) { return watched(ep) ? 2 : ((ME && ME.part && ME.part[ep]) || 0); }
  function markPart(l) { if (!ME) return; if (!ME.part) ME.part = {}; if (!ME.part[l.ep]) { ME.part[l.ep] = 1; savePlayers(); news('Part one is done! Play on to hear the rest of the story.'); } }
  function storyLine(l) { var ep = l.ep; if (watched(ep)) return !quizDone(ep) ? 'Now answer the questions about the story.' : l.puzzle ? 'Choose a level and play the games.' : 'Tap, carry the light on.';
    if (!l.puzzle) return 'First, watch the story.'; if (!twoParts(l)) return placeIn(LAND.indexOf(l)) >= 4 ? 'Watch the story to open the last game.' : 'Play first! The story comes after four games.'; return partsSeen(ep) ? 'Play on! The rest of the story comes before the last puzzle.' : 'Play first! The story begins after two games.'; }
  function quizDone(ep) { return !!(ME && ME.quiz && ME.quiz[ep]); }
  function placeIn(k) { // where the child is inside a story: the place kept from this visit, or else the first game not yet won on this level
    if (S.resume && S.resume.land === k) return S.resume.li;
    var l = LAND[k]; if (!l || !l.puzzle || !ME) return 0;
    var g, n = LANDS[l.p].tiers[0].length; for (g = 0; g < n; g++) if (!wonAny(l.ep, g)) return g; // a game is played once it was won on any level
    for (g = 0; g < n; g++) if (!wonAt(l.ep, g, S.mode || 0)) return g; // every game played: go on with the first one still open on the chosen level
    return 0; }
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
  function offlineCard(l, song) { // no internet: the story (or the song) waits for it, and nothing is lost
    if (master) master.gain.value = 0; vid.innerHTML = ''; vid.style.display = 'none';
    speak(song ? 'The song needs the internet. Ask a grown-up to connect, then come back to hear it.' : 'The story needs the internet. Ask a grown-up to connect, then come back to watch it.'); vid.style.display = 'flex'; // said first: while the card is up, nothing else speaks
    var box = el('div', 'width:min(92vw,640px);box-sizing:border-box;padding:30px 26px;border:2px solid rgba(255,214,120,.9);border-radius:18px;background:radial-gradient(circle at 50% 30%,#2a2350,#0b0c22);text-align:center'); box.id = 'story-offline';
    box.appendChild(el('div', 'width:64px;height:64px;border-radius:50%;margin:0 auto 16px;background:radial-gradient(circle at 40% 35%,#fffdf0,#ffe08a 55%,#f5a83a);box-shadow:0 0 40px 12px rgba(255,200,90,.55)', ''));
    box.appendChild(el('div', 'font:bold 26px "Baloo 2",Verdana,sans-serif;color:#ffe2a0;margin-bottom:10px', song ? 'The song needs the internet' : 'The story needs the internet'));
    box.appendChild(el('div', 'font:19px "Baloo 2",Verdana,sans-serif;color:#fff3d6;line-height:1.45', song ? 'Ask a grown-up to connect, then come back to hear it. Everything you have done is saved.' : 'Ask a grown-up to connect, then come back to watch it. Everything you have done is saved.'));
    var c = el('button', BTNCSS + ';margin-top:18px;font-size:20px', 'Back to the game'); c.id = 'video-close';
    c.onclick = function () { hush(); vid.style.display = 'none'; vid.innerHTML = ''; if (master) master.gain.value = S.sound ? 0.9 : 0; S.cardT = S.t - 9; var f = S.vidThen; S.vidThen = null; if (f) f(); };
    box.appendChild(c); vid.appendChild(box);
  }
  function showVideo(l) {
    if (window.navigator.onLine === false) { offlineCard(l); return; }
    if (master) master.gain.value = 0; hush();
    vid.innerHTML = ''; vid.style.display = 'flex';
    var box = el('div', 'width:min(94vw,138vh);aspect-ratio:16/9;border:2px solid rgba(255,214,120,.9);border-radius:14px;background:#000;overflow:hidden'); box.id = 'story-video';
    var holder = el('div', 'width:100%;height:100%'); box.appendChild(holder); box.style.position = 'relative';
    var card = el('div', 'display:none;position:absolute;inset:0;align-items:center;justify-content:center;flex-direction:column;background:radial-gradient(circle at 50% 40%,#2a2350,#0b0c22);pointer-events:none'), cardT = el('div', 'font:bold 26px "Baloo 2",Verdana,sans-serif;color:#ffe2a0', '');
    card.appendChild(el('div', 'width:64px;height:64px;border-radius:50%;margin-bottom:14px;background:radial-gradient(circle at 40% 35%,#fffdf0,#ffe08a 55%,#f5a83a);box-shadow:0 0 40px 12px rgba(255,200,90,.55)', '')); card.appendChild(cardT); box.appendChild(card);
    var bar = el('div', 'font:17px "Baloo 2",Verdana,sans-serif;color:#fff3d6;margin-top:10px;min-height:22px', watched(l.ep) ? 'You have watched this story.' : 'Watch the story to light its lantern.');
    var c = el('button', BTNCSS + ';margin-top:10px;font-size:20px', 'Back to the game'); c.id = 'video-close';
    var was = watched(l.ep), part = (!was && twoParts(l)) ? partsSeen(l.ep) : -1, cut = cutAt(l), from = part === 1 ? Math.max(0, cut - 2) : (!was && ME && ME.pos && ME.pos[l.ep]) ? Math.max(0, ME.pos[l.ep] - 3) : 0; // part -1 = the whole story; a story left in the middle goes on from the same place
    if (part === 0) bar.textContent = 'Story, part one.'; else if (part === 1) bar.textContent = 'Story, part two.';
    var st = { secs: (!was && part < 0 && ME && ME.sec && ME.sec[l.ep]) || 0, tick: 0, dur: 0, api: false, player: null, timer: 0, open: true, stop: false }; VT = st;
    c.onclick = function () {
      st.open = false; clearInterval(st.timer); keepPlace(true); try { if (st.player && st.player.destroy) st.player.destroy(); } catch (e) {}
      vid.style.display = 'none'; vid.innerHTML = ''; if (master) master.gain.value = S.sound ? 0.9 : 0; S.cardT = S.t - 9;
      if (!st.api) { if (part === 0) markPart(l); else markWatched(l); } // if YouTube's player script could not load, we cannot measure, so we do not lock the child out
      if (!was && watched(l.ep) && !quizDone(l.ep) && window.QUIZ && window.QUIZ[l.ep] && window.QUIZ[l.ep].length) showQuiz(l); // the questions follow the story
      var f = S.vidThen; S.vidThen = null; if (f) f(); // a story watched again from "My journey" goes back to that page
    };
    function keepPlace(now) { if (was || part >= 0 || !ME || !st.api) return; try { var ct = st.player.getCurrentTime() || 0; if (!ME.pos) ME.pos = {}; if (!ME.sec) ME.sec = {}; ME.pos[l.ep] = Math.round(ct); ME.sec[l.ep] = Math.round(st.secs); if (now) savePlayers(); } catch (e) {} }
    // our own play button, so the story looks like part of the game (YouTube's control bar is switched off)
    var pp = el('button', BTNCSS + ';margin-top:10px;font-size:20px;display:none;min-width:210px', '\u25b6  Play the story'); pp.id = 'video-play';
    pp.onclick = function () { try { if (st.ended) { st.again(); return; } if (st.stop) { st.stop = false; st.player.seekTo(0, true); st.player.playVideo(); return; } if (st.player.getPlayerState() === 1) st.player.pauseVideo(); else st.player.playVideo(); } catch (e) {} };
    var rowB = el('div', ''); rowB.appendChild(pp); rowB.appendChild(c);
    vid.appendChild(box); vid.appendChild(bar); vid.appendChild(rowB);
    ytApi().then(function (ok) {
      if (!st.open) return;
      if (!ok) { ytWait = null; st.open = false; offlineCard(l); return; } // YouTube cannot be reached now: say so kindly, and try again next time
      // YouTube asks that its player is never hidden or covered: while the story is paused the player stays in view. When the story has ended the player is closed, and only then our own card is shown in its place.
      var make = function (at, go) {
        card.style.display = 'none'; holder = el('div', 'width:100%;height:100%'); box.insertBefore(holder, card);
        st.player = new window.YT.Player(holder, { videoId: l.yt, host: 'https://www.youtube-nocookie.com', width: '100%', height: '100%', playerVars: { rel: 0, playsinline: 1, controls: 0, fs: 0, disablekb: 1, iv_load_policy: 3, start: at },
          events: { onReady: function () { st.api = true; pp.style.display = 'inline-block'; if (go) { try { st.player.playVideo(); } catch (e) {} } }, onStateChange: function (e) {
            pp.textContent = e.data === 1 ? '❚❚  Pause' : (e.data === 0 || st.stop) ? '↻  Watch again' : '▶  Play the story';
            if (e.data === 0) { var old = st.player; st.player = null; st.ended = true; setTimeout(function () { try { old.destroy(); } catch (e2) {} Array.prototype.slice.call(box.childNodes).forEach(function (n) { if (n !== card) box.removeChild(n); }); cardT.textContent = 'The story is finished.'; card.style.display = 'flex'; }, 0); }
          } } });
      };
      box.removeChild(holder); make(from, false); st.again = function () { st.ended = false; make(0, true); };
      st.timer = setInterval(function () {
        try { if (!st.api) return; st.dur = st.player.getDuration() || st.dur; if (st.player.getPlayerState() === 1) st.secs += 0.5; } catch (e) { return; }
        if (part === 0) { var now = 0; try { now = st.player.getCurrentTime() || 0; } catch (e2) {}
          if (!st.stop && now >= cut) { st.stop = true; try { st.player.pauseVideo(); } catch (e3) {} if (st.secs >= 0.7 * cut) { markPart(l); bar.textContent = 'Part one is done! Play two more puzzles to hear the rest.'; } }
          else if (!st.stop && !partsSeen(l.ep)) bar.textContent = 'Story, part one: ' + Math.min(100, Math.round(100 * st.secs / Math.max(1, 0.7 * cut))) + '%'; return; }
        if (++st.tick % 10 === 0) keepPlace(true);
        if (st.dur > 0) { var need = part === 1 ? 0.7 * (st.dur - from) : 0.8 * st.dur, pc = Math.min(100, Math.round(100 * st.secs / need));
          if (st.secs >= need) { markWatched(l); bar.textContent = 'Story watched! Its lantern is lit.'; } else if (!watched(l.ep)) bar.textContent = (part === 1 ? 'Story, part two: ' : 'Story lantern: ') + pc + '%'; }
      }, 500);
    });
  }
  // the questions after the story (approved wording). A wrong answer gets the line from the story and another try, never a lock.
  var quiz = document.createElement('div');
  quiz.style.cssText = who.style.cssText + ';width:min(calc(94vw / var(--cz,1)),620px);z-index:6'; quiz.style.display = 'none'; document.body.appendChild(quiz);
  function showQuiz(l) {
    var items = (window.QUIZ && window.QUIZ[l.ep]) || [], qi = 0, firstTry = 0;
    if (!items.length) return;
    function draw() {
      quiz.innerHTML = ''; quiz.style.display = 'block';
      if (qi >= items.length) {
        if (ME) { if (!ME.quiz) ME.quiz = {}; ME.quiz[l.ep] = true; ME.stars['q' + l.ep] = Math.max(ME.stars['q' + l.ep] || 0, firstTry === items.length ? 3 : 2); savePlayers(); }
        quiz.appendChild(el('div', 'font:800 29px "Baloo 2",Verdana,sans-serif;color:#05625e;margin-bottom:8px', 'Well done!')); speak('Well done! You answered every question.');
        quiz.appendChild(el('div', 'font-size:19px;margin-bottom:14px', 'You answered every question. ' + (firstTry === items.length ? 'Three' : 'Two') + ' bonus stars for you!'));
        var ok = el('button', BTNCSS + ';font-size:20px', 'Back to the story'); ok.id = 'quiz-done'; ok.onclick = function () { quiz.style.display = 'none'; news('Questions answered! Bonus stars added.'); sfxWin(); }; quiz.appendChild(ok); return;
      }
      var it = items[qi], tried = false; speak(it.q);
      quiz.appendChild(el('div', 'font-size:15px;opacity:.75;margin-bottom:6px', 'Question ' + (qi + 1) + ' of ' + items.length));
      quiz.appendChild(el('div', 'font:bold 23px "Baloo 2",Verdana,sans-serif;color:#05625e;margin-bottom:12px;line-height:1.3', it.q));
      var hint = el('div', 'display:none;font-size:17px;font-style:italic;line-height:1.4;background:rgba(5,98,94,.1);border-radius:12px;padding:10px 12px;margin:8px 0');
      var order = it.a.map(function (a, k) { return k; }).sort(function () { return Math.random() - 0.5; });
      order.forEach(function (k) {
        var b = el('button', BTN2 + ';display:block;width:100%;margin:8px 0;font-size:20px;text-align:left;box-sizing:border-box', (it.pic && it.pic[k] ? it.pic[k] + '  ' : '') + it.a[k]); b.className = 'quiz-opt'; b.setAttribute('data-right', k === 0 ? '1' : '0');
        b.onclick = function () {
          if (k === 0) { if (!tried) firstTry++; if (audio()) { bell(SCALE[3], 0, 0.2); bell(SCALE[5], 0.12, 0.16); } qi++; draw(); }
          else { tried = true; b.disabled = true; b.style.opacity = 0.4; hint.style.display = 'block'; hint.textContent = 'Listen again to the story: ' + it.src; if (audio()) tone(220, 0, 0.2, 0.12, 'triangle'); }
        };
        quiz.appendChild(b);
      });
      quiz.appendChild(hint);
      var later = el('button', 'font:17px "Baloo 2",Verdana,sans-serif;color:#05625e;background:none;border:0;text-decoration:underline;margin-top:6px;padding:12px;cursor:pointer', 'Come back later'); later.onclick = function () { quiz.style.display = 'none'; }; quiz.appendChild(later);
    }
    draw();
  }
  // out of flames: never a fail. Little Light offers a number question for the child's age (or listening, when a recording is there) to earn three more.
  var earn = document.createElement('div');
  earn.style.cssText = who.style.cssText + ';width:min(calc(94vw / var(--cz,1)),560px);z-index:6'; earn.style.display = 'none'; document.body.appendChild(earn);
  var SALAWAT_IN_GAME = false, SAL = null; if (SALAWAT_IN_GAME) try { SAL = new window.Audio(); SAL.preload = 'auto'; SAL.ok = false; SAL.addEventListener('canplaythrough', function () { SAL.ok = true; }); SAL.addEventListener('error', function () { SAL.ok = false; }); SAL.src = 'salawat.mp3'; } catch (e) { SAL = null; }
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
    earn.appendChild(el('div', 'font:800 27px "Baloo 2",Verdana,sans-serif;color:#05625e;margin-bottom:6px', 'Little Light needs more flames'));
    var m = mathQ();
    earn.appendChild(el('div', 'font-size:18px;margin-bottom:10px', 'Answer this to earn 3 flames:'));
    earn.appendChild(el('div', 'font:bold 44px "Baloo 2",Verdana,sans-serif;color:#12403d;margin:6px 0 12px', m.q + ' = ?'));
    speak('I need more flames! Answer the number question to earn three more.');
    var msg = el('div', 'font-size:16px;min-height:22px;color:#b3261e;margin-top:4px', '');
    m.opts.forEach(function (v) { var b = el('button', BTN2 + ';font-size:28px;min-width:100px;padding:12px 10px', String(v)); b.className = 'earn-opt'; b.setAttribute('data-right', v === m.ans ? '1' : '0');
      b.onclick = function () { if (v === m.ans) giveFlames(); else { b.disabled = true; b.style.opacity = 0.35; msg.textContent = 'Not that one. Try again.'; speak('Not that one. Try again.', true); if (audio()) tone(220, 0, 0.2, 0.12, 'triangle'); } };
      earn.appendChild(b); });
    earn.appendChild(msg);
    if (SAL && SAL.ok) { // the listening choice appears only when the recording is in the game
      earn.appendChild(el('div', 'font-size:16px;opacity:.8;margin:10px 0 4px', 'or'));
      var lb = el('button', BTNCSS + ';font-size:19px', '\u266b  Listen and earn 3 flames'); lb.id = 'earn-listen'; lb.onclick = showListen; earn.appendChild(lb);
    }
    earn.appendChild(el('div', 'font-size:16px;opacity:.8;margin:10px 0 2px', 'or'));
    var hb = el('button', BTN2 + ';font-size:19px', '\uD83D\uDCA1  Start again with a hint'); hb.id = 'earn-hint';
    hb.onclick = function () { S.earnOpen = false; earn.style.display = 'none'; if (master) master.gain.value = S.sound ? 0.9 : 0; loadLevel(S.li); S.hintsLeft = Math.max(1, S.hintsLeft); pointer({ fake: [BTN.hint[0], BTN.hint[1]] }); }; earn.appendChild(hb);
    var again = el('button', 'display:block;margin:6px auto 0;padding:12px;font:17px "Baloo 2",Verdana,sans-serif;color:#05625e;background:none;border:0;text-decoration:underline;cursor:pointer', 'Start this puzzle again'); again.id = 'earn-restart';
    again.onclick = function () { S.earnOpen = false; earn.style.display = 'none'; loadLevel(S.li); }; earn.appendChild(again);
  }
  function showListen() {
    earn.innerHTML = ''; hush(); if (master) master.gain.value = 0;
    earn.appendChild(el('div', 'font:800 27px "Baloo 2",Verdana,sans-serif;color:#05625e;margin-bottom:10px', 'Listen to the salawat'));
    earn.appendChild(el('div', 'width:74px;height:74px;border-radius:50%;margin:8px auto 14px;background:radial-gradient(circle at 40% 35%,#fffdf0,#ffe08a 55%,#f5a83a);box-shadow:0 0 44px 14px rgba(255,200,90,.5)', ''));
    var note = el('div', 'font-size:18px;min-height:24px', 'Listen quietly to the end. Then the flames come.'); earn.appendChild(note);
    var fin = false, done = function () { if (fin) return; fin = true; SAL.removeEventListener('ended', done); giveFlames(); };
    SAL.addEventListener('ended', done);
    try { SAL.currentTime = 0; var pr = SAL.play(); if (pr && pr.catch) pr.catch(function () { note.textContent = 'The recording could not play. Try the number question.'; }); } catch (e) {}
    var back = el('button', 'display:block;margin:14px auto 0;font:15px "Baloo 2",Verdana,sans-serif;color:#05625e;background:none;border:0;text-decoration:underline;cursor:pointer', 'Back'); back.onclick = function () { fin = true; SAL.removeEventListener('ended', done); try { SAL.pause(); } catch (e) {} if (master) master.gain.value = S.sound ? 0.9 : 0; showEarn(); }; earn.appendChild(back);
  }
  // a game can wait: the child asks to leave, or the tablet goes to another app in the middle of a run. Time stands still while the card is open.
  var pause = document.createElement('div');
  pause.style.cssText = who.style.cssText + ';width:min(calc(94vw / var(--cz,1)),520px);z-index:6'; pause.style.display = 'none'; document.body.appendChild(pause);
  function closePause() { S.pauseOpen = false; pause.style.display = 'none'; if (master) master.gain.value = S.sound ? 0.9 : 0; if (S.rc) S.rc.inv = S.t + 1.2; }
  function showPause(why) {
    if (S.pauseOpen || S.screen !== 'play' || S.won || S.earnOpen) return;
    S.pauseOpen = true; hush(); pause.innerHTML = ''; pause.style.display = 'block';
    pause.appendChild(el('div', 'font:800 29px "Baloo 2",Verdana,sans-serif;color:#05625e;margin-bottom:6px', why === 'leave' ? 'Leave this game?' : 'The game is waiting'));
    pause.appendChild(el('div', 'font-size:18px;line-height:1.4;margin-bottom:12px', why === 'leave' ? 'This game will start again next time. The games you finished are saved.' : 'Nothing is lost. Tap when you are ready.'));
    var go = el('button', BTNCSS + ';display:block;width:min(100%,340px);margin:8px auto;font-size:24px;min-height:64px', '\u25b6  Keep playing'); go.id = 'pause-go'; go.onclick = closePause; pause.appendChild(go);
    var mp = el('button', BTN2 + ';display:block;width:min(100%,340px);margin:8px auto;font-size:20px', 'Go to the map'); mp.id = 'pause-map'; mp.onclick = function () { closePause(); goMap('quiet'); }; pause.appendChild(mp);
    if (why === 'leave') speak('Do you want to leave this game?');
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { hush(); if (S.screen === 'play' && S.type === 'R' && !S.won) showPause('away'); if (AC && AC.state === 'running' && AC.suspend) AC.suspend(); }
    else if (AC && AC.state === 'suspended' && AC.resume) AC.resume();
  });
  // ---------- arriving at a place: a few words about it, its badge, and its songs ----------
  // The words are for listening and reading only. A place is never tapped, it is never part of a game, and no sacred name stands on a button.
  var SAY = {
    mashhad: 'This is Mashhad, in Iran. Imam Reza (peace be upon him), the eighth Imam, rests here. He was kind to every guest and every stranger, and today visitors from all over the world are welcomed at his shrine.',
    qom: 'This is Qom, in Iran. Lady Fatima Masuma (peace be upon her), the sister of Imam Reza (peace be upon him), rests here. Students travel to Qom from many countries to learn, so it is known as a city of knowledge.',
    samarra: 'This is Samarra, in Iraq. Imam Ali al-Hadi and Imam Hasan al-Askari (peace be upon them), the tenth and eleventh Imams, rest here under a golden dome. Imam Mahdi (may Allah hasten his return) was born in this city, so Samarra reminds us to keep hope.',
    kadhimiya: 'This is Kadhimiya, in Baghdad, Iraq. Imam Musa al-Kadhim and his grandson Imam Muhammad al-Jawad (peace be upon them), the seventh and ninth Imams, rest here under two golden domes. Al-Kadhim means the one who holds back his anger. He answered unkindness with patience and forgiveness.',
    karbala: 'This is Karbala, in Iraq. Imam Husayn (peace be upon him), the grandson of the Prophet (peace be upon him and his household), rests here. Close by rests his brother Abbas (peace be upon him), who stayed loyal to him to the end. They stood up for what is right when it was very hard, so Karbala teaches courage.',
    najaf: 'This is Najaf, in Iraq. Imam Ali (peace be upon him), the first Imam, rests here. He was fair to everyone, rich or poor, friend or stranger, so Najaf reminds us of justice.',
    damascus: 'This is the shrine of Lady Zaynab (peace be upon her) near Damascus, in Syria. She is the daughter of Imam Ali and Lady Fatima (peace be upon them). In the hardest days she stayed strong, cared for the children and spoke the truth, so her shrine teaches patience. In the old city of Damascus rests Lady Ruqayya (peace be upon her), the young daughter of Imam Husayn (peace be upon him).',
    jerusalem: 'This is Jerusalem, and this is Masjid al-Aqsa. Long ago Muslims faced this place when they prayed. The Quran tells of the night journey of the Prophet (peace be upon him and his household) to it. Many prophets (peace be upon them) lived and prayed in this land, so Jerusalem reminds us of faith.',
    medina: 'This is Medina, the city of the Prophet (peace be upon him and his household). His Masjid is here. Lady Fatima (peace be upon her), his beloved daughter, lived in this city too. In the Baqi cemetery nearby rest four Imams: Imam Hasan, Imam Zayn al-Abidin, Imam Muhammad al-Baqir and Imam Jafar al-Sadiq (peace be upon them). The Prophet (peace be upon him and his household) was sent as a mercy to all people. He was gentle, honest and fair with everyone. Beautiful manners like these are called akhlaq, and Medina reminds us of his mercy.',
    mecca: 'This is Mecca, and this is the Kaaba, the House of Allah. Muslims everywhere turn toward it when they pray, and people from every country walk around it side by side. The road of light ends here, where everyone stands together.'
  };
  // The channel's own songs for children. The first song of a place plays when the child arrives there; further songs of the same place open one by one along the road to it.
  var SONGS = { najaf: ['13KKqT-K1ok'], damascus: ['vg_b_CKCo9g'], medina: ['Nt3owqFolIM'] };
  PLACE.forEach(function (p, k) { p.value = VALUE[k]; p.say = SAY[p.id]; p.songs = SONGS[p.id] || []; });
  function placeLit(k) { return PLACE[k].full && lead() >= PLACE[k].need; } // a road that still waits for stories does not light its place yet
  function hasBadge(k) { return placeLit(k); }
  function badges() { var n = 0; PLACE.forEach(function (p, k) { if (hasBadge(k)) n++; }); return n; }
  function songOpen(k, j) { var p = PLACE[k]; return j === 0 ? placeLit(k) : lead() >= p.need - p.n + Math.ceil(j * p.n / p.songs.length); }
  function songName(k, j) { var p = PLACE[k]; return p.songs.length > 1 ? p.name + ', song ' + (j + 1) : 'The song of ' + p.name; }
  function badgeImg(k, px, on) { var im = el('img', 'width:' + px + 'px;height:' + px + 'px;display:block;margin:0 auto' + (on ? '' : ';filter:grayscale(1);opacity:.32')); im.src = 'badges/' + PLACE[k].value.toLowerCase() + '.png'; im.alt = PLACE[k].value + ' badge'; return im; }
  // a song plays whole, from YouTube, the same way a story does
  function showSong(id, then) {
    S.vidThen = then || null;
    if (window.navigator.onLine === false) { offlineCard(null, true); return; }
    if (master) master.gain.value = 0; hush();
    vid.innerHTML = ''; vid.style.display = 'flex';
    var box = el('div', 'width:min(94vw,138vh);aspect-ratio:16/9;border:2px solid rgba(255,214,120,.9);border-radius:14px;background:#000;overflow:hidden'); box.id = 'song-video'; box.style.position = 'relative';
    var holder = el('div', 'width:100%;height:100%'); box.appendChild(holder);
    var card = el('div', 'display:none;position:absolute;inset:0;align-items:center;justify-content:center;flex-direction:column;background:radial-gradient(circle at 50% 40%,#2a2350,#0b0c22);pointer-events:none'), cardT = el('div', 'font:bold 26px "Baloo 2",Verdana,sans-serif;color:#ffe2a0', '');
    card.appendChild(el('div', 'width:64px;height:64px;border-radius:50%;margin-bottom:14px;background:radial-gradient(circle at 40% 35%,#fffdf0,#ffe08a 55%,#f5a83a);box-shadow:0 0 40px 12px rgba(255,200,90,.55)', '')); card.appendChild(cardT); box.appendChild(card);
    var st = { open: true, player: null, ended: false };
    var c = el('button', BTNCSS + ';margin-top:10px;font-size:20px', 'Back to the game'); c.id = 'video-close';
    c.onclick = function () { st.open = false; try { if (st.player && st.player.destroy) st.player.destroy(); } catch (e) {} vid.style.display = 'none'; vid.innerHTML = ''; if (master) master.gain.value = S.sound ? 0.9 : 0; var f = S.vidThen; S.vidThen = null; if (f) f(); };
    var pp = el('button', BTNCSS + ';margin-top:10px;font-size:20px;display:none;min-width:210px', '\u25b6  Play the song'); pp.id = 'video-play';
    var make = function (go) {
      card.style.display = 'none'; holder = el('div', 'width:100%;height:100%'); box.insertBefore(holder, card);
      st.player = new window.YT.Player(holder, { videoId: id, host: 'https://www.youtube-nocookie.com', width: '100%', height: '100%', playerVars: { rel: 0, playsinline: 1, controls: 0, fs: 0, disablekb: 1, iv_load_policy: 3 },
        events: { onReady: function () { pp.style.display = 'inline-block'; if (go) { try { st.player.playVideo(); } catch (e) {} } }, onStateChange: function (e) {
          pp.textContent = e.data === 1 ? '\u275a\u275a  Pause' : e.data === 0 ? '\u21bb  Hear it again' : '\u25b6  Play the song';
          // YouTube asks that its player is never hidden or covered: only when the song has ended is the player closed and our own card shown in its place
          if (e.data === 0) { var old = st.player; st.player = null; st.ended = true; setTimeout(function () { try { old.destroy(); } catch (e2) {} Array.prototype.slice.call(box.childNodes).forEach(function (n) { if (n !== card) box.removeChild(n); }); cardT.textContent = 'The song is finished.'; card.style.display = 'flex'; }, 0); } } } });
    };
    pp.onclick = function () { try { if (st.ended) { st.ended = false; make(true); return; } if (st.player.getPlayerState() === 1) st.player.pauseVideo(); else st.player.playVideo(); } catch (e) {} };
    var rowB = el('div', ''); rowB.appendChild(pp); rowB.appendChild(c); vid.appendChild(box); vid.appendChild(rowB);
    ytApi().then(function (ok) { if (!st.open) return; if (!ok) { ytWait = null; st.open = false; offlineCard(null, true); return; } box.removeChild(holder); make(false); });
  }
  var arr = document.createElement('div');
  arr.style.cssText = who.style.cssText + ';width:min(calc(94vw / var(--cz,1)),660px);z-index:4'; arr.style.display = 'none'; document.body.appendChild(arr);
  function closeArrival() { S.arrOpen = false; arr.style.display = 'none'; stopBadgePop(); hush(); var f = S.arrThen; S.arrThen = null; if (f) f(); }
  function showArrival(k, then) {
    var p = PLACE[k], lines = [p.say]; S.arrOpen = true; S.arrThen = then || null; hush(); arr.innerHTML = ''; arr.style.display = 'block'; arr.scrollTop = 0;
    var top = el('div', 'display:flex;align-items:center;justify-content:center;gap:16px;margin-bottom:6px');
    var pic = el('img', 'width:104px;height:auto;flex:none'); pic.src = 'places/' + p.id + '.png'; pic.alt = ''; top.appendChild(pic);
    top.appendChild(el('div', 'font:800 33px "Baloo 2",Verdana,sans-serif;color:#05625e', p.name)); arr.appendChild(top);
    var t = el('div', 'font-size:19px;line-height:1.42;text-align:left;background:#fff7e3;border-left:6px solid #fab82c;border-radius:0 14px 14px 0;padding:9px 16px;margin:4px 0 8px', p.say); t.id = 'arr-say'; arr.appendChild(t);
    if (p.full) { var bl = 'You earned the ' + p.value + ' badge!'; lines.push(bl); var br = el('div', 'display:flex;align-items:center;justify-content:center;gap:56px;margin:30px 0 26px;position:relative;z-index:2'), bi = badgeImg(k, 100, true), bw = el('div', 'position:relative;width:100px;height:100px;flex:none'); bi.style.margin = '0'; bw.appendChild(bi); br.appendChild(bw);
      var bt = el('div', 'font:800 23px "Baloo 2",Verdana,sans-serif;color:#05625e;line-height:1.2;text-align:left', bl); bt.id = 'arr-badge'; br.appendChild(bt); arr.appendChild(br); badgePop(bw, bi, k); }
    else arr.appendChild(el('div', 'font-size:17px;margin:6px 0', 'The stories of this road are still to come. Its badge is waiting for you.'));
    var rw = p.full ? rewOf(ME, k) : null;
    if (rw && rw.t && !rw.g) { lines.push(REWARD); lines.push({ own: rw.t }); // a grown-up promised a reward for this badge
      var rb = el('div', 'background:#fff3c9;border:3px dashed #fab82c;border-radius:14px;padding:7px 14px;margin:6px 0'); rb.id = 'arr-reward';
      rb.appendChild(el('div', 'font:800 19px/1.3 "Baloo 2",Verdana,sans-serif;color:#05625e', '\ud83c\udf81  ' + REWARD)); rb.appendChild(el('div', 'font:700 21px/1.3 "Baloo 2",Verdana,sans-serif;word-break:break-word', rw.t)); arr.appendChild(rb); }
    // the buttons stay in view, however long the words above them are
    arr.appendChild(el('div', 'height:16px')); // room for the row of buttons, which sits a little higher than its place in the page
    var foot = el('div', 'position:sticky;bottom:0;margin:0 -24px -22px;padding:6px 24px 10px;background:#fcefd7;border-radius:0 0 22px 22px'), row = el('div', 'display:flex;flex-wrap:wrap;align-items:center;justify-content:center');
    if (p.songs.length) { var sb = el('button', BTN2 + ';font-size:20px;min-height:62px', '\u266a  Listen to the song'); sb.id = 'arr-song';
      sb.onclick = function () { hush(); arr.style.display = 'none'; showSong(p.songs[0], function () { if (S.arrOpen) arr.style.display = 'block'; }); }; row.appendChild(sb);
      if (ME) { if (!ME.heard) ME.heard = {}; ME.heard[p.songs[0]] = 1; savePlayers(); } }
    var go = el('button', BTNCSS + ';font-size:24px;min-height:62px;min-width:220px', '\u25b6  Go on'); go.id = 'arr-go'; go.onclick = closeArrival; row.appendChild(go); foot.appendChild(row);
    var again = el('button', LINK + ';padding:6px 10px', 'Hear it again'); again.id = 'arr-hear'; again.onclick = function () { speak(lines); }; foot.appendChild(again); arr.appendChild(foot);
    speak(lines);
  }
  // a further song of a place opens along the road to it: the child is told once, on the map
  function showSongNews(k, j) {
    var p = PLACE[k]; S.arrOpen = true; S.arrThen = null; hush(); stopBadgePop(); arr.innerHTML = ''; arr.style.display = 'block'; arr.scrollTop = 0;
    arr.appendChild(el('div', 'font:800 32px "Baloo 2",Verdana,sans-serif;color:#05625e;margin-bottom:6px', 'A new song!'));
    arr.appendChild(el('div', 'font-size:19px;line-height:1.45;margin-bottom:12px', 'You opened a new song on the road to ' + p.name + '. It is kept in "My journey".'));
    var sb = el('button', BTNCSS + ';display:block;width:min(100%,340px);margin:8px auto;font-size:22px;min-height:60px', '\u266a  Listen to the song'); sb.id = 'arr-song';
    sb.onclick = function () { hush(); arr.style.display = 'none'; showSong(p.songs[j], function () { if (S.arrOpen) arr.style.display = 'block'; }); }; arr.appendChild(sb);
    var go = el('button', BTN2 + ';display:block;width:min(100%,340px);margin:8px auto;font-size:20px', 'Later'); go.id = 'arr-go'; go.onclick = closeArrival; arr.appendChild(go);
    speak('You opened a new song!');
  }
  function newSong() { if (!ME) return null; if (!ME.heard) ME.heard = {}; var hit = null;
    PLACE.forEach(function (p, k) { p.songs.forEach(function (id, j) { if (!hit && j > 0 && !ME.heard[id] && songOpen(k, j)) hit = [k, j]; }); });
    if (hit) { ME.heard[PLACE[hit[0]].songs[hit[1]]] = 1; savePlayers(); } return hit; }
  // "My journey": the badges, the songs and the stories the child has gathered, each group under its place
  var jrn = document.createElement('div');
  jrn.style.cssText = who.style.cssText + ';width:min(calc(96vw / var(--cz,1)),780px);z-index:4'; jrn.style.display = 'none'; document.body.appendChild(jrn);
  function closeJourney() { S.jrnOpen = false; jrn.style.display = 'none'; hush(); }
  function showJourney() {
    S.jrnOpen = true; hush(); jrn.innerHTML = ''; jrn.style.display = 'block'; jrn.scrollTop = 0;
    var back = function () { if (S.jrnOpen) jrn.style.display = 'block'; }, H2 = 'font:800 23px "Baloo 2",Verdana,sans-serif;color:#05625e;margin:16px 0 4px', GRP = 'font:700 15px "Baloo 2",Verdana,sans-serif;color:#05625e;text-align:left;margin:8px 4px 0', k, any;
    jrn.appendChild(el('div', 'font:800 31px "Baloo 2",Verdana,sans-serif;color:#05625e', 'My journey'));
    jrn.appendChild(el('div', 'font-size:17px;margin-bottom:6px', badges() + ' of ' + PLACE.length + ' badges'));
    var grid = el('div', 'display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:10px 6px;margin:8px 0'); grid.id = 'jrn-badges';
    PLACE.forEach(function (p, i) { var on = hasBadge(i), cell = el('div', 'position:relative'), rw = on ? rewOf(ME, i) : null; cell.className = on ? 'jrn-on' : 'jrn-off'; cell.appendChild(badgeImg(i, 96, on));
      if (rw && rw.g) { // the reward was given: a gold ribbon on the badge
        [[-16, 6], [16, -6]].forEach(function (q) { cell.appendChild(el('div', 'position:absolute;top:24px;left:calc(50% + ' + (36 + q[1]) + 'px);width:9px;height:20px;background:#e08a1a;border-radius:0 0 3px 3px;transform:rotate(' + q[0] + 'deg)')); });
        var rib = el('div', 'position:absolute;top:-2px;left:calc(50% + 22px);width:34px;height:34px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff3b0,#f5b21a 60%,#c77f00);border:2px solid #fff8dc;box-shadow:0 2px 5px rgba(0,0,0,.3);color:#7a4a00;font:800 19px/34px "Baloo 2",Verdana,sans-serif;text-align:center', '\u2605'); rib.className = 'jrn-ribbon'; rib.title = 'Reward given'; cell.appendChild(rib); }
      cell.appendChild(el('div', 'font:800 17px "Baloo 2",Verdana,sans-serif;line-height:1.15;color:' + (on ? '#05625e' : '#8b8676'), p.value)); cell.appendChild(el('div', 'font-size:14px;line-height:1.15;color:' + (on ? '#12403d' : '#8b8676'), p.name));
      if (rw && rw.t && !rw.g) { var wt = el('div', 'font:700 13px/1.2 "Baloo 2",Verdana,sans-serif;color:#b86e00;margin-top:3px;word-break:break-word', '\ud83c\udf81 ' + rw.t); wt.className = 'jrn-reward'; cell.appendChild(wt); }
      grid.appendChild(cell); });
    jrn.appendChild(grid);
    jrn.appendChild(el('div', H2, 'My songs')); any = false;
    PLACE.forEach(function (p, i) { var open = []; p.songs.forEach(function (id, j) { if (songOpen(i, j)) open.push(j); }); if (!open.length) return; any = true;
      jrn.appendChild(el('div', GRP, p.name)); var row = el('div', 'text-align:left');
      open.forEach(function (j) { var b = el('button', BTN2 + ';font-size:18px', '\u266a  ' + songName(i, j)); b.className = 'jrn-song'; b.onclick = function () { hush(); jrn.style.display = 'none'; showSong(p.songs[j], back); }; row.appendChild(b); }); jrn.appendChild(row); });
    if (!any) jrn.appendChild(el('div', 'font-size:17px', 'A song opens when you reach its place.'));
    jrn.appendChild(el('div', H2, 'My stories')); any = false;
    PLACE.forEach(function (p, i) { var ls = LAND.filter(function (l) { return l.sg === i; }); if (!ls.length) return;
      jrn.appendChild(el('div', GRP, 'The road to ' + p.name)); var row = el('div', 'text-align:left');
      ls.forEach(function (l) { var b;
        if (watched(l.ep)) { any = true; b = el('button', BTN2 + ';font-size:17px', '\u25b6  ' + l.hook); b.className = 'jrn-story'; b.onclick = function () { hush(); jrn.style.display = 'none'; S.vidThen = back; showVideo(l); }; }
        else { b = el('span', 'display:inline-block;margin:5px;padding:8px 12px;border:3px dashed #c9bfa3;border-radius:16px;vertical-align:middle', ''); b.className = 'jrn-wait'; var im = el('img', 'width:26px;height:auto;display:block;filter:grayscale(1);opacity:.5'); im.src = 'lantern_off.png'; im.alt = 'A story still to come'; b.appendChild(im); }
        row.appendChild(b); }); jrn.appendChild(row); });
    if (!any) jrn.appendChild(el('div', 'font-size:17px;margin-top:6px', 'A story you have watched is kept here, so you can watch it again.'));
    var c = el('button', BTNCSS + ';display:block;width:min(100%,340px);margin:18px auto 4px;font-size:22px;min-height:60px', 'Back to the map'); c.id = 'jrn-close'; c.onclick = closeJourney; jrn.appendChild(c);
    speak('My journey. Here are your badges, your songs and your stories.');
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
    S.landWin = S.t; sfxLit(4); goMap('land');
  }
  function inBtn(b, x, y) { return Math.hypot(x - b[0], y - b[1]) <= b[2] + 6; }
  function pointer(e) {
    var q0 = e.fake || evXY(e), x = q0[0], y = q0[1];
    audio(); if (AC && AC.state === 'suspended') AC.resume();
    if (S.arrOpen || S.jrnOpen) return; // a page about a place, or "My journey", is open over the map
    if (S.screen === 'title') { var tl = tpLL(); if (inBox(BEGIN, x, y)) showWho(); else if (onLL(x, y, tl.x, tl.y, tl.k)) { S.llKick = S.t; S.llSpin = S.t; sfxGiggle(); } return; }
    if (S.screen === 'who') return;
    if (S.screen === 'finale') { if (S.t - S.finT > 7) goMap('quiet'); return; }
    if (S.screen === 'story') {
      var cl = LAND[S.card];
      if (inBox(UI.back, x, y)) { goMap('quiet'); return; }
      if (inBtn(BTN.sound, x, y)) { speak(S.lastSaid, true); return; }
      if (cl.puzzle) for (var mi = 0; mi < 3; mi++) if (inBox(UI.modes[mi], x, y)) {
        if (S.mode !== mi) { S.mode = mi; if (ME) { ME.mode[cl.ep] = mi; savePlayers(); } if (S.resume && S.resume.land === S.card) S.resume = null; sfxLit(mi); speak(MODES[mi]); }
        return; }
      cardPlace(cl);
      var act = inBox(UI.play, x, y) ? cardNext(cl) : inBox(UI.watch, x, y) ? 'watch' : inBox(UI.quiz, x, y) ? 'quiz' : UI.games.some(function (q) { return inBox(q, x, y); }) ? 'play' : '';
      if (act === 'watch') { showVideo(cl); return; }
      if (act === 'quiz') { if (watched(cl.ep) && window.QUIZ && window.QUIZ[cl.ep] && window.QUIZ[cl.ep].length) showQuiz(cl); else { news('Watch the story first, then the questions open.'); tone(300, 0, 0.15, 0.1); } return; }
      if (act === 'play') {
        if (cl.puzzle) {
          var st0 = placeIn(S.card), lastI = LANDS[cl.p].tiers[0].length - 1;
          if (st0 >= lastI && !ready(cl.ep)) { news(watched(cl.ep) ? 'Answer the questions to open the last game.' : 'Watch the story to open the last game.'); tone(300, 0, 0.15, 0.1); return; }
          S.resume = null; S.screen = 'play'; loadLevel(st0, S.card); sfxLit(3); }
        else if (!ready(cl.ep)) { news(watched(cl.ep) ? 'Answer the questions, then the light travels on.' : 'Watch the story first, then the light travels on.'); tone(300, 0, 0.15, 0.1); }
        else { S.done[S.card] = true; if (ME) { ME.done[cl.ep] = true; savePlayers(); } sfxWin(); goMap('land'); }
      }
      return;
    }
    if (S.screen === 'map') {
      if (S.cele) { if (S.cele.phase === 'lit' && S.t - S.cele.t0 > 2.4) celeNext(); return; }
      if (S.whoBtn && x >= S.whoBtn[0] && x <= S.whoBtn[0] + S.whoBtn[2] && y >= S.whoBtn[1] - 6 && y <= S.whoBtn[1] + S.whoBtn[3] + 6) { showWho(); return; }
      if (S.jrnBtn && x >= S.jrnBtn[0] && x <= S.jrnBtn[0] + S.jrnBtn[2] && y >= S.jrnBtn[1] - 5 && y <= S.jrnBtn[1] + S.jrnBtn[3] + 5) { sfxTurn(); showJourney(); return; }
      if (inBtn(ZOOM, x, y)) { if (S.view === 'all') openRoad(roadNow()); else { S.view = 'all'; camHome(true); } sfxTurn(); return; }
      if (S.view === 'all') { // the whole journey: the name of a place, with the lanterns of its road, opens that road. The pictures of the places are scenery.
        var hit = -1; PLACE.forEach(function (p, k) { var b = p.lb; if (b && x >= b[0] - 6 && x <= b[0] + b[2] + 6 && y >= b[1] - 6 && y <= b[1] + b[3] + 6) hit = k; });
        if (hit >= 0) { if (PLACE[hit].n) { openRoad(hit); sfxTurn(); } else { S.mapMsg = SOON2; S.mapMsgT = S.t; if (audio()) tone(300, 0, 0.15, 0.1); speak(SOON2); } }
        return; }
      if (S.rdPrev && inBox(S.rdPrev, x, y)) { openRoad(S.road - 1); sfxTurn(); return; }
      if (S.rdNext && inBox(S.rdNext, x, y)) { openRoad(S.road + 1); sfxTurn(); return; }
      // on a road only its story lanterns can be tapped
      var pick = -1, pd = 34 * F + 8;
      LAND.forEach(function (l, i) { var c = stopXY(i); if (!c) return; var open = i === 0 || S.done[i - 1] || S.done[i], d = Math.hypot(x - c[0], y - c[1]); if (open && d < pd) { pd = d; pick = i; } });
      if (pick < 0) { var cur = S.done.indexOf(false); if (cur >= 0 && S.labelBox && inBox(S.labelBox, x, y)) pick = cur; } // the label is tappable too
      if (pick >= 0) { S.lockTip = null; S.screen = 'story'; S.card = pick; S.cardT = S.t; S.cardNews = ''; sfxLit(2); var pl = LAND[pick]; S.mode = (ME && ME.mode[pl.ep]) || 0; S.tryM = null;
        speak([pl.hook, storyLine(pl)]); }
      if (pick < 0) { var lk = -1, ld = 30 * F + 6; LAND.forEach(function (l, i) { var c = stopXY(i); if (!c) return; var open = i === 0 || S.done[i - 1] || S.done[i], d = Math.hypot(x - c[0], y - c[1]); if (!open && d < ld) { ld = d; lk = i; } });
        if (lk >= 0) { S.lockTip = { i: lk, t: S.t }; S.mapMsg = LOCKED; S.mapMsgT = S.t; if (audio()) tone(300, 0, 0.15, 0.1); speak(LOCKED); return; } } // a locked story says its name, and what to do first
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
    if (S.earnOpen || S.pauseOpen) return;
    if (inBtn(BTN.sound, x, y)) { S.sound = !S.sound; store('jol-sound', S.sound ? '1' : '0'); if (master) master.gain.value = S.sound ? 0.9 : 0; if (!S.sound) hush(); return; }
    if (inBtn(BTN.say, x, y)) { S.msgT = S.t; speak(S.lastSaid, true); return; }
    if (inBtn(BTN.restart, x, y)) { var keepD = S.d; loadLevel(S.li); sfxTurn(); return; }
    if (inBox(UI.back, x, y) && !S.won) { if (S.warm) { endWarm(); return; } showPause('leave'); return; }
    if (S.won) {
      if (S.t - S.wonT > 1.7) {
        // the child chooses what comes next: the same game one level harder, or the next game (a tap anywhere else goes on, too)
        if (!S.warm && S.winBtn && S.winBtn.harder && inBox(S.winBtn.harder, x, y)) { S.tryM = Math.min(2, modeNow() + 1); sfxLit(S.tryM + 1); speak(MODES[S.tryM]); loadLevel(S.li); return; }
        S.tryM = null;
        if (S.li + 1 < S.levels.length) {
          // one soft gate: the last game of a story opens once its video has been watched and its questions answered
          if (S.warm) { endWarm(); return; }
          if (S.li + 1 === S.levels.length - 1 && !ready(S.L.ep)) { S.resume = { land: S.land, li: S.li + 1 }; S.screen = 'story'; S.card = S.land; S.cardT = S.t; stopMusic(); var wl = S.L; if (watched(wl.ep)) { news('One game left! Answer the questions to open it.'); showQuiz(wl); } else { S.cardNews = 'Story time! Then the questions, and one last game.'; S.cardNewsT = S.t; showVideo(wl); } }
          else loadLevel(S.li + 1);
        } else if (S.warm) endWarm(); else { S.newLantern = finishLand(); startMemory(); } }
      return;
    }
    if (G2[S.type]) { if (inBtn(BTN.hint, x, y)) { if (S.hintsLeft <= 0) { say('No more hints here. You can do it!'); return; } S.hintsLeft--; S.hintsUsed++; G2[S.type].hint(); tone(660, 0, 0.3, 0.1); return; } G2[S.type].tap(x, y); return; }
    if (inBtn(BTN.hint, x, y) && S.type === 'R') { say('Follow the sparks!'); return; }
    if (inBtn(BTN.hint, x, y) && S.type === 'P') { if (S.hintsLeft <= 0) { say('No more hints here. You can do it!'); return; } S.hintsLeft--; S.hintsUsed++; pathHint(); tone(660, 0, 0.3, 0.1); return; }
    if (inBtn(BTN.hint, x, y) && (S.type === 'C' || S.type === 'W')) { if (S.hintsLeft <= 0) { say('No more hints here. You can do it!'); return; } S.hintsLeft--; S.hintsUsed++; if (S.type === 'C') courtHint(); else windowHint(); tone(660, 0, 0.3, 0.1); return; }
    if (S.type === 'P') { pathTap(x, y); return; }
    if (S.type === 'C') { courtTap(x, y); return; }
    if (S.type === 'W') { windowDown(x, y); return; }
    if (S.type === 'R') { raceTap(x, y); return; }
    if (inBtn(BTN.hint, x, y)) { if (S.hintsLeft <= 0) { say('No more hints here. You can do it!'); return; } S.hintsLeft--; S.hintsUsed++; var sol = solve(S.level, S.orient); for (var k = 0; k < sol.orient.length; k++) if (sol.orient[k] !== S.orient[k]) { S.hint = k; S.hintT = S.t; break; } say('Try the glowing mirror.'); tone(660, 0, 0.3, 0.1); return; }
    var sp0 = cellXY(-0.9, S.level.src); if (onLL(x, y, sp0[0] + 6, sp0[1], llSize())) { S.llKick = S.t; S.llSpin = S.t; sfxGiggle(); burst(sp0[0], sp0[1], 16, '255,225,150', 110); say(['You can do it!', 'I love the light!', 'Look where the light turns.', 'Hee hee! That tickles.'][Math.floor(Math.random() * 4)]); return; }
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
  function evXY(e) { setMode(); var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * VH / r.height - YO]; }
  cv.addEventListener('pointermove', function (e) { if (S.screen === 'play' && G2[S.type] && G2[S.type].move) { var q0 = evXY(e); G2[S.type].move(q0[0], q0[1]); return; } if (S.screen === 'play' && S.type === 'W' && S.wq && S.wq.drag) { var q = evXY(e); windowMove(q[0], q[1]); return; } if (!S.drag || S.screen !== 'map') return; var q1 = evXY(e), x = q1[0], y = q1[1]; camTo(S.drag.cx - (x - S.drag.x) / CAM.z, S.drag.cy - (y - S.drag.y) / CAM.z, CT.z); });
  window.addEventListener('pointerup', function (e) { S.drag = null; if (S.screen === 'play' && G2[S.type] && G2[S.type].up) G2[S.type].up(); if (S.screen === 'play' && S.type === 'W' && S.wq && S.wq.drag) { var q = evXY(e); windowUp(q[0], q[1]); } });
  window.addEventListener('pointercancel', function () { S.drag = null; if (S.wq) S.wq.drag = null; });

  // ---------- drawing helpers ----------
  function glow(c, x, y, r, col, a) { var g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(' + col + ',' + a + ')'); g.addColorStop(1, 'rgba(' + col + ',0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill(); }
  function partial(pts, len) { // points of the path up to length len
    var out = [pts[0]], L = 0;
    for (var i = 1; i < pts.length; i++) { var d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      if (L + d <= len) { out.push(pts[i]); L += d; } else { var f = (len - L) / d; out.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f]); break; } }
    return out;
  }
  function strokePath(c, pts, w, style) { if (pts.length < 2) return; c.lineWidth = w; c.strokeStyle = style; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.stroke(); }
  // a soft-edged stroke made of layered strokes. Safari and iPad do not blur a canvas (ctx.filter is off there), so the glow is built by hand and looks the same everywhere.
  function softAll(c, list, w, b, rgb, A, add, n) { n = n || 6; var a = add ? A / n : 1 - Math.pow(1 - A, 1 / n);
    for (var k = 0; k < n; k++) strokeAll(c, list, Math.max(1.5, w + b * (2 - 3.5 * k / (n - 1))), 'rgba(' + rgb + ',' + a + ')'); }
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
  // Little Light is a small six-sided lantern of brass with a round ball of light inside, who walks on two short legs and lights the other lanterns.
  // The lantern is a painting (ll.png). The face, the arms, the legs and the shine are drawn here, so that Little Light can blink, walk, wave and glow.
  // (x, y) is the middle of the ball of light; the feet stand 61 below it and the ring on top is 104 above it.
  var LLA = { x: null, y: 0, t: -9, ph: 0, mv: -9, dir: 1 }, LLOOK = null;
  // Lottie (lottie.min.js, kept in the game's own folder) plays two animations made by tools/anim/make.mjs: Little Light's walk and the badge that pops in.
  // If it is missing or fails, the game draws Little Light and shows the badge as before.
  var LOT = { walk: null, badge: null, n: 0, pops: 0 };
  (function () { try { if (!window.lottie || !window.JOL_ANIM) return; var o = document.createElement('canvas'); o.width = 480; o.height = 600; // three times the size of the animation, so it stays sharp on a tablet
    var a = window.lottie.loadAnimation({ renderer: 'canvas', loop: false, autoplay: false, animationData: JSON.parse(JSON.stringify(window.JOL_ANIM.walk)), assetsPath: '', rendererSettings: { context: o.getContext('2d'), clearCanvas: true } });
    a.addEventListener('DOMLoaded', function () { LOT.walk = { a: a, o: o }; }); } catch (e) {} })();
  function stopBadgePop() { if (LOT.badge) { try { LOT.badge.destroy(); } catch (e) {} LOT.badge = null; } }
  function badgePop(box, img, k) { // the badge grows in with rings and sparks; the plain picture stays underneath until the animation is ready
    stopBadgePop(); if (CALM || !window.lottie || !window.JOL_ANIM) return;
    try { var d = JSON.parse(JSON.stringify(window.JOL_ANIM.badge)); d.assets[0].p = 'badges/' + PLACE[k].value.toLowerCase() + '.png';
      var h = el('div', 'position:absolute;left:50%;top:50%;width:260px;height:260px;margin:-130px 0 0 -130px;pointer-events:none'); h.id = 'arr-pop'; box.appendChild(h);
      var a = window.lottie.loadAnimation({ container: h, renderer: 'canvas', loop: false, autoplay: true, animationData: d, assetsPath: '', rendererSettings: { clearCanvas: true } });
      a.addEventListener('DOMLoaded', function () { img.style.visibility = 'hidden'; LOT.pops++; }); LOT.badge = a; } catch (e) {} }
  function llSize() { return Math.max(0.7, Math.min(1, CH / 100)); } // a little smaller where the rows of a puzzle are low
  function onLL(px, py, x, y, k) { k = k || 1; return Math.abs(px - x) < 48 * k && py > y - 108 * k && py < y + 66 * k; } // was Little Light touched?
  function llAt(x, y, k, mood, act) { if (S.llLook) LLOOK = [(S.llLook[0] - x) / k, (S.llLook[1] - y) / k]; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); drawLittleLight(0, 0, mood, act); ctx.restore(); LLOOK = null; }
  function llLimb(x0, y0, cx, cy, x1, y1, w) { ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, x1, y1); ctx.strokeStyle = '#2a1a06'; ctx.lineWidth = w + 2.4; ctx.stroke(); ctx.strokeStyle = '#8f6c2a'; ctx.lineWidth = w; ctx.stroke(); ctx.strokeStyle = 'rgba(236,200,116,.5)'; ctx.lineWidth = w * 0.3; ctx.stroke(); }
  function llBall(x, y, rx, ry, c0, c1) { var g = ctx.createRadialGradient(x - rx * 0.3, y - ry * 0.4, 0.5, x, y, rx * 1.1); g.addColorStop(0, c0); g.addColorStop(1, c1); ctx.fillStyle = g; ctx.strokeStyle = '#2a1a06'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 6.283); ctx.fill(); ctx.stroke(); }
  function drawLittleLight(x, y, mood, act) {
    var t = S.t, m = ctx.getTransform ? ctx.getTransform() : { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }, sc = Math.hypot(m.a, m.b) || 1, wx = m.a * x + m.c * y + m.e, wy = m.b * x + m.d * y + m.f, rel = sc / (cv.width / W);
    // the legs step when Little Light has moved since the last picture
    var d = LLA.x === null || t - LLA.t > 0.25 ? 0 : Math.hypot(wx - LLA.x, wy - LLA.y) / sc; if (d > 120) d = 0;
    if (act !== 'still' && d > 0.35) { LLA.mv = t; LLA.ph += Math.min(d, 12) * 0.1; if (Math.abs(wx - LLA.x) > 0.2 * sc) LLA.dir = wx > LLA.x ? 1 : -1; }
    LLA.x = wx; LLA.y = wy; LLA.t = t;
    var run = act === 'run', walk = run ? 1 : Math.max(0, Math.min(1, (0.26 - (t - LLA.mv)) / 0.14)), ph = run ? t * 15 : LLA.ph, dir = run ? 1 : LLA.dir;
    var kick = Math.max(0, 1 - (t - (S.llKick || -9)) / 0.45), spin = Math.max(0, 1 - (t - (S.llSpin || -9)) / 0.7), cheer = mood === 'cheer';
    var sw = 0; if (LOT.walk && walk > 0 && !cheer && kick <= 0 && spin <= 0) { sw = walk; walk = 0; } // walking: the Lottie animation takes over (it fades in and out over the standing pose)
    var up = Math.max(cheer ? 1 : 0, Math.min(1, spin * 2.2), kick * 0.7); // how high the arms are
    var joy = Math.max(cheer ? 1 : 0, spin, kick * 0.6); // Little Light shines more when happy
    var jump = Math.sin(kick * Math.PI) * 13 + (cheer ? Math.abs(Math.sin(t * 5.2)) * 7 : 0), bob = Math.abs(Math.sin(ph)) * 2.4 * walk + Math.sin(t * 2.2) * 1.1 * (1 - walk), fl = 0.94 + 0.06 * Math.sin(t * 3.1);
    shadow(x + 2, y + 61, Math.max(14, 30 - jump * 0.6), Math.max(3, 6.5 - jump * 0.14), Math.max(0.16, 0.4 - jump * 0.012));
    ctx.globalCompositeOperation = 'lighter'; glow(ctx, x, y - 14 - jump, 122, '255,180,70', (0.2 + 0.16 * joy) * fl); glow(ctx, x, y + 54, 58, '255,200,110', 0.12 + 0.08 * joy); ctx.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.translate(x, y - jump);
    ctx.translate(0, 57); ctx.rotate(Math.sin(spin * Math.PI * 3) * 0.15 * spin + Math.sin(ph) * 0.04 * walk); ctx.scale(1 + 0.06 * Math.sin(kick * Math.PI), 1 - 0.05 * Math.sin(kick * Math.PI)); ctx.translate(0, -57);
    if (sw < 1) {
    // two short legs of brass with round feet
    [-1, 1].forEach(function (sd) { var p2 = ph + (sd > 0 ? Math.PI : 0), fx = sd * 13 + dir * Math.sin(p2) * 7 * walk, lift = Math.max(0, Math.cos(p2)) * 6 * walk;
      llLimb(sd * 12, 35 - bob, (sd * 12 + fx) / 2 + dir * 2.5 * walk + sd * 1.5, 47 - lift * 0.4, fx, 54 - lift, 4.2);
      llBall(fx + (walk > 0.3 ? dir : sd) * 4, 57 - lift, 9.2, 5.4, '#b08a42', '#5a3d15'); });
    // two thin arms of brass that end in round knobs
    [-1, 1].forEach(function (sd) { var p2 = ph + (sd > 0 ? 0 : Math.PI), dx = sd * 47 + dir * Math.sin(p2) * 5 * walk + Math.sin(t * 1.7 + sd) * 1.2, dy = 27 - bob - Math.abs(Math.sin(p2)) * 2 * walk, ux = sd * 52 + Math.sin(t * 9 + sd * 1.3) * 3, uy = -32 - bob + Math.cos(t * 9 + sd) * 3;
      var hx = dx + (ux - dx) * up, hy = dy + (uy - dy) * up;
      llLimb(sd * 33, 4 - bob, sd * (50 + 9 * up), 10 - bob - 14 * up, hx, hy, 3.4); llBall(hx, hy, 5.2, 5.2, '#f5d98c', '#a2762a'); });
    // the lantern
    if (IMG.ll.ok) ctx.drawImage(IMG.ll, -41.9, -104.1 - bob, 84, 145.3);
    else { var g0 = ctx.createRadialGradient(-4, -4 - bob, 2, 0, -bob, 18); g0.addColorStop(0, '#fffef4'); g0.addColorStop(0.6, '#ffe9a6'); g0.addColorStop(1, '#f2ae48'); ctx.fillStyle = g0; ctx.beginPath(); ctx.arc(0, -bob, 17, 0, 6.283); ctx.fill(); }
    // the face on the ball of light: two dot eyes and a smile
    var fs = Math.max(1, Math.min(1.4, 0.72 / rel)), lx = 0, ly = 0; if (LLOOK && (kick > 0 || LLOOK[2])) { var dd = Math.hypot(LLOOK[0], LLOOK[1]) || 1; lx = LLOOK[0] / dd * 2; ly = LLOOK[1] / dd * 1.6; }
    ctx.save(); ctx.translate(0, -bob); ctx.scale(fs, fs);
    var blink = (t % 4.2) < 0.12; ctx.fillStyle = '#4e2e0c'; ctx.strokeStyle = '#4e2e0c'; ctx.lineWidth = 2.1; ctx.lineCap = 'round';
    if (cheer || blink || spin > 0) { [-7, 7].forEach(function (ex) { ctx.beginPath(); ctx.arc(ex, -1.5, 2.9, Math.PI, 0); ctx.stroke(); }); }
    else { ctx.beginPath(); ctx.arc(-7 + lx, -2.5 + ly, 2.5, 0, 6.283); ctx.arc(7 + lx, -2.5 + ly, 2.5, 0, 6.283); ctx.fill(); }
    ctx.beginPath(); ctx.arc(0, cheer || spin > 0 ? -1 : 0, cheer || spin > 0 ? 7.2 : 5.8, 0.17 * Math.PI, 0.83 * Math.PI); ctx.stroke();
    ctx.restore();
    }
    if (sw > 0) { try { var fr = (((ph / 6.2832) % 1) + 1) % 1 * 24; LOT.walk.a.goToAndStop(fr, true); ctx.save(); ctx.globalAlpha *= sw; ctx.scale(dir, 1); ctx.drawImage(LOT.walk.o, -80, -116, 160, 200); ctx.restore(); LOT.n++; } catch (e) { LOT.walk = null; } }
    // the shine: from the ball of light, and up through the small openings of the dome
    ctx.globalCompositeOperation = 'lighter'; glow(ctx, 0, -bob, 30, '255,236,170', (0.2 + 0.3 * joy) * fl); glow(ctx, 0, -74 - bob, 36, '255,214,130', (0.12 + 0.42 * joy) * fl);
    if (joy > 0.05) { glow(ctx, 0, -96 - bob, 60, '255,220,140', 0.2 * joy * fl);
      for (var i = 0; i < 7; i++) { var u = (t * 0.9 + i / 7) % 1, sx = (i - 3) * 8.5 + Math.sin(t * 2 + i * 1.7) * 3, sy = -80 - bob - u * 50, r1 = 4.2 * (1 - u * 0.5); ctx.fillStyle = 'rgba(255,236,170,' + joy * (1 - u) * 0.9 + ')'; ctx.beginPath(); for (var q = 0; q < 8; q++) { var rr = q % 2 ? r1 * 0.36 : r1, an = q * Math.PI / 4; ctx.lineTo(sx + Math.cos(an) * rr, sy + Math.sin(an) * rr); } ctx.closePath(); ctx.fill(); } }
    ctx.globalCompositeOperation = 'source-over';
    ctx.restore();
  }
  function plain(s, x, y, size, col) { ctx.font = 'bold ' + size + 'px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(s, x, y); } // crisp, with no shadow: for numbers on the story lanterns
  function text(s, x, y, size, col, align, bold) { size = fz(size); ctx.font = (bold ? (bold === 8 ? '800 ' : '700 ') : '500 ') + size + 'px ' + FONT; ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillText(s, x + 1.5, y + 2); ctx.fillStyle = col; ctx.fillText(s, x, y); }
  function button(b, icon, on) { ctx.save(); ctx.translate(b[0], b[1]); ctx.scale(b[2] / 30, b[2] / 30); button0([0, 0, 30], icon, on); ctx.restore(); }
  function button0(b, icon, on) { ctx.fillStyle = 'rgba(5,56,54,.9)'; ctx.beginPath(); ctx.arc(b[0], b[1], b[2], 0, 6.283); ctx.fill(); ctx.strokeStyle = 'rgba(250,184,44,.95)'; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.strokeStyle = ctx.fillStyle = '#ffe2a0'; ctx.lineWidth = 3; ctx.lineCap = 'round'; var x = b[0], y = b[1];
    if (icon === 'restart') { ctx.beginPath(); ctx.arc(x, y, 11, -1.2, 3.6); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + 1, y - 17); ctx.lineTo(x + 10, y - 11); ctx.lineTo(x + 1, y - 5); ctx.fill(); }
    if (icon === 'say') { ctx.lineWidth = 2.5; roundRect(x - 13, y - 11, 26, 18, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - 6, y + 7); ctx.lineTo(x - 9, y + 14); ctx.lineTo(x + 1, y + 7); ctx.fill(); ctx.beginPath(); ctx.arc(x - 6, y - 2, 1.8, 0, 6.283); ctx.arc(x, y - 2, 1.8, 0, 6.283); ctx.arc(x + 6, y - 2, 1.8, 0, 6.283); ctx.fill(); }
    if (icon === 'hint') { ctx.beginPath(); ctx.arc(x, y - 3, 8, 0, 6.283); ctx.fill(); ctx.fillRect(x - 4, y + 6, 8, 5); }
    if (icon === 'sound') { ctx.beginPath(); ctx.moveTo(x - 11, y - 4); ctx.lineTo(x - 5, y - 4); ctx.lineTo(x + 2, y - 11); ctx.lineTo(x + 2, y + 11); ctx.lineTo(x - 5, y + 4); ctx.lineTo(x - 11, y + 4); ctx.closePath(); ctx.fill();
      if (on) { ctx.beginPath(); ctx.arc(x + 3, y, 8, -0.8, 0.8); ctx.stroke(); } else { ctx.beginPath(); ctx.moveTo(x + 6, y - 6); ctx.lineTo(x + 14, y + 6); ctx.moveTo(x + 14, y - 6); ctx.lineTo(x + 6, y + 6); ctx.stroke(); } } }

  // ---------- shared by the three kinds of game ----------
  function drawScene(dt, goal, winE) {
    if (S.L.bgI.ok) ctx.drawImage(S.L.bgI, 0, 0, W, H); else { ctx.fillStyle = '#141a3c'; ctx.fillRect(0, -YO, W, VH); }
    S.mix = (S.mix || 0) + (goal - (S.mix || 0)) * Math.min(1, dt * 2.5);
    if (S.L.litI.ok && S.mix > 0.01) { ctx.globalAlpha = Math.min(1, S.mix); ctx.drawImage(S.L.litI, 0, 0, W, H); ctx.globalAlpha = 1; }
    // when the game is won, the lanterns painted on the poles light up one after another
    S.level.poles.forEach(function (c, i) { var P = POLE[c]; if (S.won && !S.litAt[i] && S.t - S.wonT > 0.3 * i) { S.litAt[i] = true; burst(P[0], P[1], 30, '255,215,120', 140); sfxLit(i); }
      S.litGlow[i] += ((S.litAt[i] ? 1 : 0) - S.litGlow[i]) * Math.min(1, dt * 5); if (!S.won || winE < 1) drawPoleLit(i); });
  }
  function nightOver(a, holes) { // darkness with real holes of light
    dctx.globalCompositeOperation = 'source-over'; dctx.clearRect(0, 0, W, H); dctx.fillStyle = 'rgba(6,8,30,' + Math.max(0, a) + ')'; dctx.fillRect(0, 0, W, H); dctx.globalCompositeOperation = 'destination-out';
    holes();
    S.level.poles.forEach(function (c, i) { var P = POLE[c]; glow(dctx, P[0], P[1], 70 * P[2] + 30, '0,0,0', 0.5); if (S.litGlow[i] > 0.01) glow(dctx, P[0], P[1] + 60, 330 * P[2] * S.litGlow[i] + 60, '0,0,0', 0.95 * S.litGlow[i]); });
    dctx.globalCompositeOperation = 'source-over'; ctx.drawImage(dark, 0, 0, W, H, 0, 0, W, H);
  }
  function winNow() {
    S.won = true; S.wonT = S.t; hush();
    if (ME) { var sk = S.L.ep + '-' + S.li + '-' + modeNow(); S.newStars = Math.max(0, starsNow() - (ME.stars[sk] || 0)); ME.stars[sk] = Math.max(ME.stars[sk] || 0, starsNow()); if (!ME.tut) ME.tut = {}; ME.tut[S.type] = 1; savePlayers(); }
    sfxWin(); speak(S.li + 1 < S.levels.length ? (G2[S.type] ? G2[S.type].won() : S.type === 'P' ? 'Every stone is glowing! Well done.' : S.type === 'C' ? 'The whole courtyard is glowing! Well done.' : S.type === 'W' ? 'The window is whole! Look at the colours of the light.' : 'The lantern is lit! Well done.') : S.L.done);
    for (var q = 0; q < 5; q++) burst(200 + Math.random() * 880, 200 + Math.random() * 300, 30, q % 2 ? '255,230,150' : '160,230,255', 160);
  }
  function lightLine(pts) { ctx.globalCompositeOperation = 'lighter'; var pulse = 0.9 + 0.1 * Math.sin(S.t * 7);
    strokePath(ctx, pts, 30, 'rgba(255,170,60,' + 0.12 * pulse + ')'); strokePath(ctx, pts, 15, 'rgba(255,200,100,' + 0.3 * pulse + ')'); strokePath(ctx, pts, 6, 'rgba(255,240,190,.95)'); strokePath(ctx, pts, 2.4, '#ffffff'); ctx.globalCompositeOperation = 'source-over'; }

  // ---------- the light path: step from stone to stone and light every stone, each one only once (practises planning) ----------
  // Older children get a whole field of stones, not a thin trail: many ways look right, and only planning ahead lights them all.
  function hamPath(cols, rows, R) { // a random path that visits every stone of a cols x rows block once
    var p = [], x, y, i, n, it; for (y = 0; y < rows; y++) for (i = 0; i < cols; i++) p.push([y % 2 ? cols - 1 - i : i, y]); n = p.length;
    for (it = 0; it < n * n * 6; it++) { var head = R() < 0.5, e = head ? p[0] : p[n - 1], sd = Math.floor(R() * 4), j = -1, a, b, t; x = e[0] + [1, -1, 0, 0][sd]; y = e[1] + [0, 0, 1, -1][sd];
      if (x < 0 || x >= cols || y < 0 || y >= rows) continue; for (i = 0; i < n; i++) if (p[i][0] === x && p[i][1] === y) { j = i; break; }
      if (head) { if (j <= 1) continue; a = 0; b = j - 1; } else { if (j >= n - 2) continue; a = j + 1; b = n - 1; }
      while (a < b) { t = p[a]; p[a] = p[b]; p[b] = t; a++; b--; } }
    return p; }
  function fieldWin(cells, trials, seed) { // how often does a child who thinks one step ahead light the whole field at the first try? That is how hard the field is.
    var n = cells.length, R = rnd(seed), win = 0, t, i, adj = cells.map(function (c) { var o = []; cells.forEach(function (e, j) { if (Math.abs(e[0] - c[0]) + Math.abs(e[1] - c[1]) === 1) o.push(j); }); return o; });
    var whole = function (lit, head, left) { if (!left) return true; var st = -1, k, c = 1, seen = [], stack; for (k = 0; k < adj[head].length; k++) if (!lit[adj[head][k]]) { st = adj[head][k]; break; } if (st < 0) return false;
      stack = [st]; seen[st] = true; while (stack.length) { var u = stack.pop(); for (k = 0; k < adj[u].length; k++) { var v = adj[u][k]; if (!lit[v] && !seen[v]) { seen[v] = true; c++; stack.push(v); } } } return c === left; };
    for (t = 0; t < trials; t++) { var lit = [], c = 0, k = 1; for (i = 0; i < n; i++) lit.push(i === 0);
      for (;;) { var nb = adj[c].filter(function (q) { return !lit[q]; }); if (!nb.length) break;
        var ok = nb.filter(function (q) { lit[q] = true; var r = whole(lit, q, n - k - 1); lit[q] = false; return r; }); if (ok.length) nb = ok; c = nb[Math.floor(R() * nb.length)]; lit[c] = true; k++; }
      if (k === n) win++; }
    return win / trials; }
  function makeField(ep, li, f, far) { // f = 1, 2, 3: bigger and trickier
    var R = rnd(9100 + ep * 131 + li * 17 + f * 7), rows = 4, cols = [4, 5, 6][f - 1] + (far >= 12 ? 1 : 0), trimMax = [2, 3, 3][f - 1], goal = [0.42, 0.22, 0.09][f - 1] - (li >= 3 ? 0.03 : 0), best = null, bs = 1e9;
    for (var a = 0; a < 14; a++) { var p = hamPath(cols, rows, R), t0 = Math.floor(R() * (trimMax + 1)), t1 = Math.floor(R() * (trimMax + 1 - t0)), w = p.slice(t0, p.length - t1), sc = Math.abs(fieldWin(w, 120, 77 + a) - goal); if (sc < bs) { bs = sc; best = w; } }
    var x0 = Math.floor((COLS - cols) / 2); return { rows: rows, field: f, cells: best.map(function (c) { return [c[0] + x0, c[1]]; }) }; }
  function makePath(ep, li, d, far) {
    var fl = d - 2 + (group() === 2 ? 1 : 0); if (fl >= 1) return makeField(ep, li, Math.min(3, fl), far); // ages 10 to 12 on every level, and ages 8 to 9 on Hard
    var R = rnd(7001 + ep * 131 + li * 17 + d * 7), rows = d >= 3 ? 4 : 3, n = Math.min(rows * COLS - 6, [7, 9, 11, 14, 17][d] + (li >= 3 ? 2 : 0) + Math.min(2, Math.floor(far / 8))), want = [1, 2, 4, 6, 8][d] + (li >= 3 ? 1 : 0), best = null, bs = 1e9;
    var free = function (c) { return c[0] >= 0 && c[0] < COLS && c[1] >= 0 && c[1] < rows && !this[c[0] + ',' + c[1]]; };
    for (var a = 0; a < 400 && bs > 0; a++) {
      var x = Math.floor(R() * 2), y = Math.floor(R() * rows), used = {}, w = [[x, y]], k; used[x + ',' + y] = 1;
      while (w.length < n) { var nb = [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]].filter(free, used); if (!nb.length) break; var c = nb[Math.floor(R() * nb.length)]; x = c[0]; y = c[1]; used[x + ',' + y] = 1; w.push(c); }
      if (w.length < n) continue;
      // how often must the child choose between two or more stones? That is how hard the path is.
      var idx = {}, ch = 0; for (k = 0; k < n; k++) idx[w[k][0] + ',' + w[k][1]] = k;
      for (k = 0; k < n - 1; k++) { var alt = 0, j; for (var s = 0; s < 4; s++) { j = idx[(w[k][0] + [1, -1, 0, 0][s]) + ',' + (w[k][1] + [0, 0, 1, -1][s])]; if (j !== undefined && j > k + 1) alt++; } if (alt) ch++; }
      var sc = Math.abs(ch - want); if (sc < bs) { bs = sc; best = w; }
    }
    if (!best) { best = []; for (var q = 0; q < Math.min(n, COLS); q++) best.push([q, 1]); } // never happens in practice: a plain row of stones
    return { rows: rows, cells: best };
  }
  function startPath() { var cells = S.level.cells, n = cells.length, p0 = cellXY(cells[0][0], cells[0][1]);
    S.pp = { n: n, trail: [0], lit: cells.map(function (c, i) { return i === 0; }), glow: cells.map(function (c, i) { return i === 0 ? 1 : 0; }), backs: 0, from: 0, hop: -9, dead: 0, deadSaid: false, x: p0[0], y: p0[1],
      adj: cells.map(function (c) { var o = []; cells.forEach(function (e, j) { if (Math.abs(e[0] - c[0]) + Math.abs(e[1] - c[1]) === 1) o.push(j); }); return o; }) }; }
  function pathSolve() { // can every stone still be lit from here? Returns the next stone to step on, or -1 when this way is closed
    var pp = S.pp, lit = pp.lit.slice(), n = pp.n, nodes = 0, first = -1, seen = [], stack = [];
    var whole = function (head, left) { // the dark stones must hang together next to the light, and only one of them may be a dead end
      var st = -1, i, c = 0, ends = 0, hn = pp.adj[head]; for (i = 0; i < hn.length; i++) if (!lit[hn[i]]) { st = hn[i]; break; } if (st < 0) return false;
      for (i = 0; i < n; i++) seen[i] = false; stack.length = 0; stack.push(st); seen[st] = true;
      while (stack.length) { var u = stack.pop(), nb = pp.adj[u], fr = 0; c++; for (i = 0; i < nb.length; i++) { var v = nb[i]; if (!lit[v]) { fr++; if (!seen[v]) { seen[v] = true; stack.push(v); } } } if (fr <= 1 && hn.indexOf(u) < 0 && ++ends > 1) return false; }
      return c === left; };
    var go = function (c, left) { if (!left) return true; if (++nodes > 150000 || !whole(c, left)) return false; var nb = pp.adj[c]; for (var i = 0; i < nb.length; i++) { var q = nb[i]; if (!lit[q]) { lit[q] = true; if (go(q, left - 1)) { first = q; return true; } lit[q] = false; } } return false; };
    S.solveNodes = 0; var r = go(pp.trail[pp.trail.length - 1], pp.n - pp.trail.length); S.solveNodes = nodes; return r ? first : -1; }
  function pathHint(auto) { var pp = S.pp, nx = pathSolve(); S.hintT = S.t;
    if (nx >= 0) { S.hint = nx; say('Try the glowing stone.'); } else if (pp.trail.length > 1) { S.hint = pp.trail[pp.trail.length - 2]; say('This way is closed. Tap the glowing stone to go back.'); } }
  function pathTap(x, y) {
    var pp = S.pp, cells = S.level.cells, best = -1, bd = 0.56, cur = pp.trail[pp.trail.length - 1];
    cells.forEach(function (c, i) { var p = cellXY(c[0], c[1]), d = Math.hypot((p[0] - x) / CELL, (p[1] - y) / CH); if (d < bd) { bd = d; best = i; } });
    if (best < 0) return;
    if (best === cur) { S.llKick = S.t; S.llSpin = S.t; sfxGiggle(); return; }
    if (!pp.lit[best]) {
      if (pp.adj[cur].indexOf(best) < 0) { say('Step to a stone next to me.'); tone(200, 0, 0.14, 0.12, 'triangle'); return; }
      pp.trail.push(best); pp.lit[best] = true; pp.from = cur; pp.hop = S.t; S.moves++; S.lastMoveT = S.t; S.llKick = S.t; S.hint = -1; pp.dead = 0; pp.deadSaid = false;
      sfxChime(pp.trail.length - 2); var p = cellXY(cells[best][0], cells[best][1]); burst(p[0], p[1], 10, '255,225,150', 70); return; }
    // a stone that already glows: go back to it. Going back uses one flame.
    if (S.flames <= 0) { showEarn(); return; }
    S.flames--; pp.backs++; while (pp.trail[pp.trail.length - 1] !== best) pp.lit[pp.trail.pop()] = false;
    pp.from = cur; pp.hop = S.t; S.hint = -1; pp.dead = 0; pp.deadSaid = false; S.lastMoveT = S.t; sfxTurn(); say('Back we go.');
  }
  function drawStone(i, cur) {
    var pp = S.pp, c = S.level.cells[i], p = cellXY(c[0], c[1]), k = depth(p[1]), g = pp.glow[i], rx = 46 * k, ry = rx * (NR === 4 ? 0.5 : 0.54), x = p[0], y = p[1] + 6, pu = 0.5 + 0.5 * Math.sin(S.t * 3.2 + i);
    shadow(x + 4, y + ry * 0.62, rx * 1.04, ry * 0.86, 0.5);
    ctx.fillStyle = g > 0.5 ? '#b57716' : '#272d4a'; ctx.beginPath(); ctx.ellipse(x, y + 7 * k, rx, ry, 0, 0, 6.283); ctx.fill(); // the side of the stone
    var gr = ctx.createLinearGradient(x, y - ry, x, y + ry); if (g > 0.5) { gr.addColorStop(0, '#fff6cc'); gr.addColorStop(1, '#f2b23c'); } else { gr.addColorStop(0, '#8792b6'); gr.addColorStop(1, '#49527a'); }
    ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 6.283); ctx.fill(); ctx.strokeStyle = g > 0.5 ? 'rgba(255,252,230,.95)' : 'rgba(222,231,255,.7)'; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.strokeStyle = g > 0.5 ? 'rgba(190,120,20,.55)' : 'rgba(30,36,70,.5)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(x, y, rx * 0.62, ry * 0.62, 0, 0, 6.283); ctx.stroke();
    if (g > 0.05) { ctx.globalCompositeOperation = 'lighter'; glow(ctx, x, y, rx * 1.9, '255,180,70', 0.3 * g); glow(ctx, x, y, rx * 0.8, '255,235,170', 0.35 * g); ctx.globalCompositeOperation = 'source-over'; }
    // the stones Little Light can step on next wait with a soft ring
    if (!S.won && !pp.lit[i] && pp.adj[cur].indexOf(i) >= 0) { ctx.strokeStyle = 'rgba(214,230,255,' + (0.35 + 0.4 * pu) + ')'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(x, y, rx + 6 + 4 * pu, ry + 4 + 3 * pu, 0, 0, 6.283); ctx.stroke(); }
    if (S.hint === i && S.t - S.hintT < 6) { ctx.strokeStyle = 'rgba(255,226,140,' + (0.5 + 0.5 * pu) + ')'; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.ellipse(x, y, rx + 10 + 6 * pu, ry + 7 + 4 * pu, 0, 0, 6.283); ctx.stroke(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, x, y, rx * 1.6, '255,214,120', 0.25 + 0.2 * pu); ctx.globalCompositeOperation = 'source-over'; }
  }
  function framePath(dt) {
    var pp = S.pp, cells = S.level.cells, n = pp.n, cur = pp.trail[pp.trail.length - 1], frac = (pp.trail.length - 1) / (n - 1), winE = S.won ? Math.min(1, (S.t - S.wonT) / 1.6) : 0, i;
    var ctr = function (j) { var p = cellXY(cells[j][0], cells[j][1]); return [p[0], p[1] + 6]; };
    // Little Light hops from stone to stone
    var ht = Math.min(1, (S.t - pp.hop) / 0.24), he = ht * ht * (3 - 2 * ht), a = ctr(pp.from), b = ctr(cur); pp.x = a[0] + (b[0] - a[0]) * he; pp.y = a[1] + (b[1] - a[1]) * he - Math.sin(Math.PI * ht) * 30;
    for (i = 0; i < n; i++) pp.glow[i] += ((pp.lit[i] && (i !== cur || ht > 0.6) ? 1 : 0) - pp.glow[i]) * Math.min(1, dt * 9);
    if (!S.won && pp.trail.length === n && ht >= 1) winNow();
    if (!S.won && !S.earnOpen && pp.trail.length < n) {
      var open = pp.adj[cur].some(function (j) { return !pp.lit[j]; });
      if (!open) { if (!pp.dead) pp.dead = S.t; if (S.t - pp.dead > 0.9 && !pp.deadSaid) { pp.deadSaid = true; if (S.flames <= 0) showEarn(); else { S.hint = pp.trail[pp.trail.length - 2]; S.hintT = S.t; say('No way on from here. Tap a glowing stone to go back.'); } } }
      else if (S.d <= 1 && S.t - S.lastMoveT > 16) { pathHint(true); S.lastMoveT = S.t; } // younger players get a gentle hint by itself when they have been stuck for a while
    }
    drawScene(dt, S.won ? 1 : frac * 0.3, winE);
    nightOver((0.64 - 0.3 * frac) * (1 - winE), function () { for (var j = 0; j < n; j++) if (pp.glow[j] > 0.01) { var p = ctr(j); glow(dctx, p[0], p[1], 125, '0,0,0', 0.8 * pp.glow[j]); } glow(dctx, pp.x, pp.y - 30, 190, '0,0,0', 0.92); });
    S.level.poles.forEach(function (c, j) { drawPoleFx(j); });
    var order = cells.map(function (c, j) { return j; }).sort(function (p, q) { return cells[p][1] - cells[q][1]; }); order.forEach(function (j) { drawStone(j, cur); });
    // the path of light joins the glowing stones in the order they were lit
    var pts = pp.trail.slice(0, pp.trail.length - 1).map(ctr); pts.push([pp.x, a[1] + (b[1] - a[1]) * he]); if (pts.length > 1) lightLine(pts);
    ctx.globalCompositeOperation = 'lighter'; motes.forEach(function (m) { m.x += Math.sin(S.t * 0.3 + m.p) * 0.25 + 0.12 * m.s; m.y += Math.cos(S.t * 0.25 + m.p) * 0.2 - 0.05; if (m.x > W + 5) m.x = -5; if (m.y < -5) m.y = H + 5; glow(ctx, m.x, m.y, 2.2 * m.s + 1, '255,235,190', 0.10 + 0.25 * frac + 0.1 * Math.sin(S.t * 2 + m.p)); }); ctx.globalCompositeOperation = 'source-over';
    drawParts(dt);
    var ks = (NR === 4 ? 0.8 : 0.92) * depth(pp.y) * 0.66; llAt(pp.x, pp.y - 57 * ks, ks, S.won ? 'cheer' : ''); // Little Light stands on the stone
    if (winE > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,190,90,' + 0.10 * winE + ')'; ctx.fillRect(0, -YO, W, VH); ctx.globalCompositeOperation = 'source-over'; }
    drawHud(0); if (S.won) drawWin();
  }

  // ---------- race the dawn: a quick run along three lanes. Follow the sparks, keep away from the rocks (practises attention and quick choices) ----------
  function makeRace(ep, li, d, far) {
    var R = rnd(9001 + ep * 97 + li * 13 + d * 5), len = 30 + d * 4 + Math.min(8, far), gap = [4, 4, 3, 3, 3][d], two = [0, 0.15, 0.3, 0.45, 0.6][d], lane = 1, rk = [], path = [], sp = [], c = 5, prev = 0, i;
    for (i = 0; i <= len; i++) path.push(1);
    while (c < len - 2) {
      var nl = d >= 3 ? Math.floor(R() * 3) : Math.max(0, Math.min(2, lane + (R() < 0.5 ? -1 : 1)));
      var block = [0, 1, 2].filter(function (l) { return l !== nl; });
      if (R() >= two) block = nl !== lane ? [lane] : [block[Math.floor(R() * 2)]]; // one rock (in the lane the child is running in), or two
      for (i = 0; i < block.length; i++) rk.push([c, block[i], false]);
      for (i = prev + 1; i <= c; i++) path[i] = i === prev + 1 ? lane : (Math.abs(nl - lane) === 2 && i === prev + 2) ? 1 : nl; // the trail of sparks shows the safe way: it changes lane one step after the last rocks, well before the next ones
      lane = nl; prev = c; c += gap + Math.floor(R() * 2);
    }
    for (i = prev + 1; i <= len; i++) path[i] = i > prev + 2 ? 1 : lane; // back to the middle, where the lantern waits
    for (i = 3; i < len; i++) sp.push([i, path[i], false]);
    return { rows: 3, len: len, rk: rk, sp: sp, path: path, speed: [2.1, 2.45, 2.8, 3.25, 3.7][d] + 0.012 * far, need: Math.ceil(sp.length * [0.5, 0.55, 0.6, 0.7, 0.75][d]) };
  }
  function startRace() { var lv = S.level; lv.rk.forEach(function (r) { r[2] = false; }); lv.sp.forEach(function (s) { s[2] = false; });
    S.rc = { pos: -3.4, ly: 1, want: 1, got: 0, bumps: 0, slow: 0, inv: 0, tries: 0, need: lv.need, failT: 0, said: false, wasEarn: false, llx: 0 }; }
  function raceTap(x, y) { var rc = S.rc; if (rc.failT) return; var l = Math.max(0, Math.min(2, Math.floor((y - OY) / CH))); if (l !== rc.want) { rc.want = l; if (audio()) tone(520 + 90 * (2 - l), 0, 0.07, 0.07, 'sine'); } }
  window.addEventListener('keydown', function (e) { if (S.screen !== 'play' || S.type !== 'R' || S.won || !S.rc) return; var k = e.key;
    if (k === 'ArrowUp' || k === 'w' || k === 'W') { S.rc.want = Math.max(0, S.rc.want - 1); e.preventDefault(); } if (k === 'ArrowDown' || k === 's' || k === 'S') { S.rc.want = Math.min(2, S.rc.want + 1); e.preventDefault(); } });
  function frameRace(dt) {
    var lv = S.level, rc = S.rc, prog = Math.max(0, Math.min(1, rc.pos / lv.len)), winE = S.won ? Math.min(1, (S.t - S.wonT) / 1.6) : 0, i;
    var LLX = OX + 1.5 * CELL, laneY = function (l) { return OY + (l + 0.5) * CH; }, colX = function (c) { return OX + (c - rc.pos + 1.5) * CELL; };
    if (rc.wasEarn && !S.earnOpen) rc.inv = S.t + 1.4; rc.wasEarn = !!S.earnOpen;
    if (!S.won && !S.earnOpen && !rc.failT) {
      rc.pos += lv.speed * (S.t < rc.slow ? 0.35 : 1) * dt * (S.fast || 1);
      rc.ly += Math.max(-dt * 9, Math.min(dt * 9, rc.want - rc.ly));
      lv.sp.forEach(function (s) { if (!s[2] && Math.abs(s[0] - rc.pos) < 0.45 && Math.abs(s[1] - rc.ly) < 0.5) { s[2] = true; rc.got++; sfxChime(rc.got % 12); burst(LLX + 10, laneY(s[1]) - 14, 7, '255,235,160', 80); } });
      lv.rk.forEach(function (r) { if (!r[2] && S.t > rc.inv && Math.abs(r[0] - rc.pos) < 0.34 && Math.abs(r[1] - rc.ly) < 0.5) { r[2] = true; rc.bumps++; rc.slow = S.t + 0.9; rc.inv = S.t + 1.1; rc.shake = S.t; S.llSpin = S.t;
        if (audio()) { tone(120, 0, 0.2, 0.25, 'square', 70); tone(80, 0.05, 0.25, 0.18, 'triangle'); } burst(LLX + 20, laneY(r[1]) - 10, 14, '200,190,180', 120);
        if (!rc.said) { rc.said = true; say('Oops! Stay away from the rocks.'); } } });
      if (rc.pos >= lv.len + 0.9) { if (rc.got >= rc.need) winNow(); else { rc.failT = S.t; say('So close! We need more sparks. Let us run again.'); if (audio()) tone(260, 0, 0.3, 0.12, 'triangle', 200); } }
    }
    if (rc.failT && S.t - rc.failT > 2.8) { var tr = rc.tries + 1, nd = Math.max(1, Math.floor(rc.need * 0.8)); loadLevel(S.li); S.rc.tries = tr; S.rc.need = nd; rc = S.rc; }
    drawScene(dt, S.won ? 1 : prog * 0.4, winE);
    var ex = colX(lv.len + 1.7), ey = laneY(1), llx = S.won ? LLX + (Math.min(ex - 86, W - 200) - LLX) * Math.min(1, (S.t - S.wonT) / 0.7) : LLX, lly = laneY(rc.ly) - 30; rc.llx = llx;
    nightOver((0.62 - 0.32 * prog) * (1 - winE), function () { glow(dctx, llx, lly, 220, '0,0,0', 0.95);
      lv.sp.forEach(function (s) { if (!s[2]) { var x = colX(s[0]); if (x > llx && x < W + 60) glow(dctx, x, laneY(s[1]) - 14, 54, '0,0,0', 0.4); } });
      if (ex < W + 200) glow(dctx, ex, ey - 60, 150 + (S.won ? 200 : 0), '0,0,0', 0.7); });
    S.level.poles.forEach(function (c, j) { drawPoleFx(j); });
    // the three lanes, and the ground rushing by
    ctx.strokeStyle = 'rgba(255,225,170,.10)'; ctx.lineWidth = 1.5; for (i = 0; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(0, OY + i * CH); ctx.lineTo(W, OY + i * CH); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,235,200,.13)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (i = 0; i < 16; i++) { var sx = W + 80 - ((rc.pos * CELL + i * 211) % (W + 160)), sy = OY + ((i * 37) % 100) / 100 * 3 * CH; if (sx < -80) sx += W + 160; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 26 + (i % 3) * 12, sy); ctx.stroke(); }
    // rocks, sparks and the lantern at the end of the run, back to front
    var objs = [];
    lv.rk.forEach(function (r) { var x = colX(r[0]); if (x > -90 && x < W + 90) objs.push([r[1], function () { var cx = r[0] - rc.pos + 1, p = cellXY(cx, r[1]); scaled(p[0], p[1], function () { drawRock([cx, r[1]]); }); }]); });
    lv.sp.forEach(function (s, j) { var x = colX(s[0]); if (!s[2] && x > -40 && x < W + 40) objs.push([s[1] + 0.05, function () { var y = laneY(s[1]) - 14 + Math.sin(S.t * 3 + j) * 4, tw = 0.8 + 0.2 * Math.sin(S.t * 6 + j * 1.3), r = 15 * tw, k;
      ctx.globalCompositeOperation = 'lighter'; glow(ctx, x, y, 36, '255,200,90', 0.5); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#fff3c0'; ctx.beginPath(); for (k = 0; k < 8; k++) { var rr = k % 2 ? r * 0.38 : r, an = k * Math.PI / 4 - Math.PI / 2; ctx.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); } ctx.closePath(); ctx.fill(); }]); });
    if (ex < W + 160) objs.push([1.2, function () { var im = S.won ? IMG.lanOn : IMG.lanOff, hh = 190, ww = im.ok ? hh * im.naturalWidth / im.naturalHeight : 80; shadow(ex, ey + 34, 52, 12, 0.5);
      if (S.won) { ctx.globalCompositeOperation = 'lighter'; glow(ctx, ex, ey - 62, 230, '255,180,70', 0.4); glow(ctx, ex, ey - 62, 80, '255,235,160', 0.5); rays(ex, ey - 62, 10, 240, 0.08, S.t * 0.1); ctx.globalCompositeOperation = 'source-over'; }
      if (im.ok) ctx.drawImage(im, ex - ww / 2, ey + 36 - hh, ww, hh); }]);
    objs.sort(function (p, q) { return p[0] - q[0]; }).forEach(function (o) { o[1](); });
    // Little Light runs, leaving a trail of light
    if (!S.won && !S.earnOpen && !rc.failT && Math.random() < dt * 40) S.parts.push({ x: llx - 14, y: lly + 6 + (Math.random() - 0.5) * 14, vx: -140 - Math.random() * 120, vy: -10 - Math.random() * 20, life: 0, max: 0.5, r: 1.6, col: '255,220,140' });
    drawParts(dt);
    var blink = S.t < rc.inv && Math.floor(S.t * 12) % 2 === 0, shake = Math.max(0, 1 - (S.t - (rc.shake || -9)) / 0.4);
    if (!blink) { ctx.save(); ctx.translate(llx + Math.sin(S.t * 60) * 5 * shake, lly); ctx.rotate(S.won ? 0 : 0.14); ctx.scale(0.62, 0.62); drawLittleLight(0, 0, S.won ? 'cheer' : '', S.won ? '' : 'run'); ctx.restore(); }
    if (winE > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,190,90,' + 0.10 * winE + ')'; ctx.fillRect(0, -YO, W, VH); ctx.globalCompositeOperation = 'source-over'; }
    if (rc.pos < 0.4 && !S.won) { var rt = rc.pos + 3.4, word = rc.pos < -1 ? 'Ready?' : 'Go!'; text(word, W / 2, OY - 40, 64, 'rgba(255,226,160,' + Math.min(1, rc.pos < -1 ? rt : (0.4 - rc.pos)) + ')', 'center', true); }
    if (rc.failT) ribbon(OY - 150, 'So close!', 'We need ' + rc.need + ' sparks. Let us run again.', Math.min(1, (S.t - rc.failT) * 3));
    drawHud(0); if (S.won) drawWin();
  }

  // ---------- five more kinds of game (Preview 41) ----------
  // The first five games are about sending, placing and following light. These five ask for something else each time:
  // T join the stars (numbers in order), O measure the oil (pouring and measuring), B clear the way (sliding things aside),
  // F tile pairs (remembering where things are), D the dark way (keeping a path in mind). G2 tells the rest of the game what each one needs.
  var G2 = {};
  function say2(m, parts) { S.msg = m; S.msgT = S.t; speak(parts); } // words on the screen, spoken as several recorded lines
  function tickle(x, y) { S.llKick = S.t; S.llSpin = S.t; sfxGiggle(); burst(x, y, 16, '255,225,150', 110); }
  function hintRing(x, y, r) { var pu = 0.5 + 0.5 * Math.sin(S.t * 3.4); ctx.strokeStyle = 'rgba(255,226,140,' + (0.55 + 0.45 * pu) + ')'; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.arc(x, y, r + 3 * pu, 0, 6.283); ctx.stroke(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, x, y, r * 1.5, '255,214,120', 0.2 + 0.18 * pu); ctx.globalCompositeOperation = 'source-over'; }
  function winGlow(winE) { if (winE > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,190,90,' + 0.10 * winE + ')'; ctx.fillRect(0, -YO, W, VH); ctx.globalCompositeOperation = 'source-over'; } }
  function driftMotes(a) { ctx.globalCompositeOperation = 'lighter'; motes.forEach(function (m) { m.x += Math.sin(S.t * 0.3 + m.p) * 0.25 + 0.12 * m.s; m.y += Math.cos(S.t * 0.25 + m.p) * 0.2 - 0.05; if (m.x > W + 5) m.x = -5; if (m.y < -5) m.y = H + 5; glow(ctx, m.x, m.y, 2.2 * m.s + 1, '255,235,190', a + 0.1 * Math.sin(S.t * 2 + m.p)); }); ctx.globalCompositeOperation = 'source-over'; }
  var LEVELS2 = {}; // a level made once is kept, so "start again" gives the same one
  function keep2(t, ep, li, d, make) { var k = t + ep + '-' + li + '-' + d; return LEVELS2[k] || (LEVELS2[k] = make()); }

  // ---------- join the stars: tap the numbered stars in order, and a picture appears in the sky (practises counting and number order) ----------
  // Travellers of the desert found their way by the stars. Younger children count in ones; older ones count in steps, forwards or backwards, past stars that do not belong.
  var SKY = [
    { win: 'A lantern in the stars!', closed: true, p: [[0.5, 0.02], [0.68, 0.2], [0.78, 0.55], [0.66, 0.94], [0.34, 0.94], [0.22, 0.55], [0.32, 0.2]] },
    { win: 'A gate in the stars!', closed: false, p: [[0.14, 0.96], [0.14, 0.46], [0.28, 0.18], [0.5, 0.05], [0.72, 0.18], [0.86, 0.46], [0.86, 0.96]] },
    { win: 'Mountains in the stars!', closed: false, p: [[0.02, 0.9], [0.2, 0.52], [0.33, 0.7], [0.52, 0.12], [0.7, 0.6], [0.81, 0.44], [0.98, 0.9]] },
    { win: 'A new moon in the stars!', closed: true, p: [[0.64, 0.03], [0.3, 0.13], [0.12, 0.46], [0.26, 0.82], [0.62, 0.97], [0.43, 0.72], [0.37, 0.46], [0.45, 0.2]] },
    { win: 'A tent in the stars!', closed: true, p: [[0.5, 0.05], [0.8, 0.52], [0.96, 0.92], [0.64, 0.92], [0.5, 0.6], [0.36, 0.92], [0.04, 0.92], [0.2, 0.52]] },
    { win: 'A water jug in the stars!', closed: true, p: [[0.38, 0.04], [0.62, 0.04], [0.58, 0.26], [0.82, 0.5], [0.74, 0.86], [0.5, 0.96], [0.26, 0.86], [0.18, 0.5], [0.42, 0.26]] },
    { win: 'A boat in the stars!', closed: true, p: [[0.44, 0.04], [0.8, 0.5], [0.6, 0.5], [0.6, 0.7], [0.96, 0.7], [0.78, 0.96], [0.22, 0.96], [0.04, 0.7], [0.4, 0.7]] },
    { win: 'A great star in the stars!', closed: true, p: (function () { var o = []; for (var k = 0; k < 10; k++) { var r = k % 2 ? 0.21 : 0.5, a = -Math.PI / 2 + k * Math.PI / 5; o.push([0.5 + Math.cos(a) * r, 0.53 + Math.sin(a) * r]); } return o; })() },
    { win: 'A cup in the stars!', closed: true, p: [[0.14, 0.08], [0.86, 0.08], [0.76, 0.5], [0.61, 0.64], [0.61, 0.82], [0.8, 0.96], [0.2, 0.96], [0.39, 0.82], [0.39, 0.64], [0.24, 0.5]] },
    { win: 'A book in the stars!', closed: true, p: [[0.5, 0.26], [0.72, 0.12], [0.96, 0.2], [0.96, 0.8], [0.72, 0.72], [0.5, 0.88], [0.28, 0.72], [0.04, 0.8], [0.04, 0.2], [0.28, 0.12]] }];
  var STEPW = ['', 'ones', 'twos', 'threes', 'fours', 'fives', 'sixes', 'sevens', 'eights', 'nines', 'tens'];
  var TWK = (function () { var R = rnd(77), o = []; for (var i = 0; i < 90; i++) o.push([R() * W, R() * 560, 0.5 + R() * 1.3, R() * 6.28]); return o; })(); // the small far stars
  function makeStars(ep, li, d) {
    var R = rnd(8300 + ep * 131 + li * 17 + d * 7), n = [7, 8, 9, 10, 12][d] + (li >= 3 && d >= 2 ? 1 : 0), k, i;
    var fit = SKY.filter(function (s) { return s.p.length <= n && s.p.length >= n - 3; }), BX = 280, BY = 128, BW = 424, BH = 430, sh = null, pts = null, t0 = Math.floor(R() * fit.length), tr;
    var spread = function (shp) { var o = shp.p.map(function (q) { return [BX + q[0] * BW, BY + q[1] * BH]; });
      while (o.length < n) { var bl = -1, bi = 0, m = o.length, segs = shp.closed ? m : m - 1; // one more star in the middle of the longest line
        for (var z = 0; z < segs; z++) { var a = o[z], b = o[(z + 1) % m], L = Math.hypot(a[0] - b[0], a[1] - b[1]); if (L > bl) { bl = L; bi = z; } }
        var p0 = o[bi], p1 = o[(bi + 1) % m]; o.splice(bi + 1, 0, [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2]); } return o; };
    var apart = function (o) { var mn = 1e9; o.forEach(function (a, z) { o.forEach(function (b, y) { if (z < y) mn = Math.min(mn, Math.hypot(a[0] - b[0], a[1] - b[1])); }); }); return mn; }, bm = -1;
    for (tr = 0; tr < fit.length; tr++) { var cand = fit[(t0 + tr) % fit.length], co = spread(cand), ap = apart(co); if (ap >= 74) { sh = cand; pts = co; break; } if (ap > bm) { bm = ap; sh = cand; pts = co; } } // the stars of a picture must not crowd each other
    if (sh.closed) { k = Math.floor(R() * n); pts = pts.slice(k).concat(pts.slice(0, k)); } if (R() < 0.5) pts.reverse();
    var rules = [[[1, 1]], [[1, 1], [1, 1], [2, 1]], [[2, 1], [5, 1], [10, 1], [3, 1]], [[3, 1], [4, 1], [6, 1], [2, -1], [1, -1]], [[6, 1], [7, 1], [8, 1], [9, 1], [3, -1], [5, -1]]][d], ru = rules[Math.floor(R() * rules.length)], step = ru[0], dir = ru[1];
    var first = dir > 0 ? (step === 1 ? 1 + (d >= 1 ? Math.floor(R() * 3) : 0) : step * (1 + Math.floor(R() * 2))) : step * (n + Math.floor(R() * 3));
    var stars = pts.map(function (q, j) { return { x: q[0], y: q[1], n: first + dir * step * j, seq: j }; });
    var lo = Math.min(stars[0].n, stars[n - 1].n), hi = Math.max(stars[0].n, stars[n - 1].n), pool = [], want = [0, 0, 2, 3, 4][d];
    for (k = Math.max(1, lo - step - 1); k <= hi + step + 1; k++) if (k < lo || k > hi || (k - lo) % step) pool.push(k); // numbers that are not in the count
    for (i = 0; i < want && pool.length; i++) { var num = pool.splice(Math.floor(R() * pool.length), 1)[0], ok = false, x = 0, y = 0, tries = 0;
      while (!ok && tries++ < 300) { x = 240 + R() * 940; y = 128 + R() * 440; if (x < 240 || (x < 250 && y > 420)) continue; ok = stars.every(function (s) { return Math.hypot(s.x - x, s.y - y) >= 96; }); }
      if (ok) stars.push({ x: x, y: y, n: num, seq: -1 }); }
    return { stars: stars, n: n, closed: sh.closed, win: sh.win, rule: dir > 0 ? 'Count in ' + STEPW[step] + '.' : step === 1 ? 'Count backwards.' : 'Count backwards in ' + STEPW[step] + '.' };
  }
  function startStars() { S.sq = { at: 0, wrong: 0, shake: -9, shakeK: -1, winAt: 0, hitT: [] }; }
  function starsHint() { var lv = S.level, sq = S.sq; if (sq.winAt) return; S.hint = sq.at; S.hintT = S.t; say('Try the glowing star.'); }
  function starsTap(x, y) {
    var lv = S.level, sq = S.sq, best = -1, bd = 48; if (sq.winAt) return;
    lv.stars.forEach(function (s, k) { var dd = Math.hypot(s.x - x, s.y - y); if (dd < bd) { bd = dd; best = k; } });
    if (best < 0) { if (onLL(x, y, 120, 590, 0.9)) tickle(120, 575); return; }
    var s = lv.stars[best]; if (s.seq >= 0 && s.seq < sq.at) return; S.lastMoveT = S.t;
    if (s.seq === sq.at) { sq.hitT[sq.at] = S.t; sq.at++; S.moves++; S.hint = -1; S.llKick = S.t; S.llLook = [s.x, s.y]; sfxChime(sq.at - 1); burst(s.x, s.y, 12, '255,236,170', 90); if (sq.at >= lv.n) sq.winAt = S.t + 1.2; return; }
    if (S.flames <= 0) { showEarn(); return; }
    S.flames--; sq.wrong++; sq.shake = S.t; sq.shakeK = best; tone(180, 0, 0.16, 0.14, 'triangle'); say2('Not that star. ' + lv.rule, ['Not that star.', lv.rule]);
  }
  function frameStars(dt) {
    var lv = S.level, sq = S.sq, winE = S.won ? Math.min(1, (S.t - S.wonT) / 1.8) : 0, pu = 0.5 + 0.5 * Math.sin(S.t * 3.4), i, k;
    if (!S.won && sq.winAt && S.t >= sq.winAt) winNow();
    if (!S.won && !sq.winAt && !S.earnOpen && S.d <= 1 && S.t - S.lastMoveT > 16) { starsHint(); S.lastMoveT = S.t; }
    drawScene(dt, S.won ? 1 : 0, winE);
    var sky = ctx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, 'rgba(5,7,32,' + (0.97 - 0.62 * winE) + ')'); sky.addColorStop(0.72, 'rgba(10,14,52,' + (0.9 - 0.6 * winE) + ')'); sky.addColorStop(1, 'rgba(14,16,50,' + (0.7 - 0.5 * winE) + ')'); ctx.fillStyle = sky; ctx.fillRect(0, -YO, W, VH + YO);
    ctx.globalCompositeOperation = 'lighter'; TWK.forEach(function (q) { glow(ctx, q[0], q[1], 2.4 * q[2] + 1, '220,230,255', (0.35 + 0.3 * Math.sin(S.t * 1.3 + q[3])) * (1 - 0.6 * winE)); }); ctx.globalCompositeOperation = 'source-over';
    // the picture of the stars, a little clearer with every star
    var line = [], m = Math.min(sq.at, lv.n); for (i = 0; i < m; i++) line.push([lv.stars[i].x, lv.stars[i].y]);
    if (m > 1) { var grow = Math.min(1, (S.t - sq.hitT[m - 1]) / 0.25), a0 = line[m - 2], a1 = line[m - 1]; line[m - 1] = [a0[0] + (a1[0] - a0[0]) * grow, a0[1] + (a1[1] - a0[1]) * grow]; }
    if (lv.closed && sq.winAt) { var cg = Math.max(0, Math.min(1, (S.t - (sq.winAt - 1.2) - 0.25) / 0.3)); if (cg > 0) { var l0 = lv.stars[lv.n - 1], f0 = lv.stars[0]; line.push([l0.x + (f0.x - l0.x) * cg, l0.y + (f0.y - l0.y) * cg]); } }
    if (winE > 0 && lv.closed) { ctx.fillStyle = 'rgba(255,214,120,' + 0.13 * winE + ')'; ctx.beginPath(); for (i = 0; i < lv.n; i++) ctx.lineTo(lv.stars[i].x, lv.stars[i].y); ctx.closePath(); ctx.fill(); }
    ctx.globalCompositeOperation = 'lighter'; strokePath(ctx, line, 18, 'rgba(255,190,90,.10)'); strokePath(ctx, line, 7, 'rgba(255,220,140,.30)'); strokePath(ctx, line, 2.4, 'rgba(255,250,225,.92)'); ctx.globalCompositeOperation = 'source-over';
    lv.stars.forEach(function (s, j) {
      var lit = s.seq >= 0 && s.seq < sq.at, sk = S.t - sq.shake < 0.4 && sq.shakeK === j ? Math.sin((S.t - sq.shake) * 40) * 7 * (1 - (S.t - sq.shake) / 0.4) : 0, x = s.x + sk, y = s.y, tw = 0.85 + 0.15 * Math.sin(S.t * 2.2 + j * 1.7), r = 25;
      ctx.globalCompositeOperation = 'lighter'; glow(ctx, x, y, lit ? 70 : 52 * tw, lit ? '255,200,100' : '170,200,255', lit ? 0.5 : 0.3);
      ctx.fillStyle = lit ? 'rgba(255,236,170,.9)' : 'rgba(210,225,255,.75)'; ctx.beginPath(); // the four rays of a star
      for (k = 0; k < 8; k++) { var rr = k % 2 ? 9 : (lit ? 46 : 38 * tw), an = k * Math.PI / 4 + 0.2 * Math.sin(S.t * 0.6 + j); ctx.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); } ctx.closePath(); ctx.fill(); ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = lit ? '#ffd66e' : 'rgba(14,20,62,.94)'; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill(); ctx.strokeStyle = lit ? '#fff3c4' : 'rgba(196,214,255,.9)'; ctx.lineWidth = 2.4; ctx.stroke();
      plain(String(s.n), x, y + 1.5, s.n > 99 ? 19 : 24, lit ? '#3a2405' : '#f6f8ff');
      if (!S.won && ((s.seq === 0 && sq.at === 0) || (S.hint === s.seq && s.seq === sq.at && S.t - S.hintT < 7))) hintRing(x, y, r + 7); });
    drawParts(dt);
    ctx.globalCompositeOperation = 'lighter'; glow(ctx, 120, 560, 200, '255,170,70', 0.16); ctx.globalCompositeOperation = 'source-over';
    llAt(120, 590, 0.9, S.won ? 'cheer' : '');
    winGlow(winE); drawHud(0); if (S.won) drawWin();
  }
  G2.T = { name: 'Join the stars', low: true, side: true, make: makeStars, start: startStars, tap: starsTap, frame: frameStars, hint: starsHint,
    intro: function (nw) { var r = S.level.rule; if (nw) say2('New game: join the stars! Start at the glowing star. ' + r, ['New game: join the stars! Tap the stars in order. Start at the glowing star.', r]); else say2('Join the stars in order. ' + r, ['Join the stars in order.', r]); },
    won: function () { return S.level.win; }, title: function () { return S.level.win; },
    stat: function () { return S.sq.wrong + (S.sq.wrong === 1 ? ' wrong star' : ' wrong stars'); },
    stars: function (d) { return S.refills > 0 ? 1 : S.sq.wrong <= (d <= 1 ? 1 : 0) ? 3 : 2; },
    hud: function () { var n = S.level.n, st = Math.min(24, 360 / n), x0 = W / 2 - (n - 1) * st / 2; for (var i = 0; i < n; i++) { var on = i < S.sq.at; if (on) { ctx.globalCompositeOperation = 'lighter'; glow(ctx, x0 + i * st, 38, 13, '255,190,80', 0.6); ctx.globalCompositeOperation = 'source-over'; } ctx.fillStyle = on ? '#ffd66e' : 'rgba(120,130,170,.6)'; star8(x0 + i * st, 38, 8); } } };
  function star8(x, y, r) { ctx.beginPath(); for (var k = 0; k < 8; k++) { var rr = k % 2 ? r * 0.42 : r, an = k * Math.PI / 4 - Math.PI / 2; ctx.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); } ctx.closePath(); ctx.fill(); }

  // ---------- measure the oil: pour between three jars until one of them holds exactly what the lamp needs (practises measuring and planning) ----------
  // The oil pours until the jar it comes from is empty, or the jar it goes to is full. All the oil starts in the largest jar, so any pour can be put back.
  var NUMW = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'], OILS = null;
  function oilKey(s) { return s[0] * 169 + s[1] * 13 + s[2]; }
  function oilPlan(caps, from, goal) { // the fewest pours from here until one jar holds the goal: [the first pour, how many pours]
    var seen = {}, q = [from], i = 0, best = null; seen[oilKey(from)] = { d: 0, p: null, mv: null, s: from };
    while (i < q.length && !best) { var s = q[i++], e = seen[oilKey(s)]; if (s.indexOf(goal) >= 0) { best = e; break; }
      for (var a = 0; a < 3; a++) for (var b = 0; b < 3; b++) if (a !== b) { var amt = Math.min(s[a], caps[b] - s[b]); if (!amt) continue; var t = s.slice(); t[a] -= amt; t[b] += amt; var k = oilKey(t); if (!seen[k]) { seen[k] = { d: e.d + 1, p: e, mv: [a, b], s: t }; q.push(t); } } }
    if (!best) return null; var n = best.d; while (best.p && best.p.p) best = best.p; return [best.mv, n]; }
  function makeOil(ep, li, d) {
    var R = rnd(6400 + ep * 131 + li * 17 + d * 7), a, b, c, g;
    if (!OILS) { OILS = []; for (a = 4; a <= 12; a++) for (b = 2; b < a; b++) for (c = 1; c < b; c++) for (g = 1; g < a; g++) { var pl = oilPlan([a, b, c], [a, 0, 0], g); if (pl && pl[1] >= 1) OILS.push({ caps: [a, b, c], goal: g, par: pl[1] }); } }
    var late = li >= 2, lo = [late ? 2 : 1, late ? 3 : 2, late ? 4 : 3, late ? 6 : 5, late ? 7 : 6][d], hi = [late ? 2 : 1, late ? 3 : 2, late ? 4 : 3, late ? 6 : 5, late ? 9 : 7][d], mx = [7, 8, 10, 12, 12][d], mn = [4, 5, 6, 7, 8][d];
    var fit = OILS.filter(function (o) { return o.par >= lo && o.par <= hi && o.caps[0] <= mx && o.caps[0] >= mn; }); if (!fit.length) fit = OILS.filter(function (o) { return o.par === lo; });
    var o = fit[Math.floor(R() * fit.length)]; return { caps: o.caps, goal: o.goal, opar: o.par };
  }
  function startOil() { var lv = S.level; S.oq = { amt: [lv.caps[0], 0, 0], show: [lv.caps[0], 0, 0], sel: -1, pours: 0, pour: null, winAt: 0, winJar: -1, tip: !(ME && ME.tut && ME.tut.O), mv: null }; }
  var JARX = [300, 560, 820], LAMPX = 1090;
  function oilGeo() { var u = Math.min(30, 232 / S.level.caps[0]); return { u: u, by: Math.min(650, OY + S.L.SH * 0.8), w: 128 }; }
  function oilHint() { var lv = S.level, oq = S.oq; if (oq.winAt || oq.pour) return; var pl = oilPlan(lv.caps, oq.amt, lv.goal); if (!pl || !pl[0]) return; oq.mv = pl[0]; oq.sel = -1; S.hintT = S.t; say('Follow the arrow. Pour one jar into the other.'); }
  function oilTap(x, y) {
    var lv = S.level, oq = S.oq, g = oilGeo(), j = -1, i; if (oq.winAt || oq.pour) return;
    for (i = 0; i < 3; i++) if (Math.abs(x - JARX[i]) < g.w / 2 + 14 && y > g.by - lv.caps[i] * g.u - 50 && y < g.by + 60) j = i;
    if (j < 0) { var lp = cellXY(-0.9, 1); if (onLL(x, y, lp[0] + 6, lp[1], llSize())) tickle(lp[0], lp[1]); oq.sel = -1; return; }
    S.lastMoveT = S.t;
    if (oq.sel < 0) { if (!oq.amt[j]) { say('That jar is empty.'); tone(200, 0, 0.12, 0.1, 'triangle'); return; } oq.sel = j; sfxLit(1); return; }
    if (oq.sel === j) { oq.sel = -1; return; }
    var a = oq.sel, amt = Math.min(oq.amt[a], lv.caps[j] - oq.amt[j]);
    if (!amt) { say('That jar is full.'); tone(200, 0, 0.12, 0.1, 'triangle'); return; }
    if (S.flames <= 0) { showEarn(); return; }
    S.flames--; oq.pours++; S.moves++; oq.pour = { a: a, b: j, amt: amt, t0: S.t, fa: oq.amt[a], fb: oq.amt[j] }; oq.amt[a] -= amt; oq.amt[j] += amt; oq.sel = -1; oq.mv = null; S.llKick = S.t; S.llLook = [JARX[j], g.by - 120];
    if (audio()) { tone(520, 0, 0.5, 0.06, 'sine', 300); tone(780, 0.1, 0.4, 0.04, 'sine', 420); }
  }
  function drawJar(x, by, cap, amt, u, w, lift, hot, sel, win) {
    var h = cap * u, top = by - h - lift, y0 = by - lift, rim = top - 26, g;
    shadow(x + 4, by + 4, w * 0.56, 11, 0.5);
    if (win > 0) { ctx.globalCompositeOperation = 'lighter'; glow(ctx, x, y0 - h / 2, h * 0.9 + 90, '255,200,100', 0.4 * win); ctx.globalCompositeOperation = 'source-over'; }
    var body = function (pad) { ctx.beginPath(); ctx.moveTo(x - w * 0.3 - pad, rim); ctx.lineTo(x - w * 0.3 - pad, top - 8); ctx.quadraticCurveTo(x - w / 2 - pad, top - 4, x - w / 2 - pad, top + 12); ctx.lineTo(x - w / 2 - pad, y0 - 14); ctx.quadraticCurveTo(x - w / 2 - pad, y0 + pad, x - w / 2 + 16, y0 + pad); ctx.lineTo(x + w / 2 - 16, y0 + pad); ctx.quadraticCurveTo(x + w / 2 + pad, y0 + pad, x + w / 2 + pad, y0 - 14); ctx.lineTo(x + w / 2 + pad, top + 12); ctx.quadraticCurveTo(x + w / 2 + pad, top - 4, x + w * 0.3 + pad, top - 8); ctx.lineTo(x + w * 0.3 + pad, rim); ctx.closePath(); };
    body(0); ctx.fillStyle = 'rgba(150,196,214,.20)'; ctx.fill();
    ctx.save(); body(0); ctx.clip(); // the oil inside
    var lvl = y0 - amt * u; if (amt > 0.01) { g = ctx.createLinearGradient(0, lvl, 0, y0); g.addColorStop(0, '#ffd978'); g.addColorStop(1, '#d98a12'); ctx.fillStyle = g; ctx.fillRect(x - w, lvl, w * 2, y0 - lvl + 4); ctx.fillStyle = 'rgba(255,246,200,.85)'; ctx.fillRect(x - w, lvl, w * 2, 3); ctx.globalCompositeOperation = 'lighter'; glow(ctx, x, (lvl + y0) / 2, w * 0.9, '255,190,80', 0.25); ctx.globalCompositeOperation = 'source-over'; }
    ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fillRect(x - w / 2 + 10, top - 20, 12, h + 14); ctx.restore();
    ctx.strokeStyle = 'rgba(255,248,230,.55)'; ctx.lineWidth = 2; for (var k = 1; k <= cap; k++) { var ty = y0 - k * u; ctx.beginPath(); ctx.moveTo(x + w / 2 - (k % 5 ? 16 : 26), ty); ctx.lineTo(x + w / 2 - 3, ty); ctx.stroke(); } // one small line for every cup
    body(0); ctx.strokeStyle = sel ? '#fff3c4' : 'rgba(214,236,246,.9)'; ctx.lineWidth = sel ? 4 : 3; ctx.stroke();
    g = ctx.createLinearGradient(x - w * 0.36, 0, x + w * 0.36, 0); g.addColorStop(0, '#6b4310'); g.addColorStop(0.45, '#f0c160'); g.addColorStop(1, '#7c5216'); ctx.fillStyle = g; roundRect(x - w * 0.36, rim - 8, w * 0.72, 12, 5); ctx.fill(); ctx.strokeStyle = 'rgba(46,26,4,.9)'; ctx.lineWidth = 1.6; ctx.stroke();
    if (hot) hintRing(x, y0 - h / 2, Math.max(w * 0.62, h * 0.5));
    // how much is inside, and how much the jar holds
    var py = by + 30; ctx.fillStyle = 'rgba(3,40,38,.5)'; roundRect(x - 52, py - 19, 104, 42, 21); ctx.fill(); ctx.fillStyle = win > 0 ? '#ffe9a8' : '#fcefd7'; roundRect(x - 52, py - 22, 104, 42, 21); ctx.fill(); ctx.strokeStyle = '#05625e'; ctx.lineWidth = 2.5; ctx.stroke();
    label(String(Math.round(amt)), x - 18, py, 27, '#05403d', 800); label('of ' + cap, x + 20, py + 1, 17, '#3b6b66', 600);
  }
  function frameOil(dt) {
    var lv = S.level, oq = S.oq, g = oilGeo(), winE = S.won ? Math.min(1, (S.t - S.wonT) / 1.6) : 0, i, lp = cellXY(-0.9, 1), pr = oq.pour, f = 0;
    if (pr) { f = Math.min(1, (S.t - pr.t0) / 0.6); oq.show[pr.a] = pr.fa - pr.amt * f; oq.show[pr.b] = pr.fb + pr.amt * f;
      if (f >= 1) { oq.pour = null; pr = null; oq.show = oq.amt.slice(); sfxChime(oq.pours % 6); var wj = oq.amt.indexOf(lv.goal);
        if (wj >= 0) { oq.winJar = wj; oq.winAt = S.t + 0.8; burst(JARX[wj], g.by - lv.caps[wj] * g.u / 2, 22, '255,225,150', 120); }
        else if (oq.tip) { oq.tip = false; say('The oil pours until one jar is empty, or the other is full.'); } } }
    if (!S.won && oq.winAt && S.t >= oq.winAt) winNow();
    if (!S.won && !oq.winAt && !S.earnOpen && !pr && S.d <= 1 && S.t - S.lastMoveT > 18) { oilHint(); S.lastMoveT = S.t; }
    var full = oq.winJar >= 0 ? 1 : 0;
    drawScene(dt, S.won ? 1 : 0.12, winE);
    nightOver(0.6 * (1 - winE), function () { for (var q = 0; q < 3; q++) glow(dctx, JARX[q], g.by - 90, 200, '0,0,0', 0.75); glow(dctx, LAMPX, g.by - 110, 190 + 160 * full, '0,0,0', 0.6 + 0.35 * full); glow(dctx, lp[0], lp[1] - 10, 180, '0,0,0', 0.92); });
    S.level.poles.forEach(function (c, q) { drawPoleFx(q); });
    // the lamp that waits for its oil, with the number of cups it needs
    var lx = LAMPX, fy = g.by, hh = 200, lt = fy - hh * 0.6, bw = hh * 0.2, gg = ctx.createLinearGradient(lx - bw, 0, lx + bw, 0); gg.addColorStop(0, '#6b4310'); gg.addColorStop(0.45, '#f0c160'); gg.addColorStop(1, '#7c5216');
    if (full) drawStand(lx, fy, hh, 3); else { shadow(lx + 3, fy + 2, hh * 0.24, 6, 0.5); ctx.fillStyle = gg; ctx.strokeStyle = 'rgba(46,26,4,.9)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(lx, fy - 2, hh * 0.19, hh * 0.055, 0, 0, 6.283); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.rect(lx - hh * 0.028, lt + 2, hh * 0.056, fy - lt - 6); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(lx - bw, lt - hh * 0.05); ctx.quadraticCurveTo(lx - bw * 0.9, lt + hh * 0.06, lx, lt + hh * 0.07); ctx.quadraticCurveTo(lx + bw * 0.9, lt + hh * 0.06, lx + bw, lt - hh * 0.05); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#3a2a10'; ctx.beginPath(); ctx.ellipse(lx, lt - hh * 0.05, bw, hh * 0.028, 0, 0, 6.283); ctx.fill(); ctx.stroke(); }
    var sy = lt - 112; ctx.fillStyle = 'rgba(3,40,38,.5)'; roundRect(lx - 66, sy - 25, 132, 58, 18); ctx.fill(); ctx.fillStyle = full ? '#ffe9a8' : '#fcefd7'; roundRect(lx - 66, sy - 29, 132, 58, 18); ctx.fill(); ctx.strokeStyle = '#05625e'; ctx.lineWidth = 3; ctx.stroke();
    label(String(lv.goal), lx - 30, sy, 36, '#05403d', 800); label(lv.goal === 1 ? 'cup' : 'cups', lx + 22, sy + 2, 21, '#3b6b66', 700);
    for (i = 0; i < 3; i++) drawJar(JARX[i], g.by, lv.caps[i], oq.show[i], g.u, g.w, oq.sel === i || (pr && pr.a === i) ? 16 : 0, oq.mv && oq.mv[0] === i && S.t - S.hintT < 8, oq.sel === i, oq.winJar === i ? 1 : 0);
    // the oil on its way from one jar to the other
    if (pr) { var xa = JARX[pr.a], xb = JARX[pr.b], ya = g.by - lv.caps[pr.a] * g.u - 50, yb = g.by - lv.caps[pr.b] * g.u - 30, pts = []; for (i = 0; i <= 14; i++) { var t = i / 14; pts.push([xa + (xb - xa) * t, ya + (yb - ya) * t - Math.sin(t * Math.PI) * 70]); }
      var a0 = Math.max(0, f * 1.6 - 0.6) * 14, a1 = Math.min(1, f * 1.6) * 14, part = pts.slice(Math.floor(a0), Math.ceil(a1) + 1); ctx.globalCompositeOperation = 'lighter'; strokePath(ctx, part, 16, 'rgba(255,180,70,.18)'); ctx.globalCompositeOperation = 'source-over'; strokePath(ctx, part, 7, '#f0a92a'); strokePath(ctx, part, 2.5, '#fff0b8'); }
    if (oq.mv && S.t - S.hintT < 8 && !pr) { var ha = JARX[oq.mv[0]], hb = JARX[oq.mv[1]], hy = g.by - lv.caps[0] * g.u - 74, pu = 0.5 + 0.5 * Math.sin(S.t * 3.4), dr = hb > ha ? 1 : -1; // the arrow of a hint
      ctx.strokeStyle = 'rgba(255,226,140,' + (0.6 + 0.4 * pu) + ')'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(ha, hy); ctx.quadraticCurveTo((ha + hb) / 2, hy - 56, hb, hy); ctx.stroke(); ctx.beginPath(); ctx.moveTo(hb - dr * 20, hy - 22); ctx.lineTo(hb, hy); ctx.lineTo(hb - dr * 26, hy + 6); ctx.stroke(); }
    driftMotes(0.12 + 0.25 * winE); drawParts(dt);
    llAt(lp[0] + 6, lp[1] - 2, llSize(), S.won ? 'cheer' : '');
    winGlow(winE); drawHud(0); if (S.won) drawWin();
  }
  G2.O = { name: 'Measure the oil', make: makeOil, start: startOil, tap: oilTap, frame: frameOil, hint: oilHint,
    budget: function () { return Math.max(4, Math.ceil(S.level.opar * 1.7) + 1); },
    intro: function (nw) { var n = S.level.goal, need = 'The lamp needs exactly ' + NUMW[n] + (n === 1 ? ' cup' : ' cups') + ' of oil.'; if (nw) say2('New game: measure the oil! Tap a jar, then another jar to pour. ' + need, ['New game: measure the oil! Tap a jar, then tap another jar to pour.', need]); else say(need); },
    won: function () { return 'The lamp has its oil! Well done.'; }, title: function () { return 'The lamp has its oil!'; },
    stat: function () { return S.oq.pours + (S.oq.pours === 1 ? ' pour' : ' pours'); },
    stars: function (d) { return S.refills > 0 ? 1 : S.oq.pours <= S.level.opar + (d <= 1 ? 1 : 0) ? 3 : 2; },
    hud: function () { var n = S.level.goal; text('Fill one jar with exactly ' + n + (n === 1 ? ' cup' : ' cups'), W / 2, 40, 21, S.oq.winJar >= 0 ? '#ffd66e' : '#fff3d6', 'center', true); } };

  // ---------- clear the way: slide the crates and the rolled carpets aside until the path to the lantern is open (practises planning several steps ahead) ----------
  // A crate slides up and down, a carpet slides left and right, a rock stays where it is. Every move can be taken back, so the way can always be opened.
  function slideGrid(lv, pos) { var g = [], i, q; for (i = 0; i < lv.cols * lv.rows; i++) g.push(-1); lv.rock.forEach(function (k) { g[k] = -2; }); g[lv.kr * lv.cols] = -3;
    for (i = 0; i < lv.pcs.length; i++) { var p = lv.pcs[i]; for (q = 0; q < p.len; q++) g[(p.v ? pos[i] + q : p.y) * lv.cols + (p.v ? p.x : pos[i] + q)] = i; } return g; }
  function slideOpen(lv, g) { for (var x = 1; x < lv.cols; x++) if (g[lv.kr * lv.cols + x] !== -1) return false; return true; }
  function slideRange(lv, pos, g, i) { var p = lv.pcs[i], lo = pos[i], hi = pos[i], lim = p.v ? lv.rows : lv.cols, at = function (q) { return p.v ? g[q * lv.cols + p.x] : g[p.y * lv.cols + q]; };
    while (lo > 0 && at(lo - 1) === -1) lo--; while (hi + p.len < lim && at(hi + p.len) === -1) hi++; return [lo, hi]; }
  function slideSolve(lv, pos, cap) { // the fewest slides that open the way: { n, first: [piece, where to] }, or null
    var seen = {}, q = [{ pos: pos, d: 0, first: null }], i = 0; seen[pos.join(',')] = 1;
    while (i < q.length && i < (cap || 20000)) { var e = q[i++], g = slideGrid(lv, e.pos); if (slideOpen(lv, g)) return { n: e.d, first: e.first };
      for (var k = 0; k < lv.pcs.length; k++) { var r = slideRange(lv, e.pos, g, k); for (var np = r[0]; np <= r[1]; np++) if (np !== e.pos[k]) { var t = e.pos.slice(); t[k] = np; var key = t.join(','); if (!seen[key]) { seen[key] = 1; q.push({ pos: t, d: e.d + 1, first: e.first || [k, np] }); } } } }
    return null; }
  function slideAll(lv, pos, cap) { // every place the pieces of this board can reach, and how many slides each is away from an open way
    var ids = {}, list = [pos], adj = [], i = 0, k, np, j; ids[pos.join(',')] = 0;
    while (i < list.length && i < cap) { var e = list[i], g = slideGrid(lv, e), nb = [];
      for (k = 0; k < lv.pcs.length; k++) { var r = slideRange(lv, e, g, k); for (np = r[0]; np <= r[1]; np++) if (np !== e[k]) { var t = e.slice(); t[k] = np; var key = t.join(','), id = ids[key]; if (id === undefined) { id = list.length; ids[key] = id; list.push(t); } nb.push(id); } }
      adj.push(nb); i++; }
    var dist = [], q = []; for (j = 0; j < list.length; j++) dist.push(-1);
    for (j = 0; j < list.length; j++) if (slideOpen(lv, slideGrid(lv, list[j]))) { dist[j] = 0; q.push(j); }
    for (i = 0; i < q.length; i++) { var a = adj[q[i]]; if (a) for (k = 0; k < a.length; k++) if (dist[a[k]] < 0) { dist[a[k]] = dist[q[i]] + 1; q.push(a[k]); } }
    return { list: list, dist: dist, full: adj.length >= list.length }; }
  function makeSlide(ep, li, d) {
    var R = rnd(9100 + ep * 131 + li * 17 + d * 7), rows = d >= 2 ? 4 : 3, cols = [5, 6, 6, 7, 8][d], want = [2, 3, 5, 7, 9][d] + (li >= 3 ? 1 : 0), best = null, bs = 1e9, a, k, tries;
    for (a = 0; a < (d >= 3 ? 9 : 7) && bs > 0.4; a++) {
      // the board is laid out with the way open, so it can always be opened again; then the pieces are slid to a start that is as far from open as the level asks
      var kr = R() < 0.5 ? 0 : rows - 1, lo = kr === 0 ? 1 : 0, hi = kr === 0 ? rows - 1 : rows - 2, span = hi - lo + 1, lv = { rows: rows, cols: cols, kr: kr, pcs: [], rock: [] }, g = [], pos = [];
      for (k = 0; k < rows * cols; k++) g.push(-1); g[kr * cols] = -3;
      var put = function (v, x, y, len) { var q; if (v ? y + len > hi + 1 : x + len > cols) return false; for (q = 0; q < len; q++) if (g[(v ? y + q : y) * cols + (v ? x : x + q)] !== -1) return false;
        for (q = 0; q < len; q++) g[(v ? y + q : y) * cols + (v ? x : x + q)] = lv.pcs.length; lv.pcs.push({ v: v, x: x, y: y, len: len }); pos.push(v ? y : x); return true; };
      var nv = [2, 2, 3, 3, 4][d] + Math.floor(R() * 2), nh = [1, 2, 3, 4, 6][d] + Math.floor(R() * 2), cnt = 0;
      for (tries = 0; tries < 40 && cnt < nv; tries++) { var len = span >= 3 && R() < 0.3 ? 3 : 2; if (put(true, 1 + Math.floor(R() * (cols - 1)), lo + Math.floor(R() * (span - len + 1)), len)) cnt++; } // crates: they can slide across the path
      for (tries = 0, cnt = 0; tries < 60 && cnt < nh; tries++) { if (put(false, Math.floor(R() * cols), lo + Math.floor(R() * span), R() < (cols >= 6 ? 0.4 : 0.15) ? 3 : 2)) cnt++; } // carpets: they hold the crates in
      if (d >= 2) for (tries = 0; tries < 6 && lv.rock.length < (d >= 4 ? 2 : 1); tries++) { k = Math.floor(R() * rows * cols); if (g[k] === -1 && Math.floor(k / cols) !== kr) { g[k] = -2; lv.rock.push(k); } }
      var all = slideAll(lv, pos, 12000), pick = -1, pd = 1e9; for (k = 0; k < all.dist.length; k++) if (all.dist[k] >= 1) { var df = Math.abs(all.dist[k] - want) + R() * 0.45; if (df < pd) { pd = df; pick = k; } }
      if (pick < 0) continue; var sol = all.full ? { n: all.dist[pick] } : slideSolve(lv, all.list[pick], 30000); if (!sol || sol.n < 1) continue;
      var sc = Math.abs(sol.n - want) + R() * 0.3; if (sc < bs) { bs = sc; lv.spar = sol.n; lv.pos0 = all.list[pick]; best = lv; } }
    if (!best) best = { rows: rows, cols: cols, kr: 0, pcs: [{ v: true, x: 2, y: 0, len: 2 }], rock: [], spar: 1, pos0: [0] }; // never happens in practice: one crate to slide
    best.x0 = Math.floor((COLS - cols) / 2); return best;
  }
  function startSlide() { var lv = S.level; S.bq = { pos: lv.pos0.slice(), sel: -1, drag: null, slides: 0, anim: null, run: 0, winAt: 0, mv: null, tip: !(ME && ME.tut && ME.tut.B) }; }
  function slideCell(x, y) { var lv = S.level, cx = Math.floor((x - OX) / CELL) - lv.x0, cy = Math.floor((y - OY) / CH); return cx < 0 || cy < 0 || cx >= lv.cols || cy >= lv.rows ? null : [cx, cy]; }
  function slideHint() { var lv = S.level, bq = S.bq; if (bq.run) return; var sol = slideSolve(lv, bq.pos, 30000); if (!sol || !sol.first) return; bq.mv = sol.first; bq.sel = sol.first[0]; S.hint = sol.first[0]; S.hintT = S.t; say('Try sliding the glowing one.'); }
  function slideDo(i, np) { var lv = S.level, bq = S.bq; if (np === bq.pos[i]) return;
    if (S.flames <= 0) { showEarn(); return; }
    S.flames--; bq.slides++; S.moves++; S.lastMoveT = S.t; bq.anim = { i: i, from: bq.pos[i] + (bq.drag && bq.drag.i === i ? bq.drag.off : 0), t0: S.t }; bq.pos[i] = np; bq.mv = null; S.hint = -1; sfxTurn(); S.llKick = S.t;
    if (slideOpen(lv, slideGrid(lv, bq.pos))) { bq.run = S.t + 0.3; bq.sel = -1; sfxLit(2); }
    else if (bq.tip) { bq.tip = false; say('Crates slide up and down. Carpets slide left and right.'); } }
  function slideDown(x, y) {
    var lv = S.level, bq = S.bq, c = slideCell(x, y); if (bq.run) return;
    if (!c) { bq.sel = -1; return; }
    var g = slideGrid(lv, bq.pos), w = g[c[1] * lv.cols + c[0]];
    if (w === -3) { var kp = cellXY(lv.x0, lv.kr); tickle(kp[0], kp[1]); return; }
    if (w === -2) { say('The rock stays where it is.'); tone(140, 0, 0.12, 0.2, 'square'); return; }
    if (w >= 0) { var r = slideRange(lv, bq.pos, g, w); bq.drag = { i: w, x0: x, y0: y, off: 0, lo: r[0] - bq.pos[w], hi: r[1] - bq.pos[w], moved: false }; bq.sel = w; S.lastMoveT = S.t; if (audio()) tone(520, 0, 0.07, 0.07, 'sine'); return; }
    if (bq.sel >= 0) { var p = lv.pcs[bq.sel], ps = bq.pos[bq.sel], q = p.v ? c[1] : c[0]; // a tap on an empty place in the line of the chosen piece: it slides there
      if (p.v ? c[0] !== p.x : c[1] !== p.y) { bq.sel = -1; return; }
      var r2 = slideRange(lv, bq.pos, g, bq.sel), np = Math.max(r2[0], Math.min(r2[1], q > ps ? q - p.len + 1 : q));
      if (np === ps) { say('It cannot go that way.'); tone(180, 0, 0.12, 0.12, 'triangle'); return; } slideDo(bq.sel, np); } }
  function slideMove(x, y) { var dg = S.bq && S.bq.drag; if (!dg) return; var p = S.level.pcs[dg.i], dl = p.v ? (y - dg.y0) / CH : (x - dg.x0) / CELL; if (Math.abs(p.v ? y - dg.y0 : x - dg.x0) > 14) dg.moved = true; dg.off = Math.max(dg.lo, Math.min(dg.hi, dl)); }
  function slideUp() { var bq = S.bq, dg = bq && bq.drag; if (!dg) return; if (!S.won && !bq.run && !S.earnOpen && dg.moved) { var np = bq.pos[dg.i] + Math.round(dg.off); if (np !== bq.pos[dg.i]) slideDo(dg.i, np); else if (dg.lo === 0 && dg.hi === 0) { say('It cannot go that way.'); tone(180, 0, 0.12, 0.12, 'triangle'); } } bq.drag = null; }
  var CARPET = [['#a83232', '#f0c160'], ['#1f6f8c', '#f4e3b0'], ['#5b3f9c', '#f0c160'], ['#2f7d52', '#f4e3b0']];
  function drawSlidePiece(p, i, at, sel, hot) {
    var lv = S.level, a = cellXY(lv.x0 + (p.v ? p.x : at), p.v ? at : p.y), x = a[0] - CELL / 2 + 6, y = a[1] - CH / 2 + 7, w = (p.v ? 1 : p.len) * CELL - 12, h = (p.v ? p.len : 1) * CH - 10, k, g;
    shadow(x + w / 2 + 5, y + h + 3, w * 0.5, 8, 0.45);
    if (p.v) { // a wooden crate with brass bands
      ctx.fillStyle = '#3a2412'; roundRect(x, y + 8, w, h, 9); ctx.fill(); g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#8a5a2a'); g.addColorStop(0.5, '#b98244'); g.addColorStop(1, '#7a4c20'); ctx.fillStyle = g; roundRect(x, y, w, h, 9); ctx.fill(); ctx.strokeStyle = 'rgba(40,22,6,.9)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.strokeStyle = 'rgba(50,28,8,.45)'; ctx.lineWidth = 1.5; ctx.beginPath(); for (k = 1; k < 4; k++) { ctx.moveTo(x + w * k / 4, y + 5); ctx.lineTo(x + w * k / 4, y + h - 5); } ctx.stroke();
      ctx.fillStyle = '#d9ad52'; ctx.strokeStyle = 'rgba(60,36,6,.8)'; [0.16, 0.84].forEach(function (f) { ctx.fillRect(x + 2, y + h * f - 5, w - 4, 10); ctx.strokeRect(x + 2, y + h * f - 5, w - 4, 10); });
    } else { // a rolled carpet
      var c = CARPET[i % CARPET.length]; ctx.fillStyle = 'rgba(20,10,10,.7)'; roundRect(x, y + 8, w, h, h / 2); ctx.fill(); g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, c[0]); g.addColorStop(0.45, c[0]); g.addColorStop(1, 'rgba(20,10,20,.9)'); ctx.fillStyle = c[0]; roundRect(x, y, w, h, h / 2); ctx.fill(); ctx.fillStyle = g; ctx.globalAlpha = 0.55; ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = 'rgba(30,14,10,.9)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.save(); roundRect(x, y, w, h, h / 2); ctx.clip(); ctx.fillStyle = c[1]; for (k = 0; k < p.len * 2; k++) { var sx = x + w * (k + 0.5) / (p.len * 2); ctx.fillRect(sx - 4, y, 8, h); ctx.beginPath(); ctx.moveTo(sx + 14, y + h / 2 - 9); ctx.lineTo(sx + 23, y + h / 2); ctx.lineTo(sx + 14, y + h / 2 + 9); ctx.lineTo(sx + 5, y + h / 2); ctx.closePath(); ctx.fill(); } ctx.restore();
      ctx.fillStyle = 'rgba(255,240,210,.9)'; ctx.strokeStyle = 'rgba(30,14,10,.9)'; ctx.beginPath(); ctx.ellipse(x + w - 9, y + h / 2, 7, h / 2 - 3, 0, 0, 6.283); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(x + w - 9, y + h / 2, 3, 0, 6.283); ctx.stroke(); }
    // two small arrows say which way it slides
    var cx = x + w / 2, cy = y + h / 2; ctx.fillStyle = sel ? '#fff7d6' : 'rgba(255,247,214,.8)'; ctx.strokeStyle = 'rgba(30,16,4,.8)'; ctx.lineWidth = 1.5;
    [-1, 1].forEach(function (s) { ctx.beginPath(); if (p.v) { ctx.moveTo(cx, cy + s * 24); ctx.lineTo(cx - 10, cy + s * 11); ctx.lineTo(cx + 10, cy + s * 11); } else { ctx.moveTo(cx + s * 26, cy); ctx.lineTo(cx + s * 13, cy - 10); ctx.lineTo(cx + s * 13, cy + 10); } ctx.closePath(); ctx.fill(); ctx.stroke(); });
    if (sel || hot) { var pu = 0.5 + 0.5 * Math.sin(S.t * 3.4); ctx.strokeStyle = 'rgba(255,226,140,' + (0.6 + 0.4 * pu) + ')'; ctx.lineWidth = hot ? 5 : 3.5; roundRect(x - 3, y - 3, w + 6, h + 6, 12); ctx.stroke(); if (hot) { ctx.globalCompositeOperation = 'lighter'; glow(ctx, cx, cy, Math.max(w, h) * 0.8, '255,214,120', 0.2 + 0.2 * pu); ctx.globalCompositeOperation = 'source-over'; } }
  }
  function frameSlide(dt) {
    var lv = S.level, bq = S.bq, winE = S.won ? Math.min(1, (S.t - S.wonT) / 1.6) : 0, k, i, tw = CELL - 8, th = CH - 6, kp = cellXY(lv.x0, lv.kr), ex = cellXY(lv.x0 + lv.cols, lv.kr), run = bq.run ? Math.max(0, Math.min(1, (S.t - bq.run) / 1.2)) : 0;
    if (!S.won && bq.run && run >= 1) winNow();
    if (!S.won && !bq.run && !S.earnOpen && !bq.drag && S.d <= 1 && S.t - S.lastMoveT > 18) { slideHint(); S.lastMoveT = S.t; }
    var llx = kp[0] + (ex[0] - 34 - kp[0]) * run * run * (3 - 2 * run);
    drawScene(dt, S.won ? 1 : 0.15 + 0.2 * run, winE);
    nightOver(0.6 * (1 - winE) * (1 - 0.4 * run), function () { for (var q = 0; q < lv.cols; q++) { var p = cellXY(lv.x0 + q, lv.kr); glow(dctx, p[0], p[1], 110, '0,0,0', 0.5 + 0.4 * run); } glow(dctx, llx, kp[1] - 10, 190, '0,0,0', 0.92); glow(dctx, ex[0], ex[1] - 50, 150 + 150 * run, '0,0,0', 0.7); });
    S.level.poles.forEach(function (c, q) { drawPoleFx(q); });
    for (k = 0; k < lv.cols * lv.rows; k++) { var p = cellXY(lv.x0 + k % lv.cols, Math.floor(k / lv.cols)), x = p[0] - tw / 2, y = p[1] - th / 2 + 4, path = Math.floor(k / lv.cols) === lv.kr; // the ground, with the path of Little Light a little brighter
      ctx.fillStyle = path ? 'rgba(' + Math.round(150 + 70 * run) + ',' + Math.round(118 + 56 * run) + ',70,' + (0.5 + 0.2 * run) + ')' : 'rgba(40,48,86,.62)'; roundRect(x, y, tw, th, 9); ctx.fill(); ctx.strokeStyle = path ? 'rgba(255,236,170,.75)' : 'rgba(190,202,240,.4)'; ctx.lineWidth = 1.6; ctx.stroke();
      if (path && k % lv.cols) { var ph = (S.t * 1.4 + (k % lv.cols) * 0.3) % 1; ctx.strokeStyle = 'rgba(255,244,200,' + (0.25 + 0.5 * Math.abs(Math.sin(ph * Math.PI))) + ')'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(p[0] - 10, p[1] - 8); ctx.lineTo(p[0] + 2, p[1] + 4); ctx.lineTo(p[0] - 10, p[1] + 16); ctx.stroke(); } }
    // the lantern at the end of the path
    var im = S.won || run >= 1 ? IMG.lanOn : IMG.lanOff, lh = Math.min(150, CH * 1.7), lw = im.ok ? lh * im.naturalWidth / im.naturalHeight : lh * 0.5; shadow(ex[0], ex[1] + CH * 0.32, 34, 8, 0.5);
    if (run > 0) { ctx.globalCompositeOperation = 'lighter'; glow(ctx, ex[0], ex[1] - lh * 0.3, 150 * run + 40, '255,190,80', 0.5 * run); ctx.globalCompositeOperation = 'source-over'; }
    if (im.ok) ctx.drawImage(im, ex[0] - lw / 2, ex[1] + CH * 0.3 - lh, lw, lh);
    lv.rock.forEach(function (rk) { drawRock([lv.x0 + rk % lv.cols, Math.floor(rk / lv.cols)]); });
    var list = lv.pcs.map(function (p, j) { var at = bq.pos[j]; if (bq.drag && bq.drag.i === j && bq.drag.moved) at += bq.drag.off; else if (bq.anim && bq.anim.i === j) { var f = Math.min(1, (S.t - bq.anim.t0) / 0.16); at = bq.anim.from + (at - bq.anim.from) * f * (2 - f); } return [p, j, at]; });
    list.sort(function (a, b) { return (a[0].v ? a[2] : a[0].y) - (b[0].v ? b[2] : b[0].y); });
    list.forEach(function (e) { drawSlidePiece(e[0], e[1], e[2], bq.sel === e[1] && !bq.run, S.hint === e[1] && S.t - S.hintT < 7 && !bq.run); });
    if (bq.mv && S.t - S.hintT < 7 && !bq.run) { var hp = lv.pcs[bq.mv[0]], ha = cellXY(lv.x0 + (hp.v ? hp.x : bq.mv[1]), hp.v ? bq.mv[1] : hp.y), pu = 0.5 + 0.5 * Math.sin(S.t * 3.4); // where the glowing piece should go
      ctx.setLineDash([10, 8]); ctx.strokeStyle = 'rgba(255,236,170,' + (0.5 + 0.5 * pu) + ')'; ctx.lineWidth = 3.5; roundRect(ha[0] - CELL / 2 + 6, ha[1] - CH / 2 + 7, (hp.v ? 1 : hp.len) * CELL - 12, (hp.v ? hp.len : 1) * CH - 10, 12); ctx.stroke(); ctx.setLineDash([]); }
    driftMotes(0.12 + 0.25 * winE); drawParts(dt);
    llAt(llx, kp[1] - 2, llSize() * 0.86, S.won ? 'cheer' : '');
    winGlow(winE); drawHud(0); if (S.won) drawWin();
  }
  G2.B = { name: 'Clear the way', make: makeSlide, start: startSlide, tap: slideDown, move: slideMove, up: slideUp, frame: frameSlide, hint: slideHint,
    budget: function () { return Math.max(4, Math.ceil(S.level.spar * 1.7) + 1); },
    intro: function (nw) { say(nw ? 'New game: clear the way! Slide the crates and the carpets aside, and open my path to the lantern.' : 'Clear the way to the lantern.'); },
    won: function () { return 'The way is open! Well done.'; }, title: function () { return 'The way is open!'; },
    stat: function () { return S.bq.slides + (S.bq.slides === 1 ? ' slide' : ' slides'); },
    stars: function (d) { return S.refills > 0 ? 1 : S.bq.slides <= S.level.spar + (d <= 1 ? 2 : 1) ? 3 : 2; },
    hud: function () { text('Open the path to the lantern', W / 2, 40, 21, S.bq.run ? '#ffd66e' : '#fff3d6', 'center', true); } };

  // ---------- tile pairs: turn two tiles and find the two that are the same (practises remembering where things are) ----------
  var TILEC = ['#c8402e', '#2c6fc0', '#2f9a63', '#d0901a', '#7b48b4', '#14837c'], TILEN = 12;
  function tileSign(m, x, y, r) { // twelve plain signs from the world of the stories: none of them is a person or a sacred thing
    var k, a; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.beginPath();
    if (m === 0) { for (k = 0; k < 16; k++) { a = k * Math.PI / 8 - Math.PI / 2; var rr = k % 2 ? r * 0.56 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); } // an eight-pointed star
    else if (m === 1) { ctx.arc(x, y, r * 0.92, 0.9, 5.4); ctx.arc(x + r * 0.34, y, r * 0.66, 4.95, 1.33, true); ctx.closePath(); ctx.fill(); } // a new moon
    else if (m === 2) { ctx.moveTo(x - r * 0.42, y - r * 0.5); ctx.lineTo(x + r * 0.42, y - r * 0.5); ctx.lineTo(x + r * 0.56, y + r * 0.62); ctx.lineTo(x - r * 0.56, y + r * 0.62); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.arc(x, y - r * 0.62, r * 0.26, Math.PI, 0); ctx.lineWidth = r * 0.16; ctx.stroke(); ctx.fillRect(x - r * 0.68, y + r * 0.66, r * 1.36, r * 0.2); } // a lantern
    else if (m === 3) { ctx.moveTo(x - r * 0.26, y - r * 0.9); ctx.lineTo(x + r * 0.26, y - r * 0.9); ctx.lineTo(x + r * 0.2, y - r * 0.44); ctx.quadraticCurveTo(x + r * 0.92, y + r * 0.1, x + r * 0.5, y + r * 0.9); ctx.lineTo(x - r * 0.5, y + r * 0.9); ctx.quadraticCurveTo(x - r * 0.92, y + r * 0.1, x - r * 0.2, y - r * 0.44); ctx.closePath(); ctx.fill(); } // a water jug
    else if (m === 4) { ctx.moveTo(x, y - r * 0.9); ctx.lineTo(x + r, y + r * 0.8); ctx.lineTo(x + r * 0.26, y + r * 0.8); ctx.lineTo(x, y + r * 0.1); ctx.lineTo(x - r * 0.26, y + r * 0.8); ctx.lineTo(x - r, y + r * 0.8); ctx.closePath(); ctx.fill(); } // a tent
    else if (m === 5) { ctx.moveTo(x, y - r); ctx.bezierCurveTo(x + r * 0.9, y - r * 0.1, x + r * 0.7, y + r * 0.95, x, y + r * 0.95); ctx.bezierCurveTo(x - r * 0.7, y + r * 0.95, x - r * 0.9, y - r * 0.1, x, y - r); ctx.fill(); } // a drop of water
    else if (m === 6) { ctx.arc(x - r * 0.45, y - r * 0.3, r * 0.42, 0, 6.283); ctx.lineWidth = r * 0.2; ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - r * 0.12, y + r * 0.02); ctx.lineTo(x + r * 0.8, y + r * 0.8); ctx.moveTo(x + r * 0.42, y + r * 0.48); ctx.lineTo(x + r * 0.7, y + r * 0.22); ctx.stroke(); } // a key
    else if (m === 7) { ctx.moveTo(x - r, y + r * 0.2); ctx.lineTo(x + r, y + r * 0.2); ctx.lineTo(x + r * 0.6, y + r * 0.85); ctx.lineTo(x - r * 0.6, y + r * 0.85); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(x + r * 0.05, y - r * 0.95); ctx.lineTo(x + r * 0.75, y + r * 0.02); ctx.lineTo(x + r * 0.05, y + r * 0.02); ctx.closePath(); ctx.fill(); } // a boat
    else if (m === 8) { ctx.moveTo(x, y - r * 0.9); ctx.lineTo(x + r * 0.9, y); ctx.lineTo(x, y + r * 0.9); ctx.lineTo(x - r * 0.9, y); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.moveTo(x, y - r * 0.5); ctx.lineTo(x + r * 0.5, y); ctx.lineTo(x, y + r * 0.5); ctx.lineTo(x - r * 0.5, y); ctx.closePath(); ctx.fill(); } // a gem
    else if (m === 9) { ctx.moveTo(x, y - r * 0.55); ctx.quadraticCurveTo(x + r * 0.5, y - r * 0.95, x + r, y - r * 0.6); ctx.lineTo(x + r, y + r * 0.6); ctx.quadraticCurveTo(x + r * 0.5, y + r * 0.3, x, y + r * 0.7); ctx.quadraticCurveTo(x - r * 0.5, y + r * 0.3, x - r, y + r * 0.6); ctx.lineTo(x - r, y - r * 0.6); ctx.quadraticCurveTo(x - r * 0.5, y - r * 0.95, x, y - r * 0.55); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = r * 0.1; ctx.beginPath(); ctx.moveTo(x, y - r * 0.5); ctx.lineTo(x, y + r * 0.62); ctx.stroke(); } // an open book
    else if (m === 10) { ctx.moveTo(x - r, y + r * 0.8); ctx.lineTo(x - r * 0.3, y - r * 0.5); ctx.lineTo(x + r * 0.05, y + r * 0.05); ctx.lineTo(x + r * 0.4, y - r * 0.85); ctx.lineTo(x + r, y + r * 0.8); ctx.closePath(); ctx.fill(); } // mountains
    else { ctx.fillRect(x - r * 0.1, y - r * 0.1, r * 0.2, r); for (k = 0; k < 5; k++) { a = -Math.PI / 2 + (k - 2) * 0.62; ctx.beginPath(); ctx.moveTo(x, y - r * 0.05); ctx.quadraticCurveTo(x + Math.cos(a) * r * 0.7, y - r * 0.05 + Math.sin(a) * r * 0.9, x + Math.cos(a) * r * 1.02, y - r * 0.05 + Math.sin(a) * r * 0.5); ctx.lineWidth = r * 0.2; ctx.stroke(); } } // a palm tree
  }
  function makePairs(ep, li, d) {
    var R = rnd(4700 + ep * 131 + li * 17 + d * 7), gc = [4, 4, 5, 6, 7][d], gr = [2, 3, 4, 4, 4][d], pairs = gc * gr / 2, ms = [], faces = [], k, i;
    for (k = 0; k < TILEN; k++) ms.push(k); for (k = TILEN - 1; k > 0; k--) { i = Math.floor(R() * (k + 1)); var t = ms[k]; ms[k] = ms[i]; ms[i] = t; }
    var base = d >= 3 ? 8 : pairs; for (k = 0; k < pairs; k++) { var m = ms[k % base], c = k < base ? m % 6 : (m + 3) % 6; faces.push(m + c * 16, m + c * 16); } // on the harder levels some signs come twice, in two colours
    for (k = faces.length - 1; k > 0; k--) { i = Math.floor(R() * (k + 1)); t = faces[k]; faces[k] = faces[i]; faces[i] = t; }
    var s = Math.min(138, Math.floor(496 / gr) - 12, Math.floor(1040 / gc) - 12); return { gc: gc, gr: gr, faces: faces, pairs: pairs, s: s, peek: [2.8, 1.8, 0, 0, 0][d] };
  }
  function startPairs() { var lv = S.level, z = function () { return false; }; S.fq = { up: lv.faces.map(z), done: lv.faces.map(z), flipT: lv.faces.map(function () { return -9; }), open: [], backAt: 0, found: 0, miss: 0, peekEnd: lv.peek ? S.t + 0.8 + lv.peek : 0, winAt: 0, hA: -1, hB: -1 }; }
  function pairXY(k) { var lv = S.level, st = lv.s + 12; return [W / 2 + (k % lv.gc - (lv.gc - 1) / 2) * st, 372 + (Math.floor(k / lv.gc) - (lv.gr - 1) / 2) * st]; }
  function pairsClose() { var fq = S.fq; fq.open.forEach(function (k) { fq.up[k] = false; fq.flipT[k] = S.t; }); fq.open = []; fq.backAt = 0; }
  function pairsHint() { var lv = S.level, fq = S.fq, a = -1, b = -1, k; if (fq.winAt || S.t < fq.peekEnd) return; if (fq.backAt) pairsClose();
    if (fq.open.length === 1) a = fq.open[0]; else for (k = 0; k < lv.faces.length && a < 0; k++) if (!fq.done[k]) a = k;
    for (k = 0; k < lv.faces.length; k++) if (k !== a && !fq.done[k] && lv.faces[k] === lv.faces[a]) b = k;
    fq.hA = a; fq.hB = b; S.hintT = S.t; say('Look! These two are the same.'); }
  function pairsTap(x, y) {
    var lv = S.level, fq = S.fq, k, best = -1; if (fq.winAt || S.t < fq.peekEnd) return;
    for (k = 0; k < lv.faces.length; k++) { var p = pairXY(k); if (Math.abs(x - p[0]) <= lv.s / 2 + 5 && Math.abs(y - p[1]) <= lv.s / 2 + 5) best = k; }
    if (best < 0) { if (onLL(x, y, 76, 610, 0.8)) tickle(76, 600); return; }
    if (fq.backAt) pairsClose(); // no need to wait: the next tap turns the two tiles back
    if (fq.done[best] || fq.up[best]) return;
    if (S.flames <= 0) { showEarn(); return; }
    fq.up[best] = true; fq.flipT[best] = S.t; fq.open.push(best); S.lastMoveT = S.t; fq.hA = fq.hB = -1; if (audio()) tone(620, 0, 0.09, 0.08, 'sine', 880);
    if (fq.open.length < 2) return;
    var a = fq.open[0], b = fq.open[1]; S.moves++;
    if (lv.faces[a] === lv.faces[b]) { fq.done[a] = fq.done[b] = true; fq.open = []; fq.found++; S.llKick = S.t; sfxChime(fq.found - 1); [a, b].forEach(function (q) { var p2 = pairXY(q); burst(p2[0], p2[1], 12, '255,230,160', 90); }); if (fq.found >= lv.pairs) fq.winAt = S.t + 1; }
    else { fq.miss++; S.flames--; fq.backAt = S.t + 1.1; if (audio()) tone(200, 0.2, 0.14, 0.09, 'triangle'); }
  }
  function framePairs(dt) {
    var lv = S.level, fq = S.fq, winE = S.won ? Math.min(1, (S.t - S.wonT) / 1.8) : 0, s = lv.s, k, peek = S.t < fq.peekEnd, hint = S.t - S.hintT < 1.6;
    if (!S.won && fq.winAt && S.t >= fq.winAt) winNow();
    if (fq.backAt && S.t >= fq.backAt) pairsClose();
    if (!S.won && !fq.winAt && !S.earnOpen && !peek && S.d <= 1 && S.t - S.lastMoveT > 20) { pairsHint(); S.lastMoveT = S.t; }
    if (fq.peekEnd && !fq.peekDone && !peek) { fq.peekDone = true; lv.faces.forEach(function (f, q) { fq.flipT[q] = S.t; }); S.lastMoveT = S.t; }
    drawScene(dt, S.won ? 1 : 0.1 + 0.3 * fq.found / lv.pairs, winE);
    ctx.fillStyle = 'rgba(8,9,34,' + 0.74 * (1 - winE) + ')'; ctx.fillRect(0, -YO, W, VH);
    var bw = lv.gc * (s + 12) + 28, bh = lv.gr * (s + 12) + 28; ctx.globalAlpha = 1 - 0.75 * winE; ctx.fillStyle = 'rgba(5,50,48,.7)'; roundRect(W / 2 - bw / 2, 372 - bh / 2, bw, bh, 26); ctx.fill(); ctx.strokeStyle = 'rgba(255,214,120,.75)'; ctx.lineWidth = 2; ctx.stroke(); ctx.globalAlpha = 1;
    for (k = 0; k < lv.faces.length; k++) {
      var p = pairXY(k), f = Math.min(1, (S.t - fq.flipT[k]) / 0.24), want = fq.up[k] || fq.done[k] || (hint && (k === fq.hA || k === fq.hB)), shown = peek ? S.t - (fq.peekEnd - lv.peek) > 0 : want;
      var face = peek || (hint && (k === fq.hA || k === fq.hB)) ? shown : (f < 0.5 ? !want : want), sx = peek || hint ? 1 : Math.max(0.06, Math.abs(Math.cos(f * Math.PI))), m = lv.faces[k] % 16, c = TILEC[Math.floor(lv.faces[k] / 16)], x = p[0], y = p[1], w = s * sx, lift = fq.done[k] ? 0 : want ? 3 : 0;
      ctx.globalAlpha = fq.done[k] ? Math.max(0.25, (0.82 - 0.5 * winE)) : 1;
      ctx.fillStyle = 'rgba(4,6,20,.5)'; roundRect(x - w / 2 + 3, y - s / 2 + 6, w, s, 14); ctx.fill();
      if (face) { ctx.fillStyle = fq.done[k] ? '#fff2cf' : '#fcefd7'; roundRect(x - w / 2, y - s / 2 - lift, w, s, 14); ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 5; ctx.stroke(); ctx.save(); ctx.translate(x, y - lift); ctx.scale(sx, 1); ctx.fillStyle = c; ctx.strokeStyle = c; tileSign(m, 0, 0, s * 0.3); ctx.restore();
        if (fq.done[k]) { ctx.globalCompositeOperation = 'lighter'; glow(ctx, x, y, s * 0.8, '255,200,100', 0.22); ctx.globalCompositeOperation = 'source-over'; } }
      else { var g = ctx.createLinearGradient(x - w / 2, y - s / 2, x + w / 2, y + s / 2); g.addColorStop(0, '#0d7a74'); g.addColorStop(1, '#05504c'); ctx.fillStyle = g; roundRect(x - w / 2, y - s / 2, w, s, 14); ctx.fill(); ctx.strokeStyle = '#f0c160'; ctx.lineWidth = 3; ctx.stroke();
        ctx.save(); ctx.translate(x, y); ctx.scale(sx, 1); ctx.strokeStyle = 'rgba(240,193,96,.85)'; ctx.lineWidth = 2.5; ctx.strokeRect(-s * 0.2, -s * 0.2, s * 0.4, s * 0.4); ctx.rotate(Math.PI / 4); ctx.strokeRect(-s * 0.2, -s * 0.2, s * 0.4, s * 0.4); ctx.restore(); } // the back of a tile: two squares that make a star
      ctx.globalAlpha = 1; }
    drawParts(dt);
    llAt(76, 610, 0.8, S.won ? 'cheer' : '');
    winGlow(winE); drawHud(0); if (S.won) drawWin();
  }
  G2.F = { name: 'Tile pairs', low: true, make: makePairs, start: startPairs, tap: pairsTap, frame: framePairs, hint: pairsHint,
    budget: function () { return Math.ceil(S.level.pairs * 1.5) + 2; },
    intro: function (nw) { var pk = S.level.peek ? ' Look closely first!' : ''; if (nw) say2('New game: tile pairs! Turn two tiles. Find the two that are the same.' + pk, ['New game: tile pairs! Turn two tiles, and find the two that are the same.'].concat(pk ? ['Look closely first!'] : [])); else say2('Find the tiles that are the same.' + pk, ['Find the tiles that are the same.'].concat(pk ? ['Look closely first!'] : [])); },
    won: function () { return 'You found every pair! Well done.'; }, title: function () { return 'Every pair is found!'; },
    stat: function () { return S.fq.miss + (S.fq.miss === 1 ? ' miss' : ' misses'); },
    stars: function (d) { return S.refills > 0 ? 1 : S.fq.miss <= Math.ceil(S.level.pairs * (d <= 1 ? 1.3 : 1)) ? 3 : 2; },
    hud: function () { var n = S.level.pairs, st = Math.min(26, 360 / n), x0 = W / 2 - (n - 1) * st / 2; for (var i = 0; i < n; i++) { var on = i < S.fq.found; if (on) { ctx.globalCompositeOperation = 'lighter'; glow(ctx, x0 + i * st, 38, 13, '255,190,80', 0.6); ctx.globalCompositeOperation = 'source-over'; } ctx.fillStyle = on ? '#ffd66e' : 'rgba(120,130,170,.6)'; roundRect(x0 + i * st - 8, 30, 16, 16, 4); ctx.fill(); } } };

  // ---------- the dark way: look at the paths while they are lit, then lead Little Light to the lanterns in the dark (practises keeping a path in mind) ----------
  // Little Light only lights what is near. The paths walked stay a little brighter for younger children. There is no way to lose: every step can be walked back.
  function mazeOpen(lv, k, dr) { var x = k % lv.gc, y = (k - x) / lv.gc; return dr === 0 ? x < lv.gc - 1 && !lv.wr[k] : dr === 1 ? x > 0 && !lv.wr[k - 1] : dr === 2 ? y < lv.gr - 1 && !lv.wd[k] : y > 0 && !lv.wd[k - lv.gc]; }
  function mazeStep(lv, k, dr) { return k + [1, -1, lv.gc, -lv.gc][dr]; }
  function mazeDist(lv, from) { var n = lv.gc * lv.gr, dist = [], q = [from], i = 0, dr; for (dr = 0; dr < n; dr++) dist.push(-1); dist[from] = 0;
    while (i < q.length) { var k = q[i++]; for (dr = 0; dr < 4; dr++) if (mazeOpen(lv, k, dr)) { var t = mazeStep(lv, k, dr); if (dist[t] < 0) { dist[t] = dist[k] + 1; q.push(t); } } } return dist; }
  function makeDark(ep, li, d) {
    var R = rnd(3900 + ep * 131 + li * 17 + d * 7), gc = [7, 8, 10, 11, 13][d], gr = [4, 5, 5, 6, 7][d], n = gc * gr, lv = { gc: gc, gr: gr, wr: [], wd: [] }, k, dr, seen = [], stack = [], i;
    for (k = 0; k < n; k++) { lv.wr.push(true); lv.wd.push(true); seen.push(false); }
    var start = gc * Math.floor(gr / 2); stack.push(start); seen[start] = true;
    while (stack.length) { k = stack[stack.length - 1]; var x = k % gc, y = (k - x) / gc, opts = []; // a walk that carves one winding path to every place
      if (x < gc - 1 && !seen[k + 1]) opts.push(0); if (x > 0 && !seen[k - 1]) opts.push(1); if (y < gr - 1 && !seen[k + gc]) opts.push(2); if (y > 0 && !seen[k - gc]) opts.push(3);
      if (!opts.length) { stack.pop(); continue; } dr = opts[Math.floor(R() * opts.length)]; var t = mazeStep(lv, k, dr);
      if (dr === 0) lv.wr[k] = false; else if (dr === 1) lv.wr[k - 1] = false; else if (dr === 2) lv.wd[k] = false; else lv.wd[k - gc] = false; seen[t] = true; stack.push(t); }
    var extra = Math.round(n * [0.16, 0.12, 0.09, 0.06, 0.04][d]); for (i = 0; i < extra * 6 && extra > 0; i++) { k = Math.floor(R() * n); if (R() < 0.5) { if (k % gc < gc - 1 && lv.wr[k]) { lv.wr[k] = false; extra--; } } else if (k < n - gc && lv.wd[k]) { lv.wd[k] = false; extra--; } } // a few more openings: more than one way round
    var nl = [1, 2, 2, 3, 3][d], lan = [], ds = [mazeDist(lv, start)];
    while (lan.length < nl) { var bk = 0, bv = -1; for (k = 0; k < n; k++) { var v = 1e9; ds.forEach(function (q) { v = Math.min(v, q[k]); }); if (v > bv) { bv = v; bk = k; } } lan.push(bk); ds.push(mazeDist(lv, bk)); } // the lanterns stand far from the start and far from each other
    var best = 1e9, perm = function (left, at, len) { if (!left.length) { best = Math.min(best, len); return; } left.forEach(function (q, j) { perm(left.filter(function (z, zi) { return zi !== j; }), q, len + mazeDist(lv, at)[q]); }); }; perm(lan, start, 0);
    lv.start = start; lv.lan = lan; lv.opt = best; lv.peek = [4.5, 4, 3.5, 3, 2.5][d] + (nl - 1) * 0.5; lv.rad = [2.3, 2.1, 1.9, 1.7, 1.6][d]; lv.trail = d <= 2;
    lv.cs = Math.min(100, Math.floor(1060 / gc), Math.floor(500 / gr)); lv.x0 = W / 2 - gc * lv.cs / 2; lv.y0 = 122 + (500 - gr * lv.cs) / 2; return lv;
  }
  function darkXY(k) { var lv = S.level, x = k % lv.gc; return [lv.x0 + (x + 0.5) * lv.cs, lv.y0 + ((k - x) / lv.gc + 0.5) * lv.cs]; }
  function startDark() { var lv = S.level; S.dq = { at: lv.start, from: lv.start, mt: -9, path: [], steps: 0, got: lv.lan.map(function () { return false; }), seen: lv.wr.map(function () { return 0; }), t0: S.t, winAt: 0, route: null, bump: -9, bumpD: 0 }; S.dq.seen[lv.start] = 1; }
  function darkLeft() { var lv = S.level, dq = S.dq, ds = mazeDist(lv, dq.path.length ? dq.path[dq.path.length - 1] : dq.at), best = -1; lv.lan.forEach(function (c, j) { if (!dq.got[j] && (best < 0 || ds[c] < ds[lv.lan[best]])) best = j; }); return best; }
  function darkRoute() { // the steps from Little Light to the nearest lantern that is still dark
    var lv = S.level, dq = S.dq, j = darkLeft(); if (j < 0) return null; var ds = mazeDist(lv, lv.lan[j]), k = dq.path.length ? dq.path[dq.path.length - 1] : dq.at, out = [];
    while (ds[k] > 0) { for (var dr = 0; dr < 4; dr++) if (mazeOpen(lv, k, dr) && ds[mazeStep(lv, k, dr)] === ds[k] - 1) { k = mazeStep(lv, k, dr); out.push(k); break; } } return out; }
  function darkHint() { var dq = S.dq; if (dq.winAt) return; var r = darkRoute(); if (!r) return; dq.route = r.slice(0, 5); S.hintT = S.t; say('Follow the glowing steps.'); }
  function darkGo(dr, n, fresh) { var lv = S.level, dq = S.dq, k, i, went = 0; if (dq.winAt || S.won) return; if (fresh) dq.path = []; k = dq.path.length ? dq.path[dq.path.length - 1] : dq.at;
    for (i = 0; i < n; i++) { if (!mazeOpen(lv, k, dr)) break; k = mazeStep(lv, k, dr); dq.path.push(k); went++; }
    S.lastMoveT = S.t; if (!went && !dq.path.length) { dq.bump = S.t; dq.bumpD = dr; tone(150, 0, 0.1, 0.14, 'triangle'); } }
  function darkTap(x, y) { var lv = S.level, dq = S.dq, p = darkXY(dq.at), dx = x - p[0], dy = y - p[1]; if (dq.winAt) return;
    if (Math.hypot(dx, dy) < lv.cs * 0.42) { tickle(p[0], p[1]); return; }
    if (Math.abs(dx) >= Math.abs(dy)) darkGo(dx > 0 ? 0 : 1, Math.max(1, Math.round(Math.abs(dx) / lv.cs)), true); else darkGo(dy > 0 ? 2 : 3, Math.max(1, Math.round(Math.abs(dy) / lv.cs)), true); }
  window.addEventListener('keydown', function (e) { if (S.screen !== 'play' || S.type !== 'D' || S.won || !S.dq || S.pauseOpen) return; var dr = { ArrowRight: 0, ArrowLeft: 1, ArrowDown: 2, ArrowUp: 3, d: 0, a: 1, s: 2, w: 3 }[e.key]; if (dr === undefined) return; darkGo(dr, 1, false); e.preventDefault(); });
  function frameDark(dt) {
    var lv = S.level, dq = S.dq, cs = lv.cs, winE = S.won ? Math.min(1, (S.t - S.wonT) / 1.8) : 0, n = lv.gc * lv.gr, k, x, y, STEP = 0.15;
    if (!S.won && dq.winAt && S.t >= dq.winAt) winNow();
    if (S.t - dq.mt >= STEP && dq.path.length && !dq.winAt) { // one more step along the way
      dq.from = dq.at; dq.at = dq.path.shift(); dq.mt = S.t; dq.steps++; S.moves++; dq.seen[dq.at] = 1; if (audio()) tone(300 + (dq.steps % 4) * 30, 0, 0.05, 0.035, 'sine');
      var j = lv.lan.indexOf(dq.at); if (j >= 0 && !dq.got[j]) { dq.got[j] = true; dq.path = []; dq.route = null; var lp2 = darkXY(dq.at); burst(lp2[0], lp2[1], 30, '255,215,120', 150); sfxLit(dq.got.filter(Boolean).length); S.llKick = S.t;
        if (dq.got.every(Boolean)) dq.winAt = S.t + 0.9; else say('One lantern is lit! Find the next one.'); } }
    if (!S.won && !dq.winAt && S.d <= 1 && S.t - S.lastMoveT > 22 && S.t - dq.t0 > lv.peek + 6) { darkHint(); S.lastMoveT = S.t; }
    var f = Math.min(1, (S.t - dq.mt) / STEP), a = darkXY(dq.from), b = darkXY(dq.at), px = a[0] + (b[0] - a[0]) * f, py = a[1] + (b[1] - a[1]) * f, bt = S.t - dq.bump;
    if (bt < 0.2) { var bo = Math.sin(bt / 0.2 * Math.PI) * cs * 0.16; px += [bo, -bo, 0, 0][dq.bumpD]; py += [0, 0, bo, -bo][dq.bumpD]; }
    var peek = Math.max(0, Math.min(1, (dq.t0 + 0.6 + lv.peek - S.t) / 0.9)), found = dq.got.filter(Boolean).length;
    drawScene(dt, S.won ? 1 : 0.1 + 0.3 * found / lv.lan.length, winE);
    // the ground and the low walls between the paths
    ctx.globalAlpha = 1 - 0.7 * winE; ctx.fillStyle = 'rgba(30,24,52,.66)'; roundRect(lv.x0 - 12, lv.y0 - 12, lv.gc * cs + 24, lv.gr * cs + 24, 18); ctx.fill();
    for (k = 0; k < n; k++) { x = lv.x0 + (k % lv.gc) * cs; y = lv.y0 + Math.floor(k / lv.gc) * cs; ctx.fillStyle = dq.seen[k] ? 'rgba(214,180,120,.26)' : 'rgba(170,160,190,.12)'; roundRect(x + 4, y + 4, cs - 8, cs - 8, 8); ctx.fill(); }
    var walls = []; for (k = 0; k < n; k++) { x = lv.x0 + (k % lv.gc) * cs; y = lv.y0 + Math.floor(k / lv.gc) * cs; if (lv.wr[k] && k % lv.gc < lv.gc - 1) walls.push([[x + cs, y], [x + cs, y + cs]]); if (lv.wd[k] && k < n - lv.gc) walls.push([[x, y + cs], [x + cs, y + cs]]); }
    walls.push([[lv.x0, lv.y0], [lv.x0 + lv.gc * cs, lv.y0], [lv.x0 + lv.gc * cs, lv.y0 + lv.gr * cs], [lv.x0, lv.y0 + lv.gr * cs], [lv.x0, lv.y0]]);
    strokeAll(ctx, walls, 11, 'rgba(34,22,12,.95)'); strokeAll(ctx, walls, 6.5, '#c29a5b'); strokeAll(ctx, walls.map(function (w) { return w.map(function (q) { return [q[0], q[1] - 1.5]; }); }), 2, 'rgba(255,236,190,.55)'); ctx.globalAlpha = 1;
    if (dq.route && S.t - S.hintT < 5) dq.route.forEach(function (c, i) { var q = darkXY(c), pu = 0.5 + 0.5 * Math.sin(S.t * 5 - i * 0.8); ctx.globalCompositeOperation = 'lighter'; glow(ctx, q[0], q[1], cs * 0.34, '255,214,120', 0.35 + 0.4 * pu); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = 'rgba(255,240,190,' + (0.5 + 0.5 * pu) + ')'; ctx.beginPath(); ctx.arc(q[0], q[1], cs * 0.09, 0, 6.283); ctx.fill(); });
    // the lanterns that wait in the dark
    lv.lan.forEach(function (c, j2) { var q = darkXY(c), im = dq.got[j2] ? IMG.lanOn : IMG.lanOff, lh = cs * 0.84, lw = im.ok ? lh * im.naturalWidth / im.naturalHeight : lh * 0.5; if (dq.got[j2]) { ctx.globalCompositeOperation = 'lighter'; glow(ctx, q[0], q[1], cs * 1.5, '255,190,80', 0.4 + 0.06 * Math.sin(S.t * 5 + j2)); ctx.globalCompositeOperation = 'source-over'; } if (im.ok) ctx.drawImage(im, q[0] - lw / 2, q[1] - lh / 2, lw, lh); });
    llAt(px, py + cs * 0.11, cs / 190, S.won ? 'cheer' : '');
    // the night: only what is near a light can be seen
    var dk = 0.975 * (1 - winE) * (1 - peek);
    if (dk > 0.01) { dctx.globalCompositeOperation = 'source-over'; dctx.clearRect(0, 0, W, H); dctx.fillStyle = 'rgba(7,9,34,' + dk + ')'; dctx.fillRect(0, 0, W, H); dctx.globalCompositeOperation = 'destination-out';
      glow(dctx, px, py, lv.rad * cs * 1.25, '0,0,0', 1); glow(dctx, px, py, lv.rad * cs * 0.7, '0,0,0', 0.9);
      lv.lan.forEach(function (c, j3) { if (dq.got[j3]) { var q = darkXY(c); glow(dctx, q[0], q[1], cs * 2.7, '0,0,0', 0.96); glow(dctx, q[0], q[1], cs * 1.4, '0,0,0', 0.9); } });
      if (lv.trail) for (k = 0; k < n; k++) if (dq.seen[k]) { var q2 = darkXY(k); glow(dctx, q2[0], q2[1], cs * 0.95, '0,0,0', 0.34); }
      dctx.globalCompositeOperation = 'source-over'; ctx.drawImage(dark, 0, 0, W, H, 0, 0, W, H); }
    if (peek > 0 && !S.won) { var left = Math.max(0, dq.t0 + 0.6 + lv.peek - S.t), bwid = 360; ctx.fillStyle = 'rgba(3,40,38,.7)'; roundRect(W / 2 - bwid / 2, 104, bwid, 14, 7); ctx.fill(); ctx.fillStyle = '#ffd66e'; roundRect(W / 2 - bwid / 2, 104, Math.max(14, bwid * Math.min(1, left / lv.peek)), 14, 7); ctx.fill(); } // how long the paths stay lit
    drawParts(dt); winGlow(winE); drawHud(0); if (S.won) drawWin();
  }
  G2.D = { name: 'The dark way', low: true, noFlames: true, make: makeDark, start: startDark, tap: darkTap, frame: frameDark, hint: darkHint,
    intro: function (nw) { var one = S.level.lan.length === 1, goal = one ? 'Look at the paths. Soon it is dark. Then lead me to the lantern.' : 'Look at the paths. Soon it is dark. Then lead me to every lantern.'; if (nw) say2('New game: the dark way! ' + goal, ['New game: the dark way! Tap where I should walk.', goal]); else say(goal); },
    won: function () { return S.level.lan.length === 1 ? 'You found the lantern in the dark! Well done.' : 'You found every lantern in the dark! Well done.'; }, title: function () { return S.level.lan.length === 1 ? 'The lantern is found!' : 'Every lantern is found!'; },
    stat: function () { return S.dq.steps + ' steps'; },
    stars: function (d) { return S.dq.steps <= Math.ceil(S.level.opt * [2.4, 2.1, 1.8, 1.6, 1.5][d]) + 2 && !S.hintsUsed ? 3 : 2; },
    hud: function () { var n = S.level.lan.length, x0 = W / 2 - (n - 1) * 22 - 40; for (var i = 0; i < n; i++) { var on = S.dq.got[i], x = x0 + i * 44; if (on) { ctx.globalCompositeOperation = 'lighter'; glow(ctx, x, 36, 26, '255,190,80', 0.6); ctx.globalCompositeOperation = 'source-over'; }
        ctx.fillStyle = on ? '#ffd66e' : 'rgba(120,130,170,.55)'; ctx.beginPath(); ctx.moveTo(x - 9, 24); ctx.lineTo(x + 9, 24); ctx.lineTo(x + 7, 50); ctx.lineTo(x - 7, 50); ctx.closePath(); ctx.fill(); ctx.strokeStyle = on ? '#fff3c4' : 'rgba(200,205,230,.5)'; ctx.lineWidth = 2; ctx.stroke(); }
      text(S.dq.steps + ' steps', x0 + n * 44 + 6, 38, 20, '#fff3d6', 'left', true); } };

  // ---------- frame ----------
  var last = performance.now();
  // ---------- light the courtyard: put the lamps where they light every tile (practises planning ahead) ----------
  // A lamp lights its own tile and the tiles along its row and its column, until a wall stops the light.
  function courtCover(lv) { var c = lv.cols, r = lv.rows, cov = [], k, d, i, j;
    for (k = 0; k < c * r; k++) { var out = []; if (!lv.wall[k]) { out.push(k); for (d = 0; d < 4; d++) { i = k % c; j = (k - i) / c; for (;;) { i += [1, -1, 0, 0][d]; j += [0, 0, 1, -1][d]; if (i < 0 || j < 0 || i >= c || j >= r || lv.wall[j * c + i]) break; out.push(j * c + i); } } } cov.push(out); }
    return cov; }
  function courtSolve(lv, lamps, extra, count) { // can 'extra' more lamps light every tile? Returns the tiles for them, or null. With count: how many different ways there are (up to 40).
    var n = lv.cols * lv.rows, lit = [], ban = [], dark = 0, k, pick = [], best = null, ways = 0, nodes = 0;
    for (k = 0; k < n; k++) { lit.push(0); ban.push(false); }
    lamps.forEach(function (t) { ban[t] = true; lv.cover[t].forEach(function (q) { lit[q]++; }); });
    for (k = 0; k < n; k++) if (!lv.wall[k] && !lit[k]) dark++;
    var go = function (left, dk) {
      if (!dk) { if (count) { ways++; return ways >= 40; } best = pick.slice(); return true; }
      if (!left || ++nodes > 80000) return false;
      var u = -1, uc = 99, i, q, c, cs; // the dark tile that the fewest tiles could light
      for (i = 0; i < n; i++) if (!lv.wall[i] && !lit[i]) { c = 0; cs = lv.cover[i]; for (q = 0; q < cs.length; q++) if (!ban[cs[q]]) c++; if (c < uc) { uc = c; u = i; } }
      if (!uc) return false;
      var gain = function (t) { var g = 0, cv = lv.cover[t]; for (var z = 0; z < cv.length; z++) if (!lit[cv[z]]) g++; return g; };
      var cands = lv.cover[u].filter(function (t) { return !ban[t]; }).map(function (t) { return [gain(t), t]; }).sort(function (a, b) { return b[0] - a[0] || a[1] - b[1]; }), tried = [], r = false;
      for (i = 0; i < cands.length && !r; i++) { var t = cands[i][1], cv = lv.cover[t], g = 0; for (q = 0; q < cv.length; q++) if (!lit[cv[q]]++) g++; pick.push(t); ban[t] = true; tried.push(t);
        r = go(left - 1, dk - g); pick.pop(); for (q = 0; q < cv.length; q++) lit[cv[q]]--; }
      tried.forEach(function (b) { ban[b] = false; }); return r; };
    go(extra, dark); return count ? ways : best; }
  function courtGreedy(lv, trials, seed) { // how often does a child who always puts the next lamp where it lights the most light the whole courtyard? That is how hard it is.
    var R = rnd(seed), n = lv.cols * lv.rows, win = 0, t, k, i;
    for (t = 0; t < trials; t++) { var lit = [], has = [], dark = 0; for (k = 0; k < n; k++) { lit.push(0); has.push(false); if (!lv.wall[k]) dark++; }
      for (i = 0; i < lv.min && dark; i++) { var bg = 0, bl = []; for (k = 0; k < n; k++) if (!lv.wall[k] && !has[k]) { var g = 0; lv.cover[k].forEach(function (q) { if (!lit[q]) g++; }); if (g > bg) { bg = g; bl = [k]; } else if (g === bg) bl.push(k); }
        k = bl[Math.floor(R() * bl.length)]; has[k] = true; lv.cover[k].forEach(function (q) { if (!lit[q]++) dark--; }); }
      if (!dark) win++; }
    return win / trials; }
  function makeCourt(ep, li, d, far) {
    var R = rnd(5200 + ep * 131 + li * 17 + d * 7), rows = d >= 3 ? 4 : 3, cols = Math.min(COLS, [4, 5, 6, 6, 7][d] + (li >= 3 ? 1 : 0) + (far >= 12 && d >= 2 ? 1 : 0)), n = rows * cols;
    var goal = [0.95, 0.75, 0.5, 0.3, 0.12][d] - (li >= 3 ? 0.05 : 0), best = null, bs = 1e9, a, k;
    for (a = 0; a < 36; a++) { var lv = { rows: rows, cols: cols, wall: [] }, nw = Math.round(n * ([0.1, 0.14, 0.17, 0.2, 0.22][d] + R() * 0.07)), put = 0, guard = 0;
      for (k = 0; k < n; k++) lv.wall.push(false);
      while (put < nw && guard++ < 300) { k = Math.floor(R() * n); if (!lv.wall[k]) { lv.wall[k] = true; put++; } }
      lv.cover = courtCover(lv);
      if (lv.cover.some(function (c, i) { return !lv.wall[i] && c.length < 2; })) continue; // no tile shut in on every side
      lv.min = 0; for (k = 1; k <= 9 && !lv.min; k++) if (courtSolve(lv, [], k)) lv.min = k; if (!lv.min) continue;
      lv.easy = courtGreedy(lv, 60, 31 + a); var sc = Math.abs(lv.easy - goal) + R() * 0.02; if (sc < bs) { bs = sc; best = lv; } }
    if (!best) { best = { rows: rows, cols: cols, wall: [], min: Math.min(rows, cols), easy: 1 }; for (k = 0; k < n; k++) best.wall.push(false); best.cover = courtCover(best); } // never happens in practice: an open courtyard
    best.lamps = best.min + (d === 0 ? 1 : 0); best.x0 = Math.floor((COLS - cols) / 2); return best; }
  function startCourt() { var lv = S.level, z = function () { return 0; };
    S.cq = { lamp: lv.wall.map(function () { return false; }), n: 0, lit: lv.wall.map(z), glow: lv.wall.map(z), putAt: lv.wall.map(function () { return -9; }), lifts: 0, dead: 0, deadSaid: false, winAt: 0, tip: !(ME && ME.tut && ME.tut.C), kind: '' }; }
  function courtXY(k) { var lv = S.level, x = k % lv.cols; return cellXY(lv.x0 + x, (k - x) / lv.cols); }
  function courtLamps() { var o = []; S.cq.lamp.forEach(function (b, k) { if (b) o.push(k); }); return o; }
  function courtDark() { var lv = S.level, cq = S.cq, c = 0; lv.wall.forEach(function (w, k) { if (!w && !cq.lit[k]) c++; }); return c; }
  function courtPlan() { // the next good move: ['put', tile] or ['lift', tile]
    var lv = S.level, cq = S.cq, lamps = courtLamps(), left = lv.lamps - cq.n, i; if (!courtDark()) return null;
    var sol = left > 0 ? courtSolve(lv, lamps, left) : null; if (sol && sol.length) return ['put', sol[0]];
    for (i = 0; i < lamps.length; i++) if (courtSolve(lv, lamps.filter(function (t) { return t !== lamps[i]; }), left + 1)) return ['lift', lamps[i]];
    return lamps.length ? ['lift', lamps[lamps.length - 1]] : null; }
  function courtHint(auto) { var pl = courtPlan(); if (!pl) return; S.hint = pl[1]; S.hintT = S.t; S.cq.kind = pl[0];
    say(pl[0] === 'put' ? 'Try a lamp on the glowing tile.' : 'Lift the glowing lamp. It can light more from another tile.'); }
  function courtTap(x, y) {
    var lv = S.level, cq = S.cq, n = lv.cols * lv.rows, best = -1, k, p; if (cq.winAt) return;
    for (k = 0; k < n; k++) { p = courtXY(k); if (Math.abs(x - p[0]) <= CELL / 2 && Math.abs(y - p[1]) <= CH / 2) best = k; }
    if (best < 0) { p = cellXY(-0.9, 1); if (onLL(x, y, p[0] + 6, p[1], llSize())) { S.llKick = S.t; S.llSpin = S.t; sfxGiggle(); burst(p[0], p[1], 16, '255,225,150', 110); } return; }
    if (lv.wall[best]) { say('A lamp cannot stand on a wall.'); tone(140, 0, 0.12, 0.2, 'square'); return; }
    p = courtXY(best);
    if (cq.lamp[best]) { // lifting a lamp uses one flame
      if (S.flames <= 0) { showEarn(); return; }
      S.flames--; cq.lifts++; cq.lamp[best] = false; cq.n--; lv.cover[best].forEach(function (q) { cq.lit[q]--; }); S.hint = -1; cq.dead = 0; cq.deadSaid = false; S.lastMoveT = S.t; sfxTurn(); return; }
    if (cq.n >= lv.lamps) { say('No lamps left. Tap a lamp to lift it and try another tile.'); tone(200, 0, 0.14, 0.12, 'triangle'); return; }
    cq.lamp[best] = true; cq.n++; cq.putAt[best] = S.t; lv.cover[best].forEach(function (q) { cq.lit[q]++; }); S.moves++; S.lastMoveT = S.t; S.llKick = S.t; S.llLook = p; S.hint = -1; cq.dead = 0; cq.deadSaid = false;
    sfxChime(cq.n - 1); burst(p[0], p[1] - 20, 12, '255,225,150', 80);
    if (!courtDark()) cq.winAt = S.t + 0.8; else if (cq.tip) { cq.tip = false; say('A lamp shines along its row and its column, until a wall stops it.'); }
  }
  function drawStand(x, fy, h, k) { // a brass lamp stand with a living flame: a lamp that belongs on the ground
    var fl = 0.94 + 0.06 * Math.sin(S.t * 12 + k * 2.3) * Math.sin(S.t * 4.7 + k), top = fy - h * 0.6, bw = h * 0.17, g;
    shadow(x + 3, fy + 2, h * 0.24, 6, 0.5);
    ctx.globalCompositeOperation = 'lighter'; glow(ctx, x, top - h * 0.14, h * 1.0 * fl, '255,180,70', 0.3); glow(ctx, x, top - h * 0.14, h * 0.4, '255,225,140', 0.34); ctx.globalCompositeOperation = 'source-over';
    g = ctx.createLinearGradient(x - bw, 0, x + bw, 0); g.addColorStop(0, '#6b4310'); g.addColorStop(0.45, '#f0c160'); g.addColorStop(1, '#7c5216');
    ctx.fillStyle = g; ctx.strokeStyle = 'rgba(46,26,4,.9)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(x, fy - 2, h * 0.19, h * 0.055, 0, 0, 6.283); ctx.fill(); ctx.stroke(); // the foot
    ctx.beginPath(); ctx.moveTo(x - h * 0.11, fy - 4); ctx.quadraticCurveTo(x - h * 0.03, fy - h * 0.09, x - h * 0.028, fy - h * 0.16); ctx.lineTo(x - h * 0.028, top + 2); ctx.lineTo(x + h * 0.028, top + 2); ctx.lineTo(x + h * 0.028, fy - h * 0.16); ctx.quadraticCurveTo(x + h * 0.03, fy - h * 0.09, x + h * 0.11, fy - 4); ctx.closePath(); ctx.fill(); ctx.stroke(); // the stem
    [0.3, 0.46].forEach(function (f) { ctx.beginPath(); ctx.ellipse(x, fy - h * f, h * 0.055, h * 0.026, 0, 0, 6.283); ctx.fill(); ctx.stroke(); });
    ctx.beginPath(); ctx.moveTo(x - bw, top - h * 0.05); ctx.quadraticCurveTo(x - bw * 0.9, top + h * 0.06, x, top + h * 0.07); ctx.quadraticCurveTo(x + bw * 0.9, top + h * 0.06, x + bw, top - h * 0.05); ctx.closePath(); ctx.fill(); ctx.stroke(); // the bowl
    ctx.fillStyle = '#8a5a14'; ctx.beginPath(); ctx.ellipse(x, top - h * 0.05, bw, h * 0.028, 0, 0, 6.283); ctx.fill(); ctx.stroke();
    var fh = h * 0.3 * fl, fw = h * 0.1, fb = top - h * 0.045, sway = Math.sin(S.t * 6 + k) * h * 0.012;
    var flame = function (hh, w2) { ctx.beginPath(); ctx.moveTo(x + sway, fb - hh); ctx.bezierCurveTo(x + w2, fb - hh * 0.5, x + w2 * 0.9, fb, x, fb); ctx.bezierCurveTo(x - w2 * 0.9, fb, x - w2, fb - hh * 0.5, x + sway, fb - hh); ctx.fill(); };
    ctx.fillStyle = '#ff9a2e'; flame(fh, fw); ctx.fillStyle = '#ffd66e'; flame(fh * 0.72, fw * 0.66); ctx.fillStyle = '#fff8e0'; flame(fh * 0.42, fw * 0.36);
  }
  function frameCourt(dt) {
    var lv = S.level, cq = S.cq, n = lv.cols * lv.rows, open = 0, litN = 0, winE = S.won ? Math.min(1, (S.t - S.wonT) / 1.6) : 0, k, i, j, tw = CELL - 8, th = CH - 6, pu = 0.5 + 0.5 * Math.sin(S.t * 3.4);
    for (k = 0; k < n; k++) { if (!lv.wall[k]) { open++; if (cq.lit[k]) litN++; } cq.glow[k] += ((cq.lit[k] ? 1 : 0) - cq.glow[k]) * Math.min(1, dt * 7); }
    var frac = litN / open, lp = cellXY(-0.9, 1);
    if (!S.won && cq.winAt && S.t >= cq.winAt) winNow();
    if (!S.won && !cq.winAt && !S.earnOpen) {
      if (cq.n >= lv.lamps && litN < open) { if (!cq.dead) cq.dead = S.t; if (S.t - cq.dead > 1.2 && !cq.deadSaid) { cq.deadSaid = true; if (S.flames <= 0) showEarn(); else { var pl = courtPlan(); if (pl) { S.hint = pl[1]; S.hintT = S.t; cq.kind = pl[0]; } say('Some tiles are still dark. Tap a lamp to lift it and try another tile.'); } } }
      else if (S.d <= 1 && S.t - S.lastMoveT > 16) { courtHint(true); S.lastMoveT = S.t; } // younger players get a gentle hint by itself when they have waited for a while
    }
    drawScene(dt, S.won ? 1 : frac * 0.3, winE);
    nightOver((0.66 - 0.3 * frac) * (1 - winE), function () { for (var q = 0; q < n; q++) if (cq.glow[q] > 0.01) { var p = courtXY(q); glow(dctx, p[0], p[1], 120, '0,0,0', 0.8 * cq.glow[q]); } glow(dctx, lp[0], lp[1] - 10, 180, '0,0,0', 0.92); });
    S.level.poles.forEach(function (c, q) { drawPoleFx(q); });
    // the tiles of the courtyard: dark and cool until the light reaches them
    for (k = 0; k < n; k++) if (!lv.wall[k]) { var p = courtXY(k), g = cq.glow[k], x = p[0] - tw / 2, y = p[1] - th / 2 + 4;
      ctx.fillStyle = 'rgba(' + Math.round(40 + 178 * g) + ',' + Math.round(48 + 126 * g) + ',' + Math.round(86 - 26 * g) + ',' + (0.8 - 0.3 * g) + ')'; roundRect(x, y, tw, th, 9); ctx.fill();
      ctx.strokeStyle = g > 0.5 ? 'rgba(255,240,180,.8)' : 'rgba(190,202,240,.5)'; ctx.lineWidth = 1.8; ctx.stroke();
      if (g > 0.03) { ctx.globalCompositeOperation = 'lighter'; glow(ctx, p[0], p[1] + 4, tw * 0.72, '255,190,90', 0.2 * g); ctx.globalCompositeOperation = 'source-over'; }
      if (S.hint === k && S.t - S.hintT < 6 && !cq.lamp[k]) { ctx.strokeStyle = 'rgba(255,226,140,' + (0.55 + 0.45 * pu) + ')'; ctx.lineWidth = 4.5; roundRect(x - 3 - 2 * pu, y - 3 - 2 * pu, tw + 6 + 4 * pu, th + 6 + 4 * pu, 11); ctx.stroke(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, p[0], p[1] + 4, tw * 0.8, '255,214,120', 0.22 + 0.2 * pu); ctx.globalCompositeOperation = 'source-over'; } }
    // the light of every lamp runs along its row and its column
    ctx.globalCompositeOperation = 'lighter';
    for (k = 0; k < n; k++) if (cq.lamp[k]) { var a0 = courtXY(k), grow = Math.min(1, (S.t - cq.putAt[k]) / 0.45), kx = k % lv.cols, ky = (k - kx) / lv.cols;
      for (var d = 0; d < 4; d++) { i = kx; j = ky; var steps = 0; for (;;) { var ni = i + [1, -1, 0, 0][d], nj = j + [0, 0, 1, -1][d]; if (ni < 0 || nj < 0 || ni >= lv.cols || nj >= lv.rows || lv.wall[nj * lv.cols + ni]) break; i = ni; j = nj; steps++; }
        if (!steps) continue; var e = courtXY(j * lv.cols + i), ex = a0[0] + (e[0] + [0.4, -0.4, 0, 0][d] * CELL - a0[0]) * grow, ey = a0[1] + (e[1] + [0, 0, 0.36, -0.36][d] * CH - a0[1]) * grow, pts = [[a0[0], a0[1] + 4], [ex, ey + 4]];
        strokePath(ctx, pts, 30, 'rgba(255,170,60,.07)'); strokePath(ctx, pts, 12, 'rgba(255,205,110,.14)'); strokePath(ctx, pts, 3, 'rgba(255,244,200,.5)'); } }
    ctx.globalCompositeOperation = 'source-over';
    // walls and lamps, from the back row to the front row
    for (j = 0; j < lv.rows; j++) for (i = 0; i < lv.cols; i++) { k = j * lv.cols + i; var q = courtXY(k);
      if (lv.wall[k]) { var wx = q[0] - tw / 2, wy = q[1] - th / 2 + 4, up = Math.min(24, th * 0.36);
        shadow(q[0] + 6, wy + th + 2, tw * 0.54, 8, 0.4);
        ctx.fillStyle = '#2c2019'; roundRect(wx, wy - up + th - 8, tw, up + 8, 5); ctx.fill(); // the front of the wall
        var wg = ctx.createLinearGradient(0, wy - up, 0, wy - up + th); wg.addColorStop(0, '#7b6450'); wg.addColorStop(1, '#5b4636'); ctx.fillStyle = wg; roundRect(wx, wy - up, tw, th, 6); ctx.fill(); ctx.strokeStyle = 'rgba(24,14,8,.85)'; ctx.lineWidth = 1.8; ctx.stroke();
        ctx.strokeStyle = 'rgba(30,18,10,.42)'; ctx.lineWidth = 1.4; ctx.beginPath(); for (var b = 1; b < 3; b++) { var ly = wy - up + th * b / 3; ctx.moveTo(wx + 4, ly); ctx.lineTo(wx + tw - 4, ly); } for (b = 0; b < 3; b++) for (var b2 = 1; b2 < 3; b2++) { var lx = wx + tw * (b2 - (b % 2 ? 0.5 : 0.25)) / 2.5 + 8; ctx.moveTo(lx, wy - up + th * b / 3 + 2); ctx.lineTo(lx, wy - up + th * (b + 1) / 3 - 2); } ctx.stroke(); }
      else if (cq.lamp[k]) { var kd = depth(q[1]), pop = Math.min(1, (S.t - cq.putAt[k]) / 0.22), hh = Math.min(CH * 1.5, 122) * kd * (0.7 + 0.3 * pop * (2 - pop)), ww = hh * 0.5, fy = q[1] + CH * 0.3;
        drawStand(q[0], fy, hh, k);
        if (S.hint === k && S.t - S.hintT < 6) { ctx.strokeStyle = 'rgba(255,226,140,' + (0.55 + 0.45 * pu) + ')'; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.ellipse(q[0], fy - hh * 0.45, ww * 0.62 + 4 * pu, hh * 0.56 + 4 * pu, 0, 0, 6.283); ctx.stroke(); } } }
    ctx.globalCompositeOperation = 'lighter'; motes.forEach(function (m) { m.x += Math.sin(S.t * 0.3 + m.p) * 0.25 + 0.12 * m.s; m.y += Math.cos(S.t * 0.25 + m.p) * 0.2 - 0.05; if (m.x > W + 5) m.x = -5; if (m.y < -5) m.y = H + 5; glow(ctx, m.x, m.y, 2.2 * m.s + 1, '255,235,190', 0.10 + 0.25 * frac + 0.1 * Math.sin(S.t * 2 + m.p)); }); ctx.globalCompositeOperation = 'source-over';
    drawParts(dt);
    llAt(lp[0] + 6, lp[1] - 2, llSize(), S.won ? 'cheer' : '');
    if (winE > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,190,90,' + 0.10 * winE + ')'; ctx.fillRect(0, -YO, W, VH); ctx.globalCompositeOperation = 'source-over'; }
    drawHud(0); if (S.won) drawWin();
  }

  // ---------- the window of light: fit the missing pieces of coloured glass into the window (practises looking closely at shapes and patterns) ----------
  var GLASS = [[206, 60, 50], [54, 106, 210], [44, 160, 98], [238, 174, 50], [136, 74, 188], [240, 230, 204]];
  var WGX = 292, WGY = 214, WG = 372; // the square of glass on the screen
  function turnCells(cells) { // a piece turned a quarter turn to the right
    var h = 0; cells.forEach(function (c) { h = Math.max(h, c[1] + 1); });
    return cells.map(function (c) { return [h - 1 - c[1], c[0], [c[2][3], c[2][0], c[2][1], c[2][2]]]; }); }
  function pieceCells(pc, r) { var c = pc.cells; for (var i = 0; i < (r & 3); i++) c = turnCells(c); return c; }
  function winFits(lv, cells, h) { // do these cells fill hole h exactly, colour for colour?
    var N = lv.n, hc = lv.holes[h], mx = 99, my = 99; hc.forEach(function (c) { mx = Math.min(mx, c % N); my = Math.min(my, Math.floor(c / N)); });
    if (cells.length !== hc.length) return false;
    return cells.every(function (c) { if (mx + c[0] >= N || my + c[1] >= N) return false; var k = (my + c[1]) * N + mx + c[0]; if (hc.indexOf(k) < 0) return false; var t = lv.tiles[k]; return t[0] === c[2][0] && t[1] === c[2][1] && t[2] === c[2][2] && t[3] === c[2][3]; }); }
  function makeWindow(ep, li, d, far) {
    var R = rnd(6400 + ep * 131 + li * 17 + d * 7), N = [4, 4, 5, 6, 6][d], np = [3, 4, 5, 5, 6][d] + (li >= 3 ? 1 : 0), sizes = [[1], [1, 2], [1, 2, 3], [2, 3], [2, 3, 4]][d], turn = d >= 2, sep = d < 3, cap = Math.floor(N * N * 0.5), holeN = 0, decoys = d >= 4 ? 2 : d >= 3 ? 1 : 0, k, q, a, tiles, pal;
    var mix = function (arr) { for (var i = arr.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = arr[i]; arr[i] = arr[j]; arr[j] = t; } return arr; };
    // the pattern: bands of colour around the middle of the window, the same on every side
    for (a = 0; a < 30; a++) { pal = mix([0, 1, 2, 3, 4, 5]).slice(0, d <= 1 ? 3 : 4); tiles = [];
      var metric = Math.floor(R() * 4), wid = [0.62, 0.78, 0.95][Math.floor(R() * 3)], ph = R() * 0.6, sect = R() < 0.6 ? 1 + Math.floor(R() * 2) : 0, seen = {}, kinds = 0, cnt = [0, 0, 0, 0, 0, 0];
      for (k = 0; k < N * N; k++) { var cx = k % N, cy = (k - cx) / N, t = [];
        for (q = 0; q < 4; q++) { var u = Math.abs(cx + 0.5 + [0, 0.3, 0, -0.3][q] - N / 2), v = Math.abs(cy + 0.5 + [-0.3, 0, 0.3, 0][q] - N / 2), m = metric === 0 ? u + v : metric === 1 ? Math.max(u, v) * 1.3 : metric === 2 ? Math.hypot(u, v) * 1.25 : u + v + 0.7 * Math.min(u, v), ci = pal[(Math.floor(m / wid + ph) + (sect && u > v ? sect : 0)) % pal.length];
          t.push(ci); cnt[ci]++; }
        tiles.push(t); if (!seen[t.join('')]) { seen[t.join('')] = 1; kinds++; } }
      if (kinds >= (N >= 5 ? 5 : 4) && Math.max.apply(null, cnt) < N * N * 4 * 0.5) break; }
    // the holes: pieces of one to four squares, never side by side
    var used = [], holes = [], tries = 0; for (k = 0; k < N * N; k++) used.push(0);
    while (holes.length < np && tries++ < 700) { var sz = sizes[Math.floor(R() * sizes.length)], st = Math.floor(R() * N * N), cells = [st], g = 0; if (tries > 380) sep = false; if (used[st] === 1 || (sep && used[st]) || holeN + sz > cap) continue;
      while (cells.length < sz && g++ < 40) { var b = cells[Math.floor(R() * cells.length)], dir = Math.floor(R() * 4), bx = b % N + [1, -1, 0, 0][dir], by = Math.floor(b / N) + [0, 0, 1, -1][dir], nk = by * N + bx;
        if (bx < 0 || by < 0 || bx >= N || by >= N || used[nk] === 1 || (sep && used[nk]) || cells.indexOf(nk) >= 0) continue;
        var all = cells.concat([nk]), xs = all.map(function (c) { return c % N; }), ys = all.map(function (c) { return Math.floor(c / N); });
        if (Math.max.apply(null, xs) - Math.min.apply(null, xs) > 2 || Math.max.apply(null, ys) - Math.min.apply(null, ys) > 2) continue;
        cells.push(nk); }
      if (cells.length < sz) continue;
      var cols = {}, nc = 0; cells.forEach(function (c) { tiles[c].forEach(function (z) { if (!cols[z]) { cols[z] = 1; nc++; } }); }); if (nc < 2 && tries < 400) continue; // a piece of one colour says too little
      holeN += cells.length; cells.forEach(function (c) { used[c] = 1; }); cells.forEach(function (c) { var x = c % N, y = Math.floor(c / N); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (o) { var x2 = x + o[0], y2 = y + o[1]; if (x2 >= 0 && y2 >= 0 && x2 < N && y2 < N && !used[y2 * N + x2]) used[y2 * N + x2] = 2; }); });
      holes.push(cells); }
    var lv = { rows: 3, n: N, tiles: tiles, pal: pal, holes: holes, turn: turn, pieces: [] };
    holes.forEach(function (hc, h) { var mx = 99, my = 99; hc.forEach(function (c) { mx = Math.min(mx, c % N); my = Math.min(my, Math.floor(c / N)); });
      lv.pieces.push({ home: h, rot: turn && (d >= 3 || h % 2 === 0) ? 1 + Math.floor(R() * 3) : 0, cells: hc.map(function (c) { return [c % N - mx, Math.floor(c / N) - my, tiles[c].slice()]; }) }); });
    // on the hardest levels a piece or two from another window lies among them: the same shape, other colours
    for (a = 0; a < decoys && holes.length; a++) { var src = lv.pieces[Math.floor(R() * holes.length)], sh, fake = null;
      for (sh = 1; sh < pal.length && !fake; sh++) { var cand = { home: -1, rot: Math.floor(R() * 4), cells: src.cells.map(function (c) { return [c[0], c[1], c[2].map(function (z) { return pal[(pal.indexOf(z) + sh) % pal.length]; })]; }) }, fits = false;
        holes.forEach(function (hc, h) { for (var r = 0; r < 4; r++) if (winFits(lv, pieceCells(cand, r), h)) fits = true; }); if (!fits) fake = cand; }
      if (fake) lv.pieces.push(fake); }
    mix(lv.pieces); lv.decoys = lv.pieces.filter(function (p) { return p.home < 0; }).length;
    lv.big = 1; lv.pieces.forEach(function (pc) { pc.cells.forEach(function (c) { lv.big = Math.max(lv.big, c[0] + 1, c[1] + 1); }); }); return lv; }
  function startWindow() { var lv = S.level;
    S.wq = { at: lv.pieces.map(function () { return -1; }), rot: lv.pieces.map(function (p) { return p.rot; }), hole: lv.holes.map(function () { return -1; }), putT: lv.holes.map(function () { return -9; }), sel: -1, wrong: 0, shake: -9, shakeP: -1, winAt: 0, hintHole: -1, drag: null, filled: 0, turnT: -9 }; }
  var TRAY = [728, 106, 524, 510]; // the table with the loose pieces
  function traySlot(i) { var n = S.level.pieces.length, cols = n > 6 ? 3 : 2, rows = Math.ceil(n / cols), aw = TRAY[2] - 24, ah = TRAY[3] - 24, sw = aw / cols, sh = Math.min(190, ah / rows); return [TRAY[0] + 12 + (i % cols + 0.5) * sw, TRAY[1] + 12 + (ah - rows * sh) / 2 + (Math.floor(i / cols) + 0.5) * sh, sw, sh]; }
  function trayCell() { var s = traySlot(0), big = S.level.big || 3; return Math.min(WG / S.level.n * 0.92, (s[2] - 26) / big, (s[3] - 22) / big); }
  function winCellAt(x, y) { var N = S.level.n, cs = WG / N, cx = Math.floor((x - WGX) / cs), cy = Math.floor((y - WGY) / cs); return cx < 0 || cy < 0 || cx >= N || cy >= N ? -1 : cy * N + cx; }
  function windowPlan() { // the next good move: [piece, hole, quarter turns still needed]
    var lv = S.level, wq = S.wq, order = [], i, o, r, h;
    if (wq.sel >= 0 && wq.at[wq.sel] < 0) order.push(wq.sel); for (i = 0; i < lv.pieces.length; i++) if (wq.at[i] < 0 && i !== wq.sel) order.push(i);
    for (o = 0; o < order.length; o++) { i = order[o]; for (h = 0; h < lv.holes.length; h++) if (wq.hole[h] < 0) for (r = 0; r < (lv.turn ? 4 : 1); r++) if (winFits(lv, pieceCells(lv.pieces[i], wq.rot[i] + r), h)) return [i, h, r]; }
    return null; }
  function windowHint(auto) { var lv = S.level, wq = S.wq;
    if (!auto && wq.sel >= 0 && lv.pieces[wq.sel].home < 0) { wq.sel = -1; say('This piece belongs to another window.'); return; }
    var pl = windowPlan(); if (!pl) return; wq.sel = pl[0]; S.hint = pl[0]; wq.hintHole = pl[1]; S.hintT = S.t;
    say(pl[2] ? 'Turn the glowing piece until it matches the glowing place.' : 'Try the glowing piece in the glowing place.'); }
  function windowTry(pi, cell) {
    var lv = S.level, wq = S.wq, h = -1, r, turned = false;
    lv.holes.forEach(function (hc, j) { if (wq.hole[j] < 0 && hc.indexOf(cell) >= 0) h = j; });
    if (h < 0) { tone(200, 0, 0.1, 0.08, 'triangle'); return; } // glass is there already
    S.lastMoveT = S.t;
    if (winFits(lv, pieceCells(lv.pieces[pi], wq.rot[pi]), h)) {
      wq.at[pi] = h; wq.hole[h] = pi; wq.putT[h] = S.t; wq.filled++; wq.sel = -1; S.hint = -1; wq.hintHole = -1; S.moves++; S.llKick = S.t; sfxChime(wq.filled - 1);
      var hc = lv.holes[h], cs = WG / lv.n; hc.forEach(function (c) { burst(WGX + (c % lv.n + 0.5) * cs, WGY + (Math.floor(c / lv.n) + 0.5) * cs, 7, '255,236,190', 70); });
      if (wq.filled >= lv.holes.length) wq.winAt = S.t + 0.9; return; }
    if (lv.turn) for (r = 1; r < 4; r++) if (winFits(lv, pieceCells(lv.pieces[pi], wq.rot[pi] + r), h)) turned = true;
    wq.shake = S.t; wq.shakeP = pi; tone(180, 0, 0.16, 0.14, 'triangle');
    if (turned) { say('Right place! Tap the piece to turn it until it matches.'); return; } // the right piece, only turned: no flame is lost
    if (S.flames <= 0) { showEarn(); return; }
    S.flames--; wq.wrong++; say('That piece does not fit there. Look at the colours around it.');
  }
  function windowDown(x, y) {
    var lv = S.level, wq = S.wq, i; if (wq.winAt) return;
    for (i = 0; i < lv.pieces.length; i++) if (wq.at[i] < 0) { var s = traySlot(i); if (Math.abs(x - s[0]) < s[2] / 2 - 2 && Math.abs(y - s[1]) < s[3] / 2 - 2) {
      wq.drag = { p: i, was: wq.sel === i, x0: x, y0: y, x: x, y: y, moved: false }; S.lastMoveT = S.t;
      if (wq.sel !== i) { wq.sel = i; sfxLit(1); if (lv.turn && ME && !(ME.tut && ME.tut.Wt)) { if (!ME.tut) ME.tut = {}; ME.tut.Wt = 1; savePlayers(); say('Tap the piece again to turn it.'); } }
      return; } }
    var cell = winCellAt(x, y); if (cell >= 0) { if (wq.sel < 0) { say('First tap a piece of glass.'); return; } windowTry(wq.sel, cell); return; }
    if (onLL(x, y, 150, 498, 1)) { S.llKick = S.t; S.llSpin = S.t; sfxGiggle(); burst(150, 500, 16, '255,225,150', 110); }
  }
  function windowMove(x, y) { var dg = S.wq && S.wq.drag; if (!dg) return; dg.x = x; dg.y = y; if (Math.hypot(x - dg.x0, y - dg.y0) > 16) dg.moved = true; }
  function windowUp(x, y) { var wq = S.wq, dg = wq && wq.drag; if (!dg) return; wq.drag = null; if (S.won || wq.winAt || S.earnOpen) return;
    if (dg.moved) { var cell = winCellAt(dg.x, dg.y); if (cell >= 0) windowTry(dg.p, cell); } // let go over the window: the piece goes in if it fits
    else if (dg.was && S.level.turn) { wq.rot[dg.p] = (wq.rot[dg.p] + 1) & 3; wq.turnT = S.t; sfxTurn(); } }
  function glassSign(c, x, y, r, al) { // red: a dot. blue: a ring. green: a plus. gold: a diamond. violet: a cross. cream: nothing. Each looks the same from every side.
    if (c === 5) return; var light = c === 3; ctx.fillStyle = ctx.strokeStyle = light ? 'rgba(70,36,6,' + 0.55 * al + ')' : 'rgba(255,255,255,' + 0.62 * al + ')'; ctx.lineWidth = Math.max(1.3, r * 0.55); ctx.lineCap = 'round'; ctx.beginPath();
    if (c === 0) { ctx.arc(x, y, r * 0.85, 0, 6.283); ctx.fill(); }
    else if (c === 1) { ctx.arc(x, y, r * 0.95, 0, 6.283); ctx.stroke(); }
    else if (c === 2) { ctx.moveTo(x - r, y); ctx.lineTo(x + r, y); ctx.moveTo(x, y - r); ctx.lineTo(x, y + r); ctx.stroke(); }
    else if (c === 3) { ctx.moveTo(x, y - r * 1.1); ctx.lineTo(x + r * 1.1, y); ctx.lineTo(x, y + r * 1.1); ctx.lineTo(x - r * 1.1, y); ctx.closePath(); ctx.fill(); }
    else { ctx.moveTo(x - r * 0.8, y - r * 0.8); ctx.lineTo(x + r * 0.8, y + r * 0.8); ctx.moveTo(x + r * 0.8, y - r * 0.8); ctx.lineTo(x - r * 0.8, y + r * 0.8); ctx.stroke(); } }
  function glassCell(x, y, s, t, br, al) { // one square of glass, made of four triangles that meet in the middle
    var cx = x + s / 2, cy = y + s / 2, P = [[x, y], [x + s, y], [x + s, y + s], [x, y + s]], q;
    for (q = 0; q < 4; q++) { var c = GLASS[t[q]], A = P[q], B = P[(q + 1) % 4]; ctx.fillStyle = 'rgba(' + Math.round(c[0] * br) + ',' + Math.round(c[1] * br) + ',' + Math.round(c[2] * br) + ',' + al + ')'; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.closePath(); ctx.fill(); }
    var hg = ctx.createRadialGradient(cx - s * 0.12, cy - s * 0.14, 0, cx, cy, s * 0.74); hg.addColorStop(0, 'rgba(255,255,255,' + 0.26 * al + ')'); hg.addColorStop(0.55, 'rgba(255,255,255,0)'); hg.addColorStop(1, 'rgba(10,6,30,' + 0.3 * al + ')'); ctx.fillStyle = hg; ctx.fillRect(x, y, s, s); // light through the glass
    if (s >= 24) for (q = 0; q < 4; q++) glassSign(t[q], (cx + P[q][0] + P[(q + 1) % 4][0]) / 3, (cy + P[q][1] + P[(q + 1) % 4][1]) / 3, s * 0.07, al);
    ctx.strokeStyle = 'rgba(22,16,34,.9)'; ctx.lineWidth = Math.max(1.4, s * 0.04); ctx.lineCap = 'round'; ctx.beginPath(); for (q = 0; q < 4; q++) if (t[q] !== t[(q + 3) % 4]) { ctx.moveTo(cx, cy); ctx.lineTo(P[q][0], P[q][1]); } ctx.stroke(); // the lead between two colours
    ctx.lineWidth = Math.max(1.2, s * 0.03); ctx.strokeRect(x, y, s, s); }
  function archPath(pad) { var x0 = WGX - pad, x1 = WGX + WG + pad, top = WGY - 92 - pad; ctx.beginPath(); ctx.moveTo(x0, WGY + WG + pad); ctx.lineTo(x0, WGY - 6); ctx.quadraticCurveTo(x0 + 6, top + 26, WGX + WG / 2, top); ctx.quadraticCurveTo(x1 - 6, top + 26, x1, WGY - 6); ctx.lineTo(x1, WGY + WG + pad); ctx.closePath(); }
  function drawPiece(cells, x, y, s, br, glowA) { // a loose piece of glass, centred on x, y
    var w = 0, h = 0; cells.forEach(function (c) { w = Math.max(w, c[0] + 1); h = Math.max(h, c[1] + 1); }); var x0 = x - w * s / 2, y0 = y - h * s / 2;
    if (glowA > 0) { ctx.globalCompositeOperation = 'lighter'; glow(ctx, x, y, Math.max(w, h) * s * 0.95, '255,214,120', glowA); ctx.globalCompositeOperation = 'source-over'; }
    cells.forEach(function (c) { ctx.fillStyle = 'rgba(8,6,18,.45)'; ctx.fillRect(x0 + c[0] * s + 3, y0 + c[1] * s + 4, s, s); });
    cells.forEach(function (c) { glassCell(x0 + c[0] * s, y0 + c[1] * s, s, c[2], br, 0.96); });
    ctx.fillStyle = 'rgba(255,255,255,.10)'; cells.forEach(function (c) { ctx.beginPath(); ctx.moveTo(x0 + c[0] * s + 2, y0 + c[1] * s + 2); ctx.lineTo(x0 + c[0] * s + s * 0.55, y0 + c[1] * s + 2); ctx.lineTo(x0 + c[0] * s + 2, y0 + c[1] * s + s * 0.55); ctx.closePath(); ctx.fill(); }); }
  function frameWindow(dt) {
    var lv = S.level, wq = S.wq, N = lv.n, cs = WG / N, winE = S.won ? Math.min(1, (S.t - S.wonT) / 1.8) : 0, pu = 0.5 + 0.5 * Math.sin(S.t * 3.4), br = 0.8 + 0.2 * winE, k, i, q;
    if (!S.won && wq.winAt && S.t >= wq.winAt) winNow();
    if (!S.won && !wq.winAt && !S.earnOpen && S.d <= 1 && S.t - S.lastMoveT > 18) { windowHint(true); S.lastMoveT = S.t; }
    // a quiet room: the wall, the floor, and the window in the wall
    var wall = ctx.createLinearGradient(0, 0, 0, H); wall.addColorStop(0, '#1d1730'); wall.addColorStop(0.7, '#2a2036'); wall.addColorStop(1, '#221a2c'); ctx.fillStyle = wall; ctx.fillRect(0, -YO, W, VH);
    ctx.fillStyle = 'rgba(255,214,150,' + (0.03 + 0.05 * winE) + ')'; for (i = 0; i < 9; i++) { ctx.fillRect(0, 118 + i * 56, W, 1.5); for (k = 0; k < 9; k++) ctx.fillRect(40 + k * 150 + (i % 2) * 75, 118 + i * 56, 1.5, 56); }
    ctx.fillStyle = 'rgba(52,38,66,.9)'; ctx.fillRect(0, 586, W, 36); for (k = 0; k < 43; k++) { var tx0 = 15 + k * 30; ctx.fillStyle = k % 2 ? 'rgba(200,160,84,' + (0.34 + 0.3 * winE) + ')' : 'rgba(90,130,170,' + (0.34 + 0.3 * winE) + ')'; ctx.beginPath(); ctx.moveTo(tx0, 590); ctx.lineTo(tx0 + 12, 604); ctx.lineTo(tx0, 618); ctx.lineTo(tx0 - 12, 604); ctx.closePath(); ctx.fill(); }
    var fl = ctx.createLinearGradient(0, 624, 0, H); fl.addColorStop(0, '#191222'); fl.addColorStop(1, '#2a1f2c'); ctx.fillStyle = fl; ctx.fillRect(0, 624, W, H - 624); ctx.fillStyle = 'rgba(10,6,16,.7)'; ctx.fillRect(0, 620, W, 5);
    ctx.globalCompositeOperation = 'lighter'; glow(ctx, 150, 480, 330, '255,170,70', 0.16); glow(ctx, WGX + WG / 2, WGY + WG / 2, 520, '255,200,120', 0.05 + 0.3 * winE); ctx.globalCompositeOperation = 'source-over';
    // the frame of the window, and the land outside
    archPath(17); var fr = ctx.createLinearGradient(WGX - 17, 0, WGX + WG + 17, 0); fr.addColorStop(0, '#6b4a1c'); fr.addColorStop(0.5, '#c79c48'); fr.addColorStop(1, '#6b4a1c'); ctx.fillStyle = fr; ctx.fill(); ctx.strokeStyle = 'rgba(30,18,6,.9)'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.save(); archPath(0); ctx.clip();
    var im = S.L.bgI, li2 = S.L.litI, dy0 = WGY - 96, dh = WG + 96;
    if (im.ok) { var sw = im.naturalWidth * 0.42, sh = sw * dh / WG, sx = im.naturalWidth * 0.29, sy = Math.max(0, im.naturalHeight * 0.5 - sh * 0.62); ctx.drawImage(im, sx, sy, sw, sh, WGX, dy0, WG, dh); if (li2.ok && winE > 0.01) { ctx.globalAlpha = winE; ctx.drawImage(li2, sx, sy, sw, sh, WGX, dy0, WG, dh); ctx.globalAlpha = 1; } } else { ctx.fillStyle = '#141a3c'; ctx.fillRect(WGX, dy0, WG, dh); }
    ctx.fillStyle = 'rgba(6,8,30,' + 0.5 * (1 - winE) + ')'; ctx.fillRect(WGX, dy0, WG, dh);
    // the fan of glass in the arch above the square
    var fx = WGX + WG / 2, fan = 8; for (i = 0; i < fan; i++) { var a0 = Math.PI + i * Math.PI / fan, a1 = a0 + Math.PI / fan, c = GLASS[lv.pal[i % 2 ? 1 : 0]]; ctx.fillStyle = 'rgba(' + Math.round(c[0] * br) + ',' + Math.round(c[1] * br) + ',' + Math.round(c[2] * br) + ',.95)'; ctx.beginPath(); ctx.moveTo(fx, WGY); ctx.lineTo(fx + Math.cos(a0) * 420, WGY + Math.sin(a0) * 420); ctx.lineTo(fx + Math.cos(a1) * 420, WGY + Math.sin(a1) * 420); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(22,16,34,.9)'; ctx.lineWidth = 3; ctx.stroke(); }
    var c2 = GLASS[lv.pal[2 % lv.pal.length]]; ctx.fillStyle = 'rgba(' + Math.round(c2[0] * br) + ',' + Math.round(c2[1] * br) + ',' + Math.round(c2[2] * br) + ',1)'; ctx.beginPath(); ctx.arc(fx, WGY, 34, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    // the glass that is in place, and the dark gaps
    var gap = []; for (k = 0; k < N * N; k++) gap.push(-1); lv.holes.forEach(function (hc, h) { if (wq.hole[h] < 0) hc.forEach(function (c3) { gap[c3] = h; }); });
    for (k = 0; k < N * N; k++) if (gap[k] < 0) glassCell(WGX + (k % N) * cs, WGY + Math.floor(k / N) * cs, cs, lv.tiles[k], br, 0.95);
    for (k = 0; k < N * N; k++) if (gap[k] >= 0) { var gx = WGX + (k % N) * cs, gy = WGY + Math.floor(k / N) * cs, hot = S.hint >= 0 && wq.hintHole === gap[k] && S.t - S.hintT < 7;
      ctx.fillStyle = hot ? 'rgba(255,214,120,' + (0.22 + 0.2 * pu) + ')' : 'rgba(4,4,16,.38)'; ctx.fillRect(gx, gy, cs, cs);
      ctx.strokeStyle = hot ? 'rgba(255,236,170,' + (0.7 + 0.3 * pu) + ')' : 'rgba(255,226,160,.85)'; ctx.lineWidth = 3; ctx.setLineDash([9, 7]); ctx.lineDashOffset = -S.t * 10; ctx.beginPath();
      [[1, 0], [0, 1], [-1, 0], [0, -1]].forEach(function (o, e) { var x2 = k % N + o[0], y2 = Math.floor(k / N) + o[1], same = x2 >= 0 && y2 >= 0 && x2 < N && y2 < N && gap[y2 * N + x2] === gap[k]; if (same) return;
        if (e === 0) { ctx.moveTo(gx + cs - 2, gy + 2); ctx.lineTo(gx + cs - 2, gy + cs - 2); } else if (e === 1) { ctx.moveTo(gx + 2, gy + cs - 2); ctx.lineTo(gx + cs - 2, gy + cs - 2); } else if (e === 2) { ctx.moveTo(gx + 2, gy + 2); ctx.lineTo(gx + 2, gy + cs - 2); } else { ctx.moveTo(gx + 2, gy + 2); ctx.lineTo(gx + cs - 2, gy + 2); } });
      ctx.stroke(); ctx.setLineDash([]); }
    // a piece that has just gone in flashes softly
    ctx.globalCompositeOperation = 'lighter'; lv.holes.forEach(function (hc, h) { var ft = S.t - wq.putT[h]; if (ft < 0.7) hc.forEach(function (c3) { ctx.fillStyle = 'rgba(255,240,200,' + 0.45 * (1 - ft / 0.7) + ')'; ctx.fillRect(WGX + (c3 % N) * cs, WGY + Math.floor(c3 / N) * cs, cs, cs); }); });
    if (winE > 0) { ctx.fillStyle = 'rgba(255,236,190,' + 0.16 * winE * (0.8 + 0.2 * Math.sin(S.t * 2)) + ')'; ctx.fillRect(WGX, dy0, WG, dh); }
    ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = 'rgba(22,16,34,.95)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(WGX, WGY); ctx.lineTo(WGX + WG, WGY); ctx.stroke();
    ctx.restore(); archPath(0); ctx.strokeStyle = 'rgba(30,18,6,.95)'; ctx.lineWidth = 5; ctx.stroke();
    // when the window is whole, the light comes in and lays its colours on the floor
    if (winE > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter';
      var ry = ctx.createLinearGradient(0, WGY + WG, 0, H); ry.addColorStop(0, 'rgba(255,226,160,' + 0.16 * winE + ')'); ry.addColorStop(1, 'rgba(255,226,160,0)'); ctx.fillStyle = ry; ctx.beginPath(); ctx.moveTo(WGX, WGY + WG + 17); ctx.lineTo(WGX + WG, WGY + WG + 17); ctx.lineTo(WGX + WG + 170, H); ctx.lineTo(WGX - 110, H); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 0.5 * winE; ctx.transform(1.22, 0, 0.32, -0.25, WGX - 0.11 * WG - 40, 628 + 0.25 * WG);
      for (k = 0; k < N * N; k++) { var t4 = lv.tiles[k], px = (k % N) * cs, py = Math.floor(k / N) * cs, P4 = [[px, py], [px + cs, py], [px + cs, py + cs], [px, py + cs]]; for (q = 0; q < 4; q++) { var c4 = GLASS[t4[q]]; ctx.fillStyle = 'rgb(' + c4[0] + ',' + c4[1] + ',' + c4[2] + ')'; ctx.beginPath(); ctx.moveTo(px + cs / 2, py + cs / 2); ctx.lineTo(P4[q][0], P4[q][1]); ctx.lineTo(P4[(q + 1) % 4][0], P4[(q + 1) % 4][1]); ctx.closePath(); ctx.fill(); } }
      ctx.restore(); }
    // the table with the loose pieces
    ctx.fillStyle = 'rgba(5,50,48,.74)'; roundRect(TRAY[0], TRAY[1], TRAY[2], TRAY[3], 24); ctx.fill(); ctx.strokeStyle = 'rgba(255,214,120,.8)'; ctx.lineWidth = 2; ctx.stroke();
    var ct = trayCell(), dg = wq.drag;
    lv.pieces.forEach(function (pc, pi) { var s = traySlot(pi); if (wq.at[pi] >= 0) { ctx.fillStyle = 'rgba(255,214,120,.5)'; ctx.beginPath(); ctx.arc(s[0], s[1], 4, 0, 6.283); ctx.fill(); return; }
      if (dg && dg.p === pi && dg.moved) return;
      var sel = wq.sel === pi, sk = S.t - wq.shake < 0.4 && wq.shakeP === pi ? Math.sin((S.t - wq.shake) * 40) * 7 * (1 - (S.t - wq.shake) / 0.4) : 0, tw2 = sel && S.t - wq.turnT < 0.18 ? 0.86 + 0.14 * (S.t - wq.turnT) / 0.18 : 1, hot = S.hint === pi && S.t - S.hintT < 7;
      if (sel) { ctx.strokeStyle = 'rgba(255,236,170,' + (0.6 + 0.4 * pu) + ')'; ctx.lineWidth = 3; roundRect(s[0] - s[2] / 2 + 5, s[1] - s[3] / 2 + 5, s[2] - 10, s[3] - 10, 16); ctx.stroke(); }
      drawPiece(pieceCells(pc, wq.rot[pi]), s[0] + sk, s[1], ct * (sel ? 1.08 : 1) * tw2, 1, hot ? 0.35 + 0.25 * pu : sel ? 0.22 : 0);
      if (sel && lv.turn) { var tx = s[0] + s[2] / 2 - 24, ty = s[1] - s[3] / 2 + 24; ctx.fillStyle = 'rgba(255,214,120,.95)'; ctx.beginPath(); ctx.arc(tx, ty, 14, 0, 6.283); ctx.fill(); ctx.strokeStyle = '#3a2405'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(tx, ty, 7, -2.4, 1.6); ctx.stroke(); ctx.fillStyle = '#3a2405'; ctx.beginPath(); ctx.moveTo(tx - 9, ty + 1); ctx.lineTo(tx - 1, ty + 4); ctx.lineTo(tx - 6, ty + 10); ctx.closePath(); ctx.fill(); } });
    drawParts(dt);
    llAt(150, 498, 1, S.won ? 'cheer' : '');
    if (dg && dg.moved && wq.at[dg.p] < 0) drawPiece(pieceCells(lv.pieces[dg.p], wq.rot[dg.p]), dg.x, dg.y - 8, cs, 1, 0.3);
    if (winE > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,190,90,' + 0.08 * winE + ')'; ctx.fillRect(0, -YO, W, VH); ctx.globalCompositeOperation = 'source-over'; }
    drawHud(0); if (S.won) drawWin();
  }

  function frame1(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now; if (S.pauseOpen) dt = 0; S.t += dt;
    if (S.screen === 'title' || S.screen === 'who') { drawTitle(dt); return; }
    if (S.screen === 'map') { drawMap(dt); return; }
    if (S.screen === 'finale') { drawFinale(dt); return; }
    if (S.screen === 'story') { drawStory(); return; }
    if (S.screen === 'memory') { drawMemory(dt); return; }
    if (G2[S.type]) { G2[S.type].frame(dt); return; }
    if (S.type === 'P') { framePath(dt); return; }
    if (S.type === 'C') { frameCourt(dt); return; }
    if (S.type === 'W') { frameWindow(dt); return; }
    if (S.type === 'R') { frameRace(dt); return; }
    if (S.L.bgI.ok) ctx.drawImage(S.L.bgI, 0, 0, W, H); else { ctx.fillStyle = '#141a3c'; ctx.fillRect(0, -YO, W, VH); }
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
    if (!S.won && litCount === S.level.poles.length && S.reveal >= S.total) { S.won = true; S.wonT = S.t; if (ME) { var sk = S.L.ep + '-' + S.li + '-' + modeNow(); S.newStars = Math.max(0, starsNow() - (ME.stars[sk] || 0)); ME.stars[sk] = Math.max(ME.stars[sk] || 0, starsNow()); savePlayers(); } sfxWin(); speak(S.li + 1 < S.levels.length ? 'The lantern is lit! Well done.' : S.L.done); for (var q = 0; q < 5; q++) burst(200 + Math.random() * 880, 200 + Math.random() * 300, 30, q % 2 ? '255,230,150' : '160,230,255', 160); }

    // darkness layer with real light holes
    var lightFrac = S.litGlow.reduce(function (a, b) { return a + b; }, 0) / S.level.poles.length;
    dctx.globalCompositeOperation = 'source-over'; dctx.clearRect(0, 0, W, H); dctx.fillStyle = 'rgba(6,8,30,' + (0.66 - 0.46 * lightFrac) * (1 - winE) + ')'; dctx.fillRect(0, 0, W, H);
    dctx.globalCompositeOperation = 'destination-out';
    var src = cellXY(-0.9, S.level.src); glow(dctx, src[0], src[1], 210, '0,0,0', 0.95);
    softAll(dctx, ALL, 78, 26, '0,0,0', 0.75, false, 12);
    S.level.poles.forEach(function (c, i) { var P = POLE[c]; glow(dctx, P[0], P[1], 70 * P[2] + 30, '0,0,0', 0.5); if (S.litGlow[i] > 0.01) glow(dctx, P[0], P[1] + 60, 330 * P[2] * S.litGlow[i] + 60, '0,0,0', 0.95 * S.litGlow[i]); });
    ctx.drawImage(dark, 0, 0, W, H, 0, 0, W, H);

    // faint play squares so children can see the grid
    ctx.strokeStyle = 'rgba(255,225,170,.07)'; ctx.lineWidth = 1.5;
    for (var gx = 0; gx <= COLS; gx++) { ctx.beginPath(); ctx.moveTo(OX + gx * CELL, OY); ctx.lineTo(OX + gx * CELL, OY + NR * CH); ctx.stroke(); }
    for (var gy = 0; gy <= NR; gy++) { ctx.beginPath(); ctx.moveTo(OX, OY + gy * CH); ctx.lineTo(OX + COLS * CELL, OY + gy * CH); ctx.stroke(); }

    // warm light pooling on the sand under the beam
    ctx.globalCompositeOperation = 'lighter'; ctx.save(); ctx.translate(0, 26); softAll(ctx, ALL.map(function (vis) { return vis.filter(function (p) { return p[1] >= OY - 1; }); }), 44, 18, '255,170,70', 0.16, true, 6); ctx.restore(); ctx.globalCompositeOperation = 'source-over';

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
    softAll(ctx, ALL, 30, 10, '255,170,60', 0.30 * pulse, true, 6); softAll(ctx, ALL, 13, 3, '255,205,110', 0.55 * pulse, true, 4);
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
    llAt(src[0] + 6, src[1] - 2, llSize(), S.won ? 'cheer' : '');

    if (winE > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,190,90,' + 0.10 * winE + ')'; ctx.fillRect(0, -YO, W, VH); ctx.globalCompositeOperation = 'source-over'; }
    drawHud(litCount);
    if (S.won) drawWin();
  }

  function frame(now) {
    setMode(); var k = cv.width / W; ctx.setTransform(k, 0, 0, k, 0, YO * k);
    if (YO > 0 && S.screen === 'play') { // the two bands of a tablet screen, and the painting kept inside its own frame
      var g = ctx.createLinearGradient(0, -YO, 0, 0); g.addColorStop(0, '#0a0920'); g.addColorStop(1, '#15122e'); ctx.fillStyle = g; ctx.fillRect(0, -YO, W, YO);
      g = ctx.createLinearGradient(0, 720, 0, 720 + YO); g.addColorStop(0, '#15122e'); g.addColorStop(1, '#0a0920'); ctx.fillStyle = g; ctx.fillRect(0, 720, W, YO);
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 720); ctx.clip(); CLIPPED = true; }
    frame1(now); unclip();
    requestAnimationFrame(frame);
  }
  function drawHud(litCount) {
    unclip(); var top = -YO, band = YO >= 50;
    if (band) { ctx.fillStyle = 'rgba(255,214,120,.38)'; ctx.fillRect(0, -1.5, W, 1.5); ctx.fillRect(0, 720, W, 1.5); }
    else { var g = ctx.createLinearGradient(0, top, 0, top + 96 * F); g.addColorStop(0, 'rgba(8,8,28,.92)'); g.addColorStop(1, 'rgba(8,8,28,0)'); ctx.fillStyle = g; ctx.fillRect(0, top, W, 96 * F); }
    var ts = TS; TS = 1; pill(UI.back, '‹ Map');
    var gk = S.type === 'R' ? 1 : F, fn = Math.max(S.budget || 0, S.flames || 0), fsp = Math.min(34, 2 * ((W / 2 - 300 * F - 14) / gk) / Math.max(1, fn)), hw = S.type === 'R' ? 195 : Math.max(70, fn * fsp / 2 + 16), tx = 20 + 152 * F, room = W / 2 - hw * gk - tx - 14, // the long bar of the race keeps its size, so it never meets the name of the land or the buttons
      l2 = [KIND[S.type], (S.li + 1) + ' of ' + S.levels.length], l2a = ['Story ' + S.L.no, MODES[modeNow()]].concat(l2), l2b = [MODES[modeNow()]].concat(l2);
    ctx.font = 18 * F + 'px ' + FONT; var line = [l2a, l2b, l2].map(function (x) { return x.join('  ·  '); }).filter(function (x) { return ctx.measureText(x).width <= room; })[0] || l2[1];
    text(S.L.name, tx, top + 30 * F, S.type === 'R' ? 26 - 8 * (F - 1) : 26 * F, '#ffe2a0', 'left', true); text(line, tx, top + 60 * F, 18 * F, 'rgba(255,240,215,.85)');
    ctx.save(); ctx.translate(W / 2, top + (F - gk) * 20); ctx.scale(gk, gk); ctx.translate(-W / 2, 0); // the counters in the middle are drawn as before, only larger on a tablet
    // flames: one for each turn the child may still make
    var fx0 = W / 2 - (fn - 1) * fsp / 2, fsc = Math.min(1.35, Math.max(0.9, fsp / 25));
    var noFl = S.type === 'R' || (G2[S.type] && G2[S.type].noFlames); if (!noFl) for (var fi = 0; fi < fn; fi++) drawFlame(fx0 + fi * fsp, 84, fi < S.flames, fi, fsc);
    if (S.flames <= 2 && !S.won && !noFl) text(S.flames === 0 ? 'No flames left' : S.flames === 1 ? '1 flame left' : '', W / 2 + fn * fsp / 2 + 16, 82, 16, '#ffb38a', 'left');
    var ng = S.gemAt.length; if (ng) { var gotN = S.gemAt.filter(Boolean).length; text('\u25c6 ' + gotN + ' / ' + ng, W / 2 + 70 + (S.level.poles.length - 1) * 22, 37, 20, gotN === ng ? '#ffd66e' : '#9fd8ff', 'left', true); }
    if (G2[S.type]) G2[S.type].hud();
    else if (S.type === 'P') { // one dot for every stone
      var pn = S.pp.n, stp = Math.min(24, 360 / pn), px0 = W / 2 - (pn - 1) * stp / 2;
      for (var pi = 0; pi < pn; pi++) { var pon = pi < S.pp.trail.length; if (pon) { ctx.globalCompositeOperation = 'lighter'; glow(ctx, px0 + pi * stp, 38, 13, '255,190,80', 0.6); ctx.globalCompositeOperation = 'source-over'; } ctx.fillStyle = pon ? '#ffd66e' : 'rgba(120,130,170,.6)'; ctx.beginPath(); ctx.ellipse(px0 + pi * stp, 38, 7.5, 5.5, 0, 0, 6.283); ctx.fill(); }
    } else if (S.type === 'C') { // one small lamp for every lamp the child may place
      var cn = S.level.lamps, cx0 = W / 2 - (cn - 1) * 17;
      for (var ci = 0; ci < cn; ci++) { var cleft = ci >= S.cq.n, cx = cx0 + ci * 34; if (cleft) { ctx.globalCompositeOperation = 'lighter'; glow(ctx, cx, 38, 20, '255,190,80', 0.55); ctx.globalCompositeOperation = 'source-over'; }
        ctx.fillStyle = cleft ? '#ffd66e' : 'rgba(120,130,170,.5)'; ctx.beginPath(); ctx.moveTo(cx - 7, 28); ctx.lineTo(cx + 7, 28); ctx.lineTo(cx + 5.5, 48); ctx.lineTo(cx - 5.5, 48); ctx.closePath(); ctx.fill(); ctx.strokeStyle = cleft ? '#fff3c4' : 'rgba(200,205,230,.45)'; ctx.lineWidth = 1.8; ctx.stroke(); ctx.beginPath(); ctx.arc(cx, 25, 4, Math.PI, 0); ctx.stroke(); }
    } else if (S.type === 'W') { // one small pane for every gap in the window
      var wn = S.level.holes.length, wx0 = W / 2 - (wn - 1) * 15;
      for (var wi = 0; wi < wn; wi++) { var won2 = wi < S.wq.filled, wx = wx0 + wi * 30; if (won2) { ctx.globalCompositeOperation = 'lighter'; glow(ctx, wx, 38, 18, '255,190,80', 0.55); ctx.globalCompositeOperation = 'source-over'; }
        ctx.fillStyle = won2 ? '#ffd66e' : 'rgba(120,130,170,.5)'; ctx.beginPath(); ctx.moveTo(wx, 27); ctx.lineTo(wx + 10, 38); ctx.lineTo(wx, 49); ctx.lineTo(wx - 10, 38); ctx.closePath(); ctx.fill(); ctx.strokeStyle = won2 ? '#fff3c4' : 'rgba(200,205,230,.45)'; ctx.lineWidth = 1.8; ctx.stroke(); }
    } else if (S.type === 'R') { // how far the run has come, and the sparks collected
      var rc = S.rc, bx0 = W / 2 - 190, bw = 290, pr = Math.max(0, Math.min(1, rc.pos / S.level.len)); ctx.strokeStyle = 'rgba(200,205,230,.45)'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(bx0, 38); ctx.lineTo(bx0 + bw, 38); ctx.stroke();
      ctx.strokeStyle = '#ffd66e'; ctx.beginPath(); ctx.moveTo(bx0, 38); ctx.lineTo(bx0 + bw * pr, 38); ctx.stroke(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, bx0 + bw * pr, 38, 16, '255,220,140', 0.8); ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = S.won ? '#ffd66e' : 'rgba(150,160,200,.85)'; roundRect(bx0 + bw + 10, 25, 16, 26, 4); ctx.fill();
      text('\u2726 ' + rc.got + ' / ' + rc.need, bx0 + bw + 42, 38, 20, rc.got >= rc.need ? '#ffd66e' : '#fff3d6', 'left', true);
    } else {
    // lantern counter
    var n = S.level.poles.length, x0 = W / 2 - (n - 1) * 22;
    for (var i = 0; i < n; i++) { var on = i < litCount, x = x0 + i * 44; if (on) { ctx.globalCompositeOperation = 'lighter'; glow(ctx, x, 36, 26, '255,190,80', 0.6); ctx.globalCompositeOperation = 'source-over'; }
      ctx.fillStyle = on ? '#ffd66e' : 'rgba(120,130,170,.55)'; ctx.beginPath(); ctx.moveTo(x - 9, 24); ctx.lineTo(x + 9, 24); ctx.lineTo(x + 7, 50); ctx.lineTo(x - 7, 50); ctx.closePath(); ctx.fill(); ctx.strokeStyle = on ? '#fff3c4' : 'rgba(200,205,230,.5)'; ctx.lineWidth = 2; ctx.stroke(); }
    }
    ctx.restore(); TS = ts;
    button(BTN.say, 'say'); button(BTN.hint, 'hint'); button(BTN.restart, 'restart'); button(BTN.sound, 'sound', S.sound);
    // Little Light's tip: on a tablet it has its own place under the painting, and stays there to be read again
    var age = S.t - S.msgT, keep = band ? 0.62 : 0; if (S.msg && (age < 6 || band) && !S.won) { var a = Math.max(keep, Math.min(1, age * 3) * Math.min(1, (6 - age) * 2)), fs2 = band ? 26 : fz(20), ph = band ? 56 : 42; ctx.globalAlpha = a; ctx.font = fs2 + 'px ' + FONT; var w = ctx.measureText(S.msg).width + 52;
      var my = band ? 720 + (YO - ph) / 2 : S.type === 'W' || (G2[S.type] && G2[S.type].low) ? 646 : top + 104 * F; ctx.fillStyle = 'rgba(3,40,38,.45)'; roundRect(W / 2 - w / 2, my + 4, w, ph, ph / 2); ctx.fill(); ctx.fillStyle = '#fcefd7'; roundRect(W / 2 - w / 2, my, w, ph, ph / 2); ctx.fill(); ctx.strokeStyle = '#05625e'; ctx.lineWidth = 2.5; ctx.stroke(); label(S.msg, W / 2, my + ph / 2 + 1.5, fs2, '#12403d', 600); ctx.globalAlpha = 1; }
  }
  function pill(b, label, big) { ctx.fillStyle = 'rgba(5,56,54,.92)'; roundRect(b[0], b[1], b[2], b[3], Math.min(28, b[3] / 2)); ctx.fill(); ctx.strokeStyle = 'rgba(250,184,44,.95)'; ctx.lineWidth = 2.5; ctx.stroke(); var ts = TS; if (b === UI.back) TS = 1; text(label, b[0] + b[2] / 2, b[1] + b[3] / 2 + 2, big ? 26 : b === UI.back ? 20 * F : 20, '#fcefd7', 'center', true); TS = ts; }
  function label(s, x, y, size, col, weight, align, maxW) { ctx.font = (weight || 700) + ' ' + size + 'px ' + FONT; if (maxW) { var w = ctx.measureText(s).width; if (w > maxW) ctx.font = (weight || 700) + ' ' + size * maxW / w + 'px ' + FONT; } ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(s, x, y); } // words on a cream card: crisp, no shadow
  function roundRect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function drawWin() {
    var a = Math.min(1, (S.t - S.wonT - 1.2) * 2.2); if (a <= 0) return; ctx.globalAlpha = a; ctx.save(); var side = S.type === 'W' || (G2[S.type] && G2[S.type].side), tx = side ? 350 : 0, ty = side ? 0 : 196; ctx.translate(tx, ty);
    ctx.fillStyle = 'rgba(3,40,38,.55)'; roundRect(W / 2 - 260, 250, 520, 262, 28); ctx.fill();
    ctx.fillStyle = '#fcefd7'; roundRect(W / 2 - 260, 242, 520, 262, 28); ctx.fill(); ctx.strokeStyle = '#05625e'; ctx.lineWidth = 5; ctx.stroke();
    label(S.li + 1 < S.levels.length ? (G2[S.type] ? G2[S.type].title() : S.type === 'P' ? 'Every stone is glowing!' : S.type === 'C' ? 'The courtyard is glowing!' : S.type === 'W' ? 'The window is whole!' : S.type === 'R' ? 'You reached the lantern!' : S.level.poles.length > 1 ? 'Every lantern is lit!' : 'The lantern is lit!') : S.L.done, W / 2, 286, 33, '#05625e', 800, 'center', 470);
    var stars = starsNow();
    for (var i = 0; i < 3; i++) { var x = W / 2 - 70 + i * 70, on = i < stars, pop = Math.max(0, Math.min(1, (S.t - S.wonT - 1.5 - i * 0.22) * 5)), sc = on ? (0.4 + 0.6 * pop) * (1 + 0.08 * Math.sin(S.t * 5 + i)) : 1;
      ctx.fillStyle = on ? '#fab82c' : '#e3d6b8'; ctx.strokeStyle = on ? '#a86400' : '#c9bb9c'; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.beginPath(); for (var k = 0; k < 10; k++) { var r = (k % 2 ? 11.5 : 25) * sc, an = -Math.PI / 2 + k * Math.PI / 5; ctx.lineTo(x + Math.cos(an) * r, 344 + Math.sin(an) * r); } ctx.closePath(); ctx.fill(); ctx.stroke(); }
    var ngw = S.gemAt.length, gw = S.gemAt.filter(Boolean).length, fl = S.flames + (S.flames === 1 ? ' flame left' : ' flames left');
    label((S.warm ? '' : MODES[modeNow()] + '   \u00b7   ') + (G2[S.type] ? G2[S.type].stat() + (G2[S.type].noFlames ? '' : '   ' + fl) : S.type === 'P' ? S.pp.backs + (S.pp.backs === 1 ? ' step back' : ' steps back') + '   ' + fl : S.type === 'C' ? S.cq.lifts + (S.cq.lifts === 1 ? ' lamp lifted' : ' lamps lifted') + '   ' + fl : S.type === 'W' ? S.wq.wrong + (S.wq.wrong === 1 ? ' wrong try' : ' wrong tries') + '   ' + fl : S.type === 'R' ? '✦ ' + S.rc.got + ' of ' + S.level.sp.length + ' sparks   ' + S.rc.bumps + (S.rc.bumps === 1 ? ' bump' : ' bumps') : S.moves + (S.moves === 1 ? ' turn' : ' turns') + '   ' + fl + (ngw ? '   ◆ ' + gw + ' of ' + ngw + ' gems' : '')), W / 2, 392, 19, '#12403d', 600, 'center', 480);
    // two buttons: the next game, or the same game one level harder (Hard has nothing harder; the first hello game has no levels)
    S.winBtn = null;
    if (S.t - S.wonT > 1.7) { var last = S.li + 1 >= S.levels.length, harder = !S.warm && modeNow() < 2, nb = harder ? [W / 2 - 240, 420, 252, 64] : [W / 2 - 150, 420, 300, 64], hb = harder ? [W / 2 + 24, 420, 216, 64] : null, pu = 0.5 + 0.5 * Math.sin(S.t * 3);
      ctx.fillStyle = '#a86400'; roundRect(nb[0], nb[1] + 5, nb[2], nb[3] - 5, 20); ctx.fill(); ctx.fillStyle = '#fab82c'; roundRect(nb[0], nb[1], nb[2], nb[3] - 7, 20); ctx.fill(); ctx.strokeStyle = 'rgba(255,247,220,' + (0.35 + 0.5 * pu) + ')'; ctx.lineWidth = 3; ctx.stroke();
      label('\u25b6  ' + (S.warm ? 'Go on' : last ? 'The lantern game' : 'Next game'), nb[0] + nb[2] / 2, nb[1] + (nb[3] - 7) / 2 + 2, 24, '#05403d', 800, 'center', nb[2] - 24);
      if (hb) { ctx.fillStyle = '#05625e'; roundRect(hb[0], hb[1] + 5, hb[2], hb[3] - 5, 20); ctx.fill(); ctx.fillStyle = '#fffdf6'; roundRect(hb[0], hb[1], hb[2], hb[3] - 7, 20); ctx.fill(); ctx.strokeStyle = '#05625e'; ctx.lineWidth = 3; ctx.stroke();
        label('\u25b2  Try it harder', hb[0] + hb[2] / 2, hb[1] + (hb[3] - 7) / 2 + 2, 21, '#05625e', 700, 'center', hb[2] - 20); }
      S.winBtn = { next: [nb[0] + tx, nb[1] + ty, nb[2], nb[3]], harder: hb ? [hb[0] + tx, hb[1] + ty, hb[2], hb[3]] : null }; }
    ctx.restore(); ctx.globalAlpha = 1;
  }
  function rays(x, y, n, len, a, spin) { ctx.save(); ctx.translate(x, y); ctx.rotate(spin);
    for (var k = 0; k < n; k++) { ctx.rotate(6.283 / n); var L = len * (0.75 + 0.25 * Math.sin(S.t * 1.3 + k * 2.1)); var g = ctx.createLinearGradient(0, 0, L, 0); g.addColorStop(0, 'rgba(255,236,170,' + a + ')'); g.addColorStop(1, 'rgba(255,220,140,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(L, -L * 0.035); ctx.lineTo(L, L * 0.035); ctx.closePath(); ctx.fill(); } ctx.restore(); }
  function starsNow() { var d = S.d, gemsAll = S.gemAt.every(Boolean), slack = d <= 1 ? 2 : d >= 3 ? 0 : 1;
    if (G2[S.type]) return G2[S.type].stars(d);
    if (S.type === 'P') return S.refills > 0 ? 1 : S.pp.backs <= ((d <= 1 || S.level.field) ? 1 : 0) ? 3 : 2;
    if (S.type === 'C') return S.refills > 0 ? 1 : S.cq.lifts <= (d <= 1 ? 2 : 1) ? 3 : 2;
    if (S.type === 'W') return S.refills > 0 ? 1 : S.wq.wrong <= (d <= 1 ? 1 : 0) ? 3 : 2;
    if (S.type === 'R') return (S.refills > 0 || S.rc.tries > 0) ? 1 : (S.rc.bumps <= (d <= 1 ? 1 : 0) && S.rc.got >= Math.ceil(S.level.sp.length * 0.9)) ? 3 : 2;
    return S.refills > 0 ? 1 : (S.moves <= S.par + slack && gemsAll) ? 3 : 2; }
  function drawFlame(x, y, on, i, k) {
    var fl = on ? 1 + 0.12 * Math.sin(S.t * 9 + i * 1.9) : 0.85;
    if (on) { ctx.globalCompositeOperation = 'lighter'; glow(ctx, x, y, 15, '255,170,60', 0.5); ctx.globalCompositeOperation = 'source-over'; }
    ctx.save(); ctx.translate(x, y + 8); ctx.scale(fl * (k || 1), fl * (k || 1));
    ctx.fillStyle = on ? '#ffb53a' : 'rgba(120,130,170,.4)'; ctx.beginPath(); ctx.moveTo(0, -19); ctx.bezierCurveTo(9, -9, 8, 0, 0, 0); ctx.bezierCurveTo(-8, 0, -9, -9, 0, -19); ctx.fill();
    if (on) { ctx.fillStyle = '#fff3c0'; ctx.beginPath(); ctx.moveTo(0, -11); ctx.bezierCurveTo(4, -6, 4, -1, 0, -1); ctx.bezierCurveTo(-4, -1, -4, -6, 0, -11); ctx.fill(); }
    ctx.restore();
  }
  // the light starts from a small brass lamp: the lamp that was lit at dawn, carried by Little Light
  function drawMemory(dt) {
    var M = S.mem, L = S.L;
    var CI = L.card ? L.cardI : L.litI; if (CI.ok) paint(CI); else { ctx.fillStyle = '#141a3c'; ctx.fillRect(0, -YO, W, VH); }
    ctx.fillStyle = 'rgba(8,8,30,.62)'; ctx.fillRect(0, -YO, W, VH);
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
  // a small sign for each kind of game: a mirror, a path of stones, a running flame
  function kindGlyph(t, x, y, col) { // the small sign of a step: a kind of game, the story, or the questions
    ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (t === 'M') { ctx.beginPath(); ctx.moveTo(x - 9, y + 9); ctx.lineTo(x + 9, y - 9); ctx.stroke(); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x - 13, y); ctx.lineTo(x - 2, y); ctx.moveTo(x, y - 2); ctx.lineTo(x, y - 13); ctx.stroke(); }
    else if (t === 'P') { ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 9, y + 7); ctx.lineTo(x, y + 7); ctx.lineTo(x, y - 6); ctx.lineTo(x + 9, y - 6); ctx.stroke(); [[-9, 7], [0, 7], [0, -6], [9, -6]].forEach(function (q) { ctx.beginPath(); ctx.arc(x + q[0], y + q[1], 3.6, 0, 6.283); ctx.fill(); }); }
    else if (t === 'C') { ctx.lineWidth = 1.8; ctx.strokeRect(x - 11, y - 11, 22, 22); ctx.beginPath(); ctx.moveTo(x - 11, y - 3.5); ctx.lineTo(x + 11, y - 3.5); ctx.moveTo(x - 11, y + 4); ctx.lineTo(x + 11, y + 4); ctx.moveTo(x - 3.5, y - 11); ctx.lineTo(x - 3.5, y + 11); ctx.moveTo(x + 4, y - 11); ctx.lineTo(x + 4, y + 11); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, 4.2, 0, 6.283); ctx.fill(); }
    else if (t === 'W') { ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 9, y + 12); ctx.lineTo(x - 9, y - 3); ctx.quadraticCurveTo(x - 9, y - 13, x, y - 13); ctx.quadraticCurveTo(x + 9, y - 13, x + 9, y - 3); ctx.lineTo(x + 9, y + 12); ctx.closePath(); ctx.stroke(); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y - 13); ctx.lineTo(x, y + 12); ctx.moveTo(x - 9, y - 2); ctx.lineTo(x + 9, y - 2); ctx.moveTo(x - 9, y + 5); ctx.lineTo(x + 9, y + 5); ctx.stroke(); }
    else if (t === 'T') { star8(x - 3, y + 2, 9); ctx.beginPath(); ctx.arc(x + 9, y - 8, 2.6, 0, 6.283); ctx.fill(); ctx.beginPath(); ctx.arc(x - 11, y - 9, 1.9, 0, 6.283); ctx.fill(); }
    else if (t === 'O') { ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(x - 5, y - 12); ctx.lineTo(x + 5, y - 12); ctx.lineTo(x + 4, y - 6); ctx.quadraticCurveTo(x + 12, y, x + 8, y + 12); ctx.lineTo(x - 8, y + 12); ctx.quadraticCurveTo(x - 12, y, x - 4, y - 6); ctx.closePath(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - 8.5, y + 3); ctx.lineTo(x + 8.5, y + 3); ctx.lineTo(x + 7, y + 11); ctx.lineTo(x - 7, y + 11); ctx.closePath(); ctx.fill(); }
    else if (t === 'B') { ctx.lineWidth = 2; roundRect(x - 12, y - 11, 9, 16, 2.5); ctx.fill(); roundRect(x - 1, y + 3, 14, 8, 2.5); ctx.fill(); ctx.beginPath(); ctx.moveTo(x + 1, y - 6); ctx.lineTo(x + 11, y - 6); ctx.moveTo(x + 7, y - 10); ctx.lineTo(x + 11, y - 6); ctx.lineTo(x + 7, y - 2); ctx.stroke(); }
    else if (t === 'F') { ctx.lineWidth = 2; roundRect(x - 13, y - 8, 12, 16, 3); ctx.fill(); roundRect(x + 1, y - 8, 12, 16, 3); ctx.fill(); }
    else if (t === 'D') { ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(x - 12, y + 10); ctx.lineTo(x - 12, y - 3); ctx.lineTo(x - 2, y - 3); ctx.lineTo(x - 2, y + 6); ctx.lineTo(x + 8, y + 6); ctx.lineTo(x + 8, y - 6); ctx.stroke(); ctx.beginPath(); ctx.arc(x + 8, y - 10, 3.6, 0, 6.283); ctx.fill(); }
    else if (t === 'S') { ctx.lineWidth = 2.2; roundRect(x - 13, y - 10, 26, 20, 5); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - 3.5, y - 5); ctx.lineTo(x + 5.5, y); ctx.lineTo(x - 3.5, y + 5); ctx.closePath(); ctx.fill(); } // the story: a small screen with a play sign
    else if (t === 'Q') { ctx.font = '800 27px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', x, y + 2); }
    else { ctx.beginPath(); ctx.moveTo(x + 4, y - 11); ctx.bezierCurveTo(x + 11, y - 3, x + 10, y + 8, x + 4, y + 8); ctx.bezierCurveTo(x - 2, y + 8, x - 3, y - 3, x + 4, y - 11); ctx.fill(); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 12, y - 3); ctx.lineTo(x - 5, y - 3); ctx.moveTo(x - 13, y + 4); ctx.lineTo(x - 6, y + 4); ctx.stroke(); }
  }
  function stepDot(t, x, y, state) { // done: teal with a gold tick. next: gold and a little larger. later: pale
    var nx = state === 'next', dn = state === 'done', r = nx ? 31 : 26, pu = 0.5 + 0.5 * Math.sin(S.t * 4);
    if (nx) { ctx.strokeStyle = 'rgba(250,184,44,' + (0.35 + 0.5 * pu) + ')'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, r + 6 + 2 * pu, 0, 6.283); ctx.stroke(); }
    ctx.fillStyle = nx ? '#a86400' : dn ? '#033f3c' : '#c9bb9c'; ctx.beginPath(); ctx.arc(x, y + 4, r, 0, 6.283); ctx.fill();
    ctx.fillStyle = nx ? '#fab82c' : dn ? '#05625e' : '#fffdf6'; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
    if (!nx && !dn) { ctx.strokeStyle = '#05625e'; ctx.lineWidth = 2.5; ctx.stroke(); }
    ctx.save(); ctx.translate(x, y); if (nx) ctx.scale(1.2, 1.2); kindGlyph(t, 0, 0, nx ? '#05403d' : dn ? '#fcefd7' : '#05625e'); ctx.restore();
    if (dn) { ctx.fillStyle = '#fab82c'; ctx.beginPath(); ctx.arc(x + 19, y - 19, 11, 0, 6.283); ctx.fill(); ctx.strokeStyle = '#fcefd7'; ctx.lineWidth = 2.5; ctx.stroke(); ctx.strokeStyle = '#05403d'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(x + 14, y - 19); ctx.lineTo(x + 18, y - 15); ctx.lineTo(x + 24.5, y - 23); ctx.stroke(); }
  }
  function padlock(x, y, k) { // a small padlock, drawn: a round badge, a body and a shackle
    ctx.fillStyle = '#e8ecff'; ctx.beginPath(); ctx.arc(x, y, 8.5 * k, 0, 6.283); ctx.fill(); ctx.strokeStyle = 'rgba(24,26,60,.95)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.strokeStyle = '#2a2f66'; ctx.lineWidth = 1.8 * k; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y - 1.6 * k, 2.6 * k, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#2a2f66'; roundRect(x - 4.2 * k, y - 1.4 * k, 8.4 * k, 6.2 * k, 1.6 * k); ctx.fill(); }
  var LOCKED = 'This story is still locked. Play the stories before it first.';
  function drawLockTip() { var q = S.lockTip; if (!q || S.t - q.t > 6 || S.screen !== 'map') return; var l = LAND[q.i], c = stopXY(q.i); if (!c) return; var a = Math.min(1, (S.t - q.t) * 5) * Math.min(1, (6 - (S.t - q.t)) * 2);
    ctx.globalAlpha = a; ctx.font = 'bold 22px ' + FONT; var lw = Math.max(ctx.measureText(l.hook).width, 200) + 40, bx = Math.max(16, Math.min(W - 16 - lw, c[0] - lw / 2)), by = c[1] - 88 < 116 ? c[1] + 28 : c[1] - 88;
    ctx.fillStyle = 'rgba(24,26,60,.95)'; roundRect(bx, by, lw, 60, 16); ctx.fill(); ctx.strokeStyle = 'rgba(200,210,245,.85)'; ctx.lineWidth = 2; ctx.stroke();
    text(l.hook, bx + 20, by + 21, 22, '#e8ecff', 'left', true); text('Story ' + l.no + '  \u00b7  Locked', bx + 20, by + 45, 16, 'rgba(220,228,255,.9)', 'left'); ctx.globalAlpha = 1; }
  function drawStory() {
    var l = LAND[S.card], done = S.done[S.card], im = done ? l.litI : l.bgI, a = Math.min(1, (S.t - S.cardT) * 2.5), PX = W / 2 - 390, PY = 104, PW = 780, PH = l.puzzle ? 520 : 430, HB = 118;
    if (im.ok) paint(im); else { ctx.fillStyle = '#141a3c'; ctx.fillRect(0, -YO, W, VH); }
    ctx.fillStyle = 'rgba(6,8,30,.4)'; ctx.fillRect(0, -YO, W, VH);
    pill(UI.back, '‹ Map');
    ctx.globalAlpha = a;
    // the card: cream, with a teal frame and a teal band for the name of the story
    ctx.fillStyle = 'rgba(3,40,38,.6)'; roundRect(PX, PY + 9, PW, PH, 30); ctx.fill();
    ctx.fillStyle = '#fcefd7'; roundRect(PX, PY, PW, PH, 30); ctx.fill();
    ctx.save(); roundRect(PX, PY, PW, PH, 30); ctx.clip(); ctx.fillStyle = '#05625e'; ctx.fillRect(PX, PY, PW, HB); ctx.restore();
    ctx.strokeStyle = '#05625e'; ctx.lineWidth = 5; roundRect(PX, PY, PW, PH, 30); ctx.stroke();
    label('Story ' + l.no + '  ·  ' + l.name, W / 2, PY + 32, 20, '#fbd277', 700, 'center', PW - 60);
    label(l.hook, W / 2, PY + 76, 40, '#fffdf4', 800, 'center', PW - 60);
    label(l.title, W / 2, PY + HB + 30, 20, '#05625e', 600, 'center', PW - 60);
    // the steps
    var st = cardPlace(l), n = st.length, nextA = cardNext(l), wd = watched(l.ep), qd = quizDone(l.ep), rs = placeIn(S.card), gi = 0, allG = true, k;
    if (l.puzzle) for (k = 0; k < 5; k++) if (!wonAny(l.ep, k)) allG = false;
    var again = allG && l.puzzle && levelDone(l.ep, S.mode || 0), SY = 304; // every game played on the chosen level, too
    var x0 = W / 2 - (n - 1) / 2 * 92; ctx.strokeStyle = 'rgba(5,98,94,.35)'; ctx.lineWidth = 4; ctx.setLineDash([2, 9]); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, SY); ctx.lineTo(x0 + (n - 1) * 92, SY); ctx.stroke(); ctx.setLineDash([]);
    st.forEach(function (kd, i) { var x = x0 + i * 92, state;
      if (kd === 'S') state = nextA === 'watch' ? 'next' : wd ? 'done' : 'later';
      else if (kd === 'Q') state = nextA === 'quiz' ? 'next' : qd ? 'done' : 'later';
      else { var gd = wonAny(l.ep, gi); state = nextA === 'play' && !again && gi === rs ? 'next' : gd ? 'done' : 'later'; kd = typeAt(S.card, gi);
        // one small star for each level of this game: Easy, Medium, Hard
        for (var m = 0; m < 3; m++) { var sx = x - 17 + m * 17, sy = SY + 47, on = wonAt(l.ep, gi, m); ctx.fillStyle = on ? '#fab82c' : '#e9dcbd'; ctx.strokeStyle = on ? '#a86400' : '#cdbf9f'; ctx.lineWidth = 1.5; ctx.lineJoin = 'round'; ctx.beginPath(); for (var q = 0; q < 10; q++) { var rr = q % 2 ? 3.4 : 7.6, an = -Math.PI / 2 + q * Math.PI / 5; ctx.lineTo(sx + Math.cos(an) * rr, sy + Math.sin(an) * rr); } ctx.closePath(); ctx.fill(); ctx.stroke(); }
        gi++; }
      stepDot(kd, x, SY, state); });
    // what comes next, in words
    var newsOn = S.cardNews && S.t - S.cardNewsT < 6, line = newsOn ? S.cardNews : !wd ? storyLine(l) : !ready(l.ep) ? 'Now answer the questions about the story.' : l.puzzle ? (again ? 'Every star of this level is yours. Try another level!' : done ? 'This place is glowing. Play any level for its stars.' : 'Now carry the light here.') : 'The light travels on.';
    label(line, W / 2, 384, 21, newsOn ? '#8a4b00' : '#12403d', newsOn ? 700 : 600, 'center', PW - 70);
    // one large button for the next step
    var big = nextA === 'watch' ? 'Watch the story' : nextA === 'quiz' ? 'Questions' : !l.puzzle ? 'Carry the light on' : again ? 'Play again' : rs > 0 ? 'Play on' : 'Play';
    goldButton(UI.play, big, 0.5 + 0.5 * Math.sin(S.t * 3), nextA !== 'quiz');
    if (l.puzzle) { // the levels: smaller, under the button
      for (var mi = 0; mi < 3; mi++) { var mb = UI.modes[mi], locked = false, sel = (S.mode || 0) === mi, cl = levelDone(l.ep, mi);
        ctx.globalAlpha = a * (locked ? 0.5 : 1); ctx.fillStyle = sel ? '#a86400' : '#05625e'; roundRect(mb[0], mb[1] + 4, mb[2], mb[3] - 4, 20); ctx.fill();
        ctx.fillStyle = sel ? '#fab82c' : '#fffdf6'; roundRect(mb[0], mb[1], mb[2], mb[3] - 6, 20); ctx.fill(); if (!sel) { ctx.strokeStyle = '#05625e'; ctx.lineWidth = 2.5; ctx.stroke(); }
        label((cl ? '\u2605 ' : '') + MODES[mi], mb[0] + mb[2] / 2, mb[1] + (mb[3] - 6) / 2 + 2, 20, sel ? '#05403d' : '#05625e', 700); }
      ctx.globalAlpha = a; }
    button(BTN.sound, 'say');
    llAt(PX - 74, 452, 1.15, done ? 'cheer' : '', 'still');
    ctx.globalAlpha = 1;
  }
  // ---------- the camera over the journey map ----------
  var ZALL = W / MW, CAM = { x: 600, y: 435, z: 0.8 }, CT = { x: 600, y: 435, z: ZALL };
  function camClamp(c) { var hw = W / 2 / c.z, hh = H / 2 / c.z; c.x = hw >= MW / 2 ? MW / 2 : Math.max(hw, Math.min(MW - hw, c.x)); c.y = hh >= MH / 2 ? MH / 2 : Math.max(hh, Math.min(MH - hh, c.y)); }
  function camTo(x, y, z, snap) { CT.x = x; CT.y = y; CT.z = z; camClamp(CT); if (snap) { CAM.x = CT.x; CAM.y = CT.y; CAM.z = CT.z; } }
  function camStep(dt, k) { var f = 1 - Math.exp(-dt * (k || 2.6)); CAM.x += (CT.x - CAM.x) * f; CAM.y += (CT.y - CAM.y) * f; CAM.z += (CT.z - CAM.z) * f; }
  function m2s(p) { return [(p[0] - CAM.x) * CAM.z + W / 2, (p[1] - CAM.y) * CAM.z + H / 2]; }
  function lead() { var k = S.done.indexOf(false); return k < 0 ? LAND.length : k; } // how many stories are glowing, counted from the first
  function tipGoal() { var k = lead(); return k >= LAND.length ? (journeyDone() ? RLEN : roadEnd()) : LAND[k].rd; } // the light has travelled as far as the story that is waiting
  function placesLit() { var c = 0; while (c < PLACE.length && placeLit(c)) c++; return c; }
  function roadEnd() { var l = LAND[LAND.length - 1], p = PLACE[l.sg]; return p.full ? p.rd + p.w * 0.5 + 34 : l.rd + 34; } // where the road stops for now: just past the last story that is in the game
  function journeyDone() { return placesLit() >= PLACE.length; } // the whole journey is done only when the last place is lit
  function camHome(snap) { camTo(600, 432, ZALL, snap); } // the whole journey; the camera only moves closer while a place lights up
  function goMap(how) { // how: 'land' right after a finished land, 'quiet' when the child only steps back to look
    S.screen = 'map'; setMode(); S.mapT = S.t; S.cele = null; S.drag = null; S.earnOpen = false; earn.style.display = 'none'; S.pauseOpen = false; pause.style.display = 'none'; stopMusic(); if (how === 'quiet') hush();
    var lc = placesLit();
    if (ME) { if (ME.seen === undefined) { ME.seen = Math.min(lc, PLACE.length - 1); savePlayers(); } // a returning player does not sit through every place again: only the ending, once
      if (ME.seen > lc) { ME.seen = lc; savePlayers(); } // the roads were laid out anew (Preview 34): a place that is dark again is celebrated when its road is done
      if (lc > ME.seen) S.cele = { k: ME.seen, to: lc, phase: 'go', t0: S.t }; }
    if (ME && !S.cele && how === 'land') { var ns = newSong(); if (ns) showSongNews(ns[0], ns[1]); }
    if (S.tip === undefined || S.tip > tipGoal()) S.tip = tipGoal();
    // a place that lights up is shown on the whole journey; otherwise the child comes to the road of the story that is waiting (or stays on the road they were looking at)
    if (S.cele) { S.view = 'all'; S.tip = Math.min(S.tip, Math.max(0, PLACE[S.cele.k].rd - 110)); }
    else { if (how !== 'quiet' || S.road === undefined || S.view === 'all') openRoad(roadNow()); camHome(true); if (how === 'land') S.follow = S.t + 0.8; }
    // the first time a child sees the map, Little Light says what the journey is
    var say1 = []; if (ME && !ME.intro) { ME.intro = 1; savePlayers(); S.mapMsg = JOURNEY; S.mapMsgT = S.t; say1.push(JOURNEY); }
    if (how === 'land' && !S.cele) { if (lead() >= LAND.length && !journeyDone()) { say1.push(SOON1); say1.push(SOON2); } say1.push('Follow the Light!'); } if (say1.length) speak(say1);
  }
  var SOON1 = 'You lit every story so far!', SOON2 = 'The road goes on when a new story arrives.';
  var JOURNEY = 'Look, this is our journey! Light the story lanterns, one by one, and follow the light to the end of the road.';
  function darkSprite(p) { if (p.dk || !p.im.ok) return p.dk; var c = document.createElement('canvas'); c.width = p.im.naturalWidth; c.height = p.im.naturalHeight; var x = c.getContext('2d');
    x.drawImage(p.im, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(8,12,44,.68)'; x.fillRect(0, 0, c.width, c.height); p.dk = c; return c; }
  function drawParts(dt) { ctx.globalCompositeOperation = 'lighter';
    for (var k = S.parts.length - 1; k >= 0; k--) { var P = S.parts[k]; P.life += dt; if (P.life > P.max) { S.parts.splice(k, 1); continue; } P.vy += 60 * dt; P.x += P.vx * dt; P.y += P.vy * dt; glow(ctx, P.x, P.y, P.r * 3.2, P.col, 1 - P.life / P.max); }
    ctx.globalCompositeOperation = 'source-over'; }
  // The map itself: the painted land, the night over it, the road of light, the ten places and the first lantern.
  function drawWorld(A, tip, labels) {
    var z = CAM.z, zf = Math.sqrt(z / ZALL), i, q;
    ctx.fillStyle = '#070a1e'; ctx.fillRect(0, -YO, W, VH);
    var o0 = m2s([0, 0]); if (IMG.map.ok) ctx.drawImage(IMG.map, o0[0], o0[1], MW * z, MH * z);
    // night lies over the map, and the light opens it: around the first lantern, along the road already travelled, and around every place it has reached
    if (A > 0.005) {
      dctx.globalCompositeOperation = 'source-over'; dctx.clearRect(0, 0, W, H); dctx.fillStyle = 'rgba(8,12,44,' + A + ')'; dctx.fillRect(0, 0, W, H); dctx.globalCompositeOperation = 'destination-out';
      q = m2s(START); glow(dctx, q[0], q[1], 125 * z, '0,0,0', 0.96);
      if (tip > 0) for (i = 0; i <= tip; i += 18) { q = m2s(routeAt(i)); if (q[0] > -80 * z && q[0] < W + 80 * z && q[1] > -80 * z && q[1] < H + 80 * z) glow(dctx, q[0], q[1], 78 * z, '0,0,0', 0.5); }
      PLACE.forEach(function (p) { if (p.glow > 0.01) { var s = m2s([p.x, p.y - p.w * 0.3]); glow(dctx, s[0], s[1], p.w * (p.id === 'mecca' ? 2.4 : 2) * z, '0,0,0', 0.97 * p.glow); } });
      dctx.globalCompositeOperation = 'source-over'; ctx.drawImage(dark, 0, 0, W, H, 0, 0, W, H);
    }
    // the road that still waits for light
    if (tip < RLEN - 1) { ctx.setLineDash([2.5 * zf, 9 * zf]); strokePath(ctx, routePts(Math.max(0, tip), RLEN).map(m2s), 3.2 * zf, 'rgba(228,234,255,' + (0.25 + 0.5 * Math.min(1, A / 0.6)) + ')'); ctx.setLineDash([]); }
    // the road of light
    if (tip > 0) { var lit = routePts(0, tip).map(m2s); ctx.globalCompositeOperation = 'lighter';
      strokePath(ctx, lit, 18 * zf, 'rgba(255,170,60,.10)'); strokePath(ctx, lit, 10 * zf, 'rgba(255,190,80,.18)'); ctx.globalCompositeOperation = 'source-over';
      strokePath(ctx, lit, 5 * zf, 'rgba(255,208,96,.96)'); strokePath(ctx, lit, 2 * zf, 'rgba(255,252,236,.96)');
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < tip / 130; i++) { q = m2s(routeAt((S.t * 46 + i * 130) % Math.max(1, tip))); glow(ctx, q[0], q[1], 7 * zf, '255,255,235', 0.8); }
      q = m2s(routeAt(tip)); glow(ctx, q[0], q[1], 17 * zf, '255,240,190', 0.55); ctx.globalCompositeOperation = 'source-over'; }
    // the places: dark until the light reaches them
    PLACE.forEach(function (p) {
      var ww = p.w * z, hh = p.im.ok ? ww * p.im.naturalHeight / p.im.naturalWidth : ww * 0.82, s = m2s([p.x, p.y]), x0 = s[0] - ww / 2, y0 = s[1] - hh * 0.86, g = p.glow;
      if (x0 > W + ww || x0 + ww < -ww || y0 > H + hh || y0 + hh < -hh) return;
      if (g > 0.01) { ctx.globalCompositeOperation = 'lighter'; var pu = 0.5 + 0.5 * Math.sin(S.t * 1.7 + p.x); glow(ctx, s[0], s[1] - hh * 0.4, ww * (1.0 + 0.07 * pu), '255,205,110', 0.26 * g);
        var fresh = Math.max(0, 1 - (S.t - p.litT) / 8); if (fresh > 0) rays(s[0], s[1] - hh * 0.45, 12, ww * 1.7, 0.16 * g * fresh, S.t * 0.07);
        ctx.globalCompositeOperation = 'source-over'; }
      ctx.fillStyle = 'rgba(40,24,8,.26)'; ctx.beginPath(); ctx.ellipse(s[0] + 3 * zf, s[1] + hh * 0.09, ww * 0.46, hh * 0.08, 0, 0, 6.283); ctx.fill();
      if (!p.im.ok) return;
      ctx.drawImage(p.im, x0, y0, ww, hh);
      var da = (1 - g) * Math.min(1, A / 0.6); if (da > 0.01 && darkSprite(p)) { ctx.globalAlpha = da; ctx.drawImage(p.dk, x0, y0, ww, hh); ctx.globalAlpha = 1; }
    });
    // the first lantern, far in the east
    q = m2s(START); var lh = 46 * z, lw = IMG.lanOn.ok ? lh * IMG.lanOn.naturalWidth / IMG.lanOn.naturalHeight : lh * 0.5;
    ctx.globalCompositeOperation = 'lighter'; glow(ctx, q[0], q[1], 62 * z * (1 + 0.05 * Math.sin(S.t * 2)), '255,200,100', 0.42); rays(q[0], q[1], 9, 70 * z, 0.06, S.t * 0.05); ctx.globalCompositeOperation = 'source-over';
    if (IMG.lanOn.ok) ctx.drawImage(IMG.lanOn, q[0] - lw / 2, q[1] - lh * 0.55, lw, lh);
    // the name of each place, and under it how many story lanterns glow on the road that leads there. This is what a child taps to open a road.
    if (labels) { var nowK = S.cele ? -1 : roadNow(), pu = 0.5 + 0.5 * Math.sin(S.t * 3.4); PLACE.forEach(function (p, k) { var s = m2s([p.x, p.y]), ww = p.w * z, fs = Math.round(15 * zf), cs = Math.round(14 * zf), ih = 18 * zf, li = roadLit(k) ? IMG.lanOn : IMG.lanOff, iw = li.ok ? ih * li.naturalWidth / li.naturalHeight : ih * 0.54, ct = p.n ? roadLit(k) + ' of ' + p.n : 'soon';
      ctx.font = 'bold ' + fs + 'px ' + FONT; var tw = ctx.measureText(p.name).width; ctx.font = 'bold ' + cs + 'px ' + FONT; var cw = ctx.measureText(ct).width + (p.n ? iw + 5 * zf : 0);
      var bw = Math.max(tw, cw, 62 * zf) + 24 * zf, bh = fs + cs + 16 * zf, hp = p.im.ok ? ww * p.im.naturalHeight / p.im.naturalWidth : ww * 0.82, bx = (p.side === 1 ? s[0] + ww / 2 + 4 * zf : p.side === -1 ? s[0] - ww / 2 - 4 * zf - bw : s[0] - bw / 2) + p.dx * zf, by = (p.side === 2 ? s[1] + hp * 0.14 + 2 * zf : p.side === -2 ? s[1] - hp * 0.86 - bh - 2 * zf : s[1] - 20 * z - bh / 2) + p.dy * zf, on = p.glow > 0.5, now = k === nowK && !on;
      if (now) { ctx.fillStyle = 'rgba(255,214,110,' + (0.34 - 0.2 * pu) + ')'; roundRect(bx - (4 + 6 * pu) * zf, by - (4 + 6 * pu) * zf, bw + (8 + 12 * pu) * zf, bh + (8 + 12 * pu) * zf, (18 + 6 * pu) * zf); ctx.fill(); }
      ctx.fillStyle = now ? '#ffd66e' : on ? 'rgba(255,246,220,.95)' : 'rgba(22,22,56,.86)'; roundRect(bx, by, bw, bh, 15 * zf); ctx.fill(); ctx.strokeStyle = now ? '#fffaf0' : on ? 'rgba(160,104,20,.95)' : 'rgba(190,200,240,.55)'; ctx.lineWidth = 2; ctx.stroke();
      var ink = now || on ? '#4a2c04' : 'rgba(225,232,255,.92)'; ctx.textBaseline = 'middle'; ctx.fillStyle = ink; ctx.textAlign = 'center'; ctx.font = 'bold ' + fs + 'px ' + FONT; ctx.fillText(p.name, bx + bw / 2, by + 5 * zf + fs / 2 + 1);
      var cx0 = bx + bw / 2 - cw / 2, cy0 = by + bh - 6 * zf - cs / 2; ctx.font = 'bold ' + cs + 'px ' + FONT; ctx.textAlign = 'left';
      if (p.n && li.ok) ctx.drawImage(li, cx0, cy0 - ih / 2 - 1, iw, ih); ctx.fillText(ct, cx0 + (p.n ? iw + 5 * zf : 0), cy0 + 1); p.lb = [bx, by, bw, bh]; }); }
  }
  // ---------- one road, close up ----------
  // A road opens on a view of its own: its story lanterns stand along a winding road, from the place it leaves to the place it leads to
  // (the owner's choice of 27 and 30 December: the whole journey shows the ten places, and each road is looked at closely). The places are scenery here too.
  // The road is laid out for a 1280 x 720 view; on a taller screen it is spread over the height.
  var RP = (function () { var p = [], a, i; for (i = 0; i <= 40; i++) p.push([170 + 770 * i / 40, 556]);
    for (i = 1; i <= 16; i++) { a = Math.PI / 2 - Math.PI * i / 16; p.push([940 + 89 * Math.cos(a), 467 + 89 * Math.sin(a)]); }
    for (i = 1; i <= 34; i++) p.push([940 - 660 * i / 34, 378]);
    for (i = 1; i <= 16; i++) { a = Math.PI / 2 + Math.PI * i / 16; p.push([280 + 89 * Math.cos(a), 289 + 89 * Math.sin(a)]); }
    for (i = 1; i <= 34; i++) p.push([280 + 650 * i / 34, 200]); return p; })();
  var RPL = [0]; for (var rpi = 1; rpi < RP.length; rpi++) RPL.push(RPL[rpi - 1] + Math.hypot(RP[rpi][0] - RP[rpi - 1][0], RP[rpi][1] - RP[rpi - 1][1]));
  var RPLEN = RPL[RPL.length - 1];
  function rdY(y) { return y * H / 720; }
  function rpAt(d) { d = Math.max(0, Math.min(RPLEN, d)); var lo = 1, hi = RPL.length - 1; while (lo < hi) { var m = (lo + hi) >> 1; if (RPL[m] < d) lo = m + 1; else hi = m; }
    var f = (d - RPL[lo - 1]) / Math.max(1e-6, RPL[lo] - RPL[lo - 1]); return [RP[lo - 1][0] + (RP[lo][0] - RP[lo - 1][0]) * f, rdY(RP[lo - 1][1] + (RP[lo][1] - RP[lo - 1][1]) * f)]; }
  function rpPts(d0, d1) { var out = [rpAt(d0)]; for (var i = 1; i < RP.length - 1; i++) if (RPL[i] > d0 && RPL[i] < d1) out.push([RP[i][0], rdY(RP[i][1])]); out.push(rpAt(d1)); return out; }
  function slotD(k, j) { return RPLEN * (0.075 + 0.875 * j / (ROAD[k] - 1)); } // a road has room for all its stories, also for those still to come
  function roadFirst(k) { return PLACE[k].need - PLACE[k].n; } // the first story of a road
  function roadLit(k) { return Math.max(0, Math.min(PLACE[k].n, lead() - roadFirst(k))); } // how many of its story lanterns glow
  function roadNow() { return LAND[Math.min(lead(), LAND.length - 1)].sg; } // the road of the story that is waiting (the last road with stories, when every story glows)
  function nearView() { return S.screen === 'map' && !S.cele && S.view !== 'all'; }
  function openRoad(k) { S.road = k; S.view = 'near'; S.lockTip = null; }
  function stopXY(i) { var l = LAND[i]; if (!nearView() || l.sg !== S.road) return null; return rpAt(slotD(l.sg, i - roadFirst(l.sg))); } // where a story lantern stands on the screen; nothing when its road is not open
  // The painted map behind the road, close to this stretch and soft. It is made small and drawn large, so it is soft on every device (Safari does not blur a canvas).
  var RBG = { c: null, k: -1, h: 0 };
  function roadBack(k) { if (RBG.c && RBG.k === k && RBG.h === H) return RBG.c; if (!IMG.map.ok) return null;
    var p = PLACE[k], a = k ? [PLACE[k - 1].x, PLACE[k - 1].y] : START, span = Math.max(300, Math.hypot(p.x - a[0], p.y - a[1]) * 2.1), sh = span * H / W;
    var x0 = Math.max(0, Math.min(MW - span, (a[0] + p.x) / 2 - span / 2)), y0 = Math.max(0, Math.min(MH - sh, (a[1] + p.y) / 2 - 20 - sh / 2)), f = IMG.map.naturalWidth / MW;
    var s1 = document.createElement('canvas'); s1.width = 160; s1.height = Math.round(160 * H / W); var x1 = s1.getContext('2d'); x1.imageSmoothingEnabled = true; x1.imageSmoothingQuality = 'high'; x1.drawImage(IMG.map, x0 * f, y0 * f, span * f, sh * f, 0, 0, s1.width, s1.height);
    var s2 = document.createElement('canvas'); s2.width = 320; s2.height = Math.round(320 * H / W); var x2 = s2.getContext('2d'), nn = 0, ox, oy; x2.imageSmoothingEnabled = true; x2.imageSmoothingQuality = 'high';
    for (ox = -6; ox <= 6; ox += 3) for (oy = -6; oy <= 6; oy += 3) { x2.globalAlpha = 1 / ++nn; x2.drawImage(s1, ox - 6, oy - 6, s2.width + 12, s2.height + 12); } // the same picture laid over itself a little to each side: a soft blur made by hand
    RBG = { c: s2, k: k, h: H }; return s2; }
  function signAt(q, zf) { var sf = Math.round(13 * zf), st = 'More stories soon'; ctx.font = 'bold ' + sf + 'px ' + FONT; var sw = ctx.measureText(st).width + 20 * zf, sh2 = sf + 10 * zf, sy = q[1] - 20 * zf - sh2;
    ctx.strokeStyle = 'rgba(255,214,120,.9)'; ctx.lineWidth = 2.5 * zf; ctx.beginPath(); ctx.moveTo(q[0], q[1] + 4 * zf); ctx.lineTo(q[0], sy + sh2); ctx.stroke(); // the post
    ctx.fillStyle = 'rgba(5,56,54,.94)'; roundRect(q[0] - sw / 2, sy, sw, sh2, 7 * zf); ctx.fill(); ctx.strokeStyle = 'rgba(255,214,120,.9)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffe2a0'; ctx.fillText(st, q[0], sy + sh2 / 2 + 1); S.soonBox = [q[0] - sw / 2, sy, sw, sh2]; }
  function drawRoad() {
    var k = S.road, p = PLACE[k], from = k ? PLACE[k - 1] : null, n = p.n, first = roadFirst(k), lit = roadLit(k), cur = S.done.indexOf(false), curOn = cur >= 0 && LAND[cur].sg === k, done = placeLit(k), zf = F, i, im, ww, hh, lab = null;
    S.labelBox = null; S.soonBox = null;
    ctx.fillStyle = '#0b0d24'; ctx.fillRect(0, -YO, W, VH); var bg = roadBack(k); if (bg) ctx.drawImage(bg, 0, 0, W, H);
    var sg = ctx.createRadialGradient(W / 2, H * 0.55, 60, W / 2, H * 0.55, W * 0.62); sg.addColorStop(0, 'rgba(10,12,44,.34)'); sg.addColorStop(1, 'rgba(8,10,40,.78)'); ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H);
    // the road: its bed, the part that still waits, and the light as far as it has come
    var ends = !p.full && lit >= n, reach = done ? RPLEN : ends ? slotD(k, n - 1) + (slotD(k, 1) - slotD(k, 0)) * 0.5 : curOn ? slotD(k, cur - first) : 0, all = rpPts(0, RPLEN);
    strokePath(ctx, all, 44, 'rgba(20,16,52,.5)'); strokePath(ctx, all, 30, 'rgba(236,206,150,.3)');
    if (reach < RPLEN - 1) { ctx.setLineDash([2.5, 12]); strokePath(ctx, rpPts(reach, RPLEN), 3.5, 'rgba(255,255,255,.75)'); ctx.setLineDash([]); }
    if (reach > 0) { var lp = rpPts(0, reach); ctx.globalCompositeOperation = 'lighter'; strokePath(ctx, lp, 26, 'rgba(255,190,80,.16)'); strokePath(ctx, lp, 15, 'rgba(255,200,90,.3)'); ctx.globalCompositeOperation = 'source-over'; strokePath(ctx, lp, 5, '#fff0bf'); }
    // where the road comes from: the place before it, or the first lantern
    var q0 = rpAt(0);
    if (from) { im = from.im; ww = 112; hh = im.ok ? ww * im.naturalHeight / im.naturalWidth : ww * 0.82; if (im.ok) { ctx.drawImage(im, q0[0] - ww, q0[1] - hh * 0.72, ww, hh); if (!placeLit(k - 1) && darkSprite(from)) ctx.drawImage(from.dk, q0[0] - ww, q0[1] - hh * 0.72, ww, hh); }
      text('from ' + from.name, q0[0] - ww / 2, q0[1] + hh * 0.28 + 16, 15, '#e8ecff', 'center', true); }
    else { var lh = 104, lw = IMG.lanOn.ok ? lh * IMG.lanOn.naturalWidth / IMG.lanOn.naturalHeight : 52; ctx.globalCompositeOperation = 'lighter'; glow(ctx, q0[0] - 56, q0[1] - 12, 92 * (1 + 0.05 * Math.sin(S.t * 2)), '255,200,100', 0.42); ctx.globalCompositeOperation = 'source-over';
      if (IMG.lanOn.ok) ctx.drawImage(IMG.lanOn, q0[0] - 56 - lw / 2, q0[1] - 68, lw, lh); text('the first lantern', q0[0] - 56, q0[1] + 54, 15, '#e8ecff', 'center', true); }
    // where the road leads: the place (dark until its road is done), its name, and the badge that waits there
    var qe = rpAt(RPLEN), ex = Math.min(1100, qe[0] + 150), ew = 250; im = p.im; hh = im.ok ? ew * im.naturalHeight / im.naturalWidth : ew * 0.82; if (hh > qe[1] + 40) { ew *= (qe[1] + 40) / hh; hh = qe[1] + 40; }
    if (done) { ctx.globalCompositeOperation = 'lighter'; glow(ctx, ex, qe[1] + 62 - hh * 0.5, ew * (0.95 + 0.05 * Math.sin(S.t * 1.7)), '255,205,110', 0.3); ctx.globalCompositeOperation = 'source-over'; }
    if (im.ok) { ctx.drawImage(im, ex - ew / 2, qe[1] + 62 - hh, ew, hh); if (!done && darkSprite(p)) ctx.drawImage(p.dk, ex - ew / 2, qe[1] + 62 - hh, ew, hh); }
    ctx.font = 'bold 21px ' + FONT; var nw = ctx.measureText(p.name).width + 40, ny = qe[1] + 68; ctx.fillStyle = done ? 'rgba(255,246,220,.96)' : 'rgba(22,22,56,.9)'; roundRect(ex - nw / 2, ny, nw, 34, 17); ctx.fill(); ctx.strokeStyle = done ? 'rgba(160,104,20,.95)' : 'rgba(190,200,240,.55)'; ctx.lineWidth = 2; ctx.stroke(); plain(p.name, ex, ny + 18, 21, done ? '#4a2c04' : '#e1e8ff');
    if (!p.bd) p.bd = img('badges/' + p.value.toLowerCase() + '.png');
    var bdx = 1176, bdy = rdY(378) - 6; if (p.bd.ok) { ctx.globalAlpha = done ? 1 : 0.36; ctx.drawImage(p.bd, bdx - 52, bdy, 104, 104); ctx.globalAlpha = 1; } text(p.value + ' badge', bdx, bdy + 118, 16, done ? '#ffe2a0' : 'rgba(255,226,160,.7)', 'center', true); if (done) text('earned', bdx, bdy + 138, 15, '#fff3d6', 'center');
    // the story lanterns of this road: glowing when finished, pulsing when it is the next one, with a small padlock while still waiting
    for (i = 0; i < n; i++) { var g = first + i, l = LAND[g], c = rpAt(slotD(k, i)), open = g === 0 || S.done[g - 1] || S.done[g], isCur = g === cur, on = !!S.done[g], pu = 0.5 + 0.5 * Math.sin(S.t * 3.4), r = (isCur ? 34 : 27) * zf;
      if (!open) { ctx.fillStyle = 'rgba(27,26,72,.94)'; ctx.beginPath(); ctx.arc(c[0], c[1], 25 * zf, 0, 6.283); ctx.fill(); ctx.strokeStyle = 'rgba(200,210,245,.7)'; ctx.lineWidth = 2.5; ctx.stroke(); plain(String(l.no), c[0], c[1] + 1, Math.round(21 * zf), 'rgba(220,228,255,.92)'); padlock(c[0] + 19 * zf, c[1] - 19 * zf, 1.25 * zf); continue; }
      if (isCur) { ctx.strokeStyle = 'rgba(255,224,150,' + (0.95 - 0.6 * pu) + ')'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(c[0], c[1], r + (6 + 10 * pu) * zf, 0, 6.283); ctx.stroke(); lab = [l, c]; }
      if (on || isCur) { ctx.globalCompositeOperation = 'lighter'; glow(ctx, c[0], c[1], r * 2.2, '255,200,100', on ? 0.42 : 0.26); ctx.globalCompositeOperation = 'source-over'; }
      ctx.fillStyle = on ? '#ffd66e' : 'rgba(30,24,56,.97)'; ctx.beginPath(); ctx.arc(c[0], c[1], r, 0, 6.283); ctx.fill(); ctx.strokeStyle = on ? '#8a5a10' : '#ffe2a0'; ctx.lineWidth = 3; ctx.stroke();
      plain(String(l.no), c[0], c[1] + 1, Math.round((isCur ? 30 : 24) * zf), on ? '#4a2c04' : '#ffe2a0');
      if (watched(l.ep) && quizDone(l.ep)) { ctx.globalCompositeOperation = 'lighter'; glow(ctx, c[0] + r * 0.8, c[1] - r * 0.85, 14, '255,240,170', 0.8); ctx.globalCompositeOperation = 'source-over'; text('\u2605', c[0] + r * 0.8, c[1] - r * 0.85, 19, '#fff6cf', 'center', true); } }
    // the label of the story that is waiting, with its picture; Little Light stands beside its lantern
    if (lab) { var l2 = lab[0], c2 = lab[1], th = l2.bgI, right = c2[0] > 958, gap = 34 * zf + 18; ctx.font = '700 ' + fz(22) + 'px ' + FONT; var lw2 = Math.max(ctx.measureText(l2.hook).width, 190) + 40 + 110, lh2 = 74, bx, by;
      // the label looks for a free spot near its lantern: above it, under it or beside it, never over another lantern, the sign, a place or the buttons
      var others = []; for (i = 0; i < n; i++) if (first + i !== cur) others.push(rpAt(slotD(k, i))); if (!p.full && k === LAND[LAND.length - 1].sg) { var sq0 = rpAt(slotD(k, n)); others.push(sq0, [sq0[0], sq0[1] - 44 * zf]); }
      var llx = c2[0] + (right ? 1 : -1) * (34 * zf + 30), best = 1e9, cands = [], sx = lw2 / 2 - 50;
      [0, -sx, sx, -sx * 0.5, sx * 0.5].forEach(function (dx, j) { cands.push([c2[0] - lw2 / 2 + dx, c2[1] - gap - lh2, j * 3]); cands.push([c2[0] - lw2 / 2 + dx, c2[1] + gap, j * 3 + 8]); });
      cands.push([c2[0] + gap, c2[1] - lh2 / 2, 6]); cands.push([c2[0] - gap - lw2, c2[1] - lh2 / 2, 6]);
      [rdY(289) - lh2 / 2, rdY(467) - lh2 / 2].forEach(function (yy) { if (Math.abs(yy + lh2 / 2 - c2[1]) < rdY(100)) { cands.push([c2[0] + gap, yy, 10]); cands.push([c2[0] - gap - lw2, yy, 10]); cands.push([c2[0] - lw2 / 2, yy, 14]); } }); // between two stretches of the road there is always room
      cands.forEach(function (q) { var x = Math.max(14, Math.min(W - 14 - lw2, q[0])), y = q[1], sc = q[2] + Math.abs(x - q[0]) * 0.5;
        others.forEach(function (o) { if (o[0] > x - 32 * zf && o[0] < x + lw2 + 32 * zf && o[1] > y - 32 * zf && o[1] < y + lh2 + 32 * zf) sc += 500; });
        if (llx > x - 26 && llx < x + lw2 + 26 && c2[1] + 6 > y - 36 && c2[1] + 6 < y + lh2 + 56) sc += 300; // Little Light
        if (y < 112 * (1 + (F - 1) * 0.6) && x < 480) sc += 400; if (y < 96) sc += 400; if (y + lh2 > H - 74 * F) sc += 400; // the name of the road, the top edge, the buttons below
        if (x + lw2 > ex - ew / 2 + 10 && y < qe[1] + 106) sc += 400; if (x + lw2 > bdx - 60 && y + lh2 > bdy - 4 && y < bdy + 150) sc += 300; if (x < q0[0] + 6 && y + lh2 > q0[1] - 70) sc += 300; // the place ahead, the badge, the place behind
        if (sc < best) { best = sc; bx = x; by = y; } });
      ctx.fillStyle = 'rgba(5,56,54,.95)'; roundRect(bx, by, lw2, lh2, 18); ctx.fill(); ctx.strokeStyle = 'rgba(255,214,120,.9)'; ctx.lineWidth = 2; ctx.stroke(); S.labelBox = [bx, by, lw2, lh2];
      ctx.save(); roundRect(bx + 9, by + 9, 100, 56, 10); ctx.clip(); if (th.ok) ctx.drawImage(th, bx + 9, by + 9, 100, 56); else { ctx.fillStyle = '#15173a'; ctx.fillRect(bx + 9, by + 9, 100, 56); } ctx.restore(); ctx.strokeStyle = 'rgba(224,184,96,.7)'; ctx.lineWidth = 1.5; roundRect(bx + 9, by + 9, 100, 56, 10); ctx.stroke();
      text(l2.hook, bx + 122, by + 26, 22, '#ffe2a0', 'left', true); text('Story ' + l2.no + '  \u00b7  Tap to open', bx + 122, by + 52, 16, 'rgba(255,243,214,.92)', 'left');
      llAt(c2[0] + (right ? 1 : -1) * (34 * zf + 30), c2[1] + 6, 0.5, '', 'still'); }
    // where the stories end for now, a small sign stands on this road. When every story glows, Little Light waits beside it for the next one.
    if (!p.full && k === LAND[LAND.length - 1].sg) { var sq = rpAt(slotD(k, n)); signAt(sq, 1.5 * zf);
      if (ends && lead() >= LAND.length) { llAt(sq[0] + 50, sq[1] + 6, 0.5, 'cheer', 'still');
        ctx.font = fz(16) + 'px ' + FONT; var ew2 = ctx.measureText(SOON2).width; ctx.font = '700 ' + fz(22) + 'px ' + FONT; var ewd = Math.max(ctx.measureText(SOON1).width, ew2, 190) + 44, exx = Math.max(14, sq[0] - ewd - 44), eyy = sq[1] > rdY(300) ? sq[1] - 118 : sq[1] + 44; // the words stand to the left of the sign, between two stretches of the road
        ctx.fillStyle = 'rgba(5,56,54,.95)'; roundRect(exx, eyy, ewd, 60, 16); ctx.fill(); ctx.strokeStyle = 'rgba(255,214,120,.85)'; ctx.lineWidth = 2; ctx.stroke();
        text(SOON1, exx + 22, eyy + 21, 22, '#ffe2a0', 'left', true); text(SOON2, exx + 22, eyy + 45, 16, 'rgba(255,243,214,.9)', 'left'); } }
    drawLockTip();
  }
  // On the whole journey: the sign where the stories end for now, and Little Light where the light has come to.
  function drawMarks() { var zf = Math.sqrt(CAM.z / ZALL); S.soonBox = null; S.labelBox = null;
    if (!PLACE[PLACE.length - 1].full && !S.cele) signAt(m2s(routeAt(roadEnd())), zf);
    if (!S.cele) { var q = m2s(routeAt(Math.min(S.tip, RLEN))); var end = lead() >= LAND.length; llAt(q[0] - (end ? 34 * zf : 0), q[1] + (end ? 4 : -16) * zf, 0.44 * zf, end ? 'cheer' : '', 'still'); } } // beside the sign when every story glows
  function ribbon(y, big, small, a) { ctx.globalAlpha = a; ctx.font = 'bold 40px ' + FONT; var w = Math.max(ctx.measureText(big).width, small ? 300 : 0) + 110, h = small ? 108 : 76;
    ctx.fillStyle = 'rgba(5,50,48,.9)'; roundRect(W / 2 - w / 2, y, w, h, 26); ctx.fill(); ctx.strokeStyle = 'rgba(255,214,120,.95)'; ctx.lineWidth = 2.5; ctx.stroke();
    text(big, W / 2, y + 40, 40, '#ffe2a0', 'center', true); if (small) text(small, W / 2, y + 82, 21, '#fff3d6', 'center'); ctx.globalAlpha = 1; }
  var ZOOM = [W - 54, H - 40, 28];
  fit(); // sizes are set once every button exists
  function drawMap(dt) {
    var nd = S.done.filter(Boolean).length, c = S.cele, i;
    // the light travels along the road to the story that is waiting (and stops at a place while that place is lighting up)
    var goal = c ? Math.min(tipGoal(), PLACE[c.k].rd) : tipGoal(); if (S.tip === undefined || S.tip > goal) S.tip = goal; S.tip = Math.min(goal, S.tip + dt * 120);
    var shown = c ? c.k + (c.phase === 'lit' ? 1 : 0) : placesLit();
    PLACE.forEach(function (p, k) { p.glow += ((k < shown ? 1 : 0) - p.glow) * Math.min(1, dt * 1.8); });
    if (c) { var p = PLACE[c.k], fin = c.k === PLACE.length - 1, ct = S.t - c.t0;
      if (c.phase === 'go') {
        var cz = fin ? 2.5 : 2.7;
        if (c.upK !== c.k) { c.upK = c.k; // where the words will stand is chosen from where the camera is going: under the place, or above it, with the camera a little to one side if a neighbour would be covered
          var over = function (y0, y1) { var hit = false; PLACE.forEach(function (o) { var qx = (o.x - CT.x) * CT.z + W / 2, qy = (o.y - CT.y) * CT.z + H / 2, ww = o.w * CT.z, hh = o.im.ok ? ww * o.im.naturalHeight / o.im.naturalWidth : ww * 0.82; if (qx + ww * 0.42 + (o.side === 1 ? 120 : 0) > W / 2 - 215 && qx - ww * 0.42 - (o.side === -1 ? 120 : 0) < W / 2 + 215 && qy + (o.side === 2 ? 48 : hh * 0.06) > y0 && qy - hh * 0.78 - (o.side === -2 ? 44 : 0) < y1) hit = true; }); return hit; }, best = null;
          [[0, 0, 22], [1, 0, -10], [1, 0, -40], [0, -34, 22], [0, 34, 22], [1, -34, -10], [1, 34, -10], [1, -34, -40], [1, 34, -40], [0, 0, 48], [1, 0, -64]].some(function (o) { camTo(p.x + o[1], p.y - p.w * 0.3 + o[2], cz); var hit = o[0] ? over(16, 222) : over(H - 256, H - 34); if (!hit) best = o; return !hit; });
          if (!best) best = [0, 0, 22]; c.up = !!best[0]; c.dx = best[1]; c.dy = best[2]; }
        camTo(p.x + (c.dx || 0), p.y - p.w * 0.3 + (c.dy === undefined ? 22 : c.dy), cz); if (S.tip >= p.rd - 1.5 && ct > 1.7) { c.phase = 'lit'; c.t0 = S.t; p.litT = S.t; var s = m2s([p.x, p.y - p.w * 0.4]); sfxWin(); if (fin && audio()) [0, 2, 4, 5].forEach(function (k, j) { bell(SCALE[k] * 2, 1.4 + j * 0.22, 0.12); });
          for (i = 0; i < (fin ? 10 : 5); i++) { var an = fin ? i * 0.628 : Math.random() * 6.283, rr = fin ? p.w * CAM.z * 0.95 : 60 + Math.random() * 60; burst(s[0] + Math.cos(an) * rr * 1.15, s[1] + Math.sin(an) * rr * 0.7, fin ? 16 : 26, i % 2 ? '255,230,150' : '255,246,214', fin ? 70 : 150); } // at the Kaaba the sparks rise around the place, never over it
          speak(fin ? 'The light has reached the end of the road!' : ['The light has reached a new place!', 'Follow the Light!']); } }
      else if (ct > (fin ? 6 : 4)) celeNext(); // the words about the place and its badge open by themselves, a moment after the place lights up (a tap opens them sooner)
    }
    camStep(dt);
    var allLit = journeyDone() && !c;
    if (S.night === undefined) S.night = 0.62; S.night += ((allLit ? 0 : 0.62) - S.night) * Math.min(1, dt * 0.9);
    var near = nearView(); if (near && (S.road === undefined || !PLACE[S.road] || !PLACE[S.road].n)) S.road = roadNow();
    if (near) drawRoad(); else { drawWorld(S.night, S.tip, true); drawMarks(); } // one road close up, or the whole journey
    ctx.globalCompositeOperation = 'lighter'; motes.forEach(function (m) { m.x += 0.1 * m.s; m.y -= 0.06; if (m.x > W) m.x = 0; if (m.y < 0) m.y = H; glow(ctx, m.x, m.y, 2 * m.s + 1, '255,235,190', 0.12 + 0.1 * Math.sin(S.t * 2 + m.p)); }); ctx.globalCompositeOperation = 'source-over';
    drawParts(dt);
    if (c) { // a place lights up: its name, and the words of the journey
      if (c.phase === 'lit') { var t2 = S.t - c.t0, pl = PLACE[c.k], last = c.k === PLACE.length - 1;
        // the words never lie over the picture of a place (c.up was chosen when the camera set off)
        var ry = c.up ? (last ? 30 : 84) : H - 190, fy = ry - 32; // 'Follow the Light' stands just above the words, so both keep clear together
        // a soft shade behind the words, so they read as one calm sign and never tangle with a lantern number under them
        var sh = Math.min(1, t2 * 2); ctx.save(); ctx.translate(W / 2, ry + 28); ctx.scale(1, 0.4); var sg = ctx.createRadialGradient(0, 0, 40, 0, 0, 340); sg.addColorStop(0, 'rgba(12,10,30,' + 0.62 * sh + ')'); sg.addColorStop(1, 'rgba(12,10,30,0)'); ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(0, 0, 340, 0, 6.283); ctx.fill(); ctx.restore();
        ribbon(ry, pl.name, last ? 'The light has reached the end of the road!' : 'The light has reached ' + pl.name + '!', Math.min(1, t2 * 2));
        if (!last && t2 > 2.6) { ctx.globalCompositeOperation = 'lighter'; glow(ctx, W / 2, fy, 230, '255,200,90', 0.16); ctx.globalCompositeOperation = 'source-over'; text('Follow the Light', W / 2, fy, 44, 'rgba(255,226,160,' + Math.min(1, (t2 - 2.6) * 1.5) + ')', 'center', true); }
      }
      return;
    }
    // the name of the game and how far the light has come (top left, over the sea, away from the road)
    var pk = 1 + (F - 1) * 0.6, ts0 = TS; ctx.save(); ctx.scale(pk, pk); TS = 1;
    var rp = near ? PLACE[S.road] : null, t1 = near ? 'The road to ' + rp.name : 'Journey of Light', t2 = near ? roadLit(S.road) + ' of ' + rp.n + ' story lanterns lit' + (rp.full ? '' : '   \u00b7   more stories soon') : nd + ' of ' + LAND.length + ' stories glowing   \u00b7   ' + placesLit() + ' of ' + PLACE.length + ' places lit';
    ctx.font = '700 34px ' + FONT; var pw1 = ctx.measureText(t1).width; ctx.font = '500 17px ' + FONT; var pw0 = near ? Math.max(pw1, ctx.measureText(t2).width) + 46 : 446;
    ctx.fillStyle = 'rgba(16,14,40,.86)'; roundRect(18, 14, pw0, 92, 22); ctx.fill(); ctx.strokeStyle = 'rgba(255,214,120,.8)'; ctx.lineWidth = 2; ctx.stroke();
    text(t1, 40, 46, 34, '#ffe2a0', 'left', true);
    text(t2, 40, 84, 17, '#fff3d6', 'left');
    if (!near) {
    // a small compass in the name panel: this map has south at the top, so the needle points down to the north
    var kx = 424, ky = 56; ctx.strokeStyle = 'rgba(255,214,120,.7)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(kx, ky, 25, 0, 6.283); ctx.stroke();
    ctx.fillStyle = 'rgba(255,243,214,.5)'; ctx.beginPath(); ctx.moveTo(kx, ky - 19); ctx.lineTo(kx + 5, ky - 6); ctx.lineTo(kx - 5, ky - 6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd66e'; ctx.beginPath(); ctx.moveTo(kx, ky + 6); ctx.lineTo(kx + 5, ky - 6); ctx.lineTo(kx - 5, ky - 6); ctx.closePath(); ctx.fill(); plain('N', kx, ky + 15, 13, '#ffe2a0'); }
    ctx.restore(); TS = ts0;
    var fa = S.follow ? S.t - S.follow : 99; if (fa > 0 && fa < 5) { var a = Math.min(1, fa * 2) * Math.min(1, (5 - fa) * 1.5); ctx.globalCompositeOperation = 'lighter'; var fy0 = near ? 60 * pk : H > 800 ? H - 210 : 610, fx0 = near ? 760 : 790; glow(ctx, fx0, fy0, near ? 190 : 250, '255,200,90', 0.14 * a); ctx.globalCompositeOperation = 'source-over'; text('Follow the Light', fx0, fy0, near ? 40 : 50, 'rgba(255,226,160,' + a + ')', 'center', true); }
    var ma = S.mapMsg ? S.t - S.mapMsgT : 99; if (ma < 9) { ctx.globalAlpha = Math.min(1, ma * 2) * Math.min(1, (9 - ma) * 1.5); ctx.font = fz(20) + 'px ' + FONT; var mw = ctx.measureText(S.mapMsg).width + 48; ctx.fillStyle = 'rgba(5,56,54,.9)'; roundRect(W / 2 - mw / 2, H - 132, mw, 46, 23); ctx.fill(); ctx.strokeStyle = 'rgba(255,214,120,.75)'; ctx.lineWidth = 1.5; ctx.stroke(); text(S.mapMsg, W / 2, H - 108, 20, '#fff3d6', 'center'); ctx.globalAlpha = 1; }
    if (ME) { var pf = fz(17), phh = 38 * F; ctx.font = pf + 'px ' + FONT; var pt = ME.name + '  ·  ★ ' + totalStars() + '  ·  lanterns ' + lanterns() + '  ·  change player', pw = ctx.measureText(pt).width + 36, px = ZOOM[0] - ZOOM[2] - 18 - pw, py = ZOOM[1] - phh / 2; ctx.fillStyle = 'rgba(5,56,54,.84)'; roundRect(px, py, pw, phh, phh / 2); ctx.fill(); ctx.strokeStyle = 'rgba(255,214,120,.7)'; ctx.lineWidth = 1.5; ctx.stroke(); text(pt, px + 18, py + phh / 2 + 1, 17, '#fff3d6', 'left'); S.whoBtn = [px, py, pw, phh];
      var jt = '\u2726  My journey  \u00b7  ' + badges() + ' of ' + PLACE.length + ' badges', jw = ctx.measureText(jt).width + 36, jx = px - 12 - jw, jy = py; if (jx < 16) { jx = ZOOM[0] + ZOOM[2] - jw; jy = py - phh - 12; } ctx.fillStyle = 'rgba(5,56,54,.9)'; roundRect(jx, jy, jw, phh, phh / 2); ctx.fill(); ctx.strokeStyle = 'rgba(255,214,120,.95)'; ctx.lineWidth = 2; ctx.stroke(); text(jt, jx + 18, jy + phh / 2 + 1, 17, '#ffe2a0', 'left'); S.jrnBtn = [jx, jy, jw, phh]; }
    // on a road: step to the road before it, or the one after it (when that road has stories)
    S.rdPrev = null; S.rdNext = null;
    if (near) { var bh0 = 42 * F, by0 = ZOOM[1] - bh0 / 2, bx0 = 18, step = function (kk, fwd) { var nm = PLACE[kk].name; ctx.font = '700 ' + fz(17) + 'px ' + FONT; var bw0 = ctx.measureText(nm).width + 62, tx = fwd ? bx0 + bw0 - 24 : bx0 + 24, d = fwd ? 1 : -1;
        ctx.fillStyle = 'rgba(5,56,54,.9)'; roundRect(bx0, by0, bw0, bh0, bh0 / 2); ctx.fill(); ctx.strokeStyle = 'rgba(255,214,120,.9)'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#ffe2a0'; ctx.beginPath(); ctx.moveTo(tx + 8 * d, by0 + bh0 / 2); ctx.lineTo(tx - 6 * d, by0 + bh0 / 2 - 9); ctx.lineTo(tx - 6 * d, by0 + bh0 / 2 + 9); ctx.closePath(); ctx.fill();
        text(nm, fwd ? bx0 + 20 : bx0 + 42, by0 + bh0 / 2 + 1, 17, '#ffe2a0', 'left', true); var b = [bx0, by0, bw0, bh0]; bx0 += bw0 + 12; return b; };
      if (S.road > 0) S.rdPrev = step(S.road - 1, false); if (S.road < PLACE.length - 1 && PLACE[S.road + 1].n) S.rdNext = step(S.road + 1, true); }
    // see the whole journey, or come back to the road of the story that is waiting
    ctx.save(); ctx.translate(ZOOM[0], ZOOM[1]); ctx.scale(F, F); var zb = [0, 0, 28]; ctx.fillStyle = 'rgba(5,56,54,.84)'; ctx.beginPath(); ctx.arc(zb[0], zb[1], zb[2], 0, 6.283); ctx.fill(); ctx.strokeStyle = 'rgba(255,214,120,.8)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = '#ffe2a0'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(zb[0] - 3, zb[1] - 3, 10, 0, 6.283); ctx.moveTo(zb[0] + 5, zb[1] + 5); ctx.lineTo(zb[0] + 13, zb[1] + 13); ctx.moveTo(zb[0] - 8, zb[1] - 3); ctx.lineTo(zb[0] + 2, zb[1] - 3); if (S.view === 'all') { ctx.moveTo(zb[0] - 3, zb[1] - 8); ctx.lineTo(zb[0] - 3, zb[1] + 2); } ctx.stroke(); ctx.restore();
  }
  function celeNext() { var c = S.cele; if (!c || S.arrOpen) return;
    if (c.phase === 'lit' && !c.told) { c.told = true; showArrival(c.k, celeNext); return; } c.told = false; // first the words about the place and its badge, then the journey goes on
    if (c.k + 1 < c.to) { c.k++; c.phase = 'go'; c.t0 = S.t; return; }
    var fin = c.to === PLACE.length; if (ME) { ME.seen = c.to; savePlayers(); } S.cele = null; if (fin) startFinale(); else { camHome(true); openRoad(roadNow()); S.follow = S.t + 0.6; } } // after a place has lit up, the child stands on the road of the next story
  // ---------- the end of the road: the light has reached the Kaaba ----------
  var FIN = null;
  function startFinale() { if (!FIN) FIN = img('opening.jpg'); S.screen = 'finale'; S.finT = S.t; S.parts = []; if (ME) { ME.fin = true; savePlayers(); }
    speak(['You lit the whole road!', 'Every lantern is glowing, from the first story to the last.', 'Follow the Light!']);
    if (audio()) { [0, 2, 4, 5, 4, 2, 4, 5].forEach(function (k, i) { bell(SCALE[k] * (i > 3 ? 2 : 1), 0.4 + i * 0.34, 0.15); }); tone(130.8, 0.4, 5, 0.12, 'sine'); tone(196, 0.4, 5, 0.08, 'sine'); tone(261.6, 3.1, 3.4, 0.07, 'sine'); } }
  function drawFinale(dt) {
    var t = S.t - S.finT, lx = 842, ly = 405, e = Math.min(1, t / 7); e = e * e * (3 - 2 * e);
    var kv = VH / 720; ctx.save(); ctx.translate(W / 2, 360); ctx.scale(kv, kv); ctx.translate(-W / 2, -360);
    if (FIN && FIN.ok) ctx.drawImage(FIN, 0, 0, W, H); else { ctx.fillStyle = '#141a3c'; ctx.fillRect(0, -YO, W, VH); }
    // the painting already holds the light. We only reveal it: night first, then the light spreads outward.
    dctx.globalCompositeOperation = 'source-over'; dctx.clearRect(0, 0, W, H); dctx.fillStyle = 'rgba(5,7,26,' + (0.9 - 0.9 * e * e) + ')'; dctx.fillRect(0, 0, W, H);
    dctx.globalCompositeOperation = 'destination-out'; var R = 40 + 1500 * e, hg = dctx.createRadialGradient(lx, ly, 0, lx, ly, R); hg.addColorStop(0, 'rgba(0,0,0,1)'); hg.addColorStop(0.45, 'rgba(0,0,0,.8)'); hg.addColorStop(1, 'rgba(0,0,0,0)'); dctx.fillStyle = hg; dctx.fillRect(0, 0, W, H);
    dctx.globalCompositeOperation = 'source-over'; ctx.drawImage(dark, 0, 0, W, H, 0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter'; var br = 0.5 + 0.5 * Math.sin(S.t * 1.1);
    glow(ctx, lx, ly, 260 + 40 * br, '255,222,150', (0.06 + 0.05 * br) * e); rays(lx, ly, 13, 620, (0.03 + 0.025 * br) * e, S.t * 0.02);
    motes.forEach(function (m) { m.x += 0.10 * m.s; m.y -= 0.14 * m.s; if (m.x > W) m.x = 0; if (m.y < 0) m.y = H; var near = Math.max(0, 1 - Math.hypot(m.x - lx, m.y - ly) / 700); glow(ctx, m.x, m.y, 2 * m.s + 1, '255,238,200', (0.14 + 0.4 * near) * (0.6 + 0.4 * Math.sin(S.t * 2 + m.p)) * e); });
    ctx.globalCompositeOperation = 'source-over';
    // a lantern for every story rises into the sky, one after another
    if (t > 2.5 && t < 14 && Math.random() < dt * 5) S.parts.push({ x: 120 + Math.random() * 1040, y: 470 + Math.random() * 200, vx: (Math.random() - 0.5) * 14, vy: -60 - Math.random() * 40, life: 0, max: 3.2 + Math.random() * 2, r: 1.6 + Math.random() * 1.8, col: '255,226,150' });
    ctx.globalCompositeOperation = 'lighter'; for (var k = S.parts.length - 1; k >= 0; k--) { var P = S.parts[k]; P.life += dt; if (P.life > P.max) { S.parts.splice(k, 1); continue; } P.x += P.vx * dt; P.y += P.vy * dt; glow(ctx, P.x, P.y, P.r * 3.4, P.col, Math.min(1, P.life * 2) * (1 - P.life / P.max)); } ctx.globalCompositeOperation = 'source-over';
    ctx.restore();
    var g = ctx.createLinearGradient(0, -YO, 0, 250); g.addColorStop(0, 'rgba(6,8,30,.72)'); g.addColorStop(1, 'rgba(6,8,30,0)'); ctx.fillStyle = g; ctx.fillRect(0, -YO, W, 250 + YO);
    var fade = function (t0) { return Math.max(0, Math.min(1, (t - t0) / 1.4)); };
    ctx.globalAlpha = fade(1.6); text('You lit the whole road!', W / 2, 92, 62, '#ffe2a0', 'center', true);
    ctx.globalAlpha = fade(4.2); text('Every lantern is glowing, from the first story to the last.', W / 2, 152, 24, '#fff3d6', 'center');
    ctx.globalAlpha = fade(7.4); ctx.globalCompositeOperation = 'lighter'; glow(ctx, W / 2, 626, 300, '255,200,90', 0.14); ctx.globalCompositeOperation = 'source-over'; text('Follow the Light', W / 2, 622, 60, '#ffe9b0', 'center', true);
    ctx.globalAlpha = fade(9.5); if (ME) text(ME.name + '   \u00b7   \u2605 ' + totalStars() + '   \u00b7   lanterns ' + lanterns(), W / 2, 196, 20, 'rgba(255,243,214,.9)', 'center');
    text('More stories are coming. Tap to see your journey.', W / 2, H + YO - 28, 19, 'rgba(255,255,255,' + (0.6 + 0.4 * Math.sin(S.t * 4)) + ')', 'center');
    ctx.globalAlpha = 1;
    ctx.save(); ctx.translate(150, 610); drawLittleLight(0, 0, 'cheer'); ctx.restore();
  }
  // ---------- the opening: the whole journey, still in the dark ----------
  // ---------- the start page ----------
  // Little Light walks in along the caravan road. Each lantern it passes wakes up and the night turns warm. Play is there from the first moment.
  var TP = { t0: -1, l1: -1, l2: -1, off: null, octx: null, trail: [], hop: 0 }, TROAD = null;
  var CALM = false; try { CALM = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  function tpXY(px, py) { var k = H / 720; return [W / 2 + (px - 640) * k, py * k]; } // a point of the painting, on the start page
  function tpLL() { // Little Light on the start page: the middle of the ball of light, the size, and whether the walk is over
    var k = H / 720, sc = 1.6 * (1 + (k - 1) * 0.6), fy = BEGIN[1] - 16 * F, tt = TP.t0 < 0 ? 0 : S.t - TP.t0, u = CALM ? 1 : Math.max(0, Math.min(1, (tt - 0.4) / 3.4)), e = 1 - Math.pow(1 - u, 1.6), x0 = -70 * sc;
    return { x: x0 + (W / 2 - x0) * e, y: fy - 61 * sc, k: sc, here: u >= 1, tt: tt, ta: 3.8 };
  }
  function goldButton(b, label, pu, icon) { // the one large button of a screen
    var x = b[0], y = b[1], w = b[2], h = b[3], r = h / 2, lip = h * 0.085, cx = x + w / 2, cy = y + h / 2;
    ctx.globalCompositeOperation = 'lighter'; glow(ctx, cx, cy + lip, w * 0.62, '255,196,90', 0.16 + 0.12 * pu); ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = 'rgba(4,6,24,.38)'; roundRect(x + 2, y + lip * 2.2, w - 4, h, r); ctx.fill();
    ctx.fillStyle = '#a86400'; roundRect(x, y + lip, w, h, r); ctx.fill();
    var g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#ffe08a'); g.addColorStop(0.5, '#fab82c'); g.addColorStop(1, '#f29f12'); ctx.fillStyle = g; roundRect(x, y, w, h, r); ctx.fill();
    g = ctx.createLinearGradient(0, y, 0, y + h * 0.55); g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; roundRect(x + h * 0.09, y + h * 0.07, w - h * 0.18, h * 0.5, h * 0.25); ctx.fill();
    var fs = h * 0.5, iw = icon ? h * 0.26 : 0, gap = icon ? h * 0.17 : 0; ctx.font = '800 ' + fs + 'px ' + FONT; var tw = ctx.measureText(label).width, room = w - h * 0.7 - iw - gap; if (tw > room) { fs *= room / tw; ctx.font = '800 ' + fs + 'px ' + FONT; tw = room; } var x0 = cx - (tw + iw + gap) / 2;
    ctx.fillStyle = '#05403d';
    if (icon) { ctx.beginPath(); ctx.moveTo(x0, cy - iw * 0.62); ctx.lineTo(x0 + iw, cy); ctx.lineTo(x0, cy + iw * 0.62); ctx.closePath(); ctx.lineJoin = 'round'; ctx.lineWidth = h * 0.05; ctx.strokeStyle = '#05403d'; ctx.stroke(); ctx.fill(); }
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(label, x0 + iw + gap, cy + fs * 0.06);
  }
  function drawTitle(dt) {
    var k = H / 720, f = F, road = TROAD || (TROAD = LAND.filter(function (l) { return l.bg === 's7.jpg'; })[0]), dark = road.bgI, lit = road.litI, px = W / 2 - W * k / 2;
    var g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0b1238'); g.addColorStop(1, '#1b2350'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    var ready = dark.ok && lit.ok; if (ready && TP.t0 < 0) { TP.t0 = S.t; if (CALM) TP.l1 = TP.l2 = S.t - 9; }
    var L = tpLL(), tt = L.tt, L1 = tpXY(381, 163), L2 = tpXY(960, 216);
    if (ready) {
      ctx.drawImage(dark, px, 0, W * k, H);
      if (TP.l1 < 0 && L.x > L1[0] - 24) { TP.l1 = S.t; if (AC) sfxChime(0); }
      if (TP.l2 < 0 && tt > L.ta + 1) { TP.l2 = S.t; if (AC) sfxChime(2); }
      var a1 = TP.l1 < 0 ? 0 : Math.min(1, (S.t - TP.l1) / 2.6), a2 = TP.l2 < 0 ? 0 : Math.min(1, (S.t - TP.l2) / 2.6);
      if (a2 >= 1) ctx.drawImage(lit, px, 0, W * k, H);
      else { // the warm painting shows through soft rounds of light: one around Little Light, and one that grows from each lantern that is awake
        var o = TP.off; if (!o || o.width !== cv.width || o.height !== cv.height) { o = TP.off = document.createElement('canvas'); o.width = cv.width; o.height = cv.height; TP.octx = o.getContext('2d'); }
        var oc = TP.octx, sx = cv.width / W; oc.setTransform(sx, 0, 0, sx, 0, 0); oc.globalCompositeOperation = 'source-over'; oc.clearRect(0, 0, W, H);
        var round = function (x, y, r) { if (r <= 1) return; var gg = oc.createRadialGradient(x, y, r * 0.4, x, y, r); gg.addColorStop(0, 'rgba(0,0,0,1)'); gg.addColorStop(1, 'rgba(0,0,0,0)'); oc.fillStyle = gg; oc.fillRect(x - r, y - r, r * 2, r * 2); };
        round(L.x, L.y + 30 * L.k, 340 * k * Math.min(1, tt / 0.8));
        round(L1[0], L1[1], a1 > 0 ? 210 * k * Math.min(1, a1 * 5) + 230 * k * a1 + 2600 * a2 * a2 : 0); // the first lantern warms its own corner; the whole night turns warm when the far one wakes
        round(L2[0], L2[1], a2 > 0 ? 210 * k * Math.min(1, a2 * 5) + 2600 * a2 * a2 : 0);
        oc.globalCompositeOperation = 'source-in'; oc.drawImage(lit, px, 0, W * k, H);
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(o, 0, 0); ctx.restore();
      }
      ctx.globalCompositeOperation = 'lighter';
      [[L1, TP.l1], [L2, TP.l2]].forEach(function (q, i) { if (q[1] < 0) return; var age = S.t - q[1], fl = 0.5 + 0.5 * Math.sin(S.t * 2.3 + i * 2); glow(ctx, q[0][0], q[0][1], 130 * k, '255,196,96', 0.09 + 0.07 * fl); if (age < 0.9) glow(ctx, q[0][0], q[0][1], (60 + 280 * age) * k, '255,230,160', 0.6 * (1 - age / 0.9)); });
      // the steps of Little Light stay on the sand as a path of small lights
      if (!CALM && tt > 0.4 && !L.here) { var last = TP.trail[TP.trail.length - 1]; if (!last || L.x - last[0] > 36 * L.k) TP.trail.push([L.x - 10 * L.k, L.y + (66 + (TP.trail.length % 2 ? 5 : -4)) * L.k, S.t]); }
      TP.trail.forEach(function (p, i) { var age = S.t - p[2], a = Math.min(1, age * 3) * (0.34 + 0.2 * Math.sin(S.t * 2.4 + i * 1.3) + 0.46 * Math.max(0, 1 - age / 3)); glow(ctx, p[0], p[1], 16 * L.k, '255,214,130', a * 0.45); glow(ctx, p[0], p[1], 4.2 * L.k, '255,250,225', a); });
      motes.forEach(function (m) { m.x += 0.10 * m.s; m.y -= 0.07 * m.s; if (m.x > W) m.x = 0; if (m.y < 0) m.y = H; glow(ctx, m.x, m.y, 1.8 * m.s + 0.8, '255,238,200', 0.10 + 0.12 * Math.sin(S.t * 2 + m.p)); });
      // a spark flies from Little Light to the far lantern
      var su = (tt - L.ta - 0.3) / 0.7; if (!CALM && su > 0 && su < 1.25) { var ax = L.x, ay = L.y - 84 * L.k, mx = (ax + L2[0]) / 2, my = Math.min(ay, L2[1]) - 150 * k;
        for (var j = 0; j < 10; j++) { var v = su - j * 0.035; if (v <= 0 || v >= 1) continue; var w1 = 1 - v, sxp = w1 * w1 * ax + 2 * w1 * v * mx + v * v * L2[0], syp = w1 * w1 * ay + 2 * w1 * v * my + v * v * L2[1]; glow(ctx, sxp, syp, (20 - j * 1.6) * k, j ? '255,214,130' : '255,252,235', 0.8 - j * 0.07); } }
      ctx.globalCompositeOperation = 'source-over';
      var cheer = !CALM && L.here && tt > L.ta && tt < L.ta + 1.7;
      if (!CALM && L.here && tt > L.ta + 4 && tt - TP.hop > 7) { TP.hop = tt; S.llKick = S.t; } // a small hop now and then
      ctx.save(); ctx.translate(L.x, L.y); ctx.scale(L.k, L.k); LLOOK = L.here && !cheer ? [0, 1, 1] : null; drawLittleLight(0, 0, cheer ? 'cheer' : '', ''); ctx.restore(); LLOOK = null;
    }
    // the name of the game, in the sky between the lantern and the moon
    var tx = W / 2 - 31.5 * k, room = 393 * k - 34; ctx.font = '800 100px ' + FONT; var wmax = Math.max(ctx.measureText('Journey').width, ctx.measureText('of Light').width), ts = Math.min(118, 100 * room / wmax), y1 = 22 * k + ts * 0.56, y2 = y1 + ts * 0.9;
    ctx.globalCompositeOperation = 'lighter'; glow(ctx, tx, y2, ts * 2.4, '255,186,80', 0.10); ctx.globalCompositeOperation = 'source-over';
    var word = function (s, y, c0, c1) { ctx.font = '800 ' + ts + 'px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = ts * 0.14;
      ctx.strokeStyle = 'rgba(2,4,22,.45)'; ctx.strokeText(s, tx, y + ts * 0.075); ctx.strokeStyle = '#0a1442'; ctx.strokeText(s, tx, y);
      var gg = ctx.createLinearGradient(0, y - ts * 0.42, 0, y + ts * 0.36); gg.addColorStop(0, c0); gg.addColorStop(1, c1); ctx.fillStyle = gg; ctx.fillText(s, tx, y); };
    word('Journey', y1, '#fffdf4', '#f6e2b6'); word('of Light', y2, '#ffe28c', '#f5a51c');
    // the maker's name
    var ch = 34 * f; ctx.font = '700 ' + 17 * f + 'px ' + FONT; var cw = ctx.measureText('Siratic').width + 34 * f; ctx.fillStyle = 'rgba(5,64,61,.82)'; roundRect(22, 20, cw, ch, ch / 2); ctx.fill(); ctx.strokeStyle = 'rgba(250,184,44,.9)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#fbd277'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('Siratic', 22 + cw / 2, 20 + ch / 2 + 1.5 * f);
    if (S.screen === 'who') return; // a card is open: the page waits quietly behind it
    goldButton(BEGIN, 'Play', 0.5 + 0.5 * Math.sin(S.t * 3), true);
    text('Light the lanterns. Hear the stories. Follow the Light.', W / 2, BEGIN[1] + BEGIN[3] + 36 * f, 22, '#fcefd7', 'center');
    if (PREVIEW) text('Preview 41', W - 18, H - 16, 13, 'rgba(255,255,255,.5)', 'right'); // only the preview address says which preview it is
    text('For tablets and computers.' + (window.JOL && window.JOL.saved ? '  ✓ Puzzles are saved on this device. Stories need the internet.' : ''), 20, H - 16, 14, 'rgba(252,239,215,.78)', 'left');
  }
  // test hooks
  window.__game = { lot: function () { return { walk: !!LOT.walk, drawn: LOT.n, pops: LOT.pops, badge: !!LOT.badge }; }, view: function () { setMode(); var r = cv.getBoundingClientRect(); return { s: r.width / W, yo: YO, left: r.left, top: r.top, vh: VH, f: F }; }, ui: function () { return { BEGIN: BEGIN, ZOOM: ZOOM, BTN: BTN, who: S.whoBtn, jrn: S.jrnBtn, roads: PLACE.map(function (p) { return p.lb; }), prev: S.rdPrev, next: S.rdNext, label: S.labelBox }; }, makeCode: makeCode, readCode: readCode,
    me: function () { return ME; }, goMap: goMap, mapXY: function (i) { if (S.screen === 'map' && !S.cele && (S.view === 'all' || S.road !== LAND[i].sg)) openRoad(LAND[i].sg); return stopXY(i) || [-99, -99]; }, openRoad: openRoad, roadNow: roadNow, roadLit: roadLit, stopXY: stopXY, PLACE: PLACE, CAM: CAM, celeNext: celeNext, startFinale: startFinale, typeAt: typeAt, placesLit: placesLit, lead: lead,
    courtNext: function () { var pl = courtPlan(); if (!pl) return null; var q = courtXY(pl[1]); return [pl[0], q[0], q[1]]; }, courtSolve: courtSolve, makeCourt: makeCourt, makeWindow: makeWindow, winFits: winFits, pieceCells: pieceCells,
    winNext: function () { var pl = windowPlan(); if (!pl) return null; var s = traySlot(pl[0]), hc = S.level.holes[pl[1]], cs = WG / S.level.n; return { piece: pl[0], hole: pl[1], turns: pl[2], sel: S.wq.sel === pl[0], px: s[0], py: s[1], hx: WGX + (hc[0] % S.level.n + 0.5) * cs, hy: WGY + (Math.floor(hc[0] / S.level.n) + 0.5) * cs }; },
    holeXY: function (h) { var hc = S.level.holes[h], cs = WG / S.level.n; return [WGX + (hc[0] % S.level.n + 0.5) * cs, WGY + (Math.floor(hc[0] / S.level.n) + 0.5) * cs]; },
    kinds: function () { return Object.keys(KIND); }, make2: function (t, ep, li, d) { return G2[t].make(ep, li, d, 0); }, oilPlan: oilPlan, slideSolve: slideSolve, slideGrid: slideGrid, slideOpen: slideOpen, mazeDist: mazeDist,
    next2: function () { var lv = S.level, t = S.type, q, k; // the next good tap in one of the five newer games: [x, y] or [[x, y], [x, y]]
      if (t === 'T') { if (S.sq.winAt) return null; q = lv.stars[S.sq.at]; return [q.x, q.y]; }
      if (t === 'O') { var oq = S.oq; if (oq.winAt || oq.pour) return null; var pl = oilPlan(lv.caps, oq.amt, lv.goal), g = oilGeo(); if (!pl || !pl[0]) return null; return [[JARX[pl[0][0]], g.by - 40], [JARX[pl[0][1]], g.by - 40]]; }
      if (t === 'B') { var bq = S.bq; if (bq.run) return null; var sol = slideSolve(lv, bq.pos, 30000); if (!sol || !sol.first) return null; var p = lv.pcs[sol.first[0]], ps = bq.pos[sol.first[0]], np = sol.first[1], far = np > ps ? np + p.len - 1 : np, a = cellXY(lv.x0 + (p.v ? p.x : ps), p.v ? ps : p.y), b = cellXY(lv.x0 + (p.v ? p.x : far), p.v ? far : p.y); return [a, b]; }
      if (t === 'F') { var fq = S.fq; if (fq.winAt || S.t < fq.peekEnd) return null; if (fq.open.length === 1) { for (k = 0; k < lv.faces.length; k++) if (k !== fq.open[0] && !fq.done[k] && lv.faces[k] === lv.faces[fq.open[0]]) return pairXY(k); } for (k = 0; k < lv.faces.length; k++) if (!fq.done[k] && !fq.up[k]) return pairXY(k); return null; }
      if (t === 'D') { var dq = S.dq; if (dq.winAt || dq.path.length) return null; var r = darkRoute(); return r && r.length ? darkXY(r[0]) : null; }
      return null; },
    pathNext: function () { var j = pathSolve(); if (j < 0) return null; var c = S.level.cells[j]; return cellXY(c[0], c[1]); },
    raceY: function () { var c = Math.max(0, Math.min(S.level.len, Math.ceil(S.rc.pos - 0.42))); return OY + (S.level.path[c] + 0.5) * CH; },
    partsSeen: partsSeen, group: group, mathQ: mathQ, showEarn: showEarn, MEMX: MEMX, MEMY: MEMY, ready: ready, watched: watched, quizDone: quizDone, diff: diff, UI: UI, S: S, badges: badges, loadLevel: loadLevel, cellXY: cellXY, LAND: LAND, showRewards: showRewards, showCert: showCert, showArrival: showArrival, showJourney: showJourney, showQuiz: showQuiz, grownUps: listRemove, KEY: KEY, cardOpen: function () { return !!(S.arrOpen || S.jrnOpen || S.cele || S.pauseOpen || who.style.display === 'block' || vid.style.display === 'flex' || cert.style.display === 'block'); } };
  requestAnimationFrame(frame);
})();
