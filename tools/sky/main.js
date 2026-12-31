import {WebGLRenderer,Scene,PerspectiveCamera,Matrix4,Vector2,Vector3,Group,Mesh,Points,BufferGeometry,BufferAttribute,Float32BufferAttribute,MeshStandardMaterial,MeshBasicMaterial,ShaderMaterial,HemisphereLight,DirectionalLight,PCFShadowMap,NoToneMapping,NeutralToneMapping,PMREMGenerator,Texture,CanvasTexture,SRGBColorSpace,RepeatWrapping,DoubleSide,FrontSide,AdditiveBlending,PlaneGeometry,Color,DataTexture,RGBAFormat,FloatType,NearestFilter,InstancedBufferGeometry,InstancedBufferAttribute,GreaterDepth} from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {ITEMS as SHOW,NODES,LINKS} from './items.js';import META from '../../src/sky/sky.json';import {constellation} from './links.js';
// window.SKY comes from the page: root, items (name, line, go ... from data/projects.json), circles and links (data/links.json), solo (one item, on its own page)
const CFG=self.SKY,SOLO=!!CFG.solo,ITEMS=CFG.items.map(d=>({...SHOW.find(x=>x.id===d.id),...d})),NI=ITEMS.length,FILE=f=>CFG.root+'assets/sky/'+f;
const gun=async f=>{const r=await fetch(FILE(f));if(!r.ok)throw new Error(f+' '+r.status);if(!self.DecompressionStream)throw new Error('old browser');return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()};
const $=(s,r=document)=>r.querySelector(s),clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t;
let RM=matchMedia('(prefers-reduced-motion:reduce)').matches,still=RM;
const sec=$('#sky'),cv=$('#gl'),labs=$('.labs');
let sd=11;const rnd=()=>{sd=(Math.imul(sd,1664525)+1013904223)>>>0;return sd/4294967296};
// one cycle, in seconds: [stars end, gathered, code read, shape made, solid starts, solid, coloured, real ends, gone]
const T={s:.8,g:2.8,c:3.8,m:5.7,h:5.85,f:7.45,k:7.85,r:10.35,x:11.8};
// the caret starts typing while the last letters are still drifting in, and is done just before the code turns into the shape
const Y0=2.1,Y1=3.5;
// an item with a story after its cutaway stops its clock here and plays that first
const HOLD=T.k+1.05;
const NOISE=`float hs(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
float frontH(vec3 p,vec2 ax){return (dot(p,vec3(.35,1.,.0))-ax.x)/(ax.y-ax.x)*.86+.02+vn(p*6.)*.12;}`;
const GREEN='vec3(.169,.91,.455)';
let R;try{R=new WebGLRenderer({canvas:cv,antialias:true,alpha:false,powerPreference:'high-performance'})}catch(e){document.body.classList.add('nogl');throw e}
R.setClearColor(0,1);R.autoClear=false;R.shadowMap.enabled=true;R.shadowMap.type=PCFShadowMap;
const env=(()=>{const p=new PMREMGenerator(R),t=p.fromScene(new RoomEnvironment(),.04).texture;p.dispose();return t})();
let dpr=Math.min(2,devicePixelRatio||1),W=1,H=1;
// ---------- letters
const atlas=(()=>{const c=document.createElement('canvas'),s=64;c.width=c.height=s*16;const x=c.getContext('2d');const draw=()=>{x.clearRect(0,0,c.width,c.height);x.fillStyle='#fff';x.font='600 50px "Geist Mono",ui-monospace,Menlo,monospace';x.textAlign='center';x.textBaseline='middle';for(let i=33;i<127;i++)x.fillText(String.fromCharCode(i),(i%16+.5)*s,((i>>4)+.54)*s);t.needsUpdate=true};const t=new CanvasTexture(c);t.flipY=false;draw();document.fonts.load('600 50px "Geist Mono"').then(draw,()=>{});return t})();
const KEY=/\b(if|return|const|let|for|function|def)\b/g;
function layout(code){const L=code.split('\n'),w=Math.max(...L.map(l=>l.length)),o=[];L.forEach((l,r)=>{const cls=new Uint8Array(l.length);for(const m of l.matchAll(KEY))cls.fill(1,m.index,m.index+m[0].length);for(const m of l.matchAll(/'[^']*'|\b[\d.]+\b|0x\w+/g))cls.fill(2,m.index,m.index+m[0].length);[...l].forEach((ch,k)=>{if(ch!==' ')o.push([(k-(w-1)/2)*.6,-(r-(L.length-1)/2)*1.22,ch.charCodeAt(0),cls[k],r/L.length])})});return{g:o,w:w*.6,h:L.length*1.22,rad:Math.max(...o.map(q=>Math.hypot(Math.abs(q[0])+.3,Math.abs(q[1])+.45)))}}
// ---------- dots, letters and stars
const NP=4200;
const PV=`attribute vec3 aP,aN,aC;attribute vec4 aS,aG,aR;uniform mat4 uMV,uPM;uniform vec2 uCt,uRes,uAx;uniform float uD,uT,uG,uM,uF,uX,uEm,uGl,uSp,uVis,uKeep,uLit,uY,uN;uniform vec3 uCa;varying vec4 vC;varying float vK,vCh,vRs;
${NOISE}
float ez(float x){return x*x*x*(x*(x*6.-15.)+10.);}
void main(){vec3 p=aP;vec4 mv=uMV*vec4(p,1.),cl=uPM*mv;vec3 n=normalize(mat3(uMV)*aN);vec2 sh=cl.xy/cl.w*uRes*.5;
 float tw=.6+.4*sin(uT*(1.+aR.z*2.)+aR.w*40.);
 float dr=uT*.035*(.4+aR.x);float a=aS.x+dr;vec2 st=uCt+vec2(cos(a),sin(a)*.92)*aS.y*uSp+vec2(sin(uT*.21+aR.y*9.),cos(uT*.17+aR.x*9.))*uSp*.03;
 float lead=step(.5,aS.z);
 // half gathered: every letter hangs loose and faint near its place until the caret reaches it
 float past=uY-aS.w;float ty=smoothstep(0.,.008,past);float hot0=ty*(1.-smoothstep(.0,.11,past));
 vec2 lo=lead>.5?(aR.zw-.5)*vec2(1.5,1.2)+vec2(sin(uT*2.1+aR.w*30.),cos(uT*1.7+aR.z*30.))*.16:vec2(cos(aR.w*6.283+uT*.7),sin(aR.w*6.283+uT*.7))*(.25+1.15*aR.z);
 vec2 cd=uCt+(aG.xy+lo*(1.-ty))*uEm;
 float g=clamp(uG*1.75-mix(aR.x,aS.w,.65)*.75,0.,1.);g=ez(g);
 float row=aS.w;float m=clamp(uM*1.8-(row*.5+aR.y*.3),0.,1.);m=ez(m);
 float h=frontH(p,uAx);
 float e=clamp(uX*1.75-(1.-h)*.75,0.,1.);float ee=e*e*(3.-2.*e);
 vec2 d=cd-st;vec2 q=mix(st,cd,g)+vec2(-d.y,d.x)*sin(g*3.14159)*.22*(aR.z-.5);
 vec2 d2=sh-cd;q=mix(q,sh,m)+vec2(-d2.y,d2.x)*sin(m*3.14159)*.35*(aR.w-.5);
 float out_=step(.0001,uX);
 if(out_>.5){vec2 d3=st-sh;q=mix(sh,st,ee)+vec2(-d3.y,d3.x)*sin(ee*3.14159)*.18*(aR.w-.5);}
 float star=out_>.5?ee:1.-g;
 float faint=mix(.1,1.,pow(aR.z,3.6));
 vec3 sc=mix(vec3(1.),${GREEN},step(.62,aR.w));
 // code
 float cls=aG.w;vec3 cc=cls<.5?${GREEN}:cls<1.5?vec3(1.):vec3(.72,.98,.82);
 // shape, lit
 float L=max(0.,dot(n,normalize(vec3(.45,.75,.55))));float fr=n.z;float lum=dot(aC,vec3(.3,.59,.11));
 vec3 hc=${GREEN}*(.34+.72*L+.4*lum)+vec3(1.)*pow(L,8.)*.6*(.4+lum);
 float near=1.-smoothstep(0.,.13,h-uF);float hot=near*step(.001,uF)*(1.-out_);
 hc=mix(hc,vec3(.85,1.,.92),hot*.85);
 vec3 rc=aC*(.45+.75*L)*uLit;
 float face=smoothstep(-.12,.2,fr);
 float letter=out_>.5?0.:mix(smoothstep(.0,.25,m),smoothstep(.45,.95,g),lead);
 vec3 col;float al,ps;
 float sz=(1.+aR.z*aR.z*1.7)*uD;
 if(out_>.5){col=mix(rc,sc,smoothstep(.1,.8,ee));al=mix(face,faint*tw,smoothstep(.2,1.,ee))*step(uF,h);ps=mix(2.1*uD,sz,ee);}
 else{float codeA=mix(.42*(1.-ty),mix(.3,1.,ty),lead);cc=mix(cc,vec3(.93,1.,.95),hot0);codeA=mix(codeA,1.,smoothstep(0.,.25,m));
  col=mix(sc,cc,smoothstep(.2,.8,g));col=mix(col,hc,smoothstep(.15,.9,m));
  al=mix(mix(faint*tw,1.,smoothstep(.0,.5,g)),1.,g)*mix(1.,codeA,g);al=mix(al,face,smoothstep(.6,1.,m));al*=step(uF,h);
  float gs=mix(uEm*(1.28+.2*hot0)*uD,uGl*uD*(1.+hot*.25),smoothstep(0.,.8,m));ps=mix(sz*1.15,gs,letter);}
 al*=step(aR.y+aR.z*.001,uKeep+star*0.);
 vK=letter;vRs=max(1.,ps/(sz*1.6));vCh=aG.z;vC=vec4(col,al*uVis);
 float z=cl.z/cl.w;float set=out_>.5?1.-step(.02,e):step(.985,m);
 gl_Position=vec4(q/(uRes*.5),mix(-.98,z-.0006/${NI}.,set),1.);gl_PointSize=al<.004?0.:ps;if(al<.004)gl_Position=vec4(9.);
 if(float(gl_VertexID)>uN-1.5){vK=1.;vCh=0.;vRs=1.;vC=vec4(.8,1.,.88,uCa.z*uVis);gl_Position=uCa.z>.01?vec4((uCt+uCa.xy*uEm)/(uRes*.5),-.99,1.):vec4(9.);gl_PointSize=uEm*1.3*uD;}}`;
const PF=`uniform sampler2D uAt;varying vec4 vC;varying float vK,vCh,vRs;void main(){vec2 c=gl_PointCoord;if(vK>.5&&vCh<.5){if(abs(c.x-.5)>.24||abs(c.y-.5)>.42)discard;gl_FragColor=vC;return;}float r=length(c-.5)*2.*(vK>.01?vRs:1.);float dot_=smoothstep(1.,.45,r);float a=dot_;if(vK>.01){vec2 cell=vec2(mod(vCh,16.),floor(vCh/16.));float t=texture2D(uAt,(cell+c)/16.).a;a=mix(dot_,t,vK);}a*=vC.a;if(a<.01)discard;gl_FragColor=vec4(vC.rgb,a);}`;
function makePoints(src,code){const g=new BufferGeometry(),n=src.n,lay=layout(code),G=lay.g.length;const S=new Float32Array(n*4),Q=new Float32Array(n*4),A=new Float32Array(n*4);
 for(let i=0;i<n;i++){const l=lay.g[i%G],lead=i<G;const far=rnd();S.set([rnd()*6.283,far<.8?.12+Math.pow(rnd(),.8)*1.75:1+rnd()*2.4,lead?1:0,(i%G)/G],i*4);const j=lead?0:.16;Q.set([l[0]+(rnd()-.5)*j,l[1]+(rnd()-.5)*j,l[2],l[3]],i*4);A.set([rnd(),lead?rnd()*.3:rnd(),rnd(),rnd()],i*4)}
 g.setAttribute('position',src.P);g.setAttribute('aP',src.P);g.setAttribute('aN',src.N);g.setAttribute('aC',src.C);g.setAttribute('aS',new BufferAttribute(S,4));g.setAttribute('aG',new BufferAttribute(Q,4));g.setAttribute('aR',new BufferAttribute(A,4));
 const u={uMV:{value:new Matrix4()},uPM:{value:new Matrix4()},uCt:{value:new Vector2()},uRes:{value:new Vector2()},uAx:{value:new Vector2(-1,1)},uAt:{value:atlas},uCa:{value:new Vector3()},uY:{value:0},uN:{value:n},uLit:{value:src.lit||1}};for(const k of['uD','uT','uG','uM','uF','uX','uEm','uGl','uSp','uVis','uKeep'])u[k]={value:0};
 const p=new Points(g,new ShaderMaterial({uniforms:u,vertexShader:PV,fragmentShader:PF,transparent:true,depthWrite:false}));p.frustumCulled=false;p.renderOrder=9;return{p,u,lay}}
// ---------- the real thing: its own materials, with a front that sweeps up it
const WEDGE_F=`float wz=(vOP.z+.76)/1.52*.9+vn(vOP*7.)*.1;if(wz>uW)discard;`;
const FRONT_F=`float fh=frontH(vOP,uAx);if(fh>uF)discard;`;
const TINT=`float kC=smoothstep(.0,.16,uK-fh);float lu=dot(gl_FragColor.rgb,vec3(.3,.59,.11));vec3 ho=${GREEN}*(.12+lu*1.15)+vec3(1.)*pow(lu,3.)*.5;gl_FragColor.rgb=mix(ho,gl_FragColor.rgb,kC);float ed=1.-smoothstep(0.,.045,uF-fh);gl_FragColor.rgb+=vec3(.5,1.,.7)*ed*uE;gl_FragColor.rgb*=uVis;`;
const hatch=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,64,64);x.strokeStyle='rgba(0,0,0,.34)';x.lineWidth=7;x.beginPath();for(const o of[-64,0,64]){x.moveTo(o-8,72);x.lineTo(o+72,-8)}x.stroke();const t=new CanvasTexture(c);t.wrapS=t.wrapT=RepeatWrapping;t.colorSpace=SRGBColorSpace;t.generateMipmaps=true;return t})();
function stuff(mat,U,o={}){mat.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
 s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\nattribute vec4 aM;varying vec4 vM;varying vec3 vOP;`).replace('#include <color_vertex>',`#include <color_vertex>\nvM=aM;vOP=(uPiv*vec4(position,1.)).xyz;\n#ifdef USE_COLOR\nvColor.rgb=mix(vColor.rgb/12.92,pow((vColor.rgb+.055)/1.055,vec3(2.4)),step(.04045,vColor.rgb));\n#endif`).replace('void main() {','uniform mat4 uPiv;\nvoid main() {');
 s.uniforms.uPiv={value:o.piv||new Matrix4()};
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec4 vM;varying vec3 vOP;uniform vec2 uAx;uniform float uF,uK,uE,uVis,uW;uniform sampler2D uHa;\n${NOISE}`).replace('#include <map_fragment>',`${FRONT_F}${o.wedge?WEDGE_F:''}\n#include <map_fragment>${o.hatch?`\n{vec3 q=vOP*13.;diffuseColor.rgb*=texture2D(uHa,vec2(q.z,length(q.xy)*sign(q.y))).rgb*1.12;}`:''}`).replace('#include <roughnessmap_fragment>','float roughnessFactor=vM.x;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vM.y;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*vM.z;').replace('#include <dithering_fragment>',TINT+(o.wedge?`{float d=uW-wz;gl_FragColor.rgb=mix(mix(gl_FragColor.rgb,${GREEN}*(.25+lu*1.3),.85),gl_FragColor.rgb,smoothstep(.02,.2,d));gl_FragColor.rgb+=vec3(.5,1.,.7)*(1.-smoothstep(0.,.03,d));}`:''))};mat.customProgramCacheKey=()=>'m'+(o.hatch?1:0)+(o.wedge?1:0);return mat}
async function unpack(id){const H=META[id],buf=await gun(id+'.bin');
 const at=(C,d,n,k=0)=>new BufferAttribute(new C(buf,d[0]+k,d[1]),n,true);
 const tex=await Promise.all(H.tex.map(async t=>{const b=new Blob([new Uint8Array(buf,t[0],t[1])],{type:'image/webp'});let im;try{im=await createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none'})}catch(e){im=new Image();im.src=URL.createObjectURL(b);await im.decode()}const x=new Texture(im);x.flipY=false;x.colorSpace=SRGBColorSpace;x.wrapS=x.wrapT=RepeatWrapping;x.repeat.set(32767/16000,32767/16000);x.anisotropy=4;x.needsUpdate=true;return x}));
 const game=/airship|ship|lighthouse/.test(id);const U={uAx:{value:new Vector2(-1,1)},uF:{value:0},uK:{value:0},uE:{value:1},uVis:{value:1},uW:{value:0},uHa:{value:hatch}};let wed=null;
 const grp=new Group(),movers=[];grp.scale.setScalar(32767/32000);
 for(const G of H.g){const ge=new BufferGeometry();ge.setAttribute('position',at(Int16Array,G.P,4));ge.setAttribute('normal',at(Int8Array,G.N,4));ge.setAttribute('color',at(Uint8Array,G.C,4));ge.setAttribute('aM',at(Uint8Array,G.M,4));if(G.U)ge.setAttribute('uv',at(Int16Array,G.U,2));ge.setIndex(new BufferAttribute(new(G.big?Uint32Array:Uint16Array)(buf,G.I[0],G.I[1]),1));
  // the 4th colour byte is padding, so read it as three
  for(const k of['position','normal','color'])ge.attributes[k].itemSize=ge.attributes[k].itemSize;
  const m=new MeshStandardMaterial({vertexColors:true,map:G.tex>=0?tex[G.tex]:null,side:G.ds?DoubleSide:FrontSide,transparent:!!G.blend});const piv=new Matrix4();stuff(m,U,{hatch:G.hatch,wedge:G.wedge,piv});
  const me=new Mesh(ge,m);me.frustumCulled=false;me.castShadow=!G.blend;me.receiveShadow=true;
  if(G.piv){const k=32000/32767,v=new Vector3(...G.piv).multiplyScalar(k);const a=new Matrix4().makeTranslation(v),b=new Matrix4().makeTranslation(v.clone().negate()),r=new Matrix4();me.matrixAutoUpdate=false;movers.push(t=>{r.makeRotationZ(t*G.spd);piv.copy(a).multiply(r).multiply(b);me.matrix.copy(piv)})}
  if(G.wedge){wed=me;me.visible=false}grp.add(me)}
 const s=32767/32000;const conv=(d,C,k)=>{const a=new C(buf,d[0],d[1]),o=new Float32Array(d[1]);for(let i=0;i<o.length;i++)o[i]=a[i]*k;return new BufferAttribute(o,3)};
 const P=conv(H.pp,Int16Array,1/32000);let lo=9,hi=-9;for(let i=0;i<P.count;i++){const h=(.35*P.getX(i)+P.getY(i))/s;lo=Math.min(lo,h);hi=Math.max(hi,h)}U.uAx.value.set(lo-.02,hi+.02);
 return finish({grp,movers,U,game,wed,water:wed?water(H):null,pts:{n:H.n,P,N:conv(H.pn,Int8Array,1/127),C:conv(H.pc,Uint8Array,1/255),lit:game?1:1.05},ax:new Vector2((lo-.02)*s,(hi+.02)*s),k:s,ly:H.c?H.c[1]/H.R:0})}
function finish(o){const sc=new Scene();o.sc=sc;o.root=new Group();o.root.add(o.grp);sc.add(o.root);
 if(!o.logo){if(o.game){// the game's own stage light: docs/js/world.js, hemi .55 and sun .5, no tone curve
   sc.add(new HemisphereLight(0xffffff,0x444033,.55*Math.PI));o.sun=new DirectionalLight(0xffffff,.5*Math.PI);o.sun.position.set(30,60,20)}
  else{sc.environment=env;sc.environmentIntensity=.62;o.sun=new DirectionalLight(0xfff4e2,2.2);o.sun.position.set(-26,46,40)}
  const S=o.sun;S.position.normalize().multiplyScalar(3);S.castShadow=true;S.shadow.mapSize.set(1024,1024);Object.assign(S.shadow.camera,{left:-1.05,right:1.05,top:1.05,bottom:-1.05,near:1.5,far:4.5});S.shadow.bias=-.0008;S.shadow.normalBias=.006;sc.add(S,S.target)}
 // a see-through copy that only fills the depth, so far-side letters stay hidden
 o.lift=o.ly||0;o.veil=new MeshBasicMaterial({colorWrite:false,side:DoubleSide,polygonOffset:true,polygonOffsetFactor:1.5,polygonOffsetUnits:4});return o}
// ---------- water: each streak rides a path worked out beforehand from the ring-jet project's own flow solver (paths in m-flow: x, r, speed)
const FL=1/8; // shown at an eighth of real speed
function water(H){const h=META.flow;const U={uP:{value:null},uT:{value:0},uD:{value:1},uRes:{value:new Vector2()},uVis:{value:0},uFr:{value:0},uR:{value:1.3},uWd:{value:1.5}},w={U,ms:[],ready:0,dt:h.dt};
 const root=new Group();w.sc=new Scene();w.root=root;w.sc.add(root);
 (async()=>{const b=new Int16Array(await gun('flow.bin')),n=h.n.length,D=new Float32Array(n*h.len*4),k=13.9/1740/H.R;
 for(let i=0;i<n*h.len;i++)D.set([(b[i*3]/20-182.7)*k,b[i*3+1]/80*k,b[i*3+2]/1000,1],i*4);
 const t=new DataTexture(D,h.len,n,RGBAFormat,FloatType);t.minFilter=t.magFilter=NearestFilter;t.needsUpdate=true;U.uP.value=t;
 const g=new InstancedBufferGeometry(),S=8,P=[],I=[];for(let i=0;i<=S;i++)P.push(i/S,-1,0,i/S,1,0);for(let i=0;i<S;i++)I.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);g.setAttribute('position',new Float32BufferAttribute(P,3));g.setIndex(I);
 const A=[];h.n.forEach((m,p)=>{const c=h.c[p];for(let q=0;q<c;q++)A.push(p,((q+rnd()*.9)/c)*6.2832,(q*.618+rnd()*.3)%1,m)});g.setAttribute('aW',new InstancedBufferAttribute(new Float32Array(A),4));g.instanceCount=A.length/4;
 const vs=`attribute vec4 aW;uniform highp sampler2D uP;uniform float uT,uD,uFr,uR,uWd;uniform vec2 uRes;varying vec4 vC;varying float vY;
vec4 at(float s){float i=floor(s);int p=int(aW.x+.5);return mix(texelFetch(uP,ivec2(int(i),p),0),texelFetch(uP,ivec2(int(i)+1,p),0),s-i);}
vec4 clipAt(vec4 q,out vec3 w){w=vec3(cos(aW.y)*q.y,sin(aW.y)*q.y-${(H.c[1]/H.R).toFixed(4)},q.x);return projectionMatrix*modelViewMatrix*vec4(w,1.);}
void main(){float n=aW.w-2.;float s=fract(uT/n+aW.z)*n;float L=7.5;float a=max(0.,s-position.x*L);vec4 q=at(a);vec3 w,w2;vec4 c=clipAt(q,w),c2=clipAt(at(a+.35),w2);
 vec2 d=(c2.xy/c2.w-c.xy/c.w)*uRes;float l=length(d);vec2 nn=l>1e-4?vec2(-d.y,d.x)/l:vec2(0.,1.);float f=clamp(q.z/3.,0.,1.);
 c.xy+=nn*position.y*uWd*(.75+.75*f)*uD*(1.-position.x*.55)/uRes*c.w;gl_Position=c;vY=position.y;
 vec3 co=f<.33?mix(vec3(.13,.36,1.),vec3(.08,.76,1.),f/.33):f<.62?mix(vec3(.05,.72,1.),vec3(1.,.86,.2),(f-.33)/.29):mix(vec3(1.,.86,.2),vec3(1.,.3,.08),(f-.62)/.38);
 vec2 e=(modelViewMatrix*vec4(w,1.)).xy;
 float al=(.72+.28*smoothstep(.15,.6,f))*(1.-position.x)*smoothstep(0.,5.,a)*smoothstep(0.,7.,n-s)*smoothstep(uR,uR*.72,length(e))*smoothstep(0.,.12,uFr-q.x);
 vC=vec4(co,al);}`,fs=`uniform float uVis,uB;varying vec4 vC;varying float vY;void main(){gl_FragColor=vec4(vC.rgb,vC.a*uVis*uB*(1.-vY*vY*.6));}`;
 for(const x of[0,1]){const m=new ShaderMaterial({uniforms:{...U,uB:{value:x?.09:1}},vertexShader:vs,fragmentShader:fs,transparent:true,depthWrite:false,side:DoubleSide});if(x){m.depthFunc=GreaterDepth;m.blending=AdditiveBlending}const me=new Mesh(g,m);me.frustumCulled=false;root.add(me);w.ms.push(me)}
 w.ready=1;R.compile(w.sc,cam)})().catch(e=>console.error('water',e));return w}
// ---------- the Flood-Net logo as a turning coin, with the site's own sparks
async function logo(){const im=new Image();im.src=FILE('logo.webp');await im.decode();const tx=new Texture(im);tx.colorSpace=SRGBColorSpace;tx.anisotropy=8;tx.needsUpdate=true;
 const U={uAx:{value:new Vector2(-1.1,1.1)},uF:{value:0},uK:{value:0},uE:{value:1},uVis:{value:1},uA:{value:0},uL:{value:0},tx:{value:tx}};const grp=new Group(),th=.055;const V=`varying vec2 vU;varying vec3 vOP,vN;void main(){vU=uv;vOP=(modelMatrix*vec4(position,1.)).xyz;vOP=(uGi*vec4(vOP,1.)).xyz;vN=normalize(mat3(viewMatrix*modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`.replace('varying vec2','uniform mat4 uGi;varying vec2');U.uGi={value:new Matrix4()};
 const head=`uniform sampler2D tx;uniform vec2 uAx;uniform float uF,uK,uE,uVis,uA,uL;varying vec2 vU;varying vec3 vOP,vN;\n${NOISE}\n`,pl=new PlaneGeometry(2,2);
 const face=new ShaderMaterial({uniforms:U,vertexShader:V,fragmentShader:head+`void main(){vec4 c=texture2D(tx,vU);if(c.a<.5)discard;${FRONT_F}
  // breathe: a pale copy under a vivid one, 3 s; sheen: a white band crossing, 3 s (styles.css ll-breathe, ll-sheen)
  c.rgb=mix(c.rgb/12.92,pow((c.rgb+.055)/1.055,vec3(2.4)),step(.04045,c.rgb));c.rgb=mix(c.rgb*12.92,1.055*pow(c.rgb,vec3(1./2.4))-.055,step(.0031308,c.rgb));
  float br=.5-.5*cos(uA/3.*6.2832);float g=dot(c.rgb,vec3(.21,.72,.07));vec3 pale=mix(c.rgb,vec3(g),.85)*1.3;pale=(pale-.5)*.75+.5;vec3 viv=(mix(vec3(g),c.rgb,mix(.9,1.35,br)))*mix(1.,1.08,br);vec3 q=mix(c.rgb,mix(pale*.5,viv,mix(.55,1.,br)),uL);
  float s=fract(uA/3.)/.6;float ps=dot(vU-.5,vec2(.906,-.423))/1.33+.5;float b=1.-abs(ps-mix(-.35,1.35,s))/.16;q+=vec3(1.)*max(0.,b)*.38*uL;
  q*=.72+.28*abs(vN.z);gl_FragColor=vec4(q,1.);${TINT}}`,side:FrontSide});face.fragmentShader=face.fragmentShader.replace(/c\.rgb=mix\(c\.rgb\/12[^\n]*\n/,'c.rgb=mix(c.rgb*12.92,1.055*pow(max(c.rgb,1e-5),vec3(1./2.4))-.055,step(.0031308,c.rgb));\n');
 const rim=new ShaderMaterial({uniforms:U,vertexShader:V,side:DoubleSide,fragmentShader:head+`void main(){vec4 c=texture2D(tx,vU);if(c.a<.5)discard;${FRONT_F}gl_FragColor=vec4(vec3(.05,.24,.15)*(.65+.8*(vOP.y*.5+.5)),1.);${TINT}}`});
 const add=(m,z,ry)=>{const q=new Mesh(pl,m);q.position.z=z;q.rotation.y=ry;q.frustumCulled=false;grp.add(q);return q};add(face,th,0);add(face,-th,Math.PI);for(let i=0;i<15;i++)add(rim,lerp(-th,th,(i+.5)/15),0);
 // sparks
 const adj=NODES.map(()=>[]),pt=(L,t)=>{const a=NODES[L[0]],b=NODES[L[1]];if(L.length===2)return[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];const c=[L[2],L[3]],q=1-t;return[0,1].map(k=>q*q*a[k]+2*q*t*c[k]+t*t*b[k])};
 const len=LINKS.map(L=>{let s=0,p=pt(L,0);for(let i=1;i<=24;i++){const q=pt(L,i/24);s+=Math.hypot(q[0]-p[0],q[1]-p[1]);p=q}return s});LINKS.forEach((L,i)=>{adj[L[0]].push([L[1],len[i]]);adj[L[1]].push([L[0],len[i]])});
 const D=NODES.map((_,i)=>i===5?0:1e9);for(let k=0;k<20;k++)NODES.forEach((_,i)=>adj[i].forEach(([j,l])=>{D[j]=Math.min(D[j],D[i]+l)}));
 const P=[],Qa=[],I=[];const v3=p=>[(p[0]/50-1),(1-p[1]/50)];
 LINKS.forEach((L,i)=>{const rev=D[L[1]]<D[L[0]],st=Math.min(D[L[0]],D[L[1]]),N=14;let s=0,pp;for(let k=0;k<=N;k++){const t=k/N,q=pt(L,rev?1-t:t),q2=pt(L,rev?1-Math.min(1,t+.01):Math.min(1,t+.01)),q0=pt(L,rev?1-Math.max(0,t-.01):Math.max(0,t-.01));if(pp)s+=Math.hypot(q[0]-pp[0],q[1]-pp[1]);pp=q;const tx=q2[0]-q0[0],ty=q2[1]-q0[1],l=Math.hypot(tx,ty)||1;for(const w of[-1,1]){const a=v3([q[0]-ty/l*w*1.6,q[1]+tx/l*w*1.6]);P.push(a[0],a[1],0);Qa.push(s,st,w,0)}if(k){const b=P.length/3-4;I.push(b,b+1,b+2,b+1,b+3,b+2)}}});
 NODES.forEach((n,i)=>{const b=P.length/3,r=n[2]*1.9;for(const[x,y]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const a=v3([n[0]+x*r,n[1]+y*r]);P.push(a[0],a[1],0);Qa.push(x,D[i],y,1)}I.push(b,b+1,b+2,b+1,b+3,b+2)});
 const sg=new BufferGeometry();sg.setAttribute('position',new Float32BufferAttribute(P,3));sg.setAttribute('q',new Float32BufferAttribute(Qa,4));sg.setIndex(I);
 const sm_=new ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:AdditiveBlending,side:DoubleSide,vertexShader:`attribute vec4 q;varying vec4 vQ;void main(){vQ=q;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float uA,uL,uVis;varying vec4 vQ;void main(){float t=mod(uA,2.4),sp=230./2.4;vec3 c=vec3(0.);
  if(vQ.w<.5){float hd=(t-vQ.y/sp)*sp-vQ.x;float w=abs(vQ.z);float tr=step(0.,hd)*(1.-smoothstep(9.,13.,hd));float sk=smoothstep(3.5,1.2,abs(hd-1.7));c=vec3(.17,1.,.42)*tr*.75*(1.-smoothstep(.35,.95,w))+vec3(.92,1.,.96)*sk*(1.-smoothstep(.3,1.,w));}
  else{float a=mod(t-vQ.y/sp+2.4,2.4)/2.4;float o=a<.04?a/.04:a<.14?mix(1.,.8,(a-.04)/.1):max(0.,.8*(1.-(a-.14)/.22));float s=a<.04?mix(.3,1.15,a/.04):mix(1.15,.85,clamp((a-.04)/.32,0.,1.));float r=length(vQ.xz)/s;c=(vec3(.17,1.,.42)*max(0.,1.-r)*.8+vec3(.9,1.,.95)*smoothstep(.45,.1,r))*o;}
  gl_FragColor=vec4(c*uL*uVis,1.);}`});
 for(const s of[1,-1]){const q=new Mesh(sg,sm_);q.position.z=s*(th+.006);if(s<0)q.rotation.y=Math.PI;q.renderOrder=3;q.frustumCulled=false;grp.add(q)}
 grp.children.forEach(m=>{if(m.geometry===pl)m.userData.solid=1});
 // points
 const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,256,256);const d=x.getImageData(0,0,256,256).data,Po=[],No=[],Co=[];while(Po.length<NP*3){const u=rnd(),w=rnd(),i=((w*256|0)*256+(u*256|0))*4;if(d[i+3]<160)continue;const s=Po.length/3%2?1:-1;Po.push((u*2-1)*s,1-w*2,s*(th+.004));No.push(0,0,s);Co.push(d[i]/255,d[i+1]/255,d[i+2]/255)}
 const o=finish({logo:1,grp,movers:[],U,pts:{n:NP,P:new Float32BufferAttribute(Po,3),N:new Float32BufferAttribute(No,3),C:new Float32BufferAttribute(Co,3),lit:1.1},ax:new Vector2(-1.1,1.1),k:1});o.veilTx=tx;o.veil.dispose();o.veil=new ShaderMaterial({uniforms:U,colorWrite:false,side:DoubleSide,polygonOffset:true,polygonOffsetFactor:1.5,polygonOffsetUnits:4,vertexShader:V,fragmentShader:`uniform sampler2D tx;varying vec2 vU;void main(){if(texture2D(tx,vU).a<.5)discard;gl_FragColor=vec4(0.);}`});return o}
// ---------- items
const cam=new PerspectiveCamera(20,1,1,20),DI=1/Math.sin(10*Math.PI/180);cam.matrixAutoUpdate=false;
// everyone starts as stars, then takes its turn, so the sky is never all in one stage
const O=ITEMS.map((d,i)=>{const b=document.createElement('button');b.className='lab';b.innerHTML='<span></span>';b.firstChild.textContent=d.name;b.setAttribute('aria-label',d.name+': '+d.line);b.onclick=()=>open(i);labs.append(b);return{d,i,b,hid:!!CFG.hid,lag:0,mi:0,t:SOLO?.1:.4-i*T.x/NI,yaw:0,turn:0,x:0,y:0,r:60,cx:0,cy:0,cr:60,vis:1,ms:[],drag:0,vel:0}});
// first dots before any model has loaded: a plain ball
const ball=()=>{const P=[],N=[],C=[];for(let i=0;i<NP;i++){const y=1-2*(i+.5)/NP,a=i*2.39996,r=Math.sqrt(1-y*y);P.push(Math.cos(a)*r,y,Math.sin(a)*r);N.push(Math.cos(a)*r,y,Math.sin(a)*r);C.push(.7,.9,.8)}return{n:NP,P:new Float32BufferAttribute(P,3),N:new Float32BufferAttribute(N,3),C:new Float32BufferAttribute(C,3)}};
const ps=new Scene();const B=ball();O.forEach(o=>{o.tmp=makePoints(B,o.d.code)});
// ---------- far stars
const far=(()=>{const n=520,P=new Float32Array(n*3),q=new Float32Array(n*2);for(let i=0;i<n;i++){P.set([rnd()*2-1,rnd()*2-1,0],i*3);q.set([rnd(),rnd()],i*2)}const g=new BufferGeometry();g.setAttribute('position',new BufferAttribute(P,3));g.setAttribute('q',new BufferAttribute(q,2));const m=new ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{uT:{value:0},uD:{value:1}},vertexShader:`attribute vec2 q;uniform float uT,uD;varying vec2 vQ;void main(){vQ=q;vec2 p=position.xy;p.x=mod(p.x+1.+uT*.0016*(.3+q.x),2.)-1.;p.y=mod(p.y+1.+uT*.0009*(.3+q.x),2.)-1.;gl_Position=vec4(p,.5,1.);gl_PointSize=(1.+q.x*q.x*q.x*2.)*uD;vQ.y=(.15+.55*q.x)*(.7+.3*sin(uT*(.5+q.y)+q.y*50.));}`,fragmentShader:`varying vec2 vQ;void main(){float a=smoothstep(1.,.4,length(gl_PointCoord-.5)*2.)*vQ.y;gl_FragColor=vec4(mix(vec3(1.),${GREEN},step(.9,fract(vQ.x*37.))),a);}`});const p=new Points(g,m);p.frustumCulled=false;const s=new Scene();s.add(p);return{s,u:m.uniforms}})();
// ---------- layout
let cur=-1,vh=innerHeight;
// GR: the linked ones, laid out as a square. CIRC: who gets a circle ("linked" or "all" in data/links.json)
const GR=new Set((CFG.links||[]).flatMap(l=>[l[0],l[1]])),CIRC=o=>GR.has(o.d.id)||CFG.circles==='all',FOUR=new Set(['flood-net','flood-radio','station-planner','pi-receiver']),web=!SOLO&&GR.size?constellation(R,GREEN):null;
function place(){W=sec.clientWidth;vh=innerHeight;
 // big screens: the names and the title grow along with the projects
 const big_=SOLO||W<1500?1:clamp(Math.min(W/1440,vh/900),1,2);sec.style.setProperty('--k',big_.toFixed(3));
 if(SOLO){const s=sec.clientHeight;H=s;const o=O[0];o.x=W/2;o.y=s/2;o.r=Math.min(W*.46,s*.47)}
 else{const top=$('.hd').offsetTop+$('.hd').offsetHeight,lone=O.filter(o=>!FOUR.has(o.d.id)),set=O.filter(o=>FOUR.has(o.d.id)),FIT=.84,NAME=30*big_;
 // the four sit in a square: names above the top two and below the bottom two, so the lines between the circles stay clear
 const square=(cx,y,c,gx,gy)=>set.forEach((o,i)=>{const row=i>>1;o.c=c;o.r=c*(o.d.fit||FIT);o.up=!row;o.x=cx+(i%2?1:-1)*(c+gx/2);o.y=y+c+row*(c*2+gy)});
 if(W<760||W<1000&&vh>W*1.1){// two on their own, the linked four, then the last one
  const r=Math.min(W*.225,112),g=Math.min(W*.155,110),c=Math.min((W-24-g)/4,112),y0=top+12+r,y1=y0+14+r+NAME*2+30,y2=y1+c*4+g+NAME+20;
  lone.forEach((o,i)=>{const last=i===lone.length-1&&i%2===0,b=i>1;o.r=r;o.x=W*(last?.5:i%2?.74:.26);o.y=b?y2+r+(i-2>>1)*(r*2+34):y0+(i%2?14:0)});
  square(W/2,y1,c,g,g);H=Math.max(vh,O.reduce((m,o)=>Math.max(m,o.y+o.r),0)+76)}
 else{// the lone ones stacked down the left, the linked four on the right
  H=Math.max(vh,620);const wd=Math.min(W-60,Math.max(1320,H*1.95)),x0=(W-wd)/2,c=Math.min((H-64-NAME*2-40)/4.8,wd*.54/5.4),gx=c*1.4,gy=c*.8,sw=c*4+gx,cy=(H+64)/2;
  const lw=wd-sw-50,r=Math.min(lw*.235,(H-top-24*big_-36-NAME*2)/4.05,150*big_*big_),rows=Math.ceil(lone.length/2),step=r*2+NAME+12,y0=Math.max(top+24*big_+r,Math.min(H*.5,H-24-NAME-r-(rows-1)*step));
  lone.forEach((o,i)=>{o.r=r;const last=i===lone.length-1&&i%2===0;o.x=x0+lw*(last?.5:i%2?.76:.24);o.y=y0+(i>>1)*step+(i%2?16:0)});
  square(x0+wd-sw/2,cy-c*2-gy/2,c,gx,gy);H=Math.max(H,O.reduce((m,o)=>Math.max(m,o.y+o.r),0)+90)}
 lone.forEach(o=>{if(CIRC(o)){o.c=o.r;o.r*=FIT}});
 if(web)web.place(O.filter(CIRC),(CFG.links||[]).filter(l=>l[2]).map(l=>[O.find(o=>o.d.id===l[0]),O.find(o=>o.d.id===l[1])]).filter(l=>l[0]&&l[1]),W,H);
 sec.style.height=H+'px'}
 R.setPixelRatio(dpr);R.setSize(W,H,false);const nm=30*big_;O.forEach(o=>{const k=o.c||o.r;o.b.style.cssText=`left:${o.x-k}px;top:${o.y-k-(o.up?nm:0)}px;width:${k*2}px;height:${k*2+nm}px;align-items:${o.up?'start':'end'}`})}
const pan=$('.panel');
function big(){const top=58,pb=pan.getBoundingClientRect(),y1=pb.top||vh-230;const y=sec.getBoundingClientRect().top;const h=y1-top;const wide=innerWidth>=760;const r=Math.min(wide?W*.27:W*.47,h*.47);return[W/2,(top+y1)/2-y,r]}
function with_(d){const w=$('.with'),l=(CFG.links||[]).filter(x=>x[0]===d.id||x[1]===d.id).map(x=>x[0]===d.id?x[1]:x[0]);w.hidden=!l.length;w.replaceChildren(...l.map(id=>{const k=O.findIndex(o=>o.d.id===id),b=document.createElement('button');b.type='button';b.textContent=O[k].d.name;b.onclick=()=>open(k);return b}))}
function open(i){if(SOLO)return;const was=cur;cur=i;document.body.classList.toggle('open',i>=0);O.forEach(o=>{o.b.tabIndex=i<0?0:-1});if(i<0){if(was>=0){O[was].cr0=1;O[was].b.focus({preventScroll:true})}return}
 const o=O[i],d=o.d;$('.nm').textContent=d.name;$('.ln').textContent=d.line;$('.note').textContent=d.note||'';$('.note').hidden=!d.note;$('.more').href=d.page;with_(d);$('.go').textContent=d.goLabel;const sl=['Stars','Code','Shape',...(d.steps||['Real'])],sb_=$('.steps');sb_.replaceChildren(...sl.map(x=>{const b=document.createElement('b');b.textContent=x;return b}));sb_.style.gridTemplateColumns=`repeat(${sl.length},auto)`;sb_.classList.toggle('many',sl.length>4);steps=[...sb_.children];o.sn=-1;keyb.classList.remove('on');$('.go').href=d.go;if(!RM&&!still){if(o.t>T.g&&o.t<T.x)o.t=o.t>T.f?T.r:T.s-.3;else o.t=Math.max(o.t,T.s-.3)}else o.t=T.k+.5;o.drag=o.dragY=0;$('.x').focus({preventScroll:true})}
const tap=(s,f)=>{const e=$(s);if(e)e.onclick=f};tap('.x',()=>open(-1));tap('.pv',()=>open((cur+NI-1)%NI));tap('.nx',()=>open((cur+1)%NI));addEventListener('keydown',e=>{if(e.key==='Escape'){if(!document.body.classList.contains('menu')&&cur>=0)open(-1)}if(cur>=0&&e.key==='ArrowRight')$('.nx').click();if(cur>=0&&e.key==='ArrowLeft')$('.pv').click()});
const on_=()=>SOLO?0:cur;let px=null;sec.addEventListener('pointerdown',e=>{if(on_()<0||e.target.closest('.panel,a,button'))return;px=[e.clientX,e.clientY,0]});addEventListener('pointermove',e=>{if(!px||on_()<0)return;const d=e.clientX-px[0];px[0]=e.clientX;px[2]+=Math.abs(d);const o=O[on_()];o.drag+=d*.011;o.vel=d*.011;o.dragY=clamp((o.dragY||0)+(e.clientY-px[1])*.008,-1.2,1.2);px[1]=e.clientY;if(still)need=1});addEventListener('pointerup',()=>{px=null});addEventListener('pointercancel',()=>{px=null});
const sb=$('#still'),icon=()=>{sb.innerHTML=still?'<svg viewBox="0 0 20 20"><path d="M6 3.500v13l10.500-6.500z"/></svg>':'<svg viewBox="0 0 20 20"><path d="M5 3.500h3.600v13H5zM11.400 3.500H15v13h-3.600z"/></svg>';sb.setAttribute('aria-label',still?'Start the movement':'Stop the movement')};sb.onclick=()=>{still=!still;if(!still)RM=false;icon();need=1;dispatchEvent(new CustomEvent('bench:still',{detail:still}))};icon();
// ---------- frame
// ring-jet after its cutaway: it closes, then water runs while it turns on two axes. [second, turn, tilt, size]
const EX=10.6,CL=1.5,WA=2.1,KEY2=[[0,-1.02,.15,1.1],[1.5,-1.3,.2,1.02],[2.8,-1.15,.26,.86],[5,-.1,.13,.88],[7,1.2,.36,.86],[8.8,2.05,-.42,.86],[10.6,2.95,-.16,.9],[13,3.5,.1,.92]];
const path2=e=>{let i=0;while(i<KEY2.length-2&&e>KEY2[i+1][0])i++;const a=KEY2[Math.max(0,i-1)],b=KEY2[i],c=KEY2[i+1],d=KEY2[Math.min(KEY2.length-1,i+2)],h=c[0]-b[0],u=clamp((e-b[0])/h),u2=u*u,u3=u2*u;return[1,2,3].map(k=>{const m0=i?(c[k]-a[k])/(c[0]-a[0]):0,m1=d!==c?(d[k]-b[k])/(d[0]-b[0]):0;return(2*u3-3*u2+1)*b[k]+(u3-2*u2+u)*h*m0+(3*u2-2*u3)*c[k]+(u3-u2)*h*m1})};
const PJ=new Matrix4(),OF=new Matrix4(),MV=new Matrix4(),VW=new Matrix4(),tm=new Matrix4();let need=1,clock=0,anim=0;
const keyb=$('.key');let steps=[];
function drawItem(o,dt){const isO=SOLO||o.i===cur,off=cur>=0&&!isO;
 const tv=off||o.hid?0:1;o.vis+=(tv-o.vis)*(still?1:1-Math.exp(-dt*7));let tx=o.x,ty=o.y,tr=o.r;if(isO&&!SOLO)[tx,ty,tr]=big();const kk=still||!o.cx?1:1-Math.exp(-dt*6);o.cx+=(tx-o.cx)*kk;o.cy+=(ty-o.cy)*kk;o.cr+=(tr-o.cr)*kk;
 const md=o.ms[o.mi];
 if(!still){const ex=md&&md.water,hold=isO&&!ex?1.5:1;let v=dt;if(ex&&o.t<HOLD&&o.t+v>=HOLD&&(o.e||0)<EX){o.t=HOLD-1e-6;o.e=(o.e||0)+v;v=0}if(o.t>T.k&&o.t<T.r)v/=hold;if(o.t>T.g&&o.t<T.c&&isO)v/=1.2;if(o.lag>0&&o.t>T.k&&o.t<T.r){const u=Math.min(o.lag,v*.6);o.lag-=u;v-=u}o.t+=v;if(!md&&o.t>T.c)o.t=T.c;if(o.t>=T.x){o.t-=T.x;o.e=0;if(o.ms.length>1){let n=o.mi;do n=(n+1)%o.d.models.length;while(!o.ms[n]);o.mi=n}}}else if(RM&&md&&o.t<T.k)o.t=T.k+.5;
 if(o.vis<.004)return;const sy=scrollY;if(o.cy+o.cr*1.9<sy-60||o.cy-o.cr*1.9>sy+vh+60)return;
 const t=o.t,m=o.ms[o.mi],pt=m?m.pt:o.tmp,u=pt.u;
 const key=o.d.models[o.mi],vw=o.d.view[key];const real=sm(T.f-.3,T.f+1.4,t)*(1-sm(T.r-.2,T.r+.6,t));
 if(!still){const sp=o.d.spin;o.turn+=dt*(sp==='turn'?.42:sp==='coin'?.95:.55);o.go=(o.go||0)+dt*real;if(!px)o.drag+=(o.vel*=Math.exp(-dt*3))}
 let yaw=vw[0];if(o.d.spin==='turn')yaw+=o.turn;else if(o.d.spin==='swing')yaw+=Math.sin(o.turn)*o.d.amp;else{// face on as it finishes, then half a turn; both sides carry the logo
  const k0=T.k-.1,u=t-k0,n=Math.PI/(T.r-k0)-.22,a=.22*u+n*.3*Math.log(1+Math.exp(u/.3));yaw+=a-.3*Math.sin(2*a)}let tilt=vw[1],zm=vw[2],lift=0;const e=m&&m.water?(o.e||0)+(t>=T.r||t>HOLD&&o.e>=EX?t-HOLD:0):0;if(e>0){const q=path2(e),b=sm(0,1.2,e);yaw=lerp(yaw,q[0],b);tilt=lerp(tilt,q[1],b);zm=lerp(zm,q[2],b);lift=m.lift*sm(.4,2.6,e)}
 yaw+=o.drag;tilt=clamp(tilt+(o.dragY||0),-1.35,1.35);
 const D=DI/zm,far_=e>0?2.1:1.4;VW.makeRotationX(tilt);VW.setPosition(0,vw[3],-D);
 cam.near=D-far_;cam.far=D+far_;cam.updateProjectionMatrix();const s=o.cr;{const a=.97/NI,k=turn_++;/* each item gets its own slice of depth, nearer than the one before: wiping the depth between them cost half the time on a 4K screen */OF.set(2*s/W,0,0,o.cx/W*2-1,0,2*s/H,0,1-o.cy/H*2,0,0,a,.98-a*(2*k+1),0,0,0,1)};PJ.multiplyMatrices(OF,cam.projectionMatrix);
 cam.projectionMatrix.copy(PJ);cam.projectionMatrixInverse.copy(PJ).invert();cam.matrixWorldInverse.copy(VW);cam.matrixWorld.copy(VW).invert();
 const uX=clamp((t-T.r)/(T.x-T.r));let F=clamp((t-T.h)/(T.f-T.h));F=t<T.r?F*1.04:1-uX*1.75/.75;if(t<T.h)F=-.05;
 const ry=tm.makeRotationY(yaw);
 if(m&&t>T.c&&!(t>=T.r&&F<=0)){m.root.rotation.y=yaw;m.root.position.y=lift;if(m.wed){const w=clamp((e-.15)/(CL-.15))*1.12;m.wed.visible=e>.15;m.wed.castShadow=w>.7;m.U.uW.value=w}m.root.updateMatrixWorld(true);m.movers.forEach(f=>f(o.go||0));const U=m.U;U.uF.value=F;U.uK.value=t<T.r?clamp((t-T.h-.45)/(T.k-T.h-.45))*1.2:9;U.uE.value=t<T.r?1:.55;U.uVis.value=o.vis;if(m.logo){U.uA.value=anim;U.uL.value=sm(T.f-.2,T.k+.2,t)*(1-sm(T.r-.1,T.r+.2,t));U.uGi.value.copy(tm.makeRotationY(yaw)).invert()}
  if(t>T.c+(T.m-T.c)*.72&&t<T.f){m.sc.overrideMaterial=m.veil;const sh=R.shadowMap.enabled;R.shadowMap.autoUpdate=false;if(m.logo)m.grp.children.forEach(c=>{c.visible=!!c.userData.solid});R.render(m.sc,cam);if(m.logo)m.grp.children.forEach(c=>{c.visible=true});m.sc.overrideMaterial=null;R.shadowMap.autoUpdate=true}
  if(t>T.h){const sh=!o.logo&&(isO||!m.sh||(fc+o.i)%2===0);m.sh=1;R.shadowMap.autoUpdate=sh;R.toneMapping=m.game||m.logo?NoToneMapping:NeutralToneMapping;R.toneMappingExposure=.98;R.render(m.sc,cam);R.toneMapping=NoToneMapping;R.shadowMap.autoUpdate=true;
   if(m.water&&m.water.ready&&e>WA){const w=m.water,q=w.U;w.t=(w.t||0)+dt*FL/w.dt;q.uT.value=w.t;q.uD.value=dpr;q.uRes.value.set(W*dpr,H*dpr);q.uFr.value=-1.6+(e-WA)*2.4;q.uVis.value=o.vis*(1-sm(T.r-.55,T.r+.15,t))*.95;q.uR.value=isO?1.75:1.32;q.uWd.value=isO?2:1.15;w.root.rotation.y=yaw;w.root.position.y=lift;if(q.uVis.value>.004)R.render(w.sc,cam)}}}
 if(!(t>T.f+.05&&t<T.r)){u.uMV.value.copy(VW).multiply(tm.makeRotationY(yaw).setPosition(0,lift,0));u.uPM.value.copy(PJ);u.uCt.value.set(o.cx-W/2,H/2-o.cy);u.uRes.value.set(W,H);u.uAx.value.copy(m?m.ax:u.uAx.value);u.uD.value=dpr;u.uT.value=clock;u.uG.value=t<T.r?clamp((t-T.s)/(T.g-T.s)):1;u.uM.value=t<T.r?clamp((t-T.c)/(T.m-T.c)):1;u.uF.value=F;u.uX.value=uX;
  const l=pt.lay;u.uEm.value=Math.min(o.cr*2/l.w,o.cr*1.86/l.h,o.c?o.c*.95/l.rad*(o.cr/o.r)*(1+clamp(o.cr/o.r-1)):1e3);/* in a circle the code keeps clear of its edge */u.uGl.value=clamp(o.cr*.078,6.5,26);u.uSp.value=o.cr;u.uVis.value=o.vis;u.uKeep.value=lerp(.5,1,clamp((o.cr-90)/90));{const G=l.g.length,y=(t-Y0)/(Y1-Y0),k=clamp(Math.floor(y*G),0,G);u.uY.value=t<T.r?y:9;const q=k<G?l.g[k]:[l.g[G-1][0]+.62,l.g[G-1][1]];u.uCa.value.set(q[0],q[1],t>Y0-.25&&t<T.c+.12?(y>1&&Math.floor((t-Y1)*7)%2===1?0:1):0)}ps.children.length=0;ps.children.push(pt.p);R.render(ps,cam)}
 if(isO){let n=t<T.s+.9||t>T.r+.7?0:t<T.c+.6?1:t<T.h+.4?2:3;if(m&&m.water&&n===3){n=e>WA+.2?5:e>.7?4:3;keyb.classList.toggle('on',n===5&&t<T.r)}else keyb.classList.remove('on');if(n!==o.sn){o.sn=n;steps.forEach((b,i)=>b.classList.toggle('on',i===n))}}
}
let last=0,slow=0,seen=0;const stats=[];
let seenIt=true;if(self.IntersectionObserver)new IntersectionObserver(e=>{seenIt=e[e.length-1].isIntersecting;need=1}).observe(sec);
function frame(now){requestAnimationFrame(frame);if(document.hidden||!seenIt&&!self.DBG.rec)return;if(self.DBG.rec){if(!DBG.one)return;const d=DBG.one;DBG.one=0;clock+=d;anim+=d;step(d);return}let dt=Math.min(.05,(now-last)/1000);const raw=now-last;last=now;if(still&&!need&&!busy())return;need=0;if(still)dt=0;clock+=dt;anim+=dt;
 step(dt);if(self.DBG)stats.push(raw);
 const lo=W*H>2.4e6?.8:1.25;if(!still&&++seen>50&&dpr>lo+.04&&raw<200){slow=slow*.96+raw*.04;if(seen>140&&slow>27){dpr=Math.max(lo,dpr>1.6?dpr-.35:dpr*.8);seen=0;slow=0;place()}}}
const busy=()=>O.some(o=>Math.abs(((o.i===cur||cur<0)&&!o.hid?1:0)-o.vis)>.01)||loading;
let fc=0,turn_=0;function step(dt){fc++;turn_=0;R.setRenderTarget(null);R.clear();far.u.uT.value=clock;far.u.uD.value=dpr;R.render(far.s,cam);if(web){web.draw(O.reduce((m,o)=>o.i===cur||!GR.has(o.d.id)?m:Math.min(m,o.vis),1),clock,dt,dpr,still)}for(const o of O)if(o.i!==cur)drawItem(o,dt);if(cur>=0)drawItem(O[cur],dt)}
let loading=1;const nap=()=>new Promise(r=>setTimeout(r,30));
async function load(){const order=O.flatMap(o=>o.d.models.slice(0,1).map(m=>[o,m,0])).sort((a,b)=>b[0].t-a[0].t).concat(O.flatMap(o=>o.d.models.slice(1).map((m,k)=>[o,m,k+1])));
 for(const[o,id,k]of order){try{const m=id==='logo'?await logo():await unpack(id);m.pt=makePoints(m.pts,o.d.code);m.pt.p.geometry.attributes.aS=o.tmp.p.geometry.attributes.aS;m.pt.p.geometry.attributes.aG=o.tmp.p.geometry.attributes.aG;m.pt.p.geometry.attributes.aR=o.tmp.p.geometry.attributes.aR;R.toneMapping=m.game||m.logo?NoToneMapping:NeutralToneMapping;cam.updateProjectionMatrix();R.compile(m.sc,cam);R.toneMapping=NoToneMapping;for(const g of m.grp.children){const mt=g.material;if(mt&&mt.map)R.initTexture(mt.map)}o.ms[k]=m;need=1}catch(e){console.error(id,e)}await nap()}
 loading=0;need=1;self.READY=1}
// for the cannon (src/js/cannon.js): where each project is on the screen, fade one out, and let one gather itself again.
// They land together, so each then waits a little longer as the real thing until they are spread round the cycle once more.
CFG.at=()=>{const y=sec.getBoundingClientRect().top;return O.map(o=>({x:o.x,y:o.y+y,r:o.c||o.r}))};CFG.hide=i=>{if(!still)O[i].hid=true;need=1};
CFG.born=i=>{const o=O[i];if(!o.hid)return;o.hid=false;need=1;if(still)return;o.e=0;o.t=T.g-1.15+(i%3)*.12;o.lag=i*T.x/NI*.8};
addEventListener('resize',()=>{if(sec.clientWidth!==W||Math.abs(innerHeight-vh)>140){place();O.forEach(o=>{o.cx=0})}need=1});addEventListener('scroll',()=>{need=1},{passive:true});document.fonts.ready.then(()=>{place();need=1});
place();self.DBG={O,T,web,open,step,stats,set:(f)=>f(),still:v=>{still=v;icon();need=1},adv:s=>{const q=still;still=false;for(let i=0;i<s*30;i++){clock+=1/30;anim+=1/30;step(1/30)}still=q},get dpr(){return dpr},get info(){return R.info.render}};
requestAnimationFrame(t=>{last=t;frame(t)});load();
