// Chooses the minute past the hour at which each line starts, so that waits between trains are short. Writes ../map/times.js.
import fs from 'fs';import vm from 'vm';
const c=vm.createContext({});vm.runInContext(fs.readFileSync('../map/data.js','utf8').replace(/^const /gm,'var ')+fs.readFileSync('../map/timetable.js','utf8'),c);
const T=c.ST.map((s,i)=>({i,n:s[0],c:s[2],t:s[5]})),ek={};c.TR.forEach(e=>{ek[e.a+'_'+e.b]=ek[e.b+'_'+e.a]=e});
const L=c.LN.map((l,ix)=>({...l,ix,k:l.i[0],e:l.s.slice(1).map((s,j)=>ek[l.s[j]+'_'+s])}));
const SPEED={X:180,I:110,N:120,B:75,F:42};
const run=(l,e)=>(l.k==='X'?Math.min(e.k,e.g*1.12):l.k==='F'?e.k:Math.min(e.k,e.g*1.6))/SPEED[l.k]*60;
const tt=c.makeTimetable(T,L,()=>true,run),M=x=>((x%60)+60)%60;
const at=T.map(()=>[]),U=L.filter(l=>l.k!=='N');
for(const l of U){const p=tt.profile(l),z=p.arr.at(-1);l.s.forEach((s,j)=>{
 at[s].push({l:l.ix,g:1,a:j?p.arr[j]:null,d:j<l.s.length-1?p.dep[j]:null,pv:l.s[j-1],nx:l.s[j+1]});
 // the other way: mirrored for hourly lines, same start minute for ships
 at[s].push(l.k==='F'?{l:l.ix,g:1,a:j<l.s.length-1?z-p.dep[j]:null,d:j?z-p.arr[j]:null,pv:l.s[j+1],nx:l.s[j-1]}:{l:l.ix,g:-1,a:j<l.s.length-1?-p.dep[j]:null,d:j?-p.arr[j]:null,pv:l.s[j+1],nx:l.s[j-1]})})}
const kw={X:3,I:1.6,B:1,F:.7},pairs=U.map(()=>[]);const ui=Object.fromEntries(U.map((l,i)=>[l.ix,i]));
T.forEach(s=>{const v=at[s.i],w=[0,3,1.7,1][s.t];for(const a of v)for(const b of v){if(a.l===b.l)continue;const W=w*Math.sqrt(kw[L[a.l].k]*kw[L[b.l].k]);
 if(a.a!==null&&b.d!==null&&a.pv!==b.nx&&a.nx!==b.nx){const x={a,b,W,m:0};pairs[ui[a.l]].push(x);pairs[ui[b.l]].push(x)}
 if(a.d!==null&&b.d!==null&&a.nx===b.nx&&a.l<b.l){const x={a,b,W,m:1};pairs[ui[a.l]].push(x);pairs[ui[b.l]].push(x)}}});
const need=l=>L[l].k==='F'?40:7;
const cost=(x,o)=>{const A=x.a.g*o[x.a.l],B=x.b.g*o[x.b.l];if(x.m){const g=M(x.b.d+B-x.a.d-A),q=Math.min(g,60-g);return q<4?160*x.W:q<8?15*x.W:0}const w=M(x.b.d+B-x.a.a-A-need(x.b.l));return x.W*w};
const all=[...new Set(pairs.flat())],total=o=>all.reduce((s,x)=>s+cost(x,o),0);const waitAvg=o=>{let s=0,w=0;for(const x of all)if(!x.m){s+=cost(x,o);w+=x.W}return s/w};
let seed=7;const rnd=()=>(seed=(seed*1103515245+12345)%2147483648)/2147483648;let best=null,bv=1e18;const t0=Date.now();
const settle=o=>{for(let n=0;n<14;n++){let ch=0;for(const i of U.map((_,i)=>i).sort(()=>rnd()-.5)){const l=U[i].ix,was=o[l];let bo=was,bc=1e18;for(let q=0;q<60;q++){o[l]=q;let s=0;for(const x of pairs[i])s+=cost(x,o);if(s<bc-1e-9){bc=s;bo=q}}o[l]=bo;if(bo!==was)ch++}if(!ch)break}return total(o)};
while(Date.now()-t0<+(process.argv[2]||40)*1000){const o=best&&rnd()<.8?best.map(x=>rnd()<.12?Math.floor(rnd()*60):x):L.map(()=>Math.floor(rnd()*60));if(!best)console.log('random wait',waitAvg(o).toFixed(1));const v=settle(o);if(v<bv){bv=v;best=[...o]}}
L.forEach(l=>{if(l.k==='N')best[l.ix]=0});
console.log('average wait after the minimum change time:',waitAvg(best).toFixed(1),'conflicts',all.filter(x=>x.m&&cost(x,best)>=160*x.W).length,'of',all.filter(x=>x.m).length);
fs.writeFileSync('../map/times.js','// Minutes past the hour at which each line leaves its first station, chosen by source/times.mjs\nconst OFFSETS='+JSON.stringify(best)+';\n');
