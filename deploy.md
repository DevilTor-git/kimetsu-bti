# 让外网的人来玩 · 发布指南

这个测试是**纯静态单文件**（`dist/index.html`，约 57 KB，零依赖、无后端、不收集数据），所以任何静态托管都能直接跑，成本 0。

## 0. 先构建发布包

```powershell
npm run build        # 生成 play.html 和 dist/index.html
npm run serve        # 可选：本地起服务看效果 http://localhost:8080
```

> `dist/` 就是最终要上传的东西，里面只有 `index.html`。改完 JSON 记得重新 `npm run build`。

---

## 方案 A：Netlify Drop（最快，1 分钟，不用命令行）

1. 打开 <https://app.netlify.com/drop>
2. 把整个 **`dist` 文件夹**拖进页面
3. 立刻得到一个 `https://随机名字.netlify.app` 的公网地址，手机电脑都能开
4. 想改名/长期保留：登录后 Claim 这个站点，在 Site settings → Change site name 改成比如 `kimetsu-bti`

更新：重新 `npm run build`，再拖一次 `dist`（或登录后在 Deploys 里拖）。

---

## 方案 B：Vercel（一行命令，自动 HTTPS，域名好看）

在项目根目录开一个终端：

```powershell
npx vercel --prod
```

- 第一次会让你在浏览器登录（GitHub / Google 邮箱都行）
- 提示 `Set up and deploy` 选 `Y`
- "In which directory is your code located?" 填 **`./dist`**（或先 `cd dist` 再执行 `npx vercel --prod`）
- 结束后会输出 `https://xxx.vercel.app`

更新：改完 JSON → `npm run build` → 再跑一次 `npx vercel --prod`。

---

## 方案 C：GitHub Pages（最稳，免费长期，走 git 流程）

仓库已经初始化好并提交了，`docs/index.html` 就是 Pages 需要的成品。

**第 1 步：在 GitHub 新建仓库**（不要勾选 README / .gitignore / license，保持空仓库），然后在项目根目录执行：

```powershell
git remote add origin https://github.com/<你的用户名>/<仓库名>.git
git push -u origin main
```

> 也可以在 VS Code 左侧「源代码管理」面板点 **Publish to GitHub**，一步建仓库并推送，不用敲命令。

**第 2 步：开启 Pages（二选一）**

| 方式 | 操作 | 结果 |
| --- | --- | --- |
| **分支部署（推荐，最省事）** | Settings → Pages → Source: `Deploy from a branch` → Branch: `main`，目录选 **`/docs`** → Save | 1 分钟后 `https://<用户名>.github.io/<仓库名>/` 可访问 |
| Actions 部署（可选） | Settings → Pages → Source: `GitHub Actions`，再到 Actions 页手动运行 `Deploy static site to Pages` | 由 JSON 现场构建并自动跑校验 |

> 两种方式只选一种。工作流默认只支持手动触发，所以选「分支部署」时不会出现红色失败。

后续更新：

```powershell
npm run build                    # 重新生成 docs/ 和 dist/
git add . && git commit -m "update"
git push
```


---

## 方案 D：临时公网链接（不部署，适合马上发群里试）

前提：你的电脑开着，且允许内网穿透。

```powershell
# 终端 1
npm run serve

# 终端 2（任选其一）
npx localtunnel --port 8080
npx cloudflared tunnel --url http://localhost:8080
```

- `cloudflared` 拿到的是 `https://xxx.trycloudflare.com`，直接能开
- `localtunnel` 拿到的是 `https://xxx.loca.lt`，**首次访问需要填一次密码**（页面会显示你电脑的公网 IP，输入即通过），体验一般
- 关掉终端链接就失效，只适合临时试用

### 同一个 WiFi 用手机看（不打洞）

```powershell
npm run serve
ipconfig          # 找 IPv4 地址，比如 192.168.1.23
# 手机浏览器打开 http://192.168.1.23:8080
```

---

## 发布后建议做这几件事

| 事项 | 说明 |
| --- | --- |
| 分享卡片 | 页面已内置 `og:title` / `og:description` / `theme-color`。想要大图预览，再加一张 **1200×630 PNG** 并写绝对地址：`<meta property="og:image" content="https://你的域名/og-cover.png">` |
| 小红书引流 | 小红书正文不能直接点外链，常见做法是「主页简介放链接 + 评论区置顶 + 私信自动回复」，配图用结果卡截图 |
| 访问统计 | 无后端、无埋点；想统计可加 Cloudflare Web Analytics 或 umami，一行 script 即可 |
| 缓存 | 单文件且内容会变，托管平台默认会给 HTML 短缓存，不用额外配置 |
| 手机体验 | 页面是移动优先（最大宽 430px），建议真机检查一遍：答题点击、长文案换行、复制分享文案 |

## ⚠️ 合规提醒

这是**同人二创**内容，角色版权归原作者与版权方。公开传播用于娱乐通常问题不大，但：

- 页脚已写明「非官方授权，仅用于娱乐与社交分享」
- 不要用于付费、广告投放、带货或冒充官方
- 若要商业化，建议替换成原创角色（数据结构不用改，只改 `types` 和角色名）

## 更新流程（记住这一条就够）

```
改 demon-slayer-bti.json → npm run build → 重新上传 dist（或 git push）
```
