// More pictures of Little Light: race the dawn, the lantern game, the ending, the story card.
import {serve,open,newPlayer} from './lib.mjs'; import {driver} from './play.mjs';
const VPS=(process.env.VP||'1280x720').split('x').map(Number), TAG=(process.env.VP||'wide'), PORT=8660+(process.env.VP?50:0);
const srv=serve(PORT); const {b,p,errs,G,shot}=await open(PORT,{width:VPS[0],height:VPS[1]},{ytmock:true,init:'window.__ytDur=6',touch:!!process.env.VP,dpr:2});
const D=await driver(p,G);
await p.waitForTimeout(2500); await newPlayer(p,9);
const start=async(li,land)=>{ await G(a=>{const g=window.__game,S=g.S; S.warm=false; S.mode=0; S.screen='play'; g.loadLevel(a.li,a.land);},{li,land}); await p.waitForTimeout(2200); };
await start(4,0);
for(let i=0;i<40;i++){ const y=await G(()=>__game.raceY()); await p.mouse.click(900,y); await p.waitForTimeout(90); if(i===12) await shot(`ll-${TAG}-R-run1`); if(i===30) await shot(`ll-${TAG}-R-run2`); }
const r=await D.playOne(); console.log('R',JSON.stringify(r)); await p.waitForTimeout(700); await shot(`ll-${TAG}-R-won`);
await G(()=>{ __game.S.land=0; __game.startMemory&&__game.startMemory(); }); await p.waitForTimeout(600);
console.log('screen',await G(()=>__game.S.screen));
await G(()=>__game.goMap()); await p.waitForTimeout(1800);
const xy=await G(()=>__game.mapXY(0)); await p.mouse.click(xy[0],xy[1]); await p.waitForTimeout(1500); await shot(`ll-${TAG}-story`);
await G(()=>__game.startFinale()); await p.waitForTimeout(11000); await shot(`ll-${TAG}-finale`);
console.log('errs',JSON.stringify(errs.filter(e=>!/404/.test(e)))); await b.close(); srv.close();
