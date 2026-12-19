---
id: coord-018
chapter: coordinates
author: 徐木弦
type: single
order: 18
shuffleOptions: true
---

命令

```
fill ~-3 9 ~ ~6 18 ~2 sea_lantern hollow
```

占用的命令修改方块数量为

## 选项

- `500`
- `300` {correct}
- `236`
- `192`

## 解析

$x$ 轴方向上从相对坐标 `~-3` 到 `~6` 的距离为 10，$y$ 轴方向坐标 `9` 和 `18` 之间有 10 格，$z$ 轴方向 `~` 和 `~2` 之间有 3 格。这个区域的方块总数为 $10 \times 10 \times 3 = 300$。
