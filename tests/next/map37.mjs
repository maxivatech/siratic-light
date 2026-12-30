// Preview 37: the whole journey shows the ten places, each name with the lanterns of its road ("3 of 11"), and no story lanterns.
// A road opens on a close-up of its own with its story lanterns. Checks: the stories stand in the order of the channel, eleven to a road;
// no two lanterns of a road cover each other and the label of the waiting story covers none; no two names on the whole journey cover each other;
// a name opens its road, a road without stories does not open; the roads before and after can be stepped to; a lantern opens its story. (VP=1024x768 for tablet size)
import {serve,open,newPlayer} from './lib.mjs';
const vp=(process.env.VP||'1280x720').split('x').map(Number), TAG='map37-'+vp.join('x');
const srv=serve(8498); const {b,p,G,shot,errs}=await open(8498,{width:vp[0],height:vp[1]},{});
await p.waitForTimeout(2500); await newPlayer(p,8);
const R=await G(()=>{ const L=__game.LAND, P=__game.PLACE; return {stories:L.length,eps:L.map(l=>l.ep),nos:L.map(l=>l.no),order:L.every((l,i)=>!i||l.rd>L[i-1].rd),roads:P.map(q=>q.n),full:P.map(q=>!!q.full)}; });
const set=async n=>{ await G(n=>{ const m=__game.me(), L=__game.LAND; m.warm=true; m.seen=10; ['done','lan','watched'].forEach(k=>{ if(!m[k]) m[k]={}; }); for(let i=0;i<L.length;i++){ const on=i<n; __game.S.done[i]=on; if(on){ m.done[L[i].ep]=true; m.lan[L[i].ep]=true; } else { delete m.done[L[i].ep]; } } __game.S.cele=null; __game.goMap('quiet'); __game.openRoad(__game.roadNow()); },n); await p.waitForTimeout(1500); };
const road=()=>G(()=>{ const S=__game.S, L=__game.LAND, v=__game.view(), W=1280, H=v.vh, pts=[]; L.forEach((l,i)=>{ const q=__game.stopXY(i); if(q) pts.push([l.no,q[0],q[1]]); });
  let min=1e9; for(let i=0;i<pts.length;i++) for(let j=i+1;j<pts.length;j++) min=Math.min(min,Math.hypot(pts[i][1]-pts[j][1],pts[i][2]-pts[j][2]));
  const inside=pts.every(q=>q[1]>40&&q[1]<W-40&&q[2]>110&&q[2]<H-70), lb=S.labelBox, cur=S.done.indexOf(false)+1;
  const covers=lb?pts.filter(q=>q[0]!==cur&&q[1]>lb[0]-27&&q[1]<lb[0]+lb[2]+27&&q[2]>lb[1]-27&&q[2]<lb[1]+lb[3]+27).map(q=>q[0]):[];
  return {view:S.view,road:S.road,n:pts.length,closest:Math.round(min),inside,label:!!lb,labelIn:!lb||(lb[0]>=0&&lb[0]+lb[2]<=W&&lb[1]>=100&&lb[1]+lb[3]<=H-60),covers,lit:[__game.placesLit(),__game.badges()],soon:!!S.soonBox}; });
R.at={}; for(let n=0;n<=29;n++){ await set(n); R.at[n]=await road(); if([0,5,7,10,11,17,21,22,24,26,29].includes(n)) await shot(`${TAG}-road-at-${n}`); }
// the whole journey
const Z=await G(()=>__game.ui().ZOOM); await p.mouse.click(Z[0],Z[1]); await p.waitForTimeout(1500); await shot(`${TAG}-whole-at-29`);
R.whole=await G(()=>{ const S=__game.S, bs=__game.ui().roads, v=__game.view(), over=[]; for(let i=0;i<bs.length;i++) for(let j=i+1;j<bs.length;j++){ const a=bs[i], c=bs[j]; if(a[0]<c[0]+c[2]&&c[0]<a[0]+a[2]&&a[1]<c[1]+c[3]&&c[1]<a[1]+a[3]) over.push([i,j]); }
  return {view:S.view,over,inside:bs.every(q=>q[0]>=4&&q[0]+q[2]<=1276&&q[1]>=4&&q[1]+q[3]<=v.vh-4),small:bs.filter(q=>q[3]<44).length,soon:!!S.soonBox}; });
const tapRoad=async k=>{ const q=await G(k=>__game.ui().roads[k],k); await p.mouse.click(q[0]+q[2]/2,q[1]+q[3]/2); await p.waitForTimeout(700); return G(()=>[__game.S.view,__game.S.road,__game.S.mapMsg]); };
R.closed=await tapRoad(5);                      // a road whose stories are still to come does not open
R.opened=await tapRoad(0); await shot(`${TAG}-road-0-done`);
let nb=await G(()=>__game.ui().next); await p.mouse.click(nb[0]+nb[2]/2,nb[1]+nb[3]/2); await p.waitForTimeout(600); R.stepNext=await G(()=>__game.S.road);
nb=await G(()=>__game.ui().prev); await p.mouse.click(nb[0]+nb[2]/2,nb[1]+nb[3]/2); await p.waitForTimeout(600); R.stepPrev=await G(()=>__game.S.road);
// a waiting story opens from its lantern and from its label; a locked one says so; a place is never tappable
await set(12); await p.mouse.click(Z[0],Z[1]); await p.waitForTimeout(900); await shot(`${TAG}-whole-at-12`);
const pic=await G(()=>{ const q=__game.PLACE[1], z=__game.CAM.z, c=__game.CAM; return [(q.x-c.x)*z+640,(q.y-c.y)*z+__game.view().vh/2-12]; }); await p.mouse.click(pic[0],pic[1]); await p.waitForTimeout(500); R.picture=await G(()=>[__game.S.view,__game.S.screen]);
await p.mouse.click(Z[0],Z[1]); await p.waitForTimeout(900); R.back=await G(()=>[__game.S.view,__game.S.road]);
let xy=await G(()=>__game.mapXY(14)); await p.mouse.click(xy[0],xy[1]); await p.waitForTimeout(700); R.locked=await G(()=>({tip:__game.S.lockTip&&__game.S.lockTip.i,scr:__game.S.screen})); await shot(`${TAG}-locked`);
const lb=await G(()=>__game.ui().label); await p.mouse.click(lb[0]+lb[2]-30,lb[1]+lb[3]/2); await p.waitForTimeout(900); R.byLabel=await G(()=>[__game.S.screen,__game.S.card]);
await G(()=>__game.goMap('quiet')); await p.waitForTimeout(700); R.quiet=await G(()=>[__game.S.view,__game.S.road]);
xy=await G(()=>__game.mapXY(3)); await p.mouse.click(xy[0],xy[1]); await p.waitForTimeout(900); R.byLantern=await G(()=>[__game.S.screen,__game.S.card,__game.S.road]);
const A=R.at, inOrder=R.eps.every((e,i)=>!i||e>R.eps[i-1])&&R.nos.every((n,i)=>n===i+1), roadsOk=Object.keys(A).every(n=>A[n].view==='near'&&A[n].inside&&A[n].closest>=64&&A[n].labelIn&&!A[n].covers.length);
R.ok=inOrder&&R.order&&R.roads[0]===11&&R.roads[1]===11&&R.full[0]&&R.full[1]&&!R.full[2]&&roadsOk
  &&A[0].road===0&&A[10].road===0&&A[11].road===1&&A[22].road===2&&A[29].road===2&&A[11].lit[0]===1&&A[22].lit[0]===2&&A[29].lit[0]===2&&A[29].soon&&!A[29].label&&A[24].label&&A[0].n===11&&A[22].n===7
  &&R.whole.view==='all'&&!R.whole.over.length&&R.whole.inside&&!R.whole.small&&R.whole.soon
  &&R.closed[0]==='all'&&!!R.closed[2]&&R.opened[0]==='near'&&R.opened[1]===0&&R.stepNext===1&&R.stepPrev===0
  &&R.picture[0]==='all'&&R.picture[1]==='map'&&R.back[0]==='near'&&R.back[1]===1&&R.locked.tip===14&&R.locked.scr==='map'&&R.byLabel[0]==='story'&&R.byLabel[1]===12&&R.quiet[0]==='near'&&R.quiet[1]===1&&R.byLantern[0]==='story'&&R.byLantern[1]===3;
R.errs=errs; console.log(JSON.stringify(R)); await b.close(); srv.close(); if(!R.ok||errs.length) process.exitCode=1;
