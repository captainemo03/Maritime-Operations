// Müzik: ses/muzik-*.mp3 (özgün besteler, muzik-uretim/muzik.py). Ekrana ve denizdeki havaya göre parça seçer.
// Parça bütün olarak iner, tek bir ses öğesinden akar ve belleğe açılmaz: telefonda iki dakikalık açılmış ses 45 MB tutardı.
const Muzik = (() => {
  const K='navlun-muzik', L={ ana:['ana','deniz'], masa:['masa','ana','gece'], deniz:['deniz','ana'], gece:['gece','deniz'], liman:['liman'], firtina:['firtina'] }, SV='?v=1';
  let vol=.5, el=null, g=null, src=null, simdi='', yer='', sira={}, bas=0, bosta=0, no=0, aday='', adT=0, hal='dur', url='';
  try{ const v=localStorage.getItem(K); if (v!=null&&isFinite(v)) vol=clamp(+v,0,1); }catch(e){}
  const acik=()=>vol>0&&Ses.on&&Ses.vol>0, now=()=>performance.now()/1000;
  // Safari ses öğesini yalnız dokunuşla başlatır: ilk dokunuşta sessiz bir kayıt çalınır, öğe sonra serbesttir
  const SUS=(()=>{ const n=400, b=new Uint8Array(44+n), d=new DataView(b.buffer), y=(o,s)=>[...s].forEach((c,i)=>b[o+i]=c.charCodeAt(0)); y(0,'RIFF'); d.setUint32(4,36+n,true); y(8,'WAVEfmt '); d.setUint32(16,16,true); d.setUint16(20,1,true); d.setUint16(22,1,true); d.setUint32(24,8000,true); d.setUint32(28,8000,true); d.setUint16(32,1,true); d.setUint16(34,8,true); y(36,'data'); d.setUint32(40,n,true); b.fill(128,44); return b; })();
  let izin=false; function dokun(){ if (izin||!acik()||!Ses.ctx) return; if (!el){ try{ if (navigator.audioSession) navigator.audioSession.type='ambient'; }catch(e){} // kendi müziğini dinleyen oyuncunun müziği kesilmez, sessiz anahtarı geçerlidir
      el=new Audio(); el.addEventListener('ended',()=>{ if (hal==='cal'){ hal='dur'; bosta=now()+12+Math.random()*18; } }); try{ src=Ses.ctx.createMediaElementSource(el); g=Ses.ctx.createGain(); g.gain.value=0; src.connect(g); g.connect(Ses.ctx.destination); }catch(e){ g=null; } url=URL.createObjectURL(new Blob([SUS],{type:'audio/wav'})); el.src=url; }
    el.play().then(()=>{ izin=true; },()=>{}); }
  for (const e of ['pointerup','click','keydown']) addEventListener(e,dokun,{passive:true});
  const ses=(v,t)=>{ if (g) g.gain.setTargetAtTime(v,Ses.ctx.currentTime,t); else if (el) el.volume=clamp(v,0,1); };
  function sahne(){ const d=document.querySelector('#app').dataset.screen, sl=typeof sail!=='undefined'&&sail; if (d==='start') return document.querySelector('#sf')||!G?'ana':'masa'; if (!sl||sl.map) return 'masa';
    if (sl.ev&&!sl.res&&['pirate','drone','tsunami'].includes(sl.ev.id)||typeof dr!=='undefined'&&dr&&!dr.end) return 'firtina'; const S=Scene3D, c=S.ok?S.cur:S.tgt; if (!c) return 'deniz'; if (c.wave>3.6||c.wind>19) return 'firtina'; if (Math.max(c.port,c.dep>0?.5*(1-c.dep):0)>.35) return 'liman'; return Math.sin(c.tod*Math.PI*2-Math.PI/2)<-.12?'gece':'deniz'; }
  async function cal(y){ const n=++no, D=L[y], i=(sira[y]??-1)+1, ad=D[i%D.length]; sira[y]=i; hal='yuk'; yer=y;
    try{ const r=await fetch(`${Anlat.yer}muzik-${ad}.mp3${SV}`); if (!r.ok) throw r.status; const b=await r.arrayBuffer(); if (n!==no) return; const eski=url; url=URL.createObjectURL(new Blob([b],{type:'audio/mpeg'})); el.src=url; if (eski) URL.revokeObjectURL(eski); ses(0,.01); if (document.hidden||!acik()||AraFilm.on){ hal='bek'; return; } await el.play(); if (n!==no) return; simdi=ad; hal='cal'; bas=now(); }
    catch(e){ if (n===no){ hal='dur'; bosta=now()+60; } } }
  function kes(){ const n=++no; hal='son'; ses(0,.7); setTimeout(()=>{ if (n!==no) return; el.pause(); hal='dur'; simdi=''; bosta=0; },2600); }
  // Sahne birkaç saniye sürerse parça değişir. Fırtına hemen, öbürleri parça en az 25 saniye çaldıktan sonra
  function adim(){ if (!el||!izin) return; if (!acik()||document.hidden||AraFilm.on){ if (!el.paused){ ses(0,.05); el.pause(); } if (hal==='cal') hal='bek'; return; }
    if (hal==='bek'){ hal='cal'; bas=now(); el.play().catch(()=>{ hal='dur'; bosta=0; izin=false; }); }
    const y=sahne(), t=now(); if (y!==aday){ aday=y; adT=t; } const oturdu=t-adT>(y==='firtina'?1.5:4);
    if (hal==='cal'){ ses(vol*Ses.vol*(Ses.duck<1?.35:1)*(yer==='masa'?.75:1),.9); if (y!==yer&&oturdu&&(y==='firtina'||t-bas>25)) kes(); }
    else if (hal==='dur'&&(oturdu||!simdi)&&t>=(y==='firtina'?0:bosta)) cal(y); }
  setInterval(()=>{ try{ adim(); }catch(e){} },400); document.addEventListener('visibilitychange',()=>{ try{ adim(); }catch(e){} });
  function setVol(v){ vol=clamp(v,0,1); try{ localStorage.setItem(K,vol); }catch(e){} dokun(); adim(); }
  addEventListener('input',e=>{ if (e.target.id==='pf-mz') setVol(+e.target.value/100); });
  return { get vol(){ return vol; }, get acik(){ return acik(); }, get simdi(){ return hal==='cal'?simdi:''; }, get hal(){ return hal; }, setVol, sahne, get _el(){ return el; }, get _g(){ return g?.gain.value; } };
})();
const mzRow = () => `<label>Müzik düzeyi<input type="range" id="pf-mz" min="0" max="100" step="5" value="${Math.round(Muzik.vol*100)}"></label>`, mzBtn = () => `<button class="lnk mzb" data-a="mz" aria-pressed="${Muzik.acik}">${Muzik.acik?'Müziği kapat':'Müziği aç'}</button>`;
const MZA = { mz(){ if (Muzik.acik) Muzik.setVol(0); else { if (!Ses.on) Ses.set(1); if (!Ses.vol) Ses.setVol(.7); Muzik.setVol(Muzik.vol||.5); } document.querySelectorAll('.mzb').forEach(b=>{ b.outerHTML=mzBtn(); }); } };
