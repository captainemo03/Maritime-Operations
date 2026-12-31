// Terim açıklamaları: ekrandaki ilk geçişi noktalı çizgiyle işaretlenir, dokununca kısa tanım açılır
const SOZ=[
 ['NPV','NPV','Net bugünkü değer. Yatırımın gelecekteki gelirleri istenen getiriyle bugüne indirilir, sonra yatırım bedeli düşülür. Artı çıkarsa yatırım istenen getiriyi aşar.'],
 ['IRR','IRR','İç verim oranı. Yatırımın yılda yüzde kaç kazandırdığını gösterir. İstediğiniz getiriden yüksekse yatırım kârlıdır.'],
 ['Müşterek avarya','General average','Ortak tehlikede gemiyi ve yükü kurtarmak için bilerek yapılan fedakârlık. Gemi, yük ve navlun bunu kurtulan değerleri oranında paylaşır.'],
 ['Özel avarya','Particular average','Kazayla oluşan zarar. Kimseyle paylaşılmaz, malın sahibinde ya da sigortasında kalır.'],
 ['ikmal','Bunkering','Geminin yakıt alması. Fiyat limandan limana değişir. Ucuz limana sapmak yakıttan kazandırır, ama yol ve bekleme günü ekler.'],
 ['FFA','FFA','Navlun vadeli işlemi. Gelecek bir dönemin kira düzeyi bugünden sabitlenir, vade gelince gerçekleşen endeksle fark nakit ödenir.'],
 ['Survey','Condition survey','Bağımsız bir uzmanın gemiyi baştan sona incelemesi. Küçük bir ücret karşılığında gizli kusurları ve gerçek kondisyonu gösterir.'],
 ['Kondisyon','Condition','Geminin bakım durumu, 100 üzerinden. Düştükçe arıza ihtimali ve yakıt gideri artar, geminin satış değeri azalır.'],
 ['Amortisman','Depreciation','Geminin yaşlandıkça kaybettiği değerin her döneme düşen payı. Kasadan para çıkmaz, ama kârı azaltır.'],
 ['LDT','LDT','Geminin boş ağırlığı. Söküm tersaneleri hurda bedelini bu ağırlığın tonu üzerinden öder.'],
 ['TCE','TCE','Seferin günlük kazancı. Navlundan komisyon, yakıt ve liman giderleri düşülür, kalan toplam gün sayısına bölünür. Farklı seferler bununla karşılaştırılır.'],
 ['Laycan','Laycan','Geminin yüklemeye hazır olması gereken tarih aralığı. Erken gelen gemi bekler. Geç kalan gemiyi kiracı reddedebilir.'],
 ['Başabaş','Break-even','Seferin ne kâr ne zarar ettiği navlun. Bunun altında anlaşırsanız günlük işletme giderini bile karşılayamazsınız.'],
 ['Sürastarya','Demurrage','Yükleme ya da boşaltma, tanınan süreyi aşarsa kiracının armatöre ödediği günlük tazminat.'],
 ['Dispeç','Despatch','Yükleme ya da boşaltma erken biterse armatörün kiracıya ödediği prim. Çoğunlukla sürastaryanın yarısıdır.'],
 ['Starya','Laytime','Kiracıya yükleme ve boşaltma için tanınan süre. NOR ile başlar.'],
 ['Balast','Ballast','Geminin yüksüz seyri. Navlun getirmez ama yakıt ve gün harcar.'],
 ['OPEX','OPEX','Geminin günlük işletme gideri: personel, bakım, sigorta, yağ ve kumanya. Gemi çalışmasa da ödenir.'],
 ['Adres kom.','Address comm.','Navlundan kiracıya bırakılan yüzde. Oran büyüdükçe elinize geçen navlun azalır.'],
 ['GENCON','GENCON','Kuru yük seferlerinde en çok kullanılan standart sefer çarter partisi.'],
 ['SHINC','SHINC','Pazar ve tatil günleri staryaya dahildir. SHEX ise dahil değildir demektir.'],
 ['NOR','NOR','Hazırlık mektubu. Kaptan geminin yüke hazır olduğunu bildirir ve starya bununla işlemeye başlar.'],
 ['COA','COA','Uzun dönemli yük taşıma sözleşmesi. Birden çok seferin navlunu baştan bağlanır.'],
 ['CII','CII','Geminin yıllık karbon verimliliği notu. A en iyi, E en kötüdür.'],
 ['AB ETS','EU ETS','Avrupa Birliği’nin karbon izni sistemi. AB limanına uğrayan gemi saldığı CO₂ için izin satın alır.'],
 ['Trim','Trim','Baş ve kıç su çekimi arasındaki fark. Fazlası yakıtı artırır ve manevrayı zorlaştırır.'],
 ['GM','GM','Geminin denge ölçüsü. Çok küçükse gemi kolay yatar, çok büyükse sert yalpalar.'],
 ['Eğilme momenti','Bending moment','Yükün gövdeyi ortadan bükme zorlaması. %100 sınırdır, aşılırsa gövde hasar görür.'],
 ['Konşimento','Bill of lading','Yükün teslim alındığını gösteren kıymetli evrak. Elinde tutan kişi yükü teslim alabilir.'],
 ['Worldscale','Worldscale','Tanker navlununun konuşulduğu ölçek. WS 100, rotanın temel navlunudur.'],
 ['İtibar','Reputation','Kiracıların size güveni. Sözünü tutan ve zamanında gelen şirket daha iyi yük ve daha yüksek navlun bulur.'],
];
const SOZW=SOZ.map(s=>NL==='en'?s[1]:s[0]), SOZR=new RegExp(`(^|[^\\p{L}\\d])(${[...SOZW].sort((a,b)=>b.length-a.length).map(w=>w.replace(/\./g,'\\.')).join('|')})(?![\\p{L}\\d])`,'iu'), sozL=w=>w.toLocaleLowerCase(NL);
let sozE=null;
const sozClose=()=>{ sozE?.remove(); sozE=null; };
function sozMark(root){ const seen=new Set([...root.querySelectorAll('.tm')].map(x=>x.dataset.v)), W=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,n=>n.length>1&&!n.parentElement.closest('button,a,summary,select,textarea,h1,h2,h3,svg,.tm')&&SOZR.test(n.data)?1:2), L=[]; while (W.nextNode()) L.push(W.currentNode);
  for (let n of L) for (let m; n&&(m=SOZR.exec(n.data)); ) { const i=SOZW.findIndex(w=>sozL(w)===sozL(m[2])), r=n.splitText(m.index+m[1].length), nx=r.splitText(m[2].length); if (i>=0&&!seen.has(String(i))) { seen.add(String(i)); const b=document.createElement('button'); b.type='button'; b.className='tm'; b.dataset.a='soz'; b.dataset.v=i; b.textContent=m[2]; r.replaceWith(b); } n=nx; } }
function sozOpen(i,el){ const same=sozE?.dataset.v===String(i); sozClose(); if (same) return; const e=sozE=document.createElement('div'), r=el.getBoundingClientRect(); e.className='sz'; e.dataset.v=i; e.setAttribute('role','status'); const b=document.createElement('b'); b.textContent=SOZW[i]; e.append(b,SOZ[i][2]); app.append(e); const w=e.offsetWidth, h=e.offsetHeight; e.style.left=clamp(r.left,8,innerWidth-w-8)+'px'; e.style.top=(r.bottom+h+12>innerHeight?r.top-h-6:r.bottom+6)+'px'; }
const SOZA={ soz(v){ sozOpen(+v,panel.querySelector(`.tm[data-v="${v}"]`)); } };
const sozInit=()=>{ const o=new MutationObserver(()=>{ if (sozE&&!panel.querySelector(`.tm[data-v="${sozE.dataset.v}"]`)) sozClose(); sozMark(panel); o.takeRecords(); }); o.observe(panel,{childList:true,subtree:true}); panel.addEventListener('scroll',sozClose,{passive:true}); addEventListener('keydown',e=>{ if (e.key==='Escape') sozClose(); }); };
