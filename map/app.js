{
// ---------- setup ----------
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const store={get(k){try{return localStorage.getItem('ubr-'+k)}catch{return null}},set(k,v){try{localStorage.setItem('ubr-'+k,v)}catch{}}};
const NAMES={AL:'Albania',AD:'Andorra',AM:'Armenia',AT:'Austria',AZ:'Azerbaijan',BY:'Belarus',BE:'Belgium',BA:'Bosnia and Herzegovina',BG:'Bulgaria',HR:'Croatia',CY:'Cyprus',CZ:'Czechia',DK:'Denmark',EE:'Estonia',FI:'Finland',FR:'France',GE:'Georgia',DE:'Germany',GR:'Greece',HU:'Hungary',IS:'Iceland',IE:'Ireland',IT:'Italy',XK:'Kosovo',LV:'Latvia',LI:'Liechtenstein',LT:'Lithuania',LU:'Luxembourg',MT:'Malta',MD:'Moldova',MC:'Monaco',ME:'Montenegro',NL:'Netherlands',MK:'North Macedonia',NO:'Norway',PL:'Poland',PT:'Portugal',RO:'Romania',RU:'Russia',SM:'San Marino',RS:'Serbia',SK:'Slovakia',SI:'Slovenia',ES:'Spain',SE:'Sweden',CH:'Switzerland',TR:'Türkiye',UA:'Ukraine',GB:'United Kingdom',VA:'Vatican City',FO:'Faroe Islands',MA:'Morocco'};
const COUNTRIES=Object.keys(NAMES).filter(c=>c!=='FO'&&c!=='MA');
const CAPS={AL:'Tirana',AD:'Andorra la Vella',AM:'Yerevan',AT:'Vienna',AZ:'Baku',BY:'Minsk',BE:'Brussels',BA:'Sarajevo',BG:'Sofia',HR:'Zagreb',CY:'Nicosia',CZ:'Prague',DK:'Copenhagen',EE:'Tallinn',FI:'Helsinki',FR:'Paris',GE:'Tbilisi',DE:'Berlin',GR:'Athens',HU:'Budapest',IS:'Reykjavík',IE:'Dublin',IT:'Rome',XK:'Pristina',LV:'Riga',LI:'Vaduz',LT:'Vilnius',LU:'Luxembourg',MT:'Valletta',MD:'Chișinău',MC:'Monaco',ME:'Podgorica',NL:'Amsterdam',MK:'Skopje',NO:'Oslo',PL:'Warsaw',PT:'Lisbon',RO:'Bucharest',RU:'Moscow',SM:'San Marino',RS:'Belgrade',SK:'Bratislava',SI:'Ljubljana',ES:'Madrid',SE:'Stockholm',CH:'Bern',TR:'Ankara',UA:'Kyiv',GB:'London',VA:'Vatican City'};
// main track gauge on today's national railways, in millimetres
const GAUGE={ES:1668,PT:1668,IE:1600,NI:1600,FI:1524,EE:1520,LV:1520,LT:1520,BY:1520,UA:1520,MD:1520,RU:1520,GE:1520,AM:1520,AZ:1520,IS:0,MT:0,CY:0,AD:0,SM:0};
const gauge=c=>GAUGE[c]??1435;
const GCOL={1435:'#5b8def',1668:'#f28a1b',1600:'#27a567',1524:'#c74fc0',1520:'#e0455a',0:'#a8adbb'};
const PAL=['#e2132f','#f07c00','#0a8f4a','#8e24c9','#d3148a','#0093b8','#7a4a1e','#e8a900','#3c4a5f','#5aa800','#e05a7a','#3550d8'];
const KIND={X:'Express',I:'InterCity',N:'Night',B:'Borderland',F:'Sea'};
const KINDTEXT={X:'Fast trains between countries, every hour',I:'Every hour between the cities in between',N:'Sleepers, one each way every night',B:'Short local lines that cross a border',F:'Ferries timed to meet trains, on the same ticket'};
const SPEED={X:180,I:110,N:100,B:75,F:42};
const T=ST.map((s,i)=>({i,n:s[0],l:s[1],c:s[2],x:s[3],y:s[4],t:s[5],lines:[]}));
const byName=Object.fromEntries(T.map(s=>[s.n,s.i]).reverse());
const E=TR.map((e,i)=>{const p=[];let x=0,y=0;for(let j=0;j<e.p.length;j+=2){x+=e.p[j];y+=e.p[j+1];p.push([x,y])}return{...e,i,p,x:[],kinds:new Set()}});
const ek={};E.forEach(e=>{ek[e.a+'_'+e.b]=e;ek[e.b+'_'+e.a]=e});
let xi=0;
const L=LN.map((l,i)=>{const k=l.i[0],o={...l,k,ix:i,e:[]};for(let j=1;j<l.s.length;j++){const e=ek[l.s[j-1]+'_'+l.s[j]];o.e.push(e)}
 o.col=k==='X'?PAL[xi++%PAL.length]:null;const st=l.t||l.s;st.forEach(s=>{if(!T[s].lines.includes(i))T[s].lines.push(i)});
 o.cs=[...new Set(st.map(s=>T[s].c))];return o});
L.forEach(l=>l.e.forEach(e=>{e.kinds.add(l.k);if(l.k==='X')e.x.push(l)}));
const kindVar={I:'--ic',N:'--night',B:'--bl',F:'--sea'};
const colour=l=>l.col||(l.k==='F'?'var(--brand)':`var(${kindVar[l.k]})`);
const tag=l=>`<span class="tag" style="background:${l.k==='I'?'#5d6377':l.k==='N'?'#6a1fd0':l.k==='B'?'#00806f':l.k==='F'?'#1b43bd':l.col==='#e8a900'?'#946b00':l.col==='#f07c00'?'#b85800':l.col==='#5aa800'?'#3f7700':l.col}">${l.i}</span>`;
// ---------- state ----------
const S={tab:'needs',year:2050,line:null,station:null,country:null,need:null,from:'Paris',to:'Budapest',on:{X:1,I:1,B:1,F:1,N:0},local:store.get('local')==='1',trip:null,q:''};
const open=(l,e)=>S.year>=Math.max(l.y,e.y);
const nm=s=>S.local&&s.l?s.l:s.n;
const legMin=(l,e)=>{const km=l.k==='X'?Math.min(e.k,e.g*1.12):l.k==='N'||l.k==='I'||l.k==='B'?Math.min(e.k,e.g*1.6):e.k;return km/SPEED[l.k]*60+(l.k==='F'?20:0)};
const hm=m=>{m=Math.round(m/5)*5;return(m>=60?Math.floor(m/60)+' h ':'')+(m%60||m<60?m%60+' min':'')};
const sm=s=>s.trim();
// ---------- trips ----------
function search(from,night){ // shortest times from one station by day trains and ferries
 const D=new Map(),P=new Map(),N=new Map(),EXTRA=25,best=Array(T.length).fill(1e9),rank=Array(T.length).fill(1e9),bk=[],H=[];
 const push=(d,k,p)=>{if(d<(D.get(k)??1e9)){D.set(k,d);P.set(k,p);N.set(k,p===-1?0:N.get(p)+(Math.floor(p/1000)!==Math.floor(k/1000)?1:0));let i=H.length;H.push([d,k]);while(i){const q=(i-1)>>1;if(H[q][0]<=H[i][0])break;[H[q],H[i]]=[H[i],H[q]];i=q}}};
 const pop=()=>{const r=H[0],l=H.pop();if(H.length){H[0]=l;let i=0;for(;;){let c=2*i+1;if(c>=H.length)break;if(c+1<H.length&&H[c+1][0]<H[c][0])c++;if(H[i][0]<=H[c][0])break;[H[i],H[c]]=[H[c],H[i]];i=c}}return r};
 const wait=l=>l.k==='F'?60:20;
 T[from].lines.forEach(li=>{const l=L[li];if(l.k!=='N'&&l.y<=S.year)l.s.forEach((s,j)=>s===from&&push(l.k==='F'?30:0,li*1000+j,-1))});
 best[from]=0;const done=new Set();
 while(H.length){const[d,k]=pop();if(done.has(k))continue;done.add(k);const li=Math.floor(k/1000),j=k%1000,l=L[li],s=l.s[j];
  if(d<rank[s]){rank[s]=d;best[s]=d-EXTRA*N.get(k);bk[s]=k}
  for(const q of[-1,1]){const e=l.e[q<0?j-1:j];if(e&&open(l,e))push(d+legMin(l,e)+(l.k==='F'?0:2),k+q,k)}
  if(d<=rank[s]+90)T[s].lines.forEach(lj=>{if(lj!==li&&L[lj].k!=='N'&&L[lj].y<=S.year){const m=L[lj];m.s.forEach((z,jj)=>z===s&&push(d+wait(m)+EXTRA,lj*1000+jj,k))}})}
 return{best,to(t){if(t===from)return[];let k=bk[t];if(k==null)return null;const c=[];while(k!==-1&&k!=null){c.unshift(k);k=P.get(k)}const legs=[];c.forEach(k=>{const li=Math.floor(k/1000),s=L[li].s[k%1000],g=legs.at(-1);if(g&&g.l===li)g.s.push(s);else legs.push({l:li,s:[s]})});return legs.filter(g=>g.s.length>1)}}}
const legTime=g=>{const l=L[g.l];let m=0;for(let i=1;i<g.s.length;i++)m+=legMin(l,ek[g.s[i-1]+'_'+g.s[i]]);return m};
function nightTrip(a,b,A,B){let r=null;L.forEach((l,li)=>{if(l.k!=='N'||l.y>S.year)return;const t=l.t;for(let i=0;i<t.length;i++)for(let j=0;j<t.length;j++){if(i===j)continue;const p=A.best[t[i]],q=B.best[t[j]];if(p>240||q>240||p+q>330)continue;let ia=l.s.indexOf(t[i]),ib=l.s.indexOf(t[j]);let m=0,ok=1;const s=[];for(let z=ia;z!==ib;z+=ia<ib?1:-1){const e=l.e[ia<ib?z:z-1];if(!open(l,e)){ok=0;break}m+=legMin(l,e);s.push(l.s[z])}if(!ok||m<390||m>1020)continue;s.push(l.s[ib]);const day=p+q+(p?30:0)+(q?30:0);const score=day+m*.15;if(!r||score<r.score)r={score,day,m,legs:[...(A.to(t[i])||[]),{l:li,s},...((B.to(t[j])||[]).map(g=>({l:g.l,s:[...g.s].reverse()})).reverse())]}}});return r}
const dist=(a,b)=>Math.hypot(T[a].x-T[b].x,T[a].y-T[b].y)/2;
const fly=(a,b)=>180+dist(a,b)/700*60;
function plan(a,b){const A=search(a),B=search(b),legs=A.to(b);return{a,b,m:A.best[b],legs,night:dist(a,b)>550?nightTrip(a,b,A,B):null}}
// ---------- map ----------
const cv=$('map'),cx=cv.getContext('2d'),box=$('mapbox');let W=0,H=0,dpr=1,v={x:0,y:0,k:.2},raf=0,C={};
const countryPath=Object.fromEntries(Object.entries(LAND).map(([c,d])=>[c,new Path2D(d)])),otherP=new Path2D(OTHER),lakeP=new Path2D(LAKES);
const probe=document.createElement('span');probe.hidden=true;document.body.append(probe);
const readColours=()=>{for(const n of['sea','land','other','border','ink','halo','ic','night','bl','soft']){probe.style.color=`var(--${n})`;C[n]=getComputedStyle(probe).color}};
const dp=(p,e)=>{if(p.length<3)return p;let m=0,j=0;const a=p[0],b=p.at(-1),dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy||1;for(let i=1;i<p.length-1;i++){const t=Math.max(0,Math.min(1,((p[i][0]-a[0])*dx+(p[i][1]-a[1])*dy)/l)),d=Math.hypot(p[i][0]-a[0]-t*dx,p[i][1]-a[1]-t*dy);if(d>m){m=d;j=i}}return m<e?[a,b]:[...dp(p.slice(0,j+1),e).slice(0,-1),...dp(p.slice(j),e)]};
const smooth=p=>{for(let n=0;n<2&&p.length>2;n++){const r=[p[0]];for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1];if(i)r.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25]);if(i<p.length-2)r.push([a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])}r.push(p.at(-1));p=r}return p};
E.forEach(e=>{e.lod=[smooth(dp(e.p,2)),smooth(dp(e.p,6)),smooth(dp(e.p,16))]});
const shape=e=>e.lod[v.k>1.1?0:v.k>.38?1:2];
function offset(p,o){if(!o)return p;const n=p.length,r=[];for(let i=0;i<n;i++){const a=p[Math.max(0,i-1)],b=p[i],c=p[Math.min(n-1,i+1)];let x1=b[0]-a[0],y1=b[1]-a[1],x2=c[0]-b[0],y2=c[1]-b[1];const l1=Math.hypot(x1,y1),l2=Math.hypot(x2,y2);if(l1){x1/=l1;y1/=l1}if(l2){x2/=l2;y2/=l2}if(!l1){x1=x2;y1=y2}if(!l2){x2=x1;y2=y1}let nx=-(y1+y2),ny=x1+x2;const l=Math.hypot(nx,ny)||1;nx/=l;ny/=l;const m=Math.min(1.4,1/Math.max(.5,nx*-y1+ny*x1));r.push([b[0]+nx*o*m,b[1]+ny*o*m])}return r}
function trace(l,seq,wid,bundle){let pen=false,last=null;cx.beginPath();for(let j=0;j<seq.length-1;j++){const e=ek[seq[j]+'_'+seq[j+1]];if(!open(l,e)){pen=false;continue}let o=0;if(bundle){const b=e.xo;o=(b.indexOf(l)-(b.length-1)/2)*wid*1.12}
 let p=offset(shape(e),o);if(seq[j]!==e.a)p=[...p].reverse();p.forEach((q,i)=>pen||i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]));pen=true}}
const inv=(px,py)=>[(px-W/2)/v.k+v.x,(py-H/2)/v.k+v.y],scr=(x,y)=>[(x-v.x)*v.k+W/2,(y-v.y)*v.k+H/2];
const need=()=>S.tab==='needs'?S.need:null;
function focus(){ // what is highlighted, if anything
 if(S.tab==='lines'&&S.line!=null)return{lines:[{l:S.line,s:L[S.line].s}],stops:new Set(L[S.line].t||L[S.line].s)};
 if(S.tab==='trip'&&S.trip){const lg=S.useNight&&S.trip.night?S.trip.night.legs:S.trip.legs;if(lg){const st=new Set();lg.forEach(g=>{const t=L[g.l].t;g.s.forEach((s,i)=>(!t||t.includes(s)||!i||i===g.s.length-1)&&st.add(s))});return{lines:lg,stops:st}}}
 if(S.station!=null){const ls=T[S.station].lines.filter(i=>L[i].y<=S.year&&(L[i].k!=='N'||S.on.N));const st=new Set([S.station]);ls.forEach(i=>(L[i].t||L[i].s).forEach(s=>st.add(s)));return{lines:ls.map(i=>({l:i,s:L[i].s})),stops:st}}
 return null}
function draw(){raf=0;const f=focus(),nd=need(),k=v.k;
 cx.setTransform(dpr,0,0,dpr,0,0);cx.fillStyle=C.sea;cx.fillRect(0,0,W,H);
 cx.setTransform(dpr*k,0,0,dpr*k,dpr*(W/2-v.x*k),dpr*(H/2-v.y*k));cx.lineJoin=cx.lineCap='round';
 cx.fillStyle=C.other;cx.fill(otherP);
 for(const c in countryPath){cx.fillStyle=nd==='gauge'&&c!=='FO'?GCOL[gauge(c)]:C.land;cx.globalAlpha=nd==='gauge'?.55:1;if(nd==='gauge'){cx.globalAlpha=1;cx.fillStyle=C.land;cx.fill(countryPath[c]);cx.globalAlpha=.5;cx.fillStyle=GCOL[gauge(c)]}cx.fill(countryPath[c])}
 cx.globalAlpha=1;cx.strokeStyle=C.border;cx.lineWidth=.8/k;for(const c in countryPath)cx.stroke(countryPath[c]);
 cx.fillStyle=C.sea;cx.fill(lakeP);
 if(S.tab==='countries'&&S.country){cx.strokeStyle='#ffb800';cx.lineWidth=3/k;countryPath[S.country]&&cx.stroke(countryPath[S.country])}
 const wx=Math.max(1.7,Math.min(5,1.35+k*2.6))/k,wi=Math.max(.8,Math.min(3,.6+k*2))/k;
 E.forEach(e=>e.xo=e.x.filter(l=>open(l,e)));
 const dim=f||['nights','local','links','borders'].includes(nd);cx.globalAlpha=dim?.16:nd==='gauge'?.75:1;
 const plain=(kd,col,w,dash)=>{cx.strokeStyle=col;cx.lineWidth=w;cx.setLineDash(dash||[]);cx.beginPath();const seen=new Set();L.forEach(l=>{if(l.k!==kd||l.y>S.year)return;l.e.forEach(e=>{if(seen.has(e)||!open(l,e)||(kd!=='N'&&S.on.X&&e.xo.length))return;seen.add(e);shape(e).forEach((p,i)=>i?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1]))})});cx.stroke();cx.setLineDash([])};
 if(S.on.F)plain('F','#fff',1.5/k,[5/k,4/k]);
 if(S.on.I)plain('I',C.ic,wi);if(S.on.B)plain('B',C.bl,wi*1.3);
 if(S.on.X)L.forEach(l=>{if(l.k!=='X'||l.y>S.year)return;cx.strokeStyle=l.col;cx.lineWidth=wx;trace(l,l.s,wx,true);cx.stroke()});
 cx.globalAlpha=1;
 if(S.on.N&&!f||nd==='nights')plain('N',C.night,Math.max(wi*1.6,2.4/k),[9/k,3.5/k]);
 if(nd==='local')plain('B',C.bl,4.5/k);
 if(nd==='borders')E.forEach(e=>{if(T[e.a].c===T[e.b].c||![...e.kinds].some(q=>q!=='F'&&q!=='N'))return;if(!L.some(l=>l.k!=='F'&&l.e.includes(e)&&open(l,e)))return;cx.strokeStyle=e.n?'#e2132f':C.ink;cx.lineWidth=(e.n?4.5:2.2)/k;cx.beginPath();shape(e).forEach((p,i)=>i?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1]));cx.stroke()});
 if(nd==='links')LINKS.forEach(q=>q.e.forEach(s=>{const e=ek[s];cx.strokeStyle=STAT[q.s];cx.lineWidth=5.5/k;cx.beginPath();shape(e).forEach((p,i)=>i?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1]));cx.stroke()}));
 if(f)f.lines.forEach(g=>{const l=L[g.l];const w=(S.station!=null&&f.lines.length>3?3.2:5.5)/k;if(l.k==='F'){cx.setLineDash([9/k,6/k]);cx.strokeStyle='#fff'}else cx.strokeStyle=l.col||(l.k==='I'?C.ic:l.k==='N'?C.night:C.bl);cx.lineWidth=w;trace(l,g.s,w,false);cx.stroke();cx.setLineDash([])});
 // stations and labels
 cx.setTransform(dpr,0,0,dpr,0,0);const boxes=[],cand=[];
 for(const s of T){const[x,y]=scr(s.x,s.y);if(x<-20||y<-20||x>W+20||y>H+20)continue;const hot=f&&f.stops.has(s.i);if(!s.lines.some(i=>L[i].y<=S.year&&(S.on[L[i].k]||hot)))continue;
  if(f&&!hot&&(s.t>1||k<.3))continue;const lim=s.t===1?0:s.t===2?.2:.42;if(!hot&&k<lim)continue;
  const main=s.t===1,r=hot?4:main?Math.min(5,3+k*2):Math.min(4,1.6+k*2);cand.push({s,x,y,r,hot,pr:(hot?0:10)+s.t+(s.i===S.station?-20:0)});
  cx.globalAlpha=f&&!hot?.35:1;cx.beginPath();cx.arc(x,y,r,0,7);cx.fillStyle=C.halo;cx.fill();cx.strokeStyle=C.ink;cx.lineWidth=main||hot?1.8:1.2;cx.stroke()}
 cx.globalAlpha=1;cand.sort((a,b)=>a.pr-b.pr);cx.textBaseline='middle';
 for(const q of cand){const{s,x,y,r}=q;const minor=s.t>1&&!q.hot;if(minor&&k<(s.t===2?.3:.62))continue;const size=s.t===1?14.5:13;cx.font=`${s.t===1||q.hot?600:500} ${size}px "Fira Sans Condensed","Fira Sans",sans-serif`;const t=nm(s),w=cx.measureText(t).width,h=size+1;
  const opts=[[x+r+4,y],[x-r-4-w,y],[x-w/2,y-r-h/2-2],[x-w/2,y+r+h/2+2]];for(const[lx,ly]of opts){const b=[lx-1,ly-h/2,lx+w+1,ly+h/2];if(b[0]<2||b[2]>W-2||boxes.some(o=>b[0]<o[2]&&b[2]>o[0]&&b[1]<o[3]&&b[3]>o[1]))continue;boxes.push(b);cx.strokeStyle=C.halo;cx.lineWidth=3.6;cx.lineJoin='round';cx.globalAlpha=f&&!q.hot?.4:1;cx.strokeText(t,lx,ly);cx.fillStyle=C.ink;cx.fillText(t,lx,ly);cx.globalAlpha=1;break}}
 if(nd==='gauge')E.forEach(e=>{const ga=s=>['Belfast','Derry'].includes(s.n)?1600:gauge(s.c),a=ga(T[e.a]),b=ga(T[e.b]);if(!a||!b||a===b||!e.kinds.size||[...e.kinds].every(q=>q==='F')||Math.abs(a-b)<5)return;const p=e.p[e.p.length>>1],[x,y]=scr(p[0],p[1]);cx.beginPath();cx.arc(x,y,6,0,7);cx.fillStyle='#ffd23c';cx.fill();cx.strokeStyle='#12141c';cx.lineWidth=2;cx.stroke()})}
const paint=()=>{if(!raf)raf=requestAnimationFrame(draw)};
const clamp=()=>{v.k=Math.max(Math.min(W/11800,H/9900),Math.min(5,v.k));v.x=Math.max(-5000,Math.min(6400,v.x));v.y=Math.max(-4800,Math.min(4700,v.y))};
let anim=0;const calm=matchMedia('(prefers-reduced-motion:reduce)');
function goTo(x,y,k){cancelAnimationFrame(anim);const a={...v},t0=performance.now();v={x,y,k};clamp();const b={...v};if(calm.matches||document.hidden){paint();return}v={...a};const step=t=>{const u=Math.min(1,(t-t0)/450),q=1-(1-u)**3;v={x:a.x+(b.x-a.x)*q,y:a.y+(b.y-a.y)*q,k:a.k*(b.k/a.k)**q};paint();if(u<1)anim=requestAnimationFrame(step)};anim=requestAnimationFrame(step)}
function fit(ids,max=1.6){const xs=ids.map(i=>T[i].x),ys=ids.map(i=>T[i].y),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);const k=Math.min(max,(W-90)/(x1-x0||1),(H-190)/(y1-y0||1));goTo((x0+x1)/2,(y0+y1)/2+(H>500?0:15)/k,k)}
const homeView=()=>W<600?{x:-100,y:350,k:Math.max(.085,H/6000)}:{x:-250,y:250,k:Math.min(.4,Math.max(W/7300,H/6900))};
const home=()=>{const h=homeView();goTo(h.x,h.y,h.k)};
const zoomAt=(px,py,f)=>{cancelAnimationFrame(anim);const[a,b]=inv(px,py);v.k*=f;clamp();v.x=a-(px-W/2)/v.k;v.y=b-(py-H/2)/v.k;clamp();paint()};
let first=true;
const size=()=>{const r=box.getBoundingClientRect();if(!r.width)return;W=r.width;H=r.height;dpr=Math.min(2,devicePixelRatio||1);cv.width=W*dpr;cv.height=H*dpr;if(first){first=false;v=homeView();}clamp();draw()};
const pts=new Map();let moved=0,pinch=0;
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.offsetX,e.offsetY]);if(pts.size===1)moved=0;pinch=0;cancelAnimationFrame(anim)});
cv.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;const n=[e.offsetX,e.offsetY];if(pts.size===1){v.x-=(n[0]-p[0])/v.k;v.y-=(n[1]-p[1])/v.k;moved+=Math.abs(n[0]-p[0])+Math.abs(n[1]-p[1]);clamp();paint()}pts.set(e.pointerId,n);if(pts.size===2){moved=99;const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)zoomAt((a[0]+b[0])/2,(a[1]+b[1])/2,d/pinch);pinch=d}});
const up=e=>{if(!pts.delete(e.pointerId))return;pinch=0;if(e.type==='pointerup'&&moved<7)tap(e.offsetX,e.offsetY)};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>{e.preventDefault();zoomAt(e.offsetX,e.offsetY,Math.exp(-e.deltaY*(e.ctrlKey?.01:.0016)))},{passive:false});
cv.addEventListener('keydown',e=>{const d=60/v.k,m={ArrowLeft:[-d,0],ArrowRight:[d,0],ArrowUp:[0,-d],ArrowDown:[0,d]}[e.key];if(m){v.x+=m[0];v.y+=m[1];clamp();paint();e.preventDefault()}else if(e.key==='+'||e.key==='=')zoomAt(W/2,H/2,1.3);else if(e.key==='-')zoomAt(W/2,H/2,1/1.3)});
function tap(px,py){let b=null,bd=18;for(const s of T){if(v.k<(s.t===1?0:s.t===2?.2:.42)&&!(focus()?.stops.has(s.i)))continue;const[x,y]=scr(s.x,s.y),d=Math.hypot(x-px,y-py);if(d<bd){bd=d;b=s}}
 if(b){showStation(b.i);return}
 const[wx,wy]=inv(px,py);let be=null,m=9/v.k;E.forEach(e=>{const p=shape(e);for(let i=1;i<p.length;i++){const a=p[i-1],c=p[i],dx=c[0]-a[0],dy=c[1]-a[1],t=Math.max(0,Math.min(1,((wx-a[0])*dx+(wy-a[1])*dy)/(dx*dx+dy*dy||1))),d=Math.hypot(a[0]+t*dx-wx,a[1]+t*dy-wy);if(d<m){const l=L.find(l=>S.on[l.k]&&l.e.includes(e)&&open(l,e));if(l){m=d;be=l}}}});
 if(be){showLine(be.ix,false);return}
 if(S.station!=null||S.line!=null){S.station=S.line=null;render()}else if(S.tab==='countries'){cx.setTransform(1,0,0,1,0,0);const hit=COUNTRIES.find(c=>countryPath[c]&&cx.isPointInPath(countryPath[c],wx,wy));if(hit)showCountry(hit)}}
// ---------- content ----------
const STAT={Open:'#0a8f4a','Under construction':'#f07c00',Planned:'#8e24c9',Proposed:'#8e24c9',Invented:'#e2132f'};
const id2=(a,b)=>byName[a]+'_'+byName[b];
const LINKS=[
['Channel Tunnel','Open','London and Lille, trains since 1994',[['London','Lille']]],
['Øresund link','Open','Copenhagen and Malmö, since 2000',[['Copenhagen','Malmö']]],
['Koralm line','Open','Graz and Klagenfurt, since December 2025',[['Graz','Klagenfurt']]],
['Semmering tunnel','Under construction','Vienna and Graz, due 2030',[['Vienna','Graz']]],
['Rail Baltica','Under construction','Warsaw to Tallinn on standard-gauge track',[['Białystok','Kaunas'],['Kaunas','Riga'],['Riga','Pärnu'],['Pärnu','Tallinn']]],
['Fehmarnbelt tunnel','Under construction','Lübeck and Copenhagen. The road is due in 2031, with rail to follow',[['Copenhagen','Lübeck']]],
['Brenner Base Tunnel','Under construction','Innsbruck and Bolzano under the Alps, 2032 at the earliest',[['Innsbruck','Bolzano']]],
['Lyon to Turin','Under construction','A tunnel under Mont Cenis, forecast for 2033',[['Chambéry','Turin']]],
['Messina bridge','Planned','Mainland Italy and Sicily',[['Reggio Calabria','Messina']]],
['Gulf of Finland tunnel','Proposed','Helsinki and Tallinn, about 80 km',[['Helsinki','Tallinn']]],
['Gibraltar tunnel','Proposed','Spain and Morocco, so the line continues into Africa',[['Algeciras','Tangier']]],
['Irish Sea tunnel','Invented','Dublin and Holyhead, joining Ireland to everyone else',[['Dublin','Holyhead']]],
['Adriatic coast line','Invented','Rijeka to Patras through Split, Dubrovnik, Podgorica and Tirana',[['Rijeka','Zadar'],['Split','Dubrovnik'],['Dubrovnik','Podgorica'],['Tirana','Ioannina'],['Ioannina','Patras']]],
['Andorra tunnel','Invented','The first railway into Andorra, between Foix and Lleida',[['Foix','Andorra la Vella'],['Andorra la Vella',"La Seu d'Urgell"],["La Seu d'Urgell",'Lleida']]]
].map(([n,s,d,e])=>({n,s,d,p:e,e:e.map(q=>id2(...q))}));
const FLIGHTS=[['Madrid','Barcelona'],['London','Amsterdam'],['Paris','Milan'],['Berlin','Copenhagen'],['Vienna','Venice'],['Stockholm','Oslo'],['Madrid','Lisbon'],['Munich','Rome'],['Athens','Thessaloniki'],['Warsaw','Vilnius'],['Paris','Berlin'],['London','Edinburgh'],['Zurich','Berlin'],['Belgrade','Istanbul']];
const NEEDS=[
['borders','Trains should not stop at borders','Each country built its own railway outward from its capital, so tracks thin out near the frontier.'],
['gauge','The tracks have to match','Trains cannot simply run from Spain to France or Poland to Ukraine, because the rails are a different width apart.'],
['links','Seas and mountains need crossing','Islands, straits and the Alps split the continent.'],
['flights','Short flights need a better rival','Europe\'s big cities are close together, but the plane often still wins.'],
['nights','Long trips should happen overnight','Paris to Budapest takes most of a day, or one night asleep.'],
['local','Border towns need local trains','Millions live nearer to a foreign city than to their own capital.'],
['ticket','One ticket, in your own language','Dozens of operators sell separate tickets that do not protect a missed connection.']];
const lineRow=l=>`<button class="row" data-line="${l.ix}">${tag(l)}<span><b>${esc(l.n)}</b><small>${esc(nm(T[l.s[0]]))} to ${esc(nm(T[l.s.at(-1)]))}</small></span><span class="r">${l.cs.length>1?l.cs.length+' countries':esc(NAMES[l.cs[0]])}</span></button>`;
const live=l=>l.y<=S.year;
const stats=()=>{let km=0;E.forEach(e=>{if(L.some(l=>l.k!=='F'&&l.e.includes(e)&&open(l,e)))km+=e.k});const cs=new Set();L.filter(live).forEach(l=>l.s.forEach(s=>cs.add(T[s].c)));return{km:Math.round(km/100)*100,cs:COUNTRIES.filter(c=>cs.has(c)).length,n:L.filter(live).length}};
const P={
needs(){if(S.need)return needView();const s=stats();return`<h2>Built around what Europe needs</h2><p>Europe already has the trains. What it lacks is one railway: ${COUNTRIES.length} countries, five track widths and a sea in almost every direction.</p><div class="big"><div><b>${s.cs}</b>countries</div><div><b>${s.n}</b>lines</div><div><b>${s.km.toLocaleString('en')}</b>km of route</div></div>${NEEDS.map(n=>`<button class="row" data-need="${n[0]}"><span class="tag" style="background:var(--brand);min-width:12px;height:36px;padding:0"></span><span><b>${n[1]}</b><small>${n[2]}</small></span></button>`).join('')}<p class="soft" style="margin-top:16px">United by Rail is an imagined network. Most of it follows real railway routes; new links are marked. Journey times are estimates.</p>`},
lines(){if(S.line!=null)return lineView();const q=S.q.toLowerCase();let h=`<h2>Lines</h2><label for="lq">Find a line, city or country</label><input type="search" id="lq" value="${esc(S.q)}" placeholder="Danube, Kraków, Portugal">`;for(const k of'XINBF'){const ls=L.filter(l=>l.k===k&&live(l)&&(!q||(l.i+' '+l.n+' '+(l.t||l.s).map(s=>T[s].n+' '+T[s].l).join(' ')+' '+l.cs.map(c=>NAMES[c]).join(' ')).toLowerCase().includes(q)));if(ls.length)h+=`<h3>${KIND[k]} <span class="soft">${ls.length}</span></h3><p class="soft">${KINDTEXT[k]}</p>${ls.map(lineRow).join('')}`}return h+(h.includes('class="row"')?'':'<p>No line matches that in '+S.year+'. Try a later year or another name.</p>')},
trip(){return tripView()},
countries(){if(S.country)return countryView();return`<h2>Everyone is in</h2><p>Each of the ${COUNTRIES.length} countries gets a place on the network, from Iceland to Azerbaijan.</p>${COUNTRIES.map(c=>{const n=T.filter(s=>s.c===c).length;return`<button class="row" data-country="${c}"><span class="tag" style="background:var(--brand)">${c}</span><span><b>${NAMES[c]}</b><small>${esc(nm(T[byName[CAPS[c]]]))}${n>1?`, ${n} stations`:''}</small></span><span class="r">${joinYear(c)}</span></button>`}).join('')}`}};
const joins={};function joinYear(c){return joins[c]??=Math.min(...L.flatMap(l=>l.e.filter(e=>T[e.a].c===c||T[e.b].c===c).map(e=>Math.max(l.y,e.y))))}
const back='<button class="back" data-back>Back</button>';
function needView(){const n=NEEDS.find(n=>n[0]===S.need);let h=back+`<h2>${n[1]}</h2><p>${n[2]}</p>`;
 if(n[0]==='borders'){const ce=E.filter(e=>T[e.a].c!==T[e.b].c&&L.some(l=>l.k!=='F'&&l.k!=='N'&&l.e.includes(e)&&open(l,e))),nw=ce.filter(e=>e.n);const top=L.filter(l=>l.k==='X'&&live(l)).sort((a,b)=>b.cs.length-a.cs.length).slice(0,6);h+=`<div class="big"><div><b>${ce.length}</b>links across a border</div><div><b>${nw.length}</b>need new track</div></div><p>One control system and drivers cleared for both sides mean no engine change and no wait. On the map, red links need track that isn't there today.</p><h3>Lines that cross the most countries</h3>${top.map(lineRow).join('')}<h3>New links</h3>${nw.map(e=>`<button class="row" data-edge="${e.i}"><span class="tag" style="background:#c5102a">New</span><span>${esc(nm(T[e.a]))} to ${esc(nm(T[e.b]))}</span><span class="r">${e.k} km</span></button>`).join('')}`}
 if(n[0]==='gauge')h+=`<p>Most of Europe uses rails 1,435 mm apart. Spain and Portugal, Ireland, Finland, and the countries once tied to the Russian or Soviet railways do not.</p><h3>The fix</h3><p><b>Express lines use 1,435 mm everywhere.</b> Spain's high-speed lines already do, and Rail Baltica is being built that way.</p><p><b>Other lines keep their old track.</b> Trains with adjustable wheels roll slowly through a changer, marked with yellow dots, while everyone stays in their seat.</p>`;
 if(n[0]==='links')h+=`<p>${LINKS.length} crossings hold the network together. Some are open, some are being dug, and some are ours.</p>${LINKS.map((q,i)=>`<button class="row" data-link="${i}"><span class="tag" style="background:${STAT[q.s]==='#f07c00'?'#b85800':STAT[q.s]};min-width:12px;height:36px;padding:0"></span><span><b>${q.n}</b><small>${q.d}</small></span><span class="r">${q.s==='Under construction'?'Being built':q.s}</span></button>`).join('')}`;
 if(n[0]==='flights'){const rs=FLIGHTS.map(([a,b])=>{const A=byName[a],B=byName[b],m=search(A).best[B];return{a,b,A,B,m,f:fly(A,B)}}).sort((x,y)=>(x.m-x.f)-(y.m-y.f)),mx=Math.max(...rs.map(r=>Math.max(r.f,r.m<1e9?r.m:0))),w=rs.filter(r=>r.m<=r.f).length;h+=`<div class="big"><div><b>${w} of ${rs.length}</b>are as quick or quicker by train in ${S.year}</div></div><p class="soft">City centre to city centre. Flights are estimated at 700 km/h plus 3 hours for getting to the airport, security, boarding and getting into town.</p>${rs.map(r=>`<button class="row" data-pair="${r.a}|${r.b}" style="display:block"><b>${esc(nm(T[r.A]))} to ${esc(nm(T[r.B]))}</b><span class="bar" style="display:block">Train ${r.m<1e9?hm(r.m):'not linked yet'}<i style="width:${r.m<1e9?r.m/mx*100:0}%;background:#e2132f"></i></span><span class="bar" style="display:block">Plane ${hm(r.f)}<i style="width:${r.f/mx*100}%;background:var(--ic)"></i></span></button>`).join('')}`}
 if(n[0]==='nights')h+=`<p>Leave after dinner, arrive for breakfast. Seats, couchettes and private cabins, on lines named after constellations.</p>${L.filter(l=>l.k==='N'&&live(l)).map(lineRow).join('')}`;
 if(n[0]==='local')h+=`<p>Borderland lines are short, cheap and hourly. They follow valleys, lakes and twin towns instead of flags.</p>${L.filter(l=>l.k==='B'&&live(l)).map(lineRow).join('')}`;
 if(n[0]==='ticket')h+=`<p><b>One ticket for the whole trip.</b> Every train, night cabin and ferry is on it.</p><p><b>Miss a connection and the next train is yours.</b> No new ticket, whoever caused the delay.</p><p><b>Your own language.</b> Stations show the local name first, and tickets use the one you read.</p><div class="acts"><button class="act main" data-local>${S.local?'Show English names on the map':'Show local names on the map'}</button></div><p>Try it with a trip through several alphabets:</p><button class="row" data-pair="Athens|Tbilisi"><span class="tag" style="background:var(--brand)">Trip</span><span>${esc(nm(T[byName.Athens]))} to ${esc(nm(T[byName.Tbilisi]))}</span></button>`;return h}
function stopList(l,seq,reg){const t=l.t;let m=0;const o=[];seq.forEach((s,i)=>{if(i){const e=ek[seq[i-1]+'_'+s];m+=legMin(l,e)}if(!t||t.includes(s)||!i||i===seq.length-1)o.push([s,m])});return`<ul class="stops" style="--c:${colour(l)}">${o.map(([s,m],i)=>`<li><button data-station="${s}"><span>${esc(nm(T[s]))}</span><small>${i?hm(m):''}</small></button></li>`).join('')}</ul>`}
function lineView(){const l=L[S.line];const later=[...new Set(l.e.map(e=>e.y).filter(y=>y>l.y))];const m=l.e.reduce((a,e)=>a+legMin(l,e),0),km=l.e.reduce((a,e)=>a+e.k,0);const news=l.e.filter(e=>e.n);
 return back+`<h2 style="display:flex;gap:10px;align-items:center">${tag(l)}${esc(l.n)}</h2><p>${KIND[l.k]} line. ${KINDTEXT[l.k]}. Opens ${l.y}${later.length?`, complete in ${Math.max(...later)}`:''}.</p><div class="big"><div><b>${hm(m)}</b>end to end</div><div><b>${km.toLocaleString('en')}</b>km</div><div><b>${l.cs.length}</b>${l.cs.length>1?'countries':'country'}</div></div>${news.length&&l.k!=='F'?`<p class="soft">Needs new track: ${news.map(e=>esc(nm(T[e.a])+' to '+nm(T[e.b]))).join(', ')}.</p>`:''}${stopList(l,l.s)}`}
function legsHtml(legs){return legs.map(g=>{const l=L[g.l];return`<div class="leg"><h3>${tag(l)}<span>${esc(l.n)}, ${hm(legTime(g))}</span></h3>${stopList(l,g.s)}</div>`}).join('')}
function tripView(){const t=S.trip;let h=`<h2>Plan a trip</h2><label for="from">From</label><input list="stations" id="from" value="${esc(S.from)}" autocomplete="off"><label for="to">To</label><input list="stations" id="to" value="${esc(S.to)}" autocomplete="off"><div class="acts" style="margin-top:0"><button class="act main" id="go">Find trains</button><button class="act" id="swap">Swap</button></div>`;
 if(S.err)return h+`<p>${esc(S.err)}</p>`;if(!t)return h;if(!t.legs&&!t.night)return h+`<p>These two aren't linked yet in ${S.year}. Move the year forward to see when they are.</p>`;
 const f=fly(t.a,t.b),nt=t.night;if(t.legs&&nt)h+=`<div class="acts"><button class="act ${S.useNight?'':'main'}" data-night="0">By day, ${hm(t.m)}</button><button class="act ${S.useNight?'main':''}" data-night="1">Overnight on ${L[nt.legs.find(g=>L[g.l].k==='N').l].i}</button></div>`;
 const night=(S.useNight||!t.legs)&&nt,legs=night?nt.legs:t.legs;const cs=new Set(legs.flatMap(g=>g.s.map(s=>T[s].c)));
 h+=`<div class="big"><div><b>${hm(night?nt.m+nt.day:t.m)}</b>${night?'in total, '+hm(nt.m)+' of it in bed':'on the way'}</div><div><b>${legs.length-1}</b>${legs.length===2?'change':'changes'}</div><div><b>${cs.size}</b>${cs.size>1?'countries':'country'}</div></div>`;
 if(!night&&dist(t.a,t.b)>250){const mx=Math.max(f,t.m);h+=`<div class="bar">Train ${hm(t.m)}<i style="width:${t.m/mx*100}%;background:#e2132f"></i></div><div class="bar">Plane, door to door about ${hm(f)}<i style="width:${f/mx*100}%;background:var(--ic)"></i></div>`}
 return h+legsHtml(legs)}
function countryView(){const c=S.country,ss=T.filter(s=>s.c===c),ls=L.filter(l=>live(l)&&(l.t||l.s).some(s=>T[s].c===c)),g=gauge(c);const nb=new Set();L.filter(live).forEach(l=>l.e.forEach(e=>{if(!open(l,e))return;const a=T[e.a].c,b=T[e.b].c;if(a===c&&b!==c)nb.add(b);if(b===c&&a!==c)nb.add(a)}));
 const note={IS:'Iceland has no railway today. A new ring line meets the North Atlantic ferry at Seyðisfjörður.',MT:'Malta joins by ferry from Sicily, on the same ticket.',CY:'Cyprus joins by ferry from Rhodes and Mersin, with a new line inland to Nicosia.',AD:'Andorra gets its first railway, by tunnel from Foix.',LI:'A fast link between Zurich and Innsbruck stops at Vaduz.',VA:'The Vatican already has a station, and here it gets regular trains.',SM:'San Marino gets its mountain railway to Rimini back.',RU:'Russia joins last. Its lines assume peace and an agreement with its neighbours.',BY:'Belarus joins last. Its lines assume an agreement with its neighbours.',UA:'Ukraine gets standard-gauge express lines to Kyiv and Kharkiv, tying it to Poland and Germany.',XK:'Pristina sits on the Bosna express between Sarajevo and Skopje.',IE:'Ireland joins by ferry first, then by tunnel in 2050.',AL:'Tirana goes from no international passenger trains to a stop on the Adriatic express.'}[c];
 return back+`<h2>${NAMES[c]}</h2><p>${note||`Joins the network in ${joinYear(c)}.`}</p><div class="big"><div><b>${ss.length}</b>${ss.length>1?'stations':'station'}</div><div><b>${ls.length}</b>${ls.length===1?'line':'lines'}</div><div><b>${nb.size}</b>direct ${nb.size===1?'neighbour':'neighbours'}</div></div><p class="soft">${g?`Main track gauge today: ${g.toLocaleString('en')} mm${g===1435?', the European standard':''}.`:'No national railway today.'}${nb.size?` Linked to ${[...nb].map(n=>NAMES[n]).sort().join(', ')}.`:''}</p>${ls.length?'':`<p>No lines yet in ${S.year}.</p>`}${ls.map(lineRow).join('')}`}
function stationView(){const s=T[S.station],r=search(s.i);const caps=Object.values(CAPS).map(n=>byName[n]).filter(i=>i!==s.i&&r.best[i]<1e9).sort((a,b)=>r.best[a]-r.best[b]).slice(0,8);const ls=s.lines.map(i=>L[i]).filter(live);
 return back+`<h2>${esc(nm(s))}</h2><p>${s.l?esc(S.local?s.n:s.l)+', ':''}${NAMES[s.c]}</p><div class="acts"><button class="act main" data-setfrom>Trip from here</button><button class="act" data-setto>Trip to here</button></div><h3>Lines</h3>${ls.map(lineRow).join('')||`<p>Not open yet in ${S.year}.</p>`}${caps.length?`<h3>Nearest capitals</h3>${caps.map(i=>`<button class="row" data-pair="${esc(s.n)}|${esc(T[i].n)}"><span class="tag" style="background:var(--brand)">${T[i].c}</span><span>${esc(nm(T[i]))}</span><span class="r">${hm(r.best[i])}</span></button>`).join('')}`:''}`}
// ---------- interface ----------
function render(keep){const p=$('panel'),y=p.scrollTop;p.innerHTML=S.station!=null?stationView():P[S.tab]();p.scrollTop=keep?y:0;
 document.querySelectorAll('[role=tab]').forEach(b=>b.setAttribute('aria-selected',b.dataset.t===S.tab));
 $('layers').innerHTML=Object.keys(KIND).map(k=>`<button data-layer="${k}" aria-pressed="${!!S.on[k]}"><i style="background:${k==='X'?'linear-gradient(90deg,#e2132f 33%,#f07c00 33% 66%,#0a8f4a 66%)':k==='F'?'repeating-linear-gradient(90deg,var(--link) 0 5px,transparent 5px 8px)':`var(${kindVar[k]})`}"></i>${KIND[k]}</button>`).join('')+`<button data-layer="local" aria-pressed="${S.local}">Local names</button>`;
 const key=$('key'),n=need();key.hidden=!['gauge','links'].includes(n)||S.station!=null;if(n==='gauge')key.innerHTML=[[1435,'1,435 mm, standard'],[1668,'1,668 mm'],[1600,'1,600 mm'],[1524,'1,524 mm'],[1520,'1,520 mm'],[0,'No railway']].map(([g,t])=>`<div><i style="background:${GCOL[g]}"></i>${t}</div>`).join('');if(n==='links')key.innerHTML=[['Open','Open'],['Under construction','Being built'],['Planned','Planned or proposed'],['Invented','Invented here']].map(([s,t])=>`<div><i style="background:${STAT[s]}"></i>${t}</div>`).join('');
 $('year').value=S.year;$('yout').textContent=S.year;paint();snap()}
function showLine(i,f=true){S.station=null;S.tab='lines';S.line=i;S.on[L[i].k]=1;render();if(f)fit(L[i].s)}
function showStation(i){S.station=i;render()}
function showCountry(c){S.station=null;S.tab='countries';S.country=c;render();const ids=T.filter(s=>s.c===c).map(s=>s.i);fit(ids,1.1)}
const find=q=>{q=q.trim().toLowerCase();const plain=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');const z=plain(q);if(!z)return null;return(T.find(s=>plain(s.n)===z||plain(s.l)===z)||T.find(s=>plain(s.n).startsWith(z)||s.l.split(' / ').some(l=>plain(l).startsWith(z)))||null)};
function doTrip(f=true){const a=find(S.from),b=find(S.to);S.err=!a?`No station called "${S.from}". Pick one from the list.`:!b?`No station called "${S.to}". Pick one from the list.`:a===b?'Pick two different stations.':'';S.trip=S.err?null:plan(a.i,b.i);S.useNight=false;if(S.trip&&!S.err){S.from=a.n;S.to=b.n;if(f)fit([a.i,b.i,...(S.trip.legs||[]).flatMap(g=>g.s)])}render()}
const goTrip=(a,b)=>{S.station=null;S.tab='trip';S.from=a;S.to=b;doTrip()};
document.querySelector('nav').addEventListener('click',e=>{const t=e.target.closest('[data-t]');if(!t)return;S.station=null;if(S.tab===t.dataset.t)S.need=S.line=S.country=null;S.tab=t.dataset.t;if(S.tab==='trip'&&!S.trip)doTrip();else render()});
$('panel').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if('back'in d){if(S.station!=null)S.station=null;else if(S.tab==='needs')S.need=null;else if(S.tab==='lines')S.line=null;else S.country=null;render()}
 else if(d.line)showLine(+d.line);else if(d.station)showStation(+d.station);else if(d.country)showCountry(d.country);
 else if(d.need){S.need=d.need;render();home()}
 else if(d.edge){const x=E[d.edge];fit([x.a,x.b],.9)}else if(d.link){fit(LINKS[d.link].p.flat().map(n=>byName[n]),.9)}
 else if(d.pair)goTrip(...d.pair.split('|'));else if('local'in d)setLocal();
 else if(d.night){S.useNight=d.night==='1';render(true);const g=S.useNight?S.trip.night.legs:S.trip.legs;fit(g.flatMap(q=>q.s))}
 else if('setfrom'in d){const n=T[S.station].n;goTrip(n,S.to===n?S.from:S.to)}else if('setto'in d){const n=T[S.station].n;goTrip(S.from===n?S.to:S.from,n)}
 else if(b.id==='go')doTrip();else if(b.id==='swap'){[S.from,S.to]=[S.to,S.from];doTrip()}});
$('panel').addEventListener('input',e=>{if(e.target.id==='lq'){S.q=e.target.value;const p=e.target.selectionStart;render(true);const n=$('lq');n.focus();try{n.setSelectionRange(p,p)}catch{}}if(e.target.id==='from'||e.target.id==='to'){S[e.target.id]=e.target.value;snap()}});
$('panel').addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.target.id==='from'||e.target.id==='to')){e.preventDefault();doTrip()}});
const setLocal=()=>{S.local=!S.local;store.set('local',S.local?'1':'0');render(true)};
$('layers').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.layer==='local')setLocal();else{S.on[b.dataset.layer]=S.on[b.dataset.layer]?0:1;render(true)}});
$('year').addEventListener('input',e=>{S.year=+e.target.value;if(S.trip){const n=S.useNight;S.trip=plan(S.trip.a,S.trip.b);S.useNight=n&&!!S.trip.night}if(S.line!=null&&L[S.line].y>S.year)S.line=null;render(true)});
$('zin').onclick=()=>zoomAt(W/2,H/2,1.5);$('zout').onclick=()=>zoomAt(W/2,H/2,1/1.5);$('zall').onclick=home;
$('stations').innerHTML=[...T].sort((a,b)=>a.n.localeCompare(b.n)).map(s=>`<option value="${esc(s.n)}">${esc((s.l?s.l+', ':'')+NAMES[s.c])}</option>`).join('');
function snap(){window.claude?.hot?.snapshot?.(()=>({...S,trip:null,v}))}
function start(d){if(d&&d.tab){const{v:vv,...r}=d;Object.assign(S,r);if(vv){v=vv;first=false}}readColours();size();if(S.tab==='trip')doTrip(false);else render()}
new ResizeObserver(size).observe(box);
const recolour=()=>{readColours();paint()};new MutationObserver(recolour).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});matchMedia('(prefers-color-scheme:dark)').addEventListener('change',recolour);
document.fonts?.ready.then(paint);
readColours();if(window.claude?.hot?.ready)window.claude.hot.ready(start);else start(window.claude?.hot?.data);
window.UBR={S,T,L,E,plan,byName,search};
}
