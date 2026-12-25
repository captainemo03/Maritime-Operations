# Ada ve burun kataloğu: game/yerler.js dosyasını ve İngilizce karşılıklarını üretir. python3 arac/yerler.py
# satır: kimlik|ad|İngilizce ad|enlem|boylam|tür|en|derinlik|yükseklik|renk|ekler|bilgi|İngilizce bilgi
# tür: tepe, sira (dağlık), volkan, kaya, duz, masa, karst, kemer ; renk: y yeşil, k kuru ot, c çöl, g gri kaya, b beyaz kireç, r kızıl, t tropik ; o: önem (1 en önemli)
D='''
buyukada|Büyükada|Buyukada|40.86|29.12|tepe|760|330|120|y|ev40 fay|İstanbul Adaları'nın en büyüğüdür. Tepesi 202 metredir.|The largest of the Princes' Islands off Istanbul. Its summit is 202 metres.|1
heybeli|Heybeliada|Heybeliada|40.877|29.093|tepe|560|280|95|y|ev30|İstanbul Adaları'nın ikinci büyüğüdür. Deniz Lisesi yıllarca burada eğitim verdi.|The second largest of the Princes' Islands. The Naval High School was here for many years.|2
kinali|Kınalıada|Kinaliada|40.909|29.05|tepe|430|230|78|k|ev26 anten|İstanbul'a en yakın adadır. Adını kızıla çalan toprağından alır.|The closest of the islands to Istanbul. It is named after its reddish soil.|2
marmaraa|Marmara Adası|Marmara Island|40.62|27.62|sira|1050|380|190|k|ev24 mermer|Marmara Denizi'ne adını veren mermer burada çıkar.|The marble that gave the Sea of Marmara its name is quarried here.|1
gokceada|Gökçeada|Gokceada|40.17|25.85|sira|1150|400|190|k|ev14 yel|Türkiye'nin en büyük adasıdır. Çanakkale Boğazı'nın girişine yakındır.|The largest island of Türkiye, near the entrance to the Dardanelles.|1
bozcaada|Bozcaada|Bozcaada|39.83|26.03|tepe|760|330|52|k|ev22 kale yel|Çanakkale Boğazı'nın hemen güneyindedir. Kalesi ve bağlarıyla bilinir.|Just south of the Dardanelles, known for its castle and vineyards.|1
midilli|Midilli|Lesbos|39.17|26.3|sira|1350|420|230|y|ev30 sel|Aliağa yolunda geçilen Yunan adasıdır. Zeytinlikleriyle ünlüdür.|A Greek island passed on the way to Aliaga, famous for its olive groves.|1
sakiz|Sakız Adası|Chios|38.4|26.0|sira|1250|400|250|k|ev24 sel|Damla sakızı bu adada üretilir.|Mastic is produced on this island.|1
sisam|Sisam|Samos|37.75|26.75|sira|1250|420|290|y|ev24 sel|Kuşadası'nın karşısındadır. En yüksek yeri 1.434 metredir.|It faces Kusadasi. Its highest point is 1,434 metres.|1
guvercin|Güvercinada|Pigeon Island|37.863|27.249|kaya|210|150|22|k|kale sel yol|Kuşadası'na dar bir yolla bağlıdır. Üstünde eski bir kale vardır.|Linked to Kusadasi by a causeway and crowned by an old castle.|1
kizkalesi|Kızkalesi|Kizkalesi|36.456|34.148|duz|190|130|3|k|kizkale|Mersin kıyısının açığındaki kale denizin ortasında durur.|This castle stands in the sea off the coast near Mersin.|1
salamina|Salamina|Salamis|37.93|23.48|sira|1050|360|130|k|ev34|Pire'nin hemen batısındadır. MÖ 480'de ünlü deniz savaşı burada yapıldı.|Just west of Piraeus. The famous naval battle of 480 BC was fought here.|1
egina|Egina|Aegina|37.72|23.5|volkan|900|400|190|k|ev26 sel|Pire'ye gelen gemilerin geçtiği adadır. Antep fıstığıyla tanınır.|Ships bound for Piraeus pass this island, known for its pistachios.|1
girit|Girit|Crete|35.3|24.6|sira|1700|480|360|k|ev26 kar sel|Doğu Akdeniz'in ortasındaki büyük adadır. Dağları 2.450 metreyi aşar.|The great island in the middle of the eastern Mediterranean. Its mountains exceed 2,450 metres.|1
kibris|Kıbrıs|Cyprus|34.75|32.6|sira|1650|460|270|k|ev30 agac|Akdeniz'in üçüncü büyük adasıdır. Limasol önemli bir gemi yönetim merkezidir.|The third largest island in the Mediterranean. Limassol is a major ship management centre.|1
rodos|Rodos|Rhodes|36.2|28.0|sira|1300|420|210|y|ev30 kale|Ege ile Akdeniz arasındaki geçişin doğusundadır.|It lies on the eastern side of the passage between the Aegean and the Mediterranean.|1
karpat|Karpatos|Karpathos|35.6|27.15|sira|1100|330|240|k|ev16|Girit ile Rodos arasındaki geçidin adasıdır.|The island in the passage between Crete and Rhodes.|2
cuha|Çuha Adası|Kythira|36.23|23.0|tepe|950|360|130|k|ev18 fen|Mora'nın güneyinden dönen gemiler bu adanın önünden geçer.|Ships rounding the south of the Peloponnese pass this island.|1
malta|Malta|Malta|35.9|14.4|masa|1200|400|62|b|ev60 kale|Sicilya Kanalı'nın ortasındadır. Gemi tescilinde Avrupa'nın en büyük bayraklarındandır.|In the middle of the Sicily Channel. It is one of the largest ship registers in Europe.|1
etna|Sicilya ve Etna|Sicily and Mount Etna|37.6|15.1|volkan|2100|620|430|k|ev30 kar duman|Etna 3.300 metreyi aşar ve Avrupa'nın en etkin yanardağıdır.|Etna rises above 3,300 metres and is Europe's most active volcano.|1
stromb|Stromboli|Stromboli|38.79|15.21|volkan|620|460|270|g|ev10 duman|Gece parlayan lavı yüzünden denizciler ona Akdeniz'in feneri der.|Sailors call it the lighthouse of the Mediterranean because its lava glows at night.|1
pantel|Pantelleria|Pantelleria|36.78|12.0|volkan|850|360|200|k|ev16|Sicilya ile Tunus arasındaki yanardağ adasıdır.|A volcanic island between Sicily and Tunisia.|1
galit|Galite Adaları|Galite Islands|37.53|8.93|kaya|620|260|130|k|fen|Tunus'un kuzeyindeki ıssız kayalık adalardır.|Uninhabited rocky islands north of Tunisia.|2
sardin|Sardinya|Sardinia|38.95|8.7|sira|1600|440|240|k|ev20|Akdeniz'in ikinci büyük adasıdır.|The second largest island in the Mediterranean.|2
ibiza|İbiza|Ibiza|38.95|1.4|sira|1000|360|140|k|ev24|Barselona ile Cebelitarık arasındaki yolun yanındadır.|It lies beside the route between Barcelona and Gibraltar.|2
alboran|Alboran Adası|Alboran Island|35.94|-3.04|masa|360|140|15|c|fen|Üstünde yalnız bir fener bulunan küçük, düz bir adadır.|A small, flat island with only a lighthouse on it.|1
habibas|Habibas Adaları|Habibas Islands|35.72|-1.13|kaya|520|230|90|c|fen|Vahran açığındaki volkanik kayalıklardır.|Volcanic islets off Oran.|2
cebel|Cebelitarık Kayası|Rock of Gibraltar|36.13|-5.34|cebel|900|330|290|b|ev40|426 metrelik kireçtaşı kaya, Akdeniz'in batı kapısını gösterir.|This 426 metre limestone rock marks the western gate of the Mediterranean.|1
musa|Musa Dağı|Jebel Musa|35.9|-5.42|sira|1300|420|330|g||Cebelitarık Boğazı'nın Afrika yakasındadır. Yüksekliği 851 metredir.|On the African side of the Strait of Gibraltar, 851 metres high.|1
kaliakra|Kaliakra Burnu|Cape Kaliakra|43.36|28.47|masa|1000|300|72|r|fen|Varna'nın kuzeyindeki 70 metrelik kızıl kayalıklardır.|Reddish cliffs 70 metres high, north of Varna.|1
matapan|Matapan Burnu|Cape Matapan|36.39|22.48|sira|1200|380|170|k|fen|Yunanistan anakarasının en güney ucudur.|The southern tip of mainland Greece.|1
siveluk|Kefalonya|Cephalonia|38.2|20.5|sira|1200|400|290|y|ev16 kar|Adriyatik'e çıkan gemilerin doğusunda kalan İyon adasıdır.|An Ionian island passed on the way up to the Adriatic.|2
tiran|Tiran Adası|Tiran Island|27.95|34.55|sira|850|330|170|c||Akabe Körfezi'nin ağzındadır. Gemiler yanındaki dar geçidi kullanır.|It lies at the mouth of the Gulf of Aqaba. Ships use the narrow passage beside it.|1
firavun|Firavun Adası|Pharaoh's Island|29.463|34.859|kaya|270|150|30|c|kale|Akabe yolunda, üstünde ortaçağ kalesi bulunan küçük bir adadır.|A small island with a medieval castle on the way to Aqaba.|1
sedvan|Şedvan Adası|Shadwan Island|27.5|34.0|sira|1050|320|150|c|fen|Süveyş Körfezi'nin ağzındadır.|It lies at the mouth of the Gulf of Suez.|1
zebercet|Zebercet Adası|Zabargad Island|23.61|36.2|tepe|600|280|120|c||Antik çağın peridot taşları bu Kızıldeniz adasından çıkardı.|The peridot gems of antiquity came from this Red Sea island.|1
tair|Cebel Tair|Jabal al-Tair|15.55|41.83|volkan|640|400|150|g|fen duman|2007'de patlayan Kızıldeniz yanardağıdır.|A Red Sea volcano that erupted in 2007.|1
hanis|Hanış Adaları|Hanish Islands|13.75|42.75|sira|950|340|190|g|fen|Kızıldeniz'in güneyinde, geçiş yolunun yanındaki volkanik adalardır.|Volcanic islands beside the shipping lane in the southern Red Sea.|1
perim|Meyyun Adası|Perim Island|12.66|43.42|masa|800|330|45|g|fen|Babülmendep Boğazı'nı ikiye böler.|It divides the Bab el-Mandeb Strait in two.|1
musha|Musha Adası|Moucha Island|11.72|43.2|duz|620|260|6|c|pal fen|Cibuti'nin önündeki mercan adasıdır.|A coral island off Djibouti.|1
sokotra|Sokotra|Socotra|12.5|53.9|sira|1500|430|310|c|ejder|Şemsiye biçimli ejderha ağaçları yalnız burada yetişir.|The umbrella-shaped dragon's blood trees grow only here.|1
halani|Hallaniyat Adaları|Hallaniyat Islands|17.5|56.05|sira|900|330|180|c||Umman'ın Arap Denizi'ndeki kayalık adalarıdır.|Rocky Omani islands in the Arabian Sea.|1
masira|Masira Adası|Masirah Island|20.4|58.8|sira|1200|330|110|c||Umman'ın en büyük adasıdır.|The largest island of Oman.|1
musandam|Musandam Burnu|Musandam Peninsula|26.37|56.4|sira|1500|460|330|r|fen|Hürmüz Boğazı'nın güney yakasındaki dik kayalıklardır.|The steep cliffs on the southern side of the Strait of Hormuz.|1
hurmuz|Hürmüz Adası|Hormuz Island|27.06|56.46|sira|760|330|110|r|kale|Kızıl toprağıyla bilinir. Boğaza adını veren adadır.|Known for its red soil. The strait is named after it.|2
kesm|Keşm Adası|Qeshm Island|26.7|55.9|masa|1600|420|95|c||Basra Körfezi'nin en büyük adasıdır.|The largest island in the Gulf.|1
sirbunair|Sir Bu Nair|Sir Bu Nair|25.23|54.22|duz|560|280|22|c|pal|Dubai açığında deniz kaplumbağalarının yumurtladığı adadır.|An island off Dubai where sea turtles nest.|2
palmiyead|Palm Jumeirah|Palm Jumeirah|25.117|55.133|palmiye|1100|420|5|c||Denizden taranan kumla yapılan, palmiye biçimli yapay adadır.|A palm-shaped artificial island built with dredged sand.|1
halul|Halul Adası|Halul Island|25.67|52.41|tepe|480|240|50|c|tank4 fen|Katar'ın açık deniz petrolü burada depolanır ve yüklenir.|Qatar's offshore oil is stored and loaded here.|1
bahreyn|Bahreyn|Bahrain|26.1|50.6|duz|1400|380|9|c|kule12 pal|Ras Tanura'nın komşusu olan ada ülkesidir.|The island country next to Ras Tanura.|1
feyleke|Feyleke Adası|Failaka Island|29.44|48.33|duz|900|300|6|c|pal ev10|Kuveyt'in açığındadır. Büyük İskender döneminden kalıntılar taşır.|Off Kuwait, with remains from the time of Alexander the Great.|1
bubiyan|Bubiyan Adası|Bubiyan Island|29.65|48.3|duz|1500|380|4|c||Basra yolundaki alçak ve çamurlu adadır.|A low, muddy island on the approach to Basra.|2
minicoy|Minikoy|Minicoy|8.28|73.05|duz|900|230|4|t|pal40 fen|Hint Okyanusu geçiş yolundaki mercan adasıdır. Feneri 1885'ten beri yanar.|A coral island on the Indian Ocean route. Its lighthouse has burned since 1885.|1
dondra|Dondra Burnu|Dondra Head|5.92|80.59|tepe|1000|320|38|t|pal40 fen|Sri Lanka'nın en güney ucudur. Doğu ile batı arasındaki gemiler buradan döner.|The southern tip of Sri Lanka, where ships between east and west turn.|1
nikobar|Büyük Nikobar|Great Nicobar|6.9|93.8|sira|1500|420|220|t|agac|Malakka Boğazı'na girişin işaretidir.|It marks the approach to the Strait of Malacca.|1
sabang|We Adası|Weh Island|5.83|95.3|volkan|850|380|210|t|agac pal|Sumatra'nın kuzey ucundaki volkanik adadır.|A volcanic island at the northern tip of Sumatra.|1
sandvip|Sandvip Adası|Sandwip Island|22.48|91.45|duz|1300|360|4|t|pal ev16|Chattogram'ın karşısındaki alçak delta adasıdır.|A low delta island opposite Chattogram.|1
kutub|Kutubdia Adası|Kutubdia Island|21.82|91.86|duz|1000|300|4|t|pal fen|Chattogram demir sahasının güneyindedir. Feneri gemilere yol gösterir.|South of the Chattogram anchorage. Its lighthouse guides ships in.|1
penang|Penang|Penang|5.4|100.25|sira|1200|420|250|t|agac kule14|Malakka Boğazı'nın kuzeyindeki eski ticaret limanıdır.|An old trading port in the north of the Strait of Malacca.|1
karimun|Karimun Adası|Karimun Island|1.1|103.37|sira|950|360|170|t|agac|Singapur Boğazı'nın batı girişindedir.|At the western entrance of the Singapore Strait.|1
sentosa|Sentosa|Sentosa|1.249|103.83|tepe|800|300|48|t|agac pal kule6|Singapur'un güneyindeki eğlence adasıdır.|The resort island south of Singapore.|1
bukom|Bukom Adası|Pulau Bukom|1.232|103.768|duz|780|320|5|t|tank12 baca|Singapur'un en eski petrol rafinerisi bu adadadır.|Singapore's oldest oil refinery is on this island.|1
raffles|Raffles Feneri|Raffles Lighthouse|1.16|103.741|kaya|150|100|10|t|fen pal|1855'ten beri Singapur Boğazı'nın batısını gösterir.|It has marked the west of the Singapore Strait since 1855.|1
bintan|Bintan Adası|Bintan Island|1.15|104.5|tepe|1300|380|110|t|agac pal|Singapur Boğazı'nın doğu çıkışının güneyindedir.|South of the eastern exit of the Singapore Strait.|2
anambas|Anambas Adaları|Anambas Islands|3.15|106.25|sira|950|360|180|t|agac pal|Güney Çin Denizi'ne çıkan yolun yanındadır.|Beside the route up into the South China Sea.|1
natuna|Natuna Adası|Natuna Island|3.95|108.2|sira|1100|380|260|t|agac|Çevresinde büyük doğal gaz yatakları vardır.|There are large natural gas fields around it.|2
conson|Con Son Adası|Con Son Island|8.69|106.6|sira|900|350|200|t|agac fen|Vietnam'ın güneyindeki rota işaretidir.|A landmark on the route south of Vietnam.|1
halong|Ha Long Körfezi|Ha Long Bay|20.85|107.12|karst|1500|460|150|t||Hai Phong yolundaki kireçtaşı kuleleri UNESCO Dünya Mirası'dır.|The limestone towers near Hai Phong are a UNESCO World Heritage Site.|1
catba|Cat Ba Adası|Cat Ba Island|20.75|107.02|karst|1200|420|190|t|agac|Hai Phong'un önündeki ormanlık karst adasıdır.|A forested karst island off Hai Phong.|1
lantau|Lantau Adası|Lantau Island|22.24|113.92|sira|1400|420|300|y|agac buda ev14|Hong Kong'un en büyük adasıdır. Tepesinde dev Buda heykeli oturur.|The largest island of Hong Kong. A giant Buddha sits on its hills.|1
lamma|Lamma Adası|Lamma Island|22.2|114.12|sira|850|330|140|y|agac baca|Üç uzun bacalı elektrik santraliyle tanınır.|Recognised by the three tall chimneys of its power station.|1
vanshan|Wanshan Adaları|Wanshan Islands|21.95|113.72|sira|900|330|170|y|agac|İnci Nehri ağzına gelen gemiler bu adaların arasından geçer.|Ships bound for the Pearl River pass between these islands.|1
pingchau|Ping Chau|Ping Chau|22.54|114.43|masa|520|220|28|y|agac|Yantian'ın karşısındaki, ince katmanlı kayalardan oluşan adadır.|An island of thinly layered rock opposite Yantian.|1
putuo|Putuo Dağı|Mount Putuo|30.0|122.39|tepe|800|340|130|y|agac guan ev12|Denize bakan 33 metrelik Guanyin heykeliyle ünlü Zhoushan adasıdır.|A Zhoushan island famous for its 33 metre Guanyin statue facing the sea.|1
yangshan|Yangshan Adaları|Yangshan Islands|30.62|122.07|kaya|1150|340|90|g|vinc|Şanghay'ın derin su konteyner limanı bu kayalık adaların arasına kuruldu.|Shanghai's deep-water container port was built between these rocky islands.|1
shengsi|Shengsi Adaları|Shengsi Islands|30.72|122.45|sira|950|340|120|y|ev12 fen|Yangtze ağzının güneyindeki balıkçı adalarıdır.|Fishing islands south of the Yangtze mouth.|2
xiaoq|Küçük Qingdao|Little Qingdao|36.053|120.32|tepe|260|160|22|y|fen agac|Qingdao körfezindeki beyaz fenerli küçük adadır.|A small island with a white lighthouse in Qingdao Bay.|1
jeju|Jeju Adası|Jeju Island|33.36|126.53|volkan|1800|480|300|y|agac kar ev14|Ortasındaki Hallasan 1.947 metredir ve Güney Kore'nin en yüksek dağıdır.|Hallasan in its centre is 1,947 metres, the highest mountain in South Korea.|1
tsushima|Tsushima|Tsushima|34.4|129.3|sira|1400|380|170|y|agac|Kore ile Japonya arasındaki boğazın ortasındadır.|In the middle of the strait between Korea and Japan.|1
ulleung|Ulleungdo|Ulleungdo|37.5|130.87|volkan|800|420|280|y|agac fen|Pohang'ın açığında, denizden dik yükselen volkanik adadır.|A volcanic island rising steeply from the sea off Pohang.|2
yaku|Yakushima|Yakushima|30.35|130.5|sira|1100|440|350|y|agac|Binlerce yıllık sedir ağaçları vardır. Dağları 1.900 metreyi aşar.|Home to cedars thousands of years old. Its mountains exceed 1,900 metres.|1
oshima|İzu Oshima|Izu Oshima|34.73|139.4|volkan|850|420|190|y|agac duman|Tokyo Körfezi'nin önündeki etkin yanardağdır.|An active volcano off Tokyo Bay.|1
inubo|İnubo Burnu|Cape Inubo|35.71|140.87|masa|800|260|32|y|fen ruzgar|Kashima'nın güneyindeki burundur. Beyaz feneri 1874'te yakıldı.|A cape south of Kashima. Its white lighthouse was first lit in 1874.|1
krakatau|Krakatau|Krakatoa|-6.1|105.42|volkan|800|460|260|g|duman agac|1883'teki patlaması dünyanın öbür ucundan duyuldu.|Its 1883 eruption was heard thousands of kilometres away.|1
bali|Bali ve Agung Dağı|Bali and Mount Agung|-8.35|115.5|volkan|1700|520|420|t|agac pal|Agung 3.000 metreyi aşar. Lombok Boğazı'nın batısındadır.|Agung rises above 3,000 metres on the western side of the Lombok Strait.|1
lombok|Lombok ve Rinjani|Lombok and Mount Rinjani|-8.42|116.4|volkan|1700|520|440|t|agac|Rinjani 3.726 metredir. Büyük cevher gemileri Lombok Boğazı'nı kullanır.|Rinjani is 3,726 metres high. Large ore carriers use the Lombok Strait.|1
noel|Christmas Adası|Christmas Island|-10.48|105.63|masa|900|360|110|t|agac|Milyonlarca kızıl yengeç her yıl denize göç eder.|Millions of red crabs migrate to the sea here every year.|1
laut|Laut Adası|Laut Island|-3.7|116.1|sira|1200|380|150|t|agac|Borneo'nun güneydoğusundaki kömür yükleme bölgesidir.|A coal loading area off south-east Borneo.|1
seribu|Bin Adalar|Thousand Islands|-5.6|106.55|duz|520|200|4|t|pal30|Cakarta'nın kuzeyindeki küçük mercan adalarıdır.|Small coral islands north of Jakarta.|2
torres|Perşembe Adası|Thursday Island|-10.58|142.22|tepe|720|320|70|t|agac ev12|Torres Boğazı'nın merkezidir. Boğazdan geçen gemiler kılavuz alır.|The centre of the Torres Strait, where ships take a pilot.|1
timor|Timor|Timor|-9.2|125.0|sira|1700|460|330|k||Avustralya'nın kuzeyindeki dağlık adadır.|The mountainous island north of Australia.|2
finucane|Finucane Adası|Finucane Island|-20.3|118.55|duz|1000|320|7|r|cevher|Port Hedland'ın karşı kıyısındaki cevher yükleme adasıdır.|The ore loading island across the harbour from Port Hedland.|1
rottnest|Rottnest Adası|Rottnest Island|-32.0|115.52|tepe|1100|330|32|k|fen ruzgar|Güler yüzlü kuokkaların yaşadığı adadır.|The home of the smiling quokka.|1
garden|Garden Adası|Garden Island|-32.2|115.68|duz|1100|260|16|k|agac|Kwinana'yı açık denizden korur. Bir donanma üssü vardır.|It shelters Kwinana from the open sea and hosts a naval base.|1
curtis|Curtis Adası|Curtis Island|-23.72|151.25|tepe|1300|380|80|y|agac tank5|Gladstone'un sıvılaştırılmış doğal gaz tesisleri bu adadadır.|Gladstone's LNG plants are on this island.|1
heron|Heron Adası|Heron Island|-23.44|151.91|duz|520|200|4|t|agac|Büyük Set Resifi'nin güneyindeki mercan adasıdır.|A coral cay in the south of the Great Barrier Reef.|1
nobbys|Nobbys Burnu|Nobbys Head|-32.918|151.798|kaya|330|190|38|k|fen yol|Newcastle'ın girişini 1858'den beri bu fener gösterir.|Its lighthouse has marked the entrance to Newcastle since 1858.|1
leeuwin|Leeuwin Burnu|Cape Leeuwin|-34.37|115.14|tepe|1000|320|38|k|fen|Hint Okyanusu ile Güney Okyanusu'nun buluştuğu burundur.|The cape where the Indian and Southern Oceans meet.|1
wilson|Wilson Burnu|Wilsons Promontory|-39.1|146.4|sira|1200|400|230|y|fen agac|Avustralya anakarasının en güney ucudur.|The southern tip of the Australian mainland.|1
madagas|Madagaskar|Madagascar|-25.55|45.5|sira|1800|460|190|k|baobab|Dünyanın dördüncü büyük adasıdır.|The fourth largest island in the world.|1
ambre|Amber Burnu|Cap d'Ambre|-12.0|49.3|sira|1200|380|120|k|fen|Madagaskar'ın kuzey ucudur.|The northern tip of Madagascar.|1
komor|Büyük Komor|Grande Comore|-11.7|43.3|volkan|1300|480|370|t|agac duman|Karthala yanardağı 2.361 metredir.|The Karthala volcano is 2,361 metres high.|1
reunion|Réunion|Reunion|-21.1|55.5|volkan|1300|500|410|t|agac duman|Piton de la Fournaise dünyanın en etkin yanardağlarındandır.|Piton de la Fournaise is one of the most active volcanoes in the world.|1
mauri|Mauritius|Mauritius|-20.3|57.55|sira|1300|420|230|t|agac pal|Dodo kuşunun yaşadığı adaydı.|It was the home of the dodo.|1
zanzibar|Zanzibar|Zanzibar|-6.15|39.25|duz|1300|360|14|t|pal40 ev24|Baharat adası olarak bilinir. Yelkenli dhow'lar hâlâ yük taşır.|Known as the spice island. Sailing dhows still carry cargo here.|1
pemba|Pemba Adası|Pemba Island|-5.15|39.75|tepe|1100|350|34|t|pal30|Karanfiliyle ünlü adadır. Mombasa'nın güneyindedir.|South of Mombasa and famous for its cloves.|1
mombasa|Mombasa Adası|Mombasa Island|-4.055|39.67|duz|1200|340|15|t|pal30 kale ev30|Eski şehir ve İsa Kalesi bu adadadır.|The old town and Fort Jesus are on this island.|1
inhaca|İnhaca Adası|Inhaca Island|-26.02|32.95|tepe|1000|330|45|t|fen pal|Maputo Körfezi'nin ağzındadır.|It lies at the mouth of Maputo Bay.|1
umhlanga|Umhlanga Feneri|Umhlanga Lighthouse|-29.728|31.086|duz|900|280|12|y|fen kule10|Durban'ın kuzeyindeki kırmızı beyaz fenerdir.|The red and white lighthouse north of Durban.|1
agulhas|Agulhas Burnu|Cape Agulhas|-34.83|20.0|tepe|1300|360|75|k|fen|Afrika'nın en güney ucudur. Atlas ile Hint Okyanusu burada ayrılır.|The southern tip of Africa, where the Atlantic and Indian Oceans divide.|1
umit|Ümit Burnu|Cape of Good Hope|-34.36|18.48|sira|1300|400|210|k|fen|Süveyş kapanınca gemiler buradan dolaşır.|Ships go round here when Suez is closed.|1
robben|Robben Adası|Robben Island|-33.807|18.37|duz|950|330|12|k|fen ev14|Nelson Mandela burada 18 yıl tutuldu.|Nelson Mandela was imprisoned here for 18 years.|1
jutten|Jutten Adası|Jutten Island|-33.083|17.955|kaya|520|220|38|g||Saldanha Körfezi'nin ağzındaki deniz kuşu adasıdır.|A seabird island at the mouth of Saldanha Bay.|1
malgas|Malgas Adası|Malgas Island|-33.053|17.925|duz|330|180|9|b||On binlerce sümsük kuşu yüzünden beyaz görünür.|It looks white because of tens of thousands of gannets.|1
mussulo|Luanda Adası|Ilha de Luanda|-8.79|13.23|duz|1300|200|4|c|pal30 kule8|Luanda'yı okyanustan ayıran ince kum şerididir.|The thin strip of sand that separates Luanda from the ocean.|1
helena|Saint Helena|Saint Helena|-15.96|-5.7|sira|900|380|240|g|ev8|Napolyon son yıllarını burada geçirdi.|Napoleon spent his last years here.|1
ascension|Ascension Adası|Ascension Island|-7.95|-14.36|volkan|850|400|230|r||Atlas Okyanusu'nun ortasındaki volkanik adadır.|A volcanic island in the middle of the Atlantic.|1
alcatraz|Alcatraz Adası|Ile Alcatraz|10.63|-15.38|kaya|230|130|9|b||Kamsar açığındaki kuş adasıdır.|A bird island off Kamsar.|1
goree|Gorée Adası|Goree Island|14.667|-17.398|masa|480|190|26|c|goree kale|Köle ticaretinin anısını yaşatan UNESCO Dünya Mirası adasıdır.|A UNESCO World Heritage island that keeps the memory of the slave trade.|1
madel|Madeleine Adaları|Madeleine Islands|14.654|-17.47|kaya|380|190|32|g||Dakar'ın önündeki volkanik milli parktır.|A volcanic national park off Dakar.|2
fogo|Fogo|Fogo|14.95|-24.35|volkan|900|480|390|g|duman ev8|Yeşil Burun Adaları'nın 2.829 metrelik yanardağıdır.|The 2,829 metre volcano of Cape Verde.|2
antao|Santo Antão|Santo Antao|17.05|-25.15|sira|1100|400|290|c||Yeşil Burun Adaları'nın kuzeybatı ucundadır.|At the north-western end of Cape Verde.|1
tenerif|Tenerife ve Teide|Tenerife and Teide|28.27|-16.6|volkan|1700|540|460|k|kar ev30|Teide 3.715 metredir ve İspanya'nın en yüksek dağıdır.|Teide is 3,715 metres high, the highest mountain in Spain.|1
grancan|Gran Canaria|Gran Canaria|27.95|-15.6|volkan|1300|480|270|k|ev30|Las Palmas önemli bir yakıt ikmal limanıdır.|Las Palmas is an important bunkering port.|1
lanzarote|Lanzarote|Lanzarote|29.05|-13.65|sira|1200|380|120|g|ev16|Yanardağ konileriyle kaplı Kanarya adasıdır.|A Canary Island covered in volcanic cones.|2
madeira|Madeira|Madeira|32.75|-17.0|sira|1400|440|310|y|agac ev26|Kuzey Atlas'ın yeşil ve dik adasıdır.|A steep, green island in the North Atlantic.|1
berlenga|Berlenga|Berlenga|39.415|-9.508|kaya|480|220|75|r|fen|Lizbon'un kuzeyindeki granit adacıklardır.|Granite islets north of Lisbon.|1
vicente|São Vicente Burnu|Cape St. Vincent|37.02|-8.99|masa|1000|300|68|b|fen|Avrupa'nın güneybatı ucundaki güçlü fenerdir.|The powerful lighthouse at the south-western corner of Europe.|1
finis|Finisterre Burnu|Cape Finisterre|42.88|-9.27|sira|1100|380|190|y|fen|Biskay Körfezi'nden inen gemilerin döndüğü burundur.|The cape where ships coming down from the Bay of Biscay turn.|1
ushant|Ouessant Adası|Ushant|48.46|-5.09|masa|950|320|48|y|fen ev10|Manş Denizi'nin girişindedir. Açığındaki trafik ayrım düzeni çok yoğundur.|At the entrance to the Channel, beside a very busy traffic separation scheme.|1
casquets|Guernsey ve Casquets|Guernsey and Casquets|49.6|-2.5|kaya|700|260|60|y|fen ev10|Manş'ın ortasındaki kayalıklar eski çağlardan beri tehlikelidir.|Rocks in mid-Channel that have always been dangerous to ships.|1
wight|Wight Adası|Isle of Wight|50.62|-1.3|masa|1300|380|90|b|igne fen ev20|Batı ucundaki beyaz kayalar İğneler adıyla bilinir.|The white rocks at its western end are called the Needles.|1
dover|Dover Kayalıkları|White Cliffs of Dover|51.135|1.36|masa|1700|380|105|b|kale fen|Dünyanın en yoğun boğazlarından birinde yükselen 110 metrelik tebeşir kayalıklardır.|Chalk cliffs up to 110 metres high beside one of the busiest straits in the world.|1
etretat|Étretat Kemeri|Etretat Arch|49.707|0.2|kemer|1000|300|85|b|ev8|Rouen yolunda görülen tebeşir kemer ve iğne kayadır.|A chalk arch and needle seen on the way to Rouen.|1
heligo|Helgoland|Heligoland|54.182|7.885|masa|620|260|58|r|ev18 fen|Kuzey Denizi'nin kızıl kayalı adasıdır.|The red-cliffed island of the North Sea.|1
neuwerk|Neuwerk|Neuwerk|53.917|8.496|duz|520|260|5|y|kule1 agac|Elbe ağzındaki kare kule 1310'dan kalmadır.|The square tower at the mouth of the Elbe dates from 1310.|1
hel|Hel Yarımadası|Hel Peninsula|54.61|18.8|duz|1500|220|8|y|agac fen|Gdansk Körfezi'ni kapatan 35 kilometrelik kum şerididir.|A 35 kilometre sand spit that shelters the Bay of Gdansk.|1
bornholm|Bornholm|Bornholm|55.13|14.92|masa|1100|360|60|y|ev16 fen agac|Baltık'taki Danimarka adasıdır.|A Danish island in the Baltic.|1
skagen|Skagen Burnu|Skagen|57.74|10.62|duz|1200|280|8|c|fen ev14|Danimarka'nın kuzey ucudur. Kuzey Denizi ile Baltık yolu burada birleşir.|The northern tip of Denmark, where the North Sea meets the way to the Baltic.|1
kronborg|Kronborg Kalesi|Kronborg Castle|56.04|12.622|duz|700|260|7|y|saray ev16|Hamlet'in kalesi Öresund'un en dar yerindedir.|Hamlet's castle stands at the narrowest point of the Oresund.|1
lofoten|Lofoten Adaları|Lofoten Islands|68.1|14.0|sira|1800|460|390|g|kar ev12|Narvik yolunda denizden duvar gibi yükselir.|They rise like a wall from the sea on the way to Narvik.|1
stad|Stad Burnu|Stad Peninsula|62.2|5.13|masa|1300|400|190|g|fen|Norveç kıyısının en fırtınalı yeridir.|The stormiest place on the Norwegian coast.|1
noronha|Fernando de Noronha|Fernando de Noronha|-3.85|-32.42|sira|850|320|150|t|igne agac|Brezilya açığındaki volkanik adalardır. Pico kayası uzaktan seçilir.|Volcanic islands off Brazil. The Pico rock can be seen from far away.|1
medo|Medo Adası|Ilha do Medo|-2.52|-44.36|tepe|620|260|26|t|agac|Ponta da Madeira'nın hemen karşısındadır.|It lies right opposite Ponta da Madeira.|1
abrolhos|Abrolhos Adaları|Abrolhos Islands|-17.96|-38.7|kaya|520|220|34|k|fen|Kambur balinaların yavruladığı mercan bölgesidir.|A coral area where humpback whales calve.|1
penha|Penha Manastırı|Penha Convent|-20.329|-40.287|kaya|480|280|140|t|manastir agac|Vitória limanının girişinde, 154 metrelik kayanın üstündedir.|It stands on a 154 metre rock at the entrance to Vitoria harbour.|1
cabofrio|Cabo Frio|Cabo Frio|-22.99|-42.0|sira|1000|360|170|k|fen|Brezilya kıyısının batıya döndüğü burundur.|The cape where the coast of Brazil turns west.|1
rio|Rio de Janeiro|Rio de Janeiro|-22.95|-43.16|rio|1700|460|300|t|agac kule20|Şeker Somunu 396 metredir. Kurtarıcı İsa heykeli şehre yukarıdan bakar.|Sugarloaf is 396 metres high. The statue of Christ the Redeemer looks down on the city.|1
moela|Moela Adası|Moela Island|-24.05|-46.263|tepe|480|240|55|t|agac fen|Santos girişini gösteren fener 1830'da yakıldı.|The lighthouse marking the entrance to Santos was lit in 1830.|1
ilhabela|Ilhabela|Ilhabela|-23.85|-45.3|sira|1300|430|340|t|agac|Santos'un kuzeydoğusunda, dağları 1.300 metreyi aşan adadır.|North-east of Santos, with mountains above 1,300 metres.|1
lobos|Lobos Adası|Isla de Lobos|-35.025|-54.883|duz|420|210|14|k|fen|Río de la Plata girişindedir. Büyük bir deniz aslanı kolonisi vardır.|At the entrance to the River Plate, with a large sea lion colony.|1
trinidad|Trinidad|Trinidad|10.75|-61.6|sira|1400|400|220|t|agac|Venezuela kıyısının karşısındaki petrol ve doğal gaz adasıdır.|An oil and gas island opposite the coast of Venezuela.|2
barbados|Barbados|Barbados|13.15|-59.5|tepe|1100|350|75|t|pal30 ev24|Karayiplerin en doğusundaki adadır.|The easternmost island of the Caribbean.|1
martinik|Martinik|Martinique|14.75|-61.1|volkan|1200|450|310|t|agac ev14|Pelée yanardağı 1902'de Saint-Pierre'i yok etti.|Mount Pelee destroyed Saint-Pierre in 1902.|1
guadel|Guadeloupe|Guadeloupe|16.1|-61.65|volkan|1200|450|320|t|agac duman|La Soufrière 1.467 metredir.|La Soufriere is 1,467 metres high.|1
mona|Mona Adası|Mona Island|18.08|-67.9|masa|780|320|62|k|fen|Atlas ile Karayip arasındaki Mona Geçidi'nin ortasındadır.|In the middle of the Mona Passage between the Atlantic and the Caribbean.|1
portoriko|Porto Riko|Puerto Rico|18.3|-66.3|sira|1600|430|250|t|agac kale kule10|San Juan'ın girişini El Morro kalesi korur.|El Morro fortress guards the entrance to San Juan.|2
curacao|Curaçao|Curacao|12.15|-68.95|tepe|1000|330|70|c|renkli|Renkli evleriyle bilinen eski bir petrol limanıdır.|An old oil port known for its colourful houses.|1
guajira|Vela Burnu|Cabo de la Vela|12.21|-72.17|tepe|1000|330|45|c|fen|Kolombiya'nın çöl kıyısındaki burundur.|A cape on the desert coast of Colombia.|1
maisi|Maisí Burnu|Cape Maisi|20.24|-74.14|masa|1100|350|75|t|pal fen|Küba'nın doğu ucudur. Gemiler Windward Geçidi'nden buradan geçer.|The eastern tip of Cuba. Ships use the Windward Passage here.|1
tortugas|Dry Tortugas|Dry Tortugas|24.63|-82.87|duz|420|200|3|c|tabya fen|Fort Jefferson 16 milyon tuğlayla yapıldı.|Fort Jefferson was built with 16 million bricks.|1
bimini|Bimini|Bimini|25.73|-79.28|duz|900|200|4|t|pal30 ev12|Miami'ye en yakın Bahama adasıdır.|The closest Bahamian island to Miami.|1
sansal|San Salvador Adası|San Salvador Island|24.05|-74.5|duz|900|280|14|t|fen pal|Kolomb'un 1492'de ilk ayak bastığı ada sayılır.|Believed to be where Columbus first landed in 1492.|1
keybis|Biscayne Burnu|Cape Florida|25.667|-80.156|duz|900|240|4|t|fen pal30|Miami'nin güneyindeki fener 1825'ten kalmadır.|The lighthouse south of Miami dates from 1825.|1
bermuda|Bermuda|Bermuda|32.3|-64.8|tepe|1000|320|40|y|renkli fen pal|Gibbs Hill Feneri dünyanın ilk dökme demir fenerlerindendir.|Gibbs Hill is one of the first cast iron lighthouses in the world.|1
hatteras|Hatteras Burnu|Cape Hatteras|35.25|-75.52|duz|1300|240|5|c|fen|Atlas Mezarlığı denir. 60 metrelik feneri ABD'nin en uzunudur.|Called the Graveyard of the Atlantic. Its 60 metre lighthouse is the tallest in the US.|1
henry|Henry Burnu|Cape Henry|36.926|-76.007|duz|1100|270|14|c|fen agac|Norfolk'un girişindedir. Yan yana iki feneri vardır.|At the entrance to Norfolk, with two lighthouses side by side.|1
liberty|Özgürlük Adası|Liberty Island|40.689|-74.045|duz|330|210|4|y|lib agac|Özgürlük Heykeli New York'a gelen gemileri karşılar.|The Statue of Liberty greets ships arriving in New York.|1
governors|Governors Adası|Governors Island|40.689|-74.017|duz|620|260|8|y|kale agac ev10|Manhattan'ın güney ucunun karşısındaki eski kale adasıdır.|An old fortress island off the southern tip of Manhattan.|1
montauk|Montauk Burnu|Montauk Point|41.07|-71.86|masa|900|280|26|y|fen|Long Island'ın doğu ucundaki fener 1796'da yapıldı.|The lighthouse at the eastern end of Long Island was built in 1796.|2
galveston|Galveston Adası|Galveston Island|29.28|-94.8|duz|1500|280|4|c|ev30 pal donme|Houston kanalının girişindeki sahil adasıdır.|The barrier island at the entrance to the Houston Ship Channel.|1
catalina|Santa Catalina Adası|Santa Catalina Island|33.38|-118.4|sira|1400|420|210|k|ev16 casino|Los Angeles'ın karşısındadır. Avalon'un yuvarlak salonu denizden görülür.|Opposite Los Angeles. The round casino of Avalon can be seen from the sea.|1
thums|Long Beach petrol adaları|Long Beach oil islands|33.745|-118.17|duz|330|170|4|k|pal30 sahte|Petrol kuyuları sahte binalar ve palmiyelerle gizlenmiştir.|Oil wells are hidden behind fake buildings and palm trees.|1
cedros|Cedros Adası|Cedros Island|28.2|-115.2|sira|1300|400|290|c||Meksika'nın Pasifik kıyısındaki çöl adasıdır. Tuz yükleme limanı vardır.|A desert island off the Pacific coast of Mexico with a salt loading port.|1
farallon|Farallon Adaları|Farallon Islands|37.7|-123.0|kaya|480|200|85|g|fen|San Francisco açığındaki sivri kayalıklardır.|Jagged rocks off San Francisco.|1
flattery|Flattery Burnu|Cape Flattery|48.38|-124.72|masa|1100|350|75|y|agac fen|Vancouver yolundaki Juan de Fuca Boğazı'nın girişidir.|The entrance to the Strait of Juan de Fuca on the way to Vancouver.|1
bowen|Bowen Adası|Bowen Island|49.38|-123.38|tepe|1100|400|230|y|agac ev12|Vancouver'ın batısındaki ormanlık adadır.|A forested island west of Vancouver.|1
puna|Puná Adası|Puna Island|-2.8|-80.1|duz|1500|360|14|t|agac|Guayaquil Körfezi'nin ağzındaki büyük adadır.|The large island at the mouth of the Gulf of Guayaquil.|1
malpelo|Malpelo|Malpelo|4.0|-81.6|kaya|400|230|210|g||Açık okyanustan 300 metre yükselen çıplak kayadır.|A bare rock rising 300 metres from the open ocean.|1
taboga|Taboga Adası|Taboga Island|8.79|-79.55|tepe|700|320|130|t|agac ev16|Panama Kanalı'nda sıra bekleyen gemiler çevresinde demirler.|Ships waiting for the Panama Canal anchor around it.|1
oahu|Oahu, Hawaii|Oahu, Hawaii|21.3|-157.9|sira|1600|440|260|t|agac kule16|Pasifik'i geçen gemilerin yolundaki volkanik adadır.|A volcanic island on the trans-Pacific route.|1
grandisle|Mississippi Deltası|Mississippi Delta|28.99|-89.15|duz|1500|320|3|y|saz fen|Her yıl yer değiştiren alçak bataklık adalarıdır.|Low marsh islands that shift every year.|1
faros|Kayıtbay Kalesi|Qaitbay Citadel|31.214|29.885|duz|420|200|6|c|kaitbay|Dünyanın yedi harikasından İskenderiye Feneri burada yükseliyordu.|The Lighthouse of Alexandria, one of the seven wonders, stood here.|1
'''
import json,re,os
R=[]; en={}
for l in D.strip().split('\n'):
    p=[x.strip() for x in l.split('|')]; assert len(p)==14,(len(p),l[:80])
    i,ad,ea,la,lo,t,w,d,h,c,e,b,eb,o=p; ad=ad.replace("'",'’'); b=b.replace("'",'’'); eb=eb.replace("'",'’'); ea=ea.replace("'",'’')
    R.append([i,ad,float(la),float(lo),t,int(w),int(d),int(h),c,e,b,int(o)]); en[b]=eb
    if ad!=ea: en[ad]=ea
q=lambda s:"'"+s+"'"; f=lambda x:('%g'%x)
out=["// Sefer yolunda ve liman önünde görülen gerçek adalar ve burunlar. Bu dosyayı arac/yerler.py üretir.",
"// kimlik:[ad, enlem, boylam, tür, en, derinlik, yükseklik, renk, ekler, bilgi, önem]","const YERLER={"]
for r in R: out.append(f" {r[0]}:[{q(r[1])},{f(r[2])},{f(r[3])},{q(r[4])},{r[5]},{r[6]},{r[7]},{q(r[8])},{q(r[9])},{q(r[10])},{r[11]}],")
out.append("};")
k=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
open(k+'/game/yerler.js','w').write('\n'.join(out)+'\n')
p=k+'/en/low_en.json'; d=json.load(open(p)); d.update(en); json.dump(d,open(p,'w'),ensure_ascii=False,indent=0)
print(len(R),'yer',len({r[0] for r in R}))
