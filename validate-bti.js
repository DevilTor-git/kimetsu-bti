/**
 * 鬼灭之刃 BTI 测试数据校验 + 计分模拟
 * 用法: node validate-bti.js
 * 只校验数据结构与计分结果，不生成任何页面。
 */
const fs = require('fs');
const path = require('path');

// 把控制台输出同步写成 UTF-8 报告文件（Windows 重定向默认是 UTF-16，会乱码）
const reportLines = [];
const rawLog = console.log.bind(console);
console.log = (...args) => {
  reportLines.push(args.map((a) => String(a)).join(' '));
  rawLog(...args);
};

const file = path.join(__dirname, 'demon-slayer-bti.json');
const data = JSON.parse(fs.readFileSync(file, 'utf8'));

const errors = [];
const warns = [];
const fail = (m) => errors.push(m);
const warn = (m) => warns.push(m);

const { meta, dimensions, questions, types, scoring } = data;
const dimKeys = dimensions.map((d) => d.key);
const dimIndex = Object.fromEntries(dimensions.map((d) => [d.key, d]));

/* ---------- 1. meta ---------- */
if (meta.questionCount !== questions.length) fail(`meta.questionCount=${meta.questionCount} 与实际题数 ${questions.length} 不一致`);
const visible = types.filter((t) => !t.hidden);
const hidden = types.filter((t) => t.hidden);
if (meta.visibleTypeCount !== visible.length) fail(`meta.visibleTypeCount=${meta.visibleTypeCount} 与实际 ${visible.length} 不一致`);
if (meta.hiddenTypeCount !== hidden.length) fail(`meta.hiddenTypeCount=${meta.hiddenTypeCount} 与实际 ${hidden.length} 不一致`);

/* ---------- 2. dimensions ---------- */
if (new Set(dimKeys).size !== dimKeys.length) fail('dimensions.key 有重复');
dimensions.forEach((d) => {
  ['name', 'subtitle', 'positive', 'negative', 'tieBreakDefault', 'anchorQuestionId', 'maxAbsScore'].forEach((k) => {
    if (d[k] === undefined) fail(`dimension ${d.key} 缺少字段 ${k}`);
  });
  [d.positive.code, d.negative.code].forEach((c) => {
    if (!/^[A-Z]$/.test(c)) fail(`dimension ${d.key} 极码应为单个大写字母，实际 ${c}`);
  });
  if (d.positive.code === d.negative.code) fail(`dimension ${d.key} 两个极码相同`);
  if (![d.positive.code, d.negative.code].includes(d.tieBreakDefault)) fail(`dimension ${d.key} tieBreakDefault 非法`);
});

/* ---------- 3. questions / options ---------- */
const optionIndex = {};
const optionCountByQuestion = [];
questions.forEach((q, i) => {
  if (q.no !== i + 1) fail(`question ${q.id} 的 no 应为 ${i + 1}`);
  if (!dimKeys.includes(q.dimension)) fail(`question ${q.id} 的 dimension=${q.dimension} 不存在`);
  if (!q.title) fail(`question ${q.id} 缺少 title`);
  optionCountByQuestion.push(q.options.length);
  const sums = Object.fromEntries(dimKeys.map((k) => [k, 0]));
  q.options.forEach((o) => {
    if (optionIndex[o.id]) fail(`option id 重复: ${o.id}`);
    optionIndex[o.id] = o;
    if (!o.text) fail(`option ${o.id} 缺少 text`);
    if (typeof o.effects !== 'object' || o.effects === null) fail(`option ${o.id} 缺少 effects`);
    let nonZero = false;
    Object.entries(o.effects || {}).forEach(([k, v]) => {
      if (!dimKeys.includes(k)) fail(`option ${o.id} 的 effects 含未知维度 ${k}`);
      if (!Number.isInteger(v)) fail(`option ${o.id} 的 ${k} 权重不是整数`);
      if (v !== 0) nonZero = true;
      sums[k] = (sums[k] || 0) + v;
    });
    if (!nonZero && !o.egg) fail(`option ${o.id} 既不影响任何维度，也不是彩蛋选项`);
  });
  Object.entries(sums).forEach(([k, v]) => {
    if (v !== 0) fail(`question ${q.id} 在维度 ${k} 上选项权重合计为 ${v}，应为 0（否则该轴有偏）`);
  });
});

// 每个维度的锚点题必须存在、且主题目属于该维度、且在该维度上有非零权重
dimensions.forEach((d) => {
  const q = questions.find((x) => x.id === d.anchorQuestionId);
  if (!q) return fail(`dimension ${d.key} 的 anchorQuestionId=${d.anchorQuestionId} 不存在`);
  if (q.dimension !== d.key) fail(`dimension ${d.key} 的锚点题 ${q.id} 的主题目是 ${q.dimension}`);
  const hasWeight = q.options.some((o) => (o.effects?.[d.key] ?? 0) !== 0);
  if (!hasWeight) fail(`锚点题 ${q.id} 在维度 ${d.key} 上没有任何非零权重，平分时无法决胜`);
});

/* ---------- 4. types ---------- */
const typeById = {};
types.forEach((t) => {
  ['id', 'code', 'codeCn', 'name', 'nickname', 'emoji', 'tagline', 'description', 'quote', 'breathing', 'shareText', 'priority'].forEach((k) => {
    if (t[k] === undefined || t[k] === '') fail(`type ${t.id || t.code} 缺少字段 ${k}`);
  });
  if (typeById[t.id]) fail(`type id 重复: ${t.id}`);
  typeById[t.id] = t;
  if (!t.radar || Object.keys(t.radar).length !== 4) fail(`type ${t.id} 的 radar 应为 4 项`);
  if (!Array.isArray(t.traits) || t.traits.length < 3) fail(`type ${t.id} 的 traits 至少 3 项`);
  if (!Array.isArray(t.memes) || t.memes.length < 2) fail(`type ${t.id} 的 memes 至少 2 项`);

  if (t.hidden) {
    if (!t.unlock || typeof t.unlock.eggPointsAtLeast !== 'number') fail(`隐藏类型 ${t.id} 缺少 unlock.eggPointsAtLeast`);
    return;
  }
  const code = dimKeys.map((k) => t.vector?.[k]).join('');
  if (code !== t.code) fail(`type ${t.id} 的 vector 推导码 ${code} 与 code ${t.code} 不一致`);
  dimKeys.forEach((k) => {
    const d = dimIndex[k];
    if (![d.positive.code, d.negative.code].includes(t.vector?.[k])) fail(`type ${t.id} 的 vector.${k} 非法`);
  });
  if (!t.bestMatch || !t.clash) fail(`type ${t.id} 缺少 bestMatch/clash`);
});

// 8 个可见类型应铺满 3 位组合
const combos = [];
(function build(i, acc) {
  if (i === dimKeys.length) return combos.push(acc);
  const d = dimensions[i];
  build(i + 1, acc + d.positive.code);
  build(i + 1, acc + d.negative.code);
})(0, '');
const visibleCodes = new Set(visible.map((t) => t.code));
const missing = combos.filter((c) => !visibleCodes.has(c));
if (missing.length) fail(`以下组合没有对应角色，会触发 fallback: ${missing.join(', ')}`);
const extra = [...visibleCodes].filter((c) => !combos.includes(c));
if (extra.length) fail(`类型码不在组合空间内: ${extra.join(', ')}`);

// bestMatch / clash 引用存在 + 对称性
visible.forEach((t) => {
  ['bestMatch', 'clash'].forEach((key) => {
    const ref = t[key];
    const target = typeById[ref.id];
    if (!target) return fail(`type ${t.id} 的 ${key} 指向不存在的角色 ${ref.id}`);
    if (target[key] && target[key].id !== t.id) {
      warn(`type ${t.id}.${key}=${ref.id}，但对方 ${key}=${target[key].id}（非双向）`);
    }
  });
});

/* ---------- 5. 计分模拟 ---------- */
const dimOrder = scoring.dimensionOrder;
if (JSON.stringify(dimOrder) !== JSON.stringify(dimKeys)) fail(`scoring.dimensionOrder ${JSON.stringify(dimOrder)} 与 dimensions 顺序不一致`);

function score(answers) {
  const scores = Object.fromEntries(dimKeys.map((k) => [k, 0]));
  const byQuestion = {};
  questions.forEach((q, i) => { byQuestion[q.id] = answers[i]; });
  let eggPoints = 0;
  answers.forEach((id) => {
    const o = optionIndex[id];
    dimKeys.forEach((k) => { scores[k] += o.effects?.[k] ?? 0; });
    eggPoints += o.egg ?? 0;
  });
  const code = dimOrder
    .map((k) => {
      const d = dimIndex[k];
      if (scores[k] > 0) return d.positive.code;
      if (scores[k] < 0) return d.negative.code;
      const anchor = optionIndex[byQuestion[d.anchorQuestionId]];
      const anchorEffect = anchor?.effects?.[k] ?? 0;
      if (anchorEffect > 0) return d.positive.code;
      if (anchorEffect < 0) return d.negative.code;
      return d.tieBreakDefault;
    })
    .join('');
  const hiddenType = types.find((t) => t.hidden);
  if (hiddenType && eggPoints >= hiddenType.unlock.eggPointsAtLeast) {
    return { code: hiddenType.code, type: hiddenType, hidden: true, scores, eggPoints };
  }
  return { code, type: visible.find((t) => t.code === code), hidden: false, scores, eggPoints };
}

const dist = Object.fromEntries(types.map((t) => [t.id, 0]));
const N = 200000;
let eggHits = 0;
let missingType = 0;
let maxSeen = 0;
for (let i = 0; i < N; i++) {
  const answers = questions.map((q) => q.options[Math.floor(Math.random() * q.options.length)].id);
  const r = score(answers);
  if (!r.type) missingType++;
  else dist[r.type.id]++;
  if (r.hidden) eggHits++;
  maxSeen = Math.max(maxSeen, ...dimKeys.map((k) => Math.abs(r.scores[k])));
}

/* 极值检查 */
const extremeA = [];
const extremeB = [];
questions.forEach((q) => {
  const sorted = q.options
    .filter((o) => !o.egg)
    .map((o) => ({ o, v: Object.values(o.effects).reduce((a, b) => a + b, 0) }))
    .sort((x, y) => y.v - x.v);
  extremeA.push(sorted[0].o.id);
  extremeB.push(sorted[sorted.length - 1].o.id);
});
const extremes = [score(extremeA), score(extremeB)];
const maxAbs = Math.max(...extremes.flatMap((r) => dimKeys.map((k) => Math.abs(r.scores[k]))));
if (maxAbs > scoring.normalization.maxAbsScore) fail(`实测最大绝对分 ${maxAbs} 超过声明的 maxAbsScore ${scoring.normalization.maxAbsScore}`);
if (maxSeen > scoring.normalization.maxAbsScore) fail(`随机模拟出现超范围分数 ${maxSeen}`);

/* ---------- 输出 ---------- */
const pct = (n) => ((n / N) * 100).toFixed(2) + '%';
console.log('=== 鬼灭之刃 BTI 数据校验 ===');
console.log(`文件: ${path.basename(file)}`);
console.log(`题目: ${questions.length} 题 | 选项: ${Object.keys(optionIndex).length} 个 | 平均每题 ${(optionCountByQuestion.reduce((a, b) => a + b, 0) / questions.length).toFixed(2)} 个`);
console.log(`类型: ${visible.length} 个可见 + ${hidden.length} 个隐藏`);
console.log(`每题选项数: ${optionCountByQuestion.join(', ')}`);
console.log(`组合覆盖: ${combos.join(' ')}`);
console.log('');
console.log(`--- 随机作答模拟 (${N.toLocaleString()} 次) ---`);
types.forEach((t) => console.log(`  ${(t.hidden ? '[隐藏] ' : '') + t.code.padEnd(4)} ${t.name}  ${pct(dist[t.id])}`));
console.log(`  未能匹配类型: ${missingType} 次 | 隐藏款命中: ${pct(eggHits)}`);
console.log('');
console.log('--- 检查结果 ---');
console.log(`  错误: ${errors.length}`);
errors.forEach((e) => console.log('   ✗ ' + e));
console.log(`  警告: ${warns.length}`);
warns.forEach((w) => console.log('   ! ' + w));
if (!errors.length) console.log('  ✓ 结构 / 权重平衡 / 组合覆盖 / 计分链路全部通过');
fs.writeFileSync(path.join(__dirname, 'validation-report.txt'), reportLines.join('\n'), 'utf8');
process.exitCode = errors.length ? 1 : 0;
