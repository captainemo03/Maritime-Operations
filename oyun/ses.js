// Ses dünyası: önce ses/ortam-*.mp3 döngüleri çalar, inmezlerse ya da inene kadar sesler tarayıcıda üretilir. Sahnedeki hava, hız ve kameraya göre değişir.
const Ses = (() => {
  const KEY='navlun-ses', S=Scene3D; let on=true, vol=.7, A=null, M=null, LP=null, L={}, noise=null, tG=0, tC=0, tB=0, tF=0, last='', flashT=0, duck=1;
  try { const p=JSON.parse(localStorage.getItem(KEY)); if (p){ on=!!p.on; vol=p.vol??.7; } } catch(e) {}
  const keep=()=>{ try{ localStorage.setItem(KEY,JSON.stringify({on,vol})); }catch(e){} };
  const gain=(v,to)=>{ const g=A.createGain(); g.gain.value=v; g.connect(to||LP); return g; };
  const filt=(t,f,q,to)=>{ const b=A.createBiquadFilter(); b.type=t; b.frequency.value=f; b.Q.value=q; b.connect(to); return b; };
  const osc=(t,f,to)=>{ const o=A.createOscillator(); o.type=t; o.frequency.value=f; o.connect(to); return o; };
  const hiss=to=>{ const s=A.createBufferSource(); s.buffer=noise; s.loop=true; s.loopStart=Math.random()*2; s.connect(to); s.start(); return s; };
  function build(){ const C=window.AudioContext||window.webkitAudioContext; if (!C) return; try { A=new C(); } catch(e) { return; }
    const cp=A.createDynamicsCompressor(); cp.threshold.value=-16; cp.connect(A.destination); M=A.createGain(); M.gain.value=0; M.connect(cp); LP=filt('lowpass',18000,.3,M);
    noise=A.createBuffer(1,A.sampleRate*5,A.sampleRate); const d=noise.getChannelData(0); let b=0; for (let i=0;i<d.length;i++){ const w=Math.random()*2-1; b=.985*b+.12*w; d[i]=w*.35+b*.9; }
    // makine: silindir vuruşlu alçak uğultu
    L.eng=gain(0); { const f=filt('lowpass',150,.8,L.eng), am=gain(.7,f), a=osc('sawtooth',34,am), c=osc('sine',68,am), lf=osc('sine',2.1,gain(.3,am.gain)); a.start(); c.start(); lf.start(); L.o1=a; L.o2=c; L.lf=lf; }
    L.sea=gain(0); { const f=filt('lowpass',420,.4,L.sea), am=gain(.7,f); hiss(am); const l=osc('sine',.13,gain(.35,am.gain)); l.start(); L.seaF=f; }
    L.wash=gain(0); hiss(filt('bandpass',1500,.5,L.wash));
    L.wind=gain(0); L.windF=filt('bandpass',420,3.5,L.wind); hiss(L.windF);
    L.rain=gain(0); hiss(filt('highpass',2600,.5,L.rain));
    L.port=gain(0); { const f=filt('lowpass',190,.6,L.port); hiss(f); const a=osc('sawtooth',49,gain(.1,f)); a.start(); }
    L.heli=gain(0); { const f=filt('lowpass',520,.8,L.heli), am=gain(.5,f); hiss(am); const l=osc('square',11.5,gain(.5,am.gain)); l.start(); } }
  const to=(p,v,t=.5)=>p.setTargetAtTime(v,A.currentTime,t);
  // Ortam döngüleri (muzik-uretim/ortam.py): gerekince iner, bir dakika duyulmazsa bellekten çıkar. Tek kanallı döngü iki yana ayrı yerinden çalınır, böylece stereo duyulur
  const OP=18, OD={};
  const ortAl=k=>fetch(`${Anlat.yer}ortam-${k}.mp3?v=1`).then(r=>{ if (!r.ok) throw r.status; return r.arrayBuffer(); }).then(b=>A.decodeAudioData(b));
  function ort(k,v,r=1){ const o=OD[k]||(OD[k]={s:[],son:0,bek:0}), t=A.currentTime; if (v>.003) o.son=t; if (!o.g){ if (v>.003&&live()&&!o.yuk&&t>=o.bek){ o.yuk=1; ortAl(k).then(b=>{ o.g=gain(0); for (const y of [-.75,.75]){ const s=A.createBufferSource(); let u=o.g; if (A.createStereoPanner){ u=A.createStereoPanner(); u.pan.value=y; u.connect(o.g); } s.buffer=b; s.loop=true; s.loopStart=.5; s.loopEnd=.5+OP; s.connect(u); s.start(0,.5+(y>0?OP*.45:0)); o.s.push(s); } }).catch(()=>{ o.bek=A.currentTime+60; }).finally(()=>{ o.yuk=0; }); } return false; }
    to(o.g.gain,v,.8); for (const s of o.s) to(s.playbackRate,r,1); if (t-o.son>60){ for (const s of o.s) try{ s.stop(); }catch(e){} o.g.disconnect(); delete OD[k]; } return true; }
  // Tek seferlik kayıt: hazırsa çalar ve true döner, değilse indirir
  const TK={}; function tekC(k,v,r=1){ if (!live()) return false; const b=TK[k]; if (b?.duration){ const s=A.createBufferSource(); s.buffer=b; s.playbackRate.value=r; s.connect(gain(v)); s.start(); return true; } if (!b){ TK[k]=1; ortAl(k).then(x=>{ TK[k]=x; }).catch(()=>{ setTimeout(()=>{ delete TK[k]; },60000); }); } return false; }
  // kısa sesler
  function note(type,f,d,v,o={}){ if (!live()) return; const t=A.currentTime+(o.at||0), g=A.createGain(), f0=filt('lowpass',o.lp||6000,.7,g), s=osc(type,f,f0); g.connect(o.dry?M:LP); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+(o.a||.01)); g.gain.setValueAtTime(v,t+Math.max(o.a||.01,d-(o.r||.05))); g.gain.linearRampToValueAtTime(0,t+d); if (o.to) s.frequency.linearRampToValueAtTime(o.to,t+d); s.start(t); s.stop(t+d+.05); }
  const live=()=>A&&on&&A.state==='running'&&!document.hidden;
  // düdük: uzunluk ve ton geminin boyuna göre (COLREG Ek III, büyük gemi daha pes)
  function horn(d=2.2,at=0,far=1){ const l=S._.S?.L||200, f=l>=200?95:l>75?165:310; for (const [k,v] of [[1,.2],[1.5,.1],[2.01,.07]]) note('sawtooth',f*k,d,v*far,{a:.16,r:.3,lp:900*(far<1?.5:1),at}); }
  const blasts=(l,far)=>{ let t=0; for (const x of l){ const d=x==='u'?2.6:.9; horn(d,t,far); t+=d+.7; } };
  const gull=()=>{ if (tekC('marti',.04+Math.random()*.09,.88+Math.random()*.25)) return; const n=2+Math.random()*3|0, f=1300+Math.random()*500, v=.012+Math.random()*.02; for (let i=0;i<n;i++) note('triangle',f*(1+i*.02),.2,v,{at:i*.24,to:f*.62,a:.03,lp:3200}); };
  const clank=()=>{ const v=.015+Math.random()*.03, f=180+Math.random()*420; for (const k of [1,2.76,5.4]) note('triangle',f*k,.5/k,v/k,{a:.003,r:.45/k}); };
  const rev=()=>{ for (let i=0;i<4;i++) note('square',1050,.28,.006,{at:i*.6,lp:1800}); };
  const bell=()=>{ for (const k of [1,2.4,3.9]) note('sine',620*k,1.6/k,.025/k,{a:.004,r:1.5/k}); };
  const thunder=()=>{ if (!live()||tekC(Math.random()<.5?'gok1':'gok2',1.1,.9+Math.random()*.2)) return; const g=gain(0), f=filt('lowpass',240,.5,g), s=hiss(f), t=A.currentTime+.3+Math.random()*1.4; g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.9,t+.08); g.gain.exponentialRampToValueAtTime(.001,t+3.5); s.stop(t+3.6); };
  const alarm=()=>{ let t=0; for (let i=0;i<7;i++){ note('square',780,.32,.035,{at:t,lp:2400}); t+=.5; } note('square',780,1.6,.035,{at:t,lp:2400}); };
  const squelch=(d=.16)=>{ if (!live()) return; const g=A.createGain(); g.gain.value=.07; g.connect(M); const s=hiss(filt('bandpass',2100,1,g)); s.stop(A.currentTime+d); };
  const ui=ok=>ok?[660,880].forEach((f,i)=>note('sine',f,.16,.07,{at:i*.1,dry:1})):note('triangle',196,.35,.09,{dry:1});
  function set(){ if (!A) return; const c=S.ok?S.cur:S.tgt, sl=typeof sail!=='undefined'&&sail, rep=typeof rp!=='undefined'&&rp, st=document.querySelector('#app').dataset.screen==='start', act=S.ok&&(sl&&!sl.map||rep||st), w=act?(st?.35:1):0, m=S.orbit.mode, uw=m==='sualti', br=m==='kopru', X=S.X;
    to(M.gain,on&&!document.hidden&&!AraFilm.on?vol*duck:0,.15); to(LP.frequency,uw?320:br?1900:18000,.2); if (!act&&!M._q){ for (const k of ['eng','sea','wash','wind','rain','port','heli']) to(L[k].gain,0,.4); for (const k in OD) ort(k,0); return; }
    const sp=c.spd*(c.dep>.02?.7:1), wv=c.wave*(1-c.port*.7), pt=Math.max(c.port,c.dep>0?.5*(1-c.dep):0);
    const kuv=clamp((wv-1.6)/2.2,0,1), vE=w*(.05+.2*sp)*(uw?1.6:br?1.3:1), vS=w*clamp(.05+wv*.075,0,.55), vR=w*clamp((c.wind-3)*.022,0,.5), vY=w*c.rain*.13, vP=w*pt*.16;
    const kE=ort('makine',vE*1.5,.8+.22*sp), kD=ort('deniz',vS*(1-kuv)*1.5), kF=ort('dalga',vS*kuv*1.6), kR=ort('ruzgar',vR*1.1,clamp(.85+c.wind*.008,.85,1.25)), kY=ort('yagmur',vY*2.4), kP=ort('liman',vP*2.6), kS=(kuv>.02?kF:1)&&(kuv<.98?kD:1);
    to(L.eng.gain,kE?0:vE,.8); to(L.o1.frequency,28+9*sp,.8); to(L.o2.frequency,56+18*sp,.8); to(L.lf.frequency,1.3+1.4*sp,.8);
    to(L.sea.gain,kS?0:vS); to(L.seaF.frequency,300+wv*130); to(L.wash.gain,w*clamp(sp*.02+Math.max(0,wv-1.5)*.03,0,.2)*(kS?.5:1)); to(L.wind.gain,kR?0:vR); to(L.windF.frequency,280+c.wind*22+Math.sin(A.currentTime*.7)*70+Math.sin(A.currentTime*1.9)*40,.3); to(L.rain.gain,kY?0:vY); to(L.port.gain,kP?0:vP); to(L.heli.gain,w*(X.heliOn?.3:0),.8);
    if (!live()) return; const t=A.currentTime, wild=c.wave>3.5||c.rain>.4, a=c.tod*Math.PI*2-Math.PI/2, day=Math.sin(a)>-.1;
    if (day&&!wild&&(X.near>.1||pt>.3)&&t>tG){ tG=t+2+Math.random()*6; gull(); } if (pt>.4&&!st&&t>tC){ tC=t+.8+Math.random()*3.2; Math.random()<.8?clank():rev(); }
    if (X.near>.3&&pt<.2&&t>tB){ tB=t+4+Math.random()*4; bell(); } if (c.bolt>.3&&t>flashT){ flashT=t+3+Math.random()*6; thunder(); }
    // sis işareti: makine çalışırken en çok iki dakikada bir uzun düdük, oyunda daha sık
    if (sl&&c.fog>.65&&pt<.3&&t>tF){ tF=t+16; horn(3.4); }
    const key=sl?`${sl.li}/${sl.ph||''}/${sl.ev?.id||''}/${sl.res?1:0}`:''; if (key!==last){ if (sl&&sl.ph==='dep'&&!last.includes('/dep')) setTimeout(()=>horn(3),500); if (sl&&sl.ph==='arr') setTimeout(()=>horn(1),400); if (sl?.ev&&!sl.res){ if (['pirate','drone','tsunami'].includes(sl.ev.id)) alarm(); else if (sl.ev.id==='sar') radio(); } last=key; } }
  const radio=()=>{ squelch(.2); setTimeout(()=>squelch(.08),900); };
  const wakeUp=()=>{ if (!on) return; if (!A) build(); if (A?.state==='suspended') A.resume().catch(()=>{}); };
  for (const e of ['pointerdown','keydown']) addEventListener(e,wakeUp,{passive:true}); document.addEventListener('visibilitychange',()=>{ if (A){ if (document.hidden) A.suspend().catch(()=>{}); else if (on) A.resume().catch(()=>{}); } });
  setInterval(()=>{ try{ set(); }catch(e){} },150);
  // telsizde konuşan ses: cihazda İngilizce ses varsa
  const enV=()=>window.speechSynthesis?.getVoices().filter(v=>/^en/i.test(v.lang)); let rv=0;
  function talk(t,sp){ if (!on||!A) return; squelch(.18); if (sp&&Anlat.klip('telsiz',sp)){ duck=.45; const bit=()=>{ duck=1; squelch(.1); }; Anlat.cal('telsiz',sp).then(bit,()=>{ duck=1; cihaz(t); }); return; } cihaz(t); }
  function cihaz(t){ const V=enV(); if (!V?.length) return; const u=new SpeechSynthesisUtterance(t); u.voice=V[rv++%V.length]; u.lang=u.voice.lang; u.rate=.98; u.volume=Math.min(1,vol+.15); duck=.45; u.onend=u.onerror=()=>{ duck=1; squelch(.1); }; speechSynthesis.cancel(); setTimeout(()=>speechSynthesis.speak(u),220); }
  const hush=()=>{ duck=1; Anlat.sus(); try{ speechSynthesis.cancel(); }catch(e){} };
  return { get on(){ return on; }, get vol(){ return vol; }, set(v){ on=!!v; keep(); if (on) wakeUp(); else { hush(); if (A) to(M.gain,0,.05); } }, setVol(v){ vol=clamp(v,0,1); keep(); }, kis(v){ duck=v; }, get duck(){ return duck; }, get ortam(){ return Object.fromEntries(Object.keys(OD).filter(k=>OD[k].g).map(k=>[k,+OD[k].g.gain.value.toFixed(3)])); }, horn, blasts, alarm, ui, talk, hush, squelch, bell, get ctx(){ return A; }, _tick:set, get layers(){ return A?Object.fromEntries(['eng','sea','wash','wind','rain','port','heli'].map(k=>[k,+L[k].gain.value.toFixed(3)])):null; } };
})();
