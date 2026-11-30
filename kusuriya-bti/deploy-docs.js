/**
 * 把 play.html 发布到 docs/kusuriya/index.html（GitHub Pages 子目录，不影响根目录的鬼灭站）
 * 用法: node deploy-docs.js
 */
const fs = require('fs');
const path = require('path');

const src = path.join(__dirname, 'play.html');
const destDir = path.join(__dirname, '..', 'docs', 'kusuriya');
const dest = path.join(destDir, 'index.html');

if (!fs.existsSync(src)) {
  console.error('缺少 play.html，先执行 node build-play.js');
  process.exit(1);
}

fs.mkdirSync(destDir, { recursive: true });
fs.copyFileSync(src, dest);
fs.writeFileSync(path.join(destDir, '.nojekyll'), '');

const kb = (fs.statSync(dest).size / 1024).toFixed(1);
console.log(`已发布: docs/kusuriya/index.html（${kb} KB）`);
console.log('线上地址: https://deviltor-git.github.io/kimetsu-bti/kusuriya/');
