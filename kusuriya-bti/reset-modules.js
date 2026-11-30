/**
 * 清掉 node_modules 与 lock（安装失败后重试用）
 * 用法: node reset-modules.js
 */
const fs = require('fs');
const path = require('path');

['node_modules', 'package-lock.json', 'install.log', 'npm-run.log'].forEach((name) => {
  const p = path.join(__dirname, name);
  try {
    fs.rmSync(p, { recursive: true, force: true });
    console.log('removed:', name);
  } catch (e) {
    console.log('skip:', name, e.message);
  }
});
