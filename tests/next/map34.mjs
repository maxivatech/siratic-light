// Preview 34: the stories stand in the order of the channel, eleven to a road. No two story lanterns on the map cover each other, none stands on a place,
// a place lights only when its road is full, and where the stories end a sign says that more are coming (pictures of the map near and whole).
import {serve,open,newPlayer} from './lib.mjs';
const srv=serve(8498); const {b,p,G,shot,errs}=await open(8498,{width:1280,height:720},{});
await p.waitForTimeout(2500); await newPlayer(p,8);
const R=await G(()=>{ const L=__game.LAND, P=__game.PLACE; let min=1e9, pair=null, room=1e9, order=true; for(let i=0;i<L.length;i++){ room=Math.min(room,L[i].room); if(i&&L[i].rd<L[i-1].rd) order=false; for(let j=i+1;j<L.length;j++){ const d=Math.hypot(L[i].map[0]-L[j].map[0],L[i].map[1]-L[j].map[1]); if(d<min){ min=d; pair=[L[i].no,L[j].no]; } } }
  return {stories:L.length,closest:Math.round(min*10)/10,pair,leastRoom:Math.round(room*10)/10,order,eps:L.map(l=>l.ep),nos:L.map(l=>l.no),roads:P.map(q=>q.n),full:P.map(q=>!!q.full)}; });
const set=async n=>{ await G(n=>{ const m=__game.me(), L=__game.LAND; m.warm=true; m.seen=10; ['done','lan','watched'].forEach(k=>{ if(!m[k]) m[k]={}; }); for(let i=0;i<L.length;i++){ const on=i<n; __game.S.done[i]=on; if(on){ m.done[L[i].ep]=true; m.lan[L[i].ep]=true; } else { delete m.done[L[i].ep]; } } __game.S.cele=null; __game.goMap('quiet'); },n); await p.waitForTimeout(2200); };
R.lit={}; for(const n of [0,5,11,17,22,26]){ await set(n); R.lit[n]=await G(()=>[__game.placesLit(),__game.badges(),__game.S.screen]); await shot(`map34-at-${n}`); }
R.soon=await G(()=>!!__game.S.soonBox);
const Z=await G(()=>__game.ui().ZOOM); await p.mouse.click(Z[0],Z[1]); await p.waitForTimeout(1800); await shot('map34-whole');
const inOrder=R.eps.every((e,i)=>!i||e>R.eps[i-1])&&R.nos.every((n,i)=>n===i+1);
R.ok=R.closest>=27&&R.leastRoom>=10&&R.order&&inOrder&&R.roads[0]===11&&R.roads[1]===11&&R.full[0]&&R.full[1]&&!R.full[2]&&R.lit[11][0]===1&&R.lit[22][0]===2&&R.lit[26][0]===2&&R.lit[26][2]==='map'&&R.soon;
R.errs=errs; console.log(JSON.stringify(R)); await b.close(); srv.close();
