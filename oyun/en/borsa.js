// Borsa: halka arz, temettü ve ortakların güveni, rakip şirket ve liman hisseleri. Fiyatlar çeyrek başında belli olur, çeyrek içinde değişmez.
const BOE = 25e6, BON = 1e7, BOM = .05, BOC = .01; // halka arz için gereken toplam kâr, hisse sayısı, aracı kurum payı, alım satım komisyonu
const BOL = { rot:[150,"Europe's largest port"], sin:[155,"Asia's transhipment hub"], sha:[165,"The world's busiest container port"], nin:[160,"A major gateway for ore and crude oil"], szn:[140,"The outlet for the factories of southern China"], hkg:[115,"Free port and transhipment"], ham:[105,"Northern Europe's rail connection"], lax:[130,"The US gateway to the Pacific"], jea:[120,"The distribution hub of the Gulf"], san:[95,"Sugar, soya and coffee"], pir:[85,"Eastern Mediterranean transhipment"], ist:[80,"The container gateway of the Marmara Sea"] };
const BOP = Object.keys(BOL), BOS = { r:20, p:10 }; // bir rakipte ve bir limanda alınabilecek en büyük pay, yüzde
const kumKar = G => G.hist.reduce((a,h)=>a+h.k.profit,0);
const borHazir = G => !G.brs?.ipo&&kumKar(G)>=BOE&&!G.over&&!G.bust;
const sonKar = (h,net) => { const l=h.slice(-4); return l.reduce((a,x)=>a+x.k.profit,0)+(4-l.length)*Math.max(0,net)*.006; }; // son dört çeyreğin kârı, eksik çeyrek için ölçülü bir beklenti
// Şirket değeri: varlıkların net değeri ile yıllık kârın katının toplamı. Kâr yoksa yalnız varlık değerinin bir bölümü sayılır.
const borDeger = (net,yil,ix) => Math.max(1e6,Math.max(net*.55,net*.7+Math.max(0,yil)*2)*clamp(.72+.28*ix,.75,1.3));
function borBiz(G){ const m=mk(G), net=G.cash+valOf(G,m)+borTop(G)-G.loan-krTop(G)-(G.shark||0); return Math.round(borDeger(net,sonKar(G.hist,net),tmIdx(m))*(.86+.002*G.rep)*(G.brs?.ipo?.84+.0025*G.brs.gv:1)); }
function borRak(G,i){ const R=G.rivals[i], m=mk(G), net=R.cash+rivalVal(G,R)-R.loan, r=rng(G.seed,'hisse',i,G.q); return R.bust!=null||R.sold?0:Math.round(borDeger(net,sonKar(R.hist,net),tmIdx(m))*(.95+r()*.1)); }
const borGrev = (m,p) => (m.delay?.[PORT[p].basin]?1:0)+(['mei','omn'].includes(PORT[p].basin)&&(m.sh||[]).includes('savas')?1:0);
const borYog = (G,p,q=G.q) => { const m=G.market[q], r=rng(G.seed,'lyog',p,q); return clamp((.55+.25*tmIdx(m)+r()*.2)*(borGrev(m,p)?.55:1),.2,1.15); }; // limanın doluluğu
function borLim(G,p){ const m=mk(G); let f=1; for (let q=1;q<=G.q;q++) f*=1+.004+(rng(G.seed,'lfiy',p,q)()-.5)*.09; return Math.round(BOL[p][0]*1e6*f*(.86+.14*clamp(tmIdx(m),.5,1.7))*(borGrev(m,p)?.85:1)); }
// Çeyreğin fiyat listesi bir kez hesaplanır ve kayda yazılır
function brsX(G){ const B=G.brs??={h:{},pf:{}}; if (B.q!==G.q){ B.q=G.q; const P={ b:borBiz(G) }; if (G.solo) G.rivals.forEach((_,i)=>P['r'+i]=borRak(G,i)); for (const p of BOP) P['p'+p]=borLim(G,p); B.px=P; for (const k in P) (B.h[k]??=[]).push(P[k]); for (const k in B.h) if (B.h[k].length>8) B.h[k].shift(); } return B; }
const borAd = (G,k) => k[0]==='r'?G.rivals[+k.slice(1)].n:PORT[k.slice(1)].name;
const borTop = G => Object.values(G.brs?.pf||{}).reduce((a,x)=>a+x.b,0); // hisselerin defter değeri: ödenen para
const borPiy = G => Object.entries(brsX(G).pf).reduce((a,[k,x])=>a+x.n/100*brsX(G).px[k],0);
const borFiy = (G,k,n,al) => brsX(G).px[k]*n/100*(al?1+BOC:1-BOC);
function borAl(G,k,n){ const B=brsX(G), h=B.pf[k]?.n||0, c=borFiy(G,k,n,1); if (!(n>0)||!(B.px[k]>0)||k==='b'||h+n>BOS[k[0]]||G.cash<c||G.crisis||G.over) return 0; G.cash-=c; const x=B.pf[k]??={n:0,b:0,g:0}; x.n+=n; x.b+=c; ownSync(G); return c; }
function borSat(G,k,n){ const B=G.brs&&brsX(G), x=B?.pf[k]; if (!x||!(n>0)||G.over) return 0; n=Math.min(n,x.n); const p=borFiy(G,k,n,0), b=x.b*n/x.n; G.cash+=p; G.qx.gain=(G.qx.gain||0)+p-b; x.n-=n; x.b-=b; if (x.n<.01) delete B.pf[k]; ownSync(G); settle(G); return p; }
const borHepsi = G => { let t=0; for (const k of Object.keys(G.brs?.pf||{})) t+=borSat(G,k,100); return t; };
// Rakip devralınırsa hisse bedeli geri gelir
const borDevir = (G,i) => { if (G.brs?.pf['r'+i]) borSat(G,'r'+i,100); };
// Hissedar olunan limanda masraf indirimi
const borInd = G => Object.fromEntries(Object.entries(G.brs?.pf||{}).filter(([k,x])=>k[0]==='p'&&x.n>=5).map(([k,x])=>[k.slice(1),x.n>=10?.85:.92]));

/* ---------- Kendi hissemiz ---------- */
const biz = G => G.brs?.ipo?100-G.brs.hlk:100; // sizin payınız, yüzde
const arzNet = (G,n) => brsX(G).px.b*n/100*.93*(1-BOM); // arz fiyatı değerin %7 altındadır
function halkaArz(G,n){ if (!borHazir(G)||G.crisis||G.q+1>=G.rounds||!(n>=10&&n<=60)) return 0; const B=brsX(G), p=arzNet(G,n); G.cash+=p; Object.assign(B,{ ipo:{q:G.q,n,p,f:B.px.b*.93/BON}, hlk:n, gv:70, tmt:.2, tm:[] }); settle(G); return p; }
function geriAl(G,n){ const B=brsX(G), c=B.px.b*n/100*(1+.03); n=Math.min(n,B.hlk); if (!B.ipo||!(n>0)||G.cash<c||G.crisis) return 0; G.cash-=c; B.hlk-=n; B.kor=Math.min(B.kor||0,B.hlk); B.gv=clamp(B.gv+n*.6,0,100); if (biz(G)>=50) B.uy=0; return c; }
const ekPay = G => Math.round(brsX(G).px.b*.02*brsX(G).hlk/100/1e4)*1e4; // olağanüstü temettü: şirket değerinin %2'si, halkın payı kasadan çıkar
function ekTemettu(G){ const B=brsX(G), c=ekPay(G); if (!B.ipo||B.ek===G.q||G.cash<c||G.crisis) return 0; G.cash-=c; B.ek=G.q; B.gv=clamp(B.gv+15,0,100); return c; }
const borTeh = G => !!G.brs?.ipo&&biz(G)<50&&G.brs.gv<35;

// Çeyrek kapanırken, rakiplerin sonucu belli olduktan sonra: hisselerin temettüsü kâra yazılır
function borKapat(G){ if (!G.brs) return; const B=brsX(G), D=[]; for (const [k,x] of Object.entries(B.pf)){ let d=0; if (k[0]==='r'){ const R=G.rivals[+k.slice(1)]; if (R.bust!=null){ G.qx.gain=(G.qx.gain||0)-x.b; D.push({k,n:borAd(G,k),d:-x.b,b:1}); delete B.pf[k]; continue; } d=Math.max(0,R.hist.at(-1)?.k.profit||0)*.4*x.n/100; } else d=B.px[k]*x.n/100*.021*borYog(G,k.slice(1)); d=Math.round(d); x.g+=d; G.cash+=d; G.qx.gain=(G.qx.gain||0)+d; D.push({k,n:borAd(G,k),d}); } B.son=D; }
// Çeyreğin kârı belli olduktan sonra: ortaklara temettü ve güven
function borTemettu(G,kar){ const B=G.brs; if (!B?.ipo||G.bust) return null; const oran=B.tmt, d=kar>0?Math.round(Math.min(kar*oran*B.hlk/100,Math.max(0,G.cash-5e5))):0; G.cash-=d; const g0=B.gv; B.gv=clamp(B.gv+(kar>0?[-9,1,5,8][Math.round(oran*5)]??0:-8)+(kar>BOE*.1?2:0),0,100); const o={ d, g:B.gv-g0 };
  if (B.gv<20&&kar>0&&!oran&&B.hlk>0){ const z=Math.round(Math.min(kar*.25*B.hlk/100,Math.max(0,G.cash-5e5))); G.cash-=z; o.d+=z; o.az=1; G.rep=clamp(G.rep-3,5,100); B.gv=30; }
  if (borTeh(G)){ B.uy=(B.uy||0)+1; o.uy=B.uy; } else B.uy=0; B.tm.push(o); if (B.tm.length>12) B.tm.shift(); return o; }

/* ---------- Ekran ---------- */
const hisse = x => '$'+(x/BON).toLocaleString(document.documentElement.lang==='en'?'en-US':"en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
const borCiz = h => { if (!h||h.length<2) return ''; const a=Math.min(...h), b=Math.max(...h), y=v=>19-(v-a)/Math.max(1,b-a)*16; return `<svg class="brc ${h.at(-1)>=h[0]?'good':'bad'}" viewBox="0 0 60 22" aria-hidden="true"><polyline points="${h.map((v,i)=>`${2+i*56/(h.length-1)},${y(v).toFixed(1)}`).join(' ')}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`; };
const borFark = h => { if (!h||h.length<2) return ''; const f=h.at(-1)/h.at(-2)-1; return ` <span class="${sg(f)}">${f>=0?'▲':'▼'} ${pct(Math.abs(f))}</span>`; };
function borSatir(k,alt){ const B=G.brs, p=B.px[k], x=B.pf[k], n=U.brn??=1, tav=BOS[k[0]], no=!(p>0)||(x?.n||0)+n>tav||G.cash<borFiy(G,k,n,1)||!!G.crisis; return `<div class="brl"><div class="g"><b>${esc(borAd(G,k))}</b>${p>0?`<br><span>Share ${hisse(p)}</span>${borFark(B.h[k])}`:''}<br><span class="mut">${alt}</span>${x?`<br><span>Your stake <b>${pct(x.n/100)}</b>, worth <b>${mln(x.n/100*p,2)}</b> <span class="${sg(x.n/100*p-x.b)}">(${x.n/100*p>=x.b?'+':'−'}${mln(Math.abs(x.n/100*p-x.b),2)})</span>${x.g>0?`, dividends received ${mln(x.g,2)}`:''}</span>`:''}</div>${borCiz(B.h[k])}<div class="brb"><button data-a="br-al" data-v="${k}" ${no?'disabled':''}>Buy, ${mln(borFiy(G,k,n,1),2)}</button>${x?`<button data-a="br-sat" data-v="${k}">Sell, ${mln(borFiy(G,k,Math.min(n,x.n),0),2)}</button>`:''}</div></div>`; }
function borBizim(){ const B=G.brs, k=kumKar(G), v=B.px.b;
  if (!B.ipo){ const son=G.q+1>=G.rounds, h=borHazir(G), n=U.brh??=30, p=arzNet(G,n);
    if (!h) return `<h3>Going public</h3><p>Once your total profit passes 25 million dollars, you can sell part of your company on the stock exchange.</p><div class="brg"><i style="width:${clamp(k/BOE*100,0,100)}%"></i></div><p class="mut">So far ${mln(k)}. ${k<BOE?`${mln(BOE-k)} to go.`:''} Your company is worth about ${mln(v)} today.</p>`;
    if (son) return "<h3>Going public</h3><p class=\"note\">You cannot go public in the last quarter.</p>";
    return `<h3>Going public</h3><p>The market value of your company is <b>${mln(v)}</b>. Choose how much of it to sell.</p><div class="seg">${[10,20,30,40,60].map(z=>`<button data-a="br-h" data-v="${z}" aria-pressed="${z===n}">${pct(z/100)}</button>`).join('')}</div><table><tr><td>Offer price per share</td><td>${hisse(v*.93)}</td></tr><tr><td>Cash you receive</td><td><b>${mln(p,2)}</b></td></tr><tr><td>Stake you keep</td><td>${pct(1-n/100)}</td></tr></table>${n>50?"<p class=\"note\"><b class=\"bad\">Your stake falls below half.</b> Unhappy shareholders can take control from you at the general meeting.</p>":"<p class=\"mut\">You keep control because your stake stays at half or more.</p>"}<p class="mut">New shares are sold 7% below their value to attract buyers, and the underwriter takes 5% of the proceeds. The money is never repaid, but shareholders expect dividends.</p><button class="pri" data-a="br-arz" style="width:100%" ${G.crisis?'disabled':''}>Offer ${pct(n/100)} to the public</button>`; }
  const o=B.tm.at(-1), y=biz(G), c5=Math.min(5,B.hlk), cg=v*c5/100*1.03, f=v/BON/B.ipo.f-1;
  return `<h3>${esc(G.company)} shares</h3>${borTeh(G)?`<p class="note"><b class="bad">You could lose control.</b> Your stake is below half and shareholders are unhappy. If this quarter ends the same way, the general meeting will replace the management. Buy back shares or pay a dividend.</p>`:''}<div class="brl"><div class="g"><b>${hisse(v)}</b>${borFark(B.h.b)}<br><span class="mut">Offer price ${hisse(B.ipo.f*BON)}, change since then <span class="${sg(f)}">${f>=0?'+':'−'}${pct(Math.abs(f))}</span>. Company value ${mln(v)}.</span></div>${borCiz(B.h.b)}</div>
  <table><tr><td>Your own stake</td><td><b class="${y<50?'bad':''}">${pct(y/100)}</b></td></tr><tr><td>Shareholder confidence</td><td><b class="${B.gv<35?'bad':B.gv>=60?'good':''}">${n0(B.gv)} / 100</b></td></tr>${o?`<tr><td>Last dividend paid</td><td>${mln(o.d,2)}</td></tr>`:''}</table>
  ${korKutu()}<h4>Dividend rate</h4><div class="seg">${[0,.2,.4,.6].map(z=>`<button data-a="br-t" data-v="${z}" aria-pressed="${z===B.tmt}">${pct(z)}</button>`).join('')}</div><p class="mut">This part of a profitable quarter is paid out on all shares, and the public's part leaves your cash. If you pay nothing, confidence falls and the share gets cheaper.</p>
  <div class="row"><button class="g" data-a="br-geri" ${B.hlk<=0||G.cash<cg||G.crisis?'disabled':''}>Buy back ${pct(c5/100)}, ${mln(cg,2)}</button><button class="g" data-a="br-ek" ${B.hlk<=0||B.ek===G.q||G.cash<ekPay(G)||G.crisis?'disabled':''}>${B.ek===G.q?"Extra dividend paid":`Pay an extra dividend, ${mln(ekPay(G),2)}`}</button></div>`; }
function borView(){ const B=brsX(G), v=borPiy(G), b=borTop(G), m=mk(G), n=U.brn??=1;
  return `${borBizim()}
  <h3>Buy and sell shares</h3><p class="mut">Share values change at the start of each quarter. Dividends reach your cash when the quarter closes. You pay a 1% commission on every trade.</p>${b?`<p>Your shares are worth <b>${mln(v,2)}</b>today, and you paid ${mln(b,2)}.</p>`:''}<div class="seg" role="group" aria-label="Trade size">${[1,2,5].map(z=>`<button data-a="br-n" data-v="${z}" aria-pressed="${z===n}">${pct(z/100)} stake</button>`).join('')}</div>
  <h3>Ports</h3><p class="mut">The dividend depends on how busy the port is. Strikes and war cut both the dividend and the price. A 5% stake lowers your costs at that port by 8%, a 10% stake by 15%. You can hold at most 10%.</p>${BOP.map(p=>borSatir('p'+p,`${BOL[p][1]}. Busy ${pct(Math.min(1,borYog(G,p)))}${borGrev(m,p)?", <b class=\"bad\">operations disrupted</b>":''}${m.own?.[p]?". You own a berth here, so the discount is not added":''}`)).join('')}
  ${G.solo?`<h3>Rival companies</h3><p class="mut">They pay out 40% of their profit as dividends. If a company goes bust, its shares become worthless. You can hold at most 20%.</p>${G.rivals.map((x,i)=>x.sold||x.bust!=null?'':borSatir('r'+i,x.hist.length?`Profit last quarter ${mln(x.hist.at(-1).k.profit)}, debt ratio ${pct(x.hist.at(-1).k.debt)}`:"No accounts yet")).join('')}`:"<p class=\"mut\">To buy into other teams, use the Teams page in the More menu.</p>"}`; }
const borAcil = need => { const v=Object.entries(G.brs?.pf||{}).reduce((a,[k,x])=>a+borFiy(G,k,x.n,0),0); return v>0?`<button class="opt" data-a="br-hep"><b>Sell all shares for ${mln(v)}</b><small>${v>=need?"Covers the whole gap":"Covers part of the gap"}</small></button>`:''; };

const BORA = {
  'br-n'(v){ U.brn=+v; render(true); }, 'br-h'(v){ U.brh=+v; render(true); }, 'br-t'(v){ brsX(G).tmt=+v; save(); render(true); },
  'br-arz'(){ const n=U.brh; if (!borHazir(G)||!sure(`${pct(n/100)} of the company will be sold. Press again to confirm`)) return; const p=halkaArz(G,n); if (p){ toast(`Your company is now public, ${mln(p)} added to your cash`); Ses.blasts?.('-'); } save(); render(); },
  'br-al'(k){ const c=borAl(G,k,U.brn||1); if (c) toast(`${borAd(G,k)} shares bought, ${mln(c,2)}`); save(); render(true); },
  'br-sat'(k){ const a=borAd(G,k), p=borSat(G,k,U.brn||1); if (p) toast(`${a} shares sold, ${mln(p,2)}`); save(); render(true); },
  'br-geri'(){ const c=geriAl(G,Math.min(5,brsX(G).hlk)); if (c) toast("Shares bought back"); save(); render(true); },
  'br-ek'(){ if (ekTemettu(G)) toast("Extra dividend paid, shareholder confidence rose"); save(); render(true); },
  'br-hep'(){ const p=borHepsi(G); if (p) toast(`Shares sold for ${mln(p)}`); save(); render(); } };
