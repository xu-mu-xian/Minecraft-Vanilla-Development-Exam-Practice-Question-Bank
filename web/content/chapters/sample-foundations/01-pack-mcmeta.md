---
id: sample-pack-mcmeta
chapter: sample-foundations
type: single
title: pack.mcmeta 的作用
order: 10
tags: [数据包, 元数据]
shuffleOptions: true
---

数据包根目录下的 `pack.mcmeta`，最主要的作用是什么？

## 选项

- 向游戏描述这个数据包，并声明它使用的数据包格式版本。 {correct}
- 存放数据包中所有的函数（`.mcfunction`）文件。
- 代替 `data` 文件夹，用来组织进度和战利品表。
- 指定这个数据包只能在某个世界种子中加载。

## 解析

`pack.mcmeta` 是数据包（以及资源包）的元数据文件：它通过 `pack` 对象向游戏提供描述和兼容的格式版本。旧版本常用 `pack_format`，较新的版本使用 `min_format` 与 `max_format`。函数、进度和战利品表等实际内容仍然放在 `data/<命名空间>/` 下，与元数据文件分工不同。
