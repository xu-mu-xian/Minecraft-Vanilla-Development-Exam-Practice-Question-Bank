---
id: coord-009
chapter: coordinates
author: 徐木弦
type: single
order: 9
shuffleOptions: true
---

将当前玩家传送至 $(0.0,0.0,0.0)$，并使其视线对准坐标 $(3.0,7.0,0.0)$ 所需的命令可以是

## 选项

- `tp 0.0 0.0 0.0 3.0 7.0 0.0`
- `tp 0.0 0.0 0.0 facing 3 7 0`
- `tp @s 0.0 0.0 0.0 facing 3.0 7.0 0.0`
- `execute anchored eyes run tp @s 0.0 0.0 0.0 facing 3.0 7.0 0.0` {correct}

## 解析

命令的默认执行锚点是脚部，要使视线严格对准某一坐标，需要把锚点修改为眼部，再执行 `/tp` 命令。
