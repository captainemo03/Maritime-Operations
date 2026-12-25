// Gemi ipotekli banka kredisi: teklif, sabit ya da değişken faiz, teminat oranı, ödenmeyen taksitte gemiye el konması.
// l: gemi değerine göre kredi üst sınırı, m: genel faize eklenen fark, n: taksit sayısı (çeyrek), b: son taksitte topluca ödenen pay (balon),
// v: gemi değerinin borca en düşük oranı, h: gemiye el konmadan önce kaç taksit kaçırılabilir, a: en yüksek gemi yaşı, r: en düşük itibar
const KRB = [
  { id:'guv', n:'Güven Bank', l:.60, m:-.009, n2:12, b:.40, v:1.30, h:2, a:15, r:60, t:'Temkinli bankadır. Faizi en düşük, şartları en sıkı olandır.' },
  { id:'esn', n:'Esnaf Bank', l:.65, m:.006, n2:16, b:.30, v:1.18, h:2, a:25, r:30, t:'Küçük şirketi de dinler, yaşlı gemiye de kredi verir. Vadesi uzundur, taksiti küçüktür.' },
  { id:'ric', n:'Rich Bank', l:.80, m:.014, n2:8, b:.55, v:1.08, h:1, a:18, r:45, t:'En yüksek krediyi verir. Faizi yüksektir, ilk kaçan taksitte gemiyi alır.' } ];
const KRE = { lim:'guv', ihr:'guv', kuz:'esn', fon:'ric' }; // eski kayıtlardaki bankalar
const KRF = { sab:.006, uc:.01, sat:.75, mas:.03 }; // sabit faiz farkı, açılış ücreti, açık artırmada değer payı, satış masrafı
const krB = id => KRB.find(b=>b.id===(KRE[id]||id)), krBaz = G => .0725+(mk(G).ir||0)+greenRate(G);
const krTop = G => (G.mort||[]).reduce((a,k)=>a+k.amt+k.arr,0), krOf = (G,id) => (G.mort||[]).find(k=>k.s===id);
// İpotekli gemi genel kredinin teminatından çıkar: aynı gemi iki bankaya birden gösterilemez.
const krSer = G => fleetVal(G)-owned(G).reduce((a,s)=>a+(krOf(G,s.id)?shipValue(s,mk(G)):0),0);
const krOran = (G,k) => k.f?k.r:krBaz(G)+k.r;
// Bankanın bu çeyrek bu gemi için maille yolladığı indirim (posta.js)
const krMail = (G,s,b) => (G.mail||[]).find(m=>m.q===G.q&&m.b===b.id&&m.s===s.id&&m.i)?.i||0;
function krTek(G,s,b,f){ const v=shipValue(s,mk(G)), amt=Math.floor(v*b.l/1e5)*1e5, ind=(G.krp?.[G.q+'-'+b.id]===1?-.004:0)-krMail(G,s,b), r=b.m+ind+(f?krBaz(G)+KRF.sab:0), y=f?r:krBaz(G)+r;
  const uc=amt*KRF.uc, kap=Math.max(0,G.loan-(krSer(G)-v)*ltvOf(G)), net=amt-uc-kap, pr=amt*(1-b.b)/b.n2;
  const no=s.age>b.a?`Gemi ${Math.floor(s.age)} yaşında, üst sınır ${b.a}`:G.rep<b.r?`İtibarınız ${Math.round(G.rep)}, en az ${b.r} gerekiyor`:krOf(G,s.id)?'Bu gemi zaten ipotekli':(G.mort||[]).some(k=>k.miss)?'Başka bir kredinizde ödenmemiş taksit var':G.cash+net<0?'Genel krediyi azaltmaya kasanız yetmiyor':'';
  return { b, v, amt, r, y, uc, kap, net, pr, faiz:amt*y/4, tak:pr+amt*y/4, no }; }
function krAl(G,s,b,f){ if (G.over||s.bb) return null; const o=krTek(G,s,b,f); if (o.no) return null; G.loan-=o.kap; G.cash+=o.net; G.qx.kr=(G.qx.kr||0)+o.uc;
  const k={ s:s.id, b:b.id, p:o.amt, amt:o.amt, r:o.r, f:f?1:0, n:b.n2, left:b.n2, bal:o.amt*b.b, arr:0, miss:0, v:0, q:G.q }; (G.mort??=[]).push(k); settle(G); return k; }
// Pazarlık: itibarı iyi, borcu az olan şirket faiz indirimi alır. Her banka çeyrekte bir kez dinler.
function krPaz(G,b){ const k=G.q+'-'+b.id; if (G.krp?.[k]) return 0; const d=(G.loan+krTop(G)+(G.shark||0))/Math.max(1,fleetVal(G)+Math.max(0,G.cash)), p=clamp((G.rep-45)/60+(.6-d)*.8,.08,.85); return (G.krp??={})[k]=rng(G.seed,'kredi',k,G.company)()<p?1:-1; }
const krTum = k => k.amt+k.arr;
// Borcun tamamını ya da geciken kısmını öder
function krOde(G,id,hep){ const k=krOf(G,id); if (!k) return 0; const x=hep?krTum(k):k.arr; if (G.cash<x||x<=0) return 0; G.cash-=x; k.arr=0; k.miss=0; if (hep) G.mort=G.mort.filter(z=>z!==k); return x; }
// Satılan geminin ipoteği satış bedelinden kapanır. Kasa ile bedel yetmiyorsa satış yapılamaz.
const krSatOk = (G,id,p) => { const k=krOf(G,id); return !k||G.cash+p>=krTum(k); };
function krSat(G,id){ const k=krOf(G,id); if (!k) return 0; const x=krTum(k); G.cash-=x; G.mort=G.mort.filter(z=>z!==k); return x; }
// Yeniden yapılandırma: her kredide bir kez. Gecikme anaparaya eklenir, iki çeyrek yalnız faiz ödenir, faiz bir puan artar.
function krYap(G,id){ const k=krOf(G,id); if (!k||k.yap||G.rep<35) return 0; k.yap=1; k.amt+=k.arr; k.arr=0; k.miss=0; k.r+=.01; k.ode=2; k.left+=2; k.n+=2; G.rep=clamp(G.rep-2,5,100); return 1; }
const krFaiz = G => (G.mort||[]).reduce((a,k)=>a+k.amt*krOran(G,k)/4,0);
const krPr = k => k.left<=1?k.amt:k.ode?0:Math.max(0,Math.min(k.amt,(k.amt-k.bal)/k.left));
/* ---------- Çeyrek kapanışı ---------- */
// Faiz bu noktada kasadan çıkmıştır. Kasa taksite yetmezse faiz geri konur ve bütün taksit gecikmeye yazılır.
function krKapat(G){ const N=[], m=mk(G); if (!G.mort?.length) return N;
  for (const k of [...G.mort]){ const s=G.ships.find(x=>x.id===k.s), b=krB(k.b); if (!s){ G.loan+=krTum(k); G.mort=G.mort.filter(x=>x!==k); continue; }
    const fz=k.amt*krOran(G,k)/4, pr=krPr(k), ad=s.name; k.left=Math.max(0,k.left-1); if (k.ode) k.ode--;
    if (G.cash>=pr+k.arr){ G.cash-=pr+k.arr; k.amt-=pr; k.arr=0; k.miss=0; if (k.amt<1){ G.mort=G.mort.filter(x=>x!==k); N.push({ad,k:'bit'}); continue; } }
    else { G.cash+=fz; k.amt-=pr; k.arr=(k.arr+pr+fz)*1.02; k.miss++; G.rep=clamp(G.rep-4,5,100); addErr(G,'nakit',fz+pr,`${ad} gemisinin kredi taksiti ödenmedi`);
      if (k.miss>=b.h){ N.push(krEl(G,k,s)); if (G.bust) return N; continue; } N.push({ad,k:'kac',x:k.arr}); }
    // teminat oranı: ilk ihlalde uyarı, sürerse banka farkı ister
    if (b.v&&shipValue(s,m)<krTum(k)*b.v){ k.v++; const x=krTum(k)-shipValue(s,m)/b.v; if (k.v<2) N.push({ad,k:'uy',x}); else if (G.cash>=x){ G.cash-=x; const y=Math.min(x,k.arr); k.arr-=y; k.amt-=x-y; k.v=0; N.push({ad,k:'ta',x}); } else { k.r+=.01; k.v=1; N.push({ad,k:'fa'}); } } else k.v=0; }
  return N; }
// Gemi tutuklanır ve açık artırmayla satılır. Önce masraf ile mürettebat ücreti, sonra banka ödenir. Yetmezse kalan borç şirkette kalır.
function krEl(G,k,s){ const p=shipValue(s,mk(G))*KRF.sat, g=p*KRF.mas, u=60e3*scale(s.cls), t=krTum(k), rest=p-g-u-t; G.mort=G.mort.filter(x=>x!==k); G.qx.elk=(G.qx.elk||0)+1; G.rep=clamp(G.rep-10,5,100);
  const o={ad:s.name,k:'el',p,g,u,t,rest,b:k.b}; if (owned(G).length<2){ goBust(G,'Kredi taksitleri ödenmedi, banka son gemiye de el koydu'); return o; }
  G.elk={ad:s.name,c:s.cls,dz:s.dz,kim:`${krB(k.b)?.n||'Banka'} gemiye el koydu`}; G.ships=G.ships.filter(x=>x!==s); if (rest>=0) G.cash+=rest; else G.loan-=rest; return o; }
const krNot = o => ({ bit:`${o.ad} gemisinin kredisi bitti, ipotek kalktı.`, kac:`${o.ad} gemisinin taksiti ödenmedi. Geciken tutar ${mln(o.x)}. Bir sonraki taksit de kaçarsa banka gemiye el koyar.`, uy:`${o.ad} gemisinin değeri kredinin istediği oranın altına indi. Gelecek çeyrekte de düşük kalırsa banka ${mln(o.x)} erken ödeme ister.`, ta:`${o.ad} gemisinin değeri düşük kaldığı için banka ${mln(o.x)} erken ödeme aldı.`, fa:`${o.ad} için istenen erken ödeme yapılamadı. Banka faizi bir puan artırdı.`,
  el:`${krB(o.b)?.n} taksitler ödenmediği için ${o.ad} gemisine el koydu. Gemi açık artırmada ${mln(o.p)} etti. Satış masrafı ${mln(o.g)} ve mürettebat ücreti ${mln(o.u)} önce ödendi, bankanın alacağı ${mln(o.t)} idi. ${o.rest>=0?`Artan ${mln(o.rest)} kasanıza girdi.`:`Eksik kalan ${mln(-o.rest)} genel kredinize eklendi.`}` })[o.k];
/* ---------- Şirket > Finans ekranı ---------- */
const krTxt = G => { const L=(G.mort||[]).filter(k=>k.miss||k.v); return L.map(k=>{ const s=G.ships.find(x=>x.id===k.s); return s&&(k.miss?[`${esc(s.name)} gemisinin taksiti gecikti`,`Geciken tutar ${mln(k.arr)}. Bir taksit daha kaçarsa banka gemiye el koyar.`]:[`${esc(s.name)} gemisinin teminatı yetersiz`,'Borcu azaltmazsanız banka erken ödeme ister.']); }).filter(Boolean); };
function krPlan(o){ const L=[]; let a=o.amt; const bal=o.amt*o.b.b; for (let i=1;i<=o.b.n2;i++){ const f=a*o.y/4, p=i===o.b.n2?a:o.pr; a-=p; L.push([i,p,f,Math.max(0,a)]); } return L; }
function krBox(){ const F=U.kr??={ f:0 }, O=owned(G), M=G.mort||[], bos=O.filter(s=>!krOf(G,s.id)), s=bos.find(x=>x.id===F.s)||bos[0], m=mk(G);
  const kart=k=>{ const s=G.ships.find(x=>x.id===k.s); if (!s) return ''; const b=krB(k.b), v=shipValue(s,m), or=v/krTum(k), y=krOran(G,k), t=krPr(k)+k.amt*y/4;
    return `<div class="krk${k.miss?' kt':''}"><div class="row sp"><b>${esc(s.name)}</b><span class="mut">${b.n}</span></div>${k.miss?`<p class="bad"><b>Geciken tutar ${mln(k.arr)}.</b> Bir taksit daha kaçarsa banka gemiye el koyar.</p>`:''}<dl><div><dt>Kalan borç</dt><dd>${mln(k.amt)}</dd></div><div><dt>${k.f?'Sabit':'Değişken'} faiz</dt><dd>%${n1(y*100,2)}</dd></div><div><dt>Bu çeyreğin taksiti</dt><dd>${mln(t)}</dd></div><div><dt>Kalan taksit</dt><dd>${k.left}</dd></div></dl>
    ${b.v?`<p class="${or<b.v?'bad':'mut'}">Gemi değeri borcun %${n0(or*100)} kadarı. Banka en az %${n0(b.v*100)} istiyor.</p>`:''}<div class="row">${k.arr?`<button class="pri" data-a="kr-g" data-v="${k.s}" ${G.cash<k.arr?'disabled':''}>Gecikeni öde</button>`:''}<button data-a="kr-k" data-v="${k.s}" ${G.cash<krTum(k)?'disabled':''}>Krediyi kapat</button>${k.yap?'':`<button data-a="kr-y" data-v="${k.s}" ${G.rep<35?'disabled':''}>Yeniden yapılandır</button>`}</div>${k.yap?'':'<p class="mut">Yapılandırmada iki çeyrek yalnız faiz ödersiniz, karşılığında faiz bir puan artar. Her kredide bir kez yapılır.</p>'}</div>`; };
  const tek=b=>{ const o=krTek(G,s,b,F.f), pz=G.krp?.[G.q+'-'+b.id], ac=F.d===b.id; return `<div class="krk"><div class="row sp"><b>${b.n}</b><strong>%${n1(o.y*100,2)}</strong></div>${krMail(G,s,b)?`<p class="good">Maildeki ${n1(krMail(G,s,b)*100,1)} puanlık indirim uygulandı.</p>`:''}<p class="mut">${b.t}</p><dl><div><dt>Kredi</dt><dd>${mln(o.amt)}</dd></div><div><dt>İlk taksit</dt><dd>${mln(o.tak)}</dd></div><div><dt>Vade</dt><dd>${b.n2} çeyrek</dd></div><div><dt>Son taksitte balon</dt><dd>${mln(o.amt*b.b)}</dd></div></dl>
    <p class="mut">${b.v?`Gemi değeri borcun en az %${n0(b.v*100)} kadarı olmalı.`:'Teminat oranı istemez.'} ${b.h>1?'Üst üste iki taksit kaçarsa gemiye el konur.':'Tek taksit kaçarsa gemiye el konur.'}</p>${o.no?`<p class="bad">${o.no}.</p>`:`<p>${o.kap>0?`${mln(o.kap)} genel kredinizi azaltmaya gider. `:''}Açılış ücreti ${mln(o.uc)}. Kasanızdaki net değişim <b>${mln(o.net)}</b>.</p>`}
    ${ac?`<div class="tw"><table><tr><th>Çeyrek</th><th>Anapara</th><th>Faiz</th><th>Kalan borç</th></tr>${krPlan(o).map(([i,p,f,a])=>`<tr><td>${i}</td><td>${mln(p)}</td><td>${mln(f)}</td><td>${mln(a)}</td></tr>`).join('')}</table></div>`:''}<div class="row"><button class="pri" data-a="kr-a" data-v="${b.id}" ${o.no?'disabled':''}>Krediyi al</button><button data-a="kr-p" data-v="${b.id}" ${pz||o.no?'disabled':''}>${pz===1?'İndirim alındı':pz?'İndirim verilmedi':'Faiz indirimi iste'}</button><button data-a="kr-d" data-v="${b.id}" aria-expanded="${ac}">Ödeme planı</button></div></div>`; };
  return `<h3>Gemi ipotekli krediler</h3>${kdSoz('sevda',M.some(k=>k.miss)?'miss':'gel',M.some(k=>k.miss)?'dusun':'iyi')}<p class="mut">Tek bir gemiyi teminat gösterip bankalardan teklif alırsınız. Taksitler ödenmezse banka o gemiye el koyar ve açık artırmada satar.</p>${M.map(kart).join('')}
  ${!s?'<p>Bütün gemileriniz ipotekli.</p>':`<h4>Teklif iste</h4><div class="seg">${bos.map(x=>`<button data-a="kr-s" data-v="${x.id}" aria-pressed="${x===s}">${esc(x.name)}</button>`).join('')}</div><p>Gemi değeri ${mln(shipValue(s,m))}, yaşı ${n0(Math.floor(s.age))}.</p><div class="seg"><button data-a="kr-f" data-v="0" aria-pressed="${!F.f}">Değişken faiz</button><button data-a="kr-f" data-v="1" aria-pressed="${!!F.f}">Sabit faiz</button></div><p class="mut">${F.f?'Sabit faiz bugün 0,6 puan pahalıdır ama vade boyunca değişmez.':'Değişken faiz her çeyrek piyasayla birlikte artar ya da azalır.'}</p><div class="krg">${KRB.map(tek).join('')}</div>`}
  <details><summary>Gemiye el konunca para kime gider?</summary><p>Mahkeme gemiyi açık artırmayla satar. Satış masrafı önce ödenir. Ardından mürettebat ücreti, kurtarma ve çatma alacağı gibi gemi alacaklıları gelir. Bankanın ipoteği bunlardan sonra sıraya girer. Bu yüzden banka, gemi değerinin tamamı kadar kredi vermez.</p></details>`; }
const KRED = {  'kr-git'(){ U.tab='co'; U.co='fin'; render(); }, 'kr-s'(v){ U.kr.s=v; render(true); }, 'kr-f'(v){ U.kr.f=+v; render(true); }, 'kr-d'(v){ U.kr.d=U.kr.d===v?null:v; render(true); },
  'kr-p'(v){ const r=krPaz(G,krB(v)); toast(r>0?'Banka faizi 0,4 puan indirdi':'Banka indirim vermedi'); save(); render(true); },
  'kr-a'(v){ const s=owned(G).filter(x=>!krOf(G,x.id)), z=s.find(x=>x.id===U.kr.s)||s[0]; if (z&&krAl(G,z,krB(v),U.kr.f)) toast(`${z.name} ipotek edildi, kredi kasada`); save(); render(true); },
  'kr-g'(v){ if (krOde(G,v)) toast('Geciken taksit ödendi'); save(); render(true); }, 'kr-k'(v){ if (krOde(G,v,1)) toast('Kredi kapandı, ipotek kalktı'); save(); render(true); }, 'kr-y'(v){ if (krYap(G,v)) toast('Kredi yeniden yapılandırıldı'); save(); render(true); } };
