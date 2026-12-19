---
id: func-003
chapter: functions
author: 徐木弦
type: essay
order: 3
shuffleOptions: false
---

有一套函数的内容如下所示：

`data > minecraft > function > main.mcfunction`

```mcfunction
execute if score #player i matches 12.. run return run function minecraft:rank_high
execute if score #player i matches ..5 run return 0
return run function minecraft:rank_medium
```

`data > minecraft > function > rank_high.mcfunction`

```mcfunction
scoreboard players add #player i 6
function minecraft:rank_medium
scoreboard players remove #player i 3
return run scoreboard players get #player i
```

`data > minecraft > function > rank_medium.mcfunction`

```mcfunction
scoreboard players set #2 i 2
scoreboard players operation #player i /= #2 i
return run scoreboard players get #player i
```

1. 若 `#player` 在 `[i]` 上的初始分数为15，计算函数 `minecraft:main` 返回值。
2. 简述 `#player` 在 `[i]` 上的初始分数与函数 `minecraft:main` 返回值的关系。

## 解析

由于 `#player` 在 `[i]` 上的分数为15，因此执行 `minecraft:rank_high` 这个函数。在 `minecraft:rank_high` 内部，首先给这个分数加6，$15+6=21$，随后执行函数 `minecraft:rank_medium`，将这个分数除以2，得到10。接下来回到 `minecraft:rank_high` 中，给这个分数减去3，得到7。于是 `minecraft:main` 的返回值为7。

设初始分数为 $i$，当 $i \ge 12$ 的时候，返回值为 $\lfloor (i+6)/2 \rfloor - 3$；当 $i \le 5$ 的时候，返回值为0；当 $6 \le i \le 11$ 的时候，返回值为 $\lfloor i/2 \rfloor$。

本题为简答题，不计分；请结合下方的参考答案自评。

## 参考答案

**1.** 函数 `minecraft:main` 的返回值为 `7`。

**2.** 设初始分数为 $i$：

- 当 $i \ge 12$ 时，返回值为 $\lfloor (i+6)/2 \rfloor - 3$；
- 当 $i \le 5$ 时，返回值为 $0$；
- 当 $6 \le i \le 11$ 时，返回值为 $\lfloor i/2 \rfloor$。
