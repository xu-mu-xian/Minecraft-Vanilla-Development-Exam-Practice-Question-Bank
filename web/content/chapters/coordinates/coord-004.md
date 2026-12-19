---
id: coord-004
chapter: coordinates
author: 徐木弦
type: single
order: 4
shuffleOptions: true
---

出于某种需要，现生成一个标记并使该标记的俯仰角固定为 9.6，偏航角以每秒 1 度的速度每游戏刻连续均匀增大。将此标记以 `@n[type=marker,tag=perspective]` 选定，需要高频运行的命令为：

```
execute as @n[type=marker,tag=perspective] at @s run rotate @s <yaw> 9.6
```

在游戏刻速率为默认值的情况下，`<yaw>` 处应填入的内容为

## 选项

- `^1`
- `^0.05`
- `~1`
- `~0.05` {correct}

## 解析

偏航角不存在局部朝向的说法，因此一律使用相对朝向的 `~`。题目要求每秒增大 1 度，即每游戏刻增大 $1 \div 20 = 0.05$ 度，故 `<yaw>` 这个参数为 `~0.05`。
