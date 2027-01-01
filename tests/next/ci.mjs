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
{ const out = run(['journey34.mjs']), at = out.indexOf('{\n'); let R = null; try { R = JSON.parse(out.slice(at)); } catch (e) {}
  if (!R) bad.push('journey34.mjs: no result\n' + out.slice(-600));
  else { const noCard = R.steps.filter(s => !s.card), walked = R.steps.filter(s => s.walked), j = R.journey || {}, e = R.end || {};
    if (R.steps.length !== 10 || noCard.length) bad.push('journey34.mjs: an arrival page did not open: ' + JSON.stringify(noCard.map(s => s.place)));
    if (walked.some(s => !s.badge) || R.steps.some(s => !s.walked && s.badge) || R.early0 || R.early1) bad.push('journey34.mjs: a badge was given for a road that is not full, or not given for a full one: ' + JSON.stringify(R.steps.map(s => [s.place, s.walked, s.badge])));
    if (e.screen !== 'map' || e.cele || e.card || e.lit !== walked.length || e.badges !== walked.length || !e.sign || !/every story so far/.test(e.said)) bad.push('journey34.mjs: the end of today\'s stories: ' + JSON.stringify(e));
    if (!R.selfOpen) bad.push('journey34.mjs: the arrival page did not open by itself when the place lit up');
    if (R.steps.some(s => s.song && !(s.songBox && s.back))) bad.push('journey34.mjs: a song did not open or did not come back to the arrival page');
    if (!j.open || j.on !== walked.length || j.on + j.off !== 10 || !j.stories || !R.shelfStory || !R.shelfStoryBack || !R.closed) bad.push('journey34.mjs: My journey: ' + JSON.stringify(j));
    if (R.errs.length || R.e404.length) bad.push('journey34.mjs: script errors or missing files: ' + JSON.stringify(R.errs.concat(R.e404)));
    console.log('journey34.mjs checked: 10 arrival pages,', walked.length, 'places reached and badges earned, the road ends at the sign,', j.stories, 'stories on the shelf'); } }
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
{ const out = run(['map37.mjs']), at = out.lastIndexOf('{"stories"'); let R = null; try { R = JSON.parse(out.slice(at)); } catch (e) {}
  if (!R) bad.push('map37.mjs: no result\n' + out.slice(-600));
  else { if (!R.ok || R.errs.length) bad.push('map37.mjs: the whole journey or a road close up is not right (order, eleven to a road, a place lit too early, lanterns or names that cover each other, a road that does not open, the sign): ' + JSON.stringify(R)); console.log('map37.mjs checked:', R.stories, 'stories in order, roads', JSON.stringify(R.roads), ', every road close up and the whole journey'); } }
{ const out = run(['look33.mjs']), at = out.indexOf('{\n'); let R = null; try { R = JSON.parse(out.slice(at)); } catch (e) {}
  if (!R) bad.push('look33.mjs: no result\n' + out.slice(-600));
  else { const sizes = Object.keys(R).filter(k => /^vp/.test(k));
    if (!R.numbers || !R.puzzles || !R.left) bad.push('look33.mjs: story list: ' + JSON.stringify([R.stories, R.order, R.numbers, R.puzzles, R.left]));
    if (!R.noName || !(R.newOnes || []).every(n => n[3] >= 3 && n[4] && n[5] && n[6])) bad.push('look33.mjs: a new story lacks questions or a recorded line, or a sacred name stands on something a child taps: ' + JSON.stringify(R.newOnes));
    sizes.forEach(k => { const v = R[k]; if (!v.inside || v.errs.length || (v.cv[2] > 1300 && v.share < 40)) bad.push('look33.mjs: cards at ' + k + ': ' + JSON.stringify(v)); });
    if (R.errs1.length) bad.push('look33.mjs: script errors: ' + JSON.stringify(R.errs1));
    console.log('look33.mjs checked:', R.stories, 'stories, new stories with questions and voice, cards at', sizes.length, 'screen sizes'); } }
{ const out = run(['lottie36.mjs']); if (!/lottie36 passed/.test(out)) bad.push('lottie36.mjs: ' + out.slice(-900)); else console.log('lottie36.mjs checked: Little Light walks and the badge pops in with Lottie; the game plays without it'); }
{ const out = run(['kinds41.mjs']); if (!/kinds41 passed/.test(out)) bad.push('kinds41.mjs: ' + out.slice(-1200)); else console.log('kinds41.mjs checked: every level of the five newer games can be won; each is played to the end at ages 6, 9 and 12'); }
if (bad.length) { console.error('FAILED\n' + bad.join('\n')); process.exit(1); }
console.log('All checks passed.');
