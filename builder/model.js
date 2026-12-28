// The sums behind Rail Builder: places, routes along real tracks, times, costs and passengers. Rough on purpose.
const{$,esc,store,T,NAMES,nm,dur,fmt,plain,lonlat}=UBR;
// kind: name, average km/h, € million a km, trains an hour, colour, width, dash, follows today's tracks
const KINDS={
X:['Express','New fast track between big cities',210,28,1,'#e2132f',5,null,0],IC:['InterCity','Along today’s tracks, between cities',105,4,1,'#1b43bd',4,null,1],R:['Regional','Stops in most towns',70,3,1,'#0a7a45',3.4,null,1],N:['Night train','Sleepers, once a night',95,.6,1/24,'#6a1fd0',3.4,[2,7],1],
S:['Suburban','In and around one city, every 15 minutes',52,14,4,'#c2187a',3.4,null,1],M:['Metro','Underground, every 5 minutes',34,160,12,'#0b7fab',3.8,null,0],T:['Tram','In the street, every 10 minutes',19,28,6,'#b06f00',3,null,0],F:['Ferry','Across the water',35,.3,.25,'#2453d6',3,[7,7],0],B:['Bus','Where the rails stop',48,.1,1,'#5d6377',2.6,[1,6],0]};
const PLACES=T.map(s=>({id:'s'+s.i,n:s.n,c:s.c,x:s.x,y:s.y,pop:s.pop,i:s.i})).concat(TOWNS.map(t=>({id:'t'+plain(t[0]).replace(/[^a-z]/g,'')+t[1],n:t[0],c:t[1],x:t[2],y:t[3],pop:t[4]*1000}))).sort((a,b)=>b.pop-a.pop);
const PID=Object.fromEntries(PLACES.map(p=>[p.id,p]));
const pname=p=>p.i!==undefined?nm(p.i):p.n;
let RAIL=null,CELL=null;const GEO=new Map();
fetch('rails.json').then(r=>r.json()).then(d=>{const n=d.n,adj=Array.from({length:n.length/2},()=>[]);d.e.forEach((e,i)=>{let l=0,x=n[e[0]*2],y=n[e[0]*2+1];for(let j=2;j<=e.length;j+=2){const a=j<e.length?e[j]:n[e[1]*2],b=j<e.length?e[j+1]:n[e[1]*2+1];l+=Math.hypot(a-x,b-y);x=a;y=b}adj[e[0]].push([e[1],l,i,0]);adj[e[1]].push([e[0],l,i,1])});CELL=new Map();for(let i=0;i<n.length/2;i++){const k=Math.floor(n[i*2]/40)+'_'+Math.floor(n[i*2+1]/40);(CELL.get(k)||CELL.set(k,[]).get(k)).push(i)}RAIL={n,e:d.e,adj};GEO.clear();document.dispatchEvent(new Event('rails'))}).catch(()=>{});
const nearNodes=p=>{const cx=Math.floor(p.x/40),cy=Math.floor(p.y/40),o=[];for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const k of CELL.get((cx+i)+'_'+(cy+j))||[]){const d=Math.hypot(RAIL.n[k*2]-p.x,RAIL.n[k*2+1]-p.y);if(d<36)o.push([d,k])}return o.sort((a,b)=>a[0]-b[0]).slice(0,12)};
function follow(a,b){const A=nearNodes(a),B=new Map(nearNodes(b).map(([d,k])=>[k,d]));if(!A.length||!B.size)return null;const n=RAIL.n,h=k=>Math.hypot(n[k*2]-b.x,n[k*2+1]-b.y),lim=Math.hypot(a.x-b.x,a.y-b.y)*1.75+60,D=new Map(),P=new Map(),H=[];
 const push=(f,k)=>{let i=H.length;H.push([f,k]);while(i){const p=(i-1)>>1;if(H[p][0]<=H[i][0])break;[H[p],H[i]]=[H[i],H[p]];i=p}},pop=()=>{const r=H[0],l=H.pop();if(H.length){H[0]=l;let i=0;for(;;){let c=i*2+1;if(c>=H.length)break;if(c+1<H.length&&H[c+1][0]<H[c][0])c++;if(H[c][0]>=H[i][0])break;[H[c],H[i]]=[H[i],H[c]];i=c}}return r};
 for(const[d,k]of A){D.set(k,d*2);push(d*2+h(k),k)}let best=null,done=new Set();while(H.length){const[f,k]=pop();if(f>lim||best&&f>=best[0])break;if(done.has(k))continue;done.add(k);if(B.has(k)){const t=D.get(k)+B.get(k)*2;if(!best||t<best[0])best=[t,k]}for(const[m,l,e,r]of RAIL.adj[k]){const d=D.get(k)+l;if(d<(D.get(m)??1e9)){D.set(m,d);P.set(m,[k,e,r]);push(d+h(m),m)}}}
 if(!best)return null;const seg=[];let k=best[1];while(P.has(k)){const[p,e,r]=P.get(k),q=RAIL.e[e],m=[];for(let j=2;j<q.length;j+=2)m.push([q[j],q[j+1]]);if(r)m.reverse();seg.unshift(m.concat([[n[k*2],n[k*2+1]]]));k=p}return[[a.x,a.y],[n[k*2],n[k*2+1]],...seg.flat(),[b.x,b.y]]}
const landP=Object.values(LAND).map(d=>new Path2D(d)).concat(new Path2D(OTHER)),lc=document.createElement('canvas').getContext('2d');
const onLand=(x,y)=>landP.some(p=>lc.isPointInPath(p,x,y));
// rough mountain areas: middle lon, lat, half-width and half-height in degrees
const HILLS=[[10.5,46.7,4.6,1.1],[6.9,45.2,1.1,1.4],[.6,42.7,2.2,.6],[8.5,61.5,2.8,2.4],[24.6,45.5,2.4,.8],[24,48.6,1.8,.7],[18.8,43.6,2.3,1.3],[21.3,41,1.3,1.6],[43.5,42.8,4.5,.9],[13.6,42.4,.9,.9],[41,40.5,4,1]];
function geo(a,b,k){const id=[a.id,b.id].sort().join('|')+(KINDS[k][8]?'r':k==='F'?'f':'d');let g=GEO.get(id);if(!g){const d=Math.hypot(a.x-b.x,a.y-b.y)/2;let p=KINDS[k][8]&&RAIL?follow(a,b):null,real=!!p;p??=[[a.x,a.y],[b.x,b.y]];let km=0;for(let i=1;i<p.length;i++)km+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1])/2;if(!real&&k!=='F')km*=1.08;
 let sea=0,hill=0;if(!KINDS[k][8]||!real){const n=Math.max(4,Math.ceil(d/12));for(let i=1;i<n;i++){const x=a.x+(b.x-a.x)*i/n,y=a.y+(b.y-a.y)*i/n;if(!onLand(x,y))sea+=1/(n-1);else{const[lo,la]=lonlat(x,y);if(HILLS.some(h=>((lo-h[0])/h[2])**2+((la-h[1])/h[3])**2<1))hill+=1/(n-1)}}}
 g={p,km,sea,hill,real,from:a.id};if(!KINDS[k][8]||RAIL)GEO.set(id,g)}return g}
const legMins=(a,b,k)=>{const g=geo(a,b,k);return Math.max(1,g.km/KINDS[k][2]*60)};
const legCost=(a,b,k)=>{const g=geo(a,b,k),K=KINDS[k];if(k==='F'||k==='B')return g.km*K[3]/1000;return g.km*K[3]/1000*(1+g.sea*7+g.hill*2)+((K[8]&&!g.real)?g.km*.02:0)};
const lineOf=l=>{let km=0,min=0,cost=0;for(let i=1;i<l.s.length;i++){const a=l.s[i-1],b=l.s[i];km+=geo(a,b,l.k).km;min+=legMins(a,b,l.k)+(i<l.s.length-1?2:0);cost+=legCost(a,b,l.k)}return{km,min,cost}};
// quickest times from one place over a set of lines, counting changes
function times(lines,from,want){const nodes=new Map(),key=(l,i)=>l+':'+i,D=new Map(),Q=[],prev=new Map(),at=new Map();lines.forEach((l,li)=>l.s.forEach((p,i)=>{(at.get(p.id)||at.set(p.id,[]).get(p.id)).push([li,i])}));
 const best=new Map([[from,0]]),bestN=new Map();const wait=l=>l.k==='N'?120:Math.min(20,30/KINDS[l.k][4]);const add=(k,d,pv)=>{if(d<(D.get(k)??1e9)){D.set(k,d);prev.set(k,pv);Q.push([d,k])}};for(const[l,i]of at.get(from)||[])add(key(l,i),5,null);
 while(Q.length){let m=0;for(let i=1;i<Q.length;i++)if(Q[i][0]<Q[m][0])m=i;const[d,k]=Q[m];Q[m]=Q.at(-1);Q.pop();if(d>D.get(k))continue;const[li,i]=k.split(':').map(Number),l=lines[li],p=l.s[i];const first=!best.has(p.id);if(first){best.set(p.id,d);bestN.set(p.id,k)}if(first||p.id===from)for(const[m2,j]of at.get(p.id))if(m2!==li)add(key(m2,j),d+4+wait(lines[m2]),k);for(const j of[i-1,i+1])if(l.s[j])add(key(li,j),d+legMins(p,l.s[j],l.k)+2,k)}
 if(want){let k=bestN.get(want),path=[];while(k){path.unshift(k.split(':').map(Number));k=prev.get(k)}return{t:best.get(want),path}}return best}
// people a day: bigger and closer cities travel more, and a train that beats car and plane wins more of them
const demand=(a,b)=>{const d=Math.hypot(a.x-b.x,a.y-b.y)/2;return d<8?0:.03*Math.pow(a.pop*b.pop,.7)/Math.pow(d+30,1.2)};
const share=(a,b,t)=>{const d=Math.hypot(a.x-b.x,a.y-b.y)/2,o=Math.min(d*1.25/85*60+15,180+d/700*60);return 1/(1+(t/o)**3)};
function riders(lines){const st=new Map();lines.forEach(l=>l.s.forEach(p=>st.set(p.id,p)));const a=[...st.values()];if(a.length>160)a.length=160;let r=0;a.forEach((p,i)=>{const t=times(lines,p.id);for(let j=i+1;j<a.length;j++){const q=t.get(a[j].id);if(q!==undefined)r+=demand(p,a[j])*share(p,a[j],q)}});return r}
