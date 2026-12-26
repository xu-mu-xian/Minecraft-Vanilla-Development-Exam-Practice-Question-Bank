---
id: intro-030
chapter: introduction
author: 徐木弦
type: single
order: 30
shuffleOptions: false
generator: intro-030
---

一个世界仅有一名位于 $({{xp}},{{yp}},{{zp}})$ 的玩家，其渲染距离和模拟距离均为 {{distance}}，则以下属于强加载区块的是

## 解析

强加载要求该区块和玩家所在区块之间的切比雪夫距离不大于 {{distance}}，玩家所在的区块 $P$ 坐标为 $[\left\lfloor \frac{{{xp}}}{16} \right\rfloor,\left\lfloor \frac{{{zp}}}{16} \right\rfloor]=[{{xc}},{{zc}}]$。计算选项四个区块到此区块的切比雪夫距离：

{{explains}}
