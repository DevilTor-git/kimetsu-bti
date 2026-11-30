/**
 * 零依赖静态服务器：默认把 dist/ 当网站根目录（没有 dist 时退回项目根目录）
 * 用法: node serve.js [端口]      默认 8080，可用 PORT 环境变量覆盖
 */
const http = require('http');
const fs = require('fs');
const path = require('path');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
};

function resolveRoot() {
  const dist = path.join(__dirname, 'dist');
  if (fs.existsSync(path.join(dist, 'index.html'))) return dist;
  return __dirname;
}

function createServer(rootDir) {
  const root = path.resolve(rootDir || resolveRoot());

  return http.createServer((req, res) => {
    let urlPath = '/';
    try {
      urlPath = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    } catch (err) {
      res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('400 Bad Request');
    }
    if (urlPath.endsWith('/')) urlPath += 'index.html';

    const relative = path.normalize(urlPath).replace(/^([/\\])+/, '');
    const filePath = path.resolve(root, relative);
    if (filePath !== root && !filePath.startsWith(root + path.sep)) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('403 Forbidden');
    }

    fs.readFile(filePath, (err, buf) => {
      if (err) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        return res.end('404 Not Found');
      }
      const ext = path.extname(filePath).toLowerCase();
      const headers = {
        'Content-Type': MIME[ext] || 'application/octet-stream',
        'X-Content-Type-Options': 'nosniff',
        'Content-Length': buf.length,
      };
      if (ext === '.html') headers['Cache-Control'] = 'no-cache';
      res.writeHead(200, headers);
      res.end(buf);
    });
  });
}

if (require.main === module) {
  const port = Number(process.env.PORT || process.argv[2] || 8080);
  const root = resolveRoot();
  createServer(root).listen(port, () => {
    console.log(`本地预览: http://localhost:${port}`);
    console.log(`网站根目录: ${root}`);
    console.log(`临时公网链接（另开一个终端）: npx localtunnel --port ${port}`);
    console.log('按 Ctrl+C 停止。');
  });
}

module.exports = { createServer, resolveRoot };
