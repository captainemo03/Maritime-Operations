// Telefon ve tablet: sahne ile panel arasında sürüklenen tutamak. Dikeyde boyu, yatayda eni ayarlar. Dokununca üç hazır boy arasında geçer.
const DK = [{ k:'navlun-boy', c:'--st', p:[22,38,68], a:14, b:78 }, { k:'navlun-en', c:'--sy', p:[34,50,66], a:28, b:70 }], dkV=[38,50], dkQ=matchMedia('(max-height:600px) and (min-width:540px) and (orientation:landscape)');
const dkY = () => dkQ.matches?1:0; // 1 yatay
const tut=document.createElement('button'); tut.id='tut'; tut.type='button'; tut.setAttribute('role','separator'); document.getElementById('stage').after(tut);
function dkBoy(v,kay,y=dkY()){ const D=DK[y]; dkV[y]=clamp(v,D.a,D.b); app.style.setProperty(D.c,dkV[y].toFixed(1)+'%'); if (kay) try{ localStorage.setItem(D.k,String(Math.round(dkV[y]))); }catch(e){} dkEt(); }
function dkEt(){ const y=dkY(), D=DK[y]; tut.setAttribute('aria-orientation',y?'vertical':'horizontal'); tut.setAttribute('aria-valuenow',Math.round(dkV[y])); tut.setAttribute('aria-valuemin',D.a); tut.setAttribute('aria-valuemax',D.b); tut.setAttribute('aria-label',y?"Width of the 3D view":"Height of the 3D view"); }
DK.forEach((D,y)=>{ let v=0; try{ v=+localStorage.getItem(D.k); }catch(e){} dkBoy(v>=D.a&&v<=D.b?v:dkV[y],0,y); }); dkQ.addEventListener('change',dkEt);
{ let b0=null, oy=0; const main=app.querySelector('main'), yer=e=>dkY()?e.clientX:e.clientY;
  tut.addEventListener('pointerdown',e=>{ b0=yer(e); oy=0; tut.setPointerCapture(e.pointerId); });
  tut.addEventListener('pointermove',e=>{ if (b0==null) return; if (Math.abs(yer(e)-b0)>5) oy=1; if (oy){ const r=main.getBoundingClientRect(); dkBoy(dkY()?(e.clientX-r.left)/r.width*100:(e.clientY-r.top)/r.height*100); } });
  tut.addEventListener('pointerup',()=>{ if (b0!=null&&oy) dkBoy(dkV[dkY()],1); b0=null; }); tut.addEventListener('pointercancel',()=>{ b0=null; });
  tut.addEventListener('click',()=>{ if (oy){ oy=0; return; } const y=dkY(), P=DK[y].p; dkBoy(P.find(x=>x>dkV[y]+3)??P[0],1); });
  tut.addEventListener('keydown',e=>{ const d={ArrowUp:-6,ArrowDown:6,ArrowLeft:-6,ArrowRight:6}[e.key]; if (d){ e.preventDefault(); dkBoy(dkV[dkY()]+d,1); } }); }
// Tam ekran: tarayıcı çubuklarını gizler, destekleyen telefonda ekranı yatay tutar. iPhone tarayıcısı izin vermez, orada düğme görünmez.
const tamVar = () => !!document.fullscreenEnabled&&matchMedia('(pointer:coarse)').matches;
async function tamEkran(){ try{ if (document.fullscreenElement) return await document.exitFullscreen(); await document.documentElement.requestFullscreen({ navigationUI:'hide' }); await screen.orientation?.lock?.('landscape').catch(()=>{}); }catch(e){ toast("This browser does not allow full screen"); } }
document.addEventListener('fullscreenchange',()=>{ if (G&&app.dataset.screen==='game') header(); });
