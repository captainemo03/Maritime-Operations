// Görüntü kalitesi: düşük, orta, yüksek ve kendiliğinden seçim. Işık taşması, renk ayarı, gökyüzünden aydınlanma,
// sudaki gerçek yansıma, merceğe konan yağmur damlaları ve sis kümeleri burada çizilir.
const Kalite=(() => {
  const X=Scene3D.X, C=Scene3D._; if (!C) return { sec(){}, k:'oto', L:[] }; const {T,V3,U,cur,lerp}=C, KEY='navlun-kalite';
  const L=[['oto',"Automatic"],['dusuk',"Low"],['ort',NL==='en'?'Medium':"Intermediate"],['yuksek',"High"]];
  // pr: çözünürlük üst sınırı, g: gölge, p: ışık taşması ve renk, y: gerçek yansıma, e: gökyüzünden aydınlanma
  const D={ dusuk:{pr:.8,g:0,p:0,y:0,e:0}, ort:{pr:1.5,g:2048,p:1,y:0,e:1}, yuksek:{pr:2,g:4096,p:1,y:1,e:1} };
  let k='oto', lv='ort', up=0, fall=0, ready=false, wet=0;
  try { const q=localStorage.getItem(KEY); if (q&&L.some(x=>x[0]===q)) k=q; } catch(e){}
  const guess=()=>X.dok||(navigator.hardwareConcurrency||4)<=4?'dusuk':'ort';
  X.prMax=()=>Math.min(devicePixelRatio||1,X.dok&&k==='oto'?1.25:D[lv].pr);
  X.geri=()=>{ at(); bek=[]; ortu(false); C.sea.environment=null; envS=''; if (k==='oto') lv='dusuk'; uygula(); };
  function uygula(){ const R=C.R, d=D[lv]; if (!R) return; X.shS=Math.min(d.g||2048,X.dok?2048:4096); Scene3D.shadows(false); if (d.g) Scene3D.shadows(true); R.setPixelRatio(X.prMax()); C.size(); if (!d.e&&C.sea.environment){ C.sea.environment=null; envS=''; } if (!d.y) U.rfl.value=0; if (!d.p&&rt) at(); }
  X.kur=()=>{ ready=true; lv=k==='oto'?guess():k; uygula(); };
  // Telefon ve tablette kendiliğinden ayar hep düşük düzeyde kalır, yalnız çözünürlük oynar: gölge ve ışık katmanları bu cihazların belleğini doldurup görüntüyü donduruyordu
  // Kendiliğinden ayar: bilgisayar zorlanırsa bir düzey iner, rahatsa bir düzey çıkar, ama düştüğü düzeye geri dönmez
  X.oto=f=>{ if (k!=='oto'||X.dok) return false; const S=['dusuk','ort','yuksek'], i=S.indexOf(lv); if (f<27&&i>0){ if (++fall<2) return false; fall=0; up=-1e9; lv=S[i-1]; uygula(); return true; } if (f>=27) fall=0; if (f>54&&i<2&&++up>5){ up=0; lv=S[i+1]; uygula(); return true; } if (f<50) up=Math.min(up,0); return false; };
  function sec(q){ if (!D[q]&&q!=='oto') return; k=q; up=fall=0; try { localStorage.setItem(KEY,q); } catch(e){} if (ready){ lv=k==='oto'?guess():k; uygula(); } }

  /* ---------- Çizim zinciri ---------- */
  let rt=null, B=[], rf=null, tri=null, qs=null, qc=null, M=null, okHF=null;
  const at=()=>{ rt?.dispose(); B.forEach(b=>b.dispose()); rf?.dispose(); rt=rf=null; B=[]; };
  const pass=(fs,u)=>new T.ShaderMaterial({ uniforms:u, depthTest:false, depthWrite:false, vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader:'precision highp float;varying vec2 u;'+fs });
  function kur(){ qs=new T.Scene(); qc=new T.OrthographicCamera(-1,1,1,-1,0,1); tri=new T.Mesh(new T.PlaneGeometry(2,2),null); tri.frustumCulled=false; qs.add(tri); const v=x=>({value:x});
    M={ br:pass(`uniform sampler2D a;uniform vec2 px;void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);vec3 c=min(texture2D(a,u+o*px).rgb,vec3(12.));float l=max(c.r,max(c.g,c.b));s+=c*smoothstep(.82,1.5,l)/(1.+l*.12);}gl_FragColor=vec4(s*.25,1.);}`,{a:v(null),px:v(new T.Vector2())}),
      dn:pass(`uniform sampler2D a;uniform vec2 px;void main(){vec3 s=texture2D(a,u).rgb*.25;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);s+=texture2D(a,u+o*px).rgb*.1875;}gl_FragColor=vec4(s,1.);}`,{a:v(null),px:v(new T.Vector2())}),
      up:pass(`uniform sampler2D a,b;uniform vec2 px;void main(){vec3 s=vec3(0.);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){float w=(x==0?2.:1.)*(y==0?2.:1.);s+=texture2D(a,u+vec2(float(x),float(y))*px).rgb*w;}gl_FragColor=vec4(texture2D(b,u).rgb+s/16.*.85,1.);}`,{a:v(null),b:v(null),px:v(new T.Vector2())}),
      son:pass(`uniform sampler2D a,b;uniform float t,wet,asp,night,kop;uniform vec3 gs,gc;
        float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
        // mercekteki damlalar: küçük duranlar ve aşağı süzülenler
        vec3 dam(vec2 p,float s,float slide){p*=s;float cx=floor(p.x);p.y+=slide*(t*(.25+h1(vec2(cx,2.))*.5)+h1(vec2(cx,5.))*9.);vec2 i=floor(p),f=fract(p)-.5;float r=h1(i),life=slide>0.?1.:smoothstep(0.,.08,fract(t*.09+r))*smoothstep(1.,.6,fract(t*.09+r));if(h1(i+9.)>wet*.3)return vec3(0.);vec2 c=f-(vec2(h1(i+1.),h1(i+2.))-.5)*.55;c.y*=slide>0.?.62:.85;float R=.1+.17*r,d=length(c);float m=smoothstep(R,R*.72,d)*life;return vec3(c*m/R,m);}
        void main(){vec2 p=u;float ld=0.;if(wet>.02&&(kop<.5||(u.y>.29&&u.y<.83))){vec2 q=vec2(u.x*asp,u.y);vec3 d=dam(q,9.,0.)+dam(q+3.3,17.,0.)*.8+dam(q*vec2(1.6,.9)+7.7,13.,1.);p-=d.xy*.045;ld=clamp(d.z,0.,1.);p=clamp(p,.001,.999);}
        vec3 c=texture2D(a,p).rgb+texture2D(b,p).rgb*(.2+.16*night);if(ld>0.)c=c*(1.+.18*ld)+.012*ld;
        if(gs.z>.01){vec2 g=(gs.xy-p)/25.;vec2 q=p+g*h1(u*711.)*.6;float a=0.;for(int i=0;i<24;i++){vec3 s=texture2D(b,clamp(q,.001,.999)).rgb;a+=min(max(max(s.r,max(s.g,s.b))-1.1,0.),2.);q+=g;}c+=gc*min(a*.02,.24)*gs.z*smoothstep(1.1,.1,length(gs.xy-p));}
        c*=1.16;vec3 x=max(c-.72,0.);c=min(c,.72)+x/(1.+x*2.6); // parlak yerler yumuşakça doyar
        float l=dot(c,vec3(.2126,.7152,.0722));c=max(mix(vec3(l),c,1.2),0.);vec3 s=mix(c*12.92,1.055*pow(max(c,.0001),vec3(1./2.4))-.055,step(.0031308,c));s=mix(s,s*s*(3.-2.*s),.2);
        vec2 e=u-.5;s*=1.-dot(e,e)*.34;s+=(h1(u*917.+fract(t))-.5)/255.;gl_FragColor=vec4(s,1.);}`,{a:v(null),b:v(null),t:v(0),wet:v(0),asp:v(1.6),night:v(0),kop:v(0),gs:v(new V3()),gc:v(new T.Color())}) }; }
  const S0=new T.Vector2();
  function boy(){ const R=C.R; R.getDrawingBufferSize(S0); const w=S0.x, h=S0.y; if (rt&&rt.width===w&&rt.height===h) return; at(); const o={type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter};
    rt=new T.WebGLRenderTarget(w,h,{...o,samples:4}); for (let i=1,a=w,b=h;i<=5;i++){ a=Math.max(2,a>>1); b=Math.max(2,b>>1); B.push(new T.WebGLRenderTarget(a,b,{...o,depthBuffer:false})); if (i<5) B[i-1].u=new T.WebGLRenderTarget(a,b,{...o,depthBuffer:false}); const u=B[i-1].u; if (u){ const d=B[i-1].dispose.bind(B[i-1]); B[i-1].dispose=()=>{ d(); u.dispose(); }; } } }
  const ciz=(m,h)=>{ tri.material=m; C.R.setRenderTarget(h); C.R.render(qs,qc); };

  /* Sudaki yansıma: kamera su yüzeyine göre aynalanır, su altında kalan yerler kesilir */
  const rc=new T.PerspectiveCamera(), pl=new T.Plane(new V3(0,1,0),-.15), bias=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1), A1=new V3(), A2=new V3();
  let oc=null, sk=null;
  function yansi(){ const R=C.R, cam=C.cam, sea=C.sea; if (cam.position.y<1||U.uw.value>.5||cur.wave>5.5){ U.rfl.value=0; return; } if (!rf||rf.width!==(S0.x>>1)){ rf?.dispose(); rf=new T.WebGLRenderTarget(S0.x>>1,S0.y>>1,{type:T.HalfFloatType}); U.rfT.value=rf.texture; }
    cam.updateMatrixWorld(); rc.position.copy(cam.position); rc.position.y*=-1; cam.getWorldDirection(A1); A1.y*=-1; A2.copy(rc.position).add(A1); rc.up.set(0,1,0).applyQuaternion(cam.quaternion); rc.up.y*=-1; rc.up.negate(); rc.lookAt(A2); rc.projectionMatrix.copy(cam.projectionMatrix); rc.projectionMatrixInverse.copy(cam.projectionMatrixInverse); rc.updateMatrixWorld(); U.rfM.value.copy(bias).multiply(rc.projectionMatrix).multiply(rc.matrixWorldInverse);
    const hid=[oc,sk,...sea.children.filter(o=>o.isSprite&&o.scale.x===430),...C.rainP(),...sis].filter(o=>o&&o.visible); hid.forEach(o=>o.visible=false); const cp=R.clippingPlanes; R.clippingPlanes=[pl]; U.rfl.value=0; R.setRenderTarget(rf); R.setClearColor(0,0); R.clear(); R.render(sea,rc); R.clippingPlanes=cp; R.setClearColor(0,1); hid.forEach(o=>o.visible=true); U.rfl.value=1; }

  /* Gökyüzünden aydınlanma: gök değiştikçe birkaç saniyede bir yenilenir */
  let pm=null, es=null, eT=null, envS='', eAt=-9; function cevre(){ const h=U.hor.value, t=U.top.value, sg=[h.r,h.g,h.b,t.r,t.g,t.b,U.cloud.value,U.sun.value.y].map(v=>Math.round(v*14)).join(); if (sg===envS||C.time-eAt<1.2&&envS) return; envS=sg; eAt=C.time;
    if (!pm){ pm=new T.PMREMGenerator(C.R); es=new T.Scene(); es.add(new T.Mesh(sk.geometry,sk.material)); const d=new T.Mesh(new T.CircleGeometry(4000,24),new T.MeshBasicMaterial({color:'#fff'})); d.rotation.x=-Math.PI/2; d.position.y=-60; es.add(d); es.d=d; }
    es.d.material.color.copy(U.shal.value).lerp(h,.35).multiplyScalar(.6*(1-U.night.value*.7)); const g=U.gain.value, f=U.flash.value; U.gain.value=.62; U.flash.value=0; const n=pm.fromScene(es,.02,1,5000); U.gain.value=g; U.flash.value=f; C.sea.environment=n.texture; eT?.dispose(); eT=n; }

  /* Sis kümeleri: su üstünde sürüklenen yumuşak bulutlar */
  const sis=[]; function sisAdim(dt){ const a=Math.max(0,Math.min(1,(cur.fog-.18)*1.6))*(U.uw.value>.5?0:1); if (a<=0&&!sis.length) return; if (!sis.length){ const tx=C.canvasTex(256,128,(c,w,h)=>{ for (let i=0;i<70;i++){ const x=w*(.2+.6*Math.random()), y=h*(.35+.35*Math.random()), r=14+Math.random()*30, g=c.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,'rgba(255,255,255,.12)'); g.addColorStop(1,'rgba(255,255,255,0)'); c.fillStyle=g; c.fillRect(0,0,w,h); } });
      for (let i=0;i<22;i++){ const s=new T.Sprite(new T.SpriteMaterial({map:tx,transparent:true,depthWrite:false,fog:false})); s.scale.set(260+i%5*70,46+i%4*18,1); s.userData={x:(i*173)%1300-650,z:(i%2?1:-1)*(60+(i*97)%420),y:9+i%4*7,v:4+i%3*3}; C.sea.add(s); sis.push(s); } }
    sis.forEach((s,i)=>{ s.visible=a>0; if (!s.visible) return; const u=s.userData; u.x-=dt*(u.v+cur.spd*11*(C.calm?.3:1)); if (u.x<-700) u.x+=1400; s.position.set(u.x,u.y+Math.sin(C.time*.2+i)*3,u.z); const d=s.position.distanceTo(C.cam.position); s.material.color.copy(U.fogC.value).multiplyScalar(1.05); s.material.opacity=a*.75*Math.min(1,Math.max(0,(d-60)/160))*Math.min(1,(700-Math.abs(u.x))/160); }); }

  // Telefonda yeni sahne: gölgelendiriciler arka planda derlenir, hazır olan parçalar her karede birkaç tane çizime katılır.
  // Hepsi tek karede çizilirse iPhone saniyelerce takılıyor. Bekleyen parça layers.mask ile gizlenir, visible oyunun kendisine kalır.
  const gor=new WeakMap(), cizildi=new WeakSet(); let bek=[], bekT=0;
  function hazirla(R,sea,cam){ const yeni=new Map();
    sea.traverseVisible(o=>{ if (!o.material||!o.layers.mask) return; for (const m of [].concat(o.material)){ const k=(o.isInstancedMesh?1:0)+(o.instanceColor?2:0)+(o.isPoints?4:0)+(o.geometry?.attributes.color?8:0); let s=gor.get(m); if (!s) gor.set(m,s=new Set()); let q=yeni.get(m)?.[k]; if (!s.has(k)){ s.add(k); q={m,o:[]}; yeni.set(m,{...yeni.get(m),[k]:q}); } q?.o.push(o); } });
    const now=performance.now(); if (yeni.size&&!bek.length) bekT=now;
    for (const z of yeni.values()) for (const q of Object.values(z)){ const o=q.o[0]; try { R.compile(o,cam,sea); } catch(e){ continue; } q.p=R.properties.get(q.m).currentProgram; if (!q.p||cizildi.has(q.p)) continue; for (const x of q.o) if (x.layers.mask){ x.userData.lm=x.layers.mask; x.layers.mask=0; } bek.push(q); }
    if (bek.length){ let n=2; const gec=now-bekT>8000; bek=bek.filter(q=>{ if (!cizildi.has(q.p)){ if (!n||!gec&&!q.p.isReady()) return true; n--; cizildi.add(q.p); } for (const x of q.o) if (x.userData.lm){ x.layers.mask=x.userData.lm; delete x.userData.lm; } return false; }); }
    ortu(bek.length>3); }
  let ort_=null; function ortu(a){ X.hazir=!a; if (!a){ ort_?.remove(); ort_=null; return; } if (!ort_){ ort_=document.createElement('div'); ort_.id='gl-ortu'; ort_.setAttribute('role','status'); ort_.textContent="Preparing the scene"; C.R.domElement.after(ort_); } }
  X.ortu=ortu;
  X.draw=(dt,night)=>{ const R=C.R, sea=C.sea, cam=C.cam, d=D[lv]; if (!oc){ [sk,oc]=sea.children; } sisAdim(dt);
    if (d.e) cevre(); wet=lerp(wet,C.orbit.mode==='sualti'||C.calm?0:Math.min(1,cur.rain*1.1),1-Math.exp(-dt*.8));
    okHF??=!!(R.capabilities.isWebGL2&&(R.extensions.has('EXT_color_buffer_float')||R.extensions.has('EXT_color_buffer_half_float')));
    if (!d.p||!okHF){ R.setRenderTarget(null); if (X.dok) hazirla(R,sea,cam); return R.render(sea,cam); }
    if (!M) kur(); boy(); if (d.y) yansi(); R.setRenderTarget(rt); R.render(sea,cam);
    const px=(m,s)=>m.uniforms.px.value.set(1/s.width,1/s.height); M.br.uniforms.a.value=rt.texture; px(M.br,rt); ciz(M.br,B[0]); for (let i=1;i<5;i++){ M.dn.uniforms.a.value=B[i-1].texture; px(M.dn,B[i-1]); ciz(M.dn,B[i]); }
    let last=B[4]; for (let i=3;i>=0;i--){ M.up.uniforms.a.value=last.texture; M.up.uniforms.b.value=B[i].texture; px(M.up,last); ciz(M.up,B[i].u); last=B[i].u; }
    const u=M.son.uniforms; u.a.value=rt.texture; u.b.value=last.texture; u.t.value=C.time%600; u.wet.value=wet; u.asp.value=S0.x/S0.y; u.night.value=night; u.kop.value=C.orbit.mode==='kopru'?1:0; { A1.copy(U.sun.value).multiplyScalar(4000).add(cam.position); cam.getWorldDirection(A2); const k=A2.dot(U.sun.value), a=U.uw.value>.5?0:Math.max(0,k-.35)*1.6*(1-night)*(1-U.cloud.value*.6)*(.35+U.dusk.value*.9); A1.project(cam); const o=Math.max(0,1-Math.max(0,Math.abs(A1.x)-1,Math.abs(A1.y)-1)*1.6); u.gs.value.set(A1.x*.5+.5,A1.y*.5+.5,a*o); u.gc.value.copy(U.sunC.value); } ciz(M.son,null); };
  return { sec, L, get k(){ return k; }, get lv(){ return lv; }, uygula };
})();
