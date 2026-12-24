// Oyunu anlatan karakter: Kaptan Defne. Ekrandaki duruma göre bir kez konuşur, istenince yeniden anlatır.
const Guide = (() => {
  const stage = document.querySelector('#stage'), el = document.createElement('div'); el.id = 'guide'; el.hidden = true; document.querySelector('#app').append(el);
  let ctx = null, cur = null, i = 0, timer = 0, voice = null, on = false, answered = null;
  const usd = x => '$' + Math.round(x).toLocaleString('tr-TR');
  const art = `<svg viewBox="0 0 200 240" aria-hidden="true"><g class="body"><path d="M22 240c2-52 30-72 78-72s76 20 78 72z" fill="#143c5c"/><path d="M78 168l22 34 22-34z" fill="#fff"/><path d="M96 180h8l5 34-9 12-9-12z" fill="#c2311d"/><path d="M30 206h26M30 214h26" stroke="#f2b632" stroke-width="4"/><path d="M144 206h26M144 214h26" stroke="#f2b632" stroke-width="4"/><rect x="86" y="146" width="28" height="30" rx="12" fill="#cf9871"/></g>
  <g class="head"><path d="M50 92c-6 44 2 66 14 72 12-6 60-6 72 0 12-6 20-28 14-72z" fill="#3a2419"/><ellipse cx="100" cy="112" rx="40" ry="45" fill="#e0ab84"/><path d="M60 104c4-26 20-32 44-32 22 0 34 12 36 32-14-4-22-10-28-18-12 12-32 16-52 18z" fill="#4a2f20"/>
  <path d="M46 72c4-30 24-44 54-44s50 14 54 44c-30-10-78-10-108 0z" fill="#fff"/><path d="M50 70c32-10 68-10 100 0v14c-32-9-68-9-100 0z" fill="#143c5c"/><path d="M56 84c30-8 58-8 88 0-6 10-20 9-44 9s-38 1-44-9z" fill="#10222e"/><circle cx="100" cy="66" r="9" fill="#f2b632"/><path d="M100 60v12M95 69q5 6 10 0M96 63h8" stroke="#143c5c" stroke-width="2" fill="none"/>
  <g class="eyes"><ellipse cx="84" cy="112" rx="7" ry="7.5" fill="#fff"/><ellipse cx="116" cy="112" rx="7" ry="7.5" fill="#fff"/><circle class="pu" cx="85" cy="113" r="4" fill="#23180f"/><circle class="pu" cx="117" cy="113" r="4" fill="#23180f"/></g><path class="brow" d="M75 101q9-5 17-1M108 100q9-4 17 1" stroke="#3a2419" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M100 116l-4 12h7" stroke="#b97f58" stroke-width="2.4" fill="none"/>
  <path class="smile" d="M87 138q13 9 26 0" stroke="#a03a30" stroke-width="3.4" fill="none" stroke-linecap="round"/><ellipse class="mouth" cx="100" cy="140" rx="10" ry="6" fill="#7a2320"/></g>
  <g class="arm"><path d="M168 236c6-22 8-40 4-62" stroke="#143c5c" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M171 178l-1-7" stroke="#f2b632" stroke-width="22"/><circle cx="170" cy="158" r="11" fill="#e0ab84"/><path d="M167 150l-6-18" stroke="#e0ab84" stroke-width="7" stroke-linecap="round"/><path d="M173 150v-8" stroke="#e0ab84" stroke-width="7" stroke-linecap="round"/></g></svg>`;
  /* Konuşmalar: t metin, h vurgulanan öğe, q oyuncunun sorabileceği sorular */
  const TALK = {
    welcome: c => [
      { t:`Hoş geldiniz! Ben Kaptan Defne. Otuz yıl denizde, on yıl da çarter masasında çalıştım. ${c.G.company} artık size emanet.` },
      { t:`Kasada ${usd(c.G.cash)} var. Bankaya ise ${usd(c.G.loan)} borcunuz var. Gemi yattıkça para yer, o yüzden işimiz gemileri çalıştırmak.`, h:'#top .kv' },
      { t:'Bunlar gemileriniz. Birini seçince altta ona uygun yükler sıralanır.', h:'button.ship' },
      { t:'Her satırda yük, liman ve kiracının ilk fiyatı var. Bir yüke dokunun, hesabını birlikte yapalım.', h:'.cg', q:[['Hangi yükü seçeyim?', c.G.expert ? 'Uzman seviyedesiniz, TCE’yi siz hesaplayacaksınız. Balast mesafesi kısa olan yükten başlayın.' : 'TCE’si yüksek olan yük genelde iyidir. Yükün gittiği limanda yeni yük bulup bulamayacağınıza da bakın.'],['Laycan nedir?','Geminin yükleme limanında hazır olması gereken tarih aralığıdır. Geç kalırsanız kiracı sözleşmeyi bozabilir.']] }],
    calc: c => [
      { t:'Burası sefer hesabı, işin kalbi. Gelirden komisyonu ve bütün sefer giderlerini düşer, güne böleriz. Çıkan sayı TCE’dir.', h:'.hero' },
      { t:'Başabaş navlunu aklınızda tutun. Pazarlıkta onun altına inerseniz zarar edersiniz.', h:'.hero' },
      { t:'Sayıların nereden geldiğini merak ederseniz “Bu hesap nasıl yapıldı?” düğmesine basın. Her adımı kâğıtta yapar gibi gösterir.', h:'[data-a=how]' },
      { t:'Hızı buradan değiştirin. Yavaş giderseniz yakıt azalır ama sefer uzar. TCE’nin en yüksek olduğu hızı arayın.', h:'#kl', q:[['Neden hızın küpü?','Suyun direnci hızla çok çabuk artar. Hızı iki katına çıkarmak sevk gücünü yaklaşık sekiz katına çıkarır.'],['ECA nedir?','Emisyon kontrol alanı. Orada düşük kükürtlü, pahalı yakıt yakarsınız.']] },
      { t:'Hesap içinize sindiyse kiracıyı arayalım.', h:'[data-a=nego]' }],
    calcx: () => [{ t:'Uzman seviyede hesap sizde. Verileri tablodan alın, süreyi, navlunu, yakıtı ve TCE’yi bulun.', h:'#sheet' },{ t:'Yüzde 3 sapma kabul. Bitince kontrol edin, yanlışın formülünü gösteririm.', h:'[data-a=quiz]' }],
    nego: () => [
      { t:'Kiracı düşük açtı, bu normal. Biraz yüksek isteyin ama kapıyı çarptırmayın. Her teklif sabrından yer.', h:'.barr' },
      { t:'Yalnızca navlun konuşulmaz. Sürastarya ve komisyon da paradır. Birinden verip diğerinden alabilirsiniz.', h:'.g3' },
      { t:'Gerekçe sunarsanız eliniz güçlenir. Ama gerçek olmayanı söylerseniz sabrı azalır.', h:'[data-a=arg]', q:[['Sürastarya nedir?','Kiracı limanda tanınan süreyi aşarsa size ödediği günlük bedeldir.'],['Ne zaman kabul edeyim?','TCE piyasa düzeyine yaklaştıysa ve kiracının sabrı ikiye indiyse kabul etmek akıllıca olur.']] }],
    deal: () => [{ t:'Anlaştık! Fixture recap, konuşulan bütün şartların özetidir. İmzadan önce tek tek okuyun.', h:'table' },{ t:'Aşağıdaki maddelerde karşı tarafın kalemi var. Yanlış seçerseniz üzülmeyin, oyun boyunca iki jokeriniz var.', h:'.szk' },{ t:'İmzalayınca gemi yola çıkıyor. Yüklemeyi birlikte izleyelim.', h:'[data-a=go]' }],
    lost: () => [{ t:'Bu yük kaçtı. Olur, üzülmeyin. Biraz daha erken yaklaşsaydık bağlayabilirdik. Listeye dönelim.', h:'[data-a=step]' }],
    dep0: () => [{ t:'Halatlar fora! Gemi yükleme limanına boş gidiyor. Buna balast seyri denir. Yakıt yakar ama navlun kazandırmaz.' },{ t:'Sahneyi sürükleyip döndürebilirsiniz. Beklemek istemezseniz sonraki adıma geçin.', h:'[data-a=skip]' }],
    load: () => [{ t:'İşte en sevdiğim an. Yük gemiye giriyor, gemi suya gömülüyor. Su çekimini izleyin.', h:'#lv' },{ t:'Starya saati işliyor. Yükleme sözleşmedeki süreyi aşarsa sürastarya sizin kazancınız olur.', h:'#lv' }],
    doc: () => [{ t:'Yük tamam ama evrak bitmeden gemi kalkmaz. Bu dört belge sefer boyunca sizi korur.', h:'.doc' },{ t:'Konşimento yükün tapusu gibidir. Bu kâğıt kimdeyse yükü limanda o teslim alır.', h:'.bl', q:[['NOR neden önemli?','Gemi hazır demektir. Starya saati onunla başlar. Geç verirseniz para kaybedersiniz.']] },{ t:'Belgeleri okuduysanız imzalayın, demir alalım.', h:'[data-a=bl]' }],
    remark: () => [{ t:'Dikkat! Güverte zabiti yükte bir kusur görmüş ve makbuza yazmış.', h:'.doc:nth-of-type(4)' },{ t:'Yükleten temiz konşimento ister. Garanti mektubu verir, sorun çıkarsa öderim der. Mahkemeler bu mektubu çoğu zaman tanımaz.', h:'[data-v=loi]' },{ t:'Karar kaptanındır, yani sizin.', h:'[data-a=bl]' }],
    dep: () => [{ t:'Römorkörler asıldı, rıhtım uzaklaşıyor. Artık yüklü seyirdeyiz ve navlun kazanıyoruz.' }],
    ev: c => [{ t:`Karşımızda ${c.ev.toLocaleLowerCase('tr')} var. Panik yok. Her seçenek süre, para ve riskten birini ister.`, h:'[data-a=ev]' },{ t:'Emniyetli yol genelde yavaştır. Ama bir kaza, kazandığınız üç günü de itibarınızı da götürür.' }],
    res: () => [{ t:'Kararın sonucu bu. Alttaki “Neden önemli?” kutusunu okuyun, sınavda da köprüüstünde de çıkar.', h:'.note' }],
    dis: () => [{ t:'Vardık. Yük boşalıyor, gemi yavaş yavaş yükseliyor. Boşaltma bitince sefer hesabı kapanır.', h:'#lv' }],
    result: () => [{ t:'Tahminle gerçeği yan yana koyduk. Farkın nereden geldiğini bulan armatör, bir sonraki seferde daha iyi teklif verir.', h:'table' }],
    second: c => [{ t:`${c.idle} şu an boşta. Boş gemi de mürettebat, sigorta ve yakıt parası yer. Ona da yük bulun.`, h:'button.ship' },{ t:'Uygun yük yoksa zaman çarterine verin. Kazancı daha düşüktür ama riski kiracı taşır.', h:'[data-a=sz-t]' }],
    full: () => [{ t:'Bütün gemiler dolu, elinize sağlık. Artık çeyreği kapatıp sonuca bakabiliriz.', h:'[data-a=close]' }],
    rep: c => [{ t:c.G.hist[0].k.profit >= 0 ? 'İlk çeyreği kârla kapattık. Güzel başlangıç!' : 'İlk çeyrek zararla kapandı. Moral bozmayın, nedenini bulalım.', h:'.barr' },{ t:'Puan yalnızca kâr değil. Finans, ticari başarı, müşteri ve emniyet birlikte sayılır. En kısa çubuğa çalışın.', h:'.barr' },{ t:'Gelir tablosunu yukarıdan aşağı okuyun. Para nerede eriyor, orada görürsünüz.', h:'tr.t' }],
    q2: () => [{ t:'İkinci tur başlıyor. Piyasa değişti, haberi okuyun. Yükler de yenilendi.', h:'#panel h2' },{ t:'Şirket sekmesinde mürettebat eğitimi, bakım ve gemi alımı var. Oraya da uğrayın.', h:'[data-a=tab][data-v=co]' }],
    co: () => [{ t:'Burada uzun vadeli kararlar var. Eğitim kazayı, bakım yakıtı azaltır. İkisi de peşin para ister.', h:'.seg' },{ t:'Her gemiye bir kaptan seçin. Yorgun ekip hata yapar, zamanında dinlendirin.', h:'[data-kap]' },{ t:'Bahattin’in de burada bir düğmesi var. Kolay para verir. Benden duymuş olmayın ama ondan uzak durun.' }],
    al: () => [{ t:'Burası ikinci el gemi piyasası. Her ilanda gemi, yaş, teslim limanı ve satıcı yazar.', h:'.lot' },{ t:'Banka ya da dağılan ortaklık hızlı satmak ister, ucuza verir. Acelesi olmayan armatör indirim yapmaz.', q:[['Ne zaman gemi alayım?','Kiralar düşükken gemi de ucuzdur. Piyasa zirvedeyken alırsanız borcu yıllarca ödersiniz.'],['Hangi yaşta gemi iyi?','Genç gemi pahalıdır ama az yakar, az bozulur. Yaşlı gemi ucuzdur, bakım ve sigortası pahalıdır.']] }],
    lot: () => [{ t:'Satıcının anlattığına güvenip gemi alınmaz. Önce survey yaptırın, saçları ve makineyi uzman görsün.', h:'[data-a=al-i]' },{ t:'Kusur çıkarsa üzülmeyin, pazarlıkta elinizi güçlendirir. Ama çok düşük teklif satıcıyı kaçırır.', h:'.lofr' }],
    kim: () => [{ t:'Şirketinizin yüzü burada. Logoyu ve baca rengini seçin, soldaki gemide hemen görürsünüz.', h:'.lgs' },{ t:'Eskiden armatörler uzaktan bacaya bakıp hangi şirketin gemisi olduğunu bilirdi. Gemiye ad vermek de uğurdur.', h:'.gad' }],
    rk: c => [{ t:`${c.rk} size karşı bir hamle yaptı. Telaş yok, seçenekleri okuyun.`, h:'.rkm' },{ t:'Her rakibin bir huyu var. Kiminle iyi geçineceğinizi, kime karşı duracağınızı zamanla öğrenirsiniz.', q:[['Fiyat savaşına girsem?','Bu çeyrek ikiniz de kaybedersiniz. Kasanız sağlamsa sonrası rahat olur, zayıfsa girmeyin.'],['Yanıt vermezsem?','Çeyrek kapanınca hamlenin etkisi olduğu gibi kalır.']] }],
    rel: () => [{ t:'Rakip her zaman düşman değildir. Bazen gemisini kiralarsınız, bazen de ortağı olursunuz.', h:'#panel h2' },{ t:'Borçla şirket almak büyütür de batırır da. Önce nakdinize bakın.' }],
    mkt: () => [{ t:'Yukarıda günlük endeks var. Altındaki haberler gelecek çeyreği fısıldar, ama hepsine inanmayın.', h:'.nw' },{ t:'Kuru yük, tanker, konteyner ve yakıt için yönü seçin. Doğru bilirseniz piyasada adınız duyulur.', h:'.fc' },{ t:'Endeks yükseliyorsa gemiyi kısa seferlere bağlayın, sonraki yükü daha pahalıya alırsınız. Düşüyorsa uzun bağlayın.', h:'.mc' }],
    poor: () => [{ t:'Kasaya bakın, nakit azalıyor. Kâr eden şirket bile nakitsiz kalırsa batar. Bu tur riskli yük almayın.', h:'#top .kv' }],
    crisis: () => [{ t:'Kasa eksiye düştü. Bu, bir armatörün en uzun gecesidir. Sakin olalım.', h:'#panel h2' },{ t:'Önce bankaya gidin. Olmazsa gemi satın. Tefeci en son çaredir, çeyrekte dörtte bir faiz alır.', h:'.opt' }],
    shark: c => [{ t:`Bahattin’den ${usd(c.G.shark)} aldınız demek. Vadesini unutmayın. Ödemezseniz gemiyi rıhtımdan çekip götürür.`, h:'#top .neg' }],
    scen: c => [{ t:`${c.sc.n} senaryosundasınız. ${c.sc.s}`, h:'#panel h2' },{ t:'Ben bu dönemi yaşadım. Sonunu bilseniz bile zamanlaması zordur. Haberleri her çeyrek okuyun.' }],
    con: () => [{ t:'Tek seferlik iş piyasanın insafına kalır. Burada geliri aylarca sabitleyebilirsiniz.', h:'#panel h2' },{ t:'Taşıma sözleşmesi imzalarsanız her çeyrek o yükü taşımak zorundasınız. Gemi ayıramayacaksanız imzalamayın.', h:'[data-a=sz-c]', q:[['Yakıt endeksli ne demek?','Yakıt pahalanırsa navlun da artar, ucuzlarsa düşer. Yakıt riskini kiracıyla paylaşırsınız.'],['Çıplak kiralama nedir?','Yalnızca tekneyi kiralarsınız. Mürettebat, bakım, sigorta, hepsi kiracınındır.'],['FFA ne işe yarar?','Piyasanın düşeceğinden korkuyorsanız gelecek çeyreğin kirasını bugünden satarsınız. Kira düşerse farkı alırsınız, yükselirse ödersiniz.']] }],
    law: c => c.G.cases.some(x => x.st === 'open') ? [{ t:'Bir dosyamız var. Avukat gibi düşünün, önce olguları okuyun.', h:'.case' },{ t:'Aynı hasarda geminin bakımlı ya da bakımsız olması cevabı tersine çevirir. Kulübe sormadan asla sorumluluk kabul etmeyin.', h:'[data-a=law]' }] : [{ t:'Burası sakin, güzel. Muafiyeti düşürürseniz her dosyada cebinizden daha az çıkar ama prim artar.', h:'.seg' }],
    pirate: () => [{ t:'Köprüüstü, burası sizin kaptan! Botlarda merdiven varsa balıkçı değildir.', h:'[data-a=ev]' },{ t:'Hız ve manevra en iyi silahımız. Sefere çıkarken aldığınız güvenlik paketi şimdi işe yarar.' }],
    hijk: () => [{ t:'Mürettebat kalede, bu iyi haber. Kapı kapalıyken donanmanın eli rahattır.', h:'[data-a=hj]' },{ t:'Kaleden sakın çıkmasınlar. İçeride su, yiyecek ve telsiz var.' }],
    hijr: () => [{ t:'Çocuklar rehin düştü. Şimdi acele yok, soğukkanlılık var.', h:'[data-a=hj]' },{ t:'Kuşatma daha uzun sürer ama rehine varken gece baskınından güvenlidir.', q:[['Hiç ödemesek?','Donanma her zaman yetişemez. Birçok armatör sonunda pazarlık masasına oturdu.']] }],
    hijp: () => [{ t:'Bu bir navlun pazarlığı gibidir ama masada insanlar var. Düşük başlayın, artışları küçültün.', h:'#hjo' },{ t:'Artışınız küçüldükçe paranızın bittiğine inanırlar. Önce yaşam kanıtını isteyin.', h:'[data-v=kanit]' }],
    hij2: c => [{ t:'Herkes eve dönüyor. Gerisi muhasebe işi.', h:'#panel h2' },{ t:'Tabloya bakın. Korsan bölgesine girmeden önce alınan koruma ve K&R sigortasının değeri burada görülür.', h:'#panel table' }],
    vhf: () => [{ t:'Telsiz çağırıyor. Denizde konuşma dili standart İngilizcedir, altında Türkçesini de yazdım.', h:'.vhf' },{ t:'Talimatı aynen geri okuyan cevabı arayın. Belirsiz söz kazaya götürür.', h:'[data-a=vhf]', q:[['Neden “OK” demiyoruz?','Karşı taraf neyi anladığınızı bilemez. Geri okuma, yanlış anlamayı hemen ortaya çıkarır.']] }],
    drone: () => [{ t:'Burası savaş bölgesi. Hiçbir navlun mürettebatın canından değerli değildir.', h:'[data-a=ev]' }],
    imdg: () => [{ t:'Tehlikeli yükte asıl soru hangi iki kutunun yan yana gelemeyeceğidir. Ayırma tablosunu açın, önce en zor sınıfı yerleştirin.', h:'[data-a=im],[data-a=ev]' },{ t:'Oksitleyici ile yanıcı sıvıyı asla yan yana koymayın. O yangın karbondioksitle sönmez.' }],
    psc: () => [{ t:'Liman denetçileri gemide. Tartışmak yerine eksiği gidermek neredeyse her zaman ucuza gelir.', h:'[data-a=ev]' },{ t:'Bir dahaki sefere hazırlık için Şirket sekmesinde bakım düzeyine bakın.' }],
    'g-suez': () => [{ t:'Süveyş’teyiz. Önümüzdeki gemiyle aramızı koruyoruz, burada sollama olmaz.', q:[['Neden bu kadar yavaş?','Hızlı gidersek dalgamız setleri yer, gemi de kıyıya çekilir. Sekiz knot yeter.']] },{ t:'Drone kamerasını deneyin, konvoyu yukarıdan görün.', h:'.cams' }],
    'g-panama': () => [{ t:'Havuza giriyoruz. İki yanda bir metre bile boşluk yok, o küçük lokomotifler bizi ortada tutuyor.' },{ t:'Kapılar kapandı mı suyun yükselişini izleyin. Pompa yok, su gölden kendi ağırlığıyla geliyor.' }],
    'g-bosfor': () => [{ t:'İstanbul Boğazı! Kaç kere geçtim, yine de her seferinde köprüüstüne çıkarım.' },{ t:'Vapurlar önümüzden geçer, akıntı kıçtan iter. O yüzden kılavuz kaptan alırız.' }],
    'g-dem': () => [{ t:'Rıhtım dolu, demirliyoruz. Bekleme de maliyettir. Laycan’a erken varmak bu yüzden pahalıdır.' }],
    'g-bunk': () => [{ t:'Yakıt alıyoruz. Numune şişesini mühürletmeden barcı bırakmayın, bozuk yakıt çıkarsa tek kanıtınız odur.' }],
    man: () => [{ t:'Dümen sizde kaptan. Önce hızı kesin. Bu gemi freni olan bir araba değil.', h:'[data-a=m-eng]' },{ t:'Yaklaşınca iki römorkörle birlikte itin, son metrelerde durdurun ya da çekin. Gemi kendi hızıyla gelir.', h:'[data-a=m-st]', q:[['Dümen neden az tutuyor?','Dümen üzerinden su akmazsa çalışmaz. Kısa bir ileri makine, suyu dümene iter ve başı döndürür.'],['Rüzgâra ne yapayım?','Açıktan rıhtıma esiyorsa erken yavaşlayın. Rıhtımdan esiyorsa römorkörler daha uzun itmeli.']] }],
    manr: () => [{ t:'Halatlar bağlandı. Bir dahaki sefere yaklaşma hızını temas anından çok önce düşürün.' }],
    storm: c => [{ t:`Karşımızda ${c.ev.toLocaleLowerCase('tr')} var. Önce gemiyi dalgaya doğru verin, yalpayı kendiniz görün.`, h:'[data-a=hv-c]' },{ t:'Bordadan gelen dalga en çok yatırır. Hızlı giderken baştan alırsanız gemi dövünür. Sonra aşağıdan kararınızı verin.', h:'[data-a=ev]' }],
    sar: () => [{ t:'Mayday! Denizde kural tektir, can her şeyden önce gelir.', h:'[data-a=ev]' }],
    bust: () => [{ t:'Şirketi kaybettik. Bu mesleğin en iyileri de bir kere batmıştır. Rakamlara bakın, nerede kırıldığını bulun.', h:'.bust' },{ t:'Sonra yeniden başlayalım. Bu kez ben de daha çok konuşurum.' }],
    over: () => [{ t:'Bütün çeyrekler bitti. Sizinle çalışmak güzeldi, kaptan. Raporu açıp kararlarınızı bir de baştan okuyun.' }],
    idle: c => [{ t:`Nasıl gidiyor? Kısa kontrol listem şu: gemiler dolu mu, TCE piyasaya yakın mı, nakit üç ay yeter mi?` }],
  };
  function hide(){ el.hidden = true; el.className = ''; cur = null; ctx = null; clear(); document.body.classList.remove('talk'); }
  function clear(){ clearInterval(timer); document.querySelectorAll('.hl').forEach(e => e.classList.remove('hl')); }
  function mark(sel){ document.querySelectorAll('.hl').forEach(e => e.classList.remove('hl')); const e = sel && document.querySelector(sel); if (e) { e.classList.add('hl'); return e; } }
  const last = () => answered == null && i >= cur.length - 1;
  function mini(){ if (!ctx) return hide(); el.hidden = false; el.className = 'mini'; stage.append(el); document.body.classList.remove('talk'); el.innerHTML = `<button data-g="ask" aria-label="Kaptan Defne’ye sor">${art}<span>Kaptana sor</span></button>`; cur = null; clear(); stop(); }
  function say(scroll = true){
    const L = cur[i], text = answered ?? L.t, m = mark(L.h); const pn = scroll && m?.closest('#panel'); if (pn) { const a = m.getBoundingClientRect(), b = pn.getBoundingClientRect(); if (a.top < b.top || a.top > b.bottom - (innerWidth < 861 ? 250 : 60)) m.scrollIntoView({ block: innerWidth < 861 ? 'start' : 'nearest' }); }
    el.hidden = false; el.className = 'open talk'; document.querySelector('#app').append(el); document.body.classList.add('talk');
    el.innerHTML = `<div class="fig">${art}</div><div class="bub"><header><b>Kaptan Defne</b>${voice ? `<button data-g="voice" aria-pressed="${on}">${on ? 'Sesi kapat' : 'Sesli anlat'}</button>` : ''}<button data-g="close">Kapat</button></header><p class="sr" role="status">${text}</p><p class="tx" aria-hidden="true"><span></span><span class="gh"></span></p><div class="row">${(answered == null && L.q || []).map((q,k) => `<button data-g="q" data-k="${k}">${q[0]}</button>`).join('')}<button class="pri" data-g="next">${last() ? 'Tamam' : 'Devam'}</button></div></div>`;
    const [a,b] = el.querySelectorAll('.tx span'); let n = matchMedia('(prefers-reduced-motion:reduce)').matches ? text.length : 0; clearInterval(timer);
    const put = () => { a.textContent = text.slice(0,n); b.textContent = text.slice(n); if (n >= text.length) { clearInterval(timer); if (!speaking) el.classList.remove('talk'); } n += 2; }; put(); timer = setInterval(put, 36); if (on) speak(text);
  }
  /* Ses: yalnızca oyuncu isterse. claude.ai sesi ya da cihazın Türkçe sesi kullanılır. */
  let speaking = false;
  const idle = () => { speaking = false; el.classList.remove('talk'); };
  const trVoice = () => window.speechSynthesis?.getVoices().find(v => /^tr/i.test(v.lang));
  function stop(){ speaking = false; try { voice?.stop(); } catch(e) {} }
  function speak(t){ stop(); speaking = true; el.classList.add('talk'); voice.speak(t).then(idle, e => { if (e?.code === 'not_granted') { voice = null; on = false; } idle(); }); }
  const device = () => { if (!voice && trVoice()) voice = { speak:t => new Promise((ok,no) => { const u = new SpeechSynthesisUtterance(t); u.lang = 'tr-TR'; u.voice = trVoice(); u.pitch = 1.05; u.onend = ok; u.onerror = no; speechSynthesis.speak(u); }), stop:() => speechSynthesis.cancel() }; };
  if (window.speechSynthesis) { device(); speechSynthesis.addEventListener?.('voiceschanged', device); }
  window.claude?.use?.('tts').then(t => { if (t) voice = { speak:x => t.speak(x), stop:() => t.stop() }; }).catch(() => {});
  el.addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (!b) return; const g = b.dataset.g;
    if (g === 'next') { if (answered != null) answered = null; if (i >= cur.length - 1) return mini(); i++; say(); }
    if (g === 'q') { answered = cur[i].q[b.dataset.k][1]; cur[i].q.splice(b.dataset.k,1); const keep = i; say(false); i = keep; }
    if (g === 'close') { const s = state(); if (s?.G.tut) s.G.tut.off = 1; mini(); }
    if (g === 'voice') { on = !on; if (!on) stop(); say(false); }
    if (g === 'ask') { const s = state(); if (!s?.G) return; if (s.G.tut) delete s.G.tut.off; else s.G.tut = {}; open(s, TALK[s.key] ? s.key : 'idle', s.tip?.()); } });
  let state = () => null;
  function open(s,key,tip){ cur = key === 'idle' && tip ? [{ t:tip }] : TALK[key](s); if (tip && key !== 'idle') (cur[0].q ??= []).push(['Şimdi ne yapmalıyım?', tip]); i = 0; answered = null; say(); }
  return { hide, set state(f){ state = f; },
    sync(){ const s = state(); if (!s) return hide(); if (s.say) TALK[s.key] = () => s.say.map(x => ({ ...x })); if (s.sh && !TALK[s.key]) TALK[s.key] = () => [{ t:`Kriz haberi geldi: ${SHOCKS[s.sh].n}. ${SHOCKS[s.sh].d}`, h:'.shock' },{ t:'Planlarınızı yeniden hesaplayın. Aynı haberi bütün rakipleriniz de aldı.' }]; const moved = s.key !== ctx; ctx = s.key; if (s.G.tut && !s.G.tut.off && TALK[s.key] && !s.G.tut[s.key]) { s.G.tut[s.key] = 1; s.save(); return open(s,s.key); } if (!cur || moved) mini(); else mark(cur[i].h); } };
})();
