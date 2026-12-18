# Minecraft 原版开发题库

本仓库正在把原有的 Typst 书面题库演进为**公开 Markdown 题库 + 纯静态练习站**。目前已按原《习题册》划分出 19 个章节，并完成前八章的迁移：绪论 74 题、坐标 31 题、UUID与目标选择器 1 题、NBT格式 2 题、文本组件与聊天类型 5 题、存档格式 11 题、记分板 2 题、命令/execute 6 题，合计 132 题（105 道单选、27 道简答）。其余章节待迁移，原有 Typst 文件仍保留在仓库里。当前已录入的题目暂未启用数据随机。

练习站位于 [`web/`](web/)，可以：

- 读取公开的 Markdown 题目并构建成静态网页；
- 在线作答单选题、多选题、判断题并立即判分，简答题保存后可对照参考答案自评；
- 对题目显式开启选项随机；框架也支持用生成器让题目数据和对应答案一起随机（当前已录入题目暂未启用数据随机）；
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

- 题目 Markdown 格式、生成器写法、随机规则与测试说明：[`web/README.md`](web/README.md)
- GitHub Pages 部署工作流：[`.github/workflows/pages.yml`](.github/workflows/pages.yml)
- 已迁移的绪论题目：[`web/content/chapters/introduction/`](web/content/chapters/introduction/)
- 已迁移的坐标题目：[`web/content/chapters/coordinates/`](web/content/chapters/coordinates/)
- 已迁移的 UUID与目标选择器题目：[`web/content/chapters/uuid-and-selectors/`](web/content/chapters/uuid-and-selectors/)
- 已迁移的 NBT格式题目：[`web/content/chapters/nbt-format/`](web/content/chapters/nbt-format/)
- 已迁移的文本组件与聊天类型题目：[`web/content/chapters/text-components-and-chat-types/`](web/content/chapters/text-components-and-chat-types/)
- 已迁移的存档格式题目：[`web/content/chapters/world-save-format/`](web/content/chapters/world-save-format/)
- 已迁移的记分板题目：[`web/content/chapters/scoreboard/`](web/content/chapters/scoreboard/)
- 已迁移的命令/execute 题目：[`web/content/chapters/execute/`](web/content/chapters/execute/)
- 章节划分与顺序：[`web/content/course.yml`](web/content/course.yml)

部署到 GitHub Pages 时，在仓库 **Settings → Pages** 将 **Source** 设为 **GitHub Actions**；推送到 `main` 后工作流会构建 `web/dist` 并部署。
