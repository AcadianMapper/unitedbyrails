// The first screen, the list of games, setting one up, the campaign and making your own.
const CAMP=[
['Lisbon','First train out','Win a Checkpoint Race that ends in Madrid.',{mode:'race',start:'Lisbon',finish:'Madrid',cps:['Porto','Vigo','Badajoz','Salamanca','Córdoba'],hours:48}],
['Madrid','Under the pulse','Get two stars in Pulse Planner.',{puz:'pp',need:2}],
['Barcelona','Off the map','Stay free for 12 hours in Runaway.',{mode:'run',start:'Barcelona',hours:12}],
['Lyon','Hub to hub','Reach eight hubs in Hub Hopper.',{mode:'hop',start:'Lyon',need:2}],
['Milan','The Alps between us','Win Claim the Countries, starting in Milan.',{mode:'claim',start:'Milan',hours:40}],
['Vienna','Counting coins','Get two stars in Pass or Pay.',{puz:'pay',need:2}],
['Budapest','A safe house on the Danube','Reach a safe house in Getaway.',{mode:'getaway',start:'Budapest'}],
['Belgrade','Missed connection','Get two stars in Rebooked.',{puz:'rebook',need:2}],
['Istanbul','The last race east','Win a Checkpoint Race to the Bosporus.',{mode:'race',start:'Belgrade',finish:'Istanbul',cps:['Sofia','Bucharest','Skopje','Thessaloniki','Plovdiv'],hours:60}]];
const campGet=()=>store.get('rush-camp',[]);
function campDone(i){const d=campGet();if(!d.includes(i)){d.push(i);store.set('rush-camp',d)}}
const custom=()=>store.get('rush-custom',[]);
const HOURS=[[12,'12 hours'],[24,'1 day'],[48,'2 days'],[72,'3 days'],[96,'4 days']];
const gameRow=([a,n,b])=>`<button class="row" data-a="${a}"><span class="g"><b>${n}</b><small>${b}</small></span></button>`;
const card=([a,n,b,k])=>`<button class="gcard" data-a="${a}"><i>${k}</i><b>${n}</b><span>${b}</span></button>`,cards=l=>`<div class="gcards">${l.map(card).join('')}</div>`,browse=t=>{document.body.classList.add('browse');tabOn(t)};
const tabOn=t=>document.querySelectorAll('#tabs button').forEach(b=>{b.dataset.a===t?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')});
const Start={
 clear(){G=P=C=null;UI={};base({});M.home();$('panel').scrollTop=0},
 home(){this.clear();const g=store.get('rush-game'),of=(f,k)=>Object.values(MODES).filter(f).map(m=>['setup:'+m.k,m.n,m.b,k]);panel(`<h2>Pick a game</h2><p>All of them run on the network’s own timetable.</p>
 ${g&&MODES[g.mode]?`<div class="acts">${act('resume',`Carry on: ${MODES[g.mode].n}`,'main')}</div>`:''}
 <h3>Against a rival</h3>${cards(of(m=>m.two,'Rival'))}<h3>Run or chase</h3>${cards([['case','Case File','Ring stations to find someone who slipped away, then swap places.','Detective'],...of(m=>m.chase||m.hide,'Chase')])}<h3>On your own</h3>${cards(of(m=>m.solo,'Solo'))}`);browse('home')},
 all(){this.home()},
 puz(){this.clear();const h=store.get('rush-puz',{}),d=UBR.todayIso();panel(`<h2>Puzzles</h2><p>A new one of each every day, the same for everyone.</p><div class="gcards">${Object.entries(PUZ).map(([k,p])=>{const o=h[k]||{};return`<div class="gcard"><i>${o.day===d?'Done today':'Daily'}</i><b>${p.n}</b><span>${p.b}</span><span class="acts">${act('pday:'+k,o.day===d?'Today’s, done':'Today’s')}${act('puzr:'+k,'A random one')}</span></div>`}).join('')}${SITE.open('builder/')?`<a class="gcard" href="../builder/index.html#challenge"><i>Strategy</i><b>Network Planner</b><span>One region, one budget. Draw the lines that carry the most people. Opens in Rail Builder.</span></a>`:''}</div>`);browse('puz')},
 camp(){this.clear();const d=campGet(),nx=CAMP.findIndex((_,i)=>!d.includes(i));panel(`<h2>Lisbon to Istanbul</h2><p>${nx<0?'You made it, all the way across.':`Nine games from the Atlantic to the Bosporus. ${d.length?d.length+' done.':''}`}</p>${CAMP.map(([c,n,t],i)=>`<button class="row" data-a="chap:${i}"${i>nx&&nx>=0?' disabled':''}><span class="chap${d.includes(i)?' done':''}" style="grid-template-columns:34px 1fr;flex:1"><span class="num">${d.includes(i)?'✓':i+1}</span><span><b>${n}</b><small>${c}. ${t}</small></span></span></button>`).join('')}`);tabOn('camp');base({faint:true,marks:CAMP.map(([c],i)=>({s:sid(c),c:d.includes(i)?'good':i===nx?'hot':'line',t:String(i+1),r:10,n:c})),paths:[{xy:CAMP.map(([c])=>[T[sid(c)].x,T[sid(c)].y]),c:'hot',w:3,dash:[2,8]}]});M.fit(CAMP.map(([c])=>sid(c)),.7)},
 chap(i){const[c,,,g]=CAMP[i];if(g.puz)return playPuzzle(g.puz,{camp:i,need:g.need});P=C=null;newGame({...g,camp:i,start:sid(g.start),finish:g.finish&&sid(g.finish),cps:g.cps?.map(sid)})},
 setup(k){this.clear();tabOn('home');const m=MODES[k];this.k=k;panel(`<button class="back" data-a="home">All games</button><h2>${m.n}</h2><p>${m.b}</p>
 ${m.chase||m.hide?`<label for="srole">You are</label><select id="srole">${m.hide?'<option value="seeker">Looking</option><option value="hider">Hiding</option>':'<option value="runner">The runner</option><option value="chaser">The chaser</option>'}</select>`:''}
 ${act('play','Play','main wide')}${m.daily?`<div class="acts">${act('playday','Play today’s, the same for everyone')}</div>`:''}
 <details><summary>Change the setup</summary>${this.fields(m)}</details><details><summary>How to play</summary>${rulesOf(k)}</details>`)},
 fields(m,c={}){return`${m.two?`<label for="sopp">Against</label><select id="sopp"><option value="cpu">The computer</option><option value="two"${c.opp==='two'?' selected':''}>Someone next to you, on this device</option></select>`:''}
 ${m.solo?'':`<label for="slev">The computer plays</label><select id="slev">${[['easy','Gently'],['normal','Normally'],['hard','To win']].map(([v,n])=>`<option value="${v}"${(c.level||'normal')===v?' selected':''}>${n}</option>`).join('')}</select>`}
 ${m.fixed?'':`<label for="sst">Start in</label><input id="sst" list="stations" placeholder="Anywhere" value="${c.start!==undefined&&c.start!==null?esc(UBR.label(c.start)):''}">`}
 ${m.race&&!m.solo&&!m.fixed||m.k==='claim'||m.k==='capitals'||m.k==='bounty'?`<label for="sar">Where in Europe</label><select id="sar">${Object.entries(AREAS).map(([k,a])=>`<option value="${k}"${c.area===k?' selected':''}>${a[0]}</option>`).join('')}</select>`:''}
 <label for="sh">Time limit</label><select id="sh"><option value="">The usual, ${m.hours||48} hours</option>${HOURS.map(([h,n])=>`<option value="${h}"${+c.hours===h?' selected':''}>${n}</option>`).join('')}</select>
 <p style="margin:0">Leave out</p>${[['X','Express trains'],['N','Night trains'],['F','Ferries']].map(([k,n])=>`<label class="check"><input type="checkbox" class="sno" value="${k}"${(c.no||'').includes(k)?' checked':''}>${n}</label>`).join('')}`},
 read(k){const v=i=>$(i)?.value,st=v('sst');let start=null;if(st){start=UBR.find(st);if(start===null){UBR.toast('No station with that name to start from.');return null}}return{mode:k,opp:v('sopp'),level:v('slev'),role:v('srole'),area:v('sar'),hours:+v('sh')||undefined,start,no:[...document.querySelectorAll('.sno:checked')].map(e=>e.value).join('')}},
 make(){this.clear();tabOn('make');const l=custom();this.mk??='race';const m=MODES[this.mk];panel(`<h2>Make your own</h2>${l.length?l.map((c,i)=>`<div class="row"><span class="g"><b>${esc(c.name)}</b><small>${MODES[c.mode].n}</small></span>${act('cplay:'+i,'Play','main')}${act('cdel:'+i,'Delete')}</div>`).join(''):''}
 <h3>A new game</h3><label for="mname">Its name</label><input type="text" id="mname" maxlength="40" placeholder="My game"><label for="mmode">Based on</label><select id="mmode">${Object.values(MODES).filter(m=>!m.fixed).map(m=>`<option value="${m.k}"${m.k===this.mk?' selected':''}>${m.n}</option>`).join('')}</select><p class="soft">${m.b}</p>
 ${m.chase||m.hide?`<label for="srole">You are</label><select id="srole">${m.hide?'<option value="seeker">Looking</option><option value="hider">Hiding</option>':'<option value="runner">The runner</option><option value="chaser">The chaser</option>'}</select>`:''}
 ${m.k==='race'?`<label for="mcp">Places to visit, separated by semicolons</label><input type="text" id="mcp" placeholder="Porto; Madrid; Lyon"><label for="mfin">Finish in</label><input id="mfin" list="stations" placeholder="A station">`:''}${this.fields(m)}${act('msave','Save it','main wide')}`)},
 msave(){const c=this.read(this.mk);if(!c)return;if(this.mk==='race'){const p=$('mcp').value.split(';').map(s=>s.trim()).filter(Boolean),q=p.map(UBR.find);if(q.includes(null))return UBR.toast('Could not find '+p[q.indexOf(null)]+'.');const f=$('mfin').value.trim();if(f){c.finish=UBR.find(f);if(c.finish===null)return UBR.toast('Could not find the finish.')}if(q.length)c.cps=[...new Set(q)]}c.name=$('mname').value.trim()||'My game';const l=custom();l.push(c);store.set('rush-custom',l);UBR.toast('Saved.');this.make()}
};
Object.assign(ACT,{all(){Start.all()},puz(){Start.puz()},home(){Start.home()},camp(){Start.camp()},make(){Start.make()},setup(k){Start.setup(k)},chap(i){Start.chap(+i)},msave(){Start.msave()},case(){caseHome()},
 play(){const c=Start.read(Start.k);if(c)newGame(c)},playday(){const k=Start.k;newGame({mode:k,seed:k+UBR.todayIso(),daily:1})},
 resume(){G=store.get('rush-game');UI={shown:8};if(G)step();else Start.home()},pday(k){playPuzzle(k,{daily:1})},puzr(k){playPuzzle(k)},pnew(){playPuzzle(P.k)},
 cplay(i){newGame(custom()[i])},cdel(i){const l=custom();l.splice(i,1);store.set('rush-custom',l);Start.make()},
 p(x){const[f,a]=x.split(/:(.*)/);PUZ[P.k][f](a)},c(x){const[f,a]=x.split(/:(.*)/);CF[f](a)}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const[f,a]=b.dataset.a.split(/:(.*)/);const p=$('panel'),y=p.scrollTop,keep=['more','ask','hint','radar','cloak'].includes(f);ACT[f]?.(a);p.scrollTop=keep?y:0});
document.addEventListener('toggle',e=>{const d=e.target.dataset?.d;if(d)UI[d]=e.target.open},true);
document.addEventListener('change',e=>{if(e.target.id==='mmode'){Start.mk=e.target.value;Start.make()}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='goto'){e.preventDefault();ACT.goto()}});
document.addEventListener('names',()=>{if(G)draw();else if(P)PUZ[P.k].show?.()});
UBR.header('Rail <em>Rush</em>','Games on the network','rush/');$('tabs').innerHTML=[['home','Travel games'],['puz','Puzzles'],['case','Detective'],['camp','Lisbon to Istanbul'],['make','Make your own']].map(([k,n])=>`<button data-a="${k}">${n}</button>`).join('');UBR.fillList();
M=UBR.createMap($('map'),{onTap(s){if(G&&!G.over&&!UI.quiz){if(mode().hide&&G.role==='hider'){if(G.hid===undefined&&s!==null){UI.hide=s;draw()}}else if(UI.dep!==undefined){const i=UI.deps[UI.dep].stops.findIndex(q=>q.s===s);if(i>=0)ACT.off(i)}else if(s!==null)ACT.to(s)}else if(P)PUZ[P.k].tap?.(s);else if(C)CF.tap(s)}});UBR.zoomButtons(M);
$('brand').onclick=()=>Start.home();
{const h=location.hash.slice(1);if(MODES[h])Start.setup(h);else if(h==='all')Start.all();else if(h==='puzzles')Start.puz();else if(h==='case')caseHome();else if(h==='camp')Start.camp();else if(PUZ[h])playPuzzle(h,{daily:1});else Start.home()}
