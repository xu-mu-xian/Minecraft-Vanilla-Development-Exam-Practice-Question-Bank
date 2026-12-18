---
id: font-001
chapter: fonts
type: single
order: 1
shuffleOptions: true
---

出于特殊需要，一个字符 Ue000 需要使用 GNU Unifont 字体，该字体被存储于 `assets\minecraft\font\special.zip\e000.hex` 中。`e000.hex` 的内容如下，据此回答本题。

> 原书迁移说明：原书称此处展示 `e000.hex` 的内容，但提供的 Typst 源文件中未包含该内容，未作补写。

该自定义字体 `.json` 文件内 `hex_file` 字段的值应为

## 选项

- `"minecraft:special"` {correct}
- `"minecraft:e000"`
- `"minecraft:e000.hex"`
- `"minecraft:special\e000"`

## 解析

GNU Unifont字体文件必须为 `.zip` 文件，压缩包内存放储存码位及字形的 `.hex` 文件。字段 `hex_file` 使用字体 `.zip` 文件而不必精确到 `.hex` 文件，故资源路径只要精确到 `.zip` 文件，值应为 `"minecraft:special"`。
