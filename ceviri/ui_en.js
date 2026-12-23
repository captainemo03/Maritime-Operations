
/* İngilizcede tekil sayı: "1 quarters" yerine "1 quarter" */
{ const re=/(^|[^\d.,])1 (quarter|day|hour|ship|voyage|accident|round|player|team|fixture|field|error|mission|lifting|case|point|point|knot|mile|ton|percent)s\b/g, fix=n=>{ const t=n.data; if (!/1 [a-z]+s\b/.test(t)) return; const u=t.replace(re,'$11 $2').replace(/(^|[^\d.,])1 cargoes\b/g,'$11 cargo'); if (u!==t) n.data=u; }, walk=n=>{ if (n.nodeType===3) return fix(n); const w=document.createTreeWalker(n,4); while (w.nextNode()) fix(w.currentNode); };
  new MutationObserver(L=>{ for (const m of L) for (const n of m.addedNodes) if (n.nodeType===1||n.nodeType===3) walk(n); }).observe(document.querySelector('#app'),{childList:true,subtree:true}); walk(document.querySelector('#app')); }
