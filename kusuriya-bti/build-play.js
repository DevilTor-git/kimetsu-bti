/**
 * 生成零依赖单文件 play.html（同一份数据，无需 npm / Vite）
 * 用法: node build-play.js
 */
const fs = require('fs');
const path = require('path');

const root = __dirname;
const dataDir = path.join(root, 'src', 'data');
const cssFile = path.join(root, 'src', 'index.css');
const tplFile = path.join(root, 'player-template.html');
const outFile = path.join(root, 'play.html');

const strip = (code) =>
  code.replace(/^import\s+[\s\S]*?from\s+'[^']+';/gm, '').replace(/^export\s+/gm, '');

function loadData() {
  const files = ['dimensions.js', 'questions.js', 'types.js', 'branding.js'];
  const code = files.map((f) => strip(fs.readFileSync(path.join(dataDir, f), 'utf8'))).join('\n');
  return new Function(
    code +
      '\nreturn { dimensionMeta, dimensionOrder, DIM_EXPLANATIONS, questions, specialQuestions, HIDDEN_UNLOCK_RULE, TYPE_LIBRARY, TYPE_IMAGES, NORMAL_TYPES, FALLBACK_TYPE_CODE, HIDDEN_TYPE_CODE, SIMILARITY_THRESHOLD, TYPE_BRANDING };'
  )();
}

const data = loadData();
const css = fs.readFileSync(cssFile, 'utf8');
const tpl = fs.readFileSync(tplFile, 'utf8');

if (!tpl.includes('__CSS__') || !tpl.includes('__BTI_DATA__')) {
  console.error('模板缺少 __CSS__ 或 __BTI_DATA__ 占位符');
  process.exit(1);
}

const json = JSON.stringify(data).replace(/<\//g, '<\\/');
let html = tpl.replace('__CSS__', () => css).replace('__BTI_DATA__', () => json);
fs.writeFileSync(outFile, html, 'utf8');

// 语法自检
const script = html.match(/<script>([\s\S]+)<\/script>/);
let ok = true;
try {
  new Function(script[1]); // eslint-disable-line no-new-func
} catch (e) {
  ok = false;
  console.error('内联脚本语法错误:', e.message);
}
if (html.includes('__BTI_DATA__') || html.includes('__CSS__')) {
  ok = false;
  console.error('仍有未替换的占位符');
}

console.log(`已生成 play.html（${(Buffer.byteLength(html) / 1024).toFixed(1)} KB）`);
console.log(`题目 ${data.questions.length + data.specialQuestions.length} 道 / 类型 ${Object.keys(data.TYPE_LIBRARY).length} 个`);
console.log(`内联脚本语法检查: ${ok ? '通过' : '失败'}`);
process.exitCode = ok ? 0 : 1;
