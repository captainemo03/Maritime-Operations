// Terim açıklamaları: ekrandaki ilk geçişi noktalı çizgiyle işaretlenir, dokununca kısa tanım açılır
const SOZ=[
 ['NPV','NPV',"Net present value. The future income of an investment is discounted to today at the required return, then the price of the investment is deducted. A positive result means the investment beats the required return."],
 ['IRR','IRR',"Internal rate of return. It shows what per cent an investment earns a year. If it is above the return you require, the investment is profitable."],
 ["General average",'General average',"A sacrifice made on purpose to save ship and cargo from a common danger. Ship, cargo and freight share it in proportion to their contributory values."],
 ["Particular average",'Particular average',"Loss caused by accident. It is shared with nobody and stays with the owner of the property or their insurer."],
 ['ikmal','Bunkering',"Taking on fuel. Prices differ from port to port. Deviating to a cheap port saves on fuel but adds steaming and waiting days."],
 ['FFA','FFA',"Forward Freight Agreement. It fixes the hire level of a future period today. At expiry the difference to the actual index is paid in cash."],
 ['Survey','Condition survey',"An independent expert inspects the whole ship. For a small fee you learn about hidden defects and the real condition."],
 ["Condition",'Condition',"How well the ship is maintained, out of 100. As it falls, breakdowns and fuel use go up and the resale value goes down."],
 ["Depreciation",'Depreciation',"The share of value a ship loses in each period as it ages. No cash leaves the company, but profit goes down."],
 ['LDT','LDT',"The weight of the empty ship. Recycling yards pay the scrap price per tonne of this weight."],
 ['TCE','TCE',"The daily earnings of the voyage. Commission, fuel and port costs are taken off the freight and the rest is divided by the total days. It lets you compare different voyages."],
 ['Laycan','Laycan',"The range of dates when the ship must be ready to load. A ship that arrives early waits. The charterer can refuse a ship that arrives late."],
 ["Break-even",'Break-even',"The freight at which the voyage makes neither profit nor loss. If you agree below it, you cannot cover all of your daily running costs."],
 ["Demurrage",'Demurrage',"The daily compensation the charterer pays the owner when loading or discharging takes longer than the time allowed."],
 ["Despatch",'Despatch',"The bonus the owner pays the charterer when loading or discharging finishes early. It is usually half of the demurrage rate."],
 ["Laytime",'Laytime',"The time the charterer is allowed for loading and discharging. It starts with the NOR."],
 ['Balast','Ballast',"A voyage without cargo. It brings no freight but uses fuel and days."],
 ['OPEX','OPEX',"The daily running cost of the ship: crew, maintenance, insurance, lubricants and stores. It is paid even when the ship is idle."],
 ['Adres kom.','Address comm.',"The share of the freight left to the charterer. The higher it is, the less freight you receive."],
 ['GENCON','GENCON',"The most widely used standard voyage charter party for dry cargo."],
 ['SHINC','SHINC',"Sundays and holidays count as laytime. SHEX means that they do not."],
 ['NOR','NOR',"Notice of readiness. The master states that the ship is ready for the cargo, and laytime starts from it."],
 ['COA','COA',"Contract of affreightment. A long-term contract that fixes the freight of several voyages in advance."],
 ['CII','CII',"The yearly carbon efficiency rating of the ship. A is the best and E is the worst."],
 ["EU ETS",'EU ETS',"The carbon allowance system of the European Union. A ship that calls at an EU port buys allowances for the CO₂ it emits."],
 ['Trim','Trim',"The difference between the forward and aft drafts. Too much of it raises fuel use and makes the ship harder to handle."],
 ['GM','GM',"A measure of the ship’s stability. If it is too small the ship heels easily, and if it is too large the ship rolls sharply."],
 ["Bending moment",'Bending moment',"The force of the cargo that bends the hull in the middle. 100% is the limit, and the hull is damaged beyond it."],
 ["Bill of lading",'Bill of lading',"The document that shows the cargo was received on board. The person who holds it can claim the cargo."],
 ['Worldscale','Worldscale',"The scale used to negotiate tanker freight. WS 100 is the base rate of the route."],
 ["Reputation",'Reputation',"How much charterers trust you. A company that keeps its word and arrives on time finds better cargoes and higher freight."],
];
const SOZW=SOZ.map(s=>NL==='en'?s[1]:s[0]), SOZR=new RegExp(`(^|[^\\p{L}\\d])(${[...SOZW].sort((a,b)=>b.length-a.length).map(w=>w.replace(/\./g,'\\.')).join('|')})(?![\\p{L}\\d])`,'iu'), sozL=w=>w.toLocaleLowerCase(NL);
let sozE=null;
const sozClose=()=>{ sozE?.remove(); sozE=null; };
function sozMark(root){ const seen=new Set([...root.querySelectorAll('.tm')].map(x=>x.dataset.v)), W=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,n=>n.length>1&&!n.parentElement.closest('button,a,summary,select,textarea,h1,h2,h3,svg,.tm')&&SOZR.test(n.data)?1:2), L=[]; while (W.nextNode()) L.push(W.currentNode);
  for (let n of L) for (let m; n&&(m=SOZR.exec(n.data)); ) { const i=SOZW.findIndex(w=>sozL(w)===sozL(m[2])), r=n.splitText(m.index+m[1].length), nx=r.splitText(m[2].length); if (i>=0&&!seen.has(String(i))) { seen.add(String(i)); const b=document.createElement('button'); b.type='button'; b.className='tm'; b.dataset.a='soz'; b.dataset.v=i; b.textContent=m[2]; r.replaceWith(b); } n=nx; } }
function sozOpen(i,el){ const same=sozE?.dataset.v===String(i); sozClose(); if (same) return; const e=sozE=document.createElement('div'), r=el.getBoundingClientRect(); e.className='sz'; e.dataset.v=i; e.setAttribute('role','status'); const b=document.createElement('b'); b.textContent=SOZW[i]; e.append(b,SOZ[i][2]); app.append(e); const w=e.offsetWidth, h=e.offsetHeight; e.style.left=clamp(r.left,8,innerWidth-w-8)+'px'; e.style.top=(r.bottom+h+12>innerHeight?r.top-h-6:r.bottom+6)+'px'; }
const SOZA={ soz(v){ sozOpen(+v,panel.querySelector(`.tm[data-v="${v}"]`)); } };
const sozInit=()=>{ const o=new MutationObserver(()=>{ if (sozE&&!panel.querySelector(`.tm[data-v="${sozE.dataset.v}"]`)) sozClose(); sozMark(panel); o.takeRecords(); }); o.observe(panel,{childList:true,subtree:true}); panel.addEventListener('scroll',sozClose,{passive:true}); addEventListener('keydown',e=>{ if (e.key==='Escape') sozClose(); }); };
