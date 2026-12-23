// Evrak masası: konşimento, NOR, SOF ve starya cetveli. Belge doldurma ve hata bulma.
const EVC = [['Wheat in bulk','dökme buğday',32e3],['Corn in bulk','dökme mısır',46e3],['Iron ore fines in bulk','dökme demir cevheri',58e3],['Steam coal in bulk','dökme kömür',52e3],['Raw sugar in bulk','dökme ham şeker',34e3],['Urea in bulk','dökme üre',30e3],['Soybeans in bulk','dökme soya fasulyesi',44e3]];
const EVF = [['Meridyen Trading','Delta Mills Co.'],['Costa Verde Trading','Nile Foods S.A.E.'],['Northgate Commodities','Anadolu Sanayi A.Ş.'],['Kestrel Grain','Bosphorus Imports Ltd.'],['Orient Resources','Levant Steel Works']];
const DOCN = { bl:['Konşimento','Bill of Lading'], nor:['Hazırlık bildirimi','Notice of Readiness'], sof:['Olaylar tutanağı','Statement of Facts'], lay:['Starya cetveli','Laytime Statement'] };
const DOCD = { bl:'Yükün gemide olduğunu gösteren kıymetli evrak. Bir hata, bankanın ödemeyi durdurmasına yeter.', nor:'Geminin yüke hazır olduğunu bildirir. Starya saati bu belgeyle işlemeye başlar.', sof:'Limandaki her saatin kaydı. Sürastarya hesabı buna dayanır.', lay:'NOR ve SOF saatlerinden kullanılan staryayı ve sürastaryayı çıkarır.' };
const evD = m => { const d=new Date(Date.UTC(2027,0,1)+m*6e4); return `${d.getUTCDate()} ${AY[d.getUTCMonth()]}`; };
const evT = m => { const d=new Date(Date.UTC(2027,0,1)+m*6e4), z=x=>String(x).padStart(2,'0'); return `${evD(m)} ${z(d.getUTCHours())}.${z(d.getUTCMinutes())}`; };
const hh = m => `${n1(m/60)} saat`;
function evCase(r){
  const c=pick(r,EVC), f=pick(r,EVF), P=PORTS.filter(p=>p.dry!==0), lo=pick(r,P), di=pick(r,P.filter(p=>p.basin!==lo.basin)), sh=pick(r,SHIPNAMES), q=Math.round((c[2]*(.9+r()*.2)+r()*400)/5)*5;
  const day=1440, x0=ri(r,12,330), a=(Math.floor(x0/90)*90+25+x0%90%36)*day, arr=a+ri(r,4,9)*60+10*ri(r,0,5), nor=arr+30, pil=nor+ri(r,6,9)*60, fast=pil+90, srv=fast+60, beg=Math.max(srv+30,nor+13*60), rate=pick(r,[8000,10000,12000]), al=Math.round(q/rate*24)*60, r1=beg+ri(r,14,22)*60, rn=ri(r,5,14)*60, end=beg+Math.round(al*(.72+r()*.62)/30)*30+rn, dem=ri(r,12,24)*1000;
  return { c, sh, own:'Yıldız Denizcilik', shp:f[0], con:f[1], lo:lo.name, di:di.name, alt:pick(r,P.filter(p=>p!==lo&&p!==di)).name, sh2:pick(r,SHIPNAMES.filter(x=>x!==sh)), q, cp:a-ri(r,14,24)*day, l1:a-ri(r,1,4)*day, l2:a+ri(r,3,8)*day, arr, nor, pil, fast, srv, beg, r1, r2:r1+rn, end, sail:end+5*60, rate, al, dem, rn, pre:r()<.35 };
}
// Alan: [anahtar, İngilizce başlık, Türkçe başlık, doğru değer, yanlış değerler, açıklama]
function evFields(d,F,r){
  const t=evT, D=evD, q=x=>`${n0(x)} mt`, tr=(x)=>{ const s=String(x); return +(s[0]+s[2]+s[1]+s.slice(3)); }, qx=tr(F.q)!==F.q?tr(F.q):F.q+900;
  if (d==='bl') return [
    ['shp','Shipper','Yükleten',F.shp,[F.con,F.own],'Yükleten, yükü gemiye teslim eden satıcıdır.'],
    ['con','Consignee','Alıcı',`To order of ${F.con}`,[`To order of ${F.shp}`,F.own],'Emre yazılı alıcı yanlışsa yükü başkası çekebilir.'],
    ['ves','Vessel','Gemi',F.sh,[F.sh2,F.sh+' II'],'Yük bu gemide değilse belge hiçbir şey ispat etmez.'],
    ['lo','Port of loading','Yükleme limanı',F.lo,[F.alt,F.di],'Akreditif yükleme limanını birebir ister.'],
    ['di','Port of discharge','Boşaltma limanı',F.di,[F.alt,F.lo],'Taşıyan yükü konşimentoda yazan limanda teslim etmekle yükümlüdür.'],
    ['q','Gross weight','Brüt ağırlık',q(F.q),[q(qx),q(F.q+1250)],'Ağırlık draft survey ile aynı olmalı. Fazla yazılan her ton için taşıyan sorumlu tutulur.'],
    ['org','Number of originals','Asıl nüsha sayısı','3 (three)',['1 (one)','2 (two)'],'Uygulamada üç asıl düzenlenir ve sayısı belgede yazar.'],
    ['frt','Freight','Navlun kaydı',F.pre?'Freight prepaid':'Freight payable as per charter party',[F.pre?'Freight collect':'Freight prepaid','Freight free'],F.pre?'Navlun ödendi. Belge bunu göstermeli, yoksa alıcıdan ikinci kez istenir.':'Navlun henüz ödenmedi. “Prepaid” yazarsanız alıcıdan navlun isteme hakkınız zayıflar.'],
    ['cp','Charter party dated','Çarter parti tarihi',D(F.cp),[D(F.cp-10*1440),D(F.cp+30*1440)],'Konşimento doğru çarter partiye bağlanmazsa şartları taşıyanı korumaz.'],
    ['dt','Shipped on board','Yükleme tarihi',D(F.end),[D(F.end-4*1440),D(F.end+5*1440)],'Tarih, yüklemenin bittiği gündür. Geriye tarih atmak dolandırıcılık sayılır.'] ];
  if (d==='nor') return [
    ['to','To','Kime',F.shp,[F.own,F.con],'NOR yükleme limanında yükletene ya da kiracıya verilir.'],
    ['ves','Vessel','Gemi',F.sh,[F.sh2,F.sh+' II'],'Yanlış gemi adıyla verilen NOR geçersiz sayılabilir.'],
    ['po','Port','Liman',F.lo,[F.di,F.alt],'Gemi hangi limana vardıysa NOR orada verilir.'],
    ['ar','Arrived at','Varış saati',t(F.arr),[t(F.arr-600),t(F.arr+1440)],'Varış saati seyir jurnaliyle aynı olmalı.'],
    ['te','Notice tendered at','Bildirimin verildiği saat',t(F.nor),[t(F.arr-180),t(F.nor+2880)],'Gemi varmadan verilen NOR geçersizdir, starya hiç başlamayabilir.'],
    ['q','Cargo to load','Yüklenecek yük',`${q(F.q)} ${F.c[0]}`,[`${q(qx)} ${F.c[0]}`,`${q(F.q)} ${EVC.find(x=>x!==F.c)[0]}`],'Yükün cinsi ve miktarı sözleşmeyle aynı yazılır.'],
    ['rdy','Condition','Hazırlık durumu','Ready in all respects to load',['Ready after hold cleaning','Ready on arrival of spare parts'],'Gemi her bakımdan hazır değilse NOR geçersizdir. Ambarlar önce temizlenir.'],
    ['st','Laytime to commence','Staryanın başlayacağı saat',t(F.nor+720),[t(F.nor),t(F.nor+2160)],'Sözleşmeye göre starya, NOR verildikten 12 saat sonra başlar.'],
    ['cp','Charter party dated','Çarter parti tarihi',D(F.cp),[D(F.cp-10*1440),D(F.cp+30*1440)],'Bildirim doğru sözleşmeye dayanmalı.'] ];
  if (d==='sof') return [
    ['ar','Vessel arrived','Gemi vardı',t(F.arr),[t(F.arr-600),t(F.arr+600)],'Varış saati jurnalle aynı olmalı.'],
    ['nor','NOR tendered','NOR verildi',t(F.nor),[t(F.nor+720),t(F.nor-240)],'NOR saati kayarsa bütün starya hesabı kayar.'],
    ['pil','Pilot on board','Kılavuz gemiye çıktı',t(F.pil),[t(F.fast+60),t(F.pil-300)],'Kılavuz, halatlar bağlanmadan önce gemide olmalı.'],
    ['fas','All fast','Halatlar bağlandı',t(F.fast),[t(F.beg+240),t(F.pil-60)],'Gemi bağlanmadan yükleme başlayamaz.'],
    ['srv','Holds passed inspection','Ambarlar uygun bulundu',t(F.srv),[t(F.beg+360),t(F.fast-120)],'Ambar kontrolü yüklemeden önce yapılır.'],
    ['beg','Loading commenced','Yükleme başladı',t(F.beg),[t(F.srv-90),t(F.beg+720)],'Yükleme, ambarlar uygun bulunmadan başlamış görünemez.'],
    ['r1','Stopped due to rain','Yağmur nedeniyle durdu',t(F.r1),[t(F.r1-300),t(F.r2+120)],'Duruş uzun yazılırsa kiracı fazladan süre kazanır, siz sürastarya kaybedersiniz.'],
    ['r2','Loading resumed','Yükleme yeniden başladı',t(F.r2),[t(F.r2+300),t(F.r1-60)],'Duruş uzun yazılırsa kiracı fazladan süre kazanır, siz sürastarya kaybedersiniz.'],
    ['end','Loading completed','Yükleme bitti',t(F.end),[t(F.end-720),t(F.r1+30)],'Starya yükleme bitince durur. Erken yazılan saat sürastaryayı düşürür.'],
    ['q','Cargo loaded','Yüklenen miktar',q(F.q),[q(qx),q(F.q-1000)],'Miktar draft survey ile aynı olmalı.'] ];
  const st=F.nor+720, us=F.end-st-F.rn, df=us-F.al, m=Math.round(Math.abs(df)/1440*(df>0?F.dem:F.dem/2)), W=x=>`${df>0?'Sürastarya':'Dispeç'} ${usd(x)}`;
  return [
    ['al','Laytime allowed','Tanınan starya',hh(F.al),[hh(F.al*2),hh(Math.round(F.al*.75))],`Yük ÷ günlük hız × 24 saat = ${n0(F.q)} ÷ ${n0(F.rate)} × 24.`],
    ['st','Laytime commenced','Starya başladı',t(st),[t(F.nor),t(F.beg)],'NOR saatine 12 saatlik bekleme süresi eklenir.'],
    ['en','Laytime ended','Starya bitti',t(F.end),[t(F.sail),t(F.r1)],'Starya geminin kalkışında değil, yüklemenin bitişinde durur.'],
    ['gr','Gross time','Geçen toplam süre',hh(F.end-st),[hh(F.end-F.nor),hh(F.end-F.beg)],'Bitiş saatinden başlangıç saati çıkarılır.'],
    ['rn','Rain excluded','Düşülen yağmur süresi',hh(F.rn),[hh(0),hh(F.rn+360)],'Yağmurla geçen süre staryadan sayılmaz.'],
    ['us','Time used','Kullanılan starya',hh(us),[hh(us+F.rn),hh(us-F.rn)],'Toplam süreden yağmur süresi düşülür.'],
    ['df',df>0?'Time on demurrage':'Time saved',df>0?'Aşılan süre':'Kazanılan süre',hh(Math.abs(df)),[hh(Math.abs(df)+F.rn),hh(us)],'Kullanılan süre ile tanınan süre arasındaki farktır.'],
    ['$','Amount due','Tutar',W(m),[W(m*2),W(Math.round(m/2))],df>0?'Aşılan gün × günlük sürastarya.':'Kazanılan gün × sürastaryanın yarısı. Dispeç armatörden kiracıya ödenir.'] ];
}
function evRef(d,F){ const t=evT, R=[['Gemi',F.sh],['Çarter parti',`${evD(F.cp)}, laycan ${evD(F.l1)} – ${evD(F.l2)}`]];
  if (d==='bl') R.push(['Satıcı (yükleten)',F.shp],['Alıcı',`${F.con}, emre yazılı`],['Limanlar',`${F.lo} – ${F.di}`],['Yük',F.c[1]],['Draft survey',`${n0(F.q)} ton`],['Yükleme',`${evT(F.end)} saatinde bitti`],['Navlun',F.pre?'Kiracı navlunun tamamını ödedi':'Henüz ödenmedi, çarter partiye göre varışta ödenecek']);
  else if (d==='nor') R.push(['Yükleten',F.shp],['Liman',F.lo],['Yük',`${n0(F.q)} ton ${F.c[1]}`],['Seyir jurnali',`Varış ${t(F.arr)}. Ambarlar temiz ve kuru. Bildirim varıştan yarım saat sonra verildi.`],['Starya','NOR verildikten 12 saat sonra başlar']);
  else if (d==='sof') R.push(['Güverte jurnali',`${t(F.arr)} vardık. Yarım saat sonra NOR verdik. ${t(F.pil)} kılavuz geldi, bir buçuk saat sonra halatlar bağlandı. Bir saat içinde ambarlar uygun bulundu. ${t(F.beg)} yükleme başladı. ${t(F.r1)} yağmur bastırdı, ${n0(F.rn/60)} saat durduk. ${t(F.end)} yükleme bitti.`],['Draft survey',`${n0(F.q)} ton`]);
  else R.splice(1,1,['Yük ve hız',`${n0(F.q)} ton, günde ${n0(F.rate)} ton`],['NOR',`${t(F.nor)}, starya 12 saat sonra başlar`],['Yükleme',`${t(F.beg)} başladı, ${t(F.end)} bitti`],['Yağmur',`${t(F.r1)} – ${t(F.r2)}, starya sayılmaz`],['Kalkış',t(F.sail)],['Sürastarya',`günde ${usd(F.dem)}, dispeç yarısı`]);
  return R; }
let ev=null;
function startEv(d,mode){ const r=Math.random, F=evCase(r), f=evFields(d,F,r).map(([k,en,tr,v,w,why])=>({k,en,tr,v,w:w.filter(x=>x!==v),why,s:v})); ev={d,mode,F,f,mk:{},done:null};
  if (mode==='bul'){ const n=2+Math.floor(r()*3), L=f.filter(x=>x.w.length).sort(()=>r()-.5).slice(0,n); L.forEach(x=>{ x.s=x.w[Math.floor(r()*x.w.length)]; x.bad=1; }); }
  else f.forEach(x=>{ x.o=[...new Set([x.v,...x.w])].sort(()=>r()-.5); x.s=''; }); }
function evCheck(){ if (ev.mode==='dol'&&ev.f.some(x=>!x.s)) return toast('Boş alan kaldı'); const good=ev.f.filter(x=>ev.mode==='dol'?x.s===x.v:!!ev.mk[x.k]===!!x.bad).length, bad=ev.f.filter(x=>x.bad).length, hit=ev.f.filter(x=>x.bad&&ev.mk[x.k]).length, wr=ev.f.filter(x=>!x.bad&&ev.mk[x.k]).length;
  const p=ev.mode==='dol'?Math.round(good/ev.f.length*100):Math.max(0,Math.round((hit-wr*.5)/bad*100)); ev.done={p,hit,bad,wr}; const k=ev.d+ev.mode; (eg.d??={})[k]=Math.max(eg.d[k]||0,p); egSave(); Ses?.ui?.(p>=70); egView(); start.scrollTop=0; }
function evBox(x){ const D=ev.done, m=ev.mk[x.k], cap=`<small>${x.en}</small>`, tr=`<em>${x.tr}</em>`;
  if (ev.mode==='dol') return `<label class="bx ${D?x.s===x.v?'ok':'no':''}">${cap}${D?`<b>${esc(x.s)}</b>`:`<select data-ev="${x.k}"><option value="">Seçin</option>${x.o.map(o=>`<option ${o===x.s?'selected':''}>${esc(o)}</option>`).join('')}</select>`}${tr}</label>`;
  return `<button type="button" class="bx ${D?x.bad?m?'ok':'no':m?'wr':'':''}" data-a="ev-m" data-v="${x.k}" aria-pressed="${!!m}" ${D?'disabled':''}>${cap}<b>${esc(x.s)}</b>${tr}</button>`; }
function evrakView(){
  if (!ev) return `<p>Bir belge seçin. Önce hazır belgedeki hataları bulun, sonra aynı belgeyi kendiniz doldurun. Her seferinde yeni bir gemi ve yük gelir.</p>${Object.keys(DOCN).map(d=>`<section class="lev"><h3>${DOCN[d][0]} <span class="mut">${DOCN[d][1]}</span></h3><p>${DOCD[d]}</p><div class="g2">${[['bul','Hataları bul'],['dol','Belgeyi doldur']].map(([m,t])=>`<button data-a="ev-s" data-v="${d},${m}">${t}${eg.d?.[d+m]?`<small class="mut"> en iyi ${eg.d[d+m]}</small>`:''}</button>`).join('')}</div></section>`).join('')}`;
  const D=ev.done, N=DOCN[ev.d], L=ev.f.filter(x=>ev.mode==='dol'?x.s!==x.v:x.bad||ev.mk[x.k]);
  return `<button class="lnk" data-a="ev-s" data-v="">Belge listesi</button><h2>${ev.mode==='dol'?`${N[0]}: doldurun`:`${N[0]}: hataları bulun`}</h2>
  ${D?`<div class="note"><b>${D.p} / 100.</b> ${ev.mode==='dol'?L.length?`${ev.f.length-L.length} alan doğru, ${L.length} alan yanlış.`:'Bütün alanlar doğru.':`${D.bad} hatanın ${D.hit} tanesini buldunuz${D.wr?`, ${D.wr} doğru alanı da hatalı saydınız`:''}.`}</div>`:`<p>${ev.mode==='dol'?'Bilgilere bakın ve her alan için doğru kaydı seçin.':'Belgeyi bilgilerle karşılaştırın. Hatalı gördüğünüz her alana dokunun.'}</p>`}
  <div class="evg"><div class="ref"><h3>Elinizdeki bilgiler</h3><table>${evRef(ev.d,ev.F).map(([a,b])=>`<tr><td>${a}</td><td>${esc(b)}</td></tr>`).join('')}</table></div><div class="ppr"><header><b>${N[1]}</b><span>${esc(ev.F.own)}</span></header><div class="bxs">${ev.f.map(evBox).join('')}</div></div></div>
  ${D?`${L.length?`<h3>Açıklamalar</h3>${L.map(x=>`<p><b>${x.tr}.</b> ${ev.mode==='dol'?`Doğrusu: ${esc(x.v)}. ${x.why}`:x.bad?`Yazan ${esc(x.s)}, doğrusu ${esc(x.v)}. ${x.why}`:'Bu alan doğruydu.'}</p>`).join('')}`:''}<div class="row"><button class="pri g" data-a="ev-s" data-v="${ev.d},${ev.mode}">Yeni belge</button><button class="g" data-a="ev-s" data-v="${ev.d},${ev.mode==='dol'?'bul':'dol'}">${ev.mode==='dol'?'Hataları bul':'Belgeyi doldur'}</button></div>`:`<button class="pri" data-a="ev-c" style="width:100%;margin-top:14px">${ev.mode==='dol'?'Belgeyi teslim et':'Denetimi bitir'}</button>`}`;
}
/* ---------- Seferdeki konşimento ---------- */
// Acentenin yazdığı belgede bazen hata olur. İmzadan önce denetlemek oyuncuya kalır.
const VEK = { ves:['Gemi',.004,'Gemi adı yanlış yazılmıştı'], q:['Miktar',.012,'Miktar draft survey ile aynı değildi'], lp:['Limanlar',.007,'Boşaltma limanı yanlış yazılmıştı'], dt:['Yükleme tarihi',.01,'Yükleme tarihi geriye yazılmıştı'], frt:['Navlun kaydı',.012,'Navlun ödenmeden “ödendi” yazılmıştı'] };
function vEvr(v){ if (v.ev) return v.ev; if (!acik('eks')||CARGOS[v.cg.cg].t==='pax') return v.ev={e:[],m:[]}; const r=rng(G.seed,v.cg.id,'evrak'), e=[]; if (r()<.55){ const K=Object.keys(VEK); e.push(K[Math.floor(r()*K.length)]); if (r()<.3){ const k=K[Math.floor(r()*K.length)]; if (!e.includes(k)) e.push(k); } } return v.ev={e,m:[]}; }
function vBL(v){ const E=vEvr(v), q=v.est.qty, d0=vCal(v).le, bad=k=>E.e.includes(k), fx=E.ck, W=k=>bad(k)&&!(fx&&E.m.includes(k)), oth=PORTS.find(p=>p.basin===PORT[v.cg.disch].basin&&p.id!==v.cg.disch)||PORTS[0];
  const R=[['ves',W('ves')?SHIPNAMES.find(x=>x!==v.ship&&x.length>4)||'Umut':v.ship],['q',`${CARGOS[v.cg.cg].n}, ${qt(v.cg.cg,W('q')?Math.round(q*1.04):q)}`],['lp',`${PORT[v.cg.load].name} – ${W('lp')?oth.name:PORT[v.cg.disch].name}`],['dt',date(W('dt')?d0-6:d0)],['frt',W('frt')?'Navlun ödendi':'Çarter partiye göre ödenecek']];
  return `<div class="bl ppr"><header><b>Konşimento</b><span>${esc(G.company)}</span></header><div class="bxs">${R.map(([k,t])=>`<button class="bx ${fx?E.m.includes(k)?bad(k)?'ok':'wr':'':''}" data-a="vev" data-v="${k}" aria-pressed="${E.m.includes(k)}" ${fx?'disabled':''}><small>${VEK[k][0]}</small><b>${esc(t)}</b></button>`).join('')}</div><em id="stamp">İMZALANDI</em></div>`; }
function vEvrNote(v){ const E=vEvr(v); if (!E.ck) return `<p class="mut">Konşimentoyu yukarıdaki belgelerle karşılaştırın. Hatalı alana dokunup düzelttirin. Hatalı belge imzalarsanız masrafı size çıkar.</p>${E.m.length?`<button data-a="vev-c" style="width:100%;margin-bottom:10px">${E.m.length} alanı düzelttir</button>`:''}`;
  const h=E.m.filter(k=>E.e.includes(k)).length; return `<div class="note">${h?`<b class="good">İyi yakaladınız.</b> ${E.m.filter(k=>E.e.includes(k)).map(k=>VEK[k][2]).join('. ')}. Acente belgeyi düzeltti.`:'<b>İşaretlediğiniz alanlarda hata yoktu.</b> Acente belgeyi boşuna yeniden yazdı ve 400 $ istedi.'}</div>`; }
// imzada çağrılır: kaçan hatanın masrafı sefere yazılır
function evrSign(G,v){ const E=v.ev; if (!E||E.s) return; E.s=1; const mis=E.e.filter(k=>!(E.ck&&E.m.includes(k))); if (E.ck&&!E.m.some(k=>E.e.includes(k))) v.A.cost+=400; G.evr??={ok:0,n:0}; G.evr.n+=E.e.length; G.evr.ok+=E.e.length-mis.length; if (E.e.length&&!mis.length) v.rep+=.5;
  E.c=Math.round(mis.reduce((a,k)=>a+VEK[k][1],0)*v.est.gross/100)*100; E.mis=mis; if (E.c){ v.A.cost+=E.c; v.rep-=.5*mis.length; addErr(G,'evrak',E.c,`${v.ship} konşimentosu: ${mis.map(k=>VEK[k][2].toLocaleLowerCase('tr')).join(', ')}`); } }
const evrResult = v => v.ev?.mis?.length?`<div class="note"><b class="bad">Konşimentoda gözden kaçan hata:</b> ${v.ev.mis.map(k=>VEK[k][2]).join('. ')}. Banka belgeyi reddetti, düzeltme ${usd(v.ev.c)} tuttu.</div>`:'';
const EVA = { 'ev-s'(v){ const [d,m]=v.split(','); if (d) startEv(d,m); else ev=null; egView(); start.scrollTop=0; }, 'ev-m'(k){ if (ev.done) return; ev.mk[k]=!ev.mk[k]; const b=start.querySelector(`[data-v="${k}"][data-a=ev-m]`); b?.setAttribute('aria-pressed',!!ev.mk[k]); }, 'ev-c'(){ evCheck(); },
  vev(k){ if (sail?.ph!=='doc') return; const E=vEvr(sail.v); if (E.ck) return; const i=E.m.indexOf(k); i<0?E.m.push(k):E.m.splice(i,1); render(true); }, 'vev-c'(){ if (sail?.ph!=='doc') return; const E=vEvr(sail.v); if (!E.m.length) return; E.ck=1; Ses?.ui?.(E.m.some(k=>E.e.includes(k))); save(); render(true); } };
start.addEventListener('change',e=>{ const k=e.target.dataset?.ev; if (k&&ev){ ev.f.find(x=>x.k===k).s=e.target.value; } });
