import {serve,open,newPlayer,begin} from './lib.mjs';
const VP=(process.env.VP||'1280x720').split('x').map(Number), TAG=process.env.VP||'wide', PORT=8500+VP[1]%97;
const srv=serve(PORT); const {b,p,errs,G,shot:sh}=await open(PORT,{width:VP[0],height:VP[1]},{ytmock:true,init:'window.__ytDur=8',touch:VP[0]<1280});
const shot=n=>sh('L-'+TAG+'-'+n); const R={};
await newPlayer(p,8);
let U=await G(()=>__game.UI); await p.mouse.click(U.back[0]+30,U.back[1]+20); await p.waitForTimeout(2500); await shot('01-map');
R.afterBack=await G(()=>__game.S.screen);
let xy=await G(()=>__game.mapXY(0)); await p.mouse.click(xy[0],xy[1]); await p.waitForTimeout(1500); await shot('02-story');
R.story=await G(()=>__game.S.screen);
await p.mouse.click(U.watch[0]+50,U.watch[1]+30); await p.waitForTimeout(1500);
await p.click('#video-play'); await p.waitForTimeout(2500);
await p.click('#video-play'); await p.waitForTimeout(700); await shot('03-video-paused');
R.paused=await G(()=>{const f=document.querySelector('#story-video iframe'); const c=[...document.querySelectorAll('#story-video > div')].filter(d=>d.style.position==='absolute')[0]; return {iframe:!!f, vis:f&&getComputedStyle(f).visibility, card:c&&c.style.display}});
await p.click('#video-play'); await p.waitForTimeout(8500); await shot('04-video-ended');
R.ended=await G(()=>({iframe:!!document.querySelector('#story-video iframe'), btn:document.querySelector('#video-play').textContent, watched:__game.watched(1)}));
await p.click('#video-play'); await p.waitForTimeout(1500); R.again=await G(()=>({iframe:!!document.querySelector('#story-video iframe'), btn:document.querySelector('#video-play').textContent}));
await p.click('#video-close'); await p.waitForTimeout(1200); await shot('05-quiz');
await p.click('.quiz-opt[data-right="0"]'); await p.waitForTimeout(500); await shot('05-quiz-wrong');
for(let i=0;i<8;i++){ const n=await p.$$('.quiz-opt[data-right="1"]'); if(!n.length) break; await n[0].click(); await p.waitForTimeout(500);} 
await p.click('#quiz-done'); await p.waitForTimeout(800); await shot('06-story-after');
const kinds={}; for(let li=0;li<5;li++){ kinds[await G(li=>__game.typeAt(1,li),li)]=li; }
await G(li=>{__game.S.screen='play'; __game.loadLevel(li,1)},kinds.R); await p.waitForTimeout(2500); await shot('07-race');
await G(li=>{__game.S.screen='play'; __game.loadLevel(li,1)},kinds.M); await p.waitForTimeout(1500); await G(()=>{__game.S.flames=0; __game.showEarn()}); await p.waitForTimeout(600); await shot('08-earn');
await G(()=>{document.querySelectorAll('div').forEach(d=>{}); }); 
// sizes of every button on overlays
R.earnBtns=await G(()=>[...document.querySelectorAll('button')].filter(x=>x.offsetParent).map(x=>[x.textContent.slice(0,14),Math.round(x.getBoundingClientRect().width),Math.round(x.getBoundingClientRect().height)]));
// back button tap test (hit area in the band)
await G(()=>{__game.S.earnOpen=false; [...document.querySelectorAll('body > div')].forEach(d=>{ if(d.textContent.indexOf('Little Light needs')>=0) d.style.display='none'; });});
// sound button
const B=await G(()=>__game.ui().BTN); await p.mouse.click(B.sound[0],B.sound[1]); R.soundOff=await G(()=>__game.S.sound===false);
await p.mouse.click(B.sound[0],B.sound[1]);
// map zoom + change player
await G(()=>__game.goMap('quiet')); await p.waitForTimeout(1200);
const Z=await G(()=>__game.ui()); await p.mouse.click(Z.ZOOM[0],Z.ZOOM[1]); await p.waitForTimeout(2500); await shot('09-map-all'); R.view=await G(()=>__game.S.view);
await p.mouse.click(Z.who[0]+Z.who[2]-30,Z.who[1]+Z.who[3]/2); await p.waitForTimeout(700); await shot('10-who'); R.who=await G(()=>__game.S.screen);
R.whoBtns=await G(()=>[...document.querySelectorAll('button')].filter(x=>x.offsetParent).map(x=>[x.textContent.slice(0,14),Math.round(x.getBoundingClientRect().width),Math.round(x.getBoundingClientRect().height)]));
// grown-ups
await p.click('#who-manage'); const sum=await G(()=>{const m=/(\d+) \+ (\d+)/.exec(document.body.innerText); return +m[1]+ +m[2]}); await shot('11-gate');
await p.fill('#gate-answer',String(sum)); await p.click('#gate-ok'); await p.waitForTimeout(300); await shot('12-grownups');
await p.click('#manage-code'); await p.waitForTimeout(300); await shot('13-code'); const code=await p.inputValue('#code-out'); R.codeLen=code.length;
await p.click('#code-copy'); await p.waitForTimeout(300);
// restore: bad code, then good code after removing the player
await p.fill('#code-in',code.slice(0,-3)+'abc'); await p.click('#code-read'); R.bad=await p.textContent('#code-msg');
await p.fill('#code-in','  '+code.slice(0,40)+'\n'+code.slice(40)+'  '); await p.click('#code-read'); R.good=await p.textContent('#code-msg'); await shot('14-code-confirm');
await p.click('#code-yes'); await p.waitForTimeout(300); R.afterRestore=await G(()=>JSON.parse(localStorage.getItem('carry-the-light-players-v3')).players.map(x=>[x.name,x.age,Object.keys(x.stars).length]));
await p.click('.player-remove'); await p.click('.player-remove-yes'); R.removed=await G(()=>JSON.parse(localStorage.getItem('carry-the-light-players-v3')).players.length);
await p.click('#manage-code'); await p.fill('#code-in',code); await p.click('#code-read'); await p.click('#code-yes'); await p.waitForTimeout(300);
R.back=await G(()=>JSON.parse(localStorage.getItem('carry-the-light-players-v3')).players.map(x=>[x.name,x.age,Object.values(x.stars).reduce((a,b)=>a+b,0),!!x.watched[1]]));
await p.click('#manage-privacy'); await p.waitForTimeout(300); await shot('15-privacy'); await p.click('#privacy-back'); await p.click('#manage-done'); await p.waitForTimeout(300);
await p.click('.who-player'); await p.waitForTimeout(1500); R.resume=await G(()=>({scr:__game.S.screen,lead:__game.lead()}));
R.persistCalled=await G(()=>navigator.storage&&navigator.storage.persisted?navigator.storage.persisted():null);
// finale
await G(()=>__game.startFinale()); await p.waitForTimeout(9000); await shot('16-finale');
console.log(JSON.stringify(R,null,1)); console.log('errs',errs.filter(e=>!/404/.test(e))); await b.close(); srv.close();
