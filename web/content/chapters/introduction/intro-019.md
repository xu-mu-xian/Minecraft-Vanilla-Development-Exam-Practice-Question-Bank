---
id: intro-019
chapter: introduction
author: 徐木弦
type: single
order: 19
shuffleOptions: true
---

当TPS为33、游戏规则 `random_tick_speed` 为16时，理想状态下一个区块3秒内由随机刻选中的方块总数为

## 选项

- 176
- 1584
- 25344
- 38016 {correct}

## 解析

题目给定游戏运行了3秒，且 TPS（每秒刻数）为33，所以总刻数为$33 \times 3 = 99$gt。游戏规则 `random_tick_speed` 为16，这意味着一个区段内每刻选中16个方块，一个区块包含24个区段，因此选中的方块总数为$9 \times 16 \times 24 = 38016$。
