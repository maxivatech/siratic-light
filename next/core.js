// Core puzzle logic (shared by the game and the test script).
// Directions: 0=E 1=S 2=W 3=N
var COLS = 8, ROWS = 3;
var DX = [1, 0, -1, 0], DY = [0, 1, 0, -1];
// piece orientation o=0 is "/", o=1 is "\"
var REFLECT = [
  [3, 2, 1, 0], // "/": E->N, S->W, W->S, N->E
  [1, 0, 3, 2]  // "\": E->S, S->E, W->N, N->W
];
// Pieces: [col, row, startOrientation, type]  type 'm' = brass mirror, 'c' = crystal (lets light pass AND turns it)
// poles: columns that have a painted lantern hanging above them; light leaving the top of that column lights it.
// Lands: each land is one painted scene from a story of the book, with its own puzzles.
var LANDS = [
  { id: 'camp', levels: [
  { name: 'First Lantern', src: 2,
    mirrors: [[4, 2, 1, 'm'], [4, 0, 0, 'm'], [1, 0, 0, 'm']],
    poles: [1], rocks: [[6, 1]] },
  { name: 'Two Lanterns', src: 1,
    mirrors: [[3, 1, 1, 'c'], [6, 1, 1, 'm'], [6, 0, 0, 'm'], [1, 0, 0, 'm'], [5, 2, 0, 'm']],
    poles: [1, 3], rocks: [[0, 2]] },
  { name: 'The Long Way Round', src: 0,
    mirrors: [[0, 0, 1, 'm'], [0, 2, 0, 'm'], [3, 2, 1, 'c'], [5, 2, 1, 'm'], [5, 0, 1, 'm'], [1, 0, 0, 'm']],
    poles: [1, 3], rocks: [[1, 1], [7, 1]] }
] },
  { id: 'oasis', levels: [
  { name: 'By the Water', src: 2,
    mirrors: [[4, 2, 1, 'm'], [4, 0, 1, 'm'], [7, 0, 1, 'm'], [5, 1, 0, 'm']],
    poles: [7], rocks: [[6, 2]] },
  { name: 'Both Sides', src: 1,
    mirrors: [[4, 1, 0, 'c'], [7, 1, 1, 'm'], [4, 2, 1, 'm'], [1, 2, 0, 'm'], [6, 0, 0, 'm']],
    poles: [1, 7], rocks: [[5, 2]] },
  { name: 'Step by Step', src: 2,
    mirrors: [[1, 2, 1, 'c'], [3, 2, 1, 'm'], [3, 1, 0, 'm'], [6, 1, 0, 'm'], [6, 2, 1, 'm'], [7, 2, 1, 'm']],
    poles: [1, 7], rocks: [[4, 2], [5, 0]] }
  ] }
];
var LEVELS = LANDS[0].levels.concat(LANDS[1].levels);
function buildGrid(level, orient) {
  var g = {};
  level.mirrors.forEach(function (m, i) { g[m[0] + ',' + m[1]] = { t: m[3] || 'm', i: i, o: orient[i] }; });
  level.rocks.forEach(function (r) { g[r[0] + ',' + r[1]] = { t: 'r' }; });
  return g;
}
// Returns { branches:[{pts:[[cx,cy]..] (cell units), from:{b,k}|null, pole:idx|-1}], lit:[bool per pole], hits:[{i,b,k}] }
function trace(level, orient) {
  var g = buildGrid(level, orient), lit = level.poles.map(function () { return false; }), hits = [], branches = [], seen = {};
  var queue = [{ x: 0, y: level.src, d: 0, start: [-0.9, level.src], from: null }];
  while (queue.length && branches.length < 12) {
    var q = queue.shift(), x = q.x, y = q.y, d = q.d, br = { pts: [q.start], from: q.from, pole: -1 }, bi = branches.length;
    branches.push(br);
    for (var step = 0; step < 100; step++) {
      if (x < 0 || y < 0 || x >= COLS || y >= ROWS) {
        var pi = (y < 0 && d === 3) ? level.poles.indexOf(x) : -1;
        if (pi >= 0) { lit[pi] = true; br.pole = pi; br.pts.push([x, -0.5]); }
        else br.pts.push([x - DX[d] * 0.45, y - DY[d] * 0.45]);
        break;
      }
      var key = x + ',' + y + ',' + d; if (seen[key]) { br.pts.push([x, y]); break; } seen[key] = true;
      var c = g[x + ',' + y];
      if (c) {
        if (c.t === 'r') { br.pts.push([x - DX[d] * 0.38, y - DY[d] * 0.38]); break; }
        br.pts.push([x, y]); hits.push({ i: c.i, b: bi, k: br.pts.length - 1 });
        var nd = REFLECT[c.o][d];
        if (c.t === 'c') queue.push({ x: x + DX[nd], y: y + DY[nd], d: nd, start: [x, y], from: { b: bi, k: br.pts.length - 1 } });
        else d = nd;
      }
      x += DX[d]; y += DY[d];
    }
  }
  return { branches: branches, lit: lit, hits: hits };
}
function isSolved(level, orient) { return trace(level, orient).lit.every(Boolean); }
// Brute force: nearest solution to the given orientation (fewest turns).
function solve(level, orient) {
  var n = level.mirrors.length, best = null, bestD = 99;
  for (var m = 0; m < (1 << n); m++) {
    var o = [], dist = 0;
    for (var i = 0; i < n; i++) { o[i] = (m >> i) & 1; if (o[i] !== orient[i]) dist++; }
    if (dist < bestD && isSolved(level, o)) { best = o; bestD = dist; }
  }
  return best ? { orient: best, flips: bestD } : null;
}
if (typeof module !== 'undefined') module.exports = { LANDS: LANDS, LEVELS: LEVELS, trace: trace, isSolved: isSolved, solve: solve };
