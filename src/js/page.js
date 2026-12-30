// Every page: the menu, the slow stars behind, and the title that types itself.
(()=>{const $=s=>document.querySelector(s),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,b=document.body,m=$('#menu');
const menu=on=>{b.classList.toggle('menu',on);m.inert=!on;(on?$('#mx'):$('#mb')).focus({preventScroll:true})};
$('#mb').onclick=()=>menu(true);$('#mx').onclick=()=>menu(false);addEventListener('keydown',e=>{if(e.key==='Escape'&&b.classList.contains('menu'))menu(false)});
m.addEventListener('click',e=>{if(e.target.closest('a'))menu(false)});
// title: letters appear one by one behind a green caret
const h=$('main h1');if(h&&!calm){const t=h.textContent;h.setAttribute('aria-label',t);h.textContent='';const w=document.createElement('span');w.ariaHidden='true';
 t.split(/( )/).forEach(x=>{if(x===' '){w.append(' ');return}const g=document.createElement('span');g.className='w';[...x].forEach(c=>{const s=document.createElement('span');s.className='c';s.textContent=c;g.append(s)});w.append(g)});h.append(w);
 const l=[...w.querySelectorAll('.c')],step=Math.min(55,800/l.length);let i=0;const go=()=>{l[i-1]?.classList.remove('k');if(i<l.length){l[i].classList.add('on','k');i++;setTimeout(go,step)}else{l[i-1].classList.add('k','z');setTimeout(()=>l[i-1].classList.remove('k','z'),2600)}};setTimeout(go,180)}
// stars
const c=$('#stars'),x=c.getContext('2d');let W,H,d,S=[];const size=()=>{d=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;c.width=W*d;c.height=H*d;const n=Math.round(Math.min(260,W*H/2600));S=Array.from({length:n},(_,i)=>{const r=k=>{const v=Math.sin((i+1)*k)*43758.5453;return v-Math.floor(v)};return[r(12.9),r(78.2),.5+r(37.7)**4*1.5,r(93.9),r(21.3)>.9]});draw(0)};
const draw=t=>{x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,W,H);for(const[a,y,s,q,g]of S){x.globalAlpha=(.16+.5*q)*(.72+.28*Math.sin(t*(.5+q)+q*50));x.fillStyle=g?'#2BE874':'#fff';x.beginPath();x.arc(((a+t*.0008*(.3+q))%1)*W,y*H,s*.75,0,7);x.fill()}};
let w0=0;addEventListener('resize',()=>{if(innerWidth!==w0||Math.abs(innerHeight-H)>140){w0=innerWidth;size()}});w0=innerWidth;size();
if(!calm){let last=0;const f=n=>{requestAnimationFrame(f);if(document.hidden||n-last<60)return;last=n;draw(n/1000)};requestAnimationFrame(f)}})();
