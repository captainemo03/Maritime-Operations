// 3D sahnenin ekleri: yeni kameralar, kanal ve boğaz geçişleri, demir, ikmal, kurtarma, yanaşma ve köprüüstü göstergeleri.
(() => {
  const X=Scene3D.X, C=Scene3D._, {T,V3,mat,box,cyl,pts,stack,BOX,BOXC,lerp,col,height,U,orbit,cur,tgt,calm}=C;
  const sm=(a,b,x)=>{ const t=clamp((x-a)/(b-a),0,1); return t*t*(3-2*t); }, M4=new T.Matrix4(), Q=new T.Quaternion(), P0=new V3(), S0=new V3();
  let K=null, extra={}; // K: etkin geçiş sahnesi { k, g, p, step }
  const free=g=>{ g.parent?.remove(g); g.traverse(o=>{ if(o.geometry&&o.geometry!==BOX) o.geometry.dispose(); o.material?.map?.dispose?.(); o.material?.dispose?.(); }); };
  const inst=(g,geo,m,list,colr)=>{ const q=new T.InstancedMesh(geo,m,list.length); list.forEach((l,i)=>{ q.setMatrixAt(i,M4.compose(P0.set(l[0],l[1],l[2]),Q.setFromAxisAngle(S0.set(0,1,0),l[6]||0),new V3(l[3],l[4],l[5]))); if(colr) q.setColorAt(i,col(colr[i%colr.length])); }); q.frustumCulled=false; g.add(q); return q; };
  const line=(g,c,a,o=1)=>{ const l=new T.Line(new T.BufferGeometry().setFromPoints(a),new T.LineBasicMaterial({color:c,transparent:o<1,opacity:o})); l.frustumCulled=false; g.add(l); return l; };
  const tube=(g,m,a,r)=>{ const t=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(a),24,r,6),m); g.add(t); return t; };
  // uzak ve yakın trafikteki basit gemiler
  function boat(L,B,c,kind,ad){
    const g=new T.Group(), H=Math.max(3,L*.045), s=new T.Shape(); s.moveTo(-L/2,-B/2); s.lineTo(L*.3,-B/2); s.quadraticCurveTo(L*.43,-B*.42,L/2,0); s.quadraticCurveTo(L*.43,B*.42,L*.3,B/2); s.lineTo(-L/2,B/2); s.closePath();
    const h=new T.Mesh(new T.ExtrudeGeometry(s,{depth:H+6,bevelEnabled:false}),mat(c)); h.rotation.x=-Math.PI/2; h.position.y=-6; g.add(h); if(kind==='x') return g; const w=mat('#eef0ea'), d=mat('#1c2b33');
    if(kind==='ferry'){ const wn=g.userData.win=mat('#1c2b33',{emissive:'#ffdf9e',emissiveIntensity:0}); box(g,w,0,H+1.6,0,L*.82,3,B*.86); box(g,wn,0,H+1.8,0,L*.8,1,B*.88); if(L>40) box(g,wn,0,H+4.6,0,L*.58,.9,B*.72); box(g,w,0,H+4.4,0,L*.6,2.6,B*.7); box(g,mat('#d23a26'),-L*.06,H+7.6,0,4,4,3); }
    else { const wn=g.userData.win=mat('#1c2b33',{emissive:'#ffcf85',emissiveIntensity:0}), hh=L*.085, n=Math.max(3,Math.round(hh/3)), q=hh/n; for(let i=0;i<n;i++){ const k=1-i*.05; box(g,w,-L*.385,H+q*(i+.5),0,L*.062*k,q*.94,B*.76*k); box(g,wn,-L*.385,H+q*(i+.62),0,L*.062*k+.3,q*.26,B*.7*k); } box(g,w,-L*.378,H+hh+1.3,0,L*.04,2.6,B*.5); box(g,wn,-L*.378,H+hh+1.7,0,L*.04+.4,1.1,B*.48); box(g,w,-L*.375,H+hh+.3,0,3.4,.8,B*1.02); cyl(g,w,-L*.385,H+hh+5.5,0,.5,.3,6,6); box(g,w,-L*.385,H+hh+7,0,.4,.4,5);
      box(g,w,-L*.437,H+hh*.32,0,L*.034,hh*.64,B*.42); box(g,mat('#d23a26'),-L*.437,H+hh*.82,0,L*.026,hh*.36,B*.24); box(g,d,-L*.437,H+hh*1.03,0,L*.026,hh*.07,B*.24); cyl(g,w,L*.44,H+5,0,.45,.3,10,6); const af=new T.Mesh(h.geometry,mat('#8c2c22')); af.rotation.x=-Math.PI/2; af.position.y=-6; af.scale.set(1.001,1.004,.62); g.add(af); if(!ad) box(g,w,L*.02,H*.62,0,L*.13,H*.26,B+.25);
      if(kind==='cont'){ const l=[]; for(let i=0;i<Math.floor(L*.76/14);i++) for(let r=0;r<Math.floor(B/2.7);r++) for(let k=0;k<3+(i*5+r)%2;k++) l.push([-L*.32+i*14,H+1.6+k*2.6,(r-(Math.floor(B/2.7)-1)/2)*2.6]); stack(g,l,[12.2,2.5,2.4]); }
      else if(kind==='tank'){ for(const z of[-1,1]) box(g,mat('#b5533f'),L*.04,H+1.5,z*B*.08,L*.74,.8,.8); box(g,mat('#c9cfcc'),0,H+1.6,0,1,1,B*.9); cyl(g,w,L*.03,H+6,0,.8,.7,11,8); box(g,mat('#e0a020'),L*.03+6,H+11.5,0,13,.8,.8); }
      else for(let i=0;i<5;i++){ box(g,mat('#a34a35'),-L*.24+i*L*.135,H+1.2,0,L*.1,2.2,B*.62); if(i&&L<200){ cyl(g,w,-L*.24+(i-.5)*L*.135,H+6,0,1.3,1.2,12,8); box(g,mat('#e0a020'),-L*.24+(i-.5)*L*.135+7,H+12.5,0,17,1.1,1.1); } } }
    WN.push(g.userData.win); if(WN.length>80) WN.shift(); return C.bake(g);
  }
  X.boat=boat; const WN=[];
  // gece yanan ışık öbeği: tek çizimde yüzlerce lamba
  function isik(g,list,c,size){ const q=pts(list.length,c,size,0), a=q.geometry.attributes.position; list.forEach((p,i)=>a.setXYZ(i,...p)); q.material.blending=T.AdditiveBlending; q.material.fog=false; q.visible=false; g.add(q); (g.userData.isik??=[]).push(q); return q; }
  X.isik=isik; X.halogece=g=>{ const n=U.night.value; g.userData.isik?.forEach(q=>{ q.visible=n>.1; q.material.opacity=n; }); };
  function gece(k){ const n=U.night.value; k.g.userData.isik?.forEach(q=>{ q.visible=n>.1; q.material.opacity=n; }); k.ex?.forEach(q=>{ const w=q.userData.win; if(w) w.emissiveIntensity=n*1.1; }); }
  const bob=(q,x,z,k=1)=>{ q.position.set(x,height(clamp(x,-900,900),clamp(z,-900,900))*.3*k,z); q.rotation.z=Math.sin(C.time*.6+x)*.006*k; };

  /* ---------- Süveyş ---------- */
  function suez(o){
    const g=new T.Group(), hw=Math.max(92,C.S.B/2+66), W=o.s>0?1:-1, sand=mat('#d9bd85',{roughness:1}), sl=mat('#b8a179',{roughness:1}), r=rng('suez');
    for(const s of[1,-1]){ box(g,sand,0,-6,s*(hw+780),9000,20,1500); const e=box(g,sl,0,-1,s*(hw+22),9000,1.4,34); e.rotation.x=-s*.3; }
    const dn=[]; for(let i=0;i<46;i++) dn.push([-2700+r()*5400,2,-W*(hw+160+r()*900),120+r()*170,9+r()*20,60+r()*80,r()*3]); inst(g,new T.SphereGeometry(1,14,8),sand,dn);
    const fd=[]; for(let i=0;i<26;i++) fd.push([-2700+i*210,4.2,W*(hw+150),190,.6,150]); inst(g,BOX,mat('#fff',{roughness:1}),fd,['#6f8f4a','#87a357','#5d7d42']);
    const tk=[],lf=[]; for(let i=0;i<190;i++){ const x=-2600+r()*5200,z=W*(hw+48+r()*220),h=9+r()*6; tk.push([x,3+h/2,z,.45,h,.45]); lf.push([x,3.6+h,z,4.6,2.1,4.6]); } inst(g,new T.CylinderGeometry(1,1.3,1,6),mat('#7a5a3a'),tk); inst(g,new T.ConeGeometry(1,1,7),mat('#3f7a3f',{flatShading:true}),lf);
    const hs=[]; for(let i=0;i<150;i++){ const h=6+r()*13; hs.push([-2500+r()*5000,4+h/2,W*(hw+290+r()*260),12+r()*12,h,11+r()*9]); } inst(g,BOX,mat('#fff'),hs,['#e2d3b4','#d6c39c','#ece2cd','#c9b48a']);
    const po=[]; for(let i=0;i<90;i++) for(const s of[1,-1]) po.push([-2700+i*60,6,s*(hw+36),.5,5,.5]); inst(g,BOX,mat('#f2f2ec'),po); isik(g,po.map(p=>[p[0],9,p[2]]),'#ffe2a0',13); isik(g,hs.map((p,i)=>[p[0],p[1]*.8,p[2]-W*7]).filter((_,i)=>i%2),'#ffc878',9);
    // El Kantara asma köprüsü
    const b=new T.Group(), w=mat('#e7ebea'), z0=Math.max(202,hw+26); box(b,w,0,72,0,16,3,z0*2+2400); for(const s of[1,-1]){ for(const x of[-8,8]) box(b,w,x,77,s*z0,5,154,7); box(b,w,0,128,s*z0,20,6,7); box(b,w,0,66,s*z0,20,5,8); for(let k=1;k<13;k++) for(const d of[1,-1]) for(const x of[-7,7]) line(b,'#dfe6e6',[new V3(x,150-k*2,s*z0),new V3(x,74,s*z0+d*k*z0/13)],.8); for(let k=1;k<9;k++) box(b,w,0,35,s*(z0+k*130),7,70,6); } g.add(b);
    const cv=[[640,'cont','#1f5f9c',330,48],[1300,'tank','#23282b',270,46],[-680,'bulk','#2f5d49',225,32],[-1350,'cont','#7a2a22',300,42]].map(([x,k,c,L,B])=>{ const q=boat(L,B,c,k); q.userData.x=x+(x>0?1:-1)*C.S.L*.3; C.sea.add(q); return q; });
    const pt=boat(20,6,'#c2551d','ferry'); C.sea.add(pt);
    return { g, ex:[...cv,pt], cam:{e:.2,r:320,a:.62}, spd:.75, step(p){ g.position.x=lerp(1150,-1500,p); cv.forEach(q=>bob(q,q.userData.x,0,.5)); bob(pt,C.S.L*.2-p*60,C.S.B/2+34); } };
  }

  /* ---------- Panama havuzu ---------- */
  function panama(){
    const S=C.S, g=new T.Group(), H=8.6, hw=S.B/2+3.4, CL=S.L+40, top=H+2.4, r=rng('gatun'), con=mat('#b9b8ad',{roughness:.95}), grass=mat('#5f8a48',{roughness:1}), jungle=mat('#2f6238',{roughness:1});
    const water=mat('#1f7072',{roughness:.12,metalness:.25});
    for(const s of[1,-1]){ box(g,con,0,top-15,s*(hw+7),CL+60,30,14); box(g,grass,0,top-16,s*(hw+14+800),7000,30,1600); // yaklaşma kanalı kenarı
      for(const e of[1,-1]) box(g,con,e*(CL/2+30+1500),top-15.2,s*(hw+16),3000,30,4); }
    // ikinci havuz hattı
    box(g,water,0,top-9.6,-(hw+64),CL+900,18,46); for(const e of[1,-1]) box(g,con,0,top-14.4,-(hw+64)+e*28,CL+900,30,9);
    const tr=boat(190,30,'#2b4f7a','cont'); tr.position.set(-40,top-.6,-(hw+64)); g.add(tr);
    const lo=box(g,water,-(CL/2+2500),-.55,0,5000,1,hw*2+34), up=box(g,water,CL/2+2500,H-.5,0,5000,1,hw*2+34);
    const gates=[]; for(const e of[-1,1]) for(const s of[1,-1]){ const q=new T.Group(); q.position.set(e*CL/2,0,s*(hw+1)); const len=hw*1.09+1; box(q,mat('#5d6f6c'),0,(top-14)/2,-s*len/2,1.8,top+14,len); for(let k=0;k<5;k++) box(q,mat('#7d8f8b'),1.2,top-2-k*4,-s*len/2,.6,.6,len); box(q,mat('#e2a522'),0,top+1,-s*len/2,.3,1.2,len); q.userData={s,e}; g.add(q); gates.push(q); }
    const ml=[]; for(const x of[-.36,.36]) for(const s of[1,-1]){ const q=new T.Group(); const w=mat('#dfe4e2',{metalness:.4,roughness:.4}); box(q,w,0,1.8,0,9,2.6,2.6); for(const k of[-3.2,3.2]) box(q,mat('#2d6f8f'),k,3.6,0,2.4,1.6,2.4); q.userData={x:x*S.L,s}; C.sea.add(q); q.userData.l=line(C.sea,'#1b1f20',[new V3(),new V3()]); ml.push(q); }
    box(g,mat('#efece0'),40,top+6,hw+38,46,12,16); box(g,mat('#a8452f'),40,top+13,hw+38,52,2,22); box(g,mat('#efece0'),40,top+17,hw+38,12,7,10); box(g,mat('#a8452f'),40,top+21,hw+38,15,1.6,13);
    const tr1=[]; for(let i=0;i<2600;i++){ const q=(i%2?1:-1)*(hw+(i%2?210:150)+Math.pow(r(),.75)*640), x=-1500+r()*3000, w=5+r()*6; if(Math.abs(q)<hw+230&&Math.sin(x*.02)+Math.sin(x*.047+q*.03)<.2) continue; tr1.push([x,top+3+w*.35,q,w,5+r()*7,w,r()*6]); } inst(g,new T.IcosahedronGeometry(1,2),mat('#fff',{roughness:1}),tr1,['#2f6238','#3b7440','#27552f','#4c8446','#35693a']); { box(g,mat('#6f7270',{roughness:1}),0,top-.9,hw+74,3000,.5,9); box(g,mat('#6f7270',{roughness:1}),130,top-.9,hw+44,8,.5,56); const ar=[], bl=[], br=[]; for(let i=0;i<26;i++) ar.push([-420+i*34+r()*14,top+.3,hw+(i%2?71.8:76.2),4.4,1.6,2]); inst(g,BOX,mat('#fff',{roughness:.4}),ar,['#d23a26','#f2f2ee','#2a5d8f','#e0b030','#8a9296']); for(let i=0;i<11;i++){ const x=-330+i*66+r()*20, h=5+r()*4, z=hw+100+r()*26; bl.push([x,top-1+h/2,z,20+r()*14,h,12]); br.push([x,top-.6+h,z,37,1,15]); } inst(g,BOX,mat('#fff'),bl,['#efece0','#e8d9bd','#dfe6e4']); inst(g,BOX,mat('#a8452f'),br); const pl=[],tg=[]; for(let i=0;i<70;i++){ const s=i%2?1:-1, x=-900+r()*1800, h=11+r()*6, z=s*(hw+(s>0?84:112)+r()*(s>0?70:30)); if(s>0&&Math.abs(x-40)<60) continue; tg.push([x,top+h/2,z,.5,h,.5]); for(let k=0;k<5;k++) pl.push([x+Math.cos(k*1.257)*2.3,top+h-.3,z-Math.sin(k*1.257)*2.3,3.2,.5,.9,k*1.257]); } inst(g,new T.CylinderGeometry(.8,1.2,1,6),mat('#8a6a48'),tg); inst(g,new T.IcosahedronGeometry(1,1),mat('#4d8a45',{roughness:1}),pl); } const hl=[]; for(let i=0;i<24;i++) hl.push([-2300+r()*4600,0,(i%2?1:-1)*(900+r()*500),260+r()*200,70+r()*70,180]); inst(g,X.tepe.clone(),jungle,hl);
    const lm=[]; for(let i=0;i<12;i++) for(const s of[1,-1]) lm.push([-CL/2+i*CL/11,top+7,s*(hw+12),.4,14,.4]); inst(g,BOX,mat('#dfe4e2'),lm); isik(g,lm.map(p=>[p[0],top+14.4,p[2]]),'#fff0c8',17);
    const bub=pts(200,'#eafcfb',5,.6); C.sea.add(bub); const bv=Array.from({length:200},()=>[Math.random(),Math.random()*2-1,Math.random()*2-1]);
    return { g, ex:[...ml,...ml.map(q=>q.userData.l),bub], cam:{e:.42,r:300,a:.7}, spd:.3, step(p,dt){
      const x=p<.3?lerp(CL+150,0,1-(1-p/.3)**1.7):p>.8?-Math.pow((p-.8)/.2,1.6)*(CL+170):0, rise=sm(.4,.68,p)*H; g.position.set(x,-rise,0);
      const back=sm(.31,.39,p), front=sm(.7,.79,p); gates.forEach(q=>{ const cl=q.userData.e<0?back:1-front; q.rotation.y=q.userData.s*lerp(1.5,-.0,cl)*1+q.userData.s*cl*-.32; });
      U.cx.value.set(p>.39?x-CL/2:-1e6, p<.7?x+CL/2:1e6); lo.visible=p>.38; up.visible=p<.71;
      tgt.spd=p<.27||p>.82?.3:0; const wy=top-rise; ml.forEach(q=>{ const u=q.userData, z=u.s*(hw+4.4); q.position.set(u.x+(u.x>0?14:-14),wy,z); const a=u.l.geometry.attributes.position, dk=C.S.g.position.y+C.S.D; a.setXYZ(0,q.position.x,wy+3,z-u.s*1.4); a.setXYZ(1,u.x,dk,u.s*C.S.B*.48); a.needsUpdate=true; });
      const f=p>.4&&p<.68; bub.visible=f; if(f){ const a=bub.geometry.attributes.position; bv.forEach((b,i)=>{ b[0]=(b[0]+dt*.7)%1; a.setXYZ(i,b[1]*CL*.48,.3+Math.sin(b[0]*3.14)*1.1,(b[2]>0?1:-1)*(C.S.B/2+1.2+Math.abs(b[2])*1.6)); }); a.needsUpdate=true; }
    }, end(){ U.cx.value.set(-1e6,1e6); } };
  }

  /* ---------- İstanbul Boğazı ---------- */
  function bosfor(o){
    const g=new T.Group(), hw=300, r=rng('bogaz'), gh=(x,d,s)=>1.6+(1-Math.exp(-d/190))*(46+34*Math.sin(x/330+s*2)+16*Math.sin(x/140+d/120)), cz=(x,s)=>hw+34*Math.sin(x/420+s)+(s>0?0:20);
    for(const s of[1,-1]){ const geo=new T.PlaneGeometry(6400,1100,150,26), p=geo.attributes.position, c=[]; for(let i=0;i<p.count;i++){ const x=p.getX(i), d=p.getY(i)+550, k=d<1?-9:gh(x,d,s); p.setXYZ(i,x,k,s*(cz(x,s)+d)); const q=col(d<34?'#b9b2a0':(Math.sin(x/90+d/70)+Math.sin(x/37))>.2?'#4f7044':'#7f8a62'); c.push(q.r,q.g,q.b); } geo.setAttribute('color',new T.Float32BufferAttribute(c,3)); geo.computeVertexNormals(); g.add(new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide})));
      const hs=[],rf=[],tr=[]; for(let i=0;i<900;i++){ const x=-3000+r()*6000, d=12+Math.pow(r(),1.5)*620, h=7+r()*9*(d>200?1.7:1), w=9+r()*8, y=gh(x,d,s), a=r()*.5; hs.push([x,y+h/2-1,s*(cz(x,s)+d),w,h,w,a]); rf.push([x,y+h,s*(cz(x,s)+d),w*.78,3.4,w*.78,a+.785]); }
      inst(g,BOX,mat('#fff'),hs,['#efe6d2','#f3f0e8','#d9b08c','#e9cfc0','#cfd8d6','#c97f5e']); inst(g,new T.ConeGeometry(1,1,4),mat('#a8492f',{flatShading:true}),rf);
      { const a=[],b=[]; hs.forEach(([x,y,z,w,h],i)=>{ if(i%5===0) return; const q=[x+(i%3-1)*w*.24,y+h*(i%2?.12:-.14),z-s*(w*.5+1.2)]; (i%4?a:b).push(q); }); isik(g,a,'#ffcf86',17); isik(g,b,'#fff3d6',14); isik(g,Array.from({length:150},(_,i)=>{ const x=-2950+i*39; return [x,7,s*(cz(x,s)+5)]; }),'#ffd9a0',20); }
      for(let i=0;i<520;i++){ const x=-3000+r()*6000, d=8+r()*620, h=9+r()*10; tr.push([x,gh(x,d,s)+h/2-1,s*(cz(x,s)+d),2.6+r()*3,h,2.6+r()*3]); } inst(g,new T.ConeGeometry(1,1,7),mat('#fff',{flatShading:true}),tr,['#2f5a34','#3c6b3a','#28502f']); }
    const br=(x,H,c)=>{ const b=new T.Group(), w=mat(c), z0=hw+58; box(b,w,0,66,0,28,3,z0*2+700); for(const s of[1,-1]){ for(const k of[-15,15]) box(b,w,k,H/2,s*z0,6,H,7); for(const y of[H-6,H*.72,58]) box(b,w,0,y,s*z0,30,5,6); }
      for(const k of[-14,14]){ const a=[]; for(let i=0;i<=24;i++){ const u=i/12-1; a.push(new V3(k,70+(H-72)*u*u,u*z0)); } tube(b,w,a,.9); for(const s of[1,-1]) tube(b,w,[new V3(k,H-2,s*z0),new V3(k,H*.62,s*(z0+110)),new V3(k,66,s*(z0+260))],.9); for(let i=1;i<24;i++){ const u=i/12-1; line(b,'#e6eaea',[new V3(k,70+(H-72)*u*u,u*z0),new V3(k,67,u*z0)],.7); } } { const l=[]; for(const k of[-14,14]) for(let i=0;i<=60;i++){ const u=i/30-1; l.push([x+k,71+(H-72)*u*u,u*z0]); } isik(g,l,x<1000?'#5a96ff':'#ff6a9e',24); const y=[]; for(let i=0;i<40;i++) y.push([x+(i%2?13:-13),72,(i/20-1)*(z0+340)]); isik(g,y,'#ffe6b0',17); } b.position.x=x; g.add(b); };
    br(420,165,'#c9cfd1'); br(2350,165,'#d9dcdc');
    // cami ve Kız Kulesi
    { const m=new T.Group(), w=mat('#efe9da'), l=mat('#7f8f94',{metalness:.3}); box(m,w,0,9,0,30,18,30); const d=new T.Mesh(new T.SphereGeometry(14,24,12,0,6.3,0,1.57),l); d.position.y=18; m.add(d); for(const q of[[-19,-19],[19,-19],[-19,19],[19,19]]){ cyl(m,w,q[0],24,q[1],1.5,1.2,48); const t=new T.Mesh(new T.ConeGeometry(1.7,8,10),l); t.position.set(q[0],52,q[1]); m.add(t); } m.position.set(250,3,-(cz(250,-1)+26)); g.add(m); const m2=m.clone(); m2.scale.setScalar(1.5); m2.position.set(-900,40,-(cz(-900,-1)+330)); g.add(m2);
      const k=new T.Group(); cyl(k,mat('#8d8a7c'),0,0,0,26,24,5,20); box(k,w,0,7,0,24,10,16); cyl(k,w,-4,16,0,5,4.4,22,14); const t=new T.Mesh(new T.ConeGeometry(5,9,14),l); t.position.set(-4,31,0); k.add(t); k.position.set(-1050,0,170); g.add(k); }
    const fr=[[500,150,-1,'#eef0ea'],[-300,-170,1,'#eef0ea'],[900,-140,-1,'#f2d24a'],[-700,120,1,'#eef0ea']].map(([x,z,d,c])=>{ const q=boat(62,13,c,'ferry'); Object.assign(q.userData,{x,z,d}); C.sea.add(q); return q; }), pi=boat(19,6,'#e06a1c','ferry'); C.sea.add(pi); const tk=boat(240,40,'#23282b','tank'); C.sea.add(tk);
    return { g, ex:[...fr,pi,tk], cam:{e:.15,r:290,a:.7}, spd:.95, step(p){ g.position.x=lerp(1150,-1750,p); const w=Math.sin(p*6.2832); g.rotation.y=w*.13; X.rud=-Math.cos(p*6.2832)*.4; X.list=Math.cos(p*6.2832)*.012; fr.forEach(q=>{ const u=q.userData; bob(q,u.x+u.d*C.time*7%1600-(u.x+p*900),u.z+Math.sin(C.time*.1+u.x)*20); q.rotation.y=u.d>0?0:Math.PI; }); bob(pi,-C.S.L*.1,C.S.B/2+38+Math.sin(C.time*.5)*3); bob(tk,1500-p*3000,-150); tk.rotation.y=Math.PI; }, end(){ X.list=0; X.rud=0; } };
  }

  /* ---------- Demirleme ve ikmal ---------- */
  function dem(){
    const S=C.S, g=new T.Group(), d=mat('#23282b'), an=new T.Group(); box(an,d,0,0,0,.9,7,.9); box(an,d,0,-3,0,1.1,1,6); for(const s of[1,-1]){ const f=box(an,d,0,-1.6,s*2.7,.9,3,.9); f.rotation.x=s*.4; } C.sea.add(an);
    const n=64, ch=new T.InstancedMesh(new T.TorusGeometry(1,.34,6,10),mat("#9aa3a6",{metalness:.3}),n); ch.frustumCulled=false; C.sea.add(ch);
    const others=[[430,-330,'bulk','#2f5d49',200,32,.5],[-520,-420,'tank','#23282b',250,42,.42],[260,520,'cont','#7a2a22',220,32,.55],[-760,300,'bulk','#1f3f66',190,30,.48],[980,120,'tank','#5a2b20',180,30,.5]].map(([x,z,k,c,L,B,a])=>{ const q=boat(L,B,c,k); Object.assign(q.userData,{x,z,a}); C.sea.add(q); return q; });
    const sp=pts(90,'#f2fbfb',5,.8); C.sea.add(sp);
    return { g, ex:[an,ch,sp,...others], cam:{e:.1,r:130,a:.62,x:C.S.L*.4}, spd:0, end(){ if(S.cap) S.cap.visible=true; }, step(p){ S.cap.visible=p<.04; const a0=S.cap.position, x0=a0.x, y0=S.g.position.y+a0.y+1, z0=a0.z+.6, k=sm(.04,.2,p), ax=x0+k*14+sm(.2,.8,p)*62, ay=lerp(y0-3,-26,k); an.position.set(ax,ay,z0+k*3); an.visible=ay>-20;
        for(let i=0;i<n;i++){ const u=i/(n-1); ch.setMatrixAt(i,M4.compose(P0.set(lerp(x0,ax,u),lerp(y0,ay,u)-Math.sin(u*3.14)*5*sm(.2,.7,p),lerp(z0,z0+k*3,u)),Q.setFromEuler(new T.Euler(i%2?1.57:0,0,Math.atan2(ay-y0,ax-x0))),new V3(1.3,.8,.9))); } ch.instanceMatrix.needsUpdate=true;
        const s=(p-.11)/.09, a=sp.geometry.attributes.position; sp.visible=s>0&&s<1; if(sp.visible){ for(let i=0;i<90;i++) a.setXYZ(i,x0+5+Math.cos(i*2.4)*s*(3+i%9),Math.sin(s*3.14)*(4+i%13),z0+2+Math.sin(i*2.4)*s*(3+i%9)); a.needsUpdate=true; }
        others.forEach(q=>{ const u=q.userData; bob(q,u.x,u.z,1.4); q.rotation.y=u.a-.45+Math.sin(C.time*.05+u.x)*.05; }); } };
  }
  function bunk(){
    const S=C.S, b=boat(82,15,'#2d4d3f','tank'); const y=mat('#e2a522'), cr=new T.Group(); cr.position.set(6,6,0); cyl(cr,y,0,7,0,1.1,.9,14); const jb=box(cr,y,0,14,-8,1.2,1.2,20); b.add(cr); const fd=[]; for(const x of[-28,0,28]){ const f=new T.Mesh(new T.CapsuleGeometry(1.7,5,5,10),mat('#16191b')); f.rotation.z=1.57; f.position.set(x,1,-9.4); b.add(f); } C.sea.add(b);
    const hm=new T.Mesh(new T.BufferGeometry(),mat('#1a1d1f')); C.sea.add(hm); const dr=pts(20,'#ffd36b',3.4,.95); C.sea.add(dr); let lt=0, cv;
    return { g:new T.Group(), ex:[b,hm,dr], cam:{e:.3,r:190,a:.95}, spd:0, step(p){ const x=lerp(-S.L*.9,-S.L*.12,sm(0,.26,p))+sm(.84,1,p)*S.L, z=S.B/2+12+(1-sm(.1,.28,p))*60+sm(.84,1,p)*70; bob(b,x,z,1.2); b.rotation.y=(1-sm(.12,.28,p))*.28-sm(.84,1,p)*.3; const on=p>.34&&p<.8; hm.visible=on; dr.visible=on&&p>.4&&p<.75;
        if(on&&C.time-lt>.12){ lt=C.time; const dk=S.g.position.y+S.D; cv=new T.CatmullRomCurve3([new V3(x+6,b.position.y+20,z-16),new V3(x+6,b.position.y+22,z-17.5),new V3(x+6,Math.max(dk+4,b.position.y+13),S.B/2+1),new V3(x+6,dk+1.4,S.B/2-4)]); hm.geometry.dispose(); hm.geometry=new T.TubeGeometry(cv,20,.45,6); }
        if(dr.visible&&cv){ const a=dr.geometry.attributes.position; for(let i=0;i<20;i++){ const q=cv.getPoint((i/20+C.time*.25)%1); a.setXYZ(i,q.x,q.y,q.z); } a.needsUpdate=true; } } };
  }
  const MK={suez,panama,bosfor,dem,bunk};
  X.set=(k,o={})=>{ if(!Scene3D.ok) return; if(K){ K.end?.(); free(K.g); K.ex?.forEach(free); K=null; X.minH=0; X.list=0; tgt.port=tgt.port; } if(!k||!MK[k]) return; K=MK[k](o); K.k=k; K.p=0; C.sea.add(K.g); X.minH=k==='panama'?26:16; Scene3D.weather(k==='dem'||k==='bunk'?{wave:.7,wind:3,cloud:.3}:{wave:.28,wind:2,cloud:.22}); tgt.spd=K.spd; cur.wave=Math.min(cur.wave,.35); Scene3D.cam('dis'); orbit.ta=K.cam.a; orbit.te=K.cam.e; orbit.tr=K.cam.r; orbit.lx=K.cam.x||0; K.step(0,0); };
  X.p=p=>{ if(K) K.p=clamp(p,0,1); };
  Object.defineProperty(X,'k',{get:()=>K?.k});

  /* ---------- Can kurtarma ---------- */
  let sar=null;
  function mkSar(){ const g=new T.Group(), or=mat('#ef6a1a'), q=new T.Mesh(new T.TorusGeometry(4,1.1,8,10),or); q.rotation.x=1.57; g.add(q); const c=new T.Mesh(new T.ConeGeometry(4.2,4.4,8,1,true,.5,4.9),mat('#f2811d',{side:T.DoubleSide,flatShading:true})); c.position.y=3; g.add(c); for(let i=0;i<3;i++){ const b=new T.Mesh(new T.CapsuleGeometry(.55,1.1,4,8),mat(['#e23b2a','#f2c230','#e23b2a'][i])); b.position.set(3.2,1.8,(i-1)*1.7); g.add(b); const h=new T.Mesh(new T.SphereGeometry(.42,8,8),mat('#d9a37c')); h.position.set(3.2,3,(i-1)*1.7); g.add(h); const a=box(g,mat('#d9a37c'),3.2,3.7,(i-1)*1.7+.6,.25,1.6,.25); a.userData.w=1; } g.scale.setScalar(1.5);
    const bt=new T.Group(); const h=new T.Mesh(new T.CapsuleGeometry(1.7,7,6,12),mat('#ef6a1a')); h.rotation.z=1.57; bt.add(h); box(bt,mat('#f2f4f2'),0,1.7,0,8,.5,2.6); for(let i=0;i<3;i++){ const b=new T.Mesh(new T.CapsuleGeometry(.5,1,4,8),mat('#f2c230')); b.position.set(-2+i*2,2.7,0); bt.add(b); }
    const hl=new T.Group(); const w=mat('#e9ece8'), rd=mat('#d23a26'); const f=new T.Mesh(new T.CapsuleGeometry(2.6,7,8,14),w); f.rotation.z=1.57; hl.add(f); box(hl,rd,0,0,0,3,5.4,5.4); box(hl,w,-10,1.2,0,11,1.1,1); box(hl,rd,-15,3,0,2.4,4,.5); const ro=box(hl,mat('#23282b'),0,3.6,0,25,.2,.9), ro2=box(hl,mat('#23282b'),0,3.6,0,.9,.2,25); hl.userData={ro,ro2};
    const sk=pts(70,'#ff8a2b',9,.5), rp=line(C.sea,'#dfe6e6',[new V3(),new V3()]); C.sea.add(g,bt,hl,sk); return {g,bt,hl,sk,rp,t:0,go:0}; }
  X.fx=fx=>{ const on=fx==='raft'; if(on&&!sar&&Scene3D.ok) sar=mkSar(); if(sar){ for(const k of['g','bt','hl','sk','rp']) sar[k].visible=on; sar.go=0; sar.t=0; sar.on=on; } };
  X.rescue=()=>{ if(sar){ sar.go=1; sar.t=0; } };
  function stepSar(dt){ if(!sar?.on) return; const S=C.S, rx=S.L*.18, rz=S.B/2+74; sar.t+=dt; const {g,bt,hl,sk,rp}=sar; g.position.set(rx,height(rx,rz)*.9+.6,rz); g.rotation.set(Math.sin(C.time*.9)*.08,.6,Math.cos(C.time*1.1)*.08); g.children.forEach(a=>{ if(a.userData.w) a.rotation.x=Math.sin(C.time*6+a.position.z)*.6; });
    const p=clamp(sar.t/14,0,1), u=p<.45?sm(0,.4,p):1-sm(.55,1,p), bx=lerp(-S.L*.1,rx-9,u), bz=lerp(S.B/2+4,rz-5,u); bt.visible=!!sar.go; bt.position.set(bx,height(bx,bz)*.9+1,bz); bt.rotation.y=p<.5?-.75:2.3; if(sar.go&&p>.5) g.position.set(bx+(rx-9<bx?0:7),g.position.y,bz+4);
    const hx=rx+26*Math.sin(C.time*.2), hz=rz+16; hl.visible=true; hl.position.set(hx,46+Math.sin(C.time*.7)*2,hz); hl.rotation.set(0,Math.sin(C.time*.2)*.4,-.06); hl.userData.ro.rotation.y=C.time*21; hl.userData.ro2.rotation.y=C.time*21; const a=rp.geometry.attributes.position; a.setXYZ(0,hx,44,hz); a.setXYZ(1,hx,14,hz); a.needsUpdate=true;
    const s=sk.geometry.attributes.position; for(let i=0;i<70;i++){ const v=(i/70+C.time*.12)%1; s.setXYZ(i,rx-v*70+Math.sin(i*4+v*5)*v*8,3+v*17,rz+Math.cos(i*7)*v*12); } s.needsUpdate=true; }

  /* ---------- Güverteye su basması ---------- */
  let wash=null, washT=9, bubs=null;
  function stepWash(dt){ const S=C.S; washT+=dt; if(cur.wave>4.2&&washT>4.6&&Math.cos(cur.wdir)>.2&&tgt.port<.3){ const hb=height(S.L*.44,0); if(hb>cur.wave*.62){ washT=0; if(!wash){ const m=new T.Mesh(new T.PlaneGeometry(1,1,1,1),new T.MeshBasicMaterial({color:'#eaf6f6',transparent:true,opacity:0,depthWrite:false,map:C.canvasTex(256,128,(c,w,h)=>{ for(let i=0;i<520;i++){ c.fillStyle=`rgba(255,255,255,${Math.random()*.3})`; c.beginPath(); c.arc(Math.random()*w,Math.random()*h,2+Math.random()*13,0,7); c.fill(); } })})); m.rotation.x=-Math.PI/2; const q=new T.Group(); q.add(m); const s=pts(260,'#f2fbfb',7,.85); C.sea.add(s); wash={q,m,s,v:Array.from({length:260},()=>[Math.random()*2-1,Math.random(),Math.random()])}; } if(wash.on!==S.g){ S.g.add(wash.q); wash.on=S.g; } } }
    if(!wash) return; const p=washT/3.2, on=p<1&&wash.on===S.g; wash.q.visible=wash.s.visible=on; if(!on) return; const x=lerp(S.L*.42,S.L*.02,p); wash.m.scale.set(S.L*.34*(1-p*.4),S.B*.9*Math.min(1,.55+p),1); wash.m.position.set(x,S.D+.7,0); wash.m.material.opacity=Math.sin(p*3.14)*.85; const a=wash.s.geometry.attributes.position, y0=S.g.position.y+S.D; wash.v.forEach((v,i)=>{ const u=p*1.5; a.setXYZ(i,S.L*.47-u*S.L*.3*v[2]-8*u,y0+(9+v[1]*17)*u-22*u*u,v[0]*S.B*(.45+u*.35)); }); a.needsUpdate=true; }

  /* ---------- Yanaşma: gemi merkezde durur, liman hareket eder ---------- */
  const Y=new V3(0,1,0);
  function stepMan(){ const m=X.man; if(!m) return; const S=C.S, port=C.port; port.visible=true; port.rotation.y=m.psi; port.position.copy(P0.set(-m.x,0,17-m.z).applyAxisAngle(Y,m.psi));
    C.FX.tugs.forEach((q,i)=>{ if(!q.parent) C.sea.add(q); q.visible=true; const f=i?m.bow:m.st, x=(i?1:-1)*S.L*.33, z=S.B/2+13+(f<0?16:0)+Math.sin(C.time*2+i)*.5; q.position.set(x,height(x,z)*.6+1,z); q.rotation.y=1.57; }); X.rud=m.rud/57; }
  const seat={};
  X.step=(dt)=>{ const S=C.S; if(!S?.L) return; { const n=U.night.value*1.1; for(const w of WN) if(w) w.emissiveIntensity=n; } if(K){ K.step(K.p,dt); gece(K); } if(!X.man&&C.port.rotation.y) C.port.rotation.y=0; stepMan(); stepSar(dt); stepWash(dt);
    if(S.rud) S.rud.rotation.y=lerp(S.rud.rotation.y,-(X.rud||Math.sin(C.time*.23)*.07),1-Math.exp(-dt*2)); if(X.man&&S.prop) S.prop.rotation.x+=dt*X.man.eng*3; };

  /* ---------- Kameralar ---------- */
  const ray=new T.Raycaster(), sky={top:col('#7ccfd2'),fog:col('#0f5a66')};
  function deckY(S){ if(S.deckY==null){ S.g.updateMatrixWorld(true); let y=S.D; for(const x of [.33,.36,.39,.42]){ ray.set(new V3(S.L*x,S.g.position.y+120,S.B*.1),new V3(0,-1,0)); ray.far=200; const h=ray.intersectObject(S.g,true).filter(q=>q.object.isMesh&&q.object.visible)[0]; if(h) y=Math.max(y,h.point.y-S.g.position.y); } S.deckY=y+3.6; } return S.deckY; }
  X.cam=dt=>{ const S=C.S, cam=C.cam, m=orbit.mode, f=Math.max(.62,S.L/200);
    if(m==='drone'){ const t=C.time*(calm?.03:.11)+orbit.ta-.75, r=f*(150+75*Math.sin(t*1.7)), h=Math.max((X.minH||0)+4,16+f*46*(.5+.5*Math.sin(t*1.3+1))); let z=Math.sin(t)*r; if((cur.port>.35||cur.dep>0||X.man)&&z<0) z=Math.abs(z)*.6+40; cam.position.set(Math.cos(t)*r,h,z); cam.up.set(0,1,0); cam.lookAt(Math.sin(t*.8)*S.L*.22,10,0); cam.fov=52; return true; }
    if(m==='guverte'){ S.g.updateMatrixWorld(); const y=deckY(S), a=orbit.a-.75, e=P0.set(S.L*.4,y,S.B*.12).applyMatrix4(S.g.matrixWorld).clone(), t=new V3(S.L*.4-200*Math.cos(a),y+30*(.16-orbit.e)*4+(S.by-y)*.28,200*Math.sin(a)).applyMatrix4(S.g.matrixWorld); cam.position.copy(e); cam.up.set(0,1,0).applyQuaternion(S.g.quaternion); cam.lookAt(t); cam.fov=66; return true; }
    if(m==='sualti'){ const y0=S.g.position.y, R=clamp(S.Tm*3.1,26,64)*orbit.r/300, a=orbit.a, ty=y0+S.Tm*.36, y=clamp(ty+Math.sin(orbit.e)*R,y0-14,-2.6-cur.wave*1.2), x=-S.L*.46+Math.cos(a)*R, z=Math.sin(a)*R; cam.position.set(x,y,(cur.port>.35||cur.dep>0||X.man)?Math.abs(z):z); cam.up.set(0,1,0); cam.lookAt(-S.L*.45,ty,0); cam.fov=54;
      U.uw.value=1; U.fogC.value.copy(sky.fog); U.fogD.value=.0085; C.sea.fog.color.copy(sky.fog); C.sea.fog.density=.0075;
      if(!bubs){ bubs=pts(240,'#dff8f8',1.5,.6); bubs.userData.v=Array.from({length:240},()=>Math.random()); C.sea.add(bubs); } bubs.visible=true; const b=bubs.geometry.attributes.position, R0=Math.min(S.Tm*.3,5.2), sp=Math.abs(X.man?X.man.eng*.5:cur.spd); bubs.userData.v.forEach((v,i)=>{ v=bubs.userData.v[i]=(v+dt*(.12+sp*.28))%1; const q=i*2.4+v*9*sp, w=R0*(.95+v*.8); b.setXYZ(i,-S.L*.47-v*85*Math.max(.05,sp),ty+Math.cos(q)*w+v*3,sp<.05?0:Math.sin(q)*w); }); bubs.material.opacity=Math.min(.6,sp); b.needsUpdate=true; return true; }
    if(bubs) bubs.visible=false; return false; };

  /* ---------- Köprüüstü göstergeleri ---------- */
  let bb=null, coast={k:'',l:[]};
  // s: {lon,lat,hdg derece, kn, name, tr:[[deniz mili sağ, ileri]]}
  X.dash=(cv,s)=>{ const c=cv.getContext('2d'), W=cv.width, H=cv.height, S=C.S, R=H/2-10, cx=H/2, cy=H/2, rg=s.rng||48; c.setTransform(1,0,0,1,0,0); c.clearRect(0,0,W,H); c.fillStyle='rgba(4,24,30,.88)'; c.beginPath(); c.roundRect(0,0,W,H,16); c.fill();
    if(!bb) bb=LAND.map(p=>{ let a=1e9,b=-1e9,d=1e9,e=-1e9; for(let i=0;i<p.length;i+=2){ a=Math.min(a,p[i]);b=Math.max(b,p[i]);d=Math.min(d,p[i+1]);e=Math.max(e,p[i+1]); } return [a/10,b/10,d/10,e/10]; });
    c.save(); c.beginPath(); c.arc(cx,cy,R,0,7); c.clip(); c.fillStyle='#03191a'; c.fillRect(0,0,H,H); const k=Math.cos(s.lat*Math.PI/180), dg=rg/60*1.5, h=s.hdg*Math.PI/180;
    c.translate(cx,cy); c.rotate(-h); c.fillStyle='rgba(214,170,60,.5)'; c.strokeStyle='#f2c65a'; c.lineWidth=2; LAND.forEach((p,i)=>{ const q=bb[i]; for(const sh of[0,360,-360]){ if(q[0]+sh>s.lon+dg/k||q[1]+sh<s.lon-dg/k||q[2]>s.lat+dg||q[3]<s.lat-dg) continue; c.beginPath(); for(let j=0;j<p.length;j+=2){ const x=(p[j]/10+sh-s.lon)*60*k/rg*R, y=-(p[j+1]/10-s.lat)*60/rg*R; j?c.lineTo(x,y):c.moveTo(x,y); } c.closePath(); c.fill(); c.stroke(); } }); c.rotate(h);
    if(s.ch){ c.fillStyle='#03191a'; c.fillRect(-R*.11,-R,R*.22,R*2); } c.strokeStyle='rgba(90,220,170,.35)'; c.lineWidth=1.5; for(const u of[.33,.66,.98]){ c.beginPath(); c.arc(0,0,R*u,0,7); c.stroke(); } if(cur.rain>.3||cur.wave>6){ c.fillStyle='rgba(120,220,140,.25)'; for(let i=0;i<26;i++){ c.beginPath(); c.arc(Math.sin(i*5.1)*R*.8,-R*.3+Math.cos(i*3.7)*R*.5,7+i%9,0,7); c.fill(); } }
    c.fillStyle='#9dffcf'; (s.tr||[]).forEach(([x,y])=>{ c.fillRect(x/rg*R*4-4,-y/rg*R*4-4,8,8); }); const a=(C.time*(calm?.4:1.7))%6.2832, gr=c.createConicGradient(a-1.571-.9,0,0); gr.addColorStop(0,'rgba(90,255,180,0)'); gr.addColorStop(.143,'rgba(90,255,180,.45)'); gr.addColorStop(.1435,'rgba(90,255,180,0)'); c.fillStyle=gr; c.beginPath(); c.arc(0,0,R,0,7); c.fill(); c.strokeStyle='#d8fff0'; c.lineWidth=2; c.beginPath(); c.moveTo(0,0); c.lineTo(0,-R); c.stroke(); c.fillStyle='#fff'; c.beginPath(); c.moveTo(0,-9); c.lineTo(5,7); c.lineTo(-5,7); c.fill(); c.restore();
    c.strokeStyle='#2f6f70'; c.lineWidth=3; c.beginPath(); c.arc(cx,cy,R,0,7); c.stroke();
    const x0=H+8, f=(t,v,x,y)=>{ c.fillStyle='#9fc4c6'; c.font='500 23px Barlow, sans-serif'; c.fillText(t,x,y); c.fillStyle='#fff'; c.font='700 37px "Barlow Condensed", "Arial Narrow", sans-serif'; c.fillText(v,x,y+36); };
    const rl=S?.g?S.g.rotation.x*57.3:0, pc=S?.g?S.g.rotation.z*57.3:0, sp=s.kn*(X.man||s.ks?1:Math.max(0,cur.spd)), dr=(S?.rud?.rotation.y||0)*-57.3, cw=(W-x0)/2; f("Course",String(Math.round((s.hdg%360+360)%360)).padStart(3,'0')+'°',x0,30); f("Speed",n1(Math.abs(sp))+' kn',x0+cw,30); f("Rudder",Math.abs(dr)<1?"Intermediate":`${n0(Math.abs(dr))}° ${dr>0?"starboard":"port"}`,x0,108); f("Wind",'Bf '+n0(cur.wind),x0+cw,108);
    // yalpa ölçer
    const gx=x0+cw+66, gy=H-78; c.save(); c.translate(gx,gy); c.strokeStyle='#5f8b8d'; c.lineWidth=2; c.beginPath(); c.arc(0,0,56,.35,2.79); c.stroke(); for(let q=-30;q<=30;q+=10){ const z=1.571+q/57.3*1.6; c.beginPath(); c.moveTo(Math.cos(z)*50,Math.sin(z)*50); c.lineTo(Math.cos(z)*58,Math.sin(z)*58); c.stroke(); } const z=1.571-clamp(rl,-35,35)/57.3*1.6; c.strokeStyle=Math.abs(rl)>15?'#ff7d6a':'#fff'; c.lineWidth=4; c.beginPath(); c.moveTo(0,0); c.lineTo(Math.cos(z)*52,Math.sin(z)*52); c.stroke(); c.restore(); c.fillStyle='#9fc4c6'; c.font='500 23px Barlow, sans-serif'; c.fillText(`Roll ${n0(Math.abs(rl))}°`,x0,H-44); c.fillText(`Pitch ${n1(Math.abs(pc))}°`,x0,H-14); };
})();
