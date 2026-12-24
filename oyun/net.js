// Takım modunun ortak veri katmanı. İki taşıyıcı aynı arayüzü sunar:
// claude.ai üzerinde sayfanın veritabanı, sınıf ağında sunucu.js.
// Kural: bir kaydı ilk yazan sahibi olur; claim() yalnızca kayıt yoksa başarır.
const Net = (() => {
  let api = null;
  const local = k => { try { return localStorage.getItem(k); } catch(e) { return null; } };
  function clientKey(){ let k = local('navlun-key'); if (!k) { k = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2,'0')).join(''); try { localStorage.setItem('navlun-key', k); } catch(e) {} } return k; }
  function server(){
    const key = clientKey(), me = 't' + key.slice(0,10), docs = {}, subs = new Set(); let es = null, room = '';
    const call = async (op, path, data) => { const r = await fetch('/api/'+op, { method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify({ path, data, key }) }); if (!r.ok) throw new Error('sunucu '+r.status); return r.json(); };
    const listen = path => { const c = path.split('/')[1]; if (es && c === room) return; es?.close(); room = c; for (const k in docs) delete docs[k]; es = new EventSource('/api/events?room='+encodeURIComponent(c)); es.onmessage = e => { const m = JSON.parse(e.data); for (const [p,d] of m) docs[p] = d; subs.forEach(f => f(m.map(x => x[0]))); }; };
    return { kind:'sunucu', me, write:true,
      get: async p => (await call('get',p)).data, set: async (p,d) => { const r = await call('set',p,d); if (!r.ok) throw new Error('yazma reddedildi'); }, claim: async (p,d) => (await call('claim',p,d)).ok,
      doc(p,cb){ listen(p); const f = ch => { if (ch.includes(p)) cb(docs[p]); }; subs.add(f); if (docs[p]) cb(docs[p]); return () => subs.delete(f); },
      col(p,cb){ listen(p); const all = () => cb(Object.keys(docs).filter(k => k.startsWith(p+'/')).map(k => ({ id:k.slice(p.length+1), data:docs[k] }))); const f = ch => { if (ch.some(k => k.startsWith(p+'/'))) all(); }; subs.add(f); all(); return () => subs.delete(f); } };
  }
  async function claudeDb(){
    if (!window.claude?.use) return null;
    const [db,user] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db) return null;
    const me = (await user?.id?.()) || 't'+clientKey().slice(0,10), can = await user?.can?.('data.write');
    const err = f => e => { console.warn('veri bağlantısı', e.code); f?.(e); };
    const again = async f => { try { return await f(); } catch(e) { if (e?.code !== 'unavailable') throw e; await new Promise(r => setTimeout(r, 400+Math.random()*800)); return f(); } };
    return { kind:'claude', me, write:can !== false,
      get: async p => (await again(() => db.doc(p).get())).data(), set: (p,d) => again(() => db.doc(p).set(d)),
      claim: async (p,d) => { const ref = db.doc(p), a = await again(() => ref.acquire({ holder:me+Math.random(), ttlMs:8000 })); if (!a.acquired) { for (let i=0;i<6;i++) { const x = (await ref.get()).data(); if (x?.t) return x.t === me; await new Promise(r => setTimeout(r, 350)); } throw new Error('busy'); }
        const s = await ref.get(); if (s.data()?.t) return s.data().t === me; await ref.set(d); return (await ref.get()).data()?.t === me; },
      doc: (p,cb,bad) => db.doc(p).onSnapshot(s => { if (s.exists) cb(s.data()); }, err(bad)),
      col: (p,cb,bad) => db.collection(p).onSnapshot(s => cb(s.docs.map(d => ({ id:d.id, data:d.data() }))), err(bad)) };
  }
  // tek bilgisayar: aynı arayüz, veri bellekte ve tarayıcıda
  function hot(docs, keep){
    const subs = new Set(), put = (p,d) => { docs[p] = d; keep(docs); subs.forEach(f => f(p)); };
    return { kind:'yerel', me:'p0', write:true, docs, get: async p => docs[p], set: async (p,d) => put(p, JSON.parse(JSON.stringify(d))), async claim(p,d){ if (docs[p]) return docs[p].t === this.me; put(p,d); return true; },
      doc(p,cb){ const f = x => { if (x === p) cb(docs[p]); }; subs.add(f); return () => subs.delete(f); },
      col(p,cb){ const all = () => cb(Object.keys(docs).filter(k => k.startsWith(p+'/')).map(k => ({ id:k.slice(p.length+1), data:docs[k] }))); const f = x => { if (x.startsWith(p+'/')) all(); }; subs.add(f); all(); return () => subs.delete(f); } };
  }
  return { local:hot, open: () => api ??= (window.NAVLUN_SERVER ? Promise.resolve(server()) : claudeDb().catch(() => null)) };
})();
