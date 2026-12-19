---
id: exec-007
chapter: execute
author: 小豆8593、伊桑桑桑桑桑
type: single
order: 7
shuffleOptions: false
generator: exec-007
---

函数 `b`：
```mcfunction
execute at @s positioned {{pos}} anchored eyes run function a
```

函数 `a`：
```mcfunction
execute positioned ^ ^ ^ anchored eyes run particle cloud ^ ^ ^
```

```mcfunction
summon pig
execute as @e[type=pig] run function b
```

原本世界中没有猪，若 `function b` 成功运行，则 `cloud` 粒子出现在：

## 解析

函数 `a` 整体的上下文被 `b` 修改为：

- 执行者：猪
- 执行位置：`{{pos}}`
- 执行朝向：猪的朝向
- 执行锚点：眼睛

由于 `^ ^ ^` 的原点为锚点所设置的位置，则命令 `particle cloud ^ ^ ^` 的上下文为：

- 执行者：猪
- 执行位置：`{{pos}}` 上方眼睛高度处
- 执行朝向：猪的朝向
- 执行锚点：眼睛

因此此时 `^ ^ ^` 的原点为 `{{pos}}` 上方两倍的眼睛高度处。{{explain}}