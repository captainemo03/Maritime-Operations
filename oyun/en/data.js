document.documentElement.lang='en';
// Oyunun tüm sabit verileri. Eğitmenler piyasa ve gemi değerlerini buradan değiştirebilir.
// Rakamlar eğitim amaçlı temsilîdir; gerçek bir sefer hesabında güncel tarife ve fiyatlar kullanılmalıdır.
// cat: piyasa grubu, m: 3D model, types: taşıyabildiği yük türleri, cap: birim kapasite (TEU, m³, araç, şerit metre, baş, yolcu)
// v0: tüketimin verildiği hız, vr: hız aralığı, dk: liman masrafı katsayısı, res: yakıt-su-kumanya payı (t)
const SHIPS = [
  { id:0, name:'Handysize', prem:1.27, cat:'bulk', m:'bulk', types:['bulk'], desp:1, v0:13, vr:[10,14.5], def:12.5, dk:1, res:1100, col:'#164a7a', dwt:38000, grain:47500, gt:24000, nt:12800, draft:10.5, tpc:48, loa:180, beam:30, holds:5, gear:true,
    lad:20, bal:18, port:3, opex:5400, price:31e6, scrap:3.8e6, tc:18500, suez:165e3, panama:135e3, hand:8000 },
  { id:1, name:'Ultramax', prem:1.17, cat:'bulk', m:'bulk', types:['bulk'], desp:1, v0:13, vr:[10,14.5], def:12.5, dk:1.25, res:1450, col:'#1c6a5c', dwt:63500, grain:80500, gt:36000, nt:21500, draft:13.3, tpc:62, loa:200, beam:32, holds:5, gear:true,
    lad:24, bal:21.5, port:3.5, opex:5900, price:36e6, scrap:4.7e6, tc:21200, suez:215e3, panama:205e3, hand:11000 },
  { id:2, name:'Kamsarmax', prem:1.14, cat:'bulk', m:'bulk', types:['bulk'], desp:1, v0:13, vr:[10,14.5], def:12.5, dk:1.4, res:1800, col:'#8c2327', dwt:82000, grain:97000, gt:44000, nt:27500, draft:14.45, tpc:71, loa:229, beam:32, holds:7, gear:false,
    lad:28.5, bal:25.5, port:3, opex:6100, price:38e6, scrap:5.9e6, tc:21800, suez:240e3, panama:265e3, hand:16000 },
  { id:3, name:'Capesize', prem:1.63, cat:'bulk', m:'bulk', types:['bulk'], desp:1, v0:13, vr:[10,14.5], def:12.5, dk:1.9, res:2150, col:'#26282c', dwt:180000, grain:198000, gt:93000, nt:59000, draft:18.2, tpc:121, loa:292, beam:45, holds:9, gear:false,
    lad:43, bal:39, port:4, opex:7000, price:75e6, scrap:10e6, tc:35500, suez:420e3, panama:0, hand:45000 },
  { id:4, name:"Coaster", prem:1.4, cat:'gen', m:'bulk', types:['gen'], dwt:6500, grain:8500, cap:0, gt:4500, nt:2400, draft:6.9, D:9, tpc:16, loa:110, beam:17, holds:2, lad:8.5, bal:7.5, port:1, opex:3200, price:12e6, scrap:1e6, tc:9000, suez:45000, panama:30000, hand:2500, v0:11.5, vr:[8.5,13], def:11, dk:0.45, res:350, col:'#1b5e86', gear:false, desp:1 },
  { id:5, name:"Multipurpose (MPP)", prem:1.33, cat:'gen', m:'mpp', types:['gen','proj'], dwt:12500, grain:16500, cap:0, gt:9600, nt:4700, draft:8.4, D:11.5, tpc:27, loa:138, beam:21, holds:3, lad:16, bal:14.5, port:2, opex:5200, price:24e6, scrap:2.2e6, tc:16000, suez:80000, panama:60000, hand:2600, v0:14, vr:[10,15.5], def:13.5, dk:0.6, res:800, col:'#a33a22', gear:true, desp:1 },
  { id:6, name:"Heavy lift ship", prem:1.26, cat:'gen', m:'heavy', types:['heavy'], dwt:50000, grain:60000, cap:0, gt:42000, nt:12600, draft:10, D:14, tpc:75, loa:216, beam:43, holds:0, lad:32, bal:29, port:4, opex:12000, price:110e6, scrap:8e6, tc:54000, suez:260e3, panama:220e3, hand:8000, v0:13, vr:[10,14.5], def:12.5, dk:1.3, res:1800, col:'#c25a16', gear:false, desp:1 },
  { id:7, name:"Feeder container ship", prem:2.55, cat:'cont', m:'cont', types:['cont'], dwt:24000, grain:0, cap:1700, gt:18500, nt:9500, draft:9.5, D:14.5, tpc:37, loa:172, beam:28.4, holds:0, lad:33, bal:29, port:5, opex:5600, price:32e6, scrap:3.4e6, tc:19800, suez:120e3, panama:110e3, hand:1100, v0:16, vr:[12,19], def:15.5, dk:1, res:1100, col:'#124f8c', gear:false },
  { id:8, name:"Panamax container ship", prem:1.66, cat:'cont', m:'cont', types:['cont'], dwt:52000, grain:0, cap:4250, gt:41000, nt:24500, draft:12.6, D:19.5, tpc:66, loa:260, beam:32.3, holds:0, lad:62, bal:55, port:8, opex:7200, price:62e6, scrap:7e6, tc:34000, suez:260e3, panama:300e3, hand:2400, v0:17.5, vr:[13,21], def:16.5, dk:1.5, res:2600, col:'#0f6a63', gear:false },
  { id:9, name:"Ultra large container ship", prem:1.02, cat:'cont', m:'cont', types:['cont'], dwt:150000, grain:0, cap:14000, gt:148000, nt:84000, draft:15.5, D:30, tpc:135, loa:366, beam:51, holds:0, lad:105, bal:92, port:14, opex:10500, price:165e6, scrap:19e6, tc:74000, suez:700e3, panama:950e3, hand:5200, v0:18, vr:[14,22], def:17, dk:2.8, res:6000, col:'#2a2f6e', gear:false },
  { id:10, name:"Chemical tanker", prem:1.3, cat:'tank', m:'tank', types:['chem','cpp'], dwt:25000, grain:28000, cap:0, gt:16500, nt:8000, draft:9.8, D:13.5, tpc:38, loa:160, beam:26, holds:0, lad:22, bal:19.5, port:5, opex:7800, price:45e6, scrap:3.2e6, tc:26500, suez:130e3, panama:100e3, hand:14000, v0:13.5, vr:[10,15], def:13, dk:0.95, res:900, col:'#d0581c', gear:false },
  { id:11, name:"MR product tanker", prem:1.51, cat:'tank', m:'tank', types:['cpp'], dwt:50000, grain:53000, cap:0, gt:29800, nt:14000, draft:12.4, D:18.5, tpc:52, loa:183, beam:32.2, holds:0, lad:25.5, bal:22.5, port:6, opex:7300, price:49e6, scrap:4.6e6, tc:27500, suez:190e3, panama:180e3, hand:45000, v0:13.5, vr:[10,15], def:13, dk:1.15, res:1200, col:'#93291f', gear:false },
  { id:12, name:'Aframax tanker', prem:1.67, cat:'tank', m:'tank', types:['dpp'], dwt:115000, grain:125000, cap:0, gt:64000, nt:35000, draft:15, D:21, tpc:100, loa:250, beam:44, holds:0, lad:41, bal:35, port:9, opex:8000, price:73e6, scrap:8.5e6, tc:37000, suez:330e3, panama:420e3, hand:95000, v0:13, vr:[10,15], def:12.5, dk:1.6, res:2000, col:'#26282c', gear:false },
  { id:13, name:'Suezmax tanker', prem:1.57, cat:'tank', m:'tank', types:['dpp'], dwt:158000, grain:173000, cap:0, gt:83000, nt:50000, draft:17, D:23.5, tpc:120, loa:274, beam:48, holds:0, lad:47, bal:40, port:11, opex:8300, price:88e6, scrap:11.5e6, tc:43000, suez:420e3, panama:0, hand:130000, v0:13, vr:[10,15], def:12.5, dk:1.9, res:2300, col:'#17405f', gear:false },
  { id:14, name:'VLCC', prem:1.44, cat:'tank', m:'tank', types:['dpp'], dwt:300000, grain:340000, cap:0, gt:160000, nt:108000, draft:21.5, D:30, tpc:170, loa:333, beam:60, holds:0, lad:66, bal:55, port:14, opex:9800, price:128e6, scrap:21e6, tc:58000, suez:0, panama:0, hand:250000, v0:13, vr:[10,15.5], def:12.5, dk:2.6, res:4000, col:'#23262a', gear:false },
  { id:15, name:"LPG carrier (VLGC)", prem:1.64, cat:'gas', m:'lpg', types:['lpg'], dwt:54000, grain:0, cap:82300, gt:47500, nt:15000, draft:12, D:22, tpc:65, loa:230, beam:36.6, holds:0, lad:45, bal:41, port:6, opex:8700, price:118e6, scrap:9.5e6, tc:51000, suez:270e3, panama:400e3, hand:60000, v0:16, vr:[12,17.5], def:15, dk:1.5, res:1800, col:'#a3261d', gear:false },
  { id:16, name:"LNG carrier", prem:1.6, cat:'gas', m:'lng', types:['lng'], dwt:95000, grain:0, cap:171000, gt:115000, nt:35000, draft:11.7, D:26, tpc:105, loa:295, beam:46, holds:0, lad:75, bal:70, port:12, opex:15500, price:215e6, scrap:16e6, tc:88000, suez:480e3, panama:500e3, hand:160000, v0:17, vr:[12,19.5], def:16, dk:2.2, res:3000, col:'#1d4f91', gear:false },
  { id:17, name:"Car carrier (PCTC)", prem:1.24, cat:'roro', m:'pctc', types:['car'], dwt:20500, grain:0, cap:7000, gt:70000, nt:21000, draft:10, D:15, tpc:55, loa:200, beam:36.5, holds:0, lad:42, bal:38, port:5, opex:8200, price:105e6, scrap:7.5e6, tc:48000, suez:260e3, panama:380e3, hand:3200, v0:16.5, vr:[13,19.5], def:15.5, dk:1.3, res:2200, col:'#1a5c3a', gear:false },
  { id:18, name:'Ro-Ro', prem:2.2, cat:'roro', m:'roro', types:['roro'], dwt:13500, grain:0, cap:3900, gt:32000, nt:9600, draft:7, D:10.5, tpc:40, loa:193, beam:26, holds:0, lad:46, bal:42, port:4, opex:8800, price:50e6, scrap:4.5e6, tc:29000, suez:150e3, panama:130e3, hand:7800, v0:18, vr:[14,21], def:17, dk:0.9, res:1300, col:'#1f3f86', gear:false },
  { id:19, name:"Reefer ship", prem:1.52, cat:'ozel', m:'reefer', types:['reef'], dwt:12500, grain:16500, cap:0, gt:11500, nt:6000, draft:9, D:13, tpc:26, loa:155, beam:24, holds:4, lad:36, bal:32, port:8, opex:7000, price:42e6, scrap:2.4e6, tc:24000, suez:100e3, panama:90000, hand:2800, v0:18, vr:[14,21], def:17, dk:0.8, res:1300, col:'#e8ece8', gear:true },
  { id:20, name:"Livestock carrier", prem:1.67, cat:'ozel', m:'live', types:['live'], dwt:12000, grain:0, cap:8000, gt:15000, nt:4500, draft:7.7, D:11.5, tpc:25, loa:135, beam:22, holds:0, lad:28, bal:25, port:5, opex:9500, price:38e6, scrap:2.2e6, tc:27000, suez:90000, panama:80000, hand:5000, v0:15.5, vr:[12,17.5], def:15, dk:0.7, res:1600, col:'#2f6b4a', gear:false },
  { id:21, name:"Cruise ship", prem:2.06, cat:'ozel', m:'cruise', types:['pax'], dwt:8000, grain:0, cap:2500, gt:92000, nt:52000, draft:8, D:13, tpc:60, loa:294, beam:32, holds:0, lad:75, bal:70, port:35, opex:62000, price:380e6, scrap:14e6, tc:200000, suez:420e3, panama:480e3, hand:5000, v0:18, vr:[14,21], def:17.5, dk:1.6, res:2500, col:'#f2f4f2', gear:false },
];
// sf: istif faktörü m³/t, h: elleçleme hız çarpanı, wet: yağmurda çalışma durur
const CARGOS = {
  ore:{n:"Iron ore",sf:.42,h:1.3}, coal:{n:"Coal",sf:1.22,h:1.1}, wheat:{n:"Wheat",sf:1.30,h:1,wet:1},
  corn:{n:"Corn",sf:1.38,h:1,wet:1}, soy:{n:"Soybeans",sf:1.36,h:1,wet:1}, baux:{n:"Bauxite",sf:.80,h:1.2,liq:1},
  clink:{n:"Clinker",sf:.75,h:.8,wet:1}, steel:{n:"Steel coils",sf:.45,h:.6,wet:1}, scrap:{n:"Scrap",sf:1.65,h:.7},
  urea:{n:"Urea",sf:1.36,h:.65,wet:1}, phos:{n:"Phosphate",sf:.95,h:.85,wet:1}, sugar:{n:"Raw sugar",sf:1.20,h:.7,wet:1},
  nickel:{n:"Nickel ore",sf:.75,h:.8,liq:1}, salt:{n:"Salt",sf:.92,h:.9,wet:1}, gyps:{n:"Gypsum",sf:.75,h:.9}, chip:{n:"Wood chips",sf:2.5,h:.8,wet:1}, petc:{n:"Petcoke",sf:1.35,h:1},
  // genel kargo ve proje
  timber:{n:"Timber",t:'gen',sf:1.9,h:.8,wet:1}, cement:{n:"Bagged cement",t:'gen',sf:.95,h:.7,wet:1}, marble:{n:"Marble blocks",t:'gen',sf:.55,h:.8}, paper:{n:"Paper rolls",t:'gen',sf:2.4,h:.7,wet:1}, rebar:{n:"Rebar",t:'gen',sf:.5,h:.8}, flour:{n:"Bagged flour",t:'gen',sf:1.5,h:.6,wet:1}, fert:{n:"Bagged fertiliser",t:'gen',sf:1.2,h:.7,wet:1},
  wind:{n:"Wind turbine parts",t:'proj',sf:5.5,h:.35}, plant:{n:"Plant equipment",t:'proj',sf:4,h:.4}, rail:{n:"Locomotives and wagons",t:'proj',sf:4.5,h:.4},
  rig:{n:"Drilling rig",t:'heavy',sf:3.4,h:.9}, modul:{n:"Petrochemical module",t:'heavy',sf:4,h:.8}, crane:{n:"Port cranes",t:'heavy',sf:6,h:.6}, jacket:{n:"Offshore wind foundations",t:'heavy',sf:4.6,h:.7},
  // konteyner
  box:{n:"Loaded containers",t:'cont',u:'TEU',w:12.5,h:1}, boxh:{n:"Heavy containers",t:'cont',u:'TEU',w:17,h:1}, boxe:{n:"Empty containers",t:'cont',u:'TEU',w:2.3,h:1.15}, boxr:{n:"Mixed with reefer containers",t:'cont',u:'TEU',w:14,h:.95},
  // sıvı dökme
  gasoil:{n:"Gasoil",t:'cpp',sf:1.19,h:1}, gasol:{n:"Gasoline",t:'cpp',sf:1.36,h:1}, jet:{n:"Jet fuel",t:'cpp',sf:1.26,h:1}, naph:{n:"Naphtha",t:'cpp',sf:1.43,h:1},
  crude:{n:"Crude oil",t:'dpp',sf:1.17,h:1}, fuel:{n:'Fuel oil',t:'dpp',sf:1.04,h:.8},
  palm:{n:"Palm oil",t:'chem',sf:1.11,h:.8}, acid:{n:"Sulphuric acid",t:'chem',sf:.55,h:.8}, meth:{n:"Methanol",t:'chem',sf:1.28,h:1}, caus:{n:"Caustic soda",t:'chem',sf:.67,h:.8}, sunf:{n:"Sunflower oil",t:'chem',sf:1.1,h:.9}, xyl:{n:"Paraxylene",t:'chem',sf:1.17,h:.9},
  lpg:{n:"LPG (propane, butane)",t:'lpg',u:'m³',w:.57,h:1}, nh3:{n:"Ammonia",t:'lpg',u:'m³',w:.68,h:.9}, lng:{n:'LNG',t:'lng',u:'m³',w:.45,h:1},
  // tekerlekli, soğutmalı, canlı, yolcu
  car:{n:"Cars",t:'car',u:"cars",w:1.6,h:1}, ev:{n:"Electric cars",t:'car',u:"cars",w:2,h:.9}, heavyv:{n:"Construction machines and trucks",t:'car',u:"cars",w:2.7,cf:.75,h:.6},
  trail:{n:"Trailers",t:'roro',u:'lm',w:2,h:1}, truck:{n:"Mixed trucks and trailers",t:'roro',u:'lm',w:2.3,h:.9},
  banana:{n:"Bananas",t:'reef',sf:2.2,h:.9,wet:1}, meat:{n:"Frozen meat",t:'reef',sf:1.7,h:.8,wet:1}, citrus:{n:"Citrus fruit",t:'reef',sf:2.1,h:.9,wet:1}, fish:{n:"Frozen fish",t:'reef',sf:1.65,h:.7,wet:1},
  cattle:{n:"Live cattle",t:'live',u:"head",w:.75,h:1}, sheep:{n:"Live sheep",t:'live',u:"head",w:.12,cf:6,h:6},
  pax:{n:"Cruise passengers",t:'pax',u:'yolcu',w:.2,h:1}, paxl:{n:"Luxury cruise passengers",t:'pax',u:'yolcu',w:.25,cf:.72,h:.9},
};
const CATS = { bulk:"Dry bulk", gen:"General and project cargo", cont:"Container", tank:'Tanker', gas:"Gas carrier", roro:"Ro-Ro and cars", ozel:"Reefer, livestock, passengers" };
// yükün taşıma belgesi ve sözleşme formu
const FORMS = { bulk:'GENCON', gen:'GENCON', proj:'GENCON', heavy:'HEAVYCON', cont:"Voyage charter", cpp:'ASBATANKVOY', dpp:'ASBATANKVOY', chem:'ASBATANKVOY', lpg:'ASBAGASVOY', lng:'LNGVOY', car:"Voyage charter", roro:"Voyage charter", reef:'GENCON', live:'LIVESTOCKVOY', pax:"Cruise voyage charter" };
// gemi sınıfına göre yük, yükleme ve boşaltma limanı
const TRADES = [
  ['wheat cnd dam','wheat cnd isk','wheat var ali','corn cnd tar','steel isk rav','steel isk rot','clink isk kam','clink ali nol','scrap rot ali','scrap nor isk',
   'urea dam rou','urea dam san','phos cas rou','phos jor san','phos aqa mun','sugar san cas','sugar san dam','corn ros cas','wheat rou cas','wheat ham dur',
   'coal cor ali','steel qin hai','steel pho sin','clink hai chi','urea sin mom','wheat kwi sin','sugar dur sin','salt kwi hai','steel kas nol','wheat van kas','soy ros dam','scrap ham ali','coal tab gua','steel tia sin','steel gua mun','clink hai nin','salt kwi tia',
   'wheat rou isy','wheat cnd isy','corn ros isy','sugar mpt cas','wheat var cib','wheat rou dkr','phos dkr mun','clink isk abj','clink ali dkr','gyps slh mom','gyps slh chi','urea soh dur','urea arz tar','steel isk isy','steel isk arz','wheat rou abj','sugar san jed','wheat cnd jed','scrap jed isk','sugar san lks','salt dkr abj'],
  ['wheat cnd dam','corn cnd qin','wheat cnd sin','corn nol tar','soy nol dam','corn nol cnd','scrap rot isk','scrap nor ali','coal nor tar','coal pbo ali',
   'coal pbo rot','clink isk nol','phos jor par','phos aqa par','phos jor san','sugar san mun','soy san qin','corn san ali','corn san hai','baux kam tar',
   'coal rba mun','coal tab mun','coal tab hai','coal tab gua','nickel tab qin','steel qin rot','steel qin ali','wheat kwi sin','coal new kas','wheat van hai','clink hai par','steel pho nol','coal tab gua','nickel tab tia','steel tia ali','steel tia hou','corn nol gua','coal tab nin','steel gua jea',
   'wheat rou arz','wheat cnd jed','corn san isy','soy san isy','corn ros jed','gyps slh sin','gyps slh hai','gyps slh mun','coal mpt mun','coal mpt par','wheat ros lks','urea lks san','urea soh mun','phos jor cib','wheat nol cib','petc hou isy','clink isk lks','soy nol isy'],
  ['corn nol kas','soy nol qin','corn nol rot','soy san qin','soy san rot','corn san dam','coal nor rot','coal nor mun','coal pbo rot','coal pbo isk',
   'coal rba mun','coal rba tar','coal tab qin','coal tab mun','coal new kas','coal new pho','wheat van qin','wheat kwi sin','baux kam rot','ore nar rot','wheat rot qin','corn cnd qin','ore tub isk','coal van pho','petc hou mun','petc hou isk','gyps tar nyc','chip van kas','corn nol gua','soy san nin','coal tab gua','wheat ros gua','soy san tia','coal new gua',
   'wheat rou isy','wheat ros isy','corn san arz','coal mpt mun','coal mpt qin','soy san isy','ore sld ali','gyps slh hai','wheat van jed','wheat kwi jed','urea soh san','corn san jed'],
  ['ore hed qin','ore hed qin','ore hed pho','ore hed kas','ore tub qin','ore pdm qin','ore pdm rot','ore tub rot','ore tub isk','coal new qin',
   'coal rba rot','coal rba mun','coal pbo rot','coal pbo isk','ore nar rot','ore rba qin','ore pdm kas','coal rba pho','ore hed nin','ore pdm nin','ore tub nin','ore hed tia','ore rba nin',
   'ore sld qin','ore sld rot','ore sld pho','ore tub soh','ore tub soh','ore sld nin','ore sld kas'],
  ['timber cnd isk','cement isk cnd','marble ali rav','rebar isk cnd','flour mer dam','fert cnd ali','timber gda rou','paper gda rou','rebar ali pir','marble isk dam','cement pir kus','fert dam cnd','flour ist aqa','timber cnd dam','rebar ist var','cement ali tar','marble ali bar',
   'marble ali jed','cement jed cib','rebar isk jed','timber cnd isy','flour mer cib','rebar ist arz','timber gda tmd','cement mer psd','flour ist isy','marble isk jed','fert isy cnd'],
  ['wind ham isk','wind qin ham','plant ham jea','plant kas hou','rail bar mer','wind sha nol','plant rav bon','rail ham mom','timber gda mer','paper gda nyc','rebar isk hou','marble ali sha','plant ist aqa','wind tar cas','fert dam mom','rail sha san','paper van sha','rebar mer nyc','wind tia ham','plant tia jea','rail gua mom','plant gua dam','rebar tia rav',
   'plant ham arz','rail tia lks','wind bar tmd','plant pho soh','rail sha cib','rebar isk lks','plant rav lda','paper gda isy','wind sha cpt','plant sha kwt','fert soh mom','rail bar dkr'],
  ['rig sin san','rig sin hou','modul pho hou','modul sha gla','crane sha rot','crane sha mer','jacket sha rot','jacket bar ham','rig rot bon','modul tab rla','crane sha nyc','rig pho jea','jacket jea rot','modul rav kas','modul tia rla','jacket nin rot','rig nin san','crane gua mun',
   'rig sin lda','modul pho kwt','crane sha tmd','crane sha lks','crane sha cib','modul jea bsr','jacket sin lda','crane nin jed','modul tab arz'],
  ['box pir ist','box pir cnd','box ist bar','box mer dam','boxr kas sha','box sin tab','box sha pho','box rot gda','boxh ist pir','box ham gda','boxe gda rot','boxe cnd pir','box sin hai','boxr gye mia','box jea mun','boxh mun jea','box mia cor','boxe nyc mia','box bar cas','boxr mer rav','box szn hai','box hkg tab','boxe gua sin','box nin pho','boxr tab hkg',
   'box psd ist','box psd mer','box isy pir','box tmd bar','box tmd cas','box jed psd','box jed cib','box slh mom','box tmd dkr','boxr abj tmd','boxe lks abj','box dur mpt','boxr cpt dur','boxe jed psd','box pir isy'],
  ['box sha ist','boxh ist nyc','box mer nyc','box rot nyc','boxe nyc rot','box sin mun','boxh san rot','box sha dur','box jea pir','boxr dur rot','box kas lax','boxe lax kas','box sha san','boxh bar san','box sha sin','box ham san','boxr kwi sha','boxe szn lax','box hkg sin','box nin dur','box gua jea','boxh tia sin',
   'box jed mun','box slh jea','box tmd nyc','box sin slh','boxe lks tmd','box tmd lks','box dur cpt','box ist jed','boxr cpt rot','box psd jed','box sin jed','box tmd san'],
  ['box sha rot','box sha ham','box sha lax','boxe rot sha','boxe lax sha','box sha nyc','boxh nyc sha','box sin rot','boxh rot sin','box sha pir','boxe pir sha','box pho lax','boxr lax kas','box sha bar','box nin rot','box szn ham','box szn lax','box hkg rot','boxh rot nin','box nin lax','boxe lax szn',
   'box sha jed','box sin tmd','box slh rot','box sha psd','box tmd nyc','boxe jed sha','box nin jed','box szn tmd','box sin slh','box sha lks','boxe tmd sha'],
  ['palm sin rot','palm tab mun','palm tab ist','acid pho cas','acid ali jor','meth hou rot','meth jea sha','caus hou san','caus rot ist','sunf cnd bar','sunf cnd mun','xyl pho sha','xyl sin sha','meth hou ist','palm tab qin','sunf mer dam','caus kas new','acid rot nol','gasoil rot ist','palm sin gua','meth jea nin','xyl pho nin','palm tab tia',
   'palm sin jed','palm tab isy','sunf cnd isy','acid jor dkr','meth soh sha','meth soh mun','caus rot lks','palm sin cib','sunf cnd jed','xyl kwt sha','meth soh gua'],
  ['gasoil hou rot','gasoil hou san','gasol rot nyc','gasol ali nyc','jet jea rot','jet pho lax','naph dam pho','gasoil mun mom','gasoil ali cas','gasol sin tab','gasol sin new','gasoil yan rot','naph hou kas','gasoil rot ist','jet fuj ist','gasoil cey rav','gasol tar nyc','gasoil pho new','gasoil sin hkg','gasol nin tab','jet gua hkg',
   'gasoil jed mom','gasoil rot dkr','gasol lks abj','jet lks rot','gasol lks dkr','naph kwt kas','gasoil kwt rot','jet kwt rot','naph arz tar','gasol rot isy','gasoil yan cib','gasoil lks lda','gasoil kwt mpt'],
  ['crude cey bar','crude cey rav','crude bon rot','crude hou rot','crude yan ali','fuel rot sin','fuel hou nyc','crude cor hou','crude rta mun','fuel fuj sin','crude cey ali','crude hou tar','crude bon tar','fuel tar fuj','crude pbo hou','crude nar rot','fuel sin nin','crude cor nin',
   'crude bsr mun','crude lda dur','crude arz tar','fuel kwt fuj','crude lda rot','crude arz ali','fuel arz rot','crude kwt mun'],
  ['crude bon rot','crude bon bar','crude cey qin','crude hou rot','crude bon mun','crude rta mun','crude yan rot','crude cey rot','crude hou pho','crude san qin','crude bon ali','crude rta ali','crude tub rot','crude bon nin','crude rta tia',
   'crude bsr ali','crude bsr mun','crude lda qin','crude arz hou','crude lda mun','crude lda rot','crude kwt mun','crude bsr rot'],
  ['crude rta qin','crude rta kas','crude rta pho','crude bon qin','crude hou qin','crude san qin','crude yan mun','crude rta rot','crude bon mun','crude yan qin','crude fuj pho','crude tub qin','crude rta mun','crude rta nin','crude rta tia','crude bon nin','crude hou nin',
   'crude bsr qin','crude bsr mun','crude lda qin','crude kwt kas','crude kwt pho','crude bsr nin','crude lda tia','crude kwt nin','crude bsr hou'],
  ['lpg hou rot','lpg hou kas','lpg hou sha','lpg rta kas','lpg rta mun','lpg rla qin','lpg fuj tab','nh3 rta mun','nh3 hou rot','lpg nyc rot','lpg yan ist','lpg kwi kas','lpg hou cas','nh3 dam pho','lpg rta nin','lpg hou nin','lpg rla gua',
   'lpg arz ist','lpg kwt mun','lpg arz cas','nh3 arz tar','lpg kwt qin','nh3 soh mun','lpg arz isk','lpg lda san','lpg kwt pho'],
  ['lng rla kas','lng rla mun','lng rla rot','lng hou rot','lng hou kas','lng gla kas','lng gla pho','lng bon tar','lng bon ist','lng hou ali','lng kwi kas','lng nor rot','lng tab pho','lng dam bar','lng hou ist','lng gla tia','lng rla tia','lng kwi szn','lng rla nin','lng gla gua',
   'lng arz ali','lng arz bar','lng arz rot','lng rla kwt','lng lda mun','lng lda kas','lng bon kwt','lng arz ist','lng hou isy'],
  ['car kas lax','car kas rot','car pho rot','car pho nyc','ev sha rot','ev sha bar','ev sha ist','ev sha san','car ham nyc','car ham sha','car ist nyc','heavyv kas new','heavyv ham jea','car mer dam','car kas jea','car bar nyc','heavyv nyc rba','ev sha new','ev gua ist','ev gua rot','ev szn ham','ev tia san','car ham tia','ev nin bar',
   'car tmd bar','car kas jed','car tmd rot','ev sha jed','car pho jed','car dur rot','heavyv ham lks','car ham cpt','car tmd ist','car kas slh','ev sha tmd','heavyv kas soh'],
  ['trail mer rav','trail ist bar','trail ist rav','truck bar ist','truck rav mer','trail rot gda','truck gda rot','trail ham rot','trail bar cas','truck cas bar','trail pir ist','truck mer dam','trail ali tar','truck rot ham','trail sam cnd','truck jea mun','trail dam mer','truck tar ali','truck tia jea','trail gua sin',
   'trail tmd bar','truck tmd tar','trail isk isy','truck mer psd','trail jed cib','truck tmd rot','trail mer isy','truck yan psd','trail ist tmd'],
  ['banana gye rot','banana gye nyc','banana gye mer','banana gye kas','banana cor rot','meat san jea','meat san sha','meat new kas','meat ros rot','citrus dur rot','citrus mer cnd','citrus dam rot','citrus dur kas','fish nar cas','fish kas sha','fish cas bon','banana cor ham','citrus bar gda','meat san tia','banana gye tia','citrus dur gua','meat ros hkg','fish nar tia',
   'citrus cpt rot','citrus cpt jea','banana abj rot','banana abj tar','fish dkr bar','fish dkr abj','citrus isy cnd','citrus isy rot','meat san jed','meat san isy','citrus cpt nyc','citrus tmd rot','banana gye jed','fish nar lks','citrus mpt rot'],
  ['cattle san isk','cattle san dam','cattle ros ist','sheep cnd aqa','sheep cnd yan','cattle kwi tab','cattle kwi hai','sheep kwi jea','cattle tar dam','cattle bar cas','sheep mom yan','cattle cor dam','sheep cnd jea','cattle rou dam','cattle ros mer','cattle new hai','cattle new tia','cattle kwi nin',
   'sheep cib jed','sheep cib jed','sheep cib yan','cattle cib isy','sheep cnd jed','cattle rou arz','sheep mom jed','cattle san isy','sheep cib soh','cattle ros jed','cattle san kwt','sheep cnd kwt'],
  ['pax bar kus','pax kus pir','pax mia cor','paxl mia bar','pax bar mia','paxl kus aqa','pax pir ist','pax ist bar','paxl sin kas','pax sin hai','pax sha kas','paxl rot nar','pax rot gda','pax nyc mia','paxl nyc rot','pax van lax','paxl jea sin','pax jea mun','paxl bar nar','pax bar pir','pax hkg sha','paxl sin hkg','pax hkg hai',
   'pax bar tmd','pax pir isy','paxl jed aqa','paxl cpt dur','pax bar cas','paxl jea slh','pax pir psd','paxl cpt san','paxl bar dkr','pax jea soh'],
];
// başlangıç filosu seçenekleri
const STARTS = [ ["Dry bulk",0,1], ["Product and crude tankers",11,12], ["Large tankers",13,14], ["Chemical and product tankers",10,11], ["Container",7,8], ["Large container ships",8,9], ["Coaster and multipurpose",4,5], ["Multipurpose and heavy lift",5,6], ["LPG and LNG",15,16], ["Ro-Ro and car carrier",18,17], ["Reefer and livestock",19,20], ["Cruise and Ro-Ro",21,18], ["Large dry bulk",2,3] ];
const NEEDGEAR = ['cas','mom','chi','sam','hai','var','dkr','mpt'];
const QUARTERS = 12;
const PERSONAS = [
  { n:'Hatice Demir', f:"Anatolia Trading", s:"Looks for a long relationship and is patient.", sz:"Hello, I am Hatice Demir. We are in no hurry. We want an owner we can work with for years.", pat:6, open:.92, k:.62, hot:1.32 },
  { n:'Marcus Vogel', f:'Nordhafen Commodities', s:"Talks in numbers and asks for reasons.", sz:"Marcus Vogel. Let us talk numbers. I would also like to hear the reason behind your price.", pat:5, open:.90, k:.55, hot:1.24 },
  { n:'Lin Wei', f:'Jinhai Resources', s:"Opens low and moves up slowly.", sz:"I am Lin Wei. My first offer may sound low. We can talk and move step by step.", pat:6, open:.83, k:.42, hot:1.22 },
  { n:'Rafael Souza', f:'Costa Verde Trading', s:"In a hurry and wants to close fast.", sz:"Hi, Rafael here. The cargo is waiting on the quay, so let us close this today.", pat:4, open:.93, k:.70, hot:1.30 },
  { n:'Priya Nair', f:'Malabar Logistics', s:"A tough negotiator who often says “final offer”.", sz:"Priya Nair. Let me say it up front, I do not back down easily.", pat:4, open:.86, k:.48, hot:1.18 },
];
const RIVALS = [
  { n:"Poyraz Shipping", st:"Fast growth, high debt", skill:.98, risk:.12, grow:.55, lev:.72 },
  { n:'Lodos Lines', st:"Aggressive on the spot market", skill:1.05, risk:.16, grow:.32, lev:.6 },
  { n:'Karayel Shipping', st:"Cautious, low debt", skill:.97, risk:.04, grow:.12, lev:.35 },
  { n:'Meltem Marine', st:"Focused on environment and quality", skill:1.0, risk:.03, grow:.25, lev:.5 },
  { n:"Keshishleme Line", st:"Low cost, saves on maintenance", skill:.93, risk:.2, grow:.3, lev:.55 },
];
const SHIPNAMES = ['MV Kuzey Yıldızı','MV Mavi Umut','MV Barbaros Rüzgârı','MV Ege Şafağı','MV Karadeniz İncisi','MV Pusula','MV Akdeniz Ruhu','MV Sakarya','MV Deniz Feneri','MV Martı','MV Yakamoz','MV İmbat'];
// tc: sınıf çarpanları, b: yakıt çarpanı, w: Kızıldeniz savaş riski primi (gemi değerinin %)
const NEWS = [
  { t:"Record soybean harvest in South America", d:"Demand for Panamax and Ultramax ships rose.", tc:[1.06,1.14,1.18,1], b:1 },
  { t:"China cut steel production", d:"Iron ore shipments slowed and Capesize freight fell.", tc:[.97,.95,.92,.74], b:1 },
  { t:"West African bauxite exports sped up", d:"Long-haul cargoes tightened the supply of ships.", tc:[1.02,1.05,1.08,1.25], b:1 },
  { t:"Security warning in the Red Sea", d:"The war risk premium rose. Routes around the Cape of Good Hope increased ton-mile demand.", tc:[1.08,1.1,1.09,1.12], b:1.08, w:.45, g:{cont:1.25,tank:1.18,gas:1.1,roro:1.15} },
  { t:"The oil price fell sharply", d:"Fuel is cheaper, so sailing fast pays off again.", tc:[.98,.98,.98,.98], b:.8 },
  { t:"Refinery failures made fuel more expensive", d:"The premium for low-sulphur fuel widened. Slow steaming is the better choice.", tc:[1,1,1,1], b:1.22 },
  { t:"Shipyards delivered more new ships", d:"Fleet supply moved ahead of demand.", tc:[.88,.86,.88,.92], b:1 },
  { t:"Good harvest in the Black Sea", d:"Regional demand for Handysize and Ultramax is lively.", tc:[1.16,1.1,1.02,1], b:1 },
  { t:"Port congestion got longer", d:"Waiting ships reduced the effective supply. Watch your laytime terms.", tc:[1.07,1.08,1.05,1.06], b:1 },
  { t:"Global industrial production slowed", d:"Dry cargo demand is weak overall.", tc:[.86,.84,.84,.8], b:.92 },
  { t:"India is rebuilding its coal stocks", d:"Indian Ocean cargoes increased.", tc:[1.03,1.12,1.14,1.08], b:1.02 },
  { t:"OPEC+ raised production", d:"There is more crude to move and large tanker freight rose.", tc:[1,1,1,1], b:.94, g:{tank:1.28,gas:1.05} },
  { t:"Imports of consumer goods picked up", d:"Retailers are building stock. Demand for container ships and car carriers is strong.", tc:[1.02,1.03,1.02,1.02], b:1.02, g:{cont:1.3,roro:1.18} },
  { t:"Harsh winter in the northern hemisphere", d:"Heating demand sped up LNG and LPG shipments.", tc:[1.02,1.03,1.05,1.04], b:1.08, g:{gas:1.34,tank:1.1} },
  { t:"Many new ships joined the container fleet", d:"Oversupply pushed charter rates down.", tc:[1,1,1,1], b:1, g:{cont:.72} },
  { t:"Wind energy projects sped up", d:"Multipurpose and heavy lift ships are in demand.", tc:[1.03,1.03,1,1], b:1, g:{gen:1.24} },
  { t:"The market is steady", d:"There is no clear supply or demand shock.", tc:[1,1,1,1], b:1 },
];

