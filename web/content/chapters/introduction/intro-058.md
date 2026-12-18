---
id: intro-058
chapter: introduction
type: single
order: 58
shuffleOptions: true
---

如图所示，一个世界中有 P1、P2 两个玩家，其中 P1 为世界所有者。已知 P1 的渲染距离为 5，模拟距离为 4；P2 的渲染距离为 4，模拟距离为 6。据此回答下面两题。

![双玩家加载等级题图](media/intro-two-players.png)

若该世界为专用服务器世界，则区块C的加载类型为

## 选项

- 强加载
- 弱加载
- 其他类型
- 无法确定 {correct}

## 解析

专用服务器的渲染距离和模拟距离分别由 `server.propertie` 的 `simulation-distance` 和 `view-distance` 决定，此处并未告知，故C区块的加载类型未知。
