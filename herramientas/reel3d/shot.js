// fotogramas sueltos: node shot.js <scene> <outDir> t1 t2 ... (usa "cover" para la portada)
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const [scene, out, ...ts] = process.argv.slice(2); const types = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json' };
const srv = http.createServer((q, r) => fs.readFile(path.join(__dirname, decodeURIComponent(q.url.split('?')[0])), (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': types[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(d); })).listen(0, async () => {
  fs.mkdirSync(out, { recursive: true }); const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('console', m => { if (!/GPU stall|404/.test(m.text())) console.log(m.text()); }); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto(`http://localhost:${srv.address().port}/${scene}`); await p.waitForFunction(() => window.READY && window.renderFrame, null, { timeout: 40000 }); console.log('END', await p.evaluate(() => window.END));
  for (const t of ts) { const u = await p.evaluate(t => { window.COVER = t === 'cover'; return window.renderFrame(t === 'cover' ? 1 : +t); }, t); fs.writeFileSync(`${out}/s_${t}.jpg`, Buffer.from(u.split(',')[1], 'base64')); }
  await b.close(); srv.close(); });
