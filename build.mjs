// Builds the whole site into docs/. Run: node build.mjs
// Everything you would edit lives in data/*.json and posts/*.md. No installs needed.
// DRAFTS=/some/folder node build.mjs OUT=... previews posts that are not in the repo yet.
import fs from 'node:fs';import path from 'node:path';import {createHash} from 'node:crypto';
const OUT=process.env.OUT||'docs',J=f=>JSON.parse(fs.readFileSync('data/'+f+'.json','utf8'));
const S=J('site'),P=J('projects'),G=J('gallery'),N=J('news'),A=J('about'),L=J('links'),MP=J('map');
const e=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'’');
const day=d=>{const[y,m,x]=d.split('-');return +x+' '+'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[m-1]};
// a short tag on the end of each script and style address, so browsers fetch a new one only when it changed
const tag={},v=f=>tag[f]??=f+'?v='+createHash('md5').update(fs.readFileSync('src/'+f.replace(/^(?=sky\.js)/,'js/'))).digest('hex').slice(0,6);
const by=Object.fromEntries(P.map(p=>[p.slug,p]));
const dims={};const size=f=>{const n=fs.statSync('src/print/'+f).size;return n>1e6?(n/1e6).toFixed(n>1e7?0:1)+' MB':Math.round(n/1e3)+' KB'};
const mm=f=>{const b=fs.readFileSync('src/print/'+f),n=b.readUInt32LE(80),lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<n;i++)for(let v=0;v<3;v++)for(let a=0;a<3;a++){const x=b.readFloatLE(84+i*50+12+v*12+a*4);if(x<lo[a])lo[a]=x;if(x>hi[a])hi[a]=x}return hi.map((h,a)=>Math.round(h-lo[a]))};

const NAV=[['map/','Map','map'],['gallery/','Gallery','gallery'],['whats-new/','What’s new','news'],['blog/','Blog','blog'],['about/','About','about']];
const write=(f,s)=>{const p=path.join(OUT,f);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,s)};
const ext=(R,u)=>/^https?:/.test(u)?`href="${u}" target="_blank" rel="noopener"`:`href="${R}${u}"`;
const count=['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve'][P.length]||P.length;
const ic={still:'<button class="pill ic" id="still" type="button"></button>',x:'<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16"/></svg>',l:'<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.500 3.500L6 10l6.500 6.500"/></svg>',r:'<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7.500 3.500L14 10l-6.500 6.500"/></svg>'};
// own: the picture of Cam that belongs to a page. Pages without one go round all three (only where there is a pause button).
function page(file,{title,desc,cur='',cls='',body,abs=false,sky=false,own=sky?'':'workshop'}){
 const depth=file.split('/').length-1,R=abs?S.url:'../'.repeat(depth)||'./',home=file==='index.html';
 const links=NAV.map(([h,t,k])=>`<a href="${R}${h}"${k===cur?' aria-current="page"':''}>${t}</a>`).join('');
 const url=S.url+file.replace(/index\.html$/,'');
 write(file,`<!doctype html><html lang="en-AU"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${home?e(S.name):e(title)+' | '+e(S.name)}</title><meta name="description" content="${e(desc)}">
<meta property="og:site_name" content="${e(S.name)}"><meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(desc)}"><meta property="og:type" content="website"><meta property="og:url" content="${url}"><meta property="og:image" content="${S.url}assets/share.png"><meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#000000">
<link rel="icon" href="${R}assets/icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="${R}assets/icon-180.png"><link rel="alternate" type="application/rss+xml" title="${e(S.name)}" href="${R}feed.xml"><link rel="preload" href="${R}assets/fonts/geist-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="${R}assets/${v('look.css')}"></head>
<body class="${cls}"><canvas id="stars" aria-hidden="true"></canvas>
<header class="top"><a class="brand" href="${R}"><i></i>${e(S.name)}</a><nav aria-label="Main">${links}</nav>${sky?ic.still:''}<button class="pill" id="mb" type="button">Menu</button></header>
<div id="menu" inert><div class="r"><button class="pill" id="mx" type="button">Close</button></div><div class="cols"><div><h2>Pages</h2><a href="${R}"${home?' aria-current="page"':''}>Home</a>${links}</div><div><h2>Launch</h2>${P.map(p=>`<a ${ext(R,p.go)}>${e(p.name)}</a>`).join('')}</div></div></div>
${body(R)}
<footer><div class="in"><div><a href="${R}">Home</a>${links.replace(/ aria-current="page"/,'')}</div><div><a href="https://github.com/${S.github}">Code on GitHub</a><a href="${R}feed.xml">Feed</a></div></div></footer>
<script src="${R}assets/${v('js/page.js')}"></script><script src="${R}assets/${v('js/cannon.js')}" data-root="${R}" data-own="${own}"></script></body></html>`)}
// a big picture of Cam at the top of a page; touch it and the cannon goes off. mouth: where the 1s and 0s leave it
const cam=(R,n,w,h,mouth)=>`<button type="button" class="me ${n}" data-mouth="${mouth}" aria-label="Fire the cannon"><img src="${R}assets/av/${n}.webp" width="${w}" height="${h}" alt="A cartoon of Cam as ${n==='suit'?'a monkey in a suit, with a mug':n==='workshop'?'a monkey in a suit, on a cannon that fires code':'a grease monkey, on a cannon that fires code'}"></button>`;
const pic=(R,n,alt='')=>`<img src="${R}assets/img/${n}.webp" alt="${e(alt)}" loading="lazy">`;
// what the moving sky needs to know about each project
const skyItem=(R,p)=>({id:p.slug,name:p.name,line:p.line,go:/^https?:/.test(p.go)?p.go:R+p.go,goLabel:p.goLabel,note:p.short||'',page:`${R}projects/${p.slug}/`});
const sky=(R,o)=>`<script>window.SKY=${JSON.stringify({root:R,...o}).replace(/</g,'\\u003c')}</script><script src="${R}assets/${v('js/sky.js')}" defer></script>`;
const key='<p class="key"><span>Slow</span><i></i><span>Fast, 3 m/s</span></p>';

// ---- posts: a tiny markdown reader (## heading, ![caption](picture), [link](url), **bold**)
const inl=(s,R)=>e(s).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/\[(.+?)\]\((.+?)\)/g,(m,t,u)=>`<a href="${/^https?:/.test(u)?u:R+u}">${t}</a>`);
const md=(s,R)=>s.trim().split(/\n\s*\n/).map(b=>{let m;if(m=b.match(/^## (.+)/))return`<h2>${inl(m[1],R)}</h2>`;if(m=b.match(/^!\[(.*)\]\((.+)\)$/))return`<figure><img src="${R}assets/pics/${m[2]}.webp" alt="${e(m[1])}" loading="lazy"><figcaption>${inl(m[1],R)}</figcaption></figure>`;return`<p>${inl(b.replace(/\n/g,' '),R)}</p>`}).join('\n');
const dirs=['posts',process.env.DRAFTS].filter(d=>d&&fs.existsSync(d));
const posts=dirs.flatMap(d=>fs.readdirSync(d).filter(f=>f.endsWith('.md')).map(f=>{const[,h,b]=fs.readFileSync(path.join(d,f),'utf8').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);const o=Object.fromEntries(h.split('\n').map(l=>[l.slice(0,l.indexOf(':')).trim(),l.slice(l.indexOf(':')+1).trim()]));return{...o,slug:f.replace(/\.md$/,''),text:b}})).sort((a,b)=>b.date.localeCompare(a.date));
const card=(R,p)=>`<a class="p" href="${R}blog/${p.slug}/"><div class="ph">${pic(R,p.img)}</div><p><b>${e(p.title)}</b><span>${e(p.line)}</span></p></a>`;
const to=(R,x)=>R+(x.to||`projects/${x.project}/`);
const news=(R,n)=>`<ul class="news">${N.slice(0,n).map(x=>`<li><a href="${to(R,x)}">${pic(R,x.img)}<b>${e(x.text)}</b><span class="date">${day(x.date)}</span></a></li>`).join('')}</ul>`;
const strip=(R,ids)=>`<div class="strip">${ids.map(i=>{const g=G.find(x=>x.img===i);return`<a href="${R}gallery/#${g.id}">${pic(R,i)}<b>${e(g.name)}</b></a>`}).join('')}</div>`;

fs.rmSync(OUT,{recursive:true,force:true});
for(const[a,b]of[['img','assets/img'],['pics','assets/pics'],['fonts','assets/fonts'],['models','assets/models'],['sky','assets/sky'],['js','assets/js'],['av','assets/av'],['print','print'],['play','play']])fs.cpSync('src/'+a,path.join(OUT,b),{recursive:true});
fs.rmSync(path.join(OUT,'assets/sky/sky.json'),{force:true});
for(const f of['look.css','icon.svg','icon-180.png','share.png'])fs.cpSync('src/'+f,path.join(OUT,'assets',f));
write('.nojekyll','');if(S.domain)write('CNAME',S.domain);

// ---- home
page('index.html',{title:S.name,desc:S.tagline,cls:'home',sky:true,body:R=>`<main><section id="sky" aria-label="${count} things I’ve made"><canvas id="gl" aria-hidden="true"></canvas><div class="hd"><h1>Pick a star</h1><p class="sub">${count} things I’ve made. Touch one.</p></div><div class="labs"></div></section>
<div class="flat">${P.map(p=>`<a href="${R}projects/${p.slug}/">${pic(R,p.img)}<b>${e(p.name)}</b></a>`).join('')}</div><noscript><style>#sky,#stars,#mb,#still{display:none}.flat{display:grid}</style></noscript>
<div class="panel" aria-live="polite">${key}<div><h2 class="nm"></h2><p class="ln"></p></div><button class="rd x" type="button" aria-label="Close">${ic.x}</button><p class="note"></p><div class="with" aria-label="Works with"></div><p class="steps" aria-hidden="true"></p><div class="act"><button class="rd pv" type="button" aria-label="Previous">${ic.l}</button><a class="go" target="_blank" rel="noopener"></a><button class="rd nx" type="button" aria-label="Next">${ic.r}</button></div><a class="more">See how it works</a></div>
<div class="in">
${posts.length?`<section><h2>Fresh off the bench</h2><div class="posts">${posts.slice(0,3).map(p=>card(R,p)).join('')}</div>${posts.length>3?`<a class="link" href="${R}blog/">All posts</a>`:''}</section>`:''}
<section class="join"><a class="link" href="${R}map/">See how they join up</a></section>
<section><h2>Right now</h2><div class="live" id="live" data-root="${R}"><svg class="clk" viewBox="0 0 360 250" role="img" aria-label="A gear clock showing your time"></svg><div><p class="k2" id="wk">Worked on lately</p><div class="warm" id="warm">${[...new Set(N.filter(x=>x.project).map(x=>x.project))].slice(0,3).map(s=>`<a href="${R}projects/${s}/">${pic(R,by[s].img)}<b>${e(by[s].name)}</b><span>${day(N.find(x=>x.project===s).date)}</span></a>`).join('')}</div></div></div></section>
<section><h2>What’s new</h2>${news(R,4)}<a class="link" href="${R}whats-new/">All the news</a></section>
<section><h2>Spin and print</h2>${strip(R,['ship','castle','medalstar','sub','drake'])}<a class="link" href="${R}gallery/">Open the gallery</a></section></div></main>
<script>window.BENCH=${JSON.stringify({owner:S.github,map:Object.fromEntries(P.filter(p=>p.repo).map(p=>[p.repo,{s:p.slug,n:p.name,i:p.img}]))})}</script><script src="${R}assets/${v('js/now.js')}" defer></script>
${sky(R,{items:P.map(p=>skyItem(R,p)),circles:L.circles,links:L.links.map(l=>[l.a,l.b,l.draw])})}`});

// ---- projects: the item itself on top, going from stars to code to the real thing
for(const p of P){const goes=L.links.filter(l=>l.a===p.slug||l.b===p.slug).map(l=>[by[l.a===p.slug?l.b:l.a],l.why]),late=N.filter(x=>x.project===p.slug);
page(`projects/${p.slug}/index.html`,{title:p.name,desc:p.intro,cls:'proj',sky:true,body:R=>`<main><div class="hero in"><div id="sky" class="solo"><canvas id="gl" aria-hidden="true"></canvas><div class="labs" hidden></div><img class="still" src="${R}assets/img/${p.img}.webp" alt="${e(p.name)}">${p.slug==='ring-jet'?key:'<p class="key"></p>'}</div>
<div class="say"><h1>${e(p.name)}</h1><p class="lead">${e(p.intro)}</p><p class="stamp"><i></i>${e(p.stamp)}</p><div class="acts"><a class="go" ${ext(R,p.go)}>${e(p.goLabel)}</a>${p.model?`<a class="pill" href="${R}gallery/#${p.model}">Spin it</a>`:''}</div>${p.note?`<p class="note">${e(p.note)}</p>`:''}</div></div>
<div class="in">
<section class="facts">${p.facts.map(([a,b])=>`<div><b>${e(a)}</b><span>${e(b)}</span></div>`).join('')}</section>
${p.path?`<section class="path">${[['station','A gauge sends a burst'],['mast','A hilltop passes it on'],['pi','A base station hears it'],['map','The map shows the links']].map(([i,t])=>`<div><img src="${R}assets/img/${i==='map'?'map.svg':i+'.webp'}" alt="" loading="lazy"><b>${t}</b></div>`).join('')}</section>`:''}
${p.strip?`<section>${strip(R,p.strip)}<a class="link" href="${R}gallery/">Spin and print them</a></section>`:''}
${p.book?`<section class="book"><h2>${e(p.book.title)}</h2><p class="sub">${e(p.book.line)}</p><div class="strip">${p.book.pages.map(([n,t])=>`<a href="${p.book.read}&amp;page=${n}" target="_blank" rel="noopener"><img src="${R}assets/pics/nobody-${String(n).padStart(2,'0')}.webp" width="620" height="1000" alt="${e(t)}" loading="lazy"></a>`).join('')}</div><div class="acts"><a class="go" ${ext(R,p.book.read)}>Read it</a><a class="pill" href="${R}gallery/#${p.book.print}">Spin and print</a></div></section>`:''}
${p.pics?`<section class="pics${p.pics.length===1?' one':''}">${p.pics.map(([f,c])=>`<figure><img src="${R}assets/pics/${f}.webp" alt="${e(c)}" loading="lazy"><figcaption>${e(c)}</figcaption></figure>`).join('')}${p.picNote?`<p class="pn">${e(p.picNote)}</p>`:''}</section>`:''}
${goes.length?`<section><h2>Works with</h2><div class="goes">${goes.map(([q,w])=>`<a href="${R}projects/${q.slug}/">${pic(R,q.img)}<p><b>${e(q.name)}</b><span>${e(w)}</span></p></a>`).join('')}</div></section>`:''}
${late.length?`<section><h2>Lately</h2><ul class="late">${late.map(x=>`<li><span class="date">${day(x.date)}</span>${e(x.text)}</li>`).join('')}</ul></section>`:''}
${p.repo||p.code?`<a class="link" href="https://github.com/${S.github}/${p.code||p.repo}">See the code</a>`:''}</div></main>
${sky(R,{solo:p.slug,items:[skyItem(R,p)]})}`})}

// ---- gallery
const kinds=['All',...new Set(G.map(g=>g.kind))];
const items=G.map(g=>({...g,size:g.file?.endsWith('.stl')?mm(g.file).join(' x ')+' mm':'',mb:g.file?size(g.file):''}));
page('gallery/index.html',{title:'Gallery',desc:'3D models to spin with your finger, and files to print.',cur:'gallery',own:'grease',body:R=>`<main class="in pg"><header class="cam">${cam(R,'grease',1080,864,'.735,.285')}<div><h1>Gallery</h1><p class="sub">Touch one to spin it. Most have a file to print.</p></div></header>
<div class="chips">${kinds.map((k,i)=>`<button type="button" aria-pressed="${!i}" data-k="${k}">${k}</button>`).join('')}</div>
<div class="gal">${items.map(g=>`<button type="button" class="gi" data-id="${g.id}" data-k="${g.kind}">${pic(R,g.img)}<b>${e(g.name)}</b><span>${g.file?'Spin and print':'Spin'}</span></button>`).join('')}</div></main>
<dialog id="v" aria-label="3D model"><div class="ld">Loading</div><div class="vt"><h2></h2><p></p></div><button class="rd x" type="button" aria-label="Close">${ic.x}</button><div class="vb"></div></dialog>
<script>window.G=${JSON.stringify(items.map(({id,name,glb,file,fileNote,metal,rough,up,size,mb,from})=>({id,name,glb,file,fileNote,metal,rough,up,size,mb,from,fromName:by[from].name})))};window.R="${R}"</script><script type="module" src="${R}assets/${v('js/viewer.js')}"></script>`});

// ---- the map: every project, what it is, and what it passes to the others
const lk=L.links.map(l=>({...l,to:l.from===l.a?l.b:l.a}));
page('map/index.html',{title:'Map',desc:'Every project, what it is, and how they join up.',cur:'map',cls:'mapp',body:R=>`<main class="in pg"><h1>How it all joins up</h1><p class="sub">Touch one to see what it talks to.</p>
<div class="map" id="map"><svg aria-hidden="true"></svg>${P.map(p=>`<button type="button" class="nd${lk.some(l=>l.a===p.slug||l.b===p.slug)?'':' solo'}" data-id="${p.slug}" aria-pressed="false" style="--x:${MP.wide[p.slug][0]}%;--y:${MP.wide[p.slug][1]}%;--tx:${MP.tall[p.slug][0]}%;--ty:${MP.tall[p.slug][1]}%"><span>${pic(R,p.img)}</span><b>${e(p.name)}</b></button>`).join('')}</div>
<div class="tell" id="tell" aria-live="polite" hidden></div>
${MP.groups.map(g=>`<section class="grp"><h2>${e(g.name)}</h2><ul>${g.of.map(s=>by[s]).map(p=>`<li><a href="${R}projects/${p.slug}/">${pic(R,p.img)}<p><b>${e(p.name)}</b><span>${e(p.intro)}</span></p></a>${lk.filter(l=>l.from===p.slug).map(l=>`<p class="to"><i></i>${e(l.why)}</p>`).join('')}</li>`).join('')}</ul></section>`).join('')}</main>
<script>window.MAP=${JSON.stringify({p:Object.fromEntries(P.map(p=>[p.slug,{n:p.name,l:p.line,u:`${R}projects/${p.slug}/`}])),l:lk.map(l=>[l.from,l.to,l.why])}).replace(/</g,'\\u003c')}</script><script src="${R}assets/${v('js/map.js')}"></script>`});

// ---- what's new, blog, about, 404
page('whats-new/index.html',{title:'What’s new',desc:'The latest changes across every project.',cur:'news',own:'grease',body:R=>`<main class="in pg"><h1>What’s new</h1><div class="days">${[...new Set(N.map(x=>x.date))].map(d=>`<section><h2>${day(d)}</h2><ul>${N.filter(x=>x.date===d).map(x=>`<li><a href="${to(R,x)}">${pic(R,x.img)}<p><b>${e(x.text)}</b><span>${e(x.project?by[x.project].name:S.name)}</span></p></a></li>`).join('')}</ul></section>`).join('')}</div></main>`});
page('blog/index.html',{title:'Blog',desc:'How things got built, one at a time.',cur:'blog',body:R=>`<main class="in pg"><header class="cam">${cam(R,'workshop',1080,864,'.715,.33')}<div><h1>Blog</h1><p class="sub">How things got built, one at a time.</p></div></header><div class="posts">${posts.length?posts.map(p=>card(R,p)).join(''):'<p>The first post is on its way.</p>'}</div></main>`});
for(const p of posts)page(`blog/${p.slug}/index.html`,{title:p.title,desc:p.line,cur:'blog',body:R=>`<main class="in"><header class="ph1"><img src="${R}assets/img/${p.img}.webp" alt=""><div><p class="date">${day(p.date)} ${p.date.slice(0,4)}</p><h1>${e(p.title)}</h1></div></header><article class="post">${md(p.text,R)}</article></main>`});
page('about/index.html',{title:'About',desc:A.lines[0],cur:'about',own:'suit',body:R=>`<main class="in pg ab"><header class="cam">${cam(R,'suit',504,700,'.97,.6')}<div><h1>${e(A.hello)}</h1>${A.lines.map(l=>`<p>${e(l)}</p>`).join('')}</div></header><div class="pile">${P.map(p=>`<a href="${R}projects/${p.slug}/">${pic(R,p.img)}<b>${e(p.name)}</b></a>`).join('')}</div></main>`});
page('404.html',{title:'No star here',desc:'That page is missing.',abs:true,body:R=>`<main class="in pg lost"><h1>No star here</h1><p class="sub">That page has moved or never was.</p><a class="go" href="${R}">Back to the start</a></main>`});
write('feed.xml',`<?xml version="1.0" encoding="utf-8"?><rss version="2.0"><channel><title>${e(S.name)}</title><link>${S.url}</link><description>${e(S.tagline)}</description>${posts.map(p=>`<item><title>${e(p.title)}</title><link>${S.url}blog/${p.slug}/</link><guid>${S.url}blog/${p.slug}/</guid><pubDate>${new Date(p.date+'T00:00:00+10:00').toUTCString()}</pubDate><description>${e(p.line)}</description></item>`).join('')}</channel></rss>`);
console.log('built',OUT,P.length,'projects',G.length,'models',posts.length,'posts');
