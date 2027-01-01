// Preview 41: the five newer kinds of game (join the stars, measure the oil, clear the way, tile pairs, the dark way).
// Every level of every story and every difficulty is made and checked (it can be won, things do not sit on top of each other),
// then each kind is played to the end in the browser at three ages and levels, with pictures. VP=1024x768 for tablet size.
import {serve,open,newPlayer} from './lib.mjs'; import {driver} from './play.mjs';
const VPS=(process.env.VP||'1280x720').split('x').map(Number), TAG=process.env.VP?'tab':'wide', PORT=8477+(process.env.VP?1:0);
const srv=serve(PORT); const {b,p,errs,G,shot}=await open(PORT,{width:VPS[0],height:VPS[1]},{ytmock:true,touch:!!process.env.VP});
const D=await driver(p,G); const R={made:{},played:[],bad:[]};
await p.waitForTimeout(2500); await newPlayer(p,9);
R.kinds=await G(()=>__game.kinds().join(''));
// 1. every level that can be made
R.made=await G(()=>{ const out={T:0,O:0,B:0,F:0,D:0}, bad=[], t0=performance.now(); let slow=0;
  for(const l of __game.LAND) for(let li=0;li<5;li++) for(let d=0;d<5;d++){
    { const t1=performance.now(), lv=__game.make2('T',l.ep,li,d); out.T++; let mn=1e9; lv.stars.forEach((a,i)=>lv.stars.forEach((c,j)=>{ if(i<j) mn=Math.min(mn,Math.hypot(a.x-c.x,a.y-c.y)); }));
      const seq=lv.stars.filter(s=>s.seq>=0).map(s=>s.n), nums=lv.stars.map(s=>s.n); if(mn<62||new Set(nums).size!==nums.length||nums.some(n=>n<1)||seq.length!==lv.n||lv.stars.some(s=>s.x<200||s.x>1230||s.y<105||s.y>600)) bad.push(['T',l.ep,li,d,Math.round(mn),nums.join(' ')]); slow=Math.max(slow,performance.now()-t1); }
    { const lv=__game.make2('O',l.ep,li,d), pl=__game.oilPlan(lv.caps,[lv.caps[0],0,0],lv.goal); out.O++; if(!pl||pl[1]!==lv.opar||pl[1]<1) bad.push(['O',l.ep,li,d,lv]); }
    { const t1=performance.now(), lv=__game.make2('B',l.ep,li,d), sol=__game.slideSolve(lv,lv.pos0,200000); out.B++; if(!sol||sol.n!==lv.spar||sol.n<1) bad.push(['B',l.ep,li,d,sol&&sol.n,lv.spar]); slow=Math.max(slow,performance.now()-t1); }
    { const lv=__game.make2('F',l.ep,li,d), c={}; lv.faces.forEach(f=>c[f]=(c[f]||0)+1); out.F++; if(Object.values(c).some(n=>n!==2)||lv.faces.length!==lv.gc*lv.gr) bad.push(['F',l.ep,li,d]); }
    { const lv=__game.make2('D',l.ep,li,d), ds=__game.mazeDist(lv,lv.start); out.D++; if(ds.some(x=>x<0)||lv.lan.some(c=>c===lv.start)||new Set(lv.lan).size!==lv.lan.length||lv.opt<4) bad.push(['D',l.ep,li,d,lv.opt]); }
  }
  return {out,bad:bad.slice(0,12),nbad:bad.length,slowestMs:Math.round(slow),totalMs:Math.round(performance.now()-t0)}; });
if(R.made.nbad) R.bad.push('levels: '+JSON.stringify(R.made.bad));
// spread of how hard the levels are
R.hard=await G(()=>{ const o={}; for(const t of ['O','B']) { o[t]=[]; for(let d=0;d<5;d++){ let s=0,n=0,mx=0,mn=99; for(const l of __game.LAND) for(let li=0;li<5;li++){ const lv=__game.make2(t,l.ep,li,d), v=t==='O'?lv.opar:lv.spar; s+=v;n++;mx=Math.max(mx,v);mn=Math.min(mn,v);} o[t].push([mn,+(s/n).toFixed(1),mx]); } } return o; });
// 2. play each kind to the end
await G(()=>{ __game.me().warm=true; __game.S.warm=false; });
const where={}; for(let land=0;land<8;land++) for(let li=0;li<5;li++){ const t=await G(a=>__game.typeAt(a[0],a[1]),[land,li]); if('TOBFD'.includes(t)&&!where[t]) where[t]=[land,li]; }
for(const [age,mode] of [[6,0],[9,1],[12,2]]) for(const t of 'TOBFD'){
  await G(a=>{ const S=__game.S; __game.me().age=a[0]; S.mode=a[1]; S.tryM=null; S.warm=false; S.screen='play'; __game.loadLevel(a[3],a[2]); },[age,mode,where[t][0],where[t][1]]);
  await p.waitForTimeout(t==='F'?4200:t==='D'?900:700); if(age!==6||t!=='D') await shot(`k41-${TAG}-${t}-age${age}-start`);
  if(t==='D'){ await p.waitForTimeout(300); if(age===6) await shot(`k41-${TAG}-D-age6-start`); await p.waitForTimeout(6200); await shot(`k41-${TAG}-D-age${age}-dark`); }
  const info=await G(()=>({type:__game.S.type,d:__game.S.d,flames:__game.S.flames,msg:__game.S.msg}));
  let half=false; const t1=Date.now(); const r=await D.playOne(); await p.waitForTimeout(700); await shot(`k41-${TAG}-${t}-age${age}-won0`); await p.waitForTimeout(2600); await shot(`k41-${TAG}-${t}-age${age}-won`);
  R.played.push({t,age,mode,d:info.d,won:r.won,taps:r.n,stars:r.stars,flames0:info.flames,msg:info.msg,secs:Math.round((Date.now()-t1)/1000)});
  if(!r.won||info.type!==t) R.bad.push('not won: '+t+' age '+age); if(r.stars!==3) R.bad.push('the best play did not earn three stars: '+t+' age '+age+' ('+r.stars+')');
}
// 3. wrong taps, hints and running out of flames do what they should
await G(a=>{ const S=__game.S; __game.me().age=9; S.mode=0; S.screen='play'; __game.loadLevel(a[1],a[0]); },where.T); await p.waitForTimeout(500);
{ const q=await G(()=>{ const lv=__game.S.level; const s=lv.stars[3]; return [s.x,s.y]; }); const f0=await G(()=>__game.S.flames); await p.mouse.click(q[0],q[1]); await p.waitForTimeout(300); const f1=await G(()=>({f:__game.S.flames,w:__game.S.sq.wrong,msg:__game.S.msg})); R.wrongStar={before:f0,after:f1}; if(f1.f!==f0-1||f1.w!==1) R.bad.push('a wrong star did not cost a flame');
  const H=await G(()=>__game.ui().BTN.hint); await p.mouse.click(H[0],H[1]); await p.waitForTimeout(400); R.hintT=await G(()=>({hint:__game.S.hint,msg:__game.S.msg})); await shot(`k41-${TAG}-T-hint`);
  for(let i=0;i<6;i++){ await p.mouse.click(q[0],q[1]); await p.waitForTimeout(250); } R.earn=await G(()=>!!__game.S.earnOpen); if(!R.earn) R.bad.push('no number question when the flames ran out'); await shot(`k41-${TAG}-T-earn`); await D.earn(); await p.waitForTimeout(400); }
for(const t of 'OBFD'){ await G(a=>{ const S=__game.S; S.screen='play'; __game.loadLevel(a[1],a[0]); },where[t]); await p.waitForTimeout(t==='F'?3200:t==='D'?6500:500); const H=await G(()=>__game.ui().BTN.hint); await p.mouse.click(H[0],H[1]); await p.waitForTimeout(600); await shot(`k41-${TAG}-${t}-hint`); R['hint'+t]=await G(()=>__game.S.msg); }
// dragging a crate or a carpet with the finger
await G(a=>{ const S=__game.S; S.screen='play'; __game.loadLevel(a[1],a[0]); },where.B); await p.waitForTimeout(400);
{ const q=await G(()=>__game.next2()); const v=await G(()=>__game.view()); const m=(x,y)=>[v.left+x*v.s, v.top+(y+v.yo)*v.s]; const a=m(q[0][0],q[0][1]), c=m(q[1][0],q[1][1]); const before=await G(()=>__game.S.bq.pos.join(',')); await p.mouse.move(q[0][0],q[0][1]); await p.mouse.down(); for(let i=1;i<=6;i++){ await p.mouse.move(q[0][0]+(q[1][0]-q[0][0])*i/6, q[0][1]+(q[1][1]-q[0][1])*i/6); await p.waitForTimeout(30);} await p.mouse.up(); await p.waitForTimeout(300); const after=await G(()=>__game.S.bq.pos.join(',')); R.drag={before,after}; if(before===after) R.bad.push('dragging did not slide the piece'); }
// the story card shows the signs of the new kinds
await G(()=>__game.goMap()); await p.waitForTimeout(800); { const xy=await G(()=>__game.mapXY(0)); await p.mouse.click(xy[0],xy[1]); await p.waitForTimeout(900); await shot(`k41-${TAG}-card`); }
R.card=await G(()=>({screen:__game.S.screen,kinds:[0,1,2,3,4].map(i=>__game.typeAt(__game.S.card,i)).join('')})); if(R.card.screen!=='story') R.bad.push('the story card did not open');
R.errs=errs.filter(e=>!/404/.test(e)); if(R.errs.length) R.bad.push('script errors: '+R.errs.slice(0,3).join(' | '));
console.log(JSON.stringify(R,null,1)); console.log(R.bad.length?'kinds41 FAILED':'kinds41 passed');
await b.close(); srv.close();
