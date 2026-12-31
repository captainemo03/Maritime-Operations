// Hikâyenin ara videoları: ../oyun/video/*.mp4 (video-uretim/ ile çekilir). Yazılar videoda değil buradadır, böylece iki dilde aynı dosya kullanılır.
// Sıradaki video önceden iner ve saklanır, internetsiz de oynar. İnmezse ya da açılmazsa hikâye beklemeden sürer.
const ARS='2', ARK='navlun-ara'; // bir video değişince ARS artırılır
// n başlık, b kaçıncı bölüme girerken, f hangi sonda. y: [başlangıç, bitiş, konuşan ya da '', yüz, söz]
const ARF = {
  acilis:{ n:'Babanın mirası', b:0, y:[[.6,3.7,'','','Babanızdan geriye bir seyir defteri, bir anahtar ve eski bir koster kaldı.'],[3.9,6.9,'','','Bir de babanızın en yakın dostu, üvey amcanız Kaptan Turan.'],[7.1,11.2,'','','MV Yadigâr rıhtımda sizi bekliyor.'],[11.8,15.8,'cemal','iyi','Hoş geldiniz patron. Pasa bakmayın, onun altında da pas var.'],[16.6,21.4,'cemal','notr','Makine çalışıyor, çay demlendi. Rotayı siz söyleyin.']] },
  ikinci:{ n:'İki duman', b:5, y:[[.6,4.4,'','','Ufukta artık iki duman var ve ikisi de sizin.'],[5,9.5,'temel','iyi','İki makine birden çalışayi. Bu ses müziktur uşağum!']] },
  masa:{ n:'Korkut Bey’in masası', b:8, y:[[.6,4.4,'','','Limanın öbür ucunda, ışığı hiç sönmeyen bir masa var.'],[5,10,'korkut','iyi','Hoş geldiniz. Tespihin sesini duyduğunuz sürece rahat olun.']] },
  senet:{ n:'Eski senet', b:10, y:[[.6,5,'','','Tek kosterle başladınız. Şimdi arkanızda bir filo var.'],[5.6,9.4,'cemal','iyi','Babanız bunu görse kimseye belli etmez, gider makine dairesinde ağlardı.'],[11,16.4,'korkut','iyi','Tebrik ederim. Yalnız şu imza size tanıdık geldi mi?']] },
  savas:{ n:'Fiyat savaşı', b:11, y:[[.5,3.8,'','','Korkut Bey artık her yükte sizden ucuz.'],[4.4,9.2,'korkut','kizgin','Yoldan çekilin! Ucuz navlun geçiyor.'],[9.8,13.2,'cemal','dusun','Bırakın geçsin. Önden giden, dalgayı da önce yer.']] },
  hesap:{ n:'Babanın mektubu', b:12, y:[[.8,6.2,'','','“Korkut’la aynı ranzada başladık. O üstte yatardı, herkese yukarıdan bakması ondandır.”'],[6.9,11.2,'','','Otuz yıl önce aynı gemide iki genç miçoydular.'],[11.9,16.5,'cemal','uzgun','Şimdi gemileri demirde, masası boş. Son sözü siz söyleyeceksiniz.']] },
  dev:{ n:'Son: Masanın başı', f:'dev', y:[[.6,4.4,'','','MV Racon bu akşam limana son kez Korkut Bey için girdi.'],[5,10,'korkut','uzgun','Masadan kalkıyorum. Tespihi de bu sefer cebime koymuyorum.'],[10.8,15.6,'cemal','iyi','Filo büyüdü patron. Düdük sırasını ben yaparım, orası tartışılmaz.']] },
  ort:{ n:'Son: İki imza', f:'ort', y:[[.6,4.2,'','','Otuz yıl gecikmiş bir imza.'],[4.9,10.6,'korkut','iyi','Siz önce imzalayın. Elim heyecandan titriyor, kimseye söylemeyin.'],[11.6,16.4,'cemal','iyi','Yan yana gidiyoruz, yarışmıyoruz. Ama biz öndeyiz.']] },
  bag:{ n:'Son: Babanın rotası', f:'bag', y:[[.6,5,'','','Defter yine aynı masada. Yeni sayfaları artık siz yazıyorsunuz.'],[6,11,'cemal','iyi','Babanız burada olsa şimdi susardı. Ben de susuyorum.'],[12.4,16,'','','Rota sizin.']] },
};
const AraFilm = (() => {
  const app=document.getElementById('app'), HZ={}, bol=!!document.querySelector('script[src$="arafilm.js"]'), uyg=location.protocol==='navlun:'; let f=null;
  // Dosyaların yeri: ayrı dosyalı sürümde ve iPhone uygulamasında yanındaki klasör, tek dosyalık sayfada site
  const YOL=bol?'video/':/\.github\.io$/.test(location.hostname)?'oyun/video/':'https://captainemo03.github.io/Maritime-Operations/oyun/video/', adr=k=>`${YOL}${k}.mp4?v=${ARS}`;
  const gor=()=>{ try{ return JSON.parse(localStorage.getItem(ARK))||[]; }catch(e){ return []; } }, gordu=k=>{ try{ localStorage.setItem(ARK,JSON.stringify([...new Set([...gor(),k])])); }catch(e){} };
  // Videoyu indirir ve saklar. Bellekte tek video tutulur
  async function indir(k){ let c=null; try{ c=await caches.open('ara-film'); const r=await c.match(adr(k)); if (r) return await r.blob(); }catch(e){ c=null; }
    const r=await fetch(adr(k)); if (!r.ok) throw r.status; const b=new Blob([await r.arrayBuffer()],{type:'video/mp4'}); try{ if (c){ for (const q of await c.keys()) if (!q.url.endsWith('v='+ARS)) await c.delete(q); await c.put(adr(k),new Response(b,{headers:{'content-type':'video/mp4'}})); } }catch(e){} return b; }
  function hazirla(k){ if (!k||HZ[k]||!Film.acik()||navigator.connection?.saveData) return; for (const x in HZ) if (x!==f?.k){ HZ[x].url&&URL.revokeObjectURL(HZ[x].url); delete HZ[x]; } const h=HZ[k]={}; h.p=indir(k).then(b=>{ if (HZ[k]===h) h.url=URL.createObjectURL(b); }).catch(()=>{ if (HZ[k]===h) delete HZ[k]; }); }
  const sakin=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
  // zorla: listeden açılınca ayara bakılmaz. son her durumda bir kez çağrılır
  function oyna(k,son,zorla){ if (f||!ARF[k]||!zorla&&(!Film.acik()||sakin()||document.hidden)){ son?.(); return false; }
    const F=ARF[k], e=document.createElement('div'), od=document.activeElement; e.id='arf'; e.setAttribute('role','dialog'); e.setAttribute('aria-modal','true'); e.setAttribute('aria-label',F.n);
    e.innerHTML=`<div class="arv"><video playsinline webkit-playsinline disablepictureinpicture preload="auto"></video><i class="arb"></i></div><div class="ary" aria-live="polite"></div><div class="art"><button type="button" data-a="ar-d" aria-pressed="false">Duraklat</button><button type="button" data-a="ar-x">Geç</button></div>`;
    document.body.append(e); app.inert=true; e.addEventListener('click',o=>{ const b=o.target.closest('[data-a]'); if (b) ARA[b.dataset.a](b.dataset.v); }); const v=e.querySelector('video'), y=e.querySelector('.ary'); f={k,son,e,v,y,i:-1,od,t0:performance.now(),dur:0}; v.muted=!(Ses.on&&Ses.vol>0); v.volume=clamp(Ses.vol+.2,0,1); Anlat.dur(); 
    v.onended=bitir; v.onplaying=()=>{ e.classList.add('var'); f&&(f.bas=1); }; v.onerror=()=>{ if (f?.v===v&&v.src&&!f.bek) bitir(); }; v.onclick=duraklat;
    // Oynatma dokunuşla aynı anda istenir, yoksa Safari sesi keser. İnmiş video varsa o, yoksa doğrudan adres kullanılır
    const h=HZ[k]; if (h?.url){ v.src=h.url; cal(); } else if (uyg||bol&&location.protocol==='file:'){ f.bek=uyg?1:0; if (uyg){ hazirlaZ(k).then(u=>{ if (f?.v!==v) return; f.bek=0; if (!u) return bitir(); v.src=u; cal(); }); } else { v.src=adr(k).split('?')[0]; cal(); } } else { v.src=adr(k); cal(); }
    e.querySelector('[data-a="ar-x"]').focus({preventScroll:true}); f.sa=setInterval(adim,100); return true; }
  const hazirlaZ=async k=>{ try{ return URL.createObjectURL(await indir(k)); }catch(e){ return ''; } };
  function cal(){ const q=f; q.v.play().catch(e=>{ if (f!==q||q.dur||e?.name!=='NotAllowedError') return; q.v.muted=true; q.v.play().catch(()=>{ if (f===q) dugme(1); }); }); }
  const dugme=d=>{ f.dur=d; const b=f.e.querySelector('[data-a="ar-d"]'); b.textContent=d?'Sürdür':'Duraklat'; b.setAttribute('aria-pressed',!!d); f.e.classList.toggle('dr',!!d); };
  function duraklat(){ if (!f) return; if (f.v.paused){ dugme(0); cal(); } else { dugme(1); f.v.pause(); } }
  function adim(){ const q=f, t=q.v.currentTime, L=ARF[q.k].y; if (!q.bas&&!q.dur&&performance.now()-q.t0>12000) return bitir(); if (document.hidden){ if (!q.v.paused){ q.giz=1; q.v.pause(); } return; } if (q.giz){ q.giz=0; if (!q.dur) cal(); }
    const i=L.findIndex(x=>t>=x[0]&&t<x[1]); if (i===q.i) return; q.i=i; const s=L[i]; q.y.innerHTML=!s?'':s[2]?`<div class="ark"><span>${YUZ.svg(s[2],s[3],{talk:1})}</span><p><b>${KRK[s[2]].n}</b>${s[4]}</p></div>`:`<p class="ann">${s[4]}</p>`; }
  function bitir(){ const q=f; if (!q) return; f=null; clearInterval(q.sa); if (q.bas) gordu(q.k); q.v.onerror=q.v.onended=null; q.v.pause(); const u=q.v.src; q.v.removeAttribute('src'); q.v.load(); if (u.startsWith('blob:')&&HZ[q.k]?.url!==u) URL.revokeObjectURL(u); app.inert=false; q.e.classList.add('git'); setTimeout(()=>q.e.remove(),sakin()?0:420); q.od?.isConnected&&q.od.focus({preventScroll:true}); q.son?.(); }
  addEventListener('keydown',e=>{ if (!f) return; if (e.key==='Escape'){ e.preventDefault(); e.stopPropagation(); bitir(); } else if (e.key==='Tab'){ const B=[...f.e.querySelectorAll('button')], i=B.indexOf(document.activeElement); e.preventDefault(); B[(i+(e.shiftKey?B.length-1:1))%B.length].focus(); } },true);
  // Video oynarken 3D sahne çizilmez, telefon iki işi birden yapmaz
  for (const k of ['draw','yerGolge']){ const c0=X3[k]; if (c0) X3[k]=(...a)=>f?undefined:c0(...a); }
  const bolum=b=>Object.keys(ARF).find(k=>ARF[k].b===b), son=s=>Object.keys(ARF).find(k=>ARF[k].f===s);
  // Hikâyede sıradaki videoyu indirir: şimdiki bölümden sonraki ilk video, son kararda seçilen son
  function sirada(){ const h=typeof G!=='undefined'&&G?.hk; if (!h||h.son) return; const k=h.b>=12?h.f&&son(h.f):Object.keys(ARF).find(k=>ARF[k].b>h.b); if (k) setTimeout(()=>hazirla(k),4000); }
  // Bölüme girerken ya da hikâye bitince oynar, sonra oyun çizilir
  function hikaye(G,son2){ const h=G.hk, k=h.son?son(h.f):bolum(h.b); if (!k||k==='ikinci'&&G.ships.length<2){ son2(); return sirada(); } oyna(k,()=>{ son2(); sirada(); }); }
  // İzlenmiş ya da hikâyede geçilmiş videolar yeniden izlenebilir
  function liste(g){ const L=gor(), h=g?.hk, A=Object.keys(ARF).filter(k=>L.includes(k)||h&&(ARF[k].b!=null?h.son||h.b>=ARF[k].b:h.son&&h.f===ARF[k].f)); return A.length?`<h3>Ara videolar</h3><div class="arl">${A.map(k=>`<button type="button" data-a="ar-o" data-v="${k}">${ARF[k].n}</button>`).join('')}</div>`:''; }
  return { oyna, bitir, duraklat, hikaye, hazirla, sirada, liste, adr, get on(){ return !!f; }, get _f(){ return f; }, get _hz(){ return HZ; } };
})();
const ARA={ 'ar-x'(){ AraFilm.bitir(); }, 'ar-d'(){ AraFilm.duraklat(); }, 'ar-o'(k){ AraFilm.oyna(k,null,1); } };
