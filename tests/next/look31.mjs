// Preview 31: the story comes after four games; every level is open; after a win the child chooses "Next game" or "Try it harder".
import {serve,open,newPlayer} from './lib.mjs'; import {driver} from './play.mjs';
const VPS=(process.env.VP||'1280x720').split('x').map(Number), TAG='p31-'+(process.env.VP||'wide');
const srv=serve(8480); const {b,p,errs,G,shot}=await open(8480,{width:VPS[0],height:VPS[1]},{ytmock:true,init:'window.__ytDur=4',touch:!!process.env.VP});
const R={}; await p.waitForTimeout(2500); await newPlayer(p,8); const D=await driver(p,G);
await D.playOne(); await p.waitForTimeout(3200); await shot(`${TAG}-00-hello-win`); R.helloBtn=await G(()=>__game.S.winBtn&&{next:!!__game.S.winBtn.next,harder:!!__game.S.winBtn.harder});
await p.mouse.click(640,200); await p.waitForTimeout(1500);
// the map: numbers run 1, 2, 3 along the road; a locked story wears a padlock and says what to do first
{ const B=await G(()=>__game.UI.back); await p.mouse.click(B[0]+B[2]/2,B[1]+B[3]/2); } await p.waitForTimeout(2500); R.numbers=await G(()=>__game.LAND.map(l=>l.no).join(',')); await shot(`${TAG}-00b-map-locks`);
const lk=await G(()=>__game.mapXY(3)); await p.mouse.click(lk[0],lk[1]); await p.waitForTimeout(900); R.lockTip=await G(()=>({tip:__game.S.lockTip&&__game.S.lockTip.i,msg:__game.S.mapMsg,scr:__game.S.screen})); await shot(`${TAG}-00c-locked-tap`);
// open the first story
const xy=await G(()=>__game.mapXY(0)); await p.mouse.click(xy[0],xy[1]); await p.waitForTimeout(1200); await shot(`${TAG}-01-card-start`);
const U=await G(()=>__game.UI); R.steps=await G(()=>__game.S.screen);
// Hard is open from the start: tap it, then back to Easy
await p.mouse.click(U.modes[2][0]+40,U.modes[2][1]+20); await p.waitForTimeout(500); R.hardOpen=await G(()=>__game.S.mode===2); await shot(`${TAG}-02-card-hard`);
await p.mouse.click(U.modes[0][0]+40,U.modes[0][1]+20); await p.waitForTimeout(400);
await p.mouse.click(U.play[0]+60,U.play[1]+30); await p.waitForTimeout(1500);
const st=()=>G(()=>({scr:__game.S.screen,li:__game.S.li,d:__game.S.d,mode:__game.S.mode,tryM:__game.S.tryM==null?null:__game.S.tryM,won:__game.S.won}));
const clickBtn=async k=>{ const w=await G(()=>__game.S.winBtn); const q=w[k]; await p.mouse.click(q[0]+q[2]/2,q[1]+q[3]/2); await p.waitForTimeout(1600); };
R.log=[];
// game 1 on Easy, then harder (Medium), then harder (Hard), then on
let r=await D.playOne(); await p.waitForTimeout(3200); await shot(`${TAG}-03-win-easy`); R.log.push(['g1 easy',r.won,await st()]);
await clickBtn('harder'); R.log.push(['after harder',await st()]); await shot(`${TAG}-04-medium-play`);
r=await D.playOne(); await p.waitForTimeout(3200); R.log.push(['g1 medium',r.won,await st()]);
await clickBtn('harder'); R.log.push(['after harder 2',await st()]);
r=await D.playOne(); await p.waitForTimeout(3200); await shot(`${TAG}-05-win-hard`); R.log.push(['g1 hard',r.won,await st(),await G(()=>!!__game.S.winBtn.harder)]);
await clickBtn('next'); R.log.push(['after next',await st()]);
// games 2, 3, 4 on Easy: the story must come only after game 4
for(let g=2;g<=4;g++){ r=await D.playOne(); await p.waitForTimeout(3200); await clickBtn('next'); R.log.push([`g${g}`,r.won,await st(),!!(await p.$('#video-close'))]); }
await shot(`${TAG}-06-story-after-4`);
if(await p.$('#video-close')) await D.video(); await p.waitForTimeout(600); await shot(`${TAG}-07-card-after-story`); await D.quizAll(); await p.waitForTimeout(600); await shot(`${TAG}-08-card-before-last`);
await p.mouse.click(U.play[0]+60,U.play[1]+30); await p.waitForTimeout(1500); R.log.push(['last game',await st()]);
r=await D.playOne(); await p.waitForTimeout(3200); await shot(`${TAG}-09-win-last`); R.log.push(['g5',r.won,await st()]);
await clickBtn('next'); R.afterLast=await G(()=>__game.S.screen); if(R.afterLast==='memory') await D.memory(); await p.waitForTimeout(3000);
for(let i=0;i<12;i++){ const c=await G(()=>!!__game.S.cele); if(!c) break; await p.waitForTimeout(2600); const go=await p.$('#arr-go'); if(go&&await go.isVisible()) await go.click(); else await p.mouse.click(640,360); await p.waitForTimeout(800); }
R.stars=await G(()=>{ const m=__game.me(); return Object.keys(m.stars).filter(k=>/^5-/.test(k)).sort(); });
// the card again: level stars under each game, "Play again"
const xy2=await G(()=>__game.mapXY(0)); await p.mouse.click(xy2[0],xy2[1]); await p.waitForTimeout(1200); await shot(`${TAG}-10-card-done`);
R.errs=errs.filter(e=>!/404/.test(e)); R.e404=errs.filter(e=>/404/.test(e));
console.log(JSON.stringify(R,null,1)); await b.close(); srv.close();
