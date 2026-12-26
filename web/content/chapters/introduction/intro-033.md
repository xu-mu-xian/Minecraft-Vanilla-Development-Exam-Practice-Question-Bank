---
id: intro-033
chapter: introduction
author: 徐木弦
type: single
order: 33
shuffleOptions: false
---

对于在单人游戏中制作并运行正常的数据包函数，要使其能在专用服务器中正常运行，则 `server.properties` 下列属性不可行的是

## 选项

- `function-permission-level=1` {correct}
- `function-permission-level=2`
- `function-permission-level=3`
- `function-permission-level=4`

## 解析

数据包函数默认的权限等级为 2，放到专用服务器中时，一定要保证 `function-permission-level` 的值不小于 2，所以 A 项的属性值是不可行的。
