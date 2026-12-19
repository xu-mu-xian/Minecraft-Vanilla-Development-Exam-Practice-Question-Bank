---
id: intro-014
chapter: introduction
author: 徐木弦
type: single
order: 14
shuffleOptions: true
---

数据包中路径为 `minecraft\tags\function\tick.json` 的标签所用的指定方式为

## 选项

- `minecraft:tick`
- `minecraft:function:tick`
- `#minecraft:tick` {correct}
- `#minecraft:function:tick`

## 解析

数据包中标签一类资源的路径比较特殊，`tags` 层级代表这种资源是数据包标签，`function` 层级代表这是函数标签。但是数据包标签一般只会在它定义的资源类型中有意义，例如本题中的 `#minecraft:tick` 只会在函数相关的命令参数中使用，因此 `function` 也层级也需要省略。不要忘了它同时也是一个数据包标签，因此 `#` 字符不能少，故选C。
