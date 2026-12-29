# liman listesini kıyıya göre süzer, her limanı ağın denizden ulaşılan düğümüne bağlar
import ast,json,math,collections
from shapely.geometry import shape,Point,LineString
from shapely.strtree import STRtree
from shapely.ops import nearest_points
D='/root/g/v/lib/python3.13/site-packages/searoute/data/'
def load(f): return {n.targets[0].id:ast.literal_eval(n.value) for n in ast.parse(open(D+f).read()).body}
P=list(load('ports_dict.py')['node_list'].values()); M=load('marnet_dict.py')['edge_list']
J=lambda f:[shape(x['geometry']) for x in json.load(open('/root/wl/ne/'+f+'.json'))['features'] if x['geometry']]
polys=[q for g in J('ne_50m_land') for q in (g.geoms if g.geom_type=='MultiPolygon' else [g])]
coast=[q for g in J('ne_10m_coastline') for q in (g.geoms if g.geom_type.startswith('Multi') else [g])]
gl=[g for f in json.load(open('ne/ne_10m_lakes.json'))['features'] if f['properties']['name'] in('Lake Erie','Lake Ontario','Lake Michigan','Lake Superior','Lake Huron','Lake Saint Clair') for g in [shape(f['geometry'])]]
coast+=[r for g in gl for q in (g.geoms if g.geom_type=='MultiPolygon' else [g]) for r in [q.exterior]]
TL=STRtree(polys); TC=STRtree(coast)
def gc(a,b):
    r=math.pi/180; x=math.sin((b[1]-a[1])*r/2)**2+math.cos(a[1]*r)*math.cos(b[1]*r)*math.sin((b[0]-a[0])*r/2)**2
    return 2*3440*math.asin(min(1,math.sqrt(x)))
def kiyi(q):
    p=Point(q); i=TC.query_nearest(p); return min(gc(q,nearest_points(coast[k],p)[0].coords[0]) for k in i)
def kara(a,b):
    l=LineString([a,b]); t=0
    for k in TL.query(l):
        x=polys[k].intersection(l)
        for g in getattr(x,'geoms',[x]):
            c=list(getattr(g,'coords',[])); t+=sum(gc(c[i-1],c[i]) for i in range(1,len(c)))
    return t
BAD={'northwest','don-volga'}
N=[n for n in M if abs(n[0])<=180 and any(d.get('passage') not in BAD for d in M[n].values())]
def bag(q):
    c=[]
    for n in N:
        if abs(n[1]-q[1])<9:
            d=gc(q,n)
            if d<520: c.append((d,n))
    c.sort(); b=None
    for d,n in c[:22]:
        if b and d>b[0]: break
        k=kara(q,n); s=d+12*k
        if not b or s<b[0]: b=(s,n,d,k)
    return b
if __name__=='__main__':
    o=[]
    for p in P:
        q=(p['x'],p['y']); k=kiyi(q); b=bag(q) if k<60 else None
        o.append(dict(id=p['port'],ad=p['name'],cty=p['cty'],t=p['t'],q=q,k=round(k,1),b=b and [b[1],round(b[2]),round(b[3])]))
    json.dump(o,open('p1.json','w'))
    print(collections.Counter(min(int(x['k']//4*4),60) for x in o))
    print(collections.Counter(min(x['b'][2]//10*10,100) for x in o if x['b'] and x['k']<12))
