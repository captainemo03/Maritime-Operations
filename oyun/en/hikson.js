// Hikâyenin son perdesi: Korkut Bey'le hesaplaşma. Üç bölümde üç karar verilir, hikâye bu kararlara göre üç sondan biriyle biter.
// Kararların yönü: sert (karşı dur), dost (el uzat), aile (kendi ekibine güven). İkinci dosyada olmayan işler hikaye.js içindedir.
const HKYK = 'navlun-hikaye-k', HKYS = 'navlun-hikaye-son', HKI = 10; // final öncesi kayıt, görülen sonlar, son perdenin ilk bölümü
const hkSen = G => clamp(Math.round(equity(G)*.04/5e4)*5e4,3e5,8e5), hkMor = (G,d) => { for (const s of G.ships) s.mor=clamp((s.mor??70)+d,0,100); }, hkRep = (G,d) => { G.rep=clamp(G.rep+d,5,100); };
const hkYon = (G,y) => [HKI,HKI+1].filter(i=>G.hk.k?.[i]===y).length;
const hkFilo = G => { const s=newShip(5,'MV Racon',8,G.ships[0].port,G.q*DAYQ+12); s.price=Math.round(shipValue(s,mk(G))*.7/1e5)*1e5; return s; };
// Karar: k yön, b düğme, a açıklama, c bedel, y [konuşan, yüz, söz], f etki, no engel. on: karardan önce bitmesi gereken hedef sırası
const HKK = {
  [HKI]:{ t:"What will you do about the note?", o:[
    { k:'sert', b:"Have Nermin examine it", a:()=>`Legal fee ${usd(12e4)}. If the note is not valid, Mr Korkut leaves empty-handed, but he will not forget it.`, c:()=>12e4, y:['nermin','iyi',"The signature is real, the date is not. Your father was at sea off Gibraltar that day, not at a desk. Mr Korkut quietly took his file back."] },
    { k:'dost', b:"Pay the note", a:G=>`It costs ${usd(hkSen(G))}. You honour your father's signature, and Mr Korkut does not expect that at all.`, c:hkSen, y:['korkut','saskin',"You paid? Without even haggling? Your father was the same. This tea is on me."], f:G=>hkRep(G,2) },
    { k:'aile', b:"Ask Captain Turan", a:()=>"It costs nothing and lifts crew morale. But Turan's stories spread through the coffee houses and your reputation drops 2 points.", y:['cemal','dusun',"We settled that note with three crates of watermelons, not money. The receipt is still inside the logbook. Mr Korkut loved watermelon."], f:G=>{ hkMor(G,8); hkRep(G,-2); } } ] },
  [HKI+1]:{ t:"How will you answer the price war?", o:[
    { k:'sert', b:"Cut your prices too", a:()=>"Freight falls a little further this quarter. Once Mr Korkut tires, it stays 5% higher for four quarters.", y:['korkut','uzgun',"My accountant resigned and took the calculator too. Fine, I have stopped cutting prices."], f:G=>{ G.hk.nv=[{f:.9,a:G.q,b:G.q},{f:1.05,a:G.q+1,b:G.q+4}]; } },
    { k:'dost', b:"Help his broken-down ship", a:()=>`One of Mr Korkut's ships has lost its engine in the Bay of Biscay. A tug and spare parts cost ${usd(15e4)}.`, c:()=>15e4, y:['korkut','saskin',"I undercut you and you sent me a tug. That is not business. I have dropped the discount, I will thank you later."], f:G=>{ G.hk.nv=[]; hkRep(G,2); } },
    { k:'aile', b:"Invest in your clients and crew", a:()=>`You spend ${usd(2e5)}. Reputation rises 4 points, morale 8 points, and most clients stay with you.`, c:()=>2e5, y:['ece','iyi',"The charterers filled in the survey! They wrote “Not the cheapest, but the cargo arrives dry”. I am putting it on the wall."], f:G=>{ G.hk.nv=[{f:.98,a:G.q,b:G.q+2}]; hkRep(G,4); hkMor(G,8); } } ] },
  [HKI+2]:{ t:"Mr Korkut is at the table. What is your final word?", on:0, o:[
    { k:'dev', b:"Take over his fleet", a:G=>{ const p=hkFilo(G).price; return `You pay ${usd(p*.15)} down and the rest is a loan. MV Racon joins your fleet and Mr Korkut leaves the sea.`; }, c:G=>hkFilo(G).price*.15, no:G=>hkYon(G,'sert')?G.ships.length>=8?"There is no room in your fleet.":'':"You need to have stood up to Mr Korkut in one of the two earlier decisions.", f:G=>{ const s=hkFilo(G), p=s.price; delete s.price; s.book=p; G.loan+=p*.85; G.ships.push(s); hkRep(G,3); return 1; } },
    { k:'ort', b:"Become partners", a:()=>`You receive ${usd(15e5)}. The two companies share offices in port and your reputation rises 5 points.`, no:G=>hkYon(G,'dost')?'':"You need to have reached out to Mr Korkut in one of the two earlier decisions.", f:G=>{ G.cash+=15e5; G.qx.gain=(G.qx.gain||0)+15e5; hkRep(G,5); } },
    { k:'bag', b:"Stay on your own course", a:()=>"You say no to both his fleet and his partnership. Reputation rises 8 points and crew morale 12 points.", f:G=>{ hkRep(G,8); hkMor(G,12); } } ] },
};
HKB[HKI-1].p=1e6;
HKB.push(
  { n:"The old note", w:'korkut', m:'iyi', s:"Three ships, is it? Congratulations. Your father once signed me a promissory note, secured on that old coaster. You may think it over until I finish my tea.", b:"Do not think this is over. I drink my tea in three glasses.", ac:"The reckoning with Mr Korkut begins. Your three decisions shape how the story ends.", h:[["Decide what to do about the note",1,G=>G.hk.k?.[HKI]?1:0],["Complete two voyages",2,(G,z)=>hkSef(G).length-z.n]], p:1e6 },
  { n:"The price war", w:'korkut', m:'kizgin', s:"From today I am cheaper than you on every cargo. Charterers will miss you, but from a distance.", b:"Fine, I admit it. Fighting you costs more than competing with you.", ac:"Mr Korkut is undercutting you. Freight is 6% lower on every cargo until you respond.", h:[["Decide how to answer the price war",1,G=>G.hk.k?.[HKI+1]?1:0],["Close a quarter with an operating profit",1,(G,z)=>G.hist.filter(h=>h.q>=z.q&&h.L.ebitda>0).length]], p:1e6 },
  { n:"The reckoning", w:'cemal', m:'dusun', s:"I found your father's letter in the cover of the logbook. “Korkut and I started out in the same bunk”, he wrote. Now the man is deep in debt and selling his fleet.", b:"If your father had seen this day he would have ordered two teas. One for Mr Korkut.", ac:"Once you finish three voyages, Mr Korkut sits down at the table and the final decision is yours.", h:[["Complete three voyages",3,(G,z)=>hkSef(G).length-z.n],["Make your final decision",1,G=>G.hk.k?.[HKI+2]?1:0]], p:0 } );
// n: ad, w ve m: konuşan, t: söz
const HKF = {
  dev:{ n:"Head of the table", w:'korkut', m:'uzgun', t:"The table is yours now. I am leaving you my prayer beads too. Whoever carries them keeps their word first and talks second.", e:"Mr Korkut opened a small tea garden by the sea. Every time MV Racon enters port, he stands up and salutes." },
  ort:{ n:"Two signatures", w:'korkut', m:'iyi', t:"I had two names put on the sign, with yours on top. Your father and I should have done this thirty years ago.", e:"There are two chairs at the same desk. You still argue every morning, but now over the same balance sheet." },
  bag:{ n:"Father's course", w:'cemal', m:'iyi', t:"Your father used to say it too: “A small fleet is fine, as long as we hold the wheel.” I am weighing anchor, the course is yours.", e:"Your father's sign still hangs on the company door. Captain Turan polishes it every Sunday." },
};
const HKE = { [HKI]:{ sert:"The note with the wrong date hangs framed in Nermin's office.", dost:"Mr Korkut keeps the note you paid in his wallet, next to a photo of your father.", aile:"The watermelon receipt now hangs on the bridge." },
  [HKI+1]:{ sert:"Your price war is taught in maritime schools.", dost:"The captain of the tug you sent to Biscay calls you both every holiday.", aile:"Your clients no longer look twice at anyone who undercuts you." } };
const hkGor = () => { try{ return JSON.parse(localStorage.getItem(HKYS))||[]; }catch(e){ return []; } };
// Karar kutusu: önce seçenekler, seçimden sonra konuşan karakterin yanıtı
function hkKarar(){ const h=G.hk, K=HKK[h.b]; if (!K) return ''; const s=h.k?.[h.b];
  if (s){ const o=K.o.find(x=>x.k===s); return `<p class="mut">Your decision: <b>${o.b}</b></p>${o.y?hkYuz(...o.y):''}`; }
  if (K.on!=null&&!hkSay()[K.on].ok) return '';
  return `<p><b>${K.t}</b></p>${K.o.map(o=>{ const no=o.no?.(G)||'', c=o.c?.(G)||0; return `<button class="opt" data-a="hk-k" data-v="${o.k}" ${no||G.cash<c||G.active?'disabled':''}><b>${o.b}</b><small>${no||o.a(G)}${!no&&G.cash<c?" You do not have enough cash.":''}</small></button>`; }).join('')}`; }
function hkKSec(k){ const h=G.hk, K=HKK[h.b], o=K?.o.find(x=>x.k===k); if (!o||h.k?.[h.b]||K.on!=null&&!hkSay()[K.on].ok||o.no?.(G)||G.active) return 0; const c=o.c?.(G)||0; if (G.cash<c) return 0;
  G.cash-=c; if (c&&k!=='dev') G.qx.maint=(G.qx.maint||0)+c; o.f?.(G); (h.k??={})[h.b]=k; G._c=null;
  if (h.b===HKI+2){ h.f=k; AraFilm.sirada(); try{ localStorage.setItem(HKYS,JSON.stringify([...new Set([...hkGor(),k])])); }catch(e){} } return 1; }
// Bölüme girerken: son perdenin başı ayrıca saklanır, fiyat savaşı başlar
function hkGir(){ const h=G.hk; if (h.b===HKI+1) h.nv=[{f:.94,a:G.q,b:G.q+7}]; G._c=null; if (h.b===HKI) try{ localStorage.setItem(HKYK,JSON.stringify(pack())); }catch(e){} }
// On bölümlük eski kayıt: hikâye kaldığı yerden yeni bölümlerle sürer
function hkEski(g){ const h=g.hk; if (h.son&&!h.f){ delete h.son; delete h.gor; delete h.bit; h.b=HKI; h.z=hkBaz(g); } return g; }
function hkSon(){ const h=G.hk, F=HKF[h.f], S=hkSef(G), L=hkGor(); return `<section class="ilk hkb" aria-label="Hikâye"><p class="good"><b>Story complete</b></p><h2>${F.n}</h2>${hkYuz(F.w,F.m,F.t)}<p>${F.e} ${[HKI,HKI+1].map(i=>HKE[i][h.k?.[i]]||'').join(' ')}</p>
  <div class="hero"><div><span>Time</span><div class="big">${srSure(Math.max(1,h.q.at(-1)))}</div></div><div><span>Voyage</span><div class="big">${S.length}</div></div><div><span>Equity</span><div class="big">${mln(equity(G))}</div></div></div>
  <h3>The endings</h3><ul class="hkh">${Object.entries(HKF).map(([k,x])=>`<li class="${k===h.f?'good':''}"><span>${L.includes(k)?'✓':'○'}</span><span class="g">${L.includes(k)?x.n:"An ending you have not seen yet"}</span></li>`).join('')}</ul>
  <button class="pri" data-a="hk-dev" style="width:100%">Carry on with my company</button>${hkVar(HKYK)?"<button data-a=\"hk-yk\" style=\"width:100%;margin-top:8px\">Go back to Mr Korkut for another ending</button>":''}</section>`; }

/* ---------- Kaptan Turan'ın ipuçları ---------- */
// Zarar eden ya da listedeki en iyi işin çok gerisinde kalan yükte, tam hesap ekranında söz alır
let hkIk='', hkIv=null;
function hkEnIyi(s,m){ const k=[G.seed,G.q,s.id,s.avail,s.port].join(); if (k!==hkIk){ hkIk=k; hkIv=cargoesFor(G,s).filter(c=>!c.coa&&!fits(s,c)).map(c=>({c,x:calc(s,c,c.open,defOpt(s),m)})).filter(z=>!z.x.late&&!z.x.blocked).sort((a,b)=>b.x.tce-a.x.tce); } return hkIv.find(z=>G.nego[z.c.id]?.st!=='lost'&&!G.taken[z.c.id]); }
function hkIpucu(s,c,x,m){ if (!G.hk||G.hk.son||G.hk.b>=HKI||c.coa||s.avail>=qEnd(G)) return ''; const op=cls(s).opex, E=hkEnIyi(s,m), zar=x.tce<op; if (!zar&&!(E&&E.c.id!==c.id&&E.x.tce>x.tce*1.4)) return '';
  const yol=E&&E.c.id!==c.id&&E.x.tce>Math.max(op,x.tce*1.1), g=E&&`${CARGOS[E.c.cg].n}, ${PORT[E.c.load].name} – ${PORT[E.c.disch].name}`;
  return `<div class="note hki" aria-label="Captain Turan’s hint">${hkYuz('cemal',zar?'kizgin':'dusun',zar?`This job leaves ${usd(x.tce)} a day and the ship eats ${usd(op)} a day. I would not even brew tea on those numbers.`:`This job leaves ${usd(x.tce)} a day. Not bad, but there is a better one on the list.`)}${yol?`<p>The captain's suggestion: <b>${g}</b>. It leaves ${usd(E.x.tce)} a day.</p><button data-a="cargo" data-v="${E.c.id}" style="width:100%">See the captain's cargo</button>`:zar?"<p>No better job on the list covers the ship's costs. Raise the freight or charter the ship out.</p>":''}</div>`; }
// Art arda iki zararlı seferden sonra bölüm kutusunda görünür
const hkZarar = () => { const S=hkSef(G).slice(-2); return G.hk.b<HKI&&S.length===2&&S.every(v=>v.act.net<v.act.opex); };
/* ---------- İkinci gemi ---------- */
// Beşinci bölüm bir çeyrekte bitmezse Turan eski dostunun kosterini bulur: ucuz, peşinatı kasaya göre
function hkDost(){ const h=G.hk; if (h.b!==4||G.ships.length>1||G.q<=h.z.q) return null; const s=newShip(4,'MV Hatır',13,G.ships[0].port,G.q*DAYQ+8); s.price=Math.round(shipValue(s,mk(G))*.8/1e5)*1e5; s.pe=clamp(Math.round((G.cash-5e5)/5e4)*5e4,1e5,Math.round(s.price*.2/5e4)*5e4); return s; }
function hkIkinci(){ const h=G.hk; if (h.b!==4||h.bit||G.ships.length>1) return ''; const s=hkDost();
  if (s) return `${hkYuz('cemal','iyi',"An old friend of mine is selling his coaster. The paint is peeling but the engine is sound. As a favour to me, he set the down payment to suit your cash.")}<p><b>MV Hatır</b>, coaster, ${n0(s.age)} years old. Priced at ${usd(s.price)}, 20% below the market.</p><button class="pri" data-a="hk-dg" style="width:100%" ${G.cash<s.pe||G.active||G.crisis?'disabled':''}>Buy MV Hatır, down payment ${usd(s.pe)}</button>${G.cash<s.pe?`<p class="mut">You can buy it once you have at least ${usd(s.pe)} in cash.</p>`:''}`;
  return ''; }
const HKSX = { 'hk-k'(k){ if ((k==='dev'||k==='ort'||k==='bag')&&!sure("This decision ends the story. Press again to confirm")) return; if (hkKSec(k)){ G.hk.ok=G.hk.b; Ses.ui(1); } if (!G.ships.some(s=>s.id===U.ship)) U.ship=G.ships[0].id; save(); render(true); },
  'hk-dg'(){ const s=hkDost(); if (!s||G.cash<s.pe||G.active||G.crisis) return; const p=s.price; G.cash-=s.pe; G.loan+=p-s.pe; delete s.price; delete s.pe; s.book=p; G.ships.push(s); toast("MV Hatır joined the fleet"); save(); render(true); },
  'hk-yk'(){ const g=hkVar(HKYK); if (!g||!sure("Your company goes back to its three-ship days. Press again to confirm")) return; G=g; U.tab='ops'; U.step='fleet'; U.cg=null; begin(); save(); hkSakla(); } };
