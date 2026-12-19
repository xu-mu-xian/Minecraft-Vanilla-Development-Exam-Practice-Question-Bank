---
id: misc-004
chapter: misc-content-formats
author: 徐木弦
type: essay
order: 4
shuffleOptions: false
---

一份CTM地图定义了新的伤害类型 `redemption:curse`，这种伤害由地图中名为 `???` 的幻术师发射的箭造成，伤害量总是会随着游戏难度而发生变化，饥饿消耗度为2，死亡消息使用翻译文本 `death.attack.curse`。

1. 使用命令作用11点该伤害至当前玩家，伤害实际来源的幻术师为附近的一个幻术师。
2. 编写这个伤害类型定义文件。

## 解析

最合理的设计是将幻术师发射的箭作为伤害的直接来源，幻术师作为伤害的实际来源。

本题为简答题，不计分；请结合下方的参考答案自评。

## 参考答案

**1.**

```mcfunction
execute at @s run damage @s 11 redemption:curse by @n[type=arrow] from @n[type=illusioner]
```

**2.** 文件 `data > redemption > damage_type > curse.json` 如下所示：

```json
{
  "exhaustion": 2.0,
  "message_id": "curse",
  "scaling": "always"
}
```
