---
id: text-002
chapter: text-components-and-chat-types
author: 徐木弦
type: single
order: 2
shuffleOptions: false
---

与下面的文本组件输出文本格式相同的格式化代码可以是

```json
["",{"text":"1","color":"red"}," | ",{"text":"2","color":"gold"}," | ",{"text":"3","color":"yellow"}," | ",{"text":"4","color":"green"}]
```

## 选项

- `§c1§f | §62§f | §e3§f | §a4`
- `§c1§r | §62§r | §e3§r | §a4` {correct}
- `§r1§c | §r2§6 | §r3§e | §r4`
- `§c1 §r|§6 2 §r|§e 3 §r|§a 4`

## 解析

注意区分 `§f` 和 `§r`：`§f` 是白色，`§r` 是重置为默认格式，白色不能等同于默认格式，应为成书和告示牌上的文本组件默认格式为黑色，故A项错误。D项空格的格式与文本组件不相同，故D项不符合要求。
