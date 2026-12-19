---
id: exec-006
chapter: execute
author: 伊桑桑桑桑桑
type: essay
order: 6
shuffleOptions: false
---

对于两个有标签 `swap` 的玩家，交换他们的位置。

## 解析

通常认为交换两个变量需要一个“中间变量”（如：$A \to C,\ B \to A,\ C \to B$），这是因为普通的程序逻辑是动态的：如果先移动了A，那么B在寻找“最远的人”时，看到的A已经换了位置。

根据 `/execute` 的执行准则，首先用 `at` 获取位置A和位置B，此时产生了2条分支。随后在不改变已存位置的前提下，用 `as` 寻找这两个位置对应的另一个位置的玩家 `@a[tag=swap,sort=furthest,limit=1]`，由于后续子命令无法影响先前已确定的分支，`/execute` 会分别为上述两个分支寻找执行者。此时2条分支会分别执行 `/tp`，故只需要一条命令就可以交换这两个玩家。

本题为简答题，不计分；请结合下方的参考答案自评。

## 参考答案

```mcfunction
execute at @a[tag=swap] as @a[tag=swap,sort=furthest,limit=1] run tp ~ ~ ~
```
