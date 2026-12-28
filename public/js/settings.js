/* ---------- SETTINGS: everything takes effect at once. Volume is kept in wyrmgrave-sound, the rest in wyrmgrave-settings (read in fx.js) ---------- */
const Settings=(()=>{
  /* the 3D board is a guest: without it everything else must still work */
  const b3=()=>{try{return B3}catch{return{failed:1,set(){}}}};
  const get=k=>k==='calm'?calm:k==='board3d'?!!b3().want:k in VOL?VOL[k]:OWN[k]??true;
  function set(k,v){if(k in VOL)setVol(k,v);else{OWN[k]=!!v;try{localStorage.setItem('wyrmgrave-settings',JSON.stringify(OWN))}catch{}if(k==='calm')setCalm(v);if(k==='board3d')b3().set(!!v)}tell('setting',k,v)}
  /* the board is made after this file */
  addEventListener('DOMContentLoaded',()=>{if(OWN.board3d===false)b3().set(false)});
  /* two choices: a stands for yes, b for no; the usual one comes first */
  const pair=(k,n,a,b,note='',off)=>`<div class="srow"><div id="s-${k}">${n}${note?`<small>${note}</small>`:''}</div><div class="seg" role="group" aria-labelledby="s-${k}">${(k==='calm'?[[b,false],[a,true]]:[[a,true],[b,false]]).map(([t,v])=>`<button data-k="${k}" data-v="${+v}" ${off?'disabled':''}>${t}</button>`).join('')}</div></div>`;
  const slide=(k,n)=>`<label class="srow"><span>${n}</span><input type="range" min="0" max="100" step="5" data-k="${k}"><output></output></label>`;
  /* back: called when the settings close, for example to open the pause menu again */
  function open(back){const live=typeof duel!=='undefined'&&!!duel&&!!G&&!G.over,no=!!b3().failed,small=!no&&b3().ready&&!$('#battle').classList.contains('b3can');
    const o=dialog(`<h2>Settings</h2><div class="sets">${slide('music','Music')}${slide('fx','Effects')}${pair('calm','Animations','Calm','Full')}${pair('board3d','Battle board','3D','2D',no?'This computer cannot draw the 3D board.':small?'3D needs a larger window.':'',no)}${pair('hints','Hints in battle','On','Off')}<div class="srow"><div>The opening${live?'<small>Not during a duel. The clock is running.</small>':''}</div><button class="btn alt" id="sfilm" ${live?'disabled':''}>Watch again</button></div>${Chronicle.knows('archangel')===2?`<div class="srow"><div>The Archangel’s quest</div><button class="btn alt" id="soath" ${live?'disabled':''}>Watch again</button></div>`:''}</div><button class="btn" id="n" data-esc>Done</button>`,'slim');
    const paint=()=>{o.querySelectorAll('input[data-k]').forEach(i=>{const v=Math.round(get(i.dataset.k)*100);i.value=v;i.style.setProperty('--p',v+'%');i.nextElementSibling.textContent=v||'Off'});o.querySelectorAll('.seg [data-k]').forEach(b=>b.setAttribute('aria-pressed',!!+b.dataset.v===get(b.dataset.k)))};paint();
    const s=o.querySelector('.sets');s.oninput=e=>{set(e.target.dataset.k,e.target.value/100);paint()};s.onchange=e=>{if(e.target.dataset.k==='fx')sfx.card()};
    s.onclick=e=>{const b=e.target.closest('.seg [data-k]');if(!b||b.disabled)return;set(b.dataset.k,!!+b.dataset.v);sfx.click();paint()};
    const done=()=>{closeDlg();if(typeof back==='function')back()};
    $('#n').onclick=()=>{sfx.click();done()};const watch=(b,f)=>{if(b)b.onclick=async()=>{closeDlg();await playFilm(true,f);curtain(400);open(back)}};watch($('#sfilm'),Film);watch($('#soath'),Oath)}
  return{get,set,open}})();
