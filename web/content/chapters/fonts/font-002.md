---
id: font-002
chapter: fonts
type: single
order: 2
shuffleOptions: true
---

出于特殊需要，一个字符 Ue000 需要使用 GNU Unifont 字体，该字体被存储于 `assets\minecraft\font\special.zip\e000.hex` 中。`e000.hex` 的内容如下，据此回答本题。

> 原书迁移说明：原书称此处展示 `e000.hex` 的内容，但提供的 Typst 源文件中未包含该内容，未作补写。

此GNU Unifont字体的像素宽度为

## 选项

- `64`
- `32`
- `16`
- `8` {correct}

## 解析

`.hex` 文件内每一行的格式 `<16进制码位>:<16进制字形格式>` 中，十六进制字符串 `<16进制字形格式>` 的长度决定该码位的字体宽度。本题中的字符串长度为32，所以像素宽度为 $32 \div 4 = 8$。
