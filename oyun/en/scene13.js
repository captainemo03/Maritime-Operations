// Yoğun geçiş sahnesi: İstanbul Boğazı, Singapur Boğazı, Manş ve Süveyş girişinde gidiş geliş şeritleri ve karşılaşmalar.
// Oyuncunun gemisi merkezde durur, pruvası +x yönündedir. Sancak +z, iskele -z. Karşı şerit iskelede kalır (sağdan seyir).
(() => {
  const X=Scene3D.X, C=Scene3D._; if (!C) return; const {T,V3,mat,box,cyl,BOX,col,height,orbit,tgt,lerp}=C, kl=(v,a,b)=>Math.max(a,Math.min(b,v)), sm=(a,b,x)=>{ const t=kl((x-a)/(b-a),0,1); return t*t*(3-2*t); };
  const V0=8.25, SURE=44, sar=(x,P)=>((x+P/2)%P+P)%P-P/2, RENK=['#1f5f9c','#7a2a22','#24513f','#23282b','#5a2b20','#1f3f66'];
  const BOY={cont:[290,38],tank:[250,36],bulk:[210,29],lng:[285,46],lpg:[215,34],car:[195,34],gen:[138,22]};
  const TUR={ bogaz:['bulk','gen','tank','cont','lpg','gen'], sing:['cont','tank','lng','bulk','car','cont'], mans:['cont','car','bulk','gen','tank','lpg'], suez:['cont','tank','bulk','lng','car','cont'] };
  const M=new T.Matrix4(), Q=new T.Quaternion(), P=new V3(), S1=new V3(), Y=new V3(0,1,0);
  const kutular=(g,l,renk,geo=BOX,m=mat('#fff',{roughness:.9}))=>{ const q=new T.InstancedMesh(geo,m,l.length); l.forEach((b,i)=>{ q.setMatrixAt(i,M.compose(P.set(b[0],b[1],b[2]),Q.setFromAxisAngle(Y,b[6]||0),S1.set(b[3],b[4],b[5]))); q.setColorAt(i,col(renk[i%renk.length])); }); q.frustumCulled=false; g.add(q); };

  /* ---------- Kıyılar ---------- */
  function kiyi(g,y,r){ const ev=(z0,n,h0,h1,w,renk,yay=2400,dz=130)=>{ const l=[]; for (let i=0;i<n;i++){ const h=h0+r()*(h1-h0); const q=[-yay+r()*yay*2,h/2+1,z0+(r()-.5)*dz,w+r()*w,h,w*.7+r()*w*.6]; if (y!=='bogaz'||z0>0||Math.abs(q[0]+300)>125) l.push(q); } kutular(g,l,renk); }, tepe=(z,n,h,c)=>{ const l=[]; for (let i=0;i<n;i++) l.push([-2700+i*5400/n+r()*160,-4,z+r()*160*Math.sign(z),330+r()*260,h*(.6+r()*.7),190+r()*90]); kutular(g,l,c,X.tepe.clone()); };
    if (y==='bogaz'&&X.stat){ const q=X.stat(); q.userData.stat=1; q.scale.setScalar(1.15); q.position.set(-300,24,-950); g.add(q); g.userData.isik=q.userData.isik; box(g,mat('#8d8a7c'),-300,7,-950,196,34,160); }
    if (y==='bogaz') for (const s of [1,-1]){ tepe(s*1150,13,95,['#55753f','#6c7f4c','#47683a']); ev(s*985,150,9,26,17,['#efe6d2','#e2c9a4','#d9a98a','#f3f0e8'],2500,90); const w=mat('#efe9da'), l=mat('#7f8f94'); for (const x of [-700,650]){ const m=new T.Group(); box(m,w,0,16,0,56,32,56); const d=new T.Mesh(new T.SphereGeometry(26,18,10,0,6.3,0,1.57),l); d.position.y=32; m.add(d); for (const [a,b] of [[-36,-36],[36,-36],[-36,36],[36,36]]) cyl(m,w,a,46,b,2.4,1.6,92,8); m.position.set(x*s,14,s*1040); g.add(m); } }
    else if (y==='sing'){ box(g,mat('#5d7a4a'),0,-3,-1190,5600,12,300); ev(-1150,95,40,190,26,['#b9c7cd','#8ea3ad','#dfe5e6','#6f8894'],1500,120); ev(-1090,60,14,40,40,['#c9cfd0','#e8d9bd'],2500,60); tepe(1250,10,42,['#3f6f3c','#4b7d43']); for (let i=0;i<6;i++){ const q=new T.Group(), c=mat('#2f6f9c'); for (const x of [-9,9]) box(q,c,x,30,0,3,60,3); box(q,c,0,60,14,22,4,86); q.position.set(-1700+i*90,2,-1060); g.add(q); } }
    else if (y==='mans'){ const l=[], u=[]; for (let i=0;i<64;i++){ const x=-2800+i*88, h=62+22*Math.sin(i*.31)+r()*12; l.push([x,h/2-3,-1130+Math.sin(i*.5)*26,96,h,110]); u.push([x,h+1,-1180+Math.sin(i*.5)*26,100,9,210]); } kutular(g,l,['#f4f2ea','#e9e6da','#fbfaf4']); kutular(g,u,['#6f9148','#7d9c52']); tepe(1300,9,30,['#7f8f5a','#8d9a63']); }
    else { box(g,mat('#dcc18b',{roughness:1}),0,-3,-1180,5600,10,420); box(g,mat('#dcc18b',{roughness:1}),0,-3,1180,5600,10,420); for (const s of [1,-1]) ev(s*1050,90,7,24,20,['#ece2cd','#d6c39c','#f0ead8'],2200,120); const w=mat('#efe9da'); for (const x of [-500,300]){ cyl(g,w,x,34,-1010,3,2,68,8); box(g,w,x+26,9,-1015,40,18,30); } tepe(-1500,8,70,['#c7a56c','#b8935c']); } }

  /* ---------- Karşılaşmalar: [tür, boy, en] ve kamera ---------- */
  const KAR={ sag:{c:[-2.45,.26,440]}, sol:{t:'gen',c:[.8,.3,420]}, yet:{t:'bulk',c:[2.65,.28,430]}, nuc:{t:'gen',c:[2.7,.3,430]}, karsi:{t:'lpg',c:[2.6,.3,440]}, gecen:{t:'cont',c:[.7,.3,430]} };
  // konum: [x, z, yön]; k: iyi, yavas, yakin, temas; b: karardan sonra geçen süre
  function yol(e,T0,b,k,L,B,G,E){ const s=sm(0,10,b), ara=E/2+(k==='iyi'?78:k==='yavas'?42:k==='yakin'?14:2.6), yan=-(B/2+ara), h=G/2;
    if (e==='sag'){ const pay=lerp(60,k==='iyi'?150:k==='yavas'?112:k==='yakin'?26:3,k?s:0), z0=488-h; let z=z0-16*(T0+(k==='yavas'?b*.15:0)); if (k==='temas') z=Math.max(z,h*.5); const dur=h-242; if (z<dur+60) z=dur+60*Math.exp((z-dur-60)/60); /* ayırma bölgesinde karşı şeritteki boşluğu bekler */ return [L/2+E/2+pay+(z>0?z*.5:z*.12),z,Math.PI/2]; }
    if (e==='sol'){ const x0=L/2+230-3*Math.min(T0,T0-b); if (!k) return [x0,-165,-Math.PI/2]; const x=x0-(k==='yavas'?11:17)*Math.max(0,b-2), d=sm(-L/2-h-20,-L/2-h-110,x); return [x,lerp(lerp(-165,yan-(k==='iyi'?20:0),s),-40,d),-Math.PI/2-1.571*s*(1-d*.75)]; }
    if (e==='yet'||e==='nuc'){ const n=e==='nuc', hx=n?h*.77+E*.32:h, yn=n?h*.65+E*.39:E/2, x0=L/2+hx+(n?300:240)-(n?8:4)*(T0-b), a=n?.7+T0*.004:0; if (!k) return [x0,0,a]; if (k==='iyi') return [x0-(n?12:10)*b,-(B/2+yn+(n?46:72))*s,a]; const son=L/2+hx+(k==='yavas'?125:k==='yakin'?16:2.6); return [son+(x0-son)*Math.exp(-b*.13),0,a]; }
    if (e==='karsi') return [L/2+h+560-20*(T0-b)-(k==='yavas'?14:20)*b,k?yan*s:0,Math.PI];
    return [-(L/2+h+330)+6*(T0-b)+(k==='yavas'?22:16)*b,k?lerp(-(B/2+E/2+70),yan,s):-(B/2+E/2+70),0]; }

  X.ek??={}; X.ek.trf=o=>{ const S=C.S, L=S.L, B=S.B, g=new T.Group(), kg=new T.Group(), r=rng('trafik',o.y,o.e), az=Kalite.lv==='dusuk', A=[], tur=TUR[o.y]; g.add(kg); kiyi(kg,o.y,r); if (kg.userData.isik) g.userData.isik=kg.userData.isik;
    const ek=(q,f,d=0)=>{ q.userData.dg=d; g.add(q); A.push([q,f]); if (d>40){ const w=X.iz(q,d,B); w.material.opacity=.55; } return q; }, gemi=(k,i)=>X.boat(...BOY[k],RENK[(i*5+o.y.length)%6],k);
    // karşı şerit: iki sıra, hepsi ters yöne gider
    for (let s=0;s<(az?1:2);s++) for (let i=0;i<4;i++){ const k=tur[(i+s*2)%6], x0=-1000+i*690+s*330, v=V0+(s?9:7); ek(gemi(k,i+s),T0=>[sar(x0-v*T0,2760),-332-s*150,Math.PI],BOY[k][0]); }
    // kendi şeridimizde öndeki ve arkadaki gemi
    if (['sag','sol','gecen'].includes(o.e)){ const k=tur[1]; ek(gemi(k,2),T0=>[L/2+BOY[k][0]/2+480+Math.sin(T0*.1)*12,6,0],BOY[k][0]); }
    if (o.e!=='gecen'){ const k=tur[3]; ek(gemi(k,4),T0=>[-(L/2+BOY[k][0]/2+430),-4,0],BOY[k][0]); }
    // sancak kıyısına yakın balıkçılar, yelkenliler, feribotlar
    const nk=az?3:8; for (let i=0;i<nk;i++){ const f=i%3<2, q=f?X.balikci():X.yelkenli(), x0=-1100+i*317, z=530+i*22, v=V0+(i%2?-3:3); ek(q,T0=>[sar(x0-v*T0,2500),z,i%2?0:Math.PI]); }
    for (let i=0;i<(az?1:3);i++){ const q=X.boat(o.y==='mans'?120:64,o.y==='mans'?20:13,i%2?'#f2d24a':'#eef0ea','ferry'), d=i%2?1:-1; ek(q,T0=>[sar(-600+i*700+(d*11-V0)*T0,2600),742+i*44,d>0?0:Math.PI]); }
    // demirde bekleyenler
    if (o.y!=='mans') for (let i=0;i<(az?2:5);i++){ const k=tur[(i*2+1)%6], z=i%2?-640-i*24:915+i*8; ek(gemi(k,i+3),T0=>[sar(-1250+i*620-V0*T0,3100),z,.5]).userData.dem=1; }
    // ayırma bölgesinin şamandıraları
    for (let i=0;i<6;i++) ek(X.samandira('y'),T0=>[sar(-1100+i*420-V0*T0,2520),-262,0]);
    const D=KAR[o.e], [bk,G,E]=o.e==='sag'?['ferry',o.y==='mans'?165:95,o.y==='mans'?26:18]:[D.t,...BOY[D.t]], kar=X.boat(G,E,o.e==='sag'?'#eef0ea':o.e==='nuc'?'#7a2a22':'#c2551d',bk); g.add(kar); let iz=null; if (o.e!=='nuc'){ iz=X.iz(kar,G,E); iz.material.opacity=.6; }
    if (o.e==='nuc') for (const y of [34,40]){ const q=new T.Mesh(new T.SphereGeometry(2.3,12,10),mat('#0c0f10')); q.position.set(-G*.3,y,0); kar.add(q); } // iki siyah küre: kumandadan aciz
    let Tk=null, k='', w=0, T0=0; X.trf={ cevap(sonuc){ k=sonuc; Tk=T0; }, bekle:0, get e(){ return o.e; } }; const p2=new V3();
    return { g, ex:[], cam:{a:D.c[0],e:D.c[1],r:D.c[2]}, spd:.75, end(){ X.trf=null; X.isikSil(g); X.rud=0; X.list=0; }, step(p,dt){ if (X.trf?.bekle&&!k) w=Math.min(3,w+dt*.12); T0=p*SURE+w; const b=Tk==null?0:T0-Tk, don=k==='iyi'&&!['sol','gecen'].includes(o.e)?sm(0,7,b)*(1-sm(14,26,b)):0; g.rotation.y=don*.17; X.rud=k==='iyi'&&don>.02?.3*(b<10?1:-1)*don:0; X.list=don*.012; tgt.spd=k==='yavas'?.38:k==='temas'?.12:.75; orbit.idle=Math.min(orbit.idle,0);
      kg.position.x=-V0*T0*.6; const c=C.cam.position, sal=(q,x,z,a,m)=>{ q.position.set(x,height(kl(x,-900,900),kl(z,-900,900))*(m?.3:.8),z); q.rotation.set(0,a,Math.sin(C.time*(m?.5:1.6)+z)*(m?.003:.04)); };
      for (const [q,f] of A){ const [x,z,a]=f(T0), d=q.userData.gm?.[0]||20; sal(q,x,z,a,d>40); if (d>40){ q.getWorldPosition(p2); q.visible=Math.hypot(c.x-p2.x,c.z-p2.z)>d*.5+60; } }
      const [x,z,a]=yol(o.e,T0,b,k,L,B,G,E); sal(kar,x,z,a,1); if (iz) iz.material.opacity=k==='temas'?.6*(1-sm(2,9,b)):.6; } }; };
})();
