---
id: func-002
chapter: functions
author: 徐木弦
type: single
order: 2
shuffleOptions: true
---

世界中存在10个标记，且函数 `cpp:marker` 中命令的连锁执行数量为5，则此命令执行时：

```mcfunction
execute as @e[type=marker] at @s run function cpp:marker
```

连锁执行命令的数量为

## 选项

- `52`
- `62` {correct}
- `70`
- `80`

## 解析

`/execute` 每一个执行到的非 `run` 子命令算1条，因此计2条。`run` 子命令的条数等于成功执行的分支数量，此处一共有10个标记，会产生10个正常执行的分支，因此计10条。这些分支每个分别运行了一次连锁执行数量为5的函数，计50条。故连锁执行命令的数量为62。
