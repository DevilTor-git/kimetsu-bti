# 鬼灭之刃角色测试（BTI）· 结构化数据说明

一个可直接对接计分流程的小红书风格趣味人格测试。**只输出 JSON 数据，不含任何页面代码。**

## 文件

| 文件 | 作用 |
| --- | --- |
| `demon-slayer-bti.json` | 测试数据：`meta` / `dimensions` / `questions` / `types` / `scoring` |
| `validate-bti.js` | 校验脚本：结构校验 + 权重平衡 + 8 型覆盖 + 20 万次随机作答模拟 |
| `smoke-test.js` | 最小接入示例：4 条固定作答路线，验证计分与隐藏款解锁 |
| `player-template.html` | 试玩页模板（UI + 交互逻辑，数据处留 `__BTI_DATA__` 占位符） |
| `build-player.js` | 把 JSON 注入模板，生成可双击打开的 `play.html` |
| `play.html` | **生成的成品**：单文件、零依赖、双击即玩 |
| `docs/index.html` | GitHub Pages 分支部署用的成品（`main` + `/docs`） |
| `dist/index.html` | 通用发布包（Netlify Drop / Vercel / Actions 上传目录） |
| `serve.js` / `site-test.js` | 零依赖静态服务器 + 起服务自检（200/404/穿透/meta） |
| `deploy.md` | 四种上线方式的操作手册（Netlify / Vercel / Pages / 临时隧道） |
| `.github/workflows/pages.yml` | 可选的 Pages Actions 部署（手动触发，避免与 /docs 冲突） |
| `player-runtime-test.js` | 用最小 DOM 沙箱跑一遍点击流程，验证页面逻辑 |
| `package.json` | npm 脚本：`build` / `serve` / `validate` / `smoke` / `test:player` / `test:site` |
| `validation-report.txt` / `smoke-test-report.txt` / `runtime-report.txt` / `site-report.txt` | 各脚本自动写入的 UTF-8 报告 |

运行校验与示例：

```powershell
node validate-bti.js
node smoke-test.js
node player-runtime-test.js
```

## 直接玩（本地试玩页）

`play.html` 是**单文件、零依赖**的成品页面，双击就能在浏览器里玩：封面 → 12 题 → 结果卡片（含隐藏款揭晓）。

```powershell
npm run build   # = node build-player.js，把 JSON 重新注入模板
start play.html # 打开浏览器（或直接双击 play.html）
```

- 手机上玩：把 `play.html` 发到手机打开，或直接缩窄浏览器窗口（布局是移动优先，最大宽度 430px）。
- 键盘：`Enter` 开始，`1`~`5` 选项，结果页可复制分享文案。
- **数据是唯一来源**：改 `demon-slayer-bti.json` 后必须重新 `npm run build`，页面不会自己读 JSON（`file://` 下 fetch 会被浏览器拦）。
- `player-template.html` 是页面的源码（模板），`play.html` 是构建产物，不要直接改 `play.html`。

## 发布到外网

纯静态单文件，任何静态托管都能跑（0 成本、无后端）。完整步骤见 **`deploy.md`**，摘要：

| 方式 | 适合 | 一条命令 / 一步操作 |
| --- | --- | --- |
| Netlify Drop | 最快试水，不想碰命令行 | 把 `dist` 文件夹拖到 <https://app.netlify.com/drop> |
| Vercel | 想要好看的固定域名 | `cd dist` 后 `npx vercel --prod` |
| GitHub Pages | 长期维护、走 git 流程 | push 到 GitHub，已备好 `.github/workflows/pages.yml` |
| 临时公网 | 马上发群里试玩 | `npm run serve` + `npx cloudflared tunnel --url http://localhost:8080` |

```powershell
npm run build     # 生成 dist/index.html（发布包）
npm run serve     # 本地/局域网预览 http://localhost:8080
npm run test:site # 起服务自检：200 / 404 / 目录穿越 / meta / 体积
```

## 数据总览

- **12 道题 / 52 个选项**（每题 4 个选项，其中 4 道题带第 5 个彩蛋选项）
- **3 个维度 × 2 极 = 8 种组合**，一一对应 **8 个角色**，不重不漏
- **1 个隐藏角色**，通过独立彩蛋计数解锁（随机作答命中率约 2.7%）

| 维度 key | 名称 | 正极 (+) | 负极 (−) | 锚点题（平分用） |
| --- | --- | --- | --- | --- |
| `blade` | 刀法流派 | **F** 直球猛攻 | **T** 技巧走位 | q10 |
| `social` | 社交电量 | **O** 社牛满格 | **A** 独行省电 | q11 |
| `aura` | 心性底色 | **S** 心软藏锋 | **H** 直给硬核 | q12 |

| 结果码 | 角色 | 定位 |
| --- | --- | --- |
| `FOS` | 灶门炭治郎 | 全员妈妈 |
| `FOH` | 炼狱杏寿郎 | 人形扩音器 |
| `TOS` | 我妻善逸 | 睡眠系战神 |
| `TOH` | 甘露寺蜜璃 | 粉红战神 |
| `FAS` | 灶门祢豆子 | 箱中待机 |
| `FAH` | 嘴平伊之助 | 野生莽夫 |
| `TAS` | 蝴蝶忍 | 微笑毒舌 |
| `TAH` | 富冈义勇 | 面瘫社死王 |
| `BOSS`（隐藏） | 鬼舞辻无惨 | 千年老板 |

## 数据结构

### dimensions[]

```json
{
  "key": "blade",
  "name": "刀法流派",
  "subtitle": "你解决问题的方式",
  "positive": { "code": "F", "label": "直球猛攻", "slogan": "砍就完事", "emoji": "⚔️", "desc": "…" },
  "negative": { "code": "T", "label": "技巧走位", "slogan": "花式绕后", "emoji": "🌀", "desc": "…" },
  "tieBreakDefault": "F",
  "anchorQuestionId": "q10",
  "maxAbsScore": 16
}
```

### questions[]

```json
{
  "id": "q01",
  "no": 1,
  "dimension": "blade",
  "scene": "副本、项目、生活里的难题，反正都是 Boss。",
  "title": "组队打 Boss，你的开团方式",
  "options": [
    { "id": "q01a", "text": "直接冲上去，边砍边喊让队友小心", "effects": { "blade": 2, "social": 1, "aura": 1 } },
    { "id": "q02e", "text": "让他们玩，我负责最后买单和总结", "effects": { "blade": 0, "social": 0, "aura": 0 }, "egg": 1 }
  ]
}
```

- `dimension` 是该题的**主题目轴**（每题只标一个，便于做进度/分支）
- 选项可以同时影响多个轴（主 +2，副 ±1），`egg: 1` 表示彩蛋选项（不加维度分，只加彩蛋值）

### types[]

```json
{
  "id": "tanjiro", "code": "FOS", "codeCn": "直·社·柔",
  "name": "灶门炭治郎", "nickname": "全员妈妈", "emoji": "🌿", "color": "#1E7A5A",
  "priority": 1, "hidden": false,
  "vector": { "blade": "F", "social": "O", "aura": "S" },
  "tagline": "…", "description": "…", "traits": ["…"], "memes": ["…"],
  "flaw": "…", "quote": "…", "breathing": "…",
  "radar": { "战力": 92, "社交": 88, "心软": 97, "省电": 15 },
  "bestMatch": { "id": "shinobu", "code": "TAS", "name": "蝴蝶忍", "reason": "…" },
  "clash": { "id": "giyu", "code": "TAH", "name": "富冈义勇", "reason": "…" },
  "shareText": "…"
}
```

隐藏类型额外带 `unlock: { eggPointsAtLeast, hint, rarityApprox }` 与 `revealText`，`bestMatch` 为 `null`。

## 计分流程（对接只需 3 步）

1. **累加**：把所选选项的 `effects` 逐维度相加 → `scores = { blade, social, aura }`；同时累加 `egg` → `eggPoints`。
2. **定向**：`score > 0` 取 `positive.code`，`score < 0` 取 `negative.code`；`score === 0` 时先看该维度 `anchorQuestionId` 那道题的选择（`effects[该维度]` 的正负），仍为 0 才用 `tieBreakDefault`。
3. **取码 & 命中**：按 `scoring.dimensionOrder` 拼出 3 位码（如 `FOS`），在 `hidden === false` 中取 `code` 相同者。

补充规则：

- **彩蛋优先**：`eggPoints >= 3` 时直接返回隐藏类型 `BOSS`，覆盖普通结果。
- **兜底**：找不到完全匹配的码时，取汉明距离最小的可见类型，距离相同看 `priority`（本数据 8 型铺满组合，正常不会触发）。
- **归一化**：`normalized = round(score / 16 * 100)`，得到 −100~100，可直接画雷达/进度条。16 是**绝对值上限**（全选同一极的路线才会打满），普通路线的绝对值通常在 4~12 之间。
- **匹配度**：`1 - 汉明距离 / 3`，用于展示其他角色的相似度。
- 完整伪代码见 `scoring.pseudoCode`，可直接照抄。

### 最小验证片段

```js
const data = require('./demon-slayer-bti.json');
const optionIndex = {};
data.questions.forEach((q) => q.options.forEach((o) => (optionIndex[o.id] = o)));

function run(answers) {
  const scores = { blade: 0, social: 0, aura: 0 };
  let eggPoints = 0;
  for (const id of answers) {
    for (const k of data.scoring.dimensionOrder) scores[k] += optionIndex[id].effects?.[k] ?? 0;
    eggPoints += optionIndex[id].egg ?? 0;
  }
  const code = data.scoring.dimensionOrder
    .map((k) => {
      const d = data.dimensions.find((x) => x.key === k);
      return scores[k] > 0 ? d.positive.code : scores[k] < 0 ? d.negative.code : d.tieBreakDefault;
    })
    .join('');
  const hidden = data.types.find((t) => t.hidden);
  if (eggPoints >= hidden.unlock.eggPointsAtLeast) return hidden;
  return data.types.find((t) => !t.hidden && t.code === code);
}

console.log(run(data.questions.map((q) => q.options[0].id)).name); // 例如 灶门炭治郎
```

## 设计约定（改数据时请保持）

- **每题在每个维度上的选项权重合计必须为 0**：否则该轴有系统性偏好，结果会失真。校验脚本会报错。
- 8 个可见类型必须铺满 3 位组合，否则会走兜底逻辑。
- `bestMatch` / `clash` 建议双向对称（A 指向 B 时 B 也指向 A），校验脚本会对非双向给警告。
- 新增题目时：主影响 ±2，副影响 ±1，并保持同一题内正负配平；新增维度则组合数翻倍，需要同时补角色。

## 说明

同人二创趣味测试，非官方授权，仅用于娱乐与社交分享；角色与作品版权归原作者及版权方所有。若用于商业投放，请替换为原创角色或取得授权。
