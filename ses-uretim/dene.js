// Ses kaydı denemesi: node ses-uretim/dene.js [sayfa.html]. ses/ klasöründe kayıt olmalıdır.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),F=path.resolve(process.argv[2]||path.join(__dirname,'..','navlun-oyunu.html')),SES=path.join(path.dirname(F),'ses');
(async()=>{ const b=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{}),args:['--disable-gpu','--disable-software-rasterizer','--autoplay-policy=no-user-gesture-required']}); let bad=0; const ok=(n,x)=>{ console.log(x?'tamam':'HATA ',n); if (!x) bad++; };
  for (const d of ['tr','en']){ const p=await b.newPage(); let kes=false, iste=[]; p.on('pageerror',e=>ok(d+' sayfa hatası: '+e.message,false));
    await p.route(/^https?:/,r=>{ const m=/\/ses\/(\w+\.mp3)$/.exec(r.request().url()); if (!m) return r.abort(); iste.push(m[1]); if (kes) return r.abort(); r.fulfill({body:fs.readFileSync(path.join(SES,m[1])),contentType:'audio/mpeg',headers:{'access-control-allow-origin':'*'}}); });
    await p.addInitScript(()=>{ localStorage.setItem('navlun-gaz','0'); window.__say=[]; const vs=[{lang:'tr-TR',name:'Yelda'},{lang:'en-US',name:'Samantha'}]; speechSynthesis.getVoices=()=>vs; window.SpeechSynthesisUtterance=function(t){ this.text=t; }; Object.defineProperty(speechSynthesis,'speak',{value:u=>{ __say.push(u.text); setTimeout(()=>u.onend?.(),5); }}); });
    await p.goto(pathToFileURL(F).href+'#dil='+d); await p.waitForSelector('#sf'); await p.evaluate(()=>{ setup.ez=0; document.querySelector('#sf').requestSubmit(); }); await p.waitForTimeout(400); await p.mouse.click(5,5);
    const son=()=>p.evaluate(()=>__say.length), cal=(k,t)=>p.evaluate(async([k,t])=>Anlat.oku(t,k),[k,t]);
    ok(d+' rehber açıldı ve kaydı istendi',await p.evaluate(()=>{ __say.length=0; Guide.hide(); const g=G; g.tut={}; Guide.sync(); return !!document.querySelector('#guide.open'); })); await p.waitForTimeout(700); ok(d+' rehber kaydı çalıyor, cihaz sesi susuyor ('+iste.length+' istek)',iste.length>0&&await son()===0&&await p.evaluate(()=>Anlat._kay==='def'));
    await p.evaluate(()=>{ Guide.hide(); Anlat.dur(); }); ok(d+' durdurunca kayıt kesildi',await p.evaluate(()=>Anlat._kay===undefined));
    ok(d+' değişken sözün sabit kaydı çalındı',await p.evaluate(async()=>{ const t=nextTip(); await new Promise(r=>setTimeout(r,1800)); /* ekranda beliren sözler bitsin */ return !!Anlat.klip('def',SOZM.get(sozT(t)))&&await Anlat.oku(t)===true&&__say.length===0; }));
    ok(d+' bütün karakter ve olay sözlerinin kaydı var',await p.evaluate(()=>EVENTS.every(e=>Anlat.klip('def',`${e.n}. ${e.d}`))&&KRKO.every(e=>Anlat.klip(KRK[e.w].f,e.t))&&PERSONAS.every((x,i)=>Anlat.klip(PEY[i],x.sz))));
    ok(d+' telsiz kaydı bütün gemilerde var',await p.evaluate(()=>VHF.every(x=>Anlat.klip('telsiz',vhfSoz(x,{ship:'MV Yıldız',cls:3})))));
    ok(d+' telsiz çalarken rehber bekledi',await p.evaluate(async()=>{ const x=vhfSoz(VHF[0],{ship:'a',cls:1}); Ses.talk('yedek',x); const t=Anlat.oku(ILA[0][3]); await new Promise(r=>setTimeout(r,350)); const a=Anlat._kay; return a==='telsiz'&&await t===true&&__say.length===0; }));
    ok(d+' kaydı olmayan sözü cihaz okudu',await p.evaluate(async()=>await Anlat.oku('Kaydı yok.')===true&&__say.pop()==='Kaydı yok.'));
    kes=true; ok(d+' kayıt inmeyince cihaz okudu',await p.evaluate(async()=>{ const t=ILA[5][3]; return await Anlat.oku(t)===true&&__say.length>0; }));
    await p.close(); }
  await b.close(); console.log(bad?bad+' HATA':'hepsi geçti'); process.exit(bad?1:0); })();
