// Navlun Postası: her çeyrek kapanınca oyundaki gerçek rakamlardan yazılan bir sayfalık gazete
const gazOrt = m => m.tc.reduce((a,t,c)=>a+t/SHIPS[c].tc,0)/m.tc.length*100;
function gazGrafik(L){
  const W=460, H=120, a=Math.min(...L), b=Math.max(...L), sp=Math.max(8,b-a), x=i=>14+i*(W-74)/(L.length-1), y=v=>18+(b-v)/sp*74, n=L.length-1, P=L.map((v,i)=>`${n1(x(i),1).replace(',','.')} ${y(v).toFixed(1)}`).join('L');
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Hire index: ${L.map(v=>n0(v)).join(', ')}"><path d="M14 104H${W-60}" class="gz-t"/><path d="M${P}" class="gz-c"/><circle cx="${x(n)}" cy="${y(L[n])}" r="4.5"/><text x="${x(n)+10}" y="${y(L[n])+5}" class="gz-s">${n0(L[n])}</text>${L.map((_,i)=>n>7&&i%2!==n%2?'':`<text x="${x(i)}" y="118" text-anchor="middle">${NL==='en'?'Q':'Ç'}${i%4+1}</text>`).join('')}</svg>`;
}
function gazete(){
  const h=G.hist[G.hist.length-1]; if (!h||waiting()) return '';
  const m=mk(G), p=G.market[h.q], q=Math.min(G.q,QUARTERS-1), d=m.tc.map((t,c)=>({c,d:t/p.tc[c]-1})).sort((a,b)=>b.d-a.d), up=d[0], dn=d[d.length-1], son=G.over||m===p;
  const fark=x=>`${x.d<0?'−':'+'}${pct(Math.abs(x.d))}`, V=G.voyages.filter(v=>v.q===h.q&&v.act&&!v.tc&&v.cg).map(v=>({v,o:v.act.tce/Math.max(1,p.tc[v.cls])})).sort((a,b)=>b.o-a.o), iyi=V[0], rt=v=>`${PORT[v.cg.load].name} – ${PORT[v.cg.disch].name}`;
  const st=R?teamTable([...R.teams],Math.min(R.room.q,G.rounds)).map(x=>({n:x.n,me:x.id===R.net.me,avg:x.avg})):standings(G), kisa=[], bas=(t,s)=>kisa.push(`<div><h4>${t}</h4><p>${s}</p></div>`);
  if (iyi) bas(iyi.o>=1?`${esc(iyi.v.ship)} beats the market`:"Voyages fall behind the market",`The best fixture of the quarter for ${esc(G.company)} was the ${rt(iyi.v)} voyage. The ship earned ${usd(iyi.v.act.tce)} a day while the market hire for the class stood at ${usd(p.tc[iyi.v.cls])}.`);
  if (st.length>1) bas(st[0].me?`${esc(st[0].n)} at the top`:`${esc(st[0].n)} leads the table`,`${esc(st[0].n)} leads with an average of ${n0(st[0].avg)} points. ${esc(st[1].n)} is second with ${n0(st[1].avg)} points.`);
  if (!son){ const ku=Object.entries(m.ku||{}).sort((a,b)=>b[1]-a[1])[0], bk=Object.entries(m.bk||{}).sort((a,b)=>a[1]-b[1])[0];
    if (ku) bas(`Ships queue off ${PORT[ku[0]].name}`,`The wait for a berth is ${ku[1]} days. Owners fixing cargo to this port are trying to add the delay to the freight.`);
    if (bk&&bk[1]<1) bas(`Cheapest bunkers at ${IKMAL[bk[0]][0]}`,`VLSFO is ${n0(m.vlsfo*bk[1])} $/t there against a market average of ${n0(m.vlsfo)} $/t. Passing ships are calling to fill their tanks.`); }
  const L=G.market.slice(0,q+1).map(gazOrt), z=SOZ[Math.floor(rng(G.seed,'gazete',q)()*SOZ.length)], bs=son?"The books are closed":esc(m.news.t);
  return `<details class="gaz"><summary><b>The Freight Post is out</b><span>${bs}</span></summary><article><div class="gz-b"><strong>The Freight Post</strong><span>${qName(q)}, issue ${h.q+1}</span></div>
  <h3>${bs}</h3>${son?`<p>${esc(G.company)} closed the period with equity of ${mln(h.k.eq)}. The highlights of the last quarter are below.</p>`:`<p>${esc(m.news.d)} Hire rose most for ${SHIPS[up.c].name} (${fark(up)}) and was weakest for ${SHIPS[dn.c].name} (${fark(dn)}).</p>`}
  ${L.length>1?`<figure><figcaption>Hire index, average of all classes (100 = long-run level)</figcaption>${gazGrafik(L)}</figure>`:''}
  <div class="gz-k">${kisa.join('')}</div><footer><b>Term of the quarter: ${NL==='en'?z[1]:z[0]}</b> ${z[2]}</footer></article></details>`;
}
