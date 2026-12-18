// pictures of "Who is playing?": node who29.mjs  (env VP=1024x768)
import { serve, open, begin } from './lib.mjs';
const port = 8130, srv = serve(port);
const vp = (process.env.VP || '1280x720').split('x').map(Number), tag = vp.join('x');
const save = JSON.stringify({ players: [{ name: 'Sami', age: 8, c: 0, done: { 1: true, 2: true }, stars: { a: 3, b: 3, c: 2, d: 3 } }, { name: 'Zahra', age: 10, c: 1, done: {}, stars: { a: 3, b: 2 } }], last: 0 });
const { b, p, errs, shot } = await open(port, { width: vp[0], height: vp[1] }, { dpr: 2, init: process.env.EMPTY ? '' : `if(!localStorage.getItem('carry-the-light-players-v3'))localStorage.setItem('carry-the-light-players-v3', ${JSON.stringify(save)});` });
await p.waitForTimeout(6500); await begin(p); await p.waitForTimeout(700); await shot('who29-' + tag + (process.env.EMPTY ? '-first' : '-players'));
if (!process.env.EMPTY) { await p.click('#who-new'); await p.waitForTimeout(400); await p.click('.who-lantern[data-c="2"]'); await p.click('.who-age[data-a="7"]'); await p.waitForTimeout(300); await shot('who29-' + tag + '-new'); }
console.log('errors', JSON.stringify(errs)); await b.close(); srv.close();
