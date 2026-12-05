<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/banner-dark.png">
    <img src="assets/banner.png" width="760" alt="一张地铁图：路线图、代码库、学习路线、历史、故事五条彩色线路汇入「Your Agent」站，再并行驶向终点站「Subway Map」。">
  </picture>
</p>

<h3 align="center">万物皆可画成地铁图。</h3>

<p align="center">
给 <b>Claude Code</b>、<b>Codex</b>、<b>Cursor</b>、<b>Gemini CLI</b>、<b>OpenCode</b> 等 AI 编程助手用的 Agent Skill。<br>
学习路线、代码架构、产品规划、历史脉络、小说情节，一句话变成出版级的地铁线路图：SVG、可交互 HTML、PNG。
</p>

<p align="center">
  <a href="https://agentskills.io"><img src="https://img.shields.io/badge/Agent_Skill-metro-1b1b1f?style=flat-square" alt="Agent Skill"></a>
  <a href="#安装"><img src="https://img.shields.io/badge/Claude_Code-plugin-D97757?style=flat-square" alt="Claude Code plugin"></a>
  <img src="https://img.shields.io/badge/依赖-0-1b1b1f?style=flat-square" alt="零依赖">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-1b1b1f?style=flat-square" alt="MIT license"></a>
  <a href="https://github.com/zszdsze/metro-anything/actions/workflows/ci.yml"><img src="https://github.com/zszdsze/metro-anything/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
</p>

<p align="center">
  <a href="https://zszdsze.github.io/metro-anything/"><b>在线试玩</b></a> ·
  <a href="#作品集">作品集</a> ·
  <a href="#安装">安装</a> ·
  <a href="#能画什么">能画什么</a> ·
  <a href="#metro-格式">格式</a> ·
  <a href="#原理">原理</a> ·
  <a href="README.md">English</a>
</p>

---

让你的 AI 助手画一张任何主题的地铁图。它会先调研主题、设计线网（哪些脉络是线路、它们在哪里交汇），然后写一个 40 行左右的文本文件。内置的渲染器负责制图：45° 走线、平行轨道、换乘站胶囊、互相避让的站名、图例。最后 agent 会自己跑 lint、看一眼 PNG，把不满意的地方改掉。

<p align="center">
  <img src="assets/demo.gif" width="760" alt="动画：编辑器里逐行写出 .metro 文本，下方的地铁图随之一站一站长出来。">
  <br><sub>AI 只写几行文本，metro-anything 负责把图画出来。</sub>
</p>

```text
/metro 把大模型工程师的学习路线画成地铁图
```

<p align="center">
  <a href="examples/llm-engineer.zh.svg"><img src="examples/llm-engineer.zh.png" alt="大模型工程师学习地铁图：基础线汇入 Transformer 换乘站，分成模型线、部署线、应用线，最后在「生产级 AI 应用」终点站汇合，下方流过「算力之河」。"></a>
  <br><sub><a href="examples/llm-engineer.zh.metro"><code>examples/llm-engineer.zh.metro</code></a>：43 行文本进去，一张地铁图出来。点击查看高清 SVG。</sub>
</p>

## 快速开始

```bash
npx skills add zszdsze/metro-anything
```

然后在 Claude Code 里（Codex 里用 `$metro`）：

```text
/metro 画出这个代码库里一次请求的完整链路
/metro 从零学 Rust 的路线图，一直到异步编程
/metro 我们 2027 年的产品规划，未完成的用虚线
/metro 西游记取经路线
```

不需要 API Key，不需要 `npm install`。渲染器是一个零依赖的 JavaScript 文件，Node 18+ 即可运行（浏览器里也能跑）。

## 作品集

<table>
  <tr>
    <td colspan="2"><a href="examples/claude-code.svg"><img src="examples/claude-code.png" alt="Claude Code 功能地铁图（paper 主题）：子代理、指令与记忆、技能与命令、工具与 MCP、自动化、权限与控制六条线，在 Plugins 汇成四线换乘枢纽。"></a></td>
  </tr>
  <tr>
    <td colspan="2"><sub><b>产品功能。</b>The Claude Code Metro：扩展、定制和自动化 Claude Code 的六条路线，以及它们交汇的车站（Plugins 是四线换乘枢纽）。由 agent 用这个 skill 画出，每个车站都对照了 Claude Code 官方文档和命令行帮助。<a href="examples/claude-code.metro">源文件</a></sub></td>
  </tr>
  <tr>
    <td colspan="2"><a href="examples/journey-to-the-west.zh.svg"><img src="examples/journey-to-the-west.zh.png" alt="西游记取经线路图：唐僧、孙悟空、猪八戒、沙僧、白龙马五条线在五行山、鹰愁涧、高老庄、流沙河依次汇入取经主线，观音菩萨的紫线从灵山东行点化四徒，灵山之后五线散开，各成正果。"></a></td>
  </tr>
  <tr>
    <td colspan="2"><sub><b>故事线。</b>西游记 · 取经线路图：师徒五人各是一条线，在五行山、鹰愁涧、高老庄、流沙河依次汇入取经主线，越走越粗；悟空两次被逐是主线下方的小弯；到了灵山五线散开，各成正果。由 agent 用这个 skill 画出。<a href="examples/journey-to-the-west.zh.metro">源文件</a></sub></td>
  </tr>
  <tr>
    <td width="50%"><a href="examples/ai-history.svg"><img src="examples/ai-history.png" alt="The AI Metro：人工智能 75 年史。"></a></td>
    <td width="50%"><a href="examples/ai-agent.svg"><img src="examples/ai-agent.png" alt="AI 智能体解剖图，深色主题，菱形环线。"></a></td>
  </tr>
  <tr>
    <td><sub><b>历史时间线。</b>The AI Metro：从图灵测试到智能体，五条线在 ELIZA、Transformer、GANs、ChatGPT 交汇。<a href="examples/ai-history.metro">源文件</a></sub></td>
    <td><sub><b>系统架构。</b>AI 智能体的解剖图，菱形环线（思考 → 行动 → 观察 → 反思），<code>night</code> 深色主题。<a href="examples/ai-agent.metro">源文件</a></sub></td>
  </tr>
  <tr>
    <td width="50%"><a href="examples/how-metro-works.svg"><img src="examples/how-metro-works.png" alt="代码库地图：CLI、在线试玩、作品集构建三个入口汇入同一条 compile() 主干，再分流到 HTML、实时预览和 PNG 导出。"></a></td>
    <td width="50%"><a href="examples/internet.svg"><img src="examples/internet.png" alt="互联网简史地铁图：网页、商业、网络、社交、移动五条线在电子邮件、万维网、Netscape、AWS、iPhone、5G 交汇。"></a></td>
  </tr>
  <tr>
    <td><sub><b>代码库。</b>agent 用这个 skill 读完本仓库，画出 <code>.metro</code> 文件变成图片的全过程：三个入口，共用一个 <code>compile()</code>，每个模块一个区域。<a href="examples/how-metro-works.metro">源文件</a></sub></td>
    <td><sub><b>历史时间线。</b>互联网简史，从 Memex（1945）到 ChatGPT：五条线在电子邮件、万维网、Netscape、AWS、iPhone、5G 交汇。同样由 agent 用 skill 画出。<a href="examples/internet.metro">源文件</a></sub></td>
  </tr>
  <tr>
    <td colspan="2"><a href="examples/three-kingdoms.zh.svg"><img src="examples/three-kingdoms.zh.png" alt="三国演义地铁线路图：魏、蜀、吴三条线在讨伐董卓、赤壁之战处交织成辫状，长江从下方流过，复古纸张主题。"></a></td>
  </tr>
  <tr>
    <td colspan="2"><sub><b>故事线。</b>三国演义 · 地铁线路图：魏蜀吴三线在「讨伐董卓」「赤壁之战」交织，长江横贯，<code>paper</code> 复古主题。<a href="examples/three-kingdoms.zh.metro">源文件</a></sub></td>
  </tr>
</table>

每张图同时是一个可交互网页：滚轮缩放、拖拽平移、悬停或点击某条线让它高亮，一键下载 PNG / SVG。在[在线试玩](https://zszdsze.github.io/metro-anything/)里打开看看。

## 能画什么

只要是「几条脉络并行、又在某些点交汇」的东西都可以：

| 图 | 线路是 | 车站是 | 试试 |
| --- | --- | --- | --- |
| 学习路线 | 学习方向 | 知识点（按顺序） | `/metro 成为数据工程师的路线图` |
| 代码库 | 请求链路 / 数据流 | 模块和服务 | `/metro 这个仓库的登录鉴权是怎么走的` |
| 系统架构 | 穿过系统的路径 | 组件 | `/metro 我们的下单链路，按层分区` |
| 产品规划 | 团队 / 业务线 | 版本（计划中 = 虚线） | `/metro Web、移动端、AI 三条线的季度规划` |
| 历史 | 流派、国家、技术 | 事件和年份 | `/metro 中国互联网二十年` |
| 故事 | 人物 | 情节；人物相遇处是换乘站 | `/metro 红楼梦主要人物的命运线` |
| 职业 / 入职 | 可选的路径 | 技能和职级 | `/metro 前端、后端、算法三条职业路线` |
| 事故复盘 / 流程 | 参与方 | 步骤和交接 | `/metro 上周那次线上事故的时间线` |

## 安装

**Claude Code（插件）**

```bash
claude plugin marketplace add zszdsze/metro-anything
claude plugin install metro@metro-anything
```

**任何 agent（Claude Code、Codex、Cursor、Gemini CLI、OpenCode……）用 skills CLI 安装**

```bash
npx skills add zszdsze/metro-anything
```

**让 agent 自己装。** 把这句话贴给任意 AI 编程助手：

> 安装 metro skill：阅读 https://raw.githubusercontent.com/zszdsze/metro-anything/main/INSTALL.md 并按步骤执行。

**手动安装。** 把 [`skills/metro`](skills/metro) 文件夹复制到 agent 的 skills 目录，例如 Claude Code 的 `~/.claude/skills/metro`，Codex 的 `~/.agents/skills/metro`。

**只用渲染器**，不用 agent：

```bash
npx github:zszdsze/metro-anything render map.metro --png
```

PNG 导出会调用本机的 Chrome、Edge、Brave 或 Chromium（无头模式）。没有浏览器也没关系，SVG 和可交互 HTML 照样生成，HTML 页面里也有 PNG 下载按钮。

## .metro 格式

一张图就是一个类 Markdown 的短文本：`##` 标题是线路，列表项是车站（带网格坐标），同一个站名出现在两条线上就是换乘站。

```markdown
# 大模型工程师学习地铁图
> 从 Python 到生产级 AI 应用

## 基础线 [blue] | 数学、代码与深度学习
- Python @0,4 [major] | 起点站
- 线性代数 @2,4 | 矩阵·向量
- Transformer @10,4 [major] | 注意力机制

## 应用线 [green] | 用模型解决问题
- Transformer
- 提示工程 @13,7 | 少样本·思维链
- RAG @15,7 | 检索增强生成

river: -1,5.6 11,5.8 28,5.5 | 算 力 之 河
```

- `@x,y` 网格坐标（x 向右、y 向下）。只写一次；在别的线路里重复站名即可共用这个站。不写坐标的车站会沿着所在线路的这一行继续往右排。
- 颜色用 `[red]` … `[grey]` 或 `#hex`，会随主题自动适配。`[major]` 重要站、`[planned]` 计划中、`[n]`/`[se]`… 指定站名方位。
- `| 备注` 是站名下方的小字。`+ 站名` 开一条支线。`- @x,y` 是无名途经点。
- 还有 `zone:` 分区、`river:` 河流、`transfer:` 步行换乘、`theme:` 主题、`footnote:` 脚注。

完整语法见 [syntax.md](skills/metro/references/syntax.md)，布局技巧见 [layout.md](skills/metro/references/layout.md)，各类地图的配方见 [recipes.md](skills/metro/references/recipes.md)。

## 命令行

```text
metro render <map.metro> [-o out.svg|out.html|out.png] [--theme classic|night|paper] [--png] [--debug]
metro check  <map.metro> [--json] [--strict]
metro png    <map.metro> [-o out.png] [--scale 2]
metro new    roadmap|architecture|history|plan|story [--lang zh]
metro themes
```

`metro check` 是 agent 的反馈回路：线路穿站不停、两条线叠在一起、站点太挤、站名放不下，都会给出带修改建议的提示。

## 原理

1. **解析**：`.metro` 文本变成线路、车站和区间；同名车站自动合并为换乘站。
2. **布线**：所有区间只用水平、垂直和 45° 线段。两站不对齐时，尝试各种一折、两折的走法，选出让每条线最顺直、不压其他车站、不和别的线重叠的那种。
3. **并线**：共用区间的线路并排绘制，排列顺序通过枚举排列、统计分岔处的交叉数来决定，所以并行的线能干净地分开。
4. **绘制**：转角是同心圆弧，交叉处留白「架桥」，换乘站是胶囊或圆环，计划中的线路画成虚线。
5. **标注**：每个站名尝试周围 8 个方位，不行再往外推，选一个不碰线路、车站和其他站名的位置。
6. **检查并观察**：`check` 把几何问题翻译成人话；skill 会让 agent 渲染 PNG、亲眼看图、反复修改。

因为 agent 只需要写 `.metro` 文本，它写的内容只有最终 SVG 的约 **十分之一**（示例中为 9 到 11 倍），所以画图更快、更省 token，而且永远不会写出坏掉的 SVG。

## 它会运行什么

所有操作都在本机完成。Skill 只会用本地 Node.js 运行 [`skills/metro/scripts`](skills/metro/scripts) 里可读、未压缩、零依赖的脚本：

- `metro.mjs`（命令行）读取你指定的 `.metro` 文件，在旁边（或 `-o` 指定的位置）写出 `.svg`、`.html`、`.png`。
- `png.mjs` 导出 PNG 时会以无头模式启动本机已安装的 Chrome、Edge、Brave 或 Chromium，使用临时目录里的一次性配置，对本地页面截图后删除该目录。可用 `METRO_CHROME` 指定浏览器。
- `--open` 会请操作系统打开生成的文件。

不会下载、上传或发送任何内容，生成的 HTML 页面也没有任何网络请求。

## 常见问题

**会调用 API 或上传数据吗？** 不会。全部在本地运行，生成的 HTML 页面也没有任何外部请求。

**生成的图能再编辑吗？** 能。SVG 结构干净，Figma、Illustrator、Inkscape、Keynote 都能打开；原始 `.metro` 源码也嵌在 SVG 里，随时可以重新生成。

**中文显示正常吗？** 正常。使用系统字体（苹方、微软雅黑、思源黑体等），中日韩文字都能正确排版。

**坐标必须一个个写吗？** 不用。不写 `@x,y` 的车站会沿着所在线路的这一行自动往右排，只需要给每条线的起点和换行的车站定坐标。这些关键位置由 agent 按 skill 里的布局规则和 `check` 的提示来选，所以画出来像设计过的，而不是程序随手摆的。

**Mermaid 也能画图，为什么还要这个？** 流程图表达的是方框和箭头；地铁图表达的是几条脉络如何并行、又在哪些点交汇，而且人人都看得懂。

## 同一作者的其他项目

整个系列和全部作品都在 **[zszdsze.github.io](https://zszdsze.github.io/?lang=zh)**。

<table>
  <tr>
    <td width="42%"><a href="https://github.com/zszdsze/periodic-anything"><img src="https://raw.githubusercontent.com/zszdsze/periodic-anything/main/examples/ai-agents.zh.png" alt="用 periodic-anything 做的 AI 智能体元素周期表。"></a></td>
    <td><b><a href="https://github.com/zszdsze/periodic-anything">periodic-anything</a></b>：万物皆可做成元素周期表。AI 概念、技术栈、课程、团队、角色都能排成一张经典元素周期表海报，同样零依赖、为 AI 助手而设计。</td>
  </tr>
  <tr>
    <td width="42%"><a href="https://github.com/zszdsze/iceberg-anything"><img src="https://raw.githubusercontent.com/zszdsze/iceberg-anything/main/examples/xiyouji.webp" alt="用 iceberg-anything 画的西游记冷知识冰山。"></a></td>
    <td><b><a href="https://github.com/zszdsze/iceberg-anything">iceberg-anything</a></b>：万物皆可画成冰山图。人人都知道的浮在水面上，越冷门的沉得越深，每一条都带解释和出处，同样零依赖、为 AI 助手而设计。</td>
  </tr>
  <tr>
    <td width="42%"><a href="https://github.com/zszdsze/tierlist-anything"><img src="https://raw.githubusercontent.com/zszdsze/tierlist-anything/main/examples/xiyouji.webp" alt="用 tierlist-anything 画的西游记妖怪从夯到拉。"></a></td>
    <td><b><a href="https://github.com/zszdsze/tierlist-anything">tierlist-anything</a></b>：万物皆可排成从夯到拉。从 S 排到 D，每一项都有理由；不服的人可以在网页上拖格子重新排名，再把链接发回去。</td>
  </tr>
  <tr>
    <td width="42%"><a href="https://github.com/zszdsze/alignment-chart-anything"><img src="https://raw.githubusercontent.com/zszdsze/alignment-chart-anything/main/examples/xiyouji.webp" alt="用 alignment-chart-anything 画的原著《西游记》阵营九宫格。"></a></td>
    <td><b><a href="https://github.com/zszdsze/alignment-chart-anything">alignment-chart-anything</a></b>：万物皆可阵营九宫格。从守序善良到混乱邪恶，也可以自定义坐标轴，每一格都有理由和出处；不服的人可以在网页上把两格拖着互换，再把链接发回去。</td>
  </tr>
  <tr>
    <td width="42%"><a href="https://github.com/zszdsze/tech-radar-anything"><img src="https://raw.githubusercontent.com/zszdsze/tech-radar-anything/main/examples/ai-coding.zh.webp" alt="用 tech-radar-anything 画的 AI 编程技术雷达。"></a></td>
    <td><b><a href="https://github.com/zszdsze/tech-radar-anything">tech-radar-anything</a></b>：万物皆可技术雷达。采纳、试验、评估、暂缓，每个圆点都有理由和出处；不同意的人可以在网页上把圆点拖到别的环，再把链接发回去。</td>
  </tr>
</table>

## 参与贡献

欢迎提 Issue 和 PR，尤其是新的示例地图、主题和布局算法改进。提交前请运行 `npm test` 和 `npm run check`，用 `npm run examples` 重新渲染作品集。

如果它帮你画出了喜欢的图，点个 Star 能让更多人发现它。

## 许可证

[MIT](LICENSE) © zszdsze
