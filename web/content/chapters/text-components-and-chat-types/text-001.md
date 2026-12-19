---
id: text-001
chapter: text-components-and-chat-types
author: 徐木弦
type: single
order: 1
shuffleOptions: true
---

以下转义序列或变量在语言 `.json` 文件中使用后无法在本地化文本中显示对应操作的是

## 选项

- `\n` ——换行
- `%s` ——译文变量
- `\u0001` ——码位为U0001的字符
- `%1%s` ——第1个译文变量 {correct}

## 解析

第1个译文变量的写法应为 `%1$s`。
