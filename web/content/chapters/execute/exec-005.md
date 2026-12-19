---
id: exec-005
chapter: execute
author: 徐木弦
type: essay
order: 5
shuffleOptions: false
---

统计当前服务器内的游戏人数，把结果存入记分项。

## 解析

本题为简答题，不计分；请结合下方的参考答案自评。

## 参考答案

**方法一**：`if entity` 的执行结果是存在的符合要求的实体数量，因此 `if entity @a` 能够返回玩家总数，命令为：

```mcfunction
execute store result score #player_count var if entity @a
```

**方法二**：命令 `/list` 的执行结果是玩家总数，因此命令可以是

```mcfunction
execute store result score #player_count var run list
```
