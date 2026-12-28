// Plays a travel game: the clock, riding trains, computer players, chases, hide and seek, and the screen.
const $=UBR.$,store=UBR.store,tag=UBR.tag;
let G=null,UI={},M=null,cpuTimer=0;
const nets={};
const netOf=G=>{const key=G.iso+(G.no||'');return nets[key]??=(()=>{const N=UBR.net(G.iso);if(!G.no)return N;const ok=R=>!G.no.includes(L[R.l].k);return{...N,at:N.at.map(a=>a.filter(([R])=>ok(R)))}})()};
const at=(m,s)=>UBR.at(m,s,netOf(G)),dayN=(m,s)=>UBR.dayOf(m,s,netOf(G))-UBR.dayOf(G.t0,G.start,netOf(G))+1;
const mode=()=>MODES[G.mode];
const TEAMN=['You','Rival'];
// ---------- starting ----------
function newGame(cfg){
 const m=MODES[cfg.mode],seed=cfg.seed||Math.random().toString(36).slice(2),r=rng(seed);
 const start=cfg.start!==undefined&&cfg.start!==null?cfg.start:m.start?sid(m.start):pick(r,T.filter(s=>s.t===1&&!['IS','MT','CY'].includes(s.c)&&(cfg.area&&cfg.area!=='all'?AREAS[cfg.area][1].includes(s.c):s.lines.length>5))).i;
 G={mode:cfg.mode,seed,iso:UBR.todayIso(),start,level:cfg.level||'normal',area:cfg.area||'all',no:cfg.no||'',camp:cfg.camp,name:cfg.name,daily:cfg.daily,role:cfg.role||'runner',log:[],teams:[],over:null};
 const N=netOf(G),t0=1440+8*60-N.off(T[start]);G.t0=t0;G.end=t0+(cfg.hours||m.hours||48)*60;
 const team=(n,cpu,role)=>({n,cpu,role,at:start,t:t0,tl:[],st:[start],km:0,trains:0,no:{}});
 if(m.solo)G.teams=[team('You',0)];
 else if(m.chase){const run=team(G.role==='runner'?'You':'Runner',G.role==='runner'?0:1,'runner');const ch=team(G.role==='chaser'?'You':'Chaser',G.role==='chaser'?0:1,'chaser');G.teams=G.role==='runner'?[run,ch]:[ch,run];
  if(m.two2){G.teams.push(team(G.role==='chaser'?'Partner':'Second chaser',1,'chaser'));const far=shuffle(r,T.filter(s=>s.t<3&&dist(s.i,start)>300&&dist(s.i,start)<700));G.teams.filter(t=>t.role==='chaser').forEach((t,i)=>{t.at=far[i].i;t.st=[t.at]})}else{ch.t+=45;if(G.level==='hard'){const x=team(G.role==='chaser'?'Partner':'Second chaser',1,'chaser');x.at=pick(r,T.filter(s=>s.t<3&&dist(s.i,start)>250&&dist(s.i,start)<500)).i;x.st=[x.at];G.teams.push(x)}}run.power=m.power||0;run.cloak=[];run.done=[]}
 else if(m.hide){G.role==='seeker'||(G.role='seeker')}
 else G.teams=[team(cfg.opp==='two'?'Player 1':'You',0),team(cfg.opp==='two'?'Player 2':'Rival',cfg.opp==='two'?0:1)];
 if(m.hide){G.teams=[team('You',0)];G.role=cfg.role==='hider'?'hider':'seeker';const q=UBR.quick(start);G.cand=T.filter(s=>s.i!==start&&q[s.i]<=180).map(s=>s.i);if(G.cand.length<6)G.cand=T.map(s=>s.i).filter(s=>s!==start).sort((a,b)=>q[a]-q[b]).slice(0,12);G.pool=[...G.cand];if(G.role==='seeker')G.hid=pick(r,G.cand);G.qs=[];G.delay=3}
 m.init?.(G,r,cfg);UI={shown:8};save();step()}
const save=()=>{store.set('rush-game',G&&!G.over?G:null)};
// ---------- trains ----------
function ridesFrom(s,t,n){return TT.board(netOf(G),s,t,n).map(q=>{const sh=q.d-q.t.dep[q.i],stops=[];for(let j=q.i+1;j<=q.t.b;j++)if(TT.calls(q.t,j))stops.push({s:q.R.st[j],arr:q.t.arr[j]+sh,j});return{R:q.R,t:q.t,i:q.i,sh,dep:q.d,l:q.R.l,stops}}).filter(q=>q.stops.length)}
const fromLeg=g=>({R:g.t.r,t:g.t,i:g.i,sh:g.sh,dep:g.dep,l:g.l,j:g.j});
function trip(a,b,t){const o=TT.run(netOf(G),a,t,b).to(b);return o.length?o.sort((x,y)=>x.arr-y.arr||x.ch-y.ch)[0]:null}
function ride(t,q,j){
 const seq=q.R.st.slice(q.i,j+1),arr=q.t.arr[j]+q.sh;let km=0;for(let x=1;x<seq.length;x++)km+=ek[seq[x-1]+'_'+seq[x]].k;
 t.tl.push({s:t.at,a:t.t,b:q.dep},{r:q.l+':'+q.R.ix+':'+q.dep%1440+':'+q.t.n+':'+Math.floor((q.t.dep[q.t.a]+q.sh)/1440),l:q.l,a:q.dep,b:arr,c:seq.map((s,x)=>[s,q.t.arr[q.i+x]+q.sh,TT.calls(q.t,q.i+x)?1:0])});
 const r={l:q.l,k:L[q.l].k,s:seq,dep:q.dep,arr,km};t.at=seq.at(-1);t.t=arr;t.km+=km;t.trains++;t.path=[...(t.path||[]),seq].slice(-40);
 const quiet=mode().chase&&t.cpu;if(!quiet)say(G,t,`took ${L[q.l].i} to ${nm(t.at)}, ${at(arr,t.at)}`);
 if(arr<=G.end){t.st.push(t.at);mode().stop?.(G,t,t.at,arr,r)}
 spend(t,5)}
const wait=(t,m)=>{spend(t,m)};
// ---------- where was someone ----------
function posAt(t,m){let e=null;for(const x of t.tl)if(x.a<=m&&m<x.b){e=x;break}if(!e)return{s:t.tl.length&&m<t.t?t.tl.at(-1).s??t.at:t.at,still:true};if(e.s!==undefined)return{s:e.s,still:true};const n=e.c.find(c=>c[1]>=m&&c[2])||e.c.at(-1),p=[...e.c].reverse().find(c=>c[1]<=m)||e.c[0];return{s:n[0],from:p[0],l:e.l,arr:n[1],e}}
const cloaked=(t,m)=>(t.cloak||[]).some(([a,b])=>m>=a&&m<b);
// the latest thing the chasers know at minute m
function sighting(run,m){const mo=mode();let x=null;
 if(mo.always){let q=m;const c=(run.cloak||[]).find(([a,b])=>m>=a&&m<b);if(c)q=c[0];x=q}
 else if(mo.cross){let prev=T[G.start].c;for(const e of run.tl)if(e.c)for(const c of e.c){if(c[1]>m)break;if(T[c[0]].c!==prev){prev=T[c[0]].c;x=c[1]}}if(x===null)return{t:G.t0,s:G.start,c:T[G.start].c,vague:1,first:1};return{t:x,...posAt(run,x+.1),c:T[posAt(run,x+.1).s].c}}
 else if(mo.ping){x=G.t0+Math.floor((m-G.t0)/mo.ping)*mo.ping;while(x>G.t0&&cloaked(run,x))x-=mo.ping}
 if(mo.job){const d=run.done.filter(d=>d.t<=m).at(-1);x=d?d.t:G.t0}
 const p=posAt(run,Math.min(x,run.t-.1));return{t:x,...p,c:T[p.s].c,vague:mo.vague}}
function clash(a,b){let best=null;for(const x of a.tl)for(const y of b.tl){const s=Math.max(x.a,y.a),e=Math.min(x.b,y.b);if(e<=s)continue;if(x.s!==undefined&&x.s===y.s||x.r&&x.r===y.r){if(best===null||s<best.t)best={t:s,s:x.s??(x.c.find(c=>c[1]>=s)||x.c.at(-1))[0],train:!!x.r}}
 // one is on the platform when the other's train calls there
 else for(const[st,tr]of[[x,y],[y,x]])if(st.s!==undefined&&tr.c)for(const c of tr.c)if(c[2]&&c[0]===st.s&&c[1]>=st.a&&c[1]<st.b&&c[1]>tr.a&&(best===null||c[1]<best.t))best={t:c[1],s:c[0]}}return best}
const runner=()=>G.teams.find(t=>t.role==='runner'),chasers=()=>G.teams.filter(t=>t.role==='chaser');
function chaseCheck(){const r=runner(),m=mode();let end=null;
 for(const c of chasers()){const q=clash(r,c);if(q&&q.t<G.end&&(!end||q.t<end.t))end={...q,by:c}}
 let out=null;if(m.radius)for(let x=G.t0;x<=r.t&&x<G.end;x+=15){const p=posAt(r,x);if(p.still&&dist(p.s,G.start)>m.radius((x-G.t0)/60)){out={t:x,s:p.s};break}}
 const goal=G.need&&r.done.length>=G.need?r.done[G.need-1].t:null;
 if(end&&(goal===null||end.t<=goal)&&(!out||end.t<=out.t))return over(G.role==='chaser',`${G.role==='runner'?'You were':'The runner was'} caught ${end.train?'on a train near':'in'} ${nm(end.s)} at ${at(end.t,end.s)}, after ${dur(end.t-G.t0)}.`);
 if(out&&(goal===null))return over(G.role==='chaser',`${G.role==='runner'?'You were':'The runner was'} outside the net in ${nm(out.s)}.`);
 if(goal!==null&&chasers().every(c=>c.t>=goal))return over(G.role==='runner',m.job?`${G.role==='runner'?'You':'The runner'} finished the third job after ${dur(goal-G.t0)}.`:`${G.role==='runner'?'You':'The runner'} got to ${nm(r.done[0].s)} after ${dur(goal-G.t0)}.`);
 if(G.teams.every(t=>t.t>=G.end||t.role==='runner'&&goal!==null))return over(G.need?G.role==='chaser':G.role==='runner',G.need?'Time ran out before the runner got there.':`${G.role==='runner'?'You stayed':'The runner stayed'} free for ${dur(G.end-G.t0)}.`);
 return false}
function runnerStop(t){if(G.need&&G.safe.includes(t.at)&&!t.done.some(d=>d.s===t.at)){if(mode().job)spend(t,30);t.done.push({s:t.at,t:mode().job?t.t:t.t-5});if(!t.cpu)say(G,t,mode().job?`finished a job in ${nm(t.at)}. The alarm is ringing`:`reached ${nm(t.at)}`)}}
// ---------- turns ----------
function actor(){const goal=t=>t.role==='runner'&&G.need&&t.done.length>=G.need;return G.teams.filter(t=>t.t<G.end&&!t.fin&&!goal(t)).sort((a,b)=>a.t-b.t)[0]}
function step(){clearTimeout(cpuTimer);if(!G||G.over){draw();return}let n=0;
 while(n++<400){if(check())break;const t=actor();if(!t){finish();break}if(!t.cpu){G.turn=G.teams.indexOf(t);break}cpuTurn(t)}
 save();draw()}
function check(){const m=mode();if(m.chase)return chaseCheck();if(m.hide)return false;
 const w=G.teams.findIndex(t=>m.won?.(G,t));if(w>=0){finish(w);return true}
 if(m.race&&!m.solo){const f=G.teams.filter(t=>t.fin).sort((a,b)=>a.fin-b.fin)[0];if(f&&G.teams.every(t=>t.fin||t.t>=f.fin)){finish(G.teams.indexOf(f));return true}}
 if(m.solo&&G.teams[0].fin){finish();return true}return false}
function finish(w){const m=mode();if(m.solo){const t=G.teams[0],s=m.stars(G,t);return over(s>0,m.result?.(G,t)||`${m.money?'€':''}${fmt(m.score(G,0))}${m.unit==='€'?'':' '+m.unit}.`,s)}
 if(m.chase)return chaseCheck();if(m.hide)return over(false,`Time ran out. They were in ${nm(G.hid)}.`);
 const v=G.teams.map((t,i)=>val(m,i));if(w===undefined)w=v[0]===v[1]?-1:v[0]>v[1]?0:1;
 over(w===0,w<0?'A draw.':`${G.teams[w].n==='You'?'You win':G.teams[w].n+' wins'}${m.race?'':`, ${v[0]} to ${v[1]} ${m.unit==='€'?'euros':m.unit}`}.`)}
const val=(m,i)=>m.race?m.score(G,G.teams[i]):m.score(G,i);
function over(win,txt,stars){G.over={win,txt,stars};const h=store.get('rush-stats',{p:0,w:0,best:{}});h.p++;if(win)h.w++;if(stars!==undefined)h.best[G.mode]=Math.max(h.best[G.mode]||0,stars);if(MODES[G.mode].solo&&!MODES[G.mode].race){const s=MODES[G.mode].score(G,0);(h.top??={})[G.mode]=Math.max(h.top[G.mode]||0,s)}store.set('rush-stats',h);if(win&&G.camp!==undefined)campDone(G.camp);return true}
const mP=()=>mode().ping||120;
// ---------- computer players ----------
const SKILL={easy:[.45,35,.5],normal:[.62,12,.25],hard:[.82,0,.08]};
function cpuTurn(t){const m=mode(),r=rng(G.seed+t.t+t.n),[luck,slow,noise]=SKILL[G.level];
 if(m.chase)return t.role==='chaser'?cpuChase(t,r,slow):cpuRun(t,r);
 if(slow&&t.trains)wait(t,Math.round(slow*r()*2));if(t.t>=G.end)return;
 for(const a of m.acts?.(G,t)||[]){if(a.off)continue;const d=m.do(G,t,a.id);if(d&&d.quiz){let ok=true;for(let i=0;i<d.n;i++)ok=ok&&r()<luck;ok?d.ok():d.bad()}return}
 goFor(t,r,noise)}
function bestMove(t,noise=0,r=()=>.5){const m=mode(),gs=m.goals(G,t),run=TT.run(netOf(G),t.at,t.t,-1,9);let b=null;for(const g of gs){if(g.s===t.at)continue;const a=run.best[g.s];if(a===Infinity||a>G.end||g.by&&a>g.by)continue;const v=g.v/(a-t.t+(g.x||0)+20)*(1-noise*r());if(!b||v>b.v)b={v,g,a}}return b&&{...b,j:run.to(b.g.s).sort((x,y)=>x.arr-y.arr)[0]}}
function goFor(t,r,noise){const b=bestMove(t,noise,r);if(!b){wait(t,Math.min(180,G.end-t.t));return}let leg=b.j?.legs[0];if(b.g.l!==undefined){const q=ridesFrom(t.at,t.t,40).find(q=>q.l===b.g.l&&q.stops.at(-1).s===b.g.s);if(q){ride(t,q,q.stops.at(-1).j);return}}if(!leg){wait(t,60);return}ride(t,fromLeg(leg),leg.j)}
function cpuChase(t,r,slow){const run=runner(),s=sighting(run,t.t),rounds=chasers().indexOf(t);if(G.level==='easy')wait(t,Math.round(slow*r()*1.4));if(t.t>=G.end)return;
 let aim=s.s;if(s.first){aim=pick(r,T.filter(x=>dist(x.i,G.start)<500&&x.i!==t.at)).i}else if(s.vague){const c=byCountry[s.c].filter(x=>x!==t.at);const n=c.sort((a,b)=>dist(a,s.s)-dist(b,s.s));const b=TT.run(netOf(G),t.at,t.t).best;n.sort((x,y)=>b[x]-b[y]);aim=pick(r,n.slice(0,mode().cross?3:4))??s.s}
 else if(!mode().always&&t.at===s.s){const n=ridesFrom(s.s,s.t,8).map(q=>q.stops.filter(x=>x.arr<t.t+240).at(-1)).filter(Boolean);aim=n.length?pick(r,n).s:s.s}
 else if(s.e){const best=TT.run(netOf(G),t.at,t.t).best,c=s.e.c.filter(c=>c[2]&&c[1]>s.t&&best[c[0]]<c[1]-2)[0];if(c&&r()<SKILL[G.level][0]+.2){aim=c[0];if(aim===t.at){wait(t,Math.max(10,Math.ceil(c[1]-t.t+3)));return}}else aim=s.e.c.at(-1)[0]}
 if(G.safe&&!mode().job&&(rounds===1||r()<.5)){const left=G.safe.filter(x=>!run.done.some(d=>d.s===x));aim=left.sort((a,b)=>dist(a,s.s)-dist(b,s.s))[0]}
 if(aim===t.at){wait(t,30+Math.round(r()*30));return}
 const j=trip(t.at,aim,t.t);if(!j){wait(t,45);return}if(j.legs[0].dep-t.t>150){wait(t,60);return}ride(t,fromLeg(j.legs[0]),j.legs[0].j)}
function cpuRun(t,r){const m=mode(),cs=chasers().map(c=>posAt(c,Math.max(G.t0,Math.min(c.t-.1,G.t0+Math.floor((t.t-G.t0)/mP())*mP()))).s),far=s=>Math.min(...cs.map(c=>dist(c,s)));let b=null;
 let goals=null;if(G.need){goals=G.safe.filter(s=>!t.done.some(d=>d.s===s));const run=TT.run(netOf(G),t.at,t.t,-1,5);const g=goals.filter(s=>run.best[s]<G.end).sort((x,y)=>run.best[x]-Math.min(600,far(x))*.5-run.best[y]+Math.min(600,far(y))*.5)[0];if(g!==undefined){const j=run.to(g).sort((x,y)=>x.arr-y.arr)[0];if(j&&(j.legs[0].s.at(-1)===g||far(j.legs[0].s.at(-1))>60)&&r()<.85){ride(t,fromLeg(j.legs[0]),j.legs[0].j);runnerStop(t);return}}}
 for(const q of ridesFrom(t.at,t.t,14))for(const e of q.stops){const h=(e.arr-G.t0)/60;if(m.radius&&dist(e.s,G.start)>m.radius(h+1.5))continue;if(e.arr-t.t>400)continue;const v=Math.min(500,far(e.s))+T[e.s].lines.length*12-(q.dep-t.t)*1.5-(t.st.includes(e.s)?120:0)+r()*220-(e.arr-q.dep>200?60:0);if(!b||v>b.v)b={v,q,j:e.j}}
 if(!b||b.v<-50){wait(t,30);return}ride(t,b.q,b.j);runnerStop(t)}
// ---------- hide and seek ----------
const SEEK=[
...[50,100,250].map(k=>({id:'r'+k,b:`Are you within ${k} km of me?`,m:10,f:(h,me)=>dist(h,me)<=k})),
{id:'ns',b:'Are you north of me?',m:5,f:(h,me)=>T[h].lat>T[me].lat},{id:'ew',b:'Are you east of me?',m:5,f:(h,me)=>T[h].lon>T[me].lon},
{id:'c',b:'Are you in the same country as me?',m:5,f:(h,me)=>T[h].c===T[me].c},{id:'l',b:'Does a line from here stop where you are?',m:10,f:(h,me)=>T[h].lines.some(l=>T[me].lines.includes(l))},
{id:'p',b:'Is your town bigger than mine?',m:5,f:(h,me)=>T[h].pop>T[me].pop},{id:'x',b:'Does an Express stop where you are?',m:5,f:h=>T[h].lines.some(l=>L[l].k==='X')},{id:'b',b:'Can you ride straight to another country from there?',m:5,f:h=>T[h].lines.some(l=>L[l].cs.length>1)}];
function askSeek(id){const q=SEEK.find(q=>q.id===id),t=G.teams[0],a=q.f(G.hid,t.at);G.cand=G.cand.filter(h=>q.f(h,t.at)===a);G.qs.unshift(`${q.b} ${a?'Yes':'No'} (asked in ${nm(t.at)})`);say(G,t,`asked: ${q.b} ${a?'Yes':'No'}.`);spend(t,q.m);save();draw()}
function seekStop(t){if(t.at===G.hid){over(true,`Found them in ${nm(G.hid)} after ${dur(t.t-5-G.t0)} and ${G.qs.length} questions.`)}}
function hideStep(){const t=G.teams[0];if(G.over)return;if(G.held){spend(t,60);G.held=0;say(G,t,'lost an hour to a signal failure')}
 const c=G.cand;if(t.at===G.hid)return over(t.t-G.t0>300,`The seeker found you in ${nm(G.hid)} after ${dur(t.t-G.t0)}. ${t.t-G.t0>300?'You lasted more than five hours.':'Last more than five hours to win.'}`);
 if(c.length>2&&!UI.moved){const best=SEEK.map(q=>{const y=c.filter(h=>q.f(h,t.at)).length;return{q,k:Math.max(y,c.length-y)+q.m/8}}).sort((a,b)=>a.k-b.k)[0];if(best.k<c.length*.86){const a=best.q.f(G.hid,t.at);G.cand=c.filter(h=>best.q.f(h,t.at)===a);say(G,t,`asked: ${best.q.b} You had to say ${a?'yes':'no'}. ${G.cand.length} places left`);spend(t,best.q.m+5);return}}
 UI.moved=0;const run=TT.run(netOf(G),t.at,t.t,-1,4),o=c.filter(s=>s!==t.at).sort((a,b)=>run.best[a]-run.best[b])[c.length>4?Math.floor(c.length/3):0];if(o===undefined)return;const j=run.to(o).sort((a,b)=>a.arr-b.arr)[0];if(!j){spend(t,60);return}for(const g of j.legs){ride(t,fromLeg(g),g.j);if(t.at===G.hid)break}G.cand=G.cand.filter(s=>s!==t.at||s===G.hid);
 if(t.t>=G.end)over(true,`You were never found. ${dur(G.end-G.t0)} free.`)}
// ---------- screen ----------
const act=(a,b,c='',off)=>`<button class="act ${c}" data-a="${a}"${off?' disabled':''}>${b}</button>`;
const panel=h=>{document.body.classList.remove('browse');document.body.classList.toggle('playing',!!(G||P||C));$('panel').innerHTML=h};
function scoreRows(){const m=mode();if(m.solo||m.hide)return'';return G.teams.map((t,i)=>{const x=m.chase?(t.role==='runner'?(G.need?`${t.done.length} of ${G.need}`:'running'):'chasing'):m.unit==='€'?'€'+fmt(val(m,i)):m.race?(t.fin?'finished':G.cps.length?`${m.score(G,t)} of ${G.cps.length+1}`:at(t.t,t.at)):`${fmt(val(m,i))} ${m.unit}`;return`<div class="team${!m.chase&&G.turn===i&&!G.over?' on':''}"><i style="background:${DOT[i]}"></i><b>${t.n}</b><span>${x}</span></div>`}).join('')}
const feed=()=>G.log.length?`<details${UI.feed?' open':''} data-d="feed"><summary>What has happened</summary><ul class="feed">${G.log.slice(0,40).map(e=>`<li>${e.w>=0?`<b>${G.teams[e.w].n}</b> `:''}${esc(e.x)}</li>`).join('')}</ul></details>`:'';
function draw(){if(!G)return;const m=mode();if(G.over)return drawOver();if(m.hide&&G.role==='hider')return drawHider();
 const t=G.teams[G.turn||0],two=G.teams.filter(t=>!t.cpu).length>1;G.turn=G.teams.indexOf(t);
 if(UI.quiz)return drawQuiz();if(UI.dep!==undefined&&UI.deps?.[UI.dep])return drawStops(t);if(UI.plan)return drawPlan(t);
 const head=`${scoreRows()}<div class="where"><div><small>${two?t.n+' in':'You are in'}</small><h2>${esc(nm(t.at))}</h2><small>${NAMES[T[t.at].c]}</small></div><div class="clock">${at(t.t,t.at)}<small>day ${dayN(t.t,t.at)}, ${dur(G.end-t.t)} left</small></div></div>`;
 let h=head;
 if(m.solo&&m.score&&!m.race)h+=`<p><b>${m.money?'€':''}${fmt(m.score(G,0))}</b> ${m.money?'in your pocket':m.unit}</p>`;
 if(m.solo&&m.race)h+=`<p>Get to <b>${nm(G.finish)}</b>. The best possible is ${dur(G.par)}; you have used ${dur(t.t-G.t0)}.</p>`;
 if(m.race&&!m.solo)h+=`<p>${G.cps.length?G.cps.every(c=>t.st.includes(c))?`All five visited. Now get to <b>${esc(nm(G.finish))}</b>.`:`Still to visit: ${G.cps.filter(c=>!t.st.includes(c)).map(s=>`<b>${esc(nm(s))}</b>`).join(', ')}. Then finish in <b>${esc(nm(G.finish))}</b>.`:`First to <b>${esc(nm(G.finish))}</b> wins.`}</p>`;
 const acts=m.acts?.(G,t)||[];if(acts.length)h+=acts.map(a=>`<div>${act('do:'+a.id,a.b,'main wide',a.off)}<p class="soft">${a.h||''}</p></div>`).join('');
 if(m.info)h+=m.info(G,t);
 if(m.chase)h+=chaseInfo(t);if(m.hide)h+=seekInfo(t);
 UI.deps=ridesFrom(t.at,t.t,UI.shown||8);let deps=UI.deps;if(m.wait){deps=UI.deps=deps.filter(d=>d.dep-t.t<=m.wait);if(!deps.length){finish();save();return draw()}}
 h+=`<h3>Next trains</h3>${deps.map((q,i)=>`<button class="row" data-a="dep:${i}"><b>${at(q.dep,t.at)}</b>${tag(L[q.l])}<span class="g">${esc(nm(q.stops.at(-1).s))}<small>${q.stops.length>1?'via '+q.stops.slice(0,-1).sort((a,b)=>T[a.s].t-T[b.s].t).slice(0,2).map(s=>esc(nm(s.s))).join(', '):'no stops on the way'}</small></span></button>`).join('')||'<p>No trains from here.</p>'}
 ${m.wait?'':`<button class="text" data-a="more">More trains</button>`}
 <label for="goto">Or go straight somewhere</label><div class="go"><input id="goto" list="stations" placeholder="A station" autocomplete="off">${act('goto','Show me')}</div>
 ${m.wait?'':`<div class="acts">${act('wait:30','Wait 30 min')}${act('wait:120','Wait 2 h')}${UBR.TT.mod(t.t+netOf(G).off(T[t.at]),1440)>1200||UBR.TT.mod(t.t+netOf(G).off(T[t.at]),1440)<360?act('morning','Wait until 07:00'):''}</div>`}
 ${m.goals&&!m.chase?`<button class="text" data-a="hint">What would you do?</button>`:''}${UI.hint?`<div class="note"><p>${UI.hint}</p></div>`:''}
 ${feed()}<details><summary>How this game works</summary>${rulesOf(G.mode)}</details><button class="text" data-a="quit">Stop this game</button>`;
 panel(h);mapGame(t)}
function chaseInfo(t){const m=mode(),r=runner();let h='';
 if(t.role==='runner'){const c=chasers();if(m.always)h+=`<p>The chaser can see you. ${t.power?`You have ${t.power} power-up${t.power>1?'s':''} left.`:'You have no power-ups left.'}</p>${t.power?`<div class="acts">${act('radar','Look for the chaser')}${act('cloak','Go dark for 90 min')}</div>`:''}${UI.radar?`<div class="note"><p>${UI.radar}</p></div>`:''}`;
  else{const k=Math.max(G.t0,G.t0+Math.floor((t.t-G.t0)/mP())*mP());h+=`<div class="note">${c.map(c=>{const p=posAt(c,Math.min(k,c.t-.1));return`<p>${c.n} at ${at(k,p.s)}: ${p.l!==undefined?`on ${L[p.l].i}, next stop ${esc(nm(p.s))}`:`in ${esc(nm(p.s))}`}.</p>`}).join('')}${m.ping?`<p>They next hear ${m.vague?'which country you are in':'where you are'} in ${dur(m.ping-(t.t-G.t0)%m.ping)}.</p>`:m.cross?'<p>They only hear when and where you cross a border.</p>':'<p>They only hear about the alarms.</p>'}</div>`}
  if(G.need)h+=`<p>${m.job?`Jobs done: ${t.done.length} of 3. Targets`:mode().two2?'Your goal':'Safe houses'}: ${G.safe.filter(s=>!t.done.some(d=>d.s===s)).map(s=>`<button class="text" style="display:inline;min-height:0" data-a="to:${s}">${esc(nm(s))}</button>`).join(', ')}</p>`}
 else{const s=sighting(r,t.t);h+=`<div class="note"><p>${s.first?'The runner has not crossed a border yet.':`At ${at(s.t,s.s)} the runner was ${s.vague?'in '+the(s.c):s.l!==undefined?`on ${L[s.l].i}, next stop ${esc(nm(s.s))}`:'in '+esc(nm(s.s))}.`}</p></div>`;if(G.need)h+=`<p>The runner wants to reach ${joinList(G.safe.map(s=>esc(nm(s))))}${m.job?', three of them':''}.</p>`}
 if(m.radius){const hr=(t.t-G.t0)/60;h+=`<p>The net reaches ${m.radius(hr)} km from ${esc(nm(G.start))}. It ${hr<12?`shrinks to ${m.radius(hr+3)} km in ${dur(180-(t.t-G.t0)%180)}`:'will not shrink again'}.</p>`}
 return h}
function seekInfo(t){return`<p>They are hiding within three hours of ${esc(nm(G.start))}. <b>${G.cand.length}</b> ${G.cand.length===1?'place fits':'places fit'} what you know, shown in red.</p><details${UI.ask!==false?' open':''} data-d="ask"><summary>Ask a question</summary>${SEEK.map(q=>`<button class="row" data-a="ask:${q.id}"><span class="g">${q.b}</span><span class="r">${q.m} min</span></button>`).join('')}</details>${G.qs.length?`<ul class="feed">${G.qs.slice(0,4).map(q=>`<li>${esc(q)}</li>`).join('')}</ul>`:''}`}
function drawStops(t){const q=UI.deps[UI.dep],l=L[q.l];panel(`<button class="back" data-a="back">Back</button><h2>${tag(l)} ${esc(l.n)}</h2><p>${KIND[l.k]} leaving ${esc(nm(t.at))} at ${at(q.dep,t.at)}. Where will you get off?</p>${q.stops.map((s,i)=>`<button class="row" data-a="off:${i}"><b>${at(s.arr,s.s)}</b><span class="g">${esc(nm(s.s))}<small>${NAMES[T[s.s].c]}${s.arr>G.end?', after time runs out':''}</small></span><span class="r">${dur(s.arr-q.dep)}</span></button>`).join('')}`);
 M.set({paths:[{seq:q.R.st.slice(q.i,q.stops.at(-1).j+1),c:'hot'}],marks:[{s:t.at,c:'hot',n:nm(t.at)},...q.stops.map(s=>({s:s.s,c:'line',r:5,n:nm(s.s)}))],only:null,extra:null});M.fit([t.at,...q.stops.map(s=>s.s)],.9)}
function drawPlan(t){const p=UI.plan;if(!p.j){panel(`<button class="back" data-a="back">Back</button><h2>${esc(nm(p.to))}</h2><p>There is no train that gets there from here${G.no?' under these rules':''}.</p>`);return}
 const g=p.j.legs[0];panel(`<button class="back" data-a="back">Back</button><h2>To ${esc(nm(p.to))}</h2><p>There at ${at(p.j.arr,p.to)}, in ${dur(p.j.arr-t.t)} from now.${p.j.arr>G.end?' <b>That is after time runs out.</b>':''}</p>${UBR.legsHtml(p.j,netOf(G))}${act('go1',p.j.legs.length>1?`Take the first train, to ${esc(nm(g.s.at(-1)))}`:'Take this train','main wide')}`);
 M.set({paths:p.j.legs.map(g=>({seq:g.s,c:'hot'})),marks:[{s:t.at,c:'hot',n:nm(t.at)},...p.j.legs.map(g=>({s:g.s.at(-1),c:'line',n:nm(g.s.at(-1))}))],only:null,extra:null});M.fit(p.j.legs.flatMap(g=>g.s),.9)}
function drawQuiz(){const q=UI.quiz;panel(`<h2>${esc(q.q.q)}</h2>${q.left>1?`<p class="soft">Question ${q.n-q.left+1} of ${q.n}</p>`:''}<div class="opts">${q.q.a.map((a,i)=>`<button data-a="ans:${i}" class="${q.done!==undefined?(i===q.q.c?'yes':i===q.done?'no':''):''}"${q.done!==undefined?' disabled':''}>${esc(a)}</button>`).join('')}</div>${q.done!==undefined?`<p>${q.done===q.q.c?'<b class="good">Right.</b>':'<b class="err">Not quite.</b>'} ${esc(q.q.why)}</p>${act('qnext','Go on','main wide')}`:''}`)}
function drawOver(){const o=G.over,m=mode(),t=G.teams.find(t=>!t.cpu),top=store.get('rush-stats',{}).top?.[G.mode];panel(`<h2>${m.solo?(o.stars===3?'Superb':o.stars===2?'Very good':o.stars===1?'Nicely done':'So close'):o.txt==='A draw.'?'Even':o.win?'You won':'Not this time'}</h2>${o.stars!==undefined?`<div class="stars" role="img" aria-label="${o.stars} of 3 stars">${'★'.repeat(o.stars)}<span>${'★'.repeat(3-o.stars)}</span></div>`:''}<p>${esc(o.txt)}</p>${scoreRows()}<p class="soft">You took ${t.trains} trains over ${fmt(t.km)} km${top&&m.solo&&!m.race?`. Your best is ${m.money?'€':''}${fmt(top)}`:''}.</p>
 ${G.camp!==undefined?act('camp','Back to the journey','main wide'):act('again','Play again','main wide')}<div class="acts">${act('home','All games')}</div>${feed()}`);
 const paths=G.teams.flatMap((t,i)=>(t.path||[]).map(s=>({seq:s,c:DOT[i]})));M.set({paths,marks:[...G.teams.map((t,i)=>({s:t.at,c:DOT[i],n:nm(t.at)})),...(G.hid!==undefined?[{s:G.hid,c:'hot',n:nm(G.hid)}]:[])],only:null,extra:null,fills:m.fills?.(G)||null});const all=paths.flatMap(p=>p.seq);if(all.length)M.fit(all,.8)}
function drawHider(){const t=G.teams[0];if(G.hid===undefined){panel(`<h2>Where will you hide?</h2><p>Pick a station within three hours of ${esc(nm(G.start))}. Tap one of the red dots.</p>${UI.hide!==undefined?`<div class="note"><p><b>${esc(nm(UI.hide))}</b>, ${NAMES[T[UI.hide].c]}</p></div>${act('hidehere','Hide here','main wide')}`:''}<button class="text" data-a="quit">Stop this game</button>`);M.set({only:new Set(G.pool),marks:[{s:G.start,c:'line',n:nm(G.start)},...(UI.hide!==undefined?[{s:UI.hide,c:'gold',n:nm(UI.hide)}]:[])],paths:[],fills:null,extra:null});if(!UI.fit){UI.fit=1;M.fit(G.pool,.8)}return}
 panel(`<div class="where"><div><small>You are hiding in</small><h2>${esc(nm(G.hid))}</h2></div><div class="clock">${dur(t.t-G.t0)}<small>so far</small></div></div><p>The seeker is in <b>${esc(nm(t.at))}</b> and thinks ${G.cand.length} ${G.cand.length===1?'place is':'places are'} possible. Last five hours to win.</p>${act('hstep','What do they do next?','main wide')}<div class="acts">${act('delay',`Delay their next train (${G.delay} left)`,'',!G.delay||G.held)}</div><ul class="feed">${G.log.slice(0,12).map(e=>`<li>They ${esc(e.x)}</li>`).join('')}</ul><button class="text" data-a="quit">Stop this game</button>`);
 M.set({only:new Set(G.cand),marks:[{s:G.hid,c:'gold',n:nm(G.hid)},{s:t.at,c:'line',n:'Seeker'}],paths:(t.path||[]).slice(-3).map(s=>({seq:s,c:'line'})),fills:null,extra:null})}
function mapGame(t){const m=mode(),ti=G.teams.indexOf(t);const marks=[...(m.marks?.(G,t)||[])];if(G.safe)G.safe.forEach(s=>marks.push({s,c:'gold',n:nm(s)}));
 if(m.chase){if(t.role==='chaser'){const s=sighting(runner(),t.t);if(!s.vague)marks.push({s:s.s,c:'hot',n:'Runner '+at(s.t,s.s)})}else if(!m.always){const k=G.t0+Math.floor((t.t-G.t0)/mP())*mP();chasers().forEach(c=>{const p=posAt(c,Math.min(k,c.t-.1));marks.push({s:p.s,c:'hot',n:c.n})})}else if(UI.radarS!==undefined)marks.push({s:UI.radarS,c:'hot',n:'Chaser'})}
 else G.teams.forEach((o,i)=>{if(i!==ti&&o.at!==t.at)marks.push({s:o.at,c:DOT[i],n:o.n})});marks.push({s:t.at,c:DOT[ti],r:9,n:nm(t.at)});
 let fills=m.fills?.(G)||null;if(m.chase&&t.role==='chaser'){const s=sighting(runner(),t.t);if(s.vague&&!s.first)fills={[s.c]:'rgba(226,19,47,.3)'}}
 const rad=m.radius?m.radius((t.t-G.t0)/60):0;
 M.set({fills,marks,paths:[...(m.paths?.(G)||[]),...(m.paths?[]:(t.path||[]).slice(-6).map(s=>({seq:s,c:DOT[ti],w:3,a:.55})))],only:m.hide?new Set(G.cand):null,extra:rad?(cx,M)=>{const s=T[G.start],[x,y]=M.scr(s.x,s.y);cx.beginPath();cx.arc(x,y,rad*2*M.v.k,0,7);cx.strokeStyle=M.C.hot;cx.lineWidth=3;cx.setLineDash([8,7]);cx.stroke();cx.setLineDash([])}:null});
 if(UI.at!==t.at||UI.who!==ti){UI.at=t.at;UI.who=ti;const near=T.filter(s=>dist(s.i,t.at)<520).map(s=>s.i);M.fit(m.hide?[...G.pool,t.at]:near,.7)}}
const FAMR={race:['Get off in each place, in any order you like, and then go to the finish.','Whoever gets there earliest on the clock wins.'],chase:['You are caught when you and a chaser are in the same station at the same time, or on the same train.','The runner has a 45 minute start, except in Three-Way Tag, where the chasers begin somewhere else. If the computer plays to win, there are two chasers.','A chaser on the platform also catches you when your train calls there.'],hide:['Each question takes five or ten minutes.','You find them by getting off where they are hiding.','Red dots are the places that still fit the answers.']};
const rulesOf=k=>{const m=MODES[k];return`<p>${m.b}</p><ul class="feed">${(m.chase?FAMR.chase:m.hide?FAMR.hide:m.race?FAMR.race:[]).concat(['Ride any train on the board and choose where to get off. The clock moves to when you arrive.',m.solo||m.hide?'Trains run to the same timetable as the map, with each country in its own time zone.':'Whoever is earliest on the clock moves next, so waiting and slow trains cost you turns.']).map(x=>`<li>${x}</li>`).join('')}</ul>`};
const ACT={
 dep(i){UI.dep=+i;draw()},back(){UI.dep=undefined;UI.plan=null;UI.at=null;draw()},more(){UI.shown=(UI.shown||8)+12;draw()},
 off(i){const q=UI.deps[UI.dep];moveTo(q,q.stops[+i].j)},go1(){const g=UI.plan.j.legs[0];moveTo(fromLeg(g),g.j)},
 to(s){const t=G.teams[G.turn];if(+s===t.at)return UBR.toast('You are already there.');UI.plan={to:+s,j:trip(t.at,+s,t.t)};draw()},
 goto(){const s=UBR.find($('goto').value);if(s===null)return UBR.toast('No station with that name.');ACT.to(s)},
 wait(m){const t=G.teams[G.turn];wait(t,+m);clean();step()},morning(){const t=G.teams[G.turn],l=TT.mod(t.t+netOf(G).off(T[t.at]),1440);wait(t,TT.mod(420-l,1440));clean();step()},
 do(id){const t=G.teams[G.turn],d=mode().do(G,t,id);if(d&&d.quiz){const r=rng(G.seed+t.t+d.quiz);UI.quiz={d,n:d.n,left:d.n,r,q:Quiz.make(r,d.quiz)};draw()}else{clean();step()}},
 ans(i){UI.quiz.done=+i;draw()},qnext(){const q=UI.quiz;if(q.done!==q.q.c){q.d.bad();UI.quiz=null;clean();return step()}if(--q.left>0){q.q=Quiz.make(q.r,q.d.quiz);q.done=undefined;return draw()}q.d.ok();UI.quiz=null;clean();step()},
 hint(){const t=G.teams[G.turn],b=bestMove(t);UI.hint=b?`Head for ${esc(nm(b.g.s))}. ${b.j?`Take ${L[b.j.legs[0].l].i} at ${at(b.j.legs[0].dep,t.at)} to ${esc(nm(b.j.legs[0].s.at(-1)))}.`:''}`:'Nothing left is in reach before time runs out.';draw()},
 ask(id){askSeek(id)},hidehere(){G.hid=UI.hide;G.cand=[...G.pool];save();draw()},hstep(){hideStep();save();draw()},delay(){G.delay--;G.held=1;draw()},
 radar(){const t=G.teams[G.turn],c=chasers()[0],p=posAt(c,Math.min(t.t,c.t-.1));t.power--;UI.radarS=p.s;UI.radar=`At ${at(t.t,p.s)} the chaser was ${p.l!==undefined?`on ${L[p.l].i}, next stop ${esc(nm(p.s))}`:'in '+esc(nm(p.s))}.`;save();draw()},
 cloak(){const t=G.teams[G.turn];t.power--;t.cloak.push([t.t,t.t+90]);UI.radar='You are dark for the next 90 minutes.';save();draw()},
 quit(){G=null;save();Start.home()},home(){G=null;Start.home()},again(){const k=G.mode;G=null;Start.setup(k)},camp(){G=null;Start.camp()}};
const clean=()=>{UI={shown:8,feed:UI.feed,ask:UI.ask,at:UI.at,who:UI.who}};
function moveTo(q,j){const t=G.teams[G.turn];ride(t,q,j);clean();if(t.role==='runner')runnerStop(t);if(mode().hide)seekStop(t);if(!G.over&&mode().hide&&t.t>=G.end)over(false,`Time ran out. They were in ${nm(G.hid)}.`);step()}
