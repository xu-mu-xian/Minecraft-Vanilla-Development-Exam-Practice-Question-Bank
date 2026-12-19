---
id: coord-006
chapter: coordinates
author: 徐木弦
type: single
order: 6
shuffleOptions: false
---

下列命令中执行失败的是

## 选项

- `spawnpoint ~ ~ ~`
- `clone 1 11 110 2 22 120 1 15 115`
- `tp @s ~ ~ ~ facing @p` {correct}
- `worldborder center 1.1 1.1`

## 解析

带有朝向其他实体的 `/tp` 语法为：

```
tp <targets> <location> facing entity <facingEntity> [<facingAnchor>]
```

可见C项语法错误。
