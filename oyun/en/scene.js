// 3D sahne: okyanus, gemi, liman, hava olayları ve dünya küresi.
const Scene3D = (() => {
  const T = THREE, V3 = T.Vector3, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let R, cam, sea, globe, view = 'globe', W = 1, H = 1, ok = false, time = 0, last = 0, onFrame = null, manual = false;
  const lerp = (a,b,t) => a+(b-a)*t, col = h => new T.Color(h);
  const cur = { wave:1, wind:3, fog:0, rain:0, snow:0, cloud:.25, bolt:0, ash:0, sand:0, aurora:0, wdir:0, spd:1, laden:1, port:0, tod:.35, fill:0, dep:0, unload:0, dir:1 }, tgt = { ...cur };
  const orbit = { a:.75, e:.16, r:300, ta:.75, te:.16, tr:300, mode:'dis', idle:0 };
  const gc = { lon:30, lat:28, r:290, tlon:30, tlat:28, tr:290 };

  /* ---------- Okyanus ---------- */
  const WAVES = [[1,.12,235,.34],[.93,-.36,150,.26],[.8,.6,92,.17],[.98,-.2,55,.1],[.55,-.83,31,.055]];
  const big = { a:0, x:900, w:90 };
  let off = 0; const PH=[0,0,0,0,0], ROT=[1,0];
  // ek sahneler ve kameralar (scene2.js) bu nesneden bağlanır
  const X = { step:null, cam:null, fills:null, hx:null, trim:0, list:0, roll:0, rT:12, man:null };
  function height(x, z){
    let h = 0; const A = cur.wave*.74*(1-cur.port*.75);
    for (let i=0;i<5;i++){ const [dx,dz,L,s]=WAVES[i], n=Math.hypot(dx,dz), k=6.2832/L; h += A*s*1.7*Math.sin(k*(x*(ROT[0]*dx-ROT[1]*dz)/n+z*(ROT[1]*dx+ROT[0]*dz)/n)+PH[i]+Math.sqrt(9.8*k)*time); }
    return h + big.a*Math.exp(-(((x-big.x)/big.w)**2));
  }
  const NOISE = `
    float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
    float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}`;
  const U = { t:{value:0}, off:{value:0}, amp:{value:1}, wind:{value:.3}, sun:{value:new V3(0,1,0)}, sunC:{value:col('#fff')}, top:{value:col('#3f8fc4')}, hor:{value:col('#cfe6ee')}, deep:{value:col('#06323d')}, shal:{value:col('#1c7f86')},
    fogC:{value:col('#cfe6ee')}, fogD:{value:.0006}, big:{value:new V3(0,900,90)}, ship:{value:new V3(200,32,1)}, cloud:{value:.2}, aur:{value:0}, night:{value:0}, flash:{value:0}, spd:{value:1}, rot:{value:new T.Vector2(1,0)}, ph:{value:PH}, hulC:{value:col('#1f3f66')}, hul:{value:new T.Vector4(0,0,0,0)}, seh:{value:new T.Vector2(0,0)}, gl:{value:new V3(0,0,0)}, uw:{value:0}, wt:{value:null}, rfl:{value:0}, rfT:{value:null}, rfM:{value:new T.Matrix4()}, rain:{value:0}, dusk:{value:0}, gain:{value:1}, cx:{value:new T.Vector2(-1e6,1e6)} };
  // Su yüzeyi dokusu: kenarları birbirine uyan dalga eğimleri (kırmızı, yeşil), köpük dantelası (mavi) ve yükseklik (alfa)
  function waterTex(){
    const n=256, r=rng('su',1), h=new Float32Array(n*n), gx=new Float32Array(n*n), gz=new Float32Array(n*n), K=[], tau=Math.PI*2;
    for (let i=0;i<54;i++){ const a=r()*tau, q=2+Math.pow(r(),1.6)*34, kx=Math.round(Math.cos(a)*q), kz=Math.round(Math.sin(a)*q), m=Math.hypot(kx,kz); if (m>1.4) K.push([kx,kz,Math.pow(m,-1.45),r()*tau]); }
    for (const [kx,kz,A,f] of K) for (let z=0;z<n;z++) for (let x=0;x<n;x++){ const p=tau*(((kx*x+kz*z)%n+n)%n)/n+f, i=z*n+x, c=A*Math.cos(p); h[i]+=A*Math.sin(p); gx[i]+=kx*c; gz[i]+=kz*c; }
    const mx=a=>{ let s=0; for (const v of a) s+=v*v; return Math.sqrt(s/a.length)*3.2; }, sh=mx(h), sg=Math.max(mx(gx),mx(gz));
    const cell=(N,seed)=>{ const q=rng('kopuk',seed), P=Array.from({length:N*N},()=>[q(),q()]); return (u,v)=>{ u*=N; v*=N; const iu=Math.floor(u), iv=Math.floor(v); let a=9,b=9; for (let j=-1;j<2;j++) for (let i=-1;i<2;i++){ const c=P[((iv+j+N)%N)*N+(iu+i+N)%N], d=Math.hypot(iu+i+c[0]-u,iv+j+c[1]-v); if (d<a){ b=a; a=d; } else if (d<b) b=d; } return b-a; }; }, c1=cell(9,1), c2=cell(22,2);
    const D=new Uint8Array(n*n*4), b8=v=>clamp(Math.round((v*.5+.5)*255),0,255);
    for (let i=0;i<n*n;i++){ const u=(i%n)/n, v=Math.floor(i/n)/n, wu=u+gx[i]/sg*.02, wv=v+gz[i]/sg*.02, f=Math.pow(1-clamp(c1(wu,wv)*2.1,0,1),1.6)*.75+Math.pow(1-clamp(c2(wu,wv)*2.3,0,1),1.8)*.45; D.set([b8(gx[i]/sg),b8(gz[i]/sg),clamp(f*(.75+h[i]/sh*.5)*255,0,255),b8(h[i]/sh)],i*4); }
    const t=new T.DataTexture(D,n,n,T.RGBAFormat); t.wrapS=t.wrapT=T.RepeatWrapping; t.magFilter=T.LinearFilter; t.minFilter=T.LinearMipmapLinearFilter; t.generateMipmaps=true; t.anisotropy=8; t.needsUpdate=true; return t; }
  function makeOcean(){ U.wt.value=waterTex();
    const seg=160, ring=150, p=[], ix=[];
    for (let i=0;i<=ring;i++){ const r = i? 4*Math.pow(1.046,i)+i*1.6 : 0; for (let j=0;j<seg;j++){ const a=j/seg*Math.PI*2; p.push(Math.cos(a)*r,0,Math.sin(a)*r); } }
    for (let i=0;i<ring;i++) for (let j=0;j<seg;j++){ const a=i*seg+j,b=i*seg+(j+1)%seg,c=a+seg,d=b+seg; ix.push(a,b,c,b,d,c); }
    const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(p,3)); g.setIndex(ix);
    const w = WAVES.map(([dx,dz,L,s],i)=>{const n=Math.hypot(dx,dz),k=6.2832/L;return `W(vec2(${(dx/n).toFixed(4)},${(dz/n).toFixed(4)}),${k.toFixed(5)},${s.toFixed(4)},${Math.sqrt(9.8*k).toFixed(4)},${i});`;}).join('\n');
    const m=new T.ShaderMaterial({ uniforms:U, side:T.DoubleSide, vertexShader:`
      uniform float t,off,amp,ph[5];uniform vec2 rot;uniform vec3 big,ship;uniform float spd;varying vec3 vP;varying vec3 vN;varying float vH;
      void main(){vec3 p=position;vec3 q=p;float dx=0.,dz=0.,h=0.;float fade=1.-smoothstep(1500.,3600.,length(p.xz));
      #define W(d0,k,s,w,i) {vec2 d=vec2(rot.x*d0.x-rot.y*d0.y,rot.y*d0.x+rot.x*d0.y);float f=k*(p.x*d.x+p.z*d.y)+ph[i]+w*t;float A=amp*s*1.7*(1.-smoothstep(31./k,57./k,length(p.xz)));h+=A*sin(f);dx+=A*k*d.x*cos(f);dz+=A*k*d.y*cos(f);q.xz+=d*cos(f)*A*.75*fade;}
      ${w}
      float g=big.x*exp(-pow((p.x-big.y)/big.z,2.));h+=g;dx+=g*-2.*(p.x-big.y)/(big.z*big.z);
      // geminin baş dalgası ve omuzluktan açılan sırtı
      {float L=ship.x*.5,B=ship.y*.5,b1=L*.96-p.x,bk=max(b1,0.),v=abs(p.z)-B*.62-bk*.3;h+=ship.z*spd*step(0.,b1)*1.5*exp(-v*v/(10.+bk*.5))*exp(-bk*.007);h-=ship.z*spd*.7*exp(-pow((p.x-L*.35)/(L*.3),2.))*smoothstep(B*2.4,B,abs(p.z));}
      q.y=h*fade;vH=h;vN=normalize(vec3(-dx*fade,1.,-dz*fade));vP=q;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,
      fragmentShader:`precision highp float;uniform vec2 cx;uniform float uw,t,off,amp,wind,fogD,night,flash,spd,cloud,rfl,rain,dusk;uniform sampler2D wt,rfT;uniform mat4 rfM;uniform vec3 sun,sunC,top,hor,deep,shal,fogC,ship,big,hulC;uniform vec4 hul;uniform vec2 seh;uniform vec3 gl;varying vec3 vP;varying vec3 vN;varying float vH;${NOISE}
      vec3 ufk(vec3 c,vec2 d){float q=.5-.5*dot(normalize(d+.00001),normalize(sun.xz+.00001));return mix(c,mix(c,vec3(.34,.4,.6)*(.45+.9*dot(c,vec3(.33))),.8),dusk*smoothstep(.12,.95,q));} // alacakaranlıkta güneşin karşı ufku morarır
      vec2 dam(vec2 p){vec2 i=floor(p),f=fract(p)-.5;float r=hash(i),l=fract(t*1.3+r*9.);vec2 c=f-(vec2(hash(i+3.1),hash(i+7.7))-.5)*.5;float d=length(c),k=sin((d-l*.45)*48.)*smoothstep(.09,0.,abs(d-l*.45))*(1.-l);return c/(d+.001)*k;}
      void main(){if(vP.x<cx.x||vP.x>cx.y)discard;vec2 w=vec2(vP.x+off,vP.z);float dist=length(cameraPosition-vP);vec3 v=normalize(cameraPosition-vP);
      vec4 a0=texture2D(wt,mat2(.8,.6,-.6,.8)*w*.00193+t*.0012),a1=mix(texture2D(wt,w*.0061+t*vec2(.0045,.0022)),a0,smoothstep(150.,1100.,dist)*.8),a2=mix(texture2D(wt,w.yx*vec2(.0247,-.0231)+t*vec2(-.011,.016)),texture2D(wt,mat2(.42,.91,-.91,.42)*w*.0163+t*vec2(.008,-.012)),smoothstep(.35,.65,a0.w)),a3=texture2D(wt,w*.093+t*vec2(.034,-.027));
      float near1=(.62+.76*smoothstep(.3,.7,a0.w))/(1.+dist*.0024),near2=1./(1.+dist*.009);
      vec2 sl=(a1.xy-.5)*(.16+wind*.3)+(a2.xy-.5)*(.22+wind*.42)*near1+(a3.xy-.5)*(.19+wind*.22)*near2;
      float L=ship.x*.5,B=ship.y*.5,bk=L*.92-vP.x,aft=-L-vP.x,az=abs(vP.z);
      // Kelvin dümen suyu: omuzluktan açılan çapraz sırtlar ve arkadaki enine dalgalar
      if(ship.z>.5&&spd>.05){float arm=az-B*.6-bk*.3,q=smoothstep(26.+bk*.05,0.,abs(arm+4.))*smoothstep(-10.,30.,bk)*smoothstep(1000.,120.,bk)*spd;sl+=vec2(.45,-.9*sign(vP.z))*cos(arm*.42+bk*.05)*q*.2;
        float tr=smoothstep(0.,30.,aft)*smoothstep(1100.,120.,aft)*smoothstep(B*1.2+aft*.3,B*.5,az)*spd;sl.x+=cos(aft*.17-t*.4)*tr*.12;sl*=1.-.35*tr*smoothstep(B*1.3+aft*.05,B*.6,az);}
      if(rain>.05&&dist<240.)sl+=(dam(w*.55)+dam(w*.9+4.3))*rain*.5*smoothstep(240.,40.,dist);
      vec3 n=normalize(vN+vec3(-sl.x,0.,-sl.y));
      float f=.02+.98*pow(1.-max(dot(n,v),0.),5.);f=min(f,mix(.82,.62,smoothstep(300.,2600.,dist)));vec3 rd=reflect(-v,n);rd.y=abs(rd.y);
      vec3 sky=mix(ufk(hor,rd.xz),top,smoothstep(0.,.55,rd.y));sky+=sunC*pow(max(dot(rd,sun),0.),6.)*.16*dusk*(1.-cloud*.7);
      float lit=.35+.65*max(sun.y,0.);
      if(rfl>.5){ // gerçek yansıma: sahnenin aynadaki görüntüsü dalga eğimiyle bozulur
        vec4 q=rfM*vec4(vP.x,vP.y*.3,vP.z,1.);vec2 uvr=q.xy/q.w,dd=vec2(sl.x*.35+vN.x*.18,sl.y*.5+vN.z*.3)*(.16+7./(dist+30.));vec4 r=vec4(0.);for(int i=0;i<4;i++){float k=float(i)-1.5;r+=texture2D(rfT,clamp(uvr+dd*(1.+k*.35)+vec2(0.,k*.0035),.002,.998));}r*=.25;
        sky=mix(sky,r.rgb/max(r.a,.001),r.a);f=max(f,r.a*.16);}
      else if(ship.z>.5&&dist<1400.){vec3 rr=normalize(mix(reflect(-v,normalize(vec3(n.x*.3,1.,n.z*.3))),rd,.45));float zs=sign(vP.z)*ship.y*.48,k=(zs-vP.z)/rr.z;
        if(k>0.){vec3 h=vP+rr*k;float ed=2.+k*.03,in1=smoothstep(ship.x*.46+ed,ship.x*.46-ed,abs(h.x))*smoothstep(hul.x+ed,hul.x-ed,h.y),in2=smoothstep(hul.w+ed,hul.w-ed,abs(h.x-hul.y))*smoothstep(hul.z+ed,hul.z-ed,h.y);
          in2*=1.-in1;vec3 rc=(mix(vec3(.4,.09,.07),hulC,smoothstep(hul.x*.18-ed*.4,hul.x*.18+ed*.4,h.y))*in1+vec3(.86,.88,.85)*in2)/(in1+in2+.0001);sky=mix(sky,rc*mix(lit*(sun.z*sign(vP.z)>0.?.95:.6),.12,night),max(in1,in2)*.82);f=max(f,max(in1,in2)*.3*smoothstep(70.,0.,k));}}
      float hh=clamp(vH/(amp*2.6+1.2),-1.,1.);
      vec3 body=mix(deep,shal,clamp(.2+hh*.5+(a1.w-.5)*.35,0.,1.))*mix(lit,.16,night);
      // güneşe bakarken dalga sırtından geçen ışık
      float thru=pow(max(dot(-v.xz,normalize(sun.xz+.0001)),0.),2.)*smoothstep(-.05,.75,hh+(a2.w-.5)*.5)*(1.-cloud*.7)*(1.-night);body+=shal*vec3(.55,1.15,.95)*thru*.55*lit;
      vec3 c=mix(body,sky,f);
      // şehir ışıklarının sudaki uzun izleri
      if(seh.y>.01){vec3 rr=normalize(mix(reflect(-v,vec3(0.,1.,0.)),rd,.3));float k=(seh.x-vP.z)/rr.z;if(k>0.){vec3 h=vP+rr*k;float q=ns(vec2(h.x*.055,7.))*.65+ns(vec2(h.x*.16,19.))*.35;c+=mix(vec3(1.,.6,.24),vec3(1.,.86,.62),ns(vec2(h.x*.03,3.)))*smoothstep(.46,.8,q)*smoothstep(120.,6.,h.y)*seh.y*max(f,.07)*1.2;}}
      float sd=max(dot(rd,sun),0.),far=smoothstep(60.,1500.,dist);
      c+=sunC*(pow(sd,mix(1100.,90.,far))*mix(3.6,1.3,far)+pow(sd,24.)*.13)*(1.-cloud)*(1.-night*.75);
      // alçak güneşin suya serdiği ışıltılı yol
      {float az2=max(dot(normalize(-v.xz),normalize(sun.xz+.0001)),0.),yol=pow(az2,mix(60.,220.,far))*smoothstep(.62,.05,abs(v.y));c+=sunC*yol*(.22+1.9*smoothstep(.56,.8,a2.w*.6+a3.w*.45))*dusk*(1.-cloud*.8);}
      // güverte projektörlerinin bordadan suya vuran ışığı
      if(gl.x>.01){float gx=smoothstep(L*1.1,L*.55,abs(vP.x)),gz=max(az-B*.55,0.);c+=vec3(1.,.8,.52)*gx*exp(-gz*.045)*gl.x*(.05+.32*smoothstep(.5,.78,a2.w*.6+a3.w*.45));}
      if(gl.y>.01){float gz=max(vP.z+gl.z,0.);float q=.5+.5*sin(vP.x*.0598+1.2);q=q*q*q;c+=vec3(1.,.82,.55)*exp(-gz*.024)*gl.y*(.025+.5*q*smoothstep(.5,.78,a2.w*.4+a3.w*.65));}
      float fm=a3.z*.55+a2.z*.75,fb=texture2D(wt,w*.045+3.7).z; // köpük dantelası
      float cr=smoothstep(.42,1.05,vH/(amp*1.15+.25)+(a1.w-.5)*.9)*smoothstep(.1,.6,wind);
      float fo=cr*smoothstep(.16,.75,fm+cr*.25);
      fo+=smoothstep(.55,.95,texture2D(wt,vec2(w.x*.003,w.y*.022)+t*.004).z+a1.w*.35)*smoothstep(.55,1.,wind)*.4*(.4+fm);
      if(wind>.6&&dist<900.)fo+=smoothstep(.5,.82,texture2D(wt,vec2(w.x*.0011+t*.01,w.y*.034)+a0.xy*.03).z*.7+fb*.4)*smoothstep(.6,1.,wind)*.17*smoothstep(900.,120.,dist);
      fo+=smoothstep(.35,.9,vH/(abs(big.x)+.01))*step(4.,big.x)*(.35+fm);
      float ax=vP.x/L;float hb=B*(ax>.6?sqrt(max(0.,1.-pow((ax-.6)/.4,2.))):1.);
      float side=ax>1.?length(vec2(az,(ax-1.)*L)):az-hb,brk=smoothstep(.12,.8,fm+fb*.35);
      fo+=smoothstep(8.,0.,side)*step(-1.03,ax)*(.18+.8*spd)*brk*ship.z;
      float vee=abs(az-B*.6-bk*.27);fo+=smoothstep(0.,14.,bk)*smoothstep(4.+bk*.035,0.,vee)*smoothstep(480.,0.,bk)*spd*1.05*brk*ship.z;
      float tw=step(0.,aft)*smoothstep(B*1.15+aft*.055,B*.3,az)*spd*ship.z,old=smoothstep(760.,0.,aft);
      c=mix(c,(shal*1.5+.06)*mix(lit,.16,night),tw*smoothstep(1100.,40.,aft)*.45*(1.-f)); // pervanenin karıştırdığı açık renkli su
      fo+=tw*old*(.35+.65*smoothstep(260.,0.,aft))*smoothstep(.1+.35*(1.-old),.8,texture2D(wt,w*vec2(.016,.05)).z*.8+fm*.45);
      c=mix(c,vec3(.93,.97,.97)*mix(.35+.65*lit,.24,night)*(.82+.25*a3.w),clamp(fo,0.,.94));
      c+=flash*.25;
      if(uw>.5){float up=abs(v.y),n0=a2.w;float ca=a1.w*a2.w;c=mix(vec3(.02,.2,.26),vec3(.5,.86,.88),smoothstep(.15,.95,up+n0*.12))+ca*.35*up;c=mix(c,vec3(.9,.98,.98),clamp(fo,0.,.8)*.6);}
      c=mix(c,ufk(fogC,-v.xz),1.-exp(-pow(dist*fogD,1.35)));gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      }` });
    const o=new T.Mesh(g,m); o.frustumCulled=false; return o;
  }
  function makeSky(){
    return new T.Mesh(new T.SphereGeometry(4200,32,20), new T.ShaderMaterial({ uniforms:U, side:T.BackSide, depthWrite:false,
      vertexShader:`varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`precision highp float;uniform vec3 sun,sunC,top,hor,fogC;uniform float uw,t,cloud,aur,night,fogD,flash,dusk,gain;varying vec3 d;${NOISE}
      vec3 ufk(vec3 c,vec2 d){float q=.5-.5*dot(normalize(d+.00001),normalize(sun.xz+.00001));return mix(c,mix(c,vec3(.34,.4,.6)*(.45+.9*dot(c,vec3(.33))),.8),dusk*smoothstep(.12,.95,q));} // alacakaranlıkta güneşin karşı ufku morarır
      void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec3 c=mix(ufk(hor,n.xz),top,pow(smoothstep(0.,.75,y),.65));
      float s=max(dot(n,sun),0.);c+=sunC*((smoothstep(mix(.99935,.9983,dusk),mix(.99965,.9988,dusk),s)*7.+pow(s,900.)*2.5)*(1.-cloud*mix(1.,.55,dusk))*(1.-night)+pow(s,10.)*.2*(1.-cloud*.8));c+=sunC*vec3(1.,.62,.38)*(pow(s,3.)*.34*exp(-y*3.5)+exp(-y*16.)*.12)*dusk*(1.-cloud*.75);
      if(night>.02){vec2 g=vec2(atan(n.z,n.x)*260.,n.y*300.);float h=hash(floor(g));c+=step(.993,h)*fract(h*913.)*smoothstep(.5,.05,length(fract(g)-.5))*night*(1.-cloud)*.9;}
      vec2 p=n.xz/(y+.12);float k=fbm(p*.9+t*.008);float k2=fbm(p*2.1-t*.012+k);float cv=smoothstep(1.02-cloud*.85,1.25-cloud*.6,k+k2*.55);
      vec3 cc=mix(mix(vec3(1.),hor,.25),mix(vec3(.2,.24,.28),hor,.25),smoothstep(.35,1.,cloud));
      // bulutun güneşe bakan yüzü aydınlık, altı gölgeli
      float k3=fbm((p+sun.xz/(sun.y+.35)*.16)*.9+t*.008),lt=clamp(.5+(k-k3)*2.6,0.,1.);cc*=mix(vec3(.62,.67,.76),vec3(1.12,1.1,1.06),lt);cc=mix(cc,mix(vec3(.42,.36,.46),sunC*1.25,lt*.8+.2*pow(s,2.)),dusk*.62*(1.-cloud*.7));cc+=sunC*pow(s,24.)*.5*(1.-cv*.6)*(1.-night)*(1.-cloud);
      cc=mix(cc,cc*.18,night);c=mix(c,cc*(.8+.3*k2),cv*smoothstep(.0,.14,y)*.95);c+=flash*cv*vec3(.6,.65,.85)*smoothstep(.45,.8,fbm(p*1.7+floor(t*3.)));
      float ci=smoothstep(.5,.95,fbm(vec2(p.x*.5+p.y*.22,p.y*1.9)+3.))*smoothstep(.08,.35,y)*(1.-cv)*(1.-cloud);c=mix(c,mix(vec3(1.),sunC,.35+.4*dusk)*(1.-night*.85),ci*.34);
      if(aur>.01){float a=0.;for(int i=0;i<3;i++){float fi=float(i);float x=p.x*.55+fi*.7+sin(p.y*.8+t*.12+fi)*.45;a+=exp(-abs(fract(x)-.5)*9.)*ns(vec2(p.x*7.+t*.35,fi));}
        c+=aur*a*smoothstep(.05,.3,y)*smoothstep(1.,.5,y)*mix(vec3(.1,.95,.5),vec3(.55,.2,.85),smoothstep(.2,.75,y));}
      c+=flash*vec3(.55,.6,.7)*(.4+cv);
      c=mix(c,ufk(fogC,n.xz),smoothstep(.25,-.02,n.y)*clamp(fogD*900.,.25,1.));c=mix(c,fogC,clamp((fogD-.0022)*160.,0.,.97));if(uw>.5)c=mix(fogC*.45,fogC,smoothstep(-.8,.2,n.y));
      gl_FragColor=vec4(c*gain,1.);
      #include <colorspace_fragment>
      }` }));
  }

  /* ---------- Gemi ---------- */
  // Ortak yüzey dokusu: düz boyalı bütün parçalara sac levha, kaynak dikişi, pas akıntısı, beton lekesi ve çatlak ekler.
  // Koordinat parçanın kendi ölçüsünden gelir, bu yüzden hazır uv gerekmez ve hareket eden parçada doku kaymaz. Her renkte iki okuma yapar.
  const DK=X.dk={ t:{value:null}, b:{value:0}, g:{value:null}, k:{value:new T.Vector4(0,0,1,1)}, y:{value:new T.Vector4(0,0,-1e5,4.25)}, s:{value:0} }; { const c=document.createElement('canvas'); c.width=c.height=1; const x=c.getContext('2d'); x.fillStyle='rgb(128,128,0)'; x.fillRect(0,0,1,1); DK.t.value=DK.g.value=new T.CanvasTexture(c); if (typeof DOKU==='string'){ const im=new Image(); im.onload=()=>{ const t=new T.Texture(im); t.wrapS=t.wrapT=T.RepeatWrapping; t.anisotropy=X.dok?2:8; t.userData={kal:1}; t.needsUpdate=true; DK.t.value=t; }; im.src=DOKU; } }
  const dokuSh=h=>{ if (!R.capabilities.isWebGL2) return; Object.assign(h.uniforms,{uDk:DK.t,uDb:DK.b,uGt:DK.g,uGk:DK.k,uGy:DK.y,uGs:DK.s});
    h.vertexShader='varying vec3 vDp;varying vec3 vDn;varying vec3 vDw;varying vec3 vDs;uniform vec4 uGk,uGy;\n'+h.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
      { vec3 s=vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz)), o=vec3(0.);
      #ifdef USE_INSTANCING
      s*=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz)); o=instanceMatrix[3].xyz*.37;
      #endif
      vDp=position*s+o; vDn=normal/max(s,vec3(1e-4)); vDn=normalize(vDn); vec4 w=vec4(transformed,1.);
      #ifdef USE_INSTANCING
      w=instanceMatrix*w;
      #endif
      vDw=(modelMatrix*w).xyz; vec3 g=normalize(inverseTransformDirection(transformedNormal,viewMatrix));
      vec3 e=vDw+g*vec3(1.5,.6,1.5)*max(1./uGk.z/512.,.2); vDs=vec3((e.xz-uGy.xy*(e.y-uGy.w)-uGk.xy)*uGk.zw*.5+.5,(e.y+5.25)/160.); }`);
    h.fragmentShader='uniform sampler2D uDk;uniform float uDb;uniform sampler2D uGt;uniform vec4 uGy;uniform float uGs;varying vec3 vDs;float dkS=1.;float dkT(ivec2 p,float h){vec2 t=texelFetch(uGt,p,0).rg;return step(t.x+t.y/255.,h);}\nvarying vec3 vDp;varying vec3 vDn;varying vec3 vDw;float dkD=.5,dkP=0.;\n'+h.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      { vec3 n=abs(vDn); vec2 q=n.y>.72?vDp.xz:n.x>n.z?vDp.zy:vDp.xy; float sac=step(roughness,.84), g=smoothstep(.15,.5,roughness);
        vec3 a=texture2D(uDk,q/mix(14.,9.,sac)).rgb, b=texture2D(uDk,q/83.+.37).rgb;
        dkD=mix(a.g,a.r,sac)-.5; float yan=1.-smoothstep(.4,.8,n.y); dkP=a.b*sac*yan*smoothstep(.44,.6,b.g)*g;
        diffuseColor.rgb*=1.+g*(dkD*mix(1.5,1.9,sac)+(b.g-.5)*.8)-a.b*(1.-sac)*.4*yan;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.06,.022),dkP*.62);
        // güneş gölgesi: scene19.js, dört komşu okuma yumuşak kenar verir. Yapıların dibi biraz koyudur
        if (uGs>0.){ vec2 u=vDs.xy; if (u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){ vec2 t=u*vec2(1024.,512.)-.5, f=fract(t); ivec2 i=ivec2(floor(t)); dkS=mix(1.,mix(mix(dkT(i,vDs.z),dkT(i+ivec2(1,0),vDs.z),f.x),mix(dkT(i+ivec2(0,1),vDs.z),dkT(i+ivec2(1,1),vDs.z),f.x),f.y),uGs); } }
        if (vDw.y>3.9&&n.y<.7&&vDw.z<uGy.z) diffuseColor.rgb*=mix(.72,1.,smoothstep(4.,9.,vDw.y)); }`)
      .replace('#include <lights_fragment_begin>',T.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );','getDirectionalLightInfo( directionalLight, directLight ); directLight.color*=dkS;'))
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor-dkD*.7+dkP*.3,.08,1.);')
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      if (uDb>0.){ vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition), r1=cross(sy,normal), r2=cross(normal,sx); float dt=dot(sx,r1), k=uDb/(1.+length(vViewPosition)*.03); vec3 gr=sign(dt)*(dFdx(dkD)*r1+dFdy(dkD)*r2)*k; normal=normalize(abs(dt)*normal-gr); }`); };
  X.doku=m=>{ const e=m.onBeforeCompile; m.onBeforeCompile=h=>{ e?.call(m,h); dokuSh(h); }; const k=m.customProgramCacheKey?.()||''; m.customProgramCacheKey=()=>"min"+k; return m; };
  // duz: doku istemeyen yüzey (kumaş, yazı, cam)
  const mat = (c,{duz,...o}={}) => { const m=new T.MeshStandardMaterial({ color:c, roughness:.66, metalness:.1, ...o }); if (!duz) m.onBeforeCompile=dokuSh; return m; };
  const box = (g,m,x,y,z,sx,sy,sz) => { const b=new T.Mesh(BOX,m); b.position.set(x,y,z); b.scale.set(sx,sy,sz); g.add(b); return b; };
  const BOX = new T.BoxGeometry(1,1,1);
  const cyl = (g,m,x,y,z,r0,r1,h,s=12) => { const b=new T.Mesh(new T.CylinderGeometry(r1,r0,h,s),m); b.position.set(x,y,z); g.add(b); return b; };
  // Üst yapı örücü: köşeleri yuvarlatılmış, isteğe göre dışa ya da içe eğimli katlar tek ağda. Pencereler cephe boyuna göre tam sayıda dizilir.
  // parça: {x,y,z,w,h,d,r,n köşe bölmesi,row 0 kamara 1 köprüüstü 2 düz,cw pencere aralığı,o kaydırma,e:[ön,arka,yan] tepedeki taşma,yuz: her cephe dokunun tamamı}
  function kapG(L){ const p=[],nn=[],u=[]; for (const {x,y,z,w,h,d,r:R=1,n=3,row=0,cw=2.4,o=0,e=[0,0,0],yuz,alt} of L){ const r=Math.min(R,w*.49,d*.49), V=[], C4=[[1,1],[-1,1],[-1,-1],[1,-1]]; let U=o/8; const v0=yuz?0:row===0?.5:0, v1=yuz?1:row===0?1:.5;
      for (let k=0;k<4;k++){ const [sx,sz]=C4[k], cx=sx*(w/2-r), cz=sz*(d/2-r); for (let i=0;i<=n;i++){ const a=(k+i/n)*Math.PI/2, c=Math.cos(a), s=Math.sin(a), t=i/n, dx=c>0?c*e[0]:c*e[1], b=[cx+c*r,cz+s*r]; V.push({b,t:[b[0]+dx,b[1]+s*e[2]],n:[c,s],u:yuz?t<.5?.88+t*.24:(t-.5)*.24:U,u2:yuz&&t===.5?1:null}); } const l=k%2?d-2*r:w-2*r; U+=row===2?0:Math.max(1,Math.round(l/cw))/8; }
      const m=V.length, xy=(q,ust)=>{ const g=ust?q.t:q.b; return [x+g[0],y+(ust?h:0),z+g[1]]; }; for (let i=0;i<m;i++){ const a=V[i], b=V[(i+1)%m], ua=a.u, ub=yuz?(b.u<ua?(i%(n+1)===n?b.u:1):b.u):i===m-1?U:b.u, q=[[a,0,ua,v0],[a,1,ua,v1],[b,1,ub,v1],[a,0,ua,v0],[b,1,ub,v1],[b,0,ub,v0]]; for (const [k,t,uu,vv] of q){ p.push(...xy(k,t)); nn.push(k.n[0],0,k.n[1]); u.push(yuz?1-uu:row===2?0:uu,row===2?.75:vv); } }
      for (const t of alt?[1,0]:[1]) for (let i=1;i<m-1;i++) for (const k of t?[V[0],V[i+1],V[i]]:[V[0],V[i],V[i+1]]){ p.push(...xy(k,t)); nn.push(0,t?1:-1,0); u.push(yuz?.004:0,yuz?.996:.75); } }
    const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(p,3)); g.setAttribute('normal',new T.Float32BufferAttribute(nn,3)); g.setAttribute('uv',new T.Float32BufferAttribute(u,2)); return g; }
  // pencere dokusu: üst sıra kamara pencereleri, alt sıra köprüüstü camları; ikinci doku gece ışıkları
  let yasD=null; const yas=()=>yasD??=[0,1].map(f=>{ const t=canvasTex(1024,256,(c,w,h)=>{ c.fillStyle=f?'#050505':'#f1f2ed'; c.fillRect(0,0,w,h); const yv=(x,y,a,b,r)=>{ c.beginPath(); c.roundRect(x,y,a,b,r); }; for (let i=0;i<8;i++){ const X0=i*128; if (!f){ const q=c.createLinearGradient(0,0,0,128); q.addColorStop(0,'rgba(40,50,55,.3)'); q.addColorStop(.16,'rgba(40,50,55,.05)'); q.addColorStop(.85,'rgba(40,50,55,0)'); q.addColorStop(1,'rgba(60,45,30,.16)'); c.fillStyle=q; c.fillRect(X0,0,128,128); c.fillStyle='rgba(30,40,45,.1)'; c.fillRect(X0,62,128,2); }
        const kap=i===5; if (kap){ if (!f){ c.fillStyle='#b9c1bf'; yv(X0+40,28,46,92,9); c.fill(); c.fillStyle='#e2e6e2'; yv(X0+44,32,38,84,7); c.fill(); c.fillStyle='#20313a'; yv(X0+55,44,16,22,5); c.fill(); c.fillStyle='#7d8886'; c.fillRect(X0+74,74,5,14); } else { c.fillStyle='#ffe9c0'; yv(X0+55,44,16,22,5); c.fill(); } continue; }
        if (f){ c.fillStyle=i%4===3?'#2c2c2c':i%3===1?'#ffd9a0':'#fff'; yv(X0+38,36,52,46,9); c.fill(); continue; }
        c.fillStyle='#aab3b1'; yv(X0+32,30,64,58,13); c.fill(); c.fillStyle='#fbfcf9'; yv(X0+34,31,60,54,12); c.fill(); const g=c.createLinearGradient(X0+38,36,X0+90,82); g.addColorStop(0,'#5d7886'); g.addColorStop(.45,'#23343d'); g.addColorStop(1,'#16232a'); c.fillStyle=g; yv(X0+38,36,52,46,9); c.fill(); if (i%3===2){ c.fillStyle='rgba(236,226,200,.72)'; yv(X0+38,36,52,17,8); c.fill(); } if (i%4===1){ c.fillStyle='rgba(120,70,35,.2)'; c.fillRect(X0+36,88,3,26); c.fillRect(X0+88,88,2,18); } }
      if (!f){ const g=c.createLinearGradient(0,128,0,256); g.addColorStop(0,'#1a2a32'); g.addColorStop(.35,'#4d6876'); g.addColorStop(1,'#13202a'); c.fillStyle=g; c.fillRect(0,128,w,128); c.fillStyle='#eef0eb'; c.fillRect(0,128,w,13); c.fillRect(0,241,w,15); for (let i=0;i<8;i++){ c.fillRect(i*128-7,128,14,128); c.fillStyle='#11191d'; c.fillRect(i*128+20,226,70,3); c.fillStyle='#eef0eb'; } c.fillRect(1017,128,7,128); } }); t.wrapS=T.RepeatWrapping; t.anisotropy=8; return t; });
  const yasM=(o={})=>mat('#fff',{map:yas()[0],emissive:'#ffc46b',emissiveIntensity:0,emissiveMap:yas()[1],...o});
  // Grubun içindeki hareketsiz düz renkli parçaları tek ağda birleştirir, çizim sayısını düşürür. keep: ayrı kalacak parçalar
  const bakeM={};
  function bake(g,keep=[]){ g.updateMatrixWorld(true); const inv=new T.Matrix4().copy(g.matrixWorld).invert(), A=new T.Matrix4(), K=new Map();
    const walk=o=>{ if (keep.includes(o)) return; o.children.slice().forEach(walk); const m=o.material; if (o===g||!o.isMesh||o.isInstancedMesh||o.children.length||Array.isArray(m)||!m.isMeshStandardMaterial||m.map||m.transparent||!o.visible) return;
      const own=m.emissive.getHex(), k=own?m.uuid:[+m.flatShading,m.side,+(m.metalness>.25),+(m.roughness>.85)].join(); (K.get(k)||K.set(k,{m,own,l:[]}).get(k)).l.push(o); };
    walk(g); for (const [k,{m,own,l}] of K){ if (l.length<2) continue; const P=[],N=[],C=[];
      for (const o of l){ const q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone(); q.applyMatrix4(A.multiplyMatrices(inv,o.matrixWorld)); const p=q.attributes.position.array, n=q.attributes.normal.array, c=o.material.color, vc=o.material.vertexColors&&q.attributes.color?.array; for (let i=0;i<p.length;i+=3){ P.push(p[i],p[i+1],p[i+2]); N.push(n[i],n[i+1],n[i+2]); if (!own) vc?C.push(vc[i],vc[i+1],vc[i+2]):C.push(c.r,c.g,c.b); } q.dispose(); o.parent.remove(o); if (o.geometry!==BOX) o.geometry.dispose(); }
      const G=new T.BufferGeometry(); G.setAttribute('position',new T.Float32BufferAttribute(P,3)); G.setAttribute('normal',new T.Float32BufferAttribute(N,3)); if (!own) G.setAttribute('color',new T.Float32BufferAttribute(C,3));
      g.add(new T.Mesh(G,own?m:bakeM[k]??=mat('#fff',{vertexColors:true,flatShading:m.flatShading,side:m.side,metalness:m.metalness>.25?.35:.1,roughness:m.roughness>.85?1:.7}))); }
    return g; }
  function canvasTex(w,h,f){ const c=document.createElement('canvas'); c.width=w; c.height=h; f(c.getContext('2d'),w,h); const t=new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace; t.anisotropy=4; return t; }
  let ship=null, S={}; const skiffs=[];
  // köprüüstü camları: kamera içeride gibi görünsün. Gemiye bağlıdır, baş çevrilince çerçeve de kayar
  const bwM=new T.MeshBasicMaterial({color:'#2b2f33'}), bwC=new T.MeshBasicMaterial({color:'#4a5258'}), bw=(()=>{ const g=new T.Group(), b=(w,h,d,x,y,z,m,ry)=>{ const o=new T.Mesh(new T.BoxGeometry(w,h,d),m||bwM); o.position.set(x,y,z); if (ry) o.rotation.y=ry; g.add(o); return o; };
    for (let i=-3;i<=2;i++){ const o=b(.12,3.1,.12,3.9,.2,(i+.5)*2.2); o.rotation.z=-.16; } // öne yatık cam direkleri
    b(.5,.7,12,4.1,1.95,0); b(6,.2,12,1,2.32,0); b(.25,.5,12,3.7,-1.5,0); b(1.3,.16,12,2.95,-1.62,0,bwC);
    for (const s of [1,-1]){ for (let i=0;i<4;i++) b(.16,3.1,.12,3-i*1.9,.2,s*6); b(9,.6,.3,0,1.95,s*6); b(9,.6,.3,0,-1.55,s*6); }
    const scr=(z,c)=>{ const p=new T.Group(); p.position.set(2.7,-1.3,z); p.rotation.z=-.55; p.add(new T.Mesh(new T.BoxGeometry(.1,.6,.92),new T.MeshBasicMaterial({color:'#0b0f12'}))); const q=new T.Mesh(new T.PlaneGeometry(.82,.5),new T.MeshBasicMaterial({map:c})); q.position.x=-.06; q.rotation.y=-Math.PI/2; p.add(q); g.add(p); };
    const tx=f=>{ const c=document.createElement('canvas'); c.width=164; c.height=100; const x=c.getContext('2d'); x.fillStyle='#03141a'; x.fillRect(0,0,164,100); f(x); const t=new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace; return t; };
    const radar=tx(x=>{ x.strokeStyle='#1f8f5c'; for (const r of [14,28,42]){ x.beginPath(); x.arc(82,50,r,0,7); x.stroke(); } x.fillStyle='#e2c04a'; for (const [a,r] of [[.4,30],[2.1,22],[4.4,36]]) x.fillRect(82+Math.cos(a)*r,50+Math.sin(a)*r,4,4); x.strokeStyle='#7fe0b0'; x.beginPath(); x.moveTo(82,50); x.lineTo(112,20); x.stroke(); });
    const ecdis=tx(x=>{ x.fillStyle='#2a6f8a'; x.fillRect(0,0,164,100); x.fillStyle='#b99b52'; x.beginPath(); x.moveTo(0,0); x.lineTo(60,0); x.lineTo(30,40); x.lineTo(0,55); x.fill(); x.strokeStyle='#d2453a'; x.lineWidth=2; x.beginPath(); x.moveTo(20,95); x.lineTo(80,60); x.lineTo(150,20); x.stroke(); });
    const eng=tx(x=>{ x.fillStyle='#58c7d8'; [60,75,52,80,66].forEach((h,i)=>x.fillRect(16+i*28,92-h,16,h)); });
    scr(-1.6,radar); scr(-.5,ecdis); scr(.75,ecdis); scr(1.85,eng);
    const sil=new T.Group(); sil.position.set(3.75,1.6,0); const a=new T.Mesh(new T.BoxGeometry(.03,1.5,.04),bwM); a.position.y=-.75; sil.add(a); g.add(sil); g.userData.sil=sil; g.visible=false; return g; })();
  const M4=new T.Matrix4(), Q0=new T.Quaternion(), P0=new V3(), S1=new V3(1,1,1), BOXC=['#b5412f','#1f5f9c','#2f7d59','#d9a12b','#e6e6e0','#6b4a8a','#c96a2a','#3b4a52'];
  // konteyner sacı: oluklu yüzey, köşe direkleri, kapak kolları
  const kutuM=()=>{ if (kutuM.m) return kutuM.m; const f=b=>canvasTex(256,64,(c,w,h)=>{ c.fillStyle=b?'#888':'#fff'; c.fillRect(0,0,w,h); for (let i=6;i<250;i+=7){ const q=c.createLinearGradient(i,0,i+7,0); if (b){ q.addColorStop(0,'#333'); q.addColorStop(.3,'#ddd'); q.addColorStop(.6,'#ddd'); q.addColorStop(1,'#333'); } else { q.addColorStop(0,'#c9c9c9'); q.addColorStop(.35,'#fff'); q.addColorStop(.65,'#fff'); q.addColorStop(1,'#bcbcbc'); } c.fillStyle=q; c.fillRect(i,5,7,54); } c.fillStyle=b?'#fff':'#dadada'; c.fillRect(0,0,w,5); c.fillRect(0,59,w,5); c.fillRect(0,0,6,h); c.fillRect(250,0,6,h); if (!b){ c.fillStyle='rgba(255,255,255,.55)'; c.fillRect(150,14,64,14); c.fillStyle='rgba(20,24,28,.5)'; c.fillRect(196,34,40,5); c.fillRect(196,42,28,4); c.globalAlpha=.16; c.fillStyle='#5a3216'; for (let i=0;i<26;i++) c.fillRect(Math.random()*w,38+Math.random()*18,2+Math.random()*4,5+Math.random()*14); } }); const m=f(0), b=f(1); return kutuM.m=mat('#fff',{map:m,bumpMap:b,bumpScale:1.6,roughness:.55}); };
  // kasa yığını: n(f) kadar kutu görünür
  function stack(g,list,size){ const m=new T.InstancedMesh(BOX,size[0]>9?kutuM():mat('#fff',{roughness:.65}),list.length), sc=new V3(...size), r=rng('kutu',list.length); list.forEach((p,i)=>{ m.setMatrixAt(i,M4.compose(P0.set(...p),Q0,sc)); m.setColorAt(i,col(BOXC[Math.floor(r()*BOXC.length)])); }); m.frustumCulled=false; g.add(m); return f=>{ m.count=Math.round(list.length*clamp(f,0,1)); }; }
  const pipe=(g,m,x0,x1,y,z,rad)=>{ const p=cyl(g,m,(x0+x1)/2,y,z,rad,rad,x1-x0,8); p.rotation.z=Math.PI/2; return p; };
  const winTex=(w,h,wall,glass,cols,rows,a=.62,b=.5)=>canvasTex(w,h,c=>{ c.fillStyle=wall;c.fillRect(0,0,w,h);c.fillStyle=glass;const cw=w/cols,rh=h/rows;for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)c.fillRect(i*cw+cw*(1-a)/2,j*rh+rh*(1-b)/2,cw*a,rh*b); });
  const models = {
    cont({half,d,L,B,g,y0,dark,set}){ const two=d.cap>8000, ax=two?L*.17:-L*.33; set({ax,sw:two?14:13,fx:two?-L*.33:ax-13,fy:two?y0+22:y0,yb:y0,mast:true});
      if(two) box(g,mat('#eef0ea'),-L*.33,y0+11,0,14,22,B*.6);
      const l=[], rows=Math.floor((B-2)/2.55), tiers=d.cap>8000?8:d.cap>3000?6:5, bays=[]; for(let x=-L*.45;x<L*.42;x+=13.4) if(Math.abs(x-ax)>15&&Math.abs(x-(two?-L*.33:ax-13))>(two?15:12)) bays.push(x);
      for(const x of bays){ const n=x>L*.3?rows-4:x>L*.36?rows-6:rows, t=x>L*.33?tiers-2:tiers; for(let k=0;k<t;k++) for(let r=0;r<n;r++) l.push([x,y0+2.8+k*2.6,(r-(n-1)/2)*2.52]); for(const s of[1,-1]) box(g,dark,x+6.6,y0+4,s*(Math.min(B/2,half(x+6.6,.9))-1),.4,8,.5); }
      const f=stack(g,l,[12.2,2.5,2.4]); return { f, kind:'box' }; },
    tank({d,L,B,g,y0,white,dark,yel}){ const red=mat('#b5533f'), gr=mat('#c9cfcc'); for(const z of[-1.8,-.6,.6,1.8]) pipe(g,z>0?gr:red,-L*.33,L*.4,y0+2.2,z*1.3,.42+d.dwt/9e5); for(let i=0;i<16;i++) box(g,dark,-L*.33+i*L*.73/15,y0+1,0,.4,2,7);
      for(const z of[-2.4,-.8,.8,2.4]){ const p=cyl(g,gr,z*1.7,y0+2.4,0,.5,.5,B*.9,8); p.rotation.x=Math.PI/2; } for(const s of[1,-1]) box(g,yel,0,y0+1,s*B*.42,13,.5,2.4);
      cyl(g,white,7,y0+6,0,1,.8,12); box(g,yel,14,y0+12.5,0,16,.8,1); for(let i=0;i<6;i++) for(const s of[1,-1]){ cyl(g,white,-L*.28+i*L*.13,y0+2,s*B*.26,.35,.35,4,8); cyl(g,red,-L*.28+i*L*.13,y0+.8,s*B*.34,1.1,1.1,1.6,12); }
      if(d.id===10) for(let i=0;i<8;i++) for(const s of[1,-1]) box(g,gr,-L*.3+i*L*.09,y0+1.6,s*B*.2,3,2.4,2.4); return { f(){}, kind:'pipe' }; },
    lpg({L,B,g,y0,white,dark}){ const sh=mat('#c94a3a'), gr=mat('#d8dcd9'); for(let i=0;i<4;i++){ const m=box(g,sh,-L*.24+i*L*.175,y0+2.4,0,L*.155,4.8,B*.8); box(g,sh,m.position.x,y0+5.6,0,L*.14,1.8,B*.55); cyl(g,white,m.position.x,y0+8.6,0,2.2,2,5); } for(const z of[-2,0,2]) pipe(g,gr,-L*.32,L*.38,y0+7.6,z,.5); box(g,white,-L*.02,y0+9.5,B*.27,18,6,7); box(g,dark,-L*.02,y0+13,B*.27,18,.4,7.4); for(const z of[-1.5,1.5]){ const p=cyl(g,gr,4+z,y0+7.5,0,.6,.6,B*.94,8); p.rotation.x=Math.PI/2; } return { f(){}, kind:'pipe' }; },
    lng({L,B,g,y0,white,dark,set}){ const wm=mat('#eef1ee',{roughness:.45}), gr=mat('#c4cac7'), R=B*.42; for(let i=0;i<4;i++){ const x=-L*.215+i*L*.17; const s=new T.Mesh(new T.SphereGeometry(R,36,20,0,6.3,0,1.75),wm); s.position.set(x,y0+R*.28,0); g.add(s); cyl(g,wm,x,y0+R*.16,0,R*1.03,R*1.03,R*.5,36); cyl(g,white,x,y0+R*1.34,0,1.6,1.4,4); } pipe(g,gr,-L*.3,L*.38,y0+R*1.42,0,1); box(g,gr,L*.04,y0+R*1.36,3,L*.62,.4,2.4); box(g,white,L*.38,y0+4,0,14,8,B*.4); for(const z of[-3,-1,1,3]){ const p=cyl(g,gr,z*1.3+L*.04,y0+3,0,.7,.7,B*.95,8); p.rotation.x=Math.PI/2; } set({fl:9}); return { f(){}, kind:'pipe' }; },
    pctc({half,d,L,B,g,y0,set}){ const h=16, c=mat(d.col), w=mat('#eef0ea'); const sh=new T.Shape(); sh.moveTo(-L*.485,0); sh.lineTo(-L*.485,h); for (let i=0;i<6;i++) sh.lineTo(L*(.3+i*.02),h); sh.quadraticCurveTo(L*.455,h*.9,L*.465,0); for (let i=0;i<9;i++) sh.lineTo(L*(.46-i*.02),0); const ex=new T.ExtrudeGeometry(sh,{depth:B*.99,bevelEnabled:false,curveSegments:14}); { const p=ex.attributes.position; for (let i=0;i<p.count;i++){ const m=half(p.getX(i),1)-.25, z=p.getZ(i)-B*.495; p.setZ(i,B*.495+Math.sign(z)*Math.min(Math.abs(z),m)); } ex.computeVertexNormals(); } const m=new T.Mesh(ex,w); m.position.set(0,y0+.9,-B*.495); g.add(m); for(const s of[1,-1]) for(const y of[.35,.68]) box(g,c,-L*.08,y0+h*y,s*B*.5,L*.76,1.1,.12); for(let i=0;i<18;i++) box(g,mat('#d5d9d5'),-L*.44+i*L*.046,y0+h+1.7,(i%2?1:-1)*B*.3,2.4,1.8,2.4);
      const rp=box(g,mat('#6b7274'),-L*.47,y0+4,-B*.5,9,.8,30); rp.geometry=new T.BoxGeometry(1,1,1); rp.geometry.translate(0,0,-.5); set({ax:L*.36,sw:15,fl:1,yb:y0+h+.9,fx:-L*.3,fy:y0+h-3,boat:false,mast:false}); return { f(){}, kind:'car', ramp:rp, rx:-L*.47, ry:y0+4 }; },
    roro({d,L,B,g,y0,set}){ const w=mat('#eef0ea'), c=mat(d.col); box(g,w,L*.1,y0+5.5,0,L*.5,11,B*.98); for (const e of [1,-1]) box(g,c,L*.1,y0+7,e*B*.492,L*.5,1,.1); const l=[]; for(let k=0;k<7;k++) for(let i=0;i<4;i++) l.push([-L*.2-i*15,y0+2.9,(k-3)*3.4]); const f=stack(g,l,[13.4,3.4,2.5]); const rp=box(g,mat('#6b7274'),-L*.46,y0+1,-B*.48,8,.8,24); rp.geometry=new T.BoxGeometry(1,1,1); rp.geometry.translate(0,0,-.5); set({ax:L*.3,sw:22,fl:2,yb:y0+11,fx:L*.02,fy:y0+8,boat:false,mast:true}); return { f, kind:'car', truck:1, ramp:rp, rx:-L*.46, ry:y0+1 }; },
    live({L,B,g,y0,white,dark}){ const c=mat('#dfe5df'), h=3, n=[]; for(let k=0;k<5;k++){ box(g,c,L*.03,y0+1+k*h,0,L*.68,.4,B*.96); for(let i=0;i<26;i++) for(const s of[1,-1]) if(k<4) box(g,white,-L*.3+i*L*.0262,y0+2.6+k*h,s*B*.47,.3,h,.3); } for(let k=0;k<4;k++) for(let i=0;i<34;i++) for(const s of[1,-1]) n.push([-L*.3+i*L*.0197,y0+1.9+k*h,s*B*.4]); const m=new T.InstancedMesh(BOX,mat('#fff'),n.length), cc=['#5b3a22','#8a5a34','#e8e2d6','#2b2320']; n.forEach((p,i)=>{ m.setMatrixAt(i,M4.compose(P0.set(...p),Q0,new V3(1.9,1.2,.7))); m.setColorAt(i,col(cc[(i*7)%4])); }); m.frustumCulled=false; g.add(m); for(let i=0;i<6;i++) cyl(g,white,-L*.25+i*L*.11,y0+16,0,1.4,1.4,4,12); return { f:f=>{m.count=Math.round(n.length*clamp(f,0,1));}, kind:'live' }; },
    cruise({L,B,g,y0,set}){ const tx=winTex(1024,64,'#f5f6f3','#24506a',64,1,.7,.62), wm=mat('#fff',{map:tx}), lit=mat('#fff',{map:tx,emissive:'#ffcf85',emissiveIntensity:0,emissiveMap:winTex(1024,64,'#0d0d0d','#fff',64,1,.7,.62)}), n=9; S.lit2=lit; for(let k=0;k<n;k++){ const a=-L*(.46-k*.008), b=L*(.4-k*.021); box(g,lit,(a+b)/2,y0+1.7+k*3,0,b-a,3,B*(k<6?.98:.86)); }
      for(let i=0;i<9;i++) for(const s of[1,-1]){ const q=new T.Mesh(new T.CapsuleGeometry(1.4,6,5,10),mat('#f0641e')); q.rotation.z=1.57; q.position.set(-L*.28+i*L*.065,y0+8.4,s*(B*.49+1)); g.add(q); }
      const top=y0+n*3; box(g,mat('#b98a5a'),-L*.02,top+.4,0,L*.6,.5,B*.8); box(g,mat('#38b3c8',{roughness:.15}),L*.02,top+.8,0,16,.3,9); box(g,mat('#38b3c8',{roughness:.15}),-L*.12,top+.8,0,12,.3,9); for(let i=0;i<30;i++) box(g,mat(i%2?'#d23a26':'#f5f6f3'),-L*.2+i*3.2,top+.9,(i%3?1:-1)*B*.3,1.8,.5,.8); const sl=new T.Mesh(new T.TorusGeometry(6,.8,8,24,5),mat('#f2b632')); sl.position.set(-L*.24,top+6,0); g.add(sl);
      set({ax:L*.29,sw:16,fl:1,yb:y0+n*3-6,fx:-L*.32,fy:top-2,boat:false,mast:false}); return { f(){}, kind:'pax' }; },
    heavy({L,B,g,y0,white,dark,yel,set}){ set({ax:L*.39,sw:18,fl:6,fx:-L*.46,fy:y0-4,boat:false,mast:false}); for(const s of[1,-1]){ box(g,white,-L*.45,y0+8,s*B*.42,11,18,5); } 
      const q=new T.Group(); for(const x of[-18,18]) for(const z of[-14,14]){ cyl(q,yel,x,13,z,4.2,4.2,26,16); } for(const z of[-14,14]) box(q,mat('#c8482f'),0,3,z,58,6,9); box(q,mat('#dfe3df'),0,28,0,50,6,40); box(q,white,-14,35,10,16,9,14); for(let k=0;k<7;k++){ const r=(5-k*.6); for(const x of[-1,1]) for(const z of[-1,1]) box(q,mat('#c8482f'),6+x*r,34+k*6,z*r,.7,6.2,.7); box(q,mat('#c8482f'),6,37+k*6,0,r*2,.5,r*2); } box(q,yel,22,38,-12,22,1.2,1.2); q.position.set(-L*.08,y0+.6,0); g.add(q); return { f(f,p){ q.visible=f>.01; q.position.z=p>.35?-(1-f)*78:0; q.position.y=y0+.6+(p>.35&&f<1?Math.sin(f*3.14)*3:0); }, kind:'heavy' }; },
  };
  // şirket logoları: hem bacaya ve bordaya hem de düğmelere aynı yollarla çizilir (100x100). s: çizgi kalınlığı, yoksa dolgu
  const LOGO={ harf:null, yildiz:{d:'M50 6 L61 38 L95 38 L68 58 L78 91 L50 71 L22 91 L32 58 L5 38 L39 38 Z'}, capa:{s:9,d:'M50 27 V85 M30 42 H70 M16 60 Q20 84 50 86 Q80 84 84 60 M50 27 m-9 -9 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0'}, dalga:{s:10,d:'M8 34 q14 -18 28 0 t28 0 t28 0 M8 56 q14 -18 28 0 t28 0 t28 0 M8 78 q14 -18 28 0 t28 0 t28 0'}, dumen:{s:8,d:'M50 50 m-25 0 a25 25 0 1 0 50 0 a25 25 0 1 0 -50 0 M50 6 V94 M6 50 H94 M19 19 L81 81 M81 19 L19 81'}, pusula:{d:'M50 4 L61 39 L96 50 L61 61 L50 96 L39 61 L4 50 L39 39 Z'}, marti:{s:10,d:'M6 40 Q28 20 50 54 Q72 20 94 40 M26 72 Q38 60 50 78 Q62 60 74 72'}, serit:{d:'M8 18 H92 L80 36 H8 Z M8 42 H76 L64 60 H8 Z M8 66 H60 L48 84 H8 Z'} };
  function drawLogo(c,id,x,y,r,color,letter){ const l=LOGO[id]; c.save(); c.fillStyle=c.strokeStyle=color; if (!l){ c.font=`800 ${r*1.9}px "Barlow Condensed", "Arial Narrow", sans-serif`; c.textAlign='center'; c.textBaseline='middle'; c.fillText((letter||'Y')[0].toLocaleUpperCase('en-US'),x,y+r*.1); } else { c.translate(x-r,y-r); c.scale(r/50,r/50); const p=new Path2D(l.d); if (l.s){ c.lineWidth=l.s; c.lineCap=c.lineJoin='round'; c.stroke(p); } else c.fill(p); } c.restore(); }
  // güverte sacı: levha dikişleri, aşınma ve su lekeleri
  const dekTex=()=>{ if (dekTex.t) return dekTex.t; const t=dekTex.t=canvasTex(256,256,(c,w,h)=>{ c.fillStyle='#e9e9e9'; c.fillRect(0,0,w,h); for (let i=0;i<160;i++){ const x=Math.random()*w,y=Math.random()*h,r=6+Math.random()*26,g=c.createRadialGradient(x,y,0,x,y,r), d=Math.random()<.6; g.addColorStop(0,d?'rgba(70,60,55,.14)':'rgba(255,255,255,.2)'); g.addColorStop(1,'rgba(0,0,0,0)'); c.fillStyle=g; c.fillRect(0,0,w,h); } c.fillStyle='rgba(0,0,0,.28)'; for (let i=0;i<256;i+=64){ c.fillRect(0,i,w,1.5); for (let j=(i/64%2)*64;j<256;j+=128) c.fillRect(j,i,1.5,64); } }); t.wrapS=t.wrapT=T.RepeatWrapping; t.anisotropy=8; t.userData={kal:1}; return t; };
  function makeShip(cls, company, name, dz, sk){
    const d=dz?dzSpec(cls,dz):SHIPS[cls], L=d.loa, B=d.beam, Tm=d.draft, D=d.D||Tm*1.42, g=new T.Group(), topC=sk?.h||d.col, rust=clamp(sk?.r??.15,0,1), M3=d.m, N=64, M=14;
    // gövde: enkesitleri boyuna diz
    const half=(x,v)=>{ const a=x/(L/2); let b=1;
      if (a>.62){ const t=(a-.62)/.38, ex=lerp(1.7,3.4,v); b=Math.pow(Math.max(0,1-Math.pow(t,ex)),lerp(.9,.62,v)); }
      if (a<-.6){ const t=(-a-.6)/.4; b=lerp(1-Math.pow(t,1.5)*.97, 1-t*t*.14, Math.pow(clamp(v*1.15,0,1),1.6)); }
      const bil=v<.14?Math.sqrt(1-Math.pow(1-v/.14,2))*.12+.88:1; return B/2*b*(v===0?.86*bil:bil); };
    const rake=(x,v)=>{ const a=x/(L/2); return a>.62? x+(a-.62)/.38*(v-.5)*L*.035 : a<-.85 ? x-(v-.6)*L*.012*((-a-.85)/.15) : x; };
    const pos=[],uv=[],ix=[];
    for (const s of [1,-1]) for (let i=0;i<=N;i++){ const u=i/N, x=-L/2+L*(u<.8?u:.8+(1-Math.pow(1-(u-.8)/.2,1.6))*.2);
      for (let j=0;j<=M;j++){ const v=j/M; let y=v*D; const a=x/(L/2); if (a<-.72) y=lerp(Math.min(D*.52,(-a-.72)/.28*D*.55),D,v); if (a>.8) y+=v*v*(a-.8)*12; pos.push(rake(x,v),y,s*half(x,Math.max(v,a<-.72?y/D:0))); uv.push(u,j<4&&a<-.55?Math.min(y/D,Tm/D*.9):y/D); } }
    const st=(N+1)*(M+1);
    for (const k of [0,1]) for (let i=0;i<N;i++) for (let j=0;j<M;j++){ const a=k*st+i*(M+1)+j,b=a+1,c=a+M+1,e=c+1; k? ix.push(a,b,c,b,e,c) : ix.push(a,c,b,b,c,e); }
    // ayna kıç ve güverte
    for (let j=0;j<M;j++){ const a=j,b=j+1,c=st+j,e=c+1; ix.push(a,b,c,b,e,c); }
    const hg=new T.BufferGeometry(); hg.setAttribute('position',new T.Float32BufferAttribute(pos,3)); hg.setAttribute('uv',new T.Float32BufferAttribute(uv,2)); hg.setIndex(ix); hg.computeVertexNormals();
    const wl=Tm/D;
    const ht=canvasTex(2048,512,(c,w,h)=>{ c.scale(2,2); w=1024; h=256; c.fillStyle=topC; c.fillRect(0,0,w,h); c.fillStyle='#93291f'; c.fillRect(0,h*(1-wl),w,h*wl); c.fillStyle='#e9ece9'; c.fillRect(0,h*(1-wl)-3,w,3);
      // sac dikişleri, usturmaça izleri, bakımsızlık arttıkça çoğalan pas akıntıları
      // levha levha ton farkı, kaynak dikişleri, tuz ve dalga izleri
      for(let y=0;y<h;y+=22) for(let x=(y/22%2)*24-24;x<w;x+=48){ c.globalAlpha=.05*Math.random(); c.fillStyle=Math.random()<.5?'#000':'#fff'; c.fillRect(x,y,48,22); } c.globalAlpha=.16; c.fillStyle='#000'; for(let y=0;y<h;y+=22){ c.fillRect(0,y,w,.7); for(let x=(y/22%2)*24;x<w;x+=48) c.fillRect(x,y,.7,22); } c.globalAlpha=.1; c.fillStyle='#fff'; for(let i=0;i<240;i++) c.fillRect(Math.random()*w,h*(1-wl)-14+Math.random()*14,3+Math.random()*16,.8);
      c.globalAlpha=.16; for(let i=0;i<120+rust*420;i++){ c.fillStyle=Math.random()<.6?'#6b3a1e':'#000'; const x=Math.random()*w,y=Math.random()*h; c.fillRect(x,y,1+Math.random()*2,6+Math.random()*26); }
      for(let i=0;i<rust*46;i++){ const x=Math.random()*w, y=Math.random()*h*(1-wl)*.7, n=h*(.12+Math.random()*.4*rust+.08), b=3+Math.random()*9, q=c.createLinearGradient(0,y,0,y+n); q.addColorStop(0,'#8a4316'); q.addColorStop(1,'rgba(120,60,20,0)'); c.globalAlpha=.35+rust*.4; c.fillStyle=q; c.fillRect(x,y,b,n); c.globalAlpha=.3+rust*.35; c.fillStyle='#7a3b14'; c.beginPath(); c.ellipse(x+b/2,y,b*1.3,3+rust*5,0,0,7); c.fill(); }
      c.globalAlpha=.1+rust*.3; c.fillStyle='#4a5a35'; for(let i=0;i<150;i++) c.fillRect(Math.random()*w,h*(1-wl)-2+Math.random()*8,4+Math.random()*20,2+Math.random()*5);
      // demir locası ve frengi deliklerinden inen akıntılar, su kesiminde yosun kuşağı, çürük boyanın altından çıkan astar
      const ak=(x,y,b,n,al,r1)=>{ const q=c.createLinearGradient(0,y,0,y+n); q.addColorStop(0,r1); q.addColorStop(1,'rgba(110,62,28,0)'); c.globalAlpha=al; c.fillStyle=q; c.beginPath(); c.moveTo(x-b/2,y); c.lineTo(x+b/2,y); c.lineTo(x+b*.18,y+n); c.lineTo(x-b*.18,y+n); c.fill(); }, ust=h*(1-wl);
      ak(w*.935,ust*.42,9,ust*.5,.3+rust*.55,'#7a3f1a'); ak(w*.942,ust*.44,4,ust*.42,.3+rust*.6,'#9a5522'); for(let i=0;i<22;i++){ const x=w*(.06+i*.04); ak(x,1,3+rust*4,ust*(.35+.5*Math.random()),.16+rust*.5,i%3?'#3a2a20':'#7a3f1a'); }
      { const q=c.createLinearGradient(0,ust,0,ust+h*.1); q.addColorStop(0,'#3d4a2c'); q.addColorStop(1,'rgba(61,74,44,0)'); c.globalAlpha=.3+rust*.5; c.fillStyle=q; c.fillRect(0,ust,w,h*.1); }
      for(let i=0;i<rust*30;i++){ const x=Math.random()*w, y=ust*(.1+Math.random()*.85), r0=2+Math.random()*7*rust; for(let j=0;j<7;j++){ c.globalAlpha=.5; c.fillStyle=j%3?'#8a4a22':'#a9512f'; c.beginPath(); c.ellipse(x+(Math.random()-.5)*r0*2.4,y+(Math.random()-.5)*r0,r0*(.3+Math.random()*.6),r0*(.2+Math.random()*.4),0,0,7); c.fill(); } }
      // posta aralarında içeri çökük saclar, tuz ve güneşle solan boya, usturmaça sürtünmeleri
      for(let i=0;i<92;i++){ const x=i*w/92, b=w/92, k=.35+.65*Math.abs(Math.sin(i*2.7)), q=c.createLinearGradient(x,0,x+b,0); q.addColorStop(0,'rgba(255,255,255,.55)'); q.addColorStop(.3,'rgba(0,0,0,.5)'); q.addColorStop(.75,'rgba(255,255,255,.3)'); q.addColorStop(1,'rgba(0,0,0,.35)'); c.globalAlpha=(.09+rust*.1)*k; c.fillStyle=q; c.fillRect(x,0,b,h); }
      { const q=c.createLinearGradient(0,ust*.45,0,ust); q.addColorStop(0,'rgba(226,232,228,0)'); q.addColorStop(1,'#dfe6e2'); c.globalAlpha=.13+rust*.12; c.fillStyle=q; c.fillRect(0,ust*.45,w,ust*.55); } for(let i=0;i<26;i++){ const x=w*(.12+.74*Math.random()), y=ust*(.12+.7*Math.random()), n=14+Math.random()*46; c.globalAlpha=.1+Math.random()*.16; c.strokeStyle=i%3?'#d9dfdb':'#14181a'; c.lineWidth=.6+Math.random()*1.6; for(let j=0;j<4;j++){ c.beginPath(); c.moveTo(x+Math.random()*6,y+j*1.7); c.lineTo(x+n+Math.random()*9,y+j*1.7+Math.random()*2-1); c.stroke(); } }
      if(rust<.25){ c.globalAlpha=.1; c.fillStyle='#fff'; c.fillRect(0,h*(1-wl)*.12,w,5); } });
    g.add(new T.Mesh(hg,mat('#fff',{map:ht,roughness:.55,side:T.DoubleSide})));
    const dp=[],di=[],du=[]; for (let i=0;i<=N;i++){ const a=(i*(M+1)+M)*3, b=(st+i*(M+1)+M)*3; for (const q of [a,b]){ const t=clamp(.9/Math.max(.3,pos[q+1]-pos[q-2]),0,1), z=lerp(pos[q+2],pos[q-1],t); dp.push(Math.min(lerp(pos[q],pos[q-3],t),L*.4+(lerp(pos[q],pos[q-3],t)-L*.4)*.997),pos[q+1]-.9,z-Math.sign(z)*Math.min(.12,Math.abs(z))); } du.push(pos[a]/16,pos[a+2]/16,pos[b]/16,pos[b+2]/16); if(i<N){const k=i*2;di.push(k,k+2,k+1,k+1,k+2,k+3);} }
    const dg=new T.BufferGeometry(); dg.setAttribute('position',new T.Float32BufferAttribute(dp,3)); dg.setAttribute('uv',new T.Float32BufferAttribute(du,2)); dg.setIndex(di); dg.computeVertexNormals();
    const deckM=mat('#8d4535',{side:T.DoubleSide,roughness:.85,map:dekTex()}); g.add(new T.Mesh(dg,deckM));
    if({tank:1,lpg:1,lng:1}[M3]) deckM.color.set('#8a4334'); if({cruise:1,reefer:1}[M3]) deckM.color.set(M3==='cruise'?'#b98a5a':'#5f7f72'); if(M3==='heavy'||M3==='roro') deckM.color.set('#4d6a5c');
    const bulb=new T.Mesh(new T.SphereGeometry(1,20,14),mat('#93291f')); bulb.scale.set(L*.035,Tm*.3,B*.11); bulb.position.set(L*.487,Tm*.33,0); g.add(bulb);
    { const pr=new T.Group(), R0=Math.min(Tm*.3,5.2), br=mat('#c99a45',{metalness:.75,roughness:.3}); pr.position.set(-L*.455,R0*1.08,0); const hb=new T.Mesh(new T.SphereGeometry(R0*.2,14,10),br); hb.scale.x=1.7; pr.add(hb);
      for(let i=0;i<5;i++){ const q=new T.Group(), b=new T.Mesh(new T.SphereGeometry(1,14,8),br); b.scale.set(R0*.06,R0*.46,R0*.27); b.position.y=R0*.54; b.rotation.y=.62; q.add(b); q.rotation.x=i*1.2566; pr.add(q); } g.add(pr); S.prop=pr;
      const sh=cyl(g,mat('#6b2219'),-L*.42,R0*1.08,0,R0*.2,R0*.2,L*.07,10); sh.rotation.z=1.5708; const ru=new T.Group(); ru.position.set(-L*.476,0,0); box(ru,mat('#93291f'),-R0*.42,R0*1.2,0,R0*1.15,R0*2.1,R0*.16); g.add(ru); S.rud=ru; }
    // korkuluk
    // parampet: teknenin üst kenar noktalarından örülür, iki borda pruvada birleşir. Dışı tekne boyası, içi açık gri, üstünde küpeşte
    const PB=(()=>{ let i=0; while (pos[(i*(M+1)+M)*3]<L*.415) i++; return i; })();
    { const U=[]; const nok=(k,i)=>{ const a=(k*st+i*(M+1)+M)*3, b=a-3, s=k?-1:1, h=1.5*Math.min(1,.12+(i-PB)/2.4), dy=Math.max(.3,pos[a+1]-pos[b+1]), kx=(pos[a]-pos[b])/dy, kz=(pos[a+2]-pos[b+2])/dy; return [[pos[a],pos[a+1]-.05,pos[a+2]],[pos[a]+clamp(kx,-.5,.5)*h,pos[a+1]+h,pos[a+2]+clamp(kz,-.5,.5)*h]]; };
      for (let i=PB;i<=N;i++) U.push(nok(0,i)); for (let i=N-1;i>=PB;i--) U.push(nok(1,i));
      const n=U.length, ic=(q,e)=>{ const l=Math.hypot(q[0]-L*.4,q[2]*2)||1; return [q[0]-(q[0]-L*.4)/l*e,q[1],q[2]-q[2]*2/l*e]; }, sac=(F,m)=>{ const p=[],x=[]; for (let i=0;i<n;i++) for (const q of F(U[i])) p.push(...q); for (let i=0;i<n-1;i++){ const a=i*2; x.push(a,a+2,a+1,a+1,a+2,a+3); } const q=new T.BufferGeometry(); q.setAttribute('position',new T.Float32BufferAttribute(p,3)); q.setIndex(x); q.computeVertexNormals(); g.add(new T.Mesh(q,m)); };
      sac(u=>u,mat(topC,{roughness:.55,side:T.DoubleSide})); sac(u=>[ic(u[1],.22),ic(u[0],.22)],mat('#c9cfca',{side:T.DoubleSide})); sac(u=>[ic(u[1],-.1).map((v,i)=>i===1?v+.06:v),ic(u[1],.34).map((v,i)=>i===1?v+.06:v)],mat('#e6e9e5',{side:T.DoubleSide})); }
    const rp=[]; for (let i=0;i<PB;i++) for (const o of [0,st]) for (const h of [.1,.7,1.2]){ const a=(o+i*(M+1)+M)*3,b=(o+(i+1)*(M+1)+M)*3; rp.push(pos[a],pos[a+1]+h,pos[a+2],pos[b],pos[b+1]+h,pos[b+2]); }
    const rg=new T.BufferGeometry(); rg.setAttribute('position',new T.Float32BufferAttribute(rp,3)); g.add(new T.LineSegments(rg,new T.LineBasicMaterial({color:'#dfe5e2',transparent:true,opacity:.55})));
    // ambarlar
    const white=mat('#eef0ea'), cov=mat('#a34a35'), coam=mat('#8b3f30'), dark=mat('#23282b'), yel=mat('#e2a522'), y0=D-.9;
    let ax=-L*.4, sw=Math.min(16,L*.06), fl={mpp:4,heavy:6,reefer:5,cont:cls>8?10:7,tank:cls===10?5:6,lpg:6,lng:7,live:5,pctc:1,roro:2,cruise:1}[M3]||(cls===4?3:cls===3?6:5), yb=y0, fx=null, fy=y0, boat=true, mastF=true, camX=null;
    const hatch=['bulk','mpp','reefer'].includes(M3), xs=-L*.31, xe=L*.41, step=(xe-xs)/(d.holds||1), covers=[], piles=[], cranes=[]; let load=null; const zone=[-L*.32,L*.42];
    if(!hatch) load=models[M3]({half,d,L,B,Tm,D,g,y0,white,dark,yel,step,set:o=>{ if('ax' in o)ax=o.ax; if('sw' in o)sw=o.sw; if('fl' in o)fl=o.fl; if('yb' in o)yb=o.yb; if('fx' in o)fx=o.fx; if('fy' in o)fy=o.fy; if('boat' in o)boat=o.boat; if('mast' in o)mastF=o.mast; }});
    if(hatch) for (let i=0;i<d.holds;i++){ const x=xs+step*(i+.5), hl=step*(d.gear?.66:.76), hb=B*.56;
      for (const s of [1,-1]){ box(g,coam,x,y0+1.1,s*hb/2,hl,2.2,.5); box(g,coam,x+s*hl/2,y0+1.1,0,.5,2.2,hb); }
      box(g,dark,x,y0+.15,0,hl,.2,hb);
      const cv=[]; for (const s of [1,-1]){ const c=box(g,cov,x+s*hl/4,y0+2.6,0,hl/2-.25,.9,hb+1); c.userData={x0:x+s*hl/4,x1:x+s*(hl*.73),s}; cv.push(c); for(let r=0;r<3;r++){ const q=box(c,coam,-.3+r*.3,.55,0,.04,.25,1); } } covers.push(cv);
      const pl=new T.Mesh(new T.ConeGeometry(1,1,24),mat('#8d3b20',{roughness:1})); pl.scale.set(hl*.52,.01,hb*.52); pl.position.set(x,y0+.3,0); pl.visible=false; g.add(pl); piles.push(pl);
      if (d.gear&&i<d.holds-1){ const cx=xs+step*(i+1), cr=new T.Group(); cr.position.set(cx,y0,0); cyl(cr,white,0,6.5,0,1.7,1.5,13); box(cr,yel,0,14.6,0,3.6,4,3.6); box(cr,dark,1.7,15,1,.3,1.4,1.2);
        const jib=new T.Group(); jib.position.set(1.6,13.4,0); for (const z of [-.8,.8]) box(jib,yel,step*.42,0,z,step*.84,.6,.35); for(let k=0;k<6;k++) box(jib,yel,step*.84*(k+.5)/6,0,0,.3,.3,1.6); jib.rotation.z=.05; cr.add(jib); cr.userData.jib=jib; g.add(cr); cranes.push(cr); } }
    // yaşam mahalli
    const lit=yasM(); S.lit=lit; const az=Kalite.lv==='dusuk', kn=az?2:4, kw=i=>B*(i<2||M3==='cont'?.86:.62)-(i>3?2:0), kl=i=>sw-(i>3?1.5:0)-(i>1?.7:0), by=yb+1.6+fl*3.1, K=[], ds=[], Bw=B*.55; S.kat={w:kw,l:kl};
    // katlar öne hizalı, üst katlar arkadan çekik; her katın üstünde yeşil boyalı, kenarı beyaz çıkma güverte
    for (let i=0;i<fl;i++) K.push({x:ax+(sw-kl(i))/2,y:yb+.1+i*3.1,z:0,w:kl(i),h:3.1,d:kw(i),r:i?1.5:1.1,n:kn,cw:i<2?2.6:2.4,o:i*3});
    // köprüüstü: altı düz, camları dışa eğik, ön yüzü hafif kavisli
    K.push({x:ax+1,y:by-1.5,z:0,w:sw-2,h:1.35,d:Bw,r:1.8,n:kn,row:2},{x:ax+1,y:by-.15,z:0,w:sw-2,h:1.85,d:Bw,r:1.8,n:kn,row:1,cw:1.9,e:[.75,.25,.4]},{x:ax+1.15,y:by+1.7,z:0,w:sw-.2,h:.35,d:Bw+1.5,r:2.1,n:kn,row:2,alt:1});
    // kanatlar: uçları yuvarlak, altı içe toplanan açık güverte
    for (const s of [1,-1]) K.push({x:ax+sw*.22,y:by-1.25,z:s*(Bw/2+B*.51)/2,w:3.4,h:.75,d:B*.51-Bw/2+.6,r:.9,n:kn,row:2,alt:1,e:[.6,.6,.25]},{x:ax+sw*.22,y:by-.5,z:s*(Bw/2+B*.51)/2,w:4.6,h:.2,d:B*.51-Bw/2+1,r:1.2,n:kn,row:2});
    g.add(new T.Mesh(kapG(K),lit)); for (const s of [1,-1]){ const zz=s*(Bw/2+B*.51)/2, dd=B*.51-Bw/2; for (const e of [1,-1]) box(g,white,ax+sw*.22+e*2.3,by+.25,zz,.12,1.1,dd-.8); const m=new T.Mesh(kapG([{x:ax+sw*.22,y:by-.3,z:s*B*.51,w:4.6,h:1.15,d:1,r:.45,n:2,row:2}]),white); g.add(m); box(g,dark,ax+sw*.22,by+1.15,s*B*.51,4,.5,.08); }
    { const gv=mat('#5b7a68',{roughness:.9}); for (let i=1;i<=fl;i++){ if (i<fl) ds.push({x:ax-(i>3?.9:.6),y:yb+.02+i*3.1,z:0,w:sw+(i>3?.6:1.8),h:.2,d:kw(i)+2.6,r:1.6,n:kn,row:2,alt:1}); const w=kw(Math.min(i,fl-1)); if (i<fl) g.add(new T.Mesh(kapG([{x:ax-(i>3?.9:.6),y:yb+.22+i*3.1,z:0,w:sw+(i>3?.6:1.8)-.5,h:.03,d:w+2.1,r:1.4,n:kn,row:2}]),gv)); } if (fl>2&&M3!=='cruise') g.add(new T.Mesh(kapG(ds),white)); g.add(new T.Mesh(kapG([{x:ax+1.15,y:by+2.05,z:0,w:sw-.9,h:.03,d:Bw+.8,r:1.8,n:kn,row:2}]),gv)); }
    const mast=new T.Group(); mast.position.set(ax+1,by+2,0); cyl(mast,white,0,4,0,.6,.35,8); const rad=box(mast,white,0,6,0,.5,.6,6); box(mast,white,0,7.6,0,.3,.3,5); g.add(mast);
    const fun=new T.Group(); fun.position.set(fx??ax-sw*.9,fy,0); if(M3==='cruise'||M3==='pctc')fun.scale.setScalar(.8); fun.add(new T.Mesh(kapG([{x:0,y:0,z:0,w:sw*.7,h:11.6,d:B*.4,r:1.6,n:kn,row:2,e:[-.5,0,-.3]}]),white)); const ft=canvasTex(256,256,(c,w,h)=>{c.fillStyle=sk?.f||'#d23a26';c.fillRect(0,0,w,h);c.fillStyle='#16191b';c.fillRect(0,0,w,40);c.fillStyle='#fff';c.beginPath();c.arc(w/2,h/2+18,78,0,7);c.fill();drawLogo(c,sk?.l,w/2,h/2+18,52,sk?.f&&sk.f!=='#e9ece9'?sk.f:'#164a7a',company);});
    fun.add(new T.Mesh(kapG([{x:-.3,y:11.4,z:0,w:sw*.54,h:9.2,d:B*.22,r:Math.min(sw*.2,B*.1),n:kn+1,yuz:1,e:[-.9,.1,-.25]}]),mat('#fff',{map:ft,roughness:.5}))); for(const z of[-1.4,0,1.4]) cyl(fun,dark,-.5,21.4,z,.55,.55,2.4,8); g.add(fun);
    const lb=new T.Mesh(new T.CapsuleGeometry(1.5,6,6,12),mat('#f0641e',{roughness:.4})); lb.rotation.z=1.15; lb.position.set(-L*.475,y0+6,0); if(boat){ g.add(lb); box(g,white,-L*.47,y0+3,1.8,8,.4,.4); box(g,white,-L*.47,y0+3,-1.8,8,.4,.4); }
    // baş kasara, ırgat, pruva direği
    const fc=L*.455; if(mastF) cyl(g,white,L*.44,y0+7,0,.5,.3,13,8); for (const s of [1,-1]) { const w=cyl(g,dark,fc,y0+2.1,s*3,1.2,1.2,3,12); w.rotation.x=1.57; }
    // bordada şirket adı, başta gemi adı
    const nm=canvasTex(1024,128,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle=M3==='cruise'||M3==='reefer'?'#164a7a':'#fff';c.font='800 104px "Barlow Condensed", "Arial Narrow", sans-serif';c.textAlign='center';c.textBaseline='middle';const t=(company||'').toLocaleUpperCase('en-US'), lg=sk?.l&&sk.l!=='harf'?120:0, tw=Math.min(w-20-lg,c.measureText(t).width);c.fillText(t,w/2+lg/2,h/2+6,w-20-lg);if(lg)drawLogo(c,sk.l,w/2-tw/2-12,h/2,50,c.fillStyle);});
    const nmM=new T.MeshStandardMaterial({map:nm,transparent:true,roughness:.6,polygonOffset:true,polygonOffsetFactor:-4}); const nh=clamp((D-Tm)*1.05,2,9);
    for (const s of [1,-1]) { const p=new T.Mesh(new T.PlaneGeometry(nh*8,nh),nmM); p.position.set(-L*.02,Tm+(D-Tm)*.5,s*(B/2+.12)); if(s<0)p.rotation.y=Math.PI; g.add(p); }
    // çapa, su çekimi rakamları ve yükleme markası
    { const hx=(x,y)=>half(x,y/D), dk=canvasTex(64,256,(c,w,h)=>{ c.clearRect(0,0,w,h); c.fillStyle='#fff'; c.font='700 34px "Barlow Condensed", "Arial Narrow", sans-serif'; c.textAlign='center'; for (let i=0;i<6;i++) c.fillText(String(Math.round(Tm)+2-i),w/2,36+i*42); }), pm=canvasTex(128,128,(c,w,h)=>{ c.clearRect(0,0,w,h); c.strokeStyle=c.fillStyle='#fff'; c.lineWidth=7; c.beginPath(); c.arc(42,64,30,0,7); c.stroke(); c.fillRect(2,60,80,8); c.fillRect(98,26,6,76); for (const y of [26,44,60,78,96]) c.fillRect(98,y,24,6); }), M=t=>new T.MeshStandardMaterial({map:t,transparent:true,roughness:.6,polygonOffset:true,polygonOffsetFactor:-4}), dm=M(dk), lm=M(pm), an=mat('#4a4f50',{roughness:.72}), lc=mat(topC,{roughness:.6}), kara=mat('#0b0f11',{roughness:1}), u=clamp((D-Tm)*.3,.7,2.4), rf=6*u*.55;
      const put=(m,x,y,w,h,s,o=.14)=>{ const q=new T.Mesh(new T.PlaneGeometry(w,h),m), z=hx(x,y), sl=Math.atan2(hx(x+2,y)-hx(x-2,y),4); q.position.set(rake(x,y/D),y,s*(z+o)); q.rotation.order='YXZ'; q.rotation.y=s>0?-sl:Math.PI+sl; g.add(q); };
      for (const s of [1,-1]) { put(dm,L*.4,Tm-rf*.1,rf*.25,rf,s,.3); put(dm,-L*.3,Tm-rf*.1,rf*.25,rf,s,.2); put(lm,L*.09,Tm,u*2.2,u*2.2,s);
        const ax2=L*.435, ay=Tm+(D-Tm)*.62, z=hx(ax2,ay), sl=Math.atan2(hx(ax2+2,ay)-hx(ax2-2,ay),4), A=new T.Group(), k=u*.62, tl=Math.atan2(hx(ax2,ay+1.5)-hx(ax2,ay-1.5),3);
        // çapa: loça ağzı, içeri çekilmiş kol, taç ve yukarı bakan iki tırnak
        const lo=new T.Mesh(new T.TorusGeometry(k*.62,k*.17,8,16),lc); lo.position.set(0,k*1.05,0); lo.scale.y=1.25; A.add(lo); const ag=new T.Mesh(new T.CircleGeometry(k*.6,16),kara); ag.position.set(0,k*1.05,s*.04); ag.scale.y=1.25; if (s<0) ag.rotation.y=Math.PI; A.add(ag);
        cyl(A,an,0,k*.2,s*.12,k*.13,k*.17,k*2.1,8); { const c=new T.Mesh(new T.CapsuleGeometry(k*.24,k*.95,4,10),an); c.rotation.z=1.5708; c.position.set(0,-k*.85,s*.16); A.add(c); } for (const e of [1,-1]){ const t=new T.Mesh(new T.ConeGeometry(k*.3,k*1.35,8),an); t.scale.z=.42; t.position.set(e*k*.72,-k*.22,s*.24); t.rotation.z=-e*.2; A.add(t); }
        A.position.set(rake(ax2,ay/D),ay,s*(z+.1)); A.rotation.order='YXZ'; A.rotation.y=s>0?-sl:sl; A.rotation.x=s*tl; g.add(A); if (s>0) S.cap=A; }
    }
    // güverte donanımı: babalar, halat ırgatları, havalandırma, uydu küresi, kumanya vinci, borda iskelesi, yürüme yolu
    { const u=clamp(L/190,.55,1.5), gr=mat('#5f6f68'), sk2=mat('#c9cfca'); for (const [x,w2] of [[L*.41,.32],[L*.37,.38],[-L*.465,.36],[-L*.44,.4]]) for (const s of [1,-1]) for (const e of [-.7,.7]) cyl(g,dark,x+e*u,y0+.9,s*B*w2,.34*u,.42*u,1.5,8);
      for (const x of [L*.425,-L*.455]) for (const s of [1,-1]){ const w=cyl(g,gr,x,y0+1.2,s*B*.17,.75*u,.75*u,2.6*u,12); w.rotation.x=1.57; box(g,sk2,x,y0+.7,s*B*.17,2.6*u,.5,3.4*u); box(g,yel,x+1.5*u,y0+1.4,s*B*.17,.8*u,1.3*u,.9*u); }
      const dome=(x,y,z,r)=>{ const q=new T.Mesh(new T.SphereGeometry(r,14,10),white); q.position.set(x,y+r*.9,z); g.add(q); cyl(g,white,x,y,z,r*.35,r*.5,r,8); }; dome(ax-1,by+3,B*.17,1.25*u); dome(ax-1,by+3,-B*.17,.85*u);
      if (hatch) for (let i=0;i<=d.holds;i++) for (const s of [1,-1]){ const x=xs+step*i; if (d.gear&&i&&i<d.holds) { cyl(g,gr,x,y0+1.5,s*B*.36,.55*u,.55*u,3,10); const m=cyl(g,gr,x,y0+3.3,s*B*.36,.95*u,.95*u,.8,10); m.scale.y=1; } else box(g,gr,x,y0+1.3,s*B*.2,2.2*u,2.6,2.8*u); }
      if (hatch||M3==='tank'){ for (const s of [1,-1]) box(g,mat('#7f8a4e',{roughness:.95}),L*.05,y0+.12,s*B*.42,L*.7,.1,1.5*u); }
      if (boat){ const px=ax-sw*.2; cyl(g,white,px,yb+7,-B*.36,.45,.55,8,8); const j=box(g,yel,px-3,yb+11,-B*.42,8,.6,.6); j.rotation.z=-.35; }
      if (!['cruise','pctc','roro'].includes(M3)){ const q=box(g,sk2,ax>L*.2?ax-sw*.5-9*u:ax+sw*.9,y0+.4,B*.49,14*u,.35,1.1); q.rotation.z=.06; }
      for (const s of [1,-1]) for (let i=0;i<4;i++){ const r=new T.Mesh(new T.TorusGeometry(.62,.2,8,16),mat('#f0641e')); r.position.set(L*(-.28+i*.2),y0+1,s*(half(L*(-.28+i*.2),1)-.15)); g.add(r); } }
    const pt=new T.PointLight('#ffd9a0',0,120,1.6); pt.position.set(ax+16,by+3,0); g.add(pt);
    const lights=[]; for (const [c,x,y,z] of [['#ff3b30',ax+3,by,-B*.52],['#33d17a',ax+3,by,B*.52],['#ffffff',L*.44,y0+14,0],['#ffffff',ax+1,by+10,0]]){ const m=new T.Mesh(new T.SphereGeometry(.6,8,8),new T.MeshBasicMaterial({color:c})); m.position.set(x,y,z); g.add(m); lights.push(m); }
    X.det?.({g,L,B,D,Tm,y0,ax,sw,fl,yb,by,M3,d,hatch,hatchStep:step,xs,xe,fx:fx??ax-sw*.9,fy,half,rake,white,dark,yel,cov,coam,covers,cranes,mast,fun,boat,mastF,cls});
    bake(S.prop); cranes.forEach(c=>{ bake(c.userData.jib); bake(c,[c.userData.jib]); }); covers.flat().forEach(c=>bake(c));
    if (!['heavy','pctc','roro'].includes(M3)) bake(g,[...covers.flat(),...piles,...cranes,S.prop,S.rud,mast]);
    Object.assign(S,{cap:S.cap,load,hatch,zone,holdX:hatch?Array.from({length:d.holds},(_,i)=>xs+step*(i+.5)):null,d,L,B,Tm,D,rad,covers,piles,cranes,pt,lights,by,ax,g});
    return g;
  }

  /* ---------- Liman ---------- */
  let port, loaders=[], sets={}, FX={}, vk=null;
  function makePort(){
    const asf=(a,b)=>{ const t=canvasTex(512,512,(c,w,h)=>{ c.fillStyle='#c4c6c4'; c.fillRect(0,0,w,h); for (let i=0;i<5000;i++){ c.fillStyle=Math.random()<.5?'rgba(0,0,0,.07)':'rgba(255,255,255,.09)'; c.fillRect(Math.random()*w,Math.random()*h,2,2); } for (let i=0;i<34;i++){ const x=Math.random()*w,y=Math.random()*h,r=10+Math.random()*50,g=c.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,`rgba(20,20,20,${.05+Math.random()*.16})`); g.addColorStop(1,'rgba(0,0,0,0)'); c.fillStyle=g; c.fillRect(0,0,w,h); } c.strokeStyle='rgba(20,20,20,.35)'; for (let i=0;i<9;i++){ c.beginPath(); let x=Math.random()*w,y=Math.random()*h; c.moveTo(x,y); for (let k=0;k<8;k++) c.lineTo(x+=Math.random()*46-23,y+=Math.random()*40); c.stroke(); } c.strokeStyle='rgba(15,15,15,.12)'; c.lineWidth=9; for (let i=0;i<5;i++){ const y=Math.random()*h; c.beginPath(); c.moveTo(0,y); c.bezierCurveTo(w*.3,y+20,w*.6,y-20,w,y); c.stroke(); } }); t.wrapS=t.wrapT=T.RepeatWrapping; t.repeat.set(a,b); t.anisotropy=8; return t; }, g=new T.Group(), con=mat('#b4b6b0',{roughness:.95,map:asf(44,4)}), asp=mat('#7d8381',{roughness:1,map:asf(40,3)}), yel=mat('#e2a522'), blu=mat('#2f6f8f'), sil=mat('#dcd9cd');
    box(g,con,0,-3,-60,900,14,80); box(g,asp,0,4.1,-62,880,.3,60); for(let i=-20;i<21;i++) box(g,mat('#1f2224'),i*21,1,-19.5,3,7,1.2); bake(g);
    for (const x of [-60,45]){ const l=new T.Group(); l.position.set(x,4,-32); g.add(l); loaders.push(l); }
    const G0=g, set=(k,f)=>{ const q=new T.Group(); f(q); bake(q); G0.add(q); sets[k]=q; };
    set('bulk',g=>{
    for (let i=0;i<9;i++){ const a=cyl(g,sil,-260+i*24,24,-118,11,11,40,20); const b=new T.Mesh(new T.ConeGeometry(11.4,6,20),sil); b.position.set(-260+i*24,47,-118); g.add(b); }
    box(g,yel,-164,51,-118,216,3,4); box(g,mat('#8b9596'),-50,27,-118,7,46,7); const cb=box(g,sil,-50,30.5,-95,3,3,53); cb.rotation.x=.7; for(const z of[-104,-88]) box(g,mat('#8b9596'),-50,z<-100?20:13,z,1.2,z<-100?34:20,1.2);
    });
    set('cont',g=>{ const l=[]; for(let b=0;b<14;b++) for(let r=0;r<9;r++) for(let k=0;k<1+(b*7+r*3)%4;k++) l.push([-190+b*28,5.6+k*2.6,-62-r*4.4]); stack(g,l,[12.2,2.5,2.4]); });
    set('tank',g=>{ const w=mat('#e6e9e4'); for(let i=0;i<14;i++){ const r=[17,13,20][i%3]; cyl(g,w,-250+i*42,12,-120-(i%2)*48,r,r,16,28); cyl(g,mat('#b9c0bb'),-250+i*42,20.4,-120-(i%2)*48,r*1.02,r*.3,1.6,28); } for(const z of[-52,-55,-58]) pipe(g,mat('#c0473a'),-260,300,6,z,.9); cyl(g,w,-330,40,-140,1.6,1,76); });
    set('car',g=>{ const l=[]; for(let i=0;i<46;i++) for(let r=0;r<12;r++) l.push([-230+i*8,5.1,-64-r*5]); stack(g,l,[4.4,1.5,1.9]); });
    set('pax',g=>{ const w=mat('#fff',{map:winTex(512,128,'#e9ece8','#2a6478',24,4)}); box(g,w,0,14,-84,170,20,26); box(g,mat('#d23a26'),0,25,-84,176,2,30); for(let i=0;i<14;i++){ cyl(g,mat('#7a5a3a'),-150+i*23,8,-58,.5,.35,8,6); const p=new T.Mesh(new T.ConeGeometry(4,3,7),mat('#3f7a4a')); p.position.set(-150+i*23,13,-58); g.add(p); } });
    const land=X.land=mat('#5f6d4d',{roughness:1}), hg=X.tepe=new T.IcosahedronGeometry(1,6), hp=hg.attributes.position; X.hills=[]; for (let i=0;i<hp.count;i++){ const x=hp.getX(i),y=hp.getY(i),z=hp.getZ(i), k=1+.09*Math.sin(x*7+z*3)+.07*Math.sin(z*9-y*5)+.05*Math.sin(x*15+z*13); hp.setXYZ(i,x*k,y*k,z*k); } hg.deleteAttribute('normal'); { const m=new Map(), n=new Float32Array(hp.count*3); hg.computeVertexNormals(); const q=hg.attributes.normal, key=i=>[hp.getX(i),hp.getY(i),hp.getZ(i)].map(v=>v.toFixed(3)).join(); for (let i=0;i<hp.count;i++){ const k=key(i), v=m.get(k)||[0,0,0]; v[0]+=q.getX(i); v[1]+=q.getY(i); v[2]+=q.getZ(i); m.set(k,v); } for (let i=0;i<hp.count;i++) n.set(new V3(...m.get(key(i))).normalize().toArray(),i*3); hg.setAttribute('normal',new T.BufferAttribute(n,3)); } box(g,land,0,-4,-560,2600,14,900);
    for (let i=0;i<16;i++){ const h=new T.Mesh(hg,land); const r=120+((i*73)%90); h.scale.set(r*1.7,r*.55,r); h.position.set(-1100+i*145,0,-520-((i*137)%260)); g.add(h); X.hills.push([h,r*.55]); }
    // canlı elleçleme: tahıl akışı, askıda yük, yükleme kolları, araçlar, yolcular
    FX.grain=pts(260,'#c9a24d',2.6,.95); FX.grain.userData.v=Array.from({length:260},()=>Math.random()); g.add(FX.grain);
    FX.arms=[-6,0,6].map(x=>{ const a=new T.Group(); a.position.set(x,4,-21); cyl(a,mat('#e6e9e4'),0,8,0,1,.9,16); const u=new T.Group(); u.position.y=16; const p=cyl(u,mat('#e2a522'),0,0,9,.7,.7,18,8); p.rotation.x=Math.PI/2; a.add(u); a.userData.u=u; g.add(a); return a; });
    FX.drops=pts(48,'#ffd36b',3.4,.95); g.add(FX.drops);
    FX.cars=Array.from({length:16},(_,i)=>{ const q=new T.Group(), m=mat(BOXC[i%8],{roughness:.35}); box(q,m,0,.8,0,1.9,.9,4.4); box(q,mat('#1c2b33'),0,1.55,-.2,1.7,.75,2.3); bake(q); g.add(q); return q; });
    FX.men=X.yolcular(g,44);
    FX.cows=Array.from({length:30},(_,i)=>{ const q=new T.Group(), m=mat(['#5b3a22','#8a5a34','#e8e2d6','#2b2320'][i%4]); box(q,m,0,1.3,0,.9,1.1,2.2); box(q,m,0,1.7,1.4,.6,.7,.8); for(const x of[-.3,.3]) for(const z of[-.8,.8]) box(q,m,x,.4,z,.2,.9,.2); bake(q); g.add(q); return q; });
    FX.gang=box(g,mat('#dfe3df'),0,0,0,4,.6,1); FX.tugs=[['#c2311d','POYRAZ'],['#1f5f9c','LODOS']].map(([c,a])=>{ const q=X.romor(c,a); q.visible=false; return q; });
    g.visible=false; return g;
  }
  X.vincler=()=>vk??=Vincler({T,mat,box,cyl,bake,kutuM,canvasTex,BOXC,col});
  // Elleçleme animasyonu: f doluluk 0..1, liman yerel koordinatları (z = 0 rıhtım hattına yakın)
  function handle(dt){
    const f=cur.fill, on=cur.port>.35&&!cur.dep, busy=on&&f>.002&&f<.998, out=tgt.unload, L=S.L, pz=port.position.z, kind=S.hatch?(S.d.m==='bulk'&&!out&&S.d.id!==4?'grain':'lift'):S.load?.kind;
    const set={cont:'cont',tank:'tank',gas:'tank',roro:'car'}[S.d.cat]||(S.d.m==='cruise'?'pax':'bulk'); for(const k in sets) sets[k].visible=k===set;
    const crane=kind==='grain'||kind==='lift'||kind==='box'; loaders.forEach(l=>{ l.visible=crane; });
    let hx=0; if(S.holdX&&X.hx!=null) hx=S.holdX[Math.min(S.holdX.length-1,X.hx)]; else if(S.holdX){ hx=S.holdX[Math.min(S.holdX.length-1,Math.floor(f*S.holdX.length))]; } else if(kind==='box') hx=lerp(S.zone[0],S.zone[1],(f*3)%1);
    const dy=ship.position.y+S.D-4; if(crane) loaders.forEach((l,i)=>{ const ty=kind==='grain'?'yuk':kind==='box'?'kopru':S.d.m==='bulk'&&S.d.id!==4?'kepce':'kanca', ek=ty==='kopru'?Math.max(32,Math.ceil((S.D-S.Tm*.45+19)/4)*4):ty==='yuk'?Math.ceil((S.D-S.Tm*.4+11)/3)*3:Math.ceil((S.D-S.Tm*.4+23)/4)*4, uz=ty==='kopru'?S.B+12:Math.round(S.B/2+(ty==='yuk'?12:15)), k=ty+ek+','+uz; // geminin boyuna göre vinç
      if(l.userData.k!==k){ const e=l.userData.v; if(e){ l.remove(e.g); e.g.traverse(o=>{ if(o.geometry&&o.geometry!==BOX) o.geometry.dispose(); if(o.material?.map&&o.material.map!==kutuM().map&&o.material.transparent){ o.material.map.dispose(); o.material.dispose(); } }); } X.vincler(); l.userData.k=k; l.userData.v=vk.yap(ty,ek,uz,i); l.add(l.userData.v.g); }
      const x=clamp(hx+(i?30:-30)*(S.holdX?0:1)+(S.holdX?(i?S.L*.33*(hx>0?-1:1):0):0),-L*.4,L*.4); l.position.x=lerp(l.position.x,x,1-Math.exp(-dt*1.4));
      const v=l.userData.v, y=time*(ty==='kopru'?.085:.075)+i*.47, c=vk.tur(y%1,out), son=ty==='kopru'?(S.hatch?dy:dy+(out?6:3+((Math.floor(y)*7+i*3)%4)*2.6)):ty==='kepce'?dy-3:dy+1; v.adim(dt,{on:on&&(busy||f<=.002&&!out&&cur.port>.9),busy,...c,alt:ty==='yuk'?dy+4:c.e<.5?1.6:son,zg:15+S.B*(.2+.15*((Math.floor(y)*5+i)%5)),tur:Math.floor(y),renk:ty==='kepce'||ty==='kanca'?S.cargoC:null}); });
    if(vk) vk.R.lamba.emissiveIntensity=U.night.value*1.6;
    FX.grain.visible=kind==='grain'&&busy; if(FX.grain.visible){ const v=FX.grain.userData.v,a=FX.grain.geometry.attributes.position; FX.grain.material.color.copy(S.cargoC||col('#c9a24d'));FX.grain.material.color.multiplyScalar(1-.72*U.night.value); for(let i=0;i<v.length;i++){ v[i]=(v[i]+dt*1.3)%1; const l=loaders[i%2], q=l.userData.v, u=v[i], sp=.5+u*1.5; a.setXYZ(i,l.position.x+Math.sin(i*7.1)*sp,4+lerp(q.agiz||0,dy-2,u*u),-32+(q.az||34)+Math.cos(i*5.3)*sp); } a.needsUpdate=true; }
    const side=ship.position.y+S.D+1; FX.arms.forEach((a,i)=>{ a.visible=kind==='pipe'&&on; const w=Math.atan2(16-(side-1),18); a.userData.u.rotation.x=lerp(a.userData.u.rotation.x,busy?w:-1.1,1-Math.exp(-dt*1.5)); });
    FX.drops.visible=kind==='pipe'&&busy; if(FX.drops.visible){ const a=FX.drops.geometry.attributes.position; for(let i=0;i<48;i++){ let u=(i/48+time*.22)%1; if(out)u=1-u; const x=[-6,0,6][i%3]; if(u<.5) a.setXYZ(i,x,20.8-u*0,-50+u*2*29); else a.setXYZ(i,x,lerp(20.8,side+1,(u-.5)*2),lerp(-21,-3,(u-.5)*2)); } a.needsUpdate=true; }
    const rp=S.load?.ramp; if(rp){ const op=on?1:0; S.rampA=lerp(S.rampA??0,op,1-Math.exp(-dt*1.6)); const len=rp.scale.z, drop=Math.asin(clamp((side-1+(S.load.ry-S.D+.9)-4.6)/len,-.9,.9)); rp.rotation.x=lerp(1.5,-drop,S.rampA); }
    // araçlar rıhtım boyunca gelir, rampanın eğimini izleyerek gemiye girer
    const len=rp?rp.scale.z:30, z0=-17-len, ty=rp?ship.position.y+S.load.ry+.5:0; FX.cars.forEach((q,i)=>{ q.visible=kind==='car'&&busy&&!(S.load.truck&&i%3); if(!q.visible) return; let u=(Math.floor(i/(S.load.truck?3:1))/(S.load.truck?6:16)+time*.06)%1; if(out)u=1-u; const x=S.load.rx, big=S.load.truck, a=Math.atan2(ty-4.6,len); if(u<.55){ q.position.set(lerp(x+90,x,u/.55),4.4,z0-2); q.rotation.set(0,-1.57,0); } else { const z=lerp(z0-2,-10,(u-.55)/.45), t=clamp((z-z0)/len,0,1); q.position.set(x,lerp(4.6,ty,t),z); q.rotation.set(t>0&&t<1?-a:0,0,0); } q.scale.set(1,big?2.3:1,big?2.6:1); });
    const walk=(arr,sp)=>{ const y=ship.position.y+S.D+(kind==='pax'?1:3), z1=-15.5, z0=-34, gx=-L*.05; FX.gang.visible=on; const len=Math.hypot(z1-z0,y-4.4); FX.gang.scale.set(4,.5,len); FX.gang.position.set(gx,(y+4.4)/2-.2,(z0+z1)/2); FX.gang.rotation.x=-Math.atan2(y-4.4,z1-z0); arr.forEach((q,i)=>{ q.visible=busy; let u=(i/arr.length+time*sp)%1; if(out)u=1-u; const s=Math.abs(Math.sin(time*8+i)); if(u<.6){ q.position.set(gx+lerp(70,0,u/.6)+Math.sin(i*3)*2,4.3+s*.25,lerp(-44,z0,u/.6)+Math.cos(i*5)*1.5); q.rotation.y=-1.2+(out?3.14:0); } else { const k=(u-.6)/.4; q.position.set(gx+Math.sin(i*4),lerp(4.3,y,k)+s*.25,lerp(z0,z1,k)); q.rotation.y=out?3.14:0; } }); };
    FX.gang.visible=false; if(kind==='pax') walk(FX.men,.035); else FX.men.forEach(q=>q.visible=false); if(kind==='live') walk(FX.cows,.045); else FX.cows.forEach(q=>q.visible=false);
  }

  /* ---------- Hava ve canlılar ---------- */
  let rain,snow,spray,bolt,spout,ice=[],lam,sunL,smoke,volc;
  const rnd=(a,b)=>a+Math.random()*(b-a);
  let ptx=null; // bütün ışık noktaları tek dokuyu paylaşır, sefer değiştikçe bellek büyümez
  // taneli: her noktanın boyu ve saydamlığı ayrı (aS). Bütün su serpintileri aynı gölgelendiriciyi kullanır
  function taneli(p){ const n=p.geometry.attributes.position.count; p.geometry.setAttribute('aS',new T.BufferAttribute(new Float32Array(n*2),2)); p.material.depthWrite=false; p.material.onBeforeCompile=taneSh; return p; }
  const taneSh=h=>{ h.vertexShader='attribute vec2 aS; varying float vS;\n'+h.vertexShader.replace('gl_PointSize = size;','gl_PointSize = size*aS.x; vS=aS.y;'); h.fragmentShader='varying float vS;\n'+h.fragmentShader.replace('#include <opaque_fragment>','diffuseColor.a*=vS;\n#include <opaque_fragment>'); };
  function pts(n,c,s,o=.8){ const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(n*3),3)); const tx=ptx??=canvasTex(32,32,x=>{const q=x.createRadialGradient(16,16,0,16,16,16);q.addColorStop(0,'#fff');q.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=q;x.fillRect(0,0,32,32);}); const p=new T.Points(g,new T.PointsMaterial({color:c,size:s,map:tx,transparent:true,opacity:o,depthWrite:false})); p.frustumCulled=false; return p; }
  function makeFx(sc){
    const n=3000, g=new T.BufferGeometry(), a=new Float32Array(n*6); for(let i=0;i<n;i++){const x=rnd(-220,220),y=rnd(-20,170),z=rnd(-220,220);a.set([x,y,z,x-.5,y+3.4,z],i*6);} g.setAttribute('position',new T.Float32BufferAttribute(a,3));
    rain=new T.LineSegments(g,new T.LineBasicMaterial({color:'#cfe0e6',transparent:true,opacity:.38})); rain.frustumCulled=false; sc.add(rain);
    snow=pts(2600,'#ffffff',2.4,.9); const sp=snow.geometry.attributes.position; for(let i=0;i<sp.count;i++) sp.setXYZ(i,rnd(-220,220),rnd(-10,160),rnd(-220,220)); sc.add(snow);
    const SP=2000; spray=pts(SP,'#f3fbfb',2,1); spray.userData.v=Array.from({length:SP},()=>({l:0,t:1,s:1,o:0,x:0,y:-99,z:0,vx:0,vy:0,vz:0})); spray.frustumCulled=false; taneli(spray); sc.add(spray);
    smoke=pts(60,'#5b6164',16,.16); smoke.userData.v=Array.from({length:60},(_,i)=>i/60); sc.add(smoke);
    bolt=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({color:new T.Color(5,5.4,7),side:T.DoubleSide,fog:false,transparent:true,depthWrite:false})); bolt.visible=false; bolt.frustumCulled=false; sc.add(bolt);
    // hortum
    const tg=new T.CylinderGeometry(1,1,1,28,40,true), tp=tg.attributes.position; for(let i=0;i<tp.count;i++){const y=tp.getY(i)+.5,r=lerp(7,64,Math.pow(y,2.6)),q=1/Math.hypot(tp.getX(i),tp.getZ(i));tp.setXYZ(i,tp.getX(i)*q*r+Math.sin(y*5)*16,y*330,tp.getZ(i)*q*r+Math.cos(y*4)*11);} tg.computeVertexNormals();
    spout=new T.Group(); const sm=new T.ShaderMaterial({uniforms:U,transparent:true,side:T.DoubleSide,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform float t;varying vec2 u;${NOISE}void main(){float n=fbm(vec2(u.x*10.+u.y*9.-t*2.4,u.y*6.+t*1.1));gl_FragColor=vec4(mix(vec3(.2,.24,.27),vec3(.52,.57,.6),n),(.35+.6*n)*smoothstep(1.,.8,u.y)*.95);}`});
    spout.add(new T.Mesh(tg,sm)); const fp=pts(160,'#e8f1f1',18,.5); for(let i=0;i<160;i++){const q=rnd(0,6.3),r=rnd(6,38);fp.geometry.attributes.position.setXYZ(i,Math.cos(q)*r,rnd(0,22),Math.sin(q)*r);} spout.add(fp); spout.position.set(330,-4,-190); spout.visible=false; sc.add(spout);
    // buzdağları
    const im=mat('#dff1f5',{roughness:.35,flatShading:true,emissive:'#4d8ea0',emissiveIntensity:.16});
    for(let i=0;i<9;i++){ const q=new T.IcosahedronGeometry(1,2),p=q.attributes.position,k={}; for(let j=0;j<p.count;j++){const key=[p.getX(j),p.getY(j),p.getZ(j)].map(v=>v.toFixed(3)).join(); const f=k[key]??=rnd(.68,1.25); p.setXYZ(j,p.getX(j)*f,p.getY(j)*f*(p.getY(j)>.3?1.35:1),p.getZ(j)*f);} q.computeVertexNormals(); const m=new T.Mesh(q,im),r=i<4?rnd(24,46):rnd(5,13); m.scale.setScalar(r); m.userData={r}; m.position.set(-350+i*170,-r*.25,i<4?-rnd(110,420):i%2?rnd(45,110):-rnd(60,200)); m.visible=false; sc.add(m); ice.push(m); }
    // yanardağ
    volc=new T.Group(); const vm=mat('#3a3431',{roughness:1,flatShading:true}); const vc=new T.Mesh(new T.CylinderGeometry(42,330,250,18,4),vm); vc.position.y=110; volc.add(vc); const lv=new T.Mesh(new T.CylinderGeometry(38,38,4,18),new T.MeshBasicMaterial({color:'#ff6a24',fog:false})); lv.position.y=234; volc.add(lv); const vp=pts(240,'#3b3634',150,.55); for(let i=0;i<240;i++){const h=i/240;vp.geometry.attributes.position.setXYZ(i,rnd(-1,1)*(30+h*230)-h*h*320,240+h*560,rnd(-1,1)*(30+h*170));} volc.add(vp); volc.position.set(700,-10,-1150); volc.visible=false; sc.add(volc);
  }

  /* ---------- Küre ---------- */
  const G={}; const ll=(lat,lon,r=100)=>{const a=lat*Math.PI/180,o=lon*Math.PI/180;return new V3(Math.cos(a)*Math.cos(o)*r,Math.sin(a)*r,-Math.cos(a)*Math.sin(o)*r);};
  function makeGlobe(){
    globe=new T.Scene(); globe.background=col('#072a33');
    const tex=canvasTex(4096,2048,(c,w,h)=>{ const g=c.createLinearGradient(0,0,0,h); g.addColorStop(0,'#bfd9dc');g.addColorStop(.12,'#2c7f8c');g.addColorStop(.5,'#0f5f6d');g.addColorStop(.88,'#2c7f8c');g.addColorStop(1,'#bfd9dc'); c.fillStyle=g; c.fillRect(0,0,w,h);
      c.strokeStyle='rgba(255,255,255,.1)'; c.lineWidth=1.5; for(let i=0;i<24;i++){c.beginPath();c.moveTo(i*w/24,0);c.lineTo(i*w/24,h);c.stroke();} for(let i=1;i<12;i++){c.beginPath();c.moveTo(0,i*h/12);c.lineTo(w,i*h/12);c.stroke();}
      const path=p=>{c.beginPath();for(let i=0;i<p.length;i+=2){const x=(p[i]/10+180)/360*w,y=(90-p[i+1]/10)/180*h;i?c.lineTo(x,y):c.moveTo(x,y);}c.closePath();};
      c.lineJoin='round'; c.strokeStyle='rgba(190,235,232,.28)'; c.lineWidth=16; LAND.forEach(p=>{path(p);c.stroke();}); c.strokeStyle='rgba(205,240,236,.4)'; c.lineWidth=6; LAND.forEach(p=>{path(p);c.stroke();});
      const l=c.createLinearGradient(0,0,0,h); l.addColorStop(0,'#f6f7f2');l.addColorStop(.14,'#eef0e6');l.addColorStop(.24,'#cdd1ad');l.addColorStop(.36,'#dccf9f');l.addColorStop(.5,'#b3c08a');l.addColorStop(.64,'#d8c998');l.addColorStop(.8,'#ccd0ae');l.addColorStop(.84,'#f6f7f2');l.addColorStop(1,'#fff'); c.fillStyle=l; c.strokeStyle='#7f8a63'; c.lineWidth=1.6; LAND.forEach(p=>{path(p);c.fill();c.stroke();}); });
    G.ball=new T.Mesh(new T.SphereGeometry(100,96,64),new T.MeshStandardMaterial({map:tex,roughness:.8})); globe.add(G.ball);
    const at=new T.Mesh(new T.SphereGeometry(108,64,40),new T.ShaderMaterial({side:T.BackSide,transparent:true,depthWrite:false,vertexShader:'varying vec3 n;void main(){n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 n;void main(){float a=pow(max(0.,-n.z)*1.9,2.4);gl_FragColor=vec4(.55,.88,.88,min(a*.75,.75));}'})); globe.add(at);
    globe.add(new T.AmbientLight('#dfeef0',1.5)); G.sun=new T.DirectionalLight('#fff6e2',2.1); globe.add(G.sun);
    const pg=new T.SphereGeometry(.62,10,8), pm=new T.MeshBasicMaterial({color:'#0b2c34'}), im=new T.InstancedMesh(pg,pm,PORTS.length), m4=new T.Matrix4(); PORTS.forEach((p,i)=>im.setMatrixAt(i,m4.setPosition(ll(p.lat,p.lon,100.2)))); globe.add(im);
    if (typeof DNL!=='undefined'){ const a=new Float32Array(DNL.length*3); DNL.forEach((p,i)=>{ const v=ll(p.lat,p.lon,100.35); a.set([v.x,v.y,v.z],i*3); }); const g=new T.BufferGeometry(); g.setAttribute('position',new T.BufferAttribute(a,3)); globe.add(new T.Points(g,new T.PointsMaterial({color:'#1f5a66',size:2.2*Math.min(2,window.devicePixelRatio||1),sizeAttenuation:false}))); }
    G.dyn=new T.Group(); globe.add(G.dyn); G.wx=new T.Group(); globe.add(G.wx);
    G.cy=canvasTex(256,256,(c,w)=>{c.translate(w/2,w/2);for(let a=0;a<3;a++)for(let i=0;i<150;i++){const t=i/150,q=a*2.094+t*5.2,r=8+t*112;c.fillStyle=`rgba(255,255,255,${.34*(1-t)})`;c.beginPath();c.arc(Math.cos(q)*r,Math.sin(q)*r,15*(1-t*.55),0,7);c.fill();}c.globalCompositeOperation='destination-out';c.beginPath();c.arc(0,0,7,0,7);c.fill();});
    G.st=new T.Group(); const sp=pts(500,'#cfe8ea',5,.7); for(let i=0;i<500;i++){const v=new V3(rnd(-1,1),rnd(-1,1),rnd(-1,1)).normalize().multiplyScalar(900);sp.geometry.attributes.position.setXYZ(i,v.x,v.y,v.z);} globe.add(sp);
  }
  let labels=[], labelBox;
  function showGlobe(o){ // routes:[{pts,c}], ships:[{lat,lon,n}], marks:[{lat,lon,n}], month, focus
    if (!ok) return; G.dyn.children.slice().forEach(x=>{x.geometry?.dispose();G.dyn.remove(x);});
    for (const r of o.routes||[]){ const v=[]; const n=70; for(let i=0;i<=n;i++){const [lo,la]=along(r.pts,i/n);v.push(ll(la,lo,100.5));} G.dyn.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(v),180,r.w||.42,6),new T.MeshBasicMaterial({color:r.c}))); }
    labels=[]; labelBox.replaceChildren();
    const add=(m,c)=>{ const p=ll(m.lat,m.lon,101); const d=new T.Mesh(new T.SphereGeometry(c==='ship'?1.5:1.15,14,10),new T.MeshBasicMaterial({color:c==='ship'?'#ffffff':'#d23a26'})); d.position.copy(p); G.dyn.add(d); const e=document.createElement('span'); e.className='lb '+c; e.textContent=m.n; labelBox.append(e); labels.push({p,e,d,c}); };
    (o.marks||[]).forEach(m=>add(m,'port')); (o.ships||[]).forEach(m=>add(m,'ship'));
    if (o.month!==undefined&&o.month!==G.month){ G.month=o.month; G.wx.clear(); const r=rng('wx',o.month); for (const e of ['cyclone','winter','monsoon']) { const E=EVENTS.find(x=>x.id===e); let k=0; for(let i=0;i<260&&k<4;i++){const la=r()*110-50,lo=r()*360-180; if(E.at(la,lo,o.month)&&!G.wx.children.some(q=>q.position.distanceTo(ll(la,lo,102))<34)&&!onLand(lo,la)){k++; const s=e==='cyclone'?17:23, q=new T.Mesh(new T.PlaneGeometry(s,s),new T.MeshBasicMaterial({map:G.cy,transparent:true,depthWrite:false,opacity:e==='cyclone'?.95:.55})); q.position.copy(ll(la,lo,102)); q.lookAt(ll(la,lo,300)); q.userData.d=la>0?1:-1; G.wx.add(q);} } } }
    if (o.focus){ gc.tlat=clamp(o.focus.lat,-50,55); let d=((o.focus.lon-gc.lon)%360+540)%360-180; gc.tlon=gc.lon+d; gc.tr=o.focus.r||290; }
  }
  function onLand(lo,la){ for(const p of LAND){ let c=false; for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){const yi=p[i+1]/10,yj=p[j+1]/10; if((yi>la)!==(yj>la)&&lo<(p[j]/10-p[i]/10)*(la-yi)/(yj-yi)+p[i]/10)c=!c;} if(c)return true; } return false; }

  /* ---------- Kurulum ---------- */
  function init(canvas, lbox){
    labelBox=lbox;
    try { if (localStorage.getItem('navlun-3d')==='0') return false; } catch(e){}
    try { R=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'}); } catch(e){ return false; }
    R.setPixelRatio(Math.min(devicePixelRatio||1,1.5)); T.ShaderChunk.tonemapping_pars_fragment=T.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }','vec3 CustomToneMapping(vec3 c){float l=dot(c,vec3(.2126,.7152,.0722));c=max(mix(vec3(l),c,.93),0.);c*=mix(vec3(.93,.98,1.07),vec3(1.04,1.01,.95),smoothstep(.02,.6,l));vec3 a=pow(c,vec3(1.09));return a*1.15/(a*.31+.86);}'); R.toneMapping=T.CustomToneMapping; R.debug.checkShaderErrors=false;
    cam=new T.PerspectiveCamera(42,1,1,9000); sea=new T.Scene(); sea.fog=new T.FogExp2('#cfe6ee',.0004);
    sea.add(makeSky(),makeOcean()); lam=new T.HemisphereLight('#dcecf2','#29444a',1.3); sunL=new T.DirectionalLight('#fff',2.4); sea.add(lam,sunL,sunL.target);
    port=makePort(); sea.add(port); makeFx(sea); makeGlobe(); ok=true; if (X.kur) X.kur(); else shadows(true); kopma(canvas);
    const ro=new ResizeObserver(()=>{ size(); if(DOK) try{ R.render(view==='sea'?sea:globe,cam); }catch(e){} }); ro.observe(canvas.parentElement); size();
    let dn=null,pd=0; const P=new Map();
    canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);dn=[e.clientX,e.clientY];orbit.idle=0;});
    canvas.addEventListener('pointermove',e=>{ if(!P.has(e.pointerId))return; const o=P.get(e.pointerId); P.set(e.pointerId,[e.clientX,e.clientY]);
      if(P.size===2){const [a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)zoom(pd/d);pd=d;return;} const dx=e.clientX-o[0],dy=e.clientY-o[1]; orbit.idle=0;
      if(view==='sea'){orbit.ta+=dx*.006;orbit.te=clamp(orbit.te+dy*.004,.03,1.35);}else{const k=gc.r/1500;gc.tlon-=dx*k;gc.tlat=clamp(gc.tlat+dy*k,-75,75);} });
    const up=e=>{P.delete(e.pointerId);pd=0;}; canvas.addEventListener('pointerup',up); canvas.addEventListener('pointercancel',up);
    const zoom=f=>{ if(view==='sea')orbit.tr=clamp(orbit.tr*f,70,900);else gc.tr=clamp(gc.tr*f,165,420); };
    canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.0011));},{passive:false});
    if(!manual)requestAnimationFrame(loop); return true;
  }
  // Cihaz 3D görüntüyü bellekten atarsa oyun sürer: önce kendiliğinden geri gelmesi beklenir, gelmezse yenileme düğmesi çıkar
  function kopma(cv){ let z=0; const not=t=>{ let e=document.getElementById('gl-not'); if (!t) return e?.remove(); if (!e){ e=document.createElement('div'); e.id='gl-not'; e.setAttribute('role','status'); cv.parentElement.append(e); } e.replaceChildren(Object.assign(document.createElement('span'),{textContent:t}),Object.assign(document.createElement('button'),{type:'button',className:'pri',textContent:"Refresh",onclick:()=>location.reload()}),Object.assign(document.createElement('button'),{type:'button',textContent:"Play without 3D",onclick:()=>{ try{ localStorage.setItem('navlun-3d','0'); }catch(e){} location.reload(); }})); };
    cv.addEventListener('webglcontextlost',()=>{ takil(0,"view lost"); clearTimeout(z); z=setTimeout(()=>not("The 3D view has stopped. Your save is safe. Refresh the page to continue where you left off."),2500); });
    cv.addEventListener('webglcontextrestored',()=>{ clearTimeout(z); not(''); X.geri?.(); size(); }); }
  function size(){ const p=R.domElement.parentElement; W=Math.max(1,p.clientWidth);H=Math.max(1,p.clientHeight);R.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix(); }
  // Telefon ve tablette saniyede en çok 30 kare çizilir: cihaz ısınmaz, düğmelere sıra kalır. Bir karedeki hata döngüyü durdurmaz.
  const DOK=X.dok=matchMedia('(pointer:coarse)').matches; let hata=0;
  // Takılma kaydı: bir saniyeden uzun süren kareler, ayarlar bölümünde görünür
  const TAK=X.tak=(()=>{ try{ return JSON.parse(localStorage.getItem('navlun-tak'))||[]; }catch(e){ return []; } })(); let gizli=0; document.addEventListener('visibilitychange',()=>{ gizli=1; });
  const takil=X.takil=(ms,t)=>{ TAK.unshift([Math.round(ms/100)/10,t,X.yer?.()||'']); TAK.length=Math.min(TAK.length,5); try{ localStorage.setItem('navlun-tak',JSON.stringify(TAK)); }catch(e){} };
  function loop(ts){ if(!manual)requestAnimationFrame(loop); if(DOK&&ts-last<29) return; const ara=ts-last, dt=Math.min(DOK?.1:.05,ara/1000||.016); if(ara>1000&&last&&!gizli&&!document.hidden) takil(ara,'kare'); gizli=0; last=ts; if(document.hidden) return; try { step(X.hazir===false&&view==='sea'?.002:dt); } catch(e){ if(!hata++){ console.error(e); takil(0,String(e.message).slice(0,60)); } } if(!manual) tune(ts); }
  // Yavaş bilgisayarda çözünürlük kendiliğinden iner, hızlanınca bir basamak geri çıkar
  let tn=0, t0=0, pr=0, good=0; const PRS=[.5,.7,.85,1,1.25,1.5,1.75];
  function tune(ts){ if(!t0||ts-t0>4000){ t0=ts; tn=0; return; } tn++; const d=ts-t0; if(d<1500) return; const f=tn*1000/d; t0=ts; tn=0; const max=X.prMax?.()??Math.min(devicePixelRatio||1,1.75); if (X.oto?.(f)) { good=0; return; } pr=pr||max; const lo=PRS.filter(x=>x<pr-.01).pop(), hi=PRS.find(x=>x>pr+.01); if(f<(DOK?22:26)&&lo&&(lo>.5||f<13)){ pr=lo; good=-6; R.setPixelRatio(pr); size(); } else if(f>52&&pr<max&&++good>4){ pr=Math.min(max,hi||max); good=0; R.setPixelRatio(pr); size(); } }
  // Gölgeler: yalnız gücü yeten cihazda, iki karede bir yenilenir
  let shd=false, shT=0, shN=0;
  const shade=X.shade=(g,all)=>g.traverse(o=>{ if(o.isMesh&&!o.isSprite&&o.material.isMeshStandardMaterial){ o.receiveShadow=true; o.castShadow=!o.material.transparent&&(all||o.frustumCulled)&&!X.hills?.some(h=>h[0]===o)&&o.material!==X.land; } });
  function shadows(v){ shd=v; R.shadowMap.enabled=v; R.shadowMap.type=T.PCFSoftShadowMap; sunL.castShadow=v; sunL.shadow.autoUpdate=false; sunL.shadow.mapSize.set(X.shS||2048,X.shS||2048); sunL.shadow.bias=-.0004; sunL.shadow.normalBias=.5; if(!v){ sunL.shadow.map?.dispose(); sunL.shadow.map=null; } }
  function step(dt){ time+=dt; onFrame?.(dt); view==='sea'?stepSea(dt):stepGlobe(dt); }
  function stepGlobe(dt){ if (X.hazir===false) X.ortu?.(0);
    const k=1-Math.exp(-dt*3.2); gc.lon=lerp(gc.lon,gc.tlon,k);gc.lat=lerp(gc.lat,gc.tlat,k);gc.r=lerp(gc.r,gc.tr,k);
    const r=gc.r*(W/H<1?1.35:1), p=ll(gc.lat,gc.lon,r); cam.fov=42; cam.near=5; cam.far=2500; cam.updateProjectionMatrix(); cam.position.copy(p); cam.up.set(0,1,0); cam.lookAt(0,0,0); G.sun.position.copy(ll(gc.lat+25,gc.lon-40,300));
    G.wx.children.forEach(q=>q.rotateZ(dt*.35*q.userData.d*(calm?0:1))); R.render(globe,cam);
    const v=new V3(), used=[]; for(const l of labels){ v.copy(l.p); const vis=v.dot(cam.position)>100*100*1.02; v.project(cam); let x=(v.x*.5+.5)*W,y=(-v.y*.5+.5)*H;
      if(vis){ // etiketler birbirinin üstüne binmesin: sağ, sol, alt, üst sırayla denenir
        const w=l.w||=l.e.offsetWidth, at=i=>[x-(i&1?w+20:0),y+[0,25,-25,50][i>>1]], bad=([a,b])=>a+w+14>W||a<0||used.some(u=>a<u[0]+u[2]+16&&u[0]<a+w+16&&Math.abs(b-u[1])<24);
        let i=l.s||0; if(bad(at(i))){ i=0; while(i<8&&bad(at(i))) i++; if(i>7) i=0; l.s=i; } [x,y]=at(i); x=clamp(x,-6,Math.max(-6,W-w-16)); used.push([x,y,w]); } l.e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; l.e.style.opacity=vis?1:0; }
  }
  const c1=new T.Color(), c2=new T.Color(); let nextBolt=0, flash=0;
  const DAY={top:col('#1c72c2'),hor:col('#c6e3f0'),sun:col('#fff3da')}, DUSK={top:col('#2f4f8f'),hor:col('#f58a4a'),sun:col('#ff7a32')}, DAWN={top:col('#4a7db8'),hor:col('#f7bfb0'),sun:col('#ffc48a')}, NIGHT={top:col('#040d18'),hor:col('#0e2836'),sun:col('#a9c4dc')}, STORM=col('#56646b'), SAND=col('#c79a5e'), ASH=col('#5a5350');
  function stepSea(dt){
    const k=1-Math.exp(-dt*.9); for(const q in tgt) if(q!=='tod'&&q!=='dep'&&q!=='unload'&&q!=='fill'&&q!=='dir') cur[q]=lerp(cur[q],tgt[q],q==='wdir'?1-Math.exp(-dt*.7):k); { let d=tgt.tod-cur.tod; d-=Math.round(d); cur.tod=(cur.tod+d*(1-Math.exp(-dt*1.5))+1)%1; } cur.dep=tgt.dep; cur.dir=tgt.dir; cur.unload=tgt.unload; cur.fill=lerp(cur.fill,tgt.fill,1-Math.exp(-dt*5));
    const sh=ship&&S; { const d=dt*cur.spd*11*(calm?.4:1); off+=d; ROT[0]=Math.cos(cur.wdir); ROT[1]=Math.sin(cur.wdir); U.rot.value.set(ROT[0],ROT[1]); WAVES.forEach(([dx,dz,L],i)=>{ PH[i]=(PH[i]+6.2832/L*(ROT[0]*dx-ROT[1]*dz)/Math.hypot(dx,dz)*d)%6.2832; }); }
    // gün döngüsü
    const a=cur.tod*Math.PI*2-Math.PI/2, sy=Math.sin(a), day=clamp(sy*3+.25,0,1), dusk=clamp(1-Math.abs(sy)*3.4,0,1), night=1-clamp(sy*4+.8,0,1);
    const DK=cur.tod<.5?DAWN:DUSK; c1.copy(NIGHT.top).lerp(DAY.top,day).lerp(DK.top,dusk*.6); c2.copy(NIGHT.hor).lerp(DAY.hor,day).lerp(DK.hor,dusk*.85);
    const dk=clamp((cur.cloud-.35)/.65,0,1); const st=new T.Color().copy(STORM).multiplyScalar(.22+.78*day); c1.lerp(st,dk*.8); c2.lerp(st.clone().multiplyScalar(1.3),dk*.82);
    if(cur.sand>.01){const s=SAND.clone().multiplyScalar(.25+.75*day);c1.lerp(s,cur.sand*.8);c2.lerp(s,cur.sand*.95);} if(cur.ash>.01){const s=ASH.clone().multiplyScalar(.35+.65*day);c1.lerp(s,cur.ash*.75);c2.lerp(s,cur.ash*.8);}
    U.top.value.copy(c1);U.hor.value.copy(c2);U.fogC.value.copy(c2); const sd=night>.5?new V3(-.5,.55,-.6):new V3(Math.cos(a)*.8,Math.max(sy,.04),-.55); U.sun.value.copy(sd.normalize()); U.sunC.value.copy(night>.5?NIGHT.sun:DAY.sun).lerp(DK.sun,night>.5?0:dusk);
    const fd=.00022+cur.fog*cur.fog*.0062+cur.rain*.0007+cur.snow*.0011; U.fogD.value=fd; sea.fog.density=fd*.95; sea.fog.color.copy(c2);
    U.t.value=time;U.off.value=off;U.amp.value=cur.wave*.74*(1-cur.port*.75);U.wind.value=clamp(cur.wind/11,0,1)*(1-cur.port*.7);U.cloud.value=clamp(cur.cloud,0,1);U.aur.value=cur.aurora*night;U.night.value=night;U.spd.value=cur.spd;U.rain.value=cur.rain;U.dusk.value=dusk*(1-night*.6)*(1-dk*.7);
    // şimşek
    if(cur.bolt>.3&&time>nextBolt){ nextBolt=time+rnd(2,6)/cur.bolt; flash=1; const p=[], x0=rnd(-700,700), z0=rnd(-1500,-700)*(Math.random()<.5?1:-1), sx=new V3(cam.position.z-z0,0,x0-cam.position.x).normalize();
      const kol=(x,z,y,y1,w,d)=>{ let ox=x, oz=z, oy=y; while (y>y1){ y-=rnd(16,34); x+=rnd(-22,22)+d*10; z+=rnd(-14,14); const w1=w*(.45+.55*Math.max(0,(y-y1)/700)); const A=[ox-sx.x*w,oy,oz-sx.z*w], B=[ox+sx.x*w,oy,oz+sx.z*w], C=[x-sx.x*w1,y,z-sx.z*w1], D=[x+sx.x*w1,y,z+sx.z*w1]; p.push(...A,...B,...C,...B,...D,...C); ox=x; oz=z; oy=y; if (w>2&&Math.random()<.16) kol(x,z,y,y-rnd(90,260),w*.45,Math.random()<.5?-1:1); } };
      kol(x0,z0,700,0,3.4,0); bolt.geometry.dispose(); bolt.geometry=new T.BufferGeometry(); bolt.geometry.setAttribute('position',new T.Float32BufferAttribute(p,3)); }
    flash*=Math.exp(-dt*6); const fl=calm?0:flash*.85; U.flash.value=Math.max(0,fl); bolt.visible=flash>.12; bolt.material.opacity=clamp(flash*1.4,0,1);
    lam.intensity=(lerp(1.5,.32,night)*(1-dk*.25))*(sea.environment?.5:1)+fl*2; lam.color.copy(c2).lerp(new T.Color('#fff'),.5); sunL.intensity=lerp(2.7,.35,night)*(1-dk*.8); sunL.color.copy(U.sunC.value); sunL.position.copy(U.sun.value).multiplyScalar(500);
    // büyük dalga
    if(big.a>0||big.on){ big.x-=dt*big.v; U.big.value.set(big.a,big.x,big.w); if(big.x<-1300){ if(big.on)big.x=big.rep; else {big.a=0;U.big.value.x=0;} } }
    if(sh){
      const {L,B,Tm,D,g}=S, dr=lerp(Tm*.52,Tm,cur.laden), hb=height(L*.42,0),hs=height(-L*.42,0),hm=height(0,0),hp=height(0,B*.9),hq=height(0,-B*.9), m=calm?.4:1, sl=1/(1+dt*4);
      const ty=(hb+hs+hm)/3*.8-dr, rz=Math.atan2(hb-hs,L*.84)*1.7*m+X.trim, rx=(Math.atan2(hp-hq,B*1.8)*-.75+Math.sin(time*.45)*cur.wave*.0085+Math.sin(time*.62+1)*Math.max(0,cur.wave-3)*.014)*m*(1-cur.port*.85)+X.list+X.roll*m*Math.sin(time*6.2832/X.rT)*1.1; const e=1-Math.exp(-dt*3);
      g.position.y=lerp(g.position.y,ty,e); g.rotation.z=lerp(g.rotation.z,rz,e); g.rotation.x=lerp(g.rotation.x,rx,e); U.ship.value.set(L,B,1); U.hulC.value.set(S.sk?.h||S.d.col); U.hul.value.set(g.position.y+D,S.ax,g.position.y+S.by+3,9);
      if(shd){ const r=L*.56+24, c=sunL.shadow.camera; if(c.right!==r){ c.left=c.bottom=-r; c.right=c.top=r; c.near=50; c.far=1400; c.updateProjectionMatrix(); } if(port.visible&&time>shT){ shT=time+3; shade(port); } sunL.shadow.needsUpdate=++shN%2===0; }
      S.rad.rotation.y+=dt*2.4; S.lit.emissiveIntensity=night*1.3+dk*.5; S.pt.intensity=night*420; S.lights.forEach(l=>l.visible=night+dk*.6>.4);
      const open=cur.dep?clamp(cur.port-cur.dep*6,0,1):cur.port; S.covers.forEach(c=>c.forEach(q=>{q.position.x=lerp(q.userData.x0,q.userData.x1,open);q.scale.x=lerp(1,.35,open)*(S.hl??=q.scale.x);}));
      S.piles.forEach((p,i)=>{const f=X.fills?X.fills[Math.min(X.fills.length-1,Math.floor(i/S.piles.length*X.fills.length))]:clamp(cur.fill*S.piles.length-i,0,1);p.visible=open>.15&&f>.02;p.scale.y=.2+f*3.2;p.position.y=S.D-.7+p.scale.y/2;}); S.cranes.forEach((c,i)=>{c.rotation.y=open*(Math.sin(time*.35+i*2)*.7+1.2);c.userData.jib.rotation.z=.05+open*.62;});
      port.visible=cur.port>.35||cur.dep>0; const dq=cur.dep, a1=clamp(dq/.42,0,1), a2=clamp((dq-.34)/.66,0,1); port.position.set(-cur.dir*Math.pow(a2,2.1)*2100,0,-(B/2-17)-(a1*a1*(3-2*a1))*70);
      FX.tugs.forEach((q,i)=>{ q.visible=dq>.01&&dq<.62; if(!q.parent) sea.add(q); const x=(i?1:-1)*L*.33-Math.max(0,dq-.42)*900, z=B/2+14+Math.sin(time*2+i)*.6+Math.max(0,dq-.42)*260; q.position.set(x,height(x,z)*.6+1,z); q.rotation.y=dq<.42?1.57:.6; });
      S.load?.f(cur.port>.35&&!dq?cur.fill:tgt.laden>.5?1:0,cur.port*(dq?0:1)); if(S.lit2)S.lit2.emissiveIntensity=night*1.2+dk*.4; handle(dt);
      // baş serpintisi
      const sp=spray.userData.v, ks=Kalite.lv==='dusuk'?600:sp.length /* telefonda az tane */, pa=spray.geometry.attributes.position, slam=Math.max(0,hb-(g.position.y+Tm*1.1))+Math.max(0,cur.wave-2)*.5; let emit=Math.min(26,slam*3.4*cur.spd)*(1-cur.port)*(ks<1000?1.3:3), can=0; const aS=spray.geometry.attributes.aS, kc=ks<1000?1.3:1; spray.geometry.setDrawRange(0,ks);
      for(let i=0;i<ks;i++){const q=sp[i]; if(q.l<=0&&emit>0){emit--;const w=Math.random()<.45,s=Math.random()<.5?1:-1;q.t=q.l=w?rnd(.9,1.9):rnd(.8,1.7);q.s=(w?rnd(1.6,3.8):rnd(.16,.5))*kc;q.o=w?.13:.7;q.x=L*.47+rnd(-9,5);q.y=hb+rnd(0,2);q.z=s*rnd(1,B*.34);q.vx=rnd(-14,2);q.vy=rnd(3,(w?8:12)+cur.wave*(w?1.2:2));q.vz=s*rnd(2,14);} if(q.l>0){can++;q.l-=dt;const k=Math.min(1,1-q.l/q.t);q.vy-=dt*(q.s>1?9:13);q.x+=(q.vx-9*cur.spd)*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;aS.setXY(i,q.s*(q.s>1?1+1.2*k:1),q.o*Math.min(1,k*8+.2)*(1-k*k));pa.setXYZ(i,q.x,q.y,q.z);}else pa.setXYZ(i,0,-500,0);} if (can||spray.userData.can) pa.needsUpdate=aS.needsUpdate=true; spray.userData.can=can; spray.material.color.setScalar(lerp(1,.35,night));
      const sm=smoke.userData.v,sa=smoke.geometry.attributes.position; for(let i=0;i<sm.length;i++){sm[i]=(sm[i]+dt*.14)%1;const u=sm[i];sa.setXYZ(i,S.ax-14-u*110*(cur.spd*.8+.3),g.position.y+D+22+u*26,Math.sin(i*9+u*6)*u*12);} sa.needsUpdate=true;
    }
    // yağış
    rain.visible=cur.rain>.05; rain.material.opacity=cur.rain*.3*(night>.5?.5:1); if(rain.visible){const p=rain.geometry.attributes.position.array,s=dt*150;rain.position.set(cam.position.x,0,cam.position.z);for(let i=0;i<p.length;i+=6){p[i+1]-=s;p[i+4]-=s;if(p[i+1]<-20){p[i+1]+=190;p[i+4]+=190;}}rain.geometry.attributes.position.needsUpdate=true;rain.rotation.z=-cur.wind*.045;}
    const sn=Math.max(cur.snow,cur.ash,cur.sand*.8); snow.visible=sn>.05; if(snow.visible){const p=snow.geometry.attributes.position.array;snow.material.opacity=sn*.9;snow.material.color.set(cur.ash>.2?'#4a4543':cur.sand>.2?'#e6c088':'#fff');snow.position.set(cam.position.x,0,cam.position.z);for(let i=0;i<p.length;i+=3){p[i+1]-=dt*(cur.sand>.2?3:13);p[i]-=dt*(8+cur.wind*4);if(p[i+1]<-10)p[i+1]+=170;if(p[i]<-220)p[i]+=440;}snow.geometry.attributes.position.needsUpdate=true;}
    if(skiffs[0]?.visible) skiffs.forEach((q,i)=>{ const u=time*.35+i*2.1, L=S.L||200, x=-L*.62-26-i*22+Math.sin(u)*26, z=34+i*20+Math.cos(u*1.3)*16; q.position.set(x,height(x,z)*.8+.6,z); q.rotation.set(Math.sin(time*5+i)*.06,Math.cos(u)*.35,.1+Math.sin(time*6+i)*.07); });
    if(spout.visible){spout.position.x-=dt*4;spout.position.z=-190+Math.sin(time*.2)*30;if(spout.position.x<-260)spout.position.x=420;}
    ice.forEach(m=>{if(m.visible){m.position.x-=dt*cur.spd*11;if(m.position.x<-700){m.position.x=800;}m.position.y=-m.userData.r*.25+height(m.position.x,m.position.z)*.35;}});
    volc.visible=cur.ash>.2;
    S.prop&&(S.prop.rotation.x+=dt*cur.spd*7); X.step?.(dt,night,dk);
    // kamera
    orbit.idle+=dt; if(!calm&&orbit.mode==='dis'&&orbit.idle>4) orbit.ta+=dt*.035;
    const ck=1-Math.exp(-dt*3); orbit.a=lerp(orbit.a,orbit.ta,ck);orbit.e=lerp(orbit.e,orbit.te,ck);orbit.r=lerp(orbit.r,orbit.tr,ck);
    U.uw.value=0; bw.visible=false; if(sh&&X.cam?.(dt)); else if(orbit.mode==='kopru'&&sh){ const g=S.g; if(bw.parent!==g) g.add(bw); bw.position.set(S.ax+13,S.by+2.4,0); bw.visible=true; bw.userData.sil.rotation.x=Math.sin(performance.now()*.0016)*.75; bwM.color.setScalar(lerp(.045,.006,U.night.value)); bwC.color.setScalar(lerp(.085,.01,U.night.value)); g.updateMatrixWorld(); const e=new V3(S.ax+13,S.by+2.4,0).applyMatrix4(g.matrixWorld), f=new V3(300*Math.cos(orbit.a-.75),S.by-14+60*(.16-orbit.e),300*Math.sin(orbit.a-.75)).applyMatrix4(g.matrixWorld); cam.position.copy(e); cam.up.set(0,1,0).applyQuaternion(g.quaternion); cam.lookAt(f); if(cam.fov!==62){cam.fov=62;} }
    else { const f=Math.max(.62,(S.L||200)/200), r=orbit.r*f*(W/H<1.1?1.3:1), h=Math.max(X.minH||6,Math.sin(orbit.e)*r); let x=Math.cos(orbit.a)*Math.cos(orbit.e)*r,z=Math.sin(orbit.a)*Math.cos(orbit.e)*r; if((cur.port>.35||cur.dep>0&&cur.dep<.75)&&z<0&&!(orbit.mode==='yuk'&&orbit.quay)) z=Math.abs(z)*.8+30; orbit.cx=lerp(orbit.cx||0,orbit.lx||0,ck); x+=orbit.cx; cam.position.set(x,h+Math.max(0,height(x,z)*.7),z); cam.up.set(0,1,0); cam.lookAt(orbit.cx,14,0); cam.fov=42; }
    cam.near=1.5; cam.far=9000; cam.updateProjectionMatrix(); X.yerGolge?.(night); X.draw?X.draw(dt,night):R.render(sea,cam);
  }
  return {
    X, shadows, _:{kapG,yasM,kutuM,get R(){return R;},get shd(){return shd;},get pr(){return pr;},T,V3,mat,box,cyl,pts,taneli,pipe,bake,stack,canvasTex,winTex,BOX,BOXC,rnd,lerp,col,height,U,orbit,cur,tgt,calm,rainP:()=>[rain,snow,spray,smoke],get globe(){return globe;},get W(){return W;},get H(){return H;},get sunL(){return sunL;},size:()=>size(),get sea(){return sea;},get cam(){return cam;},get S(){return S;},get port(){return port;},get sets(){return sets;},get loaders(){return loaders;},get FX(){return FX;},get time(){return time;}},
    init, step, moveShip(lat,lon,follow){ const l=labels.find(x=>x.c==='ship'); if(l){l.p.copy(ll(lat,lon,101));l.d.position.copy(l.p);} if(follow){gc.tlat=clamp(lat,-50,55);gc.tlon=gc.lon+((lon-gc.lon)%360+540)%360-180;} },
    get ok(){return ok;}, set manual(v){manual=v;}, set onFrame(f){onFrame=f;}, cur, tgt, gc, orbit, showGlobe,
    view(v){ view=v; if(labelBox)labelBox.hidden=v!=='globe'; },
    LOGO, logo:drawLogo, ship(cls,company,name,dz,sk){ if(!ok)return; if(ship){sea.remove(ship);ship.traverse(o=>{o.geometry!==BOX&&o.geometry?.dispose(); for(const q of [].concat(o.material||[])){ if (!q.map?.userData.kal&&q!==kutuM.m) q.map?.dispose(); q.emissiveMap?.dispose(); }});} S={}; const sk0=sk; ship=makeShip(cls,company,name,dz,sk); S.sk=sk0; ship.position.y=-(dz?dzSpec(cls,dz):SHIPS[cls]).draft; shade(ship,1); sea.add(ship); },
    cargo(c){ if(S.piles){ const hex=({ore:'#7c2f1c',coal:'#1d1e20',baux:'#9a4a2a',nickel:'#6f4b2c',wheat:'#d6b056',corn:'#e4b83a',soy:'#d9c27c',urea:'#f2f3ef',salt:'#f4f5f2',sugar:'#c9a06a',phos:'#c9bfa3',clink:'#77766f',scrap:'#6e5648',steel:'#9aa7ad',petc:'#1d1e20',gyps:'#d9d5c6',chip:'#c39a66',timber:'#b98a55',cement:'#a9aca8',marble:'#eceae4',paper:'#e3dcc8',rebar:'#7a5a4a',flour:'#f0e9d6',fert:'#dfe6da',wind:'#eef1ee',plant:'#7f97a3',rail:'#a3261d',banana:'#e4c23a',meat:'#b5524a',citrus:'#ee8d22',fish:'#8fb3c0'}[c]||'#999'); S.cargoC=col(hex); S.piles.forEach(p=>p.material.color.set(hex)); } },
    cam(m){ orbit.mode=m; orbit.idle=0; if(m==='sualti'){orbit.ta=2.45;orbit.te=.05;orbit.tr=300;} if(m==='guverte'){orbit.ta=.75;orbit.te=.16;} if(m==='kopru'){orbit.ta=.75;orbit.te=.16;} if(m==='dis'){orbit.ta=.75;orbit.te=.16;orbit.tr=300;} if(m==='vinc'){orbit.ta=.75;orbit.te=.16;} if(m==='yan'){orbit.ta=1.57;orbit.te=.08;orbit.tr=290;} orbit.lx=0; if(m==='yuk'){ const k=S.load?.kind, f=Math.max(.62,(S.L||200)/200); if(k==='car'){orbit.ta=-2.45;orbit.te=.34;orbit.tr=120/f;orbit.lx=-S.L*.42;} else if(k==='pax'||k==='live'){orbit.ta=-1.0;orbit.te=.42;orbit.tr=135/f;} else {orbit.ta=1.05;orbit.te=.42;orbit.tr=215;} orbit.quay=k==='car'||k==='pax'||k==='live'; } if(m==='kus'){orbit.ta=1.2;orbit.te=1.15;orbit.tr=430;} },
    weather(w,snap){ const fx=w.fx||''; Object.assign(tgt,{wdir:0,wave:w.wave,wind:w.wind,fog:w.fog||0,rain:w.rain||0,snow:w.snow||0,cloud:w.cloud||0,bolt:w.bolt||0,ash:fx==='ash'?1:0,sand:fx==='sand'?1:0,aurora:fx==='aurora'?1:0}); if(snap)for(const k in tgt)cur[k]=tgt[k];
      if(!ok)return; X.fx?.(fx); X.roll=0; if(!skiffs.length&&fx==='skiff') for(let i=0;i<3;i++){ const q=X.tekne(X.bot(['#e9ece8','#3f6f8a','#8a4b2a'][i],['#2f6f8f','#e9ece8','#d9b04a'][i],{L:15,B:3.8,acik:1,ekip:4,renk:k=>[BOXC[(i*3+k)%8],['#2b3f5c','#5a4632','#3a3f42'][(i+k)%3],['#23282b','#c2311d','#e8e2d6'][(i+k)%3]]}),15,3.8); X.iz?.(q,15,5);  sea.add(q); skiffs.push(q); }
      skiffs.forEach(q=>q.visible=fx==='skiff'); if(spout.visible=fx==='spout')spout.position.x=330; ice.forEach(m=>m.visible=fx==='ice'); X.hayvan=fx==='whale'||fx==='dolphin'?fx:'';
      big.on=fx==='rogue'||fx==='tsunami'; if(big.on){big.a=fx==='rogue'?15:9;big.w=fx==='rogue'?48:190;big.v=fx==='rogue'?62:120;big.x=big.rep=fx==='rogue'?620:1100;} },
  };
})();
