// Evrak masası: konşimento, NOR, SOF ve starya cetveli. Belge doldurma ve hata bulma.
const EVC = [['Wheat in bulk',"wheat in bulk",32e3],['Corn in bulk',"corn in bulk",46e3],['Iron ore fines in bulk',"iron ore in bulk",58e3],['Steam coal in bulk',"coal in bulk",52e3],['Raw sugar in bulk',"raw sugar in bulk",34e3],['Urea in bulk',"urea in bulk",30e3],['Soybeans in bulk',"soybeans in bulk",44e3]];
const EVF = [['Meridyen Trading','Delta Mills Co.'],['Costa Verde Trading','Nile Foods S.A.E.'],['Northgate Commodities',"Anadolu Sanayi A.S."],['Kestrel Grain','Bosphorus Imports Ltd.'],['Orient Resources','Levant Steel Works']];
const DOCN = { bl:["Bill of lading","B/L"], nor:["Notice of readiness","NOR"], sof:["Statement of facts","SOF"], lay:["Laytime statement","Time sheet"] };
const DOCD = { bl:"A document of title that shows the cargo is on board. One error is enough for the bank to stop payment.", nor:"Declares that the ship is ready for cargo. The laytime clock starts with this document.", sof:"A record of every hour in port. The demurrage calculation relies on it.", lay:"Works out laytime used and demurrage from the times in the NOR and SOF." };
const evD = m => { const d=new Date(Date.UTC(2027,0,1)+m*6e4); return `${d.getUTCDate()} ${AY[d.getUTCMonth()]}`; };
const evT = m => { const d=new Date(Date.UTC(2027,0,1)+m*6e4), z=x=>String(x).padStart(2,'0'); return `${evD(m)} ${z(d.getUTCHours())}.${z(d.getUTCMinutes())}`; };
const hh = m => `${n1(m/60)} hours`;
function evCase(r){
  const c=pick(r,EVC), f=pick(r,EVF), P=PORTS.filter(p=>p.dry!==0), lo=pick(r,P), di=pick(r,P.filter(p=>p.basin!==lo.basin)), sh=pick(r,SHIPNAMES), q=Math.round((c[2]*(.9+r()*.2)+r()*400)/5)*5;
  const day=1440, x0=ri(r,12,330), a=(Math.floor(x0/90)*90+25+x0%90%36)*day, arr=a+ri(r,4,9)*60+10*ri(r,0,5), nor=arr+30, pil=nor+ri(r,6,9)*60, fast=pil+90, srv=fast+60, beg=Math.max(srv+30,nor+13*60), rate=pick(r,[8000,10000,12000]), al=Math.round(q/rate*24)*60, r1=beg+ri(r,14,22)*60, rn=ri(r,5,14)*60, end=beg+Math.round(al*(.72+r()*.62)/30)*30+rn, dem=ri(r,12,24)*1000;
  return { c, sh, own:"Star Shipping", shp:f[0], con:f[1], lo:lo.name, di:di.name, alt:pick(r,P.filter(p=>p!==lo&&p!==di)).name, sh2:pick(r,SHIPNAMES.filter(x=>x!==sh)), q, cp:a-ri(r,14,24)*day, l1:a-ri(r,1,4)*day, l2:a+ri(r,3,8)*day, arr, nor, pil, fast, srv, beg, r1, r2:r1+rn, end, sail:end+5*60, rate, al, dem, rn, pre:r()<.35 };
}
// Alan: [anahtar, İngilizce başlık, Türkçe başlık, doğru değer, yanlış değerler, açıklama]
function evFields(d,F,r){
  const t=evT, D=evD, q=x=>`${n0(x)} mt`, tr=(x)=>{ const s=String(x); return +(s[0]+s[2]+s[1]+s.slice(3)); }, qx=tr(F.q)!==F.q?tr(F.q):F.q+900;
  if (d==='bl') return [
    ['shp','Shipper',"The party who ships the goods",F.shp,[F.con,F.own],"The shipper is the seller who delivers the cargo to the ship."],
    ['con','Consignee',"The buyer",`To order of ${F.con}`,[`To order of ${F.shp}`,F.own],"If the consignee “to order” is wrong, someone else can collect the cargo."],
    ['ves','Vessel',"Ship",F.sh,[F.sh2,F.sh+' II'],"If the cargo is not on this ship, the document proves nothing."],
    ['lo','Port of loading',"Where the cargo was loaded",F.lo,[F.alt,F.di],"The letter of credit requires exactly this port of loading."],
    ['di','Port of discharge',"Where the cargo is delivered",F.di,[F.alt,F.lo],"The carrier must deliver the cargo at the port named in the bill of lading."],
    ['q','Gross weight',"Weight of the cargo",q(F.q),[q(qx),q(F.q+1250)],"The weight must match the draft survey. The carrier is liable for every extra ton written here."],
    ['org','Number of originals',"How many originals were issued",'3 (three)',['1 (one)','2 (two)'],"In practice three originals are issued and the number is written on the document."],
    ['frt','Freight',"How freight is recorded",F.pre?'Freight prepaid':'Freight payable as per charter party',[F.pre?'Freight collect':'Freight prepaid','Freight free'],F.pre?"The freight has been paid. The document must show it, or the buyer will be asked to pay again.":"The freight has not been paid yet. If you write “prepaid”, your right to claim freight from the buyer is weakened."],
    ['cp','Charter party dated',"Date of the charter party",D(F.cp),[D(F.cp-10*1440),D(F.cp+30*1440)],"If the bill of lading does not refer to the right charter party, its terms do not protect the carrier."],
    ['dt','Shipped on board',"Date loading was completed",D(F.end),[D(F.end-4*1440),D(F.end+5*1440)],"This is the day loading finished. Backdating counts as fraud."] ];
  if (d==='nor') return [
    ['to','To',"Who receives the notice",F.shp,[F.own,F.con],"At the load port the NOR is given to the shipper or the charterer."],
    ['ves','Vessel',"Ship",F.sh,[F.sh2,F.sh+' II'],"An NOR with the wrong ship name may be invalid."],
    ['po','Port',"Port",F.lo,[F.di,F.alt],"The NOR is given at the port where the ship arrived."],
    ['ar','Arrived at',"Time of arrival",t(F.arr),[t(F.arr-600),t(F.arr+1440)],"The arrival time must match the logbook."],
    ['te','Notice tendered at',"Time the notice was given",t(F.nor),[t(F.arr-180),t(F.nor+2880)],"An NOR given before arrival is invalid and laytime may never start."],
    ['q','Cargo to load',"The cargo to be loaded",`${q(F.q)} ${F.c[0]}`,[`${q(qx)} ${F.c[0]}`,`${q(F.q)} ${EVC.find(x=>x!==F.c)[0]}`],"The type and quantity of cargo must match the contract."],
    ['rdy','Condition',"State of readiness",'Ready in all respects to load',['Ready after hold cleaning','Ready on arrival of spare parts'],"The NOR is invalid if the ship is not ready in all respects. The holds are cleaned first."],
    ['st','Laytime to commence',"When laytime starts",t(F.nor+720),[t(F.nor),t(F.nor+2160)],"Under the contract, laytime starts 12 hours after the NOR is given."],
    ['cp','Charter party dated',"Date of the charter party",D(F.cp),[D(F.cp-10*1440),D(F.cp+30*1440)],"The notice must refer to the right contract."] ];
  if (d==='sof') return [
    ['ar','Vessel arrived',"The ship arrived",t(F.arr),[t(F.arr-600),t(F.arr+600)],"The arrival time must match the logbook."],
    ['nor','NOR tendered',"Notice was given",t(F.nor),[t(F.nor+720),t(F.nor-240)],"If the NOR time is wrong, the whole laytime calculation is wrong."],
    ['pil','Pilot on board',"The pilot boarded",t(F.pil),[t(F.fast+60),t(F.pil-300)],"The pilot must be on board before the lines are made fast."],
    ['fas','All fast',"The lines were made fast",t(F.fast),[t(F.beg+240),t(F.pil-60)],"Loading cannot start before the ship is made fast."],
    ['srv','Holds passed inspection',"The holds were approved",t(F.srv),[t(F.beg+360),t(F.fast-120)],"The holds are inspected before loading."],
    ['beg','Loading commenced',"Loading started",t(F.beg),[t(F.srv-90),t(F.beg+720)],"Loading cannot appear to start before the holds are approved."],
    ['r1','Stopped due to rain',"Rain stopped the work",t(F.r1),[t(F.r1-300),t(F.r2+120)],"If the stoppage is recorded too long, the charterer gains extra time and you lose demurrage."],
    ['r2','Loading resumed',"Loading started again",t(F.r2),[t(F.r2+300),t(F.r1-60)],"If the stoppage is recorded too long, the charterer gains extra time and you lose demurrage."],
    ['end','Loading completed',"Loading finished",t(F.end),[t(F.end-720),t(F.r1+30)],"Laytime stops when loading ends. An earlier time reduces your demurrage."],
    ['q','Cargo loaded',"Quantity loaded",q(F.q),[q(qx),q(F.q-1000)],"The quantity must match the draft survey."] ];
  const st=F.nor+720, us=F.end-st-F.rn, df=us-F.al, m=Math.round(Math.abs(df)/1440*(df>0?F.dem:F.dem/2)), W=x=>`${df>0?"Demurrage":"Despatch"} ${usd(x)}`;
  return [
    ['al','Laytime allowed',"Time the contract allows",hh(F.al),[hh(F.al*2),hh(Math.round(F.al*.75))],`Cargo ÷ daily rate × 24 hours = ${n0(F.q)} ÷ ${n0(F.rate)} × 24.`],
    ['st','Laytime commenced',"Laytime started",t(st),[t(F.nor),t(F.beg)],"Add the 12-hour turn time to the NOR time."],
    ['en','Laytime ended',"Laytime stopped",t(F.end),[t(F.sail),t(F.r1)],"Laytime stops when loading ends, not when the ship sails."],
    ['gr','Gross time',"Total time elapsed",hh(F.end-st),[hh(F.end-F.nor),hh(F.end-F.beg)],"Subtract the start time from the end time."],
    ['rn','Rain excluded',"Rain time deducted",hh(F.rn),[hh(0),hh(F.rn+360)],"Time lost to rain does not count as laytime."],
    ['us','Time used',"Laytime used",hh(us),[hh(us+F.rn),hh(us-F.rn)],"Deduct the rain time from the total time."],
    ['df',df>0?'Time on demurrage':'Time saved',df>0?"Time exceeded":"Time saved",hh(Math.abs(df)),[hh(Math.abs(df)+F.rn),hh(us)],"The difference between time used and time allowed."],
    ['$','Amount due',"Amount",W(m),[W(m*2),W(Math.round(m/2))],df>0?"Days exceeded × daily demurrage.":"Days saved × half of the demurrage rate. The owner pays despatch to the charterer."] ];
}
function evRef(d,F){ const t=evT, R=[["Ship",F.sh],["Charter party",`${evD(F.cp)}, laycan ${evD(F.l1)} – ${evD(F.l2)}`]];
  if (d==='bl') R.push(["Seller (shipper)",F.shp],["The buyer",`${F.con}, to order`],["Ports",`${F.lo} – ${F.di}`],["Cargo",F.c[1]],['Draft survey',`${n0(F.q)} tons`],["Loading",`finished at ${evT(F.end)}`],["Freight",F.pre?"The charterer has paid the freight in full":"Not paid yet. Payable on arrival under the charter party"]);
  else if (d==='nor') R.push(["The party who ships the goods",F.shp],["Port",F.lo],["Cargo",`${n0(F.q)} tons ${F.c[1]}`],["Logbook",`Arrived ${t(F.arr)}. Holds clean and dry. Notice was given half an hour after arrival.`],["Laytime","Starts 12 hours after the NOR is given"]);
  else if (d==='sof') R.push(["Deck log",`We arrived at ${t(F.arr)} and gave the NOR half an hour later. The pilot came at ${t(F.pil)} and the lines were made fast an hour and a half later. The holds were approved within one hour. Loading started at ${t(F.beg)}. Rain came at ${t(F.r1)} and we stopped for ${n0(F.rn/60)} hours. Loading finished at ${t(F.end)}.`],['Draft survey',`${n0(F.q)} tons`]);
  else R.splice(1,1,["Cargo and rate",`${n0(F.q)} tons, ${n0(F.rate)} tons a day`],['NOR',`${t(F.nor)}, laytime starts 12 hours later`],["Loading",`started ${t(F.beg)}, finished ${t(F.end)}`],["Rain",`${t(F.r1)} – ${t(F.r2)}, does not count as laytime`],["Departure",t(F.sail)],["Demurrage",`${usd(F.dem)} a day, despatch at half`]);
  return R; }
let ev=null;
function startEv(d,mode){ const r=Math.random, F=evCase(r), f=evFields(d,F,r).map(([k,en,tr,v,w,why])=>({k,en,tr,v,w:w.filter(x=>x!==v),why,s:v})); ev={d,mode,F,f,mk:{},done:null};
  if (mode==='bul'){ const n=2+Math.floor(r()*3), L=f.filter(x=>x.w.length).sort(()=>r()-.5).slice(0,n); L.forEach(x=>{ x.s=x.w[Math.floor(r()*x.w.length)]; x.bad=1; }); }
  else f.forEach(x=>{ x.o=[...new Set([x.v,...x.w])].sort(()=>r()-.5); x.s=''; }); }
function evCheck(){ if (ev.mode==='dol'&&ev.f.some(x=>!x.s)) return toast("Some fields are empty"); const good=ev.f.filter(x=>ev.mode==='dol'?x.s===x.v:!!ev.mk[x.k]===!!x.bad).length, bad=ev.f.filter(x=>x.bad).length, hit=ev.f.filter(x=>x.bad&&ev.mk[x.k]).length, wr=ev.f.filter(x=>!x.bad&&ev.mk[x.k]).length;
  const p=ev.mode==='dol'?Math.round(good/ev.f.length*100):Math.max(0,Math.round((hit-wr*.5)/bad*100)); ev.done={p,hit,bad,wr}; const k=ev.d+ev.mode; (eg.d??={})[k]=Math.max(eg.d[k]||0,p); egSave(); Ses?.ui?.(p>=70); egView(); start.scrollTop=0; }
function evBox(x){ const D=ev.done, m=ev.mk[x.k], cap=`<small>${x.en}</small>`, tr=`<em>${x.tr}</em>`;
  if (ev.mode==='dol') return `<label class="bx ${D?x.s===x.v?'ok':'no':''}">${cap}${D?`<b>${esc(x.s)}</b>`:`<select data-ev="${x.k}"><option value="">Choose</option>${x.o.map(o=>`<option ${o===x.s?'selected':''}>${esc(o)}</option>`).join('')}</select>`}${tr}</label>`;
  return `<button type="button" class="bx ${D?x.bad?m?'ok':'no':m?'wr':'':''}" data-a="ev-m" data-v="${x.k}" aria-pressed="${!!m}" ${D?'disabled':''}>${cap}<b>${esc(x.s)}</b>${tr}</button>`; }
function evrakView(){
  if (!ev) return `<p>Choose a document. First find the errors in a finished document, then fill in the same document yourself. You get a new ship and cargo each time.</p>${Object.keys(DOCN).map(d=>`<section class="lev"><h3>${DOCN[d][0]} <span class="mut">${DOCN[d][1]}</span></h3><p>${DOCD[d]}</p><div class="g2">${[['bul',"Find the errors"],['dol',"Fill in the document"]].map(([m,t])=>`<button data-a="ev-s" data-v="${d},${m}">${t}${eg.d?.[d+m]?`<small class="mut"> best ${eg.d[d+m]}</small>`:''}</button>`).join('')}</div></section>`).join('')}`;
  const D=ev.done, N=DOCN[ev.d], L=ev.f.filter(x=>ev.mode==='dol'?x.s!==x.v:x.bad||ev.mk[x.k]);
  return `<button class="lnk" data-a="ev-s" data-v="">Document list</button><h2>${ev.mode==='dol'?`${N[0]}: fill it in`:`${N[0]}: find the errors`}</h2>
  ${D?`<div class="note"><b>${D.p} / 100.</b> ${ev.mode==='dol'?L.length?`${ev.f.length-L.length} fields correct, ${L.length} fields wrong.`:"All fields are correct.":`You found ${D.hit} of ${D.bad} errors${D.wr?`, and marked ${D.wr} correct fields as wrong`:''}.`}</div>`:`<p>${ev.mode==='dol'?"Check the information and choose the right entry for each field.":"Compare the document with the information. Tap every field you think is wrong."}</p>`}
  <div class="evg"><div class="ref"><h3>The information you have</h3><table>${evRef(ev.d,ev.F).map(([a,b])=>`<tr><td>${a}</td><td>${esc(b)}</td></tr>`).join('')}</table></div><div class="ppr"><header><b>${N[1]}</b><span>${esc(ev.F.own)}</span></header><div class="bxs">${ev.f.map(evBox).join('')}</div></div></div>
  ${D?`${L.length?`<h3>Explanations</h3>${L.map(x=>`<p><b>${x.tr}.</b> ${ev.mode==='dol'?`Correct: ${esc(x.v)}. ${x.why}`:x.bad?`It said ${esc(x.s)}, the correct entry is ${esc(x.v)}. ${x.why}`:"This field was correct."}</p>`).join('')}`:''}<div class="row"><button class="pri g" data-a="ev-s" data-v="${ev.d},${ev.mode}">New document</button><button class="g" data-a="ev-s" data-v="${ev.d},${ev.mode==='dol'?'bul':'dol'}">${ev.mode==='dol'?"Find the errors":"Fill in the document"}</button></div>`:`<button class="pri" data-a="ev-c" style="width:100%;margin-top:14px">${ev.mode==='dol'?"Submit the document":"Finish checking"}</button>`}`;
}
/* ---------- Seferdeki konşimento ---------- */
// Acentenin yazdığı belgede bazen hata olur. İmzadan önce denetlemek oyuncuya kalır.
const VEK = { ves:["Ship",.004,"The ship name was wrong"], q:["Quantity",.012,"The quantity did not match the draft survey"], lp:["Ports",.007,"The discharge port was wrong"], dt:["Date loading was completed",.01,"The loading date was backdated"], frt:["How freight is recorded",.012,"It said “prepaid” before the freight was paid"] };
function vEvr(v){ if (v.ev) return v.ev; if (!acik('eks')||CARGOS[v.cg.cg].t==='pax') return v.ev={e:[],m:[]}; const r=rng(G.seed,v.cg.id,'evrak'), e=[]; if (r()<.55){ const K=Object.keys(VEK); e.push(K[Math.floor(r()*K.length)]); if (r()<.3){ const k=K[Math.floor(r()*K.length)]; if (!e.includes(k)) e.push(k); } } return v.ev={e,m:[]}; }
function vBL(v){ const E=vEvr(v), q=v.est.qty, d0=vCal(v).le, bad=k=>E.e.includes(k), fx=E.ck, W=k=>bad(k)&&!(fx&&E.m.includes(k)), oth=PORTS.find(p=>p.basin===PORT[v.cg.disch].basin&&p.id!==v.cg.disch)||PORTS[0];
  const R=[['ves',W('ves')?SHIPNAMES.find(x=>x!==v.ship&&x.length>4)||'Umut':v.ship],['q',`${CARGOS[v.cg.cg].n}, ${qt(v.cg.cg,W('q')?Math.round(q*1.04):q)}`],['lp',`${PORT[v.cg.load].name} – ${W('lp')?oth.name:PORT[v.cg.disch].name}`],['dt',date(W('dt')?d0-6:d0)],['frt',W('frt')?"Freight paid":"Payable as per charter party"]];
  return `<div class="bl ppr"><header><b>Bill of lading</b><span>${esc(G.company)}</span></header><div class="bxs">${R.map(([k,t])=>`<button class="bx ${fx?E.m.includes(k)?bad(k)?'ok':'wr':'':''}" data-a="vev" data-v="${k}" aria-pressed="${E.m.includes(k)}" ${fx?'disabled':''}><small>${VEK[k][0]}</small><b>${esc(t)}</b></button>`).join('')}</div><em id="stamp">SIGNED</em></div>`; }
function vEvrNote(v){ const E=vEvr(v); if (!E.ck) return `<p class="mut">Compare the bill of lading with the documents above. Tap a wrong field to have it corrected. If you sign a wrong document, you pay for it.</p>${E.m.length?`<button data-a="vev-c" style="width:100%;margin-bottom:10px">Have the ${E.m.length} field corrected</button>`:''}`;
  const h=E.m.filter(k=>E.e.includes(k)).length; return `<div class="note">${h?`<b class="good">Well spotted.</b> ${E.m.filter(k=>E.e.includes(k)).map(k=>VEK[k][2]).join('. ')}. The agent corrected the document.`:"<b>There was no error in the fields you marked.</b> The agent rewrote the document for nothing and charged $400."}</div>`; }
// imzada çağrılır: kaçan hatanın masrafı sefere yazılır
function evrSign(G,v){ const E=v.ev; if (!E||E.s) return; E.s=1; const mis=E.e.filter(k=>!(E.ck&&E.m.includes(k))); if (E.ck&&!E.m.some(k=>E.e.includes(k))) v.A.cost+=400; G.evr??={ok:0,n:0}; G.evr.n+=E.e.length; G.evr.ok+=E.e.length-mis.length; if (E.e.length&&!mis.length) v.rep+=.5;
  E.c=Math.round(mis.reduce((a,k)=>a+VEK[k][1],0)*v.est.gross/100)*100; E.mis=mis; if (E.c){ v.A.cost+=E.c; v.rep-=.5*mis.length; addErr(G,'evrak',E.c,`${v.ship} bill of lading: ${mis.map(k=>VEK[k][2].toLocaleLowerCase('en-US')).join(', ')}`); } }
const evrResult = v => v.ev?.mis?.length?`<div class="note"><b class="bad">Error missed in the bill of lading:</b> ${v.ev.mis.map(k=>VEK[k][2]).join('. ')}. The bank rejected the document and the correction cost ${usd(v.ev.c)}.</div>`:'';
const EVA = { 'ev-s'(v){ const [d,m]=v.split(','); if (d) startEv(d,m); else ev=null; egView(); start.scrollTop=0; }, 'ev-m'(k){ if (ev.done) return; ev.mk[k]=!ev.mk[k]; const b=start.querySelector(`[data-v="${k}"][data-a=ev-m]`); b?.setAttribute('aria-pressed',!!ev.mk[k]); }, 'ev-c'(){ evCheck(); },
  vev(k){ if (sail?.ph!=='doc') return; const E=vEvr(sail.v); if (E.ck) return; const i=E.m.indexOf(k); i<0?E.m.push(k):E.m.splice(i,1); render(true); }, 'vev-c'(){ if (sail?.ph!=='doc') return; const E=vEvr(sail.v); if (!E.m.length) return; E.ck=1; Ses?.ui?.(E.m.some(k=>E.e.includes(k))); save(); render(true); } };
start.addEventListener('change',e=>{ const k=e.target.dataset?.ev; if (k&&ev){ ev.f.find(x=>x.k===k).s=e.target.value; } });
