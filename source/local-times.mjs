// Fits each country's local lines around the main timetable, which stays as it is. Rewrites the minutes in ../map/depth.js.
import fs from 'fs';import vm from 'vm';
const c=vm.createContext({});vm.runInContext(fs.readFileSync('../map/data.js','utf8').replace(/^const /gm,'var ')+['times','depth','timetable'].map(f=>fs.readFileSync('../map/'+f+'.js','utf8').replace(/^const /gm,'var ')).join('\n'),c);
const T=c.ST.map((s,i)=>({i,n:s[0],c:s[2],t:s[5]})),ek={};c.TR.forEach(e=>{ek[e.a+'_'+e.b]=ek[e.b+'_'+e.a]=e});
const L=c.LN.map((l,ix)=>({...l,ix,k:l.k||l.i[0],e:l.s.slice(1).map((s,j)=>ek[l.s[j]+'_'+s])}));
const HW=l=>L[l].h||60;const SPEED={X:180,I:110,N:120,B:75,F:42};
const run=(l,e)=>l.v?e.k/l.v*60:(l.k==='X'?Math.min(e.k,e.g*1.12):l.k==='F'?e.k:Math.min(e.k,e.g*1.6))/SPEED[l.k]*60;
const tt=c.makeTimetable(T,L,()=>true,run),M=x=>((x%60)+60)%60;
const at=T.map(()=>[]),U=L.filter(l=>l.k!=='N');
for(const l of U){const p=tt.profile(l),z=p.arr.at(-1);l.s.forEach((s,j)=>{
 at[s].push({l:l.ix,g:1,a:j?p.arr[j]:null,d:j<l.s.length-1?p.dep[j]:null,pv:l.s[j-1],nx:l.s[j+1]});
 // the other way: mirrored for hourly lines, same start minute for ships
 at[s].push(l.k==='F'?{l:l.ix,g:1,a:j<l.s.length-1?z-p.dep[j]:null,d:j?z-p.arr[j]:null,pv:l.s[j+1],nx:l.s[j-1]}:{l:l.ix,g:-1,a:j<l.s.length-1?-p.dep[j]:null,d:j?-p.arr[j]:null,pv:l.s[j+1],nx:l.s[j-1]})})}
const kw={X:3,I:1.6,B:1,R:1,F:.7},pairs=U.map(()=>[]);const ui=Object.fromEntries(U.map((l,i)=>[l.ix,i]));
T.forEach(s=>{const v=at[s.i],w=[0,3,1.7,1,.8][s.t];for(const a of v)for(const b of v){if(a.l===b.l)continue;const W=w*Math.sqrt(kw[L[a.l].k]*kw[L[b.l].k]);
 if(a.a!==null&&b.d!==null&&a.pv!==b.nx&&a.nx!==b.nx){const x={a,b,W,m:0};pairs[ui[a.l]].push(x);pairs[ui[b.l]].push(x)}
 if(a.d!==null&&b.d!==null&&a.nx===b.nx&&a.l<b.l){const x={a,b,W,m:1};pairs[ui[a.l]].push(x);pairs[ui[b.l]].push(x)}}});
const need=l=>L[l].k==='F'?40:7;
const cost=(x,o)=>{const A=x.a.g*o[x.a.l],B=x.b.g*o[x.b.l];if(x.m){const h=Math.min(HW(x.a.l),HW(x.b.l)),g=M(x.b.d+B-x.a.d-A)%h,q=Math.min(g,h-g);return q<4?160*x.W:q<8?15*x.W:0}const h=Math.min(HW(x.a.l),HW(x.b.l)),w=M(x.b.d+B-x.a.a-A-need(x.b.l))%h;return x.W*w};
const all=[...new Set(pairs.flat())],total=o=>all.reduce((s,x)=>s+cost(x,o),0);const waitAvg=o=>{let s=0,w=0;for(const x of all)if(!x.m){s+=cost(x,o);w+=x.W}return s/w};
let seed=7;const rnd=()=>(seed=(seed*1103515245+12345)%2147483648)/2147483648;let best=[...c.OFFSETS];const local=U.map((l,i)=>i).filter(i=>U[i].k==='R'),lands=[...new Set(local.map(i=>c.LN[U[i].ix].c))];
// changes on the trips each country page suggests matter most
for(const k in c.DEPTH)for(const[,p,q]of c.DEPTH[k].trips){const at=n=>c.ST.findIndex(s=>s[0]===n),a=at(p),b=at(q),on=(l,s)=>L[l].k==='R'&&L[l].s.includes(s);
 for(const x of new Set(pairs.flat()))if(!x.m&&(on(x.a.l,a)&&on(x.b.l,b)||on(x.a.l,b)&&on(x.b.l,a)))x.W*=8}
// one country at a time, so adding a new one hardly moves the trains in the others
for(const land of lands){const mine=local.filter(i=>c.LN[U[i].ix].c===land),part=[...new Set(mine.flatMap(i=>pairs[i]))],sum=o=>part.reduce((s,x)=>s+cost(x,o),0);let first=true,bv=1e18;const t0=Date.now();
 while(Date.now()-t0<+(process.argv[2]||30)*1000/lands.length){const o=[...best];mine.forEach(i=>{if(first||rnd()<.15)o[U[i].ix]=Math.floor(rnd()*60)});first=false;
  for(let n=0;n<12;n++){let ch=0;for(const i of [...mine].sort(()=>rnd()-.5)){const l=U[i].ix,was=o[l];let bo=was,bc=1e18;for(let q=0;q<HW(l);q++){o[l]=q;let s=0;for(const x of pairs[i])s+=cost(x,o);if(s<bc-1e-9){bc=s;bo=q}}o[l]=bo;if(bo!==was)ch++}if(!ch)break}
  const v=sum(o);if(v<bv){bv=v;best=o}}}
const part=[...new Set(local.flatMap(i=>pairs[i]))];
let s=0,w=0;for(const x of part)if(!x.m){s+=cost(x,best);w+=x.W}console.log('local lines:',local.length,'average wait',(s/w).toFixed(1));
let n=c.LN.length;for(const k in c.DEPTH)n-=c.DEPTH[k].ln.length;for(const k in c.DEPTH)c.DEPTH[k].off=c.DEPTH[k].ln.map(()=>best[n++]);
const f=fs.readFileSync('../map/depth.js','utf8'),a=f.indexOf('const DEPTH='),z=f.indexOf('for(const c in DEPTH)');
fs.writeFileSync('../map/depth.js',f.slice(0,a)+'const DEPTH={\n'+Object.entries(c.DEPTH).map(([k,p])=>JSON.stringify(k)+':'+JSON.stringify(p)).join(',\n')+'\n};\n'+f.slice(z));
