---
id: intro-004
chapter: introduction
author: 徐木弦
type: single
order: 4
shuffleOptions: true
generator: intro-004
---

对于有 1 GB 内存的 64 位 Java，在一张自定义冒险地图中，玩家位于 $({{xp}},{{yp}},{{zp}})$，而有命令需要在 $({{xc}},{{yc}},{{zc}})$ 执行，为了使该命令能顺利执行，客户端的渲染距离至少应调整为

## 解析

首先计算得坐标 $({{xp}},{{yp}},{{zp}})$ 所在的区块坐标为 $[{{xpc}},{{zpc}}]$，$({{xc}},{{yc}},{{zc}})$ 所在的区块坐标为 $[{{xcc}},{{zcc}}]$，这两个区块坐标的切比雪夫距离为 {{chebyshev_distance}}。因此{{answer_text}}。
