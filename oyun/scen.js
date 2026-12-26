// Gerçek dönemlerden senaryolar ve eğitmenin çıkarabileceği krizler.
// Endeksler dönemin gidişini izler, düzeyler oyun ölçeğine göre temsilîdir (1 = oyunun normal kirası).
// y: başlangıç yılı, lv: başlangıç kredisi / filo değeri, tc: gemi grubuna göre çeyreklik çarpanlar, sh: {çeyrek: kriz}
const SCEN = [
  { id:'2008', n:'2008 navlun çöküşü', y:2008, rounds:8, fl:12, lv:.34, s:'Dökme yükte tarihin en yüksek kiraları, ardından birkaç ayda %90’ı aşan düşüş.',
    tc:{ bulk:[2.2,2.8,1.9,.45,.62,.95,1,1.12], tank:[1.4,1.7,1.5,1,.72,.62,.64,.72], cont:[1.15,1.15,1,.7,.55,.48,.48,.5], def:[1.3,1.4,1.25,.85,.7,.66,.7,.75] },
    fuel:[560,680,740,330,300,400,470,500], war:[.08,.08,.1,.12,.12,.12,.12,.12], sh:{ 2:'credit', 4:'piracy' },
    news:[['Çin cevhere doymuyor','Dökme yük kiraları rekor düzeyde, gemi değerleri de öyle. Herkes gemi alıyor.'],['BDI rekor kırdı','Baltic Dry Index 20 Mayıs 2008’de 11.793 puana çıktı. Capesize kiraları kısa süre günde 233.000 doları gördü.'],['Lehman Brothers battı','15 Eylül’de başlayan panikte bankalar akreditif açmıyor. Yük var, ödeme güvencesi yok.'],['Navlun çöktü','BDI aralık başında 663 puana indi. Birçok gemi işletme giderini bile çıkaramıyor.'],['Kiracılar sözleşmeden kaçıyor','Yüksek kirayla bağlanan gemiler erken iade ediliyor. Aden Körfezi’nde korsanlık artıyor.'],['Çin teşvik paketi işe yaradı','Demir cevheri ithalatı toparlanıyor, kiralar başabaşa yaklaştı.'],['Yaşlı gemiler söküme gidiyor','Arz fazlası sürüyor. Nakdi olan ucuza gemi alıyor.'],['Temkinli toparlanma','Piyasa dibi geride bıraktı ama yeni gemi teslimatları kapıda.']],
    ders:'Zirvede uzun süreli kira bağlayan ve az borçlanan şirketler ayakta kaldı. Zirvede krediyle gemi alanlar battı.' },
  { id:'covid', n:'Pandemi ve konteyner patlaması', y:2020, rounds:12, fl:4, lv:.5, s:'2020’deki duruş, 2021’deki rekor konteyner kiraları ve 2022 sonundaki sert dönüş.',
    tc:{ cont:[.9,.75,1.05,1.6,2.1,2.8,3.4,3.4,3.4,3,1.9,1], bulk:[.72,.68,1,.95,1.2,1.6,2,1.7,1.25,1.45,1,.95], tank:[1.4,2.2,.9,.55,.55,.55,.58,.68,.8,1.5,1.9,2.1], gas:[1,.8,1,1.6,1.1,1,1.2,1.5,1,1.2,2.1,2.4], roro:[.9,.55,.7,.9,1,1.2,1.4,1.6,1.8,2,2.2,2.3], gen:[.8,.72,.8,.95,1.2,1.5,1.9,2,2,1.9,1.6,1.3], def:[1,.95,1,1,1.05,1.1,1.2,1.3,1.35,1.3,1.2,1.1], 21:[.85,.4,.38,.38,.38,.4,.48,.52,.55,.75,.88,.92] },
    fuel:[560,290,330,370,470,520,560,610,760,980,760,650], war:[.1,.1,.1,.1,.1,.1,.1,.1,.25,.25,.2,.2], sh:{ 1:'crewq', 4:'ever', 7:'conges' },
    news:[['Wuhan’da salgın','Çin fabrikaları kapandı, konteyner seferleri iptal ediliyor.'],['Dünya kapandı','Limanlar mürettebat değişimine izin vermiyor. Ucuz petrol tankerlerde depolanıyor.'],['Evde alışveriş dönemi','Tüketici hizmete değil eşyaya harcıyor, konteyner talebi geri geldi.'],['Boş konteyner bulunmuyor','Kutular yanlış limanlarda birikti, navlun hızla yükseliyor.'],['Süveyş’te Ever Given','400 metrelik gemi 23 Mart 2021’de karaya oturdu. Kanal altı gün kapalı kaldı.'],['Liman kuyrukları','Kaliforniya açıklarında gemiler demirde bekliyor, kiralar katlandı.'],['Kiracılar yıllarca bağlıyor','Konteyner gemileri çok yıllı ve rekor kirayla kiralanıyor.'],['Tıkanıklık rekoru','Etkin gemi arzı düşük, her sefer uzuyor.'],['SCFI 5.000’i aştı','Şanghay konteyner endeksi ocak 2022’de zirve yaptı. Şubatta Karadeniz’de savaş başladı.'],['Yakıt rekor kırdı','Düşük kükürtlü yakıt ton başına bin doların üzerini gördü.'],['Talep frene bastı','Depolar doldu, konteyner navlunu her hafta düşüyor.'],['Balon söndü','SCFI, aralık 2022’de zirvenin %74 altında. Kiralar aylar içinde üçte birine indi.']],
    ders:'Patlamada uzun kira bağlayanlar 2022 sonundaki düşüşten korundu. Zirve fiyatından gemi alanlar değer kaybetti.' },
  { id:'suez', n:'Süveyş’in kapanması, Kızıldeniz krizi', y:2023, rounds:8, fl:0, lv:.55, s:'Bir yıl normal ticaret, sonra Kızıldeniz saldırıları ve Ümit Burnu’ndan dolaşan filo.',
    tc:{ cont:[.8,.85,.8,.75,1.4,1.85,2.1,1.7], tank:[1.6,1.3,1.1,1.25,1.5,1.4,1.15,1], bulk:[.75,.88,.88,1.12,1.15,1.1,1.05,.92], gas:[1.2,1.3,1.6,1.6,1,.9,.86,.78], roro:[2,2.1,2.1,2,1.9,1.7,1.4,1.2], def:[1,1,1,1,1.1,1.1,1.05,1] },
    fuel:[640,590,630,650,640,620,600,570], war:[.1,.1,.1,.35,.85,.85,.8,.75], sh:{ 4:'redsea' },
    news:[['Sakin bir başlangıç','Konteyner piyasası pandemi zirvesinden döndü. Süveyş dolu dolu çalışıyor.'],['Kanal rekora yakın','Süveyş geçişleri 2023 ilkbaharında zirveye ulaştı.'],['Panama’da su az','Gatun Gölü düşük, geçiş sayısı kısılıyor.'],['Kızıldeniz’de ilk saldırılar','Kasım ve aralıkta ticaret gemileri hedef alındı. Büyük hatlar Süveyş’i bırakmaya başladı.'],['Filo Ümit Burnu’na döndü','Asya ile Avrupa arası yaklaşık 10 gün uzadı. Savaş riski primi fırladı.'],['Süveyş geçişleri %70 azaldı','2024 haziranında konteyner gemileri Aden Körfezi’nden neredeyse çekildi. Ümit Burnu trafiği %89 arttı.'],['Uzun yol gemi yutuyor','Dolaşma konteyner gemisi talebini yaklaşık %12 artırdı.'],['Yeni gemiler açığı kapatıyor','Teslim edilen gemiler kiraları aşağı çekiyor, kanal hâlâ riskli.']],
    ders:'Kanal kapanınca yük artmadan gemi talebi artar, çünkü ton-mil büyür. Kazananlar rotayı ve yakıt hesabını hızla değiştirenlerdi. Gerçekte kanal resmen açık kaldı, oyunda ticarî gemilere kapalı sayılır.' },
];
const scenOf = id => SCEN.find(s => s.id === id) || (id?.startsWith?.('X:') ? scenDec(id) : null);
/* Krizler. dur: kaç çeyrek sürer (etki her çeyrek yarılanır, kapanmalar sürer). tc: gruba göre kira çarpanı */
const SHOCKS = {
  storm:{ n:'Fırtına mevsimi', d:'Okyanuslarda alçak basınçlar art arda geliyor. Ağır hava olasılığı iki katına çıktı.', dur:1, storm:2.1 },
  strikeN:{ n:'Kuzey Avrupa’da liman grevi', d:'Kuzey Denizi ve Baltık limanlarında işçiler iş bıraktı. Her limanda 5 gün gecikme bekleniyor. Grev süresi staryaya sayılmaz.', dur:1, delay:{ nwe:5, bal:5 } },
  strikeM:{ n:'Akdeniz’de liman grevi', d:'Akdeniz ve Karadeniz limanlarında 4 günlük kuyruk oluştu. Grev süresi staryaya sayılmaz.', dur:1, delay:{ med:4, blk:4 } },
  fuel:{ n:'Yakıta büyük zam', d:'Rafineri kesintisi gemi yakıtını %40 pahalandırdı. Hızınızı yeniden hesaplayın.', dur:2, b:1.4 },
  suez:{ n:'Süveyş Kanalı kapandı', d:'Kanalda geçiş durdu. Rotalar Ümit Burnu’na döndü, gemi arzı daraldı.', dur:2, close:1, tc:{ def:1.12, cont:1.4, tank:1.2 } },
  panama:{ n:'Panama’da kuraklık', d:'Gatun Gölü’nde su kalmadı. Oyunda kanal geçici olarak kapalı.', dur:2, close:2, tc:{ def:1.05, gas:1.25, cont:1.15 } },
  crash:{ n:'Navlun çöküşü', d:'Sanayi üretimi durdu. Bütün gemi gruplarında kiralar %35 düştü.', dur:2, tc:{ def:.65 } },
  boom:{ n:'Talep patlaması', d:'Stoklar tükendi, alıcılar gemi arıyor. Kiralar %40 yükseldi.', dur:2, tc:{ def:1.4 } },
  credit:{ n:'Kredi krizi', d:'Bankalar limitleri kıstı ve faize 4 puan ekledi. Bazı kiracılar uzun kiraları bozdu.', dur:3, ltv:.5, ir:.04 },
  piracy:{ n:'Korsanlık alarmı', d:'Aden Körfezi, Gine Körfezi ve Singapur Boğazı’nda saldırılar arttı. Güvenlik paketi seçmeyi unutmayın.', dur:2, pir:4 },
  war:{ n:'Savaş riski primi fırladı', d:'Kızıldeniz ve Hürmüz geçişlerinde ek prim gemi değerinin %1’ine çıktı.', dur:2, war:1 },
  savas:{ n:'Körfez’de savaş çıktı', d:'Hürmüz Boğazı’nda ticaret gemilerine ateş açıldı. Ek sigorta primi gemi değerinin %1’ine çıktı, yakıt %25 pahalandı, tanker ve gaz gemisi kiraları yükseldi.', dur:2, war:1, b:1.25, tc:{ def:1, tank:1.3, gas:1.25 } },
  psc:{ n:'Liman denetimi kampanyası', d:'Liman devletleri yangın güvenliğine odaklanan sıkı bir denetim başlattı. Bakımsız gemi tutulur.', dur:1, psc:3 },
  // yalnızca senaryolarda
  ever:{ n:'Ever Given kanalı tıkadı', d:'Süveyş’ten geçecek gemiler altı gün bekliyor.', dur:1, swait:6, hid:1 },
  conges:{ n:'Liman tıkanıklığı', d:'Kuzey Amerika limanlarında ortalama 6 gün kuyruk var. Kuyrukta bekleme staryadan sayılır.', dur:2, wib:1, delay:{ use:4, nop:6, usg:3 }, hid:1 },
  crewq:{ n:'Karantina', d:'Avrupa ve Asya limanlarında sağlık kontrolleri 2 gün sürüyor.', dur:2, delay:{ med:2, nwe:2, chn:2, jpk:2 }, hid:1 },
  redsea:{ n:'Kızıldeniz krizi', d:'Süveyş güvenli sayılmıyor. Bütün gemiler Ümit Burnu’ndan dolaşıyor.', dur:4, close:1, hid:1 },
};
// karnede sayılan hata türleri
const ERRS = {
  avarya:['Müşterek avarya payı kaçtı','Yükü teslim etmeden önce avarya senedi ve garanti mektubu alın. Bilerek yapılan fedakârlığı kaza hasarından ayırın.'],
  teklif:['Masada bırakılan navlun','Kiracının tavanı daha yüksekti. İlk karşı teklifi yüksek açın, gerekçe sunun, son teklife kadar sabredin.'],
  secim:['Daha iyi yük kaçtı','Yük seçerken bütün listedeki TCE’leri karşılaştırın, yalnız navluna bakmayın.'],
  hiz:['Yanlış hız','Hızı deneyerek TCE’nin en yüksek olduğu noktayı bulun. Pahalı yakıtta yavaşlayın, güçlü piyasada hızlanın.'],
  bos:['Boş bekleyen gemi','Çeyrek kapanmadan her gemiye yük ya da zaman çarteri bulun.'],
  risk:['Gereksiz risk','Olaylarda kazanılan yarım gün, kazanın bedelini karşılamaz.'],
  laycan:['Laycan kaçırma','Balast süresine hava payı ekleyin, geç kalma ihtimali olan yükü almayın.'],
  evrak:['Hatalı konşimento imzalamak','İmzadan önce belgeyi draft survey, sözleşme ve tutanakla karşılaştırın. Hatalı alanı düzelttirin.'],
  loi:['Garanti mektubuyla temiz konşimento','Şerhi belgeye yazın. LOI çoğu mahkemede geçersizdir ve P&I sigortasını da düşürür.'],
  soz:['Yerine getirilmeyen sözleşme','İmzaladığınız taşımayı zamanında yükleyin, uzun vadeli sözleşmeye gemi ayırın.'],
  acente:['Kontrol edilmeyen liman hesabı','Final hesabı olaylar tutanağı ve fişlerle karşılaştırın, belgeye uymayan kaleme itiraz edin.'],
  hukuk:['Yanlış savunma','Önce olguları okuyun. Aynı hasarda geminin denize elverişliliği sonucu değiştirir.'],
  nakit:['Nakit sıkışması ve pahalı borç','En az bir çeyreklik gideri kasada tutun, tefeciye gitmeden önce gemi satışını düşünün.'],
  denetim:['Limanda tutulan gemi','Bakım düzeyini yükseltin, eksikleri denetçiyle tartışmadan giderin.'],
  guven:['Korumasız riskli geçiş','Korsan bölgesinden geçerken en azından BMP tedbirlerini alın.'],
};
