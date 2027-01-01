import {serve,open,newPlayer} from './lib.mjs';
export async function driver(p,G,log){
  const earn=async()=>{ if(await G(()=>!!__game.S.earnOpen)){ await p.click('.earn-opt[data-right="1"]'); await p.waitForTimeout(400); return true;} return false; };
  const won=()=>G(()=>__game.S.won);
  const playOne=async()=>{ const t=await G(()=>__game.S.type); let n=0;
    for(let i=0;i<600 && !(await won());i++){ await earn();
      if(t==='M'){ const tp=await G(()=>{const S=__game.S; const sol=solve(S.level,S.orient).orient; for(let i=0;i<sol.length;i++) if(sol[i]!==S.orient[i]) return __game.cellXY(S.level.mirrors[i][0],S.level.mirrors[i][1]); return null}); if(tp){await p.mouse.click(tp[0],tp[1]); n++;} await p.waitForTimeout(450); }
      else if(t==='P'){ const tp=await G(()=>__game.pathNext()); if(tp){await p.mouse.click(tp[0],tp[1]);n++;} await p.waitForTimeout(160); }
      else if(t==='C'){ const pl=await G(()=>__game.courtNext()); if(pl){await p.mouse.click(pl[1],pl[2]);n++;} await p.waitForTimeout(350); }
      else if(t==='W'){ const w=await G(()=>__game.winNext()); if(w){ if(!w.sel){await p.mouse.click(w.px,w.py);} else if(w.turns>0){await p.mouse.click(w.px,w.py);} else {await p.mouse.click(w.hx,w.hy);} n++; } await p.waitForTimeout(300); }
      else if('TOBFD'.includes(t)){ const q=await G(()=>__game.next2()); if(q){ if(Array.isArray(q[0])){ await p.mouse.click(q[0][0],q[0][1]); await p.waitForTimeout(120); await p.mouse.click(q[1][0],q[1][1]); } else await p.mouse.click(q[0],q[1]); n++; } await p.waitForTimeout(t==='O'?750:t==='D'?190:t==='F'?330:260); }
      else if(t==='R'){ const y=await G(()=>__game.raceY()); await p.mouse.click(900,y); await p.waitForTimeout(90); }
    }
    return {t,n,won:await won(),stars:await G(()=>{const S=__game.S,m=__game.me();return m.stars[S.L.ep+'-'+S.li+'-'+(S.mode||0)]})};
  };
  const memory=async()=>{ for(let i=0;i<200;i++){ const m=await G(()=>{const M=__game.S.mem; return M?{ph:M.phase,at:M.at,seq:M.seq,done:M.done,scr:__game.S.screen}:null}); if(!m||m.scr!=='memory') return true; if(m.done){ await p.waitForTimeout(1800); await p.mouse.click(640,600); await p.waitForTimeout(500); continue;} if(m.ph==='input'){ const X=await G(()=>__game.MEMX); await p.mouse.click(X[m.seq[m.at]],360); await p.waitForTimeout(350);} else await p.waitForTimeout(300);} return false; };
  const quizAll=async()=>{ for(let i=0;i<12;i++){ const n=await p.$$('.quiz-opt[data-right="1"]'); if(n.length){await n[0].click(); await p.waitForTimeout(350); continue;} const d=await p.$('#quiz-done'); if(d && await d.isVisible()){ await d.click(); await p.waitForTimeout(400); return true;} await p.waitForTimeout(200);} return false; };
  const video=async()=>{ await p.waitForSelector('#video-play',{state:'visible',timeout:8000}); await p.click('#video-play'); for(let i=0;i<60;i++){ await p.waitForTimeout(500); if(await G(()=>__game.watched(__game.LAND[__game.S.card].ep))) break; } await p.click('#video-close'); await p.waitForTimeout(600); };
  return {earn,won,playOne,memory,quizAll,video};
}
