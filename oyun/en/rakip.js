// Rakiplerin hamleleri: her şirketin kendi huyu var, oyuncunun kararlarına göre davranır. Yalnız tek kişilik oyunda çalışır.
const HUY = [ // rakibin huyu ve neye tepki verdiği
  ["Buys ships when it sees a chance and is not afraid of bank debt.","Acts when you grow your fleet or your debt rises."],
  ["Cuts freight to win cargo and will even carry at a loss.","Targets the ship class where you earn well."],
  ["Takes no risks, keeps its cash box full and likes working together.","Offers a pool when the market is weak."],
  ["Draws good charterers with clean ships and tidy paperwork.","Takes your customers if your reputation or carbon rating is low."],
  ["Cuts every cost and picks up trained seafarers from others.","If your crew is well trained, it has its eye on them."] ];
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
function rkText(G,x){ const c=x.c!=null?SHIPS[x.c].name:'', s=x.s&&G.ships.find(y=>y.id===x.s), P=v=>(Math.abs(Math.round((v-1)*100))+'%');
  return { arz:["Growing the fleet",`It put two more ships into the ${c} class where you trade. With more ships around, freight in this class fell by ${P(x.f)}.`,[["Visit charterers early",`Customer visits cost ${usdK(x.m)} and win back half of the fall`],["Wait","You spend nothing, and lower freight lasts this quarter"]]],
    al:["An offer for your ship",x.lo?`It has seen your debt rise. It offers ${mlnK(x.p)} for ${s?.name||''}, which is below her value.`:`It offers ${mlnK(x.p)} for ${s?.name||''}. That is above market value.`,[["Sell the ship","The money comes in at once, but you give up her voyages"],["Refuse","You keep the ship"]]],
    kir:["Cutting freight",`You earned well on your ${c} voyages last quarter. Now it offers the same charterers a lower price, and freight in this class fell by ${P(x.f)}.`,[["Hold on to the customer",`You spend ${usdK(x.m)} on service and discounts and win back half of the fall`],["Start a price war","Freight falls a little more this quarter and the rival tires. The next three quarters are easier for you"],["Do not respond","You turn to another ship class and region"]]],
    hav:["Offering a pool",`It suggests marketing your ${c} ships together. You bargain harder as a pair.`,[["Join the pool",`Management fee ${usdK(x.m)}. Freight in this class rises 4% this quarter`],["Say thanks, stay out","You stay independent"]]],
    mus:["Drawing your customers away",`It promises your charterers clean ships and tidy paperwork. If you do not respond, your reputation falls by ${x.d} points.`,[["Order an independent audit",`You pay ${usdK(x.m)}, the result is good and your reputation rises by 1 point`],["Do not respond",`Reputation falls by ${x.d} points`]]],
    per:["An eye on your crew",`It offered your officers higher pay.${s?` The master of ${s.name} is on the list too.`:''}`,[["Pay a bonus, keep the crew",`You pay ${usdK(x.m)}, the crew stays and morale rises`],["Let them go","Crew training drops one level"]]] }[x.k]; }
const usdK = x => '$'+Math.round(x).toLocaleString('en-US'), mlnK = x => '$'+(x/1e6).toLocaleString('en-US',{minimumFractionDigits:1,maximumFractionDigits:1})+" m";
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
const iyT = R => { const v=rkIy(R); return v>=1?"<span class=\"good\">Friendly towards you</span>":v<=-1?"<span class=\"bad\">Angry with you</span>":"Neutral towards you"; };
function rkBox(){ const L=rkOn(G); if (!G.solo) return ''; if (!L.length) return `<h3>Moves this quarter</h3><p class="mut">${G.q<1||kapali(G,'rel',2)?"Rivals are still watching you. Their first moves will come soon.":"Nobody made a move against you this quarter."}</p>`;
  return `<h3>Moves this quarter</h3>${L.map((x,j)=>{ const [t,d,o]=rkText(G,x); return `<div class="note rkm"><b>${esc(G.rivals[x.i].n)}: ${t}</b><p>${esc(d)}</p>${x.st!=null?`<p class="mut">Your answer: ${o[x.st][0]}</p>`:o.map((q,k)=>`<button class="opt" data-a="rk-y" data-v="${j},${k}" ${G.cash<rkCost(x,k)?'disabled':''}><b>${q[0]}</b><small>${q[1]}</small></button>`).join('')}</div>`; }).join('')}`; }
const rkNote = () => rkWait()?`<p class="note"><b>${G.rivals[rkOn(G).find(x=>x.st==null).i].n} made a move.</b> Answer before the quarter closes. <button class="lnk" data-a="tab" data-v="rel">See the move</button></p>`:'';
const RKA = { 'rk-y'(v){ const [j,o]=v.split(',').map(Number), x=rkOn(G)[j]; if (x?.k==='al'&&o===0&&!sure("The ship will be sold. Press again to confirm")) return; if (rkAns(G,j,o)){ toast("Your answer was sent"); if (!G.ships.some(s=>s.id===U.ship)) U.ship=G.ships[0].id; } save(); render(true); } };
