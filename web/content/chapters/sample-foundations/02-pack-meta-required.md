---
id: sample-pack-meta-required
chapter: sample-foundations
type: true_false
title: 可以省略 pack.mcmeta 吗
order: 20
tags: [数据包, 判断题]
shuffleOptions: false
---

判断：数据包文件夹里即使缺少 `pack.mcmeta`，只要 `data` 目录结构正确，游戏仍会无条件把它当作可用数据包加载。

## 选项

- 正确
- 错误 {correct}

## 解析

错误。`pack.mcmeta` 提供数据包描述和兼容的格式版本；缺少它时，游戏无法像正常数据包那样识别和加载这个文件夹。即使内部数据文件齐全，也不能直接省略这个元数据文件。数据包能否被选中，还取决于它的格式版本是否兼容当前游戏版本，因此“无条件加载”是不对的。
