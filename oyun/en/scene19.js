// Hafif güneş gölgesi: ışık yönünde yere izdüşürülmüş tek bir yükseklik resmi (1024x512). Limanda rıhtım, vinçler ve gemi, denizde yalnız gemi çizilir.
// Üç boyut kitaplığının gölgesinden farkı: yeni gölgelendirici çeşidi istemez, belleği küçüktür, saniyede birkaç kez yenilenir. Telefon için.
(()=>{
  const X=Scene3D.X, C=Scene3D._; if (!C||!X.dk) return; const {T}=C, DK=X.dk, L=3, v=new T.Vector3(), cc=new T.Color();
  let rt=null, sc=null, cam=null, tA=-9, tI=-9, eski=null, zor=0; // zor: cihaz zorlanıyorsa gölge kapanır
  function kur(){ rt=new T.WebGLRenderTarget(1024,512,{minFilter:T.NearestFilter,magFilter:T.NearestFilter}); sc=new T.Scene(); sc.matrixWorldAutoUpdate=false; cam=new T.Camera(); cam.layers.set(L);
    sc.overrideMaterial=new T.ShaderMaterial({ side:T.DoubleSide, vertexShader:'varying float y;void main(){vec4 p=vec4(position,1.);\n#ifdef USE_INSTANCING\np=instanceMatrix*p;\n#endif\np=modelMatrix*p;y=p.y;gl_Position=projectionMatrix*p;}', fragmentShader:'varying float y;void main(){float h=clamp((y+5.)/160.,0.,.999)*255.;gl_FragColor=vec4(floor(h)/255.,fract(h),0.,1.);}' }); DK.g.value=rt.texture; }
  // gölge düşürenler: opak parçalar; tepeler, şehir ve yürüyen kalabalık dışarıda
  const isaret=g=>{ const gez=o=>{ if (o===X.pl?.()?.g) return; if (o.isMesh){ const k=o.material; if (k&&!Array.isArray(k)&&k.isMeshStandardMaterial&&!k.transparent&&o.frustumCulled&&!o.geometry.attributes.iC&&k!==X.land) o.layers.enable(L); } for (const c of o.children) gez(c); }; gez(g); };
  X.yerGolge=night=>{ const P=C.port, z=P.position, R=C.R, S=C.S, u=C.U.sun.value, dok=X.dok; if (dok&&C.pr&&C.pr<.7) zor=1; if (zor||!S?.g||R.shadowMap.enabled||night>.85||u.y<.02){ DK.s.value=0; return; } if (!rt) kur();
    const li=P.visible&&!P.rotation.y&&!X.k&&Math.abs(z.x)<500; DK.s.value=Math.min(1,(.85-night)*3); DK.y.value.z=li?z.z-18:-1e5;
    if (C.time-tA<(li?.3:.12)&&eski===S.g) return; tA=C.time; if (C.time-tI>3||eski!==S.g){ tI=C.time; eski=S.g; isaret(S.g); if (li) isaret(P); }
    v.copy(u).normalize(); const y=Math.max(v.y,.3), sx=v.x/y, sz=v.z/y; let X0,Z0,HX,HZ,Y; if (li){ X0=z.x+Math.max(-520,Math.min(520,Math.round((C.cam.position.x-z.x)/40)*40)); HX=330; HZ=100; Z0=z.z-54; Y=4.25; } else { Y=S.g.position.y+S.D+8; HX=S.L/2+10+Math.abs(sx)*24; HZ=S.B/2+8+Math.abs(sz)*24; X0=S.g.position.x; Z0=S.g.position.z; }
    DK.k.value.set(X0,Z0,1/HX,1/HZ); DK.y.value.set(sx,sz,DK.y.value.z,Y);
    // ekran = (dünya - güneş yönü * (yükseklik - taban) - orta) / yarı boy; derinlik: yüksek olan önde
    cam.projectionMatrix.set(1/HX,-sx/HX,0,(Y*sx-X0)/HX, 0,-sz/HZ,1/HZ,(Y*sz-Z0)/HZ, 0,-1/80,0,1-1/16, 0,0,0,1); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    S.g.updateMatrixWorld(); if (li) P.updateMatrixWorld(); sc.children=li?[P,S.g]:[S.g]; const e=R.getRenderTarget(), a=R.getClearAlpha(); R.getClearColor(cc); R.setRenderTarget(rt); R.setClearColor(0,1); R.clear(); R.render(sc,cam); sc.children=[]; R.setRenderTarget(e); R.setClearColor(cc,a); };
})();
