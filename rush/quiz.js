// Questions about Europe, made from the network's own data and today's borders and railways.
const Quiz=(()=>{
const{T,L,NAMES,the,COUNTRIES,CAPS,NB,gauge,byCountry,pick,shuffle,esc,quick,dur,fmt,dist,byName}=UBR;
const four=(r,right,wrong,q,why)=>{const w=[...new Set(wrong)].filter(x=>x!==right);if(w.length<2)return null;const a=shuffle(r,[right,...shuffle(r,w).slice(0,3)]);return{q,a,c:a.indexOf(right),why}};
const GW={1435:'1,435 mm, like most of Europe',1668:'1,668 mm, the Iberian width',1600:'1,600 mm, the Irish width',1524:'1,524 mm, the Finnish width',1520:'1,520 mm, the broad eastern width',0:'There is no railway there today'};
const near=(r,c)=>shuffle(r,COUNTRIES.filter(x=>x!==c&&!NB[c]?.includes(x)));
const MAKE=[
(r,c)=>CAPS[c]&&!['MC','SM','VA','LU'].includes(c)&&four(r,CAPS[c],shuffle(r,COUNTRIES).slice(0,6).filter(x=>x!==c).map(x=>CAPS[x]),`What is the capital of ${the(c)}?`,`${CAPS[c]} is the capital of ${the(c)}.`),
(r,c)=>{const n=NB[c]||[];if(!n.length)return null;const x=pick(r,n);return four(r,NAMES[x],near(r,c).slice(0,6).map(z=>NAMES[z]),`Which of these shares a land border with ${the(c)}?`,`${NAMES[c]} borders ${n.map(z=>NAMES[z]).join(', ')}.`)},
(r,c)=>four(r,GW[gauge(c)],Object.values(GW),`How far apart are the rails on most of the main lines in ${the(c)} today?`,`${NAMES[c]}: ${GW[gauge(c)]}.`),
(r,c)=>{const s=(byCountry[c]||[]).map(i=>T[i]).filter(s=>s.l&&s.l!==s.n);if(!s.length)return null;const x=pick(r,s);return four(r,x.n,shuffle(r,T.filter(q=>q.l&&q.i!==x.i)).slice(0,6).map(q=>q.n),`A station sign says ${x.l}. Where are you?`,`${x.l} is the local name for ${x.n}, ${NAMES[x.c]}.`)},
(r,c)=>{const s=(byCountry[c]||[]).map(i=>T[i]).filter(s=>s.pop>3e4).sort((a,b)=>b.pop-a.pop);if(s.length<4||s[0].pop<s[1].pop*1.25)return null;return four(r,s[0].n,s.slice(1,6).map(q=>q.n),`Which of these cities in ${the(c)} has the most people?`,`${s[0].n} has about ${fmt(s[0].pop)} people.`)},
(r,c)=>{const l=L.filter(l=>l.k!=='F'&&l.cs.includes(c)&&l.cs.length>2);if(!l.length)return null;const x=pick(r,l),o=x.cs.filter(q=>q!==c),y=pick(r,o);return four(r,NAMES[y],near(r,c).filter(z=>!x.cs.includes(z)).slice(0,5).map(z=>NAMES[z]),`The ${x.n} line (${x.i}) stops in ${the(c)}. Where else does it stop?`,`${x.i} ${x.n} stops in ${x.cs.map(z=>NAMES[z]).join(', ')}.`)},
(r,c)=>{const s=(byCountry[c]||[]).filter(i=>T[i].t<3);if(!s.length)return null;const a=pick(r,s),q=quick(a),f=T.filter(x=>x.t===1&&x.i!==a&&q[x.i]<900);if(f.length<4)return null;const p=shuffle(r,f).slice(0,4).sort((x,y)=>q[x.i]-q[y.i]);if(q[p[1].i]-q[p[0].i]<25)return null;return four(r,p[0].n,p.slice(1).map(x=>x.n),`Which of these can you reach soonest by train from ${T[a].n}?`,`${T[a].n} to ${p[0].n} takes about ${dur(q[p[0].i])}.`)}];
return{make(r,c){for(let i=0;i<30;i++){const q=pick(r,MAKE)(r,c);if(q)return q}return MAKE[0](r,'FR')},make2:MAKE}})();
