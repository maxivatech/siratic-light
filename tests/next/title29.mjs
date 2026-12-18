// pictures of the start page: node title29.mjs   (env VP=1024x768 for a tablet)
import { serve, open } from './lib.mjs';
const port = 8129, srv = serve(port);
const vp = (process.env.VP || '1280x720').split('x').map(Number), tag = vp.join('x');
const { b, p, errs, shot } = await open(port, { width: vp[0], height: vp[1] }, { dpr: 2 });
await p.evaluate(() => { window.JOL = window.JOL || {}; window.JOL.saved = true; });
const t0 = Date.now(), at = async (ms, n) => { await p.waitForTimeout(Math.max(0, ms - (Date.now() - t0))); await shot('title29-' + tag + '-' + n); };
await at(1500, 'a'); await at(2900, 'b'); await at(4750, 'c'); await at(9000, 'd'); await at(13500, 'e');
console.log('errors', JSON.stringify(errs)); await b.close(); srv.close();
