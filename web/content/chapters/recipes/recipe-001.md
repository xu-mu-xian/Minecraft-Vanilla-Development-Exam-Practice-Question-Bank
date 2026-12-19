---
id: recipe-001
chapter: recipes
author: 徐木弦
type: single
order: 1
shuffleOptions: true
---

一个自定义配方的输出物品是一个使用物品模型 `custom:apple` 的金苹果，则相应配方 `.json` 文件中 `result` 字段内的 `components` 值为

## 选项

- `{"custom_model_data":"custom:apple"}`
- `{"item_model":"custom:apple"}` {correct}
- `[custom_model_data="custom:apple"]`
- `[item_model="custom:apple"]`

## 解析

物品模型使用的组件为 `item_model`。注意本题所需的格式为JSON，需要将SNBT转换为JSON。
