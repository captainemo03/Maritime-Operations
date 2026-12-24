// game/*.js dosyalarından İngilizce game/en/*.js üretir
const fs=require('fs'),path=require('path'),{seg,walk,units,D,isCode}=require('./ext.js');
const T=new Map(),miss=new Map(); const rd=f=>fs.readFileSync(path.join(__dirname,f),'utf8').split('\n');
for(const f of fs.readdirSync(__dirname).filter(f=>/^en_.*\.txt$/.test(f))){ const tr=rd(f.replace(/^en_/,'tr_')).map(x=>x.replace(/⏎/g,'\n')); for(const l of rd(f)){ if(!l.trim()) continue; const i=l.indexOf('\t'),n=+l.slice(0,i),k=tr[n-1]; if(k==null) throw f+l; const v=l.slice(i+1).replace(/⏎/g,'\n'); const P=s=>[...new Set(s.match(/\{\d+\}/g)||[])].sort().join(); if(P(k)!==P(v)&&v) console.log('YER',f,n,k,'=>',v); T.set(k,v); } for(const k of tr) if(k&&!T.has(k)) miss.set(k,f); }
const LOW=JSON.parse(fs.readFileSync(__dirname+'/low_en.json','utf8')); // yalnız ekranda görünen küçük harfli sözler
const FILE=JSON.parse(fs.readFileSync(__dirname+'/file_en.json','utf8')); // dosyaya özel düzeltmeler: {dosya:[[eski,yeni]]}
const left=new Set();
// Araya yeni kod girince yer tutucu numaraları kayar. Bu yüzden sözler, numaralar sırayla yeniden verilerek de aranır.
const NRM=s=>{ const m=[]; return [s.replace(/\{(\d+)\}/g,(_,d)=>{ let i=m.indexOf(d); if(i<0) i=m.push(d)-1; return `{${i}}`; }),m]; }, BY=new Map();
for(const [k,v] of [...T,...Object.entries(LOW)]) if(/\{\d+\}/.test(k)&&v){ const [n,m]=NRM(k); if(!BY.has(n)) BY.set(n,v.replace(/\{(\d+)\}/g,(_,d)=>`{${m.indexOf(d)}}`)); }
const tr=t=>{ if(T.has(t)) return T.get(t); if(t in LOW) return LOW[t]; if(/\{\d+\}/.test(t)){ const [n,m]=NRM(t); if(BY.has(n)) return BY.get(n).replace(/\{(\d+)\}/g,(_,i)=>`{${m[i]}}`); } if(/[ĞİŞğışÇçÖöÜü]/.test(t)) left.add('SÖZ '+t.slice(0,4000)); return t; };
const LOC=new Set(['toLocaleString','toLocaleLowerCase','toLocaleUpperCase','localeCompare','toLocaleDateString']);
fs.mkdirSync(D+'/en',{recursive:true});
units((fl,src,ast)=>{ for(const [a,b] of FILE[fl]||[]){ if(src.split(a).length!==2) throw `${fl}: ${a} ${src.split(a).length-1} kez`; src=src.replace(a,()=>b); } ast=require('acorn').parse(src,{ecmaVersion:'latest',sourceType:'script'});
 const chk=(s,o)=>{ if(/[ĞİŞğışÇçÖöÜü]/.test(s)&&s===o) left.add(fl+': '+s.slice(0,120)); };
 const gen=n=>{ // n düğümünün çevrilmiş kaynağı
  const kids=[]; const col=(m,p,k)=>{ if(m===n) return; const r=one(m,p,k); if(r!=null){ kids.push([m.start,m.end,r]); return false; } }; walk(n,col); kids.sort((a,b)=>a[0]-b[0]); let o='',i=n.start; for(const [a,b,r] of kids){ o+=src.slice(i,a)+r; i=b; } return o+src.slice(i,n.end); };
 const one=(n,p,k)=>{ if(n.type==='Literal'&&n.regex){ if(/[ĞİŞğışÇçÖöÜü]/.test(n.raw)&&!/A-Z/.test(n.raw)) left.add(fl+' REGEX '+n.raw); return null; }
  if(n.type==='BinaryExpression'&&n.operator==='+'&&n.left.type==='Literal'&&n.left.value==='%') return `(${gen({...n.right,type:'Wrap',x:n.right})}+'%')`;
  if(n.type==='Literal'&&typeof n.value==='string'){ if(p&&(p.type==='Property'&&k==='key'&&!p.computed||p.type==='MemberExpression')) return null; if(p&&p.type==='CallExpression'&&LOC.has(p.callee.property?.name)&&/^tr/.test(n.value)) return p.callee.property.name==='toLocaleDateString'?"'en-GB'":"'en-US'"; const s=seg(n.value,tr); chk(s,n.value); return s===n.value?null:JSON.stringify(s); }
  if(n.type==='TemplateLiteral'){ const s=n.quasis.map((q,i)=>q.value.cooked+(i<n.expressions.length?`{${i}}`:'')).join(''), t=seg(s,tr); if(t===s) chk(t,s); const ex=n.expressions.map(e=>{ const r=one(e,n); return r!=null?r:gen(e); }); const used=new Set; const esc=x=>x.replace(/\\/g,'\\\\').replace(/`/g,'\\`').replace(/\$\{/g,'\\${'); return '`'+t.split(/(\{\d+\})/).map(x=>{ const m=/^\{(\d+)\}$/.exec(x); return m&&+m[1]<ex.length?'${'+ex[+m[1]]+'}':esc(x); }).join('')+'`'; }
  return null; };
 let out=gen(ast.type==='Program'?{...ast,start:0,end:src.length}:ast); if(fl==='data.js') out+='\n'; if(fl==='events.js') out=fs.readFileSync(__dirname+'/geo_en.js','utf8')+out; if(fl==='ui.js') out+=fs.readFileSync(__dirname+'/ui_en.js','utf8'); if(fl==='data.js') out="document.documentElement.lang='en';\n"+out; require('acorn').parse(out,{ecmaVersion:'latest'}); fs.writeFileSync(D+'/en/'+fl,out); });
fs.writeFileSync(__dirname+'/left.txt',[...left].join('\n')); console.log('çevrilmemiş',[...miss].filter(([k])=>/[ĞİŞğışÇçÖöÜü]/.test(k)).length,'kalan',left.size);
fs.writeFileSync(__dirname+'/same.txt',[...miss].map(x=>x[1]+'\t'+x[0]).join('\n'));
