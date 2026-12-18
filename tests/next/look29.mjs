// Pictures of the new look (Preview 29): play screens, the cards that open over a game, the map.
// usage: [VP=1024x768] node look29.mjs [land] [age]
import {serve,open,newPlayer} from './lib.mjs'; import {driver} from './play.mjs';
const LAND=Number(process.argv[2]||0), AGE=Number(process.argv[3]||9), VPS=(process.env.VP||'1280x720').split('x').map(Number), TAG=(process.env.VP||'wide'), PORT=8700+LAND+(process.env.VP?50:0);
const srv=serve(PORT); const {b,p,errs,G,shot}=await open(PORT,{width:VPS[0],height:VPS[1]},{ytmock:true,init:'window.__ytDur=6',touch:!!process.env.VP,dpr:2});
const D=await driver(p,G);
await p.waitForTimeout(2500); await newPlayer(p,AGE);
const start=async(li)=>{ await G(a=>{const g=window.__game,S=g.S; S.warm=false; S.mode=0; S.screen='play'; g.loadLevel(a.li,a.land);},{li,land:LAND}); await p.waitForTimeout(2600); };
const mix=await G(l=>[0,1,2,3,4].map(i=>window.__game.typeAt(l,i)).join(''),LAND);
const R={};
// mirrors: the counters, then the "leave this game?" card, then out of turns
await start(mix.indexOf('M')); await shot(`n29-${TAG}-M`);
let U=await G(()=>__game.UI); await p.mouse.click(U.back[0]+30,U.back[1]+20); await p.waitForTimeout(500); await shot(`n29-${TAG}-leave`);
R.pause=await G(()=>({open:__game.S.pauseOpen,scr:__game.S.screen})); const t0=await G(()=>__game.S.t); await p.waitForTimeout(700); R.frozen=(await G(()=>__game.S.t))===t0;
await p.click('#pause-go'); await p.waitForTimeout(300); R.afterGo=await G(()=>({open:!!__game.S.pauseOpen,scr:__game.S.screen}));
await G(()=>{__game.S.flames=0;}); const m=await G(()=>{const g=__game,l=g.S.level.mirrors.findIndex(q=>q[3]!=='f'); return g.cellXY(g.S.level.mirrors[l][0],g.S.level.mirrors[l][1]);}); await p.mouse.click(m[0],m[1]); await p.waitForTimeout(600); await shot(`n29-${TAG}-earn`);
R.earn=await p.$('#earn-hint')?true:false; await p.click('#earn-hint'); await p.waitForTimeout(600); R.afterHint=await G(()=>({flames:__game.S.flames,hint:__game.S.hint,open:!!__game.S.earnOpen})); await shot(`n29-${TAG}-hint`);
// window of light: the signs on the glass
await start(mix.indexOf('W')); await shot(`n29-${TAG}-W`);
// the race: no flames in the counter; a run that goes away and comes back waits
await start(mix.indexOf('R')); await p.waitForTimeout(600); await shot(`n29-${TAG}-R`);
await G(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true}); document.dispatchEvent(new Event('visibilitychange'));}); await p.waitForTimeout(300);
R.away=await G(()=>!!__game.S.pauseOpen); await shot(`n29-${TAG}-away`);
await G(()=>{Object.defineProperty(document,'hidden',{value:false,configurable:true}); document.dispatchEvent(new Event('visibilitychange'));}); await p.click('#pause-map'); await p.waitForTimeout(2500); R.afterMap=await G(()=>__game.S.screen); await shot(`n29-${TAG}-map`);
// the story card, the story and its questions
const xy=await G(l=>__game.mapXY(l),LAND); await p.mouse.click(xy[0],xy[1]); await p.waitForTimeout(1500); await shot(`n29-${TAG}-card`);
U=await G(()=>__game.UI); await p.mouse.click(U.watch[0]+36,U.watch[1]+36); await p.waitForTimeout(1500); await shot(`n29-${TAG}-video`);
await D.video(); await p.waitForTimeout(800); await shot(`n29-${TAG}-quiz`);
const wrong=await p.$('.quiz-opt[data-right="0"]'); if(wrong){ await wrong.click(); await p.waitForTimeout(400); await shot(`n29-${TAG}-quiz-wrong`); }
await D.quizAll(); await p.waitForTimeout(800); await shot(`n29-${TAG}-card-after`);
// a win
await start(mix.indexOf('C')); const r=await D.playOne(); await p.waitForTimeout(2300); await shot(`n29-${TAG}-won`);
console.log(JSON.stringify(R)); console.log('errs',JSON.stringify(errs.filter(e=>!/404/.test(e)))); await b.close(); srv.close();
