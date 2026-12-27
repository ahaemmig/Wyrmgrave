/* ---------- DUELS: play against another person through the server this page came from ---------- */
const DL={on:false,up:false,rooms:[],urls:[],hero:'knight',rule:1,pick:'ready',near:[],guest:'',then:null,hop:false,lost:0,run:{},queue:[]};
const TALK=['Well played!','Prepare to lose.','Oops.','Take your time…'];
const safe=t=>String(t).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const NAMEKEY='wyrmgrave-name';
/* one seat per browser tab, so two tabs can play each other; it survives a reload */
const SEAT=(()=>{let t=null;try{t=sessionStorage.getItem('wyrmgrave-seat')}catch{}if(!/^[0-9a-f]{32}$/.test(t||'')){t=[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join('');try{sessionStorage.setItem('wyrmgrave-seat',t)}catch{}}return t})();
const myName=()=>$('#lname').value.trim()||'Stranger';
const post=(what,m={})=>fetch('api/do',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:SEAT,do:what,...m})}).catch(()=>{});
const note=t=>{$('#note').textContent=t||'';$('#note').classList.toggle('on',!!t)};

/* the button on the title screen only appears when a duel server answers */
$('#btalk').innerHTML=I('<path d="M3 4h18v12H11l-5 5v-5H3zM7 8.500v2h10v-2zm0 3.500v2h7v-2z" fill-rule="evenodd"/>');
/* the desktop app offers a few extras: it starts the server itself and finds games in the network */
const DESK=window.desktop||null;
if(DESK){$('#bduel').hidden=false;$('#bquit').hidden=false;$('#bquit').onclick=()=>DESK.quit();$('#lfind').hidden=false;$('#laddrt').textContent='Players without the app join in a browser at';
  DESK.onGames(L=>{DL.near=L;if($('#duel').classList.contains('on')&&!duel)drawLobby()})}
else fetch('api/info').then(r=>r.ok?r.json():null).then(j=>{if(j?.game!=='wyrmgrave')return;$('#bduel').hidden=false;try{if(sessionStorage.getItem('wyrmgrave-duel')){const t=setInterval(()=>{if($('#title').classList.contains('on')){clearInterval(t);goLobby()}},60)}}catch{}}).catch(()=>{});

/* ---------- lobby ---------- */
$('#bduel').onclick=async()=>{sfx.horn();if(DESK){const e=await DESK.host();if(e){dialog('<h2>The server did not start</h2><p id="why"></p><button class="btn" id="n">Close</button>');$('#why').textContent=e;$('#n').onclick=closeDlg;return}}goLobby()};
$('#lback').onclick=async()=>{DL.on=false;if(DL.code)await post('leave');DL.stop?.abort();DL.code=null;DL.up=false;DL.guest='';DL.rooms=[];DL.near=[];goTitle();DESK?.stop()};
function goLobby(){duel=null;G=null;note('');show('duel');try{$('#lname').value||=localStorage.getItem(NAMEKEY)||''}catch{}if(S.hero&&!DL.on)DL.hero=S.hero;drawLobby();if(!DL.on){DL.on=true;connect()}}
$('#lname').onchange=()=>{try{localStorage.setItem(NAMEKEY,$('#lname').value.trim())}catch{}post('name',{name:myName()})};
const RULE=['Ready-made only','Own decks','Own and campaign'];
const RULETXT=['Both players use the ready-made decks, which are equally strong.','Everyone may build a deck from all cards. A good own deck beats a ready-made one.','Campaign decks may hold fused cards, so they can be a lot stronger than the others.'];
const roomRule=r=>r.rule??(r.own?2:0);
/* the chosen deck: null for the ready-made one */
const picked=()=>DL.pick==='camp'?S.deck:DL.pick==='ready'?null:DECKS.find(d=>d.id===DL.pick)?.cards||null;
const needs=()=>{const d=picked();return d?deckTier(d):0};
function drawLobby(){const h=HERO[DL.hero],hasDeck=S.hero&&okDeck(S.deck),mine=DECKS.filter(d=>d.hero===DL.hero);if(DL.pick==='camp'?!hasDeck:DL.pick!=='ready'&&!mine.some(d=>d.id===DL.pick&&okOwn(d.cards)))DL.pick='ready';DL.rule=Math.max(DL.rule,needs());
  $('#lheroes').innerHTML=Object.entries(HERO).map(([k,x])=>`<button data-h="${k}" aria-pressed="${k===DL.hero}" aria-label="${x.n}, ${x.t}"><i style="${pic(x.art,1)};background-size:150%"></i><span>${x.n.replace(/^Sir /,'')}</span></button>`).join('');
  $('#labout').innerHTML=`<b>${h.n}, ${h.t}</b>${h.about} <span>Power, ${h.pow.n} (${h.pow.c} mana): ${h.pow.txt}</span>`;
  const opt=(k,t,sub,off)=>`<button data-m="${k}" aria-pressed="${DL.pick===k}" ${off?'disabled':''}>${t}<small>${sub}</small></button>`;
  $('#ldeck').innerHTML=opt('ready','Ready-made deck',`${deckOf(DUEL[DL.hero]).length} cards`)+mine.map(d=>okOwn(d.cards)?opt(d.id,safe(d.name),`${d.cards.length} cards`):`<button data-e="${d.id}">${safe(d.name)}<small>Not finished: ${d.cards.length} of ${DECKMIN} cards</small></button>`).join('')+(hasDeck?opt('camp','Campaign deck',`${HERO[S.hero].n}, ${S.deck.length} cards`):'')+`<button data-new="1" class="new">Build a deck<small>From all ${CARDS.length} cards</small></button>`;
  $('#ledit').hidden=DL.pick==='ready'||DL.pick==='camp';
  $('#lrule').innerHTML=RULE.map((t,i)=>`<button data-r="${i}" aria-pressed="${DL.rule===i}">${t}</button>`).join('');$('#lruletxt').textContent=RULETXT[DL.rule];
  const all=[...DL.rooms,...DL.near.filter(r=>r.url!==DL.guest)];
  /* somebody waits: joining is the one red button and hosting steps back */
  document.querySelector('#duel .cols').classList.toggle('has',DL.up&&all.length>0);$('#lopen').className=DL.up&&all.length?'btn alt':'btn';$('#lopent').textContent=!DL.up||!all.length?'Open games':all.length>1?`${all.length} games are waiting`:'A game is waiting';
  $('#lrooms').innerHTML=!DL.up?'<p>Connecting to the server.</p>':all.length?all.map(r=>`<div class="rm"><i style="${pic(HERO[r.hero].art,1)};background-size:150%"></i><div><b>${safe(r.name)}</b><span>plays ${HERO[r.hero].n}. ${['Ready-made decks only','Own decks allowed','Own and campaign decks allowed'][roomRule(r)]}</span></div><button class="btn" data-j="${r.code}" data-r="${roomRule(r)}" data-u="${safe(r.url||'')}" data-v="${safe(r.v||'')}">Join</button></div>`).join(''):'<p>Nobody is waiting right now. Host a game, and the others will see it here.</p>';
  const u=DL.urls.length?DL.urls:[location.origin];$('#laddr').innerHTML=u.map(x=>`<code>${safe(x)}</code>`).join('');if(DESK){$('#lhome').hidden=!DL.guest;$('#lopen').textContent=DL.guest?'Open a game there':'Open a game'}}
/* desktop app: talk to another player's server, or to the own one again; then() runs once connected */
async function visit(url,then){const e=await DESK.use(url);if(e){$('#lerr').textContent=e;return false}DL.guest=url||'';DL.rooms=[];DL.up=false;DL.then=then||null;DL.hop=true;DL.stop?.abort();drawLobby();return true}
$('#lfind').onsubmit=async e=>{e.preventDefault();$('#lerr').textContent='';const v=$('#lto').value.trim();if(!v)return;const b=e.submitter;if(b)b.disabled=true;const u=await DESK.check(v);if(b)b.disabled=false;if(u.error){$('#lerr').textContent=u.error;return}visit(u.url)};
$('#lhome').onclick=()=>{$('#lto').value='';visit(null)};
$('#lheroes').onclick=e=>{const b=e.target.closest('[data-h]');if(b){DL.hero=b.dataset.h;sfx.click();drawLobby()}};
$('#ldeck').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;sfx.click();if(b.dataset.new)return newDeck(DL.hero);if(b.dataset.e)return goBuild(b.dataset.e);DL.pick=b.dataset.m;drawLobby()};
$('#lrule').onclick=e=>{const b=e.target.closest('[data-r]');if(!b)return;DL.rule=+b.dataset.r;if(needs()>DL.rule)DL.pick='ready';sfx.click();drawLobby()};
$('#ledit').onclick=()=>{sfx.click();goBuild(DL.pick)};
$('#lshow').onclick=()=>{const L=picked()||deckOf(DUEL[DL.hero]);sfx.card();dialog(`<h2>${DL.pick==='ready'?HERO[DL.hero].n:DL.pick==='camp'?'My campaign deck':safe(DECKS.find(d=>d.id===DL.pick).name)}</h2><p>${L.length} cards</p><div class="allc">${[...new Set(L)].sort(order).map(i=>{const n=L.filter(x=>x===i).length;return`<div>${cardHTML(i,null,1)}${n>1?`<span class="n">×${n}</span>`:''}</div>`}).join('')}</div><button class="btn" id="n" data-esc>Close</button>`,'wide');$('#n').onclick=closeDlg};
const myDeck=()=>{const d=picked();return d?{deck:d}:{}};
$('#lopen').onclick=()=>{$('#lerr').textContent='';sfx.click();post('create',{hero:DL.hero,rule:DL.rule,own:DL.rule>1,...myDeck()})};
$('#lrooms').onclick=e=>{const b=e.target.closest('[data-j]');if(!b)return;$('#lerr').textContent='';sfx.horn();if(needs()>+b.dataset.r){$('#lerr').textContent=+b.dataset.r?'This game does not allow campaign decks. Choose another deck and join again.':'This game allows ready-made decks only. Choose that deck and join again.';return}const v=b.dataset.v,mixed=v!==VERSION,go=()=>post('join',{code:b.dataset.j,hero:DL.hero,any:mixed,...myDeck()}),join=()=>{if(DESK&&b.dataset.u)visit(b.dataset.u,go);else go()};if(!mixed)return join();
  dialog(`<h2>Different versions</h2><p>${mixedText('This game',v)} Cards may be missing and the duel may go wrong.</p><div class="rowb"><button class="btn" id="n" data-esc>Back</button><button class="btn alt" id="y">Play anyway</button></div>`,'slim');$('#n').onclick=closeDlg;$('#y').onclick=()=>{closeDlg();join()}};
/* v: the other version, empty when it is too old to say */
const mixedText=(who,v)=>`${who} runs ${versionName(v)} and you have ${versionName(VERSION)}. ${isVersion(v)&&isNewer(v,VERSION)?'Install the newest version to match.':'The other player should install the newest version.'}`;

/* ---------- the line to the server ---------- */
async function connect(){while(DL.on){const stop=DL.stop=new AbortController();try{
      const r=await fetch('api/stream',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:SEAT,name:myName(),v:VERSION}),signal:stop.signal});if(!r.ok)throw 0;
      const rd=r.body.getReader(),dec=new TextDecoder();let buf='',last=Date.now();const dead=setInterval(()=>Date.now()-last>40000&&stop.abort(),5000);
      try{for(;;){const{done,value}=await rd.read();if(done)break;last=Date.now();buf+=dec.decode(value,{stream:true});let i;while((i=buf.indexOf('\n'))>=0){const l=buf.slice(0,i);buf=buf.slice(i+1);if(l)hear(JSON.parse(l))}}}finally{clearInterval(dead)}
    }catch(e){if(e instanceof TypeError||e instanceof SyntaxError)console.warn('duel line',e.message)}
    if(!DL.on)return;DL.up=false;if(duel)note('Connection lost. Trying to reconnect.');else drawLobby();const wait=DL.hop?50:1200;DL.hop=false;await new Promise(r=>setTimeout(r,wait));if(wait>50){DL.lost||=Date.now();const s=(Date.now()-DL.lost)/1000;if(duel?s>75:DESK&&DL.guest&&s>5)serverGone()}}}
/* the computer that ran the games was closed or cannot be reached any more */
function serverGone(){DL.lost=0;if(DESK&&DL.guest)visit(null);if(duel&&!G?.over){const f=safe(duel.foe);quitDuel();dialog(`<h2>The duel has ended</h2><p>The game with ${f} was closed on the other computer.</p><button class="btn" id="n">Close</button>`);$('#n').onclick=closeDlg}else if(!duel)$('#lerr').textContent='The other game was closed.'}
function hear(m){({
  hello(){DL.up=true;DL.lost=0;note('');const f=DL.then;DL.then=null;if(f)f();else if(DL.guest&&(m.v||'')!==VERSION)$('#lerr').textContent=mixedText('The other computer',m.v)},beat(){},
  lobby(){DL.rooms=m.rooms.filter(r=>r.code!==DL.code);DL.urls=m.urls;if(!duel)drawLobby()},
  waiting(){DL.code=m.code;DL.rooms=DL.rooms.filter(r=>r.code!==m.code);drawLobby();const u=m.urls.length?m.urls:[location.origin];dialog(`<h2>Waiting for a player</h2><p>${DESK?'Your game is open. Players with the desktop app in the same network see it in their list. Everyone else opens this address in a browser:':'Your game is open. Others can join it from the list at this address:'}</p><div class="addr" style="border:0;padding:0">${u.map(x=>`<code style="user-select:text">${safe(x)}</code>`).join('')}</div><button class="btn alt" id="n" data-esc>Cancel</button>`,'slim');$('#n').onclick=()=>{DL.code=null;post('leave');closeDlg()}},
  closed(){if(duel||DL.guest)serverGone()},
  error(){$('#lerr').textContent=m.text},
  state(){enter(m)},events(){DL.queue.push(m);pump()},forfeit(){DL.queue.push({...m,list:[],done:1});pump()},
  away(){note(m.away?`${duel?.foe} lost the connection and has ${Math.round(m.ms/1000)} seconds to come back.`:'')},
  gone(){DL.gone=true;note('');const b=$('#again');if(b){b.disabled=true;$('#wait').textContent=`${duel?.foe} has left.`}},
  wants(){const w=$('#wait');if(w)w.textContent=`${duel?.foe} wants to play again.`;DL.wants=true},
  emote(){if(duel&&!DL.quiet){say(TALK[m.i],2600);sfx.card()}}
})[m.type]?.()}

/* ---------- the duel itself ---------- */
function enter(m){const fresh=!duel||m.view.turn===0;endLook();closeDlg();$('#lerr').textContent='';DL.code=null;DL.gone=DL.wants=false;DL.queue=[];DL.run={};duel={foe:m.foe};try{sessionStorage.setItem('wyrmgrave-duel','1')}catch{}G=m.view;busy=m.phase!=='play';openBattle();$('#btalk').hidden=false;tick(m);
  if(m.phase==='over')return duelEnd();if(m.phase==='hand'&&!m.kept){const id=runId;(async()=>{if(fresh)await foeIntro(foeInfo());if(on(id)&&duel){mulligan(id);$('#ov p').textContent=m.first?'You go first. Tap the cards you want to replace.':'You go second, with extra cards and armor. Tap the cards you want to replace.';if(m.foeV!==undefined&&m.foeV!==VERSION)$('#ov p').insertAdjacentHTML('afterend',`<p class="warn">${safe(mixedText(m.foe,m.foeV))}</p>`)}})()}else if(m.phase==='hand')hint(`Waiting for ${m.foe}.`,1)}
function duelKeep(back){busy=true;hint(`Waiting for ${duel.foe}.`,1);post('hand',{back})}
function duelDo(m){busy=true;clearTimeout(ht);sel=null;document.querySelectorAll('.hcard.big').forEach(e=>e.classList.remove('big'));peek();hint('');render();post('act',m)}
async function playEvent(e,id){if(!on(id))return;if(e.s)G=e.s;if(e.k==='attack')return FX.attack(e.a[0],e.a[1],async()=>{for(const c of e.c)await playEvent(c,id)});return FX[e.k]?.(...e.a)}
async function pump(){const run=DL.run;if(run.busy)return;run.busy=true;
  while(DL.queue.length&&DL.run===run&&duel){const m=DL.queue.shift(),id=runId;busy=true;if(m.phase!=='hand'&&$('#ov').classList.contains('on')&&$('#ov .pickrow'))closeDlg();
    for(const e of m.list){if(DL.run!==run)return;try{await playEvent(e,id)}catch(x){console.error(x)}}
    if(DL.run!==run||!duel)return;G=m.view;tick(m);if(m.done){render();await FX.over(G.over)}
    busy=m.phase!=='play'||DL.queue.length>0;render();if(m.phase==='hand')hint(`Waiting for ${m.foe}.`,1);if(m.phase==='over'){duelEnd(m.why);break}}
  run.busy=false}
async function duelEnd(why){note('');peek();setTimeout(()=>{if(!MUS.want)music('title')},2200);const r=G.over,f=safe(duel.foe),id=runId;busy=true;
  await battleEnd(r==='win',r==='draw'?'Both heroes fall':'');if(!on(id)||!duel)return;
  dialog(`<h2>${r==='win'?'Victory':r==='draw'?'Both heroes fall':'You have fallen'}</h2><p>${r==='win'?why==='quit'?`${f} gave up.`:why==='away'?`${f} did not come back in time.`:`You defeated ${f}.`:r==='draw'?`Neither you nor ${f} is left standing.`:why==='away'?'You were away too long.':`${f} wins this duel.`}</p><p id="wait">${DL.gone?`${f} has left.`:DL.wants?`${f} wants to play again.`:''}</p><div class="rowb"><button class="btn" id="again" ${DL.gone?'disabled':''}>Play again</button><button class="btn alt" id="n" data-esc>Leave</button></div>`,'bare');
  $('#again').onclick=()=>{$('#again').disabled=true;$('#wait').textContent=`Waiting for ${duel.foe}.`;post('again')};$('#n').onclick=quitDuel}
async function quitDuel(){const left=post('leave');endLook();closeDlg();runId++;busy=false;sel=null;DL.run={};DL.queue=[];$('#btalk').hidden=true;$('#clock').textContent='';document.querySelector('.talk')?.remove();try{sessionStorage.removeItem('wyrmgrave-duel')}catch{}goLobby();if(DESK&&DL.guest){await left;visit(null)}}
function duelMenu(){dialog(`<h2>Menu</h2><p>The duel goes on while this is open.</p>${logList()}<div class="rowb stack"><button class="btn" id="n" data-esc>Keep fighting</button><button class="btn alt" id="h">How to play</button><button class="btn alt" id="s">Settings</button><button class="btn alt" id="q">${DL.quiet?'Show messages':'Hide messages'}</button><button class="btn alt bad" id="y">Give up</button></div>${KEYS}`,'slim');
  $('#n').onclick=closeDlg;$('#h').onclick=()=>howTo(0,pause);$('#s').onclick=()=>{closeDlg();Settings.open(pause)};$('#q').onclick=()=>{DL.quiet=!DL.quiet;closeDlg()};$('#y').onclick=()=>giveUp('Give up this duel?',`${safe(duel.foe)} wins if you leave now.`,quitDuel)}
$('#btalk').onclick=()=>{const o=document.querySelector('.talk');if(o)return o.remove();const d=document.createElement('div');d.className='talk panel';d.innerHTML=TALK.map((t,i)=>`<button data-i="${i}">${t}</button>`).join('');$('#battle').append(d);d.onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;d.remove();say(TALK[b.dataset.i],2200,true);post('emote',{i:+b.dataset.i})}};
/* turn clock: shown for the last 30 seconds */
function tick(m){DL.until=Date.now()+(m.ms||0)}
setInterval(()=>{const c=$('#clock');if(!duel||!G||G.over){if(c.textContent)c.textContent='';return}const s=Math.max(0,Math.ceil((DL.until-Date.now())/1000));c.textContent=s>0&&s<=30?s:'';c.classList.toggle('low',s<=10&&G.act===0)},400);
