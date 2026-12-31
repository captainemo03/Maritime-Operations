# Planları, müziği ve ortam seslerini birleştirir: python3 video-uretim/kur.py <kare klasörü> [video ...] → oyun/video/*.mp4
# Yazılar videoda yoktur, oyun/arafilm.js gösterir. Plan süreleri değişirse oradaki zamanlar da değişir.
import subprocess, sys, os
KOK=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); SES=KOK+'/ses/'; CIK=KOK+'/oyun/video'; G=.5 # planlar arası geçiş, saniye
# p planlar; m [müzik, başlangıç sn, düzey]; o [ortam sesi, ilk plan, son plan, düzey]; d düdük [saniye, kalınlık]
V={
 'acilis':dict(p='a_masa a_liman a_pas a_kalkis',m=('ana',0,1),o=[('liman',1,2,.5),('marti',1,1,.35),('makine',3,3,.3),('deniz',3,3,.6)],d=[(16.2,1)]),
 'ikinci':dict(p='i_iki i_kus',m=('ana',37,1),o=[('deniz',0,1,.6),('makine',0,1,.25)],d=[(1,1),(3.2,1.3)]),
 'masa':dict(p='m_gece m_masa',m=('gece',17,1.15),o=[('liman',0,0,.45)],d=[]),
 'senet':dict(p='s_uc s_uc2 s_senet',m=('ana',86,1),m2=('gece',17,1.1,9.6),o=[('deniz',0,1,.6)],d=[]),
 'savas':dict(p='f_dalga f_gec f_kop',m=('firtina',25.7,.85),o=[('dalga',0,2,.8),('ruzgar',0,2,.5),('yagmur',0,2,.35),('gok1',0,0,.8),('gok2',2,2,.7)],d=[(5,.75)]),
 'hesap':dict(p='h_mektup h_eski h_filo',m=('deniz',16.5,1.1),o=[('deniz',1,2,.4),('marti',1,1,.2)],d=[]),
 'dev':dict(p='d_liman d_tespih d_filo',m=('gece',52,1),m2=('ana',111,1,10),o=[('liman',0,0,.4),('deniz',2,2,.6)],d=[(12,1),(13.6,.75),(15,1.3)]),
 'ort':dict(p='o_liman o_imza o_yan',m=('liman',7.6,.95),o=[('liman',0,0,.4),('marti',0,0,.3),('deniz',2,2,.6)],d=[(12.4,1),(14.6,.75)]),
 'bag':dict(p='b_masa b_yol b_ufuk',m=('ana',86.5,1),o=[('deniz',1,2,.6),('makine',1,1,.2),('marti',1,1,.25)],d=[(12.6,1)]),
}
ESKI=',colorchannelmixer=.45:.65:.18:0:.38:.56:.15:0:.27:.42:.11:0,eq=contrast=1.08:brightness=.01,noise=alls=9:allf=t,vignette=PI/4.2'
def yap(ad,D):
    q=V[ad]; P=q['p'].split(); n=[len([f for f in os.listdir(f'{D}/{p}') if f.endswith('.jpg')])/24 for p in P]; bas=[sum(n[:i])-G*i for i in range(len(n))]; T=bas[-1]+n[-1]; a=[]; f=[]; k=0
    for i,p in enumerate(P): a+=['-framerate','24','-i',f'{D}/{p}/%04d.jpg']; f.append(f"[{i}]scale=1280:720:flags=lanczos:out_range=tv:out_color_matrix=bt709,format=yuv420p,settb=1/24{ESKI if p=='h_eski' else ''},format=yuv420p[v{i}]")
    s='v0'
    for i in range(1,len(P)): f.append(f'[{s}][v{i}]xfade=transition=fade:duration={G}:offset={bas[i]:.4f}[x{i}]'); s=f'x{i}'
    f.append(f'[{s}]fade=in:0:14,fade=out:st={T-.7:.3f}:d=0.7,format=yuv420p[v]'); k=len(P); S=[]
    def ses(dosya,ss,t0,t1,v,gi,cik,dongu=0):
        nonlocal k; a.extend((['-stream_loop','-1'] if dongu else [])+['-ss',str(ss),'-i',SES+dosya+'.mp3']); d=t1-t0; f.append(f'[{k}]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{d:.3f},asetpts=PTS-STARTPTS,volume={v},afade=in:d={gi},afade=out:st={max(0,d-cik):.3f}:d={cik},adelay={int(t0*1000)}:all=1[a{k}]'); S.append(f'[a{k}]'); k+=1
    m=q['m']; b=q.get('m2'); ses('muzik-'+m[0],m[1],0,b[3]+1.2 if b else T,m[2],.6,1.6 if not b else 1.4)
    if b: ses('muzik-'+b[0],b[1],b[3],T,b[2],.9,1.6)
    for o,i,j,v in q['o']: tek=o in('marti','gok1','gok2'); t1=bas[j]+n[j]; ses('ortam-'+o,0 if tek else .5,bas[i]+(.4 if tek else 0),min(T,bas[i]+(3.4 if o=='marti' else 7) if tek else t1),v,.05 if tek else .6,.8,not tek)
    for t,c in q['d']:
        a+=['-f','lavfi','-i',f"aevalsrc='(sin(2*PI*{118*c}*t)+.8*sin(2*PI*{118*c*1.5}*t)+.5*sin(2*PI*{118*c*2.01}*t)+.3*sin(2*PI*{118*c*3}*t)+.2*sin(2*PI*{118*c*4.02}*t))*.16*min(1,t/.18)*min(1,(1.7-t)/.35)':d=1.7:s=48000"]; f.append(f'[{k}]aformat=channel_layouts=stereo,lowpass=f=900,volume=.42,aecho=.8:.5:340|610:.35|.2,adelay={int(t*1000)}:all=1[a{k}]'); S.append(f'[a{k}]'); k+=1
    f.append(f"{''.join(S)}amix=inputs={len(S)}:normalize=0,apad,atrim=0:{T:.3f},loudnorm=I=-18:TP=-2:LRA=11,aresample=48000[a]"); os.makedirs(CIK,exist_ok=True); y=f'{CIK}/{ad}.mp4'
    subprocess.run(['ffmpeg','-v','error','-y',*a,'-filter_complex',';'.join(f),'-map','[v]','-map','[a]','-t',f'{T:.3f}','-r','24','-c:v','libx264','-preset','slow','-crf','24','-maxrate','3800k','-bufsize','7600k','-profile:v','high','-level','3.1','-g','48','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv','-c:a','aac','-b:a','128k','-map_metadata','-1','-movflags','+faststart',y],check=True)
    print(ad,f'{T:.1f} sn',[round(b,1) for b in bas],os.path.getsize(y)//1024,'KB',flush=True)
for ad in sys.argv[2:] or V: yap(ad,sys.argv[1])
