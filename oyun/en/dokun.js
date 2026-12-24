// Telefon ve tablet: sahne ile panel arasında sürüklenen tutamak. Dokununca üç hazır boy arasında geçer.
const DKT = [22,38,68], dkK='navlun-boy'; let dkB=null;
const tut=document.createElement('button'); tut.id='tut'; tut.type='button'; tut.setAttribute('role','separator'); tut.setAttribute('aria-orientation','horizontal'); document.getElementById('stage').after(tut);
function dkBoy(v,kay){ dkB=clamp(v,14,78); app.style.setProperty('--st',dkB.toFixed(1)+'%'); tut.setAttribute('aria-valuenow',Math.round(dkB)); tut.setAttribute('aria-valuemin',14); tut.setAttribute('aria-valuemax',78); tut.setAttribute('aria-label',"Height of the 3D view"); if (kay) try{ localStorage.setItem(dkK,String(Math.round(dkB))); }catch(e){} }
try{ const v=+localStorage.getItem(dkK); dkBoy(v>=14&&v<=78?v:38); }catch(e){ dkBoy(38); }
{ let y0=null, oy=0; const main=app.querySelector('main');
  tut.addEventListener('pointerdown',e=>{ y0=e.clientY; oy=0; tut.setPointerCapture(e.pointerId); });
  tut.addEventListener('pointermove',e=>{ if (y0==null) return; if (Math.abs(e.clientY-y0)>5) oy=1; if (oy){ const r=main.getBoundingClientRect(); dkBoy((e.clientY-r.top)/r.height*100); } });
  tut.addEventListener('pointerup',()=>{ if (y0!=null&&oy) dkBoy(dkB,1); y0=null; }); tut.addEventListener('pointercancel',()=>{ y0=null; });
  tut.addEventListener('click',()=>{ if (oy){ oy=0; return; } dkBoy(DKT.find(x=>x>dkB+3)??DKT[0],1); });
  tut.addEventListener('keydown',e=>{ const d={ArrowUp:-6,ArrowDown:6}[e.key]; if (d){ e.preventDefault(); dkBoy(dkB+d,1); } }); }
