// The arrival page of each place, its badge, its song, and "My journey" with "My songs" and "My stories" (Preview 30), with the roads of Preview 34: stories in order, eleven to a road.
import {serve,open,newPlayer} from './lib.mjs';
const VPS=(process.env.VP||'1280x720').split('x').map(Number), TAG='j34-'+(process.env.VP||'wide'), PORT=8460+(process.env.VP?1:0);
const srv=serve(PORT); const {b,p,errs,G,shot}=await open(PORT,{width:VPS[0],height:VPS[1]},{ytmock:true,init:'window.__ytDur=4',touch:!!process.env.VP});
const R={}; await p.waitForTimeout(2500); await newPlayer(p,8);
R.roads=await G(()=>__game.PLACE.map(q=>[q.id,q.value,q.n,q.need,q.songs.length]));
// the warm-up game is skipped: go to the map with nothing done
await G(()=>{ const m=__game.me(); m.warm=true; __game.goMap('quiet'); }); await p.waitForTimeout(1500); await shot(`${TAG}-00-map-start`);
const vis=async s=>{ const e=await p.$(s); return !!(e&&await e.isVisible()); };
const finish=async n=>{ // mark the first n stories as played and watched, as the game does, then come back to the map
  await G(n=>{ const m=__game.me(), L=__game.LAND; ['done','lan','watched'].forEach(k=>{ if(!m[k]) m[k]={}; }); for(let i=0;i<n;i++){ __game.S.done[i]=true; m.done[L[i].ep]=true; m.lan[L[i].ep]=true; m.watched[L[i].ep]=true; } __game.goMap('land'); },n); };
// Preview 34: a place is reached only when its road of eleven stories is full. Today that is Mashhad and Qom; after the last story the road ends at the sign.
R.steps=[]; const full=await G(()=>__game.PLACE.map(q=>!!q.full)), nAll=await G(()=>__game.LAND.length);
const page=async (k,walked)=>{ const st={k,place:R.roads[k][0],walked,card:await vis('#arr-go')};
  if(st.card){
    st.say=(await p.textContent('#arr-say')).slice(0,40); st.badge=await vis('#arr-badge')?await p.textContent('#arr-badge'):null; st.song=await vis('#arr-song');
    st.fits=await p.evaluate(()=>{ const a=document.getElementById('arr-go').parentNode, r=a.getBoundingClientRect(); return {top:Math.round(r.top),bottom:Math.round(r.bottom),vh:innerHeight,scroll:a.scrollHeight>a.clientHeight+2}; });
    st.img=await p.evaluate(()=>Array.from(document.getElementById('arr-go').parentNode.querySelectorAll('img')).every(i=>i.complete&&i.naturalWidth>0));
    await p.waitForTimeout(500); await shot(`${TAG}-1${k}-arrival-${st.place}`);
    if(st.song){ await p.click('#arr-song'); await p.waitForTimeout(900); st.songBox=await vis('#song-video'); await p.click('#video-play'); await p.waitForTimeout(700); st.playing=await p.textContent('#video-play'); if(k===5) await shot(`${TAG}-2${k}-song`);
      await p.waitForTimeout(5200); st.ended=await p.textContent('#video-play'); if(k===5) await shot(`${TAG}-2${k}-song-ended`); await p.click('#video-close'); await p.waitForTimeout(500); st.back=await vis('#arr-go'); }
    await p.click('#arr-go'); await p.waitForTimeout(700);
  }
  st.badges=await G(()=>__game.badges()); R.steps.push(st); };
for(let k=0;k<R.roads.length&&full[k];k++){ // the roads that are full: walk them, the place lights and its page opens
  await finish(R.roads[k][3]-1); await p.waitForTimeout(600); R['early'+k]=await G(()=>!!__game.S.cele); // one story short: nothing happens yet
  await finish(R.roads[k][3]);
  // at the first place nothing is tapped: the words about the place and its badge must open by themselves (Preview 35); at the next one a tap opens them sooner
  for(let i=0;i<40;i++){ if(await vis('#arr-go')) break; const c=await G(()=>!!__game.S.cele); if(!c) break; await p.waitForTimeout(700); if(k) await p.mouse.click(640,360); }
  if(!k) R.selfOpen=await vis('#arr-go');
  await page(k,true); }
// every story of today is done: no further place lights, no ending; the sign and Little Light's words stand on the map
await finish(nAll); await p.waitForTimeout(2500);
R.end={screen:await G(()=>__game.S.screen),cele:await G(()=>!!__game.S.cele),card:await vis('#arr-go'),lit:await G(()=>__game.placesLit()),badges:await G(()=>__game.badges()),sign:await G(()=>!!__game.S.soonBox),said:await G(()=>JSON.stringify(__game.S.lastSaid||''))};
await shot(`${TAG}-30-road-ends`);
// the pages of the places still ahead are shown directly, to check their words, pictures and songs (a child reaches them when their roads are full)
for(let k=0;k<R.roads.length;k++){ if(full[k]) continue; await G(k=>__game.showArrival(k),k); await p.waitForTimeout(600); await page(k,false); }
await G(()=>__game.goMap('quiet')); await p.waitForTimeout(1500); await shot(`${TAG}-31-map`);
// My journey
const J=await G(()=>__game.ui().jrn); R.pill=J; await p.mouse.click(J[0]+J[2]/2,J[1]+J[3]/2); await p.waitForTimeout(900);
R.journey={open:await vis('#jrn-close'),on:await p.$$eval('.jrn-on',e=>e.length),off:await p.$$eval('.jrn-off',e=>e.length),songs:await p.$$eval('.jrn-song',e=>e.map(x=>x.textContent)),stories:await p.$$eval('.jrn-story',e=>e.length),wait:await p.$$eval('.jrn-wait',e=>e.length)};
await shot(`${TAG}-40-journey-top`); await p.evaluate(()=>{ const j=document.getElementById('jrn-close').parentNode; j.scrollTop=j.scrollHeight; }); await p.waitForTimeout(300); await shot(`${TAG}-41-journey-bottom`);
// the map must not react under the page
const before=await G(()=>__game.S.screen); await p.mouse.click(300,300); await p.waitForTimeout(300); R.mapUnder=before===await G(()=>__game.S.screen);
// a song from the shelf, then a story from the shelf
if(R.journey.songs.length){ await p.evaluate(()=>{ document.querySelector('.jrn-song').click(); }); await p.waitForTimeout(900); R.shelfSong=await vis('#song-video'); await p.click('#video-close'); await p.waitForTimeout(500); R.shelfSongBack=await vis('#jrn-close'); } // a song is on the shelf only when its place has been reached
await p.evaluate(()=>{ document.querySelector('.jrn-story').click(); }); await p.waitForTimeout(1200); R.shelfStory=await vis('#video-close'); await shot(`${TAG}-42-story-again`); await p.click('#video-close'); await p.waitForTimeout(600); R.shelfStoryBack=await vis('#jrn-close'); R.screenAfter=await G(()=>__game.S.screen);
await p.click('#jrn-close'); await p.waitForTimeout(500); R.closed=!(await vis('#jrn-close'));
// a new player sees an empty, friendly page
R.errs=errs.filter(e=>!/404/.test(e)); R.e404=errs.filter(e=>/404/.test(e));
console.log(JSON.stringify(R,null,1)); await b.close(); srv.close();
