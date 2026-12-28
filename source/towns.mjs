// Makes suite/towns.js (populations of the stations, and towns for Rail Builder) and builder/rails.json (today's railways).
// Needs: npm i all-the-cities d3-geo, and geo/ne_10m_railroads.json from Natural Earth. Run inside source/.
import fs from 'fs';import {createRequire} from 'module';import {geoAzimuthalEqualArea} from 'd3-geo';
const cities=createRequire(import.meta.url)('all-the-cities');
const proj=geoAzimuthalEqualArea().rotate([-14,-51]).scale(12742).translate([0,0]),P=p=>proj(p).map(Math.round);
const st=fs.readFileSync('stations.txt','utf8').trim().split('\n').map(l=>l.split('|'));
const FIX={'Vatican City':800,'Keflavík':20000,'Seyðisfjörður':700,'Roscoff':3300,'Holyhead':12000,'Cairnryan':150,'Dublin':1260000,'Tórshavn':14000,'San Marino':4000,'Vaduz':5800,'Valletta':210000,'Brig':13000,'Hirtshals':6000,'Egilsstaðir':2600};
const BIG=new Set('AL AD AM AT AZ BY BE BA BG HR CY CZ DK EE FI FR GE DE GR HU IS IE IT XK LV LI LT LU MT MD MC ME NL MK NO PL PT RO RU SM RS SK SI ES SE CH TR UA GB VA FO'.split(' '));
const eu=cities.filter(c=>BIG.has(c.country)&&c.featureCode!=='PPLX'&&c.loc.coordinates[0]>-26&&c.loc.coordinates[0]<51&&c.loc.coordinates[1]>34&&c.loc.coordinates[1]<72);
const km=(a,b)=>Math.hypot(a[1]-b[1],(a[0]-b[0])*Math.cos(a[1]*Math.PI/180))*111.2;
const pop={},used=new Set();
for(const[n,,cc,la,lo]of st){const p=[+lo,+la];let b=null;for(const c of cities){if(Math.abs(c.loc.coordinates[1]-la)>.2)continue;const d=km(p,c.loc.coordinates);if(d<13&&(!b||c.population>b.population))b=c}
 pop[n]=Math.round((FIX[n]||Math.max(b?.population||0,2000))/100)*100||800;for(const c of eu)if(km(p,c.loc.coordinates)<13)used.add(c)}
const big=eu.filter(c=>c.population>=25000&&!used.has(c)).sort((a,b)=>b.population-a.population),keep=[];
for(const c of big){const p=c.loc.coordinates;if(keep.some(k=>k.population>c.population*3&&km(k.loc.coordinates,p)<12)||st.some(s=>pop[s[0]]>c.population*3&&km([+s[4],+s[3]],p)<20&&pop[s[0]]>4e5))continue;keep.push(c)}
const towns=keep.map(c=>[c.name.replace(/'$/,''),c.country,...P(c.loc.coordinates),Math.round(c.population/1000)]);
fs.writeFileSync('../suite/towns.js',`// populations: GeoNames (CC BY 4.0), rounded\nconst POP=${JSON.stringify(pop)};\n// other towns: name, country, x, y, thousand people\nconst TOWNS=${JSON.stringify(towns)};\n`);
// railways as a graph: junctions joined by simplified lines
const d=JSON.parse(fs.readFileSync('geo/ne_10m_railroads.json'));const g=new Map(),key=p=>p.join();
const link=(a,b)=>{for(const[u,v]of[[a,b],[b,a]]){let s=g.get(u);if(!s)g.set(u,s=new Set());s.add(v)}};
for(const f of d.features){const q=f.geometry;for(const ls of q.type==='LineString'?[q.coordinates]:q.coordinates){let l=null;for(const c of ls){if(c[0]<-26||c[0]>51||c[1]<34||c[1]>71.5){l=null;continue}const k=key(proj(c).map(v=>Math.round(v/2)*2));if(l&&l!==k)link(l,k);l=k}}}
const pt=k=>k.split(',').map(Number),D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const cell=new Map();for(const k of g.keys()){const p=pt(k),c=Math.floor(p[0]/20)+'_'+Math.floor(p[1]/20);(cell.get(c)||cell.set(c,[]).get(c)).push(k)}
let st2=0;for(const k of[...g.keys()])if(g.get(k).size===1){const p=pt(k),cx=Math.floor(p[0]/20),cy=Math.floor(p[1]/20);let b=null,bd=9;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const m of cell.get((cx+i)+'_'+(cy+j))||[])if(m!==k&&!g.get(k).has(m)&&D(p,pt(m))<bd){bd=D(p,pt(m));b=m}if(b){link(k,b);st2++}}
const node=new Map(),N=[],id=k=>{if(!node.has(k)){node.set(k,N.length/2);N.push(...pt(k))}return node.get(k)},seen=new Set(),out=[];
const dp=(p,e)=>{if(p.length<3)return p;let m=0,j=0;const a=p[0],b=p.at(-1),dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy||1;for(let i=1;i<p.length-1;i++){const t=Math.max(0,Math.min(1,((p[i][0]-a[0])*dx+(p[i][1]-a[1])*dy)/l)),q=Math.hypot(p[i][0]-a[0]-t*dx,p[i][1]-a[1]-t*dy);if(q>m){m=q;j=i}}return m<e?[a,b]:[...dp(p.slice(0,j+1),e).slice(0,-1),...dp(p.slice(j),e)]};
for(const k of g.keys()){if(g.get(k).size===2)continue;for(const n of g.get(k)){if(seen.has(k+'>'+n))continue;let path=[k,n],prev=k,cur=n;while(g.get(cur).size===2){const nx=[...g.get(cur)].find(z=>z!==prev);if(!nx)break;prev=cur;cur=nx;path.push(cur);if(path.length>9000)break}
 seen.add(k+'>'+n);seen.add(cur+'>'+prev);if(cur===k)continue;const P0=path.map(pt);let len=0;for(let i=1;i<P0.length;i++)len+=D(P0[i-1],P0[i]);if(len<1)continue;
 // long lines are cut into pieces so a trip can join in the middle
 const s=dp(P0,3);let a=id(key(s[0])),run=[],acc=0;for(let i=1;i<s.length;i++){acc+=D(s[i-1],s[i]);if(i===s.length-1||acc>50){const b=id(key(s[i]));out.push([a,b,...run.flat()]);a=b;run=[];acc=0}else run.push(s[i])}}}
fs.writeFileSync('../builder/rails.json',JSON.stringify({n:N,e:out}));
console.log('towns',towns.length,'nodes',N.length/2,'edges',out.length,'stitched',st2);
