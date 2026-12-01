/**
 * 用最小 DOM 沙箱跑一遍 play.html 的点击流程
 * 用法: node test-play.js
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const lines = [];
const rawLog = console.log.bind(console);
console.log = (...args) => {
  lines.push(args.map((a) => String(a)).join(' '));
  rawLog(...args);
};

const html = fs.readFileSync(path.join(__dirname, 'play.html'), 'utf8');
const code = html.match(/<script>([\s\S]+)<\/script>/)[1];

const appEl = { innerHTML: '', addEventListener() {}, querySelectorAll: () => [] };
let clickHandler = null;
appEl.addEventListener = (type, fn) => { if (type === 'click') clickHandler = fn; };

const sandbox = {
  console,
  setTimeout,
  navigator: {},
  document: {
    getElementById: () => appEl,
    addEventListener() {},
    documentElement: { style: { setProperty() {} } },
    createElement: () => ({ style: {}, select() {}, remove() {} }),
    body: { appendChild() {} },
    execCommand: () => true,
  },
  window: { scrollTo() {}, isSecureContext: false },
};
sandbox.window.document = sandbox.document;
vm.createContext(sandbox);
vm.runInContext(code, sandbox, { filename: 'play.html:inline' });

const view = () => appEl.innerHTML;
const click = (action, value) => {
  if (!clickHandler) throw new Error('没有绑定 click 处理器');
  clickHandler({
    target: {
      closest: () => ({ dataset: { action, value, text: '“我是”' }, textContent: '复制分享文案' }),
    },
  });
};
const pick = (v) => click('pick', String(v));

let fails = 0;
const check = (cond, msg) => {
  console.log(`  ${cond ? '✓' : '✗'} ${msg}`);
  if (!cond) fails += 1;
};

console.log('=== play.html 运行时测试 ===');

check(view().includes('测测你是后宫里哪个人'), '封面渲染成功');
check(view().includes('开始测'), '封面有开始按钮');

click('start');
check(view().includes('药房里有人提起一种你从没听过的毒'), '进入第 1 题');

// 全选 3（含触发题）→ 隐藏款
for (let i = 0; i < 31; i += 1) pick(3);
check(!view().includes('十五维画像'), '第 31 题后仍在答题');
pick(3);
check(view().includes('hero-name">躺赢天子'), '全选 3 命中隐藏款「躺赢天子」');
check(view().includes('隐藏款'), '结果页标注隐藏款');
check(view().includes('十五维画像'), '结果页包含 15 维画像');
check(view().includes('匹配度') && view().includes('分享文案'), '结果页包含匹配度与分享文案');

// 重测：全选 1（触发题也 1）→ LISHU
click('restart');
check(view().includes('第 1 / 32 题'), '再测一次回到第 1 题');
for (let i = 0; i < 32; i += 1) pick(1);
check(view().includes('hero-name">怯生生的幼妻'), '全选 1 命中「怯生生的幼妻」');

// 触发题为 1、其余 3 → RAKAN
click('restart');
for (let i = 0; i < 30; i += 1) pick(3);
pick(1);
pick(1);
check(view().includes('hero-name">疯批军师'), '触发题选 1 时不解锁隐藏款，命中「疯批军师」');

// 上一题
click('restart');
pick(2);
click('back');
check(view().includes('药房里有人提起一种你从没听过的毒'), '上一题可以退回第 1 题');

// 回首页
click('home');
check(view().includes('测测你是后宫里哪个人'), '回到首页正常');

console.log(fails ? `\n失败 ${fails} 项` : '\n全部通过 ✓');
fs.writeFileSync(path.join(__dirname, 'play-test-report.txt'), lines.join('\n'), 'utf8');
process.exitCode = fails ? 1 : 0;
