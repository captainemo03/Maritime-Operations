// Çeviri birimlerini çıkarır ve uygular. node ext.js list | build
const fs=require('fs'),path=require('path'),acorn=require('acorn');
const D=path.join(__dirname,'..','oyun'),SKIP=new Set(['three.min.js','geo.js','sesdizin.js','dokuveri.js']);
const files=fs.readdirSync(D).filter(f=>f.endsWith('.js')&&!SKIP.has(f));
const ATTR=/((?:aria-label|title|placeholder|alt|label)=")([^"]*)(")/g;
// Metni etiketlere böler; m(parça) çevrilmişini döndürür
function seg(s,m){ return s.split(/(<\/?[a-zA-Z!](?:"[^"]*"|[^>"])*>)/).map((x,i)=>i%2? x.replace(ATTR,(a,b,c,d)=>b+one(c,m)+d):one(x,m)).join(''); }
const one=(x,m)=>{ const t=x.trim(); if(!t||!/[A-Za-zÇĞİÖŞÜçğıöşü]/.test(t.replace(/\{\d+\}|&\w+;/g,''))&&!/%/.test(t)) return x; const lead=x.slice(0,x.indexOf(t)),tail=x.slice(x.indexOf(t)+t.length); return lead+m(t)+tail; };
const TR=/[ÇĞİÖŞÜçğıöşü’“”]/;
const isCode=(t)=>!TR.test(t)&&(/^[a-z0-9_\-.,/:#;|()@+*=!\[\]'" ]*$/.test(t)&&!/ [a-z]{2,} [a-z]{2,}/.test(t)||/^[#\d.]/.test(t)&&!/ /.test(t)||/^data-|^http|=>|function|gl_|vec\d|^M[\d-]|rgba?\(/.test(t));
function walk(n,f,p,k){ if(!n||typeof n.type!=='string') return; if(f(n,p,k)===false) return; for(const q in n){ const v=n[q]; if(Array.isArray(v)) v.forEach(x=>x&&walk(x,f,n,q)); else if(v&&typeof v.type==='string') walk(v,f,n,q); } }
function units(cb){ for(const fl of files){ const src=fs.readFileSync(path.join(D,fl),'utf8'),ast=acorn.parse(src,{ecmaVersion:'latest',sourceType:'script'}); cb(fl,src,ast); } }
module.exports={seg,one,isCode,walk,units,files,D,TR};
if(require.main===module){ const U=new Map(),low=new Map(),logic=new Map();
 units((fl,src,ast)=>walk(ast,(n,p,k)=>{ let s=null; if(n.type==='Literal'&&typeof n.value==='string'){ if(p.type==='Property'&&k==='key'||p.type==='MemberExpression') return; s=n.value; if(p.type==='BinaryExpression'&&/==/.test(p.operator)||p.type==='SwitchCase'||p.type==='CallExpression'&&['includes','indexOf','startsWith','endsWith','split'].includes(p.callee.property?.name)){ if(/[A-Za-zÇ-ş]{3}/.test(s)&&(TR.test(s)||/^[A-Z]/.test(s)||/ /.test(s))) logic.set(s,fl); } } else if(n.type==='TemplateLiteral') s=n.quasis.map((q,i)=>q.value.cooked+(i<n.expressions.length?`{${i}}`:'')).join(''); if(s==null) return; seg(s,t=>{ (isCode(t)?low:U).has(t)||(isCode(t)?low:U).set(t,fl); return t; }); }));
 const by={}; for(const [t,f] of U)(by[f]??=[]).push(t); let tot=0; for(const f in by){ const c=by[f].reduce((a,x)=>a+x.length,0); tot+=c; console.log(f,by[f].length,c); fs.writeFileSync(`${__dirname}/tr_${f}.txt`,by[f].map(x=>x.replace(/\n/g,'⏎')).join('\n')+'\n'); }
 console.log('toplam',U.size,tot); fs.writeFileSync(__dirname+'/low.txt',[...low].map(x=>x[0]+'\t'+x[1]).join('\n')); fs.writeFileSync(__dirname+'/logic.txt',[...logic].map(x=>x[0]+'\t'+x[1]).join('\n')); }
