/* ---------- BATTLE SCREEN: entrances, endings, log, keyboard, and the feel of cards ---------- */
const{foeIntro,battleEnd,endLook,logList,KEYS}=(()=>{

/* waits ms, or until the player clicks or presses a key. The click is used up, so it cannot hit what comes next */
const beatOr=ms=>new Promise(done=>{const end=e=>{if(e){if(e.type==='keydown'&&(e.repeat||/^(Shift|Control|Alt|Meta|F\d+)/.test(e.key)))return;e.preventDefault();e.stopImmediatePropagation()}clearTimeout(t);for(const k of['click','keydown'])removeEventListener(k,end,true);$('#ban').classList.remove('hot');done(!!e)},t=setTimeout(end,ms);
  $('#ban').classList.add('hot');for(const k of['click','keydown'])addEventListener(k,end,true)});
/* shows something over the whole battle and takes it away again */
async function scene(html,ms){const b=$('#ban');b.innerHTML=html;const e=b.firstChild;await beatOr(ms);if(e.isConnected){e.animate([{opacity:1},{opacity:0}],{duration:calm?1:170,fill:'forwards'});await new Promise(r=>setTimeout(r,calm?1:160));e.remove()}}
const upper=t=>t[0].toUpperCase()+t.slice(1);

/* ---------- a foe steps up to the table ---------- */
async function foeIntro(f){const art=foeArt(f),n=duel?safe(f.n):f.n,F=FOCUS[art]||[50,14];
  if(!f.boss){sfx.horn();return scene(`<div class="meet"><div class="plate"><i style="${pic(art,1)}"></i><div><small>${duel?`${HERO[f.id].n}, ${HERO[f.id].t}`:f.place}</small><h2>${n}</h2></div></div></div>`,1200)}
  setTimeout(()=>{if(document.querySelector('.lordly')){sfx.roar();shake(16)}},300);sfx.horn();
  return scene(`<div class="lordly"><div class="wide" style="background-image:url(art/${f.board||'board'}.webp)"></div><div class="art" style="background-image:url(art/${art}.webp);background-position:50% ${Math.min(30,F[1])}%"></div><div class="txt"><small>${f.title?upper(f.title):f.place}</small><h2>${n}</h2><p>“${f.line}”</p></div></div>`,2820)}
/* an ordinary foe says his line when the first turn begins, not behind the first hand */
hook('turn',s=>{if(s===0&&G.turn===1&&!duel&&!FOES[G.foe].boss)setTimeout(()=>{if(G?.turn===1&&!G.over)say(FOES[G.foe].line,3200)},calm?100:900)});

/* ---------- the moment after the last blow, before any dialog ---------- */
async function battleEnd(won,title){hint('');if(!won){$('#battle').classList.add('lost');sfx.lose();const b=$('#ban');b.innerHTML=`<div class="fallen"><h2>${title||'You have fallen'}</h2></div>`;await beatOr(1250);b.innerHTML='';return}
  const f=foeInfo(),art=foeArt(f);sfx.win();setTimeout(()=>{const p=document.querySelector('.won .face');if(p)breakFace(p)},380);
  await scene(`<div class="won"><div class="face"><i style="${pic(art,1)}"></i><i class="grey" style="${pic(art,1)}"></i><canvas></canvas><b style="background-image:url(art/tok-foe.webp)"></b></div><div class="ribbon"><h2>Victory</h2><span>${duel?safe(f.n):f.n} is beaten</span></div></div>`,1500)}
/* cracks run over the portrait while its colour goes */
function breakFace(p){const w=p.offsetWidth,h=p.offsetHeight,c=p.querySelector('canvas'),z=Math.min(2,devicePixelRatio||1),g=c.getContext('2d');c.width=w*z;c.height=h*z;g.scale(z,z);p.classList.add('broken');sfx.crack();sfx.heavy();shake(9);
  const L=crackTree({x:w*.52,y:h*.42,r:R(0,1)},7,h*.66,null,1.15),W=w/42,t0=performance.now(),draw=()=>{if(!c.isConnected)return;const go=calm?1:Math.min(1,(performance.now()-t0)/260);g.clearRect(0,0,w,h);g.save();g.translate(1,1.4);g.globalAlpha=.5;drawCracks(g,L,go,W*1.5,'#d8c8b0');g.restore();drawCracks(g,L,go,W*1.7,'#120b09');if(go<1)requestAnimationFrame(draw)};draw();const m=mid(p);burst(m.x,m.y,'stone',22,1.1);burst(m.x,m.y,'dust',12)}
const endLook=()=>{$('#battle').classList.remove('lost');$('#ban').innerHTML=''};
hook('battle',endLook);hook('screen',id=>{if(id!=='battle')endLook()});

/* ---------- the blow stands still for a moment ---------- */
let stopped=0;
async function hitStop(){const now=performance.now();if(calm||now-stopped<260)return;stopped=now;const A=document.getAnimations().filter(n=>n.playState==='running'&&!(n instanceof CSSAnimation)&&!(n instanceof CSSTransition));A.forEach(n=>n.pause());B3.on&&B3.punch(.045);await sleep(65);A.forEach(n=>{try{n.play()}catch{}})}
const dying=t=>{const f=!isH(t)&&findU(G,t);return f&&(f.x.h<=0||f.x.dead)};
{const hurt=FX.hurt;FX.hurt=async(H,src)=>{if(H.some(([t,n,k])=>k==='hit'&&(n>=5||dying(t))))await hitStop();return hurt(H,src)}}

/* ---------- 2D: a card flies to its place and becomes the creature. The 3D board has its own way ---------- */
{let from=null;const reveal=FX.reveal,arrive=FX.arrive;
FX.reveal=async(s,c)=>{from=null;const e=s===0&&hc.get(c.u);if(!B3.on&&!calm&&C[c.id].f!=='spell'){if(e){const k=e.firstChild.getBoundingClientRect(),w=LAY.cw*(+getComputedStyle(e).scale||1);from={id:c.id,x:k.left+k.width/2,y:k.top+k.height/2,w}}else if(s)from={id:c.id,x:innerWidth/2,y:innerHeight/2,w:Math.min(250,innerWidth*.5)}}return reveal(s,c)};
FX.arrive=async(s,x)=>{const a=from;from=null;if(B3.on||!a||a.id!==x.id)return arrive(s,x);syncRow(s);const e=toks.get(x.u);if(!e)return;const p=mid(e),f=document.createElement('div'),k=e.cloneNode(true),z=1.6*p.w/a.w,ms=260+Math.min(8,C[x.id].c)*22;e.style.visibility='hidden';
  f.className='flyer';f.innerHTML=cardHTML(x.id,0,1);f.firstChild.style.setProperty('--w',a.w+'px');k.removeAttribute('data-t');k.style.cssText=`--tw:${p.w}px;scale:${a.w/p.w}`;f.append(k);f.style.cssText=`left:${a.x}px;top:${a.y}px`;$('#battle').append(f);sfx.whoosh();
  const dx=p.x-a.x,dy=p.y-p.h*.46-a.y,lean=Math.max(-14,Math.min(14,-dx*.03));
  f.animate([{transform:'none'},{transform:`translate(${dx*.45}px,${dy*.62-46}px) rotate(${lean}deg) scale(${(1+z)/2})`,offset:.55,easing:'ease-in'},{transform:`translate(${dx}px,${dy}px) rotate(-5deg) scale(${z})`}],{duration:ms,easing:'ease-out',fill:'forwards'});
  f.firstChild.animate([{opacity:1},{opacity:1,offset:.5},{opacity:0,offset:.85},{opacity:0}],{duration:ms,fill:'forwards'});k.animate([{opacity:0},{opacity:0,offset:.4},{opacity:1,offset:.75},{opacity:1}],{duration:ms,fill:'forwards'});
  await sleep(ms-20);const land=arrive(s,x);e.style.visibility='';setTimeout(()=>f.remove(),40);return land}}

/* ---------- a card you drag tilts against the way it is moved ---------- */
let tiltOn=false;
function tilt(){if(tiltOn||calm)return;tiltOn=true;let vx=0,vy=0,lx=ptr.x,ly=ptr.y,last=performance.now(),el=null;const lim=v=>Math.max(-38,Math.min(38,v));
  const f=t=>{const now=inp.drag&&inp.free&&sel?.k==='card'?hc.get(sel.u)?.firstChild:null;if(el&&el!==now)el.style.transform='';el=now;if(!el){tiltOn=false;return}
    const dt=Math.max(.004,Math.min(.05,(t-last)/1000)),k=1-Math.exp(-dt*11);last=t;vx+=((ptr.x-lx)/dt-vx)*k;vy+=((ptr.y-ly)/dt-vy)*k;lx=ptr.x;ly=ptr.y;
    el.style.transform=`perspective(700px) rotateX(${lim(-vy*.03)+14}deg) rotateY(${lim(vx*.03)}deg) scale(1.06)`;requestAnimationFrame(f)};requestAnimationFrame(f)}
addEventListener('pointermove',()=>{if(inp.drag&&inp.free)tilt()});

/* ---------- what just happened: medallions at the left edge ----------
   Every action opens an entry; the blows, deaths and gifts that follow belong to it until the next one opens. */
const LOG=[];let cur=null,logN=0;
$('#stage').insertAdjacentHTML('afterend','<div id="log" role="log" aria-label="What just happened"></div><div id="lpop" role="tooltip"></div>');
$('#mid').insertAdjacentHTML('afterbegin','<i id="knob"></i>');
const KIND={attack:'sword',spell:'spell',play:'hand',power:'star',effect:'rage',phase:'hell',fuse:'fuse'};
const faceOf=(s,id)=>id||(s?foeArt(foeInfo()):HERO[G.p[0].hero].art);
const called=(s,id)=>id?(s?'the enemy ':'your ')+C[id].n:s?(duel?safe(foeInfo().n):foeInfo().n):'you';
/* one sentence or a few: who did what, and what became of it */
function told(q){const A=upper(called(q.s,q.id)),me=q.id?A:q.s?called(1):'You',H=[...q.hits.values()],T=[];
  if(q.kind==='attack'){const h=q.hits.get(q.t);T.push(h?.ward?`${A} attacked ${called(h.s,h.id)}, but the Ward held.`:h?`${A} hit ${called(h.s,h.id)} for ${h.n||0}.`:`${A} attacked.`)}
  else if(q.kind==='spell')T.push(`${q.s?called(1):'You'} cast ${C[q.id].n}.`);else if(q.kind==='play')T.push(`${q.s?called(1):'You'} called ${C[q.id].n}.`);else if(q.kind==='power')T.push(`${me} used ${q.p}.`);else if(q.kind==='fuse')T.push(`${q.s?called(1):'You'} fused two cards into ${C[q.id].n}${q.r>1?' '+'★'.repeat(q.r):''}.`);else if(q.kind==='phase')T.push(`${me}: “${q.p}”`);else T.push(`${A} did what its card says.`);
  const R=H.filter(h=>!(q.kind==='attack'&&h===q.hits.get(q.t))),list=(L,f)=>L.map(f).join(', ').replace(/, ([^,]*)$/,' and $1'),nm=h=>called(h.s,h.id);
  const hurt=R.filter(h=>h.n>0);if(hurt.length)T.push(hurt.length>3?`${hurt.length} targets took damage.`:upper(list(hurt,h=>`${nm(h)} took ${h.n}`))+'.');
  const how=(k,one,many)=>{const L=R.filter(h=>h.how===k&&!h.dead);if(L.length)T.push(upper(L.length>3?`${L.length} creatures`:list(L,nm))+` ${L.length>1?many:one}.`)};
  how('freeze','is frozen','are frozen');how('heal','was healed','were healed');how('bounce','went back to the hand','went back to the hand');how('charm','changed sides','changed sides');how('buff','grew stronger','grew stronger');how('ward','gained Ward','gained Ward');how('stone','turned to stone','turned to stone');
  const D=H.filter(h=>h.dead);if(q.kind==='attack'&&q.back)T.push(`${A} took ${q.back} back.`);if(D.length)T.push(upper(D.length>3?`${D.length} creatures`:list(D,nm))+' died.');if(q.died)T.push(`${A} ${D.length?'died too':'died'}.`);
  return T.join(' ')}
const medal=q=>{const H=[...q.hits.values()].filter(h=>!(h.s===q.s&&h.id===q.id&&q.kind!=='attack')),h=q.hits.get(q.t)||H.find(h=>h.dead)||H[0],n=H.length;
  return`<i class="who${q.s}${q.died?' dead':''}" style="${pic(faceOf(q.s,q.id),1)}"></i><u>${IC[KIND[q.kind]]}</u>${h?`<i class="at who${h.s}${h.dead?' dead':''}" style="${pic(faceOf(h.s,h.id),1)}"></i>${n>1?`<b>×${n}</b>`:h.n?`<b>-${h.n}</b>`:''}`:''}`};
function entry(kind,s,id,o={}){cur={no:++logN,kind,s,id,hits:new Map(),...o};LOG.push(cur);if(LOG.length>24)LOG.shift();const L=$('#log'),b=document.createElement('button');b.className='lm';b.dataset.no=cur.no;L.prepend(b);while(L.children.length>5)L.lastChild.remove();retell()}
/* a phone has no room for the column: there the plate over the bar says what the enemy does */
const slimLog=()=>getComputedStyle($('#log')).display==='none';
function retell(){if(!cur)return;const q=cur,b=$(`#log [data-no="${q.no}"]`);if(b){b.innerHTML=medal(q);b.setAttribute('aria-label',told(q))}if(q.s===1&&slimLog())hint(told(q),0,medal(q));if(popped===q.no)pop(q.no)}
const hit=(t,o={})=>{if(!cur)return;let h=cur.hits.get(t);if(!h){const f=isH(t)?null:findU(G,t);if(!isH(t)&&!f)return;h={s:isH(t)?hs(t):f.s,id:f?.x.id||null};cur.hits.set(t,h)}Object.assign(h,o,o.n?{n:(h.n||0)+o.n}:{})};
const tapFX=(k,f)=>{const o=FX[k];FX[k]=(...a)=>{try{f(...a);retell()}catch(e){console.error(e)}return o(...a)}};
tapFX('turn',()=>{cur=null});
tapFX('reveal',(s,c)=>entry(C[c.id].f==='spell'?'spell':'play',s,c.id));
tapFX('arrive',(s,x)=>{if(cur?.kind==='play'&&cur.u==null&&cur.s===s)cur.u=x.u});
tapFX('power',(s,w)=>entry('power',s,null,{p:w.name||w.n}));
tapFX('attack',(x,t)=>{entry('attack',sideOf(G,x.u)??G.act,x.id,{u:x.u,t});hit(t)});
tapFX('fused',(s,b,r)=>entry('fuse',s,b.id,{u:b.u,r}));
tapFX('phase',p=>entry('phase',1,null,{p:p.line}));
tapFX('cast',(s,o,x,L)=>{if(o.burn)entry('power',s,null,{p:'the fire on this ground'});else if(o.me&&o.me.u!==cur?.u)entry('effect',s,o.me.id,{u:o.me.u});if(cur&&['heal','ward','buff','charm','bounce','stone'].includes(x.o)&&L.length<7)for(const t of L)if(t!==cur.u)hit(t,{how:x.o})});
tapFX('hurt',H=>{for(const[t,n,k]of H){if(cur&&t===cur.u){cur.back=(cur.back||0)+n;continue}hit(t,k==='ward'?{ward:1}:{n})}});
tapFX('freeze',L=>{for(const t of L)hit(t,{how:'freeze'})});
tapFX('die',D=>{for(const d of D){if(cur&&d.x.u===cur.u){cur.died=1;continue}hit(d.x.u,{dead:1})}});
hook('battle',()=>{LOG.length=0;cur=null;popped=0;$('#log').innerHTML='';pop()});
/* the entry in full: the card and what it did */
let popped=0;
function pop(no){const p=$('#lpop'),q=no&&LOG.find(x=>x.no===no),b=q&&$(`#log [data-no="${no}"]`);if(!b){popped=0;p.classList.remove('on');return}popped=no;p.innerHTML=(q.id?cardHTML(q.id):'')+`<div class="plate">${told(q)}</div>`;p.classList.add('on');const r=b.getBoundingClientRect(),h=p.offsetHeight;p.style.left=r.left+92+'px';p.style.top=Math.max(8,Math.min(innerHeight-h-8,r.top+r.height/2-h/2))+'px'}
{const L=$('#log'),no=e=>+e.target.closest('.lm')?.dataset.no||0;L.addEventListener('pointerover',e=>{if(e.pointerType==='mouse')pop(no(e))});L.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')pop()});L.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))pop(no(e))});L.addEventListener('focusout',()=>pop());
L.addEventListener('click',e=>{const n=no(e);if(n&&n!==popped)pop(n)});addEventListener('pointerdown',e=>{if(popped&&!e.target.closest?.('#log'))pop()},true)}
const logList=()=>slimLog()&&LOG.length?`<div class="loglist">${LOG.slice(-6).reverse().map(q=>`<div><span class="lm">${medal(q)}</span><p>${told(q)}</p></div>`).join('')}</div>`:'';

/* ---------- KEYBOARD ---------- */
const KEYS='<p class="keys"><kbd>1</kbd> to <kbd>9</kbd> card, <kbd>←</kbd> <kbd>→</kbd> creature or target, <kbd>Enter</kbd> use, <kbd>P</kbd> power, <kbd>E</kbd> end turn, <kbd>Esc</kbd> back</p>';
let aimed=null,lastU=null;
/* the arrow keys move the same pointer the mouse moves, so the aiming arrow shows what Enter will hit */
function aimAt(t){aimed=t;if(t==null)return;const p=at(t);ptr.x=p.x;ptr.y=p.y}
const byX=(a,b)=>at(a).x-at(b).x,rowOf=t=>t==='h1'?0:t==='h0'?3:sideOf(G,t)?1:2;
function moveAim(dx,dy){const V=valid();
  if(!sel||!V.length&&sel.k==='unit'){const L=G.p[0].b.filter(x=>ready(x)||twins(G,0,x.u).length).map(x=>x.u);if(!L.length)return;const i=L.indexOf(lastU),d=dx||dy;return pickU(L[i<0?(d>0?0:L.length-1):(i+d+L.length)%L.length])}
  if(!V.length)return;if(aimed==null||!V.includes(aimed))return aimAt(best(V));
  if(dx){const L=V.filter(t=>rowOf(t)===rowOf(aimed)).sort(byX),i=L.indexOf(aimed);if(L.length>1)return aimAt(L[(i+dx+L.length)%L.length]);dy=dx}
  const rows=[...new Set(V.map(rowOf))].sort(),r=rows[(rows.indexOf(rowOf(aimed))+dy+rows.length)%rows.length],x=at(aimed).x;aimAt(V.filter(t=>rowOf(t)===r).sort((a,b)=>Math.abs(at(a).x-x)-Math.abs(at(b).x-x))[0])}
/* an enemy creature first, then the enemy hero, then the own side */
const best=V=>V.filter(t=>!isH(t)&&sideOf(G,t)===1).sort(byX)[0]??(V.includes('h1')?'h1':V[0]);
function pickU(u){lastU=u;sfx.click();setSel({k:'unit',u});const V=valid();if(V.length)aimAt(best(V))}
function battleKey(e){if($('#app').dataset.v!=='battle'||!G||e.ctrlKey||e.metaKey||e.altKey||$('#ov').classList.contains('on')||document.querySelector('.vol')||/^(INPUT|TEXTAREA)$/.test(e.target.tagName))return false;
  const k=e.key,foc=e.target.closest?.('button,[data-t]');if(k==='Escape'){if(popped){pop();return true}const t=document.querySelector('.talk');if(t){t.remove();return true}if(sel){setSel(null);return true}if(e.repeat)return true;pause();return true}
  if(busy||G.over||G.act!==0||e.repeat&&!/^Arrow/.test(k))return/^Arrow/.test(k);
  if(/^[1-9]$/.test(k)){const c=G.p[0].hand[k-1];if(!c)return true;sfx.card();const same=sel?.k==='card'&&sel.u===c.u;setSel(same?null:{k:'card',u:c.u});if(!same){const V=valid();aimed=null;if(V.length)aimAt(best(V))}return true}
  if(/^Arrow/.test(k)){moveAim({ArrowLeft:-1,ArrowRight:1}[k]||0,{ArrowUp:-1,ArrowDown:1}[k]||0);return true}
  if(k==='p'||k==='P'){tap($('#pow'),0,0);const V=valid();if(sel?.k==='pow'&&V.length)aimAt(best(V));return true}
  if(k==='e'||k==='E'){$('#end').disabled||endTurn();return true}
  if(k==='Enter'||k===' '){const V=valid();if(sel&&(aimed!=null&&V.includes(aimed)||!V.length&&srcOk(sel)&&sel.k!=='unit')){doIt(sel,V.length?aimed:null);aimed=null;return true}
    if(foc?.matches('.hcard,.tok,#pow,.hero')){tap(foc,0,$('#row0').getBoundingClientRect().top+20);return true}return!!sel}
  return false}
addEventListener('keydown',e=>{if(battleKey(e)){e.preventDefault();e.stopImmediatePropagation()}},true);
return{foeIntro,battleEnd,endLook,logList,KEYS}})();
