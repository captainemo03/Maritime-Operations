// Mürettebat, yeşil dönüşüm, piyasa tahmini ve şirketler arası ilişkiler.
// Arayüzden bağımsızdır; engine.js bu işlevleri çağırır.

/* ---------- Kaptanlar ve mürettebat ---------- */
// risk: kaza olasılığı çarpanı (sea yalnızca denizde, port yalnızca limanda), fuel: yakıt, day: seyir süresi, mor: çeyreklik moral, w: Handysize için çeyreklik ek ücret
const KAPT = [
  { id:'', n:"Staff master", t:"No extra pay and no special skill.", w:0 },
  { id:'selin', n:"Captain Selin Aras", t:"Cautious. Lowers accident risk by 22%, passages take 2% longer.", risk:.78, day:1.02, w:34e3 },
  { id:'mert', n:"Captain Mert Tunalı", t:"In a hurry. Passages are 4% shorter, accident risk rises by 15% and fatigue increases.", risk:1.15, day:.96, yor:1.25, w:26e3 },
  { id:'olga', n:"Captain Olga Petrenko", t:"Fuel expert. Lowers main engine fuel by 5%.", fuel:.95, w:36e3 },
  { id:'lucia', n:"Captain Lucia Fernandes", t:"Team leader. Raises morale by 9 points every quarter and fatigue builds up slowly.", mor:9, yor:.8, w:24e3 },
  { id:'erik', n:"Captain Erik Halvorsen", t:"Heavy weather expert. Lowers accident risk at sea by 35%.", sea:.65, w:32e3 },
  { id:'grace', n:"Captain Grace Lim", t:"Port and inspection expert. Lowers risk in port by 45%.", port:.55, w:20e3 },
];
const kapOf = s => KAPT.find(k=>k.id===(s.kap||'')) || KAPT[0];
const kapWage = s => s.kap ? kapOf(s).w*Math.sqrt(scale(s.cls)) : 0;
const crewK = s => clamp(1+((s.yor??25)-35)/160+(68-(s.mor??70))/210, .78, 1.6);
const crewRisk = (s,port) => { const k=kapOf(s); return crewK(s)*(k.risk||1)*(port?k.port||1:k.sea||1); };
const reliefCost = s => 24e3*Math.sqrt(scale(s.cls)), bonusCost = s => 14e3*Math.sqrt(scale(s.cls));
function setCaptain(G,s,id){ if (s.bb?.tc||!KAPT.some(k=>k.id===id)||(id&&G.ships.some(x=>x!==s&&x.kap===id))) return false; s.kap=id; return true; }
// personel değişimi iki gün sürer, dinlenmiş ekip gemiye katılır
function relief(G,s){ const c=reliefCost(s); if (G.cash<c||s.avail>=qEnd(G)||s.bb?.tc) return false; G.cash-=c; G.qx.crew=(G.qx.crew||0)+c; s.avail+=2; s.yor=10; s.mor=clamp((s.mor??70)+8,0,100); return true; }
function bonus(G,s){ const c=bonusCost(s); if (G.cash<c||s.bnq===G.q||s.bb?.tc) return false; G.cash-=c; G.qx.crew=(G.qx.crew||0)+c; s.bnq=G.q; s.mor=clamp((s.mor??70)+14,0,100); return true; }
function crewVoyage(G,s,v,c){ // sefer sonunda yorgunluk ve moral
  const k=kapOf(s), fast=Math.pow((v.opt.kl||1)/SHIPS[s.cls].def,1.5), y0=s.yor??25;
  s.yor=clamp(y0+(c.days*.22*fast+v.log.length*1.5)*(k.yor||1),0,100);
  s.mor=clamp((s.mor??70)-(v.inc?9:0)-(s.yor>60?5:0)+(v.log.some(x=>x.id==='sar'&&!x.oi)?6:0)+(c.tce>v.est.tce?1.5:0),0,100);
  v.crew={ y0:Math.round(y0), y1:Math.round(s.yor), m1:Math.round(s.mor) };
}
function crewQuarter(G,s,bare){ if (bare>.5){ s.yor=20; s.mor=72; return; }
  s.yor=clamp((s.yor??25)-15,0,100); s.mor=clamp((s.mor??70)+(kapOf(s).mor||0)+[-5,0,3][s.maint]+[-4,-1,1,3][G.crew]-(s.yor>55?4:0)+(70-(s.mor??70))*.08,0,100); }

/* ---------- Yakıtlar ---------- */
// Miktarlar VLSFO eşdeğeri tondur. mass: bir ton VLSFO’nun enerjisi için gereken kütle, co2: bacadan çıkan CO₂, ets: AB ETS’de sayılan, feu: FuelEU bedeli ($/eşdeğer ton, eksi değer gelir)
const FUEL = {
  vlsfo:{ n:"Conventional fuel", mass:1, co2:3.15, ets:3.15, feu:64 },
  lng:{ n:'LNG', mass:.84, co2:2.31, ets:2.4, feu:-140 },
  met:{ n:"Methanol (from natural gas)", mass:2.06, co2:2.83, ets:2.83, feu:340 },
  gmet:{ n:"Green methanol", mass:2.06, co2:.35, ets:0, feu:-680 },
};
const shipFuels = s => ['vlsfo',...(s.up?.lng?['lng']:[]),...(s.up?.met?['met','gmet']:[])];
const altP = m => m.alt || [Math.round(565*Math.pow(m.vlsfo/600,.55)), Math.round(m.mgo*.98), Math.round(m.mgo*1.75)];
const fuelP = (m,k) => k==='lng'?altP(m)[0]:k==='met'?altP(m)[1]:k==='gmet'?altP(m)[2]:m.vlsfo; // $/eşdeğer ton
const fuelTon = (m,k) => Math.round(fuelP(m,k)/FUEL[k].mass);
// Rıhtım kuyruğu: her çeyrek beş altı limanda sıra oluşur, yarısı sonraki çeyreğe kısalarak taşar
function addKuyruk(seed,market){ let old={}; market.forEach((m,i)=>{ const r=rng(seed,'kuyruk',i), k={}; for (const p in old) if (r()<.5&&old[p]>2) k[p]=old[p]-1; while (Object.keys(k).length<6){ const p=PORTS[Math.floor(r()*PORTS.length)].id; k[p]??=2+Math.floor(r()*4); } m.ku=old=k; }); return market; }
// Yakıt ikmal merkezleri: [ad, boylam, enlem, piyasaya göre olağan fiyat oranı]
const IKMAL = { rtm:['Rotterdam',4,52,.93], sin:["Singapore",103.8,1.2,.94], zou:['Zhoushan',122.6,30,.95], fuj:["Fujairah",56.5,25.3,.95], hou:['Houston',-94.6,29.2,.95], gib:["Gibraltar",-5.4,36.1,.97], mlt:['Malta',14.6,35.9,.98], las:['Las Palmas',-15.4,28.1,.99], bal:['Balboa',-79.5,8.8,.98], dur:['Durban',31.1,-29.9,.98] };
function addIkmal(seed,market){ market.forEach((m,i)=>{ const r=rng(seed,'ikmal',i); m.bk={}; for (const k in IKMAL) m.bk[k]=Math.round((IKMAL[k][3]+norm(r)*.035)*1000)/1000; }); return market; }
// rotanın ikmal merkezine en yakın noktası: t bacağın neresinde, d deniz mili
function yakin(pts,x,y){ const c=Math.cos(y*Math.PI/180), w=a=>((a-x+540)%360+360)%360-180; let L=0, D=1e9, at=0;
  for (let i=1;i<pts.length;i++){ const ax=w(pts[i-1][0])*c, ay=pts[i-1][1]-y, bx=w(pts[i][0])*c, by=pts[i][1]-y, vx=bx-ax, vy=by-ay, n=Math.hypot(vx,vy); if (n>90) continue; const u=n?clamp(-(ax*vx+ay*vy)/(n*n),0,1):0, d=Math.hypot(ax+u*vx,ay+u*vy)*60; if (d<D-1){ D=d; at=L+u*n; } L+=n; }
  return { d:D, t:L?at/L:0 }; }
function ikmalAt(id,b,l,m){ const H=IKMAL[id]; if (!H||!m.bk?.[id]) return null;
  for (const [leg,r] of [['bal',b],['lad',l]]){ const z=yakin(r.pts,H[1],H[2]); if (z.d<160&&z.t<.9){ const pt=z.t<.02&&z.d<60; return { id, n:H[0], leg, t:z.t, dev:pt?0:Math.round(z.d*2), stop:pt?0:.4, c:pt?2500:7500, k:m.bk[id] }; } }
  return null; }
const ikmalList = (s,cg,opt,m) => { if (!m.bk||opt.fu&&opt.fu!=='vlsfo') return []; const x=calc(s,cg,cg.open,opt,m); return Object.keys(IKMAL).map(id=>ikmalAt(id,x.b,x.l,m)).filter(Boolean); };
function addAlt(seed,market){ market.forEach((m,i)=>{ if (m.alt) return; const r=rng(seed,'alt',i); m.alt=[565*Math.pow(m.vlsfo/600,.55)*(1+norm(r)*.09), m.mgo*.98*(1+norm(r)*.05), m.mgo*1.75*(1+norm(r)*.06)].map(Math.round); }); return market; }
const yrOf = G => Math.min(3,Math.floor(Math.min(G.q,QUARTERS-1)/4));
const voyCii = (c,x,yr) => x.nm>200 ? x.co2*1e6/(x.nm*SHIPS[c].dwt)/ciiRef(c,yr) : 1; // AER’nin izin verilen düzeye oranı
// yavaş seyir tablosu: aynı hızı iki ayakta dener
function speedPlans(s,cg,terms,opt,m,yr){
  const [lo,hi]=cls(s).vr, L=[]; for (let k=lo;k<=hi+1e-6;k+=.5){ const x=calc(s,cg,terms,{...opt,kb:k,kl:k},m); if (!x.blocked) L.push({k,tce:x.tce,co2:x.co2,days:x.days,late:x.late,l:ciiLetter(voyCii(s.cls,x,yr))}); }
  const ok=L.filter(x=>!x.late); if (!ok.length) return []; const best=ok.reduce((a,b)=>b.tce>a.tce?b:a), pick=[ok[0]], d=ok.find(x=>x.k===cls(s).def)||ok[Math.floor(ok.length/2)]; for (const x of [d,best,ok[ok.length-1]]) if (!pick.includes(x)) pick.push(x);
  return pick.sort((a,b)=>a.k-b.k).map(x=>({...x,best:x===best})); }
// karbon notu para demektir: not kirayı ve banka faizini etkiler
const CIIK = { A:.04, B:.02, C:0, D:-.05, E:-.12 };
const greenK = s => 1+(CIIK[s.cii]||0);
const greenRate = G => { const l=G.hist[G.hist.length-1]?.k.cii; return l==='A'?-.006:l==='B'?-.003:l==='E'?.006:l==='D'?.003:0; };
const NEWK = { vlsfo:1, lng:1.18, met:1.12 };
const newPrice = (G,c,f) => Math.round(SHIPS[c].price*Math.pow(mk(G).tc[c]/SHIPS[c].tc,.35)*NEWK[f]/1e5)*1e5;
// tersaneden teslime hazır yeni gemi: gelecek çeyreğin başında katılır
function buyNew(G,c,f,ltv=.6){ const p=newPrice(G,c,f); if (!NEWK[f]||G.q+1>=G.rounds||G.cash<p*(1-ltv)||G.ships.length>=8) return null;
  const nm=SHIPNAMES[G.next++%SHIPNAMES.length]+(G.next>SHIPNAMES.length?' II':''), s=newShip(c,nm,0,homePort(c,G.next%2),qEnd(G)+4,f==='vlsfo'?{}:{up:{[f]:1}}); s.book=p; s.cond=98; G.cash-=p*(1-ltv); G.loan+=p*ltv; G.ships.push(s); return s; }

/* ---------- Piyasa haberleri ve tahmin ---------- */
const FCK = { bulk:"Dry cargo rates", tank:"Tanker rates", cont:"Container rates", vlsfo:"Fuel price (VLSFO)" };
const idxOf = (m,k) => { if (k==='vlsfo') return m.vlsfo; const l=SHIPS.filter(c=>c.cat===k); return l.reduce((a,c)=>a+m.tc[c.id]/c.tc,0)/l.length*1000; };
const dirOf = (a,b) => b>a*1.04?1:b<a*.96?-1:0, DIRN = { 1:"Up", 0:"Flat", '-1':"Down" };
const CLUE = {
  bulk:{ 1:["Loading programmes in Brazil and Australia are full and ships are wanted for coal and ore.","Grain exporters brought forward cargoes from the coming months and there are fewer open bulkers.","Ore stocks at Chinese ports are at their lowest level in three years."], '-1':["Steel makers postponed shipments and more bulkers are waiting at the terminals.","Grain buyers slowed their purchases because of high freight.","Shipyards are delivering one bulker after another."], 0:["Dry bulk brokers: cargo and ships balance each other.","Buyers and sellers are both waiting in the dry market."] },
  tank:{ 1:["Refineries finished their maintenance season and crude purchases are speeding up.","Long routes dominate cargoes out of the Gulf and the list of open tankers is shorter.","Oil companies started to charter tankers for storage."], '-1':["Producer countries hinted at export cuts and tanker owners are nervous.","Refineries went into unplanned shutdowns and product cargoes fell.","The number of tankers waiting for cargo in the Gulf is at its highest in months."], 0:["Weekly movement in the tanker market is limited.","The oil export programme is the same as last month."] },
  cont:{ 1:["Retailers ordered their season stock early and container bookings are full.","The big lines are looking for container ships to charter.","Queues at Far East ports got longer and effective container capacity fell."], '-1':["Lines are cancelling sailings and container demand is weak.","Giant container ships are joining the fleet and capacity exceeds demand.","Warehouses are full and importers stopped new orders."], 0:["Container lines did not change their tariffs.","Container rates are normal for the season."] },
  vlsfo:{ 1:["Refinery failures are reducing the supply of low-sulphur fuel.","Oil stocks shrank faster than expected and fuel suppliers withdrew their list prices."], '-1':["Oil producers tend to raise their quotas and fuel tanks are full.","A new refinery is starting up and low-sulphur fuel is becoming plentiful."], 0:["Fuel suppliers do not expect a price change.","The oil price is moving in a narrow range."] },
};
const SRC = ["Broker report","Port agency","Rumour"], SRCP = [.9,.72,.5]; // kaynağın güvenilirliği
function clues(G){ // gelecek çeyreğe dair ipuçları; söylentiler yanıltabilir
  const a=mk(G), b=G.market[G.q+1]; if (!b||G.q+1>G.rounds) return []; const r=rng(G.seed,'clue',G.q), out=[];
  for (const k of Object.keys(FCK)) for (let j=0;j<2;j++){ const src=j?1+Math.floor(r()*2):Math.floor(r()*2), real=dirOf(idxOf(a,k),idxOf(b,k)), u=r(), v=r(), w=r(), d=u<SRCP[src]?real:[1,0,-1].filter(x=>x!==real)[v<.5?0:1], T=CLUE[k][d]; out.push({ k, src, day:4+Math.floor(w*70), t:T[Math.floor(r()*T.length)], n:Math.floor(r()*1e6) }); }
  const seen={}; return out.filter(x=>!seen[x.t]&&(seen[x.t]=1)).sort((x,y)=>y.day-x.day); }
// çeyrek içi günlük görünüm: önceki çeyrekten bugünküne giden, oyunun tohumuyla sabit bir yol
function daily(G,k){ const b=idxOf(mk(G),k), a=G.q?idxOf(G.market[G.q-1],k):b*(1+(rng(G.seed,'d0',k)()-.5)*.12), r=rng(G.seed,'day',G.q,k), n=45, o=[]; let w=0; const W=[0]; for (let i=1;i<=n;i++) W.push(w+=norm(r)); for (let i=0;i<=n;i++){ const t=i/n, br=W[i]-t*W[n]; o.push(a+(b-a)*(1-Math.pow(1-t,2.2))+br*b*.0085); } return o; }
function setFc(G,k,d){ if (G.over||!FCK[k]||!G.market[G.q+1]||G.q+1>=G.rounds) return; if (G.fc?.q!==G.q) G.fc={q:G.q,a:{}}; G.fc.a[k]=d; }
function scoreFc(G,q,from){ // çeyrek kapanınca (yeni çeyrek başlamışken) sonuçlanır
  const f=G.fc; if (!f||f.q!==q||!G.market[q+1]) return null; const res={}; let ok=0,n=0; for (const k in f.a){ const a=from[k], b=idxOf(G.market[q+1],k), d=dirOf(a,b); res[k]={g:f.a[k],d,x:b/a-1}; n++; if (d===f.a[k]) ok++; }
  if (!n) return null; const z={q,ok,n,res}; (G.fch??=[]).push(z); G.rep=clamp(G.rep+ok*.6,5,100); G.fc=null; return z; }
const fcSum = G => (G.fch||[]).reduce((a,x)=>[a[0]+x.ok,a[1]+x.n],[0,0]);

/* ---------- Şirketler arası ilişkiler ---------- */
const slotsFull = G => G.ships.length>=8;
const rivalEq = R => R.hist[R.hist.length-1]?.k.eq ?? R.cash; 
const rivalDebt = R => R.hist[R.hist.length-1]?.k.debt ?? .6;
const rivalShips = R => R.fleet.flatMap((n,c)=>Array(n).fill(c));
const rivalVal = (G,R) => rivalShips(R).reduce((a,c)=>a+shipValue({cls:c,age:9+G.q*.25,cond:80},mk(G)),0);
const inTrouble = R => !R.sold&&(R.bust!=null||rivalDebt(R)>.72);
// ortaklık: şirketin %20’si alınır, kârlı çeyreklerde payı ödenir
const stakePrice = (G,i) => { const R=G.rivals[i]; return Math.round(Math.max(3e5,(R.hist.length?rivalEq(R):R.cash+rivalVal(G,R)-R.loan)*.2*1.08)/1e4)*1e4; };
function buyStake(G,i){ const R=G.rivals[i], p=stakePrice(G,i); if (!R||R.bust!=null||R.sold||(G.stk||[]).some(x=>x.r===i)||G.cash<p) return 0; G.cash-=p; R.cash+=p; (G.stk??=[]).push({r:i,n:R.n,pc:.2,p,q0:G.q,seen:R.hist.length,got:0}); return p; }
// yatırımcı ortak alma: nakit gelir, kârın payı oyun sonuna kadar gider
const investOffer = G => { const e=equity(G), r=rng(G.seed,'inv',G.q); return e>1e6?{ n:pick(r,G.rivals.filter(R=>R.bust==null&&!R.sold).length?G.rivals.filter(R=>R.bust==null&&!R.sold):G.rivals).n, pc:.2, p:Math.round(e*.2*(.8+r()*.18)/1e4)*1e4 }:null; };
const givenPc = G => (G.giv||[]).reduce((a,x)=>a+x.pc,0);
function takeInvestor(G){ const o=investOffer(G); if (!o||givenPc(G)>=.4) return null; G.cash+=o.p; settle(G); (G.giv??=[]).push({n:o.n,pc:o.pc,p:o.p,q0:G.q,paid:0}); return o; }
// zaman esaslı kiralama (TC-in): işletme ve mürettebat gemi sahibindedir
function tcIn(G,{cls:c,name,age=9,cond=82,port,hire,n,own,avail}){ if (slotsFull(G)||G.ships.filter(s=>s.bb).length>=3) return null; let nm=String(name).slice(0,30); while (G.ships.some(s=>s.name===nm)) nm+=' II';
  const s=newShip(c,nm,age,port||homePort(c,G.next%2),Math.max(avail??0,G.q*DAYQ+3),{ bb:{hire,end:(G.q+n)*DAYQ,tc:1,own} }); s.cond=cond; s.book=0; s.bought=s.avail; G.ships.push(s); return s; }
function rivalLets(G){ return G.rivals.flatMap((R,i)=>{ if (R.bust!=null||R.sold) return []; const r=rng(G.seed,'let',G.q,i), l=rivalShips(R); if (!l.length||r()<.35) return []; const c=pick(r,l), n=Math.min(1+Math.floor(r()*2),G.rounds-G.q), k=`${G.q}-${i}`; return (G.lets||[]).includes(k)?[]:[{ k, i, c, n, own:R.n, name:pick(r,["Sea breeze",'Meltem','Yakamoz','Pruva',"Current",'Marmara'])+' '+(2+Math.floor(r()*8)), hire:Math.round(fwd(mk(G),c,n)*(.88+r()*.2)/50)*50 }]; }); }
function takeLet(G,k){ const o=rivalLets(G).find(x=>x.k===k); if (!o||G.cash<o.hire*30) return null; const s=tcIn(G,{cls:o.c,name:o.name,hire:o.hire,n:o.n,own:o.own}); if (s) (G.lets??=[]).push(k); return s; }
// devralma: batan şirketin filosu indirimli, sıkışan şirket borcuyla birlikte alınır
function takeoverOf(G,i){ const R=G.rivals[i]; if (!R||R.sold) return null; const v=rivalVal(G,R), ships=rivalShips(R), bust=R.bust!=null; if (!ships.length) return null;
  const loan=bust?v*.5:Math.min(R.loan,v*.8), pay=bust?v*.36:Math.max(v*.06,(v+R.cash-R.loan)*1.12), cash=bust?0:R.cash; return { i, n:R.n, bust, ships, v, loan, pay, cash, keep:Math.min(ships.length,8-G.ships.length), ok:inTrouble(R)&&G.cash+cash>=pay&&(G.loan+krTop(G)+loan)/(fleetVal(G)+v)<.78&&G.ships.length<8 }; }
function takeover(G,i){ const o=takeoverOf(G,i), R=G.rivals[i]; if (!o?.ok) return null; G.cash+=o.cash-o.pay; G.loan+=o.loan; const m=mk(G); let sold=0;
  o.ships.forEach((c,j)=>{ const v=shipValue({cls:c,age:9+G.q*.25,cond:80},m); if (j>=o.keep){ const x=v*.88; G.cash+=x; sold++; G.qx.gain=(G.qx.gain||0)-(v-x); return; }
    const nm=SHIPNAMES[G.next++%SHIPNAMES.length]+(G.next>SHIPNAMES.length?' II':''), s=newShip(c,nm,9+G.q*.25,homePort(c,j%2),G.q*DAYQ+6+j*2); s.cond=80; s.book=v; G.ships.push(s); });
  G.qx.gain=(G.qx.gain||0)+o.v+o.cash-o.loan-o.pay; borDevir(G,i); R.sold=G.company; R.bust??=G.q; for (const x of G.stk||[]) if (x.r===i&&!x.dead) G.cash+=x.p; G.stk=(G.stk||[]).filter(x=>x.r!==i); (G.took??=[]).push({n:R.n,q:G.q,k:o.keep,sold}); return {...o,sold}; }
// kâr payları: çeyrek kapanışında hesaplanır. Takım odasında rakip kârı, takımların teslim ettiği özetten gelir.
function stakeIncome(G,profits){ let x=0; for (const k of G.stk||[]) if (k.r!=null){ const h=G.rivals[k.r].hist, z=h[h.length-1]; if (z&&h.length>k.seen) x+=add(k,z.k.profit); k.seen=h.length; } else { const l=profits?.[k.t]||[]; for (let i=k.seen??k.q0;i<Math.min(l.length,G.rounds);i++){ x+=add(k,clamp(+l[i]||0,-3e8,3e8)); k.seen=i+1; } }
  function add(k,p){ const v=Math.max(0,p)*k.pc; k.got+=v; return v; } return x; }
