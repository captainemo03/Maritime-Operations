// "Batana kadar devam": süresiz tek oyunculu oyun. Piyasa her çeyrek uzar, kriz ve canlanma dönemleri gelir, batan rakibin yerini yeni şirket alır.
const UZK = 8, YASK = 30, SREK = 'navlun-rekor'; // görünen ufuk (çeyrek), klasın kabul ettiği en yüksek yaş, rekorun saklandığı yer
const DLG = [.8,.62,.55,.62,.78]; // kriz çeyreklerinde kira çarpanı
const DLH = [ // [kriz haberi, açıklaması]
  ['Dünya ticareti daralıyor','Bankalar kredileri kıstı, siparişler düştü. Kiralar birkaç çeyrek zayıf kalabilir.'],
  ['Tersanelerden gemi yağıyor','İyi yıllarda verilen siparişler aynı anda teslim ediliyor. Gemi fazlası kiraları aşağı çekiyor.'],
  ['Büyük ekonomiler durgunluğa girdi','Fabrikalar üretimi kıstı. Yük azaldı, gemiler demir sahalarında bekliyor.'] ];
const DLC = ['Piyasa toparlanıyor','Kriz yıllarında çok gemi söküldü, yeni gemi az. Yük dönünce kiralar hızla yükseliyor.'];
// ilk üç yıl sıradan piyasa sürer, sonra 10 ile 18 çeyrek arayla kriz gelir. Her kriz öncekinden biraz derindir
function dalga(seed,n){ const r=rng(seed,'dalga'), D=[]; for (let i=13+Math.floor(r()*5), j=0; i<n; j++){ const k=Math.max(.55,1-.08*j); DLG.forEach((f,z)=>{ D[i+z]={f:f*k,h:z===0?DLH[j%3]:null}; }); [1.12,1.28,1.2,1.08].forEach((f,z)=>{ D[i+5+z]={f,h:z===0?DLC:null}; }); i+=19+Math.floor(r()*9); } return D; }
function dalgaVur(seed,M){ const D=dalga(seed,M.length); D.forEach((d,i)=>{ const m=M[i]; if (!m) return; m.tc=m.tc.map((v,c)=>Math.round(clamp(v*d.f,SHIPS[c].tc*.32,SHIPS[c].tc*2.3)/50)*50); if (d.h) m.news={t:d.h[0],d:d.h[1]}; }); return M; }
// piyasa baştan üretilir, yalnız yeni çeyrekler eklenir. Böylece geçmişe işlenen krizler korunur
function uzat(G){ if (!G.sonsuz) return; G.rounds=G.q+UZK; const n=G.rounds+4, a=G.market.length; if (a>=n) return; let M=makeMarket(G.seed,null,n); if (G.pxv) M=pxMarket(M,G.pxv); dalgaVur(G.seed,M); addAlt(G.seed,M); addKuyruk(G.seed,M); addIkmal(G.seed,M); G.market.push(...M.slice(a)); }
// rakipler de yaşlanan filoyu borçla yeniler, fazla nakdi ortaklarına dağıtır. Bu yüzden derin krizde batabilirler
function rakipYenile(G,R,T,val){ if (G.q<12||R.bust!=null) return; const h=val*(T.lev+.08), f=h-R.loan; if (f>0&&R.cash>0){ R.loan+=f*.3; R.cash+=f*.05; } const c=R.cash-val*.12; if (c>0) R.cash-=c*.5; }
const YENR = ['Yıldız Poyrazı','Gökova Lines','Kerte Denizcilik','Alize Shipping','Pupa Yelken Hat','Samyeli Marine','Kutup Işığı Denizcilik','Rüzgârgülü Lines','Fora Shipping','Sığacık Deniz Nakliyat'];
// batan ya da satılan rakip üç çeyrek sonra yerini yeni kurulan bir şirkete bırakır
function yeniRakip(G){ if (!G.sonsuz||!G.solo) return; G.rivals.forEach((R,i)=>{ if (R.bust==null&&!R.sold) return; R.yok??=G.q; if (G.q-R.yok<3) return; const r=rng(G.seed,'yenir',G.q,i), k=G.yenr=(G.yenr??-1)+1, c=pick(r,G.ships).cls, f=SHIPS.map((_,z)=>z===c?2:0), v=2*shipValue({cls:c,age:8,cond:85},mk(G)), n=YENR[k%YENR.length]+(k>=YENR.length?' '+ROMA(Math.floor(k/YENR.length)+1):'');
    G.rivals[i]={ n, fleet:f, cash:Math.round(v*.18), loan:Math.round(v*.5), rep:65, cum:0, profit:0, hist:[] }; if (G.brs){ delete G.brs.h['r'+i]; delete G.brs.pf['r'+i]; } G.stk=(G.stk||[]).filter(x=>x.r!==i); (G.notes??=[]).push(`Piyasaya yeni bir rakip girdi: ${n}.`); }); }
const ROMA = n => ['','I','II','III','IV','V','VI','VII','VIII','IX','X'][n]||String(n);
// gemi adı: liste bitince II, III diye sürer, filoda aynı ad iki kez bulunmaz
function gemAd(G){ let n; do { const k=G.next++, L=SHIPNAMES.length; n=SHIPNAMES[k%L]+(k>=L?' '+ROMA(Math.floor(k/L)+1):''); } while (G.ships?.some(s=>s.name===n||s.id===n)); return n; }
// klas 30 yaşını geçen gemiyi kabul etmez. Son gemi satılamaz, ama kondisyonu düşer ve izin parası her çeyrek artar
function yasBak(G){ if (!G.sonsuz) return; for (const s of [...G.ships]){ if (s.bb) continue; if (s.age>=YASK-1&&!s.yu){ s.yu=1; (G.notes??=[]).push(`${s.name} 29 yaşına geldi. Klas kuruluşu 30 yaşını geçen gemiyi kabul etmiyor. Bir yıl içinde satın ya da söküme verin.`); }
    if (s.age<YASK) continue; const p=sellShip(G,s.id,cls(s).scrap); if (p) (G.notes??=[]).push(`${s.name} 30 yaşını doldurdu, klası düştü. Söküme ${mln2(p)} bedelle gitti.`); else { const c=Math.round(3e5*(1+.3*(s.age-YASK))*scale(s.cls)/1e4)*1e4; s.cond=clamp(s.cond-8,30,98); G.cash-=c; G.qx.maint=(G.qx.maint||0)+c; if (s.age%1<.25) (G.notes??=[]).push(`${s.name} 30 yaşını geçti ama tek geminiz. Klas geçici izin için bu çeyrek ${mln2(c)} istedi, izin her çeyrek pahalanır. Yeni gemi alın.`); } } }
const mln2 = x => '$'+(x/1e6).toLocaleString('tr-TR',{minimumFractionDigits:1,maximumFractionDigits:1})+' mn';
// kayıt büyümesin diye bir yıldan eski seferlerin ayrıntısı atılır, özeti kalır
const SEFK = ['id','q','ship','cls','tc','bare','fes','n','rate','start','end','from','st','inc','late','bkn','kut','rep','loi','lpc','ga','hv'];
function budama(G){ if (!G.sonsuz) return; G.voyages=G.voyages.filter(v=>v.q>G.q-40||v.end>G.q*DAYQ).map(v=>{ if (v.oz||v.q>G.q-5||v.end>G.q*DAYQ) return v; const o={oz:1,log:[]}; for (const k of SEFK) if (v[k]!=null) o[k]=v[k]; if (v.cg) o.cg={id:v.cg.id,cg:v.cg.cg,load:v.cg.load,disch:v.cg.disch,qty:v.cg.qty,coa:v.cg.coa,open:v.cg.open}; if (v.terms) o.terms={rate:v.terms.rate,dem:v.terms.dem}; if (v.est) o.est={start:v.est.start,tce:v.est.tce,days:v.est.days}; if (v.hij) o.hij={end:v.hij.end,c:v.hij.c,ask0:v.hij.ask0}; if (v.act) o.act={}; for (const k in v.act||{}) if (typeof v.act[k]==='number') o.act[k]=Math.round(v.act[k]*100)/100; return o; });
  const eski=k=>{ const m=/^(?:coa-.*-)?(\d+)/.exec(k); return m&&+m[1]<G.q-3; }; for (const o of [G.sold,G.snp]) for (const k in o||{}) if (eski(k)) delete o[k]; if (G.log.length>400) G.log=G.log.slice(-400); if (G.notes?.length>20) G.notes=G.notes.slice(-20); G.avr=(G.avr||[]).filter(a=>a.q>G.q-9); G.cases=(G.cases||[]).filter(c=>c.st==='open'||c.q>G.q-9); }
const srRekor = () => { try{ return JSON.parse(localStorage.getItem(SREK))||null; }catch(e){ return null; } };
// her çeyrek kapanışında ve batınca çağrılır: ayakta kalınan çeyrek sayısı, eşitse toplam kâr. p: bu oyundan önceki rekor
function srYaz(G){ if (!G?.sonsuz||G.hk||G.don||!G.hist.length) return; const o=srRekor(), id=G.srid??=Date.now().toString(36), p=o?.id===id?o.p:o, q=G.hist.length, k=Math.round(G.hist.reduce((a,h)=>a+h.k.profit,0)), yeni=!p||q>p.q||q===p.q&&k>p.k;
  G.srk={ yeni, o:p?{q:p.q,k:p.k,n:p.n}:null }; if (yeni) try{ localStorage.setItem(SREK,JSON.stringify({q,k,n:G.company,id,p:G.srk.o})); }catch(e){} }
const srSure = q => q<4?`${q} çeyrek`:q%4?`${Math.floor(q/4)} yıl ${q%4} çeyrek`:`${q/4} yıl`;
const srSon = () => { if (!G.sonsuz||G.hk) return ''; srYaz(G); const r=G.srk, q=G.hist.length; return `<div class="note"><b>${srSure(q)} ayakta kaldınız</b><br>${r?.yeni?r.o?`Yeni rekor! Eski rekorunuz ${srSure(r.o.q)} idi.`:'Bu ilk rekorunuz.':r?.o?`Rekorunuz ${srSure(r.o.q)}, ${esc(r.o.n)} ile.`:''}</div>`; };
const srBilgi = () => { const o=srRekor(); return `<small id="s-sz">Süre sınırı yok. Üç yıldan sonra krizler gelir ve her biri öncekinden derindir. Batana kadar oynarsınız.${o?` Rekorunuz: ${srSure(o.q)}, ${esc(o.n)}.`:''}</small>`; };
