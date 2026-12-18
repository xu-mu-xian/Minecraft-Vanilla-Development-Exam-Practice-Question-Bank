---
id: intro-044
chapter: introduction
type: single
order: 44
shuffleOptions: true
---

一个数据包内的文件结构如下所示，据此回答下面两题。

```text
data/
└─ tne/
   ├─ function/
   │  └─ chair/
   │     └─ main.mcfunction
   └─ tags/
      └─ function/
         └─ tick.json
```

函数标签 `data\tne\tags\function\tick.json` 的命名空间ID为

## 选项

- `#tick`
- `#tne:tick` {correct}
- `#function/tick`
- `#tne:function/tick`

## 解析

`function` 层级为资源类型，故不应写在标签内。
