---
id: intro-030
chapter: introduction
author: 徐木弦
type: single
order: 30
shuffleOptions: false
---

一个世界仅有一名位于$(170,85,40)$的玩家，其渲染距离和模拟距离均为5，则以下属于强加载区块的是

## 选项

- $[5,-1]$
- $[7,2]$ {correct}
- $[10,9]$
- $[4,6]$

## 解析

强加载要求该区块和玩家所在区块之间的切比雪夫距离不大于5，玩家所在的区块$P$坐标为$[\left\lfloor \frac{170}{16} \right\rfloor,\left\lfloor \frac{40}{16} \right\rfloor]=[10,2]$。计算选项四个区块到此区块的切比雪夫距离：

$$
d_\infty(P,A)=\max(\left| 11-5 \right|,\left| 2+1 \right|)=6
$$

$$
d_\infty(P,B)=\max(\left| 10-7 \right|,\left| 2-2 \right|)=3
$$

$$
d_\infty(P,C)=\max(\left| 10-10 \right|,\left| 2-9 \right|)=7
$$

$$
d_\infty(P,D)=\max(\left| 10-4 \right|,\left| 2-6 \right|)=6
$$
