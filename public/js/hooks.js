/* A small bell between the parts of the game: hook(name,f) listens, tell(name,...a) rings.
   screen(id), render(), battle(foe or null in a duel), turn(side), won(foe), lost(foe) */
const HOOKS={};
const hook=(n,f)=>{(HOOKS[n]||=[]).push(f)};
/* one failing listener never stops the game */
const tell=(n,...a)=>{for(const f of HOOKS[n]||[])try{f(...a)}catch(e){console.error(n,e)}};
