// Kısa film anları: ilk kalkış, hasar, gemiye el koyma ve denize indirme. Oyun arkada sürer, kamera birkaç plan çeker.
const Film=(() => {
  const X=Scene3D.X, C=Scene3D._, st=document.getElementById('stage'); let f=null, el=null;
  // planlar: süre, kameranın yeri ve baktığı nokta. Gemi boyu L, genişliği B, güverte yüksekliği D ile ölçeklenir, k: planın 0-1 ilerlemesi
  const PLAN={
    kalkis:[[4.6,(k,L,B,D)=>[[L*(.62-.1*k),3.5+k*2,B*1.5+18],[L*.2,D*.8,0],38]],[4.4,(k,L,B,D)=>[[-L*(.3-.35*k),D+16+10*k,B*2.6],[L*(.1+.2*k),D*.7,0],44]],[4.8,(k,L,B,D)=>[[-L*(.75+.1*k),D+30+40*k,B*(2.2+1.4*k)],[L*.15,8,0],46]]],
    hasar:[[2.6,(k,L,B,D)=>[[L*(.78-.05*k),5,B*1.1+10],[L*.3,D*.9,0],40]],[2.6,(k,L,B,D)=>[[L*.1,D+9,B*(1.6-.3*k)],[-L*.25,D+4,0],50]],[3.2,(k,L,B,D)=>[[-L*.35,D+50+30*k,B*3.4+60],[0,4,0],42]]],
    el:[[4.4,(k,L,B,D)=>[[L*(.8-.12*k),6,B*1.7+22],[L*.2,D*.9,0],38]],[4.2,(k,L,B,D)=>[[L*(.05-.2*k),D+7,B*1.25+8],[-L*.38,D+10,0],46]],[4.6,(k,L,B,D)=>[[L*(.5+.25*k),D+30+45*k,B*4+50*k],[0,6,0],44]]],
    indir:[[3.4,(k,L,B,D)=>[[X0()+L*(.72-.05*k),D*.55+8,B*2.1+10],[X0()+L*.44,D*.8,0],40]],[4.6,(k,L,B,D)=>[[-L*.55,8+6*k,B*2.4+40],[X0()-L*.1,D*.7,0],46]],[5.4,(k,L,B,D)=>[[-L*(.3+.2*k),26+26*k,B*4.4+60],[X0()*.6,D*.5,0],46]]],
  };
  const X0=()=>C.S.g.position.x, A=()=>{ try{ return localStorage.getItem('navlun-film')!=='0'; }catch(e){ return true; } };
  const uygun=()=>Scene3D.ok&&!C.calm&&A()&&!document.hidden;
  function oyna(k,bas,alt,son){ if (!uygun()||f||!C.S?.L){ return false; } f={k,t:0,p:PLAN[k],top:PLAN[k].reduce((a,q)=>a+q[0],0),son}; app.classList.add('film'); el=document.createElement('div'); el.id='film'; el.innerHTML=`<i></i><i></i><div data-film="${k}"><b>${esc(bas)}</b><span>${esc(alt||'')}</span></div><button type="button" data-a="film-x">Geç</button>`; st.append(el); return true; }
  function bitir(){ if (!f) return; const s=f.son; f=null; app.classList.remove('film'); el?.remove(); el=null; tek(); C.orbit.idle=-4; s?.(); }
  const V=new C.V3(), W=new C.V3();
  const cam0=X.cam; X.cam=dt=>{ if (!f||!C.S?.L) return cam0?.(dt); f.t+=dt; if (f.t>=f.top){ bitir(); return cam0?.(dt); } let t=f.t, i=0; while (t>f.p[i][0]) t-=f.p[i++][0]; const [d,g]=f.p[i], u=t/d, S=C.S, [p,l,fov]=g(u*u*(3-2*u)*.6+u*.4,S.L,S.B,S.D), c=C.cam, sar=f.k==='hasar'?Math.max(0,1-f.t/3.4)*1.6:0; V.set(...p); V.y=Math.max(V.y,C.height(V.x,V.z)+2.4); W.set(...l);
    if (sar){ V.x+=Math.sin(C.time*31)*sar*.5; V.y+=Math.sin(C.time*43)*sar*.6; W.y+=Math.cos(C.time*37)*sar; } c.position.copy(V); c.up.set(0,1,0); c.lookAt(W); c.fov=innerWidth<innerHeight?fov*1.25:fov; el?.style.setProperty('--k',i&&t<.28?1-t/.28:0); return true; };
  // hasar: güverteden duman ve kıvılcım, gemi hafifçe yatar
  let dm=null; function tek(){ if (dm){ C.sea.remove(dm.s,dm.a,...dm.b); [dm.s,dm.a].forEach(o=>o.geometry.dispose()); dm=null; X.list=0; } }
  const base=X.step; X.step=(dt,n=0,d=0)=>{ base(dt,n,d); if (!f||!C.S?.g) return; const S=C.S, y=S.g.position.y+S.D; if (!dm&&(f.k==='hasar'||f.k==='el')){ dm={s:C.pts(70,'#2a2e30',26,.42),a:C.pts(60,'#ffb347',3,.95),b:[]}; if (f.k==='hasar') C.sea.add(dm.s,dm.a); else { for (let i=0;i<3;i++){ const b=i?X.tekne(X.bot('#f2f4f3',i>1?'#c2311d':'#1f5f9c'),16,4.9):X.tekne(X.romor('#1f5f9c','SAHİL'),25,9.4), l=X.glow(i%2?'#ff3a2a':'#3a7bff',.9); l.position.set(i?.8:0,i?5.1:11.2,0); l.scale.setScalar(i?.4:.6); b.add(l); b.userData.l=l; C.sea.add(b); dm.b.push(b); } } }
    if (f.k==='hasar'){ const p=dm.s.geometry.attributes.position, q=dm.a.geometry.attributes.position, x0=S.L*.18; for (let i=0;i<70;i++){ const u=(i/70+C.time*.22)%1; p.setXYZ(i,x0-u*70+Math.sin(i*7)*4,y+u*46,Math.cos(i*5)*(3+u*14)); } for (let i=0;i<60;i++){ const u=(i*.37+C.time*1.3)%1, k=Math.max(0,1-f.t/4); q.setXYZ(i,x0+Math.sin(i*9)*u*16,k?y+u*18-u*u*14:-99,Math.cos(i*4)*u*13); } p.needsUpdate=q.needsUpdate=true; X.list=.05*Math.min(1,f.t/2); }
    if (f.k==='el') dm.b.forEach((b,i)=>{ const u=Math.min(1,f.t/7), a=1-(1-u)*(1-u), x=S.L*(.22-i*.26)+(1-a)*260, z=S.B/2+20+i*9+(1-a)*170; b.position.set(x,C.height(x,z)*.7,z); b.rotation.set(0,Math.PI-.55*(1-a),Math.sin(C.time*1.4+i)*.03); b.userData.l.visible=(C.time*2.4+i*.5)%1<.5; }); };
  /* El koyma: gemi demirde, liman başkanlığı ve icra botları bordaya gelir. Gazete kapandıktan sonra oynar */
  let bek=null;
  function tick(){ if (!G?.elk||sail||f||bek) return; if (!uygun()||app.dataset.screen!=='game'){ G.elk=null; return; } if (document.getElementById('gz')||G.crisis||U.tor) return; const e=G.elk; G.elk=null; bek=1; if (G.bust){ bek=null; return; } X.set?.(null); X.near=0; Scene3D.view('sea'); hud.innerHTML=''; Scene3D.ship(e.c,G.company,e.ad,e.dz,{...shipSkin({cond:45}),r:.55}); Object.assign(Scene3D.tgt,{port:0,dep:0,spd:0,laden:.05,fill:0,tod:.77}); Object.assign(Scene3D.cur,{port:0,dep:0,spd:0,laden:.05,fill:0,tod:.77}); Scene3D.weather({wave:.7,wind:4,cloud:.7},1); const son=()=>{ bek=null; if (!sail) render(true); }; if (!oyna('el',e.kim,`${e.ad} artık filonuzda değil.`,son)) son(); }
  return { oyna, bitir, tick, uygun, acik:A, set(v){ try{ v?localStorage.removeItem('navlun-film'):localStorage.setItem('navlun-film','0'); }catch(e){} }, get on(){ return !!f; }, get k(){ return f?.k; } };
})();
const FLM={ 'film-x'(){ Film.bitir(); }, kal(){ const S=['oto','dusuk','ort','yuksek']; Kalite.sec(S[(S.indexOf(Kalite.k)+1)%4]); document.querySelectorAll('[data-a=kal]').forEach(b=>b.innerHTML=kalIc()); toast(kalYaz()); } };
const kalIc=()=>`${ikon('kal')}<span>${Kalite.L.find(x=>x[0]===Kalite.k)?.[1]||''}</span>`, kalYaz=()=>`Görüntü: ${Kalite.L.find(x=>x[0]===Kalite.k)?.[1]||''}`, kalBtn=()=>Scene3D.ok?`<button data-a="kal" title="Görüntü kalitesini değiştir">${kalIc()}</button>`:'';
const kalSec=()=>Scene3D.ok?`<label>Görüntü kalitesi<select data-kal>${Kalite.L.map(([k,t])=>`<option value="${k}" ${Kalite.k===k?'selected':''}>${t}</option>`).join('')}</select></label><p class="mut">Kendiliğinden seçeneği bilgisayarın hızına göre ayarlar. Eski telefonlarda ya da oyun takılırsa Düşük seçin.</p>`:'';
addEventListener('change',e=>{ if (e.target.dataset?.kal!=null) Kalite.sec(e.target.value); if (e.target.id==='pf-fl') Film.set(e.target.checked); });
