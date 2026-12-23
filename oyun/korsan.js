// Kaçırılan gemi: kale, donanma operasyonu, fidye pazarlığı ve K&R sigortası.
const KRP = 14e3, KRD = 1e5; // sefer başına prim ve muafiyet
const HJ_WAIT = 3;           // bir pazarlık turunun oyundaki günü
// Singapur çevresinde olay silahlı soygundur, gemi kaçırma Somali açıkları ve Gine Körfezi'nde yaşanır.
const hijZone = pos => { const la=pos[1], lo=wrap(pos[0]); return box(la,lo,-1,6,98,106)?null:box(la,lo,-4,7,-6,11)?'gine':'somali'; };
function hijStart(G,v,ev,oi,o){
  const z=hijZone(ev.pos||along(ev.leg==='bal'?v.pts.b:v.pts.l,ev.t)), r=rng(G.seed,v.cg.id,'hij'), k=clamp(Math.sqrt(scale(v.cls)),.7,1.9); if (!z) return null;
  const ask=Math.round(4.6e6*k*(.85+r()*.35)/5e4)*5e4;
  return { z, leg:ev.leg, cit:r()<[.9,.55,.12][oi]?1:0, day:0, n:0, ask, ask0:ask, floor:ask*(.34+r()*.17), crew:100, off:[], c:{fid:0,muz:0,tes:0,tam:0,mur:0,ins:0}, st:'bord', kr:v.opt.kr?1:0, log:[] };
}
// tatbikat: gemi korsan bölgesine doğru yolda, saldırı ve kaçırma kesin
function hijDrill(G){ for (const s of G.ships) for (const c of cargoesFor(G,s)){ if (fits(s,c)) continue; const o={...defOpt(s),sec:0,kr:0}; if (calc(s,c,c.open,o,mk(G)).blocked) continue;
    const P=calc(s,c,c.open,o,mk(G)).l.pts, E=EVENTS.find(e=>e.id==='pirate'); let t=0; for (let i=3;i<60&&!t;i++){ const p=along(P,i/60); if (E.at(p[1],wrap(p[0]))&&hijZone(p)==='somali') t=i/60; } if (!t) continue;
    startVoyage(G,s,c,c.open,o); const v=G.active; Object.assign(v,{remark:false,bl:'clean',pd:1,drill:1,strike:false,events:[{id:'pirate',leg:'lad',t,pos:along(P,t)}]}); return v; } return null; }
const hijCost = h => Object.values(h.c).reduce((a,b)=>a+b,0);
// donanma operasyonunun başarı ihtimali
const navyP = (h,k) => clamp((h.cit?.88:.42)+(k==='kus'?.1:0)+(h.z==='gine'?-.12:0)-(h.st==='paz'?.06:0),.2,.95);
const NAVD = {bas:2,kus:5};
function hijDo(G,a,x){
  const v=G.active, h=v?.hij; if (!h||h.end) return null; const s=G.ships.find(q=>q.id===v.ship), r=rng(G.seed,v.cg.id,'hj',h.n++), say=t=>{ h.msg=t; h.log.push([Math.round(h.day),t]); };
  if (a==='bas'||a==='kus'){ h.day+=NAVD[a]; const p=navyP(h,a);
    if (r()<p){ h.c.tam+=9e4*scale(v.cls)*(a==='bas'?1.2:.8); h.how=h.cit?'kale':'ope'; h.hurt=!h.cit&&r()<(a==='bas'?.45:.15)?1:0; if (h.hurt) h.c.mur+=12e4; say(a==='bas'?'Özel timler gece gemiye indi, korsanlar silah bıraktı.':'Savaş gemisi ve helikopter gemiyi kuşattı, korsanlar teslim oldu.'); return hijEnd(G,v,s); }
    h.fail=(h.fail||0)+1; h.crew=Math.max(10,h.crew-22); h.c.mur+=9e4; h.ask=Math.round(Math.min(h.ask0*1.35,h.ask*1.25)/5e4)*5e4; h.floor*=1.12;
    if (h.cit){ h.cit=0; say('Operasyon geri çekildi. Korsanlar kalenin kapısını kırdı, mürettebat artık rehin.'); } else say('Operasyon geri çekildi. İki denizci yaralandı, korsanlar fidyeyi yükseltti.'); h.st='paz'; return h; }
  if (a==='gor'){ h.st='paz'; h.cit=0; h.day+=1; say(`Korsanlar ${usd2(h.ask)} istiyor. Pazarlık uydu telefonuyla yürüyecek.`); return h; }
  if (a==='kanit'&&!h.kanit){ h.kanit=1; h.c.muz+=15e3; h.crew=Math.min(100,h.crew+14); say('Kaptanla konuştunuz, herkes hayatta. Ailelere haber verildi.'); return h; }
  if (a==='teklif'&&h.st==='paz'){ x=clamp(+x||0,0,h.ask); h.day+=HJ_WAIT; h.c.muz+=HJ_WAIT*7e3; h.crew=Math.max(5,h.crew-7); h.floor*=.965; const last=h.off[h.off.length-1]||0; h.off.push(x);
    if (x>=h.floor){ const naive=x>h.ask0*.75&&r()<.5; if (naive&&!h.trap){ h.trap=1; h.ask=Math.round(x*1.15/5e4)*5e4; h.floor=Math.max(h.floor,x*.95); say('Hemen yüksek teklif verdiniz. Korsanlar daha fazlasını koparacaklarını düşündü ve anlaşmadan caydı.'); return h; }
      h.c.fid=x; h.c.tes=18e4; h.c.tam+=5e4*scale(v.cls); h.how='fid'; if (!h.kanit&&r()<.25){ h.c.mur+=11e4; h.hurt=1; } h.day+=2; say('Para paraşütle denize bırakıldı. Korsanlar saydı ve gemiden ayrıldı.'); return hijEnd(G,v,s); }
    const q=x/h.floor, sm=last&&x>last&&(x-last)<h.ask0*.06; h.ask=Math.round(Math.max(h.floor*1.12,h.ask-(h.ask-h.floor)*(q<.45?.06:sm?.34:.24))/5e4)*5e4; if (q<.45) h.crew=Math.max(5,h.crew-6);
    say(q<.45?'Teklife güldüler ve telefonu kapattılar. Gemide hava gerildi.':q<.72?'Teklifi az buldular ama konuşmaya devam ediyorlar.':sm?'Artışınız küçüldü. Paranızın bittiğine inanmaya başladılar, anlaşma yakın.':'Çok yakınsınız. Sözcünün sesi yumuşadı.');
    if (h.off.length>=9){ h.floor=Math.min(h.floor,x*1.02); } return h; }
  return null;
}
const usd2 = x => '$'+Math.round(x).toLocaleString('tr-TR');
function hijEnd(G,v,s){ const h=v.hij, A=v.A, res=v.log[v.log.length-1]; h.end=1;
  h.c.mur+=(100-h.crew)*1500+3e4; if (h.kr){ const cov=h.c.fid+h.c.muz+h.c.tes+h.c.mur; h.c.ins=-Math.max(0,cov-KRD); } for (const k in h.c) h.c[k]=Math.round(h.c[k]); h.tot=hijCost(h); h.day=Math.round(h.day);
  A.cost+=h.tot; A[h.leg==='bal'?'xBal':'xLad']+=h.day; v.cond+=3; v.rep-=h.how==='fid'?4:h.how==='ope'?3:1; if (h.hurt||h.how!=='kale') v.inc+=1;
  if (s){ s.mor=clamp((s.mor??70)-(100-h.crew)*.22-(h.how==='kale'?3:9),0,100); s.yor=clamp((s.yor??25)+12,0,100); }
  if (res){ res.d+=h.day; res.cost+=h.tot; res.hij=h.how; } if (!v.opt.sec) addErr(G,'guven',h.tot+h.day*v.est.tce,`${v.ship} korsan bölgesinden tedbirsiz geçti ve kaçırıldı`); G.hijN=(G.hijN||0)+1; return h; }
function hijAuto(G){ let i=0; const h=G.active?.hij; if (!h||h.end) return; if (h.cit) hijDo(G,'kus'); if (!h.end&&h.st!=='paz') hijDo(G,'gor'); if (!h.end) hijDo(G,'kanit'); let x=h.ask0*.24; while (!h.end&&i++<20){ hijDo(G,'teklif',x); x+=h.ask0*(.09/(1+i*.25))+(i>7?h.ask0*.08:0); } }

/* ---------- Ekran ---------- */
const HJN = {fid:'Fidye',muz:'Müzakereci ve hukuk',tes:'Paranın teslimi',tam:'Hasar onarımı',mur:'Mürettebat tazminatı ve bakım',ins:'K&R sigortası ödedi'};
const HOWN = {kale:'Mürettebat kalede beklerken donanma gemiyi geri aldı.',ope:'Donanma rehineleri kurtardı.',fid:'Fidye ödendi, gemi serbest.'};
const hijRows = h => Object.entries(h.c).filter(([,x])=>x).map(([k,x])=>`<tr><td>${HJN[k]}</td><td class="${x<0?'good':''}">${usd(x)}</td></tr>`).join('');
function hijView(){ const v=sail.v, h=v.hij, loss=h.day*v.est.tce;
  const tab=`<h3>Olayın maliyeti</h3><table>${hijRows(h)}<tr><td>Kaybedilen gelir, ${n0(h.day)} gün</td><td>${usd(loss)}</td></tr><tr class="t"><td>Toplam</td><td>${usd(hijCost(h)+loss)}</td></tr></table>`;
  if (h.end) return `<h2>Gemi kurtuldu</h2><p>${HOWN[h.how]} ${h.msg}</p><div class="hero"><div><span>Esaret</span><div class="big">${n0(h.day)} gün</div></div><div><span>Ödenen fidye</span><div class="big">${h.c.fid?mln(h.c.fid):'Yok'}</div></div><div><span>Mürettebat</span><div class="big">${h.hurt?'Yaralı':'Sağ'}</div></div></div>${tab}
    <p class="mut">${h.kr?`K&R poliçeniz ${usd(KRD)} muafiyetin üstündeki fidye, müzakere, teslim ve mürettebat giderini ödedi. Gelir kaybını ödemez.`:'K&R sigortanız olsaydı fidye, müzakereci ve teslim giderinin büyük bölümünü sigorta öderdi.'}</p>
    <div class="note"><b>Neden önemli?</b><br>Mart 2024’te Somali açıklarında kaçırılan Ruen’i Hint donanması geri aldı, 35 korsan teslim oldu ve 17 denizci sağ kurtuldu. Aynı ay kaçırılan Abdullah ise korsanlara göre 5 milyon dolar fidyeyle bırakıldı. Gerçekte pazarlık haftalar, bazen aylar sürer. Oyunda süreler kısaltıldı.</div><button class="pri" data-a="hj-go" style="width:100%">Sefere devam et</button>`;
  const nav=k=>`<button class="opt" data-a="hj" data-v="${k}">${k==='bas'?'Donanmadan gece baskını iste':'Donanma kuşatsın, teslim çağrısı yapsın'}<small>${NAVD[k]} gün, başarı ihtimali ${pct(navyP(h,k))}${h.cit?'':k==='bas'?'. Rehineler yaralanabilir':'. Rehineler için daha güvenli'}</small></button>`;
  if (h.st==='bord') return `<h2>Gemi kaçırıldı</h2><p>${h.cit?'Korsanlar köprüüstünde. Mürettebat makineyi durdurdu ve kaleye (citadel) kilitlendi, telsizle konuşabiliyorlar.':'Korsanlar köprüüstünde ve mürettebat kaleye yetişemedi. Yirmi iki denizci rehin.'} Şirketin kriz masası sizi bekliyor.</p>
    <div class="hero"><div><span>Mürettebat</span><div class="big">${h.cit?'Kalede':'Rehin'}</div></div><div><span>Günlük gelir kaybı</span><div class="big">${usd(v.est.tce)}</div></div><div><span>K&R sigortası</span><div class="big">${h.kr?'Var':'Yok'}</div></div></div>
    <h3>Ne yapacaksınız?</h3>${nav('bas')}${nav('kus')}<button class="opt" data-a="hj" data-v="gor">${h.cit?'Kaleden çıksınlar, pazarlığa başla':'Müzakereci tut, fidye pazarlığına başla'}<small>${h.cit?'Mürettebat rehin düşer. Donanma varken önerilmez.':'Pahalı ve uzun sürer ama mürettebat için en öngörülebilir yol.'}</small></button>
    <p class="mut">Donanma, bütün mürettebat kaledeyken gemiye çok daha rahat çıkar. Rehine varsa her baskın can riski taşır.</p>`;
  const lo=h.off[h.off.length-1]||0, st=5e4, mn=lo||st*2, d=U.hj!=null?clamp(U.hj,mn,h.ask):clamp(Math.round((lo?lo+h.ask0*.06:h.ask0*.2)/st)*st,mn,h.ask);
  return `<h2>Fidye pazarlığı</h2><p class="note" aria-live="polite">${h.msg}</p><div class="hero"><div><span>İstenen</span><div class="big">${mln(h.ask)}</div></div><div><span>Geçen süre</span><div class="big">${n0(h.day)} gün</div></div><div><span>Mürettebatın durumu</span><div class="big ${h.crew<50?'bad':''}">${h.crew>75?'İyi':h.crew>50?'Yorgun':h.crew>28?'Kötü':'Çok kötü'}</div></div></div>
    <label>Teklifiniz <b id="hjv">${usd(d)}</b><input type="range" id="hjo" min="${mn}" max="${h.ask}" step="${st}" value="${d}"></label>
    <button class="pri" data-a="hj" data-v="teklif" style="width:100%">Teklifi ilet, ${HJ_WAIT} gün geçer</button>
    ${h.off.length?`<p class="mut">Önceki teklifler: ${h.off.map(x=>mln(x)).join(', ')}.</p>`:'<p class="mut">İpucu: Düşük başlayın ve artışları her turda küçültün. Hemen yüksek teklif vermek iştahı açar.</p>'}
    ${h.kanit?'':`<button class="opt" data-a="hj" data-v="kanit">Yaşam kanıtı iste, ailelere haber ver<small>Süre almaz, ${usd(15e3)}. Moral yükselir, para verilmeden önce herkesin sağ olduğu bilinir.</small></button>`}${nav('bas')}${nav('kus')}${tab}`; }
// sahne: gemi kıyıda demirli, botlar çevresinde; operasyonda savaş gemisi ve helikopter
function hijScene(op){ if (!Scene3D.ok) return; if (sail) sail.tod=op==='bas'?.97:.42; Scene3D.tgt.spd=0; X3.near=.95; X3.hush=true; X3.navy?.(!!op); Scene3D.weather({wave:.5,wind:3,cloud:.3,fx:op&&sail?.v.hij?.end?null:'skiff'}); if (op){ Scene3D.cam('dis'); Scene3D.orbit.ta=1; Scene3D.orbit.tr=380; } }
const KR = { hj(v){ if (sail?.hb) return; const h=sail?.v.hij; if (!h||h.end) return; const sl=$('#hjo'); const go=()=>{ sail.hb=0; hijDo(G,v,sl?+sl.value:0); U.hj=null; save(); if (v==='gor') hijScene(); if (h.end) hijScene(['bas','kus'].includes(v)?v:null); if (h.end&&h.how==='fid') Scene3D.weather({wave:.6,wind:3,cloud:.3}); render(true); hudSail(); panel.scrollTop=0; };
    if ((v==='bas'||v==='kus')&&Scene3D.ok){ const a=sail; a.hb=1; hijScene(v); panel.querySelectorAll('button').forEach(b=>b.disabled=true); toast('Savaş gemisi ve helikopter yola çıktı'); setTimeout(()=>{ if (sail===a) go(); },5200); } else go(); },
  'hj-go'(){ X3.navy?.(false); X3.hush=false; sail.v.hijS=1; delete sail.tod; save(); ACT['ev-go'](); Scene3D.weather(calmSea('hij')); } };
