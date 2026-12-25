// Preview 30: a picture of each new scene in play (the mirrors game, where the beam must meet the painted lanterns), dark and after the win.
import {serve,open,newPlayer} from './lib.mjs'; import {driver} from './play.mjs';
const srv=serve(8470); const {b,p,errs,G,shot}=await open(8470,{width:1280,height:720},{ytmock:true,init:'window.__ytDur=4'});
await p.waitForTimeout(2500); await newPlayer(p,9); const D=await driver(p,G);
const eps=(process.argv[2]||'1,11,13,14,16,17,18,19,20,21,22').split(',').map(Number), out=[];
for(const ep of eps){
  const land=await G(ep=>__game.LAND.findIndex(l=>l.ep===ep),ep), li=await G(land=>[0,1,2,3].find(i=>__game.typeAt(land,i)==='M'),land);
  await G(a=>{const g=window.__game,S=g.S; S.warm=false; S.mode=0; S.screen='play'; g.loadLevel(a.li,a.land);},{li,land}); await p.waitForTimeout(2400);
  await shot(`scene30-s${ep}-a`); const r=await D.playOne(); await p.waitForTimeout(2600); await shot(`scene30-s${ep}-b`); out.push([ep,land,li,r.won,await G(()=>__game.S.L.bgI.ok&&__game.S.L.litI.ok)]);
  await G(()=>{ __game.S.win=null; __game.goMap('quiet'); __game.S.cele=null; }); await p.waitForTimeout(500);
}
console.log(JSON.stringify(out),'errs',errs.filter(e=>!/404/.test(e))); await b.close(); srv.close();
