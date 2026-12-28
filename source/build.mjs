import fs from 'fs';import * as topo from 'topojson-client';import {geoAzimuthalEqualArea,geoPath} from 'd3-geo';
const {st,L,E}=JSON.parse(fs.readFileSync('raw.json'));
const S=12742;const proj=geoAzimuthalEqualArea().rotate([-14,-51]).scale(S).translate([0,0]).precision(1);
const X0=-5200,Y0=-5000,X1=6600,Y1=4900;
const base=geoAzimuthalEqualArea().rotate([-14,-51]).scale(S).translate([0,0]).precision(1).clipExtent([[X0,Y0],[X1,Y1]]);
const P=p=>proj(p).map(Math.round);
const R=6371,rad=Math.PI/180,gc=(a,b)=>2*R*Math.asin(Math.sqrt(Math.sin((b[1]-a[1])*rad/2)**2+Math.cos(a[1]*rad)*Math.cos(b[1]*rad)*Math.sin((b[0]-a[0])*rad/2)**2));
// hand-drawn waypoints where no railway exists today (from alphabetically first)
const V={
'Rijeka~Zadar':[[14.9,44.98],[15.2,44.5]],'Dubrovnik~Split':[[17.0,43.35],[17.6,43.03]],'Dubrovnik~Podgorica':[[18.55,42.5],[18.85,42.4]],
'Ioannina~Tirana':[[20.3,40.1],[19.95,40.6],[19.85,41.0]],'Ioannina~Patras':[[20.98,39.15],[21.35,38.6],[21.75,38.35]],'Ioannina~Vlorë':[[20.3,39.9],[19.95,40.25]],
'Sundsvall~Umeå':[[17.9,62.65],[18.7,63.3],[19.6,63.7]],'Luleå~Tornio':[[23.1,65.85]],'Dublin~Holyhead':[[-5.5,53.36]],'Almería~Murcia':[[-1.6,37.6],[-1.9,37.2]],
'Granada~Málaga':[[-4.15,37.15],[-4.5,36.95]],'Algeciras~Málaga':[[-4.7,36.55],[-5.2,36.42]],'Algeciras~Tangier':[[-5.62,36.03],[-5.72,35.85]],
'Burgas~Istanbul':[[27.35,42.0],[27.7,41.35]],'Burgas~Varna':[[27.6,42.85]],'Akureyri~Reykjavík':[[-21.7,64.65],[-20.9,65.45],[-19.3,65.6]],'Akureyri~Egilsstaðir':[[-17.0,65.65],[-15.6,65.4]],
'Bergen~Stavanger':[[5.45,59.8],[5.4,59.35]],'Bursa~Istanbul':[[29.4,40.4],[29.75,40.75],[29.3,40.9]],'Bursa~İzmir':[[28.0,39.65],[27.85,38.95]],
'Andorra la Vella~Foix':[[1.75,42.6],[1.65,42.8]],"La Seu d'Urgell~Lleida":[[1.35,42.1],[0.95,41.85]],'Ajaccio~Bastia':[[9.1,42.25],[9.3,42.5]],
'Ohrid~Skopje':[[20.95,41.5],[20.98,41.98]],'Narvik~Tromsø':[[18.2,68.75],[18.9,69.2]],'Batumi~Trabzon':[[40.6,41.08],[41.35,41.4]],'Alexandroupoli~Thessaloniki':null,
'Helsinki~Tallinn':[],'Colmar~Freiburg':[],'Szeged~Timișoara':[],'Antalya~Konya':[[31.4,36.85],[32.0,37.3]],'Zadar~Zagreb':[[15.6,44.45],[15.4,45.1]],'Novi Pazar~Sarajevo':[[19.3,43.75],[20.0,43.3]],
// ferries
'Stockholm~Turku':[[18.9,59.45],[19.8,59.95],[21.3,60.05]],'Stockholm~Tallinn':[[18.95,59.4],[21,59.45],[23.5,59.6]],'Gdańsk~Klaipėda':[[18.95,54.75],[20.2,55.4]],
'Hirtshals~Tórshavn':[[8,57.9],[3,59.6],[-3,61.3]],'Seyðisfjörður~Tórshavn':[[-7.5,62.4],[-11,64]],'Cherbourg~Rosslare':[[-2.2,49.85],[-5.9,49.8],[-6.1,51.2]],
'Plymouth~Roscoff':[[-4.1,49.8]],'Plymouth~Santander':[[-4.6,49.9],[-5.8,48.5],[-5,46]],'Belfast~Cairnryan':[[-5.65,54.72]],'Palermo~Cagliari':[[12.5,38.4],[9.6,38.95]],
'Livorno~Bastia':[[9.9,43.2]],'Marseille~Ajaccio':[[5.4,43.1],[8.3,41.85]],'Civitavecchia~Olbia':[[10.5,41.4]],'Naples~Palermo':[[14.0,40.5],[13.4,38.5]],
'Pozzallo~Valletta':[[14.75,36.2]],'Bari~Durrës':[],'Ancona~Split':[[14.8,43.5],[16.2,43.3]],'Bari~Bar':[],'Piraeus~Heraklion':[[23.6,37.6],[24.2,36.8],[25.1,35.7]],
'Heraklion~Rhodes':[[25.4,35.6],[27.6,36.0]],'Rhodes~Limassol':[[28.5,36.1],[31.8,34.6],[32.6,34.45]],'Limassol~Mersin':[[33.3,34.55],[34.4,34.95],[34.75,35.9]],
'Constanța~Odesa':[[29.8,44.6],[30.8,45.6]],'Odesa~Batumi':[[30.9,45.6],[33,43.9],[37,43]],'Brindisi~Patras':[[18.8,40.2],[19.4,39.2],[20.5,38.2],[21.2,38.3]],
'Barcelona~Palma':[],'Palma~Valencia':[[1.9,39.3],[1,39.3]],'Rostock~Malmö':[[12.1,54.4],[12.7,55.15]],'Kristiansand~Hirtshals':[]};
const via=(a,b)=>{if(V[a+'~'+b]!==undefined)return V[a+'~'+b];const r=V[b+'~'+a];return r===undefined?undefined:r&&[...r].reverse()};
const orient=(v,A,B)=>v&&v.length&&gc(v[0],A)+gc(v.at(-1),B)>gc(v[0],B)+gc(v.at(-1),A)?[...v].reverse():v;
const spline=q=>{if(q.length<3)return q;const o=[];for(let i=0;i<q.length-1;i++){const p0=q[i-1]||q[i],p1=q[i],p2=q[i+1],p3=q[i+2]||p2;for(let t=0;t<1;t+=1/6){const f=k=>.5*(2*p1[k]+(p2[k]-p0[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t*t+(3*p1[k]-p0[k]-3*p2[k]+p3[k])*t**3);o.push([f(0),f(1)])}}o.push(q.at(-1));return o};
const dp=(p,e)=>{if(p.length<3)return p;let m=0,j=0;const a=p[0],b=p.at(-1),dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;for(let i=1;i<p.length-1;i++){const t=Math.max(0,Math.min(1,((p[i][0]-a[0])*dx+(p[i][1]-a[1])*dy)/l/l)),d=Math.hypot(p[i][0]-a[0]-t*dx,p[i][1]-a[1]-t*dy);if(d>m){m=d;j=i}}return m<e?[a,b]:[...dp(p.slice(0,j+1),e).slice(0,-1),...dp(p.slice(j),e)]};
const EX=new Set(['Sundsvall~Umeå','Luleå~Tornio','Bilbao~Vitoria','Ankara~Konya','Chișinău~Odesa','Galway~Limerick','Granada~Málaga','Zadar~Zagreb','Ajaccio~Bastia','Mostar~Sarajevo']);
const names=Object.keys(st),id=Object.fromEntries(names.map((n,i)=>[n,i]));
const gate={'Copenhagen~Lübeck':2035,'Helsinki~Tallinn':2045,'Messina~Reggio Calabria':2040,'Algeciras~Tangier':2050,'Dublin~Holyhead':2050,'Kaliningrad~Klaipėda':2050,'Gdańsk~Kaliningrad':2050};
const edges=[],eix={};
const key=(a,b)=>[a,b].sort().join('~');
function add(k,kind,a,b){const A=st[a].p,B=st[b].p,e=E[k];let pts,km,nw=0;const v=orient(via(a,b),A,B);
 if(kind!=='F'&&e&&e.pts&&!(v)){pts=e.pts;km=e.km;if(a!==k.split('~')[0])pts=[...pts].reverse()}
 else{pts=spline([A,...(v||[]),B]);km=0;for(let i=1;i<pts.length;i++)km+=gc(pts[i-1],pts[i]);km*=kind==='F'?1:1.04;nw=kind==='F'||EX.has(k)?0:1}
 const g=gc(A,B);let q=dp(pts.map(p=>proj(p)),1.4).map(p=>p.map(Math.round));
 const pa=P(A),pb=P(B);q[0]=pa;q[q.length-1]=pb;
 const f=[];q.forEach((p,i)=>i?f.push(p[0]-q[i-1][0],p[1]-q[i-1][1]):f.push(p[0],p[1]));
 eix[k]=edges.length;edges.push({a:id[a],b:id[b],k:Math.round(km),g:Math.round(g),n:nw,y:gate[k]||0,p:f})}
for(const l of L){if(l.id[0]==='N')continue;for(let i=1;i<l.s.length;i++){const a=l.s[i-1],b=l.s[i],k=key(a,b);if(!(k in eix)){const[x,y]=k.split('~');add(k,l.id[0],x,y)}}}
// opening year of each edge by the first line on it
const ey={};for(const l of L){if('NF'.includes(l.id[0]))continue;for(let i=1;i<l.s.length;i++){const k=key(l.s[i-1],l.s[i]);ey[k]=Math.min(ey[k]||9999,Math.max(l.y,gate[k]||0))}}
const adj={};for(const k in ey){const[a,b]=k.split('~');(adj[a]??=[]).push([b,k]);(adj[b]??=[]).push([a,k])}
function path(a,b,y){const D={[a]:0},Pv={},Q=new Set([a]);while(Q.size){let u=null;for(const q of Q)if(u===null||D[q]<D[u])u=q;Q.delete(u);if(u===b)break;for(const[v,k]of adj[u]||[]){const e=edges[eix[k]],w=D[u]+e.k*(ey[k]>y?(e.n?50:1.5):1);if(w<(D[v]??1e9)){D[v]=w;Pv[v]=u;Q.add(v)}}}const o=[b];while(o[0]!==a)o.unshift(Pv[o[0]]);return o}
const lines=L.map(l=>{let full=l.s,stops=null;if(l.id[0]==='N'){full=[l.s[0]];for(let i=1;i<l.s.length;i++)full.push(...path(l.s[i-1],l.s[i],l.y).slice(1));stops=l.s.map(s=>id[s]);console.log(l.id,full.join(' '))}
 return{i:l.id.replace(/^R/,'IC'),n:l.n,y:l.y,s:full.map(s=>id[s]),...(stops?{t:stops}:{})}});
// stations
const S2=names.map(n=>{const s=st[n];return[n.replace(/ FR$/,''),s.loc&&s.loc!==n?s.loc:'',s.c,...P(s.p),s.t]});
// base map
const w=JSON.parse(fs.readFileSync('geo/countries-50m.json'));const fc=topo.feature(w,w.objects.countries).features;
const by=n=>fc.find(f=>f.properties.name===n);
const inside=(pt,ring)=>{let c=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const[a,b]=ring[i],[x,y]=ring[j];if((b>pt[1])!==(y>pt[1])&&pt[0]<(x-a)*(pt[1]-b)/(y-b)+a)c=!c}return c};
const ru=by('Russia'),ua=by('Ukraine');const mp=g=>g.type==='Polygon'?[g.coordinates]:g.coordinates;
const cr=mp(ru.geometry).filter(p=>inside([34.3,45.2],p[0])),rest=mp(ru.geometry).filter(p=>!inside([34.3,45.2],p[0]));console.log('crimea polys',cr.length);
ru.geometry={type:'MultiPolygon',coordinates:rest};ua.geometry={type:'MultiPolygon',coordinates:[...mp(ua.geometry),...cr]};
const nc=by('N. Cyprus'),cy=by('Cyprus');cy.geometry={type:'MultiPolygon',coordinates:[...mp(cy.geometry),...mp(nc.geometry)]};
const C={AL:'Albania',AD:'Andorra',AM:'Armenia',AT:'Austria',AZ:'Azerbaijan',BY:'Belarus',BE:'Belgium',BA:'Bosnia and Herz.',BG:'Bulgaria',HR:'Croatia',CY:'Cyprus',CZ:'Czechia',DK:'Denmark',EE:'Estonia',FO:'Faeroe Is.',FI:'Finland',FR:'France',GE:'Georgia',DE:'Germany',GR:'Greece',HU:'Hungary',IS:'Iceland',IE:'Ireland',IT:'Italy',XK:'Kosovo',LV:'Latvia',LI:'Liechtenstein',LT:'Lithuania',LU:'Luxembourg',MT:'Malta',MD:'Moldova',MC:'Monaco',ME:'Montenegro',NL:'Netherlands',MK:'Macedonia',NO:'Norway',PL:'Poland',PT:'Portugal',RO:'Romania',RU:'Russia',SM:'San Marino',RS:'Serbia',SK:'Slovakia',SI:'Slovenia',ES:'Spain',SE:'Sweden',CH:'Switzerland',TR:'Turkey',UA:'Ukraine',GB:'United Kingdom',VA:'Vatican'};
const gb=by('United Kingdom'),ni=mp(gb.geometry).filter(p=>inside([-6.6,54.6],p[0]));console.log('NI',ni.length);
const gp=geoPath(base).digits(0);const land={};
for(const c in C){const f=by(C[c]);if(!f){console.log('NO',c,C[c]);continue}land[c]=gp(f)||''}
{const f=p=>({type:'Feature',geometry:{type:'MultiPolygon',coordinates:p}});land.NI=gp(f(ni));land.GB=gp(f(mp(gb.geometry).filter(p=>!ni.includes(p))))}
const used=new Set([...Object.values(C),'N. Cyprus']);
const other=fc.filter(f=>!used.has(f.properties.name)).map(f=>gp(f)).filter(Boolean).join('');
const lk=JSON.parse(fs.readFileSync('geo/lakes.json')).features.filter(f=>f.geometry).map(f=>gp(f)).filter(Boolean).join('');
const ser=(n,a)=>`const ${n}=[\n${a.map(x=>JSON.stringify(x)).join(',\n')}\n];\n`;
fs.writeFileSync('../map/data.js','// United by Rail network data. Positions are in half-kilometres on a Lambert equal-area map centred on 14E 51N.\n// Station: name, local name, country, x, y, size (1 is largest)\n'+ser('ST',S2)+'// Track: a, b stations; k km by rail; g km direct; n 1 where no railway exists today; y earliest opening; p shape as steps\n'+ser('TR',edges)+'// Line: i id, n name, y opening year, s stations passed, t stops if fewer\n'+ser('LN',lines));
fs.writeFileSync('../map/land.js',`const LAND=${JSON.stringify(land).replace(/","/g,'",\n"')};\nconst OTHER=${JSON.stringify(other)};\nconst LAKES=${JSON.stringify(lk)};\n`);
console.log(fs.statSync('../map/data.js').size,fs.statSync('../map/land.js').size,edges.length);
