// Gemi ipotekli banka kredisi: teklif, sabit ya da değişken faiz, teminat oranı, ödenmeyen taksitte gemiye el konması.
// l: gemi değerine göre kredi üst sınırı, m: genel faize eklenen fark, n: taksit sayısı (çeyrek), b: son taksitte topluca ödenen pay (balon),
// v: gemi değerinin borca en düşük oranı, h: gemiye el konmadan önce kaç taksit kaçırılabilir, a: en yüksek gemi yaşı, r: en düşük itibar
const KRB = [
  { id:'guv', n:'Güven Bank', l:.60, m:-.009, n2:12, b:.40, v:1.30, h:2, a:15, r:60, t:"A cautious bank. It has the lowest rate and the strictest terms." },
  { id:'esn', n:'Esnaf Bank', l:.65, m:.006, n2:16, b:.30, v:1.18, h:2, a:25, r:30, t:"Listens to small companies and lends against older ships too. Long term, small instalments." },
  { id:'ric', n:'Rich Bank', l:.80, m:.014, n2:8, b:.55, v:1.08, h:1, a:18, r:45, t:"Lends the most. The rate is high and it takes the ship at the first missed instalment." } ];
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
  const no=s.age>b.a?`The ship is ${Math.floor(s.age)} years old, the limit is ${b.a}`:G.rep<b.r?`Your reputation is ${Math.round(G.rep)}, at least ${b.r} is needed`:krOf(G,s.id)?"This ship is already mortgaged":(G.mort||[]).some(k=>k.miss)?"Another of your loans has an unpaid instalment":G.cash+net<0?"You do not have enough cash to reduce the general loan":'';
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
    else { G.cash+=fz; k.amt-=pr; k.arr=(k.arr+pr+fz)*1.02; k.miss++; G.rep=clamp(G.rep-4,5,100); addErr(G,'nakit',fz+pr,`The loan instalment on ${ad} was not paid`);
      if (k.miss>=b.h){ N.push(krEl(G,k,s)); if (G.bust) return N; continue; } N.push({ad,k:'kac',x:k.arr}); }
    // teminat oranı: ilk ihlalde uyarı, sürerse banka farkı ister
    if (b.v&&shipValue(s,m)<krTum(k)*b.v){ k.v++; const x=krTum(k)-shipValue(s,m)/b.v; if (k.v<2) N.push({ad,k:'uy',x}); else if (G.cash>=x){ G.cash-=x; const y=Math.min(x,k.arr); k.arr-=y; k.amt-=x-y; k.v=0; N.push({ad,k:'ta',x}); } else { k.r+=.01; k.v=1; N.push({ad,k:'fa'}); } } else k.v=0; }
  return N; }
// Gemi tutuklanır ve açık artırmayla satılır. Önce masraf ile mürettebat ücreti, sonra banka ödenir. Yetmezse kalan borç şirkette kalır.
function krEl(G,k,s){ const p=shipValue(s,mk(G))*KRF.sat, g=p*KRF.mas, u=60e3*scale(s.cls), t=krTum(k), rest=p-g-u-t; G.mort=G.mort.filter(x=>x!==k); G.qx.elk=(G.qx.elk||0)+1; G.rep=clamp(G.rep-10,5,100);
  const o={ad:s.name,k:'el',p,g,u,t,rest,b:k.b}; if (owned(G).length<2){ goBust(G,"Loan instalments were not paid and the bank seized the last ship too"); return o; }
  G.elk={ad:s.name,c:s.cls,dz:s.dz,kim:`${krB(k.b)?.n||'Banka'} gemiye el koydu`}; G.ships=G.ships.filter(x=>x!==s); if (rest>=0) G.cash+=rest; else G.loan-=rest; return o; }
const krNot = o => ({ bit:`The loan on ${o.ad} is repaid and the mortgage is lifted.`, kac:`The instalment on ${o.ad} was not paid. The overdue amount is ${mln(o.x)}. If the next instalment is missed too, the bank will seize the ship.`, uy:`The value of ${o.ad} fell below the level the loan requires. If it is still low next quarter, the bank will ask for an early repayment of ${mln(o.x)}.`, ta:`Because the value of ${o.ad} stayed low, the bank took an early repayment of ${mln(o.x)}.`, fa:`The early repayment requested for ${o.ad} could not be made. The bank raised the rate by one point.`,
  el:`${krB(o.b)?.n} seized ${o.ad} because the instalments were not paid. The ship fetched ${mln(o.p)} at auction. Sale costs of ${mln(o.g)} and crew wages of ${mln(o.u)} were paid first, and the bank was owed ${mln(o.t)}. ${o.rest>=0?`The remaining ${mln(o.rest)} went into your cash.`:`The shortfall of ${mln(-o.rest)} was added to your general loan.`}` })[o.k];
/* ---------- Şirket > Finans ekranı ---------- */
const krTxt = G => { const L=(G.mort||[]).filter(k=>k.miss||k.v); return L.map(k=>{ const s=G.ships.find(x=>x.id===k.s); return s&&(k.miss?[`The instalment on ${esc(s.name)} is overdue`,`The overdue amount is ${mln(k.arr)}. If one more instalment is missed, the bank will seize the ship.`]:[`The security on ${esc(s.name)} is too low`,"If you do not reduce the debt, the bank will ask for early repayment."]); }).filter(Boolean); };
function krPlan(o){ const L=[]; let a=o.amt; const bal=o.amt*o.b.b; for (let i=1;i<=o.b.n2;i++){ const f=a*o.y/4, p=i===o.b.n2?a:o.pr; a-=p; L.push([i,p,f,Math.max(0,a)]); } return L; }
function krBox(){ const F=U.kr??={ f:0 }, O=owned(G), M=G.mort||[], bos=O.filter(s=>!krOf(G,s.id)), s=bos.find(x=>x.id===F.s)||bos[0], m=mk(G);
  const kart=k=>{ const s=G.ships.find(x=>x.id===k.s); if (!s) return ''; const b=krB(k.b), v=shipValue(s,m), or=v/krTum(k), y=krOran(G,k), t=krPr(k)+k.amt*y/4;
    return `<div class="krk${k.miss?' kt':''}"><div class="row sp"><b>${esc(s.name)}</b><span class="mut">${b.n}</span></div>${k.miss?`<p class="bad"><b>The overdue amount is ${mln(k.arr)}.</b> If one more instalment is missed, the bank will seize the ship.</p>`:''}<dl><div><dt>Outstanding debt</dt><dd>${mln(k.amt)}</dd></div><div><dt>${k.f?"Fixed":"Floating"} rate</dt><dd>${n1(y*100,2)}%</dd></div><div><dt>This quarter’s instalment</dt><dd>${mln(t)}</dd></div><div><dt>Instalments left</dt><dd>${k.left}</dd></div></dl>
    ${b.v?`<p class="${or<b.v?'bad':'mut'}">The ship is worth ${n0(or*100)}% of the debt. The bank requires at least ${n0(b.v*100)}%.</p>`:''}<div class="row">${k.arr?`<button class="pri" data-a="kr-g" data-v="${k.s}" ${G.cash<k.arr?'disabled':''}>Pay the overdue amount</button>`:''}<button data-a="kr-k" data-v="${k.s}" ${G.cash<krTum(k)?'disabled':''}>Repay the loan</button>${k.yap?'':`<button data-a="kr-y" data-v="${k.s}" ${G.rep<35?'disabled':''}>Restructure</button>`}</div>${k.yap?'':"<p class=\"mut\">Under a restructuring you pay only interest for two quarters, and in return the rate rises by one point. It can be done once per loan.</p>"}</div>`; };
  const tek=b=>{ const o=krTek(G,s,b,F.f), pz=G.krp?.[G.q+'-'+b.id], ac=F.d===b.id; return `<div class="krk"><div class="row sp"><b>${b.n}</b><strong>${n1(o.y*100,2)}%</strong></div>${krMail(G,s,b)?`<p class="good">The ${n1(krMail(G,s,b)*100,1)} point discount from the mail has been applied.</p>`:''}<p class="mut">${b.t}</p><dl><div><dt>Loan</dt><dd>${mln(o.amt)}</dd></div><div><dt>First instalment</dt><dd>${mln(o.tak)}</dd></div><div><dt>Term</dt><dd>${b.n2} quarters</dd></div><div><dt>Balloon in the last instalment</dt><dd>${mln(o.amt*b.b)}</dd></div></dl>
    <p class="mut">${b.v?`The ship must be worth at least ${n0(b.v*100)}% of the debt.`:"No minimum value ratio."} ${b.h>1?"The ship is seized after two missed instalments in a row.":"The ship is seized after one missed instalment."}</p>${o.no?`<p class="bad">${o.no}.</p>`:`<p>${o.kap>0?`${mln(o.kap)} goes to reduce your general loan. `:''}Arrangement fee ${mln(o.uc)}. Net change in your cash <b>${mln(o.net)}</b>.</p>`}
    ${ac?`<div class="tw"><table><tr><th>Quarter</th><th>Principal</th><th>Interest</th><th>Outstanding debt</th></tr>${krPlan(o).map(([i,p,f,a])=>`<tr><td>${i}</td><td>${mln(p)}</td><td>${mln(f)}</td><td>${mln(a)}</td></tr>`).join('')}</table></div>`:''}<div class="row"><button class="pri" data-a="kr-a" data-v="${b.id}" ${o.no?'disabled':''}>Take the loan</button><button data-a="kr-p" data-v="${b.id}" ${pz||o.no?'disabled':''}>${pz===1?"Discount granted":pz?"Discount refused":"Ask for a lower rate"}</button><button data-a="kr-d" data-v="${b.id}" aria-expanded="${ac}">Repayment plan</button></div></div>`; };
  return `<h3>Ship mortgage loans</h3>${kdSoz('sevda',M.some(k=>k.miss)?'miss':'gel',M.some(k=>k.miss)?'dusun':'iyi')}<p class="mut">You offer a single ship as security and get quotes from banks. If the instalments are not paid, the bank seizes that ship and sells it at auction.</p>${M.map(kart).join('')}
  ${!s?"<p>All your ships are mortgaged.</p>":`<h4>Get quotes</h4><div class="seg">${bos.map(x=>`<button data-a="kr-s" data-v="${x.id}" aria-pressed="${x===s}">${esc(x.name)}</button>`).join('')}</div><p>Ship value ${mln(shipValue(s,m))}, age ${n0(Math.floor(s.age))}.</p><div class="seg"><button data-a="kr-f" data-v="0" aria-pressed="${!F.f}">Floating rate</button><button data-a="kr-f" data-v="1" aria-pressed="${!!F.f}">Fixed rate</button></div><p class="mut">${F.f?"A fixed rate costs 0.6 points more today but does not change over the term.":"A floating rate goes up or down with the market every quarter."}</p><div class="krg">${KRB.map(tek).join('')}</div>`}
  <details><summary>Who gets the money when a ship is seized?</summary><p>The court sells the ship at auction. The costs of the sale are paid first. Then come maritime claims such as crew wages, salvage and collision claims. The bank’s mortgage ranks after these. That is why a bank does not lend the full value of the ship.</p></details>`; }
const KRED = {  'kr-git'(){ U.tab='co'; U.co='fin'; render(); }, 'kr-s'(v){ U.kr.s=v; render(true); }, 'kr-f'(v){ U.kr.f=+v; render(true); }, 'kr-d'(v){ U.kr.d=U.kr.d===v?null:v; render(true); },
  'kr-p'(v){ const r=krPaz(G,krB(v)); toast(r>0?"The bank cut the rate by 0.4 points":"The bank refused a discount"); save(); render(true); },
  'kr-a'(v){ const s=owned(G).filter(x=>!krOf(G,x.id)), z=s.find(x=>x.id===U.kr.s)||s[0]; if (z&&krAl(G,z,krB(v),U.kr.f)) toast(`${z.name} is mortgaged and the loan is in your cash`); save(); render(true); },
  'kr-g'(v){ if (krOde(G,v)) toast("Overdue instalment paid"); save(); render(true); }, 'kr-k'(v){ if (krOde(G,v,1)) toast("Loan repaid, mortgage lifted"); save(); render(true); }, 'kr-y'(v){ if (krYap(G,v)) toast("Loan restructured"); save(); render(true); } };
