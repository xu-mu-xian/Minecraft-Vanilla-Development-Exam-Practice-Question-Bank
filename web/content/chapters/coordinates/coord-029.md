---
id: coord-029
chapter: coordinates
author: 徐木弦
type: essay
order: 29
---

设计一系列命令，用海晶灯（`sea_lantern`）从执行位置起向东南上方生成一个 $16 \times 20 \times 16$ 的长方体棱，棱内的其他方块保留原样。

## 解析

本题为简答题，不计分；请结合下方的参考答案自评。

## 参考答案

每一条棱分别用 `/fill` 命令放置：

```
fill ~ ~ ~ ~15 ~ ~ sea_lantern
fill ~ ~ ~15 ~15 ~ ~15 sea_lantern
fill ~ ~19 ~ ~15 ~19 ~ sea_lantern
fill ~ ~19 ~15 ~15 ~19 ~15 sea_lantern
fill ~ ~ ~1 ~ ~ ~14 sea_lantern
fill ~15 ~ ~1 ~15 ~ ~14 sea_lantern
fill ~ ~19 ~1 ~ ~19 ~14 sea_lantern
fill ~15 ~19 ~1 ~15 ~19 ~14 sea_lantern
fill ~ ~1 ~ ~ ~18 ~ sea_lantern
fill ~15 ~1 ~ ~ ~18 ~ sea_lantern
fill ~ ~1 ~ ~15 ~18 ~ sea_lantern
fill ~ ~1 ~15 ~ ~18 ~15 sea_lantern
fill ~15 ~1 ~15 ~15 ~18 ~15 sea_lantern
```
