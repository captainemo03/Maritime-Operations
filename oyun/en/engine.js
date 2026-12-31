// Oyun mantığı: arayüzden bağımsızdır, Node ile de çalışır.
const PORT = Object.fromEntries(PORTS.map(p => [p.id, p]));
const DAYQ = 90;
const tr2 = x => x.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const clamp = (x,a,b) => Math.max(a, Math.min(b, x));
// Anahtarlı rastgelelik: aynı oyun kodu herkese aynı piyasayı, yükü ve havayı verir.
function rng(...keys){
  let h = 2166136261;
  for (const c of keys.join('|')) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return () => { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const norm = r => (r()+r()+r()+r()-2)*1.2;
const pick = (r,a) => a[Math.floor(r()*a.length)];

/* ---------- Piyasa ---------- */
const cat = c => SHIPS[c].cat, CG = c => CARGOS[c], unit = cg => CARGOS[cg].u||'t', big = cg => unit(cg)!=='t'&&unit(cg)!=='m³';
// gemi büyüklüğüne göre gider ölçeği (Handysize = 1)
const scale = c => clamp(Math.pow(SHIPS[c].price/31e6,.6),.5,4.5);
const newsTc = (nw,c) => c<4 ? nw.tc[c] : nw.g?.[cat(c)] ?? Math.pow((nw.tc[0]+nw.tc[1]+nw.tc[2]+nw.tc[3])/4,.45);
function scenMarket(seed,S){
  const r=rng(seed,'scn',S.id), q=[]; let t=null;
  for (let i=0;i<QUARTERS;i++){ const j=Math.min(i,S.rounds-1), at=a=>a[Math.min(j,a.length-1)];
    q.push({ news:{ t:at(S.news)[0], d:at(S.news)[1] }, tc:SHIPS.map(c=>Math.round(c.tc*at(S.tc[c.id]||S.tc[c.cat]||S.tc.def)*(1+norm(r)*.03)/50)*50), vlsfo:at(S.fuel), hsfo:Math.round(at(S.fuel)*.82), mgo:Math.round(at(S.fuel)*1.4), eua:98, war:at(S.war) }); }
  return q;
}
function makeMarket(seed,scen,uz=QUARTERS){
  const S=scenOf(scen); if (S) return scenMarket(seed,S);
  const r = rng(seed,'mkt'), q = []; let lvl = SHIPS.map(()=>1), b = 1, order = NEWS.map((_,i)=>i);
  for (let i = order.length-1; i>0; i--) { const j = Math.floor(r()*(i+1)); [order[i],order[j]] = [order[j],order[i]]; }
  for (let i=0;i<uz;i++){
    const nw = i===0 ? NEWS[NEWS.length-1] : NEWS[i<order.length ? order[i] : Math.floor(rng(seed,'haber',i)()*NEWS.length)];
    const all = norm(r)*.07;
    lvl = lvl.map((v,c) => clamp((1+(v-1)*.6)*newsTc(nw,c)*(1+all+norm(r)*.05), .45, 2.1));
    b = clamp((1+(b-1)*.65)*nw.b*(1+norm(r)*.05), .6, 1.6);
    const season = [.97,1.04,.99,1.03][i%4];
    q.push({ news:nw, tc:lvl.map((v,c)=>Math.round(SHIPS[c].tc*v*season/50)*50),
      vlsfo:Math.round(600*b), hsfo:Math.round(500*b*(1-.02*norm(r))), mgo:Math.round(880*(1+(b-1)*.9)),
      eua:Math.round(98*(1+norm(r)*.08+i*.006)), war:nw.w ?? .12+.05*r() });
  }
  return q;
}
/* Kriz: piyasanın ilgili çeyreklerine işlenir. Aynı anahtar iki kez uygulanmaz. */
function applyShock(G,id,q,key){
  const X=SHOCKS[id]; G.shocks??=[]; if (!X||G.shocks.some(s=>s.key===key)) return false; G.shocks.push({id,q,key});
  for (let k=0;k<X.dur&&q+k<G.market.length;k++){ const m=G.market[q+k], f=x=>1+(x-1)*Math.pow(.5,k);
    if (X.tc) m.tc=m.tc.map((v,c)=>Math.round(v*f(X.tc[cat(c)]??X.tc.def)/50)*50); if (X.b) for (const z of ['vlsfo','hsfo','mgo']) m[z]=Math.round(m[z]*f(X.b)); if (X.b&&m.alt) m.alt=[m.alt[0]*Math.pow(f(X.b),.55),m.alt[1]*f(X.b),m.alt[2]*Math.pow(f(X.b),.4)].map(Math.round);
    if (X.close) m.close=(m.close||0)|X.close; if (X.delay) { m.delay={...m.delay,...X.delay}; if (X.wib) m.wib={...m.wib,...X.delay}; } if (X.war) m.war=Math.max(m.war,X.war*(k?.6:1)); for (const z of ['pir','storm','psc','ltv','ir','swait']) if (X[z]) m[z]=X[z]; (m.sh??=[]).push(id); }
  if (id==='credit') for (const v of G.voyages) if (v.tc&&v.end>qEnd(G)+1&&rng(G.seed,v.id,'kredi')()<.35){ const f=(qEnd(G)-v.start)/(v.end-v.start); for (const z in v.act) if (typeof v.act[z]==='number'&&z!=='tce') v.act[z]*=f; v.end=qEnd(G); const s=G.ships.find(x=>x.id===v.ship); if (s) s.avail=v.end; (G.notes??=[]).push(`The charterer who held ${v.ship} on a long charter went bankrupt. The ship comes back at the end of the quarter.`); }
  G._c=null; return true;
}
// Kendiliğinden çıkan olaylar: oyun koduna bağlıdır, aynı odadaki bütün takımlarda aynı çeyrekte çıkar
const SONDK = ['savas','savas','savas','piracy','strikeN','strikeM','fuel','storm','suez','panama'];
const sdSon = G => G.shocks.filter(s=>s.key[0]==='r'&&(!G.sonsuz||s.q>G.q-8)); // süresiz oyunda yalnız son iki yıl sayılır
function sonDakika(G){ if (!G.hb||G.scen||sdSon(G).length>=(G.sonsuz?2:Math.ceil(G.rounds/4))) return null; const r=rng(G.seed,'sondakika',G.q); if (r()>.3) return null; const id=pick(r,SONDK); return !(G.sonsuz?sdSon(G):G.shocks).some(s=>s.id===id)&&applyShock(G,id,G.q,'r'+G.q)?id:null; }
const scenShock = G => { const S=scenOf(G.scen), id=S?.sh[G.q]; return id&&applyShock(G,id,G.q,'s'+G.q) ? id : null; };
// starya dışı bekleme: grev ve karantina sayılmaz, rıhtım kuyruğu sayılır (WIBON)
const exDelay = (m,p) => m.wib?.[PORT[p].basin]?0:portDelay(m,p);
const portDelay = (m,p) => m.own?.[p]?0:(m.delay?.[PORT[p].basin]||0)+(m.ku?.[p]||0);
// korsanlık riski olan sular: Gine Körfezi, Aden ve Somali, Singapur Boğazı
const hra = pts => { for (let i=0;i<=24;i++){ const [x,la]=along(pts,i/24), lo=wrap(x); if (box(la,lo,-4,7,-6,11)||box(la,lo,-5,16,43,62)||box(la,lo,-1,6,98,106)) return true; } return false; };
const SEC = [{n:"Standard lookout",c:0,k:1},{n:"BMP measures: razor wire, fire hoses, extra lookouts",c:9e3,k:.45},{n:"Armed guards and BMP",c:52e3,k:.12}];
const monthOf = day => Math.floor(day/30)%12;

/* ---------- Rota ---------- */
function routes(a,b){
  if (a===b) return [{ nm:60, eca:0, fl:0, pts:[[PORT[a].lon,PORT[a].lat],[PORT[a].lon,PORT[a].lat]] }];
  const f = ROUTES[a+b], raw = f || ROUTES[b+a]; if (!raw) return dnRota(a,b);
  const K = kutupYol(a,b), R = raw.map(([nm,eca,fl,g]) => { let p=[]; for (let i=0;i<g.length;i+=2) p.push([g[i]/10,g[i+1]/10]); if (!f) p.reverse(); return { nm, eca, fl, pts:p }; });
  return K ? [...R,K] : R;
}
/* Kuzey Deniz Rotası: Kuzey Avrupa ile Uzak Doğu arasında yaz sonu açılan yol. fl 16 ile işaretlenir. */
const KBATI = { rot:[[4,52],[3.8,55]], ham:[[8.5,54],[6,56]], rou:[[.2,49.5],[1.5,51],[3,53.5]], nar:[[14.5,68.2]] }, KDOGU = { sha:[[126,32.5],[122.4,31.2]], qin:[[126,33.8],[122.6,35.4],[120.6,36]], pho:[[131,36.8],[129.5,36]], kas:[[142.4,36.4],[140.8,35.9]], nin:[[126,31.8],[122.9,30.2]], tia:[[126,33.8],[123.4,37.2],[120.6,38.5],[118.4,38.8]] };
const KBUZ = [[19,71.4],[30,72.3],[48,74],[68,77.4],[88,77.6],[104,78.1],[122,77.4],[138,77.2],[155,75.4],[170,71.4],[179,70.3],[187,68.3],[191,66],[187.4,64.4],[183,61],[175,56],[163,50.4],[154,46.6]];
const kutupYol = (a,b) => { const d=!!KBATI[a]&&!!KDOGU[b]; if (!d&&!(KBATI[b]&&KDOGU[a])) return null; const [w,e]=d?[a,b]:[b,a], P=x=>[PORT[x].lon,PORT[x].lat];
  const p=[P(w),...KBATI[w],...(w==='nar'?[]:[[4.4,61.5],[11,67]]),...KBUZ,...(e==='kas'?[[146,41]]:[[146,42.6],[140.4,41.3],[136,39.2]]),...(['sha','qin','nin','tia'].includes(e)?[[131,36],[129.2,34.6]]:[]),...KDOGU[e],P(e)].map(q=>[q[0]>-20&&q[0]<0?q[0]:q[0],q[1]]);
  let nm=0; for (let i=1;i<p.length;i++){ const r=Math.PI/180, x=Math.sin((p[i][1]-p[i-1][1])*r/2)**2+Math.cos(p[i][1]*r)*Math.cos(p[i-1][1]*r)*Math.sin((p[i][0]-p[i-1][0])*r/2)**2; nm+=2*3440*Math.asin(Math.sqrt(x)); }
  if (!d) p.reverse(); return { nm:Math.round(nm*1.02), eca:3000, fl:16, pts:p }; };
// geçiş koşulu: buz sınıfı, temmuz ile ekim arası ve su çekimi. m.kf karşılaştırma tablosunda koşulu kaldırır
const KDRAFT = 15.6, kutupNo = (sh,m,s,day) => m?.kf ? '' : sh.draft>KDRAFT ? 'draft' : !s?.up?.ice ? 'sinif' : [6,7,8,9].includes(monthOf(day)) ? '' : 'mevsim';
const canalName = fl => [fl&1&&"Suez", fl&2&&'Panama', fl&4&&"Istanbul Strait", fl&8&&"Hormuz", fl&16&&"Northern Sea Route"].filter(Boolean).join(' + ') || "Open sea";
function usable(sh, rs, m, s, day){ const ok = rs.filter(r => !(r.fl&16 && kutupNo(sh,m,s,day)) && !(r.fl&2 && !sh.panama) && !(r.fl&1 && !sh.suez)), op = m?.close ? ok.filter(r => !(r.fl&m.close)) : ok; return op.length ? op : ok.length ? ok : rs; }
function along(pts, t){ // t 0..1, mesafeye göre konum
  const s=[0]; for (let i=1;i<pts.length;i++){ const k=Math.cos((pts[i][1]+pts[i-1][1])*Math.PI/360); s.push(s[i-1]+Math.hypot((pts[i][0]-pts[i-1][0])*k,pts[i][1]-pts[i-1][1])); }
  const d=t*s[s.length-1]; let i=1; while(i<s.length-1&&s[i]<d)i++;
  const u=(s[i]-s[i-1])?(d-s[i-1])/(s[i]-s[i-1]):0, a=pts[i-1], b=pts[i];
  return [a[0]+(b[0]-a[0])*u, a[1]+(b[1]-a[1])*u];
}
const wrap = lo => ((lo+180)%360+360)%360-180;

/* ---------- Gemi ---------- */
function newShip(cls, name, age, port, day, extra){ return Object.assign({ id:name, name, cls, age, port, avail:day, cond:clamp(96-age*1.4,60,98), up:{}, maint:1, bought:day }, extra); }
const cls = s => s.dz?dzSpec(s.cls,s.dz):SHIPS[s.cls];
function shipValue(s, m){ const c=cls(s), a=clamp(s.age/25,0,1); const idx=Math.pow(m.tc[s.cls]/c.tc,.55); return Math.round((c.scrap+(c.price-c.scrap)*(1-a)*idx*(.9+.1*s.cond/90)*(s.up?.lng?1.12:s.up?.met?1.08:1))/1e5)*1e5; }
function burn(s, kn, laden){ // t/gün: hızın küpüyle artan sevk + sabit yardımcı makine
  const c=cls(s), base=laden?c.lad:c.bal, aux=2.2;
  const foul=1+(100-s.cond)/100*.22;
  return aux+(base-aux)*Math.pow(kn/c.v0,3)*foul*(s.up.esd?.93:1)*(s.up.ice?1.02:1)*(kapOf(s).fuel||1);
}
/* Yük alımı: çekim, hacim ve tonajdan hangisi önce sınırlarsa */
function intake(sh, cg, load, disch){
  const C=CARGOS[cg], w=C.w||1, consum=sh.res, maxDraft=Math.min(PORT[load].draft,PORT[disch].draft);
  const cut=Math.max(0,sh.draft-maxDraft)*100*sh.tpc;
  const byDwt=(sh.dwt-consum)/w, byDraft=(sh.dwt-cut-consum)/w, byVol=C.u?sh.cap*(C.cf||1):sh.grain*(C.t==='bulk'||!C.t?1:.98)/C.sf;
  const q=Math.max(0,Math.min(byDwt,byDraft,byVol));
  return { q, why: q===byVol?(C.u?"unit capacity":"volume"):cut>0?"port draught":"deadweight (DWCC)", byDwt, byDraft, byVol };
}
function handling(clsId, cg, port, disch){ return SHIPS[clsId].hand*CARGOS[cg].h*PORT[port].rate*(disch?.75:1); }

/* ---------- Sefer hesabı ---------- */
const ACF={u:-.05,n:0,i:.06}; // acente seçiminin liman masrafına etkisi
function calc(s, cg, terms, opt, m, act){
  // act verilirse gerçekleşen değerlerle (süre, fiyat) hesaplar
  const sh=cls(s), A=act||{}, P=PORT, Y=m.yt||{}; // Y: merkez ofis ekiplerinin etkisi, taktik.js
  const rb=usable(sh,routes(s.port,cg.load),m,s,s.avail), rl=usable(sh,routes(cg.load,cg.disch),m,s,cg.lay[0]);
  const b=rb[Math.min(opt.rb||0,rb.length-1)], l=rl[Math.min(opt.rl||0,rl.length-1)];
  const it=intake(sh,cg.cg,cg.load,cg.disch), qty=big(cg.cg)?Math.floor(Math.min(it.q,cg.qty*1.1)):Math.floor(Math.min(it.q,cg.qty*1.1)/10)*10;
  const blocked=!!(m.close&&((b.fl|l.fl)&m.close)), sw=x=>x.fl&1?m.swait||0:x.fl&16?1.5:0, dl=act?0:portDelay(m,cg.load), dd=act?0:portDelay(m,cg.disch);
  const bk=opt.bk&&(!opt.fu||opt.fu==='vlsfo')?ikmalAt(opt.bk,b,l,m):null, bd=bk?bk.dev/((bk.leg==='bal'?opt.kb:opt.kl)*24):0, bB=bk?.leg==='bal'?bd:0, bL=bk?.leg==='lad'?bd:0, bS=x=>bk?.leg===x?bd+bk.stop:0;
  const kd=kapOf(s).day||1, dBal=b.nm/(opt.kb*24)*1.04*kd+sw(b)+bS('bal')+(A.xBal||0), dLad=l.nm/(opt.kl*24)*1.04*kd+sw(l)+bS('lad')+(A.xLad||0);
  const arrive=s.avail+dBal, wait=Math.max(0,cg.lay[0]-arrive);
  const hk=p=>(sh.hk||1)*(Y.hk||1)*(m.own?.[p]?m.own[p]>1?1.35:1.2:1), dLoad=(A.load??qty/(handling(sh.id,cg.cg,cg.load)*hk(cg.load))+.5+dl), dDis=(A.dis??qty/(handling(sh.id,cg.cg,cg.disch,1)*hk(cg.disch))+.5+dd);
  const days=dBal+wait+dLoad+dLad+dDis;
  // yakıt
  const fk=opt.fu&&shipFuels(s).includes(opt.fu)?opt.fu:'vlsfo', F=FUEL[fk], alt=fk!=='vlsfo', scr=!alt&&!!s.up.scr, main=alt?fuelP(m,fk)*Math.sqrt((A.vlsfo??m.vlsfo)/m.vlsfo):scr?m.hsfo:(A.vlsfo??m.vlsfo), eco=alt?main:scr?m.hsfo:m.mgo;
  const fb=burn(s,opt.kb,false)*(Y.yf||1), fl=burn(s,opt.kl,true)*(Y.yf||1);
  const tB=fb*(b.nm/(opt.kb*24)*1.04+bB+(A.fBal||0)), tL=fl*(l.nm/(opt.kl*24)*1.04+bL+(A.fLad||0));
  const eb=b.eca/b.nm, el=l.eca/l.nm;
  const ecaPort=p=>['med','nwe','bal','use','usg','nop'].includes(P[p].basin)&&p!=='nar';
  const pf=(p,d)=>sh.port*d, tPL=pf(cg.load,dLoad+wait), tPD=pf(cg.disch,dDis);
  // ikmalden sonra yakılan yakıt oradaki fiyattan, öncesi piyasa fiyatından hesaplanır
  const kB=bk?.leg==='bal'?bk.t+(1-bk.t)*bk.k:1, kP=bk?.leg==='bal'?bk.k:1, kL=bk?bk.leg==='bal'?bk.k:bk.t+(1-bk.t)*bk.k:1, kD=bk?bk.k:1;
  const cSea=tB*(eb*eco+(1-eb)*main)*kB+tL*(el*eco+(1-el)*main)*kL;
  const cPort=tPL*(ecaPort(cg.load)?eco:main)*kP+tPD*(ecaPort(cg.disch)?eco:main)*kD;
  // ETS: AB/AEA limanları arası %100, tek uç AB ise %50, AB rıhtımında %100
  const cov=(x,y)=>(P[x].eu+P[y].eu)/2;
  const covT=(tB*cov(s.port,cg.load)+tL*cov(cg.load,cg.disch)+tPL*P[cg.load].eu+tPD*P[cg.disch].eu);
  const co2e=F.ets*covT, ets=co2e*m.eua, feu=covT*F.feu;
  // liman, kanal ve sigorta
  const pk=p=>m.own?.[p]?.25:m.his?.[p]??1, aco=opt.ac||{}, da=(P[cg.load].da*pk(cg.load)*(1+(ACF[aco.load]||0))+P[cg.disch].da*pk(cg.disch)*(1+(ACF[aco.dis]||0)))*1e3*sh.dk*(m.pc||1)*(Y.da||1)+(A.dax||0);
  const can=(r,k)=>(r.fl&1?sh.suez*k:0)+(r.fl&2?sh.panama*k:0)+(r.fl&4?sh.nt*6.7:0)+(r.fl&16?sh.gt*5:0);
  const canal=can(b,.85)+can(l,1);
  const wr=x=>(x.fl&1?1:0)+(x.fl&8?1:0), war=(wr(b)+wr(l))*shipValue(s,m)*m.war/100;
  // navlun
  const gross=qty*terms.rate, comm=gross*(terms.comm+1.25)/100;
  const allowed=qty/cg.lr+qty/cg.dr+1, used=dLoad+dDis-(act?0:exDelay(m,cg.load)+exDelay(m,cg.disch))-(A.excl||0), over=used-allowed;
  const dem=act?(over>0?over*terms.dem*(Y.dm||1):sh.desp?over*terms.dem/2:0):0;
  const sec=opt.sec?SEC[opt.sec].c*((hra(b.pts)?1:0)+(hra(l.pts)?1:0)):0, kr=opt.kr&&(hra(b.pts)||hra(l.pts))?KRP:0, kut=((b.fl|l.fl)&16)?Math.round(shipValue(s,m)*.0005):0, other=9000+sec+kr+kut+(bk?bk.c:0)+(A.cost||0);
  const costs=cSea+cPort+da+canal+war+ets+feu+other;
  const net=gross-comm+dem-(A.claim||0)-costs;
  const tce=net/days, opex=sh.opex*days;
  const co2=F.co2*(tB+tL+tPL+tPD);
  return { b,l,it,bk,kut,qty,dBal,wait,dLoad,dLad,dDis,days,arrive,late:arrive>cg.lay[1]||blocked,blocked,sec,fb,fl,tB,tL,tP:tPL+tPD,fuelT:tB+tL+tPL+tPD,cSea,cPort,co2e,ets,feu,fk,da,canal,war,gross,comm,allowed,used,over,dem,claim:A.claim||0,other,costs,net,tce,opex,co2,nm:b.nm+l.nm,
    be:(costs+opex)/(qty*(1-(terms.comm+1.25)/100)), start:s.avail, end:s.avail+days };
}
function solveRate(clsId, t, m, tce){ // piyasa TCE'sini veren navlun
  const sh=SHIPS[clsId], s={cls:clsId,port:t.load,avail:0,cond:90,up:{},age:8};
  const v=sh.v0, o={kb:v,kl:v}, c=calc(s,{...t,lay:[0,99],lr:9e9,dr:9e9},{rate:0,comm:3.75,dem:0},o,m);
  const l=c.l, bn=clamp(l.nm*.35,400,3800), bd=bn/(v*24)*1.04;
  const need=tce*(c.days+bd)-c.net+bd*burn(s,v,false)*m.vlsfo;
  return need/(c.qty*.95);
}

/* Worldscale: 75.000 tonluk standart geminin gidiş-dönüş seferiyle hesaplanan temsilî flat rate ($/t) */
function wsFlat(l, cg){ const d=2*l.nm/(14.5*24), fuel=(55*d+110)*600; return (12000*(d+4)+fuel+(PORT[cg.load].da+PORT[cg.disch].da)*1600)/75000; }
const isTank = c => cat(c)==='tank'&&c>=11;
const rstep = v => v>=400?5:v>=100?1:.05, rnd = v => { const s=rstep(v); return Math.round(Math.round(v/s)*s*100)/100; };

/* ---------- Yük havuzu ---------- */
function makeCargoes(seed,q,m,n=18,classes=[0,1,2,3]){
  const out=[];
  for (const c of classes) for (let i=0;i<n;i++){ const r=rng(seed,'cg',q,c,i), [cg,load,disch]=pick(r,TRADES[c]).split(' '); out.push(yukYap(r,`${q}-${c}-${i}`,q,i/n,c,cg,load,disch,m)); }
  return out;
}
function yukYap(r,id,q,u,c,cg,load,disch,m){
    const sh=SHIPS[c], it=intake(sh,cg,load,disch), g=it.q>9000?500:it.q>2500?100:it.q>600?10:5, qty=Math.max(g,Math.floor(it.q*(.93+r()*.05)/g)*g);
    const a=Math.round(q*DAYQ-4+u*92+r()*8), t={cg,load,disch,qty};
    const mr=solveRate(c,t,m,m.tc[c]*((SHIPS[c].prem??1.13)*1.08+.25)*(1+norm(r)*.09));
    const pe=Math.floor(r()*PERSONAS.length), P=PERSONAS[pe], resv=mr*(1.02+r()*.09);
    const r2=v=>Math.round(v/500)*500, r3=v=>Math.max(g,Math.round(v/g)*g), liq=isTank(c);
    return { id, c, ...t, lay:[a,a+10+Math.floor(r()*6)], lr:liq?r3(qty/1.3):r3(handling(c,cg,load)*.88), dr:liq?r3(qty/1.7):r3(handling(c,cg,disch,1)*.88),
      pe, mkt:mr, resv, open:{ rate:rnd(resv*(P.open+r()*.04)), dem:r2(m.tc[c]*(.85+r()*.15)), comm:3.75 } };
}
function fits(s,cg){
  const sh=cls(s);
  if (!sh.types.includes(CARGOS[cg.cg].t||'bulk')) return "This cargo does not suit the ship";
  if (sh.cat==='bulk'&&!sh.gear&&(NEEDGEAR.includes(cg.load)||NEEDGEAR.includes(cg.disch))) return "The port has no cranes, a geared ship is needed";
  const it=intake(sh,cg.cg,cg.load,cg.disch);
  if (it.q<cg.qty*.9) return "The cargo is more than the ship can take";
  if (cg.qty<it.q*.45) return "The cargo is too small for this ship";
  return '';
}

/* ---------- Oyun durumu ---------- */
const homePort = (c,i) => ({11:'ali',12:'cey',13:'cey',14:'rta',15:'hou',16:'rla',9:'sha',10:'sin',6:'sin',17:'kas',19:'san',20:'cnd',21:'bar',3:'rot'})[c] ?? (i?'cnd':'isk');
// eski kayıtları yeni gemi listesine taşı
function migrate(g){ if(g){ g.shocks??=[]; g.coa??=[]; g.cases??=[]; g.err??=[]; g.ins??={ded:1,fdd:0}; g.scen??=null; addAlt(g.seed,g.market||[]); } if (g?.v===1){ const m=makeMarket(g.seed); g.market.forEach((q,i)=>{ q.tc=SHIPS.map((_,c)=>q.tc[c]??m[i].tc[c]); }); g.rivals.forEach(R=>{ R.fleet=SHIPS.map((_,c)=>R.fleet[c]||0); }); g.start=[0,1]; g.v=2; } return g?.v===2?g:null; }
function newGame({company,seed,rounds,expert,pool=18,fleet=[0,1],scen=null,ez=0,px=null,zor=0,sonsuz=0}){
  const S=scenOf(scen), market=px&&!S?pxMarket(makeMarket(seed,scen),px):makeMarket(seed,scen); if (S) rounds=S.rounds; if (S?.fleet) fleet=S.fleet;
  const G={ v:2, company, seed, rounds, expert, pool, scen, shocks:[], coa:[], cases:[], ins:{ded:1,fdd:0}, err:[], q:0, market, cash:0, loan:0, start:fleet, rep:70, crew:1, wx:true, hedge:0, next:2,
    ships:fleet.map((c,i)=>newShip(c,SHIPNAMES[i],[9,6,8][i],homePort(c,i),0)), voyages:[], taken:{}, nego:{}, hist:[], log:[], calcPts:[0,0], qx:{} , sold:{}};
  G.ships.forEach(s=>s.book=shipValue(s,market[0])); const fv=G.ships.reduce((a,s)=>a+s.book,0); G.cash=Math.round(fv*.13/1e5)*1e5; G.loan=Math.round(fv*(S?.lv??.58)/1e5)*1e5; G.eq0=equity(G); scenShock(G);
  if (ez) G.ez=G.kol=1; if (zor) G.zor=1; if (px&&!S) G.px=px.d||'1'; addAlt(seed,market); if (!S) addKuyruk(seed,market); addIkmal(seed,market); G.rivals=RIVALS.map(r=>({ n:r.n, fleet:SHIPS.map((_,c)=>fleet.filter(x=>x===c).length), cash:G.cash, loan:G.loan, rep:70, cum:0, profit:0, hist:[] }));
  if (sonsuz&&!S){ G.sonsuz=1; if (px) G.pxv=px; uzat(G); }
  return G;
}
const mk = G => G.market[Math.min(G.q,G.market.length-1)];
const qEnd = G => (G.q+1)*DAYQ;
function equity(G){ return G.cash-G.loan-krTop(G)-(G.shark||0)+(G.stk||[]).reduce((a,x)=>a+(x.dead?0:x.p),0)+G.ships.reduce((a,s)=>a+(s.bb?0:s.book),0)+tmSum(G)+(G.brs?borTop(G):0); }
const owned = G => G.ships.filter(s=>!s.bb), valOf = (G,m) => owned(G).reduce((a,s)=>a+shipValue(s,m),0)+tmSum(G);
function cargoesFor(G,s){
  G._c = G._c&&G._c.q===G.q ? G._c : {q:G.q,c:{}};
  const t=cls(s).types, near=SHIPS.filter(c=>c.types.some(x=>t.includes(x))).map(c=>c.id), l=near.flatMap(c=>G._c.c[c]??=(x=>G.solo?rkApply(G,c,x):x)(makeCargoes(G.seed,G.q,mk(G),G.pool,[c])));
  return [...coaDue(G),...l,...dnYukler(G,s,near)].filter(c=>!G.taken[c.id]&&c.lay[1]>=s.avail&&(c.coa||!G.zor||rng(G.seed,c.id,'kapan')()>.3));
}
const defOpt = s => { const v=s?cls(s).def:12.5; return {kb:v,kl:v,rb:0,rl:0,...(s?.up?.lng?{fu:'lng'}:{})}; };

/* ---------- Pazarlık ---------- */
// Tekliflerin birim fiyat karşılığı: sürastarya oranı ve komisyon da paraya çevrilir
function eqRate(cg,o){ return o.rate*(1-(o.comm-3.75)/100)+(o.dem-cg.open.dem)*1.2/cg.qty; }
function startNego(G,s,cg){
  if (cg.coa) return G.nego[cg.id] ??= { id:cg.id, coa:1, round:0, pat:9, last:{...cg.open}, resv:cg.open.rate, used:[], st:'deal', log:[{w:'c',t:`This quarter’s lifting under our long-term contract is ready. The freight is ${tr2(cg.open.rate)} $/${unit(cg.cg)}, as in the contract.`}] };
  return G.nego[cg.id] ??= { id:cg.id, round:0, pat:PERSONAS[cg.pe].pat+(G.rep>=80?1:0)-(G.dov===G.q?1:0)+(mk(G).yt?.rz?1:0), last:{...cg.open}, mine:null, resv:cg.resv*(1+(G.rep-70)/1500)*(mk(G).yt?.rz||1), used:[], st:'open',
    log:[{w:'c',t:`Hello, our idea for ${cg.qty.toLocaleString('en-US')} ${unit(cg.cg)==='t'?"tons":unit(cg.cg)} of ${CARGOS[cg.cg].n.toLocaleLowerCase('en-US')} is ${tr2(cg.open.rate)} $/${unit(cg.cg)}.`,o:{...cg.open}}] };
}
const ARGS = [
  { id:'mkt', n:"The market is rising", chk:(G,s,cg)=>G.q>0?mk(G).tc[cg.c]>G.market[G.q-1].tc[cg.c]*1.01:false, ok:"We looked at the index too. You are right.", no:"The index does not show that." },
  { id:'wx', n:"There is weather risk on this route", chk:(G,s,cg,c)=>seaRisk(c.l.pts,c.arrive).length>=2, ok:"We know the season. We can leave some room for it.", no:"That route is calm in this season." },
  { id:'rep', n:"We are a reliable owner", chk:G=>G.rep>=74, ok:"We like your record.", no:"Your past performance has not convinced us yet." },
  { id:'alt', n:"We have another cargo", chk:(G,s,cg)=>rng(G.seed,cg.id,'bluff')()<.5, ok:"We would not like to miss you.", no:"Then consider the other cargo. We are in no hurry." },
];
function useArg(G,s,cg,id){
  const n=G.nego[cg.id], a=ARGS.find(x=>x.id===id); if (!n||n.st!=='open'||n.used.includes(id)) return;
  n.used.push(id); n.log.push({w:'m',t:a.n+'.'});
  const c=calc(s,cg,n.last,defOpt(s),mk(G));
  if (a.chk(G,s,cg,c)) { n.resv*=1.018; n.last={...n.last,rate:rnd(Math.max(n.last.rate,n.last.rate+(n.resv-n.last.rate)*.25))}; n.log.push({w:'c',t:a.ok+` We can do ${tr2(n.last.rate)} $/${unit(cg.cg)}.`,o:{...n.last}}); }
  else { n.pat--; n.log.push({w:'c',t:a.no}); if (n.pat<=0) finalOffer(n,cg); }
}
function finalOffer(n,cg){ n.st='final'; n.log.push({w:'c',t:`Our final offer is ${tr2(n.last.rate)} $/${unit(cg.cg)}. Take it or leave it.`,o:{...n.last}}); }
function propose(G,s,cg,o){
  const n=G.nego[cg.id], P=PERSONAS[cg.pe]; if (n.st!=='open') return;
  n.round++; n.log.push({w:'m',t:`${tr2(o.rate)} $/${unit(cg.cg)}, demurrage ${o.dem.toLocaleString('en-US')} $/day, address commission ${tr2(o.comm)}%.`,o:{...o}});
  const e=eqRate(cg,o), last=eqRate(cg,n.last), r=rng(G.seed,cg.id,'n',n.round);
  if (e<=last*1.001) { n.last={...o}; n.st='deal'; n.log.push({w:'c',t:"Accepted. We are sending the fixture recap."}); return; }
  const acc=last+(n.resv-last)*clamp(.45+n.round*.13,0,1);
  if (e<=acc) { n.last={...o}; n.st='deal'; n.log.push({w:'c',t:"All right, we fix on these terms. Clean fixed."}); return; }
  // rakip armatör yükü kapabilir
  if (n.round>=3&&r()<.07+.05*(n.round-3)) { n.st='lost'; G.taken[cg.id]='rakip'; n.log.push({w:'c',t:"Sorry, we have fixed the cargo with another owner."}); return; }
  if (e>n.resv*P.hot) { n.pat-=2; if (n.pat<=0) { n.st='lost'; G.taken[cg.id]='ret'; n.log.push({w:'c',t:"There is nothing to discuss at this level. Thank you."}); return; } n.log.push({w:'c',t:`That figure is far above the market. We stay at ${tr2(n.last.rate)} $/${unit(cg.cg)}.`}); return; }
  n.pat--;
  const concede=n.mine?clamp((eqRate(cg,n.mine)-e)/(n.mine.rate*.05),0,1):.4;
  const step=Math.min((n.resv-last)*P.k*(.55+.55*concede),(e-last)*.5);
  const neu={ rate:0, dem:Math.round((n.last.dem+(o.dem-n.last.dem)*.35)/250)*250, comm:n.last.comm-(n.last.comm-o.comm>=1.25&&r()<.5?1.25:0) };
  // hedef eşdeğere ulaşan navlunu geri çöz
  neu.rate=Math.max(.05,rnd((last+step-(neu.dem-cg.open.dem)*1.2/cg.qty)/(1-(neu.comm-3.75)/100)));
  n.mine={...o}; n.last=neu;
  if (n.pat<=0) return finalOffer(n,cg);
  n.log.push({w:'c',t:pick(r,["We can come a little closer.","We spoke to our client.","Let us narrow the gap.","Our budget is tight, but let us try."])+` ${tr2(neu.rate)} $/${unit(cg.cg)}, demurrage ${neu.dem.toLocaleString('en-US')} $/day, commission ${tr2(neu.comm)}%.`,o:{...neu}});
}
function acceptTheirs(G,cg){ const n=G.nego[cg.id]; if (n.st==='open'||n.st==='final'){ n.st='deal'; n.log.push({w:'m',t:`We accept: ${tr2(n.last.rate)} $/${unit(cg.cg)}.`}); } }
function walk(G,cg){ const n=G.nego[cg.id]; n.st='lost'; G.taken[cg.id]="withdrew"; n.log.push({w:'m',t:"Thank you, we withdraw from this cargo."}); }

/* ---------- Doğa olayları ---------- */
function seaRisk(pts,day){ // rota boyunca mevsime uygun olaylar
  const f={}; for (let i=1;i<12;i++){ const [lo,la]=along(pts,i/12); for (const e of EVENTS) if (e.leg==='sea'&&!e.good&&!e.fam&&e.at(la,wrap(lo),monthOf(day+i*2))) (f[e.id]??={e,ts:[]}).ts.push(i/12); }
  return Object.values(f);
}
function planEvents(G,s,cg,c){
  const r=rng(G.seed,cg.id,'ev'), ev=[], M=mk(G); const wx=(G.wx?.8:1)*(M.storm?1.5:1), ep=e=>e.p*(e.id==='pirate'?(M.pir||1)*((c.sec||0)>4e4?.6:1):M.storm&&e.bf>7?M.storm:1), sr=rng(G.seed,cg.id,'sar')()<.22, eok=e=>e.id==='drone'?M.war>.3:e.id!=='sar'||sr;
  const legs=[['bal',c.b.pts,c.start,c.dBal],['lad',c.l.pts,c.start+c.dBal+c.wait+c.dLoad,c.dLad]];
  for (const [leg,pts,d0,dd] of legs){
    if (dd<1) continue;
    const pool=[]; for (let i=1;i<14;i++){ const t=i/14,[lo,la]=along(pts,t),m=monthOf(d0+dd*t); for (const e of EVENTS) if (e.leg==='sea'&&(!e.fam||e.fam.includes(cat(s.cls)))&&eok(e)&&e.at(la,wrap(lo),m)) pool.push({e,t,p:ep(e)}); }
    const tries=leg==='lad'?2:1; let lastT=-1;
    for (let k=0;k<tries&&pool.length;k++){ if (r()>clamp(dd/16,.35,.85)*wx) continue;
      let sum=pool.reduce((a,x)=>a+x.p,0),u=r()*sum,x=pool.find(z=>(u-=z.p)<=0)||pool[0];
      if (ev.some(y=>y.id===x.e.id)||Math.abs(x.t-lastT)<.15) continue; lastT=x.t; ev.push({id:x.e.id,leg,t:x.t,pos:along(pts,x.t)}); }
  }
  for (const [leg,p,d] of [['load',cg.load,c.start+c.dBal+c.wait],['dis',cg.disch,c.end-c.dDis]]){
    const P=PORT[p], pool=EVENTS.filter(e=>e.leg==='port'&&(!e.fam||e.fam.includes(cat(s.cls)))&&(!e.only||e.only.includes(p))&&e.at(P.lat,P.lon,monthOf(d))&&(!e.liq||leg==='load'&&CARGOS[cg.cg].liq)&&(e.id!=='rain'||CARGOS[cg.cg].wet));
    if (pool.length&&r()<.38){ let u=r()*pool.reduce((a,e)=>a+e.p,0),e=pool.find(z=>(u-=z.p)<=0)||pool[0]; ev.push({id:e.id,leg,t:.5,pos:[P.lon,P.lat]}); }
  }
  // liman devleti denetimi: bakımsız gemide daha sık ve daha sert
  { const z=rng(G.seed,cg.id,'psc'), leg=z()<.5?'load':'dis', P=PORT[leg==='load'?cg.load:cg.disch], strict=P.eu||['med','nwe','bal','use','usg','nop'].includes(P.basin)?1:.55; if (z()<(.06+clamp((84-s.cond)/60,0,.4))*strict*(M.psc||1)&&!ev.some(e=>e.leg===leg)) ev.push({id:'psc',leg,t:.35,pos:[P.lon,P.lat]}); }
  // konteyner gemisine tehlikeli yük: istif planı
  if (cat(s.cls)==='cont'&&!kapali(G,'eks',2)&&!ev.some(e=>e.leg==='load')&&rng(G.seed,cg.id,'imdg-v')()<.5){ const P=PORT[cg.load]; ev.push({id:'imdg',leg:'load',t:.3,pos:[P.lon,P.lat]}); }
  // Kuzey Deniz Rotası’nda buz sıkışması
  if (c.l.fl&16){ const z=rng(G.seed,cg.id,'buz'); if (z()<.8){ const t=.42+z()*.14; ev.push({id:'buz',leg:'lad',t,pos:along(c.l.pts,t)}); } }
  const o={bal:0,load:1,lad:2,dis:3}; return ev.sort((a,b)=>o[a.leg]-o[b.leg]||a.t-b.t);
}
// acentenin etkisi yalnız kendi limanındaki olaylarda geçerlidir
const hzRisk = v => v?.hz?.[v.events?.[v.i]?.leg]?.acente ? .7 : 1;
const optRisk = (G,s,o) => o.r*(mk(G).yt?.ri||1)*clamp(1.25-G.crew*.13+(82-s.cond)/120,.45,1.6)*crewRisk(s,['load','dis'].includes(G.active?.events[G.active.i]?.leg))*(o.sec?SEC[G.active?.opt.sec||0].k:1)*(G.active?.hv||1)*(1-(G.active?.tat||0)/400)*(['load','dis'].includes(G.active?.events[G.active.i]?.leg)?hzRisk(G.active):1);

/* ---------- Sefer ---------- */
function startVoyage(G,s,cg,terms,opt){
  const m=mk(G), est=calc(s,cg,terms,opt,m), r=rng(G.seed,cg.id,'act'); audit(G,s,cg,terms,opt,est);
  G.taken[cg.id]='biz';
  const v={ id:'v'+G.log.length+'-'+cg.id, ship:s.id, cls:s.cls, cg, terms, opt, q:G.q, est:strip(est), events:planEvents(G,s,cg,est), i:0, from:s.port, snap:{...s,up:{...s.up}}, m:{...m,news:0},
    A:{ xBal:est.dBal*(r()*.07-.03), xLad:est.dLad*(r()*.07-.03), fBal:0, fLad:0, cost:0, claim:0, excl:exDelay(m,cg.load)+exDelay(m,cg.disch),
      load:portDelay(m,cg.load)+(est.dLoad-portDelay(m,cg.load))*(.84+r()*.36)+(r()<.25?r()*2.4:0), dis:portDelay(m,cg.disch)+(est.dDis-portDelay(m,cg.disch))*(.84+r()*.36)+(r()<.25?r()*2.4:0),
      vlsfo:m.vlsfo*(1+(norm(r)*.09+.01)*(1-G.hedge/100))+G.hedge/100*6 }, log:[], remark:r()<.4, strike:(s.mor??70)<25, cond:0, rep:0, inc:0, pts:{b:est.b.pts,l:est.l.pts}, mil:[est.b.nm,est.l.nm], st:'sail' };
  if (est.l.fl&16) v.kut=1;
  if (est.bk) v.bkn=Math.round(est.tce-calc(s,cg,terms,{...opt,bk:undefined},m).tce);
  if (v.strike){ v.A.load+=3; (G.notes??=[]).push(`The crew of ${s.name} worked to rule because of low morale. Loading took three days longer.`); }
  if (typeof acBas==='function') acBas(G,v);
  G.active=v; return v;
}
// Konşimento: güverte zabitinin makbuzunda şerh varsa üç yol vardır
function signBL(G,kind){ const v=G.active; if (!v||v.bl) return; v.bl=v.remark?kind:'clean'; if (!v.remark) return;
  if (kind==='claused') v.rep-=.5; else if (rng(G.seed,v.cg.id,'loi')()<.45){ v.loi=1; v.A.claim+=v.est.gross*.025; v.rep-=4; addErr(G,'loi',v.est.gross*.025,`A clean bill of lading was signed for ${v.ship} and the buyer filed a claim`); } }
const strip = c => { const o={...c}; delete o.b; delete o.l; delete o.it; return o; };
const ROB={d:.6,c:12e4,k:1,rep:-2,inc:0,t:"Armed men boarded, stole engine spares and ropes, and escaped. The crew is safe."};
function resolveEvent(G,oi){
  const v=G.active, ev=v.events[v.i], E=EVENTS.find(e=>e.id===ev.id), o=E.o[oi], s=G.ships.find(x=>x.id===v.ship);
  const r=rng(G.seed,v.cg.id,'res',v.i,oi), hit=(r()<optRisk(G,s,o)||!!v.drill&&ev.id==='pirate')&&o.r>0, hj=hit&&ev.id==='pirate'?hijStart(G,v,ev,oi,o):null, b=hit&&!hj?ev.id==='pirate'?ROB:E.bad:null;
  const d=o.d+(b?b.d:0)+(v.hd||0), A=v.A; delete v.hv; delete v.hd;
  if (ev.leg==='bal'){A.xBal+=d;A.fBal+=o.f;} else if (ev.leg==='lad'){A.xLad+=d;A.fLad+=o.f;} else { A[ev.leg]=Math.max(.5,A[ev.leg]+d); if (ev.id==='rain'||ev.id==='swell') A.excl+=Math.max(0,o.d); }
  A.cost+=o.c+(b?b.c*scale(v.cls)*.5:0);
  if (hj) v.hij=hj; else { v.cond+=b?b.k:0; v.rep+=(b?b.rep:0)+(o.rep||0); v.inc+=b?b.inc:0; }
  const res={id:ev.id,oi,hit,...(b===ROB?{rob:1}:{}),d,cost:o.c+(b?Math.round(b.c*scale(v.cls)*.5):0)}; v.log.push(res); v.i++;
  if (hit){ const safe=Math.min(...E.o.map(x=>x.r)); if (ev.id==='psc') addErr(G,'denetim',res.cost+Math.max(0,d)*v.est.tce,`${v.ship} was detained at ${PORT[ev.leg==='load'?v.cg.load:v.cg.disch].name}, condition ${Math.round(s.cond)}`); else if (ev.id==='pirate'){ if (!hj&&!v.opt.sec) addErr(G,'guven',res.cost+d*v.est.tce,`${v.ship} crossed the pirate area without protection`); } else if (o.r>safe+.08) addErr(G,'risk',res.cost+Math.max(0,d)*v.est.tce,`${E.n}: “${o.t}” was chosen`); }
  return res;
}
function finishVoyage(G){
  if (G.active.fs&&G.active.fs.r!=='dev') return fesBitir(G);
  signBL(G,'claused'); if (typeof acKes==='function') acKes(G,G.active);
  const v=G.active, s=G.ships.find(x=>x.id===v.ship), m=v.m||G.market[v.q];
  let c=calc(s,v.cg,v.terms,v.opt,m,v.A);
  v.late=c.arrive>v.cg.lay[1]&&c.arrive>v.est.arrive; if (c.arrive>v.cg.lay[1]) { const pc=v.lpc=v.fs?.pc??.03; v.late=true; v.A.claim+=c.gross*pc; v.rep-=pc?3:1; addErr(G,'laycan',c.gross*pc,`${v.ship} arrived late at ${PORT[v.cg.load].name}`); c=calc(s,v.cg,v.terms,v.opt,m,v.A); }
  v.act=strip(c); v.st='done'; v.start=s.avail; v.end=s.avail+c.days;
  const cond0=s.cond; s.port=v.cg.disch; s.avail=v.end; s.cond=clamp(s.cond-v.cond-c.days*.035*(m.yt?.yp??1),30,100); crewVoyage(G,s,v,c);
  G.rep=clamp(G.rep+v.rep+(v.inc||v.late?0:1.6),5,100);
  if (typeof avAc==='function') avAc(G,v,s,cond0); if (typeof whAc==='function') whAc(G,v,s,cond0); newCase(G,v,s); for (const c of G.coa||[]) if (v.cg.coa===c.k) c.done++;
  delete v.snap; delete v.pts; delete v.m; G.voyages.push(v); G.active=null; G.log.push(v.id); return v;
}
/* ---------- Sözleşmeler ---------- */
// vade uzadıkça kira uzun dönem ortalamasına yaklaşır
const fwd = (m,c,n) => SHIPS[c].tc+(m.tc[c]-SHIPS[c].tc)*({1:1,2:.75,4:.55}[n]||.55);
const terms = G => [1,2,4].filter(n=>G.q+n<=G.rounds);
const tcRate = (G,s,n=1) => Math.round(fwd(mk(G),s.cls,n)*.87*(n>1?.97:1)*(.85+.15*s.cond/90)*greenK(s)/50)*50;
const zero = () => ({gross:0,comm:0,net:0,days:0,tce:0,costs:0,dem:0,cSea:0,cPort:0,da:0,canal:0,war:0,ets:0,other:0,claim:0,co2:0,nm:0});
function timeCharter(G,s,n=1){
  const end=qEnd(G)+(n-1)*DAYQ, d=end-s.avail, r=rng(G.seed,'tc',G.q,s.id), rate=tcRate(G,s,n);
  const b=PORT[s.port].basin, to=pick(r,PORTS.filter(p=>p.basin===b)).id;
  const v={ id:'t'+G.log.length, tc:true, n, ship:s.id, cls:s.cls, q:G.q, rate, start:s.avail, end, from:s.port, act:{...zero(),gross:d*rate,comm:d*rate*.0375,net:d*rate*.9625,days:d,tce:rate*.9625}, inc:0 };
  s.avail=end; s.port=to; G.voyages.push(v); G.log.push(v.id); return v;
}
// çıplak gemi kiraya verme: kiracı mürettebatı, bakımı ve işletmeyi üstlenir
const bareLen = G => Math.min(4,G.rounds-G.q), bareRate = (G,s) => Math.max(500,Math.round((fwd(mk(G),s.cls,4)*.84-SHIPS[s.cls].opex*1.2)*.86/50)*50);
function bareOut(G,s){ const n=bareLen(G), end=qEnd(G)+(n-1)*DAYQ, d=end-s.avail, h=bareRate(G,s); if (n<2||s.bb||d<20) return null;
  const v={ id:'b'+G.log.length, tc:true, bare:true, n, ship:s.id, cls:s.cls, q:G.q, rate:h, start:s.avail, end, from:s.port, act:{...zero(),gross:h*d,net:h*d,days:d,tce:h+SHIPS[s.cls].opex*1.1}, inc:0 }; s.avail=end; G.voyages.push(v); G.log.push(v.id); return v; }
// çıplak gemi kiralama: gemi sizin değildir, kirası ve bütün işletmesi size aittir
const bareHire = (G,c) => Math.round(SHIPS[c].price*.13*.75/365*Math.pow(mk(G).tc[c]/SHIPS[c].tc,.8)/50)*50;
function bareIn(G,c){ const n=bareLen(G), h=bareHire(G,c); if (n<2||G.cash<h*DAYQ||G.ships.length>=8||G.ships.filter(s=>s.bb).length>=2) return null;
  const nm=gemAd(G), s=newShip(c,nm,6,homePort(c,G.next%2),G.q*DAYQ+5,{ bb:{hire:h,end:(G.q+n)*DAYQ} }); s.book=0; s.bought=G.q*DAYQ+5; G.ships.push(s); return s; }
// uzun vadeli taşıma sözleşmesi (COA): her çeyrek bir yükleme, sabit ya da yakıt endeksli navlun
function coaOffers(G){ const n=Math.min(4,G.rounds-G.q-1); if (n<2) return []; const m=mk(G), cs=[...new Set(G.ships.map(s=>s.cls))];
  return cs.flatMap(c=>makeCargoes(G.seed+'coa',G.q,m,2,[c]).map((x,i)=>{ const r=rng(G.seed,'coa',G.q,c,i), k=`${G.q}-${c}-${i}`, f=fwd(m,c,4)/m.tc[c]; return { k, c, cg:x.cg, load:x.load, disch:x.disch, qty:x.qty, lr:x.lr, dr:x.dr, pe:x.pe, n, from:G.q+1, base:m.vlsfo, mkt:x.mkt, rate:rnd(x.mkt*(.35+.65*f)*(.96+r()*.1)), dem:x.open.dem }; })).filter(x=>!G.coa.some(c=>c.k===x.k)); }
function signCoa(G,k,baf){ const o=coaOffers(G).find(x=>x.k===k); if (!o||G.coa.filter(c=>G.q<c.from+c.n).length>=4) return null; G.coa.push({...o,rate:rnd(o.rate*(baf?.97:1)),baf:!!baf,done:0,miss:0}); G._c=null; return o; }
const coaRate = (G,c) => rnd(c.rate*(c.baf?1+.4*(mk(G).vlsfo/c.base-1):1));
const coaDue = G => (G.coa||[]).filter(c=>G.q>=c.from&&G.q<c.from+c.n).map(c=>{ const id=`coa-${c.k}-${G.q}`, rate=coaRate(G,c); return { id, coa:c.k, c:c.c, cg:c.cg, load:c.load, disch:c.disch, qty:c.qty, lr:c.lr, dr:c.dr, pe:c.pe, lay:[G.q*DAYQ-20,G.q*DAYQ+86], mkt:rate, resv:rate, open:{rate,dem:c.dem,comm:2.5} }; });

/* ---------- Hukuk ve sigorta ---------- */
const DED = [70e3,190e3], INSC = (G,s) => ((G.ins?.ded??1)?0:16e3*scale(s.cls))+(G.ins?.fdd?7e3*scale(s.cls):0);
function newCase(G,v,s){ G.cases??=[]; if (kapali(G,'law',2)) return; const r=rng(G.seed,v.cg.id,'law'); if (G.cases.filter(c=>c.st==='open').length>=3||r()>.17+(v.inc?.4:0)) return;
  const pool=CASES.filter(c=>(!c.fam||c.fam.includes(cat(v.cls)))&&!c.no?.includes(v.cls)&&(!c.inc||v.inc)&&!(c.id==='ga'&&v.ga)&&!(c.id==='wet'&&v.cls===21)); let u=r()*pool.reduce((a,c)=>a+c.w*(c.inc?2.5:1),0); const C=pool.find(c=>(u-=c.w*(c.inc?2.5:1))<=0)||pool[0], sc=scale(v.cls);
  G.cases.push({ id:v.id, k:C.id, vr:Math.floor(r()*C.v.length), ship:v.ship, cls:v.cls, q:G.q, rt:[v.cg.load,v.cg.disch], amt:Math.round(C.amt*sc*(.7+r()*.6)/1e4)*1e4, st:'open' }); }
function caseCost(G,c,oi){ const C=CASES.find(x=>x.id===c.k), ok=C.v[c.vr][1]===oi, o=C.o[oi], pay=c.amt*(ok?o[1]:o[2]), sc=scale(c.cls), ded=DED[G.ins?.ded??1]*sc, cov=C.cov&&!o[3]; return { ok, cov, pay, own:cov?Math.min(pay,ded):pay, fee:G.ins?.fdd?0:22e3*sc }; }
function resolveCase(G,id,oi){ const c=G.cases.find(x=>x.id===id&&x.st==='open'); if (!c) return null; const z=caseCost(G,c,oi), C=CASES.find(x=>x.id===c.k), best=caseCost(G,c,C.v[c.vr][1]); c.st='done'; c.oi=oi; c.res=z; const tot=z.own+z.fee; G.cash-=tot; G.qx.law=(G.qx.law||0)+tot; G.rep=clamp(G.rep+(z.ok?1:-2),5,100);
  if (!z.ok) addErr(G,'hukuk',Math.max(0,z.own-best.own),`${C.n}: “${C.o[oi][0]}” was chosen`); if (G.cash<0&&!G.crisis) G.crisis={need:-G.cash,q:G.q}; return c; }

/* ---------- Karne ---------- */
function addErr(G,k,c,t){ (G.err??=[]).push({k,c:Math.round(Math.max(0,c)),t,q:G.q}); }
function audit(G,s,cg,o,opt,est){ // yük bağlanırken kaçırılan fırsatlar
  const m=mk(G), n=G.nego[cg.id]; if (n&&!cg.coa){ const x=(n.resv-o.rate)*est.qty; if (n.resv>o.rate*1.025) addErr(G,'teklif',x,`${CARGOS[cg.cg].n}, ${PORT[cg.load].name}: ${tr2(n.resv)} $/${unit(cg.cg)} was possible instead of ${tr2(o.rate)}`); }
  const [lo,hi]=cls(s).vr; let b=null; for (let kb=lo;kb<=hi;kb+=1) for (let kl=lo;kl<=hi;kl+=1){ const x=calc(s,cg,o,{...opt,kb,kl},m); if (!x.late&&(!b||x.tce>b.x.tce)) b={x,kb,kl}; }
  if (b&&!est.late&&b.x.tce>est.tce*1.03+100) addErr(G,'hiz',(b.x.tce-est.tce)*est.days,`${s.name}: ${tr2(b.kl)} knots was more profitable than ${tr2(opt.kl)} on the laden leg`);
  if (!cg.coa){ const d=defOpt(s), me=calc(s,cg,cg.open,d,m).tce; let z=null; for (const c of cargoesFor(G,s)) if (!c.coa&&c.id!==cg.id&&!fits(s,c)){ const x=calc(s,c,c.open,d,m); if (!x.late&&(!z||x.tce>z.t)) z={t:x.tce,c}; } if (z&&z.t>Math.max(me*1.15,me+800)) addErr(G,'secim',(z.t-me)*est.days,`${s.name}: ${CARGOS[z.c.cg].n}, ${PORT[z.c.load].name} – ${PORT[z.c.disch].name} paid $${Math.round(z.t-me).toLocaleString('en-US')} more per day`); }
}
function karne(G){ const o={}; for (const e of G.err||[]){ const x=o[e.k]??={k:e.k,n:0,c:0,ex:e}; x.n++; x.c+=e.c; if (e.c>x.ex.c) x.ex=e; } return Object.values(o).sort((a,b)=>b.c-a.c); }
function arti(G){ const h=G.hist, av=k=>h.reduce((a,x)=>a+x.k[k],0)/Math.max(1,h.length), l=[]; if (!h.length) return l; const w=(G.cases||[]).filter(c=>c.st==='done');
  if (av('tceIx')>=1) l.push("Earned a TCE above the market"); if (av('util')>=.9) l.push("Kept the fleet busy"); if (!h.some(x=>x.k.inc)) l.push("Worked without accidents"); if (!G.sharkN&&!h.some(x=>x.short)) l.push("Managed cash well"); if (w.length>1&&w.every(c=>c.res.ok)) l.push("Chose the right defence in every legal case"); if ((G.coa||[]).some(c=>c.done>1&&!c.miss)) l.push("Stayed true to its long-term contract"); return l; }

/* ---------- Şirket kararları ---------- */
function listings(G){
  return SHIPS.map(c=>{ const r=rng(G.seed,'sp',G.q,c.id), age=3+Math.floor(r()*12), s=newShip(c.id,'x',age,pick(r,PORTS.filter(p=>p.draft>=c.draft-1.5)).id,G.q*DAYQ+8+Math.floor(r()*14));
    s.price=Math.round(shipValue(s,mk(G))*(1.0+r()*.07)/1e5)*1e5; { const z=rng(G.seed,'spf',G.q,c.id); if (z()<.16){ const k=z()<.6?'lng':'met'; s.up={[k]:1}; s.age=Math.min(s.age,6); s.price=Math.round(shipValue(s,mk(G))/1e5)*1e5; } } s.sold=!!G.sold[G.q+'-'+c.id]; return s; });
}
function buyShip(G,c,ltv){
  const l=listings(G)[c], loan=l.price*ltv; if (l.sold||G.cash<l.price-loan||G.ships.length>=8) return false;
  const name=gemAd(G);
  G.cash-=l.price-loan; G.loan+=loan; delete l.sold; G.ships.push({...l,id:name,name,book:l.price,bought:l.avail}); G.sold[G.q+'-'+c]=1; return true;
}
function sellShip(G,id,pr){ const s=G.ships.find(x=>x.id===id), p=pr||shipValue(s,mk(G))*(G.crisis?.9:.98); if (s.avail>qEnd(G)||s.bb||owned(G).length<2||!krSatOk(G,id,p)) return 0;
  G.cash+=p; krSat(G,id); settle(G); G.qx.gain=(G.qx.gain||0)+p-s.book; G.ships=G.ships.filter(x=>x!==s);
  (G.qx.gone??=[]).push({cls:s.cls,from:Math.max(s.bought,G.q*DAYQ),to:clamp(s.avail,G.q*DAYQ,qEnd(G)),id}); return p; }
const UP = { hull:{n:"Dry dock: hull cleaning and fresh paint",c:s=>280e3*scale(s.cls),d:5,t:"Condition +15, rust gone, less fuel burnt"}, esd:{n:"Energy saving devices",c:s=>700e3*scale(s.cls),d:9,t:"Propulsion fuel falls by 7%"}, scr:{n:"Scrubber (exhaust gas cleaning)",c:s=>2.1e6*scale(s.cls),d:18,t:"Can burn cheap HSFO"},
  lng:{n:"LNG dual-fuel conversion",c:s=>5.2e6*scale(s.cls),d:26,alt:1,t:"Can burn LNG. CO₂ falls by about 27% and no MGO is needed in ECAs"}, ice:{n:"Ice class upgrade (1A)",c:s=>1.9e6*scale(s.cls),d:16,t:"The Northern Sea Route opens between July and October. The heavier hull burns 2% more"}, met:{n:"Methanol dual-fuel conversion",c:s=>3.4e6*scale(s.cls),d:21,alt:1,t:"Can burn methanol and green methanol"} };
const upNo = (G,s,k) => { const u=UP[k]; return G.cash<u.c(s)||!!s.bb?.tc||(s.bb&&k!=='hull')||(k!=='hull'&&!!s.up[k])||s.avail>=qEnd(G)||(!!u.alt&&!!(s.up.lng||s.up.met)); };
function upgrade(G,id,k){ const s=G.ships.find(x=>x.id===id), u=UP[k], c=u.c(s); if (upNo(G,s,k)) return false;
  G.cash-=c; s.avail+=u.d; s.book+=k==='hull'?0:c; if (k==='hull'){ s.cond=clamp(s.cond+15,0,98); G.qx.maint=(G.qx.maint||0)+c; } else s.up[k]=1; return true; }
// LTV: bankanın filo değerine göre kredi üst sınırı, AMORT: çeyreklik anapara taksiti
const LTV=.65, AMORT=.02;
function borrow(G,x){ const lim=krSer(G)*ltvOf(G); x=x>0?Math.min(x,lim-G.loan):-Math.min(-x,G.loan,Math.max(0,G.cash)); if (x>0&&lim<=G.loan) return 0; G.loan+=x; G.cash+=x; settle(G); return x; }

/* ---------- Nakit krizi, tefeci ve iflas ---------- */
// Tefeci: çeyreklik %25 faiz, bir sonraki çeyreğin sonunda tamamı istenir. Ödenmezse önce dayak ve bir çeyrek ek süre, sonra gemiye el koyma.
const SHARK = { n:"Bahattin the Loan Shark", r:.25, cap:.15, rep:6 };
const fleetVal = G => valOf(G,mk(G)), ltvOf = G => mk(G).ltv??LTV;
const bankRoom = G => Math.max(0,krSer(G)*ltvOf(G)-G.loan), sharkRoom = G => Math.max(0,fleetVal(G)*SHARK.cap-(G.shark||0));
function sharkBorrow(G,x){ x=Math.min(x,sharkRoom(G)); if (x<=0||G.over) return 0; if (!G.shark){ G.sharkDue=G.q+1; G.rep=clamp(G.rep-SHARK.rep,5,100); } G.shark=(G.shark||0)+x; G.cash+=x; G.sharkN=(G.sharkN||0)+1; settle(G); return x; }
function sharkPay(G,x){ x=Math.min(x,G.shark||0,Math.max(0,G.cash)); G.shark=(G.shark||0)-x; G.cash-=x; if (G.shark<1){ G.shark=0; G.sharkDue=null; G.sharkUz=0; if (x) G.bahTam=1; } return x; }
function settle(G){ if (G.crisis&&G.cash>=0) G.crisis=null; else if (G.crisis) G.crisis.need=-G.cash; }
function goBust(G,why){ G.bust={q:G.q,why,ek:Math.max(0,Math.round(-G.cash))}; G.over=true; G.crisis=null; G.active=null; }
// karar verilmeden tur kapanırsa: önce banka, sonra tefeci, yetmezse iflas
function autoRescue(G){ if (G.cash<0&&G.brs) borHepsi(G); if (G.cash>=0) return settle(G); borrow(G,-G.cash*1.05); if (G.cash<0) sharkBorrow(G,-G.cash*1.05); if (G.cash<0) goBust(G,"The cash shortage could not be covered"); }
function sharkCollect(G){ // vade günü tahsilat
  if (!G.shark||G.q<G.sharkDue) return null; const out={ paid:sharkPay(G,G.shark), ship:null };
  // ilk ödenmeyen vadede dayak ve bir çeyrek ek süre, ikincisinde gemiye el koyma
  if (G.shark>0&&!G.sharkUz){ G.sharkUz=1; G.sharkDue=G.q+1; G.dov=G.q+1; G.dovG=1; G.rep=clamp(G.rep-3,5,100); out.dov=1; out.kal=G.shark; return out; }
  if (G.shark>0){ if (owned(G).length<2){ goBust(G,"The loan shark was not paid and seized the last ship"); return out; }
    const s=owned(G).sort((a,b)=>!!krOf(G,a.id)-!!krOf(G,b.id)||shipValue(a,mk(G))-shipValue(b,mk(G)))[0], ip=krOf(G,s.id), v=shipValue(s,mk(G))*.7-(ip?krTum(ip):0); if (ip) G.mort=G.mort.filter(x=>x!==ip); out.ship=s.name; G.elk={ad:s.name,c:s.cls,dz:s.dz,kim:'Tefeci Bahattin gemiye el koydu'}; G.ships=G.ships.filter(x=>x!==s); const rest=v-G.shark; G.shark=0; G.sharkDue=null; if (rest>0){ G.cash+=rest; G.sharkUz=0; } else { G.shark=-rest; G.sharkDue=G.q+1; } G.rep=clamp(G.rep-6,5,100); }
  return out; }

/* ---------- Çeyrek kapanışı ---------- */
const mcost = s => [60e3,130e3,230e3][s.maint]*scale(s.cls), ccost = (G,s) => [0,45e3,95e3,160e3][G.crew]*scale(s.cls), gcost = c => SHIPS[c].tc*90*.08;
function ciiRef(c,yr){ const d=SHIPS[c]; return (c<4 ? 4745*Math.pow(d.dwt,-.622) : 3.15e6*(d.lad+d.bal)/2*1.2/(d.v0*24)/d.dwt*Math.pow(d.def/d.v0,2)*1.18)*(1-[.13625,.1625,.18875,.215][Math.min(3,yr)]); }
const ciiLetter = x => x<.86?'A':x<.94?'B':x<1.06?'C':x<1.18?'D':'E';
function closeQuarter(G,profits){
  for (const c of G.cases||[]) if (c.st==='open'){ const C=CASES.find(x=>x.id===c.k), w=[0,1,2].sort((a,b)=>caseCost(G,c,b).own-caseCost(G,c,a).own)[0]; resolveCase(G,c.id,w); c.auto=1; }
  if (typeof avKapat==='function') avKapat(G); if (typeof whKapat==='function') whKapat(G); if (typeof acKapat==='function') acKapat(G);
  if (G.crisis){ autoRescue(G); if (G.bust) return null; }
  if (typeof fkKapat==='function') fkKapat(G);
  if (G.solo) rkShut(G);
  if (typeof krkKapat==='function') krkKapat(G); if (typeof ptKapat==='function') ptKapat(G); if (typeof yhKapat==='function') yhKapat(G);
  if (G.sonsuz) yeniRakip(G);
  if (G.brs) brsX(G); const law=G.qx.law||0, rv=G.rivals.map((x,i)=>rivalQuarter(G,x,i,mk(G))), fc0=Object.fromEntries(Object.keys(FCK).map(k=>[k,idxOf(mk(G),k)])), stkIn=stakeIncome(G,profits), tm=tmQuarter(G), qc=G.qx.crew||0;
  if (G.brs) borKapat(G);
  const m=mk(G), q0=G.q*DAYQ, q1=q0+DAYQ, L={gross:0,comm:0,dem:0,fuel:0,ports:0,canal:0,war:0,ets:0,other:0,claim:0,net:0};
  let crewC=0, hire=0, ins=0, idleC=0, vd=0, sd=0, opex=0, idleCost=0, maint=G.qx.maint||0, dep=0, tcePairs=0, tceIdx=0, co2=0, cap=0, inc=0, refd=0;
  const units=[...G.ships.map(s=>({s,cls:s.cls,id:s.id,from:Math.max(s.bought,q0),to:q1})),...(G.qx.gone||[])];
  for (const u of units){
    const c=SHIPS[u.cls], days=Math.max(0,u.to-u.from); sd+=days; const od=u.s?.bb?.tc?0:(u.s?cls(u.s):c).opex*(1+(u.s?u.s.age*.008:.06)); let sc=0, sr=0; opex+=days*od;
    let used=0, bare=0;
    for (const v of G.voyages) if (v.ship===u.id&&v.end>q0&&v.start<q1){
      const o=Math.min(v.end,q1)-Math.max(v.start,q0), f=o/(v.end-v.start), a=v.act; used+=o; if (v.bare){ bare+=o; opex-=o*od; }
      L.gross+=a.gross*f; L.comm+=a.comm*f; L.dem+=a.dem*f; L.fuel+=(a.cSea+a.cPort)*f; L.ports+=a.da*f; L.canal+=a.canal*f; L.war+=a.war*f; L.ets+=(a.ets+(a.feu||0))*f; L.other+=a.other*f; L.claim+=a.claim*f; L.net+=a.net*f;
      tcePairs+=a.tce*o; tceIdx+=m.tc[u.cls]*o; co2+=a.co2*f; cap+=a.nm*f*c.dwt; { const z=a.nm*f*c.dwt*ciiRef(u.cls,Math.floor(G.q/4)); refd+=z; sc+=a.co2*f*1e6; sr+=z; } if (v.q===G.q) inc+=v.inc;
    }
    vd+=used; idleCost+=Math.max(0,days-used)*2.6*m.vlsfo; idleC+=Math.max(0,days-used-6)*m.tc[u.cls]*.8;
    if (u.s&&u.s.bought<q1){ const s=u.s, own=s.bb?.tc?0:1, on=(1-clamp(bare/DAYQ,0,1))*own; maint+=mcost(s)*on; crewC+=(ccost(G,s)+kapWage(s))*on; if (own) crewQuarter(G,s,bare/DAYQ);
      s.cii=sr?ciiLetter(sc/sr):null; s.bad=s.cii==='E'?3:s.cii==='D'?(s.bad||0)+1:0; if (s.bad>=3&&own){ s.bad=0; maint+=45e3*scale(s.cls); (G.notes??=[]).push(`${s.name} was rated ${s.cii} for carbon and prepared a corrective action plan. Consultancy and survey fees were paid.`); }
      ins+=INSC(G,s)*on; if (s.bb) hire+=days*s.bb.hire; dep+=s.book*clamp(.0085+s.age*.0004,0,.02); }
  }
  // bağlanıp yüklenmeyen fikstür: sözleşmeden cayma
  const broken=Object.values(G.nego).filter(n=>n.st==='deal'&&!n.coa&&G.taken[n.id]!=='biz').length; if (broken){ G.rep=clamp(G.rep-8*broken,5,100); addErr(G,'soz',0,`${broken} fixed cargoes were not loaded`); }
  let pen=0; for (const c of G.coa||[]) if (G.q>=c.from&&G.q<c.from+c.n&&G.taken[`coa-${c.k}-${G.q}`]!=='biz'){ const x=c.qty*coaRate(G,c)*.12; pen+=x; c.miss++; G.rep=clamp(G.rep-5,5,100); addErr(G,'soz',x,`${CARGOS[c.cg].n} liftings under the long-term contract were missed`); }
  if (idleC>2e4) addErr(G,'bos',idleC,`${Math.round(sd-vd)} ship days were idle`);
  const crew=crewC+qc, wx=G.wx?9e3*G.ships.length:0, ga=G.ships.reduce((a,s)=>a+(s.bought<q1?gcost(s.cls):0),0)*(m.yt?.ga||1);
  const sharkInt=(G.shark||0)*SHARK.r, intr=G.loan*(.0725+(m.ir||0)+greenRate(G))/4+sharkInt+krFaiz(G)+(G.qx.kr||0); if (sharkInt) addErr(G,'nakit',sharkInt,`The loan shark charged $${Math.round(sharkInt/1e3)} thousand in interest this quarter`);
  const ffa=ffaSettle(G), fft=ffa+(G.qx.ffa||0);
  const ebitda=L.net-opex-idleCost-maint-crew-wx-ga-hire-ins-pen-law+stkIn+tm+(G.qx.gain||0)+fft, give=Math.max(0,ebitda-dep-intr)*givenPc(G), profit=ebitda-dep-intr-give, eq0=G.eq0; for (const x of G.giv||[]) x.paid+=Math.max(0,ebitda-dep-intr)*x.pc;
  G.cash+=L.net-opex-idleCost-(maint-(G.qx.maint||0))-(crew-qc)-wx-ga-hire-ins-pen+stkIn+ffa-give-(intr-sharkInt-(G.qx.kr||0)); if (sharkInt) G.shark+=sharkInt; const amort=G.loan*AMORT; G.cash-=amort; G.loan-=amort; const kr=krKapat(G);
  for (const s of G.ships){ s.book*=1-clamp(.0085+s.age*.0004,0,.02); s.age+=.25; s.cond=clamp(s.cond+[-4,.8,3.2][s.maint],30,98); if (s.avail<q1) s.avail=q1; }
  G.back=G.ships.filter(s=>s.bb&&q1>=s.bb.end-1&&s.avail<=q1+1).map(s=>s.name); G.ships=G.ships.filter(s=>!G.back.includes(s.name));
  for (const x of G.stk||[]) if (x.r!=null&&G.rivals[x.r].bust!=null&&!x.dead) x.dead=1;
  const eq=equity(G), roe=profit/Math.max(1e6,eq0), tceIx=tceIdx?tcePairs/tceIdx:0, util=sd?vd/sd:0, val=valOf(G,m), debt=(G.loan+krTop(G)+(G.shark||0))/Math.max(1,G.cash+val), aer=refd?co2*1e6/refd:0;
  const k={ profit,roe,eq,cash:G.cash,loan:G.loan+krTop(G),debt,tceIx,tce:vd?tcePairs/vd:0,util,rep:G.rep,inc,aer,cii:aer?ciiLetter(aer):'C',liq:G.cash/Math.max(1,(opex+intr+ga)) };
  const score=points(k), rec={ q:G.q, L:{...L,hire,ins,pen,law,opex,idleCost,maint,crew,wx,ga,dep,intr,gain:G.qx.gain||0,ebitda,profit,sharkInt,amort,broken,stkIn,give,...(G.term?.length?{term:tm}:{}),...(fft?{ffa:fft}:{})}, k, score, fleet:G.ships.length };
  G.hist.push(rec);
  if (kr.length) rec.kr=kr; if (!G.bust) rec.shark=sharkCollect(G);
  if (!G.bust&&debt>.97) goBust(G,"Debt exceeded all company assets and the bank seized the fleet");
  if (!G.bust&&G.cash<0){ G.rep=clamp(G.rep-4,5,100); addErr(G,'nakit',0,"Cash was negative at the end of the quarter"); G.crisis={need:-G.cash,q:G.q}; rec.short=-G.cash; if (G.q+1>=G.rounds) autoRescue(G); }
  if (G.brs?.ipo&&!G.bust){ rec.tmt=borTemettu(G,profit); if (G.brs.uy>=2&&G.q+1<G.rounds){ goBust(G,"Shareholders were unhappy for two quarters in a row. Because your stake was below half, the general meeting replaced the management"); G.bust.yk=1; } }
  rec.rivals=rv;
  G.eq0=equity(G); G.q++; G.nego={}; G.qx={}; G._c=null; if (G.sonsuz&&!G.bust){ uzat(G); yasBak(G); budama(G); srYaz(G); } if (G.q>=G.rounds) G.over=true; else rec.shock=scenShock(G)||sonDakika(G); ownSync(G); rec.fc=scoreFc(G,rec.q,fc0); if (G.solo) rkPlan(G); if (typeof tktTur==='function') tktTur(G); if (typeof kdTur==='function') kdTur(G); if (typeof hurTur==='function') hurTur(G); if (typeof fkYeni==='function') fkYeni(G); if (typeof trTeslim==='function') trTeslim(G); return rec;
}
function points(k){ // 100 puan: finans 40, ticari 25, müşteri 15, emniyet ve çevre 20
  const f=(x,a,b)=>clamp((x-a)/(b-a),0,1);
  const fin=25*f(k.roe,-.02,.06)+8*f(k.liq,.6,2.2)+7*f(k.debt,.85,.5), com=15*f(k.tceIx,.55,1.12)+10*f(k.util,.6,.95), cus=15*f(k.rep,40,90), env=12*Math.max(0,1-.6*k.inc)+8*f(k.aer||1.1,1.3,.85);
  return { fin,com,cus,env,sum:fin+com+cus+env };
}
function rivalQuarter(G,R,i,m){
  if (R.bust!=null){ const z=R.hist[R.hist.length-1], h={k:{roe:0,eq:0,cash:0,loan:0,debt:1,tce:0,rep:R.rep,inc:0,aer:0,cii:'C',liq:0,...z?.k,profit:0,tceIx:0,util:0},score:{fin:0,com:0,cus:0,env:0,sum:0},fleet:0}; R.hist.push(h); return h; }
  const T=RIVALS[i], r=rng(G.seed,'rv',G.q,i); let net=0,opex=0,val=0,dep=0,idx=0,cl=0,inc=0,ov=0;
  const age=9+(G.sonsuz?Math.min(3,G.q*.25):G.q*.25), util=clamp((G.zor?.94:G.kol?.82:.86)+norm(r)*.06+(T.skill-1)*.3,.65,.98);
  R.fleet.forEach((n,c)=>{ for(let j=0;j<n;j++){ const ix=clamp(T.skill*(G.zor?1.03+.01*Math.min(G.q,12):G.kol?.84:.905)+norm(r)*.12,.5,1.35); let t=m.tc[c]*ix*90*util; if (r()<T.risk*(G.zor?.45:1)){ inc++; t-=(150e3+r()*350e3)*scale(c); }
    net+=t; idx+=ix; cl++; ov+=gcost(c)+175e3*scale(c); opex+=90*SHIPS[c].opex*1.07; const v=shipValue({cls:c,age,cond:82},m); val+=v; dep+=v*.012; } });
  const over=ov, intr=R.loan*.0725/4, profit=net-opex-over-intr-dep, eq0=R.cash+val+dep-R.loan;
  R.cash+=net-opex-over-intr-R.loan*AMORT; R.loan*=1-AMORT; if (R.cash<0){ R.loan+=(-R.cash+5e5)*1.05; R.cash=5e5; } if (R.loan>(val+R.cash)*.8) R.bust=G.q;
  R.rep=clamp(R.rep+(inc?-5*inc:1.5)+norm(r)*2+(T.skill-1)*8,20,98);
  const aer=[1.08,1.12,1.0,.88,1.18][i]+norm(r)*.04, k={profit,roe:profit/Math.max(1e6,eq0),eq:R.cash+val-R.loan,cash:R.cash,loan:R.loan,debt:R.loan/Math.max(1,R.cash+val),tceIx:cl?idx/cl:0,util,rep:R.rep,inc,aer,cii:ciiLetter(aer),liq:R.cash/Math.max(1,opex+intr+over)};
  if (r()<T.grow){ const own=SHIPS.filter(x=>R.fleet.some((n,c)=>n&&cat(c)===x.cat)).map(x=>x.id), c=pick(r,own), v=shipValue({cls:c,age:8,cond:85},m), dn=v*(1-T.lev); if (R.cash-dn>.1*dn+1e6&&cl<9){ R.cash-=dn; R.loan+=v-dn; R.fleet[c]++; } }
  if (G.sonsuz) rakipYenile(G,R,T,val);
  const score=points(k), h={k,score,fleet:R.fleet.reduce((a,b)=>a+b,0)}; R.hist.push(h); return h;
}
const myTotal = G => G.bust&&!G.sonsuz ? G.hist.reduce((a,x)=>a+x.score.sum,0)/G.rounds : total(G.hist);
const total = h => h.reduce((a,x)=>a+x.score.sum,0)/Math.max(1,h.length);
function standings(G){ return [{n:G.company,me:1,h:G.hist},...G.rivals.map(R=>({n:R.n,h:R.hist,sold:R.sold,bust:R.bust!=null}))].map(x=>{const l=x.h[x.h.length-1];return {n:x.n,me:x.me,sold:x.sold,bust:x.me?!!G.bust:x.bust,avg:x.me?myTotal(G):total(x.h),last:l,cum:x.h.reduce((a,y)=>a+y.k.profit,0)};}).sort((a,b)=>b.avg-a.avg); }

/* Tur eğitmen tarafından kapatılınca: süren seferi en emniyetli kararlarla bitir */
function autopilot(G){ if (!G.active) return; while (G.active.i<G.active.events.length) resolveEvent(G,0); hijAuto(G); finishVoyage(G); }
/* Takım modu: her çeyreğin özeti ortak sıralamaya gider */
const brief = h => ({ s:+h.score.sum.toFixed(2), p:Math.round(h.k.profit), t:+h.k.tceIx.toFixed(3), f:h.fleet, r:Math.round(h.k.rep) });
const karBrief = G => ({ e:karne(G).map(x=>({k:x.k,n:x.n,c:x.c,t:x.ex.t.slice(0,140),q:x.ex.q})), p:arti(G) });
function teamTable(teams, upto){
  return teams.map(({id,data})=>{ const l=(Array.isArray(data.sub)?data.sub:[]).slice(0,upto), sum=k=>l.reduce((a,x)=>a+(+x?.[k]||0),0), z=l[l.length-1]||{};
    return { id, n:String(data.n||"Team"), avg:upto?sum('s')/upto:0, cum:sum('p'), t:+z.t||0, f:+z.f||+data.f||0, bust:!!data.b, done:l.length }; }).sort((a,b)=>b.avg-a.avg||b.cum-a.cum);
}
