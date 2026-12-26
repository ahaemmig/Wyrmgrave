/* ---------- MUSIC: one looping piece per place, blended from one to the next ---------- */
/* exact length of each loop in seconds; the files hold a little more on both ends, so the seam cannot be heard */
const PIECE={title:84.705882,road:77.419355,battle:81.355932,storm:85.714286,boss:82.285714,road2:80,battle2:76.190476,boss2:85.714286,road3:80,battle3:69.565217,boss3:65.753425};
const MUS={want:null,now:null,buf:new Map(),at:{},bus:null};
function musicBus(){const a=context();if(!a)return null;if(!MUS.bus){MUS.bus=a.createGain();MUS.bus.gain.value=level();MUS.bus.connect(master)}return a}
const level=()=>document.hidden?0:VOL.music*VOL.music*1.3;
function musicLevel(){if(MUS.bus)MUS.bus.gain.setTargetAtTime(level(),AC.currentTime,.08);if(VOL.music)playNow()}
async function piece(n){let p=MUS.buf.get(n);if(!p){p=fetch(`music/${n}.mp3`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>AC.decodeAudioData(b));MUS.buf.set(n,p);p.catch(()=>MUS.buf.delete(n));
    while(MUS.buf.size>3)MUS.buf.delete([...MUS.buf.keys()].find(k=>k!==n&&k!==MUS.now?.n))}return p}      // decoded pieces are large, so only a few stay in memory
function fade(o,s){const a=AC,t=a.currentTime;o.g.gain.cancelScheduledValues(t);o.g.gain.setValueAtTime(o.g.gain.value,t);o.g.gain.linearRampToValueAtTime(0,t+s);o.src.stop(t+s+.05);MUS.at[o.n]=(o.from+t-o.t0)%PIECE[o.n]}
/* the calm pieces go on where they stopped, battles start at the top */
function music(n,slow){if(MUS.want===n)return;MUS.want=n;playNow(slow)}
async function playNow(slow){const n=MUS.want;if(MUS.now&&MUS.now.n!==n){fade(MUS.now,slow||(n?1.4:1));MUS.now=null}
  if(!n||MUS.now||!VOL.music||AC?.state!=='running'||!musicBus())return;let b;try{b=await piece(n)}catch{return}if(MUS.want!==n||MUS.now||!VOL.music)return;
  const a=AC,t=a.currentTime+.03,g=a.createGain(),src=a.createBufferSource(),calmOne=/^(title|road)/.test(n),from=calmOne?MUS.at[n]||0:0;src.buffer=b;src.loop=true;src.loopStart=.3;src.loopEnd=.3+PIECE[n];
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+(from?1.4:.25));src.connect(g);g.connect(MUS.bus);src.start(t,.5+from);MUS.now={n,src,g,t0:t,from}}
/* which piece belongs to this moment */
function score(){const v=$('#app').dataset.v;const act=S.hero?v==='map'?actN:actOf(Math.min(S.node,FOES.length-1)):0;if(v==='map'||v==='build'&&BD.camp)return music(['road','road2','road3'][act]);if(v==='scene')return music({act1:'title',act2:'road2',act3:'road3',end:'boss2'}[$('#scene').dataset.k]);if(v!=='battle')return music('title');if(!G||G.over)return;
  if(duel)return music(duel.piece||=Math.random()<.5?'battle':'storm');const f=FOES[G.foe],a=actOf(G.foe);music(a===2?G.foe===27||G.foe===20?'boss3':'battle3':a===1?f.board==='board-heaven'?'boss2':f.boss?'boss':'battle2':f.boss?'boss':[1,5,8].includes(G.foe)?'storm':'battle')}
/* browsers allow sound only after the first tap or key */
function wake(){const a=context();if(!a)return;if(a.state==='running')playNow();else a.resume().then(()=>playNow()).catch(()=>{})}
for(const e of['pointerdown','pointerup','keydown'])addEventListener(e,()=>{if(AC?.state!=='running')wake()},true);
document.addEventListener('visibilitychange',musicLevel);

/* ---------- volume ---------- */
function sndIcons(){const off=!VOL.music&&!VOL.fx;document.querySelectorAll('.snd').forEach(b=>{b.innerHTML=off?IC.mute:IC.sound;b.classList.toggle('off',off);b.setAttribute('aria-label','Sound and music')})}
function setVol(k,v){VOL[k]=v;keepVol();if(out)out.gain.setTargetAtTime(.5*VOL.fx,AC.currentTime,.03);if(k==='music'){if(v)wake();musicLevel()}sndIcons()}
function closeVol(focus){const p=document.querySelector('.vol');if(!p)return;const b=p.from;p.remove();b?.setAttribute('aria-expanded','false');if(focus)b?.focus()}
function openVol(b){const d=document.createElement('div');d.className='vol panel';d.from=b;d.setAttribute('role','group');d.setAttribute('aria-label','Sound and music');b.setAttribute('aria-expanded','true');
  d.innerHTML=[['music','Music'],['fx','Effects']].map(([k,n])=>`<label>${n}<input type="range" min="0" max="100" step="5" data-k="${k}" value="${Math.round(VOL[k]*100)}"></label>`).join('')+'<button class="btn alt"></button>';
  const btn=d.querySelector('button'),name=()=>btn.textContent=VOL.music||VOL.fx?'Turn all sound off':'Turn sound on';name();
  d.oninput=e=>{setVol(e.target.dataset.k,e.target.value/100);name()};d.onchange=e=>{if(e.target.dataset.k==='fx')sfx.card()};
  btn.onclick=()=>{const on=!(VOL.music||VOL.fx);setVol('music',on?.6:0);setVol('fx',on?1:0);d.querySelectorAll('input').forEach(i=>i.value=VOL[i.dataset.k]*100);name();sfx.click()};
  $('#app').append(d);const r=b.getBoundingClientRect(),w=d.offsetWidth;d.style.top=r.bottom+10+'px';d.style.left=Math.max(8,Math.min(innerWidth-w-8,r.right-w))+'px';d.querySelector('input').focus({preventScroll:true})}
document.querySelectorAll('.snd').forEach(b=>b.onclick=()=>{const o=document.querySelector('.vol'),same=o?.from===b;closeVol();if(!same){sfx.click();openVol(b)}});
addEventListener('pointerdown',e=>{if(!e.target.closest?.('.vol,.snd'))closeVol()},true);
addEventListener('keydown',e=>{if(e.key==='Escape'&&document.querySelector('.vol')){e.stopPropagation();closeVol(true)}},true);
