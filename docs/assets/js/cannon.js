// Cam and the cannon. One small picture in the corner; one big picture that fires 1s and 0s and shrinks into it.
// Drawn on plain 2D canvases, so it works where the 3D sky can't. Still when the page is paused or the reader asks for less movement.
(()=>{const me=document.currentScript,ROOT=me.dataset.root,OWN=me.dataset.own,b=document.body,HOME=b.classList.contains('home'),TAU=6.2832;
const NAMES=['suit','workshop','grease'];
// from tools/avatar-crops.py, as parts of the picture's width: face centre x, y, circle size, lean. Then the cannon's mouth.
const FACE={suit:[.2816,.1327,.0981,0],workshop:[.3038,.1144,.1023,.0246],grease:[.3437,.1276,.1243,-.0607]},MOUTH={workshop:[.715,.33],grease:[.735,.285]},TALL=1122/1402;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;let still=calm;
const $=s=>document.querySelector(s),cl=(x,a=0,z=1)=>Math.min(z,Math.max(a,x)),sm=(a,z,x)=>{x=cl((x-a)/(z-a));return x*x*(3-2*x)},mix=(a,z,t)=>a+(z-a)*t,rnd=Math.random,dpr=Math.min(2,devicePixelRatio||1);
const make=(w,h=w)=>{const c=document.createElement('canvas');c.width=Math.round(w);c.height=Math.round(h);return c};
const load=f=>new Promise((y,n)=>{const i=new Image();i.onload=()=>y(i);i.onerror=n;i.src=ROOT+'assets/av/'+f+'.webp'});
// ---- the 1s and 0s, drawn once in green and once white hot
const CH='1010101010{}<>;/',CELL=48;let ink=make(1);const letters=()=>{const c=make(CELL*CH.length,CELL*2),x=c.getContext('2d');x.font=`700 ${CELL*.86}px "Geist Mono",ui-monospace,Menlo,monospace`;x.textAlign='center';x.textBaseline='middle';[...CH].forEach((k,i)=>['#2BE874','#E9FFF1'].forEach((q,r)=>{x.fillStyle=q;x.shadowColor='#2BE874';x.shadowBlur=r?7:4;x.fillText(k,(i+.5)*CELL,(r+.54)*CELL)}));ink=c};
letters();document.fonts.load('700 40px "Geist Mono"').then(letters,()=>{});
const glyph=(x,c,X,Y,s,a,hot)=>{if(a<.02)return;x.globalAlpha=a;x.drawImage(ink,c*CELL,hot?CELL:0,CELL,CELL,X-s/2,Y-s/2,s,s)};
// ---- the corner
const btn=document.createElement('button');btn.id='cam';btn.type='button';btn.className='off';btn.setAttribute('aria-label','Fire the cannon');const cv=document.createElement('canvas');btn.append(cv);b.append(btn);
const G=15;let S=64,P=22,cx=cv.getContext('2d'),disc=[],lum=[],cur=OWN?NAMES.indexOf(OWN):2,busy=0,ready=0;
const cells=[];for(let j=0;j<G;j++)for(let i=0;i<G;i++){const u=(i+.5)/G*2-1,v=(j+.5)/G*2-1,r=Math.hypot(u,v);if(r<1.06)cells.push({i,j,u,v,r,q:.62*rnd()+.38*(u-v+2)/4,a:rnd()*TAU,c:rnd()*10|0,w:.6+rnd()*.8})}
let faces;function cut(){S=btn.clientWidth||64;P=Math.round(S*.34);cv.width=cv.height=(S+P*2)*dpr;cv.style.cssText=`left:${-P}px;top:${-P}px;width:${S+P*2}px;height:${S+P*2}px`;
 disc=NAMES.map((_,k)=>{const c=make(S*dpr),x=c.getContext('2d');x.beginPath();x.arc(c.width/2,c.width/2,c.width/2,0,TAU);x.clip();x.imageSmoothingQuality='high';x.drawImage(faces,k*256,0,256,256,0,0,c.width,c.width);return c});
 if(!lum.length)lum=NAMES.map((_,k)=>{try{const c=make(G),x=c.getContext('2d');x.drawImage(faces,k*256,0,256,256,0,0,G,G);const d=x.getImageData(0,0,G,G).data;return cells.map(q=>{const o=(q.j*G+q.i)*4;return cl((d[o]*.3+d[o+1]*.59+d[o+2]*.11)/150,.1)})}catch(e){return cells.map(()=>.55)}});paint()}
// m: 0 one picture, 1 the next; between them it is only 1s and 0s, brightest where the face is
function paint(from=cur,to=cur,m=0){const x=cx,s=S/G;x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,S+P*2,S+P*2);x.save();x.translate(P,P);
 if(from===to||m<=0||m>=1)x.drawImage(disc[m>=1?to:from],0,0,S,S);
 else{x.fillStyle='rgba(2,8,5,.92)';x.beginPath();x.arc(S/2,S/2,S/2-.5,0,TAU);x.fill();const d=s*dpr;
  for(let k=0;k<cells.length;k++){const q=cells[k],o=sm(q.q*.3,q.q*.3+.14,m),n=sm(.56+q.q*.3,.7+q.q*.3,m),X=q.i*s,Y=q.j*s;
   if(o<1){x.globalAlpha=1-o;x.drawImage(disc[from],q.i*d,q.j*d,d,d,X,Y,s+.6,s+.6)}
   if(n>0){x.globalAlpha=n;x.drawImage(disc[to],q.i*d,q.j*d,d,d,X,Y,s+.6,s+.6)}
   const g=o*(1-n);if(g>.02){const f=Math.sin(Math.PI*cl((m-.08)/.84)),L=mix(lum[from][k],lum[to][k],sm(.35,.65,m)),a=q.a+m*3,z=f*s*(.22+q.r*q.r*q.w*1.9);glyph(x,q.c,X+s/2+Math.cos(a)*z*.6+q.u*z*.7,Y+s/2+Math.sin(a)*z*.6+q.v*z*.7,s*(1.25+.5*L),g*(.25+.75*L),L>.8)}}
  x.globalAlpha=1}
 x.restore()}
let live=null;function morph(to,sec=2.8){return new Promise(y=>{if(still||to===cur){cur=to;paint();return y()}const from=cur,me=live={to};let t=0,l=0;busy++;const f=n=>{if(live!==me){busy--;return y()}t+=l?Math.min(.05,(n-l)/1000):0;l=n;const m=still?1:cl(t/sec);paint(from,to,m);if(m<1)return requestAnimationFrame(f);cur=to;live=null;paint();busy--;y()};requestAnimationFrame(f)})}
// a tap in the middle of a change jumps to the end of it
const snap=()=>{if(live){cur=live.to;live=null;paint()}};
// ---- where it sits: tucks down behind the edge, or goes, rather than cover a button
const OWNPIC=$('.me');let away=!!OWNPIC;if(OWNPIC&&self.IntersectionObserver)new IntersectionObserver(e=>{away=e[e.length-1].isIntersecting;sit()},{threshold:.18}).observe(OWNPIC);
const KEEP='.nd span,.nd b,main .go,main .pill,main .link,.chips button,.lab span,.steps,footer a',WORDS='main h2,main h3,main a,.gi,main .note,.facts b';
// three corners: bottom left, bottom right, under the menu on the right. It stays put while its corner is clear
let at=0;const pad=()=>innerWidth<760?14:26,corner=k=>{const g=pad(),W=document.documentElement.clientWidth,H=innerHeight,s=S;return[[g,H-s-g-2],[W-s-g,H-s-g-2],[W-s-g,70]][k]};
function pick(){const see=r=>r.width&&r.bottom>0&&r.top<innerHeight,R=[...document.querySelectorAll(KEEP)].map(e=>e.getBoundingClientRect()).filter(see),T=[];
 document.querySelectorAll(WORDS).forEach(e=>{if(see(e.getBoundingClientRect())){const g=document.createRange(),t=document.createTreeWalker(e,4);while(t.nextNode()){g.selectNodeContents(t.currentNode);T.push(...[...g.getClientRects()].filter(see))}}});
 const hit=(L,x,y)=>L.some(r=>r.left<x+S+3&&r.right>x-3&&r.top<y+S+3&&r.bottom>y-3),A=[...R,...T],p=innerHeight-S*.56;
 // clear of everything, then tucked down, else out of the way
 for(const k of[at,0,1,2])if((k<2||HOME&&scrollY<40)&&!hit(A,...corner(k)))return[k,''];
 for(const k of[at,0,1])if(k<2&&!hit(A,corner(k)[0],p))return[k,'peek'];return[0,'off']}
function put(k){at=k;const[x,y]=corner(k);btn.style.left=x+'px';btn.style.top=y+'px'}
function sit(){if(!ready)return;const[k,c]=pick(),w=away||b.classList.contains('boom')?'off':c;if(k!==at&&w!=='off'&&btn.className!=='off'){btn.className='off';return void setTimeout(()=>{put(k);sit()},260)}put(k);btn.className=w}
let sc=0;addEventListener('scroll',()=>{clearTimeout(sc);sc=setTimeout(sit,110)},{passive:true});
let w0=innerWidth;addEventListener('resize',()=>{if(ready&&innerWidth!==w0){w0=innerWidth;cut()}sit()});
// ---- the big one
const big={},wide=n=>big[n]||(big[n]=load(n));
function soften(im,w,shut){const c=make(w*dpr,w*TALL*dpr),x=c.getContext('2d'),W=c.width,H=c.height;x.imageSmoothingQuality='high';x.drawImage(im,0,0,W,H);x.globalCompositeOperation='destination-in';
 for(const[g,st]of[[[0,0,W,0],shut?[0,0,.09,1,.7,1,.795,0]:[0,0,.09,1,.86,1,1,0]],[[0,0,0,H],[0,0,.07,1,.8,1,1,0]]]){const q=x.createLinearGradient(...g);for(let i=0;i<st.length;i+=2)q.addColorStop(st[i],`rgba(0,0,0,${st[i+1]})`);x.fillStyle=q;x.fillRect(0,0,W,H)}return c}
let stage,sx;const open=()=>{if(!stage){stage=make(1);stage.id='boom';stage.setAttribute('aria-hidden','true');b.append(stage);sx=stage.getContext('2d')}const W=innerWidth,H=stage.clientHeight||innerHeight;stage.width=W*dpr;stage.height=H*dpr;return[W,H]};
const shut=()=>{if(stage){stage.width=stage.height=1}};
// a load of 1s and 0s leaving one point. to: places they should land and become something; the rest go across the page
function shots(x0,y0,W,H,to,n,span){const L=[];const L_=Math.hypot(W,H);
 to.forEach((p,j)=>{const k=Math.round(n*.5/to.length);for(let i=0;i<k;i++){const a=rnd()*TAU,r=Math.sqrt(rnd())*p.r*.85,X=p.x+Math.cos(a)*r,Y=p.y+Math.sin(a)*r,d=Math.hypot(X-x0,Y-y0);L.push({t:j/to.length*span*.55+rnd()*span*.45,d:.55+d/L_*.6,x0,y0,x1:x0+Math.max(60,d*.5)*(.7+rnd()*.5),y1:y0-d*(.25+rnd()*.35),x2:X,y2:Y,s:13+rnd()*13,e:9,c:rnd()*CH.length|0,h:rnd()<.3,to:p})}});
 for(let i=L.length;i<n;i++){const a=-(.05+Math.pow(rnd(),1.1)*(x0>W*.6?2.1:1.3)),d=L_*(.45+rnd()*.75),X=x0+Math.cos(a)*d,Y=y0+Math.sin(a)*d;L.push({t:rnd()*span,d:.8+rnd()*.7,x0,y0,x1:mix(x0,X,.6),y1:mix(y0,Y,.75),x2:X,y2:Y+d*.35*rnd(),s:14+rnd()*rnd()*34,e:0,c:rnd()*CH.length|0,h:rnd()<.22})}return L}
function drawShots(L,t){for(const q of L){const u=(t-q.t)/q.d;if(u<0)continue;if(u>=1){if(q.to&&!q.to.hit){q.to.hit=1;q.to.land&&q.to.land()}continue}const v=1-Math.pow(1-u,1.6),w=1-v;
 for(const[g,al]of[[0,1],[.045,.34]]){const z=v-g,y=1-z;if(z<0)continue;glyph(sx,q.c,y*y*q.x0+2*y*z*q.x1+z*z*q.x2,y*y*q.y0+2*y*z*q.y1+z*z*q.y2,(q.e?mix(q.s,q.e,v):q.s*(.55+v*.8))*Math.min(1,.35+v*5),al*(q.e?1:Math.min(1,w*2.6)),q.h||v<.1)}}sx.globalAlpha=1}
const flash=(X,Y,r,a)=>{if(a<=0)return;const g=sx.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,`rgba(230,255,238,${.95*a})`);g.addColorStop(.25,`rgba(43,232,116,${.55*a})`);g.addColorStop(1,'rgba(43,232,116,0)');sx.globalAlpha=1;sx.fillStyle=g;sx.fillRect(X-r,Y-r,r*2,r*2)};
let hurry=0,running=0;
// o.first: the opening, made of 1s and 0s and nearly the whole screen. Otherwise it swells up out of the corner.
async function show(o){running=1;if(!o.first)hurry=0;btn.classList.add('off');const n=o.pic,im=await wide(n),[W,H]=open(),F=FACE[n],phone=W<760;
 const k1=o.first?phone?Math.min(W*1.34,H*.78):Math.min(W*.6,H*1.02):phone?Math.min(330,W*.84):Math.min(560,W*.42);// width of the big picture
 const x1=o.first?phone?-k1*.12:Math.max(0,W*.5-k1*.86):-k1*.06,y1=H-k1*TALL*(o.first&&!phone?1.0:.985);
 if(o.first)put(pick()[0]);const spot=corner(at),A={x:spot[0]+S/2,y:spot[1]+S/2,k:S/2/F[2]},B={x:x1+F[0]*k1,y:y1+F[1]*k1,k:k1};
 const two=[soften(im,k1,1),soften(im,k1,0)],mouth=[x1+MOUTH[n][0]*k1,y1+MOUTH[n][1]*k1],old=disc[cur],same=NAMES[cur]===n;
 // the opening gathers out of these
 let bits=[];if(o.first){const c=make(64,64*TALL),x=c.getContext('2d');x.drawImage(two[0],0,0,c.width,c.height);try{const d=x.getImageData(0,0,c.width,c.height).data;for(let j=0;j<c.height;j++)for(let i=0;i<64;i++){const p=(j*64+i)*4,l=(d[p]*.3+d[p+1]*.59+d[p+2]*.11)/255*d[p+3]/255;if(l>.13&&rnd()<.8){const a=rnd()*TAU,r=W*.25+rnd()*W*.7;bits.push([i/64*k1+x1,j/64*k1+y1,Math.min(1,l*2),Math.cos(a)*r,Math.sin(a)*r,rnd()*.28,rnd()*10|0])}}}catch(e){}}
 const T=o.first?{in:1.05,fire:1.35,out:2.7,end:3.4}:{in:.42,fire:.6,out:1.7,end:2.25},to=o.to?o.to(W,H):[],L=shots(...mouth,W,H,to,o.first?phone?420:560:phone?230:320,o.first?.9:.65);o.fired=0;
 await new Promise(done=>{let t=0,l=0;const f=now=>{const dt=l?Math.min(.05,(now-l)/1000):0;l=now;t+=dt;if((hurry||still)&&t<T.out){t=T.out;to.forEach(p=>{if(!p.hit){p.hit=1;p.land&&p.land()}});L.length=0}
  sx.setTransform(dpr,0,0,dpr,0,0);sx.clearRect(0,0,W,H);sx.imageSmoothingQuality='high';
  if(t>=T.fire&&!o.fired){o.fired=1;o.onfire&&o.onfire()}
  const z=t<T.out?o.first?1:sm(0,T.in,t):1-sm(T.out,T.end,t),kick=t>T.fire?Math.exp(-(t-T.fire)*7)*Math.sin(Math.min(1,(t-T.fire)*22)*1.57):-sm(T.fire-.22,T.fire,t)*-.35;
  const k=A.k*Math.pow(B.k/A.k,z),X=mix(A.x,B.x,z)-kick*k*.022,Y=mix(A.y,B.y,z)+kick*k*.012,th=F[3]*(1-z),r=mix(S/2,k1*1.25,z*z);
  const seen=o.first?sm(T.in-.45,T.in,t):1;
  if(z>.0001&&t<T.end){sx.save();if(z<1){sx.beginPath();sx.arc(X,Y,r,0,TAU);sx.clip()}sx.translate(X,Y);sx.rotate(-th);sx.translate(-F[0]*k,-F[1]*k);sx.globalAlpha=seen;sx.drawImage(two[0],0,0,k,k*TALL);const go=sm(T.fire,T.fire+.22,t);if(go>0){sx.globalAlpha=go*seen;sx.drawImage(two[1],0,0,k,k*TALL)}sx.restore();
   if(!same&&z<.45&&t<T.out){sx.globalAlpha=1-z/.45;const s=k*F[2]*2;sx.drawImage(old,X-s/2,Y-s/2,s,s)}
   if(z<.6){sx.globalAlpha=1-z/.6;sx.strokeStyle='#2BE874';sx.lineWidth=2;sx.beginPath();sx.arc(X,Y,r+1,0,TAU);sx.stroke()}sx.globalAlpha=1}
  if(o.first&&t<T.in+.05){const fade=1-sm(T.in-.3,T.in+.05,t);for(const q of bits){const u=sm(q[5],q[5]+.62,t),v=1-u;glyph(sx,q[6],q[0]+q[3]*v+Math.sin(u*3.14)*q[4]*.12,q[1]+q[4]*v,mix(7,k1/64*1.45,u),(.15+.85*q[2])*(.25+.75*u)*fade,q[2]>.85)}sx.globalAlpha=1}
  if(t>T.fire)flash(mouth[0],mouth[1],k1*.42*(1+(t-T.fire)*1.5),1-(t-T.fire)*4.5);
  drawShots(L,t-T.fire);
  if(t<T.end||L.some(q=>t-T.fire<q.t+q.d)){if(t>=T.end&&!o.home){o.home=1;settle()}return requestAnimationFrame(f)}if(!o.home)settle();shut();running=0;done()};
  const settle=()=>{cur=NAMES.indexOf(n);paint();b.classList.remove('boom');btn.style.transition='none';sit();btn.offsetWidth;btn.style.transition='';o.done&&o.done()};requestAnimationFrame(f)})}
// fire straight from a picture that is already on the page
async function spray(x,y,k){if(running)return;running=1;const[W,H]=open(),L=shots(x,y,W,H,[],W<760?260:360,.65);await new Promise(d=>{let t=0,l=0;const f=n=>{t+=l?Math.min(.05,(n-l)/1000):0;l=n;sx.setTransform(dpr,0,0,dpr,0,0);sx.clearRect(0,0,W,H);flash(x,y,k*.4*(1+t*1.5),1-t*4.5);drawShots(L,t);if(!still&&L.some(q=>t<q.t+q.d))return requestAnimationFrame(f);d()};requestAnimationFrame(f)});shut();running=0}
if(OWNPIC)OWNPIC.onclick=()=>{if(still||running)return;const r=OWNPIC.getBoundingClientRect(),m=OWNPIC.dataset.mouth.split(',');OWNPIC.classList.remove('kick');OWNPIC.offsetWidth;OWNPIC.classList.add('kick');spray(r.left+r.width*m[0],r.top+r.height*m[1],r.width)};
// ---- on the home page the 1s and 0s become the projects
const sky=()=>self.SKY&&SKY.at?SKY:null,flat=()=>b.classList.contains('nogl')?[...document.querySelectorAll('.flat a')]:null;
const marks=all=>(W,H)=>{const s=sky(),f=flat();if(f)return f.map(e=>{const r=e.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,r:r.width*.35,land:()=>e.classList.add('in')}}).filter(p=>all||p.y>0&&p.y<H);
 if(!s||b.classList.contains('open'))return[];return s.at().map((p,i)=>({...p,i})).filter(p=>all||p.y>60&&p.y<H+p.r*.5).map(p=>({...p,land:()=>s.born(p.i)}))};
btn.onclick=()=>{if(running)return;snap();if(still){cur=(cur+1)%3;return paint()}const pic=NAMES[cur]==='suit'?'workshop':NAMES[cur],to=HOME?marks(false):null;let L=[];show({pic,to:to&&((W,H)=>L=to(W,H)),onfire(){const s=sky();if(s)L.forEach(p=>s.hide(p.i))},done(){if(OWN)setTimeout(()=>running||morph(NAMES.indexOf(OWN)),900)}}).catch(()=>{running=0;sit()})};
// ---- start
const KEY='cannon-seen',seen=()=>{try{return Date.now()-(+localStorage.getItem(KEY)||0)<72e6}catch(e){return false}},OPEN=HOME&&!calm&&(location.hash==='#cannon'||!seen()&&!location.hash&&scrollY<40);
if(OPEN){b.classList.add('boom');if(self.SKY)SKY.hid=1}
const free=()=>{b.classList.remove('boom');const s=sky();if(s)s.at().forEach((_,i)=>s.born(i));else if(self.SKY)SKY.hid=0;sit()};
addEventListener('bench:still',e=>{still=calm||e.detail});
load('faces').then(async im=>{faces=im;cut();ready=1;
 if(!OPEN)return sit();
 try{localStorage.setItem(KEY,Date.now())}catch(e){}
 let now;const quick=()=>{hurry=1;if(!running)now()};for(const e of['pointerdown','keydown','wheel','touchmove'])addEventListener(e,quick,{passive:true,once:true});
 const slow=new Promise((_,n)=>{now=n;setTimeout(n,3500)});await Promise.race([Promise.all([wide('grease'),new Promise(y=>{const f=()=>sky()||flat()?y():setTimeout(f,40);f()})]),slow]);
 await show({pic:'grease',first:1,to:marks(true)});free()}).catch(()=>{running=0;if(faces)ready=1;free()});
// the slow round of three, only where there is a pause button
if(!OWN)setInterval(()=>{if(ready&&!still&&!running&&!busy&&!document.hidden&&btn.className==='')morph((cur+1)%3)},8500);
self.CAMDBG={morph,show,get cur(){return cur},paint,sit,get running(){return running}};
})();
