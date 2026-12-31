// Navlun Postası: her çeyrek kapanınca oyundaki gerçek rakamlardan yazılan bir sayfalık gazete
const gazOrt = m => m.tc.reduce((a,t,c)=>a+t/SHIPS[c].tc,0)/m.tc.length*100;
function gazGrafik(L){
  const W=460, H=120, a=Math.min(...L), b=Math.max(...L), sp=Math.max(8,b-a), x=i=>14+i*(W-74)/(L.length-1), y=v=>18+(b-v)/sp*74, n=L.length-1, P=L.map((v,i)=>`${n1(x(i),1).replace(',','.')} ${y(v).toFixed(1)}`).join('L');
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Hire index: ${L.map(v=>n0(v)).join(', ')}"><path d="M14 104H${W-60}" class="gz-t"/><path d="M${P}" class="gz-c"/><circle cx="${x(n)}" cy="${y(L[n])}" r="4.5"/><text x="${x(n)+10}" y="${y(L[n])+5}" class="gz-s">${n0(L[n])}</text>${L.map((_,i)=>n>7&&i%2!==n%2?'':`<text x="${x(i)}" y="118" text-anchor="middle">${NL==='en'?'Q':'Ç'}${i%4+1}</text>`).join('')}</svg>`;
}
function gazete(){
  const h=G.hist[G.hist.length-1]; if (!h||waiting()) return '';
  const m=mk(G), p=G.market[h.q], q=Math.min(G.q,G.market.length-1), d=m.tc.map((t,c)=>({c,d:t/p.tc[c]-1})).sort((a,b)=>b.d-a.d), up=d[0], dn=d[d.length-1], son=G.over||m===p;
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

/* ---------- Tur başı gazetesi: son dakika, savaş, piyasa ve spor haberleri ---------- */
let gzAc = null, gzOdak = null; // açık gazetenin çeyreği, kapanınca dönülecek öğe
const gzKapali = () => { try { return localStorage.getItem('navlun-gaz')==='0'; } catch(e) { return false; } };
const gzSh = q => [...new Set(G.market[q]?.sh||[])].filter(id=>!SHOCKS[id].hid);
// Haber resimleri: tek renk siluetler, konuya göre seçilir
const GZG = `<path d="M96 112h196l-14 26H112z"/><path d="M118 112V92h22v20zM124 92V76h12v16zM150 104h120v8H150zM160 96h26v8h-26zM196 96h26v8h-26zM232 96h26v8h-26z"/>`;
const GZR = {
  savas:`<path d="M330 118h128l-12 20H346z"/><path d="M372 118v-18h34v18zM384 100V78h8v22zM352 118v-8h12v-4h26v4h-10v8zM404 84l26-12 2 4-26 12z"/>${GZG}<path class="d" d="M202 96c-22-16 8-22-6-38 22 2 16-20 38-22-6 14 16 12 10 28 20 2 12 20-2 32z"/><circle class="s" cx="470" cy="36" r="17"/>`,
  firtina:`<g transform="rotate(-7 190 120)">${GZG}</g><path class="d" d="M20 40c20-26 60-24 72-4 26-14 56 0 54 20H24c-14 0-16-12-4-16zM330 30c22-24 62-20 72 2 24-10 50 2 48 22H336c-16 0-20-16-6-24z"/><path d="M372 58l-14 26h12l-8 24 24-32h-12l10-18z"/>`,
  liman:`${GZG}<path d="M340 138V52h8v86zM398 138V52h8v86zM280 52h170v8H280zM346 52l26-26 28 26-4 3-24-22-22 22zM300 60h3v24h-3zM290 84h24v12h-24zM420 138v-26h60v26zM430 110V96h42v14z"/>`,
  yakit:`${GZG}<path d="M360 138l26-88h20l26 88h-9l-6-22h-42l-6 22zM378 108h36l-6-22h-24zM390 50V28h12v22z"/><path class="d" d="M396 28c-12-10 4-14-2-24 14 6 16 18 8 24z"/>`,
  kanal:`${GZG}<path d="M0 104h70l22 36H0zM520 104h-150l-24 36h174z"/><path d="M420 104V66h16v38zM414 66h28v-6h-28zM456 104c0-20 6-30 20-36-4 12-2 24 4 36z"/>`,
  korsan:`${GZG}<path d="M352 128h74l12-8v10l-8 10h-66zM372 128l4-16h7l3 16zM394 128l4-16h7l3 16z"/><circle cx="380" cy="107" r="5"/><circle cx="402" cy="107" r="5"/>`,
  piyasa:`${GZG}<path class="c" d="M320 118l34-28 26 14 38-44 22 12 44-46"/><path d="M490 16l-4 24-16-14z"/>` };
const gzResim = (k,t) => `<svg class="gz-r" viewBox="0 0 520 160" role="img" aria-label="${t}">${GZR[k]}<path class="w" d="M0 138q13-9 26 0t26 0 26 0 26 0 26 0 26 0 26 0 26 0 26 0 26 0 26 0 26 0 26 0 26 0 26 0 26 0 26 0 26 0 26 0 26 0v22H0z"/></svg>`;
const GZK = { savas:'savas', war:'savas', storm:'firtina', strikeN:'liman', strikeM:'liman', psc:'liman', fuel:'yakit', suez:'kanal', panama:'kanal', piracy:'korsan', crash:'piyasa', boom:'piyasa', credit:'piyasa' };
const gzKonu = t => /savaş|güvenlik|\bwar\b|security/i.test(t)?'savas':/liman|tersane|konteyner|\bport|shipyard|container/i.test(t)?'liman':/petrol|yakıt|OPEC|\boil\b|fuel/i.test(t)?'yakit':/kış|fırtına|winter|storm/i.test(t)?'firtina':/süveyş|panama|kanal|suez|canal/i.test(t)?'kanal':'piyasa';
// Olayın armatöre etkisi: haberin altındaki kısa öğüt
const GZO = {
  savas:"Check the war premium in every voyage through Hormuz or the Red Sea. A clause that puts the premium on the charterer is worth a lot now.",
  war:"Include the premium in the voyage calculation for risky passages, or carry cargo on another route.",
  storm:"Leave a weather margin before the laycan date, and look after an old ship's maintenance before sending it into a stormy ocean.",
  strikeN:"Waiting in a strikebound port does not count as laytime. Look for cargo in another region.", strikeM:"Waiting in a strikebound port does not count as laytime. Look for cargo in another region.",
  fuel:"Slow steaming pays again. Search for the best speed afresh on every voyage.", suez:"The way between Asia and Europe is longer now. Long routes absorb ship days and hire goes up.", panama:"Work out the new distance for cargoes between the Gulf of Mexico and Asia.",
  crash:"Hold cash, it may be too early to buy ships on credit. Long-term cargoes protect your income.", boom:"A good time to fix a long charter. Ship prices rise as well.", credit:"Review your debt and your cash, the bank may refuse new loans.",
  piracy:"Choose a security package in risky waters. One ransom can take a whole year's profit.", psc:"A neglected ship gets detained. Check the fire doors and lifeboats before you reach port." };
function gzHaber(q){ const now=gzSh(q), old=q?gzSh(q-1):[], m=G.market[q], L=[];
  for (const id of now.sort((a,b)=>(b==='savas')-(a==='savas'))) { const S=SHOCKS[id], sur=old.includes(id); L.push({ k:GZK[id]||'piyasa', id, t:sur?id==='savas'?"War in the Gulf goes on":`Continuing: ${S.n}`:S.n, d:S.d, o:GZO[id] }); }
  if (old.includes('savas')&&!now.includes('savas')) L.push({ k:'savas', t:"Ceasefire in the Gulf", d:"The parties have silenced their guns. Insurers cut the additional premium and tankers are returning to Hormuz." });
  if (q&&G.brs?.ipo?.q===q-1) L.push({ k:'piyasa', t:`${esc(G.company)} goes public`, d:`${pct(G.brs.ipo.n/100)} of the company was sold on the exchange. Investors now expect dividends.` });
  L.push({ k:gzKonu(m.news.t+' '+m.news.d), t:m.news.t, d:m.news.d }); return L; }
// Süper Denizler Ligi: güncel lig takımlarının uydurma adları. Fikstür ve sonuçlar oyun kodundan gelir, herkes aynı sonucu görür.
const GZT17 = ['Aslansaray','Kanarbahçe','Karakartal','Fırtınaspor','Kenanpaşa','Buğdayşehir','Eyvanspor','Güztepe','Dinçlerbirliği','Samyelispor','Çaydanlıkspor','Etliekmekspor','Pişmaniyespor','Baklavaspor','Alanyazspor','Leblebispor','Cağkebapspor'];
function gzLig(q){ const T=[...GZT17], r0=rng(G.seed,'lig'); for (let i=T.length-1;i>0;i--){ const j=Math.floor(r0()*(i+1)); [T[i],T[j]]=[T[j],T[i]]; } const n=T.length, P=Object.fromEntries(T.map(t=>[t,{ t,p:0,a:0,g:0 }])); let M=[], bay='';
  for (let w=0;w<=q;w++){ const r=rng(G.seed,'lig',w), gol=()=>Math.floor(r()*r()*5); M=[]; bay=T[w%n]; for (let i=1;i<=(n-1)/2;i++){ const a=T[(w+i)%n], b=T[(w-i+n*2)%n], E=i%2?[a,b]:[b,a], x=gol(), y=gol(); M.push([...E,x,y]); P[E[0]].a+=x-y; P[E[1]].a+=y-x; P[E[0]].g+=x; P[E[1]].g+=y; P[E[0]].p+=x>y?3:x===y?1:0; P[E[1]].p+=y>x?3:x===y?1:0; } }
  return { M, bay, S:Object.values(P).sort((a,b)=>b.p-a.p||b.a-a.a||b.g-a.g||(a.t<b.t?-1:1)) }; }
// Spor: şirketlerin mürettebat takımları gerçek adlarıyla oynar, sonuçlar oyun kodundan gelir
const GZS = [
  ["Sailors wait for the wind","The leading boat in the ocean crossing race lay becalmed for two days and the chasing boats cut the gap to 14 miles."],
  ["Record entry in the Bosphorus","2,400 swimmers took part in the race across the Bosphorus. Ship traffic was stopped during the race."],
  ["Linesmen are tug-of-war champions","The mooring gang won the inter-port tug-of-war tournament. “They do this every day,” said their opponents."],
  ["Photo finish in rowing","The winning boat in the maritime faculties' rowing race crossed the line only half a metre ahead."],
  ["Basketball on deck","In a match played on a hatch cover the ball fell overboard three times. The game was finished with the spare ball."],
  ["Chess by radio","A chess match between two ships lasted 19 days. The winner was a chief officer."],
  ["Port marathon held","Runners covered 42 kilometres along the quays. The hardest part of the course was the wind in the container yard."],
  ["Surprise in the liferaft race","A crew made up of cooks won the liferaft race in a seaside town for the first time."],
  ["Table tennis stopped by waves","The table tennis final on board was interrupted by four-metre waves."],
  ["Big argument at the fishing contest","The winning fish was measured three times. It grew a little longer each time."] ];
const GZI = ["Sextant for sale. Hardly used, has always shown the sun correctly.","Wanted: a cook who does not get seasick. Preference given to those who do not spill the soup in a swell.","Lost parrot. Speaks only radio language and ends every sentence with “over”.","Warehouse to let. Close to the port, seagulls included.","Seaman's chest for sale. The chart found inside is a separate matter.","Knot-tying lessons. Your money back if it comes undone.","Retired captain who builds ship models is taking orders. You choose the cargo.","Former lighthouse keeper seeks work as a night watchman. Used to staying awake."];
function gzMac(q){ const me=G.company, A=(R&&!R.hot?R.teams.map(t=>String(t.data.n)):R?.hot?R.hot.names:[]).filter(n=>n!==me), rv=G.rivals.map(r=>r.n), O=[me,...(A.length?A:rv)]; if (O.length%2) O.push(rv[0]);
  // herkes aynı sonucu görsün diye adlar sıralanıp altışarlı gruplara bölünür, eşleşme her çeyrek döner
  O.sort(); const g=Math.floor(O.indexOf(me)/6)*6, T=O.slice(g,g+6); const n=T.length, D=T.slice(1), L=[]; for (let i=0;i<q%Math.max(1,n-1);i++) D.push(D.shift()); const S=[T[0],...D], r=rng(G.seed,'spor',q), gol=()=>Math.floor(r()*r()*5);
  for (let i=0;i<n/2;i++) L.push([S[i],S[n-1-i],gol(),gol()]); return L; }
const gzHava = q => ["Winter storms continue in the North Atlantic. Westbound ships are losing days on the way.","The sea is calming in the northern hemisphere. Fog is being reported in the North Pacific.","Monsoon season in the Indian Ocean. The typhoon season has started in the western Pacific.","The hurricane season is ending in the Caribbean, and storms are starting in the North Sea."][q%4];
function gzSayfa(){ const q=gzAc, m=G.market[q], p=q?G.market[q-1]:null, H=gzHaber(q), B=H[0], r=rng(G.seed,'spor2',q), sp=GZS[(Math.floor(rng(G.seed,'spor3')()*GZS.length)+q)%GZS.length], M=gzMac(q), me=M.find(x=>x[0]===G.company||x[1]===G.company), rk=q===G.q&&G.solo?rkOn(G):[], lg=gzLig(q), bm=lg.M.reduce((a,b)=>b[2]+b[3]>a[2]+a[3]?b:a);
  const ok=(a,b,f,z)=>`<td>${f(a)}</td><td class="${b?z?'':sg(a-b):'mut'}">${b?Math.abs(a/b-1)<.005?"same":`${a>b?'▲':'▼'} ${pct(Math.abs(a/b-1))}`:'—'}</td>`, S=[...new Set(G.ships.map(s=>s.cls))].slice(0,4), $t=x=>`$${n0(x)}`, bk=Object.entries(m.bk||{}).sort((a,b)=>a[1]-b[1])[0], ku=Object.entries(m.ku||{}).sort((a,b)=>b[1]-a[1])[0], son=q===G.rounds-1;
  return `<div class="gz-z" data-a="gz-x"></div><article class="gzt" role="dialog" aria-modal="true" aria-label="The Freight Post" tabindex="-1">
  <header><small>${qName(q)}</small><strong>The Freight Post</strong><small>Issue ${G.sonsuz?q+1:`${q+1} / ${G.rounds}`}</small></header>
  <p class="gz-son"><b>Breaking news</b> ${B.id||B.k==='savas'||!ku?esc(B.t):`Ships are waiting ${n0(ku[1])} days in line off ${PORT[ku[0]].name}`}</p>
  <section class="gz-m">${gzResim(B.k,esc(B.t))}<h2>${esc(B.t)}</h2><p>${esc(B.d)}</p>${B.o?`<p class="gz-o"><b>What it means for owners.</b> ${B.o}</p>`:''}</section>
  <div class="gz-s3"><section><h3>News</h3>${[...H.slice(1).map(x=>[x.t,x.d]),...(q?[]:[["A new company in port",`${G.company} has entered the market with its first ${n0(G.ships.length)} ships. Rivals wonder which cargo the newcomer will choose.`]]),...rk.map(x=>[G.rivals[x.i].n,rkText(G,x)[0]+". Details on the Rivals page."]),...(son?[["Last quarter of the season","Companies are getting ready to close their books. Every idle day will show on the balance sheet."]]:[]),...(bk&&IKMAL[bk[0]]&&bk[1]<1&&H.length+rk.length<4?[[`Cheapest bunkers at ${IKMAL[bk[0]][0]}`,`VLSFO is ${n0(m.vlsfo*bk[1])} $/t there against a market average of ${n0(m.vlsfo)} $/t. Passing ships are calling to fill their tanks.`]]:[]),["Weather at sea",gzHava(q)]].map(([t,d])=>`<h4>${esc(t)}</h4><p>${esc(d)}</p>`).join('')}</section>
  <section><h3>Market</h3><table><tr><th></th><th>Today</th><th>Change</th></tr><tr><th>Hire index</th>${ok(gazOrt(m),p&&gazOrt(p),n0)}</tr><tr><th>VLSFO, per tonne</th>${ok(m.vlsfo,p?.vlsfo,$t,1)}</tr><tr><th>MGO, per tonne</th>${ok(m.mgo,p?.mgo,$t,1)}</tr><tr><th>Carbon allowance</th>${ok(m.eua,p?.eua,$t,1)}</tr>${S.map(c=>`<tr><th>${SHIPS[c].name}</th>${ok(m.tc[c],p?.tc[c],$t)}</tr>`).join('')}</table><p class="mut">${p?"The change is against last quarter. The ship rows show the daily market hire.":"The ship rows show the daily market hire of the classes in your fleet."}</p></section>
  <section><h3>Sport</h3><h4>Highest-scoring match of the week: ${bm[0]} <span style="white-space:nowrap">${bm[2]} – ${bm[3]}</span> ${bm[1]}</h4><p>Super Seas League, week ${q+1}. ${lg.bay} had no match this week.</p><ul class="gz-l">${lg.M.map(x=>`<li><span>${x[0]}</span><b>${x[2]} – ${x[3]}</b><span>${x[1]}</span></li>`).join('')}</ul><table><tr><th>Standings</th><th>Goal diff.</th><th>Score</th></tr>${lg.S.slice(0,5).map((x,i)=>`<tr><th>${i+1}. ${x.t}</th><td>${x.a>0?'+':''}${x.a}</td><td>${x.p}</td></tr>`).join('')}</table><h4>${me?me[2]===me[3]?`${esc(G.company)} came away with a draw`:(me[0]===G.company)===(me[2]>me[3])?`${esc(G.company)} won their match`:`${esc(G.company)} lost their match`:"A new week in the Captains' Cup"}</h4><p>The companies' crew teams met in the Captains' Cup.</p>${me?`<ul class="gz-l"><li class="me"><span>${esc(me[0])}</span><b>${me[2]} – ${me[3]}</b><span>${esc(me[1])}</span></li></ul>`:''}<h4>${sp[0]}</h4><p>${sp[1]}</p></section></div>
  <footer><p><b>Small ad.</b> ${GZI[Math.floor(r()*GZI.length)]}</p></footer><div class="row gz-alt"><button class="pri g" data-a="gz-x">${q?"Start the quarter":"Start the game"}</button><label class="gz-c1"><input type="checkbox" id="gz-k" ${gzKapali()?'':'checked'}> Show at the start of every round</label></div></article>`; }
function gzCiz(){ let e=$('#gz'); if (gzAc==null){ e?.remove(); for (const x of ['top','stage','panel']) document.getElementById(x).inert=false; return; }
  if (!e){ e=document.createElement('div'); e.id='gz'; app.append(e); } e.innerHTML=gzSayfa(); for (const x of ['top','stage','panel']) document.getElementById(x).inert=true; Guide.hide(); e.querySelector('.gzt').focus({preventScroll:true}); e.scrollTop=0; }
function gzGoster(q){ gzOdak=document.activeElement?.dataset?.a==='gz'?'[data-a=gz]':null; gzAc=q; gzCiz(); }
// Her çizimden sonra bakılır: yeni çeyrek başladıysa gazete bir kez açılır
function gzTur(){ if (gzAc==null&&dvTur()) return; if (gzAc!=null){ if (G?.q!==gzAc||app.dataset.screen!=='game') { gzAc=null; gzCiz(); } else return Guide.hide(); } if (!G||G.ilk||G.over||G.bust||G.crisis||sail||waiting()||app.dataset.screen!=='game'||G.gzq===G.q) return; G.gzq=G.q; if (gzKapali()) return; save(); gzGoster(G.q); }
const GZT = { gz(){ gzGoster(Math.min(G.q,G.rounds-1)); }, 'gz-x'(){ gzAc=null; gzCiz(); const f=gzOdak&&panel.querySelector(gzOdak); f?f.focus():panel.querySelector('button')?.focus({preventScroll:true}); Guide.sync(); } };
addEventListener('keydown',e=>{ if (e.key==='Escape'&&gzAc!=null){ e.stopImmediatePropagation(); GZT['gz-x'](); } },true);
addEventListener('change',e=>{ if (e.target.id==='gz-k') try { e.target.checked?localStorage.removeItem('navlun-gaz'):localStorage.setItem('navlun-gaz','0'); } catch(x) {} });
