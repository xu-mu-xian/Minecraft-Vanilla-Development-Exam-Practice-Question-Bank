---
id: exec-002
chapter: execute
author: 徐木弦
type: single
order: 2
shuffleOptions: true
---

若原先存在2个标记，执行下面的命令后，标记的总数为：

```mcfunction
execute as @e[type=marker] as @e[type=marker] as @e[type=marker] run summon marker
```

## 选项

- `8`
- `10` {correct}
- `256`
- `1806`

## 解析

命令 `/execute` 使用广度优先算法，列出这条命令的所有分支情况如下：

![execute 生成标记的分支示意图](media/execute-markers.png)

可见一共有10个标记。
