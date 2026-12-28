// Clicks, typing and start-up for the Companion.
const ACT={
 view(v){show(v)},clear(){S.js=null;S.kept=0;trip()},plan(){const a=read('from','where from');if(a===null)return;const b=read('to','where to');if(b===null)return;if(a===b)return UBR.toast('Those are the same place.');S.time=null;plan(a,b)},go(x){const[a,b]=x.split('-').map(Number);S.time='08:00';plan(a,b)},pick(i){S.pick=+i;trip()},
 stamp(){stamp(S.js[S.pick])},addpass(){Q.list=[{a:S.a,b:S.b},{a:S.b,b:S.a}].concat(Q.list).slice(0,12).map((t,i)=>({...t,day:i}));store.set('ticket-trips',Q.list);show('passes')},
 bmore(){B.n=(B.n||10)+15;board()},say(){speak()},rate(r){LV.rate=+r;live()},
 pall(){P_.all=true;passport()},pdel(i){const l=log();l.splice(+i,1);store.set('passport',l);passport()},padd(){const a=read('pf','where from');if(a===null)return;const b=read('pt','where to');if(b===null||a===b)return;const j=TT.journeys(N(),a,b,2880+480-N().off(T[a]),1)[0];if(!j)return UBR.toast('No trains found between those two.');stamp(j);passport()},
 qadd(){const a=read('qf','where from');if(a===null)return;const b=read('qt','where to');if(b===null||a===b)return;Q.list.push({a,b});if($('qr').checked)Q.list.push({a:b,b:a});Q.list.forEach((t,i)=>t.day=i);store.set('ticket-trips',Q.list);passes()},qdel(i){Q.list.splice(+i,1);store.set('ticket-trips',Q.list);passes()},
 look(i){PO.s=+i;poster()},psave(){const svg=posterSvg().replace('<svg ','<svg width="1200" height="1700" '),im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=1200;c.height=1700;c.getContext('2d').drawImage(im,0,0);const a=document.createElement('a');a.download=`${L[PO.l].n}.png`;a.href=c.toDataURL('image/png');a.click()};im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)},
 ty(x){const[f,a]=x.split(':');TY[f](a)}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const[f,a]=b.dataset.a.split(/:(.*)/),y=$('panel').scrollTop;ACT[f]?.(a);if(!['view','clear','plan','go','addpass'].includes(f))$('panel').scrollTop=y});
document.addEventListener('change',e=>{const i=e.target.id,v=e.target.value;if(i==='ptime'&&v){S.time=v;plan(S.a,S.b)}else if(i==='bst'){const s=find(v);if(s!==null){B.s=s;store.set('home-station',s);B.n=10;board()}else UBR.toast('No station with that name.')}else if(i==='wc'){W.c=v||null;words()}else if(i==='pol'){PO.l=+v;PO.t='';poster()}});
document.addEventListener('input',e=>{if(e.target.id==='pot'){PO.t=e.target.value;$('stage').innerHTML=posterSvg()}});
document.addEventListener('toggle',e=>{if(e.target.dataset?.d==='say')B.say=e.target.open},true);
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&['from','to'].includes(e.target.id)&&$('to').value&&$('from').value)ACT.plan()});
document.addEventListener('names',()=>VIEW[V]());
UBR.header('Rail Companion','Plan it, ride it, remember it','companion/');$('tabs').innerHTML=TABS.map(([k,n])=>`<button data-a="view:${k}">${n}</button>`).join('');UBR.fillList();
M=UBR.createMap($('map'),{onTap(s,x,y){
 if(V==='live'){const[px,py]=M.scr(x,y);let b=null,bd=16;for(const[a,c,q]of LV.dots||[]){const d=Math.hypot(a-px,c-py);if(d<bd){bd=d;b=q}}LV.sel=b?b.t:null;selLive()}
 else if(V==='words'){if(s!==null){W.c=SPEAK[T[s].c]?T[s].c:W.c;words();return}let b=null,bd=600;for(const t of T){const d=Math.hypot(t.x-x,t.y-y);if(d<bd&&SPEAK[t.c]){bd=d;b=t.c}}if(b){W.c=b;words()}}
 else if(s===null)return;else if(V==='board'){B.s=s;store.set('home-station',s);board()}
 else if(V==='trip'&&!S.js){const f=$('from'),t=$('to');if(!f.value){f.value=label(s);t.focus()}else{t.value=label(s)}S.from=f.value;S.to=t.value;M.set({marks:[f,t].map(e=>find(e.value)).filter(i=>i!==null).map(s=>({s,n:nm(s)}))})}}});UBR.zoomButtons(M);
setInterval(()=>{if(V==='board'&&document.activeElement?.id!=='bst'&&!document.hidden){const y=$('panel').scrollTop;board();$('panel').scrollTop=y}},30000);
$('brand').onclick=()=>{S.js=null;show('trip')};show(location.hash.slice(1)||'trip');addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(h!==V)show(h)});
