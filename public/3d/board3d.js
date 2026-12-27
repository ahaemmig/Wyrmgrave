/* ---------- THE 3D BOARD ----------
   Three.js draws table, cards, light and shadows. The rules, the input and the effects canvas do not know about it:
   every creature keeps its element from the 2D board, unseen and placed exactly where the 3D card appears on the screen.
   Each frame reads where that element is (its animations move it) and puts the 3D card on the same spot of the screen.
   Phones and computers without WebGL keep the 2D board. */
const B3=(()=>{
const T=THREE,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k,ease=k=>1-(1-k)**3;
const PITCH=56*Math.PI/180,FOV=30,TILT=.17,REST=.115,HERO=.88,HH=1.2;
/* z of both rows and both heroes on the table */
const ZR=[1.24,-1.2],ZH=[2.52,-2.58],SIDE=4.75,FAR=-3.42,NEAR=4.6;
/* cards far from the camera stand up more, or they would look squashed; so they also lie higher */
const tiltAt=z=>clamp(TILT+(.4-z)*.119,TILT,.42),restAt=z=>REST+(Math.sin(tiltAt(z))-Math.sin(TILT))*.58;
const b={on:false,ready:false,want:true,ms:16,quality:2};
b.set=v=>{b.want=!!v;if(b.btn)b.btn.textContent=b.want?'2D':'3D';layout()};
let gl,scene,cam,rest,root,W=1,H=1,time=0,last=0,raf=0,wood,backT,glowT,hemi,key;
const objs=new Map(),fires=[],pool=[],shards=[],ground=new Map(),flyers=[];
const C3=c=>new T.Color(c);

/* ---------- textures ---------- */
const IMG={};
const img=src=>IMG[src]||(IMG[src]=new Promise(r=>{const m=new Image();m.onload=()=>r(m);m.onerror=()=>r(null);m.src=src}));
const tex=(c,o={})=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;Object.assign(t,o);return t};
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const svgImg=(s,col)=>img('data:image/svg+xml,'+encodeURIComponent(s.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128"').replaceAll('currentColor',col||'#ffd98a')));
const made={};
/* draws a texture once per key; pictures may arrive later */
function paint(k,w,h,f){if(made[k])return made[k];const c=canvas(w,h),t=made[k]=tex(c);Promise.resolve(f(c.getContext('2d'),c)).then(()=>{t.ok=t.needsUpdate=true});return t}
/* number on a coin, a shield or a heart */
const badge=(kind,n,cls)=>paint('b'+kind+n+cls,160,160,async g=>{const m=await svgImg({at:IC.aSt,df:IC.hSt,hp:IC.heart,ar:IC.arSt}[kind]);await document.fonts.load('800 90px "Alegreya Sans"').catch(()=>{});
  g.shadowColor='#000b';g.shadowBlur=9;g.shadowOffsetY=4;g.drawImage(m,10,8,140,140);g.shadowBlur=0;g.shadowOffsetY=0;g.font=`800 ${String(n).length>2?74:98}px "Alegreya Sans",sans-serif`;g.textAlign='center';g.textBaseline='alphabetic';g.lineJoin='round';g.lineWidth=15;g.strokeStyle='#0b0504';const y=kind==='hp'?108:112;g.strokeText(n,80,y);g.fillStyle={up:'#9dff94',dn:'#ffb0a0'}[cls]||'#fff';g.fillText(n,80,y)});
const kwTex=html=>{const L=html.split('<i>').slice(1).map(s=>s.split('</i>')[0]),n=L.length;const t=paint('k'+html,72*n,72,async g=>{for(let i=0;i<n;i++){const m=await svgImg(L[i]),x=72*i+36;g.fillStyle='#1c1210';g.strokeStyle='#d9a94f';g.lineWidth=5;g.beginPath();g.arc(x,36,31,0,7);g.fill();g.stroke();g.drawImage(m,x-21,15,42,42)}});t.n=n;return t};
const starTex=n=>{const t=paint('s'+n,80*n,84,async g=>{const m=await svgImg(IC.star);g.shadowColor='#000';g.shadowBlur=5;for(let i=0;i<n;i++)g.drawImage(m,80*i+3,5,74,74)});t.n=n;return t};
const twinTex=()=>paint('twin',128,128,async g=>{const m=await svgImg(IC.fuse,'#fff6dc'),q=g.createRadialGradient(46,40,4,64,64,60);q.addColorStop(0,'#f0bd55');q.addColorStop(1,'#7d4d12');g.fillStyle=q;g.strokeStyle='#2a1408';g.lineWidth=8;g.beginPath();g.arc(64,64,56,0,7);g.fill();g.stroke();g.drawImage(m,24,24,80,80)});
/* the picture of a creature, cut like on the 2D board. st: the inline style of its .pic */
const PH=.1;
function picTex(st,ratio,stone,tall){return paint('p'+st+ratio+stone+tall,320,Math.round(32*(ratio*10-1.85)),async(g,c)=>{const src=/url\("?([^")]+)/.exec(st.backgroundImage)?.[1],m=src&&await img(src);if(!m)return;const[px,py]=st.backgroundPosition.split(' ').map(parseFloat),z=parseFloat(st.backgroundSize)/100,w=c.width*z,h=w*m.naturalHeight/m.naturalWidth*tall;
  g.beginPath();g.roundRect(0,0,c.width,c.height,[154,154,28,28]);g.clip();g.fillStyle='#1a1113';g.fillRect(0,0,c.width,c.height);if(stone)g.filter='grayscale(1) contrast(1.2)';g.drawImage(m,(c.width-w)*px/100,(c.height-h)*py/100,w,h);g.filter='none';
  const q=g.createLinearGradient(0,0,0,60);q.addColorStop(0,'#000a');q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(0,0,c.width,60)})}
/* the frame, and the same shape filled and dark for the sides of the card */
const FRAMES={};
function frameTex(url){if(FRAMES[url])return FRAMES[url];const F=FRAMES[url]={};F.top=paint('f'+url,342,411,async g=>{const m=await img(url);m&&g.drawImage(m,0,0,342,411)});
  F.side=paint('fs'+url,342,411,async g=>{const m=await img(url);if(!m)return;g.drawImage(m,0,0,342,411);g.globalCompositeOperation='destination-over';g.fillStyle='#2a2422';g.beginPath();g.roundRect(34,31,274,350,[132,132,26,26]);g.fill();g.globalCompositeOperation='source-atop';g.fillStyle='#120c0bb0';g.fillRect(0,0,342,411)});return F}
/* a soft arch of light around a card */
const glowTex=()=>paint('glow',320,384,g=>{g.filter='blur(15px)';g.fillStyle='#fff';g.beginPath();g.roundRect(46,46,228,292,[110,110,34,34]);g.fill();g.fill();g.filter='blur(5px)';g.lineWidth=9;g.strokeStyle='#fff';g.stroke()});
const iceTex=()=>paint('ice',256,312,g=>{g.beginPath();g.roundRect(20,18,216,278,[104,104,24,24]);g.clip();const q=g.createLinearGradient(0,0,256,312);q.addColorStop(0,'#e9fcffd8');q.addColorStop(.4,'#7ccbe070');q.addColorStop(.62,'#d8f6ffb0');q.addColorStop(1,'#4fa3c080');g.fillStyle=q;g.fillRect(0,0,256,312);g.drawImage(rimeTex(),-40,-40,330,390)});

/* ---------- shapes ---------- */
/* flat copies of one picture on top of each other: with cut-out pixels they become a solid card with exactly the outline of its frame */
function stack(w,h,z0,z1,n,dark){const P=[],U=[],N=[],C=[],I=[];for(let i=0;i<n;i++){const k=n>1?i/(n-1):1,z=mix(z0,z1,k),s=1-(k>.8&&n>3?.012:0),c=mix(dark,1,k);for(const[x,y]of[[-1,-1],[1,-1],[1,1],[-1,1]]){P.push(x*w/2*s,y*h/2*s,z);U.push((x+1)/2,(y+1)/2);N.push(0,0,1);C.push(c,c,c)}const o=i*4;I.push(o,o+1,o+2,o,o+2,o+3)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);return g}
const GEO={};const geo=(k,f)=>GEO[k]||(GEO[k]=f());
const flat=(m,o={})=>new T.MeshBasicMaterial({map:m,transparent:true,depthWrite:false,toneMapped:false,...o});
const add3=(p,g,m,x=0,y=0,z=0)=>{const q=new T.Mesh(g,m);q.position.set(x,y,z);p.add(q);return q};

/* ---------- one card on the table ---------- */
function card(e,hero){const h=hero?HH:1.22,o={e,hero,h,w:hero?HERO:1,dirty:true,hop:0,vh:0,rx:0,rz:0,wx:0,wz:0,lift:0,born:time,p:V(),pp:null,g:new T.Group(),c:new T.Group(),mats:[],kids:{}};
  o.g.add(o.c);o.c.scale.setScalar(o.w);
  const std=(p)=>{const m=new T.MeshStandardMaterial(p);o.mats.push(m);return m};
  o.side=add3(o.c,geo('side'+h,()=>stack(1,h,0,.09,9,.35)),std({alphaTest:.5,vertexColors:true,roughness:.85,metalness:.15}));o.side.castShadow=o.side.receiveShadow=true;
  o.pic=add3(o.c,geo('pic'+h,()=>new T.PlaneGeometry(.84,h-.15)),std({alphaTest:.5,roughness:.8,metalness:0,envMapIntensity:.3,emissive:0xffffff,emissiveIntensity:.3}),0,-.003,PH);o.pic.receiveShadow=true;
  o.frm=add3(o.c,geo('frm'+h,()=>stack(.985,h*.988,.108,.15,4,.55)),std({alphaTest:.8,vertexColors:true,roughness:.42,metalness:.45,emissive:0xffffff,emissiveIntensity:.13,bumpScale:2.2}));o.frm.receiveShadow=true;
  /* the uppermost layer has soft edges, the ones below only give it thickness */
  o.top=add3(o.c,geo('top'+h,()=>new T.PlaneGeometry(.99,h*.99)),std({alphaTest:.02,transparent:true,depthWrite:false,roughness:.42,metalness:.45,emissive:0xffffff,emissiveIntensity:.13,bumpScale:2.2}),0,0,.152);o.top.receiveShadow=true;o.top.renderOrder=1;
  o.glow=add3(o.c,geo('glow'+h,()=>new T.PlaneGeometry(1.55,h*1.32)),flat(glowTex(),{blending:T.AdditiveBlending,opacity:0}),0,0,.02);
  for(const m of[o.side,o.frm,o.pic])m.material.alphaToCoverage=true;
  const s=hero?.47:.43,bt=(k,x,y,z=.2)=>{const q=add3(o.c,geo('q'+s,()=>new T.PlaneGeometry(s,s)),flat(null),x,y,z);q.rotation.x=.3;q.renderOrder=4;return o.kids[k]=q};
  if(hero){bt('hp',.42,-.4);bt('ar',.42,-.08).visible=false}else{bt('at',-.37,-.47);bt('df',.37,-.47)}
  o.mo=new MutationObserver(()=>{o.dirty=true});o.mo.observe(e,{attributes:true,attributeFilter:['class','data-k'],subtree:false});o.mo.observe(e,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['class','style']});
  root.add(o.g);return o}
/* a small picture on the card that is only made when it is needed */
function kid(o,k,on,f){let q=o.kids[k];if(!on){if(q)q.visible=false;return}if(!q){q=o.kids[k]=f();o.c.add(q)}q.visible=true;return q}
function look(o){o.dirty=false;const e=o.e,L=e.classList,q=s=>e.querySelector(s),setMap=(m,t)=>{if(m.map!==t){const n=!m.map;m.map=t;if(n)m.needsUpdate=true}};
  const st=q('.pic').style,fu=/url\("?([^")]+)/.exec(q('.frm').style.backgroundImage)?.[1];if(!fu)return;const F=frameTex(fu),P=picTex(Object.assign(Object.create({toString(){return st.backgroundImage+st.backgroundPosition+st.backgroundSize}}),{backgroundImage:st.backgroundImage,backgroundPosition:st.backgroundPosition,backgroundSize:st.backgroundSize}),o.h,L.contains('stone'),Math.round(o.h/(parseFloat(getComputedStyle(e).getPropertyValue('--hr'))||o.h)*25)/25);
  setMap(o.side.material,F.side);for(const{material:m}of[o.frm,o.top]){setMap(m,F.top);if(m.bumpMap!==F.top){m.bumpMap=m.emissiveMap=F.top;m.needsUpdate=true}}setMap(o.pic.material,P);if(o.pic.material.emissiveMap!==P){o.pic.material.emissiveMap=P;o.pic.material.needsUpdate=true}
  const num=(k,s)=>{const x=q(s);setMap(o.kids[k].material,badge(k,x.textContent,x.className))};
  if(o.hero){num('hp','.hp b');o.kids.ar.visible=L.contains('arm');if(L.contains('arm'))num('ar','.ar b')}else{num('at','.at b');num('df','.df b');
    const kh=q('.kw').innerHTML,t=kh&&kwTex(kh);const K=kid(o,'kw',!!kh,()=>{const m=new T.Mesh(geo('one',()=>new T.PlaneGeometry(1,1)),flat(t));m.position.set(0,-.535,.19);m.rotation.x=.3;m.renderOrder=3;return m});if(K){setMap(K.material,t);const z=Math.min(.21,.5/t.n);K.scale.set(z*t.n,z,1)}
    const rk=+e.dataset.k||1,S=kid(o,'st',rk>1,()=>{const m=new T.Mesh(geo('one',()=>new T.PlaneGeometry(1,1)),flat(starTex(rk)));m.rotation.x=.3;m.renderOrder=4;return m});if(S){setMap(S.material,starTex(rk));S.scale.set(.25*rk,.26,1);S.position.set(0,L.contains('twin')?-.36:.6,.22)}
    kid(o,'twin',L.contains('twin'),()=>{const m=new T.Mesh(geo('tw',()=>new T.PlaneGeometry(.31,.31)),flat(twinTex()));m.position.set(0,.63,.24);m.rotation.x=.3;m.renderOrder=5;return m});
    kid(o,'ice',L.contains('ice'),()=>frozen(o));kid(o,'ward',L.contains('ward'),()=>{const m=new T.Mesh(geo('dome',()=>new T.SphereGeometry(1,28,14,0,6.2832,0,1.5708).rotateX(Math.PI/2)),domeMat());m.scale.set(.66,.78,.42);m.position.z=.02;m.renderOrder=6;m.userData.t=time;return m})}
  o.dim=L.contains('zz')?.55:1;o.veil=L.contains('veil')?.55:1;o.rk=+e.dataset.k||1;
  const aim=$('#stage').classList.contains('aim');o.hue=L.contains('tgt')&&aim?(L.contains('mine')?'#3fc8ff':'#ff3d22'):L.contains('picked')?'#ffbe2a':L.contains('can')?'#35d95a':o.rk>2?'#ff9a2a':o.rk>1?'#ffd98a':null;o.glowA=L.contains('tgt')||L.contains('picked')||L.contains('can')?(L.contains('can')&&!L.contains('tgt')&&!L.contains('picked')?.48:.8):.4}
let iceMat,domeM;
function frozen(o){const g=new T.Group();g.userData.t=time;iceMat=iceMat||new T.MeshStandardMaterial({color:0xbfeaff,roughness:.12,metalness:.1,emissive:0x2f7fa8,emissiveIntensity:.45,transparent:true,opacity:.86});add3(g,geo('icep',()=>new T.PlaneGeometry(1,1.22)),flat(iceTex(),{opacity:.58}),0,0,.165);
  for(let i=0;i<13;i++){const a=i/13*6.283+R(-.15,.15),r=R(.1,.26),m=add3(g,geo('icec',()=>new T.ConeGeometry(.09,1,5).translate(0,.4,0)),iceMat,Math.cos(a)*.47,Math.sin(a)*.57,.02);m.scale.set(R(.7,1.3),r*1.6,R(.7,1.3));m.rotation.set(Math.PI/2-Math.sin(a)*.7,0,-Math.cos(a)*.7);m.castShadow=true}return g}
const domeMat=()=>domeM||(domeM=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:{value:0}},vertexShader:'varying vec3 n,v,p;void main(){p=position;n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);v=normalize(-q.xyz);gl_Position=projectionMatrix*q;}',fragmentShader:'varying vec3 n,v,p;uniform float t;void main(){float f=pow(1.-abs(dot(normalize(n),v)),2.2);float b=.5+.5*sin(p.y*9.+p.x*5.-t*2.4);vec3 c=mix(vec3(1.,.72,.28),vec3(1.,.95,.75),f);gl_FragColor=vec4(c*(f*1.05+.07+.07*b),1.);}'}));

/* ---------- screen and table ---------- */
const tmp=V(),tmp2=V(),ray=new T.Ray(),pl=new T.Plane(V(0,1,0),0);
/* a point of the screen, h above the table */
function spot(x,y,h,out=V()){tmp.set(x/W*2-1,1-y/H*2,.5).unproject(rest);ray.origin.copy(rest.position);ray.direction.copy(tmp).sub(rest.position).normalize();pl.constant=-h;return ray.intersectPlane(pl,out)||out.set(0,h,0)}
/* and back */
const px=(x,y,z)=>{tmp2.set(x,y,z).project(rest);return{x:(tmp2.x+1)/2*W,y:(1-tmp2.y)/2*H}};
/* the camera stands so that the enemy hero is at the top and your hero just above the hand */
function frameCamera(){const s=Math.sin(PITCH),c=Math.cos(PITCH),t=Math.tan(FOV*Math.PI/360),top=.9,bottom=1-2*(1-(LAY.cw*1.37+4)/H),z0=ZH[1]-.52,z1=ZH[0]+.5,a=n=>n*t/(n*t*c-s);
  let d=(z1-z0)/(a(bottom)-a(top)),tz=z1-a(bottom)*d;const need=(W/H>1.7?6.4:SIDE+.2)/(t*W/H);if(d<need){d=need;tz=z1-a(bottom)*d}
  b.target=V(0,0,tz);b.dist=d;b.base=V(0,s*d,tz+c*d);for(const q of[cam,rest]){q.aspect=W/H;q.fov=FOV;q.position.copy(b.base);q.lookAt(b.target);q.updateProjectionMatrix();q.updateMatrixWorld()}}
/* puts the unseen elements where the 3D things appear */
function place(){W=innerWidth;H=innerHeight;gl.setPixelRatio(Math.min(devicePixelRatio||1,[.8,1,1.5][b.quality]));gl.setSize(W,H,false);frameCamera();
  const size=(z,w,h)=>{const ry=tiltAt(z),y=restAt(z),dy=Math.sin(ry)*h/2,dz=Math.cos(ry)*h/2,l=px(-w/2,y,z),r=px(w/2,y,z),u=px(0,y+dy,z-dz),o=px(0,y-dy,z+dz);return{w:r.x-l.x,h:o.y-u.y,y:l.y}};
  b.tw=[];for(const s of[0,1]){const q=size(ZR[s],1,1.22),e=$('#row'+s),x=px(-SIDE+.3,REST,ZR[s]).x;e.style.cssText=`left:${x}px;width:${W-2*x}px;top:${q.y-q.h/2}px;height:${q.h}px;--tw:${q.w}px;--hr:${q.h/q.w}`;b.tw[s]=q.w;
    const h=size(ZH[s],HERO,HERO*HH),B=$('#bar'+s);B.style.cssText=`top:${h.y-h.h/2}px;height:${h.h}px;--hw:${h.w}px;--hr:${h.h/h.w};--fan:${px(-3.1,.5,ZH[1]).x}px`}
  LAY.tw=b.tw[0];const m=px(0,0,0);$('#mid').style.cssText=`top:${m.y-23}px;padding:0 ${Math.max(14,W-px(4.55,0,0).x)}px 0 ${px(-4.5,0,0).x}px`;
  const D=px(4.12,.1,2.02);$('#stage').style.setProperty('--dx',D.x+'px');$('#stage').style.setProperty('--dy',D.y+'px')}
function unplace(){for(const s of['#row0','#row1','#bar0','#bar1','#mid'])$(s).style.cssText=''}

/* ---------- the scene ---------- */
const TX=(u,o={})=>{const t=new T.TextureLoader().load(u);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;Object.assign(t,o);return t};
function flame(x,y,z,s,c1='#ff7a1a',seed=0,par=root){const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{t:{value:0},s:{value:seed},c:{value:C3(c1)},k:{value:C3(b.look?.core||'#fff2cb')},o:{value:b.look?.core?V(.35,.55,.8):V(.9,.35,.2)}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 u;uniform float t,s;uniform vec3 c,k,o;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){vec2 p=u*2.-1.;p.y=u.y;float T=t*1.5+s;float a=n(vec2(p.x*2.2+s,p.y*2.4-T*2.1))*.62+n(vec2(p.x*4.9,p.y*5.-T*3.4+s))*.38;p.x+=(a-.5)*.95*p.y;float w=.72*pow(1.-p.y,.72)*smoothstep(-.02,.16,p.y);float d=1.-abs(p.x)/max(w,.001);float f=clamp(d,0.,1.)*(1.-p.y)+(a-.55)*.75*step(0.,d);f=smoothstep(.02,.75,f);vec3 q=mix(c*o,c,smoothstep(0.,.45,f));q=mix(q,k,smoothstep(.45,1.,f));gl_FragColor=vec4(q*f*1.5,1.);
  #include <colorspace_fragment>
  }`});const g=geo('flame',()=>new T.PlaneGeometry(1,1.45).translate(0,.62,0)),q=add3(par,g,m,x,y,z);q.scale.setScalar(s);q.rotation.x=-.5;q.renderOrder=2;fires.push(q);return q}
function lamp(x,y,z,c,i,dist,flick=0){const l=new T.PointLight(c,i,dist,1.5);l.position.set(x,y,z);l.userData={i,flick,s:Math.random()*9};root.add(l);if(flick)fires.push(l);return l}
function env(){const s=new T.Scene(),p=(c,w,h,x,y,z,i)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:C3(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};s.background=C3('#0c0a0d');p('#ffb066',5,5,-7,3,1,5);p('#ff9850',4,4,7,3,1,3);p('#8fb0e0',9,3,0,8,-5,1.6);p('#ffe2b8',5,2,1,9,3,2.6);const g=new T.PMREMGenerator(gl),r=g.fromScene(s,.04).texture;g.dispose();return r}
async function build(){
  wood=TX('3d/wood.webp',{wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping});backT=TX('art/back.webp');
  const loader=new T.GLTFLoader();loader.register(p=>{p.textureLoader=new T.TextureLoader(p.options.manager);return{name:'plain-textures'}});
  b.gltf=f=>loader.loadAsync(f);const props=b.props=await loader.loadAsync('3d/props.glb');await Promise.all([img('art/back.webp'),document.fonts.load('800 90px "Alegreya Sans"').catch(()=>{})]);
  scene.environment=env();scene.environmentIntensity=.42;scene.fog=new T.Fog('#080506',15,27);scene.background=C3('#080506');
  hemi=new T.HemisphereLight('#a9b8dc','#2c2420',.9);root.add(hemi);
  key=new T.SpotLight('#dfe6ff',165,30,.62,.7,1.7);key.position.set(-4.6,9.6,-3.6);key.target.position.set(.4,0,.5);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.camera.near=5;key.shadow.camera.far=18;key.shadow.bias=-.0006;key.shadow.normalBias=.012;key.shadow.radius=3;root.add(key,key.target);
  /* table: the middle of the picture lies on the brass line, below it repeats mirrored under the hand */
  const plane=add3(root,new T.PlaneGeometry(SIDE*2,NEAR-FAR),b.tableM=new T.MeshStandardMaterial({normalScale:new T.Vector2(1.1,1.1),roughness:.8,metalness:.04}),0,0,(NEAR+FAR)/2);plane.rotation.x=-Math.PI/2;plane.receiveShadow=true;
  b.uv=q=>{const u=plane.geometry.attributes.uv,z=9.5*q,v=w=>1-(.5+w/z);for(let i=0;i<4;i++)u.setY(i,v(i<2?FAR:NEAR));u.needsUpdate=true};
  const beamM=b.beamM=new T.MeshStandardMaterial({map:wood,bumpMap:wood,bumpScale:3,color:0xb8a99c,roughness:.75,metalness:.05});
  const beam=(w,d,x,z)=>{const g=new T.BoxGeometry(w,.4,d,1,1,1),u=g.attributes.uv,p=g.attributes.position,n=g.attributes.normal,long=w>d;for(let i=0;i<u.count;i++){const a=long?p.getX(i):p.getZ(i),c=Math.abs(n.getY(i))>.5?(long?p.getZ(i):p.getX(i)):p.getY(i);u.setXY(i,a*.32+x,c*1.7+z)}const m=add3(root,g,beamM,x,.2,z);m.castShadow=m.receiveShadow=true};
  const bx=SIDE+.275,fz=FAR-.275,nz=NEAR+.275;beam(.55,NEAR-FAR+1.1,-bx,(NEAR+FAR)/2);beam(.55,NEAR-FAR+1.1,bx,(NEAR+FAR)/2);beam(bx*2,.55,0,fz);beam(bx*2,.55,0,nz);
  const brass=new T.MeshStandardMaterial({color:0x96703a,roughness:.36,metalness:.9,envMapIntensity:1.3});const rail=add3(root,new T.CylinderGeometry(.09,.09,SIDE*2,14).rotateZ(Math.PI/2).scale(1,.75,1),brass,0,.015,0);rail.castShadow=rail.receiveShadow=true;
  const knob=add3(root,new T.LatheGeometry([[0,.17],[.1,.163],[.19,.13],[.235,.075],[.25,.07],[.29,.075],[.32,.05],[.33,0]].reverse().map(p=>new T.Vector2(...p)),40),brass,0,0,0);knob.castShadow=true;knob.receiveShadow=true;
  /* the hall around it */
  const ft=TX('3d/table.webp',{wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping});ft.repeat.set(3,3);const floor=add3(root,new T.PlaneGeometry(46,34),b.floorM=new T.MeshStandardMaterial({map:ft,color:0x545456,roughness:.95}),0,-1.7,0);floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;
  const part=b.part=(n,x,y,z,s=1,ry=0,mx=1,par=root,from=props)=>{const o=from.scene.getObjectByName(n).clone(true);o.position.set(x,y,z);o.scale.set(s*mx,s,s);o.rotation.y=ry;o.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true}});par.add(o);return o};
  props.scene.traverse(m=>{if(m.isMesh&&m.material){m.material.envMapIntensity=1.5;if(m.material.name==='brazier')m.material.emissiveIntensity=2.2;if(m.material.name==='dragon')m.material.emissiveIntensity=2}});
  const stone=b.stoneM=new T.MeshStandardMaterial({map:TX('3d/table.webp'),color:0xb0a8a4,roughness:.9});stone.map.repeat.set(.24,.24);
  const block=(x,z,w,d,y)=>{const m=add3(root,new T.BoxGeometry(w,1.9,d),stone,x,y-.95,z);m.castShadow=m.receiveShadow=true};
  part('corner',-bx,0,fz);part('corner',bx,0,fz,1,-Math.PI/2);part('corner',bx,0,nz,1,Math.PI);part('corner',-bx,0,nz,1,Math.PI/2);
  for(const s of[-1,1]){block(s*6.08,-2.35,1.46,1.6,.02);block(s*6.02,.02,1.3,1.3,-.12)}
  b.lamps=[lamp(-5.75,1.75,.1,'#ff8c38',26,9,1),lamp(5.75,1.75,.1,'#ff8c38',18,9,1),lamp(-4.1,.95,2.75,'#ffb560',4.5,4.5,1)];
  for(let i=0;i<3;i++){const l=lamp(0,1,0,'#fff',0,8);l.userData={k:1,ms:1,pk:0};pool.push(l)}
  /* decks and the enemy's hand */
  const thin=new T.BoxGeometry(.66,.02,.88),sd=new T.MeshStandardMaterial({color:0xb9a27c,roughness:.8}),tp=new T.MeshStandardMaterial({map:backT,roughness:.55,metalness:.15,emissive:0xffffff,emissiveMap:backT,emissiveIntensity:.12});b.decks=[0,1].map(s=>{const m=new T.InstancedMesh(thin,[sd,sd,tp,sd,sd,sd],40),q=new T.Object3D();for(let i=0;i<40;i++){q.position.set(R(-.014,.014),.012+i*.021,R(-.014,.014));q.rotation.y=R(-.035,.035);q.updateMatrix();m.setMatrixAt(i,q.matrix)}m.position.set(4.12,0,s?-1.25:1.42);m.rotation.y=s?.09:-.08;m.castShadow=m.receiveShadow=true;m.frustumCulled=false;root.add(m);return m});
  b.cardM=[sd,sd,sd,sd,tp,sd];b.fan=Array.from({length:10},()=>{const m=add3(root,geo('held',()=>new T.BoxGeometry(.6,.8,.018)),b.cardM);m.castShadow=true;m.visible=false;m.userData.k=0;return m});
  /* sparks above the fires and dust in the light */
  const N=340,pos=new Float32Array(N*3),sd4=new Float32Array(N*4);for(let i=0;i<N;i++){const f=i<80,s=i%2?1:-1;pos.set(f?[s*6.02+R(-.3,.3),.8,R(-.3,.3)]:[R(-6,6),R(.3,4),R(-3.4,3.6)],i*3);sd4.set([Math.random(),R(.5,1.3),R(-1,1),f?1:0],i*4)}
  const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pos,3));pg.setAttribute('s',new T.BufferAttribute(sd4,4));b.dust=new T.Points(pg,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:{value:0},z:{value:1},m:{value:0},q:{value:1},ca:{value:C3('#ff731f')},cb:{value:C3('#e6bf8c')}},vertexShader:'attribute vec4 s;uniform float t,z,m,q;varying float a,f;void main(){vec3 p=position;float k=fract(t*.23*s.y+s.x);f=s.w;if(s.w>.5){p.y+=k*3.2;p.x+=sin(k*7.+s.x*20.)*.35*k+s.z*k*.9;p.z+=cos(k*5.+s.x*30.)*.3*k;a=(1.-k)*step(.05,k);}else if(m>1.5){float e=fract(t*.075*s.y+s.x);p.y=e*3.6;p.x+=sin(e*9.+s.x*40.)*.5;p.z+=cos(e*7.+s.x*20.)*.4;a=(1.-e)*smoothstep(0.,.08,e)*.8;}else if(m>.5){float e=fract(t*.085*s.y+s.x);p.y=4.4*(1.-e);p.x+=sin(t*.6+s.x*40.)*.35+e*1.5-.7;p.z+=e*.8-.4;a=.55*smoothstep(0.,.1,e)*smoothstep(1.,.9,e);}else{p.x+=sin(t*.12*s.y+s.x*40.)*.8;p.y+=sin(t*.17+s.x*60.)*.4;a=.16+.12*sin(t*.8+s.x*50.);}if(s.w<.5)a*=q;vec4 q=modelViewMatrix*vec4(p,1.);gl_PointSize=z*(s.w>.5?52.:34.)*s.y/-q.z;gl_Position=projectionMatrix*q;}',fragmentShader:'varying float a,f;uniform vec3 ca,cb;void main(){float d=length(gl_PointCoord-.5)*2.;float g=pow(max(0.,1.-d),2.);gl_FragColor=vec4(mix(cb,ca,f)*g*a*(1.+f*1.6),1.);}'}));b.dust.frustumCulled=false;root.add(b.dust);await b.theme(themeNow())}

/* ---------- the boards ---------- */
/* per board: colours of light, fire, wood and air, and what stands where. slots: [object, x, y, z, size, turn, own file] */
const FIRE='#ff7a1a',CANDLE=[-4.22,0,2.72,.95,.5];
const LOOKS={
 stone:{q:1360/2048,tone:'#b9c6c0',key:'#dfe6ff',lamp:'#ff8c38',beam:'#b8a99c',back:['dragon',1.02,.35],on:[['skull',-4.2,0,1.95,.95,.42],['chest',4.22,0,3.02,.92,-.32]],candle:CANDLE,small:['#ffb560',4.5],map:'3d/table'},
 skeleton:{tone:'#c3cdc4',key:'#e4ece6',keyI:170,sky:'#93b8b4',fire:'#2fdc8c',core:'#dcffe9',lamp:'#8ce6b8',lampI:.55,beam:'#8b8f86',fog:'#040706',back:['bones',1.08,.2,1],on:[['skull',-4.15,0,1.95,.95,.42],['skull',-3.62,0,2.55,.62,.9],['skull',4.12,0,2.92,1,-.5],['skull',4.5,0,3.35,.7,-1.1],['skull',3.72,0,3.3,.62,.3]],candle:CANDLE,small:['#6dffb8',3.6],air:'#8fe0b8',airI:.9},
 dragon:{tone:'#d6cdc6',key:'#f4e6dc',keyI:185,sky:'#b8aab0',lamp:'#ff9450',lampI:.9,beam:'#8a4f42',fog:'#0a0403',back:['dragon',1.02,.35],on:[['eggs',-4.12,0,2.42,1.1,.4,1],['chest',4.22,0,3.02,.92,-.32]],small:['#ff7a30',3.4],weather:2,air:'#ff7a2c',airN:120},
 dwarf:{tone:'#ddd8ce',key:'#eceaf0',keyI:180,lamp:'#ffb87a',lampI:.8,beam:'#9a9da6',metal:.55,back:['pillar',1.02,.12,1],on:[['anvil',-4.1,0,2.42,1.05,.45,1],['chest',4.22,0,3.02,.92,-.32]],small:['#ffa850',3.6],weather:2,air:'#ffb050',airN:60},
 elf:{tone:'#c6d0bd',key:'#eef4e6',keyI:178,sky:'#a4c4a8',fire:'#7ddc3c',core:'#fbffd8',lamp:'#cfe39a',lampI:.55,beam:'#8d8b62',fog:'#040804',back:['tree',.98,.25,1],on:[['runestone',-4.12,0,2.35,1.05,.45,1],['runestone',4.2,0,3.02,.9,-.5,1]],small:['#5cf0b0',3],air:'#c9ff6a',airI:2.6,airN:140},
 ice:{tone:'#c4cdd4',key:'#e6f1ff',keyI:170,sky:'#a8c8ee',fire:'#2f9cff',core:'#e2f7ff',lamp:'#86c8ff',lampI:.7,beam:'#a9c6dc',rough:.45,fog:'#050a12',back:['crystals',1.2,.3,1],on:[['crystals',-4.12,0,2.5,.68,.6,1],['crystals',4.24,0,3.02,.66,2.4,1]],small:['#66c0ff',3.4],weather:1,air:'#dcefff',airN:260},
 heaven:{tone:'#b7b1a6',key:'#f6f2f4',keyI:165,sky:'#d8d4e6',ground:'#6a5a48',fire:'#ffc04a',core:'#fffbe8',lamp:'#ffe2b4',lampI:.55,beam:'#f0e4d0',rough:.5,fog:'#2c2620',floor:'#8c857a',back:['wings',1.02,.18,1],on:[['column',-4.3,0,1.72,.72,.3,1],['column',4.24,0,3.0,.8,-.4,1]],candle:CANDLE,small:['#ffd68a',4],weather:2,air:'#ffe9b0',airI:.7,airN:110},
 hell:{tone:'#d4c4bc',key:'#ffcbb4',keyI:150,sky:'#b06a60',ground:'#401408',fire:'#ff3c10',lamp:'#ff6a3c',lampI:1,beam:'#5a3a36',fog:'#0c0202',floor:'#4a2a24',glow:1,back:['spikes',1.08,.1,1],on:[['skull',-4.2,0,1.95,.95,.42],['spikes',4.26,0,3.05,.5,.8,1]],candle:CANDLE,small:['#ff6a2c',4],weather:2,air:'#ff4a18',airN:200}};
b.looks=Object.keys(LOOKS);
/* which board belongs to this battle. In a duel both players get the same one, from the two heroes */
const OWN={harrow:'skeleton',threefold:'dragon',vharoth:'dragon',borgrim:'dwarf',korgan:'dwarf'};
function themeNow(){if(b.force)return b.force;const g=typeof G!=='undefined'&&G;if(g&&g.duel){const h=g.p.map(p=>p.hero||'').sort().join();let n=7;for(const c of h)n=(n*31+c.charCodeAt(0))>>>0;return b.looks[n%b.looks.length]}
  const f=FOES[g&&g.foe!=null?g.foe:Math.min(S.node||0,FOES.length-1)]||{},m=/board-(\w+)/.exec(f.board||'')?.[1];return OWN[f.id]||(LOOKS[m]?m:'stone')}
const LOADED={},wait=t=>new Promise((y,n)=>new T.TextureLoader().load(t,y,null,n));
/* the glow of coals and the like without its colour, so that fire can burn in any colour */
const GREY=new Map(),grey=t=>{if(!GREY.has(t)){const i=t.image,c=canvas(i.width,i.height),g=c.getContext('2d');g.filter='grayscale(1) brightness(1.9)';g.drawImage(i,0,0);const q=tex(c);q.flipY=t.flipY;q.channel=t.channel;GREY.set(t,q)}return GREY.get(t)};
function load(n){return LOADED[n]||(LOADED[n]=(async()=>{const L=LOOKS[n],u=L.map||'3d/boards/'+n,[m,k,e,own]=await Promise.all([wait(u+'.webp'),wait(u+'-n.webp'),L.glow?wait(u+'-e.webp'):null,L.map?null:b.gltf(u+'.glb')]);
  m.colorSpace=T.SRGBColorSpace;if(e)e.colorSpace=T.SRGBColorSpace;for(const t of[m,k,e])if(t){t.anisotropy=8;t.wrapT=T.MirroredRepeatWrapping;t.wrapS=T.MirroredRepeatWrapping}
  own?.scene.traverse(q=>{if(q.isMesh)q.material.envMapIntensity=1.3});return{m,k,e,own}})().catch(e=>{delete LOADED[n];throw e}))}
b.load=n=>load(n||themeNow()).catch(()=>{});
let deco=null;
b.theme=async n=>{if(b.next===n)return;b.next=n;let A;/* dark for a moment instead of showing the wrong board */const cs=$('#b3d').style,show3=()=>{cs.opacity=1};if(b.now){cs.opacity=0;setTimeout(show3,4000)}
  try{A=await load(n)}catch(e){console.warn('3D board:',n,e);if(b.now){if(b.next===n)show3();return}b.next=n='stone';A=await load(n)}if(b.next!==n)return;const L=b.look=LOOKS[n],old=b.now;b.now=n;
  const M=b.tableM;M.map=A.m;M.normalMap=A.k;M.color.set(L.tone);M.emissiveMap=A.e;M.emissive.set(A.e?'#ffffff':'#000000');M.emissiveIntensity=A.e?1.5:0;M.needsUpdate=true;b.uv(L.q||.75);
  b.beamM.color.set(L.beam);b.beamM.metalness=L.metal||.05;b.beamM.roughness=L.rough||.75;b.floorM.color.set(L.floor||'#545456');b.stoneM.color.set(L.floor||'#b0a8a4');
  key.color.set(L.key);key.intensity=L.keyI||165;b.sky=L.sky||'#b4c0da';b.lastTint=null;hemi.groundColor.set(L.ground||'#2c2420');scene.fog.color.set(L.fog||'#080506');scene.background.set(L.fog||'#080506');
  b.lamps[0].userData.i=26*(L.lampI||1);b.lamps[1].userData.i=18*(L.lampI||1);b.lamps[0].color.set(L.lamp);b.lamps[1].color.set(L.lamp);b.lamps[2].color.set(L.small[0]);b.lamps[2].userData.i=L.small[1];
  const D=b.dust.material.uniforms;D.m.value=L.weather||0;D.q.value=L.airI||1;D.ca.value.set(L.fire||'#ff731f');D.cb.value.set(L.air||'#e6bf8c');b.dust.geometry.setDrawRange(0,80+(L.airN||70));
  if(deco){root.remove(deco);for(let i=fires.length;i--;)if(fires[i].userData.deco){fires[i].material.dispose();fires.splice(i,1)}}
  deco=new T.Group();root.add(deco);const src=own=>own?A.own:b.props,fl=(...a)=>{flame(...a,deco).userData.deco=1},F=L.fire||FIRE;
  for(const s of[-1,1]){const[o,z,t,own]=L.back;b.part(o,s*6.08,.02,-2.35,z,-s*t,o==='dragon'?-s:s,deco,src(own));
    const B=b.part('brazier',s*6.02,-.12,.02,.98,s*.5,1,deco);if(L.core)B.traverse(m=>{if(m.isMesh&&m.material.emissiveMap){m.material=m.material.clone();m.material.emissiveMap=grey(m.material.emissiveMap);m.material.emissive=C3(F)}});
    fl(s*6.02,.78,-.02,1.05,F,s*3);fl(s*6.02+.14,.74,.1,.72,F,s*3+5)}
  for(const[o,x,y,z,k,t,own]of L.on)b.part(o,x,y,z,k,t,1,deco,src(own));
  if(L.candle){const[x,,z,k,t]=L.candle,ca=Math.cos(t)*k,sa=Math.sin(t)*k;b.part('candles',x,0,z,k,t,1,deco);for(const[a,y,c,i]of[[-.118,.505,-.056,1],[.132,.355,-.096,2],[.042,.235,.134,3],[.247,.165,.079,4]])fl(x+a*ca+c*sa,y*k-.01,z-a*sa+c*ca,.17,L.core?F:'#ffb04a',i*7)}
  /* the pictures of the board before are only needed again when it comes back */
  if(old&&old!==n&&LOADED[old])LOADED[old].then(q=>{for(const t of[q.m,q.k,q.e])t?.dispose()});
  if(b.on)b.step(0);show3()};

/* ---------- light, shake and zoom from the effects ---------- */
b.light=(x,y,c,r=130,ms=300)=>{if(!b.on)return;const l=pool.reduce((a,q)=>q.intensity<a.intensity?q:a);spot(x,y,.75,l.position);l.color.set(c);l.userData={k:0,ms:Math.max(160,ms*1.3),pk:clamp(r/130,.4,2.6)*15};l.intensity=l.userData.pk};
const view={z:1,gz:1,fx:0,fy:0,sh:0,punch:0};
b.focus=(x,y,z)=>{view.fx=x;view.fy=y;view.gz=calm?1:z};
function camera(dt){const m=calm?0:1;b.mx=mix(b.mx||0,(ptr.x/W-.5)*2,1-Math.exp(-dt*4));/* it moves sideways without turning: high things shift against the table, the table itself stays where the unseen elements are */const ox=clamp(b.mx,-1,1)*.5*m,u=ox*H/(2*b.dist*Math.tan(FOV*Math.PI/360));cam.position.copy(b.base);cam.position.x+=ox;cam.quaternion.copy(rest.quaternion);
  view.sh*=Math.exp(-dt*9);view.punch*=Math.exp(-dt*7);if(view.sh<.15)view.sh=0;view.z=mix(view.z,view.gz,1-Math.exp(-dt*7));const z=Math.max(1,view.z+view.punch),k=view.sh*.62,sx=Math.sin(time*71)*k,sy=Math.cos(time*83)*k,x=view.fx*(1-1/z)+sx-u,y=view.fy*(1-1/z)+sy;
  cam.setViewOffset(W,H,x,y,W/z,H/z);const f=cv.style;if(z>1.0005||k){f.transformOrigin='0 0';f.transform=`translate(${-(x+u)*z}px,${-y*z}px) scale(${z})`;b.moved=1}else if(b.moved){f.transform='';b.moved=0}}

/* ---------- a card breaks ---------- */
async function shatter(o){if(!o||calm)return;o.gone=true;const c=canvas(256,Math.round(256*o.h)),g=c.getContext('2d'),P=o.pic.material.map?.image,F=o.frm.material.map?.image;if(!P||!F)return;g.drawImage(P,.08*256,.095*256,.84*256,c.height-.15*256);g.drawImage(F,0,0,c.width,c.height);
  const nx=4,ny=5,pt=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)pt.push([(i+(i%nx?R(-.36,.36):0))/nx,(j+(j%ny?R(-.36,.36):0))/ny]);
  o.g.updateMatrixWorld(true);const M=o.c.matrixWorld,A={position:[],uv:[],c:[],v:[],q:[]},a=V();for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const k=j*(nx+1)+i,Q=[pt[k],pt[k+1],pt[k+nx+2],pt[k+nx+1]];for(const t of(i+j)%2?[[0,1,2],[0,2,3]]:[[0,1,3],[1,2,3]]){const w=t.map(q=>a.set((Q[q][0]-.5),(.5-Q[q][1])*o.h,.12).applyMatrix4(M).clone()),m=w[0].clone().add(w[1]).add(w[2]).divideScalar(3),cx=(Q[t[0]][0]+Q[t[1]][0]+Q[t[2]][0])/3-.5,cy=(Q[t[0]][1]+Q[t[1]][1]+Q[t[2]][1])/3-.5,vy=R(1.6,4.6),v=[cx*R(2,5)+R(-.5,.5),vy,cy*R(2,5)+R(-.5,.5)],land=(vy+Math.sqrt(vy*vy+2*11*Math.max(.02,m.y-.03)))/11,ax=V(R(-1,1),R(-.3,.3),R(-1,1)).normalize();
      for(let n=0;n<3;n++){A.position.push(w[n].x,w[n].y,w[n].z);A.uv.push(Q[t[n]][0],1-Q[t[n]][1]);A.c.push(m.x,m.y,m.z,land);A.v.push(...v);A.q.push(ax.x,ax.y,ax.z,Math.round(R(2,6))*Math.PI/land)}}}
  const G=new T.BufferGeometry();for(const[k,n]of[['position',3],['uv',2],['c',4],['v',3],['q',4]])G.setAttribute(k,new T.Float32BufferAttribute(A[k],n));
  const m=new T.Mesh(G,new T.ShaderMaterial({side:T.DoubleSide,transparent:true,uniforms:{t:{value:0},m:{value:tex(c)},f:{value:1}},vertexShader:'attribute vec4 c,q;attribute vec3 v;uniform float t;varying vec2 u;varying float l;vec3 rot(vec3 p,vec3 a,float r){return p*cos(r)+cross(a,p)*sin(r)+a*dot(a,p)*(1.-cos(r));}void main(){u=uv;float k=min(t,c.w);vec3 p=rot(position-c.xyz,normalize(q.xyz),q.w*k)+c.xyz+v*k;p.y-=5.5*k*k;p.y=max(p.y,.025+fract(c.x*31.)*.02);l=.55+.45*abs(cos(q.w*k));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
    fragmentShader:'uniform sampler2D m;uniform float f,t;varying vec2 u;varying float l;void main(){vec4 q=texture2D(m,u);if(q.a<.5)discard;vec3 c=q.rgb*l+vec3(1.,.35,.1)*max(0.,.5-t*1.6);gl_FragColor=vec4(gl_FrontFacing?c:c*.6+.03,f);\n#include <colorspace_fragment>\n}'}));m.frustumCulled=false;root.add(m);shards.push({m,t:0})}

/* ---------- cards that land ---------- */
/* everything on the table jumps a little when something heavy lands */
b.thump=(x,z,p,skip)=>{for(const o of objs.values()){if(o===skip||o.anim)continue;const d=Math.hypot(o.p.x-x,o.p.z-z),k=p*Math.exp(-d*.42);if(k<.05)continue;o.vh=Math.max(o.vh,k*1.5);o.wx+=(o.p.z-z)/(d+.4)*k*1.3;o.wz-=(o.p.x-x)/(d+.4)*k*1.3}};
/* light cards are quick, heavy ones hang in the air and then drop hard */
function fly(o,from,heavy,spin){return new Promise(done=>{const d=calm?180:mix(430,760,heavy);o.anim={t:0,d,from,heavy,spin,done};/* if nothing is drawn, for example after a switch to 2D, the game goes on all the same */const a=o.anim;setTimeout(()=>{if(o.anim===a){o.anim=null;done()}},d+1500)})}
function flying(o,to,dt){const a=o.anim;a.t+=dt*1000;const k=Math.min(1,a.t/a.d),rise=clamp(k/.5,0,1),drop=clamp((k-.7)/.3,0,1),top=mix(1.7,2.9,a.heavy),u=ease(rise),x=mix(a.from.x,to.x,u),y=mix(a.from.y,to.y,u),h=mix(a.from.h,top,Math.sin(rise*1.571))*(1-drop**(2+a.heavy*1.6))+restAt(spot(x,y,REST).z);
  spot(x,y,h,o.g.position);o.p.copy(o.g.position);const face=PITCH-1.5708+.02,t=drop**1.5;o.c.rotation.set(-1.5708+mix(-face,tiltAt(o.p.z),t)-Math.sin(rise*3.14)*.22,0,0);o.c.rotateY(a.spin*6.283*ease(clamp(k/.66,0,1)));o.c.rotateZ(Math.sin(rise*3.14)*.16*Math.sign(to.x-x||1));o.c.scale.setScalar(o.w*mix(a.from.s||1.25,1,ease(clamp(k/.7,0,1))));
  if(k>=1){o.anim=null;o.lift=0;o.pp=null;o.wx=-1.6*a.heavy;o.vh=.5+a.heavy*.5;o.squash=1;a.done()}}

/* ---------- every frame ---------- */
function follow(o,dt){const e=o.e,r=e.getBoundingClientRect();if(!r.width)return;const x=r.left+r.width/2,y=r.top+r.height/2;if(o.dirty)look(o);const s=getComputedStyle(e);
  if(o.anim){flying(o,{x,y},dt);o.g.visible=true}else{
    let sx=1,sy=1,rot=0,op=1,br=1;if(s.transform!=='none'){const m=/matrix\(([^)]+)/.exec(s.transform);if(m){const[a,d,c,f]=m[1].split(',').map(Number);sx=Math.hypot(a,d);sy=Math.hypot(c,f);rot=Math.atan2(d,a)}}
    if(s.opacity!=='1')op=+s.opacity;if(s.filter!=='none'){const m=/brightness\(([\d.]+)/.exec(s.filter);if(m)br=+m[1]}
    const L=e.classList,av=(sx+sy)/2,want=L.contains('picked')?.34:!o.hero&&hv===+e.dataset.t&&L.contains('can')&&!inp.drag?.12:0;o.lift=mix(o.lift,want,1-Math.exp(-dt*14));
    const up=clamp((av-1)*3.4,0,1.5)+o.lift;
    o.vh-=24*dt;o.hop+=o.vh*dt;if(o.hop<0){o.hop=0;o.vh=o.vh<-1.2?-o.vh*.28:0}
    spot(x,y,restAt(spot(x,y,REST).z)+up,o.g.position);o.g.position.y+=o.hop;
    /* it leans into the way it moves and swings back */
    const P=o.g.position,v=o.pp&&dt?[(P.x-o.pp.x)/dt,(P.z-o.pp.z)/dt]:[0,0];o.pp=(o.pp||V()).copy(P);const gx=calm?0:clamp(v[1]*.028,-.42,.42),gz=calm?0:clamp(-v[0]*.028,-.42,.42);
    for(let n=0;n<2;n++){const h=Math.min(dt,.05)/2;o.wx+=((gx-o.rx)*230-o.wx*17)*h;o.wz+=((gz-o.rz)*230-o.wz*17)*h;o.rx+=o.wx*h;o.rz+=o.wz*h}
    o.p.copy(P);o.c.rotation.set(-1.5708+tiltAt(P.z)+clamp(o.rx,-.6,.6),0,0);o.c.rotateY(clamp(-o.rz,-.6,.6));o.c.rotateZ(-rot);const q=o.w;if(o.squash){o.squash=Math.max(0,o.squash-dt*5.5)}const z=1+(o.squash||0)*.07;o.c.scale.set(q*z*(sx>1?1+(sx-1)*.55:sx),q*z*(sy>1?1+(sy-1)*.55:sy),q*(1-(o.squash||0)*.3));
    o.g.visible=op>.02&&!o.gone;const fade=op*(o.veil||1);if(fade!==o.fade){o.fade=fade;for(const m of o.mats){const t=fade<.99||m===o.top.material;if(m.transparent!==t){m.transparent=t;m.needsUpdate=true}m.opacity=fade}for(const k of Object.values(o.kids))if(k.material&&k.material.map)k.material.opacity=op}
    o.br=br}
  if(o.anim)o.br=1.5;
  const hot=clamp((o.br||1)-1,0,3),d=o.dim||1;o.pic.material.emissiveIntensity=.3*d+hot*.55;o.pic.material.color.setScalar(d*.8);o.frm.material.emissiveIntensity=o.top.material.emissiveIntensity=.13+hot*.3;
  const G=o.glow.material,ga=o.hue&&!o.anim?o.glowA*(.78+.14*Math.sin(time*3.2)):0;G.opacity=mix(G.opacity,ga*(o.fade??1),1-Math.exp(-dt*12));if(o.hue)G.color.set(o.hue);o.glow.visible=G.opacity>.01&&!!o.frm.material.map?.ok;
  if(o.kids.twin?.visible)o.kids.twin.scale.setScalar(1+.08*Math.sin(time*4.5));for(const k of['ice','ward']){const q=o.kids[k];if(q?.visible){if(q.userData.off)q.userData.t=time;q.userData.off=0;const u=ease(clamp((time-q.userData.t)/.3,0,1));k==='ice'?q.scale.set(1,1,Math.max(.01,u)):q.scale.set(.66*u+.001,.78*u+.001,.42*u+.001)}else if(q)q.userData.off=1}
  marks(o)}
/* cracks, scorch and frost that marks.js draws into the unseen card */
function marks(o){const L=o.e.getElementsByClassName('mk');if(!L.length){if(o.mk)o.mk.visible=false;return}if(!o.mk){const c=canvas(256,300);o.mk=add3(o.c,geo('mk'+o.h,()=>new T.PlaneGeometry(.93,o.h*.934)),flat(tex(c)),0,.004,.158);o.mk.renderOrder=2;o.mk.userData.c=c.getContext('2d')}
  o.mk.visible=true;const g=o.mk.userData.c;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,256,300);for(const c of L){g.globalAlpha=+getComputedStyle(c).opacity;g.globalCompositeOperation=c.classList.contains('lit')?'lighter':'source-over';g.drawImage(c,0,0,256,300)}g.globalAlpha=1;g.globalCompositeOperation='destination-in';g.beginPath();g.roundRect(0,0,256,300,[122,122,28,28]);g.fill();o.mk.material.map.needsUpdate=true}
/* the same for cracks that run over the table */
function floorMarks(){for(const s of[0,1])for(const c of $('#row'+s).children){if(!c.classList.contains('fl')||ground.has(c))continue;const r=c.getBoundingClientRect(),g=new T.PlaneGeometry(1,1,8,3),p=g.attributes.position,q=V();if(!r.width)continue;for(let i=0;i<p.count;i++){spot(r.left+(p.getX(i)+.5)*r.width,r.top+(.5-p.getY(i))*r.height,.012,q);p.setXYZ(i,q.x,q.y,q.z)}const m=add3(root,g,flat(tex(c),{blending:c.classList.contains('lit')?T.AdditiveBlending:T.NormalBlending}));m.frustumCulled=false;ground.set(c,{m,t:0})}
  for(const[c,q]of ground){if(!c.isConnected){root.remove(q.m);q.m.geometry.dispose();q.m.material.map.dispose();q.m.material.dispose();ground.delete(c);continue}if(q.t++<40)q.m.material.map.needsUpdate=true;q.m.material.opacity=+getComputedStyle(c).opacity}}
function drop(o){o.mo.disconnect();root.remove(o.g);for(const m of o.mats)m.dispose();if(o.mk){o.mk.material.map.dispose();o.mk.material.dispose()}}
function sync(){const live=new Set(toks.values());for(const s of[0,1]){const h=heroEl(s);if(h)live.add(h)}for(const[e,o]of objs)if(!live.has(e)){drop(o);objs.delete(e)}for(const e of live)if(!objs.has(e))objs.set(e,card(e,e.classList.contains('hero')))}
function table(dt){for(const s of[0,1]){const n=clamp(G.p[s].deck.length,0,40);b.decks[s].count=n;b.decks[s].visible=n>0}
  const n=$('#fan')?.childElementCount||0;b.fan.forEach((m,i)=>{const on=i<n,u=m.userData;u.k=mix(u.k,on?1:0,1-Math.exp(-dt*9));m.visible=u.k>.03;const c=i-(n-1)/2,w=Math.min(.34,1.9/Math.max(1,n));u.x=mix(u.x??c*w,c*w,1-Math.exp(-dt*9));m.position.set(-2.55+u.x,.42+i*.004-u.x*u.x*.05+(1-u.k)*1.6,ZH[1]-.06+i*.012);m.rotation.set(-.88,0,-u.x*.16);m.scale.setScalar(.6+.4*u.k)});
  if(b.lastTint!==$('#battle').style.getPropertyValue('--tint')){b.lastTint=$('#battle').style.getPropertyValue('--tint');hemi.color.set(b.sky).lerp(C3(b.lastTint||'#888'),.3)}
  for(const f of fires){if(f.isLight)f.intensity=f.userData.i*(.86+.1*Math.sin(time*9+f.userData.s)+.09*Math.sin(time*17.3+f.userData.s*2)+.05*Math.sin(time*31));else f.material.uniforms.t.value=time}
  for(const l of pool){const u=l.userData;if(l.intensity>0){u.k+=dt*1000/u.ms;l.intensity=u.k>=1?0:u.pk*(1-u.k)**1.6}}
  b.dust.material.uniforms.t.value=time;b.dust.material.uniforms.z.value=H/720*gl.getPixelRatio();if(domeM)domeM.uniforms.t.value=time;
  for(let i=shards.length;i--;){const s=shards[i];s.t+=dt;s.m.material.uniforms.t.value=s.t;s.m.material.uniforms.f.value=clamp((1.7-s.t)/.5,0,1);if(s.t>1.7){root.remove(s.m);s.m.geometry.dispose();s.m.material.uniforms.m.value.dispose();s.m.material.dispose();shards.splice(i,1)}}
  for(let i=flyers.length;i--;){const f=flyers[i];f.t+=dt/.26;const k=Math.min(1,f.t),u=k*k*(3-2*k),s=spot(mix(f.a.x,f.b.x,u),mix(f.a.y,f.b.y,u),.5+Math.sin(k*1.57)*3.4);f.m.position.copy(s);f.m.rotation.set(-1.57+u*(1.57-PITCH+.0),0,0);f.m.rotateY(u*1.45);f.m.rotateZ(-.3*u);if(k>=1){root.remove(f.m);flyers.splice(i,1)}}}
/* a card you drag tilts against the way it is moved */
let dvx=0,dvy=0,lx=0,ly=0,tilted=null;
function dragTilt(dt){const el=inp.drag&&inp.free&&sel?.k==='card'?hc.get(sel.u)?.firstChild:null;if(tilted&&tilted!==el){tilted.style.transform='';tilted=null}const vx=(ptr.x-lx)/Math.max(dt,.004),vy=(ptr.y-ly)/Math.max(dt,.004);lx=ptr.x;ly=ptr.y;const k=1-Math.exp(-dt*11);dvx=mix(dvx,vx,k);dvy=mix(dvy,vy,k);if(el&&!calm){tilted=el;el.style.transform=`perspective(700px) rotateX(${clamp(-dvy*.03,-38,38)+14}deg) rotateY(${clamp(dvx*.03,-38,38)}deg) scale(1.06)`}}
b.step=dt=>{if(!b.on||!G||!heroEl(0))return;time+=dt;sync();camera(dt);for(const o of objs.values())follow(o,dt);floorMarks();table(dt);dragTilt(dt);gl.render(scene,cam)};
/* slow graphics: draw fewer pixels, then smaller shadows */
let slow=0;function loop(t){raf=requestAnimationFrame(loop);if(b.hold||document.hidden||$('#app').dataset.v!=='battle'){last=t;return}const d=t-last;last=t;if(d<=0)return;if(d<400)b.ms+=(d-b.ms)*.05;b.step(Math.min(d,50)/1000);
  slow=b.ms>27&&time>4?slow+1:0;if(slow>90&&b.quality>0){b.quality--;slow=0;b.ms=16;if(!b.quality){key.shadow.mapSize.set(1024,1024);key.shadow.map?.dispose();key.shadow.map=null}place();render()}
  if((b.n=(b.n||0)+1)%30===0)$('#b3s').textContent=`3D test · ${Math.round(1000/b.ms)} frames per second${b.quality<2?` · reduced detail ${2-b.quality}`:''}`}

/* ---------- hooks into the 2D game ---------- */
const layout0=layout,syncRow0=syncRow,shake0=shake,flash0=flash,core0=core,num0=num,syncHand0=syncHand;
/* phones and tablets keep the 2D board; a touchscreen computer has a mouse as well */
const wide=()=>innerWidth>=900&&innerHeight>=520&&(matchMedia('(any-pointer:fine)').matches||!matchMedia('(pointer:coarse)').matches);
layout=()=>{const can=b.ready&&wide(),on=b.want&&can,A=$('#battle');A.classList.toggle('b3can',can);if(!on){if(b.on){b.on=false;A.classList.remove('b3');unplace();cv.style.transform=''}return layout0()}b.on=true;A.classList.add('b3');if(G&&A.classList.contains('on'))b.theme(themeNow());else b.load();const g=G;G=null;try{layout0()}finally{G=g}if(G&&A.classList.contains('on')&&heroEl(0)){place();render()}};
syncRow=s=>{if(!b.on||!b.tw)return syncRow0(s);LAY.tw=b.tw[s];syncRow0(s);LAY.tw=b.tw[0]};
/* a drawn card opens where the flying one from the deck arrives */
syncHand=()=>{const had=b.on?new Set(hc.keys()):null;syncHand0();if(had&&!calm)for(const[u,e]of hc)if(!had.has(u)&&had.size+1>=hc.size){const r=e.getBoundingClientRect();e.animate([{transform:'perspective(900px) rotateY(88deg) scale(.8)'},{transform:'none'}],{duration:240,delay:b.drew?210:0,fill:'backwards',easing:'ease-out'});b.drew=0}};
shake=(n=6)=>{if(!b.on)return shake0(n);if(calm)return;view.sh=Math.max(view.sh,Math.min(22,n*1.15));if(n>=9){if(view.gz===1&&view.z<1.01){view.fx=W/2;view.fy=H*.42}view.punch=Math.max(view.punch,Math.min(.05,n*.0026))}};
flash=(x,y,c,r,ms)=>{flash0(x,y,c,r,ms);b.light(x,y,c,r,ms)};
core=(x,y,r,c,ms,n)=>{core0(x,y,r,c,ms,n);b.light(x,y,c,r*2.4,ms)};
/* a hit pushes the card down and back */
num=(t,n,kind)=>{num0(t,n,kind);if(!b.on||kind!=='hit')return;const o=objs.get(elOf(t));if(!o)return;const s=sideOf(G,t)===0?1:-1,k=Math.min(1.6,.5+n*.13);o.wx+=s*5.5*k;o.wz+=R(-2.6,2.6)*k;o.vh=1.1*k;const q=o.p;b.thump(q.x,q.z,k*.55,o)};
const FX0={...FX};
FX.reveal=async(s,c)=>{if(b.on&&s===0){const e=hc.get(c.u);if(e){const r=e.getBoundingClientRect();b.from={x:r.left+r.width/2,y:r.top+r.height/2}}}else b.from=null;return FX0.reveal(s,c)};
FX.arrive=async(s,x)=>{if(!b.on)return FX0.arrive(s,x);const old=toks.has(x.u);syncRow(s);const e=toks.get(x.u),c=C[x.id];if(!e)return;sync();const o=objs.get(e),leg=(c.r||1)===3,heavy=clamp((c.c-1)/6+(leg?.25:0),0,1),big=c.c>=6,own=s===0&&b.from,to=mid(e);
  const from=own?{...b.from,h:4.6,s:1.35}:b.fromFoe?{...b.fromFoe}:s?{x:W/2,y:H*.42,h:4.4,s:1.5}:{x:to.x,y:to.y-60,h:3,s:1.1};if(old)from.h=3;b.from=null;o.g.visible=false;sfx.whoosh();
  await fly(o,from,heavy,heavy>.55&&!calm?1:0);const p=mid(e),el=FE[c.f];
  if(c.f==='slime'){sfx.splat();burst(p.x,p.y+p.h*.35,base(x.id)==='acid'?'acid':'goo',c.c>5?34:14,c.c>5?1.4:.8);o.squash=2.4}else{big?sfx.heavy():sfx.hit();burst(p.x,p.y+p.h*.4,'dust',big?38:16,big?1.6:.95);if(c.f!=='goblin')burst(p.x,p.y,el,big?30:12,big?1.3:.8)}
  ring(p.x,p.y+p.h*.2,EL[el][0],p.w*(big?1.9:1.2),420);b.light(p.x,p.y,EL[el][0],big?260:130,420);shake(big?15:c.c>=4?8:3);b.thump(o.p.x,o.p.z,.35+heavy*1.5,o);
  if(c.f==='dragon'||id0(x.id)){sfx.roar();flash(p.x,p.y,EL[c.fx==='frost'?'frost':'fire'][0],240,420)}await sleep(170)};
/* the camera moves in on strong attacks, and the hit stands still for a moment */
FX.attack=async(x,t,strike)=>{const e=toks.get(x.u);if(!b.on||!e||calm)return FX0.attack(x,t,strike);const pw=might(x),strong=x.a>=5||(C[x.id].r||1)===3,a=mid(e),q=at(t);if(strong)b.focus((a.x+q.x*2)/3,(a.y+q.y*2)/3,1.05+Math.min(.07,pw*.035));
  try{await FX0.attack(x,t,async()=>{if(strong){const A=document.getAnimations().filter(n=>n.playState==='running'&&!(n instanceof CSSAnimation));A.forEach(n=>n.pause());view.punch=.045;await sleep(65);A.forEach(n=>{try{n.play()}catch{}})}b.focus(view.fx,view.fy,1);await strike()})}finally{b.focus(view.fx,view.fy,1)}};
FX.die=async D=>{if(b.on)for(const d of D)shatter(objs.get(toks.get(d.x.u)));return FX0.die(D)};
FX.draw=async(s,c)=>{if(b.on&&s===0&&!calm){const m=new T.Mesh(geo('held',()=>new T.BoxGeometry(.6,.8,.018)),b.cardM);m.castShadow=true;root.add(m);const n=G.p[0].hand.length;flyers.push({m,t:0,a:px(4.12,.4,1.42),b:{x:Math.min(W-80,W/2+n*LAY.cw*.42),y:H-LAY.cw*.9}});b.drew=1}return FX0.draw(s,c)};
FX.over=async r=>{if(b.on){const h=heroEl(r==='win'?1:0),p=mid(h);b.focus(p.x,p.y,1.16);setTimeout(()=>b.on&&shatter(objs.get(h)),calm?0:760);setTimeout(()=>b.focus(p.x,p.y,1),1900)}return FX0.over(r)};
FX.fused=async(s,q,r)=>{const z=FX0.fused(s,q,r);if(b.on){const o=objs.get(toks.get(q.u));if(o){o.vh=3.2;setTimeout(()=>b.thump(o.p.x,o.p.z,.8,o),260)}}return z};

/* ---------- start ---------- */
async function init(){const A=$('#battle'),c=canvas(1,1);c.id='b3d';const s=document.createElement('div');s.id='b3s';const t=document.createElement('button');t.className='ico';t.id='b3t';t.textContent='2D';t.setAttribute('aria-label','Switch between the 3D board and the 2D board');A.insertBefore(c,$('#stage'));A.append(s);
  try{gl=new T.WebGLRenderer({canvas:c,antialias:true,powerPreference:'high-performance'})}catch{b.failed='no WebGL';return}
  gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=1.05;gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap;scene=new T.Scene();root=new T.Group();scene.add(root);cam=new T.PerspectiveCamera(FOV,1.6,.5,60);rest=cam.clone();b.gl=gl;b.scene=scene;b.objs=objs;b.cam=()=>cam;b.px=px;
  c.addEventListener('webglcontextlost',e=>{e.preventDefault();b.want=false;layout()});
  try{await build()}catch(e){b.failed=String(e);console.warn('3D board:',e);return}
  b.ready=true;$('#battle .corner').prepend(t);b.btn=t;t.textContent=b.want?'2D':'3D';t.onclick=()=>b.set(!b.want);layout();if(!b.manual)raf=requestAnimationFrame(loop);
  /* the first card would stutter otherwise */
  try{await gl.compileAsync(scene,cam)}catch{}}
b.init=init;return b})();
B3.init();
