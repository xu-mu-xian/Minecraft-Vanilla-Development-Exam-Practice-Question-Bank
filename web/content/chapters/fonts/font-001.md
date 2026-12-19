---
id: font-001
chapter: fonts
author: 徐木弦
type: single
order: 1
material: font-unifont-glyph
shuffleOptions: true
---

该自定义字体 `.json` 文件内 `hex_file` 字段的值应为

## 选项

- `"minecraft:special"` {correct}
- `"minecraft:e000"`
- `"minecraft:e000.hex"`
- `"minecraft:special\e000"`

## 解析

GNU Unifont字体文件必须为 `.zip` 文件，压缩包内存放储存码位及字形的 `.hex` 文件。字段 `hex_file` 使用字体 `.zip` 文件而不必精确到 `.hex` 文件，故资源路径只要精确到 `.zip` 文件，值应为 `"minecraft:special"`。
