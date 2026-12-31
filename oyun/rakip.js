// Rakiplerin hamleleri: her şirketin kendi huyu var, oyuncunun kararlarına göre davranır. Yalnız tek kişilik oyunda çalışır.
const HUY = [ // rakibin huyu ve neye tepki verdiği
  ['Fırsat gördüğünde gemi alır, bankaya borçlanmaktan çekinmez.','Filo büyütürseniz ya da borcunuz artarsa harekete geçer.'],
  ['Yük kapmak için navlunu kırar, gerekirse zararına taşır.','İyi kazandığınız gemi sınıfını hedef alır.'],
  ['Risk almaz, kasasını dolu tutar, ortak iş yapmayı sever.','Piyasa zayıfsa havuz önerir.'],
  ['Temiz gemi ve düzgün evrakla iyi kiracıları kendine çeker.','İtibarınız ya da karbon notunuz düşükse müşterinizi alır.'],
  ['Her masrafı kısar, yetişmiş denizciyi başkasından toplar.','İyi eğitilmiş ekibiniz varsa gözü onlardadır.'] ];
const rkIy = R => clamp(R.iy||0,-3,3);
function rkTop(G){ const g={}; for (const v of G.voyages) if (v.q===G.q-1&&!v.tc) g[v.cls]=(g[v.cls]||0)+(v.act?.gross||0); const l=Object.entries(g).sort((a,b)=>b[1]-a[1])[0]; return l?+l[0]:G.ships[0]?.cls??0; }
// Çeyrek başında çağrılır: en çok iki rakip hamle yapar
function rkPlan(G){ G.mv=null; if (!G.solo||G.over||G.bust||G.q<1||kapali(G,'rel',2)||!G.ships.length) return; const h=G.hist[G.hist.length-1], h0=G.hist[G.hist.length-2], grew=h.fleet>(h0?.fleet??G.start.length), m=mk(G), top=rkTop(G), out=[];
  const W=[grew?.85:h.k.debt>.6?.8:.35, h.k.tceIx>.95?.8:.35, h.k.tceIx<.85?.65:.3, h.k.rep<62||h.k.aer>1?.75:.2, G.crew>=2?.75:.25];
  G.rivals.forEach((R,i)=>{ if (R.bust!=null||R.sold||R.calm>G.q) return; const r=rng(G.seed,'hamle',G.q,i), u=r(), p=W[i]*(1-.1*rkIy(R)); if (u>p) return; const x={i,w:p-u,k:'',st:null}, sc=scale(top);
    if (i===0){ const S=G.ships.filter(s=>!s.bb&&!s.rsv&&s.avail<=qEnd(G)); if (grew||S.length<2||owned(G).length<2) Object.assign(x,{k:'arz',c:top,f:.95,m:Math.round(9e4*sc/1e4)*1e4}); else { const s=S.sort((a,b)=>shipValue(b,m)-shipValue(a,m))[0], z=h.k.debt>.6?.9+r()*.05:1.03+r()*.06; Object.assign(x,{k:'al',s:s.id,lo:h.k.debt>.6?1:0,p:Math.round(shipValue(s,m)*z/1e5)*1e5}); } }
    if (i===1) Object.assign(x,{k:'kir',c:top,f:.92+r()*.02,m:Math.round(11e4*sc/1e4)*1e4});
    if (i===2) Object.assign(x,{k:'hav',c:top,f:1,m:Math.round(m.tc[top]*2.2/1e4)*1e4});
    if (i===3) Object.assign(x,{k:'mus',m:Math.round(14e4*sc/1e4)*1e4,d:h.k.rep<62?5:4});
    if (i===4){ const s=G.ships.find(y=>!y.bb&&y.kap); Object.assign(x,{k:'per',m:Math.round((5e4+3e4*G.ships.length)/1e4)*1e4,s:s?.id}); }
    out.push(x); });
  out.sort((a,b)=>b.w-a.w); if (out.length) G.mv={q:G.q,l:out.slice(0,2)}; for (const x of G.mv?.l||[]) if (x.k==='mus') x.r0=G.rep; }
const rkOn = G => G.mv?.q===G.q?G.mv.l:[];
// Bu çeyrekte navlunu etkileyen çarpan
const rkF = (G,c) => rkOn(G).reduce((a,x)=>x.c===c?a*x.f:a,1)*(G.hk?.nv||[]).reduce((a,n)=>G.q>=n.a&&G.q<=n.b?a*n.f:a,1)*(G.bon&&G.bon.c===c&&G.q>=G.bon.a&&G.q<=G.bon.b?G.bon.f:1);
const rkApply = (G,c,L) => { const f=rkF(G,c); return f===1?L:L.map(x=>({...x,mkt:x.mkt*f,resv:x.resv*f,open:{...x.open,rate:rnd(x.open.rate*f)}})); };
function rkText(G,x){ const c=x.c!=null?SHIPS[x.c].name:'', s=x.s&&G.ships.find(y=>y.id===x.s), P=v=>'%'+Math.abs(Math.round((v-1)*100));
  return { arz:['Filosunu büyütüyor',`Sizin çalıştığınız ${c} sınıfına iki gemi daha soktu. Gemi çoğalınca bu sınıfta navlun ${P(x.f)} düştü.`,[['Kiracılara erken git',`Müşteri ziyaretleri ${usdK(x.m)} tutar, düşüşün yarısını geri alırsınız`],['Bekle','Para harcamazsınız, düşük navlun bu çeyrek sürer']]],
    al:['Geminize talip oldu',x.lo?`Borcunuzun yükseldiğini görmüş. ${s?.name||''} için ${mlnK(x.p)} öneriyor, bu değerin altında.`:`${s?.name||''} için ${mlnK(x.p)} öneriyor. Bu, piyasa değerinin üstünde.`,[['Gemiyi sat','Para hemen kasaya girer, geminin seferlerinden vazgeçersiniz'],['Reddet','Gemi sizde kalır']]],
    kir:['Navlunu kırıyor',`Geçen çeyrek ${c} seferlerinizden iyi kazandınız. Şimdi aynı kiracılara daha ucuza gidiyor, bu sınıfta navlun ${P(x.f)} düştü.`,[['Müşteriyi elde tut',`Hizmet ve indirim için ${usdK(x.m)} harcarsınız, düşüşün yarısını geri alırsınız`],['Fiyat savaşına gir','Navlun bu çeyrek biraz daha düşer, rakip yorulur. Sonraki üç çeyrek rahat edersiniz'],['Karşılık verme','Başka gemi sınıfı ve bölgeye yönelirsiniz']]],
    hav:['Havuz öneriyor',`${c} gemilerinizi ortak pazarlayalım diyor. Birlikte daha güçlü pazarlık edersiniz.`,[['Havuza katıl',`Yönetim payı ${usdK(x.m)}. Bu sınıfta navlun bu çeyrek %4 artar`],['Teşekkür et, katılma','Bağımsız kalırsınız']]],
    mus:['Müşterinizi çekiyor',`Kiracılarınıza temiz gemi ve düzgün evrak vaat ediyor. Yanıt vermezseniz itibarınız ${x.d} puan düşer.`,[['Bağımsız denetim yaptır',`${usdK(x.m)} ödersiniz, sonuç iyi çıkar ve itibarınız 1 puan artar`],['Yanıt verme',`İtibar ${x.d} puan düşer`]]],
    per:['Ekibinize göz dikti',`Zabitlerinize daha yüksek maaş önerdi.${s?` ${s.name} gemisinin kaptanı da listede.`:''}`,[['Prim ver, ekibi tut',`${usdK(x.m)} ödersiniz, ekip kalır, morali yükselir`],['Gitmelerine izin ver','Mürettebat eğitimi bir basamak düşer']]] }[x.k]; }
const usdK = x => '$'+Math.round(x).toLocaleString('tr-TR'), mlnK = x => '$'+(x/1e6).toLocaleString('tr-TR',{minimumFractionDigits:1,maximumFractionDigits:1})+' mn';
const rkCost = (x,o) => o===0&&x.k!=='al'?x.m:0;
function rkAns(G,j,o,auto){ const x=rkOn(G)[j]; if (!x||x.st!=null||G.active&&!auto) return false; const R=G.rivals[x.i], c=rkCost(x,o); if (c&&G.cash<c) return false; if (c){ G.cash-=c; G.qx.maint=(G.qx.maint||0)+c; } const iy=d=>{ R.iy=clamp((R.iy||0)+d,-3,3); };
  if (x.k==='al'&&o===0){ const s=G.ships.find(y=>y.id===x.s); if (!s||!sellShip(G,s.id,x.p)) return false; R.fleet[s.cls]++; R.loan+=x.p*.7; R.cash-=x.p*.3; iy(1); }
  if (x.k==='al'&&o===1&&!auto) iy(-.5);
  if (x.k==='arz'&&o===0) x.f=1-(1-x.f)/2;
  if (x.k==='kir'){ if (o===0) x.f=1-(1-x.f)/2; if (o===1){ x.f-=.04; R.cash-=8e5*scale(x.c); R.calm=G.q+4; iy(-1); G.bon={c:x.c,f:1.03,a:G.q+1,b:G.q+3}; } }
  if (x.k==='hav'){ if (o===0){ x.f=1.04; iy(1); } }
  if (x.k==='mus'){ if (o===0) G.rep=clamp(G.rep+1,5,100); else G.rep=clamp(G.rep-x.d,5,100); }
  if (x.k==='per'){ if (o===0){ for (const s of G.ships) { s.yor=Math.max(0,(s.yor||0)-10); s.mor=clamp((s.mor??70)+8,0,100); } } else G.crew=Math.max(0,G.crew-1); }
  x.st=o; G._c=null; return true; }
// Çeyrek kapanırken yanıtsız kalan hamle, yanıt vermemiş sayılır
function rkShut(G){ rkOn(G).forEach((x,j)=>{ if (x.st==null) rkAns(G,j,rkText(G,x)[2].length-1,1); }); }

/* ---------- Görünüm ---------- */
const rkWait = () => G?.solo&&!G.over&&!G.bust?rkOn(G).filter(x=>x.st==null).length:0;
const iyT = R => { const v=rkIy(R); return v>=1?'<span class="good">Size karşı dostça</span>':v<=-1?'<span class="bad">Size karşı kızgın</span>':'Size karşı tarafsız'; };
function rkBox(){ const L=rkOn(G); if (!G.solo) return ''; if (!L.length) return `<h3>Bu çeyreğin hamleleri</h3><p class="mut">${G.q<1||kapali(G,'rel',2)?'Rakipler henüz sizi izliyor. İlk hamleleri çok geçmeden gelir.':'Bu çeyrek kimse size karşı bir hamle yapmadı.'}</p>`;
  return `<h3>Bu çeyreğin hamleleri</h3>${L.map((x,j)=>{ const [t,d,o]=rkText(G,x); return `<div class="note rkm"><b>${esc(G.rivals[x.i].n)}: ${t}</b><p>${esc(d)}</p>${x.st!=null?`<p class="mut">Yanıtınız: ${o[x.st][0]}</p>`:o.map((q,k)=>`<button class="opt" data-a="rk-y" data-v="${j},${k}" ${G.cash<rkCost(x,k)?'disabled':''}><b>${q[0]}</b><small>${q[1]}</small></button>`).join('')}</div>`; }).join('')}`; }
const rkNote = () => rkWait()?`<p class="note"><b>${G.rivals[rkOn(G).find(x=>x.st==null).i].n} bir hamle yaptı.</b> Çeyrek kapanmadan yanıt verin. <button class="lnk" data-a="tab" data-v="rel">Hamleyi gör</button></p>`:'';
const RKA = { 'rk-y'(v){ const [j,o]=v.split(',').map(Number), x=rkOn(G)[j]; if (x?.k==='al'&&o===0&&!sure('Gemi satılacak. Onay için tekrar basın')) return; if (rkAns(G,j,o)){ toast('Yanıtınız iletildi'); if (!G.ships.some(s=>s.id===U.ship)) U.ship=G.ships[0].id; } save(); render(true); } };
