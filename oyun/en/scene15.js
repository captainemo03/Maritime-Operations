// Gerçek yerler: adalar ve burunlar (YERLER), limanların kendi simge yapıları, köprüleri ve dağları.
// Ölçüler sahneye sığsın diye küçültülmüştür, biçimler gerçeğine benzetilir. Yerel eksende kıyı -z, deniz +z yönündedir.
(() => {
  const X=Scene3D.X, C=Scene3D._; if (!C) return; const {T,V3,mat,box,cyl,canvasTex,lerp,cur,tgt,calm}=C, M=new T.Matrix4(), Q=new T.Quaternion(), P=new V3(), E=new T.Euler(), SC=new V3(), kl=(x,a,b)=>Math.min(b,Math.max(a,x)), ym=(a,b,x)=>{ x=kl((x-a)/(b-a),0,1); return x*x*(3-2*x); };
  const cogalt=(g,geo,m,l,pal)=>{ if (!l.length) return; const q=new T.InstancedMesh(geo,m,l.length), c=new T.Color(); l.forEach((o,i)=>{ q.setMatrixAt(i,M.compose(P.set(o[0],o[1],o[2]),Q.setFromEuler(E.set(0,o[6]||0,0)),SC.set(o[3],o[4],o[5]))); if (pal) q.setColorAt(i,c.set(pal[i%pal.length])); }); q.frustumCulled=false; g.add(q); return q; };
  const koni=(g,m,x,y,z,r,h,n=10)=>{ const q=new T.Mesh(new T.ConeGeometry(r,h,n),m); q.position.set(x,y,z); g.add(q); return q; }, kub=(g,m,x,y,z,r,k=1)=>{ const q=new T.Mesh(new T.SphereGeometry(r,20,10,0,6.3,0,1.57),m); q.position.set(x,y,z); q.scale.y=k; g.add(q); return q; }, kure=(g,m,x,y,z,r)=>{ const q=new T.Mesh(new T.SphereGeometry(r,18,12),m); q.position.set(x,y,z); g.add(q); return q; };
  // iki nokta arasında çubuk
  const UP=new V3(0,1,0), cubuk=(g,m,a,b,r=.5)=>{ const A=new V3(...a), B=new V3(...b), d=B.clone().sub(A), q=new T.Mesh(new T.CylinderGeometry(r,r,d.length(),6),m); q.position.copy(A).add(B).multiplyScalar(.5); q.quaternion.setFromUnitVectors(UP,d.normalize()); g.add(q); return q; };

  /* ---------- Yükseklik ve gürültü ---------- */
  const ka=(x,y,s)=>{ const v=Math.sin(x*127.1+y*311.7+s*74.7)*43758.5453; return v-Math.floor(v); };
  const gur=(x,y,s)=>{ const i=Math.floor(x), j=Math.floor(y), u=ym(0,1,x-i), v=ym(0,1,y-j); return lerp(lerp(ka(i,j,s),ka(i+1,j,s),u),lerp(ka(i,j+1,s),ka(i+1,j+1,s),u),v); };
  const fbm=(x,y,s)=>gur(x,y,s)*.5+gur(x*2.1,y*2.1,s+3)*.27+gur(x*4.3,y*4.3,s+7)*.15+gur(x*9,y*9,s+11)*.08;
  const sirt=(x,y,s)=>{ let a=.55, t=0; for (let i=0;i<4;i++){ t+=a*(1-Math.abs(gur(x,y,s+i*5)*2-1)); x*=2.05; y*=2.05; a*=.48; } return t; };
  const tohum=id=>[...id].reduce((a,c)=>(a*31+c.charCodeAt(0))%997,7);
  // u,v: -1..1 ada içi konum. Dönen değer deniz düzeyinden yüksekliktir
  function yukseklik(t,w,d,h,s){ const kiyi=(u,v)=>{ const a=Math.atan2(v,u), e=Math.max(Math.abs(u),Math.abs(v)); /* ağın kenarına taşan kıyı içeri çekilir */ return Math.max(Math.hypot(u,v)*(1+.13*Math.sin(3*a+s)+.08*Math.sin(5*a+s*2)+.05*Math.sin(9*a+s*3))+(fbm(u*4+9,v*4+9,s)-.5)*.16,ym(.82,1.04,e)*1.25); };
    const taban=(k,y=3)=>k>1?-10*ym(1,1.12,k)-.6:y*ym(1,.9,k);
    if (t==='duz') return (u,v)=>{ const k=kiyi(u,v); return taban(k,2.4)+Math.max(0,h-2.4)*ym(.9,.4,k)*(.6+.8*fbm(u*5,v*3,s)); };
    if (t==='kaya') return (u,v)=>{ const k=kiyi(u,v); return taban(k,2)+h*ym(1,.62,k)*(.35+.95*sirt(u*2.4+3,v*2.4,s)*.8); };
    if (t==='masa') return (u,v)=>{ const k=kiyi(u*.93,v*.93); return taban(k,2)+(h-2)*ym(.98,.86,k)*(.86+.22*fbm(u*3,v*3,s)); };
    if (t==='volkan') return (u,v)=>{ const k=kiyi(u,v), r=Math.hypot(u*1.05,v*1.05), o=Math.max(0,1-r), y=Math.pow(o,1.7)*h*1.12, kr=ym(.09,.02,r)*h*.09; return taban(k)+(y-kr)*ym(1.02,.8,k)+sirt(u*5,v*5,s)*h*.09*ym(1,.6,k); };
    if (t==='cebel') return (u,v)=>{ const k=kiyi(u,v), a=ym(-.62,-.3,u)*ym(1,.25,u), b=Math.max(0,1-Math.abs(v+.12)*1.5); return taban(k)+h*a*Math.pow(b,.8)*(.72+.34*sirt(u*3,v*2,s))*ym(1,.8,k); };
    if (t==='karst'){ const L=[]; for (let i=0;i<46;i++) L.push([(ka(i,1,s)*2-1)*.96,(ka(i,2,s)*2-1)*.86,.035+ka(i,3,s)*.05,.35+ka(i,4,s)*.65]); return (u,v)=>{ let y=-6; for (const [a,b,r,q] of L){ const e=Math.hypot(u-a,(v-b)*d/w)/r; if (e<1.25) y=Math.max(y,-6+(h*q+6)*ym(1.2,.55,e)*(.86+.25*fbm(u*22,v*22,s))); } return y; }; }
    if (t==='kemer') return (u,v)=>{ const k=v*d/2+Math.sin(u*9)*8, a=ym(d*.24,d*.16,k)*ym(-.98,-.9,u)*ym(.52,.44,u); return -8+(h+8)*a*(.88+.16*fbm(u*6,v*3,s)); };
    if (t==='palmiye') return (u,v)=>{ const x=u*w/2, z=v*d/2; let m=Math.max(0,1-Math.abs(x)/26)*(z<d*.45?1:0), r=Math.hypot(x/(w*.47),z/(d*.47)); m=Math.max(m,ym(.05,0,Math.abs(r-.97))*(z<-d*.4||Math.abs(x)>40||1)); for (let i=0;i<8;i++){ const z0=-d*.36+i*d*.1, L=w*(.36-.018*Math.abs(i-3)*2), e=Math.abs(z-(z0-Math.pow(Math.abs(x)/L,1.6)*d*.1)); if (Math.abs(x)<L) m=Math.max(m,ym(9,5,e)); } return -6+m*11; };
    if (t==='rio') return (u,v)=>{ const k=kiyi(u,v), g1=Math.hypot((u+.62)*w/2,(v-.1)*d/2)/72, g2=Math.hypot((u+.4)*w/2,(v-.1)*d/2)/88, g3=Math.hypot((u-.28)*w/2,(v+.42)*d/2)/210; return Math.max(taban(k)+sirt(u*3,v*3,s)*h*.4*ym(.1,-.6,v)*ym(1,.8,k), g1<1?h*.62*Math.pow(1-g1**2.6,.75):-9, g2<1?h*.3*Math.pow(1-g2**2,.8):-9, g3<1?h*Math.pow(1-g3,.85)+3:-9); };
    const sr=t==='sira'; return (u,v)=>{ const k=kiyi(u,v), ic=ym(1,sr?.45:.2,k), y=sr?sirt(u*w/330,v*d/330,s)*1.12-.12:.45+.75*fbm(u*3,v*3,s); return taban(k)+h*ic*y*(sr?.75+.4*Math.max(0,1-Math.abs(u*.8+Math.sin(s)*.3)):1); }; }

  /* ---------- Arazi ağı ---------- */
  // renkler: kıyı kumu, ot, koyu bitki, kaya
  const RENK={ y:['#c9bd92','#6f8a4c','#4c6a3b','#8a8371'], k:['#d3c49a','#9a9360','#74753f','#a0957c'], c:['#e2cd9c','#cfb080','#bd9a6c','#a98a66'], g:['#8f8c82','#7d7f6a','#63695a','#77746c'], b:['#d8d2bf','#8fa066','#6b8250','#ece8da'], r:['#d9b48c','#9a8a55','#7a7a48','#b4603f'], t:['#ecdcae','#4f8a45','#2f6a38','#7c7a66'] };
  let toprak=null; const MK={value:new T.Vector2(0,0)}, mevsim=la=>{ const a=Math.abs(la), m=(Math.floor((X.gun?.()||0)/30)+(la<0?6:0)+1200)%12; MK.value.set([1,1,.5,0,0,0,0,0,0,0,.3,.9][m]*.8*kl((a-46)/12,0,1),a>27&&a<46?[0,0,0,0,0,.5,.8,.9,.7,.3,0,0][m]*.7:0); }; // kar dik yamaçta tutmaz, kaya görünür
  const ytop=()=>{ if (toprak) return toprak; const m=X.karli(mat('#fff',{vertexColors:true,roughness:1})), e=m.onBeforeCompile; m.onBeforeCompile=q=>{ e(q); q.uniforms.uK=MK; q.fragmentShader=q.fragmentShader.replace('uK.x*smoothstep(.15,.7,vUp)','uK.x*smoothstep(.62,.9,vUp)'); }; m.customProgramCacheKey=()=>'adatoprak'; return toprak=m; };
  function arazi(w,d,f,renk,h,nx,nz,o={}){ const g=new T.PlaneGeometry(w,d,nx,nz); g.rotateX(-Math.PI/2); const p=g.attributes.position, cc=new Float32Array(p.count*3), R=RENK[renk].map(x=>new T.Color(x)), c=new T.Color(), ak=new T.Color('#f2f5f7'), dl=w/nx, dik=o.dik??1;
    for (let i=0;i<p.count;i++) p.setY(i,f(p.getX(i)/w*2,p.getZ(i)/d*2)); g.computeVertexNormals(); const n=g.attributes.normal;
    for (let i=0;i<p.count;i++){ const x=p.getX(i), y=p.getY(i), z=p.getZ(i), q=fbm(x*.02,z*.02,5), eg=1-n.getY(i); c.copy(R[1]).lerp(R[2],ym(.38,.62,q)); c.lerp(R[3],ym(.34,.62,eg*dik+(q-.5)*.25)); if (y<5) c.lerp(R[0],ym(5,3,y)); if (o.kar) c.lerp(ak,ym(h*.6,h*.72,y+(q-.5)*h*.25)*ym(.75,.45,eg)); if (o.lav) c.lerp(ak.clone().set('#4a413c'),ym(h*.62,h*.9,y)*.8); cc[i*3]=c.r; cc[i*3+1]=c.g; cc[i*3+2]=c.b; }
    g.setAttribute('color',new T.BufferAttribute(cc,3)); const m=new T.Mesh(g,ytop()); m.receiveShadow=true; return m; }

  /* ---------- Ada ---------- */
  const duman=[]; let camEv=null, yapMt={};
  const evM=()=>camEv??=mat('#fff',{emissive:'#ffc877',emissiveIntensity:0,roughness:.95}), M1=(c,o)=>yapMt[c+(o?JSON.stringify(o):'')]??=mat(c,o||{roughness:.9});
  function fener(g,x,y,z,h=30,c='#c2311d'){ const w=M1('#f4f2ea'); for (let i=0;i<5;i++) cyl(g,i%2&&c?M1(c):w,x,y+h*(i+.5)/5,z,h*.13-i*h*.014,h*.13-(i+1)*h*.014,h/5,14); cyl(g,M1('#23282b'),x,y+h+.5,z,h*.09,h*.09,1,14); cyl(g,M1('#bfe3ea'),x,y+h+2.6,z,h*.055,h*.055,3.4,10); koni(g,M1('#3b4347'),x,y+h+5.4,z,h*.08,2.6,12); box(g,w,x-h*.3,y+2.6,z+2,h*.3,5.6,7); box(g,M1('#a8452f'),x-h*.3,y+6,z+2,h*.34,1.4,8); (g.userData.fnr??=[]).push([x,y+h+2.6,z]); }
  function kaleY(g,x,y,z,k=1,c='#c0ab82'){ const m=M1(c), q=new T.Group(); box(q,m,0,6,0,64,18,44); for (const [a,b] of [[-32,-22],[32,-22],[-32,22],[32,22]]){ cyl(q,m,a,10,b,8,7.4,28,12); for (let i=0;i<8;i++) box(q,m,a+Math.cos(i*.785)*6.6,25,b+Math.sin(i*.785)*6.6,2.4,2.6,2.4); } for (let i=0;i<9;i++) for (const s of [-1,1]) box(q,m,-24+i*6,16.4,s*21,3,3,2); box(q,m,8,20,-4,20,30,18); for (let i=0;i<4;i++) box(q,m,1+i*5,36.5,4,2.6,3,2); box(q,M1('#4a4034'),0,4,22.2,8,13,.4); q.position.set(x,y,z); q.scale.setScalar(k); g.add(q); }
  // ek yapılar: [ada grubu, yükseklik işlevi (x,z), kayıt, tohum, adet]
  const EKY={
    fay(g){ for (let i=0;i<5;i++) box(g,M1('#b5322a'),-60+i*8,4.4,g.userData.d*.36,5,2,2.6); },
    fen(g,y,r){ const w=r[4], x=r[3]==='kaya'?0:w*.3, z=r[3]==='kaya'?0:r[5]*.1, h=y(x,z); fener(g,x,Math.max(1,h-1),z,r[6]>90?34:30,['cebel','masa'].includes(r[3])?'':'#c2311d'); },
    kale(g,y,r){ const x=-r[4]*.12, z=r[5]*.02; kaleY(g,x,Math.max(2,y(x,z)-3),z,r[4]<350?.7:1); },
    kizkale(g){ kaleY(g,0,2,0,1.15,'#d3bd90'); cyl(g,M1('#cbb486'),-48,14,10,9,8,40,12); },
    kaitbay(g){ kaleY(g,-40,3,0,1.5,'#e2cfa2'); },
    tabya(g){ const m=M1('#a8553c'); for (let i=0;i<6;i++){ const a=i*1.047; const q=box(g,m,Math.cos(a)*62,8,Math.sin(a)*52,8,15,64); q.rotation.y=-a; } },
    saray(g){ const m=M1('#cdb48c'), c=M1('#5f9a86'); for (const [x,z,w,d] of [[0,-28,92,14],[0,28,92,14],[-40,0,14,56],[40,0,14,56]]) { box(g,m,x,14,z,w,24,d); box(g,c,x,28,z,w*.98,5,d*.7); } for (const [x,z,h] of [[-40,28,52],[40,28,40],[40,-28,46]]){ cyl(g,m,x,h/2,z,6,6,h,8); koni(g,c,x,h+13,z,6.4,26,8); } },
    lib(g,y){ const s=M1('#a8a294'), c=mat('#6fae9a'), h=y(0,0); const st=cyl(g,s,0,h+4,0,34,32,10,11); st.rotation.y=.3; box(g,s,0,h+22,0,20,28,20); cyl(g,c,0,h+52,0,7.4,4.4,34,14); kure(g,c,0,h+72,0,3.6); for (let i=0;i<7;i++){ const q=box(g,c,Math.cos(i*.52)*5,h+75.4+Math.sin(i*.52)*3,0,.5,4.4,.5); q.rotation.z=i*.52-1.57; } const a=cyl(g,c,6.4,h+77,0,1.6,1.1,22,8); a.rotation.z=-.3; box(g,c,-5.4,h+59,3,2,8,5); const f=X.glow('#ffd36b',2.4); f.position.set(10,h+89.6,0); g.add(f); },
    buda(g,y,r){ const x=r[4]*.1, z=-r[5]*.02, h=y(x,z), m=M1('#8a7a4a',{metalness:.4,roughness:.5}); cyl(g,M1('#d9d2bd'),x,h+4,z,20,22,14,20); kure(g,m,x,h+18,z,12).scale.set(1.2,.6,1); cyl(g,m,x,h+28,z,6.4,9,18,14); kure(g,m,x,h+41,z,5); },
    guan(g,y,r){ const x=r[4]*.2, z=r[5]*.16, h=y(x,z), m=M1('#d9ae4a',{metalness:.55,roughness:.35}); cyl(g,M1('#e6e2d6'),x,h+5,z,18,20,12,20); cyl(g,m,x,h+30,z,4.4,8,38,14); kure(g,m,x,h+53,z,4.2); koni(g,m,x,h+59,z,2.8,6); },
    manastir(g,y){ const h=y(0,0)-2, w=M1('#f4f0e4'); box(g,w,0,h+10,0,44,20,20); box(g,w,-20,h+16,2,11,34,11); koni(g,M1('#a8553c'),-20,h+38,2,8,10,4); box(g,M1('#a8553c'),4,h+21,0,38,2.4,22); },
    casino(g,y,r){ const x=-r[4]*.18, z=r[5]*.4; cyl(g,M1('#f2ead6'),x,14,z,27,27,28,28); koni(g,M1('#b5593c'),x,33,z,29,10,28); for (let i=0;i<14;i++) box(g,M1('#4a5a60'),x+Math.cos(i*.449)*27,11,z+Math.sin(i*.449)*27,4,12,4); },
    sahte(g){ [['#e8c9a0',-40,54],['#a9cdd6',0,40],['#e6b7a5',36,62]].forEach(([c,x,h])=>{ box(g,M1(c),x,h/2+3,0,16,h,12); box(g,M1('#f6f3ea'),x,h*.6,6.4,10,h*.7,.6); }); },
    igne(g,y,r){ const x0=r[8]==='t'?-r[4]*.2:-r[4]*.54; for (let i=0;i<3;i++){ const h=r[8]==='t'?170:44-i*7; const q=koni(g,M1(r[8]==='t'?'#6f6f63':'#ece8da'),x0-(r[8]==='t'?0:i*34),h/2-4,r[5]*.06,r[8]==='t'?42:13,h,7); if (r[8]==='t'){ q.scale.x=.8; break; } } },
    donme(g){ const m=M1('#d9dedd'), q=new T.Mesh(new T.TorusGeometry(17,.8,6,28),m); q.position.set(80,23,g.userData.d*.44); g.add(q); for (let i=0;i<6;i++){ const b=box(g,m,80,23,g.userData.d*.44,.5,34,.5); b.rotation.z=i*.524; } box(g,M1('#8a6a4a'),110,4,g.userData.d*.5,110,1.4,14); },
    goree(g,y,r){ const l=[], c=[]; for (let i=0;i<34;i++){ const x=-r[4]*.28+(i%12)*24, z=r[5]*.12-Math.floor(i/12)*20, h=y(x,z); l.push([x,h+6,z,20,13,14]); c.push([x,h+13.4,z,21,1.6,15.4]); } cogalt(g,C.BOX,evM(),l,['#e2a07a','#e8c46a','#d98a7a','#f0dcb4','#c9705a']); cogalt(g,C.BOX,M1('#a8553c'),c); },
    renkli(g,y,r){ const l=[], c=[]; for (let i=0;i<26;i++){ const x=-r[4]*.3+i*21, z=r[5]*.34, h=Math.max(2,y(x,z)); l.push([x,h+7,z,18,16,14]); c.push([x,h+18,z,13,7,13,.785]); } cogalt(g,C.BOX,evM(),l,['#e8a04a','#4f9ab5','#e2776a','#f0d060','#7ab58a','#d98ab0']); cogalt(g,new T.ConeGeometry(.75,1,4),M1('#b5523a'),c); },
    cevher(g){ for (let i=0;i<7;i++){ const q=koni(g,M1('#8a3320'),-220+i*70,12,-10,32,20,22); q.scale.x=1.5; } box(g,M1('#d9a02e'),0,28,26,460,2.4,4); for (let i=0;i<9;i++) box(g,M1('#8b9596'),-220+i*55,14,26,1.4,28,1.4); },
    vinc(g,y,r){ const m=M1('#c2411d'), z=r[5]*.46; box(g,M1('#b4b6b0'),0,2,z,r[4]*.8,8,34); const l=[]; for (let i=0;i<9;i++){ const x=-r[4]*.34+i*r[4]*.085; for (const s of [-6,6]) box(g,m,x+s,27,z,1.6,46,1.6); box(g,m,x,48,z+16,2.4,2.4,74); box(g,m,x,58,z,1.2,20,1.2); } for (let i=0;i<200;i++) l.push([-r[4]*.38+(i%40)*r[4]*.019,7.4+(i%4)*2.6,z-16-(i%5)*3,12,2.5,2.4]); cogalt(g,C.BOX,mat('#fff'),l,C.BOXC); },
    ejder(g,y,r,k){ const l=[], c=[]; serp(g,r,k,46,(x,z,h)=>{ const b=7+ka(x,z,k)*6; l.push([x,h+b/2,z,.8,b,.8]); c.push([x,h+b,z,6,3.4,6]); },12,150); cogalt(g,C.BOX,M1('#8a7a60'),l); const q=new T.ConeGeometry(1,1,9); q.rotateX(Math.PI); q.translate(0,.3,0); cogalt(g,q,M1('#4f6b3a'),c); },
    baobab(g,y,r,k){ const l=[], c=[]; serp(g,r,k,30,(x,z,h)=>{ const b=16+ka(x,z,k)*8; l.push([x,h+b/2,z,3,b,3]); c.push([x,h+b+1,z,8,2.4,8]); },4,50); cogalt(g,new T.CylinderGeometry(.7,1,1,8),M1('#8f7258'),l); cogalt(g,new T.IcosahedronGeometry(1,1),M1('#6f7f42'),c); },
    ruzgar(g,y,r){ for (let i=0;i<5;i++){ const x=-r[4]*.34+i*r[4]*.15, z=-r[5]*.1, h=Math.max(2,y(x,z)); turbin(g,x,h,z,58,i); } },
    yel(g,y,r){ for (let i=0;i<5;i++){ const x=-r[4]*.28+i*r[4]*.14, z=-r[5]*.05, h=Math.max(2,y(x,z)); turbin(g,x,h,z,54,i); } },
    mermer(g,y,r){ const x=r[4]*.2, z=r[5]*.2; for (let i=0;i<4;i++) box(g,M1('#eceae4'),x+i*9,Math.max(3,y(x,z))+4+i*7,z-i*9,58-i*8,8,14); },
    anten(g,y){ for (let i=0;i<4;i++){ const h=y(-30+i*20,0); box(g,M1(i%2?'#e9ece8':'#c2311d'),-30+i*20,h+15,0,1,32,1); } },
    saz(g,y,r,k){ const l=[]; serp(g,r,k,420,(x,z,h)=>l.push([x,h+1.6,z,7,3.6,4,ka(x,z,1)*3]),1,9); cogalt(g,C.BOX,mat('#fff',{roughness:1}),l,['#8a9a50','#a3a65e','#6f8544']); },
    kaktus(g,y,r,k){ const l=[]; serp(g,r,k,60,(x,z,h)=>l.push([x,h+4,z,1.6,9,1.6]),4,60); cogalt(g,new T.CylinderGeometry(1,1,1,7),M1('#5f7a45'),l); },
  };
  let turb=[]; function turbin(g,x,y,z,h,i){ const w=M1('#f2f4f3'); cyl(g,w,x,y+h/2,z,h*.024,h*.013,h,8); const q=new T.Group(); q.position.set(x,y+h,z+2); for (let k=0;k<3;k++){ const b=new T.Group(); box(b,w,0,h*.24,0,1.5,h*.46,.5); b.rotation.z=k*2.094; q.add(b); } q.rotation.z=i; g.add(q); (g.userData.don??=[]).push(q); }
  // araziye n noktada serpme: yalnız yük aralığındaki düzlükler
  function serp(g,r,k,n,f,a=5,b=1e3,eg=5){ const y=g.userData.y, w=r[4], d=r[5]; let c=0; for (let i=0;i<n*6&&c<n;i++){ const x=(ka(i,1,k)-.5)*w*.94, z=(ka(i,2,k)-.5)*d*.94, h=y(x,z); if (h<a||h>b||Math.abs(y(x+5,z)-h)>eg||Math.abs(y(x,z+5)-h)>eg) continue; c++; f(x,z,h,i); } }
  const yb=()=>Kalite.lv==='dusuk'?.5:1;
  function agaclar(g,r,k,tk,n){ const l=[], f=[], o=ka(k,1,1)*9; if (tk==='pal'){ serp(g,r,k+5,n,(x,z,h,i)=>{ const b=13+ka(i,3,k)*9; l.push([x,h+b/2,z,1.1,b,1.1]); for (let q=0;q<6;q++) f.push([x+Math.cos(q*1.05)*4,h+b+.2,z+Math.sin(q*1.05)*4,8.6,.7,2.2,-q*1.05]); },2.6,60); cogalt(g,C.BOX,M1('#7a5f3f'),l); cogalt(g,C.BOX,mat('#fff'),f,['#3f7a3a','#4c8a42','#35692f']); return; }
    const kn=tk==='sel'; serp(g,r,k+3,n,(x,z,h,i)=>{ if (!kn&&fbm(x*.012+o,z*.012,k)<.4) return; const b=kn?13+ka(i,3,k)*10:9+ka(i,3,k)*8; l.push(kn?[x,h+b/2,z,2.4,b,2.4]:[x,h+b*.4,z,b*.62,b*.6,b*.62,i]); },2.8,r[6]*.75,9); cogalt(g,kn?new T.ConeGeometry(1,1,7):new T.IcosahedronGeometry(1,1),X.karli(mat('#fff',{roughness:1,flatShading:!kn})),l,kn?['#2f4f2f','#3b5d36','#28472b']:r[7]==='t'?['#2f7a3c','#3f8a45','#2a6a35','#4f9448']:['#48703c','#5d8542','#3b6236']); }
  const NITEL={ sel:1, pal:1, agac:1, kar:1, duman:1, yol:1 };
  // r: YERLER kaydı. Dönen grubun merkezi adanın ortasındadır, su düzeyi y=0
  function ada(id){ mevsim(YERLER[id][1]); const [ad,,,t,w,d,h,c,ek]=YERLER[id], r=[ad,0,0,t,w,d,h,c,ek], k=tohum(id), f=yukseklik(t,w,d,h,k), g=new T.Group(), e=ek.split(' ').filter(Boolean).map(x=>/^([a-z]+?)(\d*)$/.exec(x).slice(1)), var1=n=>e.some(x=>x[0]===n), q=t==='karst'||t==='palmiye'?2:t==='rio'?1.4:1, nx=Math.round(kl(w/11,34,130)*q*(yb()<1?.65:1)), nz=Math.round(kl(d/9,24,60)*q*(yb()<1?.65:1));
    const y=(x,z)=>f(x/w*2,z/d*2); g.userData={y,d,w,h,id,ad,fnr:[],don:[]}; const m=arazi(w*1.12,d*1.12,(u,v)=>f(u*1.12,v*1.12),c,h,nx,nz,{kar:var1('kar'),lav:var1('duman'),dik:t==='masa'||t==='karst'||t==='kemer'||t==='kaya'?1.6:1}); g.add(m);
    if (t==='kemer'){ const b=M1('#e6e2d4'), q=new T.Mesh(new T.TorusGeometry(30,13,8,16,3.14),b); q.position.set(w*.26+34,4,d*.02); q.scale.set(1.15,1.75,1.6); g.add(q); koni(g,b,w*.26+118,28,d*.02+10,15,66,7); }
    if (var1('yol')) box(g,M1('#a9a596'),-w*.5-60,1.4,-6,190,4,7);
    for (const [n,s] of e){ const a=Math.round((+s||0)*yb()); if (n==='ev'){ const l=[], ct=[], sal=t==='volkan'||t==='sira'?34:60; serp(g,r,k+1,a*2,(x,z,h,i)=>{ if (z<-d*.12) return; const q=12+ka(i,4,k)*6, b=9+ka(i,5,k)*7; l.push([x,h+b/2-1,z,q,b,q*.9]); ct.push([x,h+b+.6,z,q*.82,3.4,q*.82,.785]); },2.4,sal); cogalt(g,C.BOX,evM(),l,['#f3ede0','#f7f4ec','#e9d3ba','#f0dcc6']); cogalt(g,new T.ConeGeometry(.75,1,4),X.karli(mat(['g'].includes(c)?'#5a4a44':'#a8492f',{flatShading:true})),ct); }
      else if (n==='kule'){ if (id==='neuwerk'){ box(g,M1('#9a4a34'),0,20,0,18,34,18); koni(g,M1('#4f5a5c'),0,42,0,14,12,4); continue; } const l=[]; for (let i=0;i<a;i++){ const x=(ka(i,6,k)-.5)*w*.6, z=d*(.12+ka(i,7,k)*.2), q=Math.max(2,y(x,z)); if (q>40) continue; const b=22+ka(i,8,k)*48; l.push([x,q+b/2-2,z,13+ka(i,9,k)*7,b,13]); } const p=X.pl?.(); cogalt(g,C.BOX,p?.city||evM(),l,['#e9e4d8','#cfdadd','#e2d3bd','#b9ccd4']); }
      else if (n==='tank'){ const m1=M1('#eef0ea'); for (let i=0;i<+s;i++){ const x=(i-(+s-1)/2)*w*.62/Math.max(1,+s-1), z=d*(i%2?.05:.2), q=Math.max(2,y(x,z)); cyl(g,m1,x,q+7,z,16,16,16,22); cyl(g,M1('#b9c0bb'),x,q+15.6,z,5,16.2,1.8,22); } }
      else if (n==='baca'){ for (let i=0;i<3;i++){ const x=w*.24+i*24, z=d*.12, q=Math.max(2,y(x,z)); cyl(g,M1('#d9d6cb'),x,q+44,z,3.6,2.5,92,10); cyl(g,M1('#c2311d'),x,q+84,z,2.9,2.8,8,10); } box(g,M1('#8f9a9c'),w*.24+24,Math.max(2,y(w*.24+24,d*.12))+12,d*.05,90,24,30); }
      else if (n==='pal') agaclar(g,r,k,'pal',Math.round((+s*1.7||40)*yb())); else if (n==='agac') agaclar(g,r,k,'agac',Math.round(kl(w*d/620,90,800)*yb())); else if (n==='sel') agaclar(g,r,k,'sel',Math.round(150*yb()));
      else if (!NITEL[n]) EKY[n]?.(g,y,r,k); }
    // bitki örtüsü olmayan adalarda kaya parçaları
    if (['kaya','masa'].includes(t)){ const l=[]; for (let i=0;i<26;i++){ const a=i*2.4, q=1.02+ka(i,3,k)*.12; l.push([Math.cos(a)*w*.5*q,-1,Math.sin(a)*d*.5*q,6+ka(i,4,k)*9,5+ka(i,5,k)*7,6+ka(i,6,k)*7,i]); } cogalt(g,new T.IcosahedronGeometry(1,0),M1(RENK[c][3],{roughness:1,flatShading:true}),l); }
    if (t==='rio'){ const x=.28*w/2, z=-.42*d/2, h1=y(x,z), s=M1('#d9d6cb'); box(g,s,x,h1+10,z,4,26,4); box(g,s,x,h1+18,z,26,3.4,3.4); kure(g,s,x,h1+25,z,2.6); box(g,s,x,h1-3,z,9,8,9); }
    if (var1('duman')&&!calm){ const p=C.pts(26,'#e2e0dc',46,.32); p.position.y=h*1.02; p.frustumCulled=false; g.add(p); g.userData.dum=p; }
    if (g.userData.fnr.length) g.userData.fl=X.isik(g,g.userData.fnr,'#fff3c4',30);
    // köpüklü kıyı çizgisi
    if (t!=='karst'&&t!=='palmiye'&&t!=='kemer'){ const s=new T.Shape(), n=60, q=new T.Mesh(new T.RingGeometry(1,1,3),M1('#fff')); q.visible=false; const v=[]; for (let i=0;i<=n;i++){ const a=i/n*6.2832; let e=1.25; while (e>.5&&y(Math.cos(a)*w/2*e,Math.sin(a)*d/2*e)<.2) e-=.012; v.push(Math.cos(a)*w/2*e,.9,Math.sin(a)*d/2*e,Math.cos(a)*(w/2*e+9),.7,Math.sin(a)*(d/2*e+9)); } const b=new T.BufferGeometry(), ix=[]; for (let i=0;i<n;i++) ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2); b.setAttribute('position',new T.Float32BufferAttribute(v,3)); b.setIndex(ix); const kp=new T.Mesh(b,kopuk??=new T.MeshBasicMaterial({color:'#eef6f5',transparent:true,opacity:.42,depthWrite:false,side:T.DoubleSide})); g.add(kp); }
    return g; }
  let kopuk=null;
  function canlan(g,dt,night){ const u=g.userData, t=C.time; if (u.fl) u.fl.visible=true, u.fl.material.opacity=((t+u.w)%6<.9||(t+u.w+3)%6<.4)?.35+night*.65:0; u.don?.forEach((q,i)=>q.rotation.z-=dt*(calm?.2:1+i*.07)); if (u.dum){ const p=u.dum.geometry.attributes.position; for (let i=0;i<26;i++){ const v=(i/26+t*.018)%1; p.setXYZ(i,-v*u.w*.42+Math.sin(i*4.1)*14*v,v*u.h*.42+Math.sin(i*2.3)*10*v,Math.cos(i*3.3)*24*v); } p.needsUpdate=true; u.dum.material.color.setScalar(1-night*.72); } }
  const sil=g=>{ g.parent?.remove(g); X.isikSil?.(g); g.traverse(o=>{ if (o.geometry&&o.geometry!==C.BOX) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); if (o.userData.et){ o.material.map.dispose(); o.material.dispose(); } }); };

  /* ---------- Ad etiketi ---------- */
  function etiket(ad,y){ const t=canvasTex(512,96,(c,w,h)=>{ c.font='700 44px "Barlow Condensed","Arial Narrow",sans-serif'; const s=Math.min(480,c.measureText(ad).width+44), x=(w-s)/2; c.fillStyle='rgba(7,42,51,.86)'; c.beginPath(); c.roundRect(x,10,s,60,12); c.fill(); c.beginPath(); c.moveTo(w/2-11,69); c.lineTo(w/2+11,69); c.lineTo(w/2,86); c.fill(); c.fillStyle='#fff'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(ad,w/2,42,s-24); }); t.colorSpace=T.SRGBColorSpace; const q=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthTest:false,depthWrite:false,sizeAttenuation:false,fog:false,toneMapped:false})); q.center.set(.5,0); q.position.y=y; q.renderOrder=9; q.userData.et=1; return q; }
  const etBoy=(q,k=1)=>{ const b=kl(.27*(C.W<700?1.5:1)*Math.min(1,1.5*C.W/C.H),.16,.42)*k; q.scale.set(b,b*96/512,1); };

  /* ---------- Köprüler ---------- */
  // asma köprü: x0'dan x1'e, iki kule; cable-stayed (egik) seçeneğinde halatlar kuleden tabliyeye iner
  function kopru(g,x0,x1,z,{r='#c9cfd1',h=120,ty=34,egik=0,n=2,a=.24}={}){ const L=x1-x0, m=M1(r,{roughness:.6}), k=M1('#8d9698'), kx=n===1?[x0+L*.5]:[x0+L*a,x1-L*a]; box(g,M1('#6f7678'),x0+L/2,ty,z,L,3,15); box(g,m,x0+L/2,ty-3,z,L,3,9); for (let i=1;i<L/90;i++){ const x=x0+i*90; if (n===2&&x>kx[0]&&x<kx[1]||n===1&&Math.abs(x-kx[0])<L*.3) continue; box(g,k,x,ty/2-3,z,5,ty+6,10); }
    for (const x of kx){ for (const s of [-1,1]){ const q=box(g,m,x,h/2-3,z+s*(egik?5:7.5),5,h+6,4); if (egik) q.rotation.x=-s*.05; } for (const y of [ty+12,h*.72,h-3]) box(g,m,x,y,z,4.4,4,16); }
    const p=[], e=(A,B)=>p.push(...A,...B); if (egik) for (const x of kx) for (let i=1;i<=11;i++) for (const s of [-1,1]) for (const y of [-6.5,6.5]) e([x,h-4-i*1.6,z+y*.4],[x+s*i*L*(n===1?.026:.021),ty+1.5,z+y]);
    if (!egik) for (const y of [-7.5,7.5]){ const c=(A,B,sag)=>{ const f=u=>[lerp(A[0],B[0],u),lerp(A[1],B[1],u)-sag*4*u*(1-u),z+y]; for (let i=0;i<24;i++){ e(f(i/24),f((i+1)/24)); const q=f((i+.5)/24); if (q[1]>ty+3) e(q,[q[0],ty+1.5,z+y]); } }; c([kx[0],h],[kx[1],h],h-ty-6); c([x0,ty],[kx[0],h],6); c([kx[1],h],[x1,ty],6); }
    const b=new T.BufferGeometry(); b.setAttribute('position',new T.Float32BufferAttribute(p,3)); g.add(new T.LineSegments(b,new T.LineBasicMaterial({color:r}))); const l=[]; for (let x=x0+20;x<x1;x+=38) l.push([x,ty+7,z]); (g.userData.lamba??=[]).push(...l); }

  /* ---------- Limanların simge yapıları (yerel merkez 0, taban y=0) ---------- */
  const cam=c=>M1(c||'#8fb3c0',{metalness:.45,roughness:.3}), bey='#efe9da';
  const gokd=(g,x,z,w,h,c,u=.8,n=4)=>{ for (let i=0;i<n;i++) cyl(g,cam(c),x,h*(i+.5)/n,z,w*lerp(1,u,(i+1)/n)*.7,w*lerp(1,u,i/n)*.7,h/n,n===4?8:4); };
  const YP={
    camlica(g){ const w=M1('#eef1ef'); cyl(g,w,0,75,0,8,4.4,150,16); for (const [y,r,h] of [[96,15,18],[122,19,26],[146,12,16]]) cyl(g,cam('#7f98a3'),0,y,0,r*.8,r,h,20); cyl(g,w,0,186,0,1.8,.6,70,8); },
    akro(g){ const t=new T.Mesh(new T.CylinderGeometry(58,82,46,11,3),M1('#a89878',{flatShading:true,roughness:1})); t.position.y=22; g.add(t); const m=M1('#efe4c8'); box(g,m,0,47,0,56,3,28); for (let i=0;i<9;i++) for (const s of [-1,1]) cyl(g,m,-24+i*6,57,s*11,1.7,1.5,17,10); for (const s of [-1,1]) for (let i=1;i<4;i++) cyl(g,m,s*24,57,-11+i*5.5,1.7,1.5,17,10); box(g,m,0,67,0,54,3,26); const q=new T.Mesh(new T.CylinderGeometry(15,15,53,3),m); q.rotation.set(0,0,1.571); q.rotation.x=Math.PI; q.scale.set(.42,1,1); q.position.y=71; g.add(q); },
    kumar(g){ const w=M1('#f2e8d2'); box(g,w,0,13,0,64,24,30); const c=new T.Mesh(new T.CylinderGeometry(15,15,64,24,1,false,0,3.14),M1('#6d8f97')); c.rotation.z=1.571; c.position.y=25; c.scale.z=.8; g.add(c); cyl(g,w,0,16,15,15,16,32,20); kub(g,M1('#6d8f97'),0,32,15,15); const v=new T.Mesh(new T.CircleGeometry(11,20),cam('#5d8794')); v.position.set(0,20,31.4); g.add(v); },
    katedral(g,c1='#d9ae4a'){ const w=M1('#eadfc8'); box(g,w,0,16,0,52,32,40); for (const [x,z,r,h] of [[0,0,12,44],[-18,13,6,40],[18,13,6,40],[-18,-13,6,40],[18,-13,6,40]]){ cyl(g,w,x,h-6,z,r*.9,r*.9,14,14); kub(g,M1(c1,{metalness:.5,roughness:.35}),x,h,z,r,1.25); koni(g,M1(c1),x,h+r*1.6,z,1,6); } },
    sagrada(g){ const m=M1('#c9a877'); box(g,m,0,14,0,46,28,30); for (const [x,z,h] of [[-15,14,78],[-6,15,92],[6,15,92],[15,14,78],[-15,-12,74],[15,-12,74],[-5,0,112],[6,0,132],[0,-8,104]]){ cyl(g,m,x,h*.36,z,3.6,4.6,h*.72,10); koni(g,m,x,h*.86,z,3.6,h*.28,10); kure(g,M1('#e8d9a0'),x,h,z,1.3); } },
    hasan(g){ const w=M1('#efe4cc'), y=M1('#4f8a72'); box(g,w,0,14,0,86,28,54); box(g,y,0,29,0,80,5,48); box(g,y,0,33,0,56,4,30); box(g,w,-52,62,0,15,124,15); box(g,y,-52,118,0,15.6,8,15.6); box(g,w,-52,132,0,8.6,18,8.6); koni(g,y,-52,146,0,6.4,10,4); (g.userData.lamba??=[]).push([-52,150,0]); },
    elb(g){ box(g,M1('#8a4a34'),0,17,0,70,34,34); const p=new T.Shape(); p.moveTo(-35,0); p.lineTo(35,0); p.lineTo(35,34); p.quadraticCurveTo(24,18,12,30); p.quadraticCurveTo(0,20,-10,34); p.quadraticCurveTo(-22,28,-35,54); const q=new T.Mesh(new T.ExtrudeGeometry(p,{depth:32,bevelEnabled:false,curveSegments:10}),cam('#a9c6d2')); q.position.set(0,35,-16); g.add(q); },
    rouen(g){ const m=M1('#cfc4ac'); box(g,m,0,16,0,74,32,24); box(g,M1('#6f7f86'),0,34,0,72,6,14); box(g,m,-34,32,8,12,64,12); box(g,m,-34,28,-8,12,56,12); box(g,m,0,40,0,11,22,11); koni(g,M1('#5f7a72'),0,96,0,7,92,8); },
    zuraw(g){ const t=M1('#7a4a34'), k=M1('#4a3a2e'); for (const x of [-13,13]) cyl(g,t,x,14,0,9,9.6,28,14); box(g,k,0,27,4,16,34,16); box(g,k,0,41,9,14,8,22); koni(g,t,-13,33,0,9.6,11,14); koni(g,t,13,33,0,9.6,11,14); box(g,M1('#b5683f'),64,20,-14,46,40,24); box(g,M1('#a8553c'),64,42,-14,44,6,18); box(g,M1('#b5683f'),46,34,-14,16,68,18); },
    ucsivri(g){ const w=M1('#f1ede2'), k=M1('#4a5558'); box(g,w,0,12,0,30,24,46); box(g,k,0,26,0,26,4,46); for (const [x,h] of [[-11,40],[0,54],[11,40]]){ box(g,w,x,h/2,20,8,h,8); koni(g,k,x,h+h*.22,20,5.6,h*.44,6); } },
    fiskiye(g){ cyl(g,M1('#e6e2d6'),0,3,0,12,13,6,20); const m=new T.MeshBasicMaterial({color:'#f4fafb',transparent:true,opacity:.62,depthWrite:false}), q=new T.Mesh(new T.CylinderGeometry(7,1.3,176,12,1,true),m); q.position.y=94; g.add(q); const s=new T.Sprite(new T.SpriteMaterial({map:X.halo(),color:'#f4fafb',transparent:true,opacity:.8,depthWrite:false})); s.scale.set(58,80,1); s.position.set(-8,168,0); g.add(s); (g.userData.ani??=[]).push(t=>{ q.scale.x=q.scale.z=1+.08*Math.sin(t*7); s.position.x=-8+Math.sin(t*.7)*4; }); },
    kuveyt(g){ const w=M1('#e9ecea'), b=M1('#3f8fa3',{metalness:.4,roughness:.35}); cyl(g,w,0,70,0,4.4,1.6,140,12); kure(g,b,0,66,0,15); kure(g,b,0,102,0,7); koni(g,w,0,156,0,1.6,34,8); cyl(g,w,-34,54,-8,4,1.6,108,12); kure(g,b,-34,56,-8,12); koni(g,w,-34,120,-8,1.6,26,8); cyl(g,w,30,42,-10,2.4,1,86,8); koni(g,w,30,94,-10,1,20,8); },
    kanalb(g){ const w=M1('#f0ead8'), y=M1('#3f8a72'); box(g,w,0,11,0,96,22,26); for (const [x,r] of [[0,12],[-38,8],[38,8]]){ box(g,w,x,18,0,r*2.4,30,r*2.4); cyl(g,w,x,36,0,r*.9,r*.9,7,16); kub(g,y,x,39,0,r,1.2); koni(g,y,x,39+r*1.5,0,1,6); } },
    ronesans(g){ const t=new T.Mesh(X.tepe,M1('#8a7a58',{roughness:1})); t.scale.set(84,42,60); g.add(t); const m=M1('#8f6a3c',{metalness:.45,roughness:.45}); const a=cyl(g,m,0,62,0,6,9,50,9); a.rotation.z=.3; const b=cyl(g,m,13,60,4,4,7,40,9); b.rotation.z=.5; kure(g,m,-8,89,0,4.4); kure(g,m,2,82,4,3.8); cubuk(g,m,[-6,80,0],[-30,96,0],2.2); cubuk(g,m,[2,78,3],[26,66,6],2); },
    piramit(g){ const q=new T.Mesh(new T.CylinderGeometry(11,34,84,4,1),M1('#cfc6b4')); q.position.y=42; q.rotation.y=.785; g.add(q); for (let i=0;i<9;i++) box(g,M1('#5a6468'),0,8+i*8.6,(34-i*2.5)*.71,42-i*3.2,2.6,1); box(g,M1('#e6e2d6'),74,40,-10,28,80,20); box(g,cam('#a9853f'),112,46,0,24,92,20); },
    kemerst(g){ const w=M1('#f3f4f1'), q=new T.Mesh(new T.CylinderGeometry(60,52,26,40,1,true),mat('#f3f4f1',{side:T.DoubleSide})); q.position.y=15; q.scale.z=.76; g.add(q); const a=new T.Mesh(new T.TorusGeometry(64,2,8,48,3.14),w); a.position.y=6; a.scale.y=1.28; g.add(a); const p=[]; for (let i=1;i<20;i++){ const u=i/20*3.14, x=Math.cos(u)*64, y=6+Math.sin(u)*82; p.push(x,y,0,x*.9,28,34*Math.sin(u),x,y,0,x*.9,28,-34*Math.sin(u)); } const b=new T.BufferGeometry(); b.setAttribute('position',new T.Float32BufferAttribute(p,3)); g.add(new T.LineSegments(b,new T.LineBasicMaterial({color:'#dfe4e2'}))); },
    stad(g){ const w=mat('#eef0ee',{side:T.DoubleSide,roughness:.6}), q=new T.Mesh(new T.CylinderGeometry(46,52,24,40,1,true),w); q.position.y=13; q.scale.z=.8; g.add(q); const c=new T.Mesh(new T.RingGeometry(27,49,40),w); c.rotation.x=-1.571; c.position.y=26; c.scale.y=.8; g.add(c); const s=new T.Mesh(new T.CircleGeometry(30,30),M1('#3f8a45')); s.rotation.x=-1.571; s.position.y=1.4; g.add(s); },
    dikili(g,h=118,yl=1){ const m=M1('#cfc4a8'); box(g,m,0,4,0,34,8,34); const q=new T.Mesh(new T.CylinderGeometry(3.6,8,h,4,1),m); q.position.y=8+h/2; q.rotation.y=.785; g.add(q); if (yl) for (let i=0;i<3;i++){ const s=box(g,m,0,h+15,0,3,16,3); s.rotation.z=i*1.047; } },
    bayrakk(g){ box(g,M1('#e6dfcf'),0,3,0,60,6,40); box(g,M1('#e6dfcf'),0,38,-8,13,76,9); box(g,M1('#d3c9b2'),0,76,-8,15,5,11); },
    angola(g){ const m=M1('#b9b6ac'); box(g,m,0,6,0,54,12,40); const q=new T.Mesh(new T.CylinderGeometry(1,11,116,3,1),m); q.position.y=66; g.add(q); const w=new T.Mesh(new T.CylinderGeometry(2,14,56,3,1),m); w.position.set(14,34,0); w.rotation.z=-.16; g.add(w); },
    kanton(g){ const m=new T.LineBasicMaterial({color:'#dfe9ec'}), p=[], h=196, f=(i,y)=>{ const u=y/h, r=16-26*u*(1-u)*1.5+(1-u)*4, a=i*.349+u*1.6; return [Math.cos(a)*r,y,Math.sin(a)*r*.8]; }; for (let i=0;i<18;i++) for (let j=0;j<20;j++) p.push(...f(i,j*h/20),...f(i,(j+1)*h/20),...f(i,j*h/20),...f(i+1,j*h/20)); const b=new T.BufferGeometry(); b.setAttribute('position',new T.Float32BufferAttribute(p,3)); g.add(new T.LineSegments(b,m)); cyl(g,M1('#b9c6ca'),0,h/2,0,4,4.6,h,10); for (const y of [30,96,176]) cyl(g,cam('#86a3ae'),0,y,0,7,7,24,14); cyl(g,M1('#e6e9e8'),0,h+30,0,1.6,.5,62,6); },
    hkgk(g){ const b=cam('#7fa3b5'), w=M1('#e6edef'); const d=new T.Mesh(new T.CylinderGeometry(9,19,170,4,4),b); d.position.y=85; d.rotation.y=.785; g.add(d); for (const s of [-1,1]) cubuk(g,w,[s*13,4,13.6],[-s*8,150,7],.7); for (const x of [-4,4]) cyl(g,w,x,190,0,.7,.3,46,6); gokd(g,58,-8,20,206,'#9fb9c6',.9); koni(g,w,58,214,-8,12,18,8); gokd(g,-62,4,22,186,'#8ea6b2',.94); box(g,w,-62,190,4,18,10,18); },
    sangay(g){ const q=cam('#9fb7c0'); for (let i=0;i<14;i++){ const u=i/14, m=box(g,q,-10,8+i*16,0,30*(1-u*.42),16,30*(1-u*.42)); m.rotation.y=u*2; } const s=new T.Shape(); s.moveTo(-13,0); s.lineTo(13,0); s.lineTo(10,176); s.lineTo(7,176); s.lineTo(8,154); s.lineTo(-8,154); s.lineTo(-7,176); s.lineTo(-10,176); const e=new T.Mesh(new T.ExtrudeGeometry(s,{depth:20,bevelEnabled:false}),cam('#7f9fb2')); e.position.set(44,0,-14); g.add(e); gokd(g,30,-46,18,142,'#c9c4ae',.6,6); koni(g,M1('#d9d6c6'),30,156,-46,5,30,8); },
    zhan(g){ const t=M1('#a9a596'); box(g,t,0,3,-52,9,6,104); cyl(g,t,0,3,14,20,21,7,24); const k=M1('#c2542f'), s=M1('#d9ae4a'); cyl(g,M1('#e6d9bd'),0,13,14,9,9,14,8); koni(g,k,0,23,14,17,8,8); cyl(g,M1('#a83a26'),0,26,14,6.4,6.4,8,8); koni(g,s,0,34,14,12,9,8); },
    homigot(g){ const m=M1('#8f7a4f',{metalness:.5,roughness:.45}); cyl(g,m,0,14,0,8,7,28,12); box(g,m,0,31,0,20,16,8); for (let i=0;i<4;i++){ const q=cyl(g,m,-8+i*5.4,49-Math.abs(i-1.6)*2,0,2,2.3,24,8); q.rotation.z=(1.5-i)*.09; } const b=cyl(g,m,14,38,0,2.2,2.8,20,8); b.rotation.z=-.75; },
    celik(g){ for (let i=0;i<4;i++){ const x=-80+i*48; cyl(g,M1('#7a5a4a'),x,34,0,7,11,68,14); cyl(g,M1('#8f9a9c'),x+17,28,5,6,6,56,14); kub(g,M1('#8f9a9c'),x+17,56,5,6); cubuk(g,M1('#6b7476'),[x-34,4,8],[x,70,0],2); } for (const x of [-120,116]) { cyl(g,M1('#d9d6cb'),x,58,-10,4,2.8,116,10); cyl(g,M1('#c2311d'),x,108,-10,3.1,3,10,10); } box(g,M1('#5f7f8c'),20,14,30,190,28,26); (g.userData.dmn??=[]).push([-120,118,-10],[116,118,-10]); },
    burjarab(g){ const w=M1('#f2f5f5'), s=new T.Shape(); s.moveTo(0,0); s.quadraticCurveTo(48,60,4,150); s.lineTo(0,150); const q=new T.Mesh(new T.ExtrudeGeometry(s,{depth:22,bevelEnabled:false,curveSegments:16}),w); q.position.set(-10,4,-11); g.add(q); box(g,cam('#4f86a3'),-9,78,0,4,146,24); cubuk(g,w,[-9,150,0],[-6,182,0],.8); cubuk(g,w,[-12,4,0],[-9,150,0],1.6); cyl(g,w,-22,132,0,9,9,1.6,20); box(g,M1('#d9ceb0'),0,1,0,86,6,60); },
    yelken(g){ const w=mat('#f8faf9',{side:T.DoubleSide,roughness:.5}); box(g,M1('#dfe3e2'),0,9,0,150,18,34); for (let i=0;i<5;i++) koni(g,w,-56+i*28,31,2,18,28,4).scale.z=.9; box(g,M1('#d9dedd'),-20,38,-24,58,76,14); },
    kutuphane(g){ const q=new T.Mesh(new T.CylinderGeometry(46,46,20,44),M1('#b9bcb4')); q.rotation.z=.2; q.position.y=12; g.add(q); const s=new T.Mesh(new T.CylinderGeometry(43,43,.8,44),cam('#a9c6d2')); s.rotation.z=.2; s.position.set(-2.1,22.3,0); g.add(s); },
    tuz(g){ for (let i=0;i<5;i++){ const q=koni(g,M1('#f4f6f5',{roughness:.7}),-120+i*62,12,0,34,24,24); q.scale.x=1.4; } },
    komur(g){ for (let i=0;i<6;i++){ const q=koni(g,M1('#25272a',{roughness:.8}),-150+i*62,10,0,32,20,24); q.scale.x=1.6; } box(g,M1('#d9a02e'),0,30,26,360,2.4,4); for (let i=0;i<8;i++) box(g,M1('#8b9596'),-170+i*49,15,26,1.4,30,1.4); },
    fosfat(g){ for (let i=0;i<3;i++){ cyl(g,M1('#d9d6cb'),-60+i*60,42,0,4.4,3,84,10); cyl(g,M1('#c2311d'),-60+i*60,78,0,3.4,3.2,8,10); } for (let i=0;i<4;i++) cyl(g,M1('#e6e4da'),-90+i*50,14,28,18,18,28,22); const q=koni(g,M1('#cfc4a6'),130,14,14,44,28,24); q.scale.x=1.5; (g.userData.dmn??=[]).push([-60,86,0],[0,86,0],[60,86,0]); },
    sokum(g){ [['#7a2a22',-210,.09],['#23384a',-110,-.05],['#5a5f5c',10,.12],['#8a4a2a',120,-.1]].forEach(([c,x,a],i)=>{ const q=X.boat(150-i*8,26,c,['bulk','tank','gen','cont'][i]); X.hul=X.hul.filter(o=>o!==q); q.position.set(x,4,20); q.rotation.set(0,1.571+a,.05); q.traverse(o=>{ if (i%2&&o.position&&o.position.x>30&&o!==q) o.visible=false; }); g.add(q); }); },
    kale(g){ kaleY(g,0,2,0,1.25); }, kaletepe(g,c){ const t=new T.Mesh(X.tepe,M1('#8f8560',{roughness:1})); t.scale.set(110,46,70); g.add(t); kaleY(g,0,40,0,1.1,c||'#c9b48c'); },
    fener(g){ fener(g,0,0,0,52); }, fenerb(g){ fener(g,0,0,0,56,''); }, fenern(g){ fener(g,0,0,0,50,'#23282b'); },
    direk(g){ cyl(g,M1('#e6e9e8'),0,84,0,1.6,.9,168,8); const b=new T.Group(); box(b,M1('#1b1f22'),24,8,0,48,8,.5); box(b,M1('#f4f5f2'),24,0,0,48,8,.5); box(b,M1('#2f7a45'),24,-8,0,48,8,.5); const u=new T.Mesh(new T.ConeGeometry(13,22,3),M1('#c2311d')); u.scale.z=.04; u.rotation.z=-1.571; u.position.set(11,0,0); b.add(u); b.position.set(1,150,0); g.add(b); (g.userData.ani??=[]).push(t=>{ b.rotation.y=.5+Math.sin(t*.8)*.12; }); },
    antrepo(g){ const c=['#e8b23a','#4f9ab5','#d9705a','#7ab58a','#e6d3b0']; const l=[]; for (let j=0;j<5;j++) for (let i=0;i<13-j*2;i++) l.push([(-6+j+i)*13,6+j*13,-j*13,11,13,12]); cogalt(g,C.BOX,evM(),l,c); const t=new T.Mesh(X.tepe,M1('#7f7a55')); t.scale.set(94,62,54); t.position.z=-34; g.add(t); fener(g,0,60,-34,26,'#2f6f9a'); },
    savas(g){ const m=M1('#7f8a8e'), q=new T.Group(); box(q,m,0,8,0,250,14,34); box(q,M1('#3f4648'),0,16,0,262,2.4,52); box(q,m,20,30,17,34,24,11); box(q,m,20,46,17,18,12,8); cyl(q,m,20,60,17,.9,.6,20,6); for (let i=0;i<9;i++){ const a=new T.Mesh(new T.ConeGeometry(3.6,13,3),M1('#5d686c')); a.rotation.z=1.571; a.position.set(-104+i*13,18.6,-14+(i%2)*9); a.scale.y=1; g.add(a); q.add(a); } g.add(q); },
    koloni(g){ const l=[], c=[]; for (let j=0;j<4;j++) for (let i=0;i<15;i++){ l.push([-126+i*18,8+j*5,-j*19,16.5,14,14]); c.push([-126+i*18,17+j*5,-j*19,12,6,12,.785]); } cogalt(g,C.BOX,evM(),l,['#e8c46a','#7ab0c4','#e2977a','#f3ead6','#9ac09a','#d98a9a']); cogalt(g,new T.ConeGeometry(.75,1,4),M1('#a8553c'),c); },
    sahilbina(g){ const p=X.pl?.(), l=[]; for (let i=0;i<22;i++){ const q=box(g,p?.city||evM(),-300+i*28,18+(i*7)%9,0,18,34+(i*13)%16,14); q.rotation.z=((i*37)%7-3)*.012; } },
    palmtarla(g){ const l=[], f=[]; for (let j=0;j<5;j++) for (let i=0;i<24;i++){ const x=-276+i*24, z=-j*20, h=11+(i*7+j*3)%6; l.push([x,h/2,z,1,h,1]); for (let k=0;k<7;k++) f.push([x+Math.cos(k*.9)*3.2,h+.2,z+Math.sin(k*.9)*3.2,6.6,.5,1.4,-k*.9]); } cogalt(g,C.BOX,M1('#7a5f3f'),l); cogalt(g,C.BOX,mat('#fff'),f,['#4f7a3a','#5c8a42','#456a2f']); },
    mangrov(g){ const l=[]; for (let i=0;i<260;i++) l.push([(ka(i,1,3)-.5)*1100,4+ka(i,3,3)*2,(ka(i,2,3)-.5)*54,8+ka(i,4,3)*7,5+ka(i,5,3)*4,7+ka(i,6,3)*5,i]); cogalt(g,new T.IcosahedronGeometry(1,1),X.karli(mat('#fff',{roughness:1,flatShading:true})),l,['#2f6a38','#3a7a40','#275a30']); },
    lngtop(g){ for (let i=0;i<3;i++){ cyl(g,M1('#e6e9e4'),-70+i*62,16,0,25,25,32,28); kub(g,M1('#f2f4f1'),-70+i*62,32,0,25,.42); } cyl(g,M1('#c0473a'),110,54,-10,1.8,1.2,108,8); (g.userData.alev??=[]).push([110,112,-10]); },
    trenkubbe(g){ const w=M1('#e9dcb8'); box(g,w,0,11,0,90,22,22); kub(g,M1('#6d8f7a'),0,22,0,15,1.25); koni(g,M1('#6d8f7a'),0,44,0,1.6,10); for (const x of [-34,34]) box(g,w,x,16,0,14,32,20); },
    romatiy(g){ const m=M1('#cdb48a'); for (let i=0;i<5;i++){ const q=new T.Mesh(new T.TorusGeometry(26+i*7,3.4,4,40,3.6),m); q.rotation.x=1.571; q.rotation.z=2.9; q.position.y=3+i*4.4; q.scale.z=1.3; g.add(q); } },
    saatkule(g){ const m=M1('#a8412f'), w=M1('#f3efe2'); cyl(g,m,0,14,0,8,8.4,28,8); cyl(g,w,0,32,0,6,6.4,9,8); koni(g,M1('#4a5558'),0,43,0,7,13,8); },
  };
  const YR={ hkgk:92, sangay:74, celik:150, koloni:140, sahilbina:320, palmtarla:290, mangrov:0, tuz:190, komur:200, fosfat:170, sokum:0, ronesans:86, kaletepe:112, antrepo:98, piramit:128, kanalb:52, hasan:64, lngtop:120, savas:0, zhan:0, burjarab:0, akro:84, kemerst:66 };

  /* ---------- Limanların kimlik kartı ---------- */
  // t: tema, renk/hill/city/ev/ex temanın üstüne yazılır; y: [yapı, x, z, ölçek, dönüş]; k: köprü; d: dağ sırası [renk, yükseklik, kar]; a: önündeki adalar
  const LK={
    ist:{y:[['camlica',-330,-420,1.15]],a:['buyukada','heybeli','kinali']},
    isk:{hill:1.5,ex:['selvi','baca'],d:['y',470,0],y:[['celik',150,-240,.8]]},
    ali:{hill:.8,ex:['selvi','mesale'],a:['midilli'],y:[['kaletepe',250,-300,.8]]},
    mer:{hill:.55,city:[70,20,56,.1],ex:['palmiye'],d:['k',430,1],a:['kizkalesi'],y:[['gok',-440,-300,.62],['fener',470,-150,.8]]},
    cey:{hill:.25,ex:['selvi'],d:['k',220,0],y:[['kale',-400,-240,1]]},
    kus:{hill:1.1,a:['guvercin','sisam'],ex:['selvi']},
    pir:{city:[90,14,30,0],ev:240,ex:['selvi'],a:['salamina','egina'],y:[['akro',-400,-300,1.05]]},
    dam:{hill:0,land:'#9a9a5c',ex:['minare'],y:[['fener',300,-160,1],['palmtarla',120,-250,.8]]},
    sam:{hill:.75,ex:['silo','minare'],land:'#5f7f48'},
    cnd:{hill:.12,y:[['kumar',-400,-226,1.15],['fenerb',260,-200,.7]]},
    var:{hill:.6,a:['kaliakra'],ex:['silo'],y:[['katedral',-400,-250,1]],k:[1010,2050,-300,{r:'#c9c6ba',h:70,ty:48,egik:1}]},
    rav:{hill:0,ex:['kilise'],land:'#73864e',y:[['mangrov',0,-300,1]]},
    tar:{hill:.35,ex:['kilise','selvi','mesale'],y:[['romatiy',120,-240,.9]]},
    bar:{hill:.75,city:[150,16,40,.05],ev:60,ex:['palmiye'],y:[['sagrada',-400,-270,1.05],['burjk',420,-160,.8],['kaletepe',300,-330,1]]},
    cas:{hill:.03,city:[110,14,40,.05],land:'#8f8f62',ex:['palmiye'],y:[['hasan',-400,-240,1.1],['fenerb',330,-190,1]]},
    jor:{hill:.05,land:'#a89a66',city:[10,8,14,0],ev:60,ex:[],y:[['fosfat',-390,-240,1.1]]},
    rot:{}, ham:{hill:0,a:['neuwerk','heligo'],y:[['elb',-400,-236,1.1]]},
    rou:{hill:.4,ex:['kilise2','vinc'],land:'#6f8a50',a:['etretat'],y:[['rouen',-400,-250,1.15]],k:[1000,1900,-290,{r:'#e6e9e8',h:92,ty:34,egik:0}]},
    gda:{hill:.05,a:['hel'],ex:['vinc'],y:[['zuraw',-400,-240,1.2]]},
    nar:{ex:['kar'],d:['g',560,1],a:['lofoten']},
    nol:{hill:0,land:'#6a8048',a:['grandisle'],y:[['ucsivri',-400,-240,1.2],['mangrov',300,-330,1]],k:[1000,2100,-290,{r:'#8f9698',h:104,ty:44}]},
    hou:{hill:0,a:['galveston'],land:'#7a8752',y:[['dikili',-400,-250,1]]},
    nor:{hill:0,a:['henry'],ex:['vinc'],y:[['savas',870,-54,1]],k:[1240,2600,-300,{r:'#b9c0c0',h:30,ty:18}]},
    cor:{hill:.05,land:'#7d8f4c',d:['y',520,1],ex:['palmiye'],y:[['katedral',-400,-250,.8]],k:[1000,2100,-290,{r:'#eef0ee',h:128,ty:36,egik:1}]},
    pbo:{t:'col',hill:.12,land:'#c2a06c',city:[4,6,10,0],ex:[],a:['guajira'],y:[['komur',-60,-230,1.1]]},
    san:{a:['moela','ilhabela'],hill:1.5,y:[['sahilbina',-330,-236,1]]},
    tub:{hill:.9,ex:['palmiye','cevher'],a:['penha'],k:[1000,1900,-290,{r:'#cfd3cf',h:46,ty:42}]},
    pdm:{hill:.12,ex:['palmiye','cevher'],a:['medo'],y:[['koloni',420,-240,.8]]},
    ros:{hill:0,land:'#7f9450',city:[90,16,50,.08],ex:['silo'],y:[['bayrakk',-400,-240,1.2]],k:[1000,2200,-290,{r:'#eef0ee',h:126,ty:46,egik:1}]},
    kam:{hill:.1,land:'#a8653f',ex:['cevher'],a:['alcatraz'],y:[['mangrov',-700,-150,1]]},
    rba:{hill:.2,land:'#6f8a4a',ex:['akasya'],y:[['komur',-40,-230,1.2]]},
    dur:{hill:.55,land:'#6f8a4a',city:[120,18,56,.12],ex:['palmiye'],a:['umhlanga'],y:[['kemerst',-400,-270,1]]},
    mom:{hill:.25,land:'#8a9150',ex:['palmiye'],a:['mombasa'],y:[['kale',-400,-236,1]]},
    aqa:{hill:.4,land:'#c49a6c',ex:['palmiye'],d:['r',420,0],a:['firavun'],y:[['direk',-400,-200,1.05]]},
    mun:{hill:.03,land:'#b09c64',ex:['tapinak','baca']},
    par:{hill:0,ex:['tapinak','palmiye'],y:[['fener',-400,-200,1]]},
    chi:{hill:.25,land:'#5f8a45',ex:['palmiye'],a:['kutub','sandvip'],y:[['sokum',-900,-86,1]]},
    sin:{a:['sentosa','bukom','raffles']},
    tab:{hill:.08,city:[4,6,10,0],ev:40,ex:['palmiye'],y:[['mangrov',-200,-160,1.3],['komur',160,-230,.8]]},
    hai:{hill:.5,ex:['palmiye','vinc'],a:['catba','halong'],k:[1000,2300,-290,{r:'#e2b23a',h:104,ty:40,egik:1}]},
    gua:{hill:.35,ex:['vinc'],a:['vanshan'],y:[['kanton',-400,-270,1.05]],k:[1000,2400,-290,{r:'#eef0ee',h:96,ty:38,egik:1}]},
    qin:{hill:.45,ev:160,ex:['vinc'],land:'#6b7f52',d:['g',330,0],a:['xiaoq'],y:[['zhan',820,-110,1.1]]},
    pho:{hill:.5,ex:[],y:[['celik',-380,-240,1.1],['homigot',760,-96,1.05]]},
    kas:{hill:.05,ex:['yel'],y:[['celik',-380,-250,1],['stad',250,-270,1]],a:['inubo'],fuji:1},
    hed:{hill:.02,a:['finucane'],y:[['tuz',420,-240,1]]},
    new:{t:'dur',hill:.4,land:'#6f8a4a',ex:[],city:[40,14,34,.05],ev:180,a:['nobbys'],y:[['komur',-40,-230,1.2]]},
    kwi:{hill:.15,land:'#8f8f5a',city:[34,14,60,.25],ex:['akasya'],a:['garden','rottnest'],y:[['fosfat',160,-240,.8]]},
    gla:{hill:.6,land:'#7a8a4c',ex:['baca','akasya'],a:['curtis','heron'],y:[['komur',-80,-230,1]]},
    van:{ex:['cam'],d:['y',520,1],a:['bowen'],y:[['yelken',-400,-226,1]],k:[1000,2200,-290,{r:'#5f8a72',h:122,ty:50}]},
    nyc:{ex:[],a:['liberty','governors'],k:[1010,2500,-300,{r:'#8f9fa6',h:150,ty:52}]},
    mia:{hill:0,land:'#7f9455',ex:['palmiye'],city:[130,26,84,.35],ev:60,a:['keybis','bimini']},
    lax:{ex:['palmiye','vinc'],a:['thums','catalina'],d:['k',300,0],k:[1000,2100,-290,{r:'#3f8a72',h:112,ty:46}]},
    gye:{hill:.3,ex:['palmiye'],a:['puna'],y:[['antrepo',-400,-262,1]]},
    bon:{t:'trop',hill:0,ex:['palmiye'],city:[16,8,18,0],y:[['lngtop',-400,-240,1],['mangrov',400,-330,1.2]]},
    yan:{hill:.02,d:['c',330,0],ex:['minare','mesale']},
    rta:{hill:0,ex:['palmiye','mesale'],a:['bahreyn']}, rla:{hill:0,ex:['mesale'],a:['halul'],y:[['lngtop',-400,-240,1]]},
    jea:{hill:0,a:['palmiyead'],y:[['burjarab',900,-70,1]]},
    fuj:{hill:.3,ex:['minare','palmiye','demir'],d:['c',420,0],a:['musandam']},
    sha:{hill:.02,ex:['inci','vinc'],y:[['sangay',-390,-300,.8]],a:['yangshan','shengsi'],k:[1000,2700,-290,{r:'#e6e9e8',h:84,ty:32,egik:1}]},
    nin:{ex:['vinc'],a:['putuo','shengsi'],k:[1000,2300,-290,{r:'#d9dcd8',h:140,ty:50}]},
    tia:{hill:0,ex:['vinc','yel2'],y:[['celik',150,-250,.9]]},
    szn:{hill:1.15,a:['pingchau','lamma'],y:[['gokb',-400,-270,1]]},
    hkg:{ex:['vinc'],a:['lamma','lantau'],y:[['hkgk',-360,-270,1]],k:[1000,2300,-290,{r:'#e2e6e6',h:148,ty:52,egik:1}]},
    jed:{hill:.02,city:[90,14,40,.06],d:['c',170,0],ex:['minare','palmiye'],y:[['fiskiye',760,-92,1.25]]},
    slh:{hill:.5,land:'#8f9258',ex:['minare','palmiye'],d:['k',330,0],a:['halani']},
    soh:{hill:.03,land:'#c2a87a',ex:['minare','palmiye'],d:['c',240,0],y:[['kale',150,-240,1.1]]},
    kwt:{hill:0,ex:['mesale'],city:[90,18,70,.2],a:['feyleke'],y:[['kuveyt',-400,-230,1.05]]},
    bsr:{hill:0,land:'#a8986a',ex:['minare','mesale'],a:['bubiyan'],y:[['palmtarla',120,-250,1]]},
    psd:{hill:0,ex:['minare'],city:[70,14,34,.02],y:[['kanalb',140,-216,1.15],['fenerb',-400,-220,.95]]},
    isy:{hill:.03,ex:['minare','palmiye'],city:[130,16,36,.01],a:['faros'],y:[['kutuphane',150,-240,1]]},
    arz:{hill:.9,ex:['mesale'],a:['habibas'],y:[['lngtop',-400,-240,1]]},
    tmd:{hill:1.3,ex:['minare','vinc'],a:['musa','cebel']},
    dkr:{hill:.05,ex:['akasya'],land:'#a8965c',city:[70,12,34,.03],a:['goree','madel'],y:[['ronesans',-400,-310,1.1]]},
    abj:{hill:0,ex:['palmiye'],city:[110,20,70,.2],y:[['piramit',-400,-260,1.05]],k:[1000,2000,-290,{r:'#cfd3cf',h:34,ty:22}]},
    lks:{hill:0,ex:['palmiye','mesale'],y:[['mangrov',500,-330,1]]},
    lda:{t:'afr',hill:.3,land:'#b5986a',ex:['palmiye'],city:[100,16,60,.18],a:['mussulo'],y:[['kaletepe',150,-300,.85],['angola',-400,-250,1]]},
    sld:{hill:.3,land:'#99905a',city:[8,6,10,0],ex:['cevher'],a:['jutten','malgas']},
    cpt:{a:['robben'],y:[['saatkule',-400,-196,.9],['stad',250,-250,1]]},
    mpt:{hill:.05,ex:['palmiye'],city:[70,14,50,.08],a:['inhaca'],y:[['trenkubbe',-400,-230,1]],k:[1000,2300,-290,{r:'#dfe3e2',h:146,ty:58}]},
    cib:{hill:.25,land:'#b59a72',ex:['minare','palmiye'],d:['g',250,0],a:['musha']},
  };
  YP.gok=g=>{ gokd(g,0,0,26,178,'#c9b48c',.96); box(g,M1('#e6ddc8'),0,182,0,16,12,16); }; YP.gokb=g=>{ gokd(g,0,0,24,214,'#a9bcc6',.55,6); koni(g,M1('#dfe6e8'),0,236,0,7,46,8); gokd(g,56,-14,18,128,'#8fa9b5',.9); };
  YP.burjk=g=>{ const s=new T.Shape(); s.moveTo(-18,0); s.lineTo(20,0); s.quadraticCurveTo(34,60,-6,112); s.lineTo(-18,112); const q=new T.Mesh(new T.ExtrudeGeometry(s,{depth:20,bevelEnabled:false,curveSegments:14}),cam('#a9c2cc')); q.position.z=-10; g.add(q); };
  X.kart=id=>LK[id]||(LK[id]=X.dnKart?.(id))||{}; X.yerAlan=y=>(y||[]).map(([n,x,z,s=1])=>{ const r=(YR[n]??46)*s; return r?[x-r,x+r,z-Math.min(r,64),z+Math.min(r,56)]:null; }).filter(Boolean);

  /* ---------- Dağ sırası: limanın arkasında ufku kaplar ---------- */
  function dag(g,[c,h,kar],id){ mevsim(PORT[id].lat); const s=tohum(id), W=5200, D=1250, f=(u,v)=>{ const on=ym(1,.25,v), ar=ym(-1,-.7,v), kn=ym(1,.86,Math.abs(u)); return -12+(h*1.05)*on*ar*(.2+.62*Math.pow(sirt(u*7,v*2.4+2,s),1.25)+.34*Math.pow(sirt(u*19,v*6+2,s+9),1.4))*(.8+.35*fbm(u*3,1,s))*lerp(.35,1,kn)+(sirt(u*30,v*9,s)-.5)*h*.1*on; }; const m=arazi(W,D,f,c,h*.86,yb()<1?120:210,yb()<1?26:44,{kar,dik:.62}); m.position.set(0,0,-1500); m.receiveShadow=false; g.add(m); }

  /* ---------- Limana yerleştirme ---------- */
  let LG=null; const YUVA=[[-1690,-560],[1690,-520],[-2500,-1000]];
  X.yerKur=(G,id,r)=>{ const K=LK[id]||{}; LG={G,ani:[],ada:[],is:[],id}; const g=new T.Group(); G.add(g); for (const [n,x,z,s=1,a=0] of K.y||[]){ const q=new T.Group(); YP[n]?.(q); q.position.set(x,3,z); q.scale.setScalar(s); q.rotation.y=a; g.add(q); (q.userData.ani||[]).forEach(f=>LG.ani.push(f)); if (q.userData.lamba) X.isik(q,q.userData.lamba,'#ffe6b0',14); if (q.userData.fnr) X.isik(q,q.userData.fnr,'#fff3c4',34); if (q.userData.isik) LG.is.push(q);
      for (const [a,b,c] of q.userData.alev||[]){ const f=koni(q,new T.MeshBasicMaterial({color:'#ffab3d'}),a,b,c,3.6,13,8); LG.ani.push(t=>f.scale.set(1,1+.25*Math.sin(t*12),1)); } if (q.userData.dmn&&!calm){ const p=C.pts(q.userData.dmn.length*9,'#dcdcd8',16,.34); p.frustumCulled=false; q.add(p); const B=q.userData.dmn, P0=p.geometry.attributes.position; LG.ani.push((t,nt)=>{ for (let i=0;i<P0.count;i++){ const [x,y,z]=B[i%B.length], u=(Math.floor(i/B.length)/9+t*.06)%1; P0.setXYZ(i,x-u*62+Math.sin(i*3+t)*2,y+u*34,z+Math.sin(i*5)*4*u); } P0.needsUpdate=true; p.material.color.setScalar(1-nt*.7); }); } }
    if (K.d) dag(g,K.d,id); return g; };
  // adalar ve köprü ışıklandırmadan sonra eklenir, kendi gece ışıkları vardır
  X.yerAda=(G,id)=>{ const K=LK[id]||{}, g=new T.Group(); G.add(g); if (K.k){ const q=new T.Group(), s=K.k; kopru(q,...s); if (q.userData.lamba) { X.isik(q,q.userData.lamba,'#ffdf9e',10); LG.is.push(q); } g.add(q); const e=box(g,X.ovm||M1('#7f8a5c'),s[1]+140,-4,s[2]-60,330,14,300); }
    (K.a||[]).forEach((a,i)=>{ const [x,z]=YUVA[K.k&&i?2:i], q=ada(a), w=YERLER[a][4], d=YERLER[a][5], k=Math.min(1,900/w); q.scale.setScalar(k); q.position.set(x+Math.sign(x)*Math.max(0,w*k/2-430),0,z); const e=etiket(YERLER[a][0],Math.min(230,YERLER[a][6]*1.05+22)+(i>1?70:0)); etBoy(e,.85); q.add(e); q.userData.e=e; g.add(q); LG.ada.push(q); }); };
  function limanAdim(dt,night){ if (!LG||!C.port.visible) return; for (const f of LG.ani) f(C.time,night); LG.is.forEach(X.halogece); const yk=C.orbit.mode; LG.ada.forEach(q=>{ canlan(q,dt,night); const e=q.userData.e; etBoy(e,.85/q.scale.x); e.material.opacity=yk==='sine'||yk==='kopru'?0:.92; }); }

  /* ---------- Yolda yanından geçilen yerler ---------- */
  const mil=(la,lo,A,B)=>{ const k=Math.cos((la+A)/2*Math.PI/180), x=((B-lo+540)%360+360)%360-180; return Math.hypot(A-la,x*k)*60; };
  // rotanın yakınındaki yerler: [{id, t, s (+1 sancak, -1 iskele)}], t bacak üzerindeki konum
  X.yolYer=(pts,p0,p1)=>{ const N=240, L=[]; for (let i=0;i<=N;i++) L.push(along(pts,i/N)); const o=[]; for (const id in YERLER){ const [,la,lo,,,,,,,,on]=YERLER[id]; let m=1e9, j=0; for (let i=0;i<=N;i++){ const d=mil(L[i][1],L[i][0],la,lo); if (d<m){ m=d; j=i; } } const evi=(LK[p0]?.a||[]).includes(id)?0:(LK[p1]?.a||[]).includes(id)?1:-1; if (m>(evi>=0?85:55)) continue; const a=L[Math.max(0,j-2)], b=L[Math.min(N,j+2)], k=Math.cos(la*Math.PI/180), dx=(((b[0]-a[0]+540)%360+360)%360-180)*k, dy=b[1]-a[1], ex=((((lo-L[j][0])+540)%360+360)%360-180)*k, ey=la-L[j][1]; o.push({id,t:evi===0?Math.min(j/N,.03):evi===1?.8:j/N,s:dx*ey-dy*ex>0?-1:1,on:evi>=0?0:on,m,ev:evi}); }
    // önce limanların kendi adaları, sonra önemliler; aralarında yeterli süre kalsın
    o.sort((a,b)=>a.on-b.on||a.m-b.m); return o; };
  X.yolSec=(o,n,ara)=>{ const L=[]; for (const x of o) if (L.length<n&&x.t<.93&&!L.some(y=>Math.abs(y.t-x.t)<ara)) L.push(x); return L.sort((a,b)=>a.t-b.t); };
  let plan=[], gec=null, nerde=null;
  X.yolPlan=l=>{ plan=l||[]; nerde=null; if (!l&&gec){ sil(gec.g); gec=null; } }; X.yolAda=()=>gec&&!gec.git?{id:gec.id,s:gec.s}:null;
  // liman yaklaşmasında gerçek ada varsa genel kıyı çizilmez
  X.adaYakin=()=>!!gec||plan.some(p=>nerde!=null&&p.t>nerde-.02&&p.t<nerde+.3);
  X.yolYerinde=(t)=>{ nerde=t; while (plan.length&&t>=plan[0].t){ const p=plan.shift(); if (t>p.t+.12) continue; if (gec){ sil(gec.g); gec=null; } if (!Scene3D.ok||X.k||cur.dep>0||cur.port>.3) return p; const r=YERLER[p.id], g=ada(p.id), w=r[4], d=r[5]; g.position.set(0,-r[6],-4e3); g.userData.gm=[w,d]; const e=etiket(r[0],Math.min(r[6]*1.06+26,205)); g.add(e); g.userData.e=e; C.sea.add(g); X.hul.push(g); gec={...p,g,x:p.s>0?-270:-140,z:p.s*(C.S.B/2+400+d/2+Math.max(0,r[6]-200)*.7),h:r[6],a:0,u:0}; if (p.s>0) g.rotation.y=Math.PI; const o=C.orbit; if (o.mode==='dis'&&o.idle>3){ o.ta=p.s>0?-.95:.95; o.te=.13; o.idle=-3; } return p; } return null; };
  X.yolBitir=()=>{ if (gec) gec.git=1; };
  function yolAdim(dt,night){ if (!gec) return; const g=gec.g, own=cur.spd*11*(calm?.4:1); if (X.k||X.man||cur.dep>0||cur.port>.3||X.quiet&&cur.wave>5){ sil(g); gec=null; return; } gec.u+=dt; gec.a=kl(gec.a+dt*(gec.git?-.28:.45),0,1); if (gec.git&&gec.a<=0){ sil(g); gec=null; return; } const k=1-Math.pow(1-gec.a,2.2); gec.x-=own*dt*1.6; g.position.set(gec.x+(1-k)*420,-(1-k)*gec.h*.9-(1-k)*20,gec.z*(1+(1-k)*1.7)); g.scale.setScalar(1); canlan(g,dt,night); const e=g.userData.e; etBoy(e); e.material.opacity=['sine','kopru'].includes(C.orbit.mode)?0:ym(.35,.9,gec.a); }
  X.adaVar=()=>!!gec;
  const base=X.step; X.step=(dt,n=0,dk=0)=>{ base(dt,n,dk); if (camEv) camEv.emissiveIntensity=n*.5; if (kopuk) kopuk.color.setScalar(1-n*.75); limanAdim(dt,n); yolAdim(dt,n); };
  X.ada=ada; X.YP=YP; X.LK=LK; X.adaSil=sil; X.etiket=etiket;
})();
