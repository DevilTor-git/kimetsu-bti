/**
 * 用 Node 代跑 npm 命令，输出写入 npm-run.log（规避终端长命令/编码问题）
 * 用法: node run-npm.js install --no-audit --no-fund
 */
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const dir = __dirname;
const args = process.argv.slice(2);
const cmd = ['npm', ...args].join(' ');

const r = spawnSync(cmd, { cwd: dir, shell: true, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const out = `${cmd}\n\n${r.stdout || ''}${r.stderr || ''}\n\n[exit] ${r.status}`;
fs.writeFileSync(path.join(dir, 'npm-run.log'), out, 'utf8');
console.log(`exit=${r.status}`);
