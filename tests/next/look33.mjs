// Preview 33: the five new stories are in the game (26 in all), a draft question page opens for each, and on a large computer screen the cards grow with the picture.
import {serve,open,newPlayer} from './lib.mjs';
const srv=serve(8475); const R={};
// 1. the new stories, on a wide screen
{ const {b,p,errs,G,shot}=await open(8475,{width:1280,height:720},{ytmock:true,init:'window.__ytDur=4'});
  await p.waitForTimeout(2500); await newPlayer(p,9);
  R.stories=await G(()=>__game.LAND.length); R.numbers=await G(()=>__game.LAND.map(l=>l.no).join(',')===Array.from({length:__game.LAND.length},(_,i)=>i+1).join(','));
  R.order=await G(()=>__game.LAND.map(l=>l.ep).join(' '));
  R.puzzles=await G(()=>__game.LAND.every(l=>l.p>=0&&LANDS[l.p].id==='s'+l.ep&&LANDS[l.p].tiers.length===5));
  R.newOnes=await G(()=>[24,25,26,27,29,30,31,32].map(e=>{ const l=__game.LAND.find(x=>x.ep===e); return [e,l.no,l.hook,QUIZ[e].length,!!VOX[l.hook],!!VOX[l.done],QUIZ[e].every(q=>!!VOX[q.q])]; }));
  R.noName=await G(()=>[24,25,26,27,29,30,31,32].every(e=>{ const l=__game.LAND.find(x=>x.ep===e); return !/Allah|God|Prophet|Imam|pbuh/i.test(l.hook+' '+l.name+' '+l.done+' '+QUIZ[e].map(q=>q.a.join(' ')).join(' ')); }));
  R.left=await G(()=>[15,23,28].every(e=>!__game.LAND.some(l=>l.ep===e)));
  R.faith=await G(()=>{ const k=7, P=__game.PLACE?__game.PLACE[k]:null; return P?[P.n,P.need]:null; });
  R.errs1=errs.filter(e=>!/404/.test(e)); await b.close(); }
// 2. a very large window (the owner's monitor): the "who is playing" card and the arrival page keep their share of the screen
for(const vp of [[3384,1393],[1920,1080],[1280,720],[1024,768]]){
  const {b,p,errs,G,shot}=await open(8475,{width:vp[0],height:vp[1]},{ytmock:true,init:'window.__ytDur=4'});
  await p.waitForTimeout(2500); await newPlayer(p,9);
  await G(()=>{ const m=__game.me(); m.warm=true; __game.goMap('quiet'); }); await p.waitForTimeout(1200);
  const W=await G(()=>__game.ui().who); await p.mouse.click(W[0]+W[2]/2,W[1]+W[3]/2); await p.waitForTimeout(700);
  const box=async s=>p.$eval(s,e=>{ while(e.id!=='game'&&getComputedStyle(e).position!=='fixed') e=e.parentNode; const r=e.getBoundingClientRect(); return [Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)]; });
  const who=await box('.who-player'), cv=await box('#game');
  await shot(`look33-who-${vp[0]}`);
  await p.click('.who-player'); await p.waitForTimeout(1200);
  await G(()=>__game.showArrival(0,function(){})); await p.waitForTimeout(900); const arr=await box('#arr-go'); await shot(`look33-arr-${vp[0]}`);
  const inside=r=>r[0]>=0&&r[1]>=0&&r[0]+r[2]<=vp[0]+1&&r[1]+r[3]<=vp[1]+1;
  R['vp'+vp[0]]={who,arr,cv,share:Math.round(100*who[2]/cv[2]),inside:inside(who)&&inside(arr),errs:errs.filter(e=>!/404/.test(e))};
  await b.close(); }
console.log(JSON.stringify(R,null,1)); srv.close();
