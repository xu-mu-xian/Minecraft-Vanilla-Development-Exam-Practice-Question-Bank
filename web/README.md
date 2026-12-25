# 徐木弦 Minecraft 原版技术性开发教程 ● 题库网站

徐木弦 Minecraft 原版技术性开发教程配套题库网站的公开 Markdown 源文件与纯静态练习站。

> **要手动加题或改题？** 先读面向前端的 [`docs/题目录入规范.md`](docs/题目录入规范.md)：里面有可直接复制的单选题、多选题、判断题、简答题和材料题模板，以及章节编号、选项随机、题目槽位与验收步骤。本文档继续保留更底层的字段定义、生成器 API 和实现说明。

当前已经按原《习题册》划分出 19 个章节并完成全部可迁移题目的录入，并继续收录了手动新增的题目：**绪论** 74 题（61 道单选、13 道简答）、**坐标** 31 题（27 道单选、4 道简答）、**UUID与目标选择器** 1 题（单选）、**NBT格式** 2 题（单选）、**文本组件与聊天类型** 5 题（4 道单选、1 道简答）、**存档格式** 11 题（6 道单选、5 道简答）、**记分板** 2 题（1 道单选、1 道简答）、**命令/execute** 8 题（5 道单选、3 道简答）、**纹理** 1 题（简答）、**模型** 5 题（4 道单选、1 道简答）、**字体** 4 题（3 道单选、1 道简答）、**声音** 2 题（1 道单选、1 道简答）、**函数** 3 题（2 道单选、1 道简答）、**谓词** 0 题（原书此章暂未收录题目）、**进度** 2 题（1 道单选、1 道简答）、**配方** 1 题（单选）、**魔咒** 1 题（简答）、**杂项游戏内容定义格式** 5 题（3 道单选、2 道简答）、**自定义世界生成** 4 题（3 道单选、1 道简答），合计 162 题（125 道单选、37 道简答）。原有 Typst 题库仍保留在仓库根目录。目前 `intro-001`、`intro-002`、`intro-003`、`intro-004`、`intro-006`、`intro-007`、`intro-012`、`intro-019`、`exec-007`、`exec-008` 已绑定以自身题号命名的生成器，其余题为静态题；选项随机仍按题意逐题控制。

这 162 道小题按共用题干/材料和独立题目整理为 **156 道大题（`items`）、162 个题目槽位（`slots`）**。其中 5 组为材料题：`intro-datapack-layout`（2 小题）、`intro-debug-screen`（2 小题）、`intro-player-loading`（2 小题）、`nbt-game-storage`（2 小题）、`font-unifont-glyph`（3 小题）；材料题按内部小题数量占据多个槽位，独立题固定占 1 个槽位。绪论的 74 道小题因此合并为 71 道大题，NBT 格式的 2 道小题合并为 1 道大题，字体的 4 道小题合并为 2 道大题。

原书借助 Typst 样式呈现的文本（例如文本组件中的阴影、灰色与倾斜），在静态 Markdown 中保留可读文本与必要说明，不改变题意和答案。

迁移严格忠实于原书：若原答案册的答案键与解析互相矛盾，或解析文字存在缺漏，迁移时按原书保留，不擅自改动答案或补写解析内容；已发现的疑点及必要的迁移处理统一记录在仓库根目录的 [`原书疑点.txt`](../原书疑点.txt)。

## 已经具备的功能

- 四种题型：单选 `single`、多选 `multiple`、判断 `true_false`、简答 `essay`。
- 共用同一材料的多个小题合并为一道材料题，在同一页面展示；材料下的小题各自独立提交、判分、保存和重做，题号导航按真实题号逐小题列出，材料题可以分别跳转到材料开头或对应小题。
- 题库数据包含顶层大题列表 `items`，每道大题带 `slots` 题目槽位：独立题为 1，材料题等于内部小题数量（本库为 2 或 3），全部大题槽位合计为 162；章节进度、导航状态和首页统计均按槽位/小题统计，材料题只答一部分时显示部分完成。
- 三种练习模式：
  - **考试模式**：从全题库随机抽取 40 个选择题槽位和 7 道大题（共 47 个槽位，材料题按整组抽取）；选择题每题 2 分、满分 80 分，简答题不计分。作答自动保存草稿，交卷前不显示对错与解析，交卷后统一判分并锁定本场答案；地址中的随机种子可复现同一套试卷。
  - **随机掉落模式**：可分别指定选择题槽位和大题数量；两项都留空时默认随机抽 5 个槽位、类型不限，只填一项时另一项按 0 计。至少抽 1 个槽位，单次最多 50 个槽位；抽题按 `items[].slots` 精确计槽，材料题整组抽取。
  - **分章节模式**：保持原来的按章节练习、即时判分、单题重做与逐章进度。
- 首页标题、配套说明和教程链接集中在 `content/course.yml`、`public/index.html` 与 `src/app.js`；首页右侧展示的真实数据包函数由 `src/featured-function.js` 提供（当前为 Pipes 数据包的 `pipes:operation/tarjan/dfs/check_neighbours`，15 行源码与原始函数一致）。
- 单选题、多选题和判断题提交后立即判分并显示解析；多选题必须全部选对且不选错才算正确。
- 简答题不计分，保存后显示参考答案和解析，可以修改后再次保存。
- 选项随机由每道题显式控制；对 `shuffleOptions: false` 的题，选项顺序始终不变。
- 数据随机由题目生成器实现：同一个随机种子一定生成相同数据、相同选项顺序和相同答案；换种子后题目数据、答案和由生成器控制的选项文本一起变化。
- 随机种子写在地址的 `#` 后面，可以复制链接复现同一组题；作答记录只保存在当前浏览器的 `localStorage`。
- 已作答题保留作答时的种子和题面；「重做此题」只清除对应小题并生成新种子；首页显示每个章节的已答数 / 答对数和总进度。
- 公开题库可以包含图片、代码块、表格和 KaTeX 数学公式；Markdown 中的原始 HTML 不执行。
- 构建时校验题库；`npm run check` 构建后运行随机数、判分引擎、进度存储和迁移内容测试。

答案本身也在公开的 Markdown 和构建产物里，所以这里没有防作弊能力，也不适合直接作为闭卷考试系统。没有账号、云同步或后台。

## 快速开始

需要 Node.js 22 或更高版本。

```powershell
cd web
npm install
npm run dev
```

然后打开 <http://127.0.0.1:4173/>。`npm run dev` 会先构建并运行测试，再保持本地预览服务器的监听，同时监视 `content/`、`src/`、`public/` 和构建脚本；保存改动后会自动重新构建并测试，刷新浏览器即可。停止时按 `Ctrl+C`。如果 4173 已被另一个预览进程占用，可改用 `npm run dev -- 4174`；也可以像以前一样分开运行 `npm run check` 和 `npm run preview`。

常用命令：

| 命令 | 作用 |
| --- | --- |
| `npm run build` | 校验 Markdown 与生成器，生成 `dist/` |
| `npm run preview` | 预览已经生成的 `dist/` |
| `npm run dev` | 构建、测试并保持预览监听；保存源文件后自动重新构建和测试 |
| `npm test` | 运行单元与内容测试（需要先构建） |
| `npm run check` | 先构建，再运行单元与内容测试 |
| `npm run test:e2e` | 可选的浏览器端验收，需要已启动预览和本机 Chromium/Edge |

不要直接双击打开 `dist/index.html`。站点通过 `fetch` 读取题库数据和 JS 模块，应通过 HTTP(S) 访问，例如预览服务器或 GitHub Pages。

## GitHub Pages 部署

仓库包含 [`.github/workflows/pages.yml`](../.github/workflows/pages.yml)：

1. 推送到 `main` 分支，修改 `web/**` 或工作流文件会自动触发构建；也可以在 Actions 页面手动运行。
2. 工作流在 `web/` 里执行 `npm ci`、`npm run check`，再把 `web/dist` 上传并部署到 GitHub Pages。
3. 首次使用 Pages 时，由仓库管理员在 **Settings → Pages → Build and deployment** 把 **Source** 设为 **GitHub Actions**。工作流使用的 `GITHUB_TOKEN` 无权首次启用 Pages，因此不要通过 `actions/configure-pages` 的 `enablement: true` 自动启用；启用一次后，后续推送即可由工作流自动构建和部署。
4. 部署完成后，Actions 的部署任务或仓库 Pages 设置里会给出访问地址，通常是 `https://<用户名>.github.io/<仓库名>/`。

站点使用相对资源路径和 hash 路由，因此部署在项目子路径下不需要额外配置 `base`。所有站点文件都由 `web/` 构建产生，不需要提交 `dist/`。

当前部署工作流只运行 `npm run check`，不运行浏览器端 E2E。要在 CI 跑 E2E，需要另外安装浏览器并启动预览服务。

## 目录结构

```text
.
├─ .github/workflows/pages.yml   # GitHub Pages 工作流
└─ web/
   ├─ content/
   │  ├─ course.yml              # 站点标题、说明、章节顺序
   │  ├─ chapters/               # 每道小题一个 Markdown 文件（可继续分目录）
   │  ├─ materials/              # 材料题：各组共用的题干（可继续分目录）
   │  ├─ generators/             # 可选：数据随机的生成器
   │  └─ media/                  # 可选：题目图片等静态媒体
   ├─ public/                    # index.html、styles.css、favicon.svg 等外壳
   ├─ src/
   │  ├─ app.js                  # 页面渲染、hash 路由、事件处理
   │  ├─ markdown.js             # Markdown + KaTeX 渲染
   │  └─ core/                   # random / engine / progress
   ├─ scripts/
   │  ├─ build.mjs               # 校验并构建 dist/
   │  └─ preview.mjs             # 本机静态预览
   ├─ tests/                     # 单元、内容与可选浏览器 E2E
   ├─ dist/                      # 构建产物（忽略，不提交）
   └─ README.md
```

`web/dist/` 可以直接交给任意静态托管；`web/.generated/` 是构建时的生成器注册表，同样不提交。

## 题目文件格式

题目放在 `web/content/chapters/` 下的任意 `.md` 文件中。每道题一个文件，文件名可读即可；题目的唯一标识由 front matter 的 `id` 决定。

### front matter

```yaml
---
id: intro-002
chapter: introduction
author: 徐木弦
type: single
title: 下列命令中有语法错误的是
order: 2
tags: []
shuffleOptions: true
# generator: my-generator   # 需要数据随机时填写；例如 intro-002 使用 intro-002 生成器
---
```

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `id` | 是 | 全局唯一，小写字母、数字或连字符，不能有路径和空格（如 `my-question-1`） |
| `chapter` | 是 | 必须出现在 `content/course.yml` 的 `chapters[].id` 中 |
| `author` | 是 | 命题人；非空字符串，显示在每道题上。当前迁移题库全部为「徐木弦」 |
| `type` | 是 | `single` / `multiple` / `true_false` / `essay` |
| `title` | 否 | 卡片标题；省略时显示「第 N 题」 |
| `order` | 否 | 有限数字；按升序排序，没写的排在后面；同值再按 `id` 排序 |
| `tags` | 否 | 字符串数组，供以后筛选或维护时使用 |
| `shuffleOptions` | 选择题必填 | 明确写 `true` 或 `false`；只有 `true` 才会随机打乱选项 |
| `generator` | 否 | 生成器名称，对应 `content/generators/<名称>.js`；写错或不存在会在构建时报错 |
| `material` | 否 | 所属材料题的 `id`（来自 `content/materials/<id>.md`）；只有共用同一材料的小题才填写。当前题库的 5 组材料题使用了该字段 |

知识点与答案顺序有语义关系时（例如「正确 / 错误」在语义上有固定顺序，或选项内容会引用「A 项」「以上都不是」），必须写 `shuffleOptions: false`。只有顺序可以安全交换的题才写 `true`。

简答题没有选项，`shuffleOptions` 可以省略或写 `false`；写 `true` 会报错。`generator` 用于让题目的数据及对应答案一起随机，见下一节。

### 材料题与题目槽位

多个选择题共用同一段材料时，把共用题干单独放到 `content/materials/<材料 id>.md`，各道小题仍各用一个 Markdown 文件，并在它们的 front matter 中写同一个 `material: <材料 id>`。材料文件的 front matter 示例：

```yaml
---
id: intro-datapack-layout
chapter: introduction
title: 原书绪论第 43—44 题共用材料
order: 43
tags: [材料题]
slots: 2
---

数据包根目录下有一个 pack.mcmeta 和一个 data 文件夹，且 data 文件夹内已有一个命名空间 minecraft。回答下面两题。
```

材料题字段说明：

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `id` | 是 | 材料题 `id`，小写字母、数字或连字符；不能与任何小题重复 |
| `chapter` | 是 | 章节 `id`；所有引用该材料的小题必须与之同章 |
| `title` | 是 | 材料题内部名称，用于后续组卷或维护；题目卡片标题不显示该字段，统一显示实际题号范围（如「第 43 ~ 44 题」） |
| `order` | 是 | 与其他大题一起排序的有限数字 |
| `tags` | 否 | 字符串数组 |
| `slots` | 是 | 大于等于 1 的整数，且**必须等于关联到该材料的小题数量** |

材料文件 front matter 之后的全部正文是共用材料，构建后在练习页中位于所有小题上方，小题只保留各自的设问，不再重复材料。一组材料构成 `bank.items` 中的一道大题（`kind: "material"`，`questionIds` 按小题 `order` 排序，`slots` 为该组槽位数）；没有 `material` 的小题各自构成一道独立大题（`kind: "question"`，`slots: 1`）。`bank.questions` 仍包含全部 162 道小题，`bank.items` 为 156 道顶层大题。`bank.stats` 同时给出 `questions / items / materials / slots`。当前 5 组材料题拆分出的 11 道小题的 `prompt` 只保留各自设问，材料原文在材料文件的 `prompt` 中；这是为了让同一页只出现一次材料。

提交、判分、反馈、解析和简答保存都绑定到小题 `id`（表单 `data-question-id`、`#answer-feedback-<id>`、`#review-panel-<id>` 等），因此同一页的多个小题互不影响；「重做此题」也只清除当前小题。材料题导航按真实题号逐小题显示（例如绪论第 43、44 题各是一个按钮，可分别跳到材料开头或对应小题）；工具栏按范围显示实际题号（如 `第 43–44 / 74 题 · 本题共 2 题`）；本章进度仍按小题累计。`slots`、题目槽位仅作为内部数据结构与抽题计数使用，不在网站页面显示。

构建会校验：`material` 必须指向存在的材料；材料与小题同章；材料 id 不与小题重复且材料 id 唯一；`slots` 必须等于该材料关联的小题数量；材料正文不能为空；未知 front matter 字段会报错。

### 题目正文

```md
数据包根目录下的 `pack.mcmeta`，最主要的作用是什么？

## 选项

- 向游戏描述这个数据包，并声明它使用的数据包格式版本。 {correct}
- 存放数据包中所有的函数（`.mcfunction`）文件。
- 代替 `data` 文件夹，用来组织进度和战利品表。
- 指定这个数据包只能在某个世界种子中加载。

## 解析

`pack.mcmeta` 是数据包（以及资源包）的元数据文件……
```

约定：

- 第一个 `##` 二级标题之前的所有内容都是题干。
- 正文支持 Markdown（段落、行内代码、代码块、列表、表格等）和 KaTeX 数学公式（行内 `$...$`，块级 `$$...$$`）；构建和浏览器端都会渲染。
- 生成的页面不执行原始 HTML。题目里的 `<script>` 等标签不会被当成 HTML 执行。
- 二级标题只支持 `## 选项`、`## 解析`、`## 参考答案`，每个最多出现一次；代码块里的 `##` 不会被误当成章节标题。
- 所有题目都必须有非空的 `## 解析`。
- 选择题的正确答案用选项末尾的 `{correct}` 标记；**不要**写 `## 参考答案`。选项为 Markdown 列表项（以 `- ` 开头，也支持 `*` / `+`），可包含行内 Markdown 或跨行续写。
- 选项数量为 2–10 个；所有选项文本不能重复。单选/判断必须恰好一个 `{correct}`；多选至少一个；判断必须恰好两个选项。
- 简答题需要 `## 参考答案`，不能有 `## 选项`；参考答案和解析都支持 Markdown 与公式。
- 题目按 `order` 升序排列，没有 `order` 的排在最后，再按 `id` 排序。
- 图片等媒体放在 `web/content/media/`，构建时会原样复制到 `dist/media/`；在 Markdown 里使用相对路径，例如 `![示意图](media/example.png)`。不要用以 `/` 开头的根绝对路径，否则部署在 GitHub Pages 项目子路径时会找不到。

`course.yml` 里可以声明暂时没有题目的章节；首页卡片会显示「暂无题目」，进入时显示空状态页（目前只有原书暂无题目的谓词章）。把新的 Markdown 文件放进 `content/chapters/`、需要时在 `content/materials/` 建材料并重新构建即可加入题目。

`course.yml` 的每个章节都要写 `number`：它是按原书章节顺序从 1 连续编号的正整数，构建时会校验顺序与唯一性。首页卡片和练习页都会显示「第 N 章」；卡片只保留编号、标题和开始/继续状态，详细进度放在无障碍标签中，具体题型统计等进入章节后再查看。

## 选项随机与数据随机

### 选项随机

`shuffleOptions: true` 的题会在实例化时用当前种子打乱选项顺序，然后按打乱后的顺序重新标成 A、B、C……。正确答案的标记跟着选项文本走，页面判分时用同一道题、同一个种子重新实例化后比较标签集合，所以选项换位后答案仍然正确。

同一个种子会得到相同的顺序；「重做此题」会换新种子并清除该题作答，因而也可能换顺序。已作答的题始终使用作答时保存的种子显示，刷新不会改变。

### 数据随机（生成器）

目前 `intro-001`、`intro-002`、`intro-003`、`intro-004`、`intro-006`、`intro-007`、`intro-012`、`intro-019`、`exec-007`、`exec-008` 绑定了与题号同名的生成器，其余题未绑定。以下机制供以后需要数据随机的题目使用：让题目数据随机的文件放在 `web/content/generators/`，文件名就是生成器名（例如 `example-data.js` 对应 front matter 的 `generator: example-data`）。必须 `export default` 一个函数：

```js
// content/generators/example-data.js
export default function generateExampleData(rng) {
  const interval = rng.int(4, 20) * 5;
  const runs = rng.int(3, 9);
  const waits = runs - 1;
  const answer = interval * waits;
  const tooMany = interval * runs;
  const tooFew = interval * (runs - 2);
  const added = interval + runs;

  return {
    vars: { interval, runs, waits, answer, tooMany, tooFew, added },
    options: [
      { text: '{{answer}}', correct: true },
      { text: '{{tooMany}}', correct: false },
      { text: '{{tooFew}}', correct: false },
      { text: '{{added}}', correct: false },
    ],
  };
}
```

对应题目正文：

```md
一个循环装置……等待 {{interval}} 游戏刻……到第 {{runs}} 次输出结束，一共等待了多少游戏刻？

## 解析

……${{interval}} \times {{waits}} = {{answer}}$ 游戏刻……
```

生成器约定：

- 函数签名为 `(rng) => ({ vars, options? })`。`rng` 是引擎传入的、由当前随机种子初始化的随机源；**不要**调用 `Math.random()`、`Date.now()` 或读取外部状态，否则同一个种子不可复现。
- `rng` 提供：`next()`（`[0, 1)`）、`int(min, max)`（包含两端）、`pick(items)`、`shuffle(items)`（返回打乱后的新数组，不修改原数组）。
- `vars` 必须是普通对象；值只能是字符串、有限数字或布尔值，不能是对象或函数。变量名符合 `[A-Za-z_][A-Za-z0-9_]*`。如果需要在题目里使用动态图片，按下面说明返回包含 SVG 数据 URL 的 Markdown 图片字符串即可。
- 模板中可用 `{{变量名}}`（允许花括号内两侧空白）；变量会按 **Markdown 文本原样** 插入题干、选项、解析或简答参考答案，不再预先做 HTML 转义，之后统一交给 Markdown 渲染器处理。渲染器关闭了原始 HTML：普通文本里的 `<script>` 等标签只会作为纯文本显示、不会执行；围栏代码块里的 `pardon <targets>` 会正常显示尖括号，不会再被双重转义成字面量 `&lt;targets&gt;`。生成器属于受信任的题库代码，不要在变量里故意拼接会破坏模板结构的反引号；数学公式的 TeX 命令仍应写在模板里，变量只放受控内容。
- 需要在题干或解析里生成图片时，变量可以返回 Markdown 图片语法，图片地址使用 `data:image/svg+xml;charset=utf-8,` 后接 `encodeURIComponent(svg)` 的 SVG 数据 URL。渲染器只额外放行这种 SVG 图片数据 URL；SVG 数据 URL 不能用作可点击链接，其他未知 `data:` 协议仍会被拒绝。`intro-012` 就是用这个方式随机生成题干图和题解图的。
- 生成器题目的选项必须来自返回值的 `options`，格式为 `{ text, correct }`；题目正文里**不要**再写 `## 选项`。每个选项数量、正确项数量等规则仍然执行；单选题返回多个正确项会在构建时报错。
- 生成器返回的选项同样受题目 `shuffleOptions` 控制。需要同时随机数据和选项时写 `shuffleOptions: true`；语义相关时写 `false`，让生成器决定顺序。
- 数据题也可以生成简答题：只返回 `vars`，不返回 `options`，正文里写 `## 参考答案`。
- 生成器在构建时和浏览器里都会执行，所以代码必须是浏览器可打包的纯 JavaScript：不要导入 Node 内置模块，不要读取本地文件，也不要在模块顶层抓网络；共享工具可放到 `content/generators/_lib/`，通过 import 使用（`_lib` 下的文件不会被当成题目生成器注册）。相对导入必须写完整 `.js` 后缀，例如 `import { commands } from "./_lib/command_table.js";`，否则构建时的 Node 原生 ESM 加载会报“找不到模块”。
- 生成器文件名只能是小写字母、数字和连字符。没被任何题目引用的生成器会收到一条构建提示（不阻止构建）。
- 构建会针对每个生成器题用 3 个检查种子实例化；如果答案数量不合法、选项重复、出现未定义变量或生成器报错，构建失败并给出对应的 Markdown 文件。

上面的示例生成器同时随机等待间隔 `interval` 和输出次数 `runs`，答案 `interval * (runs - 1)` 和全部干扰项都随数据变化；不要在题干里把答案直接写死。

## 判分、种子与本地进度

- 每道题的内容修订号由题面、选项、解析、生成器和引擎版本等计算得到。修改题目或生成器后，旧版本作答记录会因修订号不匹配而不计入进度，也不会用于显示新题目；重新作答会覆盖同 `id` 的旧记录。
- 单选、多选、判断题的作答对象保存：题目 `id`、修订号、种子、状态、已选标签和答案（简答题）。判分不靠隐藏的「正确答案位置」，而是在提交时用作答时种子重新实例化题目来计算正确标签。
- 简答题保存后状态为 `ungraded`，计入「已答」，但不计入「答对」；参考答案只用于自评，没有自动语义评分。
- 进度键为 `localStorage['mcvd-practice-progress-v1']`；首页的「清除本机进度」需要二次确认，清除后无法恢复。
- 换浏览器、换设备、无痕窗口或清除站点数据后进度不会保留；当前没有账号或云同步，也没有导入/导出进度。
- 首页进入章节或点击「直接开始练习」时，如果没有指定种子会生成新种子；`重做此题` 和 `换一组随机数据` 也会生成新种子。已作答的题继续展示作答时的种子版本，直到本题被重做。

## 测试与验收

`npm run check` 会：

1. 校验 `course.yml`、全部题目 Markdown、生成器引用与选项规则；
2. 用测试种子实例化每道题，检查生成器不报错；
3. 用 Rollup 打包前端到 `dist/`，复制 KaTeX 字体和 `content/media/`；
4. 运行 `tests/run.mjs` 中的五组测试（随机数、实例化与判分、进度存储、三模式抽题、迁移内容与题库结构），当前共 34 项测试。

只运行 `npm test` 时读取的是上一次构建的 `dist/data/bank.json`；改了题目后先 `npm run build` 或直接 `npm run check`。本仓库的受限环境下标准 `node --test` 可能因进程启动限制失败，所以统一入口是 `node tests/run.mjs`，它按顺序在同一进程内加载测试文件。

`tests/content.test.mjs` 和 `tests/modes.test.mjs` 以原书迁移的 160 道题为基线，同时检查计数及三模式抽题不变量；按规范新增题目不需要修改测试里的旧快照。可选的 `tests/e2e.mjs` 仍按迁移时的旧数量编写，若在新增题目后使用，需要先同步其中的固定数字。

可选的浏览器端验收：

```powershell
# 终端 1
npm run preview

# 终端 2
npm run test:e2e
```

`tests/e2e.mjs` 使用 `playwright-core`，默认查找本机 Edge；可用 `E2E_EDGE_PATH` 指向任意 Chromium 可执行文件，或用 `E2E_CDP_URL` 连接已经开放调试端口的浏览器，用 `E2E_BASE_URL` 指向其它预览地址。脚本会把截图写到被忽略的 `test-results/`，并覆盖 19 章首页、绪论固定顺序单选、选项随机单选、简答、本地进度恢复与清除、全部已录入章节的入口大题数与材料同页展示、材料题槽位统计与部分完成状态、单小题重做、谓词空章节、404 和 390px 移动端布局。该脚本需要在有可用浏览器的环境执行；构建工作流不依赖它。人工验收至少应实际走一遍：进入绪论、空提交、答错与答对、重做、选项随机题换种子、简答保存与修改、材料题同页两小题分别作答与重做、刷新恢复、首页统计与清除进度、空章节与 404；三模式抽题与输入校验由 `tests/modes.test.mjs` 覆盖，三模式页面已完成人工浏览器验收，尚未并入该 Node E2E 脚本；`intro-019` 的数据随机已通过自动测试与人工浏览器验收，框架的判断题、多选题仍需在后续录入相应题型时验证。

## 常见问题与限制

- **能防止查看答案吗？** 不能。这是公开题库和纯前端站点，Markdown 里的 `{correct}`、生成器代码和构建后的 `dist/data/bank.json` 都是公开的。
- **能自动判简答题吗？** 目前只展示参考答案，不自动判分；简答题不计分。需要语义判分或人工评分就要额外设计，可能无法只靠纯前端完成。
- **为什么构建报错说选择题必须写 `shuffleOptions`？** 这是有意要求：只有明确确认选项可以换序时才写 `true`，避免把语义相关顺序的题误打乱。
- **为什么修改题目后旧作答不见了？** 修订号变化后，旧记录按设计不计入新题进度；这样不会用旧题的数据、选项或答案错判新题。清除对应旧记录或重新作答即可。
- **为什么在 `file://` 下空白？** 浏览器不允许 `file://` 正常获取模块和数据；用预览服务器或部署后的 HTTPS 地址访问。
- **样式或图片不显示？** 检查 `npm run build` 是否成功、图片是否放在 `content/media/` 且 Markdown 使用相对路径；GitHub Pages 项目页面需要相对路径。
- **目前还没有什么？** 原书 19 个章节和 160 道小题已完成迁移（谓词章原书无题）；在线编辑器、搜索筛选、自定义试卷导出、账号/云同步/排行、简答自动评分、后台防作弊和浏览器端 CI 尚未实现。三种练习模式已按材料题槽位完成抽题，考试尝试记录另存于 `localStorage['mcvd-practice-exam-attempts-v1']`，并随首页“清除本机进度”一并清除。

## 接下来可以怎么添题

1. 在 `content/course.yml` 增加或确认章节 `id`、按原书顺序排列的 `number` 和标题。
2. 在 `content/chapters/` 下新建一个 `.md`，写 front matter 和题干、选项/解析（简答写参考答案）。
3. 若题目需要数据随机，在 `content/generators/` 写生成器并在 front matter 写 `generator`，正文中用 `{{变量}}`。
4. 运行 `npm run dev`（或先 `npm run check` 再 `npm run preview`），在浏览器里检查题干、选项、正确答案和换种子后的结果。
5. 推送到 `main`，由 GitHub Actions 构建并部署到 Pages。
