// pictures of the story card: node card29.mjs  (env VP=1024x768)
import { serve, open, begin } from './lib.mjs';
const port = 8131, srv = serve(port);
const vp = (process.env.VP || '1280x720').split('x').map(Number), tag = vp.join('x');
const save = JSON.stringify({ players: [{ name: 'Sami', age: 8, c: 0, warm: true, done: {}, stars: { '7-0-0': 3, '7-1-0': 2 }, watched: {}, quiz: {} }], last: 0 });
const { b, p, errs, shot, G } = await open(port, { width: vp[0], height: vp[1] }, { dpr: 2, init: `localStorage.setItem('carry-the-light-players-v3', ${JSON.stringify(save)});` });
await p.waitForTimeout(1500); await begin(p); await p.waitForTimeout(600); await p.click('.who-player'); await p.waitForTimeout(1500);
const k = await G(() => __game.LAND.findIndex(l => l.ep === 7));
await G(k => { __game.S.screen = 'story'; __game.S.card = k; __game.S.cardT = __game.S.t - 3; }, k); await p.waitForTimeout(600); await shot('card29-' + tag + '-a');
await G(() => { const m = __game.me(); m.stars = {}; }); await p.waitForTimeout(300); await shot('card29-' + tag + '-b');
await G(() => { const m = __game.me(); m.stars = { '7-0-0': 3, '7-1-0': 2 }; m.watched = { 7: true }; }); await p.waitForTimeout(300); await shot('card29-' + tag + '-c');
console.log('errors', JSON.stringify(errs)); await b.close(); srv.close();
