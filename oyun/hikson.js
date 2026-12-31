// Hikâyenin son perdesi: Korkut Bey'le hesaplaşma. Üç bölümde üç karar verilir, hikâye bu kararlara göre üç sondan biriyle biter.
// Kararların yönü: sert (karşı dur), dost (el uzat), aile (kendi ekibine güven). İkinci dosyada olmayan işler hikaye.js içindedir.
const HKYK = 'navlun-hikaye-k', HKYS = 'navlun-hikaye-son', HKI = 10; // final öncesi kayıt, görülen sonlar, son perdenin ilk bölümü
const hkSen = G => clamp(Math.round(equity(G)*.04/5e4)*5e4,3e5,8e5), hkMor = (G,d) => { for (const s of G.ships) s.mor=clamp((s.mor??70)+d,0,100); }, hkRep = (G,d) => { G.rep=clamp(G.rep+d,5,100); };
const hkYon = (G,y) => [HKI,HKI+1].filter(i=>G.hk.k?.[i]===y).length;
const hkFilo = G => { const s=newShip(5,'MV Zeytin',8,G.ships[0].port,G.q*DAYQ+12); s.price=Math.round(shipValue(s,mk(G))*.7/1e5)*1e5; return s; };
// Karar: k yön, b düğme, a açıklama, c bedel, y [konuşan, yüz, söz], f etki, no engel. on: karardan önce bitmesi gereken hedef sırası
const HKK = {
  [HKI]:{ t:'Senet için ne yapacaksınız?', o:[
    { k:'sert', b:'Nermin Hanım’a incelet', a:()=>`Avukatlık ücreti ${usd(12e4)}. Senet geçersizse Korkut Bey eli boş döner, ama bunu unutmaz.`, c:()=>12e4, y:['nermin','iyi','İmza gerçek, tarih değil. O gün dayınız Cebelitarık’ta denizdeydi, masada değil. Korkut Bey dosyasını sessizce geri aldı.'] },
    { k:'dost', b:'Senedi öde', a:G=>`${usd(hkSen(G))} tutar. Dayınızın imzasına sahip çıkarsınız, Korkut Bey bunu hiç beklemiyor.`, c:hkSen, y:['korkut','saskin','Ödediniz mi? Pazarlık bile etmeden mi? Dayınız da böyleydi. Bu çay benden olsun.'], f:G=>hkRep(G,2) },
    { k:'aile', b:'Kaptan Cemal’e sor', a:()=>'Para gitmez, mürettebatın morali yükselir. Ama Cemal’in anlattıkları kahvelere yayılır, itibarınız 2 puan düşer.', y:['cemal','dusun','O senedi parayla değil, üç kasa karpuzla kapattık. Makbuzu hâlâ seyir defterinin arasında. Korkut Bey karpuzu çok severdi.'], f:G=>{ hkMor(G,8); hkRep(G,-2); } } ] },
  [HKI+1]:{ t:'Fiyat savaşına nasıl karşılık vereceksiniz?', o:[
    { k:'sert', b:'Siz de fiyat kırın', a:()=>'Navlun bu çeyrek biraz daha düşer. Korkut Bey yorulunca dört çeyrek boyunca %5 yüksek kalır.', y:['korkut','uzgun','Muhasebecim istifa etti. Giderken hesap makinesini de götürdü. Tamam, fiyat kırmayı bıraktım.'], f:G=>{ G.hk.nv=[{f:.9,a:G.q,b:G.q},{f:1.05,a:G.q+1,b:G.q+4}]; } },
    { k:'dost', b:'Arızalı gemisine yardım et', a:()=>`Korkut Bey’in bir gemisi Biskay Körfezi’nde makinesiz kaldı. Römorkör ve yedek parça ${usd(15e4)} tutar.`, c:()=>15e4, y:['korkut','saskin','Ben size fiyat kırdım, siz bana römorkör yolladınız. Bu ticarete sığmaz. İndirimi kaldırdım, teşekkürü sonra ederim.'], f:G=>{ G.hk.nv=[]; hkRep(G,2); } },
    { k:'aile', b:'Müşteriye ve ekibe yatırım yap', a:()=>`${usd(2e5)} harcarsınız. İtibarınız 4 puan, moral 8 puan artar, müşterilerin çoğu sizde kalır.`, c:()=>2e5, y:['ece','iyi','Kiracılar anketi doldurdu! “En ucuz değiller ama yük kuru geliyor” yazmışlar. Bunu duvara asıyorum.'], f:G=>{ G.hk.nv=[{f:.98,a:G.q,b:G.q+2}]; hkRep(G,4); hkMor(G,8); } } ] },
  [HKI+2]:{ t:'Korkut Bey masada. Son sözünüz ne?', on:0, o:[
    { k:'dev', b:'Filosunu devral', a:G=>{ const p=hkFilo(G).price; return `${usd(p*.15)} peşin ödersiniz, kalanı kredi olur. MV Zeytin filonuza katılır, Korkut Bey denizden çekilir.`; }, c:G=>hkFilo(G).price*.15, no:G=>hkYon(G,'sert')?G.ships.length>=8?'Filonuzda yer yok.':'':'Önceki iki karardan birinde Korkut Bey’e karşı durmuş olmanız gerekir.', f:G=>{ const s=hkFilo(G), p=s.price; delete s.price; s.book=p; G.loan+=p*.85; G.ships.push(s); hkRep(G,3); return 1; } },
    { k:'ort', b:'Ortaklık kur', a:()=>`Kasaya ${usd(15e5)} girer. İki şirket limanlarda aynı ofisi kullanır, itibarınız 5 puan artar.`, no:G=>hkYon(G,'dost')?'':'Önceki iki karardan birinde Korkut Bey’e el uzatmış olmanız gerekir.', f:G=>{ G.cash+=15e5; G.qx.gain=(G.qx.gain||0)+15e5; hkRep(G,5); } },
    { k:'bag', b:'Kendi yolunda kal', a:()=>'Filosuna da ortaklığına da hayır dersiniz. İtibarınız 8 puan, mürettebatın morali 12 puan artar.', f:G=>{ hkRep(G,8); hkMor(G,12); } } ] },
};
HKB[HKI-1].p=1e6;
HKB.push(
  { n:'Eski senet', w:'korkut', m:'iyi', s:'Üç gemi, öyle mi? Tebrik ederim. Dayınız bana bir senet imzalamıştı, teminatı da o eski kosterdi. Çayımı bitirene kadar düşünebilirsiniz.', b:'Bu iş burada kapandı sanmayın. Ben bir çayı üç bardakta içerim.', ac:'Korkut Bey’le hesaplaşma başlıyor. Vereceğiniz üç karar hikâyenin sonunu belirler.', h:[['Senet için kararınızı verin',1,G=>G.hk.k?.[HKI]?1:0],['İki sefer tamamlayın',2,(G,z)=>hkSef(G).length-z.n]], p:1e6 },
  { n:'Fiyat savaşı', w:'korkut', m:'kizgin', s:'Bugünden sonra her yükte sizden ucuzum. Kiracılar sizi özler, ama uzaktan özler.', b:'Tamam, itiraf ediyorum. Sizinle uğraşmak, sizinle rakip olmaktan daha pahalı.', ac:'Korkut Bey navlun kırıyor. Karşılık verene kadar bütün yüklerde navlun %6 düşük.', h:[['Fiyat savaşı için kararınızı verin',1,G=>G.hk.k?.[HKI+1]?1:0],['Bir çeyreği faaliyet kârıyla kapatın',1,(G,z)=>G.hist.filter(h=>h.q>=z.q&&h.L.ebitda>0).length]], p:1e6 },
  { n:'Hesaplaşma', w:'cemal', m:'dusun', s:'Dayınızın mektubunu seyir defterinin kapağında buldum. “Korkut’la aynı ranzada başladık” yazmış. Adam şimdi borç içinde, filosunu satıyor.', b:'Dayınız bu günü görse iki çay söylerdi. Biri Korkut Bey’e.', ac:'Üç seferi bitirince Korkut Bey masaya oturur ve son kararı siz verirsiniz.', h:[['Üç sefer tamamlayın',3,(G,z)=>hkSef(G).length-z.n],['Son kararınızı verin',1,G=>G.hk.k?.[HKI+2]?1:0]], p:0 } );
// n: ad, w ve m: konuşan, t: söz
const HKF = {
  dev:{ n:'Masanın başı', w:'korkut', m:'uzgun', t:'Masa artık sizin. Zeytin tabağını da bıraktım. İçinde bir tane kaldı, ona dokunmayın, hatırası büyük.', e:'Korkut Bey sahilde küçük bir çay bahçesi açtı. MV Zeytin limana her girdiğinde ayağa kalkıp selam veriyor.' },
  ort:{ n:'İki imza', w:'korkut', m:'iyi', t:'Tabelaya iki isim yazdırdım, sizinki üstte. Dayınızla bunu otuz yıl önce yapmalıydık.', e:'Aynı masada iki koltuk var. Hâlâ her sabah kavga ediyorsunuz, ama artık aynı bilanço için.' },
  bag:{ n:'Dayının rotası', w:'cemal', m:'iyi', t:'Dayınız da böyle derdi: “Filo küçük olsun, dümen bizde olsun.” Demiri alıyorum, rota sizin.', e:'Şirketin kapısında hâlâ dayınızın tabelası asılı. Kaptan Cemal onu her pazar parlatıyor.' },
};
const HKE = { [HKI]:{ sert:'Tarihi yanlış senet, Nermin Hanım’ın bürosunda çerçevede duruyor.', dost:'Ödediğiniz senedi Korkut Bey cüzdanında, dayınızın fotoğrafının yanında taşıyor.', aile:'Karpuz makbuzu artık kaptan köşkünde asılı.' },
  [HKI+1]:{ sert:'Fiyat savaşınız denizcilik okullarında ders olarak anlatılıyor.', dost:'Biskay’a yolladığınız römorkörün kaptanı her bayram ikinizi de arıyor.', aile:'Müşterileriniz fiyat kıran kimseye dönüp bakmıyor.' } };
const hkGor = () => { try{ return JSON.parse(localStorage.getItem(HKYS))||[]; }catch(e){ return []; } };
// Karar kutusu: önce seçenekler, seçimden sonra konuşan karakterin yanıtı
function hkKarar(){ const h=G.hk, K=HKK[h.b]; if (!K) return ''; const s=h.k?.[h.b];
  if (s){ const o=K.o.find(x=>x.k===s); return `<p class="mut">Kararınız: <b>${o.b}</b></p>${o.y?hkYuz(...o.y):''}`; }
  if (K.on!=null&&!hkSay()[K.on].ok) return '';
  return `<p><b>${K.t}</b></p>${K.o.map(o=>{ const no=o.no?.(G)||'', c=o.c?.(G)||0; return `<button class="opt" data-a="hk-k" data-v="${o.k}" ${no||G.cash<c||G.active?'disabled':''}><b>${o.b}</b><small>${no||o.a(G)}${!no&&G.cash<c?' Kasanızda yeterli para yok.':''}</small></button>`; }).join('')}`; }
function hkKSec(k){ const h=G.hk, K=HKK[h.b], o=K?.o.find(x=>x.k===k); if (!o||h.k?.[h.b]||K.on!=null&&!hkSay()[K.on].ok||o.no?.(G)||G.active) return 0; const c=o.c?.(G)||0; if (G.cash<c) return 0;
  G.cash-=c; if (c&&k!=='dev') G.qx.maint=(G.qx.maint||0)+c; o.f?.(G); (h.k??={})[h.b]=k; G._c=null;
  if (h.b===HKI+2){ h.f=k; AraFilm.sirada(); try{ localStorage.setItem(HKYS,JSON.stringify([...new Set([...hkGor(),k])])); }catch(e){} } return 1; }
// Bölüme girerken: son perdenin başı ayrıca saklanır, fiyat savaşı başlar
function hkGir(){ const h=G.hk; if (h.b===HKI+1) h.nv=[{f:.94,a:G.q,b:G.q+7}]; G._c=null; if (h.b===HKI) try{ localStorage.setItem(HKYK,JSON.stringify(pack())); }catch(e){} }
// On bölümlük eski kayıt: hikâye kaldığı yerden yeni bölümlerle sürer
function hkEski(g){ const h=g.hk; if (h.son&&!h.f){ delete h.son; delete h.gor; delete h.bit; h.b=HKI; h.z=hkBaz(g); } return g; }
function hkSon(){ const h=G.hk, F=HKF[h.f], S=hkSef(G), L=hkGor(); return `<section class="ilk hkb" aria-label="Hikâye"><p class="good"><b>Hikâye tamamlandı</b></p><h2>${F.n}</h2>${hkYuz(F.w,F.m,F.t)}<p>${F.e} ${[HKI,HKI+1].map(i=>HKE[i][h.k?.[i]]||'').join(' ')}</p>
  <div class="hero"><div><span>Süre</span><div class="big">${srSure(Math.max(1,h.q.at(-1)))}</div></div><div><span>Sefer</span><div class="big">${S.length}</div></div><div><span>Öz sermaye</span><div class="big">${mln(equity(G))}</div></div></div>
  <h3>Hikâyenin sonları</h3><ul class="hkh">${Object.entries(HKF).map(([k,x])=>`<li class="${k===h.f?'good':''}"><span>${L.includes(k)?'✓':'○'}</span><span class="g">${L.includes(k)?x.n:'Henüz görmediğiniz bir son'}</span></li>`).join('')}</ul>
  <button class="pri" data-a="hk-dev" style="width:100%">Şirketimle devam et</button>${hkVar(HKYK)?'<button data-a="hk-yk" style="width:100%;margin-top:8px">Başka bir son için Korkut Bey’e dön</button>':''}</section>`; }

/* ---------- Kaptan Cemal'in ipuçları ---------- */
// Zarar eden ya da listedeki en iyi işin çok gerisinde kalan yükte, tam hesap ekranında söz alır
let hkIk='', hkIv=null;
function hkEnIyi(s,m){ const k=[G.seed,G.q,s.id,s.avail,s.port].join(); if (k!==hkIk){ hkIk=k; hkIv=cargoesFor(G,s).filter(c=>!c.coa&&!fits(s,c)).map(c=>({c,x:calc(s,c,c.open,defOpt(s),m)})).filter(z=>!z.x.late&&!z.x.blocked).sort((a,b)=>b.x.tce-a.x.tce); } return hkIv.find(z=>G.nego[z.c.id]?.st!=='lost'&&!G.taken[z.c.id]); }
function hkIpucu(s,c,x,m){ if (!G.hk||G.hk.son||G.hk.b>=HKI||c.coa||s.avail>=qEnd(G)) return ''; const op=cls(s).opex, E=hkEnIyi(s,m), zar=x.tce<op; if (!zar&&!(E&&E.c.id!==c.id&&E.x.tce>x.tce*1.4)) return '';
  const yol=E&&E.c.id!==c.id&&E.x.tce>Math.max(op,x.tce*1.1), g=E&&`${CARGOS[E.c.cg].n}, ${PORT[E.c.load].name} – ${PORT[E.c.disch].name}`;
  return `<div class="note hki" aria-label="Kaptan Cemal’in ipucu">${hkYuz('cemal',zar?'kizgin':'dusun',zar?`Bu iş günde ${usd(x.tce)} bırakıyor, gemi günde ${usd(op)} yiyor. Ben bu hesapla çay bile demlemem.`:`Bu iş günde ${usd(x.tce)} bırakıyor. Fena değil, ama listede bundan iyisi var.`)}${yol?`<p>Kaptanın önerisi: <b>${g}</b>. Günde ${usd(E.x.tce)} bırakır.</p><button data-a="cargo" data-v="${E.c.id}" style="width:100%">Kaptanın önerdiği yüke bak</button>`:zar?'<p>Listede giderini çıkaran daha iyi bir iş yok. Navlunu yükseltin ya da gemiyi kiraya verin.</p>':''}</div>`; }
// Art arda iki zararlı seferden sonra bölüm kutusunda görünür
const hkZarar = () => { const S=hkSef(G).slice(-2); return G.hk.b<HKI&&S.length===2&&S.every(v=>v.act.net<v.act.opex); };
/* ---------- İkinci gemi ---------- */
// Beşinci bölüm bir çeyrekte bitmezse Cemal eski dostunun kosterini bulur: ucuz, peşinatı kasaya göre
function hkDost(){ const h=G.hk; if (h.b!==4||G.ships.length>1||G.q<=h.z.q) return null; const s=newShip(4,'MV Hatır',13,G.ships[0].port,G.q*DAYQ+8); s.price=Math.round(shipValue(s,mk(G))*.8/1e5)*1e5; s.pe=clamp(Math.round((G.cash-5e5)/5e4)*5e4,1e5,Math.round(s.price*.2/5e4)*5e4); return s; }
function hkIkinci(){ const h=G.hk; if (h.b!==4||h.bit||G.ships.length>1) return ''; const s=hkDost();
  if (s) return `${hkYuz('cemal','iyi','Eski bir dostum kosterini satıyor. Boyası dökük, makinesi sağlam. Hatırım için peşinatı da kasanıza göre konuştum.')}<p><b>MV Hatır</b>, koster, ${n0(s.age)} yaşında. Fiyatı ${usd(s.price)}, piyasanın %20 altında.</p><button class="pri" data-a="hk-dg" style="width:100%" ${G.cash<s.pe||G.active||G.crisis?'disabled':''}>MV Hatır’ı al, peşinat ${usd(s.pe)}</button>${G.cash<s.pe?`<p class="mut">Kasada en az ${usd(s.pe)} olunca alabilirsiniz.</p>`:''}`;
  return ''; }
const HKSX = { 'hk-k'(k){ if ((k==='dev'||k==='ort'||k==='bag')&&!sure('Bu karar hikâyeyi bitirir. Onay için tekrar basın')) return; if (hkKSec(k)){ G.hk.ok=G.hk.b; Ses.ui(1); } if (!G.ships.some(s=>s.id===U.ship)) U.ship=G.ships[0].id; save(); render(true); },
  'hk-dg'(){ const s=hkDost(); if (!s||G.cash<s.pe||G.active||G.crisis) return; const p=s.price; G.cash-=s.pe; G.loan+=p-s.pe; delete s.price; delete s.pe; s.book=p; G.ships.push(s); toast('MV Hatır filoya katıldı'); save(); render(true); },
  'hk-yk'(){ const g=hkVar(HKYK); if (!g||!sure('Şirketiniz üç gemili günlerine döner. Onay için tekrar basın')) return; G=g; U.tab='ops'; U.step='fleet'; U.cg=null; begin(); save(); hkSakla(); } };
