// Локальный сервер «Вырезки».
// Раздаёт приложение по адресу http://localhost:8642 и умеет вырезать силуэты (POST /api/silhouette).
// Запуск: cd tools && npm install && npm start
// Модель выделения объекта — ISNet в сборке IMG.LY (@imgly/background-removal-node, лицензия AGPL-3.0).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.env.PORT || 8642);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp4': 'video/mp4' };

let removeBackground = null;
async function model() {
  if (!removeBackground) ({ removeBackground } = await import('@imgly/background-removal-node'));
  return removeBackground;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/api/silhouette') {
    if (req.method === 'GET') return res.writeHead(200, { 'content-type': 'application/json' }).end('{"ok":true,"model":"isnet"}');
    if (req.method !== 'POST') return res.writeHead(405).end();
    const chunks = [];
    let size = 0;
    for await (const c of req) {
      size += c.length;
      if (size > 25 * 1024 * 1024) return res.writeHead(413).end('слишком большой кадр');
      chunks.push(c);
    }
    try {
      const rb = await model();
      const blob = await rb(new Blob([Buffer.concat(chunks)], { type: req.headers['content-type'] || 'image/png' }), { model: 'medium', output: { format: 'image/png' } });
      res.writeHead(200, { 'content-type': 'image/png' }).end(Buffer.from(await blob.arrayBuffer()));
    } catch (e) {
      console.error(e);
      res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' }).end('Не удалось выделить объект: ' + e.message);
    }
    return;
  }
  // статика приложения (только внутри папки проекта)
  let p = decodeURIComponent(url.pathname);
  if (p.endsWith('/')) p += 'index.html';
  const file = path.normalize(path.join(ROOT, p));
  if (!file.startsWith(ROOT + path.sep)) return res.writeHead(403).end();
  fs.readFile(file, (err, data) => {
    if (err) return res.writeHead(404).end('нет такого файла');
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' }).end(data);
  });
});
server.listen(PORT, '127.0.0.1', () => console.log(`«Вырезка» открыта: http://localhost:${PORT}/  (силуэты включены)`));
