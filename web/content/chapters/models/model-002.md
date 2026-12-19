---
id: model-002
chapter: models
author: 徐木弦
type: single
order: 2
shuffleOptions: false
---

对于一个最大堆叠数量为64的钻石物品堆叠，若堆叠数量大于9，则使用物品模型 `minecraft:item/more_diamonds`；若堆叠数大于31，使用模型 `minecraft:item/even_more_diamonds`。在相应的映射文件中，当字段 `scale` 值为1、`normalize` 为 `true` 时，列表 `entries` 内以下阈值与映射对应关系正确的是

## 选项

- A：`model` 为 `minecraft:item/more_diamonds`，`threshold` 为 `0.140625`
- B：`model` 为 `minecraft:item/more_diamonds`，`threshold` 为 `10`
- C：`model` 为 `minecraft:item/even_more_diamonds`，`threshold` 为 `0.5` {correct}
- D：`model` 为 `minecraft:item/even_more_diamonds`，`threshold` 为 `31`

## 解析

`normalize` 为 `true` 时，返回的是物品数量和最大堆叠数之比。堆叠数大于等于10时，使用 `minecraft:item/more_diamonds` 这个模型，此时 `threshold` 的值是 $10 \div 64 = 0.15625$。堆叠数大于等于32时，使用 `minecraft:item/even_more_diamonds` 这个模型，此时 `threshold` 的值是 $32 \div 64 = 0.5$。故C项是正确的。
