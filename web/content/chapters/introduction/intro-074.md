---
id: intro-074
chapter: introduction
author: 徐木弦
type: essay
order: 74
---

在一个专用服务器世界内有两个玩家分别位于坐标 $(175,88,-322)$ 和 $(203,90,-275)$。该服务器 `view-distance` 的值为 16，`simulation-distance` 的值为 15。

1. 判断区块 $[8,-10]$ 是否为强加载区块。
2. 计算此情况下强加载区块需要满足的条件。

## 解析

本题为简答题，不计分；请结合下方的参考答案自评。

## 参考答案

1. 首先计算这两个玩家所在区块的区块坐标：

$$\left[\left\lfloor \frac{175}{16} \right\rfloor, \left\lfloor \frac{-322}{16} \right\rfloor\right] = [10, -21]$$

$$\left[\left\lfloor \frac{203}{16} \right\rfloor, \left\lfloor \frac{-275}{16} \right\rfloor\right] = [12, -18]$$

$[8, -10]$ 与 $[10, -21]$ 之间的切比雪夫距离为 $\max(|8-10|,|-10+21|)=11$，$[8, -10]$ 与 $[12, -18]$ 之间的切比雪夫距离为 $\max(|8-12|,|-10+18|)=8$。取较近者 $[12, -18]$ 计算，$[8, -10]$ 的加载等级为 $31 - 16 + 8 = 23 < 31$，计算等级为 $\max(0, 31 - 15) + 8 = 24 < 31$，所以 $[8, -10]$ 是强加载区块。

2. 对于任意的区块 $[x, z]$，要使它为强加载区块，则

$$\begin{cases}\begin{aligned}31 - 16 + \min(\max(|10 - x|,|-21 - z|), \max(|12 - x|,|-18 - z|)) &\le 31,\\ \max(0, 31 - 15) + \min(\max(|10 - x|,|-21 - z|), \max(|12 - x|,|-18 - z|)) &\le 31\end{aligned}\end{cases}$$

化简得

$$\min(\max(|10 - x|,|-21 - z|), \max(|12 - x|,|-18 - z|)) \le 15$$
