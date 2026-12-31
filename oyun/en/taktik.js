// Oyunu canlı tutan küçük düzenler, yalnız tek kişilik oyunda çalışır: üç ekipten birini seçme ve eşleşen ekipler, çeyrek başına dönme,
// sıralamada bir üstteki rakip, en iyi oyunla yarış ve gelen tehlikenin önceden görünmesi. Sınıf ve lig oyunlarına dokunmaz.
const TKTE = { // merkez ofise kurulabilen ekipler: [ad, ne yapar, oyuna etkisi]
  yak:["Fuel efficiency team","Every ship burns 4% less fuel at sea.","Long routes and faster steaming get cheaper."],
  hav:["Routing desk","Accident risk in voyage events falls by 20%.","Stormy and risky routes become easier to take on."],
  tek:["Technical office","Ships wear half as much on voyages.","You can keep an old ship trading for longer."],
  lim:["Port operations team","Loading and discharging are 10% faster.","Short trades with many port calls become more attractive."],
  kan:["Agency network","Port costs fall by 8%.","Cargoes to expensive ports can pay off too."],
  sur:["Demurrage desk","Your demurrage income rises by 30%.","Waiting in a slow port hurts less."],
  kir:["Charterer relations","Charterers stay patient for one more round and their top freight rises by 1.5%.","Longer negotiations pay better."],
  fin:["Finance team","Annual interest on the general loan falls by 0.6 points.","Growing with debt gets cheaper."],
};
const TKTC = [ // eşleşen iki ekip: [a, b, ad, ek etki, etkiler]
  ['yak','hav',"Smart steaming","Fuel savings rise to 8%.",{yf:.92}], ['yak','tek',"Clean hull","Ships do not wear at all on voyages.",{yp:0}],
  ['lim','kan',"Clockwork ports","Cargo handling is 20% faster and port costs fall by 14%.",{hk:1.2,da:.86}], ['sur','kan',"Complete records","Demurrage income rises by 60%.",{dm:1.6}],
  ['kir','sur',"Contract masters","The charterers’ top freight rises by 3%.",{rz:1.03}], ['kir','fin',"Trusted signature","The interest discount rises to 1.2 points.",{fz:.012}],
  ['hav','tek',"Sound fleet","The cut in accident risk rises to 40%.",{ri:.6}], ['fin','lim',"Lean head office","General administration costs fall by 15%.",{ga:.85}] ];
const TKTB = { yak:{yf:.96}, hav:{ri:.8}, tek:{yp:.5}, lim:{hk:1.1}, kan:{da:.92}, sur:{dm:1.3}, kir:{rz:1.015}, fin:{fz:.006} };
const TKTN = 4, TKTL = 'navlun-esles', TKTS = 'navlun-son', TKTI = 'navlun-iz'; // en çok ekip sayısı; bulunan eşleşmeler, çeyrek başı kaydı ve en iyi oyunun tarayıcıdaki yeri
const tktUy = G => !!G.solo&&!G.lig&&!G.ilk, tktP = G => G.yt?.p||[], tktBul = G => TKTC.filter(c=>tktP(G).includes(c[0])&&tktP(G).includes(c[1]));
// sahip olunan ekiplerin toplam etkisi
const tktEt = G => Object.assign({},...tktP(G).map(k=>TKTB[k]),...tktBul(G).map(c=>c[4]));
// piyasa kaydına yazılır, böylece sefer hesabı ve süren seferler aynı etkiyi kullanır
function tktSync(G){ const m=mk(G); if (tktP(G).length) m.yt=tktEt(G); else delete m.yt; }
// iki çeyrekte bir üç ekip önerilir. Seçilmeyen öneri bekler, yenisiyle değişmez
function tktTur(G){ if (!tktUy(G)||G.over||G.bust||G.q<2||kapali(G,'eks',2)) return; const Y=G.yt??={p:[],q:-1}; if (Y.o||Y.p.length>=TKTN||Y.q>=0&&G.q-Y.q<2) return;
  const r=rng(G.seed,'ekip',G.q,Y.p.length), L=Object.keys(TKTE).filter(k=>!Y.p.includes(k)&&!(Y.g||[]).includes(k)), H=L.length>=3?L:Object.keys(TKTE).filter(k=>!Y.p.includes(k)); Y.o=[]; while (Y.o.length<3) Y.o.push(H.splice(Math.floor(r()*H.length),1)[0]); Y.q=G.q; }
function tktSec(G,k){ const Y=G.yt; if (!Y?.o?.includes(k)) return null; Y.p.push(k); Y.g=Y.o.filter(x=>x!==k); delete Y.o; ownSync(G); return tktBul(G).filter(c=>c[0]===k||c[1]===k); }
const tktOku = (k,d) => { try{ return JSON.parse(localStorage.getItem(k))??d; }catch(e){ return d; } }, tktYaz = (k,v) => { try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} };
const tktUyum = k => TKTC.some(c=>c[0]===k&&tktP(G).includes(c[1])||c[1]===k&&tktP(G).includes(c[0]));
function tktBox(){ const Y=G.yt; if (!Y?.o||sail||G.over||G.bust||G.crisis) return ''; return `<section class="ytb" aria-label="New team"><h2>Set up a team at head office</h2><p class="mut">Pick one of the three; its effect lasts until the end of the game. The other two will not be in the next offer. You can have up to ${TKTN} teams and now have ${Y.p.length}.</p><div class="yt3">${Y.o.map(k=>`<button data-a="tkt" data-v="${k}"><b>${TKTE[k][0]}</b><span>${TKTE[k][1]}</span><small>${TKTE[k][2]}</small>${tktUyum(k)?"<em>Pairs with a team you already have</em>":''}</button>`).join('')}</div></section>`; }
// Şirket, Yönetim sayfasında: kurulu ekipler ve bulunan eşleşmeler. Bulunmayanlar boş görünür
function tktListe(){ if (!tktUy(G)||!acik('eks')) return ''; const P=tktP(G), B=tktOku(TKTL,[]), on=tktBul(G).map(c=>c[2]), id=c=>c[0]+c[1];
  return `<h3>Head office teams</h3>${P.length?`<ul>${P.map(k=>`<li><b>${TKTE[k][0]}.</b> ${TKTE[k][1]}</li>`).join('')}</ul>`:"<p class=\"mut\">No teams yet. From the third quarter on, you get three offers every two quarters.</p>"}
  <p>Pairs found: <b>${B.length} / ${TKTC.length}</b>. <span class="mut">Some pairs of teams work better together. The ones you find stay here in later games too.</span></p><div class="yte">${TKTC.map(c=>B.includes(id(c))?`<div class="${on.includes(c[2])?'on':''}"><b>${c[2]}</b><span>${TKTE[c[0]][0]} + ${TKTE[c[1]][0]}</span><small>${c[3]}</small></div>`:"<div class=\"yok\"><b>?</b><span>Not found yet</span></div>").join('')}</div>`; }

/* ---------- Batınca: ne kadar kalmıştı, çeyreğin başına dön ---------- */
const tktDonUy = G => tktUy(G)&&!G.hk&&!G.mis; // hikâyenin kendi bölüm başı kaydı vardır, görevler ise batmadan bitirilmelidir
// kasası açık vermeyen son çeyrek başı saklanır. Kriz çeyreğinin değil, ona yol açan çeyreğin başına dönülür
function tktSak(){ if (R||!G||!tktDonUy(G)||G.crisis||G.bust||G.over||G.active) return; tktYaz(TKTS,pack()); }
const tktSon = () => { if (R||!G||!tktDonUy(G)) return null; const g=tktOku(TKTS,null); return g&&g.seed===G.seed&&g.company===G.company&&g.rounds<=G.rounds&&g.q<=G.bust?.q&&g.hist.length<=G.hist.length?g:null; };
function tktBat(){ const b=G.bust, n=G.hist.length, son=tktSon(); let t='';
  if (b.ek>0){ const s=G.ships[0]||{cls:G.start[0]}, g=Math.ceil(b.ek/mk(G).tc[s.cls]); t=`<p>The company was <b>${mln(b.ek)}</b> short of cash. ${g<=400?`That is ${n0(g)} days of earnings for one ${SHIPS[s.cls].name} ship at today’s market.`:''}</p>`; }
  if (!G.sonsuz) t+=`<div class="ytk"><div class="bar"><i style="width:${n/G.rounds*100}%"></i></div><p class="mut">You closed ${n} of ${G.rounds} quarters${n<G.rounds?`, with ${G.rounds-n} to go`:''}.</p></div>`;
  return t+(son?`<button class="pri" data-a="tkt-don" style="width:100%">Go back to the start of ${qName(son.q)}</button><p class="mut">Same market, same cargoes. Try a different decision. ${son.don?`This would be rewind number ${son.don+1}. `:''}A game you rewind does not count as a record.</p>`:''); }

/* ---------- Bir üstteki rakip ---------- */
const TKTK = [['fin',"Finance",40],['com',"Commercial success",25],['cus',"Customers",15],['env',"Safety and environment",20]];
function tktSira(){ if (R||!G.solo||G.bust||!G.hist.length) return ''; const st=standings(G).filter(x=>!x.sold&&!x.bust), i=st.findIndex(x=>x.me), ben=st[i], H=n=>n.me?G.hist:G.rivals.find(r=>r.n===n.n).hist, ort=(h,k)=>h.reduce((a,x)=>a+x.score[k],0)/h.length, fark=x=>n1(Math.max(.1,x));
  if (st.length<2) return ''; let g=''; if (G.hist.length>1){ const o=x=>total(H(x).slice(0,-1)), b0=o(ben), L=st.filter(x=>!x.me&&o(x)>b0&&x.avg<ben.avg).map(x=>esc(x.n)); if (L.length) g=`<p class="good"><b>${L.join(', ')} now behind you.</b></p>`; }
  if (!i) return `<div class="note">${g}<b>You are in the lead.</b><br>Your closest rival is ${esc(st[1].n)}, ${fark(ben.avg-st[1].avg)} points behind.</div>`;
  const u=st[i-1], K=TKTK.map(([k,n,m])=>({n,m,b:ort(G.hist,k),r:ort(H(u),k)})).sort((a,b)=>(b.r-b.b)-(a.r-a.b))[0];
  return `<div class="note">${g}<b>The company ahead of you: ${esc(u.n)}</b><br>The gap is ${fark(u.avg-ben.avg)} points on average.${K.r-K.b>.5?` The biggest difference is in ${K.n}: you ${n0(K.b)}, they ${n0(K.r)} (out of ${K.m}).`:''}</div>`; }

/* ---------- En iyi oyununuzla yarış ---------- */
const tktAn = G => [G.scen||'',G.sonsuz?0:G.rounds,G.expert?1:G.zor?3:G.ez||G.kol?2:0].join('|'), tktIzUy = G => tktUy(G)&&!G.hk&&!G.mis;
// oyun bitince çeyrek çeyrek toplam kâr saklanır. Aynı süre ve seviyedeki en kârlı oyun kalır, süresiz oyunda en uzun süren
function tktIzYaz(G){ if (R||!tktIzUy(G)||G.don||!G.hist.length||!(G.bust||G.over)||G.bust&&!G.sonsuz) return; const D=tktOku(TKTI,{}), k=tktAn(G), o=D[k]; let t=0; const h=G.hist.map(x=>Math.round(t+=x.k.profit)); if (o&&(G.sonsuz?o.h.length>h.length||o.h.length===h.length&&o.h.at(-1)>=t:o.h.at(-1)>=t)) return;
  D[k]={n:G.company,h}; tktYaz(TKTI,D); G.izy=1; }
function tktIz(){ if (R||!tktIzUy(G)||!G.hist.length) return ''; if (G.izy) return "<div class=\"note\"><b>This is your best game at this level.</b><br>Next time you will race against it.</div>"; const o=tktOku(TKTI,{})[tktAn(G)]; if (!o?.h?.length) return '';
  let t=0; const B=G.hist.map(x=>t+=x.k.profit), n=B.length, e=o.h[Math.min(n,o.h.length)-1], d=t-e, N=Math.max(n,G.sonsuz?Math.min(o.h.length,n+8):o.h.length), E=o.h.slice(0,N), V=[0,...B,...E], hi=Math.max(...V), lo=Math.min(...V), W=460, X=i=>N<2?W/2:10+(W-20)*i/(N-1), Y=v=>10+(hi-v)/((hi-lo)||1)*80, P=L=>L.map((v,i)=>X(i)+','+Y(v)).join(' ');
  return `<h3>Race your best game</h3><p>${d>=0?`Compared with the same quarter of your best game, you are <b class="good">${mln(d)} ahead</b>.`:`Compared with the same quarter of your best game, you are <b class="bad">${mln(-d)} behind</b>.`} <span class="mut">Total profit, with ${esc(o.n)}.</span></p><svg class="trn ytz" viewBox="0 0 ${W} 100" role="img" aria-label="Total profit: this game and your best game"><line x1="0" x2="${W}" y1="${Y(0)}" y2="${Y(0)}"/><polyline class="iz" points="${P(E)}"/><polyline points="${P(B)}"/><circle cx="${X(n-1)}" cy="${Y(t)}" r="5"/></svg><p class="mut">The solid line is this game, the dashed line is your best game.</p>`; }

/* ---------- Tehlikeyi önceden göster ---------- */
// nakit kaç günlük sabit gideri karşılıyor: son çeyreğin gemi, yönetim, faiz ve taksit giderinden
const tktGun = G => { const L=G.hist.at(-1)?.L; if (!L) return null; const g=(L.opex+L.idleCost+L.crew+L.wx+L.ga+L.hire+L.ins+L.intr-(L.sharkInt||0)+(L.amort||0))/DAYQ; return g>0?G.cash/g:null; };
function tktUyar(){ if (R||!tktUy(G)||sail||G.over||G.bust||G.crisis) return ''; const L=[], d=tktGun(G);
  if (d!=null&&d<45) L.push(["Cash is running low",`Your cash covers ${n0(Math.max(0,d))} days of fixed costs. Leave no ship idle, postpone big spending or check your bank limit now.`]);
  if (G.sonsuz&&!G.hk){ const h=dalga(G.seed,G.q+2)[G.q+1]?.h; if (h) L.push(h===DLC?["The market is stirring","Brokers have started asking about cargoes for next quarter. Rates may rise, so think before you tie your ships up for long."]:["The market is uneasy","Charterers are putting off new fixtures. Rates may fall sharply next quarter. A longer charter and a cash buffer help now."]); }
  return L.map(([t,x])=>`<div class="note ytu"><b>${t}</b><br>${x}</div>`).join(''); }

const TKTA = {
  tkt(k){ const b=tktSec(G,k); if (!b) return; const B=tktOku(TKTL,[]), y=b.filter(c=>!B.includes(c[0]+c[1])); if (y.length) tktYaz(TKTL,[...B,...y.map(c=>c[0]+c[1])]); save(); Ses.ui(1); toast(b.length?`Pair found: ${b.map(c=>`${c[2]}. ${c[3]}`).join(' ')}`:`${TKTE[k][0]} set up`); render(true); },
  'tkt-don'(){ const g=migrate(tktSon()); if (!g) return; g.don=(g.don||0)+1; delete g.srk; G=g; begin(); tktSak(); toast(`You are back at the start of ${qName(G.q)}`); },
};
