---
id: worldgen-001
chapter: world-generation
author: 徐木弦
type: single
order: 1
shuffleOptions: true
---

对于数据包文件 `data\minecraft\structure\forest_house.nbt` 所存储的结构，将其放置在 $(0,0,0)$ 所需的命令为

## 选项

- `place feature minecraft:forest_house 0 0 0`
- `place jigsaw minecraft:forest_house 1 0 0 0`
- `place template minecraft:forest_house 1 0 0 0` {correct}
- `place structure minecraft:forest_house 0 0 0`

## 解析

数据包命名空间下 `structure` 存储的是结构模板，放置结构模板的命令为 `/place template`。
