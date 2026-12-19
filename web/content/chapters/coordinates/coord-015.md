---
id: coord-015
chapter: coordinates
author: 徐木弦
type: single
order: 15
shuffleOptions: false
---

下列有关 `/spawnpoint` 和 `/setworldspawn` 的说法正确的是

## 选项

- `/spawnpoint` 可以使用浮点数坐标
- `/setworldspawn` 可以使用浮点数坐标
- `/spawnpoint` 可以设置重生时的朝向 {correct}
- `/setworldspawn` 无法设置出生时的朝向

## 解析

`/spawnpoint` 的语法为

```
spawnpoint [<targets>] [<pos>] [<rotation>]
```

其中 `[<pos>]` 必须为方块坐标，`[<rotation>]` 是朝向，故A项错误、C项正确。`/setworldspawn` 的语法为

```
setworldspawn [<pos>] [<rotation>]
```

同样，`[<pos>]` 必须为方块坐标，`[<rotation>]` 是朝向，故B、D项错误。
