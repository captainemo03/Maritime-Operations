// Müşterek avarya: ortak tehlikede bilerek yapılan fedakârlık gemi, yük ve navlun arasında paylaştırılır (York-Anvers Kuralları).
// Yükün yaklaşık fatura değeri, birim başına dolar
const AVD = { ore:100,coal:110,wheat:240,corn:210,soy:420,baux:60,clink:50,steel:650,scrap:370,urea:380,phos:150,sugar:440,nickel:60,salt:35,gyps:25,chip:90,petc:120,timber:350,cement:90,marble:300,paper:900,rebar:580,flour:380,fert:400,wind:9000,plant:8000,rail:9000,rig:9000,modul:12000,crane:8000,jacket:4000,box:40000,boxh:35000,boxe:2000,boxr:45000,gasoil:750,gasol:780,jet:800,naph:620,crude:560,fuel:470,palm:950,acid:90,meth:340,caus:400,sunf:1000,xyl:900,lpg:320,nh3:270,lng:250,car:24000,ev:32000,heavyv:60000,trail:3000,truck:4000,banana:900,meat:4500,citrus:900,fish:2800,cattle:1400,sheep:130 };
// hangi olay hangi tür dosya açar. yuk: denize atma, otur: karaya oturma, sig: sığınma limanı, yan: yangın
const AVE = { param:'yuk', monsoon:'yuk', icing:'yuk', sand:'otur', low:'otur', aurora:'otur', tsunami:'otur', cyclone:'sig', winter:'sig', rogue:'sig', ice:'sig', volcano:'sig', slosh:'sig', liq:'sig', imdg:'yan' };
// kalem: [ad, müşterek mi, kimin (s gemi, c yük, f navlun, '' hiçbiri), payı, neden]. Gemi kalemlerinin payı olayın hasar masrafından, yük kalemlerininki geminin fedakârlığından hesaplanır
const AVT = {
  yuk:{ h:"The ship took on a dangerous list. To bring her upright the master deliberately jettisoned part of the deck cargo and called a tug.", k:[
    ["Cargo jettisoned",1,'c',.4,"The cargo was sacrificed on purpose to save the ship and the rest of the cargo."],
    ["Freight lost on the jettisoned cargo",1,'f',0,"If cargo is sacrificed on purpose, the freight on it counts as a sacrifice too."],
    ["Tug that towed the ship to calm water",1,'s',.6,"It is an extraordinary expense made to escape a common danger."],
    ["Bulwarks and deck fittings crushed by the sea",0,'s',.4,"Wave damage is an accident, nobody did it on purpose. It stays with the shipowner."],
    ["Cargo crushed in the hold when the ship listed",0,'c',.3,"The cargo shifted by itself, it was not sacrificed on purpose. It stays with the cargo owner."],
    ["Market price missed because the cargo arrived late",0,'',.35,"Under the rules, loss caused by delay never enters general average."] ] },
  otur:{ h:"The ship grounded on a shoal. The master had part of the cargo lightered into barges and refloated the ship with tugs.", k:[
    ["Tugs that refloated the ship",1,'s',.42,"It is the expense that saved ship and cargo from a common danger."],
    ["Bottom plates crushed when she struck",0,'s',.4,"Grounding is an accident. Accidental damage stays with the shipowner."],
    ["Lightering cargo into barges",1,'s',.18,"An extraordinary expense made to lighten a grounded ship is shared."],
    ["Cargo spilled into the sea during lightering",1,'c',.2,"It is a direct consequence of the decision to lighten the ship, so it is shared."],
    ["Cargo wetted at the moment of grounding",0,'c',.3,"The wetting came from the accident itself. It stays with the cargo owner."],
    ["Charterer’s claim for damages for delay",0,'',.35,"Under the rules, loss caused by delay never enters general average."] ] },
  sig:{ h:"The ship could no longer continue safely. To save ship and cargo the master entered a port of refuge under tow.", k:[
    ["Ship equipment damaged in the accident",0,'s',.4,"It is accidental damage, not done on purpose. It stays with the shipowner."],
    ["Tug that towed her to the port of refuge",1,'s',.32,"It is an extraordinary expense made while ship and cargo were in danger together."],
    ["Entry and pilotage charges at the port of refuge",1,'s',.13,"Charges at a port entered for the common safety are shared."],
    ["Discharging and reloading cargo for the repair",1,'s',.15,"It was done for a repair needed to continue the voyage safely, so it is shared."],
    ["Cargo that spoiled by itself on the way",0,'c',.3,"Loss arising from the nature of the cargo stays with the cargo owner."],
    ["Market price missed because the cargo arrived late",0,'',.35,"Under the rules, loss caused by delay never enters general average."] ] },
  yan:{ h:"Fire broke out in the cargo. To put it out the master deliberately flooded the cargo space and called a salvage tug.", k:[
    ["Cargo burned by the flames",0,'c',.5,"Fire is an accident. Burned cargo stays with its owner."],
    ["Cargo spoiled by the fire-fighting water",1,'c',.4,"The water was used on purpose to save the ship and the rest of the cargo."],
    ["Salvage tug’s fee",1,'s',.35,"It is an extraordinary expense made to escape a common danger."],
    ["Ship’s plating burned by the fire",0,'s',.4,"Damage done by the flames is accidental. It stays with the shipowner."],
    ["Damage the fire-fighting water did to the ship",1,'s',.25,"Damage done on purpose to put out a fire is a sacrifice."],
    ["Cargo tainted by smoke",0,'c',.2,"The rules expressly leave out damage by smoke and heat."] ] } };
const AVO = [ // [seçenek, tahsil oranı, itibar, sonuç]
  ["Take an average bond from the cargo owner and a guarantee from their insurer, then deliver the cargo",1,0,"That was the right order. The cargo’s share is now secured."],
  ["Deliver the cargo at once and ask for its share later",.4,0,"The cargo has left your hands. The carrier’s lien on cargo ends with delivery, so only part of the share could be collected."],
  ["Sell part of the cargo and take the share from the sale",.5,-4,"Cargo cannot be sold without a court order. The receiver claimed damages and your reputation fell."] ];
const AVI = [ // yük sahibinin kusur itirazına yanıt
  ["Settle for half of the share",.5,"The ship sailed poorly maintained, so a lawsuit was risky. You received half of the share."],
  ["Sue for the whole share",.1,"The court accepted that the ship sailed poorly maintained. The cargo owner was released from paying."],
  ["Give up the share",0,"You collected nothing. A settlement could have brought in half of the share."] ];
const avBin = x => Math.max(1e3,Math.round(x/1e3)*1e3);
function avTur(v,r){ const t=r?.hit&&AVE[r.id], c=CARGOS[v.cg.cg]; if (!t||!AVD[v.cg.cg]||c.t==='pax'||v.cls===21||r.cost<3e4||v.hij) return null; return t==='yuk'&&!(['cont','gen'].includes(cat(v.cls))&&c.t!=='heavy')?'sig':t; }
const avIlk = (G,v) => G.ilk||kapali(G,'eks',2)?null:(v.log||[]).find(r=>avTur(v,r));
// dosya sefer biterken açılır. Bütün tutarlar dosyaya yazılır, sonradan değişmez
function avAc(G,v,s,cond0){ const e=avIlk(G,v); if (!e||(G.avr??=[]).some(a=>a.id===v.id)) return null; const t=avTur(v,e), r=rng(G.seed,v.cg.id,'avarya'), T=AVT[t], u=AVD[v.cg.cg], q=v.act.qty, own=T.k.reduce((a,k)=>a+(k[1]&&k[2]==='s'?k[3]:0),0)*e.cost;
  let atik=0; const K=T.k.map(k=>{ const z=.8+r()*.4; if (k[2]==='s') return avBin(e.cost*k[3]); if (k[2]==='f') return -1; if (k[2]===''||t!=='yuk'||!k[1]) return avBin(own*k[3]*z); atik=Math.min(q*.2,Math.max(1,Math.round(own*k[3]*z/u))); return avBin(atik*u); }); // denize atılan yük tam adet ya da ton
  const f=v.act.gross/q; K.forEach((x,i)=>{ if (x<0) K[i]=avBin(atik*f); });
  const a={ id:v.id, t, ev:e.id, ship:v.ship, cls:v.cls, q:G.q, rt:[v.cg.load,v.cg.disch], cg:v.cg.cg, w:q, K, ...(atik?{atik}:{}), V:[avBin(Math.max(shipValue({...s,cond:cond0},mk(G)),e.cost*2)),avBin(q*u),avBin(v.act.gross)], ku:cond0<66?Math.round(cond0):0, st:0, s:[] }; G.avr.push(a); v.ga=1; return a; }
// paylaştırma: kurtulan değer = kazadan önceki değer − özel avarya. Feda edilen mal da payını öder, çünkü bedeli ona geri verilir
function avHes(a){ const T=AVT[a.t].k, top=(g,w)=>T.reduce((x,k,i)=>x+(k[1]===g&&k[2]===w?a.K[i]:0),0), G0=['s','c','f'].map(w=>top(1,w)), P=['s','c','f'].map(w=>top(0,w)), KD=a.V.map((v,i)=>v-P[i]), ga=G0.reduce((x,y)=>x+y,0), tk=KD.reduce((x,y)=>x+y,0), or=ga/tk, pay=KD.map(k=>k*or); return { G0, P, KD, ga, tk, or, pay, net:pay.map((x,i)=>x-G0[i]), al:Math.max(0,pay[1]-G0[1]) }; }
const avYan = a => AVT[a.t].k.filter((k,i)=>a.s[i]!==k[1]).length;
function avBitir(G,a,auto){ const h=avHes(a), n=avYan(a), tem=auto?.4:AVO[a.tem][1], it=a.ku?auto?0:AVI[a.itz][1]:1, sin=auto?.8:1-.06*n, ucr=a.dog&&!auto?0:avBin(6e3*scale(a.cls)), dv=a.ku&&a.itz===1&&!G.ins?.fdd?avBin(25e3*scale(a.cls)):0;
  a.res={ al:Math.round(h.al*tem*it*sin), tam:h.al, ucr, dv, n }; const net=a.res.al-ucr-dv; G.cash+=net; G.qx.law=(G.qx.law||0)-net; a.st=9; if (auto) a.auto=1; else G.rep=clamp(G.rep+AVO[a.tem][2]+(!a.tem&&!n?1:0),5,100);
  const kay=h.al*(a.ku?.5:1)-a.res.al; if (kay>2e4) addErr(G,'avarya',kay,a.auto?`the average file for ${a.ship} was not settled before the quarter closed`:a.tem?`“${AVO[a.tem][0]}” was chosen in the average of ${a.ship}`:a.ku&&a.itz?`“${AVI[a.itz][0]}” was chosen in the average of ${a.ship}`:`${n} items were sorted wrongly in the average of ${a.ship}`);
  if (G.cash<0&&!G.crisis) G.crisis={need:-G.cash,q:G.q}; return a; }
const avKapat = G => { for (const a of G.avr||[]) if (a.st<9) avBitir(G,a,1); };
const avAcik = G => (G.avr||[]).filter(a=>a.st<9);

/* ---------- Ekran ---------- */
const avNot = (v,r) => G.ilk||avIlk(G,v)!==r?'':`<div class="note"><b>General average declared</b><br>${AVT[avTur(v,r)].h} Ship, cargo and freight will share the loss. You will work out the adjustment when the voyage ends.</div>`;
// olay sahnesi: römorkör yalnız denizde görünür, limanda zaten rıhtımdadır
const avSahne = (v,r) => { if (G.ilk||avIlk(G,v)!==r) return; const t=avTur(v,r); if (t==='yan'||t==='yuk'||!isPt(ORD[sail.li])) X3.avarya?.(t); };
const avKutu = () => { const L=avAcik(G), D=(G.avr||[]).filter(a=>a.st===9).slice(-4).reverse(); return L.length||D.length?`<h3>General average</h3>${L.map(a=>`<button class="opt" data-a="av" data-v="${esc(a.id)}"><b>${esc(a.ship)}, ${EVENTS.find(e=>e.id===a.ev).n}</b><small>${PORT[a.rt[0]].name} – ${PORT[a.rt[1]].name}. Share the loss between ship, cargo and freight</small></button>`).join('')}${D.map(a=>`<div class="row sp ln"><span class="g">${esc(a.ship)}, ${qName(a.q)}<br><span class="mut">${a.auto?"Not handled in time":"Collected from cargo"} ${usd(a.res.al)}</span></span><button data-a="av" data-v="${esc(a.id)}">View account</button></div>`).join('')}`:''; };
const AVN = ["Ship","Cargo","Freight"];
const avAdim = n => `<p class="mut">Step ${n} / 3</p>`;
function avPay(a,h){ const y=(n,f)=>`<tr><td>${n}</td>${[0,1,2].map(i=>`<td>${f(i)}</td>`).join('')}</tr>`; return `<div class="scroll"><table><tr><th></th>${AVN.map(n=>`<th>${n}</th>`).join('')}</tr>${y("Contributory value",i=>usd(h.KD[i]))}${y(`Share, ${n1(h.or*100,3)}%`,i=>usd(h.pay[i]))}${y("Own sacrifice",i=>usd(h.G0[i]))}${y("<b>Result</b>",i=>`<b>${Math.abs(h.net[i])<1?'0':`${usd(Math.abs(h.net[i]))} ${h.net[i]>0?"to pay":"to receive"}`}</b>`)}</table></div>
  <div class="avc" role="img" aria-label="Shares of the contributory values">${AVN.map((n,i)=>`<i class="a${i}" style="flex:${Math.max(.03,h.KD[i]/h.tk)}"></i>`).join('')}</div><p class="avl">${AVN.map((n,i)=>`<span><i class="a${i}"></i>${n} ${pct(h.KD[i]/h.tk)}</span>`).join('')}</p>`; }
function avCoz(a,h){ const T=AVT[a.t].k, L=T.map((k,i)=>k[1]?n0(a.K[i]):'').filter(Boolean); return `<ol><li>Total to share = ${L.join(' + ')} = ${usd(h.ga)}</li><li>Sum of contributory values = ${h.KD.map(x=>n0(x)).join(' + ')} = ${usd(h.tk)}</li><li>Rate = ${n0(h.ga)} ÷ ${n0(h.tk)} = ${n1(h.or*100,3)}%</li><li>Cargo’s share = ${n0(h.KD[1])} × ${n1(h.or*100,3)}% = ${usd(h.pay[1])}</li>${h.G0[1]?`<li>Cargo’s result = ${n0(h.pay[1])} − ${n0(h.G0[1])} (cargo sacrificed) = ${usd(h.pay[1]-h.G0[1])}</li>`:''}</ol>`; }
function avView(a){ const T=AVT[a.t], h=avHes(a), c=CARGOS[a.cg], E=EVENTS.find(e=>e.id===a.ev), bas=`<button class="lnk" data-a="av" data-v="">Back to the legal page</button><h2>General average</h2><p><b>${esc(a.ship)}</b>, ${qt(a.cg,a.w)} ${lc(c.n)}, ${PORT[a.rt[0]].name} – ${PORT[a.rt[1]].name}. Event: ${lc(E.n)}.</p>`;
  const sin=()=>`<div>${T.k.map((k,i)=>{ const ok=a.s[i]===k[1]; return `<div class="avk ${ok?'':'yan'}"><div class="row sp"><b class="g">${k[0]}</b><span>${usd(a.K[i])}</span></div><small>${a.s[i]==null?'':ok?"<span class=\"good\">Correct.</span> ":"<span class=\"bad\">Wrong.</span> "}${k[1]?"General average":k[2]?"Particular average":"Not shared"}. ${k[4]}</small></div>`; }).join('')}</div>`;
  if (a.st===0) return `${bas}${avAdim(1)}<p>${T.h}</p><div class="note"><b>Rule</b><br>A sacrifice made on purpose to escape a common danger is paid by ship, cargo and freight together. Accidental loss is particular average and stays with the owner of the property.</div><h3>The ship is at the discharge port. How will you deliver the cargo?</h3>${AVO.map((o,i)=>`<button class="opt" data-a="av-t" data-v="${i}">${o[0]}</button>`).join('')}`;
  if (a.st===1){ const n=T.k.filter((_,i)=>a.s[i]!=null).length; return `${bas}<p class="note">${AVO[a.tem][3]}</p>${avAdim(2)}<h3>Which losses are shared?</h3><p>${T.h}${a.atik?` Cargo jettisoned: ${qt(a.cg,a.atik)}.`:''} Decide for each item.</p>${T.k.map((k,i)=>`<div class="avk"><div class="row sp"><b class="g">${k[0]}</b><span>${usd(a.K[i])}</span></div><div class="seg"><button data-a="av-s" data-v="${i},1" aria-pressed="${a.s[i]===1}">Shared</button><button data-a="av-s" data-v="${i},0" aria-pressed="${a.s[i]===0}">Stays with the owner</button></div></div>`).join('')}<button class="pri" data-a="av-u" style="width:100%" ${n<T.k.length?'disabled':''}>${n<T.k.length?`${T.k.length-n} items to go`:"Send to the average adjuster"}</button>`; }
  if (a.st===2) return `${bas}${avAdim(3)}<h3>${avYan(a)?`${T.k.length-avYan(a)} / ${T.k.length} items correct`:"All items correct"}</h3>${sin()}
  <h3>Contributory values</h3><p>Each party takes part in proportion to the value of its saved property. Particular average is deducted from the value before the accident. Sacrificed property is not deducted, because its value is paid back to its owner.</p><div class="scroll"><table><tr><th></th>${AVN.map(n=>`<th>${n}</th>`).join('')}</tr><tr><td>Value before the accident</td>${a.V.map(x=>`<td>${usd(x)}</td>`).join('')}</tr><tr><td>Particular average</td>${h.P.map(x=>`<td>${x?'−'+usd(x):'0'}</td>`).join('')}</tr><tr class="t"><td>Contributory value</td>${h.KD.map(x=>`<td>${usd(x)}</td>`).join('')}</tr></table></div>
  <label>What is the general average rate in per cent? (total shared ÷ sum of contributory values)<span class="row"><input id="av-or" class="g" inputmode="decimal" autocomplete="off" placeholder="Example: 1.25"><button class="pri" data-a="av-h">Check</button></span></label>${a.dn?`<p class="bad" role="status">That rate is not right. Add up the ${T.k.filter(k=>k[1]).length} shared items and divide by the sum of the three contributory values.</p>`:''}<button class="lnk" data-a="av-g">Show the solution</button><p class="mut">If you find the rate yourself you pay no fee to the average adjuster.</p>`;
  if (a.st===3) return `${bas}<h3>Adjustment</h3>${avPay(a,h)}<div class="note"><b>The cargo owner objects</b><br>The ship sailed with a condition of ${a.ku} and poor maintenance. The cargo owner’s lawyer says they will not pay the share because the ship was unseaworthy.</div><h3>Your answer</h3>${AVI.map((o,i)=>`<button class="opt" data-a="av-i" data-v="${i}">${o[0]}</button>`).join('')}`;
  const z=a.res; return `${bas}<div class="hero"><div><span>Collected from cargo</span><div class="big">${usd(z.al)}</div></div><div><span>Cargo’s debt</span><div class="big">${usd(z.tam)}</div></div><div><span>Adjuster and lawyer</span><div class="big">${usd(z.ucr+z.dv)}</div></div></div>
  ${a.auto?"<p class=\"note\">You did not look at the file before the quarter closed. The cargo was delivered without security and only part of the share could be collected.</p>":`<p>${AVO[a.tem][3]}</p>${z.n?`<p>You sorted ${z.n} items wrongly, so the cargo side disputed the adjustment and less was collected.</p>`:''}${a.ku?`<p>${AVI[a.itz][2]}</p>`:''}`}${z.tam?'':"<p>The cargo has already given more than its share through the goods lost at sea. So it is owed money instead of owing it. Your hull insurance (H&M) paid the ship’s contribution.</p>"}
  <h3>Adjustment</h3>${avPay(a,h)}<p>What is paid and what is received balance exactly. The ship’s sacrifice first came out of your own pocket, and the cargo’s share brought part of it back.</p>${avCoz(a,h)}${katla('avk',"Items and reasons",sin())}
  <div class="note"><b>Why does it matter?</b><br>Under the York-Antwerp Rules, general average needs a common danger, an extraordinary sacrifice made on purpose and reasonable conduct. If the ship sailed unseaworthy, the cargo owner may be released from paying. The court decided so in the CMA CGM Libra case.</div>`; }
const avBul = () => (G.avr||[]).find(a=>a.id===U.av);
const avSon = a => { if (a.ku) a.st=3; else avBitir(G,a); save(); render(); };
const AVA = {
  av(v){ U.av=v||null; U.wh=null; U.tab='law'; render(); },
  'av-t'(v){ const a=avBul(); if (a?.st!==0) return; a.tem=+v; a.st=1; if (v==='0') toast("The cargo’s share is secured"); save(); render(); },
  'av-s'(v){ const a=avBul(), [i,x]=v.split(',').map(Number); if (a?.st!==1) return; a.s[i]=x; save(); render(true); },
  'av-u'(){ const a=avBul(); if (a?.st!==1) return; a.st=2; save(); render(); },
  'av-h'(){ const a=avBul(); if (a?.st!==2) return; const v=parseN($('#av-or').value), o=avHes(a).or*100; if (!Number.isFinite(v)) return toast("Enter a number first"); if (Math.abs(v-o)<=Math.max(.006,o*.01)){ a.dog=1; toast("Correct calculation"); return avSon(a); } a.dn=1; save(); render(true); },
  'av-g'(){ const a=avBul(); if (a?.st!==2) return; a.gos=1; avSon(a); },
  'av-i'(v){ const a=avBul(); if (a?.st!==3) return; a.itz=+v; avBitir(G,a); save(); render(); } };
