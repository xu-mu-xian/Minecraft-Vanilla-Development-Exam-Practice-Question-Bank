---
id: intro-003
chapter: introduction
author: 徐木弦
type: single
order: 3
shuffleOptions: true
generator: intro-003
---

为获取{{description}}，在散列资源文件中查找得到的对应字段如下所示：

```
"{{name}}": {"hash":"{{hash}}","size": {{size}}}
```

则该文件的地址为

## 解析

`objects` 是存放散列资源的地址，随后查找命名为 hash 值前两位的文件夹，在里面找到和 hash 值对应的文件。
