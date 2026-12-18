---
id: sample-pack-layout
chapter: sample-foundations
type: multiple
title: 数据包与资源包的目录
order: 30
tags: [数据包, 资源包, 多选题]
shuffleOptions: true
---

多选题：关于数据包与资源包的目录和文件，下列说法正确的有哪些？

## 选项

- 数据包通常用 `data` 目录存放函数、进度、战利品表等数据。 {correct}
- 资源包通常用 `assets` 目录存放模型、纹理、声音等资源。 {correct}
- 资源包根目录可以放置 `pack.png`，作为资源包的图标。 {correct}
- 数据包和资源包的根目录都叫 `assets`。

## 解析

前三项正确。数据包的实际内容主要放在 `data/<命名空间>/` 下；资源包的内容放在 `assets/` 下，并且可以在根目录放置 `pack.png` 作为图标。数据包的根目录并没有名为 `assets` 的统一内容目录，所以第四项错误。多选题需要把正确选项全部选出、且不选错误选项，才会判定为正确。
