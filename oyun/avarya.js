// Müşterek avarya: ortak tehlikede bilerek yapılan fedakârlık gemi, yük ve navlun arasında paylaştırılır (York-Anvers Kuralları).
// Yükün yaklaşık fatura değeri, birim başına dolar
const AVD = { ore:100,coal:110,wheat:240,corn:210,soy:420,baux:60,clink:50,steel:650,scrap:370,urea:380,phos:150,sugar:440,nickel:60,salt:35,gyps:25,chip:90,petc:120,timber:350,cement:90,marble:300,paper:900,rebar:580,flour:380,fert:400,wind:9000,plant:8000,rail:9000,rig:9000,modul:12000,crane:8000,jacket:4000,box:40000,boxh:35000,boxe:2000,boxr:45000,gasoil:750,gasol:780,jet:800,naph:620,crude:560,fuel:470,palm:950,acid:90,meth:340,caus:400,sunf:1000,xyl:900,lpg:320,nh3:270,lng:250,car:24000,ev:32000,heavyv:60000,trail:3000,truck:4000,banana:900,meat:4500,citrus:900,fish:2800,cattle:1400,sheep:130 };
// hangi olay hangi tür dosya açar. yuk: denize atma, otur: karaya oturma, sig: sığınma limanı, yan: yangın
const AVE = { param:'yuk', monsoon:'yuk', icing:'yuk', sand:'otur', low:'otur', aurora:'otur', tsunami:'otur', cyclone:'sig', winter:'sig', rogue:'sig', ice:'sig', volcano:'sig', slosh:'sig', liq:'sig', imdg:'yan' };
// kalem: [ad, müşterek mi, kimin (s gemi, c yük, f navlun, '' hiçbiri), payı, neden]. Gemi kalemlerinin payı olayın hasar masrafından, yük kalemlerininki geminin fedakârlığından hesaplanır
const AVT = {
  yuk:{ h:'Gemi tehlikeli biçimde yattı. Kaptan gemiyi doğrultmak için güverte yükünün bir bölümünü bilerek denize attırdı ve römorkör çağırdı.', k:[
    ['Denize atılan yük',1,'c',.4,'Yük, gemi ve kalan yük kurtulsun diye bilerek feda edildi.'],
    ['Atılan yükün kaybedilen navlunu',1,'f',0,'Yük bilerek feda edildiyse o yükün navlunu da fedakârlık sayılır.'],
    ['Gemiyi sakin suya çeken römorkör',1,'s',.6,'Ortak tehlikeden kurtulmak için yapılan olağanüstü masraftır.'],
    ['Dalganın ezdiği küpeşte ve güverte donanımı',0,'s',.4,'Dalga hasarı kazadır, kimse bilerek yapmadı. Geminin sahibinde kalır.'],
    ['Gemi yatınca ambarda ezilen yük',0,'c',.3,'Yük kendiliğinden kaydı, bilerek feda edilmedi. Yükün sahibinde kalır.'],
    ['Yük geç vardığı için kaçan pazar fiyatı',0,'',.35,'Gecikmeden doğan zarar, kurallar gereği müşterek avaryaya hiç girmez.'] ] },
  otur:{ h:'Gemi sığlığa oturdu. Kaptan yükün bir bölümünü mavnalara aktarttı ve gemiyi römorkörlerle yüzdürdü.', k:[
    ['Gemiyi yüzdüren römorkörler',1,'s',.42,'Gemiyi ve yükü ortak tehlikeden kurtaran masraftır.'],
    ['Karaya çarpınca ezilen dip sacları',0,'s',.4,'Oturma bir kazadır. Kaza hasarı geminin sahibinde kalır.'],
    ['Yükün mavnalara aktarılması',1,'s',.18,'Oturan gemiyi hafifletmek için yapılan olağanüstü masraf paylaşılır.'],
    ['Aktarma sırasında denize dökülen yük',1,'c',.2,'Hafifletme kararının doğrudan sonucudur, bu yüzden paylaşılır.'],
    ['Oturma anında ıslanan yük',0,'c',.3,'Islanma kazanın kendisinden doğdu. Yükün sahibinde kalır.'],
    ['Kiracının gecikme için istediği tazminat',0,'',.35,'Gecikmeden doğan zarar, kurallar gereği müşterek avaryaya hiç girmez.'] ] },
  sig:{ h:'Gemi yoluna güvenle devam edemez hâle geldi. Kaptan gemiyi ve yükü kurtarmak için römorkörle bir sığınma limanına girdi.', k:[
    ['Kazada hasar gören gemi donanımı',0,'s',.4,'Kaza hasarıdır, bilerek yapılmadı. Geminin sahibinde kalır.'],
    ['Sığınma limanına kadar çeken römorkör',1,'s',.32,'Gemi ve yük birlikte tehlikedeyken yapılan olağanüstü masraftır.'],
    ['Sığınma limanının giriş ve kılavuz ücretleri',1,'s',.13,'Ortak güvenlik için girilen limanın ücretleri paylaşılır.'],
    ['Onarım için yükün indirilip yeniden yüklenmesi',1,'s',.15,'Yolculuğun güvenle sürmesi için gereken onarım uğruna yapıldı, bu yüzden paylaşılır.'],
    ['Yolda kendiliğinden bozulan yük',0,'c',.3,'Yükün kendi yapısından doğan zarar, yükün sahibinde kalır.'],
    ['Yük geç vardığı için kaçan pazar fiyatı',0,'',.35,'Gecikmeden doğan zarar, kurallar gereği müşterek avaryaya hiç girmez.'] ] },
  yan:{ h:'Yükte yangın çıktı. Kaptan yangını söndürmek için yük bölümünü bilerek suya boğdu ve kurtarma römorkörü çağırdı.', k:[
    ['Alevlerin yaktığı yük',0,'c',.5,'Yangın bir kazadır. Yanan yük sahibinde kalır.'],
    ['Söndürme suyunun bozduğu yük',1,'c',.4,'Su, gemi ve kalan yük kurtulsun diye bilerek basıldı.'],
    ['Kurtarma römorkörünün ücreti',1,'s',.35,'Ortak tehlikeden kurtulmak için yapılan olağanüstü masraftır.'],
    ['Yangının yaktığı gemi sacları',0,'s',.4,'Alevin yaptığı hasar kazadır. Geminin sahibinde kalır.'],
    ['Söndürme suyunun gemide yaptığı hasar',1,'s',.25,'Söndürmek için bilerek verilen zarar fedakârlıktır.'],
    ['Dumanın kokusunu alan yük',0,'c',.2,'Kurallar duman ve ısı hasarını açıkça dışarıda bırakır.'] ] } };
const AVO = [ // [seçenek, tahsil oranı, itibar, sonuç]
  ['Yük sahibinden avarya senedi, sigortacısından garanti mektubu al, sonra yükü teslim et',1,0,'Doğru sıra buydu. Yükün payı artık teminat altında.'],
  ['Yükü hemen teslim et, payını sonra iste',.4,0,'Yük elinizden çıktı. Taşıyanın yük üzerindeki hapis hakkı teslimle biter, bu yüzden payın ancak bir kısmı toplanabildi.'],
  ['Yükün bir kısmını sat, payını satıştan al',.5,-4,'Mahkeme kararı olmadan yük satılamaz. Alıcı tazminat istedi, itibarınız düştü.'] ];
const AVI = [ // yük sahibinin kusur itirazına yanıt
  ['Payın yarısına uzlaş',.5,'Gemi sefere bakımsız çıktığı için dava riskliydi. Payın yarısını aldınız.'],
  ['Payın tamamı için dava aç',.1,'Mahkeme, geminin sefere bakımsız çıktığını kabul etti. Yük sahibi payını ödemekten kurtuldu.'],
  ['Payı istemekten vazgeç',0,'Hiç tahsilat yapmadınız. Oysa uzlaşmayla payın yarısı alınabilirdi.'] ];
const avBin = x => Math.max(1e3,Math.round(x/1e3)*1e3);
function avTur(v,r){ const t=r?.hit&&AVE[r.id], c=CARGOS[v.cg.cg]; if (!t||!AVD[v.cg.cg]||c.t==='pax'||v.cls===21||r.cost<3e4||v.hij) return null; return t==='yuk'&&!(['cont','gen'].includes(cat(v.cls))&&c.t!=='heavy')?'sig':t; }
const avIlk = (G,v) => G.ilk||kapali(G,'eks',2)?null:(v.log||[]).find(r=>avTur(v,r));
// dosya sefer biterken açılır. Bütün tutarlar dosyaya yazılır, sonradan değişmez
function avAc(G,v,s,cond0){ const e=avIlk(G,v); if (!e||(G.avr??=[]).some(a=>a.id===v.id)) return null; const t=avTur(v,e), r=rng(G.seed,v.cg.id,'avarya'), T=AVT[t], u=AVD[v.cg.cg], q=v.act.qty, own=T.k.reduce((a,k)=>a+(k[1]&&k[2]==='s'?k[3]:0),0)*e.cost;
  let atik=0; const K=T.k.map(k=>{ const z=.8+r()*.4; if (k[2]==='s') return avBin(e.cost*k[3]); if (k[2]==='f') return -1; if (k[2]===''||t!=='yuk'||!k[1]) return avBin(own*k[3]*z); atik=Math.min(q*.2,Math.max(1,Math.round(own*k[3]*z/u))); return avBin(atik*u); }); // denize atılan yük tam adet ya da ton
  const f=v.act.gross/q; K.forEach((x,i)=>{ if (x<0) K[i]=avBin(atik*f); });
  const a={ id:v.id, t, ev:e.id, ship:v.ship, cls:v.cls, q:G.q, rt:[v.cg.load,v.cg.disch], cg:v.cg.cg, w:q, K, ...(atik?{atik}:{}), V:[avBin(Math.max(shipValue({...s,cond:cond0},mk(G)),e.cost*2)),avBin(q*u),avBin(v.act.gross)], ku:cond0<66?Math.round(cond0):0, st:0, s:[] }; G.avr.push(a); v.ga=1; return a; }
// paylaştırma: kurtulan değer = kazadan önceki değer − özel avarya. Feda edilen mal da payını öder, çünkü bedeli ona geri verilir
function avHes(a){ const T=AVT[a.t].k, top=(g,w)=>T.reduce((x,k,i)=>x+(k[1]===g&&k[2]===w?a.K[i]:0),0), G0=['s','c','f'].map(w=>top(1,w)), P=['s','c','f'].map(w=>top(0,w)), KD=a.V.map((v,i)=>v-P[i]), ga=G0.reduce((x,y)=>x+y,0), tk=KD.reduce((x,y)=>x+y,0), or=ga/tk, pay=KD.map(k=>k*or); return { G0, P, KD, ga, tk, or, pay, net:pay.map((x,i)=>x-G0[i]), al:Math.max(0,pay[1]-G0[1]) }; }
const avYan = a => AVT[a.t].k.filter((k,i)=>a.s[i]!==k[1]).length;
function avBitir(G,a,auto){ const h=avHes(a), n=avYan(a), tem=auto?.4:AVO[a.tem][1], it=a.ku?auto?0:AVI[a.itz][1]:1, sin=auto?.8:1-.06*n, ucr=a.dog&&!auto?0:avBin(6e3*scale(a.cls)), dv=a.ku&&a.itz===1&&!G.ins?.fdd?avBin(25e3*scale(a.cls)):0;
  a.res={ al:Math.round(h.al*tem*it*sin), tam:h.al, ucr, dv, n }; const net=a.res.al-ucr-dv; G.cash+=net; G.qx.law=(G.qx.law||0)-net; a.st=9; if (auto) a.auto=1; else G.rep=clamp(G.rep+AVO[a.tem][2]+(!a.tem&&!n?1:0),5,100);
  const kay=h.al*(a.ku?.5:1)-a.res.al; if (kay>2e4) addErr(G,'avarya',kay,a.auto?`${a.ship} için avarya dosyası çeyrek bitmeden sonuçlandırılmadı`:a.tem?`${a.ship} avaryasında “${AVO[a.tem][0]}” seçildi`:a.ku&&a.itz?`${a.ship} avaryasında “${AVI[a.itz][0]}” seçildi`:`${a.ship} avaryasında ${n} kalem yanlış ayrıldı`);
  if (G.cash<0&&!G.crisis) G.crisis={need:-G.cash,q:G.q}; return a; }
const avKapat = G => { for (const a of G.avr||[]) if (a.st<9) avBitir(G,a,1); };
const avAcik = G => (G.avr||[]).filter(a=>a.st<9);

/* ---------- Ekran ---------- */
const avNot = (v,r) => G.ilk||avIlk(G,v)!==r?'':`<div class="note"><b>Müşterek avarya ilan edildi</b><br>${AVT[avTur(v,r)].h} Zararı gemi, yük ve navlun birlikte paylaşacak. Sefer bitince dosyayı siz hesaplayacaksınız.</div>`;
// olay sahnesi: römorkör yalnız denizde görünür, limanda zaten rıhtımdadır
const avSahne = (v,r) => { if (G.ilk||avIlk(G,v)!==r) return; const t=avTur(v,r); if (t==='yan'||t==='yuk'||!isPt(ORD[sail.li])) X3.avarya?.(t); };
const avKutu = () => { const L=avAcik(G), D=(G.avr||[]).filter(a=>a.st===9).slice(-4).reverse(); return L.length||D.length?`<h3>Müşterek avarya</h3>${L.map(a=>`<button class="opt" data-a="av" data-v="${esc(a.id)}"><b>${esc(a.ship)}, ${EVENTS.find(e=>e.id===a.ev).n}</b><small>${PORT[a.rt[0]].name} – ${PORT[a.rt[1]].name}. Zararı gemi, yük ve navlun arasında paylaştırın</small></button>`).join('')}${D.map(a=>`<div class="row sp ln"><span class="g">${esc(a.ship)}, ${qName(a.q)}<br><span class="mut">${a.auto?'Süresinde bakılmadı':'Yükten tahsil edilen'} ${usd(a.res.al)}</span></span><button data-a="av" data-v="${esc(a.id)}">Hesaba bak</button></div>`).join('')}`:''; };
const AVN = ['Gemi','Yük','Navlun'];
const avAdim = n => `<p class="mut">Adım ${n} / 3</p>`;
function avPay(a,h){ const y=(n,f)=>`<tr><td>${n}</td>${[0,1,2].map(i=>`<td>${f(i)}</td>`).join('')}</tr>`; return `<div class="scroll"><table><tr><th></th>${AVN.map(n=>`<th>${n}</th>`).join('')}</tr>${y('Kurtulan değer',i=>usd(h.KD[i]))}${y(`Payı, %${n1(h.or*100,3)}`,i=>usd(h.pay[i]))}${y('Kendi fedakârlığı',i=>usd(h.G0[i]))}${y('<b>Sonuç</b>',i=>`<b>${Math.abs(h.net[i])<1?'0':`${usd(Math.abs(h.net[i]))} ${h.net[i]>0?'öder':'alır'}`}</b>`)}</table></div>
  <div class="avc" role="img" aria-label="Kurtulan değerlerin payları">${AVN.map((n,i)=>`<i class="a${i}" style="flex:${Math.max(.03,h.KD[i]/h.tk)}"></i>`).join('')}</div><p class="avl">${AVN.map((n,i)=>`<span><i class="a${i}"></i>${n} ${pct(h.KD[i]/h.tk)}</span>`).join('')}</p>`; }
function avCoz(a,h){ const T=AVT[a.t].k, L=T.map((k,i)=>k[1]?n0(a.K[i]):'').filter(Boolean); return `<ol><li>Paylaşılacak toplam = ${L.join(' + ')} = ${usd(h.ga)}</li><li>Kurtulan değerler toplamı = ${h.KD.map(x=>n0(x)).join(' + ')} = ${usd(h.tk)}</li><li>Oran = ${n0(h.ga)} ÷ ${n0(h.tk)} = %${n1(h.or*100,3)}</li><li>Yükün payı = ${n0(h.KD[1])} × %${n1(h.or*100,3)} = ${usd(h.pay[1])}</li>${h.G0[1]?`<li>Yükün sonucu = ${n0(h.pay[1])} − ${n0(h.G0[1])} (feda edilen yük) = ${usd(h.pay[1]-h.G0[1])}</li>`:''}</ol>`; }
function avView(a){ const T=AVT[a.t], h=avHes(a), c=CARGOS[a.cg], E=EVENTS.find(e=>e.id===a.ev), bas=`<button class="lnk" data-a="av" data-v="">Hukuk sayfasına dön</button><h2>Müşterek avarya</h2><p><b>${esc(a.ship)}</b>, ${qt(a.cg,a.w)} ${lc(c.n)}, ${PORT[a.rt[0]].name} – ${PORT[a.rt[1]].name}. Olay: ${lc(E.n)}.</p>`;
  const sin=()=>`<div>${T.k.map((k,i)=>{ const ok=a.s[i]===k[1]; return `<div class="avk ${ok?'':'yan'}"><div class="row sp"><b class="g">${k[0]}</b><span>${usd(a.K[i])}</span></div><small>${a.s[i]==null?'':ok?'<span class="good">Doğru.</span> ':'<span class="bad">Yanlış.</span> '}${k[1]?'Müşterek avarya':k[2]?'Özel avarya':'Paylaşılmaz'}. ${k[4]}</small></div>`; }).join('')}</div>`;
  if (a.st===0) return `${bas}${avAdim(1)}<p>${T.h}</p><div class="note"><b>Kural</b><br>Ortak bir tehlikeden kurtulmak için bilerek yapılan fedakârlığı gemi, yük ve navlun birlikte öder. Kazayla oluşan zarar ise özel avaryadır, malın sahibinde kalır.</div><h3>Gemi boşaltma limanında. Yükü nasıl teslim edeceksiniz?</h3>${AVO.map((o,i)=>`<button class="opt" data-a="av-t" data-v="${i}">${o[0]}</button>`).join('')}`;
  if (a.st===1){ const n=T.k.filter((_,i)=>a.s[i]!=null).length; return `${bas}<p class="note">${AVO[a.tem][3]}</p>${avAdim(2)}<h3>Hangi zarar paylaşılır?</h3><p>${T.h}${a.atik?` Denize atılan yük: ${qt(a.cg,a.atik)}.`:''} Her kalem için karar verin.</p>${T.k.map((k,i)=>`<div class="avk"><div class="row sp"><b class="g">${k[0]}</b><span>${usd(a.K[i])}</span></div><div class="seg"><button data-a="av-s" data-v="${i},1" aria-pressed="${a.s[i]===1}">Paylaşılır</button><button data-a="av-s" data-v="${i},0" aria-pressed="${a.s[i]===0}">Sahibinde kalır</button></div></div>`).join('')}<button class="pri" data-a="av-u" style="width:100%" ${n<T.k.length?'disabled':''}>${n<T.k.length?`${T.k.length-n} kalem daha kaldı`:'Avarya uzmanına gönder'}</button>`; }
  if (a.st===2) return `${bas}${avAdim(3)}<h3>${avYan(a)?`${T.k.length-avYan(a)} / ${T.k.length} kalem doğru`:'Bütün kalemler doğru'}</h3>${sin()}
  <h3>Kurtulan değerler</h3><p>Her taraf, kurtulan malının değeri kadar paya girer. Kazadan önceki değerden özel avarya düşülür. Feda edilen mal düşülmez, çünkü bedeli sahibine geri ödenir.</p><div class="scroll"><table><tr><th></th>${AVN.map(n=>`<th>${n}</th>`).join('')}</tr><tr><td>Kazadan önceki değer</td>${a.V.map(x=>`<td>${usd(x)}</td>`).join('')}</tr><tr><td>Özel avarya</td>${h.P.map(x=>`<td>${x?'−'+usd(x):'0'}</td>`).join('')}</tr><tr class="t"><td>Kurtulan değer</td>${h.KD.map(x=>`<td>${usd(x)}</td>`).join('')}</tr></table></div>
  <label>Müşterek avarya oranı yüzde kaç? (paylaşılan toplam ÷ kurtulan değerler toplamı)<span class="row"><input id="av-or" class="g" inputmode="decimal" autocomplete="off" placeholder="Örnek: 1,25"><button class="pri" data-a="av-h">Kontrol et</button></span></label>${a.dn?`<p class="bad" role="status">Bu oran tutmadı. Paylaşılan ${T.k.filter(k=>k[1]).length} kalemi toplayıp üç kurtulan değerin toplamına bölün.</p>`:''}<button class="lnk" data-a="av-g">Hesabı göster</button><p class="mut">Hesabı kendiniz bulursanız avarya uzmanına ücret ödemezsiniz.</p>`;
  if (a.st===3) return `${bas}<h3>Paylaştırma</h3>${avPay(a,h)}<div class="note"><b>Yük sahibi itiraz etti</b><br>Gemi sefere ${a.ku} kondisyonla, bakımı eksik çıktı. Yük sahibinin avukatı, gemi denize elverişsiz olduğu için payı ödemeyeceklerini söylüyor.</div><h3>Yanıtınız</h3>${AVI.map((o,i)=>`<button class="opt" data-a="av-i" data-v="${i}">${o[0]}</button>`).join('')}`;
  const z=a.res; return `${bas}<div class="hero"><div><span>Yükten tahsil edilen</span><div class="big">${usd(z.al)}</div></div><div><span>Yükün borcu</span><div class="big">${usd(z.tam)}</div></div><div><span>Uzman ve avukat</span><div class="big">${usd(z.ucr+z.dv)}</div></div></div>
  ${a.auto?'<p class="note">Dosyaya çeyrek bitene kadar bakmadınız. Yük teminatsız teslim edildi, payın ancak bir kısmı toplanabildi.</p>':`<p>${AVO[a.tem][3]}</p>${z.n?`<p>${z.n} kalemi yanlış ayırdığınız için yük tarafı hesaba itiraz etti ve tahsilat azaldı.</p>`:''}${a.ku?`<p>${AVI[a.itz][2]}</p>`:''}`}${z.tam?'':'<p>Yük, denize giden malı yüzünden zaten payından fazlasını vermiş. Bu yüzden borçlu değil alacaklı çıktı. Geminin ödeyeceği payı tekne sigortanız (H&M) karşıladı.</p>'}
  <h3>Paylaştırma</h3>${avPay(a,h)}<p>Ödenen ve alınan paylar birbirini tam karşılar. Geminin fedakârlığı önce sizin cebinizden çıkmıştı, yükün payı bunun bir kısmını geri getirdi.</p>${avCoz(a,h)}${katla('avk','Kalemler ve nedenleri',sin())}
  <div class="note"><b>Neden önemli?</b><br>York-Anvers Kuralları’na göre müşterek avarya için ortak tehlike, bilerek yapılan olağanüstü fedakârlık ve makul davranış gerekir. Gemi sefere elverişsiz çıkmışsa yük sahibi payını ödemekten kurtulabilir. CMA CGM Libra davasında mahkeme böyle karar verdi.</div>`; }
const avBul = () => (G.avr||[]).find(a=>a.id===U.av);
const avSon = a => { if (a.ku) a.st=3; else avBitir(G,a); save(); render(); };
const AVA = {
  av(v){ U.av=v||null; U.wh=null; U.tab='law'; render(); },
  'av-t'(v){ const a=avBul(); if (a?.st!==0) return; a.tem=+v; a.st=1; if (v==='0') toast('Yükün payı teminat altında'); save(); render(); },
  'av-s'(v){ const a=avBul(), [i,x]=v.split(',').map(Number); if (a?.st!==1) return; a.s[i]=x; save(); render(true); },
  'av-u'(){ const a=avBul(); if (a?.st!==1) return; a.st=2; save(); render(); },
  'av-h'(){ const a=avBul(); if (a?.st!==2) return; const v=parseN($('#av-or').value), o=avHes(a).or*100; if (!Number.isFinite(v)) return toast('Önce bir sayı yazın'); if (Math.abs(v-o)<=Math.max(.006,o*.01)){ a.dog=1; toast('Doğru hesap'); return avSon(a); } a.dn=1; save(); render(true); },
  'av-g'(){ const a=avBul(); if (a?.st!==2) return; a.gos=1; avSon(a); },
  'av-i'(v){ const a=avBul(); if (a?.st!==3) return; a.itz=+v; avBitir(G,a); save(); render(); } };
