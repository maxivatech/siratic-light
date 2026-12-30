// Preview 36: the two Lottie animations. Little Light's walk on the start page is drawn by Lottie, and the badge pops in on the arrival page.
// Also: with Lottie taken away the game still plays as before (the code's own drawing and the plain badge picture).
import { serve, open, newPlayer } from './lib.mjs';
const R = {}, port = 8136, srv = serve(port);
{ const { b, p, errs, G, shot } = await open(port, { width: 1280, height: 720 }, { ytmock: true, init: 'window.__ytDur=4' });
  const e404 = []; p.on('response', r => { if (r.status() >= 400) e404.push(r.url()); });
  await p.waitForTimeout(1700); await shot('lottie36-walk-a'); await p.waitForTimeout(500); await shot('lottie36-walk-b'); await p.waitForTimeout(600); await shot('lottie36-walk-c');
  R.title = await G(() => __game.lot()); await p.waitForTimeout(8000); const d0 = (await G(() => __game.lot())).drawn; await p.waitForTimeout(600); R.still = (await G(() => __game.lot())).drawn === d0; await shot('lottie36-stand');
  await newPlayer(p, 8);
  const finish = n => G(n => { const m = __game.me(), L = __game.LAND; m.warm = true; ['done', 'lan', 'watched'].forEach(k => { if (!m[k]) m[k] = {}; }); for (let i = 0; i < n; i++) { __game.S.done[i] = true; m.done[L[i].ep] = true; m.lan[L[i].ep] = true; m.watched[L[i].ep] = true; } __game.goMap('land'); }, n);
  const need = await G(() => __game.PLACE[0].need); await finish(need - 1); await p.waitForTimeout(600); await finish(need); // the road to the first place is walked: the place lights and its page opens by itself
  for (let i = 0; i < 400; i++) { if (await p.$('#arr-pop')) break; await p.waitForTimeout(50); }
  R.popBox = !!(await p.$('#arr-pop')); const t0 = Date.now(), at = async (ms, n) => { await p.waitForTimeout(Math.max(0, ms - (Date.now() - t0))); await shot('lottie36-badge-' + n); };
  await at(350, 'a'); await at(600, 'b'); await at(900, 'c'); await at(1400, 'd'); await at(2600, 'e');
  R.pop = await G(() => { const l = __game.lot(), c = document.querySelector('#arr-pop canvas'), i = document.querySelector('#arr-pop').parentNode.querySelector('img'); const hb = document.getElementById('arr-pop').getBoundingClientRect(), tb = document.getElementById('arr-badge').getBoundingClientRect(), z = hb.width / 260; return { clear: Math.round((tb.left - (hb.left + hb.width / 2)) / z), pops: l.pops, canvas: !!c && c.width > 0, imgHidden: i.style.visibility === 'hidden', alt: i.alt }; });
  await p.click('#arr-go'); await p.waitForTimeout(600); R.closed = await G(() => !__game.lot().badge);
  R.errs = errs; R.e404 = e404; await b.close(); }
{ // no Lottie: everything as before
  const { b, p, errs, G, ctx } = await open(port, { width: 1280, height: 720 }, { ytmock: true, init: 'window.__ytDur=4;Object.defineProperty(window,"lottie",{value:undefined,writable:false});' });
  await p.waitForTimeout(3000); R.without = await G(() => __game.lot()); R.withoutErrs = errs.filter(e => !/lottie/i.test(e)); R.withoutAll = errs; await b.close(); }
srv.close(); console.log(JSON.stringify(R, null, 1));
const ok = R.title.walk && R.title.drawn > 20 && R.still && R.popBox && R.pop.pops === 1 && R.pop.canvas && R.pop.imgHidden && R.pop.clear >= 100 && R.closed && !R.errs.length && !R.e404.length && !R.without.walk && R.without.drawn === 0 && !R.withoutErrs.length;
console.log(ok ? 'lottie36 passed' : 'lottie36 FAILED'); process.exit(ok ? 0 : 1);
