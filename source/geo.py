import json,math,heapq,collections,sys
from rail import gc,route
st={}
for l in open('stations.txt'):
    n,loc,c,la,lo,t=l.rstrip('\n').split('|'); assert n not in st,n
    st[n]=dict(loc=loc,c=c,p=(float(lo),float(la)),t=int(t))
L=[]
for l in open('lines.txt'):
    i,n,y,s=l.rstrip('\n').split('|');s=s.split(',')
    for x in s: assert x in st,(i,x)
    L.append(dict(id=i,n=n,y=int(y),s=s))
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
