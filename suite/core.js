// Shared by every United by Rail page except the map: the network, its timetable, a small map and a few helpers.
// The network itself comes from ../map (land.js, data.js, times.js, timetable.js), so a change there shows up everywhere.
const UBR=(()=>{
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const store={get(k,d=null){try{const v=localStorage.getItem('ubr-'+k);return v===null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem('ubr-'+k,JSON.stringify(v))}catch{}}};
const NAMES={AL:'Albania',AD:'Andorra',AM:'Armenia',AT:'Austria',AZ:'Azerbaijan',BY:'Belarus',BE:'Belgium',BA:'Bosnia and Herzegovina',BG:'Bulgaria',HR:'Croatia',CY:'Cyprus',CZ:'Czechia',DK:'Denmark',EE:'Estonia',FI:'Finland',FR:'France',GE:'Georgia',DE:'Germany',GR:'Greece',HU:'Hungary',IS:'Iceland',IE:'Ireland',IT:'Italy',XK:'Kosovo',LV:'Latvia',LI:'Liechtenstein',LT:'Lithuania',LU:'Luxembourg',MT:'Malta',MD:'Moldova',MC:'Monaco',ME:'Montenegro',NL:'Netherlands',MK:'North Macedonia',NO:'Norway',PL:'Poland',PT:'Portugal',RO:'Romania',RU:'Russia',SM:'San Marino',RS:'Serbia',SK:'Slovakia',SI:'Slovenia',ES:'Spain',SE:'Sweden',CH:'Switzerland',TR:'Türkiye',UA:'Ukraine',GB:'United Kingdom',VA:'Vatican City',FO:'Faroe Islands',MA:'Morocco'};
const COUNTRIES=Object.keys(NAMES).filter(c=>c!=='FO'&&c!=='MA').sort((a,b)=>NAMES[a].localeCompare(NAMES[b]));
const THE=new Set(['NL','GB','FO']),the=c=>(THE.has(c)?'the ':'')+NAMES[c];
const CAPS={AL:'Tirana',AD:'Andorra la Vella',AM:'Yerevan',AT:'Vienna',AZ:'Baku',BY:'Minsk',BE:'Brussels',BA:'Sarajevo',BG:'Sofia',HR:'Zagreb',CY:'Nicosia',CZ:'Prague',DK:'Copenhagen',EE:'Tallinn',FI:'Helsinki',FR:'Paris',GE:'Tbilisi',DE:'Berlin',GR:'Athens',HU:'Budapest',IS:'Reykjavík',IE:'Dublin',IT:'Rome',XK:'Pristina',LV:'Riga',LI:'Vaduz',LT:'Vilnius',LU:'Luxembourg',MT:'Valletta',MD:'Chișinău',MC:'Monaco',ME:'Podgorica',NL:'Amsterdam',MK:'Skopje',NO:'Oslo',PL:'Warsaw',PT:'Lisbon',RO:'Bucharest',RU:'Moscow',SM:'San Marino',RS:'Belgrade',SK:'Bratislava',SI:'Ljubljana',ES:'Madrid',SE:'Stockholm',CH:'Bern',TR:'Ankara',UA:'Kyiv',GB:'London',VA:'Vatican City'};
// main track width on today's national railways, in millimetres; 0 means no railway
const GAUGE={ES:1668,PT:1668,IE:1600,FI:1524,EE:1520,LV:1520,LT:1520,BY:1520,UA:1520,MD:1520,RU:1520,GE:1520,AM:1520,AZ:1520,IS:0,MT:0,CY:0,AD:0,SM:0,FO:0};
const gauge=c=>GAUGE[c]??1435;
// countries that share a land border
const NB=Object.fromEntries(`AL:ME XK MK GR|AD:FR ES|AM:GE AZ TR|AT:DE CZ SK HU SI IT CH LI|AZ:RU GE AM TR|BY:PL LT LV RU UA|BE:FR NL DE LU|BA:HR RS ME|BG:RO RS MK GR TR|HR:SI HU RS BA ME|CZ:DE PL SK AT|DK:DE|EE:LV RU|FI:SE NO RU|FR:BE LU DE CH IT MC ES AD|GE:RU AZ AM TR|DE:DK PL CZ AT CH FR LU BE NL|GR:AL MK BG TR|HU:AT SK UA RO RS HR SI|IE:GB|IT:FR CH AT SI SM VA|XK:RS ME AL MK|LV:EE LT BY RU|LI:CH AT|LT:LV BY PL RU|LU:BE DE FR|MD:RO UA|MC:FR|ME:HR BA RS XK AL|NL:BE DE|MK:XK RS BG GR AL|NO:SE FI RU|PL:DE CZ SK UA BY LT RU|PT:ES|RO:UA MD BG RS HU|RU:NO FI EE LV LT PL BY UA GE AZ|SM:IT|RS:HU RO BG MK XK ME BA HR|SK:PL UA HU AT CZ|SI:IT AT HU HR|ES:PT FR AD|SE:NO FI|CH:FR DE LI AT IT|TR:GR BG GE AM AZ|UA:BY PL SK HU RO MD RU|GB:IE|VA:IT|IS:|MT:|CY:`.split('|').map(r=>{const[c,n]=r.split(':');return[c,n?n.split(' '):[]]}));
const KIND={X:'Express',I:'InterCity',N:'Night',B:'Borderland',F:'Sea'};
const SPEED={X:180,I:110,N:120,B:75,F:42};
const T=ST.map((s,i)=>({i,n:s[0],l:s[1],c:s[2],x:s[3],y:s[4],t:s[5],pop:POP[s[0]]||2000,lines:[]}));
const byName=Object.fromEntries(T.map(s=>[s.n,s.i]).reverse());
const E=TR.map((e,i)=>{const p=[];let x=0,y=0;for(let j=0;j<e.p.length;j+=2){x+=e.p[j];y+=e.p[j+1];p.push([x,y])}return{...e,i,p}});
const ek={};E.forEach(e=>{ek[e.a+'_'+e.b]=e;ek[e.b+'_'+e.a]=e});
const L=LN.map((l,i)=>{const o={...l,k:l.i[0],ix:i,e:[]};for(let j=1;j<l.s.length;j++)o.e.push(ek[l.s[j-1]+'_'+l.s[j]]);o.st=l.t||l.s;o.st.forEach(s=>{if(!T[s].lines.includes(i))T[s].lines.push(i)});o.cs=[...new Set(o.st.map(s=>T[s].c))];o.km=o.e.reduce((a,e)=>a+e.k,0);return o});
const CAPST=Object.fromEntries(Object.entries(CAPS).filter(([,n])=>byName[n]!==undefined).map(([c,n])=>[c,byName[n]]));
const byCountry={};T.forEach(s=>(byCountry[s.c]??=[]).push(s.i));
// countries joined by a train or a ferry
const JOIN={};E.forEach(e=>{const a=T[e.a].c,b=T[e.b].c;if(a!==b){(JOIN[a]??=new Set()).add(b);(JOIN[b]??=new Set()).add(a)}});
let local=store.get('local-names',false);
const nm=s=>{s=typeof s==='number'?T[s]:s;return local&&s.l?s.l:s.n.replace(/ FR$/,'')};
// ---------- timetable ----------
const YEAR=2050;
const legMin=(l,e)=>{const km=l.k==='X'?Math.min(e.k,e.g*1.12):l.k==='N'||l.k==='I'||l.k==='B'?Math.min(e.k,e.g*1.6):e.k;return km/SPEED[l.k]*60};
const ZONE={GB:'Europe/London',IE:'Europe/Dublin',PT:'Europe/Lisbon',FO:'Atlantic/Faroe',IS:'Atlantic/Reykjavik',MA:'Africa/Casablanca',FI:'Europe/Helsinki',EE:'Europe/Tallinn',LV:'Europe/Riga',LT:'Europe/Vilnius',BG:'Europe/Sofia',RO:'Europe/Bucharest',GR:'Europe/Athens',CY:'Asia/Nicosia',MD:'Europe/Chisinau',UA:'Europe/Kiev',TR:'Europe/Istanbul',BY:'Europe/Minsk',RU:'Europe/Moscow',GE:'Asia/Tbilisi',AM:'Asia/Yerevan',AZ:'Asia/Baku'};
const UTC=(zone,d)=>{try{const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:zone,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).formatToParts(d).map(x=>[x.type,x.value]));return Math.round((Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute)-Math.floor(d/6e4)*6e4)/6e4)}catch{return 60}};
const pad=n=>String(n).padStart(2,'0');
const todayIso=()=>{const d=new Date();return`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`};
const TT=makeTimetable(T,L,(l,e,y)=>y>=Math.max(l.y,e.y),legMin),nets={};
function net(iso=todayIso()){return nets[iso]??=(()=>{const d=new Date(iso+'T12:00:00Z'),b=UTC('Europe/Brussels',d),o={};for(const c in NAMES)o[c]=ZONE[c]?UTC(ZONE[c],d)-b:0;const kg=UTC('Europe/Kaliningrad',d)-b;return TT.build(YEAR,s=>s.n==='Kaliningrad'?kg:o[s.c],OFFSETS)})()}
const hhmm=m=>{m=TT.mod(Math.round(m),1440);return pad(Math.floor(m/60))+':'+pad(m%60)};
const at=(m,s,N=net())=>hhmm(m+N.off(T[s]));
const dayOf=(m,s,N=net())=>Math.floor((m+N.off(T[s]))/1440);
const nowBase=()=>{const d=new Date();return TT.mod(d.getUTCHours()*60+d.getUTCMinutes()+d.getSeconds()/60+UTC('Europe/Brussels',d),1440)};
const dur=m=>{m=Math.round(m);return m>=60?Math.floor(m/60)+' h'+(m%60?' '+m%60+' min':''):m+' min'};
const dist=(a,b)=>Math.hypot(T[a].x-T[b].x,T[a].y-T[b].y)/2;
const lonlat=(x,y)=>{const r=Math.hypot(x,y)/12742;if(!r)return[14,51];const c=2*Math.asin(r/2),q=Math.PI/180,f=51*q,yy=-y/12742,xx=x/12742;return[14+Math.atan2(xx*Math.sin(c),r*Math.cos(f)*Math.cos(c)-yy*Math.sin(f)*Math.sin(c))/q,Math.asin(Math.cos(c)*Math.sin(f)+yy*Math.sin(c)*Math.cos(f)/r)/q]};
T.forEach(s=>{[s.lon,s.lat]=lonlat(s.x,s.y)});
const fmt=n=>Math.round(n).toLocaleString('en-GB');
const legKm=g=>{const l=L[g.l];let k=0;for(let j=1;j<g.s.length;j++)k+=ek[g.s[j-1]+'_'+g.s[j]].k;return k};
// quickest door-to-door time to everywhere for someone leaving between 07:00 and 10:00
const quickC={};
const quick=a=>quickC[a]??=(()=>{const N=net(),z=N.off(T[a]),m=Array(T.length).fill(Infinity);m[a]=0;for(let h=7;h<=10;h++){const r=TT.run(N,a,h*60-z);T.forEach(s=>{if(s.i!==a)for(const j of r.to(s.i))m[s.i]=Math.min(m[s.i],j.arr-j.dep)})}return m})();
// ---------- invented fares, used by the games and the fare advisor ----------
const RATE={X:.15,I:.12,N:.13,B:.12,F:.1};
const fare=g=>4+legKm(g)*RATE[L[g.l].k]+(L[g.l].k==='N'?25:0),fareOf=j=>Math.round(j.legs.reduce((a,g)=>a+fare(g),0));
// each pass turns a list of trips {f:fare, km, x:has Express, n:has Night, cs:[countries], day} into a price
const PASSES=[
['Ordinary tickets','Pay for each trip',t=>t.reduce((a,x)=>a+x.f,0)],
['Half-fare card','€75 a year, then every ticket is half price',t=>75+t.reduce((a,x)=>a+x.f/2,0)],
['One-country month','€95 for every train except the Express inside one country',t=>{const c=[...new Set(t.flatMap(x=>x.cs))];return Math.min(...c.map(q=>95+t.reduce((a,x)=>a+(x.cs.length===1&&x.cs[0]===q&&!x.x?0:x.f),0)))}],
['Five-day Europe pass','€290 for any five days of travel. Beds cost €25',t=>{const d={};t.forEach(x=>d[x.day]=(d[x.day]||0)+x.f);const days=Object.values(d).sort((a,b)=>b-a);return 290+days.slice(5).reduce((a,b)=>a+b,0)+t.filter(x=>x.n).length*25}],
['Europe month','€620 for everything for a month. Beds cost €25',t=>620+t.filter(x=>x.n).length*25]];
const tripFor=(j,day)=>({f:fareOf(j),km:j.legs.reduce((a,g)=>a+legKm(g),0),x:j.legs.some(g=>L[g.l].k==='X'),n:j.legs.some(g=>L[g.l].k==='N'),cs:[...new Set(j.legs.flatMap(g=>g.s.map(s=>T[s].c)))],day});
// ---------- small helpers ----------
const plain=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ł/g,'l').replace(/ø/g,'o').replace(/ı/g,'i').replace(/ð/g,'d').replace(/ß/g,'ss');
function find(q){q=plain((q||'').trim());if(!q)return null;const e=T.find(s=>plain(s.n)===q||plain(s.n.replace(/ FR$/,''))===q||s.l&&plain(s.l)===q||plain(label(s.i))===q);if(e)return e.i;const c=T.filter(s=>plain(s.n).startsWith(q)||s.l&&plain(s.l).startsWith(q)).sort((a,b)=>a.t-b.t||b.pop-a.pop)[0];return c?c.i:null}
const label=i=>nm(i)+', '+NAMES[T[i].c];
const TAG={X:'#1b43bd',I:'#5d6377',N:'#6a1fd0',B:'#00806f',F:'#1b43bd'};
const tag=l=>`<span class="tag" style="background:${TAG[l.k]}">${l.i}</span>`;
function rng(seed){let h=2166136261;for(const c of String(seed))h=Math.imul(h^c.charCodeAt(0),16777619);const f=()=>{h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);return((h^=h>>>16)>>>0)/4294967296};f();return f}
const pick=(r,a)=>a[Math.floor(r()*a.length)],shuffle=(r,a)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
let toastT;function toast(t){let e=$('toast');if(!e){e=document.createElement('div');e.id='toast';e.setAttribute('role','status');document.body.append(e)}e.textContent=t;e.className='on';clearTimeout(toastT);toastT=setTimeout(()=>e.className='',2800)}
// ---------- header and station list ----------
const PAGES=[['map/','Map'],['companion/','Companion'],['rush/','Rail Rush'],['wiki/','Wiki'],['builder/','Rail Builder']];
function header(title,here){const h=document.querySelector('header');h.innerHTML=`<button id="brand"><svg viewBox="0 0 64 40" width="42" height="26" aria-hidden="true"><path d="M2 5h12c11 0 11 15 22 15"/><path d="M2 20h60"/><path d="M2 35h12c11 0 11-15 22-15"/></svg><h1>${title}</h1></button><details id="menu"><summary>Menu</summary><nav><a href="../index.html">Home</a>${PAGES.map(([u,n])=>`<a href="../${u}index.html"${n===here?' aria-current="page"':''}>${n}</a>`).join('')}<button id="localn">${local?'Show English names':'Show local names'}</button></nav></details>`;
 document.addEventListener('click',e=>{if(!e.target.closest('#menu'))$('menu').open=false});
 $('localn').onclick=()=>{local=!local;store.set('local-names',local);$('localn').textContent=local?'Show English names':'Show local names';$('menu').open=false;fillList();document.dispatchEvent(new Event('names'))}}
function fillList(){let d=$('stations');if(!d){d=document.createElement('datalist');d.id='stations';document.body.append(d)}d.innerHTML=T.map(s=>`<option value="${esc(label(s.i))}">`).join('')}
// ---------- map ----------
let land;
const PROBES=['line','hot','sea','land','other','border','ink','halo','soft','good','gold','night'];
function createMap(cv,opt={}){
 land??={c:Object.fromEntries(Object.entries(LAND).map(([c,d])=>[c,new Path2D(d)])),o:new Path2D(OTHER),k:new Path2D(LAKES)};
 const cx=cv.getContext('2d'),box=cv.parentElement;let W=0,H=0,dpr=1,raf=0,C={},anim=0,first=true;const v={x:-250,y:250,k:.1};
 const M={v,o:{fills:null,lines:'XI',faint:false,paths:[],marks:[],dots:true,names:true,only:null,extra:null,...opt}};
 const probe=document.createElement('span');probe.hidden=true;document.body.append(probe);
 const colours=()=>{for(const n of PROBES){probe.style.color=`var(--${n})`;C[n]=getComputedStyle(probe).color}M.C=C};
 const css=c=>C[c]||c;
 const scr=(x,y)=>[(x-v.x)*v.k+W/2,(y-v.y)*v.k+H/2],inv=(px,py)=>[(px-W/2)/v.k+v.x,(py-H/2)/v.k+v.y];M.scr=scr;M.inv=inv;
 const lod=e=>v.k>.5?e.p:e.q??=e.p.length>12?e.p.filter((_,i)=>i%3===0||i===e.p.length-1):e.p;
 const edge=(e,rev,join)=>{const p=lod(e);if(rev)for(let i=p.length-1;i>=0;i--)i===p.length-1&&!join?cx.moveTo(...p[i]):cx.lineTo(...p[i]);else p.forEach((q,i)=>i||join?cx.lineTo(...q):cx.moveTo(...q))};
 M.trace=seq=>{for(let j=1;j<seq.length;j++){const e=ek[seq[j-1]+'_'+seq[j]];if(!e){const a=T[seq[j-1]],b=T[seq[j]];if(j===1)cx.moveTo(a.x,a.y);cx.lineTo(b.x,b.y);continue}edge(e,e.a!==seq[j-1],j>1)}};
 function draw(){raf=0;if(!W)return;const k=v.k,o=M.o;cx.setTransform(dpr,0,0,dpr,0,0);cx.fillStyle=C.sea;cx.fillRect(0,0,W,H);
  cx.setTransform(dpr*k,0,0,dpr*k,dpr*(W/2-v.x*k),dpr*(H/2-v.y*k));cx.lineJoin=cx.lineCap='round';
  cx.fillStyle=C.other;cx.fill(land.o);
  for(const c in land.c){const f=o.fills&&(o.fills[c]??o.fills[c==='NI'?'GB':c]);cx.fillStyle=f?css(f):C.land;cx.fill(land.c[c])}
  cx.strokeStyle=C.border;cx.lineWidth=1/k;for(const c in land.c)cx.stroke(land.c[c]);cx.fillStyle=C.sea;cx.fill(land.k);
  if(o.lines){cx.strokeStyle=C.line;cx.globalAlpha=o.faint?.28:.8;for(const kd of o.lines){cx.lineWidth=(kd==='X'?(o.faint?1.3:2):1)/k;cx.setLineDash(kd==='F'?[5/k,4/k]:[]);if(kd!=='X'&&k<.13&&!o.faint)cx.globalAlpha=.35;cx.beginPath();const seen=new Set();for(const l of L)if(l.k===kd)for(const e of l.e)if(!seen.has(e.i)){seen.add(e.i);edge(e)}cx.stroke();cx.globalAlpha=o.faint?.28:.8}cx.setLineDash([]);cx.globalAlpha=1}
  for(const p of o.paths){cx.strokeStyle=css(p.c||'hot');cx.lineWidth=(p.w||4.5)/k;cx.globalAlpha=p.a||1;cx.setLineDash(p.dash?p.dash.map(d=>d/k):[]);cx.beginPath();if(p.xy)p.xy.forEach((q,i)=>i?cx.lineTo(...q):cx.moveTo(...q));else M.trace(p.seq);cx.stroke()}cx.setLineDash([]);cx.globalAlpha=1;
  cx.setTransform(dpr,0,0,dpr,0,0);
  if(o.extra)o.extra(cx,M);
  const marked=new Set(o.marks.filter(m=>m.s!==undefined).map(m=>m.s));
  if(o.dots)for(const s of T){if(o.only&&!o.only.has(s.i))continue;if(s.t===3&&k<.17&&!o.only||s.t===2&&k<.09&&!o.only)continue;const[x,y]=scr(s.x,s.y);if(x<-9||y<-9||x>W+9||y>H+9||marked.has(s.i))continue;cx.beginPath();cx.arc(x,y,o.only?5:s.t===1?3.6:2.6,0,7);cx.fillStyle=o.only?C.hot:C.halo;cx.fill();cx.strokeStyle=o.only?C.halo:C.line;cx.lineWidth=1.4;cx.stroke()}
  const boxes=[];const hit=(b)=>boxes.some(q=>b[0]<q[2]&&b[2]>q[0]&&b[1]<q[3]&&b[3]>q[1]);
  const text=(t,x,y,sz,wt,col,force,off=8)=>{cx.font=`${wt} ${sz}px "Fira Sans",system-ui,sans-serif`;const w=cx.measureText(t).width;for(const[dx,al]of[[off,'left'],[-off,'right']]){const b=al==='left'?[x+dx-2,y-sz*.7,x+dx+w+2,y+sz*.7]:[x+dx-w-2,y-sz*.7,x+dx+2,y+sz*.7];if((hit(b)||b[0]<0||b[2]>W)&&!(force&&al==='right'))continue;boxes.push(b);cx.textAlign=al;cx.textBaseline='middle';cx.lineWidth=3.5;cx.strokeStyle=C.halo;cx.strokeText(t,x+dx,y);cx.fillStyle=col;cx.fillText(t,x+dx,y);return}};
  for(const m of o.marks){const[x,y]=m.s!==undefined?scr(T[m.s].x,T[m.s].y):scr(m.x,m.y);if(x<-20||y<-20||x>W+20||y>H+20)continue;const r=m.r||7;cx.beginPath();cx.arc(x,y,r,0,7);cx.fillStyle=css(m.c||'hot');cx.fill();cx.strokeStyle=C.halo;cx.lineWidth=2.5;cx.stroke();if(m.t){cx.fillStyle='#fff';cx.font='700 12px "Fira Sans",sans-serif';cx.textAlign='center';cx.textBaseline='middle';cx.fillText(m.t,x,y+.5)}boxes.push([x-r,y-r,x+r,y+r]);if(m.n)m._=[x,y,r+4]}
  for(const m of o.marks)if(m.n&&m._){text(m.n,m._[0],m._[1],14,600,C.ink,true,m._[2]);m._=null}
  if(o.names){const far=k<.2;for(const t of[1,2,3]){if(t===2&&k<.2||t===3&&k<.42)continue;for(const s of T)if(s.t===t&&!marked.has(s.i)&&(!far||s.pop>1.1e6||s.n==='Lisbon'||s.n==='Oslo'||s.n==='Athens')&&!(o.only&&!o.only.has(s.i))){const[x,y]=scr(s.x,s.y);if(x<0||y<0||x>W||y>H)continue;text(nm(s),x,y,t===1?13.5:13,t===1?500:400,C.ink)}}}
  if(o.over)o.over(cx,M)}
 M.paint=()=>{if(!raf)raf=requestAnimationFrame(draw)};
 M.set=q=>{Object.assign(M.o,q);M.paint()};
 const clamp=()=>{v.k=Math.max(Math.min(W/11800,H/9900),Math.min(opt.maxZoom||5,v.k));v.x=Math.max(-5000,Math.min(6400,v.x));v.y=Math.max(-4800,Math.min(4700,v.y))};
 const calm=matchMedia('(prefers-reduced-motion:reduce)');
 M.go=(x,y,k)=>{cancelAnimationFrame(anim);const a={...v},t0=performance.now();Object.assign(v,{x,y,k});clamp();const b={...v};if(calm.matches||document.hidden||first){M.paint();return}Object.assign(v,a);const st=n=>{const u=Math.min(1,(n-t0)/420),q=1-(1-u)**3;v.x=a.x+(b.x-a.x)*q;v.y=a.y+(b.y-a.y)*q;v.k=a.k*(b.k/a.k)**q;M.paint();if(u<1)anim=requestAnimationFrame(st)};anim=requestAnimationFrame(st)};
 M.fitXY=(ps,max=1.2)=>{if(!ps.length)return;M.last=[ps,max];if(!W)return;const xs=ps.map(p=>p[0]),ys=ps.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);M.go((x0+x1)/2,(y0+y1)/2,Math.min(max,(W-90)/(x1-x0+1),(H-80)/(y1-y0+1)))};
 M.fit=(ids,max)=>M.fitXY([...ids].map(i=>[T[i].x,T[i].y]),max);
 M.home=()=>{M.last=null;W<600?M.go(-100,350,Math.max(.085,H/6000)):M.go(-250,250,Math.min(.4,Math.max(W/7300,H/6900)))};
 M.zoom=(f,px=W/2,py=H/2)=>{cancelAnimationFrame(anim);const[a,b]=inv(px,py);v.k*=f;clamp();v.x=a-(px-W/2)/v.k;v.y=b-(py-H/2)/v.k;clamp();M.paint()};
 M.nearest=(px,py,r=22)=>{let b=null,bd=r;for(const s of T){if(M.o.only&&!M.o.only.has(s.i))continue;const[x,y]=scr(s.x,s.y),d=Math.hypot(x-px,y-py)+(s.t-1)*2;if(d<bd){bd=d;b=s.i}}return b};
 const size=()=>{const r=box.getBoundingClientRect();if(!r.width||!r.height)return;W=r.width;H=r.height;M.W=W;M.H=H;dpr=Math.min(2,devicePixelRatio||1);cv.width=W*dpr;cv.height=H*dpr;if(first){if(M.last)M.fitXY(...M.last);else M.home();first=false}else if(M.last)M.fitXY(...M.last);draw()};
 const pts=new Map();let moved=0,pinch=0;
 cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.offsetX,e.offsetY]);if(pts.size===1)moved=0;pinch=0;M.o.down?.(e.offsetX,e.offsetY,e)});
 cv.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p){M.o.hover?.(e.offsetX,e.offsetY);return}const dx=e.offsetX-p[0],dy=e.offsetY-p[1];moved+=Math.abs(dx)+Math.abs(dy);pts.set(e.pointerId,[e.offsetX,e.offsetY]);
  if(pts.size===2){const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)M.zoom(d/pinch,(a[0]+b[0])/2,(a[1]+b[1])/2);pinch=d}else if(moved>6){M.last=null;v.x-=dx/v.k;v.y-=dy/v.k;clamp();M.paint()}});
 const up=e=>{if(!pts.delete(e.pointerId))return;pinch=0;if(e.type==='pointerup'&&moved<7&&opt.onTap)opt.onTap(M.nearest(e.offsetX,e.offsetY,e.pointerType==='touch'?28:20),...inv(e.offsetX,e.offsetY))};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 if(!opt.still)cv.addEventListener('wheel',e=>{e.preventDefault();M.last=null;M.zoom(Math.exp(-e.deltaY*(e.ctrlKey?.01:.0016)),e.offsetX,e.offsetY)},{passive:false});
 cv.addEventListener('keydown',e=>{const d=80/v.k,m={ArrowLeft:[-d,0],ArrowRight:[d,0],ArrowUp:[0,-d],ArrowDown:[0,d]}[e.key];if(m){v.x+=m[0];v.y+=m[1];clamp();M.paint();e.preventDefault()}else if(e.key==='+'||e.key==='=')M.zoom(1.4);else if(e.key==='-')M.zoom(1/1.4)});
 colours();const re=()=>{colours();M.paint()};new MutationObserver(re).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});matchMedia('(prefers-color-scheme:dark)').addEventListener('change',re);document.addEventListener('names',M.paint);
 new ResizeObserver(size).observe(box);size();document.fonts?.ready.then(M.paint);return M}
const zoomButtons=M=>{const d=document.createElement('div');d.id='zoom';d.innerHTML='<button aria-label="Zoom in">+</button><button aria-label="Zoom out">−</button>';d.children[0].onclick=()=>{M.last=null;M.zoom(1.5)};d.children[1].onclick=()=>{M.last=null;M.zoom(1/1.5)};document.getElementById('mapbox').append(d)};
// ---------- a trip, leg by leg ----------
function legsHtml(j,N=net()){const d0=dayOf(j.dep,j.legs[0].s[0],N);return j.legs.map((g,gi)=>{const l=L[g.l],pv=j.legs[gi-1],a=g.s[0],b=g.s.at(-1),pd=(m,s)=>{const d=dayOf(m,s,N)-d0;return at(m,s,N)+(d?` <small>+${d} day${d>1?'s':''}</small>`:'')};
 return(pv?`<p class="change">Change at ${esc(nm(a))}, ${dur(g.dep-pv.arr)}</p>`:'')+`<div class="leg">${tag(l)}<div><b>${pd(g.dep,a)} ${esc(nm(a))}</b><small>${KIND[l.k]} towards ${esc(nm(TT_end(g)))}, ${dur(g.arr-g.dep)}</small><b>${pd(g.arr,b)} ${esc(nm(b))}</b></div></div>`}).join('')}
const TT_end=g=>g.t.r.st[g.t.b];
return{$,esc,store,NAMES,the,COUNTRIES,CAPS,CAPST,GAUGE,gauge,NB,JOIN,KIND,T,L,E,ek,byName,byCountry,nm,label,find,plain,TT,net,at,hhmm,dayOf,nowBase,todayIso,pad,dur,dist,lonlat,fmt,legKm,quick,fare,fareOf,RATE,PASSES,tripFor,tag,TAG,rng,pick,shuffle,toast,header,fillList,createMap,zoomButtons,legsHtml,ZONE,UTC,SPEED,get local(){return local}}
})();
