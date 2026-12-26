// Gerçek dönemlerden senaryolar ve eğitmenin çıkarabileceği krizler.
// Endeksler dönemin gidişini izler, düzeyler oyun ölçeğine göre temsilîdir (1 = oyunun normal kirası).
// y: başlangıç yılı, lv: başlangıç kredisi / filo değeri, tc: gemi grubuna göre çeyreklik çarpanlar, sh: {çeyrek: kriz}
const SCEN = [
  { id:'2008', n:"The 2008 freight crash", y:2008, rounds:8, fl:12, lv:.34, s:"The highest dry bulk rates in history, then a fall of more than 90% within months.",
    tc:{ bulk:[2.2,2.8,1.9,.45,.62,.95,1,1.12], tank:[1.4,1.7,1.5,1,.72,.62,.64,.72], cont:[1.15,1.15,1,.7,.55,.48,.48,.5], def:[1.3,1.4,1.25,.85,.7,.66,.7,.75] },
    fuel:[560,680,740,330,300,400,470,500], war:[.08,.08,.1,.12,.12,.12,.12,.12], sh:{ 2:'credit', 4:'piracy' },
    news:[["China cannot get enough ore","Dry bulk rates are at record levels and so are ship values. Everyone is buying ships."],["The BDI broke its record","The Baltic Dry Index reached 11,793 points on 20 May 2008. Capesize rates briefly hit 233,000 dollars a day."],["Lehman Brothers collapsed","Panic began on 15 September and banks are not opening letters of credit. There is cargo, but no payment guarantee."],["Freight crashed","The BDI fell to 663 points in early December. Many ships cannot even cover their operating costs."],["Charterers are walking away","Ships fixed at high rates are being returned early. Piracy is rising in the Gulf of Aden."],["China’s stimulus package worked","Iron ore imports are recovering and rates are close to break-even."],["Old ships go for scrap","Oversupply continues. Those with cash are buying ships cheaply."],["A cautious recovery","The market has left the bottom behind, but new ships are about to be delivered."]],
    ders:"Companies that fixed long charters at the top and borrowed little survived. Those that bought ships on credit at the top went under." },
  { id:'covid', n:"The pandemic and the container boom", y:2020, rounds:12, fl:4, lv:.5, s:"The standstill of 2020, the record container rates of 2021 and the sharp turn at the end of 2022.",
    tc:{ cont:[.9,.75,1.05,1.6,2.1,2.8,3.4,3.4,3.4,3,1.9,1], bulk:[.72,.68,1,.95,1.2,1.6,2,1.7,1.25,1.45,1,.95], tank:[1.4,2.2,.9,.55,.55,.55,.58,.68,.8,1.5,1.9,2.1], gas:[1,.8,1,1.6,1.1,1,1.2,1.5,1,1.2,2.1,2.4], roro:[.9,.55,.7,.9,1,1.2,1.4,1.6,1.8,2,2.2,2.3], gen:[.8,.72,.8,.95,1.2,1.5,1.9,2,2,1.9,1.6,1.3], def:[1,.95,1,1,1.05,1.1,1.2,1.3,1.35,1.3,1.2,1.1], 21:[.85,.4,.38,.38,.38,.4,.48,.52,.55,.75,.88,.92] },
    fuel:[560,290,330,370,470,520,560,610,760,980,760,650], war:[.1,.1,.1,.1,.1,.1,.1,.1,.25,.25,.2,.2], sh:{ 1:'crewq', 4:'ever', 7:'conges' },
    news:[["Outbreak in Wuhan","Chinese factories closed and container sailings are being cancelled."],["The world shut down","Ports do not allow crew changes. Cheap oil is being stored in tankers."],["The age of shopping from home","Consumers spend on goods, not services, and container demand is back."],["No empty containers to be found","Boxes piled up in the wrong ports and freight is rising fast."],["Ever Given in Suez","The 400-metre ship ran aground on 23 March 2021. The canal stayed closed for six days."],["Port queues","Ships are waiting at anchor off California and rates have multiplied."],["Charterers fix for years","Container ships are being chartered for several years at record rates."],["Record congestion","The effective supply of ships is low and every voyage takes longer."],["The SCFI passed 5,000","The Shanghai container index peaked in January 2022. War broke out in the Black Sea in February."],["Fuel broke its record","Low-sulphur fuel went above a thousand dollars per ton."],["Demand hit the brakes","Warehouses are full and container freight falls every week."],["The bubble burst","In December 2022 the SCFI is 74% below its peak. Charter rates fell to a third within months."]],
    ders:"Those who fixed long charters in the boom were protected from the fall at the end of 2022. Those who bought ships at peak prices lost value." },
  { id:'suez', n:"Suez closed, the Red Sea crisis", y:2023, rounds:8, fl:0, lv:.55, s:"One year of normal trade, then attacks in the Red Sea and a fleet sailing around the Cape.",
    tc:{ cont:[.8,.85,.8,.75,1.4,1.85,2.1,1.7], tank:[1.6,1.3,1.1,1.25,1.5,1.4,1.15,1], bulk:[.75,.88,.88,1.12,1.15,1.1,1.05,.92], gas:[1.2,1.3,1.6,1.6,1,.9,.86,.78], roro:[2,2.1,2.1,2,1.9,1.7,1.4,1.2], def:[1,1,1,1,1.1,1.1,1.05,1] },
    fuel:[640,590,630,650,640,620,600,570], war:[.1,.1,.1,.35,.85,.85,.8,.75], sh:{ 4:'redsea' },
    news:[["A calm start","The container market has come down from its pandemic peak. Suez is working at full capacity."],["The canal is close to a record","Suez transits peaked in the spring of 2023."],["Low water in Panama","Gatun Lake is low and the number of transits is being cut."],["First attacks in the Red Sea","Merchant ships were targeted in November and December. The big lines began to leave Suez."],["The fleet turned to the Cape","Asia to Europe takes about 10 days longer. The war risk premium shot up."],["Suez transits fell by 70%","By June 2024 container ships had almost left the Gulf of Aden. Traffic around the Cape rose by 89%."],["The long way swallows ships","The detour raised demand for container ships by about 12%."],["New ships close the gap","Newly delivered ships are pushing rates down and the canal is still risky."]],
    ders:"When the canal closes, demand for ships rises without more cargo because ton-miles grow. The winners were those who changed their routes and fuel plans quickly. In reality the canal stayed officially open. In the game it counts as closed to merchant ships." },
];
const scenOf = id => SCEN.find(s => s.id === id) || (id?.startsWith?.('X:') ? scenDec(id) : null);
/* Krizler. dur: kaç çeyrek sürer (etki her çeyrek yarılanır, kapanmalar sürer). tc: gruba göre kira çarpanı */
const SHOCKS = {
  storm:{ n:"Storm season", d:"One low after another is crossing the oceans. Heavy weather is twice as likely.", dur:1, storm:2.1 },
  strikeN:{ n:"Port strike in northern Europe", d:"Workers in North Sea and Baltic ports have stopped work. A delay of 5 days is expected at each port. Strike time does not count as laytime.", dur:1, delay:{ nwe:5, bal:5 } },
  strikeM:{ n:"Port strike in the Mediterranean", d:"There is a 4-day queue in Mediterranean and Black Sea ports. Strike time does not count as laytime.", dur:1, delay:{ med:4, blk:4 } },
  fuel:{ n:"Big rise in fuel prices", d:"A refinery outage made ship fuel 40% more expensive. Recalculate your speed.", dur:2, b:1.4 },
  suez:{ n:"The Suez Canal is closed", d:"Transits have stopped. Routes now go around the Cape and the supply of ships is tighter.", dur:2, close:1, tc:{ def:1.12, cont:1.4, tank:1.2 } },
  panama:{ n:"Drought in Panama", d:"There is no water left in Gatun Lake. In the game the canal is closed for now.", dur:2, close:2, tc:{ def:1.05, gas:1.25, cont:1.15 } },
  crash:{ n:"Freight crash", d:"Industrial production stopped. Rates fell by 35% in every ship group.", dur:2, tc:{ def:.65 } },
  boom:{ n:"Demand boom", d:"Stocks ran out and buyers are looking for ships. Rates rose by 40%.", dur:2, tc:{ def:1.4 } },
  credit:{ n:"Credit crisis", d:"Banks cut their limits and added 4 points to interest. Some charterers broke long charters.", dur:3, ltv:.5, ir:.04 },
  piracy:{ n:"Piracy alert", d:"Attacks increased in the Gulf of Aden, the Gulf of Guinea and the Singapore Strait. Do not forget to choose a security package.", dur:2, pir:4 },
  war:{ n:"The war risk premium shot up", d:"The extra premium for passing the Red Sea and Hormuz rose to 1% of the ship’s value.", dur:2, war:1 },
  savas:{ n:"War breaks out in the Gulf", d:"Merchant ships came under fire in the Strait of Hormuz. The additional premium rose to 1% of the ship's value, fuel became 25% dearer, and tanker and gas carrier hire went up.", dur:2, war:1, b:1.25, tc:{ def:1, tank:1.3, gas:1.25 } },
  psc:{ n:"Port inspection campaign", d:"Port states started strict inspections with a focus on fire safety. Badly maintained ships will be detained.", dur:1, psc:3 },
  // yalnızca senaryolarda
  ever:{ n:"Ever Given blocked the canal", d:"Ships heading for Suez wait six days.", dur:1, swait:6, hid:1 },
  conges:{ n:"Port congestion", d:"The average queue in North American ports is 6 days. Waiting in the queue counts as laytime.", dur:2, wib:1, delay:{ use:4, nop:6, usg:3 }, hid:1 },
  crewq:{ n:"Quarantine", d:"Health checks at European and Asian ports take 2 days.", dur:2, delay:{ med:2, nwe:2, chn:2, jpk:2 }, hid:1 },
  redsea:{ n:"Red Sea crisis", d:"Suez is not considered safe. All ships sail around the Cape.", dur:4, close:1, hid:1 },
};
// karnede sayılan hata türleri
const ERRS = {
  avarya:["General average share missed","Take an average bond and a guarantee before you deliver the cargo. Separate deliberate sacrifice from accidental damage."],
  teklif:["Freight left on the table","The charterer could have paid more. Open your first counter high, give reasons and be patient until the final offer."],
  secim:["A better cargo was missed","When choosing a cargo, compare the TCEs in the whole list, not just the freight."],
  hiz:["Wrong speed","Try different speeds to find the highest TCE. Slow down when fuel is expensive and speed up in a strong market."],
  bos:["Idle ship","Find a cargo or a time charter for every ship before the quarter closes."],
  risk:["Unnecessary risk","Half a day gained in an incident does not cover the cost of an accident."],
  laycan:["Missed laycan","Add a weather margin to the ballast time and avoid cargoes you may be late for."],
  evrak:["Signing a wrong bill of lading","Before signing, compare the document with the draft survey, the contract and the statement of facts. Have wrong fields corrected."],
  loi:["Clean bill of lading against a letter of indemnity","Write the remark on the document. An LOI is invalid in most courts and also costs you your P&I cover."],
  soz:["Contract not performed","Load the cargoes you signed for on time and keep a ship for the long-term contract."],
  acente:["Unchecked port account","Compare the final account with the statement of facts and the vouchers, and dispute any item that does not match."],
  hukuk:["Wrong defence","Read the facts first. With the same damage, the seaworthiness of the ship changes the result."],
  nakit:["Cash shortage and expensive debt","Keep at least one quarter of costs in cash and consider selling a ship before you go to the loan shark."],
  denetim:["Ship detained in port","Raise the maintenance level and fix deficiencies without arguing with the inspector."],
  guven:["Risky passage without protection","Take at least the BMP measures when crossing a pirate area."],
};
