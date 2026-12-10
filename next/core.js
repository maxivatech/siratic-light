// Core puzzle logic (shared by the game and the test script).
// Directions: 0=E 1=S 2=W 3=N
var COLS = 8, ROWS = 4;
var DX = [1, 0, -1, 0], DY = [0, 1, 0, -1];
// mirror o=0 is "/", o=1 is "\"
var REFLECT = [
  [3, 2, 1, 0], // "/": E->N, S->W, W->S, N->E
  [1, 0, 3, 2]  // "\": E->S, S->E, W->N, N->W
];
var LEVELS = [
  { name: 'First Lantern', src: 1,
    mirrors: [[3, 1, 0], [3, 3, 0]],
    lanterns: [[3, 2], [6, 3]], rocks: [] },
  { name: 'Around the Fire', src: 0,
    mirrors: [[2, 0, 0], [2, 2, 0], [5, 2, 1], [5, 0, 1], [6, 2, 0]],
    lanterns: [[2, 1], [4, 2], [5, 1], [7, 0]], rocks: [[3, 1]] },
  { name: 'The Long Way Round', src: 3,
    mirrors: [[1, 3, 1], [1, 0, 1], [6, 0, 0], [6, 3, 0], [4, 1, 0], [3, 2, 1]],
    lanterns: [[1, 2], [3, 0], [6, 1], [7, 3]], rocks: [[4, 3]] }
];
function buildGrid(level, orient) {
  var g = {};
  level.mirrors.forEach(function (m, i) { g[m[0] + ',' + m[1]] = { t: 'm', i: i, o: orient[i] }; });
  level.lanterns.forEach(function (l, i) { g[l[0] + ',' + l[1]] = { t: 'l', i: i }; });
  level.rocks.forEach(function (r) { g[r[0] + ',' + r[1]] = { t: 'r' }; });
  return g;
}
// Returns { pts:[[cx,cy]...] in cell units (cell centres, may be fractional at edges), lit:[bool], hits:[mirror idx] }
function trace(level, orient) {
  var g = buildGrid(level, orient);
  var x = 0, y = level.src, d = 0, pts = [[-0.9, level.src]], lit = level.lanterns.map(function () { return false; }), hits = [];
  for (var step = 0; step < 200; step++) {
    if (x < 0 || y < 0 || x >= COLS || y >= ROWS) { pts.push([x - DX[d] * 0.45, y - DY[d] * 0.45]); break; }
    var c = g[x + ',' + y];
    if (c) {
      if (c.t === 'r') { pts.push([x - DX[d] * 0.38, y - DY[d] * 0.38]); break; }
      if (c.t === 'l') lit[c.i] = true;
      if (c.t === 'm') { pts.push([x, y]); hits.push(c.i); d = REFLECT[c.o][d]; }
    }
    x += DX[d]; y += DY[d];
  }
  return { pts: pts, lit: lit, hits: hits };
}
function isSolved(level, orient) { return trace(level, orient).lit.every(Boolean); }
// Brute force: nearest solution to the given orientation (fewest flips).
function solve(level, orient) {
  var n = level.mirrors.length, best = null, bestD = 99;
  for (var m = 0; m < (1 << n); m++) {
    var o = [], dist = 0;
    for (var i = 0; i < n; i++) { o[i] = (m >> i) & 1; if (o[i] !== orient[i]) dist++; }
    if (dist < bestD && isSolved(level, o)) { best = o; bestD = dist; }
  }
  return best ? { orient: best, flips: bestD } : null;
}
if (typeof module !== 'undefined') module.exports = { LEVELS: LEVELS, trace: trace, isSolved: isSolved, solve: solve };
