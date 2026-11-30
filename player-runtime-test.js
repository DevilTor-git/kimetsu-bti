/**
 * 用最小 DOM 沙箱跑一遍 play.html 的内联脚本，验证点击流程真的能走通
 * 用法: node player-runtime-test.js
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const reportLines = [];
const rawLog = console.log.bind(console);
console.log = (...args) => {
  reportLines.push(args.map((a) => String(a)).join(' '));
  rawLog(...args);
};

const data = JSON.parse(fs.readFileSync(path.join(__dirname, 'demon-slayer-bti.json'), 'utf8'));
const html = fs.readFileSync(path.join(__dirname, 'play.html'), 'utf8');
const match = html.match(/<script>([\s\S]+)<\/script>/);
if (!match) { console.error('play.html 里找不到内联脚本'); process.exit(1); }
const code = match[1];

/* ---------- 最小 DOM ---------- */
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
sandbox.globalThis = sandbox;

vm.createContext(sandbox);
vm.runInContext(code, sandbox, { filename: 'play.html:inline' });

const html_ = () => appEl.innerHTML;
const click = (action, option) => {
  if (!clickHandler) throw new Error('没有绑定 click 处理器');
  clickHandler({ target: { closest: () => ({ dataset: { action, option }, textContent: '复制分享文案' }) } });
};

let failures = 0;
function expect(cond, msg) {
  if (cond) console.log('  ✓ ' + msg);
  else { failures += 1; console.log('  ✗ ' + msg); }
}

console.log('=== play.html 运行时测试 ===');

/* 1. 封面 */
expect(html_().includes(data.meta.copy.coverTitle), '封面渲染出标题');
expect(html_().includes('开始测'), '封面有开始按钮');

/* 2. 逐题作答（每题选第一个选项） */
click('start');
expect(html_().includes(data.questions[0].title), '点击开始后进入第 1 题');
for (let i = 0; i < data.questions.length - 1; i++) {
  const q = data.questions[i];
  click('pick', q.options[0].id);
  const next = data.questions[i + 1];
  if (!html_().includes(next.title)) {
    failures += 1;
    console.log(`  ✗ 第 ${i + 1} 题作答后没有进入第 ${i + 2} 题`);
  }
}
expect(html_().includes(data.questions[data.questions.length - 1].title), '倒数第 2 题作答后进入最后一题');
click('pick', data.questions[data.questions.length - 1].options[0].id);
expect(html_().includes('灶门炭治郎'), '全选 A 走到结果页：灶门炭治郎');
expect(html_().includes('FOS'), '结果页展示结果码 FOS');
expect(html_().includes('分享文案'), '结果页有分享文案区块');

/* 3. 上一题 */
click('restart');
expect(html_().includes(data.questions[0].title), '再测一次回到第 1 题');
click('pick', data.questions[0].options[0].id);
click('back');
expect(html_().includes(data.questions[0].title), '上一题可以退回第 1 题');

/* 4. 隐藏款路线：3 次彩蛋 + 其余 A */
click('restart');
for (const q of data.questions) {
  const egg = q.options.find((o) => o.egg);
  const pickId = q.id === 'q02' || q.id === 'q05' || q.id === 'q08' ? egg.id : q.options[0].id;
  click('pick', pickId);
}
expect(html_().includes(data.meta.copy.hiddenLead), '凑齐 3 个彩蛋后出现隐藏款揭晓页');
expect(html_().includes('看看是谁'), '揭晓页有继续按钮');
click('reveal');
expect(html_().includes('鬼舞辻无惨'), '隐藏款结果是鬼舞辻无惨');
expect(html_().includes('BOSS'), '隐藏款展示 BOSS 码');

/* 5. 只有 2 个彩蛋：不解锁，但给提示 */
click('restart');
for (const q of data.questions) {
  const egg = q.options.find((o) => o.egg);
  const pickId = q.id === 'q02' || q.id === 'q05' ? egg.id : q.options[0].id;
  click('pick', pickId);
}
expect(html_().includes('灶门炭治郎'), '只有 2 个彩蛋时回落到普通结果');
expect(html_().includes('老板味'), '未解锁时展示彩蛋进度提示');

/* 6. 回到封面 */
click('cover');
expect(html_().includes(data.meta.copy.coverTitle), '回到封面正常');

console.log(failures ? `\n失败 ${failures} 项` : '\n全部通过 ✓');
fs.writeFileSync(path.join(__dirname, 'runtime-report.txt'), reportLines.join('\n'), 'utf8');
process.exitCode = failures ? 1 : 0;
