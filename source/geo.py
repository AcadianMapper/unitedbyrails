import json,math,heapq,collections,sys
R=6371
def gc(a,b):
    la,lo,lb,lp=map(math.radians,(a[1],a[0],b[1],b[0]))
    return 2*R*math.asin(math.sqrt(math.sin((lb-la)/2)**2+math.cos(la)*math.cos(lb)*math.sin((lp-lo)/2)**2))
st={}
for l in open('stations.txt'):
    n,loc,c,la,lo,t=l.rstrip('\n').split('|'); assert n not in st,n
    st[n]=dict(loc=loc,c=c,p=(float(lo),float(la)),t=int(t))
L=[]
for l in open('lines.txt'):
    i,n,y,s=l.rstrip('\n').split('|');s=s.split(',')
    for x in s: assert x in st,(i,x)
    L.append(dict(id=i,n=n,y=int(y),s=s))
d=json.load(open('geo/ne_10m_railroads.json'))
G=collections.defaultdict(dict);q=lambda p:(round(p[0],3),round(p[1],3))
for f in d['features']:
    g=f['geometry']
    for ls in ([g['coordinates']] if g['type']=='LineString' else g['coordinates']):
        if not(-26<ls[0][0]<53 and 33<ls[0][1]<72):continue
        for a,b in zip(ls,ls[1:]):
            a,b=q(a),q(b)
            if a!=b: w=gc(a,b);G[a][b]=w;G[b][a]=w
grid=collections.defaultdict(list)
for p in G: grid[int(p[0]*5),int(p[1]*5)].append(p)
def near(p,r):
    o=[];cx,cy=int(p[0]*5),int(p[1]*5)
    for i in range(cx-2,cx+3):
        for j in range(cy-2,cy+3): o+=[(gc(p,k),k) for k in grid.get((i,j),[])]
    return sorted(x for x in o if x[0]<=r)[:400]
# stitch small gaps between dangling ends
n=0
for p in [k for k in G if len(G[k])==1]:
    for w,k in near(p,3.0):
        if k!=p and k not in G[p]: G[p][k]=G[k][p]=w*1.5+.2;n+=1;break
print('stitched',n)
def route(a,b):
    A=near(a,14)[:60];B={k:w for w,k in near(b,14)[:60]}
    if not A or not B:return None
    D={};P={};h=[]
    for w,k in A: D[k]=w*2;heapq.heappush(h,(w*2+gc(k,b),k))
    lim=gc(a,b)*1.7+30;best=None
    while h:
        f,u=heapq.heappop(h)
        if f>lim:break
        if best and f>=best[0]:break
        if u in B:
            t=D[u]+B[u]*2
            if best is None or t<best[0]:best=(t,u)
        for v,w in G[u].items():
            nd=D[u]+w
            if nd<D.get(v,1e9): D[v]=nd;P[v]=u;heapq.heappush(h,(nd+gc(v,b),v))
    if not best:return None
    path=[best[1]]
    while path[-1] in P:path.append(P[path[-1]])
    path=path[::-1];pts=[a]+path+[b]
    return pts,sum(gc(x,y) for x,y in zip(pts,pts[1:]))
E={}
for l in L:
    if l['id'][0] in 'NF':continue
    for a,b in zip(l['s'],l['s'][1:]):
        k='~'.join(sorted((a,b)));e=E.setdefault(k,dict(l=[]));e['l'].append(l['id'])
for k,e in E.items():
    a,b=k.split('~');g=gc(st[a]['p'],st[b]['p']);r=route(st[a]['p'],st[b]['p'])
    e['gc']=g
    if r:e['pts'],e['km']=r
    if not r or e['km']/g>1.45 : print(k,e['l'],round(g),r and round(e['km']/g,2))
json.dump(dict(st=st,L=L,E=E),open('raw.json','w'))
print(len(E))
