---
id: exec-008
chapter: execute
author: 伊桑桑桑桑桑
type: single
order: 8
shuffleOptions: true
generator: exec-008
---

函数 `a`：
```mcfunction
tp @s ~ ~{{up}} ~
tp @s ~ ~-{{down}} ~
```

`@s` 存在，运行 `execute at @s run function a` 后，`@s` 的位置在

## 解析

函数 `a` 整体的执行位置为 `@s` 所在的位置，这个位置为相对坐标的原点。函数第 2 行的相对坐标并不是基于第 1 行所述的位置，而是 `execute at @s` 修饰的位置。因此 `@s` 的位置是自己下方 {{down}} 格。