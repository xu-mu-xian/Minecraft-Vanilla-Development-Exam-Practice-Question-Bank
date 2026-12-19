---
id: world-008
chapter: world-save-format
author: 徐木弦
type: essay
order: 8
shuffleOptions: false
---

尝试获取当前玩家的经验值总量，并将此数据存储于命令存储 `io` 的字段 `temp`。

## 解析

本题无需使用经验值总量分段函数来模拟计算，玩家的经验值总量存储于玩家数据格式中的 `XpTotal`，因此只需要获取这个路径下的数据，将它存入目标路径：

本题为简答题，不计分；请结合下方的参考答案自评。

## 参考答案

```mcfunction
data modify storage io temp set from entity @s XpTotal
```
