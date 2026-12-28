// The travel games. Each one says how it starts, what counts, and what a computer player should aim for.
const{T,L,E,ek,TT,NAMES,the,COUNTRIES,CAPS,CAPST,JOIN,KIND,byName,byCountry,nm,esc,dist,dur,fmt,pick,shuffle,rng,gauge}=UBR;
const sid=n=>byName[n];
const AREAS={all:['All of Europe',null],west:['The west',['PT','ES','FR','BE','NL','LU','GB','IE','MC','AD','CH','DE']],north:['The north',['NO','SE','FI','DK','EE','LV','LT','IS']],middle:['The middle',['DE','PL','CZ','SK','AT','HU','CH','LI','SI']],south:['The south-east',['IT','SM','VA','MT','GR','AL','ME','HR','SI','BA','RS','XK','MK','BG','RO','TR','CY']]};
const inArea=(G,c)=>{const a=AREAS[G.area||'all'][1];return COUNTRIES.includes(c)&&(!a||a.includes(c))};
const joinList=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1);
// ---- bingo squares ----
const isle=new Set(['GB','IE','IS','MT','CY','FO']),micro=['AD','LI','MC','SM','VA'];
const on=(...n)=>s=>n.includes(T[s].n);
const SQ=[
['Stop in a tiny state',s=>micro.includes(T[s].c)],['Stop on Iberian wide track',s=>gauge(T[s].c)===1668],['Stop on eastern wide track',s=>gauge(T[s].c)===1520],
['Stop where no trains run today',s=>gauge(T[s].c)===0],['Reach an island',s=>isle.has(T[s].c)||['Palermo','Messina','Catania','Pozzallo','Olbia','Sassari','Cagliari','Bastia','Ajaccio','Palma','Heraklion','Rhodes'].includes(T[s].n)],
['Stop on the Danube',on('Ulm','Regensburg','Linz','Vienna','Bratislava','Budapest','Novi Sad','Belgrade','Vidin','Ruse','Galați','Izmail')],['Stop on the Rhine',on('Basel','Strasbourg','Karlsruhe','Mannheim','Cologne','Düsseldorf')],
['Stop where the sign is in Cyrillic',s=>['BG','RS','MK','UA','BY','RU'].includes(T[s].c)],['Stop in Greece or Cyprus',s=>['GR','CY'].includes(T[s].c)],['Stop north of 60°',s=>T[s].lat>60],['Stop south of 40°',s=>T[s].lat<40],
['Stop in a town under 20,000',s=>T[s].pop<20000],['Stop in a city over 2 million',s=>T[s].pop>2e6],['Stop where 8 lines meet',s=>T[s].lines.length>=8],['Stop where only one line calls',s=>T[s].lines.length===1],
['Stop in the Alps',on('Innsbruck','Bolzano','Brig','Chambéry','Grenoble','Villach','Lugano','Vaduz','Salzburg','Klagenfurt','Geneva')],['Stop in a Nordic capital',on('Oslo','Stockholm','Copenhagen','Helsinki','Reykjavík')],['Stop in a Baltic capital',on('Tallinn','Riga','Vilnius')],
['Three capitals',null,t=>t.st.filter(s=>CAPS[T[s].c]===T[s].n).length>=3],['Five capitals',null,t=>t.st.filter(s=>CAPS[T[s].c]===T[s].n).length>=5],['Five countries',null,t=>ctrs(t).length>=5],['Eight countries',null,t=>ctrs(t).length>=8],
['Sleep on a night train',null,(t,r)=>r&&r.k==='N'],['Cross the sea by ferry',null,(t,r)=>r&&r.k==='F'],['Ride a Borderland train',null,(t,r)=>r&&r.k==='B'],['800 km on one train',null,(t,r)=>r&&r.km>=800],['Cross a border in under an hour',null,(t,r)=>r&&r.arr-r.dep<60&&T[r.s[0]].c!==T[r.s.at(-1)].c],['Ride to the end of a line',null,(t,r)=>r&&[L[r.l].s[0],L[r.l].s.at(-1)].includes(r.s.at(-1))]];
const ctrs=t=>[...new Set(t.st.map(s=>T[s].c))].filter(c=>COUNTRIES.includes(c));
const LINES4=[...Array(4).keys()].flatMap(i=>[[0,1,2,3].map(j=>i*4+j),[0,1,2,3].map(j=>j*4+i)]).concat([[0,5,10,15],[3,6,9,12]]);
// ---- trading goods ----
const GOODS=[['Port wine','PT',40],['Saffron','ES',90],['Soap from Marseille','FR',25],['Chocolate','BE',35],['Tulip bulbs','NL',20],['Whisky','GB',60],['Smoked salmon','NO',50],['Amber','LT',70],['Crystal glass','CZ',55],['Cuckoo clocks','DE',80],['Cheese','CH',45],['Truffles','IT',100],['Paprika','HU',20],['Rose oil','BG',85],['Olives','GR',25],['Tea','TR',30],['Honey','UA',25],['Reindeer jumpers','FI',65],['Linen','PL',35],['Wine','GE',45]];
const sellPrice=(g,s,seed)=>T[s].c===g[1]?null:Math.round(g[2]*(.7+Math.min(...byCountry[g[1]].map(o=>dist(o,s)))/850)*(.85+rng(seed+g[0]+T[s].c)()*.3));
// ---- which countries touch ----
const WEST=['PT','ES','FR','IE','GB','NO','IS'],EAST=['TR','BG','RO','UA','GE','RU'];
function chain(own,ti){ // fewest unclaimed countries still needed from the Atlantic to the Black Sea
 const D={},P={},Q=[];const w=c=>!COUNTRIES.includes(c)?99:own[c]===undefined?1:own[c]===ti?0:1.8;for(const c of WEST){D[c]=w(c);Q.push(c)}
 while(Q.length){Q.sort((a,b)=>D[a]-D[b]);const c=Q.shift();for(const n of JOIN[c]||[]){const d=D[c]+w(n);if(d<(D[n]??1e9)){D[n]=d;P[n]=c;Q.push(n)}}}
 const e=EAST.filter(c=>D[c]!==undefined).sort((a,b)=>D[a]-D[b])[0],path=[];for(let c=e;c;c=P[c])path.unshift(c);return{d:D[e],path}}
const claimed=(G,ti)=>Object.values(G.own).filter(o=>o===ti).length;
const claimHooks={
 init(G){G.own={}},
 goals(G,t){const ti=G.teams.indexOf(t);return T.filter(s=>s.t<3||byCountry[s.c].length<4).filter(s=>inArea(G,s.c)&&G.own[s.c]!==ti&&!(t.no?.[s.c]>t.t)).map(s=>({s:s.i,v:G.own[s.c]===undefined?1:1.1,x:25}))},
 acts(G,t){const c=T[t.at].c,ti=G.teams.indexOf(t);if(!inArea(G,c))return[];if(G.own[c]===ti)return[];if(t.no?.[c]>t.t)return[];const steal=G.own[c]!==undefined;return[{id:'claim',b:steal?`Take ${NAMES[c]}`:`Claim ${NAMES[c]}`,h:steal?'Answer two questions in a row':'Answer one question. A wrong answer costs 40 minutes'}]},
 do(G,t){const c=T[t.at].c,ti=G.teams.indexOf(t),n=G.own[c]===undefined?1:2;return{quiz:c,n,ok(){spend(t,15);G.own[c]=ti;say(G,t,`claimed ${NAMES[c]}`)},bad(){spend(t,40);(t.no??={})[c]=t.t+60;say(G,t,`got a question wrong in ${NAMES[c]}`)}}},
 score:claimed,unit:'countries',fills:G=>Object.fromEntries(Object.entries(G.own).map(([c,o])=>[c,FILL[o]]))};
const FILL=['rgba(36,83,214,.5)','rgba(240,140,0,.55)','rgba(10,138,79,.5)'],DOT=['#1b43bd','#c25e00','#0a7a45'];
const stopRace=(name)=>({goals:(G,t)=>G.cps.some(s=>!t.st.includes(s))?G.cps.filter(s=>!t.st.includes(s)).map(s=>({s,v:1})):[{s:G.finish,v:1}],
 stop(G,t,s,m){if(G.cps.includes(s)&&t.st.filter(x=>x===s).length===1)say(G,t,`reached ${nm(s)}`);if(s===G.finish&&G.cps.every(c=>t.st.includes(c))){t.fin=m;say(G,t,`finished in ${dur(m-G.t0)}`)}},
 score:(G,t)=>G.cps.filter(s=>t.st.includes(s)).length+(t.fin?1:0),marks:(G,t)=>[...G.cps.map((s,i)=>({s,c:t.st.includes(s)?'good':'hot',n:nm(s)})),{s:G.finish,c:'gold',n:nm(G.finish)}]});
const MODES={
claim:{n:'Claim the Countries',g:'Territory',b:'Stop in a country and answer a question about it to claim it. Hold the most when time runs out.',two:1,...claimHooks},
link:{n:'Atlantic to Black Sea',g:'Territory',b:'Claim a chain of joined-up countries from an Atlantic shore to a Black Sea shore before your rival does.',two:1,hours:72,start:'Munich',...claimHooks,unit:'claimed',
 goals(G,t){const ti=G.teams.indexOf(t),p=chain(G.own,ti).path;return T.filter(s=>p.includes(s.c)&&G.own[s.c]!==ti&&!(t.no?.[s.c]>t.t)).map(s=>({s:s.i,v:1,x:25}))},won:(G,t)=>chain(G.own,G.teams.indexOf(t)).d===0,
 info:(G,t)=>`<p>You still need at least <b>${Math.ceil(chain(G.own,G.teams.indexOf(t)).d)}</b> more. The shortest way is ${joinList(chain(G.own,G.teams.indexOf(t)).path.map(c=>NAMES[c]))}.</p>`},
race:{n:'Checkpoint Race',g:'Race',b:'Visit five places in any order, then be first to the finish.',two:1,race:1,...stopRace(),unit:'places',
 init(G,r,cfg){const st=G.start,near=T.filter(s=>s.t<3&&s.i!==st&&dist(s.i,st)<1000&&dist(s.i,st)>150&&inArea(G,s.c)),p=shuffle(r,near).map(s=>s.i);G.cps=cfg.cps||p.slice(0,5);G.finish=cfg.finish??p[5]},hours:72},
polar:{n:'Top to Bottom',g:'Race',b:'From Tromsø, far above the Arctic Circle, to Valletta in the middle of the Mediterranean.',two:1,race:1,...stopRace(),unit:'',start:'Tromsø',fixed:1,hours:96,init(G){G.cps=[];G.finish=sid('Valletta')}},
capitals:{n:'Capital Run',g:'Race',b:'First to stop in a capital takes it. Take the most.',two:1,unit:'capitals',init(G){G.own={}},
 goals:(G)=>Object.entries(CAPST).filter(([c])=>inArea(G,c)&&G.own[c]===undefined).map(([c,s])=>({s,v:1})),stop(G,t,s){const c=T[s].c;if(CAPST[c]===s&&inArea(G,c)&&G.own[c]===undefined){G.own[c]=G.teams.indexOf(t);say(G,t,`took ${nm(s)}`)}},score:claimed,fills:claimHooks.fills},
lines:{n:'Line Wars',g:'Territory',b:'Ride a whole line, in one go or in pieces, to own it. The most kilometres wins.',two:1,unit:'km',init(G){G.own={};G.teams.forEach(t=>t.cov={})},
 stop(G,t,s,m,r){if(!r)return;const l=L[r.l],cov=t.cov[r.l]??=[];for(let j=1;j<r.s.length;j++){for(let q=1;q<l.s.length;q++)if(l.s[q-1]===r.s[j-1]&&l.s[q]===r.s[j]||l.s[q]===r.s[j-1]&&l.s[q-1]===r.s[j])if(!cov.includes(q))cov.push(q)}
  const a=l.s.indexOf(l.st[0]),b=l.s.lastIndexOf(l.st.at(-1));if(G.own[r.l]===undefined&&cov.length>=b-a){G.own[r.l]=G.teams.indexOf(t);say(G,t,`owns ${l.i} ${l.n}, ${fmt(l.km)} km`)}},
 goals(G,t){const go=t.aim!==undefined&&G.own[t.aim]===undefined?t.aim:null,out=[];const q=L.filter(l=>G.own[l.ix]===undefined&&l.k!=='N'&&l.k!=='F'&&(go===null||l.ix===go));for(const l of q){const[a,b]=[l.st[0],l.st.at(-1)],c=t.cov[l.ix]?.length;if(t.at===a){t.aim=l.ix;return[{s:b,v:1,l:l.ix}]}if(t.at===b){t.aim=l.ix;return[{s:a,v:1,l:l.ix}]}out.push({s:a,v:l.km,x:l.km*.7},{s:b,v:l.km,x:l.km*.7})}return out},
 score:(G,ti)=>Object.entries(G.own).reduce((a,[l,o])=>a+(o===ti?Math.round(L[l].km):0),0),paths:G=>Object.entries(G.own).map(([l,o])=>({seq:L[l].s,c:DOT[o]})),
 info(G,t){const c=Object.entries(t.cov).filter(([l])=>G.own[l]===undefined).map(([l,v])=>`${L[l].i} ${esc(L[l].n)} (${v.length} of ${L[l].s.length-1} parts)`);return c.length?`<p class="soft">Started: ${c.slice(-4).join(', ')}</p>`:''}},
tycoon:{n:'Station Tycoon',g:'Money',b:'Buy the stations you stop at. They earn money by the hour, and your rival pays rent whenever they stop there.',two:1,unit:'€',init(G){G.own={};G.teams.forEach(t=>{t.money=1500;t.paid=t.t})},
 price:s=>[0,400,240,120][T[s].t]+T[s].lines.length*10,rate(G,ti){return Object.entries(G.own).reduce((a,[s,o])=>a+(o===ti?this.price(s)*.05:0),0)},
 earn(G,t){const ti=G.teams.indexOf(t);t.money+=this.rate(G,ti)*Math.max(0,Math.min(t.t,G.end)-t.paid)/60;t.paid=t.t},
 stop(G,t,s){this.earn(G,t);const ti=G.teams.indexOf(t),o=G.own[s];if(o!==undefined&&o!==ti){const r=Math.min(t.money,Math.round(this.price(s)*.25));t.money-=r;G.teams[o].money+=r;say(G,t,`paid €${r} rent in ${nm(s)}`)}},
 acts(G,t){const p=this.price(t.at);return G.own[t.at]===undefined?[{id:'buy',b:`Buy ${esc(nm(t.at))} for €${p}`,h:t.money<p?'You do not have enough yet':`Earns €${Math.round(p*.05)} an hour`,off:t.money<p}]:[]},
 do(G,t){t.money-=this.price(t.at);G.own[t.at]=G.teams.indexOf(t);spend(t,10);say(G,t,`bought ${nm(t.at)}`)},
 goals(G,t){return T.filter(s=>G.own[s.i]===undefined&&this.price(s.i)<=t.money+this.rate(G,G.teams.indexOf(t))*2).map(s=>({s:s.i,v:this.price(s.i),x:60}))},
 score(G,ti){const t=G.teams[ti];return Math.round(t.money+Object.entries(G.own).reduce((a,[s,o])=>a+(o===ti?this.price(s):0),0))},money:1,marks:G=>Object.entries(G.own).map(([s,o])=>({s:+s,c:DOT[o]}))},
bounty:{n:'Bounty Hunt',g:'Money',b:'Cash prizes appear at stations and vanish after a while. Collect the most.',two:1,unit:'€',money:1,init(G){G.b=[];G.nb=0;G.teams.forEach(t=>t.money=0);this.fill(G,G.t0)},
 fill(G,m){G.b=G.b.filter(b=>!b.got&&b.x>m);while(G.b.length<6){const r=rng(G.seed+'b'+G.nb++),near=T.filter(s=>dist(s.i,G.start)<1000&&inArea(G,s.c)&&!G.b.some(b=>b.s===s.i)),s=pick(r,near.length>12?near:T);G.b.push({s:s.i,v:50+Math.round(r()*10)*20+s.t*30,x:m+480+Math.round(r()*10)*60})}},
 goals:G=>G.b.map(b=>({s:b.s,v:b.v,by:b.x})),stop(G,t,s,m){const b=G.b.find(b=>b.s===s&&b.x>=m);if(b){b.got=1;t.money+=b.v;say(G,t,`collected €${b.v} in ${nm(s)}`)}this.fill(G,Math.min(...G.teams.map(t=>t.t)))},
 score:(G,ti)=>G.teams[ti].money,marks:G=>G.b.map(b=>({s:b.s,c:'gold',n:'€'+b.v})),
 info:(G,t)=>`<h3>Prizes right now</h3>${G.b.map(b=>`<button class="row" data-a="to:${b.s}"><span class="g"><b>${esc(nm(b.s))}</b><small>gone in ${dur(Math.max(0,b.x-t.t))}</small></span><span class="r">€${b.v}</span></button>`).join('')}`},
bingo:{n:'Rail Bingo',g:'Race',b:'Sixteen travel goals. The first to finish one locks it. Four in a row wins.',two:1,unit:'squares',init(G,r){G.sq=shuffle(r,SQ.map((_,i)=>i)).slice(0,16);G.own={}},
 stop(G,t,s,m,ride){const ti=G.teams.indexOf(t);G.sq.forEach((q,i)=>{if(G.own[i]===undefined&&(SQ[q][1]?SQ[q][1](s):SQ[q][2](t,ride))){G.own[i]=ti;say(G,t,`locked “${SQ[q][0]}”`)}})},
 goals(G,t){const ti=G.teams.indexOf(t),worth=i=>Math.max(.2,...LINES4.filter(l=>l.includes(i)&&!l.some(j=>G.own[j]!==undefined&&G.own[j]!==ti)).map(l=>1+l.filter(j=>G.own[j]===ti).length)),o=[];G.sq.forEach((q,i)=>{if(G.own[i]===undefined&&SQ[q][1])T.forEach(s=>{if(SQ[q][1](s.i))o.push({s:s.i,v:worth(i)})})});return o.length?o:T.filter(s=>s.t===1&&!t.st.includes(s.i)).map(s=>({s:s.i,v:1}))},
 score:claimed,won:(G,t)=>LINES4.some(l=>l.every(i=>G.own[i]===G.teams.indexOf(t))),info:G=>`<div class="bingo">${G.sq.map((q,i)=>`<div class="${['a','b'][G.own[i]]||''}">${SQ[q][0]}</div>`).join('')}</div>`},
// ---- chases ----
run:{n:'Runaway',g:'Chase',b:'A chaser is told where you are every hour. Stay free until time runs out.',chase:1,ping:60,hours:16},
getaway:{n:'Getaway',g:'Chase',b:'Reach one of three safe houses. The chaser knows where they are, and hears where you are every hour.',chase:1,ping:60,hours:30,init(G,r){G.safe=shuffle(r,T.filter(s=>s.t<3&&dist(s.i,G.start)>700&&dist(s.i,G.start)<1300)).slice(0,3).map(s=>s.i);G.need=1}},
wanted:{n:'Most Wanted',g:'Chase',b:'Do jobs in three of five cities. Each job takes half an hour and sets off an alarm that gives you away.',chase:1,ping:0,hours:36,job:1,init(G,r){G.safe=shuffle(r,T.filter(s=>s.t<3&&dist(s.i,G.start)>250&&dist(s.i,G.start)<900)).slice(0,5).map(s=>s.i);G.need=3}},
blind:{n:'Blind Spot',g:'Chase',b:'The chaser is told every half hour, but only which country the runner is in.',chase:1,ping:30,vague:1,hours:24},
border:{n:'Border Watch',g:'Chase',b:'Nothing gives the runner away, until they cross a border.',chase:1,ping:0,cross:1,hours:20},
shadow:{n:'Shadow Tag',g:'Chase',b:'The chaser always sees the runner. The runner never sees the chaser, but has three power-ups.',chase:1,always:1,hours:12,power:3},
net:{n:'Closing Net',g:'Chase',b:'Stay free while the area you may be in shrinks around the start every three hours.',chase:1,ping:60,hours:15,radius:h=>[1000,800,600,450,330][Math.min(4,Math.floor(h/3))]},
tag:{n:'Three-Way Tag',g:'Chase',b:'Get to your goal city with two chasers working together to stop you.',chase:1,ping:120,hours:30,two2:1,init(G,r){G.safe=[pick(r,T.filter(s=>s.t===1&&dist(s.i,G.start)>1000&&dist(s.i,G.start)<1500)).i];G.need=1}},
// ---- hide and seek ----
seek:{n:'Hide and Seek',g:'Deduction',b:'Someone hides within three hours of the start. Ask questions, ride trains and find them.',hide:1,hours:20},
// ---- on your own ----
dash:{n:'Trans-Europe Dash',g:'Solo race',b:'Lisbon to Istanbul as fast as you can, against the best possible time.',solo:1,race:1,...stopRace(),unit:'',start:'Lisbon',fixed:1,hours:120,daily:1,init(G){G.cps=[];G.finish=sid('Istanbul');const r=TT.run(netOf(G),G.start,G.t0);G.par=r.best[G.finish]-G.t0},stars(G,t){if(!t.fin)return 0;const q=(t.fin-G.t0)/G.par;return q<=1.02?3:q<=1.2?2:1},result:(G,t)=>t.fin?`${dur(t.fin-G.t0)}. The best possible was ${dur(G.par)}.`:'You did not arrive.'},
c72:{n:'Countries in 72 Hours',g:'Solo',b:'Set foot in as many countries as you can in three days.',solo:1,hours:72,unit:'countries',daily:1,score:(G,ti)=>ctrs(G.teams[ti]).length,goals:(G,t)=>{const c=ctrs(t);return T.filter(s=>COUNTRIES.includes(s.c)&&!c.includes(s.c)).map(s=>({s:s.i,v:1}))},stars:(G,t)=>{const n=ctrs(t).length;return n>=22?3:n>=16?2:n>=10?1:0},fills:G=>Object.fromEntries(ctrs(G.teams[0]).map(c=>[c,FILL[0]])),stop(G,t,s){const c=T[s].c;if(t.st.filter(x=>T[x].c===c).length===1&&t.st.length>1)say(G,t,`country number ${ctrs(t).length}: ${NAMES[c]}`)}},
tiny:{n:'Seven Small States',g:'Solo',b:'Andorra, Liechtenstein, Luxembourg, Malta, Monaco, San Marino and Vatican City. How many in 60 hours?',solo:1,hours:60,unit:'of 7',start:'Paris',daily:1,list:['AD','LI','LU','MT','MC','SM','VA'],score(G,ti){return this.list.filter(c=>G.teams[ti].st.some(s=>T[s].c===c)).length},goals(G,t){return T.filter(s=>this.list.includes(s.c)&&!t.st.some(x=>T[x].c===s.c)).map(s=>({s:s.i,v:1}))},stars(G){const n=this.score(G,0);return n>=7?3:n>=5?2:n>=3?1:0},won(G){return this.score(G,0)===7},marks(G,t){return T.filter(s=>this.list.includes(s.c)).map(s=>({s:s.i,c:t.st.some(x=>T[x].c===s.c)?'good':'hot',n:nm(s)}))}},
market:{n:'Market Day',g:'Solo trading',b:'Buy local goods where they are made and sell them far away. The most money after two days wins.',solo:1,hours:48,unit:'€',money:1,daily:1,init(G){G.teams[0].money=200;G.teams[0].bag={}},score:(G,ti)=>Math.round(G.teams[ti].money),stars:(G,t)=>t.money>=2500?3:t.money>=1200?2:t.money>=500?1:0,
 acts(G,t){const n=Object.values(t.bag).reduce((a,b)=>a+b,0),o=[];GOODS.forEach((g,i)=>{if(t.bag[i]){const p=sellPrice(g,t.at,G.seed);if(p)o.push({id:'s'+i,b:`Sell ${t.bag[i]} × ${g[0]} for €${p*t.bag[i]}`,h:`€${p} each`})}if(g[1]===T[t.at].c)o.push({id:'b'+i,b:`Buy ${g[0]}, €${g[2]} each`,h:n>=8?'Your bag is full':`Fill the bag: ${Math.min(8-n,Math.floor(t.money/g[2]))} more`,off:n>=8||t.money<g[2]})});return o},
 do(G,t,id){const i=+id.slice(1),g=GOODS[i];if(id[0]==='b'){const n=Object.values(t.bag).reduce((a,b)=>a+b,0),k=Math.min(8-n,Math.floor(t.money/g[2]));t.bag[i]=(t.bag[i]||0)+k;t.money-=k*g[2];say(G,t,`bought ${k} × ${g[0]}`)}else{const p=sellPrice(g,t.at,G.seed);t.money+=p*t.bag[i];say(G,t,`sold ${t.bag[i]} × ${g[0]} for €${p*t.bag[i]}`);delete t.bag[i]}spend(t,15)},
 info(G,t){const b=Object.entries(t.bag);const best=i=>T.filter(s=>s.t===1).map(s=>[sellPrice(GOODS[i],s.i,G.seed)||0,s]).sort((a,b)=>b[0]-a[0]).slice(0,3);return`<p>${b.length?'In your bag: '+b.map(([i,n])=>n+' × '+GOODS[i][0]).join(', ')+'.':'Your bag is empty. It holds 8 things.'}</p>${b.map(([i])=>`<p class="soft">${GOODS[i][0]} sells best in ${best(i).map(([p,s])=>`${esc(nm(s))} (€${p})`).join(', ')}.</p>`).join('')}<details><summary>What is made where</summary><table>${GOODS.map(g=>`<tr><td>${g[0]}</td><td>${NAMES[g[1]]}</td><td>€${g[2]}</td></tr>`).join('')}</table><p class="soft">The further you carry something, the more it sells for.</p></details>`}},
hop:{n:'Hub Hopper',g:'Solo',b:'Get off at as many big stations as you can by 21:00, but never wait more than 30 minutes for a train.',solo:1,hours:13,unit:'hubs',daily:1,wait:30,score:(G,ti)=>new Set(G.teams[ti].st.slice(1).filter(s=>T[s].t<3)).size,stars(G){const n=this.score(G,0);return n>=11?3:n>=8?2:n>=5?1:0},goals:(G,t)=>T.filter(s=>s.t<3&&!t.st.includes(s.i)).map(s=>({s:s.i,v:1}))}
};
for(const k in MODES)MODES[k].k=k;
const spend=(t,m)=>{t.tl.push({s:t.at,a:t.t,b:t.t+m});t.t+=m};
const say=(G,t,x)=>{G.log.unshift({w:t?G.teams.indexOf(t):-1,t:t?t.t:0,s:t?t.at:G.start,x})};
