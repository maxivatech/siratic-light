// Preview 33: with 26 stories no two story lanterns on the map cover each other and none stands on the picture of a place; pictures of the map near and whole.
import {serve,open,newPlayer} from './lib.mjs';
const srv=serve(8499); const {b,p,G,shot,errs}=await open(8499,{width:1280,height:720},{});
await p.waitForTimeout(2500); await newPlayer(p,8);
const R=await G(()=>{ const L=__game.LAND; let min=1e9, pair=null, room=1e9, order=true; for(let i=0;i<L.length;i++){ room=Math.min(room,L[i].room); if(i&&L[i].rd<L[i-1].rd) order=false; for(let j=i+1;j<L.length;j++){ const d=Math.hypot(L[i].map[0]-L[j].map[0],L[i].map[1]-L[j].map[1]); if(d<min){ min=d; pair=[L[i].no,L[j].no]; } } } return {stories:L.length,closest:Math.round(min*10)/10,pair,leastRoom:Math.round(room*10)/10,order}; });
const set=async n=>{ await G(n=>{ const m=__game.me(), L=__game.LAND; m.warm=true; m.seen=10; ['done','lan','watched'].forEach(k=>{ if(!m[k]) m[k]={}; }); for(let i=0;i<L.length;i++){ const on=i<n; __game.S.done[i]=on; if(on){ m.done[L[i].ep]=true; m.lan[L[i].ep]=true; } } __game.S.cele=null; __game.goMap('quiet'); },n); await p.waitForTimeout(2200); };
for(const n of [3,13,15,18]){ await set(n); await shot(`map33-at-${n}`); }
const Z=await G(()=>__game.ui().ZOOM); await p.mouse.click(Z[0],Z[1]); await p.waitForTimeout(1800); await shot('map33-whole');
R.ok=R.closest>=27&&R.leastRoom>=10&&R.order; R.errs=errs; console.log(JSON.stringify(R)); await b.close(); srv.close();
