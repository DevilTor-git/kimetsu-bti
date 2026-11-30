/**
 * 最小接入示例：演示如何用 JSON 数据跑一次完整计分
 * 用法: node smoke-test.js
 */
const fs = require('fs');
const path = require('path');
const data = require('./demon-slayer-bti.json');

const reportLines = [];
const rawLog = console.log.bind(console);
console.log = (...args) => {
  reportLines.push(args.map((a) => String(a)).join(' '));
  rawLog(...args);
};

const optionIndex = {};
const questionOrder = data.questions.map((q) => q.id);
data.questions.forEach((q) => q.options.forEach((o) => (optionIndex[o.id] = o)));

const dimKeys = data.scoring.dimensionOrder;
const dimByKey = Object.fromEntries(data.dimensions.map((d) => [d.key, d]));
const visible = data.types.filter((t) => !t.hidden);
const hiddenType = data.types.find((t) => t.hidden);

function hamming(a, b) {
  let n = 0;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) n++;
  return n;
}

function run(answersByQuestion) {
  const scores = Object.fromEntries(dimKeys.map((k) => [k, 0]));
  let eggPoints = 0;
  dimKeys.forEach((k) => { scores[k] = 0; });
  for (const qid of questionOrder) {
    const opt = optionIndex[answersByQuestion[qid]];
    dimKeys.forEach((k) => { scores[k] += opt.effects?.[k] ?? 0; });
    eggPoints += opt.egg ?? 0;
  }
  const code = dimKeys
    .map((k) => {
      const dim = dimByKey[k];
      if (scores[k] > 0) return dim.positive.code;
      if (scores[k] < 0) return dim.negative.code;
      const anchor = optionIndex[answersByQuestion[dim.anchorQuestionId]];
      const anchorEffect = anchor?.effects?.[k] ?? 0;
      if (anchorEffect > 0) return dim.positive.code;
      if (anchorEffect < 0) return dim.negative.code;
      return dim.tieBreakDefault;
    })
    .join('');

  if (eggPoints >= hiddenType.unlock.eggPointsAtLeast) {
    return { code: hiddenType.code, type: hiddenType, scores, eggPoints };
  }
  const type = visible.find((t) => t.code === code)
    || visible.slice().sort((a, b) => hamming(a.code, code) - hamming(b.code) || a.priority - b.priority)[0];
  const similarities = visible
    .map((t) => ({ typeId: t.id, name: t.name, value: Number((1 - hamming(code, t.code) / dimKeys.length).toFixed(2)) }))
    .sort((a, b) => b.value - a.value);
  return { code, type, scores, eggPoints, similarities };
}

const pick = (letter) => Object.fromEntries(data.questions.map((q) => {
  const opt = q.options.find((o) => o.id.endsWith(letter)) || q.options[q.options.length - 1];
  return [q.id, opt.id];
}));

const cases = [
  { name: '全选 A（最直球/最社牛/最心软）', answers: pick('a') },
  { name: '全选 D（技巧/独行/硬核）', answers: pick('d') },
  { name: '三次彩蛋 + 其余 A（隐藏款路线）', answers: { ...pick('a'), q02: 'q02e', q05: 'q05e', q08: 'q08e' } },
  { name: '只有两次彩蛋（不够解锁，回落到普通结果）', answers: { ...pick('a'), q02: 'q02e', q11: 'q11e' } }
];

cases.forEach(({ name, answers }) => {
  const r = run(answers);
  console.log(`${name}`);
  console.log(`  结果: ${r.type.emoji} ${r.code} ${r.type.name}（${r.type.nickname}）${r.type.hidden ? ' [隐藏]' : ''}`);
  console.log(`  分数: ${dimKeys.map((k) => `${k}=${r.scores[k]}`).join(' ')} | egg=${r.eggPoints}`);
  if (r.similarities) console.log(`  最接近: ${r.similarities.slice(0, 3).map((s) => `${s.name} ${(s.value * 100).toFixed(0)}%`).join(' / ')}`);
  console.log('');
});

fs.writeFileSync(path.join(__dirname, 'smoke-test-report.txt'), reportLines.join('\n'), 'utf8');
