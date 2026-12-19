---
id: coord-011
chapter: coordinates
author: 徐木弦
type: single
order: 11
shuffleOptions: true
---

假设命令 `/forceload add 2154 -609 2163 -595` 作用的区域周围没有其他降低加载等级的因素，则下列哪个区块中的命令方块不会运行？

## 选项

- $[135,-39]$
- $[134,-38]$
- $[134,-39]$
- $[133,-40]$ {correct}

## 解析

先计算命令中两个位置的区块坐标，强制加载标签赋予的区块位于 $[\lfloor 2154/16 \rfloor,\lfloor -609/16 \rfloor]=[134,-39]$ 和 $[\lfloor 2163/16 \rfloor,\lfloor -595/16 \rfloor]=[135,-38]$ 之间，显然 $[133,-40]$ 不在这个区域内。
