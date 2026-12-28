/* ---------- HELP FOR NEW PLAYERS: hints in the first battle, the book "How to play", a word after a defeat ----------
   Guide.book(page), Guide.tip(g) one sentence or '', Guide.reset() shows the hints again */
const Guide=(()=>{
  const KEY='wyrmgrave-guide',seen=new Set();try{const j=JSON.parse(localStorage.getItem(KEY)||'null');if(Array.isArray(j?.seen))for(const k of j.seen)if(typeof k==='string')seen.add(k)}catch{}
  const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify({seen:[...seen]}))}catch{}};
  const learn=k=>{if(!seen.has(k)){seen.add(k);keep()}};

  /* ---------- hints ---------- */
  const me=()=>G.p[0],finger=()=>matchMedia('(pointer:coarse)').matches,nameOf=x=>C[x.id].n;
  const playable=()=>{const L=me().hand.filter(c=>canPlay(G,0,c));return L.find(c=>C[c.id].f!=='spell')||L[0]};
  const guardOf=()=>me().b.some(ready)&&G.p[1].b.find(x=>x.h>0&&has(x,'guard')&&!has(x,'veil'));
  const fresh=()=>me().b.find(x=>x.sick&&!x.ice&&x.a>0&&!has(x,'charge')),twin=()=>me().b.find(x=>twins(G,0,x.u).length);
  /* on: the thing it speaks of, or nothing while its moment has not come. note: it only tells, nobody has to act.
     The first one in this order that is due and not known yet is shown. All of them stay under 90 letters. */
  const HINT={
    goal:{note:1,on:()=>heroEl(1)?.querySelector('.hp'),t:()=>`This is ${foeInfo().n}. Bring this number down to zero and you win.`},
    play:{again:1,on:()=>{const c=playable();return c&&hc.get(c.u)},t:()=>{const c=C[playable().id],p=me().mana;return`This card costs ${c.c} mana and you have ${p}. `+(c.tg&&c.f==='spell'?finger()?'Tap it, then its target.':'Drag it onto a target.':finger()?'Tap it, then tap the board.':'Drag it onto the board.')}},
    guard:{note:1,on:()=>{const x=guardOf();return x&&toks.get(x.u)},t:()=>`${nameOf(guardOf())} is a Guard. You have to attack it before anything else.`},
    attack:{again:1,on:()=>{const x=me().b.find(ready);return x&&toks.get(x.u)},t:()=>`Now it can attack. ${finger()?'Tap it, then an enemy.':'Drag it onto an enemy.'} Creatures strike back.`},
    twins:{note:1,on:()=>{const x=twin();return x&&toks.get(x.u)},t:()=>`Two of a kind. ${finger()?'Tap one, then the other':'Drag one onto the other'} to fuse them into a stronger one.`},
    wait:{note:1,on:()=>{const x=fresh();return x&&toks.get(x.u)},t:()=>'New creatures rest. This one can attack from your next turn on.'},
    power:{note:1,on:()=>canPow(G,0)&&!playable()&&$('#pow'),t:()=>`Mana left over? ${powOf(G,0).n} is your power. It costs ${powCost(G,0)}, once each turn.`},
    end:{on:()=>!playable()&&!canPow(G,0)&&!me().b.some(ready)&&$('#end'),t:()=>'Nothing left to do. End your turn'+(me().cap<10?': the next one brings one more mana.':'.')}};
  /* only in the first fight of a campaign, and never against another player */
  const first=()=>G&&!duel&&G.foe===0&&S.node===0&&!S.done;
  const calmNow=()=>first()&&Settings.get('hints')!==false&&!busy&&!G.over&&G.act===0&&!sel&&!inp.drag&&$('#app').dataset.v==='battle'&&!$('#ov').classList.contains('on');
  const next=()=>Object.keys(HINT).find(k=>!seen.has(k)&&HINT[k].on());
  let cur='',el=null,box=null,line=null,since=0,wait=0,raf=0,open=false,pos=null,sig='',placed=0,told={},near=[],hand=null;

  function build(){box=document.createElement('div');box.id='gh';box.className='plate';box.setAttribute('role','status');box.innerHTML='<p></p><div><button class="btn quiet" id="ghok">Got it</button><button class="btn quiet" id="ghno">No more hints</button></div>';
    line=document.createElement('div');line.id='ghl';line.setAttribute('aria-hidden','true');line.innerHTML='<svg><path class="a"/><path class="b"/><path class="c"/></svg><svg><path class="r"/></svg>';$('#battle').append(line,box);
    $('#ghok').onclick=()=>{sfx.click();done(cur)};$('#ghno').onclick=()=>{sfx.click();if(Settings.set)Settings.set('hints',false);else for(const k in HINT)learn(k);cur='';shut()}}
  function done(k){if(!k)return;learn(k);if(k===cur)cur='';shut();step()}
  /* what a player does without being told, nobody has to tell him */
  function watch(){const p=me(),now=new Set(p.hand.map(c=>c.u));if(hand&&G.act===0&&[...hand].some(u=>!now.has(u)))learn('play');hand=now;if(p.b.some(x=>x.used))learn('attack');if(p.pow)learn('power');if(p.b.some(x=>rankOf(x.id)>1))learn('twins')}
  /* its moment is over: only playing and attacking are worth saying a second time */
  function past(k){if(HINT[k].again&&!seen.has(k)&&!told[k])told[k]=1;else learn(k);if(k===cur)cur=''}
  function step(){if(!first()){cur='';return shut()}watch();if(cur&&seen.has(cur))cur='';if(!calmNow())return shut();if(cur&&!HINT[cur].on())past(cur);
    const k=cur||next();if(!k)return shut();if(k===cur&&open)return;shut();if(!wait)wait=setTimeout(()=>{wait=0;if(!calmNow())return;const k=cur&&HINT[cur].on()?cur:next();if(k)show(k)},cur?160:650)}
  function shut(){clearTimeout(wait);wait=0;if(!open)return;open=false;cancelAnimationFrame(raf);box.classList.remove('on');line.classList.remove('on')}
  function show(k){if(!box?.isConnected)build();if(k!==cur||!since){since=performance.now()}cur=k;open=true;box.dataset.k=k;const t=HINT[k].t();box.firstChild.textContent=t;$('#ghok').hidden=!HINT[k].note;pos=null;sig='';placed=0;frame();box.classList.add('on');line.classList.add('on')}
  const T0=()=>2600+46*box.firstChild.textContent.length;
  function frame(){if(!open)return;raf=requestAnimationFrame(frame);if(!calmNow())return shut();el=HINT[cur].on();if(!el)return step();
    /* read long enough, and something else is waiting to be said */
    if(HINT[cur].note&&performance.now()-since>T0()&&!box.contains(document.activeElement)&&!box.matches(':hover')&&Object.keys(HINT).some(k=>k!==cur&&!seen.has(k)&&HINT[k].on()))return done(cur);
    const r=el.getBoundingClientRect();if(!r.width)return;settle(r);draw(r)}
  /* ---- where the plate goes: close to its thing, but on nothing that can be played, hit or read ---- */
  const KEEP=[['.tok,.hero,#pow,#end,#battle .corner>*,#hint:not(:empty)',9000],['.hcard',5000],['.say',6000],['.mana,.cnt,#log .lm,.hn,#battle .plate:not(#gh):not(#hint)',2500]];
  function settle(r){/* a card under the mouse is large and lies on top; the plate does not dodge it */if(pos&&document.querySelector('.hcard.big'))return;
    const w=box.offsetWidth,h=box.offsetHeight,W=innerWidth,H=innerHeight,O=[];for(const[q,c]of KEEP)for(const e of document.querySelectorAll(q)){const b=e.getBoundingClientRect();if(b.width&&!(el!==e&&el.contains(e))&&(e.id!=='hint'||getComputedStyle(e).opacity>.05))O.push([b.left-6,b.top-6,b.right+6,b.bottom+6,c,e===el||e.contains(el)])}
    near=O;const s=O.map(o=>o.slice(0,4).map(v=>Math.round(v/6)).join()).join('|')+w+h+W+H+Math.round(r.left/6)+','+Math.round(r.top/6);if(s===sig)return;const now=performance.now();if(pos&&now-placed<180)return;sig=s;placed=now;
    const cx=r.left+r.width/2,cy=r.top+r.height/2,cost=(x,y)=>{let v=0;for(const o of O){const a=Math.min(x+w,o[2])-Math.max(x,o[0]),b=Math.min(y+h,o[3])-Math.max(y,o[1]);if(a>0&&b>0)v+=o[4]+a*b*.4}
        const gx=Math.max(x-r.right,r.left-x-w,0),gy=Math.max(y-r.bottom,r.top-y-h,0),g=Math.hypot(gx,gy);if(g<30)v+=(30-g)*60;v+=g*3+Math.abs(x+w/2-cx)*.6+Math.abs(y+h/2-cy)*.3;return v},
      cross=(x,y)=>{let n=0;const px=Math.max(x,Math.min(x+w,cx)),py=Math.max(y,Math.min(y+h,cy));for(let i=1;i<8;i++){const a=px+(cx-px)*i/8,b=py+(cy-py)*i/8;if(O.some(o=>!o[5]&&a>o[0]&&a<o[2]&&b>o[1]&&b<o[3]))n++}return n*900};
    let best=null;for(let y=8;y<=H-h-8;y+=10)for(let x=8;x<=W-w-8;x+=12){let v=cost(x,y);if(best&&v>=best.v)continue;v+=cross(x,y);if(!best||v<best.v)best={x,y,v}}
    if(!best)best={x:8,y:8,v:0};if(pos&&cost(pos.x,pos.y)+cross(pos.x,pos.y)<best.v+260)return;pos=best;box.style.translate=`${pos.x}px ${pos.y}px`}
  /* the arrow from the plate to its thing, drawn anew in every frame because the thing may move */
  function draw(r){const b={l:pos.x,t:pos.y,r:pos.x+box.offsetWidth,b:pos.y+box.offsetHeight},cx=r.left+r.width/2,cy=r.top+(el.classList.contains('hcard')?r.height*.3:r.height/2),mx=(b.l+b.r)/2,my=(b.t+b.b)/2;
    const cut=(x,y,q,m)=>{/* from the middle of a box towards a point: where the line leaves the box */const ox=(q.l+q.r)/2,oy=(q.t+q.b)/2,dx=x-ox,dy=y-oy,k=Math.min(dx?((q.r-q.l)/2+m)/Math.abs(dx):9,dy?((q.b-q.t)/2+m)/Math.abs(dy):9,1);return[ox+dx*k,oy+dy*k]};
    const side=cy>b.b?[Math.max(b.l+24,Math.min(b.r-24,cx)),b.b]:cy<b.t?[Math.max(b.l+24,Math.min(b.r-24,cx)),b.t]:cut(cx,cy,b,0),[ax,ay]=side,tok=el.classList.contains('tok');
    /* a creature is touched between its two numbers, from below or from above; everything else where the line meets it */
    const[tx,ty]=tok&&b.t>r.bottom?[cx,r.bottom-3]:tok&&b.b<r.top?[cx,r.top-3]:cut(ax,ay,{l:r.left,r:r.right,t:r.top,b:r.bottom},5),d=Math.hypot(tx-ax,ty-ay)||1,ux=(tx-ax)/d,uy=(ty-ay)/d,P=line.firstChild.children,bend=Math.min(14,d*.12)*(ax<innerWidth/2?1:-1);
    /* would it run over a creature, a number or a hero? then only the last piece of it, right at the thing, and a ring around the thing */
    let far=false;if(d>44)for(let i=1;i<16&&!far;i++){const k=i/16,q=k*(1-k)*2,x=ax+(tx-ax)*k-uy*bend*q,y=ay+(ty-ay)*k+ux*bend*q;far=near.some(o=>!o[5]&&o[4]>2500&&x>o[0]&&x<o[2]&&y>o[1]&&y<o[3])}
    const sx=far?tx-ux*34:ax,sy=far?ty-uy*34:ay,free=!far||!near.some(o=>!o[5]&&sx>o[0]&&sx<o[2]&&sy>o[1]&&sy<o[3]),w=far?0:bend,g=5,L=r.left-g,T1=r.top-g,R1=r.right+g,B=r.bottom+g,c=14;
    line.firstChild.style.opacity=free?1:0;const m=`M${sx} ${sy}Q${(sx+tx)/2-uy*w} ${(sy+ty)/2+ux*w} ${tx-ux*9} ${ty-uy*9}`;P[0].setAttribute('d',m);P[1].setAttribute('d',m);P[2].setAttribute('d',`M${tx} ${ty}L${tx-ux*17-uy*9} ${ty-uy*17+ux*9}L${tx-ux*12} ${ty-uy*12}L${tx-ux*17+uy*9} ${ty-uy*17-ux*9}Z`);
    line.lastChild.firstChild.setAttribute('d',far?`M${L+c} ${T1}H${R1-c}Q${R1} ${T1} ${R1} ${T1+c}V${B-c}Q${R1} ${B} ${R1-c} ${B}H${L+c}Q${L} ${B} ${L} ${B-c}V${T1+c}Q${L} ${T1} ${L+c} ${T1}Z`:'');
    line.style.setProperty('--ux',-ux*5+'px');line.style.setProperty('--uy',-uy*5+'px')}
  hook('render',step);hook('screen',()=>{cur='';hand=null;shut()});hook('battle',()=>{cur='';hand=null;told={};shut();step()});
  /* switched on again in the settings: all of them once more */
  hook('setting',(k,v)=>{if(k!=='hints')return;if(v){seen.clear();told={};keep()}step()});
  hook('turn',s=>{if(s===1&&first()){if(cur&&cur!=='end')past(cur);learn('end');cur='';shut()}});

  /* ---------- a word after a defeat: what really happened in this battle ---------- */
  const T={};let snap=null,lastTip='';const zero=()=>{Object.assign(T,{turns:0,mana:0,idle:0,power:0,blows:0,face:0,burn:0});snap=null};zero();
  hook('battle',zero);
  hook('render',()=>{if(!G||duel||busy||G.act!==0||G.over)return;const p=me();let m=p.mana,w=0;for(const c of p.hand.filter(c=>canPlay(G,0,c)).map(c=>C[c.id].c).sort((a,b)=>b-a))if(c<=m){m-=c;w+=c}const pw=canPow(G,0);if(pw&&m>=powCost(G,0))w+=powCost(G,0);snap={mana:w,idle:p.b.filter(ready).length,power:pw?1:0}});
  hook('turn',s=>{if(s!==1||duel)return;T.turns++;if(snap){T.mana+=snap.mana;T.idle+=snap.idle;T.power+=snap.power}snap=null});
  const hurt0=FX.hurt;FX.hurt=(H,src)=>{for(const[t,n,k]of H)if(t==='h0'&&k==='hit'){if(src){T.blows++;T.face+=n}else T.burn+=n}return hurt0(H,src)};
  function tip(g){try{const f=FOES[g.foe];if(!f)return'';const p=g.p[0],e=g.p[1],D=S.deck,n=D.length,L=[],say=(w,t)=>w>0&&L.push([w,t]),guards=D.filter(i=>C[i].k?.includes('guard')).length,cre=D.filter(i=>C[i].f!=='spell').length,dear=p.hand.filter(c=>C[c.id].c>p.cap).length,pow=powOf(g,0);
      if(e.hp>0&&e.hp<=4)say(9-e.hp,`${f.n} had ${e.hp} health left. One more blow would have done it.`);
      if(T.mana>=6&&T.mana/T.turns>=1.2)say(3+T.mana/T.turns,T.power>=3?`You left ${T.mana} mana unspent. ${pow.n} alone could have been used in ${T.power} more turns.`:`You left ${T.mana} mana unspent that your cards could have used.`);
      if(T.idle>=3)say(2.5+T.idle*.4,`Your creatures passed up ${T.idle} attacks they could have made.`);
      if(T.face>=14&&guards<3)say(3+T.face/12,`Creatures struck you for ${T.face} damage. Your deck has ${guards?guards>1?guards+' Guards':'one Guard':'no Guard'} to stand in their way.`);
      if(dear>1&&p.cap>2)say(2+dear,`You fell with ${dear} cards in hand that cost more than your ${p.cap} mana. Cheaper cards would have come in time.`);
      if(cre<n*.45)say(4,`Only ${cre} of your ${n} cards are creatures. More of them would hold the line.`);
      if(S.fresh?.length>2)say(3.6,`${S.fresh.length} new cards wait in your collection, and you have not looked at them yet.`);
      const r=[...new Set(D)].find(i=>rankOf(i)===1&&D.filter(x=>x===i).length>1&&n>MIN);if(r&&f.fuses)say(3.2,`${f.n} fuses creatures. You can do the same: you own two copies of ${C[r].n}.`);
      if(T.burn>=14)say(3+T.burn/14,`Powers and spells dealt ${T.burn} damage to you. Time was on the side of ${f.n}: attack sooner.`);
      if(g.turn<=6)say(3,`It was over in ${g.turn} turns. Creatures that cost 1 or 2 mana buy you time.`);
      if(f.trait)say(1.5,`Know your enemy. ${f.trait.split(/(?<=\.)\s/)[0]}`);say(1,`${f.n} had ${Math.max(0,e.hp)} of ${e.max} health left. Trade creatures first, then strike the hero.`);
      L.sort((a,b)=>b[0]-a[0]);const t=(L.find(q=>q[1].slice(0,14)!==lastTip)||L[0])[1];lastTip=t.slice(0,14);return t}catch(x){console.error(x);return''}}

  /* ---------- the book ---------- */
  const PAGES=[
    ['Turn','Your turn','Each turn you draw a card and gain one mana crystal, up to ten. All your mana comes back. Play cards, attack, use your power once, then end your turn. Bring the enemy hero to zero health to win.',
      ()=>`<ol class="gt"><li><i class="back"></i><span>Draw a card</span></li><li><i class="gems">${IC.gem.repeat(4)}</i><span>One more mana</span></li><li><i class="two">${cardHTML('spearman',null,1)}${cardHTML('firebolt',null,1)}</i><span>Play and attack</span></li><li><i class="endb"><u>End turn</u></i><span>The enemy’s turn</span></li></ol>`],
    ['Cards','Reading a card','Pay the cost and drag the card onto the board. A creature stays and fights for you. A spell acts once and is gone. Cards that glow green can be played now. An empty deck is refilled with used cards.',
      ()=>`<div class="gc"><ul class="l"><li style="--y:8%">Cost in mana</li><li style="--y:91%">Attack</li></ul>${cardHTML('cleric')}<ul class="r"><li style="--y:8%">Its people</li><li style="--y:76%">What it does</li><li style="--y:91%">Defense</li></ul></div><div class="gs">${cardHTML('firebolt',null,1)}<span>A spell</span></div>`],
    ['Fight','Attack and defense','A creature rests on the turn it arrives, then attacks once a turn. Drag it onto an enemy. Both deal their attack to each other, and damage stays. At zero defense a creature dies. A Guard must be attacked first.',
      ()=>`<div class="gf"><figure>${cardHTML('spearman',{a:3,h:1,m:2},1)}<b class="hit">${STAR}<span>-1</span></b><figcaption>Lives, with 1 left</figcaption></figure><i class="vs">${IC.sword}</i><figure class="dead">${cardHTML('slime',{a:1,h:0,m:3},1)}<b class="hit">${STAR}<span>-3</span></b><figcaption>Dies</figcaption></figure><figure class="g">${cardHTML('shieldbearer',null,1)}<figcaption>Guard: attack this one first</figcaption></figure></div>`],
    ['Fuse','Two become one','Two copies of a card make a stronger ★★ card, three make a ★★★ card with an extra keyword. Fuse them in your deck before a battle, or drag a creature onto its twin on the board.',
      ()=>`<div class="gu"><figure class="pair">${cardHTML('spearman',null,1)}${cardHTML('spearman',null,1)}<figcaption>Two copies</figcaption></figure><i class="vs">${IC.fuse}</i><figure>${cardHTML('spearman+',null,1)}<figcaption>Stronger</figcaption></figure><figure class="three">${cardHTML('spearman++',null,1)}<figcaption>From three copies</figcaption></figure></div>`],
    ['Keywords','The gold words','',()=>`<label class="gq"><span>Rest the mouse or a finger on any card to read what its gold words mean.</span><input type="search" id="gfind" placeholder="Search a word" aria-label="Search the keywords" autocomplete="off" spellcheck="false"></label><dl class="gk" id="gk"></dl>`]];
  const words=()=>[...Object.keys(KW).filter(kwLive).map(k=>[{guard:'shield',ward:'halo',charge:'sword'}[k]||k,...KW[k]]),...Object.keys(WORDS).map(k=>[{freeze:'chill',arrival:'hand',last:'last',armor:'anvil'}[k],...WORDS[k]])].sort((a,b)=>a[1].localeCompare(b[1]));
  const list=q=>{q=q.trim().toLowerCase();const L=words().filter(w=>!q||(w[1]+' '+w[2]).toLowerCase().includes(q));$('#gk').innerHTML=L.map(w=>`<div>${IC[w[0]]||IC.star}<dt>${w[1]}</dt><dd>${w[2]}</dd></div>`).join('')||'<p>No such word. The mountain has not heard of it either.</p>'};
  let page=0;
  function turn(i,focus){page=Math.max(0,Math.min(PAGES.length-1,i));const[,h,t,pic]=PAGES[page],b=$('#gbp'),last=page===PAGES.length-1;b.dataset.p=page;b.innerHTML=`<div class="gp" data-notip>${pic()}</div>${t?`<div class="gx"><h3>${h}</h3><p>${t}</p></div>`:''}`;b.setAttribute('aria-label',h);
    document.querySelectorAll('#gbt button').forEach((e,k)=>{e.setAttribute('aria-selected',k===page);e.tabIndex=k===page?0:-1;if(k===page&&focus)e.focus({preventScroll:true})});$('#gnext').textContent=last?'Got it':'Next';$('#gclose').hidden=last;if(last){list('');$('#gfind').oninput=e=>list(e.target.value)}
    b.scrollTop=0;if(!calm)b.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.8,.3,1)'})}
  /* back: what to open again afterwards, for example the pause menu */
  function book(p=0,back){const close=()=>{closeDlg();if(typeof back==='function')back()};const i=typeof p==='string'?PAGES.findIndex(q=>q[0].toLowerCase()===p.toLowerCase()):p|0,o=dialog(`<h2>How to play</h2><div id="gbt" role="tablist" aria-label="Pages">${PAGES.map(q=>`<button role="tab" aria-controls="gbp">${q[0]}</button>`).join('')}</div><div id="gbp" role="tabpanel"></div><div class="rowb"><button class="btn" id="gnext">Next</button><button class="btn quiet" id="gclose" data-esc>Close</button></div>`,'wide')||$('#ov');
    o.querySelector('#gbt').parentNode.classList.add('gbook');turn(i<0?0:i);$('#gclose').onclick=()=>{sfx.click();close()};$('#gnext').onclick=()=>{sfx.card();if(page===PAGES.length-1)close();else turn(page+1)};$('#gbt').onclick=e=>{const k=[...$('#gbt').children].indexOf(e.target.closest('button'));if(k>=0){sfx.card();turn(k)}};
    $('#gnext').focus({preventScroll:true});
    o.querySelector('.gbook').onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d||e.target.id==='gfind')return;e.preventDefault();e.stopPropagation();const k=page+d;if(k<0||k>=PAGES.length)return;sfx.card();turn(k,e.target.closest('#gbt'))};
    let x0=null;const b=$('#gbp');b.ontouchstart=e=>{x0=e.touches[0]};b.ontouchend=e=>{if(!x0)return;const q=e.changedTouches[0],dx=q.clientX-x0.clientX,dy=q.clientY-x0.clientY;x0=null;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*2){const k=page+(dx<0?1:-1);if(k>=0&&k<PAGES.length){sfx.card();turn(k)}}}}
  return{book,tip,reset(){seen.clear();told={};cur='';keep();step()},get hint(){return open?cur:''},HINT}})();
