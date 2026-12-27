/* ---------- ELEMENTS: fire, ice, lightning, holy light and bites, drawn on the effects canvas of fx.js ----------
   p is a target as mid() returns it, pw how strong the hit is: about .8 for small creatures, 1.8 for the biggest */
const LITE=matchMedia('(pointer:coarse)').matches||Math.min(innerWidth,innerHeight)<520;
/* how many particles to draw: fewer on phones, when frames get slow and when a lot is going on */
const amount=n=>Math.max(1,Math.round(n*(calm?.25:LITE?.6:1)*(frameMs>26?.55:1)*(load>420?.45:load>220?.7:1)));
const might=x=>Math.max(.8,Math.min(1.8,.66+x.a*.1+((C[x.id].rk||1)-1)*.18));
const sizeOf=(p,pw)=>Math.max(.55,Math.min(1.5,(p.w||105)/105))*pw;

/* ---- painted textures, made once ---- */
const TEX={};
function cloudNoise(seed){const g=[];let s=seed*7919+1;for(let i=0;i<1024;i++){s=(s*16807)%2147483647;g.push(s/2147483647)}
  const v=(x,y)=>{const X=Math.floor(x),Y=Math.floor(y),u=x-X,w=y-Y,a=u*u*(3-2*u),b=w*w*(3-2*w),q=(i,j)=>g[((j&31)*32+(i&31))];return(q(X,Y)*(1-a)+q(X+1,Y)*a)*(1-b)+(q(X,Y+1)*(1-a)+q(X+1,Y+1)*a)*b};
  return(x,y)=>v(x,y)*.55+v(x*2.1+5,y*2.1+9)*.28+v(x*4.3+3,y*4.3+7)*.17}
/* a texture whose opacity at -1..1 comes from f */
function texture(key,S,f,color){if(TEX[key])return TEX[key];const c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d'),im=x.createImageData(S,S),n=parseInt(color.slice(1),16);
  for(let j=0;j<S;j++)for(let i=0;i<S;i++){const o=(j*S+i)*4;im.data[o]=n>>16;im.data[o+1]=n>>8&255;im.data[o+2]=n&255;im.data[o+3]=Math.max(0,Math.min(1,f(i/S*2-1,j/S*2-1)))*255}
  x.putImageData(im,0,0);return TEX[key]=c}
const puffTex=(v,c)=>TEX['p'+v+c]||(()=>{const n=cloudNoise(v+3);return texture('p'+v+c,72,(x,y)=>{const d=Math.hypot(x,y),k=n(x*2.6+9,y*2.6+9);return(k*1.75-.28-d*.62)*Math.max(0,Math.min(1,(1-d)*3.2))},c)})();
const scorchTex=v=>TEX['s'+v]||(()=>{const n=cloudNoise(v+11);return texture('s'+v,128,(x,y)=>{const d=Math.hypot(x,y)+(n(x*3+9,y*3+9)-.5)*.75;return(1-d)*1.7},'#0b0605')})();
/* glowing cracks inside a scorch mark */
const crackTex=(v,c)=>TEX['c'+v+c]||(()=>{const n=cloudNoise(v+23),m=cloudNoise(v+31);return texture('c'+v+c,128,(x,y)=>{const d=Math.hypot(x,y);return Math.max(0,1-Math.abs(n(x*3.4+9,y*3.4+9)-.5)*20)*Math.max(0,1.05-d*1.25)*(.35+m(x*5+9,y*5+9))},c)})();
/* frost creeping over a surface: needles that branch */
function rimeTex(){if(TEX.rime)return TEX.rime;const c=document.createElement('canvas');c.width=c.height=192;const x=c.getContext('2d');x.translate(96,96);x.lineCap='round';x.strokeStyle='#e8f8ff';
  const arm=(L,w,d)=>{if(L<5)return;x.lineWidth=w;x.beginPath();x.moveTo(0,0);x.lineTo(L,0);x.stroke();if(!d)return;for(let q=.22;q<.95;q+=.16)for(const s of[-1,1]){x.save();x.translate(L*q,0);x.rotate(s*R(.75,1.05));arm(L*(1-q)*.55,w*.6,d-1);x.restore()}};
  for(let i=0;i<9;i++){x.save();x.rotate(i*.698+R(-.15,.15));x.globalAlpha=.75;arm(R(62,92),1.9,2);x.restore()}
  const g=x.createRadialGradient(0,0,8,0,0,92);g.addColorStop(0,'#dff5ff88');g.addColorStop(1,'#9fdcf700');x.globalAlpha=1;x.fillStyle=g;x.fillRect(-96,-96,192,192);return TEX.rime=c}
const FLAME=['#fff0b4','#ffb63a','#ff7318','#c9300c','#6e1408'],MIST=['#f2fcff','#bfe9fb','#8fcdeb'];
/* made while the title screen is up, so that the first fireball does not stutter */
setTimeout(()=>{for(let v=0;v<3;v++){for(const c of[...FLAME,...MIST,'#241c1a'])puffTex(v,c)}scorchTex(0);scorchTex(1);crackTex(0,'#ff7a1e');crackTex(1,'#ff7a1e');rimeTex();for(let v=0;v<3;v++)billowTex(v);runeTex('#58c8ff');for(const c of Object.values(BEAM)){streamTex(c[0]);streamTex(c[1]);streamTex(c[2]);streamTex(c[2],1)}},600);

/* ---- building blocks: each draws many particles as one effect ---- */
/* soft clouds; every q has x, y, vx, vy, s size, life and may have dl delay, gr growth, up lift, a opacity */
function puffs(L,cols,o={}){if(!L.length)return;const max=Math.max(...L.map(q=>(q.dl||0)+q.life)),dr=o.drag??2.2;for(const q of L){q.v=Math.random()*3|0;q.r=R(0,6.28);q.vr=R(-1.6,1.6)}
  add({n:L.length,max,draw(k,g,dt){const t=k*max,d=Math.exp(-dr*dt);g.globalCompositeOperation=o.dark?'source-over':'lighter';
    for(const q of L){const u=(t-(q.dl||0))/q.life;if(u<0||u>=1)continue;q.vx*=d;q.vy=q.vy*d-(q.up||0)*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;const s=q.s*(1+(q.gr??1)*Math.sqrt(u)),r=q.r+q.vr*u;
      g.globalAlpha=(q.a??.8)*(u<.1?u*10:1-(u-.1)/.9);g.translate(q.x,q.y);g.rotate(r);g.drawImage(puffTex(q.v,cols[Math.min(cols.length-1,u*cols.length|0)]),-s/2,-s/2,s,s);g.rotate(-r);g.translate(-q.x,-q.y)}}})}
/* round, shaded lobes of smoke, lit from the fire below */
const billowTex=v=>TEX['b'+v]||(()=>{const S=112,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d'),im=x.createImageData(S,S),n=cloudNoise(v+41),O=[];for(let i=0;i<13;i++){const a=i*2.4+v,d=i<8?.46:.2;O.push([Math.cos(a)*d*(.8+n(i,3)*.4),Math.sin(a)*d*(.8+n(3,i)*.4),i<8?.2+n(i,i)*.22:.36])}
  for(let j=0;j<S;j++)for(let i=0;i<S;i++){const X=i/S*2-1,Y=j/S*2-1,wx=X+(n(X*4+9,Y*4+9)-.5)*.3,wy=Y+(n(X*4+19,Y*4+5)-.5)*.3;let best=0,lx=0,ly=0;for(const[a,b,r]of O){const q=1-((wx-a)**2+(wy-b)**2)/(r*r);if(q>best){best=q;lx=(wx-a)/r;ly=(wy-b)/r}}
    const lit=Math.max(0,Math.min(1,.34-ly*.42-lx*.2+(n(X*9+9,Y*9+9)-.5)*.5)),o=(j*S+i)*4;im.data[o]=20+lit*74;im.data[o+1]=16+lit*62;im.data[o+2]=16+lit*56;im.data[o+3]=Math.min(1,best*2.6)*235}
  x.putImageData(im,0,0);return TEX['b'+v]=c})();
function billows(L){if(!L.length)return;const max=Math.max(...L.map(q=>q.dl+q.life)),glow=glowSprite('#ff6a1e');for(const q of L){q.v=Math.random()*3|0;q.r=R(0,6.28);q.vr=R(-.7,.7)}
  add({n:L.length,max,draw(k,g,dt){const t=k*max,d=Math.exp(-2.6*dt);for(const q of L){const u=(t-q.dl)/q.life;if(u<0||u>=1)continue;q.vx*=d;q.vy=q.vy*d-46*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;const z=q.s*(u<.5?.45+1.1*u:1-(u-.5)*.5)*1.15,r=q.r+q.vr*u;
      g.translate(q.x,q.y);if(u<.4){g.globalCompositeOperation='lighter';g.globalAlpha=(1-u*2.5)*.75;g.drawImage(glow,-z*.8,-z*.8,z*1.6,z*1.6)}g.globalCompositeOperation='source-over';g.globalAlpha=(u<.12?u/.12:u>.55?1-(u-.55)/.45:1)*q.a;g.rotate(r);g.drawImage(billowTex(q.v),-z/2,-z/2,z,z);g.rotate(-r);g.translate(-q.x,-q.y)}}})}
/* the white heart of a hit, with long pointed rays */
function core(x,y,r,c,ms=300,n=9){if(calm)return;const A=Array.from({length:n},(_,i)=>({a:i/n*6.283+R(-.25,.25),l:R(1.3,2.6),w:R(.1,.2)}));
  add({n:3,max:ms/1000,draw(k,g){const u=1-(1-k)**3,f=1-k*k;g.translate(x,y);g.globalCompositeOperation='lighter';g.globalAlpha=f;for(const[m,col]of[[1,c],[.55,'#ffffff']]){g.fillStyle=col;g.beginPath();for(const q of A){const l=r*q.l*(.35+.65*u)*(m===1?1:.8),w=r*q.w*f*m*2,X=Math.cos(q.a),Y=Math.sin(q.a),i=r*u*.55;g.moveTo(X*i-Y*w,Y*i+X*w);g.lineTo(X*l,Y*l);g.lineTo(X*i+Y*w,Y*i-X*w)}g.fill()}
    const z=r*(.75+.5*u)*f;g.fillStyle=c;g.globalAlpha=f*.6;g.beginPath();g.arc(0,0,z,0,7);g.fill();g.fillStyle='#fff';g.globalAlpha=f;g.beginPath();g.arc(0,0,z*.68,0,7);g.fill()}})}
/* bands of light that twist around the way behind a projectile; at gives the way, u how far it is */
function ribbons(g,at,u,t,w,cols){const N=16,back=Math.min(.62,u);if(back<.04)return;for(let r=0;r<cols.length;r++){const P=[];for(let j=0;j<=N;j++){const f=j/N,q=at(u-back*f),z=at(Math.max(0,u-back*f-.02)),y=at(u-back*f+.02),l=Math.hypot(y.x-z.x,y.y-z.y)||1,nx=-(y.y-z.y)/l,ny=(y.x-z.x)/l,o=Math.sin(f*7.5-t*20+r*6.283/cols.length)*w*1.25*Math.sqrt(f),h=w*.42*(1-f)**1.2;P.push([q.x+nx*(o+h),q.y+ny*(o+h),q.x+nx*(o-h),q.y+ny*(o-h),q.x+nx*o,q.y+ny*o])}
    g.globalAlpha=.8;g.fillStyle=cols[r];g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));for(let i=N;i>=0;i--)g.lineTo(P[i][2],P[i][3]);g.fill();
    g.globalAlpha=.85;g.strokeStyle='#ffffff';g.lineWidth=Math.max(1,w*.12);g.beginPath();for(let i=0;i<N*.6;i++)i?g.lineTo(P[i][4],P[i][5]):g.moveTo(P[i][4],P[i][5]);g.stroke()}}
/* a circle of runes that opens, turns and closes; flat squeezes it as if seen from the side */
const RUNES=['M0-6V6M0-6L4-2L0 1','M-3-6V6M3-6V6M-3-2L3 2','M0-6V6M-4-2L0-6L4-2','M-3 6V-6L3-1L-3 3','M-3-6L3 6M3-6L-3 6','M0-6V6M0 0L4-4M0 3L4-1','M3-6L-2 0L3 6','M-3 6L0-6L3 6'].map(d=>new Path2D(d));
function runeTex(c){const key='r'+c;if(TEX[key])return TEX[key];const v=document.createElement('canvas');v.width=v.height=256;const x=v.getContext('2d');x.translate(128,128);x.lineCap='round';for(const[w,col,a]of[[7,c,.3],[2,'#ffffff',1]]){x.strokeStyle=col;x.globalAlpha=a;x.lineWidth=w;for(const r of[118,92,52]){x.beginPath();x.arc(0,0,r,0,7);x.stroke()}
    x.beginPath();for(let i=0;i<=8;i++){const q=i*3*Math.PI/4;x[i?'lineTo':'moveTo'](Math.cos(q)*92,Math.sin(q)*92)}x.stroke();x.lineWidth=w/1.5;for(let i=0;i<16;i++){x.save();x.rotate(i*Math.PI/8);x.translate(0,-105);x.scale(1.35,1.35);x.stroke(RUNES[i%8]);x.restore()}}return TEX[key]=v}
function runeCircle(x,y,r,c,ms=520,flat=1,ang=0){const T=runeTex(c);add({n:2,max:ms/1000,draw(k,g){const o=Math.min(1,k*4),z=r*2*(1-(1-o)**3)*(k>.8?1+(k-.8):1);g.translate(x,y);g.rotate(ang);g.scale(1,flat);g.globalCompositeOperation='lighter';g.globalAlpha=(k<.7?1:(1-k)/.3)*(calm?.6:.95);g.drawImage(glowSprite(c),-z*.7,-z*.7,z*1.4,z*1.4);g.rotate(calm?0:k*2.4);g.drawImage(T,-z/2,-z/2,z,z)}})}
/* glowing embers that drift up, swirl and cool down */
function embers(x,y,n,o={}){n=amount(n);const w=o.w||30,L=[],f=o.force||150;for(let i=0;i<n;i++){const a=R(-3.3,.16);L.push({x:x+R(-w,w),y:y+R(-w*.4,w*.4),vx:Math.cos(a)*R(.2,1)*f,vy:Math.sin(a)*R(.3,1.2)*f,dl:R(0,o.over||.12),life:R(.7,1.7),s:R(1.1,2.7)*(o.s||1),h:R(0,6.28)})}
  const hot=glowSprite('#ffa53a'),cool=glowSprite('#e0421a');add({n:n/2,max:1.8+(o.over||.12),draw(k,g,dt){const t=k*this.max,d=Math.exp(-1.7*dt);g.globalCompositeOperation='lighter';
    for(const q of L){const u=(t-q.dl)/q.life;if(u<0||u>=1)continue;q.vx=q.vx*d+Math.sin(t*5+q.h)*90*dt;q.vy=q.vy*d-60*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;const s=q.s*(1-u*.5);
      g.globalAlpha=(1-u*u)*(.72+.28*Math.sin(t*23+q.h));g.drawImage(u<.5?hot:cool,q.x-s*4,q.y-s*4,s*8,s*8);g.fillStyle=u<.45?'#fff3c4':'#ffa23a';g.fillRect(q.x-s/2,q.y-s/2,s,s)}}})}
/* quick sparks that fall and bounce on the ground */
function sparkFall(x,y,n,c,floor,f=300){n=amount(n);const L=[];for(let i=0;i<n;i++){const a=R(-3.1,0);L.push({x,y,vx:Math.cos(a)*R(.3,1)*f,vy:Math.sin(a)*R(.3,1.1)*f,life:R(.35,.85)})}
  add({n:n/2,max:.85,draw(k,g,dt){const t=k*.85;g.globalCompositeOperation='lighter';g.lineCap='round';g.lineWidth=2;for(const q of L){const u=t/q.life;if(u>=1)continue;q.vy+=900*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;if(q.y>floor&&q.vy>0){q.y=floor;q.vy*=-.45;q.vx*=.7}
      g.globalAlpha=1-u*u;g.strokeStyle=u<.4?'#ffffff':c;g.beginPath();g.moveTo(q.x,q.y);g.lineTo(q.x-q.vx*.028,q.y-q.vy*.028);g.stroke()}}})}
/* a burnt mark that glows, cools and fades */
function scorch(p,s,c='#ff7a1e',ms=2800){const v=Math.random()*2|0,W=118*s,r=R(0,6.28),dark=scorchTex(v),crack=crackTex(v,c);
  add({max:ms/1000,draw(k,g){const fade=k<.05?k/.05:k<.45?1:1-(k-.45)/.55;g.translate(p.x,p.y+(p.h||0)*.08);g.scale(1,.92);g.rotate(r);g.globalAlpha=.66*fade;g.drawImage(dark,-W/2,-W/2,W,W);
    const heat=Math.max(0,1-k*1.45);g.globalCompositeOperation='lighter';g.globalAlpha=heat*(calm?.8:.82+.18*Math.sin(k*70));g.drawImage(crack,-W/2,-W/2,W,W);if(heat>.4)g.drawImage(crack,-W/2,-W/2,W,W)}})}

/* ---- FIRE ---- */
function fireHit(p,pw=1){const s=sizeOf(p,pw),h=p.h||120,w=p.w||100;flash(p.x,p.y,'#ff9a2e',120*s,300);scorch(p,s);if(calm){embers(p.x,p.y,20*s,{w:w*.4});return}
  const ball=[],lick=[],smoke=[];
  for(let i=amount(17*pw);i--;){const a=R(0,6.28),v=R(40,330)*s;ball.push({x:p.x,y:p.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.85,s:R(42,72)*s,gr:.9,up:160,life:R(.3,.56),a:.85})}
  for(let i=amount(17*pw);i--;){const u=R(-.52,.52);lick.push({x:p.x+u*w,y:p.y+h*R(.24,.5),vx:-u*30,vy:R(-110,-40),s:R(28,50)*s,gr:-.35,up:R(190,420)*Math.sqrt(s),life:R(.3,.6),dl:R(.05,.62),a:.72})}
  for(let i=amount(8*pw);i--;){const a=R(-3.5,.36),v=R(130,300)*s;smoke.push({x:p.x+Math.cos(a)*18*s,y:p.y+Math.sin(a)*14*s,vx:Math.cos(a)*v*.6,vy:Math.sin(a)*v*.8,s:R(48,78)*s,life:R(.6,1),dl:R(.02,.14),a:.92})}
  billows(smoke);puffs(lick,FLAME.slice(1),{drag:1.6});puffs(ball,FLAME,{drag:4});core(p.x,p.y,34*s,'#ffb63a',280);embers(p.x,p.y,32*pw,{w:w*.35,force:230*s,over:.4,s:Math.sqrt(s)});
  if(pw>1.25)ring(p.x,p.y,'#ff8a2a',150*s,420,10*s);if(pw>1)sfx.crackle()}
/* a ball of fire on a curve, with a burning tail */
async function fireOrb(a,b,o){const ms=calm?(o.ms||360)*2:o.ms||360,T=ms/1000,s=o.size||1,at=curve(a,b,o),tail=[];let last=0;
  add({n:14,max:T+.35,draw(k,g,dt){const t=k*this.max,on=t<T,q=at(Math.min(1,t/T));g.globalCompositeOperation='lighter';
    if(on&&!calm&&t-last>.012){last=t;for(let i=LITE?1:2;i--;)tail.push({x:q.x+R(-7,7)*s,y:q.y+R(-7,7)*s,vx:R(-26,26),vy:R(-50,10),b:t,l:R(.18,.36),s:R(24,46)*s,v:Math.random()*3|0,r:R(0,6)})}
    for(const f of tail){const u=(t-f.b)/f.l;if(u>=1)continue;f.x+=f.vx*dt;f.y+=f.vy*dt;const z=f.s*(1-u*.45);g.globalAlpha=(1-u)*.8;g.translate(f.x,f.y);g.rotate(f.r);g.drawImage(puffTex(f.v,FLAME[1+(u*3.9|0)]),-z/2,-z/2,z,z);g.rotate(-f.r);g.translate(-f.x,-f.y)}
    if(!on)return;if(!calm)ribbons(g,at,t/T,t,17*s,['#ff7a18','#ffb52e','#e0421a']);g.globalAlpha=.8;const z=104*s;g.drawImage(glowSprite('#ff8a1e'),q.x-z/2,q.y-z/2,z,z);g.translate(q.x,q.y);for(let i=0;i<3;i++){g.rotate(t*9+i*2.1);g.globalAlpha=.95;const m=(56-i*12)*s;g.drawImage(puffTex(i,FLAME[2-i]),-m/2,-m/2,m,m)}g.globalAlpha=1;g.fillStyle='#fffbe8';g.beginPath();g.arc(0,0,13*s,0,7);g.fill()}});
  if(!calm)setTimeout(()=>embers((a.x+b.x)/2,(a.y+b.y)/2-(o.lob||0)*.5,7*s,{w:Math.abs(b.x-a.x)*.3+14,force:40}),ms*.5);await sleep(calm?ms/.45:ms)}
/* the point at 0..1 on the way from a to b */
function curve(a,b,o){const arc=o.arc??.12,mx=(a.x+b.x)/2-(b.y-a.y)*arc,my=(a.y+b.y)/2+(b.x-a.x)*arc-(o.lob||0);return k=>{const q=o.ease?k*k:k,u=1-q;return{x:u*u*a.x+2*u*q*mx+q*q*b.x,y:u*u*a.y+2*u*q*my+q*q*b.y}}}
/* a dragon's breath: narrow and white-hot at the mouth, wide and red at the target */
async function elementBreath(a,b,el,ms,pw=1,thin=1){const fire=el==='fire',ang=Math.atan2(b.y-a.y,b.x-a.x),d=Math.hypot(b.x-a.x,b.y-a.y),L=[],n=amount((fire?60:44)*thin*pw*Math.min(1,ms/420));
  for(let i=0;i<n;i++){const life=R(.3,.44),w=ang+R(-.16,.16),v=d/life*R(.92,1.22);L.push({x:a.x,y:a.y,vx:Math.cos(w)*v,vy:Math.sin(w)*v,s:R(18,30)*pw,gr:R(1.8,3),life:life+.1,dl:i/n*ms*.68/1000,a:fire?.72:.5})}
  puffs(L,fire?FLAME:MIST,{drag:.7});if(fire)embers((a.x+b.x)/2,(a.y+b.y)/2,20*pw,{w:Math.max(30,Math.abs(b.x-a.x)*.4),over:ms/1000});
  else{const S=[];for(let i=amount(20*pw);i--;){const t=R(.26,.36),w=ang+R(-.13,.13),v=d/t;S.push({t:-R(0,ms/1000),x:a.x,y:a.y,vx:Math.cos(w)*v,vy:Math.sin(w)*v,max:t,size:R(7,15)*pw,sh:'shard',c:EL.frost[i%2],rot:w+1.571})}S.forEach(add)}
  await sleep(ms*.62)}

/* a ragged band for beams. It repeats without a seam, so it can run along the beam; thin gives only the bright threads in it */
function streamTex(c,thin){const key='w'+c+(thin?1:0);if(TEX[key])return TEX[key];const W=256,H=64,v=document.createElement('canvas');v.width=W;v.height=H;const x=v.getContext('2d'),im=x.createImageData(W,H),n=cloudNoise(thin?57:53),k=parseInt(c.slice(1),16),f=(X,Y)=>n(X*(thin?5:4)+9,Y*(thin?6:3)+9);
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const u=i/W,y=j/H*2-1,q=f(u,y+u*.4)*(1-u)+f(u+1,y+1.4+u*.4)*u,e=Math.max(0,1-Math.abs(y)),o=(j*W+i)*4,a=thin?Math.max(0,1-Math.abs(q-.5)*13)*Math.min(1,e*2.6):Math.max(0,Math.min(1,(q-.44+e*.62-.1)*4.5))*Math.min(1,e*3);im.data[o]=k>>16;im.data[o+1]=k>>8&255;im.data[o+2]=k&255;im.data[o+3]=a*255}
  x.putImageData(im,0,0);return TEX[key]=v}
const BEAM={fire:['#ff5a10','#ffae30','#fff2c0','#ff8a1e'],frost:['#1f74d8','#58baf5','#f2fcff','#6fc8ff'],storm:['#2458e0','#5fc4ff','#ffffff','#58c8ff'],holy:['#d9851a','#ffd061','#fffbe6','#ffc84a']};
/* a thick, steady stream from a to b: white-hot where it starts, ragged along the way, and it sprays off the target */
function beamTo(a,b,el,ms=520,pw=1){const c=BEAM[el],d=Math.hypot(b.x-a.x,b.y-a.y),ang=Math.atan2(b.y-a.y,b.x-a.x),W=50*Math.max(.62,Math.min(1.2,(b.w||105)/105))*Math.sqrt(pw),T=ms/1000,glow=glowSprite(c[3]),wide=streamTex(c[0]),mid2=streamTex(c[1]),thin=streamTex(c[2],1),S=[],L=calm?0:amount(30*pw);
  const run=(g,tx,off,w,len)=>{const span=190;let x=0,o=((off%1)+1)%1;while(x<len){const q=Math.min(1-o,(len-x)/span);g.drawImage(tx,o*256,0,Math.max(1,q*256),64,x,-w/2,q*span+.5,w);x+=q*span+.01;o=0}};
  for(let i=0;i<L;i++){const w=ang+Math.PI+R(-1.9,1.9),v=R(120,430)*Math.sqrt(pw);S.push({x:b.x+R(-8,8),y:b.y+R(-8,8),vx:Math.cos(w)*v,vy:Math.sin(w)*v,r:R(0,6),vr:R(-9,9),s:R(5,14)*Math.sqrt(pw),dl:.07+R(0,T*.85),l:R(.25,.5)})}
  add({n:20,max:T+.4,draw(k,g,dt){const t=k*this.max,fade=t<T?1:Math.max(0,1-(t-T)/.16),len=d*Math.min(1,t/.08),wob=calm?1:1+.09*Math.sin(t*46),z=W*1.05*wob;g.globalCompositeOperation='lighter';
    if(fade){g.save();g.translate(a.x,a.y);g.rotate(ang);const sp=calm?1.2:4.4;g.globalAlpha=fade*.2;g.drawImage(glow,-W,-W*1.1,len+W*2,W*2.2);g.globalCompositeOperation='source-over';g.globalAlpha=fade*.95;run(g,wide,-t*sp,W*1.3*wob*fade,len);g.globalAlpha=fade*.9;run(g,mid2,.4-t*sp*1.35,W*.74*fade,len);g.globalCompositeOperation='lighter';run(g,thin,.7-t*sp*1.7,W*1.05*fade,len);g.globalAlpha=fade*.6;run(g,thin,.2-t*sp*1.2,W*.6*fade,len);g.restore();
      g.globalAlpha=fade;g.drawImage(glow,a.x-z,a.y-z,z*2,z*2);g.fillStyle='#fff';g.beginPath();g.arc(a.x,a.y,W*.25*wob*fade,0,7);g.fill();if(t>.07&&!calm){const y=W*.95*wob;g.globalAlpha=fade*.75;g.drawImage(glow,b.x-y,b.y-y,y*2,y*2);g.globalCompositeOperation='source-over';for(let i=0;i<3;i++){const m=W*(1.9-i*.45)*wob;g.save();g.translate(b.x,b.y);g.rotate(t*(i%2?-7:9)+i*2);g.globalAlpha=fade*.9;g.drawImage(puffTex(i,c[i]),-m/2,-m/2,m,m);g.restore()}g.globalCompositeOperation='lighter'}}
    for(const q of S){const u=(t-q.dl)/q.l;if(u<0||u>=1)continue;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=260*dt;q.r+=q.vr*dt;g.save();g.translate(q.x,q.y);g.globalAlpha=1-u*u;
      if(el==='fire'){const m=q.s*4;g.rotate(q.r);g.drawImage(puffTex(q.dl*99%3|0,FLAME[1+(u*3|0)]),-m/2,-m/2,m,m)}else{g.rotate(Math.atan2(q.vy,q.vx)+Math.sin(q.r)*.5);g.fillStyle=c[1];g.strokeStyle='#ffffff';g.lineWidth=1.3;g.beginPath();g.moveTo(q.s*1.5,0);g.lineTo(q.s*.2,-q.s*.55);g.lineTo(-q.s*1.1,-q.s*.15);g.lineTo(-q.s*.3,q.s*.5);g.closePath();g.fill();g.stroke()}g.restore()}}})}

/* ---- ICE ---- */
/* one crystal, root at 0,0, pointing up */
function crystal(g,w,h){const y=-h*.72,face=(a,b,P)=>{const q=g.createLinearGradient(0,0,0,-h);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.fill()},tip=[-w*.04,-h];
  face('#4ba6da','#f4fdff',[[-w*.3,0],[-w*.5,y*.86],tip,[-w*.1,y*.9],[-w*.06,0]]);face('#1f6fae','#9fe6ff',[[-w*.08,0],[-w*.1,y*.9],tip,[w*.26,y*.94],[w*.2,0]]);face('#123f70','#4aa9dd',[[w*.18,0],[w*.24,y*.94],tip,[w*.5,y*.74],[w*.32,0]]);
  g.strokeStyle='#ffffffcc';g.lineWidth=1.2;g.beginPath();g.moveTo(-w*.09,y*.3);g.lineTo(-w*.1,y*.9);g.lineTo(tip[0],tip[1]);g.lineTo(-w*.5,y*.86);g.stroke()}
const GROW=calm?.12:.25;
/* crystals grow around the target, hold for a moment and burst; resolves when they burst */
async function iceHit(p,pw=1){const s=sizeOf(p,pw),h=p.h||120,w=p.w||100,n=calm?5:Math.round((LITE?5:7)+pw*2),K=[],F=[],rime=rimeTex(),W=150*s,burstAt=GROW+.1,end=burstAt+(calm?.4:.85);
  /* tall ones behind, a few short ones in front that lean outwards */
  for(let i=0;i<n;i++){const front=i>=n*.62,m=front?n-Math.ceil(n*.62):Math.ceil(n*.62),q=front?i-Math.ceil(n*.62):i,u=(m>1?q/(m-1)*2-1:0)*(front?.95:.72)+R(-.12,.12),H=h*(front?R(.3,.5):(1-Math.abs(u)*.35)*R(.62,1.12))*Math.sqrt(pw);K.push({x:p.x+u*w*.5,y:p.y+h*(front?.55:.47),a:u*(front?.85:.5)+R(-.14,.14),h:H,w:H*(front?R(.28,.38):R(.2,.3)),d:front?R(.05,.09):R(0,.06),front})}
  K.sort((a,b)=>(a.front?1:0)-(b.front?1:0)||b.h-a.h);
  if(!calm)for(const c of K)for(let j=0,m=LITE||load>220?2:4;j<m;j++){const q=(j+.5)/m*c.h,a=c.a+R(-1.1,1.1),v=R(120,430)*Math.sqrt(s);F.push({x:c.x+Math.sin(c.a)*q,y:c.y-Math.cos(c.a)*q,vx:Math.sin(a)*v,vy:-Math.cos(a)*v,r:c.a,vr:R(-9,9),s:c.w*R(.55,1.05),l:R(.42,.8),c:j%3})}
  add({n:n+F.length/2,max:end,draw(k,g,dt){const t=k*end;g.save();const q=Math.min(1,t/GROW),z=W*(.35+.65*q);g.globalAlpha=.8*(t<burstAt?q:1-(t-burstAt)/(end-burstAt));g.globalCompositeOperation='lighter';g.drawImage(rime,p.x-z/2,p.y-z/2,z,z);g.restore();
    if(t<burstAt||calm){g.globalAlpha=t<burstAt?.94:Math.max(0,.94*(1-(t-burstAt)/(end-burstAt)));for(const c of K){const u=Math.max(0,Math.min(1,(t-c.d)/(GROW-.09))),e=1-(1-u)**3;if(!u)continue;const j=t>GROW&&!calm?R(-1,1):0;g.save();g.translate(c.x+j,c.y);g.rotate(c.a);crystal(g,c.w*(.5+.5*e),c.h*e);g.restore()}return}
    for(const f of F){const u=(t-burstAt)/f.l;if(u>=1)continue;f.vy+=820*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.r+=f.vr*dt;g.save();g.globalAlpha=1-u*u;g.translate(f.x,f.y);g.rotate(f.r);g.fillStyle=['#e6f9ff','#86c9ea','#3b80aa'][f.c];g.beginPath();g.moveTo(-f.s*.4,-f.s*.7);g.lineTo(f.s*.45,-f.s*.35);g.lineTo(f.s*.2,f.s*.8);g.lineTo(-f.s*.35,f.s*.3);g.fill();g.strokeStyle='#ffffffb0';g.lineWidth=1;g.stroke();g.restore()}}});
  await sleep(calm?burstAt*2200:burstAt*1000);if(calm)return;
  sfx.shatter();flash(p.x,p.y,'#a8e6ff',125*s,240);core(p.x,p.y,26*s,'#8fdcff',240,11);if(pw>1.25)ring(p.x,p.y,'#c8f0ff',150*s,420,9*s);mist(p,s);glitter(p,s)}
/* a row of crystals that breaks out of the ground from a to b, each one bigger than the last */
async function iceRow(a,b,pw=1,ms=230){if(calm)return;const d=Math.hypot(b.x-a.x,b.y-a.y),n=Math.max(4,Math.min(LITE?7:12,d/24|0)),K=[],ux=(b.x-a.x)/d,ux2=Math.max(-.6,Math.min(.6,ux)),T=ms/1000,end=T+.42;
  for(let i=0;i<n;i++){const u=(i+.5)/n;for(const o of LITE?[0]:[0,1]){const H=(26+44*u)*pw*R(.75,1.15)*(o?.6:1);K.push({x:a.x+(b.x-a.x)*u+R(-16,16),y:a.y+(b.y-a.y)*u+R(-3,14)+o*7,a:ux2*.7+R(-.3,.3),h:H,w:H*R(.24,.32),d:u*T})}}K.sort((p,q)=>p.y-q.y);
  add({n:n*2,max:end,draw(k,g){const t=k*end;for(const c of K){const u=(t-c.d)/.1;if(u<=0)continue;const e=u<1?1-(1-u)**3:1,f=Math.max(0,Math.min(1,(c.d+.4-t)/.2));if(!f)continue;g.save();g.globalAlpha=f;g.translate(c.x,c.y);g.rotate(c.a);crystal(g,c.w*e,c.h*e*(.75+.25*f));g.restore()}}});
  for(let i=1;i<4;i++)setTimeout(()=>{const x=a.x+(b.x-a.x)*i/4,y=a.y+(b.y-a.y)*i/4;mist({x,y,w:60,h:40},.6);sparkFall(x,y,5,'#9fe0ff',y+16,190)},ms*i/4);await sleep(ms)}
function mist(p,s){const L=[],w=p.w||100;for(let i=amount(9*s);i--;)L.push({x:p.x+R(-w,w)*.4,y:p.y+(p.h||100)*R(.1,.5),vx:R(-150,150)*s,vy:R(-30,10),s:R(50,86)*s,gr:1,life:R(.6,1.1),a:.32});puffs(L,MIST,{drag:2.6})}
/* ice dust that twinkles on its way down */
function glitter(p,s){const n=amount(26*s),L=[],gl=glowSprite('#bfefff');for(let i=0;i<n;i++)L.push({x:p.x+R(-1,1)*(p.w||100)*.8,y:p.y+R(-.6,.5)*(p.h||100),vx:R(-24,24),vy:R(12,52),h:R(0,6.28),l:R(.6,1.4),s:R(5,12)});
  add({n:n/2,max:1.4,draw(k,g,dt){const t=k*1.4;g.globalCompositeOperation='lighter';for(const q of L){const u=t/q.l;if(u>=1)continue;q.x+=q.vx*dt;q.y+=q.vy*dt;g.globalAlpha=(1-u)*(.5+.5*Math.sin(t*13+q.h));g.drawImage(gl,q.x-q.s/2,q.y-q.s/2,q.s,q.s)}}})}
/* a spear of ice in flight */
async function iceLance(a,b,o){const ms=calm?(o.ms||360)*2:o.ms||360,s=o.size||1,at=curve(a,b,o),tail=[];let last=0;
  add({n:10,max:ms/1000+.3,draw(k,g,dt){const t=k*this.max,T=ms/1000,q=at(Math.min(1,t/T)),z=at(Math.max(0,Math.min(1,t/T)-.03)),e=at(.03),ang=t/T>.03?Math.atan2(q.y-z.y,q.x-z.x):Math.atan2(e.y-a.y,e.x-a.x);
    g.globalCompositeOperation='lighter';if(t<T&&!calm&&t-last>.016){last=t;tail.push({x:q.x+R(-6,6),y:q.y+R(-6,6),b:t,s:R(20,40)*s,v:Math.random()*3|0})}
    for(const f of tail){const u=(t-f.b)/.3;if(u>=1)continue;const m=f.s*(1+u*.8);g.globalAlpha=(1-u)*.45;g.drawImage(puffTex(f.v,MIST[1]),f.x-m/2,f.y-m/2,m,m)}
    if(t>=T)return;if(!calm)ribbons(g,at,t/T,t,14*s,['#4fb8ec','#9fe4ff']);g.globalAlpha=.7;g.drawImage(glowSprite('#8fe4ff'),q.x-46*s,q.y-46*s,92*s,92*s);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.translate(q.x,q.y);g.rotate(ang+1.571);g.translate(0,34*s);crystal(g,18*s,72*s)}});await sleep(calm?ms/.45:ms)}

/* ---- LIGHTNING ---- */
/* a jagged line from a to b, split in halves again and again */
function jag(a,b,rough=.2){let P=[a,b],d=Math.hypot(b.x-a.x,b.y-a.y)*rough;const steps=d<8?3:5;for(let s=0;s<steps;s++){const Q=[P[0]];for(let i=1;i<P.length;i++){const u=P[i-1],v=P[i],l=Math.hypot(v.x-u.x,v.y-u.y)||1,o=R(-.5,.5)*d;Q.push({x:(u.x+v.x)/2-(v.y-u.y)/l*o,y:(u.y+v.y)/2+(v.x-u.x)/l*o},v)}P=Q;d*=.54}return P}
function strokeBolt(g,P,to,w,c,a){const n=Math.max(2,Math.ceil(P.length*to));g.beginPath();g.moveTo(P[0].x,P[0].y);for(let i=1;i<n;i++)g.lineTo(P[i].x,P[i].y);for(const[m,col,al]of[[7.5,c,.13],[3.2,c,.42],[1,'#ffffff',1]]){g.globalAlpha=a*al;g.strokeStyle=col;g.lineWidth=w*m;g.stroke()}}
function bolt(a,b,c='#7fe0ff',w=3){const ang=Math.atan2(b.y-a.y,b.x-a.x),d=Math.hypot(b.x-a.x,b.y-a.y),shapes=[];
  for(let s=calm?1:3;s--;){const P=jag(a,b),B=[];for(let i=calm||d<90?0:LITE?2:4;i--;){const q=P[R(.15,.8)*P.length|0],t=ang+R(.3,.95)*(i%2?1:-1),l=d*R(.14,.34);B.push(jag(q,{x:q.x+Math.cos(t)*l,y:q.y+Math.sin(t)*l},.24))}shapes.push({P,B})}
  /* it races to the target, then flares up again as it fades */
  add({n:6,max:calm?.5:.42,draw(k,g){const t=k*this.max,go=calm?1:Math.min(1,t/.05),S=shapes[(t/.075|0)%shapes.length],f=calm?1-k:(1-k)*(1-(t%.15)/.15*.55);g.globalCompositeOperation='lighter';g.lineCap=g.lineJoin='round';if(go===1)for(const q of S.B)strokeBolt(g,q,1,w*.45,c,f*.8);strokeBolt(g,S.P,go,w,c,f)}})}
/* small arcs that crawl along the edge of a card */
function crawl(p,ms=600,c='#7fe0ff',n=3){if(calm)return;const w=(p.w||100)/2,h=(p.h||130)/2,edge=t=>{const q=((t%4)+4)%4,u=q%1*2-1;return q<1?{x:p.x+u*w,y:p.y-h}:q<2?{x:p.x+w,y:p.y+u*h}:q<3?{x:p.x-u*w,y:p.y+h}:{x:p.x-w,y:p.y-u*h}};
  const A=Array.from({length:LITE?Math.min(2,n):n},()=>({at:R(0,4),v:R(1.6,3.2)*(Math.random()<.5?-1:1),b:-1}));add({n:6,max:ms/1000,draw(k,g){const t=k*ms/1000;g.globalCompositeOperation='lighter';g.lineJoin='round';for(const q of A){if(t-q.b>.055){q.b=t;const s=q.at+q.v*t,l=R(.35,.8);q.P=[];for(let i=0;i<=8;i++){const e=edge(s+l*i/8);q.P.push({x:e.x+R(-6,6),y:e.y+R(-6,6)})}}strokeBolt(g,q.P,1,1.5,c,(1-k)*.95)}}})}
/* the charge runs off over the ground beside the card, one jump after the other. It stays near the card, so no one takes it for a hit on a neighbour */
function groundJumps(p,s,c,n=3){if(calm)return;for(const d of n>2?[-1,1]:[Math.random()<.5?-1:1]){let q={x:p.x+d*(p.w||100)*.42,y:p.y+(p.h||130)*.44};for(let i=0;i<n;i++){const e={x:q.x+d*R(7,17)*s,y:p.y+(p.h||130)*R(.54,.68)},f=q;setTimeout(()=>{const P=jag(f,{x:(f.x+e.x)/2,y:Math.min(f.y,e.y)-R(12,26)*s},.2).concat(jag({x:(f.x+e.x)/2,y:Math.min(f.y,e.y)-R(12,26)*s},e,.2));add({n:2,max:.2,draw(k,g){g.globalCompositeOperation='lighter';g.lineJoin='round';strokeBolt(g,P,Math.min(1,k*4),1.9,c,1-k)}});flash(e.x,e.y,c,22*s,180);sparkFall(e.x,e.y,4,c,e.y+4,130)},50+i*85);q=e}}}
function stormHit(p,pw=1,c='#7fe0ff'){const s=sizeOf(p,pw);core(p.x,p.y,28*s,c,260,10);flash(p.x,p.y,c,115*s,280);scorch(p,s*.72,'#58c8ff',1300);sparkFall(p.x,p.y,24*pw,c,p.y+(p.h||130)*.52,330*s);crawl(p,460+260*pw,c,pw>1.2?4:3);groundJumps(p,s,c,pw>1.2?4:pw>.95?3:2);if(pw>1.25)ring(p.x,p.y,c,140*s,380,8*s);sfx.buzz()}

/* ---- HOLY LIGHT ---- */
const GOLD=['#fffdf0','#ffe28a','#ffc23a','#c9801a'];
/* the ground breaks open in branching cracks that glow gold and fade */
function goldCracks(x,y,s,ms=1900){s=Math.min(1.3,s*.86);const L=[],n=calm||LITE?6:9;for(let i=0;i<n;i++){const a=i/n*6.283+R(-.25,.25),l=R(58,104)*s,to=(q,b,d)=>({x:q.x+Math.cos(b)*d,y:q.y+Math.sin(b)*d*.5}),P=jag({x,y},to({x,y},a,l),.17);L.push({P,w:2.7,d:0});
    for(let j=calm||LITE?1:3;j--;){const q=R(.3,.8),v=P[q*(P.length-1)|0];L.push({P:jag(v,to(v,a+R(.4,.95)*(j%2?1:-1),l*R(.22,.45)),.2),w:1.5,d:q})}}
  add({n:14,max:ms/1000,draw(k,g){const t=k*ms/1000,f=k<.4?1:1-(k-.4)/.6,heat=Math.max(0,1-k*.9);g.lineCap=g.lineJoin='round';for(const pass of[0,1,2]){g.globalCompositeOperation=pass?'lighter':'source-over';for(const q of L){const go=calm?1:Math.min(1,(t-q.d*.11)/.13);if(go<=0)continue;const m=Math.max(2,Math.ceil(q.P.length*go));g.beginPath();g.moveTo(q.P[0].x,q.P[0].y);for(let i=1;i<m;i++)g.lineTo(q.P[i].x,q.P[i].y);
      g.globalAlpha=f*[.7,.3*heat,1][pass];g.strokeStyle=['#2a1604',GOLD[2],heat>.55?GOLD[0]:GOLD[1]][pass];g.lineWidth=q.w*s*[2.1,4.6,.85][pass];g.stroke()}}}})}
/* light that breaks loose and rises */
function lightMotes(p,s,n=26){n=amount(n*s);const L=[],gl=glowSprite(GOLD[2]);for(let i=0;i<n;i++)L.push({x:p.x+R(-1,1)*(p.w||100)*.6,y:p.y+R(-.1,.55)*(p.h||120),vy:R(-150,-46),h:R(0,6.28),d:R(0,.35),l:R(.6,1.2),s:R(2.2,4.6)});
  add({n:n/2,max:1.55,draw(k,g,dt){const t=k*1.55;g.globalCompositeOperation='lighter';for(const q of L){const u=(t-q.d)/q.l;if(u<0||u>=1)continue;q.y+=q.vy*dt;q.x+=Math.sin(t*4+q.h)*16*dt;const z=q.s*(1-u*.5);g.globalAlpha=(u<.15?u/.15:1-u)*(.75+.25*Math.sin(t*11+q.h));g.drawImage(gl,q.x-z*3,q.y-z*3,z*6,z*6);g.fillStyle='#fffdf0';g.beginPath();g.moveTo(q.x,q.y-z*1.7);g.lineTo(q.x+z*.45,q.y);g.lineTo(q.x,q.y+z*1.7);g.lineTo(q.x-z*.45,q.y);g.fill()}}})}
/* a wave that runs over the ground, seen from the side */
function groundWave(x,y,r,c,ms=430){add({n:1,max:ms/1000,draw(k,g){const u=1-(1-k)**2.4;g.translate(x,y);g.scale(1,.42);g.globalCompositeOperation='lighter';for(const[m,w,a]of[[1,9,.9],[.82,20,.28]]){g.globalAlpha=(1-k)*a;g.strokeStyle=m===1?'#fff3c8':c;g.lineWidth=w*(1-k)+1;g.beginPath();g.arc(0,0,r*u*m,0,7);g.stroke()}}})}
function holyHit(p,pw=1){const s=sizeOf(p,pw),h=p.h||120,y=p.y+h*.4;goldCracks(p.x,y,s);flash(p.x,p.y+h*.15,GOLD[2],120*s,340);groundWave(p.x,y,125*s,GOLD[2]);lightMotes(p,s);if(calm)return;
  core(p.x,p.y+h*.12,25*s,GOLD[2],290,8);needles(p.x,p.y+h*.1,12*pw,GOLD[1],s);const D=[];for(let i=amount(9*pw);i--;){const d=i%2?1:-1;D.push({x:p.x+d*R(4,30)*s,y:y+R(-6,8),vx:d*R(90,260)*s,vy:R(-50,-6),s:R(34,60)*s,gr:1,up:30,life:R(.5,.95),a:.34})}puffs(D,['#e9d9b4','#a8977c'],{dark:1,drag:3})}
/* a pillar of light from the sky; resolves when it reaches the ground */
async function pillar(p,pw=1){const s=sizeOf(p,pw),y=p.y+(p.h||120)*.4;beamTo({x:p.x,y:-24,w:p.w},{x:p.x,y,w:p.w},'holy',calm?500:330,pw*.95);runeCircle(p.x,y,58*s,GOLD[2],620,.4);await sleep(110)}
/* the sword itself, point at 0,0, h long; show 0..1 draws it in from the hilt */
function sword(g,h,show,glow){const w=h*.15,top=-h*.74,blade=(m,e)=>{const y1=top+(0-top)*show;g.beginPath();g.moveTo(-w*.5*m,top);g.lineTo(-w*.4*m,top+(y1-top)*.8);g.lineTo(0,y1+e);g.lineTo(w*.4*m,top+(y1-top)*.8);g.lineTo(w*.5*m,top);g.fill()},hilt=m=>{const q=w*.19*m;
    g.beginPath();g.moveTo(-w*1.55*m,top-w*.42);g.quadraticCurveTo(-w*.8,top-q*.7,0,top-q*1.1);g.quadraticCurveTo(w*.8,top-q*.7,w*1.55*m,top-w*.42);g.quadraticCurveTo(w*1.2,top+q*1.5,0,top+q*1.6);g.quadraticCurveTo(-w*1.2,top+q*1.5,-w*1.55*m,top-w*.42);g.fill();g.fillRect(-q*.8,-h*.93,q*1.6,h*.2);g.beginPath();g.arc(0,-h*.95,w*.27*m,0,7);g.fill()};
  const a=g.globalAlpha;g.globalCompositeOperation='lighter';g.globalAlpha=a*.55*glow;g.drawImage(glowSprite(GOLD[2]),-h*.36,-h*1.06,h*.72,h*1.16);g.fillStyle=GOLD[2];g.globalAlpha=a*.2;blade(2.1,h*.05);hilt(1.35);g.globalAlpha=a*.38;blade(1.45,h*.02);hilt(1.15);
  g.globalCompositeOperation='source-over';g.globalAlpha=a;const q=g.createLinearGradient(-w*.5,0,w*.5,0);q.addColorStop(0,'#ffd36a');q.addColorStop(.3,'#fffdf2');q.addColorStop(.5,'#ffeeb4');q.addColorStop(.52,'#fffef8');q.addColorStop(1,'#f0ab38');g.fillStyle=q;blade(1,0);g.fillStyle='#ffe59a';hilt(1);
  g.strokeStyle='#c07a18';g.lineWidth=1.1;g.lineCap='round';if(show>.95)for(let i=0;i<4;i++){g.save();g.translate(0,top+h*(.1+i*.115));g.scale(h/330,h/330);g.lineWidth=1.9;g.stroke(RUNES[(i*3+1)%8]);g.restore()}
  g.fillStyle='#ffffff';g.beginPath();g.arc(0,top,w*.17,0,7);g.fill();g.globalAlpha=a}
/* a giant sword of light forms over the target, plunges into the ground and dissolves; resolves on impact */
async function lightSwordFall(p,pw=1){const s=sizeOf(p,pw),y=p.y+(p.h||120)*.42,room=y-8,H=Math.min((p.h||120)*1.45*Math.sqrt(pw),Math.max(90,room*.86)),FORM=calm?.12:.25,FALL=calm?.02:.075,hit=FORM+FALL,end=hit+(calm?.6:.62),lift=calm?0:Math.min(74,H*.36,Math.max(26,room-H+12));
  if(!calm){const L=[];for(let i=amount(16*pw);i--;){const d=i%2?1:-1,o=R(50,120)*s,yy=y-lift-R(.1,.95)*H;L.push({x:p.x+d*o,y:yy,vx:-d*o*5,vy:R(-20,20),s:R(12,24)*s,gr:-.4,life:R(.17,.24),dl:R(0,.07),a:.8})}puffs(L,[GOLD[2],GOLD[1]],{drag:.6})}
  add({n:14,max:end,draw(k,g){const t=k*end,f=t<FORM?Math.min(1,t/(FORM*.5)):t>hit+.3?Math.max(0,1-(t-hit-.3)/(end-hit-.3)):1,show=Math.min(1,t/(FORM*.72)),e=t<FORM?1+.1*Math.sin(t/FORM*3.14):t<hit?1-((t-FORM)/FALL)**2:0;g.translate(p.x,y-lift*e+(t>=hit?5*s:0));
      if(!calm&&t>=FORM&&t<hit+.1){g.globalCompositeOperation='lighter';g.globalAlpha=.5*(t<hit?1:1-(t-hit)/.1);const q=g.createLinearGradient(0,-H-lift,0,0);q.addColorStop(0,'#ffc23a00');q.addColorStop(1,'#ffe9a8');g.fillStyle=q;g.fillRect(-H*.075,-H-lift,H*.15,H+lift)}
      if(t>=hit&&!calm)g.rotate(Math.sin((t-hit)*70)*.022*Math.exp(-(t-hit)*13));g.globalAlpha=f;sword(g,H,show,t<hit?.8:1)}});
  sfx.choir();await sleep(calm?hit*2200:hit*1000);sfx.smite();holyHit(p,pw);if(calm)return;if(pw>1.15)rays(p.x,y-H*.5,'#ffd76a',620,170*s);setTimeout(()=>lightMotes({x:p.x,y:y-H*.55,w:44*s,h:H*.8},s,16),300)}
/* an arrow of light with a twisting tail */
async function lightArrow(a,b,pw=1){const ms=230,at=curve(a,b,{arc:0});if(!calm)add({n:6,max:ms/1000,draw(k,g){g.globalCompositeOperation='lighter';ribbons(g,at,k,k*ms/1000,12*pw,[GOLD[2],GOLD[1]])}});await arrowFly(a,b,{ms,glow:'#ffd76a',el:'holy',s:.8+pw*.4})}

/* ---- BITE ---- */
const FANGS={beast:['#fff3d2','#ffb45e','#e0532a','#ff7a3a'],frost:['#f4fdff','#9fe0ff','#2f86c8','#58b8f5'],venom:['#fbffd8','#cfe85a','#5f8f1e','#a8d83a'],hell:['#ffe9a8','#ff7a2a','#a8140c','#ff3a14']};
const fangsOf=x=>FANGS[has(x,'chill')?'frost':has(x,'venom')?'venom':C[x.id].f==='hell'?'hell':'beast'];
/* long thin sparks that fly out from a point */
function needles(x,y,n,c,s=1){if(calm)return;n=amount(n);const L=Array.from({length:n},()=>{const a=R(0,6.283),v=R(180,520)*s;return{a,d:R(14,40)*s,v,l:R(.2,.42),s:R(9,24)*s}});add({n:n/2,max:.42,draw(k,g,dt){const t=k*.42;g.globalCompositeOperation='lighter';for(const q of L){const u=t/q.l;if(u>=1)continue;q.v*=Math.exp(-4*dt);q.d+=q.v*dt;g.save();g.translate(x,y);g.rotate(q.a);g.translate(q.d,0);g.globalAlpha=1-u*u;const l=q.s*(1-u*.5),w=l*.14;for(const[m,col]of[[1.7,c],[1,'#ffffff']]){g.fillStyle=col;g.beginPath();g.moveTo(l*m,0);g.lineTo(0,w*m);g.lineTo(-l*m,0);g.lineTo(0,-w*m);g.fill()}g.restore()}}})}
/* one fang, root at 0,0, point down; bend curves it inwards */
function fang(g,w,h,bend,c){const q=g.createLinearGradient(0,-h*.15,0,h);q.addColorStop(0,c[2]);q.addColorStop(.35,c[1]);q.addColorStop(1,c[0]);const path=m=>{g.beginPath();g.moveTo(0,-h*.16*m);g.bezierCurveTo(-w*.75*m,h*.05,-w*.6*m,h*.55,bend,h*m);g.bezierCurveTo(w*.6*m,h*.55,w*.75*m,h*.05,0,-h*.16*m)};
  g.globalCompositeOperation='lighter';g.globalAlpha*=.4;g.fillStyle=c[3];path(1.22);g.fill();g.globalAlpha/=.4;g.globalCompositeOperation='source-over';g.fillStyle=q;path(1);g.fill();g.strokeStyle='#ffffffa0';g.lineWidth=1;g.beginPath();g.moveTo(-w*.2,h*.08);g.quadraticCurveTo(-w*.26,h*.5,bend*.8,h*.86);g.stroke()}
/* upper and lower fangs: [place from the middle, length], the corner ones are the longest */
const JAW=[[[.13,.42],[.38,.5],[.64,.68],[.92,1.12]],[[.16,.5],[.48,.56],[.82,.86]]];
/* rows of glowing fangs open around a point and snap shut; resolves when they close */
async function jaws(x,y,s=1,c=FANGS.beast,pw=1){const OPEN=.17,SHUT=.055,end=.56,w=47*s,gape=50*s,glow=glowSprite(c[3]);
  add({n:14,max:end,draw(k,g){const t=k*end,o=t<OPEN?1-(1-t/OPEN)**3:t<OPEN+SHUT?1-((t-OPEN)/SHUT)**2:0,shut=t>=OPEN+SHUT,f=t<.06?t/.06:t>end-.17?(end-t)/.17:1,jit=shut&&!calm&&t<OPEN+SHUT+.09?R(-1.6,1.6)*s:0;g.translate(x+jit,y);g.globalAlpha=f*(.35+.3*(1-o));g.globalCompositeOperation='lighter';g.drawImage(glow,-w*1.7,-w*1.5,w*3.4,w*3);
    for(const d of[0,1]){g.save();g.scale(1,d?-1:1);for(const[q,l]of[...JAW[d]].reverse())for(const e of[-1,1]){const h=l*44*s*(.6+.4*Math.min(1,t/.08));g.save();g.globalAlpha=f;g.translate(e*q*w,-gape*(.42+.62*o)-q*q*7*s*(d?-.4:1)+(d?5*s:0));g.rotate(-e*q*.13*(1-o*.4));fang(g,(d?12:12.5)*s*(.8+l*.28),h,-e*q*4*s,c);g.restore()}g.restore()}}});
  await sleep((OPEN+SHUT)*(calm?2200:1000));sfx.snap();biteMarks(x,y,s,c);if(calm)return;
  flash(x,y,c[3],95*s*Math.sqrt(pw),230);const n=pw>1.15?10:7;core(x,y,15*s*pw,c[3],210,n);needles(x,y,18*pw,c[1],s*Math.sqrt(pw));if(pw>1.25)ring(x,y,c[3],105*s,360,7*s)}
/* where the fangs went in: marks that glow and fade */
function biteMarks(x,y,s,c){add({n:3,max:1.5,draw(k,g){g.translate(x,y);const f=k<.5?1:(1-k)*2;for(const d of[0,1])for(const[q,l]of JAW[d])for(const e of[-1,1]){const X=e*q*46*s,Y=(d?1:-1)*(15-q*q*9)*s,z=(2.2+l*3)*s;g.globalCompositeOperation='source-over';g.globalAlpha=f*.8;g.fillStyle='#1a0505';g.beginPath();g.ellipse(X,Y,z*.62,z*1.25,-e*q*.2*(d?-1:1),0,7);g.fill();g.globalCompositeOperation='lighter';g.globalAlpha=f*(1-k)*.9;g.drawImage(glowSprite(c[3]),X-z*1.6,Y-z*1.6,z*3.2,z*3.2)}}})}

/* ---- what a creature gathers before it strikes ---- */
function charge(p,el,pw=1){if(calm)return;if(el==='storm')return crawl(p,330,'#7fe0ff',3);const L=[],fire=el==='fire';for(let i=amount(11*pw);i--;){const a=R(0,6.28),d=R(.5,.95)*(p.w||100);L.push({x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d,vx:-Math.cos(a)*d*4.6,vy:-Math.sin(a)*d*4.6,s:R(20,34)*pw,gr:-.5,life:R(.2,.3),dl:R(0,.08),a:.6})}puffs(L,fire?FLAME.slice(1).reverse():MIST,{drag:.6})}
