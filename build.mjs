// Draws the animated banner, the strip under the space station and the link buttons in this profile's README.
// GitHub plays CSS animation inside an SVG image, but no scripts, so everything is drawn ahead of time.
// `node fetch.mjs && node build.mjs` refreshes the numbers and redraws.
import fs from 'fs'
const W=846, OUT='assets'
const data=JSON.parse(fs.readFileSync('data/contributions.json'))
const px=fs.readFileSync('data/hands-460.gray') // the profile picture, 460 x 460, one byte per pixel
const FONT=`-apple-system,BlinkMacSystemFont,'Segoe UI','Noto Sans',Helvetica,Arial,sans-serif`

const t={bg:'#050505',card:'#0b0b0b',line:'#242424',ink:'#fafafa',mute:'#969696',acc:'#ffffff',
  lv:['#181818','#0e4429','#006d32','#26a641','#39d353'],hand:['#2c2c2c','#5e5e5e','#a2a2a2','#ffffff']}

const n1=x=>+x.toFixed(1)
const rng=s=>()=>((s=Math.imul(s^s>>>15,s|1),s^=s+Math.imul(s^s>>>7,s|61),(s^s>>>14)>>>0)/4294967296)
const sq=(x,y,s)=>`M${n1(x)} ${n1(y)}h${s}v${s}h-${s}z`
const T=(x,y,s,t,o={})=>`<text x="${x}" y="${y}" font-size="${s}" fill="${o.f}" font-weight="${o.w||400}" text-anchor="${o.a||'start'}">${t}</text>`
const card=(t,x,y,w,h)=>`<rect x="${x+.5}" y="${y+.5}" width="${w-1}" height="${h-1}" rx="10" fill="${t.card}" stroke="${t.line}"/>`

// ---------- numbers ----------
const first=data.days.findIndex(d=>d[1]>0), since=data.days.slice(first)
let streak=0,run=0;for(const d of since){run=d[1]?run+1:0;streak=Math.max(streak,run)}
const active=since.filter(d=>d[1]).length, best=Math.max(...since.map(d=>d[1]))
const STATS=[[data.total.toLocaleString('en-US'),'contributions'],[String(active),'active days'],[String(streak),'day best streak'],[String(best),'in one day']]
// The calendar covers a year; until it is full, name the month it starts in.
const SPAN=first<7?'over the last year':'since '+new Date(since[0][0]+'T12:00Z').toLocaleString('en-US',{month:'long',timeZone:'UTC'})

// ---------- hands made of commit squares ----------
function hands(t,w,h,{s,top,cell,fade,gapX}){ // s = scale on the 460px picture, top = picture y at the strip's top edge
 const r=rng(5),size=n1(cell*.8),L=[0,1].map(()=>[0,1,2,3].map(()=>[[],[]])),split=250
 const tipX=[],lum=(x0,y0,d)=>{let sum=0,mx=0,n=0;for(let y=y0|0;y<y0+d;y++)for(let x=x0|0;x<x0+d;x++)if(x>=0&&x<460&&y>=0&&y<460){const v=px[y*460+x];sum+=v;mx=Math.max(mx,v);n++}return n?[sum/n,mx]:[0,0]}
 const d=cell/s
 for(let y=top;y<Math.min(372,top+h/s);y+=d)for(let x=0;x<460;x+=d){const side=x<split?0:1,[a,m]=lum(x,y,d)
  const v=side?a*1.4:a*1.3+m*.62; if(v<30)continue
  const edge=Math.min(x,460-x)/48; if(fade&&edge<1&&r()>edge*1.05+.1)continue
  const k=v>178?3:v>116?2:v>64?1:0
  L[side][k][r()<.07?1:0].push(sq((side?w-(460-x)*s-gapX:x*s+gapX),(y-top)*s,size))}
 const tip=[((246*s+gapX)+(w-(460-255)*s-gapX))/2,(229-top)*s], G=cell*2,rings=[]
 for(let y=G*.3;y<h;y+=G)for(let x=G*.3;x<w;x+=G){const k=Math.floor(Math.hypot(x-tip[0],y-tip[1])/(G*1.6));(rings[k]??=[]).push(sq(x,y,n1(G*.78)))}
 const all=rings.flat().filter(Boolean).join('')
 const wave=rings.map((p,k)=>p?`<path class="rp" style="animation-delay:${n1(k*.09)}s;--o:${n1(Math.max(.12,.95-k*.035))}" d="${p.join('')}" fill="${t.lv[k<4?4:k<9?3:2]}" opacity="0"/>`:'').join('')
 const H=i=>`<g class="${i?'hr':'hl'}">${L[i].map((l,k)=>`<path d="${l[0].join('')}" fill="${t.hand[k]}"/><path class="tw" style="animation-delay:-${k}s" d="${l[1].join('')}" fill="${t.hand[Math.min(3,k+1)]}"/>`).join('')}</g>`
 const S=cell,bolt=[[-1,0],[1,0],[0,-1],[0,1],[-2,0],[2,0],[0,-2],[0,2],[-1,-1],[1,1]].map(([a,b])=>sq(tip[0]-S/2+a*S,tip[1]-S/2+b*S,size)).join('')
 return `<path d="${all}" fill="${t.lv[0]}" opacity=".62"/>${wave}<defs><radialGradient id="sg"><stop stop-color="${t.hand[3]}" stop-opacity=".75"/><stop offset=".3" stop-color="${t.acc}" stop-opacity=".25"/><stop offset="1" stop-color="${t.acc}" stop-opacity="0"/></radialGradient></defs>
<circle class="sp" cx="${n1(tip[0])}" cy="${n1(tip[1])}" r="${n1(70*s)}" fill="url(#sg)" opacity="0"/>${H(0)}${H(1)}<path class="sp" d="${bolt}${sq(tip[0]-S/2,tip[1]-S/2,size)}" fill="#fff" opacity="0"/>`}

const CSS=`text{font-family:${FONT}}.tw{animation:tw 4.5s ease-in-out infinite}@keyframes tw{50%{opacity:.15}}
.bob{animation:bob 11s ease-in-out infinite}@keyframes bob{50%{transform:translateY(-7px) rotate(1.6deg)}}
.bl{animation:bl 2s steps(1) infinite}@keyframes bl{0%{opacity:1}30%{opacity:.1}}
.hl{animation:hl 7s ease-in-out infinite}.hr{animation:hr 7s ease-in-out infinite}
@keyframes hl{0%,100%{transform:translate(-13px,4px)}45%,55%{transform:none}}@keyframes hr{0%,100%{transform:translate(13px,-3px)}45%,55%{transform:none}}
.sp{animation:sp 7s linear infinite}@keyframes sp{0%,43%{opacity:0}46%{opacity:1}48%{opacity:.35}50%{opacity:1}60%,100%{opacity:0}}
.rp{animation:rp 7s linear infinite}@keyframes rp{0%,45%{opacity:0}48%{opacity:var(--o)}58%,100%{opacity:0}}
.sc{animation:sc 6s ease-in-out infinite}@keyframes sc{0%,55%,100%{opacity:0}25%{opacity:.8}}`
const svg=(w,h,title,body,r=12)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${title}"><title>${title}</title><style>${CSS}</style><defs><clipPath id="fr"><rect width="${w}" height="${h}" rx="${r}"/></clipPath></defs><g clip-path="url(#fr)">${body}</g></svg>`

const GL={A:'0111010001100011111110001100011000 1',L:'10000100001000010000100001000011111',E:'11111100001000011110100001000011111',K:'10001100101010011000101001001010001',H:'10001100011000111111100011000110001',O:'01110100011000110001100011000101110',T:'11111001000010000100001000010000100'}
function pixelName(t,x,y,p,glow=t.lv[4]){let X=x,base='',cols=[];for(const ch of 'ALEKHOLT'){const g=GL[ch].replace(/ /g,'');for(let i=0;i<35;i++)if(g[i]=='1'){const c=i%5,q=sq(X+c*p,y+(i/5|0)*p,n1(p*.82));base+=q;(cols[Math.round((X-x)/p)+c]??=[]).push(q)}X+=p*6}
 return `<path d="${base}" fill="${t.ink}"/>`+cols.map((c,i)=>c?`<path class="sc" style="animation-delay:${n1(i*.06)}s" d="${c.join('')}" fill="${glow}" opacity="0"/>`:'').join('')}
const BIO=['Solo developer','39.8% CAGR quantitative model']

// ---------- banner ----------
function hero(t){const h=440,H=536;let b=`<rect width="${W}" height="${H}" fill="${t.bg}"/><svg width="${W}" height="${h}" viewBox="0 0 ${W} ${h}">`
  b+=hands(t,W,h,{s:1.72,top:101,cell:4.8,fade:false,gapX:0})
  b+=`<defs><linearGradient id="fd" x1="0" y1="1" x2=".55" y2=".45"><stop offset=".35" stop-color="${t.bg}"/><stop offset="1" stop-color="${t.bg}" stop-opacity="0"/></linearGradient></defs><rect y="190" width="620" height="250" fill="url(#fd)"/>`
  b+=`</svg>`+pixelName(t,36,312,8)+T(36,400,17,BIO[0],{f:t.ink,w:600})+T(36,422,15,BIO[1],{f:t.mute})
  const bw=(W-72)/since.length;b+=`<rect y="${h}" width="${W}" height="96" fill="${t.card}"/><rect y="${h}" width="${W}" height="1" fill="${t.line}"/>`
  // every day since the first commit, as a skyline
  b+=since.map((d,i)=>{const q=Math.max(1.5,Math.sqrt(d[1]/best)*40);return`<rect x="${n1(36+i*bw)}" y="${n1(h+62-q)}" width="${n1(bw*.74)}" height="${n1(q)}" fill="${t.lv[d[1]?d[2]:0]}"/>`}).join('')
  b+=T(36,h+82,13,`<tspan fill="${t.ink}" font-weight="600">${STATS[0][0]}</tspan> contributions, one bar per day ${SPAN}`,{f:t.mute})+T(W-36,h+82,13,'Swift, Python, Metal, JavaScript',{f:t.mute,a:'end'})
  return[W,H,b]}

const ICON={X:'M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z',
 TikTok:'M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z'}
const badge=(t,n)=>{const w=276,h=54,ic=n=='Instagram'?`<g fill="none" stroke="${t.ink}" stroke-width="2.2"><rect x="1.5" y="1.5" width="21" height="21" rx="6"/><circle cx="12" cy="12" r="5"/></g><circle cx="18" cy="6" r="1.5" fill="${t.ink}"/>`:`<path d="${ICON[n]}" fill="${t.ink}"/>`
 return svg(w,h,`${n}: alekyyc`,card(t,0,0,w,h)+`<g transform="translate(20 17) scale(.85)">${ic}</g>`+T(54,32,14,n,{f:t.ink,w:600})+T(w-20,32,14,'@alekyyc',{f:t.mute,a:'end'}),10)}

// ---------- strip under the space station: name, bio, one bar per day ----------
function strip(t){const h=150,x0=318,bw=(W-32-x0)/since.length,grey=['#181818','#3d3d3d','#6b6b6b','#a3a3a3','#fafafa']
 return[W,h,`<rect width="${W}" height="${h}" fill="${t.card}"/><rect width="${W}" height="1" fill="${t.line}"/>`+pixelName(t,32,34,5,'#6b6b6b')+T(32,94,15,BIO[0],{f:t.ink,w:600})+T(32,116,14,BIO[1],{f:t.mute})
 +since.map((d,i)=>{const q=Math.max(1.5,Math.sqrt(d[1]/best)*58);return`<rect x="${n1(x0+i*bw)}" y="${n1(92-q)}" width="${n1(bw*.72)}" height="${n1(q)}" fill="${grey[d[1]?d[2]:0]}"/>`}).join('')
 +T(x0,116,13,`<tspan fill="${t.ink}" font-weight="600">${STATS[0][0]}</tspan> contributions ${SPAN}`,{f:t.mute})+T(W-32,116,13,'Swift, Python, Metal, JavaScript',{f:t.mute,a:'end'})]}

// ---------- write ----------
const still=s=>s.replace(/animation:[^;}]+/g,'animation:none') // for visitors who ask for less motion
fs.mkdirSync(OUT,{recursive:true})
const[w,h,b]=hero(t),s=svg(w,h,`AlekHolt. ${BIO.join('. ')}. ${STATS.map(a=>a.join(' ')).join(', ')}.`,b)
fs.writeFileSync(OUT+'/banner.svg',s);fs.writeFileSync(OUT+'/banner-still.svg',still(s))
{const[w,h,b]=strip(t),s=svg(w,h,`AlekHolt. ${BIO.join('. ')}. ${STATS[0][0]} contributions ${SPAN}.`,b,0)
fs.writeFileSync(OUT+'/strip.svg',s);fs.writeFileSync(OUT+'/strip-still.svg',still(s))}
for(const n of['X','TikTok','Instagram'])fs.writeFileSync(`${OUT}/${n.toLowerCase()}.svg`,badge(t,n))
