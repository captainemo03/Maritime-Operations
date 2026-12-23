// Navlun sınıf sunucusu. Ek paket gerektirmez: node sunucu.js [kapı]
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const PORT = +process.argv[2] || 8080, FILE = path.join(__dirname, 'oda-verileri.json');
let docs = {}; try { docs = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch (e) {}
const page = fs.readFileSync(path.join(__dirname, 'navlun-oyunu.html'), 'utf8').replace('<head>', '<head><script>window.NAVLUN_SERVER=1</script>');
const streams = new Set(); let timer = null;
const persist = () => { timer ??= setTimeout(() => { timer = null; fs.writeFile(FILE + '.yeni', JSON.stringify(docs), e => { if (e) return console.error('Kayıt yazılamadı:', e.message); fs.rename(FILE + '.yeni', FILE, () => {}); }); }, 500); };
const OK = /^rooms\/[A-Z0-9]{3,12}(\/(teams|claims|saves|deals)\/[A-Za-z0-9-]{1,40})?$/, isSave = p => p.split('/')[2] === 'saves';
function put(p, data, key) { docs[p] = { key, data }; persist(); if (!isSave(p)) for (const s of streams) if (p.split('/')[1] === s.room) s.res.write(`data: ${JSON.stringify([[p, data]])}\n\n`); }
http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x'), send = (c, o) => { res.writeHead(c, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }); res.end(JSON.stringify(o)); };
  if (req.method === 'GET' && u.pathname === '/') { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }); return res.end(page); }
  if (req.method === 'GET' && u.pathname === '/api/events') {
    const s = { room: u.searchParams.get('room'), res }; res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' });
    res.write(`data: ${JSON.stringify(Object.entries(docs).filter(([p]) => p.split('/')[1] === s.room && !isSave(p)).map(([p, d]) => [p, d.data]))}\n\n`);
    streams.add(s); const beat = setInterval(() => res.write(': \n\n'), 20000); return req.on('close', () => { streams.delete(s); clearInterval(beat); });
  }
  if (req.method !== 'POST' || !u.pathname.startsWith('/api/')) return send(404, {});
  let b = '', big = false; req.on('data', c => { b += c; if (b.length > 1e6) { big = true; req.destroy(); } }); req.on('end', () => {
    if (big) return; let m; try { m = JSON.parse(b); } catch (e) { return send(400, {}); }
    const op = u.pathname.slice(5), p = m.path, key = String(m.key || ''); if (typeof p !== 'string' || !OK.test(p) || key.length < 10) return send(400, {});
    const cur = Object.hasOwn(docs, p) ? docs[p] : null, mine = cur && cur.key === key;
    if (op === 'get') return send(200, { data: cur && (!isSave(p) || mine) ? cur.data : null });
    if (typeof m.data !== 'object' || !m.data) return send(400, {});
    if (op === 'claim') { if (cur) return send(200, { ok: mine }); put(p, m.data, key); return send(200, { ok: true }); }
    if (op === 'set') { if (cur && !mine) return send(200, { ok: false }); put(p, m.data, key); return send(200, { ok: true }); }
    send(404, {});
  });
}).listen(PORT, () => {
  console.log('\nNavlun sınıf sunucusu çalışıyor. Öğrenciler tarayıcıda şu adresi açsın:\n');
  for (const l of Object.values(os.networkInterfaces())) for (const a of l) if (a.family === 'IPv4' && !a.internal) console.log(`   http://${a.address}:${PORT}`);
  console.log(`   http://localhost:${PORT}  (bu bilgisayar)\n\nKapatmak için Ctrl+C. Oyun kayıtları oda-verileri.json dosyasında saklanır.`);
}).on('error', e => { console.error(e.code === 'EADDRINUSE' ? `${PORT} numaralı kapı dolu. Deneyin: node sunucu.js 8090` : e.message); process.exit(1); });
