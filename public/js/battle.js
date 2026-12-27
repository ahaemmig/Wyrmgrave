/* ---------- BATTLE SCREEN: entrances, endings, turn sign and log ---------- */
/* a foe steps up to the table */
async function foeIntro(f){sfx.horn();say(f.line,2600);await banner(f.n,1500)}
/* the moment after the last blow, before any dialog */
async function battleEnd(won){}
