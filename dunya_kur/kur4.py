import json,re,math,heapq,collections
import kur1 as K, kur2 as Q
from shapely.geometry import shape,Point
from shapely.strtree import STRtree
L=json.load(open('p3.json')); ana=Q.ana; gc=K.gc
AT={'INBOA','CNSHB','CNTIA','CASAI','CAOTT','USCAM'}; L=[x for x in L if x['id'] not in AT]
ne=[x for x in L if 'cc' in x]; sil={x['id'] for x in L if 'cc' not in x for y in ne if y['bas']==x['bas'] and y['cc']==x['id'][:2] and gc(x['q'],y['q'])<200}
C=[(shape(f['geometry']),f['properties']) for f in json.load(open('ne/adm.json'))['features']]
E={'TRCAN':'Çanakkale'}
def ulke(x):
    p=Point(x['q']); c=x.get('cc') or x['id'][:2]; g=[a for a,q in C if c in(q['ISO_A2_EH'],q['ISO_A2'])]
    return min((a.distance(p) for a in g),default=0)
bad=[x for x in L if 'cc' not in x and ulke(x)>(.6 if x['k']<12 else 1.2)]
print('ülke dışı',[(x['ad'],x['id'],round(ulke(x),1)) for x in bad]); print('konumu şüpheli',sil)
izin={'GBLCY'}; bs={'ASPGO','IDCHN'}|sil|{x['id'] for x in L if x['ad'] in('Turkmenbashy','Panama Canal','Ain Sukhna')}
L=[x for x in L if x['id'] not in bs]
# ağ
M=K.M; BAD=K.BAD; used=collections.Counter()
G={n:{} for n in M}
for a in M:
    for b,d in M[a].items():
        if d.get('passage') not in BAD and gc(a,b)<1800 or d.get('passage')=='pacific_ocean': G[a][b]=G[a].get(b) or d.get('passage') or ''; G.setdefault(b,{}); G[b][a]=G[b].get(a) or d.get('passage') or ''
ab=[K.bag((p['lon'],p['lat'])) for p in ana]
bag={x['id']:tuple(x['b'][0]) for x in L}; bag.update({p['id']:b[1] for p,b in zip(ana,ab)})
tut=set(bag.values())
# ara düğümleri sadeleştir: iki komşusu olan ve sapması küçük düğüm
def sap(a,m,b):
    k=math.cos(m[1]/57.3); ax,ay,bx,by,mx,my=a[0]*k,a[1],b[0]*k,b[1],m[0]*k,m[1]; l=math.hypot(bx-ax,by-ay) or 1e-9
    return abs((mx-ax)*(by-ay)-(my-ay)*(bx-ax))/l
ch=1
while ch:
    ch=0
    for m in list(G):
        if m in tut or len(G[m])!=2: continue
        (a,pa),(b,pb)=G[m].items()
        if pa!=pb or b in G[a] or abs(a[0]-b[0])>90 or sap(a,m,b)>.12 or gc(a,b)>400: continue
        del G[a][m],G[b][m],G[m]; G[a][b]=G[b][a]=pa; ch=1
# yaprakları buda
ch=1
while ch:
    ch=0
    for m in list(G):
        if m not in tut and len(G[m])<2:
            for b in G[m]: del G[b][m]
            del G[m]; ch=1
print('düğüm',len(G),'kenar',sum(map(len,G.values()))//2)
N=sorted(G,key=lambda n:(round(n[1]/3),n[0])); ix={n:i for i,n in enumerate(N)}
FL={'suez':1,'panama':2,'bosporus':4,'ormuz':8,'pacific_ocean':16}
print(collections.Counter(p for u in G.values() for p in u.values()))
# havza: ağ üzerinden en yakın ana liman, kanal ve boğazlar geçilmez sayılır
dist={};src={};h=[]
for p in ana:
    n=bag[p['id']]; w=gc(n,(p['lon'],p['lat']))
    heapq.heappush(h,(w,n,p['basin']))
while h:
    d,n,b=heapq.heappop(h)
    if n in dist: continue
    dist[n]=d;src[n]=b
    for m,p in G[n].items():
        if m not in dist and p not in('suez','panama','bosporus','ormuz'): heapq.heappush(h,(d+gc(n,m) if p!='pacific_ocean' else d,m,b))
print('bağlanamayan',[x['ad'] for x in L if bag[x['id']] not in src][:40])
EB={'Balboa':'wsa','Rodman':'wsa','Vacamonte':'wsa','İstanbul (Tarihî Yarımada)':'med','Bandar Abbas':'mei'}
BS=['med','blk','atl','nwe','bal','usg','use','car','ecs','waf','saf','eaf','red','ind','sea','chn','jpk','aus','nop','wsa','omn','mei']
for x in L:
    x['ba']=src.get(bag[x['id']]) or EB.get(x['ad'],'red')
    if x['gol']: x['ba']='use'
print(collections.Counter(x['ba'] for x in L))
for b in('blk','red','mei','omn','wsa','car'): print(b,[x['ad'] for x in L if x['ba']==b][:70])
D='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_'
def b64(v,n):
    s=''
    for _ in range(n): s=D[v&63]+s; v>>=6
    assert v==0; return s
nod=''.join(b64(round((n[0]+190)*100),3)+b64(round((n[1]+90)*100),3) for n in N)
ed=[]
for i,n in enumerate(N):
    for m,p in G[n].items():
        j=ix[m]
        if j>i: ed.append((i,j,FL.get(p,0)))
eds=''.join(b64(i,3)[-3:]+b64(j,3) if not f else '' for i,j,f in ed)
eds=''.join(b64(i,3)+b64(j,3) for i,j,f in ed if not f); eo=[[i,j,f] for i,j,f in ed if f]
def ad(x): return E.get(x['id'],x['ad']).replace('|','').replace(';','').replace("'",'’')
L.sort(key=lambda x:x['id'])
por=';'.join('|'.join([x['id'],ad(x),b64(round((x['q'][0]+190)*100),3)+b64(round((x['q'][1]+90)*100),3)+b64(ix[bag[x['id']]],3),str(round(x['d']*10)),D[BS.index(x['ba'])]+('g' if x['gol'] else '')+('t' if re.search('Termin',x['ad']) else '')]) for x in L)
A={p['id']:ix[bag[p['id']]] for p in ana}
asil={x['id']:re.sub(r',.*','',x['ad']).strip() for x in Q.o}
ing={k:asil[k] for k,v in Q.AD.items() if k in {x['id'] for x in L} and k[:2]!='TR' and Q.norm(asil[k])!=Q.norm(v)}
ing.update({'TRNEM':'Nemrut Bay','TRIST':'Istanbul (Historic Peninsula)','TRERE':'Eregli (Black Sea)','IRHAR':'Kharg Island'}); ing.update({'DKCPH':'Copenhagen','ITGOA':'Genoa','DZALG':'Algiers','KRPUS':'Busan','UAODS':'Odesa','BEANR':'Antwerp','PTLIS':'Lisbon'}); ing={k:v for k,v in ing.items() if k in {x['id'] for x in L} and v!=E.get(k,next(x['ad'] for x in L if x['id']==k))}
print(ing)
js=f"""// Dünya limanları ve deniz yolu ağı. Kaynak: searoute 1.7.1 (Apache-2.0) ve Natural Earth (kamu malı). Üreten: dunya_kur/kur4.py
const DWB={json.dumps(BS)};
const DWP="{por}";
const DWA={json.dumps(A,separators=(',',':'))};
const DWN="{nod}";
const DWE="{eds}";
const DWF={json.dumps(eo,separators=(',',':'))};
const DWT={json.dumps(ing,ensure_ascii=False,separators=(',',':'))};
"""
open('/root/g/game/dunyaveri.js','w').write(js); json.dump(L,open('p4.json','w'),ensure_ascii=False)
print('liman',len(L),'KB',len(js)//1024,'ağ',len(nod)//1024,len(eds)//1024,'ülke',len({x['id'][:2] for x in L}))
