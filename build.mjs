// Builds the whole site into docs/. Run: node build.mjs
// Everything you would edit lives in data/*.json and posts/*.md. No installs needed.
// DRAFTS=/some/folder node build.mjs OUT=... previews posts that are not in the repo yet.
import fs from 'node:fs';import path from 'node:path';
const OUT=process.env.OUT||'docs',J=f=>JSON.parse(fs.readFileSync('data/'+f+'.json','utf8'));
const S=J('site'),P=J('projects'),G=J('gallery'),N=J('news'),A=J('about');
const e=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'’');
const arrow='<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 10 10 2M4 2h6v6" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
const day=d=>{const[y,m,x]=d.split('-');return +x+' '+'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[m-1]};
const by=Object.fromEntries(P.map(p=>[p.slug,p]));
const dims={};const size=f=>{const n=fs.statSync('src/print/'+f).size;return n>1e6?(n/1e6).toFixed(n>1e7?0:1)+' MB':Math.round(n/1e3)+' KB'};
const mm=f=>{const b=fs.readFileSync('src/print/'+f),n=b.readUInt32LE(80),lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<n;i++)for(let v=0;v<3;v++)for(let a=0;a<3;a++){const x=b.readFloatLE(84+i*50+12+v*12+a*4);if(x<lo[a])lo[a]=x;if(x>hi[a])hi[a]=x}return hi.map((h,a)=>Math.round(h-lo[a]))};

const NAV=[['blog/','Blog','blog'],['whats-new/','What’s new','news'],['gallery/','Gallery','gallery'],['about/','About','about']];
const write=(f,s)=>{const p=path.join(OUT,f);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,s)};
function page(file,{title,desc,cur='',cls='',body,abs=false,img='share'}){
 const depth=file.split('/').length-1,R=abs?S.url:'../'.repeat(depth)||'./';
 const links=NAV.map(([h,t,k])=>`<a class="tape" href="${R}${h}"${k===cur?' aria-current="page"':''}>${t}</a>`).join('');
 const url=S.url+file.replace(/index\.html$/,'');
 const brand=file==='index.html'?`<h1 class="brand">${e(S.name)}</h1>`:`<a class="brand" href="${R}">${e(S.name)}</a>`;
 write(file,`<!doctype html><html lang="en-AU"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${file==='index.html'?e(S.name):e(title)+' | '+e(S.name)}</title><meta name="description" content="${e(desc)}">
<meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(desc)}"><meta property="og:type" content="website"><meta property="og:url" content="${url}"><meta property="og:image" content="${S.url}assets/${img}.png"><meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#F2B90C">
<link rel="icon" href="${R}assets/icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="${R}assets/icon-180.png"><link rel="alternate" type="application/rss+xml" title="${e(S.name)}" href="${R}feed.xml"><link rel="stylesheet" href="${R}assets/site.css"></head>
<body class="${cls}">${body(R,`<header class="top">${brand}<nav aria-label="Main">${links}</nav><details class="men"><summary class="tape">Menu</summary><div>${links.replaceAll('class="tape" ','')}</div></details></header>`)}
<footer><div class="in"><div><a href="${R}">Home</a>${NAV.map(([h,t])=>`<a href="${R}${h}">${t}</a>`).join('')}</div><div><a href="https://github.com/${S.github}">Code on GitHub</a><a href="${R}feed.xml">Feed</a></div></div></footer>
<script>document.addEventListener('click',e=>{const d=document.querySelector('.men[open]');if(d&&!d.contains(e.target))d.open=false})</script></body></html>`)}
const pic=(R,n,alt='')=>`<span class="o"><img class="k" src="${R}assets/img/${n}-s.webp" alt=""><img class="m" src="${R}assets/img/${n}.webp" alt="${e(alt)}"></span>`;
const ext=(R,u)=>/^https?:/.test(u)?`href="${u}"`:`href="${R}${u}"`;

// ---- posts: a tiny markdown reader (## heading, ![caption](picture), [link](url), **bold**)
const inl=(s,R)=>e(s).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/\[(.+?)\]\((.+?)\)/g,(m,t,u)=>`<a href="${/^https?:/.test(u)?u:R+u}">${t}</a>`);
const md=(s,R)=>s.trim().split(/\n\s*\n/).map(b=>{let m;if(m=b.match(/^## (.+)/))return`<h2>${inl(m[1],R)}</h2>`;if(m=b.match(/^!\[(.*)\]\((.+)\)$/))return`<figure><img src="${R}assets/pics/${m[2]}.webp" alt="${e(m[1])}" loading="lazy"><figcaption>${inl(m[1],R)}</figcaption></figure>`;return`<p>${inl(b.replace(/\n/g,' '),R)}</p>`}).join('\n');
const dirs=['posts',process.env.DRAFTS].filter(d=>d&&fs.existsSync(d));
const posts=dirs.flatMap(d=>fs.readdirSync(d).filter(f=>f.endsWith('.md')).map(f=>{const[,h,b]=fs.readFileSync(path.join(d,f),'utf8').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);const o=Object.fromEntries(h.split('\n').map(l=>[l.slice(0,l.indexOf(':')).trim(),l.slice(l.indexOf(':')+1).trim()]));return{...o,slug:f.replace(/\.md$/,''),text:b}})).sort((a,b)=>b.date.localeCompare(a.date));
const card=(R,p)=>`<a class="p" href="${R}blog/${p.slug}/"><div class="ph"><img src="${R}assets/img/${p.img}.webp" alt=""></div><p><b>${e(p.title)}</b><span>${e(p.line)}</span></p></a>`;
const news=(R,n)=>`<ul class="news">${N.slice(0,n).map(x=>`<li><span class="date">${day(x.date)}</span><a href="${R}projects/${x.project}/">${e(x.text)}</a></li>`).join('')}</ul><a class="more" href="${R}whats-new/">All the news</a>`;

fs.rmSync(OUT,{recursive:true,force:true});
for(const[a,b]of[['img','assets/img'],['pics','assets/pics'],['fonts','assets/fonts'],['models','assets/models'],['js','assets/js'],['print','print'],['play','play']])fs.cpSync('src/'+a,path.join(OUT,b),{recursive:true});
for(const f of['site.css','icon.svg','icon-180.png','share.png'])if(fs.existsSync('src/'+f))fs.cpSync('src/'+f,path.join(OUT,'assets',f));
write('.nojekyll','');if(S.domain)write('CNAME',S.domain);

// ---- home
const tile=(R,p)=>`<div class="t${p.wide?' wide':''}" style="grid-area:${p.area}"><i class="peg" style="left:${p.peg||'50%'}"></i>${pic(R,p.img)}<div class="lab"><a class="main tape" href="${R}${p.href||'projects/'+p.slug+'/'}">${e(p.name)}</a><small>${e(p.line)}</small></div><a class="go" ${ext(R,p.go)} aria-label="${e(p.goShort||'Open')} ${e(p.name)}">${e(p.goShort||'Open')} ${arrow}</a></div>`;
page('index.html',{title:S.name,desc:S.tagline,cls:'home',body:(R,h)=>`<div class="board"><div class="in">${h}<main class="g">${P.map(p=>tile(R,{...p,goShort:p.slug==='game1'?'Play':'Open'})).join('')}${tile(R,{name:'Gallery',line:'Models to spin and print',img:'drake',area:'6/1/8/5',wide:1,href:'gallery/',go:'gallery/',goShort:'Look'})}</main></div></div>
<div class="low"><div class="in"><section style="margin-bottom:64px"><h2>Right now</h2><div class="live" id="live" data-root="${R}"><div><svg class="clk" viewBox="0 0 360 250" role="img" aria-label="A gear clock showing your time"></svg></div><div><p class="k2" id="wk">Worked on lately</p><div class="warm" id="warm">${[...new Set(N.map(x=>x.project))].slice(0,3).map(s=>`<a href="${R}projects/${s}/"><img src="${R}assets/img/${by[s].img}.webp" alt=""><b>${e(by[s].name)}</b><span>${day(N.find(x=>x.project===s).date)}</span></a>`).join('')}</div></div></div></section>
<div class="two">${posts.length?`<section><h2>Fresh off the bench</h2>${posts.slice(0,3).map(p=>card(R,p)).join('')}<a class="more" href="${R}blog/">All posts</a></section>`:''}<section><h2>What’s new</h2>${news(R,5)}</section></div></div></div>
<script>window.BENCH=${JSON.stringify({owner:S.github,map:Object.fromEntries(P.map(p=>[p.repo,{s:p.slug,n:p.name,i:p.img}]))})}</script><script src="${R}assets/js/live.js" defer></script>`});

// ---- projects
for(const p of P)page(`projects/${p.slug}/index.html`,{title:p.name,desc:p.intro,body:(R,h)=>`<div class="board"><div class="in">${h}<main class="hero"><div><span class="stamp">${e(p.stamp)}</span><h1>${e(p.name)}</h1><p style="margin-top:18px"><span class="lead">${e(p.intro)}</span></p><div class="acts"><a class="btn" ${ext(R,p.go)}>${e(p.goLabel)} ${arrow}</a>${p.model?`<a class="tape" style="padding:14px" href="${R}gallery/#${p.model}">Spin it in 3D</a>`:''}</div></div>${pic(R,p.img,p.name)}</main></div></div>
<div class="low"><div class="in"><div class="facts">${p.facts.map(([a,b],i)=>`<div><i>${i+1}</i><b>${e(a)}</b><span>${e(b)}</span></div>`).join('')}</div>
${p.strip?`<div class="strip">${p.strip.map(i=>{const g=G.find(x=>x.img===i);return`<a href="${R}gallery/#${g.id}"><img src="${R}assets/img/${i}.webp" alt="${e(g.name)}"></a>`}).join('')}</div><p style="margin-top:16px"><a class="more" href="${R}gallery/">Spin and print them in the gallery</a></p>`:''}
${p.path?`<div class="path">${[['station','A gauge sends a burst'],['mast','A hilltop passes it on'],['pi','A base station hears it'],['map','The map shows the links']].map(([i,t])=>`<div><img src="${R}assets/img/${i==='map'?'map.svg':i+'.webp'}" alt=""><b>${t}</b></div>`).join('')}</div>`:''}
${p.pics?`<div class="pics${p.pics.length===1?' one':''}">${p.pics.map(([f,c])=>`<figure><img src="${R}assets/pics/${f}.webp" alt="${e(c)}" loading="lazy"><figcaption>${e(c)}</figcaption></figure>`).join('')}</div>`:''}
${p.note?`<p class="note">${e(p.note)}</p>`:''}
${(l=>l.length?`<section style="margin-top:56px"><h2>Lately</h2><ul class="news">${l.map(x=>`<li><span class="date">${day(x.date)}</span>${e(x.text)}</li>`).join('')}</ul></section>`:'')(N.filter(x=>x.project===p.slug))}
<p style="margin-top:26px"><a class="more" href="https://github.com/${S.github}/${p.repo}">See the code</a></p></div></div>`});

// ---- gallery
const kinds=['All',...new Set(G.map(g=>g.kind))];
const items=G.map(g=>({...g,size:g.file?.endsWith('.stl')?mm(g.file).join(' x ')+' mm':'',mb:g.file?size(g.file):''}));
page('gallery/index.html',{title:'Gallery',desc:'3D models to spin with your finger, and files to print.',cur:'gallery',body:(R,h)=>`<div class="board" style="min-height:80vh"><div class="in">${h}<main class="pg"><h1>Gallery</h1><p><span class="sub">Tap one to spin it. Most have a file to print.</span></p>
<div class="chips">${kinds.map((k,i)=>`<button type="button" aria-pressed="${!i}" data-k="${k}">${k}</button>`).join('')}</div>
<div class="gal">${items.map(g=>`<button type="button" class="gi" data-id="${g.id}" data-k="${g.kind}">${pic(R,g.img,'')}<span class="tape">${e(g.name)}</span><em>${g.file?'Spin and print':'Spin'}</em></button>`).join('')}</div></main></div></div>
<dialog id="v" aria-label="3D model"><div class="ld">Loading</div><div class="vt"><h2></h2><p></p></div><button class="x" type="button" aria-label="Close">&times;</button><div class="vb"></div></dialog>
<script>window.G=${JSON.stringify(items.map(({id,name,glb,file,fileNote,metal,rough,up,size,mb,from})=>({id,name,glb,file,fileNote,metal,rough,up,size,mb,from,fromName:by[from].name})))};window.R="${R}"</script><script type="module" src="${R}assets/js/gallery.js"></script>`});

// ---- what's new, blog, about, 404
page('whats-new/index.html',{title:'What’s new',desc:'The latest changes across every project.',cur:'news',body:(R,h)=>`<div class="board"><div class="in">${h}<div class="pg" style="padding:0"><h1>What’s new</h1></div></div></div><div class="low"><main class="in"><ul class="wn">${N.map(x=>`<li><span class="date">${day(x.date)}</span><div class="ph"><img src="${R}assets/img/${x.img}.webp" alt=""></div><a href="${R}projects/${x.project}/"><b>${e(x.text)}</b><span>${e(by[x.project].name)}</span></a></li>`).join('')}</ul></main></div>`});
page('blog/index.html',{title:'Blog',desc:'How things got built, one at a time.',cur:'blog',body:(R,h)=>`<div class="board"><div class="in">${h}<div class="pg" style="padding:0"><h1>Blog</h1></div></div></div><div class="low"><main class="in">${posts.length?posts.map(p=>card(R,p)).join(''):'<p class="empty">The first post is on its way.</p>'}</main></div>`});
for(const p of posts)page(`blog/${p.slug}/index.html`,{title:p.title,desc:p.line,cur:'blog',body:(R,h)=>`<div class="board"><div class="in">${h}<div class="hero" style="min-height:0"><div><span class="date" style="background:var(--ink);color:#fff">${day(p.date)} ${p.date.slice(0,4)}</span><h1 style="margin-top:16px;font-size:clamp(42px,5.4vw,74px)">${e(p.title)}</h1></div><div style="--h:1">${pic(R,p.img)}</div></div></div></div><div class="low"><main class="post">${md(p.text,R)}</main></div>`});
page('about/index.html',{title:'About',desc:A.lines[0],cur:'about',body:(R,h)=>`<div class="board" style="min-height:76vh"><div class="in">${h}<main class="pg ab"><div><h1>${e(A.hello)}</h1>${A.lines.map(l=>`<p><span>${e(l)}</span></p>`).join('')}</div><div class="pile">${P.map(p=>`<a href="${R}projects/${p.slug}/" aria-label="${e(p.name)}">${pic(R,p.img)}</a>`).join('')}</div></main></div></div>`});
page('404.html',{title:'Nothing on this peg',desc:'That page is missing.',abs:true,body:(R,h)=>`<div class="board" style="min-height:80vh"><div class="in">${h}<main class="pg"><h1>Nothing on this peg</h1><p style="margin:16px 0 26px"><span class="sub">That page has moved or never was.</span></p><a class="btn" href="${R}">Back to the board</a></main></div></div>`});
write('feed.xml',`<?xml version="1.0" encoding="utf-8"?><rss version="2.0"><channel><title>${e(S.name)}</title><link>${S.url}</link><description>${e(S.tagline)}</description>${posts.map(p=>`<item><title>${e(p.title)}</title><link>${S.url}blog/${p.slug}/</link><guid>${S.url}blog/${p.slug}/</guid><pubDate>${new Date(p.date+'T00:00:00+10:00').toUTCString()}</pubDate><description>${e(p.line)}</description></item>`).join('')}</channel></rss>`);
console.log('built',OUT,P.length,'projects',G.length,'models',posts.length,'posts');
