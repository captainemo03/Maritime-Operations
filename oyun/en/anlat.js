// Sesli anlatım: rehber, karakterler, olaylar ve film başlıkları okunur. Cihazın kendi sesi kullanılır, her karakterin ses tonu ayrıdır.
const Anlat = (() => {
  const K='navlun-anlat', SES={ def:[1.08,1], cemal:[.62,.92], niko:[.95,1.14], ebru:[1.22,1.05], hasan:[.78,.96], fikret:[.5,.86], telsiz:[.85,1] }, kim=n=>Object.keys(KRK).find(w=>KRK[w].n===n)||(/Bahattin/.test(n)?'fikret':'def');
  const TTS=window.speechSynthesis, DIL=typeof NL!=='undefined'&&NL==='en'?'en':'tr'; let on=(()=>{ try{ return localStorage.getItem(K)!=='0'; }catch(e){ return true; } })(), son='', no=0, gor=new Set(), dok=false;
  const V=()=>TTS?.getVoices().filter(v=>v.lang.toLowerCase().startsWith(DIL))||[];
  const var_=()=>V().length>0, acik=()=>on&&Ses.on&&dok&&var_();
  const temiz=t=>String(t).replace(/<[^>]+>/g,' ').replace(/−/g,'-').replace(/\s+/g,' ').trim();
  // Uzun metin cümle cümle okunur, bazı tarayıcılar uzun okumayı yarıda keser
  function oku(t,kd='def'){ t=temiz(t); if (!t||!acik()) return Promise.resolve(false); dur(); const n=++no, L=V(), [p,r]=SES[kd]||SES.def, C=t.match(/[^.!?…]+[.!?…”]*\s*/g)||[t]; son=t;
    return new Promise(ok=>{ let i=0; const git=()=>{ if (n!==no) return ok(false); if (i>=C.length) return ok(true); const u=new SpeechSynthesisUtterance(C[i++].trim()); u.voice=L[0]; if (L.length>1&&['cemal','niko','hasan','fikret'].includes(kd)) u.voice=L.find(v=>/male|tolga|ahmet|cem|erkek|david|daniel|guy|mark/i.test(v.name)&&!/female/i.test(v.name))||L[1]; u.lang=u.voice.lang; u.pitch=p; u.rate=r; u.volume=clamp(Ses.vol+.2,.2,1); u.onend=git; u.onerror=()=>ok(false); TTS.speak(u); }; git(); }); }
  function dur(){ no++; if (son&&TTS?.speaking) TTS.cancel(); }
  // Ekranda yeni beliren karakter ve olay sözleri bir kez okunur. Rehber konuşurken sıra beklenir
  let bek=0; function bak(){ bek=0; if (!acik()||document.hidden) return; if (document.querySelector('#guide.open')) return; const gz=document.querySelector('#gz'), e=[...document.querySelectorAll('#panel .yzr,#gz .yzr,#film>div,#panel [data-oku]')].find(x=>x.offsetParent!==null&&(!gz||gz.contains(x))&&!gor.has(temiz(x.textContent))); if (!e) return; gor.add(temiz(e.textContent)); if (e.dataset.oku!=null) return void oku(e.textContent); if (e.closest('#film')) return void oku(e.textContent); oku(e.querySelector('p')?.textContent,kim(e.querySelector('b')?.textContent)).then(ok=>{ if (ok) sor(); }); }
  const sor=()=>{ if (!bek) bek=setTimeout(bak,420); };
  new MutationObserver(sor).observe(document.querySelector('#app'),{childList:true,subtree:true});
  addEventListener('pointerdown',()=>{ dok=true; },{capture:true}); addEventListener('keydown',()=>{ dok=true; },{capture:true}); addEventListener('pagehide',()=>TTS?.cancel()); document.addEventListener('visibilitychange',()=>{ if (document.hidden) dur(); });
  addEventListener('change',e=>{ if (e.target.id==='pf-an') set(e.target.checked); });
  function set(v){ on=!!v; try{ on?localStorage.removeItem(K):localStorage.setItem(K,'0'); }catch(e){} if (!on) dur(); else sor(); }
  return { oku, dur, set, var:var_, acik, get on(){ return on; }, get _son(){ return son; } };
})();
const anlRow = () => `<label><input type="checkbox" id="pf-an" ${Anlat.on?'checked':''} ${Anlat.var()?'':'disabled'}> Hear the guide and the characters</label>${Anlat.var()?'':"<p class=\"mut\">Your device has no reading voice for this language. The option opens once a voice is installed.</p>"}`;
