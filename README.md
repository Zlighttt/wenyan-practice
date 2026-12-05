# 文言文实词与特殊句式练习

高三语文文言文练习网页：**334 道题**（实词释义 234 + 特殊句式 100），一页一题，答完立即公布正确答案，错题自动记录，支持一键导出 Word 错题汇总。

整个网站是**一个 HTML 文件**，双击就能离线打开，不依赖网络和任何后端。

| 首页 | 答题页（横屏） | 手机竖屏 |
|---|---|---|
| ![首页](docs/screenshot-home.png) | ![答题页](docs/screenshot-quiz.png) | <img src="docs/screenshot-mobile.png" width="200"> |

## 功能

- **逐句设题**：句子中考查的实词用【】高亮，下方 A/B/C/D 四个选项，选项顺序每次随机。
- **立即反馈**：作答后公布正确答案与你的选择；答案区固定高度，公布答案不会挤动选项。
- **错题本**：答错自动记录，含错次与已订正次数；**答对的题目也可以点答案区的「＋ 加入错题本」手动收藏**（再点一次移出）。错题本存在浏览器本地，刷新不丢。
- **一键导出 Word**：
  - 错题汇总（含订正区）
  - 全部题目与答案
  - 错题本
- **继续上次练习**：作答进度自动保存，刷新或关掉页面后可回到原题号。
- **横屏布局**：左侧「← 上一题」、右侧「下一题 →」，也可点屏幕两侧或用键盘。
- **练习配置**：范围（全部 / 实词 / 句式 / 错题重练）、题量（10 / 20 / 50 / 全部）、顺序（讲义顺序 / 随机）。
- **自适应**：桌面、平板、手机都能用；深色模式跟随系统。

### 快捷键

| 按键 | 作用 |
|---|---|
| `A` `B` `C` `D`（或 `1`–`4`） | 选择对应选项 |
| `空格` / `Enter` / `→` | 下一题 |
| `←` | 上一题 |

## 快速开始

### 直接使用

下载 [`dist/index.html`](dist/index.html)，用浏览器打开即可。

### 本地开发

需要 Node.js 18 及以上，**无需安装任何依赖**。

```bash
npm run validate   # 校验题库
npm run build      # 生成 dist/index.html
npm run serve      # 本地预览 http://localhost:8080
```

## 目录结构

```
.
├── dist/
│   ├── index.html          # 构建产物：单文件网站（GitHub Pages 发布这个目录）
│   └── .nojekyll
├── src/
│   ├── app.html            # 页面模板（结构 + 样式 + 交互逻辑）
│   ├── data/
│   │   ├── words.json      # 实词题库（234 题）
│   │   └── patterns.json   # 句式题库（100 题）
│   └── vendor/
│       ├── docx.umd.js     # 第三方库 docx 8.5.0（MIT）
│       └── README.md
├── scripts/
│   ├── build.mjs           # 打包成单文件
│   ├── validate.mjs        # 题库校验
│   └── serve.mjs           # 本地预览服务
├── docs/
│   ├── 题库格式说明.md
│   └── screenshot-*.png     # README 用的界面截图
├── .github/workflows/
│   ├── ci.yml              # 每次推送校验题库 + 确认 dist 已同步
│   └── deploy-pages.yml    # 自动部署到 GitHub Pages
└── package.json
```

## 修改题库

题库是纯 JSON，改起来很直接：

```jsonc
// src/data/words.json —— 实词题，{} 里是考查的词
{"w": "人生{几何}", "a": "多少", "d": ["数学上的几何", "多少个", "形状"]}

// src/data/patterns.json —— 句式题，不加 {}
{"w": "匪女之为美", "a": "判断句（否定）", "d": ["宾语前置句", "定语后置句", "被动句"]}
```

字段含义、干扰项编写原则见 [docs/题库格式说明.md](docs/题库格式说明.md)。

改完记得三步：

```bash
npm run validate   # 确认没写错
npm run build      # 重新生成 dist/index.html
git add -A && git commit -m "更新题库"
```

`dist/` 需要一起提交——GitHub Pages 直接发布它，CI 也会检查它是否与 `src/` 同步。

## 部署到 GitHub Pages

1. 把本仓库推送到 GitHub。
2. 进入仓库 **Settings → Pages**。
3. **Build and deployment → Source** 选 **GitHub Actions**。
4. 推送即自动部署，地址为 `https://<你的用户名>.github.io/<仓库名>/`。

也可以不设 Actions，直接把 `dist/index.html` 传到任意静态托管（GitHub Pages 分支模式、Netlify、Vercel、对象存储都行）。

## 数据说明

- 错题本、答题进度、累计统计都存在**当前浏览器**的 `localStorage`（键名 `wyw_shici_v1`），不会上传到任何服务器。
- 因此**换设备或换浏览器不会同步**，清浏览器数据也会一并清掉。
- 导出的 Word 文件在浏览器本地生成，不经过服务器。

## 题库说明

- 实词题覆盖教材重点实词 200 个；一句多词的情况拆成了多题（如「日**参**省乎己」与「日参**省**乎己」各一题），所以实词题数为 234 而非 200。
- **干扰项为自行编写**；如果你发现某道题的干扰项太偏或太易，欢迎提 Issue 或直接改 `src/data/*.json`。

## 第三方库

| 库 | 版本 | 许可 | 用途 |
|---|---|---|---|
| [docx](https://github.com/dolanmiu/docx) | 8.5.0 | MIT | 浏览器端生成 `.docx` |

详见 [`src/vendor/README.md`](src/vendor/README.md)。
