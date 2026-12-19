---
id: misc-003
chapter: misc-content-formats
author: 徐木弦
type: single
order: 3
shuffleOptions: false
---

将游戏时间调整至下一月相周期的相同时间所需的命令可以是

## 选项

- `time set 192000` {correct}
- `time add 8d`
- `time add 9600s`
- `time add 160`

## 解析

一个月相周期长达8游戏日，每游戏日的长度为24000 gt，因此要跳转至下一月相周期的同一时间，需要将时间增加 $24000 \times 8 = 19200$ gt，A选项符合要求。

> 迁移说明：原书此处算式的结果写作 `19200`，答案键为 A（选项为 `time set 192000`）；此差异按原样保留。
