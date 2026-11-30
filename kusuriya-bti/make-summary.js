/**
 * 生成人类可读的内容审阅稿 content-summary.md
 * 用法: node make-summary.js
 */
const fs = require('fs');
const path = require('path');

const root = __dirname;
const dataDir = path.join(root, 'src', 'data');
const files = ['dimensions.js', 'questions.js', 'types.js'];
const code = files
  .map((f) => fs.readFileSync(path.join(dataDir, f), 'utf8').replace(/^export\s+/gm, ''))
  .join('\n');
const D = new Function(
  code +
    '\nreturn { dimensionMeta, dimensionOrder, DIM_EXPLANATIONS, questions, specialQuestions, SPECIAL_TRIGGER_QUESTION_ID, HIDDEN_UNLOCK_RULE, TYPE_LIBRARY, NORMAL_TYPES, FALLBACK_TYPE_CODE, HIDDEN_TYPE_CODE };'
)();

const out = [];
const push = (s) => out.push(s);
const dimLen = (s) => [...s].length;

push('# 药屋少女的呢喃 · YBTI 内容审阅稿');
push('');
push(`- 维度：${D.dimensionOrder.length} 维 / 5 模型`);
push(`- 主题目：${D.questions.length} 道（每维 2 题）+ 触发题 ${D.specialQuestions.length} 道`);
push(`- 人格：${Object.keys(D.TYPE_LIBRARY).length} 个（正常 ${D.NORMAL_TYPES.length} + 隐藏 1 + 兜底 1）`);
push('');

push('## 一、15 维模型');
push('');
push('| 模型 | 维度 | L | M | H |');
push('| --- | --- | --- | --- | --- |');
D.dimensionOrder.forEach((d) => {
  const meta = D.dimensionMeta[d];
  const ex = D.DIM_EXPLANATIONS[d];
  push(`| ${meta.model} | ${meta.name} | ${ex.L} | ${ex.M} | ${ex.H} |`);
});
push('');

push('## 二、题目清单');
push('');
push('| 题号 | 维度 | 题干 | 1 分 | 2 分 | 3 分 |');
push('| --- | --- | --- | --- | --- | --- |');
D.questions.forEach((q) => {
  const o = q.options;
  push(`| ${q.id} | ${q.dim} | ${q.text} | ${o[0].label} | ${o[1].label} | ${o[2].label} |`);
});
push('');
push('**触发题（不计入 15 维，只决定隐藏款）**');
push('');
D.specialQuestions.forEach((q) => {
  push(`- ${q.id}：${q.text} → ${q.options.map((o) => `${o.value}.${o.label}`).join(' / ')}`);
});
push('');
push(`解锁条件：${D.HIDDEN_UNLOCK_RULE.description}`);
push('');

push('## 三、人格卡');
push('');
push('| 类型码 | 中文名 | 一句话 | 字数 | pattern |');
push('| --- | --- | --- | --- | --- |');
D.NORMAL_TYPES.forEach((t) => {
  const card = D.TYPE_LIBRARY[t.code];
  push(`| ${t.code} | ${card.cn} | ${card.intro} | ${dimLen(card.desc)} | \`${t.pattern}\` |`);
});
[D.HIDDEN_TYPE_CODE, D.FALLBACK_TYPE_CODE].forEach((c) => {
  const card = D.TYPE_LIBRARY[c];
  const tag = c === D.HIDDEN_TYPE_CODE ? '隐藏' : '兜底';
  push(`| ${c} | ${card.cn}（${tag}） | ${card.intro} | ${dimLen(card.desc)} | 不参与距离匹配 |`);
});
push('');
push('## 四、计分规则（来自 skill 契约）');
push('');
push('1. 每维 2 题，原始分 2–6：`≤3 → L`，`=4 → M`，`≥5 → H`');
push('2. 拼成 15 位用户向量，与每个正常型的 `pattern` 算曼哈顿距离');
push('3. 取距离最小者；相似度 = `1 - 距离/30`，低于 0.6 时使用兜底型 `NEWBIE`');
push('4. 两道触发题都选第 3 项且 D15 为 H 时，直接返回隐藏型 `MIKADO`');

fs.writeFileSync(path.join(root, 'content-summary.md'), out.join('\n'), 'utf8');
console.log(`已生成 content-summary.md（${out.length} 行）`);
