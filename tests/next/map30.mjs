import {serve,open,newPlayer} from './lib.mjs';
const srv=serve(8498); const {b,p,G,shot,errs}=await open(8498,{width:1280,height:720},{});
await p.waitForTimeout(2500); await newPlayer(p,8);
const set=async n=>{ await G(n=>{ const m=__game.me(), L=__game.LAND; m.warm=true; m.seen=10; ['done','lan','watched'].forEach(k=>{ if(!m[k]) m[k]={}; }); for(let i=0;i<L.length;i++){ const on=i<n; __game.S.done[i]=on; if(on){ m.done[L[i].ep]=true; m.lan[L[i].ep]=true; } } __game.S.cele=null; __game.goMap('quiet'); },n); await p.waitForTimeout(2200); };
for(const n of [9,12,20]){ await set(n); await shot(`map30-at-${n}`); }
const Z=await G(()=>__game.ui().ZOOM); await p.mouse.click(Z[0],Z[1]); await p.waitForTimeout(1800); await shot('map30-whole');
console.log(errs); await b.close(); srv.close();
