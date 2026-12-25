// What runs on every change to next/: one whole story for a young and an older child, and the damaged-save checks.
// Exits with an error when a game is not won, the journey does not come back to the map, or the page reports a script error.
import { spawnSync } from 'child_process';
const run = (args, env = {}) => { const r = spawnSync('node', args, { cwd: new URL('.', import.meta.url).pathname, env: { ...process.env, ...env }, encoding: 'utf8', timeout: 15 * 60 * 1000 }); return (r.stdout || '') + (r.stderr || ''); };
let bad = [];
for (const a of [['land.mjs', '8', '0', '1'], ['land.mjs', '12', '1', '1']]) {
  const out = run(a), first = out.split('\n').find(l => l.startsWith('[[')), errs = (out.split('\n').find(l => l.startsWith('errs ')) || '');
  let rows = null; try { rows = JSON.parse(first); } catch (e) {}
  if (!rows) { bad.push(a.join(' ') + ': no result\n' + out.slice(-600)); continue; }
  const games = rows.filter(r => r[1] && typeof r[1].won === 'boolean'), lost = games.filter(r => !r[1].won), end = rows.find(r => r[0] === 'after land');
  if (games.length < 5) bad.push(a.join(' ') + ': only ' + games.length + ' games were played');
  if (lost.length) bad.push(a.join(' ') + ': not won: ' + JSON.stringify(lost));
  if (!end || end[1].scr !== 'map' || end[1].lead !== 1) bad.push(a.join(' ') + ': did not come back to the map with the story done: ' + JSON.stringify(end));
  if (!/^errs \[\]/.test(errs)) bad.push(a.join(' ') + ': script errors: ' + errs);
  console.log(a.join(' '), 'games', games.length, 'lost', lost.length, errs.trim());
}
{ const out = run(['edge.mjs']), at = out.indexOf('{\n'); let R = null; try { R = JSON.parse(out.slice(at)); } catch (e) {}
  if (!R) bad.push('edge.mjs: no result\n' + out.slice(-600));
  else { const walk = (o, path) => { for (const k in o) { const v = o[k]; if (/errs/i.test(k) && Array.isArray(v) && v.length) bad.push('edge.mjs ' + path + k + ': ' + JSON.stringify(v)); else if (v && typeof v === 'object' && !Array.isArray(v)) walk(v, path + k + '.'); } }; walk(R, '');
    if (!R.players || R.players.length !== 6) bad.push('edge.mjs: six players could not be added'); console.log('edge.mjs checked'); } }
{ const out = run(['journey30.mjs']), at = out.indexOf('{\n'); let R = null; try { R = JSON.parse(out.slice(at)); } catch (e) {}
  if (!R) bad.push('journey30.mjs: no result\n' + out.slice(-600));
  else { const noCard = R.steps.filter(s => !s.card), withBadge = R.steps.filter(s => s.badge).length, j = R.journey || {};
    if (R.steps.length !== 10 || noCard.length) bad.push('journey30.mjs: an arrival page did not open: ' + JSON.stringify(noCard.map(s => s.place)));
    if (R.steps.some(s => s.song && !(s.songBox && s.back))) bad.push('journey30.mjs: a song did not open or did not come back to the arrival page');
    if (!j.open || j.on !== withBadge || j.on + j.off !== 10 || !j.stories || !R.shelfSong || !R.shelfStory || !R.shelfStoryBack || !R.closed) bad.push('journey30.mjs: My journey: ' + JSON.stringify(j));
    if (R.errs.length || R.e404.length) bad.push('journey30.mjs: script errors or missing files: ' + JSON.stringify(R.errs.concat(R.e404)));
    console.log('journey30.mjs checked: 10 arrival pages,', withBadge, 'badges,', (j.songs || []).length, 'songs,', j.stories, 'stories on the shelf'); } }
{ const out = run(['rewards32.mjs']), at = out.indexOf('{\n'); let R = null; try { R = JSON.parse(out.slice(at)); } catch (e) {}
  if (!R) bad.push('rewards32.mjs: no result\n' + out.slice(-600));
  else { const a = R.arrival || {}, c = R.cert || {}, u = R.update || {}, v = R.preview || {}, pr = R.privacy || {};
    if (!R.gateOpens || !R.saved1 || !a.reward || !/own: /.test(JSON.stringify(a.said)) || /NO RECORDING/.test(JSON.stringify(a.said))) bad.push('rewards32.mjs: the promise was not kept or not shown on arrival: ' + JSON.stringify(a));
    if (!R.journey1 || R.journey1.waiting.length !== 1 || !R.journey2 || R.journey2.ribbons !== 1 || R.journey2.waiting !== 0) bad.push('rewards32.mjs: My journey does not show the reward or the ribbon');
    if (!c.open || !c.img || c.renamed !== 'Sami Example' || c.nameKept !== 'Sami' || c.print.bar !== 'none' || c.print.canvas !== 'none' || !c.closed) bad.push('rewards32.mjs: certificate: ' + JSON.stringify(c));
    if (!pr.siratic || !pr.mail || pr.maxiva) bad.push('rewards32.mjs: privacy notice: ' + JSON.stringify(pr));
    if (u.found !== 99 || u.navsWhileBusy !== 0 || u.navsAtTitle !== 1 || u.navsAfterSecondCheck !== 1) bad.push('rewards32.mjs: a new version did not arrive as it should: ' + JSON.stringify(u));
    if (v.key !== 'jol-preview-players-v3' || !v.mainUntouched || !v.ownSaved) bad.push('rewards32.mjs: the preview does not keep its own players: ' + JSON.stringify(v));
    if (R.errs.length || R.errs2.length) bad.push('rewards32.mjs: script errors: ' + JSON.stringify(R.errs.concat(R.errs2)));
    console.log('rewards32.mjs checked: promise, arrival, ribbon, certificate, privacy notice, new version, preview players'); } }
if (bad.length) { console.error('FAILED\n' + bad.join('\n')); process.exit(1); }
console.log('All checks passed.');
