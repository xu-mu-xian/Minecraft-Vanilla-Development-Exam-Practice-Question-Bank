---
id: coord-028
chapter: coordinates
author: 徐木弦
type: essay
order: 28
---

“色盲派对”是常见的服务器小游戏：在一块平台上会有不同颜色的方块，每轮都会给出一种颜色的方块，倒计时结束时，不是该颜色的方块就会消失，届时位于上面的玩家就会掉入虚空。假如游戏平台位于 $(0,0,0)$ 和 $(31,0,31)$ 之间，平台上会出现棕、红、橙、黄、黄绿、绿、青、淡蓝、蓝、紫、品红、粉红这几种颜色的混凝土。假如一轮游戏中不是红色混凝土的方块都会消失，尝试实现这个效果。

## 解析

本题为简答题，不计分；请结合下方的参考答案自评。

## 参考答案

不妨可以使用 `/fill` 命令的 `filter` 模式，将所有的非红色混凝土替换为空气。首先需要在数据包内定义一个方块标签，将所有会在平台上出现的非红色混凝土写进去：

**文件：** `data/pixel_party/tags/block/not_red_concrete.json`

```json
{
  "values": [
    "minecraft:brown_concrete",
    "minecraft:orange_concrete",
    "minecraft:yellow_concrete",
    "minecraft:lime_concrete",
    "minecraft:green_concrete",
    "minecraft:cyan_concrete",
    "minecraft:light_blue_concrete",
    "minecraft:blue_concrete",
    "minecraft:purple_concrete",
    "minecraft:magenta_concrete",
    "minecraft:pink_concrete"
  ]
}
```

于是命令可以写为：

```
fill 0 0 0 31 0 31 air replace #pixel_party:not_red_concrete
```
