---
id: uuid-001
chapter: uuid-and-selectors
author: 徐木弦
type: single
order: 1
shuffleOptions: true
---

可用于选择获得过黑曜石的玩家的目标选择器为

## 选项

- `@a[item=obsidian]`
- `@a[advancements={story/form_obsidian=true}]` {correct}
- `@a[nbt={Inventory:[{id:"minecraft:obsidian"}]}]`
- 无法通过目标选择器完成

## 解析

获得过黑曜石的玩家当前不一定正在物品栏中拥有黑曜石，原版拥有冰桶挑战这一个进度，取得进度的条件为获得黑曜石，保险起见，可以用进度条件选择玩家。
