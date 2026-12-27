/* ---------- MARKS: a hit cracks, burns or freezes the card it lands on ----------
   A mark lives inside the card itself, below its numbers, so it moves, shakes and dies together with the card.
   When one blow hits several cards, the cracks run on from card to card across the board. */
/* dark: the open crack, rim: its lit edge, glow and hot: what shines out of it, ms: how long it stays */
const MARK={fire:{dark:'#120403',rim:'#8a4a2a',glow:'#ff6a14',hot:'#ffe9a0',char:'#0b0403',ms:2900},holy:{dark:'#2a1404',rim:'#fff0b8',glow:'#ffb52e',hot:'#fffdf0',ms:2700},frost:{dark:'#0d3350',rim:'#ffffff',glow:'#7fd4ff',hot:'#f6fdff',rime:1,ms:2700},
  storm:{dark:'#04142e',rim:'#8fdcff',glow:'#38a8ff',hot:'#ffffff',char:'#050a14',ms:2100},shadow:{dark:'#08020e',rim:'#8a5ab8',glow:'#a04aff',hot:'#f3e2ff',char:'#0a0312',ms:2700},soul:{dark:'#021410',rim:'#7ad8bc',glow:'#2fd8a4',hot:'#e2fff4',char:'#03110d',ms:2700},water:{dark:'#0a2f48',rim:'#d8f6ff',glow:'#3aa3d8',hot:'#c9f1ff',run:1,ms:2500},leaf:{dark:'#3a2812',rim:'#b8935a',glow:'#6fae2a',vine:1,ms:2900},stone:{dark:'#170f0b',rim:'#d8c8b0',thin:.62,ms:2500}};
/* the branches of a crack from one point; dir and fan narrow them to one side */
function crackTree(o,n,len,dir,fan){const L=[],to=(q,a,l)=>({x:q.x+Math.cos(a)*l,y:q.y+Math.sin(a)*l});
  for(let i=0;i<n;i++){const a=dir==null?i/n*6.283+R(-.3,.3)+o.r:dir+((i+.5)/n*2-1)*fan+R(-.12,.12),l=len*R(.7,1.2),P=jag(o,to(o,a,l),.2);L.push({P,w:1,d:0});
    for(let j=LITE?1:3;j--;){const u=R(.22,.8),q=P[u*(P.length-1)|0],b=a+R(.45,1.05)*(j%2?1:-1),m=l*R(.2,.46);L.push({P:jag(q,to(q,b,m),.24),w:.58,d:u})}}
  /* short cracks across, so that it breaks like plate and not like a star */
  if(dir==null)for(let i=0;i<n;i++)if(i%3!==1){const A=L[i*(LITE?2:4)].P,B=L[(i+1)%n*(LITE?2:4)].P,u=R(.24,.42);L.push({P:jag(A[u*(A.length-1)|0],B[u*(B.length-1)|0],.16),w:.5,d:u})}return L}
/* water does not crack a card, it runs down it */
const runs=(w,h)=>Array.from({length:LITE?7:11},(_,i)=>{const x=w*((i+.5)/(LITE?7:11)+R(-.04,.04)),y=h*R(.05,.4),e=h*R(.3,.65),f=R(0,6);return{P:Array.from({length:12},(_,j)=>({x:x+Math.sin(j*.9+f)*w*.018,y:y+e*j/11})),w:R(.7,1.2),d:R(0,.35)}});
/* draws them grown to 0..1, thinner towards the ends */
function drawCracks(g,L,go,w,c){g.lineCap=g.lineJoin='round';g.strokeStyle=c;for(const q of L){const e=Math.min(1,(go-q.d*.6)/(q.d?.4:1));if(e<=0)continue;const n=q.P.length,m=Math.max(2,Math.ceil(n*e)),S=4;for(let s=0;s<S;s++){const a=(n-1)*s/S|0,b=Math.min(m-1,(n-1)*(s+1)/S|0);if(b<=a)break;g.lineWidth=Math.max(.5,w*q.w*(1.15-s*.27));g.beginPath();g.moveTo(q.P[a].x,q.P[a].y);for(let i=a+1;i<=b;i++)g.lineTo(q.P[i].x,q.P[i].y);g.stroke()}}}
/* two layers: the open cracks and the light in them. They only draw while they grow, then the browser fades them */
function layers(host,before,cls,w,h,k){const z=Math.min(2,devicePixelRatio||1),C2=[0,1].map(i=>{const c=document.createElement('canvas');c.className=cls+(i?' lit':'');c.width=Math.ceil(w*z);c.height=Math.ceil(h*z);host.insertBefore(c,before);return c});
  const show=(c,F)=>{const a=c.animate(F,{duration:k.ms,fill:'forwards'});a.onfinish=()=>c.remove();setTimeout(()=>c.remove(),k.ms+400)};show(C2[0],[{opacity:1},{opacity:1,offset:.62},{opacity:0}]);show(C2[1],[{opacity:1},{opacity:.95,offset:.32},{opacity:.35,offset:.62},{opacity:0,offset:.9},{opacity:0}]);
  return C2.map(c=>{const g=c.getContext('2d');g.scale(z,z);return g})}
/* one card is hit. from: -1 or 1 if the crack comes in over its left or right edge, y how high (0..1). A card takes one mark per blow; due: a splash has kept the place for this one */
function crackCard(p,kind='stone',pw=1,from=0,y=.5,due){const e=p.el,k=MARK[kind];if(!e?.isConnected||e.offsetWidth<20)return;const now=performance.now();if(!due&&now-(e.marked||-1e9)<450)return;e.marked=now;
  const w=e.offsetWidth*.93,h=e.offsetHeight*.934,s=w/105,o=from?{x:from<0?w*.05:w*.95,y:h*y,r:0}:{x:w*R(.42,.58),y:h*R(.38,.5),r:R(0,1)},n=Math.round((from?4:5)+Math.min(2,pw*1.4)),L=k.run?runs(w,h):crackTree(o,n,h*(from?.78:.6)*Math.min(1.25,.62+pw*.34),from?(from<0?0:Math.PI):null,1.15),W=2.5*s*(k.thin||1)*Math.min(1.5,.75+pw*.35),[a,b]=layers(e,e.querySelector('.kw,.ar'),'mk',w,h,k),T=calm?.01:from?.24:.17,v=Math.random()*2|0;
  const chips=Array.from({length:from||calm||k.run||k.vine?0:7},()=>{const q=R(0,6.28),d=R(3,15)*s,z=R(2.5,6)*s;return Array.from({length:3},(_,i)=>[o.x+Math.cos(q)*d+Math.cos(q+i*2.1)*z,o.y+Math.sin(q)*d+Math.sin(q+i*2.1)*z*.8])});
  let done=0;
  add({n:2,max:T+.25,draw(q){if(done)return;const go=Math.min(1,q*this.max/T);done=go===1;a.clearRect(0,0,w,h);b.clearRect(0,0,w,h);
    if(k.char){const z=w*(from?1.1:1.35)*(.5+.5*go)*Math.min(1.2,.7+pw*.3);a.globalAlpha=.8;a.drawImage(scorchTex(v),o.x-z/2,o.y-z/2,z,z);a.globalAlpha=1}
    if(k.rime){const z=h*1.75*(.35+.65*go);a.globalAlpha=.85;a.drawImage(rimeTex(),o.x-z/2,o.y-z/2,z,z);a.globalAlpha=1}
    a.save();a.translate(.8*s,1*s);a.globalAlpha=.6;drawCracks(a,L,go,W*1.35,k.rim);a.restore();drawCracks(a,L,go,W*1.5,k.dark);a.fillStyle=k.dark;for(const c of chips){a.beginPath();c.forEach((p,i)=>a[i?'lineTo':'moveTo'](...p));a.fill()}
    if(k.glow){b.globalCompositeOperation='lighter';const z=w*.95*go;b.globalAlpha=k.vine?.4:.75;b.drawImage(glowSprite(k.glow),o.x-z/2,o.y-z/2,z,z);b.globalAlpha=.16;drawCracks(b,L,go,W*5,k.glow);b.globalAlpha=k.vine?.12:.5;drawCracks(b,L,go,W*2.2,k.glow);b.globalAlpha=1;if(k.hot)drawCracks(b,L,go,W*.72,k.hot)}
    if(k.vine)for(let i=0;i<L.length;i++){const P=L[i].P,q=P[(P.length-1)*(.45+i%5*.12)|0];if(go<.6)continue;a.save();a.translate(q.x,q.y);a.rotate(i*2.4);leaf(a,(11+i%4*3)*s*(go-.5)*2,LEAF[1+i%2]);a.restore()}}});}
/* the crack in the ground between two cards of a row: through the gap and along their feet. It lies under the cards */
function fissure(p,q,kind,pw){const row=p.el?.parentNode;if(!row?.classList.contains('bline')||q.el?.parentNode!==row)return;const k=MARK[kind],r=row.getBoundingClientRect(),d=q.x>p.x?1:-1,h=p.h,pad=h*.35,x0=Math.min(p.x,q.x)-pad,w=Math.abs(q.x-p.x)+pad*2,top=p.y-h*.72,H=h*1.62,[a,b]=layers(row,row.firstChild,'mk fl',w,H,k);
  for(const g of[a,b]){const c=g.canvas;c.style.cssText=`left:${x0-r.left}px;top:${top-r.top}px;width:${w}px;height:${H}px`}
  const A={x:p.x-x0,y:p.y-top},B={x:q.x-x0,y:q.y-top},L=[],s=h/128,W=3.1*s*(k.thin||1)*Math.min(1.4,.75+pw*.35);for(const[u,v,z]of[[.02,.02,1.1],[.3,.33,.9],[-.22,-.26,.7]]){const m={x:(A.x+B.x)/2+R(-6,6),y:(A.y+B.y)/2+h*(u+(u>.2?.08:u<-.2?-.07:0))},P=jag({x:A.x,y:A.y+h*u},m,.13).concat(jag(m,{x:B.x,y:B.y+h*v},.13).slice(1));L.push({P,w:z,d:0});
    for(let i=LITE?2:5;i--;){const f=R(.1,.92),c=P[f*(P.length-1)|0],t=R(.5,1.25)*(i%2?1:-1),l=R(12,27)*s;L.push({P:jag(c,{x:c.x+d*Math.cos(t)*l,y:c.y+Math.sin(t)*l},.22),w:z*.5,d:f*.7})}}
  let done=0;add({n:2,max:.4,draw(u){if(done)return;const go=calm?1:Math.min(1,u*.4/.15);done=go===1;a.clearRect(0,0,w,H);b.clearRect(0,0,w,H);a.save();a.translate(1*s,1.3*s);a.globalAlpha=.5;drawCracks(a,L,go,W*1.4,k.rim);a.restore();drawCracks(a,L,go,W*1.6,k.dark);if(k.glow){b.globalCompositeOperation='lighter';b.globalAlpha=.2;drawCracks(b,L,go,W*5.5,k.glow);b.globalAlpha=.55;drawCracks(b,L,go,W*2.4,k.glow);b.globalAlpha=1;if(k.hot)drawCracks(b,L,go,W*.8,k.hot)}}})}
/* a splash: the crack runs from the card that is hit to the others, one after the other; resolves when it reaches the nearest */
async function splash(p,others,kind='stone',pw=1){crackCard(p,kind,pw);const Q=others.filter(q=>q.el&&q.el!==p.el);if(!Q.length)return;sfx.crack();for(const q of Q)q.el.marked=performance.now();const step=calm?0:120;
  for(const d of[-1,1]){let last=p;Q.filter(q=>d<0?q.x<p.x:q.x>=p.x).sort((a,b)=>(a.x-b.x)*d).forEach((q,i)=>{const f=last,y=R(.42,.58);last=q;setTimeout(()=>{fissure(f,q,kind,pw);setTimeout(()=>crackCard(q,kind,pw*.85,q.el.parentNode===p.el?.parentNode?-d:0,y,1),step)},i*step)})}
  await sleep(calm?0:step+40)}
/* many cards are hit at once: the crack starts at the one in the middle */
function splashAll(L,kind,pw=1){const P=L.filter(p=>p.el);if(!P.length)return;const m=P.reduce((s,p)=>s+p.x,0)/P.length,c=P.slice().sort((a,b)=>Math.abs(a.x-m)-Math.abs(b.x-m))[0];splash(c,P,kind,pw)}
/* what a creature's blow leaves behind; nothing for clean cuts and bites, unless the blow splashes */
const LEGMARK={goblinking:'holy',lich:'soul',bonedragon:'soul',pride:'shadow',kraken:'water',archangel:'holy'};
const markOf=x=>{const c=C[x.id];return LEGMARK[base(x.id)]||{fire:'fire',fireball:'fire',fireblade:c.f==='heaven'?'holy':'fire',dive:'fire',whip:'fire',cannon:'fire',frost:'frost',icicle:'frost',lightning:'storm',holy:'holy',lightarrow:'holy',soul:'soul',soulfire:'soul',shade:'shadow',scythe:'shadow',scream:'shadow',wave:'water',vine:'leaf',arrow:'leaf'}[c.fx]||(c.f==='heaven'?'holy':c.f==='hell'?'fire':has(x,'chill')?'frost':'stone')};
