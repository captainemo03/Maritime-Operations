// Ara videoların denizdeki ve limandaki planları oyunun kendi 3D sahnesinden çekilir.
// node video-uretim/cek.js on|tam <çıktı klasörü> [plan ...]   on: her plandan üç küçük kare, tam: bütün kareler (1280x720, 24 kare)
const {chromium}=require('playwright'), fs=require('fs'), path=require('path'); const [,,mod,CIK,...sec]=process.argv, FPS=24, on=mod==='on';
const SAKIN={wave:.45,wind:2,cloud:.28}, LIM={port:1,spd:0,laden:.5,fill:.5};
// Fırtına planları (f_) ayrı çalıştırılır: camdaki damlalar sonraki plana kalır.
// Oyuncunun şirket adını kendisi seçtiği için gemilerinin bordası boştur.
// sn süre, s gemi türü, ad gemi adı, h gövde rengi, r pas, p liman, w hava, o sahne durumu, ek: yanda giden gemiler, k: (u,L,B,D,S) => [kamera, bakış, açı, gemiye bağlı mı]
const YAD={s:4,ad:'MV Yadigâr',h:'#2f5d62',r:.62}, KOR={s:5,ad:'MV Zeytin',h:'#6d1a2a',r:.05};
const P={
 a_liman:{sn:5.5,...YAD,p:'isk',w:SAKIN,o:{...LIM,tod:.268},k:`(u,L,B,D)=>[[L*(.98-u*.26),13+u*3,B/2+L*(.66-u*.1)],[-L*.02,12,-12],44]`},
 a_pas:{sn:4.5,...YAD,p:'isk',w:SAKIN,o:{...LIM,tod:.3},k:`(u,L,B,D)=>[[L*(.72-u*.1),4.2+u*.8,B/2+17-u*2],[L*(.36-u*.08),4.4,B*.2],38]`},
 a_kalkis:{sn:6.5,tek:1,...YAD,w:{...SAKIN,wave:.7,cloud:.34},o:{tod:.262},k:`(u,L,B,D)=>[[-L*.62-34-u*26,13+u*9,B*1.1+22],[L*.55,17,-40],46]`},
 i_iki:{sn:5.5,tek:1,...YAD,r:.35,w:{...SAKIN,wave:.7},o:{tod:.33},ek:[{s:4,ad:'MV Hatır',h:'#8c5a1e',r:.3,x:-28,z:-58}],k:`(u,L,B,D)=>[[L*(.95-u*.3),11+u*7,B/2+62-u*6],[-L*.12,8,-22],48]`},
 i_kus:{sn:5,tek:1,...YAD,r:.35,w:{...SAKIN,wave:.7,fx:'dolphin'},is:100,o:{tod:.35},ek:[{s:4,ad:'MV Hatır',h:'#8c5a1e',r:.3,x:-28,z:-58}],k:`(u,L,B,D)=>[[L*.62+40-u*20,24+u*14,B/2+46+u*16],[L*.08,4,-26],46]`},
 m_gece:{sn:5,...KOR,p:'hkg',w:{...SAKIN,cloud:.2},o:{...LIM,tod:.95},k:`(u,L,B,D)=>[[-L*(.95-u*.25),36+u*8,B/2+L*1.15],[10,36,-200],46]`},
 s_uc:{sn:6,tek:1,...YAD,r:.25,w:{...SAKIN,wave:.8,cloud:.36},o:{tod:.728},ek:[{s:4,ad:'MV Hatır',h:'#8c5a1e',r:.2,x:-64,z:-62},{s:5,ad:'MV Umut',h:'#1c5a78',r:.05,x:-120,z:62}],k:`(u,L,B,D)=>[[L*1.25-u*30,20+u*12,B/2+88-u*20],[-L*.35,9,-6],46]`},
 s_uc2:{sn:4.5,tek:1,...YAD,r:.25,w:{...SAKIN,wave:.8,cloud:.36},o:{tod:.735},ek:[{s:4,ad:'MV Hatır',h:'#8c5a1e',r:.2,x:-64,z:-62},{s:5,ad:'MV Umut',h:'#1c5a78',r:.05,x:-120,z:62}],k:`(u,L,B,D)=>[[-L*2.2-u*24,40+u*14,-14],[L*.6,8,4],44]`},
 f_dalga:{sn:4.5,tek:1,...YAD,r:.25,w:{wave:5.4,wind:10,cloud:.96,rain:.55,fog:.05},o:{spd:.7,tod:.44},k:`(u,L,B,D)=>[[L*.5+54-u*20,9,B/2+34-u*6],[L*.1,D,0],50]`},
 f_gec:{sn:6,tek:1,...YAD,r:.25,w:{wave:4.4,wind:9,cloud:.94,rain:.4,fog:.05},o:{spd:.7,tod:.44},ek:[{s:5,ad:'MV Zeytin',h:'#6d1a2a',r:.05,x:-150,z:-52,v:34}],k:`(u,L,B,D)=>[[L*.9+20,15+u*3,B/2+54],[-L*.25+u*34,9,-26],48]`},
 f_kop:{sn:4,tek:1,...YAD,r:.25,w:{wave:4.4,wind:9,cloud:.94,rain:.5,fog:.05},o:{spd:.7,tod:.44},ek:[{s:5,ad:'MV Zeytin',h:'#6d1a2a',r:.05,x:175,z:-34,v:9}],k:`(u,L,B,D,S)=>[[S.ax+3,S.by+3.6,B*.5+2.5],[L*.5+90,D+4,-22],54,1]`},
 h_eski:{sn:5.5,tek:1,...YAD,r:0,w:{...SAKIN,wave:.7,cloud:.34},o:{tod:.728},k:`(u,L,B,D)=>[[L*(.72-u*.22),12+u*4,B/2+66-u*6],[-L*.04,8,0],44]`},
 h_filo:{sn:5.5,tek:1,...KOR,r:.75,w:{...SAKIN,wave:.4,cloud:.8,fog:.32},o:{spd:0,laden:.05,tod:.7},ek:[{s:5,ad:'MV Defne',h:'#6d1a2a',r:.8,x:-70,z:-110},{s:0,ad:'MV Çınar',h:'#6d1a2a',r:.8,x:60,z:-230}],k:`(u,L,B,D)=>[[L*(.98-u*.16),17+u*5,B/2+84],[-L*.05,9,-60],48]`},
 d_filo:{sn:6,tek:1,...YAD,r:.15,w:{...SAKIN,wave:.8},o:{tod:.31},ek:[{s:5,ad:'MV Zeytin',si:'',h:'#6d1a2a',r:.2,x:-46,z:-66},{s:4,ad:'MV Hatır',h:'#8c5a1e',r:.2,x:-120,z:58},{s:5,ad:'MV Umut',h:'#1c5a78',r:.05,x:-185,z:-46}],k:`(u,L,B,D)=>[[L*1.3-u*34,22+u*16,B/2+78-u*10],[-L*.42,8,-12],48]`},
 d_liman:{sn:5,...KOR,r:.2,p:'ist',w:SAKIN,o:{...LIM,tod:.735},k:`(u,L,B,D)=>[[L*(1.05-u*.2),24+u*6,B/2+L*1.05],[-30,24,-160],46]`},
 o_yan:{sn:6,tek:1,...YAD,r:.15,w:{...SAKIN,wave:.6,cloud:.34},o:{tod:.3},ek:[{s:5,ad:'MV Zeytin',h:'#6d1a2a',r:.05,x:6,z:-48}],k:`(u,L,B,D)=>[[L*(1.35-u*.2),9+u*8,-14+u*22],[0,9,-24],46]`},
 o_liman:{sn:5,...YAD,r:.15,p:'ist',w:SAKIN,o:{...LIM,tod:.3},ek:[],k:`(u,L,B,D)=>[[L*(1.2-u*.3),30+u*8,B/2+L*1.3],[-30,26,-160],46]`},
 b_yol:{sn:6.5,tek:1,...YAD,r:.3,w:{...SAKIN,wave:.7,cloud:.36,fx:'dolphin'},is:96,o:{tod:.258},k:`(u,L,B,D)=>[[L*(.92-u*.3),7+u*6,B/2+54-u*8],[L*.1,8,0],44]`},
 b_ufuk:{sn:6,tek:1,...YAD,r:.3,w:{...SAKIN,wave:.7,cloud:.38},o:{tod:.262},k:`(u,L,B,D)=>[[-L*.55-60-u*70,16+u*26,B*.8+10],[L*.9,20,-26],44]`},
};
(async()=>{ const W=on?640:1280, H=on?360:720, b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}), p=await b.newPage({viewport:{width:W,height:H}}); p.on('pageerror',e=>console.log('ERR',e.message));
 await p.route(/googleapis|gstatic/,r=>r.abort()); await p.addInitScript(()=>{ localStorage.setItem('navlun-gaz','0'); localStorage.setItem('navlun-film','0'); localStorage.setItem('navlun-kalite','yuksek'); let s=12345; Math.random=()=>{ s=(s*1664525+1013904223)>>>0; return s/4294967296; }; });
 await p.goto('file://'+path.join(__dirname,'../oyun/index.html')); await p.waitForSelector('#sf'); await p.waitForFunction(()=>Scene3D.ok);
 await p.evaluate(([W,H])=>{ const c=document.querySelector('#gl'); document.body.append(c); c.style.cssText=`position:fixed;inset:0;width:${W}px;height:${H}px;z-index:99999`; document.querySelector('#app').style.display='none'; const S=Scene3D, X=S.X, K=S._; S.manual=true; S.onFrame=null; K.R.setPixelRatio(1); K.size();
  const V=new K.V3(), Q=new K.V3(), c0=X.cam; window.EKG=[]; X.cam=dt=>{ if (!window.CK) return c0?.(dt); const s=K.S, c=K.cam;
   for (const e of EKG){ const t=CU*CSN, x=e.x+e.v*t, h=e.L/2*.8, y0=K.height(x-h,e.z), y1=K.height(x+h,e.z), z0=K.height(x,e.z-e.B/2), z1=K.height(x,e.z+e.B/2); e.g.position.set(x,(y0+y1)/2*.55-e.d,e.z); e.g.rotation.set((z0-z1)/e.B*.22,0,Math.atan2(y1-y0,h*2)*.7); }
   const [a,q,fov,bag]=CK(CU,s.L,s.B,s.D,s); V.set(...a); Q.set(...q); if (bag){ s.g.updateMatrixWorld(); V.applyMatrix4(s.g.matrixWorld); Q.applyMatrix4(s.g.matrixWorld); c.up.set(0,1,0).applyQuaternion(s.g.quaternion); } else { V.y=Math.max(V.y,K.height(V.x,V.z)+3); c.up.set(0,1,0); Q.y+=Math.sin(K.time*.93)*.3; } c.position.copy(V); c.lookAt(Q); c.fov=fov; return true; }; },[W,H]);
 for (const ad of sec.length?sec:Object.keys(P)){ const q=P[ad], N=Math.round(q.sn*FPS), D=path.join(CIK,ad); fs.mkdirSync(D,{recursive:true});
  await p.evaluate(q=>{ const S=Scene3D, X=S.X, K=S._; for (const e of EKG) K.sea.remove(e.g,e.iz||e.g); EKG=[]; X3.set(null); S.view('sea'); X.hush=!!q.tek; window.CK=null; const SIR=e=>e.si??(e.h==='#6d1a2a'?'Korkut':''); X3.place(q.p||'ist');
   for (const e of q.ek||[]){ S.ship(e.s,SIR(e),e.ad,null,{r:e.r,h:e.h,f:e.h}); const g=K.S.g.clone(); EKG.push({...e,v:e.v||0,g,L:K.S.L,B:K.S.B,d:SHIPS[e.s].draft}); }
   S.ship(q.s,SIR(q),q.ad,null,{r:q.r,h:q.h,f:q.h}); for (const e of EKG){ K.sea.add(e.g); X.iz?.(e.g,e.L,e.B); }
   S.weather({rain:0,fog:0,...q.w},1); const o={dep:0,port:0,spd:1,laden:.75,fill:0,...q.o}; Object.assign(S.tgt,o); Object.assign(S.cur,o); X.near=0; S.cam('sine'); const k=eval(q.k); window.CK=(...a)=>{ if (q.tek) for (const g of X.hul) if (g.userData.gm[0]===7&&!EKG.some(e=>e.g===g)) g.visible=false; return k(...a); }; window.CU=0; window.CSN=q.sn;
   const d=X3.draw; X3.draw=()=>{}; for (let i=0;i<(q.is||120);i++){ X.near=0; S.step(.1); } X3.draw=d; S.step(1/24); },q);
  const t0=Date.now(); let n=0; for (let i=0;i<N;i++){ const ciz=!on||[2,N>>1,N-3].includes(i), f=path.join(D,String(i).padStart(4,'0')+'.jpg');
   const r=await p.evaluate(([i,N,ciz])=>{ const S=Scene3D; window.CU=i/(N-1); S.X.near=0; const d=X3.draw; if (!ciz) X3.draw=()=>{}; S.step(1/24); X3.draw=d; return ciz?document.querySelector('#gl').toDataURL('image/jpeg',.95):null; },[i,N,ciz]); if (r){ fs.writeFileSync(f,Buffer.from(r.split(',')[1],'base64')); n++; } }
  console.log(ad,N,'kare',((Date.now()-t0)/n/1000).toFixed(2),'sn/kare'); }
 await b.close(); })();
