// Sinema kamerası, gece güverte aydınlatması, fırtınada su serpintisi ve güverteden akan sular, römorkör dümen suyu.
(() => {
  const X=Scene3D.X, C=Scene3D._; if (!C) return; const {T,V3,U,cur,tgt,lerp}=C, sm=u=>u*u*(3-2*u), kl=(v,a,b)=>Math.max(a,Math.min(b,v));

  /* ---------- Sinema: açılar kendiliğinden değişir ---------- */
  // her çekim: [saniye, (u, uzunluk, genişlik, güverte, S) => [konum, bakış, açı, gemiye bağlı mı]]
  const DENIZ=[
    [9,(u,L,B,D)=>[[L*.5+75-u*45,6,B/2+34-u*8],[L*.12,D*.7,0],48]],                    // başa doğru alçaktan
    [9,(u,L,B)=>[[lerp(L*.95,-L*.85,u),8,B/2+62],[lerp(L*.3,-L*.25,u),12,0],50]],       // önünden geçiş
    [10,(u,L)=>[[Math.cos(u*1.1-.5)*L*.95,L*.62,Math.sin(u*1.1-.5)*L*.95+30],[0,6,0],44]], // havadan dönüş
    [8,(u,L,B,D,S)=>[[S.ax+3,S.by+3.4,B*.5+3.5],[L*.5+60,D+2,B*.12-u*B*.5],58,1]],      // köprüüstü kanadından
    [9,(u,L,B)=>[[-L*.5-120+u*55,26-u*12,B*.9],[L*.1,14,0],42]],                        // kıçtan takip
    [9,(u,L,B)=>[[L*(.1-u*.2),5,B/2+L*1.05],[L*(.34-u*.68),11,0],19]],                  // uzun mercekle bordadan
    [8,(u,L,B,D,S)=>[[S.ax+4,S.by+11,0],[L*.5+30,D-14+u*10,0],54,1]],                   // direkten başa bakış
    [9,(u,L,B)=>[[-L*.42+u*L*.3,L*1.05,1],[u*L*.12,0,0],40]] ];                         // tam tepeden
  const LIMAN=[
    [9,(u,L,B)=>[[lerp(L*.85,L*.35,u),34,B/2+L*.6],[lerp(L*.2,-L*.1,u),18,-10],44]],
    [9,(u,L,B)=>[[L*(.2-u*.4),7,B/2+L*.95],[L*(.32-u*.64),16,0],24]],
    [9,(u,L,B,D)=>[[L*.5+58-u*22,7+u*5,B/2+24],[L*.1,D+4,-6],50]],
    [10,(u,L)=>[[Math.cos(.5+u*1.5)*L*.9,L*.55,Math.sin(.5+u*1.5)*L*.9],[0,8,-20],44]],
    [8,(u,L,B,D,S)=>[[S.ax+3,S.by+3.4,B*.5+3.5],[L*.35,D,-B*.2-u*20],60,1]],
    [9,(u,L,B)=>[[-L*.5-80+u*30,24,B/2+50],[0,16,-14],46]] ];
  const st=document.querySelector('#stage'), P=new V3(), Q=new V3(); let ci=0, ct=0, cl=null, was=0;
  const cam0=X.cam; X.cam=dt=>{ const on=C.orbit.mode==='sine'; if (on!==!!was){ was=on; st?.classList.toggle('sine',on); ci=ct=0; cl=null; } if (cam0?.(dt)) return true; if (!on||!C.S?.L) return false;
    const S=C.S, L=Math.max(S.L,110), l=cur.port>.35||cur.dep>0||X.man?LIMAN:DENIZ, c=C.cam; if (l!==cl){ cl=l; ci=ct=0; } ct+=dt*(C.calm?.4:1); if (ct>l[ci][0]){ ct=0; ci=(ci+1)%l.length; }
    const [d,f]=l[ci], [p,q,fov,bag]=f(sm(Math.min(1,ct/d))*.5+ct/d*.5,L,S.B,S.D,S); P.set(...p); Q.set(...q);
    if (bag){ S.g.updateMatrixWorld(); P.applyMatrix4(S.g.matrixWorld); Q.applyMatrix4(S.g.matrixWorld); c.up.set(0,1,0).applyQuaternion(S.g.quaternion); } else { P.y=Math.max(P.y,X.minH||0,C.height(kl(P.x,-900,900),kl(P.z,-900,900))+3.2); c.up.set(0,1,0); }
    // tekne ve helikopter çekimlerinde elde tutulan kamera gibi hafif bir salınım
    if (!bag&&!C.calm){ Q.x+=Math.sin(C.time*.7)*.6; Q.y+=Math.sin(C.time*.93+2)*.45+Math.sin(C.time*2.1)*cur.wave*.05; }
    c.position.copy(P); c.lookAt(Q); c.fov=C.W<C.H?Math.min(75,fov*1.35):fov; return true; };

  /* ---------- Gece: güverte projektörleri ---------- */
  let sp=null, sis=null; function isik(night){ const S=C.S, on=Kalite.lv!=='dusuk', port=cur.port*(cur.dep>0?0:1), g=night*lerp(.32,1,port); U.gl.value.set(g*(U.rfl.value>.5?.6:1),night*port*(U.rfl.value>.5?.35:.8),S.B/2);
    if (!sp){ sp=[0,1].map(()=>{ const l=new T.SpotLight('#ffe2b0',0,0,1.05,.75,1.1); C.sea.add(l,l.target); return l; }); }
    // projektörler başüstüne ve kıça doğru vurur; ışık sayısı değişmesin diye gündüz de sahnede kalır
    sp.forEach((l,i)=>{ if (l.visible!==on) l.visible=on; if (!on) return; const x=S.L*(i?-.12:.34), y=S.g.position.y; l.position.set(S.L*(i?.12:.44),y+Math.max(S.by||0,S.D+12)+16,(i?1:-1)*S.B*.3); l.target.position.set(x-S.L*.1,y+S.D,0); l.intensity=g*300; l.distance=S.L*.75; });
    if (sis?.s!==S.g){ sis={s:S.g,l:[]}; const m=new T.SpriteMaterial({map:X.halo(),color:'#ffdf9e',transparent:true,depthWrite:false,blending:T.AdditiveBlending}); for (const [x,y,z] of [[S.ax+7,S.by+1.6,S.B*.34],[S.ax+7,S.by+1.6,-S.B*.34],[S.ax+7,S.by+1.6,0]]){ const h=new T.Sprite(m); h.position.set(x,y,z); h.scale.setScalar(9); S.g.add(h); sis.l.push(h); } sis.m=m; }
    sis.m.opacity=g*.8; sis.l.forEach(h=>h.visible=g>.02); }

  /* ---------- Fırtına: dalga tepelerinden savrulan serpinti ve frengilerden boşalan su ---------- */
  let sv=null, fr=null, su=0; let N=2400, NF=900; // telefonda ilk kurulurken azaltılır
  function serpinti(dt){ const S=C.S, a=kl((cur.wave-3.6)/2.6,0,1)*(1-cur.port)*(U.uw.value>.5?0:1); if (a<=0&&!sv) return;
    if (!sv){ if (Kalite.lv==='dusuk'){ N=400; NF=300; } sv=C.pts(N,'#f2fafa',6,.4); sv.v=Array.from({length:N},()=>({l:0,x:0,y:0,z:0,s:0})); C.sea.add(sv); fr=C.pts(NF,'#eef8f8',1.1,.6); fr.v=Array.from({length:NF},()=>({l:0,x:0,y:0,z:0,vy:0,vz:0})); C.sea.add(fr); }
    const az=Kalite.lv==='dusuk', n=az?Math.min(400,N):N, p=sv.geometry.attributes.position, w=26+cur.wind*2.2, c=C.cam.position; sv.visible=a>0; sv.material.color.setScalar(lerp(1,.3,U.night.value)); sv.material.opacity=a*(n<500?.19:.13);
    let hak=az?16:70; /* karede en çok bu kadar yeni tane aranır */ if (a>0){ for (let i=0;i<N;i++){ const q=sv.v[i]; q.l-=dt; if (q.l<=0&&i<n&&hak>0){ hak--; const x=kl(c.x,-300,300)+(Math.random()-.42)*340, z=kl(c.z,-300,300)*.5+(Math.random()-.5)*360, h=C.height(x,z); if (h>cur.wave*.45&&Math.hypot(x-c.x-14,z-c.z)>62&&!(Math.abs(x)<S.L*.52&&Math.abs(z)<S.B*.7)) Object.assign(q,{l:.7+Math.random()*.9,x,y:h+.6,z,s:1+Math.random()*3.4}); } if (q.l>0){ q.x-=w*dt; q.y+=q.s*dt; q.s-=dt*4.6; p.setXYZ(i,q.x,q.y,q.z); } else p.setXYZ(i,0,-500,0); } p.needsUpdate=true; }
    // baş dalgaya gömüldükten sonra güverteden iki bordaya su boşalır
    if (a>0&&C.height(S.L*.44,0)>cur.wave*.55) su=3.4; su-=dt; let e=su>0?Math.round((NF<500?240:620)*dt*Math.min(1,su)):0; const f=fr.geometry.attributes.position, y0=S.g.position.y+S.D; fr.material.color.setScalar(lerp(1,.3,U.night.value));
    for (let i=0;i<NF;i++){ const q=fr.v[i]; if (q.l<=0&&e>0){ e--; const s=i%2?1:-1; Object.assign(q,{l:1.3,x:S.L*(Math.floor(Math.random()*9)*.075-.22)+Math.random()*1.6,y:y0+.4,z:s*(S.B/2+.3),vy:0,vz:s*(1.5+Math.random()*2)}); } if (q.l>0){ q.l-=dt; q.vy-=dt*9.8; q.y+=q.vy*dt; q.z+=q.vz*dt; q.x-=cur.spd*4*dt; f.setXYZ(i,q.x,q.y,q.z); } else f.setXYZ(i,0,-500,0); } f.needsUpdate=true; }

  /* ---------- Römorkörlerin pervane suyu ---------- */
  let rk=null; function romork(){ const t=C.FX.tugs; if (!t) return; rk??=t.map(q=>{ const k=C.pts(420,'#f3fbfa',3.4,.2); k.v=Array.from({length:420},(_,i)=>(i*.61803)%1); C.sea.add(k); return {q,k}; });
    rk.forEach(({q,k})=>{ const on=q.visible&&q.parent&&(cur.dep>0||X.man); k.visible=!!on; if (!on) return; const p=k.geometry.attributes.position, a=q.rotation.y; k.v.forEach((v,i)=>{ const u=(v+C.time*.42)%1, r=12+u*30, h0=Math.sin(i*12.9898)*43758.5453, y=((h0-Math.floor(h0))*2-1)*(1.4+u*6.5), x=q.position.x-Math.cos(a)*r+Math.sin(a)*y, z=q.position.z+Math.sin(a)*r+Math.cos(a)*y; p.setXYZ(i,x,C.height(x,z)*.7+1.1*(1-u)+.3,z); }); p.needsUpdate=true; k.material.color.setScalar(lerp(1,.35,U.night.value)); }); }

  /* ---------- Rıhtım direklerinin betona düşürdüğü ışık havuzları ---------- */
  let hv=null; function havuz(n){ if (!C.port.visible||n<.02&&!hv) return; if (!hv){ const m=new T.MeshBasicMaterial({map:X.halo(),color:'#ffd99a',transparent:true,depthWrite:false,blending:T.AdditiveBlending}), g=new T.PlaneGeometry(1,1); hv={m,l:[]}; for (let i=0;i<9;i++){ const q=new T.Mesh(g,m); q.rotation.x=-Math.PI/2; q.position.set(-420+i*105,4.75,-62); q.scale.set(104,84,1); C.port.add(q); hv.l.push(q); } } hv.m.opacity=n*.42; hv.l.forEach(q=>q.visible=n>.02); }

  const base=X.step; X.step=(dt,n=0,dk=0)=>{ base(dt,n,dk); if (!C.S?.g) return; isik(n); havuz(n); serpinti(dt); romork(); };
})();
