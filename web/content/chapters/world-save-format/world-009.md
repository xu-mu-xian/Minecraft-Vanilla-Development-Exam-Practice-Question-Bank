---
id: world-009
chapter: world-save-format
author: 徐木弦
type: essay
order: 9
shuffleOptions: false
---

赋予当前玩家总量为12345的经验值，试设计需要的命令。

## 解析

由经验值总量计算公式：

$$
f(L)=\begin{cases}
L^2+6L,&0\le L\le16\\
2.5L^2-40.5L+360,&17\le L\le31\\
4.5L^2-162.5L+2220,&L\ge32
\end{cases}
$$

考察 $f(32)=4.5\times32^2-162.5\times32+2220=1628$，知12345总量的经验值等级大于等于32级。求 $\lfloor f^{-1}(12345)\rfloor$，令 $4.5x^2-162.5x+2220=12345$，解得 $x_1\approx68.809896$，$x_2\approx-32.698785$（舍），因而12345总量对应的等级 $L=68$。又 $f(68)=4.5\times68^2-162.5\times68+2220=11978$，则经验值为 $12345-11978=367$。综上所述，命令为：

本题为简答题，不计分；请结合下方的参考答案自评。

## 参考答案

```mcfunction
xp set @s 68 levels
xp set @s 367 points
```
