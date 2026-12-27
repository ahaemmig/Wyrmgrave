/* The deck coach: runs next to the page (as a worker) and lets the computer fight test battles.
   { job:'test', hero, deck }          -> how often the deck wins against the strong and the ready-made decks
   { job:'help', hero, deck, seconds } -> fills a deck that is too small, or looks for better cards */
importScripts('rules.js');
const FIELD=[STRONG,DUEL].map(D=>Object.entries(D).map(([hero,s])=>({hero,deck:deckOf(s)}))),GOAL=24,SWAPS=5;
const PROVEN=Object.values(STRONG).flatMap(deckOf);      // cards that did well before are tried more often
async function fight(a,b){const g=newDuel(a,b),E=makeEngine(g,nofx);
  for(let t=0;t<120&&!g.over;t++){const s=t%2;await E.begin(s);if(g.over)break;await aiTurn(E,s,.03);
    if(!g.over&&g.p[s].b.length>4){const x=g.p[s].b.find(x=>twins(g,s,x.u).length);if(x)await E.fuse(s,x.u,twins(g,s,x.u)[0])}if(g.over)break;await E.end(s)}return g.over}
/* share of wins; every opponent is met equally often, going first and second */
async function wins(hero,deck,n,field){const me={hero,deck},L=field==null?FIELD.flat():FIELD[field];let w=0;for(let i=0;i<n;i++){const o=L[(i>>1)%L.length],second=i%2;w+=(await fight(...(second?[o,me]:[me,o])))===(second?'lose':'win')}return w/n}
const count=(d,i)=>d.filter(x=>x===i).length,fits=(d,i)=>count(d,i)<copiesMax(i)&&(C[i].r!==3||legends(d)<LEGMAX);
const less=(a,b)=>{const r=[...b];return a.filter(i=>{const k=r.indexOf(i);if(k<0)return true;r.splice(k,1);return false})};
function fill(d,n){let tries=0;while(d.length<n&&tries++<2000){const L=Math.random()<.65?PROVEN:CARDS,c=L[Math.random()*L.length|0];if(count(d,c)<2&&fits(d,c))d.push(c)}return d}
async function help({hero,deck,seconds}){const small=deck.length<GOAL,size=Math.max(GOAL,deck.length),end=performance.now()+seconds*1000,start=performance.now();
  let best=fill([...deck],size),v=await wins(hero,best,600,0);
  if(small)for(let i=0;i<6;i++){const d=fill([...deck],size),q=await wins(hero,d,300,0);if(q>v){best=d;v=await wins(hero,d,600,0)}}
  let told=0;while(performance.now()<end){const now=performance.now();if(now-told>200){told=now;postMessage({type:'progress',p:(now-start)/(end-start)})}
    const d=[...best],free=small?less(best,deck):best;for(let k=0;k<(Math.random()<.65?1:2);k++){const i=free[Math.random()*free.length|0];if(i!=null&&d.includes(i))d.splice(d.indexOf(i),1)}
    if(small&&less(deck,d).length)continue;fill(d,size);if(!small&&less(deck,d).length>SWAPS)continue;
    if(await wins(hero,d,80,0)<v-.03)continue;if(await wins(hero,d,250,0)<v+.004)continue;const q=await wins(hero,d,800,0);if(q>v){best=d;v=q}}
  return{out:less(deck,best),in:less(best,deck),before:small?null:await wins(hero,deck,1000,0),after:await wins(hero,best,1000,0)}}
/* the campaign: the player's own cards against one foe */
async function duelFoe(m,deck,n){let w=0;for(let i=0;i<n;i++){const g=newBattle(m.hero,deck,m.relics,m.foe,m.skill),E=makeEngine(g,nofx);for(let t=0;t<140&&!g.over;t++){const s=t%2;await E.begin(s);if(g.over)break;await aiTurn(E,s,s?FOES[m.foe].slip:.02);if(!s&&!g.over&&g.p[0].b.length>3){const x=g.p[0].b.find(x=>twins(g,0,x.u).length);if(x)await E.fuse(0,x.u,twins(g,0,x.u)[0])}if(g.over)break;await E.end(s)}w+=g.over==='win'}return w/n}
const val=i=>(C[i].rk||1)*3+(C[i].r||1)*1.2+(C[i].f==='spell'?0:C[i].a+C[i].d-C[i].c*1.9);
async function campHelp(m){const all=[...m.deck,...m.spare],size=Math.max(22,Math.min(26,m.deck.length)),start=performance.now(),end=start+m.seconds*1000;const rest=d=>{const r=[...all];for(const x of d)r.splice(r.indexOf(x),1);return r};
  const before=m.deck.length>=DECKMIN?await duelFoe(m,m.deck,300):0;let best=[...m.deck];for(const x of rest(best).sort((a,b)=>val(b)-val(a))){if(best.length>=size)break;best.push(x)}while(best.length>size&&best.length>26)best.splice(best.indexOf([...best].sort((a,b)=>val(a)-val(b))[0]),1);
  let v=await duelFoe(m,best,200),told=0;while(performance.now()<end){const now=performance.now();if(now-told>200){told=now;postMessage({type:'progress',p:(now-start)/(end-start)})}const r=rest(best);if(!r.length)break;
    const d=[...best],n=1+(Math.random()*3|0);for(let k=0;k<n&&d.length>1;k++)d.splice(Math.random()*d.length|0,1);for(const x of shuffle(rest(d)).sort((a,b)=>val(b)*Math.random()-val(a)*Math.random())){if(d.length>=best.length)break;d.push(x)}
    if(await duelFoe(m,d,40)<v-.04)continue;if(await duelFoe(m,d,120)<v+.005)continue;const q=await duelFoe(m,d,260);if(q>v){best=d;v=q}}
  return{deck:best,before,after:await duelFoe(m,best,400)}}
onmessage=async e=>{const m=e.data;try{if(m.job==='camp')postMessage({type:'done',win:await duelFoe(m,m.deck,300)});else if(m.job==='campHelp')postMessage({type:'done',...await campHelp(m)});else if(m.job==='test'){const strong=await wins(m.hero,m.deck,500,0);postMessage({type:'progress',p:.5});postMessage({type:'done',strong,ready:await wins(m.hero,m.deck,500,1)})}else postMessage({type:'done',...await help(m)})}catch(x){postMessage({type:'failed',text:String(x&&x.message||x)})}};
