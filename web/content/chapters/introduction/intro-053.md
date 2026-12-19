---
id: intro-053
chapter: introduction
author: 徐木弦
type: single
order: 53
material: intro-debug-screen
shuffleOptions: false
---

关于图示调试信息说法**错误**的是

## 选项

- 游戏版本为24w33a，原版
- 这是一个单人游戏，是否开放至局域网未知
- 当前渲染的区块数量为196，渲染的实体有3个 {correct}
- 当前客户端接收了16个封包，发送了23个封包

## 解析

`C` 表征的是渲染的子区块数量 / 已加载的子区块总数，因此当前渲染的子区块数量为196，这个196不是区块数量，C项错误。
