---
id: score-001
chapter: scoreboard
author: 徐木弦
type: single
order: 1
shuffleOptions: true
---

现需要在一张小游戏地图中建立一个记分板系统，使之在侧边栏显示所有玩家当前在记分项 `[defeat]` 上的分数，一旦分数达到11，则将显示的分数改为 `⚐`（Unicode码U2690），则以下所需命令中 `<command>` 应有的内容为

```mcfunction
execute as @a if score @s defeat matches 11.. run <command>
```

## 选项

- `scoreboard objectives modify defeat numberformat fixed "\u2690"`
- `scoreboard objectives modify defeat numberformat styled "\u2690"`
- `scoreboard players display numberformat @s defeat fixed "\u2690"` {correct}
- `scoreboard players display numberformat @s defeat styled "\u2690"`

## 解析

注意修改的应为玩家的数字格式而不是整个变量的数字格式，同时使用 `fixed` 模式。
