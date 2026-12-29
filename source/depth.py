# Builds geo/depth.js: each country's own towns and local lines, from countries/*.txt. local-times.mjs then writes ../country/local/.
# Towns come from geo/stations-eu.csv (trainline) and geo/places.txt (GeoNames, through cities.json).
import csv,json,math,glob,os,re,unicodedata,collections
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
fold=lambda s:re.sub(r'[^a-z0-9]+',' ',unicodedata.normalize('NFD',s.replace('ł','l').replace('Ł','L').replace('ø','o').replace('Ø','O').replace('ı','i').replace('ß','ss').replace('đ','d').replace('æ','ae')).encode('ascii','ignore').decode().lower()).strip()
towns=collections.defaultdict(list);halts=collections.defaultdict(list)
for l in open('geo/places.txt'):
    cc,n,la,lo=l.rstrip('\n').split('|');towns[cc,fold(n)].append((float(lo),float(la)))
for (cc,n),p in csvs.items():
    halts[cc,fold(re.sub(r' (Hbf|Hauptbahnhof|Bahnhof|hl\.n\.|Główny|St|C)$','',n))].append(p)
def find(q,c,close):
    # a town by its name: the one nearest to its neighbours on the line, and its station when that is known
    n,_,cc=q.partition('@');cc=cc or c;a,b=towns[cc,fold(n)],halts[cc,fold(n)];o=a or b
    if not o:return None
    if close:o=sorted(o,key=lambda p:min(gc(p,z) for z in close))
    p=o[0];h=sorted((gc(p,z),z) for z in b)
    return h[0][1] if h and h[0][0]<9 else p
KIND={'express':(0,60),'fast':(110,30),'main':(90,60),'local':(60,60),'mountain':(34,60)}
out={};straight=[]
for f in sorted(glob.glob('countries/*.txt')):
    c=os.path.basename(f)[:2];pk=dict(intro='',facts=[],trips=[],st=[],tr=[],ln=[],off=[]);names={};ids={};pos={};seen={};big=set();auto={};lost=[]
    def look(q):
        if q[0]=='@':
            la,lo,cc=q[1:].split(',');return (float(lo),float(la)),cc
        if q in auto:return auto[q],(q.partition('@')[2] or c)
        n,_,cc=q.partition('@');cc=cc or c
        return csvs[(cc,n)],cc
    def sid(n):
        if n in ids:return ids[n]
        if n in nat:ids[n]=nat[n][0];pos[n]=nat[n][1];return ids[n]
        src,loc,t=names.get(n,(n,'',3 if n in big else 4));p,cc=look(src);n0=n;n=n.partition('@')[0];x,y=proj(p);ids[n0]=ids[n]=10000+len(pk['st']);pos[n0]=pos[n]=p
        pk['st'].append([n,loc,cc,round(x),round(y),t]);return ids[n0]
    for raw in open(f):
        l=raw.strip()
        if not l or l[0]=='#':continue
        k,v=l.split(': ',1)
        if k=='intro':pk['intro']=v
        elif k=='fact':pk['facts'].append(v)
        elif k=='trip':pk['trips'].append(v.split('|'))
        elif k=='name':
            n,r=v.split(' = ');a,loc,t=r.split('|');names[n]=(a,loc,int(t))
        elif k=='big':big=set(v.split(', '))
        elif k=='line':
            if c not in('AT','CH','IT'):
                xs=[x.strip('()') for x in v.split('|')[2].split(',')]
                kn=lambda x:nat[x][1] if x in nat else look(names[x][0])[0] if x in names else auto.get(x)
                for turn in(1,2):
                    for i,x in enumerate(xs):
                        if x in nat or x in names or x in auto:continue
                        near_=[p for p in map(kn,xs[max(0,i-1):i]+xs[i+1:i+2]) if p] or [p for p in map(kn,xs) if p]
                        if not near_ and turn==1:continue
                        p=find(x,c,near_)
                        if p:auto[x]=p
                        elif x not in lost:lost.append(x)
                if any(x in lost for x in xs):continue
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
                            (via or straight.append((c,a,x,round(g))))
                        if g>(330 if c in('RU','TR','SE','NO') else 190):print('FAR',c,n,a,x,round(g))
                        q=[[round(z) for z in w] for w in dp([proj(w) for w in pts],.6)];fl=q[0][:]
                        for u,w in zip(q,q[1:]):fl+=[w[0]-u[0],w[1]-u[1]]
                        seen[key]=1;pk['tr'].append(dict(a=ids[a],b=ids[x],k=max(1,round(km)),g=max(1,round(g)),n=0,y=0,p=fl))
                stops.append(x);via=[]
            pk['ln'].append(dict(i=('H'+str(1+sum(l['k']=='X' for l in pk['ln'])) if kd=='express' else c+str(len(pk['ln'])+1)),k='X' if kd=='express' else 'R',c=c,n=n,y=2030,v=sp,h=ev,s=[ids[x] for x in stops]));pk['off'].append(0)
    if lost:print('LOST',c,lost)
    for t in pk['trips']:
        for n in t[1:3]:
            if not(n in ids or n in nat):print('TRIP',c,n)
    for b in big-set(ids):print('BIG',c,b)
    out[c]=pk;print(c,len(pk['st']),'stations',len(pk['ln']),'lines')
js='const DEPTH={\n'+',\n'.join(json.dumps(c)+':'+json.dumps(p,ensure_ascii=False,separators=(',',':')) for c,p in out.items())+'\n};\n'
js+='''for(const c in DEPTH){const p=DEPTH[c],own=p.st.map(s=>{const i=ST.findIndex(t=>t[0]===s[0]&&t[2]===s[2]);return i<0?ST.push(s)-1:i}),z=i=>i<10000?i:own[i-10000];TR.push(...p.tr.map(e=>({...e,a:z(e.a),b:z(e.b)})));LN.push(...p.ln.map(l=>({...l,s:l.s.map(z)})));OFFSETS.push(...p.off)}
'''
open('geo/depth.js','w').write(js);print(len(js),'bytes');print('straight',len(straight),[x for x in straight if x[3]>60])
