// A circle round each thing that links to another, and the lines from circle to circle, drawn as thin light behind the items.
import {Scene,Camera,Mesh,Points,BufferGeometry,Float32BufferAttribute,ShaderMaterial,DoubleSide,AdditiveBlending,Vector2} from 'three';
export function constellation(R,GREEN){const sc=new Scene(),cam=new Camera(),U={uRes:{value:new Vector2(1,1)},uT:{value:0},uD:{value:1},uV:{value:0},uIn:{value:0}};
 const px=`uniform vec2 uRes;uniform float uT,uD,uV,uIn;vec4 at(vec2 p){return vec4(p.x/uRes.x*2.-1.,1.-p.y/uRes.y*2.,.5,1.);}`;
 // q = along (px), length (px), kind (0 ring, 1 link), offset
 const line=new ShaderMaterial({uniforms:U,transparent:true,depthTest:false,depthWrite:false,side:DoubleSide,vertexShader:`${px}attribute vec4 q;attribute vec3 e;varying vec4 vQ;varying float vY;void main(){vQ=q;vY=e.z;gl_Position=at(position.xy+e.xy*e.z*3.);}`,
  fragmentShader:`uniform float uT,uV,uIn;varying vec4 vQ;varying float vY;void main(){float s=vQ.x,L=vQ.y,y=abs(vY)*3.,a;vec3 c;
   if(vQ.z<.5){float core=smoothstep(1.15,.35,y);a=core*(.50+.18*sin(s/L*12.566+uT*.35+vQ.w));c=mix(${GREEN},vec3(1.),.25);a*=step(s/L,uIn);}
   else{float u=s/L,end=1.;float core=smoothstep(1.25,.4,y);float P=mod(uT*62.+vQ.w,L+150.)-20.,d=s-P;float tail=d<0.?exp(d/26.):exp(-d*d/10.);tail*=step(-70.,d);float wide=mix(core,smoothstep(3.,.2,y),tail);
    a=core*end*.55+wide*tail*end;c=mix(mix(${GREEN},vec3(1.),.35),vec3(.92,1.,.95),tail);a*=smoothstep(.75,1.,uIn);}
   if(a<.004)discard;gl_FragColor=vec4(c,a*uV);}`});
 const dust=new ShaderMaterial({uniforms:U,transparent:true,depthTest:false,depthWrite:false,blending:AdditiveBlending,vertexShader:`${px}attribute vec4 q;varying vec2 vA;void main(){gl_Position=at(position.xy);gl_PointSize=q.x*uD;float tw=.62+.38*sin(uT*(.7+q.z)+q.y*40.);vA=vec2(tw*q.w*uV*(q.z>5.?smoothstep(.75,1.,uIn):step(q.y,uIn)),q.z);}`,
  fragmentShader:`varying vec2 vA;void main(){float r=length(gl_PointCoord-.5)*2.;float a=vA.y>5.?exp(-r*r*5.)*.55+smoothstep(.34,.2,r):smoothstep(1.,.3,r);gl_FragColor=vec4(mix(${GREEN},vec3(1.),vA.y>5.?smoothstep(.5,.1,r):step(.45,fract(vA.y*7.3))),a*vA.x);}`});
 const ln=new Mesh(new BufferGeometry(),line),pt=new Points(new BufferGeometry(),dust);ln.frustumCulled=pt.frustumCulled=false;sc.add(ln,pt);let sd=5;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const api={last:0,place(items,links,W,H){sd=5;U.uRes.value.set(W,H);const P=[],E=[],Q=[],I=[],D=[],DQ=[];
  const strip=(p,k,o,L)=>{let s=0;p.forEach((a,i)=>{const b=p[Math.min(i+1,p.length-1)],z=p[Math.max(i-1,0)],l=Math.hypot(b[0]-z[0],b[1]-z[1])||1,nx=-(b[1]-z[1])/l,ny=(b[0]-z[0])/l;if(i)s+=Math.hypot(a[0]-z[0],a[1]-z[1]);for(const w of[-1,1]){P.push(a[0],a[1],0);E.push(nx,ny,w);Q.push(s,L,k,o)}if(i){const n=P.length/3-4;I.push(n,n+1,n+2,n+1,n+3,n+2)}})};
  const len=p=>p.reduce((s,a,i)=>i?s+Math.hypot(a[0]-p[i-1][0],a[1]-p[i-1][1]):0,0);
  // circles: each a hair uneven, as if drawn by hand, with star dust along it
  items.forEach((o,k)=>{const at=u=>{const a=-Math.PI/2+u*Math.PI*2+k*1.3,w=o.c*(1+.006*Math.sin(a*2+k)+.004*Math.sin(a*3+k*2.1));return[o.x+Math.cos(a)*w,o.y+Math.sin(a)*w]},rp=[];for(let i=0;i<=120;i++)rp.push(at(i/120));strip(rp,0,k*2.1,len(rp));
   for(let i=0;i<44;i++){const u=rnd(),q=at(u),big=rnd()>.9;D.push(q[0]+(rnd()+rnd()-1)*6,q[1]+(rnd()+rnd()-1)*6,0);DQ.push(big?3.2:1+rnd()*1.4,u,rnd()*2,big?.95:.3+rnd()*.5)}});
  links.forEach(([a,b],i)=>{const dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy),ux=dx/l,uy=dy/l,A=[a.x+ux*a.c,a.y+uy*a.c],B=[b.x-ux*b.c,b.y-uy*b.c],p=[];for(let k=0;k<=24;k++)p.push([A[0]+(B[0]-A[0])*k/24,A[1]+(B[1]-A[1])*k/24]);strip(p,1,i*97,len(p));for(const e of[A,B]){D.push(e[0],e[1],0);DQ.push(13,rnd(),6+rnd(),1)}});
  const g=ln.geometry;g.setAttribute('position',new Float32BufferAttribute(P,3));g.setAttribute('e',new Float32BufferAttribute(E,3));g.setAttribute('q',new Float32BufferAttribute(Q,4));g.setIndex(I);const h=pt.geometry;h.setAttribute('position',new Float32BufferAttribute(D,3));h.setAttribute('q',new Float32BufferAttribute(DQ,4))},
  draw(v,t,dt,d,still){api.last=v;U.uT.value=t;U.uD.value=d;U.uV.value=v;U.uIn.value=still?1:Math.min(1,U.uIn.value+dt/2.4);if(v>.004)R.render(sc,cam)}};return api}
