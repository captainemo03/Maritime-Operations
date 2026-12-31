// Liman çevresi: sokak dokulu şehir, evler, parklar, tarlalar, orman, plaj, marina, tren, sokak trafiği ve elektrik hattı.
// Ada (parsel) planı bir kez hesaplanır, zemin boyası ile binalar aynı plandan okunur, bu yüzden sokaklar binaların arasından geçer.
(()=>{
  const X=Scene3D.X, C=Scene3D._; if (!C) return; const {T,V3,mat,box,cyl,canvasTex,cur,calm}=C, M=new T.Matrix4(), Q=new T.Quaternion(), P=new V3(), E=new T.Euler(), SC=new V3();
  const AX=70, AZ=46, Z0=-212, NX=36; // ada genişliği, derinliği, ilk sokak ve yatay ada sayısı
  const inst=(g,geo,m,l,pal,sh)=>{ if (!l.length) return null; const q=new T.InstancedMesh(geo,m,l.length), c=new T.Color(); l.forEach((o,i)=>{ q.setMatrixAt(i,M.compose(P.set(o[0],o[1],o[2]),Q.setFromEuler(E.set(0,o[6]||0,0)),SC.set(o[3],o[4],o[5]))); if (pal) q.setColorAt(i,c.set(o[7]||pal[(i*7+(i>>3))%pal.length])); }); q.frustumCulled=false; if (sh) q.castShadow=q.receiveShadow=true; g.add(q); return q; };
  const COL=['col','dub','umm'], az=()=>Kalite.lv==='dusuk'?.45:1;
  // simge yapıların kapladığı alanlar: x0,x1,z0,z1
  const YER={ cami:[-175,-65,-310,-195], cami2:[285,375,-345,-255], kule:[112,148,-290,-250], kale:[120,360,-385,-315], kilise:[-245,-175,-260,-220], kilise2:[145,215,-280,-240], msb:[-225,115,-275,-225], inci:[-180,-120,-290,-230], minare:[-225,-155,-265,-195], burc:[-145,-95,-315,-265], tapinak:[140,200,-255,-210], cevher:[-330,280,-230,-150], baca:[350,500,-240,-180], silo:[285,410,-225,-195], depo:[150,190,-210,-170] };

  /* ---------- Zemin boyası ---------- */
  let zm=null; const UZ={ uL:{value:null}, uN:{value:5}, uT:{value:0}, uGe:{value:0} };
  function zemin(){ const m=X.karli(mat('#fff',{roughness:1})), eski=m.onBeforeCompile; m.onBeforeCompile=s=>{ eski(s); Object.assign(s.uniforms,UZ); s.fragmentShader='uniform sampler2D uL;uniform float uN,uT,uGe;\n'+s.fragmentShader.replace('\ndiffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.5,1.18,.75),uK.y);',`
{vec2 zp=vec2(kW.x,kW.z-560.);vec2 ad=vec2(zp.x/${AX}.+${NX/2}.,(${Z0}.-zp.y)/${AZ}.);vec2 hc=floor(ad),ic=fract(ad)*vec2(${AX}.,${AZ}.);
float sis=clamp(fwidth(zp.x)*.6+fwidth(zp.y)*.25,.02,6.);
if(vUp>.5&&ad.y>0.&&ad.y<uN&&ad.x>0.&&ad.x<${NX}.){vec4 L=texture2D(uL,(hc+.5)/vec2(${NX}.,20.));vec2 k=min(ic,vec2(${AX}.,${AZ}.)-ic);float e=min(k.x,k.y),yol=1.-smoothstep(3.6-sis,3.6+sis,e),kal=1.-smoothstep(5.4-sis,5.4+sis,e);
if(L.a>.9){vec3 z=mix(diffuseColor.rgb,L.rgb,.78)*(.93+.1*kn(zp*.4));z=mix(z,vec3(.52,.52,.49),kal);z=mix(z,vec3(.13,.14,.145),yol);float cz=(1.-smoothstep(.16,.16+sis,e))*step(.45,fract((k.x<k.y?zp.y:zp.x)/7.));z=mix(z,vec3(.62),cz*yol*.8);diffuseColor.rgb=z;}}
else if(uT>.5&&vUp>.5&&zp.y<${Z0}.-uN*${AZ}.){vec2 t=zp/vec2(120.,74.);t.x+=floor(t.y)*.37;vec2 h=floor(t),f=fract(t);float r=kh(h),s=.5+.5*sin((r>.5?zp.x:zp.y)*1.3);vec3 c=r<.25?vec3(.42,.46,.2):r<.45?vec3(.62,.55,.27):r<.6?vec3(.36,.27,.17):r<.8?vec3(.27,.4,.17):vec3(.5,.52,.25);c*=.86+.2*s*smoothstep(1.6,.4,sis);vec2 b=min(f,1.-f)*vec2(120.,74.);c=mix(c,uT>1.5&&r>.5?vec3(.2,.32,.36):vec3(.2,.29,.13),1.-smoothstep(1.4,2.6+sis,min(b.x,b.y)));diffuseColor.rgb=mix(diffuseColor.rgb,c*c*1.5+c*.25,.85);}}
diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.5,1.18,.75),uK.y);`).replace('uK.x*smoothstep(.15,.7,vUp)','uK.x*smoothstep(.15,.7,vUp)*(.45+.5*kn(kW.xz*.05))'); }; m.customProgramCacheKey=()=>'zemin'; return m; }

  /* ---------- Ev cephesi: dört çeşit, iki kat pencere, kapı ---------- */
  const evTex=f=>canvasTex(512,128,(c,w,h)=>{ c.fillStyle=f?'#000':'#f6f2ea'; c.fillRect(0,0,w,h); const q=rng('ev',1); for (let v=0;v<4;v++){ const o=v*128; if (!f){ c.fillStyle='rgba(0,0,0,.16)'; c.fillRect(o,h-9,128,9); c.fillRect(o,0,128,5); } for (let y=0;y<2;y++) for (let x=0;x<3;x++){ const X0=o+14+x*37, Y0=14+y*54, L=q()<.5; if (y===1&&x===v%3){ c.fillStyle=f?'#000':['#6b3f2a','#2f5a6b','#7a2f26','#3c4a3a'][v]; c.fillRect(X0,Y0+4,26,44); continue; } if (f){ if (L){ c.fillStyle=q()<.7?'#ffd58a':'#fff0c8'; c.fillRect(X0+3,Y0,20,27); } continue; } c.fillStyle='#fff'; c.fillRect(X0,Y0-3,26,33); c.fillStyle='#43596a'; c.fillRect(X0+3,Y0,20,27); c.fillStyle='#fff'; c.fillRect(X0+12,Y0,2,27); if (v%2){ c.fillStyle=['','#3f6b52','','#4a6684'][v]; c.fillRect(X0-6,Y0-2,6,31); c.fillRect(X0+26,Y0-2,6,31); } if (v===2&&!y){ c.fillStyle='#8a8f8c'; c.fillRect(X0-4,Y0+24,34,3); } } } });
  let evM=null; function evMat(){ if (evM) return evM; const e=evTex(1); e.colorSpace=T.SRGBColorSpace; evM=new T.MeshStandardMaterial({map:evTex(0),emissive:'#ffe2b0',emissiveMap:e,emissiveIntensity:0,roughness:.95}); evM.onBeforeCompile=s=>{ s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
#ifdef USE_INSTANCING
float cR=floor(fract(sin(dot(instanceMatrix[3].xz,vec2(12.99,78.23)))*43758.5)*4.);vec2 cU=abs(normal.y)>.5?vec2(.004,.5):vec2((uv.x+cR)*.25,uv.y);vMapUv=cU;vEmissiveMapUv=cU;
#endif`); }; X.doku(evM); return evM; }
  // beşik çatı: taban 1x1, yükseklik 1, saçaklı
  const catiGeo=()=>{ const g=new T.BufferGeometry(), a=.58, y=0, q=new T.BoxGeometry(.09,.75,.11).toNonIndexed(), baca=q.translate(.27,.85,-.16).attributes.position.array; g.setAttribute('position',new T.Float32BufferAttribute([-a,y,a, a,y,a, a,1,0, -a,y,a, a,1,0, -a,1,0, a,y,-a, -a,y,-a, -a,1,0, a,y,-a, -a,1,0, a,1,0, a,y,a, a,y,-a, a,1,0, -a,y,-a, -a,y,a, -a,1,0, ...baca],3)); g.computeVertexNormals(); return g; };

  /* ---------- Kuruluş ---------- */
  let H=null;
  X.cevre=(G,t,k,ek)=>{ const r=rng('cevre',t.id), A=az(), duz=t.hill<=.2, gok=duz&&t.city[3]>.2, NZ=gok?15:duz?7:5, coll=COL.includes(k), out={}; H={G,k,t,oto:[],dalga:[]};
    if (!zm){ zm=zemin(); X.zem=C.port.children.find(o=>o.isMesh&&o.material===X.land&&!X.hills.some(h=>h[0]===o)); if (X.zem) X.zem.material=zm; }
    zm.color.set(t.land); UZ.uN.value=NZ; UZ.uT.value=coll||['aus','nar'].includes(k)||gok?0:k==='rot'?2:1;
    const dolu=[...ek.map(e=>YER[e]).filter(Boolean),...X.yerAlan(t.y)], engel=(x0,x1,z0,z1)=>dolu.some(d=>x0<d[1]&&x1>d[0]&&z0<d[3]&&z1>d[2]);
    // adaları dağıt: merkeze yakın olan yüksek bina, sonra evler, arada park ve saha
    const L=[]; for (let j=0;j<NZ;j++) for (let i=0;i<NX;i++){ const x=(i-NX/2+.5)*AX, z=Z0-(j+.5)*AZ; L.push({i,j,x,z,s:Math.abs(x+40)/900+j*(gok?.1:.22)+r()*.75,tur:engel(x-AX/2+4,x+AX/2-4,z-AZ/2+4,z+AZ/2-4)?'park':null}); }
    L.sort((a,b)=>a.s-b.s); let nb=Math.ceil(t.city[0]*(gok?2.6:1.25)/2.2), ne=Math.ceil(t.ev/4.2); const say=L.length*.94; let c=0; for (const a of L){ if (a.tur){ continue; } c++; const u=r(); if (u<.05){ a.tur='park'; continue; } if (u<.065){ a.tur='saha'; continue; } if (u<.085){ a.tur='oto'; continue; } if (nb>0&&(ne<=0||r()<.18+.75*nb/(nb+ne))){ a.tur='bina'; nb--; } else if (ne>0){ a.tur='ev'; ne--; } else a.tur=c<say?'bos':'bos'; }
    const px=new Uint8Array(NX*20*4), R=new T.Color(), renk={ park:coll?'#c9b27c':'#5f8a45', saha:'#3f8a45', oto:'#55595a', bina:'#9b9a92', ev:coll?'#cdb486':t.land, bos:t.land };
    const bina=[], ev=[], cati=[], agac=[], cam=[], park=[], cizgi=[], direk=[], hav=[], tepe=['dag','kar'];
    const bitki=(x,z,w)=>{ if (coll||k==='aus') return; (r()<.72?agac:cam).push([x,3+w*.75,z,w,w*(r()*.3+.9),w,r()*6]); };
    for (const a of L){ const o=(a.j*NX+a.i)*4; R.set(renk[a.tur]); px[o]=R.r*255; px[o+1]=R.g*255; px[o+2]=R.b*255; px[o+3]=a.tur==='bos'?0:255; const {x,z}=a;
      if (a.tur==='bina'){ const m=r(); let [,p,q,sk]=t.city, h=()=>(p+r()*(q-p))*(r()<sk?1.9+r():1)*(gok&&a.j>7?.7:1); if (m<.45) for (const s of [-1,1]) bina.push([x+s*15,0,z,22+r()*5,h(),24+r()*8]); else if (m<.8) for (const s of [-1,0,1]) bina.push([x+s*19.5,0,z+(r()-.5)*4,15+r()*3,h(),20+r()*9]); else { const y=h(); bina.push([x,0,z,48,y*.35,30],[x-8,0,z-2,20,y*1.15,20]); } for (const b of bina.slice(-3)) if (b[1]===0) b[1]=3+b[4]/2; for (const s of [-1,1]) if (r()<.6) bitki(x+s*28,z+17*(r()<.5?1:-1),3); }
      else if (a.tur==='ev'){ for (const zz of [-1,1]) for (let e=0;e<3;e++){ if (r()<.07) { bitki(x-19+e*19,z+zz*10,4+r()*2); continue; } const w=10+r()*3.6, d=9+r()*2.4, y=7+r()*2.4, xx=x-19.5+e*19.5+(r()-.5)*2, zy=z+zz*9.5; ev.push([xx,3+y/2,zy,w,y,d]); cati.push([xx,3+y,zy,w,2.8+r()*1.4,d]); if (r()<.5) bitki(xx+7+r()*3,z+zz*3,2.2+r()*1.6); } }
      else if (a.tur==='park'){ for (let e=0;e<13;e++) bitki(x+(r()-.5)*54,z+(r()-.5)*30,3.2+r()*3); }
      else if (a.tur==='saha'){ cizgi.push([x,3.12,z,46,.06,.5],[x,3.12,z+14,46,.06,.5],[x,3.12,z-14,46,.06,.5],[x-23,3.12,z,.5,.06,28],[x+23,3.12,z,.5,.06,28],[x,3.12,z,.5,.06,28],[x-23,4.4,z,.4,2.6,8],[x+23,4.4,z,.4,2.6,8]); for (const s of [-1,1]) for (const q of [-1,1]){ direk.push([x+s*24,10,z+q*15,.5,15,.5]); hav.push([x+s*24,18,z+q*15]); } }
      else if (a.tur==='oto') for (let e=0;e<2;e++) for (let f=0;f<14;f++) if (r()<.8) park.push([x-25+f*3.8,3.8,z-8+e*16,1.9,1.3,4.4]);
      if (a.tur==='ev'||a.tur==='bina') for (let e=0;e<4;e++) if (r()<.55*A) park.push([x+(r()-.5)*50,3.75,z+(r()<.5?1:-1)*(AZ/2-2.7),4.3,1.3,1.8]); }
    const lt=new T.DataTexture(px,NX,20,T.RGBAFormat); lt.magFilter=lt.minFilter=T.NearestFilter; lt.needsUpdate=true; UZ.uL.value?.dispose(); UZ.uL.value=lt; H.lt=lt; H.yollar=NZ;
    out.city=bina; out.ev=ev;
    const kar=o=>X.karli(mat('#fff',{roughness:1,...o}));
    inst(G,C.BOX,evMat(),ev,k==='nar'||k==='rot'?['#a5472f','#c98a3a','#efeee6','#8f3a2e','#d9d2c2']:['#fbf6ea','#f3e2c6','#ecd0b4','#e3e8e2','#f0d9d0'],true); inst(G,catiGeo(),kar(),cati,k==='nar'||k==='rot'||k==='ham'?['#5a4a44','#7a4a3a','#4a4f54']:['#a8492e','#b5553a','#944028','#a35a40'],true);
    inst(G,C.BOX,mat('#fff',{roughness:.35,metalness:.25}),park,['#e8eae6','#2a3034','#9aa4a8','#b5322a','#2f5f8a','#c9b78a']); inst(G,C.BOX,mat('#f2f4ef'),cizgi); inst(G,C.BOX,mat('#8d9698'),direk); if (hav.length) X.isik(G,hav,'#f4f8ff',30);

    /* rıhtım ile demiryolu arasındaki şerit: ağaç sırası, bekleyen dorseler, istif ve aydınlatma direkleri */
    if (!ek.includes('cevher')){ for (let i=0;i<70*A;i++) bitki(-1180+i*34/A+r()*8,-171-r()*3,3+r()*1.6); const ds=[], pl=[]; for (let i=0;i<46*A;i++){ const x=(i%2?1:-1)*(470+r()*620); ds.push([x,5.2,-150-r()*12,2.6,2.8,12.4]); pl.push([x+(r()-.5)*40,3.8,-138-r()*6,5+r()*4,1.4+r()*1.6,4]); } inst(G,C.BOX,mat('#fff'),ds,['#d9dcd8','#b5322a','#2f6f8f','#d9b04a']); inst(G,C.BOX,mat('#fff',{roughness:1}),pl,['#a97c4a','#8d9698','#c9b78a']); const lp=[], lu=[]; for (let i=0;i<34;i++){ const x=-1150+i*69; lp.push([x,8,-189.4,.3,10,.3],[x,12.9,-191,.25,.25,3.2]); lu.push([x,12.6,-192.4]); } inst(G,C.BOX,mat('#7d8688'),lp); X.isik(G,lu,'#ffdf9e',12); }

    /* ağaçlar ve orman */
    const pal=t.land==='#3f7a3f'?['#2f7a3c','#3f8a45','#2a6a35','#4f9448']:['#48703c','#5d8542','#3b6236','#6a8a45'];
    if (!coll&&k!=='aus'){ const n=Math.round((duz?0:k==='nar'?1200:5200)*A); for (let i=0;i<n;i++){ const [h]=X.hills[(r()*16)|0], u=r()*6.283, v=.1+r()*1.1, w=4.5+r()*4, y=h.position.y+Math.cos(v)*h.scale.y*.97, xx=h.position.x+Math.sin(v)*Math.cos(u)*h.scale.x*.97, zz=h.position.z+Math.sin(v)*Math.sin(u)*h.scale.z*.97; if (y<10||zz<h.position.z-10||(zz>-470&&y<18)) continue; const kume=Math.sin(xx*.021+1)+Math.sin(zz*.034+xx*.008); if (kume<-.35&&r()<.8) continue; ((kume>.7?r()<.65:r()<.25)||k==='nar'||k==='van'?cam:agac).push([xx,y+w*.35,zz,w,w*(.8+r()*.4),w,u]); }
      if (duz) for (let i=0;i<700*A;i++){ const w=4+r()*3, z=Z0-NZ*AZ-20-r()*(440); if (z<-1000) continue; const sr=Math.round(z/74)*74; agac.push([-1250+r()*2500,3+w*.7,sr+(r()-.5)*5,w,w,w,r()*6]); } }
    X.agac(G,agac,pal,'yap',true); X.agac(G,cam.map(o=>[o[0],o[1]+o[4]*.3,o[2],o[3]*.68,o[4]*2.1,o[5]*.68,o[6]]),['#2f5a34','#3a6a3c','#274d2f'],'cam',true);

    /* uzak sırtlar ve arkadaki ova: ufukta boş deniz kalmaz */
    if (t.hill>.02){ const l=[]; for (let i=0;i<11;i++) l.push([-2300+i*460+r()*160,-14,-1500-r()*420,520+r()*160,Math.min(210,(95+r()*70)*t.hill+25),300,r()*.6]); inst(G,X.tepe,X.uzm??=X.karli(mat('#fff',{userData:{orman:1},roughness:1})),l); X.uzm.color.set(t.land).multiplyScalar(.9); }
    const ts=X.tesis?.(t.id), pj=ts?X.tesisYer(t.id,'plaj'):null, mr=ts?X.tesisYer(t.id,'marina'):null;
    { const o=box(G,X.ovm??=X.karli(mat('#fff',{roughness:1})),0,-4.4,-2500,9000,14,3000); X.ovm.color.set(t.land); o.castShadow=false; for (const s of [-1,1]) if (s>0?!(t.k||t.a?.length>1):!t.a) box(G,X.ovm,s*2700,-4.4,-640,2800,14,760).castShadow=false; }

    /* plaj ve marina: rıhtımın iki yanı */
    const vin=ek.includes('vinc'), bx=pj??(vin?-1010:-760), mx=mr??(vin?800:640), sg=new T.PlaneGeometry(420,70,40,8), sp=sg.attributes.position; sg.rotateX(-Math.PI/2); for (let i=0;i<sp.count;i++){ const x=sp.getX(i), z=sp.getZ(i), u=(z+35)/70; sp.setY(i,3.4-u*u*5.4-Math.pow(Math.abs(x)/210,6)*3.4+Math.sin(x*.07)*.25*u); } sg.computeVertexNormals(); const kum=new T.Mesh(sg,X.karli(mat(k==='aus'?'#d9a578':'#e3cf9f',{roughness:1}))); kum.position.set(bx,0,-78); kum.receiveShadow=true; if (!ts||pj!=null) G.add(kum);
    if (ts?pj!=null:!['nar','rot'].includes(k)){ const sm=[], sd=[], sz=[]; for (let i=0;i<34;i++){ const x=bx-170+r()*340, z=-101+r()*26, y=3.2-Math.pow((z+113)/70,2)*5.4; sd.push([x,y+1.6,z,.16,3.2,.16]); sm.push([x,y+3.3,z,2.6,.9,2.6]); sz.push([x+2.4,y+.4,z,.9,.3,2.6]); } inst(G,C.BOX,mat('#f2f2ec'),sd); inst(G,new T.ConeGeometry(1,1,10),mat('#fff'),sm,['#d9402f','#f2c230','#2f8fb5','#f6f3ea','#e8763a'],true); inst(G,C.BOX,mat('#fff'),sz,['#f6f3ea','#8fc4d4']); }
    if (!ts||mr!=null){ const dk=mat('#a98a64',{roughness:1}), w=mat('#f4f5f2',{roughness:.35}), g=new T.Group(), dir=[], ms=[], hl=[], kb=[]; box(g,dk,0,3,-60,150,.6,4); for (let i=0;i<5;i++){ const x=-64+i*32; box(g,dk,x,2.6,-34,2.6,.5,56); for (let j=0;j<7;j++) for (const s of [-1,1]){ if (r()<.16) continue; const b=8+r()*5, z=-56+j*8; hl.push([x+s*(2+b/2),1.4,z,b,1.7,2.9]); kb.push([x+s*(2+b*.42),2.7,z,b*.42,1,2]); if (r()<.6){ ms.push([x+s*(2+b*.5),2+b*.85,z,.16,b*1.7,.16],[x+s*(2+b*.33),3.6,z,b*.4,.45,.5]); } } dir.push([x,4.4,-6,.5,3,.5]); } inst(g,C.BOX,w,hl,['#f4f5f2','#e9ecec','#1f3f66','#f4f5f2','#7a2a22']); inst(g,C.BOX,mat('#e2e6e4'),kb); inst(g,C.BOX,mat('#d9dcd8',{metalness:.4}),ms); inst(g,C.BOX,mat('#e8b820'),dir); const kl=mat('#efe7d6'); box(g,kl,-10,7,-76,46,8,14); box(g,mat('#a5472c'),-10,11.6,-76,49,1.2,17); box(g,mat('#2a4a58'),-10,7.4,-68.9,40,3.6,.3); // mendirek
      const ks=[]; for (let i=0;i<46;i++) ks.push([i<30?-88+i*6:92,-.2+r()*1.4,i<30?10+(i%3)*2:4-(i-30)*5,5+r()*3,4+r()*2.4,5+r()*3,r()*6]); inst(g,new T.IcosahedronGeometry(1,0),mat('#7d7c72',{roughness:1,flatShading:true}),ks,null,true); g.position.set(mx,0,-54); G.add(g); X.isik(G,[[mx-76,7,-44],[mx+90,7,-44],...Array.from({length:5},(_,i)=>[mx-64+i*32,6,-60])],'#ffe2a8',13); }
    // rıhtım ile bulvar arasında kalan kıyı: yürüyüş yolu
    for (const s of [-1,1]) box(G,mat('#b9b7ac',{roughness:1}),s*760,3.05,-128,600,.5,7);

    /* demiryolu ve yük treni */
    if (!ts||ts.ray){ const rl=mat('#8b8f8e',{metalness:.6,roughness:.4}); box(G,mat('#6f685c',{roughness:1}),0,3.2,-180,2500,.5,7); for (const z of [-179.2,-180.8]) box(G,rl,0,3.65,z,2500,.3,.22); inst(G,C.BOX,mat('#4d463e',{roughness:1}),Array.from({length:Math.round(400*A)},(_,i)=>[-1240+i*6.2/A,3.5,-180,.7,.16,3.4]));
      const tr=new T.Group(), y=mat('#c2411d'), kr=mat('#23282b'); box(tr,y,0,2.9,0,16,3,3); box(tr,mat('#f2c230'),8.05,2,0,.2,1.2,3); box(tr,mat('#1c2b33'),5.5,4.6,0,3.4,1.2,2.8); box(tr,y,-2,4.6,0,8,.6,2.4); box(tr,kr,0,1,0,16.4,.7,2.6); const vg=[], ku=[]; for (let i=0;i<20;i++){ const x=-16.5-i*14; vg.push([x,1,0,13,.7,2.5]); if (i%6!==4) ku.push([x,2.75,0,12.2,2.7,2.5]); } const a=[...vg], b=[...ku]; inst(tr,C.BOX,kr,a); inst(tr,C.BOX,C.kutuM?.()||mat('#fff'),b,C.BOXC); const l=X.glow('#fff6d0',.5); l.position.set(8.3,3.2,0); tr.add(l); tr.position.set(0,3.6,-180); G.add(tr); H.tren=tr; H.tl=l; }

    /* sokaklarda dolaşan araçlar */
    { const n=Math.round((gok?120:70)*A), q=new T.InstancedMesh(C.BOX,mat('#fff',{roughness:.35,metalness:.25}),n), c=new T.Color(); for (let i=0;i<n;i++){ q.setColorAt(i,c.set(['#eef0ea','#23282b','#c2311d','#d9b04a','#2f6f8f'][r()*5|0])); H.oto.push({d:r()<.5,i:1+(r()*(NX-2)|0),j:r()*Math.min(NZ,6)|0,u:r(),v:7+r()*6,s:r()<.5?1:-1}); } q.frustumCulled=false; G.add(q); H.ot=q; const pt=C.pts(n,'#ffe9b8',3.6,.9); pt.frustumCulled=false; G.add(pt); H.of=pt; }
    /* yüksek gerilim hattı */
    if (!gok&&t.hill>.02){ const d=[], pos=[]; for (let i=0;i<13;i++){ const x=-1200+i*200, z=-448, y0=3; d.push([x,y0+19,z,1.1,38,1.1],[x,y0+31,z,13,.7,.7],[x,y0+25,z,17,.7,.7]); if (i) for (const o of [-8,8]) for (let s=0;s<8;s++){ const f=u=>[x-200+200*u,y0+25-Math.sin(u*3.14)*5,z+o*.15]; pos.push(...f(s/8),...f((s+1)/8)); } } inst(G,C.BOX,mat('#a7aeae',{metalness:.4}),d); const lg=new T.BufferGeometry(); lg.setAttribute('position',new T.Float32BufferAttribute(pos,3)); G.add(new T.LineSegments(lg,new T.LineBasicMaterial({color:'#4a5254',transparent:true,opacity:.6}))); }
    /* koydaki yelkenliler */
    H.yel=[]; const ye=mr??pj; if (ts?ye!=null:!['nar'].includes(k)) for (let i=0;i<(ts?3:6);i++){ const q=new T.Group(), g1=new T.BufferGeometry(); g1.setAttribute('position',new T.Float32BufferAttribute([0,2,0, 0,17,0, -7,2.6,.9, .5,2,0, .5,14,0, 5,1.6,-.7],3)); g1.computeVertexNormals(); q.add(new T.Mesh(g1,X.ylm??=mat('#fbfaf4',{side:T.DoubleSide,roughness:.8}))); box(q,mat(['#f4f5f2','#1f3f66','#b5322a'][i%3]),0,.9,0,12,1.5,3); box(q,mat('#c9cfca'),0,9,0,.2,16,.2); G.add(q); H.yel.push({q,x:ts?ye-170+i*170:[-880,-560,560,820,-1050,1020][i],z:(ts?30:-20)+(i%2)*110,a:r()*6}); }
    return out; };

  /* ---------- Hareket ---------- */
  function adim(dt,night){ if (!H||!C.port.visible||H.G.parent!==C.port) return; const t=C.time, hz=calm?.3:1; if (evM) evM.emissiveIntensity=night*.9;
    if (H.tren){ const u=(t*13*hz+700)%4900, k=u<2180?u:u<2450?2180:u<4630?4630-u:0; H.tren.position.x=-950+k; H.tl.visible=night>.35; /* raylar boyunca gidip gelir, uçlarda bekler */ }
    const K=H.of.geometry.attributes.position; H.of.visible=night>.35; H.oto.forEach((o,i)=>{ const U=o.d?NX*AX:H.yollar*AZ; o.u=(o.u+o.v*dt*hz/U)%1; const w=o.s*(o.u-.5)*U, x=o.d?w:(o.i-NX/2)*AX+o.s*1.7, z=o.d?Z0-(o.j+1)*AZ-o.s*1.7:Z0-H.yollar*AZ/2+w; H.ot.setMatrixAt(i,M.compose(P.set(x,3.9,z),Q.setFromEuler(E.set(0,0,0)),o.d?SC.set(4.3,1.4,1.9):SC.set(1.9,1.4,4.3))); K.setXYZ(i,o.d?x+o.s*2.3:x,4.2,o.d?z:z+o.s*2.3); }); H.ot.instanceMatrix.needsUpdate=true; if (H.of.visible) K.needsUpdate=true;
    H.yel.forEach((o,i)=>{ const a=o.a+t*.025*hz; o.q.position.set(o.x+Math.cos(a)*90,Math.sin(t*1.1+i)*.3,o.z+Math.sin(a)*34); o.q.rotation.set(Math.sin(t*.8+i)*.05+.08,-a-1.57,0); }); }
  const base=X.step; X.step=(dt,n=0,dk=0)=>{ base(dt,n,dk); adim(dt,n); };
})();
