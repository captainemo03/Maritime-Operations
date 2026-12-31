// Kolay mod: bölümler çeyrek çeyrek açılır. Gerçek piyasa verisi: eğitmenin girdiği rakamlar oyunun başlangıcı olur.
const EZQ = { con:1, gem:1, al:1, rel:2, hiz:1, law:2, eks:2, bor:2, ter:1, trm:3, yol:2 }; // hangi bölüm kaçıncı çeyrekte açılır
const EZT = ['', 'Diğer menüsündeki Sözleşme ile Şirket içindeki Gemiler, Al sat ve Tersane bölümleri açıldı. Artık filoyu büyütebilir, geliri uzun vadeyle sabitleyebilirsiniz.','Diğer menüsünde Hukuk ve Rakipler açıldı. Bundan sonra telsiz çağrıları, belge hataları ve hukuk dosyaları da karşınıza çıkar. Şirket içinde yolcu hatlarını ve borsayı da deneyebilirsiniz.','Şirket içinde Rıhtım açıldı. Oyunun bütün bölümleri artık elinizin altında.'];
const acik = k => G?.hk?!hkKapali(G,k):!G?.ez||G.over||G.q>=(EZQ[k]??0);
// k kısmı hikâyede bölüme, kolay modda n. çeyreğe kadar kapalıdır
const kapali = (G,k,n) => G.hk?hkKapali(G,k):!!G.ez&&G.q<n;
const ezMsg = t => G.hk?`${t} hikâyenin sonraki bölümlerinde açılır`:`${t} kolay modda sonraki çeyreklerde açılır`;
const ezNote = () => !G.ez||G.hk||G.q>3||G.over?'':`<div class="note"><b>${G.q?'Yeni bölümler açıldı':'Kolay mod'}</b><br>${G.q?EZT[G.q]:'Bu çeyrek yalnız yük bulmayı, hesabı ve pazarlığı öğrenirsiniz. Diğer bölümler sonraki çeyreklerde sırayla açılır.'}${G.q<3&&!R?' <button class="lnk" data-a="ez-x">Hepsini şimdi aç</button>':''}</div>`;

/* ---------- Gerçek piyasa verisi ---------- */
const PXK = 'navlun-piyasa', PXY = { v:['VLSFO, $/ton',600,150,3000], h:['HSFO, $/ton',500,100,2500], m:['MGO, $/ton',880,200,4000], e:['AB karbon izni, €/ton',98,5,400], p:['Liman masrafı, oyundakinin yüzdesi',100,30,400] };
function pxOk(x){ if (!x||typeof x!=='object') return null; const o={d:String(x.d||'').slice(0,60),tc:{}}; let n=0; for (const [k,[,,a,b]] of Object.entries(PXY)) if (Number.isFinite(+x[k])&&+x[k]>=a&&+x[k]<=b){ o[k]=+x[k]; n++; } for (const s of SHIPS){ const v=+x.tc?.[s.id]; if (v>=s.tc*.15&&v<=s.tc*8){ o.tc[s.id]=v; n++; } } return n?o:null; }
// Girilen rakam ilk çeyreğin değeri olur. Sonraki çeyrekler oyunun dalgalanmasını bu düzeyden izler.
function pxMarket(M,px){ const x=pxOk(px); if (!x) return M; const a=M[0], z={vlsfo:x.v?x.v/a.vlsfo:1,hsfo:x.h?x.h/a.hsfo:x.v?x.v/a.vlsfo:1,mgo:x.m?x.m/a.mgo:x.v?x.v/a.vlsfo:1,eua:x.e?x.e/a.eua:1}, t=SHIPS.map(s=>x.tc[s.id]?x.tc[s.id]/a.tc[s.id]:1);
  for (const m of M){ for (const k in z) m[k]=Math.round(m[k]*z[k]); m.tc=m.tc.map((v,c)=>t[c]===1?v:Math.round(v*t[c]/50)*50); if (x.p) m.pc=x.p/100; } return M; }
const pxLoad = () => { try { return JSON.parse(localStorage.getItem(PXK))||{}; } catch(e) { return {}; } };
const pxNow = () => setup.px&&!setup.sc?pxOk(pxLoad()):null;
let pxE = null;
const pxNum = s => { s=String(s).trim().replace(/[\s$€]/g,''); if (!s) return NaN; if (/^\d{1,3}([.,]\d{3})+$/.test(s)) return +s.replace(/[.,]/g,''); return +s.replace(',','.'); };
function pxView(){ app.dataset.screen='start'; const e=pxE??=pxLoad(), f=(k,l,d,v)=>`<label>${l}<input data-px="${k}" inputmode="decimal" autocomplete="off" value="${v!=null?n0(v):''}" placeholder="${n0(d)}"></label>`;
  start.innerHTML=`<div class="eg"><button class="lnk" data-a="px-x">Ana ekrana dön</button><h2>Gerçek piyasa verisi</h2><p>Elinizdeki güncel rakamları yazın. Oyunun ilk çeyreği bu rakamlarla başlar, sonraki çeyrekler bu düzeyden dalgalanır. Boş bıraktığınız alanda oyunun kendi rakamı kalır.</p>
  <label>Tarih ve kaynak (isteğe bağlı)<input data-px="d" maxlength="60" value="${esc(e.d||'')}" placeholder="Örnek: 23 Aralık, broker raporu"></label>
  <h3>Yakıt, karbon ve liman</h3><div class="g2">${Object.entries(PXY).map(([k,[l,d]])=>f(k,l,d,e[k])).join('')}</div>
  <h3>Günlük kira (zaman çarteri), $/gün</h3>${Object.entries(CATS).map(([k,t])=>`<h4>${t}</h4><div class="g2">${SHIPS.filter(s=>s.cat===k).map(s=>f('t'+s.id,s.name,s.tc,e.tc?.[s.id])).join('')}</div>`).join('')}
  <p id="px-m" role="alert"></p><div class="row"><button class="pri g" data-a="px-ok">Kaydet ve kullan</button><button class="g" data-a="px-0">Alanları temizle</button></div><p class="mut">Rakamlar bu tarayıcıda saklanır. Oda kurarsanız bütün takımlar aynı rakamlarla oynar. Tarihî senaryolar kendi rakamlarını kullanır.</p></div>`; }
const pxBox = () => { const x=pxOk(pxLoad()); return `<div ${setup.sc?'hidden':''}><label>Piyasa verisi</label><div class="seg"><button type="button" data-a="px-s" data-v="0" aria-pressed="${!(setup.px&&x)}">Oyunun rakamları</button><button type="button" data-a="px-s" data-v="1" aria-pressed="${!!(setup.px&&x)}">Benim rakamlarım</button></div><button type="button" class="lnk" data-a="px">${x?`Rakamları düzenle${x.d?` (${esc(x.d)})`:''}`:'Güncel piyasa rakamlarını gir'}</button></div>`; };
const lvBox = () => { const v=setup.expert?1:setup.zor?3:setup.ez?2:0; return `<div><label>Seviye</label><div class="seg">${[[2,'Kolay'],[0,'Tam'],[3,'Zor'],[1,'Uzman']].map(([k,t])=>`<button type="button" data-a="s-x" data-v="${k}" aria-pressed="${v===k}">${t}</button>`).join('')}</div><small id="s-lv">${LVT[v]}</small></div>`; };
const LVT = { 2:'İlk çeyrekte yalnız temel kararlar var. Diğer bölümler çeyrek çeyrek açılır.', 0:'Bütün bölümler baştan açık. Hesapları oyun yapar.', 1:'Bütün bölümler açık. Sefer hesabını siz yaparsınız.', 3:'Rakipler az hata yapar, her çeyrek ustalaşır ve iyi yüklerin bir kısmını sizden önce kapar.' };
const KOL = { px(){ pxE=null; pxView(); start.scrollTop=0; }, 'px-x'(){ pxE=null; showStart(1); start.scrollTop=0; }, 'px-0'(){ pxE={}; pxView(); },
  'px-s'(v){ if (v==='1'&&!pxOk(pxLoad())) return KOL.px(); setup.px=+v; mark('px-s',v); },
  'px-ok'(){ const o={tc:{}}, bad=[]; for (const i of start.querySelectorAll('[data-px]')){ const k=i.dataset.px, s=i.value.trim(); i.removeAttribute('aria-invalid'); if (k==='d'){ o.d=s; continue; } if (!s) continue; const v=pxNum(s), c=k[0]==='t'?SHIPS[+k.slice(1)]:null, [a,b]=c?[c.tc*.15,c.tc*8]:PXY[k].slice(2); if (!(v>=a&&v<=b)){ i.setAttribute('aria-invalid','true'); bad.push(`${c?c.name:PXY[k][0].split(',')[0]}: ${n0(a)} ile ${n0(b)} arasında olmalı`); continue; } c?o.tc[c.id]=v:o[k]=v; }
    if (bad.length){ $('#px-m').innerHTML=`<b class="bad">${bad.slice(0,3).join('<br>')}</b>`; start.querySelector('[aria-invalid]')?.focus(); return; } const n=pxOk(o); try { localStorage.setItem(PXK,JSON.stringify(n||{})); } catch(e) {} setup.px=n?1:0; pxE=null; showStart(1); start.scrollTop=0; toast(n?'Piyasa verisi kaydedildi, yeni oyun bu rakamlarla başlar':'Rakam girilmedi, oyunun kendi verisi kullanılacak'); },
  'ez-x'(){ G.ez=0; save(); toast('Bütün bölümler açıldı'); render(true); } };
