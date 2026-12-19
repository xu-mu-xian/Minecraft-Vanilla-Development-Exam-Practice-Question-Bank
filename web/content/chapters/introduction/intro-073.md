---
id: intro-073
chapter: introduction
author: 徐木弦
type: essay
order: 73
---

对于一个专用服务器，要求设置启用白名单、禁用出生点保护、服务器渲染距离为 15、模拟距离设为 16、默认游戏模式为生存模式。试编写 `server.properties` 的相应属性项。

## 解析

本题为简答题，不计分；请结合下方的参考答案自评。

## 参考答案

**文件：** `server.properties`

```properties
enforce-whitelist=true
spawn-protection=0
view-distance=15
simulation-distance=16
gamemode=survival
```
