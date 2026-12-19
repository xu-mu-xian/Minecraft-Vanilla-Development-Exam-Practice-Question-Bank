---
id: font-003
chapter: fonts
author: 徐木弦
type: single
order: 3
material: font-unifont-glyph
shuffleOptions: true
---

使用该字体的Ue000字符从上往下第6行像素的字形为

## 选项

- `00011000`
- `0000001111000000`
- `00100100` {correct}
- `0000110000110000`

## 解析

由上一题知该字符宽度为8，因此以2个十六进制位为一行像素。为了获取第6行像素，可找到字符串中第11、12位，即24，将十六进制转换为二进制得 `00100100`，此即为这一行的像素。
