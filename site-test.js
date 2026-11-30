/**
 * 静态站自检：真正起一个 HTTP 服务，请求页面并校验内容
 * 用法: node site-test.js
 */
const path = require('path');
const fs = require('fs');
const { createServer } = require('./serve');

const reportLines = [];
const rawLog = console.log.bind(console);
console.log = (...args) => {
  reportLines.push(args.map((a) => String(a)).join(' '));
  rawLog(...args);
};

(async () => {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  const base = `http://127.0.0.1:${port}`;

  const checks = [];
  const check = (ok, msg) => {
    checks.push({ ok, msg });
    console.log(`  ${ok ? '✓' : '✗'} ${msg}`);
  };

  console.log('=== 静态站自检 ===');
  console.log(`服务地址: ${base}`);

  const res = await fetch(`${base}/`);
  const html = await res.text();
  check(res.status === 200, 'GET / 返回 200');
  check((res.headers.get('content-type') || '').includes('text/html'), 'Content-Type 为 text/html');
  check(html.includes('测测你是鬼灭之刃里的谁'), '页面包含封面标题');
  check(html.includes('og:title') && html.includes('og:description'), '页面包含分享卡片 meta');
  check(html.includes('name="theme-color"'), '页面包含 theme-color');
  check(!html.includes('__BTI_DATA__'), '没有残留 __BTI_DATA__ 占位符');
  check(html.length > 20000, `页面体积 ${(html.length / 1024).toFixed(1)} KB（单文件）`);

  const missing = await fetch(`${base}/not-exist`);
  check(missing.status === 404, '未知路径返回 404');

  const escape = await fetch(`${base}/%2e%2e/player-template.html`);
  const escapeText = await escape.text();
  check(escape.status === 403 || escape.status === 404, '目录穿越请求被拦截');
  check(!escapeText.includes('__BTI_DATA__'), '穿越请求没有泄露模板源码');

  server.close();

  const files = ['dist/index.html', 'play.html', 'demon-slayer-bti.json'];
  files.forEach((f) => {
    const p = path.join(__dirname, f);
    check(fs.existsSync(p), `产物存在: ${f}`);
  });

  const fails = checks.filter((c) => !c.ok).length;
  console.log(fails ? `\n失败 ${fails} 项` : '\n全部通过 ✓');
  fs.writeFileSync(path.join(__dirname, 'site-report.txt'), reportLines.join('\n'), 'utf8');
  process.exitCode = fails ? 1 : 0;
})();
