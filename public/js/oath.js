/* ---------- THE FILM BEFORE ACT III ----------
   The beaten Archangel gives the quest for the seven sins: art/film/oath.mp4, pictures and voice in one file, cut by
   tools/film-oath.py. The music of the road goes on below it. It plays once in every campaign; when it cannot be shown,
   the quest screen, which waits underneath, tells the same.
   Oath.play(): resolves when it is over. Oath.warm(): fetches the file early. */
const Oath=(()=>{
const SRC='art/film/oath.mp4',WAIT=9000,LOW=.8;           // LOW: the music while he speaks
/* the words of LORE.oath: seconds from and to, and when each further sentence of the line comes */
const SAY=[[4,7],[7.75,10.9],[12.35,14.6],[15.35,19.5],[19.65,22.3],[22.7,31.2,24.4,25.65,26.75,27.9,28.9,30.3],[32.05,34.8],[36.4,39,37.65],[39.15,41.8]];
let url=null,now=null;
/* the whole file at once, so that it never stops in the middle of a word */
const warm=()=>url||=fetch(SRC).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>URL.createObjectURL(new Blob([b],{type:'video/mp4'}))).catch(()=>{url=null;return null});
const opened=src=>new Promise(ok=>{const v=document.createElement('video');v.playsInline=true;v.preload='auto';v.disablePictureInPicture=true;v.className='reel';v.setAttribute('aria-hidden','true');v.oncanplay=()=>ok(v);v.onerror=()=>ok(null);v.src=src;v.load()});
/* the music steps back, also when it begins only during the film; a piece that is just fading in is left to finish that */
let low=null;
const duck=()=>{const m=typeof MUS!=='undefined'&&MUS.now;if(m&&m!==low&&AC&&AC.currentTime>m.t0+1.5){low=m;m.g.gain.setTargetAtTime(LOW,AC.currentTime,.5)}};
const lift=()=>{if(low&&low===MUS.now)low.g.gain.setTargetAtTime(1,AC.currentTime,1.2);low=null};
const wait=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(r,ms,null))]);
function play(){return now||=run().finally(()=>now=null)}
async function run(){const from=document.activeElement,box=document.createElement('div');box.id='film';box.className='clips oath';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','The Archangel’s quest');
  box.innerHTML='<div class="lines" aria-live="polite"></div><button class="btn quiet" data-skip>Skip</button>';document.body.append(box);
  const skip=box.lastElementChild,L=box.firstElementChild,says=SAY.map(([a,b,...more],i)=>{const e=document.createElement('p');e.hidden=true;const w=LORE.oath[i].split(/(?<=\.) /).map((x,j)=>{const s=document.createElement('span');s.textContent=x;e.append(s,' ');return[s,j?more[j-1]:a]});L.append(e);return{e,a,b,w}});
  let end,raf=0,v=null,gone=false;const over=new Promise(r=>end=r);
  const key=e=>{if(e.key==='Escape'){e.preventDefault();end()}else if(e.key==='Tab'){e.preventDefault();skip.focus()}e.stopPropagation()},hush=()=>{if(v)document.hidden?v.pause():v.play().catch(end)};
  skip.onclick=()=>end();skip.focus({preventScroll:true});addEventListener('keydown',key,true);document.addEventListener('visibilitychange',hush);
  const words=t=>{for(const{e,a,b,w}of says){const k=Math.min(1,(t-a+.1)/.35,(b+.35-t)/.35);e.hidden=k<=0;e.style.opacity=k;if(k>0)for(const[s,t0]of w)s.style.opacity=Math.max(0,Math.min(1,(t-t0+.05)/.25))}};
  (async()=>{v=await wait((async()=>opened(await warm()||SRC))(),WAIT);if(gone||!v)return end();
    v.volume=Math.min(1,VOL.fx);v.muted=!VOL.fx;v.onended=v.onerror=end;L.before(v);
    await v.play();const f=()=>{if(gone)return;words(v.currentTime);duck();raf=requestAnimationFrame(f)};f()})().catch(end);
  await over;gone=true;cancelAnimationFrame(raf);removeEventListener('keydown',key,true);document.removeEventListener('visibilitychange',hush);lift();
  /* the picture opens onto the quest screen, and the sound goes with it */
  const loud=v?.volume||0,a=box.animate([{opacity:1},{opacity:0}],{duration:document.hidden?1:700,fill:'forwards'}),t=setInterval(()=>{if(v)v.volume=loud*(1-(a.effect.getComputedTiming().progress??1))},40);
  await wait(a.finished,1200);clearInterval(t);v?.pause();v?.removeAttribute('src');box.remove();if(from?.isConnected)from.focus({preventScroll:true})}
hook('battle',i=>{if(FOES[i]?.id==='archangel'&&!calm&&!navigator.connection?.saveData)warm()});
return{play,warm}})();
