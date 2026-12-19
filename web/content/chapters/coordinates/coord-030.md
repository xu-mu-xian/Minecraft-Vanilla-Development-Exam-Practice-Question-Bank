---
id: coord-030
chapter: coordinates
author: 徐木弦
type: essay
order: 30
---

围绕执行位置水平生成一圈交互实体，交互实体离中心点的距离均为 2 格，相邻交互实体与中心点连线的夹角为 $30^\circ$，因此一共需要生成 12 个交互实体。

1. 尝试直接手动计算坐标以生成这些交互实体；
2. 尝试利用执行位置上的辅助标记以生成这些交互实体。

## 解析

本题为简答题，不计分；请结合下方的参考答案自评。

## 参考答案

**1.** 每一个交互实体相对于执行位置的坐标为 $(2\cos\theta, 2\sin\theta)$，$\theta$ 代入 $0^\circ$、$30^\circ$、$60^\circ$、$90^\circ$、$120^\circ$、$150^\circ$、$180^\circ$、$210^\circ$、$240^\circ$、$270^\circ$、$300^\circ$、$330^\circ$，得：

```
summon ~2 ~ ~ interaction
summon ~1.732051 ~ ~1 interaction
summon ~1 ~ ~1.732051 interaction
summon ~ ~ ~2 interaction
summon ~-1 ~ ~1.732051 interaction
summon ~-1.732051 ~ ~1 interaction
summon ~-2 ~ ~ interaction
summon ~-1.732051 ~ ~-1 interaction
summon ~-1 ~ ~-1.732051 interaction
summon ~ ~ ~-2 interaction
summon ~-1 ~ ~-1.732051 interaction
summon ~-1.732051 ~ ~-1 interaction
```

**2.** 先在执行位置生成一个辅助标记，然后不断旋转这个标记，用局部坐标在标记前方 2 格远处生成交互实体，函数可以为：

**文件：** `data/test/function/marker.mcfunction`

```mcfunction
execute summon marker at @s run function test:summon
```

**文件：** `data/test/function/summon.mcfunction`

```mcfunction
summon interaction ^ ^ ^2
rotate @s ~30 ~
summon interaction ^ ^ ^2
rotate @s ~30 ~
summon interaction ^ ^ ^2
rotate @s ~30 ~
summon interaction ^ ^ ^2
rotate @s ~30 ~
summon interaction ^ ^ ^2
rotate @s ~30 ~
summon interaction ^ ^ ^2
rotate @s ~30 ~
summon interaction ^ ^ ^2
rotate @s ~30 ~
summon interaction ^ ^ ^2
rotate @s ~30 ~
summon interaction ^ ^ ^2
rotate @s ~30 ~
summon interaction ^ ^ ^2
rotate @s ~30 ~
summon interaction ^ ^ ^2
rotate @s ~30 ~
summon interaction ^ ^ ^2
kill @s
```
