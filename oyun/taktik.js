// Oyunu canlı tutan küçük düzenler, yalnız tek kişilik oyunda çalışır: üç ekipten birini seçme ve eşleşen ekipler, çeyrek başına dönme,
// sıralamada bir üstteki rakip, en iyi oyunla yarış ve gelen tehlikenin önceden görünmesi. Sınıf ve lig oyunlarına dokunmaz.
const TKTE = { // merkez ofise kurulabilen ekipler: [ad, ne yapar, oyuna etkisi]
  yak:['Yakıt verim ekibi','Bütün gemiler seferde %4 daha az yakıt yakar.','Uzun rotalar ve hızlı seyir ucuzlar.'],
  hav:['Rota masası','Seferde karşınıza çıkan olaylarda kaza riski %20 azalır.','Fırtınalı ve riskli rotalara daha rahat girersiniz.'],
  tek:['Teknik ofis','Gemiler seferde yarı yarıya daha az yıpranır.','Yaşlı gemiyi daha uzun çalıştırırsınız.'],
  lim:['Liman operasyon ekibi','Yükleme ve boşaltma %10 hızlanır.','Kısa mesafeli, çok limanlı işler öne çıkar.'],
  kan:['Acente ağı','Liman masrafları %8 düşer.','Pahalı limanlara giden yükler de kazandırabilir.'],
  sur:['Sürastarya masası','Sürastarya geliriniz %30 artar.','Yavaş limanda beklemek daha az acıtır.'],
  kir:['Kiracı ilişkileri','Kiracıların sabrı bir tur uzar, çıkabilecekleri navlun %1,5 yükselir.','Pazarlığı uzatmak daha çok kazandırır.'],
  fin:['Finans ekibi','Genel kredinin yıllık faizi 0,6 puan düşer.','Borçla büyümek ucuzlar.'],
};
const TKTC = [ // eşleşen iki ekip: [a, b, ad, ek etki, etkiler]
  ['yak','hav','Akıllı seyir','Yakıt tasarrufu %8’e çıkar.',{yf:.92}], ['yak','tek','Temiz karina','Gemiler seferde hiç yıpranmaz.',{yp:0}],
  ['lim','kan','Saat gibi liman','Elleçleme %20 hızlanır, liman masrafları %14 düşer.',{hk:1.2,da:.86}], ['sur','kan','Eksiksiz tutanak','Sürastarya geliri %60 artar.',{dm:1.6}],
  ['kir','sur','Sözleşme ustaları','Kiracıların çıkabileceği navlun %3 yükselir.',{rz:1.03}], ['kir','fin','Güvenilir imza','Faiz indirimi 1,2 puana çıkar.',{fz:.012}],
  ['hav','tek','Sağlam filo','Kaza riskindeki azalma %40’a çıkar.',{ri:.6}], ['fin','lim','Yalın merkez','Genel yönetim gideri %15 düşer.',{ga:.85}] ];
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
function tktBox(){ const Y=G.yt; if (!Y?.o||sail||G.over||G.bust||G.crisis) return ''; return `<section class="ytb" aria-label="Yeni ekip"><h2>Merkez ofise bir ekip kurun</h2><p class="mut">Üçünden birini seçin, etkisi oyun sonuna kadar sürer. Öbür ikisi bir sonraki öneride gelmez. En çok ${TKTN} ekip kurulur, şu an ${Y.p.length} ekibiniz var.</p><div class="yt3">${Y.o.map(k=>`<button data-a="tkt" data-v="${k}"><b>${TKTE[k][0]}</b><span>${TKTE[k][1]}</span><small>${TKTE[k][2]}</small>${tktUyum(k)?'<em>Kurulu bir ekibinizle eşleşir</em>':''}</button>`).join('')}</div></section>`; }
// Şirket, Yönetim sayfasında: kurulu ekipler ve bulunan eşleşmeler. Bulunmayanlar boş görünür
function tktListe(){ if (!tktUy(G)||!acik('eks')) return ''; const P=tktP(G), B=tktOku(TKTL,[]), on=tktBul(G).map(c=>c[2]), id=c=>c[0]+c[1];
  return `<h3>Merkez ofis ekipleri</h3>${P.length?`<ul>${P.map(k=>`<li><b>${TKTE[k][0]}.</b> ${TKTE[k][1]}</li>`).join('')}</ul>`:'<p class="mut">Henüz ekip yok. Üçüncü çeyrekten başlayarak iki çeyrekte bir üç öneri gelir.</p>'}
  <p>Bulunan eşleşme: <b>${B.length} / ${TKTC.length}</b>. <span class="mut">Bazı iki ekip birlikte daha güçlü çalışır. Bulduklarınız sonraki oyunlarda da burada kalır.</span></p><div class="yte">${TKTC.map(c=>B.includes(id(c))?`<div class="${on.includes(c[2])?'on':''}"><b>${c[2]}</b><span>${TKTE[c[0]][0]} + ${TKTE[c[1]][0]}</span><small>${c[3]}</small></div>`:'<div class="yok"><b>?</b><span>Henüz bulunmadı</span></div>').join('')}</div>`; }

/* ---------- Batınca: ne kadar kalmıştı, çeyreğin başına dön ---------- */
const tktDonUy = G => tktUy(G)&&!G.hk&&!G.mis; // hikâyenin kendi bölüm başı kaydı vardır, görevler ise batmadan bitirilmelidir
// kasası açık vermeyen son çeyrek başı saklanır. Kriz çeyreğinin değil, ona yol açan çeyreğin başına dönülür
function tktSak(){ if (R||!G||!tktDonUy(G)||G.crisis||G.bust||G.over||G.active) return; tktYaz(TKTS,pack()); }
const tktSon = () => { if (R||!G||!tktDonUy(G)) return null; const g=tktOku(TKTS,null); return g&&g.seed===G.seed&&g.company===G.company&&g.rounds<=G.rounds&&g.q<=G.bust?.q&&g.hist.length<=G.hist.length?g:null; };
function tktBat(){ const b=G.bust, n=G.hist.length, son=tktSon(); let t='';
  if (b.ek>0){ const s=G.ships[0]||{cls:G.start[0]}, g=Math.ceil(b.ek/mk(G).tc[s.cls]); t=`<p>Kasada <b>${mln(b.ek)}</b> eksik kaldı. ${g<=400?`Bu, bir ${SHIPS[s.cls].name} gemisinin bugünkü piyasadan ${n0(g)} günlük kazancıdır.`:''}</p>`; }
  if (!G.sonsuz) t+=`<div class="ytk"><div class="bar"><i style="width:${n/G.rounds*100}%"></i></div><p class="mut">${G.rounds} çeyreğin ${n} tanesini kapattınız${n<G.rounds?`, ${G.rounds-n} çeyrek kalmıştı`:''}.</p></div>`;
  return t+(son?`<button class="pri" data-a="tkt-don" style="width:100%">${qName(son.q)} başına dön</button><p class="mut">Aynı piyasa, aynı yükler. Farklı bir karar deneyin. ${son.don?`Bu, ${son.don+1}. dönüşünüz olur. `:''}Geri dönülen oyun rekor sayılmaz.</p>`:''); }

/* ---------- Bir üstteki rakip ---------- */
const TKTK = [['fin','Finans',40],['com','Ticari başarı',25],['cus','Müşteri',15],['env','Emniyet ve çevre',20]];
function tktSira(){ if (R||!G.solo||G.bust||!G.hist.length) return ''; const st=standings(G).filter(x=>!x.sold&&!x.bust), i=st.findIndex(x=>x.me), ben=st[i], H=n=>n.me?G.hist:G.rivals.find(r=>r.n===n.n).hist, ort=(h,k)=>h.reduce((a,x)=>a+x.score[k],0)/h.length, fark=x=>n1(Math.max(.1,x));
  if (st.length<2) return ''; let g=''; if (G.hist.length>1){ const o=x=>total(H(x).slice(0,-1)), b0=o(ben), L=st.filter(x=>!x.me&&o(x)>b0&&x.avg<ben.avg).map(x=>esc(x.n)); if (L.length) g=`<p class="good"><b>${L.join(', ')} artık arkanızda.</b></p>`; }
  if (!i) return `<div class="note">${g}<b>Zirvedesiniz.</b><br>En yakın takipçiniz ${esc(st[1].n)}, ${fark(ben.avg-st[1].avg)} puan geride.</div>`;
  const u=st[i-1], K=TKTK.map(([k,n,m])=>({n,m,b:ort(G.hist,k),r:ort(H(u),k)})).sort((a,b)=>(b.r-b.b)-(a.r-a.b))[0];
  return `<div class="note">${g}<b>Önünüzdeki şirket: ${esc(u.n)}</b><br>Aranızda ortalama ${fark(u.avg-ben.avg)} puan var.${K.r-K.b>.5?` En büyük fark ${K.n} başlığında: siz ${n0(K.b)}, onlar ${n0(K.r)} (en çok ${K.m}).`:''}</div>`; }

/* ---------- En iyi oyununuzla yarış ---------- */
const tktAn = G => [G.scen||'',G.sonsuz?0:G.rounds,G.expert?1:G.zor?3:G.ez||G.kol?2:0].join('|'), tktIzUy = G => tktUy(G)&&!G.hk&&!G.mis;
// oyun bitince çeyrek çeyrek toplam kâr saklanır. Aynı süre ve seviyedeki en kârlı oyun kalır, süresiz oyunda en uzun süren
function tktIzYaz(G){ if (R||!tktIzUy(G)||G.don||!G.hist.length||!(G.bust||G.over)||G.bust&&!G.sonsuz) return; const D=tktOku(TKTI,{}), k=tktAn(G), o=D[k]; let t=0; const h=G.hist.map(x=>Math.round(t+=x.k.profit)); if (o&&(G.sonsuz?o.h.length>h.length||o.h.length===h.length&&o.h.at(-1)>=t:o.h.at(-1)>=t)) return;
  D[k]={n:G.company,h}; tktYaz(TKTI,D); G.izy=1; }
function tktIz(){ if (R||!tktIzUy(G)||!G.hist.length) return ''; if (G.izy) return '<div class="note"><b>Bu seviyedeki en iyi oyununuz bu.</b><br>Bir dahaki sefere bununla yarışacaksınız.</div>'; const o=tktOku(TKTI,{})[tktAn(G)]; if (!o?.h?.length) return '';
  let t=0; const B=G.hist.map(x=>t+=x.k.profit), n=B.length, e=o.h[Math.min(n,o.h.length)-1], d=t-e, N=Math.max(n,G.sonsuz?Math.min(o.h.length,n+8):o.h.length), E=o.h.slice(0,N), V=[0,...B,...E], hi=Math.max(...V), lo=Math.min(...V), W=460, X=i=>N<2?W/2:10+(W-20)*i/(N-1), Y=v=>10+(hi-v)/((hi-lo)||1)*80, P=L=>L.map((v,i)=>X(i)+','+Y(v)).join(' ');
  return `<h3>En iyi oyununuzla yarış</h3><p>${d>=0?`En iyi oyununuzun aynı çeyreğine göre <b class="good">${mln(d)} öndesiniz</b>.`:`En iyi oyununuzun aynı çeyreğine göre <b class="bad">${mln(-d)} geridesiniz</b>.`} <span class="mut">Toplam kâr, ${esc(o.n)} ile.</span></p><svg class="trn ytz" viewBox="0 0 ${W} 100" role="img" aria-label="Toplam kâr: bu oyun ve en iyi oyununuz"><line x1="0" x2="${W}" y1="${Y(0)}" y2="${Y(0)}"/><polyline class="iz" points="${P(E)}"/><polyline points="${P(B)}"/><circle cx="${X(n-1)}" cy="${Y(t)}" r="5"/></svg><p class="mut">Düz çizgi bu oyun, kesik çizgi en iyi oyununuz.</p>`; }

/* ---------- Tehlikeyi önceden göster ---------- */
// nakit kaç günlük sabit gideri karşılıyor: son çeyreğin gemi, yönetim, faiz ve taksit giderinden
const tktGun = G => { const L=G.hist.at(-1)?.L; if (!L) return null; const g=(L.opex+L.idleCost+L.crew+L.wx+L.ga+L.hire+L.ins+L.intr-(L.sharkInt||0)+(L.amort||0))/DAYQ; return g>0?G.cash/g:null; };
function tktUyar(){ if (R||!tktUy(G)||sail||G.over||G.bust||G.crisis) return ''; const L=[], d=tktGun(G);
  if (d!=null&&d<45) L.push(['Kasa daralıyor',`Kasadaki para ${n0(Math.max(0,d))} günlük sabit gideri karşılar. Boş gemi bırakmayın, büyük harcamayı erteleyin ya da banka limitinizi şimdiden kontrol edin.`]);
  if (G.sonsuz&&!G.hk){ const h=dalga(G.seed,G.q+2)[G.q+1]?.h; if (h) L.push(h===DLC?['Piyasada kıpırdanma var','Brokerlar gelecek çeyrek için yük sormaya başladı. Kiralar yükselebilir, gemilerinizi uzun süre bağlamadan önce düşünün.']:['Piyasada huzursuzluk var','Kiracılar yeni bağlantıları erteliyor. Gelecek çeyrek kiralar sert düşebilir. Uzun süreli kira ve nakit tamponu şimdi işe yarar.']); }
  return L.map(([t,x])=>`<div class="note ytu"><b>${t}</b><br>${x}</div>`).join(''); }

const TKTA = {
  tkt(k){ const b=tktSec(G,k); if (!b) return; const B=tktOku(TKTL,[]), y=b.filter(c=>!B.includes(c[0]+c[1])); if (y.length) tktYaz(TKTL,[...B,...y.map(c=>c[0]+c[1])]); save(); Ses.ui(1); toast(b.length?`Eşleşme: ${b.map(c=>`${c[2]}. ${c[3]}`).join(' ')}`:`${TKTE[k][0]} kuruldu`); render(true); },
  'tkt-don'(){ const g=migrate(tktSon()); if (!g) return; g.don=(g.don||0)+1; delete g.srk; G=g; begin(); tktSak(); toast(`${qName(G.q)} başındasınız`); },
};
