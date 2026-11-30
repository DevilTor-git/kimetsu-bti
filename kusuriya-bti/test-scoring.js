/**
 * 计分逻辑测试（不需要 Vite / 浏览器）
 * 用法: node test-scoring.js
 */
const fs = require('fs');
const path = require('path');

const root = __dirname;
const dataDir = path.join(root, 'src', 'data');
const logicDir = path.join(root, 'src', 'logic');

const lines = [];
const rawLog = console.log.bind(console);
console.log = (...args) => {
  lines.push(args.map((a) => String(a)).join(' '));
  rawLog(...args);
};

function strip(code) {
  return code
    .replace(/^import\s+[\s\S]*?from\s+'[^']+';/gm, '')
    .replace(/^export\s+/gm, '');
}

const bundle = [
  path.join(dataDir, 'dimensions.js'),
  path.join(dataDir, 'questions.js'),
  path.join(dataDir, 'types.js'),
  path.join(logicDir, 'scoring.js'),
]
  .map((f) => strip(fs.readFileSync(f, 'utf8')))
  .join('\n');

const api = new Function(
  bundle +
    '\nreturn { scoreOf, ALL_QUESTIONS, MAX_DISTANCE, toVector, levelOf };'
)();

const { scoreOf, ALL_QUESTIONS, MAX_DISTANCE } = api;

let fails = 0;
const check = (cond, msg) => {
  console.log(`  ${cond ? '✓' : '✗'} ${msg}`);
  if (!cond) fails += 1;
};

function answersFrom(pick) {
  const out = {};
  ALL_QUESTIONS.forEach((q) => { out[q.id] = pick(q); });
  return out;
}

console.log('=== YBTI 计分逻辑测试 ===');
console.log(`题目总数: ${ALL_QUESTIONS.length} | 最大距离: ${MAX_DISTANCE}`);

/* 1. 全选 1 → 全 L */
const allLow = scoreOf(answersFrom(() => 1));
check(allLow.vector.every((v) => v === 'L'), '全选 1 得到全 L 向量');
check(allLow.typeCode === 'LISHU', `全选 1 命中 LISHU（实际 ${allLow.typeCode}）`);

/* 2. 全选 3 → 全 H（触发题故意选 1，避免误触隐藏款） */
const allHigh = scoreOf(answersFrom((q) => (q.dim === 'SPECIAL' ? 1 : 3)));
check(allHigh.vector.every((v) => v === 'H'), '全选 3 得到全 H 向量');
check(allHigh.typeCode === 'RAKAN', `全选 3 命中 RAKAN（实际 ${allHigh.typeCode}）`);

/* 3. 中间值 → 全 M */
const allMid = scoreOf(answersFrom(() => 2));
check(allMid.vector.every((v) => v === 'M'), '全选 2 得到全 M 向量');

/* 4. 相似度公式（实现里保留两位小数） */
check(
  Math.abs(allLow.similarity - Number((1 - allLow.distance / MAX_DISTANCE).toFixed(2))) < 1e-9,
  '相似度 = round(1 - 距离/30, 2)'
);
check(allLow.similarity >= 0 && allLow.similarity <= 1, '相似度落在 0-1');

/* 5. 隐藏款：两题触发 + D15=H */
const hiddenAnswers = answersFrom(() => 3);
hiddenAnswers.special_q1 = 3;
hiddenAnswers.special_q2 = 3;
const hiddenResult = scoreOf(hiddenAnswers);
check(hiddenResult.hidden === true, '触发条件满足时 hidden=true');
check(hiddenResult.typeCode === 'MIKADO', `隐藏款命中 MIKADO（实际 ${hiddenResult.typeCode}）`);

/* 6. 隐藏款不满足：D15 为 L */
const noHidden = answersFrom(() => 1);
noHidden.special_q1 = 3;
noHidden.special_q2 = 3;
const noHiddenResult = scoreOf(noHidden);
check(noHiddenResult.hidden === false, 'D15 不为 H 时不解锁隐藏款');
check(noHiddenResult.typeCode !== 'MIKADO', '未解锁时返回正常类型');

/* 7. 只选一题触发也不解锁 */
const oneTrigger = answersFrom(() => 3);
oneTrigger.special_q1 = 3;
oneTrigger.special_q2 = 1;
check(scoreOf(oneTrigger).hidden === false, '只有一题触发时不解锁');

/* 8. 结果结构完整 */
const sample = scoreOf(answersFrom((q) => (q.dim === 'SPECIAL' ? 2 : 2)));
check(!!sample.type && !!sample.type.cn && !!sample.type.desc, '返回完整类型卡');
check(Array.isArray(sample.ranked) && sample.ranked.length === 15, 'ranked 含 15 个正常型');
check(
  sample.ranked.every((r, i, arr) => i === 0 || arr[i - 1].distance <= r.distance),
  'ranked 按距离升序'
);
check(typeof sample.fallback === 'boolean', 'fallback 为布尔值');

console.log(fails ? `\n失败 ${fails} 项` : '\n全部通过 ✓');
fs.writeFileSync(path.join(root, 'scoring-report.txt'), lines.join('\n'), 'utf8');
process.exitCode = fails ? 1 : 0;
