# Builds ../map/depth.js: each country's own towns and local lines, from countries/*.txt
import csv,json,math,glob,os,re
from rail import gc,route
S=12742;L0=math.radians(14);P0=math.radians(51)
def proj(p):
    l,f=math.radians(p[0])-L0,math.radians(p[1]);k=math.sqrt(2/(1+math.sin(P0)*math.sin(f)+math.cos(P0)*math.cos(f)*math.cos(l)))
    return S*k*math.cos(f)*math.sin(l),-S*k*(math.cos(P0)*math.sin(f)-math.sin(P0)*math.cos(f)*math.cos(l))
def dp(p,e):
    if len(p)<3:return p
    a,b=p[0],p[-1];dx,dy=b[0]-a[0],b[1]-a[1];l=dx*dx+dy*dy or 1;m=j=0
    for i in range(1,len(p)-1):
        t=max(0,min(1,((p[i][0]-a[0])*dx+(p[i][1]-a[1])*dy)/l));d=math.hypot(p[i][0]-a[0]-t*dx,p[i][1]-a[1]-t*dy)
        if d>m:m,j=d,i
    return [a,b] if m<e else dp(p[:j+1],e)[:-1]+dp(p[j:],e)
nat={}
for i,l in enumerate(open('stations.txt')):
    n,loc,c,la,lo,t=l.rstrip('\n').split('|');nat[n]=(i,(float(lo),float(la)),c)
natlines=set()
for l in open('lines.txt'):
    s=l.rstrip('\n').split('|')[3].split(',')
    if l[0] not in 'NF': natlines|={frozenset(x) for x in zip(s,s[1:])}
csvs={}
for r in csv.DictReader(open('geo/stations-eu.csv'),delimiter=';'):
    if r['latitude']:csvs.setdefault((r['country'],r['name']),(float(r['longitude']),float(r['latitude'])))
KIND={'fast':(110,30),'main':(90,60),'local':(60,60),'mountain':(34,60)}
out={}
for f in sorted(glob.glob('countries/*.txt')):
    c=os.path.basename(f)[:2];pk=dict(intro='',facts=[],trips=[],st=[],tr=[],ln=[],off=[]);names={};ids={};pos={};seen={}
    def look(q):
        if q[0]=='@':
            la,lo,cc=q[1:].split(',');return (float(lo),float(la)),cc
        n,_,cc=q.partition('@');cc=cc or c
        return csvs[(cc,n)],cc
    def sid(n):
        if n in ids:return ids[n]
        if n in nat:ids[n]=nat[n][0];pos[n]=nat[n][1];return ids[n]
        src,loc,t=names.get(n,(n,'',4));p,cc=look(src);x,y=proj(p);ids[n]=10000+len(pk['st']);pos[n]=p
        pk['st'].append([n,loc,cc,round(x),round(y),t]);return ids[n]
    for raw in open(f):
        l=raw.strip()
        if not l or l[0]=='#':continue
        k,v=l.split(': ',1)
        if k=='intro':pk['intro']=v
        elif k=='fact':pk['facts'].append(v)
        elif k=='trip':pk['trips'].append(v.split('|'))
        elif k=='name':
            n,r=v.split(' = ');a,loc,t=r.split('|');names[n]=(a,loc,int(t))
        elif k=='line':
            n,kd,s=v.split('|');sp,ev=KIND[kd];stops=[];via=[]
            for x in s.split(','):
                if x[0]=='(':via.append(look(x[1:-1])[0]);continue
                sid(x)
                if stops:
                    a=stops[-1];key=frozenset((a,x))
                    if key not in natlines and key not in seen:
                        g=gc(pos[a],pos[x]);r=None if via else route(pos[a],pos[x])
                        if r and r[1]<g*1.9+4:pts,km=r
                        else:
                            # follow real track between the places given, and go straight where there is none
                            w=[pos[a]]+via+[pos[x]];pts=[w[0]];km=0
                            for u,z in zip(w,w[1:]):
                                d=gc(u,z);r=route(u,z) if via else None
                                if r and r[1]<d*1.6+3:pts+=r[0][1:];km+=r[1]
                                else:pts.append(z);km+=d*(1.22 if via else 1.15)
                            (via or print(c,'straight',a,x,round(g)))
                        q=[[round(z) for z in w] for w in dp([proj(w) for w in pts],.6)];fl=q[0][:]
                        for u,w in zip(q,q[1:]):fl+=[w[0]-u[0],w[1]-u[1]]
                        seen[key]=1;pk['tr'].append(dict(a=ids[a],b=ids[x],k=max(1,round(km)),g=max(1,round(g)),n=0,y=0,p=fl))
                stops.append(x);via=[]
            pk['ln'].append(dict(i=c+str(len(pk['ln'])+1),k='R',c=c,n=n,y=2030,v=sp,h=ev,s=[ids[x] for x in stops]));pk['off'].append(0)
    for t in pk['trips']:
        for n in t[1:3]: assert n in ids or n in nat,n
    out[c]=pk;print(c,len(pk['st']),'stations',len(pk['ln']),'lines')
js='// Towns and local lines for each country, built by source/depth.py. Loading this after data.js and times.js adds them to the network.\n// Station numbers from 10000 are the country\'s own.\nconst DEPTH={\n'+',\n'.join(json.dumps(c)+':'+json.dumps(p,ensure_ascii=False,separators=(',',':')) for c,p in out.items())+'\n};\n'
js+='''for(const c in DEPTH){const p=DEPTH[c],own=p.st.map(s=>{const i=ST.findIndex(t=>t[0]===s[0]&&t[2]===s[2]);return i<0?ST.push(s)-1:i}),z=i=>i<10000?i:own[i-10000];TR.push(...p.tr.map(e=>({...e,a:z(e.a),b:z(e.b)})));LN.push(...p.ln.map(l=>({...l,s:l.s.map(z)})));OFFSETS.push(...p.off)}
'''
open('../map/depth.js','w').write(js)
