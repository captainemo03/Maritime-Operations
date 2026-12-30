// Telefon ve tablet: sahne ile panel arasında sürüklenen tutamak. Dikeyde boyu, yatayda eni ayarlar. Dokununca üç hazır boy arasında geçer.
// Sahnenin payı ekrana göre değişir: sefer izlerken büyür, karar sorulunca ve hesap ekranlarında küçülür. Oyuncu sürüklerse seferde ve sefer dışında ayrı ayrı hatırlanır.
const DK = [{ k:'navlun-boy', c:'--st', p:[22,38,68], a:14, b:78, h:{izle:57,karar:35,ops:32,is:25} }, { k:'navlun-en', c:'--sy', p:[34,50,66], a:28, b:70, h:{izle:60,karar:46,ops:44,is:38} }], dkK=[{},{}], dkQ=matchMedia('(max-height:600px) and (min-width:540px) and (orientation:landscape)');
const dkY = () => dkQ.matches?1:0; // 1 yatay
const dkHal = () => { if (typeof sail==='undefined'||!sail) return typeof U!=='undefined'&&U.tab==='ops'&&U.step==='fleet'?'ops':'is'; return sail.ev||sail.vhf||sail.fs||['doc','man'].includes(sail.ph)||miniOn()||document.querySelector('#panel [data-a=trf]')?'karar':'izle'; };
const dkG = h => h==='izle'?'s':'p', dkOku = (y=dkY(),h=dkHal()) => { const v=dkK[y][dkG(h)]; return v==null?DK[y].h[h]:h==='karar'?Math.min(v,DK[y].h.karar):v; };
const tut=document.createElement('button'); tut.id='tut'; tut.type='button'; tut.setAttribute('role','separator'); document.getElementById('stage').after(tut);
let dkSon=''; function dkKur(){ const h=dkHal(), v=DK.map((D,y)=>dkOku(y,h)), k=h+v; if (k===dkSon) return; dkSon=k; app.dataset.hal=h; DK.forEach((D,y)=>app.style.setProperty(D.c,v[y].toFixed(1)+'%')); dkEt(); }
function dkBoy(v,kay,y=dkY()){ const D=DK[y], g=dkG(dkHal()); dkK[y][g]=clamp(v,D.a,D.b); if (kay) try{ localStorage.setItem(D.k+(g==='s'?'-s':''),String(Math.round(dkK[y][g]))); }catch(e){} app.style.setProperty(D.c,dkK[y][g].toFixed(1)+'%'); dkSon=''; dkEt(); }
function dkEt(){ const y=dkY(), D=DK[y]; tut.setAttribute('aria-orientation',y?'vertical':'horizontal'); tut.setAttribute('aria-valuenow',Math.round(dkOku())); tut.setAttribute('aria-valuemin',D.a); tut.setAttribute('aria-valuemax',D.b); tut.setAttribute('aria-label',y?"Width of the 3D view":"Height of the 3D view"); }
DK.forEach((D,y)=>{ for (const g of ['p','s']){ let v=0; try{ v=+localStorage.getItem(D.k+(g==='s'?'-s':'')); }catch(e){} if (v>=D.a&&v<=D.b) dkK[y][g]=v; } }); dkQ.addEventListener('change',()=>{ dkSon=''; dkKur(); });
new MutationObserver(dkKur).observe(document.getElementById('panel'),{childList:true}); dkKur();
// Telefonda kamera düğmeleri tek düğmede toplanır, seçince kapanır
document.getElementById('hud').addEventListener('click',e=>{ const h=e.currentTarget; if (e.target.closest('.kamb')) h.classList.toggle('kac'); else if (e.target.closest('.cams button')) h.classList.remove('kac'); });
{ let b0=null, oy=0; const main=app.querySelector('main'), yer=e=>dkY()?e.clientX:e.clientY;
  tut.addEventListener('pointerdown',e=>{ b0=yer(e); oy=0; tut.setPointerCapture(e.pointerId); });
  tut.addEventListener('pointermove',e=>{ if (b0==null) return; if (Math.abs(yer(e)-b0)>5) oy=1; if (oy){ const r=main.getBoundingClientRect(); dkBoy(dkY()?(e.clientX-r.left)/r.width*100:(e.clientY-r.top)/r.height*100); } });
  tut.addEventListener('pointerup',()=>{ if (b0!=null&&oy) dkBoy(dkOku(),1); b0=null; }); tut.addEventListener('pointercancel',()=>{ b0=null; });
  tut.addEventListener('click',()=>{ if (oy){ oy=0; return; } const y=dkY(), P=DK[y].p; dkBoy(P.find(x=>x>dkOku()+3)??P[0],1); });
  tut.addEventListener('keydown',e=>{ const d={ArrowUp:-6,ArrowDown:6,ArrowLeft:-6,ArrowRight:6}[e.key]; if (d){ e.preventDefault(); dkBoy(dkOku()+d,1); } }); }
// Tam ekran: tarayıcı çubuklarını gizler, destekleyen telefonda ekranı yatay tutar. iPhone tarayıcısı izin vermez, orada düğme görünmez.
const tamVar = () => !!document.fullscreenEnabled&&matchMedia('(pointer:coarse)').matches;
async function tamEkran(){ try{ if (document.fullscreenElement) return await document.exitFullscreen(); await document.documentElement.requestFullscreen({ navigationUI:'hide' }); await screen.orientation?.lock?.('landscape').catch(()=>{}); }catch(e){ toast("This browser does not allow full screen"); } }
document.addEventListener('fullscreenchange',()=>{ if (G&&app.dataset.screen==='game') header(); });
