---
id: intro-005
chapter: introduction
author: 徐木弦
type: single
order: 5
shuffleOptions: true
---

某个资源包中文件 `splashes.txt` 的所有内容如下：

**文件：** `splashes.txt`

```txt
\n
```

则游戏中所有能出现的闪烁标语为

## 选项

- 一条内容为空的闪烁标语
- 两条内容为空的闪烁标语
- 一条有换行但内容为空的闪烁标语
- 一条文本为 `\n` 的闪烁标语 {correct}

## 解析

`splash.txt` 中 `\n` 不能作为行分隔符以分隔闪烁标语，只作为纯文本。
