---
id: intro-014
chapter: introduction
author: 徐木弦
type: single
order: 14
shuffleOptions: true
generator: intro-014
---

数据包中路径为 `{{path}}` 的标签所用的指定方式为

## 解析

数据包中标签一类资源的路径比较特殊，`tags` 层级代表这种资源是数据包标签，`{{type}}` 层级代表相应资源类型，因此 `{{type}}` 层级也需要省略。不要忘了它同时也是一个数据包标签，因此 `#` 字符不能少。
