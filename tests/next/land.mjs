import {serve,open,newPlayer} from './lib.mjs'; import {driver} from './play.mjs';
const AGE=Number(process.argv[2]||8), MODE=Number(process.argv[3]||0), NLAND=Number(process.argv[4]||1), VPS=(process.env.VP||'1280x720').split('x').map(Number), TAG=process.env.VP||'wide', PORT=8300+AGE+MODE*20+(process.env.VP?100:0);
const srv=serve(PORT); const {b,p,errs,G,shot}=await open(PORT,{width:VPS[0],height:VPS[1]},{ytmock:true,init:'window.__ytDur=6',touch:!!process.env.VP});
const D=await driver(p,G); const out=[]; const T0=Date.now();
await p.waitForTimeout(2500); await shot(`${TAG}-00-title`); await p.waitForTimeout(600); await newPlayer(p,AGE); await shot(`${TAG}-01-warm`);
// warm-up
let r=await D.playOne(); out.push(['warm',r]); await p.waitForTimeout(3600); await p.mouse.click(640,200); await p.waitForTimeout(1200);
for(let land=0;land<NLAND;land++){
  let scr=await G(()=>__game.S.screen);
  if(scr!=='story'){ const xy=await G(l=>__game.mapXY(l),land); await p.mouse.click(xy[0],xy[1]); await p.waitForTimeout(900); }
  const U=await G(()=>__game.UI);
  if(MODE){ await p.mouse.click(U.modes[MODE][0]+40,U.modes[MODE][1]+20); await p.waitForTimeout(300); }
  await p.mouse.click(U.play[0]+60,U.play[1]+30); await p.waitForTimeout(1200);
  for(let g=0;g<7;g++){
    scr=await G(()=>__game.S.screen);
    if(scr==='story'){ // video or quiz gate
      if(await p.$('#video-close')) await D.video();
      await D.quizAll();
      await p.mouse.click(U.play[0]+60,U.play[1]+30); await p.waitForTimeout(1200); scr=await G(()=>__game.S.screen);
    }
    if(scr!=='play'){ out.push(['unexpected',scr]); break; }
    const info=await G(()=>({li:__game.S.li,d:__game.S.d,flames:__game.S.flames}));
    const t1=Date.now(); r=await D.playOne(); out.push([`L${land} g${info.li} d${info.d}`,r,Math.round((Date.now()-t1)/1000)+'s']);
    if(land===0 && g<5) await shot(`${TAG}-11-age${AGE}-won-${r.t}`);
    await p.waitForTimeout(3600); await p.mouse.click(640,200); await p.waitForTimeout(1300);
    if(await G(()=>__game.S.screen)==='memory'){ if(land===0){ await p.waitForTimeout(1500); await shot(`${TAG}-12-age${AGE}-memory`);} await D.memory(); break; }
  }
  await p.waitForTimeout(2500); if(land===0) await shot(`${TAG}-13-age${AGE}-map-after-land`);
  // celebrations
  for(let i=0;i<30;i++){ const c=await G(()=>__game.S.cele?{ph:__game.S.cele.phase}:null); if(!c) break; await p.waitForTimeout(2600); if(i===0) await shot(`${TAG}-13-age${AGE}-place-cele-${land}`); const go=await p.$('#arr-go'); if(go&&await go.isVisible()){ if(land<3||NLAND<4) await shot(`${TAG}-14-age${AGE}-arrival-${land}-${i}`); await go.click(); } else await p.mouse.click(640,360); await p.waitForTimeout(800);}
  { const go=await p.$('#arr-go'); if(go&&await go.isVisible()){ await go.click(); await p.waitForTimeout(500); } } // news of a song that opened along the road 
  out.push(['after land',await G(()=>({scr:__game.S.screen,lead:__game.lead(),places:__game.placesLit(),stars:Object.values(__game.me().stars).reduce((a,b)=>a+b,0)}))]);
}
console.log(JSON.stringify(out)); console.log('errs',errs.filter(e=>!/404/.test(e)),'secs',Math.round((Date.now()-T0)/1000));
console.log('save',await G(()=>localStorage.getItem('carry-the-light-players-v3')));
await b.close(); srv.close();
