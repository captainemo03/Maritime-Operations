// oyun/ klasöründen uygulamaya girecek ios/www klasörünü kurar: node ios/hazirla.js
// Oyunun kaynağına dokunmaz. Uygulamaya özgü farklar burada ve ios/ek klasöründedir.
const fs=require('fs'), p=require('path'), K=p.join(__dirname,'..'), O=p.join(K,'oyun'), E=p.join(__dirname,'ek'), W=p.join(__dirname,'www');
fs.rmSync(W,{recursive:true,force:true}); fs.cpSync(O,W,{recursive:true}); fs.cpSync(p.join(E,'yazi'),p.join(W,'yazi'),{recursive:true});
const hata=[], degis=(f,L)=>{ const y=p.join(W,f); let t=fs.readFileSync(y,'utf8'); for (const [a,b] of L){ if (!t.includes(a)){ hata.push(`${f}: "${a}" bulunamadı`); continue; } t=t.split(a).join(b); } fs.writeFileSync(y,t); };
// Barlow yazı tipi uygulamanın içinden gelir
const EXT='U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF';
let css=''; for (const [ad,on,L] of [['Barlow','barlow',[400,500,600,700]],['Barlow Condensed','barlow-condensed',[600,700,800]]]) for (const w of L) for (const [s,r] of [['latin-ext',`;unicode-range:${EXT}`],['latin',';unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD']]) css+=`@font-face{font-family:"${ad}";font-weight:${w};font-display:block;src:url(yazi/${on}-${s}-${w}-normal.woff2) format("woff2")${r}}\n`;
fs.writeFileSync(p.join(W,'ek.css'),css+fs.readFileSync(p.join(E,'ek.css'),'utf8')); for (const f of ['once.js','sonra.js']) fs.copyFileSync(p.join(E,f),p.join(W,f));
let h=fs.readFileSync(p.join(W,'index.html'),'utf8'); const al=(r,b)=>{ if (!r.test(h)) hata.push(`index.html: ${r} bulunamadı`); h=h.replace(r,()=>b); };
al(/<meta name="claude:search"[^>]*>\n?/,''); al(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^>]*>/,'<link rel="stylesheet" href="ek.css">');
al(/initial-scale=1,viewport-fit=cover/,'initial-scale=1,maximum-scale=1,viewport-fit=cover'); al(/<script src="three\.min\.js">/,'<script src="once.js"></script>\n<script src="three.min.js">'); al(/ dokun ui'\.split/," dokun ui sonra'.split"); al(/\(NL==='en'&&f!=='geo'/,"(NL==='en'&&f!=='sonra'&&f!=='geo'");
fs.writeFileSync(p.join(W,'index.html'),h);
// Ses kayıtları varsa pakete girer, internetten inmez
if (fs.existsSync(p.join(K,'ses'))) fs.cpSync(p.join(K,'ses'),p.join(W,'ses'),{recursive:true});
for (const d of ['','en/']) degis(d+'anlat.js',[["'https://captainemo03.github.io/Maritime-Operations/ses/'","'ses/'"]]);
// Tarayıcıdan ve bilgisayardan söz eden cümleler
for (const [f,L] of Object.entries(JSON.parse(fs.readFileSync(p.join(E,'metin.json'),'utf8')))) degis(f,L);
if (hata.length){ console.error('Oyun değişmiş, ios/hazirla.js ya da ios/ek/metin.json güncellenmeli:\n'+hata.join('\n')); process.exit(1); }
console.log('ios/www hazır');
