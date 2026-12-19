---
id: world-006
chapter: world-save-format
author: 徐木弦
type: single
order: 6
shuffleOptions: false
---

将命令执行者的经验值变为112点所需的命令可以是

## 选项

- `xp set @s 112 points`
- `xp set @s 112 levels`
- `xp set @s 8 levels`
- `xp set @s 6 levels` {correct}

## 解析

由经验值及经验等级的换算关系：

$$
f(L)=\begin{cases}
L^2+6L,&0\le L\le16\\
2.5L^2-40.5L+360,&17\le L\le31\\
4.5L^2-162.5L+2220,&L\ge32
\end{cases}
$$

知112点经验值的等级正好为8级，于是可以直接用C项的命令指定经验等级。
