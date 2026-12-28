/* ---------- THE OPENING FILM ----------
   One minute, drawn live from the game's own paintings and cut to the title music. A painting is no flat picture here:
   art/film holds a depth map for it (…-z), cut-out masks (…-m) and what lies behind the cut parts (…-bg, …-un), so a
   camera can move into it. Everything follows one number, the film time in seconds: Film.at(31) shows second 31.
   Six of the seven shots also exist as film clips (art/film/reel.mp4, cut by tools/film-reel.py). They are shown when the
   screen is wide and the file arrives in time; otherwise the same shots are drawn. The last shot is always drawn.
   It opens every new campaign. Film.play(now): resolves when it is over; now leaves out the start card. */
const Film=(()=>{
const BAR=48/17,END=60.6;                       // the music has 85 beats a minute, every cut falls on a bar
const CUT=[0,3,6,9,12,16,19].map(n=>n*BAR);
const STILL=[6.6,15.9,24.4,32.6,43.8,51.9,60.4],HOLD=[...CUT.slice(1),END];   // calm mode: one picture for each part

/* ---- small tools ---- */
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,k)=>a+(b-a)*k,sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const io=x=>x*x*x*(x*(x*6-15)+10),out=x=>1-(1-x)**3,rush=x=>x*x*x,soft=x=>x*x*(3-2*x)*.75+x*.25,back=x=>1+2.2*(x-1)**3+1.2*(x-1)**2,line=x=>x;
/* the value at time t between keys [time, value or list, way of getting there] */
const K=(t,a)=>{let i=0;while(i<a.length-1&&t>=a[i+1][0])i++;const p=a[i],q=a[i+1];if(!q||t<=p[0])return p[1];const k=(q[2]||io)((t-p[0])/(q[0]-p[0]));return Array.isArray(p[1])?p[1].map((v,j)=>mix(v,q[1][j],k)):mix(p[1],q[1],k)};
const wob=(t,s=0)=>Math.sin(t*1.7+s)*.5+Math.sin(t*2.9+s*2.3)*.3+Math.sin(t*5.3+s*4.1)*.2;
const hit=(t,t0,len)=>t<t0||t>t0+len?0:(1-(t-t0)/len)**2;               // a blow that dies away
const rnd=i=>{const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)};

/* ---- the drawing programs ---- */
const HEAD='precision highp float;uniform sampler2D uN;uniform float uT;vec4 n4(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return texture2D(uN,(i+f+.5)/256.);}float fbm(vec2 p){return .5*n4(p).x+.25*n4(p*2.03+17.).y+.15*n4(p*4.1+31.).z+.1*n4(p*8.2+7.).w;}vec3 fire(float h){return h<=0.?vec3(0):vec3(1.5*pow(h,.75),.98*pow(h,2.),.62*pow(h,4.6));}\n';
/* the camera: q pixel of the painting, iz one over its distance; uC middle and half size of the view, uM camera and way in, uV vanishing point */
const CAM='uniform vec4 uC;uniform vec3 uM;uniform vec2 uV,uRo;vec4 cam(vec2 q,float iz){float Z=1./iz,w=Z-uM.z;vec2 p=((q-uV)*Z-uM.xy)/w+uV,n=(p-uC.xy)/uC.zw;float a=uC.z/uC.w;n=vec2(n.x*uRo.y-n.y*uRo.x/a,n.y*uRo.y+n.x*uRo.x*a);return vec4(n.x*w,-n.y*w,w-.06,w);}\n';
const QUAD='attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=vec4(a,0.,1.);}';
const SH={
/* a painting on a fine net, pushed in and out by its depth map */
pic:['attribute vec2 a;uniform sampler2D uD;uniform vec4 uDt,uB1,uB1b,uB2,uB2b;uniform vec2 uS,uZ;varying vec2 vP;varying float vZ;varying vec2 vS;'+CAM+
`vec2 bone(vec2 p,vec4 e,vec4 m){vec2 q=(p-e.xy)/e.zw;float w=smoothstep(1.,.1,length(q));vec2 r=p-m.xy;float s=sin(m.z*w),c=cos(m.z*w);return m.xy+vec2(r.x*c-r.y*s,(r.x*s+r.y*c)*mix(1.,m.w,w));}
void main(){vec2 p=a*uS;vP=p;float d=texture2D(uD,uDt.xy+clamp(a,.002,.998)*uDt.zw).r,iz=mix(uZ.x,uZ.y,d);p=bone(bone(p,uB1,uB1b),uB2,uB2b);gl_Position=cam(p,iz);vZ=1./iz;vS=gl_Position.xy/gl_Position.w;}`,
HEAD+`uniform sampler2D uI,uK;uniform vec4 uR,uFe,uKc,uClip,uFog,uL[8];uniform vec3 uLc[8],uTint;uniform vec2 uIs;uniform float uA,uG,uSat,uFire,uSoft,uEye,uEyeG,uGlow,uCon;varying vec2 vP;varying float vZ;varying vec2 vS;
vec4 cr(vec2 u){if(uSoft>0.)return texture2D(uI,u,uSoft);vec2 p=u*uIs,c=floor(p-.5)+.5,f=p-c,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2,o=w2/w,a=(c-1.)/uIs,b=(c+2.)/uIs,m=(c+o)/uIs;
 vec4 r=texture2D(uI,vec2(m.x,a.y))*w.x*w0.y+texture2D(uI,vec2(a.x,m.y))*w0.x*w.y+texture2D(uI,m)*w.x*w.y+texture2D(uI,vec2(b.x,m.y))*w3.x*w.y+texture2D(uI,vec2(m.x,b.y))*w.x*w3.y;return clamp(r/(w.x*w0.y+w0.x*w.y+w.x*w.y+w3.x*w.y+w.x*w3.y),0.,1.);}
float lid(vec2 c,vec2 r,float an,out float in_){vec2 q=vP-c;float s=sin(an),k=cos(an);q=vec2(q.x*k+q.y*s,-q.x*s+q.y*k)/r;in_=smoothstep(1.,.72,length(q));return smoothstep(uEye*1.05,uEye*1.05-.28,abs(q.y)+.12*q.x*q.x);}
void main(){vec2 u=(vP-uR.xy)/uR.zw;float a=uA;vec2 g=(vP-uR.xy),h=uR.xy+uR.zw-vP;a*=smoothstep(0.,1.,min(min(g.x/uFe.x,g.y/uFe.y),min(h.x/uFe.z,h.y/uFe.w)));if(a<=0.)discard;u=abs(u);u=1.-abs(1.-u);
 vec2 e=vec2(vS.x-uClip.x-uClip.z*vS.y,uClip.y+uClip.z*vS.y-vS.x);float ed=min(e.x,e.y)/uClip.w;if(ed<=0.)discard;
 if(uKc.w<.5){a*=dot(uKc.rgb,texture2D(uK,u).rgb);if(a<.004)discard;}vec4 c4=cr(u);a*=c4.a;if(a<.004)discard;vec3 c=c4.rgb/max(c4.a,.01);
 float l=dot(c,vec3(.3,.55,.15)),em=smoothstep(.10,.42,c.r-max(c.b,c.g*.8))*smoothstep(.28,.62,c.r)*smoothstep(-.03,.08,c.g-c.b);vec3 src=c;
 c=mix(vec3(l),c,uSat)*uTint;if(uFire<1.)c=mix(c,vec3(l*.34)*uTint,em*(1.-uFire));c=mix(c,c*c*(3.-2.*c),uCon);vec3 li=vec3(0);
 for(int i=0;i<8;i++){float d=length((vP-uL[i].xy)*vec2(1.,1.25))/uL[i].z;li+=uLc[i]*uL[i].w/(1.+d*d*6.)*smoothstep(1.6,.2,d);}
 vec3 o=c*uG+(c*1.15+.012)*li*(1.-.8*smoothstep(.38,.8,l));if(uFire>=1.)o+=src*em*(uFire-1.)+src*em*uGlow*(1.-min(uG,1.));
 if(uEye>=0.){float i1,i2,k1=lid(vec2(889.,344.),vec2(19.,15.),.72,i1),k2=lid(vec2(1001.,337.),vec2(34.,19.),-.42,i2),in_=max(i1,i2),op=max(i1*k1,i2*k2);o=mix(o,vec3(l*.07)*uG,in_*(1.-op));o+=src*(em*op+.0)*uEyeG;}
 float fg=1.-exp(-vZ*uFog.w);o=mix(o,uFog.rgb,fg);
 float br=smoothstep(2.6,.6,ed)*step(uClip.w,.5);o=mix(o,vec3(.78,.55,.25)*(.35+.65*uG),br*.85);a*=smoothstep(0.,.5,ed);
 gl_FragColor=vec4(o*a,a);}`],
/* one flat thing standing in the world: a card, a rib, a king */
spr:['attribute vec2 a;uniform vec4 uP;uniform vec3 uO;uniform float uTu;varying vec2 v;varying float vZ;'+CAM+
`void main(){v=a*.5+.5;vec2 o=a*.5*uP.zw;float s=sin(uO.z),c=cos(uO.z);o=vec2(o.x*c-o.y*s,o.x*s+o.y*c);float iz=1./uO.x,z=uO.x+o.x*sin(uTu)*uO.x/900.;vec2 q=uP.xy+vec2(o.x*cos(uTu),o.y);vec2 W=(uP.xy-uV)*uO.x+vec2(o.x*cos(uTu),o.y)*uO.x;gl_Position=cam(W/z+uV,1./z);vZ=uO.x;}`,
HEAD+`uniform sampler2D uI;uniform vec4 uAt,uFog;uniform vec3 uTint;uniform float uA,uG,uSoft,uGlow,uFront,uSat,uBot;varying vec2 v;varying float vZ;
void main(){vec2 u=v;if(uFront<0.)u.x=1.-u.x;vec4 c=texture2D(uI,uAt.xy+u*uAt.zw,uSoft);float a=c.a*uA*smoothstep(0.,uBot+.0001,1.-v.y);float l=dot(c.rgb,vec3(.3,.55,.15));vec3 o=mix(vec3(l),c.rgb,uSat)*uTint*uG+uGlow*c.a*(vec3(1.,.72,.34)*.35+c.rgb*1.3);
 o=mix(o,uFog.rgb*c.a,1.-exp(-vZ*uFog.w));gl_FragColor=vec4(o*uA*(c.a>0.?a/(c.a*uA):0.),a*(1.-min(uGlow*.35,.8)));}`],
/* ash, snow and sparks: a box full of them drifting through the world, or one burst */
dot:['attribute vec4 a;attribute vec2 b;uniform vec4 uBx,uBs,uVe,uCo,uSi;uniform vec3 uZr;uniform float uT,uBu;varying vec2 v;varying vec4 vC;varying float vE;'+CAM+
`void main(){float z=mix(uZr.x,uZr.y,a.z),iz=1./z,k;vec2 p,ve;vec2 r2=fract(a.yx*7.31+a.zw*3.7);
 if(uBu>=0.){float an=a.x*6.2832,sp=uVe.z*(.15+.85*a.y*a.y),e=(1.-exp(-uVe.w*uBu))/uVe.w;ve=vec2(cos(an),sin(an))*sp*exp(-uVe.w*uBu)+vec2(uVe.x,uVe.y*uBu);p=uBx.xy+(r2-.5)*uBx.zw+vec2(cos(an),sin(an))*sp*e+vec2(uVe.x*uBu,uVe.y*uBu*uBu*.5);k=clamp(1.-uBu/(uBs.x*(.35+.65*a.w)),0.,1.);}
 else{vec2 s=uVe.xy*(.55+.9*a.w);vec2 f=fract(a.xy+s*uT/uBx.zw);p=uBx.xy+f*uBx.zw;float q=uT*(.6+a.w)+a.x*40.;p+=vec2(sin(q),cos(q*.83))*uVe.z;ve=s+vec2(cos(q),-sin(q*.83))*uVe.z*(.6+a.w);k=smoothstep(0.,.12,f.x)*smoothstep(1.,.88,f.x)*smoothstep(0.,.12,f.y)*smoothstep(1.,.88,f.y);k*=1.-uBs.y*(.5+.5*sin(uT*(4.+9.*a.w)+a.y*50.));}
 if(a.w>uZr.z)k=0.;vec4 c=cam(p,iz);float w=max(c.w,.05),px=mix(uSi.x,uSi.y,a.w*a.w)*z/w;vec4 c2=cam(p+ve*.012,iz);vec2 dr=(c2.xy/max(c2.w,.05)-c.xy/w)*uC.zw;float L=length(dr);dr=L>.001?dr/L:vec2(1.,0.);float st=1.+min(uSi.z*L/max(px,.5),5.);
 float near=smoothstep(.3,1.6,z/w-1.);px*=1.+near*1.5;vec2 o=(dr*b.x*st+vec2(-dr.y,dr.x)*b.y)*px/uC.zw;v=b*vec2(1.,1.);c.xy=(c.xy/w+vec2(o.x,-o.y))*w;c.w=w;if(c.w<=.06||k<=0.)c=vec4(9.,9.,9.,1.);gl_Position=c;vE=near;vC=vec4(uCo.rgb,uCo.a*k*(1.-near*.7)*mix(1.,.55+.45*a.x,uSi.w));}`,
HEAD+'uniform float uAdd;uniform vec3 uCo2;varying vec2 v;varying vec4 vC;varying float vE;void main(){float d=length(v);if(d>1.)discard;float f=mix(1.-d,smoothstep(1.,.6,d)*.55,vE);float a=mix(f*f*.55+smoothstep(.45,.1,d)*(1.-vE),smoothstep(1.,.35,d)*mix(1.,.5,vE),1.-uAdd)*vC.a;vec3 c=mix(vC.rgb,uCo2,smoothstep(.5,.0,d));gl_FragColor=vec4(c*a,a*(1.-uAdd));}'],
/* flames that stand, smoke, the dragon's breath and where it breaks */
flm:['attribute vec2 a;uniform vec4 uP;uniform vec3 uO;varying vec2 v;'+CAM+'void main(){v=a;vec2 o=a*uP.zw;float s=sin(uO.z),c=cos(uO.z);gl_Position=cam(uP.xy+vec2(o.x*c-o.y*s,o.x*s+o.y*c),1./uO.x);}',
HEAD+`uniform float uA,uMd,uSe,uFr,uHot;uniform vec3 uTint;varying vec2 v;void main(){float t=uT;vec3 c;float a=0.;
 if(uMd<.5){float y=.5-v.y*.5-v.x*v.x*.16-.05*n4(vec2(v.x*4.+uSe,t*.8)).z,x=v.x+(fbm(vec2(v.x*1.7+uSe*7.,v.y*1.8+t*2.1+uSe))-.47)*1.7*y,e=pow(max(1.-x*x*1.2,0.),1.4),tg=e*(.12+1.25*n4(vec2(x*2.3+uSe*19.,t*1.7+uSe*5.)).x*(.6+.8*n4(vec2(x*5.+uSe*3.,t*2.9)).y));
  float h=1.-y/max(tg,.03)+(fbm(vec2(x*3.4+uSe,v.y*2.6+t*3.6))-.5)*1.5*(.25+y*2.);h=clamp(h,0.,1.)*uFr*smoothstep(.0,.13,y)*smoothstep(1.,.7,abs(v.x))*smoothstep(1.,.8,y);h=h*(.62+.25*(1.-y));c=fire(h)*uHot*1.2;a=h*.5;}
 else if(uMd<1.5){float y=.5-v.y*.5;vec2 q=vec2(v.x*1.3-y*y*.9*uSe,v.y*1.6+t*.42);float n=fbm(q*2.2+uSe*9.),w=.22+y*.62,x=v.x-y*y*.55+(n-.5)*.5;float h=smoothstep(1.,.1,abs(x)/w)*smoothstep(0.,.12,y)*smoothstep(1.,.45,y)*smoothstep(.3,.72,n+.12)*uFr;c=uTint*(.5+n)*h;a=h*.85;c+=vec3(.9,.3,.08)*h*smoothstep(.35,.0,y)*.6*uHot;}
 else if(uMd<2.5){float x=v.x*.5+.5,w=mix(.12,.6,pow(x,.9)),n=fbm(vec2(x*5.-t*7.5+uSe,v.y*2.4+uSe*3.)),m=fbm(vec2(x*11.-t*11.,v.y*5.+uSe)),y=v.y+(n-.48)*.75*x;float h=mix(1.35,1.02,x)-abs(y)/w+(m-.5)*1.5*(.25+x);h*=smoothstep(0.,.09,x);h*=smoothstep(uFr,uFr-.16,x+(n-.5)*.22)*smoothstep(1.,.86,x);h=clamp(h,0.,.96);c=fire(h)*uHot;a=min(1.,h*.8);}
 else if(uMd>3.5){float r=length(v),an=atan(v.y,v.x)-uSe,q=abs(an),sg=sign(an),ou=(r-.60)/mix(.36,.13,min(q/1.7,1.));float n=fbm(vec2(q*3.2-t*2.6,r*7.-t*2.2)+sg*5.),m=fbm(vec2(q*8.-t*5.,r*15.-t*4.)+sg*9.);
  float h=(1.-max(ou,0.))*1.1-q/max(uFr,.01)*.75+(n-.5)*1.5+(m-.5)*.8;h*=smoothstep(-.20,.06,ou)*smoothstep(1.,.9,r)*smoothstep(uFr*1.25,uFr*.7,q);h=clamp(h,0.,.95);c=fire(h)*uHot;a=min(1.,h*.8);}
 else{float r=length(v),an=atan(v.y,v.x);vec2 d=v/max(r,.001);float n=fbm(d*2.6+vec2(0.,uSe)-r*1.4+vec2(r*2.-t*3.2)),m=fbm(d*6.+uSe+vec2(r*5.-t*6.));float h=(.92-r/uFr)*1.0+(n-.5)*1.7+(m-.5)*1.1;h=clamp(h,0.,.95)*smoothstep(1.,.75,r);c=fire(h)*uHot;a=min(1.,h*.75);}
 gl_FragColor=vec4(c*uA,a*uA);}`],
/* mist lying in the world */
fog:[QUAD,HEAD+'uniform vec4 uC,uW,uCo;uniform vec3 uM;uniform vec2 uV,uFl;uniform float uZz;varying vec2 v;void main(){vec2 q=uC.xy+vec2(v.x,-v.y)*uC.zw,p=((q-uV)*(uZz-uM.z)+uM.xy)/uZz+uV;float n=fbm(p*vec2(1.,1.9)/uW.x+uFl*uT),m=fbm(p*vec2(1.,1.6)/uW.x*.45-uFl*uT*.6+9.);float a=smoothstep(uW.y,uW.y+.34,n*.6+m*.4)*uCo.a*smoothstep(uW.z,uW.w,p.y);gl_FragColor=vec4(uCo.rgb*a,a);}'],
/* shafts of light out of one point */
ray:[QUAD,HEAD+'uniform vec4 uC,uCo;uniform vec3 uM,uSp;uniform vec2 uV,uAt2;uniform float uZz;varying vec2 v;void main(){vec2 q=uC.xy+vec2(v.x,-v.y)*uC.zw,p=((q-uV)*(uZz-uM.z)+uM.xy)/uZz+uV-uAt2;float r=length(p),an=atan(p.x,p.y)-uSp.x;float s=n4(vec2(an*9.+3.,uT*.13)).x*.6+n4(vec2(an*23.-7.,uT*.21)).y*.4;float a=smoothstep(uSp.y,uSp.y*.2,abs(an))*smoothstep(.28,.85,s)*smoothstep(uSp.z,0.,r)*(.35+.65*smoothstep(0.,60.,r));gl_FragColor=vec4(uCo.rgb*a*uCo.a+uCo.rgb*uCo.a*.5*smoothstep(uSp.z*.4,0.,r)*step(r,uSp.z),0.);}'],
/* the bright parts, made small and soft, become the glow around fire */
low:[QUAD,HEAD+'uniform sampler2D uI;uniform vec2 uPx;uniform float uTh;varying vec2 v;void main(){vec2 u=v*.5+.5;vec3 c=vec3(0);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);c+=texture2D(uI,u+o*uPx).rgb;}c*=.25;float m=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(uTh,uTh+.4,m),1.);}'],
blr:[QUAD,HEAD+'uniform sampler2D uI;uniform vec2 uPx;varying vec2 v;void main(){vec2 u=v*.5+.5;vec3 c=texture2D(uI,u).rgb*.2;for(int i=1;i<6;i++){float f=float(i),w=exp(-f*f*.09)*.16;c+=(texture2D(uI,u+uPx*f*1.5).rgb+texture2D(uI,u-uPx*f*1.5).rgb)*w;}gl_FragColor=vec4(c*.86,1.);}'],
end:[QUAD,HEAD+`uniform sampler2D uI,uB;uniform vec4 uFlash;uniform vec3 uHeat;uniform vec2 uRs;uniform float uFade,uBar,uGr,uVi,uBl,uZb,uChr;varying vec2 v;void main(){vec2 u=v*.5+.5;float bar=uBar<=0.?1.:smoothstep(0.,1.5/uRs.y,1.-uBar-abs(v.y));if(bar<=0.){gl_FragColor=vec4(0.,0.,0.,1.);return;}
 if(uHeat.x>0.){vec2 q=u*vec2(uRs.x/uRs.y,1.)*26.;q.y+=0.;float m=smoothstep(uHeat.y,uHeat.z,v.y*-1.);u+=(vec2(n4(q+vec2(0.,-uT*9.)).x,n4(q+vec2(9.,-uT*8.)).y)-.5)*uHeat.x*m;}
 vec3 c=texture2D(uI,u).rgb;if(uZb>0.){c=vec3(0);for(int i=0;i<8;i++)c+=texture2D(uI,.5+(u-.5)*(1.-uZb*float(i)/8.)).rgb;c*=.125;}if(uChr>0.){vec2 o=(u-.5)*uChr;c.r=texture2D(uI,u+o).r;c.b=texture2D(uI,u-o).b;}
 c+=texture2D(uB,u).rgb*uBl;c*=1.-uVi*smoothstep(.35,1.25,length(v*vec2(.82,.9)));{float q=clamp(uFlash.a*(1.75-.75*length(v*vec2(.8,1.)))-(1.-uFlash.a)*.12,0.,1.);c=mix(c+uFlash.rgb*q*.4,mix(uFlash.rgb,vec3(1.,.97,.9),q*q*.7),q);}c*=uFade;float g=fract(sin(dot(gl_FragCoord.xy+fract(uT*7.3)*vec2(311.,173.),vec2(12.9898,78.233)))*43758.5453)-.5;c+=g*uGr*(.35+dot(c,vec3(.6)));gl_FragColor=vec4(c*bar,1.);}`]};

/* ---- the pictures ---- */
const HEROES=[['knight',426,568,205,132,[1,.82,.55]],['mage',426,568,208,150,[.35,1,.9]],['binder',426,568,182,165,[1,.45,.25]],['grave',480,640,245,175,[.3,1,.75]],['storm',480,640,228,160,[.6,.8,1]]];
const DECK=['griffin','phoenix','paladin','treant','stormgiant','unicorn','archmage','runegolem','winterwolf','elfqueen','knight','thunderbird','holdguard','stag'];
const FILES={key:'key',map:'map',back:'back',keym:'film/key-m',keyz:'film/key-z',keybg:'film/key-bg',keyun:'film/key-un',head:'film/head',mapz:'film/map-z',peak:'film/peak',cold:'film/peak-cold',marsh:'film/marsh',king:'film/king',crown:'film/crown',rib:'film/rib',shade:'film/shade'};
for(const[h]of HEROES){FILES[h]='h_'+h;for(const x of'm,bg,z'.split(','))FILES[h+x]=`film/${h}-${x}`}
const NEED=['key','map','keym','keyz','keybg','mapz'];
let img={},box,cvs,G=null,W=0,H=0,A=1,run=null,T=0;
const load=(n,src)=>new Promise(r=>{const m=new Image();m.onload=()=>{img[n]=m;r(true)};m.onerror=()=>r(false);m.src=`art/${src}.webp`});
/* real cards, drawn once into one sheet: picture, frame and name */
async function cards(){const n=DECK.filter(i=>C[i]),c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d'),w=204,h=286,pic={},P=[];
  for(const i of n)for(const s of[i,'frame-'+C[i].f])P.push(load('~'+s,s));P.push(document.fonts?.load?.('600 24px "Grenze Gotisch"').catch(()=>{}));await Promise.all(P);
  const svg=(q,c)=>new Promise(r=>{const m=new Image();m.onload=()=>r(m);m.onerror=()=>r(null);m.src='data:image/svg+xml,'+encodeURIComponent(String(q||'').replace('<svg','<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"').replaceAll('currentColor',c))}),I={};
  await Promise.all([['gem','#58c3cf'],['sword','#e0a24a'],['shield','#b34a4a'],...new Set(n.map(i=>C[i].f))].map(async q=>{const[k,c]=Array.isArray(q)?q:[q,'#d9c49a'];I[k]=await svg(IC[k],c)}));
  n.forEach((id,k)=>{const X=k%5*w,Y=(k/5|0)*h,d=C[id],a=img['~'+id],f=img['~frame-'+d.f],e=w/25,ic=(q,cx,cy,s,al=1)=>{if(!q)return;x.globalAlpha=al;x.drawImage(q,(cx-s/2)*e,(cy-s/2)*e,s*e,s*e);x.globalAlpha=1},tx=(s,cx,cy,z,c='#fff',ft='800 % "Alegreya Sans",sans-serif')=>{x.font=ft.replace('%',z*e+'px');x.lineWidth=.45*e;x.strokeStyle='#000b';x.strokeText(s,cx*e,cy*e);x.fillStyle=c;x.fillText(s,cx*e,cy*e)};if(!a||!f)return;
    x.save();x.translate(X,Y);x.beginPath();x.roundRect?x.roundRect(1,1,w-2,h-2,9):x.rect(1,1,w-2,h-2);x.clip();x.fillStyle='#120b0b';x.fillRect(0,0,w,h);const pw=w-2.8*e,ph=pw*a.height/a.width;x.save();x.beginPath();x.rect(1.4*e,3.7*e,pw,25.8*e);x.clip();x.drawImage(a,1.4*e,(3.7-(typeof LIFT==='object'&&LIFT[id]||0))*e,pw,ph);x.restore();x.drawImage(f,0,0,w,h);
    x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';ic(I.gem,3.3,3.3,4.2);tx(d.c,3.3,3.5,2.5);ic(I[d.f],21.7,3.3,2.7);if(d.a!==undefined){ic(I.sword,3.4,31.6,3.8,.4);tx(d.a,3.4,31.8,2.7);ic(I.shield,21.6,31.6,3.8,.4);tx(d.d,21.6,31.8,2.7)}
    let z=1.74;do x.font=`600 ${z*e}px "Grenze Gotisch",serif`;while(x.measureText(d.n).width>12.4*e&&(z-=.08)>.9);tx(d.n,12.5,3,z,'#f6ead0','600 % "Grenze Gotisch",serif');
    /* its rules, two or three lines */
    const T=(cardText(id).join(' ')||d.q||'').replace(/<[^>]+>/g,'').split(' '),R=[''];x.font=`500 ${1.45*e}px "Alegreya Sans",sans-serif`;for(const q of T){const l=R[R.length-1]+' '+q;x.measureText(l).width>19.6*e?R.push(q):R[R.length-1]=l.trim()}R.slice(0,4).forEach((l,i,L)=>tx(l,12.5,26.7+(i-(L.length-1)/2)*1.6,1.45,'#efe3c8','500 % "Alegreya Sans",sans-serif'));x.restore()});
  if(img.back)x.drawImage(img.back,4*w,2*h,w,h);img.deck=c;return n.length}

/* ---- WebGL ---- */
function gpu(cv){const g=cv.getContext('webgl',{alpha:false,antialias:false,depth:true,powerPreference:'high-performance',preserveDrawingBuffer:true});if(!g||g.getParameter(g.MAX_VERTEX_TEXTURE_IMAGE_UNITS)<1||g.getParameter(g.MAX_TEXTURE_SIZE)<2048)return null;
  const P={},X={},big=g.getExtension('OES_element_index_uint');
  for(const n in SH){const p=g.createProgram();for(const[i,k]of[[0,g.VERTEX_SHADER],[1,g.FRAGMENT_SHADER]]){const s=g.createShader(k);g.shaderSource(s,(i?'':'precision highp float;')+SH[n][i]);g.compileShader(s);if(!g.getShaderParameter(s,g.COMPILE_STATUS)&&!g.isContextLost())throw Error(n+i+': '+g.getShaderInfoLog(s));g.attachShader(p,s)}
    g.bindAttribLocation(p,0,'a');g.bindAttribLocation(p,1,'b');g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(n+': '+g.getProgramInfoLog(p));
    const u={};for(let i=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);i--;){const q=g.getActiveUniform(p,i),m=q.name.replace('[0]','');u[m]=[g.getUniformLocation(p,q.name),q.type,q.size]}P[n]={p,u}}
  const buf=(d,t=g.ARRAY_BUFFER)=>{const b=g.createBuffer();g.bindBuffer(t,b);g.bufferData(t,d,g.STATIC_DRAW);return b};
  /* the net hangs a little over the edge of the painting, so that a push to the side shows no border */
  const NX=big?300:200,NY=big?200:140,M=.07,v=new Float32Array((NX+1)*(NY+1)*2),ix=new(big?Uint32Array:Uint16Array)(NX*NY*6);let o=0;
  for(let y=0;y<=NY;y++)for(let x=0;x<=NX;x++){v[o++]=x/NX*(1+2*M)-M;v[o++]=y/NY*(1+2*M)-M}o=0;for(let y=0;y<NY;y++)for(let x=0;x<NX;x++){const a=y*(NX+1)+x,b=a+NX+1;ix.set([a,a+1,b,b,a+1,b+1],o);o+=6}
  const net=buf(v),nix=buf(ix,g.ELEMENT_ARRAY_BUFFER),quad=buf(new Float32Array([-1,-1,1,-1,-1,1,1,1]));
  const ND=900,pv=new Float32Array(ND*4*6),pi=new Uint16Array(ND*6);o=0;for(let i=0;i<ND;i++){const r=[rnd(i),rnd(i+.37),rnd(i+.71),rnd(i+.93)];for(const c of[[-1,-1],[1,-1],[-1,1],[1,1]]){pv.set([...r,...c],o);o+=6}pi.set([0,1,2,2,1,3].map(k=>k+i*4),i*6)}
  const dots=buf(pv),dix=buf(pi,g.ELEMENT_ARRAY_BUFFER);
  const mk=(src,o={})=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);let s=src,w=src.width,h=src.height;
    if(o.mip){const c=document.createElement('canvas');c.width=2**Math.round(Math.log2(w));c.height=2**Math.round(Math.log2(h));c.getContext('2d').drawImage(src,0,0,c.width,c.height);s=c}
    g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,s);if(o.mip)g.generateMipmap(g.TEXTURE_2D);const e=o.rep?g.REPEAT:g.CLAMP_TO_EDGE;g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,e);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,e);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,o.mip?g.LINEAR_MIPMAP_LINEAR:g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);return{t,w:s.width,h:s.height}};
  const flat=(w,h,f)=>{const t=g.createTexture(),d=new Uint8Array(w*h*4);for(let i=0;i<d.length;i++)d[i]=f(i);g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,w,h,0,g.RGBA,g.UNSIGNED_BYTE,d);const e=w>1?g.REPEAT:g.CLAMP_TO_EDGE;for(const[k,q]of[[g.TEXTURE_WRAP_S,e],[g.TEXTURE_WRAP_T,e],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,k,q);return{t,w,h}};
  X.noise=flat(256,256,()=>Math.random()*255);X.white=flat(1,1,()=>255);X.none=flat(1,1,()=>0);
  const SOFT={king:1,crown:1,rib:1,shade:1,spear:1,deck:1,cold:1,back:1};for(const[h]of HEROES)SOFT[h+'bg']=1;
  for(const n in img)if(n[0]!=='~')X[n]=mk(img[n],{mip:SOFT[n]});
  let F=[],cur=null;
  const fbo=(w,h,z)=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,w,h,0,g.RGBA,g.UNSIGNED_BYTE,null);for(const[k,q]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,k,q);const f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);let r;if(z){r=g.createRenderbuffer();g.bindRenderbuffer(g.RENDERBUFFER,r);g.renderbufferStorage(g.RENDERBUFFER,g.DEPTH_COMPONENT16,w,h);g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,r)}return{t,f,r,w,h}};
  const go=(n,un)=>{const q=P[n];if(cur!==n){g.useProgram(q.p);cur=n}let slot=0;un={uN:X.noise,uT:T,...un};
    for(const k in q.u){const[l,ty,sz]=q.u[k],x=un[k];if(ty===g.SAMPLER_2D){g.activeTexture(g.TEXTURE0+slot);g.bindTexture(g.TEXTURE_2D,(x||X.none).t);g.uniform1i(l,slot++)}else{if(x===undefined)throw Error(n+'.'+k);if(ty===g.FLOAT)sz>1?g.uniform1fv(l,x):g.uniform1f(l,x);else if(ty===g.FLOAT_VEC2)g.uniform2fv(l,x);else if(ty===g.FLOAT_VEC3)g.uniform3fv(l,x);else g.uniform4fv(l,x)}}};
  const at=(b,s,...l)=>{g.bindBuffer(g.ARRAY_BUFFER,b);for(let i=0;i<2;i++)if(l[i]){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,l[i][0],g.FLOAT,false,s,l[i][1])}else g.disableVertexAttribArray(i)};
  const strip=()=>{at(quad,0,[2,0]);g.drawArrays(g.TRIANGLE_STRIP,0,4)};
  const cam=V=>({uC:[V.cx,V.cy,V.hw,V.hh],uM:V.m,uV:V.v,uRo:[Math.sin(V.r),Math.cos(V.r)]});
  const L4=new Float32Array(32),L3=new Float32Array(24);
  const NOB=[-9e4,-9e4,1,1],NOM=[0,0,0,1];
  return{g,X,gl:true,
    size(w,h){for(const f of F){g.deleteTexture(f.t);g.deleteFramebuffer(f.f);if(f.r)g.deleteRenderbuffer(f.r)}cv.width=w;cv.height=h;F=[fbo(w,h,true),fbo(w>>2,h>>2),fbo(w>>2,h>>2)]},
    start(){g.bindFramebuffer(g.FRAMEBUFFER,F[0].f);g.viewport(0,0,F[0].w,F[0].h);g.clearColor(0,0,0,1);g.depthMask(true);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.disable(g.DEPTH_TEST);g.disable(g.CULL_FACE);cur=null},
    pic(V,o){const i=X[o.i];if(!i)return;const S=o.s,R=o.r||[0,0,...S],B=o.fe??80;L4.fill(0);L3.fill(0);(o.l||[]).slice(0,8).forEach((l,k)=>{L4.set([l[0],l[1],l[2],l[3]],k*4);L3.set(l[4],k*3)});for(let k=0;k<8;k++)if(!L4[k*4+2])L4[k*4+2]=1;
      g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);g.depthMask(true);g.clear(g.DEPTH_BUFFER_BIT);
      go('pic',{...cam(V),uI:i,uIs:[i.w,i.h],uK:o.k?X[o.k]:X.white,uKc:o.k?[...(o.kc||[1,0,0]),0]:[0,0,0,1],uD:X[o.d]||X.none,uDt:o.dt||[0,0,1,1],uS:S,uZ:o.z||[.12,1],uR:R,uFe:[R[0]>0?B:-1e-3,R[1]>0?B:-1e-3,R[0]+R[2]<S[0]-1?B:-1e-3,R[1]+R[3]<S[1]-1?B:-1e-3].map((x,k)=>x>0?x:1e-9),uA:o.a??1,uG:o.g??1,uSat:o.sat??1,uTint:o.tint||[1,1,1],uFire:o.fire??1,uSoft:o.soft||0,uEye:o.eye??-1,uEyeG:o.eyeg||0,uGlow:o.glow||0,uCon:o.con||0,uFog:o.fog||[0,0,0,0],uL:L4,uLc:L3,uClip:o.clip||[-9,9,0,1],uB1:o.b1?.[0]||NOB,uB1b:o.b1?.[1]||NOM,uB2:o.b2?.[0]||NOB,uB2b:o.b2?.[1]||NOM});
      at(net,0,[2,0]);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,nix);g.drawElements(g.TRIANGLES,ix.length,big?g.UNSIGNED_INT:g.UNSIGNED_SHORT,0);g.disable(g.DEPTH_TEST)},
    spr(V,o){const i=X[o.i];if(!i)return;go('spr',{...cam(V),uI:i,uP:o.p,uO:[o.z||1,0,o.rot||0],uTu:o.turn||0,uAt:o.at||[0,0,1,1],uFog:o.fog||[0,0,0,0],uTint:o.tint||[1,1,1],uA:o.a??1,uG:o.g??1,uSat:o.sat??1,uSoft:o.soft||0,uGlow:o.glow||0,uFront:o.flip?-1:1,uBot:o.bot||0});strip()},
    dot(V,o){go('dot',{...cam(V),uBx:o.box,uBs:[o.life||1,o.tw||0,0,0],uVe:o.v,uCo:[...o.c,o.a??1],uCo2:o.c2||o.c,uSi:[o.px[0],o.px[1],o.st||0,1],uZr:[...o.z,o.few??1],uBu:o.age??-1,uAdd:o.add?1:0,...(o.t!==undefined&&{uT:o.t})});at(dots,24,[4,0],[2,16]);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,dix);g.drawElements(g.TRIANGLES,Math.min(o.n||ND,ND)*6,g.UNSIGNED_SHORT,0)},
    flm(V,o){go('flm',{...cam(V),uP:o.p,uO:[o.z||1,0,o.rot||0],uA:o.a??1,uMd:o.m||0,uSe:o.se||0,uFr:o.f??1,uHot:o.hot??1,uTint:o.tint||[.1,.09,.09]});strip()},
    fog(V,o){go('fog',{...cam(V),uZz:o.z,uW:[o.s,o.th??.42,o.y0??-1e4,o.y1??-9e3],uCo:o.c,uFl:o.v||[.05,.0]});strip()},
    ray(V,o){go('ray',{...cam(V),uZz:o.z||4,uCo:o.c,uAt2:o.p,uSp:[o.an||0,o.w||.6,o.r||800]});strip()},
    end(o){const px=(f,k)=>[k/f.w,k/f.h];g.disable(g.BLEND);
      const pass=(n,to,un)=>{g.bindFramebuffer(g.FRAMEBUFFER,to?to.f:null);g.viewport(0,0,to?to.w:cv.width,to?to.h:cv.height);go(n,un);strip()};
      if(o.bloom>0){pass('low',F[1],{uI:F[0],uPx:px(F[0],1),uTh:o.th??.55});for(const k of[1,2.4]){pass('blr',F[2],{uI:F[1],uPx:[k/F[1].w,0]});pass('blr',F[1],{uI:F[2],uPx:[0,k/F[1].h]})}}
      pass('end',null,{uI:F[0],uB:F[1],uFlash:o.flash||[0,0,0,0],uHeat:o.heat||[0,0,1],uRs:[cv.width,cv.height],uFade:o.fade??1,uBar:o.bar||0,uGr:o.grain??.026,uVi:o.vig??.5,uBl:o.bloom||0,uZb:o.zb||0,uChr:o.chr||0})},
    free(){g.getExtension('WEBGL_lose_context')?.loseContext()}}}

/* ---- without WebGL: the same shots, flat, on a plain canvas ---- */
function plain(cv){const x=cv.getContext('2d');let w=0,h=0;
  for(const n of['rib','king'])if(img[n]){const m=img[n],c=document.createElement('canvas'),y=c.getContext('2d'),g=y.createLinearGradient(0,0,0,m.height);c.width=m.width;c.height=m.height;y.drawImage(m,0,0);g.addColorStop(.68,'#0000');g.addColorStop(.98,'#000');y.globalCompositeOperation='destination-out';y.fillStyle=g;y.fillRect(0,0,c.width,c.height);img[n]=c}   // their feet fade into the mist
  const px=(V,q,z=1)=>{const c=z-V.m[2];return[((((q[0]-V.v[0])*z-V.m[0])/c+V.v[0]-V.cx)/V.hw*.5+.5)*w,((((q[1]-V.v[1])*z-V.m[1])/c+V.v[1]-V.cy)/V.hh*.5+.5)*h,z/c*w/V.hw/2]};
  return{gl:false,size(a,b){cv.width=w=a;cv.height=h=b},start(){x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.fillStyle='#000';x.fillRect(0,0,w,h)},
    pic(V,o){if(o.k&&!o.hero||/^(keybg|keyun|head|marsh|peak)$/.test(o.i))return;const i=img[o.i];if(!i)return;const R=o.r||[0,0,...o.s],a=px(V,[R[0],R[1]],2.6),b=px(V,[R[0]+R[2],R[1]+R[3]],2.6);x.save();if(o.clip){const[l,r,k]=o.clip,X=n=>(n*.5+.5)*w;x.beginPath();x.moveTo(X(l+k),0);x.lineTo(X(r+k),0);x.lineTo(X(r-k),h);x.lineTo(X(l-k),h);x.clip()}
      x.globalAlpha=cl(o.a??1);x.drawImage(i,a[0],a[1],b[0]-a[0],b[1]-a[1]);const d=1-cl(o.g??1);if(d>0){x.globalAlpha=d;x.fillStyle='#000';x.fillRect(a[0],a[1],b[0]-a[0],b[1]-a[1])}
      if(o.eyeg&&o.eye>0)for(const[q,r]of[[[889,344],19],[[1001,337],30]]){const p=px(V,q,2.6),s=r*p[2];x.save();x.beginPath();x.ellipse(p[0],p[1],s,Math.max(.5,s*.36*o.eye),q[0]<950?.72:-.42,0,7);x.clip();x.globalAlpha=1;x.drawImage(i,a[0],a[1],b[0]-a[0],b[1]-a[1]);x.restore();x.globalAlpha=cl(o.eye)*.5;x.globalCompositeOperation='lighter';x.drawImage(glowSprite('#ff7a1e'),p[0]-s*1.3,p[1]-s*o.eye,s*2.6,s*2*o.eye);x.globalCompositeOperation='source-over'}x.restore()},
    spr(V,o){const i=img[o.i];if(!i)return;const z=o.z||1,p=px(V,o.p,z),A=o.at||[0,0,1,1],c=Math.cos(o.turn||0);if(z-V.m[2]<.08)return;x.save();x.globalAlpha=cl(o.a??1);x.translate(p[0],p[1]);x.rotate(o.rot||0);if(o.g<.9&&'filter'in x)x.filter=`brightness(${o.g.toFixed(2)})`;x.scale(o.flip?-c:c,1);const a=o.p[2]*p[2],b=o.p[3]*p[2];x.drawImage(i,A[0]*i.width,A[1]*i.height,A[2]*i.width,A[3]*i.height,-a/2,-b/2,a,b);x.restore()},
    dot(V,o){x.save();x.globalCompositeOperation=o.add?'lighter':'source-over';x.fillStyle=`rgb(${o.c.map(v=>v*255|0)})`;const t=o.t??T;for(let i=0;i<Math.min(o.n||900,140);i++){const a=rnd(i),b=rnd(i+.37),z=mix(o.z[0],o.z[1],rnd(i+.71)),d=rnd(i+.93);let p;if(o.age>=0){const e=(1-Math.exp(-o.v[3]*o.age))/o.v[3],s=o.v[2]*b*b;p=[o.box[0]+Math.cos(a*6.28)*s*e,o.box[1]+Math.sin(a*6.28)*s*e];if(o.age>o.life)continue}else{const f=(u,v,s)=>{u=(u+v*(.55+.9*d)*t/s)%1;return u<0?u+1:u};p=[o.box[0]+f(a,o.v[0],o.box[2])*o.box[2],o.box[1]+f(b,o.v[1],o.box[3])*o.box[3]]}if(z-V.m[2]<.1)continue;const q=px(V,p,z);x.globalAlpha=cl((o.a??1)*.8);x.beginPath();x.arc(q[0],q[1],Math.max(.7,mix(o.px[0],o.px[1],d*d)*q[2]*.7),0,7);x.fill()}x.restore()},
    flm(V,o){if(o.m===1||o.m===3||o.m===4&&o.z<2||!(o.f>0))return;const p=px(V,[o.p[0],o.p[1]],o.z||1),fl=o.m?1:.6+.5*Math.abs(wob(T*5+(o.se||0))),a=o.p[2]*p[2]*(o.m?.9:.55),b=o.p[3]*p[2]*fl;x.save();x.globalCompositeOperation='lighter';x.globalAlpha=cl((o.a??1)*(o.m===4?.32:.7));x.translate(p[0],p[1]);x.rotate(o.rot||0);x.drawImage(glowSprite('#ff7a1e'),-a,-b,a*2,b*2);x.restore()},fog(){},ray(){},
    end(o){const f=(c,a)=>{if(a<=0)return;x.globalAlpha=cl(a);x.fillStyle=c;x.fillRect(0,0,w,h)};if(o.flash?.[3])f(`rgb(${o.flash.slice(0,3).map(v=>cl(v)*255|0)})`,o.flash[3]);f('#000',1-(o.fade??1));x.globalAlpha=1;x.fillStyle='#000';const b=(o.bar||0)*h/2;if(b>0){x.fillRect(0,0,w,b);x.fillRect(0,h-b,w,b)}},free(){}}}

/* ---- the camera ----
   land: middle and width of the visible part at 16:9, port: middle and height on an upright phone; c: camera to the side, up and in */
function view(S,land,port,c=[0,0,0],v=null,sh=0,ro=0){let cx,cy,hw,hh;if(A<1){[cx,cy,hh]=port||[land[0],land[1],land[2]*.62];hh/=2;hw=hh*A}else{[cx,cy,hw]=land;hw/=2;hh=hw*9/16;A<16/9?hw=hh*A:hh=hw/A}
  const k=Math.min(1,S[0]/2/hw,S[1]/2/hh);hw*=k;hh*=k;const b=hh*(1-barFor(T));cx=cl(cx,hw,S[0]-hw);cy=cl(cy,b,S[1]-b);const u=hw/640*(A<1?2:1);return{cx:cx+wob(T*9,1)*sh*u,cy:cy+wob(T*9.7,4)*sh*u,hw,hh,m:c,v:v||[S[0]/2,S[1]*.4],r:ro+wob(T*8,7)*sh*.0009}}
const KS=[1700,960],MS=[1700,1133];
let ttl=null;       // where the title screen shows its picture: the last shot ends there
function home(){const e=document.querySelector('#title .bgp'),cs=e&&getComputedStyle(e),p=(cs?.backgroundPosition||'62% 50%').split(' ').map(v=>parseFloat(v)/100),s=Math.max(innerWidth/KS[0],innerHeight/KS[1]),w=innerWidth/s,h=innerHeight/s;const px=isNaN(p[0])?.62:p[0],py=isNaN(p[1])?.5:p[1];
  return ttl={cx:(KS[0]-w)*px+w/2,cy:(KS[1]-h)*py+h/2,hw:w/2,hh:h/2}}
const barBase=()=>{const w=innerWidth,h=innerHeight;return h>w?.36:Math.max(.2,1-w/2.33/h)};    // black bars, share of the height above and below together

/* ---- the shots ---- */
const CO=[.055,.07,.1];
function road(t){            // 1: the old road, through the ribs of something that died there
  const V=view(MS,K(t,[[0,[700,830,1120]],[7.75,[1110,322,1290],soft],[8.5,[1388,128,690],rush]]),K(t,[[0,[640,830,620]],[7.75,[1270,330,790],soft],[8.5,[1385,170,400],rush]]),[0,K(t,[[0,30],[8.5,-24]]),K(t,[[0,0],[8.5,.42]])],[1385,205]);
  const o={s:MS,d:'mapz',z:[.12,.9],sat:.62,tint:[.80,.90,1.10],fire:0,fog:[...CO,.04],con:.5,g:K(t,[[0,.5],[5,.78],[8.5,.86]]),l:[[1385,60,760,.75,[1,.6,.3]],[1068,250,150,.35,[.2,.7,.8]],[715,560,120,.5,[.25,.9,.6]]]};
  G.pic(V,{...o,i:'map'});G.pic(V,{...o,i:'cold',r:[850,0,850,480],fe:110,soft:.01});
  G.ray(V,{p:[1385,60],c:[1,.62,.32,.22],w:3.2,r:760,z:7});
  G.fog(V,{z:5,s:240,c:[.42,.47,.55,.5],th:.4,v:[.035,0],y0:120,y1:330});G.fog(V,{z:2.1,s:300,c:[.3,.35,.42,.62],th:.42,v:[.06,.01],y0:380,y1:700});
  /* the ribs have a world of their own, right in front of the lens */
  const S=[1700,956],N=view(S,[850,478,1700],[850,478,956],[0,0,K(t,[[0,.02],[7.7,.56,x=>x*(.6+.4*x)],[8.5,1.3,rush]])],[A<1?850:930,430]),q=A<1?.62:1;
  for(const[z,k]of[[2.2,.9],[1.62,1],[1.18,.94],[.84,1.04],[.6,1]]){const f=[.12,.13,.16,.20],w=z-N.m[2];if(w<.09)continue;const near=sm(.42,.12,w),fa=sm(.09,.2,w);
    for(const d of[-1,1]){/* old bones: no two alike, leaning, dark against the mist */const o=Math.sin(z*9.7+d*2.3),s=600*k*(1+o*.13)/z;G.spr(N,{i:'rib',p:[N.v[0]+d*(610*q-300)/z+d*0,N.v[1]+(300-s*z*.5+(d>0?18:0))/z,s*.9,s],z,rot:o*.1-d*.03,flip:d>0,g:mix(z>1.3?.5:.3,.05,near),tint:[.95,.97,1.05],sat:.5,fog:f,a:fa,soft:near*3.4-.6,bot:.3})}
    if(z>.8)G.fog(N,{z:z-.04,s:420,c:[.2,.235,.29,.62],th:.3,v:[.05,0],y0:430+120/z,y1:430+330/z})}
  G.dot(V,{box:[200,-60,1500,1200],v:[-26,34,9,0],c:[.62,.66,.72],a:.55,px:[1.2,3.4],z:[.5,4],n:420});
  return{fade:sm(.0,2.2,t),bloom:.5,vig:.62,zb:.13*sm(7.95,8.47,t)}}

function crowned(t){         // 2: the bones are a mountain now, and a king kneels at its foot
  const u=t-CUT[1],dn=K(t,[[CUT[1]+2.6,0],[CUT[1]+5.6,1]]);
  const V=view(MS,K(t,[[CUT[1],[1390,120,640]],[CUT[1]+2.9,[1385,135,710],line],[14.4,[1372,190,880]],[17,[1372,190,850],line]]),K(t,[[CUT[1],[1385,190,380]],[CUT[1]+2.9,[1385,200,400],line],[14.4,[1385,240,480]],[17,[1385,240,470],line]]),[K(t,[[CUT[1],-60],[17,40]]),0,K(t,[[CUT[1],0],[17,.5]])],[1385,205]);
  const o={s:MS,d:'mapz',z:[.12,.24],sat:.6,tint:[.95,.98,1.1],fire:0,con:.4,g:mix(.95,.5,dn),fog:[.12,.13,.17,.02],l:[[1300,40,520,mix(.5,.8,dn),[1,.72,.36]]]};
  G.pic(V,{...o,i:'map'});G.pic(V,{...o,i:'cold',r:[850,0,850,480],fe:110,soft:mix(.7,2.4,dn)});
  G.fog(V,{z:7,s:150,c:[.72,.74,.8,.55],th:.43,v:[.03,.0],y0:60,y1:200});
  G.ray(V,{p:[1290,-120],an:.18,w:.55,r:760,z:6,c:[1,.74,.38,mix(.3,.6,dn)]});
  G.fog(V,{z:3.2,s:190,c:[.5,.46,.46,.6],th:.4,v:[.05,.0],y0:170,y1:330});
  G.dot(V,{box:[900,-120,950,620],v:[-34,52,8,0],c:[.86,.9,1],a:.7,px:[.7,1.9],z:[2,6],n:600});
  /* the kneeling ranks, the king, and the crown coming down on him */
  if(dn>0){const S=[1700,956],P=A<1,ky=P?705:758,N=view(S,[850,478,1700],[850,478,956],[0,0,K(t,[[CUT[1]+2.6,-.25],[17,.16,out]])],[850,470]),q=P?.42:1,y=mix(560,0,dn),L=[.85,.62,.36];
    const crew=(m,z)=>rnd(m*31+z*7);for(const[z,x,k]of[[3.1,[-1.9,-1.14,-.38,.38,1.14,1.9],.36],[2.1,[-1.35,-.66,.66,1.35],.42]])for(const m of x){const c=crew(m,z),s=880*k/1.45*(.84+c*.34),X=850+(m+(c-.5)*.22)*430*q*(z/2.1)/z*2.1*.62,Y=ky-198+(z>3?50:96)+y*.5/z+(880*k/1.45-s)*.46;if(c>.42)G.spr(N,{i:'spear',p:[X+(m>0?1:-1)*s*.3,Y-s*.30,s*.32,s*1.28],z:z+.02,rot:(c-.7)*.22+wob(t*.35,m*3)*.008,g:.13,sat:.3,tint:[.8,.85,1],fog:[.3,.25,.21,z>3?.2:.13],soft:z>3?1.4:.8,flip:c>.7,bot:.25});G.spr(N,{i:'king',p:[X,Y,s*.89,s],z,g:.14+c*.05,sat:.3,tint:[.8,.85,1],fog:[.3,.25,.21,z>3?.2:.13],soft:z>3?2.2:1.7,flip:c>.6?m<0:m>0,bot:.2})}
    G.fog(N,{z:1.7,s:380,c:[.42,.34,.27,.5],th:.36,v:[.05,0],y0:480,y1:900});
    G.ray(N,{p:[850,-250],w:.34,r:1150,z:1.3,c:[1,.76,.4,.42*dn]});
    const s=760,tip=ky-s*.475,cy=K(t,[[CUT[1]+3.2,tip-560],[16.66,tip-46,x=>1-(1-x)**1.8]]),b=1+hit(t,16.6,.5)*.6;
    G.spr(N,{i:'crown',p:[850,cy,272,184],z:1.02,g:.98*b,glow:.10+hit(t,16.6,.5)*.7,rot:wob(t*.4)*.02});
    G.spr(N,{i:'king',p:[850,ky+y,s*.89,s],z:1,g:mix(.5,.86,dn)+hit(t,16.6,.5)*.5,tint:[.9,.95,1.06],sat:.85,fog:[.2,.17,.15,.05]});
    G.dot(N,{box:[250,-60,1200,1050],v:[8,-14,12,0],c:[1,.8,.45],c2:[1,.95,.8],add:1,a:.8,tw:.7,px:[1.6,4.2],z:[.6,1.6],n:190})}
  return{fade:t>CUT[2]-.05?0:1,zb:.13*(1-out(cl(u/.55))),flash:[1,.86,.6,hit(t,16.62,.36)*.5],bloom:.7,th:.6,vig:.6}}

const HEAD_=[[960,320,330,330],[1130,300,0,1]],WING=[[470,190,430,330],[850,260,0,1]];
const bone=(b,a,s=1)=>[b[0],[b[1][0],b[1][1],a,s]];
const KZ=i=>[0,i*.25,1,.25];                                          // one of four depth maps in the sheet
/* the great painting in its layers; o.mid draws whatever flies between the dragon and the company */
function great(V,o={}){const b1=bone(HEAD_,o.head||0),b2=bone(WING,o.wing||0,1+(o.wing||0)*1.6),g=o.g??1,z=[.12,.95],l=o.l||[];
  G.pic(V,{i:'keybg',s:KS,r:[0,0,...KS],d:'keyz',dt:KZ(0),z,g:g*(o.sky??1),tint:o.tint,l,fire:1+(o.lava||0)*.5});
  if(o.haze)G.fog(V,{z:5,s:330,c:[...(o.hc||[.32,.12,.13]),o.haze],th:.4,v:[.04,-.01]});
  if(!G.gl)G.pic(V,{i:'key',s:KS,g,eye:o.eye,eyeg:o.eyeg});
  const d={s:KS,d:'keyz',dt:KZ(1),z,b1,b2,k:'keym',kc:[1,0,0],g:g*(o.drg??1),l,eye:o.eye,eyeg:o.eyeg,tint:o.tint,fire:1+(o.lava||0),glow:o.glow,sat:o.sat};
  G.pic(V,{...d,i:'key'});if(o.near)G.pic(V,{...d,i:'head',r:[740,0,620,600],fe:50});
  G.pic(V,{...d,i:'keyun',k:null,eye:-1,b1:null,b2:null});
  if(o.haze2)G.fog(V,{z:2.6,s:360,c:[...(o.hc||[.32,.12,.13]),o.haze2],th:.38,v:[.05,-.015],y0:150,y1:650});
  o.mid?.();
  G.pic(V,{i:'key',s:KS,d:'keyz',dt:KZ(2),z,k:'keym',kc:[0,1,0],g:g*(o.men??1),l,tint:o.tint});
  o.front?.();
  if(o.ban!==0)G.pic(V,{i:'key',s:KS,d:'keyz',dt:KZ(3),z,k:'keym',kc:[0,0,1],g:g*(o.men??1),l,tint:o.tint,b1:[[1570,760,330,330],[1660,620,Math.sin(T*1.3)*.018,1]]})}

function wakes(t){           // 3: black, then two eyes, then the crown
  const e=K(t,[[19.7,0],[20.05,.42,out],[20.35,.36],[21.1,1,out]]),li=K(t,[[20.6,0],[22.5,.12],[22.62,.62,out],[24.6,.42],[25.2,.36]]),cr=sm(22.55,22.75,t);
  const V=view(KS,K(t,[[17,[1090,430,760]],[19.55,[1060,420,720]],[19.6,[948,340,430],x=>0],[22.4,[950,305,540]],[25.6,[965,285,840],out]]),K(t,[[17,[1090,430,560]],[19.55,[1060,420,520]],[19.6,[956,345,560],x=>0],[22.4,[952,325,540]],[25.6,[985,310,660],out]]),[K(t,[[19,-50],[25.6,40],line]),0,K(t,[[19,.3],[25.6,0]])],[948,330],hit(t,22.58,.9)*7);
  const hb=t<19.6?Math.max(...[17.65,18.35,19.06].map(b=>Math.max(hit(t,b,.5),hit(t,b+.2,.45)*.6)))*sm(17.6,17.7,t):0;
  if(t>17.6)great(V,{near:1,ban:0,g:li,sky:.75,eye:e,eyeg:1.5+hit(t,20,.8)+.25*wob(t*2),glow:sm(21.6,23.4,t)*.9+hb*.55,lava:.5*cr,head:K(t,[[19.6,.05],[25.6,-.025]]),haze:.45*li,haze2:.5*li,men:.3,hc:[.2,.07,.07],
    l:[[950,215,210,cr*(1.35+.35*wob(t*6)),[1,.66,.25]],[1180,500,360,sm(21.6,23.2,t)*(.7+.25*wob(t*1.3,2)),[1,.28,.1]],[945,340,120,e*.55,[1,.4,.12]]],
    front(){if(cr>0){for(const[x,y,s,q]of[[903,205,26,1],[925,190,30,2],[958,178,36,3],[992,185,34,4],[1012,170,40,5]])G.flm(V,{p:[x,y-s*.75,s*.62,s*1.25],z:2.05,se:q,f:cr*.95,hot:1.1})}}});
  G.dot(V,{box:[600,40,760,600],v:[14,-60,16,0],c:[1,.36,.08],c2:[1,.85,.5],add:1,a:sm(21,23,t),tw:.6,px:[.8,2.6],z:[.9,3],n:260,st:1.4});
  if(t>22.6)G.dot(V,{box:[950,210,90,20],v:[0,-60,420,2.6],age:t-22.6,life:1.7,c:[1,.5,.12],c2:[1,.95,.7],add:1,px:[1,3.4],z:[1.6,2.3],st:2.4,n:260});
  return{fade:t>CUT[3]-.18?sm(CUT[3],CUT[3]-.18,t):1,flash:[1,.6,.25,hit(t,22.58,.4)*.28],bloom:1.15,th:.42,vig:.7,grain:.03,heat:[cr*.004,-.6,.6]}}

/* what burns on the map: place, height, when; the shadow lights them one after the other */
const BURN=[[150,955,64,.55],[205,925,54,.62],[250,905,40,.8],[300,895,74,.7],[345,880,50,.86],[410,765,72,1.02],[438,790,48,1.12],[428,1045,46,.9],[565,835,46,1.35],[90,900,50,1.0],[612,850,34,1.5],
  [700,470,60,2.3],[665,490,34,2.35],[845,555,48,2.5],[930,470,58,2.6],[985,520,40,2.7],[955,765,40,2.85],[1045,640,70,2.95],[1105,660,46,3.05],[1185,610,74,3.1],[1285,650,60,3.2],[1000,455,36,2.9],
  [1370,345,44,4.5],[1610,425,50,4.6],[985,330,34,4.4],[1160,325,32,4.55],[1235,470,34,4.35],[1100,430,30,4.2],[1330,300,28,4.75],[1560,340,30,4.8],[900,300,30,4.3],[620,340,38,3.6],[480,250,46,3.7]];
function burns(t){           // 5: a shadow crosses the land, and the land burns behind it
  const u=t-CUT[3],B=BAR,mv=x=>io(x),V=view(MS,K(u,[[0,[385,880,700]],[1.7,[432,872,760],line],[B+.1,[880,600,1000],mv],[B*2-.75,[960,560,1020],line],[B*2+.25,[1230,262,900],mv],[B*3+.1,[1275,240,820],line]]),K(u,[[0,[270,880,500]],[1.7,[330,870,520],line],[B+.1,[900,590,640],mv],[B*2-.75,[1010,560,650],line],[B*2+.25,[1105,240,520],mv],[B*3+.1,[1150,235,500],line]]),
    [K(u,[[0,-40],[8.6,30],line]),0,K(u,[[0,.02],[B*2,.26],[8.6,.44]])],[1240,170],K(u,[[0,0],[.7,1.2],[1.2,3],[2.4,1],[B*2,1.5],[8,2.5]]),wob(t*.35)*.006);
  /* the shadow's way over the ground */
  const s=K(u,[[-.2,[-170,1240]],[1.3,[380,850],line],[2.55,[840,560],line],[4.6,[1160,400],line],[6.4,[1430,60],line]]),near=[];
  for(const[x,y,h,at]of BURN){const f=sm(at,at+.55,u);if(f>0)near.push([x,y,h*4.6,f*(.95+.25*wob(t*3+x,y)),[1,.46,.13],Math.hypot(x-V.cx,(y-V.cy)*1.6)])}near.sort((a,b)=>a[5]-b[5]);
  const o={s:MS,d:'mapz',z:[.12,.9],sat:.72,tint:[.92,.92,1.04],con:.45,g:.5,fire:1+.55*sm(B*2-.6,B*2+.6,u),fog:[.16,.075,.05,.04],l:near.slice(0,8)};
  G.pic(V,{...o,i:'map'});for(const[i,r]of[['marsh',[0,660,768,473]],['peak',[850,0,850,480]]])G.pic(V,{...o,i,r,fe:90});
  const flap=1+.10*Math.sin(u*7.2),sz=430-u*32;if(u<6.4)G.spr(V,{i:'shadow',p:[s[0],s[1],sz*1.16*flap,sz*.74],z:K(u,[[0,1.35],[2.5,2],[6.4,4.6]]),rot:.86,g:0,a:.74*sm(6.3,5,u),soft:.6});
  G.fog(V,{z:4.6,s:260,c:[.34,.17,.11,.42],th:.42,v:[.05,0],y0:200,y1:420});
  for(const[x,y,h,at]of BURN){const f=sm(at,at+.5,u);if(f<=0||Math.abs(x-V.cx)>V.hw*1.3)continue;const z=y>780?1.45:y>420?2.35:4,k=1+hit(u,at,.7)*.7;
    if(h>42)G.flm(V,{m:1,p:[x+h*.5,y-h*2.1,h*1.25,h*2.1],z:z+.05,se:rnd(x),f:f*.8,tint:[.085,.07,.072]});
    const q=rnd(x+.3);G.flm(V,{p:[x,y-h*.52*k,h*(.56+q*.34),h*(.66+q*.25)*k],z,se:rnd(x),f});G.flm(V,{p:[x+(q-.5)*h*1.1,y-h*.26*k,h*.5,h*.38*k],z:z-.02,se:rnd(x+9),f,a:.9})}
  G.dot(V,{box:[V.cx-1100,V.cy-600,2200,1200],v:[70,-95,20,0],c:[1,.36,.07],c2:[1,.86,.5],add:1,a:sm(.6,1.8,u),tw:.6,px:[1,3],z:[.75,3.4],n:520,st:1.6});
  G.dot(V,{box:[V.cx-1100,V.cy-600,2200,1200],v:[44,30,18,0],c:[.13,.11,.11],a:.7*sm(.8,2,u),px:[1.4,3.6],z:[.8,3],n:160});
  return{fade:sm(0,.22,u)*sm(CUT[4]+.02,CUT[4]-.14,t),bloom:.95,th:.45,vig:.6,flash:[1,.45,.12,hit(u,.62,.4)*.18],zb:hit(u,B*2-.5,0)+.05*Math.sin(cl((u-B+1.1)/1.2)*3.14)**2+.07*Math.sin(cl((u-B*2+.75)/1)*3.14)**2,heat:[.0035*sm(1,2,u),-.4,.7]}}

/* the five: how the columns stand at time t; on a phone they are rows */
const beatOf=k=>CUT[4]+[0,1,3,5,7][k]*BAR/4;          // Sir Aldric is not left alone for long
const heroScale=()=>1.4*Math.max(1,innerHeight/1080);
function columns(t){const up=A<1,band=1-barFor(t),L=[],n=HEROES.length;let sum=0;
  for(let k=0;k<n;k++){const a=t<beatOf(k)?0:back(cl((t-beatOf(k))/.36)),last=t<beatOf(Math.min(k+1,n-1))||k===n-1?1:1-sm(beatOf(k+1)-.02,beatOf(k+1)+.4,t);L.push({k,a:Math.max(a,0),on:t<42.3?Math.max(last*(k===n-1?1-sm(40.6,41.6,t)*.5:1),0):1})}
  const cap=up?1:HEROES[0][1]*Math.min(heroScale(),innerHeight*band/568)*.985/innerWidth;for(const c of L){c.w=c.a*(1+.55*c.on*(t<41.6?1:sm(42.3,41.6,t)));sum+=c.w}const all=Math.min(1,sum*cap/1.55);let x=.5-all/2;for(const c of L){c.w=sum?c.w/sum*all:0;c.x=x;x+=c.w}return L}
function five(t){            // 6: five panels, one for every half bar
  const up=A<1,L=columns(t),b=1-barFor(t),sl=up?0:.055,zoom=K(t,[[CUT[4],0],[42.3,.4],[42.4,.0,out],[45.3,1,line]]);
  G.start();
  if(t<42.3)for(const c of L){const q=c.a>0?cl(c.a)*(c.k<4?1-sm(beatOf(c.k+1),beatOf(c.k+1)+.4,t):1):0;if(q<=.01)continue;const[n,w,h]=HEROES[c.k],z=.92-(t-beatOf(c.k))*.02,hw=A<1?h/2*A*z:w/2*z;G.pic({cx:w/2,cy:h*.42,hw,hh:hw/A,m:[(t-beatOf(c.k))*9,0,0],v:[w/2,h/2],r:0},{i:n+'bg',s:[w,h],z:[.2,.2],soft:3.2,g:.34,sat:.9,a:q})}
  for(const c of L){if(c.w<=.002)continue;const[n,w,h,fx,fy,tint]=HEROES[c.k],S=[w,h],t0=beatOf(c.k),age=t-t0,drop=(1-Math.min(1,c.a))*(c.k%2?-1:1),sla=hit(t,42.35,.8);
    const eL=c.k===0?sl*1.2*sm(.05,0,c.x):0,eR=c.k===4?sl*1.2*sm(.95,1,c.x+c.w):0;    // the outer panels fill the corners of the screen
    let V;const push=.04+.10*sm(0,4,age)+zoom*.05;
    if(up){const q=Math.min(1,h*.95/(w*.98/A*c.w*b)),hw=w/2*.98*(1-push*.5)*q,hh=hw/A;const mid=c.x+c.w/2,Y=(1-b)/2+b*mid,y0=c.x*b-b/2,cy=cl(fy-(Y-.5)*2*hh,2-y0*2*hh,Math.max(2-y0*2*hh,h-2-(y0+c.w*b)*2*hh));V={cx:w/2+drop*w,cy,hw,hh,m:[0,0,0],v:[fx,fy],r:0};c.box=[0,(1-b)/2+b*c.x,1,b*c.w]}
    else{const sc=Math.min(heroScale()*(1+.0),innerHeight*b/h*1.03)*(1+push*.45),hw=innerWidth/2/sc,hh=innerHeight/2/sc,X=c.x+c.w/2,vis=c.w*innerWidth/2/sc,cx=cl(fx,vis+4+eL*hw,w-vis-4-eR*hw)-(X-.5)*2*hw,room=Math.max(0,h/2-hh*b);V={cx,cy:h/2-room*.9+drop*h*1.15,hw,hh,m:[0,0,0],v:[fx,h*.45],r:0};c.box=[c.x,(1-b)/2,c.w,b]}
    V.m=[wob(t*.5,c.k)*8+(age-2)*2.4,wob(t*.4,c.k+3)*4,push];V.r=wob(t*9,c.k)*(hit(t,t0+.1,.5)+sla*.7)*.006;V.cy+=wob(t*11,c.k)*(hit(t,t0+.12,.5)+sla)*7;
    const lit=mix(.34,1,c.on),fl=hit(t,t0+.08,.7),st=c.k===4?Math.max(0,wob(t*5)*wob(t*1.9)*2.4)+fl:0,pul=c.k===1||c.k===3?.55+.35*wob(t*2.6,c.k):c.k===2?.4+.25*wob(t*3.4):.25;
    const x0=c.box[0]*2-1,x1=x0+c.box[2]*2,clip=up?[-9,9,0,1]:[x0-eL,x1+eR,sl,1.6/innerWidth*2],fk=c.k?1:.45,glow=[[c.k===1?70:c.k===3?80:c.k===4?380:120,c.k===4?120:c.k===2?420:120,c.k===4?420:300,(pul+st*.6+fl*.9*fk)*lit,tint],[w*.5,h*.15,w,(.12+fl*fk+sla*.6*fk)*lit,tint]];
    if(up){V.box=c.box;G.g?.enable(G.g.SCISSOR_TEST);const q=cvs;G.g?.scissor(0,Math.round((1-c.box[1]-c.box[3])*q.height)+1,q.width,Math.max(0,Math.round(c.box[3]*q.height)-2))}
    G.pic(V,{i:n+'bg',s:S,r:[0,0,w,h],z:[.2,.2],g:lit*(.7+st*.5+fl*.3),l:glow,clip,soft:.6});
    if(c.k===4)G.pic(V,{i:n,s:S,z:[.2,.2],g:lit*(.5+st*.8),clip,l:glow});
    if(c.k===1||c.k===3)G.flm(V,{p:c.k===1?[64,74,34,84]:[92,92,36,66],z:3.6,se:c.k,f:.0001});
    G.pic(V,{i:n,s:S,k:n+'m',kc:[1,0,0],hero:1,d:n+'z',z:[.30,.62],g:lit*(.92+fl*.25+sla*.2),l:glow,clip,con:.18});
    if(!up&&G.g){G.g.enable(G.g.SCISSOR_TEST);G.g.scissor(Math.round((c.box[0]-sl*.25)*cvs.width),0,Math.round((c.box[2]+sl*.5)*cvs.width),cvs.height)}
    if(G.gl){const e=c.k===4?{v:[-90,320,4,0],px:[.7,1.8],st:3,c:[.6,.72,.85],a:.45*lit}:c.k===0?{v:[14,-10,8,0],px:[.8,2.2],c:[.8,.7,.5],a:.4*lit}:{v:[8,-46,12,0],px:[.8,2.6],st:1,add:1,tw:.6,c:tint,c2:[1,1,.85],a:.9*lit};G.dot(V,{box:[-40,-40,w+80,h+80],z:[1,2.4],n:90,...e})}
    G.g?.disable(G.g.SCISSOR_TEST)}
  return{fade:sm(CUT[5]+.02,CUT[5]-.12,t),bloom:.6,th:.6,vig:.35,flash:[1,.9,.75,hit(t,42.35,.35)*.4],zb:hit(t,42.35,.4)*.06,fine:1}}

/* the cards of the answer: when each leaves the hand, and its place in the wall */
const WALL=DECK.map((id,i)=>{const n=DECK.length,k=i/(n-1),a=mix(-3.02,-.22,k);return{i,a,x:742+Math.cos(a)*mix(212,196,k),y:712+Math.sin(a)*216,t:48.35+((i*5)%n)*.115,s:rnd(i+3)}});
function answer(t){          // 7: the dragon, the company, the breath, and the names that answer
  const roar=hit(t,47.95,1.5),w0=CUT[5],br=sm(49.35,49.75,t),hot=br*(1+.18*wob(t*7)),wall=sm(50.3,50.95,t),bur=sm(51.9,52.95,t);
  const V=view(KS,K(t,[[w0,[740,690,640]],[47.7,[880,520,1180]],[48.9,[930,470,1420],out],[50.8,[850,535,1110]],[52.2,[846,540,1070]],[53.7,[815,590,820],x=>x*x]]),K(t,[[w0,[760,690,430]],[47.7,[840,560,800]],[48.9,[900,500,930],out],[50.8,[800,550,800]],[52.2,[798,555,780]],[53.7,[770,610,640],x=>x*x]]),
    [K(t,[[w0,-110],[48.9,10],[53.7,70]]),K(t,[[w0,40],[48.9,-10],[53.7,16]]),K(t,[[w0,.42],[48.9,.02],[53.7,.2]])],[870,500],roar*9+br*3.2+bur*7+hit(t,50.85,.7)*9,wob(t*.4)*.004);
  const head=K(t,[[w0,.10],[47.1,.02],[47.75,.15],[48.05,-.10,out],[49.1,-.02],[49.5,-.09,out],[53,-.07]]),chest=Math.max(sm(46.4,47.9,t)*(1-sm(48.2,48.9,t)*.5),sm(48.8,49.5,t));
  const l=[[930,520,520,hot*1.7,[1,.5,.16]],[885,552,400,hot*wall*1.5,[1,.6,.24]],[1190,470,330,chest*(1.1+.3*wob(t*3)),[1,.3,.08]],[776,618,120,.32+.12*wob(t*2.2)+wall*.5,[.2,1,.95]],[742,650,330,wall*(.42+bur*1.5),[1,.8,.45]],[960,330,190,.25+roar*.8,[1,.4,.1]]];
  const card=(c,front)=>{const e=t-c.t;if(e<=0)return;const f=io(cl(e/1.75)),z0=1.72+c.s*.2,sw=c.a-(1-f)*(3.2+c.s*2),R=mix(40,1,f),x=mix(772,c.x,f)+Math.sin(sw*1.7+c.s*6)*(1-f)*170*sm(0,.35,e),y=mix(640,c.y,f)-Math.sin(f*3.14)*120+wob(t*.9,c.i)*3,turn=(1-f)*(9+c.s*5)+wob(t*.8,c.i*2)*.16,back=Math.cos(turn)<0,i=back?14:c.i,s=mix(18,50,sm(0,.8,e))*(1+wall*.06),im=hit(t,50.85+Math.abs(c.i-9)*.035,.6);
    G.spr(V,{i:'deck',at:[i%5*204/1024,(i/5|0)*286/1024,204/1024,286/1024],p:[x-im*9,y+im*7,s,s*1.4],z:z0,rot:(c.a+1.57)*.42*f+(1-f)*Math.sin(e*3+c.s*7)*.5,turn,flip:back,g:.72+hot*.35+wall*.25,glow:hit(e,0,.9)*.9+wall*.10+im*.8+bur*.75,a:1,soft:-.4})};
  great(V,{near:0,head,wing:Math.sin(t*1.25)*.03+roar*.05-K(t,[[46.5,0],[47.75,.07],[48.1,-.05,out],[49.6,0]]),lava:chest*.9+hot*.4,l,g:K(t,[[w0,.5],[47.9,.85],[49.3,.72],[51,.62]]),haze:.5,haze2:K(t,[[w0,.85],[47.8,.35],[53,.3]]),men:.95,
    mid(){for(const c of WALL)if(t-c.t<.9)card(c);
      if(br>0){const f=K(t,[[49.35,0],[50.0,.62,line],[50.7,1.25,out]]);for(const[q,a,k]of[[1,1.02,1],[4,.98,.8]])G.flm(V,{m:2,p:[888+3*q,549,92,92*k],rot:Math.PI-.84*a,z:2.02,se:q,f,hot:1.05,a:br*sm(53.1,52.9,t)})}
      if(wall>0)G.flm(V,{m:4,p:[742,712,345,358],z:2,se:-.85,f:mix(.3,1.9,wall)*(1+bur*.25),hot:1.05,a:1});
      for(const c of WALL)if(t-c.t>=.9)card(c);
      if(wall>0){G.flm(V,{m:4,p:[742,712,352,365],z:1.72,se:-.85,f:.95*wall,hot:.9,a:.42});G.flm(V,{m:3,p:[893,548,88,80],z:1.7,se:8,f:.8*wall,hot:1,a:wall*.75})}
      if(t>50.85)G.dot(V,{box:[888,550,70,70],v:[-10,150,560,1.7],age:(t-50.85)%.75,life:.95,c:[1,.45,.1],c2:[1,.92,.6],add:1,px:[1,3.4],z:[1.5,2.2],st:2.6,n:300,a:wall})},
    front(){G.dot(V,{box:[500,480,520,330],v:[4,-70,14,0],c:[1,.72,.3],c2:[1,1,.85],add:1,a:sm(48.3,49.4,t)*.9,tw:.7,px:[.7,2.2],z:[1.4,2.4],n:160,st:1});}});
  /* big cards rise past the lens */
  const N=view([1700,956],[850,478,1700],[850,478,956],[0,0,0],[850,478]);for(let i=0;i<7;i++){const t0=48.75+i*.27,e=(t-t0)/1.5;if(e<=0||e>=1)continue;const sd=i%2?1:-1,x=850+sd*(A<1?90+rnd(i)*110:330+rnd(i)*330),y=mix(1250,-330,e),tu=sd*(e*5.2-2.4+rnd(i+.5)),bk=Math.cos(tu)<0,q=bk?14:(i*3+1)%14,s=(A<1?150:210)+rnd(i+.2)*90;
    G.spr(N,{i:'deck',at:[q%5*204/1024,(q/5|0)*286/1024,204/1024,286/1024],p:[x+Math.sin(e*4+i)*40,y,s,s*1.4],z:1,turn:tu,flip:bk,rot:sd*(.28-e*.4),g:.62+hot*.4,glow:.04,soft:-.5})}
  G.dot(V,{box:[0,0,1700,1000],v:[60,-60,18,0],c:[1,.36,.07],c2:[1,.86,.5],add:1,a:.95,tw:.5,px:[1.1,3],z:[.8,3.4],n:480,st:1.6});
  return{fade:sm(0,.25,t-w0),bloom:mix(.75,1.2,bur),th:.5,vig:.55,flash:[1,.88,.62,Math.max(sm(53.0,53.58,t),hit(t,50.85,.4)*.3)],zb:roar*.035+bur*.05,chr:roar*.006+hit(t,50.85,.5)*.006,heat:[.006*br,-.7,.5]}}

function lands(t){           // 8: the smoke clears, and it is the title screen
  const h=home(),e=K(t,[[CUT[6],1],[58.9,0,x=>1-(1-x)**2.6]]),V={...h,m:[e*70,e*-22,e*.30],v:[960,430],r:0};V.hw=h.hw*(1-.06*e);V.hh=h.hh*(1-.06*e);const sh=hit(t,CUT[6],1)*10;V.cx+=wob(t*9)*sh*(h.hw/640);V.cy+=wob(t*10,3)*sh*(h.hw/640);
  const k=sm(59,58,t);great(V,{g:1,wing:Math.sin(t*1.25)*.03*k,head:K(t,[[CUT[6],-.07],[56.6,.012],[58.9,0]]),lava:.35*k*(1+.4*wob(t*2)),haze:.4*k,haze2:.45*k,l:[[960,330,240,.3*k,[1,.4,.1]],[742,690,300,.5*hit(t,CUT[6],3),[1,.7,.36]]]});
  const s=sm(58,59.2,t);if(s>0)G.pic(V,{i:'key',s:KS,a:s});
  const f=sm(60.4,59.2,t);G.dot(V,{box:[-60,-60,1820,1080],v:[34,-64,18,0],c:[1,.38,.08],c2:[1,.86,.5],add:1,a:.95*f,tw:.5,px:[1.1,3.2],z:[.8,3.4],n:420,st:1.4});
  if(t<57)G.dot(V,{box:[760,600,300,200],v:[30,-30,900,1.5],age:t-CUT[6],life:3.2,c:[1,.55,.16],c2:[1,.95,.7],add:1,px:[1.2,4.4],z:[1,2.4],st:1.6,n:600});
  return{fade:1,flash:[1,.88,.62,sm(CUT[6]+.6,CUT[6]-.12,t)**2],bloom:.75*k,vig:.4*k,grain:.026*k,bar:0}}
const SHOT=[road,crowned,wakes,burns,five,answer,lands];
const shotAt=t=>{let i=6;while(i&&t<CUT[i])i--;return i};
function barFor(t){const b=barBase(),i=shotAt(t);let v=b;if(i===4&&A>=1)v=Math.max(b,1-568*heroScale()/innerHeight*.99);if(t<1.2)v=mix(1,b,sm(0,1.4,t+.3));return t>=CUT[6]?b*sm(CUT[6]+1.1,CUT[6],t)**2:v}

/* ---- the words ---- */
const SAY=[[0,2.3,7.9,[5.1]],[1,9.4,16.5,[12.45]],[2,17.8,20.6],[3,20.9,25.1,[22.75]],[4,26.1,33.4,[29.1,31.25]],[5,34.75,44.7,[40.7]],[6,46.1,53.1,[51.1]]];     // each part comes with the narrator's voice
/* every line in its parts, each with the time when it comes */
const parts=(s,n)=>n===5||n===6?s.split(/(?<=\.) /):n===4?s.split(/(?<=,) /):s.split(/(?<=,) /);
function words(){const p=box.querySelector('.lines');p.innerHTML='';box.says=SAY.map(([n,a,b,more=[]])=>{const e=document.createElement('p');e.hidden=true;const w=[];parts(LORE.film[n]||'',n).forEach((q,j)=>{const t0=j?more[j-1]??a+j*1.2:a;q.split(' ').forEach((x,k)=>{const s=document.createElement('span');s.textContent=x;e.append(s,' ');w.push([s,t0+k*.085])})});p.append(e);return{e,a,b,w}})}
function text(t){for(const l of box.says){const on=t>=l.a-.05&&t<l.b+.5;l.e.hidden=!on;if(!on)continue;l.e.style.opacity=calmly?1:sm(l.b+.45,l.b,t);for(const[s,t0]of l.w){const k=calmly?1:out(cl((t-t0)/.7));s.style.opacity=k;s.style.transform=k<1?`translateY(${(1-k)*.45}em)`:''}}
  const i=shotAt(t),N=box.querySelector('.names');N.hidden=i!==4||!!reel;if(i===4&&!reel){const L=columns(t);HEROES.forEach(([n],k)=>{const s=N.children[k],c=L[k],o=cl((t-beatOf(k)-.2)/.35)*sm(CUT[5]-.05,CUT[5]-.35,t)*mix(.72,1,c.on),b=barFor(t);s.style.opacity=o;if(A<1){s.style.left='auto';s.style.right='5vw';s.style.top=((b/2+(1-b)*(c.x+c.w))*100)+'%';s.style.transform='translateY(-120%)'}else{s.style.right='';s.style.left=(c.x+c.w/2)*100-1.4+'%';s.style.top=(1-b/2)*100+'%';s.style.transform=`translate(-50%,${-150+(1-out(o))*40}%)`}})}
  box.querySelector('[data-skip]').style.opacity=t>58.8?sm(59.8,58.8,t):'';
  /* the name falls exactly onto the one of the title screen */
  const g=box.querySelector('.ttl'),h=box.querySelector('h1'),on=t>=CUT[6];g.hidden=!on;if(on){const e=calmly?1:cl((t-CUT[6])/.42),k=1-out(e),hot=calmly?0:sm(CUT[6]+2.6,CUT[6]+.1,t);box.querySelector('.shade').style.opacity=sm(CUT[6]+.1,CUT[6]+1.2,t);h.style.opacity=cl(e*4);h.style.transform=k>0?`scale(${1+k*.7})`:'';h.style.filter=hot>0?`brightness(${1+hot*.7}) drop-shadow(0 0 ${hot*34}px rgba(255,140,50,${hot*.9}))`:''}}

/* ---- sound ----
   All effects are one finished track in step with the film (music/film.mp3, made by tools/film-sound.py). It starts on the
   same instant as the music, so the two cannot drift apart. */
/* when the narrator speaks; the music steps back for him (the same times as SPOKEN in the tool) */
const VOICE=[[2.3,7.4],[9.45,15.2],[17.85,19.3],[20.95,25.2],[26.15,32.2],[34.8,37.3],[40.75,41.75],[46.15,47.45],[51.15,53]];
const LOUD=1.8,QUIET=.72,NOISE=1,fxBuf={};
const track=()=>{const n=reel?'reel':'film';return fxBuf[n]||=fetch(`music/${n}.mp3`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>AC.decodeAudioData(b)).catch(()=>{fxBuf[n]=null;return null})};
/* t0: the moment on the sound clock when the film began */
function effects(b,t0){const s=AC.createBufferSource(),g=AC.createGain(),t=AC.currentTime+.02,d=Math.max(0,t-t0);if(d>b.duration-.1)return null;s.buffer=b;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(NOISE*VOL.fx,t+(d>.2?.25:.02));s.connect(g);g.connect(master);s.start(Math.max(t,t0),d);return{s,g}}
const hush1=e=>{if(!e)return;const t=AC.currentTime;e.g.gain.cancelScheduledValues(t);e.g.gain.setTargetAtTime(0,t,.12);e.s.stop(t+.9)};

/* ---- the clips ---- */
const LAST=CUT[6];let reel=null,reelUrl=null;          // reel: the video element while the clips are used
const wide=()=>!calm&&!Film.flat&&innerWidth>=innerHeight;
/* the whole file at once, so that jumping in it never waits for the network */
const fetchReel=()=>reelUrl||=fetch('art/film/reel.mp4').then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>URL.createObjectURL(new Blob([b],{type:'video/mp4'}))).catch(()=>{reelUrl=null;return null});
function openReel(src){return new Promise(ok=>{if(!src)return ok(null);const v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';v.disablePictureInPicture=true;v.setAttribute('aria-hidden','true');v.className='reel';v.oncanplay=()=>ok(v);v.onerror=()=>ok(null);v.src=src;v.load()})}
const loadReel=async()=>await openReel(await fetchReel())||await openReel('art/film/reel.mp4');
/* the picture follows the film time: small gaps by a slightly other speed, big ones by a jump */
function follow(t){if(t>=LAST){reel.pause();return}if(reel.paused)reel.play().catch(()=>{});const d=t-reel.currentTime;if(Math.abs(d)>.3){if(!reel.seeking)reel.currentTime=t+.04}else reel.playbackRate=Math.abs(d)<.03?1:1+cl(d*.6,-.08,.08)}

/* ---- running it ---- */
let calmly=false,sc=1,slow=0,lastDraw=-1,held=false;
function fitTo(){const w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio||1,2);W=w;H=h;A=w/h;let s=Math.min(d,Math.sqrt(2.3e6/(w*h)))*sc;if(!G.gl)s=Math.min(s,1);G.size(Math.max(2,Math.round(w*s)),Math.max(2,Math.round(h*s)));lay();lastDraw=-1}
/* copy place and look of the name from the title screen */
function lay(){const a=document.querySelector('#title h1'),h=box.querySelector('h1'),b=document.querySelector('#title .bgp');if(a){const r=a.getBoundingClientRect(),c=getComputedStyle(a);if(r.width){h.textContent=a.textContent;h.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width+8}px;height:${r.height}px;font:${c.fontWeight} ${c.fontSize}/${c.lineHeight} var(--disp);color:${c.color};text-shadow:${c.textShadow};letter-spacing:${c.letterSpacing}`}}if(b)box.querySelector('.shade').style.background=getComputedStyle(b,'::after').background}
function draw(t){T=t;const i=shotAt(t);G.start();const o=SHOT[i](t);if(reel)o.bar=0;else if(o.bar===undefined||i===6)o.bar=barFor(t);if(!G.gl&&i===4)o.vig=0;G.end(o)}
/* calm: one still picture for each part, softly changing */
function calmDraw(t){const i=shotAt(t);if(lastDraw!==i){const o=box.querySelector('.old');if(lastDraw>=0){o.width=cvs.width;o.height=cvs.height;o.getContext('2d').drawImage(cvs,0,0)}lastDraw=i;box.since=t;draw(STILL[i])}
  box.querySelector('.old').style.opacity=sm(box.since+1.1,box.since,t)}
function show1(t){if(reel&&t<LAST){T=t;reel.hidden=false;if(t>LAST-.6&&!reel.ready1){reel.ready1=true;draw(LAST);T=t}}else{if(reel)reel.hidden=true;if(calmly)calmDraw(t);else draw(t)}box.classList.toggle('clips',!!reel&&t<LAST);if(reel)box.style.setProperty('--dim',sm(LAST-.15,LAST-.45,t));text(t)}
async function build(){if(box)return true;img={};box=document.createElement('div');box.id='film';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','Opening film');
  box.innerHTML='<canvas aria-hidden="true"></canvas><canvas class="old" aria-hidden="true"></canvas><div class="ttl" hidden aria-hidden="true"><div class="shade"></div><h1>Wyrmgrave</h1></div><div class="names" hidden></div><div class="lines" aria-live="polite"></div><div class="card0"><button class="btn" data-go>Begin the tale</button></div><button class="btn quiet" data-skip>Skip</button>';
  box.querySelector('.names').innerHTML=HEROES.map(([k])=>`<b>${HERO[k]?.n||''}</b>`).join('');document.body.append(box);cvs=box.querySelector('canvas');words();calmly=!!calm;
  const clips=wide()?Promise.race([loadReel(),new Promise(r=>setTimeout(r,12000,null))]):null;const got=await Promise.race([Promise.all([...Object.entries(FILES).map(([n,s])=>load(n,s)),cards().catch(()=>0)]).then(()=>true),new Promise(r=>setTimeout(r,20000,false))]);
  if(!box)return false;if(!got||NEED.some(n=>!img[n]))throw Error('pictures of the film are missing');img.shadow=shadow();img.spear=spear();
  if(!Film.flat)try{G=gpu(cvs)}catch(e){console.warn('film:',e.message);G=null}
  if(!G){const c=document.createElement('canvas');cvs.replaceWith(c);cvs=c;G=plain(c)}
  cvs.addEventListener('webglcontextlost',()=>run?.stop());fitTo();const v=await clips;if(!box)return false;if(v&&wide()){reel=v;v.hidden=true;box.querySelector('.old').after(v)}return true}
/* the mask of the shadow becomes a black shape */
function shadow(){const m=img.shade,c=document.createElement('canvas');c.width=512;c.height=512;if(!m)return c;const x=c.getContext('2d');x.drawImage(m,0,0,512,512);const d=x.getImageData(0,0,512,512);for(let i=0;i<d.data.length;i+=4){d.data[i+3]=d.data[i];d.data[i]=d.data[i+1]=d.data[i+2]=0}x.putImageData(d,0,0);return c}
/* a spear with a torn pennant, for the kneeling ranks */
function spear(){const c=document.createElement('canvas');c.width=128;c.height=512;const x=c.getContext('2d'),p=(f,...a)=>{x.fillStyle=f;x.beginPath();a.forEach(([u,v],i)=>i?x.lineTo(u,v):x.moveTo(u,v));x.fill()};
  p('#6d5a48',[58,60],[63,60],[65,512],[56,512]);p('#b9b4a8',[60.5,4],[68,34],[62.5,62],[58.5,62],[53,34]);p('#7a2a22',[64,70],[122,84],[96,104],[118,126],[92,136],[104,158],[64,150]);p('#54201c',[64,112],[92,118],[88,136],[64,132]);return c}
function drop(){const b=box;box=null;reel?.pause();reel=null;G?.free();G=null;img={};b?.remove()}
/* the music starts at its first bar; the film then keeps step with it */
async function song(){try{if(!context())return;await Promise.race([AC.resume(),new Promise(r=>setTimeout(r,400))]);if(VOL.music)await Promise.race([piece('title').catch(()=>{}),new Promise(r=>setTimeout(r,1500))]);if(!run)return;if(MUS.now){fade(MUS.now,.2);MUS.now=null}MUS.at.title=0;MUS.want=null;music('title')}catch{}}
async function play(now){if(run)return run.done;let over;const done=new Promise(r=>over=r),me=run={done,stop(){},on:false};const was=typeof MUS!=='undefined'?MUS.want:null;
  let raf=0,last=0,snd=null;const keep=document.activeElement,hush=()=>{if(document.hidden)reel?.pause();if(AC&&me.on)document.hidden?AC.suspend().catch(()=>{}):AC.resume().catch(()=>{});last=0};
  const stop=me.stop=async()=>{if(me.gone)return;me.gone=true;cancelAnimationFrame(raf);if(!me.end)hush1(snd);removeEventListener('resize',size);removeEventListener('keydown',key,true);document.removeEventListener('visibilitychange',hush);
    if(me.m&&me.m===MUS.now)me.m.g.gain.cancelScheduledValues(AC.currentTime),me.m.g.gain.setTargetAtTime(1,AC.currentTime,.9);if(AC?.state==='suspended'&&!document.hidden&&me.on)AC.resume().catch(()=>{});if(typeof MUS!=='undefined'&&!MUS.want)try{score()}catch{music(was)}
    const b=box;if(b){b.classList.add('off');b.style.pointerEvents='none';const t0=performance.now();await new Promise(r=>{const f=()=>{const k=cl((performance.now()-t0)/(me.end?500:350));b.style.opacity=1-k;k<1&&!document.hidden?requestAnimationFrame(f):r()};f()})}
    drop();run=null;keep?.isConnected&&keep.focus?.({preventScroll:true});over()};
  const size=()=>{if(!G)return;fitTo();if(me.on)show1(T);else wait()};
  const key=e=>{if(e.key==='Escape'){e.preventDefault();stop()}else if(e.key==='Tab'){const f=[...box.querySelectorAll('button')].filter(b=>b.offsetParent),i=f.indexOf(document.activeElement);e.preventDefault();f[(i+(e.shiftKey?-1:1)+f.length)%f.length]?.focus()}else if(!me.on&&(e.key==='Enter'||e.key===' ')&&!box?.contains(document.activeElement)){e.preventDefault();begin()}e.stopPropagation()};
  /* the start card: ash falling in the dark */
  const wait=()=>{T=me.w||0;G.start();const V=view([1700,956],[850,478,1700],[850,478,956],[0,0,0],[850,478]);G.dot(V,{box:[-100,-100,1900,1160],v:[-22,40,18,0],c:[.5,.44,.41],a:.75,px:[1.6,7],z:[.6,2.8],st:1.9,n:calmly?60:340});G.fog(V,{z:3,s:420,c:[.34,.10,.04,.5],th:.36,v:[.03,-.02],y0:430,y1:1000});if(!calmly)G.dot(V,{box:[-100,300,1900,760],v:[10,-34,16,0],c:[1,.36,.07],c2:[1,.86,.5],add:1,a:.9,tw:.8,px:[2,4.4],z:[.9,2],n:60});G.end({bar:0,vig:.7,bloom:.5,fade:1-(me.fadeOut||0)})};
  /* the sound is ready before the first picture, so no word of the narrator is missed */
  let begun=0;const begin=async()=>{if(begun||me.gone)return;begun=1;const c=box.querySelector('.card0');c.classList.add('off');box.querySelector('[data-skip]').focus({preventScroll:true});const t0=performance.now(),s=(VOL.fx&&context()?Promise.race([track().then(b=>me.fx=b),new Promise(r=>setTimeout(r,5000))]):Promise.resolve()).then(song);while(performance.now()-t0<550){me.fadeOut=(performance.now()-t0)/550;await new Promise(r=>setTimeout(r,16));if(me.gone)return}await s;if(me.gone)return;c.remove();T=0;last=0;me.on=true};
  const tick=n=>{if(me.gone)return;raf=requestAnimationFrame(tick);const dt=last?Math.min(.1,(n-last)/1000):0,real=last?n-last:0;last=n;if(document.hidden)return;
    try{if(!me.on){me.w=(me.w||0)+dt;if(!calmly||!me.drew){wait();me.drew=1}return}
      if(held)return;let t=T+dt;if(calmly)t=(me.t??0)+dt;const m=typeof MUS!=='undefined'&&MUS.now?.n==='title'&&AC?.state==='running'&&MUS.now;if(m){const d=AC.currentTime-m.t0-(AC.outputLatency||0)-t;if(d>-3&&d<3)t+=Math.abs(d)>.25?d:d*.08;if(!me.m&&(me.fx||!VOL.fx||t>1.5)&&d>-3&&AC.currentTime>m.t0+.3){me.m=m;const g=m.g.gain,at=k=>Math.max(AC.currentTime,m.t0+k);g.setTargetAtTime(LOUD,AC.currentTime,.4);if(me.fx)for(const[a,b]of VOICE)if(b>t){g.setTargetAtTime(QUIET,at(a-.25),.12);g.setTargetAtTime(LOUD,at(b),.35)}}}   // here the music leads
      t=Math.max(t,me.t??0);me.t=t;if(!snd&&me.fx&&AC?.state==='running'&&(m||!VOL.music||t>1.2))snd=effects(me.fx,m?m.t0:AC.currentTime-(AC.outputLatency||0)-t)||{};
      if(t>=END){show1(END);me.end=true;return stop()}if(reel)follow(t);show1(t);
      if(!calmly&&t>1&&!(reel&&t<LAST+1)){slow=real>24?slow+1:Math.max(0,slow-.5);if(slow>24&&sc>.5){sc*=.8;slow=0;fitTo()}}   // a weak graphics chip gets fewer pixels, not fewer frames
    }catch(e){console.warn('film:',e);stop()}};
  addEventListener('keydown',key,true);if(typeof MUS!=='undefined')music(null,.4);
  try{if(!await build()||me.gone){stop();return done}}catch(e){console.warn('film:',e.message);stop();return done}
  box.querySelector('[data-skip]').onclick=stop;box.querySelector('[data-go]').onclick=begin;addEventListener('resize',size);document.addEventListener('visibilitychange',hush);if((VOL.music||VOL.fx)&&context()){if(VOL.fx)track();if(VOL.music)piece('title').catch(()=>{})}
  box.classList.add('ready');wait();if(now){begin()}else box.querySelector('[data-go]').focus({preventScroll:true});raf=requestAnimationFrame(tick);return done}
/* for tests: show one moment and stay there */
async function at(t){held=true;if(!box)await build();box.classList.add('ready');box.querySelector('.card0')?.remove();if(reel&&t<LAST){const v=reel;await new Promise(r=>{v.onseeked=r;v.currentTime=t+.01;setTimeout(r,3000)})}show1(t);return shotAt(t)}
return{play,at,/* fetch the clips early, while the player still reads the title */warm(){if(wide()&&!navigator.connection?.saveData)fetchReel()},drop:()=>{held=false;drop()},flat:false,END,get time(){return calmly?run?.t??T:T}}})();
