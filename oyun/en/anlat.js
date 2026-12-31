// Sesli anlatım: rehber, karakterler, olaylar ve film başlıkları okunur.
// Önce hazır ses kaydı aranır (ses/ klasörü, ElevenLabs ile üretilir, bkz. ses-uretim/OKU.md). Kayıt yoksa ya da inmezse cihazın kendi sesi okur.
// soz(ekrandaki, okunan): içinde ad ya da rakam geçen sözün kaydı yapılamaz. İkinci metin sabittir ve kayıtta o okunur.
const SOZM=new Map(), sozT=t=>String(t).replace(/<[^>]+>/g,' ').replace(/−/g,'-').replace(/\s+/g,' ').trim();
const soz=(t,s)=>{ if (SOZM.size>300) SOZM.clear(); SOZM.set(sozT(t),sozT(s)); return t; };
// Kaydın dosya adı dil, ses ve metinden çıkar. Metin değişirse eski kayıt kendiliğinden devre dışı kalır
const sesAd=(d,kd,t)=>{ let a=0xdeadbeef, b=0x41c6ce57; for (const c of `${d}|${kd}|${sozT(t)}`){ const k=c.codePointAt(0); a=Math.imul(a^k,2654435761); b=Math.imul(b^k,1597334677); } a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909); b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909); return (4294967296*(2097151&b)+(a>>>0)).toString(36).padStart(11,'0'); };
const FILMS={ kalkis:"All lines let go, the first voyage begins.", hasar:"The ship has been damaged.", el:"This ship is no longer in your fleet.", indir:"Your new ship is being launched." };
const Anlat = (() => {
  const K='navlun-anlat', SES={ def:[1.08,1], cemal:[.62,.92], niko:[.95,1.14], ebru:[1.22,1.05], hasan:[.78,.96], fikret:[.5,.86], nermin:[.9,.94], temel:[.7,1.06], korkut:[.6,.9], ece:[1.3,1.14], collins:[.82,.95], sevda:[1.16,.96], telsiz:[.85,1], whit:[1.05,.92], hurd:[.66,1.04], tele:[.82,1.02], telk:[1.12,1.02] }, ERK=['cemal','niko','hasan','fikret','patron','marcus','rafael','poyraz','karayel','kesis','temel','korkut','collins','tele','hurd'];
  const TTS=window.speechSynthesis, DIL=typeof NL!=='undefined'&&NL==='en'?'en':'tr'; let on=(()=>{ try{ return localStorage.getItem(K)!=='0'; }catch(e){ return true; } })(), son='', no=0, gor=new Set(), dok=false;
  const V=()=>TTS?.getVoices().filter(v=>v.lang.toLowerCase().startsWith(DIL))||[];
  // Hazır kayıtlar: internet sayfasında yanındaki klasörden, indirilen dosyada ve sınıf sunucusunda internet sayfasından gelir
  const DIZ=new Set((typeof SESDIZ==='string'?SESDIZ:'').split(' ').filter(Boolean)), YER=/\.github\.io$/.test(location.hostname)?'ses/':'https://captainemo03.github.io/Maritime-Operations/ses/', dilOf=kd=>kd==='telsiz'?'en':DIL, BUF=new Map(); let kay=null, kno=0, tel=null;
  const klip=(kd,t)=>{ const a=sesAd(dilOf(kd),kd,t); return DIZ.has(a)?a:null; };
  function getir(a){ let p=BUF.get(a); if (!p){ const C=new AbortController(), z=setTimeout(()=>C.abort(),6000); p=fetch(YER+a+'.mp3',{signal:C.signal}).then(r=>{ if (!r.ok) throw r.status; return r.arrayBuffer(); }).then(b=>Ses.ctx.decodeAudioData(b)).finally(()=>clearTimeout(z)); BUF.set(a,p); p.catch(()=>BUF.delete(a)); if (BUF.size>24) BUF.delete(BUF.keys().next().value); } return p; }
  // Kaydı çalar. Bitince true, araya başka söz girerse false döner. Dosya gelmezse hata verir
  function cal(kd,t){ const p=calis(kd,t); if (kd==='telsiz'){ const q=tel=p.catch(()=>{}).finally(()=>{ if (tel===q) tel=null; }); } return p; }
  async function calis(kd,t){ sus(); const n=kno, a=klip(kd,t); if (!a||!Ses.ctx) throw 0; const b=await getir(a); if (n!==kno) return false; const A=Ses.ctx, s=A.createBufferSource(), g=A.createGain(); s.buffer=b; g.gain.value=clamp(Ses.vol+.2,.2,1); g.connect(A.destination);
    if (kd==='telsiz'){ const h=A.createBiquadFilter(), l=A.createBiquadFilter(); h.type='highpass'; h.frequency.value=420; l.type='lowpass'; l.frequency.value=2900; s.connect(h); h.connect(l); l.connect(g); } else { s.connect(g); Ses.kis(.5); }
    return new Promise(ok=>{ kay={s,ok,kd}; s.onended=()=>{ if (kay?.s===s){ kay=null; Ses.kis(1); ok(true); } }; s.start(); }); }
  function sus(){ kno++; if (kay){ const k=kay; kay=null; try{ k.s.stop(); }catch(e){} Ses.kis(1); k.ok(false); } }
  const var_=()=>DIZ.size>0||V().length>0, acik=()=>on&&Ses.on&&dok&&var_();
  function oku(t,kd='def'){ t=sozT(t); if (!t||!acik()) return Promise.resolve(false); dur(); const n=no; son=t; const s=SOZM.get(t)||t; if (!klip(kd,s)||!Ses.ctx) return cihaz(t,kd,n); const c=()=>n===no?cal(kd,s).catch(()=>n===no?cihaz(t,kd,n):false):false; return tel?tel.then(c):c(); }
  // Cihaz sesi. Uzun metin cümle cümle okunur, bazı tarayıcılar uzun okumayı yarıda keser
  function cihaz(t,kd,n){ const L=V(), [p,r]=SES[kd]||SES.def, C=t.match(/[^.!?…]+[.!?…”]*\s*/g)||[t]; if (!L.length) return Promise.resolve(false);
    return new Promise(ok=>{ let i=0; const git=()=>{ if (n!==no) return ok(false); if (i>=C.length) return ok(true); const u=new SpeechSynthesisUtterance(C[i++].trim()); u.voice=L[0]; if (L.length>1&&ERK.includes(kd)) u.voice=L.find(v=>/male|tolga|ahmet|cem|erkek|david|daniel|guy|mark/i.test(v.name)&&!/female/i.test(v.name))||L[1]; u.lang=u.voice.lang; u.pitch=p; u.rate=r; u.volume=clamp(Ses.vol+.2,.2,1); u.onend=git; u.onerror=()=>ok(false); TTS.speak(u); }; git(); }); }
  function dur(){ no++; if (!tel) sus(); if (son&&TTS?.speaking) TTS.cancel(); }
  // Ekranda yeni beliren karakter ve olay sözleri bir kez okunur. Rehber ve telsiz konuşurken sıra beklenir
  let bek=0; function bak(){ bek=0; if (!acik()||document.hidden||typeof AraFilm!=='undefined'&&AraFilm.on) return; if (document.querySelector('#guide.open')) return; if (tel) return void tel.then(sor); const gz=document.querySelector('#gz'), e=[...document.querySelectorAll('#panel .yzr,#gz .yzr,#dv .yzr,#film>div,#panel [data-oku]')].find(x=>x.offsetParent!==null&&(!gz||gz.contains(x))&&!gor.has(sozT(x.textContent))); if (!e) return; gor.add(sozT(e.textContent)); if (e.dataset.oku!=null) return void oku([...e.children].map(x=>x.textContent).join(' ')); if (e.dataset.film) return void oku(soz(e.textContent,FILMS[e.dataset.film])); oku(e.querySelector('p')?.textContent,e.dataset.ses||'def').then(ok=>{ if (ok) sor(); }); }
  const sor=()=>{ if (!bek) bek=setTimeout(bak,420); };
  new MutationObserver(sor).observe(document.querySelector('#app'),{childList:true,subtree:true});
  addEventListener('pointerdown',()=>{ dok=true; },{capture:true}); addEventListener('keydown',()=>{ dok=true; },{capture:true}); addEventListener('pagehide',()=>TTS?.cancel()); document.addEventListener('visibilitychange',()=>{ if (document.hidden){ dur(); sus(); } });
  addEventListener('change',e=>{ if (e.target.id==='pf-an') set(e.target.checked); });
  function set(v){ on=!!v; try{ on?localStorage.removeItem(K):localStorage.setItem(K,'0'); }catch(e){} if (!on) dur(); else sor(); }
  return { yer:YER, oku, dur, sus, cal, klip, set, var:var_, acik, get on(){ return on; }, get _son(){ return son; }, get _kay(){ return kay?.kd; } };
})();
const anlRow = () => `<label><input type="checkbox" id="pf-an" ${Anlat.on?'checked':''} ${Anlat.var()?'':'disabled'}> Hear the guide and the characters</label>${Anlat.var()?'':"<p class=\"mut\">Your device has no reading voice for this language. The option opens once a voice is installed.</p>"}`;
