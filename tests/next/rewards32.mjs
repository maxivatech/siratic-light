// Preview 32: badge rewards from a grown-up (promise, shown on arrival, marked as given, gold ribbon, certificate),
// the privacy notice, the preview's own saved players, and a new version reaching an open page by itself.
import {serve,open,newPlayer,dir} from './lib.mjs';
import path from 'path';
const VPS=(process.env.VP||'1280x720').split('x').map(Number), TAG='r32-'+(process.env.VP||'wide'), PORT=8470+(process.env.VP?1:0);
const srv=serve(PORT); const {b,ctx,p,errs,G,shot}=await open(PORT,{width:VPS[0],height:VPS[1]},{ytmock:true,init:'window.__ytDur=4',touch:!!process.env.VP});
const R={}; await p.waitForTimeout(2500); await newPlayer(p,8);
const vis=async s=>{ const e=await p.$(s); return !!(e&&await e.isVisible()); };
const KEY=await G(()=>__game.KEY); R.key=KEY;
await G(()=>{ const m=__game.me(); m.warm=true; __game.goMap('quiet'); }); await p.waitForTimeout(1500);
const grownUps=async()=>{ // the real way in: change player, "For grown-ups", the sum
  const W=await G(()=>__game.ui().who); await p.mouse.click(W[0]+W[2]/2,W[1]+W[3]/2); await p.waitForTimeout(700);
  await p.click('#who-manage'); await p.waitForTimeout(300);
  const sum=await p.evaluate(()=>{ const t=document.getElementById('gate-answer').parentNode.textContent, m=/(\d+) \+ (\d+)/.exec(t); return Number(m[1])+Number(m[2]); });
  await p.fill('#gate-answer',String(sum)); await p.click('#gate-ok'); await p.waitForTimeout(300); };
const backToMap=async()=>{ await p.click('#rewards-back'); await p.click('#manage-done'); await p.waitForTimeout(300); await p.click('.who-player'); await p.waitForTimeout(1500); };
const finish=async n=>{ await G(n=>{ const m=__game.me(), L=__game.LAND; ['done','lan','watched'].forEach(k=>{ if(!m[k]) m[k]={}; }); for(let i=0;i<n;i++){ __game.S.done[i]=true; m.done[L[i].ep]=true; m.lan[L[i].ep]=true; m.watched[L[i].ep]=true; } __game.goMap('land'); },n); };
const saved=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)).players[0].rew||null,KEY);

// 1. a grown-up types a promise for the first badge
await grownUps(); R.gateOpens=await vis('#manage-rewards'); await p.click('#manage-rewards'); await p.waitForTimeout(300);
R.rows=await p.$$eval('.rew-row',e=>e.length); R.givenBefore=await p.$$eval('.rew-given',e=>e.length);
const PROMISE='A trip to the park';
await p.fill('.rew-text',PROMISE); await p.waitForTimeout(200); R.saved1=await saved(); await shot(`${TAG}-01-rewards`);
await backToMap();
// 2. the badge is earned: the arrival page shows the promise
const need=await G(()=>__game.PLACE[0].need); await finish(need);
for(let i=0;i<40;i++){ if(await vis('#arr-go')) break; if(!await G(()=>!!__game.S.cele)) break; await p.waitForTimeout(700); await p.mouse.click(640,360); }
R.arrival={card:await vis('#arr-go'),reward:await vis('#arr-reward'),text:await vis('#arr-reward')?await p.textContent('#arr-reward'):null,
  said:await G(()=>{ const l=__game.S.lastSaid; return Array.isArray(l)?l.map(x=>typeof x==='string'?(window.VOX[x]?'rec':'NO RECORDING: '+x.slice(0,30)):'own: '+x.own):l; }),
  fits:await p.evaluate(()=>{ const a=document.getElementById('arr-go').parentNode.parentNode.parentNode, g=document.getElementById('arr-go').getBoundingClientRect(); return {goBottom:Math.round(g.bottom),vh:innerHeight}; })};
await p.waitForTimeout(400); await shot(`${TAG}-02-arrival`); await p.click('#arr-go'); await p.waitForTimeout(700);
for(let i=0;i<20;i++){ if(!await G(()=>!!__game.S.cele)) break; await p.waitForTimeout(600); await p.mouse.click(640,360); }
await G(()=>__game.goMap('quiet')); await p.waitForTimeout(1200);
// 3. My journey shows the reward that is waiting
const openJourney=async()=>{ const J=await G(()=>__game.ui().jrn); await p.mouse.click(J[0]+J[2]/2,J[1]+J[3]/2); await p.waitForTimeout(800); };
await openJourney(); R.journey1={waiting:await p.$$eval('.jrn-reward',e=>e.map(x=>x.textContent)),ribbons:await p.$$eval('.jrn-ribbon',e=>e.length)}; await shot(`${TAG}-03-journey-waiting`); await p.click('#jrn-close'); await p.waitForTimeout(400);
// 4. the grown-up marks the reward as given, and opens the certificate
await grownUps(); await p.click('#manage-rewards'); await p.waitForTimeout(300);
R.givenButtons=await p.$$eval('.rew-given',e=>e.map(x=>x.textContent)); await p.click('.rew-given'); await p.waitForTimeout(300);
R.givenAfter=await p.$$eval('.rew-given',e=>e.map(x=>x.textContent)); R.saved2=await saved(); await shot(`${TAG}-04-rewards-given`);
await p.click('.rew-cert'); await p.waitForTimeout(500);
R.cert={open:await vis('#cert-sheet'),name:await p.textContent('#cert-name'),badge:await p.textContent('#cert-badge'),img:await p.evaluate(()=>Array.from(document.querySelectorAll('#cert img')).every(i=>i.complete&&i.naturalWidth>0))};
await p.fill('#cert-name-in','Sami Example'); R.cert.renamed=await p.textContent('#cert-name'); await shot(`${TAG}-05-certificate`);
await p.emulateMedia({media:'print'}); R.cert.print=await p.evaluate(()=>({bar:getComputedStyle(document.querySelector('#cert .noprint')).display,canvas:getComputedStyle(document.getElementById('game')).display,sheet:getComputedStyle(document.getElementById('cert-sheet')).display}));
await p.screenshot({path:`shots/${TAG}-06-certificate-print.png`,fullPage:true}); await p.emulateMedia({media:'screen'});
await p.click('#cert-back'); R.cert.closed=!(await vis('#cert-sheet')); R.cert.nameKept=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).players[0].name,KEY);
await backToMap();
// 5. My journey: the gold ribbon
await openJourney(); R.journey2={waiting:await p.$$eval('.jrn-reward',e=>e.length),ribbons:await p.$$eval('.jrn-ribbon',e=>e.length)}; await shot(`${TAG}-07-journey-ribbon`); await p.click('#jrn-close'); await p.waitForTimeout(300);
// 6. the privacy notice
await grownUps(); await p.click('#manage-privacy'); await p.waitForTimeout(200);
const notice=await p.evaluate(()=>document.getElementById('privacy-back').parentNode.textContent);
R.privacy={siratic:/made by Siratic/.test(notice),mail:/info@siratic\.org/.test(notice),maxiva:/maxiva/i.test(notice),rewards:/Badge rewards/.test(notice)}; await shot(`${TAG}-08-privacy`);
await p.click('#privacy-back'); await p.click('#manage-done'); await p.waitForTimeout(200);
// 7. a damaged reward in a save does no harm
R.mend=await G(()=>{ const c=__game.makeCode(); const ps=__game.readCode(c); return !!ps&&ps[0].rew&&Object.keys(ps[0].rew).length; });
R.mendBad=await p.evaluate(k=>{ const o=JSON.parse(localStorage.getItem(k)); o.players[0].rew={mashhad:'x',qom:{t:12,g:'yes'},najaf:{t:'  a   long   '+'word '.repeat(40)}}; localStorage.setItem('probe',JSON.stringify(o)); return true; },KEY);
// 8. a new version reaches the open page by itself: once, at a quiet moment only
await p.reload(); await p.waitForTimeout(3500); let navs=0; p.on('framenavigated',f=>{ if(f===p.mainFrame()) navs++; });
await ctx.route(/index\.html\?fresh=/,async r=>{ const res=await r.fetch(); r.fulfill({response:res,body:(await res.text()).replace(/\?v=\d+/g,'?v=99')}); });
R.update={jol:await G(()=>typeof JOL.check)};
// in the middle of a game: found, but the page is left alone
{ const B=await G(()=>__game.ui().BEGIN); await p.mouse.click(B[0]+B[2]/2,B[1]+B[3]/2); await p.waitForTimeout(700); } R.update.busyScreen=await G(()=>__game.S.screen); // "Who is playing?" is open: not a quiet moment
R.update.found=await G(()=>JOL.check()); await p.waitForTimeout(800); R.update.navsWhileBusy=navs;
await p.evaluate(()=>{ __game.S.screen='title'; }); await G(()=>JOL.check().catch(()=>0)).catch(()=>0); await p.waitForTimeout(4500); R.update.navsAtTitle=navs;
await G(()=>JOL.check().catch(()=>0)).catch(()=>0); await p.waitForTimeout(4000); R.update.navsAfterSecondCheck=navs; R.update.screen=await G(()=>__game.S.screen);
await b.close(); srv.close();

// 9. the preview keeps its own saved players (the game served under /next/, the main game's save already on the device)
const root=path.resolve(dir,'..'), srv2=serve(PORT+2,root);
const MAIN=JSON.stringify({players:[{name:'Mainchild',age:9,done:{5:true},stars:{'5-0-0':3}}],last:0});
const o2=await open(PORT+2,{width:VPS[0],height:VPS[1]},{ytmock:true,q:'next/index.html',init:`if(!localStorage.getItem('carry-the-light-players-v3'))localStorage.setItem('carry-the-light-players-v3',${JSON.stringify(MAIN)});`});
await o2.p.waitForTimeout(3000);
R.preview={key:await o2.G(()=>__game.KEY),copied:await o2.p.evaluate(()=>{ const o=JSON.parse(localStorage.getItem('jol-preview-players-v3')||'null'); return o&&o.players.map(q=>q.name); })};
await o2.p.evaluate(()=>{ const B=__game.ui().BEGIN; });
const B=await o2.G(()=>__game.ui().BEGIN); await o2.p.mouse.click(B[0]+B[2]/2,B[1]+B[3]/2); await o2.p.waitForTimeout(700);
await o2.p.click('.who-player'); await o2.p.waitForTimeout(1500);

R.preview.mainUntouched=await o2.p.evaluate(m=>localStorage.getItem('carry-the-light-players-v3')===m,MAIN);
R.preview.ownSaved=await o2.p.evaluate(()=>{ const q=JSON.parse(localStorage.getItem('jol-preview-players-v3')).players[0]; return !!(q.mode&&q.lan); }); // choosing the player saved it, in the preview's own place
await o2.shot(`${TAG}-09-preview-map`); R.errs2=o2.errs; await o2.b.close(); srv2.close();
R.errs=errs; console.log(JSON.stringify(R,null,1));
