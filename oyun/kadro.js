// Altı yeni karakter: deniz avukatı, çarkçıbaşı, rakip armatör, stajyer, liman denetçisi ve bankacı.
// Sesli okunan sözlerde ad ve değişen rakam geçmez. Ziyaret olayları KRKO tablosuna eklenir (karakter.js), yerinde söylenen sözler KRZ içindedir.
Object.assign(KRK,{
  nermin:{ n:'Avukat Nermin', u:'Deniz hukuku avukatı', f:'nermin' }, temel:{ n:'Çarkçıbaşı Temel', u:'Başmühendis', f:'temel' }, korkut:{ n:'Korkut Bey', u:'Rakip armatör', f:'korkut' },
  ece:{ n:'Stajyer Ece', u:'Güverte stajyeri', f:'ece' }, collins:{ n:'Mr. Collins', u:'Liman devleti denetçisi', f:'collins' }, sevda:{ n:'Sevda Hanım', u:'Banka müdürü', f:'sevda' },
});
const KRZ = {
  nermin:{ dava:'Olguları okudum. İşaretlediğim yol en sağlamı. Bu cümle de faturaya dâhil.', gec:'Sürprizi kiracı sevmez, mahkeme hiç sevmez. Varmadan haber verin.', var:'Elinizde yazılı kanıt var. Feshedin, gerisini bana ve faturama bırakın.', yok:'Yük yoldaysa fesih size patlar. Bekleyin, saat zaten sizin lehinize işliyor.', thk:'Hakem gözyaşına değil belgeye bakar. Size zarar veren kâğıdı masaya koymayın.' },
  temel:{ ariza:'Uy, dedum size bu ses hayra alamet değuldur! Göstergelere bakun, ben anahtari getureyim.', tamam:'Oldi bu iş uşağum! Makine barişti, bağa göz kirpti.' },
  korkut:{ yuk:'O yük çok güzeldi. Geçmiş zaman kullanıyorum, çünkü artık benim.', hisse:'Borsada hisselerinizi topluyorum. Genel kurulda bana rahat bir koltuk ayırın.' },
  collins:{ gel:'Good morning. Fenerim yanımda, acelem yok. Önce pas, sonra çay.', tut:'Bu gemi bugün gitmiyor. Ben pası aramadım, pas beni buldu.', az:'Birkaç küçük eksik var. Küçük dedim, önemsiz demedim.', gec:'Hiç eksik bulamadım. Fenerimin pilini değiştirip yine geleceğim.' },
  sevda:{ gel:'Hoş geldiniz canım. Faiz düşük, çay sıcak, yazılar biraz küçük.', miss:'Taksit gelmedi canım. Ben kızmadım, hukuk servisi sizinle tanışmak istiyor.' },
};
// sart: yalnız bu durumda gelir. once: 1 ise öbür ziyaretçilerden önce gelir. ac: soru sorulan olayda doğru cevabın sırası ve açıklaması
KRKO.push(
  { id:'kucuk', w:'nermin', s:'dusun', t:'Sözleşmenizin küçük yazılarını okudum. Kahvem soğudu, hukukum ısındı.', o:[
    ['Maddeyi düzelttir','Avukat ücreti çıkar, açık kapı kapanır.',{c:-35,i:1},[1,[[.8,'Kiracı o maddeden dava açacaktı, açamadı. Sevincinizi de faturaladım.',{c:90,r:2},'iyi'],[.2,'Karşı avukat da okumuş. İki taraf da haklı, ikimiz de pahalıyız.',{c:-15},'notr']]]],
    ['Böyle kalsın','Para gitmez, madde yerinde durur.',{i:-1},[1,[[.45,'Sorun çıkmadı. Şansa fatura kesemiyorum, ne yazık.',{},'dusun'],[.55,'Söylemiştim. “Söylemiştim” demek de ayrıca ücretlidir.',{c:-110,r:-1},'notr']]]] ] },
  { id:'ses', w:'temel', s:'saskin', once:1, sart:G=>G.ships.some(s=>!s.bb&&s.cond<74), t:'Ula uşağum, makine bağa küsti. Bu ses hayra alamet değuldur, durup bi bakayim mi?', o:[
    ['Dur ve bak','Onarım masrafı çıkar, makine kendine gelir.',{c:-60,k:6,i:1},[1,[[.8,'Söktum, sildum, gönlini aldum. Şimdi horon teper gibi çalişayi.',{k:3,m:3},'iyi'],[.2,'Ses radyodan geliyormiş da! Olsun, makine de temizlendi.',{k:2},'saskin']]]],
    ['Sonraki limana kadar idare et','Para gitmez. İlk seferde arıza çıkabilir.',{i:-1},[1,[[.5,'Dinlemedunuz beni. Makine da sizi sorayi, ne diyeyum oğa?',{c:-50,k:-4},'kizgin'],[.5,'Bu sefer idare etti. Ama bağa öyle bi bakti ki uyuyamadum.',{m:-2},'dusun']]]] ] },
  { id:'yag', w:'temel', s:'kizgin', t:'Ula ucuz yağ almişlar! Makineye oni verursem bağa bi daha selam vermez.', o:[
    ['İyi yağ al','Biraz pahalıdır.',{c:-45,i:1},[1,[[.8,'Makine teşekkür etti. Nasil ettuğini bi ben bilurum.',{k:5},'iyi'],[.2,'İyi yağ da pahaliymiş ha! Ama yatak sapasağlamdur.',{k:3},'notr']]]],
    ['Ucuz yağla devam et','Bugün tasarruf edersiniz.',{c:20,i:-1},[1,[[.4,'Bi şey olmadi uşağum. Ama makine unutmadi, ben da unutmadum.',{},'dusun'],[.6,'Yatak sardi! Üç gün makineyle konuştum, zor geldi kendine.',{c:-130,k:-5},'uzgun']]]] ] },
  { id:'muze', w:'korkut', s:'iyi', t:'Siz gemi mi işletiyorsunuz, müze mi? Filonuzu bana satın, bilet derdiniz bitsin.', o:[
    ['Kibarca reddet','Kapı açık kalır.',{r:1},[1,[[.6,'Ret mektubunuzu çerçevelettim. Komik şeyler biriktiririm.',{r:1},'iyi'],[.4,'Reddettiniz, ben de en iyi müşterinizi yemeğe çıkardım.',{c:-60},'iyi']]]],
    ['“Piyasada görüşürüz” de','Mürettebat gururlanır, Korkut Bey kızar.',{m:4,i:-1},[1,[[.5,'Bu çeyrek iyi iş yaptınız. Şans tabii, başka ne olacak?',{c:70,r:2},'kizgin'],[.5,'Görüştük işte. Yükü ben aldım, manzara size kaldı.',{c:-70},'iyi']]]] ] },
  { id:'anlas', w:'korkut', s:'dusun', sart:G=>G.q>=2, t:'Rekabet yorucu iş. Şu hatta fiyatı gizlice birlikte yükseltelim, ne dersiniz?', o:[
    ['Reddet ve rekabet kurumuna bildir','Gizli fiyat anlaşması suçtur.',{r:2,i:-2},[1,[[.8,'Müfettişler kapımda. Sizi dürüst sanıyordum, gerçekten dürüstmüşsünüz.',{c:40,r:3},'kizgin'],[.2,'Kanıt bulamadılar. Ama ben adınızı deftere yazdım.',{},'kizgin']]]],
    ['Anlaş','Hemen kazandırır, yasa dışıdır.',{c:120,i:1},[2,[[.3,'Kimse duymadı. Zaten duyulsa ilk ben konuşurdum.',{r:-1},'iyi'],[.7,'Kurum bastı. Pişmanlık için ilk ben başvurdum, ceza size kaldı.',{c:-330,r:-10},'iyi']]]] ] },
  { id:'laycan', w:'ece', s:'dusun', ac:[1,'Laycan, geminin yükleme limanına varması gereken tarih aralığıdır. Son günü geçen gemiyi kiracı iptal edebilir.'], t:'Laycan ne demek? Kaptana sordum, bana cevap değil çay verdi.', o:[
    ['Limandaki çay molası','',{},[1,[[1,'Defterime öyle yazdım. Bütün güverte bir hafta güldü.',{m:3,r:-1},'uzgun']]]],
    ['Geminin yüklemeye gelmesi gereken tarih aralığı','',{i:1},[1,[[1,'Deftere yazdım, altını da çizdim. Kaptan bile gelip baktı!',{m:3,r:1},'iyi']]]],
    ['Can kurtarma ekibi','',{},[1,[[1,'Defterime öyle yazdım. Bütün güverte bir hafta güldü.',{m:3,r:-1},'uzgun']]]] ] },
  { id:'tce', w:'ece', s:'saskin', ac:[0,'TCE, navlundan yakıt, liman ve kanal giderleri çıkarılıp kalan paranın sefer gününe bölünmesidir. Farklı yükleri böyle karşılaştırırız.'], t:'Günlük kazanç neden navlundan küçük çıkıyor? Aradaki parayı kim yedi?', o:[
    ['Yakıt ve liman gideri düşülür, kalan güne bölünür','',{i:1},[1,[[1,'Hesabı ben yaptım, tuttu! Muhasebe bana artık şüpheyle bakıyor.',{c:20,m:2},'iyi']]]],
    ['Kaptan harçlık alıyor','',{},[1,[[1,'Gidip doğrudan sordum. Artık öğle yemeğini yalnız yiyorum.',{m:-2},'uzgun']]]],
    ['Muhasebe yanlış hesaplıyor','',{},[1,[[1,'Gidip doğrudan sordum. Artık öğle yemeğini yalnız yiyorum.',{m:-2},'uzgun']]]] ] },
  { id:'marka', w:'ece', s:'iyi', ac:[2,'Bordadaki yükleme markası, geminin güvenle batabileceği en derin çizgidir. Markayı aşan gemi limandan kalkamaz ve ceza alır.'], t:'Gemiye biraz daha yük koysak ne olur? Su bana hâlâ uzak görünüyor.', o:[
    ['Olmaz bir şey, koyalım','',{},[1,[[1,'Denetçi çizgiyi benden önce gördü. Defterine adımı da yazdı.',{c:-60,r:-2},'uzgun']]]],
    ['Gemi hızlanır','',{},[1,[[1,'Denetçi çizgiyi benden önce gördü. Defterine adımı da yazdı.',{c:-60,r:-2},'uzgun']]]],
    ['Yükleme markasını aşarız, gemi kalkamaz','',{i:1},[1,[[1,'Çizgiyi okudum, kaptan da aynısını okudu. Bugün benim bayramım!',{m:3,r:1},'iyi']]]] ] },
  { id:'fener', w:'collins', s:'notr', sart:G=>G.q>=1, t:'Geminizi habersiz gezebilir miyim? Hayır derseniz onu da yazarım.', o:[
    ['Buyurun, her yer açık','Gemi olduğu gibi görünür.',{i:1},[1,[[.7,'Rapora “örnek gemi” yazdım. Elim titredi, alışık değilim.',{r:4},'iyi'],[.3,'Buzdolabının arkasında pas buldum. Harika bir gündü.',{c:-45,r:-1},'iyi']]]],
    ['Bir gün süre iste, gemiyi hazırla','Temizlik ve boya masrafı çıkar.',{c:-30,k:2},[1,[[.75,'Her yer boya kokuyor. Altını merak ettim ama geçtiniz.',{r:2},'dusun'],[.25,'Islak boyaya yaslandım. Ceketimi de rapora ekledim.',{c:-20,r:-2},'kizgin']]]],
    ['Pahalı bir kalem hediye et','Denetçiye hediye rüşvet sayılır.',{c:-5,i:-2},[1,[[1,'Kalemle ilk yazdığım şey rüşvet girişiminiz oldu. Güzel yazıyor.',{c:-160,r:-8},'kizgin']]]] ] },
  { id:'limit', w:'sevda', s:'iyi', t:'Canım müşterim, size özel bir limit açtım. Şartlar arkada, minicik yazıyla.', o:[
    ['Önce küçük yazıyı oku','Bir akşamınız gider.',{i:-1},[1,[[.8,'Okudunuz demek. İlk okuyan sizsiniz, dosya ücretini sildim canım.',{c:70,r:1},'saskin'],[.2,'Gözlük masrafınızı ödemiyoruz canım, onu da arkaya yazmıştık.',{c:-5},'iyi']]]],
    ['Hemen imzala','Para bugün gelir, geri ödemesi sonra çıkar.',{c:150,i:2},[1,[[.3,'Borcu kapattık, masraf çıkmadı. Ben de şaşırdım canım.',{c:-150},'saskin'],[.7,'Son maddeyi görmediniz mi? Olsun canım, faturada büyük yazdık.',{c:-250},'iyi']]]],
    ['Teşekkür et, limit isteme','Hiçbir şey bağlanmaz.',{},null] ] },
);

/* ---------- Karakterlerin oyundaki işleri ---------- */
// Kararın yan etkisi: Temel dinlenmezse sıradaki seferde makine arızası çıkar
function krkYan(G,E,o){ if (E.id==='ses'&&o===1) G.tml=1; if (E.ac) G.kar.ac={ q:G.q, id:E.id, ok:o===E.ac[0] }; }
// Çeyrek başı: Korkut Bey bazen en iyi yükü kapar, şirket halka açıksa hisse toplar
function kdTur(G){ G.kork=null; if (!G.solo||G.over||G.bust||G.ilk||G.q<1||kapali(G,'rel',2)) return; const r=rng(G.seed,'korkut',G.q), a=r(), b=r(), iy=krkIy(G,'korkut');
  if (a<.3-iy*.06){ const s=G.ships.filter(x=>qEnd(G)-x.avail>20).sort((x,y)=>x.avail-y.avail)[0], m=mk(G), L=s?cargoesFor(G,s).filter(c=>!c.coa&&!G.nego[c.id]&&!fits(s,c)).map(c=>({c,x:calc(s,c,c.open,defOpt(s),m)})).filter(z=>!z.x.late&&!z.x.blocked).sort((p,q)=>q.x.tce-p.x.tce):[]; if (L.length>=5){ const c=L[0].c; G.taken[c.id]='rakip'; G.kork={ q:G.q, g:c.cg, a:c.load, b:c.disch }; } }
  const B=G.brs; if (B?.ipo&&B.hlk>0){ B.kor=Math.min(B.hlk,(B.kor||0)+3+Math.round(b*3)); if (B.kor>=KORP) B.gv=clamp(B.gv-4,0,100); } }
const KORP=20; // Korkut Bey'in genel kurulda size karşı oy kullanmaya başladığı pay, yüzde
const korPay = G => Math.min(G.brs?.kor||0,G.brs?.hlk||0), korFiy = (G,n) => brsX(G).px.b*n/100*1.1;
function korAl(G){ const B=brsX(G), n=Math.min(5,korPay(G)), c=korFiy(G,n); if (!(n>0)||G.cash<c||G.crisis||G.over) return 0; G.cash-=c; B.kor=korPay(G)-n; B.hlk-=n; B.gv=clamp(B.gv+n*.8,0,100); if (biz(G)>=50) B.uy=0; return c; }
// Nermin'in görüşü: bir kez ödenir, o dosyada açık kalır
const nerPay = G => -krkPara(G,-12), nerVar = (G,k) => (G.nrm||[]).includes(k);
function nerSor(G,k){ const c=nerPay(G); if (nerVar(G,k)||G.cash<c||G.over) return 0; G.cash-=c; G.qx.law=(G.qx.law||0)+c; (G.nrm??=[]).push(k); return c; }

/* ---------- Ekran ---------- */
const kdSoz = (w,k,mood='notr') => yuzSay(KRK[w].f,mood,KRK[w].n,KRZ[w][k]);
const nerKutu = (k,soz) => nerVar(G,k)?`<div class="note">${kdSoz('nermin',soz)}</div>`:`<p><button data-a="ner" data-v="${esc(k)}" ${G.cash<nerPay(G)?'disabled':''}>Avukat Nermin’e danış, ${usd(nerPay(G))}</button></p>`;
const kdYaz = () => `<button data-a="kd-t">Anladım</button>`;
function kdBox(){ if (sail||G.over||G.bust) return ''; const A=G.kar?.ac, k=G.kork; let h='';
  if (A&&A.q===G.q&&!A.gor){ const E=KRKO.find(e=>e.id===A.id); h+=`<section class="note krkb" aria-label="Ece’nin defteri"><p><b>${A.ok?'<span class="good">Doğru cevap.</span>':'<span class="bad">Bu cevap yanlış.</span>'}</b> ${E.ac[1]}</p>${kdYaz()}</section>`; }
  if (k&&k.q===G.q&&!k.gor) h+=`<section class="note krkb" aria-label="Korkut Bey">${kdSoz('korkut','yuk','iyi')}<p class="mut">Kapılan yük: ${lc(CARGOS[k.g].n)}, ${PORT[k.a].name} – ${PORT[k.b].name}.</p>${kdYaz()}</section>`; return h; }
function korKutu(){ const n=korPay(G); if (!n) return ''; const z=Math.min(5,n), c=korFiy(G,z); return `<section class="note" aria-label="Korkut Bey">${kdSoz('korkut','hisse',n>=KORP?'iyi':'dusun')}<p>Korkut Bey’in payı <b>${pct(n/100)}</b>. ${n>=KORP?'Genel kurulda size karşı oy veriyor, ortakların güveni her çeyrek düşüyor.':`Payı ${pct(KORP/100)} olunca genel kurulda size karşı oy vermeye başlar.`}</p><button data-a="kor-al" ${G.cash<c||G.crisis?'disabled':''}>Korkut Bey’den ${pct(z/100)} hisse al, ${mln(c,2)}</button></section>`; }
const KDA = { 'kd-t'(){ if (G.kar?.ac) G.kar.ac.gor=1; if (G.kork) G.kork.gor=1; save(); render(true); }, ner(k){ const c=nerSor(G,k); if (c) toast(`Nermin görüşünü yazdı, ${usd(c)}`); save(); render(true); }, 'kor-al'(){ const c=korAl(G); if (c) toast(`Korkut Bey’den hisse alındı, ${mln(c,2)}`); save(); render(true); } };
