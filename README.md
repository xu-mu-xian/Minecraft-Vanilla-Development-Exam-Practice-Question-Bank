# Minecraft 原版开发题库

本仓库正在把原有的 Typst 书面题库演进为**公开 Markdown 题库 + 纯静态练习站**。目前的进展是搭好了纯前端框架，并在练习站里放了 5 道示例题；原有 Typst 题库仍保留在仓库里，尚未批量迁移。

练习站位于 [`web/`](web/)，可以：

- 读取公开的 Markdown 题目并构建成静态网页；
- 在线作答单选题、多选题、判断题并立即判分，简答题保存后可对照参考答案自评；
- 对题目显式开启选项随机，对部分题目用生成器让数据和对应答案一起随机；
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
- 示例题目：[`web/content/chapters/sample-foundations/`](web/content/chapters/sample-foundations/)
- 示例生成器：[`web/content/generators/loop-wait.js`](web/content/generators/loop-wait.js)

部署到 GitHub Pages 时，在仓库 **Settings → Pages** 将 **Source** 设为 **GitHub Actions**；推送到 `main` 后工作流会构建 `web/dist` 并部署。
