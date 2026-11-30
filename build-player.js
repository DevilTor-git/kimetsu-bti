/**
 * 把 demon-slayer-bti.json 注入 player-template.html，生成可直接双击打开的 play.html
 * 用法: node build-player.js
 */
const fs = require('fs');
const path = require('path');

const root = __dirname;
const dataFile = path.join(root, 'demon-slayer-bti.json');
const tplFile = path.join(root, 'player-template.html');
const outFile = path.join(root, 'play.html');
const distDir = path.join(root, 'dist');
const distFile = path.join(distDir, 'index.html');
const docsDir = path.join(root, 'docs');
const docsFile = path.join(docsDir, 'index.html');
const PLACEHOLDER = '__BTI_DATA__';

const data = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
const tpl = fs.readFileSync(tplFile, 'utf8');

if (!tpl.includes(PLACEHOLDER)) {
  console.error(`模板 ${path.basename(tplFile)} 里找不到占位符 ${PLACEHOLDER}`);
  process.exit(1);
}

// 转义 </ 防止提前闭合 script 标签
const json = JSON.stringify(data, null, 2).replace(/<\//g, '<\\/');
const html = tpl.replace(PLACEHOLDER, () => json);

fs.writeFileSync(outFile, html, 'utf8');
fs.mkdirSync(distDir, { recursive: true });
fs.writeFileSync(distFile, html, 'utf8');
fs.mkdirSync(docsDir, { recursive: true });
fs.writeFileSync(docsFile, html, 'utf8');
// 关掉 GitHub Pages 的 Jekyll 处理，避免任何 _ 开头资源的坑
fs.writeFileSync(path.join(distDir, '.nojekyll'), '', 'utf8');
fs.writeFileSync(path.join(docsDir, '.nojekyll'), '', 'utf8');

// 语法自检：把内联脚本编译一遍（只解析，不执行）
const script = html.match(/<script>([\s\S]+)<\/script>/);
let ok = true;
try {
  new Function(script[1]); // eslint-disable-line no-new-func
} catch (err) {
  ok = false;
  console.error('内联脚本语法错误:', err.message);
}
if (script[1].includes(PLACEHOLDER)) {
  ok = false;
  console.error('仍有未替换的占位符');
}

console.log(`已生成 play.html（${(Buffer.byteLength(html) / 1024).toFixed(1)} KB）`);
console.log('已生成 dist/index.html（发布用：Netlify / Vercel / Actions 上传目录）');
console.log('已生成 docs/index.html（GitHub Pages 用分支部署时的 /docs 目录）');
console.log(`题目 ${data.questions.length} 道 / 角色 ${data.types.length} 个（含隐藏款 ${data.types.filter((t) => t.hidden).length} 个）`);
console.log(`内联脚本语法检查: ${ok ? '通过' : '失败'}`);
console.log('本地试玩：双击 play.html；对外发布：把 dist 目录整体上传/拖拽到静态托管。');
process.exitCode = ok ? 0 : 1;
