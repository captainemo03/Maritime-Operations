// Dünya limanlarının 3D çevresi: ülkeye, enleme, denize ve liman büyüklüğüne göre arazi, bitki, şehir, simge yapı ve gerçek adalar seçilir.
(() => {
  const X=Scene3D.X; if (!X) return; const S=t=>new Set(t.split(' '));
  const ARAP=S('AE SA KW QA BH IQ IR YE OM EG LY SD DJ SO ER JO SY MR EH IL PK'), MAGRIP=S('MA DZ TN'), AVAK=S('NL BE DE PL DK EE LV LT GB IE FR'), ISKAN=S('NO IS GL FO SJ'), AKD=S('IT ES PT GR HR SI ME AL CY MT FR MC GI LB BA RS'), UZAK=S('CN TW HK MO KR KP'), HINT=S('IN BD LK MM MV'), AFR=S('SN GM GN GW SL LR CI GH TG BJ NG CM GQ GA CG CD AO NA ZA MZ TZ KE MG CV ST KM MU SC RE YT SH'), AVUS=S('AU NZ PG'), ABD=S('US CA'), MUS=S('TR ID MY BN'), DAGLI=S('NO IS CH JP GR IT HR ME AL CL NZ TR ES PT MC GE LB GL FO KR TW PH ID CV RE CA BR MX CO VE'), DUZ=S('NL BE DK DE PL EE LV LT BD BH QA KW MR GM SR GY BJ TG NG');
  // Albüm bölgeleri: Avrupa, Asya, Afrika, Kuzey ve Güney Amerika, Avustralya
  X.dnKita=id=>{ const p=PORT[id], c=p.kod; if (!p.dn) return ''; if (AFR.has(c)||MAGRIP.has(c)||S('EG LY SD DJ SO ER MR EH').has(c)) return 'k3'; if (p.lon<-30&&c!=='GL'||c==='GL') return p.lat>13?'k5':'k6'; if (AVUS.has(c)||p.lat<0&&p.lon>140||p.lon>165&&p.lat<20) return 'k4'; return p.lon<45&&p.lat>34.5&&!ARAP.has(c)&&c!=='TR'||c==='TR'&&p.lon<29.5||c==='IS'||c==='PT'||c==='ES'?'k1':'k2'; };
  X.dnTema=id=>{ const p=PORT[id]; if (!p?.dn) return; const c=p.kod, a=Math.abs(p.lat); if (p.basin==='blk') return 'kara'; if (c==='TR'||c==='GR'||c==='CY') return 'ege'; if (ISKAN.has(c)||p.lat>62) return 'nar'; if (c==='NL'||c==='BE') return 'rot';
    if (c==='OM'||c==='YE') return 'umm'; if (ARAP.has(c)) return 'col'; if (AKD.has(c)&&p.lat<44.6||MAGRIP.has(c)) return 'med'; if (p.lon<45&&p.lat>44&&p.lon>-15) return 'ham'; if (c==='JP') return 'jp'; if (UZAK.has(c)) return p.draft>=14?'cin':'cin2'; if (HINT.has(c)) return 'hin'; if (AFR.has(c)) return a<9||S('MG MU RE SC KM ST').has(c)?'trop':'afr'; if (c==='AU') return p.lat<-28?'van':'aus'; if (c==='NZ') return 'van';
    if (ABD.has(c)) return p.lat>45&&(p.lon<-115||p.lon>-75)?'van':p.lon<-110?(p.lat>30?'lax':'trop'):a<23?'trop':'abd'; if (a<25) return 'trop'; return p.lon<-30?(a>40?'van':'abd'):p.lat>44?'ham':'med'; };
  const mil=(p,y)=>dnMil(p.lon,p.lat,y[2],y[1]);
  X.dnKart=id=>{ const p=PORT[id]; if (!p?.dn) return null; const c=p.kod, t=X.dnTema(id), r=rng('dnkart',id), a=Math.abs(p.lat), b=p.draft>=14.5?3:p.draft>=12?2:p.draft>=9.5?1:0, K={t}, ex=[];
    K.hill=+((DUZ.has(c)?.02:DAGLI.has(c)?.5+r()*.9:.05+r()*.5)).toFixed(2); // sahnenin kaldırabildiği en yüksek tepe 1.5
    K.city=[[14,30,64,120][b]+Math.round(r()*16),[7,10,14,24][b],[12,22,38,70][b],[0,.01,.06,.2][b]]; if (b>1&&p.lon<45&&p.lat>35&&p.lon>-30) K.city=[80+Math.round(r()*30),16,40,.04]; K.ev=[110,140,160,120][b];
    if (ARAP.has(c)||MAGRIP.has(c)||MUS.has(c)) ex.push('minare'); else if (p.lon<45&&p.lon>-30&&p.lat>36||p.lon<-30&&a<30&&r()<.5) ex.push('kilise'); if (HINT.has(c)) ex.push('tapinak');
    if (a<31&&t!=='nar') ex.push('palmiye'); else if (a<43&&(AKD.has(c)||c==='TR'||MAGRIP.has(c))) ex.push('selvi'); else if (a>49||t==='van') ex.push('cam'); if (AFR.has(c)&&a>8||c==='AU') ex.push('akasya'); if (t==='nar') ex.push('kar','dag');
    if (b>1) ex.push('vinc'); if (p.term) ex.push('mesale'); else if (b===1&&r()<.5) ex.push('silo'); else if (r()<.3) ex.push('baca'); if (AVAK.has(c)&&r()<.5) ex.push('yel'); K.ex=ex;
    if (t==='trop'||t==='abd'||t==='ham'||t==='med'||t==='afr'){ const L={trop:['#3f7a3f','#4f7f45','#5c8648'],abd:['#6f8152','#7a8752','#66784f'],ham:['#6a8450','#5f7f48','#76905a'],med:['#8a8a5c','#7d8257','#93905f'],afr:a>16&&a<30?['#b5986a','#c2a87a','#a8965c']:['#7f8f4a','#6f8a4a','#8a9150']}[t]; K.land=L[Math.floor(r()*3)]; }
    const Y=Object.entries(YERLER).map(([k,y])=>[mil(p,y),k]).filter(x=>x[0]<45).sort((x,y)=>x[0]-y[0]).slice(0,2).map(x=>x[1]); if (Y.length) K.a=Y; // yakındaki gerçek adalar ve burunlar
    return K; };
})();
