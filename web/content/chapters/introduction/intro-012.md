---
id: intro-012
chapter: introduction
author: 徐木弦
type: single
order: 12
shuffleOptions: true
---

在如图所示的区域中，部分区块的加载等级已给出，不存在其他影响加载等级的因素，则区块$A$的加载等级为

![加载等级题图](media/intro-load-level.png)

## 选项

- 30
- 31
- 32 {correct}
- 33

## 解析

在图上简单标一下数字即可，重叠部分取较小值。结果如图所示。

![加载等级题解图](media/intro-load-level-answer.png)

或者由切比雪夫距离公式计算，加载等级为

$$
L_\text{z} = \min(31+\max(1,2),30+\max(3,3),29+\max(1,3),31+\max(1,2)) = 32
$$
