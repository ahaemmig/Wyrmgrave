/* ---------- THE CHRONICLE: the book that keeps the names ----------
   Chronicle.open(id) opens a page: a foe's id or number, 'act0' to 'act2', 'names', 'king', 'hero:knight', 'people:goblin';
   a bare 'knight' or 'goblin' is understood as well. Without an id it opens where something new was written.
   Chronicle.fresh() counts pages not read yet. <i class="dot" data-fresh></i> anywhere shows and hides itself.
   Chronicle.knows(id): 0 dark, 1 met, 2 written to the end. */
const Chronicle=(()=>{
  const KEY='wyrmgrave-chronicle',ROMAN=['I','II','III'],WORD={8:'Eight',10:'Ten'};
  /* three paintings for every people, from their cards */
  const FOLK={order:['shieldbearer','knight','apprentice'],goblin:['torch','rider','shaman'],slime:['slime','acid','bogslime'],beast:['griffin','minotaur','cockatrice'],dragon:['whelp','emberdragon','frostdrake'],grave:['bones','lich','banshee'],storm:['siren','tempest','kraken'],dwarf:['brewer','runesmith','boarrider'],elf:['stag','bladedancer','sprite'],frost:['mammoth','draugr','icewitch'],heaven:['squireangel','scholar','winglion'],hell:['ferryman','imp','jailer']};
  const PLURAL={order:'The Order',goblin:'Goblins',slime:'Slimes',beast:'Beasts',dragon:'Wyrms',grave:'The Undead',storm:'The Storm',dwarf:'Dwarves',elf:'Elves',frost:'The Ice',heaven:'Heaven',hell:'Hell'};
  let K=null,box=null,cur='',ch=0,back=null,busyTurn=null;
  /* what the player has seen. Kept apart from the campaign, so a new one does not empty the book */
  function load(){if(K)return K;let k={};try{k=JSON.parse(localStorage.getItem(KEY))||{}}catch{}K={};for(const n of['met','beaten','read'])K[n]=new Set(Array.isArray(k[n])?k[n].filter(x=>typeof x==='string'):[]);return K}
  const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify({met:[...K.met],beaten:[...K.beaten],read:[...K.read]}))}catch{}};
  /* also fills the book for campaigns that are older than it */
  function sync(){load();const n=()=>K.met.size+K.beaten.size,was=n();if(S.hero&&HERO[S.hero]){const far=S.done?FOES.length:Math.min(S.node|0,FOES.length);FOES.forEach((f,i)=>{if(i<=far)K.met.add(f.id);if(i<far)K.beaten.add(f.id)});if(S.done)K.beaten.add('end:'+S.hero);
      for(const id of new Set(deckOf(HERO[S.hero].deck)))if(LORE.faction[C[id].f])K.met.add('people:'+C[id].f)}
    /* the first time the book opens on an older campaign, its pages are not news any more */
    const old=!was&&S.node>0;if(old)for(const id of all())if(isNew(id))K.read.add(mark(id));if(n()!==was)keep();return K}
  const foeOf=id=>FOES.find(f=>f.id===id),owed=()=>Object.keys(LORE.king.owed).filter(i=>K.beaten.has(i));
  const cardsOf=f=>{const L=new Set(FOES.filter(x=>K.beaten.has(x.id)).flatMap(x=>x.gives.split(' ')));if(S.hero&&HERO[S.hero])for(const i of deckOf(HERO[S.hero].deck))L.add(i);return[...L].filter(i=>C[i]?.f===f).sort((a,b)=>C[a].c-C[b].c||C[a].n.localeCompare(C[b].n))};
  function knows(id){load();if(id==='names')return 2;if(id==='king')return owed().length?2:1;
    if(/^act\d$/.test(id)){const a=ACTS[+id[3]];return K.beaten.has(FOES[a.to].id)?2:FOES.slice(a.from,a.to+1).some(f=>K.met.has(f.id))||!a.from?1:0}
    if(id.startsWith('hero:'))return K.beaten.has('end:'+id.slice(5))?2:1;
    if(id.startsWith('people:'))return K.met.has(id)||FOES.some(f=>K.beaten.has(f.id)&&f.gives.split(' ').some(i=>C[i].f===id.slice(7)))?2:0;
    return K.beaten.has(id)?2:K.met.has(id)?1:0}
  /* the last king's page grows with every debt, so it can be new more than once */
  const mark=id=>id==='king'?'king'+owed().length:id;
  const isNew=id=>knows(id)===2&&id!=='names'&&!(id.startsWith('people:')&&K.met.has(id))&&!K.read.has(mark(id));
  const heroes=()=>Object.keys(HERO).filter(k=>LORE.hero[k]&&(!HERO[k].set||LIVE[HERO[k].set]));
  const CH=()=>[{n:'The Road',s:'Road',h:'The Road',p:['names','king','act0','act1','act2']},...ACTS.map((a,i)=>({n:a.n,s:ROMAN[i],h:a.t,act:i,p:FOES.slice(a.from,a.to+1).map(f=>f.id)})),{n:'Heroes',s:'Heroes',h:'The Five',p:heroes().map(k=>'hero:'+k)},{n:'Peoples',s:'Peoples',h:'The Peoples',p:Object.keys(LORE.faction).map(k=>'people:'+k)}];
  const all=()=>CH().flatMap(c=>c.p),open_=()=>all().filter(knows),chOf=id=>CH().findIndex(c=>c.p.includes(id));
  const fresh=()=>{sync();return all().filter(isNew).length};
  const dots=()=>{const L=document.querySelectorAll('[data-fresh]');if(L.length){const n=fresh();L.forEach(e=>e.hidden=!n)}};
  function find(id){if(typeof id==='number')id=FOES[id]?.id;const L=all();return id==null?'':L.includes(id)?id:L.includes('hero:'+id)?'hero:'+id:L.includes('people:'+id)?'people:'+id:''}

  /* ---------- the pages ---------- */
  const cap=t=>t[0].toUpperCase()+t.slice(1);
  /* a wide cut of a tall painting with the face in it: FOCUS was made for the round-topped pieces, this turns it into a height */
  const faceY=id=>{const f=FOCUS[id]||[50,14,118],s=f[2]/100*1.333,y=(f[1]/100*(s-1.29)+.5)/s,p=(y*1.333-.36)/(1.333-.78);return Math.round(Math.max(0,Math.min(1,p))*100)};
  const plate=(art,k='')=>`<div class="plt ${k}"><i style="background-image:url(art/${art}.webp);--fy:${faceY(art)}%"></i></div>`;
  const small=(id)=>`<button class="ct" data-card-of="${id}" data-tip="${C[id].n}" aria-label="${C[id].n}, show the card"><i style="${pic(id,1)}"></i></button>`;
  const cards=(L,t)=>L.length?`<div class="cts ${L.length>9?'many':''}"><h4>${t}</h4><div>${L.map(small).join('')}</div></div>`:'';
  const head=(h,s)=>`<header><h2>${h}</h2><small>${s}</small></header>`,para=(t,c='')=>`<p class="${c==='dc'&&t[0]==='“'?'':c}">${t}</p>`;
  const blank=(t,n=3)=>`<div class="blank">${para(t)}${'<i></i>'.repeat(n)}</div>`;
  function page(id){const k=knows(id);
    if(id==='names')return head('Of Names','The first page')+`<div class="two">${plate('back')}<div>${para(LORE.names[0],'dc')}</div></div>${LORE.names.slice(1).map(t=>para(t)).join('')}`;
    if(id==='king'){const o=owed(),L=Object.entries(LORE.king.owed);return head('The Last King','His name is missing here')+`<div class="two kg">${plate('blessing','crown')}<div>${para(K.beaten.has('vharoth')?LORE.king.t:LORE.king.early,'dc')}</div></div>${o.length?`<h4>What he owed</h4><dl class="owe">${L.map(([i,[a,b]])=>K.beaten.has(i)?`<div><dt>${a}</dt><dd>${b}</dd></div>`:'<div class="no"><dt aria-label="Not found yet"></dt></div>').join('')}</dl>${o.length===L.length?para(LORE.king.end,'end'):''}`:''}`}
    if(/^act\d$/.test(id)){const i=+id[3],a=ACTS[i],q=SCENE['act'+(i+1)];if(!k)return dark(a.n,q.art,'The road does not go there yet.');return head(a.t,a.n)+plate(k>1&&i===2?'ending':q.art,'wide')+para(q.p,'dc')+(k>1?'<hr>'+para(LORE.act[i]):blank('How it ended is written down when it has.',1))}
    if(id.startsWith('hero:')){const h=id.slice(5),q=HERO[h],L=LORE.hero[h];return head(q.n,q.t)+`<div class="two">${plate(q.art)}<div>${para(L.road,'dc')}</div></div>${k>1?'<hr>'+para(L.home):blank('The last lines are written at the end of the road.',1)}${cards([...new Set(deckOf(q.deck))],'Names sworn to '+q.n.replace('Sir ',''))}`}
    if(id.startsWith('people:')){const p=id.slice(7);if(!k)return dark('An empty page',FOLK[p][0],'You have not met them yet. They will introduce themselves.');return head(PLURAL[p],'One of the twelve peoples')+`<div class="tri">${FOLK[p].map(i=>plate(i)).join('')}</div>${para(LORE.faction[p],'dc')}${cards(cardsOf(p),'Names you have heard')}`}
    const f=foeOf(id);if(!k)return dark(f.place,foeArt(f),'Nobody has come back from there and picked up a pen.');
    return head(f.n,(f.title?cap(f.title)+'. ':'')+f.place)+`<div class="two">${plate(foeArt(f))}<div>${para(f.story,'dc')}<q ${f.line[0]==='('?'class="nq"':''}>${f.line.replace(/^\((.*)\)$/,'$1')}</q></div></div>${k>1?'<hr>'+para(LORE.foe[id].after)+cards(f.gives.split(' '),'Names given up'):blank('The rest is written by whoever wins.')}`}
  const dark=(t,art,s)=>head(t,'An unwritten page')+`<div class="two dk">${plate(art)}<div>${para(s)}</div></div><div class="blank"><i></i><i></i><i></i><i></i></div>`;

  /* ---------- the index ---------- */
  function row(id){const k=knows(id);let art,n,s,w='';
    if(id==='names'){[art,n,s]=['back','Of Names','How the cards work'];w='wide cov'}else if(id==='king'){[art,n,s]=['blessing','The Last King',owed().length?`${owed().length} of ${Object.keys(LORE.king.owed).length} debts found`:'Nobody will say'];w='wide crown'}
    else if(/^act\d$/.test(id)){const a=ACTS[+id[3]];[art,n,s]=[SCENE['act'+(+id[3]+1)].art,k?a.t:a.n,k?a.n:'Not on any map yet'];w='wide'}
    else if(id.startsWith('hero:')){const h=HERO[id.slice(5)];[art,n,s]=[h.art,h.n,h.t]}
    else if(id.startsWith('people:')){const p=id.slice(7);[art,n,s]=[FOLK[p][0],k?PLURAL[p]:'Not met yet',k?`${cardsOf(p).length} names`:'']}
    else{const f=foeOf(id);[art,n,s]=[foeArt(f),k?f.n:f.place,k?f.place:'']}
    return`<button class="row k${k} ${w} ${id===cur?'on':''}" data-p="${id}" ${id===cur?'aria-current="page"':''}><i style="${w?`background-image:url(art/${art}.webp)`:pic(art,1)}"></i><span><b>${n}</b>${s?`<small>${s}</small>`:''}</span>${isNew(id)?'<em class="dot" aria-label="new"></em>':''}</button>`}
  function index(){const L=CH(),c=L[ch],a=c.act,shut=a!=null&&!knows('act'+a),won=c.p.filter(i=>knows(i)===2).length;
    $('#chron .bm').innerHTML=L.map((x,i)=>`<button data-c="${i}" aria-pressed="${i===ch}" class="${x.act!=null&&!knows('act'+x.act)?'shut':''}" aria-label="${x.n}"><span class="lg">${x.n}</span><span class="sh">${x.s}</span>${x.p.some(isNew)?'<em class="dot"></em>':''}</button>`).join('');
    $('#chron .lp').innerHTML=`<header><h2>${shut?ACTS[a].n:c.h}</h2><small>${shut?'':a!=null?`${won} of ${c.p.length} beaten`:c.p[0].startsWith('people')?`${won} of ${c.p.length} met`:c.p[0].startsWith('hero')?'They bring no army':'What happened, in order'}</small></header>`+(shut?`<p class="far">${WORD[c.p.length]||c.p.length} places, and none of them is on a map yet.</p>`:`<div class="ix ${c.p.length<6?'one':''}">${c.p.map(row).join('')}</div>`)}
  function foot(){const L=open_(),i=L.indexOf(cur),A=all();$('#chron .tn.p').disabled=i===0;$('#chron .tn.n').disabled=i>=L.length-1&&i>=0;$('#chron .fo').textContent=A.indexOf(cur)+1}
  /* turns to a page; dir 0 changes it without a leaf */
  function go(id,dir,stay){const old=cur,A=all(),R=$('#chron .rp'),had=box.contains(document.activeElement)&&document.activeElement.closest('.row');if(dir==null)dir=!old||old===id?0:Math.sign(A.indexOf(id)-A.indexOf(old));
    const from=dir?R.cloneNode(true):null;cur=id;ch=chOf(id);R.innerHTML=`<div class="tx2">${page(id)}</div>`;if(isNew(id)){K.read.add(mark(id));keep()}index();foot();R.classList.toggle('uw',!knows(id));
    if(!stay)box.classList.add('read');if(had)$('#chron .row.on')?.focus({preventScroll:true});$('#chron .row.on')?.scrollIntoView({block:'nearest'});if(dir)leaf(dir,from,R)}
  function step(d){const L=open_(),i=L.indexOf(cur),n=i<0?L.find(x=>d>0?all().indexOf(x)>all().indexOf(cur):0)||L[0]:L[i+d];if(n&&n!==cur){sfx.card();go(n,d)}}
  const wide=()=>getComputedStyle($('#chron .lp')).position==='absolute';
  /* one leaf goes over: its front is the page that leaves (or, going back, the one that comes) */
  function leaf(d,from,R){busyTurn?.();if(calm||!wide()){R.firstElementChild.animate([{opacity:0,transform:calm?'none':`translateX(${d*26}px)`},{opacity:1,transform:'none'}],{duration:calm?120:220,easing:'ease-out'});return}
    const l=document.createElement('div'),fr=d>0?from:R.cloneNode(true),b=$('#chron .bk');l.className='leaf';l.inert=from.inert=true;fr.classList.add('fr');l.append(fr,backOf());if(d<0)b.append(from);b.append(l);
    const k=[{transform:'rotateY(0)'},{transform:'rotateY(-180deg)'}],a=l.animate(d>0?k:k.reverse(),{duration:460,easing:'cubic-bezier(.45,.05,.4,1)',fill:'both'}),end=()=>{a.cancel();l.remove();from.remove();busyTurn=null};busyTurn=end;a.onfinish=end}
  /* what a leaf shows when it has landed on the left: the contents */
  const backOf=()=>{const e=$('#chron .lp').cloneNode(true);e.classList.add('bkf');return e};
  /* the cover goes over once, when the book is taken from the shelf */
  function lift(){if(calm||!wide()){box.animate([{opacity:0},{opacity:1}],{duration:calm?120:200});return}
    const b=$('#chron .bk'),l=document.createElement('div');l.className='leaf cover';l.inert=true;l.innerHTML='<div class="fr"></div>';l.append(backOf());b.append(l);b.classList.add('shut');const o={duration:760,easing:'cubic-bezier(.5,0,.3,1)',fill:'both'};
    box.animate([{opacity:0},{opacity:1}],{duration:180});b.animate([{transform:'translateX(-14%) scale(.94)'},{transform:'none'}],o);const a=l.animate([{transform:'rotateY(0)'},{transform:'rotateY(0)',offset:.16},{transform:'rotateY(-180deg)'}],o),end=()=>{a.cancel();l.remove();b.classList.remove('shut');busyTurn=null};busyTurn=end;a.onfinish=end}
  /* the card itself, over the book */
  function card(id){const v=$('#chron .cv1'),by=document.activeElement;v.innerHTML=`<div data-notip>${cardHTML(id)}${kwHTML(id)?`<div class="plate kws2">${kwHTML(id)}</div>`:''}</div>`;v.hidden=false;v.by=by;sfx.card();v.focus({preventScroll:true});if(!calm)v.firstElementChild.animate([{opacity:0,transform:'scale(.92)'},{opacity:1,transform:'none'}],{duration:200,easing:'ease-out'})}
  const putBack=()=>{const v=$('#chron .cv1');v.hidden=true;v.innerHTML='';v.by?.focus?.({preventScroll:true})};

  function build(){box=document.createElement('div');box.id='chron';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','The chronicle');box.hidden=true;
    box.innerHTML=`<div class="bk"><div class="lid l"></div><div class="lid r"></div><nav class="bm" aria-label="Chapters"></nav><section class="pg lp" aria-label="Contents"></section><section class="pg rp" aria-live="polite" tabindex="-1"></section><button class="tn p" aria-label="Page before">‹</button><button class="tn n" aria-label="Next page">›</button><span class="fo" aria-hidden="true"></span></div><button class="bi">Contents</button><button class="ico x" aria-label="Close the book">×</button><div class="cv1" tabindex="-1" hidden></div>`;$('#app').append(box);
    let sx=0,sy=0,s0=0;box.addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY;s0=e.timeStamp});
    box.addEventListener('pointerup',e=>{const dx=e.clientX-sx;if(e.pointerType==='touch'&&box.classList.contains('read')&&$('#chron .cv1').hidden&&Math.abs(dx)>54&&Math.abs(e.clientY-sy)<Math.abs(dx)*.6&&e.timeStamp-s0<700)step(dx<0?1:-1)});
    box.onclick=e=>{const t=e.target,b=t.closest('button');if(!$('#chron .cv1').hidden)return putBack();if(t===box)return shut();if(!b)return;
      if(b.dataset.p){sfx.card();go(b.dataset.p);if(!wide())$('#chron .rp').focus({preventScroll:true})}else if(b.dataset.cardOf)card(b.dataset.cardOf);
      else if(b.dataset.c){sfx.click();const c=CH()[+b.dataset.c],n=c.act!=null&&!knows('act'+c.act)?'':c.p.find(isNew)||c.p.filter(knows).pop();ch=+b.dataset.c;if(!n||!wide()){index();box.classList.remove('read')}else go(n&&chOf(cur)!==ch||!c.p.includes(cur)?n:cur);$(`#chron [data-c="${ch}"]`)?.focus({preventScroll:true})}
      else if(b.classList.contains('tn'))step(b.classList.contains('n')?1:-1);else if(b.classList.contains('bi')){sfx.click();ch=chOf(cur);index();box.classList.remove('read');$('#chron .row.on')?.focus()}else shut()}}
  /* while the book is open every key belongs to it */
  function keys(e){if(!box||box.hidden)return;const k=e.key,one=!$('#chron .cv1').hidden;if(e.ctrlKey||e.metaKey||e.altKey)return;e.stopPropagation();
    if(k==='Escape'){e.preventDefault();return one?putBack():!wide()&&box.classList.contains('read')?$('#chron .bi').click():shut()}
    if(one){if(k==='Enter'||k===' '||k==='Tab'){e.preventDefault();if(k!=='Tab')putBack()}return}
    const act=document.activeElement,r=act?.closest?.('#chron .row');
    if(k==='ArrowRight'||k==='PageDown'){e.preventDefault();step(1)}else if(k==='ArrowLeft'||k==='PageUp'){e.preventDefault();step(-1)}
    else if(k==='ArrowDown'||k==='ArrowUp'){const R=[...$('#chron .lp').querySelectorAll('.row')],n=R.filter(x=>x.offsetTop===R[0]?.offsetTop).length||1;if(r){e.preventDefault();R[R.indexOf(r)+(k==='ArrowDown'?n:-n)]?.focus()}else if(act?.closest('.bm')){e.preventDefault();const B=[...box.querySelectorAll('.bm button')];B[B.indexOf(act)+(k==='ArrowDown'?1:-1)]?.focus()}else{e.preventDefault();$('#chron .rp').firstElementChild.scrollBy({top:k==='ArrowDown'?70:-70,behavior:calm?'auto':'smooth'})}}
    else if(k==='Tab'){const L=[...box.querySelectorAll('button:not(:disabled)')].filter(x=>x.offsetParent&&!x.closest('[inert]')),i=L.indexOf(act),n=L[(i+(e.shiftKey?-1:1)+L.length)%L.length];if(i<0||i===0&&e.shiftKey||i===L.length-1&&!e.shiftKey){e.preventDefault();n?.focus()}}}
  addEventListener('keydown',keys,true);

  function open(id){sync();if(!box)build();const L=open_(),want=find(id),news=L.filter(isNew),was=box.hidden;if(was)back=document.activeElement;closeVol();
    busyTurn?.();cur='';box.hidden=false;box.classList.remove('read');go(want||news.filter(i=>foeOf(i)).pop()||news[0]||(L.includes(Chronicle.last)?Chronicle.last:'names'),0,!want);sfx.card();if(was)lift();(wide()?$('#chron .row.on'):want?$('#chron .rp'):$('#chron .row.on'))?.focus({preventScroll:true})}
  function shut(){if(!box||box.hidden)return;busyTurn?.();Chronicle.last=cur;box.hidden=true;sfx.card();dots();if(back?.isConnected)back.focus({preventScroll:true})}
  hook('battle',i=>{if(i==null)return;load();if(FOES[i]&&!K.met.has(FOES[i].id)){K.met.add(FOES[i].id);keep()}});
  hook('won',i=>{if(!FOES[i])return;sync();K.met.add(FOES[i].id);K.beaten.add(FOES[i].id);keep()});
  hook('screen',()=>{if(box&&!box.hidden)shut();/* the map draws itself after this */setTimeout(dots)});
  return{open,shut,fresh,knows:id=>{sync();const i=find(id);return i?knows(i):0},dots,last:''}})();
