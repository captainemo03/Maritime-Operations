// Altı yeni karakter: deniz avukatı, çarkçıbaşı, rakip armatör, stajyer, liman denetçisi ve bankacı.
// Sesli okunan sözlerde ad ve değişen rakam geçmez. Ziyaret olayları KRKO tablosuna eklenir (karakter.js), yerinde söylenen sözler KRZ içindedir.
Object.assign(KRK,{
  nermin:{ n:"Nermin, Attorney", u:"Maritime lawyer", f:'nermin' }, temel:{ n:"Chief Temel", u:"Chief engineer", f:'temel' }, korkut:{ n:"Mr Korkut", u:"Rival shipowner", f:'korkut' },
  ece:{ n:"Ece the Cadet", u:"Deck cadet", f:'ece' }, collins:{ n:'Mr. Collins', u:"Port state inspector", f:'collins' }, sevda:{ n:"Ms Sevda", u:"Bank manager", f:'sevda' },
});
const KRZ = {
  nermin:{ dava:"I have read the facts. The path I marked is the strongest. This sentence is also on the invoice.", gec:"Charterers dislike surprises and courts hate them. Give notice before you arrive.", var:"You have written proof. Terminate, and leave the rest to me and my invoice.", yok:"If the cargo is on its way, termination will backfire. Wait, the clock is running in your favour.", thk:"An arbitrator looks at documents, not tears. Keep the paper that hurts you off the table." },
  temel:{ ariza:"Och, I told ye that noise was nae good! Check the gauges, I’ll fetch the spanner.", tamam:"That’s her sorted, laddie! The engine’s made peace, she even winked at me." },
  korkut:{ yuk:"That was a lovely cargo. I use the past tense because it is mine now.", hisse:"I am collecting your shares. Save me a comfortable chair at the general meeting." },
  collins:{ gel:"Good morning. I have my torch and I am in no hurry. Rust first, tea later.", tut:"This ship is not leaving today. I did not look for the rust, the rust found me.", az:"There are a few small deficiencies. I said small, I did not say unimportant.", gec:"I found nothing at all. I shall change my torch battery and come back." },
  sevda:{ gel:"Welcome, my dear. The rate is low, the tea is hot and the print is a little small.", miss:"The instalment never came, my dear. I am not cross, but our legal department would love to meet you." },
};
// sart: yalnız bu durumda gelir. once: 1 ise öbür ziyaretçilerden önce gelir. ac: soru sorulan olayda doğru cevabın sırası ve açıklaması
KRKO.push(
  { id:'kucuk', w:'nermin', s:'dusun', t:"I read the small print of your contract. My coffee went cold and my law warmed up.", o:[
    ["Have the clause corrected","You pay the lawyer and the loophole closes.",{c:-35,i:1},[1,[[.8,"The charterer meant to sue under that clause and could not. I have invoiced your joy too.",{c:90,r:2},'iyi'],[.2,"The other lawyer read it as well. Both sides are right and we are both expensive.",{c:-15},'notr']]]],
    ["Leave it as it is","It costs nothing and the clause stays.",{i:-1},[1,[[.45,"Nothing went wrong. Sadly, I cannot invoice luck.",{},'dusun'],[.55,"I told you so. Saying “I told you so” is charged separately.",{c:-110,r:-1},'notr']]]] ] },
  { id:'ses', w:'temel', s:'saskin', once:1, sart:G=>G.ships.some(s=>!s.bb&&s.cond<74), t:"Laddie, the engine’s in a huff wi’ me. That noise is nae good. Shall I stop and take a look?", o:[
    ["Stop and look","Repairs cost money, but the engine recovers.",{c:-60,k:6,i:1},[1,[[.8,"I stripped her, wiped her and said sorry. Now she runs like she’s dancing a reel.",{k:3,m:3},'iyi'],[.2,"The noise was comin’ frae the radio! Never mind, the engine got a wash.",{k:2},'saskin']]]],
    ["Carry on to the next port","It costs nothing. The engine may fail on the next voyage.",{i:-1},[1,[[.5,"Ye didnae listen. The engine’s askin’ after ye, what do I tell her?",{c:-50,k:-4},'kizgin'],[.5,"She managed this time. But she gave me such a look, I couldnae sleep.",{m:-2},'dusun']]]] ] },
  { id:'yag', w:'temel', s:'kizgin', t:"They’ve bought cheap oil! If I give her that, she’ll never speak to me again.", o:[
    ["Buy good oil","It costs a little more.",{c:-45,i:1},[1,[[.8,"The engine said thank you. Only I ken how she says it.",{k:5},'iyi'],[.2,"Good oil’s awfy dear! But the bearing’s in fine shape.",{k:3},'notr']]]],
    ["Carry on with cheap oil","You save money today.",{c:20,i:-1},[1,[[.4,"Nothing happened, laddie. But the engine hasnae forgotten, and neither have I.",{},'dusun'],[.6,"The bearing seized! I talked to her for three days before she came round.",{c:-130,k:-5},'uzgun']]]] ] },
  { id:'muze', w:'korkut', s:'iyi', t:"Do you run ships or a museum? Sell me your fleet and stop worrying about tickets.", o:[
    ["Decline politely","The door stays open.",{r:1},[1,[[.6,"I had your refusal framed. I collect funny things.",{r:1},'iyi'],[.4,"You refused, so I took your best customer out to dinner.",{c:-60},'iyi']]]],
    ["Say “See you in the market”","The crew is proud and Mr Korkut is cross.",{m:4,i:-1},[1,[[.5,"You did well this quarter. Luck, of course. What else could it be?",{c:70,r:2},'kizgin'],[.5,"So we met. I took the cargo and left you the view.",{c:-70},'iyi']]]] ] },
  { id:'anlas', w:'korkut', s:'dusun', sart:G=>G.q>=2, t:"Competition is tiring. Shall we quietly raise the price on this route together?", o:[
    ["Refuse and tell the competition authority","Secret price fixing is illegal.",{r:2,i:-2},[1,[[.8,"Inspectors are at my door. I took your honesty for an act, and it was real.",{c:40,r:3},'kizgin'],[.2,"They found no proof. But I wrote your name in my book.",{},'kizgin']]]],
    ["Make the deal","It pays at once and it is illegal.",{c:120,i:1},[2,[[.3,"Nobody found out. If they had, I would have talked first.",{r:-1},'iyi'],[.7,"The authority raided us. I applied for leniency first, so the fine is all yours.",{c:-330,r:-10},'iyi']]]] ] },
  { id:'laycan', w:'ece', s:'dusun', ac:[1,"Laycan is the range of dates in which the ship must reach the loading port. If she misses the last day, the charterer may cancel."], t:"What does laycan mean? I asked the captain and got tea instead of an answer.", o:[
    ["The tea break in port",'',{},[1,[[1,"I wrote that in my notebook. The whole deck laughed for a week.",{m:3,r:-1},'uzgun']]]],
    ["The dates in which the ship must arrive to load",'',{i:1},[1,[[1,"I wrote it down and underlined it. Even the captain came to look!",{m:3,r:1},'iyi']]]],
    ["The lifeboat crew",'',{},[1,[[1,"I wrote that in my notebook. The whole deck laughed for a week.",{m:3,r:-1},'uzgun']]]] ] },
  { id:'tce', w:'ece', s:'saskin', ac:[0,"TCE is the freight minus fuel, port and canal costs, divided by the days of the voyage. That is how we compare different cargoes."], t:"Why are daily earnings smaller than the freight? Who ate the difference?", o:[
    ["Fuel and port costs come off and the rest is divided by days",'',{i:1},[1,[[1,"I did the sum and it matched! Accounts now look at me with suspicion.",{c:20,m:2},'iyi']]]],
    ["The captain takes pocket money",'',{},[1,[[1,"I went and asked directly. Now I eat lunch alone.",{m:-2},'uzgun']]]],
    ["Accounts got the sum wrong",'',{},[1,[[1,"I went and asked directly. Now I eat lunch alone.",{m:-2},'uzgun']]]] ] },
  { id:'marka', w:'ece', s:'iyi', ac:[2,"The load line on the hull is the deepest the ship may safely sit. A ship loaded past it cannot sail and is fined."], t:"What if we loaded a little more? The water still looks far away to me.", o:[
    ["Nothing, let us load it",'',{},[1,[[1,"The inspector saw the line before I did. My name is in the notebook too.",{c:-60,r:-2},'uzgun']]]],
    ["The ship goes faster",'',{},[1,[[1,"The inspector saw the line before I did. My name is in the notebook too.",{c:-60,r:-2},'uzgun']]]],
    ["We would pass the load line and the ship could not sail",'',{i:1},[1,[[1,"I read the line and the captain read the same. Today is my holiday!",{m:3,r:1},'iyi']]]] ] },
  { id:'fener', w:'collins', s:'notr', sart:G=>G.q>=1, t:"May I look round your ship unannounced? If you say no, I will write that down too.", o:[
    ["Please do, every door is open","The ship is seen as she is.",{i:1},[1,[[.7,"I wrote “model ship” in the report. My hand shook, I am not used to it.",{r:4},'iyi'],[.3,"I found rust behind the refrigerator. It was a wonderful day.",{c:-45,r:-1},'iyi']]]],
    ["Ask for a day and prepare the ship","You pay for cleaning and paint.",{c:-30,k:2},[1,[[.75,"Everything smells of paint. I wondered what was under it, but you passed.",{r:2},'dusun'],[.25,"I leaned on wet paint. My jacket is now part of the report.",{c:-20,r:-2},'kizgin']]]],
    ["Give an expensive pen as a gift","A gift to an inspector counts as a bribe.",{c:-5,i:-2},[1,[[1,"The first thing I wrote with the pen was your attempted bribe. It writes nicely.",{c:-160,r:-8},'kizgin']]]] ] },
  { id:'limit', w:'sevda', s:'iyi', t:"My dear customer, I opened a special limit for you. The terms are on the back in tiny print.", o:[
    ["Read the small print first","It takes you an evening.",{i:-1},[1,[[.8,"So you read it. You are the first, so I waived the filing fee, my dear.",{c:70,r:1},'saskin'],[.2,"We do not pay for your glasses, my dear. That was on the back too.",{c:-5},'iyi']]]],
    ["Sign at once","The money comes today and the repayment comes later.",{c:150,i:2},[1,[[.3,"The debt is settled with no charges. I was surprised too, my dear.",{c:-150},'saskin'],[.7,"Did you miss the last clause? Never mind, my dear, we printed it large on the bill.",{c:-250},'iyi']]]],
    ["Say thank you and take no limit","Nothing is tied up.",{},null] ] },
);

/* ---------- Karakterlerin oyundaki işleri ---------- */
// Kararın yan etkisi: Temel dinlenmezse sıradaki seferde makine arızası çıkar
function krkYan(G,E,o){ if (E.id==='ses'&&o===1) G.tml=1; if (E.ac) G.kar.ac={ q:G.q, id:E.id, ok:o===E.ac[0] }; }
// Çeyrek başı: Korkut Bey bazen en iyi yükü kapar, şirket halka açıksa hisse toplar
function kdTur(G){ G.kork=null; if (!G.solo||G.over||G.bust||G.ilk||G.q<1||kapali(G,'rel',2)) return; const r=rng(G.seed,'korkut',G.q), a=r(), b=r(), iy=krkIy(G,'korkut');
  if (a<.3-iy*.06){ const s=G.ships.filter(x=>qEnd(G)-x.avail>20).sort((x,y)=>x.avail-y.avail)[0], m=mk(G), L=s?cargoesFor(G,s).filter(c=>!c.coa&&!G.nego[c.id]&&!fits(s,c)).map(c=>({c,x:calc(s,c,c.open,defOpt(s),m)})).filter(z=>!z.x.late&&!z.x.blocked).sort((p,q)=>q.x.tce-p.x.tce):[]; if (L.length>=5){ const c=L[0].c; G.taken[c.id]='rakip'; G.kork={ q:G.q, g:c.cg, a:c.load, b:c.disch }; } }
  const B=G.brs; if (B?.ipo&&B.hlk>0){ B.kor=Math.min(B.hlk,(B.kor||0)+3+Math.round(b*3)); if (B.kor>=KORP) B.gv=clamp(B.gv-4,0,100); } }
const KORP=20; // Korkut Bey'in genel kurulda size karşı oy kullanmaya başladığı pay, yüzde
const korPay = G => Math.min(G.brs?.kor||0,G.brs?.hlk||0), korFiy = (G,n) => brsX(G).px.b*n/100*1.1;
function korAl(G){ const B=brsX(G), n=Math.min(5,korPay(G)), c=korFiy(G,n); if (!(n>0)||G.cash<c||G.crisis||G.over) return 0; G.cash-=c; B.kor=korPay(G)-n; B.hlk-=n; B.gv=clamp(B.gv+n*.8,0,100); if (biz(G)>=50) B.uy=0; return c; }
// Nermin'in görüşü: bir kez ödenir, o dosyada açık kalır
const nerPay = G => -krkPara(G,-12), nerVar = (G,k) => (G.nrm||[]).includes(k);
function nerSor(G,k){ const c=nerPay(G); if (nerVar(G,k)||G.cash<c||G.over) return 0; G.cash-=c; G.qx.law=(G.qx.law||0)+c; (G.nrm??=[]).push(k); return c; }

/* ---------- Ekran ---------- */
const kdSoz = (w,k,mood='notr') => yuzSay(KRK[w].f,mood,KRK[w].n,KRZ[w][k]);
const nerKutu = (k,soz) => nerVar(G,k)?`<div class="note">${kdSoz('nermin',soz)}</div>`:`<p><button data-a="ner" data-v="${esc(k)}" ${G.cash<nerPay(G)?'disabled':''}>Ask Nermin the lawyer, ${usd(nerPay(G))}</button></p>`;
const kdYaz = () => `<button data-a="kd-t">Got it</button>`;
function kdBox(){ if (sail||G.over||G.bust) return ''; const A=G.kar?.ac, k=G.kork; let h='';
  if (A&&A.q===G.q&&!A.gor){ const E=KRKO.find(e=>e.id===A.id); h+=`<section class="note krkb" aria-label="Ece’s notebook"><p><b>${A.ok?"<span class=\"good\">Correct answer.</span>":"<span class=\"bad\">That answer is wrong.</span>"}</b> ${E.ac[1]}</p>${kdYaz()}</section>`; }
  if (k&&k.q===G.q&&!k.gor) h+=`<section class="note krkb" aria-label="Mr Korkut">${kdSoz('korkut','yuk','iyi')}<p class="mut">Cargo taken: ${lc(CARGOS[k.g].n)}, ${PORT[k.a].name} – ${PORT[k.b].name}.</p>${kdYaz()}</section>`; return h; }
function korKutu(){ const n=korPay(G); if (!n) return ''; const z=Math.min(5,n), c=korFiy(G,z); return `<section class="note" aria-label="Mr Korkut">${kdSoz('korkut','hisse',n>=KORP?'iyi':'dusun')}<p>Mr Korkut’s stake is <b>${pct(n/100)}</b>. ${n>=KORP?"They vote against you at the general meeting and shareholder confidence falls every quarter.":`At ${pct(KORP/100)} they start voting against you at the general meeting.`}</p><button data-a="kor-al" ${G.cash<c||G.crisis?'disabled':''}>Buy ${pct(z/100)} from Mr Korkut, ${mln(c,2)}</button></section>`; }
const KDA = { 'kd-t'(){ if (G.kar?.ac) G.kar.ac.gor=1; if (G.kork) G.kork.gor=1; save(); render(true); }, ner(k){ const c=nerSor(G,k); if (c) toast(`Nermin wrote an opinion, ${usd(c)}`); save(); render(true); }, 'kor-al'(){ const c=korAl(G); if (c) toast(`Shares bought from Mr Korkut, ${mln(c,2)}`); save(); render(true); } };
