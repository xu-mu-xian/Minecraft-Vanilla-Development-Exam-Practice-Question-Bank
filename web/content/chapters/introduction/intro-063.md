---
id: intro-063
chapter: introduction
author: 徐木弦
type: essay
order: 63
---

编写一个版本号为101.1的数据包元数据文件，使之屏蔽原版的所有配方。

## 解析

本题为简答题，不计分；请结合下方的参考答案自评。

## 参考答案

一种可行的 `pack.mcmeta` 如下：

**文件：** `pack.mcmeta`

```json
{
  "filter": {
    "block": [
      {
        "namespace": "minecraft",
        "path": "recipe/*"
      }
    ]
  },
  "pack": {
    "description": "",
    "max_format": 101.1,
    "min_format": 101.1
  }
}
```
