import { createRequire } from 'module';
const require = createRequire(process.env.PW_MODULES||import.meta.url);
const { chromium } = require('playwright');
const URL = process.env.URL || 'http://127.0.0.1:8765/index.html';
const MOCK = `window.__seeks=[];window.YT={Player:function(id,opts){const el=document.getElementById(id);const f=document.createElement('div');f.id='mockyt';f.textContent='mock video '+opts.videoId+' host '+opts.host;el.replaceWith(f);let t=0,st=-1;const self=this;
this.getPlayerState=()=>st;this.getCurrentTime=()=>t;this.getDuration=()=>30;this.playVideo=()=>{st=1};this.pauseVideo=()=>{st=2};this.seekTo=x=>{t=x;window.__seeks.push(x)};
setInterval(()=>{if(st===1){t=Math.min(30,t+.2);if(t>=30)st=0}},100);setTimeout(()=>opts.events.onReady({target:self}),10)}};window.onYouTubeIframeAPIReady&&window.onYouTubeIframeAPIReady();`;
const errors=[]; let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok  ',m)};
const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']});
async function newPage(){
  const ctx=await browser.newContext({viewport:{width:420,height:860}});
  await ctx.route('**/*',r=>{const u=r.request().url();
    if(u.startsWith('https://www.youtube.com/iframe_api'))return r.fulfill({contentType:'text/javascript',body:MOCK});
    if(!u.startsWith('http://127.0.0.1'))return r.fulfill({status:200,body:''});
    return r.continue()});
  const p=await ctx.newPage();
  p.on('pageerror',e=>errors.push('pageerror: '+e.message));
  p.on('console',m=>{if(m.type()==='error')errors.push('console: '+m.text())});
  await p.goto(URL);await p.evaluate(()=>{window.print=()=>{window.__printed=(window.__printed||0)+1}});
  return p;
}
const gatePass=async p=>{const q=await p.textContent('#gQ');const [a,b]=q.match(/\d+/g).map(Number);await p.fill('#gIn',String(a*b));await p.click('#gForm button[type=submit]')};
async function solveCurrent(p){
  await p.waitForFunction(()=>!window.__siratic.G.locked,null,{timeout:10000});
  await p.evaluate(()=>{const {G,solutions}=window.__siratic,L=G.L;const cur=L.mirrors.reduce((m,i,j)=>m|(L.cells[i].s<<j),0);
    let best=L.sols[0];const pc=m=>{let c=0;while(m){m&=m-1;c++}return c};for(const s of L.sols)if(pc(s^cur)<pc(best^cur))best=s;
    L.mirrors.forEach((i,j)=>{if(((best^cur)>>j)&1)document.querySelector('#g'+i+' .hit').dispatchEvent(new MouseEvent('click',{bubbles:true}))})});
  await p.waitForSelector('#done:not(.hide)',{timeout:3000});
}
async function playWorld(p,w){
  await p.click(`.world[data-w="${w}"]`);
  for(let k=0;k<5;k++){await solveCurrent(p);await p.click('#bNext')}
  await p.waitForSelector('#vStory:not(.hide)');
}

// ---------- 1. solvability ----------
{
  const p=await newPage();
  const r=await p.evaluate(()=>{const {makePuzzle,solutions}=window.__siratic;const out={n:0,bad:[]};
    for(const mode of ['path','look','memory','plan'])for(let d=1;d<=10;d++)for(let k=0;k<40;k++){const L=makePuzzle(d,mode);out.n++;
      const s=solutions(L);if(!s.length||!(L.par>=1)||(mode==='look'&&L.par!==1))out.bad.push([mode,d,L.par,s.length])}
    return out});
  ok(r.bad.length===0,`${r.n} generated puzzles all solvable with valid par (bad: ${JSON.stringify(r.bad.slice(0,5))})`);
  await p.context().close();
}
// ---------- 2. children's view: approved content, all book stories, feedback ----------
{
  const p=await newPage();
  await p.click('[data-age=young]');
  ok(await p.locator('.world').count()===110,'110 worlds: 23 with videos + 87 book stories (15 unsuitable stories left out)');
  ok(await p.locator('.world .muted:text("Video coming soon")').count()===87,'book-only worlds say video coming soon');
  ok(!(await p.locator('#worldList').innerText()).match(/Prophet|Imam|Allah|God\b/),'no sacred names on world buttons');
  ok(await p.locator('#villageSvg circle').count()>=125,'sky has 125 story stars');
  ok(await p.locator('.world[data-w="1"]').isDisabled(),'world 2 locked at start');
  await playWorld(p,0);
  ok(await p.isVisible('#watchGate')&&await p.isHidden('#bStoryDone'),'approved questions wait until the video is watched');
  ok((await p.locator('#quizBox .sample').count())===0,'no draft badges on approved content');
  await p.click('#bPlay');await p.waitForSelector('#mockyt');
  ok((await p.textContent('#mockyt')).includes('EN8lcdcf2rQ host https://www.youtube-nocookie.com'),'player uses nocookie host and episode 1 video');
  await p.waitForSelector('#quizBox:not(.hide)',{timeout:25000});
  const nq=await p.evaluate(()=>window.__siratic.C(0).quiz.items.length);
  for(let i=0;i<nq;i++){await p.click('.ans[data-k="0"]');await p.click('#bQNext')}
  await p.click('#bThought');
  ok((await p.textContent('#lessonBox')).includes('Love of learning'),'virtue lamp earned without preview');
  await p.click('#bStoryDone');await p.click('#bRestHome');
  ok(!(await p.locator('.world[data-w="1"]').isDisabled()),'world 2 unlocks after world 1');
  await p.click('#bJournal');ok((await p.textContent('#treeNote')).includes('1 of 110'),'tree lamp lit');
  // feedback from the journal screen
  await p.click('#bFeedback');await gatePass(p);
  ok((await p.textContent('#fbCtx')).includes('Light Journal'),'feedback knows the screen');
  await p.fill('#fbIn','Test note: tree looks good');await p.click('#fbForm button[type=submit]');
  await p.click('section:not(.hide) [data-home]');
  // book-only story world
  await p.click('#bParents');await gatePass(p);await p.click('#bOpenAll');
  ok((await p.textContent('#fbList')).includes('Test note'),'feedback listed for grown-ups');
  ok((await p.textContent('#pApproved')).includes('138 of 138'),'all 138 story items approved');
  await p.click('section:not(.hide) [data-home]');
  await playWorld(p,23);
  ok((await p.textContent('#player')).includes('coming soon')&&await p.isVisible('#bStoryDone')&&await p.isHidden('#bWatch'),'book story 24 plays its puzzles and shows video coming soon');
  ok((await p.textContent('#sSub')).length>3,'book title shown on the story page');
  await p.click('#bStoryDone');
  await p.context().close();
}
// ---------- 3. owner preview: watch, questions, replay, reflection, lesson, virtue, tree, print ----------
{
  const p=await newPage();
  await p.click('[data-age=young]');
  await p.click('#bParents');await gatePass(p);await p.click('#bPreview');
  ok((await p.textContent('#bPreview')).includes('drafts are showing'),'preview toggle on');
  await p.click('section:not(.hide) [data-home]');
  await playWorld(p,0);
  ok(await p.isVisible('#watchGate')&&await p.isHidden('#bStoryDone'),'questions locked until watched');
  await p.click('#bPlay');
  await p.waitForSelector('#quizBox:not(.hide)',{timeout:25000});
  const pct=await p.evaluate(()=>window.__siratic.S().watch[0]);ok(pct>=0.8,`questions unlocked at ${pct*100}% watched`);
  ok((await p.locator('.ans .pic').count())===3,'picture answers for ages 6-8');
  // answer wrong first
  const wrong=p.locator('.ans:not([data-k="0"])').first();await wrong.click();
  ok(await p.isVisible('#bReplay'),'wrong answer offers replay');
  ok((await p.textContent('.src')).length>20,'book sentence shown after wrong answer');
  await p.click('#bReplay');await p.waitForTimeout(300);
  ok(await p.evaluate(()=>window.__seeks.length===1&&Math.abs(window.__seeks[0]-39.4)<.01),'replay seeks to that part of the video');
  const nq=await p.evaluate(()=>window.__siratic.C(0).quiz.items.length);
  for(let i=0;i<nq;i++){await p.click('.ans[data-k="0"]');await p.click('#bQNext')}
  ok(await p.isVisible('#bThought'),'reflection question shown');
  await p.click('#bThought');
  ok((await p.textContent('#lessonBox')).includes('Love of learning'),'virtue lamp earned');
  await p.click('#bStoryDone');
  const q=await p.evaluate(()=>window.__siratic.S().quiz[0]);ok(q.first===nq-1&&q.total===nq,`first-try score saved (${q.first}/${q.total})`);
  await p.click('#bRestHome');await p.click('#bJournal');
  ok((await p.textContent('#treeNote')).includes('1 of 110'),'one virtue lamp lit on the tree');
  await p.click('section:not(.hide) [data-home]');await p.click('#bParents');await gatePass(p);
  ok((await p.textContent('#pStories')).includes('right first time'),'parent view shows questions');
  await p.click('#bPrint');ok(await p.evaluate(()=>window.__printed===1&&document.querySelectorAll('#printArea .tcard').length===23),'print talk cards (23)');
  // echo world with icons, then ages 9-12 master plan
  await p.click('section:not(.hide) [data-home]');
  await p.evaluate(()=>{const S=window.__siratic.S();S.prog[1]=4;});
  await p.click('.world[data-w="1"]');
  ok((await p.textContent('#pMode'))==='Story light'&&(await p.locator('.echoI').count())>0,'story-echo puzzle shows story object (preview)');
  await solveCurrent(p);
  await p.click('#bNext');await p.waitForSelector('#vStory:not(.hide)');
  await p.evaluate(()=>{window.__siratic.S().age='older';window.__siratic.S().prog[2]=4});
  await p.click('#bStoryDone').catch(()=>{});
  await p.evaluate(()=>{document.querySelector('#bBack').click()});
  await p.click('.world[data-w="2"]');
  const g=await p.evaluate(()=>({gen:window.__siratic.G.gen,spare:window.__siratic.G.spare,par:window.__siratic.G.L.par}));
  ok(g.gen==='plan'&&g.spare===0,'ages 9-12 echo is a planning puzzle with no spare tap');
  await solveCurrent(p);
  await p.click('#bNext');
  ok(await p.isVisible('#vStory'),'story opens after master plan');
  await p.context().close();
}
// ---------- 6. every published world: last puzzle and story page, both ages, preview on ----------
for(const age of ['young','older']){
  const p=await newPage();await p.click(`[data-age=${age}]`);
  await p.evaluate(()=>{const S=window.__siratic.S();S.preview=true;S.openAll=true;for(let w=0;w<125;w++)S.prog[w]=4});
  let n=0;
  for(const w of [...Array(23).keys(),23,60,124]){await p.evaluate(()=>document.querySelector('#bBack').click()).catch(()=>{});
    await p.evaluate(()=>window.__siratic.S().prog);await p.evaluate(()=>{document.querySelectorAll('section').forEach(s=>s.classList.add('hide'))});
    await p.evaluate(()=>{});await p.evaluate(()=>{const b=document.querySelector('#bJournal');});
    await p.evaluate(()=>{const e=document.querySelector('[data-home]');e.click()});
    await p.click(`.world[data-w="${w}"]`);await solveCurrent(p);await p.click('#bNext');await p.waitForSelector('#vStory:not(.hide)');
    if(await p.isVisible('#watchGate'))n++;
    if(w===22&&age==='young')await p.screenshot({path:'./story.png',fullPage:true});
  }
  ok(n===23,`${age}: all 23 video worlds plus book worlds 24, 61, 125 solvable to the end and open their story with questions waiting`);
  if(age==='older'){await p.evaluate(()=>document.querySelector('[data-home]').click());await p.screenshot({path:'./home.png',fullPage:true});
    await p.click('#bJournal');await p.screenshot({path:'./journal.png',fullPage:true})}
  await p.context().close();
}
// ---------- 4. all 22 published episodes: content shape ----------
{
  const p=await newPage();
  const r=await p.evaluate(()=>{const {C,LIVE}=window.__siratic;const bad=[];const sacred=/\b(Prophet|Imam|Allah|God|Muhammad|Ali|Husayn|Hasan|Fatima|Bismillah|pbuh|peace be upon)\b/i;
    LIVE.filter(e=>!e.book).forEach(e=>{const c=C(e.ep-1);if(!c.quiz)return bad.push(e.ep+' no quiz');
      c.quiz.items.forEach((it,i)=>{if(it.a.length!==3)bad.push(e.ep+'/'+i+' answers');if(!(it.t[1]>it.t[0]))bad.push(e.ep+'/'+i+' time');
        it.a.forEach(a=>{if(sacred.test(a))bad.push(e.ep+'/'+i+' sacred in answer: '+a)})});
      if(sacred.test(c.virtue.name))bad.push(e.ep+' sacred virtue');
      ['virtue','lesson','reflect','talk','echo','quiz'].forEach(k=>{if(c[k].ok!==true)bad.push(e.ep+' '+k+' not approved')})});
    return bad});
  ok(r.length===0,'content: 3 answers each, times valid, no sacred names on answer buttons, all approved '+JSON.stringify(r));
  await p.context().close();
}
// ---------- 5. fallback when the YouTube API cannot load ----------
{
  const ctx=await browser.newContext();await ctx.route('**/*',r=>{const u=r.request().url();if(!u.startsWith('http://127.0.0.1'))return r.abort();return r.continue()});
  const p=await ctx.newPage();p.on('pageerror',e=>errors.push('pageerror: '+e.message));
  await p.goto(URL);await p.click('[data-age=older]');await playWorld(p,0);await p.click('#bPlay');
  await p.waitForSelector('#player iframe',{timeout:12000});
  ok((await p.getAttribute('#player iframe','src')).startsWith('https://www.youtube-nocookie.com/embed/EN8lcdcf2rQ'),'falls back to plain nocookie embed');
  await ctx.close();
}
await browser.close();
const real=errors.filter(e=>!/ERR_|Failed to load resource|net::/.test(e));
ok(real.length===0,'no script errors '+JSON.stringify(real));
console.log(fails?`\n${fails} FAILED`:'\nALL PASSED');process.exit(fails?1:0);
