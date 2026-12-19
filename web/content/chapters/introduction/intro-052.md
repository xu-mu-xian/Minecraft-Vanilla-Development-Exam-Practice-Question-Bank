---
id: intro-052
chapter: introduction
author: 徐木弦
type: single
order: 52
shuffleOptions: true
---

在同一游戏刻内服务端下列计算流程的顺序为

I. 调用 `#tick` 内的函数；II. 执行 `/schedule` 所调用的函数；III. 计算下界的方块实体；IV. 计算主世界的实体

## 选项

- I、II、III、IV
- I、III、II、IV
- II、III、IV、I
- I、II、IV、III {correct}

## 解析

`#load`、`#tick` 在游戏刻流程中排在靠前的位置，故I项应放在第一位。`/schedule` 函数事实上是维度遍历的一部分，且在主世界中执行，并在实体计算之前执行，因此接下来的顺序是II、IV。下界在主世界之后计算，故III排在最后。
