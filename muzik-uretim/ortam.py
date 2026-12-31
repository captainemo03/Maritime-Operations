# Ortam seslerini hesapla üretir, kayıt ya da örnek kullanmaz: python3 muzik-uretim/ortam.py [ad...]  (numpy scipy, ffmpeg)
# Döngüler P saniyede kendini tekrarlar. Dosyanın sonuna 1 saniye tekrar eklenir, oyun .5 ile .5+P arasını döndürür.
import sys, os, subprocess, numpy as np
SR=44100; P=18; N=P*SR; KOK=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','ses'); R=np.random.default_rng(11); TAU=2*np.pi
def gur(lo,hi,eg=0,n=N,yum=.35): # bant gürültüsü, n örnekte çevrimsel. eg: oktav başına dB
    f=np.fft.rfftfreq(n,1/SR); f[0]=1; a=f**(eg/6.02)/(1+(lo/f)**(2/yum))/(1+(f/hi)**(2/yum)); a[0]=0; y=np.fft.irfft(a*np.exp(1j*R.uniform(0,TAU,len(f))),n); return y/np.sqrt(np.mean(y**2))
def yavas(hz,n=N): y=gur(.03,hz,0,n); return y/2.2 # yavaş rasgele eğri, yaklaşık -1..1
def koy(y,x,t): i=(int(t*SR)+np.arange(len(x)))%len(y); np.add.at(y,i,x)
def zaman(d): return np.arange(int(d*SR))/SR
def zarf(d,a,k): t=zaman(d); return np.minimum(t/a,1)**1.5*np.exp(-np.maximum(t-a,0)*k)
def kabarcik(y,n,f0,f1,v): # suda hava kabarcığı: tonu hafif yükselen kısa sönüm
    for _ in range(n): f=np.exp(R.uniform(np.log(f0),np.log(f1))); d=min(.12,18/f); t=zaman(d); koy(y,np.sin(TAU*f*(t+1.6*t*t))*np.exp(-t*6/d)*np.minimum(t/.001,1)*v*R.uniform(.2,1)**2,R.uniform(0,P))
def deniz():
    y=gur(60,500,-5)*(.55+.2*yavas(.25)); 
    for i in range(6):
        t=i*3+R.uniform(-.5,.5); v=R.uniform(.6,1.1); d=5; n=int(d*SR); koy(y,gur(90,700,-4,n)*zarf(d,1.1,1.1)*.9*v,t); koy(y,gur(700,5000,-4,n)*zarf(d,1.5,1.3)*.4*v,t+.25)
    kabarcik(y,420,350,1800,.35); return y
def dalga():
    y=gur(28,260,-5)*(1+.3*yavas(.3))+gur(300,4500,-5)*(.35+.15*yavas(.4))
    for i in range(5):
        t=i*3.6+R.uniform(-.5,.5); v=R.uniform(.7,1.2); d=5.5; n=int(d*SR); koy(y,gur(35,300,-3,n)*zarf(d,.7,1.2)*1.9*v,t); koy(y,gur(250,2500,-4,n)*zarf(d,.9,1.1)*1.2*v,t+.2); koy(y,gur(2000,9000,-3,n)*zarf(d,1.0,1.5)*.45*v,t+.45)
        if i%2==0: z=zaman(1.2); koy(y,np.sin(TAU*(38*z+6*np.exp(-z*9)/9))*np.exp(-z*5)*3*v,t+.65)
    kabarcik(y,500,250,1500,.4); return y
def makine(): # 7 silindirli ağır devirli dizel, jeneratör ve havalandırma
    y=gur(30,170,-3)*.35+gur(200,1400,-6)*.14; d=60/98/7; n=round(P/d/7)*7; d=P/n; S=1+R.uniform(-.2,.2,7)
    for i in range(n):
        a=S[i%7]*R.uniform(.94,1.06); z=zaman(.22); koy(y,np.sin(TAU*(47*z+.35*np.exp(-z*45)))*np.exp(-z*17)*np.minimum(z/.004,1)*1.5*a,i*d); koy(y,gur(80,420,-3,len(z))*np.exp(-z*24)*np.minimum(z/.006,1)*.7*a,i*d+.012)
        if i%7 in (0,3): z=zaman(.05); koy(y,gur(900,3200,0,len(z))*np.exp(-z*110)*.12,i*d+.03)
    t=np.arange(N)/SR
    for k,a in ((1,.1),(2,.13),(3,.06),(4,.05),(6,.025)): y+=a*np.sin(TAU*60*k*t+k)*(1+.1*yavas(.5))
    return y+gur(1750,1900,0,yum=.1)*.02*(1+.4*yavas(.3))
def liman():
    y=gur(35,320,-6)*(.8+.15*yavas(.2))+gur(300,2200,-7)*.2; t=np.arange(N)/SR
    for b,f,v in ((1,31,.9),(9.5,36,.7)): # geçen tır
        d=6; z=zaman(d); e=np.exp(-((z-3)/1.2)**2); m=sum(np.sin(TAU*f*k*(z*(1+.04*np.tanh(3-z)))+k*k)/k for k in range(1,9)); koy(y,(m*.35+gur(60,900,-4,len(z))*.5)*e*v,b)
    for b,d,f in ((4.5,3.4,190),(13,3,235)): z=zaman(d); e=np.clip(np.minimum(z/.5,(d-z)/.5),0,1); g=np.cumsum(f*(.7+.3*e))/SR; koy(y,sum(np.sin(TAU*g*k)/k**1.4 for k in (1,2,3,5))*e*.07,b)
    for _ in range(9): # uzakta metal vuruşu ve yankısı
        b=R.uniform(0,P); f=R.uniform(170,420); v=R.uniform(.06,.2)
        for q in range(4): z=zaman(.9); koy(y,sum(np.sin(TAU*f*k*z)*np.exp(-z*(5+3*k))/k**.6 for k in (1,2.32,3.9,5.7))*np.minimum(z/.002,1)*v*.5**q,b+q*R.uniform(.09,.17))
    for i in range(6): z=zaman(.32); koy(y,np.sin(TAU*1180*z)*np.clip(np.minimum(z/.01,(.32-z)/.01),0,1)*.035,7+i*.75)
    return y
def ruzgar():
    y=gur(60,500,-4)*(.6+.25*yavas(.3))
    for f in (270,350,460,610,820,1150): y+=gur(f*.93,f*1.07,0,yum=.12)*np.clip(yavas(.22)+.15,0,2)**1.4*.9*(300/f)**.5
    return y+gur(900,5000,-5)*.2*np.clip(1+yavas(.5),0,3)
def yagmur():
    y=gur(900,9000,-1.5)*.6+gur(150,700,-3)*.22
    for _ in range(5200): z=zaman(.012); f=R.uniform(1800,7500); koy(y,np.sin(TAU*f*z+R.uniform(0,6))*np.exp(-z*R.uniform(350,900))*R.uniform(.1,1)**3*2.6,R.uniform(0,P))
    kabarcik(y,500,500,2200,.35); return y*(1+.12*yavas(.3))
def gok(yakin):
    d=8; n=int(d*SR); y=np.zeros(n); t=zaman(d)
    if yakin: z=zaman(.6); y[:len(z)]+=gur(300,7000,-2,len(z))*np.exp(-z*13)*3
    for i in range(14 if yakin else 10): b=R.uniform(0,1)**1.6*4.2; L=2.6; z=zaman(L); x=gur(24,R.uniform(90,420)*np.exp(-b*.35)+50,-3,len(z))*np.minimum(z/(.02+b*.05),1)*np.exp(-z*R.uniform(1.6,3))*np.exp(-b*.35); i0=int(b*SR); y[i0:i0+len(x)]+=x[:n-i0]
    return y*np.clip((d-t)/2,0,1)
def marti():
    y=np.zeros(int(3.4*SR)); b=.05
    for L,f in ((.55,1),(.38,1.08),(.34,1.06),(.32,1.02),(.36,.95)):
        z=zaman(L); u=z/L; g=1250*f*(.72+.5*np.sin(np.pi*np.minimum(u*1.25,1))**.7*(1-.35*u)); ph=TAU*np.cumsum(g)/SR+.25*np.sin(TAU*62*z); x=sum(np.sin(ph*k)*a for k,a in ((1,1),(2,.75),(3,.4),(4,.18),(5,.08)))*(1+.25*np.sin(TAU*62*z))*np.minimum(u/.08,1)*np.clip((1-u)/.3,0,1)
        for q,(e,v) in enumerate(((0,1),(.11,.22),(.19,.14),(.31,.08))): i=int((b+e)*SR); y[i:i+len(x)]+=x[:max(0,len(y)-i)]*v
        b+=L+.09
    return y
TEK={'gok1':lambda:gok(1),'gok2':lambda:gok(0),'marti':marti}; DON=dict(deniz=deniz,dalga=dalga,makine=makine,liman=liman,ruzgar=ruzgar,yagmur=yagmur)
def acik(y,f0,db): # telefon hoparlörü pesi veremez: f0 altını db kadar kısar, çevrimsel
    f=np.fft.rfftfreq(len(y),1/SR); return np.fft.irfft(np.fft.rfft(y)*(f**2+f0**2*10**(db/20))/(f**2+f0**2),len(y))
PES=dict(makine=(160,-15),liman=(170,-15),dalga=(90,-9),gok1=(80,-8),gok2=(90,-9))
def yaz(ad,y,rms):
    y=y/np.sqrt(np.mean(y**2))*rms; y=np.tanh(y/.8)*.8; f=os.path.join(KOK,f'ortam-{ad}.mp3'); os.makedirs(KOK,exist_ok=True)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','96k','-map_metadata','-1',f],input=y.astype('<f4').tobytes(),check=True); print(ad,round(len(y)/SR,1),'sn',os.path.getsize(f)//1024,'KB')
if __name__=='__main__':
    for a in sys.argv[1:] or [*DON,*TEK]:
        if a in DON: y=DON[a](); y=acik(y,*PES[a]) if a in PES else y; y=np.concatenate([y,y[:SR]]); yaz(a,y,.14)
        else: y=TEK[a](); yaz(a,acik(y,*PES[a]) if a in PES else y,.12)
