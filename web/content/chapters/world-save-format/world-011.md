---
id: world-011
chapter: world-save-format
author: 徐木弦
type: essay
order: 11
shuffleOptions: false
---

一个玩家在快照24w06a中使用风弹时，游戏立刻崩溃，相应崩溃日志的部分内容如下所示：

`.minecraft/crash-reports/crash-2024-02-08_21.59.18-server.txt`：

```txt
---- Minecraft Crash Report ----
// Daisy, daisy...

Time: 2024-02-08 21:59:18
Description: Ticking entity

java.lang.IllegalStateException: Missing key in ResourceKey[minecraft:root / minecraft:damage_type]: ResourceKey[minecraft:damage_type / minecraft:wind_charge]
......
-- Entity being ticked --
Details:
	Entity Type: minecraft:wind_charge (ckc)
	Entity ID: 113
	Entity Name: 风弹
	Entity's Exact location: -0.68, 2.06, -2.25
	Entity's Block location: World: (-1,2,-3), Section: (at 15,2,13 in -1,0,-1; chunk contains blocks -16,-64,-16 to -1,319,-1), Region: (-1,-1; contains chunks -32,-32 to -1,-1, blocks -512,-64,-512 to -1,319,-1)
	Entity's Momentum: 0.70, -0.16, -1.32
	Entity's Passengers: []
	Entity's Vehicle: null
```

提出可行的解决办法。

## 解析

本题为简答题，不计分；请结合下方的参考答案自评。

## 参考答案

崩溃原因是 `Ticking entity`，说明有实体发生了错误，游戏无法加载这个实体的数据。后文的 `Entity being ticked` 明确指出发生错误的实体是一个风弹，这个风弹位于区域 $[-1,-1]$，区段坐标为 $[-1,0,-1]$，局部方块坐标 $[15,2,13]$。可行的解决办法是删除这个实体并向Mojang报告漏洞。
