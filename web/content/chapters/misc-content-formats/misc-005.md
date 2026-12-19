---
id: misc-005
chapter: misc-content-formats
author: 徐木弦
type: essay
order: 5
shuffleOptions: false
---

对于默认情况下的命令 `/time set noon`。

1. 写出这条命令的等效命令；
2. 写出关闭游戏内时间流逝的命令；
3. 在游戏内时间流逝被关闭的情况下，使用命令 `/time query day`，则返回的结果数值为何？

## 解析

`day` 等于 `DayTime / 24000`，所以返回值为0。

本题为简答题，不计分；请结合下方的参考答案自评。

## 参考答案

**1.** `/time set 6000`

**2.** `/gamerule advance_time false`

**3.** `day` 等于 `DayTime / 24000`，所以返回值为 `0`。
