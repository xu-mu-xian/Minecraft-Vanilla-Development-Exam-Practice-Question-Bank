---
id: nbt-game-storage
chapter: nbt-format
title: 命令存储中的二维数组
order: 1
tags: [材料题]
slots: 2
---

命令存储 `minecraft:game` 存储了如图所示的二维数组：

```text
根标签（compound）
└─ scores（list）
   ├─ [I; 23, -47, 0, 198]
   ├─ [I; 9, 18, -3, -12]
   └─ [I; -67, 5, -300, 0]
```

现需要将其中所有的数据按行列地址存储为记分板分数，为此建立三个记分项 `[row.0]`、`[row.1]` 和 `[row.2]`，并使用假名 `#column0`、`#column1`、`#column2`、`#column3` 以存储分数。存储使用的其中一条命令为：

```
execute store result score <score> run data get storage minecraft:game scores[2][1]
```
