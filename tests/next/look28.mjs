// Pictures of Little Light (the walking lantern) in every kind of game, on the story card and on the map.
// usage: [VP=1024x768] node look28.mjs [land] [age]
import {serve,open,newPlayer} from './lib.mjs'; import {driver} from './play.mjs';
const LAND=Number(process.argv[2]||0), AGE=Number(process.argv[3]||9), VPS=(process.env.VP||'1280x720').split('x').map(Number), TAG=(process.env.VP||'wide')+'-L'+LAND, PORT=8600+LAND+(process.env.VP?50:0);
const srv=serve(PORT); const {b,p,errs,G,shot}=await open(PORT,{width:VPS[0],height:VPS[1]},{ytmock:true,init:'window.__ytDur=6',touch:!!process.env.VP,dpr:2});
const D=await driver(p,G);
await p.waitForTimeout(2500); await newPlayer(p,AGE);
const start=async(li)=>{ await G(a=>{const g=window.__game,S=g.S; S.warm=false; S.mode=0; S.screen='play'; g.loadLevel(a.li,a.land);},{li,land:LAND}); await p.waitForTimeout(2600); };
const mix=await G(l=>[0,1,2,3,4].map(i=>window.__game.typeAt(l,i)).join(''),LAND); console.log('land',LAND,'mix',mix);
for(const k of 'MCWPR'){ await start(mix.indexOf(k)); await shot(`ll-${TAG}-${k}-0`);
  if(k==='M'){ const v=await G(()=>{const g=__game; const s=g.cellXY(-0.9,g.S.level.src); const w=g.view(); return [w.left+s[0]*w.s, w.top+(s[1]+w.yo)*w.s, w.s]}); await p.screenshot({path:`shots/ll-${TAG}-M-close.png`, clip:{x:Math.max(0,v[0]-70*v[2]), y:Math.max(0,v[1]-150*v[2]), width:260*v[2], height:250*v[2]}});
    await p.mouse.click(49,(await G(()=>__game.cellXY(-0.9,__game.S.level.src)[1]))-20); await p.waitForTimeout(250); await shot(`ll-${TAG}-M-tapped`); }
  if(k==='P'){ for(let i=0;i<3;i++){ const tp=await G(()=>__game.pathNext()); if(tp) await p.mouse.click(tp[0],tp[1]); await p.waitForTimeout(110); await shot(`ll-${TAG}-P-walk${i}`); await p.waitForTimeout(500);} }
  if(k==='R'){ await p.waitForTimeout(700); await shot(`ll-${TAG}-R-1`); }
  if(k==='C'||k==='W'||k==='M'||k==='P'){ const r=await D.playOne(); await p.waitForTimeout(900); await shot(`ll-${TAG}-${k}-won`); console.log(k,JSON.stringify(r)); }
}
await G(()=>__game.goMap()); await p.waitForTimeout(2500); await shot(`ll-${TAG}-map`);
const xy=await G(l=>__game.mapXY(l),LAND); await p.mouse.click(xy[0],xy[1]); await p.waitForTimeout(1500); await shot(`ll-${TAG}-story`);
console.log('errs',JSON.stringify(errs.filter(e=>!/404/.test(e)))); await b.close(); srv.close();
