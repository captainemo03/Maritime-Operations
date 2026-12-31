// Dünya limanları: açık veriden gelen üç bin liman, bu limanlara deniz yolu hesabı, yakın yükler ve broker'a liman sorma.
const DNK = 'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE NO IS'.split(' '); // AB ve AEA: ETS uygulanır
const dnUlke = (()=>{ const M=typeof NL==='string'&&NL==='en'?{}:{US:'ABD',AE:'BAE',SA:'S. Arabistan',KR:'G. Kore',KP:'K. Kore',GB:"United Kingdom"}; M.AN='Curaçao, Bonaire'; return c=>{ if (M[c]) return M[c]; let n=c; try{ n=new Intl.DisplayNames([typeof NL==='string'?NL:'tr'],{type:'region'}).of(c)||c; }catch(e){} return M[c]=n; }; })();
const DN64 = (()=>{ const o={}; [...'0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_'].forEach((c,i)=>o[c]=i); return (s,i)=>o[s[i]]*4096+o[s[i+1]]*64+o[s[i+2]]; })();
const DNL = DWP.split(';').map(x=>{ let [id,name,k,d,b]=x.split('|'); if (typeof NL==='string'&&NL==='en') name=DWT[id]||name; const cc=id.slice(0,2), t=b.includes('t'), g=b.includes('g'), dr=d/10;
  const p={ id,name,lon:DN64(k,0)/100-190,lat:DN64(k,3)/100-90,dn:1,nd:DN64(k,6),kod:cc,eu:DNK.includes(cc)?1:0,draft:dr,rate:dr>=15?1.2:dr>=12?1:dr>=9.5?.8:.65,da:Math.round(dr>=15?80:dr>=12?66:dr>=9.5?52:38),basin:DWB[DN64('00'+b[0],0)],term:t,gol:g };
  Object.defineProperty(p,'cc',{get:()=>dnUlke(cc),enumerable:true}); return PORT[id]=p; });
for (const p of PORTS) p.nd=DWA[p.id];

/* ---------- Deniz yolu ağı ---------- */
const dnMil = (a,b,c,d) => { const r=Math.PI/180, x=Math.sin((d-b)*r/2)**2+Math.cos(b*r)*Math.cos(d*r)*Math.sin((c-a)*r/2)**2; return 6880.13*Math.asin(Math.min(1,Math.sqrt(x))); };
let dnG=null;
function dnAg(){ if (dnG) return dnG; const n=DWN.length/6, X=new Float64Array(n), Y=new Float64Array(n), A=Array.from({length:n},()=>[]);
  for (let i=0;i<n;i++){ X[i]=DN64(DWN,i*6)/100-190; Y[i]=DN64(DWN,i*6+3)/100-90; }
  const ek=(i,j,f)=>{ const w=f===16?0:dnMil(X[i],Y[i],X[j],Y[j]); A[i].push(j,w,f&15); A[j].push(i,w,f&15); };
  for (let i=0;i<DWE.length;i+=6) ek(DN64(DWE,i),DN64(DWE,i+3),0); for (const [i,j,f] of DWF) ek(i,j,f); return dnG={n,X,Y,A,g:new Float64Array(n),p:new Int32Array(n),s:new Int32Array(n),t:0}; }
// A*: yas ile verilen geçişler (1 Süveyş, 2 Panama) kapalı sayılır
function dnYol(a,b,yas){ const {X,Y,A,g,p,s,n}=dnAg(), t=dnG.t+=2, H=[], ek=(f,i)=>{ let k=H.length; H.push([f,i]); while(k){ const u=k-1>>1; if (H[u][0]<=f) break; H[k]=H[u]; k=u; } H[k]=[f,i]; }, al=()=>{ const r=H[0], z=H.pop(); if (H.length){ let k=0; for(;;){ let c=2*k+1; if (c>=H.length) break; if (c+1<H.length&&H[c+1][0]<H[c][0]) c++; if (H[c][0]>=z[0]) break; H[k]=H[c]; k=c; } H[k]=z; } return r; };
  const h=i=>dnMil(X[i],Y[i],X[b],Y[b]); g[a]=0; p[a]=-1; s[a]=t; ek(h(a),a);
  while(H.length){ const i=al()[1]; if (s[i]===t+1) continue; s[i]=t+1; if (i===b){ const L=[]; for (let k=b;k>=0;k=p[k]) L.push(k); return L.reverse(); } const E=A[i];
    for (let k=0;k<E.length;k+=3){ const j=E[k]; if (E[k+2]&yas||s[j]===t+1) continue; const d=g[i]+E[k+1]; if (s[j]!==t||d<g[j]-1e-9){ g[j]=d; p[j]=i; s[j]=t; ek(d+h(j),j); } } }
  return null; }
// kükürt sınırı uygulanan denizler (gen4.py ile aynı kural)
const DNEC=[[24,-76.5],[30,-77],[34,-72.5],[37,-71],[40,-67],[43,-61],[46,-55],[50,-50],[55,-52]], DNEP=[[30,-121],[34,-125],[38,-128],[44,-129],[48,-131],[52,-137]], dnBas=(T,la)=>{ let v=T[0][1]; for (const [a,x] of T) if (a<=la) v=x; return v; };
function dnEca(la,lo){ if (la>=30&&la<=46&&lo>=-5.5&&lo<=36.5&&!(la>40.05&&lo>26.2)&&!(lo<0&&la>41)) return 1; if (la>=48.4&&la<=62&&lo>=-5&&lo<=30) return 1; if (la>53&&la<66&&lo>15&&lo<30) return 1; if (la>=24&&la<=31&&lo>=-98&&lo<=-79) return 1; if (la>=24&&la<=60&&lo>=-100&&lo<=-50&&lo<=dnBas(DNEC,la)&&(lo>=-82||la>40)) return 1; if (la>=30&&la<=54&&lo>=-140&&lo<=-116&&lo>=dnBas(DNEP,la)) return 1; return 0; }
function dnTek(a,b,yas){ const P=PORT[a], Q=PORT[b]; let L; if (P.nd===Q.nd) L=[]; else { L=dnYol(P.nd,Q.nd,yas); if (!L) return null; } const {X,Y,A}=dnAg(), q=[[P.lon,P.lat]]; let fl=0;
  if (P.nd===Q.nd){ const du=dnMil(P.lon,P.lat,Q.lon,Q.lat), ug=dnMil(P.lon,P.lat,X[P.nd],Y[P.nd])+dnMil(X[P.nd],Y[P.nd],Q.lon,Q.lat); if (ug<du*2.2) q.push([X[P.nd],Y[P.nd]]); }
  L.forEach((i,k)=>{ q.push([X[i],Y[i]]); if (k){ const E=A[L[k-1]]; for (let z=0;z<E.length;z+=3) if (E[z]===i){ fl|=E[z+2]; break; } } }); q.push([Q.lon,Q.lat]);
  for (let i=1;i<q.length;i++){ while(q[i][0]-q[i-1][0]>180) q[i][0]-=360; while(q[i][0]-q[i-1][0]<-180) q[i][0]+=360; }
  let nm=0, e=0; for (let i=1;i<q.length;i++){ const [x,y]=q[i-1], [u,v]=q[i], d=dnMil(x,y,u,v), n=Math.max(1,Math.ceil(d/60)); nm+=d; for (let k=0;k<n;k++){ const t=(k+.5)/n; if (dnEca(y+(v-y)*t,wrap(x+(u-x)*t))) e+=d/n; } }
  const sade=(p,s)=>{ if (p.length<3) return p; const A=p[0], B=p[p.length-1], dx=B[0]-A[0], dy=B[1]-A[1], l=Math.hypot(dx,dy)||1e-9; let m=0, z=0; for (let i=1;i<p.length-1;i++){ const d=l>1e-6?Math.abs((p[i][0]-A[0])*dy-(p[i][1]-A[1])*dx)/l:Math.hypot(p[i][0]-A[0],p[i][1]-A[1]); if (d>m){ m=d; z=i; } } return m>s?[...sade(p.slice(0,z+1),s).slice(0,-1),...sade(p.slice(z),s)]:[A,B]; };
  return { nm:Math.max(12,Math.round(nm)), eca:Math.round(e), fl, pts:sade(q,.35) }; }
const dnC=new Map();
// Listede olmayan iki liman arasındaki yollar: en kısa yol, gerekiyorsa kanalsız seçenekler
function dnRota(a,b){ const ters=a>b, k=ters?b+a:a+b; let R=dnC.get(k); if (!R){ const [x,y]=ters?[b,a]:[a,b], i=dnTek(x,y,0); R=i?[i]:[]; if (i) for (const z of [i.fl&1,i.fl&2,i.fl&3?3:0]) if (z){ const w=dnTek(x,y,z); if (w&&w.nm<i.nm*2.6&&!R.some(e=>e.fl===w.fl)) R.push(w); } if (!R.length){ const P=PORT[x], Q=PORT[y]; R=[{nm:Math.round(dnMil(P.lon,P.lat,Q.lon,Q.lat)*1.3),eca:0,fl:0,pts:[[P.lon,P.lat],[Q.lon,Q.lat]]}]; } if (dnC.size>6000) dnC.clear(); dnC.set(k,R); }
  return R.map(r=>({...r,pts:ters?[...r.pts].reverse():r.pts})); }

/* ---------- Dünya limanlarının yükleri ---------- */
// Ana ticaret hatlarının bir ucu aynı ülkedeki ya da aynı denizdeki başka bir limana kayar. Böylece yükler gerçekteki yönünü korur.
const DNU = Object.fromEntries('TR:ist isk ali sam cey mer kus,RO:cnd,BG:var,EG:dam psd isy,IT:rav,ES:tar bar,MA:cas jor tmd,NL:rot,DE:ham,FR:rou,PL:gda,NO:nar,US:nol nor nyc mia hou lax,CO:cor pbo,BR:san tub pdm,AR:ros,GN:kam,ZA:rba dur sld cpt,KE:mom,JO:aqa,IN:mun par,BD:chi,SG:sin,ID:tab,VN:hai,CN:gua qin sha nin tia szn hkg,KR:pho,JP:kas,AU:hed new kwi gla,CA:van,GR:pir,EC:gye,NG:bon lks,SA:yan rta jed,QA:rla,AE:jea fuj,OM:slh soh,KW:kwt,IQ:bsr,DZ:arz,SN:dkr,CI:abj,AO:lda,MZ:mpt,DJ:cib'.split(',').flatMap(x=>{ const [k,l]=x.split(':'); return l.split(' ').map(i=>[i,k]); }));
const dnKod = id => PORT[id].kod||DNU[id];
const dnSig = (p,c) => p.draft>=SHIPS[c].draft*.68&&!(p.gol&&SHIPS[c].draft>10.6), DNYOK = new Set(['lng']); // sığ limana büyük gemi yükü çıkmaz
const dnTur = c => !SHIPS[c].types.some(t=>DNYOK.has(t)), dnTerm = (p,c) => !p.term||cat(c)==='tank'||cat(c)==='gas'; // açık deniz terminallerinde yalnız tanker çalışır
const dnYerel = {}; // c + uç limanı -> o yükün kayabileceği limanlar
function dnAday(c,id,yuk){ return dnYerel[c+id+(yuk?'y':'b')]??=(()=>{ const P=PORT[id], k=dnKod(id), U=DNL.filter(p=>dnSig(p,c)&&dnTerm(p,c)); let L=U.filter(p=>p.kod===k&&(p.basin===P.basin||yuk)); if (!yuk||!L.length) L=L.concat(U.filter(p=>p.kod!==k&&p.basin===P.basin&&dnMil(P.lon,P.lat,p.lon,p.lat)<1100)); return L; })(); }
function dnHavuz(G,c,n=3){ const o=[]; if (!TRADES[c]||!dnTur(c)) return o; const m=mk(G); for (let i=0;i<n;i++){ const r=rng(G.seed,'dn',G.q,c,i); let [cg,a,b]=pick(r,TRADES[c]).split(' '); const u=r(), A=dnAday(c,a,1), B=dnAday(c,b,0); if (u<.6&&B.length) b=pick(r,B).id; if ((u>=.6||u<.2)&&A.length) a=pick(r,A).id; if (a===b||!PORT[a].dn&&!PORT[b].dn) continue; const y=yukYap(r,`${G.q}-${c}-d${i}`,G.q,(i+r()*.6)/n,c,cg,a,b,m); if (dnOlur(y)) o.push(y); } return o; }
const dnOlur = y => y.qty>0&&isFinite(y.mkt)&&y.mkt>0&&routes(y.load,y.disch)[0].nm>60;
// Broker'a sorulan liman: o limandan çıkan ve o limana giden işler. Aynı denizin ana limanlarındaki ticaretten türetilir
const dnKomsu = (p,c,u) => { const L=TRADES[c].filter(t=>{ const x=t.split(' ')[u]; return x!==p.id&&PORT[x].basin===p.basin; }); return L.length?L:TRADES[c].map(t=>[dnMil(p.lon,p.lat,PORT[t.split(' ')[u]].lon,PORT[t.split(' ')[u]].lat),t]).sort((a,b)=>a[0]-b[0]).slice(0,4).map(x=>x[1]); };
function dnIste(G,id,c){ const p=PORT[id], o=[]; if (!TRADES[c]||!dnTur(c)||!dnSig(p,c)||!dnTerm(p,c)) return o; const m=mk(G), var_=new Set(); for (let i=0;i<4;i++){ const r=rng(G.seed,'dns',G.q,c,id,i), u=i%2?2:1, K=dnKomsu(p,c,u).filter(t=>!var_.has(u+t)); if (!K.length) continue; const z=pick(r,K), t=z.split(' '); var_.add(u+z); t[u]=id; if (t[1]===t[2]) continue; const y=yukYap(r,`${G.q}-${c}-s${id}${i}`,G.q,(i+1)/6,c,...t,m); if (dnOlur(y)) o.push(y); } return o; }
const DNH = 3, dnSor = G => G.dn?.q===G.q?G.dn.l:[];
function dnYukler(G,s,near){ if (G.ilk||G.scen||G.tut&&G.q===0&&G.ilk) return []; G._c.d??={}; return near.flatMap(c=>[...(G._c.d[c]??=dnHavuz(G,c)),...dnSor(G).flatMap(id=>G._c.d[c+id]??=dnIste(G,id,c))]); }

/* ---------- Liman arama ---------- */
const limAd = id => PORT[id].dn?`${PORT[id].name}, ${PORT[id].cc}`:PORT[id].name;
const dnDuz = x => x.toLocaleLowerCase('en-US').replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ø/g,'o').replace(/[’']/g,'');
let dnAranan=null;
function dnBul(q,n=8){ q=dnDuz(q.trim()); if (q.length<2) return []; dnAranan??=[...PORTS,...DNL].map(p=>[dnDuz(p.name),dnDuz(p.cc),p,dnDuz(DWT[p.id]||p.id)]); const o=[]; for (const [a,c,p,y] of dnAranan){ const k=y.startsWith(q)?1:a===q?0:a.startsWith(q)?1:a.split(/[ (\/-]/).some(w=>w.startsWith(q))?2:c.startsWith(q)?3:0; if (k||a===q) o.push([k,-p.draft,p]); } return o.sort((x,y)=>x[0]-y[0]||x[1]-y[1]).slice(0,n).map(x=>x[2]); }
const dnSatir = (yer,q) => { const L=dnBul(q); return L.length?L.map(p=>`<button data-a="dn-${yer}" data-v="${p.id}"><b>${esc(p.name)}</b><span class="mut">${esc(p.cc)}, ${n1(p.draft)} m</span></button>`).join(''):q.trim().length>1?"<p class=\"mut\">No port found with that name. Try its local name or its country.</p>":''; };
const dnAra = yer => `<div class="dna"><label>Search for a port or country<input type="search" id="dn-${yer}" autocomplete="off" placeholder="Type a port name" value="${esc(U.dnq?.[yer]||'')}"></label><div id="dn-${yer}-l" class="dnl">${dnSatir(yer,U.dnq?.[yer]||'')}</div></div>`;
const dnNot = id => { const p=PORT[id]; if (!p.dn) return ''; const s=curShip(), sig=!dnSig(p,s.cls), v=!sig&&s.avail<qEnd(G)&&!G.over; return `<p class="mut">The position of this port comes from open maritime data. Its depth, handling speed and costs are approximate values made for the game, so do not use them on a real voyage.</p>${v&&dnSor(G).length<DNH&&!dnSor(G).includes(id)&&!G.ilk&&!G.scen?`<button class="pri" data-a="dn-yk" data-v="${id}">Ask the broker for cargo at this port</button>`:''}`; };
// Yük ekranının altındaki kutu: her çeyrek üç liman sorulabilir
function dnBox(s){ if (G.ilk||G.scen||G.over||s.avail>=qEnd(G)) return ''; const L=dnSor(G), kal=DNH-L.length;
  return `<section class="dnb"><h3>Ports around the world</h3><p class="mut">There are ${n0(PORTS.length+DNL.length)} ports in the list. Pick one and the broker will look for cargo to and from it. ${kal?`Ports you can still ask about this quarter: ${kal}.`:"You have used all three requests for this quarter."}</p>${L.length?`<ul>${L.map(id=>{ const k=cargoesFor(G,s).filter(c=>!c.coa&&(c.load===id||c.disch===id)&&!fits(s,c)).length; return `<li><b>${esc(limAd(id))}</b>: ${k?`cargoes found and added to the list: ${k}.`:dnSig(PORT[id],s.cls)?"No cargo suits this ship.":"The port is too shallow for this ship."}</li>`; }).join('')}</ul>`:''}${kal?dnAra('yk'):''}</section>`; }
// Albümde ana limanların dışındaki uğrayışlar
const dnPul = Z => { const L=Z.filter(x=>PORT[x.p].dn); return L.length?`<h4 class="alh">Other ports of the world <span class="mut">${n0(L.length)} / ${n0(DNL.length)}</span></h4><div class="alb">${L.map(x=>`<button data-a="alb" data-v="${x.p}" aria-pressed="${U.alb===x.p}">${albPul(x.p,x)}<span>${esc(albAd(x.p))}</span></button>`).join('')}</div>`:''; };
const DNAC = {
  'dn-lm'(v){ U.lim=v; U.dnq={...U.dnq,lm:''}; render(true); },
  'dn-yk'(v){ if (!PORT[v]||dnSor(G).length>=DNH||dnSor(G).includes(v)) return; G.dn={q:G.q,l:[...dnSor(G),v]}; U.dnq={}; U.tab='ops'; U.step='fleet'; save(); render(true); const n=cargoesFor(G,curShip()).filter(c=>(c.load===v||c.disch===v)&&!fits(curShip(),c)).length; toast(n?`Broker's result for ${limAd(v)}. Cargoes found: ${n}.`:`No cargo for ${limAd(v)} suits this ship.`); },
};
globalThis.app?.addEventListener('input',e=>{ const m=/^dn-(lm|yk)$/.exec(e.target.id); if (!m) return; (U.dnq??={})[m[1]]=e.target.value; document.getElementById(e.target.id+'-l').innerHTML=dnSatir(m[1],e.target.value); });
