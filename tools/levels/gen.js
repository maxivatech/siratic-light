const fs=require('fs'); const vm=require('vm');
const logic=fs.readFileSync(__dirname+'/logic.js','utf8'); vm.runInThisContext(logic);
function rng(seed){let a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// Makes next/core.js: every mirror puzzle of the game, checked by the solver. Run: node tools/levels/gen.js
// When a story is added: put its number at the END of ORDER (the same list as ORDER in next/game.js) and its lantern columns into POLES.
// The stories in the order a child meets them: the order of the channel, eleven to a road. A new story always goes to the end.
// What a land teaches depends on its position on the journey; where its two lanterns hang depends on its own painting.
const ORDER=[1,2,3,4,5,6,7,8,9,10,11,12,13,14,16,17,18,19,20,21,22,24,25,26,27,29,30,31,32];
const POLES={1:[2,7],2:[1,7],3:[1,7],4:[1,7],5:[1,7],6:[1,3],7:[2,7],8:[2,7],9:[2,7],10:[2,7],11:[3,6],12:[2,7],13:[2,7],14:[2,7],16:[2,6],17:[3,6],18:[2,6],19:[2,7],20:[2,7],21:[2,7],22:[2,7],24:[1,7],25:[0,7],26:[0,7],27:[0,7],29:[0,7],30:[0,7],31:[0,7],32:[0,7]};
const FEAT=[{},{},{moreRocks:1},{crystal:true},{crystal:true,fixed:true},{crystal:true,fixed:true},{crystal:true,fixed:true},{crystal:true,fixed:true,moreRocks:1},{crystal:true,fixed:true},{crystal:true,fixed:true,moreRocks:1},{crystal:true,fixed:true},{crystal:true,fixed:true},
  {crystal:true,fixed:true,plus:1},{crystal:true,fixed:true,plus:1,moreRocks:1},{crystal:true,fixed:true,plus:1},{crystal:true,fixed:true,plus:1},{crystal:true,fixed:true,plus:1,moreRocks:1},{crystal:true,fixed:true,plus:1,moreRocks:1},{crystal:true,fixed:true,plus:1},{crystal:true,fixed:true,plus:1,moreRocks:1},{crystal:true,fixed:true,plus:1}];
const PL=ORDER.map((ep,k)=>Object.assign({id:'s'+ep,poles:POLES[ep],crystal:false,fixed:false},FEAT[Math.min(k,FEAT.length-1)]));
const CHAIN=[[1,3,3,3,5],[3,3,3,5,5],[3,5,5,5,7],[5,5,7,7,7],[7,7,9,9,9]], ROCKS=[0,1,2,3,3], DECOY=[[0,0,0,0,1],[0,0,1,1,1],[1,1,1,2,2],[1,2,2,2,3],[2,2,2,3,3]], FLIPS=[[1,2,2,2,3],[2,2,3,3,4],[3,3,4,4,5],[4,4,5,5,6],[5,6,6,7,7]], GEMS=[1,1,2,3,3];
function make(p,d,li,seed){
  const L=PL[p], R=d>=3?4:3, rnd=rng(seed), ri=n=>Math.floor(rnd()*n);
  const two = L.crystal && (d>=1 ? li>=1 : li>=3);
  for(let att=0;att<60000;att++){
    const used={}, pieces=[]; const key=(x,y)=>x+','+y;
    const src=ri(R); const n=CHAIN[d][li];
    const poleA = two ? L.poles[ri(2)] : L.poles[(li+p)%2===0?0:1]; const poleB = L.poles[0]===poleA?L.poles[1]:L.poles[0];
    // main chain: piece k even is reached along a row, odd along a column; the last one sits under pole A
    let x,y=src,ok=true; const chain=[];
    for(let k=0;k<n;k++){
      if(k%2===0){ x = (k===n-1)? poleA : ri(COLS); } else { y = ri(R); }
      if(used[key(x,y)]){ok=false;break;} used[key(x,y)]=1; chain.push([x,y]);
    }
    if(!ok) continue;
    const sub=[]; let ck=-1;
    if(two){ ck=ri(n-1); if(n===1) ck=0; // crystal position in the chain
      const H = ck%2===0; let sx=chain[ck][0], sy=chain[ck][1]; const cnt = H ? (rnd()<0.6?1:3) : 2;
      for(let k=0;k<cnt;k++){ const horizArrive = H ? k%2===0 : k%2===1;
        if(horizArrive){ sx = (k===cnt-1)? poleB : ri(COLS); } else { sy = ri(R); }
        if(used[key(sx,sy)]){ok=false;break;} used[key(sx,sy)]=1; sub.push([sx,sy]); }
      if(!ok) continue;
    }
    const mirrors=chain.map((c,k)=>[c[0],c[1],ri(2),k===ck?'c':'m']).concat(sub.map(c=>[c[0],c[1],ri(2),'m']));
    const lvl={src:src,rows:R,mirrors:mirrors,poles:two?L.poles.slice():[poleA],rocks:[],gems:[]};
    const s=solve(lvl,mirrors.map(m=>m[2])); if(!s) continue;
    let tr=trace(lvl,s.orient); const hit=new Set(tr.hits.map(h=>h.i)); if(hit.size<mirrors.length) continue; // every piece must matter
    // cells the solving light passes through
    const pathCells=new Set(); tr.branches.forEach(b=>{for(let i=1;i<b.pts.length;i++){const a=b.pts[i-1],c=b.pts[i];const x0=Math.round(Math.max(0,Math.min(a[0],c[0]))),x1=Math.round(Math.min(COLS-1,Math.max(a[0],c[0]))),y0=Math.round(Math.max(0,Math.min(a[1],c[1]))),y1=Math.round(Math.min(R-1,Math.max(a[1],c[1])));for(let xx=x0;xx<=x1;xx++)for(let yy=y0;yy<=y1;yy++)pathCells.add(key(xx,yy));}});
    const free=[]; for(let xx=0;xx<COLS;xx++)for(let yy=0;yy<R;yy++){ if(!used[key(xx,yy)]&&!pathCells.has(key(xx,yy))) free.push([xx,yy]); }
    const nr=ROCKS[d]+(L.moreRocks||0)*(d>0?1:0), nd=DECOY[d][li]+(L.plus||0)*(d>0?1:0); if(free.length<nr+nd) continue;
    for(let i=free.length-1;i>0;i--){const j=ri(i+1);[free[i],free[j]]=[free[j],free[i]];}
    lvl.rocks=free.slice(0,nr); const dec=free.slice(nr,nr+nd).map(c=>[c[0],c[1],ri(2),'m']);
    lvl.mirrors=mirrors.concat(dec);
    let sol=s.orient.concat(dec.map(m=>m[2]));
    if(!isSolved(lvl,sol)) continue;
    // fixed mirrors (later lands): some pieces are bolted in the right position
    if(L.fixed && d>=2){ const cand=[]; mirrors.forEach((m,i)=>{if(m[3]==='m')cand.push(i)}); const nf=Math.min(d>=4?2:1, Math.max(0,cand.length-FLIPS[d][li])); for(let f=0;f<nf;f++){const i=cand.splice(ri(cand.length),1)[0]; lvl.mirrors[i][3]='f';} }
    // starting position: the answer with some pieces turned the wrong way
    const turnable=[]; mirrors.forEach((m,i)=>{if(lvl.mirrors[i][3]!=='f')turnable.push(i)});
    const want=Math.min(FLIPS[d][li],turnable.length); const start=sol.slice();
    for(let i=turnable.length-1;i>0;i--){const j=ri(i+1);[turnable[i],turnable[j]]=[turnable[j],turnable[i]];}
    turnable.slice(0,want).forEach(i=>start[i]=1-start[i]);
    lvl.mirrors.forEach((m,i)=>m[2]=start[i]);
    if(isSolved(lvl,start)) continue; const s2=solve(lvl,start); if(!s2||s2.flips<Math.max(1,want-1)) continue;
    // gems on the solving path
    tr=trace(lvl,s2.orient); const pc=[]; const seenC=new Set();
    tr.branches.forEach(b=>{for(let i=1;i<b.pts.length;i++){const a=b.pts[i-1],c=b.pts[i];const x0=Math.ceil(Math.min(a[0],c[0])-1e-9),x1=Math.floor(Math.max(a[0],c[0])+1e-9),y0=Math.ceil(Math.min(a[1],c[1])-1e-9),y1=Math.floor(Math.max(a[1],c[1])+1e-9);for(let xx=x0;xx<=x1;xx++)for(let yy=y0;yy<=y1;yy++){const k2=key(xx,yy);if(xx>=0&&yy>=0&&xx<COLS&&yy<R&&!lvl.mirrors.some(m=>m[0]===xx&&m[1]===yy)&&!seenC.has(k2)){seenC.add(k2);pc.push([xx,yy]);}}}});
    for(let i=pc.length-1;i>0;i--){const j=ri(i+1);[pc[i],pc[j]]=[pc[j],pc[i]];}
    lvl.gems=pc.slice(0,GEMS[d]); lvl.par=s2.flips;
    return lvl;
  }
  throw new Error('no level '+[p,d,li]);
}
const LANDS=PL.map((L,p)=>({id:L.id,tiers:[0,1,2,3,4].map(d=>[0,1,2,3,4].map(li=>make(p,d,li,1000*p+100*d+10*li+7)))}));
// verify everything
let bad=0; LANDS.forEach(l=>l.tiers.forEach((t,d)=>t.forEach((lv,li)=>{const o=lv.mirrors.map(m=>m[2]);const s=solve(lv,o);if(!s||isSolved(lv,o)||s.flips!==lv.par){bad++;console.log('BAD',l.id,d,li)}})));
console.log('levels',LANDS.length*25,'bad',bad);
LANDS.forEach(l=>console.log(l.id,l.tiers.map(t=>t.map(lv=>lv.mirrors.length+'p/'+lv.par+'t/'+lv.poles.length+'L').join(' ')).join(' | ')));
const data='// Puzzles made by gen/gen.js and checked by the solver: LANDS[land].tiers[difficulty 0..4][puzzle 0..3]\nvar LANDS = '+JSON.stringify(LANDS).replace(/\{"id"/g,'\n{"id"').replace(/\{"src"/g,'\n  {"src"')+';\n';
fs.writeFileSync(__dirname+'/../../next/core.js',logic+data+"if (typeof module !== 'undefined') module.exports = { LANDS: LANDS, trace: trace, isSolved: isSolved, solve: solve };\n");
