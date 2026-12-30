// Makes the two Lottie animations of the preview and writes them into next/anim.js:
//   walk  : Little Light walking (one loop of 24 pictures; the game picks the picture from how far he has walked)
//   badge : a badge popping in with rings and sparks when a place gives its badge
// The motion is written here as plain formulas and baked into key pictures, so no drawing program is needed.
// Run from the repository root:  node tools/anim/make.mjs
// Rules kept: no people, no writing; sparks have four points (never six), no rays around the ball of light, no crescent.
import fs from 'fs'; import path from 'path';
const root = path.resolve(new URL('../..', import.meta.url).pathname);
const r2 = v => Math.round(v * 100) / 100;
const LIN = { i: { x: 0.833, y: 0.833 }, o: { x: 0.167, y: 0.167 } };
const fix = v => ({ a: 0, k: v });
// a value that changes: one key picture for each frame, straight lines between them
const baked = (n, f) => ({ a: 1, k: Array.from({ length: n + 1 }, (_, t) => { const s = f(t); const k = { t, s: Array.isArray(s) ? s.map(r2) : [r2(s)] }; return t < n ? Object.assign(k, LIN) : k; }) });
// a value with a few key pictures and soft easing: keys = [[t, value], ...]
const eased = (keys, ease) => ({ a: 1, k: keys.map((q, i) => { const k = { t: q[0], s: Array.isArray(q[1]) ? q[1] : [q[1]] }; if (i < keys.length - 1) { const e = q[2] || ease || [0.33, 0, 0.3, 1]; k.o = { x: e[0], y: e[1] }; k.i = { x: e[2], y: e[3] }; } return k; }) });
const tr = (o = {}) => ({ ty: 'tr', p: o.p || fix([0, 0]), a: fix([0, 0]), s: o.s || fix([100, 100]), r: o.r || fix(0), o: o.o || fix(100), sk: fix(0), sa: fix(0) });
const rgb = h => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255, 1].map(v => Math.round(v * 1000) / 1000);
const stroke = (col, w, op) => ({ ty: 'st', c: fix(rgb(col)), o: typeof op === 'object' ? op : fix(op === undefined ? 100 : op), w: typeof w === 'object' ? w : fix(w), lc: 2, lj: 2 });
const fill = (col, op) => ({ ty: 'fl', c: fix(rgb(col)), o: typeof op === 'object' ? op : fix(op === undefined ? 100 : op), r: 1 });
const radial = (c0, c1, at, rad) => ({ ty: 'gf', o: fix(100), r: 1, t: 2, s: fix(at), e: fix([at[0] + rad, at[1]]), h: fix(0), a: fix(0), g: { p: 2, k: fix([0, ...rgb(c0).slice(0, 3), 1, ...rgb(c1).slice(0, 3)]) } });
const group = (nm, it, t) => ({ ty: 'gr', nm, it: [...it, tr(t)] });
let IND = 0;
const layer = (nm, ty, o = {}) => Object.assign({ ddd: 0, ind: ++IND, ty, nm, sr: 1, ao: 0, bm: 0, st: 0,
  ks: { o: o.o || fix(100), r: o.r || fix(0), p: o.p || fix([0, 0, 0]), a: o.a || fix([0, 0, 0]), s: o.s || fix([100, 100, 100]) } }, o.more || {});
// a curved limb from a to b with one bend point c, as a path
const limb = (a, c, b) => ({ c: false, v: [a.map(r2), b.map(r2)], i: [[0, 0], [r2((c[0] - b[0]) * 2 / 3), r2((c[1] - b[1]) * 2 / 3)]], o: [[r2((c[0] - a[0]) * 2 / 3), r2((c[1] - a[1]) * 2 / 3)], [0, 0]] });
const bakedPath = (n, f) => ({ a: 1, k: Array.from({ length: n + 1 }, (_, t) => { const k = { t, s: [f(t)] }; return t < n ? Object.assign(k, LIN) : k; }) });

// ---------- Little Light walking ----------
function walk() {
  IND = 0;
  const N = 24, W = 160, H = 200, OX = 80, OY = 116; // (OX, OY) is the middle of the ball of light, as in the game's own drawing
  const ph = t => 2 * Math.PI * t / N, smooth = s => s * s * (3 - 2 * s);
  const bob = t => 1.6 * (1 - Math.cos(2 * ph(t))); // lowest as a foot lands, highest as the other passes
  const tilt = t => 1.2 + 1.5 * Math.sin(ph(t) + 0.5); // leans into the walk and rocks from foot to foot (degrees)
  const squash = t => 0.028 * Math.cos(2 * ph(t)); // a small give in the knees as a foot lands
  const foot = (sd, t) => { const p = ((t / N + (sd > 0 ? 0.5 : 0)) % 1 + 1) % 1, S = 10;
    if (p < 0.5) { const s = p / 0.5; return { x: S * (1 - 2 * s), lift: 0, s: 0 }; } // on the ground, carried back under the body
    const s = (p - 0.5) / 0.5; return { x: -S + 2 * S * smooth(s), lift: Math.sin(Math.PI * s) * 9, s }; }; // in the air, swung forward
  // a point of the body after its rock and bob (the body turns about its base at 0, 57)
  const body = (x, y, t) => { const a = tilt(t) * Math.PI / 180, q = squash(t), sx = x * (1 + q), sy = (y - 57) * (1 - q), c = Math.cos(a), s = Math.sin(a); return [OX + sx * c - sy * s, OY + 57 - bob(t) + sx * s + sy * c]; };
  const layers = [];
  // the face rides on the body: two dot eyes that look ahead, and a smile
  const smile = { c: false, v: [[-5.6, 2.6], [5.6, 2.6]], i: [[0, 0], [2.4, 3.6]], o: [[-2.4 + 4.8, 3.6], [0, 0]] }; smile.o[0] = [2.4, 3.6]; smile.i[1] = [-2.4, 3.6];
  layers.push(layer('face', 4, { p: fix([1.4, 0, 0]), s: fix([118, 118, 100]), more: { parent: 100, shapes: [
    group('eyes', [{ ty: 'el', d: 1, p: fix([-7, -2.5]), s: fix([5, 5]) }, { ty: 'el', d: 1, p: fix([7, -2.5]), s: fix([5, 5]) }, fill('#4e2e0c')]),
    group('smile', [{ ty: 'sh', ks: fix(smile) }, stroke('#4e2e0c', 2.1)]) ] } }));
  // the painted lantern
  layers.push(layer('lantern', 2, { p: fix([-41.9, -104.1, 0]), s: fix([84 / 359 * 100, 145.3 / 621 * 100, 100]), more: { parent: 100, refId: 'll' } }));
  // the body itself has no picture: it carries the lantern and the face
  const bodyL = layer('body', 3, { p: baked(N, t => [OX, OY + 57 - bob(t), 0]), a: fix([0, 57, 0]), r: baked(N, tilt), s: baked(N, t => [100 * (1 + squash(t)), 100 * (1 - squash(t)), 100]) }); bodyL.ind = 100; layers.push(bodyL);
  // two thin arms of brass that swing against the legs and end in round knobs
  [-1, 1].forEach(sd => { const sw = t => Math.sin(ph(t) + (sd > 0 ? Math.PI : 0) + 0.25), hand = t => [OX + sd * 45 + sw(t) * 10, OY + 27 - bob(t) * 0.8 - Math.abs(sw(t)) * 3.2];
    layers.push(layer('arm' + sd, 4, { more: { shapes: [
      group('knob', [{ ty: 'el', d: 1, p: baked(N, hand), s: fix([10.4, 10.4]) }, stroke('#2a1a06', 1.3), radial('#f5d98c', '#a2762a', [-1.5, -2], 5.8)]),
      group('rod', [{ ty: 'sh', ks: bakedPath(N, t => { const a = body(sd * 33, 4, t), b = hand(t); return limb(a, [OX + sd * 51 + sw(t) * 4, OY + 9 - bob(t)], b); }) }, stroke('#ecc874', 1.0, 50), stroke('#8f6c2a', 3.4), stroke('#2a1a06', 5.8)]) ] } })); });
  // a small breath of light on the sand where each foot lands
  [[1, 0], [-1, 12]].forEach(q => { const t0 = q[1];
    layers.push(layer('puff' + q[0], 4, { p: fix([OX + 12, OY + 64, 0]), o: eased([[t0, 0], [t0 + 1, 70], [t0 + 9, 0]], [0.2, 0, 0.6, 1]), s: eased([[t0, [30, 30, 100]], [t0 + 9, [150, 150, 100]]], [0.1, 0.6, 0.3, 1]),
      more: { ip: t0, op: t0 + 10, shapes: [group('p', [{ ty: 'el', d: 1, p: fix([0, 0]), s: fix([18, 5.5]) }, fill('#ffe6a8')])] } })); });
  // two short legs of brass with round feet: each foot stays where it lands while the body passes over it, then swings forward
  [-1, 1].forEach(sd => { const fp = t => { const f = foot(sd, t); return [OX + sd * 9 + f.x, OY + 57 - f.lift]; };
    layers.push(layer('leg' + sd, 4, { more: { shapes: [
      group('foot', [{ ty: 'el', d: 1, p: baked(N, t => { const p = fp(t); return [p[0] + 4, p[1]]; }), s: fix([18.4, 10.8]) }, stroke('#2a1a06', 1.3), radial('#b08a42', '#5a3d15', [-3, -2], 10)], { r: fix(0) }),
      group('shin', [{ ty: 'sh', ks: bakedPath(N, t => { const a = body(sd * 11, 35, t), b = fp(t), f = foot(sd, t); return limb(a, [(a[0] + b[0]) / 2 + 3.5 + f.lift * 0.35, (a[1] + b[1]) / 2 + 1 - f.lift * 0.2], [b[0], b[1] - 3]); }) }, stroke('#ecc874', 1.3, 50), stroke('#8f6c2a', 4.2), stroke('#2a1a06', 6.6)]) ] } })); });
  layers.forEach(l => { if (l.ip === undefined) { l.ip = 0; l.op = N; } });
  return { v: '5.13.0', fr: 30, ip: 0, op: N, w: W, h: H, nm: 'Little Light walks', ddd: 0, assets: [{ id: 'll', w: 359, h: 621, u: '', p: 'll.png', e: 0 }], layers, meta: { ox: OX, oy: OY } };
}

// ---------- a badge pops in ----------
function badge() {
  IND = 0;
  const N = 60, W = 260, C = W / 2, SIZE = 100, layers = [], POP = [0.3, 0, 0.2, 1];
  const spark = (pts, col) => group('s', [{ ty: 'sr', sy: 1, d: 1, pt: fix(pts), p: fix([0, 0]), r: fix(0), ir: fix(2.6), is: fix(0), or: fix(9), os: fix(0) }, fill(col)]);
  // three last twinkles on the rim of the badge
  [[-44, -38, 34], [46, -22, 40], [-30, 44, 45]].forEach((q, i) => layers.push(layer('twinkle' + i, 4, { p: fix([C + q[0], C + q[1], 0]), s: eased([[q[2], [0, 0, 100]], [q[2] + 6, [120, 120, 100]], [q[2] + 13, [0, 0, 100]]]), r: eased([[q[2], 0], [q[2] + 13, 60]], [0.2, 0.2, 0.8, 0.8]), more: { ip: q[2], op: q[2] + 14, shapes: [spark(4, '#f5a81a')] } })));
  // eight sparks fly out and fade
  for (let i = 0; i < 8; i++) { const a = (i / 8) * 2 * Math.PI + 0.39, t0 = 9 + (i % 3), r0 = 34, r1 = 76 + (i % 2) * 8, at = r => [C + Math.cos(a) * r, C + Math.sin(a) * r, 0];
    layers.push(layer('spark' + i, 4, { p: eased([[t0, at(r0)], [t0 + 20, at(r1)]], [0.1, 0.7, 0.3, 1]), s: eased([[t0, [20, 20, 100]], [t0 + 6, [i % 2 ? 105 : 150, i % 2 ? 105 : 150, 100]], [t0 + 20, [0, 0, 100]]]), r: eased([[t0, 0], [t0 + 20, i % 2 ? 90 : -90]], [0.2, 0.2, 0.8, 0.8]),
      more: { ip: t0, op: t0 + 21, shapes: [spark(4, i % 2 ? '#0d8f88' : '#f5a81a')] } })); }
  // small round lights in the colours of the game drift out a little further and settle
  ['#05625e', '#fab82c', '#fff3d6', '#0d8f88', '#f5d98c', '#05625e', '#fab82c', '#fff3d6', '#0d8f88', '#f5d98c'].forEach((col, i) => { const a = (i / 10) * 2 * Math.PI, t0 = 10 + (i % 4), r1 = 58 + (i * 37 % 22), at = (r, dy) => [C + Math.cos(a) * r, C + Math.sin(a) * r + dy, 0];
    layers.push(layer('dot' + i, 4, { p: eased([[t0, at(30, 0)], [t0 + 12, at(r1, 0), [0.4, 0, 0.8, 0.6]], [t0 + 26, at(r1 + 4, 8)]], [0.1, 0.7, 0.3, 1]), o: eased([[t0, 0], [t0 + 2, 100], [t0 + 14, 100], [t0 + 26, 0]], [0.3, 0.3, 0.7, 0.7]),
      more: { ip: t0, op: t0 + 27, shapes: [group('d', [{ ty: 'el', d: 1, p: fix([0, 0]), s: fix([i % 3 ? 6 : 8.5, i % 3 ? 6 : 8.5]) }, fill(col)])] } })); });
  // the badge itself: it grows from nothing, goes a little too far, and settles
  layers.push(layer('badge', 2, { p: fix([C, C, 0]), a: fix([132, 132, 0]), more: { refId: 'badge' },
    s: eased([[4, [0, 0, 100]], [15, [SIZE / 264 * 122, SIZE / 264 * 122, 100], [0.4, 0, 0.5, 1]], [22, [SIZE / 264 * 94, SIZE / 264 * 94, 100], [0.4, 0, 0.5, 1]], [29, [SIZE / 264 * 100, SIZE / 264 * 100, 100]]], POP),
    r: eased([[4, -16], [15, 4], [22, -1.5], [29, 0]], POP) }));
  // two rings of light open behind it
  [[9, '#f5a81a', 8], [15, '#f7c95a', 5]].forEach((q, i) => layers.push(layer('ring' + i, 4, { p: fix([C, C, 0]), o: eased([[q[0], 0], [q[0] + 2, 85], [q[0] + 22, 0]], [0.3, 0.3, 0.6, 1]),
    more: { ip: q[0], op: q[0] + 23, shapes: [group('r', [{ ty: 'el', d: 1, p: fix([0, 0]), s: eased([[q[0], [70, 70]], [q[0] + 22, [172, 172]]], [0.1, 0.6, 0.3, 1]) }, stroke(q[1], eased([[q[0], q[2]], [q[0] + 22, 0.6]], [0.3, 0.3, 0.6, 1]))])] } })));
  // a soft round glow that stays for a moment
  layers.push(layer('glow', 4, { p: fix([C, C, 0]), o: eased([[5, 0], [15, 70], [48, 0]], [0.3, 0.3, 0.6, 1]), s: eased([[5, [40, 40, 100]], [18, [100, 100, 100]]], POP),
    more: { ip: 5, op: 49, shapes: [group('g', [{ ty: 'el', d: 1, p: fix([0, 0]), s: fix([170, 170]) }, { ty: 'gf', o: fix(100), r: 1, t: 2, s: fix([0, 0]), e: fix([85, 0]), h: fix(0), a: fix(0), g: { p: 3, k: fix([0, 1, 0.92, 0.65, 0.55, 1, 0.86, 0.5, 1, 1, 0.86, 0.5, 0, 0.8, 0.55, 0.45, 1, 0]) } }])] } }));
  layers.forEach(l => { if (l.ip === undefined) { l.ip = 0; l.op = N; } });
  return { v: '5.13.0', fr: 30, ip: 0, op: N, w: W, h: W, nm: 'A badge pops in', ddd: 0, assets: [{ id: 'badge', w: 264, h: 264, u: '', p: 'badges/kindness.png', e: 0 }], layers, meta: { size: SIZE } };
}

const out = '// Made by tools/anim/make.mjs (do not edit by hand): the Lottie animations of Journey of Light.\nwindow.JOL_ANIM = ' + JSON.stringify({ walk: walk(), badge: badge() }) + ';\n';
fs.writeFileSync(path.join(root, 'next', 'anim.js'), out);
console.log('next/anim.js', out.length, 'bytes');
