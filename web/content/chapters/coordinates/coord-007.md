---
id: coord-007
chapter: coordinates
author: 徐木弦
type: single
order: 7
shuffleOptions: true
---

命令 `/tp 45 67.1 72.4` 传送的实际坐标为

## 选项

- `45.0 67.0 72.0`
- `44.5 67.0 72.5`
- `45.5 67.1 72.4` {correct}
- `45.5 67.1 72.9`

## 解析

坐标 `45 67.1 72.4` 中，`45` 需要被中心校准，其余按实际坐标计算。
