// Kutup sahnesi: buz parçaları, açılan kanal ve öndeki buzkıran. Gemi 71,8 derece enlemin kuzeyindeyken görünür.
(() => {
  const X=Scene3D.X, C=Scene3D._; if (!C) return; const {T,V3,mat,box,cyl,cur}=C, N=760, M=new T.Matrix4(), Q=new T.Quaternion(), E=new T.Euler(), P=new V3(), SC=new V3(), nul=new V3();
  let lv=0, zor=null, A=null, tk=9, hdf=0, yol=0;
  const kuzey=()=>{ if (zor!=null) return zor; if (!sail||sail.map||isPt(ORD[sail.li])||sail.ph||!sail.v?.pts||ORD[sail.li]!=='lad'||!sail.v.kut) return 0; const la=posOf()[1]; return clamp((la-71.8)/2.2,0,1); };
  function kur(){ const s=new T.Shape(), r=[1,.82,1.05,.78,.96,.88,1.08]; r.forEach((q,i)=>{ const a=i/7*Math.PI*2; i?s.lineTo(Math.cos(a)*q,Math.sin(a)*q):s.moveTo(q,0); }); const g=new T.ExtrudeGeometry(s,{depth:.16,bevelEnabled:true,bevelSize:.07,bevelThickness:.05,bevelSegments:1}); g.rotateX(-Math.PI/2);
    const m=new T.InstancedMesh(g,mat('#eef6f8',{roughness:.55,flatShading:true}),N), c=new T.Color(); m.frustumCulled=false; const f=[]; for (let i=0;i<N;i++){ const u=(i*.7548777)%1, w=(i*.5698403+.2)%1, k=i%3; f.push({ x:(u-.5)*1500, w, k:i%2?1:-1, r:k?4+((i*7)%11):11+((i*5)%17), a:i*2.4, h:k?1:1.6 }); m.setColorAt(i,c.setHSL(.54,.25,.9+((i*13)%10)/110)); }
    C.sea.add(m); const b=new T.Group(), kr=mat('#1c1f22'), kz=mat('#b5281c'), sa=mat('#e08a1e'), be=mat('#eef0ea'), ca=mat('#1c2b33');
    // buzkıran: geniş omuz, siyah tekne, turuncu üst yapı
    const sh=new T.Shape(); [[-52,-13],[-54,0],[-52,13],[30,14],[48,9],[58,0],[48,-9],[30,-14]].forEach((p,i)=>i?sh.lineTo(...p):sh.moveTo(...p)); const h=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:11,bevelEnabled:false}),kr); h.rotation.x=-Math.PI/2; h.position.y=-2; b.add(h); box(b,kz,0,-.6,0,100,1.6,26.6); box(b,mat('#6d7a5e'),-2,9.3,0,98,.5,25);
    box(b,sa,4,15,0,42,11,22); box(b,sa,7,23,0,30,6,20); box(b,be,10,29,0,20,6,22); box(b,ca,10.4,30,0,20.4,2.2,22.4); cyl(b,be,6,37,0,1,.8,12,8); box(b,be,6,41,0,1,1,8); box(b,kz,-11,29,0,7,10,8); box(b,kr,-11,34.4,0,7.4,1.6,8.4); cyl(b,mat('#4d6a4a'),-36,10,0,11,11,.8,18); C.bake(b); const l=X.glow('#ff4a3a',1); l.position.set(6,45,0); b.add(l); C.sea.add(b); A={m,f,b,l}; }
  function adim(dt,night){ const S=C.S, on=S?.L&&cur.port<.05&&!cur.dep&&!X.k&&!X.man; const h=on?kuzey():0; lv+=clamp(h-lv,-dt*.5,dt*.5); if (!on) lv=0; if (lv<.01){ if (A){ A.m.visible=A.b.visible=false; } return; } if (!A) kur(); const {m,f,b}=A; m.visible=b.visible=true;
    yol+=dt*(3+cur.spd*13)*(C.calm?.4:1); const ka=S.B*.5+7, n=Math.floor(N*clamp(lv*1.3,0,1));
    for (let i=0;i<N;i++){ const q=f[i]; if (i>=n){ m.setMatrixAt(i,M.compose(nul,Q.identity(),nul)); continue; } let x=((q.x-yol+750)%1500+1500)%1500-750; const on2=clamp((x-S.L*.5-190)/60,0,1), r=q.r*(q.w<.12?.7:1), z=q.k*((on2?ka*(1-on2)+3:ka)+r+q.w*q.w*430+q.w*18); m.setMatrixAt(i,M.compose(P.set(x,C.height(x,z)*.35+.25,z),Q.setFromEuler(E.set(Math.sin(C.time*.8+i)*.02,q.a,Math.cos(C.time*.7+i)*.02)),SC.set(r,q.h*3.4,r*(.75+q.w*.4)))); }
    m.instanceMatrix.needsUpdate=true; const bx=S.L*.5+150+(1-lv)*500; b.position.set(bx,Math.sin(C.time*.9)*.35,Math.sin(C.time*.13)*3); b.rotation.set(0,Math.sin(C.time*.13+.6)*.03,Math.sin(C.time*1.1)*.012); A.l.visible=C.time%1.4<.7; }
  const base=X.step; X.step=(dt,n=0,dk=0)=>{ base(dt,n,dk); adim(dt,n); }; X.buz=v=>{ zor=v; if (v!=null) lv=v; }; X.buzVar=()=>lv;
})();
