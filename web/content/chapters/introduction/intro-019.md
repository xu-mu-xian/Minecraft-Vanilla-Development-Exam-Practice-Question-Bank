---
id: intro-019
chapter: introduction
author: 徐木弦
type: single
order: 19
shuffleOptions: true
generator: intro-019
---

当 TPS 为 {{tps}}、游戏规则 `random_tick_speed` 为 {{tickSpeed}} 时，理想状态下一个区块 {{seconds}} 秒内由随机刻选中的方块总数为

## 解析

理想状态下，每秒有 {{tps}} 刻，所以 {{seconds}} 秒共运行 ${{tps}} \times {{seconds}} = {{ticks}}$ gt。游戏规则 `random_tick_speed` 为 {{tickSpeed}}，这意味着一个区段内每刻选中 {{tickSpeed}} 个方块；一个区块包含 24 个区段，因此每刻在一个区块内选中的方块数为 ${{tickSpeed}} \times 24 = {{perTick}}$。所以 {{seconds}} 秒内由随机刻选中的方块总数为 ${{ticks}} \times {{tickSpeed}} \times 24 = {{answer}}$。
