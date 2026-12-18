---
id: sample-pack-meta-info
chapter: sample-foundations
type: essay
title: pack.mcmeta 至少要告诉游戏什么
order: 40
tags: [数据包, 元数据, 简答题]
---

只看 `pack.mcmeta` 中 `pack` 对象所承担的作用，它至少要向游戏提供哪两类信息？

## 解析

从功能上看，至少要提供两类信息：一是描述信息（例如在数据包列表中展示的名称或介绍），二是兼容的格式版本信息。具体字段写法会随游戏版本变化：旧版本常用 `pack_format`，较新的版本使用 `min_format` 和 `max_format`。回答时说出这两类信息即可。

## 参考答案

1. **描述信息**：让玩家在数据包列表中看到这个包的说明。
2. **格式版本信息**：告诉游戏这个数据包按哪一版数据包格式编写，以便判断兼容性；旧版本常见字段为 `pack_format`，较新的版本使用 `min_format` 和 `max_format`。
