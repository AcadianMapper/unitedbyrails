# Finds the way between two places along real railways (Natural Earth, 1:10 million)
import json,math,heapq,collections
R=6371
def gc(a,b):
    la,lo,lb,lp=map(math.radians,(a[1],a[0],b[1],b[0]))
    return 2*R*math.asin(math.sqrt(math.sin((lb-la)/2)**2+math.cos(la)*math.cos(lb)*math.sin((lp-lo)/2)**2))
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
