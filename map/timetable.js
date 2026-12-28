// United by Rail timetable. All times are minutes on Brussels time; each station adds its own country's offset.
// Hourly lines run at the same minutes past every hour, mirrored in the other direction, so trains meet at the big stations.
function makeTimetable(T,L,open,runMin){
 const DAY=1440,CHANGE=7,BOARD=40,mod=(a,b)=>((a%b)+b)%b;
 const dwell=(l,j)=>{const s=T[l.s[j]];return l.k==='N'?(l.t.includes(l.s[j])?8:0):l.k==='F'?30:l.k==='X'?(s.t===1?4:2):l.k==='I'?2:1};
 // arrival and departure at every stop, counted from the first
 const profile=(l,a=0,b=l.s.length-1)=>{const arr=[0],dep=[0];for(let j=a+1;j<=b;j++){const t=dep.at(-1)+Math.max(4,Math.round(runMin(l,l.e[j-1])));arr.push(t);dep.push(j===b?t:t+dwell(l,j))}return{arr,dep}};
 const flip=p=>{const z=p.arr.at(-1);return{arr:[...p.dep].reverse().map(x=>z-x),dep:[...p.arr].reverse().map(x=>z-x)}};
 const hourly=l=>'XIBR'.includes(l.k);
 const ferryTimes=d=>d<=150?[6,8,10,12,14,16,18,20,22]:d<=420?[7,13,19]:d<=1000?[9,21]:[19];
 function build(year,off,offsets){
  const routes=[],at=T.map(()=>[]);
  const add=(l,d,st,trips)=>{if(!trips.length)return;for(const t of trips){let a=t.a,b=t.b;const sh=Math.floor(t.dep[a]/DAY)*DAY;t.arr=t.arr.map(x=>x-sh);t.dep=t.dep.map(x=>x-sh)}trips.sort((x,y)=>x.dep[x.a]-y.dep[y.a]);const r={l:l.ix,d,st,trips,ix:routes.length};trips.forEach((t,i)=>{t.r=r;t.n=i});routes.push(r);st.forEach((s,i)=>at[s].push([r,i]))};
  for(const l of L){if(l.y>year)continue;const o=offsets[l.ix]||0;const parts=[];let a=null;for(let j=0;j<=l.e.length;j++){const ok=j<l.e.length&&open(l,l.e[j],year);if(ok&&a===null)a=j;if(!ok&&a!==null){parts.push([a,j]);a=null}}
   if(hourly(l)){const p=profile(l);for(const[a,b]of parts)for(const d of[1,-1]){
     let st=l.s.slice(a,b+1),arr=p.arr.slice(a,b+1).map(x=>x+o),dep=p.dep.slice(a,b+1).map(x=>x+o);
     if(d<0){st.reverse();const A=dep.map(x=>-x).reverse();dep=arr.map(x=>-x).reverse();arr=A}
     const lo=st.map(s=>off(T[s])),trips=[];
     for(let h=0;h<1440;h+=l.h||60){const A=arr.map(x=>x+h),D=dep.map(x=>x+h);let s0=null,sd=0;
      for(let i=0;i<st.length;i++){const ld=D[i]+lo[i]-300,day=Math.floor(ld/DAY);const ok=i<st.length-1&&A[i+1]+lo[i+1]<=day*DAY+1500&&(s0===null||day===sd);
       if(ok&&s0===null){s0=i;sd=day}else if(!ok&&s0!==null){trips.push({a:s0,b:i,arr:A,dep:D});s0=null;i--}}}
     add(l,d,st,trips)}}
   else for(let[a,b]of parts){if(l.k==='N'){while(a<b&&!l.t.includes(l.s[a]))a++;while(b>a&&!l.t.includes(l.s[b]))b--;if(b-a<1)continue}
     const p=profile(l,a,b),tot=p.arr.at(-1);if(l.k==='N'&&tot<300)continue;
     for(const d of[1,-1]){const q=d>0?p:flip(p),st=l.s.slice(a,b+1);if(d<0)st.reverse();const z=off(T[st[0]]);
      const starts=l.k==='F'?ferryTimes(tot).map(h=>h*60+o-z):[Math.round((tot<=840?1590-tot/2-(z+off(T[st.at(-1)]))/2:1140-z)/5)*5];
      add(l,d,st,starts.map(x=>{const t={a:0,b:st.length-1,arr:q.arr.map(y=>y+x),dep:q.dep.map(y=>y+x)};
       if(l.k==='N')t.call=st.map((s,i)=>{if(!l.t.includes(s))return false;if(!i||i===st.length-1)return true;const m=mod(t.arr[i]+off(T[s]),DAY);return!(m>=30&&m<300)});return t}))}}}
  return{routes,at,off,year}}
 const calls=(t,i)=>i>=t.a&&i<=t.b&&(!t.call||t.call[i]);
 // earliest arrivals by number of trains used
 function run(net,from,t0,to=-1,rounds=8){
  const n=T.length,best=Array(n).fill(Infinity),lab=[Array(n).fill(null)];let tau=Array(n).fill(Infinity),marked=new Set([from]);tau[from]=best[from]=t0;
  for(let r=1;r<=rounds&&marked.size;r++){const next=[...tau],lb=Array(n).fill(null),q=new Map();for(const s of marked)for(const[R,i]of net.at[s]){const o=q.get(R);if(o===undefined||i<o)q.set(R,i)}
   marked=new Set();
   for(const[R,i0]of q){const k=L[R.l].k,ready=k==='F'?BOARD:CHANGE;let cur=null,sh=0,bi=0;
    for(let i=i0;i<R.st.length;i++){const s=R.st[i];
     if(cur&&i>cur.b)cur=null;
     if(cur&&calls(cur,i)){const a=cur.arr[i]+sh;if(a<best[s]&&(to<0||a<best[to])){best[s]=next[s]=a;lb[s]={R,t:cur,sh,i:bi,j:i,from:R.st[bi]};marked.add(s)}}
     if(tau[s]<Infinity){const rt=tau[s]+(s===from&&r===1?0:ready);let bt=cur&&calls(cur,i)&&i<cur.b?cur.dep[i]+sh:Infinity,bc=null,bs=0;
      for(const t of R.trips){if(i>=t.b||!calls(t,i))continue;const x=Math.ceil((rt-t.dep[i])/DAY)*DAY,d=t.dep[i]+x;if(d<bt){bt=d;bc=t;bs=x}}
      if(bc){cur=bc;sh=bs;bi=i}}}}
   lab.push(lb);tau=next}
  return{best,to(x){const out=[];for(let r=1;r<lab.length;r++){if(!lab[r][x])continue;const legs=[];let s=x,q=r;while(s!==from&&q>0){while(q>0&&!lab[q][s])q--;if(q<=0)break;const g=lab[q][s];legs.unshift({l:g.R.l,s:g.R.st.slice(g.i,g.j+1),t:g.t,sh:g.sh,i:g.i,j:g.j,dep:g.t.dep[g.i]+g.sh,arr:g.t.arr[g.j]+g.sh});s=g.from;q--}
    if(s===from&&legs.length){let ok=true;for(let z=1;z<legs.length;z++)if(legs[z].dep<legs[z-1].arr)ok=false;if(ok)out.push({legs,dep:legs[0].dep,arr:legs.at(-1).arr,ch:legs.length-1})}}return out}}}
 const night=j=>j.legs.some(g=>L[g.l].k==='N');
 const beats=(b,a)=>b!==a&&((b.dep>=a.dep&&b.arr<=a.arr&&b.ch<=a.ch&&(b.dep>a.dep||b.arr<a.arr||b.ch<a.ch))||(b.ch<a.ch&&b.dep>=a.dep-15&&b.arr<=a.arr+15));
 // a list of sensible trips that leave after t0, or arrive by t1
 function journeys(net,from,to,t0,want=5,t1=null){let all=[],t=t0;const seen=new Set();
  for(let n=0;n<(t1===null?26:60);n++){const o=run(net,from,t,to).to(to);if(!o.length)break;const d=Math.min(...o.map(j=>j.dep));for(const j of o){const k=j.legs.map(g=>g.l+':'+g.dep).join();if(!seen.has(k)){seen.add(k);all.push(j)}}
   t=d+1;if(t1!==null?d>t1:false)break;if(t1===null){const g=all.filter(a=>!all.some(b=>beats(b,a)));if(g.filter(j=>j.dep<t).length>want+1||d>t0+DAY)break}}
  if(t1!==null)all=all.filter(j=>j.arr<=t1);all=all.filter(a=>!all.some(b=>beats(b,a)));if(!all.length)return[];
  const m=Math.min(...all.map(j=>j.arr-j.dep));all=all.filter(j=>j.arr-j.dep<=m*1.5+90||night(j)&&j.arr-j.dep<=m*2.6+120).sort((a,b)=>a.dep-b.dep);return t1!==null?all.slice(-want):all.slice(0,want)}
 // every train or ship that is moving at minute m, with where it is
 function running(net,m){const out=[];m=mod(m,DAY);for(const R of net.routes)for(const t of R.trips)for(let x=m;x<=t.arr[t.b];x+=DAY){if(x<t.dep[t.a])continue;let i=t.a;while(i<t.b-1&&x>=t.dep[i+1])i++;const f=x<=t.dep[i]?0:Math.min(1,(x-t.dep[i])/Math.max(1,t.arr[i+1]-t.dep[i]));out.push({t,R,i,f,x})}return out}
 function board(net,s,m,n=12){const o=[];for(const[R,i]of net.at[s])for(const t of R.trips){if(i>=t.b||!calls(t,i))continue;const d=t.dep[i]+Math.ceil((m-t.dep[i])/DAY)*DAY;o.push({R,t,i,d})}return o.sort((a,b)=>a.d-b.d).slice(0,n)}
 return{build,run,journeys,running,board,profile,calls,hourly,mod,night,dwell}}
if(typeof module!=='undefined')module.exports={makeTimetable};
