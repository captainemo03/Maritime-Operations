// Navlun Postası: her çeyrek kapanınca oyundaki gerçek rakamlardan yazılan bir sayfalık gazete
const gazOrt = m => m.tc.reduce((a,t,c)=>a+t/SHIPS[c].tc,0)/m.tc.length*100;
function gazGrafik(L){
  const W=460, H=120, a=Math.min(...L), b=Math.max(...L), sp=Math.max(8,b-a), x=i=>14+i*(W-74)/(L.length-1), y=v=>18+(b-v)/sp*74, n=L.length-1, P=L.map((v,i)=>`${n1(x(i),1).replace(',','.')} ${y(v).toFixed(1)}`).join('L');
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Kira endeksi: ${L.map(v=>n0(v)).join(', ')}"><path d="M14 104H${W-60}" class="gz-t"/><path d="M${P}" class="gz-c"/><circle cx="${x(n)}" cy="${y(L[n])}" r="4.5"/><text x="${x(n)+10}" y="${y(L[n])+5}" class="gz-s">${n0(L[n])}</text>${L.map((_,i)=>n>7&&i%2!==n%2?'':`<text x="${x(i)}" y="118" text-anchor="middle">${NL==='en'?'Q':'Ç'}${i%4+1}</text>`).join('')}</svg>`;
}
function gazete(){
  const h=G.hist[G.hist.length-1]; if (!h||waiting()) return '';
  const m=mk(G), p=G.market[h.q], q=Math.min(G.q,G.market.length-1), d=m.tc.map((t,c)=>({c,d:t/p.tc[c]-1})).sort((a,b)=>b.d-a.d), up=d[0], dn=d[d.length-1], son=G.over||m===p;
  const fark=x=>`${x.d<0?'−':'+'}${pct(Math.abs(x.d))}`, V=G.voyages.filter(v=>v.q===h.q&&v.act&&!v.tc&&v.cg).map(v=>({v,o:v.act.tce/Math.max(1,p.tc[v.cls])})).sort((a,b)=>b.o-a.o), iyi=V[0], rt=v=>`${PORT[v.cg.load].name} – ${PORT[v.cg.disch].name}`;
  const st=R?teamTable([...R.teams],Math.min(R.room.q,G.rounds)).map(x=>({n:x.n,me:x.id===R.net.me,avg:x.avg})):standings(G), kisa=[], bas=(t,s)=>kisa.push(`<div><h4>${t}</h4><p>${s}</p></div>`);
  if (iyi) bas(iyi.o>=1?`${esc(iyi.v.ship)} piyasayı geçti`:'Seferler piyasanın gerisinde kaldı',`${esc(G.company)} şirketinin çeyrekteki en iyi işi ${rt(iyi.v)} seferi oldu. Gemi günde ${usd(iyi.v.act.tce)} kazandı, aynı sınıfın piyasa kirası ${usd(p.tc[iyi.v.cls])} düzeyindeydi.`);
  if (st.length>1) bas(st[0].me?`${esc(st[0].n)} zirvede`:`Zirvede ${esc(st[0].n)} var`,`${esc(st[0].n)} ortalama ${n0(st[0].avg)} puanla önde. ${esc(st[1].n)} ${n0(st[1].avg)} puanla ikinci sırada.`);
  if (!son){ const ku=Object.entries(m.ku||{}).sort((a,b)=>b[1]-a[1])[0], bk=Object.entries(m.bk||{}).sort((a,b)=>a[1]-b[1])[0];
    if (ku) bas(`${PORT[ku[0]].name} önünde gemi kuyruğu`,`Rıhtım için ${ku[1]} gün sıra bekleniyor. Bu limana yük alan armatörler beklemeyi navluna eklemeye çalışıyor.`);
    if (bk&&bk[1]<1) bas(`En ucuz yakıt ${IKMAL[bk[0]][0]} limanında`,`VLSFO orada ${n0(m.vlsfo*bk[1])} $/t, piyasa ortalaması ${n0(m.vlsfo)} $/t. Yolu düşen gemiler tanklarını doldurmaya uğruyor.`); }
  const L=G.market.slice(0,q+1).map(gazOrt), z=SOZ[Math.floor(rng(G.seed,'gazete',q)()*SOZ.length)], bs=son?'Dönem kapandı, hesaplar ortada':esc(m.news.t);
  return `<details class="gaz"><summary><b>Navlun Postası çıktı</b><span>${bs}</span></summary><article><div class="gz-b"><strong>Navlun Postası</strong><span>${qName(q)}, sayı ${h.q+1}</span></div>
  <h3>${bs}</h3>${son?`<p>${esc(G.company)} dönemi ${mln(h.k.eq)} öz sermaye ile kapattı. Aşağıda son çeyreğin öne çıkanları var.</p>`:`<p>${esc(m.news.d)} Kirası en çok artan sınıf ${SHIPS[up.c].name} (${fark(up)}), en zayıf sınıf ${SHIPS[dn.c].name} (${fark(dn)}) oldu.</p>`}
  ${L.length>1?`<figure><figcaption>Kira endeksi, bütün sınıfların ortalaması (100 = uzun dönem düzeyi)</figcaption>${gazGrafik(L)}</figure>`:''}
  <div class="gz-k">${kisa.join('')}</div><footer><b>Çeyreğin terimi: ${NL==='en'?z[1]:z[0]}</b> ${z[2]}</footer></article></details>`;
}

/* ---------- Tur başı gazetesi: son dakika, savaş, piyasa ve spor haberleri ---------- */
let gzAc = null, gzOdak = null; // açık gazetenin çeyreği, kapanınca dönülecek öğe
const gzKapali = () => { try { return localStorage.getItem('navlun-gaz')==='0'; } catch(e) { return false; } };
const gzSh = q => [...new Set(G.market[q]?.sh||[])].filter(id=>!SHOCKS[id].hid);
// Haber resimleri: tek renk siluetler, konuya göre seçilir
const GZG = `<path d="M96 112h196l-14 26H112z"/><path d="M118 112V92h22v20zM124 92V76h12v16zM150 104h120v8H150zM160 96h26v8h-26zM196 96h26v8h-26zM232 96h26v8h-26z"/>`;
const GZR = {
  savas:`<path d="M330 118h128l-12 20H346z"/><path d="M372 118v-18h34v18zM384 100V78h8v22zM352 118v-8h12v-4h26v4h-10v8zM404 84l26-12 2 4-26 12z"/>${GZG}<path class="d" d="M202 96c-22-16 8-22-6-38 22 2 16-20 38-22-6 14 16 12 10 28 20 2 12 20-2 32z"/><circle class="s" cx="470" cy="36" r="17"/>`,
  firtina:`<g transform="rotate(-7 190 120)">${GZG}</g><path class="d" d="M20 40c20-26 60-24 72-4 26-14 56 0 54 20H24c-14 0-16-12-4-16zM330 30c22-24 62-20 72 2 24-10 50 2 48 22H336c-16 0-20-16-6-24z"/><path d="M372 58l-14 26h12l-8 24 24-32h-12l10-18z"/>`,
  liman:`${GZG}<path d="M340 138V52h8v86zM398 138V52h8v86zM280 52h170v8H280zM346 52l26-26 28 26-4 3-24-22-22 22zM300 60h3v24h-3zM290 84h24v12h-24zM420 138v-26h60v26zM430 110V96h42v14z"/>`,
  yakit:`${GZG}<path d="M360 138l26-88h20l26 88h-9l-6-22h-42l-6 22zM378 108h36l-6-22h-24zM390 50V28h12v22z"/><path class="d" d="M396 28c-12-10 4-14-2-24 14 6 16 18 8 24z"/>`,
  kanal:`${GZG}<path d="M0 104h70l22 36H0zM520 104h-150l-24 36h174z"/><path d="M420 104V66h16v38zM414 66h28v-6h-28zM456 104c0-20 6-30 20-36-4 12-2 24 4 36z"/>`,
  korsan:`${GZG}<path d="M352 128h74l12-8v10l-8 10h-66zM372 128l4-16h7l3 16zM394 128l4-16h7l3 16z"/><circle cx="380" cy="107" r="5"/><circle cx="402" cy="107" r="5"/>`,
  piyasa:`${GZG}<path class="c" d="M320 118l34-28 26 14 38-44 22 12 44-46"/><path d="M490 16l-4 24-16-14z"/>` };
const gzResim = (k,t) => `<svg class="gz-r" viewBox="0 0 520 160" role="img" aria-label="${t}">${GZR[k]}<path class="w" d="M0 138q13-9 26 0t26 0 26 0 26 0 26 0 26 0 26 0 26 0 26 0 26 0 26 0 26 0 26 0 26 0 26 0 26 0 26 0 26 0 26 0 26 0v22H0z"/></svg>`;
const GZK = { savas:'savas', war:'savas', storm:'firtina', strikeN:'liman', strikeM:'liman', psc:'liman', fuel:'yakit', suez:'kanal', panama:'kanal', piracy:'korsan', crash:'piyasa', boom:'piyasa', credit:'piyasa' };
const gzKonu = t => /savaş|güvenlik|\bwar\b|security/i.test(t)?'savas':/liman|tersane|konteyner|\bport|shipyard|container/i.test(t)?'liman':/petrol|yakıt|OPEC|\boil\b|fuel/i.test(t)?'yakit':/kış|fırtına|winter|storm/i.test(t)?'firtina':/süveyş|panama|kanal|suez|canal/i.test(t)?'kanal':'piyasa';
// Olayın armatöre etkisi: haberin altındaki kısa öğüt
const GZO = {
  savas:'Hürmüz ve Kızıldeniz’den geçen seferlerin hesabında savaş primine bakın. Sözleşmede primi kiracıya yazdıran madde şimdi çok değerli.',
  war:'Riskli geçişlerde primi sefer hesabına katın ya da yükü başka yoldan taşıyın.',
  storm:'Laycan tarihine hava payı bırakın, eski gemiyi fırtınalı okyanusa göndermeden önce bakımına bakın.',
  strikeN:'Grevli limanda bekleme staryaya sayılmaz. Yükü başka bölgeden arayın.', strikeM:'Grevli limanda bekleme staryaya sayılmaz. Yükü başka bölgeden arayın.',
  fuel:'Yavaş seyir yeniden kazandırır. Her seferde en iyi hızı baştan arayın.', suez:'Asya ile Avrupa arasındaki yol uzadı. Uzun yol gemi günü yer, kiralar yükselir.', panama:'Körfez ile Asya arasındaki yüklerde yeni mesafeyi hesaplayın.',
  crash:'Nakit tutun, borçla gemi almak için erken olabilir. Uzun vadeli yükler geliri korur.', boom:'Uzun vadeli kira bağlamak için iyi bir dönem. Gemi fiyatları da yükselir.', credit:'Borcunuzu ve kasanızı gözden geçirin, banka yeni kredi vermeyebilir.',
  piracy:'Riskli sularda güvenlik paketi seçin. Bir fidye bütün yılın kârını götürür.', psc:'Bakımsız gemi tutulur. Limana varmadan yangın kapılarına ve filikalara bakın.' };
function gzHaber(q){ const now=gzSh(q), old=q?gzSh(q-1):[], m=G.market[q], L=[];
  for (const id of now.sort((a,b)=>(b==='savas')-(a==='savas'))) { const S=SHOCKS[id], sur=old.includes(id); L.push({ k:GZK[id]||'piyasa', id, t:sur?id==='savas'?'Körfez’de savaş sürüyor':`Sürüyor: ${S.n}`:S.n, d:S.d, o:GZO[id] }); }
  if (old.includes('savas')&&!now.includes('savas')) L.push({ k:'savas', t:'Körfez’de ateşkes', d:'Taraflar silahları susturdu. Sigortacılar ek primi indirdi, tankerler Hürmüz’e geri dönüyor.' });
  if (q&&G.brs?.ipo?.q===q-1) L.push({ k:'piyasa', t:`${esc(G.company)} halka açıldı`, d:`Şirketin ${pct(G.brs.ipo.n/100)} payı borsada satıldı. Yatırımcılar şimdi temettü bekliyor.` });
  L.push({ k:gzKonu(m.news.t+' '+m.news.d), t:m.news.t, d:m.news.d }); return L; }
// Süper Denizler Ligi: güncel lig takımlarının uydurma adları. Fikstür ve sonuçlar oyun kodundan gelir, herkes aynı sonucu görür.
const GZT17 = ['Aslansaray','Kanarbahçe','Karakartal','Fırtınaspor','Kenanpaşa','Buğdayşehir','Eyvanspor','Güztepe','Dinçlerbirliği','Samyelispor','Çaydanlıkspor','Etliekmekspor','Pişmaniyespor','Baklavaspor','Alanyazspor','Leblebispor','Cağkebapspor'];
function gzLig(q){ const T=[...GZT17], r0=rng(G.seed,'lig'); for (let i=T.length-1;i>0;i--){ const j=Math.floor(r0()*(i+1)); [T[i],T[j]]=[T[j],T[i]]; } const n=T.length, P=Object.fromEntries(T.map(t=>[t,{ t,p:0,a:0,g:0 }])); let M=[], bay='';
  for (let w=0;w<=q;w++){ const r=rng(G.seed,'lig',w), gol=()=>Math.floor(r()*r()*5); M=[]; bay=T[w%n]; for (let i=1;i<=(n-1)/2;i++){ const a=T[(w+i)%n], b=T[(w-i+n*2)%n], E=i%2?[a,b]:[b,a], x=gol(), y=gol(); M.push([...E,x,y]); P[E[0]].a+=x-y; P[E[1]].a+=y-x; P[E[0]].g+=x; P[E[1]].g+=y; P[E[0]].p+=x>y?3:x===y?1:0; P[E[1]].p+=y>x?3:x===y?1:0; } }
  return { M, bay, S:Object.values(P).sort((a,b)=>b.p-a.p||b.a-a.a||b.g-a.g||(a.t<b.t?-1:1)) }; }
// Spor: şirketlerin mürettebat takımları gerçek adlarıyla oynar, sonuçlar oyun kodundan gelir
const GZS = [
  ['Yelkenciler rüzgârı bekledi','Okyanus geçişi yarışında lider tekne iki gün rüzgârsız kaldı, arkadan gelenler farkı 14 mile indirdi.'],
  ['Boğaz’da rekor katılım','Boğaz’ı yüzerek geçme yarışına 2.400 sporcu katıldı. Gemi trafiği yarış boyunca durduruldu.'],
  ['Halat çekmede şampiyon palamarcılar','Limanlar arası halat çekme turnuvasını palamar ekibi kazandı. Rakipleri “Onlar bunu her gün yapıyor” dedi.'],
  ['Kürekte fotofiniş','Denizcilik fakülteleri kürek yarışını kazanan tekne, bitişi yalnızca yarım metre önde geçti.'],
  ['Güvertede basketbol','Ambar kapağında oynanan maçta top üç kez denize düştü. Karşılaşma yedek topla tamamlandı.'],
  ['Satranç telsizle oynandı','İki gemi arasındaki satranç maçı 19 gün sürdü. Kazanan ikinci kaptan oldu.'],
  ['Liman maratonu koşuldu','Koşucular rıhtım boyunca 42 kilometre koştu. Parkurun en zor yeri konteyner sahasındaki rüzgârdı.'],
  ['Can salı yarışında sürpriz','Sahil kasabasındaki can salı yarışını ilk kez aşçılardan kurulu bir ekip kazandı.'],
  ['Masa tenisinde dalga molası','Gemideki masa tenisi finaline 4 metrelik dalga yüzünden ara verildi.'],
  ['Balık tutmada büyük tartışma','Yarışmada birinci gelen balığın boyu üç kez ölçüldü. Her ölçümde biraz daha uzadı.'] ];
const GZI = ['Satılık sekstant. Az kullanılmış, güneşi hep doğru göstermiş.','Aranıyor: deniz tutmayan aşçı. Çorbayı dalgada dökmeyen tercih edilir.','Kayıp papağan. Yalnızca telsiz konuşması biliyor, sonunda “tamam” diyor.','Kiralık depo. Limana yakın, martılar dahil.','Satılık denizci sandığı. İçinden çıkan harita ayrıca konuşulur.','Halat bağı dersleri verilir. Çözülmezse para iade edilir.','Gemi maketi yapan emekli kaptan sipariş alıyor. Yükü kendiniz seçersiniz.','Eski deniz feneri bekçisi gece bekçiliği arıyor. Uykusuzluğa alışkındır.'];
function gzMac(q){ const me=G.company, A=(R&&!R.hot?R.teams.map(t=>String(t.data.n)):R?.hot?R.hot.names:[]).filter(n=>n!==me), rv=G.rivals.map(r=>r.n), O=[me,...(A.length?A:rv)]; if (O.length%2) O.push(rv[0]);
  // herkes aynı sonucu görsün diye adlar sıralanıp altışarlı gruplara bölünür, eşleşme her çeyrek döner
  O.sort(); const g=Math.floor(O.indexOf(me)/6)*6, T=O.slice(g,g+6); const n=T.length, D=T.slice(1), L=[]; for (let i=0;i<q%Math.max(1,n-1);i++) D.push(D.shift()); const S=[T[0],...D], r=rng(G.seed,'spor',q), gol=()=>Math.floor(r()*r()*5);
  for (let i=0;i<n/2;i++) L.push([S[i],S[n-1-i],gol(),gol()]); return L; }
const gzHava = q => ['Kuzey Atlantik’te kış fırtınaları sürüyor. Batıya giden gemiler yolda gün kaybediyor.','Kuzey yarımkürede deniz sakinleşiyor. Büyük Okyanus’un kuzeyinde sis görülüyor.','Hint Okyanusu’nda muson zamanı. Batı Pasifik’te tayfun mevsimi başladı.','Karayipler’de kasırga mevsimi bitiyor, Kuzey Denizi’nde fırtınalar başlıyor.'][q%4];
function gzSayfa(){ const q=gzAc, m=G.market[q], p=q?G.market[q-1]:null, H=gzHaber(q), B=H[0], r=rng(G.seed,'spor2',q), sp=GZS[(Math.floor(rng(G.seed,'spor3')()*GZS.length)+q)%GZS.length], M=gzMac(q), me=M.find(x=>x[0]===G.company||x[1]===G.company), rk=q===G.q&&G.solo?rkOn(G):[], lg=gzLig(q), bm=lg.M.reduce((a,b)=>b[2]+b[3]>a[2]+a[3]?b:a);
  const ok=(a,b,f,z)=>`<td>${f(a)}</td><td class="${b?z?'':sg(a-b):'mut'}">${b?Math.abs(a/b-1)<.005?'aynı':`${a>b?'▲':'▼'} ${pct(Math.abs(a/b-1))}`:'—'}</td>`, S=[...new Set(G.ships.map(s=>s.cls))].slice(0,4), $t=x=>`$${n0(x)}`, bk=Object.entries(m.bk||{}).sort((a,b)=>a[1]-b[1])[0], ku=Object.entries(m.ku||{}).sort((a,b)=>b[1]-a[1])[0], son=q===G.rounds-1;
  return `<div class="gz-z" data-a="gz-x"></div><article class="gzt" role="dialog" aria-modal="true" aria-label="Navlun Postası" tabindex="-1">
  <header><small>${qName(q)}</small><strong>Navlun Postası</strong><small>Sayı ${G.sonsuz?q+1:`${q+1} / ${G.rounds}`}</small></header>
  <p class="gz-son"><b>Son dakika</b> ${B.id||B.k==='savas'||!ku?esc(B.t):`${PORT[ku[0]].name} önünde gemiler ${n0(ku[1])} gün sıra bekliyor`}</p>
  <section class="gz-m">${gzResim(B.k,esc(B.t))}<h2>${esc(B.t)}</h2><p>${esc(B.d)}</p>${B.o?`<p class="gz-o"><b>Armatöre etkisi.</b> ${B.o}</p>`:''}</section>
  <div class="gz-s3"><section><h3>Haberler</h3>${[...H.slice(1).map(x=>[x.t,x.d]),...(q?[]:[['Limanda yeni bir şirket',`${G.company} ilk ${n0(G.ships.length)} gemisiyle piyasaya girdi. Rakipler yeni gelenin hangi yükü seçeceğini merak ediyor.`]]),...rk.map(x=>[G.rivals[x.i].n,rkText(G,x)[0]+'. Ayrıntılar Rakipler sayfasında.']),...(son?[['Dönemin son çeyreği','Şirketler hesaplarını kapatmaya hazırlanıyor. Boş kalan her gün bilançoya yazılacak.']]:[]),...(bk&&IKMAL[bk[0]]&&bk[1]<1&&H.length+rk.length<4?[[`En ucuz yakıt ${IKMAL[bk[0]][0]} limanında`,`VLSFO orada ${n0(m.vlsfo*bk[1])} $/t, piyasa ortalaması ${n0(m.vlsfo)} $/t. Yolu düşen gemiler tanklarını doldurmaya uğruyor.`]]:[]),['Denizde hava',gzHava(q)]].map(([t,d])=>`<h4>${esc(t)}</h4><p>${esc(d)}</p>`).join('')}</section>
  <section><h3>Piyasa</h3><table><tr><th></th><th>Bugün</th><th>Değişim</th></tr><tr><th>Kira endeksi</th>${ok(gazOrt(m),p&&gazOrt(p),n0)}</tr><tr><th>VLSFO, ton</th>${ok(m.vlsfo,p?.vlsfo,$t,1)}</tr><tr><th>MGO, ton</th>${ok(m.mgo,p?.mgo,$t,1)}</tr><tr><th>Karbon izni</th>${ok(m.eua,p?.eua,$t,1)}</tr>${S.map(c=>`<tr><th>${SHIPS[c].name}</th>${ok(m.tc[c],p?.tc[c],$t)}</tr>`).join('')}</table><p class="mut">${p?'Değişim geçen çeyreğe göredir. Gemi satırları günlük piyasa kirasıdır.':'Gemi satırları filonuzdaki sınıfların günlük piyasa kirasıdır.'}</p></section>
  <section><h3>Spor</h3><h4>Haftanın en gollü maçı: ${bm[0]} <span style="white-space:nowrap">${bm[2]} – ${bm[3]}</span> ${bm[1]}</h4><p>Süper Denizler Ligi, ${q+1}. hafta. ${lg.bay} bu haftayı maç yapmadan geçti.</p><ul class="gz-l">${lg.M.map(x=>`<li><span>${x[0]}</span><b>${x[2]} – ${x[3]}</b><span>${x[1]}</span></li>`).join('')}</ul><table><tr><th>Puan durumu</th><th>Averaj</th><th>Puan</th></tr>${lg.S.slice(0,5).map((x,i)=>`<tr><th>${i+1}. ${x.t}</th><td>${x.a>0?'+':''}${x.a}</td><td>${x.p}</td></tr>`).join('')}</table><h4>${me?me[2]===me[3]?`${esc(G.company)} sahadan beraberlikle ayrıldı`:(me[0]===G.company)===(me[2]>me[3])?`${esc(G.company)} takımı kazandı`:`${esc(G.company)} takımı yenildi`:'Kaptanlar Kupası’nda yeni hafta'}</h4><p>Kaptanlar Kupası’nda şirketlerin mürettebat takımları karşılaştı.</p>${me?`<ul class="gz-l"><li class="me"><span>${esc(me[0])}</span><b>${me[2]} – ${me[3]}</b><span>${esc(me[1])}</span></li></ul>`:''}<h4>${sp[0]}</h4><p>${sp[1]}</p></section></div>
  <footer><p><b>Küçük ilan.</b> ${GZI[Math.floor(r()*GZI.length)]}</p></footer><div class="row gz-alt"><button class="pri g" data-a="gz-x">${q?'Çeyreğe başla':'Oyuna başla'}</button><label class="gz-c1"><input type="checkbox" id="gz-k" ${gzKapali()?'':'checked'}> Her tur başında göster</label></div></article>`; }
function gzCiz(){ let e=$('#gz'); if (gzAc==null){ e?.remove(); for (const x of ['top','stage','panel']) document.getElementById(x).inert=false; return; }
  if (!e){ e=document.createElement('div'); e.id='gz'; app.append(e); } e.innerHTML=gzSayfa(); for (const x of ['top','stage','panel']) document.getElementById(x).inert=true; Guide.hide(); e.querySelector('.gzt').focus({preventScroll:true}); e.scrollTop=0; }
function gzGoster(q){ gzOdak=document.activeElement?.dataset?.a==='gz'?'[data-a=gz]':null; gzAc=q; gzCiz(); }
// Her çizimden sonra bakılır: yeni çeyrek başladıysa gazete bir kez açılır
function gzTur(){ if (gzAc==null&&dvTur()) return; if (gzAc!=null){ if (G?.q!==gzAc||app.dataset.screen!=='game') { gzAc=null; gzCiz(); } else return Guide.hide(); } if (!G||G.ilk||G.over||G.bust||G.crisis||sail||waiting()||app.dataset.screen!=='game'||G.gzq===G.q) return; G.gzq=G.q; if (gzKapali()) return; save(); gzGoster(G.q); }
const GZT = { gz(){ gzGoster(Math.min(G.q,G.rounds-1)); }, 'gz-x'(){ gzAc=null; gzCiz(); const f=gzOdak&&panel.querySelector(gzOdak); f?f.focus():panel.querySelector('button')?.focus({preventScroll:true}); Guide.sync(); } };
addEventListener('keydown',e=>{ if (e.key==='Escape'&&gzAc!=null){ e.stopImmediatePropagation(); GZT['gz-x'](); } },true);
addEventListener('change',e=>{ if (e.target.id==='gz-k') try { e.target.checked?localStorage.removeItem('navlun-gaz'):localStorage.setItem('navlun-gaz','0'); } catch(x) {} });
