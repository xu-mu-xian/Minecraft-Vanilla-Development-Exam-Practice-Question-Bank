---
id: font-002
chapter: fonts
author: 徐木弦
type: single
order: 2
material: font-unifont-glyph
shuffleOptions: true
---

此GNU Unifont字体的像素宽度为

## 选项

- `64`
- `32`
- `16`
- `8` {correct}

## 解析

`.hex` 文件内每一行的格式 `<16进制码位>:<16进制字形格式>` 中，十六进制字符串 `<16进制字形格式>` 的长度决定该码位的字体宽度。本题中的字符串长度为32，所以像素宽度为 $32 \div 4 = 8$。
