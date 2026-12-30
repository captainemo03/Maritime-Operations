// Uygulamada oyundan önce çalışır: silinmiş kaydı geri koyar, dosya ve yazdırma işlerini iOS'a verir.
(()=>{ const yolla=o=>{ try{ webkit.messageHandlers.navlun.postMessage(o); return true; }catch(e){ return false; } }, ISR='navlun-uyg';
  try{ if (!localStorage.getItem(ISR)){ const y=window.NAVLUN_YEDEK; if (y) for (const k in y) localStorage.setItem(k,y[k]); localStorage.setItem(ISR,'1'); } }catch(e){}
  let son=''; const yedekle=()=>{ try{ const o={}; for (let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); if (k.startsWith('navlun')&&k!==ISR) o[k]=localStorage.getItem(k); } const s=JSON.stringify(o); if (s!==son&&yolla({is:'yedek',veri:s})) son=s; }catch(e){} };
  addEventListener('pagehide',yedekle); document.addEventListener('visibilitychange',()=>{ if (document.hidden) yedekle(); }); setInterval(yedekle,20000);
  const b64=b=>new Promise((a,r)=>{ const f=new FileReader(); f.onload=()=>a(String(f.result).split(',')[1]||''); f.onerror=()=>r(f.error); f.readAsDataURL(b); });
  // Oyunun dosya kaydetme arayüzü. Oda veritabanı yoktur, use('db') boş döner
  window.claude={ use:async n=>n==='downloads'?{ save:async({filename,data})=>{ if (!yolla({is:'dosya',ad:filename,veri:await b64(data)})) throw new Error('kayıt yok'); } }:null };
  window.print=()=>{ yolla({is:'yazdir'}); };
})();
