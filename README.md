# Minecraft 原版开发题库

本仓库已把原有的 Typst 书面题库整理为**公开 Markdown 题库 + 纯静态练习站**，按原《习题册》划分出 19 个章节并录入 162 道小题（谓词章在原书中暂无题目）：绪论 74 题、坐标 31 题、UUID与目标选择器 1 题、NBT格式 2 题、文本组件与聊天类型 5 题、存档格式 11 题、记分板 2 题、命令/execute 8 题、纹理 1 题、模型 5 题、字体 4 题、声音 2 题、函数 3 题、进度 2 题、配方 1 题、魔咒 1 题、杂项游戏内容定义格式 5 题、自定义世界生成 4 题；其中单选题 125 道、简答题 37 道。原有 Typst 文件仍保留在仓库里。目前 `intro-001`、`intro-002`、`intro-019`、`exec-007`、`exec-008` 已启用数据随机，其余题目暂未启用；选择题的选项仍按题意逐题控制是否随机重排。

这 162 道小题组成 **156 道大题、162 个题目槽位**：其中 5 组是多个小题共用同一材料的**材料题**（共 11 道小题），材料题按内部小题数占用多个槽位（分别为 2、2、2、2、3 个槽位），其余独立题每题占 1 个槽位。同一材料下的小题在练习站中显示在同一页，并各自独立判分和保存。

练习站位于 [`web/`](web/)，可以：

- 读取公开的 Markdown 题目并构建成静态网页；
- 首页以「徐木弦 Minecraft 原版技术性开发教程 ● 题库网站」为标题，提供配套说明、教程链接，并展示真实数据包函数源码（`web/src/featured-function.js`）；
- 在线作答单选题、多选题、判断题并立即判分，简答题保存后可对照参考答案自评；
- 材料题在同一页面集中显示共用材料与各道小题；题目槽位用于进度统计和考试/随机抽题配额；
- 提供三种练习模式：**考试模式**（随机 47 个槽位 = 40 个选择题槽位 + 7 道大题，选择题每题 2 分、满分 80 分）、**随机掉落模式**（可指定选择题槽位和大题数量，两项留空默认随机 5 个槽位，单次最多 50 个槽位）和**分章节模式**；
- 对题目显式开启选项随机；框架也支持用生成器让题目数据和对应答案一起随机（目前 `intro-001`、`intro-002`、`intro-019`、`exec-007`、`exec-008` 已启用）；
- 在当前浏览器本地保存作答记录和进度。

纯前端站点不登录、不上传进度，答案本身是公开的。

## 本地预览

```powershell
cd web
npm install
npm run check
npm run preview
```

然后打开 <http://127.0.0.1:4173/>。

## 文档

- 手动加题、改题、材料题与本地验收规范（推荐先读）：[`web/docs/题目录入规范.md`](web/docs/题目录入规范.md)
- 题目 Markdown 格式、生成器写法、随机规则与测试说明：[`web/README.md`](web/README.md)
- 原书疑点与迁移处理记录：[`原书疑点.txt`](原书疑点.txt)
- 共用材料题的材料文件：[`web/content/materials/`](web/content/materials/)
- GitHub Pages 部署工作流：[`.github/workflows/pages.yml`](.github/workflows/pages.yml)
- 已迁移的绪论题目：[`web/content/chapters/introduction/`](web/content/chapters/introduction/)
- 已迁移的坐标题目：[`web/content/chapters/coordinates/`](web/content/chapters/coordinates/)
- 已迁移的 UUID与目标选择器题目：[`web/content/chapters/uuid-and-selectors/`](web/content/chapters/uuid-and-selectors/)
- 已迁移的 NBT格式题目：[`web/content/chapters/nbt-format/`](web/content/chapters/nbt-format/)
- 已迁移的文本组件与聊天类型题目：[`web/content/chapters/text-components-and-chat-types/`](web/content/chapters/text-components-and-chat-types/)
- 已迁移的存档格式题目：[`web/content/chapters/world-save-format/`](web/content/chapters/world-save-format/)
- 已迁移的记分板题目：[`web/content/chapters/scoreboard/`](web/content/chapters/scoreboard/)
- 已迁移的命令/execute 题目：[`web/content/chapters/execute/`](web/content/chapters/execute/)
- 已迁移的纹理题目：[`web/content/chapters/textures/`](web/content/chapters/textures/)
- 已迁移的模型题目：[`web/content/chapters/models/`](web/content/chapters/models/)
- 已迁移的字体题目：[`web/content/chapters/fonts/`](web/content/chapters/fonts/)
- 已迁移的声音题目：[`web/content/chapters/sounds/`](web/content/chapters/sounds/)
- 已迁移的函数题目：[`web/content/chapters/functions/`](web/content/chapters/functions/)
- 已迁移的进度题目：[`web/content/chapters/advancements/`](web/content/chapters/advancements/)
- 已迁移的配方题目：[`web/content/chapters/recipes/`](web/content/chapters/recipes/)
- 已迁移的魔咒题目：[`web/content/chapters/enchantments/`](web/content/chapters/enchantments/)
- 已迁移的杂项游戏内容定义格式题目：[`web/content/chapters/misc-content-formats/`](web/content/chapters/misc-content-formats/)
- 已迁移的自定义世界生成题目：[`web/content/chapters/world-generation/`](web/content/chapters/world-generation/)
- 章节划分与顺序：[`web/content/course.yml`](web/content/course.yml)

部署到 GitHub Pages 时，在仓库 **Settings → Pages** 将 **Source** 设为 **GitHub Actions**；推送到 `main` 后工作流会构建 `web/dist` 并部署。
