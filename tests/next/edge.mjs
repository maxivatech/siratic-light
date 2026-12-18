import {serve,open,newPlayer,begin} from './lib.mjs'; import {driver} from './play.mjs';
const V=(process.env.VP||'1280x720').split('x').map(Number), VPO={width:V[0],height:V[1]}, PORT=8401+(process.env.VP?1:0); const srv=serve(PORT); const R={};
// --- C: out of flames in mirrors, earn overlay
{ const {b,p,errs,G,shot}=await open(PORT,VPO,{ytmock:true}); await newPlayer(p,8);
  const m=await G(()=>{const S=__game.S; return __game.cellXY(S.level.mirrors[0][0],S.level.mirrors[0][1])});
  for(let i=0;i<8;i++){ await p.mouse.click(m[0],m[1]); await p.waitForTimeout(250);} await p.waitForTimeout(600);
  R.earnOpen=await G(()=>({earn:__game.S.earnOpen,flames:__game.S.flames,won:__game.S.won})); await shot('14-earn-math');
  if(R.earnOpen.earn){ await p.click('.earn-opt[data-right="0"]'); await p.waitForTimeout(500); await shot('14-earn-wrong'); await p.click('.earn-opt[data-right="1"]'); await p.waitForTimeout(500); R.afterEarn=await G(()=>({flames:__game.S.flames,refills:__game.S.refills})); }
  // sound toggle then reload: persisted?
  const B=(await G(()=>__game.ui().BTN)).sound; await p.mouse.click(B[0],B[1]); R.soundOff=await G(()=>__game.S.sound);
  // rapid random tapping 300 taps
  for(let i=0;i<300;i++){ await p.mouse.click(20+Math.random()*1240,20+Math.random()*680); } await p.waitForTimeout(500);
  R.afterRapid=await G(()=>({scr:__game.S.screen,type:__game.S.type})); R.errsRapid=errs.filter(e=>!/404/.test(e));
  await p.reload(); await p.waitForTimeout(4000); R.afterReload=await G(()=>({scr:__game.S.screen,sound:__game.S.sound})); await shot('15-after-reload-title');
  await begin(p); await p.waitForTimeout(700); await shot('15-who-returning');
  await p.click('.who-player'); await p.waitForTimeout(2500); R.returning=await G(()=>({scr:__game.S.screen,warm:__game.S.warm,type:__game.S.type})); await shot('15-returning-lands-on');
  // manage players gate
  await G(()=>__game.goMap('quiet')); await p.waitForTimeout(500);
  await b.close(); }
// --- B: race, do nothing
{ const {b,p,errs,G,shot}=await open(PORT,VPO,{ytmock:true}); await newPlayer(p,8); await G(()=>{__game.me().warm=true; __game.S.warm=false; __game.S.screen='play'; __game.loadLevel(4,0)});
  const log=[]; for(let i=0;i<70;i++){ await p.waitForTimeout(500); const s=await G(()=>({pos:+__game.S.rc.pos.toFixed(1),fl:__game.S.flames,earn:!!__game.S.earnOpen,fail:!!__game.S.rc.failT,need:__game.S.rc.need,got:__game.S.rc.got,tries:__game.S.rc.tries,won:__game.S.won})); if(!log.length||JSON.stringify(s.earn+''+s.fail+s.tries+s.won)!==log[log.length-1].k){ s.k=JSON.stringify(s.earn+''+s.fail+s.tries+s.won); log.push(s); if(s.earn) {await shot('16-race-earn-interrupt'); await p.click('.earn-opt[data-right="1"]');} if(s.fail) await shot('16-race-fail'); } }
  R.raceIdle=log; R.errsRace=errs.filter(e=>!/404/.test(e)); await b.close(); }
// --- G: corrupted storage
for(const [name,val] of [['badjson','{oops'],['toomany',JSON.stringify({players:Array.from({length:9},(_,i)=>({name:'P'+i,age:5+i})),last:8})],['oddfields','{"players":[{"name":7,"age":8,"stars":{"a":"x","1-0-0":3},"watched":[1],"quiz":"no","clear":5}],"last":"z"}'],['nullplayer','{"players":[null],"last":0}'],['weird','{"players":[{"name":"<img src=x onerror=window.__xss=1>","age":"abc"}],"last":0}'],['huge','{"players":[{"name":"A","age":8,"done":[true,false],"stars":null}],"last":0}']]){
  const {b,p,errs,G,shot}=await open(PORT,VPO,{ytmock:true,init:`try{localStorage.setItem('carry-the-light-players-v3',${JSON.stringify(val)})}catch(e){}`});
  await p.waitForTimeout(3500); await begin(p); await p.waitForTimeout(700); const btn=await p.$('.who-player'); let res={players:!!btn};
  if(btn){ try{ await btn.click({timeout:3000}); await p.waitForTimeout(2000); res.after=await G(()=>({scr:__game.S.screen,xss:window.__xss||0})); }catch(e){res.clickErr=String(e).slice(0,80);} if(name==='weird') await shot('17-weird-player'); }
  res.errs=errs.filter(e=>!/404/.test(e)).slice(0,3); R['storage_'+name]=res; await b.close(); }
{ const good=JSON.stringify({players:[{name:'Zahra',age:9,done:{'1':true},stars:{'1-0-0':3,'w1':1}}],last:0});
  const {b,p,errs,G}=await open(PORT,VPO,{ytmock:true,init:`try{localStorage.setItem('carry-the-light-players-v3','{oops');localStorage.setItem('carry-the-light-players-v3-backup',${JSON.stringify(good)})}catch(e){}`});
  await p.waitForTimeout(3500); await begin(p); await p.waitForTimeout(700); R.backupRestored=await G(()=>({names:[...document.querySelectorAll('.who-player')].map(x=>x.textContent), main:localStorage.getItem('carry-the-light-players-v3').slice(0,60)})); R.backupErrs=errs.filter(e=>!/404/.test(e)); await b.close(); }
// --- H: storage blocked
{ const {b,p,errs,G}=await open(PORT,VPO,{ytmock:true,init:`Object.defineProperty(window,'localStorage',{get(){throw new Error('denied')}})`});
  try{ await newPlayer(p,9); R.noStorage=await G(()=>({scr:__game.S.screen})); }catch(e){R.noStorage=String(e).slice(0,100)} R.noStorageErrs=errs.filter(e=>!/404/.test(e)).slice(0,3); await b.close(); }
// --- J: six players + name edge
{ const {b,p,errs,G,shot}=await open(PORT,VPO,{ytmock:true});
  await p.waitForTimeout(3500); await begin(p); await p.waitForTimeout(600);
  for(let i=0;i<6;i++){ const nw=await p.$('#who-new'); if(nw){ await nw.click(); await p.waitForTimeout(250); } await p.fill('#who-name',['😀😀😀😀😀😀😀😀','Muhammad Ali Reza Long','  ','<b>x</b>','A','سامی'][i]); await p.click('.who-age[data-a="7"]'); const dis=await p.$eval('#who-start',e=>e.disabled); if(!dis){ await p.click('#who-start'); await p.waitForTimeout(900); await G(()=>{__game.S.warm=false;}); await p.evaluate(()=>{}); await G(()=>__game.goMap('quiet')); await p.waitForTimeout(300); const wb=await G(()=>__game.S.whoBtn); await p.mouse.click(wb[0]+wb[2]-30,wb[1]+wb[3]/2); await p.waitForTimeout(500);} }
  R.players=await G(()=>JSON.parse(localStorage.getItem('carry-the-light-players-v3')).players.map(x=>x.name)); await shot('18-who-many');
  const mg=await p.$('#who-manage'); if(mg){ await mg.click(); await p.waitForTimeout(300); await shot('18-gate'); R.gateText=await p.$eval('#gate-answer',e=>e.previousSibling.textContent); }
  R.errsPlayers=errs.filter(e=>!/404/.test(e)).slice(0,3); await b.close(); }
console.log(JSON.stringify(R,null,1)); srv.close();
