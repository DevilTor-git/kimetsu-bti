/**
 * 校验 kusuriya-bti 内容数据是否符合 lov-xbti-creator 的数据契约
 * 用法: node validate-content.js   （结果同时写入 content-report.txt）
 */
const fs = require('fs');
const path = require('path');

const root = __dirname;
const dataDir = path.join(root, 'src', 'data');

process.on('uncaughtException', (e) => {
  try {
    fs.writeFileSync(path.join(root, 'content-error.txt'), String((e && e.stack) || e), 'utf8');
  } catch (err) { /* 忽略 */ }
  process.exit(1);
});

const lines = [];
const rawLog = console.log.bind(console);
console.log = (...args) => {
  lines.push(args.map((a) => String(a)).join(' '));
  rawLog(...args);
};

/* ---------- 载入三个 ES 模块（去掉 export 后合并作用域） ---------- */
function loadAll() {
  const files = ['dimensions.js', 'questions.js', 'types.js'];
  const code = files
    .map((f) => fs.readFileSync(path.join(dataDir, f), 'utf8').replace(/^export\s+/gm, ''))
    .join('\n');
  const factory = new Function(
    code +
      '\nreturn { dimensionMeta, dimensionOrder, DIM_EXPLANATIONS, questions, specialQuestions, SPECIAL_TRIGGER_QUESTION_ID, HIDDEN_UNLOCK_RULE, TYPE_LIBRARY, TYPE_IMAGES, NORMAL_TYPES, FALLBACK_TYPE_CODE, HIDDEN_TYPE_CODE, SIMILARITY_THRESHOLD };'
  );
  return factory();
}

const D = loadAll();
if (D.SIMILARITY_THRESHOLD === undefined) {
  fs.writeFileSync(path.join(root, 'content-error.txt'), 'SIMILARITY_THRESHOLD 未导出', 'utf8');
}
const errors = [];
const warns = [];
const fail = (m) => errors.push(m);
const warn = (m) => warns.push(m);

/* ---------- 维度 ---------- */
const dims = D.dimensionOrder;
if (dims.length !== 15) fail(`维度数量应为 15，实际 ${dims.length}`);
Object.keys(D.dimensionMeta).forEach((k) => {
  if (!dims.includes(k)) fail(`dimensionMeta 里的 ${k} 不在 dimensionOrder 中`);
});
dims.forEach((d) => {
  if (!D.dimensionMeta[d]) fail(`dimensionOrder 里的 ${d} 缺少 dimensionMeta`);
  const ex = D.DIM_EXPLANATIONS[d];
  if (!ex || !ex.L || !ex.M || !ex.H) fail(`DIM_EXPLANATIONS.${d} 缺少 L/M/H 文案`);
});
const models = new Set(Object.values(D.dimensionMeta).map((m) => m.model));
if (models.size !== 5) fail(`模型数量应为 5，实际 ${models.size}`);

/* ---------- 题目 ---------- */
if (D.questions.length !== 30) fail(`主题目应为 30 道，实际 ${D.questions.length}`);
const byDim = {};
const qids = new Set();
D.questions.forEach((q) => {
  if (qids.has(q.id)) fail(`题目 id 重复: ${q.id}`);
  qids.add(q.id);
  if (!dims.includes(q.dim)) fail(`题目 ${q.id} 的 dim=${q.dim} 不在 15 维内`);
  if (!q.text) fail(`题目 ${q.id} 缺少 text`);
  if (!Array.isArray(q.options) || q.options.length !== 3) fail(`题目 ${q.id} 的选项数量应为 3`);
  const values = q.options.map((o) => o.value).sort();
  if (JSON.stringify(values) !== JSON.stringify([1, 2, 3])) fail(`题目 ${q.id} 的选项 value 应为 1/2/3`);
  q.options.forEach((o) => {
    if (!o.label || !String(o.label).trim()) fail(`题目 ${q.id} 存在空选项文案`);
  });
  byDim[q.dim] = (byDim[q.dim] || 0) + 1;
});
dims.forEach((d) => {
  if (byDim[d] !== 2) fail(`维度 ${d} 的题目数为 ${byDim[d] || 0}，应为 2`);
});

/* ---------- 触发题 ---------- */
if (!Array.isArray(D.specialQuestions) || D.specialQuestions.length !== 2) fail('触发题应为 2 道');
if (!D.specialQuestions.find((q) => q.id === D.SPECIAL_TRIGGER_QUESTION_ID)) {
  fail('SPECIAL_TRIGGER_QUESTION_ID 指向的题目不存在');
}
if (D.HIDDEN_UNLOCK_RULE.typeCode !== D.HIDDEN_TYPE_CODE) fail('HIDDEN_UNLOCK_RULE.typeCode 与 HIDDEN_TYPE_CODE 不一致');

/* ---------- 人格 ---------- */
const lib = D.TYPE_LIBRARY;
Object.entries(lib).forEach(([key, t]) => {
  if (t.code !== key) fail(`TYPE_LIBRARY 键 ${key} 与 code ${t.code} 不一致`);
  ['code', 'cn', 'intro', 'desc'].forEach((f) => {
    if (!t[f]) fail(`类型 ${key} 缺少字段 ${f}`);
  });
  const len = [...(t.desc || '')].length;
  if (len < 200) warn(`类型 ${key} 的 desc 偏短（${len} 字，契约要求 200-400）`);
  if (len > 400) warn(`类型 ${key} 的 desc 偏长（${len} 字，契约要求 200-400）`);
});
if (D.NORMAL_TYPES.length !== 15) fail(`NORMAL_TYPES 应为 15 个，实际 ${D.NORMAL_TYPES.length}`);

const patternRe = /^[LMH]{3}-[LMH]{3}-[LMH]{3}-[LMH]{3}-[LMH]{3}$/;
const patterns = new Map();
D.NORMAL_TYPES.forEach((t) => {
  if (!patternRe.test(t.pattern)) fail(`${t.code} 的 pattern 格式不合法: ${t.pattern}`);
  if (!lib[t.code]) fail(`NORMAL_TYPES 里的 ${t.code} 不在 TYPE_LIBRARY`);
  patterns.set(t.pattern, (patterns.get(t.pattern) || []).concat(t.code));
});
patterns.forEach((codes, p) => {
  if (codes.length > 1) fail(`pattern 重复: ${p} → ${codes.join(', ')}`);
});
Object.keys(lib).forEach((c) => {
  if (!D.TYPE_IMAGES[c]) fail(`TYPE_IMAGES 缺少 ${c}`);
  if (!D.NORMAL_TYPES.find((t) => t.code === c) && c !== D.FALLBACK_TYPE_CODE && c !== D.HIDDEN_TYPE_CODE) {
    warn(`类型 ${c} 既不在 NORMAL_TYPES，也不是兜底/隐藏型`);
  }
});

/* ---------- pattern 离散度 ---------- */
const flat = (p) => p.replace(/-/g, '').split('');
function dist(a, b) {
  const A = flat(a);
  const B = flat(b);
  let d = 0;
  for (let i = 0; i < A.length; i++) d += Math.abs('LMH'.indexOf(A[i]) - 'LMH'.indexOf(B[i]));
  return d;
}
let minPair = { d: 99, a: '', b: '' };
const allD = [];
for (let i = 0; i < D.NORMAL_TYPES.length; i++) {
  for (let j = i + 1; j < D.NORMAL_TYPES.length; j++) {
    const d = dist(D.NORMAL_TYPES[i].pattern, D.NORMAL_TYPES[j].pattern);
    allD.push(d);
    if (d < minPair.d) minPair = { d, a: D.NORMAL_TYPES[i].code, b: D.NORMAL_TYPES[j].code };
  }
}
if (minPair.d < 6) warn(`最相近的两个类型距离仅 ${minPair.d}（${minPair.a} vs ${minPair.b}），建议拉开`);

/* ---------- 计分 + 随机作答模拟 ---------- */
const order = dims;
function levelOf(sum) {
  if (sum <= 3) return 'L';
  if (sum === 4) return 'M';
  return 'H';
}
function answerToVector(pick) {
  const sums = {};
  order.forEach((d) => { sums[d] = 0; });
  D.questions.forEach((q) => { sums[q.dim] += pick(q); });
  return order.map((d) => levelOf(sums[d]));
}
const pickRandom = (q) => q.options[Math.floor(Math.random() * 3)].value;

function nearest(vec) {
  let best = null;
  D.NORMAL_TYPES.forEach((t) => {
    const p = flat(t.pattern);
    let d = 0;
    for (let i = 0; i < 15; i++) d += Math.abs('LMH'.indexOf(vec[i]) - 'LMH'.indexOf(p[i]));
    if (!best || d < best.d) best = { code: t.code, d };
  });
  return best;
}

const N = 30000;
const distCount = {};
D.NORMAL_TYPES.forEach((t) => { distCount[t.code] = 0; });
let hiddenHits = 0;
let belowThreshold = 0;

for (let i = 0; i < N; i++) {
  const vec = answerToVector(pickRandom);
  const s1 = D.specialQuestions[0].options[Math.floor(Math.random() * 3)].value;
  const s2 = D.specialQuestions[1].options[Math.floor(Math.random() * 3)].value;
  const hidden = s1 === 3 && s2 === 3 && vec[14] === 'H';
  if (hidden) { hiddenHits++; continue; }
  const near = nearest(vec);
  distCount[near.code]++;
  if (near.d > 12) belowThreshold++;
}

/* ---------- 输出 ---------- */
const pct = (n) => ((n / N) * 100).toFixed(2) + '%';
allD.sort((a, b) => a - b);
console.log('=== 药屋少女的呢喃 · YBTI 内容校验 ===');
console.log(`维度: ${dims.length} 维 / ${models.size} 个模型 | 主题目: ${D.questions.length} 道 | 触发题: ${D.specialQuestions.length} 道`);
console.log(`人格: ${Object.keys(lib).length} 个（正常 ${D.NORMAL_TYPES.length} + 隐藏 1 + 兜底 1）`);
console.log(`pattern 距离: 最小 ${minPair.d}（${minPair.a} vs ${minPair.b}），中位 ${allD[Math.floor(allD.length / 2)]}，最大 ${allD[allD.length - 1]}`);
console.log('');
console.log(`--- 随机作答模拟 (${N.toLocaleString()} 次) ---`);
D.NORMAL_TYPES.forEach((t) => {
  console.log(`  ${t.code.padEnd(7)} ${lib[t.code].cn.padEnd(6, '　')} ${pct(distCount[t.code])}`);
});
console.log(`  隐藏款 MIKADO 命中: ${pct(hiddenHits)}`);
console.log(`  相似度 < ${D.SIMILARITY_THRESHOLD * 100}%（会走兜底 NEWBIE）: ${pct(belowThreshold)}`);
console.log('');
console.log('--- 检查结果 ---');
console.log(`  错误: ${errors.length}`);
errors.forEach((e) => console.log('   ✗ ' + e));
console.log(`  警告: ${warns.length}`);
warns.forEach((w) => console.log('   ! ' + w));
if (!errors.length) console.log('  ✓ 结构 / 维度配平 / pattern 覆盖 / 计分链路全部通过');
fs.writeFileSync(path.join(root, 'content-report.txt'), lines.join('\n'), 'utf8');
process.exitCode = errors.length ? 1 : 0;
