---
id: intro-042
chapter: introduction
author: 徐木弦
type: single
order: 42
shuffleOptions: true
---

在权限等级为2的情况下，下列何种情况判定命令执行失败？

## 选项

- 在命令方块内执行命令 `/testfor @e[type=sheep]`
- 在聊天栏执行命令 `/data get entity @s`
- 游戏中不存在任何标记时执行命令 `/execute as @e[type=marker] run data remove @s data.test`
- 执行命令 `/clear @e[type=villager]` {correct}

## 解析

命令 `/testfor @e[type=sheep]` 是已被移除的命令，故无法解析；在聊天栏执行命令 `/data get entity @s`，显然可以执行成功；游戏中不存在任何标记时，命令 `/execute as @e[type=marker] run data remove @s data.test` 的所有分支均为执行中断；命令 `/clear @e[type=villager]` 的 `<targets>` 非玩家，故执行失败。
