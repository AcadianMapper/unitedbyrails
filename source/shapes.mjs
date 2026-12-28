// Detailed outline of each country for the country map, one file each. Needs geo/countries-10m.json (world-atlas).
import fs from 'fs';import * as topo from 'topojson-client';import {geoAzimuthalEqualArea,geoPath} from 'd3-geo';
const w=JSON.parse(fs.readFileSync('geo/countries-10m.json')),fc=topo.feature(w,w.objects.countries).features;
const C={AL:'Albania',AD:'Andorra',AM:'Armenia',AT:'Austria',AZ:'Azerbaijan',BY:'Belarus',BE:'Belgium',BA:'Bosnia and Herz.',BG:'Bulgaria',HR:'Croatia',CY:'Cyprus',CZ:'Czechia',DK:'Denmark',EE:'Estonia',FI:'Finland',FR:'France',GE:'Georgia',DE:'Germany',GR:'Greece',HU:'Hungary',IS:'Iceland',IE:'Ireland',IT:'Italy',XK:'Kosovo',LV:'Latvia',LI:'Liechtenstein',LT:'Lithuania',LU:'Luxembourg',MT:'Malta',MD:'Moldova',MC:'Monaco',ME:'Montenegro',NL:'Netherlands',MK:'Macedonia',NO:'Norway',PL:'Poland',PT:'Portugal',RO:'Romania',RU:'Russia',SM:'San Marino',RS:'Serbia',SK:'Slovakia',SI:'Slovenia',ES:'Spain',SE:'Sweden',CH:'Switzerland',TR:'Turkey',UA:'Ukraine',GB:'United Kingdom',VA:'Vatican'};
const mp=g=>g.type==='Polygon'?[g.coordinates]:g.coordinates;
const inside=(pt,ring)=>{let c=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const[a,b]=ring[i],[x,y]=ring[j];if((b>pt[1])!==(y>pt[1])&&pt[0]<(x-a)*(pt[1]-b)/(y-b)+a)c=!c}return c};
const by=n=>fc.find(f=>f.properties.name===n);
{const ru=by('Russia'),ua=by('Ukraine'),cr=mp(ru.geometry).filter(p=>inside([34.3,45.2],p[0]));console.log('crimea',cr.length);ru.geometry={type:'MultiPolygon',coordinates:mp(ru.geometry).filter(p=>!cr.includes(p))};ua.geometry={type:'MultiPolygon',coordinates:[...mp(ua.geometry),...cr]};
const cy=by('Cyprus');cy.geometry={type:'MultiPolygon',coordinates:[...mp(cy.geometry),...['N. Cyprus','Cyprus U.N. Buffer Zone'].flatMap(n=>by(n)?mp(by(n).geometry):[])]}}
const pr=geoAzimuthalEqualArea().rotate([-14,-51]).scale(12742).translate([0,0]).precision(1).clipExtent([[-5200,-5000],[6600,4900]]);
const dp=(p,e)=>{if(p.length<3)return p;let m=0,j=0;const a=p[0],b=p.at(-1),dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy||1;for(let i=1;i<p.length-1;i++){const t=Math.max(0,Math.min(1,((p[i][0]-a[0])*dx+(p[i][1]-a[1])*dy)/l)),d=Math.hypot(p[i][0]-a[0]-t*dx,p[i][1]-a[1]-t*dy);if(d>m){m=d;j=i}}return m<e?[a,b]:[...dp(p.slice(0,j+1),e).slice(0,-1),...dp(p.slice(j),e)]};
fs.mkdirSync('../country/shapes',{recursive:true});let sum=0;
for(const c in C){const f=by(C[c]);if(!f){console.log('no',c);continue}const d=geoPath(pr).digits(1)(f)||'';let o='';
 for(const r of d.split('M').filter(Boolean)){const pts=r.replace('Z','').split('L').map(q=>q.split(',').map(Number));if(pts.length<4)continue;const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),size=Math.max(...xs)-Math.min(...xs)+Math.max(...ys)-Math.min(...ys);const small=['MC','VA','SM','MT','LI'].includes(c);if(size<(small?0:4))continue;const h=pts.length>>1,e=small?.05:Math.min(2,.5+0),q=[...dp(pts.slice(0,h+1),e).slice(0,-1),...dp(pts.slice(h),e)];o+='M'+q.map(p=>p.map(z=>small?z:Math.round(z*2)/2).join(',')).join('L')+'Z'}
 fs.writeFileSync('../country/shapes/'+c+'.txt',o);sum+=o.length}
console.log('total',sum);
