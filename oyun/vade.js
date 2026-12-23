// Navlun vadeli işlemi (FFA): armatör gelecek çeyreğin kirasını bugünden sabitler, çeyrek kapanınca fark nakit ödenir.
const FFS = [.97,1.04,.99,1.03], FFL = [30,60,90]; // mevsim katsayıları, satılabilecek gün seçenekleri
// Vadeli fiyat yalnız bugünün piyasasını kullanır: uzun vadeli ortalamaya yarı yarıya dönüş ve mevsim. Gelecekteki gerçek fiyatı bilmez.
function ffaFwd(G,c,q){ const n=q-G.q, now=mk(G).tc[c], a=FFS[G.q%4], b=FFS[q%4]; if (n<1||q>=G.rounds) return 0; const r=rng(G.seed,'ffa',G.q,q,c), v=now/a*1.01, w=G.scen||G.px?v:SHIPS[c].tc+(v-SHIPS[c].tc)*Math.pow(.62,n); return Math.round(w*b*(.99+r()*.02)/50)*50; }
const ffaOpen = (G,c,q) => (G.ffa||[]).filter(x=>!x.done&&x.c===c&&x.q===q);
const ffaDays = (G,c,q) => ffaOpen(G,c,q).reduce((a,x)=>a+x.d,0);
// Satış, o sınıftaki gemilerin gün sayısını aşamaz. Fazlası korunma değil, bahis olur.
const ffaRoom = (G,c,q) => Math.max(0,DAYQ*G.ships.filter(s=>s.cls===c&&!s.bb).length-ffaDays(G,c,q));
function ffaSell(G,c,q,d){ const p=ffaFwd(G,c,q); if (!p||d>ffaRoom(G,c,q)||d<=0) return null; const x={c,q,d,p:Math.round(p*.995),f:G.q}; (G.ffa??=[]).push(x); return x; }
const ffaVal = (G,x) => (x.p-Math.round(ffaFwd(G,x.c,x.q)*1.005))*x.d; // bugün geri alınsa sonuç
function ffaBuy(G,i){ const x=G.ffa?.[i]; if (!x||x.done||x.q<=G.q) return null; const v=ffaVal(G,x); x.done=1; x.v=v; x.e=mk(G).tc[x.c]; x.er=1; G.cash+=v; G.qx.ffa=(G.qx.ffa||0)+v; return v; }
// Çeyrek kapanırken uzlaşma. Erken kapatılanın parası kasaya girmiştir, yalnız kâra yazılır.
function ffaSettle(G){ let s=0; for (const x of G.ffa||[]) if (!x.done&&x.q===G.q){ x.e=mk(G).tc[x.c]; x.v=(x.p-x.e)*x.d; x.done=1; s+=x.v; } return s; }

/* ---------- Ekran ---------- */
function ffaBox(){ const cs=[...new Set(G.ships.filter(s=>!s.bb).map(s=>s.cls))], qs=[G.q+1,G.q+2].filter(q=>q<G.rounds), op=(G.ffa||[]).map((x,i)=>({...x,i})).filter(x=>!x.done), dn=(G.ffa||[]).filter(x=>x.done).slice(-3).reverse(); U.ffd=FFL.includes(U.ffd)?U.ffd:90; const f=v=>(v<0?'−':'+')+usd(Math.abs(v));
  return `<h3>Navlun vadelisi (FFA)</h3><p class="mut">Gelecek çeyreğin günlük kirasını bugünden satarsınız. Piyasa düşerse aradaki farkı alırsınız, yükselirse ödersiniz. Geminiz ayrıca piyasada çalışır, iki sonuç birbirini dengeler.</p>
  ${op.map(x=>{ const v=ffaVal(G,x); return `<div class="row sp ln"><span class="g"><b>${SHIPS[x.c].name}, ${qName(x.q)}</b><br><span class="mut">${x.d} gün, günlük ${usd(x.p)} fiyattan satıldı. Bugün kapatılsa <b class="nb ${sg(v)}">${f(v)}</b></span></span><button data-a="ffa-b" data-v="${x.i}">Kapat</button></div>`; }).join('')}
  ${!qs.length?'<p class="mut">Kalan süre yeni bir vadeli satış için kısa.</p>':`<label>Satılacak gün</label><div class="seg">${FFL.map(d=>`<button data-a="ffa-d" data-v="${d}" aria-pressed="${U.ffd===d}">${d} gün</button>`).join('')}</div>
  ${cs.map(c=>`<div class="ln"><b>${SHIPS[c].name}</b><br><span class="mut">Bugünkü piyasa kirası ${usd(mk(G).tc[c])}</span><div class="row" style="margin-top:8px">${qs.map(q=>`<button class="g" data-a="ffa-s" data-v="${c},${q}" ${ffaRoom(G,c,q)<U.ffd?'disabled':''}>${qName(q)}: ${usd(Math.round(ffaFwd(G,c,q)*.995))}</button>`).join('')}</div></div>`).join('')}<p class="mut">Her sınıfta en çok gemilerinizin gün sayısı kadar satabilirsiniz.</p>`}
  ${dn.length?`<h4>Kapanan işlemler</h4>${dn.map(x=>`<p class="ln">${SHIPS[x.c].name}, ${qName(x.q)}, ${x.d} gün. Satış ${usd(x.p)}, ${x.er?'erken kapatıldı':`gerçekleşen piyasa ${usd(x.e)}`}. Sonuç <b class="${sg(x.v)}">${f(x.v)}</b></p>`).join('')}`:''}`; }
const FFA = { 'ffa-d'(v){ U.ffd=+v; render(true); },
  'ffa-s'(v){ const [c,q]=v.split(',').map(Number), x=ffaSell(G,c,q,U.ffd); if (x) toast(`${SHIPS[c].name} için ${x.d} gün, günlük ${usd(x.p)} fiyattan satıldı`); save(); render(true); },
  'ffa-b'(i){ const v=ffaBuy(G,+i); if (v!=null) toast(v<0?`Pozisyon ${usd(-v)} zararla kapatıldı`:`Pozisyon ${usd(v)} kârla kapatıldı`); save(); render(true); } };
