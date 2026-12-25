// Simgeler, gemi siluetleri ve katlanır bölümler: bütün ekranlar aynı çizgi kalınlığını ve aynı kutuyu kullanır.
const IKN={
  dig:'<circle cx="5" cy="12" r="1.600"/><circle cx="12" cy="12" r="1.600"/><circle cx="19" cy="12" r="1.600"/>',
  pat:'<circle cx="12" cy="7.500" r="4"/><path d="M4 21c0-5 3.500-7.500 8-7.500s8 2.500 8 7.500M12 13.500l-1.500 3L12 20l1.500-3.500z"/>',
  yol:'<path d="M2.500 15h19l-2.500 5H5z"/><path d="M5 15v-4h12l2 4M8 11V7h7v4M11.500 7V4M8 13h.1M11 13h.1M14 13h.1"/>',
  alb:'<path d="M5 3h14v18H5zM9 3v18"/><path d="M12.500 8h3.500M12.500 12h3.500"/>',
  ops:'<path d="M3 14.5h18l-2.4 5H5.6z"/><path d="M6 14.5V9.5h5v5M11 11h6v3.500M8.5 9.500V5"/>',
  mkt:'<path d="M3 4v16h18"/><path d="M6.5 15l4-5 3.5 3 5.5-7"/>',
  con:'<path d="M6 3h8.500L19 7.500V21H6z"/><path d="M14 3v5h5M9 12.500h7M9 16.500h4.5"/>',
  co:'<path d="M4 21V8l8-4v17M12 10h8v11M2.5 21h19"/><path d="M7 11.500h2M7 15.500h2M15 14h2M15 17.500h2"/>',
  rel:'<circle cx="8.5" cy="8" r="3.2"/><path d="M2.5 20c0-3.5 2.5-6 6-6s6 2.5 6 6"/><path d="M15.5 5.200a3 3 0 010 5.700M17 14.400c2.7.6 4.5 2.7 4.5 5.6"/>',
  law:'<path d="M12 3.500V20M7 20.500h10M4.5 6.500h15"/><path d="M4.5 6.500L2 13.500h5zM19.5 6.500L17 13.500h5z"/>',
  rep:'<path d="M4 20.500h16"/><path d="M6.5 17v-5M12 17V5M17.5 17V9"/>',
  help:'<circle cx="12" cy="12" r="9"/><path d="M9.3 9.500a2.7 2.7 0 115 1.500c-.9 1-2.3 1.4-2.3 3M12 17v.1"/>',
  yuk:'<path d="M3.5 8.500L12 4l8.5 4.500v8L12 21l-8.5-4.500z"/><path d="M3.5 8.500L12 13l8.5-4.500M12 13v8"/>',
  vinc:'<path d="M8 21V4h12M8 8L4 4h4M8 9l6-5M5 21h6"/><path d="M18 4v7M16 11h4v4h-4z"/>',
  dis:'<circle cx="12" cy="12" r="8.5"/><path d="M12 3.500c-5 5-5 12 0 17M12 3.500c5 5 5 12 0 17M3.5 12h17"/>',
  drone:'<circle cx="5.5" cy="6" r="2.5"/><circle cx="18.5" cy="6" r="2.5"/><circle cx="5.5" cy="18" r="2.5"/><circle cx="18.5" cy="18" r="2.5"/><path d="M7.3 7.800L10 10.500h4l2.7-2.700M7.3 16.200L10 13.500h4l2.7 2.700M10 10.500v3M14 10.500v3"/>',
  kopru:'<circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="1.5"/><path d="M12 2.500v8M12 13.500v8M2.5 12h8M13.5 12h8"/>',
  guverte:'<path d="M3 20h18M3 9h18"/><path d="M5 20V9M12 20V9M19 20V9M3 14.500h18"/>',
  sualti:'<path d="M2.5 6c2-2 4-2 6 0s4 2 6 0 4-2 7 0"/><path d="M5 14.500c3-3.5 8-3.5 11 0-3 3.5-8 3.5-11 0zM16 14.500l4-2.500v5zM8.5 14v.1"/>',
  yan:'<path d="M2.5 13h19l-2.5 5.500H5z"/><path d="M5 13V7h4v6M9 10h8v3"/>',
  sine:'<rect x="3" y="8.500" width="18" height="11.500" rx="1.500"/><path d="M3 8.500l1.500-4.500h15l1.500 4.500M8 4l-1.500 4.500M13 4l-1.500 4.500M18 4l-1.500 4.500"/><path d="M10.500 11.800l4 2.400-4 2.400z"/>',
  kus:'<path d="M12 2.500c3 3 4 6 4 9v8.500H8v-8.500c0-3 1-6 4-9z"/><path d="M8 15.500h8M12 8v4"/>',
  ses:'<path d="M4 9.500v5h3.500L12 19V5L7.5 9.500z"/><path d="M15.5 9a4.2 4.2 0 010 6M18 6.500a8 8 0 010 11"/>',
  kal:'<path d="M3 5h18v11.500H3zM8.5 20.500h7M12 16.500v4"/><path d="M7 13l3-3.5 2.5 2.5 2-2 2.5 3"/>',
  ds:'<path d="M4 18a9 9 0 1116 0"/><path d="M12 15l4-5M7 14h.1M9 9.500h.1M17.5 14h.1"/>',
  map:'<path d="M3 6.500l6-2.5 6 2.5 6-2.500v13.500l-6 2.5-6-2.5-6 2.500z"/><path d="M9 4v13.500M15 6.500V20"/>',
  foto:'<path d="M3 7.500h4.500L9 5h6l1.5 2.500H21V19H3z"/><circle cx="12" cy="13" r="3.5"/>',
  tam:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  yon:'<path d="M4 7h9M18 7h2M4 12h2M11 12h9M4 17h7M16 17h4"/><circle cx="15.5" cy="7" r="2"/><circle cx="8.5" cy="12" r="2"/><circle cx="13.5" cy="17" r="2"/>',
  al:'<path d="M4 8.500h15l-3.5-4M20 15.500H5l3.5 4"/>',
  kim:'<path d="M5 21V3.500M5 4.500h13.500l-3 4 3 4H5"/>',
  ter:'<path d="M14.5 6.500a4.5 4.5 0 00-6 5.500L3.5 17 7 20.500l5-5a4.5 4.5 0 005.5-6L14.5 12 12 9.500z"/>',
  trm:'<circle cx="12" cy="5" r="2"/><path d="M12 7v14M8 10.500h8M4 13.500c0 4.5 3.5 7.5 8 7.500s8-3 8-7.5"/>',
  fin:'<path d="M3 9.500L12 4l9 5.500zM3.5 20.500h17"/><path d="M6 12.500V17M10 12.500V17M14 12.500V17M18 12.500V17"/>',
  pos:'<path d="M3 5.500h18v13H3z"/><path d="M3.5 6.500L12 13l8.5-6.5"/>',
  gaz:'<path d="M4 4.500h13v15H6a2 2 0 01-2-2zM17 9h3.500v8.500a2 2 0 01-3.5 1.3"/><path d="M7 8h7M7 11.500h7M7 15h4"/>',
};
IKN.gem=IKN.yan;
IKN.bah='<path d="M2.5 10.5h19M6 10.5L7.5 4.5c1.5-1.2 3 .3 4.5.3s3-1.5 4.5-.3L18 10.5"/><circle cx="8.3" cy="15.5" r="2.5"/><circle cx="15.7" cy="15.5" r="2.5"/><path d="M10.8 15.2h2.4M9.5 20.5h5"/>';
const ikon=k=>IKN[k]?`<svg class="ik" viewBox="0 0 24 24" aria-hidden="true">${IKN[k]}</svg>`:'';

/* Gemi siluetleri: 96x34 kutu, gövde her tipte aynı, güverte üstü tipe göre değişir. Renk şirketin gövde rengidir. */
const kutu=(x,y,w,h,s='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" ${s}/>`, KUL=(x=8,h=13)=>kutu(x,20-h,11,h)+kutu(x+2,16-h,4,5), TKR=(a,n,w,f)=>Array.from({length:n},(_,i)=>f(a+i*w,i)).join('');
const USTU={
  bulk:()=>KUL()+TKR(24,5,12,x=>kutu(x,17.5,9,2.5)),
  vinc:()=>KUL()+TKR(24,5,12,x=>kutu(x,17.5,9,2.5))+TKR(34.5,3,18,x=>`<path d="M${x-1} 20V7h2l12 4.5-12-2V20z"/>`),
  mpp:()=>KUL()+kutu(24,17,58,3)+TKR(34,2,24,x=>`<path d="M${x-1.5} 20V4h3l17 5-17-2V20z"/>`),
  heavy:()=>kutu(74,6,10,14)+kutu(8,10,5,10)+kutu(17,17,6,3)+'<path d="M28 20V9h5l3-5h10l3 5h5v11z" opacity=".55"/>',
  cont:()=>KUL(20,16)+TKR(6,2,6.5,x=>kutu(x,11,5.5,9,'opacity=".7"'))+TKR(34,8,6.5,(x,i)=>kutu(x,i%3?8:11,5.5,i%3?12:9,`opacity="${i%2?.55:.8}"`)),
  tank:()=>KUL()+kutu(22,17.8,64,1.2)+kutu(50,13,1.8,7)+kutu(56,13,1.8,7)+'<path d="M48 12h12v1.500H48z"/>',
  lpg:()=>KUL()+TKR(24,3,18,x=>kutu(x,13.5,15,6.5,'rx="3"')),
  lng:()=>KUL()+TKR(31,4,14.5,x=>`<circle cx="${x}" cy="17" r="6.5"/>`),
  pctc:()=>'<path d="M6 20V6h74l7 6v8z"/>'+kutu(70,3,9,3)+kutu(20,2.5,5,3.5),
  roro:()=>'<path d="M30 20v-9h50l6 5v4z"/>'+kutu(8,16.5,20,3.5,'opacity=".6"')+kutu(64,6,14,5)+kutu(40,5,4,6),
  reefer:()=>KUL()+TKR(24,4,14.5,x=>kutu(x,14.5,11.5,5.5,'opacity=".75"')),
  live:()=>KUL(8,14)+TKR(8,3,3.6,y=>kutu(22,y+1,58,2.2)),
  cruise:()=>'<path d="M8 20v-5h70l8 5z"/>'+kutu(12,10.5,62,3.7)+kutu(18,6.2,52,3.5)+kutu(28,1.5,6,4),
};
const gemSim=(c,r)=>`<svg class="gs" viewBox="0 0 96 34" aria-hidden="true"><g class="gu">${(USTU[c.m==='bulk'?c.id===0||c.id===1||c.id===4?'vinc':'bulk':c.m]||USTU.bulk)()}</g><path d="M3 20h90l-6 11H8z" style="fill:${r||c.col}"/><path d="M6.2 28h82.400l-1.6 3H8z" fill="#a5341f"/></svg>`;

// Katlanır bölüm: başlık hep görünür, içerik istenince açılır. Açık kalan bölüm ekran yenilenince de açık kalır.
const katla=(id,t,ic,oz='')=>`<details class="kat" data-kat="${id}" ${(U.kat??={})[id]?'open':''}><summary><b>${t}</b>${oz?`<span>${oz}</span>`:''}</summary><div>${ic}</div></details>`;
document.addEventListener('toggle',e=>{ const k=e.target.dataset?.kat; if (!k) return; (U.kat??={})[k]=e.target.open?1:0; if (e.target.open) drawChs?.(); },true);

/* Piyasa kutucuklarındaki küçük çizgi */
const kucukCiz=v=>{ const lo=Math.min(...v), hi=Math.max(...v), P=v.map((y,i)=>`${(2+i*96/(v.length-1||1)).toFixed(1)},${(22-(y-lo)/(hi-lo||1)*18).toFixed(1)}`); return `<svg class="kc" viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true"><polyline points="${P.join(' ')}"/></svg>`; };
