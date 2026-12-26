// Olaylı karakterler: huysuz kaptan, kurnaz acente, gazeteci ve sendikacı. Verilen kararın sonucu bir ya da iki çeyrek sonra geri döner.
// o: seçenekler [düğme, açıklama, hemen olan etki, sonra: [kaç çeyrek sonra, [[olasılık, söz, etki, ruh hâli], ...]]]
// etki: c para (bin $, filonun büyüklüğüyle çarpılır), r itibar, m moral, y yorgunluk, k kondisyon, i karakterle ilişki. İlişki iyiyse ilk sonucun ihtimali artar
const KRK = {
  cemal:{ n:'Kaptan Cemal', u:'Huysuz kaptan', f:'cemal' }, niko:{ n:'Acente Niko', u:'Kurnaz acente', f:'niko' },
  ebru:{ n:'Ebru Tan', u:'Denizcilik gazetecisi', f:'ebru' }, hasan:{ n:'Hasan Usta', u:'Sendika temsilcisi', f:'hasan' },
};
const KRKO = [
  { id:'asci', w:'cemal', s:'kizgin', t:'Bu gemide aşçı değişmezse ben limandan kalkmam. Üç gündür mercimek yiyoruz, adamların yüzü mercimek rengine döndü.', o:[
    ['Yeni aşçı bul','Aşçı değişir, ilk limanda erzak yenilenir.',{c:-30,m:6,i:1},[1,[[.75,'Yeni aşçı baklava açtı. Mürettebat beni bile seviyor artık.',{m:5,r:1},'iyi'],[.25,'Yeni aşçı deniz tuttu diye ilk limanda indi. Yine mercimekteyiz.',{m:-4},'kizgin']]]],
    ['Kaptana yemek kursu öner','Para gitmez, kaptan alınır.',{m:-3,i:-1},[1,[[.35,'Kursa gittim. Kimseye söylemeyin ama karnıyarığım meşhur oldu.',{m:7,i:2},'iyi'],[.65,'Aşçı da ben de küstük. İki tayfa sözleşmesini yenilemedi.',{c:-35,m:-5},'uzgun']]]],
    ['Emri hatırlat: gemi kalkacak','Tarife korunur, moral düşer.',{m:-7,i:-1},[1,[[.5,'Kalktık. Gemi tıkır tıkır, ama masada kimse konuşmuyor.',{m:-2},'notr'],[.5,'Mürettebat iş yavaşlattı. Liman bir gün fazladan sürdü.',{c:-60,r:-1},'kizgin']]]] ] },
  { id:'rota', w:'cemal', s:'dusun', t:'Hava raporu güneyden dolaşın diyor. Benim dizim ağrımıyor, demek ki fırtına yok. Kısa yoldan gideyim mi?', o:[
    ['Dizine güven','Yakıt azalır, risk kaptanın dizinde.',{c:45,i:1},[1,[[.6,'Demiştim. Deniz çarşaf gibiydi, çayım bile dökülmedi.',{r:1,i:1},'iyi'],[.4,'Diz bu sefer yanıldı. İki ambar kapağı ile benim gururum hasarlı.',{c:-150,k:-5,r:-2},'uzgun']]]],
    ['Hava raporuna uy','Yol uzar, gemi güvende.',{c:-30,r:1},[1,[[.8,'Kısa yoldan giden gemi konteyner düşürmüş. Bir şey demiyorum, siz de demeyin.',{r:2,m:2},'dusun'],[.2,'Dolaştık ve hava hiç bozmadı. Dizim haklıydı.',{i:-1},'kizgin']]]] ] },
  { id:'emekli', w:'cemal', s:'uzgun', t:'Otuz sekiz yıldır denizdeyim. Emekli olup balkonda domates yetiştireyim diyorum. Ne dersiniz?', o:[
    ['Kalması için ikramiye ver','Tecrübe gemide kalır.',{c:-70,m:5,i:2},[2,[[.8,'Domates beklesin. Genç zabitlere yıldızla mevki koymayı öğrettim.',{m:6,k:3,r:2},'iyi'],[.2,'İkramiyeyle domates serası kurdum. Kusura bakmayın, balkondan yazıyorum.',{m:-3},'iyi']]]],
    ['Güzel bir uğurlama yap','Genç kaptan göreve gelir.',{c:-25,m:3,i:1},[1,[[.55,'Yerime geçen çocuk iyi çıktı. Ayda bir arayıp domatesleri soruyor.',{m:4,r:1},'iyi'],[.45,'Yeni kaptan rıhtıma biraz sert yaslanmış. Bende böyle şey olmazdı.',{c:-90,k:-3},'kizgin']]]],
    ['Domatesin faydalarını anlat','Kaptan inadına kalır, inadına söylenir.',{i:-1},[1,[[.5,'Sırf size inat kaldım. Gemi de inadına pırıl pırıl.',{k:4},'kizgin'],[.5,'Alındım. Seyir defterine her gün hakkınızda bir cümle yazıyorum.',{m:-6,r:-1},'kizgin']]]] ] },
  { id:'kedi', w:'cemal', s:'iyi', t:'Son limanda gemiye bir kedi bindi. Adını Pruva koyduk. Karantina kâğıdı yok ama fare de yok.', o:[
    ['Aşısını yaptır, kalsın','Kedi mürettebata katılır.',{c:-8,m:8,i:1},[1,[[.85,'Pruva’nın fotoğrafı bütün limanlarda konuşuluyor. Denetçi bile kucağına aldı.',{r:2,m:3},'iyi'],[.15,'Pruva telsizin üstünde uyuyunca tehlike kanalında bir saat mırıltı yayınlamışız.',{r:-1},'saskin']]]],
    ['Kıyıda yuva bul','Kural kuraldır.',{m:-3},[1,[[.6,'Pruva’yı liman müdürü sahiplendi. Artık rıhtımda bize torpil var.',{c:40,r:1},'iyi'],[.4,'Pruva gitti, fareler geldi. Pirinç yükünden pay istiyorlar.',{c:-45},'kizgin']]]] ] },
  { id:'sira', w:'niko', s:'iyi', t:'Patron, rıhtımda on iki gemi bekliyor. Benim bir kuzenim var, sırayı biraz kısaltır. Fatura kesmeyiz, aramızda kalır.', o:[
    ['Kabul etme, uyum birimine bildir','Bu teklif rüşvettir. Gemi sırada bekler.',{c:-55,r:3,i:-1},[1,[[.75,'Kuzen tutuklandı. Sizin adınız temiz listede çıktı, bravo valla.',{r:4,c:60},'uzgun'],[.25,'Sırada çok beklediniz ama kimse size laf edemez.',{r:1},'notr']]]],
    ['Resmî öncelik ücretini sor','Makbuzlu ve yasal, ama pahalı.',{c:-80,i:1},[1,[[.7,'Makbuzu çerçeveletip duvara astım. Hayatımda ilk makbuzum.',{c:70,r:1},'iyi'],[.3,'Ücreti ödediniz, vinç bozuldu. Kuzen olsa vinç de bozulmazdı.',{},'dusun']]]],
    ['Kuzeni ara','Hızlı ve ucuz görünür, yasa dışıdır.',{c:70,i:1},[2,[[.35,'Kimse duymadı. Kuzen selam söyledi, düğününe de çağırıyor.',{r:-1},'iyi'],[.65,'Kuzen konuşmuş. Savcılık ödemeyi buldu, şirkete ceza kesildi.',{c:-320,r:-11},'saskin']]]] ] },
  { id:'fatura', w:'niko', s:'notr', t:'Liman hesabı geldi. Kalemlerden biri “çeşitli giderler”. Ne olduğunu ben de bilmiyorum ama çok çeşitli.', o:[
    ['Belge iste','Hesap gecikir, kalem kalem incelenir.',{c:-10},[1,[[.7,'Baktım, içinde bir de barbekü varmış. Parayı iade ettim.',{c:75,i:-1},'uzgun'],[.3,'Hepsi belgeliymiş. Gecikme faizi de belgeli.',{c:-25},'iyi']]]],
    ['Öde geç','Acente memnun olur.',{c:-60,i:1},[1,[[.5,'Hatırınızı saydım, gelecek uğrakta palamar ücretini ben ödedim.',{c:45,r:1},'iyi'],[.5,'Ödediniz ya, bu sefer “daha da çeşitli giderler” yazdım.',{c:-50},'iyi']]]],
    ['Acenteyi değiştirmekle tehdit et','Ya indirim ya küslük.',{i:-2},[1,[[.5,'Tamam tamam, yüzde yirmi düştüm. Elim titriyor.',{c:80},'saskin'],[.5,'Ben küstüm. Pilot, römorkör, su barkı, hepsi benimle küstü.',{c:-70,r:-1},'kizgin']]]] ] },
  { id:'depo', w:'niko', s:'dusun', t:'Limanın yanında bir arsa var. Yakında konteyner sahası olacakmış, kaynağım sağlam. Ortak girelim mi?', o:[
    ['Ortak ol','Para iki çeyrek bağlanır.',{c:-180,i:1},[2,[[.55,'Saha açıldı. Kaynağım sağlam demiştim, kaynak bendim.',{c:330},'iyi'],[.45,'Arsa balık pazarı oldu. Payınıza düşen iki kasa istavriti yolluyorum.',{c:25},'uzgun']]]],
    ['Tapu ve imar durumunu incelet','Uzmana danışırsınız.',{c:-20},[1,[[.6,'Uzmanınız haklı çıktı, arsanın altında eski yakıt tankı varmış. Ben de çektim paramı.',{r:1,i:1},'saskin'],[.4,'Siz inceletirken başkası aldı. Şimdi orada kocaman bir saha var.',{},'uzgun']]]],
    ['Nazikçe geri çevir','Hiçbir şey bağlanmaz.',{},null] ] },
  { id:'gizli', w:'niko', s:'iyi', t:'Rakibinizin hangi yüke fiyat verdiğini biliyorum. Bir yemek ısmarlarsanız dilim çözülür.', o:[
    ['Bilgiyi alma, dürüst kal','Gizli ticari bilgiyi kullanmak suç olabilir.',{r:1},[1,[[.7,'Rakibiniz bilgisinin sızdığını öğrendi ve beni bıraktı. Sizde iş var mı?',{r:3,c:30},'uzgun'],[.3,'Yemeği başkası ısmarladı. Mezeler güzeldi.',{},'iyi']]]],
    ['Yemeğe çık, yalnız piyasa konuş','Dostluk kurulur, sınır korunur.',{c:-6,i:1},[1,[[.65,'O akşam tanıştığınız kiracı sizi sormuş. Güzel yük ayırmışlar.',{c:85,r:1},'iyi'],[.35,'Üç saat futbol konuştuk. Hesap hâlâ masada.',{c:-6},'iyi']]]],
    ['Rakibin fiyatını öğren','Hemen kazandırır, sonra yakabilir.',{c:95},[2,[[.4,'Kimse anlamadı. Ben de unuttum. Neydi konu?',{},'iyi'],[.6,'Rakip mahkemeye gitti. Yemek fişi delil sayıldı.',{c:-260,r:-8},'saskin']]]] ] },
  { id:'ropor', w:'ebru', s:'iyi', t:'Okurlarım yeni şirketleri merak ediyor. Gemilerinizde bir gün geçirmek istiyorum, her kapıyı açacak mısınız?', o:[
    ['Her kapıyı aç','Olduğunuz gibi görünürsünüz.',{i:2},[1,[[.65,'Yazım manşet oldu: “Makine dairesinde bile terlik düzeni var.”',{r:6},'iyi'],[.35,'Buzdolabındaki 2019 tarihli yoğurdu yazmak zorundaydım.',{r:-3,m:-2},'dusun']]]],
    ['Önce gemiyi boyat','Vitrin hazırlanır.',{c:-55,k:2,i:0},[1,[[.6,'Gemi güzeldi, boya kokusu da güzeldi. Yazım güzel, uzunluğu orta.',{r:4},'iyi'],[.4,'Boya kurumamıştı. Ceketimin fotoğrafı yazıdan çok okundu.',{r:-2},'kizgin']]]],
    ['Geri çevir','Haber başkasına gider.',{i:-1},[1,[[.5,'Rakibinizin gemisine gittim. Çok konuksever insanlar.',{r:-2},'notr'],[.5,'Yazacak başka konu buldum, bir martı davası.',{},'iyi']]]] ] },
  { id:'sizinti', w:'ebru', s:'dusun', t:'Elimde bir geminizin arkasında yağ izi görünen bir fotoğraf var. Yayımlamadan önce size soruyorum.', o:[
    ['Araştır ve sonucu paylaş','Dalgıç ve örnek alma masrafı çıkar.',{c:-65,r:-1,i:2},[1,[[.7,'Rapor netti: iz yosunmuş. “Şeffaf şirket” diye yazdım.',{r:6},'iyi'],[.3,'Conta kaçırıyormuş. Hatayı kabul edip onardığınızı da yazdım.',{c:-60,r:2},'dusun']]]],
    ['Avukata yönlendir','Resmî yanıt verilir.',{c:-25,i:-1},[1,[[.45,'Avukatınız kibardı. Haberi küçük verdim.',{r:-1},'notr'],[.55,'“Yorum yok” başlığı çok tıklandı.',{r:-5},'kizgin']]]],
    ['Reklam karşılığı haberi durdurmasını iste','Etik değildir.',{c:-40,i:-3},[1,[[.15,'Mesajınızı görmemiş gibi yapıyorum. Bu size son iyiliğim.',{r:-1},'kizgin'],[.85,'Teklifinizin ekran görüntüsü yağ izinden çok konuşuldu.',{r:-10},'kizgin']]]] ] },
  { id:'odul', w:'ebru', s:'iyi', t:'“Yılın Armatörü” gecesi için bir masa ayırdım. Bağışlar denizci çocuklarının bursuna gidiyor.', o:[
    ['Masayı al, burs ver','Bağış yapılır, çevre genişler.',{c:-75,r:2,i:1},[1,[[.7,'Burs verdiğiniz öğrenci sahnede konuştu. Salon ayaktaydı.',{r:4,c:40},'iyi'],[.3,'Ödülü alamadınız ama tatlı büfesinde birinciydiniz.',{r:1},'iyi']]]],
    ['Sadece bursu öde, geceye gitme','Reklamsız iyilik.',{c:-45,m:2},[2,[[.6,'Bursu kimin verdiğini öğrendim. Yazmamak elimde değildi.',{r:5},'iyi'],[.4,'Burs yerine ulaştı. Bunu yalnız biz biliyoruz.',{m:3},'iyi']]]],
    ['Bu yıl katılma','Para kasada kalır.',{},null] ] },
  { id:'yalan', w:'ebru', s:'saskin', t:'Bir kaynağım şirketinizin battığını söylüyor. Doğru mu? Yarın basacağım.', o:[
    ['Hesapları aç','Rakamlar her şeyi gösterir.',{i:1},[1,[[.75,'Rakamlara baktım. Kaynağım meğer rakibinizin yeğeniymiş.',{r:4},'iyi'],[.25,'Rakamlar doğruydu ama borcunuz çok konuşuldu.',{r:-3},'dusun']]]],
    ['Şaka yap: “Batan tek şey bisküvim”','Risklidir ama sevimlidir.',{},[1,[[.55,'O cümle haftanın sözü seçildi. Bisküvi firması size koli yolladı.',{r:3,m:3},'iyi'],[.45,'Okurlar şakayı itiraf sandı. Bir banka müdürü bisküvisiz aradı.',{r:-4},'saskin']]]],
    ['Telefonu kapat','Sessizlik de bir cevaptır.',{i:-2},[1,[[.3,'Haberi doğrulayamadım, basmadım.',{},'notr'],[.7,'“Telefonu kapattı” diye yazdım. Doğruydu.',{r:-5,m:-2},'kizgin']]]] ] },
  { id:'zam', w:'hasan', s:'notr', t:'Ekmek de makarna da zamlandı. Tayfa yüzde sekiz istiyor. Ben de çay istiyorum, uzun konuşacağız.', o:[
    ['Yüzde sekizi ver','Masraf artar, gemide yüz güler.',{c:-110,m:10,i:2},[1,[[.8,'Tayfa bordayı kendi isteğiyle boyadı. Böyle patron az bulunur.',{k:4,r:2},'iyi'],[.2,'Rakip şirket yüzde dokuz verdi. Yine çay koyun.',{m:-4},'dusun']]]],
    ['Yüzde dört ve kesintisiz internet','Orta yol.',{c:-65,m:4,i:1},[1,[[.65,'Herkes ailesiyle görüntülü konuşuyor. Zammı kimse sormuyor.',{m:6},'iyi'],[.35,'İnternet bir gün kesildi, gemide isyan havası esti.',{m:-5,c:-20},'kizgin']]]],
    ['Şimdi olmaz de','Para kasada kalır.',{m:-9,i:-2},[1,[[.35,'Anladılar. Ama bir kenara yazdılar.',{m:-2},'notr'],[.65,'Üç gün iş durdu. Vinç operatörü tavla turnuvasını kazandı.',{c:-170,r:-3},'kizgin']]]] ] },
  { id:'kaza', w:'hasan', s:'kizgin', t:'Güvertede kayan bir arkadaş ucuz atlattı. Kaymaz zemin istiyoruz, posterini değil.', o:[
    ['Bütün gemilere kaymaz zemin','Kazayı kaynağında önler.',{c:-90,m:6,k:3,i:1},[1,[[.85,'Denetçi güverteyi gördü, defterine “örnek gemi” yazdı.',{r:4,c:45},'iyi'],[.15,'Zemin o kadar tutuyor ki aşçı terliğini bırakıp yürüdü.',{m:2},'iyi']]]],
    ['Emniyet eğitimi ver','Ucuzdur, etkisi dikkate bağlıdır.',{c:-30,m:2},[1,[[.55,'Eğitim işe yaradı. Herkes tırabzanı tutuyor, kaptan bile.',{r:2},'iyi'],[.45,'Aynı yerde bir kişi daha kaydı. Bu sefer kolu alçıda.',{c:-110,m:-6,r:-3},'kizgin']]]],
    ['Poster as','Neredeyse bedava.',{c:-2,m:-4,i:-2},[1,[[.2,'Poster güzelmiş. Rüzgâr alana kadar.',{},'notr'],[.8,'Denizci posteri okurken kaydı. Tazminat davası açıldı.',{c:-190,r:-6},'kizgin']]]] ] },
  { id:'kadin', w:'hasan', s:'iyi', t:'Okuldan yeni mezun iki kadın zabit iş arıyor. Notları benden iyi. Benimkiler zaten kötüydü ama yine de çok iyi.', o:[
    ['İşe al ve kamaraları düzenle','Kamara ve eğitim masrafı çıkar.',{c:-40,r:2,i:1},[1,[[.85,'Zabitlerden biri gece vardiyasında çatışmayı önledi. Radarı benden iyi okuyor.',{c:90,r:3,m:3},'iyi'],[.15,'Biri rakipten iyi teklif aldı. Diğeri artık ikinci kaptan yardımcısı.',{m:2},'iyi']]]],
    ['Staj öner','Küçük bir başlangıç.',{c:-12},[1,[[.6,'Stajda herkesi kendilerine hayran bıraktılar, işe aldık.',{r:2,m:3},'iyi'],[.4,'Staj yerine rakipte tam zamanlı işe başladılar. Keşke deseydiniz.',{r:-2},'uzgun']]]] ] },
  { id:'grev', w:'hasan', s:'dusun', t:'Liman işçileri yarın greve çıkıyor. Destek mesajı beklerler. Ben de iki satır yazdım, imza yeri boş.', o:[
    ['Mesajı imzala','İşçiler memnun, liman yönetimi değil.',{m:5,i:2,r:-1},[1,[[.65,'Grev bitince ilk sizin gemi yanaştı. Vefa diye bir şey var.',{c:110,r:2},'iyi'],[.35,'Liman yönetimi küstü, sizi en uzak rıhtıma yazdı.',{c:-70},'uzgun']]]],
    ['İki tarafa da çay yolla','Arabulucu rolü.',{c:-15,i:1},[1,[[.55,'Çay masasında anlaştılar. Adınız tutanağa “çaycı şirket” diye geçti.',{r:4,c:30},'iyi'],[.45,'Çayı içtiler, grevi sürdürdüler.',{c:-35},'notr']]]],
    ['Gemiyi başka rıhtıma çek','Hemen yük alırsınız.',{c:-45,m:-4,i:-2},[1,[[.5,'Zaman kazandınız. Selam veren azaldı.',{c:95},'notr'],[.5,'Orada da greve çıktılar. Dayanışma dedikleri bu.',{c:-60,r:-1},'kizgin']]]] ] },
];
const krkF = G => { const L=owned(G); return clamp(L.reduce((a,s)=>a+scale(s.cls),0)/Math.max(1,L.length)*Math.sqrt(Math.max(1,L.length)/2),.6,4.5); };
const krkPara = (G,c) => Math.round(c*1e3*krkF(G)/1e3)*1e3;
const krkAcik = G => !G.ilk&&!kapali(G,'kim',1)&&!G.over&&!G.bust;
const krkIy = (G,w) => G.kar?.iy[w]||0;
// Para şirketin gelir gider hesabına girer: masraf bakım satırına, gelir diğer gelire yazılır
function krkEt(G,e,w){ const c=krkPara(G,e.c||0); if (c<0){ G.cash+=c; G.qx.maint=(G.qx.maint||0)-c; } else if (c>0){ G.cash+=c; G.qx.gain=(G.qx.gain||0)+c; } if (e.r) G.rep=clamp(G.rep+e.r,5,100); for (const s of owned(G)){ if (e.m) s.mor=clamp((s.mor??70)+e.m,0,100); if (e.y) s.yor=clamp((s.yor??25)+e.y,0,100); if (e.k) s.cond=clamp(s.cond+e.k,30,98); } if (e.i) G.kar.iy[w]=clamp(krkIy(G,w)+e.i,-5,5); return c; }
// Çeyrek başı: önce vadesi gelen sonuçlar, sonra yeni ziyaretçi
function krkGel(G){ const K=G.kar??={iy:{},q:-1,on:null,gec:[],son:[],hist:[]}; if (K.q===G.q||!krkAcik(G)||G.crisis) return K; K.q=G.q; K.son=[]; const r=rng(G.seed,'krk',G.q);
  for (const x of K.gec.filter(x=>x.q<=G.q)){ const E=KRKO.find(e=>e.id===x.id), L=E.o[x.o][3][1], iy=krkIy(G,E.w); let u=rng(G.seed,'son',x.id,x.o)()-iy*.04, i=0; while (i<L.length-1&&(u-=L[i][0])>0) i++; const c=krkEt(G,L[i][2],E.w); K.son.push({id:x.id,o:x.o,i,c}); const h=K.hist.find(h=>h.id===x.id&&h.i==null); if (h) h.i=i; }
  K.gec=K.gec.filter(x=>x.q>G.q); K.on=null; const L=KRKO.filter(e=>!K.hist.some(h=>h.id===e.id)&&(!e.sart||e.sart(G))), once=K.hist.at(-1); if (L.length&&(K.hist.length?r()<.8:1)){ const W=L.filter(e=>!once||e.w!==KRKO.find(z=>z.id===once.id).w); const Z=W.length?W:L, say=e=>K.hist.filter(h=>KRKO.find(z=>z.id===h.id).w===e.w).length, az=Math.min(...Z.map(say)), ilk=Z.filter(e=>e.once); const A=Z.filter(e=>say(e)===az), Y=A.filter(e=>KRZ[e.w]); const H=ilk.length?ilk:Y.length&&rng(G.seed,'krky',G.q)()<.6?Y:A, w=pick(rng(G.seed,'krkw',G.q),[...new Set(H.map(e=>e.w))]); K.on=pick(rng(G.seed,'krke',G.q),H.filter(e=>e.w===w)).id; } return K; }
function krkSec(G,o){ const K=G.kar, E=KRKO.find(e=>e.id===K?.on); if (!E||!E.o[o]) return false; const S=E.o[o], c=krkPara(G,S[2].c||0); if (c<0&&G.cash<-c) return false; krkEt(G,S[2],E.w); K.hist.push({id:E.id,o,q:G.q}); krkYan(G,E,o); if (S[3]) K.gec.push({id:E.id,o,q:G.q+S[3][0]}); K.on=null; return true; }
// Yanıtsız kalan ziyaretçi küser
function krkKapat(G){ const K=G.kar; if (K?.on){ const w=KRKO.find(e=>e.id===K.on).w; K.iy[w]=clamp(krkIy(G,w)-1,-5,5); G.rep=clamp(G.rep-1,5,100); K.on=null; } }

/* ---------- Ekran ---------- */
const krkYaz = (e,c) => [c?`<span class="${c>0?'good':'bad'}">${c>0?'+':'−'}${usd(Math.abs(c))}</span>`:'',e.r?`<span class="${e.r>0?'good':'bad'}">itibar ${e.r>0?'+':'−'}${Math.abs(e.r)}</span>`:'',e.m?`<span class="${e.m>0?'good':'bad'}">moral ${e.m>0?'+':'−'}${Math.abs(e.m)}</span>`:'',e.k?`<span class="${e.k>0?'good':'bad'}">kondisyon ${e.k>0?'+':'−'}${Math.abs(e.k)}</span>`:''].filter(Boolean).join(', ');
const krkGon = v => v>=3?'Sizi seviyor':v>=1?'Size sıcak':v<=-3?'Size çok kızgın':v<=-1?'Size kırgın':'Tarafsız';
function krkBox(){ if (sail||!krkAcik(G)||G.crisis) return ''; const n=G.kar?.q, K=krkGel(G); if (n!==G.q) save(); const kapa=!!K.gor; let h='';
  if (K.gor!==G.q) for (const x of K.son){ const E=KRKO.find(e=>e.id===x.id), W=KRK[E.w], z=E.o[x.o][3][1][x.i], y=krkYaz(z[2],x.c); h+=`<section class="note krkb" aria-label="${W.n}">${yuzSay(W.f,z[3],W.n,z[1])}<p class="mut">Kararınız: ${E.o[x.o][0]}.${y?` Sonucu: ${y}.`:''}</p></section>`; }
  if (h) h+='<p><button data-a="krk-t">Anladım</button></p>';
  if (K.on){ const E=KRKO.find(e=>e.id===K.on), W=KRK[E.w]; h+=`<section class="note krkb" aria-label="${W.n}"><small class="mut">${W.u}. ${krkGon(krkIy(G,E.w))}.</small>${yuzSay(W.f,E.s,W.n,E.t)}${E.o.map((o,i)=>{ const c=krkPara(G,o[2].c||0), y=krkYaz(o[2],c); return `<button class="opt" data-a="krk" data-v="${i}" ${c<0&&G.cash<-c?'disabled':''}><b>${o[0]}</b>${E.ac?'':`<small>${o[1]}${y?` Şimdi: ${y}.`:''}${o[3]?' Sonucu daha sonra belli olur.':''}</small>`}</button>`; }).join('')}</section>`; }
  return h; }
const krkKisi = () => { const K=G.kar; if (!K||!K.hist.length) return ''; return `<h3>Tanıdıklarınız</h3><div class="krl">${Object.entries(KRK).map(([w,W])=>{ const L=K.hist.filter(h=>KRKO.find(e=>e.id===h.id).w===w), v=krkIy(G,w); return `<div>${YUZ.svg(W.f,v>=1?'iyi':v<=-1?'kizgin':'notr',{n:W.n})}<span><b>${W.n}</b><br><span class="mut">${W.u}</span><br><span class="${v>=1?'good':v<=-1?'bad':'mut'}">${L.length?krkGon(v):'Henüz karşılaşmadınız'}</span></span></div>`; }).join('')}</div>`; };
const KRA = { krk(v){ if (krkSec(G,+v)){ const E=KRKO.find(e=>e.id===G.kar.hist.at(-1).id); toast(E.o[+v][3]?'Kararınız not edildi, sonucu ileride göreceksiniz':'Kararınız not edildi'); } save(); render(true); }, 'krk-t'(){ G.kar.gor=G.q; save(); render(true); } };
