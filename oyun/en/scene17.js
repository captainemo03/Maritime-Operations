// Deniz canlıları (yunus, balina, martı, uçan balık) ve ağaçlar.
// Canlıların gövdesi halka halka örülür, tek malzeme kullanır. Kuyruk çırpma, bükülme ve kanat hareketi köşe gölgelendiricisinde yapılır,
// her tür tek çizimdir. Ağaçlar yaprak dokulu birkaç yüzeyden oluşur, eski yüzlü toplardan hem hafif hem doğaldır.
(() => {
  const X=Scene3D.X, C=Scene3D._; if (!C) return; const {T,V3,mat,height,cur,tgt,calm,lerp}=C, M=new T.Matrix4(), Q=new T.Quaternion(), P=new V3(), E=new T.Euler(0,0,0,'YZX'), SC=new V3(), nul=new V3(0,0,0), kl=(x,a,b)=>Math.min(b,Math.max(a,x)), ym=(a,b,x)=>{ x=kl((x-a)/(b-a),0,1); return x*x*(3-2*x); };
  const az=()=>Kalite.lv==='dusuk', ka=(i,s)=>{ const v=Math.sin(i*127.1+s*311.7)*43758.5453; return v-Math.floor(v); };

  /* ---------- Gövde örücü ---------- */
  // burun +x (1), kuyruk -x (-1). s: kuyruğa doğru bükülme payı; aC: (s, kanat uzaklığı, dirsek)
  function orgu(){ const p=[],n=[],c=[],a=[], k=new T.Color(), o={p,n,c,a};
    const kos=(v,nn,cc,ac)=>{ p.push(...v); n.push(...nn); k.set(cc); c.push(k.r,k.g,k.b); a.push(...ac); }, S=x=>Math.max(0,(.5-x)/1.5);
    // halkalar: [x, merkez y, yarı yükseklik, yarı genişlik]; renk(x, açı) açı 1 sırt, -1 karın
    o.govde=(H,N,renk)=>{ const m=H.length, nk=(i,j)=>{ const [x,y,h,w]=H[i], t=j/N*6.28318; return [x,y+Math.cos(t)*h,Math.sin(t)*w]; }, nr=(i,j)=>{ const u=H[Math.max(0,i-1)], v=H[Math.min(m-1,i+1)], h=H[i], t=j/N*6.28318, dx=u[0]-v[0]||1e-3, r=((u[2]+u[3])-(v[2]+v[3]))/2/dx, q=new V3(-r,Math.cos(t)/Math.max(h[2],1e-3)*Math.min(h[2],h[3]),Math.sin(t)/Math.max(h[3],1e-3)*Math.min(h[2],h[3])); if (!i) q.x+=2; return q.normalize().toArray(); };
      for (let i=0;i<m-1;i++) for (let j=0;j<N;j++) for (const [d,e] of [[0,0],[0,1],[1,1],[0,0],[1,1],[1,0]]){ const v=nk(i+d,j+e); kos(v,nr(i+d,j+e),renk(H[i+d][0],Math.cos((j+e)/N*6.28318),(j+e)%N),[S(v[0]),0,0]); } };
    // yüzgeç ya da kanat: dış çizgi noktaları [x, açıklık], kalınlık, yerleştirme f(x,u,t) → [x,y,z]; kan: kanat dirseği
    o.yuz=(L,kal,f,r1,r2,kan=0)=>{ const m=L.length, mx=L.reduce((s,q)=>s+q[0],0)/m, mu=L.reduce((s,q)=>s+q[1],0)/m, A=new V3(...f(0,0,0)), B1=new V3(...f(0,0,1)).sub(A).normalize(); for (const s of [1,-1]) for (let i=0;i<m;i++){ const j=(i+1)%m, t=[[L[i][0],L[i][1],0],[L[j][0],L[j][1],0],[mx,mu,s*kal]], q=t.map(z=>new V3(...f(...z))), y=q[1].clone().sub(q[0]).cross(q[2].clone().sub(q[0])), yon=y.dot(B1)*s>0; for (const w of yon?[0,1,2]:[0,2,1]) kos(q[w].toArray(),B1.clone().multiplyScalar(s).toArray(),s>0?r1(t[w][0],t[w][1]):r2(t[w][0],t[w][1]),[S(q[w].x),kan?Math.max(1e-3,t[w][1]):0,kan]); } };
    o.top=(x,y,z,r,cc)=>{ const g=new T.IcosahedronGeometry(r,0), q=g.attributes.position, w=g.attributes.normal; for (let i=0;i<q.count;i++) kos([x+q.getX(i),y+q.getY(i),z+q.getZ(i)],[w.getX(i),w.getY(i),w.getZ(i)],cc,[S(x),0,0]); g.dispose(); };
    o.bitir=()=>{ const g=new T.BufferGeometry(); for (const [ad,d,b] of [['position',p,3],['normal',n,3],['color',c,3],['aC',a,3]]) g.setAttribute(ad,new T.Float32BufferAttribute(d,b)); return g; }; return o; }
  // ara halkalar ekleyerek gövdeyi yumuşatır
  const sik=(H,k)=>{ const v=new T.CatmullRomCurve3(H.map(h=>new V3(h[1],h[2],h[3]))), q=[]; for (let i=0;i<H.length-1;i++) for (let j=0;j<k;j++){ const t=j/k, u=v.getPoint((i+t)/(H.length-1)); q.push([lerp(H[i][0],H[i+1][0],t),u.x,Math.max(.004,u.y),Math.max(.004,u.z)]); } q.push(H[H.length-1]); return q; };
  const TUR={
    yunus(){ const o=orgu(), sirt='#36485a', yan='#8d9da8', kar='#eceae2', bej='#b9b39c', d=az(); 
      o.govde(sik([[1,-.03,.012,.016],[.9,-.028,.03,.036],[.8,-.012,.05,.052],[.75,.012,.085,.076],[.66,.028,.122,.108],[.48,.03,.165,.148],[.2,.025,.19,.168],[-.1,.022,.178,.152],[-.4,.02,.13,.102],[-.66,.02,.08,.054],[-.86,.02,.045,.026],[-.98,.02,.018,.014]],d?1:2),d?12:16,(x,a)=>a>.42-(x>.5?.1:0)?sirt:a>-.28?(x>.02&&x<.7&&a<.34?bej:yan):x>.76&&a>-.5?sirt:kar);
      o.yuz([[.16,0],[-.0,.13],[-.1,.185],[-.135,.19],[-.12,.12],[-.13,.04],[-.16,0]],.016,(x,u,t)=>[x-.03,.2+u,t],()=>sirt,()=>'#2f4050');
      for (const s of [1,-1]){ o.yuz([[.05,0],[-.02,.12],[-.1,.215],[-.15,.225],[-.12,.12],[-.1,.02],[-.08,0]],.012,(x,u,t)=>[x+.42,-.075-u*.55+t*.8,s*(.1+u*.8)],()=>'#3f5161',()=>'#5b6c79'); o.yuz([[.1,0],[.03,.12],[-.07,.25],[-.11,.265],[-.075,.13],[-.035,.0]],.014,(x,u,t)=>[x-.97,.02+t,s*u],()=>sirt,()=>'#5a6b78'); o.top(.7,.018,s*.098,.014,'#0b0f12'); }
      return o.bitir(); },
    balina(){ const o=orgu(), sirt='#3a4c58', koyu='#2b3a45', kar='#cfd4d2', d=az(), N=d?18:26;
      o.govde(sik([[1,.0,.03,.05],[.93,.0,.072,.095],[.78,.005,.125,.145],[.55,0,.172,.185],[.25,-.005,.2,.2],[-.05,.005,.185,.178],[-.35,.018,.135,.12],[-.62,.028,.082,.066],[-.84,.03,.046,.034],[-.98,.03,.02,.02]],d?1:2),N,(x,a,j)=>x>-.12&&a<-.3?(j%2?kar:'#7d898d'):a<-.62&&x>-.5?'#8e9a9e':a>.75?koyu:sirt);
      o.yuz([[.14,0],[-.02,.05],[-.1,.075],[-.13,.06],[-.2,0]],.022,(x,u,t)=>[x-.32,.145+u,t],()=>koyu,()=>koyu);
      for (const s of [1,-1]){ o.yuz([[.075,0],[.05,.18],[.0,.36],[-.07,.5],[-.12,.53],[-.115,.4],[-.085,.2],[-.07,0]],.02,(x,u,t)=>[x+.42,-.07-u*.34+t,s*(.14+u*.92)],(x,u)=>u>.3&&x<-.02?'#dfe3e0':sirt,()=>'#e6e8e4'); o.yuz([[.12,0],[.06,.14],[-.05,.29],[-.12,.345],[-.13,.28],[-.1,.16],[-.115,.07],[-.06,0]],.018,(x,u,t)=>[x-.96,.03+t,s*u],()=>koyu,(x,u)=>u>.05?'#dfe2df':koyu); o.top(.66,-.0,s*.158,.009,'#0b0f12'); }
      for (let i=0;i<(d?6:12);i++) { const x=.95-i*(d?.05:.026); o.top(x,.058+(.95-x)*.3,((i%3)-1)*.035,.013,sirt); }; return o.bitir(); },
    // kanat uzaklıkları z ekseninde; dirsek .42
    marti(){ const o=orgu(), be='#f8f8f4', gri='#9aa6ad', uc='#23282c', d=az();
      o.govde([[1,-.02,.006,.006],[.86,-.005,.035,.03],[.84,.02,.055,.05],[.72,.05,.1,.088],[.6,.045,.095,.085],[.44,.015,.13,.125],[.1,0,.165,.165],[-.3,.01,.12,.13],[-.62,.03,.05,.085],[-1,.035,.012,.11]],d?8:12,(x,a)=>x>.85?'#e8a92a':x>.4?be:a>.35&&x>-.55?gri:be);
      for (const s of [1,-1]){ o.yuz([[.3,0],[.4,.4],[.34,.62],[.2,.62],[-.02,.4],[-.18,0]],.03,(x,u,t)=>[x,.07+t,s*(.08+u)],()=>gri,()=>be,.45); o.yuz([[.4,.4],[.28,.85],[.02,1.3],[-.2,1.62],[-.22,1.5],[-.1,1.05],[-.02,.7],[-.02,.4]],.018,(x,u,t)=>[x,.07+t,s*(.08+u)],(x,u)=>u>1.25?uc:gri,(x,u)=>u>1.35?uc:be,.45); o.top(.76,.07,s*.078,.014,'#0b0f12'); }
      return o.bitir(); },
    ucan(){ const o=orgu(), sirt='#2f5f8c', gum='#cfdbe0'; o.govde([[1,0,.01,.01],[.86,.005,.06,.05],[.55,.01,.105,.08],[.1,.005,.11,.082],[-.4,0,.075,.05],[-.75,0,.035,.02],[-.88,0,.02,.01]],az()?6:8,(x,a)=>a>.3?sirt:gum);
      for (const s of [1,-1]){ o.yuz([[.12,0],[.05,.4],[-.12,.85],[-.3,.95],[-.38,.6],[-.3,.25],[-.12,0]],.006,(x,u,t)=>[x+.42,.05+t,s*(.05+u)],()=>'#8fb4cc',()=>'#a9c8d8',.5); o.yuz([[.06,0],[-.04,.22],[-.16,.3],[-.14,.1],[-.08,0]],.005,(x,u,t)=>[x-.35,-.02+t,s*(.03+u)],()=>'#8fb4cc',()=>'#a9c8d8',.2); o.top(.8,.02,s*.05,.022,'#0b0f12'); }
      o.yuz([[.08,0],[-.12,.24],[-.18,.26],[-.1,.04],[-.1,-.04],[-.24,-.4],[-.18,-.38],[.0,-.06]],.006,(x,u,t)=>[x-.88,u,t],()=>sirt,()=>sirt); return o.bitir(); } };
  let cM=null; const canM=()=>{ if (cM) return cM; cM=new T.MeshStandardMaterial({color:'#fff',vertexColors:true,roughness:.34,metalness:.06}); cM.onBeforeCompile=s=>{ s.vertexShader='attribute vec3 aC;attribute vec4 iH;attribute vec2 iF;\n'+s.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
float yn=position.z<0.?-1.:1.,sS=aC.x;
if(aC.y>0.){float q=yn*(aC.y<aC.z?iF.x:iF.y),sq=sin(q),cq=cos(q);objectNormal=vec3(objectNormal.x,objectNormal.y*cq+objectNormal.z*sq,objectNormal.z*cq-objectNormal.y*sq);}
else{float eg=iH.y*(2.*sS*sin(iH.x-2.4*sS)-2.4*sS*sS*cos(iH.x-2.4*sS))/1.5-iH.z*2.*(sS-.33)/1.5;objectNormal=normalize(vec3(objectNormal.x+eg*objectNormal.y,objectNormal.y-eg*objectNormal.x,objectNormal.z));}`).replace('#include <begin_vertex>',`#include <begin_vertex>
transformed.y+=iH.y*sS*sS*sin(iH.x-2.4*sS)-iH.z*(sS-.33)*(sS-.33);
if(aC.y>0.){float ic=min(aC.y,aC.z),ds=max(aC.y-aC.z,0.);transformed.y+=ic*sin(iF.x)+ds*sin(iF.y);transformed.z+=yn*(ic*cos(iF.x)+ds*cos(iF.y)-aC.y);}`); }; cM.customProgramCacheKey=()=>'canli'; return cM; };
  // n canlılık sürü. koy(i,x,y,z,yön,yunuslama,yatış,ölçek,evre,çırpma,bükülme,kanat1,kanat2)
  function suru(tur,n){ const g=TUR[tur](), at=(ad,b)=>{ const a=new T.InstancedBufferAttribute(new Float32Array(n*b),b); a.setUsage(T.DynamicDrawUsage); g.setAttribute(ad,a); return a; }, H=at('iH',4), F=at('iF',2), m=new T.InstancedMesh(g,canM(),n); m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.frustumCulled=false; m.count=0; C.sea.add(m); let j=0;
    return { m, bas(){ j=0; }, koy(x,y,z,a,p,r,s,ev=0,cr=0,bk=0,k1=0,k2=0){ m.setMatrixAt(j,M.compose(P.set(x,y,z),Q.setFromEuler(E.set(r,a,p)),SC.setScalar(s))); H.setXYZW(j,ev,cr,bk,0); F.setXY(j,k1,k2); j++; }, son(){ m.count=j; if (!j) return; m.instanceMatrix.needsUpdate=H.needsUpdate=F.needsUpdate=true; } }; }

  /* ---------- Su sıçraması ---------- */
  // Damlalar küçük ve çok, sis iri ve soluk: her tanenin boyu ve saydamlığı ömrüyle değişir
  // telefonda (düşük kalite) büyük sıçramaların tane sayısı yarıya iner, sis biraz irileşir
  let SN=3000, sp=null, si=0, top=1, isin=40; function tane(x,y,z,a,b,c,s,o,t){ const v=sp.v[si=(si+1)%SN]; v.x=x; v.y=y; v.z=z; v.a=a; v.b=b; v.c=c; v.s=s; v.o=o; v.t=t; v.l=t; }
  function sicra(x,y,z,n,g,h){ if (!sp) return; const by=n>=30, kc=SN<2000, m=Math.ceil(n*(kc?by?4.5:6:by?9:5)); top=1; for (let i=0;i<m;i++){ const a=Math.random()*6.283, r=Math.sqrt(Math.random()), sis=Math.random()<(by?.42:.3), q=g*r; tane(x+Math.cos(a)*q*.55,y,z+Math.sin(a)*q*.55,Math.cos(a)*q*(sis?.8:1.6),h*(sis?.2+Math.random()*.62:.4+Math.random()*.8)*(1.15-.5*r),Math.sin(a)*q*(sis?.8:1.6),sis?(by?2.6:1.1)*(kc?1.25:1)*(.6+Math.random()):(kc&&by?.28:.2)+Math.random()*Math.random()*.6,sis?.2:.75,sis?1.1+Math.random()*.9:2.4); } }
  function sicAdim(dt){ if (!sp||!top) return; let c=0; const p=sp.p.geometry.attributes.position, q=sp.p.geometry.attributes.aS; sp.v.forEach((v,i)=>{ if (v.l>0){ c++; v.l-=dt; const k=1-v.l/v.t; v.b-=(v.s>.9?9:13)*dt; if (v.s>.9){ const f=Math.exp(-1.3*dt); v.a*=f; v.c*=f; } v.x+=(v.a-cur.spd*3)*dt; v.y+=v.b*dt; v.z+=v.c*dt; if (v.y<-.6) v.l=0; q.setXY(i,v.s*(v.s>.9?1+1.1*k:1),v.o*Math.min(1,k*9+.25)*(1-k*k)); } p.setXYZ(i,v.x,v.l>0?v.y:-999,v.z); }); if (isin>0) isin--; top=c||isin; sp.p.visible=top>0; /* ilk karelerde görünür kalır ki gölgelendirici önceden derlensin */ if (c) p.needsUpdate=q.needsUpdate=true; }

  /* ---------- Yunus sürüsü ---------- */
  let A=null; const YN=9; function kur(){ SN=az()?1400:3000; A={ yu:suru('yunus',YN), ba:suru('balina',4), ma:suru('marti',16), uc:suru('ucan',26) }; const p=C.pts(SN,'#f6fcfc',2,1); p.frustumCulled=false; p.geometry.setAttribute('aS',new T.BufferAttribute(new Float32Array(SN*2),2)); p.material.onBeforeCompile=h=>{ h.vertexShader='attribute vec2 aS; varying float vS;\n'+h.vertexShader.replace('gl_PointSize = size;','gl_PointSize = size*aS.x; vS=aS.y;'); h.fragmentShader='varying float vS;\n'+h.fragmentShader.replace('#include <opaque_fragment>','diffuseColor.a*=vS;\n#include <opaque_fragment>'); }; p.material.depthWrite=false; p.visible=false; C.sea.add(p); sp={p,v:Array.from({length:SN},()=>({l:0,x:0,y:-999,z:0,a:0,b:0,c:0,s:1,o:0,t:1}))}; A.yf=Array.from({length:YN},()=>-1); A.bf=Array.from({length:4},()=>-1); }
  // u: 0 gelir, 1 gider. Pruva dalgasında yarışır, sırayla sudan çıkar
  function yunuslar(dt,n,u){ const S=C.S, G=A.yu, t=C.time*(calm?.55:1); for (let i=0;i<n;i++){ const T0=2.5+ka(i,1)*.9, e=t/T0+ka(i,2)*5, tur=Math.floor(e), f=e-tur, hv=.42, yk=ka(tur*7+i,3), h=yk>.72?3.6+ka(tur+i,4)*2.2:.9+yk*1.5, v=11, yan=i%3===2?-1:1, gel=(1-ym(0,.16,u))*-90+ym(.84,1,u)*120;
      const x=S.L*.5+6+((i*13)%34)-((i%3)*17)+Math.sin(t*.31+i*2.1)*9+gel, z=yan*(S.B/2+7+(i%4)*6+Math.sin(t*.23+i)*3)+(yan<0?-4:0), d=height(x,z)*.85, s=2.9+ka(i,6)*.7; let y, pit, bk, cr;
      if (f<hv){ const q=f/hv; y=-1.1+(h+1.1)*4*q*(1-q); pit=Math.atan2((h+1.1)*4*(1-2*q)/(T0*hv),v)*1.25; bk=.16+.1*q; cr=.03; } else { const q=(f-hv)/(1-hv), dl=1.5+h*.25; y=-1.1-dl*Math.sin(q*Math.PI); pit=Math.atan2(-dl*Math.PI*Math.cos(q*Math.PI)/(T0*(1-hv)),v)*1.25; bk=0; cr=.15; }
      const w=f<.06?0:f<hv-.05?1:2; if (A.yf[i]!==w){ const o=A.yf[i]; A.yf[i]=w; if (w===1&&o===0) sicra(x+1.6,d+.1,z,h>3?9:4,2.6,h>3?5.5:3.4); if (w===2&&o===1) sicra(x+2,d+.1,z,h>3?14:6,3.4,h>3?6.5:3.8); }
      G.koy(x,y+d,z,Math.sin(t*.4+i*1.7)*.12*yan,pit,(yk>.86&&f<hv?ym(0,1,f/hv)*6.283:Math.sin(tur*2.3+i)*.28),s,t*8.5+i*2,cr,bk); } }

  /* ---------- Balina: soluk verir, sırtını büker, kuyruğunu kaldırıp dalar, ara sıra sudan sıçrar ---------- */
  function balinalar(n,yer,t,tek){ const G=A.ba, hz=calm?.6:1; for (let i=0;i<n;i++){ const T0=12.5+i*1.1, e=t*hz/T0+(tek?.02:[.04,.62,.84,.38][i]), tur=Math.floor(e), f=e-tur, [X0,Z0]=yer(i), s=11.5-i*1.1, atla=!tek?(tur+i)%3===2:e>1, x=X0+(f-.4)*34, d=height(x,Z0)*.6; let y,pit=0,rol=0,bk=0,cr=.07; if (tek&&tur>1) continue;
      if (atla){ // sıçrayış: dik çıkar, havada yan döner, sırtüstü düşer
        const q=(f-.3)/.2; if (q<0||q>1.25){ A.bf[i]=0; if (q<-.7||q>1.25) continue; } const k=kl(q,-.7,1.25); y=-s*.95+s*1.75*4*kl(k,0,1)*(1-kl(k,0,1))*.72-(k>1?(k-1)*s*2:0)-(k<0?-k*4:0); pit=lerp(1.05,-.1,ym(.25,1,k)); rol=ym(.2,.95,k)*2.4; bk=-.12*ym(.3,.7,k); cr=.05; const w=q<.12?1:q<.86?2:3; if (q>=0&&A.bf[i]!==w){ A.bf[i]=w; if (w===2) sicra(x+3,d,Z0,34,9,9); if (w===3) sicra(x,d+.5,Z0,90,17,14); }
        G.koy(x,y+d,Z0,.25,pit,rol,s,t*2+i,cr,bk,-.35*ym(.1,.5,k),0); continue; }
      const cik=ym(.04,.16,f), dal=ym(.52,.68,f), son=ym(.7,.92,f); y=lerp(-s*.75,s*.02,cik)+Math.sin(f*38)*.25*cik*(1-dal)-dal*s*.24-son*s*1.25; pit=(1-cik)*.34-dal*.78-son*.5; bk=.05+ym(.44,.54,f)*(1-ym(.56,.68,f))*.34-ym(.6,.7,f)*.12; cr=.05+.05*(1-dal);
      if (f>.93){ A.bf[i]=0; continue; } if (f>.13&&f<.2||f>.33&&f<.38){ if (Math.random()<.75) for (let j=0;j<2;j++){ sicra(x+s*.56,d+s*.13,Z0,1,1.1,15); } } const w=f>.6?2:1; if (A.bf[i]!==w){ if (w===2) sicra(x-s*.3,d,Z0,16,8,3.5); A.bf[i]=w; }
      if (son>.05&&son<.8&&Math.random()<.6) sicra(x-s*.8*Math.cos(pit),d+Math.max(0,y-Math.sin(pit)*s),Z0+(Math.random()-.5)*s*.5,1,1.2,1);
      G.koy(x,y+d,Z0,.08*Math.sin(t*.2+i),pit,Math.sin(t*.35+i)*.09,s,t*1.7+i*2,cr,bk); } }

  /* ---------- Martılar ---------- */
  function martilar(night){ const G=A.ma, S=C.S; G.bas(); if ((X.near>.1||cur.port>.35||cur.dep>0||X.man||X.k==='bosfor')&&night<.6&&cur.wave<4&&cur.rain<.4) for (let i=0;i<16;i++){ const yn=i%3?1:-1, hz=.2+(i%5)*.045, ph=i*1.9, t=C.time*hz*(calm?.3:1)*yn+ph, cx=i%2?-S.L*.42:S.L*.12, R=(26+i*7%46)*(1+.3*Math.sin(t*2.3)), x=cx+Math.cos(t)*R*1.7, z=10+Math.sin(t)*R+(i%2?0:26), y=26+(i*11)%26+Math.sin(t*1.7)*6+S.D*.4, sz=Math.sin(t*3+i), c=ym(-.35,-.05,sz), ev=C.time*(calm?2.2:7.6+ka(i,2)*1.6)+ph*3, tir=Math.cos(t*1.7)*yn;
        // çırparken dirsek gecikir, süzülürken kanat hafif kırık durur
        G.koy(x,y+Math.sin(ev)*-.12*c,z,-t-yn*Math.PI/2,kl(tir*.22,-.3,.3),-yn*(.28+.22*(1-c)),2.3+ka(i,5)*.5,0,0,0,lerp(.16,.12+Math.sin(ev)*.62,c),lerp(-.12,Math.sin(ev-.95)*.85-.1,c)); } G.son(); }

  /* ---------- Uçan balıklar ---------- */
  function balik(night){ const S=C.S, G=A.uc, la=X.enl?.()||0; G.bas(); if (sail&&la>0&&la<27&&night<.3&&cur.port<.05&&!cur.dep&&!X.k&&!X.man&&cur.wave<2.6&&cur.spd>.6&&cur.rain<.2) for (let i=0;i<26;i++){ const k=i%2?1:-1, w=C.time/3.4+Math.floor(i/9)*.37+(i%9)*.025, u=w%1, tur=Math.floor(w), h=(Math.sin((tur*7.1+i)*12.9)+1)/2; if (u>.62) continue; const f=u/.62, x=S.L*.44-f*26+h*16, z=k*(S.B*.5+5+f*(22+h*16)), y=height(x,z)+Math.sin(f*Math.PI)*(2.2+h*1.6), ac=ym(0,.12,f)*ym(1,.9,f), ti=Math.sin(C.time*34+i)*.1; if (f<.03||f>.97) sicra(x,y+.1,z,1,1.2,2.4); G.koy(x,y,z,-k*.95,Math.cos(f*Math.PI)*.3,0,1.25,C.time*30+i,f<.2?.14:.03,0,lerp(-1.2,.18,ac)+ti,lerp(-1.2,.05,ac)+ti); } G.son(); }

  let dT=0, bT=0; function adim(dt,night){ if (!C.S?.L) return; if (!A) kur(); const fx=X.hayvan||'', acik=!(X.k||tgt.port>.3||cur.dep||X.man||X.quiet||cur.wave>3||night>.5||C.cam.position.y<0);
    A.yu.bas(); A.ba.bas(); const S=C.S;
    if (fx==='dolphin'){ dT=0; yunuslar(dt,YN,.5); } else if (acik&&!fx){ dT+=dt; const c=dT%56; if (c>13&&c<33) yunuslar(dt,6,(c-13)/20); } else dT=0;
    if (fx==='whale'){ bT=0; balinalar(4,i=>[62-i*64,S.B/2+58+i*24],(A.bt+=dt),0); } else if (acik&&!fx){ bT+=dt; const c=bT%150; if (c>62&&c<98) balinalar(1,()=>[S.L*.2,S.B/2+95],c-62,1); }
    if (fx!=='whale') A.bt=0;
    A.yu.son(); A.ba.son(); martilar(night); balik(night); sicAdim(dt); }
  const base=X.step; X.step=(dt,n=0,dk=0)=>{ base(dt,n,dk); adim(dt,n); };

  /* ---------- Ağaçlar ---------- */
  // Doku: solda yayvan yapraklı, ortada iğne yapraklı, sağda şemsiye taçlı ağaç. Yaprak rengi örnek renginden gelir
  let aM=null; const agT=()=>{ const t=C.canvasTex(768,256,(c,w,h)=>{ const r=rng('agac',1), yap=(x,y,b,l)=>{ c.fillStyle=`hsl(${62+r()*26},${16+r()*16}%,${l}%)`; c.beginPath(); c.ellipse(x,y,b,b*(.5+r()*.4),r()*3.14,0,7); c.fill(); };
      const dal=(x0,y0,x1,y1,k)=>{ c.strokeStyle='#8d7a63'; c.lineWidth=k; c.beginPath(); c.moveTo(x0,y0); c.quadraticCurveTo((x0+x1)/2+(r()-.5)*10,(y0+y1)/2,x1,y1); c.stroke(); };
      // yayvan: gövde, dallar, sonra kümeler alttan üste, koyudan açığa
      dal(128,254,128,120,13); for (const [a,b] of [[70,120],[188,116],[100,80],[158,76]]) dal(128,190,a,b,6);
      const K=[]; for (let i=0;i<26;i++){ const a=r()*6.283, q=Math.sqrt(r()); K.push([128+Math.cos(a)*q*78,100+Math.sin(a)*q*62,22+r()*16]); } K.sort((a,b)=>b[1]-a[1]); for (const [x,y,b] of K) for (let j=0;j<80;j++){ const a=r()*6.283, q=Math.sqrt(r())*b*1.12, py=Math.sin(a)*q; yap(kl(x+Math.cos(a)*q,8,248),kl(y+py,8,214),2.6+r()*3.4,kl(66-py/b*17-(y-90)*.17+(r()-.5)*16,30,92)); }
      // iğne yapraklı: aşağı sarkan kat kat dallar
      dal(384,254,384,30,8); for (let k=0;k<15;k++){ const y=226-k*14.4, b=(1-k/15.5)*94+5; for (let j=0;j<b*2.6;j++){ const u=(r()*2-1), x=384+u*b, yy=y-14*(1-Math.abs(u))+Math.abs(u)*9+r()*15; c.strokeStyle=`hsl(${74+r()*24},${14+r()*12}%,${kl(48+(1-Math.abs(u))*8+(r()-.5)*24-(yy>y+8?12:0),24,82)}%)`; c.lineWidth=1.6+r()*1.8; c.beginPath(); c.moveTo(x,yy); c.lineTo(x+u*8,yy+6+r()*7); c.stroke(); } }
      // şemsiye: akasya ve fıstık çamı
      dal(640,254,640,110,9); for (const a of [560,600,684,722]) dal(640,170,a,84,5); for (let j=0;j<1500;j++){ const u=r()*2-1, q=Math.sqrt(1-u*u); yap(640+u*116,78+(r()*2-1)*26*q-10*q,2.6+r()*3,kl(66+(r()-.5)*22-(r()*2-1)*6,34,90)); } });
    t.generateMipmaps=true; return t; };
  const agM=()=>{ if (aM) return aM; aM=X.karli(new T.MeshStandardMaterial({color:'#fff',map:agT(),roughness:1,metalness:0,alphaTest:.42,side:T.DoubleSide})); const e=aM.onBeforeCompile; aM.onBeforeCompile=s=>{ e(s); s.uniforms.uZ=X.ruz; s.vertexShader='uniform float uZ;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\n{float q=max(0.,position.y+.55),f=instanceMatrix[3].x*.21+instanceMatrix[3].z*.17;transformed.x+=(sin(uZ*1.3+f)+.4*sin(uZ*3.1+f*2.3))*.022*q;}\n#endif');
      // yüzeyin arkası da aynı ışığı alır, uzakta yapraklar erimesin diye doku saydamlığı yükseltilir
      s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);').replace('#include <alphatest_fragment>','{vec2 zz=vMapUv*vec2(768.,256.);diffuseColor.a*=1.+.35*clamp(.5*log2(max(dot(dFdx(zz),dFdx(zz)),dot(dFdy(zz),dFdy(zz)))),0.,4.);}\n#include <alphatest_fragment>'); }; aM.customProgramCacheKey=()=>'agac'; return aM; };
  X.ruz={value:0};

  /* ---------- Bina gövdeleri ---------- */
  // Birim küp içinde parapetli, çıkmalı, kademeli üç gövde; pencere dokusu duvar boyunca kesintisiz sürer (scene3.js, pl.city)
  const bG={}, bina=k=>{ if (bG[k]) return bG[k]; const p=[],n=[],u=[], dor=(v,nn,uv)=>{ for (const i of [0,1,2,0,2,3]){ p.push(...v[i]); n.push(...nn[i]); u.push(...uv[i]); } };
      const duvar=(L,y0,y1,yum)=>{ let s=0; const m=L.length; for (let i=0;i<m;i++){ const a=L[i], b=L[(i+1)%m], dx=b[0]-a[0], dz=b[1]-a[1], l=Math.hypot(dx,dz), N=[dz/l,0,-dx/l]; const f=q=>Math.abs(N[0])>.5?.5-q[1]*Math.sign(N[0]):q[0]*Math.sign(-N[2])*-1+.5, nk=q=>{ if (!yum) return N; const v=new V3(q[0]-yum[0],0,q[1]-yum[1]); return v.normalize().toArray(); };
        dor([[a[0],y0,a[1]],[a[0],y1,a[1]],[b[0],y1,b[1]],[b[0],y0,b[1]]].map(q=>q),[N,N,N,N],[[f(a),y0+.5],[f(a),y1+.5],[f(b),y1+.5],[f(b),y0+.5]]); } };
      const cati=(L,y)=>{ for (let i=1;i<L.length-1;i++) for (const q of [L[0],L[i+1],L[i]]){ p.push(q[0],y,q[1]); n.push(0,1,0); u.push(0,0); } };
      const kut=(x0,x1,y0,y1,z0,z1)=>{ const L=[[x0,z0],[x0,z1],[x1,z1],[x1,z0]].reverse(); duvar(L,y0,y1); cati(L,y1); };
      // korkuluk duvarı: içeri çökük çatı görünümü verir
      const par=(x0,x1,z0,z1,y,h=.025,t=.03)=>{ kut(x0-.012,x1+.012,y-.012,y+h,z0-.012,z0+t); kut(x0-.012,x1+.012,y-.012,y+h,z1-t,z1+.012); kut(x0-.012,x0+t,y-.012,y+h,z0+t,z1-t); kut(x1-t,x1+.012,y-.012,y+h,z0+t,z1-t); };
      if (k===0){ kut(-.46,.46,-.5,.47,-.44,.44); par(-.46,.46,-.44,.44,.47); for (const s of [1,-1]) for (const x of [-.27,.27]) kut(x-.115,x+.115,-.36,.4,s>0?.44:-.5,s>0?.5:-.44); kut(-.12,.1,.47,.55,-.1,.14); kut(.2,.32,.47,.515,-.25,-.1); }
      else if (k===1){ kut(-.5,.5,-.5,-.36,-.5,.5); par(-.5,.5,-.5,.5,-.36,.012); kut(-.43,.43,-.36,.24,-.43,.43); par(-.43,.43,-.43,.43,.24,.012); kut(-.34,.34,.24,.44,-.34,.34); par(-.34,.34,-.34,.34,.44,.014); kut(-.16,.16,.44,.5,-.16,.16); kut(-.012,.012,.5,.66,-.012,.012); }
      else { const c=az()?2:4, r=.16, L=[]; for (const [x,z,a] of [[.5-r,.5-r,0],[-.5+r,.5-r,1],[-.5+r,-.5+r,2],[.5-r,-.5+r,3]]) for (let i=0;i<=c;i++){ const q=(a+i/c)*Math.PI/2; L.push([x+Math.cos(q)*r,z+Math.sin(q)*r]); } const D=L.slice().reverse(); duvar(D,-.5,.46); cati(L,.46); const G=L.map(([x,z])=>[x*1.05,z*1.05]); duvar(G.slice().reverse(),.445,.475); cati(G,.475); kut(-.22,.05,.475,.55,-.2,.12); kut(.14,.3,.475,.52,.0,.2); }
      const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(p,3)); g.setAttribute('normal',new T.Float32BufferAttribute(n,3)); g.setAttribute('uv',new T.Float32BufferAttribute(u,2)); return bG[k]=g; };
  // l: [x, y, z, en, boy, derinlik, dönüş, renk]; yüksek binalar kule, ötekiler sırayla apartman ya da yuvarlak köşeli
  X.bina=(g,m,l,pal)=>{ const K=[[],[],[]], c=new T.Color(), e=new T.Euler(); l.forEach((o,i)=>K[o[4]>44&&o[4]/o[3]>1.7?1:i%5<3?0:2].push([o,i])); return K.map((L,k)=>{ if (!L.length) return null; const q=new T.InstancedMesh(bina(k),m,L.length); L.forEach(([o,i],j)=>{ q.setMatrixAt(j,M.compose(P.set(o[0],o[1],o[2]),Q.setFromEuler(e.set(0,o[6]||0,0)),SC.set(o[3],o[4],o[5]))); q.setColorAt(j,c.set(o[7]||pal[i%pal.length])); }); q.frustumCulled=false; q.castShadow=q.receiveShadow=true; g.add(q); return q; }).filter(Boolean); };
  // yüzey sayısı az, normaller taç merkezinden dışarı bakar: ağaç yuvarlak görünür
  const agG={}; function geo(tur){ if (agG[tur]) return agG[tur]; const p=[],n=[],u=[], k={yap:0,cam:1,sem:2}[tur], q=new V3(), yz=(f,u0,u1,v0,v1)=>{ for (const [a,b] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){ const w=f(a*2-1,b); p.push(...w); q.set(w[0],tur==='cam'?.25+.25*Math.hypot(w[0],w[2]):w[1]*.9+.35,w[2]).normalize(); n.push(q.x,q.y,q.z); u.push((k+lerp(u0,u1,a))/3,lerp(v0,v1,b)); } };
    // y: yap ve sem -1..1.1, cam -.5...5
    const [y0,y1]=tur==='cam'?[-.52,.52]:[-1.05,1.12], N=3; for (let i=0;i<N;i++){ const a=i/N*Math.PI+.2, c=Math.cos(a)*1.2, s=Math.sin(a)*1.2; yz((x,y)=>[c*x,lerp(y0,y1,y),s*x],.005,.995,.004,.996); }
    // yukarıdan bakınca da dolu dursun: taçtan geçen eğik yüzeyler
    if (tur!=='cam') for (const [e,b] of [[.32,.25],[-.38,-.05]]) yz((x,y)=>[x*.95,b+(tur==='sem'?.3:.12)+e*(y*2-1)*(tur==='sem'?.25:1),(y*2-1)*.95],.12,.88,tur==='sem'?.58:.34,tur==='sem'?.8:.9); else for (const [b,r] of [[-.22,.78],[.08,.46]]) for (const s of [1,-1]) yz((x,y)=>[x*r,b+(1-y)*.0+y*.2-.1,s*r*(1-y)],.2,.8,.14,.55);
    const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(p,3)); g.setAttribute('normal',new T.Float32BufferAttribute(n,3)); g.setAttribute('uv',new T.Float32BufferAttribute(u,2)); return agG[tur]=g; }
  // l: [x, y, z, en, boy, derinlik, dönüş]; renkler palet sırasından
  X.agac=(g,l,pal,tur='yap',sh)=>{ if (!l.length) return null; const m=new T.InstancedMesh(geo(tur),agM(),l.length), c=new T.Color(), e=new T.Euler(); l.forEach((o,i)=>{ m.setMatrixAt(i,M.compose(P.set(o[0],o[1],o[2]),Q.setFromEuler(e.set(0,o[6]??i*2.4,0)),SC.set(o[3],o[4],o[5]))); c.set(pal[(i*7+(i>>3))%pal.length]).multiplyScalar(1.55+.35*ka(i,9)); m.setColorAt(i,c); }); m.frustumCulled=false; m.castShadow=m.receiveShadow=!!sh; g.add(m); return m; };
  const b2=X.step; X.step=(dt,n=0,dk=0)=>{ X.ruz.value=C.time*(calm?.3:1)*(1+Math.min(1.2,cur.wind*.05)); b2(dt,n,dk); };
})();
