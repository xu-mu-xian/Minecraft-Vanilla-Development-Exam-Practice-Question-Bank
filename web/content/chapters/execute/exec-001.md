---
id: exec-001
chapter: execute
author: 徐木弦
type: single
order: 1
shuffleOptions: false
---

对于该命令执行结果的说法正确的是

```mcfunction
execute as @a
if predicate disease:van_door_tip
unless entity @e[type=text_display,tag=tip.van_door]
as @n[type=interaction,tag=van_door_interactable]
at @s
run function disease:story/0.load/van_door/main
```

## 选项

- 如果谓词 `disease:van_door_tip` 对所有玩家都未通过，则命令执行失败
- 如果存在拥有标签 `tip.van_door` 的文本展示实体，则命令执行中断 {correct}
- 如果不存在拥有标签 `van_door_interactable` 的交互实体，则命令执行失败
- 如果函数 `disease:story/0.load/van_door/main` 不存在，则命令执行结果为Void

## 解析

A项会使 `if predicate disease:van_door_tip` 判断不通过，视为分支执行中断，故A项错误。同理，B项是正确的。C项会使 `as @n[type=interaction,tag=van_door_interactable]` 无法选中任何实体，因此无法创造分支，视为执行中断，故C项错误。函数不存在会使 `run` 子命令执行失败，故D项错误。
