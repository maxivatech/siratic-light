import {serve,open,newPlayer,begin} from './lib.mjs';
const srv=serve(8701);
const fpsProbe=`(secs)=>new Promise(res=>{let n=0,t0=performance.now();function f(t){n++;if(t-t0<secs*1000)requestAnimationFrame(f);else res(+(n/((t-t0)/1000)).toFixed(1))}requestAnimationFrame(f)})`;
for(const [n,init] of [['with-filter',''],['no-filter',"Object.defineProperty(CanvasRenderingContext2D.prototype,'filter',{get(){return 'none'},set(v){}})"]]){
  const {b,p,G,shot}=await open(8701,{width:1280,height:720},{ytmock:true,init}); await newPlayer(p,8); await p.waitForTimeout(2500);
  const m=await G(()=>{const S=__game.S; return __game.cellXY(S.level.mirrors[0][0],S.level.mirrors[0][1])}); await p.mouse.click(m[0],m[1]); await p.waitForTimeout(1500);
  console.log(n,'fps',await p.evaluate(`(${fpsProbe})(4)`)); await shot('19-mirrors-'+n); await b.close(); }
// offline / service worker
{ const {b,p,ctx,errs,G,shot}=await open(8701,{width:1280,height:720},{q:'?sw=1'});
  await p.waitForTimeout(9000); let rep=await G(()=>window.JOL&&window.JOL.report); for(let i=0;i<20&&!rep;i++){ await p.waitForTimeout(2000); rep=await G(()=>window.JOL&&window.JOL.report);} console.log('sw report',JSON.stringify(rep).slice(0,300));
  console.log('caches',await G(async()=>{const ks=await caches.keys(); const o={}; for(const k of ks){o[k]=(await (await caches.open(k)).keys()).length} return o}));
  const est=await G(()=>navigator.storage.estimate().then(e=>[e.usage,e.quota])); console.log('storage usage MB',(est[0]/1e6).toFixed(1));
  console.log('persisted?',await G(()=>navigator.storage.persisted()));
  await ctx.setOffline(true); await p.reload().catch(e=>console.log('reload err',String(e).slice(0,100))); await p.waitForTimeout(4500); await shot('20-offline-title');
  try{ await begin(p); await p.waitForTimeout(700); await p.fill('#who-name','Off'); await p.click('.who-age[data-a="8"]'); await p.click('#who-start'); await p.waitForTimeout(2500); console.log('offline play',await G(()=>({scr:__game.S.screen,bg:__game.S.L.bgI.ok})));
    await G(()=>{const me=__game.me(),ep=__game.LAND[0].ep; for(let g=0;g<4;g++) me.stars[ep+'-'+g+'-0']=3; __game.S.warm=false;__game.S.screen='story';__game.S.card=0}); await p.waitForTimeout(400); /* since Preview 31 the story opens after four games */ const U=await G(()=>__game.UI); await p.mouse.click(U.watch[0]+60,U.watch[1]+30); await p.waitForTimeout(1200); await shot('20-offline-story'); console.log('offline card',!!(await p.$('#story-offline')));
    await p.click('#video-close'); for(const li of [1,2,3,4]){ await G(li=>{__game.S.screen='play';__game.loadLevel(li,5)},li); await p.waitForTimeout(900);} console.log('offline other land bg ok',await G(()=>__game.S.L.bgI.ok)); }catch(e){console.log('offline flow err',String(e).slice(0,200))}
  console.log('errs',errs.slice(0,5)); await b.close(); }
srv.close();
