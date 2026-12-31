# p1.json + ağ -> game/dunya_veri.js : elenmiş liman listesi ve sıkıştırılmış deniz yolu ağı
import json,re,math,unicodedata,collections,sys
import kur1 as K
o=json.load(open('p1.json')); ana=json.load(open('ana.json'))
norm=lambda s:re.sub(r'[^a-z0-9]','',unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode())
S=lambda t:{norm(x) for x in t.split(',') if x.strip()}
# ABD verisinde bazı şehirlerin konumu yanlış: yalnız gerçek deniz ve Büyük Göller limanları alınır
US=S("""Adak,Akutan,Anacortes,Anchorage,Angoon,Apalachicola,Ashland,Ashtabula,Astoria,Baltimore,Barber's Point Harbor,Bar Harbor,Bay City,Belfast,Bellingham,Benicia,Bethel,Boca Grande,Everett,Bridgeport,Brownsville,Brunswick,Buffalo,Burns Harbor,Camden,Cape Charles,Charleston,Charlevoix,Cheboygan,Chicago,Cleveland,Conneaut,Coos Bay,Cordova,Corpus Christi,Crescent City,Delaware City,Destrehan,Detroit,Dillingham,Drift River Marine Terminal,Duluth-Superior,Dutch Harbor,Eastport Maine Usa,Erie,Escanaba,Fairport,Fernandina Beach,Ferndale,Freeport,Galveston,Georgetown,Gloucester,Good Hope,Grand Haven,Grays Harbor,Green Bay,Gulfport,Haines,Hampton Roads,Honolulu,Hoonah,Hydaburg,Kahului,Kailua Kona,Kake,Kawaihae,Kenai,Kenosha,Ketchikan,King Cove,Klawock,Kodiak,Kotzebue,Long Beach,Longview,Lorain,Manistee,Manitowoc,Marcus Hook,Marquette,Martinez,Menominee,Metlakatla,Milwaukee,Mobile,Morehead City,Morgan City,Moss Landing,Muskegon,Naknek,Nantucket Harbor,Nawiliwili,Neah Bay,Newport,Newport News,Nikiski,Oakland,Olympia,Orange,Ostrica,Oswego,Panama City (Fl),Pascagoula,Paulsboro,Pelican,Pennsauken,Penns Grove,Philadelphia,Pittsburg,Plaquemines,Port Allen,Port Arthur,Port Canaveral,Port Everglades,Port Fourchon,Port Gamble,Port Hueneme,Port Huron,Portland (Me),Port Lavaca,Port Manatee,Port Newark,Port Royal,Port Saint Joe,Portsmouth,Port Sulphur,Port Townsend,Port Washington,Presque Isle,Provincetown,Racine,Red Dog,Redwood City,Richmond,Riverhead Terminal,Rochester,Rockland,Sabine,Salem,San Diego,Sand Point,San Francisco,Santa Barbara,Savannah,Seattle (Wa),Seldovia,Seward,Sitka,Skagway,Sparrows Point,St Michael,Stockton,St Petersburg,Sunny Point Terminal,Tacoma,Taconite Harbor,Tampa,Texas City,Thorne Bay,Toledo,Trainer,Valdez,Venice,Waukegan,Whittier,Willapa,Wilmington,Wrangell,Yakutat,Yorktown,Baton Rouge,Beaumont,Jacksonville,Kalama,Loop Terminal,Ogdensburg,Port Wentworth,Sacramento,Fall River,Portland,Vancouver,New Haven,New London,New Bedford,Boston,Providence,Honolulu,Pensacola,Lake Charles,Perth Amboy,Albany,Port Angeles,Nome,Eureka""")
# denize ırmak, kanal ya da halicle bağlı limanlar kıyıdan uzak olsa da kalır
NEHIR=S("""Abu Al Bukhoosh,Arzanah Island,Das Island,Fateh Terminal,Campana,Ibicuy,Zarate,Airlie Island,Griffin Venture Terminal,Launceston,Saladin Marine Terminal,Chalna,Brussels,Ghent,Areia Branca,Prescott,Matadi,N'Kossa Terminal,Chacabuco,Kole Terminal,Moudi Terminal,Nanjing,Maoming,Huizhou,Yangshan,Shaoxing,Suzhou,Yizheng,Boqueron,Preston,Bremen,Elsfleth,Oldenburg,Papenburg,Rendsburg,Seville,Veitsiluoto,Rouen,London,Dagenham,Manchester,Norwich,Selby,Sutton Bridge,Wisbech,Linden,Jambi,Palembang,Sampit Kalimantan,Pulang Pisau,Tanjung Pandan,Calcutta,Khorramshahr,Kashima,Soma,Az Zawiyah,Giurgiulesti,Kwajalein,Bassein,Kerteh,Bintangor,Labuan,Sibu Sarawak,Sapele,Amsterdam,Dordrecht,Groningen,Moerdijk,Rotterdam,Schiedam,Sluiskil,Hamilton,Braila,Cernavoda,Medgidia,Tulcea,Bronka,Kaliningrad,Naryan-Mar,Vaesteras,Koping,Kaolack,Cide,Izmail,Kiliya,Puerto Morelos,Le Port,Binh Duong Port,Cai Lan,Dong Nai Port,My Tho,Port Alucroix,Hateruma,Manaus,Santarem,Trombetas,Igarka,Dudinka,Hatanga,Iquitos,Duisburg,Antwerpen,Galati""")
# denizle bağı kapalı su (Hazar), şehir içi semt ya da havalimanı kayıtları
ATCC={'KZ','AZ','TM','AT','HU','CZ','SK','RS','BY','PY','ML','ZW','CH'}; CARI=S("Bandar Anzali,Bandar Noshahr,Makhachkala,Astrakhan")
KARA={'GB':S("Annalong,Bedlington,Bryn,Caerphilly,Croydon,Glasgow Apt,Ilford,Knowsley,Llanarmon,Neath Abbey,Colchester,Dartford"),
 'CA':S("Don Mills,Concord,Mandeville,Tillsonburg,Clarkson,Newcastle,Georgetown,Sherbrooke"),
 'CN':S("Ganzhou,Buji,Beijiao,Hangzhou,Jiading,Jiaxing,Qingxi,Shunde,Tangshan,Xiaolan,Xialong,Xiaoshan,Deqing,Lanshi,Leliu,Mafang,Fangcun,Heshan,Gaoxiong,Taicheng"),
 'IT':S("Orta Nova,Vado/Bologna,Croce"),'KR':S("Seoul"),'DE':S("Bramel,Hollage"),'TH':S("Lat Krabang"),'NZ':S("Levin,Blenheim,Christchurch"),'AR':S("Concepcion"),
 'FR':S("Abbeville,Izon"),'DK':S("Brabrand,Brondby,Havdrup,Frederiksberg"),'NL':S("Middelburg,Groot-Ammers,Alkmaar"),'IN':S("Tadri"),'GR':S("Attiki,Athinai"),'VN':S(""),'DZ':S("Algeria"),'ID':S("Pamekasan"),'LB':S("")}
# oyunda zaten olan 82 limanın kayıtları
VAR=set("TRAMR TRISK TRALI TRSSX ROCND BGVAR EGDAM ITRAN ESTAR MACAS MAJFL NLRTM DEHAM FRURO PLGDN NONVK USMSY USORF COBAQ COPBO BRSSZ BRTUB BRITQ ARROS GNKMR ZARCB ZADUR KEMBA JOAQB INMUN INPRT BDCGP SGSIN VNHPH CNCAN CNTAO KRKPO JPKSM AUPHE AUNTL AUKWI CAVAN CACXP TRMER TRKUS GRPIR ESBCN USNYC USMIA USHOU USLAX ECGYE NGBON SAYNB SARTA QARLF AEJEA AEFJR CNSHA AUGLT CNZOS CNNGB CNTSN CNXIP CNYTN CNSZX CNHKG HKHKG SAJED OMSLL OMSOH KWMAA KWMEA EGPSD EGALY DZAZW SNDKR CIABJ NGLOS AOLAD ZACPT MZMPM DJJIB".split())
AD={ # Türkçe karşılığı yerleşmiş ya da yazımı düzeltilen adlar
'TRAYV':'Ayvalık','TRBDM':'Bandırma','TRCES':'Çeşme','TRDAR':'Darıca','TRDYL':'Dörtyol','TRERE':'Karadeniz Ereğli','TRGEL':'Gelibolu','TRGCK':'Göcek','TRGOR':'Görele','TRGUL':'Güllük','TRHAY':'Haydarpaşa','TRINE':'İnebolu','TRIST':'İstanbul (Tarihî Yarımada)','TRIZM':'İzmir (Alsancak)','TRIZT':'İzmit','TRKRB':'Karabiga','TRMAD':'Mardaş','TRMUD':'Mudanya','TRNEM':'Nemrut Körfezi','TRTAS':'Taşucu','TRTEK':'Tekirdağ','TRYAR':'Yarımca',
'GRSKG':'Selanik','GRRHO':'Rodos','GRCHI':'Sakız','GRCFU':'Korfu','GRHER':'Kandiye','ITNAP':'Napoli','ITGOA':'Cenova','ITVCE':'Venedik','ITTRS':'Trieste','ITPMO':'Palermo','FRMRS':'Marsilya','PTLIS':'Lizbon','GBLON':'Londra','DKCPH':'Kopenhag','RULED':'Sankt Petersburg','RUNVS':'Novorossiysk','UAODS':'Odesa','GEBTM':'Batum','EGSCN':'Süveyş','ILJRS':'Kudüs','ILHFA':'Hayfa','SYLTK':'Lazkiye','SYTTS':'Tartus','LBBEY':'Beyrut','LBKYE':'Trablusşam','LYTIP':'Trablus','LYBEN':'Bingazi','DZALG':'Cezayir','DZORN':'Vahran','TNTUN':'Tunus','CYFMG':'Gazimağusa','CYKYR':'Girne','CYLMS':'Limasol','CYLCA':'Larnaka','JPTYO':'Tokyo','KRPUS':'Busan','KRINC':'Incheon','INBOM':'Mumbai','CUHAV':'Havana','AEAUH':'Abu Dabi','AEDXB':'Dubai','SADMN':'Dammam','QADOH':'Doha','YEADE':'Aden','YEHOD':'Hudeyde','SDPZU':'Port Sudan','BEANR':'Anvers','NLAMS':'Amsterdam','CNDLC':'Dalian','THBKK':'Bangkok','VNSGN':'Ho Chi Minh','ISREY':'Reykjavik','NOOSL':'Oslo','SESTO':'Stokholm','FIHEL':'Helsinki','GIGIB':'Cebelitarık','PAPTY':'Panama','MTMLA':'Valletta','ROCEV':'Çernavoda','MACEU':'Septe','ESCEU':'Septe','MATNG':'Tanca','KWKWI':'Kuveyt','BHBAH':'Bahreyn','MOMFM':'Makao','MXTAM':'Tampico'}
ACC={'BRRIO':'Rio de Janeiro','TRKMX':'Kumport'}
# gerçek limanlardan bilinen yaklaşık azami su çekimi (m); geri kalanı oyun tahminidir
DR=dict(x.split(':') for x in "BEANR:16 FRLEH:16 FRMRS:14.5 FRFOS:17 FRDKK:16.5 BEZEE:16 DEWVN:18 DEBRV:14.5 GBFXT:16 GBSOU:15.5 GBLGP:16 GBIMM:13.5 GBMLF:17 ESALG:17 ESVLC:16 ESBIO:18 ESCAR:17 ESLPA:15 ITGIT:17 ITTRS:17 ITGOA:14.5 ITTAR:20 GRSKG:11.5 MTMAR:15.5 PTSIE:17 PTLIS:14 SEGOT:13.5 NOMON:20 NOSTR:20 DKFRC:14.5 RUPRI:15 RULUG:16 RULED:10.5 RUNVS:18 UAYUZ:15 UAODS:13 UAILK:13.5 GEPTI:9.5 GEBTM:11 KRPUS:16.5 KRKAN:18 KRKWA:18 KRINC:14 KRUSN:17 JPTYO:15 JPYOK:16 JPNGO:15 JPUKB:15 JPOSA:15 JPOIT:23 JPKII:23 JPCHB:19 TWKHH:16 TWKEL:14.5 TWTXG:14 CNXMN:15.5 CNDLC:20 CNRZH:19 CNYNT:18 CNLYG:18 CNCFD:23 CNSHK:15.5 CNCWN:15.5 CNBAY:16 CNQHD:16 CNFAN:16 CNZHA:18 THLCH:16 THBKK:8.5 MYPKG:16 MYTPP:17 VNSGN:10.5 VNVUT:14 IDTPP:14 IDJKT:14 IDSUB:12 PHMNL:13 INNSA:15 INMUN:17 INMAA:15.5 INVTZ:17 INKRI:18 INCOK:14 INIXY:13 INTUT:14 LKCMB:17 PKKHI:15 PKBQM:13 PKGWD:12.5 AEKLF:16 AEAUH:15 AEDXB:11 IRBND:14.5 IRKHK:23 SADMN:14 SAJUB:16 QAHMD:15 BHBAH:14 YEADE:14.5 ERMSW:11 TZDAR:12 TZTGA:9 MZNPD:14 MZBEW:9.5 MGTMM:11 MUPLU:15 REPDG:14 NAWVB:13.5 GATDS:16 CMKBI:15 CMDLA:7 GHTEM:16 TGLFW:15 BJCOO:13 SNZIG:5 EGSUZ:13 EGAIS:16 LYTIP:11 TNRDS:9.5 MTMLA:11 CYLMS:15 LBBEY:15 ILASH:15 ILHFA:16 SYLTK:12 USSAV:14 USCHS:15 USBAL:15 USPHL:13 USPEF:14.5 USMOB:15 USTPA:12.5 USCRP:16.5 USLGB:17 USOAK:15 USSEA:15 USTIW:15 USPTV:8 USHNL:12 USLOP:23 CAHAL:16 CAMTR:11 CAPRR:17 CASPT:20 CAPCA:16 CASJB:13 MXVER:14 MXZLO:15.5 MXLZC:16.5 MXATM:12 PABLB:15 PACTB:15 PAMIT:15 JMKIN:15.5 BSFPO:15.5 DOCAU:15 PRSJU:12 COCTG:16 COBUN:13 PECLL:16 CLSAI:14 CLVAP:13.5 CLIQQ:12 ARBUE:10 ARBHI:13.7 UYMVD:11 BRRIO:14 BRPNG:12.5 BRSUA:16 BRRIG:14 BRPEC:15 BRSPB:18 AUMEL:14 AUSYD:14 AUBNE:14 AUFRE:14 AUDAM:19 AUPWL:19 AUHPT:18 AUABP:17 AUPKL:16 NZAKL:12.5 NZTRG:14 NZLYT:12.5 PGLAE:11 TRIST:9 TRIZM:11 TRIZT:14 TRGEM:14 TRGEB:15 TRDRC:15 TRYAR:15 TRNEM:18 TRTEK:18 TRTZX:10 TRKMX:15 TRAYT:9.5 TRERE:17 TRZON:9 TRDYL:18 TRMAD:14 TRHAY:11 TRRIZ:9 TRHOP:9.5 TRBDM:11 TRSIC:7".split())
if __name__=='__main__':
  ne=[(f['geometry']['coordinates'],f['properties']['scalerank']) for f in json.load(open('ne/ne_10m_ports.json'))['features']]
  gl=K.gl
  from shapely.geometry import Point
  L=[];at=collections.Counter();kod=set()
  for x in sorted(o,key=lambda x:(-(x['t'] or 0),len(x['ad']))):
    c=x['id'][:2]; n=norm(x['ad']); us=x['cty']=='United_states'
    if x['id'] in VAR: at['zaten var']+=1; continue
    if c in ATCC and x['cty'] not in('Montenegro',) and x['id'] not in('RSBAR',) or n in CARI: at['kapalı su/kara']+=1; continue
    if x['b'] is None or (us and n not in US) or (not us and x['k']>12 and n not in NEHIR): at['denizle bağı yok']+=1; continue
    if x['b'][2]>(110 if n in NEHIR or us else 95) or n in KARA.get(c,()): at['denizle bağı yok']+=1; continue
    ad=AD.get(x['id']) or re.sub(r',.*','',x['ad']).strip(); ad=re.sub(r'\s*\((Fl|Me|Wa|Nt)\)','',ad); ad=ad.replace(' Usa','').replace('Bandirmar','Bandırma').replace('De Jan Eiro','de Janeiro').replace(' Pt','').replace('N Chris','')
    ad=re.sub(r'(Termin)[a-z]*$',r'\1al',ad) if 'Termin' in ad else ad; ad=re.sub(r' (S|N)\.Chris$','',ad)
    if ad.isupper(): ad=ad.title()
    bas=norm(re.sub(r'\(.*?\)|^Port ( ?of)?| Harbour| Terminal','',ad))
    kop=[y for y in L if (K.gc(y['q'],x['q'])<35 and (y['bas']==bas)) or (K.gc(y['q'],x['q'])<.15)]
    if x['id'] in kod or kop: at['tekrar']+=1; continue
    kod.add(x['id']); L.append(dict(x,ad=ad,bas=bas))
  # derinlik sınıfı
  import random
  for x in L:
    r=random.Random(x['id']); s=min((sr for q,sr in ne if K.gc(q,x['q'])<12),default=9)
    gol=any(g.buffer(.12).contains(Point(x['q'])) for g in gl)
    if x['id'] in DR: d=float(DR[x['id']])
    elif gol: d=8.0
    elif re.search(r'Terminal|LNG|Oil',x['ad']): d=round(r.uniform(15,21),1)
    elif x['t'] : d=round(r.uniform(12,14.5),1)
    elif s<9: d=round(r.uniform(9.5,12),1)
    else: d=round(r.uniform(6.5,9.5),1)
    x['d']=d; x['gol']=gol
  print(len(L),at)
  for c in('TR','IT','JP','GR','CA'): print(c,[(x['ad'],x['d']) for x in L if x['id'][:2]==c][:60])
  print('US',len([1 for x in L if x['cty']=='United_states'])); print('eksik US',[u for u in US if u not in {norm(x['ad']) for x in L}][:80])
  print('eksik DR',[k for k in DR if k not in kod]); print('eksik AD',[k for k in AD if k not in kod])
  json.dump(L,open('p2.json','w'),ensure_ascii=False)
