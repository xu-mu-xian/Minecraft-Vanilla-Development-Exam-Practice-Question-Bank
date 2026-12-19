---
id: intro-064
chapter: introduction
author: 徐木弦
type: essay
order: 64
---

编写一个数据包的元数据，要求数据包适配从1.21（版本号48）至26.2（版本号107.1）的所有版本。

## 解析

本题为简答题，不计分；请结合下方的参考答案自评。

## 参考答案

一种兼容写法如下：

**文件：** `pack.mcmeta`

```json
{
  "pack": {
    "description": "",
    "max_format": 107.1,
    "min_format": 48,
    "pack_format": 48,
    "supported_formats": [48, 81]
  }
}
```
