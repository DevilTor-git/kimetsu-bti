import { dimensionOrder } from '../data/dimensions.js';
import { questions, specialQuestions, HIDDEN_UNLOCK_RULE } from '../data/questions.js';
import {
  NORMAL_TYPES,
  TYPE_LIBRARY,
  FALLBACK_TYPE_CODE,
  HIDDEN_TYPE_CODE,
  SIMILARITY_THRESHOLD,
} from '../data/types.js';

// 30 道主题目 + 2 道隐藏触发题
export const ALL_QUESTIONS = [...questions, ...specialQuestions];

// 15 维 × 每维最大差 2 分 = 30
export const MAX_DISTANCE = dimensionOrder.length * 2;

/** 原始分 2-6 → L/M/H（skill 契约：≤3 L，=4 M，≥5 H） */
export function levelOf(sum) {
  if (sum <= 3) return 'L';
  if (sum === 4) return 'M';
  return 'H';
}

/** 题目作答 { [questionId]: 1|2|3 } → 15 位向量 */
export function toVector(answers) {
  const sums = {};
  dimensionOrder.forEach((d) => { sums[d] = 0; });
  questions.forEach((q) => {
    const v = answers[q.id];
    if (typeof v === 'number') sums[q.dim] += v;
  });
  return {
    sums,
    vector: dimensionOrder.map((d) => levelOf(sums[d])),
  };
}

/** 两个 15 位向量的曼哈顿距离 */
export function vectorDistance(a, b) {
  let d = 0;
  for (let i = 0; i < a.length; i += 1) {
    d += Math.abs('LMH'.indexOf(a[i]) - 'LMH'.indexOf(b[i]));
  }
  return d;
}

export function flattenPattern(pattern) {
  return pattern.replace(/-/g, '').split('');
}

function hiddenUnlocked(answers, vector) {
  const rule = HIDDEN_UNLOCK_RULE;
  const baseHit = rule.questionIds.every((qid) => answers[qid] === rule.requiredValues[qid]);
  if (!baseHit) return false;
  if (!rule.alsoRequires) return true;
  return Object.entries(rule.alsoRequires).every(([dim, level]) => {
    const idx = dimensionOrder.indexOf(dim);
    return idx >= 0 && vector[idx] === level;
  });
}

/**
 * 主计分入口
 * @param {Record<string, number>} answers questionId → 1|2|3
 */
export function scoreOf(answers) {
  const { sums, vector } = toVector(answers);

  const ranked = NORMAL_TYPES.map((t) => {
    const d = vectorDistance(vector, flattenPattern(t.pattern));
    return {
      code: t.code,
      pattern: t.pattern,
      distance: d,
      similarity: Number(Math.max(0, 1 - d / MAX_DISTANCE).toFixed(2)),
      card: TYPE_LIBRARY[t.code],
    };
  }).sort((a, b) => a.distance - b.distance || a.code.localeCompare(b.code));

  const best = ranked[0];
  const hidden = hiddenUnlocked(answers, vector);
  const fallback = !hidden && best.similarity < SIMILARITY_THRESHOLD;
  const typeCode = hidden
    ? HIDDEN_TYPE_CODE
    : fallback
      ? FALLBACK_TYPE_CODE
      : best.code;

  return {
    sums,
    vector,
    hidden,
    fallback,
    distance: best.distance,
    similarity: best.similarity,
    bestCode: best.code,
    typeCode,
    type: TYPE_LIBRARY[typeCode],
    ranked,
  };
}
