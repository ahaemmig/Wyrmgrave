/* ---------- TOOLTIPS: data-tip="text" on any element, and what the words on a card mean ----------
   Two lines, "Muster\nSummon a Recruit.", make the first one the title. Always plain text: names of other players may stand in it.
   The mouse waits 350 ms, the keyboard too, a finger has to rest on it. data-notip on an element keeps its cards silent. */
const Tip=(()=>{
  const box=document.createElement('div');box.id='tip';box.setAttribute('role','tooltip');document.body.append(box);
  let el=null,by='',key='',wait=0,warm=0,skip='',pressed=null,down=false,held=false,shut=0,x0=0,y0=0,mx=-1,my=-1,raf=0;
  /* what under this spot has something to say: the nearest data-tip or, outside hand and peek, a card */
  const cardAt=t=>{const c=t.closest('.card[data-card]');return c&&Object.hasOwn(C,c.dataset.card)&&!c.closest('.hcard,#peek,#reveal,#ban,#forge,[data-notip]')?c:null};
  const find=t=>{if(!t?.closest)return null;const a=t.closest('[data-tip]'),c=cardAt(t);return c&&(!a||a.contains(c))?c:a};
  const ofFocus=t=>find(t)||(t.querySelectorAll('.card[data-card]').length===1?cardAt(t.querySelector('.card[data-card]')):null);
  const keyOf=e=>e?e.dataset.tip!=null?'t'+e.dataset.tip:'c'+e.dataset.card:'';
  /* where a small card had to cut its rules or print them tiny, they are repeated here in full */
  const help=e=>{const id=e.dataset.card,c=C[id],T=cardText(id).slice(c.k?.length?1:0),small=e.classList.contains('sm')?[...e.querySelectorAll('.tx p')].some(p=>p.scrollHeight>p.clientHeight+2):e.offsetWidth<190;return(small?`<b>${c.n}</b>${T.map(t=>`<p>${mark(t)}</p>`).join('')||(c.q?`<p><i>${c.q}</i></p>`:'')}`:'')+kwHTML(id)};
  function fill(){key=keyOf(el);box.replaceChildren();const card=key[0]==='c';box.classList.toggle('card-help',card);if(card){box.innerHTML=help(el);return}
    const t=key.slice(1),i=t.indexOf('\n');if(i>0){const b=document.createElement('b');b.textContent=t.slice(0,i);box.append(b)}const p=document.createElement('p');p.textContent=t.slice(i+1);if(p.textContent)box.append(p)}
  /* beside the thing, never on it, never off the screen; help for a card stays off its neighbours if it can */
  function place(r){const w=box.offsetWidth,h=box.offsetHeight,m=8,g=10,W=innerWidth,H=innerHeight,cl=(v,s,L)=>Math.max(m,Math.min(L-s-m,v)),X=cl(r.left+r.width/2-w/2,w,W),Y=cl(r.top+r.height/2-h/2,h,H);
    const S={t:[X,r.top-h-g,r.top-h-g>=m],b:[X,r.bottom+g,r.bottom+g+h<=H-m],r:[r.right+g,Y,r.right+g+w<=W-m],l:[r.left-w-g,Y,r.left-w-g>=m]};
    const ok=(key[0]==='c'?'btrl':'tbrl').split('').map(k=>S[k]).filter(q=>q[2]),near=key[0]==='c'&&ok.length>1?[...document.querySelectorAll('.card[data-card],.btn,#ov p,#ov h2'),...el.parentElement.children,...el.parentElement.parentElement?.children||[]].filter(e=>!e.contains(el)).map(e=>e.getBoundingClientRect()).filter(n=>n.width):[];
    const on=q=>near.reduce((a,n)=>a+Math.max(0,Math.min(q[0]+w,n.right)-Math.max(q[0],n.left))*Math.max(0,Math.min(q[1]+h,n.bottom)-Math.max(q[1],n.top)),0),L=ok.map(on);let q=ok[L.indexOf(Math.min(...L))];
    /* nowhere free beside it: then at the edge of the screen, but never over the words that say what to do */
    if(q&&key[0]==='c'&&Math.min(...L)>0&&document.querySelector('#ov.on')){const e=[[X,H-h-m,1],[X,m,1],[W-w-m,Y,1],[m,Y,1]],K=e.map(on);if(Math.min(...K)<Math.min(...L))q=e[K.indexOf(Math.min(...K))]}
    q||=[cl(mx+16,w,W),cl(my-h-14<m?my+22:my-h-14,h,H)];box.style.transform=`translate(${Math.round(q[0])}px,${Math.round(q[1])}px)`}
  function hide(){clearTimeout(wait);clearTimeout(shut);wait=0;if(!el)return;if(el.getAttribute('aria-describedby')==='tip')el.removeAttribute('aria-describedby');el=null;by='';warm=performance.now();box.classList.remove('on');cancelAnimationFrame(raf)}
  function show(e,how){if(!keyOf(e)||keyOf(e).length<2||!e.isConnected)return;if(el&&el!==e)hide();clearTimeout(wait);wait=0;el=e;by=how;fill();if(!box.textContent.trim()){el=null;return}if(!e.hasAttribute('aria-describedby'))e.setAttribute('aria-describedby','tip');let last='';
    const look=()=>{if(!el)return;
      /* the screen under the mouse was drawn anew: go on with the new element, or go away */
      if(!el.isConnected){const n=by==='mouse'&&find(document.elementFromPoint(mx,my)),k=key;hide();if(n&&keyOf(n)===k)show(n,'mouse');return}
      const r=el.getBoundingClientRect(),o=document.querySelector('#ov.on');if(!r.width||r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth||o&&!o.contains(el)||by==='mouse'&&inp.drag)return hide();
      if(keyOf(el)!==key){if(keyOf(el).length<2)return hide();fill();last=''}
      const s=[r.left,r.top,r.width,r.height,innerWidth,innerHeight].map(Math.round).join();if(s!==last){last=s;place(r)}raf=requestAnimationFrame(look)};
    look();if(el)box.classList.add('on')}
  const later=(e,how,ms)=>{clearTimeout(wait);wait=setTimeout(()=>{wait=0;if(how==='touch'){held=true;/* the battle must not play what was only asked about */if(document.querySelector('#battle.on'))inp.held=1}show(e,how)},ms)};

  document.addEventListener('pointerover',e=>{if(e.pointerType==='touch')return;mx=e.clientX;my=e.clientY;const t=find(e.target);if(t===el&&el)return;if(el&&by!=='touch')hide();clearTimeout(wait);/* what was just pressed stays quiet until the mouse has left it, even when its words change */if(!t){skip='';pressed=null;return}if(down||t===pressed||keyOf(t)===skip)return;skip='';pressed=null;later(t,'mouse',performance.now()-warm<250?60:350)},true);
  document.addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;if(wait&&down&&Math.hypot(mx-x0,my-y0)>10){clearTimeout(wait);wait=0}},true);
  document.documentElement.addEventListener('pointerleave',()=>by==='mouse'&&hide());
  document.addEventListener('pointerdown',e=>{const t=find(e.target);hide();held=false;down=true;x0=mx=e.clientX;y0=my=e.clientY;if(e.pointerType==='touch'){if(t)later(t,'touch',420)}else{skip=keyOf(t);pressed=t}},true);
  addEventListener('pointerup',()=>{down=false;if(!held){if(!el){clearTimeout(wait);wait=0}return}/* read it in peace after lifting the finger */shut=setTimeout(hide,3200);setTimeout(()=>held=false,350)},true);
  addEventListener('pointercancel',()=>{down=held=false;hide()},true);
  addEventListener('click',e=>{if(held){held=false;e.preventDefault();e.stopPropagation()}},true);
  addEventListener('contextmenu',e=>{if(held)e.preventDefault()},true);
  document.addEventListener('focusin',e=>{if(!e.target.matches?.(':focus-visible'))return;const t=ofFocus(e.target);if(t&&t!==el){hide();later(t,'key',350)}},true);
  document.addEventListener('focusout',()=>{if(by==='key'||!el){hide()}},true);
  addEventListener('keydown',e=>{if(['Escape','Enter',' '].includes(e.key))hide()},true);
  document.addEventListener('scroll',()=>by==='mouse'&&hide(),true);document.addEventListener('dragstart',hide,true);addEventListener('blur',hide);hook('screen',hide);
  return{hide,show:e=>show(e,'key'),get on(){return el}}})();
