---
id: world-007
chapter: world-save-format
author: 徐木弦
type: essay
order: 7
shuffleOptions: false
---

按要求写出下列命令：

1. 生成范围在0和9之间（含）的随机数；
2. 为当前玩家手上的物品附魔锋利V；
3. 给予玩家红石中继器（`minecraft:repeater`）的配方；
4. 使当前玩家骑乘最近的牛；
5. 将天气设为雷暴天气。

## 解析

本题为简答题，不计分；请结合下方的参考答案自评。

## 参考答案

1. `/random value 0..9`
2. `/enchant @s sharpness 5`
3. `/recipe give @s minecraft:repeater`
4. `/ride @s mount @n[type=cow]`
5. `/weather thunder`
