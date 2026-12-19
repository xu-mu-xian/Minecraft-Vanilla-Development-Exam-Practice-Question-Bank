---
id: world-002
chapter: world-save-format
author: 徐木弦
type: single
order: 2
shuffleOptions: false
---

已知当前玩家的经验值总量为102，将此玩家的经验值提升到该等级的最大经验值所需的命令为

## 选项

- `xp add @s 9 points` {correct}
- `xp set @s 102 points`
- `xp add @s 1 levels`
- `xp set @s 22 points`

## 解析

玩家经验值总量的公式为

$$
f(L)=\begin{cases}
L^2+6L,&0\le L\le16\\
2.5L^2-40.5L+360,&17\le L\le31\\
4.5L^2-162.5L+2220,&L\ge32
\end{cases}
$$

对于任意的经验值总量 $X$，其对应的经验等级为 $\lfloor f^{-1}(X)\rfloor$。计算 $\lfloor f^{-1}(102)\rfloor=7$，则当前经验等级为7。又 $f(7)=91$，$f(8)=112$，知7级的最大经验值总量为111，为了将此玩家的经验值提升到该等级的最大经验值，可以将经验值在原本的基础上加9。A项符合要求。
