import json,re,math,random,collections
import kur1 as K, kur2 as Q
from shapely.geometry import shape,Point
from shapely.strtree import STRtree
L=json.load(open('p2.json')); ana=Q.ana; o=Q.o
C=[(shape(f['geometry']),f['properties']) for f in json.load(open('ne/adm.json'))['features']]
T=STRtree([c[0] for c in C]); ids={x['id'] for x in o}
def cc(q):
    i=T.nearest(Point(q)); p=C[i][1]; a=p['ISO_A2_EH'] if p['ISO_A2_EH']!='-99' else p['ISO_A2']; return a
ne=json.load(open('ne/ne_10m_ports.json'))['features']; add=[]; at=0
# doğal toprak verisi dışında kalan, iki kaynakta da olmayan birkaç büyük terminal
EL=[('Valdez',-146.35,61.12,20),('Harg Adası',50.32,29.23,23),('Lake Charles',-93.25,30.2,12),('Süveyş',32.55,29.95,13)]
var=[(p['lon'],p['lat']) for p in ana]+[tuple(x['q']) for x in o if x['id'] in Q.VAR]
for f in ne:
    q=tuple(round(v,4) for v in f['geometry']['coordinates']); n=re.sub(r'^Port of ','',f['properties']['name'] or '')
    if not n or q[1]>-55 and any(K.gc(q,y)<10 for y in var) or any(K.gc(q,x['q'])<(35 if x['bas']==Q.norm(n) else 9) for x in L+add): continue
    c=cc(q)
    if c in Q.ATCC and c!='RS': continue
    if c=='IR' and q[1]>35 or c=='RU' and 46<q[0]<55 and q[1]<48: continue
    b=K.bag(q)
    if not b or b[3]>95 or q[1]<-58: at+=1; print('atıldı',n,c,b and b[3],end='; '); continue
    r=random.Random(n+c); add.append(dict(id=None,ad=n,bas=Q.norm(n),q=q,b=[b[1],round(b[2]),round(b[3])],t=0,cty=c,cc=c,k=0,d=round(r.uniform(8.5,11.5),1),gol=any(g.buffer(.12).contains(Point(q)) for g in K.gl)))
for n,x,y,d in EL:
    if any(K.gc((x,y),z['q'])<12 for z in L+add): print('var',n); continue
    b=K.bag((x,y)); add.append(dict(id=None,ad=n,bas=Q.norm(n),q=(x,y),b=[b[1],round(b[2]),round(b[3])],t=1,cc=cc((x,y)),k=0,d=d,gol=False))
for a in add:
    if a['gol']: a['d']=8.0
    z=a['bas'].upper()+'XXX'; k=0
    cand=[a['cc']+z[:3]]+[a['cc']+z[:2]+s for s in 'ABCDEFGHJKLMNPQRSTUVWYZ0123456789']
    a['id']=next(c for c in cand if c not in ids); ids.add(a['id'])
print('\nek',len(add),at); print([(a['id'],a['ad']) for a in add])
json.dump(L+add,open('p3.json','w'),ensure_ascii=False)
