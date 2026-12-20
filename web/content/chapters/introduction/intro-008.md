---
id: intro-008
chapter: introduction
author: 徐木弦
type: single
order: 8
shuffleOptions: true
generator: intro-008
---

一个玩家的渲染距离被设置为 {{render_distance}}，为了使被渲染的区域内的区块均为强加载区块，其模拟距离应至少被设为

## 解析

由题意及相关游戏机制，渲染区域是一个边长为 $2d_r + 1 = {{render_area}}$ 的正方形，这个正方形区域内的所有区块的加载等级均为 31。要想这些区块均为强加载区块，其计算等级也必须小于等于 31。模拟距离直接影响的区块是玩家所在的区块，设模拟距离为 $d_s$，则这个区块被赋予的计算等级为 $L_s = \max(0, 31 - d_s)$。根据等级传播的规则，区域内最外侧区块至少需要有 31 级的计算等级，最外圈区块与玩家所在的区块的切比雪夫距离为 {{render_distance}}，则玩家所在的区块最多只能有 $31 - {{render_distance}} = {{max_simulation_level}}$ 的计算等级。因此 $\max(0, 31 - d_s) \le {{max_simulation_level}}$，解得 $d_s \ge {{render_distance}}$，又因为模拟距离是介于 5 和 32 之间（含）的值，故模拟距离应至少被设为 {{correct_answer}}。
