// Liman devleti denetimi: oyuncu, denetçi gelmeden gemiyi dolaşır, eksikleri bulur ve giderir.
// Bölge: [ad, plandaki x, y, genişlik, yükseklik]
const DNB = { kop:['Köprüüstü',46,8,52,24], can:['Can kurtarma',100,30,46,20], yas:['Yaşam mahalli',46,34,52,28], mak:['Makine dairesi',24,66,84,34], gvr:['Güverte ve ambar',152,40,176,24], bas:['Baş taraf',334,34,44,30], evr:['Gemi ofisi, belgeler',152,68,96,30] };
// k bölge, n ne bulundu, d düzeltme, s saat, c $, a 1 ise gemi tutulur, w neden önemli
const DNE = [
  { k:'yas', n:'Yangın kapısı kendiliğinden kapanmıyor, altına takoz konmuş', d:'Kapı yayını değiştir, takozu kaldır', s:1, c:900, a:1, w:'Yangın kapıları denetimlerde en sık yazılan eksiklerin başında gelir. Açık kapı dumanı merdivene taşır.' },
  { k:'yas', n:'Mutfak davlumbazında kalın yağ birikmiş', d:'Davlumbazı temizlet', s:1, c:300, a:0, w:'Biriken yağ mutfak yangınını kanala taşır.' },
  { k:'yas', n:'İki tayfanın çalışma ve dinlenme çizelgesi boş', d:'Çizelgeyi gerçek saatlerle tamamlat', s:1, c:0, a:0, w:'MLC, dinlenme sürelerinin kaydını ister. Denetçi çizelgeyi jurnalle karşılaştırır.' },
  { k:'can', n:'Can filikasının indirme freni sıkışmış', d:'Servis teknisyeni çağır, freni onart', s:3, c:9500, a:1, w:'İnmeyen filika gemiyi tutma nedenidir.' },
  { k:'can', n:'Can salının hidrostatik kilidinin tarihi geçmiş', d:'Yeni kilit tak', s:1, c:450, a:0, w:'Kilit çalışmazsa sal gemiyle birlikte batar.' },
  { k:'can', n:'Can yeleklerinden dördünün ışığı yanmıyor', d:'Işıkları değiştir', s:1, c:200, a:0, w:'Gece suda ışığı olmayan kişi zor bulunur.' },
  { k:'mak', n:'Acil durum jeneratörü çalışmıyor', d:'Aküyü değiştir, yükte deneme yap', s:2, c:3200, a:1, w:'Ana güç kesilince aydınlatmayı, telsizi ve yangın pompasını bu jeneratör besler.' },
  { k:'mak', n:'Yağlı su ayırıcısının alarmı ayarsız', d:'Ölçeri ayarlat, deneme kaydı tut', s:2, c:4200, a:1, w:'MARPOL, denize 15 ppm üstünde yağlı su verilmesini yasaklar.' },
  { k:'mak', n:'Acil yangın pompası düşük basınç veriyor', d:'Salmastrayı değiştir, basınç denemesi yap', s:2, c:2600, a:1, w:'Yangında makine dairesi terk edilirse su ancak bu pompadan gelir.' },
  { k:'mak', n:'Yakıt borusunun koruyucu kılıfı sökülmüş', d:'Kılıfı yerine tak', s:1, c:700, a:0, w:'Yüksek basınçlı yakıt sızıntısı sıcak yüzeyde tutuşur.' },
  { k:'kop', n:'Seyir haritalarında son düzeltmeler işlenmemiş', d:'Elektronik haritayı güncelle', s:1, c:350, a:0, w:'Güncel olmayan harita yeni batığı göstermez.' },
  { k:'kop', n:'Sefer planı yalnız kılavuz istasyonuna kadar yapılmış', d:'Planı rıhtımdan rıhtıma tamamla', s:1, c:0, a:0, w:'SOLAS, planın rıhtımdan rıhtıma yapılmasını ister.' },
  { k:'kop', n:'EPIRB cihazının pili bitmiş', d:'Pili ve kilidi değiştir', s:1, c:1200, a:1, w:'Gemi batarsa yeri uyduya bu cihaz bildirir.' },
  { k:'gvr', n:'Ambar ağzı lastiği yırtık, kapak su sızdırıyor', d:'Lastiği yenile, su testi yap', s:3, c:7800, a:1, w:'Yükleme sınırı kuralları su geçirmez kapak ister. Sızıntı yükü de bozar.' },
  { k:'gvr', n:'Borda iskelesinin korkuluğu gevşek', d:'Dikmeleri kaynat, ağı ger', s:1, c:400, a:0, w:'Denetçinin gördüğü ilk yer iskeledir. Bozuk iskele, kötü bir ilk izlenim ve düşme tehlikesidir.' },
  { k:'gvr', n:'Hava firar başlığının topu eksik', d:'Topu yerine koy', s:1, c:250, a:0, w:'Dalga bu borudan balast tankına su doldurur.' },
  { k:'bas', n:'Demir ırgatının freni aşınmış', d:'Balatayı değiştir', s:2, c:5200, a:1, w:'Freni tutmayan demir gemiyi durduramaz.' },
  { k:'bas', n:'Halatlardan ikisinde kopuk teller var', d:'Halatları ıskartaya ayır, yenisini ser', s:1, c:3800, a:0, w:'Kopan halat rıhtımdaki insanı öldürebilir.' },
  { k:'evr', n:'Emniyet yönetim sisteminde açık kalmış üç bulgu var', d:'Bulguları kapat, kanıtları dosyala', s:2, c:600, a:1, w:'ISM bulguları, geminin kendi eksiklerini düzeltmediğini gösterir. Sık tutma nedenidir.' },
  { k:'evr', n:'Balast suyu kayıt defteri iki haftadır doldurulmamış', d:'Kayıtları jurnalden tamamla', s:1, c:0, a:0, w:'Balast Suyu Sözleşmesi her işlemin yazılmasını ister.' },
];
const DNG = 1; // bir bölgeyi dolaşmak bir saat sürer
let dn=null; const DNT='Gemi denetçiden önce dolaşıldı';
// src: 'sef' gerçek sefer, 'egt' eğitim merkezi
function dnStart(src){ drStop(); arzS=im=null; const v=src==='sef'?sail.v:null, s=v?G.ships.find(x=>x.id===v.ship):null, r=v?rng(G.seed,v.cg.id,'denetim'):Math.random, n=v?clamp(Math.round(3+(92-s.cond)/9+r()*2),3,9):5+Math.floor(r()*3), L=DNE.map((_,i)=>[r(),i]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
  const agir=L.filter(i=>DNE[i].a).slice(0,Math.max(1,Math.round(n*.45))), hafif=L.filter(i=>!DNE[i].a).slice(0,n-agir.length); dn={ src, T:9+(v?G.crew:1), h:0, c:0, e:[...agir,...hafif], gor:[], yap:[], r0:r(), end:null, k:v?clamp(Math.sqrt(scale(v.cls)),.7,2):1 }; (onEg()?start:panel).scrollTop=0; miniDraw(); }
const dnKal=()=>dn.T-dn.h;
function dnGez(k){ if (!dn||dn.end||dn.gor.includes(k)||dnKal()<DNG) return; dn.gor.push(k); dn.h+=DNG; dn.son=k; if (dn.e.some(i=>DNE[i].k===k)) Ses.ui(0); else Ses.ui(1); miniDraw(); }
function dnYap(i){ if (!dn||dn.end||dn.yap.includes(i)||!dn.gor.includes(DNE[i].k)||dnKal()<DNE[i].s) return; dn.yap.push(i); dn.h+=DNE[i].s; dn.c+=DNE[i].c*dn.k; Ses.ui(1); miniDraw(); }
// Denetçi belgelerden, köprüüstünden ve iskeleden başlar. Sonra rastgele iki bölgeye daha bakar. İlk baktığı yerlerde ağır eksik varsa bütün gemiyi dolaşır.
function dnBitir(){ if (!dn||dn.end) return; const kal=dn.e.filter(i=>!dn.yap.includes(i)), ilk=['evr','kop','gvr'], ek=['yas','can','mak','bas'], a=Math.floor(dn.r0*4), Z=[...ilk,ek[a],ek[(a+1+Math.floor(dn.r0*97)%3)%4]], agirIlk=kal.some(i=>DNE[i].a&&Z.includes(DNE[i].k)), B=agirIlk?Object.keys(DNB):Z, bul=kal.filter(i=>B.includes(DNE[i].k)), ag=bul.filter(i=>DNE[i].a).length;
  const c2=bul.reduce((t,i)=>t+DNE[i].c*1.6*dn.k+1200,0)+(ag?(38e3+22e3*ag)*dn.k:0), d=ag?1.6+ag*.8:bul.length?.1*bul.length:0, p=clamp(Math.round(100-ag*24-(bul.length-ag)*8-(kal.length-bul.length)*4),0,100);
  dn.end={ Z:B, tam:agirIlk, bul, kal, ag, d:+d.toFixed(2), c:Math.round((dn.c+c2)/100)*100, p }; eg.d=Math.max(eg.d||0,p); egSave(); if (dn.src==='sef') dnUygula(); Ses.ui(!ag); (onEg()?start:panel).scrollTop=0; miniDraw(); }
function dnUygula(){ const v=sail.v, ev=v.events[v.i], E=dn.end, s=G.ships.find(x=>x.id===v.ship); if (ev?.id!=='psc') return; v.A[ev.leg]=Math.max(.5,v.A[ev.leg]+E.d); v.A.cost+=E.c; s.cond=clamp(s.cond+dn.yap.length*.8,0,98); if (E.ag){ v.rep-=5; v.inc+=1; addErr(G,'denetim',E.c+E.d*v.est.tce,`${v.ship} ${E.ag} ağır eksikle tutuldu`); } else v.rep+=E.bul.length?.4:1.5;
  const res={ id:'psc', oi:0, hit:!!E.ag, d:E.d, cost:E.c, dn:1 }; v.log.push(res); v.i++; sail.res=res; save(); }
const dnSaat=h=>`${n0(h)} saat`;
function dnPlan(){ const g=dn.gor, E=dn.end; return `<svg class="dnp" viewBox="0 0 400 118" role="group" aria-label="Gemi planı"><path d="M12 62H386Q392 62 389 72L376 104Q372 110 362 110H40Q26 110 22 98Z" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.6"/><path d="M42 62V4H102V62M66 4V-1H82V4" fill="none" stroke="var(--ink)" stroke-width="1.6"/><path d="M0 92H18M384 92H400" stroke="#2a8f9c" stroke-width="2"/>
  ${Object.entries(DNB).map(([k,[n,x,y,w,h]])=>{ const s=g.includes(k), b=s?dn.e.filter(i=>DNE[i].k===k&&!dn.yap.includes(i)).length:0, z=E?.Z.includes(k); return `<g class="dz ${s?b?'ek':'ok':''} ${z?'den':''}" ${E?'':`data-a="dn-g" data-v="${k}" role="button" tabindex="${s?-1:0}"`} aria-label="${n}${s?`, ${b} eksik`:''}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/><text x="${x+w/2}" y="${y+h/2+4}" text-anchor="middle">${s?b?b+' eksik':'✓':'?'}</text></g>`; }).join('')}</svg>`; }
function dnView(){ const E=dn.end, sat=(i,z)=>`<div class="ln"><b>${DNE[i].n}.</b>${DNE[i].a?' <span class="bad">Ağır eksik</span>':''}<br><span class="mut">${DNB[DNE[i].k][0]}. ${DNE[i].w}</span>${z||''}</div>`;
  if (E){ const ok=dn.e.filter(i=>dn.yap.includes(i)); return `<h2>${E.ag?'Gemi tutuldu':E.bul.length?'Küçük eksiklerle geçti':'Denetim temiz geçti'}</h2><p>${E.ag?`Denetçi ${E.ag} ağır eksik yazdı. Gemi, eksikler giderilip yeniden denetlenene kadar kalkamaz.`:E.bul.length?`Denetçi ${E.bul.length} küçük eksik yazdı. Hepsi kalkıştan önce giderildi.`:'Denetçi hiçbir eksik yazmadı.'}${E.tam?' İlk baktığı yerlerde ağır eksik görünce bütün gemiyi dolaştı.':''}</p>${kdSoz('collins',E.ag?'tut':E.bul.length?'az':'gec',E.ag?'kizgin':E.bul.length?'dusun':'saskin')}
    <div class="hero"><div><span>Puan</span><div class="big">${E.p}</div></div><div><span>Kayıp süre</span><div class="big">${n1(E.d)} gün</div></div><div><span>Toplam masraf</span><div class="big">${usd(E.c)}</div></div></div>${dnPlan()}<p class="mut">Kalın çerçeveli bölgelere denetçi baktı.</p>
    ${E.bul.length?`<h3>Denetçinin bulduğu eksikler</h3>${E.bul.map(i=>sat(i)).join('')}`:''}${ok.length?`<h3>Sizin giderdikleriniz</h3>${ok.map(i=>sat(i)).join('')}`:''}${E.kal.length>E.bul.length?`<h3>Kimsenin görmediği eksikler</h3>${E.kal.filter(i=>!E.bul.includes(i)).map(i=>sat(i)).join('')}`:''}
    <div class="note"><b>Neden önemli?</b><br>${EVENTS.find(x=>x.id==='psc').edu}</div>${dn.src==='egt'?'<div class="row"><button class="pri g" data-a="dn" data-v="egt">Yeni denetim</button><button class="g" data-a="dn-x">Tatbikat listesi</button></div>':'<button class="pri" data-a="dn-x" style="width:100%">Sefere devam et</button>'}`; }
  const bul=dn.e.filter(i=>dn.gor.includes(DNE[i].k)), acik=bul.filter(i=>!dn.yap.includes(i)), bos=dn.son&&!dn.e.some(i=>DNE[i].k===dn.son);
  return `<h2>Denetçiden önce gemiyi dolaş</h2><p>Plandan bir bölge seçin. Bir bölgeyi dolaşmak bir saat sürer. Süre her şeye yetmez, bu yüzden önce gemiyi tutturacak eksikleri giderin.</p>
  <div class="drb"><div class="big"><span>${dnKal()}</span><small>saat kaldı</small></div><div class="g"><small>Denetçinin gelişi</small><div class="bar"><i style="width:${n0(dn.h/dn.T*100)}%"></i></div></div></div>${dnPlan()}
  <div class="drg">${Object.entries(DNB).map(([k,b])=>`<button data-a="dn-g" data-v="${k}" ${dn.gor.includes(k)||dnKal()<DNG?'disabled':''}>${b[0]}</button>`).join('')}</div>
  ${bos?`<p role="status"><b class="good">${DNB[dn.son][0]} temiz çıktı.</b></p>`:''}${bul.length?`<h3>Bulunan eksikler</h3>${[...acik,...bul.filter(i=>dn.yap.includes(i))].map(i=>sat(i,dn.yap.includes(i)?'<br><b class="good">Giderildi</b>':`<br><button data-a="dn-y" data-v="${i}" ${dnKal()<DNE[i].s?'disabled':''}>${DNE[i].d}, ${dnSaat(DNE[i].s)}${DNE[i].c?`, ${usd(DNE[i].c*dn.k)}`:''}</button>`)).join('')}`:''}
  <button class="pri" data-a="dn-b" style="width:100%;margin-top:14px">Denetçiyi gemiye al</button>`; }
const DNA = { dn(v){ dnStart(v); }, 'dn-g':dnGez, 'dn-y':v=>dnYap(+v), 'dn-b':dnBitir, 'dn-x'(){ const s=dn?.src; dn=null; if (s==='sef') return ACT['ev-go'](); miniDraw(); } };
app.addEventListener('keydown',e=>{ if ((e.key==='Enter'||e.key===' ')&&e.target.matches?.('.dz[data-a]')){ e.preventDefault(); dnGez(e.target.dataset.v); } });
const dnKart = () => `<h3>Liman devleti denetimi</h3><p class="mut">Denetçi gelmeden gemiyi dolaşın, eksikleri bulup giderin. Her denetimde eksikler değişir.</p><div class="row sp ln"><span class="g"><b>Denetime hazırlık</b><br><span class="mut">${eg.d!=null?`En iyi puan ${eg.d}`:'Henüz yapılmadı'}</span></span><button data-a="dn" data-v="egt">Başla</button></div>`;
