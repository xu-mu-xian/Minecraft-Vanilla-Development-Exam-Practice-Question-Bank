---
id: sample-loop-waits
chapter: sample-foundations
type: single
title: 循环装置的等待刻数
order: 50
tags: [命令, 游戏刻, 随机数据]
shuffleOptions: true
generator: loop-wait
---

一个循环装置按固定节奏运行：每输出一次消息后，都要等待 {{interval}} 游戏刻才会输出下一次。从第 1 次输出结束算起，到第 {{runs}} 次输出结束，一共等待了多少游戏刻？

## 解析

从第 1 次输出结束到第 {{runs}} 次输出结束，一共经历 {{waits}} 次等待，所以总等待时间为 ${{interval}} \times {{waits}} = {{answer}}$ 游戏刻。这里的关键是：从第 1 次结束开始计数，到第 {{runs}} 次结束为止，不包括第 {{runs}} 次结束之后的等待，因此不能直接用 `{{runs}}` 乘以每次等待时间。
