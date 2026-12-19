---
id: coord-005
chapter: coordinates
author: 徐木弦
type: single
order: 5
shuffleOptions: true
---

某玩家用命令

```
/spawnpoint @s 124 74 166 56 19
```

设置自己的出生点，随后又使用命令

```
/setworldspawn 214 80 214 -45 45
```

设置世界出生点，若该玩家死亡，则其重生的位置为

## 选项

- $(124,74,166)$ {correct}
- $(166,56,19)$
- $(214,80,214)$
- $(214,-45,45)$

## 解析

在已经使用 `/spawnpoint` 的情况下，玩家的出生点以 `/spawnpoint` 为准。`/spawnpoint` 的语法为：

```
spawnpoint [<targets>] [<pos>] [<angle>]
```

命令中 `124 74 166` 是参数 `[<pos>]`，因此玩家的出生点为 $(124,74,166)$。
