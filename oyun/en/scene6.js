// Gökyüzü ve deniz ışıkları: yağmur sonrası gökkuşağı, yakamoz, kayan yıldızlar ve kuzey ışıkları.
(() => {
  const X=Scene3D.X, C=Scene3D._; if (!C) return; const {T,V3,cur,height}=C, clamp=(x,a,b)=>Math.min(b,Math.max(a,x)); let bow=null, yk=null, me=null, wet=0, next=3, lat=0, ls=0, sab=null;
  // gökkuşağı güneşin tam karşısında, 42 derece yarıçapla durur; dış kenarı kırmızıdır
  function mkBow(){ const g=new T.RingGeometry(.78,1.02,96,12), p=g.attributes.position, c=[], S=['#7a4fd0','#3f6fe0','#2fb9d6','#46c25a','#f2dc3c','#f59a2e','#e8402f'].map(x=>new T.Color(x)), k=new T.Color();
    for (let i=0;i<p.count;i++){ const u=(Math.hypot(p.getX(i),p.getY(i))-.78)/.24, v=clamp((u-.2)/.6,0,.999)*6, a=Math.pow(Math.max(0,Math.sin(clamp(u,0,1)*Math.PI)),1.5); k.copy(S[Math.floor(v)]).lerp(S[Math.floor(v)+1],v%1); c.push(k.r,k.g,k.b,a); }
    g.setAttribute('color',new T.Float32BufferAttribute(c,4)); const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0,depthWrite:false,fog:false,side:T.DoubleSide})); m.frustumCulled=false; C.sea.add(m); return m; }
  const d=new V3();
  function stepBow(dt,night){ wet=Math.max(cur.rain,wet-dt/45); const on=clamp((wet-.15)*2,0,1)*clamp(1-cur.rain*1.6,0,1)*clamp(1-night*2.5,0,1)*(1-cur.fog)*clamp(1.25-cur.cloud*.8,0,1); if (on<.02||C.cam.position.y<0){ if (bow) bow.visible=false; return; }
    bow??=mkBow(); bow.visible=true; bow.material.opacity=on*.42; d.copy(C.U.sun.value).negate(); d.y=Math.max(d.y,-.4); d.normalize(); bow.position.copy(C.cam.position).addScaledVector(d,2400); bow.scale.setScalar(2160); bow.lookAt(C.cam.position); }
  // yakamoz: gece, sakin ve ılık denizde pervane suyu ile bordada parlayan canlılar
  function stepYak(night){ const S=C.S, on=S?.L&&lat<50&&night>.6&&cur.spd>.25&&cur.port<.3&&cur.wave<3.2&&!cur.dep&&cur.rain<.3; if (!on){ if (yk) yk.visible=false; return; }
    if (!yk){ const n=420, g=new T.BufferGeometry(); g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3)); yk=new T.Points(g,new T.PointsMaterial({color:'#4fe8ff',size:3.2,transparent:true,opacity:.8,depthWrite:false,blending:T.AdditiveBlending})); yk.frustumCulled=false; C.sea.add(yk); }
    yk.visible=true; const a=yk.geometry.attributes.position, L=S.L, B=S.B, n=a.count; for (let i=0;i<n;i++){ const u=(i*.618+C.time*(.02+.012*(i%5)))%1, s=i%2?1:-1; let x,z; if (i%3){ x=-L*.5-u*L*1.1; z=Math.sin(i*7.3)*(B*.45+u*B*.55); } else { x=L*.47-u*L*.97; z=s*(B*.52+u*7+(i%7)*.8); } a.setXYZ(i,x,height(x,z)+.5,z); } a.needsUpdate=true; yk.material.opacity=(.55+.25*Math.sin(C.time*1.7))*clamp((night-.6)*4,0,1); }
  function stepMeteor(dt,night){ if (night<.7||cur.cloud>.45||cur.fog>.3){ if (me) me.visible=false; return; }
    if (!me){ const g=new T.BufferGeometry(); g.setAttribute('position',new T.BufferAttribute(new Float32Array(6),3)); g.setAttribute('color',new T.Float32BufferAttribute([1,1,1,0,0,0],3)); me=new T.Line(g,new T.LineBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false})); me.frustumCulled=false; me.visible=false; C.sea.add(me); }
    next-=dt; if (next<0&&!me.visible){ const f=C.cam.getWorldDirection(d), h=Math.atan2(f.z,f.x)+(Math.random()-.5)*1.1; me.userData={t:0,h,y:.22+Math.random()*.2,s:Math.random()<.5?1:-1}; me.visible=true; }
    if (me.visible){ const u=me.userData; u.t+=dt/.9; if (u.t>1){ me.visible=false; next=6+Math.random()*12; return; } const at=(k,i)=>{ const h=u.h+u.s*k*.32, y=u.y-k*.13; me.geometry.attributes.position.setXYZ(i,C.cam.position.x+Math.cos(h)*3600,C.cam.position.y+y*3600,C.cam.position.z+Math.sin(h)*3600); }; at(u.t,0); at(Math.max(0,u.t-.25),1); me.geometry.attributes.position.needsUpdate=true; me.material.opacity=Math.sin(u.t*Math.PI); } }
  // kuzey ışıkları: yalnız yüksek enlemde, açık ve karanlık gecede (mayıs-ağustos arası gece kararmaz); dalgalanan perde
  let au=null;
  function enlem(dt){ if (sab!=null) return lat=sab; if ((ls-=dt)>0) return; ls=1; lat=0; try { if (sail?.pts||sail?.v?.pts) { const ay=monthOf(shipT()); lat=ay>3&&ay<7?0:Math.abs(posOf()?.[1]||0); } } catch { lat=0; } }
  function stepAurora(dt,night){ const on=Math.max(cur.aurora||0,clamp((lat-55)/5,0,1))*clamp((night-.55)*3,0,1)*clamp(1.2-cur.cloud*1.5,0,1)*(1-cur.fog); if (on<.02||C.cam.position.y<0){ if (au) au.visible=false; return; }
    if (!au){ const g=new T.PlaneGeometry(1,1,160,10); au=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,fog:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{t:{value:0},o:{value:0}},
      vertexShader:`uniform float t; varying vec2 u; void main(){ u=uv; float a=(uv.x-.5)*2.5+sin(uv.x*9.+t*.11)*.09, r=2700.+sin(uv.x*14.-t*.17)*260.+sin(uv.x*31.+t*.23)*90.; float h=330.+uv.y*(980.+sin(uv.x*11.+t*.2)*260.); gl_Position=projectionMatrix*modelViewMatrix*vec4(sin(a)*r,h,-cos(a)*r,1.); }`,
      fragmentShader:`uniform float t,o; varying vec2 u; void main(){ float ray=.62+.38*sin(u.x*210.+sin(u.x*23.+t*.4)*5.+t*.6), k=.55+.45*sin(u.x*7.-t*.21); float v=smoothstep(0.,.13,u.y)*pow(1.-u.y,1.7), e=smoothstep(0.,.14,u.x)*smoothstep(1.,.86,u.x); vec3 c=mix(vec3(.16,.95,.5),vec3(.55,.24,.85),smoothstep(.28,.85,u.y)); gl_FragColor=vec4(c*ray*k*v*e*o,1.); }`})); au.frustumCulled=false; C.sea.add(au); }
    au.visible=true; au.position.copy(C.cam.position); au.position.y=0; au.material.uniforms.t.value=C.time; au.material.uniforms.o.value=on*.75; }
  const base=X.step; X.step=(dt,n,dk)=>{ base(dt,n,dk); enlem(dt); stepBow(dt,n); stepYak(n); stepMeteor(dt,n); stepAurora(dt,n); };
  X.sky6={ islak(v){ wet=v; }, kay(){ next=-1; }, enlem(v){ sab=v; } };
})();
