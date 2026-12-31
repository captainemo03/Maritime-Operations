# Oyunun özgün müziklerini üretir: python3 muzik-uretim/muzik.py <GeneralUser.sf2> [parça...]  (pip: numpy scipy tinysoundfont, ffmpeg)
# Notalar bu dosyada yazılıdır. Çalgı sesleri GeneralUser GS bankasındandır, lisansı ticari müzikte kullanıma açıktır. Banka depoya girmez.
import sys, os, re, subprocess, numpy as np
from scipy.signal import fftconvolve, butter, sosfilt
import tinysoundfont as tsf
SR=44100; KOK=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','ses'); N={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def nt(s): m=re.match(r'([A-G])([#b]?)(-?\d)$',s); return 12*(int(m[3])+1)+N[m[1]]+{'#':1,'b':-1,'':0}[m[2]]
CH={'':(0,4,7),'m':(0,3,7),'7':(0,4,7,10),'m7':(0,3,7,10),'M7':(0,4,7,11),'9':(0,4,7,14),'m9':(0,3,7,14),'sus':(0,5,7),'dim':(0,3,6)}
def ak(s): # akor adı: kök, tür, istenirse /bas
    a,_,b=s.partition('/'); m=re.match(r'([A-G][#b]?)(.*)$',a); k=nt(m[1]+'0')%12; return [(k+i)%12 for i in CH[m[2]]], (nt(b+'0')%12 if b else k)
class Parca:
    def __init__(s,bpm,olcu): s.bpm,s.o,s.L,s.r=bpm,olcu,{},np.random.default_rng(7)
    def cal(s,c,t,d,p,v): s.L.setdefault(c,[]).append((t,d,p,v))
    def ezgi(s,c,bar,yazi,v=80,ok=0): # "A4:1.5 -:1 | ..." ölçüler | ile ayrılır, süreler vuruştur
        for i,b in enumerate(yazi.split('|')):
            t=0
            for x in b.split():
                n,d=x.split(':'); d=float(d)
                if n!='-': s.cal(c,(bar+i)*s.o+t,d*.98,nt(n)+12*ok,v+(5 if t==0 else 0)-(4 if d<1 else 0))
                t+=d
            assert abs(t-s.o)<1e-6,(c,bar+i,b,t)
        return bar+i+1
    def yay(s,c,bar,akor,v=60,alt=55,sayi=3,vur=None): # yakın seslerle bağlanan akorlar
        on=None
        for i,a in enumerate(akor):
            P,_=ak(a); aday=[]
            for k in range(alt,alt+12):
                if k%12 in P:
                    L=[k]; q=k
                    while len(L)<sayi:
                        q+=1
                        if q%12 in P: L.append(q)
                    aday.append(L)
            L=aday[0] if on is None else min(aday,key=lambda L:sum(abs(x-y) for x,y in zip(L,on))); on=L
            for p in L: s.cal(c,(bar+i)*s.o,s.o*1.04,p,v)
        return bar+len(akor)
    def bas(s,c,bar,akor,v=70,alt=36,desen=((0,None),)):
        for i,a in enumerate(akor):
            P,b=ak(a); k=alt+(b-alt)%12
            for t,x in desen:
                j=0 if x is None else x; p=k+(7 if j==5 else 12 if j==8 else 0); s.cal(c,(bar+i)*s.o+t,(s.o-t if x is None else .9),p,v-(6 if t else 0))
    def arp(s,c,bar,akor,desen,adim=.5,v=55,alt=50,uzun=2):
        for i,a in enumerate(akor):
            P,b=ak(a); M=[p for p in range(alt+(b-alt)%12,110) if p%12 in P or p%12==b]
            for j,x in enumerate(desen):
                if x is not None: s.cal(c,(bar+i)*s.o+j*adim,uzun,M[x],v+(6 if j==0 else 0)+int(s.r.integers(-3,4)))
    def yaz(s,ad,sf,calgi,kbps=128): # calgi: {kanal:(program,ses,yer,yankı,uzama ms)}
        son=max(t+d for L in s.L.values() for t,d,_,_ in L)*60/s.bpm; n=int((son+5)*SR); mix=np.zeros((n,2)); yan=np.zeros((n,2))
        assert set(calgi)==set(s.L),set(calgi)^set(s.L)
        for c,(prog,g,pan,send) in calgi.items():
            y=tsf.Synth(samplerate=SR); f=y.sfload(sf); dr=prog=='davul'; k=9 if dr else 0; y.program_select(k,f,128 if dr else 0,48 if dr else prog); ev=[]
            for t,d,p,v in s.L[c]: a=max(0,t*60/s.bpm+s.r.normal(0,.009)); ev+=[(a,1,p,int(np.clip(v+s.r.integers(-4,5),1,127))),(a+d*60/s.bpm,0,p,0)]
            o=np.zeros((n,2),np.float32); i=0
            for a,on,p,v in sorted(ev):
                j=min(n,int(a*SR))
                if j>i: o[i:j]=np.frombuffer(y.generate(j-i),np.float32).reshape(-1,2); i=j
                y.noteon(k,p,v) if on else y.noteoff(k,p)
            o[i:]=np.frombuffer(y.generate(n-i),np.float32).reshape(-1,2)
            m=o.mean(1); m=m/(np.sqrt(np.mean(m[np.abs(m)>1e-4]**2))+1e-9)*.05*g; o=np.stack([m*np.cos((pan+1)*np.pi/4),m*np.sin((pan+1)*np.pi/4)],1)*1.41
            mix+=o; yan+=o*send
        R=np.random.default_rng(3); T=np.arange(int(2.8*SR))/SR; ir=R.normal(size=(len(T),2))*np.exp(-T*2.3)[:,None]; ir=sosfilt(butter(1,3600,'low',fs=SR,output='sos'),ir,axis=0); ir[:int(.018*SR)]=0; ir/=np.sqrt((ir**2).sum(0))
        mix+=np.stack([fftconvolve(yan[:,i],ir[:,i])[:n] for i in (0,1)],1); mix=sosfilt(butter(2,32,'high',fs=SR,output='sos'),mix,axis=0)
        fo=int(3.5*SR); mix[-fo:]*=np.linspace(1,0,fo)[:,None]**1.5; mix=np.tanh(mix/np.percentile(np.abs(mix),99.9)*.7)
        os.makedirs(KOK,exist_ok=True); w=mix.astype('<f4').tobytes(); y=os.path.join(KOK,f'muzik-{ad}.mp3')
        subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','loudnorm=I=-18:TP=-2:LRA=9','-ar',str(SR),'-b:a',f'{kbps}k','-map_metadata','-1',y],input=w,check=True); print(ad,round(n/SR),'sn',os.path.getsize(y)//1024,'KB')
def ana(sf): # Ana ekran: ağırbaşlı, umutlu tema, re majör
    p=Parca(78,4); A='D A/C# Bm F#m G D/F# Em7 A'.split(); A2='D A/C# Bm F#m G A D D'.split(); B='Bm G D A Bm G Em7 A'.split()
    e1='A4:1.5 D5:.5 F#5:2 | E5:1.5 D5:.5 C#5:1 E5:1 | D5:1.5 C#5:.5 B4:2 | A4:3 F#4:1 | B4:1.5 C#5:.5 D5:1 G5:1 | F#5:2 D5:2 | E5:1.5 F#5:.5 G5:1 E5:1 | E5:3 -:1'
    e2='A4:1.5 D5:.5 F#5:2 | E5:1.5 D5:.5 C#5:1 E5:1 | D5:1.5 C#5:.5 B4:2 | A4:3 A4:1 | B4:1.5 D5:.5 G5:2 | E5:1.5 F#5:.5 E5:1 C#5:1 | D5:4 | -:4'
    e3='F#5:2 D5:1 F#5:1 | G5:1.5 F#5:.5 D5:2 | F#5:1.5 E5:.5 D5:1 A4:1 | C#5:3 E5:1 | F#5:2 D5:1 F#5:1 | B5:1.5 A5:.5 G5:2 | G5:1 F#5:1 E5:1 D5:1 | E5:2 C#5:2'
    H=[0,2,3,4,5,4,3,2]; b=0; p.arp('harp',b,['D','G/D','D','A/D'],H); p.yay('pad',b,['D','G/D','D','A/D'],45); p.bas('bas',b,['D','D','D','D'],50); b=4
    p.ezgi('piyano',b,e1,70); p.arp('harp',b,A,H,v=48); p.yay('pad',b,A,50); p.bas('bas',b,A,62); b+=8
    p.ezgi('korno',b,e2,78,-1); p.ezgi('flut',b+4,'-:2 D6:1 B5:1 | A5:2 E5:2 | F#5:4 | -:4',66); p.arp('harp',b,A2,H); p.yay('pad',b,A2,60); p.bas('bas',b,A2,70); b+=8
    p.ezgi('keman',b,e3,80); p.arp('harp',b,B,H); p.yay('pad',b,B,66); p.bas('bas',b,B,76,desen=((0,1),(1,1),(2,5),(3,1))); b+=8
    p.ezgi('keman',b,e2,88); p.ezgi('korno',b,e2,80,-1); p.arp('harp',b,A2,H,v=60); p.yay('pad',b,A2,74); p.bas('bas',b,A2,82)
    for i in range(8): p.cal('timpani',(b+i)*4,1.5,nt('D2') if A2[i]=='D' else nt('A2') if A2[i][0] in 'AF' else nt('G2'),62)
    b+=8; S=['G','D/F#','Em7','A','D','D']; p.arp('harp',b,S,H,v=46); p.yay('pad',b,S,48); p.bas('bas',b,S,54); p.ezgi('piyano',b,'B4:2 D5:2 | A4:2 D5:2 | G4:2 B4:2 | E5:2 C#5:2 | D5:4 | -:4',62)
    p.yaz('ana',sf,{'harp':(46,.8,.35,.5),'pad':(48,.75,0,.5),'bas':(43,.75,.1,.3),'piyano':(0,1.25,-.1,.45),'korno':(60,1.2,-.35,.6),'flut':(73,.6,.2,.6),'keman':(48,1.15,-.25,.5),'timpani':(47,.45,.1,.5)})
def deniz(sf): # Açık deniz: seyrek piyano ve yaylı, sol majör
    p=Parca(58,4); A='GM7 D/F# Em7 CM7 GM7 Bm7 CM7 D'.split(); B='Em7 CM7 G D/F# Em7 Bm7 CM7 Dsus'.split(); H=[0,2,3,4,None,3,None,2]
    p.arp('piyano',0,A[:4],H,v=42); p.yay('pad',0,A[:4],40)
    e='D5:3 B4:1 | A4:4 | B4:2 G4:1 B4:1 | E5:3 D5:1 | F#5:2 D5:2 | D5:3 A4:1 | G4:2 C5:1 E5:1 | D5:4'; f='G5:3 E5:1 | E5:2 G5:2 | D5:3 B4:1 | A4:4 | G4:2 B4:1 E5:1 | D5:3 F#5:1 | E5:2 C5:2 | D5:4'
    p.arp('piyano',4,A,H,v=44); p.ezgi('ezgi',4,e,62); p.yay('pad',4,A,46); p.bas('bas',4,A,50)
    p.arp('piyano',12,B,H,v=48); p.ezgi('cello',12,f,66,-1); p.yay('pad',12,B,52); p.bas('bas',12,B,56)
    p.arp('piyano',20,A,H,v=44); p.ezgi('ezgi',20,e,66); p.ezgi('cello',20,'G3:4 | F#3:4 | G3:4 | E3:4 | B3:4 | A3:4 | G3:4 | A3:4',50); p.yay('pad',20,A,52); p.bas('bas',20,A,54)
    S=['CM7','D','GM7','GM7']; p.arp('piyano',28,S,H,v=38); p.yay('pad',28,S,42); p.bas('bas',28,S,46)
    p.yaz('deniz',sf,{'piyano':(0,.8,-.15,.6),'pad':(49,.7,0,.6),'bas':(43,.55,.1,.3),'ezgi':(0,1.1,.1,.6),'cello':(42,.95,.25,.6)})
def liman(sf): # Liman: akordeon, gitar ve klarnetle Ege havasında vals, re minör
    p=Parca(126,3); A='Dm Dm Gm Gm A7 A7 Dm Dm'.split(); A2='Dm Dm Gm Gm A7 A7 Dm A7'.split(); B='F F C C Gm Gm A7 A7'.split(); B2='F F C C Gm A7 Dm Dm'.split()
    e='A4:2 D5:1 | F5:1.5 E5:.5 D5:1 | D5:1 Bb4:2 | G4:2 Bb4:1 | A4:1 C#5:1 E5:1 | G5:1.5 F5:.5 E5:1 | F5:1 E5:1 D5:1 | D5:3'; e2='A4:2 D5:1 | F5:1.5 E5:.5 D5:1 | G5:1 F5:1 D5:1 | Bb4:2 D5:1 | C#5:1 E5:1 G5:1 | E5:1.5 C#5:.5 A4:1 | D5:3 | E5:2 -:1'
    f='A5:2 F5:1 | C5:1 F5:1 A5:1 | G5:2 E5:1 | C5:3 | Bb4:1 D5:1 G5:1 | F5:1.5 D5:.5 Bb4:1 | C#5:1 E5:1 A5:1 | G5:1 E5:2'; f2='A5:2 F5:1 | C5:1 F5:1 A5:1 | G5:2 E5:1 | C5:3 | Bb4:1 D5:1 G5:1 | E5:1.5 C#5:.5 E5:1 | D5:3 | -:3'
    def esl(b,L,v=52):
        for i,a in enumerate(L):
            P,k=ak(a); p.cal('bas',(b+i)*3,.9,36+(k+(7 if i%2 else 0))%12,v+14)
            for q in (1,2):
                for x in sorted([55+(z-55)%12 for z in P])[:3]: p.cal('gitar',(b+i)*3+q,.6,x,v)
    b=0; esl(b,['Dm','Dm','A7','Dm']); b=4
    for c,x,L,o,v in [('klarnet',e,A,0,74),('klarnet',e2,A2,0,76),('akordeon',f,B,0,70),('akordeon',f2,B2,0,72),('klarnet',e,A,0,76),('keman',e2,A2,0,68),('akordeon',f,B,0,74),('klarnet',f2,B2,0,76),('gitarez',e,A,0,72),('klarnet',e2,A2,0,72)]:
        esl(b,L); p.ezgi(c,b,x,v,o)
        if c!='gitarez' and b>=36: p.yay('yayli',b,L,46)
        b+=8
    esl(b,['Gm','A7','Dm','Dm']); p.ezgi('klarnet',b,'Bb4:1 D5:1 G5:1 | E5:1 C#5:1 A4:1 | D5:3 | -:3',66)
    p.yaz('liman',sf,{'bas':(32,.8,0,.2),'gitar':(24,.75,.35,.3),'klarnet':(71,1,-.2,.4),'akordeon':(21,.8,.2,.4),'keman':(40,.8,-.35,.5),'gitarez':(24,1.1,-.1,.35),'yayli':(48,.55,0,.5)})
def firtina(sf): # Fırtına ve tehlike: vurmalı, do minör
    p=Parca(112,4); A='Cm Cm Ab Ab Fm Fm G G'.split(); B='Cm Eb Ab Fm Cm Ab Ddim G'.split(); O=[0,0,2,0,1,0,2,1]
    def ost(b,L,v):
        for i,a in enumerate(L):
            P,k=ak(a); M=[x for x in range(36+k%12,80) if x%12 in P]
            for j,x in enumerate(O): p.cal('cello',(b+i)*4+j*.5,.42,M[x],v+(12 if j in (0,3,6) else 0))
    def vur(b,n,v):
        for i in range(n):
            for t,u in ((0,0),(1.5,-14),(3,-8)): p.cal('timpani',(b+i)*4+t,.8,43 if i%4==3 else 36,v+u)
            if i%4==3:
                for j in range(4): p.cal('timpani',(b+i)*4+3+j*.25,.24,43,v-22+j*6)
    ost(0,A[:4],58); b=4; ost(b,A,64); vur(b,8,60); p.yay('titrek',b,A,54,60); b=12
    m='C4:3 Eb4:1 | G4:4 | Ab4:3 G4:1 | Eb4:4 | F4:3 G4:1 | Ab4:2 F4:2 | G4:4 | B3:4'; n='G4:2 C5:2 | Bb4:3 G4:1 | Ab4:2 C5:2 | Ab4:2 F4:2 | G4:2 Eb4:2 | C4:3 Eb4:1 | F4:2 Ab4:2 | G4:4'
    ost(b,A,70); vur(b,8,72); p.yay('titrek',b,A,60,60); p.ezgi('korno',b,m,82); p.bas('bas',b,A,76); b=20
    ost(b,B,74); vur(b,8,78); p.yay('titrek',b,B,66,60); p.ezgi('korno',b,n,88); p.ezgi('keman',b,n,80,1); p.bas('bas',b,B,82); b=28
    p.yay('titrek',b,A,48,60); p.bas('bas',b,A,64); p.ezgi('keman',b,'-:4 | Eb5:4 | C5:4 | Eb5:4 | Ab5:4 | F5:4 | D5:4 | B4:4',56); b=36
    ost(b,A,70); vur(b,8,74); p.yay('titrek',b,A,62,60); p.ezgi('korno',b,m,86); p.ezgi('keman',b,m,78,1); p.bas('bas',b,A,80); b=44
    ost(b,B,74); vur(b,8,80); p.yay('titrek',b,B,66,60); p.ezgi('korno',b,n,90); p.ezgi('keman',b,n,82,1); p.bas('bas',b,B,84); b=52
    p.yay('titrek',b,['Cm','Cm'],44,60); p.bas('bas',b,['Cm','Cm'],66)
    p.yaz('firtina',sf,{'cello':(48,1.1,.25,.35),'timpani':(47,.8,0,.45),'titrek':(44,.7,-.2,.5),'korno':(60,1.05,-.3,.55),'keman':(48,.8,-.3,.5),'bas':(43,.9,.2,.3)})
def gece(sf): # Gece seferi: arp, vibrafon ve çello, la minör
    p=Parca(54,4); A='Am9 FM7 C G/B Am9 FM7 Dm7 Em7'.split(); B='FM7 G Em7 Am FM7 C/E Dm7 Esus'.split(); H=[0,1,2,3,4,3,2,None]
    p.arp('harp',0,A[:4],H,v=44); p.yay('pad',0,A[:4],38)
    v='E5:2 -:1 C5:1 | A4:4 | G4:2 E5:2 | D5:4 | -:1 B4:1 C5:1 E5:1 | A5:3 G5:1 | F5:2 D5:2 | E5:4'; c='A3:3 C4:1 | B3:2 D4:2 | G4:2 E4:1 D4:1 | C4:4 | A3:2 C4:1 F4:1 | E4:3 C4:1 | D4:2 F4:2 | E4:4'
    p.arp('harp',4,A,H,v=44); p.ezgi('vibra',4,v,56); p.yay('pad',4,A,42); p.arp('harp',12,B,H,v=46); p.ezgi('cello',12,c,64); p.yay('pad',12,B,46); p.arp('harp',20,A,H,v=44); p.ezgi('vibra',20,v,58); p.ezgi('cello',20,'A3:4 | A3:4 | G3:4 | G3:4 | A3:4 | C4:4 | D4:4 | B3:4',48); p.yay('pad',20,A,46)
    p.arp('harp',28,['FM7','Em7','Am9'],H,v=38); p.yay('pad',28,['FM7','Em7','Am9'],38)
    p.yaz('gece',sf,{'harp':(46,.85,-.25,.65),'pad':(89,.6,0,.5),'vibra':(11,.95,.25,.7),'cello':(42,.95,.1,.6)})
def masa(sf): # Şirket masası: hafif, düşünürken yormayan tempo, fa majör
    p=Parca(96,4); A='FM7 Dm7 Gm7 C7 FM7 Dm7 BbM7 C7'.split(); B='BbM7 C7 Am7 Dm7 Gm7 C7 FM7 FM7'.split(); H=[0,2,3,None,4,3,None,2]
    def alt(b,L,g=1):
        p.arp('pizz',b,L,H,v=56,alt=48,uzun=.4); p.yay('tuslu',b,L,48,55,4)
        for i,a in enumerate(L):
            k=36+(ak(a)[1]-36)%12
            for t,d,x in ((0,1.4,0),(2,.9,0),(3,.8,7 if k<43 else -5)): p.cal('bas',(b+i)*4+t,d,k+x,66)
        if g:
            for i in range(len(L)*8): p.cal('davul',b*4+i*.5,.2,70,44 if i%2 else 54)
    m='A4:.5 C5:.5 E5:1 -:1 C5:1 | D5:1.5 C5:.5 A4:2 | Bb4:.5 D5:.5 F5:1 -:1 D5:1 | E5:1.5 D5:.5 C5:2 | A4:.5 C5:.5 E5:1 -:1 G5:1 | F5:1.5 E5:.5 D5:2 | D5:1 F5:1 A5:1 F5:1 | G5:1 E5:1 C5:2'
    n='D5:2 F5:1 A5:1 | G5:2 E5:2 | C5:1.5 D5:.5 E5:1 G5:1 | F5:2 D5:2 | Bb4:1 D5:1 G5:1 F5:1 | E5:2 G5:2 | A5:1.5 G5:.5 E5:1 C5:1 | C5:2 -:2'
    alt(0,A[:4],0); alt(4,A); p.ezgi('marimba',4,m,64); alt(12,B); p.ezgi('flut',12,n,66); alt(20,A); p.ezgi('piyano',20,m,66); p.yay('yayli',20,A,46); alt(28,B); p.ezgi('marimba',28,n,66); p.yay('yayli',28,B,48); alt(36,A); p.ezgi('flut',36,m,66); p.yay('yayli',36,A,48); alt(44,B); p.ezgi('piyano',44,n,68); p.yay('yayli',44,B,48); alt(52,['BbM7','C7','FM7','FM7'],0)
    p.yaz('masa',sf,{'pizz':(45,.75,-.3,.35),'tuslu':(4,.75,.15,.35),'bas':(32,.9,0,.12),'davul':('davul',.22,.35,.2),'marimba':(12,.9,.2,.4),'flut':(73,.8,-.15,.5),'piyano':(0,1,.05,.4),'yayli':(48,.5,0,.5)})
T=dict(ana=ana,deniz=deniz,liman=liman,firtina=firtina,gece=gece,masa=masa)
if __name__=='__main__':
    for a in sys.argv[2:] or T: T[a](sys.argv[1])
