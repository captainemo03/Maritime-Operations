// Hikâyenin ara videoları: ../oyun/video/*.mp4 (video-uretim/ ile çekilir). Yazılar videoda değil buradadır, böylece iki dilde aynı dosya kullanılır.
// Sıradaki video önceden iner ve saklanır, internetsiz de oynar. İnmezse ya da açılmazsa hikâye beklemeden sürer.
const ARS='2', ARK='navlun-ara'; // bir video değişince ARS artırılır
// n başlık, b kaçıncı bölüme girerken, f hangi sonda. y: [başlangıç, bitiş, konuşan ya da '', yüz, söz]
const ARF = {
  acilis:{ n:"Father's legacy", b:0, y:[[.6,3.7,'','',"Your father left behind a logbook, a key and one old coaster."],[3.9,6.9,'','',"And your step-uncle Captain Turan, his closest friend."],[7.1,11.2,'','',"MV Yadigâr is waiting for you at the quay."],[11.8,15.8,'cemal','iyi',"Welcome aboard, boss. Ignore the rust. There is only more rust under it."],[16.6,21.4,'cemal','notr',"The engine is running and the tea is ready. You give the course."]] },
  ikinci:{ n:"Two plumes of smoke", b:5, y:[[.6,4.4,'','',"There are two plumes of smoke on the horizon now, and both are yours."],[5,9.5,'temel','iyi',"Twa engines running at once! That’s music, laddie!"]] },
  masa:{ n:"Mr Korkut’s table", b:8, y:[[.6,4.4,'','',"At the far end of the harbour there is a table where the light never goes out."],[5,10,'korkut','iyi',"Welcome. As long as you can hear these beads clicking, you can relax."]] },
  senet:{ n:"The old note", b:10, y:[[.6,5,'','',"You started with a single coaster. Now there is a fleet behind you."],[5.6,9.4,'cemal','iyi',"If your father had seen this, he would have told no one and gone to cry in the engine room."],[11,16.4,'korkut','iyi',"Congratulations. Now, does this signature look familiar to you?"]] },
  savas:{ n:"The price war", b:11, y:[[.5,3.8,'','',"Mr Korkut now undercuts you on every cargo."],[4.4,9.2,'korkut','kizgin',"Out of the way! Cheap freight coming through."],[9.8,13.2,'cemal','dusun',"Let him pass. The one in front gets hit by the waves first."]] },
  hesap:{ n:"Your father’s letter", b:12, y:[[.8,6.2,'','',"“Korkut and I started out in the same bunk bed. He had the top one, which is why he looks down on everyone.”"],[6.9,11.2,'','',"Thirty years ago they were two young deckhands on the same ship."],[11.9,16.5,'cemal','uzgun',"Now his ships lie at anchor and his table is empty. The last word is yours."]] },
  dev:{ n:"Ending: Head of the table", f:'dev', y:[[.6,4.4,'','',"This evening MV Racon came into port for Mr Korkut one last time."],[5,10,'korkut','uzgun',"I am leaving the table. And this time the beads are not going back in my pocket."],[10.8,15.6,'cemal','iyi',"The fleet has grown, boss. I decide who sounds the horn first, and that is not up for debate."]] },
  ort:{ n:"Ending: Two signatures", f:'ort', y:[[.6,4.2,'','',"A signature thirty years overdue."],[4.9,10.6,'korkut','iyi',"You sign first. My hand is shaking with excitement. Tell no one."],[11.6,16.4,'cemal','iyi',"We are sailing side by side, not racing. But we are ahead."]] },
  bag:{ n:"Ending: Father's course", f:'bag', y:[[.6,5,'','',"The logbook is on the same table. From now on you write the new pages."],[6,11,'cemal','iyi',"If your father were here, he would say nothing now. So I am saying nothing too."],[12.4,16,'','',"The course is yours."]] },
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
    e.innerHTML=`<div class="arv"><video playsinline webkit-playsinline disablepictureinpicture preload="auto"></video><i class="arb"></i></div><div class="ary" aria-live="polite"></div><div class="art"><button type="button" data-a="ar-d" aria-pressed="false">Pause</button><button type="button" data-a="ar-x">Skip</button></div>`;
    document.body.append(e); app.inert=true; e.addEventListener('click',o=>{ const b=o.target.closest('[data-a]'); if (b) ARA[b.dataset.a](b.dataset.v); }); const v=e.querySelector('video'), y=e.querySelector('.ary'); f={k,son,e,v,y,i:-1,od,t0:performance.now(),dur:0}; v.muted=!(Ses.on&&Ses.vol>0); v.volume=clamp(Ses.vol+.2,0,1); Anlat.dur(); 
    v.onended=bitir; v.onplaying=()=>{ e.classList.add('var'); f&&(f.bas=1); }; v.onerror=()=>{ if (f?.v===v&&v.src&&!f.bek) bitir(); }; v.onclick=duraklat;
    // Oynatma dokunuşla aynı anda istenir, yoksa Safari sesi keser. İnmiş video varsa o, yoksa doğrudan adres kullanılır
    const h=HZ[k]; if (h?.url){ v.src=h.url; cal(); } else if (uyg||bol&&location.protocol==='file:'){ f.bek=uyg?1:0; if (uyg){ hazirlaZ(k).then(u=>{ if (f?.v!==v) return; f.bek=0; if (!u) return bitir(); v.src=u; cal(); }); } else { v.src=adr(k).split('?')[0]; cal(); } } else { v.src=adr(k); cal(); }
    e.querySelector('[data-a="ar-x"]').focus({preventScroll:true}); f.sa=setInterval(adim,100); return true; }
  const hazirlaZ=async k=>{ try{ return URL.createObjectURL(await indir(k)); }catch(e){ return ''; } };
  function cal(){ const q=f; q.v.play().catch(e=>{ if (f!==q||q.dur||e?.name!=='NotAllowedError') return; q.v.muted=true; q.v.play().catch(()=>{ if (f===q) dugme(1); }); }); }
  const dugme=d=>{ f.dur=d; const b=f.e.querySelector('[data-a="ar-d"]'); b.textContent=d?"Resume":"Pause"; b.setAttribute('aria-pressed',!!d); f.e.classList.toggle('dr',!!d); };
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
  function hikaye(G,son2){ const h=G.hk, k=h.son?son(h.f):bolum(h.b); if (!k||k==="second"&&G.ships.length<2){ son2(); return sirada(); } oyna(k,()=>{ son2(); sirada(); }); }
  // İzlenmiş ya da hikâyede geçilmiş videolar yeniden izlenebilir
  function liste(g){ const L=gor(), h=g?.hk, A=Object.keys(ARF).filter(k=>L.includes(k)||h&&(ARF[k].b!=null?h.son||h.b>=ARF[k].b:h.son&&h.f===ARF[k].f)); return A.length?`<h3>Story videos</h3><div class="arl">${A.map(k=>`<button type="button" data-a="ar-o" data-v="${k}">${ARF[k].n}</button>`).join('')}</div>`:''; }
  return { oyna, bitir, duraklat, hikaye, hazirla, sirada, liste, adr, get on(){ return !!f; }, get _f(){ return f; }, get _hz(){ return HZ; } };
})();
const ARA={ 'ar-x'(){ AraFilm.bitir(); }, 'ar-d'(){ AraFilm.duraklat(); }, 'ar-o'(k){ AraFilm.oyna(k,null,1); } };
