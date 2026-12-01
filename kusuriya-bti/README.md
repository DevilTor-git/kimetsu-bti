# 药屋少女的呢喃 · YBTI（内容阶段）

按 `lov-xbti-creator` 的 `references/xbti-data-format.md` 契约产出的内容数据，**尚未接工程**（React + Vite 渲染层待定）。

## 文件

| 文件 | 说明 |
| --- | --- |
| `src/data/dimensions.js` | 5 模型 × 3 子维度 = 15 维，含 L/M/H 解释文案 |
| `src/data/questions.js` | 30 道主题目（每维 2 题，3 选项，值 1/2/3）+ 2 道隐藏款触发题 |
| `src/data/types.js` | 17 张卡（15 正常 + 1 隐藏 + 1 兜底）、`TYPE_IMAGES`、`NORMAL_TYPES`（15 个 pattern） |
| `validate-content.js` | 契约校验 + 3 万次随机作答模拟，输出 `content-report.txt` |
| `content-report.txt` | 最近一次校验报告（UTF-8） |
| `make-summary.js` | 生成人类可读审阅稿 |
| `content-summary.md` | 审阅稿：15 维表 + 30 题清单 + 16 型卡表 + 计分规则 |
| `expand-desc.js` | 一次性脚本：把 desc 补到 200 字以上（已执行，可留作参考） |

## 线上地址

| 站点 | 地址 |
| --- | --- |
| 药屋少女的呢喃 · YBTI | **https://deviltor-git.github.io/kimetsu-bti/kusuriya/** |
| 鬼灭之刃角色测试（原有，未改动） | https://deviltor-git.github.io/kimetsu-bti/ |

发布流程（挂到现有 Pages 的 `/docs/kusuriya/` 子目录，不影响根目录站点）：

```powershell
node build-play.js      # 生成 play.html
node deploy-docs.js     # 复制到 ../docs/kusuriya/index.html
git add ../docs/kusuriya ; git commit -m "publish" ; git push
```

## 头像生成：Key 的限制（已核实源码）

`lov-image-creator/gen_image.py` 里是**硬编码**的：

```python
api_key = os.environ.get("ZENMUX_API_KEY")
client = genai.Client(api_key=api_key, vertexai=True,
    http_options=types.HttpOptions(api_version="v1",
        base_url="https://zenmux.ai/api/vertex-ai"))
```

- 只要走这个脚本，就必须是 `ZENMUX_API_KEY` + `--model`（或 `ZENMUX_IMAGE_MODEL`）
- **DeepSeek 不能替代**：它只有文本模型，没有图像生成能力，接口也不是 Vertex 协议
- 可选替代路线：① 换一个 OpenAI Images 兼容服务（OpenAI / 即梦 / 通义万相 / 硅基流动等），写 ~40 行适配脚本；② 用宿主原生图像工具；③ 零成本方案：用 SVG/HTML 生成卡面（emoji + 主题色 + 文字），可编辑


| 产物 | 用途 | 依赖 |
| --- | --- | --- |
| `play.html` | **单文件试玩版**，双击即玩（数据已内联） | 无 |
| `src/**` + `index.html` + `vite.config.mjs` | 标准 React + Vite 工程（可继续开发/部署） | 需 `npm install` |

```powershell
node build-play.js     # 用 src/data 重新生成 play.html
node test-play.js      # DOM 沙箱跑一遍点击流程（13 项断言）
node test-scoring.js   # 计分逻辑单测（16 项断言）
node validate-content.js
npm install && npm run dev   # React 版（默认 http://localhost:5176）
```

> ⚠️ 本机执行 `npm install` 时 `esbuild` 的 postinstall 会报 `0xC0000142` + `EPERM`（环境限制，不是代码问题），所以这里只验证了单文件版与计分逻辑；React 版请在本地或 CI 里构建。

## 工程结构

```
kusuriya-bti/
├── index.html            # Vite 入口
├── vite.config.mjs
├── package.json
├── play.html             # 生成的单文件试玩版
├── player-template.html  # 单文件版模板（__CSS__ / __BTI_DATA__ 占位）
├── build-play.js
├── test-play.js / test-scoring.js / validate-content.js
├── content-summary.md / content-report.txt
└── src/
    ├── main.jsx / App.jsx / index.css
    ├── components/{IntroScreen,TestScreen,ResultScreen}.jsx
    ├── logic/scoring.js
    └── data/{dimensions,questions,types,branding}.js
```

## 校验结果（最近一次）

- 结构 / 维度配平（每维 2 题）/ pattern 覆盖 / 计分链路：**全部通过，0 错误 0 警告**
- pattern 最小距离 6，中位 13，最大 25（15 个正常型互不重叠）
- 随机作答模拟：各型占比 2.97%–11.90%，隐藏款 3.61%，走兜底 0.26%

## 设计说明

- **15 维**：药理（求知/实证/风险）、人心（读人/共情/社交）、权谋（主动/规则/藏锋）、表达（直球/外放/幽默）、生存（野心/冒险/独处）
- **16 型**：10 位主要角色（猫猫、壬氏、玉叶妃、阿多妃、梨花妃、里树妃、小兰、高顺、罗汉、罗门）+ 5 位配角（红娘、子翠、楼兰、姚儿、猫猫的母亲）+ 1 个隐藏（皇帝）
  - 配角卡里带 `review: true` 标记：红娘之外的 4 位身份/称谓待与原作核对，改文案即可，不影响计分
- 没用 5 个不确定的配角名，改用身份原型，避免写错角色；确认后可一键替换
- 触发题两道，叠加大五分之一概率条件（D15 = H），隐藏命中率约 3.6%
- 文案已避开大剧透（不写壬氏身份、不写罗汉与猫猫的关系）

## 待办（工程阶段）

1. 引擎：skill 包内**不含** XBTI 模板（`SKILL.md` 里的仓库是 `example.com` 占位符），需自建 Vite 工程或提供真实模板地址
2. 头像：`TYPE_IMAGES` 已留 17 个路径，`image/*.png` 需要 `lov-image-creator` + `ZENMUX_API_KEY`
3. `SPECIAL` 维度题目不要进 15 维累加，只用于隐藏判定（`HIDDEN_UNLOCK_RULE`）
