{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const NAMES={AL:'Albania',AD:'Andorra',AM:'Armenia',AT:'Austria',AZ:'Azerbaijan',BY:'Belarus',BE:'Belgium',BA:'Bosnia and Herzegovina',BG:'Bulgaria',HR:'Croatia',CY:'Cyprus',CZ:'Czechia',DK:'Denmark',EE:'Estonia',FI:'Finland',FR:'France',GE:'Georgia',DE:'Germany',GR:'Greece',HU:'Hungary',IS:'Iceland',IE:'Ireland',IT:'Italy',XK:'Kosovo',LV:'Latvia',LI:'Liechtenstein',LT:'Lithuania',LU:'Luxembourg',MT:'Malta',MD:'Moldova',MC:'Monaco',ME:'Montenegro',NL:'Netherlands',MK:'North Macedonia',NO:'Norway',PL:'Poland',PT:'Portugal',RO:'Romania',RU:'Russia',SM:'San Marino',RS:'Serbia',SK:'Slovakia',SI:'Slovenia',ES:'Spain',SE:'Sweden',CH:'Switzerland',TR:'Türkiye',UA:'Ukraine',GB:'United Kingdom',VA:'Vatican City'};
const ZONE={GB:'Europe/London',IE:'Europe/Dublin',PT:'Europe/Lisbon',FO:'Atlantic/Faroe',IS:'Atlantic/Reykjavik',MA:'Africa/Casablanca',FI:'Europe/Helsinki',EE:'Europe/Tallinn',LV:'Europe/Riga',LT:'Europe/Vilnius',BG:'Europe/Sofia',RO:'Europe/Bucharest',GR:'Europe/Athens',CY:'Asia/Nicosia',MD:'Europe/Chisinau',UA:'Europe/Kiev',TR:'Europe/Istanbul',BY:'Europe/Minsk',RU:'Europe/Moscow',GE:'Asia/Tbilisi',AM:'Asia/Yerevan',AZ:'Asia/Baku'};
// a line about each country whose local lines are not in yet
const NOTE={IS:'Iceland has no railway today. A new ring line meets the North Atlantic ferry at Seyðisfjörður.',MT:'Malta joins by ferry from Sicily, on the same ticket.',CY:'Cyprus joins by ferry from Rhodes and Mersin, with a new line inland to Nicosia.',AD:'Andorra gets its first railway, by tunnel from Foix.',LI:'A fast link between Zurich and Innsbruck stops at Vaduz.',VA:'The Vatican already has a station, and here it gets regular trains.',SM:'San Marino gets its mountain railway to Rimini back.',RU:'Russia joins last. Its lines assume peace and an agreement with its neighbours.',BY:'Belarus joins last. Its lines assume an agreement with its neighbours.',UA:'Ukraine gets standard-gauge express lines to Kyiv and Kharkiv, tying it to Poland and Germany.',XK:'Pristina sits on the Bosna express between Sarajevo and Skopje.',IE:'Ireland joins by ferry first, then by tunnel in 2050.',AL:'Tirana goes from no international passenger trains to a stop on the Adriatic express.'};
// ---------- network ----------
const T=ST.map((s,i)=>({i,n:s[0],l:s[1],c:s[2],x:s[3],y:s[4],t:s[5],lines:[]})),byName=Object.fromEntries(T.map(s=>[s.n,s.i]).reverse());
const E=TR.map((e,i)=>{const p=[];let x=0,y=0;for(let j=0;j<e.p.length;j+=2){x+=e.p[j];y+=e.p[j+1];p.push([x,y])}return{...e,i,p,lines:new Set()}}),ek={};E.forEach(e=>{ek[e.a+'_'+e.b]=ek[e.b+'_'+e.a]=e});
const L=LN.map((l,ix)=>{const o={...l,ix,k:l.k||l.i[0],e:[]};for(let j=1;j<l.s.length;j++){const e=ek[l.s[j-1]+'_'+l.s[j]];o.e.push(e);e.lines.add(ix)}(l.t||l.s).forEach(s=>T[s].lines.includes(ix)||T[s].lines.push(ix));return o});
const SPEED={X:180,I:110,N:120,B:75,F:42},legMin=(l,e)=>l.v?e.k/l.v*60:(l.k==='X'?Math.min(e.k,e.g*1.12):l.k==='F'?e.k:Math.min(e.k,e.g*1.6))/SPEED[l.k]*60;
const now=new Date(),off=z=>{try{const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:z,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).formatToParts(now).map(x=>[x.type,x.value]));return Math.round((Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute)-Math.floor(now/6e4)*6e4)/6e4)}catch{return 60}};
const base=off('Europe/Brussels'),OFF={};for(const c in ZONE)OFF[c]=off(ZONE[c])-base;const KGD=off('Europe/Kaliningrad')-base;const zone=s=>s.n==='Kaliningrad'?KGD:OFF[s.c]||0;
const TT=makeTimetable(T,L,()=>true,legMin);let N0;const net=()=>N0??=TT.build(2050,zone,OFFSETS);
const pad=n=>String(n).padStart(2,'0'),at=(m,s)=>{m=TT.mod(Math.round(m+zone(T[s])),1440);return pad(Math.floor(m/60))+':'+pad(m%60)},hm=m=>{m=Math.round(m);return m>=60?Math.floor(m/60)+' h'+(m%60?' '+m%60+' min':''):m+' min'};
const clock=()=>{const d=new Date();return TT.mod(d.getUTCHours()*60+d.getUTCMinutes()+base,1440)};
// ---------- choosing a country ----------
const box=c=>{const n=(LAND[c]||'').match(/-?\d+/g)||[];let a=1e9,b=1e9,x=-1e9,y=-1e9;for(let i=0;i<n.length;i+=2){a=Math.min(a,+n[i]);x=Math.max(x,+n[i]);b=Math.min(b,+n[i+1]);y=Math.max(y,+n[i+1])}return[a,b,x-a,y-b]};
const list=Object.keys(NAMES).sort((a,b)=>!!DEPTH[b]-!!DEPTH[a]||NAMES[a].localeCompare(NAMES[b])),tiny={VA:1,MC:1,SM:1};
$('grid').innerHTML=list.map(c=>{const[a,b,w,h]=box(c),dot=tiny[c]||!(w>0);return`<button data-c="${c}" class="${DEPTH[c]?'deep':''}"><svg viewBox="${dot?'0 0 90 90':`${a} ${b} ${Math.max(1,w)} ${Math.max(1,h)}`}" aria-hidden="true"><path d="${dot?'M38 45a7 7 0 1 0 14 0a7 7 0 1 0-14 0Z':LAND[c]}"/></svg>${esc(NAMES[c])}</button>`}).join('');
$('grid').insertAdjacentHTML('beforebegin','<p id="note"><i></i>Local lines and towns added. More countries are on the way.</p>');
SITE.bar('Country by country','United by Rail, one country at a time','country/');$('brand').onclick=()=>{location.hash=''};
$('q').addEventListener('input',e=>{const q=e.target.value.trim().toLowerCase();document.querySelectorAll('#grid button').forEach(b=>b.hidden=!NAMES[b.dataset.c].toLowerCase().includes(q))});
$('q').addEventListener('keydown',e=>{if(e.key==='Enter'){const b=[...document.querySelectorAll('#grid button')].find(b=>!b.hidden);if(b)location.hash=b.dataset.c}});
$('grid').addEventListener('click',e=>{const b=e.target.closest('button');if(b)location.hash=b.dataset.c});$('all').onclick=()=>{location.hash=''};
// ---------- one country ----------
let C=null,shape=null,parts=[],exits=[],inC=[],sel=null,W=0,H=0,dpr=1,v={x:0,y:0,k:1},kmin=.1,raf=0;const cv=$('map'),cx=cv.getContext('2d'),col={},probe=document.createElement('span');probe.hidden=true;document.body.append(probe);
const colours=()=>{for(const n of['hs','ground','land','line','local','hot','ink','soft']){probe.style.color=`var(--${n})`;col[n]=getComputedStyle(probe).color}};
const local=l=>l.k==='R'||l.k==='B',other=(e)=>T[e.a].c===C?e.b:e.a;
async function openCountry(c){C=c;sel=null;$('pick').hidden=true;$('one').hidden=false;document.title=NAMES[c]+' by rail';scrollTo(0,0);let d=LAND[c]||'';try{const r=await fetch('shapes/'+c+'.txt');if(r.ok)d=await r.text()}catch{}if(C!==c)return;shape=new Path2D(d);
 inC=T.filter(s=>s.c===c);const its=new Set(inC.map(s=>s.i)),mine=l=>l.k!=='N'&&l.k!=='F';
 cx.setTransform(1,0,0,1,0,0);parts=[];exits=[];
 for(const e of E){const a=its.has(e.a),b=its.has(e.b),ls=[...e.lines].map(i=>L[i]).filter(mine);if(!ls.length||!a&&!b)continue;const loc=ls.every(local);if(a&&b){parts.push({e,p:e.p,loc,ls});continue}
  // a line that leaves the country: draw it to the border
  const p=a?e.p:[...e.p].reverse(),o=T[a?e.b:e.a],own=o.i>=0&&DEPTH[c]&&ls.some(l=>l.c===c);if(own){parts.push({e,p,loc,ls});continue}
  const q=[p[0]];let n=0;for(let i=1;i<p.length;i++){const u=p[i-1],w=p[i],st=Math.max(1,Math.ceil(Math.hypot(w[0]-u[0],w[1]-u[1])/4));let out=false;for(let z=1;z<=st;z++){const x=u[0]+(w[0]-u[0])*z/st,y=u[1]+(w[1]-u[1])*z/st;n++;if(n>2&&!cx.isPointInPath(shape,x,y)){q.push([x,y]);out=true;break}}if(out)break;q.push(w)}
  parts.push({e,p:q,loc,ls});exits.push({x:q.at(-1)[0],y:q.at(-1)[1],s:o,loc})}
 if(DEPTH[c]){const more=new Set(L.filter(l=>l.c===c).flatMap(l=>l.s));for(const i of more)if(!its.has(i))inC.push(T[i])}
 size();fit();panel()}
function fit(){let[a,b,w,h]=box(C);if(tiny[C]||!(w>0)){const s=inC[0];a=s.x-14;b=s.y-14;w=h=28}else if(['FR','ES','PT','NO','RU'].includes(C)||w>3000){const xs=inC.map(s=>s.x),ys=inC.map(s=>s.y);a=Math.min(...xs)-60;b=Math.min(...ys)-60;w=Math.max(...xs)+60-a;h=Math.max(...ys)+60-b}const k=Math.min((W-(W>600?120:40))/w,(H-(H>500?90:40))/h,12);v={x:a+w/2,y:b+h/2,k};kmin=k*.6;draw()}
const scr=(x,y)=>[(x-v.x)*v.k+W/2,(y-v.y)*v.k+H/2],paint=()=>{if(!raf)raf=requestAnimationFrame(draw)};
const trace=p=>p.forEach((q,i)=>i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]));
const route=()=>!sel?[]:sel.legs?sel.legs.map(g=>[L[g.l],g.s]):sel.line!=null?[[L[sel.line],L[sel.line].s]]:[];
function draw(){raf=0;if(!shape)return;const k=v.k,rt=route();cx.setTransform(dpr,0,0,dpr,0,0);cx.fillStyle=col.ground;cx.fillRect(0,0,W,H);cx.setTransform(dpr*k,0,0,dpr*k,dpr*(W/2-v.x*k),dpr*(H/2-v.y*k));cx.fillStyle=col.land;cx.fill(shape);cx.lineJoin=cx.lineCap='round';
 cx.globalAlpha=rt.length?.3:1;for(const loc of[true,false]){cx.strokeStyle=loc?col.local:col.hs;cx.lineWidth=(loc?1.8:3)/k;cx.beginPath();parts.forEach(p=>p.loc===loc&&trace(p.p));cx.stroke()}cx.globalAlpha=1;
 const hot=new Set();if(rt.length){cx.strokeStyle=col.hot;cx.lineWidth=4.5/k;cx.beginPath();for(const[,s]of rt)for(let i=1;i<s.length;i++){const e=ek[s[i-1]+'_'+s[i]],p=parts.find(q=>q.e===e);if(p){trace(p.p);hot.add(s[i-1]);hot.add(s[i])}else if(sel.legs){trace(e.p);hot.add(s[i-1]);hot.add(s[i])}}cx.stroke()}
 cx.setTransform(dpr,0,0,dpr,0,0);const boxes=[];const put=(t,x,y,r,f,c,big)=>{cx.font=f;const w=cx.measureText(t).width,h=15;for(const over of big?[0,1]:[0])for(const[a,b]of[[x+r+4,y],[x-r-4-w,y],[x-w/2,y-r-10],[x-w/2,y+r+10],[x+r-1,y-r-9],[x+r-1,y+r+9],[x-r+1-w,y-r-9],[x-r+1-w,y+r+9]]){const q=[a-2,b-h/2,a+w+2,b+h/2];if(q[0]<2||q[2]>W-2||boxes.some(o=>!(over&&o.dot)&&q[0]<o[2]&&q[2]>o[0]&&q[1]<o[3]&&q[3]>o[1]))continue;boxes.push(q);cx.lineWidth=4;cx.strokeStyle=col.land;cx.strokeText(t,a,b);cx.fillStyle=c;cx.fillText(t,a,b);return}};cx.textBaseline='middle';
 const pts=[...inC,...(sel?.legs?[...hot].map(i=>T[i]).filter(s=>!inC.includes(s)):[])].sort((a,b)=>(hot.has(b.i)-hot.has(a.i))||a.t-b.t);const seen=[];
 const small=W<600&&k<kmin*3&&inC.length>40; // on a phone, small towns wait until you zoom in
 for(const s of pts){if(small&&s.t>3&&!hot.has(s.i)&&sel?.st!==s.i)continue;const[x,y]=scr(s.x,s.y);if(x<-9||y<-9||x>W+9||y>H+9)continue;const on=!rt.length||hot.has(s.i),r=s.t<3?5:s.t===3?4:3;cx.globalAlpha=on?1:.35;cx.beginPath();cx.arc(x,y,r,0,7);cx.fillStyle=col.land;cx.fill();cx.lineWidth=2;cx.strokeStyle=sel?.st===s.i?col.hot:col.ink;cx.stroke();boxes.push(Object.assign([x-r,y-r,x+r,y+r],{dot:s.t>2}));if(on)seen.push([s,x,y,r])}
 cx.globalAlpha=1;for(const[s,x,y,r]of seen)put(s.n,x,y,r,`${s.t<4?600:500} ${s.t<3?16:s.t===3?14.5:13}px "IBM Plex Sans",sans-serif`,col.ink,s.t<3);
 if(!rt.length){const done=new Set();for(const e of exits){if(done.has(e.s.i)||inC.includes(e.s))continue;done.add(e.s.i);const[x,y]=scr(e.x,e.y);put('to '+e.s.n,x,y,2,'500 13px "IBM Plex Sans",sans-serif',col.soft)}}}
const size=()=>{const r=$('box').getBoundingClientRect();if(!r.width)return;W=r.width;H=r.height;dpr=Math.min(2,devicePixelRatio||1);cv.width=W*dpr;cv.height=H*dpr};
const zoom=(px,py,f)=>{const a=(px-W/2)/v.k+v.x,b=(py-H/2)/v.k+v.y;v.k=Math.max(kmin,Math.min(20,v.k*f));v.x=a-(px-W/2)/v.k;v.y=b-(py-H/2)/v.k;paint()};
// ---------- panel ----------
const lineRow=l=>`<button class="row" data-line="${l.ix}"><span><b>${esc(l.n)}</b><small>${esc(T[l.s[0]].n)} to ${esc(T[l.s.at(-1)].n)}</small></span></button>`;
const back='<button class="text" data-back>Back</button>';
function panel(){const D=DEPTH[C],p=$('panel');let h='';
 if(!sel){const nat=L.filter(l=>l.k!=='R'&&(l.t||l.s).some(s=>T[s].c===C)),mine=L.filter(l=>l.c===C&&l.k==='R'),n=inC.filter(s=>s.c===C).length;
  h=`<h2>${NAMES[C]}</h2><p>${D?esc(D.intro):`${NOTE[C]?NOTE[C]+' ':''}Local lines are still to come.`}</p>`;
  if(D)h+=`<h3>Trips worth taking</h3>${D.trips.map((t,i)=>`<button class="row" data-trip="${i}"><span><b>${esc(t[0])}</b><small>${esc(t[1])} to ${esc(t[2])}</small></span></button>`).join('')}<details><summary>Local lines</summary>${mine.map(lineRow).join('')}</details>`;
  h+=`<details${D?'':' open'}><summary>Lines across Europe</summary>${nat.map(lineRow).join('')}</details>`;if(D)h+=`<details><summary>Good to know</summary><ul class="facts">${D.facts.map(f=>`<li>${esc(f)}</li>`).join('')}</ul></details>`}
 else if(sel.line!=null){const l=L[sel.line],R=net().routes.find(r=>r.l===l.ix&&r.d===1);h=back+`<h2>${esc(l.n)}</h2><p class="soft">${l.k==='N'?'One train each night.':l.k==='F'?'Times of the first ship each day.':l.h===30?'A train every half hour, at these minutes past.':'A train every hour, at these minutes past.'}</p>`;
  const rows=R?R.st.map((s,i)=>{const t=R.trips.find(t=>TT.calls(t,i));if(!t)return'';const m=i<t.b?t.dep[i]:t.arr[i],x=TT.mod(Math.round(m),60);return`<li><button data-st="${s}"><span>${esc(T[s].n)}</span><b>${TT.hourly(l)?(l.h===30?[x%30,x%30+30]:[x]).map(z=>':'+pad(z)).join(' '):at(m,s)}</b></button></li>`}).join(''):'';h+=`<ul class="stops">${rows}</ul>`}
 else if(sel.legs){h=back+`<h2>${esc(sel.t[0])}</h2><p>${esc(sel.t[3])}</p>${sel.legs.map((g,i)=>`${i?`<p class="chg">${hm(g.dep-sel.legs[i-1].arr)} to change</p>`:''}<ul class="stops">${g.s.map((s,j)=>`<li><button data-st="${s}"><span>${esc(T[s].n)}</span><b>${at(j===g.s.length-1?g.arr:g.t.dep[g.i+j]+g.sh,s)}</b></button></li>`).join('')}</ul>`).join('')}<p class="soft">${hm(sel.legs.at(-1).arr-sel.legs[0].dep)} in all.</p>`}
 else{const s=T[sel.st],b=TT.board(net(),s.i,clock(),6);h=back+`<h2>${esc(s.n)}</h2><p>${s.l&&s.l!==s.n?esc(s.l)+', ':''}${at(clock(),s.i)}</p><h3>Next trains</h3>${b.map(q=>`<button class="row" data-line="${q.R.l}"><time>${at(q.d,s.i)}</time><span>${esc(T[q.R.st[q.t.b]].n)}</span></button>`).join('')}`}
 p.innerHTML=h;p.scrollTop=0;paint()}
function fitTo(ids){const xs=ids.map(i=>T[i].x),ys=ids.map(i=>T[i].y),a=Math.min(...xs),b=Math.min(...ys),w=Math.max(...xs)-a,h=Math.max(...ys)-b;v={x:a+w/2,y:b+h/2,k:Math.max(kmin,Math.min(8,(W-140)/(w||1),(H-110)/(h||1)))};paint()}
$('panel').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if('back'in d){sel=null;panel();fit()}else if(d.line){const l=L[d.line];sel={line:l.ix};panel();const ids=l.s.filter(s=>inC.some(q=>q.i===s));if(ids.length>1)fitTo(ids)}else if(d.st){sel={st:+d.st};panel()}
 else if(d.trip){const t=DEPTH[C].trips[d.trip],a=byName[t[1]],z=byName[t[2]],j=TT.journeys(net(),a,z,540-zone(T[a])+2880,6).sort((x,y)=>x.legs.length-y.legs.length||(x.arr-x.dep)-(y.arr-y.dep))[0];sel={t,legs:j.legs};panel();fitTo(j.legs.flatMap(g=>g.s))}});
const fingers=new Map();let moved=0,pinch=0;
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.offsetX,e.offsetY]);if(fingers.size===1)moved=0;pinch=0});
cv.addEventListener('pointermove',e=>{const p=fingers.get(e.pointerId);if(!p)return;const n=[e.offsetX,e.offsetY];if(fingers.size===1){v.x-=(n[0]-p[0])/v.k;v.y-=(n[1]-p[1])/v.k;moved+=Math.abs(n[0]-p[0])+Math.abs(n[1]-p[1]);paint()}fingers.set(e.pointerId,n);if(fingers.size===2){moved=99;const[a,b]=[...fingers.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)zoom((a[0]+b[0])/2,(a[1]+b[1])/2,d/pinch);pinch=d}});
const up=e=>{if(!fingers.delete(e.pointerId))return;pinch=0;if(e.type==='pointerup'&&moved<7){let s=null,m=20;for(const q of inC){const[x,y]=scr(q.x,q.y),d=Math.hypot(x-e.offsetX,y-e.offsetY);if(d<m){m=d;s=q}}if(s){sel={st:s.i};panel()}else if(sel){sel=null;panel()}}};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>{e.preventDefault();zoom(e.offsetX,e.offsetY,Math.exp(-e.deltaY*(e.ctrlKey?.01:.0016)))},{passive:false});
cv.addEventListener('keydown',e=>{const d=60/v.k,m={ArrowLeft:[-d,0],ArrowRight:[d,0],ArrowUp:[0,-d],ArrowDown:[0,d]}[e.key];if(m){v.x+=m[0];v.y+=m[1];paint();e.preventDefault()}else if(e.key==='+'||e.key==='=')zoom(W/2,H/2,1.3);else if(e.key==='-')zoom(W/2,H/2,.77)});
$('zin').onclick=()=>zoom(W/2,H/2,1.5);$('zout').onclick=()=>zoom(W/2,H/2,.67);
const go=()=>{const c=location.hash.slice(1).toUpperCase();if(NAMES[c])openCountry(c);else{C=null;$('one').hidden=true;$('pick').hidden=false;document.title='Country by country'}};
addEventListener('hashchange',go);new ResizeObserver(()=>{if(C){size();draw()}}).observe($('box'));matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>{colours();paint()});document.fonts?.ready.then(paint);colours();go();
window.CC={list,T,L,TT,net,DEPTH};
}
