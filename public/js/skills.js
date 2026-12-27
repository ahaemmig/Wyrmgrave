/* The hero's power in the campaign: choosing a way after Act I and Act II, and what the stronger powers look like. */
const skillEl=k=>skillRank(k)>1?WAYS[S.hero][k[0]].el:'gold';
const HEROIC={knight:'order',mage:'dragon',binder:'beast',grave:'grave',storm:'storm'};
/* the round button of a power: the painting of its way, and one star more with every rank */
const emblem=(hero,k)=>{const r=skillRank(k),w=r>1?WAYS[hero][k[0]]:null;return`<span class="pic" style="${w?pic(w.art,1):''}"></span>${w?'':IC[HEROIC[hero]]}<span class="stars">${r>1?IC.star.repeat(r):''}</span>`};
const skillVars=(hero,k)=>{const c=EL[skillRank(k)>1?WAYS[hero][k[0]].el:'gold'];return`--e:${c[0]};--e2:${c[1]}`};

/* ---------- THE CHOICE ---------- */
const skillDue=()=>!!S.hero&&rankAt(S.node)>skillRank(S.skill);
function skillStep(){const r=rankAt(S.node),now=powAt(S.hero,S.skill),kept=skillRank(S.skill)>1?S.skill[0]:null;sfx.choir();
  const one=w=>{const W=WAYS[S.hero][w],p=W.r[r-2],up=r===2?W.r[1]:null;return`<button class="panel" data-w="${w}" aria-pressed="false" style="${skillVars(S.hero,w+r)}"><i style="background-image:url(art/${W.art}.webp)"></i><small>${W.t}${kept===w?', your way so far':''}</small><h3>${p.n}</h3><b>${p.c} mana</b><span>${p.txt}</span>${up?`<em>Later: ${up.n}. ${up.txt}</em>`:''}</button>`};
  const d=dialog(`<h2>Your power grows</h2><p>${HERO[S.hero].n} has outgrown ${now.n} (${now.c} mana: ${now.txt.replace(/\.$/,'')}). Choose what becomes of it.${r===2?' After Act II it grows once more, and you may change your way then.':' This choice lasts until the end.'}</p><div class="ways">${one('a')}${one('b')}</div><button class="btn" id="y" disabled>Choose a way</button>`,'bare');let w=null;
  d.querySelector('.ways').onclick=e=>{const b=e.target.closest('[data-w]');if(!b)return;w=b.dataset.w;sfx.card();d.querySelectorAll('[data-w]').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#y').disabled=false;$('#y').textContent=`Take ${WAYS[S.hero][w].r[r-2].n}`};
  $('#y').onclick=()=>{S.skill=w+r;save();skillShow()}}
async function skillShow(){const p=powAt(S.hero,S.skill),c=EL[skillEl(S.skill)],d=dialog(`<div class="risen pw r${skillRank(S.skill)}" style="${skillVars(S.hero,S.skill)}">${emblem(S.hero,S.skill)}</div><h2>${p.n}</h2><p>${p.c} mana. ${p.txt}</p><button class="btn" id="n" data-esc>Continue</button>`,'bare');
  $('#n').onclick=()=>{closeDlg();drawMap();lead($('#fight'))};const e=d.querySelector('.risen'),m=mid(e);
  sfx.fuse();spiral(m.x,m.y,620,Math.min(innerWidth,innerHeight)*.42,skillEl(S.skill));e.animate([{transform:'scale(.2)',filter:'brightness(5)',opacity:0},{transform:'scale(.7)',filter:'brightness(3)',opacity:1,offset:.6},{transform:'scale(1.2)',filter:'brightness(1.6)',offset:.8},{transform:'none',filter:'none'}],{duration:calm?200:900});await sleep(640);
  if(!e.isConnected||!$('#ov').classList.contains('on'))return;sfx.forge();flash(m.x,m.y,c[0],360,520);ring(m.x,m.y,c[0],innerWidth*.4,720,18);burst(m.x,m.y,skillEl(S.skill),60,1.7);if(!calm)rays(m.x,m.y,c[0],2200,Math.max(innerWidth,innerHeight)*.5)}
/* the power on the map: what it does now and when it grows */
function skillInfo(){const p=powAt(S.hero,S.skill),r=skillRank(S.skill);
  dialog(`<div class="risen pw r${r}" style="${skillVars(S.hero,S.skill)}">${emblem(S.hero,S.skill)}</div><h2>${p.n}</h2><p>${p.c} mana, once each turn. ${p.txt}</p><p class="next">${r===3?'It cannot grow any further.':`It grows when ${FOES[ACTS[r-1].to].n} falls, at the end of ${ACTS[r-1].n}.`}</p><button class="btn" id="n" data-esc>Close</button>`,'slim');$('#n').onclick=closeDlg}
$('#mpow').onclick=()=>{sfx.click();skillInfo()};

/* ---------- IN BATTLE ---------- */
/* where the next creature of side 0 will stand */
const spot=()=>{const r=$('#row0').getBoundingClientRect(),n=G.p[0].b.length,w=LAY.tw,gap=Math.min(w*.14,12);return{x:r.left+r.width/2+n/2*(w+gap),y:r.top+r.height/2,w,h:w*1.2}};
/* one entry per way; r is the rank (2 or 3), x the step of the power, L its targets */
const SKILLFX={
  knight:{
    async a(r){const p=spot();sfx.horn();if(r>2){await lightSwordFall(p,1.2);shake(12)}else await pillar(p,1);burst(p.x,p.y,'steel',14*r,1.2);ring(p.x,p.y,'#ffe9b0',80*r,460,12)},
    async b(r,src){const p=spot();sfx.horn();sfx.blade();dome(src.x,src.y+src.h*.5,src.w*(.75+.25*r),src.h*(.8+.2*r),'#ffe08a',900);runeCircle(src.x,src.y+src.h*.45,src.w*.4*r,'#ffd05a',760,.4);if(r>2)ring(src.x,src.y,'#ffd98a',innerWidth*.35,640,14);burst(p.x,p.y,'steel',12*r);await sleep(240)}},
  mage:{
    async a(r,src,x,L){const p=at(L[0]);charge(src,'fire',r*.6);if(r>2){sfx.roar();runeCircle(src.x,src.y,src.w*.8,'#ff8a1e',620);await sleep(140);beamTo(src,p,'fire',460,1.2);await breath(src,p,'fire',420)}else{sfx.fire();await shoot(src,p,'fire',{ms:340,size:1.35})}sfx.fire();fireHit(p,r>2?1.6:1.15);shake(r*5)},
    async b(r,src,x,L){const p=at(L[0]);if(x.o==='freeze'){ring(p.x,p.y,'#8fe4ff',p.w*.7*r,420,10);return}sfx.ice();charge(src,'frost',r*.6);if(r>2){beamTo(src,p,'frost',430,1);await sleep(110);iceRow(src,p,1.1);await sleep(210)}else await shoot(src,p,'frost',{ms:320,size:1.2});await iceHit(p,r>2?1.6:1.1);shake(r*4)}},
  binder:{
    async a(r,src,x,L){const p=at(L[0]);r>2?sfx.roar():sfx.buff();charge(p,'fire',r*.7);await shoot(src,p,'rage',{ms:280,size:r*.55});if(r>2){runeCircle(p.x,p.y+p.h*.45,p.w*.9,'#ff6a36',760,.4);claws(p.x-20,p.y,1.1);shake(9)}spiral(p.x,p.y,420,60*r,'rage');flash(p.x,p.y,'#ff6a36',70*r,300)},
    async b(r,src,x,L){if(x.o==='summon'){const p=spot();sfx.horn();burst(p.x,p.y+p.h*.3,'dust',16*r,1.2);if(r>2){const b=rowBox(0);for(let i=0;i<7;i++)burst(b.x0+(b.x1-b.x0)*(.1+.8*i/6),b.y+LAY.tw*.5,'dust',8,1);shake(8)}await sleep(150);return}
      sfx.buff();if(r>2){ring(src.x,src.y,'#c8e07a',innerWidth*.45,640,14);for(const t of L)leafStorm(at(t),.9,14);await sleep(260)}else{const p=at(L[0]);await shoot(src,p,'leaf',{ms:280});leafStorm(p,1,20)}}},
  grave:{
    async a(r,src){const p=spot();sfx.soul();whirl(p.x,p.y+p.h*.35,p.w*.45*r,820,['#0a1c1a','#2f9a80','#c8ffe8'],.45);await shoot(src,p,'soul',{ms:320,size:.5*r});burst(p.x,p.y,'bone',14*r,1.2);if(r>2){sfx.evil();runeCircle(p.x,p.y+p.h*.4,p.w,'#5fd8b8',760,.4);soulHit(p,1.3);shake(10)}await sleep(120)},
    async b(r,src,x,L){if(x.o==='summon'){const p=spot();sfx.soul();whirl(p.x,p.y+p.h*.35,p.w*.4*r,700,['#1a0406','#8a1420','#ff7a6a'],.45);await sleep(220);return}
      if(x.o==='dmg'){const p=at(L[0]);sfx.whoosh();batSwarm(src,p);await sleep(420);await jaws(p.x,p.y,1.2,FANGS.hell,1.1);burst(p.x,p.y,'blood',34,1.3);shake(9);return}
      sfx.heal();if(r>2)for(let i=0;i<3;i++)shoot(at('h1'),src,'blood',{ms:360,arc:R(-.4,.4)});else spiral(src.x,src.y,360,130,'blood');await sleep(360);motes(src.x,src.y,'blood',10*r);flash(src.x,src.y,'#ff5a4a',50*r,300)}},
  storm:{
    async a(r,src,x,L){charge(src,'storm',1);if(r>2)runeCircle(src.x,src.y,src.w*.85,'#58c8ff',700);sfx.thunder();for(const t of L){const p=at(t);bolt(src,p,'#7fe0ff',2+r);if(r>2)bolt({x:p.x+R(-50,50),y:-10},p,'#d8f6ff',5);stormHit(p,r>2?1.3:1);shake(r*3);await sleep(110)}},
    async b(r,src,x,L){sfx.wave();const b=rowBox(1),c={x:(b.x0+b.x1)/2,y:b.y,w:LAY.tw*(r>2?3.2:2.2),h:LAY.tw*1.2};if(r>2)whirl(c.x,c.y,Math.min(420,(b.x1-b.x0)*.45),1100,undefined,.4,.45);await waveTo(src,c,r>2?1.7:1.2,440);for(const t of L)waterHit(at(t),r>2?1.3:.9);splashAll(L.map(at),'water',.5*r);shake(r*4)}}};
/* true when the power of a grown hero has drawn itself; everything else keeps the usual look */
async function skillCast(s,o,x,L){if(!o.pow||o.burn||s!==0)return false;const p=G.p[0],r=skillRank(p.skill);if(r<2)return false;
  if(x.o!=='summon'&&!L.length)return true;await SKILLFX[p.hero][p.skill[0]](r,at('h0'),x,L);return true}
