// Gemi hareketleri: boğaz ve kanal geçişleri, denizcilik hesapları, yanaşma modeli, yükleme dengesi.
const GEC = {
  suez:{ n:'Süveyş Kanalı', at:[32.5,30.4], spd:'8 knot', d:'Gemi konvoydaki yerini aldı. Kum setler arasında, öndeki geminin izinden ilerliyor.', f:['193 km uzunluğundadır, geçiş 11 ile 16 saat sürer.','Hız yaklaşık 8 knottur. Daha hızlı geçiş kıyıyı aşındırır ve gemiyi setlere çeker.','El Kantara’daki köprünün altında 70 metre açıklık vardır.'], q:'Dar suda hızlanan gemi neden bir kıyıya doğru çekilir?', a:'Gemi ile kıyı arasında su hızlanır, basınç düşer. Kıç kıyıya çekilir, baş karşı tarafa döner. Buna kıyı etkisi (bank effect) denir.' },
  panama:{ n:'Panama Kanalı, Gatun havuzları', at:[-79.7,9.1], spd:'2 knot', d:'Gemi havuza giriyor. Kapılar kapanınca su dolacak ve gemi bir basamak yükselecek.', f:['Gemiler üç basamakta deniz seviyesinden yaklaşık 26 metre yukarıdaki Gatun Gölü’ne çıkar.','Eski havuzlar 33,5 metre, yeni havuzlar 55 metre genişliktedir.','Havuzu doldurmak için pompa kullanılmaz. Su gölden kendi ağırlığıyla akar.'], q:'Kurak mevsimde kanal neden izin verilen draftı düşürür?', a:'Her geçiş gölden tatlı su boşaltır. Göl seviyesi düşünce gemiler daha az yükle geçmek zorunda kalır.' },
  bosfor:{ n:'İstanbul Boğazı', at:[29.07,41.1], spd:'10 knot', d:'Kılavuz kaptan köprüüstünde. Gemi akıntı ve şehir trafiği arasında dönüş yapıyor.', f:['Yaklaşık 31 km uzunluğunda, en dar yeri 700 metre kadardır.','En sert dönüş Yeniköy’dedir, yaklaşık 80 derece.','Yüzey akıntısı Karadeniz’den Marmara’ya akar, altında ters akıntı vardır.'], q:'Akıntıyı kıçtan alan gemi neden daha zor döner?', a:'Dümen, üzerinden akan suyla çalışır. Akıntı kıçtan gelince yere göre hız artar ama dümene gelen su artmaz, dönüş için daha çok mesafe gerekir.' },
};
const HUBS = [['Singapur',103.8,1.2],['Cebelitarık',-5.4,36.1],['Füceyre',56.5,25.3],['Las Palmas',-15.4,28.1],['Malta',14.6,35.9]];
const SAH = {
  dem:{ n:'Demirleme', d:'Rıhtım dolu, gemi demir sahasında sıra bekliyor. Demir, su derinliğinin birkaç katı zincirle atılır. Gemiyi tutan asıl kuvvet, dibe serilen zincirin ağırlığıdır.' },
  bunk:{ n:'Yakıt ikmali', d:'Yakıt barcı borda bordaya bağlandı. Hortum manifolda takılır, tank ölçümü yapılır ve mühürlü numune alınır.' },
};
// rotadaki geçişler: [{k,t,n}], t = bacak üzerindeki konum
function passages(pts, days){
  const o=[], near=(x,y)=>{ let m=99,t=0,la0=0,dl=0; for(let i=0;i<=500;i++){ const [lo,la]=along(pts,i/500), d=Math.hypot(((lo-x+540)%360+360)%360-180,la-y); if(d<m){ m=d; t=i/500; } } const a=along(pts,Math.max(0,t-.02)), b=along(pts,Math.min(1,t+.02)); return {m,t,dl:b[1]-a[1],dx:b[0]-a[0]}; };
  for(const k in GEC){ const z=near(...GEC[k].at); if(z.m<.9&&z.t>.02&&z.t<.98) o.push({k,t:z.t,s:k==='panama'?1:z.dl<0?1:-1}); }
  if(days>9){ const h=HUBS.map(([n,x,y])=>({n,...near(x,y)})).filter(z=>z.m<1.3&&z.t>.06&&z.t<.94&&!o.some(q=>Math.abs(q.t-z.t)<.05))[0]; if(h) o.push({k:'bunk',t:h.t,n:h.n}); }
  return o.sort((a,b)=>a.t-b.t);
}

/* ---------- Denizde davranış ---------- */
const COURSE=[['Baştan',180],['Baş omuzluktan',145],['Bordadan',90],['Kıç omuzluktan',35]], PACE=[['Yavaş',.55],['Normal',1]];
function seaKeep(cls, H, ci, pi){
  const d=SHIPS[cls], mu=COURSE[ci][1]*Math.PI/180, V=d.kn?d.kn*.514*PACE[pi][1]:6.7*PACE[pi][1];
  const Tr=.8*d.beam/Math.sqrt(Math.max(1,d.beam*.09)), Tw=4*Math.sqrt(H), w=6.2832/Tw, we=Math.abs(w-w*w*V/9.81*Math.cos(mu)), r=we*Tr/6.2832;
  const amp=Math.min(3.2,1/Math.sqrt((1-r*r)**2+(.3*r)**2)), roll=Math.min(35,H*(ci===2?3.4:ci===3?1.5:1.7)*Math.abs(Math.sin(mu))*amp+(ci===3?H*.5:0)+.6);
  const pitch=H*.8*Math.abs(Math.cos(mu))*Math.sqrt(180/d.loa)*(ci===3?.6:1), slam=Math.max(0,pitch*PACE[pi][1]*(ci===0?1:.62)/6);
  return { roll, pitch, slam, Tr, k:clamp(.5+roll/26+slam*.45,.6,1.6), d:pi?0:.15, wdir:Math.PI-mu };
}

/* ---------- Yükleme dengesi ---------- */
const PLANS=[['den','Dengeli sıra','Ambarlar üç turda, ortadan ve uçlardan sırayla dolar. Yükleyici daha çok yer değiştirir.',0],['bas','Baştan kıça tek geçiş','Yükleyici az hareket eder, 0,3 gün kazandırır. Gövde orta kısımdan zorlanır.',-.3],['isk','Önce iskele, sonra sancak','Yükleyici dönmeden çalışır, 0,3 gün kazandırır. Gemi yana yatar.',-.3]];
const holdN = cls => clamp(SHIPS[cls].holds||6,2,9);
// f: 0..1 toplam doluluk. Dönen: ambar dolulukları, iskele-sancak farkı, trim, yatma, eğilme oranı
function loadState(cls, plan, f){
  const d=SHIPS[cls], n=holdN(cls), F=Array(n).fill(0), H=Array(n).fill(0); let act=0;
  if(plan==='den'){ const ord=[n>>1]; for(let i=0;ord.length<n;i++) for(const j of [i,n-1-i]) if(!ord.includes(j)&&ord.length<n) ord.push(j); let q=f*n*3; for(let p=0;p<3;p++) for(const i of ord){ const x=clamp(q,0,1); if(x>0&&x<1) act=i; F[i]+=x/3; q-=x; } }
  else if(plan==='bas'){ let q=f*n; for(let i=n-1;i>=0;i--){ const x=clamp(q,0,1); if(x>0&&x<1) act=i; F[i]=x; q-=x; } }
  else { let q=f*n*2; for(const p of [0,1]) for(let i=0;i<n;i++){ const x=clamp(q,0,1); if(x>0&&x<1) act=i; F[i]+=x/2; H[i]+=p?-x:x; q-=x; } }
  // kiriş: yük eksi eksenel doğrusal kaldırma kuvveti
  const m=F.reduce((a,b)=>a+b,0)/n, xs=F.map((_,i)=>(i+.5)/n-.5), s=F.reduce((a,v,i)=>a+(v-m)*xs[i],0)/xs.reduce((a,x)=>a+x*x,0);
  let Q=0,M=0,B=0; F.forEach((v,i)=>{ const q=(v-m-s*xs[i])/n; for(let k=0;k<6;k++){ Q+=q/6; M+=Q/(n*6); B=Math.max(B,Math.abs(M)); } });
  const heel=H.reduce((a,b)=>a+b,0)/n;
  return { F, act, trim:-s*1.15*Math.min(1,d.loa/200), list:heel*7.2, bend:.2+B*54*d.loa/220, gm:d.beam*(.16-.07*f) };
}

/* ---------- Yanaşma ---------- */
// x: rıhtım boyunca (hedef 0), z: rıhtım hattına uzaklık, psi: rıhtımla açı (+ sancak), u ileri, v yana, r dönüş
const ENG=[['Yarım geri',-2],['Ağır geri',-1],['Dur',0],['Ağır ileri',1],['Yarım ileri',2]];
function manNew(cls, seed){ const d=SHIPS[cls], r=rng(seed||'m','manevra'); return { cls, L:d.loa, B:d.beam, x:-d.loa*1.25, z:d.beam/2+70, psi:-.07, u:2.1, v:0, r:0, eng:0, rud:0, bow:0, st:0, wind:(r()*2-1)*.0026, t:0, imp:0, tr:[], rx:12 }; }
const manGap = m => m.z-m.B/2*Math.cos(m.psi)-m.L/2*Math.abs(Math.sin(m.psi));
function manStep(m, dt){
  for(let n=Math.max(1,Math.ceil(dt/.1)),h=dt/n;n--;){
    const T=[-.011,-.0055,0,.0055,.011][m.eng+2]*Math.sqrt(180/m.L), tug=.0052*(180/m.L), c=Math.cos(m.psi), s=Math.sin(m.psi);
    m.u+=h*(T-.0011*m.u*Math.abs(m.u)-.0016*m.u); m.v+=h*((-m.bow-m.st)*tug+m.wind*c-.02*m.v);
    const wash=Math.max(0,m.eng)*.35+Math.max(0,m.u); m.r+=h*((m.rud/35*wash*.00042*Math.sign(m.u||1)+(m.st-m.bow)*.00016+(m.eng<0?.00003*-m.eng:0))*(180/m.L)-.022*m.r);
    m.x+=h*(m.u*c-m.v*s); m.z+=h*(m.u*s+m.v*c); m.psi=clamp(m.psi+h*m.r,-1.2,1.2); m.t+=h;
    if(manGap(m)<0){ const vz=-(m.u*s+m.v*c)+Math.abs(m.r)*m.L/2; m.imp=Math.max(m.imp,vz); m.z-=manGap(m); m.v=Math.max(0,m.v)*.1; if(m.u*s<0) m.v+=-m.u*s/Math.max(.3,c)*.98; m.r-=m.psi*.004; m.r*=.75; m.u*=.985; }
  }
  if(!m.tr.length||m.t-m.lt>6){ m.lt=m.t; if(m.tr.length<240) m.tr.push([Math.round(m.x),Math.round(m.z),Math.round(m.psi*100)]); }
  const g=manGap(m); if(g<1.5&&Math.abs(m.x)<30&&Math.abs(m.u)<.18&&Math.abs(m.v)<.12&&Math.abs(m.psi)<.05) m.end=m.imp<.16?'soft':m.imp<.36?'ok':'hard';
  else if(m.x>m.L*1.1||m.z>m.L*1.8||m.x<-m.L*2.2||m.t>2400||m.imp>1.6) m.end='fail';
  return m.end;
}
const MANR={ soft:['Yumuşak yanaşma','Gemi usturmaçalara dokundu, iz bile kalmadı. Az römorkör süresi kullanıldı.'], ok:['Emniyetli yanaşma','Temas kabul edilebilir sınırda kaldı.'], hard:['Sert yanaşma','Usturmaça ve bordada hasar var. Onarımı şirket ödüyor.'], fail:['Kılavuz kaptan devraldı','Manevra emniyet sınırını aştı. Ek römorkör çağrıldı ve gemi yeniden yanaştırıldı.'] };
function manCost(cls,m){ const k=Math.sqrt(SHIPS[cls].dwt/60000)||1, K=clamp(k,.5,2.2); return Math.round((m.end==='soft'?-9e3:m.end==='ok'?-3e3:m.end==='hard'?55e3+Math.min(3,(m.imp-.36)/.2)*60e3:14e3)*K); }
