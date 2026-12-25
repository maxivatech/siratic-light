import { chromium, webkit } from 'playwright';
import http from 'http'; import fs from 'fs'; import path from 'path';
export const dir = process.env.GAME_DIR ? path.resolve(process.env.GAME_DIR) : new URL('../../next', import.meta.url).pathname; // GAME_DIR=../.. plays the released copy at the root
export function serve(port, d=dir){ return http.createServer((q,s)=>{const f=path.join(d,q.url.split('?')[0]==='/'?'index.html':decodeURIComponent(q.url.split('?')[0].slice(1))); fs.readFile(f,(e,dd)=>{ if(e){s.writeHead(404);s.end();return;} const ext=path.extname(f); s.setHeader('content-type',{'.html':'text/html','.js':'text/javascript','.jpg':'image/jpeg','.png':'image/png','.mp3':'audio/mpeg','.json':'application/json','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}[ext]||'application/octet-stream'); s.end(dd);});}).listen(port); }
// stand-in YouTube player so the watch counter runs
export const YTMOCK = `window.YT={Player:function(h,o){var st=-1,t=(o.playerVars&&o.playerVars.start)||0,self=this,iv=setInterval(function(){if(st===1){t+=0.5*(window.__ytSpeed||1); if(t>=self.getDuration()){st=0;o.events.onStateChange({data:0});}}},500);var f=document.createElement('iframe');f.style.cssText='width:100%;height:100%;border:0;background:#223';h.appendChild(f);this.getDuration=function(){return window.__ytDur||60};this.getCurrentTime=function(){return t};this.getPlayerState=function(){return st};this.playVideo=function(){st=1;o.events.onStateChange({data:1})};this.pauseVideo=function(){st=2;o.events.onStateChange({data:2})};this.seekTo=function(x){t=x};this.destroy=function(){clearInterval(iv)};setTimeout(function(){o.events.onReady({})},100);}};if(window.onYouTubeIframeAPIReady)window.onYouTubeIframeAPIReady();`;
export async function open(port, vp={width:1280,height:720}, opts={}){
  const b = await (opts.webkit?webkit:chromium).launch(opts.webkit?{}:{args:['--autoplay-policy=no-user-gesture-required']});
  const ctx = await b.newContext({viewport:vp, deviceScaleFactor:opts.dpr||1, hasTouch:!!opts.touch, isMobile:!!opts.mobile});
  if(opts.ytmock) await ctx.route('https://www.youtube.com/iframe_api', r=>r.fulfill({contentType:'text/javascript', body:YTMOCK}));
  if(opts.init) await ctx.addInitScript(opts.init);
  const p = await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push('PAGEERR '+String(e))); p.on('console',m=>{if(m.type()==='error')errs.push('CONSOLE '+m.text())});
  await p.goto('http://localhost:'+port+'/'+(opts.q||''));
  // tests speak in the game's own units; this turns them into places on the page, whatever the screen shape
  const raw={click:p.mouse.click.bind(p.mouse),move:p.mouse.move.bind(p.mouse)};
  const map=async(x,y)=>{ const v=await p.evaluate(()=>window.__game&&__game.view?__game.view():null); return v?[v.left+x*v.s, v.top+(y+v.yo)*v.s]:[x,y]; };
  p.mouse.click=async(x,y,o)=>{ const q=await map(x,y); return raw.click(q[0],q[1],o); };
  p.mouse.move=async(x,y,o)=>{ const q=await map(x,y); return raw.move(q[0],q[1],o); };
  p.rawClick=raw.click;
  return {b,ctx,p,errs,G:(f,a)=>p.evaluate(f,a),shot:n=>{ fs.mkdirSync('shots',{recursive:true}); return p.screenshot({path:`shots/${n}.png`}); }};
}
export async function newPlayer(p, age=8, name='Sami'){ await p.waitForTimeout(3500); await begin(p); await p.waitForTimeout(600); await p.fill('#who-name',name); await p.click(`.who-age[data-a="${age}"]`); await p.click('#who-start'); await p.waitForTimeout(1500); }

export async function begin(p){ const B=await p.evaluate(()=>__game.ui().BEGIN); await p.mouse.click(B[0]+B[2]/2,B[1]+B[3]/2); }
